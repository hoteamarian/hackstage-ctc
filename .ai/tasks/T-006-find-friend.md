# T-006: Găsește-ți prietenul (distanța până la un prieten, pe harta 2D)
Prioritate: P0
Scop: fanul alege un prieten (simulat) și vede pe harta oficială unde e, cât de departe e (metri, minute pe jos) și indicatorul cald/rece. Prietenii se mișcă singuri prin festival, deci distanța se schimbă în timp real. Drumul spre punctele de interes există deja pe harta 3D a site-ului NIBIRU; diferența noastră e distanța **între prieteni**.

Se construiește peste T-005-fix (harta pe tot ecranul, cardul de jos). `RouteMap` devine generic: ținta e un punct oarecare (prieten sau locație), nu doar un id din catalog.

Fișiere permise:
- noi: `src/components/map/friends.ts`, `src/components/map/use-friends.ts`, `src/components/map/use-chase-walk.ts`, `src/components/map/FriendMarker.tsx`, `src/app/dev/friends/page.tsx`
- modificare: `src/components/map/RouteMap.tsx`, `src/components/map/locations.ts` (doar `nearestLocation`), `src/app/dev/route/page.tsx` (doar adaptarea la noua prop `target`, comportament identic)
- `AI_USAGE.md`, `.ai/reports/T-006-find-friend.md`

Nu atinge: `src/data/*`, `fit-view.ts`, `use-map-gestures.ts`, `PhoneFrame.tsx`, alte fișiere. Fără librării noi, fără hex, fără `Math.random` (demo-ul trebuie să arate la fel de fiecare dată).

## Specificație

### 1. `friends.ts`: prietenii simulați (date fictive)
```ts
export type FriendTone = "blue" | "gold" | "primary" | "neutral";
export interface FriendStop { zoneId: string; stayS: number }   // id din map-catalog, secunde petrecute acolo
export interface Friend { id: string; name: string; initials: string; tone: FriendTone; sharing: boolean; itinerary: FriendStop[] }
export const FRIENDS: Friend[];
export const DEMO_SPEED_MPS = 10;   // viteza de mers în demo (accelerată), metri pe secundă
export interface FriendPosition { x: number; y: number; walking: boolean; atId: string | null; nextId: string | null }
export function friendPosition(friend: Friend, elapsedMs: number): FriendPosition | null;
```
- 4 prieteni, doar prenume fictive:
  - Andrei (AN, blue): `central-stage` 40 s → `bar-2` 30 s → `food-corner` 30 s
  - Ioana (IO, gold): `arena` 40 s → `bar-1` 25 s → `sponsor-1` 25 s
  - Vlad (VL, primary): `parc-distractii` 30 s → `roata` 30 s → `muzeul-planetelor` 30 s → `beraria` 30 s
  - Maria (MA, neutral): `sharing: false` (nu-și arată locația), itinerariul `hype-play` 60 s
- `friendPosition`: ciclu determinist. Stă `stayS` la oprire, apoi merge în linie dreaptă la următoarea cu `DEMO_SPEED_MPS` (durata = `distanceM / DEMO_SPEED_MPS`), iar după ultima se întoarce la prima. Timpul se ia modulo durata ciclului. Opririle cu id fără pin (`getLocation` = null) se sar; dacă nu rămâne nicio oprire → `null`.
- Fiecare prieten are un mic decalaj fix față de pin (±1,2 %, calculat din indexul lui în listă), ca să nu se suprapună cu pinul sau cu alt prieten.

### 2. `use-friends.ts`
`useFriends({ paused }: { paused: boolean })` → `{ positions: Record<string, FriendPosition | null>, elapsedMs }`. Timpul scurs avansează doar cât nu e pe pauză; starea se actualizează de **2 ori pe secundă** (`setInterval` 500 ms, curățat la unmount). La `elapsedMs = 0` fiecare prieten e la prima oprire.

### 3. `use-chase-walk.ts`: „Tu” mergi spre o țintă care se mișcă
`useChaseWalk(start: MapPoint, target: MapPoint | null)` → `{ pos, walking, begin, stop, reset }`.
- La fiecare 100 ms, `pos` se mută spre ținta **curentă** (citită dintr-un ref, deci urmărește prietenul) cu `DEMO_SPEED_MPS × 1,5` (o iei din urmă). Conversia metri ↔ procente pe axe separate, cu `MAP_WIDTH_M` / `MAP_HEIGHT_M`.
- Se oprește singur sub 10 m. `stop()` îngheață poziția, `reset()` revine la `start`. Când `start` se schimbă (alt punct de plecare), `pos` = noul `start`.

### 4. `FriendMarker.tsx`
Cerc cu inițialele, poziționat ca `PinMarker` (`left`/`top` în %, centrat). Mărime `size-8`, `text-xs font-semibold`, `border-2 border-background`, culoare după `tone`: `bg-brand-blue text-black`, `bg-brand-gold text-black`, `bg-primary text-primary-foreground`, `bg-foreground text-background`. `selected` → `size-10`, `ring-2 ring-foreground`, `z-20`; cei neselectați `opacity-70`. Când `walking`, un punct mic animat lângă cerc (`animate-pulse`, `motion-reduce:animate-none`). `aria-label` = numele.

