# „Aglomerație” pe harta fanului: planul

**Scop.** Cu „Aglomerație” pornit, fanul vede dintr-o privire cât se stă la coadă la fiecare bar și la Food Corner și ce zone sunt aglomerate acum. Restul hărții se retrage: toaletele, zonele fără nimic de spus și detaliile desenate ale hărții dispar, ca să rămână doar ce ajută la decizia „unde merg acum”. Cu „Aglomerație” oprit, harta rămâne cea a lui Sebi, neschimbată.

## 1. Ce am aflat

Măsurat pe 12 decembrie, pe seara simulată fără intervenții, din estimarea pe care o vede fanul, între 20:30 și 03:00:

- **Scala continuă nu mai deosebește nimic la vârf.** Între 23:10 și 00:10, între 6 și 8 din cele 17 zone trec de 85% în același timp, iar restul sunt roz, pe o hartă care e deja roz.
- **La baruri, ocuparea contrazice coada.** La 23:20, Bar Intrare e peste 85% și apare roșu, dar coada lui e de 7 min. Fanul vede „evită” exact unde ar fi o alegere bună.
- **Textele nu trec auditul** (`docs/AUDIT-TEXT.md`): „Stand Lunar Mobile · plină” (regula 11 și acordul cu numele zonei), „Food Corner · 14 min la coadă” (regula 11), legenda „Goală / Normală / Plină” (regulile 4 și 37), ora fără nume (regula 14), aria-label „NIBIRU Arena, plină” (regula 12).
- **Un prag simplu clipește.** Verificat din 15 în 15 secunde de festival, Stand Orbit Cola și-ar schimba starea de 83 de ori pe seară. Cu histerezis (apare peste 85%, dispare sub 80%) și 2 min de așteptare înainte de fiecare schimbare, cel mult 9 schimbări pe seară, iar la celelalte zone între 0 și 6.
- **La cozi, întârzierea minte.** Cu histerezis și așteptare și la culoarea cozilor (roșu de la 15 min, alb sub 12 min), Bar Intrare ar arăta „7 min” pe roșu la 23:20. Culoarea cozii urmează deci cifra afișată, fără întârziere.

Cu regulile de mai jos, la 23:10 Berăria (35 min), Food Corner (31 min), Bar Central (23 min) și Bar Intrare (17 min) au minutele pe roșu, Bar Arena (5 min) și Bar Promenadă (12 min) pe alb, iar Stand Orbit Cola și Stand Lunar Mobile apar cu „Aglomerație”. Pe hartă rămân 8 pini din 25; cel mai mult, 13, la 00:06.

## 2. Principii

- **Fanul are două întrebări:** cât stau la coadă și unde e prea aglomerat ca să merg. Pinul răspunde fără să fie atins.
- **Pe hartă rămâne doar ce are ceva de spus.** Cât timp „Aglomerație” e pornit, un pin fără coadă de arătat și fără aglomerație dispare.
- **Un prag, o culoare.** Roșul (`--danger`, text alb) apare doar peste prag: coadă de la 15 min, același prag ca alerta organizatorului, sau zonă peste 85%. Sub prag, alb. Scala roz pleacă de pe harta fanului.
- **Starea nu stă doar în culoare:** clepsidra lângă minute, iconul de oameni pe pinul aglomerat, propoziția la atingere.
- **Fanul nu vede heatmap-ul oamenilor** (`docs/PLAN.md`, „Ecranele fanului”). Haloul roșu stă doar sub locurile peste prag și spune „aici e aglomerat”, nu unde sunt oamenii.

## 3. Ce arată fiecare pin

