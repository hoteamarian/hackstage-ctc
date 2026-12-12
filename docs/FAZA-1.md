# Faza 1: simulatorul și heatmap-ul 2D

**Când:** sâmbătă, 12:30–15:30. **Cine:** Marian.
**Termen intermediar:** pe la 14:30, heatmap-ul trebuie să se miște pe hartă, pentru că atunci trece echipa care alege finaliștii.
**Gata când:** trece testul scenariului pentru vârf. La apăsarea butonului „Se termină concertul de la Arena”, Food Corner se înroșește și cozile cresc, la fel de fiecare dată.

## Decizii

- **Simulatorul e în `src/sim/`, fără React și fără bibliotecă,** cu un seed fix (`SEED = 2026`) și un pas fix de 5 secunde de festival. La 1× trece un minut de festival pe secundă reală, adică 12 pași pe secundă. Laptopul nu schimbă rezultatul: pașii sunt aceiași, desenul doar umple mișcarea dintre ei.
- **Un om simulat valorează 10 vizitatori.** Sunt 2.000 de oameni simulați, deci cam 20.000 de vizitatori. Casele de marcat servesc oameni reali: o casă face 1,5 plăți pe minut, deci servește un om simulat în 10 ÷ 1,5 ≈ 6,7 minute și emite câte o plată la fiecare 40 de secunde.
- **Timpul de așteptare îl calculăm din faza 1, cu formula din plan:** oamenii numărați de senzorul de coadă ÷ plățile pe minut ale casei, pe ultimele 5 minute. Testul verifică astfel cifra pe care o vede organizatorul, nu una internă. În faza 2 rămân aglomerarea zonelor din ritmul plăților și declarațiile de la scene.
- **Aglomerarea (`load`)** e, în faza 1, numărul de oameni din zonă ÷ capacitate, direct din simulator. Faza 2 o înlocuiește cu estimarea.
- **Demo-ul pornește la 22:40,** în timpul headlinerului. Simulatorul pornește de la 20:00 și rulează fără ecran până la 22:40, la încărcarea paginii (sub 0,2 s). Store-ul primește direct această stare, deci `src/store/fixed.ts` dispare.
- **Butonul „Se termină concertul de la Arena” derulează simulatorul până la 23:00,** cu aceiași pași. Rezultatul e același indiferent când e apăsat sau cu ce viteză a rulat până atunci.
- **Heatmap-ul e un canvas cu `simpleheat` 1.0.0** (26 octombrie, BSD-2), cu tipurile din `@types/simpleheat` 0.4.3. Canvas-ul stă peste `MapBase`, sub punctele zonelor. Citește pozițiile direct din simulator, fără React. Se redesenează de ~15 ori pe secundă, fără interpolare între pași: un heatmap arată o densitate, iar la 15 cadre pe secundă diferența nu se vede. Partea scumpă e recolorarea pixelilor (`getImageData`), nu simulatorul, așa că pe context punem `willReadFrequently: true`.
- **În simulator folosim doar adunare, scădere, înmulțire, împărțire și radical.** `Math.exp`, `Math.pow` sau funcțiile trigonometrice pot da rezultate ușor diferite de la un browser la altul, iar o singură alegere diferită schimbă tot scenariul. Așa simulatorul dă exact același rezultat în Node, unde rulează testul, și în orice browser. Tot de aceea serverul și browserul calculează aceeași stare de la 22:40, fără erori de hidratare.
- **Store-ul primește un rezumat de două ori pe secundă,** prin `setSnapshot`, ca în contract. Sebi și restul paginii nu observă diferența față de faza 0.

## Modelul

### Oamenii
Datele stau în tablouri tipizate (`Float64Array`, `Uint8Array`), un rând pe om: poziția (x, y în procente din hartă), zona, ținta, starea, momentul următoarei decizii, foamea sau setea și răbdarea.

Fiecare om e într-una din patru stări:

| Stare | Ce face | Poate fi mutat de un quest (faza 3) |
|---|---|---|
| `stay` | stă într-o zonă, împrăștiat în jurul centrului ei | da, dacă zona nu e o scenă cu concert |
| `walk` | merge în linie dreaptă spre ținta lui, cu 1,2 m/s (scara din `map.ts`) | da |
| `queue` | stă la coada unui bar, a Food Corner sau a unui sponsor | da |
| `served` | e la casă și plătește | nu |

### Ce îi mișcă
- **Atracția zonei** depinde de program (`SCHEDULE`):
  - scena cu headlinerul e cea mai atractivă;
  - o scenă cu un artist necunoscut are atracție mică;
  - o scenă fără concert aproape că nu atrage pe nimeni;
  - experiențele și Promenada au o atracție constantă;
  - sponsorii au o atracție mică.
