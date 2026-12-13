# Simularea realistă: planul de implementare

**Cine:** Marian. Sebi face review la contract (`zones.ts`, pinii și catalogul hărții), fără să adauge standuri.
**Gata când:** seara are ~100.000 de vizitatori și ~500 de case în 37 de puncte de servire. Oamenii rămân la scenă după un set și pleacă din cozi prea lungi. Ponturile ajung la cine le poate folosi și pot trimite oamenii în mai multe locuri deodată. Pagina Rezultate arată minutele de coadă economisite, pe 30 de seed-uri pereche, cu interval de încredere.

Cercetarea din spatele planului, cu sursele și măsurătorile, e în `reports/Simulare de mulțime mai realistă.md`. Notițele sunt în `research_notes/Simulare de mulțime mai realistă/`.

## 1. Ce am aflat

Măsurat pe 13 decembrie, pe codul din `marian` (seed 2026, apoi seed-urile 1 și 2):

- **Pontul de la 23:06 n-a mutat pe nimeni.** „La Berăria NIBIRU nu e coadă, aici se așteaptă 24 min” a ajuns la 31 de vizitatori cu aplicația, iar 0 l-au acceptat. În toată fereastra 23:00–23:40, ponturile mută 50–120 de vizitatori, dintr-o coadă de ~1.800 la Food Corner. Așteptarea medie acolo rămâne 15,9 → 16,0 min.
- **Nu oamenii sunt problema, ci cui ajunge mesajul.** Cu `PONT_ACCEPT` 1 (toți acceptă) sau `APP_SHARE` 1 (toți au aplicația), Food Corner rămâne la ~16 min. Pe de o parte, quest-ul de la 23:00 consumă pauza de 30 de minute pentru 100% din coada de la Food Corner. Pe de altă parte, cotele sunt de 27–216 vizitatori, iar 92–100% dintre cei atinși nu vor ce vinde destinația sau nu sunt flămânzi.
- **Redistribuirea merge când ajunge la cine trebuie.** 500 de oameni scoși din spatele cozii la 23:12 o scad cu ~8 min, iar diferența ține 3–7 min până la 23:40. Cu 1.000 de oameni, casele încep să stea. Cota trebuie deci legată de capacitatea liberă, nu maximizată.
- **Locurile sunt prea puține.** Mâncare se vinde în două locuri (Food Corner și Berăria), fiecare cu o singură coadă, deși Food Corner are 48 de standuri pe harta oficială. Valul de după headliner lovește amândouă deodată, iar pontul nu are un stand liber aproape.
- **Arena se golește în 5 minute.** Din cei 12.000 de la Arena, 71% pleacă la mâncare sau băutură și doar 0,7% rămân. Aceeași regulă trimite la 21:45 51,6% din cei 10.730 de la Arena la mâncare sau băutură, deși headlinerul începe la 22:00.
- **Pagina Rezultate nu arată nicio așteptare.** Când așteptarea medie la Food Corner scade de la 16,7 la 10,6 min, minutele „peste 85%” rămân 35 → 35.
- **Scara singură nu aduce realism.** Cu 10.000 × 10 oameni și capacitățile de azi, totul se umple și pică 33 de teste. Cu capacitățile și casele × 5, seara de 20.000 se repetă de cinci ori mai mare. Costul: ~0,5 s până la 22:40, în Node.

## 2. Principii

- **Întâi măsurarea, apoi schimbarea.** Fiecare fază se măsoară pe seed-uri pereche înainte și după. O fază schimbă un singur lucru important, ca să știm ce a produs efectul.
- **Nu umflăm presupunerile despre oameni.** Ratele de acceptare coboară spre dovezi în faza G, nu urcă. Efectul vine din livrarea corectă a mesajelor.
- **Organizatorul și planificatorul văd doar semnale** (`docs/FAZA-2.md`). Fiecare punct de servire nou are plățile lui, iar la mâncare și băutură și coada numărată de cameră. Și cine primește un mesaj se decide după locație, ca în aplicație, nu după ce știe simulatorul despre om.
- **Aceeași noapte pe orice mașină.** Doar + − × ÷ și √, fără `Math.exp` sau `Math.log`. Distribuțiile noi (răbdarea, durata servirii, viteza) sunt tabele de cuantile, constante în cod. Seed fix, numere aleatoare comune pentru fiecare om.
- **Cifrele țintă se măsoară din nou după fiecare fază,** nu se reglează înapoi la valorile vechi. Cine le apără apără defectele de azi.
- **Scara 1:10 e doar la oameni:** un om simulat ține locul a 10 vizitatori. Locurile nu se micșorează odată cu ei: rămân destule ca să existe alternative apropiate. Un rând de 6 standuri e un singur punct, pentru că oamenii văd tot rândul și aleg coada cea mai scurtă. Punctele se generează din cod în jurul pinilor existenți.
- **Fiecare subpas se măsoară separat,** și în fazele care au mai mulți (B, D, E).

## 3. Fazele

