"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The demo's two sides, in the demo band (docs/PLAN.md, "Forma finală"): the organizer's dashboard and the fan's app.
 * Switching in the same window goes on with the same night. "Fan alături" opens the fan's app in a window the size of
 * a phone beside the dashboard, both following the same night.
 */
const ROLES = [
  { label: "Organizator", href: "/", isOn: (p: string) => !p.startsWith("/app") && !p.startsWith("/dev") },
  { label: "Fan", href: "/app/harta", isOn: (p: string) => p.startsWith("/app") },
];

const linkClass = "flex h-[var(--demo-band-h)] items-center px-2.5 font-semibold transition-colors duration-150 ui-focus:ring-2 ui-focus:ring-ring";

export function RoleSwitch() {
  const pathname = usePathname();
  const organizer = ROLES[0].isOn(pathname);
  return (
    <nav aria-label="Demo" className="flex shrink-0 items-center">
      {ROLES.map((r) => {
        const on = r.isOn(pathname);
        return (
          <Link
            key={r.href}
            href={r.href}
            aria-current={on ? "page" : undefined}
            className={cn(linkClass, on ? "text-foreground shadow-[inset_0_-2px_0_var(--foreground)]" : "text-muted-foreground ui-hover:text-foreground")}
          >
            {r.label}
          </Link>
        );
      })}
      {organizer && (
        <a
          href="/app/harta"
          target="nibiru-fan"
          onClick={(e) => {
            if (window.open("/app/harta", "nibiru-fan", "popup,width=420,height=860")) e.preventDefault();
          }}
          className={cn(linkClass, "ml-1 hidden gap-1 text-muted-foreground ui-hover:text-foreground md:flex")}
        >
          <ExternalLink className="size-3.5" aria-hidden />
          Fan alături
        </a>
      )}
    </nav>
  );
}
