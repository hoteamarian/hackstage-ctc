# T-002-fix: Etichete unice pe pini (două „E” în editor)
STATUS: GATA
Fișiere:
- `src/data/map-catalog.ts`
- `src/components/map/PinMarker.tsx`
- `src/components/map/editor/PinList.tsx`
- `AI_USAGE.md`
- `.ai/reports/T-002-fix-unique-pin-labels.md`

Ce am făcut:
- Am adăugat câmpul obligatoriu `label: string` pe `CatalogItem` în `src/data/map-catalog.ts` cu cele 25 de etichete unice din specificație (A–H, FC, PR, S1–S3, B1–B4, IN, IS, BUS, WC1, WC2, +, ?, TU), păstrând neschimbate `id`, `name`, `category`, `code` și `zone`, plus verificarea de duplicate în `process.env.NODE_ENV !== "production"`.
- Am actualizat `PinMarker.tsx` să afișeze mereu `item.label` cu pastila lățită (`min-w-8 px-1.5 text-xs font-bold`) și țintă ≥ 32 px.
- Am actualizat `PinList.tsx` să afișeze `item.label` în pastila fiecărui rând pentru potrivire exactă cu pinii de pe hartă.
- Am rulat `npm run lint` și `npm run build` (trec fără erori).

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] În `/dev/map-editor`, cele 25 de rânduri au 25 de etichete diferite; Promenada arată „PR”, Hype Play „E”, barurile B1–B4. (verificat în `src/data/map-catalog.ts`, neverificat vizual în browser)
- [ ] Pinii puși deja (din `localStorage`) rămân pe loc după schimbare și arată noua etichetă. (`use-editor-pins.ts` și `id`-urile nu s-au modificat, neverificat interactiv în browser)
- [ ] În consolă nu apare `map-catalog: duplicat`. (verificarea de dev nu găsește duplicate în cele 25 de intrări, neverificat în consola browserului)
- [x] Fișiere atinse doar din lista permisă; id-urile din catalog neschimbate. (`git status` verificat)

Cum testez:
1. Pornește `npm run dev` și deschide `http://localhost:3000/dev/map-editor`.
2. Verifică în lista din stânga că cele 25 de locații au 25 de etichete unice: Promenada „PR”, Hype Play „E”, barurile „B1”–„B4”, „BUS”, „WC1”, „WC2”, „+”, „?”, „TU” etc.
3. Verifică că pinii deja puși din `localStorage` rămân în aceleași poziții și afișează noua etichetă (`item.label`).
4. Verifică în consola browserului că nu apare `map-catalog: duplicat`.

Întrebări / probleme:
- Niciuna.

REVIEW: OK (Claude, 12 dec). 25 de etichete unice, pin și listă pe `label`, verificare de duplicate în dev, id-uri neschimbate.
