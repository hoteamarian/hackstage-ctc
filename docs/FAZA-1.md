# Faza 1: simulatorul și heatmap-ul 2D

**Cine:** Marian.
**Gata când:** trece testul scenariului pentru vârf. La apăsarea butonului „Se termină concertul de la Arena”, Food Corner se înroșește și cozile cresc, la fel de fiecare dată.

## Decizii

- **Simulatorul e în `src/sim/`, fără React și fără bibliotecă,** cu un seed fix (`SEED = 2026`) și un pas fix de 5 secunde de festival. La 1× trece un minut de festival pe secundă reală, adică 12 pași pe secundă. Laptopul nu schimbă rezultatul: pașii sunt aceiași, desenul doar îi afișează.
- **În simulator folosim doar adunare, scădere, înmulțire, împărțire și radical.** `Math.exp`, `Math.pow` sau funcțiile trigonometrice pot da rezultate ușor diferite de la un browser la altul, iar o singură alegere diferită schimbă tot scenariul. Generatorul de numere aleatoare (mulberry32) folosește doar operații pe numere întregi. Așa simulatorul dă același rezultat în Node, unde rulează testele, și în browser. Serverul și browserul calculează aceeași stare de la 22:40, deci pagina se hidratează fără nepotriviri (verificat).
- **Un om simulat valorează 10 vizitatori.** Sunt 2.000 de oameni simulați, deci 20.000 de vizitatori. O casă de marcat face 1,5 plăți pe minut: servește un om simulat în 10 ÷ 1,5 ≈ 6,7 minute și emite câte o plată la fiecare 40 de secunde.
- **Timpul de așteptare se calculează deja în faza 1, cu formula din plan:** oamenii numărați de senzorul de coadă ÷ plățile pe minut ale caselor, pe ultimele 2 minute. Testul verifică cifra pe care o vede organizatorul. În faza 2 rămân aglomerarea zonelor din ritmul plăților și declarațiile de la scene.
- **Aglomerarea (`load`)** e, în faza 1, numărul de oameni din zonă ÷ capacitate, direct din simulator. Faza 2 o înlocuiește cu estimarea.
- **Demo-ul pornește la 22:40,** în timpul headlinerului. Simulatorul rulează fără ecran de la 20:00 până la 22:40 la încărcarea paginii, în 30–70 ms. Store-ul pornește direct din această stare.
- **Butonul „Se termină concertul de la Arena” derulează simulatorul până la 23:00,** cu aceiași pași. Rezultatul e același indiferent când e apăsat sau cu ce viteză a rulat până atunci.
- **Heatmap-ul e un canvas cu `simpleheat` 1.0.0** (26 octombrie, BSD-2). Versiunea asta e o clasă cu tipurile incluse și cere singură contextul canvas-ului cu `willReadFrequently`. Canvas-ul stă peste `MapBase`, sub punctele zonelor. Citește pozițiile direct din simulator, fără React, și se redesenează de ~15 ori pe secundă. Un heatmap arată o densitate, deci mai des nu s-ar vedea, iar partea scumpă e recolorarea pixelilor.
- **Store-ul primește un rezumat de două ori pe secundă,** prin `setSnapshot`, ca în contract.

## Modelul

### Unde poate fi un om
Datele stau în tablouri tipizate, un rând pe om. Fiecare om e într-una din stările de mai jos:

| Stare | Ce face | În ce zonă e numărat | Poate fi mutat de un quest (faza 3) |
|---|---|---|---|
| `STAY` într-o zonă | stă într-o zonă, împrăștiat în jurul centrului ei | în zona lui | da, dacă nu e la o scenă cu un set care îl ține |
| `STAY` pe alei | se plimbă: stă în spațiul deschis dintre zone (alei, peluze) | în niciuna | da |
| `WALK` | merge în linie dreaptă spre ținta lui, cu 1,2 m/s (scara din `map.ts`) | în niciuna | da |
| `QUEUE` | stă la coada unui bar, a Food Corner sau a unui sponsor | în zona cozii | da |
| `SERVED` | e la casă și plătește | în zona casei | nu |

Toate trecerile dintre stări folosesc o singură funcție, `place()`, care ține la zi numărul de oameni din fiecare zonă. Testele verifică după fiecare sfert de oră că numărul ținut așa e egal cu numărătoarea făcută de la zero.

