# STATUS.md

**Rezumat (12 dec):** urmăm planul echipei (`docs/PLAN.md`, Marian). Partea lui Sebi (`PLAN.md`): harta 3D (react-three-fiber), indiciul de la destinație, cardul „Ghicește artistul”. Pe `sebi` e deja designul NIBIRU din eps (temă, componente UI, poze), propus ca bază pentru scheletul lui Marian.

## Gata
- Design NIBIRU copiat din eps-main (vezi DECISIONS). Shell provizoriu (header, tab bar, footer, home cu poza hero). Rulează local: `npm run dev` → http://localhost:3000.
- CLAUDE.md, GEMINI.md, PLAN.md aliniate la planul echipei.

## Blocat / de lămurit cu Marian
- Scheletul (faza 0): al lui sau pornind de la designul de pe `sebi`; altfel conflict la `layout.tsx` / `page.tsx`.
- Confirmare react-three-fiber + `zones.ts` ca în contract.
- pnpm nu e instalat pe laptopul lui Sebi (`npm i -g pnpm` sau `corepack enable`).

## În lucru
- —

## Următorul
- T-002 editorul de pini (2D, harta oficială): scris, de dat lui Gemini. T-001 (data layer): făcut, dar anulat de planul echipei.
- Apoi: harta 2D pentru fan și organizator cu pinii exportați; `DestinationClue`, `ArtistGuessCard`.
