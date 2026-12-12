# T-021: Misiuni pe hartă (Beach, Coins!, validare cu QR, cod, GPS sau quiz)
Prioritate: P0
Scop: în tab-ul Misiuni, fanul vede pe harta oficială misiunile sponsorilor fictivi și ale NIBIRU, merge până la una pe alei, o validează (QR, cod de la staff, GPS sau quiz) și primește Beach, Coins!. Misiunile nu dau XP. Modelul e artefactul „Misiuni și treasure hunt pe harta Nibiru”, dar pe harta noastră reală.

Fișiere permise:
- `src/data/missions.ts` (creare)
- `src/components/pass/pass-store.ts` (modificare: progresul misiunilor și vârsta)
- `src/components/missions/MissionsScreen.tsx` (creare)
- `src/components/missions/MissionPin.tsx` (creare)
- `src/components/missions/MissionList.tsx` (creare)
- `src/components/missions/MissionDetail.tsx` (creare)
- `src/components/missions/MissionValidation.tsx` (creare)
- `src/components/missions/RewardDialog.tsx` (creare)
- `src/app/missions/page.tsx` (creare)

Nu atinge: `src/components/map/**` (le folosești doar prin import: `RouteMap`, `useChaseWalk`, `getLocation`, `getLocations`, `distanceM`), `src/data/map*.{ts,json}`, `src/components/shop/**`, `src/components/site-header.tsx`, `src/components/nav.ts`, `package.json`. Fără librării noi. Sponsorii sunt doar cei fictivi din `src/data/map-catalog.ts`; nicio marcă reală.

Specificație:

1. `src/data/missions.ts`:
   - `export type Validation = "qr" | "staff" | "gps" | "quiz"`
   - `export interface Sponsor { id: string; name: string; short: string; colorClass: string }`. Exact:
     - `orbit`, „Orbit Cola”, „OC”, `bg-danger`;
     - `nova`, „Nova Bank”, „NB”, `bg-brand-blue`;
     - `lunar`, „Lunar Mobile”, „LM”, `bg-brand-purple`;
     - `nibiru`, „NIBIRU”, „N”, `bg-primary`.
   - `export interface Mission { id: string; sponsorId: string; title: string; placeId: string; validation: Validation; coins: number; window: string; description: string; adultOnly: boolean }`
   - `export const MISSIONS: Mission[]`, exact (`placeId` din `MAP_CATALOG`):

     | id | sponsor | title | placeId | validation | coins | window | adultOnly |
     |---|---|---|---|---|---|---|---|
     | `orbit-refill` | orbit | Refill cu pahar reutilizabil | `sponsor-1` | qr | 20 | toată ziua | nu |
     | `nova-quiz` | nova | Quiz la standul Nova Bank | `sponsor-2` | quiz | 25 | toată ziua | nu |
     | `lunar-test` | lunar | Testează telefonul de festival | `sponsor-3` | staff | 25 | 12:00–22:00 | nu |
     | `lunar-roata` | lunar | Poză de sus | `roata` | gps | 30 | toată ziua | nu |
     | `orbit-dance` | orbit | Dance-off la Central Stage | `central-stage` | staff | 40 | 18:00–23:00 | nu |
     | `nibiru-planete` | nibiru | Noaptea la planete | `muzeul-planetelor` | gps | 15 | după 22:00 | nu |
     | `nibiru-hype` | nibiru | Toboganele de la Hype Play | `hype-play` | gps | 20 | 10:00–20:00 | nu |
     | `nibiru-toast` | nibiru | Toast la Berărie | `beraria` | qr | 20 | 18+ | da |

   - Descrierile, câte o frază (exact):
     - `orbit-refill`: „Adu paharul reutilizabil la refill și scanează QR-ul de pe tejghea.”
     - `nova-quiz`: „Trei întrebări rapide. Ai nevoie de 2 răspunsuri corecte.”
     - `lunar-test`: „Fă o poză cu telefonul de test de la stand. Staff-ul îți dă codul.”
     - `lunar-roata`: „Urcă în roata panoramică. Check-in-ul se face când ajungi la roată.”
     - `orbit-dance`: „Intră în dance-off-ul din fața scenei. Juriul îți dă codul.”
     - `nibiru-planete`: „Vino la Muzeul Planetelor seara, când planetele sunt luminate.”
     - `nibiru-hype`: „Coboară pe un tobogan la Hype Play. Check-in când ajungi acolo.”
     - `nibiru-toast`: „Doar 18+. Ciocnește un pahar la Berărie și scanează QR-ul de la bar.”
   - `export const STAFF_CODE = "4821"`, `export const GPS_RADIUS_M = 25`.
   - `export const QUIZ: { q: string; options: string[]; correct: number }[]`, exact:
     - „Ce primești din misiuni?”: [„XP”, „Beach, Coins!”, „Bilete gratuite”], corect 1;
     - „Ce îți aduce XP în Fan Pass?”: [„Biletele scanate la festivaluri”, „Misiunile”, „Cumpărăturile din shop”], corect 0;
     - „Unde ridici o comandă din shop?”: [„La locul scris pe comandă”, „La intrare”, „Prin curier”], corect 0.
   - `export const VALIDATION_LABEL: Record<Validation, string>`: qr „Scanezi QR”, staff „Cod de la staff”, gps „Check-in GPS”, quiz „Quiz”.

