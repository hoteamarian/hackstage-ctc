# T-011: Punct de întâlnire (pin pe hartă, ora, prieteni invitați)
Prioritate: P0
Scop: pe `/map`, fanul pune un pin pe hartă cu „ne vedem aici la 22:00”, alege prietenii și trimite invitația. Prietenii (simulați) răspund după câteva secunde, iar fanul primește notificare. Pinul apare pe hartă, iar cardul arată drumul pe alei până la el, distanța, indicatorul cald/rece și cine a confirmat.

Fără backend: invitațiile și răspunsurile sunt în starea paginii, iar răspunsurile prietenilor sunt simulate determinist (aceleași la fiecare demo). În T-012, prietenii care confirmă vor merge spre pin.

Fișiere permise:
- noi: `src/components/map/meetup.ts`, `src/components/map/use-meetup.tsx`, `src/components/map/MeetupMarker.tsx`
- modificare: `src/components/map/MapScreen.tsx`, `src/components/map/use-friend-finder.tsx` (doar cele două opțiuni de la §4)
- `AI_USAGE.md`, `.ai/reports/T-011-meeting-point.md`

Nu atinge: `RouteMap.tsx`, `pathfinding.ts`, `friends.ts`, `/dev/*`, datele. Fără librării noi, fără hex, fără `Math.random`.

## Specificație

### 1. `meetup.ts`: tipuri și răspunsurile simulate
```ts
export type InviteStatus = "pending" | "accepted" | "declined";
export interface Meetup { x: number; y: number; placeName: string; time: string; invites: Record<string, InviteStatus>; sentAt: number }
export const MEETUP_REPLIES: Record<string, { afterMs: number; status: "accepted" | "declined"; note: string }> = {
  andrei: { afterMs: 3000, status: "accepted", note: "Vin!" },
  ioana:  { afterMs: 6000, status: "accepted", note: "Ajung în câteva minute." },
  vlad:   { afterMs: 5000, status: "declined", note: "Nu pot, sunt la Roată." },
  maria:  { afterMs: 8000, status: "accepted", note: "Ok, ne vedem acolo." },
};
export function meetupTimeSlots(now: Date): string[];   // următoarele 4 ore fixe din jumătate în jumătate de oră, la cel puțin 15 min de acum, „HH:mm”
```
Maria poate fi invitată, chiar dacă nu-și arată locația.

### 2. `use-meetup.tsx`
Stare: `mode: "idle" | "picking" | "composing" | "active"`, `draft: { x, y } | null`, `meetup: Meetup | null`.
- `startPicking()` → `picking`. `placeDraft(p)` → `draft = p`, `composing`. `cancel()` → `idle` (golește draft-ul).
- **Compunerea** (`composing`): ora aleasă (implicit primul slot), prietenii aleși (implicit niciunul). `send()` (activ doar cu cel puțin un prieten) creează `meetup` (`placeName` = „lângă {nearestLocation}”, toți invitații `pending`, `sentAt = Date.now()`) și trece în `active`.
- **Răspunsurile:** pentru fiecare invitat, un `setTimeout` după `afterMs` setează statusul și dă un toast (sonner): „{Prenume} a confirmat: {note}” sau „{Prenume} nu poate: {note}”. Timer-ele se curăță la `endMeetup()` și la unmount.
- `endMeetup()` → `idle`, `meetup = null`.
- Hook-ul întoarce: `mode`, `draft`, `meetup`, acțiunile, `marker` (`MeetupMarker` pentru `draft` sau `meetup`, ori `null`), `target: RouteTarget | null` (pentru `meetup`: `key: "meetup"`, `name: "Punct de întâlnire · {time}"`, `detail: placeName`), `composerBody` (cardul de compunere) și `inviteRow` (rândul cu statusurile).

### 3. `MeetupMarker.tsx`
Pin în formă de picătură (`MapPin` din lucide, `size-9`, umplut `fill-primary`, `text-primary-foreground` pe contur, cu umbră discretă), ancorat cu vârful în punct (`-translate-x-1/2 -translate-y-full`), plus o etichetă mică deasupra cu ora (`rounded-full bg-foreground text-background text-xs px-2`). Draft-ul (încă netrimis) e la `opacity-70`. Are `data-map-ui`, `z-20`.