| Faza | Ce | De ce în ordinea asta |
|---|---|---|
| **A. Măsurarea** | minutele de coadă pe Rezultate, raportul pe 30 de seed-uri | fără ea, nicio schimbare nu se vede |
| **B. Punctele de servire** | 24 de puncte cu coadă proprie, cu casele de azi, generate în jurul pinilor | pontul are nevoie de alternative apropiate |
| **C. Ponturile** | cine le primește, cote, prognoză, mai multe locuri într-un mesaj | aici e efectul; are nevoie de B |
| **D. Comportamentul** | după set, cererea și noua împărțire a caselor (37 de puncte), cozile, sosiri și plecări | schimbă forma vârfului pe care îl tratează C |
| **E. Scara de 100.000** | 10.000 × 10, capacități și case din surse | scara singură doar înmulțește; are sens după D |
| **F. Mersul** | viteza scade cu densitatea, aleile au debit | contează abia la 100.000 |
| **G. Calibrarea** | ratele din dovezi, curba efectului, cifrele țintă | ratele devin decisive abia după C |

Fiecare fază e un pull request din `marian` în `develop`. Faza B atinge contractul cu Sebi, deci are review de la el.

## 4. Faza A: măsurarea

**Simulatorul** (`src/sim/engine.ts`):
- fiecare om ține minutul în care a intrat la coadă (`queuedAt`). La plată, așteptarea lui intră într-o histogramă pe zonă, pe minut, cu bare de câte un minut, din care ies media și p90;
- vânzările pierdute se numără o singură dată pentru fiecare episod de foame. Azi se numără la fiecare încercare: 1,23–1,37 pe om;
- sumele plăților se trag dintr-un al treilea generator al fiecărui om, ca `react`, nu din `sys`. Altfel, nopțile pereche se desincronizează în lei. Un generator separat lasă neatinse celelalte extrageri ale omului, deci seara de bază rămâne aceeași.

**Metricile** (`src/night/metrics.ts`, `src/night/history.ts`):
- așteptarea medie și p90 a celor care au plătit, pe zonă și pe toate zonele cu mâncare și băutură;
- minutele-vizitator de coadă: există deja ca `queueHours`, însumate pe toate zonele. Le arătăm în minute și separat pentru zonele cu mâncare și băutură;
- vizitatorii unici care au plecat fără să cumpere și leii pierduți;
- pentru fiecare pont, așteptarea promisă față de cea trăită de cei care au venit.

**Rezultate** (`src/components/organizer/comparison.tsx`, `src/app/(organizer)/rezultate/page.tsx`): rândurile noi stau lângă cele de azi. Textele trec prin `docs/AUDIT-TEXT.md`, cu tabelul aprobat înainte de cod.

**Raportul efectului** (`scripts/effect.report.ts`, `pnpm sim:effect`): 30 de seed-uri pereche, fără și cu intervenții. Raportul dă:
- media diferenței și intervalul de încredere de 95%;
- cota seed-urilor în care intervențiile ajută;
- câți vizitatori au fost mutați, ca procent din public.

**Gata când:**
- Rezultate arată așteptarea medie la mâncare și băutură și minutele de coadă economisite;
- `pnpm sim:effect` rulează cele 30 de perechi în cel mult 30 s la 20.000 de vizitatori (la 100.000, cam un minut);
- seara de azi e înregistrată aici ca punct de plecare;
- `pnpm test` și `pnpm typecheck` trec.

## 5. Faza B: punctele de servire

**Ideea.** Zona rămâne pinul lui Sebi. În zonă sunt unul sau mai multe puncte de servire: un rând de standuri sau un bar. Fiecare punct are casele lui, ce vinde, coada, camera și poziția lui. Într-un rând, oamenii văd toate standurile și aleg coada cea mai scurtă, deci rândul se comportă ca o singură coadă, cu o cameră deasupra.

**Câte puncte și câte case.** Faza B schimbă doar structura: fiecare zonă păstrează casele de azi, împărțite pe puncte (coloana B). Noua împărțire a caselor, cu cele două zone noi de mâncare, vine în faza D2, odată cu cererea pe care e dimensionată (coloana D2, o cincime din lumea de 100.000). Coloana E e lumea de 100.000.

| Zona | Puncte în B | Case în B (20.000) | Puncte în D2 și E | Case în D2 (20.000) | Case în E (100.000) | Ce vinde |
|---|---|---|---|---|---|---|
| Food Corner | 8 rânduri | 8 × 5 = 40 | 8 rânduri (48 de standuri) | 8 × 2–3 = 20 | 8 × 12 = 96 | mâncare și băutură |
| Mâncare Arena (zonă nouă) | — | — | 2 rânduri | 2 × 4 = 8 | 2 × 20 = 40 | mâncare |
| Mâncare Central (zonă nouă) | — | — | 1 rând | 4 | 20 | mâncare |
| Berăria | 2 tejghele | 2 × 8 = 16 | 2 tejghele | 2 × 4 = 8 | 2 × 20 = 40 | mâncare și băutură |
| Bar Arena | 5 baruri | 5 × 2 = 10 | 10 baruri | 10 × 3 = 30 | 10 × 14 = 140 | băutură |
| Bar Central | 2 baruri | 2 × 5 = 10 | 4 baruri | 4 × 2 = 8 | 4 × 12 = 48 | băutură |
| Bar Promenadă | 2 baruri | 2 × 5 = 10 | 4 baruri | 4 × 2 = 8 | 4 × 12 = 48 | băutură |
| Bar Intrare | 2 baruri | 2 × 5 = 10 | 3 baruri | 3 × 2 = 6 | 3 × 10 = 30 | băutură |
| Stand Orbit Cola | 1 | 3 | 1 | 3 | 15 | băutură |
| Nova Bank, Lunar Mobile | câte 1 | 2 + 2 | câte 1 | 2 + 2 | 10 + 10 | activare, fără mâncare |
| **Total** | **24** | **103** (ca azi) | **37** | **99** | **497** | |

