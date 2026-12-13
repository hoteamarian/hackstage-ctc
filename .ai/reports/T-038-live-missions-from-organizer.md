# T-038: Misiunile se schimbă după seara live (organizator → fan)
STATUS: GATA

Fișiere:
- `src/components/missions/live-missions.ts` (nou: `LoadState`, pragurile cu histerezis `BONUS_ENTER`/`BONUS_EXIT`/`FULL_ENTER`/`FULL_EXIT`, `nextLoadState`, `clock`, `toCoins`, `liveMissionOf` și hook-ul `useLiveMissions` cu selector pe string + `useRef` + `useMemo`)
- `src/components/pass/pass-store.ts` (doar `startMission(id, mission?)` și `completeMission(id, opts?)` cu etichetele `Misiune live: …` și `Misiune: … (×2)`)
- `src/components/missions/MissionsScreen.tsx` (`useLiveMissions`, căutare în `[...liveMissions, ...MISSIONS]`, pini live și `loadState`, anularea selecției dacă misiunea live dispare, sumar cu misiuni live)
- `src/components/missions/MissionList.tsx` (secțiunea „Acum în festival” cu insignă `Live`, ascunderea live-urilor `done`, `×2 acum` și sumă dublă la `"bonus"`, `Plin acum` cu `opacity-60` și sortare după cele disponibile la `"full"`, sumar actualizat)
- `src/components/missions/MissionDetail.tsx` (`loadState` și `liveInfo`, textele de bonus/plin, `perk` + „Până la HH:MM”, butoanele de start și validare dezactivate la `"full"`, `startMission`/`completeMission` cu opțiuni)
- `src/components/missions/MissionPin.tsx` (`loadState`, pastilă `×2` la `"bonus"`, pin gri fără puls la `"full"`, inel pulsând pe `bg-primary` la misiuni live)
- `test/live-missions.test.ts` (nou: 8 teste unitare pentru `nextLoadState`, `clock`, `toCoins` și `liveMissionOf`)

Ce am făcut:
1. Am implementat logica pură și hook-ul `useLiveMissions()` în `src/components/missions/live-missions.ts`, abonat la `useFestival` printr-un selector ce întoarce un string (`loadSig||liveSig`), astfel încât componentele să nu se re-randeze la fiecare 0,5 s cât timp stările cu histerezis și intervențiile live nu se schimbă.
2. Am extins `startMission` și `completeMission` în `src/components/pass/pass-store.ts` pentru a accepta misiuni live și recompense duble (`×2`), cu etichetele cerute în istoric.
3. Am integrat misiunile live și stările `bonus` / `normal` / `full` în `MissionsScreen`, `MissionList`, `MissionDetail` și `MissionPin`, păstrând textele fără „puncte” (prin `toCoins`).
4. Am creat `test/live-missions.test.ts` și am verificat cu `pnpm lint`, `pnpm typecheck`, `pnpm test` și rutele HTTP.

Criterii de acceptare:
- [ ] Organizatorul deschis pe `/`, cu „Fan alături” pe `/app/misiuni`, scenariul pornit (neputut verifica live în două tab-uri fără browser automat):
  - când în Rezultate apare „Quest la NIBIRU Central Stage”, la fan apare în aceeași secundă în „Acum în festival”, cu `+185 Beach, Coins!` și „până la 23:30”;
  - când e oprit sau expiră, dispare (logică implementată în `useLiveMissions` + anularea selecției în `MissionsScreen`).
- [ ] Un pont spre un bar apare la fel. „Pont de revenire” (`pont-timp`, fără destinație) nu apare (cazurile `pont` și `pont-timp` acoperite în `test/live-missions.test.ts`, de confirmat vizual în UI).
- [ ] Atingi misiunea live: harta arată drumul; ajungi (sau tragi „Tu” acolo), validezi GPS și primești exact `points` Beach, Coins!; în istoricul din Pass apare „Misiune live: …” (de confirmat în browser).
- [ ] Standul Nova Bank, aproape gol: misiunea lui arată `×2 acum` și dă dublu. Un stand peste 85%: `Plin acum`, butoanele dezactivate. Insignele nu clipesc la prag (histerezis verificat în `test/live-missions.test.ts`, UI de confirmat în browser).
- [ ] `/app/misiuni` deschis singur pe telefon (fără organizator) merge la fel, pe seara rulată local (de confirmat pe telefon; `FestivalFeed` alimentează `useFestival`, rutele `/app/misiuni` și `/app/comoara` răspund `200`).
- [ ] Harta de pe `/app/misiuni` rămâne fluidă: ecranul nu se re-randează la fiecare 0,5 s, ci doar când se schimbă o stare (implementat prin selector string + `useRef` + `useMemo`; de confirmat în React DevTools / browser).
- [x] Fără „puncte” în textele afișate fanului; peste tot „Beach, Coins!” (`toCoins` aplicat pe `title`, `text` și `perk`, verificat în `test/live-missions.test.ts`).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 20 fișiere / 186 teste trecute, inclusiv `test/live-missions.test.ts` 8/8).

Cum testez:
- **Desktop (1440 px, două ferestre/tab-uri: `http://localhost:3000/rezultate` și `http://localhost:3000/app/misiuni`):**
  1. Pornește scenariul în panoul organizatorului (`/` sau `/rezultate`) și urmărește apariția unui quest (ex. NIBIRU Central Stage) sau pont cu destinație în „Intervenții”.
  2. Pe `/app/misiuni`, verifică secțiunea „Acum în festival” (insignă `Live`, `+N Beach, Coins!`, `până la HH:MM`, `perk`) și pinul live cu inel pulsând roz pe hartă.
  3. Deschide misiunea live, mută „Tu” la destinație (prin drag sau „Mergi spre …”), confirmă sosirea GPS și verifică în `/app/pass` intrarea „Misiune live: …”.
  4. Oprește intervenția la organizator sau las-o să expire: misiunea dispare din listă și de pe hartă (și selecția se închide dacă era deschisă).
  5. Urmărește un stand liniștit (< 30% încărcare, ex. Nova Bank): verifică insigna `×2 acum`, suma dublă în listă/detaliu, pastila `×2` pe pin și eticheta `(×2)` în istoricul Pass după validare.
  6. Urmărește o zonă plină (≥ 85%): verifică `Plin acum`, estomparea (`opacity-60`), pinul gri și dezactivarea butoanelor de start și validare în detaliu.
- **Telefon (390 px, `http://192.168.88.126:3000/app/misiuni`):**
  1. Deschide `/app/misiuni` singur pe telefon, verifică fluiditatea hărții (pan/pinch fără blocaje la tick-ul de 0,5 s) și apariția misiunilor live din seara locală.

Întrebări / probleme:
- Nu am browser automat în această sesiune; verificarea sincronizării live în UI și a absenței re-randărilor la 0,5 s trebuie confirmată manual de Sebi.

REVIEW: OK. Fără fix-uri. lint și typecheck trec; `test/live-missions.test.ts` trece; cele 18 teste picate (catalog, interventions, results) vin din `src/data/quests.ts` (T-039, în lucru), nu din acest task. De confirmat de Sebi cu organizatorul și „Fan alături”.
