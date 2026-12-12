# T-005: Ecran de iPhone 13 + pinch zoom pe hartă + acces de pe telefon
Prioritate: P0
Scop: pe desktop, `/dev/route` arată harta într-un cadru de iPhone 13 (390 × 844); pe hartă se poate face zoom cu două degete (telefon), cu pinch pe trackpad sau Ctrl + rotiță (desktop), și se poate muta cu un deget / mouse-ul; pagina se deschide și funcționează de pe iPhone, în rețeaua laptopului.

Context: `RouteMap` (T-004) calculează vederea cu `fitView` / `fullMapView` și o aplică prin `width/left/top` în procente. Acum adăugăm vederea controlată de utilizator peste cea calculată. Pe telefon (lățime < 768 px) nu se desenează cadrul: pagina e deja ecranul.

Fișiere permise:
- creare: `src/components/dev/PhoneFrame.tsx`, `src/components/map/use-map-gestures.ts`
- modificare: `src/components/map/fit-view.ts` (export nou), `src/components/map/RouteMap.tsx`, `src/app/dev/route/page.tsx`, `next.config.ts` (doar `allowedDevOrigins`)
- `AI_USAGE.md`, `.ai/reports/T-005-phone-frame-pinch-zoom.md`

Nu atinge: `src/data/*`, `MapBase.tsx`, `PinMarker.tsx`, editorul, `layout.tsx`, `globals.css`. Fără librării noi.

## Specificație

### 1. Acces de pe telefon (`next.config.ts`)
- Adaugă `allowedDevOrigins: ["192.168.88.126"]` (IP-ul laptopului pe Wi-Fi-ul „Hackstage 2026”, din linia „Network” de la `npm run dev`). După schimbare, serverul de dev se repornește (`Ctrl+C`, `npm run dev`). Comentariu: „IP-ul laptopului în rețea; actualizează-l dacă se schimbă rețeaua”.
- Nu schimbi altceva în config.

### 2. `fit-view.ts`
- Exportă `clampTransform(scale: number, left: number, top: number, viewportAspect: number): ViewTransform`: limitează `scale` la `[sMin, 8]` (`sMin = max(1, MAP_ASPECT / Av)`), apoi `left` la `[100 − 100·scale, 0]` și `top` la `[100 − 100·scale·Av/MA, 0]`. `clampView` existent rămâne și poate folosi `clampTransform`.

### 3. `use-map-gestures.ts`
`useMapGestures(opts: { viewportRef: RefObject<HTMLDivElement>; base: ViewTransform; viewportAspect: number; onTap?: (fx: number, fy: number) => void })` → `{ view: ViewTransform; gesturing: boolean; reset(): void }`
- `view` = vederea utilizatorului dacă există, altfel `base`. `reset()` șterge vederea utilizatorului (revine la `base`). Când se schimbă `base` (altă destinație / „Toată harta” / „Drumul”), vederea utilizatorului se șterge.
- Pointer events pe viewport (`pointerdown/move/up/cancel`, `setPointerCapture`), cu pointerii activi într-un `Map<pointerId, {x, y}>` (în `useRef`, nu în state):
  - **Un pointer = pan**: `left += dx / rect.width × 100`, `top += dy / rect.height × 100`, apoi `clampTransform`.
  - **Doi pointeri = pinch**: `s' = s × (distanța curentă / distanța de la începutul gestului)`; punctul de pe hartă de sub mijlocul celor două degete rămâne pe loc: pentru un punct din viewport la fracțiile `fx, fy` (0–1), coordonata pe hartă e `mx = (fx·100 − left) / s`, `my = (fy·100 − top) / (s·Av/MA)`; după zoom, `left' = fx·100 − s'·mx`, `top' = fy·100 − s'·(Av/MA)·my`; apoi `clampTransform`.
  - **Tap**: dacă un singur pointer s-a mișcat sub 6 px și a durat sub 300 ms → `onTap(fx, fy)` (fracții din viewport). Fără tap după un pan sau pinch.
