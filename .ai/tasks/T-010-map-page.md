# T-010: Pagina `/map`, ce vede fanul în demo
Prioritate: P0
Scop: tab-ul „Hartă” (`/map`) arată harta oficială pe tot ecranul, sub header și deasupra tab bar-ului: locurile din festival (pini), prietenii, „Tu ești aici”, drumul pe alei până la prietenul ales și cardul cu distanța, indicatorul cald/rece și „Confirmă întâlnirea”. Fără comenzi de dezvoltator; `/dev/friends` rămâne pentru teste.

**Se face după T-009** (folosește întâlnirea și urmărirea stabilă de acolo).

Fișiere permise:
- noi: `src/components/map/use-friend-finder.tsx`, `src/components/map/MapScreen.tsx`, `src/app/map/page.tsx`
- modificare: `src/components/map/RouteMap.tsx` (doar două props noi), `src/app/dev/friends/page.tsx` (mutat pe hook, comportament identic)
- `AI_USAGE.md`, `.ai/reports/T-010-map-page.md`

Nu atinge: header, tab bar, footer (footer-ul e deja ascuns pe `/map`), `pathfinding.ts`, `friends.ts`, datele. Fără librării noi, fără hex.

## Specificație

### 1. `use-friend-finder.tsx`: logica scoasă din `/dev/friends`
Tot ce e acum în `src/app/dev/friends/page.tsx` (după T-009), mai puțin layout-ul și comenzile, se mută într-un hook:
```ts
useFriendFinder({ start: MapPoint, paused?: boolean }) → {
  pos, walking, begin, stop, reset,           // „Tu” și urmărirea
  selectedFriend, target, extraMarkers,       // pentru RouteMap
  cardTop, cardBody,                          // rândul de prieteni; corpul cardului în timpul întâlnirii (sau undefined)
  onArrive, meeting, resetMeetings,
}
```
`/dev/friends` folosește hook-ul și arată exact ca înainte (aceleași comenzi în coloana din stânga).

### 2. `RouteMap.tsx`: două props noi
- `cardActions?: ReactNode`: rândul de butoane de la finalul cardului implicit (sub `HotColdMeter`). Nu apare când se folosește `cardBody`.
- `cardClassName?: string`: clase în plus pe card (se aplică după cele implicite, cu `cn`).

### 3. `MapScreen.tsx` (client) și `src/app/map/page.tsx`
- `page.tsx` e componentă de server, cu `export const metadata = { title: "Hartă · Fan Pass · NIBIRU" }`, și randează `<MapScreen />`.
- `MapScreen`: un container `relative h-[calc(100dvh-var(--demo-band-h)-4rem-var(--tabbar-h))] w-full` cu `RouteMap fill`.
- „Tu” pornește de la `intrare-nord`. Tap pe hartă mută „Tu” (îl folosim în demo ca să arătăm alt punct de plecare).
- **Pinii locurilor** (`getLocations()`) apar pe hartă sub prieteni, prin `extraMarkers` (alături de prietenii din hook), cu `PinMarker` neselectat. `PinMarker` e un `<button>`: fiecare pin se pune într-un `<div data-map-ui className="contents">`, ca atingerea pe pin să nu mute „Tu” (pe desktop rămâne eticheta cu numele la hover, ca în editor). Fără alte acțiuni pe pini.
- **`cardActions`:** butonul principal „Mergi spre {prenume}” (`begin`), pe toată lățimea. Cât timp mergi, butonul devine „Oprește” (`variant="secondary"`). E dezactivat dacă nu e ales niciun prieten sau dacă e o întâlnire în curs.
- **Cardul pe ecrane late (≥ 768 px):** `cardClassName = "md:inset-x-auto md:left-4 md:bottom-4 md:w-[380px]"` (pe desktop, harta e pe toată lățimea, iar cardul stă în stânga-jos).
- Fără titlu de pagină vizibil și fără alte comenzi. Butoanele „Toată harta” / „Drumul” / „Centrează” rămân în dreapta-sus.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] `/map` pe telefon (sau DevTools 390 × 844): harta umple spațiul dintre header și tab bar, fără scroll pe pagină; cardul e jos, cu prietenii, distanța, indicatorul și „Mergi spre Andrei”.
- [ ] Se văd pinii locurilor, prietenii care își arată locația, „Tu” la Intrare nord și drumul pe alei până la Andrei.
- [ ] „Mergi spre Andrei” → „Tu” merge pe alei, butonul devine „Oprește”; la sosire apare „Confirmă întâlnirea”, apoi check-ul.
- [ ] Pe desktop: harta pe toată lățimea, cardul de 380 px în stânga-jos, fără footer.
- [ ] `/dev/friends` merge exact ca înainte.
- [ ] Fișiere atinse doar din lista permisă.

Notă pentru integrare: `/map` e a noastră; în aplicația lui Marian se leagă din tab bar-ul Fan Pass-ului. Confirmarea întâlnirii poate da puncte prin `addPoints`, dacă e de acord.
