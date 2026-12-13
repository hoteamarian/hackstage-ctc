# T-016: Doar ping (fără chat): telefonul vibrează și apare o notificare

STATUS: GATA

## Fișiere
- `src/components/ping/ping-store.ts`
- `src/components/ping/PingAlert.tsx`
- `src/components/ping/use-ping-inbox.ts`
- `src/app/dev/ping/page.tsx`
- `src/components/map/MapScreen.tsx`
- `src/components/map/use-friend-finder.tsx`
- `src/app/dev/chat/page.tsx` (șters)
- `.ai/reports/T-016-ping-only.md`
- `AI_USAGE.md`

## Ce am făcut
- Scos UI-ul de chat din [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx) și [use-friend-finder.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/use-friend-finder.tsx) (fără `ChatDialog`, `MessageCircle`, bulină de necitite, toast-uri de mesaj sau locație `shared:`), și șters `src/app/dev/chat/page.tsx` (lăsând `src/components/chat/*` neatins).
- Creat [ping-store.ts](file:///c:/Hackathon/hackstage-ctc/src/components/ping/ping-store.ts) cu `ME_ID`, `sendPing`, `usePings` (`useSyncExternalStore`), `setPingManualHeartbeat`, `isPingManualActive`, cheile `fanpass:ping:v1` (ultimele 100) și `fanpass:ping:manual`, sincronizare `BroadcastChannel("fanpass-ping")` + `storage` și ping înapoi automat la 3 s când modul manual nu e activ.
- Creat [use-ping-inbox.ts](file:///c:/Hackathon/hackstage-ctc/src/components/ping/use-ping-inbox.ts) (ignoră ping-urile vechi din `localStorage` și notifică o singură dată per ping nou) și [PingAlert.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/ping/PingAlert.tsx) (banner `role="status"` `aria-live="assertive"` cu auto-închidere la 6 s, animație `motion` cu fallback pe reduced motion, `navigator.vibrate?.([200, 100, 200])` în `try`, tresărire pe `shakeRef` și butoane „Vezi pe hartă” + „Ping înapoi”).
- Integrat ping-ul în [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx) (buton `BellRing` lângă „Mergi spre …” cu cooldown de 5 s și toast „Ping trimis lui …”, acțiunea „Ping” în toast-ul Mariei via `onPingFriend`, `usePingInbox` + `PingAlert` peste hartă).
- Creat [page.tsx](file:///c:/Hackathon/hackstage-ctc/src/app/dev/ping/page.tsx) (`/dev/ping`) cu heartbeat la 2 s, două `PhoneFrame` pe desktop (`Alex (tu)` cu buton „Ping” + „Jurnal” și telefonul prietenului selectat cu `Segmented`, „Ping lui Alex” și jurnal) și `Segmented` unic pe telefon.

## Criterii de acceptare
- [x] `npm run build` și `npm run lint` trec.
- [x] `/map` nu mai are chat (niciun buton de mesaj, nicio bulină de necitite); `/dev/chat` nu mai există.
- [ ] `/map`: ping către Andrei → toast „Ping trimis”; după ~3 s vine bannerul „Andrei ți-a dat ping”, ecranul tresare, iar „Vezi pe hartă” îl alege pe Andrei.
- [ ] `/dev/ping` pe desktop: „Ping” de la Alex către Maria → telefonul din dreapta (Maria) tresare și arată bannerul instant; „Ping lui Alex” de la Maria → telefonul din stânga tresare; fără ping înapoi automat cât pagina e deschisă.
- [ ] `/map` și `/dev/ping` în două ferestre ale aceluiași browser: ping-ul de pe `/dev/ping` (ca Andrei) apare ca banner pe `/map`.
- [ ] Pe Android/Chrome telefonul vibrează; pe iPhone apare bannerul și ecranul tresare, fără erori în consolă.
- [x] Fișiere atinse doar din lista permisă (fără hex și fără `Math.random`).

## Cum testez
1. Deschide `/map` (`http://localhost:3000/map`), selectează Andrei și apasă butonul `BellRing` → apare toast „Ping trimis lui Andrei”, butonul intră în cooldown 5 s, iar după ~3 s apare bannerul „Andrei ți-a dat ping”, harta tresare, și „Vezi pe hartă” îl selectează pe Andrei.
2. Testează tap pe Maria → toast cu butonul „Ping”; ping-ul înapoi după ~3 s nu afișează „Vezi pe hartă”.
3. Deschide `/dev/ping` într-o a doua filă a aceluiași browser și testează ping-urile bilaterale între Alex și prieteni (inclusiv din fila `/dev/ping` către `/map`).

## Întrebări / probleme
- Criteriile interactive în browser, între două file și pe telefon (Android/iPhone) necesită verificare manuală.

REVIEW: FIX mic (Claude, 12 dec). Lint și `tsc` trec; `/map`, `/dev/ping`, `/dev/friends`, `/dev/route` răspund 200, iar `/dev/chat` dă 404 (șters). Chat-ul nu mai e importat nicăieri în afara `src/components/chat/`. Store-ul de ping (`localStorage` + `BroadcastChannel`, ping înapoi după 3 s fără heartbeat), `PingAlert` (vibrate în `try`, tresărire cu `motion`, 6 s, reduced motion), butonul cu cooldown de 5 s și `/dev/ping` cu două telefoane sunt conforme.
De reparat (T-016-fix): la hidratare, `usePingInbox` vede întâi lista goală, deci la reîncărcare ping-urile vechi către `me` declanșează din nou bannerul și tresărirea.
