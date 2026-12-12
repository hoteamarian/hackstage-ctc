# T-008: Drumul pe alei cu A*
Prioritate: P0
Scop: pe `/dev/route` și pe `/dev/friends`, linia punctată urmează aleile albe (graful desenat de Sebi în `src/data/map-paths.json`), nu mai taie prin clădiri. Metrii, minutele și indicatorul cald/rece se calculează pe drumul real. Prietenii și punctul „Tu” merg pe alei.

Graful: 179 de noduri, 204 muchii, o singură bucată (verificat). Coordonatele sunt în procente, deci toate distanțele se calculează în metri cu `distanceM` (axele au scări diferite).

Fișiere permise:
- nou: `src/components/map/pathfinding.ts`
- modificare: `src/components/map/RouteMap.tsx`, `src/components/map/friends.ts`, `src/components/map/use-chase-walk.ts`, `src/components/map/use-simulated-walk.ts`
- `AI_USAGE.md`, `.ai/reports/T-008-astar-on-paths.md`

Nu atinge: `src/data/*` (nici `walkMinutes` din `map.ts`, îl folosește Marian), `paths.ts`, editorul, alte fișiere. Fără librării noi, fără hex.

## Specificație

### 1. `pathfinding.ts`
```ts
import type { MapPoint } from "./use-simulated-walk";
export interface RoutePath { points: MapPoint[]; lengthM: number; onGraph: boolean }
export function findPath(from: MapPoint, to: MapPoint): RoutePath;
export function pathWalkMinutes(lengthM: number): number;          // Math.max(1, Math.ceil(lengthM / 72)): 1,2 m/s, drumul e deja pe alei, fără factorul 1,3
export function pointAlong(path: RoutePath, distM: number): MapPoint; // punctul aflat la distM metri de la început (0 → primul, ≥ lengthM → ultimul)
```
- **Graful** se construiește o singură dată (leneș, la primul apel) din `getPathGraph()`: noduri, listă de vecini cu costul `distanceM`, lista segmentelor.
- **Agățarea de alee** (`snap(p)`): segmentul cel mai apropiat de `p` (proiecție în metri, ca `distancePointToSegmentM` din `paths.ts`), cu punctul proiectat `q` și capetele `a`, `b`.
- **Cazuri directe** (`onGraph: false`, `points: [from, to]`, `lengthM = distanceM(from, to)`): graful e gol; sau `distanceM(from, to) ≤ 25`; sau A* nu găsește drum.
- **Același segment:** dacă `from` și `to` se agață de aceeași muchie → `[from, qFrom, qTo, to]`.
- **A*:** noduri virtuale `S` (în `qFrom`, legat de `a` și `b` ale muchiei lui, cu costurile în metri) și `G` (în `qTo`, la fel). Euristica: `distanceM(nod, qTo)`. Coadă de priorități: un min-heap simplu sau, fiindcă sunt sub 250 de noduri, alegerea minimului dintr-un array. Rezultat: `[from, qFrom, …noduri…, qTo, to]`, fără puncte consecutive mai apropiate de 0,5 m. `lengthM` = suma segmentelor, inclusiv `from → qFrom` și `qTo → to`.
- Un apel trebuie să ia sub 1 ms (se apelează de până la 10 ori pe secundă).

### 2. `RouteMap.tsx`
- `path = useMemo(() => findPath(from, target), …)` când există țintă.
- În loc de `<line>`: `<polyline points="x1,y1 x2,y2 …">`, același stil (`var(--primary)`, 3 px, `6 6`, `round`, `vectorEffect="non-scaling-stroke"`), plus `strokeLinejoin="round"`, `fill="none"`.
- Distanța din card, minutele (`pathWalkMinutes`), `HotColdMeter` și pragul „Ai ajuns” (< 15 m) folosesc `path.lengthM`.
- `zoomAnchor` reține punctele drumului (`path.points`) în locul lui `{ from, to }`, iar `fitView` le încadrează pe toate (drumul poate ocoli în afara dreptunghiului dintre capete).
- **„Centrează” apare și fără gest** atunci când „Tu” sau ținta iese din zona vizibilă: fracția pe ecran `fx = (view.left + view.scale · x) / 100`, `fy = (view.top + view.scale · (Av / MAP_ASPECT) · y) / 100`. Punctul e vizibil dacă `0,03 ≤ fx ≤ 0,97` și `0,03 ≤ fy ≤ (H − rezerva cardului) / H`.

### 3. `friends.ts`
- Între două opriri, prietenul merge pe `findPath(oprire, următoarea)`. Durata = `lengthM / DEMO_SPEED_MPS`, iar poziția = `pointAlong(drum, metri parcurși)`.
- Drumurile dintre opriri se calculează o singură dată pe prieten (cache la nivel de modul, după `friend.id`), pentru că opririle și decalajele sunt fixe.

### 4. `use-chase-walk.ts`
La fiecare tick (100 ms): `drum = findPath(pos, ținta curentă)`, apoi `pos = pointAlong(drum, pasul în metri)`. Oprirea sub 10 m se face pe `drum.lengthM`.

### 5. `use-simulated-walk.ts` (`/dev/route`)
La `begin`, se calculează o dată `findPath(start, target)`. În cele 10 s, poziția = `pointAlong(drum, progres · lengthM)` (în loc de interpolarea în linie dreaptă).

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] `/dev/route`, Intrare nord → Central Stage: linia urmează aleile (are coturi), nu taie prin clădiri; metrii sunt mai mulți decât în linie dreaptă; „Pornește” merge pe linie.
- [ ] Intrare nord → Stație autobuz: drumul trece prin parcare, pe drumul desenat.
- [ ] Intrare nord → Arena (pinul e la 86 m de cea mai apropiată alee): drumul merge pe alei, iar ultima bucată e o linie dreaptă până la pin.
- [ ] Tot drumul încape în cadru la încărcare, deasupra cardului.
- [ ] `/dev/friends`: prietenii merg pe alei între opriri; „Mergi spre Andrei” urmează aleile și se oprește lângă el; când el iese din cadru, apare „Centrează”.
- [ ] Două puncte la mai puțin de 25 m: linie dreaptă, fără ocol.
- [ ] Fișiere atinse doar din lista permisă.
