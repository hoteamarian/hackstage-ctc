# T-004: Drumul până la destinație pe telefonul fanului (simulat)
STATUS: GATA
Fișiere:
- `src/components/map/locations.ts`
- `src/components/map/fit-view.ts`
- `src/components/map/use-simulated-walk.ts`
- `src/components/map/HotColdMeter.tsx`
- `src/components/map/RouteMap.tsx`
- `src/app/dev/route/page.tsx`
- `AI_USAGE.md`
- `.ai/reports/T-004-route-to-destination.md`

Ce am făcut:
- Am creat `locations.ts` (`PlacedLocation`, `getLocations`, `getLocation` din `MAP_CATALOG` + `src/data/map-pins.json`), `fit-view.ts` (funcția pură `fitView` și `fullMapView` cu `sMin = max(1, MAP_ASPECT / Av)` și clamp pe `[100 - 100*scale, 0]`) și `use-simulated-walk.ts` (animație liniară `requestAnimationFrame` cu throttle la 100 ms, `begin`/`reset`, curățare la unmount).
- Am implementat `HotColdMeter.tsx` (praguri > 200 m Rece, 50–200 Călduț, 15–50 Cald, < 15 Fierbinte; pastilă + bară cu 4 segmente, `role="status"`, `aria-live="polite"`) și `RouteMap.tsx` (viewport `4/5`, linie punctată SVG `--primary`, `PinMarker` selectat, punct „Tu ești aici” cu puls `prefers-reduced-motion`, zoom recalculat doar la schimbarea `toId` sau toggle „Toată harta” ↔ „Drumul”, `onArrive` apelat o singură dată sub 15 m, click pe hartă → `onMapClick`).
- Am creat pagina `/dev/route` (`src/app/dev/route/page.tsx`) cu selectoare pentru destinație/start, „Pornește” / „Resetează” și cadrul de telefon (390 px) cu toast la sosire.
- Am rulat `npm run lint` și `npm run build` (trec fără erori).

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] Pe `/dev/route`, la 390 px, harta e mărită pe drumul Intrare nord → Central Stage, fără margini goale; linia punctată roz le unește; „Tu ești aici” pulsează. (implementat în `RouteMap.tsx` și `fit-view.ts`, neverificat vizual în browser)
- [ ] Distanța și minutele apar sub hartă; indicatorul e „Rece” la start. (implementat cu `distanceM`/`walkMinutes` și `HotColdMeter`, neverificat în browser)
- [ ] „Pornește”: punctul merge lin spre destinație în ~10 s, distanța scade, indicatorul trece prin Rece → Călduț → Cald → Fierbinte; la sosire apare „Ai ajuns” și toast-ul, o singură dată. (implementat în `use-simulated-walk.ts` + `RouteMap.tsx`, neverificat interactiv în browser)
- [ ] Schimbi destinația în „Stație autobuz”: harta se mută lin pe noul drum. (implementat cu tranziție CSS `duration-500 ease-out-quart`, neverificat în browser)
- [ ] „Toată harta” arată toată imaginea; „Drumul” revine la zoom. (implementat cu `fullMapView`/`fitView`, neverificat în browser)
- [ ] Click pe hartă mută „Tu ești aici” acolo. (implementat prin `onMapClick`, neverificat în browser)
- [ ] `fitView` nu se recalculează la fiecare pas al mersului (harta nu „tremură” în timpul mersului). (verificat în `RouteMap.tsx`: `view` depinde de `zoomAnchor.from`, actualizat doar la schimbarea `toId` sau la „Drumul”, neverificat vizual în browser)
- [x] Fișiere atinse doar din lista permisă; fără culori hex. (`git status` și căutare `#...` verificate; `src/data/*`, `MapBase.tsx`, `PinMarker.tsx` nu au fost modificate în acest task)

Cum testez:
1. Pornește `npm run dev` și deschide `http://localhost:3000/dev/route`.
2. Verifică în telefonul de 390 px drumul implicit „Intrare nord” → „NIBIRU Central Stage”: harta e mărită fără margini goale, linia punctată roz le unește, punctul negru cu inel alb pulsează, sub hartă apare distanța în m + minute și indicatorul „Rece”.
3. Apasă „Pornește” → verifică mișcarea lină în ~10 s, scăderea distanței, trecerea prin Rece → Călduț → Cald → Fierbinte, iar sub 15 m afișarea „Ai ajuns” și a toast-ului „Ai ajuns la NIBIRU Central Stage” o singură dată.
4. Schimbă „Destinație” în „Stație autobuz” → verifică tranziția lină pe noul drum.
5. Apasă „Toată harta” și apoi „Drumul” → verifică comutarea între vedere completă și zoom pe drum.
6. Dă click oriunde pe hartă → verifică mutarea punctului „Tu ești aici” și actualizarea distanței.

Întrebări / probleme:
- Niciuna. (`src/data/map-pins.json` avea modificări locale anterioare acestui task și nu a fost modificat în T-004.)

REVIEW: OK pe cod (Claude, 12 dec). fitView conform formulelor, zoom ancorat la start (nu se recalculează în mers), onArrive o dată pe destinație (se rearmează după ce pleci din zona de sosire: ok pentru demo-uri repetate), animație cu throttle 100 ms și curățare. De confirmat vizual de Sebi pe /dev/route (390 px).
