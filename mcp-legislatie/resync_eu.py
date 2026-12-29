"""EUR-Lex via CELLAR. Without browser, credentials or access to the national runner."""
import gzip
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from datetime import date, datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import requests
from lxml import html
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

ROOT = Path(__file__).resolve().parents[1]
EDITIONS = ROOT / "docs/legislatie-completa/editii"
CELEX = "http://publications.europa.eu/resource/celex/"
LEX = "https://eur-lex.europa.eu/legal-content/RO/TXT/?uri=CELEX:"
QUERY = "https://publications.europa.eu/webapi/rdf/sparql"
ITEM = r"https://publications\.europa\.eu/resource/cellar/[a-f0-9-]{36}\.\d{4}\.\d{2}/DOC_\d+"
PREFIX = """PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>
PREFIX owl: <http://www.w3.org/2002/07/owl#>
"""


def sha(data):
    return hashlib.sha256(data).hexdigest()


def check(ok, reason):
    if not ok:
        raise ValueError(reason)


class Cellar:
    def __init__(self):
        self.http = requests.Session()
        self.http.headers["User-Agent"] = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36 PontajTure/1"
        self.http.mount("https://", HTTPAdapter(max_retries=Retry(
            total=2, backoff_factor=1, status_forcelist=(429, 500, 502, 503, 504), raise_on_status=False)))

    def fetch(self, url, **kwargs):
        check(url == QUERY or re.fullmatch(ITEM, url), "Sursă neautorizată")
        with self.http.get(url, timeout=(10, 60), stream=True, allow_redirects=False, **kwargs) as r:
            check(r.status_code == 200, f"HTTP {r.status_code}")
            content = bytearray()
            for chunk in r.iter_content(65536):
                content.extend(chunk)
                check(len(content) <= 24 * 1024**2, "Document prea mare")
            return bytes(content)

    def query(self, query):
        fmt = "application/sparql-results+json"
        data = self.fetch(QUERY, params={"query": PREFIX + query, "format": fmt}, headers={"Accept": fmt})
        return [{k: v["value"] for k, v in row.items()} for row in json.loads(data)["results"]["bindings"]]

    def versions(self, ids):
        return self.query("""SELECT DISTINCT ?id ?date ?code WHERE {
VALUES ?id { """ + " ".join("<" + CELEX + x + ">" for x in ids) + """ }
?work owl:sameAs ?id .
?new cdm:act_consolidated_based_on_resource_legal ?work ; cdm:act_consolidated_date ?date; owl:sameAs ?code .
FILTER(STRSTARTS(str(?code),"http://publications.europa.eu/resource/celex/"))
}""")

    def files(self, codes):
        return self.query("""SELECT DISTINCT ?code ?format ?item WHERE {
VALUES ?code { """ + " ".join("<" + CELEX + x + ".RON>" for x in codes) + """ }
?exp owl:sameAs ?code; cdm:expression_uses_language <http://publications.europa.eu/resource/authority/language/RON>.
?manifest cdm:manifestation_manifests_expression ?exp; cdm:manifestation_type ?format.
?item cdm:item_belongs_to_manifestation ?manifest.
}""")


def catalogue(records, client, today):
    versions = {r["base"]: set() for r in records}
    for row in client.versions(versions):
        key = row["id"].removeprefix(CELEX)
        day = date.fromisoformat(row["date"])
        if key in versions and day <= today:
            code = "0" + key[1:] + "-" + day.strftime("%Y%m%d")
            if row["code"] == CELEX + code:
                versions[key].add(code)
    candidates = {}
    for r in records:
        base, current = r["base"], r["celex"]
        choices = sorted((v for v in versions[base] if v >= current or current == base), reverse=True)
        candidates[base] = choices + ([base] if current == base else [])
    files = {}
    codes = [x for group in candidates.values() for x in group]
    for i in range(0, len(codes), 20):
        for row in client.files(codes[i:i+20]):
            code = row["code"].removeprefix(CELEX).removesuffix(".RON")
            kind = row["format"]
            if code in codes and kind in ("xhtml", "pdfa2a", "pdfa1a", "pdf"):
                url = row["item"].replace("http://", "https://", 1)
                check(re.fullmatch(ITEM, url), "Adresă CELLAR invalidă")
                files.setdefault(code, {}).setdefault(kind, set()).add(url)
    return candidates, files


