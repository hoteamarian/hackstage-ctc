# Handover pentru Claude (arhitect), 12 dec 2026, seara

Citește întâi fișierul ăsta, apoi `CLAUDE.md`, `.ai/STATUS.md` (finalul) și `.ai/DECISIONS.md`. Unde `CLAUDE.md` se contrazice cu fișierul ăsta, câștigă fișierul ăsta (vezi „Ce e depășit în CLAUDE.md”).

## Rolul și regulile cu Sebi
- **Ești doar arhitect.** Scrii task-uri în `.ai/tasks/`, dai prompturi gata de copiat pentru Gemini, faci review (raport + `git diff`), adaugi linia `REVIEW:` în raport, ții la zi `STATUS.md` și `DECISIONS.md`. Codul de feature îl scrie Gemini. La review ai voie la fix-uri de 1–3 linii (spune-le explicit în linia `REVIEW:` și lui Sebi).
- **Push doar când Sebi zice** („push”, „push după”), doar pe branch-ul `sebi` (`git push origin sebi`). Commit-urile se termină cu `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Scriptul de demo (`docs/DEMO.md`) NU se scrie** până nu zice Sebi.
- Răspunzi în română, scurt. Sebi dă comenzi de tipul „review T-0XX și push după”.
- **Texte:** cât mai scurte, fără pleonasme („Centrează”, nu „Centrează pe mine”). Toate textele trec prin `docs/AUDIT-TEXT.md`; glosarul și tabelul aprobat sunt în `docs/COPY-FAN.md`.
- **Moneda se scrie exact „Beach, Coins!”.** Doar mărci și sponsori fictivi. `external-sources/` nu se comite.
- Integrarea cu Marian (branch `marian`) vine mai târziu; Sebi a zis „nu încă”.

## Mediul
- Repo: `C:\Hackathon\hackstage-ctc`, remote `github.com/hoteamarian/hackstage-ctc`, branch `sebi`. Ultimul commit: `6b2797c`, cu tot ce e mai jos urcat.
- **npm** (nu pnpm). Verificările, în PowerShell:
  ```
  $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
  npm run lint; npx tsc --noEmit
  Invoke-WebRequest -UseBasicParsing http://localhost:3000/map   # serverul dev rulează la Sebi
  ```
  Pe telefon: `http://192.168.88.126:3000`. Nu ai browser automat; verificarea vizuală o face Sebi (spune-i ce să testeze).
- În bash nu există `node`; în PowerShell există după linia cu PATH.
- `.ai/DECISIONS.md` are capete de rând mixte CRLF/LF: adaugi DOAR cu `printf '%s\r\n' '- **2026-12-12 · Titlu.** text' >> .ai/DECISIONS.md`. Nu-l rescrie cu sed sau Python. `STATUS.md` e LF; îl modifici cu `sed -i`.
- Template-ul de prezentare: `C:\Hackathon\-template-prezentare.pptx`. Capturile sunt în `docs/design-reference/template/` (exportate cu PowerPoint COM din PowerShell; python-pptx și LibreOffice nu există).

## Ciclul de lucru
1. Sebi cere ceva → scrii `.ai/tasks/T-0XX-nume.md`: prioritate, scop, fișiere permise, ce nu atinge, specificație cu nume exacte, criterii de acceptare, date de test. Decizia o iei tu, înainte; nu lași opțiuni deschise.
2. Adaugi linia în `STATUS.md` (`- T-0XX …: de făcut.`) și, dacă e o decizie, o linie în `DECISIONS.md`.
3. Dai promptul: „Fă T-0XX din .ai/tasks/…md. Citește întâi GEMINI.md și task-ul complet. Modifică doar fișierele din „Fișiere permise”. … La final rulează `npm run lint` și `npx tsc --noEmit` și scrie raportul în .ai/reports/T-0XX-….md.”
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
- **La integrarea cu Marian** (mai târziu):
  - Pass devine al treilea tab în /app-ul lui;
  - `addPoints` trebuie să accepte sume negative;
  - scanarea biletului din Wallet cheamă `scanTicket`;
  - se șterge codul vechi din `src/lib/data` (nefolosit; are „Beach Coins” greșit);
  - trecem pe pnpm.

## Ce e depășit în CLAUDE.md
- Zice pnpm, Zustand și store-ul lui Marian (`src/store/festival.ts`). În realitate, pe `sebi` folosim npm și store-urile proprii din localStorage (`pass-store.ts`), iar branch-ul lui Marian nu e încă integrat.
- „Scope-ul ACTUAL” de acolo (harta 3D, „Ghicește artistul”) a fost înlocuit de ce a cerut Sebi azi (Pass, Shop, Misiuni, hunt, hartă 2D). Nu porni pe 3D sau pe „Ghicește artistul” fără să-l întrebi.

## Unde găsești
- Datele: `src/data/` (`pass.ts`, `festivals.ts`, `shop.ts`, `missions.ts`, `hunt.ts`, `map*.ts/json`).
- Harta: `src/components/map/` (`RouteMap.tsx` e nucleul; `MapScreen.tsx`; `fit-view.ts`; `use-map-gestures.ts`; `YouChip.tsx`; `you-position.ts`).
- Misiunile: `src/components/missions/` (`MissionsScreen.tsx` servește și /hunts).
- Componentele comune: `src/components/page-shell.tsx`, `page-title.tsx`, `icon-circle.tsx`, `ui/`.
- Navigația: `src/components/nav.ts`, `site-header.tsx` (reset demo: `resetPass()` + `resetYou()`).
- Handover-ul pentru Gemini: `.ai/HANDOVER-GEMINI.md`.
