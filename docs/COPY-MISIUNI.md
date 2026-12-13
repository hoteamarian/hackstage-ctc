# Auditul textelor: misiuni și quest-uri

Procedura: `docs/AUDIT-TEXT.md`, pașii 1–4, pe 13 decembrie 2026. Persoana: „tu”. Glosarul aplicației fanului: `docs/COPY-FAN.md`.

Ce intră: misiunile (`src/data/missions.ts`), lista și detaliul lor (`MissionList.tsx`, `MissionDetail.tsx`), recompensa (`RewardDialog.tsx`), notificarea de pont sau de quest de pe hartă (`festival-alerts.tsx`), misiunile live (`live-missions.ts`), textele quest-urilor din planificator (`src/quests/templates.ts`, ofertele din `src/data/quests.ts`) și formularul în care organizatorul scrie misiunile (`MissionForm.tsx`, `catalog-store.ts`). Treasure hunt-ul nu intră; e în `docs/COPY-FAN.md`.

**Starea:** aplicat în cod pe 13 decembrie 2026, cu deciziile lui Marian de la „Decizii”. Rândurile 26, 30 și 38 rămân cum erau (decizia 1).

## De ce par neprofesionale

- **Fiecare card spune același lucru de trei ori.** Titlul, rândul cu locul și descrierea repetă locul și acțiunea („Top-up fără comision” / „Top-up la 113 m” / „…la Top-up”). Apoi descrierea povestește validarea, deja spusă pe eticheta „Cod de la staff”.
- **Descrierile sunt un tutorial la prezent:** „Iei…, scanezi…”, „Check-in când ajungi”. O misiune spune ce ai de făcut, la imperativ, o dată.
- **Titlurile n-au un tipar.** Unele sunt la imperativ („Gustă…”), altele sunt substantive („Dance-off Kosmo Cola”) sau descriu un rezultat („Cont RevoPay deschis la stand”). Altele numesc un beneficiu în loc de sarcină („Top-up fără comision”).
- **Marketing și promisiuni** pe care aplicația nu le știe: „noua”, „în 5 minute”, „Orice ai câștiga”.
- **Ocuparea are patru vocabulare și două seturi de praguri:**
  - legenda „liber / ocupat / plin”;
  - „Standul e liniștit”;
  - „Revino când scade aglomerația”;
  - „liber” în notificare.
  Bulina verde înseamnă sub 30% la misiunile din catalog și sub 50% la cele live.
- **Două texte spun ce nu face sistemul** (regula 21):
  - un quest live afișează voucherul misiunii, dar nu-l acordă;
  - titlul unui quest live cere o cumpărare, dar sistemul verifică doar sosirea.

## Cardul din captură

| | Acum | Propus |
| --- | --- | --- |
| Etichete | „Cod de la staff”, „toată ziua” | „Cod de la staff” |
| Titlu | „Top-up fără comision” | „Încarcă cel puțin 50 lei pe brățară” |
| Loc | „Top-up la 113 m de tine (2 min pe jos)” | rămâne |
| Descriere | „Încarci brățara cu cel puțin 50 lei la Top-up. Casierul îți dă codul.” | „Fără comision.” |
| Recompensă | „+30 Beach, Coins!” | rămâne |

## 1. Misiunile

Sursa: `src/data/missions.ts`. Tiparul: **titlul e acțiunea, la imperativ**, și stă singur în istoric și în dialogul de recompensă. **Descrierea spune doar o condiție pe care titlul, locul și etichetele n-o spun**, altfel lipsește (decizia 3). Brandul apare în titlu doar când e numele produsului, pentru că lista grupează deja pe sponsor.

