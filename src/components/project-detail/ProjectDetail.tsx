"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { daysBetween, fmtShort, today } from "@/lib/dates";
import { SOP, seedDetail, type ProjectDetailData } from "@/lib/projectDetail";
import { CLIENT_STATUS, clientInitials, HEALTH_CLASS, projectTeam, SOP_STAGES, type Project } from "@/lib/projects";
import { useStore } from "@/lib/store";
import { PageMain } from "../PageMain";
import { AvatarStack } from "../ui/Avatar";
import { IconButton } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { BriefTab, CalendarTab, MilestonesTab, PaymentsTab, RefsTab, SopTab, UpdatesTab } from "./DetailTabs";

type Tab = "updates" | "brief" | "miles" | "sop" | "cal" | "refs" | "pay";

// Stage bar fills from pale to full accent as the project moves through the SOP.
const STAGE_GRADIENT = ["#e6f9d0", "#d6f5b0", "#c6f190", "#b6ed70", "#abff4f", "#6fb043", "#2f6b2a", "#2a0b4b"];

function stageIndex(p: Project) {
  if (p.tab === "completed") return 7;
  return Math.max(0, SOP_STAGES.indexOf(p.stage as (typeof SOP_STAGES)[number]));
}

export function ProjectDetail({ slug }: { slug: string }) {
  const { projects, setProjects } = useStore();
  const project = projects.find((p) => p.slug === slug);
  if (!project) {
    return (
      <PageMain>
        <p className="text-muted">
          That project was not found.{" "}
          <Link href="/ceo/projects" className="font-semibold text-accent">
            Back to projects
          </Link>
        </p>
      </PageMain>
    );
  }
  return <ProjectDetailInner key={project.id} p={project} update={(patch) => setProjects((all) => all.map((x) => (x.id === project.id ? { ...x, ...patch } : x)))} />;
}

