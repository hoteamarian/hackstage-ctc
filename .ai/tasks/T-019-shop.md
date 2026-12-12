# T-019: Shop-ul cu Beach, Coins! și ridicarea cu QR
Prioritate: P1
Scop: în tab-ul Shop, fanul cumpără reduceri, băuturi, merch și experiențe cu Beach, Coins!, primește un cod QR și îl arată la stand; comenzile lui sunt în „Comenzile mele”.

Fișiere permise:
- `src/data/shop.ts` (creare)
- `src/components/pass/pass-store.ts` (modificare)
- `src/components/pass/PassScreen.tsx` (modificare, doar cardul „Shop”)
- `src/components/shop/ShopScreen.tsx` (creare)
- `src/components/shop/ShopItemCard.tsx` (creare)
- `src/components/shop/BuyDialog.tsx` (creare)
- `src/components/shop/OrderQrDialog.tsx` (creare)
- `src/components/shop/OrdersScreen.tsx` (creare)
- `src/app/shop/page.tsx` (creare)
- `src/app/shop/orders/page.tsx` (creare)

Nu atinge: `src/components/nav.ts` (rutele `/shop` și `/shop/orders` există deja în meniu), `src/components/site-header.tsx`, `src/lib/data/**`, `data/**`, `src/components/map/**`, `src/components/ui/**`, `package.json`. QR-ul se face cu `QRCodeSVG` din `qrcode.react`, care e deja instalat. Fără alte librării.

Moneda se scrie peste tot exact „Beach, Coins!”.

Specificație:

1. `src/data/shop.ts` (date fictive):
   - `export type ShopCategory = "Băuturi" | "Reduceri" | "Merch" | "Experiențe"`, `export const SHOP_CATEGORIES: ShopCategory[]` în ordinea asta.
   - `export interface ShopItem { id: string; name: string; category: ShopCategory; price: number; pickup: string; minLevel: number | null; description: string }`
   - `export const SHOP_ITEMS: ShopItem[]`, exact:
     - `apa`, „Apă plată 0,5 l”, Băuturi, 60, ridici la „Barul Solar”, fără nivel minim, „O sticlă de apă, rece.”
     - `limonada`, „Limonadă de casă”, Băuturi, 150, „Barul Solar”, —, „Limonadă cu mentă, 0,4 l.”
     - `food20`, „−20% la Food corner”, Reduceri, 100, „Food corner”, —, „Reducere la o comandă, la orice stand din Food corner.”
     - `bratara`, „Brățară Nibiru”, Merch, 250, „Standul Fan Pass, lângă intrare”, —, „Brățară textilă, ediția 2026.”
     - `sapca`, „Șapcă Solaris Waves”, Merch, 400, „Standul Fan Pass, lângă intrare”, —, „Șapcă brodată, mărime unică.”
     - `fata`, „Loc în față la Central Stage”, Experiențe, 500, „Intrarea laterală de la Central Stage”, nivel minim 5, „Acces în zona din fața scenei, pentru un set.”
     - `lounge`, „O băutură în Legend Lounge”, Experiențe, 300, „Legend Lounge”, nivel minim 10, „Orice băutură din meniul lounge-ului.”
   - `export function shopPrice(item: ShopItem, level: number): number`: la nivelul 10 sau mai mult, `Math.round(item.price * 0.85)` (perk-ul „−15% la shop”); altfel `item.price`.

2. `pass-store.ts`:
   - `PointsSource` primește și `"shop"`.
   - `export interface Order { id: string; itemId: string; name: string; price: number; pickup: string; code: string; at: number; status: "ready" | "picked" }`.
   - `PassState` primește `orders: Order[]`. `INITIAL_STATE.orders = []`. În `readFromStorage`, dacă `orders` lipsește sau nu e array, folosește `[]` (datele salvate înainte nu au comenzi).
   - `usePass()` întoarce în plus `orders` (de la cea mai nouă).
   - `export function buyItem(itemId: string): { ok: true; order: Order } | { ok: false; reason: string }`:
     - articolul nu există → `{ ok: false, reason: "Articolul nu există." }`;
     - `minLevel` mai mare decât nivelul curent → `reason: "Se deblochează la nivelul {minLevel}."`;
     - soldul mai mic decât `shopPrice` → `reason: "Îți mai trebuie {num(diferență)} Beach, Coins!."`;
     - altfel: scrie comanda (`status: "ready"`, `at: Date.now()`, `code` = „NB-” + 4 caractere aleatoare din `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`, `id` = `order-${Date.now()}-${counter}`), apoi apelează `addPoints("shop", -price, \`Shop: ${item.name}\`)`. Întoarce `{ ok: true, order }`.
   - `addPoints` acceptă și sume negative (deja o face; nu schimba asta).
   - `export function markPicked(orderId: string): void`: pune `status: "picked"` (în demo, asta o face omul de la stand).
   - `resetPass()` golește și comenzile (revine la `INITIAL_STATE`).

3. `ShopScreen.tsx` (`"use client"`, `export function ShopScreen({ className }: { className?: string } = {})`, container `mx-auto w-full max-w-[480px] px-4 py-6`, ca la `PassScreen`):
   - `h1` „Shop”;
   - sub titlu, un rând cu soldul (cerc auriu de 12 px, ca în `LevelCard`, „{num(coins)} Beach, Coins!”) și, în dreapta, link-ul „Comenzile mele” spre `/shop/orders`; dacă există comenzi `ready`, lângă el apare numărul lor într-un badge;
   - la nivelul 10 sau mai mult, sub rând: „Ești Legend: −15% la tot shop-ul.”;
   - pentru fiecare categorie din `SHOP_CATEGORIES`, un `h2` cu numele ei și articolele ei, câte un `ShopItemCard`;
   - ține articolul ales în `useState<ShopItem | null>` și comanda proaspătă în `useState<Order | null>`; randează `BuyDialog` și `OrderQrDialog`.

