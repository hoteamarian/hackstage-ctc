# T-002: Editorul de pini pe harta oficială (2D)
STATUS: GATA
Fișiere:
- `src/components/map/categories.ts`
- `src/components/map/MapBase.tsx`
- `src/components/map/PinMarker.tsx`
- `src/components/map/editor/use-editor-pins.ts`
- `src/components/map/editor/PinList.tsx`
- `src/components/map/editor/PinEditor.tsx`
- `src/app/dev/map-editor/page.tsx`
- `AI_USAGE.md`
- `.ai/reports/T-002-map-pin-editor.md`

Ce am făcut:
- Am creat `categories.ts` (`CATEGORY_LABEL`, `CATEGORY_CLASS`, `CATEGORY_ORDER` cu tokeni din temă), `MapBase.tsx` (decupajul `MAP_CROP` pe `public/map/nibiru-2026.webp` cu proporții păstrate și strat overlay pentru pini) și `PinMarker.tsx` (pastilă + vârf la `left: x%`, `top: y%`, etichetă la hover/select, `cursor-grab`/`cursor-grabbing`, țintă minimă 32×32 px).
- Am implementat `use-editor-pins.ts` cu `useSyncExternalStore` pe `localStorage["map-editor:pins:v1"]` (fallback la `src/data/map-pins.json`, `place`, `remove`, `resetToFile`, `exportFile` ordonat după `MAP_CATALOG` și rotunjit cu `clampPct`).
- Am construit `PinList.tsx` (filtre pe categorii cu `Segmented`, locații nepuse primele, drag HTML5, click pentru selecție, buton „Scoate”) și `PinEditor.tsx` (drop pe hartă, plasare prin click după selecție, mutare cu pointer capture fără sărituri, `Delete`/`Backspace`/`Escape`, „Exportă”, „Copiază JSON”, „Resetează”, coordonate sub hartă).
- Am adăugat pagina `/dev/map-editor` în `src/app/dev/map-editor/page.tsx` și am verificat `npm run lint` și `npm run build` (trec fără erori).

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] Harta arată doar zona festivalului (fără legenda din stânga, parcare, titlul „NIBIRU HARTA OFICIALA 2026”) și își păstrează proporțiile la orice lățime. (implementat în `MapBase.tsx`, neverificat vizual în browser)
- [ ] Tragi „NIBIRU Arena” din listă pe scena A de pe hartă → pinul „A” apare exact unde l-ai lăsat; rândul devine „Pus”, contorul crește. (implementat în `PinList.tsx` + `PinEditor.tsx`, neverificat interactiv în browser)
- [ ] Muți un pin cu mouse-ul: urmărește cursorul fără să sară; după reload rămâne unde l-ai lăsat. (implementat cu `setPointerCapture` + offset și `localStorage`, neverificat interactiv în browser)
- [ ] Selectezi un rând, apoi click pe hartă → pinul se pune acolo. (implementat, neverificat interactiv în browser)
- [ ] „Scoate” și `Delete` scot pinul; „Resetează” revine la `map-pins.json`. (implementat, neverificat interactiv în browser)
- [ ] „Exportă” descarcă `map-pins.json` în formatul `MapPinsFile`, cu x, y între 0 și 100, o zecimală, în ordinea catalogului. (implementat în `exportFile()` + `handleExport()`, neverificat interactiv în browser)
- [ ] Redimensionezi fereastra: pinii rămân pe aceleași locuri de pe hartă. (implementat prin coordonate `%` în overlay cu `aspect-ratio`, neverificat vizual în browser)
- [x] Fișiere atinse doar din lista permisă; nicio culoare hex în componente. (`git status` și căutare `#...` verificate)

Cum testez:
1. Pornește `npm run dev` și deschide `http://localhost:3000/dev/map-editor`.
2. Verifică vizual că harta afișează doar zona festivalului (fără legendă, parcare sau titlu).
3. Trage „NIBIRU Arena” din listă pe scena A de pe hartă → verifică pinul „A”, statusul „Pus” și contorul „1 din 24 puse”.
4. Selectează „NIBIRU Central Stage” cu click pe rând, apoi click pe scena B → verifică plasarea pinului „B”.
5. Trage un pin cu mouse-ul → verifică urmărirea fără salturi și coordonatele `x ... · y ...` sub hartă; reîncarcă pagina (`F5`) și verifică persistența.
6. Redimensionează fereastra între mobil și desktop → verifică păstrarea poziției pinilor și ordinea layout-ului (sub 1024 px harta sus, lista jos).
7. Apasă „Scoate” pe un rând pus, apoi selectează alt pin de pe hartă și apasă `Delete` → verifică ștergerea.
8. Apasă „Copiază JSON” (toast „JSON copiat”) și „Exportă” → verifică descărcarea `map-pins.json` în formatul `MapPinsFile` (ordine `MAP_CATALOG`, 1 zecimală). Apasă „Resetează” și confirmă → revine la `src/data/map-pins.json`.

Întrebări / probleme:
- Niciuna.

REVIEW: OK (Claude, 12 dec). Criteriile vizuale/interactive confirmate de Sebastian în browser. Fișiere doar din lista permisă, fără hex, snapshot stabil în `useSyncExternalStore`. De făcut de Sebi: pune pinii, „Exportă”, înlocuiește `src/data/map-pins.json`.
