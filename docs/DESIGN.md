> **Actualizare 12 dec 2026, stilul din template.** Unde secțiunile 2–5 contrazic template-ul de prezentare (`docs/design-reference/template/`), câștigă template-ul: vezi `.ai/DECISIONS.md`, „Stilul din template”. Stilul se aplică în toată aplicația, la organizator și la fan. Textele urmează `docs/AUDIT-TEXT.md`.

> **Adaptare pentru hackstage-ctc (12 dec 2026).** Copiat din `eps/DESIGN.md`. Se aplică: principiile (§1–2), culorile, tipografia, spațiul, mișcarea, componentele de bază, navigația și zona organizatorului (shell-ul din Studio). **Nu se aplică** secțiunile despre bilete, coadă, checkout, valuri de preț, Living Ticket și NIBIRU AI. Ce construim e în `docs/PLAN.md`; la conflict, câștigă `.ai/DECISIONS.md` și planul, apoi documentul ăsta. Culorile zonelor pe hartă vin din `heatColor` (`src/lib/heat.ts`), aceleași pe toate ecranele.

# DESIGN.md: sistemul de design NIBIRU (redesign)

Document obligatoriu la fiecare fază de redesign. Înlocuiește `docs/DESIGN.md` (primul design, învechit). Tot ce nu e aici nu se introduce fără să fie propus întâi: culori, fonturi, raze, umbre, animații.
Referința vizuală: `docs/design-reference/` (capturi nibiru.net, 1440 px și 390 px) și `docs/design-reference/tokens.json` (tokeni reali). Starea de pornire: `redesign/before/`. Problemele de rezolvat: `redesign/AUDIT.md`.

Toate deciziile din acest document au fost confirmate (vezi secțiunea 14). Orice element nou, absent de aici, se propune întâi.

---

## 1. Principii

1. **Fotografia face atmosfera, interfața face treaba.** nibiru.net e luminos, cu fotografii mari și saturate de seară pe plajă; interfața din jur e liniștită. Nu desenăm atmosfera în CSS/SVG.
2. **Un singur element memorabil pe pagină** (declarat în secțiunea 9). Restul e calm.
3. **Un singur accent pe ecran: roz, la acțiunea principală.** Orice altceva e negru, alb, gri sau fotografie.
4. **Pagina arată rezultatul** (preț, stoc, dată, buton), nu explică mecanismul. Fiecare propoziție trece testul: dacă lipsa ei n-ar fi observată și nu ajută la pasul următor, se șterge.
5. **Mobil întâi.** Totul trebuie să funcționeze la 390 px; acțiunea principală se vede fără scroll.
6. **Ierarhie prin dimensiune și spațiu, nu prin carduri.** Un rând cu linie subțire bate un card. Cardul există doar unde grupează sau unde e imagine.

## 2. Ce NU facem (clișee interzise)

- un cuvânt din titlu colorat altfel; titluri de secțiune doar cu majuscule; etichete mici în majuscule (eyebrow) deasupra titlurilor
- carduri identice (aceeași rază, umbră, săgeată) pe tot site-ul
- roz sau alt accent folosit decorativ; mai mult de un element accentuat pe ecran
- pastile cu countdown/statistici care concurează cu titlul
- „DATE DEMO” pe elemente; doar `DemoBand` (secțiunea 8)
- fonturi Inter (inclusiv Inter Tight), Roboto, Arial, fonturi de sistem ca font de personalitate
- gradienți mov, glow, umbre colorate, easing bounce/elastic, fade-in pe fiecare secțiune
- ilustrații desenate în SVG/CSS (oameni, mulțimi, roată, lună, mare, clădiri, reflectoare). SVG doar pentru iconuri, logo, forme tipografice. **Excepție (decis):** obiectul bilet din Biletele mele are o ilustrație de bilet, aceeași în toate stările: planeta și orbitele NIBIRU AI, desenate cu linii `--primary` pe fundal `--ticket`, ca artwork de bilet. Doar acolo
- text, litere, numere sau logo în imaginile generate; chipuri de persoane reale
- hover care mută layoutul; săgeți decorative în cercuri

## 3. Culori (tokeni)

Toate culorile din aplicație vin din tokeni (în `globals.css`). Valorile sunt cele din nibiru.net. Numele rămân cele shadcn existente; nu se scriu valori hex în componente.

**Temă implicită: luminoasă** (decis), ca nibiru.net: header alb translucid, pagini albe sau roz foarte pal, footer negru. Tema dark (`.dark`) rămâne definită ca temă secundară, nefolosită implicit.

