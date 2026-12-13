# T-018: Pass-ul: nivel, XP, Beach, Coins!, recompense pe niveluri, level up

STATUS: GATA

## Fișiere
- `src/data/pass.ts` (creat)
- `src/components/pass/pass-store.ts` (creat)
- `src/components/pass/LevelCard.tsx` (creat)
- `src/components/pass/PassTrack.tsx` (creat)
- `src/components/pass/PassHistory.tsx` (creat)
- `src/components/pass/LevelUpDialog.tsx` (creat)
- `src/components/pass/PassDemoTools.tsx` (creat)
- `src/components/pass/PassScreen.tsx` (modificat)
- `.ai/reports/T-018-pass-level-rewards.md` (creat)

## Ce am făcut
- Creat [pass.ts](file:///c:/Hackathon/hackstage-ctc/src/data/pass.ts) cu `PASS_LEVELS` (10 niveluri, `100 * (level - 1) ** 2`, tier-uri `Fan`/`Insider`/`Legend`, perk-uri la 5 și 10), `PASS_REWARDS` (`r2`–`r10` cu moneda scrisă „Beach, Coins!”), `PASS_START` (1.500 XP + 40 Beach, Coins!), `levelOf` și `nextLevelOf`.
- Creat [pass-store.ts](file:///c:/Hackathon/hackstage-ctc/src/components/pass/pass-store.ts) pe `localStorage` (`fanpass:pass:v1`), `useSyncExternalStore` cu `INITIAL_STATE` constant pe server, ascultător `storage` între file, `usePass`, `addXp`, `addPoints`, `claimReward` și `resetPass`.
- Creat [LevelCard.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/LevelCard.tsx) (card `bg-foreground text-background`, cerc auriu `bg-brand-gold` + sold `Beach, Coins!`, bară XP `transition-[width] duration-700`, prag nivel următor / „Nivel maxim”), [PassTrack.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassTrack.tsx) (nivelurile 2–10 cu `Lock`, `Revendică` + toast `sonner`, `Check` + `Revendicat`, highlight pe nivelul curent) și [PassHistory.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassHistory.tsx) (ultimele 5 intrări, toggle „Tot istoricul”).
- Creat [LevelUpDialog.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/LevelUpDialog.tsx) (`Dialog`, 24 confetti `motion/react` dezactivate cu `useReducedMotion`, recompensă și perk deblocat, buton „Super”), [PassDemoTools.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassDemoTools.tsx) (`+100 XP`, `+500 XP`, `+50 Beach, Coins!`, `Resetează` cu butoane ≥ 44 px), și integrat totul în [PassScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassScreen.tsx) cu shop gol și `levelUp` declanșat exclusiv prin `onLevelUp`.

## Criterii de acceptare
- [ ] Prima deschidere a `/pass`: Nivel 4 · Fan, bara aproape plină, „1.500 / 1.600 XP”, „La nivelul 5: Presale cu 24 h înainte”, „40 Beach, Coins!” (neverificat vizual în browser).
- [ ] În listă, nivelurile 2–4 au „Revendică”, iar 5–10 sunt blocate și arată XP-ul necesar (neverificat vizual în browser).
- [ ] „Revendică” la nivelul 2 → toast, rândul devine „Revendicat”, soldul crește la 90, iar în istoric apare „Pass, nivelul 2 · +50 Beach, Coins!” (neverificat interactiv în browser).
- [ ] „+100 XP” → toast „+100 XP”, apoi popup-ul „Level up!” cu nivelul 5, „Presale cu 24 h înainte” și confetti; după „Super”, nivelul 5 are „Revendică” (neverificat interactiv în browser).
- [ ] Reîncărcarea paginii păstrează tot și nu deschide popup-ul (neverificat interactiv în browser).
- [ ] Cu `/pass` deschis în două file, un click într-una apare și în cealaltă, fără popup acolo (neverificat între două file).
- [ ] „Resetează” readuce starea de la început (neverificat interactiv în browser).
- [ ] Nivelul 10 (8.100 XP) arată „Nivel maxim”, fără erori (neverificat interactiv în browser).
- [ ] Pe 390 px lățime, nimic nu iese din ecran, iar butoanele au cel puțin 44 px înălțime (neverificat pe viewport 390 px / iPhone).
- [x] Pe ecran, moneda apare doar ca „Beach, Coins!”: nicăieri „puncte”, „Beach Coins” (fără virgulă) sau „coins” singur (`Select-String`: 0 potriviri pentru `puncte|Beach Coins`).
- [x] `npm run lint` și `npx tsc --noEmit` trec (`LINT_EXIT=0`, `TSC_EXIT=0`).

## Cum testez
1. Deschide `http://localhost:3000/pass` (sau `http://192.168.88.126:3000/pass` pe iPhone).
2. Verifică starea inițială (Nivel 4 · Fan, `1.500 / 1.600 XP`, `40 Beach, Coins!`, `r2`–`r4` cu `Revendică`, `r5`–`r10` blocate).
3. Apasă „Revendică” la nivelul 2 → verifică toast-ul, statusul „Revendicat”, soldul `90 Beach, Coins!` și intrarea nouă în Istoric.
4. Apasă `+100 XP` → verifică toast-ul, popup-ul „Level up!” la nivelul 5 cu „Presale cu 24 h înainte” și confetti, apoi apasă „Super” și verifică activarea butonului „Revendică” la nivelul 5.
5. Testează reîncărcarea paginii, sincronizarea în două file ale aceluiași browser, urcarea la 8.100 XP („Nivel maxim”), lățimea de 390 px și butonul „Resetează”.

## Întrebări / probleme
- Criteriile vizuale și interactive din browser / două file / 390 px necesită verificare manuală; verificările statice (`eslint`, `tsc --noEmit`, `Select-String` fără hex/`Math.random`/`puncte`/`Beach Coins`) au trecut.

REVIEW: OK. Lint 0, tsc 0, /pass 200. Prima randare arată Nivel 4, „1.500 / 1.600 XP”, „La nivelul 5: Presale cu 24 h înainte”, „40 Beach, Coins!” și 3 butoane „Revendică” (nivelurile 2–4); „puncte” și „Beach Coins” nu apar. Popup-ul pornește doar din `addXp`, starea de pe server e constantă, soldul se schimbă doar prin `addPoints`, butoanele au 44 px. De confirmat în browser și pe iPhone: revendicarea, level up cu confetti, sincronizarea între file, „Resetează”.
