"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { today } from "@/lib/dates";
import { useDesigner } from "@/lib/designer";
import { MenuLogo } from "./Logo";
import { ICONS, SettingsMenu, type SettingsItem } from "./SettingsMenu";
import { NavLink, SidebarNav } from "./SidebarFrame";

const NAV = [
  { href: "/designer", label: "Overview" },
  { href: "/designer/tasks", label: "My tasks" },
  { href: "/designer/projects", label: "Projects" },
  { href: "/designer/calendar", label: "Calendar" },
  { href: "/designer/reviews", label: "Reviews" },
  { href: "/designer/docs", label: "Docs and resources" },
  { href: "/designer/hr", label: "HR" },
  { href: "/designer/admin", label: "Admin" },
];

const SETTINGS: SettingsItem[] = [
  { href: "/designer/profile", label: "My profile", icon: ICONS.profile },
  { href: "/designer/account", label: "Account and privacy", icon: ICONS.lock },
  { href: "/designer/support", label: "Help and support", icon: ICONS.help },
];

export function DesignerAvatar({ size = 44 }: { size?: number }) {
  const { profile, themeColor, shownName } = useDesigner();
  if (profile.photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={profile.photo} alt="" className="flex-none rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span
      className="flex flex-none items-center justify-center rounded-full font-bold text-white"
      style={{ width: size, height: size, background: themeColor, fontSize: Math.round(size * 0.38) }}
    >
      {(shownName[0] || "S").toUpperCase()}
    </span>
  );
}

export function DesignerSidebar() {
  const pathname = usePathname();
  const { tasks, reviews, shownName } = useDesigner();
  const t = today();
  const late = tasks.filter((x) => x.status !== "Done" && x.due < t).length;
  const toAct = reviews.filter((r) => r.type === "act").length;
  const badges: Record<string, number> = { "/designer/tasks": late, "/designer/reviews": toAct, "/designer/docs": 2 };
  const onProfile = pathname === "/designer/profile";

  return (
    <aside className="box-border flex max-w-full flex-[1_1_232px] flex-col gap-6 border-r border-line bg-surface px-4 py-6">
      <MenuLogo home="/designer" />
      <Link
        href="/designer/profile"
        title="Edit my profile"
        aria-current={onProfile ? "page" : undefined}
        className={cn("flex items-center gap-3 rounded-[10px] px-2 py-1.5 text-ink no-underline", onProfile ? "bg-accent-soft" : "hover:bg-seg")}
      >
        <DesignerAvatar />
        <span className="flex min-w-0 flex-col leading-[1.2]">
          <span className="truncate text-base font-bold">{shownName}</span>
          <span className="truncate text-[13px] text-muted">UI/UX designer · My profile</span>
        </span>
      </Link>

      <SidebarNav>
        {NAV.map((n) => {
          const active = n.href === "/designer" ? pathname === "/designer" : pathname.startsWith(n.href);
          const b = badges[n.href];
          return (
            <NavLink key={n.href} href={n.href} active={active}>
              {n.label}
              {b ? <span className="rounded-[10px] bg-danger-soft px-[7px] py-px text-[11.5px] font-bold text-danger">{b}</span> : null}
            </NavLink>
          );
        })}
      </SidebarNav>

      <div className="mt-auto flex flex-col gap-1 rounded-xl bg-seg p-3">
        <span className="text-xs font-bold text-muted">Need help?</span>
        <span className="text-[13px] leading-[1.4] text-ink-2">Ask your project lead first. For HR or admin, use the HR tab.</span>
      </div>

      <SettingsMenu items={SETTINGS} />
    </aside>
  );
}
