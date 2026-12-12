import { cn } from "@/lib/utils";

/** Same width as the header: 480 px on phones, 720 px on tablets, 1200 px on desktop. */
export function PageShell({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[480px] px-4 py-6 md:max-w-[720px] lg:max-w-[1200px] lg:px-5 lg:py-10",
        className,
      )}
    >
      {children}
    </div>
  );
}
