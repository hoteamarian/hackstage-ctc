# T-027: „Tu” rămâne în același loc între pagini; ping-ul apare pe orice pagină

STATUS: GATA

## Fișiere
- `src/components/map/you-position.ts` (creat)
- `src/components/map/MapScreen.tsx` (modificat)
- `src/components/missions/MissionsScreen.tsx` (modificat)
- `src/app/map/page.tsx` (modificat)
- `src/components/ping/GlobalPing.tsx` (creat)
- `src/components/providers.tsx` (modificat)
- `src/components/site-header.tsx` (modificat, doar `handleReset`)
- `.ai/reports/T-027-shared-you-global-ping.md` (creat)

## Ce am făcut
- Creat [you-position.ts](file:///c:/Hackathon/hackstage-ctc/src/components/map/you-position.ts) cu cheia `fanpass:you:v1` în `sessionStorage`, `useStoredYou()` pe `useSyncExternalStore` (cu `getServerSnapshot` `null` și cache pe string-ul brut), `saveYou(p)` și `resetYou()`.
- Integrat poziția comună în [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx) și [MissionsScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionsScreen.tsx):
  - restaurare în timpul randării cu `appliedStored` (`!appliedStored && stored` → `setStart(stored)`), fără efect de montare care să provoace nepotriviri de hidratare; la resetare (`appliedStored && !stored`), `start` revine la `initialStart`;
  - salvare `saveYou(walk.pos)` cu debounce de `300 ms` și salvare la demontare prin `latestPosRef`, ca poziția să nu se piardă dacă pleci de pe pagină în timpul mersului.
- Creat [GlobalPing.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/ping/GlobalPing.tsx) și montat în [providers.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/providers.tsx) după `{children}`:
  - citește `usePathname()` și apelează toate hook-urile înaintea `return null` de pe `/map*`;
  - `shakeRef` leagă elementul `document.querySelector("main")`, astfel încât să tresară doar conținutul paginii;
  - randează `PingAlert` cu `onDismiss`, `onPingBack` (`sendPing` + toast) și `onShow` (doar când expeditorul are `sharing: true` în `FRIENDS`), navigând la `/map?friend=${fromId}`.
- Actualizat [page.tsx](file:///c:/Hackathon/hackstage-ctc/src/app/map/page.tsx) să citească `searchParams` (`friend?: string`) și să paseze `initialFriendId={friend}` la `<MapScreen />`.
- Actualizat [MapScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/map/MapScreen.tsx) să aplice o singură dată la montare `handleShowPingSender(initialFriendId)` (dacă prietenul are `sharing: true`).
- Actualizat `handleReset` în [site-header.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/site-header.tsx) cu apelul `resetYou()`.

## Criterii de acceptare
- [ ] Pe `/missions`, alegi o misiune și apeși „Mergi până acolo”; treci pe `/map` în timp ce „Tu” merge sau după ce a ajuns: „Tu” e acolo unde a rămas (neverificat interactiv în browser).
- [ ] La fel invers, de pe `/map` pe `/missions` și pe `/hunts` (neverificat interactiv în browser).
- [ ] Reîncărcarea paginii păstrează poziția; „Resetează demo” din meniul de profil îl readuce pe „Tu” la intrarea nord (neverificat interactiv în browser).
- [ ] Fără avertismente de hidratare în consolă pe `/map` și `/missions` cu o poziție salvată (neverificat în consola browserului).
- [ ] Pe `/pass` (sau `/shop`, `/`), cu `/dev/ping` în altă filă: ping de la Andrei → banner-ul apare, conținutul paginii tresare, iar pe Android vibrează (neverificat în browser/dispozitiv).
- [ ] Pe `/map`, ping-ul apare o singură dată (neverificat în browser).
- [ ] „Arată pe hartă” dintr-un ping primit pe `/pass` duce la `/map?friend=andrei`, cu Andrei ales și harta centrată pe el; pentru Maria (`sharing: false`), butonul nu apare (neverificat interactiv în browser).
- [ ] „Ping înapoi” de pe `/pass` trimite ping-ul (neverificat interactiv în browser).
- [x] `npm run lint` și `npx tsc --noEmit` trec fără erori (verificat după ultima editare; `RouteMap.tsx`, `use-chase-walk.ts`, `PingAlert.tsx`, `ping-store.ts` și `use-ping-inbox.ts` neatinse).

## Cum testez
1. Deschide `http://localhost:3000/missions`, apasă „Mergi până acolo” pe o misiune și navighează pe `/map` (în timpul mersului sau după oprire) → verifică că „Tu” rămâne la ultima poziție, apoi verifică și invers (`/map` → `/missions` → `/hunts`) și reîncărcarea filei.
2. Apasă „Resetează demo” din meniul de profil → verifică întoarcerea lui „Tu” la Intrarea nord.
3. Deschide `/dev/ping` într-o filă și `/pass` (sau `/`) în altă filă: trimite ping de la Andrei (verifică banner, tresărirea `main` și „Arată pe hartă” → `/map?friend=andrei` + centrare), de la Maria (fără buton „Arată pe hartă”), și verifică pe `/map` că nu apare dublat.

REVIEW: OK, cu un fix mic făcut la review. Lint 0, tsc 0, /map, /map?friend=andrei, /missions, /hunts, /pass, /shop, /, /dev/ping 200. `you-position` are snapshot cu cache și server `null`; poziția se aplică în timpul randării, `appliedStored` se marchează înainte de salvare (fără buclă), resetul îl readuce pe „Tu” la intrare; `?friend=` se aplică o singură dată. Fix (Claude, GlobalPing): banner-ul rămas deschis la plecarea spre /map se golește, altfel reapărea și tresărea din nou la întoarcere. De confirmat cu două file: ping pe /pass, „Arată pe hartă”, fără ping dublat pe /map.
