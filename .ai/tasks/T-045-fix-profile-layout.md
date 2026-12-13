# T-045-fix: Profilul pe o singură coloană centrată, evenimente și realizări pe verticală
Prioritate: P0
Scop: profilul se citește de sus în jos, pe mijlocul ecranului: cardul de profil, evenimentele (unul sub altul), realizările (câte una pe rând), prietenii. Nimic nu mai iese din ecran și nimic nu se mai înghesuie (bug-ul din poza lui Sebi la ~1024px: două coloane, realizările pe 5 coloane tăiate, textele evenimentelor rupte pe 4 rânduri).

Fișiere permise:
- `src/components/profile/ProfileScreen.tsx`
- `src/components/profile/AchievementGrid.tsx`
- `src/components/pass/EventsSection.tsx` (doar prop-ul `layout`)

Nu atinge: `PassScreen.tsx` (în Pass evenimentele rămân pe 2 coloane pe `lg`), restul.

## Specificație

### 1. `ProfileScreen.tsx`
- Tot conținutul (inclusiv `PageTitle`) într-un singur container `mx-auto w-full max-w-2xl`.
- Sub titlu: `mt-6 flex flex-col gap-8`, cu secțiunile în ordine: cardul de profil, `EventsSection layout="list"`, `AchievementGrid`, `FriendsList`. Fără `lg:grid`, fără `sticky`.
- Cardul de profil: pe telefon soldul trece sub nume (`flex-wrap`); avatarul `size-16` rămâne.

### 2. `EventsSection.tsx`
- Prop nou `layout?: "grid" | "list"`, implicit `"grid"` (comportamentul de acum, `lg:grid-cols-2`).
- `"list"`: `flex flex-col gap-3` (un eveniment pe rând, pe toată lățimea).
- În ambele: rândul `Bilet scanat …` primește `truncate`, numele `truncate` (deja), iar pastila XP `whitespace-nowrap`.

### 3. `AchievementGrid.tsx`: listă verticală
- Containerul: `grid grid-cols-…` → `flex flex-col gap-2`.
- Fiecare realizare e un `Card` orizontal `flex items-center gap-3 p-3`:
  - stânga: `IconCircle` (`size="md"`, ca acum, pink dacă e obținută, dark cu iconița la 50% dacă nu);
  - mijloc (`min-w-0 flex-1`): titlul `text-sm font-semibold`, descrierea `text-xs text-muted-foreground`, iar pentru neobținute cu `goal > 1` bara de progres sub descriere (`mt-1.5 h-1.5 w-full max-w-48`);
  - dreapta (`shrink-0 text-right text-xs`): `Obținută` cu `Check` (font-semibold), sau `${value} din ${goal}` (tabular-nums), sau `Încă nu`.
- Ordinea rămâne: obținutele primele.

## Criterii de acceptare
- [ ] La 1024px, 1440px și 390px profilul e o singură coloană centrată, fără nimic tăiat sau ieșit din ecran.
- [ ] Evenimentele sunt unul sub altul, fiecare text pe un rând.
- [ ] Realizările sunt câte una pe rând, cu starea în dreapta.
- [ ] În Pass, evenimentele arată ca înainte (2 coloane pe desktop).
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec; `/app/profil` și `/app/pass` răspund 200.
