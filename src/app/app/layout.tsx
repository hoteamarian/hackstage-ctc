import type { ReactNode } from "react";
import { FestivalFeed } from "@/components/fan/festival-feed";
import { GlobalPing } from "@/components/ping/GlobalPing";
import { AchievementToasts } from "@/components/profile/AchievementToasts";
import { RewardBurst } from "@/components/rewards/RewardBurst";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

/**
 * The fan's app, on a phone or in a browser: Sebi's header with the tabs (Hartă, Misiuni, Pass, Shop), at the bottom
 * on a phone. The night comes from the organizer's window in the same browser, or runs here. A friend's ping shows on
 * every page of the app, never on the organizer's.
 */
export default function FanLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <FestivalFeed />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <GlobalPing />
      <RewardBurst />
      <AchievementToasts />
    </>
  );
}
