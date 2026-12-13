# T-021: Misiuni pe hartă (Beach, Coins!, validare cu QR, cod, GPS sau quiz)

STATUS: GATA

## Fișiere
- `src/data/missions.ts` (creat)
- `src/components/pass/pass-store.ts` (modificat)
- `src/components/missions/MissionPin.tsx` (creat)
- `src/components/missions/MissionList.tsx` (creat)
- `src/components/missions/MissionValidation.tsx` (creat)
- `src/components/missions/MissionDetail.tsx` (creat)
- `src/components/missions/RewardDialog.tsx` (creat)
- `src/components/missions/MissionsScreen.tsx` (creat)
- `src/app/missions/page.tsx` (creat)
- `.ai/reports/T-021-missions.md` (creat)

## Ce am făcut
- Creat [missions.ts](file:///c:/Hackathon/hackstage-ctc/src/data/missions.ts) cu cei 4 sponsori fictivi (`Orbit Cola`, `Nova Bank`, `Lunar Mobile`, `NIBIRU`), cele 8 misiuni pe `MAP_CATALOG` (`qr`, `quiz`, `staff`, `gps`, `adultOnly`), `STAFF_CODE = "4821"`, `GPS_RADIUS_M = 25`, cele 3 întrebări `QUIZ` și `VALIDATION_LABEL`.
- Extins [pass-store.ts](file:///c:/Hackathon/hackstage-ctc/src/components/pass/pass-store.ts) (cheia `fanpass:pass:v3`) cu `missions` (`{}`) și `adult` (`true`), `startMission`, `completeMission` (acordă exclusiv `Beach, Coins!` prin `addPoints("mission", ...)`, fără XP) și `setAdult`, resetate de `resetPass()`.
- Creat [MissionPin.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionPin.tsx) (`size-11` cu `data-map-ui`, cerc 32 px cu halo `animate-ping` pentru cele disponibile, `Check` pentru făcute, `18+` pentru blocate, `ring-4 ring-brand-gold` când e selectat), [MissionList.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionList.tsx) (sortare disponibile după distanță → blocate → făcute + `Segmented` „Vârsta în demo”), [MissionValidation.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionValidation.tsx) (`qr`, `staff` cu 4 câmpuri `inputMode="numeric"`, `gps` live cu rază `25 m`, `quiz` 2/3 corecte), [MissionDetail.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionDetail.tsx) și [RewardDialog.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/RewardDialog.tsx) (confetti `motion/react` dezactivate cu `useReducedMotion`).
- Creat [MissionsScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionsScreen.tsx) (folosind `RouteMap` și `useChaseWalk` prin import, fără `onPrimaryAction`) și pagina [page.tsx](file:///c:/Hackathon/hackstage-ctc/src/app/missions/page.tsx) (`/missions`).

## Criterii de acceptare
- [ ] `/missions` se deschide (200), iar tab-ul „Misiuni” din meniu e activ. Harta arată cele 8 pini de misiune, cu halo, plus „Tu” la intrarea nord (neverificat vizual în browser).
- [ ] Lista arată „8 disponibile · 0 făcute”, sortată după distanță (neverificat vizual în browser).
- [ ] Tap pe pinul Orbit Cola → detaliul, cu ruta pe alei de la „Tu”. „Pornește misiunea”, apoi „Simulează scanarea QR” → dialogul „+20 Beach, Coins!” cu confetti. Pinul devine gri, cu bifă, iar lista arată „1 făcute” (neverificat interactiv în browser).
- [ ] Pe `/pass`, soldul a crescut cu 20, XP-ul nu s-a schimbat, iar în istoric apare „Misiune: Refill cu pahar reutilizabil · +20 Beach, Coins!” (neverificat interactiv în browser).
- [ ] Misiunea de la roată (GPS): „Sunt aici” e dezactivat departe. „Mergi până acolo” îl duce pe „Tu” pe alei, distanța scade live, iar sub 25 m butonul se activează (neverificat interactiv în browser).
- [ ] Codul: 4821 validează, alt cod nu activează butonul (neverificat interactiv în browser).
- [ ] Quiz-ul: cu 1 răspuns corect arată „1 din 3 corecte. Mai încearcă.”, cu 2 sau 3 validează (neverificat interactiv în browser).
- [ ] „sub 18” blochează „Toast la Berărie” (pin și rând cu „18+”, buton dezactivat) (neverificat interactiv în browser).
- [ ] O misiune făcută nu se poate valida a doua oară (verificat în cod în `completeMission`; neverificat interactiv).
- [ ] Tap pe un pin de misiune nu mută „Tu”; tap pe hartă în afara pinilor îl mută (neverificat interactiv în browser).
- [ ] „Resetează” (din meniul de profil) readuce toate misiunile la nepornite (neverificat interactiv în browser).
- [ ] Pe 390 px și pe iPhone, pinii și butoanele au cel puțin 44 px, iar cardul se glisează ca pe `/map` (notă: vezi secțiunea de mai jos despre `cardBody` în `RouteMap`).
- [x] `npm run lint` și `npx tsc --noEmit` trec (`LINT_EXIT=0`, `TSC_EXIT=0`, fără hex, fără „puncte”/„Beach Coins”).

## Cum testez
1. Deschide `http://localhost:3000/missions` → verifică cei 8 pini pulsanți pe hartă, „Tu” la Intrare nord și lista `8 disponibile · 0 făcute`.
2. Apasă pinul `OC` (`sponsor-1`), pornește misiunea și apasă „Simulează scanarea QR” → popup „+20 Beach, Coins!” cu confetti, apoi verifică `/pass` (sold `+20`, `0 XP`, intrare în Istoric).
3. Testează misiunea GPS de la Roata panoramică („Mergi până acolo” → distanța scade sub 25 m și activează „Sunt aici”), misiunea cu cod (`4821`), quiz-ul (1/3 eroare, 2/3 succes) și comutarea pe „sub 18” (blochează „Toast la Berărie”).
4. Testează resetarea din meniul de profil și tap-ul pe pin vs hartă.

## Întrebări / probleme
- `RouteMap.tsx` (neatins conform „Nu atinge: `src/components/map/**`”) dezactivează plierea cardului atunci când `cardBody` este prezent (`!cardBody`); am limitat înălțimea `MissionList` (`max-h-[36dvh]`) și `MissionDetail` (`max-h-[46dvh]`) ca harta să rămână vizibilă deasupra cardului pe `390 px`. Dacă se dorește și plierea/glisarea listei de misiuni peste `RouteMap`, e necesară o ajustare separată în `RouteMap`.

REVIEW: OK. Lint 0, tsc 0, /missions 200 cu „Misiuni pe hartă”, „8 disponibile · 0 făcute”, lista și comutatorul de vârstă; /map și /pass 200; fără mărci reale. Pinii au `data-map-ui` și 44 px, misiunile dau doar Beach, Coins! prin `addPoints("mission")`, o misiune făcută nu mai plătește, codul, GPS-ul (25 m) și quiz-ul (2 din 3) sunt cum cere task-ul, animația QR respectă reduced motion. Notă: `RouteMap` nu pliază cardul când are `cardBody`, așa că lista are înălțime limitată; glisarea cardului intră la perfecționare (atinge `src/components/map`). De confirmat în browser și pe iPhone.
