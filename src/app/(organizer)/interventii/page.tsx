import type { Metadata } from "next";
import { Interventions, InterventionsAside } from "@/components/organizer/interventions";

export const metadata: Metadata = { title: "Intervenții · NIBIRU" };

/** Every pont and quest of the night. */
export default function InterventionsPage() {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 className="text-h1">Intervenții</h1>
        <div className="text-sm text-muted-foreground">
          <InterventionsAside />
        </div>
      </div>
      <Interventions />
    </>
  );
}
