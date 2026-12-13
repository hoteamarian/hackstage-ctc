# Scenariul „Concert la Arena”

**Pe scurt:** în festival sunt 40.000 de oameni, dintre care 30.000 sunt la concertul din NIBIRU Arena și 10.000 prin festival. Barurile de lângă Arena au cozi lungi. Optimizarea face două lucruri:

- **Ponturi:** le spune celor din aceste cozi unde găsesc băuturi cu o coadă scurtă.
- **Quest-uri:** îi mută pe cei din zonele aglomerate ale festivalului la standurile goale ale partenerilor.

Dashboard-ul arată cât timp de stat la coadă s-a economisit, față de aceeași seară fără optimizare.

## Povestea demo-ului (22:10–23:00)

| Ora | Ce se vede |
|---|---|
| 22:10 | Barurile de lângă Arena au cozi de ~25 min în medie, cea mai lungă de ~45 min. Barurile mai depărtate n-au coadă. |
| 22:12 | Primul pont: „Coadă de 41 min la barurile de lângă Arena. Food Corner: fără coadă (3 min de mers). Bar Central: 2 min (5 min de mers).” Cei din coadă care câștigă timp se mută. |
| 22:14–22:18 | Quest-uri la standurile goale ale partenerilor, pentru cei din zonele aglomerate. Fiecare are textul misiunii lui din „Misiuni și hunt”. |
| 22:25 | Coada medie de lângă Arena e ~14 min, față de ~24 fără optimizare. |
| 23:00 | Rezultatele: ore economisite, oameni mutați, renunțări evitate, încasări în plus. |

## Regulile (src/quests/rules.ts)

- **Mulțimea:** exact 75% din oameni au venit pentru concert (`CONCERT_SHARE`). Cât timp se cântă, ei merg doar la Arena, iar ceilalți niciodată. Cine iese după o băutură se întoarce la concert.
- **Pontul:**
  - **Când pornește:** când o coadă de lângă Arena ajunge la 15 min. E unul singur și ajunge la toate cele 7 locuri de lângă Arena.
  - **Unde trimite:** spre orice loc cu băuturi unde timpul total e scurt, inclusiv barurile de lângă Arena. Timpul total = drumul până acolo + coada de acolo + drumul în plus înapoi la concert. Locul trebuie să scutească cel puțin 10 min față de coada de lângă Arena. Un bar apropiat cu 8 min de coadă poate bate unul departe cu 1 min. Pontul ia cele mai rapide 5 locuri.
  - **Fiecare om** alege locul cel mai rapid pentru el, de unde stă.
  - **Câți oameni trimite:** la fiecare loc, câți pot fi serviți cât timp coada de acolo încă scutește 10 min, dar cel puțin până la 8 min de coadă și niciodată peste 15. Cifra se recalculează la 2 minute.
  - **Cât durează:** 10 min. Cât timp cozile rămân lungi, pornește următorul pont, cu locurile libere de atunci.
- **Quest-ul:** fiecare stand de partener are un quest, luat din „Misiuni și hunt” (`src/data/missions.ts`), cu titlul și textul de acolo:
  - Kosmo Cola: „Gustă noua Kosmo Cola Zero”;
  - RevoPay: „Roata norocului RevoPay” (cel cu cont deschis e doar 18+, deci nu intră);
  - Mango Mobile: „Telefonul la încărcat”.

  - **Când pornește:** cât timp standul e sub 30% (lila pe hartă), dacă există zone aglomerate.
  - **Cine îl primește:** cei care stau într-o zonă cu ocupare de 30% sau mai mult (roz sau roșu pe hartă). Nu intră scenele, intrările, barurile de lângă Arena (ele au pontul) și standurile.
  - **Zonele se recalculează** la 2 minute.
  - **Se oprește** la 70%.

  Kosmo Cola e și destinație de pont, pentru că vinde băuturi.
- **AI-ul:** scrie doar ponturile. Codul alege locurile și calculează cifrele, iar Claude (Haiku 5.5) scrie titlul, textul și motivul. Codul verifică textele: fiecare loc e numit, niciun alt bar nu apare, minutele și punctele sunt cele din fapte. La orice problemă scrie șablonul. Quest-urile nu trec pe la AI.

## Ce s-a măsurat (`pnpm sim:effect`, 30 de seri pereche, 22:10–23:00)

