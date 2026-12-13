/**
 * The deck's texts (docs/PREZENTARE.md, "Slide-urile prejurizării"), apart from the design in build.mjs, so the copy
 * can change without touching the layout. Rules: docs/EDITORIAL.md. Titles of at most 8 words, sentence case, no full
 * stop; no figures from the simulated night (decided 12 Dec: it shows how the loop works, not how much it gains).
 * `notes` is what the speaker says; it goes into the slide's notes, never on the slide.
 */

export const TEAM = "Marian și Sebi · Hackstage 2026 · Live & Festivals";

export const COVER = {
  title: "Fan Pass trimite mulțimea unde e loc",
  subtitle: "Ponturi și quest-uri alese de AI, pentru NIBIRU",
  action: "Deschide demo-ul",
  notes:
    "Suntem Marian și Sebi. Am construit pentru NIBIRU un Fan Pass care mută mulțimea acolo unde e loc: celor de la o coadă lungă le spune unde se servește mai repede, iar celor care se plimbă le dă un motiv să meargă la scena sau la sponsorul care are nevoie de public.",
};

export const PROBLEM = {
  title: "După headliner, toată lumea vrea același lucru",
  rows: [
    { label: "Cozile", text: "cresc în aceleași minute, la mâncare și la baruri" },
    { label: "Scena mică", text: "un artist nou începe aproape fără public" },
    { label: "Sponsorii", text: "au standuri goale chiar lângă mulțime" },
    { label: "Fanii", text: "văd doar coada din fața lor" },
  ],
  notes:
    "Se termină concertul de la Arena și mii de oameni pleacă în aceleași minute spre mâncare și baruri. Cozile cresc peste tot deodată. În același timp, la Central Stage începe un artist nou, aproape fără public, iar standurile sponsorilor rămân goale. Problema nu e lipsa de loc, ci că nimeni din mulțime nu vede unde e loc.",
};

export const LOOP = {
  title: "Bucla care mută mulțimea",
  steps: [
    { title: "Vedem", text: "Cozile din plăți și camere, aglomerarea din aplicația NIBIRU" },
    { title: "Decidem", text: "Codul găsește variantele, Claude alege una și scrie mesajul" },
    { title: "Trimitem", text: "Un pont celor de la coadă, un quest celor care se plimbă" },
    { title: "Răsplătim", text: "Puncte în Fan Pass, la plata de la noua casă sau la destinație" },
    { title: "Măsurăm", text: "Aceeași seară, cu și fără intervenții" },
  ],
  notes:
    "Bucla rulează toată seara. Vedem: timpul de așteptare vine din plăți și din camerele de deasupra cozilor, aglomerarea din aplicația NIBIRU. Decidem: codul găsește ce merită trimis, Claude alege varianta și scrie mesajul. Trimitem pe zonă, prin aplicație. Răsplătim cu puncte în Fan Pass. Și măsurăm comparând aceeași seară cu și fără intervenții.",
};

export const PRODUCT = {
  title: "Un panou pentru echipă, harta pentru fan",
  rows: [
    { label: "Echipa NIBIRU", text: "vede aglomerația pe harta festivalului" },
    { label: "Fanul", text: "vede cozile pe harta din aplicație" },
  ],
  organizerAlt: "Panoul echipei: harta festivalului cu aglomerația, în roșu unde e plin",
  fanAlt: "Aplicația fanului: Bar Central și Food Corner, cu minutele de coadă lângă pin, în roșu",
  notes:
    "În stânga, ce vede echipa NIBIRU în centrul de operațiuni: harta festivalului cu aglomerația. În dreapta, fanul, în aplicația pe care o are deja: pe hartă vede minutele de coadă de la fiecare bar și zonele pline. Trecem în aplicație.",
};

export const MESSAGES = {
  title: "Două mesaje, pentru oameni diferiți",
  cards: [
    {
      title: "Pont",
      rows: [
        { label: "Pentru cine", text: "cei din jurul unei cozi lungi" },
        { label: "Ce primesc", text: "unde se servește mai repede" },
        { label: "De ce acceptă", text: "timpul câștigat" },
        { label: "Ce rezolvă", text: "cozile și vânzările pierdute" },
      ],
    },
    {
      title: "Quest",
      rows: [
        { label: "Pentru cine", text: "cei care se plimbă sau ies de la un set" },
        { label: "Ce primesc", text: "drumul spre o scenă sau un sponsor" },
        { label: "De ce acceptă", text: "puncte și un beneficiu la destinație" },
        { label: "Ce rezolvă", text: "scena goală și standurile fără vizitatori" },
      ],
    },
  ],
  notes:
    "Nu știm cine stă la coadă și nu ghicim. Trimitem mesajul pe zonă, iar oamenii aleg singuri. Pontul îl folosește cel flămând de la coadă: află unde se servește mai repede, iar plata la noua casă dovedește că a ajuns. Quest-ul îl acceptă cine se plimbă: primește puncte și un beneficiu, după ce rezolvă indiciul de la destinație.",
};

