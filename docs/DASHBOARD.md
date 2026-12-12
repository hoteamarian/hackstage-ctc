# Dashboard-ul organizatorului: planul

**Scop.** Un panou pe care o echipă de operațiuni l-ar folosi la un festival real:
- ce zone sunt pline;
- unde se stă la coadă, cât și încotro merge coada;
- ce face NIBIRU în privința asta.

Fiecare cifră vine dintr-un semnal care există la un festival: scanări la porți, plăți la case, camere deasupra cozilor, locații din aplicație, declarații ale echipelor. Fiecare cifră spune de unde vine și cât e de proaspătă.

În demo, seara e un scenariu cu început și sfârșit. Îl pornești, îl oprești și îl dai înainte minut cu minut, ca să-l poți explica.

## 1. Ce am aflat

- **Ghidul oficial (HSE, Marea Britanie).** Monitorizarea mulțimii înseamnă:
  - numărul total de oameni față de capacitatea sigură;
  - cum sunt răspândiți pe sit;
  - punctele strâmte, inclusiv cozile.

  Scopul e să vezi supraaglomerarea devreme și să reacționezi la timp.
- **Siguranța mulțimilor** (Keith Still, coautor al capitolului despre mulțimi din Purple Guide). Densitatea se exprimă în persoane pe m². Debitul de oameni crește cu densitatea până pe la 2–3 persoane pe m²; peste ~5 pe m², riscul devine mare. Pragurile se fixează din evaluarea riscului fiecărui eveniment, nu dintr-o regulă generală.
- **Analiza cozilor** (Qminder, Qwaiting, V-Count, Microsoft Connected Spaces). Măsurile de bază sunt:
  - timpul de așteptare, cu percentila 90 alături de medie: o medie de 12 minute poate ascunde oameni care au stat 35;
  - lungimea cozii;
  - câți sunt serviți pe oră;
  - câți renunță înainte să fie serviți.
- **Dashboard-uri de festival** (Ticket Fairy și NEC Birmingham, surse de vânzători, deci doar ilustrative):
  - un singur ecran care leagă porțile, senzorii, plățile și camerele;
  - praguri care declanșează o acțiune, ca încă o casă deschisă sau oameni trimiși la o poartă;
  - un ecran pentru acum și unul pentru analiza de după.

**Pentru noi:** organizatorul are nevoie de patru lucruri. Cât de plină e fiecare zonă față de capacitatea ei. Cât se stă la coadă și încotro merge coada. Alerte care spun ce e de făcut. După seară, ce s-a întâmplat. Bani estimați nu.

## 2. Principii

- **Doar cifre măsurabile la un festival real.** Lângă fiecare scrie sursa (aplicație, cameră, case, declarat) și cât e de proaspătă.
- **Puține cifre, fiecare cu o decizie în spate.** Dacă nu schimbă ce face cineva, nu stă pe ecran.
- **Un singur loc arată ce nu se poate măsura în realitate:** comparația „cu și fără NIBIRU”. Acolo scrie că e o simulare și cu ce ipoteze.

## 3. Ce măsurăm și de unde

| Măsura | Cum o calculăm | Semnalul real | Unde apare |
|---|---|---|---|
| Oameni în festival | scanările la intrare | porțile | Live |
| Aglomerarea zonei, % din capacitate | oamenii văzuți în aplicație ÷ ponderea celor cu aplicația ÷ capacitate; la scene, și declarația echipei | aplicația, echipele | Live, Zone |
| Vârful zonei în seara asta, cu ora | maximul aglomerării, minut cu minut | la fel | Zone, Raport |
| Minute peste 85% | câte minute a stat zona peste prag | la fel | Zone, Raport |
| Coada acum, în minute | oamenii la coadă (camera) ÷ plățile pe minut (case) | camera și casele | Live, Zone |
| Coada maximă în seara asta, cu ora | maximul cozii, minut cu minut | la fel | Zone, Raport |
| Încotro merge coada | ultimele 5 citiri ale camerei: crește, scade, când trece sub 10 minute | camera | Zone, alerte |
| Serviți pe minut | plățile pe minut | casele | Zone, în detaliul zonei |
| Timpul total stat la coadă | oamenii la coadă × minutele, adunate pe seară | camerele | Raport |

