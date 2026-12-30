"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CURRENT_USER } from "@/lib/people";
import { TAB_LABEL, type ProjectTab } from "@/lib/projects";
import { useStore } from "@/lib/store";
import { CATEGORY_STYLE, TASK_CATEGORIES } from "@/lib/tasks";
import { Icon } from "./ui/Icon";

const NAV: { href: string; label: string }[] = [
  { href: "/", label: "Dashboard" },
  { href: "/tasks", label: "My tasks" },
  { href: "/calendar", label: "Calendar" },
  { href: "/projects", label: "Projects" },
  { href: "/team", label: "Team" },
  { href: "/finance", label: "Finance" },
  { href: "/sales", label: "Sales" },
  { href: "/marketing", label: "Marketing" },
  { href: "/internal", label: "Internal" },
  { href: "/compliance", label: "Taxes and compliance" },
  { href: "/admin", label: "Admin" },
];

const itemBase = "flex min-h-[42px] items-center rounded-lg px-3 text-[15px] no-underline";
const itemIdle = "font-medium text-ink-2 hover:bg-canvas";
const subBase = "flex min-h-[38px] items-center justify-between rounded-md px-2.5 text-left text-sm no-underline";

function SubNav({ children }: { children: ReactNode }) {
  return <div className="mt-0.5 mb-1.5 ml-3 flex flex-col gap-px border-l-2 border-line pl-2.5">{children}</div>;
}

export function Sidebar() {
  const pathname = usePathname();
  const params = useSearchParams();
  const { tasks, projects } = useStore();

  const openTasks = tasks.filter((t) => !t.done);
  const onTasks = pathname.startsWith("/tasks");
  const onProjects = pathname.startsWith("/projects");
  const projectSlug = pathname.match(/^\/projects\/([^/]+)/)?.[1];
  const detailProject = projectSlug ? projects.find((p) => p.slug === projectSlug) : undefined;
  const activeCat = params.get("cat");
  const activeTab = (params.get("tab") as ProjectTab) || "current";
  const complianceDue = openTasks.some((t) => t.cat === "Compliance" && t.pri === "High");

  return (
    <aside className="box-border flex max-w-full flex-[1_1_232px] flex-col gap-6 border-r border-line bg-surface px-4 py-6">
      <div className="flex items-center gap-3 px-2 py-1">
        <span className="flex size-11 flex-none items-center justify-center rounded-full bg-ink text-[17px] font-bold text-white">
          {CURRENT_USER.name[0]}
        </span>
        <span className="flex flex-col leading-[1.2]">
          <span className="text-base font-bold">{CURRENT_USER.name}</span>
          <span className="text-[13px] text-muted">{CURRENT_USER.role}</span>
        </span>
      </div>

      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {NAV.map((item) => {
          const exact = pathname === item.href;
          const section = item.href !== "/" && pathname.startsWith(item.href);

          if (item.href === "/tasks") {
            return (
              <div key={item.href} className="contents">
                <Link
                  href="/tasks"
                  aria-current={onTasks && !activeCat ? "page" : undefined}
                  className={cn(
                    itemBase,
                    "justify-between",
                    onTasks ? "font-bold text-accent" : itemIdle,
                    onTasks && !activeCat && pathname === "/tasks" && "bg-accent-soft",
                  )}
                >
                  {item.label}
                  <span className={cn("text-xs", onTasks ? "font-semibold" : "text-muted")}>{openTasks.length}</span>
                </Link>
                {onTasks && (
                  <SubNav>
                    {TASK_CATEGORIES.map((c) => {
                      const on = activeCat === c;
                      return (
                        <Link
                          key={c}
                          href={on ? "/tasks" : `/tasks?cat=${c}`}
                          aria-pressed={on}
                          className={cn(subBase, on ? "bg-chip font-bold text-ink" : "font-medium text-ink-2")}
                        >
                          <span className="flex items-center gap-2">
                            <span className="size-2 rounded-[2px]" style={{ background: CATEGORY_STYLE[c].color }} />
                            {c}
                          </span>
                          <span className="text-xs text-muted">{openTasks.filter((t) => t.cat === c).length}</span>
                        </Link>
                      );
                    })}
                    <Link
                      href="/tasks/completed"
                      className={cn(
                        subBase,
                        "justify-start gap-2",
                        pathname === "/tasks/completed" ? "bg-chip font-bold text-ink" : "font-medium text-ink-2",
                      )}
                    >
                      <Icon name="check" size={14} strokeWidth={2.6} />
                      Completed
                    </Link>
                  </SubNav>
                )}
              </div>
            );
          }

          if (item.href === "/projects") {
            const tabs: ProjectTab[] = ["current", "pipeline", "completed"];
            return (
              <div key={item.href} className="contents">
                <Link
                  href="/projects"
                  aria-current={pathname === "/projects" ? "page" : undefined}
                  className={cn(itemBase, onProjects ? "font-bold text-accent" : itemIdle)}
                >
                  {item.label}
                </Link>
                {onProjects && (
                  <SubNav>
                    {tabs.map((t) => {
                      const on = !detailProject && activeTab === t;
                      return (
                        <div key={t} className="contents">
                          <Link
                            href={t === "current" ? "/projects" : `/projects?tab=${t}`}
                            aria-pressed={on}
                            className={cn(subBase, on ? "bg-accent-soft font-bold text-accent" : "font-medium text-ink-2")}
                          >
                            {TAB_LABEL[t]}
                            <span className="text-xs font-normal text-muted">
                              {projects.filter((p) => p.tab === t).length}
                            </span>
                          </Link>
                          {detailProject?.tab === t && (
                            <span
                              aria-current="page"
                              className="flex min-h-[34px] items-center gap-2 rounded-md bg-accent-soft pr-2.5 pl-[22px] text-[13.5px] font-bold text-accent"
                            >
                              {detailProject.name}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </SubNav>
                )}
              </div>
            );
          }

          const active = exact || section;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={exact ? "page" : undefined}
              className={cn(
                itemBase,
                "justify-between",
                active ? "bg-accent-soft font-semibold text-accent" : itemIdle,
              )}
            >
              {item.label}
              {item.href === "/compliance" && complianceDue && (
                <span className="size-2 rounded-full bg-danger-dot" aria-label="Something is due" />
              )}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/settings"
        className={cn(itemBase, "mt-auto border-t border-line text-sm font-medium text-muted")}
      >
        Settings
      </Link>
    </aside>
  );
}