### 4. `use-friend-finder.tsx`: două opțiuni noi
- `onFriendSelect?: (id: string) => void`: apelată când fanul alege un prieten (din rândul de sus sau de pe hartă).
- `cardTopLeading?: ReactNode`: element pus primul în rândul de prieteni din card.
Fără alte schimbări de comportament.

### 5. `MapScreen.tsx`
- **Butonul „Punct de întâlnire”** (`MapPinPlus` + text, `variant="secondary"`, `size="sm"`) în stânga-sus, `absolute top-3 left-3 z-40`, cu `data-map-ui`. E vizibil doar în `idle` (pus peste `RouteMap` într-un wrapper `relative`).
- **`picking`:** sus apare o bandă (`absolute inset-x-3 top-3 z-40`, `rounded-xl bg-foreground text-background p-3`, `data-map-ui`) cu „Atinge harta ca să alegi locul” și butonul „Anulează”. Tap pe hartă → `placeDraft(p)`, nu mută „Tu”.
- **`composing`:** `cardBody` = cardul de compunere:
  - titlul „Ne vedem aici” (`text-h3`) și „{lângă …} · {m} m de tine” (distanța pe alei, `findPath`);
  - „La ce oră?”: chips din `meetupTimeSlots` (selecție simplă, stilul rândului de prieteni: `rounded-full`, cel ales `bg-foreground text-background`);
  - „Cu cine?”: cercurile prietenilor (toți patru), cu selecție multiplă (cel ales are `ring-2 ring-foreground` și un check mic);
  - butonul principal „Trimite invitația” (`size-lg`, pe toată lățimea, dezactivat fără prieteni) și „Anulează” (`ghost`). Ținta rutei e draft-ul.
- **`active`:** ținta implicită e pinul întâlnirii.
  - În rândul de prieteni, primul e un chip „Punct” (`cardTopLeading`, `MapPin` + ora), cu `ring-2 ring-foreground` când e ales.
  - Alegerea unui prieten (`onFriendSelect`) mută ținta pe el; chip-ul „Punct” o readuce pe pin.
  - Cât e ales pinul, cardul arată cardul implicit (nume, `placeName`, distanță, indicator), plus `inviteRow`: inițialele fiecărui invitat cu `Clock` (pending), `Check` pe `bg-success` (confirmat) sau `X` pe `bg-muted` (nu poate), și textul „{n} din {total} vin”.
  - `cardActions`: „Mergi spre punct” (`begin` pe pin) și „Anulează întâlnirea” (`ghost` → `endMeetup()`, ținta revine pe prietenul ales).
- Urmărirea spre pin: `useChaseWalk` se folosește cu ținta curentă (pin sau prieten). Dacă hook-ul de prieteni nu permite asta, `MapScreen` folosește un al doilea `useChaseWalk` doar pentru pin, iar „Tu” afișat e cel al urmăririi active.
- Sosirea la pin (`onArrive` pe ținta „meetup”): toast „Ai ajuns la punctul de întâlnire”. Fără prompt (vine în T-012).

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] „Punct de întâlnire” → banda „Atinge harta…”; tap pe hartă pune pinul (fără să mute „Tu”), iar cardul arată compunerea cu ora, prietenii și distanța.
- [ ] Fără prieteni aleși, „Trimite invitația” e dezactivat; „Anulează” revine la hartă.
- [ ] După trimitere: pinul cu ora pe hartă și drumul pe alei până la el; după ~3 s toast „Andrei a confirmat: Vin!”, la ~5 s Vlad refuză, la ~6 s Ioana confirmă, la ~8 s Maria confirmă (doar cei invitați); rândul de invitați se actualizează.
- [ ] Chip-ul „Punct” și prietenii schimbă ținta; „Mergi spre punct” duce „Tu” pe alei la pin, cu toast la sosire.
- [ ] „Anulează întâlnirea” scoate pinul și oprește răspunsurile rămase.
- [ ] Tap pe buton, bandă, card și pin nu mută „Tu”; pe iPhone se pot atinge toate.
- [ ] Fișiere atinse doar din lista permisă.