- **Rotiță** (`wheel`, listener nativ cu `{ passive: false }`, `preventDefault`): cu `ctrlKey` (pinch pe trackpad) sau fără, `s' = s × exp(−deltaY × 0.01)`, centrat pe cursor, aceeași formulă.
- **iOS**: `gesturestart` / `gesturechange` pe viewport → `preventDefault` (să nu se mărească toată pagina).
- `gesturing` = `true` cât timp e un gest activ (folosit ca să oprească tranziția CSS).
- Actualizarea vederii în timpul gestului: cel mult o dată pe cadru (`requestAnimationFrame`).

### 4. `RouteMap.tsx`
- Viewport-ul primește `ref`, `touch-action: none`, `select-none`, `cursor-grab` (`cursor-grabbing` în timpul gestului).
- Vederea aplicată = `view` din `useMapGestures({ base: <vederea calculată ca acum> })`. Tranziția `transition-[left,top,width] duration-500` doar când `gesturing === false`.
- Click-ul de acum pe hartă se înlocuiește cu `onTap`: fracțiile din viewport → coordonate pe hartă (`mx`, `my` de mai sus) → `onMapClick({ x: mx, y: my })`.
- Butonul din dreapta-sus: „Toată harta” / „Drumul” ca acum; în plus, după un gest al utilizatorului apare „Centrează” (`Button variant="secondary" size="sm"`) care face `reset()`.
- Butoanele de peste hartă primesc `onPointerDown={e => e.stopPropagation()}` ca să nu pornească un pan.

### 5. `PhoneFrame.tsx`
- Props `{ children: ReactNode }`. Sub 768 px: întoarce `children` așa cum sunt (fără cadru).
- De la 768 px: cadru iPhone 13: ecran **390 × 844** CSS px, colțuri `rounded-[47px]`, ramă neagră de 12 px (`bg-black p-3 rounded-[59px]`), umbră doar pe cadru (`shadow-[0_8px_32px_#0000001f]`, permisă ca „obiect” în docs/DESIGN.md); în ecran: bara de stare (47 px înălțime: ora „9:41” stânga, notch negru centrat 160 × 32 px rotunjit jos), conținutul cu scroll vertical (`overflow-y-auto`, `no-scrollbar`), indicatorul home jos (134 × 5 px, `bg-foreground/80`, rotunjit, la 8 px de margine).
- Ecranul are `bg-background`; conținutul are `px-4 pt-2 pb-8`.

### 6. `src/app/dev/route/page.tsx`
- Pe desktop: două coloane (`lg:grid lg:grid-cols-[1fr_auto] gap-8`): stânga titlul și comenzile (destinație, start, „Pornește”, „Resetează”), dreapta `PhoneFrame` cu `RouteMap` + textele de sub hartă.
- Sub 768 px (pe telefon): titlul mic (`text-h2`), comenzile sub hartă, `RouteMap` pe toată lățimea.
- `RouteMap` primește `viewportAspect={3 / 4}`.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] Pe desktop (≥ 1024 px), harta apare într-un cadru de iPhone 13 de 390 × 844, cu notch, ora și indicatorul home.
- [ ] Pinch pe trackpad (sau Ctrl + rotiță) mărește/micșorează harta centrat pe cursor; rotița simplă face la fel; tragerea cu mouse-ul mută harta; harta nu lasă niciodată margini goale.
- [ ] „Centrează” revine la vederea drumului; „Toată harta” / „Drumul” merg ca înainte.
- [ ] Click scurt pe hartă (fără tragere) mută „Tu ești aici”; după o tragere nu se mută.
- [ ] Simularea („Pornește”) merge și în timp ce harta e mărită de utilizator.
- [ ] De pe iPhone 13, `http://192.168.88.126:3000/dev/route` se deschide și e interactivă (butoanele merg); pinch cu două degete mărește doar harta, nu toată pagina; un deget mută harta.
- [ ] Fișiere atinse doar din lista permisă; fără hex în componente (în afară de umbra cadrului).
