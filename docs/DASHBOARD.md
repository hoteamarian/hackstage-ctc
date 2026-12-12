# Dashboard-ul organizatorului: planul

**Scop.** Un panou pe care o echipă de operațiuni l-ar folosi la un festival real: ce zone sunt pline, unde se stă la coadă și cât, ce face NIBIRU în privința asta. Fiecare cifră vine dintr-un semnal care există la un festival (scanări la porți, plăți la case, camere deasupra cozilor, locații din aplicație, declarații ale echipelor) și spune de unde vine și cât e de proaspătă. În demo, seara e un scenariu cu început și sfârșit, pe care îl pornești, îl oprești și îl dai înainte minut cu minut. La final, „cu și fără intervenții” arată în cifre și grafice ce a schimbat motorul.

## 1. Ce am aflat

- **Ghidul oficial (HSE, Marea Britanie):** monitorizarea mulțimii înseamnă numărul total față de capacitatea sigură, cum sunt răspândiți oamenii pe sit și punctele strâmte, inclusiv cozile. Scopul e să vezi supraaglomerarea devreme și să reacționezi.
- **Siguranța mulțimilor** (Keith Still, coautor al capitolului despre mulțimi din Purple Guide): densitatea se exprimă în persoane pe m²; debitul crește până pe la 2–3 persoane pe m², iar peste ~5 riscul e mare. Pragurile se stabilesc din evaluarea riscului fiecărui eveniment.
- **Analiza cozilor** (Qminder, Qwaiting, V-Count, Microsoft Connected Spaces): timpul de așteptare (cu percentila 90 în analizele de după), lungimea cozii, câți sunt serviți pe oră, câți renunță.
- **Dashboard-uri de festival** (Ticket Fairy, NEC Birmingham; surse de vânzători, ilustrative): un singur ecran care leagă porțile, plățile și camerele; praguri care declanșează o acțiune; un ecran pentru acum și unul pentru ce s-a întâmplat.

**Pentru noi:** cât de plină e fiecare zonă față de capacitatea ei; cât se stă la coadă și încotro merge; alerte cu o acțiune; după seară, ce s-a întâmplat. Nu bani estimați.

## 2. Principii

- **Doar cifre măsurabile la un festival real,** fiecare cu sursa ei (aplicație, cameră, case, declarat) și cât e de proaspătă („acum 1 min”).
- **Puține cifre, fiecare cu o decizie în spate.**
- **Precizia estimării se spune:** am măsurat-o în faza 2 (aglomerarea la 15% din capacitate și coada la 5 minute de cea reală, în cel puțin 90% din momente, pe 6 seri).
- **Un singur loc arată ce nu se poate măsura în realitate:** „cu și fără intervenții”, care spune că e o simulare și cu ce ipoteze.

## 3. Ce arătăm și de unde

| Măsura | Cum o calculăm | Semnalul real | Unde apare |
|---|---|---|---|
| Oameni în festival | scanările la intrare | porțile | Live |
| Aglomerarea zonei, % din capacitate | oamenii din aplicație ÷ ponderea aplicației ÷ capacitate; la scene, și declarația echipei | aplicația, echipele | Live, Zone |
| Vârful zonei în seara asta, cu ora | maximul aglomerării, minut cu minut | la fel | Zone, Rezultate |
| Minute peste 85% | câte minute a stat zona peste prag | la fel | Zone, Rezultate |
| Coada acum, în minute | oameni la coadă (camera) ÷ plăți pe minut (case) | camera și casele | Live, Zone |
| Coada maximă în seara asta, cu ora | maximul cozii, minut cu minut | la fel | Zone, Rezultate |
| Încotro merge coada | ultimele citiri ale camerei: crește, scade | camera | Zone, alerte |

**Lăsate deliberat afară:**
- percentila 90 a cozii (cere timpii fiecărui om, nu doar lungimea cozii);
- densitatea pe m² (cere suprafețele zonelor);
- serviți pe minut (util managerului de bar, nu pe ecranul general);
- banii.

