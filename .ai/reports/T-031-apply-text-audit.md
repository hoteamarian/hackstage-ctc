# T-031-apply: Aplică tabelul de texte aprobat

STATUS: GATA

## Fișiere
- `docs/COPY-FAN.md` (actualizat: deciziile/corecturile aprobate + „Găsite la implementare”)
- `src/app/layout.tsx` (modificat)
- `src/components/demo-band.tsx`, `src/components/logo.tsx`, `src/components/site-header.tsx`, `src/components/site-footer.tsx` (modificate)
- `src/components/home/HomeScreen.tsx` (modificat)
- `src/components/map/RouteMap.tsx`, `src/components/map/MapScreen.tsx`, `src/components/map/use-friend-finder.tsx`, `src/components/map/use-meetup.tsx` (modificate)
- `src/components/missions/MissionsScreen.tsx`, `MissionList.tsx`, `MissionDetail.tsx`, `MissionValidation.tsx`, `HuntZone.tsx`, `HuntPanel.tsx`, `RewardDialog.tsx` (modificate)
- `src/components/pass/LevelCard.tsx`, `PassTrack.tsx`, `PassHistory.tsx`, `PassScreen.tsx`, `PassDemoTools.tsx`, `LevelUpDialog.tsx`, `TicketDialog.tsx`, `pass-store.ts` (modificate)
- `src/components/shop/ShopScreen.tsx`, `ShopItemCard.tsx`, `OrdersScreen.tsx`, `BuyDialog.tsx`, `OrderQrDialog.tsx` (modificate)
- `src/data/missions.ts`, `src/data/pass.ts`, `src/data/shop.ts` (modificate)
- `.ai/reports/T-031-apply-text-audit.md` (creat)

## Ce am făcut
- Actualizat mai întâi [COPY-FAN.md](file:///c:/Hackathon/hackstage-ctc/docs/COPY-FAN.md) cu toate cele 7 decizii și 13 corecturi aprobate (niciun `⚠` și niciun `✗` rămase în tabele) și completat secțiunea „Găsite la implementare”.
- Aplicat toate textele propuse în cod folosind `num` și `count` din [format.ts](file:///c:/Hackathon/hackstage-ctc/src/lib/format.ts) și constantele din `HUNT`, `MISSIONS`, `GPS_RADIUS_M`, `STAFF_CODE`, `QUIZ.length` și `FESTIVALS.length` (fără numere scrise de mână).
- Eliminat toate separatoarele `·` din UI-ul fanului (păstrate doar în `metadata.title`), eliminat orice `Beach, Coins!.`, tradus `Level up!` → `Nivel nou!`, actualizat `Presale cu 24 h înainte` → `Bilete cu 24 h înainte de vânzarea publică`, reparat `Food corner` → `Food Corner`, eliminat notele „demo”/„simulat” inutile și afișat `Cod pentru demo: {STAFF_CODE}` sub câmpurile codului de staff.
- În [HomeScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/home/HomeScreen.tsx), diferențiat starea când rămân doar misiuni `18+` blocate („Nu mai ai misiuni disponibile”) de „Le-ai făcut pe toate”.
- În [PassDemoTools.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassDemoTools.tsx), butonul „Resetează” apelează acum și `resetYou()` din `@/components/map/you-position` după `resetPass()`.

## Criterii de acceptare
- [x] Fiecare rând din `docs/COPY-FAN.md` corespunde codului; nicio `⚠` rămasă în tabele (`0` în tabel).
- [x] Căutarea automată (`git grep --untracked -nE "·|în roșu|mai bine|mai rău|fără NIBIRU|puncte date" -- src`) nu găsește `·` în texte vizibile ale fanului (doar în `metadata.title`, comentarii din `globals.css` și `/dev/*` + editorii de hartă).
- [x] „Beach, Coins!” scris exact așa peste tot; niciun `Beach, Coins!.` găsit în `src/`. (`src/lib/data/rewards.ts` este modulul vechi nefolosit.)
- [x] Codul staff `4821` apare în `src/` doar în definiția `STAFF_CODE` din `src/data/missions.ts` (UI-ul folosește `Cod pentru demo: {STAFF_CODE}`).
- [ ] „Resetează” din cardul Demo readuce și „Tu” la intrare pe `/map` (`resetYou()` adăugat în `PassDemoTools.tsx`; neverificat interactiv în browser).
- [ ] Verificarea vizuală în browser la `375 px` și `1440 px` (gol, plin, acțiune încheiată) nu a putut rula automat deoarece serverul MCP `chrome_devtools` nu este conectat în această sesiune.
- [x] `npm run lint` și `npx tsc --noEmit` trec fără erori (`EXIT=0`, HTTP `200` pe `/`, `/map`, `/missions`, `/hunts`, `/pass`, `/shop`, `/shop/orders`).

REVIEW: OK, cu un fix mic la review. Textele corespund tabelului și celor 10 corecturi; niciun „·” în textele fanului (doar în `metadata.title` și editoarele din /dev); „Beach, Coins!” corect peste tot; 4821 doar în `STAFF_CODE`; „Resetează” cheamă `resetYou()`. Fix (Claude, `MissionValidation`): pragul quiz-ului era „2” scris separat în cod și în text → constanta `QUIZ_PASS`. Lint 0, tsc 0, toate paginile 200. De confirmat vizual la 375 și 1440 px.
