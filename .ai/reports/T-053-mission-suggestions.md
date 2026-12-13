# T-053: Sugestii de misiuni din ocupare și din rezultate
STATUS: GATA

Fișiere:
- `src/components/organizer/content/suggestions.ts` (nou: `SuggestionAction`, `Suggestion`, `SuggestionInput`, `suggestMissions` cu cele 5 reguli exacte sortate după `priority` apoi `id`, max 6, și hook-ul `useSuggestions` cu selector pe semnătură string din `useFestival`)
- `src/components/organizer/content/suggestions-store.ts` (nou: store `localStorage` `fanpass:suggestions:v1` cu `useSyncExternalStore` + `storage`, `setSuggestionsEnabled`, `dismissSuggestion`, `clearDismissed`, `useSuggestionsSettings`)
- `src/components/organizer/content/SuggestionsButton.tsx` (nou: buton rotund `size-9` cu `!` + bulină de număr / `Lightbulb` estompat / `Lightbulb` 40%, `Sheet` cu `Segmented` `Arată`/`Nu arăta`, listă de sugestii cu `actionLabel`/`Ignoră`, stări goale și link `Arată și sugestiile ignorate`)
- `src/components/organizer/content/ContentAdmin.tsx` (`SuggestionsButton` lângă `Segmented`, citire `window.location.hash === "#sugestii"` în `useEffect` la montare și `request` către `MissionsTable`)
- `src/components/organizer/content/MissionsTable.tsx` (prop `request` pentru deschiderea `MissionForm` cu `draft` la `create` sau misiunea găsită la `edit`, plus `toast.error("Misiunea nu mai există")` dacă lipsește)
- `src/components/organizer/content/MissionForm.tsx` (prop `draft?: Omit<Mission, "id">` folosit la inițializarea formularului când `initial` e `null`, salvând cu `newId("m")`)
- `src/components/organizer/nav.tsx` (doar bulina `!` cu `aria-label="${total} sugestii"` lângă `Misiuni și hunt` și link `/misiuni#sugestii` când `total > 0`)
- `test/suggestions.test.ts` (nou: 6 teste unitare pentru cele 5 reguli, cazuri negative, sortare și plafonul de 6)

Ce am făcut:
1. Am implementat motorul pur de reguli `suggestMissions` (`Coadă`, `Plin`, `Stand gol`, `Quest reușit`, `Zonă liberă`) în `suggestions.ts`, cu pragurile, id-urile stabile, textele și acțiunile din specificație, plus `useSuggestions()` bazat pe un selector pe semnătură string (`load` rotunjit la 5%, `waitMin` rotunjit, intervenții `id:arrived`) pentru a evita re-randarea la fiecare 0,5 s.
2. Am creat `suggestions-store.ts` (`fanpass:suggestions:v1`) și `SuggestionsButton.tsx`, apoi am legat `defaultOpen` din `#sugestii` și precompletarea/editarea din `MissionsTable` + `MissionForm` în `ContentAdmin.tsx`.
3. Am adăugat insigna `!` în `src/components/organizer/nav.tsx` fără alte modificări în meniu sau în `src/store/`, `src/sim/`, `src/quests/`.
4. Am scris `test/suggestions.test.ts` și am rulat `pnpm lint`, `pnpm typecheck`, `pnpm test` și verificarea HTTP pentru `/misiuni`.

Criterii de acceptare:
- [ ] Cu scenariul pornit, la vârf (`23:00–23:10`) apare „!” lângă „Misiuni și hunt” și pe pagină; panoul arată sugestii coerente cu harta Live (de confirmat vizual în browser).
- [ ] „Creează misiunea” deschide formularul completat; după salvare, misiunea apare în fereastra „Fan alături” (implementat prin `MissionForm` cu `draft` și `upsertMission`; de confirmat interactiv în browser).
- [ ] „Ignoră” scoate sugestia; „Arată și sugestiile ignorate” o readuce (implementat prin `dismissSuggestion` și `clearDismissed` în `suggestions-store.ts`; de confirmat în browser).
- [ ] „Nu arăta” ascunde „!” peste tot; „Arată” îl readuce; alegerea rămâne după refresh (`fanpass:suggestions:v1` persistat în `localStorage`; de confirmat în browser).
- [x] Lista nu clipește la fiecare jumătate de secundă (`selectSuggestionsSignature` din `suggestions.ts` rotunjește `load` la 5% și `waitMin` la minut întreg, stabilizând snapshot-ul între modificările sub prag).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 24 fișiere / 204 teste trecute; `/misiuni` → `200`).

Cum testez:
- **Desktop (1440 px, `http://localhost:3000` → `/misiuni`) & fereastră „Fan alături” (`/app/misiuni`):**
  1. Pornește scenariul pe pagina Live și avansează spre `23:00–23:10`: verifică apariția bulinei `!` lângă „Misiuni și hunt” în meniu și a butonului `!` cu număr pe `/misiuni`.
  2. Click pe `!` din meniu deschide `/misiuni#sugestii` direct cu panoul „Sugestii” deschis.
  3. Apasă „Creează misiunea” pe o sugestie: se deschide `MissionForm` precompletat; salvează și verifică apariția în aplicația de fan.
  4. Apasă „Ignoră”, apoi „Arată și sugestiile ignorate”; comută „Nu arăta” / „Arată”, dă refresh și verifică păstrarea setării.

Întrebări / probleme:
- `src/components/organizer/nav.tsx` (fișierul lui Marian) a primit doar insigna `!` și `#sugestii` pe link-ul `Misiuni și hunt`, conform permisiunii din task.
- La rularea testelor am observat că numele demo ale unor sponsori/standuri din `src/data/missions.ts` și `src/data/zones.ts` fuseseră actualizate între timp (ex. `Kosmo Cola`, `RevoPay`), așa că `test/suggestions.test.ts` derivează numele așteptate direct din `ZONES` și `DEMO_CATALOG.sponsors`.

REVIEW: OK (Claude, 2026-12-13). Cele 5 reguli cu pragurile și id-urile din task, maxim 6 sortate, selector pe semnătură rotunjită (fără clipit), store pornit/oprit + ignorate, cereri către MissionsTable pe key, nav doar cu insigna (eticheta scurtă de telefon a lui Claude păstrată). Notă minoră: click pe „!” din meniu când ești deja pe /misiuni nu redeschide panoul (hash-ul se citește doar la montare); se deschide din butonul de pe pagină. Lint 0, typecheck 0, 204/204, paginile organizatorului 200.
