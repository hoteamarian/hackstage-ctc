import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Buttons (DESIGN.md §8). One `default` (pink) per screen, for the main action.
 * Hover only on devices with hover; focus ring on keyboard focus; pressed = scale(.98).
 * States can be forced for the reference page with data-force="hover focus active".
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent bg-clip-padding text-[15px] font-semibold whitespace-nowrap transition-[background-color,color,border-color,transform,opacity] duration-150 ease-out-quart outline-none select-none ui-focus:ring-2 ui-focus:ring-ring ui-focus:ring-offset-2 ui-focus:ring-offset-background ui-active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-busy:pointer-events-none aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Primary: pink, black text (11.2:1). Only for the main action on a screen.
        default: "bg-primary text-primary-foreground ui-hover:bg-primary/85",
        // Secondary & outline: white pill with crisp 2px foreground border (template slide-19).
        outline: "border-2 border-foreground bg-background text-foreground ui-hover:bg-muted",
        secondary: "border-2 border-foreground bg-background text-foreground ui-hover:bg-muted",
        ghost: "text-foreground ui-hover:bg-muted",
        destructive: "bg-danger text-danger-foreground ui-hover:bg-danger/90",
        link: "rounded-sm px-0 text-foreground underline underline-offset-4 ui-hover:text-muted-foreground",
      },
      size: {
        default: "h-11 px-5",
        lg: "h-12 px-6",
        pill: "h-12 px-6",
        "pill-sm": "h-11 px-5",
        // Dense sizes for the organizer on desktop. Not for touch screens.
        sm: "h-9 px-4 text-sm",
        xs: "h-7 px-3 text-xs",
        icon: "size-11 px-0",
        "icon-lg": "size-12 px-0",
        "icon-sm": "size-9 px-0",
        "icon-xs": "size-7 px-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Shows a spinner, disables the button and sets aria-busy. */
    loading?: boolean
    "data-force"?: string
  }

function Button({ className, variant = "default", size = "default", loading = false, disabled, children, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : null}
      {children}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
