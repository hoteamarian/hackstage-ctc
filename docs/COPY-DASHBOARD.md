# Textele dashboard-ului: înainte și după

Fiecare text din paginile organizatorului, cu forma nouă și cu verificarea ei după `docs/EDITORIAL-DASHBOARD.md`. Toate rândurile sunt aplicate în cod (12 decembrie 2026). Cifrele din exemple sunt cele din capturile serii demo (ora 23:16). „Calculat” înseamnă că textul se generează din aceleași cifre ca graficul sau tabelul, nu se scrie de mână.

## Cum se citește verificarea

Fiecare propunere trece prin cele șapte întrebări din `docs/EDITORIAL-DASHBOARD.md`, secțiunea „Verificare”:

| Nr. | Întrebarea | Se aplică la |
| --- | --- | --- |
| 1 | Termenul e cel din glosar și e folosit la fel peste tot? | orice text |
| 2 | Eticheta e un substantiv, fără verb? | etichete, capete de coloană, titluri descriptive, legende (nu la butoane, propoziții și titluri-concluzie) |
| 3 | Fiecare cifră are nume și unitate? | texte cu cifre |
| 4 | Comparația își numește baza, iar diferența mică e gri? | comparații, diferențe, tendințe |
| 5 | Fără „·”, fără virgulă în titlu, fără două puncte ca legătură în frază? | orice text (două puncte între etichetă și valoare sunt permise) |
| 6 | Nicio propoziție nu explică interfața sau metoda? | orice text |
| 7 | Textul spune exact ce face sistemul (pragul, acțiunea, momentul)? | orice text |

**Semne:** ✓ trece; — întrebarea nu se aplică; ⚠ depinde de o decizie din „De decis”. Coloana „Regula” trimite la regulile din `docs/EDITORIAL-DASHBOARD.md`; „ștergere” e testul ștergerii din `docs/EDITORIAL.md`.

## Peste tot

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Banda de sus (`demo-band.tsx`) | „Demo HACKSTAGE · date fictive” | „Demo HACKSTAGE cu date fictive” | ✓ | — | — | — | ✓ | ✓ | ✓ | 16 |
| 2 | Bara de scenariu (`scenario-bar.tsx`), buton | „Ia-o de la capăt” | „Revino la 22:40” (ora de început, calculată) | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 21 |
| 3 | Bara de scenariu, eticheta comutatorului | „Cine scrie mesajele” | „Sursa mesajelor” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 22 |
| 4 | Bara de scenariu, eticheta vitezei (pentru cititoare) | „Viteza” | „Viteză” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 6, 22 |
| 5 | Bara de scenariu, capitolele (`src/sim/scenario.ts`) | „Headliner la Arena”, „Se termină concertul”, „Vârful la mâncare”, „Cozile scad”, „Finalul” | „Headliner la Arena”, „Sfârșitul concertului”, „Vârf la mâncare”, „Cozi în scădere”, „Final” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 4 |
| 6 | Programul serii (`src/data/zones.ts`, `SETS`) | „Set de deschidere”, „Headliner”, „Live set”, „Artist nou”, „Stand-up”, „Set de închidere” | „Duo Periheliu”, „Kelvin Halo”, „Velar Moss”, „Trupa Apogeu”, „Clubul Satelit”, „Lumen Aster” (căutate pe web: niciun artist cu aceste nume; cheile din `ATTRACTION_BY_SET` redenumite la fel, deci seara simulată e aceeași) | ✓ | — | — | — | ✓ | ✓ | ✓ | 26 |

