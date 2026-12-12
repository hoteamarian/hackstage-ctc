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

**Festivalul vede unde e lumea și o trimite, prin Fan Pass, acolo unde e nevoie de ea.**

1. **Vedem:** heatmap-ul din plăți și din declarațiile echipelor, plus timpul de așteptare la baruri.
2. **Decidem:** AI-ul alege din ce zonă mută oameni și spre ce zonă.
3. **Trimitem:** quest-ul ajunge la fani în Fan Pass.
4. **Răsplătim:** la destinație, fanul rezolvă un indiciu și primește puncte.
5. **Măsurăm:** harta se echilibrează, iar sponsorul vede câți oameni i-a adus fiecare quest.

Fan Pass-ul e locul în care se adună tot: nivelul, punctele, puzzle-urile, reducerile și trofeele. De asta are sens ca fanul să-l deschidă și să răspundă la quest-uri.

## Ce arătăm juriului

NIBIRU poate aduce public acolo unde lipsește: nicio scenă nu mai cântă pentru un câmp gol, iar fiecare sponsor vede, din plăți, câți oameni i-a adus fiecare quest. Din plățile cashless vedem unde e lumea. Când o zonă se umple, AI-ul trimite o parte din oameni, prin quest-uri cu puncte în Fan Pass, spre scena sau sponsorul care au nevoie de ei. Fanul câștigă puncte și stă mai puțin la coadă.

**Pentru întrebările juriului:**
- **„La scene nu există POS. De unde știți câți oameni sunt?”** Din declarațiile echipei de la scenă și din scanările quest-urilor. Pe viitor, se pot adăuga camere sau senzori la intrări.
- **„Chiar se mută oamenii pentru puncte?”** Nu îi mutăm pe cei de la headliner, ci pe cei care stau la coadă sau se plimbă. Quest-ul se oprește înainte ca zona țintă să se umple.
- **„Cine plătește?”** Traficul adus la sponsori devine ceva ce NIBIRU poate vinde, măsurat prin plăți.

## Ce construim complet, ce arătăm doar ca demo

| Nivel | Ce intră |
|---|---|
| **Complet**, funcționează live | Zonele și simulatorul, heatmap-ul, timpii de așteptare, motorul de quest-uri cu Claude, cardul de quest din telefon, punctele, panoul organizatorului cu efectul fiecărui quest |
| **Minimal**, date fixe, fără logică completă | Restul Fan Pass-ului: nivelul și beneficiile lui, trofeele, reducerile din universul NIBIRU, jocul de indicii din pre-sezon, istoricul punctelor |
| **Opțional**, doar dacă rămâne timp | Festival Wrap: întâi un card de share cu seara fanului, apoi, poate, un video |

## Cine ce face

| Marian | Sebi |
|---|---|
| Schelet, `zones.ts`, store-ul comun | Harta 3D |
| Simulatorul și estimarea din plăți | Indiciul de la destinația quest-ului |
| Heatmap-ul 2D și timpii de așteptare | Cardul cu jocul de indicii din Fan Pass |
| Motorul de quest-uri și ruta către Claude | |
| Fan Pass-ul minimal | |
| Festival Wrap, opțional | |

## Arhitectura

- **O singură aplicație Next.js**, fără bază de date: Next.js 16.4.6, React 19.3, Tailwind 4.3, shadcn/ui, Zustand 5, `motion`, `lucide-react`, cu pnpm. Folosim versiuni apărute de cel puțin două săptămâni, ca să nu pierdem timp cu bug-uri din versiunile noi.
- **Simulatorul e TypeScript simplu, fără React.** Rulează în browser, cu un seed fix (un generator de 10 rânduri, fără bibliotecă), și cu un pas de timp fix, ca scenariul să iasă identic de fiecare dată. La fiecare secundă reală trece un minut de festival.
- **Store-ul (Zustand) primește un rezumat de două ori pe secundă:** aglomerarea zonelor, cozile, quest-urile. Desenul hărții citește direct din simulator, la fiecare cadru, ca React să nu se redeseneze de 60 de ori pe secundă.
- **Heatmap-ul e un canvas** desenat cu `simpleheat` (2 KB, autorul Leaflet) din pozițiile oamenilor simulați. Sebi pune **același canvas ca textură pe solul hărții 3D**, deci heatmap-ul e unul singur, pe ambele hărți.
- **O singură rută pe server, `/api/quest`**, apelează Claude, ca cheia să nu ajungă în browser. Ruta nu păstrează nimic între apeluri.
- **Ecranul organizatorului și telefonul fanului** stau pe aceeași pagină, cu telefonul desenat în dreapta. Opțional, `/fan` se deschide în alt tab și primește aceleași date prin `BroadcastChannel`.

