# T-019: Shop-ul cu Beach, Coins! și ridicarea cu QR

STATUS: GATA

## Fișiere
- `src/data/shop.ts` (creat)
- `src/components/pass/pass-store.ts` (modificat)
- `src/components/pass/PassScreen.tsx` (modificat doar cardul „Shop”)
- `src/components/shop/ShopScreen.tsx` (creat)
- `src/components/shop/ShopItemCard.tsx` (creat)
- `src/components/shop/BuyDialog.tsx` (creat)
- `src/components/shop/OrderQrDialog.tsx` (creat)
- `src/components/shop/OrdersScreen.tsx` (creat)
- `src/app/shop/page.tsx` (creat)
- `src/app/shop/orders/page.tsx` (creat)
- `.ai/reports/T-019-shop.md` (creat)

## Ce am făcut
- Creat [shop.ts](file:///c:/Hackathon/hackstage-ctc/src/data/shop.ts) cu `SHOP_CATEGORIES`, `SHOP_ITEMS` (cele 7 articole exacte, cu praguri minime 5 și 10) și `shopPrice(item, level)` (−15% la nivelul 10+).
- Extins [pass-store.ts](file:///c:/Hackathon/hackstage-ctc/src/components/pass/pass-store.ts) cu sursa `"shop"`, tipul `Order`, `orders` în `PassState` (cu fallback `[]` pentru datele salvate anterior), `buyItem` (cod `NB-XXXX`, deducere prin `addPoints("shop", -price, "Shop: ...")`), `markPicked` și golirea comenzilor la `resetPass`.
- Creat componentele shop-ului: [ShopScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/ShopScreen.tsx) (sold `Beach, Coins!`, link „Comenzile mele” cu badge `ready`, banner Legend −15%, categorii), [ShopItemCard.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/ShopItemCard.tsx) (blocat cu `Lock` / activ cu buton „Cumpără” 44 px, preț tăiat la Legend), [BuyDialog.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/BuyDialog.tsx) (confirmare, diferență lipsă + „Vezi pass-ul”), [OrderQrDialog.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/OrderQrDialog.tsx) (`QRCodeSVG` 200×200 `NIBIRU-FANPASS:{code}` pe `bg-white`, `dayTime(at)`, stare „Ridicat” și buton „Ridicat (demo stand)”) și [OrdersScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/OrdersScreen.tsx) („De ridicat” / „Ridicate”).
- Creat paginile [page.tsx](file:///c:/Hackathon/hackstage-ctc/src/app/shop/page.tsx) (`/shop`) și [page.tsx](file:///c:/Hackathon/hackstage-ctc/src/app/shop/orders/page.tsx) (`/shop/orders`) și actualizat cardul „Shop” din [PassScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassScreen.tsx) cu soldul și butoanele „Mergi la shop” + „Comenzile mele”.

## Criterii de acceptare
- [ ] `/shop` arată soldul, cele 4 categorii cu cele 7 articole și link-ul „Comenzile mele”. Tab-ul Shop din meniu e activ (neverificat vizual în browser).
- [ ] Din starea inițială (40 Beach, Coins!), la „Apă plată”, dialogul spune „Îți mai trebuie 20 Beach, Coins!…” și „Cumpără” e dezactivat (neverificat interactiv în browser).
- [ ] Pe `/pass`, revendică nivelurile 2 și 4 (190 în total), apoi cumpără „Limonadă de casă”: apare dialogul cu QR și codul „NB-XXXX”, soldul scade la 40, iar în istoricul din `/pass` apare „Shop: Limonadă de casă · −150 Beach, Coins!” (neverificat interactiv în browser).
- [ ] QR-ul se scanează cu camera telefonului și dă `NIBIRU-FANPASS:NB-XXXX` (neverificat pe telefon).
- [ ] „Comenzile mele” arată comanda sub „De ridicat”; „Ridicat (demo stand)” o mută la „Ridicate”, iar QR-ul apare estompat, cu „Ridicat” (neverificat interactiv în browser).
- [ ] „Loc în față la Central Stage” e blocat până la nivelul 5, iar „O băutură în Legend Lounge” până la nivelul 10 (neverificat vizual în browser).
- [ ] La nivelul 10, prețurile scad cu 15% (de ex. 150 → 128), cu prețul vechi tăiat, și apare „Ești Legend: −15% la tot shop-ul.” (neverificat vizual în browser).
- [ ] Reîncărcarea păstrează comenzile; „Resetează” (pe `/pass` sau din meniul de profil) le șterge (neverificat interactiv în browser).
- [ ] Meniul de profil arată soldul nou după o cumpărare, fără reîncărcare (neverificat interactiv în browser).
- [ ] Pe 390 px lățime, nimic nu iese din ecran, iar butoanele au cel puțin 44 px (neverificat pe viewport 390 px).
- [x] `npm run lint` și `npx tsc --noEmit` trec (`LINT_EXIT=0`, `TSC_EXIT=0`, fără hex, fără „puncte”/„Beach Coins”).

## Cum testez
1. Deschide `http://localhost:3000/shop`: verifică soldul inițial `40 Beach, Coins!`, cele 4 categorii (`Băuturi`, `Reduceri`, `Merch`, `Experiențe`) și blocările la nivelurile 5 și 10.
2. Apasă „Cumpără” la `Apă plată 0,5 l` → dialogul arată diferența de `20 Beach, Coins!`, butonul „Cumpără” e dezactivat și apare linkul „Vezi pass-ul”.
3. Mergi pe `/pass`, revendică nivelurile 2 și 4 (ajungi la `190 Beach, Coins!`), apoi revino pe `/shop` și cumpără `Limonadă de casă`: apare codul QR `NIBIRU-FANPASS:NB-XXXX`, soldul devine `40 Beach, Coins!` (inclusiv în meniul de profil), iar în `/pass` Istoric apare `Shop: Limonadă de casă`.
4. Deschide `/shop/orders`, apasă pe comandă și testează „Ridicat (demo stand)” → comanda trece sub „Ridicate” și QR-ul afișează „Ridicat”.
5. Pe `/pass`, urcă la nivelul 10 (+XP din Demo tools) și verifică pe `/shop` reducerea de −15% cu preț tăiat, apoi testează „Resetează”.

## Întrebări / probleme
- Criteriile interactive în browser și scanarea QR pe telefon necesită verificare manuală; verificările `eslint`, `tsc --noEmit` și cele statice au trecut.

REVIEW: OK. Lint 0, tsc 0, /shop, /shop/orders și /pass 200. /shop arată categoriile, articolele, blocarea de la nivelul 5 și soldul de 40; /shop/orders arată „Încă n-ai comenzi” și „Mergi la shop”. `buyItem` verifică nivelul și soldul înainte să scrie, comanda și plata trec prin `addPoints("shop", -preț)`, QR-ul cu `QRCodeSVG`, dialogul citește comanda la zi. De confirmat în browser și scanarea QR pe telefon.
