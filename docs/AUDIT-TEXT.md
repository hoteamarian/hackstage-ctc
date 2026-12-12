# Auditul textelor

Procedura cu care s-au verificat, pe 12 decembrie 2026, toate textele dashboard-ului organizatorului: 100 de rânduri în tabel, 40 de propuneri picate la prima verificare și corectate, 5 probleme prinse abia în browser. Se rulează la fel pe orice ecran: aplicația fanului, harta, indiciul de la destinație.

Fișierul e de sine stătător: pașii, întrebările, regulile și glosarul sunt mai jos. Motivarea și sursele fiecărei reguli sunt în `docs/EDITORIAL.md` (toată aplicația) și `docs/EDITORIAL-DASHBOARD.md` (organizatorul). Un exemplu complet de raport e `docs/COPY-DASHBOARD.md`.

## Ce intră în audit

Fiecare text pe care cineva îl vede sau îl aude:
- titluri, etichete, capete de coloană, legende, butoane, linkuri;
- stări goale, erori, încărcare, confirmări, notificări;
- `aria-label`, `title`, `alt` și textele doar pentru cititoarele de ecran (`sr-only`);
- textele construite în cod din cifre și nume (template strings, funcțiile de formatare);
- textele din date (`src/data/*.ts`): nume, descrieri, mesaje, șabloane;
- textele generate de AI, împreună cu promptul care le cere;
- titlul filei din browser (`metadata.title`).

Stările rare intră și ele: 0, lipsa datelor, eroarea, sfârșitul unei acțiuni, primul minut după pornire.

## Pașii

1. **Inventar.** Citește fiecare fișier din zonă, nu doar ce se vede la prima deschidere. Notează fiecare text cu fișierul și locul lui. La dashboard, verificarea a mai găsit 4 texte scăpate la inventar sau păstrate greșit.
2. **Propunere.** Pentru fiecare text: forma nouă sau „rămâne”, plus regula care o cere (numărul din secțiunile cu reguli).
3. **Verificare.** Fiecare propunere trece prin testul ștergerii și prin cele 7 întrebări. Pentru întrebarea 7 citește codul care face acțiunea (condiția, pragul, momentul), nu numele variabilei.
4. **A doua verificare.** Reia toate propunerile cu aceleași întrebări, ca un recenzent care nu le-a scris. Ce pică intră în „Ce nu trecea în prima versiune”, cu motivul. Tabelul îl aprobă omul care răspunde de zonă; rândurile cu ⚠ așteaptă decizia lui.
5. **Aplicare.** Schimbă textele în cod. Rulează `pnpm test`, `pnpm typecheck` și căutarea automată (mai jos).
6. **Browser.** Deschide fiecare ecran pe desktop (1440 px) și pe telefon (375 px) și adu-l în fiecare stare: gol, 0, plin, eroare, acțiune încheiată. Ce prinzi aici intră în „Găsite la implementare” și se corectează în cod și în tabel.
7. **Testul omului de la ecran.** Arată ecranul cuiva care îl folosește (un coordonator de tură la organizator, un fan la aplicația fanului) și întreabă-l ce ar face în următoarele 30 de secunde. Dacă nu știe, textul încă explică sistemul în loc să spună ce e de făcut. Testul îl face un om, nu agentul.
8. **Raport.** `docs/COPY-<ZONA>.md`, în formatul de mai jos.

## Verificarea

**Înainte de toate, testul ștergerii:** dacă ștergi textul și nimeni nu înțelege mai puțin sau nu folosește mai greu ecranul, textul pleacă.

| Nr. | Întrebarea | Se aplică la |
| --- | --- | --- |
| 1 | Termenul e cel din glosar și e folosit la fel peste tot? | orice text |
| 2 | Eticheta e un substantiv, fără verb? | etichete, capete de coloană, titluri descriptive, legende, controale (nu la butoane, propoziții, mesaje către fan și titluri-concluzie) |
| 3 | Fiecare cifră are nume și unitate? | texte cu cifre |
| 4 | Comparația își numește baza, iar diferența mică e gri? | comparații, diferențe, tendințe |
| 5 | Fără „·”, fără virgulă în titlu, fără două puncte ca legătură în frază? | orice text (două puncte între etichetă și valoare sunt permise) |
| 6 | Nicio propoziție nu explică interfața sau metoda? | orice text |
| 7 | Textul spune exact ce face sistemul (pragul, acțiunea, momentul)? | orice text |

