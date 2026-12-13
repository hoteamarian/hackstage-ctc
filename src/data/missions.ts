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

export interface Mission {
  id: string;
  sponsorId: string;
  /** The task, in the imperative, standing on its own in the history and the reward dialog (docs/COPY-MISIUNI.md). */
  title: string;
  placeId: string;
  validation: Validation;
  coins: number;
  window: string;
  voucher: string | null;
  /** Only a condition the title, the place and the labels do not say ("Ai nevoie de buletin."); empty when there is none. */
  description: string;
  adultOnly: boolean;
}

export const MISSIONS: Mission[] = [
  {
    id: "orbit-refill",
    sponsorId: "orbit",
    title: "Cumpără o Kosmo Cola Zero",
    placeId: "sponsor-1",
    validation: "qr",
    coins: 40,
    window: "toată ziua",
    voucher: "A doua Kosmo Cola gratuită",
    description: "",
    adultOnly: false,
  },
  {
    id: "orbit-dance",
    sponsorId: "orbit",
    title: "Intră în dance-off",
    placeId: "central-stage",
    validation: "staff",
    coins: 80,
    window: "22:00–23:00",
    voucher: null,
    description: "Are loc între seturi.",
    adultOnly: false,
  },
  {
    id: "nova-roata",
    sponsorId: "nova",
    title: "Învârte roata norocului",
    placeId: "sponsor-2",
    validation: "staff",
    coins: 50,
    window: "toată ziua",
    voucher: null,
    description: "",
    adultOnly: false,
  },
  {
    id: "nova-cont",
    sponsorId: "nova",
    title: "Deschide un cont RevoPay",
    placeId: "sponsor-2",
    validation: "staff",
    coins: 100,
    window: "toată ziua",
    voucher: "20 lei pe brățară",
    description: "Ai nevoie de buletin.",
    adultOnly: true,
  },
  {
    id: "nova-topup",
    sponsorId: "nova",
    title: "Încarcă cel puțin 50 lei pe brățară",
    placeId: "top-up",
    validation: "staff",
    coins: 30,
    window: "toată ziua",
    voucher: null,
    description: "Fără comision.",
    adultOnly: false,
  },
  {
    id: "lunar-incarcare",
    sponsorId: "lunar",
    title: "Încarcă-ți telefonul",
    placeId: "sponsor-3",
    validation: "gps",
    coins: 30,
    window: "toată ziua",
    voucher: "Powerbank pentru o oră",
    description: "",
    adultOnly: false,
  },
  {
    id: "lunar-roata",
    sponsorId: "lunar",
    title: "Fă o poză din roată",
    placeId: "roata",
    validation: "gps",
    coins: 50,
    window: "toată ziua",
    voucher: null,
    description: "",
    adultOnly: false,
  },
  {
    id: "comet-mostra",
    sponsorId: "comet",
    title: "Ia o mostră de chipsuri Chipo",
    placeId: "food-corner",
    validation: "qr",
    coins: 30,
    window: "12:00–02:00",
    voucher: "O pungă de chipsuri Chipo",
    description: "",
    adultOnly: false,
  },
  {
    id: "forno-felie",
    sponsorId: "forno",
    title: "Cumpără o felie de pizza",
    placeId: "food-corner",
    validation: "staff",
    coins: 50,
    window: "23:00–02:00",
    voucher: null,
    description: "Păstrează bonul.",
    adultOnly: false,
  },
  {
    id: "lemon-limonada",
    sponsorId: "lemon",
    title: "Comandă o limonadă Lemonella",
    placeId: "bar-3",
    validation: "qr",
    coins: 40,
    window: "toată ziua",
    voucher: "−50% la a doua limonadă",
    description: "",
    adultOnly: false,
  },
  {
    id: "kafe-cafea",
    sponsorId: "kafe",
    title: "Comandă o cafea Moonbucks",
    placeId: "bar-2",
    validation: "staff",
    coins: 40,
    window: "00:00–05:00",
    voucher: null,
    description: "",
    adultOnly: false,
  },
  {
    id: "polar-inghetata",
    sponsorId: "polar",
    title: "Ia o înghețată Frozzy",
    placeId: "parc-distractii",
    validation: "qr",
    coins: 40,
    window: "12:00–00:00",
    voucher: null,
    description: "",
    adultOnly: false,
  },
  {
    id: "solaris-proba",
    sponsorId: "solaris",
    title: "Probează o piesă Push&Bear",
    placeId: "promenada",
    validation: "staff",
    coins: 50,
    window: "14:00–23:00",
    voucher: "−15% la merch Push&Bear",
    description: "",
    adultOnly: false,
  },
  {
    id: "nibiru-muzeu",
    sponsorId: "nibiru",
    title: "Fă turul ghidat al muzeului",
    placeId: "muzeul-planetelor",
    validation: "gps",
    coins: 40,
    window: "21:00–01:00",
    voucher: null,
    description: "Pornește la fiecare oră fixă.",
    adultOnly: false,
  },
  {
    id: "nibiru-hype",
    sponsorId: "nibiru",
    title: "Coboară pe un tobogan",
    placeId: "hype-play",
    validation: "gps",
    coins: 30,
    window: "10:00–20:00",
    voucher: null,
    description: "",
    adultOnly: false,
  },
  {
    id: "nibiru-reciclare",
    sponsorId: "nibiru",
    title: "Adu 5 pahare goale la reciclare",
    placeId: "bar-4",
    validation: "staff",
    coins: 60,
    window: "toată ziua",
    voucher: null,
    description: "Punctul de colectare e lângă bar.",
    adultOnly: false,
  },
  {
    id: "nibiru-checkin",
    sponsorId: "nibiru",
    title: "Intră în festival",
    placeId: "intrare-nord",
    validation: "gps",
    coins: 30,
    window: "toată ziua",
    voucher: null,
    description: "",
    adultOnly: false,
  },
];

/** The window of a mission open all evening: no label on its card, since only a limited window is news. */
export const ALWAYS_WINDOW = "toată ziua";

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
