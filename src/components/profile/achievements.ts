import {
  Compass,
  Medal,
  PartyPopper,
  Radio,
  ShoppingBag,
  Star,
  Store,
  Target,
  Ticket as TicketIcon,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { getCatalog } from "@/components/catalog/catalog-store";
import type {
  HuntProgress,
  MissionStatus,
  Order,
  Ticket,
} from "@/components/pass/pass-store";

export interface AchievementMetrics {
  missionsDone: number;
  liveDone: number;
  sponsorsVisited: number;
  huntFinished: number;
  eventsAttended: number;
  orders: number;
  level: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  metric: keyof AchievementMetrics;
  goal: number;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "prima-misiune",
    title: "Prima misiune",
    description: "Ai terminat o misiune",
    icon: Target,
    metric: "missionsDone",
    goal: 1,
  },
  {
    id: "cinci-misiuni",
    title: "5 misiuni",
    description: "Ai terminat 5 misiuni",
    icon: Medal,
    metric: "missionsDone",
    goal: 5,
  },
  {
    id: "zece-misiuni",
    title: "10 misiuni",
    description: "Ai terminat 10 misiuni",
    icon: Trophy,
    metric: "missionsDone",
    goal: 10,
  },
  {
    id: "quest-live",
    title: "Quest live",
    description: "Ai răspuns la un quest al echipei festivalului",
    icon: Radio,
    metric: "liveDone",
    goal: 1,
  },
  {
    id: "trei-sponsori",
    title: "3 sponsori",
    description: "Ai făcut misiuni la 3 sponsori diferiți",
    icon: Store,
    metric: "sponsorsVisited",
    goal: 3,
  },
  {
    id: "comoara",
    title: "Comoara găsită",
    description: "Ai terminat treasure hunt-ul",
    icon: Compass,
    metric: "huntFinished",
    goal: 1,
  },
  {
    id: "primul-bilet",
    title: "Primul eveniment",
    description: "Ai scanat primul bilet",
    icon: TicketIcon,
    metric: "eventsAttended",
    goal: 1,
  },
  {
    id: "trei-evenimente",
    title: "3 evenimente",
    description: "Ai fost la 3 evenimente NIBIRU",
    icon: PartyPopper,
    metric: "eventsAttended",
    goal: 3,
  },
  {
    id: "prima-comanda",
    title: "Prima comandă",
    description: "Ai ridicat ceva din Shop",
    icon: ShoppingBag,
    metric: "orders",
    goal: 1,
  },
  {
    id: "nivel-5",
    title: "Nivelul 5",
    description: "Ai ajuns la nivelul 5 în Pass",
    icon: Star,
    metric: "level",
    goal: 5,
  },
];

export function metricsFrom(state: {
  missions: Record<string, MissionStatus>;
  hunt: HuntProgress;
  tickets: Ticket[];
  orders: Order[];
  level: number;
}): AchievementMetrics {
  let missionsDone = 0;
  let liveDone = 0;
  for (const [id, status] of Object.entries(state.missions)) {
    if (status === "done") {
      missionsDone += 1;
      if (id.startsWith("live-")) {
        liveDone += 1;
      }
    }
  }

  const visitedSponsors = new Set<string>();
  for (const m of getCatalog().missions) {
    if (state.missions[m.id] === "done") {
      visitedSponsors.add(m.sponsorId);
    }
  }

  return {
    missionsDone,
    liveDone,
    sponsorsVisited: visitedSponsors.size,
    huntFinished: state.hunt.finished ? 1 : 0,
    eventsAttended: state.tickets.filter((t) => t.scannedAt !== null).length,
    orders: state.orders.length,
    level: state.level,
  };
}

export function progressOf(
  a: Achievement,
  m: AchievementMetrics,
): { value: number; done: boolean } {
  const value = Math.min(m[a.metric], a.goal);
  return { value, done: value >= a.goal };
}
