# Textele dashboard-ului organizatorului

Se aplică paginilor Live, Zone și Rezultate, barei de scenariu, benzii de sus și textelor generate pe care le citește organizatorul (alerte, motivele intervențiilor). Mesajele trimise fanilor țin de `docs/EDITORIAL.md`; regulile generale de acolo (testul ștergerii, fără explicarea interfeței, impersonal) sunt valabile și aici.

Tabelul cu fiecare text de acum și forma lui nouă e în `docs/COPY-DASHBOARD.md`.

**Reperul:** un panou de operațiuni, scris cum arată un dashboard Grafana sau Power BI ori un tabel INS. Etichetele sunt scurte. Fiecare cifră are nume, unitate și, dacă e o comparație, baza ei. O stare apare doar când cere ceva. Personalitatea brandului rămâne în aplicația fanului.

## Diagnoza

Vocabularul e în regulă. Lipsesc deciziile din spatele textului:
- **Nu există un glosar,** așa că aceeași măsură are trei nume („în roșu”, „peste 85%”, „plină”).
- **Intervalul, sursa și starea nu sunt spuse o dată, sus,** așa că fiecare etichetă le duce după ea („Minute în roșu, din 23:00”, „Scenă · aplicație, acum”).
- **Nu există un prag de relevanță,** așa că diferențele de 1–2% apar ca reușite („−1% mai bine”, în verde).

Tiparele vizibile sunt simptomele. Ghidul Wikipedia despre textul generat („Signs of AI writing”) spune la fel: semnele arată o problemă de fond, iar problema e acolo.

| Tipar | Exemple de pe ecrane |
| --- | --- |
| Etichete-propoziție, cu verb | „Au renunțat la coadă”, „Ore stat la coadă”, „Cine scrie mesajele”, „0 au primit · 0 au acceptat · 0 au ajuns” |
| Același șablon „subiect, calificativ”, repetat | „Central Stage, vârful”, „Oameni la coadă, în tot festivalul”, „Minute în roșu, pe zone, din 23:00” |
| Calcuri din engleză | „Cozile, la cel mai lung” (în română: „Cele mai lungi cozi”) |
| Fragmente fără nume, legate cu „·” | „35 min · vârf 100% la 23:06”, „Bar · aplicație și cameră, acum”, „13% · goală” |
| Fraze construite pentru efect | „o dată cu NIBIRU, o dată fără”, „ca la un festival real: …” |
| Importanță umflată | „−6% mai bine” (aceeași informație de două ori), verde la −1%, „+144%” calculat pe un procent |
| Un lucru cu mai multe nume | „în roșu” și „peste 85%”; „aglomerare” și „ocupare”; „Live” în meniu, „Harta festivalului” ca titlu |
| Termeni care se citesc în două feluri | „fără NIBIRU” (NIBIRU e numele site-ului și al festivalului, nu al sistemului: NIBIRU Arena, Berăria NIBIRU); „puncte date” (se citește „puncte de date”) |
| Aceeași etichetă, valori diferite | Muzeul Planetelor are 29 min în „Rezumatul serii” (estimare, de la 22:40) și 25 min în graficul pe zone (simulare, de la 23:00) |
| Mecanismul explicat în pagină | „…iar cine se plimbă prin apropiere poate veni”, „mai rar de cei flămânzi” |
| Afirmații pe care sistemul nu le știe | „Primele rânduri sunt libere”; „Artist nou” și „Headliner” ca nume în program |

## Reguli pentru text

### Glosar și consecvență

1. **Un singur termen pentru fiecare concept,** pe toate ecranele și în textele generate (glosarul de mai jos). „Intervenție” e doar numele colecției („Intervenții”, „Intervenții active”); fiecare element își spune felul: pont, pont de revenire, quest. „Șablon” și „NIBIRU AI” sunt surse de mesaje, nu feluri de intervenții.
2. **Fără termeni care se pot citi în două feluri.** „Fără NIBIRU” devine „Fără intervenții”; „puncte date” devine „puncte acordate”.
3. **Pe aceeași pagină, aceeași etichetă înseamnă aceeași valoare.** Când două secțiuni au surse sau intervale diferite, subtitlul fiecăreia le spune: „Valori estimate de la 22:40 până la 23:16.” și „Valori simulate de la prima intervenție (23:00) până la 23:16.”

### Etichete și titluri

