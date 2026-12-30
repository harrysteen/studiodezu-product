import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <p className="m-0 text-sm text-muted">{eyebrow}</p>
        <h1 className="m-0 text-[34px] leading-[1.1] font-bold tracking-[-0.01em]">{title}</h1>
      </div>
      {action}
    </header>
  );
}
