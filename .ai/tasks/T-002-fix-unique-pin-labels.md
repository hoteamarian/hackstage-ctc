# T-002-fix: Etichete unice pe pini (două „E” în editor)
Prioritate: P0
Scop: fiecare dintre cele 25 de locații are o etichetă unică pe pin și în listă; nicio etichetă nu se repetă și nu se confundă cu literele oficiale de pe hartă.

Cauza: `PinMarker` arată `code` (litera din legenda oficială) sau, dacă lipsește, inițiala categoriei. Promenada (experience, fără cod) primește „E”, ca Hype Play (cod oficial E); barurile ar primi „B”, ca Central Stage.

Fișiere permise (modificare):
- `src/data/map-catalog.ts` (doar câmpul nou `label` și verificarea de unicitate; nu schimbi id-uri, nume, categorii, `code` sau `zone`)
- `src/components/map/PinMarker.tsx`, `src/components/map/editor/PinList.tsx`
- `AI_USAGE.md`, `.ai/reports/T-002-fix-unique-pin-labels.md`

Nu atinge: `src/data/map.ts`, `src/data/map-pins.json`, alte fișiere.

## Specificație

### `map-catalog.ts`
- `CatalogItem` primește `label: string` (1–3 caractere, obligatoriu). `code` rămâne doar litera oficială din legendă.
- Valorile exacte:

| id | label | | id | label |
|---|---|---|---|---|
| arena | A | | bar-1 | B1 |
| central-stage | B | | bar-2 | B2 |
| beraria | C | | bar-3 | B3 |
| the-fool | D | | bar-4 | B4 |
| hype-play | E | | intrare-nord | IN |
| parc-distractii | F | | intrare-sud | IS |
| muzeul-planetelor | G | | statie-autobuz | BUS |
| roata | H | | wc-1 | WC1 |
| food-corner | FC | | wc-2 | WC2 |
| promenada | PR | | medic | + |
| sponsor-1 | S1 | | help-desk | ? |
| sponsor-2 | S2 | | top-up | TU |
| sponsor-3 | S3 | | | |

- Sub `MAP_CATALOG`, o verificare care rulează doar în dezvoltare (`process.env.NODE_ENV !== "production"`): dacă există `id` sau `label` duplicat, `console.error("map-catalog: duplicat", ...)` cu valorile duplicate.

### `PinMarker.tsx`
- Pastila arată mereu `item.label` (nu `code`, nu inițiala categoriei). Pentru etichete de 2–3 caractere, pastila se lățește (`min-w-8 px-1.5`, text `text-xs font-bold`), rămâne rotunjită și cu țintă ≥ 32 px.

### `PinList.tsx`
- În fiecare rând, pastila categoriei arată tot `item.label`, ca rândul și pinul de pe hartă să se potrivească.

## Indicații pentru Sebi la plasare (nu e cod)
- Literele A–H se pun pe cercurile **mov** cu aceeași literă de pe harta oficială.
- Sponsorii (S1–S3) se pun pe standuri cu litere **roz** (partenerii de pe hartă); oricare trei.
- `statie-autobuz` (BUS): la marginea din stânga, lângă Intrare nord (stația e peste calea ferată).

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] În `/dev/map-editor`, cele 25 de rânduri au 25 de etichete diferite; Promenada arată „PR”, Hype Play „E”, barurile B1–B4.
- [ ] Pinii puși deja (din `localStorage`) rămân pe loc după schimbare și arată noua etichetă.
- [ ] În consolă nu apare `map-catalog: duplicat`.
- [ ] Fișiere atinse doar din lista permisă; id-urile din catalog neschimbate.
