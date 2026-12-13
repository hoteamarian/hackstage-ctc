# Faza 3: ponturi și quest-uri

**Cine:** Marian.
**Gata când:** scenariul merge cap-coadă: vârful, pontul și quest-ul, mutarea oamenilor, echilibrarea. Merge și cu Claude, și fără internet, iar testul compară aceeași seară cu și fără intervenții, pe mai multe seed-uri.

Ce face motorul și de ce e descris în `docs/PLAN.md`, la „Motorul: ponturi și quest-uri”. Aici e cum îl construim.

## 1. Seara trebuie să fie comparabilă: numere aleatoare pentru fiecare om

**Problema.** Acum toți oamenii folosesc același generator de numere aleatoare. Orice intervenție schimbă ordinea în care se consumă numerele, pentru toată lumea. Seara cu intervenții și cea fără ar deveni complet diferite, iar diferența dintre ele ar amesteca efectul intervenției cu zgomotul.

**Soluția.** Fiecare om primește generatorul lui, pornit din seed-ul serii și din numărul omului. Separat, un generator al sistemului face sumele plăților și greșelile din declarații. Tehnica se numește „numere aleatoare comune” și e cea standard când compari două variante ale aceleiași simulări. Un om pe care nu-l atinge nicio intervenție face aceleași alegeri în ambele seri, atâta timp cât nu dă de alte cozi.

Testele scenariului trebuie să treacă și după schimbare: comportamentul rămâne același, doar numerele concrete se schimbă.

## 2. Ce vrea omul: mâncare sau băutură

**Problema.** Acum foamea și setea sunt o singură nevoie. Un pont de la Food Corner spre un bar n-ar avea sens pentru cineva care vrea să mănânce.

**Soluția:**
- Când nevoia ajunge la 1, omul alege ce vrea: mâncare în 50% din cazuri și în 65% imediat după un set, altfel băutură.
- Fiecare casă de marcat din `zones.ts` primește `sells`:
  - Food Corner: mâncare și băutură;
  - Berăria: mâncare și băutură;
  - barurile: băutură;
  - standurile sponsorilor: ce vând conform listei lui Sebi. Până atunci, Orbit Cola vinde băutură, iar Nova Bank și Lunar Mobile nu vând mâncare sau băutură, sunt doar activări.
- Omul merge doar unde se vinde ce vrea, iar un pont trimite doar spre o zonă care vinde același lucru.
- **Un stand de sponsor care vinde mâncare sau băutură devine automat țintă de pont** pentru cine vrea exact asta, cu oferta lui, dacă are una în catalog (secțiunea 4). Un stand care doar face o activare (un joc, o experiență) primește quest-uri.

## 3. Aplicația și mesajele, în simulator

**Cine primește un mesaj.** Doar vizitatorii cu aplicația (din faza 2), aflați în zona țintită, și doar dacă n-au mai primit nimic în ultimele 30 de minute. Un om simulat înseamnă 10 vizitatori, iar `k` dintre ei au aplicația. Mesajul ajunge la grup dacă `k > 0`. Cei 10 umblă în grupuri de câte 3 prieteni, iar un grup află de mesaj dacă unul dintre cei 3 are aplicația. Probabilitatea de acceptare se înmulțește deci cu `1 − (1 − k ÷ 10)³`: 27% pentru `k = 1`, 66% pentru `k = 3`. Prima versiune folosea `k ÷ 10`, ca și cum fiecare ar fi decis singur, și subestima grupurile.

**Mesajele pleacă treptat.** Fiecare intervenție are o cotă: câți oameni poate primi destinația (secțiunea 4). Într-un minut o acceptă cel mult o cincime din cotă. Așa, dacă ținta se aglomerează și intervenția se oprește, n-au plecat deja toți spre ea.
- **Pont:** zona aglomerată și 60 m în jurul ei. Ajunge la cei de la coadă, la cei care merg spre zonă și la cei care se plimbă pe aproape.
- **Quest:** aleile și zonele de relaxare pe o rază de 350 m în jurul țintei, inclusiv cei care tocmai au ieșit de la un set.
- **Nu primește nimic:** cine e la casă sau e ținut pe loc de un set.

