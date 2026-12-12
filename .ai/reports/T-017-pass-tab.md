# T-017: Tab-ul Pass în locul lui Ghicește și Sezon

STATUS: GATA

## Fișiere
- `src/components/nav.ts` (modificat)
- `src/app/pass/page.tsx` (creat)
- `src/components/pass/PassScreen.tsx` (creat)
- `.ai/reports/T-017-pass-tab.md` (creat)

## Ce am făcut
- În [nav.ts](file:///c:/Hackathon/hackstage-ctc/src/components/nav.ts) am eliminat din `MAIN_NAV` intrarea „Ghicește” (`/guess`) și importul nefolosit `Puzzle`, și am înlocuit „Sezon” (`/season`) cu `{ href: "/pass", label: "Pass", icon: Award, match: starts("/pass") }`, în ordinea Hartă, Misiuni, Pass, Shop.
- Creat [page.tsx](file:///c:/Hackathon/hackstage-ctc/src/app/pass/page.tsx) ca server component cu `metadata.title = "Pass · Fan Pass · NIBIRU"`, care randează `<PassScreen />`.
- Creat [PassScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassScreen.tsx) (`"use client"`, prop opțional `className` pe `mx-auto w-full max-w-[480px] px-4 py-6`), titlu `<h1 className="text-h1">Fan Pass</h1>` și cele 3 carduri goale `Card` („Nivel”, „Recompense”, „Shop”) cu textele cerute, fără date/store/localStorage.

## Criterii de acceptare
- [ ] Pe desktop, header-ul arată Hartă, Misiuni, Pass, Shop; „Ghicește” și „Sezon” nu mai apar (neverificat vizual în browser).
- [ ] Pe telefon (lățime 390 px), bara de jos arată aceleași 4 tab-uri (neverificat vizual pe viewport 390 px / iPhone).
- [ ] Click pe „Pass” deschide `/pass` (status 200), iar tab-ul Pass e marcat activ (neverificat interactiv în browser).
- [ ] `/pass` arată titlul „Fan Pass” și cele 3 carduri (neverificat vizual în browser).
- [ ] `/map` merge ca înainte (neatins; neverificat interactiv după modificare).
- [x] `npm run lint` și `npx tsc --noEmit` trec (`LINT_EXIT=0`, `TSC_EXIT=0`).

## Cum testez
1. Pornește `npm run dev` (deja pornit pe `http://localhost:3000` / `http://192.168.88.126:3000`).
2. Deschide `/map` pe desktop și verifică în header ordinea tab-urilor: `Hartă`, `Misiuni`, `Pass`, `Shop`.
3. Redimensionează la `390 px` (sau deschide pe iPhone) și verifică aceleași 4 tab-uri în bara de jos.
4. Dă click pe `Pass` → navighează la `/pass`, verifică marcarea activă a tab-ului, titlul „Fan Pass” și cele 3 carduri („Nivel”, „Recompense”, „Shop”), apoi revino pe `/map`.

## Întrebări / probleme
- Criteriile vizuale/interactive în browser și pe mobil nu au fost rulate automat, fiind necesară verificarea manuală; `npm run lint` și `npx tsc --noEmit` au trecut cu cod 0.

REVIEW: OK. Lint 0, tsc 0, /pass 200 cu titlul și cele 3 carduri, /map 200, meniul are Hartă, Misiuni, Pass, Shop (fără Ghicește și Sezon). Textul „Ce iei cu punctele.” se schimbă în T-018 (moneda e Beach, Coins!).
