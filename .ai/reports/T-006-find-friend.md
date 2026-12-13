# T-006: Găsește-ți prietenul (distanța până la un prieten, pe harta 2D)
STATUS: GATA
Fișiere:
- `src/components/map/friends.ts` (creat)
- `src/components/map/use-friends.ts` (creat)
- `src/components/map/use-chase-walk.ts` (creat)
- `src/components/map/FriendMarker.tsx` (creat)
- `src/components/map/locations.ts` (`nearestLocation` adăugat)
- `src/components/map/RouteMap.tsx` (generalizat cu `RouteTarget`, `extraMarkers`, `cardTop`, `arrivedLabel`)
- `src/app/dev/route/page.tsx` (adaptat la prop `target`)
- `src/app/dev/friends/page.tsx` (creat)
- `AI_USAGE.md`
- `.ai/reports/T-006-find-friend.md`

Ce am făcut:
- Am creat datele deterministe ale celor 4 prieteni (`friends.ts`: Andrei, Ioana, Vlad și Maria cu `sharing: false`, decalaje fixe ±1,2 %, `DEMO_SPEED_MPS = 10`, `friendPosition`) și hook-urile `use-friends.ts` (interval 500 ms, pauză) și `use-chase-walk.ts` (urmărire țintă mobilă la 100 ms cu `DEMO_SPEED_MPS × 1,5`, oprire automată sub 10 m, `begin`/`stop`/`reset`).
- Am implementat `FriendMarker.tsx` (cerc cu inițiale pe tokeni, `size-8` / `size-10` când e selectat, puls discret la `walking`) și am adăugat `nearestLocation` în `locations.ts`.
- Am generalizat `RouteMap.tsx` pe `target: RouteTarget | null`, cu `extraMarkers`, `cardTop`, `arrivedLabel`, `zoomAnchor` legat de `target.key` (fără sărituri când ținta se mișcă; reîncadrat la „Centrează” / „Drumul”) și stare goală „Alege un prieten”.
- Am adaptat `/dev/route` la `target` și am creat `/dev/friends` cu selecția prietenilor în `cardTop` (tap pe Maria → toast, fără schimbare selecție), comenzi complete și layout identic cu `/dev/route`.
- Am rulat `npm run lint` și `npm run build` (trec fără erori) și am verificat absența culorilor hex și a `Math.random`.

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] `/dev/friends`: la încărcare se văd „Tu” (Intrare nord) și Andrei (lângă Central Stage) deasupra cardului, cu linia punctată între ei; cardul arată „Andrei”, „lângă …”, metri, minute și indicatorul. (implementat, neverificat vizual în browser)
- [ ] Prietenii se mișcă singuri; distanța și indicatorul se actualizează; încadrarea **nu** sare la fiecare mișcare; „Centrează” reîncadrează pe pozițiile curente. (implementat cu `zoomAnchor` pe `target.key`, neverificat interactiv în browser)
- [ ] Schimbarea prietenului din card reîncadrează pe noul prieten. Maria nu apare pe hartă și nu poate fi aleasă (toast). (implementat, neverificat interactiv în browser)
- [ ] „Mergi spre Andrei”: punctul „Tu” îl urmărește, indicatorul trece spre „Fierbinte”, toast „Ai ajuns la Andrei” o singură dată. (implementat în `use-chase-walk.ts` + `RouteMap.tsx`, neverificat interactiv în browser)
- [ ] Pauza oprește prietenii; reîncărcarea paginii arată aceleași poziții de start (fără `Math.random`). (verificat în cod: zero `Math.random` și `elapsedMs` inițial `0`, neverificat interactiv în browser)
- [ ] `/dev/route` merge exact ca înainte. (adaptat la `target` cu `PinMarker`, neverificat interactiv în browser)
- [ ] Pe iPhone (`http://192.168.88.126:3000/dev/friends`) harta ocupă ecranul, rândul de prieteni din card se poate atinge. (implementat cu butoane `size-11` și `RouteMap fill`, neverificat pe telefon)
- [x] Fișiere atinse doar din lista permisă. (`git status` și căutare `#...` / `Math.random` verificate)

Cum testez:
1. Pe desktop, deschide `http://localhost:3000/dev/friends`:
   - Verifică la încărcare „Tu” la Intrare nord, „AN” (Andrei) lângă Central Stage, linia punctată roz, iar în card: rândul `AN / IO / VL / MA` (Maria estompată cu `EyeOff`), „Andrei”, „lângă NIBIRU Central Stage”, distanța și indicatorul.
   - Așteaptă ~40 s (sau urmărește celelalte cercuri Ioana/Vlad): prietenii se mișcă, distanța și `detail` („merge spre …”) se actualizează fără să sară camera. Apasă „Centrează” după un gest/mișcare → reîncadrează pe pozițiile curente.
   - Apasă `IO` / `VL` din card sau direct pe hartă → reîncadrează pe noul prieten. Apasă `MA` → apare toast „Maria nu-și arată locația acum.”, selecția nu se schimbă.
   - Apasă „Mergi spre Andrei” → „Tu” îl urmărește pe Andrei, indicatorul ajunge la „Fierbinte”, apare toast „Ai ajuns la Andrei” o singură dată și mersul se oprește.
   - Apasă „Prietenii se mișcă” → devine „Prietenii stau pe loc” și prietenii îngheață. Dă reload (`F5`) → aceleași poziții de start.
2. Verifică `http://localhost:3000/dev/route` → funcționează identic cu înainte.
3. Pe iPhone: `http://192.168.88.126:3000/dev/friends` → harta pe tot ecranul, rândul de prieteni din card ușor de atins.

Întrebări / probleme:
- Niciuna. Serverul `npm run dev` rulează în fundal pe portul `3000`.

REVIEW: FIX (Claude, 12 dec). Lint și `tsc` trec, fără `Math.random`, fără hex, fișiere doar din lista permisă. Datele, mișcarea deterministă, urmărirea și `RouteMap` generic sunt corecte.
De reparat (T-006-fix):
- Tap pe butoanele de peste hartă (prietenii din card, prietenii de pe hartă, „Toată harta”, „Centrează”) e prins și de `useMapGestures` (listener nativ pe viewport + `setPointerCapture`); `stopPropagation` din React vine prea târziu. Efect: „Tu” sare sub buton, iar click-ul poate fi pierdut. Problema exista din T-005 pe `/dev/route`.
Observații (nu blochează):
- „Centrează” apare doar după un gest; dacă prietenul iese din cadru mergând, nu există un semn. De rezolvat în T-008 (drumul pe alei schimbă oricum încadrarea).
- Toast-ul „Ai ajuns la …” apare și când prietenul trece pe lângă tine fără să-l urmărești. E ok pentru demo.