**Cum reacționează.** Fiecare om decide o singură dată, când primește mesajul.

| Mesaj | Cine acceptă | Ce face apoi |
|---|---|---|
| Pont spre o zonă | cine vrea ce se vinde acolo și câștigă cel puțin 10 minute (drumul plus coada de acolo, față de coada lui de acum); dintre aceștia, 70% (unii rămân cu prietenii) | iese din coadă, ceea ce nu e o vânzare pierdută, și merge acolo |
| Pont „când scade coada” | cine e la coadă sau în drum spre ea și nu e foarte flămând; 30% dintre ei | iese din coadă și revine mai târziu: nevoia lui scade la 0,85, deci se face din nou flămând peste 20–40 de minute |
| Quest | cel flămând aproape niciodată (2%); ceilalți cu probabilitatea 12% × (puncte ÷ 150) ÷ (1 + distanța ÷ 300 m), cel mult 30% | merge la țintă și stă mai mult (15–30 de minute), pentru că a venit pentru set |

**Dovada și punctele:**
- **La pont,** omul „a ajuns” când plătește la noua casă în timpul drumului, al cozii promise și încă 10 minute. Atunci primește punctele.
- **La quest,** omul „a ajuns” când rezolvă indiciul de la destinație: 95% reușesc, în 1–2 minute. Atunci primește punctele.

**Ce numără simulatorul** pentru fiecare intervenție: câți au primit-o, câți au acceptat, câți au ajuns și câte puncte s-au dat.

**La scene, estimarea folosește și indiciile rezolvate:** nu pot fi mai puțini oameni decât cei care au rezolvat un indiciu în ultimele 30 de minute.

## 4. Planificatorul (`src/quests/planner.ts`)

E o funcție fără efecte.
- **Primește:** estimarea din faza 2, adică ce vede organizatorul, plus zonele, programul, ora, intervențiile active, bugetul rămas și locațiile din aplicație.
- **Dă:** 0–5 variante, ordonate. Fiecare variantă are felul, sursa, ținta, câți oameni ar primi mesajul, câți ar accepta, punctele, beneficiul la destinație și faptele pe care se sprijină.

**Pont spre o zonă.** Pentru fiecare zonă S cu casă de marcat și coada estimată de cel puțin 15 minute, caută zone T care vând același lucru, unde:
- coada de la T plus drumul de la S la T e cu cel puțin 10 minute mai scurt decât coada de la S;
- T e sub 85% plină.

Punctele: 30 + minutele câștigate, cel mult 50.

**Pont „când scade coada”.** Se folosește când nu există nicio zonă T potrivită și coada scade:
- ritmul în care scade coada se calculează din ultimele 5 citiri ale camerei;
- varianta e propusă doar dacă, la acest ritm, coada ajunge sub 10 minute în cel mult 30 de minute.

Pontul ăsta nu dă puncte, pentru că e doar o informație.

**Quest.** Quest-urile nu sunt scrise în cod. Vin din catalogul `src/data/quests.ts` (mai jos). Planificatorul propune un quest din catalog dacă:
- ținta e sub 30% plină;
- e momentul lui: de exemplu, doar cât cântă cineva pe scenă;
- mai e buget.

Punctele, 100–200, le calculează codul: mai multe cu cât ținta e mai goală. Beneficiul și indiciul vin din catalog.

### Catalogul de quest-uri și oferte (`src/data/quests.ts`)

Un fișier de date, comun cu Sebi. Fiecare rând descrie ce poate oferi o scenă sau un stand:

