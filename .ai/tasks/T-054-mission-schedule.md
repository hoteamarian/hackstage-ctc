# T-054: Misiuni cu program real și pauză
Prioritate: P0
Scop: organizatorul dă fiecărei misiuni o oră de start și una de sfârșit (sau „Toată seara”) și o poate pune pe pauză din tabel. Fanul vede doar misiunile active acum, plus pe cele care urmează („Începe la 00:00”). Cele terminate sau pe pauză dispar din aplicația de fan.

Fișiere permise:
- `src/data/missions.ts` (tipul `Mission` + datele)
- `src/components/catalog/mission-schedule.ts` (nou)
- `src/components/catalog/catalog-store.ts`
- `src/components/missions/live-missions.ts`
- `src/components/missions/MissionsScreen.tsx`
- `src/components/missions/MissionList.tsx`
- `src/components/missions/MissionDetail.tsx`
- `src/components/organizer/content/MissionForm.tsx`
- `src/components/organizer/content/MissionsTable.tsx`
- `test/mission-schedule.test.ts` (nou), `test/catalog-store.test.ts`, `test/live-missions.test.ts` (doar câmpul `window` înlocuit)

Nu atinge: `src/store/`, `src/sim/`, `src/quests/`, `src/data/zones.ts`, restul organizatorului.

## Specificație

### 1. Tipul (`src/data/missions.ts`)
- Câmpul `window: string` dispare. În locul lui:
  ```ts
  /** Minute de festival (minutul 0 = miezul nopții de la începutul zilei; 00:30 din noaptea următoare = 1470). */
  export interface MissionSchedule { from: number; to: number }
  // în Mission:
  /** null = toată seara. */
  schedule: MissionSchedule | null;
  /** Pusă pe pauză de organizator: nu apare la fani. */
  paused: boolean;
  ```
- Datele: `"toată ziua"` → `schedule: null`. Celelalte, exact:
  - `orbit-dance` `{ from: 1320, to: 1380 }` (22:00–23:00)
  - `comet-mostra` `{ from: 720, to: 1560 }` (12:00–02:00)
  - `forno-felie` `{ from: 1380, to: 1560 }` (23:00–02:00)
  - `kafe-cafea` `{ from: 1440, to: 1740 }` (00:00–05:00)
  - `polar-inghetata` `{ from: 720, to: 1440 }` (12:00–00:00)
  - `solaris-proba` `{ from: 840, to: 1380 }` (14:00–23:00)
  - `nibiru-muzeu` `{ from: 1260, to: 1500 }` (21:00–01:00)
  - `nibiru-hype` `{ from: 1080, to: 1560 }` (18:00–02:00; înainte era 10:00–20:00 și n-ar fi apărut deloc seara)
- Toate misiunile: `paused: false`.

### 2. `src/components/catalog/mission-schedule.ts` (nou, fără React)
```ts
export type MissionPhase = "active" | "upcoming" | "ended" | "paused";
/** "22:00" → 1320; orele 00:00–07:59 sunt din noaptea de după miezul nopții: "01:30" → 1530. null dacă textul nu e HH:MM. */
export function timeToMinute(hhmm: string): number | null;
/** 1530 → "01:30" (modulo 1440, cu zero în față). */
export function minuteToTime(minute: number): string;
/** Textul vechi din localStorage: "22:00–23:00" (cu – sau -) → { from, to }; "toată ziua" sau orice altceva → null. */
export function parseWindow(text: string): MissionSchedule | null;
/** paused → "paused"; schedule null → "active"; minute < from → "upcoming"; minute >= to → "ended"; altfel "active". */
export function phaseOf(m: Pick<Mission, "schedule" | "paused">, minute: number): MissionPhase;
/** "Toată seara" sau "22:00–01:00" (cu –). */
export function scheduleLabel(m: Pick<Mission, "schedule">): string;
export const PHASE_LABEL: Record<MissionPhase, string> = { active: "Activă acum", upcoming: "Urmează", ended: "S-a terminat", paused: "Pe pauză" };
```
- `clock()` din `live-missions.ts` rămâne; poate folosi `minuteToTime` intern.

### 3. `catalog-store.ts`
- `isValidMission`: cere `schedule` (null sau `{from,to}` numere) și `paused` boolean.
- Compatibilitate: la citirea din localStorage, înainte de validare, o misiune fără `schedule` primește `schedule = parseWindow(m.window ?? "")`, iar una fără `paused` primește `paused: false`; câmpul `window` vechi se șterge. Catalogul editat de organizator înainte de T-054 nu se pierde.
- `validateMission`: scoate regula pentru `window`. Dacă `schedule` nu e null: `from` și `to` întregi, `0 ≤ from < to ≤ 2880`, `to - from ≥ 15` → altfel eroarea `Intervalul are cel puțin 15 minute, iar sfârșitul e după început`.
- Funcție nouă: `export function setMissionPaused(id: string, paused: boolean): void` (scrie prin `writeCatalog`).

