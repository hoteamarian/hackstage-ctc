# T-012: Prietenii care confirmă merg spre punctul de întâlnire

STATUS: GATA

## Fișiere
- `src/components/map/friends.ts`
- `src/components/map/use-friend-finder.tsx`
- `src/components/map/use-meetup.tsx`
- `src/components/map/MapScreen.tsx`
- `.ai/reports/T-012-friends-walk-to-meetup.md`
- `AI_USAGE.md`

## Ce am făcut
- În [friends.ts](file:///c:/Hackathon/hackstage-ctc/src/components/map/friends.ts) am adăugat câmpul opțional `note?: string` pe `FriendPosition`.
- În [use-friend-finder.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/use-friend-finder.tsx) am adăugat `positionOverride`, am aplicat-o peste toate pozițiile din `useFriends`, am prioritizat `selectedPos.note` în `detail` (sub „V-ați întâlnit la …”), am permis afișarea în `extraMarkers` a prietenilor cu poziție suprascrisă chiar dacă `!f.sharing` (fără `onClick`) și am expus `positions` și `markMet(ids, at)`.
- În [use-meetup.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/use-meetup.tsx) am adăugat `getFriendPosition`, calculul rutei `findPath` spre pin cu decalaje `[[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]` (cu pornire de la `hype-play` pentru Maria), ticker de mers `DEMO_SPEED_MPS * 1.5`, `overridePosition`, `arrivedIds` și rândul `inviteRow` cu `Clock`, `Footprints` + metrii rămași, `Check` și „{a ajuns} din {confirmați} au ajuns”.
- În [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx) am legat `positionOverride` și `positionsRef`, toast-ul la sosirea ta (`Ai ajuns. Îi aștepți pe …`) și ecranul „Toată lumea e aici!” cu check animat `motion`, `markMet` și butonul „Gata”.

## Criterii de acceptare
- [x] `npm run build` și `npm run lint` trec.
- [ ] Invită Andrei, Ioana și Vlad la un pin: Andrei (după ~3 s) și Ioana (după ~6 s) pleacă spre pin pe alei, cu „merge spre punctul de întâlnire” în card; Vlad refuză și își vede de drum.
- [ ] Rândul de invitați arată metrii rămași pentru cei pe drum, apoi check la sosire; „2 din 2 au ajuns”.
- [ ] Invită și Maria: apare pe hartă cât merge spre pin, dar nu poate fi aleasă ca țintă.
- [ ] „Mergi spre punct”: dacă ajungi primul, toast „Ai ajuns. Îi aștepți pe …”; când ajung și ei, apare „Toată lumea e aici!” cu check; după „Gata”, prietenii au bulina de întâlnit și se întorc la plimbare.
- [ ] „Anulează întâlnirea” oprește tot; prietenii revin la itinerariul lor.
- [x] Fișiere atinse doar din lista permisă (fără hex și fără `Math.random`).

## Cum testez
1. Deschide `/map` pe `http://localhost:3000/map` sau `http://192.168.88.126:3000/map`.
2. Apasă „Punct de întâlnire”, alege un punct pe hartă, invită Andrei, Ioana, Vlad (și separat testează și cu Maria) și trimite invitația.
3. Urmărește deplasarea prietenilor spre pin pe alei, metrii rămași în `inviteRow`, selectarea lui Andrei pentru a vedea „merge spre punctul de întâlnire” și faptul că Maria apare pe hartă fără să poată fi selectată ca țintă.
4. Apasă „Mergi spre punct”: la sosire apare toast-ul de așteptare, iar după ce ajung toți confirmații apare „Toată lumea e aici!” + „Gata”; după „Gata”, prietenii au bifa verde pe chip-uri și revin la itinerariu.

## Întrebări / probleme
- Criteriile interactive necesită verificare manuală în browser.

REVIEW: OK (Claude, 12 dec). Lint și `tsc` trec, fără `Math.random`. Cei care confirmă pornesc din poziția curentă (Maria de la `hype-play`), pe alei, spre pin cu decalaj per prieten; ceasul intern merge doar cât se mișcă cineva. Override-ul e aplicat pe toate pozițiile; Maria apare pe hartă, dar nu e selectabilă. Rândul de invitați arată metrii rămași; „Toată lumea e aici!” apare doar când nu mai e nimeni în așteptare, „Tu” e la pin și au ajuns toți confirmații, iar `markMet` rulează o singură dată pe întâlnire.
Observație (nu blochează): un prieten care ajunge la pin lângă „Tu” când ținta e el (nu pinul) poate declanșa și promptul „Te-ai întâlnit cu …?” din T-009. E coerent, dar de știut la demo.
