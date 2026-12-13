# T-025: Pagina de start leagă tot, fără link-uri moarte

STATUS: GATA

## Fișiere
- `src/components/nav.ts` (modificat)
- `src/app/page.tsx` (modificat)
- `src/components/home/HomeScreen.tsx` (creat)
- `.ai/reports/T-025-home-dashboard.md` (creat)

## Ce am făcut
- Actualizat [nav.ts](file:///c:/Hackathon/hackstage-ctc/src/components/nav.ts) în `MORE_NAV`: eliminate destinațiile „Squad-uri” (`/squads`) și „Clasament” (`/leaderboard`) împreună cu importurile nefolosite `ListOrdered` și `Users`, rămânând „Treasure hunt” (`/hunts`) și „Comenzile mele” (`/shop/orders`).
- Transformatt [page.tsx](file:///c:/Hackathon/hackstage-ctc/src/app/page.tsx) într-o componentă de server cu `metadata.title = "Fan Pass · NIBIRU"` care randează `<HomeScreen />`.
- Creat [HomeScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/home/HomeScreen.tsx) (`"use client"`, container `mx-auto w-full max-w-[480px] px-4 py-6 md:max-w-[720px]`):
  - sus, poza `hero` (`<picture>` cu `aspect-[16/9] w-full rounded-xl object-cover`) și `h1` „Fan Pass” jos-stânga (`text-white`);
  - dedesubt, `<LevelCard xp={xp} coins={coins} level={level} next={next} />` împachetat în `<Link href="/pass" aria-label="Vezi pass-ul">`;
  - secțiunea „Acum” (`text-h3`) cu rânduri `Link` de cel puțin `min-h-14` (56 px), iconiță stânga (`size-5`), două linii de text și `ChevronRight` în dreapta, în ordinea exactă:
    1. **Misiune** (`Target` → `/missions`): prima misiune din `MISSIONS` care nu e făcută și nu e blocată de vârstă (`{nume loc} · +{coins} Beach, Coins!`), sau `Misiuni` / `Le-ai făcut pe toate`;
    2. **Treasure hunt** (`Compass` → `/hunts`): `Comoara planetelor` cu starea (`4 pași · 200 Beach, Coins!`, `Indiciul {hunt.step + 1} din 4`, sau `Găsită`);
    3. **Trofee** (`Award` → `/pass`): `Trofee {scannedCount} din 8` și `Următorul: {festival}` sau `Le ai pe toate`;
    4. **Comenzi** (`Receipt` → `/shop/orders`, doar dacă există comenzi `ready`): `{k} comandă/comenzi de ridicat` și numele primei;
    5. **Shop** (`ShoppingBag` → `/shop`): `Shop` și `Ai {num(coins)} Beach, Coins!`;
    6. **Prieteni** (`Users` → `/map`): `Prietenii pe hartă` și `Găsește-i și stabilește un punct de întâlnire`.

## Criterii de acceptare
- [ ] `/` (200) arată poza, `LevelCard` cu „Nivel 0 · Fan” și „0 Beach, Coins!” (pe un `localStorage` gol), apoi rândurile Misiune, Treasure hunt, Trofee, Shop și Prieteni. Rândul Comenzi lipsește când nu ai comenzi de ridicat (neverificat vizual în browser).
- [ ] Fiecare rând și `LevelCard` duc unde scrie (neverificat interactiv în browser).
- [ ] După o misiune făcută, rândul Misiune arată următoarea; după un bilet scanat, Trofee arată „1 din 8” și următorul festival; după o cumpărătură, apare rândul Comenzi (neverificat interactiv în browser).
- [ ] Meniul de profil și footer-ul nu mai au „Squad-uri” și „Clasament”; niciun link din header sau footer nu duce la 404 (neverificat vizual în browser; `MORE_NAV` actualizat în `nav.ts`).
- [ ] Pe 390 px totul încape, iar rândurile au cel puțin 56 px (`min-h-14`; neverificat vizual pe 390 px).
- [x] `npm run lint` și `npx tsc --noEmit` trec fără erori (verificat după ultima editare; `HEX=0`).

## Cum testez
1. Deschide `http://localhost:3000/` pe viewport 390×844 cu `localStorage` gol → verifică hero-ul 16:9 cu „Fan Pass”, `LevelCard` („Nivel 0 · Fan”, „0 Beach, Coins!”) și cele 5 rânduri (fără „Comenzi”).
2. Verifică meniul de profil și footer-ul că nu mai conțin „Squad-uri” sau „Clasament”.
3. Completează o misiune în `/missions`, scanează un bilet în `/pass`, cumpără un produs în `/shop`, apoi revino la `/` pentru a verifica actualizarea rândurilor și apariția rândului „Comenzi”.

REVIEW: OK. Lint 0, tsc 0, / 200: poza cu „Fan Pass”, LevelCard („Nivel 0”, „0 Beach, Coins!”), „Acum” cu Misiune, Comoara planetelor, „Trofee 0 din 8 · Următorul: BEACH, PLEASE! 2027”, Shop, Prietenii pe hartă; rândul Comenzi lipsește fără comenzi. „Squad-uri” și „Clasament” au dispărut din header și footer. Nit: „4 pași · 200” și „din 4” sunt scrise de mână (ar putea veni din `HUNT`); pluralul „comenzi” nu are „de” peste 19 (irelevant în demo).
