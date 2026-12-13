# STATUS.md

**Rezumat (12 dec):** urmăm planul echipei (`docs/PLAN.md` v2, Marian: quest-uri + coada virtuală la autobuz). Partea lui Sebi (`docs/PLAN-SEBI.md`): harta oficială și pinii, drumul până la destinație pe telefon, `DestinationClue`, `ArtistGuessCard`, harta 3D la final (faza 6).

## Gata
- Design NIBIRU din eps-main. Shell provizoriu. Rulează: `pnpm dev` → http://localhost:3000 (cu npm până la integrarea cu `marian`).
- T-002 editorul de pini (`/dev/map-editor`) + T-002-fix (etichete unice): REVIEW OK.
- Contractul hărții (`src/data/map.ts`: imagine, decupaj, scară estimată, `distanceM`, `walkMinutes`), catalog de 25 de locații: 17 zone simulate + 8 puncte (inclusiv `statie-autobuz`).

## De făcut de Sebi
- Pini puși și exportați (25). După T-003: mută BUS pe stația din parcare, verifică H (Roata) și PR (Promenada / Fashion Street).

## De lămurit cu Marian
- Id-urile din `map-catalog.ts` = id-urile din `zones.ts`; numele porților (planul lui zice „poarta B”).
- Harta lui 2D folosește `MapBase` + `map.ts` (aceeași imagine și decupaj).
- Scara hărții (700 m lățime, estimat).
- Drumul spre punctele de interes există deja pe harta 3D a site-ului NIBIRU; noi facem distanța până la prieteni. `RouteMap` rămâne generic: cardul quest-ului din faza 4 îl poate folosi și pentru ținta quest-ului, dacă Marian vrea.

## În lucru
- —

