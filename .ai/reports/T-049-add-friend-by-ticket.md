# T-049: Adaugi un prieten scanându-i biletul
STATUS: GATA

Fișiere:
- `src/data/friend-presets.json` (nou: cei 6 prieteni prestabiliți — `bianca`, `radu`, `elena`, `tudor`, `sara`, `mihai`)
- `src/components/profile/friend-profile.ts` (nou: `FriendProfile`, `hashSeed`, `mulberry32`, `generateFriendProfile` determinist în ordinea din specificație)
- `src/components/profile/friends-store.ts` (nou: store `localStorage` `fanpass:friends:v1` cu `useSyncExternalStore`, `addRandomFriend`, `removeFriend`, `resetAddedFriends`, `useAllFriends`, `findFriend`)
- `src/components/profile/FriendAvatar.tsx` (nou: `TONE_CLASS` mutat și exportat, componenta `FriendAvatar` cu mărimile `md` și `lg`)
- `src/components/pass/ScanViewfinder.tsx` (nou: vizorul QR animat extras din `ScanTicketDialog`)
- `src/components/pass/ScanTicketDialog.tsx` (folosește `<ScanViewfinder />` fără modificări de comportament)
- `src/components/profile/AddFriendDialog.tsx` (nou: dialog scanare bilet prieten cu toast și stare dezactivată după 6 adăugări)
- `src/components/nav.ts` (adăugat helper-ul `friendProfile`)
- `src/components/profile/FriendsList.tsx` (listă din `useAllFriends()`, link spre `friendProfile(friend.id)` per rând, subtitluri hartă/bilet, link separat `Arată pe hartă`, buton secundar `Adaugă prieten`)
- `src/components/site-header.tsx` (intrarea `Adaugă prieten` în meniul de cont după `MORE_NAV`, `<AddFriendDialog />` în afara `Menu.Root` și `resetAddedFriends()` în `handleReset`)
- `test/friend-profile.test.ts` (nou: 3 teste pentru determinism, seed-uri distincte și invarianți pe 50 de seed-uri)

Ce am făcut:
1. Am creat preset-urile (`src/data/friend-presets.json`) și generatorul determinist (`src/components/profile/friend-profile.ts`) cu `hashSeed` (FNV-1a 32-bit), `mulberry32` și `generateFriendProfile` exact în ordinea din specificație (evenimente, nivel/XP, metrici).
2. Am implementat store-ul `fanpass:friends:v1` (`src/components/profile/friends-store.ts`) cu `useSyncExternalStore` și snapshot de server stabil (`EMPTY_ADDED`), combinând prietenii de pe hartă (`src/components/map/friends.ts`, nemodificat) cu prietenii adăugați sortați cei mai noi primii.
3. Am extras vizorul în `src/components/pass/ScanViewfinder.tsx` (păstrând neschimbată scanarea biletului în `ScanTicketDialog.tsx`), am creat `FriendAvatar.tsx` și `AddFriendDialog.tsx`.
4. Am actualizat `FriendsList.tsx`, `nav.ts` (`friendProfile`) și `site-header.tsx` (`Adaugă prieten` + `resetAddedFriends()` în `Resetează demo`), evitând `<a>` în `<a>` la rândurile cu „Arată pe hartă”.
5. Am adăugat `test/friend-profile.test.ts` și am verificat `pnpm lint`, `pnpm typecheck`, `pnpm test` și statusul HTTP al rutelor `/app/profil` și `/app/pass`.

Criterii de acceptare:
- [ ] Meniul de cont are „Adaugă prieten”; scanarea simulată adaugă o persoană din listă, cu toast (implementat în `site-header.tsx` și `AddFriendDialog.tsx`; de confirmat interactiv în browser).
- [ ] Prietenul apare în lista din Profil cu „Adăugat prin bilet, din …” (`useAllFriends()` returnează prietenii de pe hartă apoi pe cei adăugați, cei mai noi primii, conform §3; `FriendsList.tsx` afișează `Adăugat prin bilet, din ${city}`).
- [ ] După 6 adăugări, butonul e dezactivat; „Resetează demo” îi scoate pe toți cei adăugați (`AddFriendDialog.tsx` verifică `friendPresets.length`, `handleReset` apelează `resetAddedFriends()`).
- [ ] Scanarea biletului propriu din Pass merge ca înainte (`ScanTicketDialog.tsx` folosește `ScanViewfinder` păstrând neschimbat `scanNextTicket` și fluxul existent; `/app/pass` răspunde `200`).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 22 fișiere / 193 teste trecute; `/app/profil` → `200`, `/app/pass` → `200`).

Cum testez:
- **Telefon (390 px, `http://192.168.88.126:3000/app/profil`) & Desktop (1440 px, `http://localhost:3000/app/profil`):**
  1. Deschide meniul de cont din header → apasă „Adaugă prieten” → apasă „Simulează scanarea”: apare toast „… e acum prietenul tău”, iar prietenul apare în lista din `/app/profil` cu „Adăugat prin bilet, din …”.
  2. Repetă din butonul „Adaugă prieten” de sub lista din `/app/profil` până la 6 adăugări: al 7-lea dialog afișează „Ai adăugat toți prietenii din demo” cu butonul dezactivat.
  3. Apasă „Resetează demo” din meniul de cont: rămân doar cei 4 prieteni de pe hartă.
  4. Mergi în `/app/pass` și apasă „Scanează biletul”: scanarea biletului propriu funcționează identic.

Întrebări / probleme:
- Fără browser automat; testarea interactivă a dialogurilor, toast-urilor și persistenței în `localStorage` trebuie confirmată manual pe telefon și desktop.

REVIEW: OK (Claude, 2026-12-13). Generator determinist exact pe ordinea din task (FNV-1a + mulberry32, Fisher–Yates), store pe modelul pass-store cu snapshot cache-uit și server snapshot gol, ScanViewfinder extras, meniu + dialog în afara Menu.Root, reset include prietenii, FriendsList cu link pe rând și Arată pe hartă separat. Notă: prietenii adăugați apar după cei 4 de pe hartă (cum scrie în specificație, secțiunea 3; criteriul „apare primul” din task era greșit, al meu). Lint 0, typecheck 0, 193/193, /app/profil și /app/pass 200.