| # | Misiunea | Acum (titlu / descriere) | Propus (titlu / descriere) | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `orbit-refill` | „Gustă noua Kosmo Cola Zero” / „Iei o doză de Kosmo Cola Zero de la standul Kosmo Cola. După ce plătești, scanezi QR-ul de pe tejghea.” | „Cumpără o Kosmo Cola Zero” / *(fără descriere)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2, 7, 21 |
| 2 | `orbit-dance` | „Dance-off Kosmo Cola” / „Intri în dance-off-ul din fața scenei, între seturi. Prezentatorul dă codul fiecărui participant.” | „Intră în dance-off” / „Are loc între seturi.” | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2 |
| 3 | `nova-roata` | „Roata norocului RevoPay” / „Învârți roata la standul RevoPay. Orice ai câștiga, staff-ul îți dă codul.” | „Învârte roata norocului” / *(fără descriere)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2, ștergere |
| 4 | `nova-cont` | „Cont RevoPay deschis la stand” / „Doar 18+, cu buletinul. Contul se deschide la stand, în aplicația RevoPay, în 5 minute.” | „Deschide un cont RevoPay” / „Ai nevoie de buletin.” | ✓ | — | — | — | ✓ | ✓ | ✓ | 2, 22 |
| 5 | `nova-topup` | „Top-up fără comision” / „Încarci brățara cu cel puțin 50 lei la Top-up. Casierul îți dă codul.” | „Încarcă cel puțin 50 lei pe brățară” / „Fără comision.” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 2, 21 |
| 6 | `lunar-incarcare` | „Telefonul la încărcat” / „Lași telefonul la încărcat sau iei un powerbank. Check-in când ajungi la stand.” | „Încarcă-ți telefonul” / *(fără descriere)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2 |
| 7 | `lunar-roata` | „Poză din roata panoramică” / „Urci în roată și faci o poză de sus. Check-in când ajungi la roată.” | „Fă o poză din roată” / *(fără descriere)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2 |
| 8 | `comet-mostra` | „Mostră de chipsuri Chipo” / „Iei o mostră de la standul Chipo din Food Corner și scanezi QR-ul de pe tavă.” | „Ia o mostră de chipsuri Chipo” / *(fără descriere)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2 |
| 9 | `forno-felie` | „Felie de pizza după concert” / „Cumperi o felie de la Pizza Shack, în Food Corner. Arăți bonul și primești codul.” | „Cumpără o felie de pizza” / „Păstrează bonul.” | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2, 19 |
| 10 | `lemon-limonada` | „Limonadă de la Lemonella” / „Comanzi o limonadă la Bar Promenadă și scanezi QR-ul de pe pahar.” | „Comandă o limonadă Lemonella” / *(fără descriere)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2 |
| 11 | `kafe-cafea` | „Cafea după miezul nopții” / „După 00:00, cafeaua de la Bar Central e de la Moonbucks. Barmanul îți dă codul.” | „Comandă o cafea Moonbucks” / *(fără descriere)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2 |
| 12 | `polar-inghetata` | „Înghețată în parc” / „Iei o cupă de la căsuța Frozzy din parc și scanezi QR-ul de pe tejghea.” | „Ia o înghețată Frozzy” / *(fără descriere)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2 |
| 13 | `solaris-proba` | „Probează o piesă Push&Bear” / „Probezi orice piesă din colecția de vară. Staff-ul de la cabină îți dă codul.” | titlul rămâne / *(fără descriere)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 7 |
| 14 | `nibiru-muzeu` | „Tur ghidat la Muzeul Planetelor” / „Turul pornește la fiecare oră fixă. Check-in la intrarea în muzeu.” | „Fă turul ghidat al muzeului” / „Pornește la fiecare oră fixă.” | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2 |
| 15 | `nibiru-hype` | „Tobogane la Hype Play” / „Cobori pe un tobogan la Hype Play. Check-in când ajungi.” | „Coboară pe un tobogan” / *(fără descriere)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2 |
| 16 | `nibiru-reciclare` | „5 pahare la reciclare” / „Aduci 5 pahare goale la punctul de colectare de lângă Bar Intrare. Voluntarii îți dau codul.” | „Adu 5 pahare goale la reciclare” / „Punctul de colectare e lângă bar.” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 2 |
| 17 | `nibiru-checkin` | „Prima intrare în festival” / „Check-in la intrarea nord, prima dată când ajungi în seara asta.” | „Intră în festival” / *(fără descriere)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 1, 2 |
| 18 | `orbit-refill`, voucher | „A doua doză Kosmo Cola gratuită” | „A doua Kosmo Cola gratuită” (forma ofertei din `quests.ts`) | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 25 |
| 19 | `lunar-incarcare`, voucher | „Powerbank împrumutat o oră” | „Powerbank pentru o oră” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 20 |
| 20 | Eticheta intervalului (`MissionDetail.tsx`) | „toată ziua” pe 7 misiuni | dispare când misiunea e disponibilă toată seara; rămân doar intervalele („22:00–23:00”) | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 4, ștergere |

