# T-020-fix: Pass-ul pornește gol, de la nivelul 0
Prioritate: P0
Scop: la prima deschidere și după „Resetează”, fanul are 0 XP, nivelul 0, 0 Beach, Coins!, niciun bilet, niciun trofeu, nicio comandă, nicio recompensă revendicată. Acum pornește cu GALAXIA scanat, la nivelul 4.

Fișiere permise:
- `src/data/pass.ts` (modificare)
- `src/data/festivals.ts` (modificare: `FESTIVAL_XP`)
- `src/components/pass/pass-store.ts` (modificare)
- `src/components/pass/PassHistory.tsx` (modificare: starea goală)

Nu atinge: restul fișierelor. Fără librării noi.

Specificație:
1. `src/data/pass.ts`:
   - `PASS_LEVELS` are 11 niveluri, de la 0 la 10, cu `xpRequired = 100 * level ** 2`: 0, 100, 400, 900, 1.600, 2.500, 3.600, 4.900, 6.400, 8.100, 10.000.
   - Tier: 0–4 „Fan”, 5–9 „Insider”, 10 „Legend”. `perk` rămâne: nivelul 5 „Presale cu 24 h înainte”, nivelul 10 „−15% la shop”.
   - `levelOf(0)` întoarce nivelul 0; `nextLevelOf(0)` întoarce nivelul 1.
   - Șterge `PASS_START` și importurile lui.
   - `PASS_REWARDS` rămâne neschimbat (nivelurile 2–10).
2. `src/data/festivals.ts`: `FESTIVAL_XP = 1250`. Cu 8 festivaluri ajungi exact la 10.000 XP (nivelul 10): Legend cere toate trofeele.
3. `pass-store.ts`:
   - Cheia devine `fanpass:pass:v3` (stările vechi, cu GALAXIA din start, se ignoră).
   - `INITIAL_STATE = { entries: [], claimed: [], orders: [], tickets: [] }`, constantă de modul.
   - `resetPass()` revine la `INITIAL_STATE` (deja o face; verifică doar că nu mai rămâne nimic din vechiul `PASS_START`).
   - La citire, câmpurile lipsă devin `[]`, ca acum.
4. `PassHistory.tsx`: fără intrări, cardul arată un singur rând, „Încă n-ai nimic în istoric.” (`text-small text-muted-foreground`), iar butonul „Tot istoricul” nu apare.

Verifică și componentele care afișează nivelul (`LevelCard`, `PassTrack`, meniul de profil, shop-ul): trebuie să meargă cu nivelul 0, fără să le modifici. Dacă vreuna crapă sau arată greșit la nivelul 0, scrie asta în raport, nu o repara.

Criterii de acceptare:
- [ ] Prima deschidere a `/pass` (localStorage gol): „Nivel 0 · Fan”, „0 / 100 XP”, „0 Beach, Coins!”, „Trofee 0 din 8”, toate trofeele gri, cu lacăt, iar istoricul arată „Încă n-ai nimic în istoric.”.
- [ ] Meniul de profil arată „Nivel 0 · Fan” și „0 XP · 0 Beach, Coins!”.
- [ ] În „Recompense pe pass”, nivelurile 2–10 sunt blocate („400 XP”, „900 XP”…).
- [ ] Un festival scanat → 1.250 XP, popup-ul „Level up!” cu nivelul 3, iar recompensele de la nivelurile 2 și 3 se pot revendica.
- [ ] Al doilea festival → 2.500 XP, nivelul 5, „Presale cu 24 h înainte”.
- [ ] Toate 8 → 10.000 XP, nivelul 10, Legend, „Nivel maxim”, iar în shop se aplică −15%.
- [ ] „Resetează”, fie pe `/pass`, fie din meniul de profil, readuce tot la nivelul 0: XP, sold, trofee, bilete, comenzi și recompense.
- [ ] `/shop` la nivelul 0: soldul 0, iar „Cumpără” arată în dialog cât îți mai trebuie.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Raport: `.ai/reports/T-020-fix-empty-start.md`.
