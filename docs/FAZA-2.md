# Faza 2: estimarea din semnale

**Cine:** Marian.
**Gata când:** tot ce vede organizatorul (culorile zonelor, cifrele, cozile, heatmap-ul) și tot ce citește motorul din faza 3 vine din semnale pe care NIBIRU le-ar avea în realitate, nu din ce știe simulatorul. Testele arată cât de mult greșește estimarea față de seara simulată.

## De ce

Simulatorul știe exact unde e fiecare om. Organizatorul real nu știe. Dacă harta arată ce știe simulatorul, demo-ul promite o precizie care nu există, iar motorul din faza 3 ar decide pe date pe care NIBIRU nu le-ar avea.

Faza 2 desparte cele două lumi:
- **simulatorul** produce semnale, prin `signals()`;
- **estimarea** transformă semnalele în ce vede organizatorul, prin `estimate()`;
- **ce s-a întâmplat cu adevărat** (`truth()`) rămâne doar pentru teste și pentru raport.

## Semnalele

| Semnal | De unde vine la NIBIRU | Unde | Cât de des |
|---|---|---|---|
| Plăți | casele de marcat Festipay | baruri, Food Corner, sponsori | la fiecare plată |
| Coada numărată | o cameră deasupra cozii | baruri, Food Corner | continuu |
| Scanările la porți | scannerele de bilete | intrări | la fiecare scanare |
| Locația din aplicație | aplicația NIBIRU, cu locația pornită | tot festivalul | la câteva secunde |
| Declarația echipei | un om din echipa zonei, de pe telefon: 0, 25, 50, 75 sau 100% | scene și experiențe | la schimbare, cel puțin o dată la 10 minute |

În simulare, fiecare om simulat înseamnă 10 vizitatori. Pentru fiecare dintre ei, aplicația e pornită cu probabilitatea de 40%. Așa, eșantionul văzut de aplicație are variația pe care ar avea-o în realitate.

## Ce estimăm și cum

- **Oamenii din festival** sunt scanările la porți. Cifra e exactă. Ieșirile apar în faza 7.
- **Aglomerarea fiecărei zone** = vizitatorii pe care aplicația îi arată în zonă ÷ ponderea vizitatorilor pe care îi vede aplicația. Ponderea e măsurată și ea, nu presupusă: cei cu locația pornită ÷ scanările la porți.
- **Timpul de așteptare** = coada numărată de cameră ÷ plățile pe minut din ultimele 2 minute (legea lui Little). Înainte de prima plată se folosește ritmul maxim al caselor.
- **Heatmap-ul** vine din locațiile din aplicație. Fiecare punct are greutatea dată de pondere.
- **Declarațiile echipelor** apar lângă estimare, ca verificare umană. O declarație a organizatorului înlocuiește estimarea zonei timp de 10 minute.

## Ce am aflat pe parcurs: plățile nu numără oamenii

Planul inițial estima aglomerarea zonelor cu case de marcat din plăți: coada + k × plățile pe minut, cu `k` calibrat pe alte seed-uri. Testul de precizie a arătat că nu merge. Plățile numără cumpărătorii, iar la Berăria și la standurile sponsorilor mulți oameni stau fără să cumpere.

| Zona | Estimarea din plăți, sub 15% eroare | Estimarea din aplicație, sub 15% eroare |
|---|---|---|
| Berăria | 13 din 31 de momente | 31 din 31 |
| Food Corner | 24 din 31 | 31 din 31 |
| Sponsorii | 6–18 din 31 | 30–31 din 31 |

Nici o formulă cu termen liber (oamenii care stau fără să cumpere) nu a reparat diferența. Semnalul care măsoară oameni e locația din aplicație. E și ce face Crowd Connected, din sursele planului. Calibrarea a dispărut, pentru că estimarea din aplicație nu are constante de potrivit.

Plățile rămân esențiale pentru timpul de așteptare și, din faza 3, pentru dovada că un om a ajuns după un pont.

## Declarațiile echipelor

**Simulate.** La fiecare scenă și experiență, „echipa” declară nivelul cel mai apropiat de ce vede.
- Declară când nivelul s-a schimbat și au trecut cel puțin 5 minute de la ultima declarație. Oricum declară măcar o dată la 10 minute.
- În 10% din declarații greșește cu un nivel.

**Ecranul.** Pe pagina organizatorului, în secțiunea „Declarații”, fiecare zonă arată:
- estimarea din aplicație;
- ultima declarație a echipei și vechimea ei;
- cinci butoane cu care organizatorul declară în locul echipei.

