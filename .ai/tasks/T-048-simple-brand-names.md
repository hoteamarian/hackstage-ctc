# T-048: Mărci fictive simple, în stilul GTA
Prioritate: P1
Scop: sponsorii și produsele au nume scurte, credibile și cu puțin umor (ca Sprunk în GTA), în loc de nume kitsch („Kafé Noapte”, „Gelateria Polar”). Numele nu imită nicio marcă reală.

Fișiere permise:
- `src/data/missions.ts`, `src/data/shop.ts`, `src/data/quests.ts`, `src/data/hunt.ts`, `src/data/pass.ts`
- `src/data/zones.ts`: DOAR numele de pe liniile `sponsor-1`, `sponsor-2`, `sponsor-3` (cu acordul lui Sebi; Marian trebuie anunțat)
- `src/data/map-catalog.ts`: DOAR numele de pe liniile `sponsor-1`, `sponsor-2`, `sponsor-3`
- `test/live-missions.test.ts` (doar titlul de test „Pauză la Orbit Cola”)

Nu atinge: id-urile (`orbit`, `nova`, `lunar`, `comet`, `solaris`, `lemon`, `kafe`, `polar`, `forno`, `nova-topup`, `lunar-incarcare` etc.), prețurile, monedele, logica. `docs/` rămân cum sunt.

## Tabelul de nume
| id sponsor | vechi | nou `name` | nou `short` | nou `tagline` |
|---|---|---|---|---|
| orbit | Orbit Cola | Bulbuc Cola | BC | Răcoritoarele de la stand și de la baruri |
| nova | Nova Bank | BaniPay | BP | Plățile cu brățara |
| lunar | Lunar Mobile | Semnal Mobil | SM | Rețeaua și încărcarea telefonului |
| comet | Comet Snacks | Crănț | CR | Chipsurile din Food Corner |
| solaris | Solaris Waves | Nisip | NS | Hainele de vară de pe Fashion Street |
| lemon | Lemon Lab | Lămâița | LA | Limonada de la Bar Promenadă |
| kafe | Kafé Noapte | Bufnița | BF | Cafeaua de după miezul nopții |
| polar | Gelateria Polar | Brrr | BR | Înghețata din Parcul de distracții |
| forno | Pizza Forno | La Colț | LC | Pizza din Food Corner |
| nibiru | NIBIRU | (neschimbat) | N | Organizatorul |

## Înlocuiri în texte (toate aparițiile din fișierele permise)
- `Orbit Cola` → `Bulbuc Cola`; „Orbit Cola Zero” → `Bulbuc Zero`; „Al doilea Orbit Cola gratuit” → `A doua Bulbuc Cola gratuită`; „doză Orbit Cola” → `doză Bulbuc Cola`; „Stand Orbit Cola” → `Stand Bulbuc Cola`.
- `Nova Bank` → `BaniPay`; „aplicația Nova” → `aplicația BaniPay`; „Cont Nova deschis la stand” → `Cont BaniPay deschis la stand`.
- `Lunar Mobile` → `Semnal Mobil` (inclusiv „Stand Lunar Mobile”, „Husă de telefon Lunar Mobile”, „Telefon descărcat? Lunar Mobile” → `Telefon descărcat? Semnal Mobil`).
- `Comet` → `Crănț` („Mostră de chipsuri Crănț”, „O pungă de chipsuri Crănț”, „standul Crănț”, „Chipsuri Crănț”).
- `Solaris Waves` → `Nisip` („Probează o piesă Nisip”, „−15% la merch Nisip”, „Șapcă Nisip”).
- `Lemon Lab` → `Lămâița` („Limonadă de la Lămâița”, „Limonadă Lămâița”).
- `Kafé Noapte` → `Bufnița` („cafeaua de la Bar Central e de la Bufnița”, „Cafea Bufnița”).
- `Gelateria Polar` → `Brrr` („căsuța Brrr din parc”, „Înghețată Brrr”).
- `Pizza Forno` / `Forno` → `La Colț` („o felie de la La Colț” → `o felie de la pizzeria La Colț`; „Felie de pizza Forno” → `Felie de pizza La Colț`).
- Comentariul din `quests.ts` (linia 10) → `(Bulbuc Cola, BaniPay, Semnal Mobil)`.
- `zones.ts` și `map-catalog.ts`: `Stand Orbit Cola` → `Stand Bulbuc Cola`, `Stand Nova Bank` → `Stand BaniPay`, `Stand Lunar Mobile` → `Stand Semnal Mobil`; în `zones.ts` și al doilea argument din `tills(...)` (`"Orbit Cola"` → `"Bulbuc Cola"`, `"Nova Bank"` → `"BaniPay"`, `"Lunar Mobile"` → `"Semnal Mobil"`).

Verificare la final: `git grep -n "Orbit\|Nova Bank\|aplicația Nova\|Lunar\|Comet\|Solaris\|Lemon Lab\|Kafé\|Polar\|Forno" -- src test` nu mai găsește nimic (în afară de id-uri între ghilimele de tip `"orbit"`, `"nova-topup"`, `"lunar-incarcare"`).

## Criterii de acceptare
- [ ] În Misiuni, Shop, Pass, Treasure hunt și pe hartă apar doar numele noi; insignele de pe hartă arată BC, BP, SM, CR, NS, LA, BF, BR, LC.
- [ ] În Organizator, standurile apar ca „Stand Bulbuc Cola”, „Stand BaniPay”, „Stand Semnal Mobil”.
- [ ] Comenzile și misiunile deja salvate rămân valabile (id-urile neschimbate).
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
