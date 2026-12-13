# T-046: Lista de misiuni mai aerisită, cu ocuparea vizibilă
Prioritate: P0
Scop: lista din Misiuni nu mai pare înghesuită: titlurile se citesc întregi, recompensa ocupă puțin loc, stările (Live, ×2, Plin acum) stau sub titlu, iar ocuparea locului se vede dintr-o privire printr-un punct colorat.

Fișiere permise:
- `src/components/missions/MissionList.tsx`
- `src/components/missions/MissionsScreen.tsx` (doar `cardClassName`)

Nu atinge: `live-missions.ts`, `RouteMap.tsx`, datele.

## Specificație

### 1. Spațiu
- Containerul cu scroll: `max-h-[38dvh]` → `max-h-[46dvh] md:max-h-[calc(100dvh-22rem)]`, `gap-4` → `gap-5`.
- Rândurile de misiune: `py-2.5` → `py-3`, `gap-3` rămâne.
- Titlul misiunii: `truncate` → `line-clamp-2` (se vede tot pe 2 rânduri). Rândul cu locul rămâne `truncate`.
- `MissionsScreen.tsx`: `md:w-[380px]` → `md:w-[420px]`.

### 2. Recompensa compactă
- Pastila `+185 Beach, Coins!` devine `+185` cu o monedă în față: `<span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold tabular-nums text-black" aria-label={\`${n} Beach, Coins!\`}><span aria-hidden className="size-2.5 rounded-full bg-brand-gold ring-1 ring-black/20" />+{n}</span>` (aceeași monedă ca în `CoinBalance`). Se aplică la misiunile live, la cele fixe și la cele făcute (acolo fără fundal roz, `text-muted-foreground`, cu `Check`).
- Sub `h2 Misiuni`, textul devine `${availableCount} disponibile și ${doneCount} făcute. Recompensele sunt în Beach, Coins!` (o singură dată pe ecran).

### 3. Stările sub titlu, nu lângă recompensă
- În dreapta rândului rămân doar: `Gift` (dacă are voucher) și pastila de recompensă (sau `18+` / `Plin acum` când e cazul, ca acum).
- `Live` (la live) și `×2 acum` (la bonus) se mută pe rândul de sub titlu, înaintea textului cu locul, ca pastile mici (`text-[11px]`).

### 4. Ocuparea dintr-o privire
- Pe rândul cu locul, înaintea numelui locului, un punct `size-2 rounded-full` colorat după ocupare:
  - misiuni live: după `info.loadPct`: `< 50` → `bg-emerald-500`, `< 85` → `bg-amber-400`, altfel `bg-red-500`; dacă e `null`, fără punct;
  - misiuni fixe: după `loadStates[mission.id]`: `bonus` → `bg-emerald-500`, `normal` → `bg-amber-400`, `full` → `bg-red-500`.
- Punctul are `aria-hidden`; textul de ocupare de la live rămâne ca acum („Ocupare acum X%. …”).
- În capătul listei (sub ultima secțiune, `text-[11px] text-muted-foreground`), o legendă: trei puncte cu `liber`, `ocupat`, `plin`.

### 5. Secțiunile de sponsor
- Între secțiuni, separare mai clară: fiecare `section` de sponsor primește `pt-1`, iar header-ul sponsorului `pb-2`.
- „Vezi standul” rămâne.

## Criterii de acceptare
- [ ] Pe PC (cardul de 420px) titlurile lungi („Trupa Apogeu cântă…”, „Dance-off Orbit Cola”) se citesc întregi pe cel mult 2 rânduri.
- [ ] Recompensa e o pastilă scurtă `● +185`, iar cititorul de ecran spune „185 Beach, Coins!”.
- [ ] Live și ×2 stau sub titlu; Plin acum și 18+ rămân în dreapta.
- [ ] Fiecare misiune are punctul de ocupare, iar legenda e la final.
- [ ] Pe telefon lista încape în card și harta rămâne vizibilă deasupra.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
