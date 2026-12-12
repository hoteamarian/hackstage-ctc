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

**Cine primește un mesaj.** Doar vizitatorii cu aplicația (din faza 2), aflați în zona țintită, și doar dacă n-au mai primit nimic în ultimele 30 de minute. Un om simulat înseamnă 10 vizitatori, iar `k` dintre ei au aplicația. Mesajul ajunge la grup dacă `k > 0`, iar probabilitatea ca grupul să accepte se înmulțește cu `k ÷ 10`, pentru că grupul se mută dacă îl convinge unul dintre ei.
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
- **La pont,** omul „a ajuns” când plătește la noua casă în cel mult 20 de minute. Atunci primește punctele.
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
- un pont nu trimite mai mulți oameni decât încap până ca ținta să ajungă roșie.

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

**Apelul** (verificat în documentația SDK-ului):
- `client.messages.parse({ model: "claude-opus-5-5", max_tokens: 1024, output_config: { effort: "low", format: zodOutputFormat(schema) }, messages })`, iar rezultatul vine în `parsed_output`, care e `null` dacă nu s-a putut valida;
- înainte de orice, se verifică `stop_reason === "refusal"`;
- pe Opus 5.5 gândirea e mereu pornită, iar `effort: "low"` e cel mai rapid;
- **fallback pe alt model la refuz:** `fallbacks: "default"` cu beta `server-side-fallback-2026-07-01`. Asta cere endpoint-ul beta, deci la implementare verificăm în SDK-ul instalat dacă `client.beta.messages.parse` primește formatul zod. Dacă nu, folosim `client.beta.messages.create` cu `output_config.format` și validăm răspunsul cu zod.

**Timpul de răspuns.** Totul are cel mult 8 secunde (`AbortSignal`), cu `maxRetries: 0`. SDK-ul reîncearcă implicit de 2 ori, ceea ce ar depăși limita.

**Validare și rezervă.**
- Răspunsul e respins dacă `variantId` nu e unul dintre cele trimise sau dacă textele sunt prea lungi.
- La orice problemă (refuz, timp depășit, eroare, răspuns invalid) intervenția pornește cu textul-șablon din `src/quests/templates.ts`, cu varianta de pe primul loc.

**Cheia** e `ANTHROPIC_API_KEY`, în `.env.local` și în setările proiectului de pe Vercel. Ruta rulează pe Node.

**Pachetele** `@anthropic-ai/sdk` și `zod` se instalează în versiuni apărute de cel puțin două săptămâni, verificate la instalare.

## 6. Bucla în browser

**La fiecare 2 minute de festival,** planificatorul rulează pe estimare. Dacă există o variantă bună și nu e deja o cerere în curs:
1. ceasul festivalului se oprește, iar pe pagină scrie „NIBIRU AI alege…”;
2. se cere decizia de la `/api/quest`, sau de la șablon, fără internet;
3. intervenția pornește la același minut de festival;
4. ceasul pornește din nou.

**De ce se oprește ceasul.** În realitate, răspunsul AI vine în câteva secunde, adică nimic față de timpul festivalului. În demo, un minut de festival trece într-o secundă reală, deci fără pauză decizia ar sosi cu minute de festival întârziere. Pauza păstrează timpul corect, iar seara rămâne reproductibilă.

**Modul „AI” sau „șablon”** se alege dintr-un comutator pe pagina organizatorului. Testele folosesc șablonul. În modul șablon, seara iese identic la fiecare rulare. Cu Claude, alegerea poate diferi de la o rulare la alta, deci și efectul.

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
  startedAt: number;
  endsAt: number;            // minute de festival
  sent: number;              // vizitatori
  accepted: number;
  arrived: number;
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

**Pe hartă,** fiecare intervenție activă apare ca o linie de la sursă la țintă.

