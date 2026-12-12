# Planul demo-ului: HACKSTAGE, NIBIRU

Construcția ține de sâmbătă, 12 decembrie, ora 10:00, până duminică, 13 decembrie, ora 10:00. Proiectul se predă tot duminică, cel târziu la 10:00. Finaliștii au maximum 4 minute de prezentare și 3 minute de întrebări ([HACKSTAGE](https://hackstage.ai/)).

| Criteriu | Pondere | Ce înseamnă pentru noi |
|---|---|---|
| Impact | 30% | Public la scenele mici, trafic la sponsori, cozi mai scurte, fani care revin |
| Funcționalitate | 25% | Bucla principală merge live, de la date până la puncte |
| Originalitate | 20% | Mulțimea mutată prin ponturi și quest-uri alese de AI pe baza plăților și a senzorilor |
| Aplicabilitate | 15% | NIBIRU are deja plăți cashless, deci datele există |
| Prezentare | 10% | O poveste de 4 minute, cu un singur moment clar |

## Firul proiectului

**Festivalul vede unde e lumea și o trimite, prin Fan Pass, acolo unde și când e nevoie de ea.**

1. **Vedem:** heatmap-ul și aglomerarea zonelor din locațiile celor cu aplicația, verificate de declarațiile echipelor; timpul de așteptare din plăți și din camerele de la cozi; câți oameni sunt în festival, din scanările la porți.
2. **Decidem:** codul găsește unde e prea plin și unde e loc, iar AI-ul alege ce trimitem: un pont sau un quest.
3. **Trimitem:** pontul ajunge la cei din jurul unei cozi lungi („la Berăria se așteaptă 2 minute”), iar quest-ul la cei care se plimbă („artist nou la Central Stage”), prin aplicația NIBIRU.
4. **Răsplătim:** pontul aduce timp câștigat, iar punctele intră la plata de la noua casă. Quest-ul aduce puncte și un beneficiu la destinație, după ce fanul rezolvă un indiciu.
5. **Măsurăm:** comparăm aceeași seară cu și fără intervenții: cozile, vânzările pierdute, publicul de la scenă, vizitele la sponsori.

Aceeași buclă merge și la plecare. În loc să aștepte o oră în parcare, fanul se pune la coada virtuală pentru autobuz și rămâne în festival până îi vine rândul.

Fan Pass-ul e locul în care se adună tot: nivelul, punctele, puzzle-urile, reducerile și trofeele. De asta are sens ca fanul să-l deschidă și să răspundă la ponturi și quest-uri.

## Ce arătăm juriului

Din plățile cashless și din senzorii de coadă, NIBIRU vede unde e prea plin și unde e loc. Celor din jurul unei cozi lungi le spune unde se servește mai repede. Celor care se plimbă le propune un quest spre scena sau sponsorul care au nevoie de public. Nimeni nu primește altceva decât ce caută: cine e flămând primește un bar, nu un concert. Efectul se măsoară pe aceeași seară, cu și fără intervenții: cozi mai scurte, vânzări salvate, public la scena mică, vizite la sponsori.

La final de noapte, același motor organizează plecarea. Fanul se pune la coada virtuală pentru autobuz, vede la ce oră pleacă și primește un mesaj când trebuie să pornească spre stație. Până atunci rămâne în festival, la ultimul set sau la un bar. Cea mai tare noapte a verii nu trebuie să se termine așteptând într-o parcare.

**Pentru întrebările juriului:**
- **„La scene nu există POS. De unde știți câți oameni sunt?”** Din aplicația NIBIRU: cei cu locația pornită arată unde e lumea, iar ponderea lor o măsurăm față de scanările de la porți. Echipa de la scenă confirmă cu o declarație. Plățile nu ajută aici nici la baruri, pentru că numără cumpărătorii, nu oamenii.
- **„Cum știți câți oameni stau la coadă la bar?”** Plățile arată cât de repede servește barul, iar o cameră deasupra cozii numără oamenii. Din cele două iese timpul de așteptare. În demo, camera e simulată, la fel ca plățile.
- **„Cum știți cine stă la coadă?”** Nu știm și nu ghicim. Știm unde e coadă, din plăți și senzori, și cine e în jurul zonei, din aplicația NIBIRU cu locația pornită. Trimitem mesajul pe zonă, iar oamenii aleg singuri: cel flămând de la coadă îl folosește, cel care trece pe acolo îl ignoră.
- **„Chiar se mută oamenii pentru puncte?”** Pentru puncte se mută puțini: cei care oricum se plimbă. Cei de la coadă se mută pentru că le spunem unde e mai scurtă, iar asta e în interesul lor. În simulare, rata de acceptare a quest-urilor e prudentă (10–15%) și arătăm că efectul există și așa. Nu îi mutăm pe cei de la un set, iar intervenția se oprește înainte ca ținta să se umple.
- **„Cine plătește?”** Traficul adus la sponsori devine ceva ce NIBIRU poate vinde, măsurat prin plăți.
- **„Ce se întâmplă dacă cineva nu vine la autobuz?”** Locul lui trece la următorul din coadă, ca la standby, iar el urcă primul în autobuzul următor.

## Ce construim complet, ce arătăm doar ca demo

| Nivel | Ce intră |
|---|---|
| **Complet**, funcționează live | Zonele și simulatorul, heatmap-ul, timpii de așteptare, motorul de ponturi și quest-uri cu Claude, cardurile pontului și quest-ului din telefon, punctele, panoul organizatorului cu efectul intervențiilor față de aceeași seară fără ele, coada virtuală la autobuz |
| **Minimal**, date fixe, fără logică completă | Restul Fan Pass-ului: nivelul și beneficiile lui, trofeele, reducerile din universul NIBIRU, jocul de indicii din pre-sezon, istoricul punctelor |

## Forma finală

**Ca produs, nu e o aplicație nouă.** Fanii o primesc în aplicația NIBIRU pe care o au deja, cu programul, harta și notificările: un card Fan Pass în Wallet și culoarea zonelor pe harta existentă. Echipa NIBIRU folosește un panou web în centrul de operațiuni. Același motor poate intra și în aplicația Beach, Please!.

**Pentru Hackstage, o singură aplicație web, cu un singur link:**

| Ruta | Pentru cine | Ce arată |
|---|---|---|
| `/` | Organizatorul, pe desktop și pe proiector | **Live:** harta 2D cu heatmap-ul și zonele, alături ponturile și quest-urile active, ceasul și butoanele de scenariu, cifrele serii |
| `/rezultate` | Organizatorul | „Cu și fără intervenții” (cifre și grafice), rezumatul serii, toate ponturile și quest-urile |
| `/zone` | Organizatorul | Zonele, cu aglomerarea, cozile și declarațiile echipelor |
| `/plecare` | Organizatorul | Plecarea: coada virtuală, autobuzele, coada de la stație (faza 7) |
| `/app`, `/app/harta`, `/app/misiuni`, `/app/comoara`, `/app/pass`, `/app/shop`, `/app/shop/comenzi` | Fanul, pe telefon sau în browser | Ecranele fanului (Fan Pass): Acasă, Hartă, Misiuni, Treasure hunt, Pass, Shop, Comenzile mele; responsive: tab-urile jos pe telefon, sus pe un ecran lat. Rutele stau într-un singur loc, `FAN_ROUTES` din `src/components/nav.ts` |
| `/dev/...` | Echipa | Uneltele hărții: editorul de pini, editorul de alei, traseul, prietenii |

Pe toate paginile organizatorului, ceasul și butoanele de scenariu stau sus. **Nu există telefon desenat în panou,** ca în producție: organizatorul are dashboard-ul, fanul aplicația.

**Trecerea între organizator și fan** e în banda de demo de sus, pe toate paginile: „Organizator | Fan”. În aceeași fereastră, seara continuă de unde era, cu viteza și alegerile organizatorului. „Fan alături” deschide aplicația fanului într-o fereastră de mărimea unui telefon, lângă panou.

**Aceeași seară pentru organizator și fan.** Simularea rulează într-un singur loc, în pagina organizatorului, care joacă rolul serverului. La fiecare jumătate de secundă publică rezumatul serii: pentru fiecare zonă, cât e de plină și cât se stă la coadă, plus ponturile și quest-urile (`src/sync/`). Aplicația fanului doar îl arată.
- **În pitch:** „Fan alături” deschide aplicația într-o fereastră de mărimea unui telefon, lângă panou. Cele două ferestre văd aceleași cozi în aceeași secundă, prin `BroadcastChannel`, fără server și fără internet. Ferestrele trebuie să rămână vizibile: browserul oprește animația într-un tab ascuns.
- **Pe telefonul unui jurat:** `/app` deschis singur rulează aceeași seară pe telefon, cu șablonul pentru ponturi și quest-uri, deci telefonul nu apelează niciodată Claude. Nu e sincronizat cu proiectorul.
- **Telefoane sincronizate, mai târziu, dacă vrem:** același rezumat, trimis printr-un canal realtime (de exemplu Supabase Realtime), fără altă schimbare.

**Ecranele fanului: patru tab-uri, Hartă, Misiuni, Pass și Shop** (header-ul lui Sebi), plus Acasă, deschisă din logo. „Fan” și „Fan alături” din banda de demo deschid direct Harta.
- **Hartă, „ce fac acum”:** harta lui Sebi, cu prietenii, punctul de întâlnire, ping-ul și drumul pe alei până la orice loc atins. Implicit, harta e exact a lui Sebi. Butonul „Aglomerație”, pe al doilea rând de butoane din stânga sus, e al doilea mod de a vedea aceeași hartă (`docs/AGLOMERATIE.md`): harta își pierde detaliile și rămân doar locurile care au ceva de spus. Barurile și Food Corner au minutele de coadă lângă pin, cu o clepsidră, pe roșu de la 15 min; celelalte zone apar doar cât sunt peste 85%, cu pinul roșu; toaletele și punctele fără date dispar. Atingerea unui pin desenează drumul până acolo, ca pe harta lui Sebi, iar eticheta lui spune „Coadă la Bar Central: 11 min” sau „Aglomerație la Stand Lunar Mobile”. Alegerea se ține minte pe telefon. Apoi pontul sau quest-ul activ, care vine ca notificare și deschide harta. Indiciul de la destinație se deschide din cardul quest-ului.
- **Misiuni (Sebi):** misiunile sponsorilor pe hartă, cu validare prin QR, cod, GPS sau quiz, și treasure hunt-ul „Comoara planetelor”.
- **Pass, „ce am câștigat” (Sebi), în locul Wallet-ului:** nivelul din biletele scanate, trofeele, soldul de Beach, Coins!, recompensele pe niveluri și istoricul. Biletul și, la final de noapte, cardul de autobuz intră aici când le construim.
- **Shop (Sebi):** Beach, Coins! cheltuite pe articole ridicate cu QR, în „Comenzile mele”.

**Moneda e una singură: Beach, Coins!,** în Pass (`src/components/pass/pass-store.ts`). Store-ul serii nu mai ține un sold de puncte. Textele ponturilor și quest-urilor, ale lui Claude și ale șablonului, încă spun „puncte”: le trecem pe Beach, Coins! când pontul și quest-ul ajung în telefon (faza 4).

**Fiecare lucru stă într-un singur loc:**
- pontul și quest-ul complet apar doar pe hartă; în Pass e un singur rând, „1 quest activ”, care duce la hartă;
- istoricul apare doar în Pass;
- la finalul unui pont sau quest apare un mesaj scurt, „+150 Beach, Coins!”, care duce în Pass;
- fanul nu vede heatmap-ul, ci doar minutele de coadă și zonele peste prag, în roșu. Heatmap-ul, cu oamenii și cifrele, e pentru organizator.

## Cine ce face

| Marian | Sebi |
|---|---|
| Schelet, `zones.ts`, store-ul comun | Harta oficială: imaginea, decupajul, pinii locațiilor, aleile (`src/data/map.ts`, editoarele) |
| Forma catalogului de quest-uri | Catalogul de quest-uri și oferte de la standuri (`src/data/quests.ts`) |
| Simulatorul și estimarea din plăți | Drumul până la destinație în telefon (ținta pontului sau a quest-ului, stația de autobuz) |
| Harta organizatorului, heatmap-ul și timpii de așteptare | Găsirea unui prieten și punctul de întâlnire, pe harta fanului |
| Motorul de ponturi și quest-uri și ruta către Claude | Indiciul de la destinația quest-ului |
| Fan Pass-ul minimal | Cardul cu jocul de indicii din Fan Pass (Ghicește artistul) |
| Coada virtuală la autobuz | |

**Harta 3D e lăsată deoparte.** Sebi lucrează pe harta 2D, aceeași pentru organizator și pentru fan.

**Planurile.** Acesta e planul principal, comun: firul, fazele, cine ce face și contractul. Se schimbă doar prin pull request, cu acordul amândurora. Detaliile de implementare stau în `docs/FAZA-*.md` (Marian) și `docs/PLAN-SEBI.md` (Sebi), fiecare scris de autorul lui.

## Arhitectura

- **O singură aplicație Next.js**, fără bază de date: Next.js 16.4.6, React 19.3, Tailwind 4.3, shadcn/ui, Zustand 5, `motion`, `lucide-react`, cu pnpm. Folosim versiuni apărute de cel puțin două săptămâni, ca să nu pierdem timp cu bug-uri din versiunile noi.
- **Simulatorul e TypeScript simplu, fără React.** Rulează în browser, cu un seed fix (un generator de 10 rânduri, fără bibliotecă), și cu un pas de timp fix, ca scenariul să iasă identic de fiecare dată. La fiecare secundă reală trece un minut de festival.
- **Store-ul (Zustand) primește un rezumat de două ori pe secundă:** aglomerarea zonelor, cozile, ponturile și quest-urile active. Desenul hărții citește direct din simulator, la fiecare cadru, ca React să nu se redeseneze de 60 de ori pe secundă.
- **Harta e harta oficială NIBIRU 2026,** toată imaginea, cu parcarea și stația de autobuz (`public/map/nibiru-2026-campus.webp`), aceeași la organizator și în telefon (`src/data/map.ts`).
- **Heatmap-ul e un canvas** desenat cu `simpleheat` (2 KB, autorul Leaflet) din locațiile celor cu aplicația NIBIRU (în simulare, 40% dintre oameni), peste harta oficială 2D a festivalului, pe care desenăm zonele.
- **O singură rută pe server, `/api/quest`**, apelează Claude pentru ponturi și quest-uri, ca cheia să nu ajungă în browser. Ruta nu păstrează nimic între apeluri.
- **Paginile organizatorului și aplicația fanului sunt separate,** fiecare responsive. Fanul primește rezumatul serii de la pagina organizatorului (secțiunea „Forma finală”).

```
src/data/zones.ts            zonele, casele de marcat, programul scenelor (contractul cu Sebi)
src/sim/                     simulatorul și estimarea din plăți, fără React
src/store/festival.ts        starea comună (Zustand)
src/data/quests.ts           catalogul de quest-uri și oferte de la scene și standuri (conținutul e al lui Sebi)
src/quests/planner.ts        găsește ponturile și quest-urile posibile, în cod
src/exit/                    coada virtuală la autobuz
src/app/api/quest/route.ts   Claude alege una și scrie textul
src/data/map.ts              imaginea, decupajul, scara, distanțele (contract, Sebi)
src/data/map-catalog.ts      cele 25 de locații de pe hartă, cu id-urile din zones.ts (contract, Sebi)
src/data/map-pins.json       pozițiile locațiilor, din editorul de pini (contract, Sebi)
src/data/map-paths.json      aleile, pentru drumuri (Sebi)
src/components/map/          baza hărții, pinii, drumul pe alei, prietenii, întâlnirea, editoarele (Sebi)
src/components/map2d/        heatmap-ul, zonele și intervențiile peste hartă (Marian)
src/app/(organizer)/         paginile organizatorului: Live, Intervenții, Zone
src/sync/                    rezumatul serii, de la organizator la aplicația fanului
src/app/app/                 ecranele fanului: Acasă, Hartă, Misiuni, Treasure hunt, Pass, Shop (rutele: FAN_ROUTES, src/components/nav.ts)
src/components/fan/          harta fanului și stratul „Aglomerație” peste harta lui Sebi
src/components/{home,missions,pass,shop,ping}/   Acasă, misiunile și treasure hunt-ul, Pass-ul cu Beach, Coins!, shop-ul, ping-ul (Sebi)
src/components/site-header.tsx   header-ul și tab-urile aplicației fanului (Sebi)
src/app/dev/                 uneltele hărții (Sebi)
```

Fiecare lucrează în folderele lui. Fișierele comune sunt `zones.ts`, `quests.ts` (catalogul de quest-uri și oferte), `map.ts`, `map-catalog.ts` și `map-pins.json`, care se schimbă doar prin pull request.

## Contractul cu Sebi

```ts
type ZoneKind = "stage" | "bar" | "food" | "sponsor" | "experience" | "entrance";

interface Zone {
  id: string;           // "arena"
  name: string;         // "NIBIRU Arena"
  kind: ZoneKind;
  x: number;            // poziția pe hartă, 0–100 (%)
  y: number;
  capacity: number;     // câți oameni încap
  pos?: { id: string; name: string; tills: number }[]; // casele de marcat din zonă
}
```

Din store, amândoi citiți pentru fiecare zonă `people`, `load` (0 = goală, 1 = plină), `waitMin`, apoi ponturile și quest-urile active (`interventions`). Mai folosiți în comun:
- `heatColor(load)`, ca harta, panoul organizatorului și Fan Pass-ul să folosească aceleași culori;
- `addPoints(source, amount, label)` din `src/components/pass/pass-store.ts` (Sebi), prin care ponturile, quest-urile și indiciile dau Beach, Coins! în Pass. E singurul sold al fanului.

**Harta (de la Sebi):**
- `MAP_IMAGE`, `MAP_CROP`: imaginea oficială și decupajul, acum toată imaginea. `Zone.x`, `Zone.y` sunt procente (0–100) din decupaj, cu stânga-sus = 0, 0. `MapBase` desenează harta; straturile organizatorului și harta fanului stau peste ea.
- `map-pins.json`: x, y pentru fiecare locație, puse de Sebi în editor. `zones.ts` ia x, y de aici.
- `distanceM(a, b)`, `walkMinutes(a, b)`: pentru drumuri și pentru mesajul de plecare spre stația de autobuz. Scara (`MAP_WIDTH_M`, 1.137 m pe toată imaginea) e estimată.

**Locațiile de pe hartă: 25** (`map-catalog.ts`), din care **17 sunt zone simulate** (în `zones.ts`, cu oameni, aglomerare și cozi) și **8 sunt doar puncte pe hartă**:
- **Zone simulate (17):** NIBIRU Arena, NIBIRU Central Stage, Berăria, The Fool (stand-up), Food Corner, Promenada și Fashion Street, Parcul de distracții, Muzeul Planetelor, trei standuri de sponsori, patru baruri, Intrare nord, Intrare sud.
- **Doar pe hartă (8):** Hype Play, Roata panoramică, Stație autobuz, două toalete, Punct medical, Help desk, Top-up.
- Id-urile sunt aceleași în `map-catalog.ts` și `zones.ts`. Sponsorii și barurile au nume inventate. Cele patru baruri sunt în nordul festivalului, lângă Berăria și Intrarea nord, unde le-a pus Sebi pe hartă.

## Simulatorul

- **Oamenii.** 2.000 de oameni simulați, fiecare valorând 10, deci în jur de 20.000 de vizitatori. Fiecare stă într-o zonă, se plimbă pe aleile dintre zone, merge spre o zonă, stă la coadă sau e servit. Într-o zonă, oamenii se împrăștie în jurul centrului, ca heatmap-ul să arate natural. O zonă plină nu mai primește oameni: cine ajunge acolo alege altceva.
- **Merg pe alei.** Oamenii simulați merg pe aleile hărții lui Sebi (`src/data/map-paths.json`, aceleași pe care fanul vede drumul spre un prieten), nu în linie dreaptă peste peluze: din nod în nod, pe cel mai scurt drum (`src/sim/walkways.ts`). Între locuri mai apropiate de 80 m, sau unde aleile desenate ar face un ocol de peste două ori linia dreaptă, merg drept, pe potecile mici nedesenate. Minutele de mers din ponturi vin din aceleași drumuri.
- **Pas de timp fix.** Simulatorul avansează mereu cu câte 5 secunde de festival, oricât de repede desenează laptopul; desenul doar umple mișcarea dintre pași. Același seed dă același rezultat pe orice laptop.
- **Ce îi mișcă.** Fiecare zonă are o atracție care se schimbă după program (cine cântă și când). Din câteva în câteva minute, fiecare om alege unde merge, după atracție și distanță. Unii se fac flămânzi sau însetați și se duc la un bar.
- **Nu știu ce se întâmplă în alte zone.** Oamenii aleg fără să vadă unde e aglomerat; văd doar coada din fața lor. Exact golul ăsta îl umple Fan Pass-ul.
- **Nu oricine poate fi mutat.** Cine se uită la un set rămâne pe loc. Ponturile ajung la cei din jurul unei zone aglomerate, quest-urile la cei care se plimbă sau ies de la un set.
- **Aplicația.** Doar o parte dintre oameni au aplicația NIBIRU cu locația și notificările pornite: în simulare, 40%. Numai ei primesc ponturi și quest-uri, cel mult unul la 30 de minute.
- **Reacția.** Pontul e acceptat dacă drumul plus coada nouă e mult mai scurt decât coada de acum, pentru că e în interesul omului. Quest-ul e acceptat rar: aproape niciodată de cei flămânzi și de 10–15% dintre ceilalți, mai des când punctele sunt multe și drumul scurt.
- **Plățile.** Fiecare casă de marcat servește în jur de 1,5 plăți pe minut. Fiecare plată devine un eveniment cu zona, casa și suma, exact ca de la un POS real.
- **Senzorii de coadă.** La fiecare bar și la Food Corner, un senzor simulat, ca o cameră deasupra cozii, numără o dată pe minut câți oameni stau la coadă.
- **Renunțarea la coadă.** Fiecare om are o răbdare. Dacă așteptarea trece de ea, pleacă fără să cumpere, iar simulatorul numără aceste vânzări pierdute.
- **Scenariul.** La 22:00 cântă headlinerul la Arena. La 23:00 concertul se termină și mii de oameni pleacă spre mâncare și baruri, în timp ce la Central Stage începe un artist nou, aproape fără public. La 03:00 se termină ultimul set și oamenii pleacă, cei mai mulți cu autobuzul, restul cu mașina sau pe jos. Stația are o capacitate fixă (autobuze × locuri la fiecare 10 minute). În demo, seara e un scenariu, „Vârful de după headliner”, de la 22:40 la 23:40. Pagina se deschide pe pauză. Se pornește, se dă „+1 min”, se sare înainte la un capitol (23:00 se termină concertul, 23:10 vârful, 23:30 cozile scad), iar la 23:40 se oprește singur. Detaliile sunt în `docs/DASHBOARD.md`. Plecarea (02:50) va fi al doilea scenariu.

**Cifrele țintă, verificate de un test.** Un test (Vitest) rulează scenariul fără ecran și verifică:
- în timpul headlinerului, coada de la Food Corner e scurtă (cel mult 5 minute); la 23:10, după ce mulțimea a ajuns de la Arena, a urcat la aproximativ o jumătate de oră (15–35; pe alei, vârful e 30–32 de minute, la 23:08–23:09) și zona e roșie, iar Central Stage rămâne sub 20% până la 23:30, fără quest;
- aceeași seară, cu același seed, rulată cu și fără intervenții, pe 6 seed-uri: cu intervenții, Central Stage trece de un sfert (28–33%, față de 13–17% fără), iar între 23:00 și 23:40 se pierd mai puține vânzări (1–3%). Comparăm cu aceeași seară, nu cu un prag fix, pentru că fără intervenții coada scade și singură: de la 31 de minute la 23:10, la 15 la 23:26;
- **ce am măsurat și nu atinge ținta inițială:** Central Stage nu trece de 40% nici dacă un quest e acceptat de 20% dintre cei care îl primesc (35–42%); cu rata prudentă de 12%, ajunge la 28–33%, pentru că pe alei drumul până la scenă e mai lung decât în linie dreaptă. Cozile la vârf aproape nu se scurtează, pentru că locurile cu mâncare (Food Corner și Berăria) se umplu toate odată, iar barurile sunt în nord, departe de Arena. Sponsorii vor primi mai multe vizite abia când catalogul are oferte de sponsor. Cifrele sunt măsurate pe pinii reali ai lui Sebi, cu oamenii mergând pe alei; detaliile și sensibilitatea sunt în `docs/FAZA-3.md`;
- la plecare, fără coada virtuală, la stație se stă aproape o oră; cu ea, sub 15 minute, iar barurile vând mai mult în ultima oră.

Reglăm parametrii până trece testul. Orice schimbare care strică demo-ul se vede imediat.

**Estimarea.** Harta nu arată ce știe simulatorul, ci ce s-ar vedea în realitate:
- **timpul de așteptare** = oamenii de la coadă, numărați de senzor, ÷ plățile pe minut, din casele de marcat (legea lui Little);
- **aglomerarea fiecărei zone** = vizitatorii pe care aplicația îi arată în zonă ÷ ponderea celor văzuți de aplicație (măsurată față de scanările la porți). Plățile numără cumpărătorii, nu oamenii, așa că nu se folosesc pentru aglomerare (`docs/FAZA-2.md`);
- **declarațiile echipelor** (0, 25, 50, 75 sau 100%) apar lângă estimare, ca verificare; organizatorul poate declara în locul echipei;
- **oamenii din festival** vin din scanările la porți, iar **heatmap-ul** din locațiile din aplicație;
- **pragurile:** peste 85% zona e roșie, sub 30% e considerată goală.

## Motorul: ponturi și quest-uri

**Două intervenții, pentru oameni diferiți.** Cine stă la coadă la mâncare vrea să mănânce: nu-l trimiți la o scenă. Cine se plimbă n-are un scop anume: pe el îl poți trimite la o scenă sau la un sponsor.

| | **Pont** | **Quest** |
|---|---|---|
| Pentru cine | cei din jurul unei zone cu coadă mare | cei din zonele liniștite, de pe alei, cei care ies de la un set |
| Ce primesc | același lucru, în altă parte: „La Berăria se așteaptă 2 minute, aici 25.” | ceva de făcut: „Artist nou la Central Stage: 150 de puncte și loc în față.” |
| De ce acceptă | timpul câștigat | punctele și beneficiul de la destinație |
| Dovada că a ajuns | plata cu brățara la noua casă, în 20 de minute; punctele intră automat, fără QR | indiciul de pe ecranul scenei sau al standului |
| Ce rezolvă | cozile și vânzările pierdute | scena goală și traficul la sponsori |

**Cine primește ce.** Nu știm cine stă la coadă și nici nu ghicim:

| Ce știm | De unde | Cât de precis |
|---|---|---|
| Unde e aglomerat și cât se așteaptă | plățile și senzorii de coadă | sigur, pe zone |
| Cine e în jurul unei zone | aplicația NIBIRU, cu locația pornită | pe zone, doar pentru cine are aplicația |
| Cine stă la coadă sau cui îi e foame | nu se poate ști | — |

De aceea trimitem mesajul pe zonă, iar oamenii aleg singuri. Pontul despre mâncare îl folosește cel flămând de la coadă, iar cel care doar trece pe acolo îl ignoră. Quest-ul spre Central Stage îl acceptă cine vrea muzică, iar cel flămând îl ignoră.

Reguli pentru mesaje:
- nimeni nu primește nimic cât e la un set la care se uită;
- fiecare om primește cel mult un mesaj la 30 de minute.

**Situațiile pe care le tratează:**
1. **O coadă lungă, cu loc liber în altă parte.** În primele minute după headliner, Berăria ajunge la 30 de minute, iar Bar Arena, la 40 de metri de ea, n-are coadă. Motorul trimite un pont celor care vor să bea: „Pentru băuturi: la Bar Arena nu e coadă.”
2. **Toate cozile pline.** La 23:10, Food Corner are 31 de minute, Berăria 35, iar Bar Central, cel mai aproape, 23. Un pont spre alt loc nu mai ajută, așa că pontul spune când scade coada („acum 25 de minute, pe la 23:30 cam 10”), calculat din ritmul în care scade în ultimele minute. Celor care nu se grăbesc le dă un motiv să aștepte în altă parte: quest-ul de la punctul 3.
3. **O scenă goală în timpul unui set.** La 23:00, Central Stage are un artist nou și sub 20% public. Motorul trimite un quest celor care ies de la Arena și celor de pe alei.
4. **Un sponsor fără vizitatori.** De exemplu, Nova Bank are ~20%. Motorul trimite un quest celor de pe alei.
5. **Plecarea:** coada virtuală la autobuz (secțiunea următoare).

**Pașii:**
1. **Codul găsește intervențiile posibile.**
   - Pentru fiecare zonă cu casă de marcat și coadă lungă, caută zone de același fel unde drumul plus coada e cu cel puțin 10 minute mai scurt. Dacă găsește, propune un pont spre ele. Dacă nu, propune un pont despre când scade coada.
   - Pentru fiecare quest din catalogul `src/data/quests.ts` a cărui țintă e sub 30% și al cărui moment a venit, îl propune pentru zonele liniștite din jur și pentru ieșirea de la un set. Un stand care vinde mâncare sau băutură e țintă de pont, cu oferta lui din catalog, dacă are una.
   - Păstrează doar variantele care respectă limitele: un buget de puncte pe oră, un număr maxim de intervenții active, loc suficient la țintă.
   - Tot codul calculează cui ajunge fiecare variantă, câți ar accepta și câte puncte se dau. Rămân 3–5 variante.
2. **Claude alege și scrie.** Primește zonele, variantele și contextul: cine cântă acum, ce oferă sponsorul, ora. Răspunde cu JSON validat după o schemă:
   - varianta aleasă;
   - titlul și textul pentru fan;
   - pentru organizator, o propoziție despre de ce a ales-o.

   Punctele rămân cele din cod. Codul verifică că varianta există și respinge orice altceva.
   - Apelul: `client.messages.parse()` cu `output_config.format: zodOutputFormat(schema)`, modelul `claude-opus-5-5` cu efort `low`, ca să răspundă repede, plus `fallbacks` pe server în caz de refuz.
   - Dacă răspunsul nu vine în 8 secunde, intervenția pornește cu un text-șablon, ca demo-ul să nu se blocheze.
3. **Intervenția pornește.** Ajunge la cei care au aplicația, în zonele țintite: pentru un pont, zona aglomerată și aleile din jur; pentru un quest, zonele liniștite și ieșirea de la un set. Fiecare decide după starea lui (vezi „Reacția” la simulator).
4. **Dovada și răsplata.** La pont, plata cu brățara la noua casă dovedește că omul a ajuns, iar punctele intră automat. La quest, fanul rezolvă indiciul de la destinație și primește punctele și beneficiul.
5. **Intervenția se oprește singură:**
   - pontul, când diferența de coadă scade sub 10 minute sau ținta se umple;
   - quest-ul, când ținta trece de 70%, când s-a atins numărul de oameni sau când expiră.
6. **Organizatorul vede:**
   - intervențiile active: câți le-au primit, câți au acceptat și câți au ajuns;
   - cum se schimbă cozile și ținta;
   - punctele date, vânzările salvate și cele pierdute, vizitele aduse fiecărui sponsor;
   - comparația cu aceeași seară fără intervenții, din simulator.

**Recompensa:**
- **Punctele au o valoare fixă:** 500 de puncte înseamnă o băutură. Catalogul complet vine în faza 6.
- **Pontul dă puține puncte (30–50),** pentru că recompensa lui e timpul câștigat.
- **Quest-ul dă 100–200 de puncte,** după distanță și urgență, plus un beneficiu la destinație: loc în față la scenă sau o reducere la sponsor. Beneficiul îl plătește cine are nevoie de public.
- **Un buget de puncte pe oră** ține costul sub control pentru NIBIRU.

## Coada virtuală la autobuz

1. **Fanul se pune la coadă din Fan Pass**, oriunde ar fi în festival, și spune câți oameni are în grup.
2. **Vede când pleacă.** Locul lui în coadă, împărțit la locurile dintr-un autobuz, dă autobuzul și ora: „Ești al 812-lea. Autobuzul tău pleacă la 04:40.” Estimarea se actualizează când alții renunță sau nu vin.
3. **Până atunci rămâne în festival.** Același motor îi propune ce să facă: ultimul set, o ofertă la un bar, puncte duble. Codul alege ofertele, iar Claude le scrie.
4. **Primește un mesaj când trebuie să plece**, calculat după cât are de mers din zona în care e, plus 5 minute: „Pornește spre stație: autobuzul tău pleacă în 15 minute, de la poarta B.”
5. **Urcă în autobuz scanând Fan Pass-ul** la ușă.
6. **Cine pierde autobuzul** urcă primul în următorul. Locurile rămase libere trec la următorii din coadă, ca la standby.
7. **Organizatorul vede** coada virtuală, plecările și cât de pline sunt, coada de la stație și vânzările din ultima oră.

Nu facem traficul mașinilor, orarul trenurilor sau cumpărarea biletului de autobuz.

## Fan Pass, în tab-ul Pass

Wallet-ul a fost înlocuit de tab-ul Pass al lui Sebi (`/app/pass`), cu nivelul, trofeele, Beach, Coins!, recompensele și istoricul; misiunile și shop-ul au tab-urile lor.

**Partea care funcționează:**
- **cardul pontului:** unde se servește mai repede, cât se așteaptă acolo, drumul și Beach, Coins! care intră la plată;
- **cardul quest-ului:** drumul până la destinație, indiciul de rezolvat, Beach, Coins! și beneficiul;
- **soldul de Beach, Coins! și bara de nivel,** care cresc;
- **la final de noapte, cardul de autobuz:** locul în coadă, ora plecării și mesajul de plecare.

**Partea minimală, cu date fixe:**
- **Nivelul**, cu beneficiile lui. XP-ul vine din vizite (scanarea la intrare), ca la Booking Genius, unde contează numărul de sejururi, nu suma.
- **Punctele**, cu istoricul și lucrurile pe care le poți lua cu ele (o băutură, merch, o experiență).
- **Trofeele**, adică edițiile la care ai fost.
- **Reducerile** din universul NIBIRU.
- **Jocul de indicii din pre-sezon**, ca un card: un puzzle cu indicii pentru anunțul unui artist.

## Fazele de implementare

Fiecare fază se termină cu ceva ce se poate arăta. La finalul ei, facem commit și pull request în `develop`. Dacă rămânem fără timp, demo-ul folosește ultima fază terminată.

| Faza | Interval | Cine | Ce facem | Gata când |
|---|---|---|---|---|
| **0. Schelet și contract** | sâm. 11:45–12:30 | Marian | Aplicația Next.js, shadcn/ui, Zustand, `zones.ts` cu zonele, store-ul cu date fixe, `heatColor`, pagina organizatorului cu loc pentru hartă și telefon, ruta `/app` cu cele două tab-uri goale | Sebi poate citi zonele și aglomerarea din store |
| **1. Simulator și heatmap 2D** | 12:30–15:30 | Marian | Simulatorul, harta 2D cu zonele, heatmap-ul, timpii de așteptare, controalele de timp, butonul „Se termină concertul de la Arena” | Testul scenariului trece pentru vârf: la apăsarea butonului, Food Corner se înroșește și cozile cresc, la fel de fiecare dată |
| **2. Estimarea din semnale** | 15:30–16:00 | Marian | Semnalele separate de seara simulată (plăți, camere, declarații, porți, locații din aplicație), estimarea, ecranul de declarații | Tot ce vede organizatorul și ce citește motorul vine din semnale, iar testele arată cât greșește estimarea |
| **3. Ponturi și quest-uri** | 16:00–19:00 | Marian | Planificatorul de ponturi și quest-uri, ruta către Claude, textul-șablon, aplicația și reacția oamenilor în simulator, dovada și punctele, oprirea automată, panoul organizatorului cu comparația | Scenariul merge cap-coadă (vârf, pont și quest, mutare, echilibrare), și cu Claude, și fără internet, iar testul compară aceeași seară cu și fără intervenții |
| **4. Pontul și quest-ul în telefon** | 19:00–19:45 | Marian, Sebi | Cardul pontului, cardul quest-ului, indiciul de la destinație, punctele, bara de nivel | În telefon se văd un pont și un quest de la primire până la puncte |
| **5. Predarea anticipată** | 19:45–20:30 | amândoi | Deploy pe Vercel, un README scurt și ce mai cere predarea | Bucla principală merge pe link-ul public și e predată, cel târziu la 22:00 |
| **6. Restul Fan Pass-ului** | 20:30–22:00 | Marian, Sebi | Nivelul cu beneficiile lui, trofeele, reducerile, jocul de indicii din pre-sezon, istoricul punctelor, toate cu date fixe | Fan Pass-ul arată complet |
| **7. Coada virtuală la autobuz** | 22:00–00:00 | Marian | Plecarea în simulator, coada virtuală, estimarea orei, mesajul de plecare, îmbarcarea, ofertele ca fanul să mai rămână, cardul de autobuz din Fan Pass | La 02:50, fanul se pune la coadă, vede ora autobuzului, primește mesajul și urcă, iar testul arată coada de la stație sub 15 minute |
| **8. Scenariul demo** | 00:00–02:00 | amândoi | Scenariul pornit dintr-un buton, resetarea, verificarea pe ecran de telefon, viteza, textele, deploy | Scenariul rulează de 3 ori la rând fără intervenție |
| Rezervă | 02:00–03:30 | amândoi | Întârzierile din fazele anterioare, apoi finisaje la hartă și la telefon | |
| Somn pe rând | 03:30–06:30 | | | |
| **9. Predarea finală** | dum. 06:30–09:30 | amândoi | Pitch repetat de 3 ori, video de rezervă, README, ultimul deploy, link-urile de predare | Totul e trimis până la 09:30 (termenul e la 10:00) |

**Predarea anticipată, între 20:00 și 22:00.** Până atunci trebuie să meargă bucla principală, pe un link public: heatmap-ul, vârful de la 23:00, pontul și quest-ul alese de Claude, mutarea oamenilor și punctele în telefon. Ținta e 20:30, ca să rămână rezervă până la 22:00. Restul Fan Pass-ului și coada virtuală la autobuz vin după.

Dacă faza 3 întârzie, faza 4 se reduce la cardurile pontului și quest-ului și la puncte, fără indiciu, ca predarea anticipată să nu se mute. Dacă la 22:00 suntem în urmă, faza 7 se reduce la cardul de autobuz cu date fixe, iar plecarea rămâne o replică în pitch.

**Ce face Sebi în paralel:** gata sunt pinii pe harta oficială, aleile, drumul până la destinație, găsirea unui prieten și punctul de întâlnire, toate în tab-ul Hartă din `/app/harta`. Urmează componenta de indiciu de la destinație, gata la 19:00 pentru faza 4, catalogul de quest-uri și oferte de la standuri (acum e un singur quest, de test), apoi cardul cu jocul de indicii din Fan Pass. Ecranele lui intră în `/app`, în același repository: indiciul se deschide din cardul quest-ului de pe hartă, iar jocul de indicii e o secțiune din pagina Fan Pass. Ne sincronizăm la finalul fazelor 0, 3 și 6.

**În timpul construcției trece o echipă care alege până la 11 finaliști.** De aceea heatmap-ul trebuie să se miște pe hartă pe la 14:30, chiar dacă reglarea scenariului mai durează până la 15:30.

## Rezervele

| Dacă | Atunci |
|---|---|
| Claude răspunde greu sau deloc | Pontul sau quest-ul pornește cu textul-șablon |
| Pică internetul în sală | Rulăm local (`pnpm build`, apoi `pnpm start`) și avem video de rezervă |
| Laptopul nu ține animația | Scădem numărul de oameni simulați |

## De lămurit azi

- **Cu Sebi:** numele porților, pentru mesajul de autobuz („poarta B” sau Intrare nord / sud), și calibrarea scării hărții.
- **Predarea anticipată:** ce trebuie predat exact (link, repository, descriere, video) și ora limită.
- **Beneficiile de la destinație:** ce oferă fiecare scenă și fiecare sponsor la un quest (loc în față, reducere) și dacă 500 de puncte pentru o băutură e valoarea potrivită.
- **Cheia pentru Claude:** `ant` nu e instalat pe laptop, deci punem `ANTHROPIC_API_KEY` în `.env.local` (care nu intră în git) și în setările proiectului de pe Vercel.

## Surse

- [Pagina hackathonului](https://hackstage.ai/)
- [Aplicația NIBIRU: program, hartă interactivă, notificări](https://zilesinopti.ro/?p=868563)
- [Aplicația Beach, Please!](https://apps.apple.com/app/id6517347898)
- [Festipay gestionează plățile cashless la NIBIRU](https://zilesinopti.ro/2026/08/10/nibiru-depaseste-pragul-1000000-vizite/)
- [Crowd Connected: heatmap din aplicația festivalului și mutarea mulțimii prin notificări](https://news.pollstar.com/?p=256835)
- [Coachella Quests: quest-uri care trimit oamenii spre activări, sponsori și scene](https://eventmarketer.com/article/coachella-quests-gamified-scavenger-hunts)