4. **Eticheta unei cifre e un substantiv, 1–4 cuvinte, fără verb:** „Renunțări la coadă”, nu „Au renunțat la coadă”. Carbon, Polaris, GitLab, Power BI și dashboard-ul model al lui Stephen Few folosesc doar sintagme nominale.
5. **Fără apoziții cu virgulă în etichete.** Relația se spune cu prepoziție sau genitiv: „Vârf la Central Stage”, nu „Central Stage, vârful”.
6. **Titlul paginii e numele din meniu** („Live”, nu „Harta festivalului”). Titlurile care stau singure sunt nearticulate („Alerte”, „Intervenții”); articolul apare doar cu un complement („Rezumatul serii”). Sentence case, fără punct la final.
7. **Titlurile graficelor:**
   - Pe Live și Zone, titlul descrie ce se măsoară: „Ocupare pe zone”. Vederea se schimbă de la minut la minut, iar o concluzie fixă n-ar rămâne adevărată.
   - Pe Rezultate, titlul spune concluzia, în cel mult 10 cuvinte (ghidul UE pentru titlurile graficelor): „Intervențiile ridică vârful Central Stage de la 14% la 33%”. Concluzia se calculează din aceleași cifre ca graficul și folosește pragul de relevanță (regula 12). Nu se scrie de mână.
   - Unitatea și zona stau în subtitlu, cu unitatea în paranteză: „Ocupare (% din capacitate)”. Intervalul se spune o dată, sub titlul secțiunii (regula 3).

### Contextul, o singură dată

8. **Sursa și intervalul se spun o dată, sus.** Pe Live și Zone: „Estimare din aplicație, camere și declarațiile echipelor.” Ora o dă ceasul din bară. Pe rânduri apare doar excepția: datele mai vechi de 2 minute („Declarat acum 6 min”), iar camera e o iconiță, doar la zonele care o au.
9. **Unitatea stă în capul coloanei,** iar celula are doar numărul: capul „Timp peste 85% (min)”, celula „35”. Pe telefon, unde capul de tabel dispare, eticheta trece lângă valoare: „Timp peste 85%: 35 min”.

### Comparații

10. **Baza comparației are un singur nume,** „Fără intervenții”, și se spune o dată pentru fiecare cifră.
11. **Diferența are semn, valoare absolută, apoi procent:** „−16 min (−6%)”. Între două procente, diferența e în puncte procentuale: de la 14% la 33% înseamnă „+19 pp”, nu „+144%”. Fără „mai bine” sau „mai rău”: semnul dă direcția, iar culoarea spune dacă e bine. Textul pentru cititoarele de ecran spune sensul în cuvinte.
12. **Sub pragul de relevanță, diferența rămâne gri:** sub 3% în valoare relativă, sub 2 pp la procente. Altfel cititorul nu mai crede nici verdele de la Central Stage. Diferența și pragul se calculează din cifrele afișate, rotunjite: lângă 33% și 14% scrie „+19 pp”, iar două diferențe afișate ca −3% au aceeași culoare.
13. **O tendință are mărime și interval:** „+6 min în ultimele 3 min”, nu „urcă”.
14. **Zero măsurat și lipsa datelor arată diferit.** „0” înseamnă că s-a măsurat zero. „—” înseamnă că nu se poate măsura, cu motivul în tooltip: „Fără cameră”.

### Rânduri și separatoare

15. **O informație care are nume primește o coloană sau o etichetă.** „35 min · vârf 100% la 23:06” devine coloanele „Timp peste 85% (min)” și „Vârf”. O valoare stă în aceeași celulă cu ora ei doar legată gramatical: „100% la 23:06”.
16. **„·” nu se folosește în dashboard** (excepție: titlul filei din browser, „Zone · NIBIRU”). Nici două puncte la mijlocul unei fraze, ca legătură; două puncte rămân doar între o etichetă și valoarea ei („Coadă la Food Corner: 25 min”). Nici virgulă în titluri. Două informații de pe același rând au fiecare eticheta ei sau sunt legate prin gramatică: „1 pont și 1 quest”.
17. **Ce e la fel pe toate rândurile nu se repetă pe fiecare rând.** Tipul zonei devine antet de grup (Scene, Baruri, Mâncare, Experiențe, Sponsori). Ordinea rândurilor rămâne fixă, ca tabelul să nu sară în timpul serii.

### Stări

18. **O stare apare doar la excepții** (Carbon, GOV.UK, Few). „Plină” apare peste 85%. „Goală” apare doar acolo unde declanșează ceva: o scenă cu set în desfășurare sub 30%. „Normală” nu se afișează. Starea se spune în text sau formă, nu doar prin culoare.

### Metodologie și note

