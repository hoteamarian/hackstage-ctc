# T-025: Pagina de start leagă tot, fără link-uri moarte
Prioritate: P0
Scop: `/` arată fanului unde e (nivel, XP, Beach, Coins!) și ce poate face acum (misiune, treasure hunt, trofee, comenzi, prieteni), cu câte un link direct. Din meniu și din footer dispar link-urile spre pagini care nu există.

Fișiere permise:
- `src/app/page.tsx` (modificare)
- `src/components/home/HomeScreen.tsx` (creare)
- `src/components/nav.ts` (modificare: `MORE_NAV`)

Nu atinge: `src/components/pass/**` (doar import: `usePass`, `LevelCard`), `src/components/missions/**`, `src/components/map/**`, `src/data/**`, `src/components/site-header.tsx`, `src/components/site-footer.tsx`, `package.json`. Fără librării noi.

Specificație:

1. `src/components/nav.ts`: scoate din `MORE_NAV` „Squad-uri” (`/squads`) și „Clasament” (`/leaderboard`). Rămân „Treasure hunt” și „Comenzile mele”. Scoate importurile `Users` și `ListOrdered` dacă nu mai sunt folosite.

2. `src/app/page.tsx`: componentă de server, `metadata.title = "Fan Pass · NIBIRU"`, randează `<HomeScreen />`.

3. `HomeScreen.tsx` (`"use client"`, container `mx-auto w-full max-w-[480px] px-4 py-6 md:max-w-[720px]`):
   - Sus, poza `hero` (păstrează `<picture>` din `page.tsx`-ul de acum), dar mai joasă: `aspect-[16/9] rounded-xl object-cover`, cu `h1` „Fan Pass” peste ea, jos-stânga, `text-white`. Fără alt text peste poză.
   - Dedesubt, `LevelCard` din `src/components/pass/LevelCard.tsx`, într-un `Link` spre `/pass` (tot cardul e link; `aria-label="Vezi pass-ul"`).
   - Titlul de secțiune „Acum” (`text-h3`), apoi o listă de rânduri (nu carduri). Fiecare rând e un `Link` de cel puțin 56 px, cu iconița în stânga (lucide, `size-5`), două linii de text și `ChevronRight` în dreapta. Rândurile, în ordinea asta:
     1. **Misiune** (`Target`) → `/missions`: prima misiune din `MISSIONS` care nu e făcută și nu e blocată de vârstă. Sus: titlul misiunii; jos: „{nume loc} · +{coins} Beach, Coins!”. Dacă sunt toate făcute: sus „Misiuni”, jos „Le-ai făcut pe toate”.
     2. **Treasure hunt** (`Compass`) → `/hunts`. Sus: „Comoara planetelor”; jos: „4 pași · 200 Beach, Coins!” (nepornit), „Indiciul {pas+1} din 4” (în curs), „Găsită” (terminat).
     3. **Trofee** (`Award`) → `/pass`. Sus: „Trofee {n} din 8”; jos: „Următorul: {numele primului festival din FESTIVALS fără bilet scanat}”; dacă le ai pe toate: „Le ai pe toate”.
     4. **Comenzi** (`Receipt`) → `/shop/orders`, doar dacă există comenzi `ready`. Sus: „{k} {k === 1 ? "comandă" : "comenzi"} de ridicat”; jos: numele primei.
     5. **Shop** (`ShoppingBag`) → `/shop`. Sus: „Shop”; jos: „Ai {num(coins)} Beach, Coins!”.
     6. **Prieteni** (`Users`) → `/map`. Sus: „Prietenii pe hartă”; jos: „Găsește-i și stabilește un punct de întâlnire”.
   - Fără alte texte de bun venit sau explicații.
   - Datele vin din `usePass()` (`missions`, `adult`, `hunt`, `tickets`, `orders`, `coins`, `xp`, `level`, `next`) și din `MISSIONS`, `FESTIVALS` și `getLocation` (doar import).

Criterii de acceptare:
- [ ] `/` (200) arată poza, `LevelCard` cu „Nivel 0 · Fan” și „0 Beach, Coins!” (pe un `localStorage` gol), apoi rândurile Misiune, Treasure hunt, Trofee, Shop și Prieteni. Rândul Comenzi lipsește când nu ai comenzi de ridicat.
- [ ] Fiecare rând și `LevelCard` duc unde scrie.
- [ ] După o misiune făcută, rândul Misiune arată următoarea; după un bilet scanat, Trofee arată „1 din 8” și următorul festival; după o cumpărătură, apare rândul Comenzi.
- [ ] Meniul de profil și footer-ul nu mai au „Squad-uri” și „Clasament”; niciun link din header sau footer nu duce la 404.
- [ ] Pe 390 px totul încape, iar rândurile au cel puțin 56 px.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Raport: `.ai/reports/T-025-home-dashboard.md`.
