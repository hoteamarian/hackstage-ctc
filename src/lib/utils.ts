import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Class merge helper (replaces the `cn` package used in eps). The custom type scale
 * (text-display, text-h1..h3, text-small; globals.css) is registered as font-size,
 * so cn("text-h2", "text-muted-foreground") keeps both classes.
 */
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["display", "h1", "h2", "h3", "small"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
