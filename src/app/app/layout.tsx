import type { ReactNode } from "react";
import { FanTabLinks } from "@/components/fan/tabs";

/** The fan's screens on a real phone: one page per tab, with the tab bar at the bottom. */
export default function FanLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex h-[calc(100dvh-var(--demo-band-h))] max-w-[480px] flex-col sm:border-x sm:border-separator">
      <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      <FanTabLinks />
    </div>
  );
}
