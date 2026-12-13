# T-037: Recompense care se simt: soldul mereu vizibil, monede care zboară spre el
Prioritate: P1
Scop: în aplicația fanului (`/app/*`), soldul de Beach, Coins! stă mereu în header. Când primești monede (misiune, hunt, recompensă din pass, pont sau quest), apare „+150 Beach, Coins!”, monedele zboară spre sold, soldul pulsează și cifra urcă animat. La XP apare „+1.250 XP”.

Fișiere permise:
- `src/components/pass/pass-store.ts` (doar evenimentele de recompensă, ca mai jos)
- `src/components/rewards/CoinBalance.tsx` (nou)
- `src/components/rewards/RewardBurst.tsx` (nou)
- `src/components/site-header.tsx` (doar adăugarea lui `CoinBalance`)
- `src/app/app/layout.tsx` (doar montarea lui `RewardBurst`)
- `src/components/pass/LevelCard.tsx`
- `src/components/missions/RewardDialog.tsx`

Nu atinge: organizatorul și fișierele lui Marian (`src/store/`, `src/sim/`, `src/quests/`, `src/sync/`, `src/components/fan/`), harta, `src/data/*`, celelalte texte. Fără librării noi: folosim `motion` (`motion/react`) și `@number-flow/react`, deja instalate.

## Specificație

### 1. Evenimente de recompensă (`pass-store.ts`)
```ts
export interface RewardEvent { kind: "coins" | "xp"; amount: number; label: string }
const rewardListeners = new Set<(e: RewardEvent) => void>();
export function onReward(listener: (e: RewardEvent) => void): () => void {
  rewardListeners.add(listener);
  return () => { rewardListeners.delete(listener); };
}
function emitReward(e: RewardEvent) { for (const l of rewardListeners) l(e); }
```
- În `addPoints`, după `writeState`: `if (amount > 0) emitReward({ kind: "coins", amount, label })`. Cheltuielile (shop, indiciul extra) nu emit nimic.
- În `addXp`, după `writeState`: `emitReward({ kind: "xp", amount, label })`.
- Altceva nu se schimbă în store.

### 2. `CoinBalance.tsx`: soldul din header
- Un `Link` spre `FAN_ROUTES.pass`, cu `data-coin-target` și `aria-label={\`Ai ${num(coins)} Beach, Coins!\`}`.
- Clase: `"flex h-9 items-center gap-1.5 rounded-full border-2 border-foreground px-3 text-sm font-semibold tabular-nums transition-colors duration-150 ui-hover:bg-muted ui-focus:ring-2 ui-focus:ring-ring"`.
- Conținut: `<span aria-hidden className="size-3 shrink-0 rounded-full bg-brand-gold" />`, apoi `<NumberFlow value={shown} locales="ro-RO" />`, apoi `<span className="hidden md:inline">Beach, Coins!</span>`. Pe telefon se vede doar cifra cu moneda.
- **`shown` urmează `coins` din `usePass()`, cu o excepție:**
  - după un eveniment `coins` (prin `onReward`), `shown` rămâne pe valoarea veche până la evenimentul de fereastră `"fanpass:coin-landed"`, trimis de `RewardBurst`;
  - abia atunci `shown = coins`, iar cifra urcă animat;
  - siguranță: dacă `"fanpass:coin-landed"` nu vine în 4 s, `shown = coins` oricum.
- **Puls la aterizare:** wrapper-ul e un `motion.span`, care la `"fanpass:coin-landed"` animă `scale: [1, 1.18, 1]` în 0,4 s. Cu `useReducedMotion()`, fără puls.
- **În `site-header.tsx`:** `<CoinBalance />` intră în div-ul din dreapta, înaintea lui `<AccountMenu />`. Nimic altceva nu se schimbă în header.

