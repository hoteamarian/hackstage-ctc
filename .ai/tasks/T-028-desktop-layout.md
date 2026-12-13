# T-028: Pe desktop, paginile folosesc tot ecranul
Prioritate: P1
Scop: pe desktop, Acasă, Pass, Shop și Comenzile mele nu mai stau într-o coloană îngustă la mijloc: se întind pe lățimea header-ului (1200 px), pe două sau trei coloane. Pe telefon totul rămâne exact ca acum.

Fișiere permise:
- `src/components/page-shell.tsx` (nou)
- `src/components/home/HomeScreen.tsx`
- `src/components/pass/PassScreen.tsx`
- `src/components/pass/TrophyGrid.tsx`
- `src/components/shop/ShopScreen.tsx`
- `src/components/shop/OrdersScreen.tsx`

Nu atinge: harta (`src/components/map/*`), misiunile (`src/components/missions/*`), `site-header.tsx`, `site-footer.tsx`, `layout.tsx`, `globals.css`, store-urile, datele. Fără clase noi în CSS, doar Tailwind.

Specificație:
- Puncte de rupere: sub `md` (768 px) = telefon, nu se schimbă nimic din ce se vede azi. `md` = o coloană mai lată. `lg` (1024 px) = coloanele de mai jos.
- `src/components/page-shell.tsx`, componentă de server (fără `"use client"`):
  ```tsx
  import { cn } from "@/lib/utils";
  /** Same width as the header: 480 px on phones, 720 px on tablets, 1200 px on desktop. */
  export function PageShell({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
      <div className={cn("mx-auto w-full max-w-[480px] px-4 py-6 md:max-w-[720px] lg:max-w-[1200px] lg:px-5 lg:py-10", className)}>
        {children}
      </div>
    );
  }
  ```
  `lg:px-5` aliniază marginea stângă a conținutului cu logo-ul din header (`px-4 sm:px-5`). Cele patru ecrane înlocuiesc `div`-ul exterior cu `max-w-[480px]` cu `<PageShell>` (păstrează `className`-ul primit, unde există).
- **Acasă** (`HomeScreen`): pe `lg`, grilă `lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-8 lg:items-start`. Stânga: imaginea hero cu titlul. Dreapta: `LevelCard`-ul (link spre /pass) și secțiunea „Acum”. Pe `lg`, `LevelCard`-ul nu mai are `mt-4` (folosește `mt-4 lg:mt-0`). Pe telefon ordinea rămâne: hero, card, „Acum”.
- **Pass** (`PassScreen`): pe `lg`, grilă `lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-8 lg:items-start`.
  - Coloana stângă, `lg:sticky lg:top-24`: `LevelCard`, cardul Shop, `PassDemoTools`.
  - Coloana dreaptă: `TrophyGrid`, `PassTrack`, `PassHistory`.
  - Pe telefon ordinea rămâne cea de azi: LevelCard, Trofee, Pass track, Istoric, Shop, Demo. Folosește `contents` pe telefon și `lg:flex` / `lg:grid` pe coloane, plus `order-*` cu `lg:order-none`, ca să nu dublezi componente. Nu randa o componentă de două ori (ar dubla dialogurile și starea).
  - `h1` „Fan Pass” rămâne deasupra grilei.
- **TrophyGrid**: `grid-cols-3` devine `grid-cols-3 lg:grid-cols-4`, ca cele 8 trofee să încapă pe două rânduri.
- **Shop** (`ShopScreen`): rândul cu sold și „Comenzile mele” rămâne sus. În fiecare categorie, lista `flex flex-col gap-2.5` devine `grid gap-2.5 md:grid-cols-2 lg:grid-cols-3`. Cardurile de pe același rând au aceeași înălțime pentru că grila le întinde implicit; `ShopItemCard.tsx` nu se modifică.
- **Comenzile mele** (`OrdersScreen`): când există comenzi, containerul secțiunilor devine `flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8`. „De ridicat” stânga, „Ridicate” dreapta. Cardul gol („Încă n-ai comenzi.”) rămâne îngust: `lg:max-w-[480px]`.
- Dialogurile (Buy, QR, Level up, Ticket) nu se schimbă.

Criterii de acceptare:
- [ ] Pe 1440 px lățime: marginea stângă a conținutului de pe /, /pass, /shop, /shop/orders e aliniată cu logo-ul din header, iar conținutul se termină la aceeași margine dreaptă ca header-ul.
- [ ] /: hero în stânga, cardul de nivel și „Acum” în dreapta, fără gol mare sub coloana din dreapta.
- [ ] /pass: coloana cu nivelul rămâne vizibilă (sticky) când derulezi istoricul. Trofeele sunt 4 pe rând.
- [ ] /shop: 3 carduri pe rând, cu aceeași înălțime pe rând.
- [ ] /shop/orders cu cel puțin o comandă ridicată și una de ridicat: două coloane.
- [ ] La 390 px (iPhone): toate cele patru pagini arată la fel ca înainte de task (aceeași ordine, aceeași lățime).
- [ ] La 820 px (tabletă): o singură coloană, 720 px lățime, nimic tăiat.
- [ ] /map, /missions, /hunts neschimbate.
- [ ] `npm run lint` și `npx tsc --noEmit` trec fără erori.

Date de test: cele existente. Pentru comenzi: Pass → Demo → câteva XP/coins, cumpără 2 produse în /shop, marchează unul ridicat din QR.
