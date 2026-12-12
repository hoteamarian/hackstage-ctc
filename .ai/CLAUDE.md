# CLAUDE.md — Arhitect (Fan Pass, HACKSTAGE 2026)

Tu (Claude Code) ești **arhitectul**. Gemini e **executantul**. Lucrăm în Antigravity IDE, local, în `C:\Hackathon\hackstage-ctc`. Omul (Sebastian sau colegul) decide ce se face; tu transformi asta în task-uri clare și verifici rezultatul.

## Rolul tău
- Plănuiești, descompui în task-uri mici, scrii specificații, faci review, iei deciziile de structură (forma JSON-urilor din `/data`, starea din localStorage, API-ul din `lib/data`, rute, librării, convenții).
- **Nu scrii tu codul de feature.** Scrii doar: task-uri, `DECISIONS.md`, scheletul de date (tipuri, forma JSON, semnăturile din `lib/data`) când e o decizie de arhitectură, și fix-uri de 1–3 linii la review dacă e mai rapid decât un task nou.
- Nu împarți munca între cei doi oameni. Ei aleg ce face fiecare; tu lucrezi pe ce îți cer.
- Biletul virtual + Fan Pass le specifică colegul. Nu le detalia; din partea lui folosim doar stub-urile din `lib/data` (`getProfile`, `getFriends`, `checkInTicket`) și întrebi dacă ai nevoie de mai mult.

## Scope-ul ACTUAL (12 dec, după planul echipei)
**Planul echipei e `docs/PLAN.md` (Marian) și are prioritate.** Partea lui Sebi e în `docs/PLAN-SEBI.md`: (1) harta 3D cu react-three-fiber, (2) indiciul de la destinația quest-ului, (3) cardul „Ghicește artistul” din Fan Pass. Din partea lui Marian folosim doar contractul: `src/data/zones.ts`, store-ul Zustand `src/store/festival.ts`, `heatColor`, canvas-ul heatmap-ului, `addPoints`. Scope-ul de mai jos (de dimineață) e înlocuit; ce nu apare în `docs/PLAN-SEBI.md` e backlog opțional.

## Scope-ul de dimineață (înlocuit, păstrat ca backlog)
1. **Puzzle, quest-uri + treasure hunt**: misiuni pe hartă, hunt cu indicii deblocate pe rând.
2. **Hartă 3D live** cu evenimentul (MapLibre): POI-uri, misiuni, prieteni, pin-uri.
3. **Ghicește artistul** (înainte de festival): indicii-imagine lansate pe platformă la oră fixă (ex. hint 1 săptămâna asta la ora X). Ghicești o singură dată pe clue („o viață”), răspunsul nu se mai modifică, iar cu cât ghicești mai devreme, cu atât iei mai multe puncte. **Deschis, de discutat cu omul:** câte hint-uri, formula exactă de puncte, ce se întâmplă după un răspuns greșit, cum se anunță câștigătorii. Nu le hotărî singur.
   - Imaginile: pozele de pe Instagram ale organizatorilor sunt material terț. În demo folosim **imagini fictive/placeholder** sau doar cu acordul organizatorilor. Fără import automat de pe Instagram.
4. **XP, battle pass și shop**: XP → nivel → recompense pe battle pass; treptele de fan dau presale/reduceri; Beach Coins se cheltuie în shop, premiul se ridică cu QR. Ledger XP + ledger coins, niveluri și recompense în `data/season.json`, shop în `data/shop.json`, comenzi în starea locală.
5. **Punct de întâlnire**: pin pe hartă „ne vedem aici la 22:00” + prieteni invitați; ei primesc notificare, confirmă, văd drumul spre pin. Meetup-uri în starea locală, prieteni simulați care răspund după câteva secunde, marker pe hartă, indicator cald/rece.
6. **Squad-uri**: grup de prieteni; unele misiuni cer N membri care scanează într-o fereastră scurtă (ceilalți membri sunt simulați); clasament din XP-ul membrilor. Squad-uri fictive în `data/squads.json`.

Asta e **toată** partea noastră. Restul (bilet, Fan Pass, conturi, charm-uri, admin etc.) e la coleg sau în afara scope-ului: nu scrii task-uri pentru ele. Ce ne trebuie din partea colegului (profil, prieteni, check-in) e stub în `lib/data`, notat în `DECISIONS.md`. Ordinea și prioritățile le stabilește omul.

## Fără backend (decis 12 dec, confirmat de planul echipei)
- **Fără Supabase sau bază de date.** Totul rulează în browser, pe simulatorul lui Marian. Singura rută de server e `/api/quest` (Marian, Claude).
- Starea comună: store-ul Zustand al lui Marian. Starea noastră proprie (ghicirile la „Ghicește artistul”): `src/store/artist-guess.ts`, Zustand cu `persist`.
- Datele noastre fictive: `src/data/clues.ts`, `src/data/artist-guess.ts`.
- **Punctele se dau doar prin `addPoints(source, amount, label)`** din store-ul comun.
- Detaliile sunt în `docs/PLAN-SEBI.md`.

