import * as React from "react"
import { cn } from "@/lib/utils"

/** White card with the NIBIRU pink outline (DESIGN.md §5). No shadow. */
function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card" className={cn("rounded-xl border border-card-border bg-card text-card-foreground", className)} {...props} />
}

export { Card }
