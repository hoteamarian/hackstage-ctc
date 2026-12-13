# T-034: Zoom și pan line pe hartă; „Tu” se mută prin tragere, nu prin click
Prioritate: P0
Scop: pe /map, /missions și /hunts, zoom-ul (rotița, trackpad-ul, pinch) și pan-ul curg lin, cu inerție după ce ridici degetul. Un click sau o atingere pe hartă nu mai mută „Tu”. Îl muți trăgând chip-ul „Tu” din colțul hărții (ca la waypoint-uri în editor) sau trăgând chiar punctul „Tu” de pe hartă.

Fișiere permise:
- `src/components/map/use-map-gestures.ts`
- `src/components/map/RouteMap.tsx`
- `src/components/map/YouChip.tsx` (nou)
- `src/components/map/MapScreen.tsx`
- `src/components/missions/MissionsScreen.tsx`

Nu atinge: `fit-view.ts`, `MapBase.tsx`, markerii, `src/data/*`, `/dev/*`, textele existente (în afară de cele noi de mai jos).

## De ce e brusc acum
1. Fiecare cadru de pan sau pinch face `setUserView`, deci React re-randează toată harta cu toți markerii, la 60 de cadre pe secundă.
2. O rotiță de mouse (`deltaY` 100) înmulțește zoom-ul cu `exp(-1)`: aproape de trei ori dintr-un pas, fără animație.
3. Când ridici degetul, harta se oprește pe loc, fără inerție.

## Specificație

### 1. Cadre imperative (`use-map-gestures.ts` + `RouteMap.tsx`)
- Hook-ul primește un `layerRef: RefObject<HTMLDivElement | null>`: div-ul absolut care azi are `style={{ width, left, top }}` în `RouteMap`.
- În timpul unui gest sau al unei animații, cadrele se scriu direct în DOM: `applyView(v)` setează `layer.style.left`, `top`, `width` (în %) și `latestViewRef.current = v`. **Fără `setUserView` pe cadru.**
- `setUserView(v)` se face o singură dată, la final: la ridicarea ultimului deget (după inerție, dacă există), la oprirea animației de zoom cu rotița și la `reset()`. În același batch, `setGesturing(false)`.
- `gesturing` e `true` pe toată durata gestului și a animației (pan, pinch, rotiță, inerție), ca tranziția CSS `transition-[left,top,width]` să fie oprită cât scrie hook-ul. Tranziția CSS rămâne pentru schimbările programatice (focus, „Centrează”, „Vezi toată harta”).
- Orice gest nou sau `reset()` oprește animația în curs (`cancelAnimationFrame`) și pornește de la vederea curentă din `latestViewRef`.

### 2. Zoom lin cu rotița și trackpad-ul
- Hook-ul ține o vedere-țintă (`targetRef`). La fiecare eveniment `wheel`, ținta se calculează din ținta anterioară (nu din vederea curentă), ancorată în punctul de sub cursor:
  - factor: `Math.exp(-deltaPx * 0.0022)`, unde `deltaPx = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY`;
  - cu `e.ctrlKey` (pinch pe trackpad): `Math.exp(-e.deltaY * 0.012)`;
  - scala rămâne în [1, 8] și trece prin `clampTransform`.
- O buclă `requestAnimationFrame` apropie vederea curentă de țintă: `alpha = 1 - Math.exp(-dt / 90)` (dt în ms), aplicat pe `scale`, `left`, `top`. Se oprește când diferențele scad sub 0,001 la scală și 0,05 la `left`/`top`; atunci pune exact ținta și face commit.

### 3. Inerție la pan
- În timpul pan-ului, păstrează ultimele eșantioane `{ t, x, y }` din ultimele 100 ms.
- La ridicarea degetului (pan cu `moved === true`, fără pinch), viteza = deplasarea din eșantioane / timp (px/ms). Dacă `Math.hypot(vx, vy) > 0.25`, pornește inerția:
  - pe cadru: deplasare `v * dt`, apoi `v *= Math.exp(-dt / 325)`;
  - când `clampTransform` taie mișcarea pe o axă, viteza pe axa aceea devine 0;
  - oprire sub 0,02 px/ms, apoi commit.
- Pinch-ul nu are inerție. După pinch, la ridicarea ultimului deget, doar commit.

### 4. `prefers-reduced-motion`
Fără inerție; rotița aplică ținta direct, fără animație.