2. `pass-store.ts`:
   - `PassState` primește `missions: Record<string, "started" | "done">` (inițial `{}`) și `adult: boolean` (inițial `true`). La citire, câmpurile lipsă primesc aceste valori. Cheia rămâne `fanpass:pass:v3`.
   - `usePass()` întoarce în plus `missions` și `adult`.
   - `export function startMission(id: string): void`: pune `"started"` (doar dacă nu e deja `"done"`).
   - `export function completeMission(id: string): number`: dacă misiunea există și nu e `"done"`, pune `"done"` și apelează `addPoints("mission", coins, \`Misiune: ${title}\`)`; întoarce `coins`. Altfel întoarce 0. **Fără XP.**
   - `export function setAdult(adult: boolean): void`.
   - `resetPass()` golește și misiunile, iar `adult` revine la `true` (deja, prin `INITIAL_STATE`).

3. `MissionsScreen.tsx` (`"use client"`, `export function MissionsScreen({ className }: { className?: string } = {})`):
   - același container ca `MapScreen`: `relative h-[calc(100dvh-var(--demo-band-h)-4rem-var(--tabbar-h))] w-full`, plus `className`;
   - „Tu” pornește de la `getLocation("intrare-nord")`, ca în `MapScreen`. Poziția se ține în `useState`; atingerea hărții (`onMapClick`) mută „Tu” acolo, ca în `MapScreen`;
   - `const walk = useChaseWalk(start, chaseTarget)`, unde `chaseTarget` = locul misiunii alese sau `null`;
   - `RouteMap` cu `from={walk.pos}`, `fill`, `initialView="map"`, `collapsible`, `target` = misiunea aleasă (`RouteTarget`: `key` = id-ul misiunii, `name` = numele locului, `x`/`y` ale locului, `marker` = `MissionPin` selectat), `extraMarkers` = câte un `MissionPin` pentru fiecare misiune (fără cea aleasă, care e deja `target`), `cardBody` = `MissionList` sau `MissionDetail`;
   - fără `onPrimaryAction` pe card: butoanele sunt în `MissionDetail`;
   - ține `selectedId: string | null`. Tap pe un pin sau pe un rând din listă îl alege; „← Toate misiunile” îl golește și oprește mersul;
   - când vine o recompensă, deschide `RewardDialog`.

4. `MissionPin.tsx` (`{ mission; x; y; selected; done; locked; onSelect }`): `button` absolut, cu `style={{ left: \`${x}%\`, top: \`${y}%\` }}`, `-translate-x-1/2 -translate-y-1/2`, `data-map-ui` (altfel tap-ul mută „Tu”), cel puțin 44×44 px pentru atingere (cercul vizibil e 32 px):
   - cerc cu culoarea sponsorului și `short` alb;
   - `done`: cerc `bg-muted text-muted-foreground`, cu iconița `Check`;
   - `locked` (`adultOnly` și `adult === false`): cerc `bg-muted`, cu „18+”;
   - `selected`: `ring-4 ring-brand-gold`;
   - misiunile încă nefăcute și deblocate au un halo care pulsează (`animate-ping` pe un cerc din spate, `opacity-40`), oprit la `motion-reduce`.

5. `MissionList.tsx` (cardul, când nu e aleasă nicio misiune):
   - titlu „Misiuni pe hartă”, apoi „{n} disponibile · {m} făcute” (`text-small text-muted-foreground`);
   - rânduri (nu carduri), câte unul pe misiune: bulina sponsorului, titlul, „{nume loc} · {distanța în m de la Tu} m” și, în dreapta, „+{coins} Beach, Coins!”. Cele făcute sunt `opacity-50`, cu `Check`; cele blocate au „18+”. Sortate: disponibile, după distanță, apoi blocate, apoi făcute;
   - la final, rândul „Vârsta în demo” cu un `Segmented` (`src/components/ui/segmented.tsx`): „18+” / „sub 18”, legat la `setAdult`.

