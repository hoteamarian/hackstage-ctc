import * as React from "react"
import { cn } from "@/lib/utils"

/** Calm table (DESIGN.md §8): small muted head, 48 px rows, figures right-aligned and tabular. Scrolls sideways on narrow screens. */
function DataTable({ head, rows, align, className }: { head: string[]; rows: React.ReactNode[][]; align?: ("left" | "right")[]; className?: string }) {
  const al = (i: number) => (align?.[i] === "right" ? "text-right" : "text-left")
  return (
    <div data-slot="data-table" className={cn("overflow-x-auto", className)}>
      <table className="w-full min-w-[420px] border-collapse">
        <thead>
          <tr className="border-b border-separator">
            {head.map((h, i) => (
              <th key={h} scope="col" className={cn("py-2 pr-4 text-sm font-medium text-muted-foreground last:pr-0", al(i))}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} className="border-b border-separator last:border-b-0">
              {r.map((cell, i) => (
                <td key={i} className={cn("py-3 pr-4 align-top tabular-nums last:pr-0", al(i), align?.[i] === "right" && "whitespace-nowrap")}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export { DataTable }
