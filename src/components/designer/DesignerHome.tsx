"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { PageMain } from "@/components/PageMain";
import { Icon } from "@/components/ui/Icon";
import { Segmented } from "@/components/ui/Segmented";
import { cn } from "@/lib/cn";
import { daysBetween, fmtShort, offsetDays, today } from "@/lib/dates";
import {
  DESIGNER_PROJECT_NAMES,
  DESIGNER_PROJECTS,
  D_PRIO_CLASS,
  D_SOP,
  D_STATUS_CLASS,
  fromClass,
  fromLabel,
  isMine,
  PRIO_ORDER,
  useDesigner,
  weekEnd,
  type DTask,
  type DTaskStatus,
} from "@/lib/designer";
import { personColor } from "@/lib/people";

const card = "flex flex-col rounded-2xl border border-line bg-surface p-[18px]";
const small = "min-h-[38px] rounded-lg border border-line-input bg-surface px-2 text-[13.5px]";

function dueText(d: number) {
  return d < 0 ? `${-d} ${d === -1 ? "day" : "days"} late` : d === 0 ? "Due today" : d === 1 ? "Due tomorrow" : "";
}

export function DesignerHome() {
  const { tasks, setTask, addTask, removeTask, reviews, resolveReview, leaves, addLeave, shownName } = useDesigner();
  const t = today();
  const wEnd = weekEnd();
  const now = new Date();
  const h = now.getHours();

  const [range, setRange] = useState<"today" | "week">("today");
  const [revTab, setRevTab] = useState<"act" | "wait">("act");
  const [announce, setAnnounce] = useState(true);
  const [dayStart, setDayStart] = useState("");
  const [dayEnd, setDayEnd] = useState("");
  const [nt, setNt] = useState({ name: "", project: "Kestrel website", due: t });
  const [upd, setUpd] = useState({ project: "Kestrel website", done: "", next: "", block: "" });
  const [updAt, setUpdAt] = useState("");
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [lf, setLf] = useState({ from: offsetDays(10), to: offsetDays(10), type: "Casual", reason: "" });
  const [banner, setBanner] = useState({ img: "", title: "", pos: "center", edit: false });

  const hm = () => new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  const isDone = (x: DTask) => x.status === "Done";
  const open = tasks.filter((x) => !isDone(x) || (x.role === "me" && x.due === t));
  const todayList = open.filter((x) => x.due <= t);
  const weekList = open.filter((x) => x.due <= wEnd);
  const list = (range === "today" ? todayList : weekList)
    .slice()
    .sort(
      (a, b) =>
        Number(isDone(a)) - Number(isDone(b)) ||
        a.due.localeCompare(b.due) ||
        PRIO_ORDER.indexOf(a.priority) - PRIO_ORDER.indexOf(b.priority),
    );

  const act = reviews.filter((r) => r.type === "act");
  const wait = reviews.filter((r) => r.type === "wait");
  const readyN = tasks.filter((x) => x.status === "Ready for review").length;
  const late = tasks.filter((x) => !isDone(x) && x.due < t).length;
  const dueToday = tasks.filter((x) => !isDone(x) && x.due === t).length;

  const monday = new Date(now);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const weekLabel = "Week of " + monday.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

  const stats = [
    { l: "Due today", v: String(dueToday), sub: late ? `${late} late from earlier` : "Nothing late", cls: late ? "text-danger" : "" },
    { l: "Feedback to act on", v: String(act.length), sub: "From your leads and clients", cls: act.length ? "text-warn" : "" },
    { l: "Waiting for review", v: String(wait.length + readyN), sub: "Sent to your lead", cls: "" },
    { l: "Leave left", v: "9 days", sub: "Casual 4 · Sick 3 · Earned 2", cls: "" },
  ];

  const agenda = [
    [0, "10:00", "Team stand-up", "Internal", "#2f6b2a"],
    [0, "15:00", "Kestrel design review with Rishita", "Internal", "#2f6b2a"],
    [1, "11:00", "Orbit weekly client call", "Client call", "#3d3fb8"],
    [3, "16:00", "Friday design crit", "Internal", "#2f6b2a"],
    [3, "17:30", "Weekly report to Orbit", "Deadline", "#d92d20"],
  ] as const;

  const holidays = [["2026-12-25", "Christmas"], ["2027-01-01", "New Year"], ["2027-01-14", "Sankranti"], ["2027-01-26", "Republic Day"]];
  const nh = holidays.find(([d]) => d >= t);

  const myProjects = DESIGNER_PROJECTS.filter(isMine).filter((p) => p.slug !== "evoque-website");

  function submitTask(e: FormEvent) {
    e.preventDefault();
    if (!nt.name.trim()) return;
    addTask({ name: nt.name.trim(), project: nt.project, due: nt.due || t, priority: "Medium", status: "To do" });
    setNt({ ...nt, name: "" });
  }

  function submitLeave(e: FormEvent) {
    e.preventDefault();
    if (!lf.from || !lf.to || lf.to < lf.from) return;
    addLeave({ type: lf.type, dates: lf.from === lf.to ? fmtShort(lf.from) : `${fmtShort(lf.from)} – ${fmtShort(lf.to)}`, status: "Pending" });
    setLeaveOpen(false);
    setLf({ ...lf, reason: "" });
  }

  return (
    <PageMain maxWidth={1180} className="gap-[18px] px-9 pt-7">
      {/* Weekly banner: the designer's own art */}
      <section
        aria-label="My weekly banner"
        className="relative h-[220px] overflow-hidden rounded-[18px]"
        style={{ background: "linear-gradient(120deg, #2a0b4b 0%, #3d3fb8 50%, #abff4f 120%)" }}
      >
        {banner.img ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={banner.img} alt={banner.title ? `This week's art: ${banner.title}` : "This week's art"} className="absolute inset-0 size-full object-cover" style={{ objectPosition: banner.pos }} />
            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-gradient-to-b from-transparent to-black/55 px-6 pt-10 pb-4 text-white">
              <span className="text-[12.5px] font-bold tracking-[0.08em] uppercase opacity-85">This week&apos;s art · {weekLabel}</span>
              <span className="text-lg font-bold">{(banner.title || "Untitled") + " · by " + shownName}</span>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-start justify-center gap-2 px-8 text-white">
            <span className="text-[13px] font-bold tracking-[0.08em] uppercase opacity-85">Your banner · {weekLabel}</span>
            <span className="max-w-[560px] font-display text-[26px] leading-[1.15] font-semibold">Show off something you made this week</span>
            <span className="max-w-[520px] text-[15px] opacity-90">
              A design, an illustration, a photo, anything of your own. Only your dashboard shows it, and you can change it every week.
            </span>
          </div>
        )}
        <div className="absolute top-3.5 right-3.5 flex flex-wrap justify-end gap-2">
          <label className="relative inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-white/92 px-3.5 text-sm font-bold text-ink">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg>
            {banner.img ? "Change art" : "Upload this week's art"}
            <input
              type="file"
              accept="image/*"
              className="absolute size-px opacity-0"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setBanner({ ...banner, img: URL.createObjectURL(f), title: banner.title || f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 60), edit: true });
              }}
            />
          </label>
          {banner.img && (
            <button type="button" aria-expanded={banner.edit} onClick={() => setBanner({ ...banner, edit: !banner.edit })} className="min-h-10 cursor-pointer rounded-full border-0 bg-white/92 px-3.5 text-sm font-bold text-ink">
              Edit
            </button>
          )}
        </div>
        {banner.img && banner.edit && (
          <div className="absolute top-[62px] right-3.5 box-border flex w-[300px] max-w-[calc(100%-28px)] flex-col gap-2.5 rounded-[14px] bg-surface p-3.5 shadow-pop">
            <label className="flex flex-col gap-1 text-[13.5px] font-semibold">
              Caption
              <input value={banner.title} maxLength={60} placeholder="What is it?" onChange={(e) => setBanner({ ...banner, title: e.target.value })} className="min-h-10 rounded-lg border border-line-input px-2.5 text-[14.5px] font-normal" />
            </label>
            <span className="text-[13.5px] font-semibold">Show which part</span>
            <Segmented
              label="Which part of the image"
              value={banner.pos}
              onChange={(v) => setBanner({ ...banner, pos: v })}
              options={[{ value: "top", label: "Top" }, { value: "center", label: "Middle" }, { value: "bottom", label: "Bottom" }]}
              className="[&>button]:flex-1 [&>button]:justify-center"
            />
            <div className="flex justify-between gap-2">
              <button type="button" onClick={() => setBanner({ img: "", title: "", pos: "center", edit: false })} className="min-h-[38px] cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold text-danger">Remove art</button>
              <button type="button" onClick={() => setBanner({ ...banner, edit: false })} className="min-h-[38px] cursor-pointer rounded-lg border-0 bg-accent px-3.5 text-sm font-bold text-white">Done</button>
            </div>
          </div>
        )}
      </section>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="m-0 text-sm text-muted">{now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="m-0 text-[40px] leading-[1.1] font-semibold">
            {h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"}, {shownName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[13.5px] text-muted">
            {dayStart ? `Started ${dayStart}${dayEnd ? ` · ended ${dayEnd}` : ""}` : "Not checked in yet"}
          </span>
          <button
            type="button"
            disabled={!!dayEnd}
            onClick={() => (!dayStart ? setDayStart(hm()) : !dayEnd && setDayEnd(hm()))}
            className={cn(
              "min-h-11 cursor-pointer rounded-full px-[18px] text-[14.5px] font-semibold disabled:cursor-default",
              !dayStart ? "border-0 bg-accent text-white hover:bg-accent-hover" : "border border-line-input bg-surface text-ink",
            )}
          >
            {!dayStart ? "Start my day" : !dayEnd ? "End my day" : "Day ended"}
          </button>
        </div>
      </header>

      {announce && (
        <section role="status" className="flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 text-sm shadow-[inset_4px_0_0_var(--color-accent)]">
          <span className="flex-1">
            <b>Office closed on 25 December.</b>{" "}
            <span className="text-ink-3">Plan client deliveries around it and update your leave if you are travelling.</span>{" "}
            <span className="text-[12.5px] text-faint">· Admin</span>
          </span>
          <button type="button" onClick={() => setAnnounce(false)} className="min-h-8 flex-none cursor-pointer border-0 bg-transparent px-2.5 text-[13px] font-semibold text-accent">Got it</button>
        </section>
      )}

      <section className="flex flex-wrap gap-3">
        {stats.map((k) => (
          <div key={k.l} className="flex flex-[1_1_170px] flex-col gap-1 rounded-[14px] border border-line bg-surface px-4 py-3.5">
            <span className="text-[12.5px] font-semibold text-muted">{k.l}</span>
            <span className={cn("text-[26px] leading-[1.1] font-bold", k.cls)}>{k.v}</span>
            <span className="text-xs text-muted">{k.sub}</span>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap items-start gap-4">
        <div className="flex min-w-0 flex-[3_1_560px] flex-col gap-4">
          {/* My tasks */}
          <section className={cn(card, "gap-2.5")}>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <h2 className="m-0 text-lg">My tasks</h2>
              <div className="flex items-center gap-3">
                <Link href="/designer/tasks" className="text-[13.5px] font-semibold no-underline">All tasks</Link>
                <Segmented
                  label="Task range"
                  value={range}
                  onChange={setRange}
                  options={[{ value: "today", label: "Today", count: todayList.length }, { value: "week", label: "This week", count: weekList.length }]}
                />
              </div>
            </div>
            {list.length === 0 && <p className="m-0 py-3.5 text-sm text-muted">Nothing due. Pick up something from your projects or add your own task.</p>}
            {list.map((x) => {
              const mine = x.role === "me";
              const done = isDone(x);
              const d = daysBetween(t, x.due);
              return (
                <div key={x.id} className="flex flex-wrap items-center gap-2.5 border-t border-line-soft py-2.5">
                  {mine ? (
                    <input type="checkbox" checked={done} onChange={() => setTask(x.id, { status: done ? "To do" : "Done" })} aria-label={`Done: ${x.name}`} className="size-[18px] flex-none accent-[#2a0b4b]" />
                  ) : (
                    <span title={`Assigned by ${x.from}. Only they can change it.`} className="flex size-[18px] flex-none items-center justify-center text-faint">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Locked"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                    </span>
                  )}
                  <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-[3px]">
                    {mine ? (
                      <input value={x.name} onChange={(e) => setTask(x.id, { name: e.target.value })} aria-label="Task" className={cn("min-h-7 border-0 bg-transparent p-0 text-[14.5px] font-semibold", done && "text-faint line-through")} />
                    ) : (
                      <span className="text-[14.5px] font-semibold">{x.name}</span>
                    )}
                    <span className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted">
                      <span className="font-semibold text-ink-2">{x.project}</span>
                      <span className={cn("rounded-[10px] px-2 py-px font-semibold", D_PRIO_CLASS[x.priority])}>{x.priority}</span>
                      <span className={cn("rounded-[10px] px-2 py-px font-semibold", fromClass(x))}>{fromLabel(x, "My task")}</span>
                      <span className={cn(!done && d < 0 && "font-semibold text-danger", !done && d === 0 && "font-semibold text-warn")}>{dueText(d) || `Due ${fmtShort(x.due)}`}</span>
                    </span>
                  </div>
                  {mine ? (
                    <button type="button" onClick={() => removeTask(x.id)} aria-label={`Delete ${x.name}`} className="flex size-8 flex-none cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-faint hover:bg-seg">
                      <Icon name="close" size={15} strokeWidth={2} />
                    </button>
                  ) : (
                    <select
                      value={x.status}
                      onChange={(e) => setTask(x.id, { status: e.target.value as DTaskStatus })}
                      aria-label={`Status of ${x.name}`}
                      className={cn("min-h-[34px] flex-none cursor-pointer rounded-full border-0 px-2.5 text-[13px] font-semibold", D_STATUS_CLASS[x.status])}
                    >
                      {(["To do", "In progress", "Ready for review"] as DTaskStatus[]).concat(x.status === "Done" ? ["Done"] : []).map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  )}
                </div>
              );
            })}
            <form onSubmit={submitTask} className="flex flex-wrap gap-1.5 border-t border-line-soft pt-2.5">
              <input value={nt.name} onChange={(e) => setNt({ ...nt, name: e.target.value })} placeholder="Add your own task" aria-label="New task" className="min-h-[38px] min-w-0 flex-[1_1_220px] rounded-lg border border-dashed border-line-dash px-2.5 text-sm" />
              <select value={nt.project} onChange={(e) => setNt({ ...nt, project: e.target.value })} aria-label="Project" className={small}>
                {DESIGNER_PROJECT_NAMES.map((p) => <option key={p}>{p}</option>)}
              </select>
              <input type="date" value={nt.due} onChange={(e) => setNt({ ...nt, due: e.target.value })} aria-label="Due date" className={small} />
              <button type="submit" className="min-h-[38px] cursor-pointer rounded-lg border-0 bg-accent px-3.5 text-[13.5px] font-semibold text-white hover:bg-accent-hover">Add</button>
            </form>
            <p className="m-0 text-xs text-faint">
              Tasks with a lock were assigned by Himajaa or your project lead. You can update their status; only they can change the details. Your own tasks are fully editable.
            </p>
          </section>

          {/* My projects */}
          <section className={cn(card, "gap-3")}>
            <div className="flex items-baseline justify-between">
              <h2 className="m-0 text-lg">My projects</h2>
              <Link href="/designer/projects" className="text-[13.5px] font-semibold no-underline">All projects</Link>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-3">
              {myProjects.map((p) => {
                const pct = p.type === "Retainer" ? 40 : Math.round(((D_SOP.indexOf(p.stage) + 1) / D_SOP.length) * 100);
                return (
                  <Link key={p.slug} href={`/designer/projects/${p.slug}`} className="flex flex-col overflow-hidden rounded-[14px] border border-line text-ink no-underline hover:border-line-dash">
                    <span className="h-2" style={{ background: p.color }} />
                    <span className="flex flex-col gap-1.5 px-3.5 py-3">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="text-[15px] font-bold">{p.name}</span>
                        <span className="flex-none text-[11.5px] font-semibold text-muted">{p.type}</span>
                      </span>
                      <span className="text-[12.5px] text-muted">Designer · lead {p.lead}</span>
                      <span className="flex justify-between text-xs text-muted">
                        <span>{p.type === "Retainer" ? "This month: 2 of 5 design items" : `SOP stage ${D_SOP.indexOf(p.stage) + 1} of 8: ${p.stage}`}</span>
                        <span>{pct}%</span>
                      </span>
                      <span className="h-[5px] rounded-[3px] bg-track">
                        <span className="block h-full rounded-[3px] bg-lime" style={{ width: `${pct}%` }} />
                      </span>
                      <span className={cn("text-[12.5px] font-semibold", p.type === "Retainer" ? "text-warn" : "text-ink-2")}>
                        {p.type === "Retainer" ? "Weekly report due Friday" : "Design sign-off in 10 days"}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Reviews */}
          <section className={cn(card, "gap-2.5")}>
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <h2 className="m-0 text-lg">Reviews and feedback</h2>
              <Segmented
                label="Review type"
                value={revTab}
                onChange={setRevTab}
                options={[{ value: "act", label: "To act on", count: act.length }, { value: "wait", label: "Waiting on others", count: wait.length }]}
              />
            </div>
            {(revTab === "act" ? act : wait).map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-3 border-t border-line-soft py-2.5">
                <span className="flex size-[34px] flex-none items-center justify-center rounded-full text-[13px] font-bold text-white" style={{ background: personColor(r.by) === "#645e6e" ? "#7a3fb8" : personColor(r.by) }}>
                  {r.by[0]}
                </span>
                <span className="flex min-w-0 flex-[1_1_240px] flex-col gap-0.5">
                  <span className="text-[14.5px] font-semibold">{r.title}</span>
                  <span className="text-[12.5px] text-muted">{(r.type === "act" ? "Feedback from " : "With ") + `${r.by} · ${r.note} · ${r.when}`}</span>
                </span>
                <a href="#figma" className="flex-none text-[13px] font-semibold no-underline">Open in Figma</a>
                {r.type === "act" && (
                  <button type="button" onClick={() => resolveReview(r.id)} className="min-h-[34px] flex-none cursor-pointer rounded-lg border border-line-input bg-surface px-3 text-[13px] font-semibold">
                    Changes done
                  </button>
                )}
              </div>
            ))}
            {(revTab === "act" ? act : wait).length === 0 && (
              <p className="m-0 py-2.5 text-sm text-muted">{revTab === "act" ? "No feedback waiting. Nice." : "Nothing out for review."}</p>
            )}
          </section>
        </div>

        <div className="flex min-w-0 flex-[2_1_320px] flex-col gap-4">
          {/* Daily update */}
          <section className={cn(card, "gap-2.5")}>
            <div className="flex items-baseline justify-between">
              <h2 className="m-0 text-base">Today&apos;s update</h2>
              <span className={cn("text-[12.5px] font-semibold", updAt ? "text-accent" : h >= 17 ? "text-warn" : "text-muted")}>
                {updAt ? `Posted ${updAt}` : h >= 17 ? "Due by 6:30 pm" : "Not posted yet"}
              </span>
            </div>
            {updAt ? (
              <>
                <div className="flex flex-col gap-1 rounded-[10px] bg-seg p-3 text-[13.5px] leading-normal">
                  <b>{upd.project}</b>
                  <span><b>Done:</b> {upd.done}</span>
                  <span><b>Next:</b> {upd.next}</span>
                  <span><b>Blockers:</b> {upd.block || "None"}</span>
                </div>
                <button type="button" onClick={() => setUpdAt("")} className="min-h-[34px] cursor-pointer self-start rounded-lg border border-line-input bg-surface px-3 text-[13px] font-semibold">Edit update</button>
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (upd.done.trim()) setUpdAt(hm());
                }}
                className="flex flex-col gap-2"
              >
                <select value={upd.project} onChange={(e) => setUpd({ ...upd, project: e.target.value })} aria-label="Project" className="min-h-10 rounded-[10px] border border-line-input bg-surface px-2 text-sm">
                  {DESIGNER_PROJECT_NAMES.map((p) => <option key={p}>{p}</option>)}
                </select>
                {([["done", "What I finished today", "e.g. Pricing page layouts A and B"], ["next", "What I am doing next", "e.g. Layout C, then share with Rishita"], ["block", "Anything blocking me", "e.g. Waiting for the final pricing table"]] as const).map(([k, label, ph]) => (
                  <label key={k} className="flex flex-col gap-1 text-[12.5px] font-semibold">
                    {label}
                    <textarea rows={2} value={upd[k]} placeholder={ph} onChange={(e) => setUpd({ ...upd, [k]: e.target.value })} className="resize-y rounded-[10px] border border-line-input px-2.5 py-2 text-sm font-normal" />
                  </label>
                ))}
                <button type="submit" className="min-h-11 cursor-pointer rounded-[10px] border-0 bg-accent text-sm font-semibold text-white hover:bg-accent-hover">Post to the project</button>
              </form>
            )}
            <p className="m-0 text-xs text-faint">Posted before 6:30 pm. Goes to the project&apos;s daily updates for your lead and Himajaa.</p>
          </section>

          {/* Agenda */}
          <section className={cn(card, "gap-2")}>
            <div className="flex items-baseline justify-between">
              <h2 className="m-0 text-base">This week</h2>
              <Link href="/designer/calendar" className="text-[12.5px] font-semibold no-underline">Calendar</Link>
            </div>
            {agenda.map(([o, time, title, kind, dot]) => {
              const d = new Date(now);
              d.setDate(d.getDate() + o);
              return (
                <div key={title} className="flex items-start gap-2.5 border-t border-line-soft py-[7px]">
                  <span className={cn("w-[54px] flex-none text-[12.5px] font-bold", o === 0 ? "text-accent" : "text-ink-3")}>
                    {o === 0 ? "Today" : o === 1 ? "Tomorrow" : d.toLocaleDateString("en-IN", { weekday: "short" })}
                  </span>
                  <span className="flex flex-1 flex-col gap-px">
                    <span className="text-[13.5px] font-semibold">{title}</span>
                    <span className="text-xs text-muted">{time} · {kind}</span>
                  </span>
                  <span className="mt-1.5 size-2 flex-none rounded-full" style={{ background: dot }} />
                </div>
              );
            })}
          </section>

          {/* Leave */}
          <section className={cn(card, "gap-2.5")}>
            <div className="flex items-baseline justify-between">
              <h2 className="m-0 text-base">Leave and holidays</h2>
              <Link href="/designer/hr" className="text-[13px] font-semibold no-underline">HR</Link>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[[4, "Casual"], [3, "Sick"], [2, "Earned"]].map(([n, l]) => (
                <span key={l} className="flex flex-col rounded-[10px] bg-seg px-2.5 py-2">
                  <span className="text-xl font-bold">{n}</span>
                  <span className="text-[11.5px] text-muted">{l}</span>
                </span>
              ))}
            </div>
            {leaves.map((l, i) => (
              <span key={i} className="flex justify-between gap-2 text-[13px]">
                <span>{l.type} · {l.dates}</span>
                <span className={cn("rounded-[10px] px-2 py-px text-xs font-semibold", l.status === "Approved" ? "bg-success-soft text-success" : l.status === "Pending" ? "bg-warn-soft text-amber" : "bg-danger-soft text-danger")}>{l.status}</span>
              </span>
            ))}
            {leaveOpen ? (
              <form onSubmit={submitLeave} className="flex flex-col gap-2 rounded-[10px] bg-cell-2 p-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1 text-[12.5px] font-semibold">From<input type="date" value={lf.from} onChange={(e) => setLf({ ...lf, from: e.target.value })} className={small} /></label>
                  <label className="flex flex-col gap-1 text-[12.5px] font-semibold">To<input type="date" value={lf.to} onChange={(e) => setLf({ ...lf, to: e.target.value })} className={small} /></label>
                </div>
                <select value={lf.type} onChange={(e) => setLf({ ...lf, type: e.target.value })} aria-label="Leave type" className={small}>
                  <option>Casual</option><option>Sick</option><option>Earned</option><option>Work from home</option>
                </select>
                <input value={lf.reason} onChange={(e) => setLf({ ...lf, reason: e.target.value })} placeholder="Reason, and who covers your work" aria-label="Reason" className={cn(small, "px-2.5")} />
                <div className="flex gap-2">
                  <button type="submit" className="min-h-[38px] flex-1 cursor-pointer rounded-lg border-0 bg-accent text-[13.5px] font-semibold text-white">Send to Himajaa</button>
                  <button type="button" onClick={() => setLeaveOpen(false)} className="min-h-[38px] cursor-pointer rounded-lg border border-line-input bg-surface px-3 text-[13.5px] font-semibold">Cancel</button>
                </div>
              </form>
            ) : (
              <button type="button" onClick={() => setLeaveOpen(true)} className="min-h-[38px] cursor-pointer rounded-[10px] border border-line-input bg-surface text-[13.5px] font-semibold">Request leave</button>
            )}
            <span className="text-[12.5px] text-muted">
              Next holiday: <b className="text-ink-2">{nh ? `${nh[1]}, ${fmtShort(nh[0])} (${daysBetween(t, nh[0])} days)` : "None listed"}</b>
            </span>
          </section>

          {/* Resources */}
          <section className={cn(card, "gap-1.5")}>
            <h2 className="m-0 mb-1 text-base">Design resources</h2>
            {[
              ["Studio Dezu Figma team", "All project files and libraries", "#figma"],
              ["Dezu design system", "Components, type, colour, spacing", "#design-system"],
              ["Fonts and icon library", "Licensed fonts and icon sets", "#fonts"],
              ["Stock photos and mockups", "Team accounts and mockup files", "#stock"],
              ["Inspiration board", "Shared references by the team", "#inspiration"],
              ["SOPs, templates and policies", "All in Docs", "/designer/docs"],
            ].map(([name, where, href]) => (
              <Link key={name} href={href} className="flex min-h-[38px] items-center justify-between border-t border-line-soft px-0.5 text-ink no-underline">
                <span className="flex flex-col">
                  <span className="text-[13.5px] font-semibold">{name}</span>
                  <span className="text-[11.5px] text-muted">{where}</span>
                </span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8f8899" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg>
              </Link>
            ))}
          </section>
        </div>
      </div>
    </PageMain>
  );
}
