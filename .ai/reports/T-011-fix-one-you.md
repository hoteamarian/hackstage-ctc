# T-011-fix: Un singur „Tu” și o singură selecție în rândul de sus

STATUS: GATA

## Fișiere
- `src/components/map/MapScreen.tsx`
- `src/components/map/use-friend-finder.tsx`
- `.ai/reports/T-011-fix-one-you.md`
- `AI_USAGE.md`

## Ce am făcut
- În [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx) am introdus `switchFocus(next)` care oprește urmărirea activă (`friendWalking` / `meetupWalking`), sincronizează `start` la `displayPos` și comută `focus`, apelată la click pe chip-ul „Punct”, la `onFriendSelect`, în `handleEndMeetup`, `handleStartPicking` și `handleMapClick` (înainte de `placeDraft`).
- Inițializat `focus` la `"friend"`, iar la tranziția `meetup.mode === "active"` după trimitere `focus` devine `"meetup"` (între timp mersul a fost deja oprit și `start` sincronizat).
- În [use-friend-finder.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/use-friend-finder.tsx) am adăugat opțiunea `highlightSelected = true`; când este `false`, chip-ul prietenului selectat nu mai primește `ring-2` sau `aria-pressed`. `MapScreen` trimite `highlightSelected={!isMeetupFocused}`.

## Criterii de acceptare
- [x] `npm run build` și `npm run lint` trec.
- [ ] Trimite o întâlnire, „Mergi spre punct”, oprește la jumătate, apoi alege Andrei: „Tu” rămâne pe loc, iar drumul spre Andrei pornește de acolo. Înapoi pe „Punct”: la fel.
- [ ] Când ținta e pinul, doar chip-ul „Punct” e evidențiat; când ținta e un prieten, doar prietenul.
- [x] Fișiere atinse doar din lista permisă (fără hex și fără `Math.random`).

## Cum testez
1. Deschide `/map`.
2. Creează o întâlnire și apasă „Mergi spre punct”; după câțiva pași apasă „Oprește” și selectează chip-ul `AN` (Andrei): „Tu” rămâne în poziția curentă, iar traseul spre Andrei pornește de acolo; în rândul de sus doar `AN` are inelul de selecție.
3. Apasă din nou „Punct · HH:mm” (doar chip-ul „Punct” are inelul), apoi verifică la fel că „Tu” nu sare înapoi la start.

## Întrebări / probleme
- Criteriile interactive necesită verificare manuală în browser.

REVIEW: OK (Claude, 12 dec). Lint și `tsc` trec. `switchFocus` oprește urmăririle și pornește din poziția afișată; alegerea locului trece prin `switchFocus`, deci la trimitere „Tu” rămâne pe loc. `highlightSelected` scoate inelul de pe prieten când ținta e pinul.
