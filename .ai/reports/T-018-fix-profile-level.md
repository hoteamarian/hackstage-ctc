# T-018-fix-profile: Meniul de profil arată nivelul din Pass

STATUS: GATA

## Fișiere
- `src/components/site-header.tsx` (modificat doar `AccountMenu` și importurile)
- `.ai/reports/T-018-fix-profile-level.md` (creat)

## Ce am făcut
- În [site-header.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/site-header.tsx) am înlocuit store-ul vechi `@/lib/data` cu `usePass()` și `resetPass()` din `@/components/pass/pass-store`.
- `AccountMenu` afișează `Nivel {level.level} ·` + eticheta `level.tier` (`bg-brand-gold text-black` la `Legend`), apoi `{num(xp)} XP · {num(coins)} Beach, Coins!`, urmate de linkul „Vezi pass-ul” spre `/pass` cu iconița `Award`.
- Am scos itemul „Check-in bilet (demo)”, `handleCheckIn` și importurile nefolosite (`Check`, `QrCode`, `@/lib/data`), iar „Resetează demo” apelează `resetPass()` + `toast("Demo resetat")`.

## Criterii de acceptare
- [ ] Pe `/pass`, cu starea inițială, meniul arată „Nivel 4 · Fan” și „1.500 XP · 40 Beach, Coins!” (neverificat vizual în browser).
- [ ] „+100 XP” pe `/pass`, apoi meniul deschis arată „Nivel 5 · Insider” și „1.600 XP”, fără reîncărcare (neverificat interactiv în browser).
- [ ] Pe `/map` meniul arată aceleași valori ca pe `/pass` (neverificat vizual în browser).
- [ ] „Vezi pass-ul” duce la `/pass` (neverificat interactiv în browser).
- [ ] „Resetează demo” readuce și meniul, și `/pass` la Nivel 4, 1.500 XP, 40 Beach, Coins! (neverificat interactiv în browser).
- [x] „Beach Coins” (fără virgulă) nu mai apare în meniu (`Select-String`: 0 potriviri).
- [x] `grep "@/lib/data" src/components/site-header.tsx` nu găsește nimic (`Select-String`: 0 potriviri).
- [x] `npm run lint` și `npx tsc --noEmit` trec (`LINT_EXIT=0`, `TSC_EXIT=0`).

## Cum testez
1. Deschide `http://localhost:3000/pass` și apasă iconița de cont (`Cont`) din header → verifică „Nivel 4 · Fan”, „1.500 XP · 40 Beach, Coins!” și linkul „Vezi pass-ul”.
2. Apasă `+100 XP` în secțiunea Demo, redeschide meniul de cont → verifică „Nivel 5 · Insider” și „1.600 XP”, apoi navighează pe `/map` și verifică aceleași valori.
3. Apasă „Resetează demo” din meniu → verifică revenirea la Nivel 4, `1.500 XP`, `40 Beach, Coins!` atât în meniu cât și pe `/pass`.

## Întrebări / probleme
- Criteriile interactive în browser necesită verificare manuală; verificările `eslint`, `tsc --noEmit` și lipsa referințelor `@/lib/data` / `Beach Coins` au trecut.

REVIEW: OK. Lint 0, tsc 0, /pass, /map și / 200. `AccountMenu` citește din `usePass()`, „Beach, Coins!” corect, „Vezi pass-ul” spre /pass, check-in-ul scos, „Resetează demo” apelează `resetPass()`. Nimic din `src/` nu mai importă `@/lib/data` (de șters la integrare). De confirmat în browser.
