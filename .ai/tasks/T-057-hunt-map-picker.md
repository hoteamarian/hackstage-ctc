# T-057: Pașii hunt-ului aleși pe hartă
Prioritate: P1
Scop: în Organizator → Misiuni și hunt → Treasure hunt, fiecare pas are o hartă. Organizatorul dă click pe un pin ca să aleagă locul ascuns. Apoi dă click în altă parte ca să mute zona de căutare pe care o văd fanii, și vede imediat cercul exact ca la fan.

Fișiere permise:
- `src/components/organizer/content/HuntStepMap.tsx` (nou)
- `src/components/organizer/content/HuntEditor.tsx`
- `src/data/hunt.ts` (doar o funcție nouă, pură, `clampOffset`)
- `test/hunt-offset.test.ts` (nou)

Nu atinge: `MapBase.tsx`, `PinMarker.tsx`, `HuntZone.tsx` (doar le folosești), `catalog-store.ts`, aplicația de fan.

## Specificație

### 1. `clampOffset` în `src/data/hunt.ts`
```ts
/** Ține locul ascuns în zona de căutare: lungimea deplasării e cel mult 0,8 × raza; rotunjit la metru. */
export function clampOffset(offset: { dx: number; dy: number }, radiusM: number): { dx: number; dy: number };
```

### 2. `HuntStepMap.tsx` (nou)
```ts
interface HuntStepMapProps {
  step: { placeId: string; radiusM: number; offsetM: { dx: number; dy: number } };
  onChange: (patch: { placeId?: string; offsetM?: { dx: number; dy: number } }) => void;
}
```
- `MapBase` (`overlayRef`, `className="rounded-lg"`), în el:
  - toate locațiile din `getLocations()` ca `PinMarker` `size="sm"`; locul pasului e `selected`, celelalte au `className`/stil cu opacitate 0,7 (dacă `PinMarker` nu acceptă clasă, înfășoară-l într-un `div` cu `opacity-70`);
  - zona de căutare cu `HuntZone` (`zone = huntZone({ ...step, clue: "", validation: "qr" }, false)`, `stepIndex` = indexul pasului).
- Click pe un pin → `onChange({ placeId: id, offsetM: clampOffset(step.offsetM, step.radiusM) })` (`stopPropagation`).
- Click pe hartă (nu pe pin) → calculează punctul în procente din `overlayRef` (ca în `PinEditor.getPctFromPointer`), transformă diferența față de loc în metri (`MAP_WIDTH_M`, `MAP_HEIGHT_M`) și trimite `onChange({ offsetM: clampOffset({dx, dy}, step.radiusM) })`.
- Butoane mici sub hartă: `Zona centrată pe loc` → `offsetM {0,0}`. Și text `text-xs text-muted-foreground`: `Click pe un pin alege locul ascuns. Click în altă parte mută zona pe care o văd fanii.`
- Fără zoom (harta are lățimea cardului pasului).

### 3. `HuntEditor.tsx`
- În cardul fiecărui pas, sub rândul `Locul / Validare / Raza zonei (m)`: buton `outline` `Alege pe hartă` / `Ascunde harta` (toggle). Doar o hartă deschisă odată: starea `openMapKey: string | null` (cheia pasului).
- Select-ul `Locul` rămâne și e sincron cu harta (aceeași stare).
- Când se schimbă raza, `offsetM` se strânge cu `clampOffset` (locul rămâne în zonă).
- `offsetM` editat ajunge în `Hunt` la salvare (ca acum, prin `setHunt`).

### 4. Teste (`test/hunt-offset.test.ts`)
- `clampOffset({dx: 300, dy: 0}, 100)` → `{dx: 80, dy: 0}`.
- `clampOffset({dx: 30, dy: 40}, 100)` → neschimbat (50 ≤ 80).
- Direcția se păstrează la micșorare (`{dx: -300, dy: -400}`, 100 → `{dx: -48, dy: -64}`).

## Criterii de acceptare
- [ ] `Alege pe hartă` la pasul 2 → click pe pinul Roata panoramică → select-ul arată „Roata panoramică”, pinul e selectat, cercul se mută lângă el.
- [ ] Click lângă pin → cercul se mută acolo, dar locul rămâne mereu în cerc.
- [ ] `Salvează hunt-ul` → în aplicația de fan (același browser) zona pasului e exact cea din editor.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
