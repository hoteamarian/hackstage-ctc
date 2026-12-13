# T-004: Drumul până la destinație pe telefonul fanului (simulat)
Prioritate: P0
Scop: pe `/dev/route`, într-un ecran de telefon, fanul vede harta oficială mărită pe drumul lui: „Tu ești aici”, pinul destinației (o zonă sau stația de autobuz), o linie punctată între ele, distanța, minutele de mers și indicatorul cald/rece; „Pornește” îl plimbă simulat până la destinație și la sosire apare „Ai ajuns”.

Context: `docs/PLAN-SEBI.md`, livrabilul 1. Componenta `RouteMap` intră mai târziu în cardul de quest al lui Marian (faza 4) și în cardul de autobuz; de aceea are props simple și nu citește store-uri. Poziția fanului e **simulată** (harta nu are GPS calibrat): pornește de la o locație aleasă sau de la un click pe hartă.

Fișiere permise (creare):
- `src/components/map/locations.ts`, `src/components/map/fit-view.ts`, `src/components/map/RouteMap.tsx`, `src/components/map/HotColdMeter.tsx`, `src/components/map/use-simulated-walk.ts`
- `src/app/dev/route/page.tsx`
- `AI_USAGE.md`, `.ai/reports/T-004-route-to-destination.md`

Nu atinge: `src/data/*`, `MapBase.tsx`, `PinMarker.tsx`, editorul, alte fișiere. Fără librării noi.

## Specificație

### `locations.ts`
- `export interface PlacedLocation extends CatalogItem { x: number; y: number }`
- `getLocations(): PlacedLocation[]`: catalogul (`MAP_CATALOG`) unit cu `src/data/map-pins.json`, doar locațiile puse, în ordinea catalogului.
- `getLocation(id: string): PlacedLocation | null`.

### `fit-view.ts` (funcție pură; toate valorile în procente)
`fitView(points: { x: number; y: number }[], viewportAspect: number, opts?: { padding?: number; maxScale?: number }): { scale: number; left: number; top: number }`
- `MA = MAP_ASPECT`, `Av = viewportAspect` (lățime / înălțime), `padding = 0.2`, `maxScale = 6`.
- `sMin = max(1, MA / Av)` (harta acoperă tot viewport-ul, fără margini goale).
- bbox-ul punctelor: `bw`, `bh` (în %), centrul `cx`, `cy`. `s = min(maxScale, (1 − 2·padding)·100 / bw, (1 − 2·padding)·100·MA / (Av·bh))` (împărțirea la 0 = `Infinity`), apoi `s = max(sMin, s)`.
- `left = 50 − s·cx`, limitat la `[100 − 100·s, 0]` (procente din lățimea viewport-ului).
- `top = 50 − s·(Av / MA)·cy`, limitat la `[100 − 100·s·Av / MA, 0]` (procente din înălțimea viewport-ului).
- „Toată harta” = `{ scale: sMin, left: …, top: … }` centrat (aceleași formule cu `cx = cy = 50`).

### `use-simulated-walk.ts`
`useSimulatedWalk(start: {x,y}, target: {x,y}, durationMs = 10_000)` → `{ pos, walking, begin(), reset() }`.
- `begin()` mută `pos` liniar de la `start` la `target` în `durationMs`, cu `requestAnimationFrame`; `pos` se actualizează în state cel mult o dată la 100 ms. `reset()` oprește și pune `pos = start`. Schimbarea lui `start` sau `target` face `reset`. Curăță animația la unmount.

### `HotColdMeter.tsx`
- Props `{ distanceM: number }`. Praguri: > 200 m „Rece” (`bg-brand-blue text-black`), 50–200 „Călduț” (`bg-brand-gold text-black`), 15–50 „Cald” (`bg-primary text-primary-foreground`), < 15 „Fierbinte” (`bg-danger text-danger-foreground`).
- O pastilă cu textul stării + o bară orizontală cu 4 segmente, cel activ plin. `role="status"`, `aria-live="polite"`.

