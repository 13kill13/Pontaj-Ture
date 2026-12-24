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

## Ce se compară

- `GetToken` și `Search` verifică SOAP prin HTTPS cu OUG 105/2001 și termenul „frontiera”. Numărul și anul pot întoarce și alte acte. Pentru sincronizarea efectivă, fiecare document are o referință directă în `acte.json`.
- Pentru fiecare identificator se verifică tipul, numărul și anul sau denumirea codului ori anexei. Scriptul urmează istoricul consolidărilor până la ultima ediție datată cel târziu astăzi în România. O dată lipsă înseamnă că portalul nu a indicat o ediție datată. O copie disponibilă nu atestă că toate prevederile sunt în vigoare.
- SHA-256 se calculează peste textul UTF-8 cu spațiile normalizate, inclusiv conținutul anexelor din pagină. Articolele au și hash individual. Tabelele pot pierde formatarea. Fișierele externe și imaginile nu sunt incluse.
- Se folosește ultima arhivă disponibilă de pe `main`. Pentru actele fără copie anterioară, `initial.json.gz` conține prima descărcare integrală de text din rețeaua locală, cu URL, dată și hash pentru fiecare document. Scriptul verifică hash-ul înainte de reutilizare.
- GitHub păstrează `arhiva-legislatie` până la 90 de zile. Aceasta conține `acte/*.json`, `report.json` și `report.md`. Raportul Markdown apare și în sumarul rulării. Verifică data ultimei citiri reușite pentru fiecare act.
- O eroare păstrează ultima copie validă și marchează rularea ca eșuată. După trei răspunsuri HTTP 520 consecutive la paginile actelor, scriptul oprește cererile rămase. Un eșec la GetToken împiedică Search. Testează local cu `--probe` pentru a compara accesul din cele două rețele.
- Sincronizarea actualizează arhivele de lucru. Modificările fișelor de sancționare, calculelor și instrucțiunilor PV se publică separat, după verificare. Workflow-ul are numai permisiuni de citire.

## Activarea butonului Admin

1. Creează un token GitHub cu acces limitat la repository-ul `13kill13/Pontaj-Ture` și permisiunea **Actions → Read and write**. [Permisiunile GitHub pentru dispatch](https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event).
2. În Cloudflare Pages → pontajture → Settings → Variables and Secrets, alege Production. Adaugă un **Secret** numit `GITHUB_LEGISLATION_TOKEN`. Redeploy după salvare. [Configurarea secretelor Pages](https://developers.cloudflare.com/pages/functions/bindings/#secrets).
3. În aplicația online, deschide **Operativ → Admin → Legislație → Sync acum**. Sesiunea Supabase este verificată prin funcția `is_operative_admin()`. Doar rezultatul boolean adevărat permite cererea de dispatch. Solicitarea este limitată la fișierul `resync-legislatie.yml` din `main`.
4. Un răspuns HTTP 202 confirmă primirea solicitării de către GitHub. Vezi rezultatul verificării în **Rulări și rapoarte**. Dacă secretul lipsește, declanșarea din aplicație rămâne indisponibilă, iar rularea programată și cea din GitHub sunt independente.
