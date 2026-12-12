import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PhoneFrameProps {
  children: ReactNode;
  bleed?: boolean;
}

/**
 * Renders children inside an iPhone 13 (390 × 844) frame from 768 px upwards.
 * On phones (< 768 px), children render directly without any wrapper frame.
 */
export function PhoneFrame({ children, bleed = false }: PhoneFrameProps) {
  return (
    <div className="contents md:mx-auto md:block md:w-fit md:rounded-[59px] md:bg-black md:p-3 md:shadow-[0_8px_32px_#0000001f]">
      <div className="contents md:relative md:flex md:h-[844px] md:w-[390px] md:flex-col md:overflow-hidden md:rounded-[47px] md:bg-background">
        <div
          aria-hidden
          className="relative hidden h-[47px] shrink-0 items-center justify-between px-7 pt-1 md:flex"
        >
          <span className="text-sm font-semibold tabular-nums text-foreground">9:41</span>
          <div className="absolute top-0 left-1/2 h-[32px] w-[160px] -translate-x-1/2 rounded-b-[20px] bg-black" />
        </div>

        <div
          className={cn(
            "contents md:block md:flex-1",
            bleed
              ? "md:min-h-0 md:overflow-hidden"
              : "md:no-scrollbar md:overflow-y-auto md:px-4 md:pt-2 md:pb-8",
          )}
        >
          {children}
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute bottom-2 left-1/2 z-10 hidden h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-foreground/80 md:block"
        />
      </div>
    </div>
  );
}