La 100.000, totalul se potrivește cu regula de un barman la 200 de vizitatori (Weezevent), adică ~500 de case. Împărțirea pe zone e ipoteza noastră, de confirmat cu harta oficială. În D2 sunt mai puține case la mâncare și mai multe la băutură, pentru că acolo cererea trece la ~72% băuturi.

**Pozițiile** (`src/sim/points.ts`, fișier nou): o funcție pură așază punctele fiecărei zone pe un inel în jurul pinului, la cel puțin 12 m unul de altul. Raza inelului vine din numărul de puncte: cel puțin k × 12 m ÷ 2π, deci ~19 m pentru cele 10 baruri de la Arena. Raza zonei crește cât să cuprindă inelul: azi, la un bar de 400 de oameni, e de doar 10 m. Unde un nod al aleilor e aproape de locul de pe inel, punctul se mută pe el. Ordinea e fixă, fără numere aleatoare, deci pozițiile sunt aceleași pe server și în browser. Nimeni nu pune standuri de mână.

**Datele** (`src/data/zones.ts`): fiecare intrare din `pos` primește numărul de case, ce vinde și, pentru un rând, câte standuri are. `pos` e deja o listă: azi are câte un element pe zonă.

**Cele două zone noi de mâncare** (faza D2, vezi „De decis”): doi pini noi, puși de Marian din `/dev/map-editor`, plus două rânduri în `src/data/map-catalog.ts`. `test/zones.test.ts` trece atunci de la 17 la 19 zone.

**Simulatorul** (`src/sim/engine.ts`):
- tablouri pe punct: zona, poziția, casele, ce vinde, ritmul, coada, casele ocupate, plățile pe minut, citirile camerei;
- fiecare om ține punctul spre care merge, într-un `Int16Array` nou;
- `chooseNeed` alege dintre puncte, nu dintre zone: preferința ÷ (1 + distanța ÷ 150 m);
- la sosire, omul vede cozile punctelor apropiate din aceeași zonă (până la 30 m). Dacă una are cu cel puțin o treime mai puțini oameni, trece la ea. Oamenii reacționează la lungimea cozii pe care o văd, nu la așteptarea exactă (Lu et al. 2013);
- servirea, plățile și camera se fac pe punct. Prezența în zonă se numără ca acum, deci ocuparea zonelor nu se schimbă.

**Semnalele și estimarea** (`src/sim/engine.ts`, `src/sim/estimate.ts`, `src/store/festival.ts`):
- `signals()` dă plățile și coada pentru fiecare punct. Pe zonă rămân sumele lor, pentru ce le folosește azi;
- `ZoneState` primește `points`: pentru fiecare punct, numele și așteptarea, din legea lui Little, pe punct;
- așteptarea zonei se scrie în trei câmpuri:
  - `waitMin`: media ponderată cu casele, adică ce așteaptă în medie cine vine acum;
  - `bestWaitMin`: cea mai scurtă coadă din zonă, pentru harta fanului;
  - `worstWaitMin`: cea mai lungă, pentru alertele organizatorului.

**Planificatorul** (`src/quests/planner.ts`): sursa și destinația unui pont devin puncte, deci un pont poate trimite și în aceeași zonă („rândul F din Food Corner, la 70 m”). Faptele numesc punctul.

**Ecranele:**
- **Organizatorul:**
  - în tabelul zonelor, fiecare zonă se poate desfășura pe punctele ei;
  - pe harta organizatorului, punctele apar ca buline mici, iar săgețile pontului merg între puncte.
- **Fanul:** harta rămâne cu un pin pe zonă. Pinul arată `bestWaitMin`, cu numele punctului la atingere.
- **Numele punctelor,** de pildă „rândul A” sau „Bar Arena 1”, trec prin auditul de text.

**Testele:**
- `test/points.test.ts`, nou: pozițiile sunt pe hartă, în raza zonei, la cel puțin 12 m una de alta și la fel la fiecare rulare;
- `test/engine.test.ts`: servirea pe punct, trecerea la coada vecină;
- `test/estimate.test.ts`: așteptarea pe punct și cele trei așteptări ale zonei;
- `test/zones.test.ts`: punctele fiecărei zone, cu aceleași case ca azi pe zonă, și senzorii;
- `test/scenario.test.ts`: vârful se măsoară din nou. Cu 8 cozi la Food Corner și trecerea la coada vecină, „15–35 min la 23:10” se poate muta.

**Gata când:**
- seara rulează cu 24 de puncte;
- `pnpm sim:effect` arată noul punct de plecare;
- harta fanului și cea a organizatorului se văd corect pe 1440 px și pe 375 px;
- toate testele trec, cu țintele măsurate din nou și scrise aici.

