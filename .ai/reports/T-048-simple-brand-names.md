# T-048: Mărci fictive simple, în stilul GTA
STATUS: GATA

Fișiere:
- `src/data/missions.ts` (`SPONSORS` — `name`, `short`, `tagline` actualizate la Bulbuc Cola/BC, BaniPay/BP, Semnal Mobil/SM, Crănț/CR, Nisip/NS, Lămâița/LA, Bufnița/BF, Brrr/BR, La Colț/LC; plus textele/titlurile/voucherele din `MISSIONS`, păstrând toate id-urile neschimbate)
- `src/data/shop.ts` (numele și punctele de ridicare `Stand Bulbuc Cola` / `Stand Semnal Mobil` pentru articolele de sponsori; id-uri, prețuri și iconițe neschimbate)
- `src/data/quests.ts` (comentariul de la linia 10, plus `promenada-tur`, `nova-topup`, `lunar-incarcare`, `orbit-oferta`)
- `src/data/hunt.ts` (`voucher: "Husă de telefon Semnal Mobil"`)
- `src/data/pass.ts` (`r7.label: "Șapcă Nisip"`)
- `src/data/zones.ts` (doar liniile `sponsor-1`, `sponsor-2`, `sponsor-3`: `Stand Bulbuc Cola` / `Bulbuc Cola`, `Stand BaniPay` / `BaniPay`, `Stand Semnal Mobil` / `Semnal Mobil` — de anunțat Marian)
- `src/data/map-catalog.ts` (doar liniile `sponsor-1`, `sponsor-2`, `sponsor-3`: `Stand Bulbuc Cola`, `Stand BaniPay`, `Stand Semnal Mobil`)
- `test/live-missions.test.ts` (doar titlul de test `"Pauză la Bulbuc Cola"`)

Ce am făcut:
1. Am scanat `src` și `test` (inclusiv fișierele untracked) și am înlocuit toate numele, prescurtările, tagline-urile și mențiunile vechilor sponsori exact după tabelul din specificație, fără să modific id-uri, prețuri, recompense sau logică.
2. În `src/data/zones.ts` și `src/data/map-catalog.ts` am modificat strict liniile `sponsor-1`, `sponsor-2`, `sponsor-3` (inclusiv al doilea argument din `tills(...)` în `zones.ts`).
3. Am verificat prin `git grep --untracked` că nu mai există nicio apariție veche în `src` și `test`, apoi am rulat `pnpm lint`, `pnpm typecheck` și `pnpm test`.

Criterii de acceptare:
- [ ] În Misiuni, Shop, Pass, Treasure hunt și pe hartă apar doar numele noi; insignele de pe hartă arată BC, BP, SM, CR, NS, LA, BF, BR, LC (`SPONSORS` și toate textele din `src/data/*` actualizate; de confirmat vizual în browser).
- [ ] În Organizator, standurile apar ca „Stand Bulbuc Cola”, „Stand BaniPay”, „Stand Semnal Mobil” (`zones.ts` și `map-catalog.ts` actualizate pe `sponsor-1..3`; de confirmat vizual în Organizator și de anunțat Marian).
- [x] Comenzile și misiunile deja salvate rămân valabile (niciun `id` sau `sponsorId` nu a fost modificat).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`git grep --untracked` 0 potriviri, `eslint` 0, `tsc --noEmit` 0, `vitest run` 22 fișiere / 193 teste trecute).

Cum testez:
- **Telefon (390 px) & Desktop (1440 px):**
  1. Verifică `/app/misiuni` (insignele BC, BP, SM, CR, NS, LA, BF, BR, LC, numele și descrierile), `/app/shop`, `/app/pass` (nivel 7 „Șapcă Nisip”) și `/app/comoara` (voucher „Husă de telefon Semnal Mobil”).
  2. Verifică în hartă/Organizator etichetele „Stand Bulbuc Cola”, „Stand BaniPay” și „Stand Semnal Mobil”.

Întrebări / probleme:
- `src/data/zones.ts` a fost actualizat pe cele 3 linii de sponsori conform permisiunii din task; Marian trebuie anunțat.

REVIEW: OK (Claude, 2026-12-13). Nume, prescurtări și taglines exact ca în tabel; git grep nu mai găsește nume vechi în src/test (doar id-uri); zones.ts și map-catalog.ts schimbate doar pe cele 3 linii de sponsori; id-urile neschimbate. Lint 0, typecheck 0, 193/193, /app/misiuni, /app/shop, /app/comoara, /, /rezultate 200. Marian de anunțat pentru zones.ts.
