import type { Metadata } from "next";
import { Comparison } from "@/components/organizer/comparison";
import { Interventions, InterventionsAside } from "@/components/organizer/interventions";
import { NightSummary } from "@/components/organizer/night-summary";
import { SectionTitle } from "@/components/organizer/ui";

export const metadata: Metadata = { title: "Rezultate · NIBIRU" };

/**
 * Rezultate (docs/DASHBOARD.md, "Rezultate"): what the interventions changed against the same night without them, the night's
 * summary, and every pont and quest. Fills in minute by minute; whole at the end of the scenario.
 */
export default function ResultsPage() {
  return (
    <>
      <h1 className="text-h1">Rezultate</h1>

      <section aria-labelledby="cu-fara" className="mt-8">
        <SectionTitle id="cu-fara">Cu și fără intervenții</SectionTitle>
        <Comparison />
      </section>

      <section aria-labelledby="rezumat" className="mt-14">
        <SectionTitle id="rezumat">Rezumatul serii</SectionTitle>
        <NightSummary />
      </section>

      <section aria-labelledby="interventii" className="mt-14 scroll-mt-20">
        <SectionTitle id="interventii" aside={<InterventionsAside />}>
          Intervenții
        </SectionTitle>
        <Interventions />
      </section>
    </>
  );
}
