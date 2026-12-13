# T-056: Cifre pe sponsor în tabelul de sponsori
STATUS: GATA

Fișiere:
- `src/components/organizer/content/sponsor-stats.ts` (nou: `SponsorStats` și funcția pură `sponsorStats` care calculează `missions`, `activeNow` prin `phaseOf`, `atStand` din `zones`, `done` și `coinsGiven` incluzând hunt-ul când `huntFinished`)
- `src/components/organizer/content/SponsorsTable.tsx` (citește `useCatalog()`, `useFestival` `minute`/`zones` și `usePass()` `missions`/`hunt`; actualizează coloana `Misiuni` la `{activeNow} active din {missions}`, adaugă coloanele `La stand acum`, `Terminate` și `Beach, Coins! date` + textul explicativ deasupra tabelului)
- `test/sponsor-stats.test.ts` (nou: 3 teste unitare pentru misiuni active/viitoare, hunt terminat inclus și stand lipsă din `zones`)

Ce am făcut:
1. Am creat modulul pur `sponsor-stats.ts` pentru a agrega per sponsor numărul total de misiuni, câte sunt active la `minute`, oamenii de la stand din simulator, misiunile terminate în Pass și `Beach, Coins!` date (incluzând hunt-ul sponsorului când `hunt.finished` e adevărat).
2. Am conectat `SponsorsTable.tsx` la `sponsorStats` folosind `useCatalog`, `useFestival` (doar citire) și `usePass`, adăugând coloanele cerute aliniate la dreapta cu `tabular-nums` și nota explicativă de deasupra tabelului.
3. Am scris `test/sponsor-stats.test.ts` și am rulat `pnpm lint`, `pnpm typecheck` și `pnpm test`.

Criterii de acceptare:
- [ ] Termini o misiune Kosmo Cola în aplicația de fan (același browser) → în tabel, la Kosmo Cola, `Terminate` crește cu 1 și `Beach, Coins! date` cu recompensa ei, fără refresh (`usePass()` ascultă `storage` între tab-uri; de confirmat interactiv în browser).
- [ ] `La stand acum` se schimbă odată cu simulatorul la sponsorii cu stand (`useFestival((s) => s.zones)` citit în `SponsorsTable.tsx`; de confirmat vizual cu scenariul pornit).
- [ ] Pui o misiune pe pauză → `active din` scade (`phaseOf(m, minute) === "active"` exclude `paused`; de confirmat în browser).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0 erori/0 avertismente, `tsc --noEmit` 0, `vitest run` 25 fișiere / 207 teste trecute).

Cum testez:
- **Organizator (`/misiuni` → Sponsori) & Fan alături (`/app/misiuni`):**
  1. Deschide `/misiuni` → tabul `Sponsori`: verifică nota de deasupra tabelului și coloanele `Misiuni` (`… active din …`), `La stand acum`, `Terminate`, `Beach, Coins! date`.
  2. Pornește scenariul de sus: urmărește schimbarea lui `La stand acum` la Kosmo Cola, RevoPay și Mango Mobile.
  3. Pune pe pauză o misiune din tabul `Misiuni` și verifică scăderea lui `active din` la sponsorul respectiv; termină o misiune în `/app/misiuni` și verifică creșterea pe loc în tabel.

Ce n-am putut face / observații:
- Nu am rulat verificări interactive între două tab-uri de browser în această sesiune.

REVIEW: OK.