## 6. Faza C: ponturile

1. **O pauză pentru fiecare fel de mesaj.** `messagedAt` devine două câmpuri, unul pentru ponturi și unul pentru quest-uri, fiecare cu 30 de minute. Așa, quest-ul de la 23:00 nu mai blochează ponturile pentru coada de la Food Corner. `nearQuest` exclude deja cozile și zonele cu mâncare și băutură. În plus, quest-ul nu mai ajunge nici la cei care se apropie de un punct cu mâncare sau băutură, după locație (punctul 2).
2. **Pontul ajunge la cine îl poate folosi:** la cei din coada punctului sursă și la cei care s-au apropiat de el în ultimul minut, pe o rază de 300 m. Simulatorul nu mai citește spre ce merge omul (`target`), ci doar două locații ale lui, la un minut distanță, cum le-ar avea aplicația. Fiecare om ține pentru asta locația de la începutul minutului. Raza de 60 m pe alei pleacă. Pragul de câștig de 10 minute rămâne.
3. **Cota vine din capacitatea liberă.** La destinație: casele × ritmul × 10–15 min, minus coada de acolo, minus cei care merg deja spre ea. Formula înlocuiește ambii termeni de azi, `min((câștig ÷ 2) × case × 1,5, (0,85 − load) × capacitate)` din `src/quests/planner.ts`.
   - **Semnalul nou:** pentru fiecare punct, `signals()` dă vizitatorii cu aplicația care s-au apropiat de el în ultimul minut, pe o rază de 300 m. Estimarea îi împarte la cota celor cu aplicația, iar `ZoneState.points` îi primește ca `approaching`.
   - **Testul:** un caz nou în `test/estimate.test.ts`, pe semnale făcute de mână.
4. **Pontul pleacă înainte de val.** Programul se știe. Când se termină un set mare, planificatorul poate trimite un pont celor care pleacă de la scenă, înainte să se formeze cozile. Câți vor mânca e o presupunere a organizatorului (`FORECAST_HUNGRY_SHARE`, 0,5), nu ce știe simulatorul. Azi, cei ținuți de un set nu primesc nimic. La finalul setului devin liberi, deci regula rămâne valabilă.
5. **Mai multe locuri într-un mesaj.** Un pont are 1–3 destinații, fiecare cu cota, așteptarea promisă și ce vinde. Omul alege destinația care vinde ce vrea el și îi aduce cel mai mare câștig. Când o destinație își umple cota sau coada ei crește, iese din mesaj pentru următorii. Pontul se oprește când nu mai rămâne nicio destinație sau câștigul scade sub 5 min.
   - **Claude** (Haiku 5.5, `src/quests/claude.ts`): primește destinațiile posibile ale fiecărei surse și alege 1–3 diferite, apoi scrie titlul și o propoziție. Schema cere o listă de id-uri distincte, cel mult 3. Codul verifică sursa, produsele, cotele și punctele.
   - **Șablonul** (`src/quests/templates.ts`) face la fel: primele destinații după scor, cu mâncare și băutură acoperite. Testele rămân deterministe.
   - **Cardul** arată lista din date: numele punctului, ce vinde, minutele, distanța și punctele. Claude nu scrie cifre. Cardul din telefon e faza 4 din `docs/PLAN.md`: îl construim cu lista de la început.
   - **`Intervention.to`** din `src/store/festival.ts` devine o listă. Lista intervențiilor și harta organizatorului arată toate destinațiile.
   - **În simulator,** `Launch.to` și `launchTo` devin liste, iar `reactToPont` și `creditPont` lucrează cu ele: plata la oricare destinație a pontului îl dovedește.
6. **Oprirea după minute de coadă.** Pontul se oprește când coada de la destinație trece de pragul promis, nu când zona trece de 85%: ocuparea zonei numără și coada.

**Testele:**
- `test/planner.test.ts`: cotele, destinațiile, prognoza;
- `test/interventions.test.ts`: reacția, alegerea destinației, ieșirea din mesaj, pauza pe fel;
- `test/quest-route.test.ts`: schema cu listă și punctele pe destinație;
- `test/runner.test.ts`.

**Gata când:**
- pe 30 de seed-uri pereche, `pnpm sim:effect` dă minutele de coadă economisite și așteptarea plătitorilor, cu interval;
- cei mutați de ponturi rămân sub 10% din public; peste atât, rezultatul e suspect;
- așteptarea promisă și cea trăită se raportează pentru fiecare pont;
- nicio destinație nu devine o coadă nouă de peste 15 min din cauza pontului.

Nu fixăm dinainte cât trebuie să scadă coada. Impulsul de 500 de oameni (−8 min) e o margine de sus, nu o țintă.

## 7. Faza D: comportamentul

**D1. După set** (`src/sim/engine.ts`, `decide`, `settle`, `setHolding`):
- **La finalul setului, fiecare om primește un rol:**
  - **rămâne,** când pe aceeași scenă urmează un set în cel mult 30 de minute: 70–90%;
  - **își păstrează locul sau se odihnește 10–30 de minute,** când următorul set e mai târziu: 15–40%;
  - **pleacă** în 15–30 de minute, nu în 4.

  Proporțiile nu au o sursă măsurată, deci sunt parametri de baleiat.
