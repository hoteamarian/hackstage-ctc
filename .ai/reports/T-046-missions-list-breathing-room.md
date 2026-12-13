# T-046: Lista de misiuni mai aerisită, cu ocuparea vizibilă
STATUS: GATA

Fișiere:
- `src/components/missions/MissionList.tsx` (spațiere și `line-clamp-2` pe titluri, container scroll `max-h-[46dvh] md:max-h-[calc(100dvh-22rem)]` cu `gap-5`, rânduri `py-3`, pastilă compactă cu monedă și `aria-label`, text sub `h2` cu „Recompensele sunt în Beach, Coins!”, `Live` și `×2 acum` mutate sub titlu, puncte de ocupare `bg-emerald-500` / `bg-amber-400` / `bg-red-500` și legendă la final, secțiuni sponsor cu `pt-1` și `pb-2`)
- `src/components/missions/MissionsScreen.tsx` (doar `cardClassName`: `md:w-[380px]` → `md:w-[420px]`)

Ce am făcut:
1. Am lărgit cardul de pe desktop la `md:w-[420px]` în `MissionsScreen.tsx` și am mărit spațiul de scroll și aerisirea rândurilor în `MissionList.tsx` (`max-h-[46dvh] md:max-h-[calc(100dvh-22rem)]`, `gap-5`, `py-3`, titluri pe `line-clamp-2`, secțiuni sponsor `pt-1` și header `pb-2`).
2. Am compactat pastilele de recompensă la moneda aurie + `+{n}` (cu `aria-label={`${num(n)} Beach, Coins!`}`), inclusiv pentru misiunile făcute (fără fundal roz, cu `Check`), și am adăugat o singură dată sub `h2 Misiuni` propoziția „Recompensele sunt în Beach, Coins!”.
3. Am mutat `Live` și `×2 acum` pe rândul de sub titlu (înaintea locului, la `text-[11px]`), lăsând în dreapta doar `Gift` și recompensa / `18+` / `Plin acum`.
4. Am adăugat punctul colorat de ocupare înaintea numelui locului (după `loadPct` la live, respectiv `loadStates` la fixe) și legenda `liber / ocupat / plin` la capătul listei.
5. Am rulat `pnpm lint`, `pnpm typecheck`, `pnpm test` și am verificat HTTP `200` pe `/app/misiuni`.

Criterii de acceptare:
- [ ] Pe PC (cardul de 420px) titlurile lungi („Trupa Apogeu cântă…”, „Dance-off Orbit Cola”) se citesc întregi pe cel mult 2 rânduri (`md:w-[420px]` și `line-clamp-2` aplicate; de confirmat vizual în browser).
- [ ] Recompensa e o pastilă scurtă `● +185`, iar cititorul de ecran spune „185 Beach, Coins!” (implementat cu `aria-label`; de confirmat vizual și cu screen reader).
- [ ] Live și ×2 stau sub titlu; Plin acum și 18+ rămân în dreapta (implementat în `MissionList.tsx`; de confirmat vizual).
- [ ] Fiecare misiune are punctul de ocupare, iar legenda e la final (implementat pentru live când `loadPct !== null` și pentru toate misiunile fixe, plus legenda la finalul containerului cu scroll; de confirmat vizual).
- [ ] Pe telefon lista încape în card și harta rămâne vizibilă deasupra (`max-h-[46dvh]`; de confirmat vizual la 390 px).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 21 fișiere / 190 teste trecute).

Cum testez:
- **Desktop (1440 px, `http://localhost:3000/app/misiuni`) & Telefon (390 px, `http://192.168.88.126:3000/app/misiuni`):**
  1. Verifică lățimea cardului pe desktop (`420 px`) și faptul că titlurile lungi ale misiunilor încap pe 1–2 rânduri fără trunchiere cu `…`.
  2. Verifică rândurile: `Live` și `×2 acum` apar sub titlu înaintea punctului de ocupare și a locului; în dreapta rămân doar `Gift` (unde e voucher) și pastila `● +N` (sau `18+` / `Plin acum`).
  3. Derulează până la finalul listei și verifică legenda cu cele trei puncte (`liber`, `ocupat`, `plin`).
  4. Pe telefon (`390 px`), verifică că harta rămâne vizibilă deasupra cardului cu lista deschisă.

Întrebări / probleme:
- Nu am browser automat în această sesiune; verificarea vizuală pe desktop (1440 px) și telefon (390 px) trebuie făcută manual de Sebi.

REVIEW: OK (Claude, 2026-12-13). Spațiere, line-clamp-2, card 420px, Live/×2 sub titlu, punct de ocupare + legendă, pastila compactă; doar cele 2 fișiere permise. Review-fix: aria-label pe <span> fără rol e ignorat de cititoarele de ecran → înlocuit cu <span className="sr-only"> Beach, Coins!</span> în cele 3 pastile. Lint 0, typecheck 0, 190/190, /app/misiuni 200.
