import Link from "next/link";
import { cn } from "@/lib/utils";

/** Typographic wordmark. Placeholder until an approved logo file exists; do not draw a logo in CSS. */
export function Logo({ className, tone = "default", href = "/" }: { className?: string; tone?: "default" | "inverse"; href?: string }) {
  return (
    <Link href={href} aria-label="NIBIRU, acasă" className={cn("inline-flex h-11 items-center rounded-sm px-1", className)}>
      <span className={cn("text-xl font-bold tracking-[0.04em]", tone === "inverse" ? "text-footer-foreground" : "text-foreground")}>NIBIRU</span>
    </Link>
  );
}
