# T-042: În misiuni intră doar quest-urile lansate de organizator, cu datele din analiză
STATUS: GATA

Fișiere:
- `src/components/missions/live-missions.ts` (filtrare exclusiv `i.kind === "quest"` în `liveMissionOf`, `liveSig` și `useMemo`; `LiveInfo` cu `startedAt`, `loadPct` rotunjit la 5, `accepted`, fără `kind`; helper-ul exportat `fansLabel(n)`)
- `src/components/missions/MissionList.tsx` (rând nou în „Acum în festival” cu `Ocupare acum X%. ${fansLabel(accepted)}` sau `fansLabel(accepted)` fără ocupare, deasupra lui `perk`, fără „·”)
- `src/components/missions/MissionDetail.tsx` (bloc „De ce acum” sub descriere, înainte de `perk`, cu ora lansării, ocuparea la destinație dacă există și `fansLabel(accepted)`)
- `test/live-missions.test.ts` (actualizat testul `sponsor-1` pe `quest`, adăugat test pentru `pont` activ → `null` și test pentru `fansLabel` pe valorile 0, 1, 7, 19, 20, 34, 101, 120)

Ce am făcut:
1. În `src/components/missions/live-missions.ts`, am restrâns `liveMissionOf` și filtrele din `useLiveMissions` la `i.kind === "quest"`, am înlocuit `kind` din `LiveInfo` cu `startedAt`, `loadPct` (rotunjit la multiplu de 5 în 0–100, inclus ca `pct ?? -5` și `i.accepted` în semnătura selectorului) și `accepted`, și am adăugat `fansLabel(n)`.
2. În `src/components/missions/MissionList.tsx`, fiecare rând din „Acum în festival” afișează sub loc/distanță linia `Ocupare acum ${loadPct}%. ${fansLabel(accepted)}` (sau doar `fansLabel` fără ocupare), fără „·”.
3. În `src/components/missions/MissionDetail.tsx`, pentru misiunile live apare sub descriere (înainte de `perk`) blocul „De ce acum” cu `Lansat de echipa festivalului la HH:MM`, `Ocupare acum la <loc>: X%` (când `loadPct !== null`) și `fansLabel(accepted)`.
4. Am actualizat `test/live-missions.test.ts` și am rulat `pnpm lint`, `pnpm typecheck`, `pnpm test`, verificare `git grep` fără „·” și `/app/misiuni` (`200 OK`).

Criterii de acceptare:
- [ ] În „Acum în festival” nu mai apare niciun pont (ex. redirecționări de la un bar aglomerat la alt bar); apar doar quest-urile active din tabul Organizator (`liveMissionOf` pentru `pont` activ testat în `test/live-missions.test.ts`; afișarea în browser de confirmat manual).
- [ ] Fiecare quest din listă are rândul „Ocupare acum X%. N fani au pornit deja” și cifrele se schimbă în timp ce simularea rulează (selectorul include `accepted` și `load` rotunjit la 5; de confirmat live în browser).
- [ ] Detaliul unui quest arată blocul „De ce acum” cu ora lansării, ocuparea și fanii (implementat în `MissionDetail.tsx`; de confirmat vizual în browser).
- [x] Misiunile fixe (sponsori) nu se schimbă (`src/data/missions.ts` și grupurile sponsorilor au rămas neatinse).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 20 fișiere / 188 teste trecute, inclusiv `test/live-missions.test.ts` 10/10).

Cum testez:
- **Desktop (1440 px, `http://localhost:3000/rezultate` + `http://localhost:3000/app/misiuni`) & Telefon (390 px, `http://192.168.88.126:3000/app/misiuni`):**
  1. Pornește scenariul în panoul organizatorului (`/` sau `/rezultate`): la `23:00` apar intervenții — verifică faptul că în „Acum în festival” de pe `/app/misiuni` apar doar quest-urile (ex. NIBIRU Central Stage), nu și ponturile de redirecționare spre baruri.
  2. Pe rândurile din „Acum în festival”, verifică textul „Ocupare acum X%. … fani…” și actualizarea cifrelor pe măsură ce simularea înaintează.
  3. Deschide un quest din listă sau de pe hartă și verifică blocul „De ce acum” („Lansat de echipa festivalului la HH:MM”, „Ocupare acum la …: X%”, „… fani…”).

Întrebări / probleme:
- Nu am browser automat în această sesiune; verificarea vizuală live pe simularea pornită trebuie făcută manual de Sebi.

REVIEW: OK (Claude, 2026-12-13). Doar quest-urile active devin misiuni (liveMissionOf + ambele filtre), LiveInfo cu startedAt/loadPct/accepted, fansLabel corect pe plural, semnătura include accepted și ocuparea rotunjită. Fișiere doar din lista permisă. Lint 0, typecheck 0, 188/188 teste, /app/misiuni 200, fără „·”. De confirmat de Sebi vizual cu simularea pornită.
