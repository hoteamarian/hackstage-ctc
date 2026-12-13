# Handover pentru review (Claude)

Data: 2026-12-13

## 1. Starea task-urilor
- **Finalizate (GATA, toate verificările trecute):**
  - **T-054** ([T-054-mission-schedule.md](file:///c:/Hackathon/hackstage-ctc-v2/.ai/reports/T-054-mission-schedule.md)): program pe ore (`MissionSchedule`) și pauză (`paused`) pe misiuni, modul pur `mission-schedule.ts`, migrare automată din vechiul câmp `window` în `catalog-store.ts`, filtrare și secțiune „Mai târziu” la fan, editor `Toată seara` + `De la` / `Până la` și buton `Pauză` / `Pornește` în Organizator.
  - **T-055** ([T-055-mission-preview.md](file:///c:/Hackathon/hackstage-ctc-v2/.ai/reports/T-055-mission-preview.md)): extras `MissionCard.tsx` din `MissionDetail.tsx` și adăugată previzualizarea live în cadru de telefon în `MissionForm.tsx`.
  - **T-056** ([T-056-sponsor-stats.md](file:///c:/Hackathon/hackstage-ctc-v2/.ai/reports/T-056-sponsor-stats.md)): funcția pură `sponsorStats` și coloanele `Misiuni` (`active din`), `La stand acum`, `Terminate`, `Beach, Coins! date` în `SponsorsTable.tsx`.
  - **T-057** ([T-057-hunt-map-picker.md](file:///c:/Hackathon/hackstage-ctc-v2/.ai/reports/T-057-hunt-map-picker.md)): `clampOffset` în `src/data/hunt.ts`, componenta `HuntStepMap.tsx` și integrarea `Alege pe hartă` / `Ascunde harta` în `HuntEditor.tsx`.
  - **T-058** ([T-058-profile-missions-achievements.md](file:///c:/Hackathon/hackstage-ctc-v2/.ai/reports/T-058-profile-missions-achievements.md)): câmp opțional `mission` pe `PassEntry`, parser pur `missionHistory`, secțiunea `Misiunile tale` (`MissionHistory.tsx`), toast-uri live pentru realizări noi (`AchievementToasts.tsx` în `app/layout.tsx`) și festivaluri comune (`Şi tu`) pe profilul prietenilor.
  - **T-059** ([T-059-shop-level-progress.md](file:///c:/Hackathon/hackstage-ctc-v2/.ai/reports/T-059-shop-level-progress.md)): `level-gate.ts` (`levelGate`, `nextShopUnlock`), bară de progres + festivaluri rămase pe articolele blocate în `ShopItemCard.tsx` și card informativ cu link spre Pass în `ShopScreen.tsx`.
- **Neterminat:** nimic în cod sau teste. Rămân doar verificările interactive și vizuale în browser (listate la §4), neavând browser automat în sesiune.
- **Verificări globale după ultimul edit:**
  - `pnpm lint` (`eslint`): `0` erori, `0` avertismente.
  - `pnpm typecheck` (`tsc --noEmit`): `0` erori.
  - `pnpm test` (`vitest run`): `28` fișiere, `218` teste trecute (`mission-schedule.test.ts`, `sponsor-stats.test.ts`, `hunt-offset.test.ts`, `mission-history.test.ts`, `level-gate.test.ts` noi; `catalog-store.test.ts`, `live-missions.test.ts` actualizate).
  - Rute verificate HTTP `200` pe serverul local (`http://localhost:3000`): `/app/shop`, `/app/profil`, `/app/profil/andrei`, `/misiuni`, `/app/misiuni`.

Notă despre arborele curent: `T-053` (`src/components/organizer/content/suggestions*`) nu se afla în working tree la startul lui T-054 (arborele pornea curat de la starea cu `T-052` integrat).

## 2. Abateri de la task și detalii de implementare
Nu există abateri funcționale față de specificațiile T-054–T-059. Detalii locale relevante pentru review:
- **T-054 (`MissionsScreen.tsx` / `MissionDetail.tsx`):** `MissionDetail` primește prop-ul `phase` cerut; o misiune `started` dar devenită `ended` rămâne vizibilă și în listă (în grupul activ) și deschisibilă, iar pe hartă (`MissionPin`) apar doar misiunile cu faza `"active"` (plus pinul live).
- **T-055 (`MissionCard.tsx`):** blocurile fanului (`De ce acum`, `perk`, `×2`, `E plin`) se randează ca `children` imediat după descriere (urmate de `+N Beach, Coins!` și voucher), exact conform secțiunii 1 din T-055; `validation` și `distanceLabel={null}` lasă cardul complet curat în previzualizare.
- **T-057 (`HuntStepMap.tsx` / `HuntEditor.tsx`):** `HuntStepMapProps` acceptă și un `stepIndex?: number` (implicit `0`) pentru ca `HuntZone` să arate eticheta corectă a pasului; în `HuntEditor.tsx`, `offsetM` se strânge prin `clampOffset` doar când valoarea introdusă în input este `>= 40`, ca să nu distrugă `offsetM` intermediar cât timp utilizatorul șterge cifre pentru a tasta o rază nouă.
- **T-058 (`AchievementToasts.tsx`):** folosește `useRef<Set<string> | null>(null)` populat la primul `useEffect` (după hidratarea sincronă din `localStorage` via `useSyncExternalStore`) ca să nu dea toast la montare sau refresh, dar să anunțe imediat orice realizare câștigată ulterior.
- **T-059 (`ShopItemCard.tsx`):** bara de progres folosește `aria-valuemin={0}`, `aria-valuemax={100}`, `aria-valuenow={gate.pct}` (cu `role="progressbar"` și `aria-label="Progres spre nivelul {minLevel}"`).

## 3. Fișiere atinse în afara listelor permise
- **Niciun fișier de cod sau test în afara listelor permise** pentru T-054–T-059.
- Singurele alte fișiere modificate/create de această sesiune sunt rapoartele `.ai/reports/T-054-*.md` … `.ai/reports/T-059-*.md`, `.ai/HANDOVER.md` și intrările în `AI_USAGE.md` (cerute de `.ai/GEMINI.md`).
- Notă: `.ai/STATUS.md` apărea deja ca modificat (`M .ai/STATUS.md`) înainte de T-054 și nu a fost modificat în această serie.

## 4. Ce trebuie verificat în browser
1. **T-054 (Program și pauză):**
   - La `22:40`, în `/app/misiuni`, verifică secțiunea „Mai târziu” cu `Cafea după miezul nopții` (`Începe la 00:00`, `opacity-60`, buton dezactivat în detaliu, fără pin pe hartă).
   - În `/misiuni` (Organizator) → `Pauză` / `Pornește`: verifică dispariția/reapariția imediată în tabul `/app/misiuni` deschis alături, și salvarea unei misiuni `23:00–01:00` față de ceasul simulatorului.
   - Verifică un catalog vechi în `localStorage["fanpass:catalog:v1"]` care are `window` în loc de `schedule`/`paused`: se încarcă fără erori.
2. **T-055 (Previzualizare misiune):**
   - În `/misiuni` → `Adaugă misiune` / `Editează`, verifică pe desktop (previzualizare `sticky` în dreapta) și pe `390 px` (deasupra câmpurilor, încadrată în dialog) actualizarea live la tastare, schimbare sponsor, `Doar 18+` și loc.
   - Compară detaliul unei misiuni în `/app/misiuni` să arate neschimbat.
3. **T-056 (Statistici sponsori):**
   - În `/misiuni` → `Sponsori`, pornește scenariul și verifică evoluția coloanei `La stand acum` la Kosmo Cola / RevoPay / Mango Mobile; termină o misiune în `/app/misiuni` și verifică incrementarea imediată în `Terminate` și `Beach, Coins! date`, respectiv scăderea `active din` la `Pauză`.
4. **T-057 (Hartă pași treasure hunt):**
   - În `/misiuni` → `Treasure hunt`, deschide `Alege pe hartă` la pasul 2, apasă pe pinul `Roata panoramică`, apasă lângă pin și verifică menținerea pinului în cerc (`clampOffset`) și butonul `Zona centrată pe loc`, apoi salvează și compară cercul în `/app/comoara`.
5. **T-058 (Istoric misiuni, toast realizări, festivaluri comune):**
   - Termină prima misiune → toast „Realizare nouă: Prima misiune” cu iconiță; dă refresh → fără toast; pe `/app/profil` apare secțiunea „Misiunile tale” (după 7 misiuni, `Vezi toate (7)` / `Arată mai puține`).
   - Scanează bilete în `/app/pass`, apoi intră pe `/app/profil/andrei` și verifică textul „Ați fost împreună la …” și pastila `Și tu`.
6. **T-059 (Progres nivel în Shop):**
   - Pe cont nou (`Resetează demo`), în `/app/shop`, verifică sus cardul „La nivelul 5 deblochezi Loc în față la Central Stage” + link `Scanează un bilet`, și pe cardul blocat bara `0%` + „Mai ai 2.500 XP: încă 2 festivaluri”; după scanarea unui bilet în `/app/pass`, bara trece la `50%` („încă 1 festival”).

## 5. Cereri ale lui Sebi în chat în afara task-urilor
- Pornirea serverului Next.js (`pnpm dev -H 0.0.0.0`) și comunicarea adreselor locale de acces pentru PC (`http://localhost:3000`) și telefon (`http://192.168.88.126:3000`).
- Explicarea butonului / săgeții roz din screenshot-ul cardului de jos de pe hartă (butonul de navigare / pornire deplasare spre prieten sau destinație).
- Regula explicită: fără `git commit` și fără `git push`.
