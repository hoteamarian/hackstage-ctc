# T-022: Treasure hunt cu zone pe hartă și cald/rece
Prioritate: P0
Depinde de: T-021 (refolosește `MissionsScreen`, `MissionValidation`, `RewardDialog`).
Scop: în ecranul de misiuni apare și „Treasure hunt”: un lanț de 4 indicii prin festival. Fiecare indiciu arată pe hartă o zonă, nu locul exact; fanul caută cu indicatorul cald/rece, validează locul și deblochează pasul următor. La final primește Beach, Coins!, fără XP.

Fișiere permise:
- `src/data/hunt.ts` (creare)
- `src/components/pass/pass-store.ts` (modificare: progresul hunt-ului)
- `src/components/missions/MissionsScreen.tsx` (modificare)
- `src/components/missions/MissionValidation.tsx` (modificare: primește `validation` în loc de `mission`)
- `src/components/missions/MissionDetail.tsx` (modificare, doar ca să se potrivească noua semnătură a `MissionValidation`)
- `src/components/missions/HuntPanel.tsx` (creare)
- `src/components/missions/HuntZone.tsx` (creare)
- `src/app/hunts/page.tsx` (creare)

Nu atinge: `src/components/map/**` (doar import: `RouteMap`, `useChaseWalk`, `HotColdMeter`, `getLocation`), `src/data/map*`, `src/components/nav.ts` (`/hunts` e deja în meniul de profil), `package.json`. Fără librării noi.

Specificație:

1. `src/data/hunt.ts`:
   - `export interface HuntStep { clue: string; placeId: string; validation: Validation; radiusM: number; offsetM: { dx: number; dy: number } }`. `Validation` se importă din `src/data/missions.ts`.
   - `export const HUNT = { id: "comoara-planetelor", title: "Comoara planetelor", sponsorId: "lunar", coins: 200, hintCost: 20, steps: HuntStep[] }`. Pașii, exact:
     1. „Planetele nu se învârt aici în jurul Soarelui, ci în jurul tău. Caut-o pe cea cu inele.” · `muzeul-planetelor` · qr · 120 m · offset (60, −50)
     2. „Ai văzut planetele de jos. Acum urcă să vezi tot festivalul de sus.” · `roata` · gps · 100 m · offset (−45, 40)
     3. „Unde e cel mai mult zgomot la noapte? Pe scena cea mare din dreapta hărții.” · `central-stage` · staff · 110 m · offset (−50, 55)
     4. „Comoara e acolo unde se râde. Caută scena de stand-up.” · `the-fool` · qr · 90 m · offset (40, −35)
   - `export function huntZone(step: HuntStep, hint: boolean): { x: number; y: number; rxPct: number; ryPct: number }`:
     - centrul zonei = locul + offset, convertit în procente: `dx / MAP_WIDTH_M * 100`, `dy / MAP_HEIGHT_M * 100` (din `src/data/map.ts`);
     - cu `hint`, centrul se mută la jumătatea drumului spre loc, iar raza se înjumătățește;
     - `rxPct = radiusM / MAP_WIDTH_M * 100`, `ryPct = radiusM / MAP_HEIGHT_M * 100`.
     - Locul rămâne mereu în zonă (offset-ul e mai mic decât raza).

2. `pass-store.ts`:
   - `PassState` primește `hunt: { started: boolean; step: number; hint: boolean; finished: boolean }`, inițial `{ started: false, step: 0, hint: false, finished: false }`; la citire, lipsa înseamnă valoarea inițială.
   - `usePass()` întoarce și `hunt`.
   - `export function startHunt(): void`.
   - `export function buyHuntHint(): boolean`: `false` dacă hint-ul e deja folosit pe pasul curent sau soldul e sub `HUNT.hintCost`. Altfel pune `hint: true` și apelează `addPoints("clue", -HUNT.hintCost, "Treasure hunt: indiciu extra")`.
   - `export function advanceHunt(): { finished: boolean; coins: number }`: trece la pasul următor (`hint: false`). La ultimul pas pune `finished: true` și apelează `addPoints("quest", HUNT.coins, \`Treasure hunt: ${HUNT.title}\`)`, întorcând `coins: 200`. Altfel `coins: 0`. **Fără XP.**
   - `resetPass()` readuce hunt-ul la starea inițială.

3. `MissionValidation.tsx`: props-urile devin `{ validation: Validation; distanceM: number; onDone: () => void }`. Comportamentul rămâne același. În `MissionDetail.tsx` se trimite `validation={mission.validation}`.

4. `MissionsScreen.tsx`:
   - prop nou `initialMode?: "missions" | "hunt"` (implicit `"missions"`); `mode` în `useState`;
   - în `cardTop` apare un `Segmented` cu „Misiuni” / „Treasure hunt”. La schimbare, golește selecția, oprește mersul și păstrează poziția lui „Tu”;
   - în modul `hunt`:
     - `target` al lui `RouteMap` e `null`, ca să nu se vadă drumul spre locul ascuns;
     - `chaseTarget` = centrul zonei pasului curent („Mergi spre zonă”);
     - `extraMarkers` = `HuntZone` (dacă hunt-ul e pornit și nu e terminat), plus câte un pin numerotat auriu pe locurile deja găsite;
     - `cardBody` = `HuntPanel`;
     - pinii de misiune nu apar.