| Locul | Când apare | Cum arată | La atingere și pentru cititorul de ecran |
| --- | --- | --- | --- |
| Cu senzor de coadă: Berăria, Food Corner, cele 4 baruri | mereu | codul, apoi clepsidra cu minutele, pe alb; de la 15 min, minutele pe roșu și haloul | „Coadă la Bar Arena: 12 min” |
| Celelalte zone simulate: scene, experiențe, sponsori, intrări | doar peste prag | pin roșu cu iconul de oameni și codul, haloul | „Aglomerație la Stand Lunar Mobile” |
| Fără date: toalete, punct medical, help desk, top-up, roata, Hype Play, stația de autobuz | niciodată | | |
| Prietenii, „Tu ești aici”, drumul, punctul de întâlnire | ca acum | ca acum | ca acum |

**Coada.** Minutele se rotunjesc la minut întreg; sub 1 min, „0 min”. Minutele sunt pe roșu cât timp cifra afișată e de cel puțin 15. Un loc cu senzor fără estimare a cozii nu apare.

**Aglomerația.** Zona apare peste 85% și dispare sub 80%. Fiecare apariție și fiecare dispariție se face abia după ce noua stare ține 2 min de festival. Când ora sare înapoi, sau înainte cu mai mult de 5 min (organizatorul revine la 22:40 sau sare la un capitol), starea se calculează din nou pe loc, fără așteptare.

**Ordinea.** Unde pinii se suprapun, roșul stă deasupra albului.

**Rândul de sus.** Butonul „Aglomerație” rămâne. Sub el, doar cât e pornit, „Actualizat la 22:41”: ora ultimului rezumat primit de aplicație. Legenda pleacă, pentru că pinii își spun singuri starea.

## 4. Harta fără detalii

- **O a doua imagine,** `public/map/nibiru-2026-campus-quiet.webp`, făcută din harta lui Sebi de un script nou, `scripts/build-quiet-map.mjs`, cu `sharp`. Tot ce e desenat peste teren (semnele roz și mov, standurile, planetele, terenurile) se scoate după culoare și se umple din terenul din jur; un filtru median de 7 px șterge apoi textele și iconițele mici. Rămân aleile, peluzele, copacii și marea, în gri deschis. 80 KB, de aceeași mărime ca harta lui Sebi.
- **`MapBase` primește `quiet`:** a doua imagine apare peste prima, cu o trecere de 300 ms, fără stratul alb de acum. Se descarcă abia la prima pornire a „Aglomerație”.
- **Harta organizatorului** rămâne cu `dim`, neschimbată.

## 5. Textele

Toate textele hărții fanului trec prin auditul din `docs/AUDIT-TEXT.md`, cu raportul în `docs/COPY-HARTA.md`. Tabelul se aprobă înainte să intre în cod. Propunerile pentru „Aglomerație”:

| Unde | Acum | Propus |
| --- | --- | --- |
| eticheta pinului cu coadă | „Food Corner · 14 min la coadă” | „Coadă la Food Corner: 14 min” |
| eticheta pinului aglomerat | „Stand Lunar Mobile · plină” | „Aglomerație la Stand Lunar Mobile” |
| `aria-label` pe pin | „NIBIRU Arena, plină” | aceeași propoziție ca eticheta |
| pe pinul cu coadă | | clepsidra și „14 min” |
| sub buton | „22:41”, „Goală”, „Normală”, „Plină” | „Actualizat la 22:41” |
| butonul | „Aglomerație” | rămâne |

**Glosarul** (`docs/AUDIT-TEXT.md`) primește doi termeni:
- „Aglomerație”: starea unei zone peste 85% pe harta fanului. E substantiv, ca să nu depindă de genul numelui zonei. Nu se folosesc „plină” sau „aglomerat” lângă nume.
- coada pe pin: clepsidra ține locul cuvântului „coadă” lângă minute, singura excepție aprobată de la regula 14, pentru că pe telefon nu e loc pentru „coadă 14 min” pe fiecare pin.

Auditul acoperă și restul hărții lui Sebi (găsirea unui prieten, punctul de întâlnire), de exemplu „550 m · 8 min pe jos” și „Punct · 22:00”. Acelea se schimbă doar cu acordul lui.