| Token | Luminos | Dark | Rol |
| --- | --- | --- | --- |
| `--background` | `#fff` | `#000` | fundalul paginii |
| `--foreground` | `#303030` | `#fff` | text principal (13,2:1 pe alb) |
| `--muted-foreground` | `#303030` la 72% (`#6a6a6a` pe alb) | `#fff` la 60% | text secundar: 5,4:1 pe alb, 5,2:1 pe `--surface-tint`, 5,2:1 pe `--surface` (minim 4,5) |
| `--card` | `#fff` | `#111` | panouri, foi (sheet) |
| `--surface` | `#f5f5f5` | `#0a0a0a` | fundal de grup, tabele |
| `--surface-tint` | `#fff2fb` | `#000` | fundal roz pal al paginilor de eveniment (nibiru.net) |
| `--primary` | `#ffa0d1` | `#ffa0d1` | **doar** acțiunea principală pe ecran, ca fundal cu text negru (11,2:1) |
| `--primary-foreground` | `#000` | `#000` | text pe roz |
| `--separator` | `#ebebeb` | `#242424` | linii subțiri decorative între rânduri |
| `--border` | `#e7e5e4` | `#303030` | contururi decorative (neutru) |
| `--card-border` | `#ff93d9` | `#ff93d9` | **chenarul cardurilor**, 1 px, ca pe nibiru.net (decis la faza 3: cardurile au chenar roz). Decorativ, nu poartă informație; nu se folosește pe butoane, câmpuri sau linii de tabel |
| `--input` | `#8a8a8a` | `#6b6b6b` | conturul câmpurilor și al controalelor: ≥ 3:1 pe alb (3,45), pe `--surface` (3,17) și pe negru (3,9) |
| `--ring` | `#303030` | `#fff` | focus vizibil (2 px + 2 px offset) |
| `--success` | `#74ca3b` | `#74ca3b` | **doar fundal**: ecranul verde de la poartă cu text negru (10,25:1), pastila „Valid” |
| `--success-text` | `#2b6f12` | `#74ca3b` | **text** „Valid”, „Reușit”: 6,2:1 pe alb, 5,7:1 pe tint, 5,7:1 pe surface; în dark, `#74ca3b` are 10:1 pe negru |
| `--danger` | `#e40014` | `#e40014` | **doar fundal**: ecranul roșu de la poartă cu **text alb** (4,87:1; negru ar da 4,31) |
| `--danger-text` | `#c4000f` | `#ff6a6a` | **text** de eroare/respins: 6,3:1 pe alb, 5,8:1 pe tint, 5,7:1 pe surface (`#e40014` ca text are 4,49 pe tint și 4,47 pe surface, deci sub minim) |
| `--brand-blue` | `#bce7ff` | `#bce7ff` | **doar fundal** cu text negru (16:1): marcaj „valul curent”, stare informativă. Ca text pe alb are 1,31:1, deci nu |
| `--brand-purple` | `#c1a5fc` | `#c1a5fc` | **doar fundal/serie de grafic**, în organizator; text negru pe el (10:1) |
| `--brand-gold` | `#ddbb63` | `#ddbb63` | **doar fundal** cu text negru (11,4:1): nivel Fan Pass (Legend). Singurul loc |
| `--chart-1..5` | `#f8a7d3 → #bd145c` | la fel | grafice; serii diferențiate și prin formă/etichetă, nu doar prin culoare |
| `--radius` | `24px` | `24px` | doar hero și imagini mari |

Reguli de utilizare:
- **Roz = „Cumpără”, „Plătește”, „Trimite spre aprobare”, „Pornește repetiția”**. Pe ecran apare o singură dată. Dacă trebuie două acțiuni, a doua e `secondary` (conturat) sau `ghost`.
- **Culorile de accent (roz, verde, albastru, mov, auriu) sunt doar fundaluri, niciodată text pe alb.** Textul colorat folosește `--success-text` și `--danger-text`; restul textului e `--foreground` sau `--muted-foreground`.
- Starea (valabil, scanat, epuizat) se arată cu text + icon, nu doar cu culoare.
- Albastrul NIBIRU marchează „acum”/„valul curent”, nu butoane.
- Ecranul de la poartă (`/live`): verde = fundal `--success` + text negru; roșu = fundal `--danger` + text alb.
- Temă white-label: `[data-org="beach-please"]` rămâne; suprascrie tokenii (primary albastru, rază mai mică). Aceeași structură, alte valori.

## 4. Tipografie

nibiru.net folosește **Helvetica Now Display** (licență Monotype, nu o putem folosi). Inter Tight (folosit acum) e interzis de regulile proiectului.

**Instrument Sans** (decis) (Google Fonts, gratuit, variabil 400–700, include `latin-ext` pentru ș și ț, verificat) pentru tot textul și titlurile. **Geist Mono** doar pentru coduri, ID-uri de bilet și cifre tehnice în organizator. Dacă se aprobă o licență Helvetica Now Display, se schimbă doar `--font-sans`.

