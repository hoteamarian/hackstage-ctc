# T-041: Click pe o misiune (sau pe un loc, sau pe un prieten) face zoom pe punct, nu zoom out
STATUS: GATA

Fișiere:
- `src/components/map/RouteMap.tsx` (adăugat `POINT_FOCUS_RADIUS_M = 50`, înlocuit `120` cu `POINT_FOCUS_RADIUS_M` când lipsește `focus.radiusM`, mutat efectul de pe `focusKey` în `useLayoutEffect` cu `handledFocusKeyRef` care cheamă `centerOn(focus.x, focus.y, focusView.scale)` când `focus.radiusM === undefined` și `reset()` altfel)
- `src/components/map/use-map-gestures.ts` (adăugat `centerTargetRef` setat în `centerOn`, anulat la pan > 6 px, pinch, inerție, rotiță și `reset()`, și recentrare cu `centerOnView` în `useLayoutEffect` la schimbarea lui `bottomInsetPct`)

Ce am făcut:
1. În `src/components/map/RouteMap.tsx`, am introdus `POINT_FOCUS_RADIUS_M = 50` ca rază implicită când `focus.radiusM` nu este transmis (misiuni, standuri, locuri din legendă, prieteni, puncte de întâlnire), păstrând comportamentul existent (`focusView` + `reset()`) când `radiusM` este dat (hunt-ul).
2. Am mutat efectul de focus în `useLayoutEffect` cu `handledFocusKeyRef`, astfel încât să nu se vadă un cadru intermediar și să nu se redeclanșeze la modificări ulterioare ale înălțimii cardului; pentru focus fără `radiusM` apelează `centerOn(focus.x, focus.y, focusView.scale)`.
3. În `src/components/map/use-map-gestures.ts`, am adăugat `centerTargetRef` pentru a păstra ținta ultimei centrări și a o anula sincron la orice gest (pan > 6 px, pinch, rotiță, inerție) sau `reset()`. Când `bottomInsetPct` se schimbă (cardul se extinde sau se restrânge), un `useLayoutEffect` actualizează `userView` prin `centerOnView` (sau `clampTransform` după gesturi), animat prin tranziția CSS.
4. Am verificat cu `pnpm lint`, `pnpm typecheck`, `pnpm test` și cereri HTTP `200` către `/app/harta`, `/app/misiuni` și `/app/comoara`.

Criterii de acceptare:
- [ ] `/app/misiuni` pe telefon (neputut verifica vizual/tactil fără browser automat):
  - de la start, click pe orice misiune din listă: harta se mărește pe locul misiunii și îl pune în centru, deasupra cardului;
  - din alt loc, click pe altă misiune: harta alunecă la ea, fără zoom out;
  - „Vezi standul” face la fel.
- [ ] Dacă ai mărit tu mai mult (de exemplu zoom 6), click pe o misiune păstrează zoom-ul tău și doar centrează (`centerOn` folosește `Math.max(latestViewRef.current.scale, minScale)`; de confirmat în browser).
- [ ] Desktop 1440 px: click pe o misiune mărește harta (nu mai rămâne aproape toată harta pe ecran) (de confirmat vizual; `POINT_FOCUS_RADIUS_M = 50` încadrează 100 m în locul celor 240 m).
- [ ] `/app/harta`: click pe un loc din legendă, pe un prieten sau pe punctul de întâlnire face la fel (de confirmat în browser).
- [ ] Hunt-ul (`/app/comoara`): zona fiecărui indiciu încape toată, ca înainte (`focus.radiusM !== undefined` intră pe `reset()`, de confirmat vizual).
- [ ] Imediat după click, dacă tragi de hartă, cardul care se mai mărește nu te mai trage înapoi la punct (`centerTargetRef.current = null` la pan > 6 px, pinch, rotiță, inerție și `handledFocusKeyRef` ignoră schimbările de `focusView` cu același `focusKey`; de confirmat în browser).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 20 fișiere / 186 teste trecute).

Cum testez:
- **Telefon (390 px, `http://192.168.88.126:3000/app/misiuni`, `/app/harta`, `/app/comoara`):**
  1. Pe `/app/misiuni`, apasă pe o misiune din listă: harta se mărește pe locul misiunii și îl centrează deasupra cardului deschis.
  2. Revino la listă și apasă pe altă misiune sau pe „Vezi standul”: harta alunecă lin fără zoom out.
  3. Mărește manual cu pinch (ex. zoom ~6×) și apasă pe o misiune: zoom-ul mare rămâne, harta doar centrează.
  4. Imediat după click pe o misiune, trage harta într-o parte cât cardul se așază: harta nu trebuie să te tragă înapoi la pin.
  5. Pe `/app/harta`, alege un loc din legendă, un prieten și pune un punct de întâlnire: fiecare se mărește și se centrează deasupra cardului.
  6. Pe `/app/comoara`, verifică că zona fiecărui indiciu încape în continuare întreagă deasupra cardului.
- **Desktop (1440 px, `http://localhost:3000/app/misiuni` și `/app/harta`):**
  1. Click pe o misiune sau pe un loc din legendă: harta face zoom-in clar pe punct, deasupra cardului.

Întrebări / probleme:
- Notă tehnică ESLint (`react-hooks/refs`): citirea `centerTargetRef.current` direct în corpul render-ului era respinsă de regula `react-hooks/refs`, astfel că ajustarea pentru `prevInset !== bottomInsetPct` rulează în `useLayoutEffect` (înainte de paint), păstrând comportamentul cerut și zero re-randări la începutul gesturilor.
- Nu am browser automat în această sesiune; verificarea vizuală pe telefon (390 px) și desktop (1440 px) trebuie făcută manual de Sebi.

REVIEW: OK. Fără fix-uri. Abaterea acceptată: recentrarea la schimbarea cardului e într-un `useLayoutEffect` (regula `react-hooks/refs`), nu în render; efectul e același, înainte de paint. lint, typecheck, test (186/186) trec; /app/harta, /app/misiuni, /app/comoara răspund 200. De confirmat de Sebi pe telefon și desktop: click pe misiune face zoom pe punct, fără zoom out.

REVIEW-FIX (Claude, 2026-12-13): pe desktop cardul e panou lateral (md:w-[380px]), dar measure() rezerva toată înălțimea lui ca spațiu jos -> bottomInsetPct 85, availH 80 px, focusView la zoom ~1 (harta întreagă) + bandă gri sub hartă. Fix în RouteMap.measure: dacă cardul are lățimea < 60% din viewport, reserve = 0. Lint/typecheck/186 teste OK.