4. `ShopItemCard.tsx`: card cu numele, descrierea (`text-small text-muted-foreground`), „Ridici la: {pickup}” și prețul în dreapta („{num(preț)} Beach, Coins!”; la reducerea de Legend, prețul vechi tăiat cu `line-through` lângă cel nou). Starea:
   - `minLevel` mai mare decât nivelul: cardul are `opacity-60`, iconița `Lock` și „De la nivelul {minLevel}”, fără buton;
   - altfel, butonul „Cumpără” (`Button`, 44 px), activ și când soldul nu ajunge (în dialog se explică de ce nu merge).

5. `BuyDialog.tsx` (`Dialog` din `src/components/ui/dialog.tsx`): titlul e numele articolului; textul „Plătești {num(preț)} Beach, Coins!. Îți rămân {num(sold − preț)}.”; „Ridici la: {pickup}.”
   - dacă soldul nu ajunge: textul „Îți mai trebuie {num(diferență)} Beach, Coins!. Le câștigi din misiuni și din pass.”, butonul principal dezactivat și un link-buton „Vezi pass-ul” spre `/pass`;
   - butoanele: „Anulează” și „Cumpără”. „Cumpără” apelează `buyItem`; la `ok`, închide dialogul, dă `toast` „Comanda e gata: {name}” și deschide `OrderQrDialog` cu comanda; la eroare, `toast.error(reason)`.

6. `OrderQrDialog.tsx` (`{ order: Order | null; onClose: () => void }`):
   - titlu „Arată codul la stand”;
   - `QRCodeSVG` 200×200 cu valoarea `NIBIRU-FANPASS:{code}`, centrat pe fundal alb (`bg-white p-3 rounded-xl`), cu `aria-label` „Cod QR pentru {name}”;
   - sub QR, codul mare (`text-h2 tracking-widest`), apoi numele, „Ridici la: {pickup}” și ora comenzii (`dayTime(at)` din `src/lib/format.ts`);
   - dacă `status === "picked"`: QR-ul are `opacity-30`, iar peste el apare „Ridicat”, cu iconița `Check`;
   - butoanele: „Gata” (închide) și, doar când comanda e `ready`, butonul secundar „Ridicat (demo stand)”, care apelează `markPicked`. Dialogul citește comanda la zi din `usePass().orders` după `id`, ca să se schimbe imediat.

7. `OrdersScreen.tsx` (același container): `h1` „Comenzile mele”, link înapoi „← Shop” spre `/shop`.
   - Comenzile `ready` sunt sus, sub titlul „De ridicat”; dedesubt, sub „Ridicate”, cele `picked`.
   - Fiecare rând: numele, „{dayTime(at)} · {code}” mic dedesubt și, în dreapta, prețul „−{num(price)} Beach, Coins!”. Tap pe rând (element `button`, cel puțin 44 px înălțime) deschide `OrderQrDialog`.
   - Fără comenzi: „Încă n-ai comenzi.” plus butonul „Mergi la shop”.

8. Paginile: `src/app/shop/page.tsx` (`metadata.title = "Shop · Fan Pass · NIBIRU"`, randează `<ShopScreen />`) și `src/app/shop/orders/page.tsx` (`"Comenzile mele · Fan Pass · NIBIRU"`, `<OrdersScreen />`), componente de server, ca `src/app/pass/page.tsx`.

9. `PassScreen.tsx`, cardul „Shop”: textul devine „Ai {num(coins)} Beach, Coins! de cheltuit.”, apoi două butoane, „Mergi la shop” (`/shop`) și „Comenzile mele” (`/shop/orders`, variantă secundară, cu numărul comenzilor `ready` dacă sunt).

Criterii de acceptare:
- [ ] `/shop` arată soldul, cele 4 categorii cu cele 7 articole și link-ul „Comenzile mele”. Tab-ul Shop din meniu e activ.
- [ ] Din starea inițială (40 Beach, Coins!), la „Apă plată”, dialogul spune „Îți mai trebuie 20 Beach, Coins!…” și „Cumpără” e dezactivat.
- [ ] Pe `/pass`, revendică nivelurile 2 și 4 (190 în total), apoi cumpără „Limonadă de casă”: apare dialogul cu QR și codul „NB-XXXX”, soldul scade la 40, iar în istoricul din `/pass` apare „Shop: Limonadă de casă · −150 Beach, Coins!”.
- [ ] QR-ul se scanează cu camera telefonului și dă `NIBIRU-FANPASS:NB-XXXX`.
- [ ] „Comenzile mele” arată comanda sub „De ridicat”; „Ridicat (demo stand)” o mută la „Ridicate”, iar QR-ul apare estompat, cu „Ridicat”.
- [ ] „Loc în față la Central Stage” e blocat până la nivelul 5, iar „O băutură în Legend Lounge” până la nivelul 10.
- [ ] La nivelul 10, prețurile scad cu 15% (de ex. 150 → 128), cu prețul vechi tăiat, și apare „Ești Legend: −15% la tot shop-ul.”
- [ ] Reîncărcarea păstrează comenzile; „Resetează” (pe `/pass` sau din meniul de profil) le șterge.
- [ ] Meniul de profil arată soldul nou după o cumpărare, fără reîncărcare.
- [ ] Pe 390 px lățime, nimic nu iese din ecran, iar butoanele au cel puțin 44 px.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Date de test: doar cele din `src/data/shop.ts`.

Raport: `.ai/reports/T-019-shop.md`.