**Capacitățile** sunt estimate de noi. La un festival real le stabilește organizatorul, din autorizație și din evaluarea riscului.

**Densitatea pe m²** ar cere suprafața fiecărei zone. Nu o avem, deci rămâne pentru când avem planurile reale.

## 4. Scenariul: pornire, oprire, pas cu pas

**Seara are un nume, un început și un sfârșit:** „Vârful de după headliner”, de la 22:40 la 23:40. Pagina se deschide pe pauză, la 22:40.

**Bara de scenariu** stă sus, pe toate paginile organizatorului:
- „Pornește” / „Pauză”;
- „+1 min”, care pe pauză avansează exact un minut de festival;
- viteza (1×, 2×, 5×);
- linia timpului, cu capitolele;
- „Ia-o de la capăt”;
- NIBIRU AI / Șablon.

**Capitolele:**

| Ora | Capitol |
|---|---|
| 22:40 | Headliner la Arena |
| 23:00 | Se termină concertul |
| 23:10 | Vârful la mâncare |
| 23:30 | Cozile scad |
| 23:40 | Finalul |

**Saltul la un capitol:**
- **Înainte:** rulează minutele până acolo, cu deciziile pe drum, cum face acum „Se termină concertul”.
- **Înapoi:** ia seara de la capăt și o rulează până la capitol cu aceleași decizii. Deciziile luate o dată sunt reținute, deci Claude nu e întrebat din nou și seara iese identic.

**La 23:40,** seara se oprește singură și arată Raportul.

## 5. Paginile

### Live (`/`)

**Rândul de sus, patru cifre:**
- În festival, cu schimbarea din ultimele 10 minute;
- Zone pline: câte și care;
- Cea mai lungă coadă: zona, minutele și dacă urcă sau coboară;
- Intervenții active.

**Harta,** ca acum. Alături, coloana cu:
- **Alerte,** cel mult patru, cele mai noi sus. Fiecare spune ce se întâmplă și ce face NIBIRU:
  - „Food Corner peste 85% de 6 min”;
  - „Coada la Berăria crește: de la 12 la 25 min în 4 min”;
  - „Central Stage la 9% cât cântă artistul nou”, o ocazie, nu o problemă;
  - „Bar Arena fără coadă, la 40 m de Berăria”, cu pontul activ sau propus.
- **Intervențiile active.**

### Zone (`/zone`)

**Tabelul, un rând pe zonă:**
- zona;
- acum: o bară și procentul;
- vârful: procentul și ora;
- minute peste 85%;
- coada acum;
- coada maximă și ora;
- ultimele 30 de minute: o linie mică;
- sursa: aplicație, cameră sau declarat, „acum 1 min”.

**Un rând deschis** arată:
- două grafice pe seară, separate (nu pe două axe): aglomerarea, cu pragul de 85% desenat, și coada în minute. Momentele intervențiilor sunt marcate pe ambele;
- la zonele fără cameră, butoanele de declarație, care azi stau într-o secțiune separată.

### Intervenții (`/interventii`)

Lista de acum. Pentru fiecare intervenție se adaugă:
- coada la sursă și la destinație, când a pornit și acum;
- aglomerarea țintei, înainte și după.

### Raportul serii (`/raport`)

E disponibil oricând și complet la 23:40.
- **Zonele:** vârfurile și minutele în roșu, primele 5.
- **Cozile:** coada maximă pe fiecare loc și timpul total stat la coadă.
- **Intervențiile:** câte au fost; câți au primit, au acceptat și au ajuns; punctele date.
- **„Cu și fără NIBIRU”** (secțiunea 6).

## 6. „Cu și fără NIBIRU”, explicat

**O propoziție, deasupra cifrelor:** „Aceeași seară simulată, rulată de două ori cu aceiași oameni: o dată cu NIBIRU, o dată fără. Diferența e ce a schimbat NIBIRU în simulare.”

**Cum se calculează,** pentru cine întreabă: fiecare om simulat are numerele lui aleatoare. Așa, cele două seri sunt identice până la prima intervenție, iar un om pe care nu-l atinge nimic face aceleași alegeri în amândouă. Tehnica se numește „numere aleatoare comune” și e standard când compari două variante ale aceleiași simulări.