function ProjectDetailInner({ p, update }: { p: Project; update: (patch: Partial<Project>) => void }) {
  const [data, setData] = useState<ProjectDetailData>(() => seedDetail(p));
  const [tab, setTab] = useState<Tab>("updates");
  const [openStage, setOpenStage] = useState<number | null>(stageIndex(p));

  const cur = stageIndex(p);
  const team = projectTeam(p);
  const cs = CLIENT_STATUS[p.clientStatus];
  const left = daysBetween(today(), p.end);

  let sopDone = 0;
  let sopTotal = 0;
  SOP.forEach((st, i) =>
    st.items.forEach((_, j) => {
      sopTotal++;
      if (data.checks[`${i}-${j}`]) sopDone++;
    }),
  );

  const tabs: { key: Tab; name: string; badge?: string | number; badgeClass?: string }[] = [
    { key: "updates", name: "Daily updates", badge: data.updates.filter((u) => u.needsMe).length || undefined, badgeClass: "bg-danger-soft text-danger" },
    { key: "brief", name: "Brief and deliverables" },
    { key: "miles", name: "Milestones" },
    { key: "sop", name: "SOP checklist", badge: `${sopDone}/${sopTotal}`, badgeClass: "bg-accent-soft text-accent-ink" },
    { key: "cal", name: "Calendar" },
    { key: "refs", name: "References", badge: data.refs.length || undefined, badgeClass: "bg-line-soft text-subtle" },
    { key: "pay", name: "Payments", badge: data.pays.filter((x) => x.status === "Overdue").length || undefined, badgeClass: "bg-danger-soft text-danger" },
  ];

  const stagesLeft = 6 - cur > 0 ? `${6 - cur} stages to go live` : cur === 6 ? "Go-live stage" : "Closing out";

  return (
    <PageMain className="gap-[18px] pt-6">
      <Link href="/ceo/projects" className="inline-flex min-h-9 items-center gap-1.5 self-start text-sm font-semibold text-subtle no-underline">
        <Icon name="chevronLeft" size={16} strokeWidth={2} />
        All projects
      </Link>

      <header className="flex flex-wrap items-stretch gap-5 rounded-[18px] border border-line bg-surface p-5">
        <div className="relative box-border flex min-h-[140px] flex-[0_0_200px] items-end rounded-[14px] p-3.5" style={{ background: p.color }}>
          <span className="flex size-[60px] items-center justify-center rounded-[14px] border border-line bg-surface text-[22px] font-bold" style={{ color: p.color }}>
            {clientInitials(p.client)}
          </span>
        </div>
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="m-0 text-[30px] leading-[1.1] font-bold tracking-[-0.01em]">{p.name}</h1>
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[12.5px] font-bold", cs.chip)}>
              <span className="size-[7px] rounded-full" style={{ background: cs.dot }} />
              {p.clientStatus}
            </span>
            <span className={cn("rounded-full px-2.5 py-[3px] text-[12.5px] font-semibold", HEALTH_CLASS[p.health])}>{p.health}</span>
          </div>
          <span className="text-sm font-semibold text-muted">
            {p.client}
            {p.market === "USA" ? " · US" : ""}
          </span>
          <p className="m-0 max-w-[60ch] text-[15px] leading-normal text-ink-2">{p.desc}</p>
          <span className="mt-0.5 inline-flex items-center gap-2 text-sm font-semibold">
            {fmtShort(p.start)}
            <svg width="18" height="12" viewBox="0 0 24 12" fill="none" stroke="#626a67" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M2 6h19M16 1l5 5-5 5" />
            </svg>
            {fmtShort(p.end)}
            <span className="font-medium text-muted">· {left >= 0 ? `${left} days left` : `${-left} days late`}</span>
          </span>
        </div>
        <div className="ml-auto flex flex-[0_1_auto] flex-col items-end justify-between gap-3.5">
          <div className="flex gap-2">
            <IconButton label="Project calendar" onClick={() => setTab("cal")} className="size-11 rounded-full border border-line-input bg-surface">
              <Icon name="calendar" />
            </IconButton>
            <Link
              href="/ceo/projects"
              className="inline-flex min-h-11 items-center rounded-[22px] border border-line-input px-4 text-sm font-semibold text-ink no-underline"
            >
              Edit project
            </Link>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <AvatarStack size={38} people={team.map((m) => ({ name: m.name, title: `${m.name} · ${m.role}`, ring: m.name === p.lead }))} />
            <span className="text-[12.5px] text-muted">
              {p.lead || "No lead"} leads · {p.designers.length} designer{p.designers.length === 1 ? "" : "s"} · {p.devs.length} developer
              {p.devs.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>
      </header>

      <section aria-label="SOP progress" className="flex flex-col gap-3 rounded-[18px] border border-line bg-surface px-5 py-[18px]">
        <div className="flex flex-wrap items-baseline justify-between gap-2.5">
          <span className="text-base font-bold">
            Stage {cur + 1} of 8: {SOP_STAGES[cur]}
          </span>
          <span className="text-[13.5px] text-muted">
            {sopDone} of {sopTotal} SOP deliverables ticked · <span className="font-bold text-accent">{stagesLeft}</span>
          </span>
        </div>
        <div className="grid grid-cols-8 gap-1">
          {SOP_STAGES.map((name, i) => {
            const state = i < cur ? "done" : i === cur ? "current" : "to do";
            return (
              <button
                key={name}
                type="button"
                onClick={() => (setTab("sop"), setOpenStage(i))}
                aria-label={`Stage ${i + 1}: ${name}, ${state}`}
                className="flex min-w-0 cursor-pointer flex-col gap-2 border-0 bg-transparent p-0 text-left"
              >
                <span
                  className="h-3 rounded-md"
                  style={{
                    background:
                      i < cur ? STAGE_GRADIENT[i] : i === cur ? `linear-gradient(90deg, ${STAGE_GRADIENT[i]} 50%, #e3e6e3 50%)` : "#e8ebe9",
                    boxShadow: i === cur ? "0 0 0 2px #fff, 0 0 0 4px var(--color-accent)" : undefined,
                  }}
                />
                <span className="flex min-w-0 flex-col gap-px">
                  <span className="text-[11.5px] font-semibold text-faint">{i + 1}</span>
                  <span className={cn("text-[12.5px] leading-[1.25] font-semibold", i === cur ? "text-accent" : i < cur ? "text-ink-2" : "text-faint")}>
                    {name}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <nav aria-label="Project sections" role="tablist" className="flex gap-1 overflow-x-auto border-b border-line-input">
        {tabs.map((t) => {
          const on = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab(t.key)}
              className={cn(
                "inline-flex min-h-[46px] flex-none cursor-pointer items-center gap-2 border-0 bg-transparent px-3.5 text-[14.5px] whitespace-nowrap",
                on ? "font-bold text-accent shadow-[inset_0_-3px_0_var(--color-accent)]" : "font-medium text-subtle",
              )}
            >
              {t.name}
              {t.badge !== undefined && <span className={cn("rounded-[10px] px-[7px] py-px text-[11.5px] font-bold", t.badgeClass)}>{t.badge}</span>}
            </button>
          );
        })}
      </nav>

      {tab === "updates" && <UpdatesTab p={p} data={data} setData={setData} />}
      {tab === "brief" && <BriefTab p={p} data={data} setData={setData} onBrief={(brief) => update({ brief })} />}
      {tab === "miles" && <MilestonesTab data={data} setData={setData} />}
      {tab === "sop" && (
        <SopTab
          p={p}
          cur={cur}
          gradient={STAGE_GRADIENT}
          data={data}
          setData={setData}
          openStage={openStage}
          setOpenStage={setOpenStage}
          onNextStage={() => {
            if (cur < 7) {
              update({ stage: SOP_STAGES[cur + 1] });
              setOpenStage(cur + 1);
            }
          }}
        />
      )}
      {tab === "cal" && <CalendarTab p={p} data={data} setData={setData} />}
      {tab === "refs" && <RefsTab data={data} setData={setData} />}
      {tab === "pay" && <PaymentsTab p={p} data={data} setData={setData} />}
    </PageMain>
  );
}
