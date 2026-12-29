#!/usr/bin/env python3
"""Sincronizare independentă a actelor publicate de Portalul Legislativ."""

import argparse
from collections import Counter
from datetime import datetime
import gzip
import hashlib
import json
from pathlib import Path
import re
import sys
import time
import unicodedata
from zoneinfo import ZoneInfo
from xml.etree import ElementTree as ET

from lxml import etree, html
import requests
from requests.adapters import HTTPAdapter
from urllib3.exceptions import InvalidHeader
from urllib3.util.retry import Retry

ROOT = Path(__file__).resolve().parent
PORTAL = "https://legislatie.just.ro"
SOAP = PORTAL + "/apiws/FreeWebService.svc/SOAP"
DOC = PORTAL + "/Public/DetaliiDocument/"
UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36")
RO = ZoneInfo("Europe/Bucharest")
TYPE = {"L": "LEGEA?", "OG": "ORDONANTA", "OUG": "ORDONANTA DE URGENTA",
        "HG": "HOTAR[AI]RE", "ORD": "ORDIN"}


class Invalid(Exception):
    """Eroare de verificare fără date de autentificare sau corpuri HTTP."""


class TransportRetry(Retry):
    # The session handles 429, even if the server provided Retry-After.
    RETRY_AFTER_STATUS_CODES = Retry.RETRY_AFTER_STATUS_CODES - {429}


class PortalSession(requests.Session):
    def __init__(self):
        super().__init__()
        self.next_request = 0
        self.cooldown_left = 240
        self.limited = False

    def request(self, method, url, **kwargs):
        if self.limited:
            raise Invalid("Neverificat după limitarea portalului · HTTP 429")
        for pause in (30, 60, 120, None):
            delay = self.next_request - time.monotonic()
            if delay > 0:
                time.sleep(delay)
            response = super().request(method, url, **kwargs)
            self.next_request = time.monotonic() + 1.5
            if response.status_code != 429:
                return response
            try:
                requested = Retry().get_retry_after(response) or 0
            except (InvalidHeader, ValueError, OverflowError):
                requested = 0
            wait = max(pause or 0, requested)
            if pause is None or wait > self.cooldown_left:
                # Do not keep requesting other acts during a long rate limit.
                self.limited = True
                return response
            self.cooldown_left -= wait
            response.close()
            print(f"Portal · HTTP 429 · reîncerc aceeași cerere după {wait:.0f} s", flush=True)
            self.next_request = time.monotonic() + wait


def session():
    s = PortalSession()
    s.headers["User-Agent"] = UA
    s.mount("https://", HTTPAdapter(max_retries=TransportRetry(
        total=2, backoff_factor=1, status_forcelist=(502, 503, 504),
        allowed_methods=("GET", "POST"), raise_on_status=False)))
    return s


