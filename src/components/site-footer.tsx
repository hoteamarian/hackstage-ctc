"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { FAN_ROUTES, MAIN_NAV, MORE_NAV } from "@/components/nav";

/** Black footer (as nibiru.net): link columns. Hidden on the full-screen map. */
export function SiteFooter() {
  const path = usePathname();
  if (path.startsWith(FAN_ROUTES.map)) return null;
  return (
    <footer className="bg-footer text-footer-foreground print:hidden">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 pt-12 pb-[calc(2.5rem+var(--tabbar-h))] sm:px-5 md:grid-cols-[1.4fr_1fr_1fr] md:pb-12">
        <div>
          <Logo brand="fan-pass" href={FAN_ROUTES.home} tone="inverse" className="-ml-1" />
          <p className="mt-3 max-w-xs text-sm text-footer-foreground/70">Categoria Live &amp; Festivals la HACKSTAGE 2026</p>
        </div>
        <FooterColumn title="Joacă" links={MAIN_NAV} />
        <FooterColumn title="Mai mult" links={MORE_NAV} />
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <p className="text-sm font-semibold">{title}</p>
      <ul className="mt-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="inline-flex min-h-11 items-center text-[15px] text-footer-foreground/80 transition-colors duration-150 ui-hover:text-footer-foreground">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
