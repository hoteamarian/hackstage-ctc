"use client";

import { useState } from "react";
import { Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PassEntry } from "./pass-store";

interface PassHistoryProps {
  entries: PassEntry[];
}

function formatEntryAmount(entry: PassEntry): string {
  const sign = entry.amount < 0 ? "−" : "+";
  const formatted = num(Math.abs(entry.amount));
  return entry.kind === "xp"
    ? `${sign}${formatted} XP`
    : `${sign}${formatted} Beach, Coins!`;
}

export function PassHistory({ entries }: PassHistoryProps) {
  const [showAll, setShowAll] = useState(false);

  const visible = showAll ? entries : entries.slice(0, 5);
  const hasMore = entries.length > 5;

  return (
    <section aria-labelledby="pass-history-title" className="flex flex-col gap-3">
      <h2 id="pass-history-title" className="text-section">
        Istoric
      </h2>

      <Card className="divide-y divide-separator overflow-hidden">
        {visible.length === 0 ? (
          <div className="px-4 py-3 text-small text-muted-foreground">
            Nu ai încă nicio activitate.
          </div>
        ) : (
          visible.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="min-w-0 flex-1 truncate">{entry.label}</span>
              {entry.kind === "reward" ? (
                <span className="flex max-w-[60%] items-center justify-end gap-1.5 text-right font-medium text-foreground">
                  <Gift className="size-4 shrink-0" aria-hidden />
                  <span>{entry.detail ?? ""}</span>
                </span>
              ) : (
                <span
                  className={cn(
                    "shrink-0 font-semibold tabular-nums",
                    entry.amount < 0 ? "text-danger-text" : "text-foreground",
                  )}
                >
                  {formatEntryAmount(entry)}
                </span>
              )}
            </div>
          ))
        )}
      </Card>

      {hasMore && (
        <Button
          type="button"
          variant="ghost"
          size="default"
          onClick={() => setShowAll((prev) => !prev)}
          className="self-start"
        >
          {showAll ? "Mai puțin" : "Tot istoricul"}
        </Button>
      )}
    </section>
  );
}
