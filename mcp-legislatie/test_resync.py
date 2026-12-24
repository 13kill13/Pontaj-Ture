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
