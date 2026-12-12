import * as React from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

/**
 * A list row: title and meta on the left, value or action on the right, a hairline under it.
 * Use instead of a card for short lists (waves, tickets, journal). Radius 0 by design.
 * Pass `href` to make the whole row a link (44px minimum touch height).
 */
function Row({
  title,
  meta,
  value,
  action,
  href,
  muted = false,
  className,
  ...props
}: {
  title: React.ReactNode
  meta?: React.ReactNode
  value?: React.ReactNode
  action?: React.ReactNode
  href?: string
  muted?: boolean
  className?: string
} & Omit<React.HTMLAttributes<HTMLElement>, "title">) {
  const body = (
    <>
      <div className="min-w-0 flex-1">
        <p className={cn("text-base font-semibold", muted && "text-muted-foreground")}>{title}</p>
        {meta && <p className="text-sm text-muted-foreground">{meta}</p>}
      </div>
      {value && <div className="shrink-0 text-right tabular-nums">{value}</div>}
      {action && <div className="shrink-0">{action}</div>}
    </>
  )
  const base = "flex min-h-14 items-center gap-4 border-b border-separator py-3 last:border-b-0"
  if (href) {
    return (
      <Link data-slot="row" href={href} className={cn(base, "transition-colors duration-150 ui-hover:bg-muted/60 ui-focus:bg-muted/60", className)} {...(props as object)}>
        {body}
      </Link>
    )
  }
  return (
    <div data-slot="row" className={cn(base, className)} {...props}>
      {body}
    </div>
  )
}

export { Row }
