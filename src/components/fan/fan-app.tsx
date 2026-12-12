"use client";

import { useState } from "react";
import { Map as MapIcon, Wallet, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { count } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useFestival } from "@/store/festival";

/**
 * The fan's screens, as a tab of the NIBIRU app (docs/PLAN.md): Hartă and Wallet. The tab lives in state,
 * not in the route, so the same component runs full screen on /app and inside the phone on the organizer page.
 */
type Tab = "harta" | "wallet";

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "harta", label: "Hartă", icon: MapIcon },
  { id: "wallet", label: "Wallet", icon: Wallet },
];

export function FanApp({ className }: { className?: string }) {
  const [tab, setTab] = useState<Tab>("harta");
  return (
    <div className={cn("flex h-full flex-col bg-background", className)}>
      <div role="tabpanel" aria-label={TABS.find((t) => t.id === tab)?.label} className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-6">
        {tab === "harta" ? <MapTab /> : <WalletTab />}
      </div>
      <nav className="shrink-0 border-t border-separator bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
        <div role="tablist" aria-label="Aplicația NIBIRU" className="flex h-16">
          {TABS.map((t) => {
            const on = t.id === tab;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setTab(t.id)}
                className={cn("flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors duration-150 ui-focus:ring-2 ui-focus:ring-ring", on ? "text-foreground" : "text-muted-foreground ui-hover:text-foreground")}
              >
                <Icon className={cn("size-5", on && "stroke-[2.5]")} aria-hidden />
                {t.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function MapTab() {
  return (
    <>
      <h1 className="text-h2">Hartă</h1>
      <p className="mt-2 text-muted-foreground">Niciun quest activ</p>
    </>
  );
}

function WalletTab() {
  const points = useFestival((s) => s.points.total);
  return (
    <>
      <h1 className="text-h2">Wallet</h1>
      <Card className="mt-4 p-4">
        <p className="font-semibold">Fan Pass</p>
        <p className="mt-1 text-2xl font-bold tabular-nums">{count(points, "punct", "puncte")}</p>
      </Card>
    </>
  );
}