Validarea nu se mai povestește în descrieri: o spune eticheta („Scanare QR”, „Cod de la staff”, „Check-in GPS”), iar pasul de validare cere exact ce trebuie.

## 2. Lista de misiuni

Sursa: `src/components/missions/MissionList.tsx`, `live-missions.ts`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 21 | Rândul de sub titlu | „{n} disponibile și {m} făcute. Recompensele sunt în Beach, Coins!” | „{n} disponibile și {m} făcute” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, ștergere |
| 22 | Bulina de lângă fiecare rând și legenda de jos | bulină verde, galbenă sau roșie; legenda „liber”, „ocupat”, „plin” | dispar. Excepțiile au deja text: „×2 acum”, „Plin acum”, iar misiunile live au „Ocupare: 15%” | ✓ | — | — | — | ✓ | ✓ | ✓ | 4, 27, 37 |
| 23 | Rândul unei misiuni live | eticheta „Live”, apoi „{loc} la {m} m de tine, până la 23:46” | eticheta „Până la 23:46”, apoi „{loc} la {m} m de tine” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 12, 19 |
| 24 | Al doilea rând al unei misiuni live | „Ocupare acum 15%. 12 fani au pornit deja” | „Ocupare: 15%. 12 fani au pornit” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 2, 13 |
| 25 | `fansLabel` (lista și detaliul) | „Fii primul care pornește” / „Un fan a pornit deja” / „{n} fani au pornit deja” | la 0 nu apare / „Un fan a pornit” / „{n} fani au pornit” (cu „de” prin `count`) | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 4, 7, Româna |
| 26 | Oferta sub o misiune live | „A doua doză Kosmo Cola gratuită”, fără etichetă | rămâne (decizia 1); textul devine „A doua Kosmo Cola gratuită” prin rândul 18 | ✓ | — | — | — | ✓ | ✓ | — | 25 |

## 3. Detaliul misiunii

Sursa: `src/components/missions/MissionDetail.tsx`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 27 | Caseta misiunii live | „De ce acum” / „Lansat de echipa festivalului la 23:00” / „Ocupare acum la Central Stage: 13%” / „12 fani au pornit deja” | fără casetă și fără titlu: „Ocupare: 13%. 12 fani au pornit” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 2, 7 |
| 28 | Recompensa dublă | „+80 Beach, Coins!”, apoi caseta „Standul e liniștit acum: primești dublu.” | „+80 Beach, Coins! (×2 acum)” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 13, 21 |
| 29 | Locul plin | „E plin acum. Revino când scade aglomerația.” | „Plin acum. Misiunea se redeschide sub 75% ocupare.” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 21, 25 |
| 30 | Oferta unei misiuni live | „A doua doză Kosmo Cola gratuită”, fără etichetă | rămâne (decizia 1) | ✓ | — | — | — | ✓ | ✓ | — | 25 |
| 31 | Butonul misiunii 18+ | „Disponibilă doar pentru 18+” | „Doar pentru 18+” | ✓ | — | — | — | ✓ | ✓ | ✓ | ștergere |

## 4. Recompensa

Sursa: `RewardDialog.tsx`, `use-missions-layer.tsx`. Titlul misiunii e acum la imperativ, deci nu mai poate fi titlul dialogului de după („Cumpără o Kosmo Cola Zero”, cu confetti).

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 32 | Titlul și rândul de sub el, la o misiune | „{titlul misiunii}” / „Oferit de {sponsor}” | „Misiune făcută” / „{titlul misiunii}” / „Oferită de {sponsor}”. La treasure hunt rămâne „Comoara planetelor” / „Oferit de {sponsor}” | ✓ | — | — | — | ✓ | ✓ | ✓ | 21, 25 |

## 5. Notificarea de pe hartă

