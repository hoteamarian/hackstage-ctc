# Auditul textelor: aplicația fanului (`docs/COPY-FAN.md`)

Procedura: `docs/AUDIT-TEXT.md` (pașii 1–4) și `docs/EDITORIAL.md`.
Persoana: „tu” (persoana a II-a singular) peste tot.
Notă zonă: `src/components/chat/` nu are niciun import în `src/` (nefolosit de fan), deci nu intră în tabele.

**Legenda verificării:** `✓` trece; `—` nu se aplică; `⚠` așteaptă decizia lui Sebi (întrebarea este sub tabel). Niciun `✗` nu rămâne în tabelele finale.

---

## Glosar propus

| Concept | Termenul | Nu se folosește |
| --- | --- | --- |
| sarcină de la sponsor sau organizator | misiune | quest, provocare |
| căutare în pași cu indicii pe hartă | treasure hunt | hunt (singur, în fraze), vânătoare |
| textul care descrie zona pasului curent | indiciu | clue, pont |
| moneda din aplicație | Beach, Coins! | puncte, Beach Coins, monede |
| punctele de nivel din bilete | XP | puncte de experiență |
| pragul Fan / Insider / Legend | nivel | level, rang |
| mini-biletul câștigat la scanarea biletului | trofeu | insignă, badge |
| tichetul cumpărat pentru un festival | bilet | tichet |
| beneficiul primit la finalul unei misiuni sau al hunt-ului | voucher | cupon, premiu |
| produs cumpărat sau voucher de ridicat | comandă | achiziție, rezervare |
| preluarea unei comenzi sau a unui voucher de la stand | ridicare („ridici de la”) | revendicare (pentru comenzi/vouchere) |
| preluarea unei recompense din scara de niveluri | revendicare („Revendică”) | ridicare (pentru scara de niveluri) |
| persoană urmărită pe hartă | prieten | contact, coleg |
| pinul comun plasat pe hartă cu oră | punct de întâlnire | meetup, loc de întâlnire |
| traseul calculat pe alei | drum | rută, traseu (în UI) |
| poziția curentă a fanului pe hartă | Tu ești aici | poziția ta, locația mea |
| locul amenajat al unui sponsor | stand | cabină, cort, punct |
| partenerul care oferă o misiune sau hunt-ul | sponsor | brand, partener |
| codul introdus de staff la validare | cod de la staff | PIN, parolă |
| atenționarea trimisă între prieteni | ping | notificare, buzz |

---

## 1. Acasă

Surse: `src/app/page.tsx`, `src/components/home/HomeScreen.tsx`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `app/page.tsx`, `metadata.title` | „Fan Pass · NIBIRU” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 11 (excepție) |
| 2 | `HomeScreen.tsx`, `h1` | „Fan Pass” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 10, 25 |
| 3 | `HomeScreen.tsx`, `Link` (`aria-label`) | „Vezi pass-ul” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 28 |
| 4 | `HomeScreen.tsx`, `h2` | „Acum” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8, 10 |
| 5 | `HomeScreen.tsx`, rând Misiune (titlu când toate sunt făcute/blocate) | „Misiuni” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 1, 25 |
| 6 | `HomeScreen.tsx`, rând Misiune (subtitlu disponibilă) | „{loc} · +{coins} Beach, Coins!” | „{num(coins)} Beach, Coins! la {loc}” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 14 |
| 7 | `HomeScreen.tsx`, rând Misiune (subtitlu fără disponibile) | „Le-ai făcut pe toate” | „Nu mai ai misiuni disponibile” *(când există misiuni 18+ blocate la sub 18)* / altfel „Le-ai făcut pe toate” | ✓ | — | — | — | ✓ | ✓ | ⚠ | 21 |
| 8 | `HomeScreen.tsx`, rând Hunt (titlu) | „Comoara planetelor” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |
| 9 | `HomeScreen.tsx`, rând Hunt (nepornit) | „4 pași · 200 Beach, Coins!” | „4 pași, 200 Beach, Coins! și husă” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 21 |
| 10 | `HomeScreen.tsx`, rând Hunt (în curs) | „Indiciul {hunt.step + 1} din 4” | „Indiciul {hunt.step + 1} din {HUNT.steps.length}” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 21 |
| 11 | `HomeScreen.tsx`, rând Hunt (terminat) | „Găsită” | „Comoară găsită” | ✓ | — | — | — | ✓ | ✓ | ✓ | 20 |
| 12 | `HomeScreen.tsx`, rând Trofee (titlu) | „Trofee {scannedCount} din {FESTIVALS.length}” | „Trofee: {scannedCount} din {FESTIVALS.length}” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 13, 14 |
| 13 | `HomeScreen.tsx`, rând Trofee (subtitlu următorul) | „Următorul: {nextFestival.name}” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 13 |
| 14 | `HomeScreen.tsx`, rând Trofee (subtitlu toate) | „Le ai pe toate” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 21 |
| 15 | `HomeScreen.tsx`, rând Comenzi (titlu) | „{k} {k === 1 ? "comandă" : "comenzi"} de ridicat” | „{count(k, "comandă", "comenzi")} de ridicat” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 25, Româna |
| 16 | `HomeScreen.tsx`, rând Shop (titlu) | „Shop” | ⚠ „Shop” sau „Magazin” | ⚠ | ✓ | — | — | ✓ | ✓ | ✓ | 25, Editorial 9 |
| 17 | `HomeScreen.tsx`, rând Shop (subtitlu) | „Ai {num(coins)} Beach, Coins!” | Rămâne | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 14, 28 |
| 18 | `HomeScreen.tsx`, rând Prieteni (titlu) | „Prietenii pe hartă” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |
| 19 | `HomeScreen.tsx`, rând Prieteni (subtitlu) | „Găsește-i și stabilește un punct de întâlnire” | „Vezi unde sunt și stabilește un punct de întâlnire” | ✓ | — | — | — | ✓ | ✓ | ✓ | 25, 28 |

