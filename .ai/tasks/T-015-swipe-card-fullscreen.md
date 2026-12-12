# T-015: Cardul se glisează cu degetul, „Ecran complet” și harta nu mai fuge sub card
Prioritate: P0
Scop: pe iPhone, cardul de jos se trage cu degetul în sus (se desface) și în jos (se pliază). Butonul „Ecran complet” ascunde header-ul, banda demo și tab bar-ul, iar harta ocupă tot ecranul (în landscape, harta întreagă se vede mare). După un gest, harta rămâne deasupra cardului, nu se mai centrează în spatele lui.

**Se face după T-014** (atinge și `MapScreen.tsx`).

Bug-ul din captura lui Sebi: după un pinch sau pan, harta (mai scundă decât ecranul) se centrează pe **tot** viewport-ul. Rămâne o bandă goală mare sus, iar jumătate din hartă stă sub card. Cauza: `clampTransform` nu știe de card și centrează pe toată înălțimea, deși încadrarea inițială o pune deasupra cardului.

Fișiere permise: `src/components/map/fit-view.ts`, `src/components/map/use-map-gestures.ts`, `src/components/map/RouteMap.tsx`, `src/components/map/MapScreen.tsx`, `AI_USAGE.md`, `.ai/reports/T-015-swipe-card-fullscreen.md`.
Nu atinge: alte fișiere (nici header-ul, nici tab bar-ul). Fără librării noi, fără hex.

## Specificație

### 1. Harta stă deasupra cardului (`fit-view.ts`, `use-map-gestures.ts`, `RouteMap.tsx`)
- `clampTransform(scale, left, top, viewportAspect, bottomInsetPct = 0)`. Pe verticală, zona utilă e `avail = 100 − bottomInsetPct` (procente din înălțimea viewport-ului):
  - harta mai scundă decât `avail` (`hPct ≤ avail`) → `top = (avail − hPct) / 2` (centrată deasupra cardului);
  - altfel → `top ∈ [avail − hPct, 0]` (marginea de jos a hărții poate ajunge exact la marginea de sus a cardului, nu mai jos).
  - Pe orizontală, nimic nu se schimbă.
- `useMapGestures` primește `bottomInsetPct` (ținut într-un ref) și îl trimite la **toate** apelurile `clampTransform` (pan, pinch, rotiță).
- `RouteMap` calculează `bottomInsetPct = cardReservePx / viewportHeightPx × 100` și îl dă hook-ului. `fitAboveCard` rămâne pentru încadrarea de bază, dar rezultatul ei trece și el prin `clampTransform` cu același inset (încadrarea inițială și cea după gest coincid).

### 2. Cardul se glisează (`RouteMap.tsx`, doar cu `collapsible`)
- **Zona de tras:** mânerul devine o bandă `h-7 w-full` cu `touch-none`, cu bara de 40 px în mijloc. În starea pliată, tot rândul compact se poate trage (mai puțin butonul de navigare).
- **Gestul**, pe pointer events:
  - `pointerdown` → `setPointerCapture`, se reține `startY` și timpul;
  - `pointermove` → `dy = y − startY`. Cardul urmează degetul cu `style.transform = translateY(…)`: desfăcut, doar în jos (`0 … înălțimea cardului − 56`); pliat, doar în sus, cu rezistență (`max(dy, −24)`);
  - `pointerup`:
    - desfăcut și (`dy > 60` sau viteza în jos > 0,5 px/ms) → se pliază;
    - pliat și (`dy < −24` sau viteza în sus > 0,5 px/ms) → se desface;
    - altfel, cardul revine la loc;
    - `|dy| < 6` → tap, care comută starea ca acum.
- Revenirea și schimbarea stării au tranziție `transform 200 ms ease-out` (fără tranziție cu `prefers-reduced-motion`).
- Butoanele din card (prieteni, acțiuni) nu pornesc gestul: el pornește doar din zona de tras.
- Cât timp e afișat `cardBody` (prompt, compunere, check), cardul nu se poate plia.

### 3. „Ecran complet” (`MapScreen.tsx`)
- Buton nou în dreapta-sus, **primul** din grupul din dreapta: `Expand` (lucide), `size-11`, rotund, `variant="secondary"`, `aria-label="Ecran complet"`, cu `data-map-ui`. În ecran complet devine `Shrink`, cu `aria-label="Ieși din ecran complet"`.
  - Dacă grupul din dreapta e în `RouteMap`, adaugă prop-ul `topRightExtra?: ReactNode`, pus primul în grup; altfel pune butonul în `MapScreen`, aliniat cu grupul.
- **În ecran complet:** containerul `MapScreen` devine `fixed inset-0 z-[60] h-dvh w-full bg-surface pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]` (acoperă header-ul, banda demo și tab bar-ul, care au `z-40`). Cât timp e activ, `document.documentElement.style.overflow = "hidden"` (refăcut la ieșire și la unmount). `Esc` iese din ecran complet.
  - Nu se folosește Fullscreen API (pe iPhone nu merge pentru elemente care nu sunt video). E doar un overlay CSS.
- La intrare și la ieșire, harta se reîncadrează singură (viewport-ul se schimbă, iar `ResizeObserver` recalculează).

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] iPhone, `/map`: după pinch sau pan, harta nu mai are bandă goală sus și nu mai fuge sub card; când e mai scundă decât zona de deasupra cardului, stă centrată în zona aia.
- [ ] Tragi de mâner în jos → cardul se pliază; tragi în sus pe rândul pliat → se desface; un tragere scurtă revine la loc; un tap comută. Tragerea nu derulează pagina și nu mișcă harta.
- [ ] Butoanele din card merg normal (tap pe un prieten nu trage cardul).
- [ ] „Ecran complet” ascunde header-ul, banda demo și tab bar-ul; harta ocupă tot ecranul; în landscape se vede toată harta mare. Butonul (sau `Esc`) iese și totul revine.
- [ ] `/dev/route` și `/dev/friends` merg ca înainte (cardul lor nu e pliabil, dar beneficiază de fix-ul de la §1).
- [ ] Fișiere atinse doar din lista permisă.
