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

1. **Vedem:** heatmap-ul din plăți și din declarațiile echipelor, plus timpul de așteptare la baruri, din plăți și din senzorii de coadă.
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
- **„Cum știți câți oameni stau la coadă la bar?”** Plățile arată cât de repede servește barul, iar o cameră deasupra cozii numără oamenii. Din cele două iese timpul de așteptare. În demo, camera e simulată, la fel ca plățile.
- **„Chiar se mută oamenii pentru puncte?”** Nu îi mutăm pe cei de la headliner, ci pe cei care stau la coadă sau se plimbă. Quest-ul se oprește înainte ca zona țintă să se umple.
- **„Cine plătește?”** Traficul adus la sponsori devine ceva ce NIBIRU poate vinde, măsurat prin plăți.
- **„Ce se întâmplă dacă cineva nu vine la autobuz?”** Locul lui trece la următorul din coadă, ca la standby, iar el urcă primul în autobuzul următor.

## Ce construim complet, ce arătăm doar ca demo

| Nivel | Ce intră |
|---|---|
| **Complet**, funcționează live | Zonele și simulatorul, heatmap-ul, timpii de așteptare, motorul de quest-uri cu Claude, cardul de quest din telefon, punctele, panoul organizatorului cu efectul fiecărui quest, coada virtuală la autobuz |
| **Minimal**, date fixe, fără logică completă | Restul Fan Pass-ului: nivelul și beneficiile lui, trofeele, reducerile din universul NIBIRU, jocul de indicii din pre-sezon, istoricul punctelor |
## Forma finală

**Ca produs, nu e o aplicație nouă.** Fanii o primesc în aplicația NIBIRU pe care o au deja, cu programul, harta și notificările: un card Fan Pass în Wallet și culoarea zonelor pe harta existentă. Echipa NIBIRU folosește un panou web în centrul de operațiuni. Același motor poate intra și în aplicația Beach, Please!.

**Pentru Hackstage, o singură aplicație web, cu un singur link:**

| Ruta | Pentru cine | Ce arată |
|---|---|---|
| `/` | Organizatorul, pe desktop și pe proiector | Harta 2D cu heatmap-ul, zonele și cozile, butoanele de scenariu, quest-urile și efectul lor, plecarea (coada virtuală, autobuzele, coada de la stație); în dreapta, telefonul fanului |
| `/app` | Fanul, pe telefon | Ecranele fanului, ca un tab din aplicația NIBIRU |

Telefonul din panou și `/app` folosesc aceleași componente. Juriul poate deschide `/app` pe telefon dintr-un QR; fără server, acolo rulează o simulare separată.

**Ecranele fanului: două tab-uri, Hartă și Wallet.**
- **Hartă, „ce fac acum”:** culoarea fiecărei zone, minutele de coadă la baruri și quest-ul activ, cu drumul până la destinație. Quest-ul vine ca notificare și deschide harta. Indiciul de la destinație se deschide din cardul quest-ului.
- **Wallet, „cum intru, cum plec”:** biletul, cardul Fan Pass și, la final de noapte, cardul de autobuz.
- **Fan Pass, „ce am câștigat”,** deschis din cardul lui din Wallet: nivelul, punctele, istoricul, trofeele, reducerile și jocul de indicii.

**Fiecare lucru stă într-un singur loc:**
- quest-ul complet apare doar pe hartă; în Fan Pass e un singur rând, „1 quest activ”, care duce la hartă;
- istoricul apare doar în Fan Pass: ultimele 2–3 rânduri, apoi „Tot istoricul”;
- la finalul unui quest apare un mesaj scurt, „+150 puncte”, care duce în Fan Pass;
- fanul nu vede heatmap-ul, ci doar culoarea zonei și minutele de coadă. Heatmap-ul, cu oamenii și cifrele, e pentru organizator.

## Cine ce face

| Marian | Sebi |
|---|---|
| Schelet, `zones.ts`, store-ul comun | Indiciul de la destinația quest-ului |
| Simulatorul și estimarea din plăți | Cardul cu jocul de indicii din Fan Pass |
| Harta 2D, heatmap-ul și timpii de așteptare | |
| Motorul de quest-uri și ruta către Claude | |
| Fan Pass-ul minimal | |
| Coada virtuală la autobuz | |