**Capacitățile** sunt estimate de noi; la un festival real le dă organizatorul, din autorizație și din evaluarea riscului. Pagina o spune o singură dată, discret.

## 4. Scenariul

**Seara:** „Vârful de după headliner”, de la 22:40 la 23:40. Pagina se deschide pe pauză, la 22:40.

**Bara de scenariu** (sus, pe toate paginile organizatorului):
- „Pornește” / „Pauză” (butonul principal, roz);
- „+1 min”: pe pauză, avansează exact un minut de festival, cu deciziile lui;
- viteza: 1×, 2×, 5×;
- linia timpului, cu capitolele; un capitol încă neajuns se poate apăsa și seara rulează până acolo;
- „Ia-o de la capăt”: înapoi la 22:40, pe pauză, aceeași seară;
- NIBIRU AI / Șablon.

**Capitolele:**

| Ora | Capitol |
|---|---|
| 22:40 | Headliner la Arena |
| 23:00 | Se termină concertul |
| 23:10 | Vârful la mâncare |
| 23:30 | Cozile scad |
| 23:40 | Finalul |

**La 23:40,** seara se oprește singură, iar o bandă scurtă duce la Rezultate.

**Nu facem** salt înapoi la un capitol: „Ia-o de la capăt” și apoi capitolul dau aceeași seară în modul Șablon. Cu Claude, alegerile pot diferi de la o rulare la alta, iar asta se spune.

**Aplicația fanului** deschisă singură (pe telefonul unui jurat) pornește seara fără pauză, ca să fie vie.

## 5. Paginile

**Navigația:** Live · Zone · Rezultate. Vechiul `/interventii` duce la `/rezultate`.

### Live (`/`)

- **Rândul de sus, patru cifre:**
  - În festival (cu schimbarea din ultimele 10 minute);
  - Zone pline (câte și care);
  - Cea mai lungă coadă (zona, minutele, urcă sau coboară);
  - Intervenții active.
- **Harta**, ca acum, cu săgețile intervențiilor.
- **Coloana din dreapta:**
  - **Alertele**, cel mult patru, cele mai noi sus;
  - **intervențiile active.**

**Regulile alertelor** (fiecare cu prag și durată, ca să nu pâlpâie):

| Alerta | Când apare | Când dispare |
|---|---|---|
| „Food Corner plină de 6 min” | zona peste 85% cel puțin 5 minute la rând | sub 85% |
| „Coada la Berăria crește: 12 → 25 min” | coada peste 15 minute și în creștere 3 citiri la rând | nu mai crește sau sub 15 minute |
| „Central Stage la 9% cât cântă Artist nou” | o scenă sub 20% cât are un set | peste 20% sau setul s-a terminat |

Sub fiecare alertă: ce face NIBIRU („pont spre Bar Arena”, „quest activ”) sau „nicio intervenție”.

### Zone (`/zone`)

**Tabelul**, un rând pe zonă:
- Zonă;
- Acum (bară și procent);
- Vârf (procent și ora);
- Minute peste 85%;
- Coadă acum;
- Coadă maximă (minute și ora);
- Ultimele 30 de minute (o linie mică a aglomerării);
- Sursa și când („cameră, acum 1 min”).

Sub tabel rămân declarațiile, pentru zonele fără cameră.

### Rezultate (`/rezultate`)

În ordine:
1. **„Cu și fără intervenții”** (secțiunea 6);
2. **Rezumatul serii:** primele 5 zone după minutele peste 85%, cu vârfurile; coada maximă la fiecare loc cu cameră;
3. **Intervențiile:** lista de acum.

Pagina se completează minut cu minut și e întreagă la 23:40.

## 6. „Cu și fără intervenții”: cifre și grafice

