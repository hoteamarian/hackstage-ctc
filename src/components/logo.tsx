import Link from "next/link";
import { cn } from "@/lib/utils";

/** The two wordmarks: SATELITE for the organizer's pages, MY NIBIRU in the fan's app. */
const WORDMARKS = {
  satelite: { text: "SATELITE", tracking: "tracking-[0.04em]" },
  "fan-pass": { text: "MY NIBIRU", tracking: "tracking-[0.02em]" },
} as const;

/** Typographic wordmark. Placeholder until an approved logo file exists; do not draw a logo in CSS. */
export function Logo({
  className,
  tone = "default",
  href = "/",
  brand = "satelite",
}: {
  className?: string;
  tone?: "default" | "inverse";
  href?: string;
  brand?: keyof typeof WORDMARKS;
}) {
  const mark = WORDMARKS[brand];
  return (
    <Link href={href} aria-label={`${mark.text}, acasă`} className={cn("inline-flex h-11 items-center rounded-sm px-1", className)}>
      <span className={cn("text-xl font-bold", mark.tracking, tone === "inverse" ? "text-footer-foreground" : "text-foreground")}>{mark.text}</span>
    </Link>
  );
}