## Următorul
- T-003 harta cu parcarea (v2, imagine campus): REVIEW OK.
- T-004 drumul până la destinație (`/dev/route`): REVIEW OK pe cod, de confirmat vizual.
- T-005 cadru iPhone 13 + pinch zoom + acces de pe telefon: REVIEW OK pe cod, de confirmat pe iPhone.
- T-005-fix harta pe tot ecranul + destinația mereu în cadru: REVIEW OK, confirmat pe iPhone.
- T-006 găsește-ți prietenul (`/dev/friends`) + T-006-fix (tap-urile pe butoane/card): REVIEW OK.
- T-007 editorul de alei (`/dev/path-editor`): REVIEW OK. Graful în `src/data/map-paths.json`: 179 noduri, 204 muchii, o bucată (legătura parcare–festival n23–n24 adăugată la copiere). Arena e la 86 m de cea mai apropiată alee (opțional: o alee până la pin).
- T-008 drumul cu A* pe alei: REVIEW OK (merge pe telefon).
- T-008-fix click pe prietenul ales de pe hartă: REVIEW OK.
- T-009 „Confirmă întâlnirea” + urmărire fără dus-întors: REVIEW OK.
- T-010 pagina `/map` (ce vede fanul în demo): REVIEW OK, de confirmat pe iPhone.
- T-011 punct de întâlnire + T-011-fix + T-012 (prietenii merg spre pin, „Toată lumea e aici!”): REVIEW OK, de confirmat pe iPhone.
- T-013 harta întreagă pe ecran, pini mici, card pliabil, legendă, drum până la orice pin: REVIEW OK, de confirmat pe iPhone.
- T-014 mesaje și ping + `/dev/chat`: REVIEW OK, apoi **chat-ul pus pe raft** (Sebi): codul rămâne în `src/components/chat/`, nefolosit.
- T-015 cardul se glisează cu degetul, „Ecran complet”, harta nu mai fuge sub card: REVIEW FIX → T-015-fix: REVIEW OK.
- T-016 doar ping (vibrație unde se poate, ecranul tresare, banner „X ți-a dat ping”), `/dev/ping` cu două telefoane, chat-ul scos din UI: REVIEW FIX → T-016-fix: REVIEW OK, de confirmat pe iPhone. Sincronizare doar în același browser (decis de Sebi, momentan).
- Ghicește artistul: amânat, de discutat.
- Graful de alei actualizat de Sebi (alee până la Arena): 194 noduri, 228 muchii, o bucată, copiat în `src/data/map-paths.json`.
- Apoi: `DestinationClue`; harta 3D în faza 6.
- Harta închisă și urcată pe `sebi` (c4f2841).
- T-017 tab-ul Pass în locul lui Ghicește și Sezon, ecranul `/pass` (schelet): REVIEW OK. Fără merge cu `marian` deocamdată (decis de Sebi). Pass e tab separat; la integrare intră ca al treilea tab în `/app`, cu acordul lui Marian.
- Apoi: XP, battle pass și shop în ecranul Pass.
- T-018 Pass: nivel, XP, Beach, Coins!, recompense pe niveluri, istoric, level up: REVIEW OK, de confirmat în browser și pe iPhone. Store propriu în `src/components/pass/pass-store.ts`, cu `addPoints` de aceeași formă ca la Marian; codul vechi din `src/lib/data` nu se folosește.
- T-018-fix recompensele revendicate dispar din listă și trec în istoric (cerut de Sebi): REVIEW OK.
- T-018-fix-profile meniul de profil citea nivelul din store-ul vechi `src/lib/data`; trece pe pass-store, fără check-in separat: REVIEW OK. După el, `src/lib/data` nu mai e folosit nicăieri (de șters la integrare).
- T-019 shop-ul cu Beach, Coins! (7 articole fictive, 4 categorii), QR de ridicare cu `qrcode.react` (deja instalat), „Comenzile mele”, −15% la nivelul 10: REVIEW OK, de confirmat în browser și QR-ul pe telefon.
- T-020 XP doar din bilete scanate (8 festivaluri NIBIRU 2027, 1.200 XP fiecare), trofee mini-bilet cu posterele de pe nibiru.net (`public/img/trophies/`), quest-urile dau doar Beach, Coins!: REVIEW OK, de confirmat în browser.
- T-020-fix Pass-ul pornește gol (0 XP, nivelul 0, 0 Beach, Coins!, fără bilete); nivelul n = 100×n² XP, 1.250 XP pe festival, Legend = toate 8 trofeele: REVIEW OK.
- T-021 misiuni pe harta reală (8 misiuni, sponsori fictivi Orbit Cola, Nova Bank, Lunar Mobile + NIBIRU; validare QR, cod 4821, GPS sub 25 m, quiz; doar Beach, Coins!), pagina `/missions`: REVIEW OK, de confirmat în browser. De perfecționat: cardul nu se pliază (RouteMap cu cardBody).
- T-022 treasure hunt „Comoara planetelor” (4 pași, zonă în ceață, cald/rece, indiciu extra 20, premiu 200 Beach, Coins!), comutator în ecranul de misiuni și pagina `/hunts`: REVIEW OK, de confirmat în browser. De perfecționat: recentrarea pe zona nouă, overlay-ul peste „Tu”.
- T-023-fix pe telefon cardul misiunilor acoperea harta: cardul se pliază (`bodyCollapsible` în RouteMap), harta se încadrează deasupra: REVIEW OK, de confirmat pe iPhone.
- T-024 harta se centrează cu zoom pe prietenul, locul, punctul de întâlnire sau misiunea aleasă; la hunt, pe zona fiecărui indiciu; tab-ul Misiuni activ și pe /hunts: REVIEW OK, de confirmat pe iPhone. (Overlay-ul hunt-ului nu acoperă „Tu”: markerul e z-30, deasupra lui.)
- T-025 pagina de start ca panou (nivel, misiune, hunt, trofee, comenzi, shop, prieteni), fără link-uri moarte (Squad-uri, Clasament): REVIEW OK.
- T-026 sponsorii în centru (cerut de Sebi): 5 sponsori fictivi + NIBIRU, misiuni grupate pe sponsori, monogramă, „Vezi standul”, vouchere de la sponsori ridicate cu QR la stand, hunt-ul oferit de Lunar Mobile cu final la standul lui: REVIEW OK.
- T-027 „Tu” în același loc pe /map, /missions și /hunts (sessionStorage); ping-ul primit pe orice pagină, „Arată pe hartă” duce la /map?friend=…: REVIEW OK (fix mic în GlobalPing la review). După: scriptul de demo (docs/DEMO.md) și o trecere cap-coadă pe iPhone.
- T-028 pe desktop, Acasă, Pass, Shop și Comenzile mele pe lățimea header-ului (1200 px), pe coloane; pe telefon neschimbat: REVIEW OK.
- T-029 harta pe tot ecranul pe telefon (/map, /missions, /hunts), cu „Toată harta” / „Mărește”: REVIEW OK (fix mic în coverView la review).
- T-030 „Centrează pe mine” pe /map, /missions, /hunts; /map fără misiuni: REVIEW OK.
- T-031 auditul textelor, doar raportul docs/COPY-FAN.md, apoi aprobarea lui Sebi: raport gata, REVIEW OK, aprobat de Sebi cu corecturile; se aplică în T-031-apply.
- T-032 stilul din template, partea 1 (tokeni, titluri, IconCircle, butoane): REVIEW OK.
- T-033 stilul din template, partea 2 (ecranele): REVIEW OK.
- T-031-apply aplică textele aprobate (Shop rămâne, notele de demo curățate cu „Cod pentru demo: 4821”, termenii de festival rămân, 10 corecturi): REVIEW OK (fix mic QUIZ_PASS la review).
- T-034 zoom și pan line (cadre direct în DOM, rotiță animată, inerție) și „Tu” mutat prin tragere din chip sau de pe hartă, nu prin click: REVIEW OK (2 fix-uri mici în gesturi la review).
- Apoi: perfecționăm tot (Hartă, Pass, Shop, Misiuni) până merge cap-coadă; integrarea cu `marian` mai târziu.
- Misiunile și treasure hunt-ul sunt ale lui Sebi (după artefactul „Misiuni și treasure hunt”); după T-018 vine shop-ul (T-019), apoi misiunile.

