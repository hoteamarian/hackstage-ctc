"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { FanMap } from "./fan-map";
import { FAN_TABS, FanTabButtons, type FanTab } from "./tabs";
import { FanWallet } from "./wallet";

/**
 * The fan's screens inside the phone on the organizer page. On /app each tab is its own page; here the tab lives
 * in state, so switching it does not move the organizer's page. The screens are the same components.
 */
export function FanApp({ className }: { className?: string }) {
  const [tab, setTab] = useState<FanTab>("harta");
  return (
    <div className={cn("flex h-full flex-col bg-background", className)}>
      <div role="tabpanel" aria-label={FAN_TABS.find((t) => t.id === tab)?.label} className={cn("min-h-0 flex-1", tab === "harta" ? "overflow-hidden" : "no-scrollbar overflow-y-auto")}>
        {tab === "harta" ? <FanMap /> : <FanWallet />}
      </div>
      <FanTabButtons active={tab} onSelect={setTab} />
    </div>
  );
}
