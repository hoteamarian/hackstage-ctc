# Raport T-034 — Harta fluidă și mutarea lui „Tu”

## Ce am făcut

1. **Gesturi fluide fără re-render pe cadru (`src/components/map/use-map-gestures.ts`)**
   - Am adăugat `layerRef` în `UseMapGesturesOpts` și `applyView(v)` care scrie direct în `layerRef.current.style.{width,left,top}` și actualizează `latestViewRef.current` în timpul gestului/animației, fără a apela `setUserView` pe fiecare cadru.
   - `commitView(v)` apelează `setUserView(v)` și `setGesturing(false)` doar la finalul gestului sau animației (respectiv în `reset()`), iar `useLayoutEffect` păstrează transformarea curentă cât `gesturing` este activ.
   - **Zoom cu rotița/trackpad**: `wheel` calculează cumulativ ținta de zoom (`Math.exp(-e.deltaY * 0.012)` cu `ctrlKey`, respectiv `Math.exp(-deltaPx * 0.0022)` fără) și interpolează lin în `requestAnimationFrame` (`alpha = 1 - Math.exp(-dt / 90)`), oprindu-se sub pragul `0.001` la scală și `0.05` la `left`/`top`.
   - **Inerție la pan**: înregistrează eșantioane din ultimele `100 ms` și, la ridicarea unui singur deget cu viteză peste `0.25 px/ms` (fără pinch), continuă alunecarea cu amortizare `Math.exp(-dt / 325)` până sub `0.02 px/ms`, cu clamping pe margini și oprire pe axa blocată (pinch-ul rămâne fără inerție).
   - **Preferință `prefers-reduced-motion: reduce`**: sare peste inerția la pan și aplică direct ținta de wheel fără animație.

2. **Chip „Tu” și drag cu Pointer Events (`src/components/map/YouChip.tsx`)**
   - Am creat `useYouDrag`, `YouGhost` și `YouChip` exclusiv cu Pointer Events (`setPointerCapture`, prag `4 px` între tap și drag, fantomă decalată sus cu `28 px`, fără HTML5 drag-and-drop).
   - `YouChip` are țintă tactilă `44 × 44 px` pe mobil (`size-11 px-0 md:h-9 md:w-auto md:px-3.5`), chenar negru (`variant="secondary"`), bulina „Tu” și text `Tu` de la `md` în sus (`aria-label="Mută poziția ta"`).

3. **Integrare hartă și ecrane (`src/components/map/RouteMap.tsx`, `src/components/map/MapScreen.tsx`, `src/components/missions/MissionsScreen.tsx`)**
   - `RouteMap` primește `topLeftExtra` și `onMoveFrom?: (p) => void`, atașează `layerRef` pe containerul transformat al hărții, afișează row-ul stânga-sus (`topLeftExtra` + `<YouChip>`) și banner-ul `Atinge harta unde ești` + `Anulează` (închidere și cu `Escape`) când `YouChip` este activat prin tap.
   - Când `onMoveFrom` este furnizat, markerul „Tu” pe hartă primește zonă de prindere `44 × 44 px` (`size-11`) cu același drag prin `useYouDrag` și fantoma `YouGhost`; drop-ul plasează poziția exact la coordonatele fantomei, în limitele viewport-ului hărții.
   - `MapScreen` și `MissionsScreen` nu mai apelează `setStart(p)` la tap simplu pe hartă: folosesc `onMoveFrom`, iar `MapScreen` mută `MapLegend` și butonul `Punct de întâlnire` în `topLeftExtra`.

## Verificări

- `npm.cmd run lint`: ieșit cu cod `0` după ultima editare.
- `npx.cmd tsc --noEmit`: ieșit cu cod `0` după ultima editare.
- `Select-String` pe cele 5 fișiere modificate/create: niciun `setUserView` în buclele per-cadru (`stepAnim` / `onPointerMove`), fără `draggable` / `onDragStart` și fără culori hex literale.
- Rutele `/map`, `/missions`, `/hunts`, `/dev/route`, `/dev/friends` au răspuns HTTP `200` pe serverul local `http://localhost:3000`.
- **Verificare vizuală/interactivă (390 × 844 și desktop cu rotița)**: uneltele browserului (`chrome_devtools` MCP) nu au fost disponibile în această sesiune, deci testarea interactivă pe mobil/desktop (pan fluid, inerție, wheel zoom și drag-and-drop pe „Tu”) nu a putut fi executată automat în browser.

REVIEW: OK, cu două fix-uri mici la review în `use-map-gestures.ts`. (1) O atingere care oprea inerția sau zoom-ul cu rotița nu salva vederea: `latestViewRef` revenea la vederea veche și următorul gest sărea înapoi. Acum `onPointerDown` face commit dacă rula o animație. (2) `reset()` scrie și direct în layer, ca „Centrează” apăsat în timpul inerției să nu lase un cadru nesalvat. Cadrele merg direct în DOM, commit doar la final; chip-ul „Tu” și markerul folosesc Pointer Events și `data-map-ui`; click-ul pe hartă nu mai mută „Tu”, punctul de întâlnire se alege tot prin atingere. Lint 0, tsc 0, /map, /missions, /hunts, /dev/route, /dev/friends 200. De confirmat pe iPhone (inerție, pinch, tragerea lui „Tu”) și pe desktop (rotița).
