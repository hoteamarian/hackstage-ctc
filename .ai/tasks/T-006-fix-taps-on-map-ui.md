# T-006-fix: Atingerile pe butoane și pe card nu mai mută „Tu”
Prioritate: P0
Scop: un tap pe un buton de peste hartă (cardul cu prietenii, „Toată harta”, „Centrează”, un prieten de pe hartă) face doar acțiunea butonului; „Tu” nu se mai mută acolo, iar harta nu pornește pan.

Cauza: `useMapGestures` ascultă `pointerdown` nativ pe viewport și face `setPointerCapture` pentru orice atingere din interior. `onPointerDown={(e) => e.stopPropagation()}` din React nu ajută: React își rulează handler-ele la rădăcina documentului, după ce evenimentul nativ a trecut deja prin viewport. Așa că un tap pe un prieten din card devine și tap pe hartă (`onMapClick` → „Tu” sare sub card), iar captura poate muta click-ul de pe buton pe viewport.

Fișiere permise: `src/components/map/use-map-gestures.ts`, `src/components/map/RouteMap.tsx`, `src/components/map/FriendMarker.tsx`, `AI_USAGE.md`, `.ai/reports/T-006-fix-taps-on-map-ui.md`.
Nu atinge: alte fișiere. Fără librării noi.

## Specificație
- `use-map-gestures.ts`: la începutul `onPointerDown` **și** al `onWheel`: dacă `e.target` e un `Element` și `e.target.closest("[data-map-ui]")` există, `return` (fără `preventDefault`, fără captură, fără tap).
- `RouteMap.tsx`: `data-map-ui` pe containerul butoanelor din dreapta-sus și pe card. Scoate `onPointerDown={(e) => e.stopPropagation()}` de pe ele (nu mai sunt necesare).
- `FriendMarker.tsx`: `data-map-ui` pe varianta `<button>` (prietenii care se pot atinge pe hartă). Scoate `onPointerDown` cu `stopPropagation`. Varianta `<span>` (fără `onClick`) rămâne `pointer-events-none`, fără `data-map-ui`.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] `/dev/friends`: tap pe IO / VL în card → se schimbă prietenul, iar „Tu” rămâne pe loc (select-ul „Pornești de la” nu trece pe „Punct ales pe hartă”).
- [ ] Tap pe un prieten de pe hartă → devine cel ales, iar „Tu” nu se mută.
- [ ] `/dev/route`: „Toată harta” / „Drumul” / „Centrează” nu mută punctul de plecare.
- [ ] Tap pe o zonă goală a hărții mută în continuare „Tu”; pan, pinch și rotița merg ca înainte; rotița deasupra cardului nu face zoom.
- [ ] Fișiere atinse doar din lista permisă.
