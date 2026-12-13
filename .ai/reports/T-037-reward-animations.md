# T-037: Recompense care se simt: soldul mereu vizibil, monede care zboară spre el
STATUS: GATA

Fișiere:
- `src/components/pass/pass-store.ts` (adăugate `RewardEvent`, `onReward`, `emitReward` în `addXp` și în `addPoints` când `amount > 0`)
- `src/components/rewards/CoinBalance.tsx` (nou: pastila de sold cu `NumberFlow`, `data-coin-target`, reținere până la `"fanpass:coin-landed"` cu fallback 4 s și puls `scale: [1, 1.18, 1]`)
- `src/components/rewards/RewardBurst.tsx` (nou: coadă `onReward`, așteptare după `[role="dialog"]` la 250 ms + 150 ms, chip `+{num(amount)} Beach, Coins!` / `+{num(amount)} XP`, 8 monede curbate spre `[data-coin-target]`, `"fanpass:coin-landed"`, `navigator.vibrate?.(20)`, `role="status"` și suport `useReducedMotion`)
- `src/components/site-header.tsx` (adăugat `<CoinBalance />` în dreapta înaintea lui `<AccountMenu />`)
- `src/app/app/layout.tsx` (montat `<RewardBurst />` după `<GlobalPing />`)
- `src/components/pass/LevelCard.tsx` (cifrele de Beach, Coins! și XP cu `<NumberFlow locales="ro-RO" />`)
- `src/components/missions/RewardDialog.tsx` (`+<NumberFlow value={shownCoins} locales="ro-RO" /> Beach, Coins!` cu pornire de la `0` și tranziție la `reward.coins` după 250 ms, sau direct cu `useReducedMotion`)

Ce am făcut:
1. În `src/components/pass/pass-store.ts`, am adăugat canalul de evenimente `onReward` / `emitReward` apelat în `addPoints` (doar la `amount > 0`) și în `addXp`.
2. Am creat `CoinBalance` în `src/components/rewards/CoinBalance.tsx` și l-am adăugat în `src/components/site-header.tsx` înaintea lui `<AccountMenu />`. Cifra folosește `NumberFlow` (`ro-RO`), reține valoarea veche la primirea de monede până la `"fanpass:coin-landed"` (sau 4 s fallback) și pulsează pe `motion.span` la aterizare.
3. Am creat `RewardBurst` în `src/components/rewards/RewardBurst.tsx` și l-am montat în `src/app/app/layout.tsx` după `<GlobalPing />`. Așteaptă închiderea dialogurilor `[role="dialog"]` înainte să redea chip-ul și cele 8 monede spre `[data-coin-target]`, trimite `"fanpass:coin-landed"` la 0,7 s și respectă `useReducedMotion()`.
4. Am înlocuit afișările de sold/XP din `src/components/pass/LevelCard.tsx` și premiul din `src/components/missions/RewardDialog.tsx` cu `<NumberFlow locales="ro-RO" />`.

Criterii de acceptare:
- [ ] Pe toate paginile `/app/*`, soldul e în header (verificat HTTP `200` pe toate cele 7 rute `/app/*`; aspectul vizual pe telefon 390 px și desktop 1440 px trebuie confirmat în browser):
  - pe telefon, moneda aurie și cifra (`<span className="hidden md:inline">Beach, Coins!</span>`);
  - pe desktop, „… Beach, Coins!”;
  - un tap duce la Pass (`Link href={FAN_ROUTES.pass}`).
- [ ] Misiune validată pe `/app/misiuni`:
  - în dialog, cifra urcă de la 0 (la 250 ms în `RewardDialog`);
  - după „Închide”, chip-ul „+N Beach, Coins!” apare în centru și 8 monede zboară spre sold;
  - soldul pulsează și cifra urcă exact când ajung monedele (de confirmat vizual în browser).
- [ ] Revendicarea unei recompense din Pass și pașii din treasure hunt declanșează aceeași animație (ambele apelează `addPoints(..., amount > 0, ...)` în `pass-store.ts`; de confirmat vizual).
- [ ] Cumpărarea în Shop: soldul scade animat, fără monede și fără chip (`addPoints("shop", -price, ...)` nu emite `onReward`; de confirmat vizual).
- [ ] Bilet scanat în Pass: după dialog apare chip-ul „+1.250 XP”, apoi dialogul de nivel nou ca înainte (de confirmat vizual; `RewardBurst` așteaptă închiderea dialogurilor `[role="dialog"]`).
- [ ] Cu „Reduce motion” pornit: fără animații, soldul se actualizează imediat (implementat cu `useReducedMotion()` în `CoinBalance`, `RewardBurst` și `RewardDialog`; de confirmat în browser).
- [x] Organizatorul (`/`, `/zone`, `/rezultate`) neschimbat (`SiteHeader` și `src/app/app/layout.tsx` sunt folosite doar în `/app/*`; `/` răspunde `200`, niciun fișier al organizatorului atins).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 19 fișiere / 178 teste trecute).

Cum testez:
- **Telefon (390 px, `http://192.168.88.126:3000/app`) și Desktop (1440 px, `http://localhost:3000/app`):**
  1. Verifică header-ul pe `/app`, `/app/harta`, `/app/misiuni`, `/app/comoara`, `/app/pass`, `/app/shop`, `/app/shop/comenzi`: pe mobil apare doar bulina aurie + cifra, pe desktop și „Beach, Coins!”, iar tap/click duce la `/app/pass`.
  2. Pe `/app/misiuni`, validează o misiune (ex. cod `4821`): în dialog cifra urcă animat de la `0`, iar după click pe „Închide” apare chip-ul `+N Beach, Coins!`, 8 monede zboară spre header și soldul pulsează și crește exact la sosire.
  3. Pe `/app/pass`, cumpără și scanează un bilet (verifică chip-ul `+1.250 XP` după închiderea dialogurilor, plus `NumberFlow` în `LevelCard`) și revendică o recompensă în monede (zboară monedele spre header).
  4. Pe `/app/comoara`, finalizează hunt-ul și verifică animația de monede.
  5. Pe `/app/shop`, cumpără un articol: soldul din header scade animat, fără monede și fără chip.
  6. Activează `prefers-reduced-motion: reduce` (în DevTools Rendering) și repetă o validare: fără chip/monede, soldul se actualizează imediat.
  7. Apasă „Resetează demo” din meniul de cont: soldul revine la `0` fără animație de recompensă.

Întrebări / probleme:
- Nu am browser automat în această sesiune; animațiile și sincronizarea vizuală pe telefon (390 px) și desktop (1440 px) trebuie confirmate manual de Sebi.

REVIEW: OK. Fix mic la review: în `CoinBalance.tsx`, siguranța care ține cifra veche crește de la 4 s la 15 s, pentru că monedele zboară abia după ce se închide dialogul „Misiune validată”, iar un fan îl poate citi mai mult de 4 s. lint și typecheck trec; testele de la T-037 și T-038 trec; cele 18 teste picate (catalog, interventions, results) vin din `src/data/quests.ts` (T-039, în lucru), nu din acest task. De confirmat de Sebi în browser și pe telefon.
