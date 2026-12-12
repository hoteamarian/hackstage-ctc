/** The one place that says the app runs on fictive data (docs/DESIGN.md §8). Nothing else is labelled "demo". */
export function DemoBand() {
  return (
    <div role="note" className="flex h-[var(--demo-band-h)] items-center justify-center bg-surface px-4 text-center text-xs text-muted-foreground print:hidden">
      <p className="truncate">Demo HACKSTAGE cu date fictive</p>
    </div>
  );
}
