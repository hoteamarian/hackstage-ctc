# T-043: Shop cu texte simple și o iconiță pentru fiecare produs
STATUS: GATA

Fișiere:
- `src/data/shop.ts` (adăugat `ShopIcon` și câmpul `icon` pe `ShopItem`, actualizate numele și descrierile celor 14 articole fără punct la final; `id`, `category`, `price`, `pickup`, `minLevel` păstrate neschimbate)
- `src/components/shop/ShopItemCard.tsx` (înlocuit `CATEGORY_ICON` cu `ITEM_ICON: Record<ShopIcon, LucideIcon>`, mapare pe cele 14 iconițe `lucide-react`, curățat importurile nefolosite `Sparkles`, `TicketPercent`, `ShopCategory`; `IconCircle` folosește `locked ? Lock : ITEM_ICON[item.icon]`)

Ce am făcut:
1. În `src/data/shop.ts`, am definit tipul `ShopIcon`, am adăugat câmpul `icon` pe fiecare dintre cele 14 produse din `SHOP_ITEMS` și am actualizat numele și descrierile scurte exact conform tabelului din task (fără „rece”, „brodată”, „ediția” și fără punct la final), păstrând `id`, `category`, `price`, `pickup` și `minLevel`.
2. În `src/components/shop/ShopItemCard.tsx`, am înlocuit maparea pe categorii `CATEGORY_ICON` cu `ITEM_ICON` pe baza `item.icon` (folosind cele 14 iconițe din `lucide-react`), păstrând `Lock` pentru produsele blocate pe nivel și eliminând importurile nefolosite.
3. Am rulat `pnpm lint`, `pnpm typecheck`, `pnpm test`, verificare `git grep` și HTTP `200` pe `/app/shop` și `/app/shop/comenzi`.

Criterii de acceptare:
- [ ] Fiecare produs din Shop are iconița din tabel, iar produsele blocate au în continuare lacătul (`ITEM_ICON[item.icon]` și `locked ? Lock : ITEM_ICON[item.icon]` verificate în cod și prin `tsc`; randarea vizuală în browser de confirmat manual).
- [x] Numele și descrierile sunt exact cele din tabel. Niciun „rece”, „brodată”, „ediția” (verificat prin `git grep` pe `src/data/shop.ts`: `0` potriviri).
- [ ] O comandă făcută înainte (salvată în localStorage) încă apare în Pass (`id`-urile celor 14 produse nu s-au schimbat; de confirmat în browser pe `/app/shop/comenzi`).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 20 fișiere / 188 teste trecute).

Cum testez:
- **Telefon (390 px, `http://192.168.88.126:3000/app/shop`) & Desktop (1440 px, `http://localhost:3000/app/shop`):**
  1. Verifică fiecare dintre cele 14 carduri din Shop: iconița corespunde produsului (`Droplet`, `CupSoda`, `Coffee`, `Citrus`, `Popcorn`, `IceCreamCone`, `Pizza`, `BadgePercent`, `BatteryCharging`, `Ribbon`, `Cap`, `Shirt`, `MicVocal`, `Sofa`), iar numele și descrierile sunt cele scurte fără punct la final.
  2. La nivelul 0, produsele cu `minLevel` 5 și 10 („Loc în față la Central Stage” și „O oră în Legend Lounge”) arată lacătul `Lock` și textul „De la nivelul …”.
  3. Deschide `/app/shop/comenzi` (sau `/app/pass`) cu o comandă veche în `localStorage` și verifică faptul că apare în continuare.

Întrebări / probleme:
- Nu am browser automat în această sesiune; verificarea vizuală a iconițelor pe telefon (390 px) și desktop (1440 px) trebuie făcută manual de Sebi.

REVIEW: OK (Claude, 2026-12-13). Nume, descrieri și iconițe exact ca în tabel, id-uri/prețuri neschimbate, doar cele 2 fișiere permise. Lint 0, typecheck 0, 188/188 teste, /app/shop 200.
