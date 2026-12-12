"use client";

import { useState } from "react";
import { FESTIVALS, type Festival } from "@/data/festivals";
import type { PassLevel } from "@/data/pass";
import { TicketDialog } from "./TicketDialog";
import { TrophyTicket, type TrophyState } from "./TrophyTicket";
import type { Ticket } from "./pass-store";

interface TrophyGridProps {
  tickets: Ticket[];
  onLevelUp: (level: PassLevel) => void;
}

export function TrophyGrid({ tickets, onLevelUp }: TrophyGridProps) {
  const [selected, setSelected] = useState<Festival | null>(null);

  const ticketByFestival = new Map(tickets.map((t) => [t.festivalId, t]));
  const scannedCount = FESTIVALS.filter((f) => {
    const t = ticketByFestival.get(f.id);
    return t !== undefined && t.scannedAt !== null;
  }).length;

  return (
    <section aria-labelledby="pass-trophies-title" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="pass-trophies-title" className="text-section">
          Trofee
        </h2>
        <span className="text-small tabular-nums text-muted-foreground">
          {scannedCount} din {FESTIVALS.length}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 lg:grid-cols-4">
        {FESTIVALS.map((festival) => {
          const ticket = ticketByFestival.get(festival.id);
          const state: TrophyState = ticket
            ? ticket.scannedAt !== null
              ? "earned"
              : "bought"
            : "locked";

          return (
            <button
              key={festival.id}
              type="button"
              onClick={() => setSelected(festival)}
              className="w-full rounded-lg text-left outline-none transition-transform ui-active:scale-[0.98] ui-focus:ring-2 ui-focus:ring-ring ui-focus:ring-offset-2"
            >
              <TrophyTicket festival={festival} state={state} size="sm" />
            </button>
          );
        })}
      </div>

      <TicketDialog
        festival={selected}
        onClose={() => setSelected(null)}
        onLevelUp={onLevelUp}
      />
    </section>
  );
}
