import type { Metadata } from "next";
import { Declarations } from "@/components/organizer/declarations";
import { SectionTitle } from "@/components/organizer/ui";
import { ZoneTable } from "@/components/organizer/zone-table";

export const metadata: Metadata = { title: "Zone · NIBIRU" };

/**
 * Every zone: how full now and at its peak, minutes over 85%, its queue, the last half hour, the source; then the
 * declarations, where the organizer stands in for a team.
 */
export default function ZonesPage() {
  return (
    <>
      <h1 className="text-h1">Zone</h1>
      <ZoneTable />

      <section aria-labelledby="declaratii" className="mt-12">
        <SectionTitle id="declaratii">Declarații</SectionTitle>
        <Declarations />
      </section>
    </>
  );
}