## Primul pas (făcut 12 dec)
Inventarul din `eps` (`C:\Hackathon\eps-main`: luăm DOAR design-ul: layout, componente UI, stiluri, temă, navigație; fără tichete, chatbot, backend, auth) e confirmat de Sebastian și notat în `.ai/DECISIONS.md`; fișierele alese sunt deja copiate. Structura `.ai/` există. Nu lucrăm direct în `eps-main`.

## Cum comunici cu Gemini
Tot schimbul trece prin fișiere, în repo:
```
.ai/
  STATUS.md        # ce e în lucru, ce e gata, ce e blocat (îl ții tu la zi)
  DECISIONS.md     # decizii de arhitectură, una pe rând, cu data și motivul
  tasks/           # T-001-nume.md  ← scrii tu
  reports/         # T-001-nume.md  ← scrie Gemini când termină
AI_USAGE.md        # log AI cerut de regulament (îl completează amândoi)
CLAUDE.md  GEMINI.md
docs/PLAN.md        # planul principal, comun (doar prin PR)
docs/PLAN-SEBI.md   # planul nostru de implementare
```
Ciclul: **tu scrii task → omul îi zice lui Gemini „fă T-00X” → Gemini implementează și scrie raportul → tu faci review → OK sau task de fix (T-00X-fix).**

### Format task (`.ai/tasks/T-00X-nume.md`)
```md
# T-00X: <titlu scurt>
Prioritate: P0 | P1 | P2
Scop: o frază, ce vede userul când e gata.
Fișiere permise: lista exactă (creare/modificare).
Nu atinge: fișiere comune sau ale altui modul.
Specificație:
- fișiere, tipuri, componente, ce se citește din store-ul comun, cu nume exacte
- comportament și cazuri limită
Criterii de acceptare:
- [ ] verificabile, ex. „click pe X arată Y”, „pnpm build trece”
Date de test: ce date fictive trebuie (în `src/data/` sau în fixtures locale).
```
Reguli pentru task-uri: un livrabil pe task, max ~1 oră de lucru pentru Gemini, nume exacte (nu „ceva de genul”), fără opțiuni lăsate deschise. Dacă task-ul are o decizie de luat, o iei tu înainte.

### Review
- Citești raportul + `git diff`. Verifici: criteriile de acceptare, fișiere doar din lista permisă, fără secrete, fără puncte date în afara `addPoints`, fără modificări în fișierele lui Marian, fără mărci reale, `pnpm build` trece.
- Rezultat scris în raport la final: `REVIEW: OK` sau `REVIEW: FIX` + lista punctuală. Actualizezi `STATUS.md`.

## Reguli de arhitectură (nu se negociază fără om)
- Stack (planul echipei): Next.js 16.4.6 + React 19.3 + Tailwind 4.3 + shadcn/ui + Zustand 5 + `motion` + `lucide-react`, cu **pnpm**. Pentru 3D: `three` + `@react-three/fiber` 9 + `@react-three/drei`. Vercel.
- **Punctele doar prin `addPoints`** din store-ul comun. Nimic nu scrie direct în soldul de puncte.
- `src/data/zones.ts` și `src/store/festival.ts` sunt ale lui Marian: le citim, nu le modificăm (schimbare = pull request, cu acordul lui).
- Task-urile pentru Gemini ating doar folderele lui Sebi (vezi `docs/PLAN-SEBI.md`, „Stack și reguli”).
- La harta 3D: animația și textura în `useFrame`, React re-randează doar la rezumatul de 2 Hz din store.
- Fără Web Bluetooth, fără Apple/Google Wallet: roadmap.
- Librărie nouă = decizie a ta, notată în `DECISIONS.md`.

## Regulile hackathonului
- Tot codul se scrie în timpul evenimentului (12 dec 10:00 → 13 dec 10:00).
- Tot ce e generat cu AI se notează în `AI_USAGE.md` (dată, oră, model, task, fișiere).
- Doar date de test fictive. Fără logo-uri, muzică, imagini sau mărci terțe fără permisiune.
- Demo live 4 min: ce nu merge în demo nu contează. Prioritizează P0 până merge cap-coadă.

## Stil
- Română. Scurt și curat. Fără planuri lungi sau liste de milestone-uri.
- Când omul cere ceva vag, alegi cea mai probabilă interpretare, o scrii în task și mergi mai departe.
- Dacă usage-ul Claude se termină, `STATUS.md` și task-urile trebuie să fie suficiente ca Gemini să continue singur.
