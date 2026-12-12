import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface IconCircleProps {
  icon: LucideIcon;
  tone?: "pink" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const TONE_CLASS = {
  pink: "bg-primary text-black",
  dark: "bg-foreground text-primary",
} as const;

const CIRCLE_SIZE = {
  sm: "size-10",
  md: "size-12",
  lg: "size-16",
} as const;

const ICON_SIZE = {
  sm: "size-5",
  md: "size-6",
  lg: "size-8",
} as const;

export function IconCircle({
  icon: Icon,
  tone = "pink",
  size = "md",
  className,
}: IconCircleProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full",
        TONE_CLASS[tone],
        CIRCLE_SIZE[size],
        className,
      )}
    >
      <Icon className={ICON_SIZE[size]} aria-hidden />
    </span>
  );
}
