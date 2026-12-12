# T-026: Sponsorii în centrul misiunilor și al treasure hunt-ului
Prioritate: P0
Scop: în Misiuni și Treasure hunt, fanul vede clar cine oferă fiecare misiune. Misiunile sunt grupate pe sponsori, fiecare cu standul lui pe hartă. Pe lângă Beach, Coins!, unele misiuni și hunt-ul dau un voucher de la sponsor, care se ridică cu QR de la standul lui: sponsorul primește vizite reale la stand. Toți sponsorii sunt fictivi.

Fișiere permise:
- `src/data/missions.ts` (modificare)
- `src/data/hunt.ts` (modificare: pasul 4)
- `src/components/pass/pass-store.ts` (modificare: vouchere)
- `src/components/missions/SponsorBadge.tsx` (creare)
- `src/components/missions/MissionList.tsx`, `MissionDetail.tsx`, `MissionPin.tsx`, `HuntPanel.tsx`, `RewardDialog.tsx`, `MissionsScreen.tsx` (modificare)
- `src/components/shop/OrdersScreen.tsx`, `src/components/shop/OrderQrDialog.tsx` (modificare: afișarea voucherelor)

Nu atinge: `src/components/map/**` (doar import), `src/components/home/**` (la el lucrează T-025), `src/components/nav.ts`, `package.json`. Fără librării noi, fără logo-uri sau mărci reale.

Specificație:

1. `src/data/missions.ts`:
   - `Sponsor` primește `fgClass: string` (culoarea textului peste `colorClass`), `tagline: string` și `standPlaceId: string | null`. Sponsorii, în ordinea asta (NIBIRU ultimul):

     | id | name | short | colorClass | fgClass | standPlaceId | tagline |
     |---|---|---|---|---|---|---|
     | `orbit` | Orbit Cola | OC | `bg-danger` | `text-white` | `sponsor-1` | Răcoritoarea oficială a festivalului |
     | `nova` | Nova Bank | NB | `bg-brand-blue` | `text-white` | `sponsor-2` | Plățile cu brățara |
     | `lunar` | Lunar Mobile | LM | `bg-brand-purple` | `text-white` | `sponsor-3` | Rețeaua festivalului |
     | `comet` | Comet Snacks | CS | `bg-brand-gold` | `text-black` | `food-corner` | Gustările de la Food Corner |
     | `solaris` | Solaris Waves | SW | `bg-success` | `text-black` | `promenada` | Merch-ul de vară NIBIRU |
     | `nibiru` | NIBIRU | N | `bg-primary` | `text-primary-foreground` | null | Organizatorul |

     Verifică în `src/app/globals.css` că fiecare `fgClass` e lizibil pe culoarea lui; dacă nu, alege `text-white` sau `text-black` și notează în raport.
   - `Mission` primește `voucher: string | null`.
   - Misiunile existente rămân. Primesc vouchere: `orbit-refill` „Refill gratuit Orbit Cola”, `lunar-test` „O încărcare de telefon gratuită”, restul `null`.
   - Misiuni noi, după cele existente:

     | id | sponsor | title | placeId | validation | coins | window | voucher | description |
     |---|---|---|---|---|---|---|---|---|
     | `nova-topup` | nova | Încarcă brățara | `top-up` | staff | 20 | toată ziua | 5 lei bonus pe brățară | Încarcă brățara la Top-up. Casierul îți dă codul. |
     | `comet-taste` | comet | Gustă noul snack Comet | `food-corner` | qr | 20 | 12:00–22:00 | O pungă Comet Snacks | Ia o mostră de la standul Comet și scanează QR-ul de pe tavă. |
     | `solaris-look` | solaris | Look de festival | `promenada` | staff | 25 | 14:00–22:00 | −15% la merch Solaris Waves | Probează o piesă Solaris Waves la stand. Staff-ul îți dă codul. |
     | `solaris-walk` | solaris | Plimbare pe Fashion Street | `promenada` | gps | 15 | toată ziua | null | Treci pe Fashion Street. Check-in când ajungi acolo. |

   - `adultOnly: false` la toate cele noi.
   - `export function missionsOf(sponsorId: string): Mission[]`.

2. `src/data/hunt.ts`: pasul 4 devine „Comoara e la cei care țin festivalul conectat.” · `sponsor-3` · qr · 90 m · offset (40, −35). `HUNT` primește `voucher: "Husă de telefon Lunar Mobile"`.

3. `pass-store.ts`:
   - `Order` primește `kind: "shop" | "voucher"` (la citire, lipsa înseamnă `"shop"`) și `sponsorId: string | null`.
   - `completeMission`: dacă misiunea are `voucher`, adaugă o comandă `{ kind: "voucher", price: 0, name: voucher, pickup: numele locului standului sponsorului (sau al misiunii, dacă sponsorul n-are stand), sponsorId, status: "ready" }`, cu cod „NB-XXXX” ca la shop, în aceeași scriere cu `"done"`.
   - `advanceHunt`, la final: la fel, voucherul `HUNT.voucher` de la standul Lunar Mobile.
   - `buyItem` pune `kind: "shop"`, `sponsorId: null`.
   - `completeMission` întoarce `{ coins: number; voucher: string | null }` în loc de `number` (actualizează apelurile).

