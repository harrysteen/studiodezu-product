import { cn } from "@/lib/cn";

type Props = {
  pct: number;
  height?: 5 | 6 | 10;
  className?: string;
};

export function ProgressBar({ pct, height = 6, className }: Props) {
  return (
    <div
      className={cn("overflow-hidden rounded-full bg-track", className)}
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
    </div>
  );
}