### Ce îi mișcă
- **Atracția zonei** depinde de program (`SCHEDULE`):
  - headlinerul atrage cel mai mult, iar un artist nou foarte puțin;
  - o scenă fără concert aproape că nu atrage pe nimeni;
  - Promenada, Berăria, parcul și muzeul au o atracție constantă;
  - sponsorii au o atracție mică.
- **Decizia,** din câteva în câteva minute: omul alege o zonă cu probabilitate proporțională cu atracția ÷ (1 + distanța / 250 m), sau o plimbare pe alei.
- **Capacitatea.** Cine ajunge la o zonă plină se întoarce și alege altceva, dar nu din nou aceeași zonă. Cozile pot depăși zona, pentru că se întind afară. Așa Arena nu trece de 12.000 de oameni, iar „plină” înseamnă cu adevărat plină.
- **Foamea și setea** cresc în timp. Peste un prag, omul alege un bar sau Food Corner, după preferință și distanță. Imediat după un set, alege de două ori mai des mâncarea.
- **Un set puternic ține oamenii pe loc** (atracție de cel puțin 3). Cine e la scenă cu 20 de minute înainte de set și până la final nu mai ia decizii. La final pleacă eșalonat, în 4 minute, iar jumătate dintre ei vor să mănânce sau să bea. Dacă pe aceeași scenă începe alt set puternic, rămân. Ăsta e vârful de la 23:00. La „Artist nou”, oamenii vin și pleacă.

### Cozile și plățile
- **Fiecare zonă cu case de marcat** are o coadă (FIFO) și atâtea locuri de servire câte case are.
- **Omul vede doar coada din fața lui.** La sosire, estimează așteptarea: oamenii din fața lui ÷ ritmul caselor. Dacă estimarea trece de răbdarea lui (10–35 de minute), pleacă fără să cumpere, iar simulatorul numără vânzarea pierdută. Fiecare încercare abandonată contează.
- **Plățile.** Fiecare plată devine un eveniment `{ minute, zoneId, posId, amount }`, ca de la un POS real. Simulatorul ține plățile pe fiecare minut, pentru ultimele 15 minute, plus ultimele 200 de evenimente.
- **Senzorii de coadă.** O dată pe minut, la fiecare bar și la Food Corner, citesc câți oameni stau la coadă.

### Casele de marcat, calculate din cerere
Fiecare zonă din model reprezintă o parte mare a hărții oficiale. De exemplu, Food Corner înseamnă cele 48 de standuri. De aceea, casele unei zone sunt toate casele din partea ei de hartă.

| | Calcul |
|---|---|
| Cererea | 20.000 de vizitatori cumpără în medie o dată la 180 de minute: ~110 cumpărări pe minut. |
| Capacitatea | Barurile și Food Corner au 96 de case × 1,5 = 144 de cumpărări pe minut. |

Într-o seară obișnuită, cozile sunt deci scurte. Numai o mulțime care pleacă dintr-odată de la un set le copleșește.

| Zona | Case |
|---|---|
| Food Corner | 40 |
| Berăria | 16 |
| Fiecare bar mic | 10 |
| Sponsorii | 3, 2 și 2 |

La standurile sponsorilor cumpără doar un sfert dintre vizitatori: ceilalți doar se uită sau încearcă ceva gratuit.

Toate cifrele reglabile sunt în `src/sim/params.ts`. Capacitățile și casele sunt în `src/data/zones.ts`.

## Structura

```
src/sim/random.ts          generatorul cu seed (mulberry32)
src/sim/params.ts          toate cifrele reglabile, cu motivul fiecăreia
src/sim/geometry.ts        distanțe în metri, raza zonelor, puncte aleatoare într-o zonă
src/sim/engine.ts          createSim(seed): step(), runUntil(), snapshot(), stats(), sensor(), positions(), payments()
src/sim/instance.ts        simulatorul demo-ului: seed-ul fix, derulat până la 22:40
src/sim/runner.ts          bucla din browser: pași ficși în requestAnimationFrame, rezumatul la 500 ms
src/store/sim-controls.ts  pornit/oprit și viteza (store separat de contractul cu Sebi)
src/components/map2d/      harta organizatorului: heatmap-ul (heat-layer) și zonele (zones-layer) peste MapBase
src/components/organizer/time-controls.tsx  pornește/oprește, viteza, butonul de concert, „Ia-o de la capăt”
test/engine.test.ts        regulile simulatorului
test/scenario.test.ts      vârful după headliner, cu seed-ul demo-ului și cu încă 5 seed-uri
scripts/sim.report.ts      `pnpm sim:report`: seara minut cu minut și banii pe zone
```