```
src/data/zones.ts            zonele, casele de marcat, programul scenelor (contractul cu Sebi)
src/sim/                     simulatorul și estimarea din plăți, fără React
src/store/festival.ts        starea comună (Zustand)
src/quests/planner.ts        alege mutările posibile, în cod
src/app/api/quest/route.ts   Claude alege una și scrie quest-ul
src/components/map2d/        harta 2D și heatmap-ul (Marian)
src/components/map3d/        harta 3D (Sebi)
src/app/page.tsx             ecranul organizatorului, cu telefonul alături
src/app/fan-pass/            Fan Pass
```

Fiecare lucrează în folderele lui. Singurul fișier comun e `zones.ts`, care se schimbă doar prin pull request.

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

**Zonele demo** (în jur de 12, după harta oficială): NIBIRU Arena, NIBIRU Central Stage, Berăria, The Fool (stand-up), Food Corner, Promenada și Fashion Street, Parcul de distracții, Muzeul Planetelor, trei standuri de sponsori, intrarea.

## Simulatorul

- **Oamenii.** 2.000 de oameni simulați, fiecare valorând 10, deci în jur de 20.000 de vizitatori. Fiecare e într-una din patru stări: stă într-o zonă, merge spre alta, stă la coadă sau e servit. Într-o zonă, oamenii se împrăștie în jurul centrului, ca heatmap-ul să arate natural.
- **Pas de timp fix.** Simulatorul avansează mereu cu câte 5 secunde de festival, oricât de repede desenează laptopul; desenul doar umple mișcarea dintre pași. Același seed dă același rezultat pe orice laptop.
- **Ce îi mișcă.** Fiecare zonă are o atracție care se schimbă după program (cine cântă și când). Din câteva în câteva minute, fiecare om alege unde merge, după atracție și distanță. Unii se fac flămânzi sau însetați și se duc la un bar.
- **Nu știu ce se întâmplă în alte zone.** Oamenii aleg fără să vadă unde e aglomerat; văd doar coada din fața lor. Exact golul ăsta îl umple Fan Pass-ul.
- **Nu oricine poate fi mutat.** Cine se uită la un concert rămâne pe loc. Quest-ul îi atinge doar pe cei care stau la coadă sau se plimbă.
- **Plățile.** Fiecare casă de marcat servește în jur de 1,5 plăți pe minut. Fiecare plată devine un eveniment cu zona, casa și suma, exact ca de la un POS real.
- **Renunțarea la coadă.** Fiecare om are o răbdare. Dacă așteptarea trece de ea, pleacă fără să cumpere, iar simulatorul numără aceste vânzări pierdute.
- **Scenariul.** La 22:00 cântă headlinerul la Arena. La 23:00 concertul se termină și mii de oameni pleacă spre mâncare și baruri, în timp ce la Central Stage începe un artist nou, aproape fără public.

**Cifrele țintă, verificate de un test.** Un test (Vitest) rulează scenariul fără ecran și verifică:
- la 23:05, coada de la Food Corner a urcat de la aproximativ 4 la aproximativ 20 de minute, iar Central Stage e sub 15% plină;
- la 15 minute după quest, coada de la Food Corner e sub 8 minute, iar Central Stage trece de 40%;
- vânzările pierdute din cauza cozilor scad după quest.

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

## Fan Pass, în Wallet

**Partea care funcționează:** cardul quest-ului activ, cu drumul până la destinație, indiciul de rezolvat, punctele care intră în sold și bara de nivel care crește.

**Partea minimală, cu date fixe:**
- **Nivelul**, cu beneficiile lui. XP-ul vine din vizite (scanarea la intrare), ca la Booking Genius, unde contează numărul de sejururi, nu suma.
- **Punctele**, cu istoricul și lucrurile pe care le poți lua cu ele (o băutură, merch, o experiență).
- **Trofeele**, adică edițiile la care ai fost.
- **Reducerile** din universul NIBIRU.
- **Jocul de indicii din pre-sezon**, ca un card: un puzzle cu indicii pentru anunțul unui artist.
## Festival Wrap, opțional

- **Nivelul 1, un card de share** cu seara fanului („3 scene, 2 quest-uri, 450 de puncte”), generat ca imagine cu `next/og`. Durează cam o oră.
- **Nivelul 2, un video** montat în browser cu `@remotion/player`, din 2–3 clipuri încărcate de fan și câteva clipuri oficiale ale festivalului. Îl facem doar dacă toate fazele de mai jos sunt gata.

## Fazele de implementare

