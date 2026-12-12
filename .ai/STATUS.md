# STATUS.md

**Rezumat (12 dec):** urmăm planul echipei (`docs/PLAN.md` v2, Marian: quest-uri + coada virtuală la autobuz). Partea lui Sebi (`PLAN.md`): harta oficială și pinii, drumul până la destinație pe telefon, `DestinationClue`, `ArtistGuessCard`, harta 3D la final (faza 6).

## Gata
- Design NIBIRU din eps-main. Shell provizoriu. Rulează: `npm run dev` → http://localhost:3000.
- T-002 editorul de pini (`/dev/map-editor`): REVIEW OK.
- Contractul hărții (`src/data/map.ts`: imagine, decupaj, scară estimată, `distanceM`, `walkMinutes`), catalog de 25 de locații (inclusiv `statie-autobuz`).

## De făcut de Sebi
- Pune cei 25 de pini, „Exportă”, înlocuiește `src/data/map-pins.json`, apoi push ca Marian să-i folosească în `zones.ts`.

## De lămurit cu Marian
- Id-urile din `map-catalog.ts` = id-urile din `zones.ts`; numele porților (planul lui zice „poarta B”).
- Harta lui 2D folosește `MapBase` + `map.ts` (aceeași imagine și decupaj).
- Scara hărții (700 m lățime, estimat).

## În lucru
- —

## Următorul
- T-003: drumul până la destinație pe telefonul fanului (harta oficială, „Tu ești aici”, țintă, distanță, minute).
- Apoi: `DestinationClue`, `ArtistGuessCard`; harta 3D în faza 6.