Sursa: `src/components/fan/festival-alerts.tsx`. Pontul și quest-ul care ajung la fan acolo unde stă „Tu”.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 33 | Eticheta de sus | „Pont” / „Quest” | „Pont” / „Misiune” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 25 |
| 34 | Pont, primul rând | „Ești la Bar Arena 2 (B5): 25 min de coadă.” | „Coadă aici: 25 min” | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | 2, 13, 15 |
| 35 | Pont, sub fiecare loc | „3 de mers · 5 coadă” / „3 de mers · fără coadă” | „3 min de mers și 5 min la coadă” / „3 min de mers, fără coadă” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 14 |
| 36 | Quest, primul rând | „Ești la {loc} ({pin}): 92% ocupat.” | „Ocupare aici: 92%” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 2, 13, 25 |
| 37 | Quest, starea standului | „liber” | „Liber” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 10 |
| 38 | Quest, recompensa | „Primești 150 Beach, Coins! când ajungi.” | rămâne (decizia 1): misiunea live se validează la sosire | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 21 |

Pontul păstrează titlul („Coadă de 41 min la barurile de lângă Arena”) și rândul „Primești 20 Beach, Coins! când plătești acolo.” Titlul își numește baza („la barurile”), iar „Coadă aici” e coada fanului, deci cele două cifre nu se contrazic.

## 6. Quest-urile din planificator

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 39 | `templates.ts`, titlul de rezervă | „Quest la {loc}” | „Misiune la {loc}” | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |
| 40 | `quests.ts`, oferta de la Bar Central | „Al doilea suc la jumătate de preț” | „−50% la al doilea suc” (ca „−50% la a doua limonadă”) | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 25 |

Un quest ia titlul și descrierea misiunii de la standul lui (`STAND_QUESTS`): Kosmo Cola, RevoPay (roata) și Mango Mobile. Rândurile 1, 3 și 6 sunt deci și textele quest-urilor, inclusiv citatul de pe cardul organizatorului. Intrările de tip `stage` și `activation` din `quests.ts` nu ajung nicăieri (planificatorul folosește doar ofertele), așa că nu intră în tabel.

## 7. Formularul organizatorului

Sursa: `MissionForm.tsx`, `catalog-store.ts`. Misiunile noi trebuie să iasă în același tipar.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 41 | Exemplul din câmpul „Titlu” | „Ex. Gustă noua Bulbuc Zero” | „Ex. Încarcă cel puțin 50 lei pe brățară” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 7 |
| 42 | Câmpul „Descriere” și eroarea lui | obligatoriu; „Descrierea are între 10 și 200 de caractere” | indicația „Opțional. Lasă gol dacă nu are.” (ca la voucher); eroarea „Descrierea are cel mult 200 de caractere” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 3 |

## Decizii

Luate de Marian pe 13 decembrie: 1 rămâne cum e, 2 și 3 se aplică.


1. **Ce cere quest-ul live** (rândurile 26, 30, 38). Acum misiunea live are validarea „Check-in GPS” și niciun voucher. Totuși, titlul ei cere o cumpărare („Gustă noua Kosmo Cola Zero”), iar oferta voucherului apare pe ecran fără să fie acordată (`liveMissionOf` pune `voucher: null`).
   - **Recomandat:** misiunea live preia validarea și voucherul misiunii din care vine (`catalogId`), cu recompensa mărită și ora de sfârșit. Textele devin adevărate, iar notificarea spune „+150 Beach, Coins! până la 23:46”.
   - **Altfel:** quest-ul cere doar sosirea și își ia titlul de la loc („Mergi la Stand Kosmo Cola”), iar oferta dispare de pe ecran. Rândul 38 rămâne „Primești 150 Beach, Coins! când ajungi.”
2. **Caseta „De ce acum”** (rândul 27). „Lansat de echipa festivalului la 23:00” e un detaliu intern, iar fanul nu decide nimic din el. Dacă rândul ăsta trebuie să rămână ca să se vadă legătura dintre organizator și fan, el poate sta în demo, nu pe ecranul fanului.
3. **Descrierea devine opțională** (rândul 42). Fără asta, cele 9 misiuni marcate *(fără descriere)* ar avea nevoie de o propoziție de umplutură. La aplicare, paragraful gol nu se afișează în detaliu, în notificare și pe cardul organizatorului.

## Ce nu trecea în prima versiune

