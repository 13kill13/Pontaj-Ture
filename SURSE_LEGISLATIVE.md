# Verificarea surselor legislative

Sursele sunt extrase din linkurile către Portalul Legislativ din aplicație. Este inclusă și pagina oficială REGES despre Codul muncii. Verificarea săptămânală compară amprentele textului paginilor cu ultima verificare reușită.

Workflow-ul din GitHub Actions poate fi pornit și manual. Prima accesare reușită a fiecărei pagini creează referința ei. Raportul indică paginile noi, modificate și neverificate. Un răspuns blocat face verificarea să eșueze. Pentru sursele inaccesibile se păstrează amprentele anterioare, dacă există. Portalul a răspuns cu HTTP 403 în mediul de lucru la 17 decembrie 2026, astfel că accesul din runner trebuie confirmat la prima rulare.

O schimbare de pagină poate fi și tehnică. Raportul indică necesitatea verificării sursei, a datei intrării în vigoare și a efectului asupra formulelor și ghidurilor. Procedurile și interpretările se actualizează după verificare. Linkurile existente nu garantează că fiecare referință indică actul corect. Actele sectoriale și procedurile interne necesită verificarea competenței și a statutului aplicabil.

Pentru inventar local se poate rula `node scripts/check-legal-sources.mjs --inventory`. Verificarea online necesită acces la paginile oficiale. Aplicația rămâne disponibilă offline cu datele incluse în pachet.


## Limite ale verificării

Monitorul urmărește linkurile existente către Portalul Legislativ și pagina REGES inclusă explicit. Nu confirmă că fiecare link corespunde actului invocat și nu verifică automat interpretarea juridică. Nu acoperă încă procedurile fără o sursă oficială asociată. Pentru fiecare categorie sunt necesare verificarea actului, formei aplicabile, datei intrării în vigoare și, unde este cazul, a procedurilor instituționale.

Calendarul utilizează date ortodoxe pentru sărbătorile mobile. Pentru alte culte, art. 139 prevede reguli privind datele la care sunt celebrate sărbătorile. Aceste date trebuie verificate pentru situația concretă. Regulile locale din 2026 rămân o copie inclusă în aplicație până la actualizarea lor în cod.

## Revizie din 17 decembrie 2026

Pentru actele din catalog, verificatorul compară și titlul returnat de portal cu tipul actului, numărul și anul. Titlurile neconfirmate cer verificare manuală. Identificarea documentului nu confirmă că versiunea consolidată este cea aplicabilă la data faptei.

- [OUG 105/2001](https://legislatie.just.ro/Public/DetaliiDocument/29296), art. 75–76. Fișele pentru acces în fâșie și pescuit folosesc lit. f) și alin. (1) lit. e). Refuzul de legitimare folosește lit. d) și alin. (1) lit. d).
- [OUG 194/2002](https://legislatie.just.ro/Public/DetaliiDocument/309238), art. 134 pct. 2, art. 135 alin. (1) lit. e) și art. 136. Selectează intervalul corespunzător după verificarea dreptului de ședere și a competenței.
- [Legea 61/1991](https://legislatie.just.ro/Public/DetaliiDocument/310735), art. 2 pct. 23 și 26, art. 3, 5 și 6¹. Plata redusă se raportează la suma aplicată pentru faptele acoperite de derogare. Verifică separat excepția de la pct. 6.
- [OG 2/2001](https://legislatie.just.ro/Public/DetaliiDocument/29779), art. 10, 11, 16–19, 25–29. Verifică derogările speciale și cumulul înaintea folosirii sumelor. Pentru înregistrarea refuzului sau imposibilității de semnare se aplică alte condiții decât pentru refuzul primirii copiei.
- [Legea 50/1991](https://legislatie.just.ro/Public/DetaliiDocument/311797), art. 26 alin. (6). Avertismentul este exclus. Fișa pentru lucrări fără autorizație nu propune o sumă redusă automată.
- [IPJ Sălaj despre apelurile la 112](https://sj.politiaromana.ro/ro/comunicate/apelul-la-112-nu-este-o-solutie-pentru-probleme-personale-apelarea-abuziva-se-sanctioneaza). Apelarea abuzivă și alertarea falsă au limite diferite.

Aceasta este o verificare parțială. Simulările PV nu substituie tipizatul și procedurile unității. Scanul IGPF din proiect păstrează textul original. Ciornele vechi nu sunt rescrise automat.
