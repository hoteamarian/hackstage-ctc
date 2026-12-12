# Standardul editorial NIBIRU

Obligatoriu pentru oricine lucrează la produs: designeri, developeri și agenți AI. Se aplică la fiecare ecran nou și la fiecare schimbare de text. La conflict cu un text existent, câștigă regulile de aici.

> NIBIRU e expresiv în brand și minimalist în funcționare. Personalitatea stă în identitatea vizuală, în festivaluri, în artiști și în experiențe. În Biletele mele, checkout, cont și administrarea biletelor, produsul e precis, discret și eficient. Un produs premium nu explică cât de bine funcționează. Funcționează.

## Obiectivul: claritate maximă cu minimum de text necesar

Nu reducem numărul de cuvinte cu orice preț. Obiectivul nu este minimum de cuvinte, ci maximum de claritate cu minimum de text necesar.

- Un text e prea lung dacă explică interfața, mecanismul sau ce e evident. Un text e prea scurt dacă omul trebuie să ghicească: față de ce, din ce, în ce unitate, până când.
- Fără telegrafic: „Vânzarea începe în 53:14”, nu „Începe în 53:14”; „Rezervarea expiră în 9:57”, nu „Rezervat încă 9:57”; „+12% față de 2026”, nu „+12%” cu baza ascunsă.

## Cum recunoști AI slop în UX writing

Tiparele de mai jos se elimină din întreaga aplicație NIBIRU. Aceeași listă e în `CLAUDE.md`.

| Tipar de evitat | Exemplu |
| --- | --- |
| Explicarea interfeței | „Poți modifica datele din meniul de sus.” |
| Detalii tehnice interne | „Datele rămân la procesator.” |
| Evidențe inutile | „Biletele tale vor apărea aici după cumpărare.” |
| Entuziasm artificial | „Ești la un pas de o experiență incredibilă!” |
| Marketing generic | „Descoperă o lume plină de posibilități.” |
| Promisiuni redundante | „Simplu, rapid și sigur.” |
| Instrucțiuni în loc de acțiuni | „Accesează secțiunea Wallet pentru a vedea biletele.” |

Dacă utilizatorul trebuie să facă o acțiune, oferă-i un buton sau un link direct, nu un paragraf care îi explică unde să se ducă.

## Regulile de UX writing pentru NIBIRU

- Titlurile denumesc secțiunea, nu o explică.
- Butoanele descriu acțiunea concretă.
- Textele secundare apar doar dacă aduc informație nouă.
- Prețurile folosesc formatul „299 lei”, nu „299 de lei”.
- Erorile explică problema și oferă o soluție.
- Mesajele de confirmare sunt scurte și factuale.
- Personalitatea brandului apare în experiențele de discovery și entertainment, nu în checkout sau setările contului.

Secțiunile de mai sus au prioritate față de tot restul documentului și față de orice skill.

## Cele 12 reguli

1. **Nu explica interfața prin text.** Dacă un element are nevoie de o propoziție ca să fie înțeles, schimbă elementul, nu adăuga propoziția.
2. **Fără subtitluri din reflex.** Un titlu are subtitlu doar dacă subtitlul aduce o informație pe care titlul nu o are.
3. **O informație apare o singură dată pe ecran.** Data, locul, prețul, titularul: într-un singur loc, cel mai potrivit.
4. **Fără pași artificiali.** O acțiune opțională nu devine „Următorul pas”. Utilizatorul nu e într-un tutorial.
5. **Fără statusuri pentru stări evidente.** Un bilet valid nu are nevoie de „Bilet activ” și de bulină verde. Statusul apare când schimbă ceva: folosit, anulat, astăzi.
6. **Oferă acțiunea, nu descrierea ei.** Nu „Transfer: permis”, ci butonul care face transferul, dacă există. Dacă nu există, nu se pomenește.
7. **Nu promova ce nu există.** Fără „Revânzare: indisponibilă”, fără butoane dezactivate pentru funcții pe care produsul nu le are.
8. **Fără denumiri de marketing pentru funcții standard.** Fără „Living Ticket”, „Smart”, „Experience” pe lucruri care sunt pur și simplu bilete, liste sau butoane.
9. **Româna peste tot, cu excepția numelor de brand.** Fan Pass, NIBIRU AI, Apple Wallet și Google Wallet sunt nume proprii. Restul e în română: „acces anticipat”, nu „presale”; „Biletele mele”, nu „Wallet”.
10. **Nicio componentă doar ca să umple spațiul.** Un card există pentru un obiect (biletul, evenimentul). Listele de acțiuni sunt rânduri cu linie între ele, nu carduri. O secțiune cu un singur element nu are titlu de secțiune.
11. **Explicațiile se păstrează doar pentru erori, restricții și consecințe reale.** Vârsta minimă, o plată refuzată, un bilet deja scanat, un preț care s-a schimbat: da. Cum se folosește un cod QR: nu.
12. **Testul ștergerii.** Dacă ștergi un text și nimeni nu înțelege mai puțin sau nu folosește mai greu produsul, textul pleacă.

