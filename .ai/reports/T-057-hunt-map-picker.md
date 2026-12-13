# T-057: Pașii hunt-ului aleși pe hartă
STATUS: GATA

Fișiere:
- `src/data/hunt.ts` (adăugată funcția pură `clampOffset(offset, radiusM)` care limitează deplasarea la `0,8 × radiusM` și rotunjește la metru)
- `src/components/organizer/content/HuntStepMap.tsx` (nou: `MapBase` cu `overlayRef`, toți pinii `PinMarker size="sm"` — locul pasului selectat, ceilalți cu `opacity-70` — `HuntZone`, click pe pin alege locul ascuns, click pe hartă mută cercul prin `clampOffset`, buton `Zona centrată pe loc` și text explicativ)
- `src/components/organizer/content/HuntEditor.tsx` (buton `Alege pe hartă` / `Ascunde harta` per pas cu o singură hartă deschisă prin `openMapKey`, sincronizare cu select-ul `Locul`, strângere `offsetM` prin `clampOffset` la schimbarea razei)
- `test/hunt-offset.test.ts` (nou: 3 teste unitare pentru `clampOffset`)

Ce am făcut:
1. Am adăugat `clampOffset` în `src/data/hunt.ts` și am scris cele 3 teste în `test/hunt-offset.test.ts`.
2. Am creat `HuntStepMap.tsx` folosind `MapBase`, `PinMarker` (`size="sm"`) și `HuntZone` fără să le modific, permițând selectarea pinului și mutarea zonei de căutare prin click pe hartă sau centrare la `{0, 0}`.
3. Am integrat `HuntStepMap` în `HuntEditor.tsx` cu `openMapKey` și strângere automată a `offsetM` când se modifică raza pasului.
4. Am rulat `pnpm lint`, `pnpm typecheck` și `pnpm test`.

Criterii de acceptare:
- [ ] `Alege pe hartă` la pasul 2 → click pe pinul Roata panoramică → select-ul arată „Roata panoramică”, pinul e selectat, cercul se mută lângă el (`onChange({ placeId, offsetM })` actualizează `draft.steps` în `HuntEditor`; de confirmat vizual în browser).
- [ ] Click lângă pin → cercul se mută acolo, dar locul rămâne mereu în cerc (`clampOffset` la `0,8 × radiusM`; verificat prin teste unitare și implementat în `handleMapClick`).
- [ ] `Salvează hunt-ul` → în aplicația de fan zona pasului e exact cea din editor (`offsetM` e păstrat și salvat prin `setHunt`; de confirmat în browser).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0 erori/0 avertismente, `tsc --noEmit` 0, `vitest run` 26 fișiere / 210 teste trecute).

Cum testez:
- **Organizator (`/misiuni` → Treasure hunt) & Fan (`/app/comoara`):**
  1. Deschide `Treasure hunt`, apasă `Alege pe hartă` la pasul 2, dă click pe pinul `Roata panoramică` (se actualizează select-ul `Locul` și cercul) și apoi click lângă pin (cercul se mută păstrând pinul în interior).
  2. Schimbă `Raza zonei (m)` sau apasă `Zona centrată pe loc`, apoi `Salvează hunt-ul` și verifică zona în `/app/comoara`.

Ce n-am putut face / observații:
- Nu am rulat verificări interactive în browser în această sesiune (click pe hartă/pini în `HuntStepMap` și compararea vizuală cu `/app/comoara` rămân de confirmat manual).

REVIEW: OK (stepIndex în plus și strângerea offset-ului doar de la raza 40: acceptate).
