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
- Drumul spre punctele de interes există deja pe harta 3D a site-ului NIBIRU; noi facem distanța până la prieteni. `RouteMap` rămâne generic: cardul quest-ului din faza 4 îl poate folosi și pentru ținta quest-ului, dacă Marian vrea.

## În lucru
- —

## Următorul
- T-003 harta cu parcarea (v2, imagine campus): REVIEW OK.
- T-004 drumul până la destinație (`/dev/route`): REVIEW OK pe cod, de confirmat vizual.
- T-005 cadru iPhone 13 + pinch zoom + acces de pe telefon: REVIEW OK pe cod, de confirmat pe iPhone.
- T-005-fix harta pe tot ecranul + destinația mereu în cadru: REVIEW OK, confirmat pe iPhone.
- T-006 găsește-ți prietenul (`/dev/friends`) + T-006-fix (tap-urile pe butoane/card): REVIEW OK.
- T-007 editorul de alei (`/dev/path-editor`): REVIEW OK. Graful în `src/data/map-paths.json`: 179 noduri, 204 muchii, o bucată (legătura parcare–festival n23–n24 adăugată la copiere). Arena e la 86 m de cea mai apropiată alee (opțional: o alee până la pin).
- T-008 drumul cu A* pe alei: REVIEW OK (merge pe telefon).
- T-008-fix click pe prietenul ales de pe hartă: REVIEW OK.
- T-009 „Confirmă întâlnirea” + urmărire fără dus-întors: REVIEW OK.
- T-010 pagina `/map` (ce vede fanul în demo): REVIEW OK, de confirmat pe iPhone.
- T-011 punct de întâlnire + T-011-fix + T-012 (prietenii merg spre pin, „Toată lumea e aici!”): REVIEW OK, de confirmat pe iPhone.
- T-013 harta întreagă pe ecran, pini mici, card pliabil, legendă, drum până la orice pin: REVIEW OK, de confirmat pe iPhone.
- T-014 mesaje și ping + `/dev/chat`: REVIEW OK, apoi **chat-ul pus pe raft** (Sebi): codul rămâne în `src/components/chat/`, nefolosit.
- T-015 cardul se glisează cu degetul, „Ecran complet”, harta nu mai fuge sub card: REVIEW FIX → T-015-fix: REVIEW OK.
- T-016 doar ping (vibrație unde se poate, ecranul tresare, banner „X ți-a dat ping”), `/dev/ping` cu două telefoane, chat-ul scos din UI: REVIEW FIX → T-016-fix: REVIEW OK, de confirmat pe iPhone. Sincronizare doar în același browser (decis de Sebi, momentan).
- Ghicește artistul: amânat, de discutat.
- Graful de alei actualizat de Sebi (alee până la Arena): 194 noduri, 228 muchii, o bucată, copiat în `src/data/map-paths.json`.
- Apoi: `DestinationClue`; harta 3D în faza 6.
