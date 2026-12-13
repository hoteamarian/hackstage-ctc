# T-045: Profilul fanului: evenimente, realizări, prieteni
STATUS: GATA

Fișiere:
- `src/data/profile.ts` (nou: `PROFILE` fictiv — Alex Ionescu, `AI`, București, 2024)
- `src/components/profile/achievements.ts` (nou: `AchievementMetrics`, `Achievement`, cele 10 realizări `ACHIEVEMENTS`, `metricsFrom` și `progressOf`)
- `src/components/profile/AchievementGrid.tsx` (nou: header `Realizări`, grilă responsivă 2/3/5 coloane, realizările obținute primele cu `Obținută` + `Check`, restul cu bară de progres sau `Încă nu`, fără lacăt)
- `src/components/profile/FriendsList.tsx` (nou: header `Prieteni`, avatar cu inițialele și culorile din `FRIENDS` / `FriendMarker`, stare locație și link `Arată pe hartă` → `friendOnMap(friend.id)`)
- `src/components/profile/ProfileScreen.tsx` (nou: `PageShell`, `PageTitle title="Profil"`, card de profil, `<EventsSection />` + `LevelUpDialog` în stânga pe `lg`, `<AchievementGrid />` și `<FriendsList />` în dreapta)
- `src/app/app/profil/page.tsx` (nou: ruta `/app/profil` cu `metadata.title = "Profil · Fan Pass · NIBIRU"`)
- `src/components/nav.ts` (adăugată ruta `FAN_ROUTES.profile = "/app/profil"` și intrarea „Profil” cu `UserRound` prima în `MORE_NAV`)
- `src/components/pass/PassScreen.tsx` (adăugat link-ul `Vezi profilul` sub `LevelCard`)
- `test/achievements.test.ts` (nou: 2 teste unitare pentru `metricsFrom` și `progressOf`)

Ce am făcut:
1. Am adăugat datele fictive de profil (`src/data/profile.ts`) și logica realizărilor (`src/components/profile/achievements.ts`) cu cele 10 realizări exacte din tabel, calculul metricilor din starea Pass și plafonarea progresului în `progressOf`.
2. Am creat `AchievementGrid.tsx` (fără lacăt; cele obținute primele cu `IconCircle` roz și `Check`, cele cu `goal > 1` cu bară de progres, cele cu `goal === 1` cu `Încă nu`), `FriendsList.tsx` (citind `FRIENDS` fără să modifice `friends.ts`, folosind `friendOnMap` pentru prietenii cu `sharing: true`) și `ProfileScreen.tsx` (reutilizând `EventsSection` și `LevelUpDialog` din T-044).
3. Am expus pagina `/app/profil` în `src/app/app/profil/page.tsx`, am adăugat ruta în `FAN_ROUTES` / `MORE_NAV` (`nav.ts`) și link-ul `Vezi profilul` în `PassScreen.tsx`.
4. Am adăugat `test/achievements.test.ts` și am rulat `pnpm lint`, `pnpm typecheck`, `pnpm test`, `git grep` și verificări HTTP pe `/app/profil` și `/app/pass`.

Criterii de acceptare:
- [ ] `/app/profil` se deschide din meniul de cont („Profil”) și din Pass („Vezi profilul”) (rutele `/app/profil` și `/app/pass` răspund `200`, link-urile sunt în `nav.ts` și `PassScreen.tsx`; click-ul în UI de confirmat în browser).
- [ ] Profilul arată numele, nivelul, soldul, evenimentele scanate, 10 realizări și 4 prieteni (`ACHIEVEMENTS` = 10, `FRIENDS` = 4; de confirmat vizual pe telefon și desktop).
- [ ] După o misiune terminată, „Prima misiune” devine obținută și „5 misiuni” arată „1 din 5” (`metricsFrom` și `progressOf` verificate prin teste unitare; actualizarea UI de confirmat în browser).
- [ ] „Arată pe hartă” deschide harta pe prietenul ales (`friendOnMap(friend.id)` pe prietenii cu `sharing: true`; de confirmat în browser).
- [x] Nicio realizare nu are lacăt (verificat în cod și prin `git grep` pe `src/components/profile`: `0` potriviri pentru `Lock`).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec; `/app/profil` răspunde `200` (`eslint` 0, `tsc --noEmit` 0, `vitest run` 21 fișiere / 190 teste trecute, `/app/profil -> 200`).

Cum testez:
- **Telefon (390 px, `http://192.168.88.126:3000/app/profil`) & Desktop (1440 px, `http://localhost:3000/app/profil`):**
  1. Deschide `/app/pass` și apasă „Vezi profilul” de sub cardul de nivel, apoi verifică și meniul de cont (dreapta sus) → „Profil”.
  2. Verifică pe `/app/profil` cardul cu „AI” / „Alex Ionescu” / nivel / sold, secțiunea „Evenimentele tale” (inclusiv „Scanează biletul”), cele 10 realizări (fără niciun lacăt) și cei 4 prieteni.
  3. Validează o misiune în `/app/misiuni` și revino în `/app/profil`: „Prima misiune” trece prima ca „Obținută”, iar „5 misiuni” arată „1 din 5” cu bara de progres la 20%.
  4. Apasă „Arată pe hartă” lângă Andrei/Ioana/Vlad: se deschide `/app/harta?friend=…` centrat pe prietenul ales (Maria are „Locația ascunsă” și nu are buton).

Întrebări / probleme:
- Nu am browser automat în această sesiune; verificarea vizuală pe telefon (390 px) și desktop (1440 px) trebuie făcută manual de Sebi.

REVIEW: FIX (Claude, 2026-12-13). Logica e OK: metricsFrom/progressOf corecte, 10 realizări fără lacăt, prieteni cu Arată pe hartă, nav Profil + Vezi profilul din Pass; typecheck 0, 190/190 teste, /app/profil 200. Layout-ul se rupe la ~1024px (2 coloane, realizări pe 5 coloane tăiate, textele evenimentelor pe 4 rânduri) → T-045-fix (o coloană centrată, evenimente și realizări pe verticală).