## Live

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | Titlul paginii (`page.tsx`) | „Harta festivalului” | „Live” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 6 |
| 8 | Sub titlu (nou) | — | „Estimare din aplicație, camere și declarațiile echipelor.” | ✓ | — | — | — | ✓ | ✓ | ✓ | 8 |
| 9 | Legenda hărții (`ui.tsx`, `HeatLegend`) | „Goală”, „Normală”, „Plină” | titlul „Ocupare”, apoi „Sub 30%”, „30–85%”, „Peste 85%” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 18, 28 |
| 10 | Prima cifră, eticheta (`kpi-row.tsx`) | „În festival” | „Persoane în festival” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 4 |
| 11 | Prima cifră, rândul de sub | „la fel ca acum 10 min” | „Fără schimbare în ultimele 10 min” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 13 |
| 12 | „Zone pline”, rândul de sub, la 0 | „niciuna” | dispare (cifra 0 o spune deja) | ✓ | — | — | — | ✓ | ✓ | ✓ | ștergere |
| 13 | „Cea mai lungă coadă”, fără nicio coadă | valoarea „–”, dedesubt „nicio coadă” | valoarea „0 min”, fără rând dedesubt | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 14, ștergere |
| 14 | „Cea mai lungă coadă”, coadă în creștere | „Food Corner · urcă” | dedesubt „Food Corner”; lângă cifră „+6 min în ultimele 3 min” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 13, 15, 16 |
| 15 | „Cea mai lungă coadă”, coadă în scădere | „Food Corner · scade” | dedesubt „Food Corner”; lângă cifră „−4 min în ultimele 3 min” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 13, 15, 16 |
| 16 | „Cea mai lungă coadă”, coadă stabilă | „Food Corner · stabilă” | dedesubt „Food Corner”; nimic lângă cifră | ✓ | — | — | — | ✓ | ✓ | ✓ | 18, ștergere |
| 17 | „Intervenții active”, rândul de sub | „1 pont · 1 quest” | „1 pont și 1 quest” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 16 |
| 18 | Alertă de coadă (`src/night/alerts.ts`) | „Coada la Berăria NIBIRU crește: 12 → 25 min” | „Coada la Berăria NIBIRU: 12 → 25 min în ultimele 3 min” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 13, 16 |
| 18a | Alertă de zonă plină | „Food Corner plină de 6 min” | „Food Corner peste 85% în ultimele 6 min” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 13 |
| 19 | Alertă de scenă goală | „Central Stage la 9% cât cântă Artist nou” | „Central Stage goală (9%) cât cântă {artist}” | ⚠ | — | ✓ | — | ✓ | ✓ | ⚠ | 18, 26 |
| 20 | Acțiunea de sub alertă | „Pont spre Bar Arena” | „Pont activ spre Bar Arena” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 1 |
| 21 | | „Pont: coada scade” | „Pont de revenire activ” | ⚠ | ✓ | — | — | ✓ | ✓ | ✓ | 1, 16 |
| 22 | | „Primește oameni de la Food Corner” | „Pont activ dinspre Food Corner” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 1, 4 |
| 23 | Link lângă „Intervenții active” (`page.tsx`) | „Toate” | „Vezi toate intervențiile” | ✓ | — | — | — | ✓ | ✓ | ✓ | 21 |
| 24 | Cardul unei intervenții (`interventions.tsx`) | „Pont” deasupra lui „Food Corner → Bar Arena” | „Pont Food Corner → Bar Arena” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 1, 27 |
| 25 | | „Quest” deasupra lui „NIBIRU Central Stage” | „Quest la NIBIRU Central Stage” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 1, 27 |
| 26 | | „12 au acceptat · 8 au ajuns” | „Acceptări 12”, „Sosiri 8”, cu eticheta deasupra cifrei | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 4, 25 |
| 27 | | „încă 30 min” | „Până la 23:46” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 23 |
| 28 | | „Oprește” | „Oprește pontul” / „Oprește quest-ul” | ✓ | — | — | — | ✓ | ✓ | ✓ | 21 |
| 29 | Harta, tooltip și text pentru cititoare (`zones-layer.tsx`) | „Food Corner: 100%, plină”, „Bar Arena: 37%, normală” | „Food Corner: ocupare 100% (plină)”, „Bar Arena: ocupare 37%” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 4, 18 |

