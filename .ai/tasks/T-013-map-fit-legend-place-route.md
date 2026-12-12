# T-013: Harta întreagă pe ecran, pini mai mici, legendă și drum până la orice pin
Prioritate: P0
Scop: pe `/map` se vede de la început **toată harta**, deasupra unui card compact; pinii nu se mai suprapun la zoom mic; pinch, rotița și „Drumul” apropie harta. Butonul „Legendă” deschide lista locurilor, iar tap pe un pin (sau pe un loc din legendă) desenează drumul pe alei până acolo. Totul merge pe iPhone.

Problemele din captura lui Sebi (iPhone, `/map`): harta e tăiată (încadrarea pe drum o mărește), pinii de 32 px se suprapun, iar cardul ocupă aproape jumătate din ecran.

Fișiere permise:
- noi: `src/components/map/MapLegend.tsx`, `src/components/map/use-place-target.tsx`
- modificare: `src/components/map/RouteMap.tsx`, `src/components/map/PinMarker.tsx` (doar prop-ul `size`), `src/components/map/MapScreen.tsx`, `src/components/map/use-friend-finder.tsx` (doar opțiunea de la §5)
- `AI_USAGE.md`, `.ai/reports/T-013-map-fit-legend-place-route.md`

Nu atinge: `fit-view.ts`, `use-map-gestures.ts`, `pathfinding.ts`, editorul, `/dev/*` (trebuie să meargă ca înainte), datele. Fără librării noi, fără hex.

## Specificație

### 1. `RouteMap.tsx`
- **`initialView?: "route" | "map"`** (implicit `"route"`, adică comportamentul de acum). Cu `"map"`, încadrarea de bază e **toată harta**, în zona de deasupra cardului: `fitView([{x:0,y:0},{x:100,y:100}], availAspect, { padding: 0 })`, cu același calcul pe zona disponibilă ca la drum. Butonul din dreapta-sus comută „Drumul” ↔ „Toată harta”, iar schimbarea țintei **nu** mai mută camera în modul `"map"`.
- **`onViewScale?: (scale: number) => void`**: apelat când se schimbă `view.scale` (rotunjit la 0,1), ca pagina să poată micșora pinii.
- **Card pliabil: `collapsible?: boolean`** (implicit `false`). Cu `true`, cardul are sus un mâner (bară `h-1 w-10 rounded-full bg-separator`, centrată, buton cu `aria-expanded`), iar starea pornește **pliată**.
  - **Pliat:** un singur rând, cu numele țintei (`font-semibold`, trunchiat), „{m} m · {min} min” (`text-small text-muted-foreground`), insigna cald/rece (doar eticheta, fără bare) și un buton rotund `size-11` cu `Navigation` (lucide), care face acțiunea principală (`onPrimaryAction`, prop nou). `cardTop`, `cardActions` și `HotColdMeter`-ul complet nu apar.
  - **Desfăcut:** cardul de acum.
  - Un tap pe mâner sau pe rând (în afara butonului) comută. `cardBody` (prompturi, compunere, check) **desface automat** cardul.
  - Rezerva de jos pentru încadrare se măsoară ca acum, deci harta se recentrează singură când se pliază sau se desface.
- Butoanele din dreapta-sus devin compacte pe telefon: doar iconiță (`Maximize2` = „Toată harta”, `Route` = „Drumul”, `LocateFixed` = „Centrează”), `size-11`, rotunde, `variant="secondary"`, cu `aria-label`. Textul apare doar de la `md:` în sus.

### 2. `PinMarker.tsx`
Prop nou `size?: "sm" | "md"` (implicit `"md"`, adică exact ce e acum). `"sm"`: bulina `h-5 min-w-5 px-1 text-[10px]`, vârful `border-x-[3px] border-t-[4px]`, zona de atingere rămâne `min-h-8 min-w-8` (transparentă). Editorul nu se schimbă.