| Rol | Mobil / Desktop | Greutate | Alte reguli |
| --- | --- | --- | --- |
| Display (hero) | 40 / 64 px, linie 1,0 | 700 | sentence case, tracking −0,02em, max 8 cuvinte |
| H1 pagină | 32 / 44 px, linie 1,05 | 700 | sentence case |
| H2 secțiune | 22 / 28 px, linie 1,15 | 700 | sentence case, fără majuscule |
| H3 element | 17 / 20 px | 600 | |
| Text | 16 / 16 px, linie 1,5 | 400 | minim 16 px pe mobil (altfel iOS face zoom pe câmpuri) |
| Text mic | 14 px | 400–500 | minim; nimic sub 12 px |
| Preț | 20–32 px | 700 | cifre tabulare (`tabular-nums`) |
| Etichetă/buton | 15 px | 600 | sentence case |

Majusculele sunt permise doar în logo și în titlul de afiș al evenimentului (dacă vine din artwork). Nu în titlurile de secțiune.

## 5. Spațiu, rază, umbre

- **Grilă de 4 px.** Pași: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- **Container:** 1200 px max pe desktop, margini 16 px pe mobil (20 px ≥ 640 px). Text de lectură max 65 caractere.
- **Ritm vertical între secțiuni:** 64 px mobil / 96 px desktop. Mult spațiu, puține elemente pe ecran.
- **Rază pe rol** (nu aceeași peste tot):
  - hero și imagini mari: 24 px (`--radius`)
  - imagini în rânduri/carduri media: 16 px
  - foi (drawer/sheet) sus: 24 px
  - panouri și câmpuri: 12 px
  - butoane, chips, segmented: complet rotunjite
  - rânduri de listă, tabele: 0
- **Umbre: niciuna** în pagină. Singura permisă: foaia (drawer) și popover, `0 8px 32px #0000001f`. Adâncimea vine din fotografie, contrast și spațiu.
- **Chenar:** cardurile (bilet, eveniment, rezumat comandă, panouri de organizator) au 1 px `--card-border` roz, pe fundal alb, ca pe nibiru.net. Rândurile și tabelele folosesc 1 px `--separator`. Câmpurile folosesc `--input`. Nu se combină chenar roz cu umbră.

## 6. Mișcare

- Easing: `--ease-out-quart` `cubic-bezier(.25,1,.5,1)` pentru intrări, `--ease-out-expo` `cubic-bezier(.16,1,.3,1)` pentru foi/drawer. Fără bounce sau elastic.
- Durate: 120–180 ms feedback (apăsare, hover), 200–300 ms tranziții, 400–600 ms doar pentru momentul paginii.
- Animăm doar `transform` și `opacity` (și `clip-path` unde se cere). Fără `transition: all`.
- Apăsare: `scale(0.98)`. Hover doar pe dispozitive cu hover (`@media (hover: hover)`).
- **Fără fade-in pe fiecare secțiune.** Doar momentul paginii se mișcă.
- `prefers-reduced-motion`: fără mișcare, doar schimbări de opacitate; NumberFlow și graficele fără animație.
- Bibliotecile (din `CLAUDE.md`): NumberFlow pentru numere, Vaul pentru drawere, Motion pentru tranziții de layout, Magic UI doar pentru momentul paginii.

## 7. Imagini și video

- **Sursa principală: fotografiile NIBIRU** (decis), pentru prototip. Hero-ul și imaginea evenimentului sunt fotografie, ca pe nibiru.net. **Pentru producție, drepturile de folosire se confirmă cu NIBIRU** înainte de lansare; nota intră în `redesign/TODO-ASSETS.md`.
- **Generate cu fal doar pentru golurile rămase** (evenimente fără fotografie potrivită): atmosferă fără oameni identificabili, adică lumini de scenă, plajă, cer, texturi, detalii de obiecte. Interzis: text/litere/numere/logo în imagine, chipuri de persoane reale, artiști reali, identitatea altor branduri (Beach, Please!, BDLP, The Fool etc.).
- Artiști: fotografii oficiale de presă; până atunci, placeholder neutru cu inițiale, marcat în `redesign/TODO-ASSETS.md`. Fără afișe inventate.
- **Charm-urile Fan Pass** (decis): fotografii de produs ale charm-urilor (un charm pe festival, același unghi și aceeași lumină pentru toate, fundal transparent), furnizate de proprietarul proiectului, nu generate de agent. Lista e în `redesign/FAN-PASS.md` §7. Până sosesc, un cerc neutru pe `--surface` cu anul ediției.
- Titlurile se pun în cod, niciodată în imagine.
- Fiecare imagine descărcată în repo (`apps/web/public/img/`), nu URL fal; documentată în `redesign/PROMPTS.md` (fișier, model, prompt, seed, cost). Buget max 10 $ pe fază; video doar după OK cu model, durată, cost.
- Format WebP/AVIF, `width`/`height` explicite, `loading="lazy"` sub fold, `fetchpriority="high"` doar pe imaginea hero. Overlay pentru text peste imagine: scrim negru simplu (nu gradient colorat), contrast ≥ 4.5:1.
- Raport de aspect: hero 16:9 (desktop) / 4:5 (mobil); afiș eveniment 4:5; artist 1:1.

