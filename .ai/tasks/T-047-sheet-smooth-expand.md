# T-047: Cardul de jos se ridică și coboară lin, ca harta
Prioritate: P1
Scop: pe telefon, când tragi de cardul de jos (Misiuni, Hartă), cardul urmărește degetul și apoi alunecă lin până sus sau jos. Acum conținutul apare brusc („pop”).

Fișiere permise: `src/components/map/RouteMap.tsx` (doar logica de drag/expand a cardului).

Nu atinge: `use-map-gestures.ts`, `fit-view.ts`, ecranele care folosesc `RouteMap`.

## Specificație
Constante noi în fișier:
```ts
const SHEET_EASE = "cubic-bezier(0.22, 1, 0.36, 1)"; // același ease-out-quart ca la hartă
const SHEET_OPEN_MS = 320;
const SHEET_CLOSE_MS = 240;
const SHEET_PULL_MAX = 96; // cât urmărește degetul în sus din starea strânsă
```

### 1. Tragerea din starea strânsă
În `handleDragPointerMove`, când `!d.startExpanded`: `dy = rawDy >= 0 ? 0 : -(Math.min(-rawDy, SHEET_PULL_MAX) + Math.max(0, -rawDy - SHEET_PULL_MAX) * 0.25)` (urmărește degetul până la 96px, apoi cu rezistență). Din starea extinsă rămâne cum e.

### 2. Deschiderea: FLIP pe marginea de sus
- Ref nou `fromTopRef = useRef<number | null>(null)`.
- Înainte de orice `setExpanded(true)` (pointerup, click pe mâner sau pe eticheta strânsă): `fromTopRef.current = cardRef.current?.getBoundingClientRect().top ?? null` (cu transformul curent inclus).
- `useLayoutEffect` pe `[isExpanded]`: dacă `isExpanded`, `fromTopRef.current !== null`, cardul există și nu e `prefers-reduced-motion`:
  1. `card.style.transition = "none"; card.style.transform = ""`; `const newTop = card.getBoundingClientRect().top`;
  2. `const delta = fromTopRef.current - newTop`; dacă `delta > 1`: `card.style.transform = \`translateY(${delta}px)\``; `void card.offsetHeight` (reflow);
  3. `card.style.transition = \`transform ${SHEET_OPEN_MS}ms ${SHEET_EASE}\``; `card.style.transform = "translateY(0px)"`;
  4. după `SHEET_OPEN_MS + 20` ms (prin `snapTimerRef`): `transition = ""`, `transform = ""`.
  5. `fromTopRef.current = null`.
- Partea de jos a cardului e sub marginea ecranului în timpul animației: containerul hărții taie deja ce iese (verifică `overflow-hidden` pe containerul exterior; dacă lipsește, pune-l pe el, nu pe card).

### 3. Închiderea: întâi alunecă, apoi se strânge
- Funcție nouă `collapseSmoothly()`: dacă `prefers-reduced-motion` sau cardul lipsește → `setExpanded(false)` direct. Altfel:
  - `const peek = collapsedHeightRef.current ?? 76` (ref nou, actualizat în `useLayoutEffect` de mai sus când `!isExpanded`: `collapsedHeightRef.current = card.offsetHeight`);
  - `card.style.transition = \`transform ${SHEET_CLOSE_MS}ms ${SHEET_EASE}\``; `card.style.transform = \`translateY(${Math.max(0, card.offsetHeight - peek)}px)\``;
  - după `SHEET_CLOSE_MS` ms (prin `snapTimerRef`): `transition = "none"`, `transform = ""`, `setExpanded(false)`, apoi `transition = ""` în frame-ul următor.
- Toate locurile care închid cardul din gest (pointerup cu tragere în jos, tap pe mâner când e deschis, `handleDragClick` când e deschis) folosesc `collapseSmoothly()` în loc de `setExpanded(false)`.
- Snap-back-ul actual (`transform 200ms ease-out` → 0) rămâne doar pentru cazul în care starea nu se schimbă (tragere prea scurtă).

### 4. Deschiderile din cod
`setExpanded(true)` din render (când se alege o țintă, linia cu `target?.key && bodyCollapsible`) nu are `fromTopRef`, deci nu animă: e OK, rămâne cum e.

## Criterii de acceptare
- [ ] Pe telefon, tragi cardul strâns în sus: te urmărește ~1 cm, la eliberare se deschide alunecând lin (≈0,3 s), fără pop.
- [ ] Tragi cardul deschis în jos și eliberezi: alunecă în jos și abia apoi se strânge.
- [ ] Tap pe mâner: aceleași animații.
- [ ] Cu „reduce motion” activ în sistem, deschiderea și închiderea sunt instant.
- [ ] Pan-ul și zoom-ul hărții nu se schimbă.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
