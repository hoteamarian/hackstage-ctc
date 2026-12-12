import type { Metadata } from "next";
import { Interventions, InterventionsAside } from "@/components/organizer/interventions";
import { NightEffect } from "@/components/organizer/night-effect";
import { SectionTitle } from "@/components/organizer/ui";

export const metadata: Metadata = { title: "Intervenții · NIBIRU" };

/** Every pont and quest of the night, and what they changed against the same night without them. */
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

      <section aria-labelledby="efectul" className="mt-12">
        <SectionTitle id="efectul" aside="Față de aceeași seară simulată, fără intervenții">
          Efectul
        </SectionTitle>
        <NightEffect />
      </section>
    </>
  );
}
