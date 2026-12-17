# Verificarea surselor legislative

Sursele sunt extrase din linkurile către Portalul Legislativ din aplicație. Este inclusă și pagina oficială REGES despre Codul muncii. Verificarea săptămânală compară amprentele textului paginilor cu ultima verificare reușită.

Workflow-ul din GitHub Actions poate fi pornit și manual. Prima accesare reușită a fiecărei pagini creează referința ei. Raportul indică paginile noi, modificate și neverificate. Un răspuns blocat face verificarea să eșueze. Pentru sursele inaccesibile se păstrează amprentele anterioare, dacă există. Portalul a răspuns cu HTTP 403 în mediul de lucru la 17 decembrie 2026, astfel că accesul din runner trebuie confirmat la prima rulare.

O schimbare de pagină poate fi și tehnică. Raportul indică necesitatea verificării sursei, a datei intrării în vigoare și a efectului asupra formulelor și ghidurilor. Procedurile și interpretările se actualizează după verificare. Linkurile existente nu garantează că fiecare referință indică actul corect. Actele sectoriale și procedurile interne necesită verificarea competenței și a statutului aplicabil.

Pentru inventar local se poate rula `node scripts/check-legal-sources.mjs --inventory`. Verificarea online necesită acces la paginile oficiale. Aplicația rămâne disponibilă offline cu datele incluse în pachet.


## Limite ale verificării

Monitorul urmărește linkurile existente către Portalul Legislativ și pagina REGES inclusă explicit. Nu confirmă că fiecare link corespunde actului invocat și nu verifică automat interpretarea juridică. Nu acoperă încă procedurile fără o sursă oficială asociată. Pentru fiecare categorie sunt necesare verificarea actului, formei aplicabile, datei intrării în vigoare și, unde este cazul, a procedurilor instituționale.

Calendarul utilizează date ortodoxe pentru sărbătorile mobile. Pentru alte culte, art. 139 prevede reguli privind datele la care sunt celebrate sărbătorile. Aceste date trebuie verificate pentru situația concretă. Regulile locale din 2026 rămân o copie inclusă în aplicație până la actualizarea lor în cod.