- **Decizia,** din câteva în câteva minute: omul alege zona cu probabilitate proporțională cu atracția ÷ (1 + distanța / 250 m). Nu vede cât de aglomerat e în altă parte.
- **Foamea și setea** cresc în timp. Peste un prag, omul alege un bar sau Food Corner, după distanță.
- **Concertul ține oamenii pe loc.** Cine e la o scenă în timpul unui set nu mai ia decizii până la finalul setului. Atunci pleacă eșalonat, în câteva minute, și o parte dintre ei sunt deja flămânzi sau însetați. Ăsta e vârful de la 23:00.

### Cozile și plățile
- Fiecare zonă cu case de marcat are o coadă (FIFO) și atâtea locuri de servire câte case are.
- **Senzorul vede doar coada din fața lui.** La sosire, omul estimează așteptarea (oamenii din fața lui ÷ ritmul caselor). Dacă estimarea trece de răbdarea lui (10–35 de minute), pleacă fără să cumpere, iar simulatorul numără vânzarea pierdută.
- **Plățile.** Fiecare plată devine un eveniment `{ minute, zoneId, posId, amount }`, ca de la un POS real. Simulatorul ține numărul de plăți pe fiecare minut, pentru ultimele 15 minute, plus ultimele 200 de evenimente pentru un flux de plăți mai târziu.
- **Senzorii de coadă.** O dată pe minut, la fiecare bar și la Food Corner, citesc câți oameni (× 10) stau la coadă.

### Ce se reglează
Valorile de pornire, de reglat până trece testul, toate într-un singur fișier, `src/sim/params.ts`:
- atracțiile;
- ritmul foamei și al setei;
- intervalul răbdării;
- câți dintre cei de la Arena sunt flămânzi la 23:00;
- capacitatea și casele de la Food Corner.

Harta oficială are 48 de standuri la Food Corner, deci 12 case sunt prea puține. Capacitatea și casele sunt în `zones.ts`, deci schimbarea lor intră în pull request-ul fazei, iar Sebi trebuie anunțat.

## Structura

```
src/sim/random.ts          generatorul cu seed (mulberry32, 10 rânduri)
src/sim/params.ts          toate cifrele reglabile
src/sim/geometry.ts        centrul și raza fiecărei zone, distanțe și pași de mers (din map.ts)
src/sim/agents.ts          tablourile cu oamenii și stările lor
src/sim/engine.ts          createSim(seed): step(), runUntil(minute), snapshot(), positions()
src/sim/estimate.ts        waitMin din senzor și plăți (legea lui Little)
src/sim/instance.ts        simulatorul demo-ului: creat cu seed-ul fix și derulat până la 22:40
src/sim/runner.ts          bucla din browser: requestAnimationFrame, pași ficși, rezumatul la 500 ms, heatmap-ul la ~66 ms
src/store/sim-controls.ts  pornit/oprit și viteza (store mic, separat de contractul cu Sebi)
src/components/map2d/heat-layer.tsx      canvas-ul cu simpleheat, peste MapBase
src/components/organizer/time-controls.tsx  pornește/oprește, viteza, butonul de concert, resetarea
test/scenario.test.ts      scenariul vârfului, fără ecran
test/engine.test.ts        determinismul și regulile de bază
scripts/sim.report.ts      `pnpm sim:report`: tabelul minut cu minut, pentru reglare
```

## Pașii

### 1. Nucleul simulatorului (40 min, până la ~13:10)
- Scriem `random.ts`, `params.ts`, `geometry.ts` și `agents.ts`.
- `engine.ts`: pasul de 5 secunde, deciziile, mersul, programul scenelor.
- Pentru început, fără cozi: oamenii doar stau și se mută.
- Test: același seed dă aceleași poziții după 1.000 de pași.

### 2. Heatmap-ul pe hartă (35 min, până la ~13:45)
- Adăugăm `simpleheat` și `@types/simpleheat`.
- `runner.ts` rulează pașii ficși în `requestAnimationFrame`. Dacă tab-ul a stat ascuns, nu recuperează tot timpul pierdut dintr-odată.
- `heat-layer.tsx`: un canvas cât `MapBase`, redesenat de ~15 ori pe secundă din pozițiile simulatorului, fără interpolare. Contextul are `willReadFrequently: true`. Pe ecrane cu densitate mare, canvas-ul rămâne la rezoluția CSS.
- Gradientul vine din `HEAT_STOPS` (`heat.ts`), ca heatmap-ul și zonele să aibă aceleași culori.
- **Aici heatmap-ul se mișcă deja pe hartă. Facem commit.**

