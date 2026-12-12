# T-022: Treasure hunt cu zone pe hartă și cald/rece

STATUS: GATA

## Fișiere
- `src/data/hunt.ts` (creat)
- `src/components/pass/pass-store.ts` (modificat)
- `src/components/missions/MissionValidation.tsx` (modificat)
- `src/components/missions/MissionDetail.tsx` (modificat)
- `src/components/missions/HuntZone.tsx` (creat)
- `src/components/missions/HuntPanel.tsx` (creat)
- `src/components/missions/MissionsScreen.tsx` (modificat)
- `src/app/hunts/page.tsx` (creat)
- `.ai/reports/T-022-treasure-hunt.md` (creat)

## Ce am făcut
- Creat [hunt.ts](file:///c:/Hackathon/hackstage-ctc/src/data/hunt.ts) cu `HUNT` („Comoara planetelor”, sponsor `lunar`, `200 Beach, Coins!`, `hintCost = 20`, cei 4 pași exacți: `muzeul-planetelor` qr, `roata` gps, `central-stage` staff, `the-fool` qr) și `huntZone(step, hint)` calculat în procente cu `MAP_WIDTH_M`/`MAP_HEIGHT_M`.
- Extins [pass-store.ts](file:///c:/Hackathon/hackstage-ctc/src/components/pass/pass-store.ts) cu `hunt` (`{ started: false, step: 0, hint: false, finished: false }`), `startHunt`, `buyHuntHint` (−20 Beach, Coins! prin `addPoints("clue", ...)`), `advanceHunt` (+200 Beach, Coins! la final prin `addPoints("quest", ...)`, fără XP) și resetarea prin `resetPass()`.
- Actualizat [MissionValidation.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionValidation.tsx) să primească `validation: Validation` și [MissionDetail.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionDetail.tsx) să paseze `validation={mission.validation}`.
- Creat [HuntZone.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/HuntZone.tsx) (SVG cu `mask` întunecat `0.35`, elipsă albă punctată cu umplere `var(--primary)` `0.1` animată `animate-pulse` și eticheta HTML „Pasul {n}: e pe aici”), [HuntPanel.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/HuntPanel.tsx) (nepornit / în curs cu `HotColdMeter`, „Mergi spre zonă”, „Am găsit locul” sub `25 m`, „Indiciu extra”, lista celor 4 pași, dialogul intermediar „Ai găsit: {loc}” și starea terminată), [MissionsScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionsScreen.tsx) (`initialMode`, `Segmented` „Misiuni” / „Treasure hunt”, pini aurii numerotați pe locurile găsite, `RewardDialog`) și [page.tsx](file:///c:/Hackathon/hackstage-ctc/src/app/hunts/page.tsx) (`/hunts`).

## Criterii de acceptare
- [ ] `/hunts` se deschide (200) direct pe „Treasure hunt”; `/missions` pe „Misiuni”; comutatorul trece între ele fără să mute „Tu” (neverificat vizual în browser).
- [ ] „Pornește hunt-ul” → harta se întunecă în afara unei elipse punctate cu „Pasul 1: e pe aici”, care include Muzeul Planetelor. Nu apare niciun drum spre loc (neverificat vizual în browser).
- [ ] Indicatorul cald/rece se schimbă când „Tu” se mută (tap pe hartă sau „Mergi spre zonă”) (neverificat interactiv în browser).
- [ ] „Am găsit locul” se activează doar sub 25 m de Muzeul Planetelor. Scanarea QR simulată → „Ai găsit: Muzeul Planetelor”, apoi zona pasului 2, la roată (neverificat interactiv în browser).
- [ ] „Indiciu extra” scade 20 Beach, Coins!, micșorează zona și o apropie de loc. Al doilea click nu mai e posibil pe același pas; sub 20 în sold, butonul e dezactivat (neverificat interactiv în browser).
- [ ] Pasul 3 cere codul 4821, pasul 2 „Sunt aici” (GPS) (neverificat interactiv în browser).
- [ ] După pasul 4: dialogul „Comoara planetelor · +200 Beach, Coins!” cu confetti. Pe `/pass`, soldul +200, XP neschimbat, iar istoricul arată „Treasure hunt: Comoara planetelor · +200 Beach, Coins!” (neverificat interactiv în browser).
- [ ] Pașii găsiți rămân pe hartă ca pini aurii numerotați (neverificat vizual în browser).
- [ ] Reîncărcarea păstrează pasul; „Resetează” readuce hunt-ul la nepornit (neverificat interactiv în browser).
- [ ] Pe 390 px, textul indiciului și butoanele încap, iar butoanele au cel puțin 44 px (neverificat pe viewport 390 px).
- [x] `npm run lint` și `npx tsc --noEmit` trec (`LINT_EXIT=0`, `TSC_EXIT=0`, fără hex, fără „puncte”/„Beach Coins”).

## Cum testez
1. Deschide `http://localhost:3000/hunts` (direct pe „Treasure hunt”) și `http://localhost:3000/missions` („Misiuni”); comută între tab-uri și verifică că poziția „Tu” rămâne neschimbată.
2. Apasă „Pornește hunt-ul” → verifică elipsa punctată „Pasul 1: e pe aici” fără traseu, apoi testează „Mergi spre zonă” și tap pe hartă pentru a urmări `HotColdMeter`.
3. Apropie-te sub 25 m de Muzeul Planetelor, apasă „Am găsit locul” → simulează scanarea QR → verifică dialogul „Ai găsit: Muzeul Planetelor” și trecerea la pasul 2 (Roata panoramică, GPS), pasul 3 (Central Stage, cod `4821`), pasul 4 (The Fool, QR) și dialogul final „Comoara planetelor · +200 Beach, Coins!”.
4. Testează și „Indiciu extra · 20 Beach, Coins!” (înjumătățește raza și apropie centrul de loc; dezactivat dacă sold < 20 sau deja folosit) și resetarea din meniul de profil.

## Întrebări / probleme
- Deoarece `RouteMap.tsx` (neatins conform „Nu atinge: `src/components/map/**`”) nu expune o metodă imperativă de centrare când `target` este `null`, apăsarea butonului „Spre indiciul următor” închide dialogul fără a recentra camera automat pe noua zonă; harta întreagă rămâne oricum vizibilă în `initialView="map"`.

REVIEW: OK. Lint 0, tsc 0, /hunts 200 direct pe „Treasure hunt” (Comoara planetelor, Sponsorizat de Lunar Mobile, Pornește hunt-ul, pașii blocați), /missions 200 pe „Misiuni”. Zona: offset și rază înjumătățite la indiciu, locul rămâne în zonă; drumul spre loc nu se arată (`target` null); indiciul costă 20 prin `addPoints("clue")`, premiul 200 prin `addPoints("quest")`, fără XP; validarea se resetează la fiecare pas. Note pentru perfecționare: harta nu se recentrează pe zona nouă (RouteMap nu expune centrarea), iar overlay-ul întunecat (z-10) poate acoperi și markerul „Tu”. De confirmat în browser.
