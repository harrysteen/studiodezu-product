"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SegmentedOption<T extends string> = {
  value: T;
  label: ReactNode;
  count?: number;
};

type Props<T extends string> = {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (v: T) => void;
  size?: "sm" | "md";
  /** Track colour: the dashboard uses the lighter track inside cards, the darker one on the canvas. */
  track?: "light" | "dark";
  className?: string;
};

/** Pill-in-a-track toggle group used across the app (currency, ranges, views). */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  size = "sm",
  track = "light",
  className,
}: Props<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex flex-wrap p-[3px]",
        size === "md" ? "rounded-[10px]" : "rounded-lg",
        track === "light" ? "bg-seg" : "bg-seg-2",
        className,
      )}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex flex-none cursor-pointer items-center gap-1.5 border-0 px-3",
              size === "md" ? "min-h-9 rounded-lg px-3.5 text-sm" : "min-h-8 rounded-md text-[13.5px]",
              on ? "bg-surface font-semibold shadow-seg" : "bg-transparent font-medium text-subtle",
            )}
          >
            {o.label}
            {o.count !== undefined && <span className="text-xs font-medium text-muted">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
