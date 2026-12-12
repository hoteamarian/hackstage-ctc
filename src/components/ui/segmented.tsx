"use client"

import { cn } from "@/lib/utils"

/**
 * Segmented choice (DESIGN.md §8). One row that scrolls sideways on phones instead of wrapping;
 * the selected option is filled with the foreground color (never pink).
 */
function Segmented<T extends string | number>({ options, value, onChange, label, className }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0", className)}>
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-150 ui-focus:ring-2 ui-focus:ring-ring ui-focus:ring-offset-2",
              on ? "border-foreground bg-foreground text-background" : "border-input bg-background text-foreground ui-hover:bg-muted"
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export { Segmented }
