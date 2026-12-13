# T-038: Misiunile se schimbă după seara live (organizator → fan)
Prioritate: P0
Scop: pe `/app/misiuni`, misiunile urmează seara din simulator, aceeași pe care o vede organizatorul.
- **Quest-urile și ponturile active** din „Intervenții” (pagina Rezultate a organizatorului) apar sus, ca misiuni live: titlul, textul, Beach, Coins!, ora de final, drumul până acolo.
- **Misiunile sponsorilor** se ajustează după heatmap: dublu Beach, Coins! când standul e liniștit, pe pauză când e plin.

Fișiere permise:
- `src/components/missions/live-missions.ts` (nou)
- `src/components/missions/MissionsScreen.tsx`
- `src/components/missions/MissionList.tsx`
- `src/components/missions/MissionDetail.tsx`
- `src/components/missions/MissionPin.tsx`
- `src/components/pass/pass-store.ts` (doar `startMission` și `completeMission`, ca mai jos)
- `test/live-missions.test.ts` (nou)

Nu atinge: fișierele lui Marian (`src/store/`, `src/sim/`, `src/quests/`, `src/sync/`, `src/data/zones.ts`, `src/data/quests.ts`, organizatorul). Din `useFestival` (`@/store/festival`) doar **citim**. Nu atinge nici `src/data/missions.ts` (textele misiunilor se refac în T-039), harta (`src/components/map/*`) și hunt-ul.

## Ce avem
- `useFestival` primește la 0,5 s rezumatul serii, în fereastra organizatorului sau local pe telefon (`FestivalFeed`):
  - `minute` (minutul festivalului de la miezul nopții: 23:17 = 1397);
  - `zones[zoneId].load` (0–1);
  - `interventions[]`, cu `kind` (`"pont"`, `"pont-timp"`, `"quest"`), `status`, `to`, `title`, `text`, `points`, `perk`, `endsAt`.
- Id-urile zonelor sunt aceleași cu id-urile locurilor de pe hartă (`getLocation(zoneId)` merge).
- Misiunile sponsorilor stau la locuri care, în mare parte, sunt zone: `sponsor-1..3`, `food-corner`, `promenada`, `central-stage`, `beraria`, `parc-distractii`, `muzeul-planetelor`. Roata și Hype Play nu sunt zone, deci n-au date.

## Specificație

### 1. `live-missions.ts`: logica pură + hook-ul
```ts
export type LoadState = "bonus" | "normal" | "full";
export const BONUS_ENTER = 0.3, BONUS_EXIT = 0.35, FULL_ENTER = 0.85, FULL_EXIT = 0.75;

/** Cu histerezis, ca insigna să nu clipească la prag. Fără date (load undefined) → "normal". */
export function nextLoadState(prev: LoadState, load: number | undefined): LoadState
```
`nextLoadState`, regulile:
- `load === undefined`: rezultatul e `"normal"`;
- din `"full"`, rămâne `"full"` cât timp `load > FULL_EXIT`;
- din `"bonus"`, rămâne `"bonus"` cât timp `load < BONUS_EXIT`;
- altfel: `load >= FULL_ENTER` dă `"full"`, `load < BONUS_ENTER` dă `"bonus"`, iar restul dă `"normal"`.

```ts
/** "23:30" din minutul festivalului (1410). */
export function clock(minute: number): string
/** Textele motorului spun încă „puncte”: „185 de puncte” / „48 puncte” → „185 Beach, Coins!”. Temporar, până se schimbă la sursă (faza 4). */
export function toCoins(text: string): string   // /(\d[\d.]*) (de )?puncte/g → "$1 Beach, Coins!"

/** O intervenție activă cu destinație devine misiune. */
export function liveMissionOf(i: Intervention): Mission | null
```
`liveMissionOf`:
- dă `null` dacă `i.status !== "active"`, `i.to === null` sau `i.kind === "pont-timp"`;
- altfel, întoarce:
```ts
{
  id: `live-${i.id}`,
  sponsorId: SPONSORS.find((s) => s.standPlaceId === i.to && s.standPlaceId.startsWith("sponsor-"))?.id ?? "nibiru",
  title: toCoins(i.title),
  placeId: i.to,
  validation: "gps",
  coins: i.points,
  window: `până la ${clock(i.endsAt)}`,
  voucher: null,
  description: toCoins(i.text),
  adultOnly: false,
}
```

```ts
export interface LiveInfo { kind: "pont" | "quest"; perk: string | null; endsAt: number }
export function useLiveMissions(): {
  liveMissions: Mission[];                    // ordonate după endsAt
  liveInfo: Record<string, LiveInfo>;         // pe id-ul misiunii live
  loadStates: Record<string, LoadState>;      // pe id-ul fiecărei misiuni din MISSIONS
}
```
`useLiveMissions`, **performanța:**
- Hook-ul nu re-randează la fiecare rezumat.
- Se abonează la `useFestival` cu un selector care întoarce **un string**: semnătura stărilor (`"orbit-refill:bonus|nova-quiz:normal|…"`) plus id-urile intervențiilor live, cu `endsAt`.
- Stările vechi, pentru histerezis, stau într-un `useRef<Record<string, LoadState>>` citit de selector.
- Din semnătură, `useMemo` reface obiectele. Ecranul se re-randează doar când se schimbă o stare sau lista live.

