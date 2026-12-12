# AI_USAGE.md

Format: `data oră | model | task | fișiere | ce s-a generat`

- 2026-12-12 | Claude Opus 5.5 (Claude Code) | setup | package.json, next.config.ts, .gitignore, src/app/{layout,page,not-found}.tsx, src/components/{providers,site-header,site-footer,logo,demo-band}.tsx, src/lib/utils.ts, .ai/* | Setup proiect: shell (header, tab bar, footer), navigație pe rutele din PLAN.md, config, structura .ai/
- 2026-12-12 | Claude Opus 5.5 (Claude Code) | docs | CLAUDE.md, GEMINI.md, PLAN.md, .ai/DECISIONS.md, .ai/STATUS.md | Actualizare pentru varianta fără backend (JSON în /data, localStorage, strat lib/data)
- 2026-12-12 11:11 | Gemini (Gemini 4 Hydrogen) | T-001 | data/{event,settings,season}.json, src/lib/data/*, src/components/site-header.tsx, .ai/reports/T-001-data-layer.md | Strat de date localStorage (fanpass:v1), grantRewards, calcul nivel/sezon, ceas demo, stub checkInTicket și AccountMenu cu XP/tier/check-in/reset
- 2026-12-12 | Claude Opus 5.5 (Claude Code) | T-002 prep | src/data/map.ts, src/data/map-catalog.ts, src/data/map-pins.json, .ai/tasks/T-002-map-pin-editor.md, PLAN.md | Contractul hărții (imagine, decupaj), catalogul de 24 de locații, task-ul editorului de pini
- 2026-12-12 11:27 | Gemini (Gemini 4 Hydrogen) | T-002 | src/components/map/{categories.ts,MapBase.tsx,PinMarker.tsx}, src/components/map/editor/{use-editor-pins.ts,PinList.tsx,PinEditor.tsx}, src/app/dev/map-editor/page.tsx, .ai/reports/T-002-map-pin-editor.md | Editor 2D de pini pe harta oficială NIBIRU 2026 (drag & drop, click-to-place, mutare cu pointer capture, export JSON, persistență localStorage)
- 2026-12-12 | Claude Opus 5.5 (Claude Code) | review T-002 + plan v2 | .ai/*, PLAN.md, docs/PLAN.md, src/data/map.ts, src/data/map-catalog.ts | Review, aliniere la planul v2 (stație autobuz, distanțe, faze)