```ts
interface CatalogEntry {
  id: string;                     // "central-artist-nou"
  zoneId: ZoneId;                 // unde trimite
  kind: "stage" | "activation" | "offer";
  // stage: quest la o scenă; activation: quest la un stand care nu vinde mâncare sau băutură;
  // offer: oferta unui stand care vinde, adăugată la ponturile spre el
  title: string;                  // textul-șablon, folosit fără internet
  text: string;
  perk: string | null;            // beneficiul (quest) sau oferta (pont): „Loc în primele rânduri”, „−20% la băuturi”
  clueId: string | null;          // indiciul de la destinație (doar quest), din catalogul de indicii al lui Sebi
  when: "during-set" | "always" | { from: number; to: number }; // minute de festival
}
```

- **Acum, un singur rând, de test:** `central-artist-nou` (scenă, cât cântă artistul nou la Central Stage, „Loc în primele rânduri”).
- **Mai departe:** Sebi adaugă lista reală de quest-uri la standuri și ofertele sponsorilor care vând mâncare sau băutură. Motorul le folosește fără nicio schimbare de cod. O ofertă se lipește de pontul spre standul ei: „La standul Orbit Cola nu e coadă: −20% la băuturi.”
- **Fișierul se schimbă prin pull request,** ca `zones.ts`: forma (`CatalogEntry`) e a lui Marian, conținutul e al lui Sebi.

**Limite:**
- cel mult 3 intervenții active, câte una pe țintă și câte una pe sursă;
- bugetul de puncte pe oră, de exemplu 150.000 de puncte, adică cam 300 de băuturi;
- nicio intervenție nouă spre o țintă plină peste 70%;
- **cota unui pont:** cel mult câți poate servi destinația dând înapoi jumătate din câștig (un stand fără cameră: câți încap până la jumătate de plin), și niciodată mai mulți decât încap până ca ținta să ajungă roșie;
- **niciun pont spre o coadă care crește repede:** dacă în ultimele 2 citiri ale camerei coada a crescut cu mai mult de 2 minute de servire, acolo merge deja o mulțime pe care estimarea încă n-o vede. Prima măsurătoare a arătat de ce: un pont de la Food Corner la Berăria a fost acceptat de 240 de oameni și n-a ajuns niciunul, pentru că Berăria se umplea chiar atunci;
- **fără pornit și oprit în neștire:** un pont se oprește pentru că s-au echilibrat cozile doar după ce a mers 6 minute și doar dacă a coborât câștigul sub 5 minute (pornește de la 10). O zonă pe care s-a încheiat o intervenție așteaptă 10 minute până la următoarea. O țintă plină sau timpul expirat opresc intervenția imediat.

**Ce găsește omul la destinație.** Fiecare variantă spune ce vinde destinația din ce se vindea la coada de unde pleacă. Mesajul ajunge la toți cei de la coadă, iar fiecare decide. Dacă destinația are doar o parte (un bar, de la Food Corner), textul o spune: „Pentru băuturi: la Bar Central se așteaptă 1 min, aici 16.”

**Waits actualizate.** La fiecare 2 minute, pontul care rulează afișează cozile de acum, nu pe cele de la pornire, la fel ca aplicația.

**Ordinea variantelor:** pontul după minutele câștigate în total, quest-ul după câți oameni ar aduce.

## 5. Claude (`src/app/api/quest/route.ts`)

**Ce primește:** un JSON compact cu ora, seturile în desfășurare, zonele (nume, fel, aglomerare, coadă), variantele cu id-urile și faptele lor, plus intervențiile recente.

**Ce răspunde,** validat cu zod:
- `variantId`: unul dintre id-urile primite;
- `title`: cel mult 60 de caractere;
- `text`: cel mult 160 de caractere, în română, la persoana a doua;
- `reason`: cel mult 200 de caractere, pentru organizator.

**Reguli în prompt:**
- folosește doar faptele primite;
- nu schimbă punctele;
- tonul NIBIRU, fără presiune („ultima șansă!”).

