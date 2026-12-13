# T-015-fix: Dialogurile apar peste „Ecran complet”, iar harta se reajustează când se pliază cardul

STATUS: GATA

## Fișiere
- `src/components/map/MapScreen.tsx`
- `src/components/map/use-map-gestures.ts`
- `.ai/reports/T-015-fix-dialogs-over-fullscreen.md`
- `AI_USAGE.md`

## Ce am făcut
- În [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx) am schimbat `z-[60]` în `z-[45]` pentru containerul modului ecran complet (peste header și tab bar `z-40`, sub `Sheet`/dialoguri `z-50`).
- În [use-map-gestures.ts](file:///c:/Hackathon/hackstage-ctc/src/components/map/use-map-gestures.ts) am urmărit `prevInset` în render: când se schimbă `bottomInsetPct` și există `userView`, recalculăm vederea prin `clampTransform(userView.scale, userView.left, userView.top, viewportAspect, bottomInsetPct)` și sincronizăm `prevBase` fără a reseta zoom-ul utilizatorului.

## Criterii de acceptare
- [x] `npm run build` și `npm run lint` trec.
- [ ] În ecran complet: „Legendă” deschide dialogul deasupra hărții; închiderea lui te lasă în ecran complet.
- [ ] Mărește harta, trage-o, apoi desfă cardul: harta se mută deasupra cardului fără alt gest.
- [x] Fișiere atinse doar din lista permisă (fără hex și fără `Math.random`).

## Cum testez
1. Deschide `/map`, activează „Ecran complet”, apasă butonul „Legendă” și verifică că dialogul se deschide peste hartă; închide-l și verifică rămânerea în ecran complet.
2. Mărește harta (pinch/scroll) și trage-o, apoi desfă/pliază cardul: harta se repoziționează automat deasupra cardului.

## Întrebări / probleme
- Criteriile interactive în browser și pe iPhone necesită verificare manuală.

REVIEW: OK (Claude, 12 dec). Ecranul complet are `z-[45]` (peste header și tab bar, sub dialoguri). La schimbarea lui `bottomInsetPct`, vederea utilizatorului e retrecută prin `clampTransform` și zoom-ul se păstrează (`prevBase` actualizat în același pas). Lint/build verificate la review-ul T-016.
