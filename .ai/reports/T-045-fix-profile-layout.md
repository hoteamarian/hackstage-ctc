# T-045-fix: Profilul pe o singură coloană centrată, evenimente și realizări pe verticală
STATUS: GATA

Fișiere:
- `src/components/profile/ProfileScreen.tsx` (container unic `mx-auto w-full max-w-2xl`, coloană verticală `mt-6 flex flex-col gap-8` fără `lg:grid`/`sticky`, card profil cu `flex-wrap` pe mobil și `EventsSection layout="list"`)
- `src/components/pass/EventsSection.tsx` (prop `layout?: "grid" | "list"` cu implicit `"grid"`, listă verticală `flex flex-col gap-3` la `"list"`, `w-full truncate` pe nume și `Bilet scanat …`, `whitespace-nowrap` pe pastila XP)
- `src/components/profile/AchievementGrid.tsx` (listă verticală `flex flex-col gap-2` cu `Card` orizontal `flex items-center gap-3 p-3`, iconiță în stânga, titlu/descriere/progres în mijloc și stare în dreapta, păstrând obținutele primele)

Ce am făcut:
1. În `src/components/profile/ProfileScreen.tsx`, am unificat pagina într-o singură coloană centrată (`mx-auto w-full max-w-2xl`), fără `lg:grid` și fără `sticky`, cu secțiunile în ordine (card profil `flex-wrap`, `EventsSection layout="list"`, `AchievementGrid`, `FriendsList`).
2. În `src/components/pass/EventsSection.tsx`, am adăugat prop-ul `layout?: "grid" | "list"` (implicit `"grid"`, deci `/app/pass` rămâne pe 2 coloane pe `lg`) și am pus `w-full truncate` pe nume și pe `Bilet scanat …`, plus `whitespace-nowrap` pe pastila `+… XP`.
3. În `src/components/profile/AchievementGrid.tsx`, am trecut de la grila pe 2/3/5 coloane la listă verticală `flex flex-col gap-2` cu rânduri orizontale (`IconCircle` stânga, detalii + bară de progres `max-w-48` la mijloc, stare `Obținută` / `value din goal` / `Încă nu` în dreapta).
4. Am rulat `pnpm lint`, `pnpm typecheck`, `pnpm test` și verificări HTTP `200` pe `/app/profil` și `/app/pass`.

Criterii de acceptare:
- [ ] La 1024px, 1440px și 390px profilul e o singură coloană centrată, fără nimic tăiat sau ieșit din ecran (`max-w-2xl mx-auto` fără `lg:grid`; de confirmat vizual în browser la toate cele 3 lățimi).
- [ ] Evenimentele sunt unul sub altul, fiecare text pe un rând (`layout="list"`, `w-full truncate` și `whitespace-nowrap`; de confirmat vizual).
- [ ] Realizările sunt câte una pe rând, cu starea în dreapta (`flex flex-col gap-2` cu `Card` orizontal; de confirmat vizual).
- [ ] În Pass, evenimentele arată ca înainte (2 coloane pe desktop) (`PassScreen.tsx` neatins, `EventsSection` folosește implicit `layout = "grid"` cu `lg:grid-cols-2`; de confirmat vizual).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec; `/app/profil` și `/app/pass` răspund `200` (`eslint` 0, `tsc --noEmit` 0, `vitest run` 21 fișiere / 190 teste trecute, `/app/profil -> 200`, `/app/pass -> 200`).

Cum testez:
- **Desktop (`1024 px` și `1440 px`, `http://localhost:3000/app/profil` și `/app/pass`):**
  1. Pe `/app/profil`, verifică la `1024 px` și `1440 px` că tot conținutul e pe o singură coloană centrată (`max-w-2xl`), evenimentele sunt unul sub altul cu textele pe un singur rând, iar realizările sunt câte una pe rând cu starea în dreapta.
  2. Pe `/app/pass`, verifică că evenimentele scanate rămân pe 2 coloane pe desktop.
- **Telefon (`390 px`, `http://192.168.88.126:3000/app/profil`):**
  1. Verifică faptul că în cardul de profil soldul trece curat sub nume când e nevoie (`flex-wrap`), iar lista de evenimente și realizările nu taie textele și nu ies din ecran.

Întrebări / probleme:
- Nu am browser automat în această sesiune; verificarea vizuală la `390 px`, `1024 px` și `1440 px` trebuie făcută manual de Sebi.

REVIEW: OK (Claude, 2026-12-13). O coloană centrată max-w-2xl cu PageTitle inclus, EventsSection layout=list doar în profil (Pass rămâne grid lg:2 col), realizări pe rânduri cu starea în dreapta, truncate/nowrap pe evenimente. Lint 0, typecheck 0, 190/190, /app/profil și /app/pass 200.

REVIEW-FIX (Claude, 2026-12-13, după poza lui Sebi): coloana unică lăsa prea mult gol pe desktop. ProfileScreen: grid lg:grid-cols-2; stânga profil + evenimente (list) + prieteni, dreapta realizările în stivă. Lint 0, typecheck 0, /app/profil 200.