| | Fără optimizare | Cu optimizare |
|---|---|---|
| Coada medie lângă Arena | 24,8 min | 16,9 min (14,8 la 23:00) |
| Cea mai lungă coadă lângă Arena, după 22:20 | 51 min | 35 min |
| Timp total la cozi | 1.037 ore | 777 ore (**−260 ore**) |
| Renunțări la coadă | 1.453 | 655 |
| Încasări | | +37.600 lei |

Fiecare rând e mai bun în 30 din 30 de seri.

- **Cine s-a mutat:** ~1.940 de oameni, care au așteptat ~1 min la locul nou.
- **La sponsori:** ~277 de vizite prin quest-uri (255–300). Puțini oameni stau în zonele aglomerate; cu regula veche (toți cei care se plimbau la cel mult 350 m de stand) erau ~820.

**Barurile de lângă Arena ca destinații** (decizie a lui Marian, 13 decembrie): fără ele, doar cu locuri departe și cu coadă de cel mult 5 min, rezultatul era mai bun: 15,7 min coada medie și −300 de ore. Explicația: barurile de lângă Arena au împreună un număr fix de case.
- Cine se mută de la un bar al Arenei la altul câștigă el, dar coada celor de acolo crește cu el.
- Mutările spre Food Corner sau Bar Central pun la lucru case care altfel stăteau degeaba.

**De ce coada de lângă Arena nu scade la 5 min:** drumul până la un bar liber (~3–5 min) plus drumul în plus înapoi la concert (~3 min) fac ca, sub ~13 min de coadă, să nu mai merite mutarea. Aici se oprește echilibrul.

Cu ipoteze mai mari (aplicația 60%, pontul acceptat de 80%) coada medie ajunge la 13,8 min, deci câștigul e mic. De aceea rămân ipotezele de bază.

## Ipotezele (pagina Rezultate, „Ipoteze”)

- Aplicația cu locația pornită: 40% din fani.
- Pontul: acceptat de 70% la un câștig de 15+ min, de mai puțini sub, de nimeni sub 5 min.
- Răbdarea la coadă: ~24 min pentru jumătate din fani (`PATIENCE_SCALE` 2,5). Cozile de ~40 de minute de lângă Arena vin din ea.
- Estimarea cozii: sub 5 min față de adevăr în 90% din minute. La barurile mici de lângă Arena (3 case, cozi de 40 min) e sub 8 min, în 85% din minute.

## Aplicația fanului (`/app/harta`, „Fan alături”)

Fanul primește ponturile și quest-urile în timp real, după aceleași reguli ca oamenii simulați (`src/components/fan/fan-alerts.ts`). „Tu” îl muți manual pe hartă.

- **Pontul:** dacă ești chiar la un bar de lângă Arena (cel mult 30 m de pin). Simularea îi prinde și pe cei care merg spre bar, de la 100 m. „Tu” însă e pus pe hartă, nu merge spre bar, iar Food Corner, unde trimite pontul, e la mai puțin de 100 m de barurile Arenei. Notificarea arată:
  - coada de la barul tău;
  - locurile unde te trimite, cel mai rapid pentru tine primul: minutele până ai băutura (drumul de unde ești + coada), cu drumul și coada dedesubt. Locul în care ești deja nu apare. Apăsat, un loc deschide traseul.
- **Quest-ul:** dacă stai într-o zonă aglomerată a lui și nu ești la un bar cu pont. Notificarea arată zona aglomerată, standul liber, misiunea, punctele și traseul.
- **O dată:** fiecare îți apare o dată, cel mult un pont și un quest la 30 de minute de festival. Dacă intri în zona unui pont sau quest care rulează deja, îl primești atunci. După „Revino la 22:10” vin din nou.

## Harta organizatorului

Lângă fiecare bar, Food Corner și Terasa Arena apar minutele de coadă, din estimarea organizatorului:

- **roșu:** de la 15 min;
- **verde:** locurile unde trimite pontul activ, inclusiv standul Kosmo Cola, care n-are cameră;
- **alb:** restul.

Săgețile pontului pleacă de la barul de lângă Arena cu cea mai lungă coadă în acel minut. Fiecare cifră stă pe partea bulinei unde are loc la mărimea hărții (`placeBadges`, `src/lib/crowd-layout.ts`). Una care nu încape nicăieri nu se afișează.
