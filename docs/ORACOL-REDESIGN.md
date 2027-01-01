# Oracol — Timefield

## Viziunea

Oracol este un instrument de orientare în timp, nu un panou cu categorii. Calendarul orbital este suprafața principală: zilele, turele și reperele lunii se văd într-o singură orbită. Selectarea unei zile schimbă imediat fereastra de context, iar acțiunile potrivite se deschid din butonul „+”.

Căutarea contextuală găsește orice funcție după scop — de exemplu concediu, salariu, tipar de ture, raport, lege sau export. Funcțiile existente se deschid ca instrumente temporare peste calendar și întorc persoana la orbită după închidere. Pe telefon, instrumentele devin foi de lucru; pe desktop, panouri laterale.

## Interacțiune

- Orbită lunară cu selectare directă a zilei, semnale pentru ture și salt rapid la ziua curentă.
- Panou de zi care arată tura, orele, starea și acțiunile contextuale.
- „+” expandabil pentru marcarea turei, absențe, generarea programului și asistent.
- Căutare liberă pentru restul funcțiilor, fără navigare permanentă pe categorii.
- Mișcare discretă, feedback la selectare și respectarea preferinței pentru mișcare redusă.

## Date și funcții

Motorul de calcul, sincronizarea, formularele, documentele, biblioteca și spațiul Operativ rămân în aplicație și sunt deschise din context. Calendarul și datele locale rămân sursa de lucru. Aplicația păstrează arhitectura PWA/offline și cache-ul trebuie actualizat la fiecare schimbare de resurse.

## Asistent Oracol AI

Asistentul rulează local în browser prin WebLLM și modelul Qwen3-0.6B. Nu cere cont separat, cheie API sau secret Cloudflare, iar conversația și rezumatul calendarului nu sunt trimise către un API. Prima folosire descarcă runtime-ul și modelul, apoi browserul îl păstrează pentru utilizările următoare. Este necesar un browser cu WebGPU și suficientă memorie; modelul local nu poate căuta live pe internet. Rezumatul de context exclude notițele personale.

## Izolare

Schimbările acestei iterații se publică numai pe ramura `free-gpt`. Nu se modifică alte ramuri, date Supabase, setările Cloudflare sau site-ul principal.