## Zone

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 30 | Sub titlu (nou, `zone/page.tsx`) | — | „Estimare din aplicație, camere și declarațiile echipelor.” | ✓ | — | — | — | ✓ | ✓ | ✓ | 8 |
| 31 | Capul coloanei (`zone-table.tsx`) | „Acum” | „Ocupare” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 4 |
| 32 | Capul coloanei și celula | „Peste 85%”, „35 min” | „Timp peste 85% (min)”, „35” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 1, 9 |
| 33 | Capul coloanei și celula | „Coadă”, „20 min” | „Coadă (min)”, „20” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 9 |
| 34 | Capul coloanei și celula | „Coadă max.”, „44 min 23:07” | „Coadă maximă (min)”, „44 la 23:07” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 9, 15 |
| 35 | Capul coloanei și celula | „Vârf”, „100% 23:16” | „Vârf”, „100% la 23:16” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 15 |
| 36 | Capul coloanei | „Ultimele 30 min” | „Ultimele 30 min (prag 85%)” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 31 |
| 37 | Subrândul fiecărei zone | „Scenă · aplicație, acum”, „Bar · aplicație și cameră, acum” | dispare: antete de grup „Scene”, „Baruri”, „Mâncare”, „Experiențe”, „Sponsori”, „Intrări”; iconiță de cameră doar unde există (pentru cititoare: „Cameră la coadă”); „Declarat acum 6 min” doar la valorile declarate | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 8, 17, 27 |
| 38 | Celula de ocupare și coloana nouă „Stare” | „13% · goală”, „69% · normală”, „100% · plină” | „13%”, „69%”, „100%”; „Stare” arată „Plină” peste 85% și „Goală” la o scenă cu set sub 30%, iar în rest celula nu are text | ⚠ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 16, 18 |
| 39 | Celule fără valoare | „–” peste tot | „0” când s-a măsurat zero (coada de la Bar Arena); „—” cu tooltipul „Fără cameră” la zonele fără cameră | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 14 |
| 40 | Pe telefon, etichetele de lângă valori | „Peste 85%:”, „Coadă max.:”, vârful fără etichetă | „Vârf:”, „Timp peste 85%:”, „Coadă:”, „Coadă maximă:” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 1 |
| 41 | Nota de sub tabel | „Capacitățile zonelor sunt estimate; la un festival le stabilește organizatorul.” | „Capacitățile zonelor sunt estimate.” | ✓ | — | — | — | ✓ | ✓ | ✓ | 20 |
| 42 | Graficul mic, text pentru cititoare | „Food Corner, aglomerarea în ultimele 30 de minute” | „Ocuparea la Food Corner în ultimele 30 de minute” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 1, 5 |
| 43 | Declarații, rândul de sub nume (`declarations.tsx`) | „Aplicația: 13% · echipa: 25%, acum 2 min” | „Aplicație: 13%; declarat: 25% acum 2 min” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 16 |
| 44 | | „Declarat de organizator, acum 2 min” | „Declarat de organizator acum 2 min” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 8 |
| 45 | Declarații, text pentru cititoare | „Declară aglomerarea la Food Corner” | „Declară ocuparea la Food Corner” | ✓ | — | — | — | ✓ | ✓ | ✓ | 1 |

