# Faza 0: schelet și contract

**Când:** sâmbătă, 11:45–12:30. **Cine:** Marian.
**Gata când:** Sebi poate citi zonele și aglomerarea din store, iar aplicația are deja rutele din planul tău: `/` pentru organizator, cu harta oficială și telefonul în dreapta, și `/app`, cu tab-urile Hartă și Wallet, încă goale.

## Decizii

- **Platforma vine de pe branch-ul `sebi`** (commit `be075f8`). Sebi a copiat deja designul din eps: tema NIBIRU, componentele UI și pozele. Tot pe branch-ul lui sunt harta oficială (`MapBase`, `map.ts`), catalogul de locații și editorul de pini. Le luăm de acolo și le reorganizăm pe rutele din `docs/PLAN.md`.
- **Fișierele nu se unesc cu `git merge`, ci se copiază** cu `git checkout origin/sebi -- <căi>`. Dacă am folosi merge și apoi am șterge fișierele cu instrucțiunile lui Sebi, ștergerea ar ajunge și pe branch-ul lui când ia `develop`. Tu lucrezi pe `marian`, iar Sebi pe `sebi`.
- **Nu luăm instrucțiunile lui Sebi:** `CLAUDE.md`, `GEMINI.md`, `.ai/`, `PLAN.md` din rădăcină și `AI_USAGE.md`. Planul rămâne `docs/PLAN.md`.
- **Nu luăm nici codul scos din plan:** stratul de date T-001 (`src/lib/data/`, `data/*.json`), navigația de fan (`/missions`, `/guess`, `/season`, `/shop`), header-ul și footer-ul și pagina de pornire cu poza.
- **Ce nu e pe branch-ul `sebi` luăm direct din eps:** shell-ul organizatorului din Studio, cifrele (`Stat`) și rama de telefon din fosta pagină `/prezentare/bilet`.
- **Zonele simulate sunt 17** din cele 25 de locații ale lui Sebi: Arena, Central Stage, Berăria, The Fool, Food Corner, Promenada, Parcul de distracții, Muzeul Planetelor, cei 3 sponsori, cele 4 baruri și cele două intrări. Celelalte 8 (Hype Play, Roata, stația de autobuz, cele două toalete, punctul medical, help desk-ul și top-up-ul) sunt doar pini pe hartă. Sebi le marchează cu `zone: true/false` în `map-catalog.ts`.

## Versiunile

Le fixăm exact, fără `^`. Cu `^`, pnpm ar lua de exemplu `lucide-react` 1.91, apărut azi, sau `shadcn` 4.24, apărut pe 3 decembrie, deci versiuni mai noi de două săptămâni.

| Pachet | Versiune |
|---|---|
| `next`, `eslint-config-next` | 16.4.6 |
| `react`, `react-dom` | 19.3.0 |
| `tailwindcss`, `@tailwindcss/turbopack` | 4.3.3 |
| `@base-ui/react` | 1.9.0 |
| `shadcn` | 4.23.1 |
| `motion` | 14.14.0 |
| `lucide-react` | 1.84.0 |
| `zustand` | 5.1.0 (nou) |
| `vitest` | 5.1.2 (nou) |
| restul (`clsx`, `tailwind-merge`, `cva`, `sonner`, `@number-flow/react`, `qrcode.react`, `tw-animate-css`) | versiunile din eps |

Managerul de pachete e pnpm 9.15.9, deja pe laptop. `package-lock.json` de pe branch-ul `sebi` nu se copiază.

## Ce luăm de pe `sebi`

| Fișiere | Ce facem cu ele |
|---|---|
| `package.json`, `next.config.ts`, `tsconfig.json`, `components.json`, `eslint.config.mjs`, `.gitignore`, `AGENTS.md` | La `package.json` adăugăm `zustand`, `vitest` și scriptul `test` și fixăm versiunile. Restul rămân cum sunt. |
| `src/app/globals.css`, `not-found.tsx` | neschimbate (`globals.css` e identic cu cel din eps) |
| `src/app/layout.tsx` | scoatem header-ul și footer-ul; titlul devine „NIBIRU · Hackstage” |
| `src/components/ui/*`, `logo.tsx`, `demo-band.tsx`, `providers.tsx` | neschimbate |
| `src/lib/format.ts`, `utils.ts`, `copy.ts`, `media.ts`, `use-now.ts` | neschimbate |
| `src/data/map.ts`, `map-catalog.ts`, `map-pins.json` | neschimbate, sunt contractul hărții al lui Sebi |
| `src/components/map/*`, `src/app/dev/map-editor/` | neschimbate, sunt folderele lui Sebi |
| `public/img/**`, `public/map/nibiru-2026.webp` | neschimbate |
| `docs/DESIGN.md`, `docs/EDITORIAL.md` | La `DESIGN.md` rescriem nota de la început: se aplică și partea de organizator (Studio), iar sursele sunt `docs/PLAN.md` și acest fișier, nu `.ai/` |

