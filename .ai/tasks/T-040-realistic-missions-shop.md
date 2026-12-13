# T-040: Misiuni și shop realiste, cu sponsori de mâncare și băuturi
Prioritate: P0
Scop: misiunile și shop-ul arată ca activările reale de la un festival: mostre, refill, roata norocului, cafea după miezul nopții, înghețată, pizza după concert, reciclare. Fiecare cu loc, oră și recompensă credibile. Apar sponsori noi de mâncare și băuturi, iar prețurile din shop sunt pe o economie coerentă.

Fișiere permise:
- `src/data/missions.ts` (`SPONSORS`, `MISSIONS`; `QUIZ`, `STAFF_CODE`, `GPS_RADIUS_M` și funcțiile rămân)
- `src/data/shop.ts` (`ShopCategory`, `SHOP_CATEGORIES`, `SHOP_ITEMS`; `shopPrice` rămâne)
- `src/components/shop/ShopItemCard.tsx` (doar iconița pentru categoria nouă „Mâncare”)
- `src/data/pass.ts` (doar etichetele `r3` și `r9`, ca mai jos)

Nu atinge: numele sponsorilor existenți (apar și în `zones.ts`, în `map-catalog.ts` și în panoul lui Marian), `src/data/quests.ts`, `src/data/hunt.ts`, componentele misiunilor, harta, store-urile.

## Deciziile
- **Economia:** 10 Beach, Coins! ≈ 1 leu.
  - Misiunile dau 30–100.
  - Quest-urile live ale motorului dau 100–200.
  - O apă costă 100, o limonadă 220, o felie de pizza 250.
- **Fără alcool** în misiuni și în shop (DECISIONS, 13 dec). Misiunea „Toast la Berărie” pleacă. Singura misiune 18+ e contul bancar, ca toggle-ul de vârstă să aibă rost.
- **Sponsorii existenți rămân** (Orbit Cola, Nova Bank, Lunar Mobile, Comet Snacks, Solaris Waves, NIBIRU).
- **Sponsori noi de mâncare și băuturi**, toți fictivi. Standurile lor sunt în locuri care există deja pe hartă, cum se întâmplă la festivaluri: brandurile vând prin barurile și standurile de mâncare existente.
- **Textele:** scurte, la persoana a doua, cu ce faci concret și unde; fără adjective de reclamă. Respectă `docs/AUDIT-TEXT.md`.

## 1. `SPONSORS`: se adaugă patru, după `solaris` și înaintea lui `nibiru`
| id | name | short | colorClass | fgClass | tagline | standPlaceId |
|---|---|---|---|---|---|---|
| `lemon` | `Lemon Lab` | `LL` | `bg-brand-gold` | `text-black` | `Limonadele de la Bar Promenadă` | `bar-3` |
| `kafe` | `Kafé Noapte` | `KN` | `bg-foreground` | `text-background` | `Cafeaua de după miezul nopții` | `bar-2` |
| `polar` | `Gelateria Polar` | `GP` | `bg-brand-blue` | `text-black` | `Înghețata din Parcul de distracții` | `parc-distractii` |
| `forno` | `Pizza Forno` | `PF` | `bg-danger` | `text-white` | `Pizza din Food Corner` | `food-corner` |

Taglines noi pentru cei existenți: Orbit Cola `Răcoritoarele de la stand și de la baruri`, Nova Bank `Plățile cu brățara`, Lunar Mobile `Rețeaua și încărcarea telefonului`, Comet Snacks `Chipsurile din Food Corner`, Solaris Waves `Hainele de vară de pe Fashion Street`.

## 2. `MISSIONS`: lista se înlocuiește complet, exact așa (17 misiuni)
Toate au `adultOnly: false`, în afară de `nova-cont`.

