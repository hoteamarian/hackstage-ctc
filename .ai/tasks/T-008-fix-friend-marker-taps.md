# T-008-fix: Click pe un prieten de pe hartă nu mai mută „Tu”
Prioritate: P0
Scop: click sau tap pe **orice** prieten de pe hartă (inclusiv cel ales) nu mai mută punctul „Tu” și nu pornește pan.

Cauza: prietenul ales (ținta) e randat de `FriendMarker` fără `onClick`, ca `<span>` cu `pointer-events-none` și fără `data-map-ui`. Click-ul trece prin el pe hartă, `useMapGestures` îl ia drept tap, iar `onMapClick` mută „Tu” sub prieten. Pe PC se vede imediat, pentru că prietenul ales (Andrei) e cel mai mare cerc de pe hartă și primul pe care dai click.

Fișiere permise: `src/components/map/FriendMarker.tsx`, `AI_USAGE.md`, `.ai/reports/T-008-fix-friend-marker-taps.md`.
Nu atinge: alte fișiere.

## Specificație
- `FriendMarker`: varianta fără `onClick` (`<span role="img">`) **nu** mai are `pointer-events-none` și primește `data-map-ui`, deci atingerea e oprită de `useMapGestures` și nu face nimic (cursor implicit, nu `cursor-pointer`).
- Varianta cu `onClick` (`<button>`) rămâne cum e (`data-map-ui`, `cursor-pointer`).
- Restul claselor nu se schimbă.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] `/dev/friends` pe PC: click pe Andrei (ales) → nu se întâmplă nimic; „Tu” rămâne pe loc, select-ul „Pornești de la” nu trece pe „Punct ales pe hartă”.
- [ ] Click pe Ioana / Vlad pe hartă → devin cei aleși, „Tu” nu se mută; apoi click pe ei (acum aleși) → nimic.
- [ ] Click pe o zonă goală a hărții mută în continuare „Tu”; drag, rotiță, pinch merg ca înainte.
- [ ] Fișiere atinse doar din lista permisă.
