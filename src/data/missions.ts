export type Validation = "qr" | "staff" | "gps" | "quiz";

export interface Sponsor {
  id: string;
  name: string;
  short: string;
  colorClass: string;
}

export const SPONSORS: Sponsor[] = [
  { id: "orbit", name: "Orbit Cola", short: "OC", colorClass: "bg-danger" },
  { id: "nova", name: "Nova Bank", short: "NB", colorClass: "bg-brand-blue" },
  { id: "lunar", name: "Lunar Mobile", short: "LM", colorClass: "bg-brand-purple" },
  { id: "nibiru", name: "NIBIRU", short: "N", colorClass: "bg-primary" },
];

export interface Mission {
  id: string;
  sponsorId: string;
  title: string;
  placeId: string;
  validation: Validation;
  coins: number;
  window: string;
  description: string;
  adultOnly: boolean;
}

export const MISSIONS: Mission[] = [
  {
    id: "orbit-refill",
    sponsorId: "orbit",
    title: "Refill cu pahar reutilizabil",
    placeId: "sponsor-1",
    validation: "qr",
    coins: 20,
    window: "toată ziua",
    description: "Adu paharul reutilizabil la refill și scanează QR-ul de pe tejghea.",
    adultOnly: false,
  },
  {
    id: "nova-quiz",
    sponsorId: "nova",
    title: "Quiz la standul Nova Bank",
    placeId: "sponsor-2",
    validation: "quiz",
    coins: 25,
    window: "toată ziua",
    description: "Trei întrebări rapide. Ai nevoie de 2 răspunsuri corecte.",
    adultOnly: false,
  },
  {
    id: "lunar-test",
    sponsorId: "lunar",
    title: "Testează telefonul de festival",
    placeId: "sponsor-3",
    validation: "staff",
    coins: 25,
    window: "12:00–22:00",
    description: "Fă o poză cu telefonul de test de la stand. Staff-ul îți dă codul.",
    adultOnly: false,
  },
  {
    id: "lunar-roata",
    sponsorId: "lunar",
    title: "Poză de sus",
    placeId: "roata",
    validation: "gps",
    coins: 30,
    window: "toată ziua",
    description: "Urcă în roata panoramică. Check-in-ul se face când ajungi la roată.",
    adultOnly: false,
  },
  {
    id: "orbit-dance",
    sponsorId: "orbit",
    title: "Dance-off la Central Stage",
    placeId: "central-stage",
    validation: "staff",
    coins: 40,
    window: "18:00–23:00",
    description: "Intră în dance-off-ul din fața scenei. Juriul îți dă codul.",
    adultOnly: false,
  },
  {
    id: "nibiru-planete",
    sponsorId: "nibiru",
    title: "Noaptea la planete",
    placeId: "muzeul-planetelor",
    validation: "gps",
    coins: 15,
    window: "după 22:00",
    description: "Vino la Muzeul Planetelor seara, când planetele sunt luminate.",
    adultOnly: false,
  },
  {
    id: "nibiru-hype",
    sponsorId: "nibiru",
    title: "Toboganele de la Hype Play",
    placeId: "hype-play",
    validation: "gps",
    coins: 20,
    window: "10:00–20:00",
    description: "Coboară pe un tobogan la Hype Play. Check-in când ajungi acolo.",
    adultOnly: false,
  },
  {
    id: "nibiru-toast",
    sponsorId: "nibiru",
    title: "Toast la Berărie",
    placeId: "beraria",
    validation: "qr",
    coins: 20,
    window: "18+",
    description: "Doar 18+. Ciocnește un pahar la Berărie și scanează QR-ul de la bar.",
    adultOnly: true,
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
    q: "Ce îți aduce XP în Fan Pass?",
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
  qr: "Scanezi QR",
  staff: "Cod de la staff",
  gps: "Check-in GPS",
  quiz: "Quiz",
};

export function sponsorOf(id: string): Sponsor {
  return SPONSORS.find((s) => s.id === id) ?? SPONSORS[SPONSORS.length - 1];
}
