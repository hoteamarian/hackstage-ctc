# T-014: Mesaje și ping între fan și prieteni + pagina demo cu două telefoane
Prioritate: P0
Scop: pe `/map`, fanul (Alex, nume fictiv) îi scrie unui prieten („ce faci, unde ești?”) sau îi dă ping, iar prietenul răspunde. Pe `/dev/chat`, Sebi intră în profilul unui prieten (Andrei, Ioana, Vlad, Maria) și vede în paralel, în două telefoane, mesajul trimis și cel primit, apoi răspunde el în locul prietenului. Când nimeni nu joacă rolul prietenului, el răspunde automat (simulat, determinist).

**Se face după T-013.** Fără backend: mesajele stau în `localStorage` și se sincronizează între file și ferestre **din același browser** (`BroadcastChannel` + evenimentul `storage`). iPhone ↔ laptop nu se sincronizează (ar cere un server; decizie separată).

Fișiere permise:
- noi: `src/components/chat/chat-store.ts`, `src/components/chat/auto-replies.ts`, `src/components/chat/ChatThread.tsx`, `src/components/chat/ChatDialog.tsx`, `src/app/dev/chat/page.tsx`
- modificare: `src/components/map/MapScreen.tsx`, `src/components/map/use-friend-finder.tsx` (doar bulina de necitite din §4)
- `AI_USAGE.md`, `.ai/reports/T-014-chat-ping.md`

Nu atinge: alte fișiere. Fără librării noi, fără hex, fără `Math.random`.

## Specificație

### 1. `chat-store.ts`
```ts
export const ME = { id: "me", name: "Alex", initials: "AL" } as const;   // fanul din demo (fictiv)
export type ChatKind = "text" | "ping" | "location";
export interface ChatMessage { id: string; threadId: string; from: string; text: string; kind: ChatKind; at: number; loc?: { x: number; y: number; label: string } }
// threadId = id-ul prietenului (o conversație Alex ↔ prieten); from = "me" sau id-ul prietenului
export function useChat(): ChatMessage[];                        // useSyncExternalStore
export function sendMessage(m: Omit<ChatMessage, "id" | "at">): ChatMessage;
export function markRead(threadId: string, viewer: string): void;
export function unreadCount(messages: ChatMessage[], threadId: string, viewer: string): number;
export function clearChat(): void;
export function setManualHeartbeat(): void;                       // „cineva joacă rolul prietenilor” (scrie Date.now())
export function isManualActive(): boolean;                        // heartbeat mai nou de 5 s
```
- Cheile din localStorage: `fanpass:chat:v1` (mesaje), `fanpass:chat:read:v1` (`{ [viewer:threadId]: at }`) și `fanpass:chat:manual` (heartbeat).
- Id-urile mesajelor: `${Date.now()}-${contor}`.
- La fiecare scriere: `BroadcastChannel("fanpass-chat").postMessage("changed")`. Celelalte file reîncarcă din `localStorage` (plus fallback pe evenimentul `storage`).
- Cel mult 200 de mesaje, se păstrează ultimele.

### 2. `auto-replies.ts`
`scheduleAutoReply(msg: ChatMessage, getFriendPoint: (id) => { x, y } | null)`. Rulează în fila care a trimis mesajul. După 2,5 s, dacă `isManualActive()` e fals, prietenul răspunde:
- la `ping` sau la un text care conține „unde” (fără diacritice, litere mici): un mesaj `location` cu `loc` = poziția lui simulată (Maria: pinul `hype-play`), `label` = „lângă {nearestLocation}”, `text` = „Aici sunt, {label}.”;
- la alt text: replica următoare din lista prietenului (ciclic, după câte mesaje a trimis deja):
  - Andrei: „Sunt la concert, se aude super!”, „Vin în 5 minute.”
  - Ioana: „Stau la coadă la bar, tu?”, „Ne vedem la Arena?”
  - Vlad: „Sunt la Roată, urcă și tu!”, „Acum nu pot, revin.”
  - Maria: „Nu-mi arăt locația pe hartă, dar îți zic aici.”, „Ok, vin.”