**Cifrele, fiecare cu și fără:**
- minute-zonă peste 85%;
- coada maximă la Food Corner și la Berăria;
- ore stat la coadă de toți fanii;
- câți au renunțat la coadă;
- Central Stage la vârf;
- puncte date.

**Ipotezele, la vedere:**
- 40% dintre fani au aplicația cu locația pornită;
- un pont e acceptat de 70% dintre cei care câștigă cel puțin 10 minute;
- un quest e acceptat de ~12% dintre cei care se plimbă, mai rar de cei flămânzi;
- fanii se mută în grupuri de câte 3.

Sensibilitatea (5%, 12%, 20% la quest-uri) arată cât depinde rezultatul de ipoteza cea mai incertă.

## 7. Ce scoatem

- „Pierdut la cozi … lei” și „Plăți la sponsori”: nu sunt cifre pe care un organizator le-ar urmări așa.
- Seara care merge la nesfârșit, după festival.

## 8. Testele

- **Scenariul:**
  - pornește pe pauză la 22:40;
  - „+1 min” avansează exact un minut;
  - se oprește la 23:40;
  - un salt înapoi refăcut cu aceleași decizii dă aceeași seară.
- **Istoricul pe minute** al fiecărei zone e egal cu estimarea din minutul acela.
- **Raportul:** vârfurile și minutele peste 85% ies din istoric.
- **Alertele** apar și dispar după regulile lor: pragul și cât timp e depășit.
- **Comparația,** pe cele 6 seed-uri: pragurile se fixează după ce măsurăm și se notează aici, cu cifrele.

## 9. Ordinea

1. **Scenariul și bara de control:** pauză la pornire, „+1 min”, capitolele, oprirea la 23:40, saltul înapoi cu aceleași decizii.
2. **Istoricul pe minute** al estimării, pentru fiecare zonă. E baza tuturor graficelor și a raportului.
3. **Pagina Zone:** tabelul, rândurile care se deschid, graficele.
4. **Live:** cele patru cifre de sus și alertele.
5. **Raportul și comparația explicată,** fără bani.
6. **Testele,** verificarea în browser, documentele.

## 10. De decis

- **Pragul „plină”:** 85% la toate zonele sau praguri pe feluri de zone? O scenă plină e altceva decât un bar plin.
- **Finalul scenariului:** 23:40 sau mai târziu? Coada virtuală la autobuz, din faza 7, va fi al doilea scenariu (02:50–03:30).
- **Sursa capacităților** pentru demo: le lăsăm estimate de noi, spunând asta?

## Surse

- HSE, [Monitor the crowd](https://www.hse.gov.uk/Event-Safety/crowd-management-monitoring.htm)
- G. Keith Still, [Crowd density](https://gkstill.com/Support/crowd-density/index.html) și [Density and flow](https://gkstill.com/Support/crowd-flow/DensityFlow.html)
- Cambridge City Council, [Event crowd density descriptor](https://cambridge.gov.uk/media/7325/app-10-event-crowd-density-descriptor.pdf)
- The Purple Guide, [Crowd management](https://www.thepurpleguide.co.uk/crowd-management)
- Qminder, [The ROI of queue analytics](https://www.qminder.com/blog/roi-of-queue-analytics/)
- Qwaiting, [Queue analytics data businesses ignore](https://blog.qwaiting.com/queue-analytics-data-businesses-ignore/)
- V-Count, [Queue management dashboard metrics](https://v-count.com/faq-item/what-metrics-can-i-see-on-the-queue-management-solution-dashboard/)
- Microsoft, [Queue management analytics](https://learn.microsoft.com/en-us/dynamics365-release-plan/2021wave2/connected-spaces/dynamics365-connected-spaces/queue-management-analytics)
- Ticket Fairy, [Festival ops dashboards](https://www.ticketfairy.com/blog/festival-ops-dashboards-from-guessing-to-knowing) (vânzător)
- Intel, [NEC real-time occupancy monitoring](https://www.intel.com/content/www/us/en/customer-spotlight/stories/national-exhibition-centre-customer-story.html) (vânzător)
