# T-051: Catalogul editabil (sponsori, misiuni, treasure hunt) ca sursă unică
Prioritate: P0 (baza pentru panoul de admin, T-052)
Scop: sponsorii, misiunile și treasure hunt-ul nu mai sunt constante citite direct, ci un catalog salvat în browser, pornit din datele demo. Orice schimbare făcută din panoul organizatorului (T-052) apare imediat în aplicația de fan deschisă în același browser („Fan alături”). Userul nu vede nicio diferență după acest task.

Fișiere permise:
- `src/components/catalog/catalog-store.ts` (nou)
- `src/data/hunt.ts` (doar tipul `Hunt` exportat; `HUNT` rămâne valoarea implicită)
- consumatorii, doar înlocuirea sursei: `src/components/home/HomeScreen.tsx`, `src/components/missions/HuntPanel.tsx`, `src/components/missions/live-missions.ts`, `src/components/missions/MissionDetail.tsx`, `src/components/missions/MissionList.tsx`, `src/components/missions/MissionPin.tsx`, `src/components/missions/MissionsScreen.tsx`, `src/components/pass/pass-store.ts`, `src/components/profile/achievements.ts`, `src/components/shop/OrderQrDialog.tsx`, `src/components/shop/OrdersScreen.tsx`
- `test/catalog-store.test.ts` (nou)

Nu atinge: `src/data/missions.ts` (rămâne sursa datelor demo), `src/data/quests.ts`, fișierele lui Marian.

## Specificație

### 1. `src/data/hunt.ts`
```ts
export interface Hunt { id: string; title: string; sponsorId: string; coins: number; hintCost: number; voucher: string; steps: HuntStep[] }
export const HUNT: Hunt = { …neschimbat… };
```

### 2. `src/components/catalog/catalog-store.ts`
Același model ca `pass-store.ts` (localStorage + `useSyncExternalStore`, `storage` event între ferestre, server snapshot = datele demo), cheia `fanpass:catalog:v1`.
```ts
export interface Catalog { sponsors: Sponsor[]; missions: Mission[]; hunt: Hunt }
export const DEMO_CATALOG: Catalog            // { sponsors: SPONSORS, missions: MISSIONS, hunt: HUNT }
export function getCatalog(): Catalog         // pentru cod fără React (pass-store, achievements, live-missions)
export function useCatalog(): Catalog         // pentru componente
export function sponsorOf(id: string): Sponsor  // din getCatalog(); dacă lipsește → sponsorul "nibiru" din DEMO_CATALOG

export function upsertSponsor(s: Sponsor): void
export function deleteSponsor(id: string): { ok: true } | { ok: false; reason: string } // refuză "nibiru" și sponsorii folosiți de vreo misiune sau de hunt: reason „Sponsorul are misiuni. Mută-le sau șterge-le întâi.” / „Sponsorul e la treasure hunt.” / „NIBIRU nu se poate șterge.”
export function upsertMission(m: Mission): void
export function deleteMission(id: string): void
export function setHunt(h: Hunt): void          // salvează și apelează resetHuntProgress() din pass-store
export function resetCatalog(): void            // înapoi la DEMO_CATALOG (șterge cheia)

export function newId(prefix: "s" | "m"): string // `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const SPONSOR_COLORS: { id: string; label: string; colorClass: string; fgClass: string }[]
// exact: roșu bg-danger/text-white, albastru bg-brand-blue/text-black, mov bg-brand-purple/text-white,
// auriu bg-brand-gold/text-black, verde bg-success/text-white, negru bg-foreground/text-background, roz bg-primary/text-primary-foreground

// Validări pure (folosite de formularele din T-052 și testate): întorc o listă de mesaje, goală dacă e valid.
export function validateSponsor(s: Sponsor, all: Sponsor[]): string[]
export function validateMission(m: Mission, sponsors: Sponsor[]): string[]
export function validateHunt(h: Hunt, sponsors: Sponsor[]): string[]
```
Reguli de validare (mesajele exact așa):
- sponsor: `name` 2–30 caractere („Numele are între 2 și 30 de caractere”); `short` 1–2 caractere, litere mari („Prescurtarea are 1–2 litere mari”); `short` unic între sponsori („Prescurtarea e deja folosită”); `tagline` max 60 („Descrierea scurtă are cel mult 60 de caractere”); `standPlaceId` null sau un id din `getLocations()` („Locul standului nu există pe hartă”).
- misiune: `title` 3–60 („Titlul are între 3 și 60 de caractere”); `sponsorId` existent („Alege un sponsor”); `placeId` din `getLocations()` („Alege un loc de pe hartă”); `coins` întreg 0–1000 („Recompensa e între 0 și 1.000 Beach, Coins!”); `description` 10–200 („Descrierea are între 10 și 200 de caractere”); `window` 1–30 („Intervalul are cel mult 30 de caractere”); `voucher` null sau 3–60.
- hunt: `title` 3–40; `sponsorId` existent; `coins` 0–1000; `hintCost` 0–200 („Indiciul costă între 0 și 200 Beach, Coins!”); `voucher` 3–60; 2–8 pași („Hunt-ul are între 2 și 8 pași”); fiecare pas: `clue` 10–200 (`Pasul ${n}: indiciul are între 10 și 200 de caractere`), `placeId` valid (`Pasul ${n}: alege un loc de pe hartă`), `radiusM` 40–200 (`Pasul ${n}: raza e între 40 și 200 m`).
- Citirea din localStorage: dacă JSON-ul e stricat sau lipsește un câmp, se folosește `DEMO_CATALOG` (fără crash).

### 3. `pass-store.ts`
- `export function resetHuntProgress(): void` → `hunt = INITIAL_HUNT` (păstrează restul stării).
- `MISSIONS.find` → `getCatalog().missions.find`; `HUNT` → `getCatalog().hunt` (citit în momentul apelului, nu la import); `sponsorOf` din catalog.

### 4. Consumatorii
Înlocuire 1:1, fără alte schimbări:
- componente React: `MISSIONS`/`SPONSORS`/`HUNT` → `const { missions, sponsors, hunt } = useCatalog()`; `sponsorOf` importat din `@/components/catalog/catalog-store`.
- `live-missions.ts`: în selector și în `liveMissionOf` folosește `getCatalog()` (misiunile pentru `loadSig`, sponsorii pentru stand); `useLiveMissions` primește în plus `useCatalog()` în dependențele lui `useMemo`, ca lista să se recalculeze când se schimbă catalogul.
- `achievements.ts`: `MISSIONS` → `getCatalog().missions`.
- `MissionsScreen`: `missions={MISSIONS}` → `missions={missions}` din `useCatalog()`.

### 5. Teste `test/catalog-store.test.ts`
- `DEMO_CATALOG` trece toate cele 3 validări fără erori.
- Câte un caz invalid pentru fiecare regulă de mai sus (mesajul exact).
- `deleteSponsor("nibiru")` și ștergerea unui sponsor cu misiuni sunt refuzate cu mesajul corect (folosește un mediu fără `window`: funcțiile lucrează pe starea din memorie).

## Criterii de acceptare
- [ ] Aplicația de fan arată și se comportă exact ca înainte (misiuni, hunt, shop, comenzi, profil).
- [ ] `git grep -n "from \"@/data/missions\"" -- src/components` nu mai găsește `MISSIONS` sau `SPONSORS` importate în afara `catalog-store.ts` (tipurile și `VALIDATION_LABEL`, `GPS_RADIUS_M` pot rămâne).
- [ ] Cu un JSON stricat în `localStorage["fanpass:catalog:v1"]`, aplicația pornește cu datele demo.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec.