| id | sponsorId | title | placeId | validation | coins | window | voucher | description |
|---|---|---|---|---|---|---|---|---|
| `orbit-refill` | orbit | Refill la paharul reutilizabil | `sponsor-1` | qr | 40 | toată ziua | Un refill Orbit Cola gratuit | Vii cu paharul reutilizabil la standul Orbit Cola. După refill, scanezi QR-ul de pe tejghea. |
| `orbit-dance` | orbit | Dance-off Orbit Cola | `central-stage` | staff | 80 | 22:00–23:00 | null | Intri în dance-off-ul din fața scenei, între seturi. Prezentatorul dă codul fiecărui participant. |
| `nova-roata` | nova | Roata norocului Nova Bank | `sponsor-2` | staff | 50 | toată ziua | null | Învârți roata la standul Nova Bank. Orice ai câștiga, staff-ul îți dă codul. |
| `nova-cont` | nova | Cont Nova deschis la stand | `sponsor-2` | staff | 100 | toată ziua | 20 lei pe brățară | Doar 18+, cu buletinul. Contul se deschide la stand, în aplicația Nova, în 5 minute. |
| `nova-topup` | nova | Top-up fără comision | `top-up` | staff | 30 | toată ziua | null | Încarci brățara cu cel puțin 50 lei la Top-up. Casierul îți dă codul. |
| `lunar-incarcare` | lunar | Telefonul la încărcat | `sponsor-3` | gps | 30 | toată ziua | Powerbank împrumutat o oră | Lași telefonul la încărcat sau iei un powerbank. Check-in când ajungi la stand. |
| `lunar-roata` | lunar | Poză din roata panoramică | `roata` | gps | 50 | toată ziua | null | Urci în roată și faci o poză de sus. Check-in când ajungi la roată. |
| `comet-mostra` | comet | Mostră de chipsuri Comet | `food-corner` | qr | 30 | 12:00–02:00 | O pungă de chipsuri Comet | Iei o mostră de la standul Comet din Food Corner și scanezi QR-ul de pe tavă. |
| `forno-felie` | forno | Felie de pizza după concert | `food-corner` | staff | 50 | 23:00–02:00 | null | Cumperi o felie de la Pizza Forno, în Food Corner. Arăți bonul și primești codul. |
| `lemon-limonada` | lemon | Limonadă de la Lemon Lab | `bar-3` | qr | 40 | toată ziua | −50% la a doua limonadă | Comanzi o limonadă la Bar Promenadă și scanezi QR-ul de pe pahar. |
| `kafe-cafea` | kafe | Cafea după miezul nopții | `bar-2` | staff | 40 | 00:00–05:00 | null | După 00:00, cafeaua de la Bar Central e de la Kafé Noapte. Barmanul îți dă codul. |
| `polar-inghetata` | polar | Înghețată în parc | `parc-distractii` | qr | 40 | 12:00–00:00 | null | Iei o cupă de la căsuța Gelateria Polar din parc și scanezi QR-ul de pe tejghea. |
| `solaris-proba` | solaris | Probează o piesă Solaris Waves | `promenada` | staff | 50 | 14:00–23:00 | −15% la merch Solaris Waves | Probezi orice piesă din colecția de vară. Staff-ul de la cabină îți dă codul. |
| `nibiru-muzeu` | nibiru | Tur ghidat la Muzeul Planetelor | `muzeul-planetelor` | gps | 40 | 21:00–01:00 | null | Turul pornește la fiecare oră fixă. Check-in la intrarea în muzeu. |
| `nibiru-hype` | nibiru | Tobogane la Hype Play | `hype-play` | gps | 30 | 10:00–20:00 | null | Cobori pe un tobogan la Hype Play. Check-in când ajungi. |
| `nibiru-reciclare` | nibiru | 5 pahare la reciclare | `bar-4` | staff | 60 | toată ziua | null | Aduci 5 pahare goale la punctul de colectare de lângă Bar Intrare. Voluntarii îți dau codul. |
| `nibiru-checkin` | nibiru | Prima intrare în festival | `intrare-nord` | gps | 30 | toată ziua | null | Check-in la intrarea nord, prima dată când ajungi în seara asta. |

`voucher: null` se scrie ca `null`. „toată ziua” se scrie exact așa.

