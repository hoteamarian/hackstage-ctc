# T-005-fix: Harta pe tot ecranul telefonului, info jos, destinația mereu în cadru
STATUS: GATA
Fișiere:
- `src/components/map/fit-view.ts`
- `src/components/map/use-map-gestures.ts`
- `src/components/dev/PhoneFrame.tsx`
- `src/components/map/RouteMap.tsx`
- `src/app/dev/route/page.tsx`
- `AI_USAGE.md`
- `.ai/reports/T-005-fix-fullscreen-map.md`

Ce am făcut:
- Am actualizat `fit-view.ts` și `use-map-gestures.ts` cu `sMin = 1` (pentru a permite toată lățimea hărții în cadru portret), `fullMapView` la scara `1` centrată și centrare automată pe axele unde harta e mai mică decât viewport-ul.
- Am adăugat `bleed?: boolean` în `PhoneFrame.tsx` (ecran fără padding/scroll pe toată înălțimea de sub bara de stare, indicatorul home `z-10` peste conținut).
- Am adăugat `fill?: boolean` în `RouteMap.tsx`, măsurare `ResizeObserver` pentru viewport și card, calcul `fitView` pe zona de deasupra cardului (convertit în procente reale) și cardul plutitor jos (`absolute inset-x-3 bottom-3 md:bottom-6`, `bg-card/95 backdrop-blur-md`, `border-card-border`, `stopPropagation` la `onPointerDown`).
- Am actualizat `/dev/route` să afișeze `PhoneFrame bleed` + `RouteMap fill` pe desktop și hartă pe tot ecranul sub header (`h-[calc(100dvh-var(--demo-band-h)-4rem-var(--tabbar-h))]`) cu titlul și comenzile dedesubt pe telefon (`< 768 px`).
- Am verificat `npm run lint` și `npm run build` (trec fără erori) și am repornit `npm run dev`.

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] În cadrul de iPhone, harta umple tot ecranul sub bara de stare; cardul cu nume, distanță și indicator stă jos, peste hartă. (implementat cu `PhoneFrame bleed` + `RouteMap fill`, neverificat vizual în browser)
- [ ] Intrare nord → Central Stage: la încărcare se văd ambele (punctul și pinul „B”), deasupra cardului, cu linia punctată între ele. (implementat cu `sMin = 1` și rezervarea înălțimii cardului din `ResizeObserver`, neverificat vizual în browser)
- [ ] Intrare nord → Stație autobuz și Intrare nord → Arena: la fel, ambele capete vizibile. (implementat, neverificat vizual în browser)
- [ ] „Toată harta”: harta întreagă pe lățime, centrată vertical, golurile `bg-surface`. (implementat în `fullMapView` + `clampTransform`, neverificat vizual în browser)
- [ ] Pinch și pan merg ca înainte; când harta e mai mare decât ecranul, nu apar margini goale; când e mai mică, rămâne centrată. (implementat în `clampTransform` + `use-map-gestures.ts`, neverificat interactiv în browser)
- [ ] Pe iPhone (`http://192.168.88.126:3000/dev/route`): harta ocupă ecranul sub header, comenzile sunt dedesubt (scroll). (implementat în `src/app/dev/route/page.tsx`, neverificat pe telefon)
- [x] Fișiere atinse doar din lista permisă. (`git status` verificat, fără culori hex noi)

Cum testez:
1. Pe desktop (`≥ 1024 px`), deschide `http://localhost:3000/dev/route`:
   - Verifică în cadrul iPhone că harta umple tot ecranul sub bara de stare și cardul de info stă jos, deasupra indicatorului home.
   - Verifică la încărcare drumul implicit „Intrare nord” → „NIBIRU Central Stage”: atât punctul, cât și pinul „B” și linia punctată sunt complet vizibile deasupra cardului.
   - Schimbă „Destinație” în „Stație autobuz” și apoi în „NIBIRU Arena” → verifică că ambele capete rămân încadrate deasupra cardului.
   - Apasă „Toată harta” → toată imaginea încape pe lățime, centrată vertical pe fundal `bg-surface`.
   - Testează zoom/pan: sub lățimea hărții nu scade, când e mai mică pe verticală rămâne centrată, când e mai mare nu lasă margini goale.
2. Pe iPhone (`http://192.168.88.126:3000/dev/route`): harta umple ecranul sub header; fă scroll în jos pentru titlu și comenzi.

Întrebări / probleme:
- Niciuna. Serverul `npm run dev` rulează în fundal pe portul 3000.

REVIEW: OK (Claude, 12 dec). Lint și `tsc` trec; fișiere doar din lista permisă; Sebi a confirmat pe iPhone („ok-ish”).
Observații (nu blochează, de reparat doar dacă deranjează la demo):
- Când harta e mai scundă decât ecranul, încadrarea inițială o ține deasupra cardului, dar la primul pan `clampTransform` o centrează vertical, deci sare puțin.
- În modul `fill`, primul cadru folosește aspectul implicit 4/5 până măsoară `ResizeObserver`, iar tranziția de 500 ms face o mică alunecare la încărcare.
- `useMapGestures` atașează evenimentele o singură dată; dacă `RouteMap` pornește fără țintă (ramura „Locația nu e pe hartă”), gesturile nu se atașează după ce apare ținta. În T-006 ținta poate fi `null`, deci acolo viewport-ul trebuie randat mereu.