## Rezultate: cu și fără intervenții

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 46 | Titlul secțiunii (`rezultate/page.tsx`) | „Cu și fără NIBIRU” | „Cu și fără intervenții” | ✓ | ✓ | — | ✓ | ✓ | ✓ | ✓ | 2 |
| 47 | Textul de sub titlu (`comparison.tsx`) | „Aceeași seară simulată, rulată de două ori cu aceiași oameni: o dată cu NIBIRU, o dată fără. Până la prima intervenție, cele două seri sunt identice.” | două rânduri: „Fără intervenții înseamnă aceeași seară simulată cu aceleași persoane, dar fără ponturi și quest-uri.” și „Valori simulate de la prima intervenție (23:00) până la 23:16.” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 3, 10 |
| 48 | Secțiunea goală | „Apare de la prima intervenție.” | „Nicio intervenție încă.” | ✓ | — | — | — | ✓ | ✓ | ✓ | 1 |
| 49 | Cifra 1 | „Minute în roșu, din 23:00”, „236 min”, „fără NIBIRU: 252 min”, „−6% mai bine” | „Timp total peste 85%”, „236 min”, „Fără intervenții: 252 min”, „−16 min (−6%)” în verde | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | 1, 3, 11 |
| 50 | Cifra 2 | „Ore stat la coadă”, „1.403 ore”, „fără NIBIRU: 1.422 ore”, „−1% mai bine” | „Timp total la coadă”, „1.403 ore”, „Fără intervenții: 1.422 de ore”, „−19 ore (−1%)” în gri | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | 4, 11, 12 |
| 51 | Cifra 3 | „Au renunțat la coadă”, „6.950”, „fără NIBIRU: 7.090”, „−2% mai bine” | „Renunțări la coadă”, „6.950”, „Fără intervenții: 7.090”, „−140 (−2%)” în gri | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | 4, 11, 12 |
| 52 | Cifra 4 | „Central Stage, vârful”, „33%”, „fără NIBIRU: 14%”, „+144% mai bine” | „Vârf la Central Stage”, „33%”, „Fără intervenții: 14%”, „+19 pp” în verde | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | 5, 11 |
| 53 | Rândul de sub cifre | „Puncte date fanilor: 66.955” | „Puncte acordate: 66.955” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 2 |
| 54 | Graficul 1, titlul | „Central Stage, % din capacitate” | „Intervențiile ridică vârful Central Stage de la 14% la 33%” (calculat; sub 2 pp: „Vârful la Central Stage rămâne aproape același”) | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 7 |
| 55 | Graficul 1, subtitlul (nou) | — | „Ocupare (% din capacitate)” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 7, 9 |
| 56 | Graficul 2, titlul | „Oameni la coadă, în tot festivalul” | „Intervențiile abia schimbă numărul de persoane la coadă” (calculat din timpul total la coadă; peste 3%: „Intervențiile reduc cu 8% numărul de persoane la coadă”) | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 7, 12 |
| 57 | Graficul 2, subtitlul (nou) | — | „Persoane la coadă în tot festivalul” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 7 |
| 58 | Ambele grafice, legenda de sus | „fără NIBIRU”, „cu NIBIRU” | dispare; la capătul liniilor rămân „Fără intervenții” și „Cu intervenții” | ✓ | ✓ | — | ✓ | ✓ | ✓ | ✓ | 2, 29 |
| 59 | Ambele grafice, marcajul | „Prima intervenție, 23:00” | „Prima intervenție (23:00)” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 5 |
| 60 | Ambele grafice, valoare lipsă în tooltip | „–” | „—” | ✓ | — | — | — | ✓ | ✓ | ✓ | 14 |
| 61 | Graficul pe zone, titlul | „Minute în roșu, pe zone, din 23:00” | „Intervențiile scurtează timpul peste 85% în 7 din 8 zone” (calculat) | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 7 |
| 62 | Graficul pe zone, subtitlul (nou) | — | „Minute peste 85% pe zonă” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 3, 7 |
| 63 | Graficul pe zone, legenda | „fără NIBIRU”, „cu NIBIRU” | „Fără intervenții”, „Cu intervenții” | ✓ | ✓ | — | ✓ | ✓ | ✓ | ✓ | 2 |
| 64 | Graficul pe zone, rândul de sub | „La fel în ambele seri: …” | „Zone neschimbate: …” | ✓ | ✓ | — | ✓ | ✓ | ✓ | ✓ | 1, 4 |

**Ipotezele.** Caseta cu proză devine două tabele mici: „Ipoteze” și „Precizia estimării” (regula 19). Valorile vin din `src/sim/params.ts`.

