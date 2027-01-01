# ORACOL — direcția de redesign (Free GPT)

## Scop
Oracol păstrează motoarele de pontaj și conținutul existent, dar reorganizează accesul în jurul a trei întrebări:
- **Ce am făcut?** — calendar, pontaj, istoric, documente.
- **Ce urmează?** — generator, concedii, recuperări și planificare.
- **Ce rezultă?** — bilanț, report, sporuri, salariu și analize.

Biblioteca și spațiul Operativ rămân categorii specializate. Interfața folosește dezvăluire progresivă: funcțiile de zi cu zi sunt la vedere, setările și opțiunile avansate apar în context, iar listele lungi rămân în căutare sau panouri secundare.

## Auditul ramurilor
- \`main\`: bază integrată pentru aplicația online/offline, autentificare Supabase, sincronizare, calcule, documente și modul Operativ.
- \`Future-ish\`: referință de atmosferă și interacțiune (dark UI, orbită, preview offline). README-ul său declară explicit că interfața este un prototip fără cont și sincronizare.
- \`Maybe\`: sursa imediată a acestei ramuri; aduce redesenarea pe 5 piloni și Chronos Studio (inspector de zi, planificare concedii/punți, verificări de conformitate, compoziția orelor, cascadă salarială, dashboard anual).
- \`Inspired\`: pachet de capturi și active de referință, nu bază de execuție.
- \`feature/operative-hub-jac-inspired\`: include îmbunătățiri valoroase pentru persistență locală (partiționare guest/cont, fallback la erori storage, snapshot IndexedDB, autosalvare PV) și documentație/probe aferente. Acestea trebuie portate selectiv și retestate; nu s-a făcut merge al ramurii.
- \`feature/calcul-configurabil\`, \`fix/report-carry-ui\`, \`fix/audit-and-calc-studio\`, \`fix/sectors-legal-refs\`: istorice de schimbări pentru motor, report, audit și surse legislative; nu înlocuiesc snapshot-ul consolidat din Maybe.
- \`codex/autonomous-redesign-setup\`: adaugă reguli specializate pentru arhitectură, UI, securitate, accesibilitate, performanță și QA. Ele sunt folosite ca repere de lucru, nu aduse prin merge.
- \`codex/backup-before-redesign-20261216\`: copie istorică anterioară.

## Principii UI
1. O singură navigare principală, cu cinci spații: Acum, Plan, Rezultate, Bibliotecă, Operativ.
2. Calendarul rămâne punctul de pornire și nu este ascuns într-un meniu.
3. Nu duplicăm comenzi pe mai multe bare; setările, compararea, documentele și administrarea stau lângă contextul lor.
4. Mobilul folosește navigare jos și suprafețe de editare tip sheet; desktopul folosește rail lateral și spațiu de lucru larg.
5. Mișcările sunt subtile și respectă \`prefers-reduced-motion\`; efectele vizuale nu trebuie să întârzie acțiunile.
6. Categoriile sunt conectate prin trimiteri contextuale și breadcrumb-uri, nu prin colecții de pastile.

## Asistentul Oracol AI
- Răspunde la întrebări libere, nu la un set fix de intenții.
- Poate apela opțional la instrumentul oficial Responses API `web_search` pentru informații actuale și surse; utilizatorul controlează această opțiune.
- Poate primi un rezumat al lunii active (profil, coduri de ture, ore însumate), fără notițe personale.
- În această etapă este read-only: nu pretinde că poate modifica pontajul.
- Cere sesiune Supabase validă; API key OpenAI este secret numai în Cloudflare Pages Function.
- Endpoint: \`POST /api/oracol\`; model configurabil prin \`OPENAI_MODEL\`.
- Secret necesar: \`OPENAI_API_KEY\` în Preview environment înainte de redeploy.
- Limitarea din memorie a endpointului este o protecție best-effort; pentru lansare publică trebuie adăugată o cotă persistentă per utilizator (KV / Durable Object) și un plafon de cost.

## Izolare
Toate modificările acestei iterații sunt numai pe ramura \`free-gpt\`. Nu se modifică \`main\`, \`Future-ish\`, Supabase, setările Cloudflare sau domeniul de producție.

## Următoarele consolidări
- Portarea selectivă și testarea \`modules/local-storage.js\` + partitionare guest/cont și snapshot IndexedDB din feature branch.
- Teste browser pentru desktop/mobile, gesturi, back/forward, tastatură și accessibility.
- Conectarea AI la instrumente cu permisiuni explicite (mai întâi citire, apoi acțiuni confirmate), căutare legislativă și web când este configurată.
- Evaluarea fiecărui ghid legislativ cu sursă, dată și statut vizibil; nu transforma automat conținutul vechi în sfat juridic verificat.


## Note despre consolidarea ramurilor

- `main` are o corecție de instalare offline mai nouă decât snapshot-ul `Maybe`: verifică versiunea HTML și hash-urile SHA-256 ale resurselor înainte de a accepta cache-ul. Această corecție a fost portată și extinsă în `free-gpt`, inclusiv pentru CSS-ul Oracol.
- `Inspired` și `docs/jac-reference-screenshots` sunt colecții de capturi vizuale, nu baze de cod pentru aplicația finală.
- `docs/matrice-legislatie` este o ramură de documentare mai veche decât `main`; nu a fost făcut merge.
