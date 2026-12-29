import json
import tempfile
import unittest
from datetime import date
from pathlib import Path
from unittest.mock import Mock, patch

import resync_eu as eu


BASE = "32018R1862"
CODE = "02018R1862-20220801"
NEW = "02018R1862-20250101"
URL = "https://publications.europa.eu/resource/cellar/cc71c760-c0e0-11ee-b164-01aa75ed71a1.0021.01/DOC_1"
HEADER = "02018R1862 — RO — 01.08.2022 — 003.001"
HTML = f"""<html><body><p>{HEADER}</p>
<p class="title-article-norm">Articolul 1</p><p>Text</p>
<p class="title-article-norm">Articolul 37a</p><p>Informare</p>
<p class="title-article-norm">Articolul 79</p><p>Final</p></body></html>""".encode()
PDF = b"%PDF-1.7 data %%EOF"
RECORD = dict(id="ue1862", celex=CODE, base=BASE, articole=3, ultim="Articolul 79")


class Europe(unittest.TestCase):
    def test_inventory(self):
        records = json.loads((eu.EDITIONS/"ue.json").read_text())
        self.assertEqual(len(records), len({r["base"] for r in records}))
        for r in records:
            self.assertRegex(r["id"], "^(?:ce|ue)[0-9]+[a-z]*$")
            for k in ("pdf", "xhtml"):
                self.assertRegex(r[k], "^"+eu.ITEM+"$")
            self.assertEqual(r["url"], eu.LEX+r["celex"])

    def test_no_external_redirect_or_host(self):
        client = eu.Cellar()
        with self.assertRaises(ValueError):
            client.fetch(URL.replace("europa.eu", "example.com"))
        with patch.object(client.http, "get") as get:
            get.return_value.__enter__.return_value.status_code = 302
            with self.assertRaisesRegex(ValueError, "302"):
                client.fetch(URL)
            self.assertFalse(get.call_args.kwargs["allow_redirects"])

    def test_exclude_future_wrong_and_older(self):
        client = Mock()
        client.versions.return_value = [dict(id=eu.CELEX+BASE, code=eu.CELEX+x,
            date=date.fromisoformat(x[-8:]).isoformat()) for x in
            [CODE, NEW, "02018R1862-20200101", "02018R1861-20250202", "02018R1862-20300101"]]
        client.files.return_value = [dict(code=eu.CELEX+code+".RON", format=fmt, item=URL)
            for code, fmt in [(CODE,"xhtml"), (CODE,"pdfa2a"), (NEW,"pdfa2a")]]
        candidates, files = eu.catalogue([RECORD], client, date(2026,1,1))
        self.assertEqual(candidates[BASE], [NEW, CODE])
        self.assertEqual(eu.select(RECORD, candidates, files), (CODE, URL, URL, NEW))
        files[NEW]["xhtml"] = {URL}
        self.assertEqual(eu.select(RECORD, candidates, files)[0], NEW)
        with self.assertRaises(ValueError):
            eu.select(RECORD, candidates, {})

    @patch("resync_eu.subprocess.run")
    def test_pair_idempotency_and_rejection(self, command):
        command.return_value.stdout = HEADER.encode()
        pair = (CODE, URL, URL, None)
        with tempfile.TemporaryDirectory() as name:
            folder = Path(name)
            client = Mock()
            def apply(old, xml=HTML, pdf=PDF):
                client.fetch.side_effect = [xml, pdf]
                return eu.update(old, pair, client, date.today(), folder)
            record, changed = apply(RECORD)
            self.assertIn("Articolul 37a", changed)
            self.assertEqual(apply(record), (record, []))
            raw = folder/"ue1862.json.gz"
            saved = raw.read_bytes()
            for xml in (HTML.replace(b"1862", b"1860"), HTML.replace(b"79", b"78"),
                        HTML.replace(b"RO", b"FR"), b"<html>not available</html>"):
                with self.assertRaises(ValueError):
                    apply(record, xml)
            with self.assertRaises(ValueError):
                apply(record, pdf=PDF[:-6])
            command.return_value.stdout = HEADER.replace("RO", "EN").encode()
            with self.assertRaises(ValueError):
                apply(record)
            self.assertEqual(raw.read_bytes(), saved)
            self.assertEqual((folder/"ue1862.pdf").read_bytes(), PDF)

    def test_outage_preserves_manifest(self):
        with tempfile.TemporaryDirectory() as name:
            folder = Path(name)
            path = folder/"ue.json"
            path.write_text(json.dumps([RECORD]))
            client = Mock()
            client.versions.side_effect = ValueError("HTTP 520")
            self.assertEqual(eu.run(client, folder, folder), 1)
            self.assertEqual(json.loads(path.read_text()), [RECORD])
            self.assertIn("HTTP 520", (folder/"report.md").read_text())

    @patch("resync_eu.subprocess.run")
    def test_partial_download_not_published(self, command):
        command.return_value.stdout = HEADER.encode()
        with tempfile.TemporaryDirectory() as name:
            folder = Path(name)
            other = dict(RECORD, id="ue1861", base="32018R1861", celex="02018R1861-20210803")
            before = json.dumps([RECORD, other])
            (folder/"ue.json").write_text(before)
            client = Mock()
            client.versions.return_value = [dict(id=eu.CELEX+BASE, code=eu.CELEX+CODE, date="2022-08-01")]
            client.files.return_value = [dict(code=eu.CELEX+CODE+".RON", format=fmt, item=URL)
                                         for fmt in ("xhtml", "pdfa2a")]
            client.fetch.side_effect = [HTML, PDF]
            self.assertEqual(eu.run(client, folder, folder), 1)
            self.assertEqual(before, (folder/"ue.json").read_text())
            self.assertFalse((folder/"ue1862.pdf").exists())
            self.assertIn("nepublicat", (folder/"report.md").read_text())
