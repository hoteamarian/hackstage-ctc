# T-042: În misiuni intră doar quest-urile lansate de organizator, cu datele din analiză
Prioritate: P0
Scop: secțiunea „Acum în festival” din Misiuni arată doar quest-urile lansate din analiza organizatorului (nu ponturile). Fiecare quest spune de ce există acum: când l-a lansat echipa festivalului, cât de plină e destinația acum și câți fani au pornit deja.

Fișiere permise:
- `src/components/missions/live-missions.ts`
- `src/components/missions/MissionList.tsx`
- `src/components/missions/MissionDetail.tsx`
- `test/live-missions.test.ts`

Nu atinge: `src/store/`, `src/sim/`, `src/quests/`, `src/data/`, `pass-store.ts`, `RouteMap.tsx`, paginile organizatorului.

## Specificație

### 1. Doar quest-uri (`live-missions.ts`)
- `liveMissionOf(i)` întoarce `null` dacă `i.kind !== "quest"` (deci și pentru `"pont"`, nu doar pentru `"pont-timp"`). Restul condițiilor rămân (`status === "active"`, `to !== null`).
- În `useLiveMissions`, ambele filtre (`liveSig` și `active`) devin `i.status === "active" && i.to !== null && i.kind === "quest"`.
- Ponturile nu dispar din aplicație: rămân în tabul Organizator și pe hartă, cum sunt azi. Doar nu mai sunt misiuni.

### 2. Datele din analiză în `LiveInfo`
`LiveInfo` devine:
```ts
export interface LiveInfo {
  perk: string | null;
  endsAt: number;
  /** Minutul festivalului când organizatorul a lansat quest-ul. */
  startedAt: number;
  /** Ocuparea destinației acum, în procente rotunjite la 5 (0–100). null dacă zona lipsește din snapshot. */
  loadPct: number | null;
  /** Fani care au acceptat quest-ul (Intervention.accepted). */
  accepted: number;
}
```
(câmpul `kind` dispare; dacă e folosit undeva în cele 3 componente, scoate folosirea.)

- În selector, `liveSig` include pentru fiecare quest și `i.accepted` și ocuparea destinației rotunjită: `Math.round((zones[i.to]?.load ?? -1) * 20) * 5` (−5 înseamnă lipsă). Așa lista se re-randează doar când se schimbă cifrele afișate.
- În `useMemo`, `loadPct` se citește din `useFestival.getState().zones[i.to]?.load`, rotunjit la 5 (`Math.round(load * 20) * 5`, limitat la 0–100), `null` dacă lipsește.

### 3. Helper nou exportat `fansLabel(n: number): string`
- `0` → `"Fii primul care pornește"`
- `1` → `"Un fan a pornit deja"`
- `n % 100 === 0 || n % 100 >= 20` (n ≥ 20) → `"${n} de fani au pornit deja"`
- altfel → `"${n} fani au pornit deja"`
Numerele cu separator de mii prin `toLocaleString("ro-RO")`.

### 4. Lista (`MissionList.tsx`, secțiunea „Acum în festival”)
Sub rândul cu locul și distanța, un rând nou `text-xs text-muted-foreground tabular-nums`:
- cu ocupare: `Ocupare acum ${loadPct}%. ${fansLabel(accepted)}`
- fără ocupare: doar `fansLabel(accepted)`
Rândul cu `perk` rămâne sub el. Fără „·” (regula 11 din `docs/AUDIT-TEXT.md`).

### 5. Detaliul (`MissionDetail.tsx`)
Când `liveInfo` există, sub descriere (înainte de `perk`) un bloc mic `mt-2 rounded-lg bg-surface px-3 py-2 text-xs`:
- titlu `font-semibold`: `De ce acum`
- rând: `Lansat de echipa festivalului la ${clock(startedAt)}`
- rând (doar dacă `loadPct !== null`): `Ocupare acum la ${loc?.name ?? mission.placeId}: ${loadPct}%`
- rând: `fansLabel(accepted)`

### 6. Teste (`test/live-missions.test.ts`)
- Testul „maps sponsor-1 ponts to the orbit sponsor” devine: un `quest` cu `to: "sponsor-1"` → `sponsorId === "orbit"`.
- Test nou: un `pont` activ cu destinație → `liveMissionOf` întoarce `null`.
- Test nou pentru `fansLabel`: 0, 1, 7, 19, 20, 34, 101, 120.

## Criterii de acceptare
- [ ] În „Acum în festival” nu mai apare niciun pont (ex. redirecționări de la un bar aglomerat la alt bar); apar doar quest-urile active din tabul Organizator.
- [ ] Fiecare quest din listă are rândul „Ocupare acum X%. N fani au pornit deja” și cifrele se schimbă în timp ce simularea rulează.
- [ ] Detaliul unui quest arată blocul „De ce acum” cu ora lansării, ocuparea și fanii.
- [ ] Misiunile fixe (sponsori) nu se schimbă.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.

Date de test: nimic nou; se folosește simularea existentă.
