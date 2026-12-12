# PLAN-SEBI.md — planul de implementare al lui Sebi (HACKSTAGE 2026, NIBIRU)

**Planul principal e `docs/PLAN.md` (comun, se schimbă doar prin PR) și are prioritate.** Detaliile lui Marian: `docs/PLAN-MARIAN.md` (branch-ul lui). Fișierul ăsta descrie doar partea lui Sebi din el, cu detaliile de implementare. Rolurile și workflow-ul Claude/Gemini sunt în CLAUDE.md și GEMINI.md.

## Firul proiectului (din planul echipei)
Festivalul vede unde e lumea (plăți, declarații, cozi) și o trimite, prin quest-uri în Fan Pass, acolo unde **și când** e nevoie de ea. Marian face simulatorul, harta 2D cu heatmap-ul, motorul de quest-uri cu Claude, panoul organizatorului, Fan Pass-ul minimal și **coada virtuală la autobuz** (la 03:00 lumea pleacă; fanul stă la coadă virtual, rămâne în festival și primește mesaj când să pornească spre stație).

## Ce face Sebi
| # | Livrabil | Prioritate | Când e gata |
|---|---|---|---|
| 0 | **Harta oficială și pinii** (făcut: editorul `/dev/map-editor`, T-002): pozițiile zonelor în `src/data/map-pins.json`, imaginea și decupajul în `src/data/map.ts`, folosite și de harta 2D a lui Marian | P0 | Pinii exportați și dați lui Marian pentru `zones.ts` |
| 1 | **Găsește-ți prietenul** pe telefonul fanului: harta oficială cu „Tu ești aici” și prietenii simulați, distanța până la prietenul ales (metri, minute), indicatorul cald/rece. Drumul spre punctele de interes există deja pe harta 3D a site-ului NIBIRU; componenta (`RouteMap`) rămâne generică și poate arăta și ținta quest-ului | P0 | `/dev/friends` merge pe iPhone; apoi intră în Fan Pass (faza 4, 19:30–21:30, cu Marian) |
| 2 | **Indiciul de la destinație** (`DestinationClue`): fanul ajuns la țintă rezolvă indiciul de pe ecranul scenei/standului și primește punctele | P0 | Quest-ul se închide cu indiciul rezolvat și punctele intră în sold (faza 4) |
| 3 | **Punct de întâlnire** pe `/map`: pin pe hartă cu ora („ne vedem aici la 22:00”), prieteni invitați, răspunsuri simulate cu notificare, drumul pe alei până la pin; prietenii care confirmă merg spre pin | P0 | Fluxul merge cap-coadă pe iPhone (T-011, T-012) |
| — | **Ghicește artistul** (`ArtistGuessCard`): **amânat, de discutat** (indicii-imagine lansate la oră fixă, o singură ghicire pe indiciu, puncte după cât de repede ghicești) | — | — |
| 4 | **Harta 3D**: zonele, heatmap-ul lui Marian ca textură, quest-urile ca arce; buton 2D/3D | P1 | Același scenariu se vede pe 3D (faza 6, 23:30–01:30) |
| 5 | Ajutor la **scenariul demo** (faza 7, 01:30–03:30) | — | Scenariul rulează de 3 ori la rând |

Până la faza 6, Sebi lucrează în paralel: pinii, harta fanului (`/map`: prieteni, punct de întâlnire), `DestinationClue`, apoi scena 3D. Sincronizare cu Marian la finalul fazelor 0, 3 și 6.

**Pentru coada la autobuz (Marian), din partea noastră:** pinul `statie-autobuz` (stația e în afara decupajului, se pune la marginea din stânga, lângă Intrare nord) și `walkMinutes(a, b)` / `distanceM(a, b)` din `src/data/map.ts`, pentru mesajul „pornește spre stație”. Scara (`MAP_WIDTH_M = 700`) e estimată; de calibrat. Numele porților („poarta B” în planul lui Marian) se aliniază cu pinii `intrare-nord` / `intrare-sud`.

**Atenție la suprapunere:** harta 2D a organizatorului (cu heatmap-ul) e a lui Marian (`src/components/map2d/`). Noi îi dăm baza (`MapBase` din `src/components/map/`, `map.ts`, pinii), nu o facem a doua oară.

**Scos din scope** față de planul de dimineață: misiuni QR, treasure hunt, battle pass și shop (nivelul, punctele și reducerile sunt în Fan Pass-ul minimal al lui Marian, cu date fixe), squad-uri. Rămân idei; se fac doar după faza 6 și doar cu acordul lui Marian.

## Contractul cu Marian (din `docs/PLAN.md`)
```ts
type ZoneKind = "stage" | "bar" | "food" | "sponsor" | "experience" | "entrance";
interface Zone {
  id: string; name: string; kind: ZoneKind;
  x: number; y: number;       // 0–100 (%) pe harta 2D; Sebi le transformă în coordonate 3D
  capacity: number;
  pos?: { id: string; name: string; tills: number }[];
}
```
- `src/data/zones.ts` (Marian): zonele, casele de marcat, programul scenelor. **Singurul fișier comun; se schimbă doar prin pull request.**
- `src/store/festival.ts` (Marian, Zustand): pentru fiecare zonă `people`, `load` (0–1), `waitMin` și quest-urile active; rezumat actualizat de 2 ori pe secundă.
- `heatColor(load)`: aceleași culori pe 2D și 3D.
- Canvas-ul heatmap-ului (`simpleheat`): Sebi îl folosește ca textură.
- `addPoints(source, amount, label)`: **singura cale prin care se dau puncte** în Fan Pass.
- Desenul la fiecare cadru citește direct din simulator, nu din React state.

