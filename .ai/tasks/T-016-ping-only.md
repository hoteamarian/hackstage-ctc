# T-016: Doar ping (fără chat): telefonul vibrează și apare o notificare
Prioritate: P0
Scop: chat-ul iese din aplicație (rămâne în cod, nefolosit). Rămâne doar **ping-ul**: când A îi dă ping lui B, telefonul lui B vibrează (unde browserul permite), ecranul tresare și apare o notificare „Alex ți-a dat ping”, cu „Vezi pe hartă” și „Ping înapoi”. Pe `/dev/ping`, două telefoane arată în paralel ping-ul trimis și cel primit.

**Se face după T-015-fix.** Sincronizarea rămâne în același browser (`BroadcastChannel` + `localStorage`, ca la chat).

**Limitări pe iPhone, de știut la demo:** Safari pe iPhone **nu** are Vibration API (`navigator.vibrate` lipsește) și nu arată notificări de sistem pentru o pagină pe `http://`. Pe iPhone, „vibrația” e vizuală (ecranul tresare), iar notificarea e un banner în aplicație. Pe Android/Chrome telefonul vibrează real. Notificările push reale (PWA + HTTPS + server de push) rămân pe roadmap.

Fișiere permise:
- noi: `src/components/ping/ping-store.ts`, `src/components/ping/PingAlert.tsx`, `src/components/ping/use-ping-inbox.ts`, `src/app/dev/ping/page.tsx`
- modificare: `src/components/map/MapScreen.tsx`, `src/components/map/use-friend-finder.tsx`
- ștergere: `src/app/dev/chat/page.tsx`
- `AI_USAGE.md`, `.ai/reports/T-016-ping-only.md`

Nu atinge: `src/components/chat/*` (rămâne pe raft, nefolosit), alte fișiere. Fără librării noi, fără hex, fără `Math.random`.

## Specificație

### 1. Scoaterea chat-ului din aplicație
- `MapScreen`: scoate `ChatDialog`, butonul `MessageCircle`, toast-urile pentru mesaje, ținta „Locația {prenumelui}” (`shared:`) și orice import din `@/components/chat`.
- `use-friend-finder.tsx`: scoate bulina de necitite și butonul „Scrie-i” din toast-ul Mariei (toast-ul rămâne „Maria nu-și arată locația acum.”).
- Șterge `src/app/dev/chat/page.tsx`. Fișierele din `src/components/chat/` rămân neatinse.

### 2. `ping-store.ts`
```ts
export const ME_ID = "me";                         // Alex, fanul din demo
export interface Ping { id: string; from: string; to: string; at: number }
export function sendPing(from: string, to: string): Ping;
export function usePings(): Ping[];                // useSyncExternalStore
export function setPingManualHeartbeat(): void;    // cheia fanpass:ping:manual
export function isPingManualActive(): boolean;     // heartbeat mai nou de 5 s
```
- `localStorage`: `fanpass:ping:v1` (ultimele 100 de ping-uri) și `fanpass:ping:manual`.
- Sincronizarea: `BroadcastChannel("fanpass-ping")` plus fallback pe evenimentul `storage`.
- Id-urile: `${Date.now()}-${contor}`.
- **Ping înapoi automat:** după `sendPing("me", prieten)`, dacă după 3 s `isPingManualActive()` e fals, prietenul trimite `sendPing(prieten, "me")`. Fila care a trimis face asta.

### 3. `use-ping-inbox.ts`
`usePingInbox(me: string, onPing: (p: Ping) => void)`: apelează `onPing` o singură dată pentru fiecare ping **nou** către `me`, adică primit după montare (ping-urile vechi din `localStorage` se ignoră).

### 4. `PingAlert.tsx`
- Banner în aplicație, `absolute inset-x-3 top-3 z-50`, `rounded-xl bg-foreground text-background p-3`, cu `data-map-ui`.
- Conține cercul cu inițialele celui care a trimis (`FRIEND_TONE_CLASS`; Alex `bg-background text-foreground`), „{Nume} ți-a dat ping” (`font-semibold`), ora (`text-xs opacity-70`) și butoanele „Vezi pe hartă” (doar dacă e dat `onShow`), „Ping înapoi” și `X` (închide).
- Intră de sus cu `motion` (y −16 → 0, opacity) și iese singur după 6 s. Cu `prefers-reduced-motion`, fără animație.
- `role="status"`, `aria-live="assertive"`.
- La apariție:
  - `navigator.vibrate?.([200, 100, 200])`, într-un `try` (pe iPhone nu există, nu e o eroare);
  - containerul primit prin `shakeRef` tresare: animație `motion` pe x `[0, −8, 8, −6, 6, 0]`, 0,4 s, sărită cu reduced motion.

### 5. `/map` (`MapScreen.tsx`)
- Când ținta e un prieten, în `cardActions`, lângă „Mergi spre …”, apare un buton `size-11` cu `BellRing`, `aria-label="Ping {prenume}"`. Tap → `sendPing("me", id)` și toast „Ping trimis lui {prenume}”. Butonul are cooldown de 5 s (dezactivat), ca să nu fie apăsat de mai multe ori.
- Maria poate primi ping (chip-ul ei: tap → toast „Maria nu-și arată locația acum.”, cu acțiunea „Ping”).
- `usePingInbox("me", …)` → `PingAlert` peste hartă, care tresare tot containerul `MapScreen`. „Vezi pe hartă” alege prietenul ca țintă (doar pentru cei care își arată locația); „Ping înapoi” → `sendPing("me", from)`.

### 6. `/dev/ping`: două telefoane în paralel
- Cât e deschisă, pagina scrie `setPingManualHeartbeat()` la fiecare 2 s, deci ping-ul înapoi automat se oprește.
- **Desktop (≥ 1024 px):** două `PhoneFrame` (`bleed`) una lângă alta.
  - Stânga, „Alex (tu)”: lista celor 4 prieteni, fiecare cu butonul „Ping” (`BellRing`), plus „Jurnal” cu ultimele ping-uri trimise și primite (cine → cine, ora).
  - Dreapta: deasupra, `Segmented` „Ești: Andrei / Ioana / Vlad / Maria”; în telefon, un ecran simplu cu cercul prietenului, butonul mare „Ping lui Alex” și jurnalul lui.
  - Fiecare telefon are `PingAlert` propriu (pentru `me` și pentru prietenul ales) și tresare când primește.
- **Telefon (< 1024 px):** o singură coloană, cu `Segmented` „Ești: Alex / Andrei / Ioana / Vlad / Maria” și ecranul corespunzător.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] `/map` nu mai are chat (niciun buton de mesaj, nicio bulină de necitite); `/dev/chat` nu mai există.
- [ ] `/map`: ping către Andrei → toast „Ping trimis”; după ~3 s vine bannerul „Andrei ți-a dat ping”, ecranul tresare, iar „Vezi pe hartă” îl alege pe Andrei.
- [ ] `/dev/ping` pe desktop: „Ping” de la Alex către Maria → telefonul din dreapta (Maria) tresare și arată bannerul instant; „Ping lui Alex” de la Maria → telefonul din stânga tresare; fără ping înapoi automat cât pagina e deschisă.
- [ ] `/map` și `/dev/ping` în două ferestre ale aceluiași browser: ping-ul de pe `/dev/ping` (ca Andrei) apare ca banner pe `/map`.
- [ ] Pe Android/Chrome telefonul vibrează; pe iPhone apare bannerul și ecranul tresare, fără erori în consolă.
- [ ] Fișiere atinse doar din lista permisă.