**Apelul,** verificat în SDK-ul instalat (`@anthropic-ai/sdk` 1.14.0):
- `client.beta.messages.parse({ model: "claude-haiku-5-5", max_tokens: 2048, output_config: { effort: "low", format: betaZodOutputFormat(schema) }, system, messages })`, din `@anthropic-ai/sdk/helpers/beta/zod`;
- schema răspunsului se face pentru fiecare cerere: `variantId` e un `enum` cu id-urile trimise, deci Claude nu poate alege altceva;
- SDK-ul aruncă o eroare dacă răspunsul nu respectă schema; o prindem și pornim șablonul;
- se verifică `stop_reason`: `refusal` și `max_tokens` duc la șablon;
- modelul e Haiku 5.5 (13 decembrie, în locul lui Opus 5.5), cel mai ieftin și cel mai rapid, destul pentru a alege dintre câteva variante și a scrie un mesaj scurt;
- pe Haiku 5.5 gândirea e pornită implicit, iar `effort: "low"` e cel mai rapid. `max_tokens` e 2048, nu 1024, pentru că gândirea intră în el;
- Haiku 5.5 nu are `fallbacks` pe server: la refuz răspunsul vine cu `stop_reason: "refusal"` și pornește șablonul.

**Codul:** `src/quests/claude.ts` (cererea, promptul, verificările, `decide`), `src/app/api/quest/route.ts` (ruta) și `src/quests/ask.ts` (pagina: trimite cererea și pornește șablonul dacă nu e rețea).

**Timpul de răspuns.** Totul are cel mult 8 secunde (`AbortSignal`), cu `maxRetries: 0`. SDK-ul reîncearcă implicit de 2 ori, ceea ce ar depăși limita.

**Validare și rezervă.**
- **Cererea** e verificată cu zod, pentru că oricine poate apela ruta: cel mult 5 variante, texte de lungimi limitate, punctele în regulile fiecărui fel (pont 30–50, quest 100–200, „pont-timp” 0).
- **Răspunsul** e respins dacă `variantId` nu e unul dintre cele trimise, dacă textele sunt prea lungi sau dacă pomenește alt număr de puncte decât varianta.
- La orice problemă (fără cheie, refuz, timp depășit, eroare, răspuns invalid) intervenția pornește cu textul-șablon din `src/quests/templates.ts`, cu varianta de pe primul loc. Motivul apare în logul serverului: `[api/quest] șablon: fără cheie`.
- **Înainte de un demo public** ruta are nevoie de o limită de cereri: acum, oricine o găsește poate consuma din cheia noastră, cu cel mult 5 variante pe cerere.

**Cheia** e `ANTHROPIC_API_KEY`, în `.env.local` și în setările proiectului de pe Vercel. Ruta rulează pe Node (implicit în Next 16), cu `maxDuration = 15`.

**Pachetele:** `@anthropic-ai/sdk` 1.14.0 (24 noiembrie) și `zod` 4.6.7 (12 octombrie), apărute de cel puțin două săptămâni, fixate exact.

**Ce n-am putut verifica:** un apel real către Claude. Pe mașina de lucru nu e configurată nicio cheie, deci ruta a fost verificată doar cu clientul simulat din teste și în browser, unde a căzut corect pe șablon.

## 6. Bucla în browser

**La fiecare 2 minute de festival,** planificatorul rulează pe estimare. Dacă există o variantă bună și nu e deja o cerere în curs:
1. ceasul festivalului se oprește, iar pe pagină scrie „NIBIRU AI alege…”;
2. se cere decizia de la `/api/quest`, sau de la șablon, fără internet;
3. intervenția pornește la același minut de festival;
4. ceasul pornește din nou.

**De ce se oprește ceasul.** În realitate, răspunsul AI vine în câteva secunde, adică nimic față de timpul festivalului. În demo, un minut de festival trece într-o secundă reală, deci fără pauză decizia ar sosi cu minute de festival întârziere. Pauza păstrează timpul corect, iar seara rămâne reproductibilă.

**Modul „AI” sau „șablon”** se alege dintr-un comutator pe pagina organizatorului („NIBIRU AI” / „Șablon”); pornește pe NIBIRU AI. Testele folosesc șablonul. În modul șablon, seara iese identic la fiecare rulare. Cu Claude, alegerea poate diferi de la o rulare la alta, deci și efectul.

