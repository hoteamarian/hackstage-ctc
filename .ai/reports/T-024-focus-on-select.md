# T-024: Harta se centrează și face zoom pe ce alegi

STATUS: GATA

## Fișiere
- `src/components/map/RouteMap.tsx` (modificat)
- `src/components/map/MapScreen.tsx` (modificat)
- `src/components/missions/MissionsScreen.tsx` (modificat)
- `src/components/nav.ts` (modificat)
- `.ai/reports/T-024-focus-on-select.md` (creat)

## Ce am făcut
- Extins [RouteMap.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/RouteMap.tsx) cu prop-ul opțional `focus?: { key: string | number; x: number; y: number; radiusM?: number } | null`:
  - sincronizat în timpul randării cu `prevFocusKey` pentru a salva `{ x, y, radiusM: focus.radiusM ?? 120 }` în starea `focusPoint`;
  - calculat `focusView` cu `useMemo` prin `fitAboveCard([{ x: x - dx, y: y - dy }, { x: x + dx, y: y + dy }], effectiveAspect, viewportHeightPx, cardReservePx, bottomInsetPct, { padding: 0.05, maxScale: 6 })` cu `dx = (radiusM / MAP_WIDTH_M) * 100` și `dy = (radiusM / MAP_HEIGHT_M) * 100`, astfel încât să se recalculeze automat când se schimbă `cardReservePx`, `effectiveAspect` sau `viewportHeightPx`;
  - prioritizat `focusView` la începutul lui `baseView`, apelat `reset()` când se schimbă `focusKey` (inclusiv pentru re-tap pe aceeași țintă după pan/pinch), golit `focusPoint` când `target` devine `null` fără `focus`, precum și la butoanele „Centrează” și „Drumul” / „Toată harta” (iar butonul „Centrează” apare și când `focusPoint !== null`).
- Actualizat [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx) cu starea `focusState` (contor monoton `seq`) + `focusOn(p, radiusM?)`, apelat la:
  - alegerea unui prieten (`onFriendSelect`: card, marker pe hartă sau „Arată” din `PingAlert`), cu poziția curentă din `positionsRef`;
  - alegerea unui loc (`selectPlace`: pin de pe hartă sau `MapLegend`);
  - plasarea sau selectarea punctului de întâlnire (`handleMapClick` în modul `picking`, trecerea în `meetup.mode === "active"` și butonul „Punct · {time}”), plus golirea focusului la `handleEndMeetup`.
- Actualizat [MissionsScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionsScreen.tsx) cu `focusState` + `focusOn`:
  - `selectMission(id)` centrează pe locul misiunii (`focusOn(loc)`);
  - `handleBack` și `handleModeChange` golesc `focusState.req`;
  - în modul `hunt`, sincronizarea în timpul randării pe cheia `${hunt.started}-${hunt.step}-${hunt.hint}` (cât timp `!hunt.finished`) apelează `focusOn(zone, radiusM * (hint ? 0.5 : 1) * 1.3)` atât la pornire / indiciu nou / indiciu extra, cât și la reîncărcarea paginii.
- Actualizat [nav.ts](file:///c:/Hackathon/hackstage-ctc/src/components/nav.ts) la item-ul „Misiuni” cu `match: (p) => starts("/missions")(p) || starts("/hunts")(p) || p.startsWith("/m/")`.

## Criterii de acceptare
- [ ] Pe `/map`, tap pe un prieten (din card sau de pe hartă) → harta se mută lin pe el cu zoom, deasupra cardului, iar markerul se vede clar. Al doilea tap pe același prieten, după ce ai mutat harta, recentrează (neverificat interactiv în browser).
- [ ] Tap pe un pin sau pe un loc din legendă → centrare și zoom pe loc (neverificat interactiv în browser).
- [ ] Punctul de întâlnire selectat sau plasat → centrare pe pin (neverificat interactiv în browser).
- [ ] Când „Tu” merge sau prietenul se mișcă, harta nu sare singură (verificat prin lipsa apelurilor `focusOn` în loop-urile de mers; neverificat în browser).
- [ ] „Centrează” revine la vederea de dinainte, cu ruta sau harta întreagă, ca acum (neverificat interactiv în browser).
- [ ] Pe `/missions`, tap pe un pin sau pe un rând din listă → centrare pe locul misiunii, deasupra cardului deschis (neverificat interactiv în browser).
- [ ] Pe `/hunts`, „Pornește hunt-ul” → harta se mută pe zona pasului 1 și o încadrează. „Spre indiciul următor” → pe zona nouă. „Indiciu extra” → pe zona mai mică (neverificat interactiv în browser).
- [ ] Pe `/hunts`, tab-ul „Misiuni” din meniu e activ (neverificat vizual în browser).
- [ ] Pe iPhone, după centrare, pinch și pan merg normal (neverificat pe dispozitiv).
- [x] `npm run lint` și `npx tsc --noEmit` trec fără erori (verificat după ultima editare; `HEX=0`, fără modificări în `use-map-gestures.ts` sau `fit-view.ts`).

## Cum testez
1. Deschide `http://localhost:3000/map`: apasă pe rând pe un prieten din card, pe un marker de prieten de pe hartă, pe un pin sau pe un loc din legendă, apoi mută harta manual și apasă din nou pe același prieten / apasă „Centrează”.
2. Testează „Punct de întâlnire”: atinge harta pentru a plasa pinul, trimite invitațiile, apoi apasă pill-ul „Punct · {oră}”.
3. Deschide `http://localhost:3000/missions`: alege o misiune din listă sau de pe hartă și verifică încadrarea deasupra cardului deschis; revino cu „← Toate misiunile”.
4. Deschide `http://localhost:3000/hunts`: verifică tab-ul „Misiuni” activ în navigație, apasă „Pornește hunt-ul”, „Indiciu extra” și parcurge un pas pentru a vedea reîncadrarea pe fiecare zonă nouă.

REVIEW: OK. Lint 0, tsc 0, /map, /missions, /hunts, /pass, /shop 200; pe /hunts tab-ul „Misiuni” e activ. `focus` e opțional în RouteMap: fără el comportamentul e cel vechi; `focusView` se recalculează după card, un tap repetat recentrează (`reset()` pe cheie nouă), „Centrează” și „Toată harta” golesc focusul. MapScreen centrează la prieten (din card și de pe hartă), loc (pin și legendă), punct de întâlnire (selectat sau plasat); atingerea hărții nu anulează focusul. MissionsScreen centrează la misiune și la fiecare pas/indiciu din hunt (și după reîncărcare). De confirmat pe iPhone: animația și pinch/pan după centrare.
