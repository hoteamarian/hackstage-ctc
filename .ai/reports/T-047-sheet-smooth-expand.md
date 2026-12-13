# T-047: Cardul de jos se ridică și coboară lin, ca harta
STATUS: GATA

Fișiere:
- `src/components/map/RouteMap.tsx` (modificată exclusiv logica de drag/expand a cardului de jos; `use-map-gestures.ts`, `fit-view.ts`, `MissionsScreen.tsx`, `MissionList.tsx` și restul ecranelor au rămas neatinse)

Ce am făcut:
1. Am adăugat constantele `SHEET_EASE = "cubic-bezier(0.22, 1, 0.36, 1)"`, `SHEET_OPEN_MS = 320`, `SHEET_CLOSE_MS = 240`, `SHEET_PULL_MAX = 96` și helper-ul `prefersReducedMotion()`.
2. În `handleDragPointerMove` (starea strânsă `!d.startExpanded`), tragerea în sus urmărește degetul până la `96 px` și apoi aplică rezistență `0.25`.
3. La deschiderea din gest/tap (`openSmoothly`), am salvat `fromTopRef.current = cardRef.current?.getBoundingClientRect().top ?? null` înainte de `setExpanded(true)` și am adăugat un `useLayoutEffect` pe `[clearSnapTimers, isExpanded]` care măsoară noul `top`, aplică `translateY(delta)` + reflow și animă lin până la `translateY(0px)` în `320 ms` (containerul `viewportRef` are deja `overflow-hidden`). Deschiderile programatice din render nu setează `fromTopRef` și rămân instant.
4. La închiderea din gest/tap/click (`collapseSmoothly`), când `prefersReducedMotion()` e fals, cardul glisează mai întâi cu `translateY(Math.max(0, card.offsetHeight - peek))` în `240 ms` (unde `peek = collapsedHeightRef.current ?? 76` actualizat când `!isExpanded`), apoi resetează transformul cu `transition = "none"`, apelează `setExpanded(false)` și curăță `transition` în frame-ul următor.
5. Snap-back-ul `200 ms ease-out` → `0` rulează acum doar când tragerea e prea scurtă sau anulată (`pointercancel`).
6. Am rulat `pnpm lint`, `pnpm typecheck` și `pnpm test`.

Criterii de acceptare:
- [ ] Pe telefon, tragi cardul strâns în sus: te urmărește ~1 cm (`SHEET_PULL_MAX = 96` + rezistență `0.25`), la eliberare se deschide alunecând lin (`320 ms` FLIP), fără pop (de confirmat vizual pe telefon în `/app/misiuni` și `/app/harta`).
- [ ] Tragi cardul deschis în jos și eliberezi: alunecă în jos (`240 ms`) și abia apoi se strânge (de confirmat vizual pe telefon).
- [ ] Tap pe mâner: aceleași animații (tap-ul folosește `openSmoothly` / `collapseSmoothly`, de confirmat vizual).
- [x] Cu „reduce motion” activ în sistem, deschiderea și închiderea sunt instant (`prefersReducedMotion()` sare peste tranzițiile FLIP/închidere/snap-back și curăță imediat `transform`/`transition`).
- [x] Pan-ul și zoom-ul hărții nu se schimbă (`use-map-gestures.ts`, `fit-view.ts` și logica de hartă din `RouteMap.tsx` nu au fost modificate).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 22 fișiere / 193 teste trecute).

Cum testez:
- **Telefon (390 px, `http://192.168.88.126:3000/app/misiuni` și `/app/harta`):**
  1. În `/app/misiuni` sau `/app/harta` cu cardul strâns, trage mânerul în sus: cardul urmărește degetul ~96 px (apoi cu rezistență) și la eliberare alunecă lin sus în ~0,32 s; verifică în `/app/misiuni` că `MissionList` rămâne încadrat în `max-h-[calc(100%-1.5rem)]`.
  2. Trage cardul deschis în jos și eliberează: cardul coboară lin în ~0,24 s până la înălțimea barei strânse, apoi trece în starea strânsă.
  3. Testează și cu tap simplu pe mâner / pe eticheta strânsă, plus trageri scurte (sub prag, cu snap-back la starea inițială).
  4. Activează *Reduce Motion* în sistem / DevTools și verifică că deschiderea și închiderea sunt instant.

Întrebări / probleme:
- Fără browser automat în această sesiune; senzația vizuală și fluiditatea la 60 fps pe telefon trebuie confirmate manual de Sebi.

REVIEW: OK (Claude, 2026-12-13). FLIP pe marginea de sus la deschidere (fromTopRef + useLayoutEffect), închidere cu alunecare și apoi setExpanded(false), tragere din starea strânsă cu rezistență după 96px, snap-back doar când starea nu se schimbă, prefers-reduced-motion respectat, timere curățate (clearSnapTimers, și rAF). Containerul rădăcină are deja overflow-hidden, deci partea de jos a cardului e tăiată în animație. Pan/zoom neatinse. Lint 0, typecheck 0, 193/193. De confirmat pe telefon de Sebi.
