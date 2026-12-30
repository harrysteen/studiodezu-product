"use client";

import Link from "next/link";
import { useState } from "react";
import { PageMain } from "@/components/PageMain";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { cn } from "@/lib/cn";
import { fmtShort, offsetDays } from "@/lib/dates";
import { DESIGNER_PROJECTS, D_SOP, isMine, ME, type DProject } from "@/lib/designer";
import { personColor } from "@/lib/people";

type Filter = "all" | "mine" | "team" | "soon" | "flag";

const HEALTH: Record<DProject["health"], string> = {
  "On track": "bg-success-soft text-success",
  "At risk": "bg-danger-soft text-danger",
  "Waiting on client": "bg-info-soft text-info",
};
const CS_DOT = { "Very important": "#d92d20", Important: "#f79009", General: "#8f8899" };
const FILTER_NAME: Record<Filter, string> = {
  all: "",
  mine: "only your projects",
  team: "only the team’s other projects",
  soon: "projects due in the next 2 weeks",
  flag: "projects that need attention",
};

function ProjectCard({ p }: { p: DProject }) {
  const mine = isMine(p);
  const idx = D_SOP.indexOf(p.stage);
  const pct = Math.round(((idx + 1) / D_SOP.length) * 100);
  const team: { name: string; role: string }[] = [];
  if (p.lead) team.push({ name: p.lead, role: "Project lead" });
  p.designers.forEach((n) => n !== p.lead && team.push({ name: n, role: "Designer" }));
  p.devs.forEach((n) => (n !== p.lead ? team.push({ name: n, role: "Developer" }) : (team[0].role = "Project lead, developer")));
  const body = (
    <>
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-[17px] font-bold">{p.name}</span>
        <span className={cn("flex-none rounded-full px-[9px] py-0.5 text-xs font-semibold", HEALTH[p.health])}>{p.health}</span>
      </span>
      <span className="text-[13px] font-semibold text-muted">{p.client}</span>
      <span className="line-clamp-2 text-[13.5px] leading-[1.45] text-ink-3">{p.desc}</span>
    </>
  );

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-2xl bg-surface", mine ? "border-2 border-accent" : "border border-line")}>
      <div className="relative flex h-[84px] items-end px-[18px]" style={{ background: p.color }}>
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-[3px] text-xs font-bold text-ink-2">
          <span className="size-[7px] rounded-full" style={{ background: CS_DOT[p.clientStatus] }} />
          {p.clientStatus}
        </span>
        {mine && (
          <span className="absolute top-3 right-3 rounded-full bg-lime px-2.5 py-[3px] text-xs font-bold text-violet-deep">
            {p.lead === ME ? "You lead this" : "You’re a designer"}
          </span>
        )}
        <span className="-mb-[26px] flex size-[52px] items-center justify-center rounded-xl bg-surface text-lg font-bold shadow-logo" style={{ color: p.color }}>
          {p.client.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
        </span>
        <span className="absolute right-3 bottom-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-[3px] text-xs font-semibold text-ink-2">
          <span className="font-bold" style={{ color: p.market === "USA" ? "#3d3fb8" : "#b4410c" }}>{p.market}</span>
          <span className="size-[3px] rounded-full bg-faint" />
          {p.type}
        </span>
      </div>
      {mine ? (
        <Link href={`/designer/projects/${p.slug}`} className="flex flex-col gap-1.5 px-[18px] pt-[34px] pb-3.5 text-ink no-underline">
          {body}
        </Link>
      ) : (
        <div className="flex flex-col gap-1.5 px-[18px] pt-[34px] pb-3.5">{body}</div>
      )}
      {mine && p.myNext && (
        <div className="mx-[18px] mb-2.5 rounded-lg bg-lime-soft px-2.5 py-2 text-[13px] leading-[1.35] text-violet-dark">
          <b>Your next step:</b> {p.myNext}
        </div>
      )}
      <div className="flex flex-col gap-1.5 px-[18px] pb-3.5">
        <div className="flex justify-between text-[12.5px] text-muted">
          <span>Stage {idx + 1} of 8: {p.stage}</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 rounded-[3px] bg-track">
          <div className="h-full rounded-[3px] bg-lime" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2.5 border-t border-track px-[18px] py-3">
        <span className="flex flex-col leading-[1.3]">
          <span className="text-xs text-muted">{p.end >= 0 ? `${p.end} days left` : `${-p.end} days late`}</span>
          <span className={cn("text-[13.5px] font-semibold", p.end <= 14 && "text-danger")}>
            {fmtShort(offsetDays(p.start))} – {fmtShort(offsetDays(p.end))}
          </span>
        </span>
        <span className="flex items-center gap-2.5">
          <span className="text-right text-xs leading-[1.3] text-muted">
            Lead
            <br />
            <b className="font-semibold text-ink-2">{p.lead || "Not named yet"}</b>
          </span>
          <span className="flex pl-1.5">
            {team.map((m, i) => (
              <span
                key={m.name}
                title={`${m.name} · ${m.role}${m.name === ME ? " (you)" : ""}`}
                className={cn("-ml-2 flex size-8 items-center justify-center rounded-full border-2 border-surface text-xs font-bold text-white", i === 0 && p.lead && "shadow-[0_0_0_2px_var(--color-accent)]")}
                style={{ background: personColor(m.name) }}
              >
                {m.name[0]}
              </span>
            ))}
          </span>
        </span>
      </div>
    </div>
  );
}

