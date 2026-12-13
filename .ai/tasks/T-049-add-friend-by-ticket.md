# T-049: Adaugi un prieten scanându-i biletul
Prioritate: P1
Scop: din meniul de cont (iconița de profil din header), „Adaugă prieten” deschide scanerul de bilet. „Simulează scanarea” adaugă un prieten nou ales la întâmplare dintr-o listă de 6 persoane. Prietenul apare în lista din Profil. Fiecare prieten (cei 4 de pe hartă și cei adăugați) are un profil cu date aleatoare, dar stabile: festivaluri, XP, nivel, realizări. Profilul se deschide în T-050.

Fișiere permise:
- `src/data/friend-presets.json` (nou)
- `src/components/profile/friend-profile.ts` (nou: generatorul)
- `src/components/profile/friends-store.ts` (nou)
- `src/components/profile/FriendAvatar.tsx` (nou)
- `src/components/profile/AddFriendDialog.tsx` (nou)
- `src/components/pass/ScanViewfinder.tsx` (nou, extras din `ScanTicketDialog`)
- `src/components/pass/ScanTicketDialog.tsx` (doar ca să folosească `ScanViewfinder`)
- `src/components/profile/FriendsList.tsx`
- `src/components/site-header.tsx` (doar intrarea din meniu, dialogul și reset-ul)
- `src/components/nav.ts` (doar helper-ul `friendProfile`)
- `test/friend-profile.test.ts` (nou)

Nu atinge: `src/components/map/friends.ts` (doar îl citești), `pass-store.ts`, fișierele lui Marian.

## Specificație

### 1. `src/data/friend-presets.json`
```json
[
  { "id": "bianca", "name": "Bianca Stoica", "initials": "BS", "tone": "gold", "city": "Constanța" },
  { "id": "radu", "name": "Radu Marin", "initials": "RM", "tone": "blue", "city": "București" },
  { "id": "elena", "name": "Elena Dobre", "initials": "ED", "tone": "primary", "city": "Brașov" },
  { "id": "tudor", "name": "Tudor Pavel", "initials": "TP", "tone": "neutral", "city": "Cluj-Napoca" },
  { "id": "sara", "name": "Sara Ilie", "initials": "SI", "tone": "gold", "city": "Iași" },
  { "id": "mihai", "name": "Mihai Neagu", "initials": "MN", "tone": "blue", "city": "Timișoara" }
]
```
(nume fictive; `tone` e `FriendTone` din `@/components/map/friends`.)

### 2. `friend-profile.ts`: generator determinist
```ts
export interface FriendProfile {
  level: number;            // 1–10
  xp: number;
  events: Festival[];       // 1–5 festivaluri distincte, în ordinea din FESTIVALS
  metrics: AchievementMetrics;
}
export function hashSeed(seed: string): number      // FNV-1a pe 32 de biți
export function mulberry32(a: number): () => number // PRNG standard, valori în [0, 1)
export function generateFriendProfile(seed: string): FriendProfile
```
Cu `rng = mulberry32(hashSeed(seed))`, în ordinea asta:
1. `eventsCount = 1 + Math.floor(rng() * 5)`; amestecă indicii lui `FESTIVALS` cu Fisher–Yates folosind `rng`, ia primii `eventsCount`, apoi sortează-i după ordinea din `FESTIVALS`.
2. `level = 1 + Math.floor(rng() * 10)`; `xp = PASS_LEVELS[level].xpRequired + Math.floor(rng() * span)`, unde `span = PASS_LEVELS[level + 1].xpRequired - PASS_LEVELS[level].xpRequired` sau `500` la nivelul 10.
3. `missionsDone = Math.floor(rng() * 15)`; `liveDone = Math.min(missionsDone, Math.floor(rng() * 4))`; `sponsorsVisited = Math.min(missionsDone, Math.floor(rng() * 6))`; `huntFinished = rng() < 0.4 ? 1 : 0`; `orders = Math.floor(rng() * 5)`; `eventsAttended = events.length`; `level`.

Realizările se calculează cu `progressOf` din `./achievements` pe `metrics` (nimic nou de stocat).

