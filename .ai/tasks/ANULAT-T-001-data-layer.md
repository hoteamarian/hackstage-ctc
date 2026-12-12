# T-001: Stratul de date (`lib/data`) + XP/nivel în meniul de cont
Prioritate: P0
Scop: în meniul de cont userul vede nivelul, XP-ul și Beach Coins; „Check-in bilet” îi dă 1.500 XP, „Resetează demo” îl readuce la zero; starea rămâne după reload.

Fișiere permise (creare/modificare):
- `data/event.json`, `data/settings.json`, `data/season.json`
- `src/lib/data/types.ts`, `src/lib/data/store.ts`, `src/lib/data/clock.ts`, `src/lib/data/rewards.ts`, `src/lib/data/season.ts`, `src/lib/data/profile.ts`, `src/lib/data/index.ts`
- `src/components/site-header.tsx` (doar `AccountMenu`)
- `AI_USAGE.md`, `.ai/reports/T-001-data-layer.md`

Nu atinge: `globals.css`, `layout.tsx`, `components/ui/*`, `nav.ts`, alte pagini.

## Specificație

### JSON (`/data`, rădăcina repo-ului; date fictive)
- `data/event.json`:
  `{ "id": "nibiru-2027", "name": "NIBIRU Fest 2027", "center": [28.6370, 43.9500], "zoom": 16.5, "pitch": 60, "bearing": -20, "me": { "id": "me", "name": "Alex Pop" } }` (center = [lng, lat])
- `data/settings.json`:
  `{ "milestoneEvery": 10, "milestoneBonus": 100, "squadWindowMin": 10, "ticketXp": 1500 }`
- `data/season.json`:
  - `id: "s1-2027"`, `name: "Sezonul 1"`
  - `levels`: 10 intrări `{ level, xpRequired, fanTier, perks }`, cu `xpRequired = 100 × (level−1)²` (0, 100, 400, 900, 1600, 2500, 3600, 4900, 6400, 8100); `fanTier`: `"Fan"` 1–4, `"Insider"` 5–9, `"Legend"` 10; `perks`: un string scurt fictiv (ex. „Presale cu 24 h înainte” la 5, „−15% la shop” la 10), restul `""`.
  - `rewards`: 6 intrări `{ id, level, type: "coins"|"perk"|"shop_item", value, label }` la nivelurile 2, 3, 5, 7, 9, 10 (ex. `{ "id": "r2", "level": 2, "type": "coins", "value": 50, "label": "50 Beach Coins" }`). Nume de sponsori inventate.

### `src/lib/data/types.ts`
```ts
export type RewardSource = "ticket" | "mission" | "hunt" | "puzzle" | "milestone" | "squad" | "pass" | "shop";
export interface LedgerEntry { id: string; amount: number; source: RewardSource; refId: string | null; at: number }
export interface Order { id: string; itemId: string; cost: number; redeemCode: string; status: "pending" | "redeemed"; at: number }
export type InviteStatus = "pending" | "going" | "maybe" | "no";
export interface Meetup { id: string; title: string; lat: number; lng: number; poiId: string | null; meetAt: number; invites: Record<string, InviteStatus>; createdAt: number }
export interface FanState {
  version: 1;
  xpLedger: LedgerEntry[];
  coinLedger: LedgerEntry[];
  completedMissions: Record<string, number>;          // missionId → at
  huntProgress: Record<string, { step: number; finishedAt: number | null }>;
  guesses: Record<string, { guess: string; correct: boolean; xp: number; at: number }>; // `${puzzleId}:${clueNo}`
  claimedRewards: string[];
  orders: Order[];
  meetups: Meetup[];
  squadId: string | null;
  checkedIn: boolean;
  demoClockOffsetMs: number;
}
export interface LevelInfo { level: number; fanTier: string; xp: number; xpForNext: number | null; progress: number } // progress 0..1 în nivelul curent; null/1 la nivel maxim
export interface GrantResult { xp: number; coins: number; levelUp: boolean; milestone: boolean }
```
Plus tipurile pentru JSON-uri (`EventData`, `Settings`, `Season`, `SeasonLevel`, `PassReward`).

