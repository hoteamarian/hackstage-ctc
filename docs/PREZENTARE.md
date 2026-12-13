# Prezentarea pentru prejurizare: template PowerPoint

Deck-ul e `docs/prezentare/NIBIRU-Fan-Pass-prejurizare.pptx`, în stilul NIBIRU, construit din cod, cu layout-uri refolosibile și cu slide-urile prejurizării deja completate. PDF-ul de rezervă e lângă el. Același fișier servește și la demo-ul final.

## Pentru ce e

**Prejurizarea** e evaluarea intermediară din regulament (Art. 5.6): o echipă de specialiști trece pe la mese în timpul construcției și alege treptat, până la predare, cel mult 11 echipe pentru demo-ul live. Criteriile sunt cele de la jurizare (Art. 6.2): Impact 30%, Funcționalitate 25%, Originalitate 20%, Aplicabilitate 15%, Prezentare 10%.

Ce înseamnă pentru prezentare:
- **Se vede pe laptopul nostru, la masă, de la un metru.** Text mare, puține cuvinte, o idee pe slide. Corpul de text nu scade sub 18 pt.
- **Durează cam 2 minute, apoi trecem în aplicație.** Funcționalitatea (25%) se arată live, nu pe slide.
- **La finală:** 4 minute pe scenă și 3 minute de întrebări (Art. 5.6). Același deck, cu anexa pentru întrebări.

**Fără cifre din simulare** (decis pe 12 decembrie). Seara simulată arată cum funcționează bucla, nu cât câștigă un festival real. Slide-urile spun problema, bucla și efectul în cuvinte. Cifrele apar doar în capturile aplicației, ca parte din interfață.

## Designul: regulile noastre peste nibiru.net

Sursa e `docs/DESIGN.md` (tokeni, tipografie, spațiu) și `docs/EDITORIAL.md` (texte). Tokenii au fost verificați pe nibiru.net în modul luminos (clasa `light`): aceleași valori. Capturile de referință sunt în `docs/prezentare/referinte/`.

**Ce luăm de pe nibiru.net:**
- fundal alb, text `#303030`, mult spațiu, puține elemente;
- fotografia mare de seară, încadrată în pagină, cu colțuri rotunjite (hero-ul de pe prima pagină);
- cardul alb cu chenar roz de 1 px (blocul Promenada, cardurile de eveniment);
- fundalul roz pal `#fff2fb` al paginilor de eveniment, pentru slide-ul de secțiune;
- footerul negru, pentru slide-ul de final;
- butonul roz, complet rotunjit, înalt de 48 px, cu text negru.

**Unde regulile noastre bat site-ul** (`DESIGN.md` §2–4):

| Pe nibiru.net | În prezentare |
|---|---|
| Titluri doar cu majuscule, un cuvânt evidențiat cu roz („FESTIVALURI 2027”) | Sentence case, fără cuvânt colorat, fără etichete mici deasupra titlului („VARA 2026”) |
| Hero cu umbre interioare colorate (roz, mov) | Fără umbre și fără glow; peste fotografie doar un scrim negru simplu |
| Text roz pe fotografie („24 iun. – 5 sept. 2027”) | Roz doar ca fundal, cu text negru |
| Roz pe mai multe elemente din ecran | Cel mult un element roz pe slide, doar unde există o acțiune |
| Helvetica Now Display (licență Monotype) | Instrument Sans, ca în aplicație |

### Tokenii, în tema PowerPoint

| Slot în temă | Valoare | Rol (din `DESIGN.md` §3) |
|---|---|---|
| `dk1` | `#303030` | textul principal |
| `lt1` | `#FFFFFF` | fundalul |
| `dk2` | `#000000` | fundalul slide-ului de final, textul de pe butonul roz |
| `lt2` | `#FFF2FB` | fundalul slide-ului de secțiune |
| `accent1` | `#FFA0D1` | **doar** butonul cu acțiunea (copertă, final), cu text negru |
| `accent2` | `#FF93D9` | chenarul de 1 px al cardurilor |
| `accent3` | `#BCE7FF` | marcajul „acum”, doar ca fundal |
| `accent4` | `#6A6A6A` | textul secundar (5,4:1 pe alb): etichete, footer |
| `accent5` | `#EBEBEB` | liniile subțiri dintre rânduri |
| `accent6` | `#F5F5F5` | fundal de grup, tabele |

Culorile sunt în temă, deci se schimbă dintr-un singur loc, în PowerPoint (Proiectare → Variante → Culori). În afara temei: linia dintre pași `#8A8A8A` (conturul de control, ≥ 3:1). Capturile au conturul roz al cardurilor, ca imaginea din hero-ul nibiru.net.

### Tipografie

**Instrument Sans** pentru tot, în două greutăți: 400 și 700. Arial, Calibri, Aptos și Inter nu intră (`DESIGN.md` §2). Geist Mono e instalat, dar deck-ul nu are cifre tehnice care să-l ceară.