## Cum se scrie

- **Etichetele de butoane sunt verbe, 2–4 cuvinte:** „Afișează codul de acces”, „Tipărește biletul”, „Vezi biletul”.
- **Impersonal, nu la persoana întâi:** „Redis principal oprit”, nu „Am oprit Redis”; „estimare”, nu „ipoteza noastră”. Singura excepție e nota semnată din Studio → Teste.
- **Primul cuvânt contează:** informația importantă stă la începutul rândului.
- **Date pentru oameni:** „15–19 iulie 2027”, nu „15–19 iul. · Tu”.
- **Fără limbaj de sistem:** „Permis”, „Indisponibilă”, „O singură scanare per bilet” se rescriu ca regulă pentru participant sau dispar.
- **Fără numărători decorative:** „în 226 de zile” stă pe pagina festivalului, dacă stă undeva, nu în biletul tău.
- **Aceeași acțiune, un singur loc:** tipărirea, deschiderea biletului sau adăugarea în calendar nu se repetă pe ecran.
- **Ierarhia vine din dimensiune și spațiu,** nu din supratitluri, chips, buline și chenare.

## Termenii testelor și ai vânzării

Aceleași cuvinte, cu același sens, peste tot:

- **Coada de așteptare:** doar adevărata coadă (queue) a vânzărilor pe faze, care pornește singură când vin mai mulți decât pot plăti. La drop nu există coadă; acolo spunem „fără coadă”. Nu folosim „pre-coadă” în interfață.
- **CDN,** nu „margine”: stratul din fața serverelor, care servește paginile din cache și răspunde singur „Epuizat” sau „Încearcă din nou”.
- **Incidente provocate intenționat:** ce se oprește la secunda stabilită în Flash sale (servere, Redis, procesatorul). Se scriu impersonal („Redis principal oprit”), fără clarificări de tipul „nu au apărut din cauza încărcării”: titlul spune deja că sunt provocate.
- **Incidente simulate:** aceleași idei în testul de stres, imitate în cod, pe o copie.

## Excepții justificate

- **Marcajul „simulat”** (decizia 9 din `CLAUDE.md`): un singur loc, banda de sus („Plăți și scanare simulate”). Nicio notă „demo”, „(simulat)” sau „Preț demo” în pagini (auditul din 2 decembrie 2026).
- **Mesajele de consecință:** vârsta minimă, „Deja scanat”, prețul schimbat înainte de plată, plata refuzată rămân, scurte și concrete.

## Verificare

- La fiecare ecran: treci fiecare text prin regulile 1–12 înainte de commit.
- Testul automat `apps/web/test/editorial.test.ts` (se adaugă în etapa 0 din `docs/PLAN-EDITORIAL.md`) caută în cod expresiile interzise. Un text nou interzis pică testul.
- La review: o captură de ecran pe mobil, citită cu întrebarea „ce pot șterge?”.

## Surse

- NN/g: etichete de 2–4 cuvinte, fără explicarea excesivă a comenzilor ([UI copy](https://www.nngroup.com/articles/ui-copy/), [3 Cs of microcopy](https://www.nngroup.com/articles/3-cs-microcopy/)).
- Apple HIG, Writing: claritate înaintea ingeniozității, scurtime, stil consecvent ([Writing](https://developer.apple.com/design/human-interface-guidelines/writing.md), [Q&A cu echipa Apple de UX writing](https://developer.apple.com/news?id=5mcfho5g), [WWDC25, sesiunea 404](https://developer.apple.com/videos/play/wwdc2025/404/)).
- GOV.UK: tai cuvintele pe care oamenii nu le folosesc, informația importantă prima ([handout GDS](https://insidegovuk.blog.gov.uk/wp-content/uploads/sites/24/2014/02/SprintGO_Standards_Style_handout1.pdf), [principii de conținut](https://insidegovuk.blog.gov.uk/2017/02/08/guest-post-sharing-some-user-centred-content-principles/), [Writing for user interfaces](https://gov.uk/service-manual/design/writing-for-user-interfaces)).
- Material Design: comunici doar detaliile esențiale ([Writing](https://material.io/design/communication/writing.html)).
