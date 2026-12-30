"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { navItemBase } from "./SidebarFrame";

export const ICONS = {
  profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14" /><path d="M12 17.5h.01" /></>,
};

export type SettingsItem = { href: string; label: string; icon: ReactNode };

function Svg({ children, size = 16 }: { children: ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

/** The folding Settings group at the foot of the side menu, ending in Log out. */
export function SettingsMenu({ items, className }: { items: SettingsItem[]; className?: string }) {
  const pathname = usePathname();
  const SETTINGS = items;
  const inSettings = items.some((s) => pathname === s.href);
  return (
      <details open={inSettings || undefined} className={cn("group border-t border-line pt-2.5", className)}>
        <summary className={cn(navItemBase, "cursor-pointer list-none justify-between hover:bg-seg [&::-webkit-details-marker]:hidden", inSettings ? "font-bold text-accent" : "font-medium text-ink-2")}>
          <span className="inline-flex items-center gap-2.5">
            <Svg size={18}>
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </Svg>
            Settings
          </span>
          <span className="transition-transform group-open:rotate-180">
            <Svg><path d="M6 9l6 6 6-6" /></Svg>
          </span>
        </summary>
        <div className="mt-1 ml-3 flex flex-col gap-px border-l-2 border-line pl-2.5">
          {SETTINGS.map((s) => {
            const on = pathname === s.href;
            return (
              <Link
                key={s.href}
                href={s.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex min-h-[38px] items-center gap-2.5 rounded-md px-2.5 text-sm no-underline",
                  on ? "bg-accent-soft font-bold text-accent" : "font-medium text-ink-2 hover:bg-seg",
                )}
              >
                <Svg>{s.icon}</Svg>
                {s.label}
              </Link>
            );
          })}
          <Link
            href="/logout"
            className="flex min-h-[38px] items-center gap-2.5 rounded-md px-2.5 text-sm font-medium text-danger no-underline hover:bg-danger-faint"
          >
            <Svg><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 17l-5-5 5-5M5 12h11" /></Svg>
            Log out
          </Link>
        </div>
      </details>
  );
}
