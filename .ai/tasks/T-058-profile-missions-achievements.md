# T-058: Profil cu misiunile tale, realizări anunțate și festivaluri comune
Prioritate: P1
Scop: în profil fanul își vede misiunile terminate: primele 5, apoi „Vezi toate”. Când câștigă o realizare, primește pe loc un toast cu iconița ei. Pe profilul unui prieten, festivalurile la care ați fost amândoi sunt marcate „Și tu”.

Fișiere permise:
- `src/components/pass/pass-store.ts` (doar: câmpul opțional `mission` în `PassEntry`, parametrul opțional din `addPoints`, apelul din `completeMission`)
- `src/components/profile/mission-history.ts` (nou)
- `src/components/profile/MissionHistory.tsx` (nou)
- `src/components/profile/AchievementToasts.tsx` (nou)
- `src/components/profile/ProfileScreen.tsx`
- `src/components/profile/FestivalList.tsx`
- `src/components/profile/FriendProfileScreen.tsx`
- `src/app/app/layout.tsx` (doar `<AchievementToasts />` lângă `<RewardBurst />`)
- `test/mission-history.test.ts` (nou)

Nu atinge: `achievements.ts` (doar îl folosești), `src/store/`, `src/sim/`, organizatorul.

## Specificație

### 1. `pass-store.ts`
- `PassEntry` primește `mission?: { id: string; sponsorId: string }`.
- `addPoints(source, amount, label, mission?: { id: string; sponsorId: string })`: dacă e dat, intră în entry. Restul apelurilor rămân neschimbate.
- `completeMission` trimite `{ id: mission.id, sponsorId: mission.sponsorId }`.

### 2. `mission-history.ts` (nou, fără React)
```ts
export interface MissionHistoryItem { key: string; title: string; coins: number; at: number; sponsorId: string | null; live: boolean }
/** Din intrările Pass-ului (cele mai noi primele): cele cu `mission`, plus cele vechi al căror label începe cu „Misiune: ” sau „Misiune live: ” (fără sponsor). Titlul fără prefix și fără sufixul „ (×2)”. */
export function missionHistory(entries: PassEntry[]): MissionHistoryItem[];
```

### 3. `MissionHistory.tsx` (nou), în `ProfileScreen`, coloana stângă, între `EventsSection` și `FriendsList`
- Header ca la celelalte secțiuni: `h2.text-section` `Misiunile tale` și în dreapta `text-small tabular-nums text-muted-foreground`: `{count(n, "misiune", "misiuni")}, {num(total)} Beach, Coins!`.
- Listă în `Card` cu `divide-y divide-separator`. Rând: `SponsorBadge` sm (dacă `sponsorId`, altfel un cerc `bg-muted`), titlul `text-sm font-semibold` (`line-clamp-1`), sub el `text-xs text-muted-foreground`: ora `HH:MM` (din `at`), iar pentru live adaugă `, misiune live`. În dreapta: `+{num(coins)}` cu `sr-only` ` Beach, Coins!`.
- Implicit se văd primele 5. Dacă sunt mai multe: buton `ghost` sub listă, `Vezi toate ({n})` / `Arată mai puține` (`aria-expanded`). Lista deschisă nu are înălțime maximă.
- Gol: `text-small text-muted-foreground` `Încă n-ai terminat nicio misiune.` și link `Vezi misiunile` → `FAN_ROUTES.missions`.

### 4. `AchievementToasts.tsx` (nou), montat în `src/app/app/layout.tsx`
- Calculează realizările câștigate cu `metricsFrom` + `progressOf` din `usePass()`, ca `AchievementGrid`.
- La primul render reține setul câștigat (fără toast). La fiecare schimbare, pentru fiecare realizare nou câștigată: `toast("Realizare nouă: {title}", { description, icon: <Icon className="size-4" /> })` (sonner). Nu anunță din nou după refresh.

### 5. Festivaluri comune
- `FestivalList` primește `mine?: Set<string>` (id-urile festivalurilor cu bilet scanat ale fanului). Pe cardul unui festival din set apare, în dreapta, o pastilă `text-xs font-semibold rounded-full bg-primary/15 px-2 py-0.5`: `Și tu`.
- `FriendProfileScreen`: `mine` = `tickets.filter((t) => t.scannedAt !== null).map((t) => t.festivalId)` din `usePass()`. Sub titlul listei, dacă există cel puțin unul comun, `text-small text-muted-foreground`: `Ați fost împreună la {count(k, "festival", "festivaluri")}.`

### 6. Teste (`test/mission-history.test.ts`)
- O intrare cu `mission` → item cu `sponsorId`.
- O intrare veche `Misiune: Gustă noua Kosmo Cola Zero (×2)` → titlu fără „(×2)”, `sponsorId: null`.
- `Misiune live: ...` → `live: true`.
- Intrările de shop, bilete și hunt nu intră.

## Criterii de acceptare
- [ ] Termini o misiune → apare prima în „Misiunile tale”, cu sponsorul și recompensa.
- [ ] Cu 7 misiuni terminate se văd 5 și „Vezi toate (7)”; click → toate 7, butonul devine „Arată mai puține”.
- [ ] Prima misiune terminată → toast „Realizare nouă: …” cu iconița; refresh → fără toast.
- [ ] Pe profilul unui prieten, festivalurile la care ai bilet scanat au „Și tu”.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