| Rol | Mărime | Greutate | Reguli |
|---|---|---|---|
| Titlul copertei | 60 pt, linie 1,0 | 700 | sentence case, tracking −2%, max 8 cuvinte |
| Titlul slide-ului | 36 pt, linie 1,05 | 700 | max 8 cuvinte, fără punct, aliniat la stânga, aceeași poziție pe toate slide-urile de conținut |
| Titlul de secțiune și de final | 54 pt | 700 | jos-stânga |
| Subtitlu, titlu de card | 24–28 pt | 700 | doar dacă aduce o informație nouă |
| Text | 18–20 pt, linie 1,2 | 400 | minim 18 pt |
| Etichetă, footer | 14 pt | 400–700 | minim; nimic sub 12 pt |

### Grila

Slide 16:9, 13,333 × 7,5 in, adică 1280 × 720 px la 96 px/in. Pașii din `DESIGN.md` §5 rămân: 4, 8, 12, 16, 24, 32, 48, 64.
- margini de 64 px; conținutul are 1152 px lățime;
- titlul slide-ului stă la x 64, y 56; conținutul începe la y 184 și se termină la y 648;
- jos, la y 664: „NIBIRU” în stânga și numărul slide-ului în dreapta, în text secundar, pe layout;
- raze: fotografia mare 24 px, capturile 16 px, cardurile 12 px (cardul din layout 24 px), butonul complet rotunjit;
- fără umbre, gradienți, bare colorate, linii sub titluri, ilustrații desenate sau iconuri decorative.

### Fotografii și capturi

- **Fotografiile NIBIRU din proiect** (`public/img/events/`), cu regulile din `DESIGN.md` §7. Fiecare apare o singură dată în deck:
  - coperta: `hero-169` (stațiunea la apus, din aer);
  - problema: `resort-night-169` (stațiunea noaptea, plină);
  - aplicabilitatea: `promenada-2027-169` (planetele de pe Promenadă, la apus).
- Fotografiile se taie exact la caseta lor, la dublul mărimii, în JPEG (PowerPoint mai vechi nu citește WebP). Colțurile rotunjite sunt forma imaginii în XML (`roundRect`), deci „Schimbă imaginea” din PowerPoint le păstrează.
- **Capturile aplicației** țin locul fotografiei pe slide-ul despre produs:
  - harta echipei din panoul Live, la 23:10, la densitate 2×, fără coloana de alerte: textul ei ar fi ilizibil pe slide și are cifrele simulării;
  - din harta fanului cu „Aglomerație”, la densitate 3× și mărită un pas, doar grupul din est: Bar Central și Food Corner cu minutele de coadă și standul de lângă ele. Decupajul se calculează din pozițiile pinilor în pagină și se oprește înaintea avatarului prietenului.
  Fără telefon desenat (`PLAN.md`, „Forma finală”).
- **Text peste fotografie** doar pe copertă, pe un scrim negru simplu. Generatorul alege cel mai deschis scrim care dă textului alb 4,5:1 pe 95% din pixelii de sub text: acum 40% negru, 4,54:1.
- Logo: „NIBIRU” scris cu Instrument Sans 700, ca `src/components/logo.tsx`. Nu folosim fișierul de logo al NIBIRU.

## Layout-urile din template

Șase layout-uri PowerPoint, cu placeholdere numite (Pornire → Aspect). Slide-urile compun peste ele cardurile, pașii, rândurile și capturile. Pentru un slide nou de același fel, se duplică slide-ul din deck.

| Layout | Ce are | Model pe nibiru.net |
|---|---|---|
| **Copertă** | titlu alb jos-stânga, subtitlu, rândul echipei; pe slide: fotografia încadrată, scrimul, butonul roz | hero-ul de pe prima pagină |
| **Secțiune** | fundal `#FFF2FB`, titlu mare jos-stânga, o propoziție opțională | pagina de eveniment |
| **Doar titlu** | titlul și footerul; baza slide-urilor compuse | — |
| **Titlu și text** | titlul și un bloc de text de 760 px | — |
| **Text și fotografie** | card alb cu chenar roz, textul în stânga, placeholder de fotografie cu colțuri de 16 px în dreapta | blocul Promenada |
| **Final** | fundal negru, „NIBIRU” alb, titlu, rândul echipei; pe slide: linkul, butonul roz, codul QR | footerul |

Tiparele compuse, câte unul pe slide: fotografie și rânduri (2), pașii pe un rând sau pe două (3, A3), captură mare cu rânduri și captură mică (4), două carduri (5), trei coloane (6), tabel de rânduri (A1, A2).

## Slide-urile

Textele sunt în `scripts/deck/content.mjs`, separat de design, și au trecut prin `docs/EDITORIAL.md` și skill-ul `ui-copy`.

