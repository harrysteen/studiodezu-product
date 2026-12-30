import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Tone =
  | "neutral"
  | "grey"
  | "accent"
  | "success"
  | "danger"
  | "warn"
  | "amber"
  | "info"
  | "violet"
  | "pink"
  | "slate"
  | "olive";

const TONES: Record<Tone, string> = {
  neutral: "bg-chip text-ink-3",
  grey: "bg-line-soft text-subtle",
  accent: "bg-lime-soft text-violet-deep",
  success: "bg-success-soft text-success",
  danger: "bg-danger-soft text-danger",
  warn: "bg-warn-soft text-warn",
  amber: "bg-amber-soft text-amber",
  info: "bg-info-soft text-info",
  violet: "bg-violet-soft text-violet",
  pink: "bg-[#fbe6f1] text-[#a3156b]",
  slate: "bg-[#e8ecf1] text-[#334155]",
  olive: "bg-[#ecf5dc] text-[#3f6212]",
};

type Props = {
  tone?: Tone;
  children: ReactNode;
  className?: string;
  dot?: string;
  size?: "xs" | "sm";
};

/** Rounded status / category chip. */
export function Pill({ tone = "neutral", children, className, dot, size = "sm" }: Props) {
  return (
    <span
      className={cn(
        "inline-flex flex-none items-center gap-1.5 rounded-full font-semibold whitespace-nowrap",
        size === "xs" ? "px-[7px] py-px text-[11px]" : "px-2.5 py-0.5 text-[12.5px]",
        TONES[tone],
        className,
      )}
    >
      {dot && <span className="size-[7px] rounded-full" style={{ background: dot }} />}
      {children}
    </span>
  );
}
