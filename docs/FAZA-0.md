# Faza 0: schelet și contract

**Când:** sâmbătă, 11:15–12:00. **Cine:** Marian.
**Gata când:** Sebi poate citi zonele și aglomerarea din store, iar pagina organizatorului arată ca Studio-ul din eps: are locul pentru hartă și telefonul în dreapta.

## Decizii

- **Harta e 2D și o face Sebi**, care are deja una. Harta 3D nu se mai face. În faza 0 lăsăm loc pentru harta lui Sebi și desenăm acolo zonele ca puncte colorate, ca să vedem că zonele și store-ul merg împreună.
- **Designul și structura vin din eps:** `D:\Portfolio\eps`, branch-ul `redesign`, commit `3f7e591`, identic cu `origin/main` din `hoteamarian/eps`. Luăm de acolo tokenii de culoare NIBIRU, Instrument Sans și Geist Mono, componentele shadcn peste Base UI, shell-ul organizatorului din Studio și rama de telefon din fosta pagină `/prezentare/bilet`.
- **Din eps nu luăm** API-ul, catalogul, coșul, NIBIRU AI, tema white-label, header-ul și footer-ul fanului și fotografiile.
- **Folosim versiunile din eps.** Sunt deja testate împreună și au apărut acum peste două săptămâni.

## Versiunile

| Pachet | Versiune | De ce |
|---|---|---|
| `next`, `eslint-config-next` | 16.4.6 | din eps; 16.5 a apărut pe 2 decembrie, e prea nouă |
| `react`, `react-dom` | 19.3.0 | din eps |
| `tailwindcss`, `@tailwindcss/turbopack` | 4.3.3 | din eps, cu același loader în `next.config.ts` |
| `@base-ui/react` | 1.9.0 | baza componentelor shadcn `base-nova` |
| `shadcn` | 4.23.1 | `globals.css` importă `shadcn/tailwind.css` |
| `class-variance-authority`, `cn`, `tw-animate-css` | 0.7.1, 0.5.2, 1.4.0 | din eps |
| `lucide-react` | 1.84.0 | din eps |
| `motion` | 14.14.0 | din eps; 15.0 a apărut pe 4 decembrie, e prea nouă |
| `zustand` | 5.1.0 | singurul pachet nou față de eps, apărut pe 6 noiembrie |
| `vitest` | 5.1.2 | din eps |
| `typescript`, `eslint` | 5, 9 | din eps |

Pe laptop sunt deja Node 22.20 și pnpm 9.15.9, la fel ca în eps.

## Ce luăm din eps

| Din eps (`apps/web/`) | În hackstage | Ce schimbăm |
|---|---|---|
| `src/app/globals.css` | `src/app/globals.css` | Păstrăm tokenii, variantele `ui-hover`, `ui-focus`, `ui-active` și scara de text. Scoatem hero-ul, numărătoarea drop-ului, bara de tab-uri de pe mobil și tema white-label. |
| `src/app/layout.tsx` | `src/app/layout.tsx` | Fonturile rămân aceleași, dar fără header, footer și coș. Titlul devine „NIBIRU · Harta festivalului”. |
| `src/components/ui/button.tsx`, `card.tsx`, `row.tsx`, `segmented.tsx` | `src/components/ui/` | neschimbate |
| `src/components/studio/shell.tsx` | `src/components/organizer/shell.tsx` | Bara laterală rămâne. Scoatem asistentul, meniul de comenzi, schimbarea organizatorului și lista de evenimente. Navigația duce la secțiunile paginii, iar telefonul stă în dreapta, ca panoul NIBIRU AI (420 px). |
| `src/components/studio/ui.tsx` | `src/components/organizer/ui.tsx` | Luăm `Stat`, `StatRow`, `SectionTitle`. Bara de ocupare devine bara de aglomerare a zonei. |
| `src/components/demo-band.tsx` | `src/components/demo-band.tsx` | Fără fetch: un text fix, „Oameni și plăți simulate” |
| `src/components/logo.tsx`, `providers.tsx` | la fel | `Providers` păstrează doar `MotionConfig reducedMotion="user"` |
| `src/lib/format.ts` | `src/lib/format.ts` | doar `plural`, `num` și `count` |
| `components.json`, `eslint.config.mjs`, `tsconfig.json`, `next.config.ts` | la rădăcină | `next.config.ts` fără API, redirect-uri și pachetul de catalog |
| rama `Phone` din `prezentare/bilet/page.tsx` (istoric, `2515bf5^`) | `src/components/phone/phone-frame.tsx` | Fără iframe: ecranul fanului e randat direct, ca să citească același store |

