"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { daysBetween, offsetDays, today } from "@/lib/dates";
import { TAB_LABEL, type Market, type Project, type ProjectTab, type ProjectType } from "@/lib/projects";
import { useStore } from "@/lib/store";
import { PageMain } from "../PageMain";
import { AddButton } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { PageHeader } from "../ui/PageHeader";
import { Segmented } from "../ui/Segmented";
import { ProjectDialog, type ProjectDraft } from "./ProjectDialog";
import { CardsView, KanbanView, ListView, TimelineView } from "./ProjectViews";

type View = "cards" | "kanban" | "list" | "timeline";
type MarketF = "All" | Market;
type TypeF = "All" | ProjectType;

const money = (n: number, m: Market) => (m === "USA" ? "$" + n.toLocaleString("en-US") : "₹" + n.toLocaleString("en-IN"));

export function ProjectsPage() {
  const { projects, setProjects } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const tabParam = params.get("tab") as ProjectTab | null;
  const tab: ProjectTab = tabParam && tabParam in TAB_LABEL ? tabParam : "current";
  const setTab = (t: ProjectTab) => router.push(t === "current" ? pathname : `${pathname}?tab=${t}`);

  const [market, setMarket] = useState<MarketF>("All");
  const [ptype, setPtype] = useState<TypeF>("All");
  const [view, setView] = useState<View>("cards");
  const [q, setQ] = useState("");
  const [mineOnly, setMineOnly] = useState(false);
  const [dialog, setDialog] = useState<{ open: boolean; editId: string | null; draft: ProjectDraft | null }>({
    open: false,
    editId: null,
    draft: null,
  });

  const newDraft = (t?: ProjectType): ProjectDraft => ({
    name: "",
    client: "",
    desc: "",
    start: today(),
    end: offsetDays(60),
    tab,
    stage: tab === "pipeline" ? "Lead" : tab === "completed" ? "Closure" : "Internal kickoff",
    health: "On track",
    color: "#2546c9",
    lead: "",
    designers: [],
    devs: [],
    needsMe: false,
    needsNote: "",
    market: market === "All" ? "India" : market,
    type: t ?? (ptype === "All" ? "One-time" : ptype),
    fee: "",
    clientStatus: "General",
    brief: "",
    deliverables: [""],
    milestones: [{ name: "", date: "" }],
  });
  const openNew = (t?: ProjectType) => setDialog({ open: true, editId: null, draft: newDraft(t) });
  const openEdit = (p: Project) => {
    const { id: _id, slug: _slug, ...rest } = p;
    setDialog({
      open: true,
      editId: p.id,
      draft: { ...rest, designers: [...p.designers], devs: [...p.devs], deliverables: [...p.deliverables], milestones: p.milestones.map((m) => ({ ...m })) },
    });
  };

  useEffect(() => {
    if (params.get("new") === "1") {
      openNew();
      router.replace(pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const segOk = (p: Project, m: MarketF, t: TypeF) => (m === "All" || p.market === m) && (t === "All" || p.type === t);
  const scope = projects.filter((p) => segOk(p, market, ptype));
  const tabAll = projects.filter((p) => p.tab === tab);
  const needle = q.trim().toLowerCase();
  const list = scope
    .filter((p) => p.tab === tab)
    .filter((p) => (!mineOnly || p.needsMe) && (!needle || `${p.name} ${p.client}`.toLowerCase().includes(needle)))
    .sort((a, b) => Number(b.needsMe) - Number(a.needsMe) || (a.end < b.end ? -1 : 1));

  const cur = scope.filter((p) => p.tab === "current");
  const t0 = today();
  const stats = [
    { n: cur.length, label: "Current projects", red: false, pick: () => (setTab("current"), setMineOnly(false)) },
    { n: scope.filter((p) => p.needsMe && p.tab !== "completed").length, label: "Waiting on you", red: true, pick: () => setMineOnly(true) },
    { n: cur.filter((p) => p.health === "At risk" || p.health === "Waiting on client").length, label: "At risk or waiting on client", red: false, pick: () => setTab("current") },
    {
      n: cur.filter((p) => {
        const d = daysBetween(t0, p.end);
        return d >= 0 && d <= 30;
      }).length,
      label: "Due in the next 30 days",
      red: false,
      pick: () => (setTab("current"), setView("timeline")),
    },
  ];

  const marketLabel = market === "All" ? "India and USA" : market;
  const groupTypes: ProjectType[] = ptype === "All" ? ["One-time", "Retainer"] : [ptype];
  const heading =
    `${TAB_LABEL[tab]} projects` +
    (market !== "All" ? ` · ${market}` : "") +
    (ptype !== "All" ? ` · ${ptype === "Retainer" ? "Retainers" : "One-time"}` : "");

  return (
    <PageMain>
      <PageHeader eyebrow="Projects" title={heading} action={<AddButton onClick={() => openNew()}>Add new project</AddButton>} />

      <section className="flex flex-wrap items-center gap-[18px]">
        <div className="flex items-center gap-2.5">
          <span className="text-[13px] font-semibold text-muted">Market</span>
          <Segmented
            label="Market"
            size="md"
            track="dark"
            value={market}
            onChange={setMarket}
            options={(["All", "India", "USA"] as const).map((m) => ({
              value: m,
              label: m,
              count: tabAll.filter((p) => segOk(p, m, ptype)).length,
            }))}
          />
        </div>
        {(market !== "All" || ptype !== "All") && (
          <button
            type="button"
            onClick={() => (setMarket("All"), setPtype("All"))}
            className="min-h-9 cursor-pointer border-0 bg-transparent px-3 text-[13.5px] font-semibold text-accent"
          >
            Show all
          </button>
        )}
      </section>

      <section className="overflow-x-auto rounded-[14px] border border-line bg-surface px-[18px] py-3.5">
        <div className="mb-2 flex items-baseline justify-between gap-2.5">
          <h2 className="m-0 text-[15px] font-bold">Board split · {TAB_LABEL[tab].toLowerCase()} projects</h2>
          <span className="text-[12.5px] text-muted">Tap a number to filter</span>
        </div>
        <table className="w-full min-w-[520px] border-collapse text-sm">
          <thead>
            <tr className="text-left text-[12.5px] text-muted">
              <th className="px-2 py-1.5 font-semibold" />
              <th className="px-2 py-1.5 font-semibold">One-time</th>
              <th className="px-2 py-1.5 font-semibold">Retainer</th>
              <th className="px-2 py-1.5 font-semibold">Total</th>
            </tr>
          </thead>
          <tbody>
            {(["India", "USA", "All"] as const).map((m) => (
              <tr key={m} className={cn("border-t border-line-soft", m === "All" && "bg-cell-2")}>
                <td className="px-2 py-1.5 font-bold">{m === "All" ? "Total" : m}</td>
                {(["One-time", "Retainer", "All"] as const).map((t) => {
                  const its = tabAll.filter((p) => segOk(p, m, t));
                  const on = market === m && ptype === t && (m !== "All" || t !== "All");
                  const mrr = its.filter((p) => p.type === "Retainer" && p.fee).reduce((a, p) => a + Number(p.fee), 0);
                  return (
                    <td key={t} className="px-2 py-1">
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => (setMarket(m), setPtype(t))}
                        className={cn(
                          "min-h-[34px] min-w-14 cursor-pointer rounded-lg border-0 px-2.5 text-left text-base font-bold",
                          on ? "bg-accent-soft text-accent" : "bg-transparent text-ink",
                        )}
                      >
                        {its.length}
                        {t === "Retainer" && m !== "All" && mrr > 0 && (
                          <span className="ml-1.5 text-xs font-medium text-muted">{money(mrr, m)}/mo</span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="flex flex-wrap gap-3">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={s.pick}
            className="flex min-w-0 flex-[1_1_160px] cursor-pointer flex-col gap-1 rounded-[14px] border-0 bg-surface px-[18px] py-3.5 text-left"
          >
            <span className={cn("text-[28px] leading-[1.1] font-bold", s.red && s.n > 0 && "text-danger")}>{s.n}</span>
            <span className="text-[13px] font-medium text-muted">{s.label}</span>
          </button>
        ))}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex min-h-10 w-60 max-w-full items-center gap-2 rounded-[20px] border border-line bg-surface px-3">
            <Icon name="search" size={16} strokeWidth={2} className="text-muted" />
            <span className="sr-only">Search projects</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search projects or clients"
              className="min-h-9 min-w-0 flex-1 border-0 bg-transparent text-sm outline-none"
            />
          </label>
          <button
            type="button"
            aria-pressed={mineOnly}
            onClick={() => setMineOnly((v) => !v)}
            className={cn(
              "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[20px] px-3.5 text-sm font-semibold",
              mineOnly ? "border border-danger-dot bg-danger-soft text-danger-ink" : "border border-line bg-surface text-ink-2",
            )}
          >
            <span className="size-2 rounded-full bg-danger-dot" />
            Needs you only
          </button>
          <div role="group" aria-label="Project type" className="flex rounded-[20px] bg-seg-2 p-[3px]">
            {(["All", "One-time", "Retainer"] as const).map((t) => {
              const on = ptype === t;
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPtype(t)}
                  className={cn(
                    "inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[17px] border-0 px-3.5 text-sm",
                    on ? "bg-ink font-semibold text-white" : "bg-transparent font-medium text-ink-2",
                  )}
                >
                  {t === "Retainer" ? "Retainers" : t}
                  <span className={cn("text-xs font-medium", on ? "text-white/80" : "text-muted")}>
                    {tabAll.filter((p) => segOk(p, market, t)).length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <Segmented
          label="View"
          size="md"
          track="dark"
          value={view}
          onChange={setView}
          options={[
            { value: "cards", label: "Cards" },
            { value: "kanban", label: "Kanban" },
            { value: "list", label: "List" },
            { value: "timeline", label: "Timeline" },
          ]}
        />
      </section>

      {list.length === 0 && view !== "cards" && (
        <div className="rounded-[14px] border border-line bg-surface p-7 text-center text-[15px] text-muted">
          No projects match. Clear the search, the Needs you filter, or the market and type filters.
        </div>
      )}

      {view === "cards" && (
        <CardsView
          groups={groupTypes.map((t) => {
            const items = list.filter((p) => p.type === t);
            return {
              title: t === "Retainer" ? "Retainers" : "One-time projects",
              sub: `${items.length} · ${marketLabel}`,
              items,
              addLabel: t === "Retainer" ? "Add retainer" : "Add one-time project",
              onAdd: () => openNew(t),
              onEdit: openEdit,
            };
          })}
        />
      )}
      {view === "kanban" && <KanbanView tab={tab} items={list} />}
      {view === "list" && list.length > 0 && <ListView items={list} onEdit={openEdit} />}
      {view === "timeline" && list.length > 0 && <TimelineView items={list} onEdit={openEdit} />}

      {dialog.draft && (
        <ProjectDialog
          open={dialog.open}
          initial={dialog.draft}
          editing={!!dialog.editId}
          onClose={() => setDialog((d) => ({ ...d, open: false }))}
          onSave={(draft) => {
            if (dialog.editId) setProjects((all) => all.map((x) => (x.id === dialog.editId ? { ...x, ...draft } : x)));
            else {
              const id = `p${Date.now()}`;
              const slug = `${draft.name}-${id}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
              setProjects((all) => [...all, { ...draft, id, slug }]);
              if (draft.tab !== tab) setTab(draft.tab);
            }
            setDialog((d) => ({ ...d, open: false }));
          }}
          onDelete={() => {
            setProjects((all) => all.filter((x) => x.id !== dialog.editId));
            setDialog((d) => ({ ...d, open: false }));
          }}
        />
      )}
    </PageMain>
  );
}