**Saltul la 23:00** (capitolul „Se termină concertul” din scenariu, `docs/DASHBOARD.md`) nu sare direct: rulează minut cu minut până acolo și se oprește la fiecare decizie de pe drum, ca seara să fie aceeași.

**Verificat** (`test/runner.test.ts`): bucla din browser, rulată cadru cu cadru în modul șablon, dă exact seara din `runDirected`, cu aceleași intervenții și aceeași stare la 23:40. Cu Claude, ceasul stă pe loc până vine răspunsul, iar intervenția pornește la minutul la care s-a cerut. Dacă ruta cade, pornește șablonul.

**Costul:** un minut de festival, cu ambele seri (cu și fără intervenții) și cu directorul, se calculează în 1,3 ms (mediana) și cel mult 13 ms. La 5×, asta înseamnă sub 10 ms pe secundă.

## 7. Store-ul și contractul cu Sebi

**`Quest` devine `Intervention`:**

```ts
interface Intervention {
  id: string;
  kind: "pont" | "pont-timp" | "quest";
  from: ZoneId | null;       // zona aglomerată (pont); null la quest
  to: ZoneId | null;         // ținta; null la „pont-timp”
  title: string;
  text: string;              // pentru fan
  reason: string;            // pentru organizator
  points: number;            // din cod
  perk: string | null;       // beneficiul la destinație (quest)
  catalogId: string | null;  // rândul din catalog (quest, sau oferta lipită de un pont)
  author: "claude" | "template";
  status: "active" | "done" | "stopped" | "expired";
  endReason: string | null;  // „ținta s-a umplut”, „cozile s-au echilibrat”…
  endedAt: number | null;
  startedAt: number;
  endsAt: number;            // minute de festival
  sent: number;              // vizitatori
  accepted: number;
  arrived: number;
  pointsGiven: number;
}
```

- `FestivalSnapshot.quests` devine `interventions`. Sebi trebuie anunțat: indiciul lui se deschide din cardul unei intervenții de tip `quest`.
- Fiecare intervenție de tip `quest` are `catalogId`, rândul din `src/data/quests.ts` din care vine, ca indiciul lui Sebi să știe ce să arate.
- **Fanul demo,** pentru telefon, în faza 4: un om simulat ales după reguli fixe. E primul om, în ordinea numerelor, care are aplicația, iese de la Arena după headliner și vrea să mănânce. Store-ul ține despre el `fan: { zoneId, interventionId, status: "primit" | "acceptat" | "ajuns" }`.
- **Punctele:** `addPoints` adaugă puncte doar în Fan Pass-ul fanului demo. Totalurile pentru organizator vin din statisticile simulatorului.

## 8. Panoul organizatorului

**Secțiunea „Intervenții”** arată intervențiile active și pe cele încheiate, fiecare cu:
- felul și drumul (de unde → unde);
- textul pentru fan;
- motivul dat de Claude, sau „șablon”;
- câți au primit-o, au acceptat-o și au ajuns;
- punctele și timpul rămas;
- butonul „Oprește”.

Totalul punctelor date stă lângă titlul secțiunii.

**Pe hartă,** în culoarea textului (accentul roz rămâne pe butonul principal):
- un pont e o săgeată de la zona aglomerată la destinație;
- un quest e o țintă pe scena sau standul lui. Aria de 350 m pe care o atinge ar acoperi jumătate de hartă, deci nu o desenăm;
- un „pont-timp” e un cerc punctat pe zona lui.

**„Cu și fără intervenții”** (pagina Rezultate, `docs/DASHBOARD.md`, secțiunea 6) compară cu aceeași seară fără intervenții. În browser rulează, alături, un al doilea simulator, cu același seed și fără intervenții, pornit abia de la prima intervenție, pentru că până atunci cele două seri sunt aceeași. Pagina arată:
- patru cifre mari: minute în roșu, ore la coadă, câți au renunțat, vârful de la Central Stage;
- două grafice în timp, în care cele două seri merg împreună până la prima intervenție și apoi se despart;
- minutele în roșu pe zone;
- ipotezele.

