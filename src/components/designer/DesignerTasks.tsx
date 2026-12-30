"use client";

import { useEffect, useState, type FormEvent } from "react";
import { PageMain } from "@/components/PageMain";
import { AddButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Segmented } from "@/components/ui/Segmented";
import { cn } from "@/lib/cn";
import { daysBetween, fmtShort, fmtWeekday, today } from "@/lib/dates";
import {
  DESIGNER_PROJECT_NAMES,
  D_PRIO_BAR,
  D_PRIO_CLASS,
  D_STATUS_CLASS,
  fromClass,
  fromLabel,
  PRIO_ORDER,
  useDesigner,
  weekEnd,
  type DPriority,
  type DTask,
  type DTaskStatus,
} from "@/lib/designer";
import { personColor } from "@/lib/people";

type Src = "all" | "high" | "ceo" | "lead" | "me";
type Range = "today" | "week" | "month" | "all";

const SRC: { key: Src; name: string; dot: string; sub: string; ok: (t: DTask) => boolean }[] = [
  { key: "all", name: "All open", dot: "#17121f", sub: "Everything on your plate", ok: () => true },
  { key: "high", name: "High priority", dot: "#d92d20", sub: "Do these first", ok: (t) => t.priority === "High" },
  { key: "ceo", name: "From Himajaa", dot: "#2a0b4b", sub: "Assigned by the CEO", ok: (t) => t.role === "ceo" },
  { key: "lead", name: "From project leads", dot: "#2f6b2a", sub: "Rishita and Bhanu", ok: (t) => t.role === "lead" },
  { key: "me", name: "Self-assigned", dot: "#8f8899", sub: "Your own to-dos", ok: (t) => t.role === "me" },
];

const field = "min-h-10 rounded-[10px] border border-line-input bg-surface px-2 text-sm";
const STATUSES: DTaskStatus[] = ["To do", "In progress", "Ready for review"];

