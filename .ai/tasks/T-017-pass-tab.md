# T-017: Tab-ul Pass în locul lui Ghicește și Sezon
Prioritate: P1
Scop: în meniul de sus (și în bara de jos pe telefon) tab-urile sunt Hartă, Misiuni, Pass, Shop; „Pass” deschide pagina `/pass` cu ecranul Fan Pass (deocamdată doar scheletul).

Fișiere permise:
- `src/components/nav.ts` (modificare)
- `src/app/pass/page.tsx` (creare)
- `src/components/pass/PassScreen.tsx` (creare)

Nu atinge: `src/components/map/**`, `src/components/ping/**`, `src/components/chat/**`, `src/lib/data/**`, `data/**`, `src/components/site-header.tsx`, `src/components/site-footer.tsx`, `package.json`.

Specificație:
- `src/components/nav.ts`, în `MAIN_NAV`:
  - scoate intrarea „Ghicește” (`/guess`);
  - înlocuiește intrarea „Sezon” (`/season`) cu `{ href: "/pass", label: "Pass", icon: Award, match: starts("/pass") }`;
  - ordinea finală: Hartă, Misiuni, Pass, Shop;
  - scoate importul `Puzzle` din `lucide-react`, care nu mai e folosit (lint-ul trebuie să treacă).
- `src/app/pass/page.tsx`: componentă de server, ca `src/app/map/page.tsx`, cu `metadata.title = "Pass · Fan Pass · NIBIRU"`. Randează `<PassScreen />`.
- `src/components/pass/PassScreen.tsx`:
  - `"use client"`;
  - `export function PassScreen({ className }: { className?: string } = {})`. `className` se aplică pe containerul exterior, cu `cn(...)`: la integrarea cu ramura lui Marian, același ecran intră în `/app/pass`;
  - container: `mx-auto w-full max-w-[480px] px-4 py-6`;
  - titlu `h1`: „Fan Pass”, cu stilul titlurilor de pagină existente (uită-te în `src/app/not-found.tsx` și `src/components/ui/card.tsx` pentru clase);
  - sub titlu, 3 carduri goale (`Card` din `src/components/ui/card.tsx`), în ordine:
    - „Nivel”, cu textul „Nivelul și XP-ul tău.”;
    - „Recompense”, cu textul „Ce deblochezi pe pass.”;
    - „Shop”, cu textul „Ce iei cu punctele.”;
  - fără date, fără store, fără localStorage. Le umple task-ul următor (XP).

Criterii de acceptare:
- [ ] Pe desktop, header-ul arată Hartă, Misiuni, Pass, Shop; „Ghicește” și „Sezon” nu mai apar.
- [ ] Pe telefon (lățime 390 px), bara de jos arată aceleași 4 tab-uri.
- [ ] Click pe „Pass” deschide `/pass` (status 200), iar tab-ul Pass e marcat activ.
- [ ] `/pass` arată titlul „Fan Pass” și cele 3 carduri.
- [ ] `/map` merge ca înainte.
- [ ] `npm run lint` și `npx tsc --noEmit` trec.

Date de test: niciuna.

Raport: `.ai/reports/T-017-pass-tab.md` (ce ai schimbat, fișierele, rezultatul la lint și tsc, ce n-ai putut verifica).