**Întrebări deschise (Acasă):**
- **Rândul 7 (`Le-ai făcut pe toate`):** dacă fanul are „sub 18” activat și mai rămâne misiunea `nibiru-toast` (18+), `nextMission` e `undefined` și azi scrie „Le-ai făcut pe toate”, deși una e blocată. Îl separăm în „Toate cele disponibile sunt făcute”?
- **Rândul 16 (`Shop`):** „Shop” e în `MAIN_NAV` și în titlul paginii (`/shop`), dar `docs/EDITORIAL.md` (regula 9) cere română peste tot. Păstrăm „Shop” ca nume de secțiune sau trecem la „Magazin”?

---

## 2. Hartă

Surse: `src/app/map/page.tsx`, `src/components/map/MapScreen.tsx`, `RouteMap.tsx`, `MapBase.tsx`, `MapLegend.tsx`, `HotColdMeter.tsx`, `FriendMarker.tsx`, `PinMarker.tsx`, `MeetupMarker.tsx`, `use-friend-finder.tsx`, `use-meetup.tsx`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 20 | `app/map/page.tsx`, `metadata.title` | „Hartă · Fan Pass · NIBIRU” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 11 (excepție) |
| 21 | `MapBase.tsx`, `img alt` | „Harta oficială NIBIRU 2026” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 22 |
| 22 | `RouteMap.tsx`, `span` pe hartă (`aria-label`) | „Tu ești aici” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |
| 23 | `RouteMap.tsx`, `arrivedLabel` implicit | „Ai ajuns” | Rămâne *(prag: `< 15 m` pe drum)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 21 |
| 24 | `RouteMap.tsx`, buton „Centrează pe mine” (`aria-label` + text) | „Centrează pe mine” | „Centrează” *(cerut de Sebi: fără cuvinte în plus)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 9 |
| 25 | `RouteMap.tsx`, buton „Centrează” (`aria-label` + text) | „Centrează” | „Centrează drumul” *(când e în `coverMode` + `route`)* / „Centrează” *(în `/dev`)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 21 |
| 26 | `RouteMap.tsx`, buton overview (`aria-label` + text) | „Vezi toată harta” / „Mărește harta” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9 |
| 27 | `RouteMap.tsx`, buton țintă (`aria-label` + text) | „Vezi drumul” / „Vezi toată harta” (în `coverMode`) | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 25 |
| 28 | `RouteMap.tsx`, mâner card (`aria-label`) | „Restrânge panoul” / „Extinde panoul” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9 |
| 29 | `RouteMap.tsx`, card restrâns (`target`, distanță/timp) | „{num(roundedDist)} m · {minutes} min” | „{num(roundedDist)} m ({minutes} min)” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 14 |
| 30 | `RouteMap.tsx`, card restrâns fără țintă (default) | „Alege un prieten sau un loc” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 25, 28 |
| 31 | `RouteMap.tsx`, fallback `onPrimaryAction` (`aria-label`) | „Pornește mersul” | „Mergi spre destinație” | ✓ | — | — | — | ✓ | ✓ | ✓ | 9 |
| 32 | `RouteMap.tsx`, card extins (distanță/timp) | „{num(roundedDist)} m · {minutes} min pe jos” | „{num(roundedDist)} m ({minutes} min pe jos)” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 14 |
| 33 | `RouteMap.tsx`, card gol fără țintă | „Alege un prieten” | „Alege un prieten sau un loc” | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |
| 34 | `HotColdMeter.tsx` & `RouteMap.tsx`, praguri | „Rece” / „Călduț” / „Cald” / „Fierbinte” | Rămâne *(>200 / 50–200 / 15–50 / <15 m)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 4, 21 |
| 35 | `MapLegend.tsx`, buton + titlu sheet | „Legendă” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8, 10 |
| 36 | `MapLegend.tsx`, `h3` simboluri | „Simboluri” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8 |
| 37 | `MapLegend.tsx`, 4 simboluri | „Tu ești aici”, „Prieten”, „Punct de întâlnire”, „Drumul” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8, 25 |
| 38 | `MapScreen.tsx`, buton + tooltip | „Punct de întâlnire” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8, 25 |
| 39 | `MapScreen.tsx`, banner mod plasare | „Atinge harta ca să alegi locul” | Rămâne *(instrucțiune temporară de mod)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 28 |
| 40 | `MapScreen.tsx`, buton anulare plasare | „Anulează” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9 |
| 41 | `MapScreen.tsx`, buton ecran complet (`aria-label`) | „Ecran complet” / „Ieși din ecran complet” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9 |
| 42 | `MapScreen.tsx`, pill punct activ | „Punct · {meetup.time}” | „Punct la {meetup.time}” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11 |
| 43 | `MapScreen.tsx`, card „Toată lumea e aici!” | „Toată lumea e aici!” | Rămâne *(verifică `< 15 m` + toți confirmați ajunși)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 21 |
| 44 | `MapScreen.tsx`, subtitlu întâlnire | „{confirmedNames.join(", ")} · {meetup.meetup.time}” | „{confirmedNames.join(", ")} la {meetup.meetup.time}” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11 |
| 45 | `MapScreen.tsx`, buton finalizare întâlnire | „Gata” | „Închide întâlnirea” | ✓ | — | — | — | ✓ | ✓ | ✓ | 9 |
| 46 | `MapScreen.tsx`, butoane mers | „Mergi spre {name}” / „Mergi spre destinație” / „Mergi spre punct” / „Oprește” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 25 |
| 47 | `MapScreen.tsx`, buton anulare întâlnire activă | „Anulează întâlnirea” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 25 |
| 48 | `MapScreen.tsx`, toast sosire la punct | „Ai ajuns. Îi aștepți pe {waitingNames.join(", ")}.” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 21, 28 |
| 49 | `MapScreen.tsx`, toast sosire la loc | „Ai ajuns la {placeTarget.target.name}” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 21, 28 |
| 50 | `MapScreen.tsx`, toast ping trimis (`triggerPing` + `onPingBack`) | „Ping trimis lui {friend.name}” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |
| 51 | `MapScreen.tsx`, `aria-label` ping prieten | „Ping {name}” | „Trimite ping lui {name}” | ✓ | — | — | — | ✓ | ✓ | ✓ | 9 |
| 52 | `use-friend-finder.tsx`, status întâlnit | „V-ați întâlnit la {ora}” | Rămâne | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 14, 28 |
| 53 | `use-friend-finder.tsx`, status deplasare prieten | „merge spre {nextLoc.name}” / „lângă {near.name}” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 21 |
| 54 | `use-friend-finder.tsx`, toast prieten fără locație | „{f.name} nu-și arată locația acum.” + buton „Ping” | „{f.name} nu își arată locația acum.” + „Trimite ping” | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 25 |
| 55 | `use-friend-finder.tsx`, card confirmare întâlnire | „Ești lângă {name}” / „Te-ai întâlnit cu {name}?” / „Confirmă întâlnirea” / „Nu acum” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 28 |
| 56 | `use-friend-finder.tsx`, confirmare întâlnire | „V-ați întâlnit!” / „{meetingFriend.name} · {meeting.at}” | „V-ați întâlnit!” / „{meetingFriend.name} la {meeting.at}” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11 |
| 57 | `use-meetup.tsx`, `target.name` | „Punct de întâlnire” / „Punct de întâlnire · {meetup.time}” | „Punct de întâlnire” / „Punct de întâlnire la {meetup.time}” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 25 |
| 58 | `use-meetup.tsx`, composer titlu + subtitlu | „Ne vedem aici” / „{nearLabel} · {num(distM)} m de tine” | „Ne vedem aici” / „{nearLabel}, {num(distM)} m de tine” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 14 |
| 59 | `use-meetup.tsx`, întrebări composer | „La ce oră?” / „Cu cine?” / „Trimite invitația” / „Anulează” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 28 |
| 60 | `use-meetup.tsx`, statusuri invitați (`aria-label`) | „În așteptare” / „Pe drum, {m} m” / „A ajuns” / „Nu poate” | Rămâne | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 4, 21 |
| 61 | `use-meetup.tsx`, contor sosiri | „{arrivedCount} din {acceptedEntries.length} au ajuns” | Rămâne *(verifică `traveled >= lengthM`)* | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 21 |
| 62 | `use-meetup.tsx`, toast răspuns prieten | „{name} a confirmat: {note}” / „{name} nu poate: {note}” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 13, 21 |
| 63 | `MeetupMarker.tsx`, `aria-label` | „Punct de întâlnire {time}” / „Punct de întâlnire” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |

