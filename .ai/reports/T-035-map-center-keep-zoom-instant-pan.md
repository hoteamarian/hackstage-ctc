# T-035: „Centrează” păstrează zoom-ul; pan-ul pe telefon răspunde instant
STATUS: GATA

Fișiere:
- `src/components/map/fit-view.ts` (adăugat `centerOnView`)
- `src/components/map/use-map-gestures.ts` (înlocuit `gesturing` cu `activeRef`, adăugat `centerOn`, `writeLayout`, `applyFrame` cu `translate3d`, `settle`, `commitView` cu reflow și `rectRef` citit la `pointerdown` / `wheel`)
- `src/components/map/RouteMap.tsx` (butonul „Centrează” din `coverMode` cheamă `centerOn(from.x, from.y, Math.max(1, MAP_ASPECT / effectiveAspect))`, `showingOverview` include `!adjusted`, clasă fixă cu `will-change-transform` și `transition-[left,top,width] duration-500 ease-out-quart`, cursor `cursor-grab active:cursor-grabbing`)
- `test/fit-view.test.ts` (nou, 4 teste unitare pentru `centerOnView`)

Ce am făcut:
1. Am adăugat `centerOnView(x, y, scale, viewportAspect, bottomInsetPct)` în `src/components/map/fit-view.ts` pentru a centra `(x, y)` deasupra cardului păstrând scara clampată în `[1, 8]`.
2. În `src/components/map/use-map-gestures.ts`, am eliminat `gesturing`/`setGesturing` și `applyView`, introducând `activeRef`, `layoutRef`, `rectRef`, `writeLayout`, `applyFrame`, `settle`, `commitView` și `centerOn(x, y, minScale)`. Pan-ul și inerția la scară constantă scriu exclusiv `transition = "none"` și `transform = translate3d(...)`, cu `getBoundingClientRect()` citit o singură dată la `pointerdown` / `wheel`, și cu `useLayoutEffect` de protecție la re-randări externe.
3. În `src/components/map/RouteMap.tsx`, butonul „Centrează” din `coverMode` folosește `centerOn(from.x, from.y, Math.max(1, MAP_ASPECT / effectiveAspect))` fără a modifica `focusPoint` sau `overview`, `showingOverview` devine `overview && focusPoint === null && !adjusted`, iar layer-ul păstrează mereu clasa de tranziție + `will-change-transform`.
4. Am creat `test/fit-view.test.ts` și am verificat cu `pnpm lint`, `pnpm typecheck`, `pnpm test` și cereri HTTP `200` către `/app/harta`, `/app/misiuni` și `/app/comoara`.

Criterii de acceptare:
- [ ] `/app/harta` pe telefon (neputut verifica vizual/tactil fără browser automat sau iPhone):
  - mărești cu pinch, tragi harta deoparte, apeși „Centrează”: harta alunecă la „Tu” și zoom-ul rămâne identic;
  - la fel după zoom-out parțial;
  - la fel pe `/app/misiuni` și `/app/comoara`.
- [ ] Din „Vezi toată harta”, „Centrează” mărește la zoom-ul de start, pe „Tu”, iar butonul de alături spune „Vezi toată harta” (de confirmat vizual pe dispozitiv; logica `centerOn(..., Math.max(1, MAP_ASPECT / effectiveAspect))` și `showingOverview = overview && focusPoint === null && !adjusted` este implementată și verificată prin cod + `centerOnView` în `test/fit-view.test.ts`).
- [ ] Pan pe telefon: harta urmează degetul din primul cadru după pragul de 6 px, fără alunecare sau întârziere. Inerția și pinch-ul merg ca înainte (de confirmat pe telefon; `setGesturing` eliminat și `applyFrame` folosește `translate3d` + `rectRef` din `pointerdown`).
- [ ] Desktop: rotița, tragerea cu mouse-ul, „Vezi toată harta”, „Vezi drumul”, focusul pe prieten sau loc sunt animate ca înainte (de confirmat în browser la 1440 px).
- [ ] Tap pe pin sau pe prieten funcționează; tragerea lui „Tu” funcționează (de confirmat în browser/telefon; pragul 6 px / 300 ms și `data-map-ui` au rămas neschimbate).
- [ ] Nu apare niciun salt la ridicarea degetului (trecerea de la `transform` la `left`/`top`) (de confirmat pe telefon; `commitView` și `settle` fac reflow `void layer.offsetWidth` cu `transition = "none"` înainte de a reseta `transition = ""`).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 19 fișiere / 175 teste trecute, inclusiv `test/fit-view.test.ts` 4/4).

Cum testez:
- **Telefon (390 px, ex. `http://192.168.88.126:3000/app/harta`):**
  1. Deschide `/app/harta`, fă pinch-zoom in (ex. ~3×), trage harta departe de „Tu” — verifică că harta urmărește degetul din prima, fără întârziere și fără salt la ridicare (inclusiv după inerție).
  2. Apasă „Centrează” (dreapta sus): harta alunecă pe „Tu” păstrând exact zoom-ul curent.
  3. Fă zoom-out parțial (între `coverView` și zoom-ul anterior), trage harta, apasă „Centrează”: zoom-ul rămâne cel parțial.
  4. Apasă „Vezi toată harta”, apoi „Centrează”: harta mărește la zoom-ul de start pe „Tu”, iar butonul de alături revine la „Vezi toată harta”.
  5. Verifică tap pe un pin / prieten și tragerea markerului „Tu”.
  6. Repetă pașii 1–3 pe `/app/misiuni` și `/app/comoara`.
- **Desktop (1440 px, `http://localhost:3000/app/harta`):**
  1. Folosește rotița mouse-ului pentru zoom, trage harta cu click stânga, apasă „Centrează”, „Vezi toată harta”, selectează un loc/prieten și apasă „Vezi drumul” / „Centrează drumul” — verifică că toate tranzițiile sunt line și fără salt.

Întrebări / probleme:
- Nu am browser automat în această sesiune; verificarea interactivă/vizuală pe telefon (390 px) și desktop (1440 px) trebuie făcută manual de Sebi.

REVIEW: OK. Fix mic la review: în `useLayoutEffect`, comparația `layer.style.left !== `${L.left}%`` era aproape mereu falsă-pozitivă (browserul rotunjește procentele la citire), deci fiecare re-randare din alte surse (prietenii, la 500 ms) rescria layout-ul în timpul pan-ului; acum compară numeric cu `parseFloat` și toleranța 0,01. lint, typecheck, test (175/175) trec; /app/harta, /app/misiuni, /app/comoara răspund 200. De confirmat de Sebi pe iPhone: pan-ul, inerția, „Centrează” cu zoom-ul păstrat.