- **Arena are trei benzi:**

  | Banda | Densitate |
  |---|---|
  | În față | 4–5 oameni/m² |
  | La mijloc | 2–3 oameni/m² |
  | În spate | 0,5–1 oameni/m² |

  Fiecare scenă primește în `zones.ts` direcția în care e orientată, pusă de noi după harta oficială. Cei din față vin cu 45–60 de minute înainte și nu pleacă în timpul setului.
- **În timpul setului,** cine e în spate și se face flămând poate merge la un bar și se întoarce. Azi, cine e ținut de un set nu ia nicio decizie până la 80 de minute, iar 44,5% din cei 12.000 de la Arena erau deja flămânzi înainte de finalul headlinerului.
- **Reparația de la 21:45:** `AFTER_SET_HUNGRY` se aplică doar celor care pleacă.

**D2. Cererea și noua împărțire a caselor** (`src/sim/params.ts`, `src/data/zones.ts`):
- noua împărțire, coloana D2 din faza B: 37 de puncte, cu cele două zone noi de mâncare. Se măsoară împreună cu cererea, pentru că e dimensionată pe ea;
- `WANT_FOOD` scade de la 0,5 la ~0,28, ca ~72% din cumpărături să fie băuturi (Weezevent 2024 și 2025). După un set, 0,4–0,65, de baleiat;
- prețul merge după produs, nu după felul zonei: la Berăria, mâncarea costă 40 de lei, nu 25;
- la mâncare, casa servește 1,0 plăți pe minut. Verificăm că, în medie pe seară, casele lucrează la ~80%.

**D3. Cozile** (`src/sim/engine.ts`, `joinQueue`, `serveTills`):
- **Răbdarea** e un tabel de cuantile: ~8% pleacă aproape imediat, mediana e de 8–10 min, media de 12–15 min și câțiva rezistă peste 30 de minute (Mandelbaum și Zeltyn; sondajul Barclaycard).
- **Plecarea din coadă:** cine a stat mai mult decât îl ține răbdarea pleacă. E o vânzare pierdută, numărată o dată.
- **Renunțarea la sosire** se face după câți oameni vede la coadă, nu după așteptarea exactă.
- **Durata servirii** variază: un tabel de cuantile cu coeficientul de variație ≈ 1, după datele din call center (Brown et al. 2005). Un serviciu fix dă cam jumătate din așteptare.

**D4. Sosiri și plecări** (`src/sim/engine.ts`, `src/sim/estimate.ts`, `src/sim/params.ts`):
- **Porțile** se deschid la 18:00. Oamenii sosesc în trei faze (un val la deschidere, un platou și un val înainte de headliner), cu 300–500 de oameni pe oră pe culoar. Cine nu încape stă la coadă afară.
- **Plecările:**
  - câțiva pleacă tot timpul serii;
  - unii pleacă în ultima treime a headlinerului;
  - un val pleacă în primele 30 de minute după el;
  - restul rămân la seturile târzii.
- **Semnalul de ieșire la porți:** oamenii din festival = intrați − ieșiți. Cota celor cu aplicația se calculează față de cei rămași înăuntru.
- **Timpul de încărcare:** cu porțile de la 18:00, pagina simulează cu două ore mai mult până la 22:40. Îl măsurăm din nou.

**Testele care se mută:**
- `test/engine.test.ts`: Arena sub 15% la 23:10, toți înăuntru până la 21:45, 1,5 plăți pe minut;
- `test/scenario.test.ts`;
- `test/accuracy.test.ts`.

Fiecare regulă nouă primește testul ei: aceleași rezultate la fiecare rulare și cuantilele egale cu tabelul.

**Gata când,** seara fără intervenții trece verificările din surse:
- headlinerul ține 30–50% din cei prezenți;
- vânzările la bar cresc cu 30–45 de minute înainte de scena principală;
- la vârf se așteaptă de ordinul celor 19 minute declarate în sondaj;
- Arena se golește în 15–30 de minute.

## 8. Faza E: scara de 100.000

- **Oamenii:** `AGENTS` 10.000, `WEIGHT` 10 (`src/sim/params.ts`).
- **Capacitățile** (`src/data/zones.ts`):
  - Arena 30.000, cifra brandului, plus un test de stres la 50.000;
  - restul zonelor × 5, ca ipoteză;
  - verificăm câți oameni stau pe alei la 23:10.
- **Casele:** coloana E din tabelul fazei B, 497 în 37 de puncte.
- **Raza zonelor** (`src/sim/geometry.ts`): vine din capacitate, la 2 oameni/m², iar plafonul de 60 m pleacă. Arena de 30.000 are nevoie de ~15.000 m², adică ~69 m rază. Azi, în lumea × 5, Arena ar avea 5,3 oameni/m², peste limita de 5.
- **Bugetul de puncte:** `POINTS_PER_HOUR` crește în proporție cu vizitatorii (`src/quests/rules.ts`).
- **Heatmap-ul:** `MAX_DENSITY` urmează numărul de oameni simulați (`src/components/map2d/heat-layer.tsx`).
- **Viteza de calcul,** măsurată pe server, în browser pe laptop și pe un telefon mediu:
  - ce măsurăm: încărcarea până la 22:40, saltul la un capitol și un cadru la viteza 1×;
  - ținta: încărcarea sub 1,5 s pe telefon;
  - dacă nu încape: `WEIGHT` 20 (5.000 de oameni simulați, cu ~10% mai puține vânzări pierdute decât la 1:1, măsurat) sau simulatorul într-un Web Worker.