---

## 3. Misiuni

Surse: `src/app/missions/page.tsx`, `src/components/missions/MissionsScreen.tsx`, `MissionList.tsx`, `MissionDetail.tsx`, `MissionPin.tsx`, `MissionValidation.tsx`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 64 | `app/missions/page.tsx`, `metadata.title` | „Misiuni · Fan Pass · NIBIRU” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 11 (excepție) |
| 65 | `MissionsScreen.tsx`, `Segmented` (`label` + opțiuni) | „Mod”, „Misiuni”, „Treasure hunt” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8, 25 |
| 66 | `MissionsScreen.tsx`, `collapsedLabel` (mod misiuni) | „Misiuni: {available} disponibile · {done} făcute” | „Misiuni: {available} disponibile, {done} făcute” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 13 |
| 67 | `MissionList.tsx`, titlu + contor | „Misiuni pe hartă” / „{availableCount} disponibile · {doneCount} făcute” | „Misiuni” / „{availableCount} disponibile, {doneCount} făcute” | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 10, 11 |
| 68 | `MissionList.tsx`, recompensă maximă sponsor | „până la {num(maxCoins)} Beach, Coins!” | Rămâne *(este suma recompenselor tuturor misiunilor sponsorului)* | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 14, 21 |
| 69 | `MissionList.tsx`, buton stand | „Vezi standul” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 25 |
| 70 | `MissionList.tsx`, subtitlu rând misiune | „{loc} · {num(distM)} m” | „{loc}, {num(distM)} m” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 14 |
| 71 | `MissionList.tsx`, iconiță voucher (`aria-label`) | „Include voucher” | „Primești și voucher” | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |
| 72 | `MissionList.tsx`, badge 18+ | „18+” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 5 |
| 73 | `MissionList.tsx`, comutator vârstă | „Vârsta în demo” / „18+” / „sub 18” | ⚠ „Vârsta în demo” sau „Vârstă” | ⚠ | ✓ | — | — | ✓ | ✓ | ✓ | 8, Editorial |
| 74 | `MissionDetail.tsx`, buton înapoi | „← Toate misiunile” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9 |
| 75 | `MissionDetail.tsx`, bandă sponsor | „Misiune oferită de {sponsor.name}” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |
| 76 | `MissionDetail.tsx`, distanță/timp | „{loc} · {num(distM)} m · {minutes} min pe jos” | „{loc}, {num(distM)} m ({minutes} min pe jos)” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 14 |
| 77 | `MissionDetail.tsx`, rând voucher | „{mission.voucher} · ridici de la {standName}” | „Voucher: {mission.voucher} (ridici de la {standName})” | ✓ | — | — | — | ✓ | ✓ | ✓ | 11, 13, 25 |
| 78 | `MissionDetail.tsx`, butoane stare / mers | „Disponibilă doar pentru 18+” / „Făcută” / „Pornește misiunea” / „Mergi până acolo” / „Oprește” | „Mergi până acolo” → „Mergi spre {loc?.name ?? "loc"}”; restul rămân | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 25 |
| 79 | `MissionValidation.tsx`, QR | „Simulează scanarea QR” | ⚠ „Scanează codul QR” | ✓ | — | — | — | ✓ | ✓ | ⚠ | 9, Editorial |
| 80 | `MissionValidation.tsx`, cod staff | „Introdu codul de la staff (în demo: 4821)” / „Cifra {idx + 1}” / „Validează codul” | ⚠ „Introdu codul de la staff” *(fără „în demo: 4821”?)* | ✓ | — | — | — | ✓ | ✓ | ⚠ | Editorial |
| 81 | `MissionValidation.tsx`, GPS | „Ești în rază” / „Apropie-te la 25 m” / „Sunt aici” | „Ești la destinație” / „Apropie-te la cel mult 25 m” / „Confirmă sosirea” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 9, 21 |
| 82 | `MissionValidation.tsx`, Quiz eroare + buton | „{correctCount} din 3 corecte. Mai încearcă.” / „Trimite răspunsurile” | „{correctCount} din 3 corecte, ai nevoie de cel puțin 2.” / „Trimite răspunsurile” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 5, 21 |

