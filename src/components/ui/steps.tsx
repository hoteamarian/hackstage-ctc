import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

/** Purchase steps, as on nibiru.net ("1 Alege biletul — 2 Introdu detaliile"). Current step in foreground, never pink. */
function Steps({ steps, current, className }: { steps: string[]; current: number; className?: string }) {
  return (
    <ol data-slot="steps" className={cn("flex items-center gap-2 sm:gap-3", className)}>
      {steps.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-3" aria-current={active ? "step" : undefined}>
            {/* Narrower on phones: the three steps used to run off a 375 px screen ("Confirmar…"). */}
            {i > 0 && <span aria-hidden className={cn("h-px w-5 sm:w-14", done || active ? "bg-foreground" : "bg-separator")} />}
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full border text-sm font-semibold tabular-nums",
                  active && "border-foreground bg-foreground text-background",
                  done && "border-foreground text-foreground",
                  !active && !done && "border-input text-muted-foreground"
                )}
              >
                {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
              </span>
              <span className={cn("text-sm font-semibold", active ? "text-foreground" : "text-muted-foreground")}>{label}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export { Steps }
