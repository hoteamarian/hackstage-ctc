# T-006-fix: Atingerile pe butoane și pe card nu mai mută „Tu”
STATUS: GATA
Fișiere:
- `src/components/map/use-map-gestures.ts`
- `src/components/map/RouteMap.tsx`
- `src/components/map/FriendMarker.tsx`
- `AI_USAGE.md`
- `.ai/reports/T-006-fix-taps-on-map-ui.md`

Ce am făcut:
- În `use-map-gestures.ts` am adăugat la începutul `onPointerDown` și al `onWheel` verificarea `if (e.target instanceof Element && e.target.closest("[data-map-ui]")) return;` (fără `preventDefault`, captură sau tap).
- În `RouteMap.tsx` am pus atributul `data-map-ui` pe containerul butoanelor din dreapta-sus și pe cardul de jos, și am eliminat `onPointerDown={(e) => e.stopPropagation()}` de pe acestea.
- În `FriendMarker.tsx` am pus `data-map-ui` pe varianta `<button>` și am eliminat `onPointerDown={(e) => e.stopPropagation()}`, păstrând varianta `<span>` `pointer-events-none` fără `data-map-ui`.
- Am rulat `npm run lint` și `npm run build` (trec fără erori) și am repornit `npm run dev`.

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] `/dev/friends`: tap pe IO / VL în card → se schimbă prietenul, iar „Tu” rămâne pe loc (select-ul „Pornești de la” nu trece pe „Punct ales pe hartă”). (implementat cu `data-map-ui` pe card, neverificat interactiv în browser)
- [ ] Tap pe un prieten de pe hartă → devine cel ales, iar „Tu” nu se mută. (implementat cu `data-map-ui` pe `<button>` din `FriendMarker.tsx`, neverificat interactiv în browser)
- [ ] `/dev/route`: „Toată harta” / „Drumul” / „Centrează” nu mută punctul de plecare. (implementat cu `data-map-ui` pe containerul butoanelor, neverificat interactiv în browser)
- [ ] Tap pe o zonă goală a hărții mută în continuare „Tu”; pan, pinch și rotița merg ca înainte; rotița deasupra cardului nu face zoom. (implementat prin verificarea `[data-map-ui]` la începutul `onPointerDown` și `onWheel`, neverificat interactiv în browser)
- [x] Fișiere atinse doar din lista permisă. (`git status` verificat)

Cum testez:
1. Deschide `http://localhost:3000/dev/friends` (sau `http://192.168.88.126:3000/dev/friends` pe iPhone).
2. Apasă `IO` / `VL` în cardul de jos → prietenul ales se schimbă, iar „Tu” rămâne la Intrare nord (select-ul „Pornești de la” rămâne pe `Intrare nord`).
3. Apasă pe un cerc de prieten direct pe hartă → devine cel ales, iar „Tu” nu se mută.
4. Dă scroll cu rotița deasupra cardului → harta nu face zoom; pe o zonă goală a hărții, tap mută „Tu”, iar drag/pinch/rotița merg normal.
5. Deschide `http://localhost:3000/dev/route` și apasă „Toată harta” / „Drumul” / „Centrează” → punctul de plecare nu se mută.

Întrebări / probleme:
- Niciuna.

REVIEW: OK (Claude, 12 dec). Lint și `tsc` trec; `data-map-ui` pe card, pe butoanele din dreapta-sus și pe prietenii care se pot atinge; `useMapGestures` le ignoră la `pointerdown` și `wheel`. `stopPropagation` rămas în `onClick` e inofensiv.
