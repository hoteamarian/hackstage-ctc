# T-018-fix-profile: Meniul de profil arată nivelul din Pass
Prioritate: P1
Scop: în meniul de profil (iconița omuleț din header), nivelul, XP-ul și soldul sunt aceleași ca pe `/pass` și se schimbă imediat, odată cu pass-ul.

Cauza: `AccountMenu` din `src/components/site-header.tsx` citește din store-ul vechi `@/lib/data` (T-001, anulat): `useFanState`, `totals`, `getLevel`, `checkInTicket`, `resetDemo`. Pass-ul are store-ul lui, `src/components/pass/pass-store.ts`.

Fișiere permise:
- `src/components/site-header.tsx` (modificare, doar `AccountMenu` și importurile)

Nu atinge: `src/components/pass/**` (la el lucrează T-018-fix), `src/lib/data/**`, `src/data/**`, `src/components/nav.ts`. Fără librării noi.

Specificație:
- `AccountMenu` citește tot din `usePass()` (`@/components/pass/pass-store`): `xp`, `coins`, `level`.
- Rândul de sus: „Nivel {level.level} ·” plus eticheta cu `level.tier` (fundal `bg-brand-gold text-black` la „Legend”, ca acum).
- Rândul al doilea: „{num(xp)} XP · {num(coins)} Beach, Coins!” (exact așa, cu virgulă și semnul exclamării).
- Sub cele două rânduri, un link „Vezi pass-ul” (`Menu.LinkItem` spre `/pass`, iconița `Award`, aceeași clasă `item`).
- Scoate itemul „Check-in bilet (demo)” și funcția `handleCheckIn`: pass-ul pornește deja cu check-in-ul („Check-in la intrare”, 1.500 XP), iar biletul e al lui Marian.
- „Resetează demo” apelează `resetPass()` din pass-store, apoi `toast("Demo resetat")`.
- Scoate importul din `@/lib/data` și importurile rămase nefolosite (`Check`, `QrCode`, dacă nu mai sunt folosite). În `site-header.tsx` nu mai rămâne nicio referință la `@/lib/data`.

Criterii de acceptare:
- [ ] Pe `/pass`, cu starea inițială, meniul arată „Nivel 4 · Fan” și „1.500 XP · 40 Beach, Coins!”.
- [ ] „+100 XP” pe `/pass`, apoi meniul deschis arată „Nivel 5 · Insider” și „1.600 XP”, fără reîncărcare.
- [ ] Pe `/map` meniul arată aceleași valori ca pe `/pass`.
- [ ] „Vezi pass-ul” duce la `/pass`.
- [ ] „Resetează demo” readuce și meniul, și `/pass` la Nivel 4, 1.500 XP, 40 Beach, Coins!.
- [ ] „Beach Coins” (fără virgulă) nu mai apare în meniu.
- [ ] `grep "@/lib/data" src/components/site-header.tsx` nu găsește nimic.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Raport: `.ai/reports/T-018-fix-profile-level.md`.
