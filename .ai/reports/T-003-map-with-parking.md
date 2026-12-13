# T-003: Harta cu parcarea și stația de autobuz (pinii existenți se păstrează)
STATUS: GATA
Fișiere:
- `scripts/build-map.mjs` (creat)
- `scripts/migrate-pins-v2.mjs` (creat)
- `assets/map/nibiru-2026-original.webp` (mutat din `public/map/nibiru-2026.webp`)
- `public/map/nibiru-2026-campus.webp` (generat)
- `src/data/map.ts` (modificat)
- `src/data/map-pins.json` (copiat din `external-sources/harta/map-pins.json` și migrat la v2)
- `src/data/map-catalog.ts` (comentariul la `statie-autobuz`)
- `src/components/map/editor/use-editor-pins.ts` (cheie `map-editor:pins:v2` + migrare din v1)
- `package.json` (scripturile `map:build` și `map:migrate`)
- `AI_USAGE.md`
- `.ai/reports/T-003-map-with-parking.md`

Ce am făcut:
- Am copiat `external-sources/harta/map-pins.json` peste `src/data/map-pins.json` și am mutat `public/map/nibiru-2026.webp` în `assets/map/nibiru-2026-original.webp`.
- Am creat `scripts/build-map.mjs` (`sharp` eșantionează `(1357, 1342)` → `rgb(167, 252, 136)` pentru legendă și `(2683, 358)` → `rgb(163, 254, 142)` pentru titlu/logo, acoperind exact dreptunghiurile `{ x: 170, y: 600, width: 1160, height: 1416 }` și `{ x: 2730, y: 130, width: 830, height: 270 }`) și am generat `public/map/nibiru-2026-campus.webp` (3840 × 2016).
- Am actualizat `src/data/map.ts` la v2 (`MAP_IMAGE`, `MAP_CROP` pe toată imaginea, `MAP_CROP_V1`, `MapPinsFile` `version: 2`, `migratePinV1`, `MAP_WIDTH_M = 1137`), comentariul din `src/data/map-catalog.ts` și `use-editor-pins.ts` (cheie `map-editor:pins:v2`, migrare automată din `v1` cu păstrarea `v1` neatinsă).
- Am creat și rulat `scripts/migrate-pins-v2.mjs` (toți cei 25 de pini convertiți la `version: 2`; verificare idempotentă OK) și am rulat `npm run lint` și `npm run build` (trec fără erori).

Criterii de acceptare:
- [x] `npm run map:build` generează `public/map/nibiru-2026-campus.webp`; legenda din stânga, „GARA COSTINESTI”, titlul și logo-ul NIBIRU nu se mai văd; parcarea, heliportul și stația de autobuz se văd. (verificat vizual în `public/map/nibiru-2026-campus.webp`; valorile inițiale ale dreptunghiurilor acoperă curat fără margini vizibile)
- [x] `npm run map:migrate` convertește `map-pins.json` (v1 → v2) și listează pinii.
- [ ] În `/dev/map-editor`, harta arată tot campusul; toți pinii puși înainte stau pe aceleași clădiri ca înainte (ex. „A” pe Arena, „B” pe Central Stage), atât cei din fișier, cât și cei din `localStorage`. (migrarea e implementată și verificată matematic pe cele 25 de coordonate, neverificat vizual în browser)
- [ ] Pinul BUS se poate muta pe stația de autobuz din parcare; „Exportă” dă `version: 2`. (implementat în `use-editor-pins.ts`, neverificat interactiv în browser)
- [ ] `localStorage["map-editor:pins:v1"]` rămâne neatins. (implementat în `loadInitialClientPins` și `resetToFile`, neverificat în DevTools browser)
- [x] `npm run build` și `npm run lint` trec; fișiere atinse doar din lista permisă.

Cum testez:
1. Pornește `npm run dev` și deschide `http://localhost:3000/dev/map-editor`.
2. Verifică vizual că harta arată tot campusul (inclusiv PARCARE, HELIPORT, STATIE AUTOBUZ în stânga-sus, fără legendă sau titlu).
3. Verifică în DevTools → Application → Local Storage: dacă există `map-editor:pins:v1`, apare și `map-editor:pins:v2`, iar `v1` rămâne neschimbat; pinii (ex. A pe Arena, B pe Central Stage) stau pe aceleași clădiri. Dacă testezi din fișierul migrat, șterge `map-editor:pins:v1` și `v2` sau apasă „Resetează”.
4. Mută pinul `BUS` pe „STATIE AUTOBUZ” în stânga-sus (parcare) și verifică „Exportă” → JSON-ul descărcat are `"version": 2` și `"crop": { "x": 0, "y": 0, "width": 3840, "height": 2016 }`.

Întrebări / probleme:
- Niciuna. Valorile finale ale dreptunghiurilor din `scripts/build-map.mjs`: legendă `{ x: 170, y: 600, width: 1160, height: 1416 }` (`rgb(167, 252, 136)`), titlu/logo `{ x: 2730, y: 130, width: 830, height: 270 }` (`rgb(163, 254, 142)`).

REVIEW: OK (Claude, 12 dec). Imaginea campus curată (legendă și titlu acoperite fără margini), migrare corectă (arena 47/78,4 → 67,4/82,7), cheia v1 păstrată. De făcut de Sebi: BUS pe stația din parcare, verifică H și PR, apoi exportă și înlocuiește map-pins.json.