export function DesignerProjects() {
  const [q, setQ] = useState("");
  const [f, setF] = useState<Filter>("all");
  const query = q.trim().toLowerCase();
  const soon = (p: DProject) => p.end <= 14;
  const flag = (p: DProject) => p.health === "At risk" || p.health === "Waiting on client";
  const all = DESIGNER_PROJECTS.filter(
    (p) => (!query || `${p.name} ${p.client}`.toLowerCase().includes(query)) && (f === "soon" ? soon(p) : f === "flag" ? flag(p) : true),
  );
  const mine = f === "team" ? [] : all.filter(isMine);
  const team = f === "mine" ? [] : all.filter((p) => !isMine(p));

  const stats: { k: Filter; n: number; label: string; cls?: string }[] = [
    { k: "mine", n: DESIGNER_PROJECTS.filter(isMine).length, label: "Projects assigned to me" },
    { k: "team", n: DESIGNER_PROJECTS.filter((p) => !isMine(p)).length, label: "Other projects at the studio" },
    { k: "soon", n: DESIGNER_PROJECTS.filter(soon).length, label: "Due in the next 2 weeks", cls: "text-danger" },
    { k: "flag", n: DESIGNER_PROJECTS.filter(flag).length, label: "At risk or waiting on client", cls: "text-warn" },
  ];

  const sections = [
    { show: f !== "team", title: "Projects assigned to me", sub: `${mine.length} ${mine.length === 1 ? "project" : "projects"}`, items: mine, none: query || f !== "all" ? "None of your projects match." : "You are not on any project right now." },
    { show: f !== "mine", title: "Current projects the team is working on", sub: `${team.length} more at the studio`, items: team, none: "No other projects match." },
  ].filter((s) => s.show);

  return (
    <PageMain maxWidth={1180} className="gap-7 px-9 pt-7">
      <PageHeader
        eyebrow="What you and the studio are working on"
        title="Projects"
        action={
          <label className="flex min-h-11 w-[300px] max-w-full items-center gap-2 rounded-full border border-line bg-surface px-3.5">
            <Icon name="search" size={16} strokeWidth={2} className="text-muted" />
            <span className="sr-only">Search projects</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by project or client" className="min-h-10 min-w-0 flex-1 border-0 bg-transparent text-[14.5px] outline-none" />
          </label>
        }
      />

      <section aria-label="Overview" className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-3">
          {stats.map((s) => {
            const on = f === s.k;
            return (
              <button
                key={s.k}
                type="button"
                aria-pressed={on}
                onClick={() => setF(on ? "all" : s.k)}
                className={cn("flex min-w-0 flex-[1_1_160px] cursor-pointer flex-col gap-1 rounded-[14px] bg-surface px-[18px] py-3.5 text-left", on ? "border-2 border-accent" : "border border-line hover:border-line-dash")}
              >
                <span className={cn("text-[28px] leading-[1.1] font-bold", s.cls)}>{s.n}</span>
                <span className="text-[13px] font-medium text-muted">{s.label}</span>
              </button>
            );
          })}
        </div>
        {f !== "all" && (
          <p className="m-0 text-[13.5px] text-ink-3">
            Showing {FILTER_NAME[f]}.{" "}
            <button type="button" onClick={() => setF("all")} className="min-h-8 cursor-pointer border-0 bg-transparent px-1 text-[13.5px] font-semibold text-accent underline">
              Show all
            </button>
          </p>
        )}
      </section>

      {sections.map((g) => (
        <section key={g.title} className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline gap-2.5 border-b border-line pb-2">
            <h2 className="m-0 text-[19px]">{g.title}</h2>
            <span className="text-[13.5px] text-muted">{g.sub}</span>
          </div>
          {g.items.length === 0 ? (
            <p className="m-0 rounded-2xl border border-line bg-surface p-5 text-[14.5px] text-muted">{g.none}</p>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-4">
              {g.items.map((p) => <ProjectCard key={p.slug} p={p} />)}
            </div>
          )}
        </section>
      ))}

      <p className="m-0 text-[12.5px] text-muted">Project fees and budgets are not shown here. Ask your project lead if you need to join another project.</p>
    </PageMain>
  );
}
