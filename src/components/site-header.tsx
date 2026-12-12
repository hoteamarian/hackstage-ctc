"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "@base-ui/react/menu";
import { User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { MAIN_NAV, MORE_NAV } from "@/components/nav";

/** Header: logo, destinations, account menu. On phones the destinations move to a bottom bar (docs/DESIGN.md §8). */
export function SiteHeader() {
  const path = usePathname();
  // The QR landing (/m/[token]) carries its own single action: no tab bar there.
  const hideTabbar = path.startsWith("/m/");

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-separator bg-background/72 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-4 sm:px-5">
          <Logo />
          <nav aria-label="Principal" className="ml-auto hidden items-center gap-1 md:flex">
            {MAIN_NAV.map((d) => {
              const active = d.match(path);
              return (
                <Link
                  key={d.href}
                  href={d.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-11 items-center rounded-full px-4 text-[15px] font-semibold transition-colors duration-150 ui-hover:bg-muted",
                    active ? "text-foreground after:absolute after:inset-x-4 after:bottom-1 after:h-0.5 after:rounded-full after:bg-foreground" : "text-muted-foreground ui-hover:text-foreground",
                  )}
                >
                  {d.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-1 md:ml-2">
            <AccountMenu />
          </div>
        </div>
      </header>

      {!hideTabbar && (
        <nav data-tabbar aria-label="Navigare" className="fixed inset-x-0 bottom-0 z-40 border-t border-separator bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden print:hidden">
          <ul className="mx-auto flex h-16 max-w-lg">
            {MAIN_NAV.map((d) => {
              const active = d.match(path);
              const Icon = d.icon;
              return (
                <li key={d.href} className="flex-1">
                  <Link
                    href={d.href}
                    aria-current={active ? "page" : undefined}
                    className={cn("flex h-full min-h-11 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors duration-150", active ? "text-foreground" : "text-muted-foreground ui-hover:text-foreground")}
                  >
                    <Icon className={cn("size-5", active && "stroke-[2.5]")} aria-hidden />
                    {d.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}

/** Account menu: secondary destinations. Sign-in/profile come from the colleague's part (contract: profiles). */
function AccountMenu() {
  const item = "flex min-h-11 cursor-default items-center gap-3 rounded-md px-3 text-sm font-medium outline-none select-none data-[highlighted]:bg-muted";
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Cont"
        className="flex size-11 items-center justify-center rounded-full transition-colors duration-150 ui-hover:bg-muted ui-focus:ring-2 ui-focus:ring-ring data-[popup-open]:bg-muted"
      >
        <User className="size-5" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={8} align="end" className="z-50">
          <Menu.Popup className="min-w-64 rounded-lg border border-separator bg-popover p-2 text-popover-foreground shadow-[0_8px_32px_#0000001f] outline-none">
            {MORE_NAV.map((d) => {
              const Icon = d.icon;
              return (
                <Menu.LinkItem key={d.href} render={<Link href={d.href} />} className={item}>
                  <Icon className="size-4" aria-hidden /> {d.label}
                </Menu.LinkItem>
              );
            })}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
