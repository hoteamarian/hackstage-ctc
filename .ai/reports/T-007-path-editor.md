# T-007: Editorul de alei (graful de drumuri pe harta 2D)
STATUS: GATA
Fișiere:
- `src/data/map-paths.json` (creat)
- `src/components/map/paths.ts` (creat)
- `src/components/map/editor/use-editor-paths.ts` (creat)
- `src/components/map/editor/PathEditor.tsx` (creat)
- `src/app/dev/path-editor/page.tsx` (creat)
- `AI_USAGE.md`
- `.ai/reports/T-007-path-editor.md`

Ce am făcut:
- Am creat `src/data/map-paths.json` gol (`version: 1`, `crop: MAP_CROP`) și `src/components/map/paths.ts` (`PathNode`, `MapPathsFile`, `getPathGraph` cu validare noduri/muchii fără bucle sau duplicate, `graphStats`, `distancePointToSegmentM` în metri cu `MAP_WIDTH_M`/`MAP_HEIGHT_M`, `pinsFarFromGraph`).
- Am implementat `use-editor-paths.ts` cu `useSyncExternalStore` pe `localStorage["map-editor:paths:v1"]` (fallback la `map-paths.json`), id-uri `n1, n2, …`, `addNode`, `moveNode`, `removeNode`, `addEdge`, `removeEdge`, `splitEdge`, `undo` (ultimele 50 de stări), `resetToFile` și `exportFile`.
- Am creat `PathEditor.tsx` și pagina `/dev/path-editor` cu zoom `1×`/`2×`/`3×`, pini de referință (`opacity-60`, `pointer-events-none`), modul „Desenează” (click nou legat, snap < 12 px pe nod existent, T-intersection `splitEdge` < 8 px pe muchie, drag pe nod cu prag 4 px, `Esc` / „Termină aleea”), modul „Șterge” (click pe nod sau muchie cu zonă 12 px), `Ctrl+Z` / „Anulează” și panoul din dreapta (noduri, muchii, componente nelegate cu `text-danger` când > 1, noduri izolate, „Pini departe de alei” cu scroll la pin, „Exportă JSON” și „Resetează la fișier”).
- Am rulat `npm run lint` și `npm run build` (trec fără erori) și am verificat absența culorilor hex.

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] Click, click, click în „Desenează” trasează o alee legată; „Termină aleea” pornește alta. (implementat în `PathEditor.tsx`, neverificat interactiv în browser)
- [ ] Click lângă un nod existent îl refolosește (nu apar două noduri suprapuse); click pe o muchie creează intersecția (muchia se împarte în două). (implementat cu praguri 12 px nod / 8 px muchie, neverificat interactiv în browser)
- [ ] Drag mută un nod, iar muchiile îl urmează; „Șterge” scoate noduri și muchii; `Ctrl+Z` anulează. (implementat cu `dragPreview` + istoric 50 stări, neverificat interactiv în browser)
- [ ] La 2× și 3× desenul rămâne aliniat cu harta, iar click-urile pun nodurile exact sub cursor. (implementat în container cu `width: 100/200/300%` și coordonate relative la `overlayRef`, neverificat vizual în browser)
- [ ] Reîncărcarea paginii păstrează graful (localStorage); exportul dă un JSON valid, care pus în `src/data/map-paths.json` se încarcă identic. (implementat în `use-editor-paths.ts`, neverificat interactiv în browser)
- [ ] Panoul arată corect bucățile nelegate și pinii departe de alei. (implementat cu `graphStats` și `pinsFarFromGraph`, neverificat vizual în browser)
- [x] Fișiere atinse doar din lista permisă. (`git status` și căutare `#...` verificate; fără hex-uri)

Cum testez:
1. Deschide `http://localhost:3000/dev/path-editor`.
2. În modul „Desenează”, dă click, click, click pe o alee albă → se creează nodurile `n1 → n2 → n3` legate cu linie roz; apasă „Termină aleea” (sau `Esc`) și începe o alee nouă.
3. Dă click la < 12 px de un nod existent → îl refolosește și conectează linia fără duplicat. Dă click pe mijlocul unei muchii (< 8 px) → creează o intersecție în T (`splitEdge`).
4. Trage un nod (> 4 px) → muchiile îl urmăresc live; comută pe „Șterge” și dă click pe o muchie sau nod → se șterge; apasă `Ctrl+Z` → revine la starea anterioară.
5. Comută pe `2×` și `3×` și derulează harta → desenul rămâne aliniat, click-urile pun nodurile sub cursor.
6. Verifică în panoul din dreapta „Bucăți nelegate”, „Noduri izolate” și „Pini departe de alei” (click pe un pin derulează harta la el).
7. Dă reload (`F5`) → graful se păstrează; apasă „Exportă JSON” → descarcă `map-paths.json` și copiază JSON-ul.

Întrebări / probleme:
- Niciuna.

REVIEW: OK (Claude, 12 dec). Lint și `tsc` trec; fișiere doar din lista permisă; validarea grafului, componentele și distanța punct–segment (în metri) sunt corecte. Sebi a desenat și a exportat graful (141 noduri, 159 muchii) cu editorul.
Observație: panoul spune câte bucăți nelegate sunt, dar nu și unde. În exportul de la 13:11, bucata separată e drumul din parcare (n1–n23, 23 de noduri); capătul n23 (40, 26,8) e la 22 m de n24 (41,8, 28,1), lângă Intrare nord. Se leagă cu o muchie n23–n24.
