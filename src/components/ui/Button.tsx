import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./Icon";

type Variant = "primary" | "secondary" | "danger" | "ghost" | "dashed";

const VARIANTS: Record<Variant, string> = {
  primary: "border-0 bg-accent text-white hover:bg-accent-hover",
  secondary: "border border-line-input bg-surface text-ink",
  danger: "border border-danger-line bg-surface text-danger",
  ghost: "border-0 bg-transparent text-accent",
  dashed: "border border-dashed border-line-dash bg-transparent text-accent",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: "sm" | "md";
};

export function Button({ variant = "primary", size = "md", className, type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 font-semibold disabled:cursor-not-allowed disabled:opacity-50",
        size === "md" ? "min-h-11 rounded-[10px] px-[18px] text-[15px]" : "min-h-[38px] rounded-lg px-3 text-sm",
        VARIANTS[variant],
        className,
      )}
      {...rest}
    />
  );
}

/** The rounded "+ Add new …" button that sits in page headers. */
export function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-3xl border-0 bg-accent pr-5 pl-4 text-[15px] font-semibold text-white hover:bg-accent-hover"
    >
      <Icon name="plus" strokeWidth={2.2} />
      {children}
    </button>
  );
}

/** Large outlined circle-plus used at the end of lists and in add-tiles. */
export function CirclePlus({ size = 52 }: { size?: 52 | 56 }) {
  return (
    <span
      className="flex items-center justify-center rounded-full border-2 border-accent text-accent"
      style={{ width: size, height: size }}
    >
      <Icon name="plus" size={size === 56 ? 24 : 22} strokeWidth={2.2} />
    </span>
  );
}

export function IconButton({
  label,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn("flex flex-none cursor-pointer items-center justify-center border-0", className)}
      {...rest}
    >
      {children}
    </button>
  );
}