def select(record, candidates, files):
    codes = candidates[record["base"]]
    for code in codes:
        formats = files.get(code, {})
        pdf = next((formats[k] for k in ("pdfa2a", "pdfa1a", "pdf") if k in formats), set())
        xhtml = formats.get("xhtml", set())
        if len(pdf) == len(xhtml) == 1:
            return code, next(iter(xhtml)), next(iter(pdf)), codes[0] if codes[0] != code else None
    raise ValueError("Lipsește perechea XHTML și PDF în română pentru ediția curentă sau mai nouă")


def clean(node):
    return " ".join(" ".join(node.itertext()).split())


def parse(xhtml):
    body = html.fromstring(xhtml, parser=html.HTMLParser(encoding="UTF-8", no_network=True)).find("body")
    check(body is not None, "XHTML incomplet")
    for node in body.xpath(".//style|.//script"):
        node.drop_tree()
    text = clean(body)
    check("\ufffd" not in text, "Codare invalidă")
    spans, hashes, start = {}, {}, 0
    for node in body.xpath('.//*[@class="title-article-norm" or @class="oj-ti-art"]'):
        label = clean(node)
        parent = node.getparent()
        if parent.get("id", "").startswith("art_"):
            article = clean(parent)
        else:
            # Consolidări vechi și articolele din anexele Codului de vize.
            parts = [label]
            for child in node.itersiblings():
                if child.get("class", "").startswith(("title-article", "title-division", "oj-ti-art", "title-annex")):
                    break
                parts.append(clean(child))
            article = " ".join(filter(None, parts))
        check(article.startswith(label) and len(article) > len(label), "Articol incomplet")
        start = text.index(article, start)
        key = label
        number = 1
        while key in spans:
            number += 1
            key = f"{label} ({number})"
        spans[key] = [start, start+len(article)]
        hashes[key] = sha(article.encode())
        start += len(article)
    return dict(text=text, intervale=spans, articole=hashes)


def verify(record, code, data, pdf):
    check(pdf.startswith(b"%PDF-") and b"%%EOF" in pdf[-100:], "PDF incomplet")
    first = subprocess.run(["pdftotext", "-f", "1", "-l", "1", "-", "-"], input=pdf,
                           capture_output=True, timeout=30, check=True).stdout.decode()
    identifiers = []
    for header in (data["text"], first):
        header = " ".join(header.split())
        if code.startswith("0"):
            day = date.fromisoformat(code[-8:]).strftime("%d.%m.%Y")
            check(header.startswith((f"{code[:10]} — RO — {day} —", f"{code[1:10]} — RO — {day} —")), "Identitate, limbă sau dată incorectă")
            identifiers.append(header.split(" — ")[3].split()[0])
        else:
            check(" RO " in " "+header[:90] and f"{code[1:5]}/{int(code[-4:])}" in header[:500],
                  "Jurnal Oficial necorespunzător")
    check(len(set(identifiers)) <= 1, "Ediții XHTML și PDF diferite")
    labels = data["articole"]
    check("Articolul 1" in labels and record["ultim"] in labels and len(labels) >= record["articole"],
          "Mai puține articole sau structură schimbată. Necesită verificare manuală")


