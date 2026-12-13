# T-030: Buton „Centrează pe mine” pe hartă și la misiuni
Prioritate: P0
Scop: pe /map, /missions și /hunts ai mereu un buton care te aduce la poziția ta, cu zoom. /map arată doar locurile (scene, baruri, standuri, facilități) și prietenii, fără misiuni; misiunile apar doar în tab-ul Misiuni.

Fișiere permise:
- `src/components/map/RouteMap.tsx`

Nu atinge: `MapScreen.tsx`, `MissionsScreen.tsx`, `fit-view.ts`, `use-map-gestures.ts`, `src/data/*`, `/dev/*`.

Context: /map nu randează azi nicio misiune (`MissionPin` și zona de hunt sunt doar în `MissionsScreen`). Așa rămâne: nu muta nimic din misiuni pe /map.

Specificație (doar în `coverMode`, adică `fill && initialView === "map"`; în afara lui totul rămâne identic):
- Buton nou **„Centrează pe mine”**, mereu vizibil în bara din dreapta sus, primul după `topRightExtra`:
  - iconița `LocateFixed`, `aria-label` „Centrează pe mine”, textul vizibil de la `md`;
  - `onClick`: `e.stopPropagation(); setFocusPoint({ x: from.x, y: from.y, radiusM: 120 }); setOverview(false); reset();`
  - aceleași clase ca butoanele vecine (`variant="secondary" size="sm"`, `className="size-11 px-0 md:h-9 md:w-auto md:px-4"`).
- Butonul vechi „Centrează” (cel cu `showCenter`): în `coverMode` apare doar când `viewMode === "route"` (recentrează drumul). În afara `coverMode`, neschimbat.
- Butonul „Toată harta / Mărește” (din T-029):
  - se vede când `coverMode && viewMode === "map"`; nu mai depinde de `focusPoint`;
  - `const showingOverview = overview && focusPoint === null;`
  - text și `aria-label`: `showingOverview ? "Mărește harta" : "Vezi toată harta"`; iconițele rămân `ZoomIn` / `ZoomOut`;
  - `onClick`: `e.stopPropagation(); setFocusPoint(null); setOverview(!showingOverview); reset();`
- Butonul cu ținta: textele devin „Vezi drumul” (în loc de „Drumul”) și „Vezi toată harta” (în loc de „Toată harta”), și în `aria-label`. Comportamentul rămâne cel din T-029.
- Poziția nu urmărește mersul: dacă „Tu” se mișcă după ce ai apăsat, harta rămâne unde era până apeși din nou.

Criterii de acceptare:
- [ ] /map, /missions, /hunts: „Centrează pe mine” se vede mereu. După ce muți harta sau alegi un prieten, apăsarea pune „Tu” în centrul zonei vizibile de deasupra cardului, cu zoom de aproximativ 120 m în jur.
- [ ] După „Centrează pe mine”, „Vezi toată harta” arată harta întreagă, iar „Mărește harta” revine la harta pe tot ecranul.
- [ ] Pe /map nu apare nicio misiune, niciun pin de misiune (cercurile mari cu inițialele sponsorului: OC, NB, LM…) și nicio zonă de hunt. Apar locurile din catalog (inclusiv standurile S1–S3) și prietenii.
- [ ] Pe telefon, butoanele din dreapta sus încap pe un rând fără să acopere bara de sus a cardului.
- [ ] `/dev/route` și `/dev/friends` neschimbate.
- [ ] `npm run lint` și `npx tsc --noEmit` trec fără erori.

Date de test: cele existente.
