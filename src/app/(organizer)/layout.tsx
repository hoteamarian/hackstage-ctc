import type { ReactNode } from "react";
import { FanApp } from "@/components/fan/fan-app";
import { FestivalClock } from "@/components/organizer/festival-clock";
import { OrganizerShell } from "@/components/organizer/shell";
import { TimeControls } from "@/components/organizer/time-controls";
import { PhoneFrame } from "@/components/phone/phone-frame";

/**
 * The organizer's pages share the shell, the time controls (which run the simulator) and the fan's phone: a layout
 * is not rendered again when the page changes, so the night keeps running and the phone keeps its tab.
 */
export default function OrganizerLayout({ children }: { children: ReactNode }) {
  return (
    <OrganizerShell
      toolbar={<TimeControls />}
      clock={<FestivalClock />}
      phone={
        <PhoneFrame label="Aplicația fanului">
          <FanApp />
        </PhoneFrame>
      }
    >
      {children}
    </OrganizerShell>
  );
}