| # | Prima propunere | A picat la | De ce |
| --- | --- | --- | --- |
| 1 | „Gustă Kosmo Cola Zero” | 7 | QR-ul se scanează după plată; titlul ascundea că doza se cumpără |
| 3 | descrierea „Contează orice premiu.” | ștergere | titlul cere să învârți roata, nu să câștigi |
| 6 | „Încarcă-ți telefonul la stand” | regula 2 | rândul cu locul spune deja „Stand Mango Mobile” |
| 14 | „Fă turul ghidat” | 3 | în istoric („Misiune: Fă turul ghidat”) și în dialogul de recompensă nu mai spune al cui tur |
| 27 | „Ocupare la Central Stage: 13%” | regula 2 | locul e scris chiar deasupra |
| 28 | „Recompensă dublă cât locul e aproape gol (sub 30%)” | 6, 7 | explica mecanismul, iar pragul nu era exact: dublul ține până la 35% (`BONUS_EXIT`) |
| 29 | „Plin acum. Revino când scade ocuparea.” | 7 | fără pragul real: misiunea se redeschide sub 75% (`FULL_EXIT`) |
| 38 | „Primești 150 Beach, Coins! dacă o faci până la 23:46” | 5 | „o” nu are la ce se referi în notificare |

## Găsite la implementare

Verificarea: `pnpm typecheck`, `pnpm lint` pe fișierele schimbate, `pnpm test` (246 de teste), căutarea automată (niciun rezultat), apoi browserul pe `/app/harta?mod=misiuni`, cu panoul lat și în layout-ul de telefon.

- **Dialogul de recompensă arăta „+0 Beach, Coins!”, iar cifra pornea mereu de la 0.** Problema exista dinainte și nu vine din texte: dialogul primea la fiecare randare a hărții un obiect nou pentru recompensă, așa că animația cifrei se relua de la 0 de câteva ori pe secundă. Acum obiectul rămâne același cât timp recompensa e deschisă (`useMemo` în `use-missions-layer.tsx`), iar dialogul arată „+80 Beach, Coins!”.
- **„Ocupare: 15%. 12 fani au pornit” fără punct la final,** ca restul rândurilor din listă; în detaliu, același text.
- **Testele care citau textele vechi** s-au actualizat: `test/planner.test.ts`, `test/quest-route.test.ts`, `test/live-missions.test.ts` (plus un test pentru `liveFacts`) și `test/catalog-store.test.ts` (descrierea goală e acum validă).
- **Nu s-au văzut în browser:** rândurile misiunilor live (23, 24, 27) și notificarea de pe hartă (33–37). Cer seara pornită și un quest lansat, iar seara e comună cu serverul altei sesiuni, care rula în același folder. Le acoperă typecheck-ul și testele pentru `liveFacts` și `fansLabel`.
- **Catalogul salvat de organizator** stă în `localStorage`. Un catalog editat înainte de schimbare păstrează textele vechi până la „Resetează demo”.

## Rămân cum sunt

- etichetele de validare: „Scanare QR”, „Cod de la staff”, „Check-in GPS”, „Quiz”;
- intervalele care nu sunt „toată ziua”;
- „Misiune oferită de {sponsor}” și descrierile scurte ale sponsorilor;
- „Voucher: {v} (ridici de la {stand})”;
- „+{n} Beach, Coins!”, „×2 acum”, „Plin acum”, „18+”, „până la {n} Beach, Coins!”, „Vezi standul”;
- titlul secțiunii „Acum în festival” și eticheta „Live” din detaliu;
- butoanele: „← Toate misiunile”, „Pornește misiunea”, „Mergi spre {loc}”, „Oprește”, „Făcută”;
- toată validarea:
  - „Scanează codul QR”;
  - „Introdu codul de la staff” și „Cod pentru demo: 4821”, cu „Validează codul”;
  - distanța, „Ești la destinație” și „Apropie-te la cel mult 25 m”, cu „Confirmă sosirea”;
  - quiz-ul (nicio misiune nu-l folosește acum);
- titlul pontului și „Primești {n} Beach, Coins! când plătești acolo.”;
- „Voucher nou: {v}”, „Vezi voucherul”, „Închide”;
- moneda „Beach, Coins!”, scrisă așa ca nume propriu (decizia din `docs/COPY-FAN.md`).
