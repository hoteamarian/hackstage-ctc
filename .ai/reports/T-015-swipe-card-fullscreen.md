# T-015: Cardul se glisează cu degetul, „Ecran complet” și harta nu mai fuge sub card

STATUS: GATA

## Fișiere
- `src/components/map/fit-view.ts`
- `src/components/map/use-map-gestures.ts`
- `src/components/map/RouteMap.tsx`
- `src/components/map/MapScreen.tsx`
- `.ai/reports/T-015-swipe-card-fullscreen.md`
- `AI_USAGE.md`

## Ce am făcut
- În [fit-view.ts](file:///c:/Hackathon/hackstage-ctc/src/components/map/fit-view.ts) am extins `clampTransform(scale, left, top, viewportAspect, bottomInsetPct = 0)` și `fullMapView` cu `avail = 100 - bottomInsetPct`, centrând harta în `avail` când `hPct <= avail` și limitând marginea de jos în `[avail - hPct, 0]` când e mai înaltă.
- În [use-map-gestures.ts](file:///c:/Hackathon/hackstage-ctc/src/components/map/use-map-gestures.ts) am adăugat `bottomInsetPct` (ținut în `latestBottomInsetRef`) și l-am trimis la toate apelurile `clampTransform` (pan, pinch și wheel).
- În [RouteMap.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/RouteMap.tsx) am calculat `bottomInsetPct = (cardReservePx / viewportHeightPx) * 100`, l-am transmis în `fitAboveCard` și `useMapGestures`, am adăugat `topRightExtra`, banda de tras `h-7 w-full touch-none` + glisarea pe pointer events (`translateY`, praguri 60 px / -24 px / 0,5 px/ms, tap `< 6 px`, tranziție `200ms ease-out` respectând `prefers-reduced-motion`, blocată când `cardBody` e afișat) și pe rândul pliat (fără butonul de navigare).
- În [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx) am adăugat butonul „Ecran complet” (`Expand` / `Shrink`, primul în dreapta-sus prin `topRightExtra`), overlay-ul `fixed inset-0 z-[60] h-dvh` cu `safe-area-inset-top/bottom`, blocarea `document.documentElement.style.overflow = "hidden"` și ieșirea pe `Escape`.

## Criterii de acceptare
- [x] `npm run build` și `npm run lint` trec.
- [ ] iPhone, `/map`: după pinch sau pan, harta nu mai are bandă goală sus și nu mai fuge sub card; când e mai scundă decât zona de deasupra cardului, stă centrată în zona aia.
- [ ] Tragi de mâner în jos → cardul se pliază; tragi în sus pe rândul pliat → se desface; un tragere scurtă revine la loc; un tap comută. Tragerea nu derulează pagina și nu mișcă harta.
- [ ] Butoanele din card merg normal (tap pe un prieten nu trage cardul).
- [ ] „Ecran complet” ascunde header-ul, banda demo și tab bar-ul; harta ocupă tot ecranul; în landscape se vede toată harta mare. Butonul (sau `Esc`) iese și totul revine.
- [ ] `/dev/route` și `/dev/friends` merg ca înainte (cardul lor nu e pliabil, dar beneficiază de fix-ul de la §1).
- [x] Fișiere atinse doar din lista permisă (fără hex).

## Cum testez
1. Deschide `/map` pe iPhone (`http://192.168.88.126:3000/map`) sau desktop (`http://localhost:3000/map`).
2. Fă pinch/zoom/pan și verifică că harta rămâne centrată sau mărginită deasupra cardului fără bandă goală sus.
3. Trage în sus pe rândul cardului pliat pentru a-l desface și în jos de mâner pentru a-l plia; verifică și tap-ul scurt, tragerea scurtă (revine la loc) și butoanele din interiorul cardului.
4. Apasă butonul `Expand` din dreapta-sus pentru „Ecran complet”, rotește în landscape, apoi ieși cu `Shrink` sau tasta `Escape`.
5. Verifică `/dev/route` și `/dev/friends` ca înainte.

## Întrebări / probleme
- Criteriile interactive în browser și pe iPhone (touch, landscape, safe-area) necesită verificare manuală.

REVIEW: FIX mic (Claude, 12 dec). Lint și `tsc` trec; `/map`, `/dev/route`, `/dev/friends` răspund 200. `clampTransform` cu `bottomInsetPct` (centrare deasupra cardului, marginea de jos a hărții până la card), folosit în toate gesturile și în încadrarea de bază; glisarea cardului (pointer capture, prag 60 px / 24 px, viteză 0,5 px/ms, tap sub 6 px, tranziție fără reduced motion); ecran complet ca overlay CSS cu `overflow: hidden` și `Esc`.
De reparat (T-015-fix):
- Overlay-ul `z-[60]` acoperă dialogurile (`z-50`): în ecran complet, legenda și chat-ul se deschid în spatele hărții.
- Vederea ajustată de utilizator nu se reajustează când se schimbă rezerva cardului.
