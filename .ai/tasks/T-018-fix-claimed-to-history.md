# T-018-fix: Recompensele revendicate trec în istoric
Prioritate: P1
Scop: după „Revendică”, rândul dispare din „Recompense pe pass” și apare în „Istoric”, ca lista să nu se aglomereze.

Fișiere permise:
- `src/components/pass/pass-store.ts` (modificare)
- `src/components/pass/PassTrack.tsx` (modificare)
- `src/components/pass/PassHistory.tsx` (modificare)

Nu atinge: restul fișierelor. Fără librării noi.

Specificație:
1. `pass-store.ts`:
   - `PassEntry.kind` devine `"xp" | "coins" | "reward"`. Intrările `"reward"` au `amount: 0` și nu intră în `sumXp` sau `sumCoins` (deja filtrează după `kind`, verifică).
   - Adaugă pe `PassEntry` câmpul opțional `detail?: string`.
   - `claimReward`:
     - la `type === "coins"`, rămâne `addPoints("pass", reward.coins, \`Pass, nivelul ${reward.level}\`)`, ca acum;
     - la `"perk"` și `"item"`, adaugă în aceeași scriere cu `claimed` o intrare `{ kind: "reward", amount: 0, label: \`Pass, nivelul ${reward.level}\`, detail: reward.label }`, cu id-ul `reward-${reward.id}`.
2. `PassTrack.tsx`:
   - nu mai arată rândurile revendicate (filtrează după `claimed`), iar starea „Revendicat” iese din cod;
   - rândurile dispar cu `AnimatePresence` și `motion.div` din `motion/react`: `exit={{ opacity: 0, height: 0 }}`, ~0,25 s, plus `layout`, ca rândurile de sub ele să urce lin. Cu `useReducedMotion()` dispar fără animație;
   - dacă nu mai rămâne niciun rând (toate revendicate, nivelul 10), arată textul „Ai revendicat tot pass-ul. Le găsești în istoric.”;
   - dacă sunt rânduri, dar niciunul nu se poate revendica acum, nu se schimbă nimic: blocatele se văd ca înainte.
3. `PassHistory.tsx`: la intrările `"reward"`, în dreapta apare `detail` (fără sumă), cu iconița `Gift` (lucide, `size-4`) în față. Textul din dreapta poate trece pe 2 rânduri: fără `truncate` pe el, cu `max-w-[60%] text-right`.

Criterii de acceptare:
- [ ] „Revendică” la nivelul 2 → rândul dispare animat, iar în istoric apare „Pass, nivelul 2 · +50 Beach, Coins!”.
- [ ] „Revendică” la nivelul 3 → rândul dispare, iar în istoric apare „Pass, nivelul 3” cu „Acces rapid la Barul Solar” și iconița cadou.
- [ ] XP-ul și soldul nu se schimbă la revendicarea unui acces sau obiect.
- [ ] Revendicând tot până la nivelul 10, lista arată „Ai revendicat tot pass-ul. Le găsești în istoric.”.
- [ ] Reîncărcarea păstrează rândurile revendicate ascunse și intrările din istoric; „Resetează” le aduce înapoi.
- [ ] Datele salvate înainte de fix (fără `detail`) se încarcă fără erori.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Raport: `.ai/reports/T-018-fix-claimed-to-history.md`.
