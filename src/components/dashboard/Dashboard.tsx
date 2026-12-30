"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { CURRENT_USER } from "@/lib/people";
import { useStore } from "@/lib/store";
import { daysBetween, fmtWeekday, today, ymd } from "@/lib/dates";
import { PageMain } from "../PageMain";
import { Icon } from "../ui/Icon";
import { Segmented } from "../ui/Segmented";
import { SrOnly } from "../ui/Field";
import { SalaryBanner } from "./SalaryBanner";
import { DashboardProjects } from "./DashboardProjects";

// Sample figures until Finance is wired up.
const REVENUE = { USD: "$909", INR: "₹80,000" } as const;

function greeting(h: number) {
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export function Dashboard() {
  const { tasks, setTasks, projects } = useStore();
  const [cur, setCur] = useState<"USD" | "INR">("INR");
  const [range, setRange] = useState<"today" | "week">("today");
  const [menuOpen, setMenuOpen] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => setNow(new Date()), []);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenuOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuOpen]);

  const t0 = today();
  const weekEnd = (() => {
    const d = new Date();
    d.setDate(d.getDate() + (6 - ((d.getDay() + 6) % 7)));
    return ymd(d);
  })();
  const shownTasks = tasks
    .filter((t) => t.who === CURRENT_USER.name)
    .filter((t) => (range === "today" ? t.due <= t0 : t.due <= weekEnd))
    .filter((t) => !t.done || t.due >= t0)
    .sort((a, b) => (a.due < b.due ? -1 : 1));

  const current = projects.filter((p) => p.tab === "current");
  const atRisk = current.filter((p) => p.health === "At risk").length;
  const waiting = current.filter((p) => p.health === "Waiting on client").length;

  return (
    <PageMain className="gap-7">
      <header className="flex flex-col gap-1">
        <p className="m-0 text-sm text-muted">
          {now?.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) ?? " "}
        </p>
        <h1 className="m-0 text-[34px] leading-[1.1] font-bold tracking-[-0.01em]">
          {greeting(now?.getHours() ?? 9)}, {CURRENT_USER.name}
        </h1>
      </header>

      <SalaryBanner />

      <section aria-label="At a glance" className="flex flex-wrap items-stretch gap-4">
        <div className="flex min-w-0 flex-[2_1_300px] flex-col gap-3.5 rounded-2xl border border-line bg-surface px-[22px] py-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-sm font-semibold text-muted">Revenue</span>
            <div className="flex items-center gap-2">
              <label>
                <SrOnly>Date range</SrOnly>
                <select className="min-h-9 rounded-lg border border-line-input bg-surface px-2.5 text-sm font-medium">
                  <option>This week</option>
                  <option>This month</option>
                  <option>Last month</option>
                  <option>This quarter</option>
                </select>
              </label>
              <Segmented
                label="Currency"
                value={cur}
                onChange={setCur}
                options={[
                  { value: "USD", label: "USD" },
                  { value: "INR", label: "INR" },
                ]}
              />
            </div>
          </div>
          <span className="text-[44px] leading-none font-bold tracking-[-0.02em] text-danger">{REVENUE[cur]}</span>
          <span className="text-[13px] text-muted">
            Received this week ·{" "}
            <Link href="/ceo/finance" className="font-semibold text-accent no-underline">
              Finance
            </Link>
          </span>
        </div>

        <Link
          href="/ceo/projects"
          className="flex min-w-0 flex-[1_1_170px] flex-col justify-between gap-3.5 rounded-2xl border border-line bg-surface px-[22px] py-5 text-ink no-underline"
        >
          <span className="text-sm font-semibold text-muted">Active projects</span>
          <span className="text-[44px] leading-none font-bold">{current.length}</span>
          <span className="text-[13px] font-semibold text-danger">
            {atRisk} at risk · {waiting} waiting on client
          </span>
        </Link>

        <div className="relative flex flex-[0_1_auto] items-center gap-3" ref={menuRef}>
          <Link
            href="/ceo/calendar"
            aria-label="My calendar"
            className="flex size-[72px] items-center justify-center rounded-full bg-surface text-ink no-underline"
          >
            <Icon name="calendar" size={28} />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Add new"
            aria-expanded={menuOpen}
            className="flex size-[72px] cursor-pointer items-center justify-center rounded-full border-0 bg-accent text-white hover:bg-accent-hover"
          >
            <Icon name="plus" size={28} strokeWidth={2.2} />
          </button>
          {menuOpen && (
            <div
              role="menu"
              className="absolute top-[82px] right-0 z-[5] flex w-[230px] flex-col rounded-xl bg-surface p-1.5 shadow-pop"
            >
              {[
                ["/ceo/tasks?new=1", "Add new task"],
                ["/ceo/projects?new=1", "Add new project"],
                ["/ceo/finance", "Record a payment"],
                ["/ceo/sales", "Log a new lead"],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  role="menuitem"
                  href={href}
                  className="flex min-h-11 items-center rounded-lg px-3 text-[15px] font-medium text-ink no-underline hover:bg-seg"
                >
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface px-[22px] py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 text-xl font-bold">My tasks</h2>
          <Segmented
            label="Task range"
            value={range}
            onChange={setRange}
            options={[
              { value: "today", label: "Today" },
              { value: "week", label: "This week" },
            ]}
          />
        </div>
        <div className="flex flex-col">
          {shownTasks.length === 0 && <p className="py-4 text-[15px] text-muted">Nothing due. Enjoy the quiet.</p>}
          {shownTasks.map((t) => {
            const overdue = !t.done && t.due < t0;
            const urgent = !t.done && (overdue || (t.pri === "High" && t.due === t0));
            const dueLabel = t.due === t0 ? "Today" : overdue ? "Overdue" : fmtWeekday(t.due);
            return (
              <label key={t.id} className="flex min-h-[52px] cursor-pointer items-center gap-3.5 border-b border-line-soft">
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() => setTasks((all) => all.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                  className="m-0 size-5 flex-none accent-accent"
                />
                <span className={cn("min-w-0 flex-1 text-[15px] font-medium", t.done && "text-faint line-through")}>
                  {t.name}
                </span>
                <span className="flex-none rounded-full bg-chip px-2.5 py-0.5 text-[12.5px] font-semibold text-subtle">
                  {t.cat}
                </span>
                <span
                  className={cn(
                    "w-[76px] flex-none text-right text-[13px]",
                    urgent ? "font-semibold text-danger" : "text-muted",
                  )}
                  title={overdue ? `${daysBetween(t.due, t0)} days overdue` : undefined}
                >
                  {dueLabel}
                </span>
              </label>
            );
          })}
        </div>
        <Link href="/ceo/tasks" className="self-start py-1.5 text-sm font-semibold text-accent no-underline">
          All tasks
        </Link>
      </section>

      <DashboardProjects />
    </PageMain>
  );
}
