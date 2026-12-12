"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * A centred dialog with a title, a scrolling body and an optional footer. It replaced the Vaul bottom sheet
 * (docs/DECISIONS.md, 2026-12-02): the product is a website, and a sheet rising from the bottom read as a phone app,
 * on desktop and on the mobile site alike. The name stays so the screens that use it did not change.
 */
/** Surface classes, shared with the design reference page so the static preview cannot drift. */
export const sheetSurfaceClass =
  "flex max-h-[88vh] w-[min(32rem,calc(100%-2rem))] flex-col rounded-xl border border-separator bg-card text-card-foreground shadow-[0_8px_32px_#0000001f] outline-none"

function Sheet(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root {...props} />
}
const SheetTrigger = DialogPrimitive.Trigger
const SheetClose = DialogPrimitive.Close

function SheetContent({ className, children, ...props }: DialogPrimitive.Popup.Props) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
      <DialogPrimitive.Popup
        data-slot="sheet-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 transition-[opacity,transform] duration-150 ease-out data-[ending-style]:scale-[0.98] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.98] data-[starting-style]:opacity-0 motion-reduce:transition-none",
          sheetSurfaceClass,
          className
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}

function SheetHeader({ title, description, className }: { title: React.ReactNode; description?: React.ReactNode; className?: string }) {
  return (
    <div data-slot="sheet-header" className={cn("px-5 pt-5", className)}>
      <div className="flex items-center justify-between gap-4">
        <DialogPrimitive.Title className="text-h2">{title}</DialogPrimitive.Title>
        <DialogPrimitive.Close className="flex size-11 items-center justify-center rounded-full bg-muted ui-hover:bg-separator ui-focus:ring-2 ui-focus:ring-ring" aria-label="Închide">
          <X className="size-4" />
        </DialogPrimitive.Close>
      </div>
      {description ? <DialogPrimitive.Description className="pt-1 text-sm text-muted-foreground">{description}</DialogPrimitive.Description> : null}
    </div>
  )
}

function SheetBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="sheet-body" className={cn("flex-1 overflow-y-auto px-5 py-4", className)} {...props} />
}

function SheetFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="sheet-footer" className={cn("border-t border-separator p-5", className)} {...props} />
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetBody, SheetFooter }