**Gata când:** testele trec, cu țintele măsurate din nou, iar timpii sunt scriși aici.

## 9. Faza F: mersul

- **Viteza după densitate:** un tabel Weidmann cu interpolare liniară, fără `Math.exp`:

  | Oameni/m² | 0,5 | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|---|
  | Viteza (m/s) | 1,30 | 1,06 | 0,61 | 0,33 | 0,16 | 0,04 |

  Densitatea unei alei = oamenii de pe ea ÷ (lungime × lățime).
- **Lățimea aleilor** e 5 m implicit, ca ipoteză. Lățimile reale, pe alee, le poate da Sebi mai târziu în `map-paths.json`.
- **Debitul** e de cel mult 82 de oameni pe metru pe minut (Green Guide). Cine nu mai încape așteaptă la capătul aleii.
- **Viteza fiecărui om** vine dintr-un tabel de cuantile: media 1,3 m/s, abaterea 0,3. Noaptea e cu 10% mai mică, ca ipoteză.
- **Minutele de mers din pont** (`walkMin` în `src/sim/geometry.ts` și `src/quests/planner.ts`) se estimează din vitezele văzute de aplicație pe drum, nu din cei 72 m/min ficși.

**Gata când:**
- valul de după headliner ajunge treptat la mâncare;
- nicio alee nu trece de 5 oameni/m²;
- drumul promis în pont și cel făcut diferă cu cel mult 30%.

## 10. Faza G: calibrarea și cifrele țintă

- **Ratele de bază,** fiecare cu baleiajul ei:

  | Rata | Bază | Baleiaj |
  |---|---|---|
  | `PONT_ACCEPT` | 0,3 | 0,1–0,7 |
  | `APP_SHARE` | 0,25 | 0,15–0,40 |
  | `QUEST_ACCEPT` | rămâne | baleiat |

  Raportul efectului desenează curba rezultatului în funcție de acceptare, cu pragul de la care ponturile merită.
- **`WEIGHT` 10 se verifică din nou față de `WEIGHT` 2,** după fazele D și F, pentru că ele introduc efecte care depind de densitate.
- **„Cifrele țintă”** din `docs/PLAN.md` se rescriu din măsurători, ca intervale pe 6 seed-uri, ca azi. Se actualizează și `docs/FAZA-2.md` (semnalele pe punct, ieșirile) și `docs/FAZA-3.md` (ponturile).
- **Prezentarea:** dacă arătăm cifre din simulare. Azi decizia e „fără cifre” (`docs/PREZENTARE.md`). Cifrele intră doar cu tabelul presupunerilor și intervalul de încredere.

## 11. Ce face Sebi

Sebi nu pune standuri și nu desenează nimic nou. Face review la:
- **`src/data/zones.ts`,** contractul: punctele de servire din `pos`, capacitățile, direcția scenelor;
- **`src/data/map-pins.json` și `src/data/map-catalog.ts`,** dacă adăugăm cele două zone de mâncare. Pinii îi pune Marian din `/dev/map-editor`;
- **numele punctelor** și textele noi de pe harta fanului, după auditul de text;
- **cardul pontului din telefon** (faza 4 din `docs/PLAN.md`), cu lista de destinații;
- **opțional, în faza F:** lățimile aleilor din `map-paths.json`.

## 12. Ce nu se schimbă

- Harta lui Sebi și pinii de azi. Harta fanului arată tot un pin pe zonă.
- Estimarea doar din semnale, seed-ul fix, aritmetica exactă, numerele aleatoare comune.
- Scenariul demo de la 22:40 la 23:40. Orele capitolelor se pot muta după măsurători.
- Claude (Haiku 5.5) alege și scrie. Cifrele, cotele și punctele vin din cod.

## 13. De decis

1. **Cele două zone noi de mâncare,** lângă Arena și lângă Central Stage: da (recomandat, ca valul de după headliner să nu lovească doar Food Corner și Berăria) sau nu.
2. **Câte camere fizice.** Fiecare punct cu mâncare sau băutură are nevoie de coada lui numărată: la casele saturate, plățile singure nu dau așteptarea, pentru că legea lui Little cere numărul celor de la coadă. Sunt două variante:
   - o cameră pe punct: 34, adică toate punctele cu mâncare și băutură. Standurile sponsorilor rămân fără cameră, ca azi;
   - o cameră pe zonă, care numără din imagine coada fiecărui punct: 8 (Food Corner, cele două zone noi de mâncare, Berăria și cele patru zone de baruri).

   Camerele sunt singurul lucru nou din infrastructură (`docs/PREZENTARE.md`, slide-ul 7).
3. **Câți oameni ține Arena la headliner:** 30.000 (cifra brandului, ~30% din cei prezenți) sau 50.000 (testul de stres, aproape de cei 40–60% de la Roskilde și Glastonbury).
4. **Cifrele din simulare în prezentare,** după faza G.