Declarația organizatorului înlocuiește estimarea zonei timp de 10 minute. Așa poate corecta în demo ce vede la fața locului.

Într-un produs real, declarațiile ar veni de pe telefoanele echipelor.

## Ce s-a schimbat în cod

| Fișier | Schimbarea |
|---|---|
| `src/sim/engine.ts` | `truth()` (fostul `snapshot()`), pentru teste și raport. `signals()`: plățile pe minut, coada numărată (acum și pe fiecare minut trecut), vizitatorii văzuți de aplicație în fiecare zonă, scanările la porți și declarațiile. `declare(zoneId, level)` pentru organizator. Cine are aplicația și greșelile din declarații folosesc un generator separat, așa că seara simulată nu se schimbă. |
| `src/sim/estimate.ts` | `estimate(signals)`, o funcție fără efecte, plus `ratePerMin`, `estimateWait` și `appShare`. |
| `src/sim/instance.ts`, `runner.ts` | `organizerView()`: store-ul primește estimarea. `declareLevel()` pentru butoanele de declarație. |
| `src/store/festival.ts` | `ZoneState` primește `source` (`"app"` sau `"manual"`), `updatedAt` și `declared`. |
| `src/components/map2d/heat-layer.tsx` | Desenează doar vizitatorii cu aplicația, ponderați. |
| `src/components/organizer/` | Sursa în lista de zone și secțiunea „Declarații”. |
| `scripts/sim.report.ts` | Coloane cu estimarea lângă adevăr și un tabel cu precizia pe zone. |

**În contractul cu Sebi,** `people`, `load` și `waitMin` rămân la fel. Se adaugă `source`, `updatedAt` și `declared`.

## Testele

**Estimarea, pe semnale scrise de mână** (`test/estimate.test.ts`):
- media pe minute;
- legea lui Little și ritmul maxim al caselor înainte de prima plată;
- ponderea aplicației;
- aglomerarea din aplicație;
- declarația organizatorului, care ține 10 minute, spre deosebire de cea a echipei.

**Precizia, pe seed-ul demo-ului și pe seed-urile 1–5, la fiecare 5 minute între 21:00 și 23:30** (`test/accuracy.test.ts`, 186 de momente). Pe o singură seară, 31 de momente sunt prea puține pentru „85% din momente”: cu același model și pe pinii reali ai lui Sebi, o zonă ieșea între 81% și 100%, după seed. Pe toate șase, fiecare zonă iese la 91–96%.
- oamenii din festival sunt exacți;
- fiecare zonă e sub 15% eroare din capacitate în cel puțin 90% din momente;
- ponderea măsurată a aplicației e la mai puțin de 3 puncte de cea reală;
- declarațiile echipelor greșesc cu cel mult un nivel în cel puțin 85% din momente;
- timpul de așteptare greșește cu cel mult 5 minute în cel puțin 90% din momente.

**Simulatorul** (`test/engine.test.ts`):
- ~40% dintre vizitatori au aplicația;
- declarațiile au doar cele cinci niveluri și vin la 5–10 minute una de alta;
- declarația organizatorului ține 10 minute, după care echipa declară din nou;
- zonele cu case de marcat nu primesc declarații.

**Scenariul** (`test/scenario.test.ts`) rămâne pe adevăr și primește un test nou: la 23:10, organizatorul vede Food Corner roșu, cu o coadă estimată de 15–30 de minute și la cel mult 5 minute de cea reală.

## Rezultatul, cu seed-ul demo-ului

Eroarea medie a aglomerării, între 21:00 și 23:30, e de 0–5% din capacitate, în funcție de zonă (`pnpm sim:report`). La vârf, timpul de așteptare estimat la Food Corner e de 26 de minute, față de 27 de minute real.

## Limite, spuse cinstit

- **În simulare, locația din aplicație e exactă și oamenii cu aplicația sunt aleși la întâmplare.** În realitate, GPS-ul greșește cu câțiva metri, mai ales la zonele mici, iar cei care au aplicația nu sunt un eșantion perfect. Precizia reală ar fi mai mică decât cea din teste.
- **Camera de coadă e presupusă la fiecare bar și la Food Corner.** E hardware nou pentru NIBIRU.

## Ce nu intră

- Scanările indiciilor de la scene. Vin în faza 3, odată cu quest-urile.
- Ieșirile prin porți. Vin în faza 7, odată cu plecarea.