def update(record, selected, client, today, folder, staging=None):
    staging = staging or folder
    code, xml_url, pdf_url, missing = selected
    xml = client.fetch(xml_url)
    pdf = client.fetch(pdf_url)
    data = parse(xml)
    verify(record, code, data, pdf)
    new = dict(record, celex=code, url=LEX+code,
               consolidare=date.fromisoformat(code[-8:]).isoformat() if code.startswith("0") else None,
               xhtml=xml_url, pdf=pdf_url, sha256=sha(data["text"].encode()), shaXhtml=sha(xml),
               shaPdf=sha(pdf), articole=len(data["articole"]), editieIndisponibila=missing)
    name = record["id"]
    raw = folder/(name+".json.gz")
    previous = json.loads(gzip.decompress(raw.read_bytes())) if raw.exists() else {}
    old = previous.get("articole", {})
    changed = sorted(k for k in old.keys() | data["articole"].keys() if old.get(k) != data["articole"].get(k))
    check(not old.keys()-data["articole"].keys(), "Articole eliminate. Necesită verificare manuală")
    if previous:
        check(len(data["text"]) >= len(previous["text"])*0.90, "Scădere excesivă de volum")
    if new != record or changed:
        new["verificat"] = today.isoformat()
        if data != previous:
            (staging/raw.name).write_bytes(gzip.compress(json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode(), mtime=0))
        if new["shaPdf"] != record.get("shaPdf"):
            (staging/(name+".pdf")).write_bytes(pdf)
    return new, changed


def run(client, folder=EDITIONS, output=Path("rezultat-ue")):
    with tempfile.TemporaryDirectory(dir=folder.parent) as temp:
        return sync(client, folder, output, Path(temp))


def sync(client, folder, output, staging):
    today = datetime.now(ZoneInfo("Europe/Bucharest")).date()
    manifest = folder/"ue.json"
    records = json.loads(manifest.read_text())
    check(records and len({r["base"] for r in records}) == len(records), "Registru UE invalid")
    for record in records:
        check(re.fullmatch(r"(?:ce|ue)[0-9]+[a-z]*", record["id"]) and
              re.fullmatch(r"3\d{4}[RDL]\d{4}", record["base"]), "Identificator invalid")
    output.mkdir(exist_ok=True, parents=True)
    results, updated = [], []
    try:
        candidates, files = catalogue(records, client, today)
    except Exception as exc:
        candidates = None
        problem = str(exc) if isinstance(exc, ValueError) else type(exc).__name__
    for record in records:
        new = record
        try:
            if candidates is None:
                raise ValueError(problem)
            selected = select(record, candidates, files)
            new, changed = update(record, selected, client, today, folder, staging)
            state = "actualizat" if new != record else "neschimbat"
            info = "HTTP 200"
            if new.get("editieIndisponibila"):
                info += " · fără pereche RO pentru " + new["editieIndisponibila"]
        except Exception as exc:
            state, changed = "eroare", []
            info = str(exc)[:155] if isinstance(exc, ValueError) else type(exc).__name__
        updated.append(new)
        results.append(dict(id=record["id"], celex=new["celex"], stare=state, detalii=info,
                            anterior=record.get("sha256"), sha256=new.get("sha256"), shaPdf=new.get("shaPdf"),
                            articoleModificate=changed))
        print(record["id"], new["celex"], state, info, flush=True)
    if updated != records and not any(r["stare"] == "eroare" for r in results):
        (staging/manifest.name).write_text(json.dumps(updated, ensure_ascii=False, indent=2)+"\n")
        for path in staging.iterdir():
            if path.name != manifest.name:
                path.replace(folder/path.name)
        (staging/manifest.name).replace(manifest)
    elif updated != records:
        for row in results:
            if row["stare"] == "actualizat":
                row["stare"] = "nepublicat"
    (output/"report.json").write_text(json.dumps(dict(data=str(today), acte=results), ensure_ascii=False, indent=2)+"\n")
    lines = ["## EUR-Lex · ediții românești · "+str(today), "", "CELEX | Rezultat | Articole modificate", "---|---|---"]
    for row in results:
        lines.append(f"[{row['celex']}]({LEX}{row['celex']}) | {row['stare']} · {row['detalii']} | {len(row['articoleModificate'])}")
    (output/"report.md").write_text("\n".join(lines)+"\n")
    return int(any(r["stare"] == "eroare" for r in results))


if __name__ == "__main__":
    sys.exit(run(Cellar()))
