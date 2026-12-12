# T-008: Drumul pe alei cu A*
STATUS: GATA
Fișiere:
- `src/components/map/pathfinding.ts` (creat)
- `src/components/map/RouteMap.tsx` (modificat)
- `src/components/map/friends.ts` (modificat)
- `src/components/map/use-chase-walk.ts` (modificat)
- `src/components/map/use-simulated-walk.ts` (modificat)
- `AI_USAGE.md`
- `.ai/reports/T-008-astar-on-paths.md`

Ce am făcut:
- Am implementat `pathfinding.ts` (`RoutePath`, `findPath`, `pathWalkMinutes`, `pointAlong`): graful din `getPathGraph()` (179 noduri, 204 muchii) se construiește leneș o singură dată; capetele se agață de cea mai apropiată muchie în metri (`snap`), cazurile directe (`≤ 25 m`, graf gol sau fără drum) și același segment sunt tratate separat, iar A* cu `MinHeap` și euristica `distanceM` elimină punctele consecutive sub 0,5 m.
- Am actualizat `RouteMap.tsx` să calculeze `findPath`, să deseneze `<polyline>` pe alei (`strokeLinejoin="round"`, `fill="none"`), să folosească `path.lengthM` și `pathWalkMinutes`, să rețină `path.points` în `zoomAnchor` și să afișeze automat „Centrează” când „Tu” sau ținta iese din zona vizibilă (`0,03 ≤ fx ≤ 0,97`, `0,03 ≤ fy ≤ (H - rezerva cardului)/H`).
- Am actualizat `friends.ts` cu cache pe modul (`cycleCache` pe `friend.id`) și mers pe `findPath` / `pointAlong`, `use-chase-walk.ts` să urmărească ținta mobilă pas cu pas pe `findPath` cu oprire sub 10 m pe `route.lengthM`, și `use-simulated-walk.ts` să meargă de-a lungul drumului A*.
- Am rulat `npm run lint` și `npm run build` (trec fără erori) și am repornit `npm run dev`.

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] `/dev/route`, Intrare nord → Central Stage: linia urmează aleile (are coturi), nu taie prin clădiri; metrii sunt mai mulți decât în linie dreaptă; „Pornește” merge pe linie. (implementat în `pathfinding.ts`, `RouteMap.tsx`, `use-simulated-walk.ts`, neverificat vizual în browser)
- [ ] Intrare nord → Stație autobuz: drumul trece prin parcare, pe drumul desenat. (implementat, neverificat vizual în browser)
- [ ] Intrare nord → Arena (pinul e la 86 m de cea mai apropiată alee): drumul merge pe alei, iar ultima bucată e o linie dreaptă până la pin. (implementat cu `snap` + segment final `qTo → to`, neverificat vizual în browser)
- [ ] Tot drumul încape în cadru la încărcare, deasupra cardului. (implementat prin `fitView(zoomAnchor.points, ...)` cu `points = path.points`, neverificat vizual în browser)
- [ ] `/dev/friends`: prietenii merg pe alei între opriri; „Mergi spre Andrei” urmează aleile și se oprește lângă el; când el iese din cadru, apare „Centrează”. (implementat în `friends.ts`, `use-chase-walk.ts` și `RouteMap.tsx`, neverificat interactiv în browser)
- [ ] Două puncte la mai puțin de 25 m: linie dreaptă, fără ocol. (implementat în `findPath` la `directDist <= 25`, neverificat interactiv în browser)
- [x] Fișiere atinse doar din lista permisă. (`git status` și căutare `#...` verificate; `src/data/*`, `paths.ts`, editorul nu au fost modificate)

Cum testez:
1. Deschide `http://localhost:3000/dev/route`:
   - La „Intrare nord” → „NIBIRU Central Stage”, verifică că linia punctată roz are coturi urmând aleile albe și nu taie prin clădiri, iar tot drumul încape deasupra cardului. Apasă „Pornește” → punctul „Tu” merge pe alei.
   - Schimbă destinația în „Stație autobuz” → drumul trece prin parcare pe graful desenat.
   - Schimbă destinația în „NIBIRU Arena” → drumul merge pe alei și se termină cu segmentul drept spre pin.
   - Dă tap foarte aproape de destinație (< 25 m) → linie dreaptă, fără ocol.
2. Deschide `http://localhost:3000/dev/friends`:
   - Așteaptă ~40 s ca Andrei să plece spre Bar Central → merge pe alei; dacă iese din zona vizibilă de deasupra cardului, apare butonul „Centrează”.
   - Apasă „Mergi spre Andrei” → punctul „Tu” urmărește aleile și se oprește sub 10 m cu toast „Ai ajuns la Andrei”.

Întrebări / probleme:
- Niciuna.

REVIEW: OK (Claude, 12 dec). A* corect: capetele se agață de cea mai apropiată muchie (proiecție în metri), noduri virtuale S/G, euristică admisibilă, min-heap, cazurile directe (≤ 25 m, graf gol, fără drum) și același segment. `RouteMap` desenează polilinia, distanța/minutele/indicatorul pe `lengthM`, încadrează toate punctele drumului, „Centrează” apare când un capăt iese din cadru. Prietenii (drumuri precalculate pe prieten) și „Tu” (drum recalculat la fiecare pas) merg pe alei. Sebi: pe telefon merge.
Bug găsit de Sebi pe PC (nu ține de T-008, venea din T-006): click pe prietenul ales mută „Tu” → T-008-fix.
