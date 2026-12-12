import Link from "next/link";
import { OrganizerMap } from "@/components/map2d/organizer-map";
import { FestivalStats } from "@/components/organizer/festival-stats";
import { ActiveInterventions } from "@/components/organizer/interventions";
import { HeatLegend, SectionTitle } from "@/components/organizer/ui";

/**
 * Live (docs/PLAN.md, "Forma finală"): the map with the heatmap, the zones and the arrows of the active ponts and
 * quests; beside it on a wide screen (under it on a narrow one), the cards of those ponts and quests, so the arrow and
 * its card are seen together; then the night's figures.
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

      <div className="mt-3 grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <OrganizerMap />
        <section aria-labelledby="active">
          <SectionTitle
            id="active"
            aside={
              <Link href="/interventii" className="underline underline-offset-4 ui-hover:text-foreground">
                Toate
              </Link>
            }
          >
            Intervenții active
          </SectionTitle>
          <ActiveInterventions />
        </section>
      </div>

      <FestivalStats />
    </>
  );
}
