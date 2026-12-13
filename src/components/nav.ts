import {
  Award,
  Compass,
  Map,
  Receipt,
  ShoppingBag,
  Target,
  UserRound,
  type LucideIcon,
} from "lucide-react";

/** The fan's app, under /app (docs/PLAN.md, "Forma finală"); the organizer's pages are at the root. */
export const FAN_ROUTES = {
  home: "/app",
  map: "/app/harta",
  missions: "/app/misiuni",
  hunt: "/app/comoara",
  pass: "/app/pass",
  profile: "/app/profil",
  shop: "/app/shop",
  orders: "/app/shop/comenzi",
} as const;

/** The fan's map, opened on a friend (a ping's "Arată pe hartă"). */
export const friendOnMap = (friendId: string) => `${FAN_ROUTES.map}?friend=${encodeURIComponent(friendId)}`;

/** A friend's profile page. */
export const friendProfile = (id: string) => `${FAN_ROUTES.profile}/${encodeURIComponent(id)}`;

export type Dest = { href: string; label: string; icon: LucideIcon; match: (p: string) => boolean };

const starts = (prefix: string) => (p: string) => p === prefix || p.startsWith(`${prefix}/`);

/** Main destinations: header on desktop, bottom tab bar on phones (max 5). */
export const MAIN_NAV: Dest[] = [
  { href: FAN_ROUTES.map, label: "Hartă", icon: Map, match: starts(FAN_ROUTES.map) },
  { href: FAN_ROUTES.missions, label: "Misiuni", icon: Target, match: (p) => starts(FAN_ROUTES.missions)(p) || starts(FAN_ROUTES.hunt)(p) },
  { href: FAN_ROUTES.pass, label: "Pass", icon: Award, match: starts(FAN_ROUTES.pass) },
  { href: FAN_ROUTES.shop, label: "Shop", icon: ShoppingBag, match: (p) => starts(FAN_ROUTES.shop)(p) && !starts(FAN_ROUTES.orders)(p) },
];

/** Secondary destinations: account menu. */
export const MORE_NAV: Dest[] = [
  { href: FAN_ROUTES.profile, label: "Profil", icon: UserRound, match: starts(FAN_ROUTES.profile) },
  { href: FAN_ROUTES.hunt, label: "Treasure hunt", icon: Compass, match: starts(FAN_ROUTES.hunt) },
  { href: FAN_ROUTES.orders, label: "Comenzile mele", icon: Receipt, match: starts(FAN_ROUTES.orders) },
];