**Secțiunea „Efectul”** compară cu aceeași seară fără intervenții. În browser rulează, în paralel, un al doilea simulator, cu același seed și fără intervenții. Costul se dublează (48.000 de actualizări pe secundă), dar asta nu contează. Pe scurt, „cu / fără”:
- coada de la Food Corner;
- vânzările pierdute de la prima intervenție încoace;
- aglomerarea de la Central Stage;
- vizitele la sponsori;
- punctele date.

## 9. Testele

**Planificatorul** (`test/planner.test.ts`), pe estimări scrise de mână:
- Bar Arena are 35 de minute de coadă, iar Berăria 0: propune un pont de la Bar Arena la Berăria, cu 30–50 de puncte;
- toate barurile au peste 25 de minute: niciun pont spre baruri; un pont „când scade coada”, dacă scade;
- Central Stage are un set în desfășurare și e la 10%: propune un quest;
- limitele: cel mult 3 active, una pe țintă, bugetul, nicio țintă peste 70%;
- cine vrea mâncare nu primește pont spre un bar care vinde doar băutură.

**Catalogul** (`test/catalog.test.ts`):
- fiecare `zoneId` există;
- felul se potrivește cu zona: `stage` doar la scene, `activation` doar la standuri care nu vând mâncare sau băutură, `offer` doar la zone care vând;
- textele respectă lungimile;
- `when` e valid;
- fiecare `clueId` există în catalogul de indicii al lui Sebi, de îndată ce acesta există;
- planificatorul propune quest-uri doar din catalog, iar o ofertă apare doar pe ponturile spre standul ei.

**Reacția, în simulator** (`test/engine.test.ts`):
- nimeni ținut pe loc de un set și nimeni fără aplicație nu primește mesaje;
- nimeni nu primește mai mult de un mesaj la 30 de minute;
- cei flămânzi acceptă cel mult 2% din quest-uri;
- un pont e acceptat doar dacă omul câștigă cel puțin 10 minute;
- „a ajuns” se numără doar la plată sau la indiciu;
- cine iese din coadă după un pont nu e numărat ca vânzare pierdută.

**Comparația** (`test/interventions.test.ts`), pe seed-ul demo-ului și pe seed-urile 1–5, în modul șablon, cu și fără intervenții:
- între 23:00 și 23:20 se pierd mai puține vânzări la Food Corner și la baruri;
- Central Stage trece de 40% între 23:10 și 23:40, față de sub 20% fără;
- coada de la Bar Arena e mai scurtă între 23:03 și 23:08;
- sponsorul țintit are mai multe plăți;
- punctele rămân în buget.

Pragurile exacte se fixează după ce măsurăm și se notează aici, cu cifrele.

**Ruta Claude** (`test/quest-route.test.ts`), cu clientul simulat: un `variantId` necunoscut, un refuz, depășirea timpului și un text prea lung duc toate la textul-șablon.

**Sensibilitatea.** `pnpm sim:report` arată efectul la o rată de acceptare a quest-urilor de 5%, 12% și 20%. Așa putem spune juriului cinstit cât de mult depinde rezultatul de ipoteza asta.

## 10. Decizii deschise

- **Lista reală de quest-uri și oferte,** în catalog: ce face fiecare stand, ce vinde, ce beneficiu sau ofertă are și ce indiciu arată. O face Sebi. Acum e un singur quest, de test. Sponsorii și ofertele rămân fictive (Orbit Cola, Nova Bank, Lunar Mobile); ofertele reale ar presupune înțelegeri cu sponsorii.
- **Valoarea punctelor:** 500 de puncte pentru o băutură?
- **Pornire automată sau cu aprobare.** Planul spune că intervențiile pornesc automat. Propunerea: în demo, automat, cu „Oprește” pe fiecare intervenție. În produs, un mod în care organizatorul aprobă, ca în eps („omul decide”).
- **Rata de bază de acceptare a quest-urilor:** 12% e o alegere prudentă, nu o măsurătoare. Sensibilitatea de mai sus arată cât contează.

## Ce nu intră

- Cardurile pontului și quest-ului în telefon (faza 4).
- Coada virtuală la autobuz (faza 7).