Cifrele vin din ce s-a întâmplat în cele două seri simulate, nu din estimare: o asemenea comparație există doar în simulare, pentru că un festival adevărat are o singură seară, iar pagina o spune. Banii estimați și plățile la sponsori, din prima versiune, au ieșit.

## 9. Testele

**Planificatorul** (`test/planner.test.ts`), pe estimări scrise de mână:
- o coadă lungă la un bar: pont spre un loc care vinde același lucru, cu cel puțin 10 minute câștig și 30–50 de puncte;
- niciun pont spre un loc care nu vinde ce se vindea la coadă, și niciunul spre o coadă care crește repede;
- de la Food Corner spre un bar, varianta spune „doar băuturi”, iar șablonul scrie „Băuturi: …” și „Pentru băuturi: …”;
- toate cozile la fel de lungi și coada scade: niciun pont spre altă zonă, ci unul „când scade coada”, cu ora;
- Central Stage la 10% cât cântă artistul nou: quest-ul din catalog, cu beneficiul lui și 100–200 de puncte; nimic fără set sau la o scenă care nu e goală;
- limitele: cel mult 3 active, o zonă cu o intervenție în curs sau încheiată de curând e lăsată în pace, bugetul;
- oprirea: la expirare și la ținta plină imediat; la cozi echilibrate abia după 6 minute.

**Catalogul** (`test/catalog.test.ts`): id-uri unice și zone care există; felul se potrivește cu zona (`stage` la scene, `activation` la standuri care nu vând, `offer` la zone care vând și are o ofertă); lungimile textelor; `{puncte}` în quest-uri; `when` valid. Când există catalogul de indicii al lui Sebi, se adaugă verificarea `clueId`.

**Reacția,** pe fiecare mesaj al unei seri întregi, înregistrat de simulator (`test/interventions.test.ts`):
- primesc doar cei cu aplicația, niciodată cineva care plătește sau e ținut pe loc de un set;
- nimeni nu primește mai mult de un mesaj la 30 de minute;
- un pont e acceptat doar de cine câștigă cel puțin 10 minute;
- cei flămânzi acceptă sub 5% din quest-uri (regula e 2%), ceilalți peste 3%;
- „au ajuns” nu trec de „au acceptat”, iar punctele se dau doar celor care au ajuns.

**Comparația** (`test/interventions.test.ts`), pe seed-ul demo-ului și pe seed-urile 1–5, în modul șablon, cu și fără intervenții:
- seara e aceeași până la prima intervenție;
- vârful de la Central Stage, între 23:05 și 23:40, crește cu cel puțin 10 puncte procentuale și trece de 25%;
- între 23:00 și 23:40 se pierd mai puține vânzări;
- punctele rămân în buget.

**Ce am măsurat** (`pnpm sim:effect`), cu rata de bază de 12%:

| | fără intervenții | cu intervenții |
|---|---|---|
| Central Stage, vârful între 23:05 și 23:40 | 13–17% | 28–33% |
| Vânzări pierdute între 23:00 și 23:40 (vizitatori) | 6.630–7.120 | 6.460–6.950, adică 1–3% mai puține |
| Coada la vârf, Food Corner | 30–32 min, la 23:08–23:09 | la fel |

Cifrele sunt pe pinii reali ai lui Sebi (harta v2), cu oamenii mergând pe alei (`src/sim/walkways.ts`).
- **Cu pozițiile provizorii de dinainte,** Central Stage ajungea la 32–37%, iar vânzările pierdute scădeau cu 2–5%. Barurile erau atunci lângă Arena, iar ponturile între baruri aveau mai mult de mutat.
- **Pe pinii reali, în linie dreaptă,** ajungea la 30–36%. Pe alei, drumul până la scenă e mai lung, așa că mai puțini sunt acolo în același timp.

