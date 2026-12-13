import { Award, Compass, Map, Receipt, ShoppingBag, UserRound, type LucideIcon } from "lucide-react";

const MAP = "/app/harta";

/**
 * What the fan's map shows besides the places, in its address (`?mod=`): Prieteni, Misiuni or the treasure hunt. One
 * map with switches on it, so the map stays put when the fan switches.
 */
export const MAP_MODES = { friends: "prieteni", missions: "misiuni", hunt: "comoara" } as const;
export type MapModeParam = (typeof MAP_MODES)[keyof typeof MAP_MODES];

/** The fan's app, under /app (docs/PLAN.md, "Forma finală"); the organizer's pages are at the root. */
export const FAN_ROUTES = {
  home: "/app",
  map: MAP,
  friends: `${MAP}?mod=${MAP_MODES.friends}`,
  missions: `${MAP}?mod=${MAP_MODES.missions}`,
  hunt: `${MAP}?mod=${MAP_MODES.hunt}`,
  pass: "/app/pass",
  profile: "/app/profil",
  shop: "/app/shop",
  orders: "/app/shop/comenzi",
} as const;

/** The fan's map, opened on a friend (a ping's "Arată pe hartă"). */
export const friendOnMap = (friendId: string) => `${MAP}?friend=${encodeURIComponent(friendId)}`;

/** A friend's profile page. */
export const friendProfile = (id: string) => `${FAN_ROUTES.profile}/${encodeURIComponent(id)}`;

export type Dest = { href: string; label: string; icon: LucideIcon; match: (p: string) => boolean };

const starts = (prefix: string) => (p: string) => p === prefix || p.startsWith(`${prefix}/`);

/** Main destinations: header on desktop, bottom tab bar on phones (max 5). Misiuni is a switch on the map. */
export const MAIN_NAV: Dest[] = [
  { href: FAN_ROUTES.map, label: "Hartă", icon: Map, match: starts(MAP) },
  { href: FAN_ROUTES.pass, label: "Pass", icon: Award, match: starts(FAN_ROUTES.pass) },
  { href: FAN_ROUTES.shop, label: "Shop", icon: ShoppingBag, match: (p) => starts(FAN_ROUTES.shop)(p) && !starts(FAN_ROUTES.orders)(p) },
];

/** Secondary destinations: the footer's „Mai mult”. The hunt opens on the map, so it has no page of its own to match. */
export const MORE_NAV: Dest[] = [
  { href: FAN_ROUTES.profile, label: "Profil", icon: UserRound, match: starts(FAN_ROUTES.profile) },
  { href: FAN_ROUTES.hunt, label: "Treasure hunt", icon: Compass, match: () => false },
  { href: FAN_ROUTES.orders, label: "Comenzile mele", icon: Receipt, match: starts(FAN_ROUTES.orders) },
];

/** The account menu's links: no hunt, since the map's own switch opens it. */
export const ACCOUNT_NAV: Dest[] = MORE_NAV.filter((d) => d.href !== FAN_ROUTES.hunt);
