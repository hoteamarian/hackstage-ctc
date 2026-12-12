# T-005-fix: Harta pe tot ecranul telefonului, info jos, destinația mereu în cadru
Prioritate: P0
Scop: în telefon, harta ocupă tot ecranul (sub bara de stare), numele destinației, distanța și indicatorul cald/rece stau pe un card peste partea de jos a hărții, iar la început se văd mereu și „Tu ești aici”, și destinația.

Problemele găsite (captură de la Sebi, Intrare nord → Central Stage):
1. Harta e mică (aspect fix 3:4), textul de sub ea ia loc.
2. **Destinația iese din cadru.** `sMin = max(1, MAP_ASPECT / Av)` obligă harta să acopere toată înălțimea viewport-ului; pe un ecran înalt (Av ≈ 0,5–0,75) și o hartă lată (MAP_ASPECT ≈ 1,9) se vede doar 26–39% din lățimea hărții, iar un drum mai lat de atât nu încape.

Fișiere permise (modificare): `src/components/map/fit-view.ts`, `src/components/map/RouteMap.tsx`, `src/components/map/use-map-gestures.ts` (doar dacă e nevoie pentru noua limitare), `src/components/dev/PhoneFrame.tsx`, `src/app/dev/route/page.tsx`, `AI_USAGE.md`, `.ai/reports/T-005-fix-fullscreen-map.md`.
Nu atinge: alte fișiere. Fără librării noi, fără hex.

## Specificație

### 1. `fit-view.ts`: harta poate fi mai mică decât viewport-ul
- `sMin = 1` peste tot (`fitView`, `fullMapView`, `clampTransform`): la scara 1, harta încape exact pe lățime. `maxScale` rămâne 8 pentru gesturi, 6 pentru `fitView`.
- `fitView`: `s = clamp(min(sx, sy), 1, maxScale)` (fără podeaua `MAP_ASPECT / Av`).
- `clampTransform`, pe fiecare axă: dacă harta e mai mică decât viewport-ul pe axa respectivă (lățimea `100·s ≤ 100`, înălțimea `100·s·Av/MA ≤ 100`), **se centrează** pe axa aia (`left = (100 − 100·s)/2`, `top = (100 − 100·s·Av/MA)/2`); altfel limita de acum (`[100 − mărime, 0]`), fără margini goale.
- `fullMapView` = scara 1, centrată.

### 2. `RouteMap.tsx`: mod „ecran plin”
- Prop nou `fill?: boolean`. Cu `fill`, viewport-ul e `relative h-full w-full` (fără `aspect-ratio`), iar `viewportAspect` se măsoară din dimensiunea reală a viewport-ului cu `ResizeObserver` (state, actualizat la redimensionare); fără `fill`, comportamentul de acum.
- Fundalul viewport-ului: `bg-surface` (golurile de sus/jos când harta e mai mică).
- Viewport-ul nu mai are chenar și colțuri rotunjite în modul `fill` (ecranul telefonului e chenarul).
- **Cardul de info peste hartă** (în ambele moduri): `absolute inset-x-3 bottom-3`, `rounded-xl border border-card-border bg-card/95 p-4 backdrop-blur-md`, cu numele destinației (`text-h3`), „{m} m · {min} min pe jos” / „Ai ajuns” și `HotColdMeter`. `onPointerDown` cu `stopPropagation` (nu pornește pan). Pe desktop în cadru, cardul stă deasupra indicatorului home (`bottom-6`).
- Butoanele „Centrează” / „Toată harta” / „Drumul”: în colțul din dreapta-sus, la `top-3 right-3`, ca acum.
- `fitView` ține cont de card: punctele trebuie să încapă în zona de deasupra cardului. Calculul se face pe un viewport virtual cu înălțimea redusă cu înălțimea cardului + 12 px (măsurată cu `ResizeObserver` pe card), apoi `top` se aplică pe viewport-ul real (aceeași valoare absolută în pixeli, convertită în procente din înălțimea reală). Dacă e mai simplu: `padding` asimetric, jos = (înălțimea cardului + 12) / înălțimea viewport-ului.

### 3. `PhoneFrame.tsx`
- Prop nou `bleed?: boolean`: conținutul ecranului fără padding și fără scroll, ocupă toată zona de sub bara de stare (`h-full`), iar indicatorul home rămâne desenat peste conținut (`absolute`, `z-10`, `pointer-events-none`).

### 4. `src/app/dev/route/page.tsx`
- Desktop (≥ 768 px): `PhoneFrame bleed` cu `RouteMap fill`; comenzile rămân în coloana din stânga.
- Telefon (< 768 px): titlul și comenzile **sub** hartă; harta într-un container `h-[calc(100dvh-var(--demo-band-h)-4rem-var(--tabbar-h))]` (tot ecranul vizibil sub header) cu `RouteMap fill`.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] În cadrul de iPhone, harta umple tot ecranul sub bara de stare; cardul cu nume, distanță și indicator stă jos, peste hartă.
- [ ] Intrare nord → Central Stage: la încărcare se văd ambele (punctul și pinul „B”), deasupra cardului, cu linia punctată între ele.
- [ ] Intrare nord → Stație autobuz și Intrare nord → Arena: la fel, ambele capete vizibile.
- [ ] „Toată harta”: harta întreagă pe lățime, centrată vertical, golurile `bg-surface`.
- [ ] Pinch și pan merg ca înainte; când harta e mai mare decât ecranul, nu apar margini goale; când e mai mică, rămâne centrată.
- [ ] Pe iPhone (`http://192.168.88.126:3000/dev/route`): harta ocupă ecranul sub header, comenzile sunt dedesubt (scroll).
- [ ] Fișiere atinse doar din lista permisă.
