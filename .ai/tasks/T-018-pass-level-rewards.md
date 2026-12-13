# T-018: Pass-ul: nivel, XP, Beach, Coins!, recompense pe niveluri, level up
Prioritate: P1
Scop: pe `/pass` fanul își vede nivelul, bara de XP, soldul de Beach, Coins!, recompensele pe niveluri (revendică ce a deblocat), istoricul, și primește un popup „Level up!” când trece de un nivel.

Fișiere permise:
- `src/data/pass.ts` (creare)
- `src/components/pass/pass-store.ts` (creare)
- `src/components/pass/LevelCard.tsx` (creare)
- `src/components/pass/PassTrack.tsx` (creare)
- `src/components/pass/PassHistory.tsx` (creare)
- `src/components/pass/LevelUpDialog.tsx` (creare)
- `src/components/pass/PassDemoTools.tsx` (creare)
- `src/components/pass/PassScreen.tsx` (modificare)

Nu atinge: `src/lib/data/**` și `data/**` (codul vechi de la T-001, anulat; nu-l importa), `src/components/map/**`, `src/components/ping/**`, `src/components/chat/**`, `src/components/nav.ts`, `src/components/ui/**`, `package.json`. Fără librării noi.

Specificație:

**Moneda se scrie peste tot exact „Beach, Coins!”** (cu virgulă și semnul exclamării). Fără „puncte”, fără „Beach Coins”, fără „coins”.

1. `src/data/pass.ts` (date fictive):
   - `export interface PassLevel { level: number; xpRequired: number; tier: "Fan" | "Insider" | "Legend"; perk: string | null }`
   - `export const PASS_LEVELS: PassLevel[]`: 10 niveluri, `xpRequired = 100 * (level - 1) ** 2` (0, 100, 400, 900, 1600, 2500, 3600, 4900, 6400, 8100). Tier: 1–4 „Fan”, 5–9 „Insider”, 10 „Legend”. `perk`: nivelul 5 „Presale cu 24 h înainte”, nivelul 10 „−15% la shop”, restul `null`.
   - `export type PassRewardType = "coins" | "perk" | "item"`
   - `export interface PassReward { id: string; level: number; type: PassRewardType; coins: number; label: string }` (`coins` = 0 când `type` nu e `"coins"`).
   - `export const PASS_REWARDS: PassReward[]`, exact:
     - `r2`, nivel 2, coins 50, „50 Beach, Coins!”
     - `r3`, nivel 3, perk, „Acces rapid la Barul Solar”
     - `r4`, nivel 4, coins 100, „100 Beach, Coins!”
     - `r5`, nivel 5, perk, „Presale cu 24 h înainte”
     - `r6`, nivel 6, coins 150, „150 Beach, Coins!”
     - `r7`, nivel 7, item, „Șapcă Solaris Waves”
     - `r8`, nivel 8, coins 200, „200 Beach, Coins!”
     - `r9`, nivel 9, item, „Tricou Nibiru Crew”
     - `r10`, nivel 10, perk, „Acces Legend Lounge”
   - `export const PASS_START = { xp: { amount: 1500, label: "Check-in la intrare" }, coins: { amount: 40, label: "Bonus de bun venit" } }`.
   - `export function levelOf(xp: number): PassLevel`: cel mai mare nivel cu `xpRequired <= xp`.
   - `export function nextLevelOf(xp: number): PassLevel | null`: nivelul următor, `null` la nivelul 10.

2. `src/components/pass/pass-store.ts`: același tipar ca `src/components/ping/ping-store.ts` (localStorage + `useSyncExternalStore` + evenimentul `storage`, ca să se sincronizeze între file).
   - Cheie: `fanpass:pass:v1`.
   - `export type PointsSource = "quest" | "clue" | "puzzle" | "offer" | "mission" | "pass"` (primele 4 sunt cele din store-ul lui Marian; la integrare se unesc).
   - `export interface PassEntry { id: string; kind: "xp" | "coins"; amount: number; label: string; at: number }` (`at` = `Date.now()`, `amount` poate fi negativ doar la coins).
   - Stare: `{ entries: PassEntry[]; claimed: string[] }`. Starea inițială (și cea de pe server) are 2 intrări din `PASS_START`, cu `at: 0` și id-uri fixe `start-xp` și `start-coins`, și `claimed: []`. Starea de pe server trebuie să fie același obiect la fiecare apel (constantă de modul), altfel `useSyncExternalStore` intră în buclă.
   - `export function usePass(): { xp: number; coins: number; level: PassLevel; next: PassLevel | null; entries: PassEntry[]; claimed: string[] }`: `xp` și `coins` sunt sumele intrărilor; `entries` sortate de la cea mai nouă.
   - `export function addXp(amount: number, label: string): { levelUp: PassLevel | null }`: adaugă intrarea; `levelUp` = noul nivel dacă `levelOf` a crescut, altfel `null`. `amount` trebuie să fie > 0, altfel nu face nimic și întoarce `{ levelUp: null }`.
   - `export function addPoints(source: PointsSource, amount: number, label: string): void`: singura cale prin care se schimbă soldul de Beach, Coins! (aceeași semnătură ca `addPoints` al lui Marian; la integrare se înlocuiește cu al lui). `source` nu se salvează deocamdată.
   - `export function claimReward(id: string): boolean`: întoarce `false` dacă recompensa nu există, e deja revendicată sau nivelul ei e mai mare decât nivelul curent. Altfel o pune în `claimed`, iar la `type === "coins"` apelează `addPoints("pass", reward.coins, \`Pass, nivelul ${reward.level}\`)`. Întoarce `true`.
   - `export function resetPass(): void`: revine la starea inițială.