def sha(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def clean(text):
    return " ".join(text.replace("\ufeff", "").split())


def fold(text):
    return "".join(c for c in unicodedata.normalize("NFD", clean(text).upper())
                   if not unicodedata.combining(c))


def check_http(response):
    if response.status_code != 200:
        raise Invalid(f"HTTP {response.status_code}")
    return response.content


def soap(s, operation, status, token=None):
    service = "{http://tempuri.org/}"
    free = "{http://schemas.datacontract.org/2004/07/FreeWebService}"
    soap_ns = "{http://schemas.xmlsoap.org/soap/envelope/}"
    envelope = ET.Element(soap_ns + "Envelope")
    call = ET.SubElement(ET.SubElement(envelope, soap_ns + "Body"), service + operation)
    if operation == "Search":
        model = ET.SubElement(call, service + "SearchModel")
        for key, value in [("NumarPagina", "1"), ("RezultatePagina", "5"),
                           ("SearchAn", "2001"), ("SearchNumar", "105"),
                           ("SearchText", "frontiera")]:
            ET.SubElement(model, free + key).text = value
        ET.SubElement(call, service + "tokenKey").text = token
    response = s.post(SOAP, headers={
        "Content-Type": "text/xml; charset=utf-8",
        "SOAPAction": f'"http://tempuri.org/IFreeWebService/{operation}"',
    }, data=ET.tostring(envelope, encoding="utf-8"), timeout=(8, 35), allow_redirects=False)
    status[operation] = response.status_code
    print(f"{operation} · HTTP {response.status_code}", flush=True)
    root = ET.fromstring(check_http(response))
    result = root.find(f".//{service}{operation}Result")
    if result is None:
        raise Invalid(f"Răspuns SOAP nevalid la {operation}")
    if operation == "GetToken":
        if not (result.text or "").strip():
            raise Invalid("GetToken fără rezultat")
        return result.text
    for act in result.findall(free + "Legi"):
        title = fold(act.findtext(free + "Titlu") or "")
        if ("ORDONANTA DE URGENTA NR. 105 DIN 27 IUNIE 2001" in title
                and "FRONTIERA DE STAT" in title and act.findtext(free + "Text")):
            return
    raise Invalid("Search nu a identificat OUG 105/2001")


def fetch(s, doc):
    if not re.fullmatch(r"[0-9]+", doc):
        raise Invalid("Identificator de document invalid")
    response = s.get(DOC + doc, timeout=(8, 35), allow_redirects=False)
    data = check_http(response).decode("utf-8-sig")
    if "</html>" not in data.lower():
        raise Invalid("Document HTML incomplet")
    return html.fromstring(data)


def text_of(element):
    return clean(" ".join(element.itertext()))


def identify(tree, spec):
    body = tree.find('.//div[@id="div_Formaconsolidata"]')
    if body is None:
        raise Invalid("Lipsește forma actului")
    title = body.find('./span[@class="S_DEN"]')
    if title is None:
        raise Invalid("Lipsește titlul actului")
    name = text_of(title)
    normalized = fold(name).replace(".", "")
    prefix = spec.get("denumire") or (TYPE[spec["tip"]] + " NR " + spec["numar"])
    if not re.match(r"^" + prefix + r" DIN \d{1,2} [A-Z]+ " + spec["an"] + r"\b", normalized):
        raise Invalid("Tipul, numărul sau data nu coincid cu actul urmărit")
    # Numărul și anul nu sunt unice între ministere sau regulamente.
    if spec.get("dataAct") and " DIN " + spec["dataAct"] not in normalized:
        raise Invalid("Data actului nu corespunde")
    if spec.get("subiect") and spec["subiect"] not in fold(text_of(body)[:1100]):
        raise Invalid("Obiectul sau emitentul actului nu corespunde")
    return body, name


def last_edition(tree, today):
    versions = []
    for node in tree.xpath('//*[@id="istoric_fa"]/a[starts-with(@title,"Consolidarea din")]'):
        date = datetime.strptime(text_of(node), "%d.%m.%Y").date()
        if date <= today:
            versions.append((date, node))
    if not versions:
        if tree.xpath('//*[@id="istoric_fa"]/a[starts-with(@title,"Consolidarea din")]'):
            raise Invalid("Nicio consolidare disponibilă pentru data curentă")
        return None, None
    date, node = max(versions, key=lambda version: version[0])
    if node.get("href") is None:
        return date.isoformat(), None
    link = re.search(r"/Public/DetaliiDocument/(\d+)$", node.get("href", ""))
    if not link:
        raise Invalid("Trimitere de consolidare invalidă")
    return date.isoformat(), link[1]


def snapshot(s, spec, now):
    doc = spec["document"]
    tree = fetch(s, doc)
    body, title = identify(tree, spec)
    date, latest = last_edition(tree, now.date())
    if latest:
        doc = latest
        tree = fetch(s, doc)
        body, title = identify(tree, spec)
        if last_edition(tree, now.date()) != (date, None):
            raise Invalid("Istoricul consolidărilor s-a schimbat în timpul citirii")
    for node in body.xpath('.//*[@class="TAG_COLLAPSED"] | .//script | .//style'):
        node.drop_tree()
    # Etichetele se pot repeta în anexe. Păstrăm fiecare apariție în ordine.
    text = text_of(body)
    # Indexăm exact corpul articolului, nu prima mențiune a numărului în text.
    articles, spans = {}, {}
    cursor = 0
    counts = Counter()
    for element in body.xpath('.//*[@class="S_ART"]'):
        header = element.find('./span[@class="S_ART_TTL"]')
        label = text_of(header) if header is not None else "Articol fără număr"
        counts[label] += 1
        key = label if counts[label] == 1 else f"{label} ({counts[label]})"
        paragraph = text_of(element)
        articles[key] = sha(paragraph)
        start = text.find(paragraph, cursor)
        if paragraph and start >= 0:
            spans[key] = [start, start + len(paragraph)]
            cursor = start + 1  # pot exista și articole imbricate

    # Anexe publicate separat, fără articole numerotate. Acceptăm doar
    # documentele identificate explicit, cu începutul și dimensiunea verificate.
    if not articles and spec.get("anexaMin") and len(text) >= spec["anexaMin"]:
        articles["Anexă integrală"] = sha(text)
        spans["Anexă integrală"] = [0, len(text)]
    if not articles or len(text) < 200:
        raise Invalid("Nu s-a identificat un corp legislativ complet")
    return {"id": spec["id"], "titlu": title, "url": DOC + doc,
            "consolidare": date, "verificat": now.isoformat(), "sha256": sha(text),
            "articole": articles, "intervale": spans, "text": text}


def atomic_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)


def read_previous(path, key, initial=None):
    if path.exists():
        data = json.loads(path.read_text(encoding="utf-8"))
    elif initial and key in initial:
        data = initial[key]
    else:
        return None
    if (data["id"] != key or sha(data["text"]) != data["sha256"]
            or not isinstance(data["articole"], dict)):
        raise Invalid("Copie anterioară invalidă")
    return data


def compare(before, current):
    if before is None:
        return "inițial", []
    if before["sha256"] == current["sha256"]:
        return "identic", []
    a, b = before["articole"], current["articole"]
    changed = [key for key in dict.fromkeys([*b, *a]) if a.get(key) != b.get(key)]
    return "modificat", changed


