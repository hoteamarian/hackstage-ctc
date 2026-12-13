# Raport T-011 — Punct de întâlnire

STATUS: READY FOR REVIEW

## Fișiere
- `src/components/map/meetup.ts` — tipuri `InviteStatus`, `Meetup`, răspunsurile simulate deterministe `MEETUP_REPLIES` și helperul `meetupTimeSlots`
- `src/components/map/MeetupMarker.tsx` — markerul pin pentru punctul de întâlnire cu etichetă de oră, stare draft (`opacity-70`) și `data-map-ui`
- `src/components/map/use-meetup.tsx` — hook-ul `useMeetup` cu stările `idle`, `picking`, `composing`, `active`, timerele cu cleanup și `toast` Sonner, `composerBody` și `inviteRow`
- `src/components/map/use-friend-finder.tsx` — adăugat opțional `onFriendSelect` și `cardTopLeading` (pentru integrarea chip-ului „Punct” în rândul de prieteni)
- `src/components/map/MapScreen.tsx` — integrat fluxul „Punct de întâlnire” pe `/map` cu butonul de start, banda de selectare pe hartă, compunere, mers spre punct prin `useChaseWalk` cu toast la sosire și anulare întâlnire
- `.ai/reports/T-011-meeting-point.md` — acest raport
- `AI_USAGE.md` — adăugat rândul pentru `T-011`