Fiecare fază se termină cu ceva ce se poate arăta. La finalul ei, facem commit și pull request în `develop`. Dacă rămânem fără timp, demo-ul folosește ultima fază terminată.

| Faza | Interval | Cine | Ce facem | Gata când |
|---|---|---|---|---|
| **0. Schelet și contract** | sâm. 11:15–12:00 | Marian | Aplicația Next.js, shadcn/ui, Zustand, `zones.ts` cu zonele, store-ul cu date fixe, `heatColor`, pagina organizatorului cu loc pentru hartă și telefon | Sebi poate citi zonele și aglomerarea din store |
| **1. Simulator și heatmap 2D** | 12:00–14:30 | Marian | Simulatorul, harta 2D cu zonele, heatmap-ul, timpii de așteptare, controalele de timp, butonul „Se termină concertul de la Arena” | Testul scenariului trece pentru vârf: la apăsarea butonului, Food Corner se înroșește și cozile cresc, la fel de fiecare dată |
| **2. Estimarea din semnale** | 14:30–15:30 | Marian | Calculul din plăți, ecranul barmanului pentru declarația cozii, declarațiile de la scene | Ce apare pe hartă vine din plăți și declarații, nu direct din simulator |
| **3. Motorul de quest-uri** | 15:30–19:00 | Marian | Planificatorul, ruta către Claude, textul-șablon, reacția oamenilor, oprirea automată, panoul organizatorului | Scenariul merge cap-coadă (vârf, quest, mutare, echilibrare), și cu Claude, și fără internet, iar testul trece și pentru cifrele de după quest |
| **4. Fan Pass minimal** | 19:00–22:00 | Marian, Sebi | Cardul quest-ului, indiciul, punctele, nivelul; restul Fan Pass-ului cu date fixe | În telefon se vede quest-ul de la primire până la puncte, iar restul Fan Pass-ului arată complet |
| **5. Harta 3D** | 22:00–00:00 | Sebi, Marian | Harta lui Sebi citește zonele și primește heatmap-ul ca textură; un buton trece între 2D și 3D | Același scenariu merge pe harta 3D |
| **6. Scenariul demo** | 00:00–02:30 | amândoi | Scenariul pornit dintr-un buton, resetarea, verificarea pe ecran de telefon, viteza, textele, deploy pe Vercel | Scenariul rulează de 3 ori la rând fără intervenție |
| Somn pe rând | 02:30–06:30 | | | |
| **7. Festival Wrap**, opțional | dum. 06:30–07:30 | Marian | Cardul de share; video doar dacă rămâne timp | Fanul vede și descarcă rezumatul serii |
| **8. Predarea** | 07:30–09:30 | amândoi | Pitch repetat de 3 ori, video de rezervă, README, ultimul deploy, link-urile de predare | Totul e trimis până la 09:30 (termenul e la 10:00) |

**Ce face Sebi în paralel, până la faza 5:** scena 3D, zonele din `zones.ts` puse pe hartă, camera, componenta de indiciu de la destinație și cardul cu jocul de indicii din Fan Pass. Ne sincronizăm la finalul fazelor 0, 3 și 5.

**În timpul construcției trece o echipă care alege până la 11 finaliști.** De aceea faza 1 trebuie să fie gata pe la ora 14:00.

## Rezervele

| Dacă | Atunci |
|---|---|
| Claude răspunde greu sau deloc | Quest-ul pornește cu textul-șablon |
| Harta 3D nu e gata sau merge greu | Demo-ul rulează pe harta 2D |
| Pică internetul în sală | Rulăm local (`pnpm build`, apoi `pnpm start`) și avem video de rezervă |
| Laptopul nu ține animația | Scădem numărul de oameni simulați |

## De lămurit azi

- **Cu Sebi:** dacă face harta în react-three-fiber (9.8) sau direct în Three.js și dacă preia `zones.ts` așa cum e.
- **Cheia pentru Claude:** `ant` nu e instalat pe laptop, deci punem `ANTHROPIC_API_KEY` în `.env.local` (care nu intră în git) și în setările proiectului de pe Vercel.

## Surse

- [Pagina hackathonului](https://hackstage.ai/)
- [Festipay gestionează plățile cashless la NIBIRU](https://zilesinopti.ro/2026/08/10/nibiru-depaseste-pragul-1000000-vizite/)
- [Crowd Connected: heatmap din aplicația festivalului și mutarea mulțimii prin notificări](https://news.pollstar.com/?p=256835)
- [Coachella Quests: quest-uri care trimit oamenii spre activări, sponsori și scene](https://eventmarketer.com/article/coachella-quests-gamified-scavenger-hunts)