def message(exc):
    if isinstance(exc, Invalid):
        return str(exc)
    if isinstance(exc, requests.Timeout):
        return "Timp de așteptare depășit"
    return type(exc).__name__


def sync_act(s, spec, previous, output, now, initial=None, blocked=False):
    key = spec["id"]
    label = spec.get("denumire") if key in ("norme1175", "reg1391") else ""
    code = f"{label or ''} {spec['tip']} {spec['numar']}/{spec['an']}".strip()
    row = {"id": key, "act": spec.get("nume", code), "stare": "eroare", "url": DOC + spec["document"]}
    old = None
    try:
        old = read_previous(previous / f"{key}.json", key, initial)
        row["sha256_anterior"] = old["sha256"] if old else None
        if blocked:
            raise Invalid("Neverificat după trei răspunsuri HTTP 520 consecutive")
        current = snapshot(s, spec, now)
        if old and old.get("consolidare") and (current["consolidare"] or "") < old["consolidare"]:
            raise Invalid("Consolidare mai veche decât copia salvată")
        state, changes = compare(old, current)
        row.update(stare=state, articole_modificate=changes, http=200)
    except (Invalid, requests.RequestException, ValueError, KeyError, TypeError, etree.ParserError) as exc:
        row["eroare"] = message(exc)
        current = old
    if current:
        atomic_json(output / f"{key}.json", current)
        row.update(sha256=current["sha256"], url=current["url"],
                   consolidare=current["consolidare"], verificat=current["verificat"],
                   nr_articole=len(current["articole"]))
    return row


def markdown(log):
    lines = ["# Sincronizarea legislației", "", log["data"], "",
             " · ".join(f"{key} HTTP {value}" for key, value in log["soap"].items())]
    if log.get("eroare_soap"):
        lines.append("Serviciul SOAP nu a trecut verificarea. " + log["eroare_soap"])
    lines += ["", " · ".join(f"{n} {state}" for state, n in log["total"].items()), "",
              "Se compară textul oficial normalizat, inclusiv anexele. "
              "Fișele de sancționare și calculele PV necesită verificare înainte de modificare.",
              "", "| Act | Stare | Ultima citire reușită | Consolidare | Articole | SHA-256 (prefix) |",
              "|---|---|---|---|---:|---|"]
    for row in log["acte"]:
        lines.append(f"| [{row['act']}]({row['url']}) | {row['stare']} | "
                     f"{row.get('verificat', '—')[:10]} | {row.get('consolidare') or '—'} | "
                     f"{row.get('nr_articole', '—')} | "
                     f"{row.get('sha256','—')[:12]} |")
    lines.append("")
    for row in log["acte"]:
        if row["stare"] == "modificat":
            names = ", ".join(row["articole_modificate"]) or "Modificări în afara articolelor indexate"
            lines.append(f"- **{row['act']}** · {names}")
        if row["stare"] == "eroare":
            kept = "Copia anterioară a fost păstrată." if row.get("sha256") else "Fără copie anterioară."
            lines.append(f"- **{row['act']}** · {row['eroare']}. {kept}")
    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=ROOT / "sync")
    parser.add_argument("--previous", type=Path, help="Directorul cu fișierele JSON precedente")
    parser.add_argument("--probe", action="store_true", help="Verifică exclusiv GetToken și Search")
    args = parser.parse_args()
    specs = json.loads((ROOT / "acte.json").read_text(encoding="utf-8"))
    ids = {spec["id"] for spec in specs}
    if len(ids) != len(specs) or not all(re.fullmatch("[a-z0-9]+", k) for k in ids):
        parser.error("Identificatori de acte nevalizi sau duplicați")
    now = datetime.now(RO).replace(microsecond=0)
    log = {"data": now.isoformat(), "soap": {}, "acte": []}
    target = args.out / "acte"
    with session() as s:
        try:
            token = soap(s, "GetToken", log["soap"])
            soap(s, "Search", log["soap"], token)
            print("Confirmat · OUG 105/2001 · frontiera", flush=True)
        except (Invalid, requests.RequestException, ET.ParseError) as exc:
            log["eroare_soap"] = message(exc)
            print("Eroare SOAP · " + log["eroare_soap"], file=sys.stderr)
        if args.probe:
            return int("eroare_soap" in log)
        seed = ROOT / "initial.json.gz"
        initial = json.loads(gzip.decompress(seed.read_bytes())) if seed.is_file() else {}
        failures = 0
        for spec in specs:
            row = sync_act(s, spec, args.previous or target, target, now, initial, failures >= 3)
            log["acte"].append(row)
            print(row["act"], row["stare"], row.get("eroare", row.get("sha256", "")[:12]), flush=True)
            if failures < 3:
                failures = failures + 1 if row.get("eroare") == "HTTP 520" else 0
    log["total"] = dict(Counter(row["stare"] for row in log["acte"]))
    atomic_json(args.out / "report.json", log)
    (args.out / "report.md").write_text(markdown(log), encoding="utf-8")
    print(log["total"])
    return int("eroare_soap" in log or "eroare" in log["total"])


if __name__ == "__main__":
    sys.exit(main())
