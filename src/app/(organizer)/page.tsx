import Link from "next/link";
import { OrganizerMap } from "@/components/map2d/organizer-map";
import { FestivalStats } from "@/components/organizer/festival-stats";
import { ActiveInterventions } from "@/components/organizer/interventions";
import { HeatLegend, SectionTitle } from "@/components/organizer/ui";

/**
 * Live (docs/PLAN.md, "Forma finală"): the map with the heatmap, the zones and the active ponts and quests, as large
 * as the screen allows (on 1440 × 900 it fills the view), the cards of those ponts and quests right under it, then
 * the night's figures.
 */
export default function LivePage() {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h1 className="text-h1">Harta festivalului</h1>
        <div className="text-sm text-muted-foreground">
          <HeatLegend />
        </div>
      </div>
      <OrganizerMap className="mt-3" />

      <section aria-labelledby="active" className="mt-8">
        <SectionTitle
          id="active"
          aside={
            <Link href="/interventii" className="underline underline-offset-4 ui-hover:text-foreground">
              Toate intervențiile
            </Link>
          }
        >
          Intervenții active
        </SectionTitle>
        <ActiveInterventions />
      </section>

      <FestivalStats />
    </>
  );
}
