# Changelog — Pontaj Ture (versiunea gratuită)

Format: cea mai nouă versiune sus. Site: https://pontajture.pages.dev/ · Supabase: `hhrrurdxryblpsifksuk` · Repository: `13kill13/Pontaj-Ture`.
Acest proiect este separat de Pontaj Ture Business (alt repository, alt proiect Supabase, alt proiect Cloudflare).

## 2.0 — Calcul personalizat (pregătit 06.12.2026, **nepublicat încă**)

### Funcționalități
- **Calcul personalizat** (Setări → Calcul personalizat): profiluri de calcul pe fiecare calendar, cu roluri semantice, abrevieri (ture), categorii de ore, constante, formule, carduri și legături. Șabloane: MAI 24/48, program normal 8h, gol. Export / import JSON.
- **Roluri cu efect**: tură lucrată, zero, anulează (X, R), concediu. Roluri proprii posibile.
- **R preia orele turei de dedesubt** (14 h peste Z, 13 h peste N, cu modificările din zi); X și R anulează ziua; CO înlocuiește tura cu orele concediului.
- **CS (concediu de studii)** separat de **COS (concediu de odihnă suplimentar)**; ambele scad din obligația lunară în profilul MAI.
- Turele de bază (și concediile) se pot edita și șterge; tură nouă cu rol, metodă de calcul și ore scrise de utilizator păstrate.
- Reportul lunilor anterioare se recalculează în lanț; „Reține orele” rezervă orele pentru luna viitoare.
- Sincronizare Supabase îmbunătățită (instantaneu al stării, Realtime opțional, verificare la 20 s, alegere la conflict între dispozitive).
- Plasă de siguranță la pornire: dacă aplicația nu pornește, oferă copia datelor și resetarea.

### Corecții
- Aplicația nu pornea pentru utilizatorii cu date deja salvate („Cannot access 'state' before initialization”).
- `instalare.html`: eroare de sintaxă în script (filele pe dispozitive și scurtăturile nu funcționau).
- Orele scrise de utilizator într-o tură cu ceas erau ignorate în calcul și în SDSL.
- Conectarea întreba de două ori ce date se păstrează.
- Ghidul „Concedii CO, COS, CM și specific MAI” și textele cu 32/38 zile CO din `main` au fost păstrate (nu se suprascriu).

### Migrații Supabase
- **Nu sunt necesare.** Datele noi intră în `user_data.config_json` (jsonb). Verificat read-only pe `hhrrurdxryblpsifksuk`: tabel `public.user_data` (user_id uuid PK → auth.users, config_json jsonb, updated_at timestamptz), RLS activ, toate politicile cer `auth.uid() = user_id`.
- Datele existente se migrează automat la deschidere (profil de calcul creat din formulele vechi). Nu se șterge nimic.

### Teste
- `npm test` — motor de calcul: Popa Raul, Alexa Robert, R peste Z / N / modificat, X (ThP / TL), concedii (weekend / sărbătoare), CS vs COS, roluri proprii, parser (IF, funcții, erori), validare.
- Build: `npm run build`; `node --check` pe toate fișierele JS; scripturi inline HTML valide.
- Browser (Chromium, desktop 1360 px și telefon 390 px): X / R / CO în calendar, editor de zi, editor de calcul, profil nou din șablon, export, roluri proprii, ștergerea turelor de bază, încărcare cu date salvate de versiuni vechi (fără erori), fără scroll orizontal.
- **Netestat**: sincronizare Supabase în timp real între două dispozitive, autentificare cu cont real, conflicte reale între dispozitive.

### Probleme cunoscute / recomandări
- Realtime nu este activat pe `public.user_data`: aplicația folosește verificarea la 20 s. Pentru sincronizare instantanee: `alter publication supabase_realtime add table public.user_data;` (reversibil cu `drop table`).
- Supabase Security Advisor: `public.rls_auto_enable()` (funcție pentru event trigger) poate fi apelată prin RPC de `anon` și `authenticated`. Recomandat: `revoke execute on function public.rls_auto_enable() from public, anon, authenticated;`.
- Supabase Auth: „Leaked password protection” dezactivat (se activează din Dashboard, dacă planul o permite).
- Politici RLS duplicate pentru rolul `public` (nu sunt riscante); pot fi curățate ulterior.
- Traducerea în engleză / spaniolă acoperă etichetele principale; textele lungi și legislația rămân în română.

### Recuperare în caz de eșec
1. **Cloudflare Pages** → proiectul asociat cu `pontajture.pages.dev` → Deployments → ultimul deployment stabil → *Rollback to this deployment*.
2. **Git**: `git revert -m 1 <commit-ul-de-merge>` pe `main` (declanșează un nou deploy cu versiunea anterioară).
3. **Date utilizator**: nimic nu se șterge; export JSON din Setări → Date. Dacă aplicația nu pornește, mesajul de siguranță oferă „Descarcă o copie a datelor”.

## 1.x — Versiuni anterioare
- Vezi `MODIFICARI_30-11-2026.md` și istoricul Git (`git log`).
