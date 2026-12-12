"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Map as MapIcon, Wallet, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** The fan's tabs (docs/PLAN.md, "Forma finală"): Hartă, „ce fac acum”, and Wallet, „cum intru, cum plec”. */
export type FanTab = "harta" | "wallet";

export const FAN_TABS: { id: FanTab; label: string; href: string; icon: LucideIcon }[] = [
  { id: "harta", label: "Hartă", href: "/app/harta", icon: MapIcon },
  { id: "wallet", label: "Wallet", href: "/app/wallet", icon: Wallet },
];

const itemClass = (on: boolean) =>
  cn(
    "flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors duration-150 ui-focus:ring-2 ui-focus:ring-ring",
    on ? "text-foreground" : "text-muted-foreground ui-hover:text-foreground",
  );

function Bar({ children }: { children: React.ReactNode }) {
  return <nav className="shrink-0 border-t border-separator bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">{children}</nav>;
}

/** On /app: one link per tab, each its own page. */
export function FanTabLinks() {
  const pathname = usePathname();
  return (
    <Bar>
      <div aria-label="Aplicația NIBIRU" className="flex h-16">
        {FAN_TABS.map((t) => {
          const on = pathname.startsWith(t.href);
          const Icon = t.icon;
          return (
            <Link key={t.id} href={t.href} aria-current={on ? "page" : undefined} className={itemClass(on)}>
              <Icon className={cn("size-5", on && "stroke-[2.5]")} aria-hidden />
              {t.label}
            </Link>
          );
        })}
      </div>
    </Bar>
  );
}

/** Inside the phone on the organizer page: the same bar, switching tabs in place (the page around it does not move). */
export function FanTabButtons({ active, onSelect }: { active: FanTab; onSelect: (tab: FanTab) => void }) {
  return (
    <Bar>
      <div role="tablist" aria-label="Aplicația NIBIRU" className="flex h-16">
        {FAN_TABS.map((t) => {
          const on = t.id === active;
          const Icon = t.icon;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => onSelect(t.id)} className={itemClass(on)}>
              <Icon className={cn("size-5", on && "stroke-[2.5]")} aria-hidden />
              {t.label}
            </button>
          );
        })}
      </div>
    </Bar>
  );
}
