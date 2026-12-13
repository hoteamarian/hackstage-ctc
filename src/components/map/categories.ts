import type { PinCategory } from "@/data/map";

export const CATEGORY_ORDER: PinCategory[] = [
  "stage",
  "bar",
  "food",
  "sponsor",
  "experience",
  "entrance",
  "facility",
];

export const CATEGORY_LABEL: Record<PinCategory, string> = {
  stage: "Scene",
  bar: "Baruri",
  food: "Mâncare",
  sponsor: "Sponsori",
  experience: "Experiențe",
  entrance: "Intrări",
  facility: "Facilități",
};

export const CATEGORY_CLASS: Record<PinCategory, string> = {
  stage: "bg-brand-purple text-black",
  bar: "bg-brand-blue text-black",
  food: "bg-brand-gold text-black",
  sponsor: "bg-primary text-primary-foreground",
  experience: "bg-success text-black",
  entrance: "bg-foreground text-background",
  facility: "bg-card text-foreground border border-input",
};
