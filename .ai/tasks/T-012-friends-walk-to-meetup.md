# T-012: Prietenii care confirmă merg spre punctul de întâlnire
Prioritate: P0
Scop: după ce un prieten confirmă invitația, el pleacă de unde e spre pinul întâlnirii, pe alei, și îl vezi mișcându-se pe hartă. Când ajungeți toți (tu și toți cei care au confirmat), cardul arată check-ul „Toată lumea e aici!”, iar prietenii sunt marcați ca întâlniți.

**Se face după T-011-fix.**

Fișiere permise: `src/components/map/use-meetup.tsx`, `src/components/map/use-friend-finder.tsx`, `src/components/map/friends.ts` (doar câmpul opțional `note`), `src/components/map/MapScreen.tsx`, `AI_USAGE.md`, `.ai/reports/T-012-friends-walk-to-meetup.md`.
Nu atinge: `RouteMap.tsx`, `pathfinding.ts`, `use-chase-walk.ts`, `/dev/*`. Fără librării noi, fără hex, fără `Math.random`.

## Specificație

### 1. `friends.ts`
`FriendPosition` primește `note?: string` (text pentru card, de exemplu „merge spre punctul de întâlnire”). Nimic altceva.

### 2. `use-friend-finder.tsx`
- Opțiune nouă: `positionOverride?: (id: string, base: FriendPosition | null) => FriendPosition | null`, aplicată pe **toate** pozițiile de la `useFriends` înainte de orice folosire (markeri, țintă, urmărire, snooze).
- Detaliul din card: dacă poziția are `note`, se afișează `note` (are prioritate față de „lângă …” / „merge spre …”, dar nu față de „V-ați întâlnit la …”).
- Întoarce în plus: `positions` (după override) și `markMet(ids: string[], at: string)` (îi adaugă în `met`).

### 3. `use-meetup.tsx`: drumul prietenilor spre pin
- Opțiune nouă: `getFriendPosition: (id: string) => MapPoint | null` (`MapScreen` o dă printr-un ref la `friendFinder.positions`).
- **La confirmare** (în timer-ul răspunsului `accepted`): `walkers[id] = { path: findPath(poziția curentă a prietenului, pin), startedAt: Date.now() }`. Dacă poziția lipsește (Maria nu-și arată locația), prietenul pornește de la `hype-play` (prima oprire din itinerariul ei).
- Pin-ul are un mic decalaj per prieten, ca să nu stea unul peste altul: punctul final = pin + `{ dx, dy }` din `[[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]`, după indexul prietenului în `FRIENDS`.
- `overridePosition(id, base)`: pentru un prieten din `walkers`, `parcurs = (Date.now() − startedAt) / 1000 × DEMO_SPEED_MPS × 1,5`; poziția = `pointAlong(path, parcurs)`, `walking = parcurs < lengthM`, `atId = nextId = null`, `note` = „merge spre punctul de întâlnire” sau „a ajuns la punctul de întâlnire”. Pentru ceilalți întoarce `base`.
- **Maria**, cât merge spre pin, **apare pe hartă** (și-a dat acordul venind la întâlnire): override-ul ei întoarce poziția chiar dacă `base` e `null`. În rândul de sus rămâne marcată cu `EyeOff` și nu poate fi aleasă ca țintă.
- `arrivedIds`: invitații `accepted` care au ajuns (`parcurs ≥ lengthM`).
- `endMeetup()` golește `walkers`; prietenii revin la itinerariul lor.

### 4. `MapScreen.tsx`
- `useFriendFinder({ …, positionOverride: meetup.overridePosition })`.
- **Rândul de invitați** (`inviteRow`, când ținta e pinul): pending → `Clock`; confirmat și pe drum → `Footprints` (lucide) cu metrii rămași (`num`); a ajuns → `Check` pe `bg-success`; nu poate → `X`. Textul din dreapta: „{a ajuns} din {confirmați} au ajuns”.
- **„Tu” la pin:** distanța în linie dreaptă până la pin < 15 m (din poziția afișată). Toast-ul de la sosire devine: „Ai ajuns. Îi aștepți pe {numele celor care nu au ajuns încă}.” (sau nimic, dacă au ajuns toți).
- **Toată lumea e aici:** când „Tu” e la pin, există cel puțin un confirmat și toți confirmații au ajuns, atunci `cardBody` = check animat (ca la T-009, `motion` + `useReducedMotion`), „Toată lumea e aici!” (`text-h3`), „{nume, separate prin virgulă} · {ora}” și butonul „Gata” (`variant="default"`, pe toată lățimea). La prima afișare, `markMet(confirmații, ora curentă)`. „Gata” → `endMeetup()`, iar ținta revine pe prietenul ales.
- Fanul care a ajuns primul vede pe hartă cum vin ceilalți (fără alte comenzi).

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] Invită Andrei, Ioana și Vlad la un pin: Andrei (după ~3 s) și Ioana (după ~6 s) pleacă spre pin pe alei, cu „merge spre punctul de întâlnire” în card; Vlad refuză și își vede de drum.
- [ ] Rândul de invitați arată metrii rămași pentru cei pe drum, apoi check la sosire; „2 din 2 au ajuns”.
- [ ] Invită și Maria: apare pe hartă cât merge spre pin, dar nu poate fi aleasă ca țintă.
- [ ] „Mergi spre punct”: dacă ajungi primul, toast „Ai ajuns. Îi aștepți pe …”; când ajung și ei, apare „Toată lumea e aici!” cu check; după „Gata”, prietenii au bulina de întâlnit și se întorc la plimbare.
- [ ] „Anulează întâlnirea” oprește tot; prietenii revin la itinerariul lor.
- [ ] Fișiere atinse doar din lista permisă.