export function DesignerTasks() {
  const { tasks, setTask, addTask, removeTask } = useDesigner();
  const t = today();
  const wEnd = weekEnd();
  const now = new Date();
  const mEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const mEndStr = `${mEnd.getFullYear()}-${String(mEnd.getMonth() + 1).padStart(2, "0")}-${String(mEnd.getDate()).padStart(2, "0")}`;

  const [src, setSrc] = useState<Src>("all");
  const [range, setRange] = useState<Range>("week");
  const [project, setProject] = useState("All");
  const [status, setStatus] = useState("Open");
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [comment, setComment] = useState("");

  const openAll = tasks.filter((x) => x.status !== "Done");
  const late = openAll.filter((x) => x.due < t).length;
  const rangeEnd = { today: t, week: wEnd, month: mEndStr, all: "9999-12-31" }[range];
  const srcOk = SRC.find((s) => s.key === src)!.ok;
  const list = openAll
    .filter((x) => srcOk(x) && x.due <= rangeEnd && (project === "All" || x.project === project) && (status === "Open" || x.status === status))
    .sort((a, b) => a.due.localeCompare(b.due) || PRIO_ORDER.indexOf(a.priority) - PRIO_ORDER.indexOf(b.priority));

  const buckets = (
    [
      ["Overdue", (x: DTask) => x.due < t, true],
      ["Today", (x: DTask) => x.due === t, false],
      ["This week", (x: DTask) => x.due > t && x.due <= wEnd, false],
      ["Later", (x: DTask) => x.due > wEnd, false],
    ] as const
  )
    .map(([name, fn, warn]) => ({ name, warn, items: list.filter(fn) }))
    .filter((b) => b.items.length);

  const doneList = tasks.filter((x) => x.status === "Done");
  const ot = tasks.find((x) => x.id === openId);

  useEffect(() => {
    if (!openId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openId]);

  function openTask(id: string) {
    setOpenId(id);
    setConfirmDel(false);
    setComment("");
  }

  function sendComment(e: FormEvent) {
    e.preventDefault();
    const text = comment.trim();
    if (!text || !ot) return;
    setTask(ot.id, { comments: ot.comments.concat({ who: "Sunny", text, when: "Just now" }) });
    setComment("");
  }

  return (
    <PageMain maxWidth={1180} className="gap-[18px] px-9 pt-7">
      <PageHeader
        eyebrow={`${openAll.length} open · ${openAll.filter((x) => x.due === t).length} due today${late ? ` · ${late} late` : ""}`}
        title="My tasks"
        action={
          <AddButton
            onClick={() => {
              const id = addTask({ name: "New task", project: "Kestrel website", priority: "Medium", due: t, status: "To do" });
              if (src !== "all" && src !== "me") setSrc("me");
              openTask(id);
            }}
          >
            Add my own task
          </AddButton>
        }
      />

      <section className="flex flex-wrap gap-3">
        {SRC.map((k) => {
          const n = openAll.filter(k.ok).length;
          const on = src === k.key;
          return (
            <button
              key={k.key}
              type="button"
              aria-pressed={on}
              onClick={() => setSrc(k.key)}
              className={cn(
                "flex min-w-0 flex-[1_1_150px] cursor-pointer flex-col gap-1 rounded-[14px] bg-surface px-4 py-3.5 text-left",
                on ? "border-2 border-accent" : "border border-line hover:border-line-dash",
              )}
            >
              <span className="flex items-center gap-2 text-[13px] font-semibold text-ink-3">
                <span className="size-[9px] rounded-full" style={{ background: k.dot }} />
                {k.name}
              </span>
              <span className={cn("text-[26px] leading-[1.1] font-bold", k.key === "high" && n > 0 && "text-danger")}>{n}</span>
              <span className="text-xs text-muted">{k.sub}</span>
            </button>
          );
        })}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-2.5">
        <Segmented
          label="When"
          size="md"
          track="dark"
          value={range}
          onChange={setRange}
          options={[{ value: "today", label: "Today" }, { value: "week", label: "This week" }, { value: "month", label: "This month" }, { value: "all", label: "All" }]}
        />
        <div className="flex flex-wrap gap-2">
          <select value={project} onChange={(e) => setProject(e.target.value)} aria-label="Project" className={field}>
            <option value="All">All projects</option>
            {DESIGNER_PROJECT_NAMES.map((p) => <option key={p}>{p}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className={field}>
            <option value="Open">Open tasks</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </section>

      {buckets.length === 0 && (
        <div className="rounded-2xl border border-line bg-surface p-7 text-center text-[15px] text-muted">
          No tasks here. Try a wider date range or another filter.
        </div>
      )}

      {buckets.map((b) => (
        <section key={b.name} className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className={cn("flex items-baseline justify-between border-b border-track px-[18px] py-3", b.warn && "bg-danger-faint")}>
            <h2 className="m-0 text-[15px]">{b.name}</h2>
            <span className="text-[13px] text-muted">{b.items.length} {b.items.length === 1 ? "task" : "tasks"}</span>
          </div>
          {b.items.map((x) => {
            const mine = x.role === "me";
            const d = daysBetween(t, x.due);
            return (
              <div key={x.id} className={cn("flex flex-wrap items-center gap-3 border-b border-line-soft px-[18px] py-[11px] last:border-b-0", d < 0 && "bg-[#fffbfa]")}>
                <span className="w-1 flex-none self-stretch rounded-sm" style={{ background: D_PRIO_BAR[x.priority] }} />
                {mine ? (
                  <input type="checkbox" checked={false} onChange={() => setTask(x.id, { status: "Done" })} aria-label={`Done: ${x.name}`} className="size-[18px] flex-none accent-[#2a0b4b]" />
                ) : (
                  <span title={`Assigned by ${x.from}. Only they can change the details.`} className="flex w-[18px] flex-none justify-center text-faint">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Locked"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                  </span>
                )}
                <button type="button" onClick={() => openTask(x.id)} className="flex min-w-0 flex-[1_1_280px] cursor-pointer flex-col gap-1 border-0 bg-transparent p-0 text-left">
                  <span className="text-[15px] font-semibold">{x.name}</span>
                  <span className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted">
                    <span className="font-semibold text-ink-2">{x.project}</span>
                    <span className={cn("rounded-[10px] px-2 py-px font-semibold", D_PRIO_CLASS[x.priority])}>{x.priority}</span>
                    <span className={cn("rounded-[10px] px-2 py-px font-semibold", fromClass(x))}>{fromLabel(x)}</span>
                    {x.comments.length > 0 && (
                      <span className="inline-flex items-center gap-[3px]">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                        {x.comments.length}
                      </span>
                    )}
                  </span>
                </button>
                <span className={cn("min-w-24 flex-none text-right text-[13px] font-semibold", d < 0 ? "text-danger" : d === 0 ? "text-warn" : "text-ink-3")}>
                  {d < 0 ? `${-d} ${d === -1 ? "day" : "days"} late` : d === 0 ? "Today" : d === 1 ? "Tomorrow" : fmtShort(x.due)}
                </span>
                {mine ? (
                  <span className="min-w-[132px] flex-none text-center text-[12.5px] text-faint">Your task · tick when done</span>
                ) : (
                  <select
                    value={x.status}
                    onChange={(e) => setTask(x.id, { status: e.target.value as DTaskStatus })}
                    aria-label={`Status of ${x.name}`}
                    className={cn("min-h-[34px] flex-none cursor-pointer rounded-full border-0 px-2.5 text-[13px] font-semibold", D_STATUS_CLASS[x.status])}
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                )}
              </div>
            );
          })}
        </section>
      ))}

      <details className="rounded-2xl border border-line bg-surface px-[18px]">
        <summary className="flex min-h-12 cursor-pointer items-center text-[15px] font-bold">
          Done recently <span className="ml-2 text-[13px] font-medium text-muted">{doneList.length}</span>
        </summary>
        {doneList.map((x) => (
          <div key={x.id} className="flex justify-between gap-2.5 border-t border-line-soft py-[9px] text-sm">
            <span className="text-faint line-through">{x.name}</span>
            <span className="text-[12.5px] text-muted">{x.project} · {fromLabel(x)}</span>
          </div>
        ))}
        <p className="mt-2 mb-3.5 text-[12.5px] text-faint">Assigned tasks move here when your lead or Himajaa marks them done.</p>
      </details>

      {ot && (
        <div className="fixed inset-0 z-20 flex justify-end bg-ink/35" onClick={(e) => e.target === e.currentTarget && setOpenId(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="dtt" className="box-border flex h-full w-full max-w-[520px] flex-col gap-4 overflow-auto bg-surface px-6 py-[22px]">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="flex flex-wrap gap-1.5 text-[12.5px]">
                  <span className={cn("rounded-[10px] px-2 py-px font-semibold", D_PRIO_CLASS[ot.priority])}>{ot.priority}</span>
                  <span className={cn("rounded-[10px] px-2 py-px font-semibold", fromClass(ot))}>{fromLabel(ot)}</span>
                </span>
                {ot.role === "me" ? (
                  <input id="dtt" value={ot.name} onChange={(e) => setTask(ot.id, { name: e.target.value })} aria-label="Task name" className="rounded-[10px] border border-line-input px-2.5 py-2 text-xl font-bold" />
                ) : (
                  <h2 id="dtt" className="m-0 text-[22px] leading-[1.2]">{ot.name}</h2>
                )}
              </div>
              <button type="button" onClick={() => setOpenId(null)} aria-label="Close" className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-seg">
                <Icon name="close" size={18} strokeWidth={2} />
              </button>
            </div>

            {ot.role !== "me" ? (
              <>
                <div className="grid grid-cols-2 gap-2.5 text-[13.5px]">
                  <span className="flex flex-col"><span className="text-xs text-muted">Project</span><b>{ot.project}</b></span>
                  <span className="flex flex-col">
                    <span className="text-xs text-muted">Due</span>
                    <b className={cn(ot.due < t && "text-danger", ot.due === t && "text-warn")}>
                      {fmtWeekday(ot.due)}
                      {ot.due < t ? ` · ${daysBetween(ot.due, t)} ${daysBetween(ot.due, t) === 1 ? "day" : "days"} late` : ""}
                    </b>
                  </span>
                  <span className="flex flex-col"><span className="text-xs text-muted">Assigned by</span><b>{ot.from}</b></span>
                  <label className="flex flex-col gap-[3px]">
                    <span className="text-xs text-muted">Your status</span>
                    <select value={ot.status} onChange={(e) => setTask(ot.id, { status: e.target.value as DTaskStatus })} className="min-h-9 rounded-lg border border-line-input bg-surface px-2 text-sm">
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </label>
                </div>
                <div className="flex flex-col gap-1.5 rounded-xl bg-seg px-3.5 py-3">
                  <span className="text-[12.5px] font-bold text-muted">Brief from {ot.from}</span>
                  <p className="m-0 text-sm leading-[1.55]">{ot.brief || `No brief added. Ask ${ot.from} for one before you start.`}</p>
                  {ot.links.map((l) => (
                    <a key={l.name} href={l.href} className="text-[13.5px] font-semibold no-underline">{l.name}</a>
                  ))}
                </div>
                <span className="text-[12.5px] text-faint">
                  You can&apos;t change the details of this task. If the brief, due date or priority needs to change, ask {ot.from} below.
                </span>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex flex-col gap-1 text-[13px] font-semibold">
                    Project
                    <select value={ot.project} onChange={(e) => setTask(ot.id, { project: e.target.value })} className={field}>
                      {DESIGNER_PROJECT_NAMES.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-[13px] font-semibold">
                    Due
                    <input type="date" value={ot.due} onChange={(e) => setTask(ot.id, { due: e.target.value })} className={field} />
                  </label>
                  <label className="flex flex-col gap-1 text-[13px] font-semibold">
                    Priority
                    <select value={ot.priority} onChange={(e) => setTask(ot.id, { priority: e.target.value as DPriority })} className={field}>
                      {PRIO_ORDER.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 pt-5 text-sm font-semibold">
                    <input type="checkbox" checked={ot.status === "Done"} onChange={() => setTask(ot.id, { status: ot.status === "Done" ? "To do" : "Done" })} className="size-[18px] accent-[#2a0b4b]" />
                    Done
                  </label>
                </div>
                <label className="flex flex-col gap-1 text-[13px] font-semibold">
                  Notes
                  <textarea rows={4} value={ot.brief} onChange={(e) => setTask(ot.id, { brief: e.target.value })} placeholder="Anything you want to remember" className="resize-y rounded-[10px] border border-line-input p-2.5 text-sm font-normal" />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (!confirmDel) return setConfirmDel(true);
                    removeTask(ot.id);
                    setOpenId(null);
                  }}
                  className="min-h-11 cursor-pointer self-start rounded-[10px] border border-danger-line bg-danger-faint px-3.5 text-[13.5px] font-semibold text-danger"
                >
                  {confirmDel ? "Tap again to delete" : "Delete task"}
                </button>
              </>
            )}

            <div className="flex flex-col gap-2 border-t border-track pt-3.5">
              <span className="text-sm font-bold">{ot.role !== "me" ? "Questions and updates" : "Notes to self"}</span>
              {ot.comments.map((c, i) => (
                <div key={i} className="flex gap-2.5">
                  <span className="flex size-7 flex-none items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: personColor(c.who) }}>{c.who[0]}</span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[12.5px]"><b>{c.who}</b> <span className="text-faint">{c.when}</span></span>
                    <span className="text-sm leading-[1.45]">{c.text}</span>
                  </span>
                </div>
              ))}
              <form onSubmit={sendComment} className="flex gap-1.5">
                <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder={ot.role !== "me" ? `Ask ${ot.from} a question or share an update` : "Add a note"} aria-label="Comment" className="min-h-11 min-w-0 flex-1 rounded-[10px] border border-line-input px-2.5 text-sm" />
                <button type="submit" className="min-h-11 cursor-pointer rounded-[10px] border-0 bg-accent px-3.5 text-[13.5px] font-semibold text-white hover:bg-accent-hover">Send</button>
              </form>
            </div>
          </section>
        </div>
      )}
    </PageMain>
  );
}