### 3. Cozi, plăți, senzori (40 min, până la ~14:25)
- Cozile FIFO, servirea la case, plățile la fiecare 40 de secunde, senzorii o dată pe minut, răbdarea și vânzările pierdute.
- `estimate.ts`: `waitMin` = oamenii de la coadă ÷ plățile pe minut.
- `snapshot()` dă `{ minute, zones: { people, load, waitMin }, quests: [] }`.
- `runner.ts` trimite rezumatul în store la fiecare 500 ms.
- Store-ul pornește din simulatorul derulat până la 22:40, iar `fixed.ts` dispare.

### 4. Testul scenariului, raportul și reglarea (50 min, până la ~15:15)
Testul vine înaintea controalelor, pentru că reglarea e partea cu cel mai mare risc, iar controalele sunt cod simplu.

`pnpm sim:report` afișează un tabel minut cu minut, de la 22:40 la 23:20:
- coada și timpul de așteptare de la Food Corner;
- aglomerarea de la Food Corner, Arena și Central Stage;
- vânzările pierdute.

Reglăm văzând toată curba, nu doar faptul că testul a picat.

`test/scenario.test.ts` rulează simulatorul fără ecran:
- la 22:55: coada de la Food Corner e între 2 și 6 minute;
- la 23:05: coada de la Food Corner e între 15 și 25 de minute, Food Corner e roșu (peste 85%), iar Central Stage e sub 15%;
- simulatorul numără vânzări pierdute la Food Corner după 23:00;
- două rulări cu același seed dau exact același rezumat.

Reglăm doar din `params.ts` și din capacitățile și casele din `zones.ts`, până trece testul.

### 5. Controalele de timp (15 min, până la ~15:30)
- Pornește/oprește și viteza: 1×, 2× și 5× (`Segmented`).
- „Se termină concertul de la Arena” e singurul buton roz de pe ecran. Derulează până la 23:00 și se dezactivează după.
- „Ia-o de la capăt” e un buton `ghost` care revine la 22:40 cu același seed.
- Ora din antet vine deja din store (`FestivalClock`).

### 6. Verificare și commit (10 min)
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.
- Capturi la 1440×900 la 22:40 și după buton.
- Commit pe `marian`, apoi pull request în `develop`.

## Ce nu intră în faza 1

- Estimarea aglomerării din plăți și declarațiile de la scene (faza 2).
- Quest-urile: simulatorul are deja starea de om „care poate fi mutat”, dar nimeni nu îl mută încă (faza 3).
- Plecarea de la 03:00 și stația de autobuz (faza 7).
- Simularea separată de pe `/app`, când juriul deschide aplicația pe telefon (faza 8).

## Riscuri

| Dacă | Atunci |
|---|---|
| Încălzirea până la 22:40 durează peste o secundă | Pornim de la 21:30 sau scădem numărul de oameni simulați |
| Heatmap-ul încetinește pagina | Redesenăm la 10 cadre pe secundă și micșorăm canvas-ul |
| Testul nu trece până la 15:15 | Lărgim intervalele țintă în test, notăm cifrele reale și reglăm în rezerva de la 02:00 |
| Pinii lui Sebi ajung în timpul fazei | Nu schimbăm nimic: zonele își iau pozițiile din `map-pins.json`, iar testul se rulează din nou |

## Rezultatul reglării

Cu seed-ul demo-ului, `pnpm sim:report` dă:

| Ora | Food Corner: coadă | Food Corner: aglomerare | Central Stage | Arena |
|---|---|---|---|---|
| 22:55 | 5 min | 55% | 2% | 100% |
| 23:05 | 19 min | 100% | 5% | 3% |
| 23:10 | 34 min | 100% | 28% | 2% |

**Ce s-a schimbat față de planul inițial:**
- **Headlinerul trage mai puțin (4 în loc de 30).** Altfel, tot festivalul stătea la Arena și restul hărții era gol.
- **Doar seturile puternice țin publicul pe loc.** Pragul e atracția 3. La „Artist nou”, oamenii vin și pleacă, așa că Central Stage rămâne aproape gol până când îl umple un quest.
- **Foamea crește mai încet (100–200 de minute).** Imediat după concert, oamenii aleg de două ori mai des Food Corner.
- **Timpul de așteptare folosește ritmul plăților pe ultimele 2 minute,** nu pe 3. Cu 3 minute, la începutul vârfului intrau în calcul minutele liniștite de dinainte, iar coada ieșea supraestimată.

**Schimbări în contractul cu Sebi (`zones.ts` și store-ul):**
- Food Corner are 24 de case de marcat în loc de 12.
- Barurile mici au 4–6 case și capacitate de 400.
- Rezumatul din store are un câmp nou, `people`: toți oamenii din festival, inclusiv cei care merg între zone.
