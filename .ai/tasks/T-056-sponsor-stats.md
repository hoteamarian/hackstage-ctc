# T-056: Cifre pe sponsor în tabelul de sponsori
Prioritate: P1 (după T-054)
Scop: în Organizator → Misiuni și hunt → Sponsori, fiecare sponsor are cifrele lui: câte misiuni are active acum, câți oameni sunt la stand, câte misiuni au terminat fanii și câte Beach, Coins! a dat. Organizatorul vede dintr-o privire ce aduce fiecare brand.

Fișiere permise:
- `src/components/organizer/content/sponsor-stats.ts` (nou)
- `src/components/organizer/content/SponsorsTable.tsx`
- `test/sponsor-stats.test.ts` (nou)

Nu atinge: `catalog-store.ts`, `pass-store.ts`, `src/store/`, `src/sim/`.

## Specificație

### 1. `sponsor-stats.ts` (nou, fără React)
```ts
export interface SponsorStats {
  missions: number;      // misiunile sponsorului din catalog
  activeNow: number;     // cele cu phaseOf(m, minute) === "active" (T-054)
  atStand: number | null; // oameni la stand acum: zones[standPlaceId].people, rotunjit; null fără stand sau dacă standul nu e zonă simulată
  done: number;          // misiunile sponsorului cu statusul "done" în Pass + 1 dacă e sponsorul hunt-ului și hunt.finished
  coinsGiven: number;    // suma mission.coins pentru cele "done" + hunt.coins dacă hunt-ul lui e terminat
}
export function sponsorStats(input: {
  sponsor: Sponsor;
  catalog: Catalog;
  minute: number;
  zones: Record<string, { people: number } | undefined>;
  statuses: Record<string, MissionStatus>;
  huntFinished: boolean;
}): SponsorStats;
```

### 2. `SponsorsTable.tsx`
- Citește: `useCatalog()`, `useFestival((s) => s.minute)`, `useFestival((s) => s.zones)`, `usePass()` (`missions`, `hunt`).
- Coloana `Misiuni` devine `Misiuni` cu textul `{activeNow} active din {missions}` (`tabular-nums`).
- Coloane noi, după `Misiuni`, aliniate la dreapta, `tabular-nums`:
  - `La stand acum`: `num(atStand)` sau `—`;
  - `Terminate`: `num(done)`;
  - `Beach, Coins! date`: `num(coinsGiven)`.
- Deasupra tabelului, `text-xs text-muted-foreground`: `Oamenii de la stand vin din simulator. Misiunile terminate și Beach, Coins! vin din aplicația de fan deschisă în același browser.`
- Pe ecran îngust tabelul are deja scroll orizontal (`DataTable`); verifică doar că nu se rupe.

### 3. Teste (`test/sponsor-stats.test.ts`)
- Un sponsor cu 2 misiuni (una activă la minutul dat, una care urmează), una `done` → `missions 2`, `activeNow 1`, `done 1`, `coinsGiven` = coins-ul ei.
- Sponsorul hunt-ului cu `huntFinished: true` → `done` și `coinsGiven` includ hunt-ul.
- Stand care nu e în `zones` → `atStand: null`.

## Criterii de acceptare
- [ ] Termini o misiune Kosmo Cola în aplicația de fan (același browser) → în tabel, la Kosmo Cola, `Terminate` crește cu 1 și `Beach, Coins! date` cu recompensa ei, fără refresh.
- [ ] `La stand acum` se schimbă odată cu simulatorul la sponsorii cu stand (Kosmo Cola, RevoPay, Mango Mobile).
- [ ] Pui o misiune pe pauză (T-054) → `active din` scade.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
