# T-031: Auditul textelor din aplicația fanului (raport, fără cod)
Prioritate: P0
Scop: un tabel cu fiecare text din aplicația fanului, forma propusă și regula, aprobat de Sebi înainte de orice schimbare în cod.

Fișiere permise:
- `docs/COPY-FAN.md` (nou). **Doar atât.** Nu schimba nimic în `src/`.

Procedura: `docs/AUDIT-TEXT.md`, pașii 1–4, cu formatul de raport de acolo. Adaptări pentru proiectul nostru:
- Documentele citate acolo și care lipsesc din repo (`docs/EDITORIAL-DASHBOARD.md`, `docs/COPY-DASHBOARD.md`) se ignoră. `docs/EDITORIAL.md` există: citește-l.
- Comenzile sunt `npm run lint` și `npx tsc --noEmit` (nu `pnpm test` / `pnpm typecheck`).
- Persoana: „tu”, persoana a II-a singular, peste tot (aplicația e doar a fanului).

Zona (toate ecranele fanului):
- `src/app/` fără `src/app/dev/`: `layout.tsx`, `not-found.tsx`, `page.tsx`, `map/`, `missions/`, `hunts/`, `pass/`, `shop/`, `shop/orders/` (inclusiv `metadata.title`).
- `src/components/`: `home/`, `pass/`, `shop/`, `missions/`, `ping/`, `map/` (fără `editor/`), `site-header.tsx`, `site-footer.tsx`, `demo-band.tsx`, `nav.ts`, `page-shell.tsx`, `ui/` (doar textele vizibile sau `sr-only`, de ex. „Închide”).
- Datele cu text: `src/data/missions.ts`, `hunt.ts`, `shop.ts`, `pass.ts`, `festivals.ts`, `map-catalog.ts`.
- `src/components/chat/` doar dacă e folosit de un ecran al fanului (verifică importurile); altfel notează „nefolosit de fan” și treci peste.
- Un tabel pe ecran: Acasă, Hartă, Misiuni, Treasure hunt, Pass, Shop, Comenzile mele, Header și navigație, Dialoguri comune, Date.

Decizii deja luate, care nu se schimbă (scrie-le în raport la „Rămân cum sunt”):
- Moneda se scrie exact **„Beach, Coins!”**, cu virgulă și semnul exclamării. E un nume, nu intră sub regula 12.
- XP vine doar din biletele scanate la cele 8 festivaluri NIBIRU 2027. Misiunile și treasure hunt-ul dau doar Beach, Coins! (și uneori un voucher). Un text care sugerează altceva pică întrebarea 7.
- Numele sponsorilor (Orbit Cola, Nova Bank, Lunar Mobile, Comet Snacks, Solaris Waves) și ale festivalurilor sunt fictive și rămân.
- Titlurile se scriu în cod în sentence case (regula 10). Dacă un titlu apare cu majuscule pe ecran, asta vine din CSS (T-032), nu din text.
- Titlul filei din browser păstrează „·” („Pass · Fan Pass · NIBIRU”), ca excepția din regula 11.

Glosarul fanului: propune în raport o secțiune „Glosar propus”, în formatul din `docs/AUDIT-TEXT.md` (Concept | Termenul | Nu se folosește), cel puțin pentru: misiune (vs quest), treasure hunt, indiciu, Beach, Coins!, XP, nivel, trofeu, bilet, voucher, comandă, ridicare (vs revendicare), prieten, punct de întâlnire, drum, „Tu ești aici”, stand, sponsor, cod staff. Termenul ales îl folosești în toate propunerile.

Atenție la întrebarea 7: pentru fiecare text care spune un prag, o sumă, o distanță sau un moment, citește codul care face acțiunea (de ex. `GPS_RADIUS_M`, `STAFF_CODE`, `hintCost`, `shopPrice`, nivelurile din `pass.ts`, momentul în care `addPoints` e apelat), nu numele variabilei.

La final: secțiunile „Ce nu trecea în prima versiune”, „Găsite la implementare” (rămâne goală, se completează la aplicare) și „Rămân cum sunt”. Apoi te oprești.

Criterii de acceptare:
- [ ] `docs/COPY-FAN.md` există, cu un tabel pe ecran, în formatul din `docs/AUDIT-TEXT.md`, inclusiv `aria-label`, stările goale, textele din date și cele construite din cifre.
- [ ] Fiecare rând are „Regula” completată; niciun ✗ în tabelele finale; ⚠ doar unde e nevoie de decizia lui Sebi, cu întrebarea scrisă sub tabel.
- [ ] Glosarul propus e folosit consecvent în propuneri.
- [ ] `git status` arată doar `docs/COPY-FAN.md` (și raportul tău în `.ai/reports/`).
