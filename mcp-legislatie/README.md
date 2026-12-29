# Sincronizarea Portalului Legislativ

[GitHub Actions](https://github.com/13kill13/Pontaj-Ture/actions/workflows/resync-legislatie.yml) pornește verificarea în fiecare luni la 04:00 UTC, adică 06:00 iarna sau 07:00 vara în România. Pentru o rulare manuală alege **Run workflow** pe `main`. Opțiunea `probe` testează doar serviciul SOAP, fără a înlocui copiile.

Scriptul folosește Python, requests și lxml. Nu necesită MCP, AI, cont Supabase sau token GitHub pentru o rulare locală. Din rădăcina repository-ului, pe Linux, poți rula

```bash
python -m venv mcp-legislatie/.venv
mcp-legislatie/.venv/bin/python -m pip install -r mcp-legislatie/requirements-sync.txt
mcp-legislatie/.venv/bin/python mcp-legislatie/resync.py --probe
mcp-legislatie/.venv/bin/python mcp-legislatie/resync.py
```

Dacă există deja un mediu virtual, folosește interpretul lui. Fișierele locale sunt în `mcp-legislatie/sync/`. Poți schimba directorul cu `--out` și indica dosarul `acte/` al unei alte rulări cu `--previous`.

## Biblioteca din aplicație

În **Resurse → Legislație**, ghidul trimite la textul aferent anului ales. În **Operativ → Legislație → Bibliotecă** se poate deschide copia locală. [Catalogul documentelor](../docs/legislatie-completa/CATALOG_OFFLINE.md) distinge actele de regulamentele și normele publicate separat.

`intervale` definește limitele fiecărui articol în textul normalizat, în puncte de cod Unicode, cu limita din dreapta exclusă. Articolele repetate în anexe păstrează ordinea din portal. După analiza unei ediții noi, actualizează împreună `document` din catalog și copia aferentă din `initial.json.gz`. Rulează `npm test` și `npm run build` înainte de publicare. Aplicația citește doar ediția inclusă în build. Sincronizarea GitHub nu schimbă automat fișele, formulele sau ediția publicată.

Catalogul din 29 decembrie 2026 conține 193 de documente naționale și 29 de acte UE. Pentru cele trei anexe fără articole, câmpul `anexaMin` stabilește pragul de respingere al unei pagini trunchiate. Anexele sunt urmărite integral, fără a inventa numere de articol.

[Registrul edițiilor naționale](../docs/legislatie-completa/editii/ro.json) asociază fiecărui text o copie HTML locală fără scripturi, cu tabele și imagini încorporate. Pentru o consolidare nouă se actualizează și această copie. [Registrul UE](../docs/legislatie-completa/editii/ue.json) păstrează CELEX, adresele CELLAR și amprentele fișierelor românești. Textele consolidate UE au rol documentar.

### Sincronizare EUR-Lex

În **Operativ → Admin → Legislație → GitHub Actions**, alege ambele surse, doar România sau doar EUR-Lex. Luni la 04:00 UTC rulează ambele surse. Jobul UE folosește un runner GitHub, independent de PC. Pentru un test manual este disponibilă și comanda `gh workflow run resync-legislatie.yml --ref main -f scope=eu`.

Din rădăcina unui checkout complet, cu mediul virtual activ, instalează `requirements-sync.txt` și utilitarul `pdftotext` din Poppler. Rulează `python mcp-legislatie/resync_eu.py` pentru actele din registrul UE. Programul caută consolidările în [CELLAR](https://publications.europa.eu/webapi/rdf/sparql) și verifică fișierele în limba română, identitatea, data și articolele. Dacă lipsește o pereche, păstrează cea mai nouă ediție completă disponibilă fără a reveni la o versiune mai veche. Câmpul `editieIndisponibila` indică o ediție ulterioară din catalogul general, care poate privi alte limbi.

În raportul `raport-eur-lex` din Actions sau în `rezultat-ue/` local apar hashurile și articolele modificate. La eroare de descărcare ori de validare nu se publică lotul. Dacă fișierele s-au schimbat, după teste și build jobul publică pe main numai edițiile UE. Un conflict la push oprește publicarea. După publicarea de către Cloudflare, redeschide online aplicația pentru actualizarea memoriei locale sau descarcă noul ZIP pentru PC. Revizuiește ghidurile când se schimbă normele. Ele nu sunt rescrise automat.

[Registrul Operativ](../docs/legislatie-completa/audit-operativ.json) leagă fișele de articole, limite și fragmentele evidențiate în cititor. Pozițiile fragmentelor sunt relative la începutul articolului, iar limita din dreapta este exclusă. La un text modificat se reiau confruntarea subdiviziunilor, a cuantumurilor și a derogărilor și verificarea fișelor afectate înainte de schimbarea registrului. Testul verifică referințele și diferențele față de această ediție. El nu poate decide încadrarea unei situații reale.

## Ce se compară

- `GetToken` și `Search` verifică SOAP prin HTTPS cu OUG 105/2001 și termenul „frontiera”. Numărul și anul pot întoarce și alte acte. Pentru sincronizarea efectivă, fiecare document are o referință directă în `acte.json`.
- Pentru fiecare identificator se verifică tipul, numărul și anul sau denumirea codului ori anexei. Scriptul urmează istoricul consolidărilor până la ultima ediție datată cel târziu astăzi în România. O dată lipsă înseamnă că portalul nu a indicat o ediție datată. O copie disponibilă nu atestă că toate prevederile sunt în vigoare.
- SHA-256 se calculează peste textul UTF-8 cu spațiile normalizate, inclusiv conținutul anexelor din pagină. Articolele au și hash individual. Tabelele pot pierde formatarea. Fișierele externe și imaginile nu sunt incluse.
- Se folosește ultima arhivă disponibilă de pe `main`. Pentru actele fără copie anterioară, `initial.json.gz` conține prima descărcare integrală de text din rețeaua locală, cu URL, dată și hash pentru fiecare document. Scriptul verifică hash-ul înainte de reutilizare.
- GitHub păstrează `arhiva-legislatie` până la 90 de zile. Aceasta conține `acte/*.json`, `report.json` și `report.md`. Raportul Markdown apare și în sumarul rulării. Verifică data ultimei citiri reușite pentru fiecare act.
- O eroare păstrează ultima copie validă și marchează rularea ca eșuată. După trei răspunsuri HTTP 520 consecutive la paginile actelor, scriptul oprește cererile rămase. Un eșec la GetToken împiedică Search. Testează local cu `--probe` pentru a compara accesul din cele două rețele.
- Sincronizarea actualizează arhivele de lucru. Modificările fișelor de sancționare, calculelor și instrucțiunilor PV se publică separat, după verificare. Workflow-ul are numai permisiuni de citire.

## Sync Hub

În **Operativ → Admin → Legislație**, alege metoda de lucru. Metodele locale descarcă documente publice și nu necesită autentificare GitHub. Datele rămân pe dispozitiv. Pachetul pentru browser citește paginile consolidate și exportă JSON. Copia inițială salvată în extensie poate fi mai veche decât ultima publicare a portalului.

Pe Windows extrage pachetul complet și pornește `pontaj-sync-windows.cmd`. Pe Linux rulează `bash pontaj-sync-linux.sh`. În Termux, dacă browserul nu permite lansarea directă, deschide manual aplicația și folosește comanda afișată în panou. Instalarea handlerului este opțională. Descărcările folosesc doar ramura publică main și directorul `mcp-legislatie/`.

La prima pornire confirmă numele dosarului local. Singura setare acceptată în `.env` este `SYNC_OUTPUT=sync` sau un alt nume simplu. Nu adăuga credențiale. Rezultatele rămân în afara copiei Git, sub `~/.local/share/pontaj-sync` sau `%LOCALAPPDATA%\PontajSync`. Actualizările înlocuiesc doar textele care trec verificările.

## Runner propriu

La **Self-hosted**, GitHub pune cererea în așteptare. Pe Linux, un timer al utilizatorului verifică la fiecare minut doar acest workflow pe ramura principală. Acceptă numai programări și comenzi manuale. Un job selectat primește o etichetă unică și un [runner de unică folosință](https://docs.github.com/en/actions/reference/security/secure-use#using-just-in-time-runners). Lista de runneri din GitHub poate fi goală între rulări. Rezultatele se păstrează în artefactul `arhiva-legislatie` al rulării. Reînnoirea fișelor din aplicație necesită o verificare editorială separată.

**PC-ul trebuie să fie pornit, conectat la internet, cu sesiunea deschisă, Docker pornit și GitHub CLI autentificat.** Dacă o cerere expiră în GitHub înainte de reconectare, pornește din nou sincronizarea din Admin. Nu se înscrie un runner permanent. Într-un proiect public există risc chiar și cu izolare. Este preferabil un sistem dedicat. Nu acorda contului din container acces la fișierele tale sau la socketul Docker.

### Instalare sau actualizare

1. Pe Linux x64 cu systemd pentru utilizator, verifică `docker info` și `gh auth status`. Instalarea presupune Docker cu rețele bridge în mod izolat, Python 3 și GitHub CLI autentificat ca administrator al proiectului. Acest cont rămâne pe gazdă. Nu introduce credențiale în arhivă.
2. Dintr-o copie verificată a sursei sau din pachetul GitHub extras, rulează `bash scripts/runner/install.sh` fără sudo. Scriptul instalează controlerul în `~/.local/share/pontaj-legislatie-runner`, verifică rețeaua și activează timerul la conectare. Imaginea runnerului este construită din surse oficiale, cu verificarea SHA-256 a arhivei. Jobul rulează fără volume de pe gazdă și scrie într-un spațiu temporar separat. Accesul HTTPS trece printr-un proxy cu lista de destinații din `proxy.py`.
3. Activează variabila cu `gh variable set PONTAJ_SELF_HOSTED -R 13kill13/Pontaj-Ture --body true`. Opțiunea **automat** și programarea de luni folosesc acum acest PC. Din aplicație alege **Self-hosted**. Pentru proba SOAP din GitHub bifează `probe`.
4. Verifică `systemctl --user list-timers pontaj-legislatie.timer` și `journalctl --user -u pontaj-legislatie.service -n 25`. Poți cere o verificare imediată cu `systemctl --user start --no-block pontaj-legislatie.service`.

Pentru revenirea la cloud, șterge variabila cu `gh variable delete PONTAJ_SELF_HOSTED -R 13kill13/Pontaj-Ture` și oprește timerul cu `systemctl --user disable --now pontaj-legislatie.timer`. Lasă jobul deja început să se încheie. Selectează **Cloud GitHub** în Admin.

## Activarea butonului Admin

1. Creează un token GitHub cu acces limitat la repository-ul `13kill13/Pontaj-Ture` și permisiunea **Actions → Read and write**. [Permisiunile GitHub pentru dispatch](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event).
2. În Cloudflare Pages → pontajture → Settings → Variables and Secrets, alege Production. Adaugă un **Secret** numit `GITHUB_LEGISLATION_TOKEN`. Redeploy după salvare. [Configurarea secretelor Pages](https://developers.cloudflare.com/pages/functions/bindings/#secrets).
3. În aplicația online, deschide **Operativ → Admin → Legislație → GitHub Actions → Self-hosted → Sync pe runner propriu**. Sesiunea Supabase este verificată prin funcția `is_operative_admin()`. Doar rezultatul boolean adevărat permite cererea de dispatch. Solicitarea este limitată la fișierul `resync-legislatie.yml` din `main`.
4. Un răspuns HTTP 202 confirmă primirea solicitării de către GitHub. Vezi rezultatul verificării în **Rulări și rapoarte**. Dacă secretul lipsește, declanșarea din aplicație rămâne indisponibilă, iar rularea programată și cea din GitHub sunt independente.
