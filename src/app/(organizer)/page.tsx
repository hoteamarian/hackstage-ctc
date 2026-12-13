import Link from "next/link";
import { OrganizerMap } from "@/components/map2d/organizer-map";
import { Alerts } from "@/components/organizer/alerts";
import { ActiveInterventions } from "@/components/organizer/interventions";
import { KpiRow } from "@/components/organizer/kpi-row";
import { HeatLegend, SectionTitle } from "@/components/organizer/ui";

/**
 * Live (docs/DASHBOARD.md, "Live"): the four figures that say how the night is going; the map with the heatmap, the
 * zones and the arrows of the active ponts and quests; beside it, what needs attention and what NIBIRU is doing.
 */
export default function LivePage() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <h1 className="text-h1">Live</h1>
          <p className="mt-1 text-sm text-muted-foreground">Estimare din aplicație, camere și declarațiile echipelor.</p>
        </div>
        <div className="text-sm text-muted-foreground">
          <HeatLegend />
        </div>
      </div>

      <KpiRow />

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <OrganizerMap />
        <div className="space-y-8">
          <section aria-labelledby="alerte">
            <SectionTitle id="alerte">Alerte</SectionTitle>
            <Alerts />
          </section>
          <section aria-labelledby="active">
            <SectionTitle
              id="active"
              aside={
                <Link href="/rezultate#interventii" className="underline underline-offset-4 ui-hover:text-foreground">
                  Vezi toate intervențiile
                </Link>
              }
            >
              Intervenții active
            </SectionTitle>
            <ActiveInterventions />
          </section>
        </div>
      </div>
    </>
  );
}