19. **Metodologia e un tabel, nu proză.** Ipotezele devin „Parametru / Valoare”, sub grafice, cu valorile exacte din `src/sim/params.ts`. Fără „ca la un festival real”, „aproximativ” sau „mai rar”.
20. **O notă spune faptul, fără justificare:** „Capacitățile zonelor sunt estimate.”

### Acțiuni

21. **Butonul spune acțiunea și obiectul ei,** la imperativ, persoana a II-a singular, ca în restul aplicației: „Oprește pontul”, „Oprește quest-ul”, „Revino la 22:40”. Butonul nu promite mai mult decât face: „Repornește seara” ar spune că seara pornește, dar ea se întoarce la 22:40 pe pauză. Fără expresii idiomatice („Ia-o de la capăt”).
22. **Controalele au ca etichetă un substantiv:** „Sursa mesajelor”, „Viteză”.
23. **Ce are un sfârșit arată ora la care se termină:** „Până la 23:46”, nu „încă 30 min”.

### Texte generate

24. **Motivul unei intervenții e o linie de date:** măsura, valoarea, pragul, destinatarii. „Ocupare 13%, sub pragul de 30%. Destinatari: fanii care se plimbă sau stau la scene și experiențe, pe o rază de 350 m.” Aceeași cerință intră în promptul NIBIRU AI (`src/quests/claude.ts`, câmpul `reason`).
25. **Pâlnia unei intervenții e un rând de cifre cu nume:** „Destinatari”, „Acceptări”, „Sosiri”, „Puncte acordate”. Cât timp toate sunt 0, rândul e înlocuit de „Niciun destinatar încă”.
26. **Un șablon nu afirmă ce sistemul nu știe.** „Primele rânduri sunt libere” dispare. Numele din program sunt nume, nu descrieri: „Artist nou”, „Headliner” și „Live set” se înlocuiesc cu nume fictive de artiști.

## Reguli pentru design

27. **Grupare pe tip, cu antet de grup;** fără subtitlu gri pe fiecare rând.
28. **O singură culoare de alarmă, legată de un singur prag.** În tabel, bara e gri până la 85% și roșie peste. Harta rămâne heatmap, cu scala ei continuă și cu legenda în praguri: „Sub 30%”, „30–85%”, „Peste 85%”. Când jumătate din tabel e colorat, culoarea nu mai atrage atenția (Grafana: culori cu sens, legate de praguri).
29. **Etichete pe linii sau legendă, nu amândouă.** Graficele cu linii au deja numele la capătul liniilor, deci pierd legenda de sus. Graficul pe zone (punctele) o păstrează.
30. **Cifre tabulare, aliniate la dreapta,** cu același număr de zecimale pe coloană.
31. **Linia punctată din graficul mic se explică o dată, în capul coloanei:** „Ultimele 30 min (prag 85%)”.
32. **Cifrele cheie sunt cel mai mare text de pe ecran.** Titlul paginii nu le întrece.
33. **Intervențiile de pe hartă sunt discrete:** un inel subțire la quest, o linie fină cu vârf mic la pont, un inel punctat fin la pontul de revenire, toate cu grosimea fixă în pixeli. Heatmap-ul rămâne cel mai puternic element de pe hartă. Când organizatorul ține mouse-ul pe un card din „Intervenții active” (sau ajunge la el cu tastatura), forma lui se îngroașă, iar celelalte se estompează.

## Româna

Sursele nu sunt de acord peste tot. Am ales câte o formă și o ținem peste tot.

| Ce | Forma | Motivul |
| --- | --- | --- |
| Procent | „85%”, fără spațiu | ca INS și BNR, și ca aplicația acum; Microsoft, SI și `Intl` pun spațiu |
| Puncte procentuale | „pp” lângă cifre; „puncte procentuale” în tooltip | BNR; „p.p.” e și el folosit, dar alegem o singură formă |
| Minute | „min”, fără punct | simbol SI, ca „h”; DOOM3 și `Intl` scriu „min.”, deci formatul rămâne scris de mână |
| Mii și zecimale | „66.955”, „12,5” | DOOM3, CLDR |
| Minus | „−” (U+2212), lipit de număr | |
| Interval | „22:40–23:40”, cu linie de pauză scurtă (–) fără spații | |
| Lipsă de date | „—”, cu tooltip | ghidul de stil al UE |
| „de” după numeral | de la 20 în sus, prin `count` din `src/lib/format.ts` | DOOM3; „1.403 ore”, „66.955 de puncte” sunt deja corecte |
| Ora | „23:06”, ceas de 24 de ore | |
| Acordul stării | „Plină”, „Goală” doar unde „zona” e subînțeleasă (coloana „Stare”, „Zone pline”); într-o frază care începe cu numele zonei se folosește pragul: „Muzeul Planetelor peste 85% în ultimele 5 min” | numele zonelor au toate genurile („Muzeul”, „Food Corner”, „Bar Arena”) |
| Ghilimele, diacritice | „…”; ș și ț cu virgulă dedesubt | Microsoft, Mozilla |

