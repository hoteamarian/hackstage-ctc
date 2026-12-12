"use client";

import { Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Opens the fan's app in a window the size of a phone, beside the organizer's page: the two follow the same night,
 * minute for minute (src/sync/festival-channel.ts). Where windows are blocked, the link opens it in a tab.
 */
export function OpenFanApp({ className }: { className?: string }) {
  return (
    <a
      href="/app/harta"
      target="nibiru-fan"
      onClick={(e) => {
        const opened = window.open("/app/harta", "nibiru-fan", "popup,width=420,height=860");
        if (opened) e.preventDefault();
      }}
      className={cn(
        "inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-[15px] font-medium text-foreground transition-colors duration-150 ui-hover:bg-muted ui-focus:ring-2 ui-focus:ring-ring",
        className,
      )}
    >
      <Smartphone className="size-4" aria-hidden />
      Aplicația fanului
    </a>
  );
}
