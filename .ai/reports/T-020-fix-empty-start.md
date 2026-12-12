# T-020-fix: Pass-ul pornește gol, de la nivelul 0

STATUS: GATA

## Fișiere
- `src/data/pass.ts` (modificat)
- `src/data/festivals.ts` (modificat)
- `src/components/pass/pass-store.ts` (modificat)
- `src/components/pass/PassHistory.tsx` (modificat)
- `.ai/reports/T-020-fix-empty-start.md` (creat)

## Ce am făcut
- În [pass.ts](file:///c:/Hackathon/hackstage-ctc/src/data/pass.ts) am extins `PASS_LEVELS` la 11 niveluri (`0`–`10`) cu `xpRequired = 100 * level ** 2` (`0`…`10.000`), tier-uri `0–4` „Fan”, `5–9` „Insider”, `10` „Legend”, perk-urile păstrate la `5` și `10`, și am șters `PASS_START`. `levelOf(0)` întoarce nivelul `0`, iar `nextLevelOf(0)` nivelul `1`.
- În [festivals.ts](file:///c:/Hackathon/hackstage-ctc/src/data/festivals.ts) am schimbat `FESTIVAL_XP = 1250` (8 festivaluri = `10.000 XP`, nivelul 10).
- În [pass-store.ts](file:///c:/Hackathon/hackstage-ctc/src/components/pass/pass-store.ts) am trecut pe cheia `fanpass:pass:v3`, am golit `INITIAL_STATE` (`entries: []`, `claimed: []`, `orders: []`, `tickets: []`) și am scos importul `PASS_START`.
- În [PassHistory.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassHistory.tsx) am adăugat starea goală pe un singur rând („Încă n-ai nimic în istoric.”) și fără butonul „Tot istoricul”.

## Verificare componente la nivelul 0 (fără modificări)
- `LevelCard`: la `xp = 0`, `level = 0`, `next = 1` (`100 XP`), `pct` este `0%` (`0 / 100 XP`, „Nivel 0”, „Fan”, „0 Beach, Coins!”).
- `PassTrack`: toate recompensele (`2–10`) au `reward.level > 0`, deci apar blocate cu lacăt și XP-ul necesar (`400 XP`…).
- `AccountMenu` (`site-header.tsx`): afișează „Nivel 0 · Fan” și „0 XP · 0 Beach, Coins!”.
- `ShopScreen` / `ShopItemCard` / `BuyDialog`: afișează `0 Beach, Coins!`, experiențele 5/10 blocate și diferența necesară în dialogul „Cumpără”.

## Criterii de acceptare
- [ ] Prima deschidere a `/pass` (localStorage gol): „Nivel 0 · Fan”, „0 / 100 XP”, „0 Beach, Coins!”, „Trofee 0 din 8”, toate trofeele gri, cu lacăt, iar istoricul arată „Încă n-ai nimic în istoric.” (neverificat vizual în browser).
- [ ] Meniul de profil arată „Nivel 0 · Fan” și „0 XP · 0 Beach, Coins!” (neverificat vizual în browser).
- [ ] În „Recompense pe pass”, nivelurile 2–10 sunt blocate („400 XP”, „900 XP”…) (neverificat vizual în browser).
- [ ] Un festival scanat → 1.250 XP, popup-ul „Level up!” cu nivelul 3, iar recompensele de la nivelurile 2 și 3 se pot revendica (neverificat interactiv în browser).
- [ ] Al doilea festival → 2.500 XP, nivelul 5, „Presale cu 24 h înainte” (neverificat interactiv în browser).
- [ ] Toate 8 → 10.000 XP, nivelul 10, Legend, „Nivel maxim”, iar în shop se aplică −15% (neverificat interactiv în browser).
- [ ] „Resetează”, fie pe `/pass`, fie din meniul de profil, readuce tot la nivelul 0: XP, sold, trofee, bilete, comenzi și recompense (neverificat interactiv în browser).
- [ ] `/shop` la nivelul 0: soldul 0, iar „Cumpără” arată în dialog cât îți mai trebuie (neverificat interactiv în browser).
- [x] `npm run lint` și `npx tsc --noEmit` trec (`LINT_EXIT=0`, `TSC_EXIT=0`, fără `PASS_START`).

## Cum testez
1. Deschide `http://localhost:3000/pass`: verifică „Nivel 0 · Fan”, `0 / 100 XP`, `0 Beach, Coins!`, `Trofee 0 din 8` (toate cu lacăt), `Recompense pe pass` blocate (`400 XP`…) și Istoric „Încă n-ai nimic în istoric.”; verifică aceleași valori în meniul de cont și pe `/shop`.
2. Cumpără și scanează un festival → `1.250 XP`, „Level up!” la nivelul 3, și poți revendica nivelurile 2 și 3.
3. Scanează al doilea festival → `2.500 XP`, nivelul 5 (`Insider`, `Presale cu 24 h înainte`).
4. Scanează toate 8 → `10.000 XP`, nivelul 10 (`Legend`, `Nivel maxim`, `−15%` în shop), apoi testează „Resetează” / „Resetează demo”.

## Întrebări / probleme
- Criteriile vizuale și interactive în browser necesită verificare manuală; verificările `eslint`, `tsc --noEmit` și cele statice au trecut.

REVIEW: OK. Lint 0, tsc 0. /pass cu localStorage gol: „Nivel 0”, „0 / 100 XP”, „0 Beach, Coins!”, „0 din 8”, „Încă n-ai nimic în istoric.”, fără „Bilet scanat” și fără „Revendică”; /shop arată soldul 0; /shop/orders și /map 200. Nivelurile 0–10 cu 100×n², 1.250 XP pe festival (1 → nivelul 3, 2 → 5, 8 → 10), cheia `fanpass:pass:v3`, `PASS_START` nu mai există. De confirmat în browser: resetul din meniul de profil după câteva scanări.