Regulile de design din `eps/DESIGN.md` rămân valabile: un singur buton roz pe ecran, culorile de accent doar ca fundal, starea arătată cu text și nu doar cu culoare, fără umbre în pagină și ținte de cel puțin 44 px.

## Structura după faza 0

```
package.json  next.config.ts  tsconfig.json  components.json  eslint.config.mjs  vitest.config.ts  .env.example
src/app/layout.tsx                    fonturile, Providers, banda „simulat”
src/app/globals.css                   tokenii din eps
src/app/page.tsx                      ecranul organizatorului, cu telefonul în dreapta
src/data/zones.ts                     zonele, casele de marcat, programul scenelor (contractul cu Sebi)
src/lib/heat.ts                       heatColor(load), pragurile de 30% și 85%
src/lib/format.ts, utils.ts           din eps
src/store/festival.ts                 store-ul Zustand
src/store/fixed.ts                    datele fixe de la 21:30, înlocuite în faza 1 de simulator
src/components/ui/                    butoane, card, rând, segmented (din eps)
src/components/organizer/             shell-ul, cifrele, lista zonelor, locul hărții
src/components/phone/                 rama telefonului și ecranul fanului
test/                                 testele pentru zone, heatColor și store
```

## Pașii

### 1. `PLAN.md`: harta 2D a lui Sebi (5 min)
- Scoatem faza 5 (harta 3D), rezerva „Harta 3D nu e gata” și întrebarea despre react-three-fiber.
- În „Cine ce face” și în arhitectură: Sebi face harta 2D (`src/components/map/`), iar Marian pune peste ea heatmap-ul (`src/components/heatmap/`).
- Cele două ore rămase libere (22:00–00:00) devin rezervă pentru faza 6.

### 2. Scheletul aplicației (8 min)
- Scriem de mână `package.json` (scripturile `dev`, `build`, `start`, `lint`, `typecheck`, `test`) și configurațiile din eps, fără `create-next-app`, pentru că folderul nu e gol.
- Rulăm `pnpm install`. În `.gitignore` intră `.next/`, `node_modules/` și `.env*.local`. `.env.example` are doar `ANTHROPIC_API_KEY=`.
- Next 16 are API-uri schimbate, așa că citim ghidul din `node_modules/next/dist/docs/` înainte de cod, ca în eps.

### 3. Designul din eps (8 min)
- Copiem fișierele din tabelul de mai sus și le scoatem ce nu ne trebuie.
- Verificăm că `pnpm dev` pornește și că butonul roz și fontul arată ca în eps.

### 4. `zones.ts` și `heatColor` (8 min)
- Tipurile `ZoneKind` și `Zone` sunt exact cele din contractul din `PLAN.md`. Lista e `as const satisfies readonly Zone[]`, deci `ZoneId` e o uniune de id-uri și Sebi are autocompletare.
- Cele 12 zone: `arena`, `central`, `beraria`, `the-fool`, `food-corner`, `promenada`, `parc`, `muzeu`, `sponsor-a`, `sponsor-b`, `sponsor-c`, `intrare`. Casele de marcat sunt la baruri, la mâncare și la sponsori. Pozițiile `x`, `y` sunt provizorii și le potrivim după harta lui Sebi.
- `SCHEDULE`: headlinerul la Arena între 22:00 și 23:00 și artistul nou la Central Stage de la 23:00, ca simulatorul din faza 1 să aibă programul gata.
- `heatColor(load)` întoarce o culoare hex, ca s-o poată folosi și canvas-ul: albastru NIBIRU sub 30% (zonă goală), nuanțele de roz din graficele eps până la 85%, apoi roșu (plină), cu trecere continuă între ele. `loadLevel(load)` întoarce „goală”, „normală” sau „plină”, pentru text.