| # | Acum | Propus: tabelul, parametrul | Propus: valoarea | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 65 | „40% dintre fani au aplicația, cu locația pornită.” | Ipoteze: „Fani cu aplicația și locația pornită” | „40%” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ |
| 66 | „Un pont e acceptat de 70% dintre cei care câștigă cel puțin 10 minute.” | Ipoteze: „Acceptarea unui pont cu câștig de cel puțin 10 min” | „70%” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ |
| 67 | — (lipsea) | Ipoteze: „Acceptarea unui pont de revenire” | „30% (fanii care pot aștepta)” | ⚠ | ✓ | ✓ | — | ✓ | ✓ | ✓ |
| 68 | „Un quest e acceptat de aproximativ 12% dintre cei care se plimbă, mai rar de cei flămânzi.” | Ipoteze: „Acceptarea unui quest de 150 de puncte lângă destinație” | „12% (2% la fanii care caută mâncare sau băutură)” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ |
| 69 | — (lipsea) | Ipoteze: „Raza unui pont” | „60 m în jurul zonei de plecare” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ |
| 70 | — (lipsea) | Ipoteze: „Raza unui quest” | „350 m în jurul destinației” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ |
| 71 | „Fanii se mută în grupuri de câte 3.” | Ipoteze: „Mărimea unui grup” | „3 persoane” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ |
| 72 | „Restul paginilor arată estimarea, ca la un festival real: aglomerarea iese la cel mult 15% din capacitate și coada la cel mult 5 minute de cea reală, în 9 momente din 10.” | Precizia estimării: „Eroarea la ocupare” | „sub 15 pp în 90% din minute” | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 73 | (aceeași frază) | Precizia estimării: „Eroarea la coadă” | „sub 5 min în 90% din minute” | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

## Rezultate: rezumatul serii

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 74 | Sub titlu (nou, `night-summary.tsx`) | — | „Valori estimate de la 22:40 până la 23:16.” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 3 |
| 75 | Prima listă, titlul | „Cel mai mult în roșu” | „Cel mai mult timp peste 85%” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 1 |
| 76 | Prima listă, rândul | „35 min · vârf 100% la 23:06” | coloanele „Timp peste 85% (min)” și „Vârf”: „35”, „100% la 23:06” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 9, 15, 16 |
| 77 | A doua listă, titlul | „Cozile, la cel mai lung” | „Cele mai lungi cozi” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 5 |
| 78 | A doua listă, rândul | „44 min la 23:07” | coloana „Coadă maximă (min)”: „44 la 23:07” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 1, 9 |

## Rezultate: intervenții

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 79 | Titlul secțiunii | „Intervențiile” | „Intervenții” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 6 |
| 80 | Lângă titlu (`InterventionsAside`) | „66.955 de puncte date” | „66.955 de puncte acordate” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 2 |
| 81 | Titlul fiecărei intervenții (`KIND`) | „Pont”, „Pont: coada scade”, „Quest”, pe un rând separat | „Pont Food Corner → Bar Arena”, „Pont de revenire la Food Corner”, „Quest la NIBIRU Central Stage” | ⚠ | ✓ | — | — | ✓ | ✓ | ✓ | 1, 27 |
| 82 | Intervenție activă | „încă 30 min” + „Oprește” | „Până la 23:46” + „Oprește quest-ul” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 21, 23 |
| 83 | Intervenție încheiată (`ended`) | „Încheiată la 23:30 · a expirat” | „Expirată la 23:30” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 16 |
| 84 | | „Încheiată la 23:30 · ținta s-a umplut” (quest) | „Încheiată la 23:30 (destinația a ajuns la 70%)” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 16 |
| 85 | | „Încheiată la 23:30 · ținta s-a umplut” (pont) | „Încheiată la 23:30 (destinația a trecut de 85%)” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 16 |
| 86 | | „Încheiată la 23:30 · ținta se aglomerează” | „Încheiată la 23:30 (coada la destinație crește)” | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 16 |
| 87 | | „Încheiată la 23:30 · cozile s-au echilibrat” | „Încheiată la 23:30 (câștigul a scăzut sub 5 min)” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 16 |
| 88 | | „Încheiată la 23:30 · coada a scăzut” | „Încheiată la 23:30 (coada a scăzut sub 10 min)” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 16 |
| 89 | Eticheta motivului | „Șablon:” / „NIBIRU AI:” | „Motiv (Șablon):” / „Motiv (NIBIRU AI):” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 1 |
| 90 | Pâlnia | „0 au primit · 0 au acceptat · 0 au ajuns · 0 puncte” | „Destinatari”, „Acceptări”, „Sosiri”, „Puncte acordate”, cu eticheta deasupra cifrei; cât timp toate sunt 0: „Niciun destinatar încă” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 4, 16, 25 |

