import { FanApp } from "@/components/fan/fan-app";
import { MapBase } from "@/components/map/MapBase";
import { ZonesLayer } from "@/components/map2d/zones-layer";
import { FestivalClock } from "@/components/organizer/festival-clock";
import { FestivalStats } from "@/components/organizer/festival-stats";
import { OrganizerShell } from "@/components/organizer/shell";
import { HeatLegend, SectionTitle } from "@/components/organizer/ui";
import { ZoneList } from "@/components/organizer/zone-list";
import { PhoneFrame } from "@/components/phone/phone-frame";

/** The organizer's screen (docs/PLAN.md, "Forma finală"): the map and the zones, the fan's phone on the right. */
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

      <FestivalStats />

      <section aria-labelledby="harta" className="mt-10 scroll-mt-20">
        <SectionTitle id="harta" aside={<HeatLegend />}>
          Harta
        </SectionTitle>
        <MapBase className="mt-3">
          <ZonesLayer />
        </MapBase>
      </section>

      <section aria-labelledby="zone" className="mt-12 scroll-mt-20">
        <SectionTitle id="zone">Zone</SectionTitle>
        <ZoneList />
      </section>
    </OrganizerShell>
  );
}
