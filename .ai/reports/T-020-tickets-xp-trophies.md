# T-020: XP din bilete scanate, trofee mini-bilet pe festivaluri, quest-urile dau doar Beach, Coins!

STATUS: GATA

## Fișiere
- `src/data/festivals.ts` (creat)
- `src/data/pass.ts` (modificat: `PASS_START`)
- `src/components/pass/pass-store.ts` (modificat)
- `src/components/pass/TrophyTicket.tsx` (creat)
- `src/components/pass/TrophyGrid.tsx` (creat)
- `src/components/pass/TicketDialog.tsx` (creat)
- `src/components/pass/PassDemoTools.tsx` (modificat)
- `src/components/pass/PassScreen.tsx` (modificat)
- `.ai/reports/T-020-tickets-xp-trophies.md` (creat)

## Ce am făcut
- Creat [festivals.ts](file:///c:/Hackathon/hackstage-ctc/src/data/festivals.ts) cu `FESTIVAL_XP = 1200` și cele 8 festivaluri NIBIRU 2027 în ordine cronologică cu datele, prețurile și posterele `/img/trophies/{id}.webp`.
- Actualizat `PASS_START` în [pass.ts](file:///c:/Hackathon/hackstage-ctc/src/data/pass.ts) cu biletul scanat `galaxia-2027` (`TK-GAL001`), intrarea „Bilet scanat: GALAXIA 2027” (`+1200 XP`) și `40 Beach, Coins!`.
- Actualizat [pass-store.ts](file:///c:/Hackathon/hackstage-ctc/src/components/pass/pass-store.ts) pe cheia `fanpass:pass:v2`, adăugând `Ticket`, `tickets` în `PassState`/`usePass()`, `buyTicket` (`TK-XXXXXX` fără schimbarea soldului) și `scanTicket` (singurul apelant al `addXp`).
- Creat [TrophyTicket.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/TrophyTicket.tsx) (mini-bilet cu poster `5:7`, linie perforată cu crestături și cotor cu nume + `dateRange`, stări `earned`/`bought`/`locked`), [TrophyGrid.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/TrophyGrid.tsx) (grilă 3 coloane, contor „{n} din 8”) și [TicketDialog.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/TicketDialog.tsx) (cumpărare simulată, QR `NIBIRU-TICKET:{code}` cu „Scanează la intrare (demo poartă)” și `levelUp`, sau detalii scanat).
- Actualizat [PassDemoTools.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassDemoTools.tsx) (eliminate butoanele `+100 XP` / `+500 XP` și `onLevelUp`, păstrate `+50 Beach, Coins!` cu eticheta „Quest de test” și `Resetează`) și ordinea secțiunilor în [PassScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassScreen.tsx) (`TrophyGrid` sub `LevelCard`).

## Criterii de acceptare
- [ ] Prima deschidere a `/pass`: Nivel 4 · Fan, „1.200 / 1.600 XP”, „40 Beach, Coins!”, „Trofee 1 din 8”. GALAXIA e color, cu ramă aurie; celelalte 7 sunt gri, cu lacăt (neverificat vizual în browser).
- [ ] Mini-biletele au posterul sus, linia perforată cu crestături și cotorul cu numele și datele (neverificat vizual în browser).
- [ ] Tap pe NEBULA X → „Early Bird · 199 lei”, „+1.200 XP la intrare”, „Cumpără bilet”. După cumpărare apare QR-ul, iar pe grilă trofeul e color, cu badge-ul „Bilet” (neverificat interactiv în browser).
- [ ] „Scanează la intrare (demo poartă)” → toast „Trofeu nou: NEBULA X 2027 · +1.200 XP”, apoi popup-ul „Level up!” cu nivelul 5 (2.400 XP) și „Presale cu 24 h înainte”. Trofeul are ramă aurie, „Trofee 2 din 8” (neverificat interactiv în browser).
- [ ] BEACH, PLEASE! arată „Bilet”, fără preț (neverificat vizual în browser).
- [ ] Istoricul arată „Bilet scanat: NEBULA X 2027 · +1.200 XP” (neverificat interactiv în browser).
- [ ] Cu 7 festivaluri scanate: nivelul 10, Legend, iar în shop se aplică −15% (neverificat interactiv în browser).
- [x] Pe `/pass` nu mai există niciun buton care dă XP direct; „+50 Beach, Coins!” nu schimbă XP-ul (`PassDemoTools` păstrează doar `+50 Beach, Coins!` și `Resetează`).
- [ ] Meniul de profil arată același nivel și XP (neverificat vizual în browser).
- [ ] Reîncărcarea păstrează biletele și trofeele; „Resetează” revine la GALAXIA (neverificat interactiv în browser).
- [ ] Pe 390 px, grila cu 3 coloane încape, iar numele nu ies din cotor (neverificat pe viewport 390 px).
- [x] `npm run lint` și `npx tsc --noEmit` trec (`LINT_EXIT=0`, `TSC_EXIT=0`, fără hex, fără „puncte”/„Beach Coins”).

## Cum testez
1. Deschide `http://localhost:3000/pass` → verifică Nivel 4 · Fan, `1.200 / 1.600 XP`, `40 Beach, Coins!` și secțiunea `Trofee 1 din 8` (GALAXIA cu ramă aurie, restul cu lacăt).
2. Apasă pe `BEACH, PLEASE! 2027` → verifică „Bilet” fără preț. Apasă pe `NEBULA X 2027` → verifică „Early Bird · 199 lei” și apasă „Cumpără bilet” → apare QR-ul `NIBIRU-TICKET:TK-...` și badge-ul „Bilet” în grilă.
3. Apasă „Scanează la intrare (demo poartă)” → verifică toast-ul, popup-ul „Level up!” (nivel 5, `Presale cu 24 h înainte`), `Trofee 2 din 8` și intrarea din Istoric.
4. Scanează încă 5 festivaluri (7 în total = 8.400 XP) → verifică Nivel 10 (`Legend`) și reducerea −15% pe `/shop`, apoi testează reîncărcarea și butonul „Resetează”.

## Întrebări / probleme
- Criteriile vizuale și interactive din browser / pe 390 px necesită verificare manuală; verificările `eslint`, `tsc --noEmit` și cele statice au trecut.

REVIEW: OK. Lint 0, tsc 0, /pass 200: Nivel 4, „1.200 / 1.600 XP”, „40 Beach, Coins!”, „1 din 8”, istoricul cu „Bilet scanat: GALAXIA 2027”, fără butoane de XP și fără „Check-in la intrare”; posterele din /img/trophies se servesc (200). `scanTicket` refuză biletele lipsă sau deja scanate, XP-ul trece doar prin `addXp`, cheia e `fanpass:pass:v2`. De confirmat în browser: cumpărarea, QR-ul, scanarea cu level up, mini-biletele pe 390 px.
