# T-029: Harta umple tot ecranul, „Toată harta” micșorează

STATUS: GATA

## Fișiere
- `src/components/map/fit-view.ts` (modificat)
- `src/components/map/RouteMap.tsx` (modificat)
- `.ai/reports/T-029-map-cover.md` (creat)

## Ce am făcut
- Adăugat în [fit-view.ts](file:///c:/Hackathon/hackstage-ctc/src/components/map/fit-view.ts) funcția exportată `coverView(viewportAspect, cx, cy, bottomInsetPct = 0)`, care calculează `scale = Math.max(1, MAP_ASPECT / viewportAspect)` și întoarce `clampView(scale, cx, cy, viewportAspect, bottomInsetPct)`.
- Actualizat [RouteMap.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/RouteMap.tsx):
  - definit `FESTIVAL_CENTER` din `MAP_CROP_V1` și `MAP_CROP` (rezultă `{ x: 69.22, y: 59.99 }`, centrul zonei scenelor);
  - adăugat `coverMode = fill && initialView === "map"` și starea `overview` (inițial `false`);
  - în `baseView` (ramura `viewMode === "map" || !zoomAnchor`, cazul `initialView === "map"`), când `coverMode && !overview` apelează `coverView(effectiveAspect, FESTIVAL_CENTER.x, FESTIVAL_CENTER.y, bottomInsetPct)`, iar altfel păstrează `fitAboveCard(FULL_MAP_POINTS, ..., { padding: 0 })`;
  - la primirea unui `focus` nenul (`focusKey !== prevFocusKey`), resetează `setOverview(false)` ca după „Centrează” harta să revină pe tot ecranul;
  - adăugat butonul din bara dreapta-sus (vizibil doar când `coverMode && viewMode === "map" && focusPoint === null`) care comută `overview` și apelează `reset()`: `ZoomOut` + „Toată harta” când `overview === false`, `ZoomIn` + „Mărește” când `overview === true`;
  - butonul existent „Drumul / Toată harta” apelează și `setOverview(true)` când trece din modul rută în „Toată harta”, lăsând „Drumul” neschimbat.

## Criterii de acceptare
- [ ] iPhone (390 × 844), `/map`: harta acoperă tot spațiul dintre header și tab-uri, fără benzi gri; scenele din dreapta centrate (neverificat vizual în browser — serverul MCP `chrome_devtools` nu este conectat în această sesiune).
- [ ] `/missions` și `/hunts`: la fel; cardul stă peste hartă și harta se vede dedesubt (neverificat vizual în browser).
- [ ] „Toată harta” arată harta întreagă; „Mărește” revine la harta pe tot ecranul (neverificat interactiv în browser).
- [ ] Apeși pe un prieten sau un loc: harta face zoom pe el (T-024 neschimbat). „Centrează” te întoarce la harta pe tot ecranul (neverificat interactiv în browser).
- [ ] Când alegi o țintă pe `/map`, „Drumul” arată traseul, iar din modul rută „Toată harta” arată harta întreagă (neverificat interactiv în browser).
- [ ] Pan-ul sus/jos și stânga/dreapta merge până la marginea hărții, fără gol (neverificat interactiv în browser).
- [ ] Desktop 1440 px: harta arată practic ca înainte (neverificat vizual în browser; la aspect lat `MAP_ASPECT / viewportAspect` este aproape `1`).
- [x] `/dev/route` și `/dev/friends` neschimbate (`initialView="route"` păstrat, fără modificări în paginile `/dev` sau `use-map-gestures.ts`; ambele rute întorc HTTP `200`).
- [x] `npm run lint` și `npx tsc --noEmit` trec fără erori (`EXIT=0`, `HEX=0`, HTTP `200` pe `/map`, `/missions`, `/hunts`, `/dev/route`, `/dev/friends`).

## Cum testez
1. Deschide `http://localhost:3000/map` pe viewport `390×844` → verifică harta pe toată înălțimea fără benzi gri, centrată pe zona scenelor; testează butonul „Toată harta” (întoarce harta întreagă) și „Mărește” (revine la cover).
2. Repetă pe `/missions` și `/hunts` (cu cardul restrâns jos peste hartă).
3. Pe `/map`, alege un prieten (zoom T-024), apasă „Drumul” → apoi „Toată harta” (arată harta întreagă), apoi „Mărește” și „Centrează”.
4. Verifică și pe `1440×900` + `/dev/route` și `/dev/friends`.

## Întrebări / probleme
- Verificarea vizuală pe viewport `390 × 844` în Chrome nu a putut fi rulată automat deoarece serverul MCP `chrome_devtools` nu este conectat în această sesiune.
- Notă de implementare conform specificației: `coverView` pasează `bottomInsetPct` către `clampView`, iar la `FESTIVAL_CENTER.y ≈ 60`, `top = 50 - cy = -10%`, ceea ce face ca pe verticală harta să coboare până la `~90%` din înălțimea containerului (trecând pe sub cea mai mare parte a cardului de jos). De confirmat vizual pe `390 × 844` dacă marginea de `12 px` de sub card lasă o fâșie gri sau arată curat.

REVIEW: OK, cu un fix mic făcut la review. Lint 0, tsc 0, /map, /missions, /hunts, /dev/route, /dev/friends 200. Fix (Claude, `coverView`): pe telefon, centrul vertical ~60 lăsa o bandă gri de ~10% sub hartă (problema semnalată în raport). Acum `top` nu coboară sub `100 - hPct`, deci harta ajunge până jos; pe desktop centrul pe scene se păstrează cât încape. De confirmat pe iPhone.
