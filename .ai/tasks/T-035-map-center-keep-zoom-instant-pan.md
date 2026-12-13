# T-035: „Centrează” păstrează zoom-ul; pan-ul pe telefon răspunde instant
Prioritate: P0
Scop: pe `/app/harta`, `/app/misiuni` și `/app/comoara`, „Centrează” mută harta pe „Tu” fără să schimbe zoom-ul, iar pe telefon harta se mișcă sub deget din prima, fără întârziere.

Fișiere permise:
- `src/components/map/use-map-gestures.ts`
- `src/components/map/RouteMap.tsx`
- `src/components/map/fit-view.ts` (doar funcția nouă `centerOnView`)
- `test/fit-view.test.ts` (nou)

Nu atinge: `MapScreen.tsx`, `MissionsScreen.tsx`, `MapBase.tsx`, markerii, `YouChip.tsx`, `src/data/*`, `/dev/*`, fișierele lui Marian, textele.

## De ce se întâmplă
1. **Zoom-ul:** butonul „Centrează” din modul pe tot ecranul (`coverMode`, `RouteMap.tsx`, butonul cu `aria-label="Centrează"`) face `setFocusPoint({ x: from.x, y: from.y, radiusM: 120 })` + `reset()`. Asta încadrează mereu un pătrat de 240 m în jurul lui „Tu”, deci zoom-ul pus de user se pierde.
2. **Întârzierea la pan:**
   - **Tranziția CSS:** la începutul pan-ului, `setGesturing(true)` cere o re-randare a toată hărții. Până când React o termină, layer-ul are încă clasa `transition-[left,top,width] duration-500`. Primele cadre sunt deci animate 500 ms în urma degetului; pe telefon, randarea durează mai mult și se simte.
   - **Fără compoziție GPU:** pan-ul mută layer-ul prin `left`/`top`, deci la fiecare cadru se fac layout și repaint pe toată imaginea hărții.
   - **Layout forțat:** `getBoundingClientRect()` e chemat la fiecare `pointermove`, după ce am scris stilul.

## Specificație

### 1. „Centrează” cu zoom-ul curent
- În `fit-view.ts`, funcția nouă:
  ```ts
  export function centerOnView(
    x: number, y: number, scale: number, viewportAspect: number, bottomInsetPct = 0,
  ): ViewTransform {
    const left = 50 - scale * x;
    const top = (100 - bottomInsetPct) / 2 - scale * (viewportAspect / MAP_ASPECT) * y;
    return clampTransform(scale, left, top, viewportAspect, bottomInsetPct);
  }
  ```
  Punctul (x, y) ajunge în centrul zonei vizibile de deasupra cardului, cât permite marginea hărții.
- În hook, o funcție nouă, returnată alături de `reset`: `centerOn(x: number, y: number, minScale = 1)`:
  1. `stopAnim()` și `settle()` (vezi mai jos);
  2. `const s = Math.max(latestViewRef.current.scale, minScale)`;
  3. `const v = centerOnView(x, y, s, latestAspectRef.current, latestBottomInsetRef.current)`;
  4. `activeRef.current = false`, apoi `writeLayout(v)` cu tranziția CSS activă (deci animat, 500 ms), apoi `setUserView(v)`.
  - `centerOn` **nu** schimbă `base`; altfel logica din render („base s-a schimbat → `setUserView(null)`”) i-ar anula efectul.
- În `RouteMap.tsx`, butonul „Centrează” din `coverMode`: `onClick` = `e.stopPropagation(); centerOn(from.x, from.y, Math.max(1, MAP_ASPECT / effectiveAspect));`.
  - Fără `setFocusPoint`, fără `setOverview`, fără `reset()`.
  - `minScale` e zoom-ul de start (`coverView`). Doar din „Vezi toată harta”, unde nu ai ce centra, harta crește la zoom-ul de start; altfel zoom-ul rămâne exact cel curent.
- `showingOverview` devine `overview && focusPoint === null && !adjusted`, ca după „Centrează” din vederea de ansamblu butonul să spună iar „Vezi toată harta”.
- Butoanele „Centrează drumul” (modul rută), „Vezi toată harta” / „Mărește harta”, „Vezi drumul” și focusul pe prieten, loc sau misiune rămân cum sunt (încadrează cu `reset()`).

### 2. Pan instant (`use-map-gestures.ts`)
- **Fără React la începutul gestului.**
  - Starea `gesturing` și `setGesturing` dispar; hook-ul nu mai returnează `gesturing`.
  - În locul ei: `activeRef = useRef(false)`, pus `true` sincron când pan-ul trece de pragul de 6 px, la `startPinch`, la pornirea animației de rotiță și la inerție; pus `false` în `commitView`, `reset` și `centerOn`.
  - Effect-ul care sincronizează `latestViewRef.current = view` (și `layoutRef.current = view`) rulează doar când `!activeRef.current`.
  - Singura re-randare a unui gest e cea de la final (`setUserView`).
