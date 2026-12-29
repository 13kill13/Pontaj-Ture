from datetime import datetime
import json
import gzip
from pathlib import Path
import tempfile
import unittest
from unittest.mock import Mock, patch

import resync as sync


class ResyncTest(unittest.TestCase):
    spec = {"id": "oug105", "tip": "OUG", "numar": "105", "an": "2001", "document": "29296"}
    now = datetime(2026, 11, 12, tzinfo=sync.RO)

    @patch("resync.time.monotonic", return_value=1000)
    @patch("resync.time.sleep")
    @patch("requests.Session.request")
    def test_limitare_temporara(self, request, sleep, _clock):
        request.side_effect = [
            Mock(status_code=429, headers={}),
            Mock(status_code=429, headers={"Retry-After":"90"}),
            Mock(status_code=200), Mock(status_code=200)]
        with sync.session() as client:
            retries = client.get_adapter(sync.DOC).max_retries
            self.assertFalse(retries.is_retry("GET", 429, has_retry_after=True))
            self.assertTrue(retries.is_retry("GET", 503, has_retry_after=True))
            self.assertEqual(client.get(sync.DOC+"1").status_code, 200)
            self.assertEqual(client.get(sync.DOC+"2").status_code, 200)
        self.assertEqual([x.args[0] for x in sleep.call_args_list], [30, 90, 1.5])
        self.assertEqual([x.args[1] for x in request.call_args_list], [sync.DOC+"1"]*3+[sync.DOC+"2"])

    @patch("requests.Session.request")
    def test_limitare_prelungita_pastreaza_copia(self, request):
        request.return_value = Mock(status_code=429, headers={"Retry-After":"900"})
        seed = json.loads(gzip.decompress((sync.ROOT / "initial.json.gz").read_bytes()))
        with sync.session() as client, tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            for spec in json.loads((sync.ROOT / "acte.json").read_text())[:2]:
                row = sync.sync_act(client, spec, folder, folder, self.now, seed)
                self.assertIn("HTTP 429", row["eroare"])
                self.assertEqual(row["sha256"], seed[spec["id"]]["sha256"])
                self.assertEqual(row["verificat"], seed[spec["id"]]["verificat"])
            self.assertEqual(request.call_count, 1)

    def test_referinte_initiale_si_indisponibilitate(self):
        seed = json.loads(gzip.decompress((sync.ROOT / "initial.json.gz").read_bytes()))
        specs = json.loads((sync.ROOT / "acte.json").read_text())
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp)
            for spec in specs:
                row = sync.sync_act(None, spec, path, path, self.now, seed, blocked=True)
                self.assertEqual(row["stare"], "eroare")
                self.assertEqual(row["sha256"], seed[spec["id"]]["sha256"])
                self.assertNotEqual(row["verificat"], self.now.isoformat())
                self.assertTrue(row["url"].startswith(sync.DOC))

    def page(self, articles="Exemplu " * 36, history=""):
        return sync.html.fromstring(f"""
            <div id="istoric_fa">{history}</div>
            <div id="div_Formaconsolidata">
              <span class="S_DEN">ORDONANȚĂ DE URGENȚĂ nr. 105 din 27 iunie 2001</span>
              <span class="S_ART"><span class="S_ART_TTL">Articolul 75</span>
              <span>{articles}</span></span><span class="S_ANX">Anexă</span>
            </div>""")

    def test_anexa_fara_articole(self):
        def pagina(*_):
            page = self.page()
            page.find('.//span[@class="S_ART"]').set('class', 'S_ANX')
            return page
        with patch.object(sync, "fetch", side_effect=pagina):
            with self.assertRaises(sync.Invalid):
                sync.snapshot(None, self.spec, self.now)
            with self.assertRaises(sync.Invalid):
                sync.snapshot(None, {**self.spec, "anexaMin": 800}, self.now)
            doc = sync.snapshot(None, {**self.spec, "anexaMin": 300}, self.now)
            self.assertEqual(doc["articole"], {"Anexă integrală": doc["sha256"]})
            self.assertEqual(doc["intervale"]["Anexă integrală"], [0, len(doc["text"])])

    def test_ordin_cu_acelasi_numar(self):
        spec = dict(tip="ORD", numar="778/C", an="2026", dataAct="8 APRILIE 2026",
                    subiect="POLITISTII DE PENITENCIARE")
        page = self.page("Polițiștii de penitenciare")
        page.find('.//span[@class="S_DEN"]').text = "ORDIN nr. 778/C din 8 aprilie 2026"
        sync.identify(page, spec)
        for override in ({"subiect": "ALT OBIECT"}, {"dataAct": "1 APRILIE 2026"}):
            with self.assertRaises(sync.Invalid):
                sync.identify(page, {**spec, **override})

    def test_selectie(self):
        history = """
            <a title="Consolidarea din 01.01.2027" href="/Public/DetaliiDocument/3">01.01.2027</a>
            <a title="Consolidarea din 08.03.2026" href="/Public/DetaliiDocument/2">08.03.2026</a>
            <a>Republicarea 1</a>"""
        self.assertEqual(sync.last_edition(self.page(history=history), self.now.date()),
                         ("2026-03-08", "2"))
        with self.assertRaises(sync.Invalid):
            sync.identify(self.page(), {**self.spec, "tip": "OG"})

    @patch("resync.fetch")
    def test_hash_si_revenire(self, fetch):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            def run():
                return sync.sync_act(None, self.spec, folder, folder, self.now)
            fetch.return_value = self.page()
            first = run()
            self.assertEqual(first["stare"], "inițial")
            self.assertEqual(run()["stare"], "identic")
            fetch.return_value = self.page("Exemplu   " * 36)
            self.assertEqual(run()["stare"], "identic")
            fetch.return_value = self.page("Exemplu " * 36 + "lit. e)")
            changed = run()
            self.assertEqual(changed["articole_modificate"], ["Articolul 75"])
            self.assertNotEqual(first["sha256"], changed["sha256"])
            fetch.side_effect = sync.Invalid("HTTP 403")
            failed = run()
            self.assertEqual(failed["stare"], "eroare")
            self.assertEqual(failed["sha256"], changed["sha256"])
            saved = json.loads((folder / "oug105.json").read_text())
            self.assertIn("Anexă", saved["text"])
            self.assertEqual(sync.sha(saved["text"]), changed["sha256"])

    @patch("builtins.print")
    def test_soap_refuzat(self, _print):
        client = Mock()
        client.post.return_value.status_code = 403
        status = {}
        with self.assertRaisesRegex(sync.Invalid, "HTTP 403"):
            sync.soap(client, "GetToken", status)
        self.assertEqual(status["GetToken"], 403)
        self.assertTrue(client.post.call_args.args[0].startswith("https://"))
        self.assertFalse(client.post.call_args.kwargs["allow_redirects"])


if __name__ == "__main__":
    unittest.main()
