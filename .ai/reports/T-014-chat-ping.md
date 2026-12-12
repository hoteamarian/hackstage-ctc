# T-014: Mesaje și ping între fan și prieteni + pagina demo cu două telefoane

STATUS: GATA

## Fișiere
- `src/components/chat/chat-store.ts`
- `src/components/chat/auto-replies.ts`
- `src/components/chat/ChatThread.tsx`
- `src/components/chat/ChatDialog.tsx`
- `src/app/dev/chat/page.tsx`
- `src/components/map/MapScreen.tsx`
- `src/components/map/use-friend-finder.tsx`
- `.ai/reports/T-014-chat-ping.md`
- `AI_USAGE.md`

## Ce am făcut
- Creat [chat-store.ts](file:///c:/Hackathon/hackstage-ctc/src/components/chat/chat-store.ts) cu `ME`, `useChat()` bazat pe `useSyncExternalStore`, cheile `fanpass:chat:v1`, `fanpass:chat:read:v1` și `fanpass:chat:manual` în `localStorage` (limită 200 de mesaje), sincronizare `BroadcastChannel("fanpass-chat")` + eveniment `storage`, `sendMessage`, `markRead`, `unreadCount`, `clearChat`, `setManualHeartbeat` și `isManualActive`.
- Creat [auto-replies.ts](file:///c:/Hackathon/hackstage-ctc/src/components/chat/auto-replies.ts) cu `scheduleAutoReply` (2,5 s, oprit când `isManualActive()` e activ): răspunde cu locația (`location`) la `ping` sau text ce conține „unde” (fără diacritice) și ciclic din replicile deterministe ale fiecărui prieten în rest.
- Creat [ChatThread.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/chat/ChatThread.tsx) (antet, bule text/locație/ping, auto-scroll, `markRead`, `Input` `text-base` cu `enterKeyHint="send"`, acțiuni rapide pentru `me` și pentru rolul de prieten) și [ChatDialog.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/chat/ChatDialog.tsx) (`Sheet` `h-[min(80dvh,640px)]`).
- Actualizat [use-friend-finder.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/use-friend-finder.tsx) cu bulina de mesaje necitite (`bg-primary size-2.5`) pe chip-urile prietenilor și acțiunea „Scrie-i” în toast-ul Mariei.
- Actualizat [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx) cu butonul `MessageCircle` lângă „Mergi spre …”, `ChatDialog`, toast „{Prenume}: {text}” cu „Deschide” pentru mesajele noi când dialogul e închis și „Arată pe hartă” (`focus = "place"`, `key: "shared:{msgId}"`, cerc prieten).
- Creat [page.tsx](file:///c:/Hackathon/hackstage-ctc/src/app/dev/chat/page.tsx) (`/dev/chat`) cu heartbeat la 2 s, două `PhoneFrame bleed` pe desktop (Alex ↔ prietenul ales), `Segmented` unic pe mobil și buton „Șterge conversațiile” cu confirmare.

## Criterii de acceptare
- [x] `npm run build` și `npm run lint` trec.
- [ ] `/map`: Andrei → butonul de mesaj → „Unde ești?” → după ~2,5 s vine locația lui; „Arată pe hartă” desenează drumul până acolo.
- [ ] Ping către Vlad → pastila de ping + răspuns cu locația; un text oarecare → replica din listă.
- [ ] Cu dialogul închis, mesajul nou dă toast „Deschide” și bulină pe chip.
- [ ] `/dev/chat` pe desktop: mesajul scris de Alex apare instant în telefonul din dreapta (Maria), iar răspunsul scris ca Maria apare instant la Alex; nu mai vin răspunsuri automate cât pagina e deschisă.
- [ ] `/map` și `/dev/chat` în două ferestre ale aceluiași browser rămân sincronizate.
- [ ] Pe iPhone: câmpul de text nu mărește pagina (font ≥ 16 px), tastatura nu ascunde câmpul, butoanele se pot atinge.
- [x] Fișiere atinse doar din lista permisă (fără hex și fără `Math.random`).

## Cum testez
1. Deschide `/map` (`http://localhost:3000/map`): selectează Andrei, apasă butonul `MessageCircle`, trimite „Unde ești?” → după ~2,5 s primești locația lui; apasă „Arată pe hartă” și pornește mersul spre punctul partajat.
2. Trimite „Ping” către Vlad (primești pastila de ping și răspuns cu locația) și un mesaj text oarecare (primești replica din listă). Închide dialogul înainte de 2,5 s pentru a testa toast-ul „Deschide” și bulina de necitite de pe chip.
3. Deschide `/dev/chat` (`http://localhost:3000/dev/chat`) într-o altă filă a aceluiași browser: verifică sincronizarea instant între telefonul stâng (Alex) și telefonul drept (Maria/Andrei/Ioana/Vlad), oprirea auto-reply-urilor și sincronizarea cu fila `/map`.

## Întrebări / probleme
- Criteriile interactive în browser, între două file și pe iPhone necesită verificare manuală.

REVIEW: OK (Claude, 12 dec). Lint și `tsc` trec; `/map`, `/dev/chat`, `/dev/friends` răspund 200; fără `Math.random`, fără hex. Store-ul (`useSyncExternalStore`, `localStorage`, `BroadcastChannel` + `storage`, limită 200, necitite per viewer), răspunsurile automate deterministe (locație la ping / „unde”, replici ciclice), heartbeat-ul de pe `/dev/chat`, bulinele de necitite, toast-ul cu „Deschide” și „Arată pe hartă” sunt conforme. Câmpul de text are `text-base` (fără zoom pe iPhone).
Observații (nu blochează):
- Poziția trimisă de un prieten de pe `/dev/chat` vine din ceasul paginii `/dev/chat`, nu din cel al lui `/map`, deci poate diferi de unde îl vezi pe hartă.
- `scrollIntoView({ behavior: "smooth" })` derulează și strămoșii; dacă pe iPhone pagina sare când vine un mesaj, se înlocuiește cu `scrollTop` pe lista de mesaje.