**Semne:** ✓ trece; — întrebarea nu se aplică; ⚠ depinde de o decizie deschisă; ✗ pică (doar în prima versiune: tabelul final nu are ✗).

Întrebarea 7 a fost adăugată după prima verificare: „destinația s-a umplut”, pentru un quest care se oprește la 70%, trecea primele șase.

## Reguli pentru text

### Ce rămâne pe ecran

1. **Nu explica interfața sau mecanismul.** Dacă un element cere o propoziție ca să fie înțeles, se schimbă elementul. Nu „Poți modifica datele din meniul de sus.”, nu „…iar cine se plimbă prin apropiere poate veni”.
2. **O informație apare o singură dată pe ecran.** Sursa și intervalul se spun o dată, sus; pe rânduri apare doar excepția („Declarat acum 6 min”).
3. **Subtitlul există doar dacă aduce ceva ce titlul nu are.**
4. **O stare apare doar la excepții.** „Plină” da, „Normală” nu. Starea se spune în text sau prin formă, nu doar prin culoare.
5. **Explicațiile rămân doar pentru erori, restricții și consecințe reale.** O eroare spune problema și soluția.
6. **Nu promova ce nu există.** Fără butoane dezactivate și fără „indisponibil” pentru funcții pe care produsul nu le are.
7. **Fără tiparele de text generat:** entuziasm artificial („experiență incredibilă”), marketing generic („Descoperă o lume…”), promisiuni redundante („Simplu, rapid și sigur.”), detalii tehnice interne, instrucțiuni în loc de acțiune („Accesează secțiunea…”: pune butonul sau linkul).

### Etichete și butoane

8. **Eticheta e un substantiv, 1–4 cuvinte, fără verb:** „Renunțări la coadă”, nu „Au renunțat la coadă”. Controalele la fel: „Sursa mesajelor”, nu „Cine scrie mesajele”.
9. **Butonul spune acțiunea și obiectul ei,** la imperativ, persoana a II-a singular: „Oprește pontul”, „Vezi biletul”. Controalele de redare rămân scurte („Pornește”, „Pauză”). Nu promite mai mult decât face: „Repornește seara” era greșit pentru un buton care duce seara înapoi la 22:40, pe pauză („Revino la 22:40”). Fără expresii idiomatice („Ia-o de la capăt”).
10. **Titlul paginii e numele din meniu.** Titlul care stă singur e nearticulat („Alerte”, „Intervenții”); articolul apare doar cu un complement („Rezumatul serii”). Sentence case, fără punct, fără virgulă.

### Punctuație

11. **Fără „·”.** Excepția e titlul filei din browser („Hartă · NIBIRU”). Două informații de pe același rând au fiecare eticheta ei sau se leagă gramatical: „1 pont și 1 quest”, „44 la 23:07”.
12. **Fără tiparul „subiect, calificativ”.** Relația se spune cu prepoziție sau genitiv: „Vârf la Central Stage”, nu „Central Stage, vârful”; „Demo HACKSTAGE cu date fictive”, nu „Demo HACKSTAGE, cu date fictive”. A fost cea mai des întâlnită cauză de picare la prima verificare, inclusiv în propuneri care tocmai scoseseră „·”.
13. **Două puncte stau doar între o etichetă și valoarea ei** („Coadă la Food Corner: 25 min”), nu ca legătură la mijlocul frazei.

### Cifre

