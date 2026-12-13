# T-058: Profil cu misiunile tale, realizări anunțate și festivaluri comune
STATUS: GATA

Fișiere:
- `src/components/pass/pass-store.ts` (adăugat câmpul opțional `mission?: { id: string; sponsorId: string }` în `PassEntry`, parametrul opțional `mission` în `addPoints` și transmis `{ id: mission.id, sponsorId: mission.sponsorId }` din `completeMission`)
- `src/components/profile/mission-history.ts` (nou: `MissionHistoryItem` și funcția pură `missionHistory(entries)` care extrage intrările de misiune cele mai noi primele, păstrând compatibilitatea cu etichetele vechi `Misiune: ` / `Misiune live: ` și eliminând prefixul/sufixul `(×2)`)
- `src/components/profile/MissionHistory.tsx` (nou: secțiunea `Misiunile tale` în profil, primele 5 vizibile + buton `ghost` `Vezi toate ({n})` / `Arată mai puține`, stare goală cu link `Vezi misiunile`)
- `src/components/profile/AchievementToasts.tsx` (nou: monitorizează realizările câștigate din `usePass()` fără toast la montare/refresh și afișează `toast("Realizare nouă: {title}", { description, icon })` pentru cele nou câștigate)
- `src/components/profile/ProfileScreen.tsx` (inserat `<MissionHistory />` în coloana stângă între `<EventsSection />` și `<FriendsList />`)
- `src/components/profile/FestivalList.tsx` (prop opțional `mine?: Set<string>`, subtitlu `Ați fost împreună la {count(k, "festival", "festivaluri")}.` și pastilă `Și tu` pe festivalurile comune)
- `src/components/profile/FriendProfileScreen.tsx` (construiește `mine` din `usePass().tickets` cu `scannedAt !== null` și îl pasează către `FestivalList`)
- `src/app/app/layout.tsx` (montat `<AchievementToasts />` lângă `<RewardBurst />`)
- `test/mission-history.test.ts` (nou: 4 teste pentru intrări cu `mission`, intrări vechi cu `(×2)`, misiuni live și excludere shop/bilete/hunt/pass)

Ce am făcut:
1. Am extins `PassEntry` și `addPoints` în `pass-store.ts` cu câmpul opțional `mission` și am creat parser-ul pur `missionHistory` cu testele aferente în `test/mission-history.test.ts`.
2. Am creat secțiunea `MissionHistory.tsx` (primele 5 misiuni + toggle `Vezi toate` fără înălțime maximă) și am montat-o în `ProfileScreen.tsx` între evenimente și prieteni.
3. Am creat `AchievementToasts.tsx` în `src/app/app/layout.tsx` pentru a anunța prin toast realizările nou câștigate fără a le re-anunța la refresh.
4. Am adăugat `mine?: Set<string>` și marcajul `Și tu` + textul comun în `FestivalList.tsx` și `FriendProfileScreen.tsx`, apoi am rulat `pnpm lint`, `pnpm typecheck` și `pnpm test`.

Criterii de acceptare:
- [ ] Termini o misiune → apare prima în „Misiunile tale”, cu sponsorul și recompensa (`completeMission` trimite `{ id, sponsorId }` în `PassEntry`, iar `missionHistory` sortează descrescător după `at`/ordine; de confirmat vizual în `/app/profil`).
- [ ] Cu 7 misiuni terminate se văd 5 și „Vezi toate (7)”; click → toate 7, butonul devine „Arată mai puține” (implementat în `MissionHistory.tsx`; de confirmat în browser).
- [ ] Prima misiune terminată → toast „Realizare nouă: …” cu iconița; refresh → fără toast (`prevEarnedRef` reține setul inițial în primul `useEffect`; de confirmat în browser).
- [ ] Pe profilul unui prieten, festivalurile la care ai bilet scanat au „Și tu” (`FestivalList` + `FriendProfileScreen`; de confirmat în browser).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0 erori/0 avertismente, `tsc --noEmit` 0, `vitest run` 27 fișiere / 214 teste trecute).

Cum testez:
- **Telefon (390 px) & Desktop (1440 px):**
  1. Termină prima misiune în `/app/misiuni`: verifică toast-ul „Realizare nouă: Prima misiune” cu iconița ei; dă refresh și verifică că toast-ul nu reapare.
  2. Deschide `/app/profil` și verifică secțiunea „Misiunile tale” (sponsor, oră, `+N`); termină 7 misiuni și testează „Vezi toate (7)” / „Arată mai puține”.
  3. Scanează bilete în `/app/pass`, apoi intră pe `/app/profil/andrei` și verifică textul „Ați fost împreună la …” și pastila `Și tu` pe festivalurile comune.

Ce n-am putut face / observații:
- Nu am rulat verificări interactive în browser în această sesiune (apariția toast-ului și randarea vizuală în profil/prieten rămân de confirmat manual).

REVIEW: OK după fix Claude: AchievementToasts lua punctul de plecare din starea goală de pe server (prima randare la hidratare), deci la fiecare refresh ar fi anunțat din nou toate realizările. Acum punctul de plecare se ia la 500 ms după montare.
