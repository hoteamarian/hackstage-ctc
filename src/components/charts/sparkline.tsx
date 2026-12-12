/**
 * A small line of one value over the last minutes, for a table row (docs/DASHBOARD.md, "Zone"). No axes: the row's
 * own figures carry the values, and the line only shows the shape. The threshold, when given, is a dashed hairline.
 */
export function Sparkline({ values, max = 1, threshold, label }: { values: readonly (number | null)[]; max?: number; threshold?: number; label: string }) {
  const W = 100;
  const H = 24;
  const n = values.length;
  const x = (i: number) => (n <= 1 ? W : (i / (n - 1)) * W);
  const y = (v: number) => H - 2 - (Math.min(max, Math.max(0, v)) / max) * (H - 4);
  let d = "";
  values.forEach((v, i) => {
    if (v === null) return;
    d += `${d && values[i - 1] !== null ? "L" : "M"}${x(i).toFixed(2)},${y(v).toFixed(2)}`;
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={label} className="h-6 w-full overflow-visible">
      {threshold !== undefined && (
        <line x1={0} x2={W} y1={y(threshold)} y2={y(threshold)} stroke="var(--chart-context)" strokeWidth={1} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
      )}
      <path d={d} fill="none" stroke="var(--foreground)" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
