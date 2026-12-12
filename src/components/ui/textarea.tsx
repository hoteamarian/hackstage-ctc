import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-md border border-input bg-background px-4 py-3 text-base text-foreground transition-colors duration-150 outline-none placeholder:text-muted-foreground ui-focus:border-ring ui-focus:ring-2 ui-focus:ring-ring disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-danger-text aria-invalid:ring-2 aria-invalid:ring-danger-text",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