### `RouteMap.tsx` (`"use client"`)
Props: `{ from: { x: number; y: number }; toId: string; viewportAspect?: number /* implicit 4/5 */; onArrive?: () => void; onMapClick?: (p: { x: number; y: number }) => void; className?: string }`.
- Viewport: `div relative w-full overflow-hidden rounded-xl border border-card-border` cu `aspect-ratio: viewportAspect`.
- Înăuntru, un `div absolute` cu `width: scale·100%`, `left: left%`, `top: top%`, `transition-[left,top,width] duration-500 ease-out-quart`, care conține `MapBase`. În stratul de overlay al lui `MapBase`:
  - un `<svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full pointer-events-none">` cu o linie de la `from` la destinație: `stroke="var(--primary)"`, `strokeWidth 3`, `strokeDasharray "6 6"`, `strokeLinecap "round"`, `vectorEffect="non-scaling-stroke"`;
  - pinul destinației: `PinMarker` cu `selected`;
  - „Tu ești aici”: un punct de 16 px `bg-foreground`, cu inel alb de 3 px și un puls discret (`animate-ping` pe un inel `bg-foreground/30`, oprit la `prefers-reduced-motion`), la `left: x%`, `top: y%`, centrat; `aria-label="Tu ești aici"`.
- `fitView([from, destinație], viewportAspect)` se calculează **doar** când se schimbă `toId` sau când se apasă „Toată harta” / „Drumul”, nu la fiecare pas al mersului (`from` inițial e reținut în `useRef` la schimbarea lui `toId`). Buton mic în colțul din dreapta-sus, peste hartă: „Toată harta” ↔ „Drumul” (`Button variant="secondary" size="sm"`).
- Click pe hartă → `onMapClick` cu x, y în procente din hartă (calculat din rect-ul stratului de overlay).
- Sub hartă: numele destinației (`text-h3`), „{distanța rotunjită la 10 m} m · {walkMinutes} min pe jos” (`text-small text-muted-foreground tabular-nums`, distanța cu `num()` din `@/lib/format`), apoi `HotColdMeter`.
- Când distanța scade sub 15 m: apelează `onArrive` **o singură dată** (până se schimbă `toId`) și textul de distanță devine „Ai ajuns”.
- Destinație lipsă (`getLocation(toId) === null`): mesaj „Locația nu e pe hartă” în locul hărții.

### `src/app/dev/route/page.tsx` (`"use client"`)
- Container `mx-auto max-w-[1200px] px-4 py-6`, `<h1 className="text-h1">Drumul până la destinație</h1>`.
- Comenzi (rând, deasupra telefonului): `select` „Destinație” (toate locațiile puse; implicit `central-stage`), `select` „Pornești de la” (implicit `intrare-nord`), `Button` „Pornește” (varianta `default`, singurul roz) → `begin()`, `Button variant="ghost"` „Resetează” → `reset()`.
- Telefonul: `mx-auto w-full max-w-[390px] rounded-[2rem] border border-separator p-3`, cu `RouteMap` (`from = pos` din `useSimulatedWalk`, `onMapClick` mută punctul de start acolo, `onArrive` → toast „Ai ajuns la {nume}”).

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] Pe `/dev/route`, la 390 px, harta e mărită pe drumul Intrare nord → Central Stage, fără margini goale; linia punctată roz le unește; „Tu ești aici” pulsează.
- [ ] Distanța și minutele apar sub hartă; indicatorul e „Rece” la start.
- [ ] „Pornește”: punctul merge lin spre destinație în ~10 s, distanța scade, indicatorul trece prin Rece → Călduț → Cald → Fierbinte; la sosire apare „Ai ajuns” și toast-ul, o singură dată.
- [ ] Schimbi destinația în „Stație autobuz”: harta se mută lin pe noul drum.
- [ ] „Toată harta” arată toată imaginea; „Drumul” revine la zoom.
- [ ] Click pe hartă mută „Tu ești aici” acolo.
- [ ] `fitView` nu se recalculează la fiecare pas al mersului (harta nu „tremură” în timpul mersului).
- [ ] Fișiere atinse doar din lista permisă; fără culori hex.

Date de test: pinii din `src/data/map-pins.json` (v2).