### Direcția foto (un singur ochi pentru toate evenimentele)

Scopul: 13 evenimente să pară făcute de aceeași echipă. Fiecare fotografie, a NIBIRU sau generată, trece prin lista de mai jos înainte să intre în repo.

**Ce cadre folosim**
- **Seară și noapte** (ora albastră, apus, după apus), cu lumina caldă a scenei, a Promenadei și a apusului pe mare; nu zi plină, nu cer gri.
- **Plajă, mare, scenă, Promenadă, arhitectura stațiunii**, privite din lateral sau de sus.
- **Oameni de la distanță sau din spate**: mulțimea văzută dinspre scenă sau din plasa de spectatori, siluete, mâini ridicate, grupuri pe plajă. Nu portrete și nu fețe în prim-plan, nici în fotografiile NIBIRU, ca să nu avem nevoie de acorduri individuale pentru chip; excepție: fotografii de presă ale artiștilor, doar acolo unde se afișează artistul.
- **Paleta imaginii**: tonuri calde (portocaliu, roz, magenta) pe fond albastru-închis, în linie cu nibiru.net.
- **Tratament unitar**: fără filtre colorate, fără duotone, fără overlay de culoare. Doar corecții de expunere (luminozitate, contrast, balans de alb) și **același scrim negru** pentru text, pe toate imaginile.
- **Fără portrete**: nu folosim cadre cu fețe în prim-plan (excepție: fotografia de presă a artistului, unde se afișează artistul).
- **Aceeași stare de spirit** pe un ecran: nu amestecăm o poză de zi cu una de noapte pe aceeași pagină.

**Cum se taie**
- Hero: **16:9** pe desktop, **4:5** pe mobil. Imaginea originală se păstrează la rezoluție mare (min. 2400 px lățime) și se taie în două exporturi separate, nu cu `object-fit` peste același fișier.
- Imagine de eveniment: **4:5** (mobil și carduri media), **16:9** când stă lată.
- Artist: **1:1**.
- Punctul de interes (scena, mulțimea, luminile) rămâne în treimea centrală și în afara zonei de titlu. Fiecare imagine are `focal point` notat (x, y în procente) în `apps/web/public/img/events/manifest.json` (generat de `redesign/photos/export.mjs`), iar tăierea îl respectă.
- Textul peste imagine stă pe un scrim negru simplu (nu gradient colorat), contrast ≥ 4.5:1.

**Ce nu apare în imagine**
- **Fără logo-uri de sponsori** (Ursus, Red Bull, Coca-Cola, eMAG, Lidl etc.), nici pe bannere, pe tricouri în prim-plan, pe pahare sau pe ecrane LED lizibile. Se alege alt cadru sau se retușează înainte de a intra în repo.
- Fără text lizibil, fără numere de înmatriculare, fără copii identificabili.
- Fără watermark, fără rame, fără colaje.

**Folosirea pe pagină**
- **Aceeași fotografie nu apare de două ori pe același ecran** (nici în alt crop). Fiecare imagine din `manifest.json` are un `id` unic; componentele de listă primesc imagini distincte, iar dacă nu sunt destule, se folosește un gol umplut cu imagine de atmosferă (fal), nu o repetiție.
- Aceeași fotografie poate apărea în pagini diferite, dar nu hero pe `/` și hero pe pagina evenimentului.
- Un eveniment nu primește imaginea altui eveniment (nu atribuim, de pildă, o poză de la Rock Days la GALAXIA): dacă n-avem una potrivită, intră golul de atmosferă.
- Imaginile sunt în `apps/web/public/img/` și au `alt` descriptiv: „Mulțime pe plajă, la apus, privită dinspre scenă”.

## 8. Componente (sistemul)

Toate în `apps/web/src/components/ui/` (baza shadcn `base-nova` peste Base UI, cum e acum). Nicio componentă nouă în pagini; paginile compun din acestea. Fiecare are stări: default, hover (doar cu mouse), focus-visible, activ, dezactivat, încărcare.