## 3. Shop
- `ShopCategory` = `"Băuturi" | "Mâncare" | "Reduceri" | "Merch" | "Experiențe"`; `SHOP_CATEGORIES` în această ordine.
- `ShopItemCard.tsx`: categoria `"Mâncare"` primește iconița `Pizza` din `lucide-react`.
- `SHOP_ITEMS` se înlocuiește complet, exact așa:

| id | name | category | price | pickup | minLevel | description |
|---|---|---|---|---|---|---|
| `apa` | Apă plată 0,5 l | Băuturi | 100 | Bar Intrare | null | Sticlă de 0,5 l, rece. |
| `orbit` | Orbit Cola 0,33 l | Băuturi | 120 | Stand Orbit Cola | null | La doză, rece. |
| `cafea` | Cafea Kafé Noapte | Băuturi | 150 | Bar Central | null | Espresso sau americano. |
| `limonada` | Limonadă Lemon Lab 0,4 l | Băuturi | 220 | Bar Promenadă | null | Cu lămâie și mentă, în pahar reutilizabil. |
| `chips` | Chipsuri Comet 90 g | Mâncare | 100 | Food Corner | null | Cu sare de mare sau cu paprika. |
| `inghetata` | Înghețată Gelateria Polar, 2 cupe | Mâncare | 180 | Parcul de distracții | null | Două arome, la pahar sau la cornet. |
| `pizza` | Felie de pizza Pizza Forno | Mâncare | 250 | Food Corner | null | Margherita sau salami. |
| `food20` | −20% la o comandă în Food Corner | Reduceri | 150 | Food Corner | null | O singură dată, la orice stand din Food Corner. |
| `powerbank` | Powerbank Lunar Mobile pentru o noapte | Reduceri | 300 | Stand Lunar Mobile | null | Îl returnezi la stand până la 05:00. |
| `bratara` | Brățară textilă NIBIRU 2026 | Merch | 350 | Help desk | null | Ediția 2026, mărime reglabilă. |
| `sapca` | Șapcă Solaris Waves | Merch | 800 | Promenada și Fashion Street | null | Brodată, mărime unică. |
| `tricou` | Tricou NIBIRU 2026 | Merch | 1200 | Help desk | null | Bumbac, mărimile S–XXL. |
| `fata` | Loc în față la Central Stage | Experiențe | 1000 | NIBIRU Central Stage, intrarea laterală | 5 | Acces în zona din fața scenei, pentru un set. |
| `lounge` | O oră în Legend Lounge | Experiențe | 1500 | Help desk | 10 | Zona cu scaune și prize de lângă Arena, cu o băutură fără alcool. |

## 4. `pass.ts`
- `r3`: label `Fără coadă la Bar Intrare` („Barul Solar” nu există pe hartă).
- `r9`: label `Tricou NIBIRU 2026`.

## Criterii de acceptare
- [ ] `/app/misiuni`:
  - 17 misiuni, grupate pe 10 sponsori, cu textele exact ca în tabel;
  - pinii stau la locurile din tabel, iar „Vezi standul” duce la standul sponsorului (Lemon Lab la Bar Promenadă, Kafé Noapte la Bar Central etc.);
  - toggle-ul 18+ blochează doar „Cont Nova deschis la stand”;
  - nimic despre alcool.
- [ ] Misiunile de la baruri și din Food Corner primesc `×2 acum` sau `Plin acum` după aglomerație (T-038 merge și pe ele, fără alt cod).
- [ ] `/app/shop`: 5 categorii, 14 articole, prețurile și locurile de ridicare exact ca în tabel. „Mâncare” are iconița de pizza. −15% la nivelul 10 merge ca înainte.
- [ ] Comenzile vechi din localStorage se afișează în continuare: au numele și locul salvate în ele.
- [ ] `pnpm lint` și `pnpm typecheck` trec. `pnpm test` trece, în afara testelor care pică din cauza lui T-039, dacă e încă deschis. Notează-le în raport.

Date de test: tabelele de mai sus.