### 3. `MapLegend.tsx`
- Buton „Legendă” (`List` + text, `variant="secondary"`, `size="sm"`; pe telefon doar iconița, `size-11`, `aria-label="Legendă"`), pus în stânga-sus, lângă „Punct de întâlnire” (care devine și el doar iconiță pe telefon: `MapPinPlus`, `aria-label`).
- Deschide `Sheet` (dialogul centrat din `ui/sheet`) „Legendă”, cu:
  - simbolurile: „Tu ești aici” (punctul negru), prieten (cerc cu inițiale), punct de întâlnire (pin roz), drumul (linie punctată roz);
  - locurile pe categorii (`CATEGORY_ORDER`, titlu `CATEGORY_LABEL`), fiecare rând cu bulina `PinMarker` (`CATEGORY_CLASS` + `label`), numele și distanța pe alei de la „Tu” (`findPath`, `num`);
  - tap pe un loc → `onSelectPlace(id)` și dialogul se închide.

### 4. `use-place-target.tsx`
`usePlaceTarget()` → `{ placeId, setPlaceId, target }`; `target: RouteTarget` pentru locul ales: `key: "place:{id}"`, `name`, `detail` = `CATEGORY_LABEL`, `marker` = `PinMarker selected` (mărimea curentă).

### 5. `use-friend-finder.tsx`
Opțiune nouă `you?: { pos: MapPoint; stop: () => void }`. Dacă e dată, hook-ul **nu** își mai folosește propria urmărire: poziția, sosirea și snooze-ul se calculează din `you.pos`, iar `onArrive` oprește cu `you.stop()`. Fără opțiune (`/dev/friends`), comportamentul e identic.

### 6. `MapScreen.tsx`
- **Un singur „Tu”:** `MapScreen` ține o singură `useChaseWalk(start, punctul țintei active)` pentru prieten, pin de întâlnire sau loc, și o dă hook-ului de prieteni prin `you`. Al doilea `useChaseWalk` (`meetupWalk`) dispare; `switchFocus` rămâne (oprește și pornește din poziția curentă).
- `focus: "friend" | "meetup" | "place"`. **Tap pe un pin** (pinii devin `PinMarker` cu `onClick`, încă în `data-map-ui`) → `setPlaceId(id)` și `switchFocus("place")`. Tot așa din legendă. Alegerea unui prieten sau a chip-ului „Punct” scoate locul.
- Cât e ales un loc: pinul lui e `selected` (cu eticheta cu numele vizibilă), cardul arată numele, categoria, distanța, indicatorul și „Mergi spre {nume}”. La sosire: toast „Ai ajuns la {nume}”.
- `RouteMap` cu `initialView="map"`, `collapsible`, `onViewScale`, `onPrimaryAction` = acțiunea principală a țintei active („Mergi spre …” / „Oprește”).
- Pinii: `size = scale < 2 ? "sm" : "md"`. Prietenii rămân cum sunt.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] iPhone, `/map`: la încărcare se vede toată harta pe lățime, deasupra cardului pliat (un rând); pinii mici nu se acoperă unul pe altul.
- [ ] Pinch și rotița fac zoom; peste 2× pinii revin la mărimea normală. „Drumul” încadrează drumul curent, „Toată harta” revine.
- [ ] Mânerul desface și pliază cardul; harta se recentrează deasupra lui. Butonul cu `Navigation` din cardul pliat pornește mersul.
- [ ] Tap pe pinul „A” → drum pe alei până la Arena, cu cardul „NIBIRU Arena · Scene”, distanța și indicatorul; „Mergi spre NIBIRU Arena” duce „Tu” acolo, cu toast la sosire.
- [ ] „Legendă” arată simbolurile și locurile pe categorii, cu distanțe; tap pe un loc face același lucru ca tap pe pin.
- [ ] Prietenii, punctul de întâlnire și prompturile merg ca înainte; „Tu” nu sare când schimbi ținta (prieten ↔ pin ↔ loc).
- [ ] `/dev/route`, `/dev/friends` și editorul merg ca înainte.
- [ ] Fișiere atinse doar din lista permisă.
