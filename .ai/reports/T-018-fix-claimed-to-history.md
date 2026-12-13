# T-018-fix: Recompensele revendicate trec în istoric

STATUS: GATA

## Fișiere
- `src/components/pass/pass-store.ts` (modificat)
- `src/components/pass/PassTrack.tsx` (modificat)
- `src/components/pass/PassHistory.tsx` (modificat)
- `.ai/reports/T-018-fix-claimed-to-history.md` (creat)

## Ce am făcut
- În [pass-store.ts](file:///c:/Hackathon/hackstage-ctc/src/components/pass/pass-store.ts) am extins `PassEntry` cu `kind: "xp" | "coins" | "reward"` și `detail?: string`; la `claimReward` pentru `"perk"` / `"item"` se salvează în aceeași scriere cu `claimed` intrarea `{ id: "reward-{id}", kind: "reward", amount: 0, label: "Pass, nivelul {level}", detail: reward.label }`.
- În [PassTrack.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassTrack.tsx) am filtrat recompensele revendicate, am animat ieșirea rândurilor cu `AnimatePresence` + `motion.div` (`layout`, `exit={{ opacity: 0, height: 0 }}`, `0.25s`, dezactivat cu `useReducedMotion`) și am afișat mesajul „Ai revendicat tot pass-ul. Le găsești în istoric.” când lista devine goală.
- În [PassHistory.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassHistory.tsx) am randat intrările `"reward"` cu iconița `Gift` (`size-4`) și `detail` în dreapta (`max-w-[60%] text-right`, fără `truncate`).

## Criterii de acceptare
- [ ] „Revendică” la nivelul 2 → rândul dispare animat, iar în istoric apare „Pass, nivelul 2 · +50 Beach, Coins!” (neverificat interactiv în browser).
- [ ] „Revendică” la nivelul 3 → rândul dispare, iar în istoric apare „Pass, nivelul 3” cu „Acces rapid la Barul Solar” și iconița cadou (neverificat interactiv în browser).
- [ ] XP-ul și soldul nu se schimbă la revendicarea unui acces sau obiect (verificat în cod — `sumXp`/`sumCoins` filtrează strict după `kind === "xp"`/`"coins"`; neverificat interactiv în browser).
- [ ] Revendicând tot până la nivelul 10, lista arată „Ai revendicat tot pass-ul. Le găsești în istoric.” (neverificat interactiv în browser).
- [ ] Reîncărcarea păstrează rândurile revendicate ascunse și intrările din istoric; „Resetează” le aduce înapoi (neverificat interactiv în browser).
- [ ] Datele salvate înainte de fix (fără `detail`) se încarcă fără erori (verificat în cod — `detail` este opțional cu fallback `""`; neverificat pe stare preexistentă în browser).
- [x] `npm run lint` și `npx tsc --noEmit` trec (`LINT_EXIT=0`, `TSC_EXIT=0`).

## Cum testez
1. Deschide `http://localhost:3000/pass` și apasă „Revendică” la nivelul 2 → verifică animația de dispariție a rândului și intrarea `Pass, nivelul 2 · +50 Beach, Coins!` în Istoric.
2. Apasă „Revendică” la nivelul 3 → verifică dispariția rândului, neschimbarea XP-ului/soldului și apariția intrării `Pass, nivelul 3` cu `Gift` și `Acces rapid la Barul Solar`.
3. Adaugă XP până la nivelul 10, revendică toate recompensele → verifică mesajul „Ai revendicat tot pass-ul. Le găsești în istoric.”, apoi reîncarcă pagina și testează „Resetează”.

## Întrebări / probleme
- Criteriile interactive în browser necesită verificare manuală; verificările `eslint`, `tsc --noEmit` și lipsa textelor interzise au trecut.

REVIEW: OK. Lint 0, tsc 0, /pass 200. Rândurile revendicate se filtrează și ies animat (fără animație la reduced motion); accesele și obiectele intră în istoric ca „reward” cu `detail`, fără efect pe XP sau sold; datele vechi fără `detail` merg (câmp opțional). De confirmat în browser.
