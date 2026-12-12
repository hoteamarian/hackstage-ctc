import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { FestivalFeed } from "@/components/fan/festival-feed";
import { FanTabBar, FanTabLinks } from "@/components/fan/tabs";

/**
 * The fan's app, on a phone or in a browser: the tabs at the bottom on a phone, in a header on a wider screen; the
 * map takes the rest. The night comes from the organizer's window in the same browser, or runs here.
 */
export default function FanLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[calc(100dvh-var(--demo-band-h))] flex-col bg-background">
      <FestivalFeed />
      <header className="hidden h-14 shrink-0 items-center gap-6 border-b border-separator px-4 md:flex lg:px-6">
        <Logo href="/app/harta" />
        <FanTabLinks />
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      <FanTabBar className="md:hidden" />
    </div>
  );
}
