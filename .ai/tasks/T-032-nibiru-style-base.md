# T-032: Stilul NIBIRU din template, partea 1: culori, titluri, componente
Prioritate: P1
Scop: aplicația arată ca template-ul de prezentare NIBIRU: titluri mari, bold, cu majuscule, pe fond roz; carduri albe cu contur gri fin; iconițe în cercuri roz; butoane-pastilă roz sau cu contur negru.

Referința vizuală: `docs/design-reference/template/slide-*.png` (din `C:\Hackathon\-template-prezentare.pptx`). Uită-te la toate înainte să începi. Decizia de stil e în `.ai/DECISIONS.md` (12 dec, „Stilul din template”) și are prioritate față de `docs/DESIGN.md` §2–§5 acolo unde se contrazic.

Fișiere permise:
- `src/app/globals.css`
- `src/components/ui/button.tsx`
- `src/components/page-title.tsx` (nou)
- `src/components/icon-circle.tsx` (nou)
- titlurile de pagină și de secțiune din: `src/components/pass/*.tsx`, `src/components/shop/*.tsx`, `src/components/home/HomeScreen.tsx`, `src/app/not-found.tsx`

Nu atinge: textele (nu adăuga, nu șterge, nu reformula: auditul T-031 se ocupă de ele), harta (`src/components/map/*`), `src/components/missions/*` (vin în T-033), store-urile, datele. Fără librării și fonturi noi: rămâne Instrument Sans.

Specificație:

1. **Tokeni** în `:root` din `globals.css` (valorile vin din tema template-ului):
   - `--primary: #ffa4d7;`
   - `--foreground: #1a1a1a;`, `--card-foreground: #1a1a1a;`, `--popover-foreground: #1a1a1a;`, `--ring: #1a1a1a;`
   - `--muted-foreground: #6b6b6b;` (5,3:1 pe alb)
   - `--card-border: #d9d9d9;` (conturul cardurilor devine gri, ca în template)
   - nou: `--sand: #f7ede2;` (panoul bej din slide-16, „După hackathon”) și în `@theme inline` `--color-sand: var(--sand);`
   - Tema `.dark` nu se schimbă.
2. **Gradientul** NIBIRU, utilitar nou (fundalul din slide-01 și slide-06):
   ```css
   @utility bg-nibiru-glow {
     background:
       radial-gradient(60% 50% at 25% 20%, #5b5bd6cc, transparent 70%),
       radial-gradient(55% 45% at 75% 15%, #e04fb0cc, transparent 70%),
       radial-gradient(40% 35% at 100% 0%, #ffa4d7, transparent 70%),
       linear-gradient(180deg, #6b3fa0 0%, #3a1f5c 55%, #1a1030 100%);
   }
   ```
   Ajustează opacitățile până seamănă cu `slide-01.png`. Text pe el: doar alb sau `#ffa4d7`, în jumătatea de jos (partea închisă).
3. **Tipografie** în `globals.css`:
   - `text-display`: `text-transform: uppercase; letter-spacing: -0.03em; line-height: 0.95;` (restul rămâne).
   - `text-h1`: `text-transform: uppercase; letter-spacing: -0.03em;` mărimi 2.25rem mobil / 3.5rem de la `48rem`.
   - utilitar nou `text-section` pentru titlurile de secțiune (ca „DUPĂ HACKATHON”, „CHECK-IN”): `font-size: 1.125rem; line-height: 1.2; font-weight: 700; text-transform: uppercase; letter-spacing: -0.01em;` și 1.375rem de la `48rem`.
   - `text-h3` rămâne sentence case: e pentru titlul unui card („Quest-uri sponsorizate”).
4. **`src/components/page-title.tsx`** (server component):
   ```tsx
   interface PageTitleProps {
     title: string;
     highlight?: string;   // partea din titlu pe fond roz; implicit tot titlul
     subtitle?: string;
     action?: React.ReactNode; // în dreapta, pe același rând (ex. un link „Vezi toate” cu săgeată)
     className?: string;
   }
   ```
   - `<h1 className="text-h1">`. Partea evidențiată e un `<mark>` cu `bg-primary text-foreground px-1.5 box-decoration-clone`. Dacă `highlight` nu e în `title`, evidențiază tot titlul.
   - `subtitle`: `<p className="mt-2 text-lg text-muted-foreground">`, doar dacă e dat.
   - Rândul: `flex items-end justify-between gap-4`; `action` aliniat jos.
5. **`src/components/icon-circle.tsx`**: `IconCircle({ icon: LucideIcon, tone = "pink" | "dark", size = "md" })`.
   - `pink`: `bg-primary text-black`; `dark`: `bg-foreground text-primary` (cercul negru cu iconiță roz din slide-12 și slide-19).
   - `sm` = `size-10` cu iconiță `size-5`; `md` = `size-12` / `size-6`; `lg` = `size-16` / `size-8`. Iconița e `aria-hidden`.
6. **Butoane** (`button.tsx`): `default` rămâne roz cu text negru. `secondary` și `outline` devin pastila cu contur negru din slide-19: `border-2 border-foreground bg-background text-foreground ui-hover:bg-muted`. Verifică butoanele rotunde de pe hartă (`size-11`) și dialogurile: să arate bine cu contur negru.
7. **Aplicare**:
   - `h1` din Pass, Shop, Comenzile mele și `not-found` devin `<PageTitle title="…" />`, cu exact textul de azi. Hero-ul de pe Acasă nu se schimbă aici (T-033).
   - Toate titlurile de secțiune (`<h2>` cu `text-h3` sau `text-h2`) din fișierele permise devin `text-section`: de ex. Trofee, Pass track, Istoric, Shop, Demo, Acum, categoriile din Shop, De ridicat, Ridicate. Titlurile din interiorul unui card sau al unui rând rămân `text-h3`.
   - Unde un `<h1>` apare și ca `aria-labelledby`, păstrează id-ul.

Criterii de acceptare:
- [ ] /pass, /shop, /shop/orders: titlul paginii e mare, cu majuscule, pe fond roz, ca „AGENDA” din slide-02; titlurile de secțiune sunt cu majuscule, mai mici.
- [ ] Cardurile au contur gri fin (`#d9d9d9`), nu roz.
- [ ] Butoanele secundare sunt pastile albe cu contur negru de 2 px; butonul principal e roz cu text negru.
- [ ] În cod, textele titlurilor sunt neschimbate și în sentence case (majusculele vin doar din CSS).
- [ ] Contrast: textul gri (`#6b6b6b`) pe alb și pe `--surface` trece de 4,5:1; nicio culoare de accent nu e folosită ca text pe alb.
- [ ] Pe telefon (390 px) titlul cel mai lung („Comenzile mele”) încape fără să iasă din ecran.
- [ ] `npm run lint` și `npx tsc --noEmit` trec fără erori.

Date de test: cele existente.