## Ce luăm din eps

| Din eps (`apps/web/`) | În hackstage |
|---|---|
| `src/components/studio/shell.tsx` | `src/components/organizer/shell.tsx`. Scoatem asistentul, meniul de comenzi, schimbarea organizatorului și lista de evenimente. Navigația duce la secțiunile paginii, iar telefonul stă în dreapta, ca panoul NIBIRU AI (420 px). |
| `src/components/studio/ui.tsx` | `src/components/organizer/ui.tsx`, cu `Stat`, `StatRow`, `SectionTitle` |
| rama `Phone` din `prezentare/bilet/page.tsx` (istoric, `2515bf5^`) | `src/components/phone/phone-frame.tsx`, fără iframe |
| bara de tab-uri de jos din `site-header.tsx` (de pe `sebi`) | `src/components/fan/tab-bar.tsx`, cu două tab-uri |

## Structura după faza 0

```
src/app/layout.tsx            fonturile, Providers, banda „date fictive”; fără header și footer
src/app/page.tsx              /: organizatorul, cu shell, cifre, hartă, zone și telefonul în dreapta
src/app/app/page.tsx          /app: ecranele fanului pe tot ecranul telefonului
src/app/dev/map-editor/       editorul de pini (Sebi)
src/components/fan/           FanApp: tab-urile Hartă și Wallet, bara de jos; folosit și în /app, și în telefon
src/components/phone/         rama telefonului
src/components/organizer/     shell-ul, cifrele, lista zonelor
src/components/map/           MapBase, pinii, editorul (Sebi)
src/components/map2d/         stratul de zone peste MapBase (Marian); heatmap-ul vine în faza 1
src/data/zones.ts             cele 17 zone și programul scenelor (contractul)
src/data/map.ts, map-catalog.ts, map-pins.json    harta oficială (Sebi)
src/lib/heat.ts               heatColor(load), loadLevel(load)
src/store/festival.ts         store-ul Zustand
src/store/fixed.ts            datele fixe de la 21:30, înlocuite în faza 1 de simulator
test/                         zonele, heatColor, store-ul
```

Tab-urile din `FanApp` țin starea în componentă, nu în rută. Astfel, același cod merge și în `/app`, și în telefonul de pe `/`.

## Pașii

### 1. Formatarea din `PLAN.md` (2 min)
- Linia 72 are două rânduri lipite: `src/components/map2d/` și `src/app/page.tsx`.
- Înainte de „## Forma finală” lipsește un rând gol după tabel.

### 2. Platforma de pe `sebi` (8 min)
- Copiem fișierele din tabelul de mai sus cu `git checkout origin/sebi -- <căi>`.
- Schimbăm `package.json`, apoi rulăm `pnpm install`.
- Next 16 are API-uri schimbate, așa că citim ghidul din `node_modules/next/dist/docs/` înainte să scriem cod.
- Verificăm că `pnpm dev` pornește și că `/dev/map-editor` merge.

### 3. Rutele din plan (10 min)
- `layout.tsx` fără header și footer. Ștergem pagina de pornire cu poza.
- Pe `/`, shell-ul organizatorului din eps. Bara laterală apare de la 1536 px; sub această lățime, navigația trece sus.
- Pe `/app`, `FanApp` cu tab-urile Hartă și Wallet, goale, și bara de jos.
- Rama telefonului are raport 390:844 și colțuri de 3rem, ca în eps, și se micșorează după înălțimea ecranului. În ea se afișează `FanApp`.

### 4. `zones.ts` și `heatColor` (8 min)
- `ZoneKind` și `Zone` sunt exact cele din contractul din `PLAN.md`. Lista e `as const satisfies readonly Zone[]`, deci `ZoneId` e o uniune de id-uri.
- Cele 17 zone au id-urile și numele din `map-catalog.ts`:
  - scene: `arena`, `central-stage`;
  - experiențe: `the-fool`, `parc-distractii`, `muzeul-planetelor`, `promenada`;
  - baruri: `beraria`, `bar-1`…`bar-4`;
  - mâncare: `food-corner`;
  - sponsori: `sponsor-1`…`sponsor-3`;
  - intrări: `intrare-nord`, `intrare-sud`.
- Case de marcat au barurile, Food Corner și sponsorii.
- `x` și `y` se iau din `map-pins.json`, după id. Până exportă Sebi pinii, folosim poziții provizorii.
- `SCHEDULE`, cu artiști fictivi:
  - headlinerul la Arena, între 22:00 și 23:00;
  - un artist nou la Central Stage, de la 23:00;
  - ultimul set se termină la 03:00.
