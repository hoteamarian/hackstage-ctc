import type { ReactNode } from "react";

/**
 * A phone drawn around live content (after the frame of the eps presentation page): 390 × 844, black bezel.
 * No iframe, so what runs inside reads the same store as the page around it.
 */
export function PhoneFrame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="aspect-[390/844] h-full max-h-[844px] max-w-full overflow-hidden rounded-[3rem] border-[10px] border-black bg-black">
      <div role="region" aria-label={label} className="flex h-full w-full flex-col overflow-hidden rounded-[2.4rem] bg-background">
        <div className="h-7 shrink-0" aria-hidden />
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