## Glosar

| Concept | Termenul | Nu se folosește |
| --- | --- | --- |
| câtă lume e într-o zonă, față de capacitate | ocupare (%) | aglomerare, încărcare |
| zonă peste pragul de 85% | timp peste 85%; starea „Plină” | în roșu, minute în roșu |
| suma timpului peste 85% pe toate zonele | timp total peste 85% | timp peste 85% (fără „total”) |
| valoarea de la care se schimbă o stare sau pornește o intervenție | prag | linie, limită |
| maximul ocupării în seară | vârf | „vârful” ca etichetă singură |
| timpul estimat de așteptare | coadă (min) | |
| maximul cozii în seară | coadă maximă | coadă max., cozile la cel mai lung |
| oameni numărați (în festival, la coadă) | persoane | oameni, lume |
| oameni cu aplicația, care primesc mesaje | fani | utilizatori |
| cei care pleacă de la coadă fără să cumpere | renunțări la coadă | au renunțat |
| persoane × timp la coadă | timp total la coadă (ore) | ore stat la coadă, ore-om |
| seara fără intervenții | Fără intervenții | fără NIBIRU, referință |
| pont sau quest | intervenție (doar pentru colecție) | acțiune, mesaj |
| pontul care spune când scade coada | pont de revenire (de decis) | „Pont: coada scade” |
| locul spre care trimite intervenția | destinație | țintă |
| cine a scris mesajul | sursa mesajului: NIBIRU AI sau Șablon | „Cine scrie” |
| puncte pentru fani | puncte acordate | puncte date |
| fanii care au primit o intervenție | destinatari | au primit, notificări trimise |
| cei care au acceptat-o | acceptări | au acceptat |
| cei care au ajuns la destinație (la pont, au și plătit acolo) | sosiri | au ajuns, ajunși |
| sursele cifrelor | Aplicație, Cameră, Declarat | echipă, „aplicația” articulat |

## Unde sursele se contrazic și ce am ales

- **Titluri-concluzie.** Ghidul UE le recomandă pentru grafice explicative și le exclude din dashboarduri. Le folosim doar pe Rezultate, calculate din date.
- **„pp” sau „p.p.”** Ambele apar în română. Alegem „pp” (BNR).
- **Una sau două trepte de alarmă.** O treaptă „Aglomerată” ar cere un prag nou, pe care restul sistemului nu-l are (alertele, minutele peste prag și linia din grafic folosesc 85%). Rămâne o singură treaptă.
- **„≈” pe fiecare valoare estimată.** Pe Live și Zone toate valorile sunt estimate, deci semnul s-ar repeta peste tot. Spunem o dată, sus, „Estimare”, iar pe Rezultate fiecare secțiune își spune sursa (regula 3).
- **Spațiu înainte de %.** Microsoft, SI și `Intl` pun spațiu; INS și BNR nu. Păstrăm forma fără spațiu, deja folosită în aplicație.

## De decis

La implementare (12 decembrie) s-au aplicat variantele propuse: „pont de revenire”, pragul de relevanță de 3% și 2 pp, numele fictive din program. Rămân deschise:

- **Barele gri în tabel** (regula 28) schimbă decizia din `docs/DESIGN.md` că zona are aceeași culoare pe toate ecranele. Harta rămâne cum e.
- **Pragul pentru scena goală:** alerta pornește sub 20% (`EMPTY_STAGE`), dar starea „Goală” și quest-urile folosesc 30% (`EMPTY_BELOW`, `QUEST_TARGET_MAX_LOAD`). Ori un singur prag, ori alerta spune pragul ei.

## Verificare

Înainte de commit, fiecare text nou din dashboard trece prin aceste întrebări. `docs/COPY-DASHBOARD.md` arată răspunsurile pentru fiecare text de acum.
1. Termenul e cel din glosar și e folosit la fel peste tot?
2. Eticheta e un substantiv, fără verb? (Nu se aplică la butoane, propoziții și titluri-concluzie.)
3. Fiecare cifră are nume și unitate?
4. Comparația își numește baza, iar diferența mică e gri?
5. Fără „·”, fără virgulă în titlu, fără două puncte ca legătură în frază?
6. Nicio propoziție nu explică interfața sau metoda?
7. Textul spune exact ce face sistemul: pragul, acțiunea, momentul? (Adăugată după verificarea din 12 decembrie: „destinația s-a umplut” pentru un quest care se oprește la 70% trecea primele șase întrebări.)

