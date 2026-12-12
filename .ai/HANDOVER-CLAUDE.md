# Handover pentru Claude (arhitect), 12 dec 2026, seara

Citește întâi fișierul ăsta, apoi `.ai/CLAUDE.md`, `.ai/STATUS.md` (finalul) și `.ai/DECISIONS.md`. Unde `.ai/CLAUDE.md` se contrazice cu fișierul ăsta, câștigă fișierul ăsta (vezi „Ce e depășit în CLAUDE.md”).

## Schimbat după integrare (12 dec, noaptea): path-urile noi
Regulile de lucru rămân la fel. S-au schimbat doar locurile:
- **Folderul de lucru e acum `C:\Hackathon\hackstage-ctc-v2`** (clonă nouă, cu `develop` adus în `sebi`). Folderul vechi `C:\Hackathon\hackstage-ctc` nu se mai folosește.
- **Branch-ul rămâne `sebi`.** Push doar când zice Sebi și doar pe https://github.com/hoteamarian/hackstage-ctc/tree/sebi (`git push origin sebi`). Niciodată pe `develop`, `main`, `marian` sau `integrare`.
- `CLAUDE.md` și `GEMINI.md` stau acum în `.ai/` (`.ai/CLAUDE.md`, `.ai/GEMINI.md`), nu în rădăcină.
- **pnpm**, nu npm (`pnpm-lock.yaml`; `package-lock.json` nu mai există).
- Paginile fanului sunt sub `/app` (`src/app/app/`), iar rutele vin din `FAN_ROUTES` (`src/components/nav.ts`): Acasă `/app`, Hartă `/app/harta`, Misiuni `/app/misiuni`, Treasure hunt `/app/comoara`, Pass `/app/pass`, Shop `/app/shop`, Comenzile mele `/app/shop/comenzi`. Adresele vechi (`/map`, `/missions`, `/hunts`, `/pass`, `/shop`, `/shop/orders`) fac doar redirect. Organizatorul e la `/`, `/zone`, `/rezultate` (al lui Marian).
- `src/lib/data/` a fost șters. Sold unic: Beach, Coins! din `src/components/pass/pass-store.ts` (`addPoints`); `src/store/festival.ts` nu mai are puncte.
- Unde mai jos apar rutele vechi (`/map`, `/pass` etc.) sau npm, citește-le cu echivalentul nou de aici.