export const GAINS = {
  title: "Câștigă fanul, festivalul și sponsorul",
  columns: [
    { title: "Fanul", rows: ["Stă mai puțin la coadă", "Descoperă un artist nou", "Strânge puncte în Fan Pass"] },
    { title: "Festivalul", rows: ["Vinde și celor care ar fi renunțat la coadă", "Umple scena mică la timp", "Vede efectul pe aceeași seară, cu și fără intervenții"] },
    { title: "Sponsorul", rows: ["Primește vizitatori când are nevoie de ei", "Oferă un beneficiu doar celor care vin", "Plătește doar vizitele confirmate la casă"] },
  ],
  notes:
    "Câștigă toți trei. Fanul stă mai puțin la coadă și descoperă un artist pe care l-ar fi ratat. Festivalul vinde și celor care ar fi plecat de la coadă și umple scena mică la timp. Sponsorul primește vizitatori când are nevoie de ei, oferă beneficiul doar celor care ajung, iar traficul adus devine ceva ce NIBIRU poate vinde, măsurat prin plăți.",
};

export const READY = {
  title: "NIBIRU are deja datele și aplicația",
  rows: [
    { label: "Plățile cashless", text: "arată cât de repede servește fiecare bar" },
    { label: "Aplicația NIBIRU", text: "are harta, programul și notificările" },
    { label: "Scanările de la porți", text: "spun câți oameni sunt în festival" },
    { label: "Camerele de la cozi", text: "sunt singurul lucru nou de instalat" },
  ],
  photoAlt: "Planetele de pe Promenada NIBIRU, la apus, cu oameni printre ele",
  notes:
    "Nu e o aplicație nouă. NIBIRU are deja plăți cashless, aplicația cu harta și notificările și scanările de la porți. Singurul lucru nou sunt camerele de deasupra cozilor de la baruri. Fanul primește totul în aplicația pe care o are deja, iar echipa folosește un panou web.",
};

export const CLOSE = {
  titleWithLink: "Încearcă pe telefon",
  // The break by hand: "e" stays with "lumea".
  title: "Festivalul vede unde e lumea\nși o mută",
  notesWithLink: "Codul deschide aplicația fanului pe telefon: aceeași seară, cu cozile și zonele pline. Vă mulțumim.",
  notes: "Festivalul vede unde e lumea și o trimite acolo unde e nevoie de ea. Vă mulțumim.",
};

export const APPENDIX = {
  title: "Pentru întrebări",
  notes: "Slide-urile de după sunt pentru întrebările juriului.",
};

export const SOURCES = {
  title: "De unde știm ce știm",
  headers: ["Ce știm", "De unde", "Cât de sigur"],
  rows: [
    ["Cât se așteaptă la fiecare bar", "plățile și camerele de deasupra cozilor", "sigur, pe zone"],
    ["Câți oameni sunt în festival", "scanările de la porți", "exact"],
    ["Cât de plină e fiecare zonă", "aplicația NIBIRU, cu locația pornită, și declarațiile echipelor", "estimare, pe zone"],
    ["Cine stă la coadă sau cui îi e foame", "nu se poate ști", "mesajul merge pe zonă, oamenii aleg singuri"],
  ],
  notes:
    "Plățile numără cumpărătorii, nu oamenii, așa că nu le folosim pentru aglomerare. Aglomerarea vine din aplicație, raportată la scanările de la porți, iar echipele confirmă cu o declarație.",
};

export const QUESTIONS = {
  title: "Întrebările pe care le așteptăm",
  rows: [
    ["„La scene nu există POS. De unde știți câți oameni sunt?”", "Din aplicația NIBIRU, raportată la scanările de la porți. Echipa scenei confirmă cu o declarație."],
    ["„Chiar se mută oamenii pentru puncte?”", "Puțini, cei care oricum se plimbă. Cei de la coadă se mută pentru că le spunem unde e mai scurtă."],
    ["„Nu deranjează mesajele?”", "Nimeni nu primește ceva cât e la un set, iar un om primește cel mult un mesaj la 30 de minute."],
    ["„Cine plătește?”", "Scenele și sponsorii care au nevoie de public, pentru vizite măsurate prin plăți."],
  ],
  notes: "",
};

export const BUILT = {
  title: "Cum e construit",
  steps: [
    { title: "Seara", text: "Oameni simulați care merg pe aleile hărții oficiale" },
    { title: "Semnalele", text: "Plăți, camere, porți, aplicație, declarații" },
    { title: "Estimarea", text: "Ce ar vedea echipa\nîntr-o seară reală" },
    { title: "Variantele", text: "Codul găsește ce merită trimis" },
    { title: "Claude", text: "Alege varianta și scrie mesajul" },
    { title: "Aplicațiile", text: "Panoul echipei și harta fanului" },
  ],
  notes:
    "Seara e simulată, pe harta oficială NIBIRU 2026, cu oamenii mergând pe alei. Panoul nu vede simularea, ci doar semnalele pe care le-ar avea și în realitate. Dacă Claude nu răspunde în 8 secunde, un șablon scrie mesajul, ca demo-ul să nu se oprească.",
};