- `heatColor(load)` întoarce o culoare hex, ca s-o poată folosi și canvas-ul:
  - albastru NIBIRU sub 30% (zonă goală);
  - nuanțele de roz din graficele eps până la 85%;
  - roșu peste 85% (plină);
  - trecerea dintre ele e continuă.

  Culorile se folosesc pe harta organizatorului, pe harta fanului și în panou.
- `loadLevel(load)` întoarce „goală”, „normală” sau „plină”, ca starea să apară și în text.

### 5. Store-ul (5 min)
- `useFestival` (Zustand) ține:
  - ora festivalului, `minute` (după miezul nopții trece de 1440);
  - `zones`, cu `people`, `load` și `waitMin` pentru fiecare zonă;
  - `quests`;
  - `points`, adică soldul și istoricul.
- Acțiunile:
  - `setSnapshot(snapshot)`, apelată de simulator de două ori pe secundă, începând cu faza 1;
  - `addPoints(source, amount, label)`, singura cale prin care se dau puncte.
- Pornim cu datele fixe de la 21:30 din `fixed.ts`. Au cel puțin o zonă plină, una normală și una goală.
- Componentele citesc câte o zonă (`useFestival((s) => s.zones[id])`), ca să nu se redeseneze toată pagina.

### 6. Pagina organizatorului (7 min)

```
┌───────────────────────────── Demo HACKSTAGE · date fictive ──────────────────────────────┐
│ NIBIRU     │ Harta festivalului                               21:30 │ ┌────────────┐ │
│            │ în festival · zone pline · cea mai lungă coadă         │ │            │ │
│ Harta      │ ┌────────────────────────────────────────────────────┐ │ │  FanApp    │ │
│ Zone       │ │ harta oficială (MapBase) cu zonele ca puncte       │ │ │            │ │
│            │ │ colorate cu heatColor (map2d)                      │ │ │ Hartă      │ │
│            │ └────────────────────────────────────────────────────┘ │ │ Wallet     │ │
│            │ Zone: nume, bara de aglomerare, oameni, coadă          │ └────────────┘ │
└────────────┴────────────────────────────────────────────────────────┴────────────────┘
```

- Cifrele și culorile vin din store. Așa se vede că harta și panoul citesc aceleași date pe care le va citi și Sebi.
- Navigația are doar secțiunile din pagină, fără link-uri spre pagini care încă nu există.

### 7. Teste, verificare, commit (5 min)
- Vitest:
  - zonele: 17 zone, id-uri unice, fiecare id există în `MAP_CATALOG`, `x` și `y` între 0 și 100, capacitate pozitivă, case de marcat la baruri, mâncare și sponsori;
  - `heatColor` și `loadLevel` la 0, 0,29, 0,30, 0,85, 0,86 și 1;
  - store-ul: `setSnapshot` și `addPoints`.
- Rulăm `pnpm typecheck`, `pnpm lint`, `pnpm test` și `pnpm build`.
- Facem capturi:
  - `/` la 1440×900 și la 1920×1080, ca să vedem că telefonul încape;
  - `/app` la 390×844.
- Commit pe `marian`, apoi pull request în `develop`.

## Ce primește Sebi la sincronizare

```ts
import { ZONES, SCHEDULE, type ZoneId } from "@/data/zones"; // id-urile din map-catalog.ts
import { useFestival } from "@/store/festival";
import { heatColor, loadLevel } from "@/lib/heat";

const arena = useFestival((s) => s.zones.arena); // { people, load, waitMin }
const fill = heatColor(arena.load);              // aceeași culoare pe toate hărțile
```

**Ce are de făcut Sebi:**
- **Pinii:** îi exportă din editor în `map-pins.json`. Zonele își iau automat pozițiile de acolo.
- **Unirea cu `develop`:** după ce faza 0 intră în `develop`, unește `develop` în `sebi`. La fișierele platformei (`package.json`, `layout.tsx`, `page.tsx`, `site-header.tsx`) păstrează versiunea din `develop`.
- **pnpm:** trece pe pnpm (`corepack enable`), pentru că `package-lock.json` dispare.
- **Planul lui:** `PLAN.md` și `.ai/STATUS.md` sunt scrise după o versiune mai veche a planului vostru. Au încă harta 3D în faza 6 și alte ore pentru faze.

## De lămurit

- **Instrucțiunile AI ale lui Sebi:** `CLAUDE.md`, `GEMINI.md` și `.ai/` ajung în `develop` cu primul lui pull request. Trebuie decis dacă le mută într-un folder al lui sau dacă le ține în afara lui `develop`.
- **`AI_USAGE.md`:** dacă regulamentul cere un jurnal al folosirii AI, ținem unul comun.
- **Porțile:** planul spune „poarta B”, iar pinii sunt `intrare-nord` și `intrare-sud`.
- **Scara hărții:** lățimea de 700 m din `map.ts` e estimată. Contează pentru minutele de mers până la stație.
