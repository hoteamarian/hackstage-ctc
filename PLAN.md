# PLAN.md — partea lui Sebi (HACKSTAGE 2026, NIBIRU)

**Planul echipei e `docs/PLAN.md` (Marian) și are prioritate.** Fișierul ăsta descrie doar partea lui Sebi din el, cu detaliile de implementare. Rolurile și workflow-ul Claude/Gemini sunt în CLAUDE.md și GEMINI.md.

## Firul proiectului (din planul echipei)
Festivalul vede unde e lumea (plăți, declarații, cozi) și o trimite, prin quest-uri în Fan Pass, acolo unde e nevoie de ea. Marian face simulatorul, heatmap-ul 2D, motorul de quest-uri cu Claude, panoul organizatorului și Fan Pass-ul minimal.

## Ce face Sebi
| # | Livrabil | Prioritate | Când e gata |
|---|---|---|---|
| 1 | **Harta 3D** (`src/components/map3d/`): zonele din `zones.ts`, aglomerarea din store, heatmap-ul lui Marian ca textură pe sol, quest-urile active ca arce între zone | P0 | Același scenariu (vârf → quest → echilibrare) se vede pe 3D (faza 5, 22:00–00:00) |
| 2 | **Indiciul de la destinație** (`DestinationClue`): fanul ajuns la țintă rezolvă indiciul de pe ecranul scenei/standului și primește punctele | P0 | În telefon, quest-ul se închide cu indiciul rezolvat și punctele intră în sold (faza 4) |
| 3 | **Ghicește artistul** (`ArtistGuessCard`): jocul de indicii din pre-sezon, ca un card în Fan Pass | P1 | Cardul arată indiciile lansate, primește o ghicire pe indiciu și dă puncte (faza 4) |
| 4 | Ajutor la **Fan Pass minimal** și la **scenariul demo** (fazele 4 și 6), cum se înțeleg cu Marian | — | — |

Până la faza 5, Sebi lucrează în paralel: scena 3D, zonele puse pe hartă, camera, `DestinationClue`, `ArtistGuessCard`. Sincronizare cu Marian la finalul fazelor 0, 3 și 5.

**Scos din scope** față de planul de dimineață: misiuni QR, treasure hunt, battle pass și shop (nivelul, punctele și reducerile sunt în Fan Pass-ul minimal al lui Marian, cu date fixe), punct de întâlnire, squad-uri. Rămân idei; se fac doar după faza 6 și doar cu acordul lui Marian.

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
