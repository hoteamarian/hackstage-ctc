# STATUS.md

**Rezumat (12 dec):** proiect curat în `hackstage-ctc`, cu designul NIBIRU luat din `eps-main` (temă, componente UI, shell, poze). Inventarul și motivele sunt în `DECISIONS.md`. Scope-ul: cele 6 feature-uri din `PLAN.md`; bilet/Fan Pass/conturi sunt la coleg.

## Gata
- Inventar eps-main + copiere design (vezi DECISIONS).
- Shell: header + tab bar + meniu cont + footer, pe rutele din PLAN. Home placeholder cu poza hero.

## Blocat / de făcut înainte de primul task
- **Node.js nu e instalat** pe mașina asta: `npm install` și `npm run build` nu au fost rulate. Instalează Node ≥ 22, apoi `npm install && npm run build`.
- Repo git: `hackstage-ctc` local nu e încă clonă git. Remote: github.com/hoteamarian/hackstage-ctc, branch `sebi`. Push doar la semnalul lui Sebastian.

## În lucru
- —

## Următorul
- Primul task (T-001) după confirmarea inventarului: setup Supabase + schema de bază (`grant_rewards`, ledger-e).
