import { QrCode } from "lucide-react";

/** Animated QR viewfinder frame shared by ticket and friend scanners. */
export function ScanViewfinder() {
  return (
    <>
      <style>{`
        @keyframes scan {
          from { top: 10%; }
          to { top: 90%; }
        }
      `}</style>

      <div className="relative mx-auto flex aspect-square w-full max-w-[260px] items-center justify-center overflow-hidden rounded-2xl bg-foreground/90">
        <span
          aria-hidden
          className="pointer-events-none absolute top-4 left-4 size-7 rounded-tl-md border-t-[3px] border-l-[3px] border-white"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-4 right-4 size-7 rounded-tr-md border-t-[3px] border-r-[3px] border-white"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-4 left-4 size-7 rounded-bl-md border-b-[3px] border-l-[3px] border-white"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute right-4 bottom-4 size-7 rounded-br-md border-r-[3px] border-b-[3px] border-white"
        />

        <QrCode className="size-16 text-background/60" aria-hidden />

        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-4 h-0.5 bg-primary animate-[scan_1.6s_ease-in-out_infinite_alternate] motion-reduce:top-1/2 motion-reduce:animate-none"
        />
      </div>
    </>
  );
}
