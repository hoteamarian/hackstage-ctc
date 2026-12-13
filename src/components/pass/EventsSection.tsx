"use client";

import { useState } from "react";
import { ScanLine, Ticket as TicketIcon } from "lucide-react";
import { FESTIVALS, type Festival } from "@/data/festivals";
import type { PassLevel } from "@/data/pass";
import { IconCircle } from "@/components/icon-circle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { count, dateRange, dayTime, num } from "@/lib/format";
import { ScanTicketDialog } from "./ScanTicketDialog";
import { usePass, type Ticket } from "./pass-store";

interface EventsSectionProps {
  layout?: "grid" | "list";
  onLevelUp: (level: PassLevel) => void;
}

export function EventsSection({ layout = "grid", onLevelUp }: EventsSectionProps) {
  const { tickets } = usePass();
  const [scanOpen, setScanOpen] = useState(false);

  const festivalById = new Map(FESTIVALS.map((f) => [f.id, f]));
  const events = tickets
    .map((ticket, index) => ({ ticket, festival: festivalById.get(ticket.festivalId), index }))
    .filter(
      (
        item,
      ): item is {
        ticket: Ticket & { scannedAt: number };
        festival: Festival;
        index: number;
      } => item.ticket.scannedAt !== null && item.festival !== undefined,
    )
    .sort((a, b) => b.ticket.scannedAt - a.ticket.scannedAt || b.index - a.index);

  return (
    <section aria-labelledby="pass-events-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 id="pass-events-title" className="text-section">
            Evenimentele tale
          </h2>
          <span className="text-small tabular-nums text-muted-foreground">
            {count(events.length, "eveniment", "evenimente")}
          </span>
        </div>

        <Button type="button" variant="default" size="default" onClick={() => setScanOpen(true)}>
          <ScanLine className="size-4" aria-hidden />
          Scanează biletul
        </Button>
      </div>

      {events.length === 0 ? (
        <Card className="flex items-center gap-3 p-4">
          <IconCircle icon={TicketIcon} tone="pink" size="md" />
          <p className="text-small text-muted-foreground">
            Încă niciun eveniment. Scanează biletul la intrare și evenimentul apare aici.
          </p>
        </Card>
      ) : (
        <div className={layout === "list" ? "flex flex-col gap-3" : "grid gap-3 lg:grid-cols-2"}>
          {events.map(({ ticket, festival }) => (
            <Card key={festival.id} className="flex gap-3 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={festival.poster}
                alt={festival.name}
                className="aspect-[5/7] w-16 shrink-0 rounded-md object-cover"
              />
              <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
                <p className="w-full truncate text-sm font-semibold">{festival.name}</p>
                <p className="text-xs text-muted-foreground">
                  {dateRange(festival.startDate, festival.endDate)}
                </p>
                <p className="w-full truncate text-xs text-muted-foreground">
                  Bilet scanat {dayTime(ticket.scannedAt)}
                </p>
                <span className="mt-auto inline-flex whitespace-nowrap rounded-full bg-surface px-2 py-0.5 text-xs font-semibold tabular-nums">
                  +{num(festival.xp)} XP
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ScanTicketDialog
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onLevelUp={onLevelUp}
      />
    </section>
  );
}
