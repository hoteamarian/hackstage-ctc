# Faza 2: estimarea din semnale

**Cine:** Marian.
**Gata când:** tot ce vede organizatorul (culorile zonelor, cifrele, cozile, heatmap-ul) și tot ce citește motorul din faza 3 vine din semnale pe care NIBIRU le-ar avea în realitate, nu din ce știe simulatorul. Testele arată cât de mult greșește estimarea față de seara simulată.

## De ce

Simulatorul știe exact unde e fiecare om. Organizatorul real nu știe. Dacă harta arată ce știe simulatorul, demo-ul promite o precizie care nu există, iar motorul din faza 3 ar decide pe date pe care NIBIRU nu le-ar avea.

Faza 2 desparte cele două lumi:
- **simulatorul** produce semnale, adică plăți, cozi numărate, declarații, scanări și locații;
- **estimarea** transformă semnalele în ce vede organizatorul.

Ce s-a întâmplat cu adevărat în seara simulată rămâne disponibil doar pentru teste și pentru raport.

## Semnalele

| Semnal | De unde vine la NIBIRU | Unde | Cât de des |
|---|---|---|---|
| Plăți | casele de marcat Festipay | baruri, Food Corner, sponsori | la fiecare plată |
| Coada numărată | o cameră deasupra cozii | baruri, Food Corner | o dată pe minut |
| Declarația echipei | un om din echipa zonei, de pe telefon: 0, 25, 50, 75 sau 100% | scene și experiențe | la schimbare, cel puțin o dată la 10 minute |
| Scanările la porți | scannerele de bilete | intrări | la fiecare scanare |
| Locația din aplicație | aplicația NIBIRU, cu locația pornită | tot festivalul | la câteva secunde |

## Ce estimăm și cum

- **Oamenii din festival** = scanările la intrare minus ieșirile. Cifra e exactă, pentru că porțile scanează fiecare bilet. Ieșirile apar în faza 7.
- **Timpul de așteptare** = coada numărată ÷ plățile pe minut din ultimele 2 minute. Formula e cea din faza 1, doar că acum stă în estimare, nu în simulator.
- **Aglomerarea zonelor cu case de marcat:** oameni ≈ coada numărată + k × plățile pe minut. `k` spune câți oameni stau în zonă pentru fiecare cumpărător pe minut: unii mănâncă la masă, alții stau la bar sau doar se uită.
  - `k` se calibrează pe date din trecut. La NIBIRU ar veni din edițiile anterioare. La noi vine din simulare, cu alte seed-uri decât cel al demo-ului (`pnpm sim:calibrate`), ca estimarea să nu fie potrivită pe seara pe care o arătăm.
  - La sponsori nu e cameră, deci oameni ≈ k × plățile pe minut.
- **Aglomerarea scenelor și a experiențelor** e ultima declarație a echipei, cu vechimea ei: „declarat acum 6 minute”.
- **Intrările:** oameni ≈ scanările din ultimul minut × timpul petrecut la poartă.
- **Heatmap-ul** vine din locațiile celor cu aplicația, adică 40% dintre oameni, nu din toți. Fiecare punct contează cât 1 ÷ 0,4 oameni. Cu aceleași locații, motorul din faza 3 știe cine e în jurul unei zone. Crowd Connected (din sursele planului) face la fel.

## Declarațiile echipelor

**Simulate.** La fiecare zonă fără case de marcat, „echipa” declară nivelul cel mai apropiat de ce vede: 0, 25, 50, 75 sau 100%.
- Declară când nivelul s-a schimbat și au trecut cel puțin 5 minute de la ultima declarație. Oricum declară măcar o dată la 10 minute.
- În 10% din declarații greșește cu un nivel, cum ar face un om care estimează din ochi.

**Ecranul.** Pe pagina organizatorului apare secțiunea „Declarații”:
- pentru fiecare zonă: ultima declarație, de cine și când;
- cinci butoane, ca organizatorul să poată declara în locul echipei, de exemplu „Central Stage: aproape goală”;
- o declarație manuală ține 10 minute, apoi revin cele simulate.

Într-un produs real, ecranul ar fi pe telefonul echipei. În demo îl punem pe pagina organizatorului, ca totul să stea pe un singur ecran.

## Ce se schimbă în cod

| Fișier | Schimbarea |
|---|---|
| `src/sim/engine.ts` | Produce semnalele: `signals()` dă plățile pe minut, cozile numărate, declarațiile, scanările la porți și locațiile celor cu aplicația. Fostul `snapshot()` devine `truth()`, folosit doar de teste și de raport. Apare `declare(zoneId, level)` pentru declarațiile manuale. Fiecare om primește la intrare `hasApp` (40%). |
| `src/sim/estimate.ts` | Funcție fără efecte: `estimate(signals, calibration)` dă rezumatul pentru store. Pentru fiecare zonă: `people`, `load`, `waitMin`, sursa și momentul ultimului semnal. |
| `src/sim/calibration.ts` | Valorile `k` pe zone, generate de `pnpm sim:calibrate` din seed-urile 101–110, cu data și metoda în comentariu. |
| `src/sim/runner.ts` | Store-ul primește `estimate(...)`, nu adevărul. |
| `src/components/map2d/heat-layer.tsx` | Desenează doar oamenii cu aplicația, fiecare cu greutatea 2,5. |
| `src/components/organizer/zone-list.tsx` | Coloana „Sursă”: „plăți și cameră”, „plăți”, „echipa, acum 4 min”, „porți”. |
| `src/components/organizer/declarations.tsx` | Secțiunea „Declarații”. |
| `scripts/sim.report.ts` | Coloane cu estimarea lângă adevăr, pentru Food Corner și Central Stage. |

**În contractul cu Sebi**, `ZoneState` primește două câmpuri:
- `source`: `"pos"`, `"declared"` sau `"gates"`;
- `updatedAt`: minutul ultimului semnal.

`people`, `load` și `waitMin` rămân la fel, deci nimic din ce citește Sebi nu se strică.

## Testele

**Estimarea, pe semnale scrise de mână** (`test/estimate.test.ts`):
- formula lui Little;
- formula cu `k`;
- nivelul și vechimea declarațiilor;
- oamenii din festival, din scanări.

**Precizia, pe seed-ul demo-ului,** pe care calibrarea nu l-a folosit (`test/accuracy.test.ts`). Verificăm la fiecare 5 minute, între 21:00 și 23:30:
- la zonele cu case de marcat, estimarea greșește cu cel mult 15% din capacitate în 90% din momente;
- la zonele declarate, estimarea greșește cu cel mult un nivel (25%) în 90% din momente;
- oamenii din festival sunt exacți.

**Declarațiile:**
- au doar cele cinci niveluri;
- nu vin mai des de o dată la 5 minute, în afară de cele manuale;
- o declarație manuală ține 10 minute.

**Heatmap-ul:** doar cei cu aplicația sunt desenați, adică 35–45% dintre oameni.

**Scenariul** rămâne pe adevăr (`truth()`), pentru că descrie ce se întâmplă, nu ce vede organizatorul. Primește un test nou: la 23:10, organizatorul vede vârful. Estimarea pentru Food Corner e roșie, iar coada estimată e de 15–30 de minute.

## Ce nu intră

- Scanările indiciilor de la scene, ca semnal în plus. Vin în faza 3, odată cu quest-urile.
- Ieșirile prin porți. Vin în faza 7, odată cu plecarea.
