# T-039: Un rând în catalogul de quest-uri pentru fiecare loc simulat
STATUS: BLOCAT

Fișiere:
- `src/data/quests.ts` (modificat doar tabloul `CATALOG`: 15 rânduri exact conform tabelelor din task)

Ce am făcut:
1. Am completat tabloul `CATALOG` din `src/data/quests.ts` cu cele 15 rânduri specificate (3 `stage`, 5 `activation`, 7 `offer`), păstrând neschimbat rândul `central-artist-nou` și fără a atinge `src/quests/*`, `src/sim/*`, `src/store/*`, `src/data/zones.ts` sau testele.
2. Am rulat `pnpm lint`, `pnpm typecheck` și `pnpm test`: `lint` și `typecheck` au trecut cu `0` erori, iar `pnpm test` a picat în 3 fișiere de test (18 teste picate din 186). Conform instrucțiunilor din task, m-am oprit fără să modific testele, planificatorul, regulile sau catalogul.

Criterii de acceptare:
- [x] `CATALOG` are 15 rânduri, cu id-urile și textele exact ca mai sus; TypeScript trece (`zoneId` e `ZoneId`).
- [ ] `pnpm test` trece fără nicio modificare de test (picat: 3 fișiere / 18 teste picate, detalii mai jos).
- [ ] Pe `/` (organizatorul), cu scenariul pornit, în Rezultate apar și alte quest-uri în afară de Central Stage (neverificat vizual în browser; `pnpm test` blocat).
- [x] `pnpm lint` și `pnpm typecheck` trec (`eslint` 0, `tsc --noEmit` 0).

Cum testez:
- `pnpm lint` și `pnpm typecheck` trec.
- `pnpm test` reproduce cele 18 eșecuri de mai jos cu catalogul actual.

Întrebări / probleme (teste picate la `pnpm test`):

1. **`test/catalog.test.ts` (1 test picat)**
   - `catalog of quests and offers > puts each kind where it belongs` (`test/catalog.test.ts:20`)
     - Motiv: `the-fool-set` are `kind: "stage"`, dar în `src/data/zones.ts` zona `the-fool` are `kind: "experience"`.
     - Așteptat: `"stage"`
     - Obținut: `"experience"`

2. **`test/interventions.test.ts` (4 teste picate)**
   - `the same night with and without ponts and quests, seed 2026 > fills Central Stage: at least 10 points more at its peak, past a quarter` (`test/interventions.test.ts:100`)
     - Așteptat: `>= 0.23500000000000001` (`peak(centralWithout) + 0.1` și `>= 0.25`)
     - Obținut: `0.215`
   - `the same night with and without ponts and quests, seed 1 > fills Central Stage: at least 10 points more at its peak, past a quarter` (`test/interventions.test.ts:100`)
     - Așteptat: `>= 0.2275`
     - Obținut: `0.1975`
   - `the same night with and without ponts and quests, seed 2 > fills Central Stage: at least 10 points more at its peak, past a quarter` (`test/interventions.test.ts:100`)
     - Așteptat: `>= 0.23500000000000001`
     - Obținut: `0.2275`
   - `the same night with and without ponts and quests, seed 5 > fills Central Stage: at least 10 points more at its peak, past a quarter` (`test/interventions.test.ts:100`)
     - Așteptat: `>= 0.2575`
     - Obținut: `0.205`

3. **`test/results.test.ts` (13 teste picate)**
   - `starts at the first intervention, when the Arena set ends` (`test/results.test.ts:41`) — picat pe toate 6 seed-urile (`seed 2026`, `seed 1`, `seed 2`, `seed 3`, `seed 4`, `seed 5`):
     - Așteptat: `1380` (`hm(23)`)
     - Obținut: `1362` (22:42)
   - `has fewer zone-minutes in the red and fewer people giving up a queue` (`test/results.test.ts:45`):
     - `seed 2026`: așteptat `redMinutes.with < 271`, obținut `271` (`expected 271 to be less than 271`)
     - `seed 2`: așteptat `redMinutes.with < 280`, obținut `280` (`expected 280 to be less than 280`)
   - `fills Central Stage by at least 10 points, and leaves the hours in queues no higher` (`test/results.test.ts:50-51`):
     - `seed 2026`: așteptat `centralPeak.with >= 0.23500000000000001`, obținut `0.215`
     - `seed 1`: așteptat `centralPeak.with >= 0.2275`, obținut `0.1975`
     - `seed 2`: așteptat `centralPeak.with >= 0.23500000000000001`, obținut `0.2275`
     - `seed 3`: așteptat `queueHours.with <= 1509.1666666666667`, obținut `1511.5`
     - `seed 5`: așteptat `centralPeak.with >= 0.2575`, obținut `0.205`

De decis cu Marian și Claude: cum tratăm încadrarea `the-fool` (`stage` vs `experience` / `activation`) și faptul că activările/quest-urile `when: "always"` pornesc prima intervenție la `1362` (22:42) în loc de `1380` (23:00), diluând efectul asupra Central Stage.

REVIEW: FIX. Doua greseli in specificatie: the-fool-set trebuie kind activation (zona e experience), iar activarile cu when always pornesc prima interventie la 22:42 si dilueaza efectul de la Central Stage. Fix in .ai/tasks/T-039-fix-catalog-windows.md (activarile de la 23:30).

REVIEW (după T-039-fix): OK. Cele 15 rânduri rămân; testele trec.