**Testul automat** (de adăugat în `test/`): caută în `src/components/organizer`, `src/night` și `src/quests/templates.ts` expresiile „·”, „în roșu”, „mai bine”, „mai rău”, „aglomer”, „fără NIBIRU”, „puncte date”.

**Testul coordonatorului:** arată ecranul unui coordonator de tură și întreabă-l ce ar face în următoarele 30 de secunde. Dacă nu știe, textul încă explică sistemul în loc să-i spună ce are de făcut.

## Surse

**Design systeme și ghiduri de dashboard**
- Carbon: [Data table](https://carbondesignsystem.com/components/data-table/usage/), [Chart anatomy](https://carbondesignsystem.com/data-visualization/chart-anatomy/), [Legends](https://carbondesignsystem.com/data-visualization/legends/), [Status indicators](https://carbondesignsystem.com/patterns/status-indicator-pattern/), [Empty states](https://carbondesignsystem.com/patterns/empty-states-pattern/)
- Polaris: [Grammar and mechanics](https://raw.githubusercontent.com/Shopify/polaris/main/polaris.shopify.com/content/content/grammar-and-mechanics.mdx), [Data table](https://raw.githubusercontent.com/Shopify/polaris/main/polaris.shopify.com/content/components/tables/data-table.mdx)
- GitLab Pajamas: [UI text](https://design.gitlab.com/content/ui-text), [Charts](https://design.gitlab.com/data-visualization/charts), [Single stat](https://design.gitlab.com/data-visualization/single-stat), [Table](https://design.gitlab.com/components/table)
- Power BI: [Dashboard design tips](https://learn.microsoft.com/en-us/power-bi/create-reports/service-dashboards-design-tips), [KPI](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-kpi), [Card](https://learn.microsoft.com/en-us/power-bi/visuals/power-bi-visualization-card)
- Grafana: [Dashboard best practices](https://grafana.com/docs/grafana/latest/dashboards/build-dashboards/best-practices/), [UX writing](https://grafana.com/docs/writers-toolkit/write/style-guide/ux-writing/)
- GOV.UK: [Tag](https://design-system.service.gov.uk/components/tag/), [Table](https://design-system.service.gov.uk/components/table/)
- NN/g: [Dashboards and preattentive processing](https://www.nngroup.com/articles/dashboards-preattentive/), [Data tables](https://www.nngroup.com/articles/data-tables/), [UX writing FAQs](https://www.nngroup.com/articles/ux-writing-faqs/)
- Cloudscape: [Timestamps](https://cloudscape.design/patterns/general/timestamps/)

**Vizualizarea datelor și statistică**
- Stephen Few: [Why most dashboards fail](https://www.perceptualedge.com/articles/misc/WhyMostDashboardsFail.pdf), [Common pitfalls in dashboard design](https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf)
- Uniunea Europeană: [Titlurile vizualizărilor](https://data.europa.eu/apps/data-visualisation-guide/guidelines-for-visualisation-titles)
- UK Analysis Function: [Charts](https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-charts/), [Tables](https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-tables/)
- ONS: [Percentages](https://service-manual.ons.gov.uk/content/numbers/percentages)
- Office for Statistics Regulation: [despre adjectivele evaluative](https://osr.statisticsauthority.gov.uk/blog/compliant-toddlers-and-minor-train-delays/)
- Datawrapper: [Text in data visualizations](https://www.datawrapper.de/blog/text-in-data-visualizations/)

**Text generat**
- Wikipedia: [Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing)
- Reinhart et al., PNAS 2025: [Do LLMs write like humans?](https://arxiv.org/abs/2410.16107)
- Kobak et al., Science Advances 2025: [Excess vocabulary](https://arxiv.org/abs/2406.07016)

**Română**
- Microsoft: [Romanian Localization Style Guide](https://download.microsoft.com/download/9/c/d/9cd86a60-685a-477f-9286-a610addd10e8/ron-rou-StyleGuide.pdf)
- Mozilla: [ghidul de stil pentru română](https://github.com/Jobava/mozilla-localization/blob/master/ROMANIAN-STYLE-GUIDE.md)
- DOOM3: [Studiu introductiv, semne grafice](https://doom.lingv.ro/studiu_introductiv/semne_grafice)
- Uniunea Europeană: [Ghidul de stil interinstituțional](https://style-guide.europa.eu/ro/)
- IATE: [baza terminologică a UE](https://iate.europa.eu)