### 5. „Tu” prin tragere (`RouteMap.tsx`, `YouChip.tsx`)
- Prop nou în `RouteMap`: `onMoveFrom?: (p: { x: number; y: number }) => void`. Fără el, nimic din secțiunea asta nu apare (`/dev/*` rămân la fel).
- Prop nou `topLeftExtra?: ReactNode`. `RouteMap` randează în `absolute top-3 left-3 z-40 flex items-center gap-2` (cu `data-map-ui`): întâi `topLeftExtra`, apoi `<YouChip>` dacă există `onMoveFrom`. `MapScreen` își mută grupul de azi (Legendă, Punct de întâlnire) în `topLeftExtra` și scoate div-ul propriu de la `top-3 left-3`.
- **`YouChip`**: un buton-pastilă cu contur negru, cât butoanele vecine (`size-11` pe telefon, cu text de la `md`). Conține punctul „Tu” (același desen ca markerul: cerc negru cu margine albă) și textul „Tu” (vizibil de la `md`). `aria-label` „Mută poziția ta”. Gest cu Pointer Events (merge și pe iPhone; nu folosi HTML5 drag and drop, nu merge pe touch):
  - `pointerdown`: `setPointerCapture`, ține poziția de start;
  - după 4 px de mișcare: tragerea începe; apare o „fantomă” cu punctul „Tu”, `position: fixed`, centrată sub deget și ridicată cu 28 px, ca degetul să nu o acopere; harta nu face pan;
  - `pointerup` peste hartă: `RouteMap` transformă `clientX/clientY` în coordonate de hartă cu aceeași formulă ca `handleTap` (din `viewRef`), le limitează la [0, 100] și cheamă `onMoveFrom(p)`. În afara hărții sau la `pointercancel`: nimic;
  - **apăsare fără tragere**: intră în modul „alege locul”. `RouteMap` arată sus pe hartă o bandă cu aceleași clase ca banda de punct de întâlnire din `MapScreen` (`absolute inset-x-3 top-3 z-50 … bg-foreground … text-background`), cu textul „Atinge harta unde ești” și butonul „Anulează”. Următoarea atingere pe hartă cheamă `onMoveFrom(p)` și iese din mod. `Escape` sau „Anulează” ies fără schimbare.
- **Markerul „Tu” de pe hartă** se poate trage la fel: primește `data-map-ui`, `pointer-events-auto`, o zonă de atingere de 44 × 44 px (punctul rămâne de 16 px) și aceeași logică de tragere (fantomă, drop, `onMoveFrom`). O atingere scurtă pe el nu face nimic.
- Cât durează tragerea, săgeata de drum și distanța din card rămân cele vechi; se recalculează după drop.

### 6. Click pe hartă
- `MapScreen.handleMapClick`: rămâne doar ramura de punct de întâlnire (`meetup.mode === "picking"`); `setStart(p)` dispare de acolo. Mutarea vine din `onMoveFrom`, care face ce făcea înainte ramura scoasă (oprește mersul dacă e pornit, apoi `setStart(p)`).
- `MissionsScreen`: `onMapClick` dispare; în locul lui, `onMoveFrom={(p) => { if (walk.walking) walk.stop(); setStart(p); }}`.
- Poziția mutată se salvează ca acum (T-027), deci „Tu” rămâne în același loc pe /map, /missions și /hunts.

Criterii de acceptare:
- [ ] Desktop: un pas de rotiță mărește harta lin, cu cel mult ~25% pe pas, și punctul de sub cursor rămâne pe loc. Rotiri repetate se adună fără sacadări.
- [ ] Trackpad: pinch-ul cu două degete e lin și urmărește degetele.
- [ ] Telefon: pan-ul urmărește degetul fără întârziere; o tragere rapidă continuă cu inerție și se oprește lin, fără să treacă de marginea hărții.
- [ ] Pinch pe telefon: lin, fără salturi la ridicarea degetelor.
- [ ] „Centrează”, „Vezi toată harta”, alegerea unui prieten sau loc se animă ca înainte (tranziția CSS).
- [ ] Un click sau o atingere pe hartă nu mai mută „Tu” (nici pe /map, nici pe /missions sau /hunts).
- [ ] Tragi chip-ul „Tu” pe hartă și dai drumul: „Tu” apare exact unde ai lăsat fantoma (vârful ei), drumul și distanța se recalculează.
- [ ] Apeși chip-ul fără să tragi: apare banda „Atinge harta unde ești”; atingerea hărții mută „Tu”; „Anulează” iese.
- [ ] Tragi direct punctul „Tu” de pe hartă: se mută la fel.
- [ ] Punctul de întâlnire se alege în continuare prin atingerea hărții.
- [ ] Pe 390 px, în stânga sus încap Legendă, Punct de întâlnire și „Tu”, iar în dreapta sus butoanele de azi, pe un rând.
- [ ] `prefers-reduced-motion`: fără inerție și fără animația de zoom.
- [ ] `/dev/route` și `/dev/friends` neschimbate.
- [ ] `npm run lint` și `npx tsc --noEmit` trec fără erori.

Date de test: cele existente.
