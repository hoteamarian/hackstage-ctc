# STATUS.md

**Rezumat (12 dec):** urmăm planul echipei (`docs/PLAN.md` v2, Marian: quest-uri + coada virtuală la autobuz). Partea lui Sebi (`docs/PLAN-SEBI.md`): harta oficială și pinii, drumul până la destinație pe telefon, `DestinationClue`, `ArtistGuessCard`, harta 3D la final (faza 6).

## Gata
- Design NIBIRU din eps-main. Shell provizoriu. Rulează: `npm run dev` → http://localhost:3000.
- T-002 editorul de pini (`/dev/map-editor`) + T-002-fix (etichete unice): REVIEW OK.
- Contractul hărții (`src/data/map.ts`: imagine, decupaj, scară estimată, `distanceM`, `walkMinutes`), catalog de 25 de locații: 17 zone simulate + 8 puncte (inclusiv `statie-autobuz`).

## De făcut de Sebi
- Pini puși și exportați (25). După T-003: mută BUS pe stația din parcare, verifică H (Roata) și PR (Promenada / Fashion Street).

## De lămurit cu Marian
- Id-urile din `map-catalog.ts` = id-urile din `zones.ts`; numele porților (planul lui zice „poarta B”).
- Harta lui 2D folosește `MapBase` + `map.ts` (aceeași imagine și decupaj).
- Scara hărții (700 m lățime, estimat).

## În lucru
- —

## Următorul
- T-003 harta cu parcarea (v2, imagine campus): REVIEW OK.
- T-004: drumul până la destinație pe telefonul fanului (scris, de dat lui Gemini).
- Apoi: `DestinationClue`, `ArtistGuessCard`; harta 3D în faza 6.
