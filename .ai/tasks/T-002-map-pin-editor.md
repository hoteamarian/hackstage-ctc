# T-002: Editorul de pini pe harta oficială (2D)
Prioritate: P0
Scop: pe `/dev/map-editor`, Sebi vede harta oficială NIBIRU decupată și o listă cu 24 de locații; le trage pe hartă, le mută, le scoate, apoi apasă „Exportă” și primește `map-pins.json` cu x, y în procente.

Context: planul echipei e `docs/PLAN.md`, partea noastră `docs/PLAN-SEBI.md`. **Lucrăm întâi în 2D.** x, y (0–100, procente din decupaj) sunt aceleași coordonate ca în contractul lui Marian (`Zone.x`, `Zone.y`); Marian folosește **aceeași imagine și același decupaj** (`src/data/map.ts`). Heatmap-ul e al lui Marian: în task-ul ăsta nu există heatmap.

Imaginea e deja în repo: `public/map/nibiru-2026.webp` (3840 × 2016 px).

Există deja (scrise de arhitect, NU le modifici): `src/data/map.ts`, `src/data/map-catalog.ts`, `src/data/map-pins.json`. Specificația lor de mai jos e doar ca referință.

Fișiere permise (creare):
- `src/components/map/MapBase.tsx`, `src/components/map/PinMarker.tsx`, `src/components/map/categories.ts`
- `src/components/map/editor/PinEditor.tsx`, `src/components/map/editor/PinList.tsx`, `src/components/map/editor/use-editor-pins.ts`
- `src/app/dev/map-editor/page.tsx`
- `AI_USAGE.md`, `.ai/reports/T-002-map-pin-editor.md`

Nu atinge: orice alt fișier. Fără librării noi (drag & drop cu API-urile browserului).

## Specificație

### `src/data/map.ts` (contract comun cu Marian: imaginea și decupajul)
```ts
export const MAP_IMAGE = { src: "/map/nibiru-2026.webp", width: 3840, height: 2016 } as const;
/** Zona festivalului din imaginea oficială, în pixeli ai imaginii originale (fără legendă, parcare, logo). */
export const MAP_CROP = { x: 1476, y: 403, width: 2364, height: 1613 } as const;
export const MAP_ASPECT = MAP_CROP.width / MAP_CROP.height;
export type PinCategory = "stage" | "bar" | "food" | "sponsor" | "experience" | "entrance" | "facility";
export interface MapPin { id: string; x: number; y: number } // x, y: 0–100, procente din MAP_CROP, cu 1 zecimală
export interface MapPinsFile { version: 1; crop: typeof MAP_CROP; pins: MapPin[] }
export function clampPct(n: number): number // limitează la 0–100 și rotunjește la 1 zecimală
```

### `src/data/map-catalog.ts`
`export interface CatalogItem { id: string; name: string; category: PinCategory; code?: string }` și `MAP_CATALOG: CatalogItem[]`, exact lista de mai jos (id-urile sunt cele pe care le va folosi și Marian în `zones.ts`; nume de sponsori și baruri inventate, fără mărci):

| id | name | category | code |
|---|---|---|---|
| arena | NIBIRU Arena | stage | A |
| central-stage | NIBIRU Central Stage | stage | B |
| beraria | Berăria NIBIRU | bar | C |
| the-fool | The Fool, stand-up | experience | D |
| hype-play | Hype Play | experience | E |
| parc-distractii | Parcul de distracții | experience | F |
| muzeul-planetelor | Muzeul Planetelor | experience | G |
| roata | Roata panoramică | experience | H |
| food-corner | Food Corner | food | |
| promenada | Promenada și Fashion Street | experience | |
| sponsor-1 | Stand Orbit Cola | sponsor | |
| sponsor-2 | Stand Nova Bank | sponsor | |
| sponsor-3 | Stand Lunar Mobile | sponsor | |
| bar-1 | Bar Arena | bar | |
| bar-2 | Bar Central | bar | |
| bar-3 | Bar Promenadă | bar | |
| bar-4 | Bar Intrare | bar | |
| intrare-nord | Intrare nord | entrance | |
| intrare-sud | Intrare sud | entrance | |
| wc-1 | Toalete nord | facility | |
| wc-2 | Toalete sud | facility | |
| medic | Punct medical | facility | |
| help-desk | Help desk | facility | |
| top-up | Top-up | facility | |

### `src/data/map-pins.json`
Inițial: `{ "version": 1, "crop": { "x": 1476, "y": 403, "width": 2364, "height": 1613 }, "pins": [] }`. Sebi îl înlocuiește cu fișierul exportat.

### `src/components/map/categories.ts`
`CATEGORY_LABEL` (română: Scene, Baruri, Mâncare, Sponsori, Experiențe, Intrări, Facilități) și `CATEGORY_CLASS` (fundal + text din tokeni, fără hex): stage `bg-brand-purple text-black`, bar `bg-brand-blue text-black`, food `bg-brand-gold text-black`, sponsor `bg-primary text-primary-foreground`, experience `bg-success text-black`, entrance `bg-foreground text-background`, facility `bg-card text-foreground border border-input`.

