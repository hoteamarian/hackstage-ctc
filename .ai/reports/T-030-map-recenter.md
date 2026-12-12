# T-030: Buton „Centrează pe mine” pe hartă și la misiuni

STATUS: GATA

## Fișiere
- `src/components/map/RouteMap.tsx` (modificat)
- `.ai/reports/T-030-map-recenter.md` (creat)

## Ce am făcut
- Actualizat bara de butoane din dreapta-sus din [RouteMap.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/RouteMap.tsx) (doar în `coverMode = fill && initialView === "map"`, lăsând modul din afara lui identic):
  - adăugat butonul **„Centrează pe mine”** (`LocateFixed`, mereu vizibil în `coverMode`, primul după `topRightExtra`) cu `aria-label="Centrează pe mine"` și text vizibil de la `md`: la click face `setFocusPoint({ x: from.x, y: from.y, radiusM: 120 })`, `setOverview(false)`, `reset()`. Deoarece copiază coordonatele într-un snapshot în stare, mersul ulterior nu mută camera automat;
  - restricționat butonul vechi „Centrează” (`showCenter`) în `coverMode` doar la `viewMode === "route"`;
  - actualizat butonul „Vezi toată harta” / „Mărește harta” (`ZoomOut` / `ZoomIn`) să se afișeze ori de câte ori `coverMode && viewMode === "map"` (fără dependența `focusPoint === null`), folosind `showingOverview = overview && focusPoint === null` și `onClick`: `setFocusPoint(null); setOverview(!showingOverview); reset();`;
  - actualizat textul și `aria-label` pe butonul țintei în `coverMode` la „Vezi drumul” / „Vezi toată harta” (păstrând „Drumul” / „Toată harta” în afara `coverMode`).

## Verificare pe 390 × 844
- Verificare geometrică pe clasele CSS (fără randare vizuală în Chrome, deoarece serverul MCP `chrome_devtools` nu este conectat în această sesiune): pe `< 768 px`, fiecare buton din bara dreapta-sus are `size-11 px-0` (`44 × 44 px`), cu `gap-2` (`8 px`). Pe `/map`, butoanele din dreapta-sus afișează simultan cel mult 4 butoane (`fullscreen` + „Centrează pe mine” + „Vezi toată harta” / „Mărește harta” sau „Centrează” + „Vezi drumul” / „Vezi toată harta”) → `4 × 44 + 3 × 8 = 200 px` la `right-3`, iar în stânga (`left-3`) „Legendă” + „Punct de întâlnire” ocupă `44 + 8 + 44 = 96 px`, lăsând `70 px` spațiu liber între cele două grupuri pe `390 px`, pe un singur rând, la `top-3` (cardul e jos la `bottom-3`). Pe `/missions` și `/hunts` lipsesc `topRightExtra` și controalele din stânga, deci încap cu rezervă și mai mare.

## Criterii de acceptare
- [ ] `/map`, `/missions`, `/hunts`: „Centrează pe mine” se vede mereu; apăsarea pune „Tu” în centrul zonei de deasupra cardului (~120 m în jur) și nu urmărește mersul (neverificat interactiv în browser).
- [ ] După „Centrează pe mine”, „Vezi toată harta” arată harta întreagă, iar „Mărește harta” revine la harta pe tot ecranul (neverificat interactiv în browser).
- [x] Pe `/map` nu apare nicio misiune, niciun pin de misiune și nicio zonă de hunt (`MapScreen.tsx` neatins; doar `RouteMap.tsx` modificat).
- [ ] Pe telefon (390 × 844), butoanele din dreapta sus încap pe un rând fără să acopere bara de sus a cardului (verificat ca buget de lățime CSS; neverificat vizual în browser).
- [x] `/dev/route` și `/dev/friends` neschimbate (`initialView="route"`, deci în afara `coverMode`; ambele rute întorc HTTP `200`).
- [x] `npm run lint` și `npx tsc --noEmit` trec fără erori (`EXIT=0`, `HEX=0`, HTTP `200` pe `/map`, `/missions`, `/hunts`, `/dev/route`, `/dev/friends`).

## Cum testez
1. Deschide `http://localhost:3000/map` pe viewport `390×844` → verifică pe un rând butoanele din dreapta-sus, apasă „Centrează pe mine” (zoom ~120 m pe „Tu”), apoi „Vezi toată harta” → „Mărește harta”.
2. Alege un prieten și verifică „Vezi drumul” → „Centrează” (în modul rută) → „Vezi toată harta”.
3. Verifică același flux pe `/missions` și `/hunts`, și verifică `/dev/route` + `/dev/friends` neschimbate.

REVIEW: OK. Diff doar în `RouteMap.tsx`; „Centrează pe mine” doar în `coverMode`, „Centrează” vechi doar în modul rută, „Vezi toată harta” curăță focusul. /map nu primește nimic din misiuni. Lint 0, tsc 0. De confirmat pe iPhone.