Până există `zones.ts` și store-ul (faza 0, Marian, ~12:00), Sebi lucrează pe o copie locală cu aceeași formă, **doar în folderele lui** (`src/components/map3d/dev-fixtures.ts`), ștearsă la integrare.

## 1. Harta (întâi 2D, 3D doar dacă rămâne timp)
- **Actualizare 12 dec:** lucrăm întâi în 2D, pe harta oficială NIBIRU 2026 (`public/map/nibiru-2026.webp`, decupaj în `src/data/map.ts`, comun cu Marian). Pinii (24, `src/data/map-catalog.ts`) îi pune Sebi manual în editorul `/dev/map-editor` și se exportă în `src/data/map-pins.json`. Heatmap-ul e al lui Marian; noi doar îl suprapunem. Folderul nostru: `src/components/map/`. Ce urmează mai jos despre 3D rămâne pentru final.
- **Librărie: react-three-fiber 9 + `@react-three/drei`** (decis de arhitect, 12 dec). Motive: zonele sunt în procente (x, y), nu pe coordonate geografice; heatmap-ul e un canvas care devine direct `THREE.CanvasTexture` pe sol; merge fără internet (fără tile-uri), deci rezerva „pică internetul” e acoperită. MapLibre iese din plan.
- Coordonate: `x, y` (0–100) → `X = x − 50`, `Z = y − 50` (lumea are 100 × 100 unități), în `coords.ts`.
- Scena: sol plan cu textura heatmap-ului (actualizată în `useFrame`, `texture.needsUpdate = true`, cel mult de 10 ori pe secundă); fiecare zonă e un volum simplu după `kind` (scene mai înalte, baruri/food joase, sponsori ca stand), colorat cu `heatColor(load)`; etichete cu numele zonei (drei `Text` sau `Html`). Fără modele 3D importate, fără mărci.
- Cameră: unghi ~55°, `OrbitControls` cu limite (fără sub sol, zoom limitat), poziție de start fixă pentru demo.
- Quest-uri active: arc (linie curbă) de la zona sursă la zona țintă, cu un marcaj care se mișcă pe arc.
- Tap pe o zonă → panou cu numele, aglomerarea (%) și timpul de așteptare.
- Performanță: React re-randează doar la rezumatul de 2 Hz; animația și textura în `useFrame`.
- Componente: `FestivalMap3D` (client, încărcat cu `dynamic(..., { ssr: false })`), `Ground`, `ZoneMesh`, `QuestArc`, `ZonePanel`, `coords.ts`. Butonul 2D/3D îl pune Marian pe pagina organizatorului.

## 2. Indiciul de la destinație
- Fanul acceptă quest-ul (Marian), ajunge la țintă; pe ecranul scenei/standului apare un cod sau o întrebare; în telefon, `DestinationClue` cere răspunsul.
- Date: `src/data/clues.ts`: pentru fiecare zonă țintă `{ zoneId, prompt, answers: string[], screenText }`. Răspunsul se compară normalizat (litere mici, fără diacritice, fără spații la capete).
- Corect → `addPoints("quest", points, label)` cu punctele din quest (calculate de Marian), apoi starea „Ajuns”. Greșit → mesaj de eroare scurt, se poate încerca din nou.
- `StageScreen`: componentă care afișează `screenText` pentru o zonă (folosită în demo pe ecranul organizatorului sau ca etichetă pe harta 3D).

## 3. Ghicește artistul (card în Fan Pass)
- Un puzzle cu 3 indicii-imagine **placeholder** (fără poze de pe Instagram), fiecare cu `releaseAt`. Datele în `src/data/artist-guess.ts`.
- Un singur răspuns pe indiciu („o viață”), nu se mai modifică. Propunere de puncte, **de confirmat cu Sebastian**: 300 la indiciul 1, 200 la 2, 100 la 3; după un răspuns greșit poți ghici din nou doar la indiciul următor.
- Starea ghicirilor: store Zustand mic, al nostru, `src/store/artist-guess.ts`, cu `persist` în localStorage. Punctele doar prin `addPoints("puzzle", ...)`.
- Pentru demo: un buton de organizator „Lansează indiciul următor”, ca să arătăm live o lansare.

## Stack și reguli (din planul echipei)
- O singură aplicație Next.js 16.4.6 + React 19.3 + Tailwind 4.3 + shadcn/ui + Zustand 5 + `motion` + `lucide-react`, cu **pnpm**. Fără bază de date. Singura rută de server e `/api/quest` (Marian, Claude).
- Plus, pentru Sebi: `three`, `@react-three/fiber` 9, `@react-three/drei`.
- Folderele lui Sebi: `src/components/map3d/`, `src/components/clues/`, `src/data/clues.ts`, `src/data/artist-guess.ts`, `src/store/artist-guess.ts`. Restul e al lui Marian; se atinge doar cu acordul lui.
- Fiecare fază se termină cu commit și pull request în `develop`.
- Doar date fictive. Fără logo-uri, muzică, imagini sau mărci terțe fără permisiune.

## Design
Designul NIBIRU luat din `eps` (`C:\Hackathon\eps-main`; temă, componente UI, poze, inventar în `.ai/DECISIONS.md`) e pe branch-ul `sebi`. Se propune lui Marian ca bază pentru scheletul lui (faza 0), ca aplicația să arate unitar.

## De lămurit cu Marian
- Scheletul: al lui (faza 0) sau pornește de la designul de pe `sebi` (`globals.css`, `components/ui/*`, pozele). Altfel, la merge se ciocnesc `layout.tsx` și `page.tsx`.
- Confirmă react-three-fiber pentru 3D și că preia `zones.ts` așa cum e în contract.
