# T-032: Stilul NIBIRU din template, partea 1: culori, titluri, componente

STATUS: GATA

## Fișiere
- `src/app/globals.css` (modificat)
- `src/components/ui/button.tsx` (modificat)
- `src/components/page-title.tsx` (creat)
- `src/components/icon-circle.tsx` (creat)
- `src/app/not-found.tsx` (modificat)
- `src/components/home/HomeScreen.tsx` (modificat)
- `src/components/pass/PassScreen.tsx` (modificat)
- `src/components/pass/PassDemoTools.tsx` (modificat)
- `src/components/pass/TrophyGrid.tsx` (modificat)
- `src/components/pass/PassTrack.tsx` (modificat)
- `src/components/pass/PassHistory.tsx` (modificat)
- `src/components/shop/ShopScreen.tsx` (modificat)
- `src/components/shop/OrdersScreen.tsx` (modificat)
- `.ai/reports/T-032-nibiru-style-base.md` (creat)

## Ce am făcut
- Inspectat toate cele 7 imagini din `docs/design-reference/template/slide-*.png`.
- Actualizat [globals.css](file:///c:/Hackathon/hackstage-ctc/src/app/globals.css) (`.dark` neatinsă):
  - în `:root`: `--primary: #ffa4d7`, `--foreground: #1a1a1a`, `--card-foreground: #1a1a1a`, `--popover-foreground: #1a1a1a`, `--ring: #1a1a1a`, `--muted-foreground: #6b6b6b`, `--card-border: #d9d9d9`, `--sand: #f7ede2` și `--color-sand: var(--sand)` în `@theme inline`;
  - utilitar nou `@utility bg-nibiru-glow` după gradientul din `slide-01.png` și `slide-06.png`;
  - tipografie: `text-display` (`uppercase`, `-0.03em`, `line-height: 0.95`), `text-h1` (`uppercase`, `-0.03em`, `2.25rem` / `3.5rem`), utilitar nou `text-section` (`1.125rem` / `1.375rem`, `700`, `uppercase`, `-0.01em`), cu `text-h3` păstrat în sentence case.
- Creat [page-title.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/page-title.tsx) (`PageTitle`: `<h1 className="text-h1">` cu `<mark className="bg-primary px-1.5 text-foreground box-decoration-clone">`, `subtitle` și `action` în dreapta) și [icon-circle.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/icon-circle.tsx) (`IconCircle`: `pink` / `dark`, `sm` / `md` / `lg`, iconiță `aria-hidden`).
- Actualizat [button.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/ui/button.tsx): `outline` și `secondary` folosesc `border-2 border-foreground bg-background text-foreground ui-hover:bg-muted`; `default` rămâne roz (`bg-primary text-primary-foreground`).
- Aplicat `<PageTitle>` și `text-section` (păstrând neschimbate toate textele și `id`-urile pentru `aria-labelledby`) în [not-found.tsx](file:///c:/Hackathon/hackstage-ctc/src/app/not-found.tsx), [HomeScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/home/HomeScreen.tsx), [PassScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassScreen.tsx), [PassDemoTools.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassDemoTools.tsx), [TrophyGrid.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/TrophyGrid.tsx), [PassTrack.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassTrack.tsx), [PassHistory.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassHistory.tsx), [ShopScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/ShopScreen.tsx) și [OrdersScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/OrdersScreen.tsx).

## Verificări (390 și 1440 px)
- Verificarea vizuală în Chrome la `390` și `1440` px nu a putut rula automat în această sesiune deoarece serverul MCP `chrome_devtools` nu este conectat.
- Verificat static pe CSS și dimensiuni: pe `390 px` (`2.25rem = 36px`, `px-4` lasă `358px` utili, container `min-w-0` în `PageTitle`), titlul „Comenzile mele” (`uppercase`, `-0.03em`) încape în lățimea utilă fără overflow orizontal.

## Criterii de acceptare
- [ ] `/pass`, `/shop`, `/shop/orders`: titlul paginii e mare, cu majuscule, pe fond roz; titlurile de secțiune sunt cu majuscule, mai mici (neverificat vizual în browser — serverul MCP `chrome_devtools` indisponibil).
- [ ] Cardurile au contur gri fin (`#d9d9d9`), nu roz (neverificat vizual în browser; `--card-border: #d9d9d9` în `globals.css`).
- [ ] Butoanele secundare sunt pastile albe cu contur negru de 2 px; butonul principal e roz cu text negru (neverificat vizual în browser; verificat în `button.tsx`).
- [x] În cod, textele titlurilor sunt neschimbate și în sentence case (`text-transform: uppercase` doar în `globals.css`).
- [x] Contrast: `#6b6b6b` pe `#ffffff` are `5,33:1` și pe `--surface` (`#f5f5f5`) are `4,89:1` (> 4,5:1); nicio culoare de accent nu e folosită ca text pe alb în fișierele atinse.
- [ ] Pe telefon (`390 px`) titlul „Comenzile mele” încape fără să iasă din ecran (verificat pe dimensiuni CSS; neverificat vizual în browser).
- [x] `npm run lint` și `npx tsc --noEmit` trec fără erori (`EXIT=0`; HTTP `200` pe `/`, `/pass`, `/shop`, `/shop/orders`, `/map`).

REVIEW: OK. Tokenii și utilitarele sunt cele din task; `PageTitle` și `IconCircle` corecte; textele neschimbate. `text-h1` cu majuscule atinge și titlurile din /dev (acceptat). Lint 0, tsc 0. De confirmat vizual la 390 și 1440 px.
