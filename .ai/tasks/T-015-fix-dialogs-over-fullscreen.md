# T-015-fix: Dialogurile apar peste „Ecran complet”, iar harta se reajustează când se pliază cardul
Prioritate: P0
Scop: în ecran complet, „Legendă” se deschide deasupra hărții (nu în spatele ei). După un pan sau pinch, plierea sau desfacerea cardului mută harta deasupra lui.

Probleme găsite la review (T-015):
1. Containerul în ecran complet are `z-[60]`, iar dialogurile (`Sheet`: backdrop și popup) au `z-50`. În ecran complet, legenda se deschide **în spatele** hărții.
2. Când există o vedere ajustată de utilizator (după pan sau pinch), schimbarea lui `bottomInsetPct` (cardul se pliază sau se desface) nu o mai trece prin `clampTransform`, deci harta poate rămâne sub card până la următorul gest.

Fișiere permise: `src/components/map/MapScreen.tsx`, `src/components/map/use-map-gestures.ts`, `AI_USAGE.md`, `.ai/reports/T-015-fix-dialogs-over-fullscreen.md`.

## Specificație
- `MapScreen`: în ecran complet, `z-[60]` devine `z-[45]` (peste header și tab bar, care au `z-40`, sub dialoguri, care au `z-50`).
- `useMapGestures`: când se schimbă `bottomInsetPct` și există `userView`, vederea se recalculează cu `clampTransform(userView.scale, userView.left, userView.top, viewportAspect, bottomInsetPct)`. Folosește același tipar ca `prevBase` (stare cu valoarea anterioară, comparată în render).

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] În ecran complet: „Legendă” deschide dialogul deasupra hărții; închiderea lui te lasă în ecran complet.
- [ ] Mărește harta, trage-o, apoi desfă cardul: harta se mută deasupra cardului fără alt gest.
- [ ] Fișiere atinse doar din lista permisă.
