# T-008-fix: Click pe un prieten de pe hartă nu mai mută „Tu”
STATUS: GATA
Fișiere:
- `src/components/map/FriendMarker.tsx`
- `AI_USAGE.md`
- `.ai/reports/T-008-fix-friend-marker-taps.md`

Ce am făcut:
- În `FriendMarker.tsx`, varianta fără `onClick` (`<span role="img">`) a primit `data-map-ui` și `cursor-default` în locul lui `pointer-events-none`, astfel încât `useMapGestures` ignoră atingerile și rotița deasupra prietenului ales.
- Varianta `<button>` rămâne cu `data-map-ui` și `cursor-pointer`.
- Am rulat `npm run lint` și `npm run build` (trec fără erori) și am repornit `npm run dev`.

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] `/dev/friends` pe PC: click pe Andrei (ales) → nu se întâmplă nimic; „Tu” rămâne pe loc, select-ul „Pornești de la” nu trece pe „Punct ales pe hartă”. (implementat cu `data-map-ui` fără `pointer-events-none`, neverificat interactiv în browser)
- [ ] Click pe Ioana / Vlad pe hartă → devin cei aleși, „Tu” nu se mută; apoi click pe ei (acum aleși) → nimic. (implementat, neverificat interactiv în browser)
- [ ] Click pe o zonă goală a hărții mută în continuare „Tu”; drag, rotiță, pinch merg ca înainte. (implementat, neverificat interactiv în browser)
- [x] Fișiere atinse doar din lista permisă. (`git status` verificat)

Cum testez:
1. Deschide `http://localhost:3000/dev/friends`.
2. Dă click pe Andrei (cercul mare de pe hartă) → nu se întâmplă nimic, iar „Tu” și select-ul „Pornești de la” rămân pe loc (`Intrare nord`).
3. Dă click pe Ioana (`IO`) sau Vlad (`VL`) pe hartă → devin cei aleși și „Tu” nu se mută; dă din nou click pe ei (acum aleși) → nu se întâmplă nimic.
4. Dă click pe o zonă goală a hărții → „Tu” se mută; drag, rotiță și pinch funcționează normal.

Întrebări / probleme:
- Niciuna.

REVIEW: OK (Claude, 12 dec). Lint și `tsc` trec; prietenul ales are `data-map-ui` și nu mai lasă click-ul să treacă pe hartă.
