# T-039-fix: Catalogul nou nu mai strică scenariul lui Marian
STATUS: GATA

Fișiere:
- `src/data/quests.ts` (schimbat doar `kind: "activation"` la `the-fool-set` și `when: { from: 1410, to: 1680 }` la `promenada-tur`, `parc-fara-coada`, `muzeu-liber`, `nova-topup`, `lunar-incarcare`)

Ce am făcut:
1. În `src/data/quests.ts`, am schimbat `the-fool-set` la `kind: "activation"` (păstrând `when: "during-set"`), iar cele 5 activări cu `when: "always"` (`promenada-tur`, `parc-fara-coada`, `muzeu-liber`, `nova-topup`, `lunar-incarcare`) la `when: { from: 1410, to: 1680 }`.
2. Valoarea rămasă pentru `from` este **`1410`** (23:30) — toate testele au trecut din prima încercare fără să fie nevoie de `from: 1420`.
3. Am rulat `pnpm lint`, `pnpm typecheck`, `pnpm test` și am verificat rutele HTTP `/`, `/rezultate`, `/app/misiuni`.

Criterii de acceptare:
- [x] `pnpm test` trece complet (inclusiv `catalog`, `interventions`, `results`), fără nicio modificare de test (`vitest run`: 20 fișiere / 186 teste trecute).
- [x] Raportul spune ce valoare a lui `from` a rămas (`from: 1410`, `to: 1680`).
- [x] `pnpm lint` și `pnpm typecheck` trec (`eslint` 0, `tsc --noEmit` 0).

Cum testez:
- `pnpm lint`, `pnpm typecheck`, `pnpm test` (toate trec).
- **Desktop (1440 px, `http://localhost:3000/` și `http://localhost:3000/rezultate`, cu „Fan alături” pe `/app/misiuni`):**
  1. Pornește scenariul: la `23:00` pornește quest-ul de la Central Stage, iar de la `23:30` (`1410`) în „Intervenții” apar și alte quest-uri/activări din catalog (ex. Nova Bank, Muzeul Planetelor, Promenada) și oferte la ponturile spre baruri/standuri, sincronizate cu „Acum în festival” pe `/app/misiuni`.

Întrebări / probleme:
- Nu am browser automat în această sesiune; afișarea vizuală pe `/` și `/rezultate` în scenariul live poate fi confirmată manual de Sebi.

REVIEW: OK. Fără fix-uri. `from: 1410` a ajuns: lint, typecheck, test (186/186) trec; /, /rezultate, /app/misiuni răspund 200. De confirmat de Sebi: de la 23:30 apar și alte quest-uri în Rezultate și în „Acum în festival”.
