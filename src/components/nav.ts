import { Award, Compass, ListOrdered, Map, Puzzle, Receipt, ShoppingBag, Target, Users, type LucideIcon } from "lucide-react";

export type Dest = { href: string; label: string; icon: LucideIcon; match: (p: string) => boolean };

const starts = (prefix: string) => (p: string) => p === prefix || p.startsWith(`${prefix}/`);

/** Main destinations: header on desktop, bottom tab bar on phones (max 5). Routes from PLAN.md. */
export const MAIN_NAV: Dest[] = [
  { href: "/map", label: "Hartă", icon: Map, match: starts("/map") },
  { href: "/missions", label: "Misiuni", icon: Target, match: (p) => starts("/missions")(p) || p.startsWith("/m/") },
  { href: "/guess", label: "Ghicește", icon: Puzzle, match: starts("/guess") },
  { href: "/season", label: "Sezon", icon: Award, match: starts("/season") },
  { href: "/shop", label: "Shop", icon: ShoppingBag, match: (p) => starts("/shop")(p) && !p.startsWith("/shop/orders") },
];

/** Secondary destinations: account menu. */
export const MORE_NAV: Dest[] = [
  { href: "/hunts", label: "Treasure hunt", icon: Compass, match: starts("/hunts") },
  { href: "/squads", label: "Squad-uri", icon: Users, match: starts("/squads") },
  { href: "/leaderboard", label: "Clasament", icon: ListOrdered, match: starts("/leaderboard") },
  { href: "/shop/orders", label: "Comenzile mele", icon: Receipt, match: starts("/shop/orders") },
];
