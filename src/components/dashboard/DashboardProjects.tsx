"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { fmtShort, monthGrid, today, WEEKDAYS_SHORT } from "@/lib/dates";
import {
  kanbanLanes,
  projectHref,
  projectTeam,
  stageProgress,
  TAB_LABEL,
  type Project,
  type ProjectTab,
} from "@/lib/projects";
import { useStore } from "@/lib/store";
import { AvatarStack } from "../ui/Avatar";
import { SrOnly } from "../ui/Field";
import { ProgressBar } from "../ui/ProgressBar";
import { Segmented } from "../ui/Segmented";

type View = "cards" | "kanban" | "calendar";

/** The dashboard's status chip: health for live work, the sales stage for the pipeline. */
function statusChip(p: Project): { label: string; className: string } {
  if (p.tab === "pipeline") {
    const blue = p.stage === "Proposal sent" || p.stage === "Discovery call" || p.stage === "Negotiation";
    return { label: p.stage, className: blue ? "bg-[#e8edfb] text-info-2" : "bg-chip text-subtle" };
  }
  const map: Record<string, string> = {
    "On track": "bg-accent-soft text-accent-ink",
    "At risk": "bg-[#fde8e4] text-danger",
    "Waiting on client": "bg-amber-soft text-amber",
  };
  return { label: p.health, className: map[p.health] ?? "bg-chip text-subtle" };
}

function dateInfo(p: Project) {
  if (p.tab === "completed") return { label: "Launched", value: fmtShort(p.end), late: false };
  if (p.tab === "pipeline") return { label: "Expected start", value: fmtShort(p.start), late: false };
  return { label: "Deadline", value: fmtShort(p.end), late: p.health === "At risk" };
}

export function DashboardProjects() {
  const { projects } = useStore();
  const [tab, setTab] = useState<ProjectTab>("current");
  const [view, setView] = useState<View>("cards");
  const [month, setMonth] = useState<{ y: number; m: number } | null>(null);
  useEffect(() => {
    const d = new Date();
    setMonth({ y: d.getFullYear(), m: d.getMonth() });
  }, []);

  const shown = projects.filter((p) => p.tab === tab);
  const t0 = today();

  return (
    <section className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="m-0 text-xl font-bold">My projects</h2>
          <label>
            <SrOnly>Show</SrOnly>
            <select
              value={tab}
              onChange={(e) => setTab(e.target.value as ProjectTab)}
              className="min-h-9 rounded-lg border border-line-input bg-surface px-2.5 text-sm font-semibold"
            >
              {(["current", "pipeline", "completed"] as const).map((t) => (
                <option key={t} value={t}>
                  {TAB_LABEL[t]} ({projects.filter((p) => p.tab === t).length})
                </option>
              ))}
            </select>
          </label>
        </div>
        <Segmented
          label="View"
          track="dark"
          value={view}
          onChange={setView}
          options={[
            { value: "cards", label: "Cards" },
            { value: "kanban", label: "Kanban" },
            { value: "calendar", label: "Calendar" },
          ]}
        />
      </div>

      {view === "cards" && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3.5">
          {shown.map((p) => {
            const chip = statusChip(p);
            const { pct, label } = stageProgress(p);
            const d = dateInfo(p);
            return (
              <Link
                key={p.id}
                href={projectHref(p)}
                className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px] text-ink no-underline"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-base font-bold">{p.name}</span>
                    <span className="text-[13px] text-muted">
                      {p.client}
                      {p.market === "USA" ? " · US" : ""}
                    </span>
                  </span>
                  <span className={cn("flex-none rounded-full px-[9px] py-0.5 text-xs font-semibold", chip.className)}>
                    {chip.label}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[12.5px] text-muted">
                    <span>{tab === "pipeline" ? p.stage : label.replace(/^SOP stage \d of 8: /, "")}</span>
                    <span>{tab === "pipeline" ? `${pct}% likely` : `${pct}%`}</span>
                  </div>
                  <ProgressBar pct={pct} />
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-line-soft pt-3">
                  <span className="flex flex-col leading-[1.25]">
                    <span className="text-xs text-muted">{d.label}</span>
                    <span className={cn("text-sm font-semibold", d.late && "text-danger")}>{d.value}</span>
                  </span>
                  <AvatarStack people={projectTeam(p).map((m) => ({ name: m.name }))} />
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {view === "kanban" && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
          {kanbanLanes(tab).map((lane) => {
            const items = shown.filter(lane.match);
            return (
              <div key={lane.name} className="flex min-h-40 flex-col gap-2.5 rounded-[14px] bg-lane p-3">
                <div className="flex justify-between px-1 py-0.5 text-sm font-bold">
                  <span>{lane.name}</span>
                  <span className="text-muted">{items.length}</span>
                </div>
                {items.map((p) => {
                  const d = dateInfo(p);
                  return (
                    <Link
                      key={p.id}
                      href={projectHref(p)}
                      className="flex flex-col gap-2 rounded-[10px] bg-surface p-3 text-ink no-underline"
                    >
                      <span className="text-[14.5px] font-bold">{p.name}</span>
                      <span className="flex items-center justify-between text-[12.5px] text-muted">
                        <span className={cn(d.late && "text-danger")}>{d.value}</span>
                        <AvatarStack size={24} people={projectTeam(p).map((m) => ({ name: m.name }))} />
                      </span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {view === "calendar" && month && (
        <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-[18px]">
          <span className="text-base font-bold">
            {new Date(month.y, month.m, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </span>
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS_SHORT.map((d) => (
              <span key={d} className="px-1.5 text-xs font-semibold text-muted">
                {d}
              </span>
            ))}
            {monthGrid(month.y, month.m).map((ds, i) => {
              const items = ds ? shown.filter((p) => (tab === "pipeline" ? p.start : p.end) === ds) : [];
              const isToday = ds === t0;
              return (
                <div
                  key={i}
                  className={cn(
                    "flex min-h-[76px] flex-col gap-1 rounded-lg p-1.5",
                    !ds ? "bg-transparent" : isToday ? "bg-accent-soft" : "bg-cell",
                  )}
                >
                  <span className={cn("text-[13px] font-semibold", isToday ? "text-accent" : "text-subtle")}>
                    {ds ? Number(ds.slice(-2)) : ""}
                  </span>
                  {items.map((p) => (
                    <Link
                      key={p.id}
                      href={projectHref(p)}
                      className="rounded-[5px] bg-accent-soft px-1.5 py-0.5 text-[11.5px] leading-[1.25] font-semibold text-accent no-underline"
                    >
                      {p.name}
                    </Link>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
