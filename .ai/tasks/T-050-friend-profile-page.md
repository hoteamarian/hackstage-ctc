# T-050: Profilul unui prieten
Prioritate: P1 (după T-049)
Scop: click pe un prieten din Profil deschide profilul lui: nivel, XP, festivalurile la care a fost și realizările lui, toate generate din seed-ul lui (stabile la refresh).

Fișiere permise:
- `src/app/app/profil/[id]/page.tsx` (nou)
- `src/components/profile/FriendProfileScreen.tsx` (nou)
- `src/components/profile/FestivalList.tsx` (nou)
- `src/components/profile/AchievementGrid.tsx` (doar prop-ul `metrics`)

Nu atinge: `friends-store.ts` și `friend-profile.ts` (le folosești din T-049), `pass-store.ts`, restul.

## Specificație

### 1. Ruta
Citește întâi `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/dynamic-routes.md`: în Next 16 `params` e `Promise`.
```tsx
export const metadata: Metadata = { title: "Prieten · Fan Pass · NIBIRU" };
export default async function FriendPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FriendProfileScreen id={decodeURIComponent(id)} />;
}
```

### 2. `AchievementGrid.tsx`
Prop opțional `metrics?: AchievementMetrics`. Dacă e dat, folosește-l în locul celui calculat din `usePass()`; titlul rămâne `Realizări`. Fără alte schimbări.

### 3. `FestivalList.tsx`
`FestivalList({ festivals, title })`: header `text-section` cu `title` și în dreapta `count(n, "festival", "festivaluri")`; apoi `flex flex-col gap-3` cu câte un `Card` orizontal `flex gap-3 p-3`: posterul `w-14 aspect-[5/7] rounded-md object-cover`, numele (`text-sm font-semibold truncate`), `dateRange(startDate, endDate)` (`text-xs text-muted-foreground`). Fără buton de scanare, fără XP pe card.

### 4. `FriendProfileScreen.tsx` (client)
- `friend = findFriend(id)` (reactiv: folosește `useAllFriends()` și caută în el, ca să se actualizeze după hidratare). Profilul: `useMemo(() => generateFriendProfile(friend.seed), [friend?.seed])`.
- Negăsit: `PageShell` cu `PageTitle title="Profil"` și un `Card`: `Prietenul nu mai e în listă.` + link `Înapoi la profil` → `FAN_ROUTES.profile`.
- Găsit: același layout ca `ProfileScreen` (`PageTitle title={friend.name}`, apoi `grid gap-8 lg:grid-cols-2 lg:items-start`):
  - stânga:
    1. link mic `← Profilul tău` (`text-sm font-semibold`) spre `FAN_ROUTES.profile`, deasupra cardului;
    2. card de profil: `FriendAvatar size="lg"`, numele (`text-h3`), `Nivel ${level} ${tier}` (tier din `PASS_LEVELS[level].tier`), `${num(xp)} XP`, iar dacă `city` → `Din ${city}`; pentru sursa `map` cu `sharing`, link `Arată pe hartă` (`friendOnMap(id)`); pentru sursa `ticket`, buton secundar `Șterge din prieteni` → `removeFriend(id)`, `toast(\`${name} nu mai e în lista ta\`)` și `router.push(FAN_ROUTES.profile)`;
    3. `<FestivalList title="Festivaluri" festivals={profile.events} />`.
  - dreapta: `<AchievementGrid metrics={profile.metrics} />`.

## Criterii de acceptare
- [ ] Click pe Andrei în lista de prieteni deschide `/app/profil/andrei` cu nivel, XP, 1–5 festivaluri și realizări; la refresh datele sunt aceleași.
- [ ] Un prieten adăugat prin bilet are alt profil, tot stabil la refresh; „Șterge din prieteni” îl scoate și te duce înapoi.
- [ ] Un id inexistent arată „Prietenul nu mai e în listă.”
- [ ] Realizările prietenului nu au lacăt și nu au „Încă nu”.
- [ ] Profilul tău (`/app/profil`) arată ca înainte.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec; `/app/profil/andrei` răspunde 200.
