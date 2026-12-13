# T-045: Profilul fanului: evenimente, realizări, prieteni
Prioritate: P0 (după T-044, folosește `EventsSection`)
Scop: pagina nouă `/app/profil` arată cine e fanul (nume, nivel, Beach, Coins!), evenimentele la care a fost, realizările obținute din misiuni și milestone-uri (cu progres la cele neobținute) și prietenii lui.

Fișiere permise:
- `src/app/app/profil/page.tsx` (nou)
- `src/components/profile/ProfileScreen.tsx` (nou)
- `src/components/profile/achievements.ts` (nou)
- `src/components/profile/AchievementGrid.tsx` (nou)
- `src/components/profile/FriendsList.tsx` (nou)
- `src/data/profile.ts` (nou)
- `src/components/nav.ts` (doar ruta și intrarea din meniu)
- `src/components/pass/PassScreen.tsx` (doar link-ul spre profil)
- `test/achievements.test.ts` (nou)

Nu atinge: `src/components/map/friends.ts` (doar îl citești), `pass-store.ts`, fișierele lui Marian.

## Specificație

### 1. `src/data/profile.ts`
```ts
export const PROFILE = { name: "Alex Ionescu", initials: "AI", city: "București", memberSince: 2024 };
```
(nume fictiv.)

### 2. `src/components/profile/achievements.ts`
```ts
export interface AchievementMetrics {
  missionsDone: number;    // misiuni cu status "done" (inclusiv cele live)
  liveDone: number;        // dintre ele, id-urile care încep cu "live-"
  sponsorsVisited: number; // sponsori distincți (sponsorId din MISSIONS) cu cel puțin o misiune fixă "done"
  huntFinished: number;    // 1 dacă hunt.finished, altfel 0
  eventsAttended: number;  // bilete cu scannedAt !== null
  orders: number;          // orders.length
  level: number;           // level.level
}
export interface Achievement { id: string; title: string; description: string; icon: LucideIcon; metric: keyof AchievementMetrics; goal: number; }
export const ACHIEVEMENTS: Achievement[]  // exact lista de mai jos, în ordinea asta
export function metricsFrom(state: { missions: Record<string, MissionStatus>; hunt: HuntProgress; tickets: Ticket[]; orders: Order[]; level: number }): AchievementMetrics
export function progressOf(a: Achievement, m: AchievementMetrics): { value: number; done: boolean }  // value = min(m[a.metric], a.goal)
```
| id | title | description | icon | metric | goal |
|---|---|---|---|---|---|
| prima-misiune | Prima misiune | Ai terminat o misiune | Target | missionsDone | 1 |
| cinci-misiuni | 5 misiuni | Ai terminat 5 misiuni | Medal | missionsDone | 5 |
| zece-misiuni | 10 misiuni | Ai terminat 10 misiuni | Trophy | missionsDone | 10 |
| quest-live | Quest live | Ai răspuns la un quest al echipei festivalului | Radio | liveDone | 1 |
| trei-sponsori | 3 sponsori | Ai făcut misiuni la 3 sponsori diferiți | Store | sponsorsVisited | 3 |
| comoara | Comoara găsită | Ai terminat treasure hunt-ul | Compass | huntFinished | 1 |
| primul-bilet | Primul eveniment | Ai scanat primul bilet | Ticket | eventsAttended | 1 |
| trei-evenimente | 3 evenimente | Ai fost la 3 evenimente NIBIRU | PartyPopper | eventsAttended | 3 |
| prima-comanda | Prima comandă | Ai ridicat ceva din Shop | ShoppingBag | orders | 1 |
| nivel-5 | Nivelul 5 | Ai ajuns la nivelul 5 în Pass | Star | level | 5 |

### 3. `AchievementGrid.tsx`
- Header `text-section`: `Realizări`, în dreapta `${obținute} din ${ACHIEVEMENTS.length}`.
- Grilă `grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5`. Fiecare: `Card p-4` cu `IconCircle` (tone `pink` dacă e obținută, `dark` + `opacity-50` pe iconiță dacă nu), titlul `text-sm font-semibold`, descrierea `text-xs text-muted-foreground`.
- Neobținută cu `goal > 1`: bară de progres (`h-1.5 rounded-full bg-muted` cu umplere `bg-primary`) și textul `${value} din ${goal}`. Neobținută cu `goal === 1`: textul `Încă nu`. Obținută: textul `Obținută` cu `Check`. Fără lacăt.
- Obținutele apar primele, apoi restul în ordinea din listă.

### 4. `FriendsList.tsx`
- Header `text-section`: `Prieteni`, în dreapta `${FRIENDS.length} prieteni`.
- Câte un rând pe prieten din `FRIENDS` (`@/components/map/friends`): avatar rotund cu `initials` (culoarea după `tone`, ca pe hartă: folosește aceleași clase ca `FriendMarker.tsx`, citește-le de acolo), numele, iar dedesubt `Își arată locația` sau `Locația ascunsă` (`text-xs text-muted-foreground`). În dreapta, dacă `sharing`: link `Arată pe hartă` → `friendOnMap(friend.id)` din `@/components/nav`.

### 5. `ProfileScreen.tsx` și `page.tsx`
- `page.tsx`: ca `src/app/app/pass/page.tsx`, cu `metadata.title = "Profil · Fan Pass · NIBIRU"`.
- `ProfileScreen`: `PageShell` + `PageTitle title="Profil"`, apoi în ordine:
  1. Card de profil: avatar mare (`size-16`, `bg-primary`, inițialele `PROFILE.initials`), `PROFILE.name` (`text-h3`), `Nivel ${level.level} ${level.tier}` și `Membru NIBIRU din ${memberSince}`, în dreapta soldul `${num(coins)} Beach, Coins!`.
  2. `<EventsSection onLevelUp={setLevelUp} />` (din T-044) + `LevelUpDialog`.
  3. `<AchievementGrid />` (citește `usePass()` și calculează cu `metricsFrom`).
  4. `<FriendsList />`.
- Pe `lg`, 1 și 2 în coloana din stânga (360px), 3 și 4 în dreapta, ca layout-ul din `PassScreen`.

### 6. Navigație
- `nav.ts`: `FAN_ROUTES.profile = "/app/profil"`; în `MORE_NAV`, primul element `{ href: FAN_ROUTES.profile, label: "Profil", icon: UserRound, match: starts(FAN_ROUTES.profile) }`.
- `PassScreen.tsx`: sub `LevelCard`, un link text `Vezi profilul` (`text-sm font-semibold underline underline-offset-2`) spre `FAN_ROUTES.profile`.

### 7. Teste `test/achievements.test.ts`
- `metricsFrom` pe o stare cu 2 misiuni fixe done la sponsori diferiți + 1 live done + 1 started → `missionsDone 3, liveDone 1, sponsorsVisited 2`.
- `progressOf` limitează la `goal` și pune `done` corect.

## Criterii de acceptare
- [ ] `/app/profil` se deschide din meniul de cont („Profil”) și din Pass („Vezi profilul”).
- [ ] Profilul arată numele, nivelul, soldul, evenimentele scanate, 10 realizări și 4 prieteni.
- [ ] După o misiune terminată, „Prima misiune” devine obținută și „5 misiuni” arată „1 din 5”.
- [ ] „Arată pe hartă” deschide harta pe prietenul ales.
- [ ] Nicio realizare nu are lacăt.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec; `/app/profil` răspunde 200.
