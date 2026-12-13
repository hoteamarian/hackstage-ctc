# T-050: Profilul unui prieten
STATUS: GATA

Fișiere:
- `src/app/app/profil/[id]/page.tsx` (nou: rută dinamică Next 16 cu `params: Promise<{ id: string }>` și `metadata.title = "Prieten · Fan Pass · NIBIRU"`)
- `src/components/profile/FriendProfileScreen.tsx` (nou: profil reactiv din `useAllFriends()` + `generateFriendProfile(friend.seed)`, fallback „Prietenul nu mai e în listă.”, acțiune „Arată pe hartă” pentru sursa `map` cu `sharing`, „Șterge din prieteni” cu `removeFriend` + toast + navigare înapoi pentru sursa `ticket`)
- `src/components/profile/FestivalList.tsx` (nou: listă orizontală de festivaluri cu poster `w-14 aspect-[5/7]`, titlu și `dateRange`, fără buton de scanare și fără badge XP)
- `src/components/profile/AchievementGrid.tsx` (adăugat prop opțional `metrics?: AchievementMetrics` cu fallback la metricile calculate din `usePass()`)

Ce am făcut:
1. Am adăugat prop-ul opțional `metrics?: AchievementMetrics` în `AchievementGrid.tsx`, păstrând neschimbat comportamentul implicit pentru `/app/profil`.
2. Am creat `FestivalList.tsx` pentru afișarea celor `1–5` festivaluri ale prietenului (poster, nume, `dateRange`, `count(n, "festival", "festivaluri")`).
3. Am creat `FriendProfileScreen.tsx` folosind `useAllFriends()` + `useMemo(() => (friend ? generateFriendProfile(friend.seed) : null), [friend])`, același layout pe 2 coloane pe desktop (`lg:grid-cols-2`), link `← Profilul tău` deasupra cardului, card cu `FriendAvatar size="lg"`, `Nivel ${level} ${tier}`, `${num(xp)} XP`, `Din ${city}` când există, acțiune contextuală (`Arată pe hartă` vs `Șterge din prieteni`) și starea pentru id inexistent.
4. Am creat ruta dinamică `src/app/app/profil/[id]/page.tsx` cu `await params` și `decodeURIComponent(id)`, apoi am rulat `pnpm lint`, `pnpm typecheck`, `pnpm test` și verificarea HTTP pentru `/app/profil/andrei`.

Criterii de acceptare:
- [ ] Click pe Andrei în lista de prieteni deschide `/app/profil/andrei` cu nivel, XP, 1–5 festivaluri și realizări; la refresh datele sunt aceleași (ruta răspunde `200`, `generateFriendProfile("andrei")` e determinist; de confirmat click-ul și refresh-ul în browser).
- [ ] Un prieten adăugat prin bilet are alt profil, tot stabil la refresh; „Șterge din prieteni” îl scoate și te duce înapoi (implementat cu `friend.seed` persistat în `fanpass:friends:v1` și `removeFriend(friend.id)` + `router.push(FAN_ROUTES.profile)`; de confirmat interactiv în browser).
- [ ] Un id inexistent arată „Prietenul nu mai e în listă.” (ramura `!friend || !profile` din `FriendProfileScreen.tsx`; de confirmat vizual în browser).
- [x] Realizările prietenului nu au lacăt și nu au „Încă nu” (`AchievementGrid.tsx` folosește `IconCircle` fără lacăt și randează `null` când `!done && goal <= 1`).
- [ ] Profilul tău (`/app/profil`) arată ca înainte (`AchievementGrid` fără `metrics` folosește în continuare `usePass()`; de confirmat vizual în browser).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec; `/app/profil/andrei` răspunde `200` (`eslint` 0, `tsc --noEmit` 0, `vitest run` 22 fișiere / 193 teste trecute, `/app/profil/andrei` → `200`).

Cum testez:
- **Telefon (390 px, `http://192.168.88.126:3000/app/profil`) & Desktop (1440 px, `http://localhost:3000/app/profil`):**
  1. Apasă pe „Andrei” din lista de prieteni: se deschide `/app/profil/andrei` cu nivel, XP, „Arată pe hartă”, `1–5` festivaluri și cele 10 realizări; dă refresh și verifică că valorile rămân identice.
  2. Adaugă un prieten prin bilet, intră pe profilul lui, dă refresh (date stabile), apoi apasă „Șterge din prieteni”: apare toast-ul „… nu mai e în lista ta” și revii pe `/app/profil` fără el.
  3. Deschide `/app/profil/inexistent`: apare cardul „Prietenul nu mai e în listă.” cu linkul „Înapoi la profil”.

Întrebări / probleme:
- Fără browser automat; testarea interactivă pe telefon și desktop trebuie făcută manual.

REVIEW: OK (Claude, 2026-12-13). Rută cu params: Promise + await, FriendProfileScreen reactiv pe useAllFriends, profil din seed cu useMemo, negăsit/Arată pe hartă/Șterge din prieteni conform task-ului, AchievementGrid cu prop metrics (profilul propriu neschimbat). Notă minoră: la refresh pe un prieten adăugat prin bilet poate clipi o fracțiune „Prietenul nu mai e în listă” până la hidratare (snapshot-ul de server e gol); de reparat doar dacă se vede. Lint 0, typecheck 0, 193/193, /app/profil/andrei 200.
