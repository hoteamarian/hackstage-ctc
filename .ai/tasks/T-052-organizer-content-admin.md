# T-052: Panoul organizatorului pentru misiuni, sponsori și treasure hunt
Prioritate: P0 (după T-051)
Scop: în Organizator, sub „Rezultate”, pagina „Misiuni și hunt” îi dă organizatorului acces complet: adaugă, editează și șterge sponsori și misiuni (sponsor, loc, validare, Beach, Coins!, voucher, 18+, descriere) și configurează treasure hunt-ul pas cu pas. Schimbările apar imediat în aplicația de fan din același browser („Fan alături”).

Fișiere permise:
- `src/app/(organizer)/misiuni/page.tsx` (nou)
- `src/components/organizer/content/ContentAdmin.tsx` (nou)
- `src/components/organizer/content/MissionsTable.tsx` (nou)
- `src/components/organizer/content/MissionForm.tsx` (nou)
- `src/components/organizer/content/SponsorsTable.tsx` (nou)
- `src/components/organizer/content/SponsorForm.tsx` (nou)
- `src/components/organizer/content/HuntEditor.tsx` (nou)
- `src/components/organizer/nav.tsx` (DOAR o intrare nouă în `NAV`; fișierul e al lui Marian, cu acordul lui Sebi)

Nu atinge: `catalog-store.ts` (doar îl folosești), restul paginilor organizatorului, aplicația de fan.

## Specificație

### 1. Ruta și navigația
- `nav.tsx`: după `Rezultate`, `{ href: "/misiuni", label: "Misiuni și hunt" }`.
- `page.tsx`: `metadata.title = "Misiuni și hunt · NIBIRU"`; randează `<ContentAdmin />`. Stil ca `rezultate/page.tsx`: `<h1 className="text-h1">Misiuni și hunt</h1>`, sub el `text-small text-muted-foreground`: `Ce faci aici apare imediat în aplicația de fan deschisă în același browser.`
- Folosește componentele existente: `Segmented`, `Button`, `Card`, `Input`, `Textarea`, `Field` (`@/components/ui/field`), `Sheet` (`SheetContent`, `SheetHeader`, `SheetBody`, `SheetFooter`), `DataTable` dacă se potrivește, altfel un `<table>` simplu cu clasele din `rezultate`. Pentru select-uri: `<select>` nativ stilizat ca `Input`.

### 2. `ContentAdmin.tsx`
- `Segmented` cu `Misiuni` / `Sponsori` / `Treasure hunt` (implicit Misiuni).
- Jos, separat: buton secundar `Resetează la datele demo` → confirmare într-un `Dialog` („Toate misiunile, sponsorii și hunt-ul revin la datele demo. Progresul fanilor la hunt se resetează.”, butoane `Anulează` / `Resetează`) → `resetCatalog()` + `resetHuntProgress()` + `toast("Datele demo au fost puse la loc")`.

### 3. Misiuni (`MissionsTable` + `MissionForm`)
- Header: `${n} misiuni` și butonul `Adaugă misiune` (iconița `Plus`).
- Filtru: `<select>` „Toți sponsorii” + fiecare sponsor.
- Tabel: `Misiune` (titlul + sub el locul, `text-xs`), `Sponsor` (`SponsorBadge` mic + nume), `Validare` (`VALIDATION_LABEL`), `Beach, Coins!` (aliniat dreapta, `tabular-nums`), `18+` (`Da`/gol), acțiuni: `Editează` (deschide formularul) și `Șterge` (confirmare `Dialog`: „Ștergi misiunea „{titlu}”?” → `deleteMission`, toast `Misiunea a fost ștearsă`).
- `MissionForm` într-un `Sheet` din dreapta, pentru adăugare și editare. Câmpuri, în ordine, cu etichete:
  `Sponsor` (select), `Titlu`, `Locul de pe hartă` (select din `getLocations()`, sortat alfabetic după nume), `Validare` (select: QR, cod de la staff, GPS, quiz, din `VALIDATION_LABEL`), `Beach, Coins!` (număr), `Interval` (text, ex. „toată ziua”), `Voucher` (opțional; gol = fără), `Descriere` (textarea), `Doar 18+` (checkbox).
- Salvare: `validateMission`; erorile apar sub formular în `text-danger text-small`, fiecare pe rândul ei; valid → `upsertMission` (id nou cu `newId("m")` la adăugare), închide, toast `Misiunea a fost salvată`.

### 4. Sponsori (`SponsorsTable` + `SponsorForm`)
- Tabel: insigna (`SponsorBadge`), `Nume`, `Descriere scurtă`, `Stand` (numele locului sau `Fără stand`), `Misiuni` (câte are), acțiuni `Editează` / `Șterge` (prin `deleteSponsor`; la refuz, `toast.error(reason)`).
- `SponsorForm` (Sheet): `Nume`, `Prescurtare` (2 litere, transformată în majuscule la tastare), `Culoare` (7 butoane rotunde din `SPONSOR_COLORS`, cu previzualizarea insignei lângă), `Descriere scurtă`, `Stand pe hartă` (select cu `Fără stand` + `getLocations()`). Validare cu `validateSponsor`; id nou cu `newId("s")`.

### 5. Treasure hunt (`HuntEditor`)
- Formular pe pagină (nu Sheet), pornit din `useCatalog().hunt`, cu stare locală până la salvare:
  `Titlu`, `Sponsor` (select), `Beach, Coins! la final`, `Costul unui indiciu extra`, `Premiu (voucher)`.
- `Pași`: listă numerotată de carduri; fiecare: `Indiciu` (textarea), `Locul` (select), `Validare` (select), `Raza zonei (m)` (număr 40–200), butoane `Sus` / `Jos` (iconițe `ChevronUp`/`ChevronDown`, dezactivate la capete) și `Șterge pasul`. Sub listă `Adaugă pas` (dezactivat la 8). Pasul nou: indiciu gol, primul loc din listă, `qr`, raza 100, `offsetM: { dx: 0, dy: 0 }`; pașii existenți își păstrează `offsetM`.
- `Salvează hunt-ul`: `validateHunt`; erori ca la misiuni; valid → `setHunt` (resetează și progresul fanilor) + toast `Hunt-ul a fost salvat. Fanii îl iau de la capăt.` Lângă buton, `Renunță` readuce starea din catalog. Dacă sunt modificări nesalvate, un text `Ai modificări nesalvate` lângă butoane.

### 6. Texte
Toate textele după `docs/AUDIT-TEXT.md` (fără „·” în interfață, moneda scrisă „Beach, Coins!”).

## Criterii de acceptare
- [ ] „Misiuni și hunt” apare în meniul organizatorului sub „Rezultate”; scenariul (bara de sus) continuă să ruleze pe pagina asta.
- [ ] Adaug o misiune nouă la un sponsor: apare imediat în fereastra „Fan alături”, în lista sponsorului și ca pin pe hartă.
- [ ] Editez Beach, Coins! la o misiune existentă: valoarea se schimbă în aplicația de fan.
- [ ] Nu pot șterge un sponsor care are misiuni (mesaj clar); pot șterge unul fără misiuni.
- [ ] Adaug un sponsor nou cu culoare și prescurtare: insigna apare corect în tabel și, după ce îi pun o misiune, pe hartă.
- [ ] Schimb ordinea și indiciile la hunt, salvez: în aplicația de fan hunt-ul pornește de la pasul 1 cu noile indicii.
- [ ] Formularele invalide nu se salvează și arată mesajele.
- [ ] „Resetează la datele demo” pune totul la loc.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec; `/misiuni` răspunde 200.
