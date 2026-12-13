# T-052: Panoul organizatorului pentru misiuni, sponsori și treasure hunt
STATUS: GATA

Fișiere:
- `src/components/organizer/nav.tsx` (adăugată doar intrarea `{ href: "/misiuni", label: "Misiuni și hunt" }` după `Rezultate`)
- `src/app/(organizer)/misiuni/page.tsx` (nou: ruta `/misiuni` cu `metadata.title = "Misiuni și hunt · NIBIRU"`, titlu, descriere și `<ContentAdmin />`)
- `src/components/organizer/content/ContentAdmin.tsx` (nou: `Segmented` cu `Misiuni`, `Sponsori`, `Treasure hunt`, plus buton `Resetează la datele demo` cu dialog de confirmare care apelează `resetCatalog()` + `resetHuntProgress()`)
- `src/components/organizer/content/MissionsTable.tsx` (nou: header cu număr și `Adaugă misiune`, filtru `<select>` „Toți sponsorii”, `DataTable` cu loc, `SponsorBadge`, validare, `Beach, Coins!`, `18+`, acțiuni `Editează` și `Șterge` cu dialog de confirmare)
- `src/components/organizer/content/MissionForm.tsx` (nou: formular în `Sheet` cu cele 9 câmpuri în ordinea din specificație, validare cu `validateMission`, erori în `text-danger text-small` și `upsertMission` + toast)
- `src/components/organizer/content/SponsorsTable.tsx` (nou: tabel cu `SponsorBadge`, nume, descriere scurtă, stand, număr misiuni și `Editează` / `Șterge` cu `toast.error(reason)` la refuz)
- `src/components/organizer/content/SponsorForm.tsx` (nou: formular în `Sheet` cu `Nume`, `Prescurtare` convertită în majuscule, 7 culori din `SPONSOR_COLORS` + previzualizare `SponsorBadge`, `Descriere scurtă`, `Stand pe hartă` și `validateSponsor`)
- `src/components/organizer/content/HuntEditor.tsx` (nou: editor pe pagină pentru hunt și pași `2–8` cu reordonare `Sus`/`Jos`, ștergere pas, `Adaugă pas`, indicator `Ai modificări nesalvate`, `Renunță`, validare `validateHunt` și `setHunt`)

Ce am făcut:
1. Am adăugat intrarea „Misiuni și hunt” (`/misiuni`) în `src/components/organizer/nav.tsx` și pagina `src/app/(organizer)/misiuni/page.tsx` în layout-ul organizatorului (bara de scenariu continuă să ruleze deasupra).
2. Am construit `ContentAdmin`, `MissionsTable` + `MissionForm`, `SponsorsTable` + `SponsorForm` și `HuntEditor` folosind exclusiv `catalog-store.ts`, `pass-store.ts` (`resetHuntProgress`) și componentele UI existente (`Segmented`, `Button`, `Card`, `Input`, `Textarea`, `Field`, `Sheet`, `DataTable`, `Dialog`, `SponsorBadge`), cu textele aliniate la `docs/AUDIT-TEXT.md`.
3. Am rulat `pnpm lint`, `pnpm typecheck`, `pnpm test` și verificarea HTTP pentru `/misiuni`.

Criterii de acceptare:
- [ ] „Misiuni și hunt” apare în meniul organizatorului sub „Rezultate”; scenariul (bara de sus) continuă să ruleze pe pagina asta (ruta `/misiuni` răspunde `200` sub `OrganizerLayout`; de confirmat vizual în browser).
- [ ] Adaug o misiune nouă la un sponsor: apare imediat în fereastra „Fan alături”, în lista sponsorului și ca pin pe hartă (`upsertMission` persistă în `fanpass:catalog:v1` și emite `storage` către fereastra de fan; de confirmat interactiv în browser).
- [ ] Editez `Beach, Coins!` la o misiune existentă: valoarea se schimbă în aplicația de fan (`useCatalog()` reactiv la `storage`; de confirmat interactiv în browser).
- [ ] Nu pot șterge un sponsor care are misiuni (mesaj clar); pot șterge unul fără misiuni (`deleteSponsor` verificat și prin testele din T-051; `toast.error(res.reason)` în `SponsorsTable.tsx`).
- [ ] Adaug un sponsor nou cu culoare și prescurtare: insigna apare corect în tabel și, după ce îi pun o misiune, pe hartă (implementat în `SponsorForm` + `SponsorsTable`; de confirmat vizual în browser).
- [ ] Schimb ordinea și indiciile la hunt, salvez: în aplicația de fan hunt-ul pornește de la pasul 1 cu noile indicii (`setHunt` apelează `resetHuntProgress()`; de confirmat în browser).
- [ ] Formularele invalide nu se salvează și arată mesajele (`validateMission`, `validateSponsor`, `validateHunt` afișate sub formulare; de confirmat vizual).
- [ ] „Resetează la datele demo” pune totul la loc (`resetCatalog()` + `resetHuntProgress()` cu dialog de confirmare în `ContentAdmin.tsx`; de confirmat în browser).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec; `/misiuni` răspunde `200` (`eslint` 0, `tsc --noEmit` 0, `vitest run` 23 fișiere / 198 teste trecute, `/misiuni` → `200`).

Cum testez:
- **Desktop (1440 px, `http://localhost:3000/misiuni`) & Telefon (390 px) + fereastră „Fan alături” (`/app/misiuni`):**
  1. Deschide `/misiuni` din meniul organizatorului („Misiuni și hunt”) și `/app/misiuni` într-o fereastră alături (sau „Fan alături”).
  2. În tabul „Misiuni”, adaugă o misiune nouă și editează `Beach, Coins!` la una existentă; verifică actualizarea imediată în aplicația de fan (listă + pin pe hartă) și încearcă să ștergi o misiune din dialogul de confirmare.
  3. În tabul „Sponsori”, încearcă să ștergi un sponsor cu misiuni (primești toast roșu cu motivul), apoi adaugă un sponsor nou, pune-i o misiune și verifică insigna lui pe harta fanului; ulterior șterge misiunea și sponsorul.
  4. În tabul „Treasure hunt”, reordonează pașii cu `Sus`/`Jos`, modifică un indiciu, verifică indicatorul „Ai modificări nesalvate” și salvează; verifică în `/app/comoara` că hunt-ul reîncepe de la pasul 1 cu indiciul nou.
  5. Testează și „Resetează la datele demo” de jos + trimitere formulare invalide pentru afișarea erorilor.

Întrebări / probleme:
- Fără browser automat în această sesiune; sincronizarea live între ferestre și fluxurile interactive din browser trebuie verificate manual de Sebi.
- `src/components/organizer/nav.tsx` (fișierul lui Marian) a primit doar intrarea `{ href: "/misiuni", label: "Misiuni și hunt" }`, conform permisiunii din task.

REVIEW: OK (Claude, 2026-12-13). Pagina /misiuni cu 3 tab-uri, formulare cu validările din catalog-store, ștergere sponsor cu refuz și toast, HuntEditor resincronizat la schimbarea catalogului, reset cu confirmare care resetează și progresul la hunt; nav.tsx doar o linie. Lint 0, typecheck 0, 198/198, /misiuni și restul paginilor 200. De verificat vizual de Sebi cu Fan alături.