| # | Titlu | Ce arată | Criteriul |
|---|---|---|---|
| 1 | Fan Pass trimite mulțimea unde e loc | ponturi și quest-uri alese de AI, pentru NIBIRU; echipa; cu link, butonul „Deschide demo-ul” | Prezentare |
| 2 | După headliner, toată lumea vrea același lucru | fotografia de noapte; cozile, scena mică, sponsorii, fanii | Impact |
| 3 | Bucla care mută mulțimea | vedem, decidem, trimitem, răsplătim, măsurăm | Originalitate |
| 4 | Un panou pentru echipă, harta pentru fan | harta echipei cu aglomerația; în dreapta, ce vede fiecare și, din harta fanului, două baruri cu minutele de coadă. **Aici trecem în aplicație** | Funcționalitate |
| 5 | Două mesaje, pentru oameni diferiți | pontul și quest-ul: pentru cine, ce primesc, de ce acceptă, ce rezolvă | Originalitate |
| 6 | Câștigă fanul, festivalul și sponsorul | trei coloane, câte trei rânduri | Impact |
| 7 | NIBIRU are deja datele și aplicația | plăți, aplicația, porțile, camerele (singurul lucru nou) | Aplicabilitate |
| 8 | Festivalul vede unde e lumea și o mută | echipa; cu link: titlul „Încearcă pe telefon”, linkul, butonul și codul QR | — |
| 9 | Pentru întrebări | slide de secțiune | — |
| A1 | De unde știm ce știm | ce știm, de unde, cât de sigur | întrebări |
| A2 | Întrebările pe care le așteptăm | POS la scene, mutarea pentru puncte, mesajele, cine plătește | întrebări |
| A3 | Cum e construit | seara, semnalele, estimarea, variantele, Claude, aplicațiile, pe două rânduri | întrebări |

**Notele vorbitorului**, pe fiecare slide: textul de spus. Prejurizarea: slide-urile 1–4 în 90 de secunde, apoi aplicația; 5–7 doar dacă rămâne timp. Finala: 1–3 (un minut), aplicația (două minute), 5–8 (un minut).

## Cum se reface

```
pnpm deck:fonts      o singură dată pe laptop: instalează fonturile din docs/prezentare/fonturi
pnpm deck:capture    capturile, cu aplicația pornită (implicit :3000; DECK_APP_URL pentru altă adresă).
                     Cel mai stabil e un build de producție: pnpm build, apoi next start pe alt port
pnpm deck            deck-ul: build.mjs, apoi PowerPoint (fonturi încorporate și PDF)
```

Cu link: `$env:DECK_URL = "https://…"; pnpm deck` pune butonul roz pe copertă și pe final, plus codul QR pe final. Fără link, nu apare niciun element gol.

```
scripts/deck/content.mjs        textele și notele
scripts/deck/build.mjs          tema, layout-urile, slide-urile (pptxgenjs), apoi ce nu face pptxgenjs:
                                culorile temei, colțurile imaginilor, limba română, linkul pe formă
scripts/deck/capture.mjs        capturile (playwright-core cu Chrome-ul instalat, fără browsere descărcate)
scripts/deck/finish.ps1         PowerPoint prin COM: fonturi încorporate, PDF, cu -Renders câte un PNG pe slide
scripts/deck/install-fonts.ps1  fonturile pentru utilizatorul curent, fără drepturi de administrator
docs/prezentare/                deck-ul, PDF-ul, capturile, fonturile (OFL), referințele de pe nibiru.net
```

## Cum a fost verificat

- **Fonturile:** Instrument Sans și Geist Mono, de pe Google Fonts (OFL), cu `fsType` 0 (se pot încorpora) și cu ș, ț, „ ”. Deck-ul salvat de PowerPoint are fonturile în el (`ppt/fonts/`).
- **Fișierul:** validatorul skill-ului `pptx` a trecut pe deck-ul generat, înainte de PowerPoint.
- **Textele:** fără diacritice cu sedilă, fără ghilimele drepte, titluri de cel mult 8 cuvinte, limba `ro-RO` pe tot textul.
- **Vizual:** randările din PowerPoint, citite slide cu slide, plus două ture cu ochi proaspeți (un agent separat), pe lista din `DESIGN.md` §12. Prima tură a găsit cinci probleme, toate reparate: pinii suprapuși și textul ilizibil din capturi, capetele de coloană mai mari decât titlul, coloanele înghesuite din A3, titlul de final rupt după „e”. A doua tură a găsit etichetele prea mici în harta fanului, rândurile din A3 prea apropiate, textul de lângă captură mai jos decât ea și „plătește … plăți”; toate reparate. A rămas pinul „Acces rapid” tăiat de marginea hărții echipei, cum e și în aplicație.
- **Varianta cu link:** construită și randată separat; butonul nu e subliniat (linkul e pe formă), iar codul QR stă lângă text.

## Riscuri

| Dacă | Atunci |
|---|---|
| Deck-ul se deschide pe alt calculator, fără fonturi | Fonturile sunt încorporate în `.pptx`, iar PDF-ul le are în el. Prezentăm de pe laptopul nostru |
| Se schimbă aplicația | `pnpm deck:capture`, apoi `pnpm deck` |
| Laptopul e 16:10, nu 16:9 | Benzi subțiri sus și jos; proiectorul de la finală e de regulă 16:9 |