Pragurile testelor sunt puse sub cifrele măsurate pe toate cele 6 seed-uri, nu peste ele.

**Ce nu atingem:**
- **Central Stage peste 40%** (ținta din planul inițial) nu se atinge nici dacă un quest e acceptat de 20% dintre cei care îl primesc (35–42%), iar la 12% ajunge la 28–33%. Vezi sensibilitatea, mai jos.
- **Cozile abia se scurtează.** La vârf, cei mai mulți flămânzi sunt deja la coadă la Food Corner și la Berăria, care se umplu în același timp. Barurile sunt în nord, departe de Arena, deci mulțimea de la headliner nu le umple pe toate odată, iar ponturile între ele au puțin de mutat.
- **Sponsorii nu au mai multe plăți,** pentru că în catalog nu e încă nicio ofertă de sponsor. Vine cu lista lui Sebi.

**Ruta Claude** (`test/quest-route.test.ts`), cu clientul simulat, fără nicio cerere reală:
- cererea: Haiku 5.5, `effort: "low"`, fără `fallbacks` (Haiku nu le are), fără reîncercări, cu limită de timp;
- Claude primește doar variantele, cu id-urile și faptele lor, iar schema răspunsului permite doar id-urile trimise;
- răspunsul bun e păstrat, inclusiv când alege altă variantă decât prima;
- un id necunoscut, un text prea lung, eroarea de validare a SDK-ului, alte puncte, un refuz, un răspuns tăiat, o eroare, lipsa cheii și depășirea timpului duc toate la șablon;
- fiecare cerere construită de director într-o seară întreagă, pe 3 seed-uri, trece de validarea rutei;
- ruta răspunde cu 400 la o cerere invalidă și cu șablonul când Claude nu răspunde.

**Bucla din browser** (`test/runner.test.ts`): vezi secțiunea 6.

**Sensibilitatea** (`pnpm sim:effect`, ultimul tabel), pe cele 6 seed-uri:

| Acceptarea unui quest | Central Stage, vârful, fără | cu | Au ajuns la quest | Vânzări pierdute, mai puține cu |
|---|---|---|---|---|
| 5% | 13–17% | 22–25% | 300–460 | 1–3% |
| 12% (de bază) | 13–17% | 28–33% | 570–800 | 1–3% |
| 20% | 13–17% | 35–42% | 990–1.200 | 2–4% |

Pe alei, la toate cele trei rate, toate cele 6 seed-uri pierd mai puține vânzări decât fără intervenții.

Efectul pe scenă crește aproape proporțional cu rata, iar efectul pe cozi abia se mișcă. Juriului îi spunem deci: „cu o rată prudentă de 12%, scena goală se umple de două ori mai mult; dacă oamenii acceptă mai des, efectul crește”.

## 10. Decizii deschise

- **Lista reală de quest-uri și oferte,** în catalog: ce face fiecare stand, ce vinde, ce beneficiu sau ofertă are și ce indiciu arată. O face Sebi. Acum e un singur quest, de test. Sponsorii și ofertele rămân fictive (Orbit Cola, Nova Bank, Lunar Mobile); ofertele reale ar presupune înțelegeri cu sponsorii.
- **Valoarea punctelor:** 500 de puncte pentru o băutură?
- **Pornire automată sau cu aprobare.** Planul spune că intervențiile pornesc automat. Propunerea: în demo, automat, cu „Oprește” pe fiecare intervenție. În produs, un mod în care organizatorul aprobă, ca în eps („omul decide”).
- **Rata de bază de acceptare a quest-urilor:** 12% e o alegere prudentă, nu o măsurătoare. Sensibilitatea de mai sus arată cât contează.
- **O limită de cereri pe `/api/quest`** înainte ca demo-ul să fie public.

## Ce nu intră

- Cardurile pontului și quest-ului în telefon (faza 4).
- Coada virtuală la autobuz (faza 7).