3. `LevelCard.tsx` (antetul paginii, după modelul din artefactul „Misiuni și treasure hunt pe harta Nibiru”):
   - fundal `bg-foreground text-background`, `rounded-2xl p-5`;
   - rândul de sus: „Nivel {n}” mare, iar tier-ul („Fan” / „Insider” / „Legend”) ca etichetă mică lângă;
   - în dreapta: soldul, cu un cerc auriu de 12 px în față, apoi `num(coins)` și „Beach, Coins!” (helper-ul `num` din `src/lib/format.ts`);
   - bara de XP (h-2, rotunjită) de la `xpRequired` al nivelului curent la cel al nivelului următor; umplerea are `transition-[width] duration-700`;
   - sub bară: „{num(xp)} / {num(next.xpRequired)} XP”, iar la nivelul 10, „Nivel maxim · {num(xp)} XP”;
   - dacă nivelul următor are `perk`, rândul mic de sub bară: „La nivelul {n}: {perk}”.

4. `PassTrack.tsx` (titlu de secțiune „Recompense pe pass”): listă verticală cu nivelurile 2–10. Pe fiecare rând, numărul nivelului într-un cerc, label-ul recompensei și, în dreapta, starea:
   - nivel neatins: rândul `opacity-50`, iconița `Lock` (lucide) și textul „{num(xpRequired)} XP”;
   - atins și nerevendicat: butonul „Revendică” (`Button` din `src/components/ui/button.tsx`). La click, `claimReward`; dacă întoarce `true`, apare `toast` din `sonner`: „Ai revendicat: {label}”;
   - revendicat: iconița `Check` și textul „Revendicat”.
   - Rândul nivelului curent are un chenar evidențiat (`ring-2 ring-primary`).

5. `PassHistory.tsx` (titlu „Istoric”): ultimele 5 intrări din `entries`, fiecare rând cu label-ul în stânga și, în dreapta, „+{amount} XP” sau „+{amount} Beach, Coins!” (la sume negative, „−”). Sub listă, dacă sunt mai mult de 5 intrări, un buton text „Tot istoricul” care le arată pe toate (stare locală).

6. `LevelUpDialog.tsx`: `{ level: PassLevel | null; onClose: () => void }`. Când `level` nu e `null`, folosește `Dialog` din `src/components/ui/dialog.tsx`:
   - titlu: „Level up!”;
   - text: „Ai ajuns la nivelul {n}.”;
   - dacă la acest nivel există o recompensă în `PASS_REWARDS`: „Recompensă nouă pe pass: {label}”;
   - dacă `perk` nu e `null`: „Deblocat: {perk}”;
   - buton „Super”, care închide dialogul;
   - confetti: 24 de bucăți mici, colorate, animate cu `motion/react` (cad de sus în jos în ~1,5 s, apoi dispar); fără confetti dacă `useReducedMotion()` e `true`;
   - fără alte librării.

7. `PassDemoTools.tsx` (card la finalul paginii, titlu „Demo”, text mic „Pentru prezentare: misiunile vin într-un task separat.”). Butoane:
   - „+100 XP”: `addXp(100, "Misiune de test")`;
   - „+500 XP”: `addXp(500, "Quest de test")`;
   - „+50 Beach, Coins!”: `addPoints("mission", 50, "Misiune de test")`;
   - „Resetează”: `resetPass()`.

   Componenta primește `onLevelUp: (level: PassLevel) => void` și îl apelează când `addXp` întoarce `levelUp`. La fiecare buton de XP sau coins apare un `toast` scurt: „+100 XP” etc.

8. `PassScreen.tsx`: păstrează semnătura și containerul. Ordinea, de sus în jos: `h1` „Fan Pass”, `LevelCard`, `PassTrack`, `PassHistory`, cardul „Shop” (rămâne gol, cu textul „Ce iei cu Beach, Coins!. Vine în curând.”), `PassDemoTools`. Ține `levelUp` în `useState<PassLevel | null>(null)` și randează `LevelUpDialog`. Popup-ul apare **doar** din `onLevelUp`, nu din observarea stării (altfel apare la hidratare sau la schimbări din altă filă).

Criterii de acceptare:
- [ ] Prima deschidere a `/pass`: Nivel 4 · Fan, bara aproape plină, „1.500 / 1.600 XP”, „La nivelul 5: Presale cu 24 h înainte”, „40 Beach, Coins!”.
- [ ] În listă, nivelurile 2–4 au „Revendică”, iar 5–10 sunt blocate și arată XP-ul necesar.
- [ ] „Revendică” la nivelul 2 → toast, rândul devine „Revendicat”, soldul crește la 90, iar în istoric apare „Pass, nivelul 2 · +50 Beach, Coins!”.
- [ ] „+100 XP” → toast „+100 XP”, apoi popup-ul „Level up!” cu nivelul 5, „Presale cu 24 h înainte” și confetti; după „Super”, nivelul 5 are „Revendică”.
- [ ] Reîncărcarea paginii păstrează tot și nu deschide popup-ul.
- [ ] Cu `/pass` deschis în două file, un click într-una apare și în cealaltă, fără popup acolo.
- [ ] „Resetează” readuce starea de la început.
- [ ] Nivelul 10 (8.100 XP) arată „Nivel maxim”, fără erori.
- [ ] Pe 390 px lățime, nimic nu iese din ecran, iar butoanele au cel puțin 44 px înălțime.
- [ ] Pe ecran, moneda apare doar ca „Beach, Coins!”: nicăieri „puncte”, „Beach Coins” (fără virgulă) sau „coins” singur.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Date de test: doar cele din `src/data/pass.ts`.

Raport: `.ai/reports/T-018-pass-level-rewards.md`.