## Integrarea cu `marian` (12 dec, seara)
- Branch-ul `integrare` = `marian` + `sebi` (până la `6b2797c`), cu PR în `develop`. Deciziile: `.ai/DECISIONS.md`, „Integrarea `sebi` + `marian`”.
- Pentru Sebi, după merge: adu `develop` în `sebi`; proiectul folosește **pnpm** (`pnpm install`, `pnpm dev`; `package-lock.json` nu mai există); paginile tale sunt sub `src/app/app/` și link-urile folosesc `FAN_ROUTES`.
- De făcut: textele ponturilor și quest-urilor spun încă „puncte”, iar moneda e Beach, Coins!; se schimbă când pontul și quest-ul ajung în telefon (faza 4).
- Sebi (12 dec, noaptea): `develop` adus în `sebi` (fast-forward la `10b2272`), lucrul continuă în clona nouă `C:\Hackathon\hackstage-ctc-v2`; handover-urile din `.ai/` actualizate cu path-urile noi. Push doar pe `sebi`, când zice Sebi.
- T-035 „Centrează” păstrează zoom-ul (centrează pe „Tu” cu zoom-ul curent) și pan instant pe telefon (fără re-randare la start, fără tranziția CSS în gest, pan și inerție prin `transform`): REVIEW OK (fix mic în useLayoutEffect la review), confirmat de Sebi pe telefon și desktop.
- T-036 pinii cu litere cresc la zoom, cel puțin cât pinii tipăriți pe hartă (70 px din 3840, `--pin-scale` pe layer, eticheta nu se mărește): REVIEW OK, de confirmat pe telefon și desktop.
- T-036-fix eticheta pinului selectat era acoperită de inelul mărit la zoom (desktop): eticheta urcă cu inelul și are `z-10`: REVIEW OK, de confirmat pe desktop.
- T-037 recompense care se simt: soldul de Beach, Coins! în header, monede care zboară spre el după misiune, hunt sau recompensă, chip „+N XP” la bilet, NumberFlow în LevelCard și RewardDialog (evenimente `onReward` din pass-store): REVIEW OK (fix mic: soldul ține cifra veche până la 15 s), de confirmat în browser.
- T-038 misiunile urmează seara live: quest-urile și ponturile active ale organizatorului apar în Misiuni („Acum în festival”), iar misiunile sponsorilor au ×2 când standul e liniștit și pauză când e plin (histerezis 30/35% și 85/75%): REVIEW OK, de confirmat cu organizatorul și „Fan alături”.
- T-039 catalogul de quest-uri: 15 rânduri, câte unul pentru fiecare zonă simulată în afară de intrări (3 scene, 5 activări, 7 oferte fără alcool); testele lui Marian trebuie să treacă neschimbate: REVIEW FIX (18 teste picate: The Fool e experiență, iar activările „always” pornesc la 22:42); fix în T-039-fix (The Fool `activation`, activările de la 23:30): REVIEW OK, testele trec (186/186).
- T-040 misiuni și shop realiste: 17 misiuni, 4 sponsori noi de mâncare și băuturi (Lemon Lab, Kafé Noapte, Gelateria Polar, Pizza Forno), fără alcool, shop cu 14 articole pe economia 10 Beach, Coins! ≈ 1 leu: REVIEW OK, de confirmat în browser.
- Pe raft (aprobate de Sebi, după T-040): pontul ca banner în telefon cu „Du-mă acolo”; „Mi-e sete / Mi-e foame” (drum + coadă, cel mai rapid); planul pentru următoarea oră făcut de Claude, cu fallback din reguli.
- T-041 click pe o misiune, un loc sau un prieten: zoom pe punct (cel puțin încadrarea de 100 m, niciodată zoom out) și centrat deasupra cardului, și când cardul crește; hunt-ul rămâne cu încadrarea zonei: REVIEW OK, de confirmat pe telefon și desktop.
- T-041 review-fix (Claude): focus pe punct pe desktop. Cardul lateral nu mai rezervă spațiu jos (RouteMap.measure). De confirmat de Sebi pe PC: Vezi standul / click pe misiune.
- T-042 scris: în Misiuni intră doar quest-urile din analiza organizatorului (fără ponturi), cu De ce acum (ora lansării, ocupare, fani pe drum). La Gemini.
- T-042 REVIEW OK: în Misiuni doar quest-uri din analiza organizatorului, cu De ce acum. Local, fără push.
- Fix date (Claude): scos paharul reutilizabil (nu există la festival). Misiunea orbit-refill devine Gustă noua Orbit Cola Zero, oferta Bar Central devine Al doilea suc la jumătate de preț, limonada din Shop fără pahar. 188/188 teste.
- T-043 scris: Shop cu descrieri simple (fără umplutură) și o iconiță pe produs. La Gemini.
- T-043 REVIEW OK: Shop cu descrieri simple și iconiță pe produs. Local, fără push.
- T-044 (evenimente în loc de trofee), T-045 (profil: evenimente, realizări, prieteni), T-046 (lista de misiuni aerisită, punct de ocupare) scrise. La Gemini, în ordinea asta.
- T-044 REVIEW OK: Evenimentele tale în loc de trofee, scanare simulată. Local, fără push.
- T-045-fix scris: profil pe o coloană centrată (max-w-2xl), evenimente și realizări pe verticală. Bug de încadrare la ~1024px.
- T-045 REVIEW FIX (layout) → T-045-fix la Gemini. T-046 REVIEW OK (+ fix sr-only la pastile). Local, fără push.
- T-045-fix REVIEW OK: profil pe o coloană centrată. Local, fără push.
- Profil: 2 coloane pe desktop (realizările în stivă în dreapta), fix Claude. Bug telefon pe LAN: crypto.randomUUID lipsește pe http://192.168.x (context nesigur) în src/sync/festival-channel.ts (Marian), de cerut acordul pentru fallback.
- Fix Claude: realizările neobținute cu goal 1 nu mai au text în dreapta (scos Încă nu). src/sync/festival-channel.ts (Marian, cu acordul lui Sebi): fallback la crypto.randomUUID pentru http pe LAN. 190/190.
- T-047 (card de jos lin, FLIP) și T-048 (mărci fictive simple: Bulbuc Cola, BaniPay, Semnal Mobil, Crănț, Nisip, Lămâița, Bufnița, Brrr, La Colț; include 3 nume în zones.ts/map-catalog, Marian de anunțat) scrise. La Gemini.
- T-049 (adaugi prieten scanând biletul, 6 preset-uri, profil generat din seed) și T-050 (pagina de profil a prietenului /app/profil/[id]) scrise. La Gemini, în ordine.
- Fix Claude (după T-046): pe telefon cardul Misiuni depășea înălțimea hărții și mânerul ieșea sub header. MissionList max-h 46dvh → 30dvh; cardul din MissionsScreen primește max-h-[calc(100%-1.5rem)] overflow-hidden, deci mânerul rămâne mereu vizibil.
- T-049 REVIEW OK. T-047 și T-048 încă neîncepute (fără raport, fără cod). T-050 în lucru la Gemini.
- T-050 REVIEW OK. Fix Claude: pe desktop cardul Misiuni turtea tab-urile și titlul când conținutul depășea harta (după limita de înălțime); acum doar lista se micșorează (min-h-0), restul shrink-0. T-047 și T-048 de redat la Gemini.
- T-047 REVIEW OK (card lin), T-048 REVIEW OK (mărci noi; zones.ts atins pe 3 linii, Marian de anunțat). Local, fără push.
- Fix Claude: la profilul prietenilor XP = festivaluri × 1.250 (ca la fan, XP doar din bilete), nivel = levelOf(xp); test nou de coerență. 193/193.
- Push pe sebi: 094ee68 (T-037…T-050 + fix-urile Claude). reports/ și research_notes/ rămân necomise (decizia lui Sebi).
- Fix Claude (cerut de Sebi): mărci în stil GTA, apropiate de piață dar fictive: Kosmo Cola, RevoPay, Mango Mobile, Chipo, Push&Bear, Lemonella, Moonbucks, Frozzy, Pizza Shack (KC, RP, MM, CH, PB, LE, MB, FZ, PS). zones.ts și map-catalog.ts: doar cele 3 nume de standuri. 193/193. Necomis.
- T-051 (catalog editabil, sursă unică) și T-052 (pagina Misiuni și hunt în Organizator) scrise. În ordine la Gemini.
- T-051 și T-052 REVIEW OK. Fix Claude: toast la salvarea hunt-ului = Hunt-ul a fost introdus. T-053 scris (sugestii de misiuni din ocupare și rezultate, „!” în meniu și pe pagină, Arată/Nu arăta).
- Fix Claude: pe telefon, în bara organizatorului, „Misiuni și hunt” se rupea pe 2 rânduri și intra sub ceas. nav.tsx: eticheta scurtă „Misiuni” sub sm, whitespace-nowrap pe link-uri.
- T-053 REVIEW OK (sugestii de misiuni). Local, fără push.
- Fix Claude (cerut de Sebi): scos ecranul Acasă; /app redirecționează la /app/harta, logo-ul din header și footer duce la hartă, HomeScreen.tsx șters. 204/204.
- Fix Claude: „!” din meniul organizatorului deschide mereu panoul de sugestii (cerere în suggestions-store, consumată de SuggestionsButton), butonul de pe pagină are textul Sugestii. Numele aplicației de fan: MY NIBIRU (logo, titluri de pagină, descriere); pagina Pass are titlul Pass. 204/204.
- Sugestiile (T-053) scoase la cererea lui Sebi: le va face agentul. Șterse suggestions.ts, suggestions-store.ts, SuggestionsButton.tsx, test/suggestions.test.ts; ContentAdmin, MissionsTable și nav.tsx fără sugestii (eticheta scurtă de telefon rămâne). 198/198.
- Fix Claude (cerut de Sebi): editorul de pini și de alei pe toată lățimea, zoom în editorul de pini (−/+, Ctrl + rotița, 100–600%). 6 baruri noi lângă NIBIRU Arena (B5–B10, Bar Arena 2…7), doar pe hartă (zone: false, fără simulare); pinii puși de Sebi. 198/198.
- T-054 (program și pauză pentru misiuni), T-055 (previzualizare în formularul de misiune), T-056 (cifre pe sponsor), T-057 (pașii hunt-ului pe hartă), T-058 (Misiunile tale cu Vezi toate, toast la realizări, festivaluri comune), T-059 (Shop legat de nivel) scrise. La Gemini, în ordine (055 și 056 după 054).
- T-054 REVIEW OK (program și pauză la misiuni). Fix Claude: misiunile din Mai târziu arată recompensa de bază. 204/204. Local, fără push.
- T-055…T-059 REVIEW OK (Gemini, handover în .ai/HANDOVER.md). Fix Claude la T-058: toast-ul de realizări nu mai anunță din nou la refresh (baseline după hidratare). Lint, typecheck, 218/218. Local, fără push.
- Fix Claude (bug găsit de Sebi): fereastra de recompensă rămânea la +0 Beach, Coins! (la orice misiune și la hunt). RewardDialog compara recompensa după identitate, iar MissionsScreen trimite un obiect nou la fiecare re-randare (de la T-054, la fiecare tic al ceasului); acum compară titlul și suma. 218/218.
- Fix Claude: în fereastra de recompensă suma nu mai numără de la 0 (rularea 0 → 50 strecura un 5 în fața lui 0); apare cu un pop (spring) la 600 ms după deschidere. 218/218.
