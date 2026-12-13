# T-024: Harta se centrează și face zoom pe ce alegi
Prioritate: P0
Scop: când alegi un prieten, un loc, un pin, punctul de întâlnire sau o misiune, harta se centrează pe el cu zoom (în zona de deasupra cardului), ca să vezi clar unde e. La treasure hunt, harta se centrează pe zona fiecărui indiciu nou. Tab-ul „Misiuni” rămâne activ și pe `/hunts`.

Bug-ul: pe `/map` harta stă pe vederea întreagă (`initialView="map"`), iar alegerea unei ținte nu mută vederea. Un prieten mic, pe harta întreagă, sau ascuns sub card, nu se vede.

Fișiere permise:
- `src/components/map/RouteMap.tsx` (modificare)
- `src/components/map/MapScreen.tsx` (modificare)
- `src/components/missions/MissionsScreen.tsx` (modificare)
- `src/components/nav.ts` (modificare, doar `match` la „Misiuni”)

Nu atinge: `use-map-gestures.ts`, `fit-view.ts`, restul fișierelor. Fără librării noi.

Specificație:

1. `RouteMap.tsx`, prop nou, opțional: `focus?: { key: string | number; x: number; y: number; radiusM?: number } | null`.
   - Când `focus.key` se schimbă într-o valoare nenulă (tiparul „ajustezi starea în timpul randării”, cu `prevFocusKey`, ca la `prevTargetKey`), calculezi și ții în stare `focusView`:
     - `r = focus.radiusM ?? 120`;
     - `dx = r / MAP_WIDTH_M * 100`, `dy = r / MAP_HEIGHT_M * 100`;
     - `focusView = fitAboveCard([{ x: x − dx, y: y − dy }, { x: x + dx, y: y + dy }], effectiveAspect, viewportHeightPx, cardReservePx, bottomInsetPct, { padding: 0.05, maxScale: 6 })`.
   - `baseView` folosește `focusView` când există, înaintea restului logicii. Când se schimbă `baseView`, `useMapGestures` anulează deja vederea mutată de user, iar tranziția existentă din `MapBase` (`transition-[left,top,width] duration-500`) animează mutarea. Nu adăuga altă animație.
   - `focusView` se recalculează când se schimbă `cardReservePx`, `effectiveAspect` sau `viewportHeightPx`, ca să rămână deasupra cardului după ce cardul se deschide (ține în stare punctul și raza, nu doar vederea, și calculează `focusView` cu `useMemo`).
   - Butonul „Centrează” golește focusul (punctul ținut în stare devine `null`), apoi face `reset()` ca acum.
   - `focusView` se golește și când `target` devine `null` și nu există `focus`.
   - Fără `focus` (prop lipsă sau `null`), comportamentul rămâne exact ca acum.
2. `MapScreen.tsx`:
   - stare `focusReq: { key: number; x: number; y: number; radiusM?: number } | null` și un helper `focusOn(p, radiusM?)` care crește `key` (un contor) la fiecare apel, deci și un tap repetat pe același prieten recentrează;
   - apelează `focusOn` în toate locurile în care userul alege:
     - un prieten: din card, din listă sau tap pe markerul lui de pe hartă;
     - un loc: tap pe pin sau din legenda `MapLegend`;
     - punctul de întâlnire, când îl selectezi sau îl plasezi.
     Caută handler-ele existente (de ex. `selectPlace`, selecția prietenului din `useFriendFinder`, `switchFocus`) și pune apelul acolo, cu poziția **de acum** a țintei;
   - trimite `focus={focusReq}` la `RouteMap`;
   - nu recentra când „Tu” merge sau când prietenul se mișcă singur: centrarea se face doar la alegere.
3. `MissionsScreen.tsx`:
   - la fel, `focusReq` + `focusOn`;
   - `selectMission(id)` → `focusOn(locul misiunii)`, cu raza implicită;
   - în Treasure hunt: când hunt-ul pornește, când se trece la pasul următor (după „Spre indiciul următor”) și când se cumpără indiciul extra, `focusOn(centrul zonei, raza zonei în metri × 1,3)`. Detectează schimbarea cu o cheie `${started}-${step}-${hint}` ținută în stare (tiparul de ajustare în timpul randării), ca să meargă și după reîncărcare;
   - trimite `focus={focusReq}` la `RouteMap`.
4. `nav.ts`, „Misiuni”: `match: (p) => starts("/missions")(p) || starts("/hunts")(p) || p.startsWith("/m/")`.

Criterii de acceptare:
- [ ] Pe `/map`, tap pe un prieten (din card sau de pe hartă) → harta se mută lin pe el cu zoom, deasupra cardului, iar markerul se vede clar. Al doilea tap pe același prieten, după ce ai mutat harta, recentrează.
- [ ] Tap pe un pin sau pe un loc din legendă → centrare și zoom pe loc.
- [ ] Punctul de întâlnire selectat sau plasat → centrare pe pin.
- [ ] Când „Tu” merge sau prietenul se mișcă, harta nu sare singură.
- [ ] „Centrează” revine la vederea de dinainte, cu ruta sau harta întreagă, ca acum.
- [ ] Pe `/missions`, tap pe un pin sau pe un rând din listă → centrare pe locul misiunii, deasupra cardului deschis.
- [ ] Pe `/hunts`, „Pornește hunt-ul” → harta se mută pe zona pasului 1 și o încadrează. „Spre indiciul următor” → pe zona nouă. „Indiciu extra” → pe zona mai mică.
- [ ] Pe `/hunts`, tab-ul „Misiuni” din meniu e activ.
- [ ] Pe iPhone, după centrare, pinch și pan merg normal.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Raport: `.ai/reports/T-024-focus-on-select.md`.
