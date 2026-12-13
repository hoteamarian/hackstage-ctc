export type Validation = "qr" | "staff" | "gps" | "quiz";

export interface Sponsor {
  id: string;
  name: string;
  short: string;
  colorClass: string;
  fgClass: string;
  tagline: string;
  standPlaceId: string | null;
}

export const SPONSORS: Sponsor[] = [
  {
    id: "orbit",
    name: "Kosmo Cola",
    short: "KC",
    colorClass: "bg-danger",
    fgClass: "text-white",
    tagline: "Răcoritoarele de la stand și de la baruri",
    standPlaceId: "sponsor-1",
  },
  {
    id: "nova",
    name: "RevoPay",
    short: "RP",
    colorClass: "bg-brand-blue",
    fgClass: "text-black",
    tagline: "Plățile cu brățara",
    standPlaceId: "sponsor-2",
  },
  {
    id: "lunar",
    name: "Mango Mobile",
    short: "MM",
    colorClass: "bg-brand-purple",
    fgClass: "text-black",
    tagline: "Rețeaua și încărcarea telefonului",
    standPlaceId: "sponsor-3",
  },
  {
    id: "comet",
    name: "Chipo",
    short: "CH",
    colorClass: "bg-brand-gold",
    fgClass: "text-black",
    tagline: "Chipsurile din Food Corner",
    standPlaceId: "food-corner",
  },
  {
    id: "solaris",
    name: "Push&Bear",
    short: "PB",
    colorClass: "bg-success",
    fgClass: "text-black",
    tagline: "Hainele de vară de pe Fashion Street",
    standPlaceId: "promenada",
  },
  {
    id: "lemon",
    name: "Lemonella",
    short: "LE",
    colorClass: "bg-brand-gold",
    fgClass: "text-black",
    tagline: "Limonada de la Bar Promenadă",
    standPlaceId: "bar-3",
  },
  {
    id: "kafe",
    name: "Moonbucks",
    short: "MB",
    colorClass: "bg-foreground",
    fgClass: "text-background",
    tagline: "Cafeaua de după miezul nopții",
    standPlaceId: "bar-2",
  },
  {
    id: "polar",
    name: "Frozzy",
    short: "FZ",
    colorClass: "bg-brand-blue",
    fgClass: "text-black",
    tagline: "Înghețata din Parcul de distracții",
    standPlaceId: "parc-distractii",
  },
  {
    id: "forno",
    name: "Pizza Shack",
    short: "PS",
    colorClass: "bg-danger",
    fgClass: "text-white",
    tagline: "Pizza din Food Corner",
    standPlaceId: "food-corner",
  },
  {
    id: "nibiru",
    name: "NIBIRU",
    short: "N",
    colorClass: "bg-primary",
    fgClass: "text-primary-foreground",
    tagline: "Organizatorul",
    standPlaceId: null,
  },
];

/** Minute de festival (minutul 0 = miezul nopții de la începutul zilei; 00:30 din noaptea următoare = 1470). */
export interface MissionSchedule {
  from: number;
  to: number;
}

export interface Mission {
  id: string;
  sponsorId: string;
  title: string;
  placeId: string;
  validation: Validation;
  coins: number;
  /** null = toată seara. */
  schedule: MissionSchedule | null;
  /** Pusă pe pauză de organizator: nu apare la fani. */
  paused: boolean;
  voucher: string | null;
  description: string;
  adultOnly: boolean;
}

