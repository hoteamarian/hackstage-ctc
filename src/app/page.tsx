import { FanApp } from "@/components/fan/fan-app";
import { OrganizerMap } from "@/components/map2d/organizer-map";
import { FestivalClock } from "@/components/organizer/festival-clock";
import { Declarations } from "@/components/organizer/declarations";
import { FestivalStats } from "@/components/organizer/festival-stats";
import { OrganizerShell } from "@/components/organizer/shell";
import { TimeControls } from "@/components/organizer/time-controls";
import { Interventions, InterventionsAside } from "@/components/organizer/interventions";
import { NightEffect } from "@/components/organizer/night-effect";
import { HeatLegend, SectionTitle } from "@/components/organizer/ui";
import { ZoneList } from "@/components/organizer/zone-list";
import { PhoneFrame } from "@/components/phone/phone-frame";

/**
 * The organizer's screen (docs/PLAN.md, "Forma finală"): the time controls, the map with the heatmap, the zones and
 * the active ponts and quests, the night's figures, the interventions and their effect, the fan's phone on the right.
 */
export default function OrganizerPage() {
  return (
    <OrganizerShell
      phone={
        <PhoneFrame label="Aplicația fanului">
          <FanApp />
        </PhoneFrame>
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h1 className="text-h1">Harta festivalului</h1>
        <FestivalClock />
      </div>
      <div className="mt-4">
        <TimeControls />
      </div>

      {/* The map first: the page's moment, whole on a 1440 × 900 screen without scrolling. */}
      <section aria-labelledby="harta" className="mt-6 scroll-mt-20">
        <SectionTitle id="harta" aside={<HeatLegend />}>
          Harta
        </SectionTitle>
        <OrganizerMap className="mt-3" />
      </section>

      <FestivalStats />

      <section aria-labelledby="interventii" className="mt-12 scroll-mt-20">
        <SectionTitle id="interventii" aside={<InterventionsAside />}>
          Intervenții
        </SectionTitle>
        <Interventions />
      </section>

      <section aria-labelledby="efectul" className="mt-12 scroll-mt-20">
        <SectionTitle id="efectul" aside="Față de aceeași seară simulată, fără intervenții">
          Efectul
        </SectionTitle>
        <NightEffect />
      </section>

      <section aria-labelledby="zone" className="mt-12 scroll-mt-20">
        <SectionTitle id="zone">Zone</SectionTitle>
        <ZoneList />
      </section>

      <section aria-labelledby="declaratii" className="mt-12 scroll-mt-20">
        <SectionTitle id="declaratii">Declarații</SectionTitle>
        <Declarations />
      </section>
    </OrganizerShell>
  );
}