6. `MissionDetail.tsx` (`{ mission; walk; distanceM; status; onBack; onReward }`):
   - „← Toate misiunile”;
   - chip-uri: sponsorul (fundalul sponsorului), `VALIDATION_LABEL[validation]`, `window`;
   - titlul (`text-h3`), „{nume loc} · {distanța} m · {minute} min pe jos” (cu `pathWalkMinutes` și `findPath` din `pathfinding`, sau `walkMinutes` din `src/data/map.ts` dacă e mai simplu), apoi descrierea;
   - recompensa: „+{coins} Beach, Coins!”;
   - butoane, după stare:
     - blocată (18+): „Disponibilă doar pentru 18+”, dezactivat;
     - făcută: „Făcută”, dezactivat, cu `Check`;
     - nepornită: „Pornește misiunea” → `startMission`;
     - pornită: butonul „Mergi până acolo” / „Oprește” (`walk.begin` / `walk.stop`), apoi `MissionValidation`.

7. `MissionValidation.tsx` (`{ mission; distanceM; onDone }`), după `validation`:
   - **qr:** un pătrat întunecat de 150 px, cu chenar alb și o linie roz care urcă și coboară (animație CSS, oprită la `motion-reduce`), apoi butonul „Simulează scanarea QR” → `onDone`;
   - **staff:** „Introdu codul de la staff (în demo: 4821)”, 4 câmpuri de o cifră (`inputMode="numeric"`, `maxLength={1}`, focusul trece singur la următorul, Backspace se întoarce), apoi butonul „Validează codul”, activ doar când codul e `STAFF_CODE`;
   - **gps:** distanța mare (`text-h2`), „{d} m”, live din `distanceM`; sub ea: „Ești în rază” când `d <= GPS_RADIUS_M`, altfel „Apropie-te la 25 m”; butonul „Sunt aici”, activ doar în rază;
   - **quiz:** cele 3 întrebări din `QUIZ`, fiecare cu opțiunile ca butoane de selecție (cel puțin 44 px). „Trimite răspunsurile” e activ când toate au răspuns. Sub 2 corecte: „{k} din 3 corecte. Mai încearcă.” (se poate reîncerca); cu 2 sau mai multe: `onDone`.
   - `onDone` → în `MissionsScreen`: `completeMission(id)`, iar dacă întoarce > 0, `RewardDialog`.

8. `RewardDialog.tsx` (`{ reward: { title: string; coins: number } | null; onClose }`): `Dialog`, titlul = titlul misiunii, textul „Misiune validată.”, „+{coins} Beach, Coins!” mare, butonul „Super”. Confetti ca în `LevelUpDialog` (copiază abordarea, nu o importa), oprit la `useReducedMotion`.

9. `src/app/missions/page.tsx`: componentă de server, `metadata.title = "Misiuni · Fan Pass · NIBIRU"`, randează `<MissionsScreen />`.

Criterii de acceptare:
- [ ] `/missions` se deschide (200), iar tab-ul „Misiuni” din meniu e activ. Harta arată cele 8 pini de misiune, cu halo, plus „Tu” la intrarea nord.
- [ ] Lista arată „8 disponibile · 0 făcute”, sortată după distanță.
- [ ] Tap pe pinul Orbit Cola → detaliul, cu ruta pe alei de la „Tu”. „Pornește misiunea”, apoi „Simulează scanarea QR” → dialogul „+20 Beach, Coins!” cu confetti. Pinul devine gri, cu bifă, iar lista arată „1 făcute”.
- [ ] Pe `/pass`, soldul a crescut cu 20, XP-ul nu s-a schimbat, iar în istoric apare „Misiune: Refill cu pahar reutilizabil · +20 Beach, Coins!”.
- [ ] Misiunea de la roată (GPS): „Sunt aici” e dezactivat departe. „Mergi până acolo” îl duce pe „Tu” pe alei, distanța scade live, iar sub 25 m butonul se activează.
- [ ] Codul: 4821 validează, alt cod nu activează butonul.
- [ ] Quiz-ul: cu 1 răspuns corect arată „1 din 3 corecte. Mai încearcă.”, cu 2 sau 3 validează.
- [ ] „sub 18” blochează „Toast la Berărie” (pin și rând cu „18+”, buton dezactivat).
- [ ] O misiune făcută nu se poate valida a doua oară.
- [ ] Tap pe un pin de misiune nu mută „Tu”; tap pe hartă în afara pinilor îl mută.
- [ ] „Resetează” (din meniul de profil) readuce toate misiunile la nepornite.
- [ ] Pe 390 px și pe iPhone, pinii și butoanele au cel puțin 44 px, iar cardul se glisează ca pe `/map`.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Date de test: `src/data/missions.ts`.

Raport: `.ai/reports/T-021-missions.md`.
