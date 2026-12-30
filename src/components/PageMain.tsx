import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** The content column next to the sidebar. */
export function PageMain({
  children,
  maxWidth = 1180,
  className,
}: {
  children: ReactNode;
  maxWidth?: 1100 | 1180;
  className?: string;
}) {
  return (
    <main
      className={cn("box-border flex min-w-0 flex-[999_1_560px] flex-col gap-[22px] px-10 pt-8 pb-12", className)}
      style={{ maxWidth }}
    >
      {children}
    </main>
  );
}
