export type RewardSource =
  | "ticket"
  | "mission"
  | "hunt"
  | "puzzle"
  | "milestone"
  | "squad"
  | "pass"
  | "shop";

export interface LedgerEntry {
  id: string;
  amount: number;
  source: RewardSource;
  refId: string | null;
  at: number;
}

export interface Order {
  id: string;
  itemId: string;
  cost: number;
  redeemCode: string;
  status: "pending" | "redeemed";
  at: number;
}

export type InviteStatus = "pending" | "going" | "maybe" | "no";

export interface Meetup {
  id: string;
  title: string;
  lat: number;
  lng: number;
  poiId: string | null;
  meetAt: number;
  invites: Record<string, InviteStatus>;
  createdAt: number;
}

export interface FanState {
  version: 1;
  xpLedger: LedgerEntry[];
  coinLedger: LedgerEntry[];
  completedMissions: Record<string, number>;
  huntProgress: Record<string, { step: number; finishedAt: number | null }>;
  guesses: Record<string, { guess: string; correct: boolean; xp: number; at: number }>;
  claimedRewards: string[];
  orders: Order[];
  meetups: Meetup[];
  squadId: string | null;
  checkedIn: boolean;
  demoClockOffsetMs: number;
}

export interface LevelInfo {
  level: number;
  fanTier: string;
  xp: number;
  xpForNext: number | null;
  progress: number;
}

export interface GrantResult {
  xp: number;
  coins: number;
  levelUp: boolean;
  milestone: boolean;
}

export interface EventProfile {
  id: string;
  name: string;
}

export interface EventData {
  id: string;
  name: string;
  center: [number, number];
  zoom: number;
  pitch: number;
  bearing: number;
  me: EventProfile;
}

export interface Settings {
  milestoneEvery: number;
  milestoneBonus: number;
  squadWindowMin: number;
  ticketXp: number;
}

export interface SeasonLevel {
  level: number;
  xpRequired: number;
  fanTier: string;
  perks: string;
}

export type PassRewardType = "coins" | "perk" | "shop_item";

export interface PassReward {
  id: string;
  level: number;
  type: PassRewardType;
  value: number | string;
  label: string;
}

export interface Season {
  id: string;
  name: string;
  levels: SeasonLevel[];
  rewards: PassReward[];
}
