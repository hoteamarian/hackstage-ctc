# T-007: Editorul de alei (graful de drumuri pe harta 2D)
Prioritate: P1
Scop: Sebi desenează peste harta oficială aleile albe ca o rețea de puncte legate între ele (noduri și muchii), o salvează și o exportă în `src/data/map-paths.json`. Pe rețeaua asta, T-008 va calcula drumul cu A*, ca linia să urmeze aleile, nu să taie prin clădiri.

De ce graf desenat de mână și nu detectare din pixeli: pe imagine, fundalul crem din jurul scenelor are aproape aceeași culoare ca aleile, iar copacii și iconițele stau peste alei. O mască din culori ar da drumuri zimțate și găuri. Un graf de ~60–120 de noduri se desenează în ~20–30 de minute, iar A* pe el e instant și arată curat.

Fișiere permise:
- noi: `src/data/map-paths.json`, `src/components/map/paths.ts`, `src/components/map/editor/PathEditor.tsx`, `src/components/map/editor/use-editor-paths.ts`, `src/app/dev/path-editor/page.tsx`
- `AI_USAGE.md`, `.ai/reports/T-007-path-editor.md`

Nu atinge: alte fișiere (nici editorul de pini, nici `RouteMap`). Fără librării noi, fără hex.

## Specificație

### 1. Datele: `src/data/map-paths.json` și `src/components/map/paths.ts`
```ts
export interface PathNode { id: string; x: number; y: number }      // x, y 0–100 din MAP_CROP, ca pinii
export interface MapPathsFile { version: 1; crop: typeof MAP_CROP; nodes: PathNode[]; edges: [string, string][] }
export function getPathGraph(): MapPathsFile;                         // citește JSON-ul, validează (noduri cu coordonate finite, muchii doar între noduri existente, fără bucle a–a, fără duplicate a–b / b–a)
export function graphStats(file: MapPathsFile): { nodes: number; edges: number; components: number; isolated: string[] };
export function pinsFarFromGraph(file: MapPathsFile, maxM?: number): string[];   // id-urile locațiilor (getLocations) mai departe de maxM (implicit 25 m) de cea mai apropiată muchie
```
- Fișierul inițial: `{ "version": 1, "crop": <MAP_CROP>, "nodes": [], "edges": [] }`.
- Id-urile nodurilor: `n1`, `n2`, … (noul id = cel mai mare număr + 1).
- Distanțele se calculează mereu în metri cu `distanceM` (axele x și y au scări diferite în procente).

### 2. `use-editor-paths.ts`
La fel ca `use-editor-pins.ts`: starea în localStorage `map-editor:paths:v1`, iar dacă lipsește, din `map-paths.json`. Acțiuni: `addNode(x, y)`, `moveNode(id, x, y)`, `removeNode(id)` (cu muchiile lui), `addEdge(a, b)` (ignoră duplicatele și buclele), `removeEdge(a, b)`, `splitEdge(a, b, x, y)` (nod nou pe muchie: a–b devine a–n și n–b; întoarce id-ul nou), `undo()` (ultimele 50 de stări), `resetToFile()`, `exportFile(): MapPathsFile`. Coordonatele cu `clampPct`.

### 3. `PathEditor.tsx` (pagina `/dev/path-editor`, titlu „Editor de alei”)
- **Harta:** `MapBase` într-un container cu scroll; zoom cu butoanele „1×”, „2×”, „3×” (lățimea hărții = 100 / 200 / 300 % din container). Pinii (`getLocations`) se văd ca referință cu `PinMarker`, estompați (`opacity-60`) și fără interacțiune.
- **Desenul:** SVG peste hartă (`viewBox 0 0 100 100`, `preserveAspectRatio="none"`, `vectorEffect="non-scaling-stroke"`): muchiile cu linie `stroke="var(--primary)"` de 3 px, nodurile ca cercuri HTML de 12 px (`bg-background border-2 border-primary`), nodul selectat mai mare, cu `ring-2 ring-foreground`.
- **Modul „Desenează”** (implicit), ca un creion care trasează linii legate:
  - click pe o zonă goală → nod nou; dacă era un nod selectat, se adaugă și muchia selectat–nou; nodul nou devine selectat (deci click, click, click trasează o alee).
  - click la mai puțin de 12 px de un nod existent → se folosește nodul ăla (fără nod nou): muchie de la cel selectat (dacă există) și devine selectat.
  - click la mai puțin de 8 px de o muchie (și nu lângă un nod) → `splitEdge` în punctul proiectat pe muchie, plus muchia de la cel selectat. Așa se fac intersecțiile în T.
  - `Esc` sau butonul „Termină aleea” → nimic selectat (următorul click începe o alee nouă).
  - drag pe un nod (prag 4 px) → îl mută; un click fără drag îl selectează.
- **Modul „Șterge”:** click pe nod → `removeNode`; click pe muchie (zonă de atingere de 12 px, linie transparentă peste cea vizibilă) → `removeEdge`.
- `Ctrl+Z` / butonul „Anulează” → `undo()`.
- **Panoul din dreapta:** numărul de noduri și de muchii; „Bucăți nelegate: N” (avertisment `text-danger` dacă N > 1); nodurile izolate; lista „Pini departe de alei” (`pinsFarFromGraph`), cu click pe un pin din listă care derulează harta la el. Butoanele „Exportă JSON” (descarcă `map-paths.json` și copiază în clipboard, ca la pini), „Resetează la fișier” (cu confirmare).

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] Click, click, click în „Desenează” trasează o alee legată; „Termină aleea” pornește alta.
- [ ] Click lângă un nod existent îl refolosește (nu apar două noduri suprapuse); click pe o muchie creează intersecția (muchia se împarte în două).
- [ ] Drag mută un nod, iar muchiile îl urmează; „Șterge” scoate noduri și muchii; `Ctrl+Z` anulează.
- [ ] La 2× și 3× desenul rămâne aliniat cu harta, iar click-urile pun nodurile exact sub cursor.
- [ ] Reîncărcarea paginii păstrează graful (localStorage); exportul dă un JSON valid, care pus în `src/data/map-paths.json` se încarcă identic.
- [ ] Panoul arată corect bucățile nelegate și pinii departe de alei.
- [ ] Fișiere atinse doar din lista permisă.