## Ce am făcut
1. Creat [meetup.ts](file:///c:/Hackathon/hackstage-ctc/src/components/map/meetup.ts):
   - Definit `InviteStatus` (`"pending" | "accepted" | "declined"`) și `Meetup` (`pos`, `time`, `invites`).
   - Definit `MEETUP_REPLIES` determinist pentru `andrei` (3000 ms, `"accepted"`, `"Vin!"`), `ioana` (6000 ms, `"accepted"`, `"Ajung în 5 min"`), `vlad` (5000 ms, `"declined"`, `"Nu pot acum"`) și `maria` (8000 ms, `"accepted"`, `"Sunt pe drum"`), fără `Math.random`.
   - Implementat `meetupTimeSlots(now = new Date())` care calculează următoarele 4 sloturi din 30 în 30 de minute la cel puțin 15 minute distanță (`"HH:mm"`).
2. Creat [MeetupMarker.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MeetupMarker.tsx):
   - Pin `MapPin` (`size-9 fill-primary text-primary-foreground drop-shadow-sm`) ancorat cu `-translate-x-1/2 -translate-y-full`, etichetă de oră deasupra (`rounded-full bg-foreground text-background text-xs`) și `opacity-70` când `draft` este activ.
   - Toate elementele poartă `data-map-ui` și `z-20` pentru a bloca tap/pan-ul hărții dedesubt; suportă `onClick` pentru selectarea pinului ca țintă.
3. Creat [use-meetup.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/use-meetup.tsx):
   - Gestionează `mode`: `"idle" | "picking" | "composing" | "active"`, `draft`, `meetup`, `startPicking`, `placeDraft`, `cancel`, `send`, `endMeetup`, plus `marker`, `target`, `composerBody` și `inviteRow`.
   - În `send`, programează răspunsurile doar pentru prietenii invitați și afișează `toast.success` / `toast` din `sonner`; curăță timerele în `endMeetup`, `cancel` și la unmount.
   - `composerBody` conține rândul cu 4 sloturi de oră, selectorul de prieteni cu culorile lor de marker (`--chart-*`), distanța și minutele de mers pe alei calculată cu `pathWalkMinutes(findPath(from, draft))`, plus butoanele „Anulează” și „Trimite invitația” (dezactivat dacă nu există prieteni aleși).
   - `inviteRow` afișează starea live a fiecărui invitat (pending gri, confirmat cu `Check`, refuzat tăiat).
4. Extins [use-friend-finder.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/use-friend-finder.tsx) cu `onFriendSelect?: (id: string) => void` și `cardTopLeading?: ReactNode` fără a schimba comportamentul existent al hook-ului.
5. Actualizat [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx):
   - Când `meetup.mode === "idle"`: afișează butonul „Punct de întâlnire” în stânga sus (`top-3 left-3 z-20 data-map-ui`).
   - Când `meetup.mode === "picking"`: afișează banda „Atinge harta ca să alegi locul” + „Anulează” și interceptează tap-ul pe hartă via `placeDraft(pos)` fără a muta „Tu”.
   - Când `meetup.mode === "composing"`: afișează pinul draft și drumul spre el ca țintă pe hartă, păstrând pinul prietenului selectat în `extraMarkers`, și randează `meetup.composerBody` în card.
   - Când `meetup.mode === "active"`: leagă un al doilea `useChaseWalk` spre `meetup.meetup.pos`, adaugă chip-ul „Punct · {time}” prin `cardTopLeading`, comută focusul între punct și prieteni, afișează `inviteRow` + „Mergi spre punct” / „Oprește mersul” + „Anulează întâlnirea”, și afișează `toast.success("Ai ajuns la punctul de întâlnire")` la sosire.

## Criterii de acceptare
- [x] `npm run build` și `npm run lint` trec.
- [ ] „Punct de întâlnire” → banda „Atinge harta…”; tap pe hartă pune pinul (fără să mute „Tu”), iar cardul arată compunerea cu ora, prietenii și distanța.
- [ ] Fără prieteni aleși, „Trimite invitația” e dezactivat; „Anulează” revine la hartă.
- [ ] După trimitere: pinul cu ora pe hartă și drumul pe alei până la el; după ~3 s toast „Andrei a confirmat: Vin!”, la ~5 s Vlad refuză, la ~6 s Ioana confirmă, la ~8 s Maria confirmă (doar cei invitați); rândul de invitați se actualizează.
- [ ] Chip-ul „Punct” și prietenii schimbă ținta; „Mergi spre punct” duce „Tu” pe alei la pin, cu toast la sosire.
- [ ] „Anulează întâlnirea” scoate pinul și oprește răspunsurile rămase.
- [ ] Tap pe buton, bandă, card și pin nu mută „Tu”; pe iPhone se pot atinge toate.
- [x] Fișiere atinse doar din lista permisă (`Select-String` pentru hex și `Math.random`: 0 rezultate).

## Cum testez
1. Rulează `npm run dev` (deja pornit pe `http://localhost:3000` și `http://192.168.88.126:3000`).
2. Deschide `/map` pe desktop sau pe iPhone (`http://192.168.88.126:3000/map`).
3. Apasă „Punct de întâlnire” în stânga sus → verifică banda „Atinge harta ca să alegi locul” și apasă un punct pe hartă → pinul draft apare fără să mute markerul „Tu”, iar cardul de jos afișează sloturile de oră, prietenii și distanța/minutele de mers.
4. Verifică că „Trimite invitația” este dezactivat fără prieteni selectați și că „Anulează” revine la modul normal.
5. Alege toți cei 4 prieteni și o oră, apasă „Trimite invitația” → urmărește toast-urile la ~3 s (Andrei), ~5 s (Vlad refuză), ~6 s (Ioana), ~8 s (Maria) și actualizarea badge-urilor din card.
6. Comută între chip-ul „Punct · HH:mm” și chip-urile prietenilor, apasă „Mergi spre punct” și verifică deplasarea pe alei până la pin și toast-ul „Ai ajuns la punctul de întâlnire” la sosire.
7. Inițiază o nouă întâlnire cu invitați și apasă „Anulează întâlnirea” înainte de 3 s → pinul dispare și nu mai apar toast-uri pentru răspunsurile rămase.

## Întrebări / probleme
- Nicio problemă tehnică; criteriile interactive în browser și pe iPhone necesită verificare manuală.

REVIEW: FIX mic (Claude, 12 dec). Fluxul e corect: alegerea locului, compunerea (ore, prieteni), răspunsurile simulate cu toast, pinul cu ora, chip-ul „Punct”, „Mergi spre punct”, anularea cu timer-ele curățate, `data-map-ui` pe pin.
De reparat (T-011-fix):
- Două urmăriri separate (`friendFinder` și `meetupWalk`): la schimbarea țintei, „Tu” sare înapoi la start.
- Când ținta e pinul, sunt evidențiate și chip-ul „Punct”, și prietenul ales.