## Arhitectura

- **O singură aplicație Next.js**, fără bază de date: Next.js 16.4.6, React 19.3, Tailwind 4.3, shadcn/ui, Zustand 5, `motion`, `lucide-react`, cu pnpm. Folosim versiuni apărute de cel puțin două săptămâni, ca să nu pierdem timp cu bug-uri din versiunile noi.
- **Simulatorul e TypeScript simplu, fără React.** Rulează în browser, cu un seed fix (un generator de 10 rânduri, fără bibliotecă), și cu un pas de timp fix, ca scenariul să iasă identic de fiecare dată. La fiecare secundă reală trece un minut de festival.
- **Store-ul (Zustand) primește un rezumat de două ori pe secundă:** aglomerarea zonelor, cozile, quest-urile. Desenul hărții citește direct din simulator, la fiecare cadru, ca React să nu se redeseneze de 60 de ori pe secundă.
- **Heatmap-ul e un canvas** desenat cu `simpleheat` (2 KB, autorul Leaflet) din pozițiile oamenilor simulați, peste harta oficială 2D a festivalului, pe care desenăm zonele.
- **O singură rută pe server, `/api/quest`**, apelează Claude, ca cheia să nu ajungă în browser. Ruta nu păstrează nimic între apeluri.
- **Ecranul organizatorului și telefonul fanului** stau pe aceeași pagină, cu telefonul desenat în dreapta. Telefonul arată ecranele din `/app`, cu aceleași componente.

```
src/data/zones.ts            zonele, casele de marcat, programul scenelor (contractul cu Sebi)
src/sim/                     simulatorul și estimarea din plăți, fără React
src/store/festival.ts        starea comună (Zustand)
src/quests/planner.ts        alege mutările posibile, în cod
src/exit/                    coada virtuală la autobuz
src/app/api/quest/route.ts   Claude alege una și scrie quest-ul
src/components/map2d/        harta 2D și heatmap-ul (Marian)src/app/page.tsx             ecranul organizatorului, cu telefonul alături
src/app/app/                 ecranele fanului: Hartă, Wallet, Fan Pass
src/components/fan/          componentele ecranelor fanului, folosite și în telefonul din panou
```

Fiecare lucrează în folderele lui. Singurul fișier comun e `zones.ts`, care se schimbă doar prin pull request.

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

Din store, amândoi citiți pentru fiecare zonă `people`, `load` (0 = goală, 1 = plină), `waitMin` și quest-urile active. Mai folosiți în comun:
- `heatColor(load)`, ca harta, panoul organizatorului și Fan Pass-ul să folosească aceleași culori;
- `addPoints(source, amount, label)`, prin care quest-urile și indiciile adaugă puncte în Fan Pass.

**Zonele demo** (în jur de 12, după harta oficială): NIBIRU Arena, NIBIRU Central Stage, Berăria, The Fool (stand-up), Food Corner, Promenada și Fashion Street, Parcul de distracții, Muzeul Planetelor, trei standuri de sponsori, intrarea.

## Simulatorul

