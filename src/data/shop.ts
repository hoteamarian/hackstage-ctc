export type ShopCategory = "Băuturi" | "Reduceri" | "Merch" | "Experiențe";

export const SHOP_CATEGORIES: ShopCategory[] = [
  "Băuturi",
  "Reduceri",
  "Merch",
  "Experiențe",
];

export interface ShopItem {
  id: string;
  name: string;
  category: ShopCategory;
  price: number;
  pickup: string;
  minLevel: number | null;
  description: string;
}

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: "apa",
    name: "Apă plată 0,5 l",
    category: "Băuturi",
    price: 60,
    pickup: "Barul Solar",
    minLevel: null,
    description: "O sticlă de apă, rece.",
  },
  {
    id: "limonada",
    name: "Limonadă de casă",
    category: "Băuturi",
    price: 150,
    pickup: "Barul Solar",
    minLevel: null,
    description: "Limonadă cu mentă, 0,4 l.",
  },
  {
    id: "food20",
    name: "−20% la Food Corner",
    category: "Reduceri",
    price: 100,
    pickup: "Food Corner",
    minLevel: null,
    description: "Reducere la o comandă, la orice stand din Food Corner.",
  },
  {
    id: "bratara",
    name: "Brățară Nibiru",
    category: "Merch",
    price: 250,
    pickup: "Standul Fan Pass, lângă intrare",
    minLevel: null,
    description: "Brățară textilă, ediția 2026.",
  },
  {
    id: "sapca",
    name: "Șapcă Solaris Waves",
    category: "Merch",
    price: 400,
    pickup: "Standul Fan Pass, lângă intrare",
    minLevel: null,
    description: "Șapcă brodată, mărime unică.",
  },
  {
    id: "fata",
    name: "Loc în față la Central Stage",
    category: "Experiențe",
    price: 500,
    pickup: "Intrarea laterală de la Central Stage",
    minLevel: 5,
    description: "Acces în zona din fața scenei, pentru un set.",
  },
  {
    id: "lounge",
    name: "O băutură în Legend Lounge",
    category: "Experiențe",
    price: 300,
    pickup: "Legend Lounge",
    minLevel: 10,
    description: "Orice băutură din meniul lounge-ului.",
  },
];

export function shopPrice(item: ShopItem, level: number): number {
  return level >= 10 ? Math.round(item.price * 0.85) : item.price;
}