## Texte generate

Motivele le citește organizatorul în lista de intervenții. Mesajele către fani apar citate tot acolo, dar țin de `docs/EDITORIAL.md` (persoana a II-a, „tu”); la ele întrebarea 2 nu se aplică.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 91 | Motivul unui pont (`src/quests/templates.ts`) | „Food Corner: 25 min de coadă. La Bar Arena se ajunge la rând cu 12 min mai repede, cu drum cu tot.” | „Coadă la Food Corner: 25 min. La Bar Arena: 3 min. Câștig: 12 min cu tot cu drumul. Destinatari: cei de la Food Corner, în drum spre ea sau la cel mult 60 m.” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 24 |
| 92 | Motivul unui pont de revenire | „Nu e loc mai liber în altă parte, iar coada de la Food Corner scade: cine poate aștepta revine mai târziu.” | „Nicio coadă mai scurtă în apropiere. Coada la Food Corner ajunge sub 10 min la 23:25 (estimare). Destinatari: cei de la Food Corner, în drum spre ea sau la cel mult 60 m.” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 16, 24 |
| 93 | Motivul unui quest | „NIBIRU Central Stage e aproape gol, iar cine se plimbă prin apropiere poate veni.” | „Ocupare 13%, sub pragul de 30%. Destinatari: fanii care se plimbă sau stau la scene și experiențe, pe o rază de 350 m. Se oprește la 70%.” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 24 |
| 94 | Promptul NIBIRU AI, câmpul `reason` (`src/quests/claude.ts`) | „de ce ai ales varianta, pentru organizator, cel mult 200 de caractere” | „motivul, pentru organizator, în formatul șablonului («Ocupare 13%, sub pragul de 30%. Destinatari: …»): măsura, valoarea și pragul care au declanșat varianta, apoi destinatarii; fără povestire și fără persoana întâi; cel mult 200 de caractere” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 24 |
| 95 | Quest către fan, titlul (`src/data/quests.ts`) | „Artist nou la Central Stage” | „{artist} cântă la Central Stage până la 00:30” | ⚠ | — | ✓ | — | ✓ | ✓ | ✓ | 26 |
| 96 | Quest către fan, textul | „Primele rânduri sunt libere. Vino să-l descoperi: {puncte} și loc în față.” | „Primești {puncte} după ce rezolvi indiciul de acolo. Ai loc în primele rânduri.” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 26 |
| 97 | Pont către fan, textul | „La Bar Arena se așteaptă 3 min, aici 25.” | „La Bar Arena se așteaptă 3 min, aici 25 min.” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 9 |
| 98 | Pont de revenire către fan, titlul | „Coada scade în curând” | „Coada scade sub 10 min pe la 23:25” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 13 |
| 99 | Pont de revenire către fan, textul | „Acum se așteaptă 25 min la Food Corner. Pe la 23:25 vor fi sub 10.” | „Acum se așteaptă 25 min la Food Corner. Pe la 23:25 vei aștepta sub 10 min.” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 9 |

## Ce nu trecea în prima versiune a tabelului

Prima versiune a propunerilor a fost verificată cu aceleași întrebări. Au picat 40 de propuneri, corectate în tabelele de mai sus. Verificarea a mai găsit 4 texte scăpate la inventar sau păstrate greșit (rândurile 4, 12, 13 și 20). Întrebarea 7 a fost adăugată după verificare: cele șase inițiale nu prindeau textele care spun altceva decât face sistemul.