**Deasupra, două rânduri:** „Fără intervenții înseamnă aceeași seară simulată cu aceleași persoane, dar fără ponturi și quest-uri.” și „Valori simulate de la prima intervenție (23:00) până la 23:40.” (textele: `docs/COPY-DASHBOARD.md`).

**Patru cifre mari, de la prima intervenție încoace**, fiecare cu valoarea cu intervenții, dedesubt „Fără intervenții: …” și diferența absolută și relativă („−16 min (−6%)”, „+19 pp”). Sub pragul de relevanță (3%, 2 pp) diferența e gri.

| Cifra | Ce numără |
|---|---|
| Minute în roșu | suma, pe toate zonele, a minutelor peste 85% |
| Ore la coadă | toți fanii, adunat: oameni la coadă × minute |
| Au renunțat la coadă | câți au văzut coada și au plecat fără să cumpere |
| Central Stage, vârful | aglomerarea maximă a scenei goale |

Un rând mic dedesubt: punctele date (ce a costat).

**Două grafice în timp**, de la 22:40 la ora curentă. Fiecare are o singură măsură, deci nicio axă dublă:
- **Central Stage, % din capacitate**;
- **Oameni la coadă, în tot festivalul.**

Pe fiecare:
- două linii: „Cu intervenții” (culoarea textului) și „Fără intervenții” (gri);
- numele scrise la capătul liniilor;
- o linie verticală punctată la prima intervenție;
- la trecerea mouse-ului, valorile amândurora la minutul acela.

Liniile merg suprapuse până la prima intervenție, apoi se despart. Asta e dovada vizuală că diferența vine din intervenții.

**Un grafic pe zone, „Minute în roșu”:** pentru zonele care au trecut de 85%, câte un rând cu două puncte (fără, gri; cu, culoarea textului) unite de o linie, ordonate după diferență.

**Ipotezele, la vedere** (o casetă mică):
- 40% dintre fani au aplicația cu locația pornită;
- un pont e acceptat de 70% dintre cei care câștigă cel puțin 10 minute;
- un quest e acceptat de ~12% dintre cei care se plimbă;
- fanii se mută în grupuri de 3.

Un rând leagă la sensibilitatea măsurată (secțiunea 9 din `docs/FAZA-3.md`).

**Cifrele vin din ce s-a întâmplat exact în cele două seri simulate** (nu din estimare), pentru că asta e comparația. Restul dashboard-ului arată estimarea, ca la un festival real.

## 7. Ce scoatem

- „Pierdut la cozi … lei” și „Plăți la sponsori”;
- butonul „Se termină concertul de la Arena” (devine capitolul de la 23:00);
- seara care merge la nesfârșit;
- secțiunea „Efectul” de acum (înlocuită de secțiunea 6).

## 8. Planul de implementare

Fiecare pas se termină cu typecheck, lint, teste și un commit.

### Pasul 1. Scenariul și bara de control

- **`src/sim/scenario.ts`** (nou): `SCENARIO = { title, start: 22:40, end: 23:40, chapters: [{ at, title }] }`.
- **`src/sim/runner.ts`:**
  - seara pornește pe pauză;
  - `stepMinute()` folosește mecanismul de acum de „rulează până la minutul X”, cu deciziile pe drum;
  - `jumpTo(minute)` merge doar înainte;
  - seara se oprește singură la `SCENARIO.end`;
  - `restart()` lasă seara pe pauză;
  - `endArenaSet` dispare.
- **`src/store/sim-controls.ts`:** `playing` pornește `false`. Aplicația fanului deschisă singură îl pune `true`.
- **`src/components/organizer/scenario-bar.tsx`** înlocuiește `time-controls.tsx`: butoanele, viteza, linia timpului cu capitolele (cele trecute marcate, cele viitoare apăsabile), modul.
- **Teste** (`test/runner.test.ts`):
  - pornește pe pauză la 22:40;
  - „+1 min” avansează exact un minut;
  - saltul la 23:00 trece prin deciziile de pe drum;
  - seara se oprește la 23:40;
  - după „Ia-o de la capăt”, aceeași seară în modul Șablon.