### 3. `ChatThread.tsx`
Props: `{ threadId: string; viewer: string; onShowLocation?: (loc) => void; getMyPoint?: () => { x, y } | null }`.
- **Antetul:** cercul cu inițialele celuilalt (`FRIEND_TONE_CLASS` sau `bg-foreground text-background` pentru Alex) și numele lui.
- **Mesajele:**
  - ale tale în dreapta (`bg-primary text-primary-foreground`), ale lui în stânga (`bg-surface`), `rounded-2xl px-3 py-2 text-sm`, cu ora (`HH:mm`, `text-xs text-muted-foreground`);
  - `ping` apare ca o pastilă centrată „{nume} ți-a dat ping”;
  - `location` apare ca o bulă cu `MapPin`, `label` și, dacă e dat `onShowLocation`, butonul „Arată pe hartă”.
- Lista derulează singură la ultimul mesaj, iar la afișare și la mesaje noi se apelează `markRead(threadId, viewer)`.
- **Jos:** un câmp de text (`Input` din `ui/input`, `enterKeyHint="send"`, Enter trimite) și butonul `SendHorizontal`. Deasupra, acțiuni rapide:
  - viewer `me`: „Ping” (`Hand`) și „Unde ești?”;
  - viewer prieten: „Vin acum”, „Sunt lângă {locul cel mai apropiat de el}” și „Trimite locația” (un mesaj `location` din `getMyPoint`).
- Mesajele trimise ca `me` declanșează `scheduleAutoReply`.

### 4. Pe `/map` (`MapScreen.tsx`, `ChatDialog.tsx`)
- `ChatDialog`: `Sheet` (dialogul centrat) cu `ChatThread` pentru `viewer="me"`, înălțime `h-[min(80dvh,640px)]`.
- Când ținta e un prieten, în `cardActions`, lângă „Mergi spre …”, apare un buton `size-11` cu `MessageCircle`, `aria-label="Mesaj către {prenume}"`, cu bulină `bg-primary` dacă există mesaje necitite. Butonul deschide `ChatDialog`. Maria poate primi mesaje (chip-ul ei: tap → toast ca acum, plus butonul „Scrie-i” în toast).
- `use-friend-finder.tsx`: chip-urile prietenilor din rândul de sus primesc o bulină mică `bg-primary` (`size-2.5`, colț dreapta-sus) când există necitite de la ei.
- **Mesaj nou de la un prieten, cu dialogul închis:** toast „{Prenume}: {text}” cu acțiunea „Deschide”.
- **„Arată pe hartă”** pe o locație: închide dialogul și pune ținta pe acel punct (`focus = "place"`, `key: "shared:{msgId}"`, `name` = „Locația {prenumelui}”, `detail` = `label`, `marker` = cercul prietenului). „Tu” poate merge acolo.

### 5. `/dev/chat`: două telefoane în paralel
- Cât e deschisă, pagina scrie `setManualHeartbeat()` la fiecare 2 s, deci răspunsurile automate se opresc.
- **Desktop (≥ 1024 px):** două `PhoneFrame` (cu `bleed`) una lângă alta.
  - Stânga, „Alex (tu)”: lista conversațiilor (cei 4 prieteni, ultimul mesaj, necitite), iar tap deschide `ChatThread viewer="me"` (cu „Înapoi”).
  - Dreapta: deasupra telefonului, `Segmented` „Ești: Andrei / Ioana / Vlad / Maria”; în telefon, `ChatThread threadId={prieten} viewer={prieten}`.
  - Pentru „Trimite locația”, poziția prietenului vine din `friendPosition` cu ceasul de la deschiderea paginii (Maria: `hype-play`).
- **Telefon (< 1024 px):** o singură coloană, cu `Segmented` „Ești: Alex / Andrei / Ioana / Vlad / Maria” și conversația corespunzătoare.
- Butonul „Șterge conversațiile” (`clearChat`, cu confirmare).

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] `/map`: Andrei → butonul de mesaj → „Unde ești?” → după ~2,5 s vine locația lui; „Arată pe hartă” desenează drumul până acolo.
- [ ] Ping către Vlad → pastila de ping + răspuns cu locația; un text oarecare → replica din listă.
- [ ] Cu dialogul închis, mesajul nou dă toast „Deschide” și bulină pe chip.
- [ ] `/dev/chat` pe desktop: mesajul scris de Alex apare instant în telefonul din dreapta (Maria), iar răspunsul scris ca Maria apare instant la Alex; nu mai vin răspunsuri automate cât pagina e deschisă.
- [ ] `/map` și `/dev/chat` în două ferestre ale aceluiași browser rămân sincronizate.
- [ ] Pe iPhone: câmpul de text nu mărește pagina (font ≥ 16 px), tastatura nu ascunde câmpul, butoanele se pot atinge.
- [ ] Fișiere atinse doar din lista permisă.