## 6. Planul de implementare

### Pasul 1. Pragurile și starea pinilor

- `src/lib/heat.ts`: `LONG_QUEUE_MIN` (15) vine aici din `src/night/alerts.ts`, lângă `FULL_ABOVE`, iar alerta organizatorului îl importă de aici, cu aceeași valoare. Se adaugă `FULL_EXIT` (0,8) și `CROWD_HOLD_MIN` (2).
- `src/lib/crowd.ts`, fișier nou: o funcție pură care primește starea de dinainte, zonele și minutul și întoarce, pentru fiecare loc, coada (minutele și dacă trec de prag), aglomerația sau nimic.
- `test/crowd.test.ts`: pragul de 15 min la coadă, fără întârziere; 85% la apariție și 80% la dispariție; cele 2 min de așteptare; ora care sare înapoi și înainte; rotunjirea minutelor și „0 min” sub 1 min; coada fără estimare. Pe seara simulată, cel mult 10 apariții și dispariții pe zonă.

**Gata când** `pnpm test` și `pnpm typecheck` trec.

### Pasul 2. Harta fără detalii

- `scripts/build-quiet-map.mjs` și imaginea generată (secțiunea 4).
- `MapBase.tsx` primește `quiet`. În `RouteMap.tsx` și `MapScreen.tsx`, `dimMap` devine `quietMap`; doar harta fanului îl folosește.

**Gata când** pe 375 px, la zoom maxim, iconițele hărții nu se mai văd și aleile se văd, iar imaginea are sub 150 KB.

### Pasul 3. Pinii

- `PinMarker.tsx`: `label`, propoziția întreagă pentru etichetă și `aria-label`, în locul lui `note`; `badge`, iconul și textul pe alb sau pe roșu, în același pin cu codul, centrat pe loc.
- `MapScreen.tsx`: `pins[id].hidden` scoate pinul de pe hartă.
- `src/components/fan/crowd.tsx`: `useCrowdPins` citește starea din pasul 1 și ascunde ce nu are nimic de spus.

**Gata când** la 20:30 se văd doar cele 6 locuri cu coadă, cu „0 min”, iar la vârf pinii roșii sunt cozile de cel puțin 15 min și zonele peste 85% din pagina Zone a organizatorului, la același minut (aglomerația cu cel mult 2 min întârziere).

### Pasul 4. Haloul și rândul de sus

- `CrowdGlow` desenează haloul doar sub locurile peste prag, într-un singur roșu, fără intensitate după ocupare. Mărimea rămâne după capacitatea zonei.
- `CrowdToggle`: legenda pleacă; „Actualizat la 22:41” stă sub buton.

### Pasul 5. Auditul de text

- Pașii 1–4 din `docs/AUDIT-TEXT.md` pe `src/components/map/` (fără `editor/`), `src/components/fan/` și `src/app/app/harta/`, cu raportul în `docs/COPY-HARTA.md`. **Lucrul se oprește aici până la aprobarea tabelului.**
- După aprobare: textele în cod, `pnpm test`, `pnpm typecheck` și căutarea automată.

Pasul poate începe oricând. Textele scrise în pașii 3 și 4 sunt propunerile din secțiunea 5 și se schimbă dacă tabelul aprobat le schimbă.

### Pasul 6. Verificarea în browser

Pe 1440 px și pe 375 px, în fiecare stare:
- „Aglomerație” oprit: harta lui Sebi, neschimbată;
- 20:30: doar cozile, toate cu „0 min”;
- 22:00: primele cozi de peste 15 min;
- 23:10: vârful, cu pinii din nordul festivalului fără suprapuneri care ascund minutele;
- revenirea la 22:40: starea se reface pe loc, fără pini rămași de la vârf;
- „Aglomerație” pornit și oprit de mai multe ori: nimic nu clipește, prietenii și drumul rămân.

Ce prinde browserul intră în „Găsite la implementare” din `docs/COPY-HARTA.md`.