4. `SponsorBadge.tsx` (`{ sponsor; size?: "sm" | "md" | "lg" }`): pătrat rotunjit (`rounded-md`), cu `colorClass` și `fgClass` și `short` centrat, bold. Dimensiuni: sm 24 px (`text-[10px]`), md 32 px (`text-xs`), lg 44 px (`text-sm`). E monograma sponsorului peste tot.

5. `MissionList.tsx`, grupată pe sponsori, în ordinea `SPONSORS`:
   - antet de grup: `SponsorBadge` md, numele (`font-semibold`), tagline-ul (`text-xs text-muted-foreground`) și, în dreapta, „până la {suma coins} Beach, Coins!”. Dacă sponsorul are stand, sub antet apare butonul text mic „Vezi standul”, care apelează `onFocusStand(standPlaceId)`;
   - sub antet, rândurile misiunilor lui (ca acum, fără bulina de sponsor), sortate: disponibile după distanță, blocate, făcute. Un rând cu voucher arată iconița `Gift` lângă recompensă;
   - sus rămâne „{n} disponibile · {m} făcute”, iar jos comutatorul de vârstă.

6. `MissionsScreen.tsx`: `onFocusStand(placeId)` → `focusOn(getLocation(placeId))` (din T-024).

7. `MissionDetail.tsx`: sus, deasupra titlului, o bandă a sponsorului (`rounded-lg` cu `colorClass`/`fgClass`, `p-3`): `SponsorBadge` lg cu `ring-2 ring-white/60`, „Misiune oferită de {name}” și tagline-ul. Chip-ul de sponsor de acum dispare (rămân chip-urile de validare și interval). La recompensă: „+{coins} Beach, Coins!” și, dacă există voucher, încă un rând cu `Gift`: „{voucher} · ridici de la {stand}”.

8. `MissionPin.tsx`: forma pătrat rotunjit (`rounded-lg`), ca monograma, cu `fgClass` în loc de `text-white`. Stările (făcută, 18+, selectată, halo) rămân.

9. `RewardDialog.tsx`: primește și `sponsor: Sponsor | null` și `voucher: string | null`. Sub titlu: `SponsorBadge` sm + „Oferit de {name}”. Dacă există voucher, un rând cu `Gift`: „Voucher nou: {voucher}” și, pe lângă „Super”, un buton secundar „Vezi voucherul”, care duce la `/shop/orders`.

10. `HuntPanel.tsx`: banda sponsorului (ca la punctul 7, cu „Treasure hunt oferit de Lunar Mobile”) apare sus, în toate stările, în locul chip-ului „Sponsorizat de”. În caseta indiciului, jos, mic: „Indiciu oferit de Lunar Mobile”. Textul de start devine: „Fiecare indiciu arată o zonă, nu locul exact. Premiu: 200 Beach, Coins! și {HUNT.voucher}.” La final, `RewardDialog` primește sponsorul și voucherul.

11. `OrdersScreen.tsx` și `OrderQrDialog.tsx`: pentru `kind: "voucher"`, în locul prețului apare „Voucher” (un badge cu `Gift`), iar dacă există `sponsorId`, în față apare `SponsorBadge` sm. Titlul dialogului rămâne „Arată codul la stand”.

Criterii de acceptare:
- [ ] `/missions`: lista e grupată în ordinea Orbit Cola, Nova Bank, Lunar Mobile, Comet Snacks, Solaris Waves, NIBIRU, fiecare cu monogramă, tagline și „până la X Beach, Coins!”. Pe un `localStorage` gol scrie „12 disponibile · 0 făcute”.
- [ ] „Vezi standul” mută harta pe standul sponsorului.
- [ ] Pinii sunt pătrate rotunjite în culoarea sponsorului, cu monograma lizibilă (Comet și Solaris cu text negru).
- [ ] Detaliul misiunii are banda „Misiune oferită de {sponsor}”; „Refill cu pahar reutilizabil” arată și „Refill gratuit Orbit Cola · ridici de la Stand Orbit Cola”.
- [ ] Făcând „Refill…”: dialogul arată „Oferit de Orbit Cola”, „+20 Beach, Coins!” și „Voucher nou: Refill gratuit Orbit Cola”; „Vezi voucherul” duce la `/shop/orders`, unde voucherul apare „De ridicat”, cu badge „Voucher” și QR.
- [ ] O misiune fără voucher dă doar Beach, Coins!, ca acum.
- [ ] `/hunts`: banda „Treasure hunt oferit de Lunar Mobile” e vizibilă în toate stările; pasul 4 e la Stand Lunar Mobile; la final apar 200 Beach, Coins! și voucherul „Husă de telefon Lunar Mobile” în Comenzile mele.
- [ ] Comenzile cumpărate din shop arată prețul ca înainte.
- [ ] „Resetează” șterge și voucherele.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Raport: `.ai/reports/T-026-sponsors-first.md`.
