# T-009: „Confirmă întâlnirea” + urmărirea fără dus-întors
Prioritate: P0
Scop: când ajungi la prieten, punctul „Tu” nu mai merge înainte și înapoi. Cardul te întreabă „Te-ai întâlnit cu Andrei?”, iar după „Confirmă întâlnirea” apare un check animat și prietenul rămâne marcat ca întâlnit.

## Cauza buclei (de reparat)
`useChaseWalk` recalculează drumul la fiecare pas (100 ms) spre o țintă care se mișcă:
1. Când două drumuri pe alei au lungimi apropiate (de exemplu în jurul unei piațete rotunde), cel mai scurt se schimbă de la un pas la altul, iar „Tu” face un pas într-o parte și unul în cealaltă.
2. La pragul de 25 m din `findPath`, drumul trece din „linie dreaptă” (iese de pe alee spre prieten) în „pe alei” (se întoarce întâi pe alee) și înapoi, pe măsură ce prietenul se mișcă.
3. `onArrive` din `RouteMap` se reînarmează imediat ce distanța trece de 15 m, deci un prieten care se mișcă lângă tine declanșează sosirea iar și iar.

Fișiere permise: `src/components/map/use-chase-walk.ts`, `src/components/map/RouteMap.tsx`, `src/app/dev/friends/page.tsx`, `AI_USAGE.md`, `.ai/reports/T-009-confirm-meeting.md`.
Nu atinge: `pathfinding.ts`, `friends.ts`, alte fișiere. Fără librării noi (`motion` și `lucide-react` există deja), fără hex.

## Specificație

### 1. `use-chase-walk.ts`: urmărire stabilă
- `DIRECT_M = 40`: dacă `distanceM(pos, țintă) ≤ 40`, pasul merge **în linie dreaptă** spre țintă (fără graf).
- Altfel, hook-ul ține drumul curent într-un ref: `{ path: RoutePath, traveledM: number }`. La fiecare pas avansează pe el (`pointAlong(path, traveledM + pas)`).
- **Histerezis la schimbarea drumului.** La fiecare pas se calculează `candidat = findPath(pos, țintă)`, apoi:
  - costul drumului curent = `(path.lengthM − traveledM) + distanceM(ultimul punct al path, țintă)`;
  - se trece pe candidat doar dacă nu există drum curent, dacă drumul curent s-a terminat (`traveledM ≥ path.lengthM`) sau dacă `candidat.lengthM < cost curent − 15`;
  - la schimbare, `traveledM = 0`.
- Oprirea: sub 10 m în linie dreaptă (`distanceM(pos, țintă) < 10`). `stop`, `reset` și schimbarea lui `start` golesc drumul curent.

### 2. `RouteMap.tsx`
- **Sosirea cu histerezis:** `onArrive` se declanșează o dată când `path.lengthM < 15` și se reînarmează doar după ce distanța trece de **30 m** (sau la schimbarea țintei).
- Prop nou `cardBody?: ReactNode`. Dacă e dat, înlocuiește conținutul implicit al cardului (nume, detaliu, distanță, `HotColdMeter`); `cardTop` rămâne deasupra.

### 3. `src/app/dev/friends/page.tsx`: întâlnirea
Stare: `meeting: { friendId: string; status: "pending" | "confirmed"; at?: string } | null`, `met: Record<string, string>` (id → ora întâlnirii, „HH:mm”), `snoozed: Set<string>`.
- **`onArrive`:** oprește urmărirea (`stop()`). Dacă prietenul ales nu e în `met` și nici în `snoozed` → `meeting = { friendId, status: "pending" }`. Fără toast.
- **Cât timp e `pending`, prietenii stau pe loc** (`useFriends({ paused: paused || meeting?.status === "pending" })`), ca prietenul să te aștepte.
- **Cardul în `pending`** (prin `cardBody`): avatarul prietenului (cercul cu inițialele, ca în rândul de sus), „Ești lângă {prenume}”, „Te-ai întâlnit cu {prenume}?” (`text-h3`), butonul principal „Confirmă întâlnirea” (`size-lg`, pe toată lățimea) și butonul `ghost` „Nu acum”.
- **„Confirmă întâlnirea”:** `met[friendId] = ora curentă` (`Intl.DateTimeFormat("ro-RO", { hour: "2-digit", minute: "2-digit" })`), `meeting.status = "confirmed"`. Cardul arată:
  - un check animat: cerc `bg-success` cu `Check` (lucide, `text-black`), care intră cu `motion` (scale 0,6 → 1, `type: "spring"`, ~0,4 s); cu `prefers-reduced-motion` apare fără animație (`useReducedMotion`);
  - „V-ați întâlnit!” (`text-h3`) și „{prenume} · {ora}” (`text-small text-muted-foreground`).
  După 3 s, `meeting = null`, iar prietenii se mișcă din nou.
- **„Nu acum”:** `meeting = null`, iar prietenul intră în `snoozed`. Iese din `snoozed` când distanța până la el trece de 30 m, deci promptul poate reapărea la următoarea apropiere.
- **Prietenii întâlniți:** în rândul de sus al cardului, cercul lor are în colț o bulină mică `bg-success` cu `Check` (`size-4`, `border-2 border-card`). În cardul normal, detaliul devine „V-ați întâlnit la {ora}” (în locul lui „lângă …”). Pentru ei, promptul nu mai apare.
- „Resetează” golește și `met`, `snoozed`, `meeting`.
- Butonul „Mergi spre {prenume}” e dezactivat cât timp `meeting` nu e `null`.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] „Mergi spre Andrei” cu Andrei în mișcare: „Tu” îl urmărește fără să meargă înainte și înapoi, inclusiv în jurul piațetelor rotunde și pe ultimii 40 m.
- [ ] La sosire: „Tu” se oprește, Andrei stă pe loc, iar cardul arată „Te-ai întâlnit cu Andrei?” cu „Confirmă întâlnirea” și „Nu acum”.
- [ ] „Confirmă întâlnirea” → check animat, „V-ați întâlnit!”, ora; după 3 s, cardul revine, Andrei are bulina cu check, detaliul e „V-ați întâlnit la …”, iar prietenii se mișcă din nou. Promptul nu mai apare pentru Andrei.
- [ ] „Nu acum” → promptul dispare și nu revine cât timp rămâi lângă el; revine după ce v-ați depărtat (> 30 m) și te-ai apropiat din nou.
- [ ] Un prieten care trece pe lângă tine nu declanșează promptul de mai multe ori la rând.
- [ ] „Resetează” șterge întâlnirile.
- [ ] Merge la fel pe iPhone (butoanele din card se pot atinge, nu mută „Tu”).
- [ ] Fișiere atinse doar din lista permisă.

Notă pentru integrare (nu acum): confirmarea întâlnirii poate da puncte prin `addPoints("meetup", …)` din store-ul lui Marian, dacă e de acord.