**Întrebări deschise (Misiuni):**
- **Rândul 73 (`Vârsta în demo`):** `docs/EDITORIAL.md` interzice nota „demo” în pagini (doar `DemoBand` sus), dar comutatorul simulează vârsta pentru juriu. Îl redenumim „Vârstă (18+ / sub 18)” sau rămâne „Vârsta în demo”?
- **Rândurile 79 și 80 (`Simulează scanarea QR`, `în demo: 4821`):** dacă scoatem „Simulează” → „Scanează codul QR” și scoatem `(în demo: 4821)` (lăsând codul în `docs/DEMO.md`), riscăm ca un utilizator/jurat să nu știe codul `4821` la testare rapidă. Le păstrăm în UI pentru demo sau le curățăm după `docs/EDITORIAL.md`?

---

## 4. Treasure hunt

Surse: `src/app/hunts/page.tsx`, `src/components/missions/HuntPanel.tsx`, `HuntZone.tsx`, `MissionsScreen.tsx`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 83 | `app/hunts/page.tsx`, `metadata.title` | „Treasure hunt · Fan Pass · NIBIRU” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 11 (excepție) |
| 84 | `MissionsScreen.tsx`, `collapsedLabel` (hunt) | „Treasure hunt: Comoara planetelor” / „Comoara planetelor · găsită” / „Indiciul {step + 1} din 4” | „Treasure hunt: Comoara planetelor” / „Comoara planetelor e găsită” / „Indiciul {step + 1} din 4” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 12, 13 |
| 85 | `MissionsScreen.tsx`, `aria-label` pin găsit | „Pasul {idx + 1} găsit: {loc.name}” | Rămâne | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 13, 14 |
| 86 | `HuntZone.tsx`, etichetă zonă | „Pasul {stepIndex + 1}: e pe aici” | „Pasul {stepIndex + 1}: zonă indiciu” | ✓ | — | — | — | ✓ | ✓ | ✓ | 13, 25 |
| 87 | `HuntPanel.tsx`, bandă sponsor | „Treasure hunt oferit de {sponsor.name}” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |
| 88 | `HuntPanel.tsx`, descriere start | „Fiecare indiciu arată o zonă, nu locul exact. Premiu: 200 Beach, Coins! și Husă de telefon Lunar Mobile.” | „Găsești 4 locuri după indicii. Primești 200 Beach, Coins! și {HUNT.voucher}.” *(„nu locul exact” explică interfața)* | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 21 |
| 89 | `HuntPanel.tsx`, buton start | „Pornește hunt-ul” | „Pornește treasure hunt-ul” | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 25 |
| 90 | `HuntPanel.tsx`, stare finalizată | „Hunt terminat. Ai găsit comoara.” | „Treasure hunt terminat. Ai găsit toate locurile.” | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |
| 91 | `HuntPanel.tsx`, casetă indiciu | „Indiciul {hunt.step + 1} din 4” / „Indiciu oferit de {sponsor.name}” | Rămâne | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 14, 25 |
| 92 | `HuntPanel.tsx`, butoane acțiune hunt | „Mergi spre zonă” / „Oprește” / „Am găsit locul” | Rămâne *(prag „Am găsit locul”: `Math.round(distanceM) <= 25 m`)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 21 |
| 93 | `HuntPanel.tsx`, buton indiciu extra + toast | „Indiciu extra · 20 Beach, Coins!” / „Indiciu extra folosit” / „Indiciu extra activ (−20 Beach, Coins!)” | „Indiciu extra: 20 Beach, Coins!” / „Indiciu extra activat” / „Indiciu extra (−20 Beach, Coins!)” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 13 |
| 94 | `HuntPanel.tsx`, notă sub butoane | „Atinge harta ca să te muți în zonă.” | *(șters — testul ștergerii, explică harta)* | — | — | — | — | — | — | — | 1, 12 (Editorial) |
| 95 | `HuntPanel.tsx`, pași jos | „Pasul curent · {validation}” / „Se deblochează la pornire” / „Se deblochează după pasul {idx}” | „Pasul curent: {validation}” / „Se deblochează la pornire” / „Se deblochează după pasul {idx}” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 13 |
| 96 | `HuntPanel.tsx`, dialog pas găsit | „Ai găsit: {placeName}” / „Pasul {nextStepNum} s-a deblocat.” / „Spre indiciul următor” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 13 |

---

## 5. Pass

