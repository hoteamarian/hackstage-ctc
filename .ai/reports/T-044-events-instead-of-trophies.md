# T-044: „Evenimentele tale” în loc de trofee: scanezi biletul, evenimentul apare singur
STATUS: GATA

Fișiere:
- `src/components/pass/pass-store.ts` (adăugată funcția `scanNextTicket()`, păstrând `buyTicket` și `scanTicket`)
- `src/components/pass/ScanTicketDialog.tsx` (nou: dialog cu vizor QR animat, buton `Simulează scanarea`, toast și mesaj când toate biletele din demo sunt scanate)
- `src/components/pass/EventsSection.tsx` (nou: header cu `Evenimentele tale`, `count(..., "eveniment", "evenimente")`, buton `Scanează biletul`, stare goală și grilă 1/2 coloane cu biletele scanate ordonate descrescător)
- `src/components/pass/PassScreen.tsx` (înlocuit `<TrophyGrid />` cu `<EventsSection onLevelUp={setLevelUp} />`)
- `src/components/home/HomeScreen.tsx` (tile-ul de Pass actualizat la `Evenimentele tale: ${attended}` și `Ultimul: …` / `Scanează biletul la intrare`, eliminat `nextFestival`)
- șterse: `src/components/pass/TrophyGrid.tsx`, `src/components/pass/TicketDialog.tsx`, `src/components/pass/TrophyTicket.tsx`

Ce am făcut:
1. În `src/components/pass/pass-store.ts`, am adăugat `scanNextTicket()` care ia primul festival nescanat din `FESTIVALS`, îi marchează biletul existent sau creează unul nou cu `boughtAt = scannedAt = Date.now()`, și acordă XP-ul prin `addXp`.
2. Am creat `ScanTicketDialog.tsx` cu vizor QR (4 colțuri albe, `QrCode`, linie roz animată `scan` cu suport `motion-reduce`), butonul `Simulează scanarea` și starea dezactivată „Ai scanat toate biletele din demo” după toate cele 8 festivaluri.
3. Am creat `EventsSection.tsx` (cu stare goală fără lacăt și listă `grid gap-3 lg:grid-cols-2` cu cele mai recente evenimente primele) și l-am montat în `PassScreen.tsx` în locul lui `TrophyGrid`.
4. Am actualizat tile-ul din `HomeScreen.tsx`, am șters cele 3 componente de trofee și am verificat cu `pnpm lint`, `pnpm typecheck`, `pnpm test`, `git grep` și rutele HTTP `/app/pass` și `/app`.

Criterii de acceptare:
- [ ] În Pass nu mai apare nicio grilă de postere și niciun lacăt (`TrophyGrid.tsx`, `TicketDialog.tsx`, `TrophyTicket.tsx` șterse, zero referințe în cod; de confirmat vizual în browser).
- [ ] „Scanează biletul” → „Simulează scanarea” adaugă BEACH, PLEASE! 2027 în listă, cu poster, date, ora scanării și +1.250 XP; XP-ul crește în LevelCard (`scanNextTicket` acordă XP prin `addXp`; de confirmat vizual în browser).
- [ ] A doua scanare adaugă GALAXIA 2027 deasupra; după toate 8, butonul e dezactivat (sortare după `scannedAt` descrescător și `allScanned` în `ScanTicketDialog`; de confirmat în browser).
- [ ] Fără bilete scanate apare starea goală (`events.length === 0` randează `Card` cu `TicketIcon` și textul cerut; de confirmat vizual).
- [ ] Tile-ul din `/app` arată „Evenimentele tale: N” (`HomeScreen.tsx` actualizat; de confirmat vizual).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec; `/app/pass` și `/app` răspund `200` (`eslint` 0, `tsc --noEmit` 0, `vitest run` 20 fișiere / 188 teste trecute, `/app/pass -> 200`, `/app -> 200`).

Cum testez:
- **Telefon (390 px, `http://192.168.88.126:3000/app` și `/app/pass`) & Desktop (1440 px, `http://localhost:3000/app` și `/app/pass`):**
  1. Dă „Resetează demo” din meniul de cont: pe `/app` tile-ul spune „Evenimentele tale: 0” / „Scanează biletul la intrare”, iar pe `/app/pass` apare starea goală fără niciun poster sau lacăt.
  2. Apasă „Scanează biletul” → verifică vizorul animat → apasă „Simulează scanarea”: `BEACH, PLEASE! 2027` apare în listă cu poster, interval, `Bilet scanat …` și `+1.250 XP`, iar în `LevelCard` crește XP-ul.
  3. Repetă scanarea: `GALAXIA 2027` apare deasupra lui `BEACH, PLEASE! 2027`, iar pe `/app` tile-ul arată „Evenimentele tale: 2” / „Ultimul: GALAXIA 2027”.
  4. Scanează toate cele 8 festivaluri și redeschide „Scanează biletul”: apare mesajul „Ai scanat toate biletele din demo” și butonul „Simulează scanarea” este dezactivat.

Întrebări / probleme:
- Nu am browser automat în această sesiune; verificarea vizuală pe telefon (390 px) și desktop (1440 px) trebuie făcută manual de Sebi.

REVIEW: OK (Claude, 2026-12-13). scanNextTicket corect (bilet existent sau nou, XP prin addXp), EventsSection fără lacăt/grayscale, sortare desc, stare goală, ScanTicketDialog cu vizor animat și motion-reduce, Home tile actualizat, cele 3 fișiere de trofee șterse fără referințe rămase. Lint 0, typecheck 0, 188/188, /app/pass și /app 200. De confirmat vizual de Sebi.
