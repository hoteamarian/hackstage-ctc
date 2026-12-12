import { RoleSwitch } from "./role-switch";

/**
 * The one place that says the app runs on fictive data (docs/DESIGN.md §8), and the switch between the demo's two
 * sides, the organizer and the fan. Nothing else is labelled demo.
 */
export function DemoBand() {
  return (
    <div role="note" className="flex h-[var(--demo-band-h)] items-center justify-between gap-3 bg-surface px-4 text-xs text-muted-foreground print:hidden">
      <p className="min-w-0 truncate">Demo HACKSTAGE cu date fictive</p>
      <RoleSwitch />
    </div>
  );
}
