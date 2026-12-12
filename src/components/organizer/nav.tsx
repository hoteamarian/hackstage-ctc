"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** The organizer's pages (docs/PLAN.md, "Forma finală"). */
const NAV = [
  { href: "/", label: "Live" },
  { href: "/zone", label: "Zone" },
  { href: "/rezultate", label: "Rezultate" },
];

const linkClass = "flex min-h-10 items-center rounded-md px-2 text-[15px] font-medium text-foreground transition-colors duration-150 ui-hover:bg-muted ui-focus:ring-2 ui-focus:ring-ring sm:px-3";

export function OrganizerNav({ className }: { className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Organizator" className={className}>
      {NAV.map((n) => {
        const on = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={cn(linkClass, on && "bg-muted font-semibold")}>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