### `src/components/map/MapBase.tsx` (refolosit mai târziu de harta fanului și de Marian)
- Props: `{ children?: ReactNode; className?: string; overlayRef?: Ref<HTMLDivElement> }`.
- Un `div` `relative w-full overflow-hidden` cu `aspect-ratio: MAP_CROP.width / MAP_CROP.height`. Înăuntru, imaginea întreagă (`<img>`, `draggable={false}`, `select-none`, `alt="Harta oficială NIBIRU 2026"`) poziționată absolut ca să se vadă doar decupajul: `width = MAP_IMAGE.width / MAP_CROP.width × 100%`, `left = −MAP_CROP.x / MAP_CROP.width × 100%`, `top = −MAP_CROP.y / MAP_CROP.height × 100%`, `max-width: none`.
- Peste ea, un strat `absolute inset-0` (primește `overlayRef`) în care se randează `children`. Copiii se poziționează cu `left: x%`, `top: y%`.

### `src/components/map/PinMarker.tsx`
- Props: `{ item: CatalogItem; x: number; y: number; selected?: boolean; onPointerDown?: (e) => void }`.
- `absolute`, `left: x%`, `top: y%`, `-translate-x-1/2 -translate-y-full`: o pastilă rotunjită cu `code` (dacă există) sau inițiala categoriei, culoarea din `CATEGORY_CLASS`, și sub ea un vârf mic; numele scurt apare la hover și mereu când e `selected`. `touch-action: none`, `cursor-grab` (`cursor-grabbing` în timpul tragerii). Țintă minimă 32 × 32 px.

### `src/components/map/editor/use-editor-pins.ts`
- Starea: `Record<string, { x: number; y: number }>`. La pornire: din `localStorage["map-editor:pins:v1"]` dacă există, altfel din `src/data/map-pins.json`. Orice schimbare se salvează în `localStorage`.
- Funcții: `place(id, x, y)`, `remove(id)`, `resetToFile()`, `exportFile(): MapPinsFile` (pinii în ordinea din `MAP_CATALOG`, cu `clampPct`).

### `src/components/map/editor/PinList.tsx`
- Coloană de 320 px pe desktop: titlu „Locații” + contor „{puse} din 24 puse”; filtre pe categorii (`Segmented` sau butoane-pastilă, „Toate” + cele 7); lista de rânduri (`Row` sau rând simplu): pastila categoriei, nume, stare „Pus” / „De pus”; locațiile nepuse primele.
- Rândul e `draggable`; `onDragStart` pune `id`-ul în `dataTransfer` (`text/plain`).
- Click pe un rând îl selectează (alternativă la drag: după selecție, un click pe hartă îl pune acolo). Rândul unei locații puse are un buton mic „Scoate”.

### `src/components/map/editor/PinEditor.tsx` (`"use client"`)
- Layout: pe ecrane ≥ 1024 px, `PinList` în stânga și harta în dreapta (`grid grid-cols-[320px_1fr] gap-6`); sub 1024 px, harta sus și lista dedesubt.
- Pe hartă (`MapBase` cu `overlayRef`):
  - `onDragOver` → `preventDefault`; `onDrop` → citește `id`, calculează `x = (clientX − rect.left) / rect.width × 100`, `y` la fel, `place(id, x, y)`.
  - Click pe hartă cu o locație selectată din listă → `place` la acel punct, apoi deselectează.
  - Un pin pus se mută cu pointer events: `onPointerDown` → `setPointerCapture`, la `pointermove` se actualizează poziția (la fiecare mișcare, din rect-ul stratului), la `pointerup` se salvează. Fără sărituri: pinul rămâne sub cursor cu offset-ul de la apăsare.
  - Tasta `Delete` / `Backspace` scoate pinul selectat; `Escape` deselectează.
- Bara de acțiuni deasupra hărții: „Exportă” (`Button`, varianta `default`: singurul roz de pe ecran) → descarcă `map-pins.json` (Blob, `JSON.stringify(file, null, 2)`); „Copiază JSON” (`outline`) → `copyText` din `@/lib/copy` + toast „JSON copiat”; „Resetează” (`ghost`) → `resetToFile()` după `confirm("Ștergi pozițiile nesalvate?")`.
- Sub hartă, text mic `muted`: coordonatele pinului selectat („x 42,3 · y 61,0”).

### `src/app/dev/map-editor/page.tsx`
Container `mx-auto max-w-[1400px] px-4 py-6`, `<h1 className="text-h1">Editor de pini</h1>`, apoi `PinEditor`.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] Harta arată doar zona festivalului (fără legenda din stânga, parcare, titlul „NIBIRU HARTA OFICIALA 2026”) și își păstrează proporțiile la orice lățime.
- [ ] Tragi „NIBIRU Arena” din listă pe scena A de pe hartă → pinul „A” apare exact unde l-ai lăsat; rândul devine „Pus”, contorul crește.
- [ ] Muți un pin cu mouse-ul: urmărește cursorul fără să sară; după reload rămâne unde l-ai lăsat.
- [ ] Selectezi un rând, apoi click pe hartă → pinul se pune acolo.
- [ ] „Scoate” și `Delete` scot pinul; „Resetează” revine la `map-pins.json`.
- [ ] „Exportă” descarcă `map-pins.json` în formatul `MapPinsFile`, cu x, y între 0 și 100, o zecimală, în ordinea catalogului.
- [ ] Redimensionezi fereastra: pinii rămân pe aceleași locuri de pe hartă.
- [ ] Fișiere atinse doar din lista permisă; nicio culoare hex în componente.

Date de test: catalogul de mai sus; `map-pins.json` gol.
