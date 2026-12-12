# T-023-fix: Pe telefon, cardul misiunilor se pliază și harta se încadrează
Prioritate: P0
Scop: pe telefon, în Misiuni și Treasure hunt, harta se vede întreagă, încadrată deasupra cardului. Cardul pornește pliat (o singură linie), se glisează în sus și în jos ca pe `/map` și se deschide singur când alegi o misiune.

Cauza: `RouteMap` ține cardul mereu deschis când primește `cardBody` (`isExpanded = ... || Boolean(cardBody)`, iar mânerul și glisarea sunt oprite când există `cardBody`). Lista sau detaliul misiunii ocupă aproape jumătate din ecran, iar harta rămâne mică deasupra.

Fișiere permise:
- `src/components/map/RouteMap.tsx` (modificare, doar ce scrie mai jos)
- `src/components/missions/MissionsScreen.tsx` (modificare)
- `src/components/missions/MissionList.tsx`, `src/components/missions/MissionDetail.tsx`, `src/components/missions/HuntPanel.tsx` (modificare, doar înălțimea maximă)

Nu atinge: `src/components/map/MapScreen.tsx` și restul fișierelor. `/map` trebuie să se comporte exact ca înainte.

Specificație:

1. `RouteMap.tsx`, două props noi, opționale:
   - `bodyCollapsible?: boolean` (implicit `false`). Când e `true` și `collapsible` e `true`:
     - `isExpanded = expanded` (`cardBody` nu mai forțează deschiderea);
     - mânerul de glisare apare și când există `cardBody`, iar `handleDragPointerDown` nu mai iese din cauza `cardBody`;
     - pliat, cardul arată ca acum în starea pliată: cu `target`, rândul cu numele, distanța și eticheta cald/rece; fără `target`, rândul cu `collapsedLabel`;
     - deschis, arată `cardTop` + `cardBody`, ca acum.
   - `collapsedLabel?: string`: textul rândului pliat fără țintă (implicit „Alege un prieten sau un loc”, ca acum).
   - Tot cu `bodyCollapsible`: când `target?.key` se schimbă într-o valoare nenulă, cardul se deschide (`setExpanded(true)`). Folosește tiparul „ajustezi starea în timpul randării” cu o variabilă `prevTargetKey`, ca în restul componentei, nu un efect.
   - Când `bodyCollapsible` e `false` sau lipsește, comportamentul rămâne identic cu cel de acum. Verifică `/map` în toate stările: prieten, loc, punct de întâlnire.
   - Încadrarea hărții se face deja după înălțimea măsurată a cardului (`cardReservePx`): pliat, harta se reîncadrează mare, fără altă modificare. Dacă nu se reîncadrează după plierea cardului (când userul n-a mișcat harta), notează în raport.
2. `MissionsScreen.tsx`:
   - `RouteMap` primește `bodyCollapsible` și `collapsedLabel`:
     - în Misiuni: „Misiuni: {n} disponibile · {m} făcute”;
     - în Treasure hunt, nepornit: „Treasure hunt: Comoara planetelor”;
     - în Treasure hunt, în curs: „Indiciul {pas+1} din 4”;
     - în Treasure hunt, terminat: „Comoara planetelor · găsită”.
   - „← Toate misiunile” lasă cardul deschis (lista).
3. `MissionList.tsx`, `MissionDetail.tsx`, `HuntPanel.tsx`: înălțimea maximă a conținutului devine `max-h-[38dvh]`, cu `overflow-y-auto` și `overscroll-contain` (pe iPhone, derularea listei nu trebuie să mute harta sau pagina).

Criterii de acceptare:
- [ ] Pe iPhone (și la 390×844 în browser), `/missions` se deschide cu cardul pliat, pe o linie („Misiuni: 8 disponibile · 0 făcute”), iar harta întreagă se vede încadrată deasupra.
- [ ] Glisarea mânerului în sus deschide lista, iar în jos o închide; un tap pe mâner face același lucru.
- [ ] Tap pe un pin → cardul se deschide pe detaliul misiunii, cu ruta.
- [ ] Pliat, cu o misiune aleasă, cardul arată numele locului, distanța și eticheta cald/rece.
- [ ] Lista deschisă se derulează în card fără să miște harta, iar harta rămâne vizibilă deasupra.
- [ ] `/hunts`: pliat arată „Treasure hunt: Comoara planetelor”, apoi „Indiciul 1 din 4” după pornire.
- [ ] `/map` se comportă exact ca înainte (cardul prietenului, locul ales, punctul de întâlnire, ecranul complet).
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Raport: `.ai/reports/T-023-fix-missions-card-fit.md`.
