export type ShopCategory = "Băuturi" | "Mâncare" | "Reduceri" | "Merch" | "Experiențe";

export const SHOP_CATEGORIES: ShopCategory[] = [
  "Băuturi",
  "Mâncare",
  "Reduceri",
  "Merch",
  "Experiențe",
];

export type ShopIcon =
  | "water"
  | "soda"
  | "coffee"
  | "lemonade"
  | "chips"
  | "icecream"
  | "pizza"
  | "discount"
  | "powerbank"
  | "wristband"
  | "cap"
  | "tshirt"
  | "stage"
  | "lounge";

export interface ShopItem {
  id: string;
  name: string;
  category: ShopCategory;
  price: number;
  pickup: string;
  minLevel: number | null;
  description: string;
  icon: ShopIcon;
}

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: "apa",
    name: "Apă plată",
    category: "Băuturi",
    price: 100,
    pickup: "Bar Intrare",
    minLevel: null,
    description: "Sticlă de 0,5 l",
    icon: "water",
  },
  {
    id: "orbit",
    name: "Kosmo Cola",
    category: "Băuturi",
    price: 120,
    pickup: "Stand Kosmo Cola",
    minLevel: null,
    description: "Doză de 0,33 l",
    icon: "soda",
  },
  {
    id: "cafea",
    name: "Cafea Moonbucks",
    category: "Băuturi",
    price: 150,
    pickup: "Bar Central",
    minLevel: null,
    description: "Espresso sau americano",
    icon: "coffee",
  },
  {
    id: "limonada",
    name: "Limonadă Lemonella",
    category: "Băuturi",
    price: 220,
    pickup: "Bar Promenadă",
    minLevel: null,
    description: "Pahar de 0,4 l",
    icon: "lemonade",
  },
  {
    id: "chips",
    name: "Chipsuri Chipo",
    category: "Mâncare",
    price: 100,
    pickup: "Food Corner",
    minLevel: null,
    description: "Pungă de 90 g",
    icon: "chips",
  },
  {
    id: "inghetata",
    name: "Înghețată Frozzy",
    category: "Mâncare",
    price: 180,
    pickup: "Parcul de distracții",
    minLevel: null,
    description: "Două cupe la alegere",
    icon: "icecream",
  },
  {
    id: "pizza",
    name: "Felie Pizza Shack",
    category: "Mâncare",
    price: 250,
    pickup: "Food Corner",
    minLevel: null,
    description: "Margherita sau salami",
    icon: "pizza",
  },
  {
    id: "food20",
    name: "−20% în Food Corner",
    category: "Reduceri",
    price: 150,
    pickup: "Food Corner",
    minLevel: null,
    description: "O comandă la orice stand",
    icon: "discount",
  },
  {
    id: "powerbank",
    name: "Powerbank Mango Mobile",
    category: "Reduceri",
    price: 300,
    pickup: "Stand Mango Mobile",
    minLevel: null,
    description: "Îl returnezi la stand până la 05:00",
    icon: "powerbank",
  },
  {
    id: "bratara",
    name: "Brățară NIBIRU 2026",
    category: "Merch",
    price: 350,
    pickup: "Help desk",
    minLevel: null,
    description: "Mărime reglabilă",
    icon: "wristband",
  },
  {
    id: "sapca",
    name: "Șapcă Push&Bear",
    category: "Merch",
    price: 800,
    pickup: "Promenada și Fashion Street",
    minLevel: null,
    description: "Mărime unică",
    icon: "cap",
  },
  {
    id: "tricou",
    name: "Tricou NIBIRU 2026",
    category: "Merch",
    price: 1200,
    pickup: "Help desk",
    minLevel: null,
    description: "Mărimi S–XXL",
    icon: "tshirt",
  },
  {
    id: "fata",
    name: "Loc în față la Central Stage",
    category: "Experiențe",
    price: 1000,
    pickup: "NIBIRU Central Stage, intrarea laterală",
    minLevel: 5,
    description: "Pentru un set la alegere",
    icon: "stage",
  },
  {
    id: "lounge",
    name: "O oră în Legend Lounge",
    category: "Experiențe",
    price: 1500,
    pickup: "Help desk",
    minLevel: 10,
    description: "Cu o băutură fără alcool inclusă",
    icon: "lounge",
  },
];

export function shopPrice(item: ShopItem, level: number): number {
  return level >= 10 ? Math.round(item.price * 0.85) : item.price;
}
