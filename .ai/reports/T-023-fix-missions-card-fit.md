# T-023-fix: Card restrângibil și încadrare hartă pe Misiuni și Hunts

STATUS: GATA

## Fișiere
- `src/components/map/RouteMap.tsx` (modificat)
- `src/components/missions/MissionsScreen.tsx` (modificat)
- `src/components/missions/MissionList.tsx` (modificat)
- `src/components/missions/MissionDetail.tsx` (modificat)
- `src/components/missions/HuntPanel.tsx` (modificat)
- `.ai/reports/T-023-fix-missions-card-fit.md` (creat)

## Ce am făcut
- Extins [RouteMap.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/RouteMap.tsx) cu prop-urile opționale `bodyCollapsible = false` și `collapsedLabel = "Alege un prieten sau un loc"`.
  - `isExpanded = !collapsible || expanded || (!bodyCollapsible && Boolean(cardBody))`, astfel încât `/map` și orice alt apelant fără `bodyCollapsible` să păstreze comportamentul identic.
  - Mânerul de drag și gestul `handleDragPointerDown` sunt active când `collapsible && (bodyCollapsible || !cardBody)`.
  - Urmărit `prevTargetKey`: la schimbarea unui `target?.key` nenul (când `bodyCollapsible` este `true`), cardul se deschide automat (`setExpanded(true)`); revenirea la `target = null` (ex. „← Toate misiunile”) nu închide cardul, lăsând lista deschisă.
  - În bara restrânsă fără `target` (`!target && !isExpanded`), butonul afișează `{collapsedLabel}`.
- Actualizat [MissionsScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionsScreen.tsx) să paseze `bodyCollapsible` și `collapsedLabel` dinamic:
  - mod `missions`: `Misiuni: {available} disponibile · {done} făcute`;
  - mod `hunt`: `Treasure hunt: Comoara planetelor` (nepornit), `Comoara planetelor · găsită` (terminat), respectiv `Indiciul {step + 1} din 4` (în curs).
- Ajustat [MissionList.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionList.tsx), [MissionDetail.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionDetail.tsx) și [HuntPanel.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/HuntPanel.tsx) la `max-h-[38dvh]` și `overscroll-contain` pe containerul scrollabil.

## Criterii de acceptare
- [ ] `/missions` se deschide cu cardul restrâns la un rând („Misiuni: X disponibile · Y făcute”) și toată harta încadrată deasupra lui (neverificat vizual în browser).
- [ ] Tap pe card sau drag în sus îl deschide; lista de misiuni scrollează lin înăuntru fără să tragă harta (`overscroll-contain`) (neverificat interactiv în browser).
- [ ] Alegerea unei misiuni (din listă sau tap pe pin) deschide cardul pe detaliul misiunii, iar „← Toate misiunile” îl păstrează deschis pe listă (neverificat interactiv în browser).
- [ ] Drag în jos pe mâner restrânge cardul la un rând și re-încadrează harta (neverificat interactiv în browser).
- [ ] `/hunts` se deschide cu cardul restrâns („Treasure hunt: Comoara planetelor”) și harta vizibilă; swipe în sus deschide panoul (neverificat interactiv în browser).
- [ ] `/map` funcționează identic cu înainte (`bodyCollapsible` implicit `false`, fără modificări în `MapScreen.tsx`) (neverificat vizual în browser).
- [x] `npm run lint` și `npx tsc --noEmit` trec fără erori (verificat după ultimele editări; fără culori hex).

## Cum testez
1. Deschide `http://localhost:3000/missions` pe viewport de telefon (ex. 390×844) → verifică bara de jos pe un rând („Misiuni: ... disponibile · ... făcute”) și harta complet încadrată deasupra ei.
2. Apasă sau trage în sus pe bară → verifică deschiderea listei și scroll-ul intern cu `overscroll-contain` (fără să miște harta).
3. Apasă o misiune din listă sau un pin de pe hartă → cardul afișează detaliile misiunii; apasă „← Toate misiunile” → cardul rămâne deschis pe listă; trage mânerul în jos → cardul revine la un rând.
4. Deschide `http://localhost:3000/hunts` → verifică eticheta „Treasure hunt: Comoara planetelor” (și după pornire „Indiciul X din 4”), apoi trage în sus pentru panou.
5. Verifică `http://localhost:3000/map` pentru paritate completă cu comportamentul anterior.

REVIEW: OK. Lint 0, tsc 0. `bodyCollapsible` e opțional: fără el, `isExpanded`, mânerul și glisarea sunt identice cu înainte (/map neschimbat, 200). /missions pornește pliat cu „Misiuni: 8 disponibile · 0 făcute”, /hunts cu „Treasure hunt: Comoara planetelor”; deschiderea la alegerea unei ținte folosește tiparul prevTargetKey; listele au max-h 38dvh cu overscroll-contain. De confirmat pe iPhone: încadrarea hărții după pliere.
