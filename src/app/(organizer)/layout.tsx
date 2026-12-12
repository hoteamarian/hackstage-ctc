import type { ReactNode } from "react";
import { FestivalClock } from "@/components/organizer/festival-clock";
import { OrganizerShell } from "@/components/organizer/shell";
import { TimeControls } from "@/components/organizer/time-controls";

/**
 * The organizer's pages share the shell and the time controls, which run the night: a layout is not rendered again
 * when the page changes, so the night keeps running across pages.
 */
export default function OrganizerLayout({ children }: { children: ReactNode }) {
  return (
    <OrganizerShell toolbar={<TimeControls />} clock={<FestivalClock />}>
      {children}
    </OrganizerShell>
  );
}