14. **Fiecare cifră are nume și unitate:** „Bar Arena: ocupare 37%”, nu „Bar Arena: 37%”. Într-un tabel, unitatea stă în capul coloanei („Coadă (min)”) și celula are doar numărul; pe telefon, unde capul dispare, eticheta trece lângă valoare („Coadă: 20 min”).
15. **Comparația își spune baza:** „+12% față de 2026”, „Fără intervenții: 252 min”. Diferența are semn, valoare absolută, apoi procent: „−16 min (−6%)”. Între două procente, diferența e în puncte procentuale: „+19 pp”, nu „+144%”. Fără „mai bine” sau „mai rău”: semnul dă direcția, culoarea spune dacă e bine.
16. **Sub pragul de relevanță, diferența rămâne gri:** sub 3% în valoare relativă, sub 2 pp la procente. Pragul se calculează din cifrele afișate, rotunjite.
17. **O tendință are mărime și interval:** „+6 min în ultimele 3 min”, nu „urcă”. „În ultimele 3 min”, nu „în 3 min”, care se poate citi ca viitor.
18. **Zero măsurat și lipsa datelor arată diferit.** „0” înseamnă că s-a măsurat zero; „—” înseamnă că nu se poate măsura, cu motivul în tooltip („Fără cameră”).
19. **Ce are un sfârșit arată ora la care se termină:** „Până la 23:46”, nu „încă 30 min”. Un numărător la secundă își spune subiectul: „Rezervarea expiră în 9:57”, nu „Rezervat încă 9:57”.
20. **Fără telegrafic.** Textul e prea scurt dacă cititorul trebuie să ghicească față de ce, din ce, în ce unitate sau până când.

### Adevăr

21. **Textul spune exact ce face sistemul:** pragul, acțiunea și momentul reale, citite din cod. Prinse la dashboard: „destinația s-a umplut” pentru un quest care se oprește la 70% (nu la 85%); „Primești punctele la sosire” când punctele vin după indiciul de la destinație; „Vezi toate” pentru un link care arată și intervențiile încheiate.
22. **Un șablon nu afirmă ce sistemul nu știe.** „Primele rânduri sunt libere” pleacă, pentru că nimic nu măsoară primele rânduri. Numele sunt nume, nu descrieri: „Artist nou” și „Headliner” au devenit nume fictive de artiști.
23. **O estimare se spune ca estimare.** Pentru organizator: „la 23:25 (estimare)”; „pe la 23:25” rămâne doar în mesajele către fan.
24. **Motivul unei acțiuni automate e o linie de date:** măsura, valoarea, pragul, destinatarii. „Ocupare 13%, sub pragul de 30%. Destinatari: …” Fără povestire și fără persoana întâi. Aceeași cerință intră în promptul AI care îl scrie.

### Consecvență

25. **Un singur termen pentru un concept,** pe toate ecranele și în textele generate (glosarul de mai jos). Un termen nou intră întâi în glosar.
26. **Fără termeni care se citesc în două feluri:** „puncte date” se citește „puncte de date” („puncte acordate”); „fără NIBIRU”, când NIBIRU e și numele festivalului („Fără intervenții”).
27. **Pe același ecran, aceeași etichetă înseamnă aceeași valoare.** Două secțiuni cu surse sau intervale diferite le spun în subtitlu.
28. **Persoana:** impersonal pentru organizator („Redis principal oprit”, nu „Am oprit Redis”); „tu”, persoana a II-a singular, pentru fan.

### Semnele de text generat

29. **Un semn de text generat arată o decizie care lipsește** (ghidul Wikipedia „Signs of AI writing”). Când același lucru are trei nume, lipsește glosarul. Când o diferență de 1% e verde, lipsește pragul de relevanță. Când fiecare rând își duce după el sursa și intervalul, lipsește rândul de sus care le spune o dată. Se repară întâi decizia, apoi fraza. Semnele, pe lângă cele din regula 7:
    - același șablon repetat în titluri: „Central Stage, vârful”, „Oameni la coadă, în tot festivalul”;
    - calcuri din engleză: „Cozile, la cel mai lung”, unde în română se spune „Cele mai lungi cozi”;
    - fraze construite pentru efect: „o dată cu NIBIRU, o dată fără”, „ca la un festival real”;
    - importanța umflată: „−6% mai bine” (aceeași informație de două ori), verde la −1%;
    - un semn de legătură pus peste tot („·”, două puncte, linia de pauză) în locul unei construcții gramaticale.

### Grafice

