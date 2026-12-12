# Textele hărții fanului: înainte și după

Fiecare text din tab-ul Hartă al fanului (`src/components/map/` fără `editor/`, `src/components/fan/`, `src/app/app/`), verificat după `docs/AUDIT-TEXT.md` pe 12 decembrie 2026. Cifrele din exemple sunt din seara demo, la 23:10.

**Ce e aplicat.** Textele modului „Aglomerație” (secțiunea 1) sunt în cod, cu modul nou din `docs/AGLOMERATIE.md`. Textele hărții lui Sebi (secțiunile 2–4) sunt propuneri: se schimbă doar cu acordul lui (`docs/AGLOMERATIE.md`, secțiunea 5). Aplicația fanului (secțiunea 5) trece fără schimbări.

## Cum se citește verificarea

Fiecare propunere trece prin testul ștergerii și prin cele 7 întrebări din `docs/AUDIT-TEXT.md`: 1 glosarul, 2 eticheta e substantiv, 3 cifra are nume și unitate, 4 comparația are bază, 5 fără „·”, virgulă în titlu sau două puncte ca legătură, 6 nu explică interfața, 7 spune exact ce face sistemul. **Semne:** ✓ trece; — nu se aplică; ⚠ depinde de o decizie din „De decis”. „Regula” trimite la numerele din `docs/AUDIT-TEXT.md`.

## 1. „Aglomerație” (`src/components/fan/crowd.tsx`), aplicat

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Butonul | „Aglomerație” | rămâne | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | glosar |
| 2 | Sub buton | „22:41”, apoi legenda „Goală”, „Normală”, „Plină” | „Actualizat la 22:41” (ora ultimului rezumat primit) | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 4, 14, 37 |
| 3 | Eticheta și `aria-label` pe pinul cu coadă | „Food Corner · 14 min la coadă”; pentru cititor „Food Corner, 14 min la coadă” | „Coadă la Food Corner: 14 min”, aceeași pentru cititor | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 12, 13 |
| 4 | Aceeași, coadă sub 1 min | „Food Corner · fără coadă” | „Coadă la Food Corner: 0 min” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 18 |
| 5 | Lângă pin (nou) | — | clepsidra și „14 min”, pe roșu de la 15 min | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 14 (excepția clepsidrei), 37 |
| 6 | Eticheta și `aria-label` pe zona aglomerată | „Stand Lunar Mobile · plină” | „Aglomerație la Stand Lunar Mobile” | ✓ | — | — | — | ✓ | ✓ | ✓ | 11, acordul, 21 |
| 7 | Eticheta pe zona sub prag | „Muzeul Planetelor · normală”, „The Fool, stand-up · goală” | pinul nu mai apare | — | — | — | — | — | — | ✓ | 4, ștergere |
| 8 | Pinii fără date | numele, estompat | pinul nu mai apare | — | — | — | — | — | — | ✓ | ștergere |
| 9 | Harta fără detalii (`MapBase.tsx`), `alt` | — | `alt=""`: e aceeași hartă ca imaginea de sub ea, care își păstrează `alt` | ✓ | — | — | — | ✓ | ✓ | ✓ | ștergere |

La întrebarea 7, rândul 6: pinul apare peste 85% de ocupare și dispare sub 80%, fiecare schimbare după 2 min de festival în noua stare (`src/lib/crowd.ts`). Glosarul definește „Aglomerație” cu aceste praguri, deci textul spune ce face sistemul și între 80% și 85%.

## 2. Harta, comun (`RouteMap.tsx`, `MapBase.tsx`), propuneri pentru Sebi

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | Cardul, distanța până la ținta aleasă | „550 m · 8 min pe jos” | „8 min pe jos (550 m)” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 20 |

## 3. Găsirea unui prieten (`use-friend-finder.tsx`), propuneri pentru Sebi

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | După confirmarea întâlnirii, titlul | „V-ați întâlnit!” | „V-ați întâlnit” | ✓ | — | — | — | ✓ | ✓ | ✓ | 7 |
| 12 | Același ecran, sub titlu | „Andrei · 22:41” | „Cu Andrei la 22:41” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 12 |
| 13 | Butonul, fără prieten ales (dezactivat) | „Mergi spre prieten” | ⚠ butonul nu apare până alegi un prieten | ✓ | — | — | — | ✓ | ✓ | ✓ | 6 |