## 14. Riscuri

| Dacă | Atunci |
|---|---|
| Telefonul e prea lent la 10.000 de oameni simulați | `WEIGHT` 20 sau Web Worker (faza E) |
| Țintele și testele se mută la fiecare fază | le măsurăm din nou și le scriem aici; nu reglăm înapoi |
| O fază schimbă prea multe deodată și nu mai știm de unde vine efectul | o fază pe rând, cu raportul efectului înainte și după |
| Serverul și browserul calculează nopți diferite (hidratare) | tabelele sunt constante în cod; testul „aceeași noapte la fiecare rulare” rulează la fiecare fază |
| Pontul trimite prea mulți și mută coada în alt loc | cota din capacitatea liberă, minus cei pe drum; oprirea după minutele de coadă; raportul „promis față de trăit” |

## Ce am construit

Pe 13 decembrie, după fazele de mai sus, cu verificări după fiecare pas. Raportul cu sursele: `reports/Simulare de mulțime mai realistă.md`.

**Lumea de 100.000:**
- **Oamenii.** 10.000 de oameni simulați × 10 (`src/sim/params.ts`). Intră în trei valuri între 19:00 și 21:50, iar 6% pleacă acasă devreme și 18% în timpul headlinerului și după el. Porțile numără și ieșirile, deci estimarea scade cei plecați.
- **Locurile.** 36 de puncte de servire, cu coadă, case și cameră proprii, așezate de cod în jurul pinilor (`src/sim/points.ts`):
  - Food Corner are 8 rânduri pentru cele 48 de standuri;
  - **Terasa Arena**, zona nouă lângă Arena, are 2 rânduri de mâncare și 6 baruri;
  - Berăria are 2 tejghele;
  - barurile sunt câte 3–4.

  Casele de mâncare și băutură sunt 472, aproape de regula de un barman la 200 de vizitatori. Numărul vine dintr-o baleiere care reproduce cozi de festival: 6 min în medie după headliner, p90 13 min, 24 min la locul cel mai aglomerat.
- **Capacitățile.** Arena are 30.000 de locuri, cifra brandului. Celelalte sunt estimările vechi × 5 (o ipoteză), iar Terasa Arena și standurile sponsorilor au primit mai mult loc, ca să nu stea roșii toată seara.

**Oamenii:**
- **Viteza.** Fiecare om merge cu viteza lui (media 1,17 m/s noaptea).
- **Alegerea locului de mâncare.** Fiecare om alege după ce vrea: 72% băuturi, iar mâncarea și băutura au preferințe diferite pe zonă. Preferința unei zone se împarte la punctele ei după case, ca 8 rânduri să atragă cât un singur loc.
- **La coadă:**
  - oamenii trec la o coadă vizibil mai scurtă din apropiere;
  - când văd o coadă prea lungă, jumătate încearcă alt loc;
  - pleacă din coadă după răbdarea lor, în medie de 13 min;
  - servirea variază de la om la om.
- **Renunțările** se numără o dată de fiecare dată când omul se face flămând, nu la fiecare încercare.
- **După set:**
  - 85% rămân dacă pe aceeași scenă urmează curând alt set;
  - altfel, 20% mai stau 10–25 de minute, iar restul pleacă pe parcursul a 15 minute;
  - Arena se golește în ~20 de minute.

  În timpul setului, cine nu e în primele rânduri (primii 25% veniți) poate merge la bar și se întoarce. Regula de la 21:45 e reparată: cine rămâne pentru headliner nu mai e trimis la mâncare.

**Ponturile:**
- **Pauza.** Fiecare om primește cel mult un pont și cel mult un quest la 30 de minute, iar quest-ul nu mai ajunge la cine merge spre mâncare.
- **Cine îl primește.** Pontul ajunge la cei din cozile zonei și la cei care se apropie de ea, după două locații la un minut distanță, cum le-ar avea aplicația.
- **Destinațiile.** Un pont are 1–3 destinații: întâi cea mai bună pentru mâncare și cea mai bună pentru băutură, apoi următoarea. Fiecare om o alege pe cea care vinde ce vrea și îi aduce cel mai mare câștig.
- **Prognoza.** Coada de la destinație e estimată la sosire, din trendul camerei, așa că nu mai trimitem oamenii într-un val pe care camera încă nu-l arată.
- **Cota.** Vine din casele libere ale destinației, minus coada ei și creșterea prognozată.
- **Oprirea.** Pontul se oprește când nicio destinație nu mai economisește 5 minute, după cel puțin 6 minute de la pornire.
- **Acceptarea crește cu câștigul,** în loc de pragul fix de 10 minute:

  | Câștig | Acceptare |
  |---|---|
  | sub 5 min | nimeni |
  | 10 min | 35% |
  | de la 15 min | 70% |

  Totul se înmulțește cu șansa ca grupul să vadă mesajul.
- **Claude.** Haiku 5.5 alege între variante. Textul-șablon numește fiecare destinație cu ce vinde și cu coada ei.

