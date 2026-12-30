"use client";

import { useEffect, type FormEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  labelledBy: string;
  maxWidth?: number;
  className?: string;
  children: ReactNode;
};

/** Dimmed overlay with a form dialog, closes on Escape. */
export function Modal({ open, onClose, onSubmit, labelledBy, maxWidth = 560, className, children }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-20 flex items-start justify-center overflow-auto bg-[rgba(21,24,26,0.42)] px-4 py-[6vh]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(e);
        }}
        className={cn("w-full rounded-[18px] border border-line bg-surface shadow-modal", className)}
        style={{ maxWidth }}
      >
        {children}
      </form>
    </div>
  );
}