- **Oamenii.** 2.000 de oameni simulați, fiecare valorând 10, deci în jur de 20.000 de vizitatori. Fiecare stă într-o zonă, se plimbă pe aleile dintre zone, merge spre o zonă, stă la coadă sau e servit. Într-o zonă, oamenii se împrăștie în jurul centrului, ca heatmap-ul să arate natural. O zonă plină nu mai primește oameni: cine ajunge acolo alege altceva.
- **Pas de timp fix.** Simulatorul avansează mereu cu câte 5 secunde de festival, oricât de repede desenează laptopul; desenul doar umple mișcarea dintre pași. Același seed dă același rezultat pe orice laptop.
- **Ce îi mișcă.** Fiecare zonă are o atracție care se schimbă după program (cine cântă și când). Din câteva în câteva minute, fiecare om alege unde merge, după atracție și distanță. Unii se fac flămânzi sau însetați și se duc la un bar.
- **Nu știu ce se întâmplă în alte zone.** Oamenii aleg fără să vadă unde e aglomerat; văd doar coada din fața lor. Exact golul ăsta îl umple Fan Pass-ul.
- **Nu oricine poate fi mutat.** Cine se uită la un concert rămâne pe loc. Quest-ul îi atinge doar pe cei care stau la coadă sau se plimbă.
- **Plățile.** Fiecare casă de marcat servește în jur de 1,5 plăți pe minut. Fiecare plată devine un eveniment cu zona, casa și suma, exact ca de la un POS real.
- **Senzorii de coadă.** La fiecare bar și la Food Corner, un senzor simulat, ca o cameră deasupra cozii, numără o dată pe minut câți oameni stau la coadă.
- **Renunțarea la coadă.** Fiecare om are o răbdare. Dacă așteptarea trece de ea, pleacă fără să cumpere, iar simulatorul numără aceste vânzări pierdute.
- **Scenariul.** La 22:00 cântă headlinerul la Arena. La 23:00 concertul se termină și mii de oameni pleacă spre mâncare și baruri, în timp ce la Central Stage începe un artist nou, aproape fără public. La 03:00 se termină ultimul set și oamenii pleacă, cei mai mulți cu autobuzul, restul cu mașina sau pe jos. Stația are o capacitate fixă (autobuze × locuri la fiecare 10 minute). Un buton sare direct la 02:50.

**Cifrele țintă, verificate de un test.** Un test (Vitest) rulează scenariul fără ecran și verifică:
- în timpul headlinerului, coada de la Food Corner e scurtă (cel mult 5 minute); la 23:10, după ce mulțimea a ajuns de la Arena, a urcat la aproximativ 20 de minute (15–30) și zona e roșie, iar Central Stage rămâne sub 20% până la 23:30, fără quest;
- la 15 minute după quest, coada de la Food Corner e sub 8 minute, iar Central Stage trece de 40%;
- vânzările pierdute din cauza cozilor scad după quest;
- la plecare, fără coada virtuală, la stație se stă aproape o oră; cu ea, sub 15 minute, iar barurile vând mai mult în ultima oră.

Reglăm parametrii până trece testul. Orice schimbare care strică demo-ul se vede imediat.

**Estimarea.** Harta nu arată ce știe simulatorul, ci ce s-ar vedea în realitate:
- **timpul de așteptare** = oamenii de la coadă, numărați de senzor, ÷ plățile pe minut, din casele de marcat (legea lui Little);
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
| **0. Schelet și contract** | sâm. 11:45–12:30 | Marian | Aplicația Next.js, shadcn/ui, Zustand, `zones.ts` cu zonele, store-ul cu date fixe, `heatColor`, pagina organizatorului cu loc pentru hartă și telefon, ruta `/app` cu cele două tab-uri goale | Sebi poate citi zonele și aglomerarea din store |
| **1. Simulator și heatmap 2D** | 12:30–15:30 | Marian | Simulatorul, harta 2D cu zonele, heatmap-ul, timpii de așteptare, controalele de timp, butonul „Se termină concertul de la Arena” | Testul scenariului trece pentru vârf: la apăsarea butonului, Food Corner se înroșește și cozile cresc, la fel de fiecare dată |
| **2. Estimarea din semnale** | 15:30–16:00 | Marian | Calculul din plăți și din senzorii de coadă, plus un ecran simplu pentru declarațiile echipelor de la scene | Ce apare pe hartă vine din plăți, senzori și declarații, nu direct din simulator |
| **3. Motorul de quest-uri** | 16:00–19:00 | Marian | Planificatorul, ruta către Claude, textul-șablon, reacția oamenilor, oprirea automată, panoul organizatorului | Scenariul merge cap-coadă (vârf, quest, mutare, echilibrare), și cu Claude, și fără internet, iar testul trece și pentru cifrele de după quest |
| **4. Quest-ul în telefon** | 19:00–19:45 | Marian, Sebi | Cardul quest-ului, indiciul de la destinație, punctele, bara de nivel | În telefon se vede quest-ul de la primire până la puncte |
| **5. Predarea anticipată** | 19:45–20:30 | amândoi | Deploy pe Vercel, un README scurt și ce mai cere predarea | Bucla principală merge pe link-ul public și e predată, cel târziu la 22:00 |
| **6. Restul Fan Pass-ului** | 20:30–22:00 | Marian, Sebi | Nivelul cu beneficiile lui, trofeele, reducerile, jocul de indicii din pre-sezon, istoricul punctelor, toate cu date fixe | Fan Pass-ul arată complet |
| **7. Coada virtuală la autobuz** | 22:00–00:00 | Marian | Plecarea în simulator, coada virtuală, estimarea orei, mesajul de plecare, îmbarcarea, ofertele ca fanul să mai rămână, cardul de autobuz din Fan Pass | La 02:50, fanul se pune la coadă, vede ora autobuzului, primește mesajul și urcă, iar testul arată coada de la stație sub 15 minute |
| **8. Scenariul demo** | 00:00–02:00 | amândoi | Scenariul pornit dintr-un buton, resetarea, verificarea pe ecran de telefon, viteza, textele, deploy | Scenariul rulează de 3 ori la rând fără intervenție |
| Rezervă | 02:00–03:30 | amândoi | Întârzierile din fazele anterioare, apoi finisaje la hartă și la telefon | |
| Somn pe rând | 03:30–06:30 | | | |
| **9. Predarea finală** | dum. 06:30–09:30 | amândoi | Pitch repetat de 3 ori, video de rezervă, README, ultimul deploy, link-urile de predare | Totul e trimis până la 09:30 (termenul e la 10:00) |

