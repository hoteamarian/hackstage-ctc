# T-029: Harta umple tot ecranul, „Toată harta” micșorează
Prioritate: P0
Scop: pe telefon, /map, /missions și /hunts deschid harta pe toată înălțimea, de sub header până la tab-uri, fără benzile gri de sus și de jos. Un buton „Toată harta” arată harta întreagă, ca acum, iar „Mărește” te întoarce la harta pe tot ecranul.

Fișiere permise:
- `src/components/map/fit-view.ts`
- `src/components/map/RouteMap.tsx`

Nu atinge: `MapScreen.tsx`, `MissionsScreen.tsx`, `use-map-gestures.ts`, `src/data/*`, paginile din `src/app/dev/*`.

De ce apar benzile: la `scale = 1` harta are lățimea ecranului. Pe un telefon ținut vertical, harta (3840 × 2016) e mult mai lată decât înaltă, deci înălțimea ei e doar o parte din ecran.

Specificație:
- `fit-view.ts`, funcție nouă, exportată:
  ```ts
  /** Fills the whole viewport, with no empty bands: the map is as tall as the viewport, centred on (cx, cy) in map %. */
  export function coverView(viewportAspect: number, cx: number, cy: number, bottomInsetPct = 0): ViewTransform {
    const scale = Math.max(1, MAP_ASPECT / viewportAspect);
    return clampView(scale, cx, cy, viewportAspect, bottomInsetPct);
  }
  ```
  `clampView` rămâne cum e. Pe desktop (ecran lat) `scale` iese aproape 1, deci acolo aproape nimic nu se schimbă.
- `RouteMap.tsx`:
  - Constantă la nivel de modul, centrul zonei festivalului, calculată din `MAP_CROP_V1` și `MAP_CROP` (import din `@/data/map`):
    ```ts
    const FESTIVAL_CENTER = {
      x: ((MAP_CROP_V1.x + MAP_CROP_V1.width / 2) / MAP_CROP.width) * 100,
      y: ((MAP_CROP_V1.y + MAP_CROP_V1.height / 2) / MAP_CROP.height) * 100,
    };
    ```
    Rezultatul e aproximativ (69, 60), adică scenele, nu parcarea și câmpul gol din stânga.
  - `const coverMode = fill && initialView === "map";`
  - Stare nouă: `const [overview, setOverview] = useState(false);`.
  - În `baseView`, ramura `viewMode === "map" || !zoomAnchor`, cazul `initialView === "map"`:
    - dacă `coverMode && !overview`: `coverView(effectiveAspect, FESTIVAL_CENTER.x, FESTIVAL_CENTER.y, bottomInsetPct)`. Harta trece pe sub card și ajunge până la tab-uri; cardul rămâne deasupra ei, ca acum.
    - altfel: exact apelul de azi (`fitAboveCard(FULL_MAP_POINTS, …, { padding: 0 })`).
    - Adaugă `coverMode` și `overview` în dependențele `useMemo`.
  - `focusView` și ruta (`zoomAnchor`) nu se schimbă.
  - Când vine un focus nou (blocul `if (focusKey !== prevFocusKey)`), dacă `focus` nu e null: `setOverview(false)`. Așa, după „Centrează”, harta revine pe tot ecranul, nu micșorată.
  - Buton nou în bara din dreapta sus, după „Centrează” și înainte de butonul existent „Drumul / Toată harta”:
    - Se vede doar când `coverMode && viewMode === "map" && focusPoint === null`.
    - `overview === false`: iconița `ZoomOut`, `aria-label` și text „Toată harta”.
    - `overview === true`: iconița `ZoomIn`, `aria-label` și text „Mărește”.
    - Aceleași clase ca butoanele vecine: `variant="secondary" size="sm"`, `className="size-11 px-0 md:h-9 md:w-auto md:px-4"`, text vizibil doar de la `md`.
    - `onClick`: `e.stopPropagation(); setOverview((v) => !v); reset();`
  - Butonul existent cu ținta („Drumul / Toată harta”): când e în modul rută și îl apeși ca să ajungi la „Toată harta”, setează și `setOverview(true)`, ca să arate chiar toată harta. Când îl apeși pe „Drumul”, nu schimbă `overview`.
  - În afara lui `coverMode` (de ex. `/dev/route`, care folosește `initialView="route"`), comportamentul rămâne identic.
- Gesturile nu se schimbă. Prin pinch poți micșora până la harta întreagă (scale 1), ca acum.

Criterii de acceptare:
- [ ] iPhone, /map: harta acoperă tot spațiul dintre header și tab-uri, fără benzi gri. Se văd scenele din dreapta, centrate.
- [ ] /missions și /hunts: la fel; cardul de misiuni stă peste hartă, iar harta se vede în continuare și sub el (se poate trage în sus).
- [ ] „Toată harta” arată harta întreagă, ca în poza de referință. „Mărește” revine la harta pe tot ecranul.
- [ ] Apeși pe un prieten sau un loc: harta face zoom pe el (T-024 neschimbat). „Centrează” te întoarce la harta pe tot ecranul.
- [ ] Când alegi o țintă pe /map, „Drumul” arată traseul, iar din modul rută „Toată harta” arată harta întreagă.
- [ ] Pan-ul sus/jos și stânga/dreapta merge până la marginea hărții, fără gol.
- [ ] Desktop 1440 px: harta arată practic ca înainte.
- [ ] `/dev/route` și `/dev/friends` neschimbate.
- [ ] `npm run lint` și `npx tsc --noEmit` trec fără erori.

Date de test: cele existente.