## 4. Punctul de întâlnire (`MapScreen.tsx`, `use-meetup.tsx`, `MeetupMarker.tsx`), propuneri pentru Sebi

| # | Unde | Acum | Propus | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Regula |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 14 | Pastila din rândul prietenilor | „Punct · 22:00” | „Întâlnire la 22:00” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 25 |
| 15 | Titlul cardului, cu întâlnirea aleasă | „Punct de întâlnire · 22:00” | „Întâlnire la 22:00” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 25 |
| 16 | `aria-label` pe semnul de pe hartă | „Punct de întâlnire 22:00” | „Punct de întâlnire la 22:00” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 20 |
| 17 | Compunerea, sub „Ne vedem aici” | „lângă Food Corner · 550 m de tine”; fără loc apropiat, „pe hartă · 550 m de tine” | „Lângă Food Corner, la 550 m de tine”; fără loc apropiat, „La 550 m de tine” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 20 |
| 18 | Compunerea, eticheta orelor | „La ce oră?” | „Ora” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8 |
| 19 | Compunerea, eticheta prietenilor | „Cu cine?” | „Invitați” | ✓ | ✓ | — | — | ✓ | ✓ | ✓ | 8 |
| 20 | Rândul invitaților, `aria-label` pe drum | „Pe drum, 120 m” | „Mai are 120 m” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 12 |
| 21 | Butonul spre punct | „Mergi spre punct” | „Mergi spre punctul de întâlnire” | ✓ | — | — | — | ✓ | ✓ | ✓ | 9, 26 |
| 22 | Mesaj la sosire | „Ai ajuns. Îi aștepți pe Andrei, Ioana.” | „Ai ajuns. Îi aștepți pe Andrei și Ioana.” | ✓ | — | — | — | ✓ | ✓ | ✓ | româna |
| 23 | Toată lumea a ajuns, titlul | „Toată lumea e aici!” | „Toată lumea e aici” | ✓ | — | — | — | ✓ | ✓ | ✓ | 7 |
| 24 | Același ecran, sub titlu | „Andrei, Ioana · 22:41” | „Cu Andrei și Ioana la 22:41” | ✓ | — | ✓ | — | ✓ | ✓ | ✓ | 11, 12 |

## 5. Aplicația fanului (`tabs.tsx`, `wallet.tsx`, `src/app/app/`)

Trec fără schimbări; sunt în „Rămân cum sunt”.

> **După integrarea cu branch-ul lui Sebi:** `tabs.tsx` și `wallet.tsx` nu mai există. Tab-urile fanului sunt în header-ul lui Sebi (Hartă, Misiuni, Pass, Shop), Wallet-ul a devenit Pass, iar soldul e în Beach, Coins!; textele lor sunt în `docs/COPY-FAN.md`. Titlul filei hărții e acum „Hartă · Fan Pass · NIBIRU”, ca la celelalte pagini ale lui Sebi.

## Ce nu trecea în prima versiune

- **Culoarea cozii cu întârziere** (planul, prima formă): roșul ținea 2 min după ce coada scădea sub 12 min, deci pe simulare Bar Intrare arăta „7 min” pe roșu. Pica la întrebarea 7. Culoarea urmează acum cifra afișată, fără întârziere.
- **„Fără coadă la Bar Arena”** pentru o coadă sub 1 min: firesc, dar lângă celelalte cinci pastile cu minute citea altfel decât un zero măsurat. Pica la regula 18; rămâne „0 min”, ⚠ în „De decis”.
- **„Punct la 22:00”** pentru rândul 14: „punct” se citește și ca punctele din Fan Pass. Pica la întrebarea 1 (regula 26); devine „Întâlnire la 22:00”.
- **„Pe drum, la 120 m”** pentru rândul 20: păstra tiparul „subiect, calificativ”. Pica la întrebarea 5 (regula 12).
- **„Pe hartă, la 550 m de tine”** pentru rândul 17, fără loc apropiat: „pe hartă” nu spune nimic. Pica la testul ștergerii.

## Găsite la implementare

