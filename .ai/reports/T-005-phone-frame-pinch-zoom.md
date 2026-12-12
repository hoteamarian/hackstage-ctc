# T-005: Ecran de iPhone 13 + pinch zoom pe hartă + acces de pe telefon
STATUS: GATA
Fișiere:
- `next.config.ts` (`allowedDevOrigins`)
- `src/components/map/fit-view.ts` (`clampTransform` exportat)
- `src/components/map/use-map-gestures.ts` (creat)
- `src/components/dev/PhoneFrame.tsx` (creat)
- `src/components/map/RouteMap.tsx` (modificat)
- `src/app/dev/route/page.tsx` (modificat)
- `AI_USAGE.md`
- `.ai/reports/T-005-phone-frame-pinch-zoom.md`

Ce am făcut:
- Am adăugat `allowedDevOrigins: ["192.168.88.126"]` în `next.config.ts` și am repornit `npm run dev` (ascultă pe `http://192.168.88.126:3000`, `GET /dev/route 200`).
- Am exportat `clampTransform` (scară `[sMin, 8]`, `left`/`top` limitate fără margini goale) în `fit-view.ts` și am implementat `use-map-gestures.ts` (pan cu 1 pointer, pinch cu 2 pointeri în jurul mijlocului, zoom din rotiță/trackpad cu `exp(-deltaY * 0.01)`, prevenire `gesturestart`/`gesturechange` iOS, tap `< 6 px` & `< 300 ms`, throttling la `requestAnimationFrame`).
- Am creat `PhoneFrame.tsx` (fără cadru sub 768 px, cadru iPhone 13 390 × 844 cu notch 160 × 32, ora `9:41` și indicator home jos de la 768 px).
- Am actualizat `RouteMap.tsx` (`useMapGestures`, `touch-none`, `cursor-grab`/`cursor-grabbing`, tranziție CSS oprită în timpul gestului, buton „Centrează”, `onPointerDown` cu `stopPropagation` pe butoane, `onTap` convertit în coordonate hartă) și `/dev/route` (layout 2 coloane pe desktop ≥ 1024 px, comenzi sub hartă și `text-h2` sub 768 px, `viewportAspect={3 / 4}`).
- Am rulat `npm run lint` și `npm run build` (trec fără erori).

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [ ] Pe desktop (≥ 1024 px), harta apare într-un cadru de iPhone 13 de 390 × 844, cu notch, ora și indicatorul home. (implementat în `PhoneFrame.tsx`, neverificat vizual în browser)
- [ ] Pinch pe trackpad (sau Ctrl + rotiță) mărește/micșorează harta centrat pe cursor; rotița simplă face la fel; tragerea cu mouse-ul mută harta; harta nu lasă niciodată margini goale. (implementat în `use-map-gestures.ts` + `clampTransform`, neverificat interactiv în browser)
- [ ] „Centrează” revine la vederea drumului; „Toată harta” / „Drumul” merg ca înainte. (implementat în `RouteMap.tsx`, neverificat interactiv în browser)
- [ ] Click scurt pe hartă (fără tragere) mută „Tu ești aici”; după o tragere nu se mută. (implementat cu prag `< 6 px` și `< 300 ms`, neverificat interactiv în browser)
- [ ] Simularea („Pornește”) merge și în timp ce harta e mărită de utilizator. (implementat: `useMapGestures` resetează doar când se schimbă `baseView`, nu la `from`, neverificat în browser)
- [ ] De pe iPhone 13, `http://192.168.88.126:3000/dev/route` se deschide și e interactivă (butoanele merg); pinch cu două degete mărește doar harta, nu toată pagina; un deget mută harta. (`allowedDevOrigins` adăugat și `npm run dev` repornit pe `192.168.88.126:3000`, neverificat pe telefon fizic)
- [x] Fișiere atinse doar din lista permisă; fără hex în componente (în afară de umbra cadrului). (`git status` și căutare `#...` verificate)

Cum testez:
1. Pe desktop (`≥ 1024 px`), deschide `http://localhost:3000/dev/route` → verifică layout-ul pe 2 coloane, cadrul iPhone 13 (390 × 844, ora `9:41`, notch, indicator home jos) și comenzile în stânga.
2. Pe hartă: fă pinch pe trackpad / `Ctrl` + rotiță / rotiță simplă → verifică zoom centrat pe cursor fără margini goale; trage cu mouse-ul → pan fără tranziție lentă; verifică apariția butonului „Centrează” și revenirea la click.
3. Dă un click scurt pe hartă → „Tu ești aici” se mută; trage harta și eliberează → punctul NU se mută.
4. Mărește harta și apasă „Pornește” → punctul merge spre destinație păstrând zoom-ul curent.
5. Redimensionează sub 768 px (sau deschide de pe iPhone 13 `http://192.168.88.126:3000/dev/route`): fără cadru, titlu `text-h2`, comenzi sub hartă; pinch cu două degete mărește doar harta, un deget face pan, butoanele merg.

Întrebări / probleme:
- Niciuna. Serverul `npm run dev` rulează în fundal pe portul 3000 cu `allowedDevOrigins: ["192.168.88.126"]`.

REVIEW: OK pe cod (Claude, 12 dec). Vederea utilizatorului se resetează doar la schimbarea vederii calculate (comparată pe valori), locațiile sunt stabile, allowedDevOrigins corect. De confirmat de Sebi: cadrul pe desktop și pinch/pan pe iPhone la http://192.168.88.126:3000/dev/route.
