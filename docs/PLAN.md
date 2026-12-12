# Planul demo-ului: HACKSTAGE, NIBIRU

Construcția ține de sâmbătă, 12 decembrie, ora 10:00, până duminică, 13 decembrie, ora 10:00. Proiectul se predă tot duminică, cel târziu la 10:00. Finaliștii au maximum 4 minute de prezentare și 3 minute de întrebări ([HACKSTAGE](https://hackstage.ai/)).

| Criteriu | Pondere | Ce înseamnă pentru noi |
|---|---|---|
| Impact | 30% | Public la scenele mici, trafic la sponsori, cozi mai scurte, fani care revin |
| Funcționalitate | 25% | Bucla principală merge live, de la date până la puncte |
| Originalitate | 20% | Mulțimea mutată prin quest-uri alese de AI pe baza plăților |
| Aplicabilitate | 15% | NIBIRU are deja plăți cashless, deci datele există |
| Prezentare | 10% | O poveste de 4 minute, cu un singur moment clar |

## Firul proiectului

**Festivalul vede unde e lumea și o trimite, prin Fan Pass, acolo unde și când e nevoie de ea.**

1. **Vedem:** heatmap-ul din plăți și din declarațiile echipelor, plus timpul de așteptare la baruri.
2. **Decidem:** AI-ul alege din ce zonă mută oameni și spre ce zonă.
3. **Trimitem:** quest-ul ajunge la fani în Fan Pass.
4. **Răsplătim:** la destinație, fanul rezolvă un indiciu și primește puncte.
5. **Măsurăm:** harta se echilibrează, iar sponsorul vede câți oameni i-a adus fiecare quest.

Aceeași buclă merge și la plecare. În loc să aștepte o oră în parcare, fanul se pune la coada virtuală pentru autobuz și rămâne în festival până îi vine rândul.

Fan Pass-ul e locul în care se adună tot: nivelul, punctele, puzzle-urile, reducerile și trofeele. De asta are sens ca fanul să-l deschidă și să răspundă la quest-uri.

## Ce arătăm juriului

NIBIRU poate aduce public acolo unde lipsește: nicio scenă nu mai cântă pentru un câmp gol, iar fiecare sponsor vede, din plăți, câți oameni i-a adus fiecare quest. Din plățile cashless vedem unde e lumea. Când o zonă se umple, AI-ul trimite o parte din oameni, prin quest-uri cu puncte în Fan Pass, spre scena sau sponsorul care au nevoie de ei. Fanul câștigă puncte și stă mai puțin la coadă.

La final de noapte, același motor organizează plecarea. Fanul se pune la coada virtuală pentru autobuz, vede la ce oră pleacă și primește un mesaj când trebuie să pornească spre stație. Până atunci rămâne în festival, la ultimul set sau la un bar. Cea mai tare noapte a verii nu trebuie să se termine așteptând într-o parcare.

**Pentru întrebările juriului:**
- **„La scene nu există POS. De unde știți câți oameni sunt?”** Din declarațiile echipei de la scenă și din scanările quest-urilor. Pe viitor, se pot adăuga camere sau senzori la intrări.
- **„Chiar se mută oamenii pentru puncte?”** Nu îi mutăm pe cei de la headliner, ci pe cei care stau la coadă sau se plimbă. Quest-ul se oprește înainte ca zona țintă să se umple.
- **„Cine plătește?”** Traficul adus la sponsori devine ceva ce NIBIRU poate vinde, măsurat prin plăți.
- **„Ce se întâmplă dacă cineva nu vine la autobuz?”** Locul lui trece la următorul din coadă, ca la standby, iar el urcă primul în autobuzul următor.

## Ce construim complet, ce arătăm doar ca demo

| Nivel | Ce intră |
|---|---|
| **Complet**, funcționează live | Zonele și simulatorul, heatmap-ul, timpii de așteptare, motorul de quest-uri cu Claude, cardul de quest din telefon, punctele, panoul organizatorului cu efectul fiecărui quest, coada virtuală la autobuz |
| **Minimal**, date fixe, fără logică completă | Restul Fan Pass-ului: nivelul și beneficiile lui, trofeele, reducerile din universul NIBIRU, jocul de indicii din pre-sezon, istoricul punctelor |
## Cine ce face

| Marian | Sebi |
|---|---|
| Schelet, `zones.ts`, store-ul comun | Harta oficială: imaginea, decupajul, pinii locațiilor (`src/data/map.ts`, editorul de pini) |
| Simulatorul și estimarea din plăți | Drumul până la destinație în telefon (țintă quest sau stația de autobuz, distanță, minute) |
| Heatmap-ul 2D și timpii de așteptare | Indiciul de la destinația quest-ului |
| Motorul de quest-uri și ruta către Claude | Cardul cu jocul de indicii din Fan Pass (Ghicește artistul) |
| Fan Pass-ul minimal | Harta 3D (faza 6) |
| Coada virtuală la autobuz | |

**Planurile.** Acesta e planul principal, comun: firul, fazele, cine ce face și contractul. Se schimbă doar prin pull request, cu acordul amândurora. Detaliile de implementare stau în `docs/PLAN-MARIAN.md` și `docs/PLAN-SEBI.md`, fiecare scris doar de autorul lui.

## Arhitectura

- **O singură aplicație Next.js**, fără bază de date: Next.js 16.4.6, React 19.3, Tailwind 4.3, shadcn/ui, Zustand 5, `motion`, `lucide-react`, cu pnpm. Folosim versiuni apărute de cel puțin două săptămâni, ca să nu pierdem timp cu bug-uri din versiunile noi.
- **Simulatorul e TypeScript simplu, fără React.** Rulează în browser, cu un seed fix (un generator de 10 rânduri, fără bibliotecă), și cu un pas de timp fix, ca scenariul să iasă identic de fiecare dată. La fiecare secundă reală trece un minut de festival.
- **Store-ul (Zustand) primește un rezumat de două ori pe secundă:** aglomerarea zonelor, cozile, quest-urile. Desenul hărții citește direct din simulator, la fiecare cadru, ca React să nu se redeseneze de 60 de ori pe secundă.
- **Harta e harta oficială NIBIRU 2026** (`public/map/nibiru-2026.webp`), decupată pe zona festivalului, aceeași pe 2D, 3D și în telefon (`src/data/map.ts`).
- **Heatmap-ul e un canvas** desenat cu `simpleheat` (2 KB, autorul Leaflet) din pozițiile oamenilor simulați, peste harta oficială. Sebi pune **același canvas ca textură pe solul hărții 3D**, deci heatmap-ul e unul singur, pe ambele hărți.
- **O singură rută pe server, `/api/quest`**, apelează Claude, ca cheia să nu ajungă în browser. Ruta nu păstrează nimic între apeluri.
- **Ecranul organizatorului și telefonul fanului** stau pe aceeași pagină, cu telefonul desenat în dreapta. Opțional, `/fan` se deschide în alt tab și primește aceleași date prin `BroadcastChannel`.

```
src/data/zones.ts            zonele, casele de marcat, programul scenelor (contractul cu Sebi)
src/sim/                     simulatorul și estimarea din plăți, fără React
src/store/festival.ts        starea comună (Zustand)
src/quests/planner.ts        alege mutările posibile, în cod
src/exit/                    coada virtuală la autobuz
src/app/api/quest/route.ts   Claude alege una și scrie quest-ul
src/components/map2d/        harta 2D și heatmap-ul (Marian), peste MapBase
src/data/map.ts              imaginea, decupajul, scara, distanțe (contract, Sebi)
src/data/map-catalog.ts      locațiile de pe hartă, cu id-urile din zones.ts (contract, Sebi)
src/data/map-pins.json       pozițiile locațiilor, din editorul de pini (Sebi)
src/components/map/          MapBase, pinii, drumul până la destinație, editorul (Sebi)
src/components/clues/        indiciul de la destinație, Ghicește artistul (Sebi)
src/components/map3d/        harta 3D (Sebi)
src/app/page.tsx             ecranul organizatorului, cu telefonul alături
src/app/fan-pass/            Fan Pass
```

Fiecare lucrează în folderele lui. Fișierele comune (`zones.ts`, `map.ts`, `map-catalog.ts`, `map-pins.json`) se schimbă doar prin pull request.

## Contractul cu Sebi

```ts
type ZoneKind = "stage" | "bar" | "food" | "sponsor" | "experience" | "entrance";

interface Zone {
  id: string;           // "arena"
  name: string;         // "NIBIRU Arena"
  kind: ZoneKind;
  x: number;            // poziția pe harta 2D, 0–100 (%); Sebi o transformă în coordonate 3D
  y: number;
  capacity: number;     // câți oameni încap
  pos?: { id: string; name: string; tills: number }[]; // casele de marcat din zonă
}
```

Din store, amândoi citiți pentru fiecare zonă `people`, `load` (0 = goală, 1 = plină), `waitMin` și quest-urile active. Mai folosiți în comun:
- `heatColor(load)`, ca harta 2D și cea 3D să aibă aceleași culori;
- canvas-ul heatmap-ului, pe care Sebi îl pune ca textură;
- `addPoints(source, amount, label)`, prin care quest-urile și indiciile adaugă puncte în Fan Pass.

**Harta (de la Sebi):**
- `MAP_IMAGE`, `MAP_CROP`: imaginea oficială și decupajul. `Zone.x`, `Zone.y` = procente (0–100) din decupaj, stânga-sus = 0, 0. `MapBase` desenează harta; harta 2D a lui Marian și cea a fanului stau peste ea.
- `map-pins.json`: x, y pentru fiecare locație, puse de Sebi în editor. `zones.ts` ia x, y de aici.
- `distanceM(a, b)`, `walkMinutes(a, b)`: pentru drumuri și pentru mesajul de plecare spre stația de autobuz. Scara (`MAP_WIDTH_M`) e estimată.

**Locațiile de pe hartă: 25** (`map-catalog.ts`), din care **17 sunt zone simulate** (în `zones.ts`, cu oameni, aglomerare și cozi) și **8 sunt doar puncte pe hartă**:
- **Zone simulate (17):** NIBIRU Arena, NIBIRU Central Stage, Berăria, The Fool (stand-up), Food Corner, Promenada și Fashion Street, Parcul de distracții, Muzeul Planetelor, trei standuri de sponsori, patru baruri, Intrare nord, Intrare sud.
- **Doar pe hartă (8):** Hype Play, Roata panoramică, Stație autobuz, două toalete, Punct medical, Help desk, Top-up.
- Id-urile sunt aceleași în `map-catalog.ts` și `zones.ts`. Sponsorii și barurile au nume inventate.

## Simulatorul

- **Oamenii.** 2.000 de oameni simulați, fiecare valorând 10, deci în jur de 20.000 de vizitatori. Fiecare e într-una din patru stări: stă într-o zonă, merge spre alta, stă la coadă sau e servit. Într-o zonă, oamenii se împrăștie în jurul centrului, ca heatmap-ul să arate natural.
- **Pas de timp fix.** Simulatorul avansează mereu cu câte 5 secunde de festival, oricât de repede desenează laptopul; desenul doar umple mișcarea dintre pași. Același seed dă același rezultat pe orice laptop.
- **Ce îi mișcă.** Fiecare zonă are o atracție care se schimbă după program (cine cântă și când). Din câteva în câteva minute, fiecare om alege unde merge, după atracție și distanță. Unii se fac flămânzi sau însetați și se duc la un bar.
- **Nu știu ce se întâmplă în alte zone.** Oamenii aleg fără să vadă unde e aglomerat; văd doar coada din fața lor. Exact golul ăsta îl umple Fan Pass-ul.
- **Nu oricine poate fi mutat.** Cine se uită la un concert rămâne pe loc. Quest-ul îi atinge doar pe cei care stau la coadă sau se plimbă.
- **Plățile.** Fiecare casă de marcat servește în jur de 1,5 plăți pe minut. Fiecare plată devine un eveniment cu zona, casa și suma, exact ca de la un POS real.
- **Renunțarea la coadă.** Fiecare om are o răbdare. Dacă așteptarea trece de ea, pleacă fără să cumpere, iar simulatorul numără aceste vânzări pierdute.
- **Scenariul.** La 22:00 cântă headlinerul la Arena. La 23:00 concertul se termină și mii de oameni pleacă spre mâncare și baruri, în timp ce la Central Stage începe un artist nou, aproape fără public. La 03:00 se termină ultimul set și oamenii pleacă, cei mai mulți cu autobuzul, restul cu mașina sau pe jos. Stația are o capacitate fixă (autobuze × locuri la fiecare 10 minute). Un buton sare direct la 02:50.

**Cifrele țintă, verificate de un test.** Un test (Vitest) rulează scenariul fără ecran și verifică:
- la 23:05, coada de la Food Corner a urcat de la aproximativ 4 la aproximativ 20 de minute, iar Central Stage e sub 15% plină;
- la 15 minute după quest, coada de la Food Corner e sub 8 minute, iar Central Stage trece de 40%;
- vânzările pierdute din cauza cozilor scad după quest;
- la plecare, fără coada virtuală, la stație se stă aproape o oră; cu ea, sub 15 minute, iar barurile vând mai mult în ultima oră.

Reglăm parametrii până trece testul. Orice schimbare care strică demo-ul se vede imediat.

**Estimarea.** Harta nu arată ce știe simulatorul, ci ce s-ar vedea în realitate:
- **timpul de așteptare** = oamenii de la coadă ÷ plățile pe minut (legea lui Little); dacă barmanul a declarat coada, folosim declarația lui;
- **aglomerarea zonei** vine din ritmul plăților, iar la scene, din declarațiile echipei și din scanările quest-urilor;
- **pragurile:** peste 85% zona e roșie, sub 30% e considerată goală.

## Motorul de quest-uri

1. **Codul găsește mutările posibile.** Pentru fiecare zonă roșie caută ținte: scene cu public puțin în timpul unui concert sau sponsori aflați departe. Păstrează doar mutările care respectă limitele: un buget de puncte pe oră, un număr maxim de quest-uri active, niciun traseu printr-o zonă roșie, loc suficient la țintă. Tot codul calculează câți oameni mutăm și câte puncte dăm, după distanță și urgență. Rămân 3–5 variante.
2. **Claude alege una și scrie quest-ul.** Primește zonele, variantele și contextul (cine cântă acum, ce oferă sponsorul, ora) și răspunde cu JSON validat după o schemă: varianta aleasă, titlul, textul pentru fan și, pentru organizator, o propoziție despre de ce a ales-o. Punctele rămân cele din cod. Codul verifică că varianta există și respinge orice altceva.
   - Apelul: `client.messages.parse()` cu `output_config.format: zodOutputFormat(schema)`, modelul `claude-opus-5-5` cu efort `low`, ca să răspundă repede, plus `fallbacks` pe server în caz de refuz.
   - Dacă răspunsul nu vine în 8 secunde, quest-ul pornește cu un text-șablon, ca demo-ul să nu se blocheze.
3. **Quest-ul pornește automat.** Îl primesc oamenii din zona sursă care pot fi mutați: cei de la coadă și cei care se plimbă. O parte acceptă, în funcție de puncte și de distanță, și pleacă spre țintă.
4. **La destinație**, fanul rezolvă indiciul de pe ecranul scenei sau al standului și primește punctele. Indiciul dovedește că a ajuns.
5. **Quest-ul se oprește singur** când ținta trece de 70%, când s-a atins numărul de oameni sau când expiră.
6. **Organizatorul vede** quest-urile active, câți au acceptat și câți au ajuns, cum scade sursa și crește ținta, punctele date, vânzările pierdute din cauza cozilor și vizitele aduse fiecărui sponsor.

## Coada virtuală la autobuz

1. **Fanul se pune la coadă din Fan Pass**, oriunde ar fi în festival, și spune câți oameni are în grup.
2. **Vede când pleacă.** Locul lui în coadă, împărțit la locurile dintr-un autobuz, dă autobuzul și ora: „Ești al 812-lea. Autobuzul tău pleacă la 04:40.” Estimarea se actualizează când alții renunță sau nu vin.
3. **Până atunci rămâne în festival.** Același motor îi propune ce să facă: ultimul set, o ofertă la un bar, puncte duble. Codul alege ofertele, iar Claude le scrie.
4. **Primește un mesaj când trebuie să plece**, calculat după cât are de mers din zona în care e, plus 5 minute: „Pornește spre stație: autobuzul tău pleacă în 15 minute, de la poarta B.”
5. **Urcă în autobuz scanând Fan Pass-ul** la ușă.
6. **Cine pierde autobuzul** urcă primul în următorul. Locurile rămase libere trec la următorii din coadă, ca la standby.
7. **Organizatorul vede** coada virtuală, plecările și cât de pline sunt, coada de la stație și vânzările din ultima oră.

Nu facem traficul mașinilor, orarul trenurilor sau cumpărarea biletului de autobuz.

## Fan Pass, în Wallet

**Partea care funcționează:** cardul quest-ului activ, cu drumul până la destinație, indiciul de rezolvat, punctele care intră în sold și bara de nivel care crește. La final de noapte, cardul de autobuz: locul în coadă, ora plecării și mesajul de plecare.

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
| **0. Schelet și contract** | sâm. 11:45–12:30 | Marian | Aplicația Next.js, shadcn/ui, Zustand, `zones.ts` cu zonele, store-ul cu date fixe, `heatColor`, pagina organizatorului cu loc pentru hartă și telefon | Sebi poate citi zonele și aglomerarea din store |
| **1. Simulator și heatmap 2D** | 12:30–15:30 | Marian | Simulatorul, harta 2D cu zonele, heatmap-ul, timpii de așteptare, controalele de timp, butonul „Se termină concertul de la Arena” | Testul scenariului trece pentru vârf: la apăsarea butonului, Food Corner se înroșește și cozile cresc, la fel de fiecare dată |
| **2. Estimarea din semnale** | 15:30–16:00 | Marian | Calculul din plăți și un ecran simplu pentru declarațiile barmanilor și ale echipelor de la scene | Ce apare pe hartă vine din plăți și declarații, nu direct din simulator |
| **3. Motorul de quest-uri** | 16:00–19:30 | Marian | Planificatorul, ruta către Claude, textul-șablon, reacția oamenilor, oprirea automată, panoul organizatorului | Scenariul merge cap-coadă (vârf, quest, mutare, echilibrare), și cu Claude, și fără internet, iar testul trece și pentru cifrele de după quest |
| **4. Fan Pass minimal** | 19:30–21:30 | Marian, Sebi | Cardul quest-ului cu drumul până la destinație (Sebi), indiciul (Sebi), punctele, nivelul; Ghicește artistul (Sebi); restul Fan Pass-ului cu date fixe | În telefon se vede quest-ul de la primire până la puncte, iar restul Fan Pass-ului arată complet |
| **5. Coada virtuală la autobuz** | 21:30–23:30 | Marian | Plecarea în simulator, coada virtuală, estimarea orei, mesajul de plecare, îmbarcarea, ofertele ca fanul să mai rămână, cardul de autobuz din Fan Pass | La 02:50, fanul se pune la coadă, vede ora autobuzului, primește mesajul și urcă, iar testul arată coada de la stație sub 15 minute |
| **6. Harta 3D** | 23:30–01:30 | Sebi, Marian | Harta lui Sebi citește zonele și primește heatmap-ul ca textură; un buton trece între 2D și 3D | Același scenariu merge pe harta 3D |
| **7. Scenariul demo** | 01:30–03:30 | amândoi | Scenariul pornit dintr-un buton, resetarea, verificarea pe ecran de telefon, viteza, textele, deploy pe Vercel | Scenariul rulează de 3 ori la rând fără intervenție |
| Somn pe rând | 03:30–06:30 | | | |
| **8. Predarea** | dum. 06:30–09:30 | amândoi | Pitch repetat de 3 ori, video de rezervă, README, ultimul deploy, link-urile de predare | Totul e trimis până la 09:30 (termenul e la 10:00) |

Dacă la 21:30 suntem în urmă, faza 5 se reduce la cardul de autobuz cu date fixe, iar plecarea rămâne o replică în pitch.

**Ce face Sebi în paralel, până la faza 6:** pinii pe harta oficială (gata, pentru `zones.ts`), drumul până la destinație în telefon, componenta de indiciu de la destinație, cardul cu jocul de indicii din Fan Pass, apoi scena 3D. Ne sincronizăm la finalul fazelor 0, 3 și 6.

**În timpul construcției trece o echipă care alege până la 11 finaliști.** De aceea heatmap-ul trebuie să se miște pe hartă pe la 14:30, chiar dacă reglarea scenariului mai durează până la 15:30.

## Rezervele

| Dacă | Atunci |
|---|---|
| Claude răspunde greu sau deloc | Quest-ul pornește cu textul-șablon |
| Harta 3D nu e gata sau merge greu | Demo-ul rulează pe harta 2D |
| Pică internetul în sală | Rulăm local (`pnpm build`, apoi `pnpm start`) și avem video de rezervă |
| Laptopul nu ține animația | Scădem numărul de oameni simulați |

## De lămurit azi

- **Cu Sebi (lămurit):** harta 3D în react-three-fiber 9 + drei; preia `zones.ts` așa cum e. Pozițiile zonelor vin din pinii lui Sebi (`map-pins.json`), pe harta oficială.
- **Cu Sebi (deschis):** numele porților (pentru mesajul de autobuz: „poarta B” sau Intrare nord / sud) și calibrarea scării hărții.
- **Cheia pentru Claude:** `ant` nu e instalat pe laptop, deci punem `ANTHROPIC_API_KEY` în `.env.local` (care nu intră în git) și în setările proiectului de pe Vercel.

## Surse

- [Pagina hackathonului](https://hackstage.ai/)
- [Festipay gestionează plățile cashless la NIBIRU](https://zilesinopti.ro/2026/08/10/nibiru-depaseste-pragul-1000000-vizite/)
- [Crowd Connected: heatmap din aplicația festivalului și mutarea mulțimii prin notificări](https://news.pollstar.com/?p=256835)
- [Coachella Quests: quest-uri care trimit oamenii spre activări, sponsori și scene](https://eventmarketer.com/article/coachella-quests-gamified-scavenger-hunts)