### 2. `pass-store.ts`
- `startMission(id: string, mission?: Mission)`: folosește `mission ?? MISSIONS.find(...)`.
- `completeMission(id: string, opts?: { mission?: Mission; coins?: number })`:
  - `mission = opts?.mission ?? MISSIONS.find(...)`;
  - Beach, Coins! sunt `opts?.coins ?? mission.coins`;
  - eticheta din istoric: `Misiune live: ${title}` pentru id-urile care încep cu `live-`, `Misiune: ${title} (×2)` când `coins` e dublul lui `mission.coins`, altfel ca azi.
- Restul neschimbat (voucher-ul, `addPoints("mission", …)`).

### 3. Ecranul (`MissionsScreen`, `MissionList`, `MissionDetail`, `MissionPin`)
- **`MissionsScreen`:**
  - ia `useLiveMissions()`;
  - toate căutările `MISSIONS.find(...)` devin căutări în `[...liveMissions, ...MISSIONS]`;
  - misiunile live au pin pe hartă, ca celelalte;
  - dacă misiunea live selectată dispare (intervenția s-a încheiat), selecția se anulează.
- **`MissionList`:**
  - primește `liveMissions`, `liveInfo` și `loadStates`;
  - deasupra grupurilor de sponsori apare secțiunea **„Acum în festival”**, doar dacă există misiuni live;
  - fiecare rând live are:
    - insigna `Live` (punct roz care pulsează; cu `motion-reduce`, fără puls) și titlul;
    - sub titlu: `+{coins} Beach, Coins!`, `până la 23:30` și distanța, ca la celelalte;
    - `perk`, dacă există, ca a doua linie mică;
  - rândurile cu `done` nu apar.
- **Misiunile sponsorilor, după `loadStates`:**
  - `"bonus"`:
    - în listă, insigna `×2 acum`, iar suma afișată e dublă, `+40 Beach, Coins!`;
    - în detaliu, nota „Standul e liniștit acum: primești dublu.”;
    - la validare: `completeMission(id, { coins: mission.coins * 2 })`;
  - `"full"`:
    - în listă, insigna `Plin acum`, cu rândul estompat (`opacity-60`) și sortat după cele disponibile;
    - în detaliu, nota „E plin acum. Revino când scade aglomerația.”, iar butoanele de start și de validare sunt dezactivate;
  - `"normal"`: ca azi.
- **`MissionDetail`:**
  - primește `loadState` și, pentru live, `liveInfo`, pe lângă misiune;
  - pentru live, afișează textul (`description`), `perk` și „Până la 23:30”, iar validarea e GPS, ca la celelalte;
  - `startMission` și `completeMission` primesc `mission` când e live.
- **`MissionPin`:** prop nou `loadState`:
  - `"bonus"`: o pastilă mică `×2` în colțul din dreapta sus al pinului;
  - `"full"`: pinul gri, ca la `locked`;
  - pinii live au inelul pulsând pe culoarea primară.
- **Sumarul de sus** (disponibile / făcute) numără și misiunile live.

### 4. Test (`test/live-missions.test.ts`)
- `nextLoadState`:
  - `"normal"` → `0.25` dă `"bonus"`; `"bonus"` → `0.32` rămâne `"bonus"`; `"bonus"` → `0.4` dă `"normal"`;
  - `"normal"` → `0.9` dă `"full"`; `"full"` → `0.8` rămâne `"full"`; `"full"` → `0.7` dă `"normal"`;
  - `undefined` dă `"normal"`.
- `clock(1410)` dă `"23:30"`; `clock(1470)` dă `"00:30"`.
- `toCoins("Primești 185 de puncte după …")` conține `"185 Beach, Coins!"`; `toCoins("Primești 48 puncte")` dă `"Primești 48 Beach, Coins!"`.
- `liveMissionOf`:
  - quest activ spre `central-stage`: misiune cu `sponsorId: "nibiru"`, `coins = points`, `window: "până la …"`;
  - pont spre `sponsor-1`: `sponsorId: "orbit"`;
  - `pont-timp` sau `status: "done"` dă `null`.

## Criterii de acceptare
- [ ] Organizatorul deschis pe `/`, cu „Fan alături” pe `/app/misiuni`, scenariul pornit:
  - când în Rezultate apare „Quest la NIBIRU Central Stage”, la fan apare în aceeași secundă în „Acum în festival”, cu `+185 Beach, Coins!` și „până la 23:30”;
  - când e oprit sau expiră, dispare.
- [ ] Un pont spre un bar apare la fel. „Pont de revenire” (`pont-timp`, fără destinație) nu apare.
- [ ] Atingi misiunea live: harta arată drumul; ajungi (sau tragi „Tu” acolo), validezi GPS și primești exact `points` Beach, Coins!; în istoricul din Pass apare „Misiune live: …”.
- [ ] Standul Nova Bank, aproape gol: misiunea lui arată `×2 acum` și dă dublu. Un stand peste 85%: `Plin acum`, butoanele dezactivate. Insignele nu clipesc la prag.
- [ ] `/app/misiuni` deschis singur pe telefon (fără organizator) merge la fel, pe seara rulată local.
- [ ] Harta de pe `/app/misiuni` rămâne fluidă: ecranul nu se re-randează la fiecare 0,5 s, ci doar când se schimbă o stare.
- [ ] Fără „puncte” în textele afișate fanului; peste tot „Beach, Coins!”.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.

Date de test: niciuna nouă; datele vin din simulator.
