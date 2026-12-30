"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { daysBetween, fmtShort, parseYmd, today } from "@/lib/dates";
import {
  CLIENT_STATUS,
  clientInitials,
  feeLabel,
  HEALTH_CLASS,
  kanbanLanes,
  MARKET_CLASS,
  projectHref,
  projectTeam,
  stageProgress,
  TYPE_CLASS,
  type Project,
  type ProjectTab,
} from "@/lib/projects";
import { AvatarStack } from "../ui/Avatar";
import { CirclePlus, IconButton } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { ProgressBar } from "../ui/ProgressBar";

function dueInfo(p: Project) {
  const left = daysBetween(today(), p.end);
  return {
    left,
    label:
      p.tab === "completed"
        ? "Delivered"
        : p.tab === "pipeline"
          ? "Expected dates"
          : left >= 0
            ? `${left} days left`
            : `${-left} days late`,
    soon: p.tab === "current" && left <= 14,
    range: `${fmtShort(p.start)} – ${fmtShort(p.end)}`,
  };
}

function teamFor(p: Project) {
  return projectTeam(p).map((m, i) => ({ name: m.name, title: `${m.name} · ${m.role}`, ring: i === 0 && !!p.lead }));
}

function NeedsYouBadge({ size = "sm" }: { size?: "xs" | "sm" }) {
  return (
    <span
      className={cn(
        "inline-flex flex-none items-center gap-1.5 rounded-full font-bold text-danger",
        size === "xs" ? "bg-danger-soft px-[7px] py-0.5 text-[11px]" : "bg-surface px-2.5 py-[3px] text-xs",
      )}
    >
      {size === "sm" && <span className="size-[7px] rounded-full bg-danger-dot" />}
      Needs you
    </span>
  );
}

export function ProjectCard({ p, onEdit }: { p: Project; onEdit: () => void }) {
  const { pct, label } = stageProgress(p);
  const d = dueInfo(p);
  const cs = CLIENT_STATUS[p.clientStatus];
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="relative flex h-[84px] items-end px-[18px]" style={{ background: p.color }}>
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-[3px] text-xs font-bold text-ink-2">
          <span className="size-[7px] rounded-full" style={{ background: cs.dot }} />
          {p.clientStatus}
        </span>
        <span className="absolute top-3 right-3 flex items-center gap-1.5">
          {p.needsMe && <NeedsYouBadge />}
          <IconButton label={`Edit ${p.name}`} onClick={onEdit} className="size-[30px] rounded-full bg-white/92 text-ink-2">
            <Icon name="edit" size={14} strokeWidth={2} />
          </IconButton>
        </span>
        <span
          className="-mb-[26px] flex size-[52px] items-center justify-center rounded-xl bg-surface text-lg font-bold shadow-logo"
          style={{ color: p.color }}
        >
          {clientInitials(p.client)}
        </span>
        <span className="absolute right-3 bottom-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-[3px] text-xs font-semibold text-ink-2">
          <span className={cn("font-bold", p.market === "USA" ? "text-info" : "text-[#b4410c]")}>{p.market}</span>
          <span className="size-[3px] rounded-full bg-[#9aa3a0]" />
          {feeLabel(p, true)}
        </span>
      </div>
      <Link href={projectHref(p)} className="flex flex-col gap-1.5 px-[18px] pt-[34px] pb-3.5 text-ink no-underline">
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-[17px] font-bold">{p.name}</span>
          <span className={cn("flex-none rounded-full px-[9px] py-0.5 text-xs font-semibold", HEALTH_CLASS[p.health])}>{p.health}</span>
        </span>
        <span className="text-[13px] font-semibold text-muted">{p.client}</span>
        <span className="line-clamp-2 text-[13.5px] leading-[1.45] text-ink-3">{p.desc}</span>
      </Link>
      {p.needsMe && p.needsNote && (
        <div className="mx-[18px] mb-2.5 rounded-lg bg-danger-faint px-2.5 py-2 text-[13px] leading-[1.35] text-danger-ink">{p.needsNote}</div>
      )}
      <div className="flex flex-col gap-1.5 px-[18px] pb-3.5">
        <div className="flex justify-between text-[12.5px] text-muted">
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
        <ProgressBar pct={pct} />
      </div>
      <div className="mt-auto flex items-center justify-between gap-2.5 border-t border-line-soft px-[18px] py-3">
        <span className="flex flex-col leading-[1.3]">
          <span className="text-xs text-muted">{d.label}</span>
          <span className={cn("text-[13.5px] font-semibold", d.soon && "text-danger")}>{d.range}</span>
        </span>
        <AvatarStack size={32} people={teamFor(p)} />
      </div>
    </div>
  );
}

