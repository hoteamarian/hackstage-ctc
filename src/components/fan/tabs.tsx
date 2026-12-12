"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Map as MapIcon, Wallet, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** The fan's tabs (docs/PLAN.md, "Forma finală"): Hartă, „ce fac acum”, and Wallet, „cum intru, cum plec”. */
const FAN_TABS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Hartă", href: "/app/harta", icon: MapIcon },
  { label: "Wallet", href: "/app/wallet", icon: Wallet },
];

/** On a phone: the tab bar at the bottom, as in the NIBIRU app. */
export function FanTabBar({ className }: { className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Aplicația NIBIRU" className={cn("shrink-0 border-t border-separator bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md", className)}>
      <div className="flex h-16">
        {FAN_TABS.map((t) => {
          const on = pathname.startsWith(t.href);
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={on ? "page" : undefined}
              className={cn(
                "flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors duration-150 ui-focus:ring-2 ui-focus:ring-ring",
                on ? "text-foreground" : "text-muted-foreground ui-hover:text-foreground",
              )}
            >
              <Icon className={cn("size-5", on && "stroke-[2.5]")} aria-hidden />
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** On a wider screen: the same tabs as links in the header. */
export function FanTabLinks({ className }: { className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Aplicația NIBIRU" className={cn("flex gap-1", className)}>
      {FAN_TABS.map((t) => {
        const on = pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className={cn(
              "flex min-h-10 items-center rounded-md px-3 text-[15px] font-medium text-foreground transition-colors duration-150 ui-hover:bg-muted ui-focus:ring-2 ui-focus:ring-ring",
              on && "bg-muted font-semibold",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
