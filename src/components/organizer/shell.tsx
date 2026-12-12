import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/logo";

/**
 * The organizer's shell, after the eps Studio shell: side navigation from 1536 px (a top bar below),
 * the page in the middle, the fan's phone docked on the right (420 px, like the NIBIRU AI panel in eps).
 */
const NAV = [
  { href: "#harta", label: "Harta" },
  { href: "#interventii", label: "Intervenții" },
  { href: "#efectul", label: "Efectul" },
  { href: "#zone", label: "Zone" },
  { href: "#declaratii", label: "Declarații" },
];

const linkClass = "flex min-h-10 items-center rounded-md px-3 text-[15px] font-medium text-foreground transition-colors duration-150 ui-hover:bg-muted ui-focus:ring-2 ui-focus:ring-ring";

export function OrganizerShell({ children, phone }: { children: ReactNode; phone: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100dvh-var(--demo-band-h))] bg-background text-foreground">
      <aside className="sticky top-0 hidden h-[calc(100dvh-var(--demo-band-h))] w-64 shrink-0 flex-col border-r border-separator px-3 py-4 2xl:flex">
        <Logo className="mx-2" />
        <nav aria-label="Organizator" className="mt-6 space-y-0.5">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={linkClass}>
              {n.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-separator bg-background/90 px-4 backdrop-blur-md 2xl:hidden">
          <Logo />
          <nav aria-label="Organizator" className="flex gap-1">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={linkClass}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mx-auto max-w-[1280px] px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pt-8">{children}</div>
      </div>

      <aside aria-label="Telefonul fanului" className="sticky top-0 hidden h-[calc(100dvh-var(--demo-band-h))] w-[420px] shrink-0 items-center justify-center border-l border-separator bg-surface p-3 lg:flex">
        {phone}
      </aside>
    </div>
  );
}
