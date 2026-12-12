# T-026: Sponsorii în centrul misiunilor și al treasure hunt-ului

STATUS: GATA

## Fișiere
- `src/data/missions.ts` (modificat)
- `src/data/hunt.ts` (modificat)
- `src/components/pass/pass-store.ts` (modificat)
- `src/components/missions/SponsorBadge.tsx` (creat)
- `src/components/missions/MissionList.tsx` (modificat)
- `src/components/missions/MissionDetail.tsx` (modificat)
- `src/components/missions/MissionPin.tsx` (modificat)
- `src/components/missions/HuntPanel.tsx` (modificat)
- `src/components/missions/RewardDialog.tsx` (modificat)
- `src/components/missions/MissionsScreen.tsx` (modificat)
- `src/components/shop/OrdersScreen.tsx` (modificat)
- `src/components/shop/OrderQrDialog.tsx` (modificat)
- `.ai/reports/T-026-sponsors-first.md` (creat)

## Ce am făcut
- Actualizat [missions.ts](file:///c:/Hackathon/hackstage-ctc/src/data/missions.ts):
  - extins `Sponsor` cu `fgClass`, `tagline`, `standPlaceId` și definit cei 6 sponsori fictivi în ordinea cerută (`orbit`, `nova`, `lunar`, `comet`, `solaris`, `nibiru`) + `missionsOf(sponsorId)`;
  - verificat contrastul pe token-urile din [globals.css](file:///c:/Hackathon/hackstage-ctc/src/app/globals.css): `--danger` (`#e40014`) păstrează `text-white` (4,87:1), `--brand-gold` (`#ddbb63`), `--success` (`#74ca3b`) și `--primary` (`#ffa0d1`) păstrează `text-black` / `text-primary-foreground`, iar pentru `--brand-blue` (`#bce7ff`, albastru deschis) și `--brand-purple` (`#c1a5fc`, mov deschis) am setat `fgClass: "text-black"` în loc de `text-white` ca monograma și benzile să rămână lizibile (~15,8:1 și ~10:1);
  - adăugat `voucher: string | null` pe `Mission` (`orbit-refill`, `lunar-test`, plus cele 4 misiuni noi `nova-topup`, `comet-taste`, `solaris-look`, `solaris-walk`, total 12 misiuni).
- Actualizat [hunt.ts](file:///c:/Hackathon/hackstage-ctc/src/data/hunt.ts): pasul 4 mutat la `sponsor-3` („Comoara e la cei care țin festivalul conectat.”) și adăugat `HUNT.voucher = "Husă de telefon Lunar Mobile"`.
- Extins [pass-store.ts](file:///c:/Hackathon/hackstage-ctc/src/components/pass/pass-store.ts):
  - `Order` primește `kind: "shop" | "voucher"` (implicit `"shop"` la citirea din storage pentru compatibilitate) și `sponsorId: string | null`;
  - `buyItem` setează `kind: "shop"` și `sponsorId: null`;
  - `completeMission` și `advanceHunt` (la final) creează voucherul ca o comandă `ready` (`price: 0`, cod `NB-XXXX`, pickup la standul sponsorului din `MAP_CATALOG`), în aceeași scriere cu marcarea progresului; `completeMission` întoarce `{ coins, voucher }` și `advanceHunt` întoarce `{ finished, coins, voucher }`. `resetPass()` golește și voucherele.
- Creat [SponsorBadge.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/SponsorBadge.tsx) (`sm` 24 px, `md` 32 px, `lg` 44 px, `rounded-md`, bold).
- Actualizat [MissionList.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionList.tsx) (grupare pe `SPONSORS` cu monogramă, tagline, „până la X Beach, Coins!”, buton „Vezi standul”, iconița `Gift` la misiunile cu voucher) și [MissionsScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionsScreen.tsx) (`onFocusStand` conectat la `focusOn`).
- Actualizat [MissionDetail.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionDetail.tsx), [MissionPin.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionPin.tsx) (`rounded-lg` + `fgClass`), [HuntPanel.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/HuntPanel.tsx) (banda sponsorului în toate stările + „Indiciu oferit de Lunar Mobile” + premiul cu voucher), [RewardDialog.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/RewardDialog.tsx) („Oferit de {sponsor}”, „Voucher nou: …”, buton „Vezi voucherul” spre `/shop/orders`), [OrdersScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/OrdersScreen.tsx) și [OrderQrDialog.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/OrderQrDialog.tsx) (badge `Gift` + „Voucher” și `SponsorBadge` `sm` pentru vouchere).

## Criterii de acceptare
- [ ] `/missions`: lista e grupată în ordinea Orbit Cola, Nova Bank, Lunar Mobile, Comet Snacks, Solaris Waves, NIBIRU, fiecare cu monogramă, tagline și „până la X Beach, Coins!”. Pe un `localStorage` gol scrie „12 disponibile · 0 făcute” (neverificat vizual în browser).
- [ ] „Vezi standul” mută harta pe standul sponsorului (neverificat interactiv în browser).
- [ ] Pinii sunt pătrate rotunjite în culoarea sponsorului, cu monograma lizibilă (`fgClass` verificat pe valorile din `globals.css`; neverificat vizual pe hartă).
- [ ] Detaliul misiunii are banda „Misiune oferită de {sponsor}”; „Refill cu pahar reutilizabil” arată și „Refill gratuit Orbit Cola · ridici de la Stand Orbit Cola” (neverificat vizual în browser).
- [ ] Făcând „Refill…”: dialogul arată „Oferit de Orbit Cola”, „+20 Beach, Coins!” și „Voucher nou: Refill gratuit Orbit Cola”; „Vezi voucherul” duce la `/shop/orders`, unde voucherul apare „De ridicat”, cu badge „Voucher” și QR (neverificat interactiv în browser).
- [ ] O misiune fără voucher dă doar Beach, Coins!, ca acum (neverificat interactiv în browser).
- [ ] `/hunts`: banda „Treasure hunt oferit de Lunar Mobile” e vizibilă în toate stările; pasul 4 e la Stand Lunar Mobile; la final apar 200 Beach, Coins! și voucherul „Husă de telefon Lunar Mobile” în Comenzile mele (neverificat interactiv în browser).
- [ ] Comenzile cumpărate din shop arată prețul ca înainte (neverificat vizual în browser).
- [ ] „Resetează” șterge și voucherele (neverificat interactiv în browser).
- [x] `npm run lint` și `npx tsc --noEmit` trec fără erori (verificat după ultima editare; `HEX=0`, fără librării noi).

## Cum testez
1. Deschide `http://localhost:3000/missions` cu `localStorage` gol → verifică contorul „12 disponibile · 0 făcute”, grupurile de sponsori și butonul „Vezi standul” (centrează harta pe stand).
2. Verifică pinii de pe hartă (`rounded-lg` + monograma lizibilă pe toate cele 6 culori) și detaliul misiunii „Refill cu pahar reutilizabil”.
3. Validează „Refill…” (QR simulat) → verifică dialogul cu „Oferit de Orbit Cola”, „Voucher nou: Refill gratuit Orbit Cola” și „Vezi voucherul” → `/shop/orders` (badge „Voucher”, badge Orbit Cola și QR „Arată codul la stand”).
4. Testează și `/hunts` cap-coadă până la pasul 4 (`Stand Lunar Mobile`) pentru premiul de `200 Beach, Coins!` + voucherul „Husă de telefon Lunar Mobile”, apoi resetarea din profil.

REVIEW: OK. Lint 0, tsc 0, /missions („12 disponibile · 0 făcute”), /hunts, /shop/orders, /, /map, /pass, /shop 200. Sponsorii (6, fictivi) cu monogramă, tagline și stand; lista grupată cu „până la … Beach, Coins!” și „Vezi standul” (focus pe stand); banda „Misiune oferită de …” și „Treasure hunt oferit de Lunar Mobile”; voucherul se scrie odată cu misiunea făcută (și la finalul hunt-ului), apare în Comenzile mele cu badge „Voucher” și QR; comenzile vechi primesc `kind: "shop"`. Abatere acceptată: Nova Bank și Lunar Mobile au text negru (albastrul și movul sunt deschise), contrast notat în raport. De confirmat vizual pinii și benzile.