- **Tranziția, controlată din hook.**
  - În `RouteMap.tsx`, clasa layer-ului devine fixă: `"absolute will-change-transform transition-[left,top,width] duration-500 ease-out-quart"`, fără condiția `!gesturing`.
  - Hook-ul pune `layer.style.transition = "none"` la fiecare cadru de gest și îl readuce la `""` doar în `settle()` / `commitView`, după un reflow (`void layer.offsetWidth`), ca valorile finale să nu fie animate.
- **Pan și inerție prin `transform`.**
  - `layoutRef: ViewTransform` ține ce e scris în `left`/`top`/`width`.
  - `writeLayout(v)`: scrie `left`, `top`, `width` (în %), `transform = ""`, `layoutRef.current = v` și `latestViewRef.current = v`.
  - `applyFrame(v)`, pentru toate cadrele de gest:
    1. `transition = "none"`;
    2. dacă `Math.abs(v.scale - layoutRef.current.scale) < 1e-6`, scrie doar `transform = translate3d(${(v.left - L.left) / 100 * rect.width}px, ${(v.top - L.top) / 100 * rect.height}px, 0)`;
    3. altfel (pinch, rotiță), `writeLayout(v)`;
    4. la final, `latestViewRef.current = v`.
  - `settle()`: dacă există `transform` sau `transition` inline, scrie `transition = "none"`, apoi `writeLayout(latestViewRef.current)`, `void layer.offsetWidth` și `transition = ""`.
  - `commitView(v)`: `transition = "none"`, `writeLayout(v)`, `void layer.offsetWidth`, `transition = ""`, `activeRef.current = false`, `setUserView(v)`.
  - `reset()`: `stopAnim()`, `settle()`, `activeRef.current = false`, `writeLayout(latestBaseRef.current)` (cu tranziția activă, deci animat), `setUserView(null)`.
  - Vechiul `applyView` dispare; locurile lui folosesc `applyFrame` (gest, animație) sau `writeLayout`.
- **Dreptunghiul viewport-ului, citit o dată.**
  - `rectRef` se setează cu `el.getBoundingClientRect()` la `pointerdown` și la fiecare `wheel`.
  - `pointermove`, `onPointerEnd`, `startPinch`, inerția și `applyFrame` folosesc `rectRef.current`, nu `getBoundingClientRect()`.
- **Siguranță la re-randări din alte surse** (prietenii se mișcă la 500 ms).
  - `useLayoutEffect`-ul existent devine: dacă `activeRef.current` și `layer.style.left !== \`${layoutRef.current.left}%\`` (sau `top`/`width` diferă), React a rescris stilul, deci `writeLayout(latestViewRef.current)` cu `transition = "none"`.
  - Altfel nu face nimic.
- **Cursorul:** în `RouteMap.tsx`, `gesturing ? "cursor-grabbing" : "cursor-grab"` devine `"cursor-grab active:cursor-grabbing"`.
- Neschimbate: pragul de tap de 6 px și 300 ms, inerția (aceleași constante), zoom-ul cu rotița (aceleași constante), pinch-ul, `data-map-ui`, tragerea lui „Tu”, `prefers-reduced-motion`.

### 3. Test (`test/fit-view.test.ts`)
- Cu `centerOnView(50, 50, 2, MAP_ASPECT, 0)`: `left === -50`; `top` e `50 - 2 * 50 = -50`, clampat.
- Un punct în colț (`x = 0`, `y = 0`, `scale = 3`): rezultatul e clampat, cu `left === 0` și `top === 0`.
- `scale` se păstrează (în intervalul 1–8).

## Criterii de acceptare
- [ ] `/app/harta` pe telefon:
  - mărești cu pinch, tragi harta deoparte, apeși „Centrează”: harta alunecă la „Tu” și zoom-ul rămâne identic;
  - la fel după zoom-out parțial;
  - la fel pe `/app/misiuni` și `/app/comoara`.
- [ ] Din „Vezi toată harta”, „Centrează” mărește la zoom-ul de start, pe „Tu”, iar butonul de alături spune „Vezi toată harta”.
- [ ] Pan pe telefon: harta urmează degetul din primul cadru după pragul de 6 px, fără alunecare sau întârziere. Inerția și pinch-ul merg ca înainte.
- [ ] Desktop: rotița, tragerea cu mouse-ul, „Vezi toată harta”, „Vezi drumul”, focusul pe prieten sau loc sunt animate ca înainte.
- [ ] Tap pe pin sau pe prieten funcționează; tragerea lui „Tu” funcționează.
- [ ] Nu apare niciun salt la ridicarea degetului (trecerea de la `transform` la `left`/`top`).
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.

Date de test: niciuna nouă.