### Pasul 2. Istoricul serii

- **Motorul** (`src/sim/engine.ts`): adevărul fiecărei zone primește `queued`, câți oameni stau la coadă.
- **`src/night/history.ts`** (nou, fără React). Câte un rând pe minut:
  - estimarea fiecărei zone: aglomerare, coadă, sursă;
  - adevărul celor două seri, cu și fără: aglomerare și coadă pe zonă, oameni la coadă, câți au renunțat.

  Runner-ul îl scrie la fiecare minut nou, iar seara fără intervenții avansează în pas cu el.
- **`src/night/metrics.ts`** (nou, funcții pure): vârful și ora lui, minute peste prag, tendința cozii, ore la coadă, diferențele cu/fără.
- **`src/store/night.ts`** (nou): istoricul pentru pagini. Se golește la „Ia-o de la capăt”.
- **Scoatem** `src/quests/effect.ts`, `src/store/effect.ts` și `night-effect.tsx`.
- **Teste** (`test/night.test.ts`):
  - rândul fiecărui minut e egal cu estimarea din minutul acela;
  - până la prima intervenție, cele două seri au istoricul identic;
  - metricile pe un istoric scris de mână.

### Pasul 3. Graficele

**`src/components/charts/`** (nou, SVG simplu, fără bibliotecă):
- `sparkline.tsx`: linia mică din tabel;
- `line-chart.tsx`: două serii, axă de timp, prag, marcaj vertical, hover cu valorile;
- `dumbbell.tsx`: rândurile cu două puncte.

**Paleta:** culoarea textului și gri, verificate cu validatorul din ghidul de vizualizare, pe fundalul deschis. Fiecare grafic are și un tabel ascuns pentru cititoarele de ecran.

### Pasul 4. Pagina Zone

**`src/components/organizer/zone-table.tsx`** înlocuiește `zone-list.tsx`: coloanele din secțiunea 5, linia mică, sursa și când. Pe telefon, rândul se strânge în două linii.

### Pasul 5. Live

- **`kpi-row.tsx`** înlocuiește `festival-stats.tsx`.
- **`src/night/alerts.ts`** (nou, funcție pură): regulile din secțiunea 5, din istoric și din intervenții.
- **`alerts.tsx`:** în coloana din dreapta, deasupra intervențiilor active.
- **Teste** (`test/alerts.test.ts`): fiecare regulă apare și dispare la prag și după durată, iar alertele sunt cel mult patru.

### Pasul 6. Rezultate

- **`src/app/(organizer)/rezultate/page.tsx`**, cu `/interventii` redirecționat aici.
- **`comparison.tsx`:** cifrele, cele două grafice, graficul pe zone, ipotezele.
- **Rezumatul serii** și lista de intervenții.
- **La 23:40,** banda „Seara s-a încheiat”, cu legătura spre Rezultate.

### Pasul 7. Verificare și documente

- **Browser:** Live, Zone și Rezultate la 1440 × 900 și pe telefon; seara rulată de la 22:40 la 23:40, cu „+1 min” și capitolele.
- **Măsurătoarea:** cifrele „cu și fără” pe cele 6 seri, trecute aici.
- **Documentele:** `docs/PLAN.md` (rutele, scenariul) și `docs/FAZA-3.md` (comparația).

## Ce am construit și ce am măsurat

Toți pașii din secțiunea 8 sunt făcuți, fiecare cu testele lui.
- **Scenariul:** pauză la pornire, „+1 min”, capitolele, oprirea la 23:40 (`test/runner.test.ts`).
- **Istoricul:** `src/night/` și `test/night.test.ts`.
- **Alertele:** `test/alerts.test.ts`.
- **Comparația pe 6 seri:** `test/results.test.ts`.