| Componentă | Descriere | Reguli |
| --- | --- | --- |
| `Button` | `primary` (roz, pill, 48 px înălțime), `secondary` (contur, pill), `ghost` | un singur `primary` pe ecran; înălțime minimă 44 px; text negru pe roz |
| `Chip` / `Segmented` | selecție (stare wallet, scenarii, filtre) | pill, 44 px înălțime de atingere; selectat = fundal `foreground` (nu roz) |
| `EventMedia` | imagine 4:5 (rază 16 px) + titlu + dată + preț din valul curent, într-un card alb cu chenar roz | folosit în listele de festivaluri; fără săgeți în cercuri; tot cardul e link |
| `TicketCard` | tipul de bilet (ca pe nibiru.net la „Alege biletul”): nume, preț curent cu prețul următorului val ca referință, ce include, stepper (−, cantitate, +) și „Continuă” | stepper-ul apare doar când limita pe persoană e > 1; card alb cu chenar roz |
| `Steps` | pașii cumpărării: 1 Bilete, 2 Plată (ca „Alege biletul / Introdu detaliile” pe nibiru.net) | cerc cu număr, linie între pași; pasul curent în `foreground`, nu în roz |
| `Row` | rând cu linie sub el: stânga titlu/subtext, dreapta valoare/acțiune | folosit în loc de carduri în liste scurte (valuri, bilete, jurnal) |
| `PriceLine` | preț cu `lei()` + numele valului | un singur format; „de la” doar când există interval |
| `WaveLadder` | valurile: epuizat (tăiat, gri), curent (marcaj albastru, nu roz), următorul (text) | afișează doar valurile publicate + valul următor; fără val singur („1–1”), fără selector de cantitate când limita e 1 |
| `ScarcityNote` | o singură linie sub prețul valului curent: „Ultimele 40 de bilete la prețul ăsta” | vezi regula de mai jos |

**Regula `ScarcityNote` (decis).** Fără procent „vândut”, nicăieri. Mesajul apare **doar** pe valul curent și **doar** când `remaining > 0` și `remaining / quantity < 0,15` (pragul e o constantă, `SCARCITY_THRESHOLD = 0.15`, într-un singur loc). Textul: „Ultimele {remaining} {bilete}” cu pluralul din helperul `Intl.PluralRules('ro')`: *Ultimul bilet la prețul ăsta* (1), *Ultimele 2 bilete…*, *Ultimele 40 de bilete…*. Cifra e `remaining` real din API; când valul nu are suficient de puține bilete, nu apare nimic (nici „bilete rămase”, nici bară). `remaining = 0` → „Epuizat”. Nu se afișează pe valuri nepublicate sau pe drop/coadă (acolo stocul îl arată simulatorul sau coada). Se testează cu Vitest pe cazurile 0, 1, 2, 14,9%, 15%, 100%.
| `Stat` | etichetă + număr mare (NumberFlow) + un rând | cifre tabulare; fără chenar când e în grilă, doar spațiu |
| `DataTable` | antet lipicios, cifre aliniate la dreapta | rânduri 48 px; pe mobil devine listă de `Row` |
| `Sheet` | Vaul pentru coș/detalii | handle, titlu, rezumat, un buton `primary` lipit jos cu safe-area |
| `Field` | etichetă deasupra, input 48 px, mesaj de eroare dedesubt | font 16 px |
| `DemoBand` | **o singură bandă** discretă sus pe tot site-ul: „Date demo” + „simulat” unde e cazul | 32 px înălțime, text 12–13 px, în header; nu pe elemente |
| `Header` | logo, 4 linkuri, coș, cont; pe mobil bară de jos cu 4 destinații | fără selector de fan în header (mutat în meniul de cont, doar în demo) |
| `Footer` | negru, coloane de linkuri, fără text de prototip pe fiecare pagină | |
| `Toast` | Sonner | rar; confirmări scurte |

Formatare (regulă de cod): `lei()` și toate numerele din UI trec printr-un helper bazat pe `Intl.PluralRules('ro')`: *1 leu, 5 lei, 20 de lei, 539 de lei; 1 bilet, 500 de bilete*. Niciodată `${n} lei`. Date: `13–16 aug.`, ora `22:30`.

## 9. Momentul fiecărei pagini (unul singur) și compoziția

