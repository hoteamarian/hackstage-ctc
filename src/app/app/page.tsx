import type { Metadata } from "next";
import { FanApp } from "@/components/fan/fan-app";

export const metadata: Metadata = { title: "NIBIRU" };

/** The fan's screens on a real phone; the same component runs inside the phone on the organizer page. */
export default function FanPage() {
  return (
    <div className="mx-auto h-[calc(100dvh-var(--demo-band-h))] max-w-[480px] sm:border-x sm:border-separator">
      <FanApp />
    </div>
  );
}