### 4. Misiunile live (`live-missions.ts`)
- `liveMissionOf`: `schedule: { from: i.startedAt, to: i.endsAt }`, `paused: false` (în loc de `window`).

### 5. Aplicația de fan
- Minutul curent: `const minute = useFestival((s) => s.minute)` (`@/store/festival`, doar citire).
- `MissionsScreen`: pe hartă (`MissionPin`) apar doar misiunile cu faza `active`. În listă trimite misiunile `active` și `upcoming`; `ended` și `paused` nu apar nicăieri. Excepție: o misiune pe care fanul a pornit-o (`started`) rămâne vizibilă până o termină, chiar dacă faza ei devine `ended`.
- `MissionList`: întâi cele active (ordinea de acum), apoi cele `upcoming`, ordonate după `from`, sub un subtitlu `text-xs font-semibold text-muted-foreground` „Mai târziu”. Rândul unei misiuni care urmează are `opacity-60`, iar în loc de „la N m de tine, {window}” scrie `Începe la {minuteToTime(from)}`. Rândul rămâne apăsabil (deschide detaliul).
- Rândurile active: în loc de `{mission.window}` folosesc `scheduleLabel(mission)` doar dacă `schedule !== null` (ex. „la 120 m de tine, până la 01:00”, adică `până la ${minuteToTime(to)}`); pentru `schedule === null` rămâne doar „la 120 m de tine”.
- `MissionDetail`: primește `phase: MissionPhase`. `windowLabel` = live ca acum; altfel `schedule === null ? "Toată seara" : \`${minuteToTime(from)}–${minuteToTime(to)}\``. Dacă `phase === "upcoming"` și statusul e `available`, butonul e `variant="secondary" disabled` cu textul `Începe la {minuteToTime(from)}`.

### 6. Organizatorul
- `MissionForm`: câmpul text `Interval` dispare. În locul lui:
  - checkbox `Toată seara` (bifat implicit la o misiune nouă, sau când `schedule === null`);
  - când nu e bifat: două `Input type="time"` pe un rând, `De la` și `Până la` (valori inițiale din `minuteToTime`, implicit `22:00` și `02:00`), convertite cu `timeToMinute`. Sub ele, `text-xs text-muted-foreground`: `Orele de după miezul nopții (00:00–07:59) sunt din aceeași noapte.`
  - `paused` se păstrează neschimbat la editare; o misiune nouă are `paused: false`.
- `MissionsTable`: coloană nouă `Program` după `Validare`: `scheduleLabel(m)` și sub el o pastilă mică cu `PHASE_LABEL[phaseOf(m, minute)]` (`minute` din `useFestival`). Culori: activă `bg-success/15 text-success-text`, urmează `bg-muted text-muted-foreground`, s-a terminat `text-muted-foreground` fără fundal, pe pauză `bg-brand-gold/20 text-foreground`. Dacă vreo clasă nu există în temă, folosește cea mai apropiată existentă.
- În acțiuni, înainte de `Editează`: butonul `Pauză` (dacă nu e pe pauză) sau `Pornește` → `setMissionPaused(id, !paused)` + toast `Misiunea e pe pauză` / `Misiunea a pornit`.

### 7. Teste (`test/mission-schedule.test.ts`)
- `timeToMinute("22:00") === 1320`, `timeToMinute("01:30") === 1530`, `timeToMinute("08:00") === 480`, `timeToMinute("25:00") === null`.
- `parseWindow("12:00–02:00")` → `{720, 1560}`; `parseWindow("toată ziua") === null`.
- `phaseOf`: pauză, null (activă), înainte, în timpul, după, la limita `minute === to` (ended).
- `validateMission` respinge `{ from: 1400, to: 1380 }` și acceptă `null`.
- În testele existente, `window: "..."` devine `schedule: ...` / `paused: false`; testul de la `test/catalog-store.test.ts:68` verifică acum eroarea de interval.

## Criterii de acceptare
- [ ] La 22:40, în Misiuni apare `kafe-cafea` sub „Mai târziu” cu „Începe la 00:00”, iar pe hartă nu are pin.
- [ ] `Pauză` pe o misiune în Organizator → dispare imediat din aplicația de fan deschisă în același browser; `Pornește` → reapare.
- [ ] O misiune salvată cu 23:00–01:00 apare la fan între 23:00 și 01:00 (ceasul simulatorului).
- [ ] Catalog editat înainte (cu `window`) se citește fără pierderi.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