### Pasul 7. Documentele

- `docs/PLAN.md`, „Ecranele fanului”: paragraful despre „Aglomerație” se rescrie după acest plan. Punctele fără date nu se mai estompează, ci dispar; minutele stau pe pin; exemplul „Bar Central · 11 min la coadă” pleacă. Prin pull request, cu acordul lui Sebi.
- `docs/AUDIT-TEXT.md`: cei doi termeni din secțiunea 5.

## Ce am construit

Pe 12 decembrie, după pașii de mai sus. Diferențele față de plan:

- **Pragurile** sunt în `src/lib/heat.ts` (`FULL_EXIT`, `LONG_QUEUE_MIN`), iar cele 2 min de așteptare și saltul de 5 min în `src/lib/crowd.ts` (`HOLD_MIN`, `JUMP_MIN`), lângă funcția care le folosește. `loadLevel` și `readableOn` au plecat: le folosea doar scala veche a fanului.
- **Pinul unei cozi de cel puțin 15 min e și el roșu,** nu doar minutele: când minutele nu încap, roșul rămâne pe pin.
- **Minutele stau lângă pin, nu în el,** ca litera pinului să rămână pe locul ei. Partea se alege întâi din pozițiile pinilor (Berăria spre stânga, Bar Intrare spre dreapta), apoi din lățimea desenată a hărții, măsurată la fiecare zoom (`src/lib/crowd-layout.ts`). Minutele fără loc pe nicio parte nu apar până la zoom; întâi își găsesc loc cozile cele mai scurte, pentru că ele spun unde să mergi. La 23:10, pe 375 px, la toată harta, rămâne vizibilă coada de 5 min de la Bar Arena.
- **Harta fără detalii** nu folosește doar filtrul median: acesta lăsa cercurile mari ale legendei oficiale, care arătau ca pini (secțiunea 4).
- **Verificat în browser** pe 1440 px și pe 375 px, la 22:40 și la 23:10, cu „Aglomerație” oprit și pornit; harta organizatorului a rămas neschimbată. Orele 20:30 și 22:00 din pasul 6 nu se pot alege în demo, unde seara începe la 22:40; le acoperă testele din `test/crowd.test.ts`, pe seara simulată întreagă.
- **La 23:10 în demo apar toate cele trei standuri,** nu două ca în exemplul din secțiunea 1: pagina se deschide fără memorie și pornește direct din praguri, iar exemplul urmărește seara fără intervenții de la 20:30.
- **Textele hărții lui Sebi** sunt propuse în `docs/COPY-HARTA.md` și nu sunt aplicate.

## 7. Ce nu se schimbă

- Harta fanului cu „Aglomerație” oprit.
- Harta organizatorului, cu pragurile și culorile ei. `LONG_QUEUE_MIN` doar se mută, cu aceeași valoare.
- Simulatorul și estimarea.

## 8. Fișierele lui Sebi

`MapBase.tsx`, `RouteMap.tsx`, `MapScreen.tsx` și `PinMarker.tsx` primesc props noi, opționale. Fără ele, harta lui arată ca acum. Sebi le vede la review, ca la prima versiune a „Aglomerație”.

## 9. Pentru mai târziu

- **Pontul și quest-ul pe harta fanului:** destinația lor rămâne pe hartă și cu „Aglomerație” pornit, chiar dacă nu e peste prag.
- **Cardul prietenului** acoperă sudul hărții pe telefon, cu Arena. Cu „Aglomerație” pornit, ar putea rămâne închis până îl deschide fanul.

## 10. De decis

- „0 min” sau „Fără coadă” pentru o coadă sub 1 min: aplicat „0 min”, la fel ca celelalte minute; decizia rămâne deschisă în `docs/COPY-HARTA.md`.
- Textele hărții lui Sebi (`docs/COPY-HARTA.md`, rândurile 10–24): cu acordul lui.
