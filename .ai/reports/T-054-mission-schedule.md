# T-054: Misiuni cu program real și pauză
STATUS: GATA

Fișiere:
- `src/data/missions.ts` (adăugată interfața `MissionSchedule`, înlocuit câmpul `window` cu `schedule: MissionSchedule | null` și `paused: boolean` pe `Mission` și pe toate cele 17 misiuni cu intervalele exacte din specificație)
- `src/components/catalog/mission-schedule.ts` (nou: `MissionPhase`, `PHASE_LABEL`, `timeToMinute`, `minuteToTime`, `parseWindow`, `phaseOf`, `scheduleLabel`)
- `src/components/catalog/catalog-store.ts` (validare `schedule`/`paused` în `isValidMission`, migrare automată la citirea din `localStorage` a misiunilor vechi cu `window`, regulă nouă de validare a intervalului în `validateMission`, și `setMissionPaused(id, paused)`)
- `src/components/missions/live-missions.ts` (`clock` delegă la `minuteToTime`; `liveMissionOf` setează `schedule: { from: i.startedAt, to: i.endsAt }` și `paused: false`)
- `src/components/missions/MissionsScreen.tsx` (citește `useFestival((s) => s.minute)`, filtrează lista la misiunile `active` / `upcoming` + excepția `started`, și afișează pini pe hartă doar pentru misiunile `active`)
- `src/components/missions/MissionList.tsx` (rândurile active afișează `, până la {minuteToTime(to)}` doar când `schedule !== null`; misiunile `upcoming` apar sortate după `from` sub subtitlul „Mai târziu” cu `opacity-60` și `Începe la {minuteToTime(from)}`)
- `src/components/missions/MissionDetail.tsx` (primește `phase`, afișează `scheduleLabel` pentru misiunile din catalog și buton dezactivat `Începe la {minuteToTime(from)}` când `phase === "upcoming"` și `status === "available"`)
- `src/components/organizer/content/MissionForm.tsx` (înlocuit câmpul `Interval` cu checkbox `Toată seara` și două `Input type="time"` `De la` / `Până la` + textul explicativ de noapte; păstrează `paused`)
- `src/components/organizer/content/MissionsTable.tsx` (coloana `Program` cu `scheduleLabel(m)` și pastila de stare după `phaseOf(m, minute)`, plus buton `Pauză` / `Pornește` cu toast înainte de `Editează`)
- `test/mission-schedule.test.ts` (nou: 6 teste pentru `timeToMinute`, `minuteToTime`, `parseWindow`, `phaseOf`, `scheduleLabel` și `validateMission`)
- `test/catalog-store.test.ts` (actualizat testul de interval la regula `schedule`)
- `test/live-missions.test.ts` (înlocuit `window` cu `schedule` și `paused: false`)

Ce am făcut:
1. Am înlocuit câmpul text `window` cu `schedule: MissionSchedule | null` și `paused: boolean` în `src/data/missions.ts` și am creat modulul pur `src/components/catalog/mission-schedule.ts` (`timeToMinute`, `minuteToTime`, `parseWindow`, `phaseOf`, `scheduleLabel`, `PHASE_LABEL`).
2. Am actualizat `catalog-store.ts` cu migrarea compatibilă a misiunilor vechi din `localStorage` (`window` → `schedule` + ștergerea lui `window`), validarea intervalului (`≥ 15 min`, `0 ≤ from < to ≤ 2880`) și `setMissionPaused(id, paused)`.
3. Am actualizat `live-missions.ts`, `MissionsScreen.tsx`, `MissionList.tsx` și `MissionDetail.tsx` să filtreze după ceasul festivalului (`useFestival((s) => s.minute)`), să ascundă misiunile `ended`/`paused` (păstrând excepția pentru cele `started`) și să grupeze misiunile `upcoming` sub „Mai târziu”.
4. Am actualizat `MissionForm.tsx` (checkbox „Toată seara” + `De la`/`Până la`) și `MissionsTable.tsx` (coloana „Program” cu stare live și buton `Pauză`/`Pornește`), apoi am adăugat și actualizat testele.

Criterii de acceptare:
- [ ] La 22:40, în Misiuni apare `kafe-cafea` sub „Mai târziu” cu „Începe la 00:00”, iar pe hartă nu are pin (`phaseOf` și filtrarea din `MissionsScreen`/`MissionList` sunt verificate în cod și teste; verificarea vizuală în browser rămâne de făcut de Sebi).
- [ ] `Pauză` pe o misiune în Organizator → dispare imediat din aplicația de fan deschisă în același browser; `Pornește` → reapare (`setMissionPaused` scrie în `fanpass:catalog:v1` cu sincronizare prin `storage`; de confirmat interactiv în browser).
- [ ] O misiune salvată cu 23:00–01:00 apare la fan între 23:00 și 01:00 (verificat prin `timeToMinute` + `phaseOf`; de confirmat pe ceasul simulatorului în browser).
- [ ] Catalog editat înainte (cu `window`) se citește fără pierderi (`migrateMission` din `catalog-store.ts` + `parseWindow` verificate în cod; de confirmat în browser pe un `localStorage` existent).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0 erori/0 avertismente, `tsc --noEmit` 0, `vitest run` 24 fișiere / 204 teste trecute; `/misiuni` și `/app/misiuni` răspund `200`).

Cum testez:
- **Organizator (`/misiuni`) & Fan alături (`/app/misiuni`):**
  1. Deschide `/app/misiuni` la minutul demo `22:40`: verifică secțiunea „Mai târziu” (`Cafea după miezul nopții`, „Începe la 00:00”, opacitate redusă, buton dezactivat în detaliu și fără pin pe hartă).
  2. În `/misiuni` (Organizator), apasă `Pauză` pe o misiune activă: verifică toast-ul „Misiunea e pe pauză”, pastila „Pe pauză” în coloana Program și dispariția imediată în fereastra de fan; apasă `Pornește` și verifică reapariția.
  3. Adaugă sau editează o misiune cu „Toată seara” debifat (`23:00` → `01:00`), pornește scenariul și verifică apariția ei între `23:00` și `01:00`.

Ce n-am putut face / observații:
- Nu am rulat verificări interactive în browser (click pe Pauză/Pornește între două ferestre și testare cu date vechi în `localStorage`), neavând browser automat activ în această sesiune.

REVIEW: OK. Fix Claude: în „Mai târziu” recompensa e cea de bază (fără ×2 de la standul liniștit), misiunea n-a început. Lint, typecheck, 204/204 teste; /misiuni, /app/misiuni, /app/harta 200. De confirmat în browser: Pauză/Pornește cu fanul alături și kafe-cafea sub „Mai târziu” la 22:40.
