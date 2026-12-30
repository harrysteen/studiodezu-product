"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { CLIENT_PROJECTS, CLIENT_USER, useClient } from "@/lib/client";
import { MenuLogo } from "./Logo";
import { ICONS, SettingsMenu, type SettingsItem } from "./SettingsMenu";
import { NavLink, SidebarNav, SubNav } from "./SidebarFrame";

const SETTINGS: SettingsItem[] = [
  { href: "/client/profile", label: "My profile", icon: ICONS.profile },
  { href: "/client/support", label: "Help and support", icon: ICONS.help },
];

const AFTER = [
  { href: "/client/team", label: "Team" },
  { href: "/client/calendar", label: "Calendar" },
  { href: "/client/finance", label: "Finance" },
  { href: "/client/feedback", label: "Feedback" },
];

export function ClientSidebar() {
  const pathname = usePathname();
  const { waitingCount } = useClient();
  const onProjects = pathname.startsWith("/client/projects");
  const onProfile = pathname === "/client/profile";

  return (
    <aside className="box-border flex max-w-full flex-[1_1_232px] flex-col gap-5 border-r border-line bg-surface px-4 py-6">
      <MenuLogo home="/client" />
      <Link
        href="/client/profile"
        aria-current={onProfile ? "page" : undefined}
        className={cn("flex items-center gap-3 rounded-[10px] px-2 py-1.5 text-ink no-underline", onProfile ? "bg-accent-soft" : "hover:bg-seg")}
      >
        <span className="flex size-11 flex-none items-center justify-center rounded-full bg-violet-deep text-base font-bold text-lime">{CLIENT_USER.initials}</span>
        <span className="flex min-w-0 flex-col leading-[1.2]">
          <span className="truncate text-base font-bold">{CLIENT_USER.name}</span>
          <span className="truncate text-[13px] text-muted">{CLIENT_USER.company}</span>
        </span>
      </Link>

      <SidebarNav>
        <NavLink href="/client" active={pathname === "/client" || pathname === "/client/welcome"}>Overview</NavLink>
        <span className={cn("flex min-h-[42px] items-center px-3 text-[15px] font-semibold", onProjects ? "text-accent" : "text-ink-2")}>Projects</span>
        <SubNav>
          {Object.entries(CLIENT_PROJECTS).map(([k, p]) => {
            const on = pathname.startsWith(p.href);
            return (
              <Link
                key={k}
                href={p.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex min-h-[38px] items-center justify-between rounded-md px-2.5 text-sm no-underline",
                  on ? "bg-accent-soft font-bold text-accent" : "font-medium text-ink-2 hover:bg-seg",
                )}
              >
                {p.short}
                {k === "web" && waitingCount > 0 && <span className="size-2 rounded-full bg-warn" aria-label="Waiting on you" />}
              </Link>
            );
          })}
        </SubNav>
        {AFTER.map((n) => (
          <NavLink key={n.href} href={n.href} active={pathname.startsWith(n.href)}>{n.label}</NavLink>
        ))}
      </SidebarNav>

      <SettingsMenu items={SETTINGS} className="mt-auto" />
    </aside>
  );
}