### 3. `RewardBurst.tsx`: animația, montată o dată în `src/app/app/layout.tsx` (după `<GlobalPing />`)
- **Coada:** se abonează cu `onReward` și pune evenimentele într-o coadă, apoi le redă pe rând.
- **Așteaptă dialogurile:** cât timp există `document.querySelector('[role="dialog"]')`, verifică din nou la 250 ms. Pornește la 150 ms după ce dialogul s-a închis. Astfel, după „Misiune validată”, monedele zboară când închizi dialogul.
- **Stratul:** `<div aria-hidden className="pointer-events-none fixed inset-0 z-[60]">`, plus un `<div role="status" className="sr-only">` cu textul ultimei recompense („+150 Beach, Coins!”).
- **Eveniment `coins`** (în total ~1,2 s):
  1. Originea e centrul ecranului: `x = innerWidth / 2`, `y = innerHeight * 0.55`.
  2. Chip-ul `+{num(amount)} Beach, Coins!` (`rounded-full bg-foreground px-4 py-2 text-base font-bold text-background`) apare la origine cu `scale: 0.6 → 1` (spring), stă 0,5 s, apoi urcă 20 px și dispare (0,3 s).
  3. 8 monede (`size-4 rounded-full border-2 border-black/15 bg-brand-gold`) pleacă din origine spre centrul elementului `[data-coin-target]`, la 40 ms una după alta, în 0,7 s cu `ease: "easeIn"`.
     - Fiecare face o curbă: keyframes `x: [0, midX, dx]` și `y: [0, midY, dy]`, cu `midX = dx / 2 + ((i % 4) - 1.5) * 40` și `midY = dy / 2 - 60 - (i % 3) * 20`.
     - La sosire, opacitatea scade la 0.
  4. **Ținta lipsește:** dacă `[data-coin-target]` nu există sau are mărimea 0, ținta e `(innerWidth - 40, 32)`.
  5. **Aterizarea:** când ajunge prima monedă (0,7 s de la start), `window.dispatchEvent(new Event("fanpass:coin-landed"))` și `navigator.vibrate?.(20)`.
- **Eveniment `xp`:** doar chip-ul `+{num(amount)} XP` (`bg-primary text-primary-foreground`), aceeași animație, fără monede și fără `coin-landed`.
- **Cu `useReducedMotion()`:** fără chip și fără monede. Doar textul din `role="status"` și `dispatchEvent("fanpass:coin-landed")` imediat.
- Componenta nu randează nimic pe server: mount-ul e client-only, cu `"use client"` și starea goală la start.

### 4. `LevelCard.tsx`
- `{num(coins)} Beach, Coins!` devine `<NumberFlow value={coins} locales="ro-RO" /> Beach, Coins!`.
- În rândul de XP, `num(xp)` devine `<NumberFlow value={xp} locales="ro-RO" />`, iar `num(next.xpRequired)` rămâne text. Pentru „Nivel maxim: … XP”, la fel, NumberFlow pe `xp`.
- Textele rămân identice.

### 5. `RewardDialog.tsx`
- Rândul `+{num(reward.coins)} Beach, Coins!` devine `+<NumberFlow value={shownCoins} locales="ro-RO" /> Beach, Coins!`.
- `shownCoins` pornește de la 0 la fiecare deschidere și trece la `reward.coins` după 250 ms (`setTimeout` într-un `useEffect` pe `reward`), ca cifra să urce sub confetti.
- Cu `useReducedMotion()`, direct `reward.coins`.

## Criterii de acceptare
- [ ] Pe toate paginile `/app/*`, soldul e în header:
  - pe telefon, moneda aurie și cifra;
  - pe desktop, „350 Beach, Coins!”;
  - un tap duce la Pass.
- [ ] Misiune validată pe `/app/misiuni`:
  - în dialog, cifra urcă de la 0;
  - după „Închide”, chip-ul „+N Beach, Coins!” apare în centru și 8 monede zboară spre sold;
  - soldul pulsează și cifra urcă exact când ajung monedele.
- [ ] Revendicarea unei recompense din Pass și pașii din treasure hunt declanșează aceeași animație.
- [ ] Cumpărarea în Shop: soldul scade animat, fără monede și fără chip.
- [ ] Bilet scanat în Pass: după dialog apare chip-ul „+1.250 XP”, apoi dialogul de nivel nou ca înainte.
- [ ] Cu „Reduce motion” pornit: fără animații, soldul se actualizează imediat.
- [ ] Organizatorul (`/`, `/zone`, `/rezultate`) neschimbat.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.

Date de test: niciuna nouă. „Resetează demo” din meniul de cont readuce soldul la 0, fără animație.