30. **Titlul graficului.** Pe un ecran care se schimbă în timp real, titlul descrie ce se măsoară („Ocupare pe zone”), pentru că o concluzie fixă n-ar rămâne adevărată. Pe un ecran de rezultate, titlul spune concluzia în cel mult 10 cuvinte (ghidul UE pentru titlurile graficelor): „Intervențiile ridică vârful Central Stage de la 14% la 33%”. Concluzia se calculează din aceleași cifre ca graficul, cu pragul de relevanță (regula 16), și nu se scrie de mână.
31. **Subtitlul graficului spune măsura, cu unitatea în paranteză:** „Ocupare (% din capacitate)”. Intervalul se spune o dată, sub titlul secțiunii.
32. **Etichete pe linii sau legendă, nu amândouă.** Când liniile au numele la capăt, legenda de sus pleacă.
33. **O linie de referință se explică o dată,** în capul coloanei sau în subtitlu: „Ultimele 30 min (prag 85%)”.

## Reguli pentru design

Fonturile, culorile, razele și cardurile sunt decise în `docs/DESIGN.md`, iar auditul nu le schimbă. Regulile de aici privesc felul în care se citește ecranul.

34. **Cifrele cheie sunt cel mai mare text de pe ecran.** Titlul paginii nu le întrece.
35. **Ierarhia vine din dimensiune și spațiu** (`docs/DESIGN.md`, principiul 6), nu din aceeași cutie, același subtitlu gri și aceeași distanță repetate peste tot. Setările implicite repetate fac un ecran să pară generat mai mult decât fontul.
36. **O listă lungă se grupează pe tip, cu antet de grup,** iar ce e la fel pe toate rândurile nu se repetă pe fiecare rând. Când valorile se schimbă în timp real, ordinea rămâne fixă, ca rândurile să nu sară.
37. **Culoarea de alarmă e legată de un prag** și înseamnă același lucru peste tot: peste 85%, ca în alerte, tabele și grafice. O scală continuă, ca heatmap-ul, are legenda în praguri: „Sub 30%”, „30–85%”, „Peste 85%”. Când jumătate din ecran e colorat, culoarea nu mai atrage atenția. Starea se spune și în text sau prin formă (regula 4).
38. **Cifrele sunt tabulare** (`tabular-nums`), aliniate la dreapta în tabele, cu același număr de zecimale pe coloană.

## Româna

| Ce | Forma |
| --- | --- |
| Procent | „85%”, fără spațiu |
| Puncte procentuale | „pp” lângă cifre; „puncte procentuale” în tooltip |
| Minute și metri | „min”, „m”, fără punct |
| Mii și zecimale | „66.955”, „12,5” (`num` din `src/lib/format.ts`) |
| „de” după numeral | când ultimele două cifre fac 00 sau 20–99: „1.422 de ore”, dar „1.403 ore”; în cod, prin `count` din `src/lib/format.ts` |
| Prețuri | „299 lei”, fără „de”, la orice valoare |
| Minus | „−” (U+2212), lipit de număr |
| Interval | „22:40–23:40”, cu linie de pauză scurtă (–), fără spații |
| Lipsa datelor | „—”, cu motivul în tooltip |
| Ora | „23:06”, ceas de 24 de ore |
| Acordul | numele zonelor au toate genurile („Muzeul”, „Food Corner”, „Bar Arena”), deci „plină” sau „goală” nu stau lângă numele zonei: „Muzeul Planetelor peste 85% în ultimele 5 min” |
| Ghilimele și diacritice | „…”; ș și ț cu virgulă dedesubt |

## Glosar

