import { cn } from "@/lib/utils";

interface PageTitleProps {
  title: string;
  highlight?: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export function PageTitle({
  title,
  highlight,
  subtitle,
  action,
  className,
}: PageTitleProps) {
  const idx = highlight ? title.indexOf(highlight) : -1;
  const markClass = "bg-primary px-1.5 text-foreground box-decoration-clone";

  const content =
    highlight && idx !== -1 ? (
      <>
        {title.slice(0, idx)}
        <mark className={markClass}>{highlight}</mark>
        {title.slice(idx + highlight.length)}
      </>
    ) : (
      <mark className={markClass}>{title}</mark>
    );

  return (
    <div className={cn("flex items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        <h1 className="text-h1">{content}</h1>
        {subtitle ? <p className="mt-2 text-lg text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
