# T-016-fix: Ping-urile vechi nu mai apar la reîncărcarea paginii

STATUS: GATA

## Fișiere
- `src/components/ping/use-ping-inbox.ts`
- `.ai/reports/T-016-fix-old-pings.md`
- `AI_USAGE.md`

## Ce am făcut
- În [use-ping-inbox.ts](file:///c:/Hackathon/hackstage-ctc/src/components/ping/use-ping-inbox.ts) am reținut `mountedAtRef` (inițializat la `Date.now()` într-un `useEffect` fără dependențe și actualizat la schimbarea lui `me`), iar în filtrarea ping-urilor noi ignorăm orice ping cu `p.at < mountedAtRef.current` pe lângă verificarea de `seenIdsRef`.

## Criterii de acceptare
- [x] `npm run build` și `npm run lint` trec.
- [ ] Dă un ping pe `/map`, așteaptă ping-ul înapoi, apoi reîncarcă pagina: nu apare niciun banner.
- [ ] Ping-urile noi apar ca înainte, pe `/map` și pe `/dev/ping`.
- [x] Fișiere atinse doar din lista permisă.

## Cum testez
1. Deschide `/map` (`http://localhost:3000/map`), trimite un ping către Andrei și așteaptă ping-ul înapoi (~3 s).
2. Reîncarcă pagina (`/map` și `/dev/ping`): ping-urile vechi din `localStorage` nu declanșează bannerul sau tresărirea.
3. Trimite un ping nou pe `/map` sau din `/dev/ping` și verifică apariția normală a bannerului.

## Întrebări / probleme
- Criteriile interactive în browser necesită verificare manuală.

REVIEW: OK (Claude, 12 dec). Lint și `tsc` trec. `mountedAt` setat la montare și la schimbarea lui `me`; ping-urile cu `at < mountedAt` sunt ignorate, deci cele vechi nu mai apar după hidratare.
