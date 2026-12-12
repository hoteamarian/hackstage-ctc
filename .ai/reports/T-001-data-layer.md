# T-001: Stratul de date (`lib/data`) + XP/nivel în meniul de cont
STATUS: GATA
Fișiere:
- `data/event.json`
- `data/settings.json`
- `data/season.json`
- `src/lib/data/types.ts`
- `src/lib/data/store.ts`
- `src/lib/data/clock.ts`
- `src/lib/data/season.ts`
- `src/lib/data/rewards.ts`
- `src/lib/data/profile.ts`
- `src/lib/data/index.ts`
- `src/components/site-header.tsx` (`AccountMenu`)
- `AI_USAGE.md`
- `.ai/reports/T-001-data-layer.md`

Ce am făcut:
- Am creat JSON-urile fictive `data/event.json`, `data/settings.json` și `data/season.json` (10 niveluri cu formula $100 \times (n-1)^2$, trepte Fan/Insider/Legend și 6 recompense).
- Am implementat stratul `src/lib/data/` cu tipuri (`types.ts`), store pe `localStorage` (`fanpass:v1`) bazat pe `useSyncExternalStore` și `SERVER_STATE` constant (`store.ts`), ceas de demo (`clock.ts`), calcul nivel/sezon (`season.ts`), `grantRewards` cu milestone și validare sold (`rewards.ts`, neexportată din `index.ts`), și stub-ul `checkInTicket` (`profile.ts`).
- Am actualizat `AccountMenu` din `src/components/site-header.tsx` să afișeze nivelul, pastila de tier (`bg-brand-gold text-black` pentru Legend, `bg-surface` pentru restul), XP, Beach Coins, „Check-in bilet (demo)” și „Resetează demo” cu toast Sonner.
- Am verificat izolarea `/data` și `localStorage` și am rulat `npm run lint` și `npm run build` (ambele au trecut fără erori).

Criterii de acceptare:
- [x] `npm run build` și `npm run lint` trec.
- [x] Niciun import din `/data` în afara `src/lib/data/`; `localStorage` apare doar în `src/lib/data/store.ts` (verificat cu căutare).
- [x] `grantRewards` nu e exportat din `src/lib/data/index.ts`.
- [ ] Prima deschidere (sau după „Resetează demo”): meniul arată „Nivel 1 · Fan” și „0 XP · 0 Beach Coins”. (implementat în `AccountMenu`, neverificat interactiv în browser)
- [ ] „Check-in bilet (demo)” → toast cu `+1.500 XP · Nivel 4`, meniul arată „Nivel 4 · Fan” și „1.500 XP”; item-ul devine „Bilet scanat”, dezactivat. (implementat, neverificat interactiv în browser)
- [ ] După reload, starea rămâne. „Resetează demo” readuce la zero. (implementat prin `fanpass:v1` și `resetDemo()`, neverificat interactiv în browser)
- [ ] Fără erori de hydration în consolă la reload cu stare salvată. (implementat cu `useSyncExternalStore` și `SERVER_STATE` constant, neverificat în consola browserului)

Cum testez:
1. Pornește `npm run dev` și deschide `http://localhost:3000`.
2. Apasă butonul „Cont” (iconița de profil din dreapta sus). Dacă există stare anterioară, apasă „Resetează demo”.
3. Deschide din nou meniul „Cont” → verifică „Nivel 1 · Fan” și „0 XP · 0 Beach Coins”.
4. Apasă „Check-in bilet (demo)” → verifică toast-ul `+1.500 XP · Nivel 4`, textul „Nivel 4 · Fan”, „1.500 XP · 0 Beach Coins” și că item-ul devine „Bilet scanat” (dezactivat).
5. Dă reload (`F5`) → verifică în consolă absența erorilor de hydration și în meniul „Cont” că nivelul 4 și 1.500 XP s-au păstrat.
6. Apasă „Resetează demo” → verifică toast-ul „Demo resetat” și revenirea la „Nivel 1 · Fan” / „0 XP · 0 Beach Coins”.

Întrebări / probleme:
- `npm install` inițial a generat `package-lock.json` și a întâlnit un `ENOTEMPTY` pe `node_modules\cn\dist` din cauza unei rulări paralele; `npm run lint` și `npm run build` au trecut apoi curat.
