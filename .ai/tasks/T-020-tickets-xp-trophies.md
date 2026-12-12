# T-020: XP din bilete scanate, trofee mini-bilet pe festivaluri, quest-urile dau doar Beach, Coins!
Prioritate: P1
Scop: fanul primește XP doar când își scanează la intrare biletul la un festival NIBIRU 2027. Fiecare bilet scanat îi pune în Pass trofeul festivalului, un mini-bilet cu posterul de pe nibiru.net. Quest-urile și misiunile dau doar Beach, Coins!.

Fișiere permise:
- `src/data/festivals.ts` (creare)
- `src/data/pass.ts` (modificare: `PASS_START`)
- `src/components/pass/pass-store.ts` (modificare)
- `src/components/pass/TrophyTicket.tsx` (creare)
- `src/components/pass/TrophyGrid.tsx` (creare)
- `src/components/pass/TicketDialog.tsx` (creare)
- `src/components/pass/PassDemoTools.tsx` (modificare)
- `src/components/pass/PassScreen.tsx` (modificare)

Nu atinge: `public/**` (posterele sunt deja în `public/img/trophies/`), `src/components/shop/**`, `src/components/site-header.tsx`, `src/lib/**`, `src/components/map/**`, `package.json`. Fără librării noi, fără descărcări.

Specificație:

1. `src/data/festivals.ts`: cele 8 festivaluri NIBIRU 2027, cu datele de pe nibiru.net/events. Prețurile sunt cele ale primului val (catalogul eps) sau „De la” de pe site.
   - `export interface Festival { id: string; name: string; startDate: string; endDate: string; ticketName: string; priceLei: number | null; xp: number; poster: string }`
   - `export const FESTIVAL_XP = 1200`. Fiecare festival are `xp: FESTIVAL_XP` și `poster: \`/img/trophies/${id}.webp\``.
   - `export const FESTIVALS: Festival[]`, în ordinea asta (cronologic):

     | id | name | start | end | ticketName | priceLei |
     |---|---|---|---|---|---|
     | `beach-please-2027` | BEACH, PLEASE! 2027 | 2027-07-07 | 2027-07-11 | Bilet | null |
     | `galaxia-2027` | GALAXIA 2027 | 2027-07-15 | 2027-07-19 | Faza 1 | 539 |
     | `nebula-x-2027` | NEBULA X 2027 | 2027-07-22 | 2027-07-25 | Early Bird | 199 |
     | `rock-days-2027` | Rock Days 2027 | 2027-07-31 | 2027-08-02 | Faza 1 | 239 |
     | `k-pop-days-2027` | K-Pop Days 2027 | 2027-08-06 | 2027-08-08 | Faza 1 | 439 |
     | `stardust-2027` | STARDUST 2027 | 2027-08-13 | 2027-08-16 | Early Bird | 199 |
     | `popcorn-days-2027` | Popcorn Days 2027 | 2027-08-24 | 2027-08-26 | Bilet | 119 |
     | `retrograde-2027` | RETROGRADE 2027 | 2027-08-27 | 2027-08-30 | Acces anticipat membri | 469 |

   - Toate 8 scanate dau 9.600 XP. Nivelul 10 (8.100 XP) se atinge la al 7-lea festival.

2. `src/data/pass.ts`, `PASS_START` devine:
   - `tickets`: doar `galaxia-2027`, cumpărat și scanat (pornești cu un trofeu);
   - `coins: { amount: 40, label: "Bonus de bun venit" }`.

   XP-ul de start vine din intrarea „Bilet scanat: GALAXIA 2027” +1200: 1.200 XP, nivelul 4 (900–1.600). Intrarea „Check-in la intrare” dispare.

3. `pass-store.ts`:
   - Cheia devine `fanpass:pass:v2` (starea veche se ignoră).
   - `export interface Ticket { festivalId: string; code: string; boughtAt: number; scannedAt: number | null }`. `PassState` primește `tickets: Ticket[]` (dacă lipsește la citire, `[]`). Starea inițială are biletul GALAXIA (`code: "TK-GAL001"`, `boughtAt: 0`, `scannedAt: 0`) și intrările de XP și coins, cu id-uri fixe. Rămâne o constantă de modul.
   - `usePass()` întoarce în plus `tickets`.
   - `export function buyTicket(festivalId: string): Ticket | null`: `null` dacă festivalul nu există sau biletul există deja (un bilet pe festival). Altfel creează biletul, cu `code` = „TK-” + 6 caractere din `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`. Plata e simulată: soldul nu se schimbă.
   - `export function scanTicket(festivalId: string): { xp: number; levelUp: PassLevel | null } | null`: `null` dacă biletul nu există sau e deja scanat. Altfel pune `scannedAt: Date.now()`, apelează `addXp(festival.xp, \`Bilet scanat: ${festival.name}\`)` și întoarce XP-ul și `levelUp`.
   - `addXp` rămâne exportat, dar singurul care îl apelează e `scanTicket`.