**Rezultate și raportul efectului:**
- **Pagina Rezultate** arată așteptarea medie la mâncare și băuturi, renunțările și încasările reale ale celor două seri. Încasările înlocuiesc „vânzările pierdute” puse pe fiecare renunțare, care exagerau: mulți cumpără mai târziu.
- **`pnpm sim:effect`** rulează 30 de nopți pereche și dă, pentru fiecare cifră, intervalul de încredere de 95%.

**Efectul măsurat,** pe 30 de nopți pereche, 23:00–23:40, cu ipotezele demo-ului (aplicația la 40%, pontul acceptat de 70% la câștig mare). Media diferenței, cu intervalul de încredere de 95%:

| Ce | Fără intervenții | Cu intervenții, diferența | Nopți în care ajută |
|---|---|---|---|
| Renunțări la coadă (mâncare și băuturi) | ~10.500 de vizitatori | **−6,3%** (−5,8 … −6,8), −661 de vizitatori | 30 din 30 |
| Minute de coadă | | **−2,1%**, ~2.900 de minute-vizitator economisite | 30 din 30 |
| Cea mai lungă coadă | 24 min | **−1,3 min** (−0,9 … −1,6) | 24 din 30 |
| Așteptarea p90 la plată | 13 min | −0,7 min | 18 din 30 |
| Așteptarea medie la plată | 6,2 min | −0,1 min | 29 din 30 |
| Încasări | | +1.204 lei (+147 … +2.260) | 19 din 30 |
| Central Stage, vârful până la 23:40 | ~10% | **+17,8 pp** (17,2 … 18,4) | 30 din 30 |

- **Câți oameni s-au mutat.** Ponturile au mutat ~2.470 de vizitatori, iar la quest-uri au ajuns ~4.670, adică 8,6% din public. Rezultatul e sub pragul de 10% de la care trebuie suspectat și se potrivește cu intervențiile reale din transport (4–15%).
- **Pontul își ține promisiunea:** la destinație, oamenii au așteptat 2,6 min, față de 2,5 min promise.
- **Ce înseamnă asta.** Efectul pe cozi e mic, dar sigur și cinstit. Cel mai mare câștig sunt oamenii care nu mai pleacă fără să cumpere, nu minutele scoase din medie. La un festival aprovizionat ca aici, capacitatea ajunge în medie, iar ponturile doar netezesc locurile fierbinți (Berăria). Efectul mare și sigur e la scena nouă: quest-ul.

**Cât depinde de ipoteze** (10 nopți pereche):

| Aplicația | Acceptarea pontului | Renunțări | Minute de coadă | Cea mai lungă coadă | Central Stage | Mutați de ponturi |
|---|---|---|---|---|---|---|
| 25% | 35% | −4,4% | −0,9% | −0,8 min | +13,2 pp | ~1.440 |
| 25% | 70% | −4,8% | −1,2% | −1,0 min | +13,2 pp | ~2.190 |
| 40% | 35% | −6,1% | −2,0% | −1,0 min | +18,1 pp | ~1.790 |
| 40% | 70% | −6,4% | −2,2% | −1,4 min | +18,1 pp | ~2.600 |

Efectul depinde mai mult de câți vizitatori au aplicația decât de cât de ușor acceptă pontul. Pentru NIBIRU, 40% e plauzibil: biletul și Beach, Coins! sunt în aplicație. Demo-ul rămâne la 40% și 70%, iar tabelul arată și varianta prudentă.

**Diferențe față de plan:**
- **O singură zonă nouă de mâncare, Terasa Arena, nu două.** Central Stage are deja aproape Food Corner și Bar Central. Pinul ei, la (68,0; 66,5), lângă aleea de la nordul Arenei, l-am pus noi și trebuie confirmat de Sebi.
- **Am construit direct împărțirea finală,** cu 36 de puncte, nu întâi cele 24 de puncte cu casele de azi. Seara de bază a fost măsurată din nou pe ea.
- **Ponturile rămân pe zone:** sursa și destinațiile sunt zone. Cine pleacă spre o destinație merge la punctul ei cu coada cea mai scurtă. Între punctele aceleiași zone, oamenii trec singuri la coada vecină, pe 35 m.
- **Semnalul „pe drum spre zonă”** (cei aflați la cel mult 100 m, care se apropie) apare în estimare, dar nu se scade din cotă. Lângă Bar Promenadă număra mii de oameni care doar treceau spre Promenadă. Valul real se vede în trendul camerei, iar prognoza îl folosește deja.
- **Ritmul la bar e 1,25 plăți pe minut** (75 pe oră, plata cu brățara). Weezevent dă 60 pe oră în medie, într-un interval de 40–120.
- **Nu e construit:**
  - viteza care scade cu aglomerația și debitul aleilor (faza F). Mersul are doar viteza proprie a fiecărui om;
  - benzile vizibile ale Arenei, pentru care ar trebui știută direcția scenei. Primele rânduri există doar în comportament;
  - coada de afară de la porți.
- **Timpul de calcul:**
  - noaptea până la 22:40 durează ~1,4 s în Node, iar prima încărcare a paginii în modul de dezvoltare ~3,5 s, pentru că serverul calculează seara;
  - pe telefon nu a fost măsurat. Dacă e prea lent, `WEIGHT` 20 (5.000 de oameni simulați) înjumătățește timpul;
  - testele durează ~1 min.
