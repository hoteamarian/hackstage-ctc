import type { Festival } from "@/data/festivals";
import { Card } from "@/components/ui/card";
import { count, dateRange } from "@/lib/format";

interface FestivalListProps {
  festivals: Festival[];
  title: string;
  mine?: Set<string>;
}

export function FestivalList({ festivals, title, mine }: FestivalListProps) {
  const commonCount = mine
    ? festivals.filter((festival) => mine.has(festival.id)).length
    : 0;

  return (
    <section aria-labelledby="friend-festivals-title" className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="friend-festivals-title" className="text-section">
            {title}
          </h2>
          <span className="text-small tabular-nums text-muted-foreground">
            {count(festivals.length, "festival", "festivaluri")}
          </span>
        </div>

        {commonCount > 0 && (
          <p className="text-small text-muted-foreground">
            Ați fost împreună la {count(commonCount, "festival", "festivaluri")}.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {festivals.map((festival) => {
          const isCommon = mine?.has(festival.id) ?? false;
          return (
            <Card key={festival.id} className="flex items-center gap-3 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={festival.poster}
                alt={festival.name}
                className="aspect-[5/7] w-14 shrink-0 rounded-md object-cover"
              />
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
                <p className="truncate text-sm font-semibold">{festival.name}</p>
                <p className="text-xs text-muted-foreground">
                  {dateRange(festival.startDate, festival.endDate)}
                </p>
              </div>
              {isCommon && (
                <span className="ml-auto shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold">
                  Și tu
                </span>
              )}
            </Card>
          );
        })}
      </div>
    </section>
  );
}