export function CardsView({
  groups,
}: {
  groups: { title: string; sub: string; items: Project[]; addLabel: string; onAdd: () => void; onEdit: (p: Project) => void }[];
}) {
  return (
    <>
      {groups.map((g) => (
        <section key={g.title} className="flex flex-col gap-3">
          <div className="flex items-baseline gap-2.5 border-b border-line pb-2">
            <h2 className="m-0 text-[19px] font-bold">{g.title}</h2>
            <span className="text-[13.5px] text-muted">{g.sub}</span>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-4">
            {g.items.map((p) => (
              <ProjectCard key={p.id} p={p} onEdit={() => g.onEdit(p)} />
            ))}
            <button
              type="button"
              onClick={g.onAdd}
              className="flex min-h-80 cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-line-dash-2 bg-transparent text-[15px] font-semibold text-subtle"
            >
              <CirclePlus size={56} />
              {g.addLabel}
            </button>
          </div>
        </section>
      ))}
    </>
  );
}

export function KanbanView({ tab, items }: { tab: ProjectTab; items: Project[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
      {kanbanLanes(tab).map((lane) => {
        const laneItems = items.filter(lane.match);
        return (
          <div key={lane.name} className="flex min-h-[200px] flex-col gap-2.5 rounded-[14px] bg-lane p-3">
            <div className="flex justify-between px-1 py-0.5 text-sm font-bold">
              <span>{lane.name}</span>
              <span className="text-muted">{laneItems.length}</span>
            </div>
            {lane.hint && <span className="-mt-1.5 px-1 text-xs text-muted">{lane.hint}</span>}
            {laneItems.map((p) => {
              const d = dueInfo(p);
              return (
                <Link
                  key={p.id}
                  href={projectHref(p)}
                  className="flex flex-col gap-2 rounded-[10px] border-l-4 bg-surface p-3 text-ink no-underline"
                  style={{ borderLeftColor: p.color }}
                >
                  <span className="flex items-start justify-between gap-1.5">
                    <span className="text-[14.5px] font-bold">{p.name}</span>
                    {p.needsMe && <NeedsYouBadge size="xs" />}
                  </span>
                  <span className="text-[12.5px] text-muted">
                    {p.client} · {p.stage}
                  </span>
                  <span className="flex gap-[5px]">
                    <span className={cn("rounded-full px-[7px] py-px text-[11px] font-bold", MARKET_CLASS[p.market])}>{p.market}</span>
                    <span className={cn("rounded-full px-[7px] py-px text-[11px] font-semibold", TYPE_CLASS[p.type])}>{feeLabel(p)}</span>
                  </span>
                  <span className="flex items-center justify-between text-[12.5px]">
                    <span className={cn(d.soon && "text-danger")}>
                      {p.tab === "completed" ? "Ended " : "Due "}
                      {fmtShort(p.end)}
                    </span>
                    <AvatarStack size={24} people={teamFor(p)} />
                  </span>
                </Link>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function ListView({ items, onEdit }: { items: Project[]; onEdit: (p: Project) => void }) {
  const th = "border-b border-line px-2.5 py-3 font-semibold";
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full min-w-[820px] border-collapse text-sm">
        <thead>
          <tr className="text-left text-[12.5px] text-muted">
            <th className={cn(th, "px-4")}>Project</th>
            <th className={th}>Market</th>
            <th className={th}>Type</th>
            <th className={th}>Lead</th>
            <th className={th}>Dates</th>
            <th className={th}>Stage</th>
            <th className={th}>Status</th>
            <th className={cn(th, "px-4")}>
              <span className="sr-only">Edit</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => {
            const { pct, label } = stageProgress(p);
            const d = dueInfo(p);
            return (
              <tr key={p.id} className="border-b border-line-soft">
                <td className="px-4 py-3">
                  <span className="flex items-center gap-2.5">
                    <span
                      className="flex size-8 flex-none items-center justify-center rounded-lg text-xs font-bold text-white"
                      style={{ background: p.color }}
                    >
                      {clientInitials(p.client)}
                    </span>
                    <span className="flex flex-col">
                      <Link href={projectHref(p)} className="font-bold text-ink no-underline">
                        {p.name}
                      </Link>
                      <span className="text-[12.5px] text-muted">{p.client}</span>
                    </span>
                  </span>
                </td>
                <td className="px-2.5 py-3">
                  <span className={cn("rounded-full px-[9px] py-0.5 text-xs font-bold", MARKET_CLASS[p.market])}>{p.market}</span>
                </td>
                <td className="px-2.5 py-3">
                  <span className={cn("rounded-full px-[9px] py-0.5 text-xs font-semibold", TYPE_CLASS[p.type])}>{feeLabel(p)}</span>
                </td>
                <td className="px-2.5 py-3">{p.lead || "Not named"}</td>
                <td className={cn("px-2.5 py-3 whitespace-nowrap", d.soon && "text-danger")}>{d.range}</td>
                <td className="min-w-[150px] px-2.5 py-3">
                  <span className="text-[12.5px] text-muted">{label}</span>
                  <ProgressBar pct={pct} height={5} className="mt-1" />
                </td>
                <td className="px-2.5 py-3">
                  <span className="flex flex-wrap gap-1.5">
                    <span className={cn("rounded-full px-[9px] py-0.5 text-xs font-semibold", HEALTH_CLASS[p.health])}>{p.health}</span>
                    {p.needsMe && <span className="rounded-full bg-danger-soft px-[9px] py-0.5 text-xs font-bold text-danger">Needs you</span>}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onEdit(p)}
                    className="min-h-[34px] cursor-pointer rounded-lg border border-line-input bg-surface px-3 text-[13px] font-semibold"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function TimelineView({ items, onEdit }: { items: Project[]; onEdit: (p: Project) => void }) {
  const t0 = today();
  const minD = items.reduce((m, p) => (p.start < m ? p.start : m), items[0]?.start ?? t0);
  const maxD = items.reduce((m, p) => (p.end > m ? p.end : m), items[0]?.end ?? t0);
  const a = parseYmd(minD);
  const b = parseYmd(maxD);
  const wStart = new Date(a.getFullYear(), a.getMonth(), 1);
  const wEnd = new Date(b.getFullYear(), b.getMonth() + 1, 1);
  const span = Math.max(1, wEnd.getTime() - wStart.getTime());
  const pos = (d: string) => Math.max(0, Math.min(100, ((parseYmd(d).getTime() - wStart.getTime()) / span) * 100));
  const months: { name: string; left: number }[] = [];
  for (let m = new Date(wStart); m < wEnd; m = new Date(m.getFullYear(), m.getMonth() + 1, 1))
    months.push({
      name: m.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
      left: ((m.getTime() - wStart.getTime()) / span) * 100,
    });

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface p-[18px]">
      <div className="flex min-w-[760px] flex-col gap-2.5">
        <div className="grid grid-cols-[200px_minmax(0,1fr)] items-end gap-3">
          <span className="text-[12.5px] font-semibold text-muted">Project</span>
          <div className="relative h-[22px]">
            {months.map((mo) => (
              <span
                key={mo.name}
                className="absolute top-0 border-l border-line-input pl-1.5 text-[12.5px] font-semibold text-subtle"
                style={{ left: `${mo.left}%` }}
              >
                {mo.name}
              </span>
            ))}
          </div>
        </div>
        {items.map((p) => (
          <div key={p.id} className="grid min-h-10 grid-cols-[200px_minmax(0,1fr)] items-center gap-3">
            <button type="button" onClick={() => onEdit(p)} className="flex cursor-pointer flex-col border-0 bg-transparent p-0 text-left">
              <span className="text-sm font-bold">{p.name}</span>
              <span className="text-xs text-muted">{p.lead || "Not named"}</span>
            </button>
            <div className="relative h-[30px] rounded-md bg-seg">
              <span
                className="absolute top-[3px] bottom-[3px] flex items-center overflow-hidden rounded-md px-2 text-xs font-semibold whitespace-nowrap text-white"
                style={{ left: `${pos(p.start)}%`, width: `${Math.max(2, pos(p.end) - pos(p.start))}%`, background: p.color }}
              >
                {fmtShort(p.start)} – {fmtShort(p.end)}
              </span>
              <span className="absolute -top-1 -bottom-1 w-0.5 bg-danger-dot" style={{ left: `${pos(t0)}%` }} />
            </div>
          </div>
        ))}
        <span className="pl-[212px] text-[12.5px] text-muted">Red line marks today</span>
      </div>
    </div>
  );
}