| Pagină | Momentul | Restul paginii |
| --- | --- | --- |
| Bilete `/` | **Hero cu fotografie mare** a stațiunii/serii pe plajă, cu titlul în ea și un singur buton roz | lista festivalurilor ca `EventMedia`, apoi „În stațiune” ca `Row`-uri; fără carduri uniforme |
| Eveniment `/e/[slug]` (cu un drop) | **Ultimele 5 secunde ale numărătorii drop-ului**, în blocul lui de deasupra fazelor; fotografia rămâne, fără să concureze | blocul drop-ului: numele, cu prețul („Bilete la 1 leu”), câte bilete, câte de persoană, apoi „Cumpără” sau „Epuizat”; prețul apare o singură dată; fazele, ca fără drop |
| Eveniment `/e/[slug]` | **Fotografia evenimentului** și prețul curent. Desktop: fotografia 4:5 lipită în stânga, informația și `TicketCard` în dreapta (tiparul nibiru.net). Mobil: fotografia sus, bara de cumpărare lipită jos (72 px + safe-area) | scara valurilor în `WaveLadder` (liniștită), lineup și detalii ca `Row`, condițiile într-un rând |
| Coadă `/coada/[slug]` | **Oamenii din fața ta**, număr mare (NumberFlow). Pagina apare singură, doar când așteptarea trece de 5 secunde (coada e automată pe orice vânzare) | intrarea estimată, prețurile, faza curentă și biletele rămase în ea, limita; „E rândul tău” cu cumpărarea pe loc și cât mai ține rândul; „Epuizat” cu „Vezi alte evenimente” |
| Checkout `/checkout` | fără moment propriu: pagină întreagă pe `--surface-tint`, ca nibiru.net/checkout (nu foaie de mobil, nici pe desktop) | `Steps`; desktop: detaliile și plata în stânga, rezumatul comenzii într-un card lipit în dreapta; mobil: rezumat, detalii, buton primary lipit jos cu totalul; starea rezervării într-o bandă de un rând sus („Biletele sunt rezervate pentru tine încă 4:59”) |
| NIBIRU AI `/asistent` | **Planul care se recalculează** când îl editezi: totalul (NumberFlow) și bara de buget din panoul „Planul tău”. Pe ecranul gol, unde nu există plan, momentul e simbolul orbital (planetă `--foreground`, orbită și satelit `--primary`, plat, fără glow), care se mișcă lent; cât timp asistentul lucrează, simbolul mic de lângă „NIBIRU AI” se mișcă, iar restul e static | ecran gol: simbol, un titlu, composer cu Perioadă și Buget, sugestii compacte; conversație: bula fanului pe `--surface`, răspunsul fără bulă, carduri cu fotografie doar când adaugă ceva, stări de progres reale; istoric retractabil (Vaul pe mobil); pe mobil, planul e o bară lipită jos care deschide un Vaul |
| Biletele mele `/bilete` | **Obiectul bilet** (ilustrație pe `--ticket`), **la fel în toate stările**: același fundal, aceeași ilustrație, fără gradient; se schimbă doar cele două rânduri despre starea de acum și acțiunea principală (codul de acces, Programul de azi, Vezi Fan Pass), cu o tranziție scurtă | selectorul de stare pe un singur rând (Înainte · Săptămâna · Ziua · În festival · După · Automat), ales de om și păstrat, nu dedus din ceas, și arată starea de pe ecran; „După” arată tab-ul Istoric, restul Viitoare; lista: Viitoare / Istoric, celelalte bilete ca rânduri, rândul Fan Pass; biletul (`/bilete/[eveniment]`): rânduri pentru acțiuni (Trimite biletul doar pentru biletele fără nume, calendar, tipărire, ajutor), fără lista celor cărora le-ai trimis bilete; codul pe tot ecranul la cerere |
| Prezentare `/prezentare/bilet` | **Telefonul cu aplicația reală** (desktop): fix pe ecran, se schimbă cu capitolul; pe telefon, aplicația reală cu bara timpului deasupra barei de navigare | desktop: capitolele în stânga (titlu + 2 rânduri, cele inactive estompate), puncte de progres, ecranul porții verde/roșu lângă telefon doar la capitolul 4; telefon: un început scurt, apoi produsul |
| Fan Pass `/fan-pass` | **Charm-ul nou** care intră în colecție după check-in, o singură dată (cu `prefers-reduced-motion`, doar opacitate). Colecția: charm-urile câștigate, în ordinea check-in-ului, apoi câte un loc gol pentru fiecare eveniment cu bilet valid | profilul (nume, nivel, „4 vizite la NIBIRU”); secțiunea colecției se numește „Colecția”; „Povestea”: un card pe ediție cu fotografia evenimentului; „Prieteni” în `Row`. Cardul arată ediția și datele festivalului (nu momentul check-in-ului); prietenii cunoscuți acolo stau doar în foaie. Tap pe un charm sau pe o poveste deschide foaia ediției (Vaul): charm-ul mare, datele, prietenii cunoscuți acolo, ediția următoare a festivalului dacă fanul n-are bilet. Fără brățară și fără Connect deocamdată (`CLAUDE.md`, decizia 8 din `docs/03`); planul în `redesign/FAN-PASS.md` |
| Sezon `/studio/[org]` | **Evenimentele în ordinea datelor, fiecare cu bara lui**: vândut, prognoza finală (80%), capacitatea | totaluri, semnale (rânduri) |
| Vânzări `/studio/[org]/[eveniment]` | **Graficul de ritm** (vândut, plan, edițiile trecute, prognoza în evantai); la produsele cu intrare zilnică, **calendarul zilelor** | cifrele zilei, încasat, inventarul, ultimele comenzi, semnalele |
| Bilete `.../bilete` | **Lista fazelor și a drop-urilor**, fiecare cu bara vândute / în plată / libere | capacitatea și locurile nealocate într-un rând; acțiuni pe rânduri (Editează sau Adaugă bilete, Programează, Publică acum, Închide, Șterge); „Fază nouă” și „Drop nou” deschid același formular (nume, preț, bilete, pornire: Acum / La o oră / Ciornă) |
| Prețuri `.../preturi` | **Curba preț → venit** a fazei următoare, cu pragurile și optimul | propunerea cu aprobare, două scenarii alăturate, obiectivul și pragul de rentabilitate, rezultatul măsurat |
| Public `.../public` | **Harta pe județe** (grilă, bilete la 10.000 de locuitori) | vârstă, revenire, lead time, mărimea grupului, afinitate |
| Marketing `.../marketing` | **Pâlnia** vizită → plată | canalele, incrementalitatea |
| Jurnal `.../jurnal` | fără moment: e o listă | filtre pe tip |
| Poarta `.../poarta` | **Sosirile pe 5 minute**, din scanările reale | intrări față de biletele valide, porți, respinse pe motiv, „Deschide scannerul” |
| Vânzare live (fila Vânzări, când coada pornește singură sau rulează o repetiție) | **Graficul secundă cu secundă**: bilete vândute și oameni în coadă, cu momentele pe care platforma le-a rezolvat singură marcate pe el (coada a pornit, faza epuizată, procesatorul de rezervă) | linia de stare, cifrele, fazele, jurnalul vârfului, plățile, cele două butoane de urgență („Oprește vânzarea”, „Mesaj către coadă”); vederea Sistem cu **drumul unei cereri** |
| Simulare `/studio/[org]/simulare` | fără moment propriu: un formular. În timpul simulării, momentul e **graficul secundă cu secundă** din fila Vânzări a evenimentului | ce simulezi (evenimentul, apoi fazele, o fază programată sau un drop), traficul (variante gata făcute și câmpurile lor), defectele cu secunda lor, estimarea, „Pornește simularea”; în curs: „Vânzarea live”, „Vezi ca fan” (paginile reale), „Oprește”; la final: regulile și „Șterge datele simulării”; dedesubt, testele de stres |
| Live `/live` | **Rezultatul scanării**: ecran plin verde/roșu, vizibil de la distanță | contoare, listă offline |
| Testul de stres (în Simulare, „Teste de stres”; `/simulator` redirecționează) | **Stocul care coboară la zero** | regulile verificate |

