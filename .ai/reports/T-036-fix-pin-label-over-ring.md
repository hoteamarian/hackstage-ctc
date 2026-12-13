# T-036-fix: Eticheta pinului selectat nu mai e acoperită la zoom
STATUS: GATA

Fișiere:
- `src/components/map/PinMarker.tsx` (doar `span`-ul etichetei: `style={{ bottom: "calc((100% + 6px) * var(--pin-scale, 1) + 4px)" }}` și clasa `z-10`)

Ce am făcut:
1. În `src/components/map/PinMarker.tsx`, am actualizat exclusiv `span`-ul etichetei (primul copil al butonului):
   - am înlocuit `bottom: "calc(100% * var(--pin-scale, 1) + 6px)"` cu `bottom: "calc((100% + 6px) * var(--pin-scale, 1) + 4px)"` pentru a ține cont și de inelul exterior (`ring-2 ring-offset-2`) și `scale-105` scalate cu `--pin-scale`;
   - am adăugat clasa `z-10` pentru ca eticheta să fie desenată întotdeauna deasupra cercului.
2. Am verificat cu `pnpm lint`, `pnpm typecheck`, `pnpm test` și `Invoke-WebRequest` pe `/app/harta`.

Criterii de acceptare:
- [ ] Desktop 1440 px, `/app/harta`:
  - zoom maxim cu rotița, click pe „B4”: eticheta „Bar Intrare” e întreagă, deasupra inelului;
  - la fel pe alți pini (de confirmat vizual în browser; stilul `calc((100% + 6px) * var(--pin-scale, 1) + 4px)` și `z-10` sunt aplicate în `PinMarker.tsx`).
- [ ] La zoom mic (start), eticheta stă tot deasupra pinului, cu puțin spațiu (la `--pin-scale: 1`, `calc(100% + 10px)`; de confirmat vizual).
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` trec (`eslint` 0, `tsc --noEmit` 0, `vitest run` 19 fișiere / 178 teste trecute).

Cum testez:
- **Desktop (1440 px, `http://localhost:3000/app/harta`):**
  1. La zoom-ul de start, treci cu mouse-ul / dă click pe un pin și verifică poziția etichetei deasupra lui.
  2. Fă zoom maxim cu rotița și dă click pe „B4” și pe alți pini: verifică faptul că eticheta („Bar Intrare” etc.) este complet vizibilă, deasupra inelului de selecție.
- **Telefon (390 px, `http://192.168.88.126:3000/app/harta`):**
  1. Fă pinch-zoom până la maxim, selectează un pin și verifică faptul că eticheta stă curat deasupra inelului.

Întrebări / probleme:
- Nu am browser automat în această sesiune; verificarea vizuală pe desktop (1440 px) și telefon (390 px) trebuie făcută manual de Sebi.

REVIEW: OK. Fix mic la review (cerut de Sebi, eticheta era prea sus): `bottom` devine `calc((100% + 5px) * var(--pin-scale, 1) + 2px)`, ~2 px deasupra inelului la orice zoom. lint, typecheck, test (178/178) trec; /app/harta răspunde 200. De confirmat de Sebi pe telefon și desktop.
