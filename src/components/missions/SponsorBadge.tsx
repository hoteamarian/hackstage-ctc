import type { Sponsor } from "@/data/missions";
import { cn } from "@/lib/utils";

interface SponsorBadgeProps {
  sponsor: Sponsor;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASS = {
  sm: "size-6 text-[10px]",
  md: "size-10 text-xs",
  lg: "size-12 text-sm",
} as const;

export function SponsorBadge({ sponsor, size = "md", className }: SponsorBadgeProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold select-none",
        SIZE_CLASS[size],
        sponsor.colorClass,
        sponsor.fgClass,
        className,
      )}
    >
      {sponsor.short}
    </span>
  );
}