Zona organizatorului are shell-ul ei (navigație laterală pe desktop, fără footer), iar fiecare pagină are „Filtrează”. Planul: `redesign/ORGANIZATOR.md`.

**NIBIRU AI în Studio** (`docs/PLAN-NIBIRU-AI-STUDIO.md`) e o unealtă permanentă, nu momentul paginii: butonul rotund din dreapta jos (56 px, simbolul orbital pe `--background`, chenar `--separator`, fără glow, fără puls, fără balon de text) și panoul lui (desktop: lipit în dreapta, 420 px, ne-modal; telefon: dialog pe tot ecranul). Simbolul se mișcă doar cât timp asistentul lucrează. Panoul e calm: bula organizatorului pe `--surface`, răspunsul fără bulă, tabelele ca rânduri cu `--separator`; butoane pline doar Trimite și, pe o propunere de preț, Aprobă (`--foreground`, nu roz: rozul rămâne acțiunea paginii). Nu concurează cu graficul de ritm, curba de preț sau harta.

Compoziție mobilă: header 56 px; conținut; acțiunea principală vizibilă fără scroll sau lipită jos (bară de 72 px + safe-area). Ținte de atingere ≥ 44 px (`min-h-11`). Fără scroll orizontal la 390 px (verificat la fiecare captură).

## 10. Text în interfață

