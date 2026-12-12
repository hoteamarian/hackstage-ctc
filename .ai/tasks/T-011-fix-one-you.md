# T-011-fix: Un singur „Tu” și o singură selecție în rândul de sus
Prioritate: P0
Scop: când schimbi ținta între pinul întâlnirii și un prieten, „Tu” rămâne unde e (nu sare înapoi la punctul de plecare), iar în rândul de sus e evidențiat un singur chip.

Probleme găsite la review (T-011):
1. `MapScreen` are două urmăriri separate (`friendFinder` și `meetupWalk`), fiecare cu poziția ei. Dacă mergi spre pin și apoi alegi un prieten, „Tu” sare înapoi la start (și invers).
2. Când ținta e pinul, chip-ul „Punct” și prietenul ales au amândouă `ring-2`.

Fișiere permise: `src/components/map/MapScreen.tsx`, `src/components/map/use-friend-finder.tsx`, `AI_USAGE.md`, `.ai/reports/T-011-fix-one-you.md`.

## Specificație
- `MapScreen`: la orice schimbare de țintă (`setFocus`, alegerea unui prieten, chip-ul „Punct”, `handleEndMeetup`, trecerea în `active` după trimitere), înainte de schimbare, oprește urmărirea activă și fă `setStart(displayPos)`. Ambele urmăriri pornesc astfel din poziția curentă a lui „Tu”. Pune logica într-o singură funcție `switchFocus(next)`.
- `useFriendFinder`: opțiune nouă `highlightSelected?: boolean` (implicit `true`). Când e `false`, prietenul ales nu mai are `ring-2` în rândul de sus. `MapScreen` trimite `highlightSelected = !(meetup.mode === "active" && focus === "meetup")`.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] Trimite o întâlnire, „Mergi spre punct”, oprește la jumătate, apoi alege Andrei: „Tu” rămâne pe loc, iar drumul spre Andrei pornește de acolo. Înapoi pe „Punct”: la fel.
- [ ] Când ținta e pinul, doar chip-ul „Punct” e evidențiat; când ținta e un prieten, doar prietenul.
- [ ] Fișiere atinse doar din lista permisă.
