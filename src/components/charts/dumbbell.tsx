/**
 * Two values per row, before and after, as two dots joined by a line (docs/DASHBOARD.md, "Minute în roșu"): the
 * context's dot gray, the story's in the text color, the figures printed at the end of each row so nothing depends on
 * reading the dots. Rows keep the order given.
 */
export interface DumbbellRow {
  label: string;
  context: number;
  story: number;
}

export function Dumbbell({
  rows,
  max,
  format,
  contextName,
  storyName,
  title,
  subtitle,
}: {
  rows: readonly DumbbellRow[];
  max: number;
  format: (v: number) => string;
  contextName: string;
  storyName: string;
  title: string;
  /** The measure and its unit, under the title. */
  subtitle?: string;
}) {
  const at = (v: number) => `${(Math.min(max, Math.max(0, v)) / Math.max(max, 1e-9)) * 100}%`;
  return (
    <figure>
      <figcaption className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <span>
          <span className="block font-semibold">{title}</span>
          {subtitle && <span className="mt-0.5 block text-sm text-muted-foreground">{subtitle}</span>}
        </span>
        <span className="flex gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-full" style={{ background: "var(--chart-context)" }} />
            {contextName}
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-full bg-foreground" />
            {storyName}
          </span>
        </span>
      </figcaption>
      <ul className="mt-3 space-y-2.5">
        {rows.map((r) => {
          const lo = Math.min(r.context, r.story);
          const hi = Math.max(r.context, r.story);
          return (
            <li key={r.label} className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)_auto] items-center gap-3 text-sm sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto]">
              <span className="truncate">{r.label}</span>
              <span aria-hidden className="relative h-4">
                <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-separator" />
                <span className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-foreground/40" style={{ left: at(lo), width: `calc(${at(hi)} - ${at(lo)})` }} />
                <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-background" style={{ left: at(r.context), background: "var(--chart-context)" }} />
                <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground ring-2 ring-background" style={{ left: at(r.story) }} />
              </span>
              <span className="whitespace-nowrap text-right tabular-nums">
                <span className="text-muted-foreground">{format(r.context)}</span> → <span className="font-semibold">{format(r.story)}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