### 5. Store-ul (5 min)
- `useFestival` (Zustand) ține ora festivalului (`minute`), `zones` (pentru fiecare zonă `people`, `load`, `waitMin`), `quests` și `points` (soldul și istoricul).
- Acțiunile sunt `setSnapshot(snapshot)`, apelată de simulator de două ori pe secundă începând cu faza 1, și `addPoints(source, amount, label)`.
- Pornim cu datele fixe de la 21:30 din `fixed.ts`, care au cel puțin o zonă plină, una normală și una goală, ca să se vadă toate culorile.
- Componentele citesc câte o zonă (`useFestival((s) => s.zones[id])`), ca să nu se redeseneze toată pagina.

### 6. Pagina organizatorului (8 min)

```
┌──────────────────────────── Oameni și plăți simulate ────────────────────────────┐
│ NIBIRU     │ Harta festivalului                          21:30 │ ┌────────────┐ │
│            │ în festival · zone pline · cea mai lungă coadă    │ │  Fan Pass  │ │
│ Harta      │ ┌───────────────────────────────────────────────┐ │ │  0 puncte  │ │
│ Zone       │ │ locul hărții lui Sebi: zonele ca puncte       │ │ │  niciun    │ │
│            │ │ colorate cu heatColor                         │ │ │  quest     │ │
│            │ └───────────────────────────────────────────────┘ │ │  activ     │ │
│            │ Zone: nume, bara de aglomerare, oameni, coadă     │ └────────────┘ │
└────────────┴───────────────────────────────────────────────────┴────────────────┘
```

- Bara laterală apare de la 1536 px. Sub această lățime, navigația trece într-o bară sus, ca hartei să-i rămână loc pe un laptop de 1280 px.
- Telefonul are raport 390:844 și colțuri de 3rem, ca în eps, și se micșorează după înălțimea ecranului. Arată soldul de puncte din store, ca să se vadă că și telefonul citește din store.
- Nu avem link-uri spre pagini care încă nu există: navigația are doar secțiunile din pagină.

### 7. Teste, verificare, commit (5 min)
- Vitest:
  - zonele: 12 zone, id-uri unice, `x` și `y` între 0 și 100, capacitate pozitivă, case de marcat la baruri, mâncare și sponsori;
  - `heatColor` și `loadLevel` la 0, 0,29, 0,30, 0,85, 0,86 și 1;
  - store-ul: `setSnapshot` și `addPoints`.
- Rulăm `pnpm typecheck`, `pnpm lint`, `pnpm test` și `pnpm build`.
- Facem capturi la 1440×900 și la 1920×1080, ca să vedem că telefonul încape și că harta are loc.
- Commit pe `marian`, apoi pull request în `develop`.

## Ce primește Sebi la sincronizare

```ts
import { ZONES, SCHEDULE, type Zone, type ZoneId } from "@/data/zones";
import { useFestival } from "@/store/festival";
import { heatColor, loadLevel } from "@/lib/heat";

const arena = useFestival((s) => s.zones.arena); // { people, load, waitMin }
const fill = heatColor(arena.load);              // aceeași culoare pe hartă și în heatmap
```

Propunerea pentru harta lui: o componentă `<FestivalMap overlay={...} />` cu raport fix, în care pozițiile sunt în procente (0–100), la fel ca `x` și `y` din `zones.ts`. Heatmap-ul se pune ca `overlay` peste ea, în același sistem de coordonate.

## De lămurit

- **Cu Sebi:** cum e făcută harta (imagine, SVG, canvas sau componentă React), unde e fiecare zonă pe ea și dacă îi convine `overlay` pentru heatmap.
- **Numele celor trei sponsori:** până le alegem, rămân „Sponsor A”, „Sponsor B” și „Sponsor C”.
