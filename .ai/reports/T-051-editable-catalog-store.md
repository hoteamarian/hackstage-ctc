# T-051: Catalogul editabil (sponsori, misiuni, treasure hunt) ca sursă unică
STATUS: GATA

Fișiere:
- `src/data/hunt.ts` (exportată interfața `Hunt`, `HUNT` tipat ca `Hunt` fără modificări de valori)
- `src/components/catalog/catalog-store.ts` (nou: `Catalog`, `DEMO_CATALOG`, `SPONSOR_COLORS`, store `localStorage` `fanpass:catalog:v1` cu `useSyncExternalStore` + eveniment `storage`, `getCatalog`, `useCatalog`, `sponsorOf`, `upsertSponsor`, `deleteSponsor`, `upsertMission`, `deleteMission`, `setHunt`, `resetCatalog`, `newId`, `validateSponsor`, `validateMission`, `validateHunt`)
- `src/components/pass/pass-store.ts` (adăugat `resetHuntProgress()`, înlocuite `MISSIONS`, `HUNT` și `sponsorOf` cu `getCatalog()` și `sponsorOf` din `catalog-store.ts`)
- `src/components/home/HomeScreen.tsx` (folosește `useCatalog()`)
- `src/components/missions/HuntPanel.tsx` (folosește `useCatalog()` și `sponsorOf` din `catalog-store.ts`)
- `src/components/missions/MissionDetail.tsx` (`sponsorOf` din `catalog-store.ts`)
- `src/components/missions/MissionList.tsx` (`sponsors` din `useCatalog()`)
- `src/components/missions/MissionPin.tsx` (`sponsorOf` din `catalog-store.ts`)
- `src/components/missions/MissionsScreen.tsx` (`missions`, `hunt`, `sponsorOf` din `catalog-store.ts`)
- `src/components/missions/live-missions.ts` (`getCatalog()` în `liveMissionOf` și `useCatalog()` în `useLiveMissions`)
- `src/components/profile/achievements.ts` (`getCatalog().missions` în `metricsFrom`)
- `src/components/shop/OrderQrDialog.tsx` (`sponsorOf` din `catalog-store.ts`)
- `src/components/shop/OrdersScreen.tsx` (`sponsorOf` din `catalog-store.ts`)
- `test/catalog-store.test.ts` (nou: 5 teste pentru `DEMO_CATALOG`, mesajele exacte de validare și protecția la `deleteSponsor`)

Ce am făcut:
1. Am exportat `Hunt` din `src/data/hunt.ts` și am creat `src/components/catalog/catalog-store.ts` pe același model ca `pass-store.ts` (`localStorage["fanpass:catalog:v1"]`, `useSyncExternalStore`, ascultător `storage`, server snapshot stabil `DEMO_CATALOG` și fallback la `DEMO_CATALOG` la JSON corupt sau câmpuri lipsă).
2. Am implementat operațiile CRUD (`upsertSponsor`, `deleteSponsor`, `upsertMission`, `deleteMission`, `setHunt` cu `resetHuntProgress()`, `resetCatalog`), paleta `SPONSOR_COLORS`, `newId` și validatorii puri `validateSponsor`, `validateMission`, `validateHunt` cu mesajele exacte din specificație.
3. Am înlocuit 1:1 sursele de date în `pass-store.ts`, `live-missions.ts`, `achievements.ts`, `HomeScreen.tsx`, `HuntPanel.tsx`, `MissionDetail.tsx`, `MissionList.tsx`, `MissionPin.tsx`, `MissionsScreen.tsx`, `OrderQrDialog.tsx` și `OrdersScreen.tsx`, păstrând `src/data/missions.ts`, `src/data/quests.ts` și fișierele lui Marian neatinse.
4. Am adăugat `test/catalog-store.test.ts` și am verificat importurile cu `git grep`, `pnpm lint`, `pnpm typecheck` și `pnpm test`.

Criterii de acceptare:
- [ ] Aplicația de fan arată și se comportă exact ca înainte (toți consumatorii citesc `DEMO_CATALOG` implicit; de confirmat vizual în browser pe `/app`, `/app/misiuni`, `/app/comoara`, `/app/shop/comenzi`, `/app/profil`).
- [x] `git grep --untracked -n "@/data/missions" -- src/components` confirmă că `MISSIONS` și `SPONSORS` mai sunt importate doar în `src/components/catalog/catalog-store.ts` (restul fișierelor păstrează doar tipuri, `GPS_RADIUS_M`, `STAFF_CODE`, `QUIZ`, `VALIDATION_LABEL`).
- [x] Cu JSON stricat în `localStorage["fanpass:catalog:v1"]`, `readFromStorage()` validează forma fiecărui sponsor, misiune și pas de hunt și revine la `DEMO_CATALOG` fără eroare.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0 erori/0 avertismente, `tsc --noEmit` 0, `vitest run` 23 fișiere / 198 teste trecute).

Cum testez:
- **Telefon (390 px) & Desktop (1440 px):**
  1. Verifică `/app`, `/app/misiuni`, `/app/comoara`, `/app/shop/comenzi` și `/app/profil` că afișează aceleași date ca înainte.
  2. În DevTools Console, rulează `localStorage.setItem("fanpass:catalog:v1", "{invalid")` și dă refresh: aplicația pornește normal cu datele demo.

Întrebări / probleme:
- Fără browser automat în această sesiune; verificarea vizuală și a fallback-ului în `localStorage` în browser rămân manuale pentru Sebi.

REVIEW: OK (Claude, 2026-12-13). catalog-store pe modelul pass-store (snapshot cache-uit, server snapshot = demo, storage event, fallback la JSON stricat), toți consumatorii mutați (git grep fără MISSIONS/SPONSORS/HUNT în componente), ciclul de import catalog-store ↔ pass-store e doar la apel (sigur). Lint 0, typecheck 0, 198/198, toate paginile de fan 200.