### `src/lib/data/store.ts` (singurul fișier care atinge `localStorage`)
- `const KEY = "fanpass:v1"`; `initialState(): FanState`.
- Starea e ținută într-o variabilă de modul (referință stabilă; se înlocuiește, nu se mutează). Se încarcă lazy din `localStorage` la primul `getState()` pe client; JSON invalid sau `version` diferit → `initialState()`. Pe server (`typeof window === "undefined"`) întoarce mereu `initialState()` fără să atingă `localStorage`.
- `getState(): FanState`, `setState(update: (s: FanState) => FanState): void` (salvează + notifică), `subscribe(listener): () => void`. Ascultă și evenimentul `storage` (alt tab) și reîncarcă.
- `useFanState(): FanState` cu `useSyncExternalStore(subscribe, getState, () => SERVER_STATE)`, unde `SERVER_STATE` e o constantă `initialState()` creată o singură dată (fără hydration mismatch).
- `resetDemo(): void`: șterge cheia și pune `initialState()`.
- `newId(prefix: string): string` (ex. `prefix + "-" + crypto.randomUUID().slice(0, 8)`).

### `src/lib/data/clock.ts`
- `now(): number` = `Date.now() + getState().demoClockOffsetMs`.
- `advanceDemoClock(ms: number): void` (prin `setState`).

### `src/lib/data/season.ts`
- Importă `../../../data/season.json`. `getSeason()`, `xpRequired(level)`, `getLevel(xp: number): LevelInfo` (nivelul maxim e 10; la 10 `xpForNext = null`, `progress = 1`).
- `totals(s: FanState): { xp: number; coins: number }` = sumele din ledger-e.

### `src/lib/data/rewards.ts`
- `grantRewards(xp: number, coins: number, source: RewardSource, refId: string | null): GrantResult`:
  - `xp >= 0`; `coins` poate fi negativ, dar soldul nu coboară sub 0: altfel `throw new Error("Nu ai destui Beach Coins")` și starea nu se schimbă.
  - Scrie o intrare în `xpLedger` (dacă `xp > 0`) și una în `coinLedger` (dacă `coins !== 0`), într-un singur `setState`.
  - Milestone: dacă `source === "mission"` și numărul de intrări `mission` din `xpLedger` devine multiplu de `settings.milestoneEvery`, adaugă încă `settings.milestoneBonus` XP cu `source: "milestone"`; `milestone: true`.
  - `levelUp` = nivelul după > nivelul înainte.
- **Nu se exportă din `index.ts`.** O importă doar alte fișiere din `lib/data`.

### `src/lib/data/profile.ts`
- `getEvent()`, `getSettings()`, `getProfile()` (= `event.me`).
- `checkInTicket(): { ok: true; result: GrantResult } | { ok: false; reason: string }`: dacă `checkedIn` → `{ ok: false, reason: "Biletul a fost deja scanat" }`; altfel `grantRewards(settings.ticketXp, 0, "ticket", event.id)` și `checkedIn = true`.

### `src/lib/data/index.ts` (API-ul public, singurul import din componente: `@/lib/data`)
Exportă: tipurile, `useFanState`, `resetDemo`, `now`, `advanceDemoClock`, `getSeason`, `xpRequired`, `getLevel`, `totals`, `getEvent`, `getSettings`, `getProfile`, `checkInTicket`. **Nu** exportă `grantRewards`, `setState`, `getState`.

### `AccountMenu` din `site-header.tsx`
- Sus în popup: „Nivel {n} · {fanTier}” (text-h3) și „{xp} XP · {coins} Beach Coins” (text-small, muted, `tabular-nums`, numere formatate cu `num()` din `@/lib/format`). Pastila de tier „Legend” folosește `bg-brand-gold text-black`; celelalte, `bg-surface`.
- Separator, apoi linkurile existente (`MORE_NAV`).
- Separator, apoi două item-uri: „Check-in bilet (demo)” → `checkInTicket()`; la succes toast `+1.500 XP` (dacă `levelUp`: `+1.500 XP · Nivel {n}`); dacă `checkedIn`, item-ul e dezactivat cu textul „Bilet scanat”. „Resetează demo” → `resetDemo()` + toast „Demo resetat”.
- Toast prin `toast` din `sonner`. Fără alt text explicativ (vezi `docs/EDITORIAL.md`).

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] Niciun import din `/data` în afara `src/lib/data/`; `localStorage` apare doar în `src/lib/data/store.ts` (verificat cu căutare).
- [ ] `grantRewards` nu e exportat din `src/lib/data/index.ts`.
- [ ] Prima deschidere (sau după „Resetează demo”): meniul arată „Nivel 1 · Fan” și „0 XP · 0 Beach Coins”.
- [ ] „Check-in bilet (demo)” → toast cu `+1.500 XP · Nivel 4`, meniul arată „Nivel 4 · Fan” și „1.500 XP”; item-ul devine „Bilet scanat”, dezactivat.
- [ ] După reload, starea rămâne. „Resetează demo” readuce la zero.
- [ ] Fără erori de hydration în consolă la reload cu stare salvată.

Date de test: doar cele trei JSON-uri de mai sus.