**Predarea anticipată, între 20:00 și 22:00.** Până atunci trebuie să meargă bucla principală, pe un link public: heatmap-ul, vârful de la 23:00, quest-ul ales de Claude, mutarea oamenilor și punctele în telefon. Ținta e 20:30, ca să rămână rezervă până la 22:00. Restul Fan Pass-ului și coada virtuală la autobuz vin după.

Dacă faza 3 întârzie, faza 4 se reduce la cardul quest-ului și puncte, fără indiciu, ca predarea anticipată să nu se mute. Dacă la 22:00 suntem în urmă, faza 7 se reduce la cardul de autobuz cu date fixe, iar plecarea rămâne o replică în pitch.

**Ce face Sebi în paralel:** componenta de indiciu de la destinație, gata la 19:00 pentru faza 4, apoi cardul cu jocul de indicii din Fan Pass. Ecranele lui intră în `/app`, în același repository: indiciul se deschide din cardul quest-ului de pe hartă, iar jocul de indicii e o secțiune din pagina Fan Pass. Ne sincronizăm la finalul fazelor 0, 3 și 6.

**În timpul construcției trece o echipă care alege până la 11 finaliști.** De aceea heatmap-ul trebuie să se miște pe hartă pe la 14:30, chiar dacă reglarea scenariului mai durează până la 15:30.

## Rezervele

| Dacă | Atunci |
|---|---|
| Claude răspunde greu sau deloc | Quest-ul pornește cu textul-șablon |
| Pică internetul în sală | Rulăm local (`pnpm build`, apoi `pnpm start`) și avem video de rezervă |
| Laptopul nu ține animația | Scădem numărul de oameni simulați |

## De lămurit azi

- **Cu Sebi:** ce preia în timpul eliberat de harta 3D și cum își mută pagina în `/app`.
- **Predarea anticipată:** ce trebuie predat exact (link, repository, descriere, video) și ora limită.
- **Cheia pentru Claude:** `ant` nu e instalat pe laptop, deci punem `ANTHROPIC_API_KEY` în `.env.local` (care nu intră în git) și în setările proiectului de pe Vercel.

## Surse

- [Pagina hackathonului](https://hackstage.ai/)
- [Aplicația NIBIRU: program, hartă interactivă, notificări](https://zilesinopti.ro/?p=868563)
- [Aplicația Beach, Please!](https://apps.apple.com/app/id6517347898)
- [Festipay gestionează plățile cashless la NIBIRU](https://zilesinopti.ro/2026/08/10/nibiru-depaseste-pragul-1000000-vizite/)
- [Crowd Connected: heatmap din aplicația festivalului și mutarea mulțimii prin notificări](https://news.pollstar.com/?p=256835)
- [Coachella Quests: quest-uri care trimit oamenii spre activări, sponsori și scene](https://eventmarketer.com/article/coachella-quests-gamified-scavenger-hunts)