# T-033: Stilul NIBIRU din template, partea 2: ecranele
Prioritate: P1
Scop: Acasă, Pass, Shop, Misiuni și cardurile de pe hartă folosesc elementele din template: hero-ul cu „FAN PASS” mare roz, cardul de nivel pe gradient, rânduri cu iconițe în cercuri roz, numere mari gri („01”) și panouri bej.

Depinde de: T-032 (tokeni, `PageTitle`, `IconCircle`, `text-section`, `bg-nibiru-glow`). Referința: `docs/design-reference/template/slide-*.png`.

Fișiere permise:
- `src/components/home/HomeScreen.tsx`
- `src/components/pass/LevelCard.tsx`, `PassTrack.tsx`, `PassHistory.tsx`, `PassDemoTools.tsx`, `TrophyGrid.tsx`
- `src/components/shop/ShopItemCard.tsx`, `ShopScreen.tsx`, `OrdersScreen.tsx`
- `src/components/missions/MissionList.tsx`, `MissionDetail.tsx`, `HuntPanel.tsx`, `SponsorBadge.tsx`, `RewardDialog.tsx`

Nu atinge: textele (le schimbă T-031 după aprobare; nu adăuga, nu șterge, nu reformula), logica și store-urile, `src/components/map/*`, `globals.css` (dacă îți lipsește ceva de acolo, scrie în raport). Fără librării noi.

Specificație:

1. **Acasă, hero** (slide-01): imaginea rămâne. Peste ea, în stânga jos, pe gradientul negru existent:
   - `h1` „Fan Pass” cu `text-display` (majuscule din T-032) în culoarea `text-primary`;
   - fără alte texte noi. Pe desktop, titlul se mărește cu `lg:text-[5rem]`.
2. **Cardul de nivel** (`LevelCard`, slide-06): fundalul `bg-foreground` devine `bg-nibiru-glow`, textul alb. Numărul nivelului e cel mai mare text din card (regula 34 din `docs/AUDIT-TEXT.md`): `Nivel {n}` cu cifra la `text-display`. Bara de progres: fundal `bg-white/20`, umplere `bg-primary`. Pastila cu treapta (Fan/Insider/Legend): `bg-white/15`, text alb.
3. **Acasă, „Acum”** (slide-09 și slide-16): fiecare rând are în stânga `IconCircle` (`tone="pink"`, `size="sm"`) cu iconița de azi, titlul în `font-semibold` și subtitlul gri. Rândurile rămân linkuri, cu separatorul subțire, fără card în jur.
4. **Pass track** (slide-02): fiecare treaptă e un card alb cu contur gri și rază mare. În stânga, nivelul ca număr mare gri (`text-2xl font-bold tabular-nums text-muted-foreground`, două cifre: „02”, „05”, „10”), nu în cerc. Treapta curentă: contur negru de 2 px în loc de `ring-primary`. Treptele blocate rămân la `opacity-50`.
5. **Istoric și Demo**: rândurile rămân simple, cu separator. Cardul „Demo” trece pe `bg-sand` fără contur (panoul bej din slide-16).
6. **Trofee**: neschimbate, doar titlul de secțiune din T-032.
7. **Shop** (slide-19): `ShopItemCard` are sus un `IconCircle` (`pink`, `md`) cu iconița categoriei (`lucide-react`): Băuturi `CupSoda`, Reduceri `TicketPercent`, Merch `Shirt`, Experiențe `Sparkles`, apoi numele în `text-h3`, descrierea gri, prețul bold jos. Produsele blocate primesc `IconCircle tone="dark"` cu `Lock`.
8. **Comenzile mele**: rândurile rămân; secțiunile folosesc `text-section` (din T-032).
9. **Misiuni** (cardul de pe hartă):
   - antetul fiecărui sponsor: `SponsorBadge` la `md` ca cerc plin (ca `IconCircle`), numele sponsorului în `text-h3`;
   - titlul listei („Misiuni pe hartă”) devine `text-section`;
   - recompensa din dreapta rândului: pastilă `bg-primary text-black` doar pentru misiunea selectată sau disponibilă, altfel text gri;
   - `MissionDetail` și `HuntPanel`: butonul principal rămâne roz, cele secundare pastile cu contur negru (vin din `Button` după T-032). Pașii hunt-ului, dacă sunt numerotați, folosesc numerele mari gri de la punctul 4.
   - `RewardDialog`: suma de Beach, Coins! e cel mai mare text din dialog; deasupra, `IconCircle` (`dark`, `lg`) cu `Coins`.
10. Spațiere: între secțiuni `gap-10` pe telefon și `lg:gap-12` pe desktop. Cardurile nu au umbre.

Criterii de acceptare:
- [ ] Acasă: „FAN PASS” mare și roz peste poză; cardul de nivel pe gradient violet-roz, cu cifra nivelului cel mai mare text din card.
- [ ] Rândurile „Acum” au iconițe în cercuri roz.
- [ ] Pass track: numere mari gri („02”…„10”), treapta curentă cu contur negru.
- [ ] Shop: fiecare produs are iconița categoriei într-un cerc roz; produsele blocate, cerc negru cu lacăt.
- [ ] Misiuni: antetele sponsorilor cu cercul sponsorului și numele mai mare; lista încape în card pe 390 px, ca înainte (T-023).
- [ ] Niciun text schimbat (`git diff` pe stringuri arată doar clase și markup).
- [ ] 390 px și 1440 px: nimic tăiat, niciun scroll orizontal.
- [ ] `npm run lint` și `npx tsc --noEmit` trec fără erori.

Date de test: Pass → Demo, ca să ai nivel, trofee și comenzi; o misiune începută în /missions.
