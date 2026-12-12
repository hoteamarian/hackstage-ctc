import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Label above, control, then hint or error below. The error uses --danger-text (>= 4.5:1) and an icon-free
 * sentence, so it is never conveyed by color alone. The control gets aria-describedby automatically.
 */
function Field({
  label,
  hint,
  error,
  htmlFor,
  className,
  children,
}: {
  label: string
  hint?: string
  error?: string
  htmlFor: string
  className?: string
  children: React.ReactNode
}) {
  const noteId = `${htmlFor}-note`
  const note = error ?? hint
  return (
    <div data-slot="field" className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-foreground">
        {label}
      </label>
      {React.isValidElement<Record<string, unknown>>(children)
        ? React.cloneElement(children, { id: htmlFor, "aria-describedby": note ? noteId : undefined, "aria-invalid": error ? true : undefined })
        : children}
      {note && (
        <p id={noteId} role={error ? "alert" : undefined} className={cn("text-sm", error ? "font-medium text-danger-text" : "text-muted-foreground")}>
          {note}
        </p>
      )}
    </div>
  )
}

export { Field }
