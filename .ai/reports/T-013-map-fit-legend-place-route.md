# T-013: Harta întreagă pe ecran, pini mai mici, legendă și drum până la orice pin

STATUS: GATA

## Fișiere
- `src/components/map/RouteMap.tsx`
- `src/components/map/PinMarker.tsx`
- `src/components/map/MapLegend.tsx`
- `src/components/map/use-place-target.tsx`
- `src/components/map/use-friend-finder.tsx`
- `src/components/map/MapScreen.tsx`
- `.ai/reports/T-013-map-fit-legend-place-route.md`
- `AI_USAGE.md`

## Ce am făcut
- În [RouteMap.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/RouteMap.tsx) am adăugat `initialView` (`"route"` | `"map"`), încadrarea `fitAboveCard` pentru toată harta deasupra cardului, `onViewScale` (rotunjit la 0,1), butoane compacte `size-11` cu iconițe pe mobil în dreapta-sus (`LocateFixed`, `Maximize2`, `Route`), și cardul pliabil (`collapsible`, mâner centrat `aria-expanded`, stare pliată pe un rând cu insignă cald/rece și buton `Navigation` pentru `onPrimaryAction`, auto-extindere când există `cardBody`).
- În [PinMarker.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/PinMarker.tsx) am adăugat prop-ul `size?: "sm" | "md"` (implicit `"md"`), micșorând bulina și vârful în `"sm"` păstrând zona de atingere `min-h-8 min-w-8`.
- Creat [MapLegend.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapLegend.tsx) (buton „Legendă” compact pe telefon și `Sheet` cu simbolurile hărții + locurile grupate pe `CATEGORY_ORDER` cu distanțe pe alei prin `findPath`) și [use-place-target.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/use-place-target.tsx).
- În [use-friend-finder.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/use-friend-finder.tsx) am adăugat opțiunea `you?: { pos, stop }` astfel încât poziția, `snoozed` și `onArrive` folosesc urmărirea unică de pe `/map` fără a afecta `/dev/friends`.
- În [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx) am unificat urmărirea într-un singur `useChaseWalk`, am legat `focus: "friend" | "meetup" | "place"`, tap pe pini (`size = scale < 2 ? "sm" : "md"`), selecția din legendă, toast-ul „Ai ajuns la {nume}” și butoanele compacte pe mobil în stânga-sus.

## Criterii de acceptare
- [x] `npm run build` și `npm run lint` trec.
- [ ] iPhone, `/map`: la încărcare se vede toată harta pe lățime, deasupra cardului pliat (un rând); pinii mici nu se acoperă unul pe altul.
- [ ] Pinch și rotița fac zoom; peste 2× pinii revin la mărimea normală. „Drumul” încadrează drumul curent, „Toată harta” revine.
- [ ] Mânerul desface și pliază cardul; harta se recentrează deasupra lui. Butonul cu `Navigation` din cardul pliat pornește mersul.
- [ ] Tap pe pinul „A” → drum pe alei până la Arena, cu cardul „NIBIRU Arena · Scene”, distanța și indicatorul; „Mergi spre NIBIRU Arena” duce „Tu” acolo, cu toast la sosire.
- [ ] „Legendă” arată simbolurile și locurile pe categorii, cu distanțe; tap pe un loc face același lucru ca tap pe pin.
- [ ] Prietenii, punctul de întâlnire și prompturile merg ca înainte; „Tu” nu sare când schimbi ținta (prieten ↔ pin ↔ loc).
- [ ] `/dev/route`, `/dev/friends` și editorul merg ca înainte.
- [x] Fișiere atinse doar din lista permisă (fără hex).

## Cum testez
1. Deschide `/map` pe desktop (`http://localhost:3000/map`) sau pe iPhone (`http://192.168.88.126:3000/map`).
2. Verifică la încărcare că se vede toată harta deasupra cardului pliat pe un rând cu pinii în mărime mică (`sm`) și butoane iconiță în colțurile de sus.
3. Fă zoom (pinch sau scroll) peste 2× și verifică revenirea pinilor la `md`; comută „Drumul” ↔ „Toată harta”.
4. Apasă mânerul / rândul cardului pentru a-l desface și plia, apoi butonul rotund cu `Navigation` pentru a porni mersul.
5. Apasă pinul `A` (NIBIRU Arena) și verifică ruta pe alei, cardul și toast-ul la sosire; testează și deschiderea „Legendă” + selectarea unui loc din listă.
6. Verifică schimbarea țintei între prieten, punct de întâlnire și loc fără ca „Tu” să sară, plus `/dev/route` și `/dev/friends`.

## Întrebări / probleme
- Criteriile interactive în browser și pe iPhone necesită verificare manuală.

REVIEW: OK (Claude, 12 dec). Lint și `tsc` trec; `/map`, `/dev/route`, `/dev/friends`, `/dev/map-editor` răspund 200. `initialView="map"` încadrează toată harta deasupra cardului și nu mai mută camera la schimbarea țintei; cardul pliabil (mâner, rând compact, buton de navigare) se desface singur la `cardBody`; butoanele din dreapta-sus sunt doar iconițe pe telefon. `PinMarker size="sm"` sub 2×, editorul neschimbat. Legenda (simboluri, locuri pe categorii cu distanțe) și tap pe pin pun ținta pe loc. O singură urmărire în `MapScreen`, dată hook-ului de prieteni prin `you`.
Observații (nu blochează): pragurile cald/rece din cardul pliat sunt copiate din `HotColdMeter` (de ținut sincron); pinul locului ales e desenat și în lista de pini, și ca țintă (cel ales e deasupra).
