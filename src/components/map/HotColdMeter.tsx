import { cn } from "@/lib/utils";

interface HotColdMeterProps {
  distanceM: number;
  className?: string;
}

const LEVELS = [
  {
    key: "cold",
    label: "Rece",
    badgeClass: "bg-brand-blue text-black",
    barClass: "bg-brand-blue",
  },
  {
    key: "warmish",
    label: "Călduț",
    badgeClass: "bg-brand-gold text-black",
    barClass: "bg-brand-gold",
  },
  {
    key: "warm",
    label: "Cald",
    badgeClass: "bg-primary text-primary-foreground",
    barClass: "bg-primary",
  },
  {
    key: "hot",
    label: "Fierbinte",
    badgeClass: "bg-danger text-danger-foreground",
    barClass: "bg-danger",
  },
] as const;

function levelIndexFor(distanceM: number): number {
  if (distanceM > 200) return 0;
  if (distanceM >= 50) return 1;
  if (distanceM >= 15) return 2;
  return 3;
}

export function HotColdMeter({ distanceM, className }: HotColdMeterProps) {
  const activeIndex = levelIndexFor(distanceM);
  const current = LEVELS[activeIndex];

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex items-center gap-3", className)}
    >
      <span
        className={cn(
          "inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold",
          current.badgeClass,
        )}
      >
        {current.label}
      </span>
      <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden>
        {LEVELS.map((level, idx) => (
          <span
            key={level.key}
            className={cn(
              "h-2 rounded-full transition-colors duration-200",
              idx === activeIndex ? current.barClass : "bg-surface",
            )}
          />
        ))}
      </div>
    </div>
  );
}
