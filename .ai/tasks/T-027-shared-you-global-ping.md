# T-027: „Tu” rămâne în același loc între pagini; ping-ul apare pe orice pagină
Prioritate: P1
Scop:
- Dacă mergi până la o misiune și treci pe `/map` (sau invers), „Tu” e unde l-ai lăsat, nu din nou la intrare.
- Un ping de la un prieten apare (banner, tresărire, vibrație unde se poate) pe orice pagină, nu doar pe hartă. „Arată pe hartă” te duce pe `/map`, cu prietenul ales.

Fișiere permise:
- `src/components/map/you-position.ts` (creare)
- `src/components/map/MapScreen.tsx` (modificare)
- `src/components/missions/MissionsScreen.tsx` (modificare)
- `src/app/map/page.tsx` (modificare)
- `src/components/ping/GlobalPing.tsx` (creare)
- `src/components/providers.tsx` (modificare)
- `src/components/site-header.tsx` (modificare, doar `handleReset`)

Nu atinge: `RouteMap.tsx`, `use-chase-walk.ts`, `PingAlert.tsx`, `ping-store.ts`, `use-ping-inbox.ts`, restul fișierelor. Fără librării noi.

Specificație:

1. `src/components/map/you-position.ts` (poziția lui „Tu”, comună pentru ecranele cu hartă):
   - cheia `fanpass:you:v1` în `sessionStorage` (rămâne cât e deschisă fila, inclusiv la reîncărcare);
   - `export function useStoredYou(): MapPoint | null`, cu `useSyncExternalStore`: snapshot-ul de server e `null`. Snapshot-ul de client e obiectul parsat, ținut în cache după string-ul brut (aceeași referință cât timp string-ul nu se schimbă, altfel bucla de randare). Valoarea invalidă devine `null`;
   - `export function saveYou(p: MapPoint): void` (scrie și anunță abonații);
   - `export function resetYou(): void` (șterge cheia și anunță abonații).
2. `MapScreen.tsx` și `MissionsScreen.tsx`, la fel în ambele:
   - `const stored = useStoredYou();` plus starea `appliedStored` (`false` la început). În timpul randării: `if (!appliedStored && stored) { setAppliedStored(true); setStart(stored); }`, tiparul „ajustezi starea în timpul randării”. Fără efect, ca să nu apară nepotrivire la hidratare;
   - salvarea: un efect pe `walk.pos` care cheamă `saveYou(walk.pos)` după 300 ms (debounce: anulezi timer-ul la fiecare schimbare). La demontare salvezi ultima poziție, ținută într-un ref actualizat în efect, ca să nu se piardă când pleci de pe pagină în timp ce „Tu” merge;
   - restul logicii lui `start` rămâne cum e (tap pe hartă, schimbarea focusului etc.).
3. Ping-ul global:
   - `GlobalPing.tsx` (`"use client"`):
     - `const pathname = usePathname()`. Dacă `pathname` începe cu `/map`, întoarce `null` (pe hartă se ocupă `MapScreen`, ca acum), dar hook-urile se apelează oricum, înaintea return-ului;
     - `usePingInbox(ME_ID, setActive)`, cu stare `active: Ping | null`;
     - `shakeRef`: un `useRef<HTMLElement | null>(null)`, setat într-un efect la `document.querySelector("main")` (tresare doar conținutul paginii, nu header-ul și bara de jos);
     - randează `PingAlert` cu `ping={active}`, `shakeRef`, `onDismiss`, `onPingBack` (ca în `MapScreen`: `sendPing(ME_ID, fromId)` + toast „Ping trimis lui {nume}”) și `onShow`, doar dacă expeditorul are `sharing: true` în `FRIENDS`: `router.push(\`/map?friend=${fromId}\`)`.
   - `providers.tsx`: montează `<GlobalPing />` după `{children}`.
4. `src/app/map/page.tsx`: `export default async function MapPage({ searchParams }: { searchParams: Promise<{ friend?: string }> })`. Citește `friend` și îl dă mai departe: `<MapScreen initialFriendId={friend} />`.
5. `MapScreen.tsx`: prop nou, opțional, `initialFriendId?: string`. O singură dată, la montare, dacă există și prietenul are `sharing: true`, apelează `handleShowPingSender(initialFriendId)` (care face `selectFriend`, iar centrarea din T-024 vine din selecție). Dacă lint-ul nu permite apelul în timpul randării, fă-l într-un `useEffect` cu `[]`, cu un comentariu că rulează o singură dată.
6. `site-header.tsx`, `handleReset`: după `resetPass()`, apelează și `resetYou()`.

Criterii de acceptare:
- [ ] Pe `/missions`, alegi o misiune și apeși „Mergi până acolo”; treci pe `/map` în timp ce „Tu” merge sau după ce a ajuns: „Tu” e acolo unde a rămas.
- [ ] La fel invers, de pe `/map` pe `/missions` și pe `/hunts`.
- [ ] Reîncărcarea paginii păstrează poziția; „Resetează demo” din meniul de profil îl readuce pe „Tu” la intrarea nord.
- [ ] Fără avertismente de hidratare în consolă pe `/map` și `/missions` (cu o poziție salvată).
- [ ] Pe `/pass` (sau `/shop`, `/`), cu `/dev/ping` în altă filă: ping de la Andrei → banner-ul apare, conținutul paginii tresare, iar pe Android vibrează.
- [ ] Pe `/map`, ping-ul apare o singură dată (nu dublat de cel global).
- [ ] „Arată pe hartă” dintr-un ping primit pe `/pass` duce la `/map?friend=andrei`, cu Andrei ales și harta centrată pe el. Pentru Maria (`sharing: false`), butonul nu apare.
- [ ] „Ping înapoi” de pe `/pass` trimite ping-ul (toast „Ping trimis lui …”).
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Raport: `.ai/reports/T-027-shared-you-global-ping.md`.
