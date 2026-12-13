# T-039-fix: Catalogul nou nu mai strică scenariul lui Marian
Prioritate: P0
Scop: cele 15 rânduri din T-039 rămân, iar toate testele lui Marian trec din nou. Quest-ul de la Central Stage rămâne primul, la 23:00; activările noi (Promenada, Parcul, Muzeul, Nova Bank, Lunar Mobile, The Fool) pornesc după el, de la 23:30.

Fișiere permise:
- `src/data/quests.ts`, doar câmpurile `kind` și `when` din rândurile de mai jos.

Nu atinge: testele, `src/quests/*`, `src/sim/*`, `src/store/*`, `src/data/zones.ts`, textele rândurilor.

## De ce (din raportul T-039)
1. `the-fool` e zonă `experience`, deci rândul `the-fool-set` nu poate fi `kind: "stage"` (`test/catalog.test.ts`).
2. Activările cu `when: "always"` pornesc prima intervenție la 22:42, înainte de finalul setului de la Arena (23:00). Ocupă locurile de intervenții și oamenii (un mesaj la 30 de minute de persoană), deci Central Stage nu mai crește cu 10 puncte (`test/results.test.ts`, `test/interventions.test.ts`).

## Specificație
- `the-fool-set`: `kind: "activation"`, `when` rămâne `"during-set"`.
- `promenada-tur`, `parc-fara-coada`, `muzeu-liber`, `nova-topup`, `lunar-incarcare`: `when: { from: 1410, to: 1680 }`, adică de la 23:30 la 04:00 (minutele festivalului).
- `arena-set` și cele 7 oferte rămân cum sunt: ofertele nu pornesc intervenții singure, iar Arena e plină în timpul seturilor.

## Dacă testele tot pică
1. Încearcă `from: 1420` (23:40) pentru cele 5 activări și rulează din nou `pnpm test`.
2. Dacă nici așa nu trec, pune înapoi `from: 1410`, oprește-te și scrie în raport testele care pică, cu valorile, pentru ambele încercări.
- Nu schimba nimic altceva.

## Criterii de acceptare
- [ ] `pnpm test` trece complet (inclusiv `catalog`, `interventions`, `results`), fără nicio modificare de test.
- [ ] Raportul spune ce valoare a lui `from` a rămas.
- [ ] `pnpm lint` și `pnpm typecheck` trec.

Date de test: niciuna.