## Rolul și regulile cu Sebi
- **Ești doar arhitect.** Scrii task-uri în `.ai/tasks/`, dai prompturi gata de copiat pentru Gemini, faci review (raport + `git diff`), adaugi linia `REVIEW:` în raport, ții la zi `STATUS.md` și `DECISIONS.md`. Codul de feature îl scrie Gemini. La review ai voie la fix-uri de 1–3 linii (spune-le explicit în linia `REVIEW:` și lui Sebi).
- **Push doar când Sebi zice** („push”, „push după”), doar pe branch-ul `sebi` (`git push origin sebi`, https://github.com/hoteamarian/hackstage-ctc/tree/sebi). Commit-urile se termină cu `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Scriptul de demo (`docs/DEMO.md`) NU se scrie** până nu zice Sebi.
- Răspunzi în română, scurt. Sebi dă comenzi de tipul „review T-0XX și push după”.
- **Texte:** cât mai scurte, fără pleonasme („Centrează”, nu „Centrează pe mine”). Toate textele trec prin `docs/AUDIT-TEXT.md`; glosarul și tabelul aprobat sunt în `docs/COPY-FAN.md`.
- **Moneda se scrie exact „Beach, Coins!”.** Doar mărci și sponsori fictivi. `external-sources/` nu se comite.
- Integrarea cu Marian e făcută: `develop` (PR #1 `integrare`, PR #2 `marian`, `10b2272`) e adus în `sebi`. Fișierele lui Marian (organizatorul, `src/store/festival.ts`, `src/data/zones.ts`, `src/sim/`, `src/quests/`) nu le atingem fără acordul lui.

## Mediul
- Repo: `C:\Hackathon\hackstage-ctc-v2`, remote `github.com/hoteamarian/hackstage-ctc`, branch `sebi` (push doar pe https://github.com/hoteamarian/hackstage-ctc/tree/sebi).
- **pnpm** (`pnpm@9`, din `packageManager`). Dacă lipsește: `npm install -g pnpm@9`, apoi `pnpm install`. Verificările, în PowerShell:
  ```
  $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
  pnpm lint; pnpm typecheck; pnpm test
  Invoke-WebRequest -UseBasicParsing http://localhost:3000/app/harta   # serverul dev (pnpm dev) rulează la Sebi
  ```
  Pe telefon: `http://192.168.88.126:3000`. Nu ai browser automat; verificarea vizuală o face Sebi (spune-i ce să testeze).
- În bash nu există `node`; în PowerShell există după linia cu PATH.
- În clona v2, fișierele din `.ai/` au capete de rând CRLF. La `DECISIONS.md` adaugi DOAR cu `printf '%s\r\n' '- **2026-12-12 · Titlu.** text' >> .ai/DECISIONS.md`. Nu-l rescrie cu sed sau Python. La `STATUS.md` adaugi tot cu `printf '%s\r\n'` sau cu Edit, păstrând CRLF.
- Template-ul de prezentare: `C:\Hackathon\-template-prezentare.pptx`. Capturile sunt în `docs/design-reference/template/` (exportate cu PowerPoint COM din PowerShell; python-pptx și LibreOffice nu există).

## Ciclul de lucru
1. Sebi cere ceva → scrii `.ai/tasks/T-0XX-nume.md`: prioritate, scop, fișiere permise, ce nu atinge, specificație cu nume exacte, criterii de acceptare, date de test. Decizia o iei tu, înainte; nu lași opțiuni deschise.
2. Adaugi linia în `STATUS.md` (`- T-0XX …: de făcut.`) și, dacă e o decizie, o linie în `DECISIONS.md`.
3. Dai promptul: „Fă T-0XX din .ai/tasks/…md. Citește întâi .ai/GEMINI.md, .ai/HANDOVER-GEMINI.md și task-ul complet. Modifică doar fișierele din „Fișiere permise”. … La final rulează `pnpm lint`, `pnpm typecheck` și `pnpm test` și scrie raportul în .ai/reports/T-0XX-….md.”
4. La „review”: citești raportul și diff-ul, rulezi lint, tsc și paginile; repari 1–3 linii dacă e cazul; adaugi `REVIEW: OK` (sau `REVIEW: FIX` + listă) în raport; marchezi în STATUS; commit și push doar dacă s-a cerut.

## Ce e făcut (T-017 … T-034, toate REVIEW OK și urcate)
- **Pass** (`/pass`), store-ul propriu `src/components/pass/pass-store.ts` (localStorage `fanpass:pass:v3`, `useSyncExternalStore`):
  - pornește gol, la nivelul 0;
  - **XP vine doar din biletele scanate** la cele 8 festivaluri NIBIRU 2027 (`FESTIVAL_XP = 1250`, 8 bilete = nivelul 10);
  - niveluri 0–10, cu `100·n²` XP; treptele Fan, Insider (5) și Legend (10); perk-ul de la 5 e presale-ul, la 10 −15% la shop;
  - trofeele sunt mini-bilete din afișe (`public/img/trophies/*.webp`);
  - **coins doar prin `addPoints`**;
  - recompensele revendicate trec în istoric.
- **Shop** (`/shop`, `/shop/orders`): comenzi cu QR de ridicat; vouchere de la sponsori.
- **Misiuni și treasure hunt** (`/missions`, `/hunts`, ale lui Sebi):
  - 6 sponsori fictivi (Orbit Cola, Nova Bank, Lunar Mobile, Comet Snacks, Solaris Waves, NIBIRU) și 12 misiuni (`src/data/missions.ts`);
  - validarea prin QR, cod staff `4821`, GPS (25 m) sau quiz (`QUIZ_PASS = 2`);
  - hunt-ul „Comoara planetelor” (`src/data/hunt.ts`): 4 pași, indiciu extra 20 Beach, Coins!, voucher de la Lunar Mobile;
  - dau doar Beach, Coins!, plus vouchere.
- **Harta** (`/map`):
  - doar locuri și prieteni, fără misiuni;
  - prieteni, ping global, punct de întâlnire;
  - „Tu” e partajat între /map, /missions și /hunts (sessionStorage `fanpass:you:v1`);
  - harta umple ecranul (`coverView`), cu „Vezi toată harta” / „Mărește harta”, „Centrează” (pe tine) și „Centrează drumul” (în modul rută);
  - zoom și pan line: cadre scrise direct în DOM, rotiță animată, inerție (`use-map-gestures.ts`);
  - „Tu” se mută doar prin tragere: chip-ul „Tu” din stânga sus sau punctul de pe hartă (`YouChip.tsx`); click-ul pe hartă nu-l mai mută.
- **Acasă** (`/`): dashboard cu hero, cardul de nivel și rândurile „Acum”.
- **Desktop:** paginile au lățimea header-ului, 1200 px (`PageShell`); pe telefon rămân la fel.
- **Stilul din template NIBIRU** (T-032/T-033):
  - titluri mari, cu majuscule din CSS (`text-h1`, `text-section`), **fără fond roz** (scos la cererea lui Sebi);
  - carduri cu contur gri `#d9d9d9`, `IconCircle` roz sau negru, butoane secundare cu contur negru de 2 px;
  - `bg-nibiru-glow` pe cardul de nivel, `bg-sand` pe cardul Demo;
  - în cod, textele rămân în sentence case.
- **Texte** (T-031 + apply): toate textele fanului sunt aplicate din `docs/COPY-FAN.md`. Decizii:
  - „Shop” rămâne;
  - notele de demo au plecat, a rămas doar „Cod pentru demo: 4821”;
  - termenii de festival rămân (Merch, Quiz, Check-in GPS);
  - fără „·” în texte, în afara titlului filei.

## Ce urmează / deschis
- Sebi testează pe iPhone și desktop T-028…T-034: inerția, pinch-ul, tragerea lui „Tu”, rotița, stilul la 390 și 1440 px. Ce găsește devine T-035+.
- Opțional: pe `/pass`, distanța dintre secțiuni (`gap-6`) poate părea înghesuită față de restul (`gap-10`); fișierul `PassScreen.tsx`.
- Scriptul de demo: doar când cere Sebi.
- **Integrarea cu Marian e făcută** (vezi `.ai/DECISIONS.md`, „Integrarea `sebi` + `marian`”): Pass e tab în `/app` în locul lui Wallet, `src/lib/data` e șters, proiectul e pe pnpm.
- După integrare, de verificat de Sebi în v2: `pnpm install`, `pnpm dev`, apoi toate paginile `/app/*` pe telefon și desktop (redirect-urile vechi, „Aglomerație” pe hartă, ping-ul doar în `/app`).
- Rămas din integrare: textele ponturilor și quest-urilor lui Marian spun încă „puncte” (faza 4).

## Ce e depășit în CLAUDE.md
- Zice că lucrăm în `C:\Hackathon\hackstage-ctc`: acum e `C:\Hackathon\hackstage-ctc-v2`.
- pnpm e corect acum. Dar punctele nu mai sunt în store-ul lui Marian (`src/store/festival.ts`): singurul sold e Beach, Coins!, prin `addPoints` din `src/components/pass/pass-store.ts`. `lib/data` și stub-urile lui (`getProfile` etc.) nu mai există.
- „Scope-ul ACTUAL” de acolo (harta 3D, „Ghicește artistul”) a fost înlocuit de ce a cerut Sebi azi (Pass, Shop, Misiuni, hunt, hartă 2D). Nu porni pe 3D sau pe „Ghicește artistul” fără să-l întrebi.

## Unde găsești
- Datele: `src/data/` (`pass.ts`, `festivals.ts`, `shop.ts`, `missions.ts`, `hunt.ts`, `map*.ts/json`).
- Harta: `src/components/map/` (`RouteMap.tsx` e nucleul; `MapScreen.tsx`; `fit-view.ts`; `use-map-gestures.ts`; `YouChip.tsx`; `you-position.ts`).
- Paginile fanului: `src/app/app/` (`harta`, `misiuni`, `comoara`, `pass`, `shop`, `shop/comenzi`, `layout.tsx`); rutele doar din `FAN_ROUTES`.
- Misiunile: `src/components/missions/` (`MissionsScreen.tsx` servește și `/app/comoara`).
- Ale lui Marian (nu le atingem): `src/app/(organizer)/`, `src/components/organizer/`, `fan/`, `map2d/`, `charts/`, `src/store/`, `src/sim/`, `src/quests/`, `src/sync/`, `src/night/`, `src/app/api/quest/`.
- Componentele comune: `src/components/page-shell.tsx`, `page-title.tsx`, `icon-circle.tsx`, `ui/`.
- Navigația: `src/components/nav.ts`, `site-header.tsx` (reset demo: `resetPass()` + `resetYou()`).
- Handover-ul pentru Gemini: `.ai/HANDOVER-GEMINI.md`.
