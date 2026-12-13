# Ponturile scurtează cozi doar într-un model reparat

Pontul „La Berăria NIBIRU nu e coadă, aici se așteaptă 24 min” abia mișcă ceva în simulare mai ales din cauza modelului și a regulilor de trimitere, nu a realității: în seed-ul implicit e chiar primul pont al serii (Food Corner → Berăria, la 23:06), a ajuns la 31 de vizitatori cu aplicația, l-au acceptat 0, iar în toată fereastra 23:00–23:40 ponturile au mutat 50–120 de vizitatori pe noapte, față de o coadă de ~1.800 la Food Corner. Cel mai mare dintre cele cinci defecte de model este cooldown-ul de 30 de minute, comun pentru ponturi și quest-uri, pe care quest-ul de la 23:00 îl consumă pentru 100% dintre cei din coada Food Corner care au aplicația; urmează cotele de 27–216 vizitatori, mesajele trimise unor oameni care nu vor ce vinde destinația, cele doar două puncte de mâncare și serviciul perfect determinist. Sub ele stă o limită reală, pe care niciun pont n-o poate șterge: Food Corner și Berăria pot servi 3.360 de plăți în 40 de minute, dar primesc 4.640 de intrări la coadă plus 5.120 de încercări abandonate, iar „nu e coadă la Berăria” a fost adevărat cam un minut, fiindcă 2.760 de vizitatori din Arena erau deja pe drum spre ea. Redistribuirea funcționează totuși când ajunge la cine trebuie: 500 de oameni scoși din spatele cozii la 23:12 scad așteptarea cu ~8 minute, iar diferența rămâne de 3–7 minute până la 23:40. De aici vine ordinea reparațiilor: întâi metrica (pagina Rezultate nu arată azi nicio cifră de așteptare) și regulile ponturilor (cooldown separat pe tip de mesaj, cote legate de capacitatea liberă și de cei deja pe drum, ponturi trimise cozii și celor care merg spre ea), apoi comportamentul care dă forma vârfului (cine rămâne după set, cine pleacă din coadă, serviciul variabil, sosirile și plecările), abia apoi scara de 100.000, care fără efecte dependente de densitate și fără o hartă a capacităților din surse doar reproduce seara de 20.000 înmulțită cu cinci. Efectul se raportează ca diferență între nopți pereche (fără și cu intervenții), pe zeci de seed-uri, cu interval de încredere și ca o curbă în funcție de rata de acceptare, nu ca un număr dintr-un singur seed.

## Modelul de azi golește Arena în cinci minute și trimite 71% din public la mâncare

Cifrele din raport au trei proveniențe, marcate peste tot:

| Etichetă | Ce înseamnă |
|---|---|
| **[M]** | Măsurat pe codul real: branch `marian`, HEAD `10b2272`, seed 2026 și, unde se spune, seed-urile 1 și 2. Scripturile și ieșirile brute sunt în `C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/`, un folder temporar pe care sistemul îl poate șterge. Măsurătorile au folosit o copie instrumentată a motorului, verificată să dea același `truth()` la 23:10 ca motorul real. Repository-ul n-a fost modificat. |
| **[S]** | Valoare din surse externe, cu link. Sursele de la furnizori sau organizatori sunt marcate ca atare. |
| **[I]** | Ipoteză sau calcul propriu, de testat înainte să fie prezentat ca rezultat. |

