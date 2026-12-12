# T-010: Pagina `/map`, ce vede fanul în demo
STATUS: GATA
Fișiere:
- `src/components/map/use-friend-finder.tsx` (creat)
- `src/components/map/MapScreen.tsx` (creat)
- `src/app/map/page.tsx` (creat)
- `src/components/map/RouteMap.tsx` (adăugat `cardActions` și `cardClassName`)
- `src/app/dev/friends/page.tsx` (mutat pe `useFriendFinder`)
- `AI_USAGE.md`
- `.ai/reports/T-010-map-page.md`

Ce am făcut:
- Am extras logica prietenilor, urmăririi și întâlnirii din `/dev/friends` în `src/components/map/use-friend-finder.tsx` (`pos`, `walking`, `begin`, `stop`, `reset`, `selectedFriend`, `target`, `extraMarkers`, `cardTop`, `cardBody`, `onArrive`, `meeting`, `resetMeetings`) și am migrat `src/app/dev/friends/page.tsx` pe acest hook păstrând layout-ul și comenzile identice.
- Am adăugat `cardActions?: ReactNode` (randat sub `HotColdMeter` doar când nu e folosit `cardBody`) și `cardClassName?: string` în `RouteMap.tsx`.
- Am creat `MapScreen.tsx` (hartă pe tot ecranul între header și tab bar cu `RouteMap fill`, „Tu” la `intrare-nord`, tap pe hartă pentru mutare, pini din `getLocations()` în `<div data-map-ui className="contents">`, buton „Mergi spre {prenume}” / „Oprește” în `cardActions`, card `380 px` în stânga-jos de la `768 px` în sus) și server component-ul `src/app/map/page.tsx` (`title: "Hartă · Fan Pass · NIBIRU"`).
- Am rulat `npm run lint` și `npm run build` (trec fără erori, ruta `/map` generată static), am verificat absența culorilor hex și am repornit `npm run dev`.

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] `/map` pe telefon (sau DevTools 390 × 844): harta umple spațiul dintre header și tab bar, fără scroll pe pagină; cardul e jos, cu prietenii, distanța, indicatorul și „Mergi spre Andrei”. (implementat în `MapScreen.tsx`, neverificat vizual în browser)
- [ ] Se văd pinii locurilor, prietenii care își arată locația, „Tu” la Intrare nord și drumul pe alei până la Andrei. (implementat, neverificat vizual în browser)
- [ ] „Mergi spre Andrei” → „Tu” merge pe alei, butonul devine „Oprește”; la sosire apare „Confirmă întâlnirea”, apoi check-ul. (implementat prin `useFriendFinder` + `cardActions`, neverificat interactiv în browser)
- [ ] Pe desktop: harta pe toată lățimea, cardul de 380 px în stânga-jos, fără footer. (implementat cu `cardClassName` și `SiteFooter` care ascunde footer-ul pe `/map`, neverificat vizual în browser)
- [ ] `/dev/friends` merge exact ca înainte. (migrat pe `useFriendFinder`, neverificat interactiv în browser)
- [x] Fișiere atinse doar din lista permisă. (`git status` și căutare `#...` verificate)

Cum testez:
1. Pe telefon (sau DevTools 390 × 844), deschide `http://localhost:3000/map` (sau `http://192.168.88.126:3000/map`):
   - Verifică că harta umple ecranul între header și tab bar fără scroll pe pagină.
   - Verifică pinii festivalului (tap pe un pin nu mută „Tu”), cercurile prietenilor care își arată locația, punctul „Tu” la Intrare nord, drumul pe alei spre Andrei și cardul jos cu prietenii, distanța, indicatorul și „Mergi spre Andrei”.
   - Apasă „Mergi spre Andrei” → butonul devine „Oprește”, „Tu” merge pe alei, iar la sosire apare „Confirmă întâlnirea” și apoi check-ul animat.
2. Pe desktop (`≥ 768 px`), deschide `http://localhost:3000/map`:
   - Harta ocupă toată lățimea fără footer; cardul de `380 px` stă în stânga-jos; hover pe un pin afișează numele lui.
3. Verifică `http://localhost:3000/dev/friends` → aceleași comenzi și comportament ca înainte.

Întrebări / probleme:
- Niciuna.

REVIEW: OK (Claude, 12 dec). Lint și `tsc` trec; `/map` răspunde 200. Hook-ul `useFriendFinder` e folosit de `/map` și de `/dev/friends`; pinii sunt în `data-map-ui`; `cardActions` / `cardClassName` adăugate fără să schimbe celelalte pagini.
Observație (nu blochează): pe desktop, încadrarea rezervă jos înălțimea cardului pe toată lățimea, deși cardul are 380 px în stânga. Rămâne doar puțin spațiu liber în plus.