| # | Prima propunere | A picat la | De ce |
| --- | --- | --- | --- |
| 1 | „Demo HACKSTAGE, cu date fictive” | 5 | virgulă de apoziție, tiparul „subiect, calificativ” |
| 2 | „Repornește seara” | 7 | butonul nu pornește seara, ci o duce înapoi la 22:40, pe pauză |
| 4 | „Viteza” rămânea | 1 | eticheta de sine stătătoare e nearticulată (regula 6); scăpată la inventar |
| 12, 13 | „niciuna”, „–” și „nicio coadă” rămâneau | ștergere, 3 | rândul repetă cifra 0; „–” ascundea un zero măsurat |
| 14–16 | „Food Corner, +6 min în ultimele 3 min” | 5 | același tipar „subiect, calificativ”, mutat în rândul de sub cifră |
| 18 | „… 12 → 25 min în 3 min” | 7 | „în 3 min” se poate citi ca viitor; corect: „în ultimele 3 min” |
| 20–22 | „Pont spre Bar Arena”, „Pont de revenire activ”, „Destinația unui pont de la Food Corner” | 1 | trei forme diferite în aceeași listă |
| 23 | „Vezi toate” | 7 | linkul duce la toate intervențiile, inclusiv cele încheiate, nu doar la cele active |
| 29 | „Bar Arena: 37%” | 3 | cifra n-are nume |
| 9 | legenda fără titlu | 3 | „Sub 30%” fără să spună din ce |
| 36 | „Ultimele 30 min (linia: 85%)” | 1, 5 | „linia” nu e termen din glosar („prag”); două puncte într-un cap de coloană |
| 42 | „Food Corner, ocuparea în ultimele 30 de minute” | 5 | virgulă de apoziție |
| 43 | „Aplicație: 13%; echipă: 25%, acum 2 min” | 1 | sursa se numește „Declarat”, nu „echipă” |
| 47 | „Fără intervenții: aceeași seară simulată, cu aceleași persoane.” și „Simulare, 23:00–23:16 (…)” | 5 | „Simulare, 23:00–23:16” e tiparul „subiect, calificativ” |
| 48 | „Disponibil după prima intervenție.” | 1 | nu se acordă cu nimic și nu seamănă cu celelalte stări goale („Nicio … încă.”) |
| 49 | „Timp peste 85%” cu 236 min | 3 | numele nu spune că e suma pe toate zonele: 236 min într-un interval de 16 min pare o greșeală |
| 54 | „Cu intervenții, Central Stage atinge 33%, față de 14%” | 5 | două virgule într-un titlu |
| 55 | „Ocupare, % din capacitate” | 5 | virgulă în subtitlu; unitatea stă în paranteză, ca peste tot |
| 56 | „Aproape la fel de multe persoane la coadă” | 4 | nu spune față de ce |
| 58 | „fără intervenții”, „cu intervenții” | 1 | aceeași denumire scrisă cu majusculă în cifre și cu minusculă în grafice |
| 61 | „Timp peste 85% mai scurt în 7 din 8 zone” | 4 | nu spune față de ce |
| 62 | „Minute pe zonă, de la 23:00” | 5, 3 | virgulă; intervalul era deja spus sus (regula 3) |
| 64 | „Fără diferență: …” | 1 | stă lângă legenda „Fără intervenții” și se confundă cu ea |
| 66, 68, 72 | „Acceptarea unui pont, la un câștig …”, „… de 150 de puncte, aproape de destinație”, „Eroarea estimării, în 90% din minute” | 5 | virgule de apoziție în etichete |
| 67 | „Acceptarea unui pont de revenire: 30%” | 7 | simulatorul aplică 30% doar celor care pot aștepta |
| 68 | „2% la fanii care caută mâncare” | 7 | în simulator, regula îi include și pe cei care caută băutură |
| 69, 70 | „Raza unui pont / a unui quest: 60 m / 350 m” | 7 | la pont, cei 60 m se adaugă în jurul zonei, nu se măsoară de la un punct |
| 72, 73 | precizia, pe un rând din „Ipoteze” | 1 | o precizie măsurată nu e o ipoteză |
| 74 | „Estimare, 22:40–23:16” | 5 | tiparul „subiect, calificativ” |
| 78 | coloane separate „Coadă maximă (min)” și „Ora” | 1 | pe pagina Zone, aceeași informație stă într-o singură celulă („44 la 23:07”) |
| 84, 85 | „Încheiată la 23:30 (destinația s-a umplut)” | 1, 7 | quest-ul se oprește la 70%, nu la „plină” (85%); pontul, peste 85% |
| 87, 88 | „(cozile s-au echilibrat)”, „(coada a scăzut)” | 3, 7 | fără pragul real: câștig sub 5 min, coadă sub 10 min |
| 90 | „Nicio notificare trimisă încă” | 1 | „notificare” nu e în glosar; pâlnia vorbește despre destinatari |
| 91 | „Câștig: 12 min, cu drumul inclus” | 5 | virgulă de apoziție |
| 92 | motivul pontului de revenire, fără destinatari, cu „pe la” | 7, regula 24 | lipseau destinatarii; „pe la” ascunde că ora e o estimare |
| 96 | „Primești {puncte} la sosire …” (forma din a doua versiune) | 7 | planificatorul și simulatorul dau punctele după indiciul de la destinație; `clueId: null` înseamnă doar că indiciul lui Sebi nu e încă în catalog |
| 98, 99 | „Coada scade pe la 23:25”, „Pe la 23:25, sub 10 min.” | 3, 5 | titlul nu spune cât scade; textul e un fragment cu virgulă |