export const MISSIONS: Mission[] = [
  {
    id: "orbit-refill",
    sponsorId: "orbit",
    title: "Gustă noua Kosmo Cola Zero",
    placeId: "sponsor-1",
    validation: "qr",
    coins: 40,
    schedule: null,
    paused: false,
    voucher: "A doua doză Kosmo Cola gratuită",
    description:
      "Iei o doză de Kosmo Cola Zero de la standul Kosmo Cola. După ce plătești, scanezi QR-ul de pe tejghea.",
    adultOnly: false,
  },
  {
    id: "orbit-dance",
    sponsorId: "orbit",
    title: "Dance-off Kosmo Cola",
    placeId: "central-stage",
    validation: "staff",
    coins: 80,
    schedule: { from: 1320, to: 1380 },
    paused: false,
    voucher: null,
    description:
      "Intri în dance-off-ul din fața scenei, între seturi. Prezentatorul dă codul fiecărui participant.",
    adultOnly: false,
  },
  {
    id: "nova-roata",
    sponsorId: "nova",
    title: "Roata norocului RevoPay",
    placeId: "sponsor-2",
    validation: "staff",
    coins: 50,
    schedule: null,
    paused: false,
    voucher: null,
    description:
      "Învârți roata la standul RevoPay. Orice ai câștiga, staff-ul îți dă codul.",
    adultOnly: false,
  },
  {
    id: "nova-cont",
    sponsorId: "nova",
    title: "Cont RevoPay deschis la stand",
    placeId: "sponsor-2",
    validation: "staff",
    coins: 100,
    schedule: null,
    paused: false,
    voucher: "20 lei pe brățară",
    description:
      "Doar 18+, cu buletinul. Contul se deschide la stand, în aplicația RevoPay, în 5 minute.",
    adultOnly: true,
  },
  {
    id: "nova-topup",
    sponsorId: "nova",
    title: "Top-up fără comision",
    placeId: "top-up",
    validation: "staff",
    coins: 30,
    schedule: null,
    paused: false,
    voucher: null,
    description:
      "Încarci brățara cu cel puțin 50 lei la Top-up. Casierul îți dă codul.",
    adultOnly: false,
  },
  {
    id: "lunar-incarcare",
    sponsorId: "lunar",
    title: "Telefonul la încărcat",
    placeId: "sponsor-3",
    validation: "gps",
    coins: 30,
    schedule: null,
    paused: false,
    voucher: "Powerbank împrumutat o oră",
    description:
      "Lași telefonul la încărcat sau iei un powerbank. Check-in când ajungi la stand.",
    adultOnly: false,
  },
  {
    id: "lunar-roata",
    sponsorId: "lunar",
    title: "Poză din roata panoramică",
    placeId: "roata",
    validation: "gps",
    coins: 50,
    schedule: null,
    paused: false,
    voucher: null,
    description:
      "Urci în roată și faci o poză de sus. Check-in când ajungi la roată.",
    adultOnly: false,
  },
  {
    id: "comet-mostra",
    sponsorId: "comet",
    title: "Mostră de chipsuri Chipo",
    placeId: "food-corner",
    validation: "qr",
    coins: 30,
    schedule: { from: 720, to: 1560 },
    paused: false,
    voucher: "O pungă de chipsuri Chipo",
    description:
      "Iei o mostră de la standul Chipo din Food Corner și scanezi QR-ul de pe tavă.",
    adultOnly: false,
  },
  {
    id: "forno-felie",
    sponsorId: "forno",
    title: "Felie de pizza după concert",
    placeId: "food-corner",
    validation: "staff",
    coins: 50,
    schedule: { from: 1380, to: 1560 },
    paused: false,
    voucher: null,
    description:
      "Cumperi o felie de la Pizza Shack, în Food Corner. Arăți bonul și primești codul.",
    adultOnly: false,
  },
  {
    id: "lemon-limonada",
    sponsorId: "lemon",
    title: "Limonadă de la Lemonella",
    placeId: "bar-3",
    validation: "qr",
    coins: 40,
    schedule: null,
    paused: false,
    voucher: "−50% la a doua limonadă",
    description:
      "Comanzi o limonadă la Bar Promenadă și scanezi QR-ul de pe pahar.",
    adultOnly: false,
  },
  {
    id: "kafe-cafea",
    sponsorId: "kafe",
    title: "Cafea după miezul nopții",
    placeId: "bar-2",
    validation: "staff",
    coins: 40,
    schedule: { from: 1440, to: 1740 },
    paused: false,
    voucher: null,
    description:
      "După 00:00, cafeaua de la Bar Central e de la Moonbucks. Barmanul îți dă codul.",
    adultOnly: false,
  },
  {
    id: "polar-inghetata",
    sponsorId: "polar",
    title: "Înghețată în parc",
    placeId: "parc-distractii",
    validation: "qr",
    coins: 40,
    schedule: { from: 720, to: 1440 },
    paused: false,
    voucher: null,
    description:
      "Iei o cupă de la căsuța Frozzy din parc și scanezi QR-ul de pe tejghea.",
    adultOnly: false,
  },
  {
    id: "solaris-proba",
    sponsorId: "solaris",
    title: "Probează o piesă Push&Bear",
    placeId: "promenada",
    validation: "staff",
    coins: 50,
    schedule: { from: 840, to: 1380 },
    paused: false,
    voucher: "−15% la merch Push&Bear",
    description:
      "Probezi orice piesă din colecția de vară. Staff-ul de la cabină îți dă codul.",
    adultOnly: false,
  },
  {
    id: "nibiru-muzeu",
    sponsorId: "nibiru",
    title: "Tur ghidat la Muzeul Planetelor",
    placeId: "muzeul-planetelor",
    validation: "gps",
    coins: 40,
    schedule: { from: 1260, to: 1500 },
    paused: false,
    voucher: null,
    description:
      "Turul pornește la fiecare oră fixă. Check-in la intrarea în muzeu.",
    adultOnly: false,
  },
  {
    id: "nibiru-hype",
    sponsorId: "nibiru",
    title: "Tobogane la Hype Play",
    placeId: "hype-play",
    validation: "gps",
    coins: 30,
    schedule: { from: 1080, to: 1560 },
    paused: false,
    voucher: null,
    description:
      "Cobori pe un tobogan la Hype Play. Check-in când ajungi.",
    adultOnly: false,
  },
  {
    id: "nibiru-reciclare",
    sponsorId: "nibiru",
    title: "5 pahare la reciclare",
    placeId: "bar-4",
    validation: "staff",
    coins: 60,
    schedule: null,
    paused: false,
    voucher: null,
    description:
      "Aduci 5 pahare goale la punctul de colectare de lângă Bar Intrare. Voluntarii îți dau codul.",
    adultOnly: false,
  },
  {
    id: "nibiru-checkin",
    sponsorId: "nibiru",
    title: "Prima intrare în festival",
    placeId: "intrare-nord",
    validation: "gps",
    coins: 30,
    schedule: null,
    paused: false,
    voucher: null,
    description:
      "Check-in la intrarea nord, prima dată când ajungi în seara asta.",
    adultOnly: false,
  },
];

export const STAFF_CODE = "4821";
export const GPS_RADIUS_M = 25;

export const QUIZ: { q: string; options: string[]; correct: number }[] = [
  {
    q: "Ce primești din misiuni?",
    options: ["XP", "Beach, Coins!", "Bilete gratuite"],
    correct: 1,
  },
  {
    q: "Ce îți aduce XP în Pass?",
    options: ["Biletele scanate la festivaluri", "Misiunile", "Cumpărăturile din shop"],
    correct: 0,
  },
  {
    q: "Unde ridici o comandă din shop?",
    options: ["La locul scris pe comandă", "La intrare", "Prin curier"],
    correct: 0,
  },
];

export const VALIDATION_LABEL: Record<Validation, string> = {
  qr: "Scanare QR",
  staff: "Cod de la staff",
  gps: "Check-in GPS",
  quiz: "Quiz",
};

export function sponsorOf(id: string): Sponsor {
  return SPONSORS.find((s) => s.id === id) ?? SPONSORS[SPONSORS.length - 1];
}

export function missionsOf(sponsorId: string): Mission[] {
  return MISSIONS.filter((m) => m.sponsorId === sponsorId);
}
