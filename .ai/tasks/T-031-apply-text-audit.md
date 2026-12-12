# T-031-apply: Aplică tabelul de texte aprobat
Prioritate: P0
Scop: toate textele aplicației fanului sunt cele din `docs/COPY-FAN.md`, aprobate de Sebi, cu corecturile și deciziile de mai jos.

Depinde de: T-033 (atinge aceleași fișiere; pornește după el).

Fișiere permise:
- `docs/COPY-FAN.md` (tabelul final și „Găsite la implementare”)
- fișierele din coloana „Unde” a tabelului (ecranele fanului din `src/app/` și `src/components/`, plus `src/data/missions.ts`, `hunt.ts`, `shop.ts`, `pass.ts`)
- `src/components/pass/PassDemoTools.tsx` (și pentru fix-ul de reset de mai jos)

Nu atinge: logica, pragurile, store-urile (în afară de textele din `pass-store.ts`), `/dev/*`, stilurile.

## Decizii aprobate de Sebi (12 dec)
1. **„Shop” rămâne** peste tot: tab, titlu, linkuri („Vezi shop-ul”), perk („−15% la shop”). Rândurile #16, #109, #122 → „Rămâne”.
2. **Notele de demo pleacă din pagini, codul rămâne:**
   - #79 „Simulează scanarea QR” → „Scanează codul QR”
   - #80 „Introdu codul de la staff (în demo: 4821)” → „Introdu codul de la staff”, iar sub câmp, text mic gri: „Cod pentru demo: 4821”
   - #133 „Scanează la intrare (demo poartă)” → „Scanează biletul”
   - #137 „Ridicat (demo stand)” → „Marchează ridicat”
   - #73 „Vârsta în demo” → „Vârstă”
   - #132 „Plată simulată.” se șterge.
3. **Termenii de festival rămân:** „Merch”, „snack”, „Dance-off”, „Look de festival”, „Quiz”, „Check-in GPS”. Rândurile #140, #142, #148 → „Rămâne”; se repară doar „Food corner” → „Food Corner”.
4. **#7:** propunerea din tabel se aplică: „Nu mai ai misiuni disponibile” când rămân doar misiuni 18+ blocate, altfel „Le-ai făcut pe toate”.
5. **#128:** „Vezi voucherul” rămâne, „Super” → „Închide”.
6. **Fără cuvinte în plus (cerut de Sebi):** un buton sau o etichetă nu spune ce se înțelege deja din context și nu repetă o idee („anticipat … înainte”, „Centrează pe mine”). Unde forma din tabel are un cuvânt care se poate scoate fără să se piardă sensul, scoate-l și notează rândul în „Găsite la implementare”.
7. **#107 (cardul Demo):** fraza „XP-ul vine din biletele scanate…” se șterge; „Quest de test” → „Misiune de test”; restul rămâne.

## Corecturile la propuneri (înlocuiesc forma din tabel)
- #58 → „Lângă {nearLabel}, la {num(distM)} m de tine”
- #70 → „{loc} la {num(distM)} m de tine”
- #76 → „{loc} la {num(distM)} m de tine ({minutes} min pe jos)”
- #66, #67 → „{available} disponibile și {done} făcute” (cu „Misiuni: ” în față la #66)
- #93 buton → „Cumpără un indiciu ({hintCost} Beach, Coins!)”; toast-urile din #93 rămân ca în tabel
- #24 → „Centrează”; #25 → „Centrează drumul” (deja aplicate de Claude în `RouteMap.tsx`)
- #121 `aria-label` → „Acasă”
- #126 → „Categoria Live & Festivals la HACKSTAGE 2026”
- #131 → două rânduri: „{dateRange(...)}” și „+{num(festival.xp)} XP la scanarea biletului”
- #134 → două propoziții: „Plătești {num(price)} Beach, Coins!” și „Îți rămân {num(coins - price)} Beach, Coins!”
- #146, #147 → „Bilete cu 24 h înainte de vânzarea publică”
- #86 → „Pasul {stepIndex + 1} e pe aici”
- #88 → „Găsești 4 locuri după indicii. Primești 200 Beach, Coins! și o husă de telefon Lunar Mobile.” (sumele și numărul de pași din `HUNT`, nu scrise de mână)

## Fix de cod
- `PassDemoTools.tsx`: „Resetează” cheamă și `resetYou()` din `@/components/map/you-position`, după `resetPass()`, ca resetul din header.

## Pași (din `docs/AUDIT-TEXT.md`, 5, 6 și 8)
1. Actualizează întâi `docs/COPY-FAN.md`: deciziile și corecturile de mai sus intră în coloana „Propus”, fără ⚠ rămase.
2. Aplică în cod fiecare rând diferit de „Rămâne”. Numerele vin din `num`/`count` din `src/lib/format.ts`; sumele, pragurile și numărul de pași vin din constante, nu scrise de mână.
3. Rulează `npm run lint`, `npx tsc --noEmit` și căutarea automată:
   `git grep --untracked -nE "·|în roșu|mai bine|mai rău|fără NIBIRU|puncte date" -- src`
   Singurele rezultate permise: `metadata.title`, comentarii, `/dev/*`. Restul se corectează.
4. Verifică în browser fiecare ecran la 375 și 1440 px, în stările gol, plin și acțiune încheiată. Ce prinzi intră în „Găsite la implementare” din `docs/COPY-FAN.md`.

Criterii de acceptare:
- [ ] Fiecare rând din `docs/COPY-FAN.md` corespunde codului; nicio ⚠ rămasă.
- [ ] Căutarea automată nu găsește „·” în texte vizibile (în afară de `metadata.title`).
- [ ] „Beach, Coins!” scris exact așa peste tot; niciun „Beach, Coins!.”.
- [ ] Codul staff `4821` apare doar în „Cod pentru demo: 4821” și în `STAFF_CODE`.
- [ ] „Resetează” din cardul Demo readuce și „Tu” la intrare pe /map.
- [ ] Niciun text nu iese din card sau din buton pe 375 px.
- [ ] `npm run lint` și `npx tsc --noEmit` trec fără erori.
