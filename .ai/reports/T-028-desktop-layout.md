# T-028: Pe desktop, paginile folosesc tot ecranul

STATUS: GATA

## Fișiere
- `src/components/page-shell.tsx` (creat)
- `src/components/home/HomeScreen.tsx` (modificat)
- `src/components/pass/PassScreen.tsx` (modificat)
- `src/components/pass/TrophyGrid.tsx` (modificat)
- `src/components/shop/ShopScreen.tsx` (modificat)
- `src/components/shop/OrdersScreen.tsx` (modificat)
- `.ai/reports/T-028-desktop-layout.md` (creat)

## Ce am făcut
- Creat [page-shell.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/page-shell.tsx) (componentă de server): `mx-auto w-full max-w-[480px] px-4 py-6 md:max-w-[720px] lg:max-w-[1200px] lg:px-5 lg:py-10` — aliniată pe desktop cu `max-w-[1200px] px-5` din [site-header.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/site-header.tsx).
- Actualizat [HomeScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/home/HomeScreen.tsx) să folosească `PageShell` și grila `lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start lg:gap-8` (hero stânga, `contents lg:block` dreapta cu `LevelCard` cu `mt-4 lg:mt-0` și secțiunea „Acum”).
- Actualizat [PassScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassScreen.tsx) să folosească `PageShell` (`className` păstrat) și grila `lg:grid lg:grid-cols-[360px_minmax(0,1fr)] lg:items-start lg:gap-8` fără duplicare de componente: coloana stângă `contents lg:sticky lg:top-24 lg:flex lg:flex-col lg:gap-6` (`LevelCard` `order-1`, Shop `order-5`, `PassDemoTools` `order-6`, toate cu `lg:order-none`) și coloana dreaptă `contents lg:flex lg:flex-col lg:gap-6` (`TrophyGrid` `order-2`, `PassTrack` `order-3`, `PassHistory` `order-4`, cu `lg:order-none`).
- Actualizat [TrophyGrid.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/TrophyGrid.tsx) la `grid-cols-3 lg:grid-cols-4`.
- Actualizat [ShopScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/ShopScreen.tsx) (`PageShell` + grila produselor `grid gap-2.5 md:grid-cols-2 lg:grid-cols-3`).
- Actualizat [OrdersScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/OrdersScreen.tsx) (`PageShell`, card gol cu `lg:max-w-[480px]`, și container comenzi `flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8`).

## Verificări la 390, 820 și 1440 px
- **390 px (sub `md`, 768 px):** verificat pe clasele Tailwind (nu s-a putut verifica vizual în Chrome deoarece serverul MCP `chrome_devtools` nu este conectat în această sesiune): `PageShell` aplică `max-w-[480px] px-4 py-6`; în `HomeScreen` și `PassScreen`, wrapper-ele `contents` fac ca toate blocurile să rămână în coloana verticală unică, în exact aceeași ordine (`LevelCard` → `TrophyGrid` → `PassTrack` → `PassHistory` → `Shop` → `PassDemoTools`), `TrophyGrid` rămâne 3 coloane, `Shop` și `Orders` rămân pe o coloană.
- **820 px (`md`, 768–1023 px):** verificat pe clase (fără randare în browser): `PageShell` trece la `md:max-w-[720px] px-4`, `/` și `/pass` și `/shop/orders` rămân pe o coloană, iar `/shop` trece la `md:grid-cols-2`.
- **1440 px (`lg`, ≥ 1024 px):** verificat pe clase și HTTP `200` (fără randare în browser): `PageShell` aplică `lg:max-w-[1200px] lg:px-5 lg:py-10` (aceleași margini cu header-ul `max-w-[1200px] px-5`), `/` trece la două coloane (`1.5fr / 1fr`), `/pass` la `360px / 1fr` cu stânga `lg:sticky lg:top-24` și `TrophyGrid` `4` coloane, `/shop` la `3` coloane, `/shop/orders` la `2` coloane (cardul gol păstrând `lg:max-w-[480px]`).

## Criterii de acceptare
- [ ] Pe 1440 px lățime: marginea stângă a conținutului de pe `/`, `/pass`, `/shop`, `/shop/orders` e aliniată cu logo-ul din header, iar conținutul se termină la aceeași margine dreaptă ca header-ul (neverificat vizual în browser — `chrome_devtools` MCP indisponibil; `PageShell` folosește aceleași clase `lg:max-w-[1200px] lg:px-5`).
- [ ] `/`: hero în stânga, cardul de nivel și „Acum” în dreapta, fără gol mare sub coloana din dreapta (neverificat vizual în browser).
- [ ] `/pass`: coloana cu nivelul rămâne vizibilă (sticky) când derulezi istoricul. Trofeele sunt 4 pe rând (neverificat interactiv în browser).
- [ ] `/shop`: 3 carduri pe rând, cu aceeași înălțime pe rând (neverificat vizual în browser).
- [ ] `/shop/orders` cu cel puțin o comandă ridicată și una de ridicat: două coloane (neverificat vizual în browser).
- [ ] La 390 px (iPhone): toate cele patru pagini arată la fel ca înainte de task (neverificat vizual în browser).
- [ ] La 820 px (tabletă): o singură coloană, 720 px lățime, nimic tăiat (neverificat vizual în browser; pe `/shop` grila folosește `md:grid-cols-2` conform specificației).
- [x] `/map`, `/missions`, `/hunts` neschimbate (`git status` confirmă neatingerea fișierelor lor; toate rutele întorc HTTP `200`).
- [x] `npm run lint` și `npx tsc --noEmit` trec fără erori (`EXIT=0`, `HEX=0`, fără librării noi).

## Cum testez
1. Pornește `npm run dev` și deschide `http://localhost:3000` în Chrome DevTools pe rând la `390×844`, `820×1180` și `1440×900`.
2. Pe `1440×900`: verifică alinierea stânga/dreapta cu header-ul pe `/`, `/pass`, `/shop`, `/shop/orders`; pe `/pass` derulează istoricul pentru sticky + 4 trofee/rând și adaugă monede din Demo, cumpără 2 articole în `/shop` (3 carduri/rând) și marchează unul ridicat pentru a verifica cele două coloane în `/shop/orders`.
3. Pe `820×1180` și `390×844`: verifică păstrarea ordinii blocurilor pe `/pass`, lățimile `720 px` / `480 px` și absența overflow-ului orizontal.

## Întrebări / probleme
- Verificarea vizuală în browser la `390`, `820` și `1440` px nu a putut rula automat deoarece serverul MCP `chrome_devtools` nu este conectat în această sesiune; rutele `/`, `/pass`, `/shop`, `/shop/orders`, `/map`, `/missions` și `/hunts` au răspuns toate cu HTTP `200`, iar `eslint` și `tsc` au trecut fără erori.

REVIEW: OK. Lint 0, tsc 0, /, /pass, /shop, /shop/orders, /map, /missions, /hunts 200. Doar fișierele permise. `PageShell` are lățimea header-ului; pe telefon ordinea din Pass se păstrează prin `contents` + `order-*`, fără componente randate de două ori. De confirmat vizual la 390 și 1440 px.
