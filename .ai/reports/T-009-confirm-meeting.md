# T-009: „Confirmă întâlnirea” + urmărirea fără dus-întors
STATUS: GATA
Fișiere:
- `src/components/map/use-chase-walk.ts` (modificat)
- `src/components/map/RouteMap.tsx` (modificat)
- `src/app/dev/friends/page.tsx` (modificat)
- `AI_USAGE.md`
- `.ai/reports/T-009-confirm-meeting.md`

Ce am făcut:
- În `use-chase-walk.ts` am adăugat `DIRECT_M = 40` (mers în linie dreaptă sub 40 m) și ref-ul `{ path, traveledM }` cu histerezis de 15 m la schimbarea drumului (`candidate.lengthM < currentCost - 15`) pentru a elimina oscilațiile dus-întors.
- În `RouteMap.tsx` am adăugat histerezis la sosire (`onArrive` declanșat o dată sub 15 m și reînarmat doar peste 30 m sau la schimbarea țintei) și prop-ul `cardBody?: ReactNode`.
- În `src/app/dev/friends/page.tsx` am implementat fluxul „Confirmă întâlnirea”: `meeting` (`pending` / `confirmed`), `met`, `snoozed` (auto-șters la > 30 m), pauză automată a prietenilor cât timp `meeting.status === "pending"`, card de confirmare și check animat cu `motion` + `useReducedMotion` (3 s), bulină verde cu `Check` și „V-ați întâlnit la {ora}” pe prietenii confirmați, plus resetare completă la „Resetează”.
- Am rulat `npm run lint` și `npm run build` (trec fără erori), am verificat absența culorilor hex și am repornit `npm run dev`.

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] „Mergi spre Andrei” cu Andrei în mișcare: „Tu” îl urmărește fără să meargă înainte și înapoi, inclusiv în jurul piațetelor rotunde și pe ultimii 40 m. (implementat cu `DIRECT_M = 40` și histerezis de 15 m în `use-chase-walk.ts`, neverificat interactiv în browser)
- [ ] La sosire: „Tu” se oprește, Andrei stă pe loc, iar cardul arată „Te-ai întâlnit cu Andrei?” cu „Confirmă întâlnirea” și „Nu acum”. (implementat, neverificat interactiv în browser)
- [ ] „Confirmă întâlnirea” → check animat, „V-ați întâlnit!”, ora; după 3 s, cardul revine, Andrei are bulina cu check, detaliul e „V-ați întâlnit la …”, iar prietenii se mișcă din nou. Promptul nu mai apare pentru Andrei. (implementat, neverificat interactiv în browser)
- [ ] „Nu acum” → promptul dispare și nu revine cât timp rămâi lângă el; revine după ce v-ați depărtat (> 30 m) și te-ai apropiat din nou. (implementat cu `snoozed` + histerezis 30 m, neverificat interactiv în browser)
- [ ] Un prieten care trece pe lângă tine nu declanșează promptul de mai multe ori la rând. (implementat cu reînarmare doar peste 30 m în `RouteMap.tsx`, neverificat interactiv în browser)
- [ ] „Resetează” șterge întâlnirile. (implementat în `handleReset`, neverificat interactiv în browser)
- [ ] Merge la fel pe iPhone (butoanele din card se pot atinge, nu mută „Tu”). (cardul are `data-map-ui`, neverificat pe telefon fizic)
- [x] Fișiere atinse doar din lista permisă. (`git status` și căutare `#...` verificate)

Cum testez:
1. Deschide `http://localhost:3000/dev/friends` (sau `http://192.168.88.126:3000/dev/friends` pe iPhone).
2. Apasă „Mergi spre Andrei” → urmărește „Tu” pe alei și pe ultimii 40 m (fără oscilații).
3. La sosire (< 15 m): „Tu” și Andrei se opresc; cardul întreabă „Te-ai întâlnit cu Andrei?” cu „Confirmă întâlnirea” și „Nu acum”.
4. Apasă „Nu acum” → cardul revine; dă click mai departe (> 30 m) și apropie-te din nou → promptul reapare.
5. Apasă „Confirmă întâlnirea” → apare check-ul animat și „V-ați întâlnit!”; după 3 s cardul revine, cercul `AN` are bulina verde cu check, detaliul devine „V-ați întâlnit la HH:mm”, prietenii reiau mișcarea și promptul nu mai apare pentru Andrei.
6. Apasă „Resetează” → șterge întâlnirile, bulina dispare.

Întrebări / probleme:
- Niciuna.

REVIEW: OK (Claude, 12 dec). Lint și `tsc` trec. Urmărirea: linie dreaptă sub 40 m, drum ținut într-un ref și schimbat doar dacă alt drum e mai scurt cu 15 m, oprire sub 10 m. Sosirea în `RouteMap` se reînarmează doar peste 30 m. Fluxul de întâlnire (pending → prietenii stau pe loc → confirmat cu check `motion`, cu `useReducedMotion` → bulină pe prieten; „Nu acum” până la 30 m) e conform.