| Concept | Termenul | Nu se folosește |
| --- | --- | --- |
| câtă lume e într-o zonă, față de capacitate | ocupare (%) la organizator; „Aglomerație” e numele butonului de pe harta fanului (`docs/PLAN.md`, „Ecranele fanului”) | încărcare; aglomerare la organizator |
| zonă peste pragul de 85% | timp peste 85%; starea „Plină” | în roșu |
| suma timpului peste 85% pe toate zonele | timp total peste 85% | timp peste 85% (fără „total”) |
| valoarea de la care se schimbă o stare sau pornește o acțiune | prag | linie, limită |
| maximul ocupării în seară | vârf | „vârful” ca etichetă singură |
| timpul estimat de așteptare | coadă (min) | |
| zonă peste 85% pe harta fanului, până scade sub 80% | Aglomerație (substantiv): „Aglomerație la Stand Lunar Mobile” | „plină”, „aglomerat” lângă numele zonei |
| coada pe pinul fanului | clepsidra și „14 min”, singura excepție de la regula 14; în etichetă, „Coadă la Food Corner: 14 min” | „la coadă” după cifră |
| maximul cozii în seară | coadă maximă | coadă max. |
| oameni numărați (în festival, la coadă) | persoane | oameni, lume |
| oameni cu aplicația, care primesc mesaje | fani | utilizatori |
| cei care pleacă de la coadă fără să cumpere | renunțări la coadă | au renunțat |
| persoane × timp la coadă | timp total la coadă (ore) | ore stat la coadă, ore-om |
| pont sau quest, ca colecție | intervenție (doar „Intervenții”, „Intervenții active”) | acțiune, mesaj |
| pontul care spune când scade coada | pont de revenire | „Pont: coada scade” |
| locul spre care trimite un pont sau un quest | destinație | țintă |
| puncte pentru fani | puncte acordate | puncte date |
| fanii care au primit o intervenție | destinatari | au primit, notificări trimise |
| cei care au acceptat-o | acceptări | au acceptat |
| cei care au ajuns la destinație | sosiri | au ajuns, ajunși |
| sursa mesajului | NIBIRU AI sau Șablon | „Cine scrie” |
| sursele cifrelor | Aplicație, Cameră, Declarat | echipă |
| seara simulată fără ponturi și quest-uri | Fără intervenții | fără NIBIRU |

Termenii hărții lui Sebi (prieten, punct de întâlnire, întâlnire, drum, „Tu ești aici”) sunt propuși în `docs/COPY-HARTA.md` și intră aici după acordul lui.

## Căutarea automată

Din rădăcina proiectului; merge la fel în PowerShell și în bash:

```
git grep --untracked -nE "·|în roșu|mai bine|mai rău|fără NIBIRU|puncte date" -- src
```

La organizator se caută și „aglomer”:

```
git grep --untracked -n -i "aglomer" -- src/components/organizer src/night src/quests
```

Când nu găsește nimic, `git grep` iese cu codul 1; nu e o eroare. Fiecare rezultat se citește de mână. Nu contează comentariile, numele de variabile și titlurile filelor („Hartă · NIBIRU”); restul se corectează sau intră în tabel cu motivul.

Virgula în titluri și două puncte la mijlocul frazei nu se caută automat: le prinde întrebarea 5, la citirea fiecărui text.

## Formatul raportului

`docs/COPY-<ZONA>.md`, cu un tabel pe ecran:

```
| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `MapScreen.tsx`, eticheta pinului | „…” | „…” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 11, 14 |
```

„Unde” spune fișierul și elementul. „Regula” trimite la numerele de aici; „ștergere” e testul ștergerii. După tabele, trei secțiuni:
- **Ce nu trecea în prima versiune:** propunerea, întrebarea la care a picat, de ce.
- **Găsite la implementare:** ce a prins browserul.
- **Rămân cum sunt:** textele care trec fără schimbări, ca să se vadă că au fost verificate.

## Promptul pentru agent

Pentru Claude sau Gemini, în rădăcina proiectului. Zona se schimbă după caz:

```
Rulează auditul de text din docs/AUDIT-TEXT.md pe ecranele hărții fanului:
src/components/map/ (fără editor/) și src/app/app/harta/.

Fă pașii 1–4: inventarul complet (inclusiv aria-label, title, stările goale și
textele construite din cifre), propunerile, verificarea cu testul ștergerii și
cele 7 întrebări, apoi a doua verificare. Pentru întrebarea 7 citește codul care
face acțiunea, nu numele variabilei.

Scrie raportul în docs/COPY-HARTA.md, în formatul din document, cu termenii noi
propuși pentru glosar. Apoi oprește-te: nu schimba codul până nu aprob tabelul.
```

După aprobare:

```
Aplică tabelul aprobat din docs/COPY-HARTA.md (pașii 5, 6 și 8 din docs/AUDIT-TEXT.md):
codul, pnpm test, pnpm typecheck, căutarea automată, apoi verificarea în browser
pe desktop și pe telefon, în fiecare stare. Ce prinzi în browser trece în
„Găsite la implementare”.
```

Pasul 7, testul omului de la ecran, îl face Sebi, cu un om care n-a văzut ecranul.
