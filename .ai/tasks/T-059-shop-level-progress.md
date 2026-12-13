# T-059: Shop legat de nivelul din Pass
Prioritate: P1
Scop: în Shop, un articol blocat pe nivel arată cât mai ai până la el: o bară de progres și „încă 2 festivaluri”. Sus apare un rând cu următoarea recompensă de nivel din shop și un link spre scanarea biletului. Nivelul din Pass capătă astfel un rost vizibil.

Fișiere permise:
- `src/components/shop/level-gate.ts` (nou)
- `src/components/shop/ShopItemCard.tsx`
- `src/components/shop/ShopScreen.tsx`
- `test/level-gate.test.ts` (nou)

Nu atinge: `src/data/shop.ts`, `src/data/pass.ts`, `pass-store.ts`, `BuyDialog.tsx`.

## Specificație

### 1. `level-gate.ts` (nou, fără React)
```ts
export interface LevelGate {
  minLevel: number;
  xpNeeded: number;      // max(0, PASS_LEVELS[minLevel].xpRequired - xp)
  festivalsNeeded: number; // Math.ceil(xpNeeded / FESTIVAL_XP)
  pct: number;           // 0–100: xp / PASS_LEVELS[minLevel].xpRequired, rotunjit
}
/** null dacă articolul nu are nivel minim sau e deja deblocat. */
export function levelGate(minLevel: number | null, xp: number): LevelGate | null;
/** Cel mai mic minLevel > nivelul curent dintre SHOP_ITEMS, cu articolele lui; null dacă nu mai e nimic blocat. */
export function nextShopUnlock(level: number): { level: number; items: ShopItem[] } | null;
```

### 2. `ShopItemCard.tsx`
- Primește în plus `xp: number`.
- Articol blocat: textul `De la nivelul {minLevel}` rămâne, iar sub descriere apare:
  - o bară subțire `h-1.5 rounded-full bg-muted` cu umplerea `bg-primary` la `pct` (`role="progressbar"`, `aria-label="Progres spre nivelul {minLevel}"`, valori ca în `LevelCard`);
  - sub ea, `text-xs tabular-nums text-muted-foreground`: `Mai ai {num(xpNeeded)} XP: încă {count(festivalsNeeded, "festival", "festivaluri")}`.
- Cardul blocat nu mai are `opacity-60` pe tot: doar iconița și prețul sunt estompate (`opacity-60`), ca bara și textul să se citească.

### 3. `ShopScreen.tsx`
- Citește și `xp` din `usePass()` și îl dă cardurilor.
- Sub rândul cu soldul (și sub „Reducere Legend”), dacă `nextShopUnlock(level.level)` nu e null: un `Card` mic `p-3 flex items-center justify-between gap-3`:
  - stânga: `text-sm font-semibold`: `La nivelul {n} deblochezi {numele articolelor, legate cu „ și ”}`; sub el `text-xs text-muted-foreground`: `XP-ul vine din biletele scanate.`;
  - dreapta: link `Scanează un bilet` → `FAN_ROUTES.pass` (stil ca butonul „Comenzile mele”).
- Pentru nivelul 10, dacă fanul e sub 10, cardul pomenește și reducerea: `și −15% la tot shop-ul` (perk-ul din `PASS_LEVELS[10]`).

### 4. Teste (`test/level-gate.test.ts`)
- `levelGate(5, 0)` → `xpNeeded 2500`, `festivalsNeeded 2`, `pct 0`.
- `levelGate(5, 1250)` → `festivalsNeeded 1`, `pct 50`.
- `levelGate(5, 2500)` → `null`; `levelGate(null, 0)` → `null`.
- `nextShopUnlock(0)` → nivelul 5 cu „Loc în față la Central Stage”; `nextShopUnlock(10)` → `null`.

## Criterii de acceptare
- [ ] Fan nou: „Loc în față la Central Stage” arată bara la 0% și „Mai ai 2.500 XP: încă 2 festivaluri”.
- [ ] Scanezi un bilet în Pass → în Shop bara e la 50% și scrie „încă 1 festival”.
- [ ] Cardul de sus duce la Pass, de unde scanezi biletul.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
