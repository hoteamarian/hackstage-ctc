# T-016-fix: Ping-urile vechi nu mai apar la reîncărcarea paginii
Prioritate: P0
Scop: la deschiderea sau reîncărcarea lui `/map` sau `/dev/ping`, ping-urile vechi din `localStorage` nu mai declanșează bannerul și tresărirea; apar doar cele trimise după deschiderea paginii.

Cauza (găsită la review): `usePings` folosește `useSyncExternalStore`, care la hidratare întoarce întâi snapshot-ul de server (lista goală). Efectul din `usePingInbox` rulează prima dată cu lista goală și marchează „văzute” zero ping-uri; la randarea următoare, cu lista reală, toate ping-urile vechi către `me` par noi.

Fișiere permise: `src/components/ping/use-ping-inbox.ts`, `AI_USAGE.md`, `.ai/reports/T-016-fix-old-pings.md`.

## Specificație
- `usePingInbox` reține `mountedAt = Date.now()` la montare (`useRef`, setat într-un efect fără dependențe) și ignoră orice ping cu `p.at < mountedAt`, pe lângă verificarea de id-uri.
- La schimbarea lui `me` (pe `/dev/ping`), `mountedAt` se actualizează și el la `Date.now()`.

## Criterii de acceptare
- [ ] `npm run build` și `npm run lint` trec.
- [ ] Dă un ping pe `/map`, așteaptă ping-ul înapoi, apoi reîncarcă pagina: nu apare niciun banner.
- [ ] Ping-urile noi apar ca înainte, pe `/map` și pe `/dev/ping`.
- [ ] Fișiere atinse doar din lista permisă.