4. `TrophyTicket.tsx`: mini-biletul (`{ festival: Festival; state: "earned" | "bought" | "locked"; size?: "sm" | "lg" }`):
   - sus, posterul: `<img src={festival.poster} alt={festival.name}>`, cu `aspect-[5/7] w-full object-cover`, colțurile de sus rotunjite (`rounded-t-lg`);
   - jos, cotorul: `bg-card border border-card-border border-t-0 rounded-b-lg px-2 py-1.5`, cu numele (`text-xs font-semibold line-clamp-1`) și `dateRange(startDate, endDate)` (`text-[11px] text-muted-foreground`);
   - între poster și cotor, linia perforată: `border-t border-dashed border-card-border`, plus două crestături (cercuri de 10 px, `bg-background`, poziționate absolut pe margini, pe jumătate în afară), ca la un bilet rupt;
   - `earned`: tot biletul are `ring-2 ring-brand-gold`, iar în colțul posterului apare o bulină aurie cu `Check`;
   - `bought`: posterul e color, iar în colț apare badge-ul „Bilet” (`bg-foreground text-background text-[10px]`);
   - `locked`: posterul are `grayscale opacity-40`, cu iconița `Lock` centrată peste;
   - `size="lg"` (în dialog): lățime fixă 160 px; `sm` (în grilă): `w-full`.

5. `TrophyGrid.tsx`: secțiunea „Trofee”, cu „{n} din 8” în dreapta titlului, unde `n` = biletele scanate.
   - Grilă cu 3 coloane (`grid-cols-3 gap-3`), câte un `TrophyTicket` pe festival, în ordinea din `FESTIVALS`.
   - Fiecare e un `button` care deschide `TicketDialog`.
   - Primește `onLevelUp` și îl dă mai departe.

6. `TicketDialog.tsx` (`{ festival: Festival | null; onClose: () => void; onLevelUp: (level: PassLevel) => void }`). Titlul e numele festivalului, iar descrierea: `dateRange(...)` și „+{num(xp)} XP la intrare”. Starea se citește la zi din `usePass().tickets`.
   - **fără bilet:** `TrophyTicket` `lg` `locked`, „{ticketName} · {num(priceLei)} lei” (fără preț când e `null`) și butonul „Cumpără bilet”, care apelează `buyTicket`. Sub buton, mic: „Plată simulată.”
   - **cumpărat, nescanat:** `QRCodeSVG` din `qrcode.react` (200 px, fundal alb, ca în `OrderQrDialog`) cu `NIBIRU-TICKET:{code}`, codul sub el și butonul „Scanează la intrare (demo poartă)”. La click: `scanTicket`, apoi `toast` „Trofeu nou: {name} · +{num(xp)} XP”; dacă vine `levelUp`, închide dialogul și apelează `onLevelUp(levelUp)`.
   - **scanat:** `TrophyTicket` `lg` `earned`, „Scanat · +{num(xp)} XP”, plus `dayTime(scannedAt)` dacă `scannedAt > 0`, și butonul „Gata”.

7. `PassDemoTools.tsx`:
   - scoate butoanele „+100 XP” și „+500 XP” și prop-ul `onLevelUp`;
   - păstrează „+50 Beach, Coins!” (în istoric: „Quest de test”) și „Resetează”;
   - textul cardului: „XP-ul vine din biletele scanate. Quest-urile dau Beach, Coins!.”

8. `PassScreen.tsx`: ordinea devine `LevelCard`, `TrophyGrid` (cu `onLevelUp={setLevelUp}`), `PassTrack`, `PassHistory`, cardul „Shop”, `PassDemoTools`.

Criterii de acceptare:
- [ ] Prima deschidere a `/pass`: Nivel 4 · Fan, „1.200 / 1.600 XP”, „40 Beach, Coins!”, „Trofee 1 din 8”. GALAXIA e color, cu ramă aurie; celelalte 7 sunt gri, cu lacăt.
- [ ] Mini-biletele au posterul sus, linia perforată cu crestături și cotorul cu numele și datele.
- [ ] Tap pe NEBULA X → „Early Bird · 199 lei”, „+1.200 XP la intrare”, „Cumpără bilet”. După cumpărare apare QR-ul, iar pe grilă trofeul e color, cu badge-ul „Bilet”.
- [ ] „Scanează la intrare (demo poartă)” → toast „Trofeu nou: NEBULA X 2027 · +1.200 XP”, apoi popup-ul „Level up!” cu nivelul 5 (2.400 XP) și „Presale cu 24 h înainte”. Trofeul are ramă aurie, „Trofee 2 din 8”.
- [ ] BEACH, PLEASE! arată „Bilet”, fără preț.
- [ ] Istoricul arată „Bilet scanat: NEBULA X 2027 · +1.200 XP”.
- [ ] Cu 7 festivaluri scanate: nivelul 10, Legend, iar în shop se aplică −15%.
- [ ] Pe `/pass` nu mai există niciun buton care dă XP direct; „+50 Beach, Coins!” nu schimbă XP-ul.
- [ ] Meniul de profil arată același nivel și XP.
- [ ] Reîncărcarea păstrează biletele și trofeele; „Resetează” revine la GALAXIA.
- [ ] Pe 390 px, grila cu 3 coloane încape, iar numele nu ies din cotor.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Date de test: `src/data/festivals.ts` și posterele din `public/img/trophies/` (8 fișiere `.webp`, 480 px lățime).

Raport: `.ai/reports/T-020-tickets-xp-trophies.md`.