- **Minutele Berăriei acoperite de Bar Intrare.** Cu pastila lângă codul pinului, Berăria (C) și Bar Intrare (B4) sunt la 2,6% din lățimea hărții, iar la toată harta minutele Berăriei, cea mai lungă coadă, nu se vedeau. Pastila stă acum lângă pin, pe partea cu loc; codul rămâne pe locul lui.
- **Pe telefon, la toată harta, pastilele se suprapun** în nordul festivalului (Bar Arena, Berăria, Bar Intrare, Stand Nova Bank sunt la câțiva pixeli). Harta își măsoară lățimea desenată și pune fiecare pastilă unde încape, întâi cozile cele mai scurte; una fără loc nu apare până la zoom, iar pinul rămâne roșu peste prag (`src/lib/crowd-layout.ts`). La 23:10 pe 375 px rămâne vizibilă „Bar Arena: 5 min”, cea mai bună alegere.
- **Harta fără detalii păstra semnele hărții oficiale.** Doar filtrul median lăsa cercurile mari ale legendei, care arătau ca pini. Scriptul scoate acum, după culoare, tot ce e desenat peste teren (roz, mov, planetele, terenurile) și umple locul din terenul din jur.

## Rămân cum sunt

Verificate, fără schimbări:
- **Harta:** `alt` „Harta oficială NIBIRU 2026”; „Tu ești aici”; „Toată harta” și „Drumul” (comutator, deci substantiv); „Centrează”; „Ai ajuns”; „Alege un prieten” (cardul gol).
- **Găsirea unui prieten:** numele prietenilor; „lângă NIBIRU Central Stage”, „merge spre Food Corner”, „V-ați întâlnit la 22:41” (rândul de sub nume); „Rece”, „Călduț”, „Cald”, „Fierbinte”; „Mergi spre Andrei”; „Oprește”; „Ești lângă Andrei”; „Te-ai întâlnit cu Andrei?”; „Confirmă întâlnirea”; „Nu acum”; „Andrei nu-și arată locația acum.” (restricție reală, regula 5).
- **Punctul de întâlnire:** „Punct de întâlnire” (butonul); „Atinge harta ca să alegi locul” și „Anulează” (modul de alegere nu are alt semn); „Ne vedem aici”; „Trimite invitația”; „Anulează”; „Anulează întâlnirea”; „Gata”; „În așteptare”, „A ajuns”, „Nu poate”; „2 din 3 au ajuns” (lângă avatarurile lor); răspunsurile prietenilor („Vin!”, „Ajung în câteva minute.”) și „Andrei a confirmat: Vin!”, unde două puncte introduc vorbirea directă; „merge spre punctul de întâlnire”, „a ajuns la punctul de întâlnire”.
- **Aplicația fanului:** tab-urile „Hartă” și „Wallet” (numele din `docs/PLAN.md`), `aria-label` „Aplicația NIBIRU”, titlul filei „Hartă · NIBIRU” (excepția regulii 11), „Wallet”, „Fan Pass”, „150 de puncte” (prin `count`).

## Glosarul hărții

Termeni noi pentru `docs/AUDIT-TEXT.md`:

| Concept | Termenul | Nu se folosește |
| --- | --- | --- |
| zonă peste 85% pe harta fanului, până scade sub 80% | Aglomerație (substantiv) | „plină”, „aglomerat” lângă numele zonei |
| coada pe pin | clepsidra și „14 min”; în etichetă, „Coadă la Food Corner: 14 min” | „la coadă” după cifră |
| locul ales pe hartă | punct de întâlnire | „punct” singur (se confundă cu punctele din Fan Pass) |
| întâlnirea, cu ora ei | întâlnire („Întâlnire la 22:00”) | |
| omul din lista ta | prieten | amic |
| drumul pe alei până la țintă | drum | rută, traseu |
| poziția ta | „Tu ești aici” | |

## De decis

- ⚠ **„0 min” sau „Fără coadă”** sub 1 min (rândul 4). Aplicat „0 min”, la fel ca celelalte pastile.
- ⚠ **Butonul dezactivat „Mergi spre prieten”** (rândul 13): fără prieten ales, cardul spune deja „Alege un prieten”. Decizia e a lui Sebi.
- ⚠ **`aria-label` pe logo, „NIBIRU, acasă”** (`src/components/logo.tsx`), comun cu organizatorul: tiparul „subiect, calificativ” (regula 12). Propus „NIBIRU”, după decizia pentru amândouă aplicațiile.
- **Rândurile 10–24** așteaptă acordul lui Sebi.
