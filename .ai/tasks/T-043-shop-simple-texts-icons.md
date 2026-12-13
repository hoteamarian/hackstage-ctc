# T-043: Shop cu texte simple și o iconiță pentru fiecare produs
Prioritate: P1
Scop: în Shop, fiecare produs are o iconiță care arată ce e (sticlă, cafea, pizza, șapcă…) și o descriere scurtă, doar cu informația utilă (cantitate, variante, regulă). Fără completări de umplutură („rece”, „brodată”, „ediția 2026”).

Fișiere permise:
- `src/data/shop.ts`
- `src/components/shop/ShopItemCard.tsx`

Nu atinge: `pass-store.ts`, `BuyDialog.tsx`, `ShopScreen.tsx`, `src/data/quests.ts`, fișierele lui Marian.

## Specificație

### 1. Tipul `ShopItem` (`src/data/shop.ts`)
Câmp nou `icon: ShopIcon`, cu tipul (string, ca datele să nu importe React):
```ts
export type ShopIcon =
  | "water" | "soda" | "coffee" | "lemonade" | "chips" | "icecream" | "pizza"
  | "discount" | "powerbank" | "wristband" | "cap" | "tshirt" | "stage" | "lounge";
```
`id`, `category`, `price`, `pickup`, `minLevel` NU se schimbă (comenzile salvate depind de `id`).

### 2. Nume, descrieri, iconițe (exact așa)
| id | name | description | icon |
|---|---|---|---|
| apa | Apă plată | Sticlă de 0,5 l | water |
| orbit | Orbit Cola | Doză de 0,33 l | soda |
| cafea | Cafea Kafé Noapte | Espresso sau americano | coffee |
| limonada | Limonadă Lemon Lab | Pahar de 0,4 l | lemonade |
| chips | Chipsuri Comet | Pungă de 90 g | chips |
| inghetata | Înghețată Gelateria Polar | Două cupe la alegere | icecream |
| pizza | Felie de pizza Forno | Margherita sau salami | pizza |
| food20 | −20% în Food Corner | O comandă la orice stand | discount |
| powerbank | Powerbank Lunar Mobile | Îl returnezi la stand până la 05:00 | powerbank |
| bratara | Brățară NIBIRU 2026 | Mărime reglabilă | wristband |
| sapca | Șapcă Solaris Waves | Mărime unică | cap |
| tricou | Tricou NIBIRU 2026 | Mărimi S–XXL | tshirt |
| fata | Loc în față la Central Stage | Pentru un set la alegere | stage |
| lounge | O oră în Legend Lounge | Cu o băutură fără alcool inclusă | lounge |

Descrierile nu au punct la final.

### 3. Iconițele (`ShopItemCard.tsx`)
Înlocuiește `CATEGORY_ICON` cu `ITEM_ICON: Record<ShopIcon, LucideIcon>` (toate există în `lucide-react` din proiect):
- water → `Droplet`, soda → `CupSoda`, coffee → `Coffee`, lemonade → `Citrus`, chips → `Popcorn`, icecream → `IceCreamCone`, pizza → `Pizza`, discount → `BadgePercent`, powerbank → `BatteryCharging`, wristband → `Ribbon`, cap → `Cap`, tshirt → `Shirt`, stage → `MicVocal`, lounge → `Sofa`.
- `IconCircle` primește `locked ? Lock : ITEM_ICON[item.icon]`. Restul cardului rămâne la fel.
- Scoate importurile nefolosite (`Sparkles`, `TicketPercent`, `ShopCategory` dacă nu mai e folosit).

## Criterii de acceptare
- [ ] Fiecare produs din Shop are iconița din tabel, iar produsele blocate au în continuare lacătul.
- [ ] Numele și descrierile sunt exact cele din tabel. Niciun „rece”, „brodată”, „ediția”.
- [ ] O comandă făcută înainte (salvată în localStorage) încă apare în Pass (id-urile nu s-au schimbat).
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.

Date de test: nimic nou.
