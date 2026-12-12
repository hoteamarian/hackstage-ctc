# T-033: Stilul NIBIRU din template, partea 2: ecranele

STATUS: GATA

## Fișiere
- `src/components/home/HomeScreen.tsx` (modificat)
- `src/components/pass/LevelCard.tsx` (modificat)
- `src/components/pass/PassTrack.tsx` (modificat)
- `src/components/pass/PassDemoTools.tsx` (modificat)
- `src/components/shop/ShopItemCard.tsx` (modificat)
- `src/components/shop/ShopScreen.tsx` (modificat)
- `src/components/shop/OrdersScreen.tsx` (modificat)
- `src/components/missions/SponsorBadge.tsx` (modificat)
- `src/components/missions/MissionList.tsx` (modificat)
- `src/components/missions/HuntPanel.tsx` (modificat)
- `src/components/missions/RewardDialog.tsx` (modificat)
- `.ai/reports/T-033-nibiru-style-screens.md` (creat)

## Ce am făcut
- Inspectat din nou imaginile de referință din `docs/design-reference/template/slide-*.png`; nu s-a modificat niciun text, nicio logică, `globals.css`, `src/components/map/*` sau store-urile.
- **Acasă** ([HomeScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/home/HomeScreen.tsx)): `h1` „Fan Pass” cu `text-display text-primary lg:text-[5rem]` peste hero; rândurile „Acum” primesc `<IconCircle tone="pink" size="sm" />`; spațiere `mt-10 lg:mt-12` spre secțiune.
- **Pass** ([LevelCard.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/LevelCard.tsx), [PassTrack.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassTrack.tsx), [PassDemoTools.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/pass/PassDemoTools.tsx)):
  - `LevelCard` pe `bg-nibiru-glow text-white`, cifra nivelului cu `text-display`, bară `bg-white/20` / `bg-primary`, treapta `bg-white/15`, pastilă `bg-black/35` sub monede pentru contrast peste colțul dreapta-sus roz;
  - `PassTrack`: carduri albe cu `border-card-border` (`border-2 border-foreground` pe treapta curentă, `opacity-50` pe blocate), numere mari gri pe două cifre (`text-2xl font-bold tabular-nums text-muted-foreground`, ex. `02`…`10`), fără cerc și fără umbre;
  - `PassDemoTools`: panou bej `border-0 bg-sand p-4`.
- **Shop și Comenzi** ([ShopItemCard.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/ShopItemCard.tsx), [ShopScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/ShopScreen.tsx), [OrdersScreen.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/shop/OrdersScreen.tsx)):
  - `ShopItemCard` cu `<IconCircle tone="pink" size="md" />` pentru iconița categoriei (`CupSoda`, `TicketPercent`, `Shirt`, `Sparkles`) și `tone="dark"` cu `Lock` pentru produsele blocate, titlu `text-h3`, descriere gri și preț bold jos;
  - spațiere `gap-10 lg:gap-12` între secțiuni pe `ShopScreen` și `OrdersScreen`, fără umbre pe carduri.
- **Misiuni și Dialog** ([SponsorBadge.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/SponsorBadge.tsx), [MissionList.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/MissionList.tsx), [HuntPanel.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/HuntPanel.tsx), [RewardDialog.tsx](file:///c:/Hackathon/hackstage-ctc/src/components/missions/RewardDialog.tsx)):
  - `SponsorBadge` transformat în cerc plin (`rounded-full`, `md: size-10`, `lg: size-12`); în `MissionList`, antetele sponsorilor au numele în `text-h3`, titlul „Misiuni pe hartă” are `text-section`, iar recompensele disponibile au pastila `bg-primary text-black` (blocate/făcute rămân gri);
  - pașii din `HuntPanel` folosesc numerele mari gri pe două cifre (`01`–`04`) și `border-2 border-foreground` pe pasul curent;
  - `RewardDialog`: `<IconCircle icon={Coins} tone="dark" size="lg" />` deasupra și suma `+{num(reward.coins)} Beach, Coins!` cu `text-3xl font-bold sm:text-4xl` (cel mai mare text din dialog, păstrând scrierea exactă „Beach, Coins!”).

## Criterii de acceptare
- [ ] Acasă: „FAN PASS” mare și roz peste poză; cardul de nivel pe gradient violet-roz, cu cifra nivelului cel mai mare text din card (neverificat vizual în browser — serverul MCP `chrome_devtools` nu este conectat în această sesiune).
- [ ] Rândurile „Acum” au iconițe în cercuri roz (neverificat vizual în browser).
- [ ] Pass track: numere mari gri („02”…„10”), treapta curentă cu contur negru (neverificat vizual în browser).
- [ ] Shop: fiecare produs are iconița categoriei într-un cerc roz; produsele blocate, cerc negru cu lacăt (neverificat vizual în browser).
- [ ] Misiuni: antetele sponsorilor cu cercul sponsorului și numele mai mare; lista încape în card pe 390 px, ca înainte (neverificat vizual pe 390 px; containerul rămâne `max-h-[38dvh] overflow-y-auto overscroll-contain`).
- [x] Niciun text schimbat (`git diff` atinge doar clase și markup JSX).
- [ ] 390 px și 1440 px: nimic tăiat, niciun scroll orizontal (neverificat vizual în Chrome; toți containerii păstrează `min-w-0`, `truncate` sau `flex-wrap`).
- [x] `npm run lint` și `npx tsc --noEmit` trec fără erori (`EXIT=0`, HTTP `200` pe `/`, `/pass`, `/shop`, `/shop/orders`, `/missions`, `/hunts`, `/map`).

## Întrebări / probleme
- Nimic nu lipsea din `globals.css`; toți tokenii și utilitarele din T-032 au fost suficiente.
- `PassScreen.tsx` nu era în lista de „Fișiere permise” din T-033, deci spațierea lui a rămas `gap-6 lg:gap-8` (din T-028); dacă se dorește `gap-10 lg:gap-12` și pe `/pass`, se poate ajusta ulterior în `PassScreen.tsx`.
- Verificarea vizuală pe `390 px` și `1440 px` nu a putut rula automat deoarece serverul MCP `chrome_devtools` nu este conectat în această sesiune.

REVIEW: OK. Doar markup și clase, niciun text schimbat; pașii hunt-ului păstrează starea prin iconițe (bifă, lacăt), nu doar prin culoare. Lint 0, tsc 0, /, /pass, /shop, /shop/orders, /map, /missions, /hunts 200. `gap-10` pe /pass rămâne de ajustat dacă arată înghesuit (fișier în afara listei). De confirmat vizual la 390 și 1440 px.
