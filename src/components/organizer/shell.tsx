import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { OrganizerNav } from "./nav";
import { OpenFanApp } from "./open-fan-app";

/**
 * The organizer's shell, after the eps Studio shell: the pages in a side navigation from 1536 px (a top bar below),
 * the clock beside them so it stays in view, the time controls above every page, and a link that opens the fan's
 * app in its own window. It is the layout of the organizer's pages, so the night keeps running as you switch pages.
 */
export function OrganizerShell({ children, toolbar, clock }: { children: ReactNode; toolbar: ReactNode; clock: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100dvh-var(--demo-band-h))] bg-background text-foreground">
      <aside className="sticky top-0 hidden h-[calc(100dvh-var(--demo-band-h))] w-64 shrink-0 flex-col border-r border-separator px-3 py-4 2xl:flex">
        <Logo className="mx-2" />
        <div className="mx-3 mt-6">{clock}</div>
        <OrganizerNav className="mt-4 space-y-0.5" />
        <OpenFanApp className="mt-auto" />
      </aside>

      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-separator bg-background/90 px-4 backdrop-blur-md sm:gap-4 2xl:hidden">
          <Logo />
          <OrganizerNav className="flex gap-1 overflow-x-auto" />
          <OpenFanApp className="ml-auto hidden md:inline-flex" />
          <div className="ml-auto md:ml-0">{clock}</div>
        </div>
        <div className="mx-auto max-w-[1440px] px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pt-8">
          {toolbar}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