`pnpm sim:report` arată implicit intervalul 22:40–23:20. Pentru alt interval: `REPORT_FROM=23:00 REPORT_TO=23:45 pnpm sim:report`.

## Testele

**Regulile simulatorului** (`test/engine.test.ts`):
- același seed dă exact aceeași seară, iar alt seed dă alta;
- toată lumea intră până la 21:45 și rămâne pe hartă;
- fiecare om e numărat într-o singură zonă, sau în niciuna cât merge ori se plimbă;
- nicio scenă și nicio experiență nu primește mai mulți oameni decât încap;
- nicio casă nu încasează mai repede decât poate;
- senzorii citesc o dată pe minut exact oamenii de la coadă;
- publicul headlinerului rămâne până la finalul setului și pleacă după.

**Scenariul** (`test/scenario.test.ts`), cu seed-ul demo-ului și cu seed-urile 1–5:
- în timpul headlinerului, Arena e plină, iar coada de la Food Corner e scurtă (cel mult 5 minute);
- la 23:10, Food Corner e roșu, cu o coadă de 15–30 de minute;
- Central Stage rămâne sub 20% până la 23:30, fără quest;
- după 23:00, Food Corner pierde vânzări din cauza cozii;
- două rulări dau exact același rezumat.

**De ce 23:10 și nu 23:05, ca în planul inițial.** De la Arena până la Food Corner sunt 230 m, adică peste 3 minute de mers. Mulțimea pleacă eșalonat, în 4 minute. Valul ajunge deci între 23:05 și 23:08. La 23:05, coada abia începe (6 minute).

## Rezultatul, cu seed-ul demo-ului

| Ora | Food Corner: coadă | Food Corner: aglomerare | Central Stage | Arena |
|---|---|---|---|---|
| 22:55 | 0 min | 21% | 4% | 100% |
| 23:05 | 6 min | 100% | 4% | 8% |
| 23:10 | 27 min | 100% | 12% | 2% |
| 23:20 | 16 min | 100% | 12% | 1% |
| 23:30 | 12 min | 100% | 16% | 2% |

În timpul headlinerului, 12.000 de oameni sunt la Arena și 4.000–5.000 se plimbă pe alei. Imediat după set, pe alei ajung până la 13.000.

## Pentru faza 3

**Fără quest, coada de la Food Corner scade singură:** 27 de minute la 23:10, 16 la 23:20 și 10 la 23:25. Ținta din plan, „la 15 minute după quest, coada de la Food Corner e sub 8 minute”, s-ar putea atinge aproape fără quest. Testul fazei 3 trebuie deci să compare aceeași seară, cu același seed, cu și fără intervenții. Intervențiile trebuie să facă o diferență clară: coada mai scurtă, Central Stage peste 40% față de sub 20% și mai puține vânzări pierdute.

**Cine poate fi mutat și cu ce:** cei din jurul unei cozi lungi primesc un pont spre un loc de același fel cu coadă mai scurtă, iar cei care se plimbă pe alei sau ies de la un set primesc un quest spre o scenă sau un sponsor (`docs/PLAN.md`, „Motorul: ponturi și quest-uri”). Cei aflați la o scenă în timpul unui set puternic nu primesc nimic.

## Ce nu intră în faza 1

- Estimarea aglomerării din plăți și declarațiile de la scene (faza 2).
- Quest-urile (faza 3).
- Plecarea de la 03:00 și stația de autobuz (faza 7).
- Simularea separată de pe `/app`, pentru juriu (faza 8).

## Ce s-a schimbat în contractul cu Sebi

- **`zones.ts`:** casele de marcat sunt calculate din cerere, ca mai sus. Barurile mici au capacitatea de 400 de oameni.
- **Store-ul:** rezumatul are un câmp nou, `people`, cu toți oamenii din festival, inclusiv cei care merg sau se plimbă.