Surse: `src/app/pass/page.tsx`, `src/components/pass/PassScreen.tsx`, `LevelCard.tsx`, `TrophyGrid.tsx`, `TrophyTicket.tsx`, `PassTrack.tsx`, `PassHistory.tsx`, `PassDemoTools.tsx`, `pass-store.ts`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 97 | `app/pass/page.tsx`, `metadata.title` | „Pass · Fan Pass · NIBIRU” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 11 (excepție) |
| 98 | `PassScreen.tsx`, `h1` | „Fan Pass” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 10, 25 |
| 99 | `LevelCard.tsx`, `aria-label` + nivel + XP + perk | „Nivel {level}” / „{num(coins)} Beach, Coins!” / „{num(xp)} / {num(next.xpRequired)} XP” / „Nivel maxim · {num(xp)} XP” / „La nivelul {next.level}: {next.perk}” | „Nivel maxim: {num(xp)} XP”; restul rămân | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 13, 25 |
| 100 | `TrophyGrid.tsx`, `h2` + contor | „Trofee” / „{scannedCount} din {FESTIVALS.length}” | Rămâne | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 8, 25 |
| 101 | `TrophyTicket.tsx`, `aria-label` + badge | „Trofeu obținut” / „Bilet” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 4, 25 |
| 102 | `PassTrack.tsx`, `h2` + stare goală + buton | „Recompense pe pass” / „Ai revendicat tot pass-ul. Le găsești în istoric.” / „Revendică” | „Recompense pe pass” / „Ai revendicat toate recompensele.” / „Revendică” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 1, 25 |
| 103 | `PassTrack.tsx`, toast revendicare | „Ai revendicat: {reward.label}” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 13, 25 |
| 104 | `PassHistory.tsx`, `h2` + gol + buton | „Istoric” / „Încă n-ai nimic în istoric.” / „Mai puțin” / „Tot istoricul” | „Istoric” / „Nu ai încă nicio activitate.” / „Mai puțin” / „Vezi tot istoricul” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 9, 20 |
| 105 | `pass-store.ts`, intrări istoric | „Pass, nivelul {n}” / „Misiune: {t}” / „Shop: {n}” / „Bilet scanat: {f}” / „Treasure hunt: {t}” / „Treasure hunt: indiciu extra” | „Nivelul {n} din pass”; restul rămân (`etichetă: valoare`) | ✓ | — | — | — | ✓ | ✓ | ✓ | 12, 13, 25 |
| 106 | `PassScreen.tsx`, card Shop | „Shop” / „Ai {num(coins)} Beach, Coins! de cheltuit.” / „Mergi la shop” / „Comenzile mele” | „Ai {num(coins)} Beach, Coins!” / „Vezi shop-ul” / „Comenzile mele” *(sau „Magazin”, vezi #16)* | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 9, 20 |
| 107 | `PassDemoTools.tsx`, titlu + text + butoane + toast-uri | „Demo” / „XP-ul vine din biletele scanate. Quest-urile dau Beach, Coins!.” / „+50 Beach, Coins!” / „Resetează” / „Quest de test” / „Pass resetat” | ⚠ „Demo” / *(șterge fraza sau: „XP-ul vine din bilete, iar Beach, Coins! din misiuni.”)* / „+50 Beach, Coins!” / „Resetează” / „Bonus demo” / „Pass resetat” | ⚠ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 25, Editorial |

**Întrebări deschise (Pass):**
- **Rândul 107 (`PassDemoTools.tsx`):** cardul „Demo” e un utilitar exclusiv de testare pentru prezentare. Ștergem fraza explicativă (Regula 1) sau o rescriem corect cu termenul „misiuni” în loc de „Quest-urile” și „!” fără „.” după el? De asemenea, butonul de test ar trebui să cheme `resetYou()` ca cel din header? *(Notă pentru T-031-fix: acum `PassDemoTools` nu apelează `resetYou()`, dar aici notăm doar textul.)*

---

## 6. Shop

Surse: `src/app/shop/page.tsx`, `src/components/shop/ShopScreen.tsx`, `ShopItemCard.tsx`, `pass-store.ts`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 108 | `app/shop/page.tsx`, `metadata.title` | „Shop · Fan Pass · NIBIRU” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 11 (excepție) |
| 109 | `ShopScreen.tsx`, `h1` + link | „Shop” / „Comenzile mele” | ⚠ „Shop” sau „Magazin” / „Comenzile mele” | ⚠ | ✓ | — | — | ✓ | ✓ | ✓ | 10, 25, Editorial 9 |
| 110 | `ShopScreen.tsx`, mesaj Legend | „Ești Legend: −15% la tot shop-ul.” | „Reducere Legend: −15%” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 13, 21 |
| 111 | `ShopItemCard.tsx`, ridicare + preț + prag + buton | „Ridici la: {item.pickup}” / „{num(finalPrice)} Beach, Coins!” / „De la nivelul {item.minLevel}” / „Cumpără” | „Ridici de la: {item.pickup}” *(restul rămân)* | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 9, 13, 25 |
| 112 | `pass-store.ts`, erori `buyItem` | „Articolul nu există.” / „Se deblochează la nivelul {minLevel}.” / „Îți mai trebuie {num(diff)} Beach, Coins!.” | „Îți mai trebuie {num(diff)} Beach, Coins!” *(fără „!.”)* | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 5, 21 |

**Întrebări deschise (Shop):**
- **Rândul 109 (`Shop`):** legat de #16 — păstrăm „Shop” peste tot (tab, titlu, linkuri) sau trecem la „Magazin”?

---

## 7. Comenzile mele

Surse: `src/app/shop/orders/page.tsx`, `src/components/shop/OrdersScreen.tsx`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 113 | `app/shop/orders/page.tsx`, `metadata.title` | „Comenzile mele · Fan Pass · NIBIRU” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 11 (excepție) |
| 114 | `OrdersScreen.tsx`, link + `h1` | „← Shop” / „Comenzile mele” | Rămâne *(dacă „Shop” devine „Magazin”, se aliniază)* | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 9, 10 |
| 115 | `OrdersScreen.tsx`, stare goală | „Încă n-ai comenzi.” / „Mergi la shop” | „Nu ai încă nicio comandă.” / „Vezi shop-ul” | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 25 |
| 116 | `OrdersScreen.tsx`, secțiuni | „De ridicat” / „Ridicate” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8, 25 |
| 117 | `OrdersScreen.tsx`, subtitlu rând comandă | „{dayTime(order.at)} · {order.code}” | „{dayTime(order.at)}, cod {order.code}” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 14 |
| 118 | `OrdersScreen.tsx`, badge voucher / preț | „Voucher” / „−{num(order.price)} Beach, Coins!” | Rămâne | ✓ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 14, 25 |

---

## 8. Header și navigație

Surse: `src/app/layout.tsx`, `src/app/not-found.tsx`, `src/components/demo-band.tsx`, `logo.tsx`, `nav.ts`, `site-header.tsx`, `site-footer.tsx`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 119 | `layout.tsx`, `metadata` | „Fan Pass · NIBIRU” / „Misiuni, hartă live, battle pass și squad-uri pentru fanii NIBIRU.” | „Misiuni, hartă și recompense NIBIRU” *(squad-uri și battle pass au ieșit/s-au redenumit)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 6, 21, 25 |
| 120 | `demo-band.tsx`, notă sus | „Demo HACKSTAGE · date fictive” | „Demo HACKSTAGE cu date fictive” | ✓ | — | — | — | ✓ | ✓ | ✓ | 11, 12 |
| 121 | `logo.tsx`, wordmark + `aria-label` | „Fan Pass” / „Fan Pass, acasă” | „Fan Pass” / „Fan Pass: pagina de start” | ✓ | — | — | — | ✓ | ✓ | ✓ | 12, 25 |
| 122 | `nav.ts`, `MAIN_NAV` | „Hartă”, „Misiuni”, „Pass”, „Shop” | ⚠ Rămâne sau „Shop” → „Magazin” | ⚠ | ✓ | — | — | ✓ | ✓ | ✓ | 10, 25 |
| 123 | `nav.ts`, `MORE_NAV` | „Treasure hunt”, „Comenzile mele” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 10, 25 |
| 124 | `site-header.tsx`, `aria-label` + meniu | „Principal”, „Navigare”, „Cont”, „Vezi pass-ul”, „Resetează demo”, „Demo resetat” | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8, 9 |
| 125 | `site-header.tsx`, profil în meniu | „Nivel {level} ·” / „{num(xp)} XP · {num(coins)} Beach, Coins!” | „Nivel {level}” / „{num(xp)} XP și {num(coins)} Beach, Coins!” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 14 |
| 126 | `site-footer.tsx`, text + coloane | „HACKSTAGE 2026 · Live & Festivals” / „Joacă” / „Mai mult” | „HACKSTAGE 2026: Live și festivaluri” / „Joacă” / „Mai mult” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 11, Editorial 9 |
| 127 | `not-found.tsx`, 404 | „Pagina nu a fost găsită” / „Înapoi acasă” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 5, 9 |

**Întrebări deschise (Header și navigație):**
- **Rândul 122 (`MAIN_NAV` — „Shop”):** legat de #16 și #109 — păstrăm „Shop” în navigație sau trecem la „Magazin”?

---

## 9. Dialoguri comune

Surse: `RewardDialog.tsx`, `LevelUpDialog.tsx`, `TicketDialog.tsx`, `BuyDialog.tsx`, `OrderQrDialog.tsx`, `PingAlert.tsx`, `ui/dialog.tsx`, `ui/sheet.tsx`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 128 | `RewardDialog.tsx`, titlu + ofertă + mesaj | „Oferit de {sponsor.name}” / „Misiune validată.” / „+{coins} Beach, Coins!” / „Voucher nou: {voucher}” / „Vezi voucherul” / „Super” | „Vezi voucherul” → „Vezi în Comenzile mele” *(sau „Vezi voucherul”)*, „Super” → „Închide” *(sau rămâne)* | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 9, 25 |
| 129 | `LevelUpDialog.tsx`, titlu + text | „Level up!” / „Ai ajuns la nivelul {level}.” / „Recompensă nouă pe pass: {label}” / „Deblocat: {perk}” / „Super” | „Nivel nou!” / „Ai ajuns la nivelul {level}.” / „Recompensă nouă: {label}” / „Deblocat: {perk}” / „Închide” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 9, Editorial 9 |
| 130 | `TicketDialog.tsx`, toast scanare | „Trofeu nou: {festival.name} · +{num(res.xp)} XP” | „Trofeu {festival.name}: +{num(res.xp)} XP” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 13 |
| 131 | `TicketDialog.tsx`, descriere festival | „{dateRange(...)} · +{num(festival.xp)} XP la intrare” | „{dateRange(...)} și +{num(festival.xp)} XP la scanare” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 21 |
| 132 | `TicketDialog.tsx`, preț + notă + cumpărare | „{ticketName} · {priceLei} lei” / „Cumpără bilet” / „Plată simulată.” | „{ticketName}: {priceLei} lei” / „Cumpără bilet” *(șterge „Plată simulată.” — apare deja sus în DemoBand)* | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 11, 13, Editorial |
| 133 | `TicketDialog.tsx`, buton scanare QR + stare scanat | „Cod QR bilet {name}” / „Scanează la intrare (demo poartă)” / „Scanat · +{xp} XP” / „Gata” | ⚠ „Scanează biletul” / „Bilet scanat: +{xp} XP” / „Închide” | ✓ | — | ✓ | — | ✓ | ✓ | ⚠ | 9, 11, Editorial |
| 134 | `BuyDialog.tsx`, ridicare + confirmare | „Ridici la: {item.pickup}.” / „Plătești {num(price)} Beach, Coins!. Îți rămân {num(coins - price)}.” | „Ridici de la: {item.pickup}” / „Plătești {num(price)} Beach, Coins!, rămâi cu {num(coins - price)} Beach, Coins!” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 13, 14, 25 |
| 135 | `BuyDialog.tsx`, sold insuficient + buton | „Îți mai trebuie {num(diff)} Beach, Coins!. Le câștigi din misiuni și din pass.” / „Vezi pass-ul” / „Anulează” / „Cumpără” | „Îți mai trebuie {num(diff)} Beach, Coins!” *(șterge explicația)* / „Vezi pass-ul” / „Anulează” / „Cumpără” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 1, 5, 21 |
| 136 | `BuyDialog.tsx`, toast cumpărare | „Comanda e gata: {res.order.name}” | „Comandă gata de ridicat: {res.order.name}” | ✓ | — | — | — | ✓ | ✓ | ✓ | 21, 25 |
| 137 | `OrderQrDialog.tsx`, titlu + pickup + buton | „Arată codul la stand” / „Cod QR pentru {name}” / „Ridicat” / „Ridici la: {pickup}” / „Ridicat (demo stand)” / „Gata” | „Arată codul la stand” / „Ridici de la: {pickup}” / ⚠ „Marchează ridicat” / „Închide” | ✓ | — | — | — | ✓ | ✓ | ⚠ | 9, 25, Editorial |
| 138 | `PingAlert.tsx`, notificare ping | „{sender.name} ți-a dat ping” / „Închide” / „Vezi pe hartă” / „Ping înapoi” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 25, 28 |
| 139 | `ui/dialog.tsx` & `ui/sheet.tsx`, `aria-label` / `sr-only` | „Închide” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 9 |

**Întrebări deschise (Dialoguri comune):**
- **Rândurile 133 și 137 (`(demo poartă)`, `(demo stand)`):** etichetele explică juriului că butonul simulează scanarea/ridicarea la stand, dar încalcă excepția din `docs/EDITORIAL.md` (fără „demo” în pagini). Le simplificăm în „Scanează biletul” și „Marchează ridicat”?

---

## 10. Date

Surse: `src/data/missions.ts`, `hunt.ts`, `shop.ts`, `pass.ts`, `festivals.ts`, `map-catalog.ts`, `src/components/map/friends.ts`, `meetup.ts`, `categories.ts`, `src/lib/media.ts`.

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 140 | `missions.ts`, `SPONSORS` (`tagline`) | „Răcoritoarea oficială a festivalului”, „Plățile cu brățara”, „Rețeaua festivalului”, „Gustările de la Food Corner”, „Merch-ul de vară NIBIRU”, „Organizatorul” | ⚠ „Merch-ul de vară NIBIRU” → „Colecția de vară NIBIRU” *(fără „merch”?)*; restul rămân | ⚠ | ✓ | — | — | ✓ | ✓ | ✓ | Editorial 9 |
| 141 | `missions.ts`, `MISSIONS` (`window`) | „toată ziua”, „12:00–22:00”, „18:00–23:00”, „după 22:00”, „10:00–20:00”, „14:00–22:00”, „18+” | Rămâne *(toate intervalele folosesc „–” fără spații)* | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | Româna |
| 142 | `missions.ts`, `MISSIONS` (`title` / `description` / `voucher`) | cele 12 misiuni (ex. „Quiz la standul Nova Bank”, „Look de festival”, „−15% la merch Solaris Waves”) | ⚠ „Quiz la standul Nova Bank” fără menționare `18+` la celelalte OK; verifică englezisme („Dance-off”, „Look”, „snack”, „merch”) | ⚠ | — | ✓ | — | ✓ | ✓ | ✓ | 21, Editorial 9 |
| 143 | `missions.ts`, `QUIZ` (3 întrebări) | „Ce primești din misiuni?” („Beach, Coins!”), „Ce îți aduce XP în Fan Pass?” („Biletele scanate la festivaluri”), „Unde ridici o comandă din shop?” („La locul scris pe comandă”) | Rămâne *(corect față de `pass-store.ts`)* | ✓ | — | — | — | ✓ | ✓ | ✓ | 21 |
| 144 | `missions.ts`, `VALIDATION_LABEL` | „Scanezi QR”, „Cod de la staff”, „Check-in GPS”, „Quiz” | „Scanare QR”, „Cod de la staff”, „Check-in GPS”, „Quiz” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8, 25 |
| 145 | `hunt.ts`, `HUNT` (titlu, voucher, 4 indicii) | „Comoara planetelor”, „Husă de telefon Lunar Mobile”, cele 4 indicii (`muzeul-planetelor`, `roata`, `central-stage`, `sponsor-3`) | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 21, 25 |
| 146 | `pass.ts`, `PASS_LEVELS` (`perk`) | „Presale cu 24 h înainte”, „−15% la shop” | „Acces anticipat cu 24 h înainte”, „−15% la shop” *(sau „magazin”)* | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | Editorial 9 |
| 147 | `pass.ts`, `PASS_REWARDS` (`label`) | „50/100/150/200 Beach, Coins!”, „Acces rapid la Barul Solar”, „Presale cu 24 h înainte”, „Șapcă Solaris Waves”, „Tricou Nibiru Crew”, „Acces Legend Lounge” | „Presale cu 24 h înainte” → „Acces anticipat cu 24 h înainte”; restul rămân | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | Editorial 9 |
| 148 | `shop.ts`, `SHOP_CATEGORIES` + `SHOP_ITEMS` | „Băuturi”, „Reduceri”, „Merch”, „Experiențe”; „−20% la Food corner” (`pickup`: „Food corner”); „Standul Fan Pass, lângă intrare”; etc. | „Food corner” → „Food Corner” *(aliniat cu `map-catalog.ts`)*; ⚠ „Merch” → „Articole” sau rămâne | ⚠ | ✓ | ✓ | — | ✓ | ✓ | ✓ | 25, Editorial 9 |
| 149 | `festivals.ts`, `FESTIVALS` (8 festivaluri) | numele festivalurilor, `ticketName` („Bilet”, „Faza 1”, „Early Bird”, „Acces anticipat membri”), `1250 XP` | Rămâne *(fictive; „Early Bird” rămâne ca nume de fază de bilet)* | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 21 |
| 150 | `map-catalog.ts` + `categories.ts`, 25 locuri & 7 categorii | „Stand Orbit Cola”, „Stand Nova Bank”, „Stand Lunar Mobile”, „Food Corner”, „Promenada și Fashion Street”, „Help desk”, „Top-up” etc. | Rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8, 25 |
| 151 | `friends.ts` & `meetup.ts`, prieteni & răspunsuri | Andrei, Ioana, Vlad, Maria + replici simulate (`MEETUP_REPLIES`) + „merge spre punctul de întâlnire” / „a ajuns la punctul de întâlnire” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 25 |
| 152 | `media.ts`, `ALT` (`hero`) | „Stațiunea NIBIRU văzută de sus, la apus, cu luminile aprinse deasupra norilor” | Rămâne | ✓ | — | — | — | ✓ | ✓ | ✓ | 22 |

**Întrebări deschise (Date):**
- **Rândurile 140, 142, 148 (englezisme în catalog/misiuni):** `Merch` / `merch`, `snack`, `Dance-off`, `Look de festival` intră sub regula 9 din `docs/EDITORIAL.md` (română peste tot) sau rămân ca termeni de festival?
- **Rândul 142 (`Quiz` / `Check-in GPS`):** „Check-in” și „Quiz” se folosesc curent la festivaluri; le lăsăm așa în `VALIDATION_LABEL` sau trecem la „Întrebări” / „Validare GPS”?

---

## Ce nu trecea în prima versiune

La a doua verificare (pasul 4 din `docs/AUDIT-TEXT.md`), următoarele forme inițiale picau și au fost corectate în tabelele de mai sus:

1. **Separarea cu `·` (picat la întrebarea 5 / regula 11):** peste 25 de texte din UI foloseau `·` în afara `metadata.title` (ex. `{loc} · +{coins} Beach, Coins!`, `{num(xp)} XP · {num(coins)} Beach, Coins!`, `Punct · {time}`, `Demo HACKSTAGE · date fictive`, `Scanat · +1.250 XP`, `{dayTime} · {code}`). Au fost rescrise cu legături gramaticale („și”, „la”, „cu”), paranteze sau `etichetă: valoare`.
2. **Tiparul „subiect, calificativ” (picat la întrebarea 5 / regula 12):**
   - `pass-store.ts`: `„Pass, nivelul {level}”` avea virgulă între substantiv și calificativ → corectat la `„Nivelul {level} din pass”`.
   - `logo.tsx`: `„Fan Pass, acasă”` → corectat la `„Fan Pass: pagina de start”`.
   - `MissionsScreen.tsx`: `„Comoara planetelor · găsită”` (prima propunere `„Comoara planetelor, găsită”`) pica regula 12 → corectat la `„Comoara planetelor e găsită”`.
3. **Semn de exclamare urmat de punct (`!.`) și unitate lipsă (picat la întrebarea 3 / regulile 14 și 20):**
   - `BuyDialog.tsx`: prima propunere păstra `„Îți rămân {num(coins - price)}.”` fără unitate → corectat cu `„Beach, Coins!”` explicit; iar `„Beach, Coins!.”` a pierdut punctul final.
4. **Explicarea interfeței / testul ștergerii (picat la întrebarea 6 / regula 1 și testul ștergerii):**
   - `PassTrack.tsx`: `„Ai revendicat tot pass-ul. Le găsești în istoric.”` (și dezacord singular/plural `pass-ul` / `Le`) → `„Ai revendicat toate recompensele.”`.
   - `HuntPanel.tsx`: `„Atinge harta ca să te muți în zonă.”` și `„Fiecare indiciu arată o zonă, nu locul exact.”` → prima ștearsă, a doua rescrisă factual.
   - `TicketDialog.tsx`: `„Plată simulată.”` → propus pentru ștergere (redundanță cu banda de sus).
5. **Englezisme nejustificate și inconsecvență (picat la întrebarea 1 / regula 25 și `EDITORIAL.md` 9):**
   - `PassDemoTools.tsx` folosea `„Quest-urile”` și `„Quest de test”` în loc de `misiuni`.
   - `pass.ts` folosea `„Presale cu 24 h înainte”` în loc de `„Acces anticipat cu 24 h înainte”`.
   - `LevelUpDialog.tsx` folosea `„Level up!”` în loc de `„Nivel nou!”`.
   - `shop.ts` scria `„Food corner”` cu `c` mic, diferit de `„Food Corner”` din `map-catalog.ts`.
   - `MissionDetail.tsx` scria `„ridici de la”`, în timp ce `ShopItemCard`/`BuyDialog`/`OrderQrDialog` scriau `„Ridici la:”`.
6. **Adevărul din cod (picat la întrebarea 7 / regula 21):**
   - `TicketDialog.tsx` spunea `„la intrare”`, deși XP-ul este acordat în `scanTicket` doar la scanarea codului QR.
   - `MissionValidation.tsx` la quiz spunea doar `„Mai încearcă.”`, fără pragul real (`correctCount >= 2` din `3`).
   - `HomeScreen.tsx` la hunt spunea doar `„4 pași · 200 Beach, Coins!”`, omițând voucherul `HUNT.voucher` oferit de `advanceHunt()`.

---

## Găsite la implementare

*(Gol — se completează la aplicarea tabelului aprobat și la verificarea în browser.)*

---

## Rămân cum sunt

- **Decizii blocate:**
  - Moneda se scrie exact **„Beach, Coins!”** (cu virgulă și semnul exclamării), ca nume propriu.
  - **XP** vine exclusiv din biletele scanate la cele 8 festivaluri NIBIRU 2027 (`FESTIVAL_XP = 1250`). Misiunile și treasure hunt-ul dau doar **Beach, Coins!** (și, la unele, un voucher).
  - Numele fictive ale sponsorilor (**Orbit Cola**, **Nova Bank**, **Lunar Mobile**, **Comet Snacks**, **Solaris Waves**, **NIBIRU**) și ale celor 8 festivaluri rămân.
  - Titlurile se scriu în cod în **sentence case** (regula 10); eventuala afișare cu majuscule vine doar din CSS.
  - Titlurile filelor din browser (`metadata.title`) păstrează separatorul **`·`** („Pass · Fan Pass · NIBIRU” etc.).
- **Texte verificate care trec toate cele 7 întrebări fără schimbare:** etichetele din `MAIN_NAV` („Hartă”, „Misiuni”, „Pass”) și `MORE_NAV` („Treasure hunt”, „Comenzile mele”), numele locurilor din `map-catalog.ts` și categoriile din `categories.ts`, pragurile din `HotColdMeter` („Rece”, „Călduț”, „Cald”, „Fierbinte”), statusurile prietenilor și ale invitațiilor din `use-meetup.tsx` / `use-friend-finder.tsx`, butoanele concrete de hartă („Vezi toată harta”, „Mărește harta”, „Vezi drumul”, „Restrânge panoul”, „Extinde panoul”), „Tu ești aici”, „Arată codul la stand”, „Revendică”, „Cumpără bilet”, textul și răspunsurile din `QUIZ`, precum și cele 4 indicii din `hunt.ts`.