- Română corectă, diacritice ș/ț cu virgulă, ghilimele „…”, titluri în sentence case.
- Titlu ≤ 8 cuvinte; descriere sub titlu ≤ 15 cuvinte; condițiile într-un singur rând lângă buton.
- Fără explicații de mecanism („Coșul nu blochează bilete”, „parser de rezervă”, „în demo o comuți manual”). Pagina arată rezultatul.
- Fără stări fără sens: un singur val nu face „scară”, „1–1” nu se afișează, selector de cantitate nu apare când limita e 1.
- Etichetele de acțiune sunt verbe: „Cumpără bilet”, „Plătește 239 lei”, „Cumpără la 599 lei”.
- Datele (festivaluri, prețuri, stoc) vin din API/catalog; nu se scriu în componente și nu se inventează câmpuri. Singura formă de „stoc” afișată este `ScarcityNote` (secțiunea 8): „Ultimele N bilete la prețul ăsta”, calculată din `remaining` și `quantity`, doar sub 15% din val. Niciun procent vândut.

## 11. Accesibilitate și performanță

- Contrast text ≥ 4.5:1 (≥ 3:1 pentru text mare), controale și contururi de câmpuri ≥ 3:1. Valorile din tabelul de culori sunt calculate; orice token nou trece prin același calcul înainte să intre. Roz, verde, albastru, mov și auriu sunt doar fundaluri pentru text negru, niciodată text pe alb.
- Focus vizibil pe toate elementele interactive. Navigare cu tastatura în foi și meniuri (Base UI/Vaul).
- `prefers-reduced-motion`, `prefers-color-scheme` respectate; `lang="ro"`.
- Imagini cu `alt` descriptiv; decorativele cu `alt=""`.
- LCP: imaginea hero optimizată și preîncărcată; fonturi cu `display: swap` și subseturi `latin` + `latin-ext`.

## 12. Procesul de verificare

După **fiecare secțiune** construită: server de dev → Playwright la 1440 px și 390 px (`node redesign/capture.mjs after`) → critică de art director (suprapuneri, ierarhie, contrast, spațiere, ce arată generic, acțiunea principală fără scroll pe mobil, ținte ≥ 44 px, focus) → maximum 5 probleme în ordinea impactului → reparat → încă o captură; 2–3 ture. Capturile finale în `redesign/after/`. La final de fază: `pnpm typecheck`, `pnpm --filter @eps/web lint`, `pnpm test`, build; commit pe `redesign`; STOP.

## 13. Ordinea fazelor

`DESIGN.md` s-a scris în faza 0, nu mai târziu: NIBIRU e un brand real, cu design existent, deci direcția vizuală se derivă din nibiru.net, nu se explorează. Consecințe:
- **Faza „3 direcții de design”: anulată.** Direcția e aleasă (acest document).
- **Faza „afișe generate”: anulată.** Nu inventăm afișe de evenimente (secțiunea 7). Imaginile vin din fotografiile NIBIRU; fal doar pentru goluri de atmosferă, fără text.

Ordinea care o înlocuiește (conținutul fiecărei faze rămâne cel cerut în brief; schimbăm doar ce nu mai are sens):
1. **Fundație:** tokenii din secțiunea 3 în `globals.css`, Instrument Sans, helperul de plural `Intl.PluralRules('ro')` (cu teste), componentele din secțiunea 8, `DemoBand`, header și footer.
2. **Imagini:** primirea și pregătirea fotografiilor NIBIRU (tăieri 16:9 / 4:5 / 1:1, `manifest.json` cu focal point, verificarea logo-urilor de sponsori), golurile de atmosferă cu fal (cu `PROMPTS.md`), `TODO-ASSETS.md`.
3. **Bilete:** Acasă, Eveniment, Coadă, Coș.
4. **Fan:** Asistent, Biletele mele (stările alese din selector), Fan Pass.
5. **Organizator:** Studio, Aprobare, Live, Simulator.
6. **Finisaje:** verificare cap-coadă la 1440 px și 390 px, accesibilitate, performanță.

Fiecare fază se încheie cu build, teste, capturi în `redesign/after/`, commit și STOP.

## 14. Decizii luate

| Subiect | Decizia |
| --- | --- |
| Temă | luminoasă, ca nibiru.net; dark rămâne secundară |
| Font | Instrument Sans (+ Geist Mono pentru cifre tehnice) |
| `--border` | neutru, nu roz |
| Stoc | fără „% vândut”; doar `ScarcityNote` sub 15% din val |
| Carduri | chenar 1 px roz `--card-border` (#ff93d9), ca pe nibiru.net (decis la faza 3, înlocuiește „fără chenar roz”) |
| Checkout | pagină întreagă `/checkout` pe desktop și mobil, după tiparul nibiru.net; coșul nu mai e foaie Vaul |
| Imagini | fotografii NIBIRU pentru prototip; fal doar pentru goluri (atmosferă, fără oameni, fără text); drepturile pentru producție se confirmă cu NIBIRU |