### 3. `friends-store.ts`
Ca `pass-store.ts` (localStorage + `useSyncExternalStore`, cu server snapshot gol), cheia `fanpass:friends:v1`.
```ts
export interface AddedFriend { presetId: string; seed: string; addedAt: number }
export interface ProfileFriend {
  id: string;               // id-ul de pe hartă, sau `t-${presetId}`
  name: string; initials: string; tone: FriendTone;
  city: string | null;
  source: "map" | "ticket";
  sharing: boolean;         // doar cei de pe hartă pot avea true
  seed: string;             // pentru hartă: friend.id; pentru adăugați: seed-ul salvat
  addedAt: number | null;
}
export function addRandomFriend(): ProfileFriend | null // alege la întâmplare (Math.random) un preset încă neadăugat; seed = `${presetId}-${Date.now()}`; null dacă toți sunt adăugați
export function removeFriend(id: string): void          // doar pentru source "ticket"
export function resetAddedFriends(): void
export function useAllFriends(): ProfileFriend[]       // FRIENDS de pe hartă (city null), apoi cei adăugați, cei mai noi primii
export function findFriend(id: string): ProfileFriend | null // aceeași sursă, pentru T-050
```

### 4. `FriendAvatar.tsx`
`FriendAvatar({ initials, tone, size = "md" })`: cerc cu inițialele; `md` = `size-10 text-sm`, `lg` = `size-16 text-lg`; culorile după `tone`, exact clasele din `TONE_CLASS` din `FriendsList.tsx` (le muți aici și le exporți).

### 5. `ScanViewfinder.tsx` și `AddFriendDialog.tsx`
- `ScanViewfinder`: vizorul din `ScanTicketDialog` (pătratul, cele 4 colțuri, `QrCode`, linia animată cu `@keyframes scan`, `motion-reduce`), mutat ca atare. `ScanTicketDialog` îl folosește; comportamentul lui nu se schimbă.
- `AddFriendDialog({ open, onClose })`: titlu `Adaugă un prieten`, descriere `Scanează codul QR de pe biletul prietenului tău.`, `ScanViewfinder`, butonul `Simulează scanarea`:
  - apelează `addRandomFriend()`; la rezultat: `toast(\`${name} e acum prietenul tău\`)`, închide dialogul;
  - dacă toți cei 6 sunt adăugați: buton dezactivat și textul `Ai adăugat toți prietenii din demo`.

### 6. Meniul de cont (`site-header.tsx`)
- Imediat după `Profil` (adică după lista `MORE_NAV`, dar înainte de separatorul de jos), un `Menu.Item` cu `UserPlus`: `Adaugă prieten`, care setează `addFriendOpen = true`. `AddFriendDialog` e randat în afara `Menu.Root` (meniul se închide, dialogul rămâne).
- `handleReset` apelează și `resetAddedFriends()`.

### 7. `nav.ts`
`export const friendProfile = (id: string) => \`${FAN_ROUTES.profile}/${encodeURIComponent(id)}\`;`

### 8. `FriendsList.tsx`
- Sursa devine `useAllFriends()`; header `Prieteni` cu `count(n, "prieten", "prieteni")`.
- Fiecare rând e un `Link` spre `friendProfile(friend.id)` (tot rândul): `FriendAvatar`, numele, dedesubt:
  - harta: `Își arată locația` / `Locația ascunsă` (ca acum);
  - bilet: `Adăugat prin bilet` + `, din ${city}` dacă există.
- „Arată pe hartă” rămâne, ca link separat în dreapta, doar pentru `sharing` (în afara link-ului de rând, nu `<a>` în `<a>`).
- Sub listă, un buton secundar `Adaugă prieten` (`UserPlus`) care deschide același `AddFriendDialog`.

### 9. Teste `test/friend-profile.test.ts`
- Același seed → același profil (deep equal); seed diferit → profil diferit (pentru 2 seed-uri fixe).
- Pe 50 de seed-uri: `level` în 1–10, `events.length` în 1–5 fără duplicate, `liveDone ≤ missionsDone`, `sponsorsVisited ≤ missionsDone`, `metrics.eventsAttended === events.length`.

## Criterii de acceptare
- [ ] Meniul de cont are „Adaugă prieten”; scanarea simulată adaugă o persoană din listă, cu toast.
- [ ] Prietenul apare primul în lista din Profil, cu „Adăugat prin bilet, din …”.
- [ ] După 6 adăugări, butonul e dezactivat; „Resetează demo” îi scoate pe toți cei adăugați.
- [ ] Scanarea biletului propriu din Pass merge ca înainte.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