### 5. `RouteMap.tsx`: țintă generică
- `toId` se înlocuiește cu `target: RouteTarget | null`:
  ```ts
  export interface RouteTarget { key: string; name: string; x: number; y: number; detail?: string; marker: ReactNode }
  ```
  `key` = identitatea țintei (id-ul prietenului / al locației); `detail` = rândul de sub nume; `marker` = ce se desenează la țintă (`PinMarker` sau `FriendMarker`).
- Props noi: `extraMarkers?: ReactNode` (desenate în `MapBase`, sub țintă și sub „Tu”), `cardTop?: ReactNode` (rândul din capul cardului, pentru alegerea prietenului), `arrivedLabel?: string` (implicit „Ai ajuns”).
- **Încadrarea nu sare când ținta se mișcă:** `zoomAnchor` reține `{ key, from, to }` (poziții la momentul ăla). Se recalculează doar la schimbarea lui `key`, la „Drumul” și la „Centrează” (care ia pozițiile curente ale ambelor capete, apoi `reset()`). Linia punctată și markerii folosesc mereu pozițiile curente.
- `arrived` și `onArrive` se leagă de `target.key` (în loc de `toId`), o singură dată pe țintă, ca acum.
- Cardul: `cardTop`, apoi numele (`text-h3`), `detail` (`text-small text-muted-foreground`), „{m} m · {min} min pe jos” / `arrivedLabel`, `HotColdMeter`. `target === null` → cardul arată doar `cardTop` și textul „Alege un prieten”, fără linie, iar încadrarea e `fullMapView`. **Viewport-ul (cu `viewportRef`) se randează mereu**, și când ținta e `null`: `useMapGestures` atașează evenimentele o singură dată, deci ramura separată „Locația nu e pe hartă” din `RouteMap` dispare (pe `/dev/route` ținta lipsă = `target: null`).

### 6. `locations.ts`
`nearestLocation(p: MapPoint): PlacedLocation | null` (cea mai apropiată locație cu pin, după `distanceM`).

### 7. `src/app/dev/route/page.tsx`
Construiește `target` din `getLocation(toId)` (`marker` = `PinMarker selected`, `detail` absent). Nimic altceva nu se schimbă.

### 8. `src/app/dev/friends/page.tsx`
- Layout identic cu `/dev/route` după T-005-fix: desktop `PhoneFrame bleed` + `RouteMap fill`, comenzile în coloana din stânga; telefon: harta pe tot ecranul sub header, comenzile dedesubt. Titlu: „Găsește-ți prietenul”.
- `cardTop`: rândul de prieteni (butoane rotunde cu inițialele, `FriendMarker`-like, `size-11` ca zonă de atingere, scroll orizontal dacă nu încap). Cel ales are `ring-2 ring-foreground`. Maria (`sharing: false`) apare estompat cu iconița `EyeOff` (lucide); tap → toast „Maria nu-și arată locația acum.”, selecția nu se schimbă.
- Pe hartă: toți prietenii care își arată locația (`extraMarkers`), cel ales e `target`.
- `detail`: dacă stă → „lângă {numele celei mai apropiate locații}”; dacă merge → „merge spre {numele locației `nextId`}”.
- Comenzi: „Pornești de la” (select din locații, implicit `intrare-nord`) + tap pe hartă pentru un punct oarecare; „Mergi spre {prenume}” (`begin`), „Oprește”, „Resetează”; „Prietenii se mișcă” / „Prietenii stau pe loc” (comută `paused`).
- `onArrive` → toast „Ai ajuns la {prenume}”, iar mersul se oprește.
- Implicit: prietenul ales = Andrei.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] `/dev/friends`: la încărcare se văd „Tu” (Intrare nord) și Andrei (lângă Central Stage) deasupra cardului, cu linia punctată între ei; cardul arată „Andrei”, „lângă …”, metri, minute și indicatorul.
- [ ] Prietenii se mișcă singuri; distanța și indicatorul se actualizează; încadrarea **nu** sare la fiecare mișcare; „Centrează” reîncadrează pe pozițiile curente.
- [ ] Schimbarea prietenului din card reîncadrează pe noul prieten. Maria nu apare pe hartă și nu poate fi aleasă (toast).
- [ ] „Mergi spre Andrei”: punctul „Tu” îl urmărește, indicatorul trece spre „Fierbinte”, toast „Ai ajuns la Andrei” o singură dată.
- [ ] Pauza oprește prietenii; reîncărcarea paginii arată aceleași poziții de start (fără `Math.random`).
- [ ] `/dev/route` merge exact ca înainte.
- [ ] Pe iPhone (`http://192.168.88.126:3000/dev/friends`) harta ocupă ecranul, rândul de prieteni din card se poate atinge.
- [ ] Fișiere atinse doar din lista permisă.