Simulatorul este un model de agenți pe zone și cozi, nu un model de pietoni. Are 2.000 de oameni simulați × `WEIGHT` 10 ≈ 20.000 de vizitatori și pași de 5 secunde. Fiecare om are propriile generatoare mulberry32. Codul folosește doar + − × ÷ și √, ca Node și orice browser să calculeze aceeași noapte ([params.ts:7–20](../src/sim/params.ts#L7); [engine.ts:186–219](../src/sim/engine.ts#L186); [FAZA-1.md](../docs/FAZA-1.md)). Noaptea se calculează până la 22:40 la încărcarea paginii, pe server și din nou în browser. La prima intervenție pornește în paralel o a doua noapte, „fără”, cu același seed ([instance.ts:15–52](../src/sim/instance.ts#L15)).

Oamenii intră uniform între 20:00 și 21:45, prin două porți fără limită de debit, și nimeni nu mai pleacă: **20.000 sunt înăuntru de la 21:45 la 23:40** [M] ([engine.ts:276–286](../src/sim/engine.ts#L276); [estimate.ts:113](../src/sim/estimate.ts#L113)). Fiecare zonă primește o greutate egală cu atracția ÷ (1 + distanță/250 m), iar „plimbarea” are o greutate fixă de 2,5. Omul stă 3–8 minute într-un loc, apoi decide din nou. Merge constant cu 1,2 m/s pe graful de alei al lui Sebi, fără efect de densitate și fără capacitate a aleilor ([engine.ts:375–377](../src/sim/engine.ts#L375); [engine.ts:509–528](../src/sim/engine.ts#L509)). O zonă plină respinge pe oricine sosește. Peste noapte apar **26.260 de respingeri, adică 12,8% din toate plecările la drum**, iar la 22:55 o treime dintre cei care merg se îndreaptă spre Arena deja plină [M] ([engine.ts:492–503](../src/sim/engine.ts#L492)).

Vârful de la 23:00 vine din trei reguli. Prima: un set cu atracție ≥ 3 își „ține” publicul de la 20 de minute înainte de start până la final. Cine e ținut nu ia nicio decizie, iar la headliner asta înseamnă până la 80 de minute în care foamea crește fără nicio acțiune ([engine.ts:333–339](../src/sim/engine.ts#L333); [engine.ts:391–398](../src/sim/engine.ts#L391)). A doua: la final, fiecare decide după sfârșitul setului plus U(0, 4) minute. A treia: cu probabilitatea `AFTER_SET_HUNGRY` = 0,5, foamea sare direct la 1 ([engine.ts:449](../src/sim/engine.ts#L449)).

Măsurat la Arena, din cei 12.000 de oameni de la 23:00, 44,5% aveau deja nevoia ≥ 1 înainte de final. Unde merg după set [M]:

| Destinația după 23:00 | Cota |
|---|---|
| Mâncare sau băutură | **71,1%** |
| Altă zonă | 15,2% |
| Plimbare | 11,7% |
| Rămân la Arena | **0,7%** |

Arena coboară la 10% la 23:05 și la 3% la 23:10, la fel pe seed-urile 1–5.

Aceeași regulă se declanșează și la 21:45, când se termină setul de deschidere, deși headlinerul de la 22:00 ține deja Arena. Pleacă 51,6% din 10.730 de oameni, iar la 22:00 apare un vârf pe care nu-l descrie nicio documentație: **Food Corner 20 de minute, Berăria 26** [M].

La case, fiecare zonă are o singură coadă FIFO comună: Food Corner 40 de case, Berăria 16, fiecare bar 10 ([zones.ts:45–57](../src/data/zones.ts#L45)). Serviciul este determinist, 1,5 plăți pe minut pe casă. Un om simulat ține o casă 6,67 minute și emite o plată la 40 de secunde. Așa, o zonă saturată încasează exact 57 sau 63 de plăți pe minut la Food Corner, cu sau fără intervenții [M] ([params.ts:25–28](../src/sim/params.ts#L25)). Omul vede așteptarea exactă la sosire. Renunță doar atunci, dacă așteptarea îi depășește răbdarea U(10, 35) minute. Odată intrat la coadă, nu mai pleacă ([engine.ts:474–484](../src/sim/engine.ts#L474)).

Din aceste reguli rezultă trei lucruri [M]. Niciun plătitor nu așteaptă peste ~31 de minute. O coadă poate depăși capacitatea zonei: la Food Corner stau 1.840 de oameni la coadă, pentru o capacitate de 1.200. Iar „renunțările” numără încercări, 1,23–1,37 pe om. În plus, Berăria are `kind: "bar"`, deci și mâncarea pierdută acolo se evaluează la 25 de lei ([params.ts:164](../src/sim/params.ts#L164)).

Aproape nicio cifră de comportament nu are sursă, iar documentele proiectului o spun deschis: „Reglăm parametrii până trece testul” ([PLAN.md](../docs/PLAN.md)), „Capacitățile sunt estimate de noi” ([DASHBOARD.md](../docs/DASHBOARD.md)), iar rata de 12% a quest-urilor e „o alegere prudentă, nu o măsurătoare” ([FAZA-3.md](../docs/FAZA-3.md)). Singura justificare cu cifre este dimensionarea caselor: ~110 cumpărări pe minut față de 144 de plăți posibile ([params.ts:66–71](../src/sim/params.ts#L66)). Ea presupune însă un regim stabil pe care seara nu-l atinge. Între 20:00 și 21:50 se fac 0,4–10,8 plăți pe minut, iar la 22:00–22:20 se fac 131–152, cu toate casele saturate [M]. Tabelul de mai jos arată seara de bază pe care o moștenește orice schimbare.

| Ora | Arena (încărcare) | Food Corner: așteptare / coadă | Berăria | Pe alei (merg + plimbare) | Vânzări pierdute, cumulat |
|---|---|---|---|---|---|
| 22:40 | 12.000 (100%) | 0 min / 0 | 5 min | 4.320 | 2.800 |
| 23:00 | 12.000 (100%) | 0 min / 0 | 0 min | 4.920 | 2.980 |
| 23:05 | 1.250 (10%) | 6 min / 380 | 0 min | 14.350 | 3.020 |
| 23:10 | 360 (3%) | **31 min / 1.840** | **35 min** | 9.950 | 7.110 |
| 23:20 | 80 (1%) | 20 min / 1.180 | 24 min | 9.530 | 7.980 |
| 23:40 | 230 (2%) | 13 min / 790 | 20 min | 10.400 | 10.070 |

*Seara de bază, seed 2026, fără intervenții [M] ([base.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/base.exp.ts)).*

Concluzia acestei secțiuni: dinamica este o poveste reglată să treacă testele, nu un model calibrat. Arena care se golește în cinci minute, valul care ajunge la mâncare în trei minute și plafonul de ~31 de minute vin direct din regulile de mai sus. Orice schimbare de realism va muta cifrele fixate azi în „Cifrele țintă” din PLAN.md și în teste.

## Pontul de la 23:06 n-a mutat pe nimeni: cinci defecte de model peste patru limite reale

### Pontul citat a fost adevărat un singur minut

Pontul din întrebare este primul pont al seed-ului implicit: Food Corner → Berăria, trimis la 23:06, cu așteptarea declarată „24 → 0 minute” și o cotă de 216 vizitatori. **A ajuns la 31 de vizitatori cu aplicația și l-au acceptat 0.** La 23:08 s-a oprit singur, pentru că destinația trecuse de 85% [M] ([pont.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/pont.exp.ts)). Berăria chiar nu avea coadă la 23:06. Totuși a urcat la 20 de minute la 23:07, la 29 la 23:08 și la 35 la 23:10, pentru că 2.760 de vizitatori din mulțimea Arenei erau deja pe drum spre ea. Pe seed-ul 1 s-a întâmplat la fel: 1 → 22 → 30 → 33 de minute [M].

Pe toată fereastra 23:00–23:40, ponturile au mutat 110, 120 și 50 de vizitatori pe seed-urile 2026, 1 și 2. În același timp, coada de la Food Corner avea 1.780–1.850 de oameni la 23:08–23:10. Food Corner și Berăria au încasat exact același număr de plăți, minut cu minut, în ambele nopți (2.177 și 959 de plăți), pentru că sunt saturate în ambele. Pe media celor trei seed-uri, rezultatele sunt aproape nule [M]:

| Indicator, 23:00–23:40 | Fără intervenții | Cu intervenții |
|---|---|---|
| Așteptarea medie la Food Corner | 15,9 min | 16,0 min |
| Vânzări pierdute la cele șase zone cu mâncare și băutură | 5.340 | 5.203 (**−2,6%**) |
| Așteptarea medie a plătitorilor | 11,6 min | 11,4 min |

### Cinci defecte de model țin ponturile pe loc

**Cooldown-ul comun.** E primul defect și cel mai mare. Quest-ul pentru Central Stage pornește la 23:00 și are o rază de 350 m. Raza cuprinde Food Corner, aflat la 123 m de scenă, și mulțimea care merge spre el. Câmpul `messagedAt` se completează înainte să se evalueze reacția, chiar dacă mesajul e irelevant pentru om: un om flămând acceptă un quest doar în 2% din cazuri ([engine.ts:600–603](../src/sim/engine.ts#L600); [engine.ts:687](../src/sim/engine.ts#L687)). Măsurat la 23:10 și 23:20, **100% dintre cei de la coada Food Corner care au aplicația (1.820 de vizitatori) primiseră quest-ul în ultimele 30 de minute**, iar la Berăria proporția era de 95–100% [M] ([cooldown.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/cooldown.exp.ts)). Prin urmare, niciun pont nu-i putea atinge înainte de ~23:30. Fără quest-uri, ponturile mută 670 de vizitatori în loc de 93, iar așteptarea medie la Food Corner scade la 14,4 minute [M].

**Cotele.** Al doilea defect sunt cotele de 27–216 vizitatori. Formula planificatorului folosește `(0,85 − load) × capacitate`, unde `load` include coada, iar un bar are capacitatea 400 ([planner.ts:122](../src/quests/planner.ts#L122); [planner.ts:131–132](../src/quests/planner.ts#L131)).

**Publicul greșit.** Al treilea defect este cui ajunge mesajul. Printre oamenii simulați la care a ajuns pontul, mulți nu voiau ce vinde destinația sau nu erau flămânzi [M]:

| Pont | Atinși fără folos |
|---|---|
| Food Corner → Berăria | 8 din 8 |
| Berăria → Bar Arena | 219 din 229 |
| Food Corner → Bar Promenadă | 373 din 405 |

Fiecare dintre ei și-a consumat totuși cooldown-ul.

**Oferta de mâncare.** Al patrulea defect este granularitatea ofertei. Food Corner reprezintă 48 de standuri, dar e modelat ca o singură coadă cu 40 de case ([zones.ts:25](../src/data/zones.ts#L25)). Mâncare mai vinde doar Berăria. Deci nu există „un stand cu coadă scurtă la 80 de metri” spre care să trimiți pe cineva.

**Serviciul determinist.** Al cincilea defect sunt serviciul determinist și cunoașterea exactă a cozii. Debitul unei zone saturate nu poate diferi între nopți, iar renunțarea e o tăietură fixă la o așteptare cunoscută exact.

Trei lucruri **nu** sunt defecte: granularitatea `WEIGHT` = 10 (cu `WEIGHT` 2 se mută aceiași 94 de vizitatori), intervalul de planificare și pragul de câștig de 10 minute al fiecărui om.

| Variantă (media seed-urilor 2026/1/2, 23:00–23:40) | Food Corner, așteptare medie fără → cu | Berăria | Pierderi la cele 6 zone | Plăți | Mutați de ponturi / pont-timp / quest-uri |
|---|---|---|---|---|---|
| implicit | 15,9 → 16,0 | 20,6 → 20,4 | 5.340 → 5.203 | 5.056 → 5.064 | 93 / 0 / 757 |
| `PONT_ACCEPT` 1 | 15,9 → 15,9 | 20,6 → 20,4 | 5.340 → 5.153 | 5.056 → 5.066 | 107 / 0 / 1.027 |
| `APP_SHARE` 1 | 15,9 → 15,8 | 20,6 → 20,2 | 5.340 → 5.187 | 5.056 → 5.050 | 47 / 10 / 970 |
| cote × 100 | 15,9 → 16,0 | 20,6 → 20,4 | 5.340 → 5.193 | 5.056 → 5.065 | 160 / 0 / 757 |
| cooldown 0 | 15,9 → 15,5 | 20,6 → 20,4 | 5.340 → 5.063 | 5.056 → 5.032 | 133 / 0 / 2.657 |
| fără quest-uri | 15,9 → **14,4** | 20,6 → 20,5 | 5.340 → 5.187 | 5.056 → 5.097 | 217 / 453 / 0 |
| `WEIGHT` 2 (10.000 de agenți) | 16,3 → 16,2 | 20,9 → 20,9 | 5.536 → 5.441 | 5.235 → 5.229 | 94 / 0 / 605 |
| cooldown 0 + cote × 100 + ritm 1 | 15,9 → **12,0** | 20,6 → 20,8 | 5.340 → 5.397 | 5.056 → 4.921 | 1.840 / 0 / 2.657 |
| toate frânele scoase, cu quest-uri | 15,9 → 14,7 | 20,6 → 19,3 | 5.340 → **6.060** | 5.056 → 4.234 | 3.260 / 0 / 2.677 |

*Câte un mecanism relaxat pe rând [M] ([relax.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/relax.exp.ts)).*

Cel mai important rezultat din tabel este ce **nu** schimbă nimic. `PONT_ACCEPT` 1 (toți acceptă), `APP_SHARE` 1 (toți au aplicația), cotele înmulțite cu 100 sau ritmul de trimitere 1, fiecare luată separat, lasă Food Corner la 15,8–16,0 minute. Problema nu e că presupunerile despre oameni sunt prea prudente. Problema e că mesajul nu ajunge la cei care pot profita de el. Asta e o veste bună pentru onestitatea rezultatului: reparația nu cere să umflăm vreo rată de acceptare, ci să reparăm mecanismele de livrare.

### Patru limite sunt reale și trebuie arătate, nu ascunse

**Capacitatea totală de mâncare este depășită.** Între 23:00 și 23:40, Food Corner și Berăria pot servi 3.360 de plăți. Primesc însă 4.640 de intrări la coadă și încă 5.120 de încercări abandonate, iar valul vine spre ambele deodată, din aceeași Arena. Casele de la Food Corner stau nefolosite 9% din timp, și asta numai înainte de 23:04 [M] ([capacity_peak.json](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/out/capacity_peak.json)). Mutarea flămânzilor între două locuri saturate nu poate scădea așteptarea medie la mâncare; doar mută coada.

Varianta „cooldown 0 + cote × 100 + ritm 1” arată asta limpede pe seed-ul 2026 [M] ([relaxdetail.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/relaxdetail.exp.ts)). Pontul Food Corner → Berăria e acceptat de 2.120 de vizitatori în 2 minute, dintre care doar 230 erau la coadă; ceilalți erau pe drum. Rezultatele:

| Indicator, seed 2026 | Fără → cu |
|---|---|
| Așteptarea medie la Food Corner | 16,7 → 10,6 min |
| Vârful la Food Corner | 31 → 22 min |
| Vânzări pierdute la Food Corner | 2.300 → 680 |
| Vânzări pierdute la Berăria | 2.820 → **4.670** |
| Vizitatori serviți | **−4%** |

Cu toate frânele scoase, pierderile urcă la 6.060–6.970, iar plățile scad cu 10–16%: oamenii ricoșează între cozi [M].

**Informația vine prea târziu.** Camera vede o coadă abia după ce s-a format, așa că „nu e coadă” a fost adevărat un minut.

**La baruri pot merge doar cei care vor băutură.** Ei sunt 13–18% din coada Food Corner, iar barurile au doar ~480 de plăți libere în 40 de minute [M].

**Cine iese dintr-o coadă FIFO își pierde locul.** Doar cei din spate câștigă cel puțin 10 minute, iar cei din față refuză pontul, pe bună dreptate.

### Și în realitate efectul e real, dar modest

Intuiția că în realitate pontul ar scurta coada e corectă ca direcție, dar nu ca mărime. 25% dintre festivalieri spun că aleg mâncarea sau băutura după lungimea cozii, iar 36% au plecat măcar o dată dintr-o coadă din cauza lungimii ei [S, sondaj Barclaycard] ([Hospitality & Catering News](https://www.hospitalityandcateringnews.com/2017/07/festivals-offer-new-opportunities-merchants-pop-commerce-grows/)). Pe un stadion, afișarea cozilor la 20 de standuri a redus coada maximă cu 10% [S, furnizor] ([NTT DATA](https://us.nttdata.com/en/case-studies/washington-nationals-score-with-ntt-datas-smart-venue-technology)). În metroul din Stockholm, informația despre aglomerare a scăzut cu 4,3 puncte procentuale cota celor care urcă în vagonul cel mai plin [S] ([Zhang et al. 2017](https://link.springer.com/article/10.1007/s12469-016-0150-y)).

Când ghidarea ajunge la prea mulți, efectul se întoarce împotriva ei. Într-un parc tematic simulat, vizitatorii ghidați au început să aștepte mai mult decât ceilalți de la ~35% ghidați, pentru că recomandarea trata cozile ca date fixe [S] ([Cheng et al. 2013](https://informs-sim.org/wsc13papers/includes/files/133.pdf)). La Disney, timpii afișați rotunjiți și întârziați produc oscilații între atracții vecine [S] ([Nirenberg et al. 2018](https://www.informs-sim.org/wsc18papers/includes/files/343.pdf)).

Un pont bine țintit ar trebui deci să scurteze coada sursei cu câteva minute, nu s-o înjumătățească. Iar pontul de la 23:06 ar fi fost un pont prost și în realitate, fiindcă a fost trimis pe baza unei imagini de moment.

### Un impuls de 500 de oameni la momentul potrivit scade coada cu 8 minute

Testul care arată că redistribuirea merită este scoaterea a 500 de vizitatori din spatele cozii Food Corner la 23:12. Așteptarea scade imediat de la 25 la 16–17 minute, iar diferența rămâne de 3–7 minute până la 23:40. Pe seed-ul 2026: 20 față de 12 minute la 23:20 și 17 față de 10 la 23:30. Plățile rămân aceleași, fiindcă și casele rămân saturate. Pierderile Food Corner pe intervalul 23:12–23:40 scad de la 360 la 50 [M] ([impulse.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/impulse.exp.ts)).

După val, coada nu se mai umple la loc instantaneu. Așadar, un pont care ajunge la cei din spate și la cei încă pe drum are un efect durabil. Dacă scoți 1.000 de oameni, așteptarea coboară la 8 minute, dar casele încep să stea, iar plățile scad cu 2–12% [M]. Există deci un optim: cota trebuie legată de capacitatea liberă, nu maximizată.

### Pagina Rezultate nu poate arăta un câștig la coadă

Chiar și un pont reușit ar fi invizibil azi. Pagina Rezultate raportează zone-minute peste 85%, ore de coadă însumate pe toate zonele și renunțări numărate ca încercări, nu ca oameni; niciuna nu e o așteptare ([metrics.ts:69–109](../src/night/metrics.ts#L69); [history.ts:32–41](../src/night/history.ts#L32)). Food Corner rămâne roșu cât timp are orice coadă, pentru că încărcarea include coada și e plafonată la 100%. În varianta relaxată, așteptarea medie la Food Corner scade de la 16,7 la 10,6 minute, dar minutele roșii rămân 35 → 35 [M] ([uimetric.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/uimetric.exp.ts)).

## Publicul real rămâne lângă scenă, vine în valuri și pleacă din coadă

### Primele rânduri rămân, dar nimeni n-a măsurat câți

Singura dovadă măsurată vine de la Roskilde 2011. Acolo au fost urmăriți prin Bluetooth 8.534 de telefoane, cel puțin 6,5% din public. Autorii concluzionează că mulți participanți nu se plimbă prin festival și își petrec mare parte din timp în jurul unei singure scene [S] ([Larsen et al.](https://arxiv.org/abs/1306.3133)). Același studiu arată că popularitatea trupei explică slab mărimea publicului: corelația a fost de 0,34 pe scenele mari și 0,04 pe cele medii.

Primele rânduri sunt documentate doar anecdotic. La Boston Calling 2018, aproximativ 100 de oameni ocupau deja fața scenei principale la deschiderea porților, la prânz, pentru headlinerul de seară [S, presă] ([WTBU](https://sites.bu.edu/wtbu/2018/06/12/listen-boston-calling-2018)). Fanii spun că pentru un loc aproape de scenă e suficient să ajungi cu 45–60 de minute înainte [S, forum] ([Steve Hoffman forums](https://forums.stevehoffman.tv/threads/anyone-ever-gotten-to-the-front-at-a-festival-headliner.1172426/)). **Nicio sursă nu măsoară ce parte din public rămâne după un set** și nici cât de repede se golește o scenă principală.

Proporțiile trebuie deci să rămână parametri de baleiat, nu cifre de prezentat ca fapte. Propunerea este să împărțim publicul la finalul setului în trei tipuri [I]: cei din față, care așteaptă artistul următor de pe aceeași scenă; cei care se odihnesc sau așteaptă să se rărească mulțimea; și cei care pleacă, spre ieșire, spre mâncare sau spre altă scenă.

Fizica pune totuși o limită. Ca 10.800 de oameni (90% din 12.000) să iasă în 5 minute, trebuie să treacă 2.160 pe minut. Asta cere cel puțin 26 m de lățime de ieșire folosită la debitul maxim din Green Guide, de 82 de persoane pe metru pe minut [I, calcul din S] ([SGSA](https://sgsa.org.uk/physical-factors/circulation/egress/)). La 30.000 de oameni și 20 m de ieșiri, golirea ia ~18 minute [I]. O golire în 15–30 de minute e consecventă și cu fizica, și cu sfatul planificatorilor de a ține atracțiile deschise încă 30–60 de minute după scena principală [S, furnizor] ([Ticket Fairy](https://www.ticketfairy.com/blog/after-the-finale-managing-festival-egress-after-fireworks-and-night-headliners)).

Programul face diferența dintre cele două finaluri. După Duo Periheliu (21:45), pe aceeași scenă urmează headlinerul peste 15 minute. Cei mai mulți ar trebui să rămână, așa că regula de 50% care îi trimite la mâncare e o greșeală clară. După Kelvin Halo (23:00), următorul set la Arena e Lumen Aster, abia la 00:30 ([zones.ts](../src/data/zones.ts)). Cei care rămân atunci sunt mai ales oameni care așteaptă să se rărească mulțimea și câțiva care își păstrează locul.

Și momentul cumpărăturilor contează. Vânzările de alcool cresc cu 30–45 de minute înainte de concertele de pe scena principală [S, furnizor] ([NOQ](https://noqgroup.com/resources/news-and-insights/festival-spending-habits-insights-from-pos-data)). Ora cea mai aglomerată aduce ~17% din vânzările zilei, iar în două treimi din zile cade între 18:00 și 22:00 [S, furnizor] ([Ronin POS](https://www.roninpos.com/post/two-critical-festival-pressure-points-and-four-more-operators-should-plan-for-1)). În model, cele 80 de minute fără nicio decizie strâng toată foamea în valul de după set. Un drum la bar în timpul setului, cu întoarcere în public, ar împrăștia valul [I].

### Oamenii stau mult pe loc și își schimbă rar zona

Un studiu cu GPS și accelerometru la Glastonbury găsește ~11 km pe zi, dar o viteză medie de deplasare de doar 0,80 km/h și ~612 minute sedentare pe zi [S] ([IJERPH 2019](https://www.mdpi.com/1660-4601/16/12/2105)). În model, fiecare vizitator ia 9,2 decizii și face 10,2 drumuri între 20:00 și 23:40, cu o medie de 286 m pe drum, adică ~2,9 km [M]. Distanța e plauzibilă. Ritmul nu e: oamenii nu își schimbă locul la fiecare 3–8 minute, ci mai ales la granițele dintre seturi. Un cost de schimbare a zonei și decizii luate mai ales la capăt de set ar fi mai aproape de ce s-a observat [I].

### Sosirile vin în valuri și trec prin porți cu câteva sute de oameni pe oră pe culoar

Nu există curbe de sosire publicate pentru festivaluri de muzică. Există doar regula unui furnizor: 60–70% dintre participanți sosesc în prima oră după deschiderea porților, la festivalurile de zi [S, furnizor] ([Ticket Fairy](https://www.ticketfairy.com/blog/what-most-festivals-get-wrong-about-ticketing-admissions-and-how-to-get-it-right)). Debitul porților are în schimb repere clare:

| Tip de intrare | Debit pe culoar |
|---|---|
| Cu control de bagaje | 300–500 de oameni pe oră [S, furnizor] ([Ticket Fairy](https://www.ticketfairy.com/tools/festival-capacity-calculator.md)) |
| RFID | 600–900 pe oră [S, furnizor] ([Intellitix](https://www.intellitix.com/blog/f8m9d3gagzbbhgbp7dr9gtdew82hh2)) |
| Turnichet de stadion (Green Guide) | maximum 660 pe oră [S, ghid] ([Working With Crowds](https://www.workingwithcrowds.com/study-effectiveness-measurements-management-processes-controlled-customer-ingress-non-turnstile-events-based-united-kingdom/)) |

Ca 100.000 de oameni să intre în cele 1 h 45 min de azi, ar trebui ~140 de culoare la 400 de oameni pe oră [I]. Fereastra de intrare trebuie deci lărgită. Promenada NIBIRU e deschisă de la 18:00 [S, organizator] ([Zile și Nopți](https://zilesinopti.ro/2026/07/20/nibiru-vizitatori-primele-zile-deschide/)), iar UNTOLD deschide perimetrul la 16:00 [S] ([Știri de Cluj](https://www.stiridecluj.ro/untold-festival-cluj/untold-x-cel-mai-mare-festival-din-inima-clujului-bate-la-usa-ce-trebuie-sa-stii-despre-acces-bratari-program-si-interdictii)). Intrarea uniformă ar trebui înlocuită cu un debit de sosire λ(t) în trei faze, tăiat de capacitatea culoarelor și cu o coadă formată afară: un val la deschidere, un platou și un al doilea val care se încheie cu 30–60 de minute înainte de headliner [I].

### Plecările lipsesc complet, iar sursele dau doar forma lor

Nu am găsit nicio curbă de plecare măsurată. Planificatorii descriu doar o formă: unii pleacă imediat după headliner ca să scape de trafic, alții rămân la seturile târzii [S, furnizor] ([Ticket Fairy](https://www.ticketfairy.com/blog/after-the-finale-managing-festival-egress-after-fireworks-and-night-headliners)). La Ultra Miami 2019, peste 50.000 de oameni au încercat să plece deodată [S, presă citată de furnizor] ([Ticket Fairy](https://www.ticketfairy.com/blog/festival-egress-at-scale-modeling-the-1105-p-m-crunch)). Modelul are nevoie de o stare de ieșire cu patru componente reglabile, ale căror mărimi nu le dă nicio sursă: o scurgere continuă de plecări pe toată seara, un exod în ultima treime a headlinerului, un val în primele 30 de minute după el și un rest care rămâne la seturile târzii [I]. Starea de ieșire e oricum necesară pentru scenariul de plecare de la 03:00, descris în PLAN.md. Odată ce oamenii pleacă, estimarea „oameni = scanări la intrare” și cota celor cu aplicație, calculată față de cei intrați, devin greșite. Trebuie deci adăugat și un semnal de ieșire la porți ([estimate.ts:93–96](../src/sim/estimate.ts#L93); [estimate.ts:113–114](../src/sim/estimate.ts#L113)).

### Cozile reale: o comandă pe minut la bar, răbdare declarată de 9 minute și plecări din coadă

**Mixul cererii e inversat.** Barometrul Weezevent 2025 acoperă 25 de festivaluri mari din Franța. Arată că un festivalier cheltuie 29,92 € pe zi pe loc, din care 63% pe băutură și 29% pe mâncare; 91% cumpără băutură și 74% mâncare [S, furnizor, eșantion mare] ([Weezevent 2025](https://weezevent.com/en-gb/blog/festival-barometer-2025/)). Panelul european din 2024 dă 18,41 € pe zi la bar și 9,74 € pe zi la mâncare, iar o bere de 50 cl costă în medie 7,13 € [S, furnizor] ([Weezevent 2024](https://weezevent.com/en-gb/blog/barometer-festivals-2024/)). De aici, ~70–75% dintre tranzacții ar trebui să fie băutură [I]. Modelul alege însă 50/50 după număr, iar cu prețuri de 40 și 25 de lei pune ~62% din valoare pe mâncare, exact invers decât arată datele. Cu `WANT_FOOD` ≈ 0,28 și prețurile de azi, modelul ar reproduce împărțirea observată a valorii [I, calcul din S]. Asta ar crește cota celor care pot fi trimiși la baruri, adică exact categoria pe care ponturile o pot ajuta.

**Viteza de servire.** Un barman face în medie 60 de comenzi pe oră, cu un interval de 40–120 [S, furnizor] ([Weezevent](https://weezevent.com/en-ca/blog/online-cashless-experience/)). Modelul folosește 1,5 plăți pe minut, adică 90 pe oră: un bar rapid, cu bere și fără numerar. Regula de personal de un barman la 200 de oameni [S, furnizor] ([Weezevent 2025](https://weezevent.com/en-gb/blog/festival-barometer-2025/)) se potrivește aproape exact cu cele 96 de case pentru 20.000 de vizitatori (una la 208). Pentru o tarabă cu mâncare caldă nu am găsit nicio rată măsurată; 0,5–1,0 pe minut e o presupunere prudentă [I].

Atenție aici: dacă scazi rata la 1,0 fără să adaugi case, cele 96 de case dau 96 de plăți pe minut. Asta e sub cererea de ~110 pe minut pe care se sprijină chiar comentariul din [params.ts:66–71](../src/sim/params.ts#L66), deci toată seara ar fi suprasolicitată. Rata, numărul de case și cererea trebuie mutate împreună și verificate [I].

**Durata servirii variază.** În datele unui call center bancar, durata servirii urmează o distribuție lognormală, cu un coeficient de variație de 1,06–1,23. Aproximarea M/G/N înmulțește așteptarea cu (1 + CV²)/2, așa că un serviciu determinist dă cam jumătate din așteptarea unuia cu CV ≈ 1 [S, analog din call center] ([Brown et al. 2005](https://faculty.wharton.upenn.edu/wp-content/uploads/2012/04/Brown-etal-CCdata.pdf)). Regula „fără `Math.log`” din FAZA-1.md se poate respecta cu un tabel de cuantile precalculate [I].

**Răbdarea și plecarea din coadă.** Festivalierii declară că acceptă cel mult 9 minute de așteptare, deși stau în medie 19 [S, sondaj Barclaycard] ([Hospitality & Catering News](https://www.hospitalityandcateringnews.com/2017/07/festivals-offer-new-opportunities-merchants-pop-commerce-grows/)). În datele de la call center, răbdarea e un amestec de distribuții lognormale. Aproximativ 8% renunță aproape imediat, iar distribuția are o coadă lungă [S] ([Mandelbaum & Zeltyn](https://aviman.technion.ac.il/files/References/impatience_data_stories_final.pdf)). Același studiu dă o regulă de verificare: probabilitatea de abandon ≈ așteptarea medie ÷ răbdarea medie.

La o tejghea de supermarket, clienții reacționează la numărul de oameni din fața lor, nu la câți angajați servesc. Efectul crește brusc după 10–15 oameni, iar de la 15 oameni în sus vânzările scad cu ~10%. O coadă comună pare mai lungă și poate alunga mai mulți clienți decât mai multe cozi separate [S, studiu evaluat de colegi] ([Lu et al. 2013](https://business.columbia.edu/sites/default/files-efs/pubfiles/4642/deli_paper%200523_2011-%20post.pdf)).

Pentru model rezultă patru schimbări [I]: o răbdare cu mediană de 8–10 minute, medie de 12–15 și coadă lungă peste 30 de minute; plecarea din coadă, pe lângă renunțarea la sosire; renunțarea după numărul de oameni vizibili la o casă, nu după așteptarea exactă; și vânzări pierdute numărate pe om, nu pe încercare. Cu plecări din coadă, pontul capătă un sens economic clar: cei din spatele unei cozi lungi ar pleca oricum, iar pontul transformă o vânzare pierdută într-o vânzare făcută în altă parte.

## 100.000 de vizitatori cer o lume redimensionată, nu doar mai mulți agenți

### Scalarea naivă strică totul, cea uniformă nu schimbă nimic

Am pus 10.000 × 10 agenți pe capacitățile de azi. Toate zonele sunt pline de la 21:45, iar 74–82% dintre vizitatori stau permanent pe alei, ~60.000 dintre ei mergând. Fiecare coadă stă toată seara la plafonul de răbdare, de ~30 de minute. Pierderile ajung la 119.890–122.540 de vânzări (3,03–3,12 milioane de lei), față de 10.070, iar plățile cresc doar cu 37%. Central Stage se umple 100% din revărsare, fără niciun quest, și 33 de teste pică [M] ([naive.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/naive.exp.ts)). Cele 26.700 de locuri din zonele care nu sunt intrări și cele 96 de case sunt dimensionate pentru ~20.000 de oameni.

Cu toate capacitățile și casele înmulțite cu 5, noaptea devine aproape exact noaptea de 20.000 înmulțită cu 5: Arena coboară la 9% la 23:05 și la 3% la 23:10, Food Corner ajunge la 31 de minute la 23:10, 49,7–50% dintre vizitatori sunt pe alei la 23:10, pierderile raportate la 20.000 de oameni sunt cu 4–7% mai mici, iar cu intervenții Central Stage urcă de la 13% la 27–28% [M] ([scaled.exp.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/scaled.exp.ts)). Pică doar 12 teste: bugetul de puncte (se dau 271.938–303.244 de puncte, față de `POINTS_PER_HOUR` = 150.000 ([rules.ts:45](../src/quests/rules.ts#L45))) și testul care cere prima intervenție la 23:00 (vine la 23:02). Modelul nu se schimbă cu scara. „100.000” devine credibil abia când apar efectele care depind de densitate și o hartă a capacităților luată din surse.

### Capacitățile pentru 100.000 se pot ancora în surse, mai puțin zonele mici

Despre NIBIRU există doar cifre de organizator, fără metodă de numărare [S, organizator]: terenul are 1,6 milioane m², platforma de festival ține până la 150.000 de oameni, iar NIBIRU Arena are 30.000 de locuri ([Zile și Nopți](https://zilesinopti.ro/2025/07/29/se-construieste-o-noua-statiune-nibiru/)); primul sezon a avut în medie 42.000–50.000 de vizite pe zi ([Zile și Nopți](https://zilesinopti.ro/2026/09/01/primul-sezon-nibiru-vizitatori/)); iar Beach, Please! 2026 anunță ~155.000 de participanți în ziua a treia ([Zile și Nopți](https://zilesinopti.ro/2026/07/12/ziua-3-beach-please-155-000-participanti/)). Aceste cifre numără intrări, nu oameni prezenți în același timp. La Love Parade 2010, vârful măsurat pe video a fost cu 30–50% sub ce se aștepta organizatorul [S] ([Helbing & Mukerji 2012](https://ar5iv.labs.arxiv.org/html/1206.5856)). Ținta de ~100.000 de oameni prezenți la vârf e o judecată, nu o cifră cu sursă [I].

Pentru scena principală, reperele sunt Roskilde și Glastonbury. Scena Orange de la Roskilde ține ~60.000 de spectatori [S, oficial] ([Roskilde press kit](https://www.roskilde-festival.dk/en/press/press-kit/new-main-stage)). Pyramid Stage de la Glastonbury ține ~120.000, din peste 210.000 de oameni pe teren [S, neoficial] ([Glastopedia](https://glastopedia.com/venues/capacities)). Un headliner ar ține deci cam 40–60% din cei prezenți [I, dedus din capacități]. Arena de azi, de 12.000 de locuri, e de 2,5 ori sub cifra brandului. Pentru 100.000 de oameni, baza rezonabilă e Arena de 30.000, cifra brandului, care ar ține doar 30% din cei prezenți, sub banda de 40–60%. De aceea contează și testul de stres la 50.000: el arată dacă rezultatele despre cozi depind de cât de mult din public ține headlinerul.

Pentru case, regula de un barman la 200 de oameni dă ~500 de case pentru 100.000 [S, furnizor]. Pentru Central Stage, Berăria, baruri și standuri nu există nicio sursă. Înmulțirea cu 5 rămâne o ipoteză și trebuie marcată ca atare [I].

Densitatea are praguri clare. Ghidurile britanice planifică la 2 persoane/m², Green Guide permite 4,7 persoane/m² pe zonele de stat în picioare, 5 e limita superioară, iar de la 7 persoane/m² începe strivirea [S, ghid] ([G. K. Still](https://gkstill.com/Support/crowd-density/CrowdDensity-1.html); [Event Crowd Density Descriptor](https://cambridge.gov.uk/media/7325/app-10-event-crowd-density-descriptor.pdf)). Geometria de azi dă ≈1,27 persoane/m² la capacitate în orice zonă. Raza e însă plafonată la 60 m, așa că în lumea × 5 Arena ar avea 60.000 de oameni pe 11.310 m², ≈5,3 persoane/m², adică peste limita de siguranță [M] ([geometry.ts:22–25](../src/sim/geometry.ts#L22)). La 30.000 de oameni și o medie de 2 persoane/m², Arena are nevoie de 15.000 m²: un cerc cu raza ≈69 m sau un semicerc cu raza ≈98 m în fața scenei [I, calcul din S].

Primele rânduri se potrivesc aici natural, ca trei benzi în interiorul Arenei [I, dedus din ghiduri]:

| Banda | Densitate |
|---|---|
| În față | 4–5 persoane/m² |
| La mijloc | 2–3 persoane/m² |
| În spate | 0,5–1 persoane/m² |

Benzile pot fi poziții interne ale motorului, fără să schimbe contractul `ZONES` cu Sebi.

### Viteza scade cu densitatea, iar aleile au debit limitat

Diagrama lui Weidmann (v₀ = 1,34 m/s, γ = 1,913, densitate maximă 5,4 persoane/m²) e standardul pentru legătura dintre viteză și densitate [S] ([Kretz](https://arxiv.org/pdf/0901.0170)). Debitul maxim este de ~1,22 persoane/(m·s), la ~1,75 persoane/m² [S] ([Helbing & Mukerji 2012](https://ar5iv.labs.arxiv.org/html/1206.5856)). Pe teren drept, Green Guide limitează debitul la 82 de persoane pe metru pe minut, iar pe trepte la 66 [S, ghid] ([SGSA](https://sgsa.org.uk/physical-factors/circulation/egress/)). O alee de 5 m trece deci cel mult ~370–410 oameni pe minut [I].

| Densitate (persoane/m²) | 0,5 | 1 | 1,75 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|---|
| Viteză Weidmann (m/s) | 1,30 | 1,06 | 0,70 | 0,61 | 0,33 | 0,16 | 0,04 |
| Debit (persoane pe metru pe minut) | 39 | 63 | 73,5 | 73 | 60 | 37 | 11 |

Viteza constantă de azi, 1,2 m/s, corespunde la Weidmann unei densități de ~0,6 persoane/m². La 23:05, 13.110 oameni merg toți cu viteza de pe alee goală [M]. Cu viteza dependentă de densitate, valul de după headliner ar încetini și ar ajunge treptat la Food Corner. Saltul de la 6 la 30 de minute în trei minute s-ar tăia [I]. Viteza liberă individuală se poate trage dintr-o distribuție normală cu media ~1,3 m/s și abaterea standard 0,26–0,37 m/s [S] ([Daamen & Hoogendoorn](https://www.pedbikeinfo.org/cms/downloads/Free%20Speed%20Distributions%20for%20Pedestrian%20Traffic.pdf)). O scădere de 10–20% noaptea, pe nisip și în grup, e o ipoteză [I].

Fără `Math.exp`, tabelul de mai sus cu interpolare liniară respectă regula aritmeticii exacte. Rămân două probleme. Fișierul `map-paths.json` nu are lățimi de alei, așa că lățimile sunt o presupunere de verificat cu Sebi. Iar `walkMin` folosește fix 72 m/min, atât în calculul câștigului și termenului unui pont, cât și în planificator. Dacă viteza devine dependentă de densitate, timpul promis și cel real se despart ([geometry.ts:18](../src/sim/geometry.ts#L18); [engine.ts:631–638](../src/sim/engine.ts#L631); [planner.ts:123](../src/quests/planner.ts#L123)).

### Costul permite 10.000 de agenți, dar greutatea 10 trebuie retestată după schimbări

Timpii de calcul, într-un bundle rulat direct în Node [M] ([bench.ts](C:/Users/hotea/AppData/Local/Temp/claude/s/699325655398/scratchpad/simexp/bundle/bench.ts)):

| Configurație | Până la 22:40 | 22:40 → 23:40 |
|---|---|---|
| 2.000 × 10 (azi) | 104–128 ms | 84–94 ms |
| 10.000 × 10, lumea de azi | 1.286–1.292 ms | 719–738 ms |
| 10.000 × 10, lumea × 5 | 510–553 ms | 410–427 ms |
| 20.000 × 5, lumea × 5 | 1.012–1.087 ms | 796–870 ms |

`signals()` și `truth()` iau sub 0,4 ms la orice mărime. Pe un laptop, încărcarea paginii ar dura ~0,5 s, o dată pe server și încă o dată în browser. Pe telefon e probabil de câteva ori mai lent, dar nu s-a măsurat [I].

Granularitatea agentului contează încă puțin [M]:

| `WEIGHT` | Vânzări pierdute față de varianta un agent = un om |
|---|---|
| ≤ 10 | la ~1% |
| 20 | ~10% mai puține |
| 50 | ~40% mai puține |

În literatură, superindivizii distorsionează rezultatele care depind de densitate [S] ([Parry & Evans 2008](https://eprints.whiterose.ac.uk/id/eprint/4129/)). În simulările de trafic, eșantioanele de cel mult 10% din populație pot devia mult de la modelul complet [S] ([Ben-Dor et al. 2021](https://engineering.tau.ac.il/sites/engineering.tau.ac.il/files/media_server/Engineering/ShlomoShmeltzer/Golan%20Ben%20Dor_2021_Population%20downscaling%20in%20multi-agent%20transportation%20simulations_%20A%20review%20and%20case%20study.pdf)). Greutatea 10 merge azi doar pentru că modelul nu are nimic dependent de densitate. După ce apar plecarea din coadă, renunțarea după lungimea vizibilă și viteza dependentă de densitate, comparația cu `WEIGHT` 2 sau 1 trebuie refăcută și abaterea raportată.

## Planul: întâi regulile ponturilor și metrica, apoi comportamentul, apoi scara

Ordinea urmează un principiu simplu: întâi ce poate arăta măsurătoarea, apoi defectele care ascund efectul (reparate fără să umflăm presupunerile), apoi comportamentul care dă forma vârfului, apoi scara și la urmă spațiul. După fiecare pas, efectul se măsoară din nou pe seed-uri pereche. Cifrele țintă din PLAN.md se măsoară din nou, nu se reglează înapoi la valorile vechi. Pașii 1–4 sunt ieftini, ating mai ales planificatorul, regulile și metricile, și au deja o margine superioară măsurată.

| # | Schimbare | Fișiere și parametri | Valoare și proveniență | Ce se așteaptă / ce teste se mișcă |
|---|---|---|---|---|
| 1 | Metrica de coadă pe pagina Rezultate | [metrics.ts:69–109](../src/night/metrics.ts#L69), [comparison.tsx:76–79](../src/components/organizer/comparison.tsx#L76), [history.ts:32–41](../src/night/history.ts#L32), `scripts/effect.report.ts` | așteptarea medie și p90 a plătitorilor pe zonă; minute-vizitator la coadă la Food Corner, Berăria și baruri; vizitatori unici pierduți; lei pierduți; plăți; pentru fiecare pont, câștigul promis față de cel realizat | în varianta relaxată, Food Corner scade de la 16,7 la 10,6 min, dar minutele roșii rămân 35 → 35 [M]; antetul din `results.test` |
| 2 | Cooldown separat pentru ponturi și quest-uri, consumat doar de mesajele trimise celor vizați | [engine.ts:600–603](../src/sim/engine.ts#L600), [engine.ts:669–697](../src/sim/engine.ts#L669) (687); `MESSAGE_COOLDOWN_MIN` 30 | 30 de minute pe fiecare tip [I, decizie de produs]; quest-ul nu ajunge la cei care merg spre o zonă cu mâncare cu coadă | margine superioară: fără quest-uri, Food Corner 15,9 → 14,4 și 670 de oameni mutați [M]; `interventions.test` |
| 3 | Pontul trimis celor din coada sursei și celor care merg spre ea, nu întregii arii +60 m | [engine.ts:606–610](../src/sim/engine.ts#L606), [engine.ts:620–640](../src/sim/engine.ts#L620); `PONT_RADIUS_M` | se păstrează `PONT_MIN_GAIN_MIN` 10 (prag defensibil) | azi, 219 din 229 și 373 din 405 dintre cei atinși sunt irelevanți [M] |
| 4 | Cotă = capacitatea liberă a destinației minus fluxul deja pe drum spre ea, plus prognoza la sosire | [planner.ts:122](../src/quests/planner.ts#L122), [planner.ts:131–132](../src/quests/planner.ts#L131), [planner.ts:181](../src/quests/planner.ts#L181), [planner.ts:226](../src/quests/planner.ts#L226), [planner.ts:299](../src/quests/planner.ts#L299), [rules.ts](../src/quests/rules.ts) | case × rată × orizont 10–15 min − coada − cei care merg deja spre destinație (din locațiile din aplicație) [I] | impuls de 500: −8 min; impuls de 1.000: case nefolosite; scoaterea tuturor frânelor: +13–31% pierderi [M] |
| 5 | Food Corner împărțit în 3–4 grupuri de standuri, fiecare cu coada lui | [zones.ts](../src/data/zones.ts) (PR cu Sebi) sau sub-cozi interne în [engine.ts:293–295](../src/sim/engine.ts#L293) | 48 de standuri pe harta reală; împărțirea e [I] | ponturi scurte, la ~100 m; renunțarea după lungimea fiecărei cozi (Lu et al.) |
| 6 | Mixul cererii | `WANT_FOOD`, `WANT_FOOD_AFTER_SET`, `PRICE_LEI` în [params.ts](../src/sim/params.ts#L126) | 0,5 → ~0,28 [I, dedus din S Weezevent]; după set: baleiaj 0,4–0,65 [I]; mâncarea de la Berăria la 40 de lei | schimbă seara de bază; `scenario.test` (Food Corner 15–35 min) |
| 7 | După set: cei care rămân, golire treptată, drum la bar în timpul setului, reparația de la 21:45 | [engine.ts:444–471](../src/sim/engine.ts#L444), [engine.ts:333–339](../src/sim/engine.ts#L333), [engine.ts:391–398](../src/sim/engine.ts#L391); `AFTER_SET_HUNGRY`, `AFTER_SET_SPREAD_MIN`, `SET_LEAD_MIN` | `AFTER_SET_SPREAD_MIN` 4 → 15–30 [I]; cei care rămân: baleiaj 10–40% [I]; `SET_LEAD_MIN` 45–60 pentru primele rânduri [S, anecdotic] | `engine.test` (Arena < 0,15 la 23:10), `scenario.test`, vârful de la 22:00 |
| 8 | Cozi: răbdare, plecare din coadă, renunțare după lungimea vizibilă, serviciu variabil | [engine.ts:474–490](../src/sim/engine.ts#L474), [engine.ts:754–756](../src/sim/engine.ts#L754), [estimate.ts:89](../src/sim/estimate.ts#L89), [planner.ts:101–105](../src/quests/planner.ts#L101); `PATIENCE_MIN`, `PAYMENTS_PER_TILL_MIN`, `SERVICE_STEPS` | răbdare: ~8% renunță aproape imediat, mediană 8–10 min, medie 12–15 [I ancorat în S]; serviciu cu CV ≈ 1 [S]; la bar 1,0 pe minut, cu case redimensionate [S + I] | `accuracy.test` („wait within 5 min in 90%”), `engine.test` (1,5 plăți pe minut) |
| 9 | Sosiri și plecări | [engine.ts:276–286](../src/sim/engine.ts#L276), [engine.ts:737–742](../src/sim/engine.ts#L737), [estimate.ts:93–96](../src/sim/estimate.ts#L93); `START`, `ENTRY_END` | porți de la 18:00, 300–500 de oameni pe oră pe culoar [S]; ieșiri continue plus val [I]; semnal de ieșire la porți | `engine.test` 27–39, `accuracy.test` 36 și 44 |
| 10 | Scara de 100.000 | `AGENTS`, `WEIGHT`; capacitățile din [zones.ts](../src/data/zones.ts#L45); [geometry.ts:22–25](../src/sim/geometry.ts#L22); [rules.ts:45](../src/quests/rules.ts#L45); [heat-layer.tsx:14](../src/components/map2d/heat-layer.tsx#L14) | 10.000 × 10; Arena 30.000 [S]; ~500 de case [S]; raza din densitatea de 2 persoane/m² [S]; buget de puncte proporțional cu numărul de vizitatori [I] | cost ~0,5 s [M]; pică testul de buget și testul primei intervenții la 23:00 |
| 11 | Viteză dependentă de densitate și debit pe alei | [engine.ts:509–528](../src/sim/engine.ts#L509), [geometry.ts:18](../src/sim/geometry.ts#L18), `map-paths.json` | tabelul Weidmann [S]; 82 de persoane pe metru pe minut [S]; lățimile aleilor [I] | se mută sosirea de la 23:08–23:09; testele pentru alei |
| 12 | Rate de acceptare pe baza dovezilor | `PONT_ACCEPT`, `APP_SHARE`, `QUEST_ACCEPT` | pont: bază 0,3, baleiaj 0,1–0,7 [I ancorat în S]; aplicație: bază 0,25, baleiaj 0,15–0,40 [S] | azi aproape nu schimbă nimic [M]; după pașii 2–4 devin decisive, deci se arată ca o curbă |

Pașii 2–4 merg împreună, pentru că măsurătorile arată că fiecare luat separat aproape nu contează. Cotele înmulțite cu 100 nu ajută cât timp cooldown-ul blochează coada. Cooldown-ul 0 nu ajută cât timp cotele sunt mici. Iar varianta în care relaxezi tot fără prognoză dublează coada la Berăria. Combinația corectă este „ajunge la cine trebuie” plus „trimite doar cât încape la destinație, socotind și cei deja pe drum”. Asta seamănă cu impulsul de 500 de oameni, care a dat −8 minute fără să mute coada în altă parte.

Prognoza din pasul 4 nu e o licență a modelului. Aplicația vede efectiv locațiile celor care merg spre Berăria, iar decalajul dintre imaginea de moment și realitate e exact mecanismul care produce oscilații la Disney [S] ([Nirenberg et al. 2018](https://www.informs-sim.org/wsc18papers/includes/files/343.pdf)).

Pașii 5 și 6 tratează onest limita reală. Ponturile nu creează capacitate de servire, așa că scenariul cu mai multe puncte de mâncare se prezintă separat, ca **plan de capacitate pentru organizator**, nu ca efect al ponturilor. Mixul de cerere luat din Weezevent mută o parte din cerere spre băutură. Asta face barurile o destinație utilă pentru mai mulți oameni și îi scade lui Food Corner vârful de bază. Trebuie spus deschis că o parte din „câștig” vine atunci din calibrare, nu din ponturi.

Pașii 7–9 schimbă vârful însuși. Ipoteza de testat este că, odată cu oamenii care rămân după set, cu plecările din coadă și cu sosirile treptate, vârful de 31 de minute de la 23:10 devine un platou mai lung și mai jos. Valoarea ponturilor s-ar muta atunci de la „taie un vârf” la „împrăștie un platou” [I]. Pasul 12 vine la final intenționat: azi, `PONT_ACCEPT` 1 nu schimbă nimic, deci coborârea la o bază bazată pe dovezi nu „costă” nimic acum. Devine decisivă abia după ce livrarea mesajelor e reparată, și atunci se arată ca o curbă, nu ca un singur număr.

## Efectul se raportează ca minute economisite pe nopți pereche, cu interval

**Indicatorii.** Patru indicatori se pot apăra în fața unui juriu sau a unui client. Primul sunt **minutele-vizitator de coadă economisite** la Food Corner, Berăria și baruri: suma, pe minute, a celor care stau la coadă, fără minus cu intervenții, pe 23:00–23:40. Al doilea este **așteptarea medie și p90 a celor care plătesc**, pe zonă. Al treilea sunt **vânzările recuperate**: vizitatori unici pierduți fără minus cu intervenții, înmulțit cu prețul, raportate împreună cu plățile și cu vizitatorii serviți. Al patrulea este **câștigul promis față de cel realizat, pentru fiecare pont**, care ar fi prins imediat problema de la 23:06: pontul anunța „0 minute” la Berăria, iar în realitate erau 35. Destinația trebuie arătată mereu lângă sursă, iar varianta relaxată arată de ce: Food Corner pierdea cu 1.620 de vânzări mai puțin, dar Berăria pierdea cu 1.850 mai mult [M]. Pe lângă medii trebuie arătate și distribuțiile, pentru că la rezultate bimodale media singură poate înșela grav [S] ([Lee et al. 2015](https://www.jasss.org/18/4/4.html)).

**Seed-urile pereche.** Motorul face deja partea grea. Nopțile „fără” și „cu” au același seed, iar fiecare om are generatoarele lui. Asta e exact sincronizarea pe agent pe care o cere metoda numerelor aleatoare comune: aceleași extrageri pentru același om în ambele nopți [S] ([Wikipedia, variance reduction](https://en.wikipedia.org/wiki/Variance_reduction)). Rămâne de verificat generatorul global `sys`, din care se trag sumele plătite. Când intervențiile schimbă ordinea plăților, sumele se desincronizează și adaugă zgomot în diferența de lei. Mutarea lor pe generatorul fiecărui om e o reparație ieftină [I].

**Numărul de seed-uri.** Un pilot de 30 de seed-uri dă abaterea standard a diferenței. Din ea se calculează câte seed-uri trebuie pentru jumătatea de interval dorită, care scade cu √n [S] ([Lee et al. 2015](https://www.jasss.org/18/4/4.html)). Se raportează media diferenței, intervalul de încredere de 95% și cota seed-urilor în care intervenția ajută. Costul e mic [I, calculat din M]: la 20.000 de vizitatori, o noapte până la 23:40 ia ~0,2 s, deci 30 de perechi iau ~13 s. În lumea de 100.000, o noapte ia ~1 s, deci 30 de perechi iau ~1 minut. Un singur seed e o demonstrație, nu un rezultat.

**Doza și răspunsul.** Efectul se arată pe o curbă: acceptarea pontului între 0,1 și 0,7, cota celor cu aplicația între 0,15 și 0,40, cu pragul de la care ponturile încep să merite. Acceptarea de bază de 0,3 e o ipoteză ancorată în studiile de teren: la Stockholm, ~25% dintre pasageri au observat și au găsit utilă informația despre aglomerare, iar comportamentul s-a mutat cu 4,3 puncte procentuale [I ancorat în S] ([Zhang et al. 2017](https://link.springer.com/article/10.1007/s12469-016-0150-y)). Cota de 0,25 vine din acoperirea tipică a notificărilor la un festival, după un furnizor [S, furnizor] ([Crowd Connected](https://www.crowdconnected.com/downloads/Using%20Push%20Notifications%20for%20Emergency%20and%20Safety%20Communication%20by%20Crowd%20Connected.pdf)). Pe un festival american, locațiile au acoperit ~32% din participanți [S] ([UCL](https://discovery-pp.ucl.ac.uk/1556510/1/GISRUK%20-%20Luis%20Mejia%20V4.pdf)).

Curba nu trebuie să fie monotonă. Într-o simulare de ghidare a pasagerilor la metrou, aglomerarea s-a rezolvat de la ~20% oameni care urmează indicațiile, iar ascultarea totală a dat timpi mai proști decât cea parțială [S] ([PMC9651580](https://pmc.ncbi.nlm.nih.gov/articles/PMC9651580/)). Analiza de sensibilitate începe cu un parametru pe rând, apoi trece la screening Morris [S] ([ten Broeke et al. 2016](https://www.jasss.org/19/1/5/5.pdf)), pe acceptarea pontului, cota celor cu aplicația, rata quest-urilor, cooldown, rata de servire, răbdare și `WEIGHT`.

**Proba de bun-simț.** Cota tuturor vizitatorilor redirecționați ar trebui să rămână de câteva procente, ca pe teren:

| Intervenție pe teren | Efect măsurat |
|---|---|
| Stockholm, informație despre aglomerarea vagoanelor | 4,3 puncte procentuale [S] |
| Singapore, INSINC (puncte și recompense) | 8–15% din călătorii mutate în afara orelor de vârf [S] ([CSC Ethos](https://knowledge.csc.gov.sg/ethos-issue-12/governance-through-adaptive-urban-platforms-the-insinc-experiment/)) |
| Londra 2012, campania de management al cererii | −5% din cererea de fond [S] ([TfL](https://content.tfl.gov.uk/olympic-legacy-personal-travel-report.pdf)) |

Azi, quest-urile mută 680–810 vizitatori din 20.000, adică 3,4–4%, deci în bandă. Ponturile mută 0,25–0,6% [M]. Dacă un model reparat ar arăta peste 10% din tot publicul mutat de ponturi, rezultatul ar trebui suspectat, nu sărbătorit.

**Calibrarea serii fără intervenții.** Înainte de ponturi, seara de bază trebuie comparată cu câteva tipare independente [I, după S]: o cotă a publicului la headliner de 30–50% din cei prezenți, o creștere a vânzărilor la bar cu 30–45 de minute înainte de scena principală, ~50% din încasările barului în cele 2 ore din jurul vârfului ([Ticket Fairy](https://www.ticketfairy.com/tools/bar-revenue-calculator), furnizor) și o așteptare trăită la vârf de ordinul celor 19 minute declarate în sondaj. Abia după ce seara fără intervenții trece aceste verificări are sens să măsori ce adaugă ponturile peste ea.

**Prezentarea.** O prezentare onestă începe cu un tabel al presupunerilor, cu valoare, interval și sursă pentru fiecare, continuă cu diferența pe seed-uri pereche și intervalul ei de încredere, apoi cu curba în funcție de acceptare. Se încheie cu un panou „ce poate merge prost”: oamenii care se îngrămădesc toți la locul indicat de pont, ghidarea care se întoarce împotriva ei de la ~35% ghidați, oscilațiile din cauza întârzierii datelor și respingerea mesajelor cu reclamă evidentă ([Crowd Connected](https://www.crowdconnected.com/downloads/Using%20Push%20Notifications%20for%20Emergency%20and%20Safety%20Communication%20by%20Crowd%20Connected.pdf), furnizor). La final vine planul de validare cu date reale: scanări la porți pe sfert de oră, plăți pe bar pe sfert de oră și locații din aplicație, care ar confirma sau infirma fiecare presupunere din tabel.

## Concluzie

Eșecul pontului citat spune mai mult despre politica de trimitere a mesajelor decât despre puterea de convingere a ponturilor. Când toți acceptă sau toți au aplicația, rezultatul măsurat nu se schimbă. Asta mută întrebarea de la „cât de convingător e mesajul” la „cine îl primește, când și cu ce prognoză”. Acestea sunt decizii de produs pe care NIBIRU le controlează direct: prioritatea ponturilor față de quest-uri, cotele legate de casele libere și prognoza care ține cont de cei deja pe drum. Un efect obținut așa poate fi apărat, pentru că nu se sprijină pe nicio rată umflată.

Al doilea câștig e mai puțin evident. Cel mai valoros rezultat cinstit al simulării s-ar putea să nu fie efectul ponturilor, ci diagnosticul de capacitate: două puncte de mâncare, lovite de același val, cu baruri care au locuri libere doar pentru cei care vor băutură. O poveste de tipul „ponturile taie câteva minute din coadă, cu interval, iar modelul arată unde lipsesc tarabele” e mai credibilă decât un efect mare. Ea transformă și limitele modelului în argument. În sfârșit, cifrele țintă de azi descriu chiar defectele modelului, de pildă Arena golită în cinci minute. Cine le apără în teste apără defectul, așa că ele trebuie măsurate din nou după fiecare pas de realism, nu reglate înapoi.
