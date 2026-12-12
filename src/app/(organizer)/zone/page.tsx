import type { Metadata } from "next";
import { Declarations } from "@/components/organizer/declarations";
import { SectionTitle } from "@/components/organizer/ui";
import { ZoneList } from "@/components/organizer/zone-list";

export const metadata: Metadata = { title: "Zone · NIBIRU" };

/** Every zone, how full it is and its queue; then the declarations, where the organizer stands in for a team. */
export default function ZonesPage() {
  return (
    <>
      <h1 className="text-h1">Zone</h1>
      <ZoneList />

      <section aria-labelledby="declaratii" className="mt-12">
        <SectionTitle id="declaratii">Declarații</SectionTitle>
        <Declarations />
      </section>
    </>
  );
}
