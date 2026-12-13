# T-040: Misiuni și shop realiste, cu sponsori de mâncare și băuturi
STATUS: GATA

Fișiere:
- `src/data/missions.ts` (adăugați 4 sponsori noi `lemon`, `kafe`, `polar`, `forno`, actualizate tagline-urile celor 5 sponsori existenți, înlocuită lista `MISSIONS` cu cele 17 misiuni fără alcool din tabel)
- `src/data/shop.ts` (adăugată categoria `"Mâncare"` în `ShopCategory` și `SHOP_CATEGORIES`, înlocuită lista `SHOP_ITEMS` cu cele 14 articole și prețuri noi)
- `src/components/shop/ShopItemCard.tsx` (adăugată iconița `Pizza` din `lucide-react` pentru `"Mâncare"`)
- `src/data/pass.ts` (actualizate doar etichetele `r3` la `"Fără coadă la Bar Intrare"` și `r9` la `"Tricou NIBIRU 2026"`)

Ce am făcut:
1. În `src/data/missions.ts`, am adăugat cei 4 sponsori noi de mâncare și băuturi (`Lemon Lab`, `Kafé Noapte`, `Gelateria Polar`, `Pizza Forno`) între `solaris` și `nibiru`, am actualizat tagline-urile celor existenți (fără a schimba numele sau id-urile) și am înlocuit `MISSIONS` cu cele 17 misiuni exact din tabel (singura misiune 18+ fiind `nova-cont`, fără niciun conținut legat de alcool).
2. În `src/data/shop.ts`, am adăugat categoria `"Mâncare"` și am înlocuit `SHOP_ITEMS` cu cele 14 articole (prețuri 100–1500 Beach, Coins!, locuri de ridicare existente pe hartă), iar în `src/components/shop/ShopItemCard.tsx` am mapat `"Mâncare"` la iconița `Pizza`.
3. În `src/data/pass.ts`, am actualizat etichetele `r3` și `r9`.
4. Am verificat cu `pnpm lint`, `pnpm typecheck`, `pnpm test`, căutare `git grep` conform `docs/AUDIT-TEXT.md` și rutele HTTP `/app/misiuni`, `/app/shop`, `/app/pass`, `/app/shop/comenzi`.

Criterii de acceptare:
- [ ] `/app/misiuni` (verificat HTTP `200`, `MISSIONS` = 17, `SPONSORS` = 10, `adultOnly` doar pe `nova-cont`, fără alcool prin `git grep`; aspectul vizual trebuie confirmat în browser):
  - 17 misiuni, grupate pe 10 sponsori, cu textele exact ca în tabel;
  - pinii stau la locurile din tabel, iar „Vezi standul” duce la standul sponsorului (Lemon Lab la Bar Promenadă, Kafé Noapte la Bar Central etc.);
  - toggle-ul 18+ blochează doar „Cont Nova deschis la stand”;
  - nimic despre alcool.
- [ ] Misiunile de la baruri și din Food Corner primesc `×2 acum` sau `Plin acum` după aglomerație (T-038 merge și pe ele, fără alt cod; de confirmat vizual pe scenariul pornit).
- [ ] `/app/shop`: 5 categorii, 14 articole, prețurile și locurile de ridicare exact ca în tabel. „Mâncare” are iconița de pizza. −15% la nivelul 10 merge ca înainte (`SHOP_CATEGORIES` = 5, `SHOP_ITEMS` = 14, `Pizza` mapată în `ShopItemCard.tsx`; ruta răspunde `200`, de confirmat vizual).
- [ ] Comenzile vechi din localStorage se afișează în continuare: au numele și locul salvate în ele (de confirmat în browser cu o comandă salvată anterior; forma `Order` din `pass-store.ts` nu s-a schimbat).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 20 fișiere / 186 teste trecute).

Cum testez:
- **Telefon (390 px, `http://192.168.88.126:3000/app/misiuni` și `/app/shop`) & Desktop (1440 px, `http://localhost:3000/app/misiuni` și `/app/shop`):**
  1. Pe `/app/misiuni`, verifică grupurile celor 10 sponsori (inclusiv Lemon Lab, Kafé Noapte, Gelateria Polar, Pizza Forno), cele 17 misiuni, apasă „Vezi standul” pe fiecare sponsor nou și comută „Vârstă” între `18+` și `sub 18` (doar „Cont Nova deschis la stand” trebuie blocată).
  2. Pornește seara simulată și verifică pe `/app/misiuni` apariția insignelor `×2 acum` / `Plin acum` pe misiunile de la baruri (`bar-2`, `bar-3`, `bar-4`) și din `food-corner`.
  3. Pe `/app/shop`, verifică cele 5 categorii (`Băuturi`, `Mâncare`, `Reduceri`, `Merch`, `Experiențe`), iconița de pizza pe cardurile din „Mâncare”, prețurile `100–1.500` și reducerea `−15%` la nivelul 10.
  4. Pe `/app/pass`, verifică recompensele `r3` („Fără coadă la Bar Intrare”) și `r9` („Tricou NIBIRU 2026”).
  5. Pe `/app/shop/comenzi`, verifică faptul că eventualele comenzi vechi din `localStorage` continuă să se afișeze normal.

Întrebări / probleme:
- Nu am browser automat în această sesiune; verificarea vizuală pe telefon (390 px) și desktop (1440 px) trebuie făcută manual de Sebi.

REVIEW: OK. Fără fix-uri. Datele verificate față de tabele (10 sponsori, 17 misiuni, 14 articole, nimic despre alcool în afară de „fără alcool” la Legend Lounge). lint, typecheck, test (186/186) trec; /app, /app/misiuni, /app/shop, /app/pass, /app/shop/comenzi răspund 200. De confirmat de Sebi în browser.
