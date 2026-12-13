# T-059: Shop legat de nivelul din Pass
STATUS: GATA

Fișiere:
- `src/components/shop/level-gate.ts` (nou: `LevelGate`, `levelGate(minLevel, xp)` cu `FESTIVAL_XP = 1250` și `PASS_LEVELS`, plus `nextShopUnlock(level)`)
- `src/components/shop/ShopItemCard.tsx` (primește `xp`, păstrează opacitatea normală pe card și estompează doar `IconCircle` și prețul când e blocat, adaugă bara `role="progressbar"` și textul `Mai ai {xpNeeded} XP: încă {n} festival/festivaluri`)
- `src/components/shop/ShopScreen.tsx` (citește `xp` din `usePass()`, îl pasează cardurilor, afișează cardul cu următoarea deblocare `nextShopUnlock(level.level)` inclusiv `și −15% la tot shop-ul` când e nivelul 10, și link-ul `Scanează un bilet` spre `/app/pass`)
- `test/level-gate.test.ts` (nou: 4 teste unitare pentru `levelGate` și `nextShopUnlock`)

Ce am făcut:
1. Am creat `level-gate.ts` (pur, fără React) pentru calculul XP-ului rămas, al festivalurilor necesare și al următorului prag de deblocare din `SHOP_ITEMS`.
2. Am actualizat `ShopItemCard.tsx` cu progresul sub descriere și cu estomparea doar pe iconiță și preț pentru articolele blocate.
3. Am adăugat în `ShopScreen.tsx` cardul informativ cu următoarea deblocare din shop și link spre `/app/pass`, apoi am rulat `pnpm lint`, `pnpm typecheck`, `pnpm test` și verificarea HTTP a rutelor.

Criterii de acceptare:
- [ ] Fan nou: „Loc în față la Central Stage” arată bara la 0% și „Mai ai 2.500 XP: încă 2 festivaluri” (`levelGate(5, 0)` verificat prin test unitar; de confirmat vizual în `/app/shop`).
- [ ] Scanezi un bilet în Pass → în Shop bara e la 50% și scrie „încă 1 festival” (`levelGate(5, 1250)` verificat prin test unitar; de confirmat în browser după scanarea unui bilet).
- [ ] Cardul de sus duce la Pass, de unde scanezi biletul (`FAN_ROUTES.pass` în `ShopScreen.tsx`; de confirmat în browser).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0 erori/0 avertismente, `tsc --noEmit` 0, `vitest run` 28 fișiere / 218 teste trecute; `/app/shop` → `200`).

Cum testez:
- **Telefon (390 px, `http://192.168.88.126:3000/app/shop`) & Desktop (1440 px, `http://localhost:3000/app/shop`):**
  1. Ca fan nou (`Resetează demo`), deschide `/app/shop`: verifică sus cardul „La nivelul 5 deblochezi Loc în față la Central Stage” cu linkul „Scanează un bilet”, iar pe cardul blocat bara la 0% și „Mai ai 2.500 XP: încă 2 festivaluri”.
  2. Apasă „Scanează un bilet” → în `/app/pass` scanează un bilet (`+1.250 XP`) → revino în `/app/shop` și verifică progresul la 50% („Mai ai 1.250 XP: încă 1 festival”).

Ce n-am putut face / observații:
- Nu am rulat verificări interactive în browser în această sesiune; aspectul vizual al cardului de sus și al barei de progres rămân de confirmat manual.

REVIEW: OK.
