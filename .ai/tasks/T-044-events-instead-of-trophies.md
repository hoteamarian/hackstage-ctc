# T-044: „Evenimentele tale” în loc de trofee: scanezi biletul, evenimentul apare singur
Prioritate: P0
Scop: în Pass nu mai există grila de trofee cu postere blocate. Ca la „Călătoriile tale” din Booking, userul vede doar evenimentele la care a fost: apasă „Scanează biletul”, scanarea (simulată) adaugă automat evenimentul în listă și dă XP-ul.

Fișiere permise:
- `src/components/pass/pass-store.ts` (doar funcția nouă de mai jos)
- `src/components/pass/EventsSection.tsx` (nou)
- `src/components/pass/ScanTicketDialog.tsx` (nou)
- `src/components/pass/PassScreen.tsx`
- `src/components/home/HomeScreen.tsx` (doar tile-ul „Trofee”)
- șterse: `src/components/pass/TrophyGrid.tsx`, `src/components/pass/TicketDialog.tsx`, `src/components/pass/TrophyTicket.tsx`

Nu atinge: `src/data/festivals.ts`, posterele din `public/img/trophies/`, fișierele lui Marian.

## Specificație

### 1. `pass-store.ts`: `scanNextTicket`
```ts
export function scanNextTicket(): { festival: Festival; xp: number; levelUp: PassLevel | null } | null
```
- Alege primul festival din `FESTIVALS` (în ordinea din fișier) care nu are bilet cu `scannedAt !== null`.
- Dacă există deja un `Ticket` pentru el (cumpărat, nescanat), îi pune `scannedAt = Date.now()`; altfel adaugă un `Ticket` nou cu `code: generateCode("TK-", 6)`, `boughtAt = scannedAt = Date.now()`.
- Apoi `addXp(festival.xp, \`Bilet scanat: ${festival.name}\`)`, exact ca `scanTicket`.
- `null` dacă toate sunt scanate.
- `buyTicket` și `scanTicket` rămân (nu le mai folosește UI-ul, dar nu le ștergi).

### 2. `ScanTicketDialog.tsx`
Props: `{ open: boolean; onClose: () => void; onLevelUp: (level: PassLevel) => void }`. `Dialog` din `@/components/ui/dialog`.
- Titlu: `Scanează biletul`. Descriere: `Îndreaptă camera spre codul QR de pe bilet.`
- Corp: un „vizor” fals: pătrat `aspect-square w-full max-w-[260px] mx-auto rounded-2xl bg-foreground/90` cu 4 colțuri albe (borduri de 3px pe colțuri, 28px lungime) și o linie roz `bg-primary h-0.5` care urcă și coboară (animație CSS `animate-[scan_1.6s_ease-in-out_infinite_alternate]` cu `@keyframes scan` în același fișier prin `<style>` sau clasa Tailwind arbitrară; `motion-reduce:animate-none`). Iconița `QrCode` (lucide) în centru, `text-background/60 size-16`.
- Buton principal `Simulează scanarea`: apelează `scanNextTicket()`. La rezultat: `toast(\`${festival.name} a fost adăugat la evenimentele tale: +${num(xp)} XP\`)`, închide dialogul, iar dacă `levelUp` → `onLevelUp(levelUp)`.
- Dacă nu mai e niciun festival de scanat: butonul e dezactivat și textul de sub vizor e `Ai scanat toate biletele din demo`.

### 3. `EventsSection.tsx`
Props: `{ onLevelUp: (level: PassLevel) => void }`. Citește `tickets` din `usePass()`.
- Header ca la trofee (`text-section`): `Evenimentele tale`, în dreapta `${n} evenimente` (formă corectă: `1 eveniment`, `n evenimente`, `20 de evenimente` → folosește `count`/`plural` din `@/lib/format`), apoi butonul `Scanează biletul` (`Button` variant default, iconița `ScanLine`) care deschide `ScanTicketDialog`.
- Lista: doar biletele cu `scannedAt !== null`, cele mai recente primele. Fiecare rând e un `Card` orizontal `flex gap-3 p-3`:
  - stânga: posterul festivalului `w-16 aspect-[5/7] rounded-md object-cover` (`<img>` cu `eslint-disable-next-line @next/next/no-img-element`, ca în TrophyTicket);
  - dreapta: numele (`text-sm font-semibold`), `dateRange(startDate, endDate)` (`text-xs text-muted-foreground`), `Bilet scanat ${dayTime(scannedAt)}` (`text-xs text-muted-foreground`), iar jos o pastilă `+${num(xp)} XP` (`rounded-full bg-surface px-2 py-0.5 text-xs font-semibold`). Fără lacăt, fără grayscale.
- Gol: un `Card` cu iconița `Ticket` în `IconCircle` și textul `Încă niciun eveniment. Scanează biletul la intrare și evenimentul apare aici.`
- Pe desktop (`lg`) lista e pe 2 coloane (`grid gap-3 lg:grid-cols-2`), pe telefon una.

### 4. `PassScreen.tsx`
- `<TrophyGrid … />` → `<EventsSection onLevelUp={setLevelUp} />`. `tickets` nu mai e nevoie din `usePass` dacă nu e folosit.

### 5. `HomeScreen.tsx` (tile-ul de Pass)
- `title`: `Evenimentele tale: ${attended}` unde `attended` = numărul de bilete scanate.
- `subtitle`: dacă `attended > 0` → `Ultimul: ${numele festivalului scanat cel mai recent}`, altfel `Scanează biletul la intrare`.
- Scoate `nextFestival` dacă nu mai e folosit.

## Criterii de acceptare
- [ ] În Pass nu mai apare nicio grilă de postere și niciun lacăt.
- [ ] „Scanează biletul” → „Simulează scanarea” adaugă BEACH, PLEASE! 2027 în listă, cu poster, date, ora scanării și +1.250 XP; XP-ul crește în LevelCard.
- [ ] A doua scanare adaugă GALAXIA 2027 deasupra; după toate 8, butonul e dezactivat.
- [ ] Fără bilete scanate apare starea goală.
- [ ] Tile-ul din `/app` arată „Evenimentele tale: N”.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec; `/app/pass` și `/app` răspund 200.