## Găsite la implementare

Verificarea în browser (seara rulată până la 23:40, la 1440 px și pe telefon) a mai prins cinci probleme, corectate în cod și în tabel:

| # | Ce era | A picat la | Corectura |
| --- | --- | --- | --- |
| 18a | „Muzeul Planetelor plină de 5 min”, „Stand Nova Bank plină …” | 1, acord | „plină” se acordă cu „zona”, care nu apare în frază; alerta folosește pragul: „… peste 85% în ultimele 5 min” |
| 49–52 | „−2 min (−3%)” gri lângă „−150 (−3%)” verde; „+20 pp” lângă 33% și 14% | 4 | pragul și diferența se calculau din valorile nerotunjite; acum se calculează din cifrele afișate |
| 50 | „Fără intervenții: 1.422 ore” | gramatică | 1.422 se termină în 22, deci „de ore”; cifrele trec acum prin `count` |
| 40 | vârful, pe telefon, lângă numele zonei, fără etichetă | 3 | „Vârf: 35% la 23:15” |
| 96 | „la sosire” | 7 | vezi rândul 96 din tabelul de mai sus |

## Rămân cum sunt

Trec toate cele șapte întrebări fără schimbări:
- meniul („Live”, „Zone”, „Rezultate”) și titlurile „Zone”, „Rezultate”, „Alerte”, „Intervenții active”, „Declarații”, „Rezumatul serii”;
- butoanele „Pornește”, „Pauză”, „+1 min”, viteza „1×”, „2×”, „5×”, comutatorul „NIBIRU AI” / „Șablon”;
- „Seara s-a încheiat.” și linkul „Vezi rezultatele”; titlul scenariului „Vârful de după headliner”;
- ceasul și „NIBIRU AI alege…”;
- cifrele „Zone pline”, „Cea mai lungă coadă”, „Intervenții active” și rândul „+120 în ultimele 10 min”;
- acțiunile de sub alerte „Quest activ” și „Nicio intervenție”;
- stările goale „Nicio alertă.”, „Nicio intervenție activă.”, „Nicio intervenție încă.”, „Nicio zonă peste 85%.”, „Nicio coadă încă.”;
- „Oprită la 23:20”;
- capul de coloană „Zonă” și butoanele de declarare „0%” … „100%”;
- titlul pontului către fan „Coadă scurtă la Bar Arena” și „Primești 20 de puncte când plătești acolo.”;
- titlurile filelor din browser („Zone · NIBIRU”), după convenția filelor (excepția din regula 16).
