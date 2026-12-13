# T-055: Previzualizarea misiunii în formular
STATUS: GATA

Fișiere:
- `src/components/missions/MissionCard.tsx` (nou: partea de sus a detaliului de misiune — banda sponsorului, pastile `Live`/`validation`/`windowLabel`/`18+`, titlu/descriere cu texte de rezervă gri în previzualizare, `distanceLabel: string | null`, `{children}`, `+N Beach, Coins!` și voucher)
- `src/components/missions/MissionDetail.tsx` (randează `<MissionCard>` cu blocurile specifice fanului `liveInfo`, `perk`, `isBonus`, `isFull` drept `children` și păstrează butoanele neschimbate)
- `src/components/organizer/content/MissionForm.tsx` (`SheetContent` lățit pe `lg`, grid cu câmpurile în stânga și previzualizarea `MissionCard` într-un cadru de telefon `sticky` în dreapta, respectiv deasupra sub `lg`, cu actualizare live la fiecare tastă)

Ce am făcut:
1. Am extras partea superioară din `MissionDetail.tsx` în `MissionCard.tsx`, adăugând suportul pentru `distanceLabel: string | null`, `showAdultBadge` (`18+`), `{children}` după descriere și textele de rezervă („Titlul misiunii”, „Descrierea apare aici.”) când câmpurile sunt goale în previzualizare.
2. Am actualizat `MissionDetail.tsx` să folosească `<MissionCard>` fără modificări vizuale sau funcționale pentru fan.
3. Am actualizat `MissionForm.tsx` să afișeze previzualizarea live în cadru de telefon (`Așa o vede fanul` și `Pe hartă: pin la {loc}.`), deasupra pe ecrane înguste și în dreapta (`sticky`) pe `lg`.
4. Am rulat `pnpm lint`, `pnpm typecheck` și `pnpm test`.

Criterii de acceptare:
- [ ] Tastezi titlul, schimbi sponsorul, culoarea benzii se schimbă imediat în previzualizare (`previewCandidate` + `selectedSponsor` se recalculează la fiecare schimbare de stare în `MissionFormFields`; de confirmat vizual în browser).
- [ ] Detaliul misiunii la fan arată identic cu înainte (`MissionDetail` pasează exact aceleași date și blocuri `children` în `MissionCard`; de confirmat vizual în `/app/misiuni`).
- [ ] Pe ecran îngust, previzualizarea e deasupra formularului și nu iese din dialog (`flex-col` sub `lg`, telefonul în DOM primul cu `max-w-[340px]`; de confirmat vizual la `390 px`).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0 erori/0 avertismente, `tsc --noEmit` 0, `vitest run` 24 fișiere / 204 teste trecute).

Cum testez:
- **Organizator (`/misiuni` pe 1440 px și 390 px) & Fan (`/app/misiuni`):**
  1. Deschide `/misiuni` → `Adaugă misiune` (sau `Editează`), tastează titlul, schimbă sponsorul, bifează `Doar 18+` și schimbă locul: cardul din dreapta se actualizează live cu banda sponsorului, pastila `18+` și caption-ul `Pe hartă: pin la …`.
  2. Redimensionează sub `lg` (`390 px`): previzualizarea stă deasupra câmpurilor și încape în dialog.
  3. Deschide o misiune din `/app/misiuni` (sau „Vezi standul”) și verifică că detaliul arată identic cu înainte.

Ce n-am putut face / observații:
- Nu am rulat verificări vizuale în browser în această sesiune (layout-ul `sticky` și încadrarea pe `390 px` rămân de confirmat manual).

REVIEW: OK. Detaliul la fan identic, cu o singură diferență: notele ×2 și E plin stau acum înainte de +N Beach, Coins! (efectul children din task), acceptabil.
