# T-041: Click pe o misiune (sau pe un loc, sau pe un prieten) face zoom pe punct, nu zoom out
Prioritate: P0
Scop: pe `/app/misiuni`, când alegi o misiune, harta se centrează pe locul ei și se mărește, deasupra cardului. Nu se mai micșorează niciodată. La fel pe `/app/harta`, când alegi un loc, un prieten sau punctul de întâlnire.

Fișiere permise:
- `src/components/map/RouteMap.tsx`
- `src/components/map/use-map-gestures.ts`

Nu atinge: `MapScreen.tsx`, `MissionsScreen.tsx` (cheamă deja `focusOn(p)` fără rază; comportamentul se schimbă doar în `RouteMap`), `fit-view.ts`, hunt-ul, restul.

## De ce face zoom out acum
- Orice focus fără rază folosește `radiusM ?? 120`: `RouteMap` încadrează un pătrat de 240 m în jurul punctului (`focusView`) și cheamă `reset()`.
- Pe telefon, asta înseamnă zoom ~2,6, mai puțin decât zoom-ul de start (`coverView`, ~3,4). Pe desktop, zoom ~1,5. Deci harta se micșorează.
- În plus, cardul misiunii se deschide imediat după (devine mai înalt), iar punctul ajunge sub card.

## Specificație

### 1. Două feluri de focus, în `RouteMap`
- **Cu `radiusM`** (doar hunt-ul îl trimite, ca zona de căutare să încapă toată): rămâne exact ca azi (`focusView` + `reset()`).
- **Fără `radiusM`** (misiune, stand, loc, prieten, punct de întâlnire): focus pe punct.
  - `focusPoint` primește `radiusM: POINT_FOCUS_RADIUS_M` (constantă nouă în `RouteMap.tsx`, `= 50`), deci `focusView` încadrează 100 m în jurul punctului.
  - Efectul de pe `focusKey` cheamă `centerOn(focus.x, focus.y, focusView.scale)` în loc de `reset()`. Ce iese:
    - zoom-ul e cel puțin cel al încadrării de 100 m;
    - dacă userul era deja mai aproape, zoom-ul lui rămâne (`centerOn` ia `max(scale curent, minScale)`), deci niciodată zoom out;
    - punctul ajunge în centrul zonei de deasupra cardului.
  - Efectul trece din `useEffect` în `useLayoutEffect`, ca să nu se vadă un cadru cu încadrarea veche.
- `centerOn` vine deja din `useMapGestures` (T-035).

### 2. Centrul rămâne corect când cardul își schimbă înălțimea (`use-map-gestures.ts`)
- **Ținta:** `centerTargetRef = useRef<{ x: number; y: number } | null>(null)`.
  - `centerOn(x, y, minScale)` o setează la `{ x, y }`.
  - Orice gest al userului o pune la `null`: pan peste pragul de 6 px, pinch, rotiță, inerție. La fel `reset()`.
- **În ramura din render care tratează schimbarea lui `bottomInsetPct`** (`if (prevInset !== bottomInsetPct)`):
  - dacă `userView` există și `centerTargetRef.current` nu e `null`, noul `userView` e `centerOnView(target.x, target.y, userView.scale, viewportAspect, bottomInsetPct)`;
  - altfel rămâne `clampTransform(...)`, ca azi.
  - Astfel, când cardul misiunii se deschide și crește, punctul rămâne centrat deasupra lui.
- **Animat, nu sărit:** după acel `setUserView`, layer-ul primește noile valori prin React, cu tranziția CSS din clasă (nu e gest activ).

### 3. Restul neschimbat
„Centrează”, „Vezi toată harta”, „Vezi drumul”, „Centrează drumul”, hunt-ul, pan-ul, pinch-ul, rotița.

## Criterii de acceptare
- [ ] `/app/misiuni` pe telefon:
  - de la start, click pe orice misiune din listă: harta se mărește pe locul misiunii și îl pune în centru, deasupra cardului;
  - din alt loc, click pe altă misiune: harta alunecă la ea, fără zoom out;
  - „Vezi standul” face la fel.
- [ ] Dacă ai mărit tu mai mult (de exemplu zoom 6), click pe o misiune păstrează zoom-ul tău și doar centrează.
- [ ] Desktop 1440 px: click pe o misiune mărește harta (nu mai rămâne aproape toată harta pe ecran).
- [ ] `/app/harta`: click pe un loc din legendă, pe un prieten sau pe punctul de întâlnire face la fel.
- [ ] Hunt-ul (`/app/comoara`): zona fiecărui indiciu încape toată, ca înainte.
- [ ] Imediat după click, dacă tragi de hartă, cardul care se mai mărește nu te mai trage înapoi la punct.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (în afara testelor care pică din cauza lui T-039, dacă e încă deschis).

Date de test: niciuna.
