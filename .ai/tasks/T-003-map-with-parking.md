# T-003: Harta cu parcarea și stația de autobuz (pinii existenți se păstrează)
Prioritate: P0
Scop: harta din editor (și din `MapBase`) arată tot campusul, inclusiv parcarea și stația de autobuz din stânga-sus, fără legendă, titlu și logo; pinii puși deja rămân exact pe aceleași locuri.

Context: acum harta e decupată (`MAP_CROP` v1 = `{ x: 1476, y: 403, width: 2364, height: 1613 }` din imaginea de 3840 × 2016), iar x/y ale pinilor sunt procente din decupajul ăsta. Trecem la **imaginea întreagă** (decupaj v2 = toată imaginea), cu legenda și titlul acoperite. Pinii trebuie convertiți din v1 în v2. `src/data/map.ts` e contract comun cu Marian: schimbi doar ce scrie aici.

**Pasul 0 (primul):** pinii lui Sebi sunt exportați în `external-sources/harta/map-pins.json` (v1, 25 de pini). Copiază-l peste `src/data/map-pins.json`, apoi rulezi migrarea de mai jos pe el.

Fișiere permise:
- creare: `scripts/build-map.mjs`, `scripts/migrate-pins-v2.mjs`, `public/map/nibiru-2026-campus.webp` (generat de script)
- mutare: `public/map/nibiru-2026.webp` → `assets/map/nibiru-2026-original.webp` (sursa scriptului; nu mai e servită)
- modificare: `src/data/map.ts`, `src/data/map-pins.json` (doar prin scriptul de migrare), `src/data/map-catalog.ts` (doar comentariul de la `statie-autobuz`), `src/components/map/editor/use-editor-pins.ts`, `package.json` (doar scripturile `map:build` și `map:migrate`)
- `AI_USAGE.md`, `.ai/reports/T-003-map-with-parking.md`

Nu atinge: alte fișiere. Fără librării noi (`sharp` e deja în `node_modules`, adus de Next; îl folosești doar în script, nu în aplicație).

## Specificație

### 1. `scripts/build-map.mjs` (rulat cu `npm run map:build`)
- Citește `assets/map/nibiru-2026-original.webp` cu `sharp`.
- Acoperă două zone cu dreptunghiuri pline (coordonate în pixeli ai imaginii originale), fiecare în culoarea eșantionată dintr-un pixel de lângă ea:
  - **Legenda** (inclusiv „GARA COSTINESTI”): `{ x: 170, y: 600, width: 1160, height: 1416 }` (până jos), culoarea din pixelul `(1357, 1342)`.
  - **Titlul și logo-ul** „NIBIRU / HARTA OFICIALA 2026”: `{ x: 2730, y: 130, width: 830, height: 270 }`, culoarea din pixelul `(2683, 358)`.
  - Eșantionarea: `sharp(...).extract({ left, top, width: 1, height: 1 }).raw().toBuffer()` → `rgb`. Scriptul afișează în consolă cele două culori.
  - Acoperirea: `composite` cu câte un `Buffer` SVG `<svg width height><rect width="100%" height="100%" fill="rgb(r,g,b)"/></svg>` la `left`/`top`.
- Scrie `public/map/nibiru-2026-campus.webp` (aceeași dimensiune, 3840 × 2016, `webp({ quality: 85 })`).
- Dacă după generare marginile legendei sau ale titlului încă se văd, mărești dreptunghiurile cu câte 10–20 px și notezi valorile finale în raport.

### 2. `src/data/map.ts`
```ts
export const MAP_IMAGE = { src: "/map/nibiru-2026-campus.webp", width: 3840, height: 2016 } as const;
/** v2: toată imaginea (campus + parcare + stația de autobuz); legenda și titlul sunt acoperite în imagine. */
export const MAP_CROP = { x: 0, y: 0, width: 3840, height: 2016 } as const;
/** Decupajul vechi (v1), doar pentru migrarea pinilor. */
export const MAP_CROP_V1 = { x: 1476, y: 403, width: 2364, height: 1613 } as const;
export interface MapPinsFile { version: 2; crop: typeof MAP_CROP; pins: MapPin[] }
/** Convertește un pin din procente v1 în procente v2 (prin pixelii imaginii originale), cu clampPct. */
export function migratePinV1(p: MapPin): MapPin
```
- Formula: `px = V1.x + p.x/100 × V1.width`, `py = V1.y + p.y/100 × V1.height`; `x = px / MAP_CROP.width × 100`, `y = py / MAP_CROP.height × 100`.
- `MAP_WIDTH_M = 1137` (aceeași scară ca înainte: 700 m pe 2364 px → 1137 m pe 3840 px; tot estimată). `MAP_ASPECT`, `MAP_HEIGHT_M`, `distanceM`, `walkMinutes`, `clampPct` rămân cum sunt.

### 3. `scripts/migrate-pins-v2.mjs` (rulat o singură dată cu `npm run map:migrate`)
- Citește `src/data/map-pins.json`. Dacă `version === 1`: convertește fiecare pin cu aceeași formulă ca `migratePinV1` (copiată în script, cu constantele v1/v2), scrie înapoi cu `version: 2` și `crop` v2, `JSON.stringify(…, null, 2)`. Dacă e deja `version: 2`, nu face nimic și spune asta în consolă.
- Afișează pentru fiecare pin `id: (x1, y1) → (x2, y2)`.

### 4. `use-editor-pins.ts`
- Cheia nouă: `localStorage["map-editor:pins:v2"]`.
- La încărcare: dacă există v2, o folosește. Altfel, dacă există `map-editor:pins:v1`, convertește fiecare pin cu `migratePinV1`, salvează în v2 și **păstrează v1 neatinsă** (copie de siguranță). Altfel, din `map-pins.json`.
- `resetToFile()` și `exportFile()` lucrează cu formatul v2 (`version: 2`).

### 5. `map-catalog.ts`
- Comentariul de la `statie-autobuz` devine: „Stația de autobuz din parcare (stânga-sus pe hartă, «STATIE AUTOBUZ»).”

## Criterii de acceptare
- [ ] `npm run map:build` generează `public/map/nibiru-2026-campus.webp`; legenda din stânga, „GARA COSTINESTI”, titlul și logo-ul NIBIRU nu se mai văd; parcarea, heliportul și stația de autobuz se văd.
- [ ] `npm run map:migrate` convertește `map-pins.json` (v1 → v2) și listează pinii.
- [ ] În `/dev/map-editor`, harta arată tot campusul; toți pinii puși înainte stau pe aceleași clădiri ca înainte (ex. „A” pe Arena, „B” pe Central Stage), atât cei din fișier, cât și cei din `localStorage`.
- [ ] Pinul BUS se poate muta pe stația de autobuz din parcare; „Exportă” dă `version: 2`.
- [ ] `localStorage["map-editor:pins:v1"]` rămâne neatins.
- [ ] `npm run build` și `npm run lint` trec; fișiere atinse doar din lista permisă.

Date de test: pinii existenți ai lui Sebi.
