"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Avatar } from "../ui/Avatar";
import { MenuLogo } from "./Logo";

export const navItemBase = "flex min-h-[42px] items-center rounded-lg px-3 text-[15px] no-underline";
export const navItemIdle = "font-medium text-ink-2 hover:bg-seg";
export const navItemActive = "bg-accent-soft font-semibold text-accent";

type User = { name: string; role: string; initials?: string; client?: boolean };

/** The side menu used by every role: logo, who is logged in, nav, then the footer. */
export function SidebarFrame({ home, user, children }: { home: string; user: User; children: ReactNode }) {
  return (
    <aside className="box-border flex max-w-full flex-[1_1_232px] flex-col gap-5 border-r border-line bg-surface px-3.5 py-5">
      <MenuLogo home={home} />
      <div className="flex items-center gap-3 px-2 py-1">
        {user.client ? (
          <span className="flex size-11 flex-none items-center justify-center rounded-full bg-violet-deep text-base font-bold text-lime">
            {user.initials}
          </span>
        ) : (
          <Avatar name={user.name} size={44} />
        )}
        <span className="flex min-w-0 flex-col leading-[1.2]">
          <span className="truncate text-base font-bold">{user.name}</span>
          <span className="truncate text-[13px] text-muted">{user.role}</span>
        </span>
      </div>
      {children}
    </aside>
  );
}

export function SidebarNav({ children }: { children: ReactNode }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-0.5">
      {children}
    </nav>
  );
}

export function NavLink({
  href,
  active,
  children,
  className,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(navItemBase, "justify-between", active ? navItemActive : navItemIdle, className)}
    >
      {children}
    </Link>
  );
}

export function SubNav({ children }: { children: ReactNode }) {
  return <div className="mt-0.5 mb-1.5 ml-3 flex flex-col gap-px border-l-2 border-line pl-2.5">{children}</div>;
}

/** Bottom of the menu: role-specific links, then Log out. */
export function SidebarFooter({ children }: { children?: ReactNode }) {
  return (
    <div className="mt-auto flex flex-col gap-0.5 border-t border-line pt-3">
      {children}
      <Link
        href="/logout"
        className={cn(navItemBase, "text-sm font-medium text-muted hover:bg-seg")}
      >
        Log out
      </Link>
    </div>
  );
}