5. `HuntZone.tsx` (`{ zone; stepIndex }`), un overlay peste toată harta, în stratul de markere:
   - `<svg className="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">`;
   - un `mask`: zona rămâne clară, iar restul hărții e întunecat (`fill` cu `currentColor` din `text-foreground`, `opacity` 0,35);
   - elipsa zonei cu contur alb, punctat (`stroke-dasharray`, `vector-effect="non-scaling-stroke"`, grosime 2) și o umplere roz foarte slabă (`fill-primary/10`), care „respiră” (`animate-pulse`, oprit la `motion-reduce`);
   - deasupra zonei, o etichetă HTML absolută (nu în SVG, ca textul să nu se deformeze): „Pasul {n}: e pe aici”, `text-xs font-semibold bg-background/90 rounded-full px-2 py-0.5`.

6. `HuntPanel.tsx` (`{ hunt; coins; distanceM; walk; onFound; onFinished }`):
   - **nepornit:** chip „Sponsorizat de Lunar Mobile” (culoarea sponsorului), chip „4 pași”, titlul „Comoara planetelor”, textul „Fiecare indiciu arată o zonă, nu locul exact. Premiu: 200 Beach, Coins!.”, butonul „Pornește hunt-ul” → `startHunt`;
   - **în curs:**
     - caseta indiciului (`bg-foreground text-background rounded-xl p-4`): „Indiciul {n} din 4” mic, apoi textul indiciului între ghilimele „…”;
     - `HotColdMeter` cu distanța de la „Tu” la locul ascuns;
     - butonul „Mergi spre zonă” / „Oprește” (`walk.begin` / `walk.stop`);
     - butonul „Am găsit locul”, activ doar sub `GPS_RADIUS_M` (25 m); când îl apeși, apare `MissionValidation` cu `validation` al pasului (la gps, `onDone` vine din „Sunt aici”);
     - butonul secundar „Indiciu extra · 20 Beach, Coins!” → `buyHuntHint`; dezactivat dacă e folosit („Indiciu extra folosit”) sau dacă soldul nu ajunge;
     - textul mic: „Atinge harta ca să te muți în zonă.”
   - **lista pașilor** (sub, în toate stările): 4 rânduri cu un cerc numerotat. Pașii găsiți au bifă și numele locului; cel curent are chenar roz și „Pasul curent · {VALIDATION_LABEL}”; cei blocați au `opacity-50` și „Se deblochează după pasul {n−1}”;
   - **terminat:** „Hunt terminat. Ai găsit comoara.” și cei 4 pași bifați.
   - După validare (`onDone`): `advanceHunt()`. Dacă nu e ultimul pas, apare un `Dialog` „Ai găsit: {nume loc}”, cu „Pasul {n+1} s-a deblocat.” și butonul „Spre indiciul următor”, care închide dialogul și centrează harta pe noua zonă (dacă `RouteMap` nu expune centrarea, sari peste centrare și notează în raport). La ultimul pas apare `RewardDialog`, cu titlul „Comoara planetelor” și 200.

7. `src/app/hunts/page.tsx`: componentă de server, `metadata.title = "Treasure hunt · Fan Pass · NIBIRU"`, randează `<MissionsScreen initialMode="hunt" />`.

Criterii de acceptare:
- [ ] `/hunts` se deschide (200) direct pe „Treasure hunt”; `/missions` pe „Misiuni”; comutatorul trece între ele fără să mute „Tu”.
- [ ] „Pornește hunt-ul” → harta se întunecă în afara unei elipse punctate cu „Pasul 1: e pe aici”, care include Muzeul Planetelor. Nu apare niciun drum spre loc.
- [ ] Indicatorul cald/rece se schimbă când „Tu” se mută (tap pe hartă sau „Mergi spre zonă”).
- [ ] „Am găsit locul” se activează doar sub 25 m de Muzeul Planetelor. Scanarea QR simulată → „Ai găsit: Muzeul Planetelor”, apoi zona pasului 2, la roată.
- [ ] „Indiciu extra” scade 20 Beach, Coins!, micșorează zona și o apropie de loc. Al doilea click nu mai e posibil pe același pas; sub 20 în sold, butonul e dezactivat.
- [ ] Pasul 3 cere codul 4821, pasul 2 „Sunt aici” (GPS).
- [ ] După pasul 4: dialogul „Comoara planetelor · +200 Beach, Coins!” cu confetti. Pe `/pass`, soldul +200, XP neschimbat, iar istoricul arată „Treasure hunt: Comoara planetelor · +200 Beach, Coins!”.
- [ ] Pașii găsiți rămân pe hartă ca pini aurii numerotați.
- [ ] Reîncărcarea păstrează pasul; „Resetează” readuce hunt-ul la nepornit.
- [ ] Pe 390 px, textul indiciului și butoanele încap, iar butoanele au cel puțin 44 px.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Date de test: `src/data/hunt.ts`.

Raport: `.ai/reports/T-022-treasure-hunt.md`.