**Cu și fără intervenții,** pe seed-ul demo-ului și pe seed-urile 1–5, de la prima intervenție (23:00) la 23:40, în modul Șablon:

| | Cu intervenții | Fără intervenții | Diferența |
|---|---|---|---|
| Minute în roșu (toate zonele) | 236–266 | 252–278 | 4–9% mai puține |
| Au renunțat la coadă | 6.460–6.950 | 6.630–7.120 | 1–3% mai puțini |
| Central Stage, vârful | 28–33% | 13–17% | +14 până la +19 puncte procentuale |
| Ore stat la coadă | 1.340–1.459 | 1.351–1.461 | practic la fel (0–1%) |

**Ce înseamnă:**
- NIBIRU umple scena goală și scurtează timpul în care zonele sunt roșii.
- Timpul total stat la coadă abia se schimbă. Ponturile mută oameni între cozi, dar nu adaugă case, iar la vârf locurile cu mâncare sunt pline toate odată. O spunem așa.

**Testele cer:**
- mai puține minute în roșu și mai puțini care renunță, pe toate cele 6 seri;
- Central Stage cu cel puțin 10 puncte mai sus;
- orele la coadă nu mai multe.

**În browser,** seara demo dă exact aceleași cifre ca testul (236/252 minute, 33%/14%), pentru că bucla din browser și testele rulează aceiași pași.

**O limită văzută pe pagina Zone:** la începutul unui val, estimarea cozii poate sări peste adevăr câteva minute. La Berăria apare un vârf estimat de 44 de minute la 23:07, față de ~35 real. Plățile din ultimele două minute sunt atunci încă puține. Testele de precizie (cel mult 5 minute eroare în 90% din momente) trec.

## 9. Pentru mai târziu

- graficele mari pe fiecare zonă, cu intervențiile marcate;
- coada înainte și după, pentru fiecare intervenție;
- „aceeași comparație pe 6 seri”, rulată la cerere în pagină;
- al doilea scenariu, plecarea cu autobuzul (02:50–03:30), în faza 7.

## 10. De decis

Implicit, dacă nu hotărâm altfel:
- **Pragul „plină”:** 85% la toate zonele. Pragurile pe feluri de zone (scene, baruri) vin dacă organizatorul le cere.
- **Finalul:** 23:40.
- **Capacitățile:** estimate de noi, spus o dată pe pagina Zone.

## Surse

- HSE, [Monitor the crowd](https://www.hse.gov.uk/Event-Safety/crowd-management-monitoring.htm)
- G. Keith Still, [Crowd density](https://gkstill.com/Support/crowd-density/index.html) și [Density and flow](https://gkstill.com/Support/crowd-flow/DensityFlow.html)
- Cambridge City Council, [Event crowd density descriptor](https://cambridge.gov.uk/media/7325/app-10-event-crowd-density-descriptor.pdf)
- The Purple Guide, [Crowd management](https://www.thepurpleguide.co.uk/crowd-management)
- Qminder, [The ROI of queue analytics](https://www.qminder.com/blog/roi-of-queue-analytics/)
- Qwaiting, [Queue analytics data businesses ignore](https://blog.qwaiting.com/queue-analytics-data-businesses-ignore/)
- V-Count, [Queue management dashboard metrics](https://v-count.com/faq-item/what-metrics-can-i-see-on-the-queue-management-solution-dashboard/)
- Microsoft, [Queue management analytics](https://learn.microsoft.com/en-us/dynamics365-release-plan/2021wave2/connected-spaces/dynamics365-connected-spaces/queue-management-analytics)
- Ticket Fairy, [Festival ops dashboards](https://www.ticketfairy.com/blog/festival-ops-dashboards-from-guessing-to-knowing) (vânzător)
- Intel, [NEC real-time occupancy monitoring](https://www.intel.com/content/www/us/en/customer-spotlight/stories/national-exhibition-centre-customer-story.html) (vânzător)
