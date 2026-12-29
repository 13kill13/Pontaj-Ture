"""Verifică pachetele produse de PT_SPLIT_ZIP=1 npm run build, inclusiv conținutul ZIP-urilor imbricate."""
import gzip
import hashlib
from io import BytesIO
import json
from pathlib import Path
import re
from zipfile import ZipFile

DIST = Path(__file__).resolve().parents[1] / "dist"
SYNC = DIST / "sync"
CLIENTS = {"pontaj-sync-linux.sh", "pontaj-sync-windows.cmd", "pontaj-sync-windows.ps1"}
INSTALLERS = {"install-handler.cmd", "install-handler.ps1", "install-handler.sh"}
EXPECTED = {
    "sync-pc.zip": CLIENTS | {"PC.txt"},
    "sync-handler.zip": CLIENTS | INSTALLERS | {"PC.txt"},
    "extensie.zip": {"manifest.json", "acte.json", "initial.json.gz", "open.js",
                     "sync.js", "sync.html", "sync.css", "icon-192.png"},
    "github-actions.zip": {".github/workflows/resync-legislatie.yml"} |
                          {"scripts/runner/" + name for name in (
            "Dockerfile", ".dockerignore", "worker.py", "start.py", "proxy.py", "install.sh",
            "pontaj-legislatie.service", "pontaj-legislatie.timer")} |
                          {"mcp-legislatie/" + name for name in (
                              "acte.json", "initial.json.gz", "resync.py", "test_resync.py", "resync_eu.py", "test_resync_eu.py",
                              "requirements-sync.txt", "README.md")},
}
SECRET = re.compile(rb"gh[pousr]_[A-Za-z0-9_]{24,}|github_pat_[A-Za-z0-9_]{24,}"
                    rb"|sb_secret_[A-Za-z0-9_-]{18,}|-----BEGIN [\w ]*PRIVATE KEY-----"
                    rb"|https?://[^/\s]+:[^/\s]+@|[?&](?:access_token|token|key)=", re.I)


def inspect(path, body):
    assert not SECRET.search(body), path
    if path.endswith(".gz"):
        records = json.loads(gzip.decompress(body))
        for record in records.values():
            assert record["sha256"] == hashlib.sha256(record["text"].encode()).hexdigest()
        assert not SECRET.search(gzip.decompress(body)), path
    if path.endswith(".zip"):
        with ZipFile(BytesIO(body)) as archive:
            assert set(archive.namelist()) == EXPECTED[path], path
            for name in archive.namelist():
                inspect(name, archive.read(name))
            if path == "extensie.zip":
                manifest = json.loads(archive.read("manifest.json"))
                assert manifest["host_permissions"] == ["https://legislatie.just.ro/*"]
                assert manifest["permissions"] == ["storage"]


names = {p.name for p in SYNC.iterdir()}
assert names == set(EXPECTED) | CLIENTS | INSTALLERS | {"termux-bootstrap.sh"}
sw = (DIST / "sw.js").read_text()
with ZipFile(DIST / "Pontaj Ture.zip") as portable:
    assert portable.testzip() is None
    for name in names:
        data = (SYNC / name).read_bytes()
        # Future-ish is a standalone offline preview. Admin tools are tested separately.
        assert "'./sync/" + name + "'" not in sw
        assert "app/sync/" + name not in portable.namelist()
        inspect(name, data)
    assert not any(".env" in p or "functions/api" in p for p in portable.namelist())
for file in CLIENTS - {"pontaj-sync-windows.cmd"} | {"termux-bootstrap.sh"}:
    data = (SYNC / file).read_text()
    assert "--depth 1" in data and "sparse-checkout" in data and "/mcp-legislatie/" in data
print("Sync Hub · pachete, fișiere offline, permisiuni, hash-uri și scanare credențiale OK")
