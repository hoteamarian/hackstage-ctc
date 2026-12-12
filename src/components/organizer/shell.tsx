import type { ReactNode } from "react";
import { Logo } from "@/components/logo";
import { OrganizerNav } from "./nav";

/**
 * The organizer's shell, after the eps Studio shell: the pages in a side navigation from 1536 px (a top bar below),
 * the clock beside them so it stays in view, the time controls above every page, the fan's phone docked on the right
 * (420 px, like the NIBIRU AI panel in eps). It is the layout of the organizer's pages, so the phone and the controls
 * stay as you switch pages.
 */
export function OrganizerShell({ children, phone, toolbar, clock }: { children: ReactNode; phone: ReactNode; toolbar: ReactNode; clock: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100dvh-var(--demo-band-h))] bg-background text-foreground">
      <aside className="sticky top-0 hidden h-[calc(100dvh-var(--demo-band-h))] w-64 shrink-0 flex-col border-r border-separator px-3 py-4 2xl:flex">
        <Logo className="mx-2" />
        <div className="mx-3 mt-6">{clock}</div>
        <OrganizerNav className="mt-4 space-y-0.5" />
      </aside>

      <div className="min-w-0 flex-1">
        <div className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-separator bg-background/90 px-4 backdrop-blur-md 2xl:hidden">
          <Logo />
          <OrganizerNav className="flex gap-1" />
          <div className="ml-auto">{clock}</div>
        </div>
        <div className="mx-auto max-w-[1280px] px-4 pt-6 pb-24 sm:px-6 lg:px-8 lg:pt-8">
          {toolbar}
          <div className="mt-6">{children}</div>
        </div>
      </div>

      <aside aria-label="Telefonul fanului" className="sticky top-0 hidden h-[calc(100dvh-var(--demo-band-h))] w-[420px] shrink-0 items-center justify-center border-l border-separator bg-surface p-3 lg:flex">
        {phone}
      </aside>
    </div>
  );
}
