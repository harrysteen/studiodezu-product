"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { cn } from "@/lib/cn";
import { daysBetween, fmtShort, monthGrid, offsetDays, parseYmd, today, WEEKDAYS_SHORT, ymd } from "@/lib/dates";
import { CURRENT_USER } from "@/lib/people";
import {
  DELIV_STATUS_CLASS,
  PAY_STATUS_CLASS,
  REF_TYPE_CLASS,
  SOP,
  type CalEvent,
  type DelivStatus,
  type EventType,
  type PayStatus,
  type ProjectDetailData,
  type RefType,
} from "@/lib/projectDetail";
import { projectTeam, type Project } from "@/lib/projects";
import { Avatar } from "../ui/Avatar";
import { Button, IconButton } from "../ui/Button";
import { Icon } from "../ui/Icon";

type TabProps = { data: ProjectDetailData; setData: Dispatch<SetStateAction<ProjectDetailData>> };

const card = "rounded-2xl border border-line bg-surface";
const input = "rounded-[10px] border border-line-input px-2.5 text-[15px]";
const pill = (on: boolean) =>
  on ? "border border-ink bg-ink text-white" : "border border-line-input bg-surface text-ink-2";

function RemoveX({ label, onClick, size = 34 }: { label: string; onClick: () => void; size?: 30 | 34 }) {
  return (
    <IconButton label={label} onClick={onClick} className="rounded-lg bg-transparent text-faint" style={{ width: size, height: size }}>
      <Icon name="close" size={14} strokeWidth={2.2} />
    </IconButton>
  );
}

/** Update one item of a list field in the detail data. */
function patchAt<K extends keyof ProjectDetailData>(
  setData: TabProps["setData"],
  key: K,
  i: number,
  patch: ProjectDetailData[K] extends (infer T)[] ? Partial<T> : never,
) {
  setData((d) => ({ ...d, [key]: (d[key] as unknown[]).map((x, j) => (j === i ? { ...(x as object), ...patch } : x)) }));
}
function dropAt<K extends keyof ProjectDetailData>(setData: TabProps["setData"], key: K, i: number) {
  setData((d) => ({ ...d, [key]: (d[key] as unknown[]).filter((_, j) => j !== i) }));
}

/* ───────────────────────── Daily updates ───────────────────────── */

export function UpdatesTab({ p, data, setData }: TabProps & { p: Project }) {
  const team = projectTeam(p);
  const names = team.map((m) => m.name);
  const roleOf = (n: string) => team.find((m) => m.name === n)?.role ?? "Team";
  const [member, setMember] = useState<string | null>(null);
  const [uf, setUf] = useState({ who: names[0] ?? CURRENT_USER.name, done: "", next: "", blocker: "", hours: "", needsMe: false });

  const t0 = today();
  const yest = offsetDays(-1);
  const byDay = new Map<string, typeof data.updates>();
  data.updates
    .filter((u) => !member || u.who === member)
    .forEach((u) => byDay.set(u.date, [...(byDay.get(u.date) ?? []), u]));
  const days = [...byDay.keys()].sort().reverse();

  const now = new Date();
  const wkStart = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)));
  const weekHours = data.updates.filter((u) => u.date >= wkStart).reduce((t, u) => t + (u.hours || 0), 0);

  return (
    <div className="flex flex-wrap items-start gap-[18px]">
      <div className="flex min-w-0 flex-[2_1_460px] flex-col gap-3.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!uf.done.trim()) return;
            setData((d) => ({ ...d, updates: [{ ...uf, date: t0, hours: parseFloat(uf.hours) || 0 }, ...d.updates] }));
            setUf((f) => ({ ...f, done: "", next: "", blocker: "", hours: "", needsMe: false }));
          }}
          className={cn(card, "flex flex-col gap-3 p-[18px]")}
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="m-0 text-lg font-bold">Post today&apos;s update</h2>
            <label className="flex items-center gap-2 text-[13.5px] font-semibold">
              Posting as
              <select
                value={uf.who}
                onChange={(e) => setUf({ ...uf, who: e.target.value })}
                className="min-h-[38px] rounded-lg border border-line-input bg-surface px-2 text-sm"
              >
                {names.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                ["Done today", "done", "What did you finish?"],
                ["Next", "next", "What's next?"],
              ] as const
            ).map(([label, k, ph]) => (
              <label key={k} className="flex flex-col gap-[5px] text-[13px] font-semibold">
                {label}
                <textarea
                  value={uf[k]}
                  onChange={(e) => setUf({ ...uf, [k]: e.target.value })}
                  placeholder={ph}
                  className={cn(input, "min-h-16 resize-y py-2 font-normal")}
                />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-2.5">
            <label className="flex flex-[1_1_260px] flex-col gap-[5px] text-[13px] font-semibold">
              Blocker (optional)
              <input value={uf.blocker} onChange={(e) => setUf({ ...uf, blocker: e.target.value })} placeholder="Anything in the way?" className={cn(input, "min-h-[42px] font-normal")} />
            </label>
            <label className="flex flex-[0_0_110px] flex-col gap-[5px] text-[13px] font-semibold">
              Hours
              <input type="number" min={0} step={0.5} value={uf.hours} onChange={(e) => setUf({ ...uf, hours: e.target.value })} className={cn(input, "min-h-[42px] font-normal")} />
            </label>
            <label className="flex min-h-[42px] items-center gap-2 text-[13.5px] font-semibold text-danger-ink">
              <input type="checkbox" checked={uf.needsMe} onChange={(e) => setUf({ ...uf, needsMe: e.target.checked })} className="m-0 size-[18px] accent-danger-dot" />
              Needs {CURRENT_USER.name}
            </label>
            <Button type="submit" className="min-h-[42px] text-[14.5px]">
              Post update
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {[null, ...names].map((n) => (
            <button
              key={n ?? "all"}
              type="button"
              aria-pressed={member === n}
              onClick={() => setMember(n)}
              className={cn("min-h-[34px] cursor-pointer rounded-[17px] px-3 text-[13px] font-semibold", pill(member === n))}
            >
              {n ?? "Everyone"}
            </button>
          ))}
        </div>

        {days.length === 0 && <div className={cn(card, "p-7 text-center text-[15px] text-muted")}>No updates yet.</div>}
        {days.map((d) => (
          <div key={d} className="flex flex-col gap-2">
            <h3 className="mx-1 mt-1 mb-0 text-[15px] font-bold">
              {d === t0 ? "Today" : d === yest ? "Yesterday" : parseYmd(d).toLocaleDateString("en-IN", { weekday: "long" })}{" "}
              <span className="text-[13px] font-medium text-muted">{parseYmd(d).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}</span>
            </h3>
            {byDay.get(d)!.map((u, i) => (
              <article
                key={i}
                className={cn("flex gap-3 rounded-[14px] border border-line bg-surface px-4 py-3.5", u.needsMe && "shadow-[inset_3px_0_0_var(--color-danger-dot)]")}
              >
                <Avatar name={u.who} size={36} />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-[14.5px] font-bold">
                      {u.who} <span className="text-[13px] font-medium text-muted">· {roleOf(u.who)}</span>
                    </span>
                    <span className="text-[12.5px] text-muted">{u.hours ? `${u.hours} h` : ""}</span>
                  </div>
                  <p className="m-0 text-sm leading-[1.45]">
                    <b className="font-semibold">Done:</b> {u.done}
                  </p>
                  {u.next && (
                    <p className="m-0 text-sm leading-[1.45] text-ink-3">
                      <b className="font-semibold text-ink">Next:</b> {u.next}
                    </p>
                  )}
                  {u.blocker && (
                    <p className={cn("m-0 rounded-lg px-2.5 py-2 text-[13.5px] leading-[1.4]", u.needsMe ? "bg-danger-soft text-danger-ink" : "bg-warn-faint text-warn-ink")}>
                      <b className="font-bold">{u.needsMe ? `Needs ${CURRENT_USER.name}:` : "Blocker:"}</b> {u.blocker}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        ))}
      </div>

      <aside className="flex min-w-0 flex-[1_1_260px] flex-col gap-3.5">
        <div className={cn(card, "flex flex-col gap-2.5 p-[18px]")}>
          <h2 className="m-0 text-base font-bold">Today</h2>
          {names.map((n) => {
            const posted = data.updates.some((u) => u.date === t0 && u.who === n);
            return (
              <div key={n} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <Avatar name={n} size={26} />
                  {n}
                </span>
                <span className={cn("text-[12.5px] font-semibold", posted ? "text-accent" : "text-danger")}>{posted ? "Posted" : "Not yet"}</span>
              </div>
            );
          })}
        </div>
        <div className={cn(card, "flex flex-col gap-1.5 p-[18px]")}>
          <h2 className="m-0 text-base font-bold">Hours this week</h2>
          <span className="text-[30px] font-bold">{weekHours} h</span>
          <span className="text-[13px] text-muted">
            {data.estHours ? `Project estimate ${data.estHours} h. ` : ""}Hours come from daily updates.
          </span>
        </div>
      </aside>
    </div>
  );
}

/* ───────────────────────── Brief and deliverables ───────────────────────── */

export function BriefTab({ p, data, setData, onBrief }: TabProps & { p: Project; onBrief: (b: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [newDeliv, setNewDeliv] = useState("");
  const names = projectTeam(p).map((m) => m.name);
  const words = p.brief.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="flex flex-wrap items-start gap-[18px]">
      <section className={cn(card, "flex min-w-0 flex-[3_1_420px] flex-col gap-3 p-5")}>
        <div className="flex items-center justify-between gap-2.5">
          <h2 className="m-0 text-lg font-bold">Project brief</h2>
          <Button variant="secondary" size="sm" className="min-h-9 px-3.5 text-[13.5px]" onClick={() => setEditing((v) => !v)}>
            {editing ? "Done" : "Edit brief"}
          </Button>
        </div>
        {editing ? (
          <>
            <textarea
              value={p.brief}
              onChange={(e) => onBrief(e.target.value)}
              aria-label="Project brief"
              className="min-h-60 resize-y rounded-[10px] border border-line-input p-3 text-[15.5px] leading-[1.6]"
            />
            <span className={cn("text-[13px]", words > 500 ? "font-semibold text-danger" : "text-muted")}>{words} / 500 words</span>
          </>
        ) : (
          <>
            <p className="m-0 max-w-[70ch] text-[15.5px] leading-[1.65] whitespace-pre-line text-ink-2">
              {p.brief || <span className="text-muted">No brief yet. Use Edit brief to add one.</span>}
            </p>
            <span className="text-[13px] text-muted">{words} / 500 words</span>
          </>
        )}
      </section>

      <section className={cn(card, "flex min-w-0 flex-[2_1_340px] flex-col gap-2.5 p-5")}>
        <div className="flex items-baseline justify-between">
          <h2 className="m-0 text-lg font-bold">Deliverables</h2>
          <span className="text-[13px] text-muted">
            {data.delivs.filter((d) => d.status === "Approved").length} of {data.delivs.length} approved
          </span>
        </div>
        {data.delivs.map((d, i) => (
          <div key={i} className="flex flex-col gap-1.5 border-b border-line-soft py-2.5">
            <div className="flex items-center gap-2">
              <input
                value={d.name}
                onChange={(e) => patchAt(setData, "delivs", i, { name: e.target.value })}
                aria-label="Deliverable name"
                className="min-h-[38px] min-w-0 flex-1 rounded-lg border border-transparent bg-cell px-2.5 text-[14.5px] font-semibold"
              />
              <RemoveX label={`Remove ${d.name}`} onClick={() => dropAt(setData, "delivs", i)} />
            </div>
            <div className="flex gap-2">
              <select
                value={d.status}
                onChange={(e) => patchAt(setData, "delivs", i, { status: e.target.value as DelivStatus })}
                aria-label="Status"
                className={cn("min-h-[34px] flex-1 rounded-[17px] border-0 px-2 text-[13px] font-semibold", DELIV_STATUS_CLASS[d.status])}
              >
                {(["Not started", "In progress", "In review", "Approved"] as const).map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <select
                value={d.owner}
                onChange={(e) => patchAt(setData, "delivs", i, { owner: e.target.value })}
                aria-label="Owner"
                className="min-h-[34px] flex-1 rounded-[17px] border border-line-input bg-surface px-2 text-[13px]"
              >
                {[...new Set([...names, d.owner])].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const v = newDeliv.trim();
            if (!v) return;
            setData((x) => ({ ...x, delivs: [...x.delivs, { name: v, status: "Not started", owner: p.lead || CURRENT_USER.name }] }));
            setNewDeliv("");
          }}
          className="mt-1 flex gap-2"
        >
          <input
            value={newDeliv}
            onChange={(e) => setNewDeliv(e.target.value)}
            placeholder="Add a deliverable"
            aria-label="New deliverable"
            className="min-h-10 min-w-0 flex-1 rounded-[10px] border border-dashed border-line-dash px-2.5 text-[14.5px]"
          />
          <Button type="submit" size="sm" className="min-h-10 rounded-[10px] px-3.5">
            Add
          </Button>
        </form>
      </section>
    </div>
  );
}

/* ───────────────────────── Milestones ───────────────────────── */

export function MilestonesTab({ data, setData }: TabProps) {
  const t0 = today();
  const sorted = data.miles.map((m, i) => ({ ...m, i })).sort((a, b) => (a.date < b.date ? -1 : 1));
  const next = sorted.find((m) => !m.done);

  return (
    <section className={cn(card, "flex flex-col gap-1 p-5")}>
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="m-0 text-lg font-bold">Milestones</h2>
        <span className="text-[13px] text-muted">
          {data.miles.filter((m) => m.done).length} of {data.miles.length} done · next: {next ? `${next.name}, ${fmtShort(next.date)}` : "none"}
        </span>
      </div>
      {sorted.map((m, k) => {
        const overdue = !m.done && m.date < t0;
        const isNext = next?.i === m.i;
        const state = m.done ? "Done" : overdue ? "Overdue" : isNext ? `Next · ${daysBetween(t0, m.date)} days` : "Upcoming";
        const chip = m.done
          ? "bg-accent-tint text-accent-ink"
          : overdue
            ? "bg-danger-soft text-danger"
            : isNext
              ? "bg-info-soft text-info"
              : "bg-line-soft text-subtle";
        return (
          <div key={m.i} className="grid grid-cols-[32px_minmax(0,1fr)] gap-3.5">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex size-6 flex-none items-center justify-center rounded-full",
                  m.done ? "bg-accent" : isNext ? "border-[3px] border-accent bg-surface" : "border-2 border-line-dash-2 bg-surface",
                )}
              >
                {m.done && <Icon name="check" size={13} strokeWidth={3} className="text-white" />}
              </span>
              <span
                className="min-h-[18px] w-0.5 flex-1"
                style={{ background: k === sorted.length - 1 ? "transparent" : m.done ? "var(--color-accent)" : "#e3e6e3" }}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pb-4">
              <input
                value={m.name}
                onChange={(e) => patchAt(setData, "miles", m.i, { name: e.target.value })}
                aria-label="Milestone name"
                className="min-h-10 min-w-0 flex-[1_1_220px] rounded-lg border border-line-soft bg-surface px-2.5 text-[15px] font-semibold"
              />
              <input
                type="date"
                value={m.date}
                onChange={(e) => patchAt(setData, "miles", m.i, { date: e.target.value })}
                aria-label="Milestone date"
                className="min-h-10 flex-[0_1_160px] rounded-lg border border-line-soft px-2 text-sm"
              />
              <span className={cn("flex-none rounded-full px-2.5 py-[3px] text-[12.5px] font-semibold", chip)}>{state}</span>
              <label className="flex flex-none items-center gap-1.5 text-[13px] font-semibold">
                <input
                  type="checkbox"
                  checked={m.signoff}
                  onChange={() => patchAt(setData, "miles", m.i, { signoff: !m.signoff, done: !m.signoff ? true : m.done })}
                  className="m-0 size-[18px] accent-accent"
                />
                Client signed off
              </label>
              <RemoveX label="Remove milestone" onClick={() => dropAt(setData, "miles", m.i)} />
            </div>
          </div>
        );
      })}
      <Button
        variant="dashed"
        size="sm"
        className="self-start"
        onClick={() => setData((d) => ({ ...d, miles: [...d.miles, { name: "New milestone", date: today(), done: false, signoff: false }] }))}
      >
        Add milestone
      </Button>
    </section>
  );
}

/* ───────────────────────── SOP checklist ───────────────────────── */

export function SopTab({
  p,
  cur,
  gradient,
  data,
  setData,
  openStage,
  setOpenStage,
  onNextStage,
}: TabProps & {
  p: Project;
  cur: number;
  gradient: string[];
  openStage: number | null;
  setOpenStage: (i: number | null) => void;
  onNextStage: () => void;
}) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className={cn(card, "flex flex-wrap items-center justify-between gap-3 px-5 py-4")}>
        <span className="max-w-[70ch] text-sm leading-normal">
          Where the SOP says PM, the Project Lead (<b>{p.lead || "not named yet"}</b>) owns it. No reply from the client: reminder on day 3, escalation on
          day 5, to {CURRENT_USER.name} on day 7.
        </span>
        <Button onClick={onNextStage} disabled={cur >= 7} className="min-h-[42px] px-4 text-sm">
          {cur < 7 ? `Move to ${SOP[cur + 1].name}` : "Project closed"}
        </Button>
      </div>
      {SOP.map((st, i) => {
        const n = st.items.filter((_, j) => data.checks[`${i}-${j}`]).length;
        const open = openStage === i;
        return (
          <div key={st.name} className={cn("rounded-[14px] border border-line bg-surface", i === cur && "shadow-[inset_0_0_0_2px_var(--color-accent)]")}>
            <button
              type="button"
              onClick={() => setOpenStage(open ? null : i)}
              aria-expanded={open}
              className="flex w-full cursor-pointer items-center gap-3.5 border-0 bg-transparent px-[18px] py-3.5 text-left"
            >
              <span
                className={cn(
                  "flex size-[30px] flex-none items-center justify-center rounded-full text-[13px] font-bold",
                  i <= cur ? "text-white" : "bg-line-soft text-muted",
                )}
                style={i < cur ? { background: gradient[i] } : i === cur ? { background: "var(--color-accent)" } : undefined}
              >
                {i + 1}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[15.5px] font-bold">{st.name}</span>
                <span className="text-[12.5px] text-muted">{st.owner}</span>
              </span>
              <span
                className={cn(
                  "flex-none text-[12.5px] font-semibold",
                  n === st.items.length ? "text-accent" : i < cur ? "text-danger" : "text-muted",
                )}
              >
                {n} of {st.items.length}
              </span>
            </button>
            {open && (
              <div className="flex flex-col gap-2 pr-[18px] pb-4 pl-[62px]">
                <span className="text-[13px] text-muted">{st.obj}</span>
                {st.items.map((name, j) => {
                  const key = `${i}-${j}`;
                  return (
                    <label key={key} className="flex min-h-[30px] cursor-pointer items-center gap-2.5 text-[14.5px]">
                      <input
                        type="checkbox"
                        checked={!!data.checks[key]}
                        onChange={() =>
                          setData((d) => {
                            const checks = { ...d.checks };
                            if (checks[key]) delete checks[key];
                            else checks[key] = true;
                            return { ...d, checks };
                          })
                        }
                        className="m-0 size-[18px] flex-none accent-accent"
                      />
                      {name}
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

/* ───────────────────────── Calendar ───────────────────────── */

const EVENT_CLASS: Record<string, string> = {
  Milestone: "bg-accent text-white",
  Payment: "bg-danger-soft text-danger",
  Meeting: "bg-info-soft text-info",
  Review: "bg-violet-soft text-violet",
  Deadline: "bg-warn-soft text-warn",
  Leave: "bg-line-soft text-subtle",
};

export function CalendarTab({ p, data, setData }: TabProps & { p: Project }) {
  const [ym, setYm] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [ef, setEf] = useState<CalEvent>({ title: "", date: offsetDays(1), type: "Meeting" });
  const t0 = today();
  const shift = (n: number) => {
    const d = new Date(ym.y, ym.m + n, 1);
    setYm({ y: d.getFullYear(), m: d.getMonth() });
  };
  const all: { title: string; date: string; type: string }[] = [
    ...data.events,
    ...data.miles.map((m) => ({ title: m.name, date: m.date, type: "Milestone" })),
    ...data.pays.filter((x) => x.status !== "Paid").map((x) => ({ title: "Payment due", date: x.due, type: "Payment" })),
  ];

  return (
    <div className="flex flex-wrap items-start gap-[18px]">
      <section className={cn(card, "flex min-w-0 flex-[3_1_520px] flex-col gap-3 p-[18px]")}>
        <div className="flex items-center justify-between">
          <IconButton label="Previous month" onClick={() => shift(-1)} className="size-[38px] rounded-full border border-line-input bg-surface">
            <Icon name="chevronLeft" size={16} strokeWidth={2} />
          </IconButton>
          <h2 className="m-0 text-lg font-bold">{new Date(ym.y, ym.m, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h2>
          <IconButton label="Next month" onClick={() => shift(1)} className="size-[38px] rounded-full border border-line-input bg-surface">
            <Icon name="chevronRight" size={16} strokeWidth={2} />
          </IconButton>
        </div>
        <div className="grid grid-cols-7 gap-[5px]">
          {WEEKDAYS_SHORT.map((w) => (
            <span key={w} className="px-1.5 text-xs font-semibold text-muted">
              {w}
            </span>
          ))}
          {monthGrid(ym.y, ym.m).map((ds, i) => (
            <div
              key={i}
              className={cn(
                "flex min-h-[84px] flex-col gap-[3px] rounded-lg p-1.5",
                !ds ? "bg-transparent" : ds === t0 ? "bg-accent-soft" : ds >= p.start && ds <= p.end ? "bg-cell" : "bg-[#fbfbfb]",
              )}
            >
              <span className={cn("text-[12.5px] font-semibold", ds === t0 ? "text-accent" : "text-subtle")}>{ds ? Number(ds.slice(-2)) : ""}</span>
              {ds &&
                all
                  .filter((e) => e.date === ds)
                  .map((e, k) => (
                    <span key={k} className={cn("rounded px-[5px] py-0.5 text-[11px] leading-[1.25] font-semibold", EVENT_CLASS[e.type] ?? EVENT_CLASS.Meeting)}>
                      {e.title}
                    </span>
                  ))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3.5 text-[12.5px] text-subtle">
          {["Milestone", "Payment", "Meeting", "Review", "Deadline", "Leave"].map((n) => (
            <span key={n} className="inline-flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-[3px]", EVENT_CLASS[n])} />
              {n}
            </span>
          ))}
        </div>
      </section>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!ef.title.trim() || !ef.date) return;
          setData((d) => ({ ...d, events: [...d.events, { ...ef }] }));
          setEf({ ...ef, title: "" });
        }}
        className={cn(card, "flex min-w-0 flex-[1_1_260px] flex-col gap-2.5 p-[18px]")}
      >
        <h2 className="m-0 text-base font-bold">Add to the calendar</h2>
        <label className="flex flex-col gap-[5px] text-[13px] font-semibold">
          Title
          <input value={ef.title} onChange={(e) => setEf({ ...ef, title: e.target.value })} placeholder="e.g. Weekly client sync" className={cn(input, "min-h-[42px] font-normal")} />
        </label>
        <label className="flex flex-col gap-[5px] text-[13px] font-semibold">
          Date
          <input type="date" value={ef.date} onChange={(e) => setEf({ ...ef, date: e.target.value })} className={cn(input, "min-h-[42px] font-normal")} />
        </label>
        <label className="flex flex-col gap-[5px] text-[13px] font-semibold">
          Type
          <select value={ef.type} onChange={(e) => setEf({ ...ef, type: e.target.value as EventType })} className={cn(input, "min-h-[42px] bg-surface font-normal")}>
            <option>Meeting</option>
            <option>Deadline</option>
            <option>Review</option>
            <option>Leave</option>
          </select>
        </label>
        <Button type="submit" className="min-h-[42px] text-[14.5px]">
          Add event
        </Button>
        <span className="text-[12.5px] leading-[1.4] text-muted">Milestones and payment due dates show here on their own.</span>
      </form>
    </div>
  );
}

/* ───────────────────────── References ───────────────────────── */

const REF_TYPES: RefType[] = ["Design file", "Folder", "Inspiration", "Competitor", "Client asset"];

export function RefsTab({ data, setData }: TabProps) {
  const [type, setType] = useState<RefType | null>(null);
  const [rf, setRf] = useState<{ title: string; url: string; type: RefType }>({ title: "", url: "", type: "Design file" });
  const shown = data.refs.map((r, i) => ({ ...r, i })).filter((r) => !type || r.type === type);
  const small = "min-h-[38px] rounded-lg border border-line-input bg-surface px-2.5 text-sm";

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap gap-1.5">
        {[null, ...REF_TYPES].map((t) => (
          <button
            key={t ?? "all"}
            type="button"
            aria-pressed={type === t}
            onClick={() => setType(t)}
            className={cn("min-h-[34px] cursor-pointer rounded-[17px] px-3 text-[13px] font-semibold", pill(type === t))}
          >
            {t ?? "All"}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">
        {shown.map((r) => {
          // Only https links are opened; anything else stays on the page.
          const safe = /^https:\/\//.test(r.url) ? r.url : undefined;
          let host = r.url;
          try {
            host = new URL(r.url).hostname.replace(/^www\./, "");
          } catch {}
          return (
            <div key={r.i} className="flex flex-col gap-2 rounded-[14px] border border-line bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className={cn("rounded-full px-[9px] py-0.5 text-xs font-bold", REF_TYPE_CLASS[r.type])}>{r.type}</span>
                <RemoveX size={30} label={`Remove ${r.title}`} onClick={() => dropAt(setData, "refs", r.i)} />
              </div>
              <span className="text-[15.5px] font-bold">{r.title}</span>
              {r.note && <span className="text-[13px] leading-[1.4] text-muted">{r.note}</span>}
              {safe ? (
                <a href={safe} target="_blank" rel="noopener noreferrer" className="mt-auto truncate text-[13px] font-semibold text-accent no-underline">
                  Open {host}
                </a>
              ) : (
                <span className="mt-auto truncate text-[13px] text-muted">{host || "No link"}</span>
              )}
            </div>
          );
        })}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!rf.title.trim()) return;
            setData((d) => ({ ...d, refs: [...d.refs, { ...rf, note: "" }] }));
            setRf({ title: "", url: "", type: rf.type });
          }}
          className="flex flex-col gap-2 rounded-[14px] border-2 border-dashed border-line-dash-2 bg-transparent p-3.5"
        >
          <span className="text-sm font-bold">Add a reference</span>
          <input value={rf.title} onChange={(e) => setRf({ ...rf, title: e.target.value })} placeholder="Title" aria-label="Reference title" className={small} />
          <input value={rf.url} onChange={(e) => setRf({ ...rf, url: e.target.value })} placeholder="https://" aria-label="Link" className={small} />
          <div className="flex gap-2">
            <select value={rf.type} onChange={(e) => setRf({ ...rf, type: e.target.value as RefType })} aria-label="Type" className={cn(small, "flex-1 px-2")}>
              {REF_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <Button type="submit" size="sm" className="px-3.5">
              Add
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ───────────────────────── Payments ───────────────────────── */

export function PaymentsTab({ p, data, setData }: TabProps & { p: Project }) {
  const usd = p.market === "USA";
  const money = (n: number) => (usd ? "$" + Math.round(n).toLocaleString("en-US") : "₹" + Math.round(n).toLocaleString("en-IN"));
  const sum = (f: (s: PayStatus) => boolean) => data.pays.filter((x) => f(x.status)).reduce((t, x) => t + (Number(x.amount) || 0), 0);
  const fee = sum(() => true);
  const paid = sum((s) => s === "Paid");
  const overdue = sum((s) => s === "Overdue");
  const th = "border-b border-line px-2.5 py-3 font-semibold";

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap gap-3">
        {[
          { label: "Project fee", value: money(fee), cls: "" },
          { label: "Received", value: money(paid), cls: "text-accent" },
          { label: "Outstanding", value: money(fee - paid), cls: "", sub: overdue ? `${money(overdue)} overdue` : "" },
        ].map((s) => (
          <div key={s.label} className="flex flex-[1_1_160px] flex-col gap-1 rounded-[14px] border border-line bg-surface px-[18px] py-4">
            <span className="text-[13px] font-semibold text-muted">{s.label}</span>
            <span className={cn("text-[28px] font-bold", s.cls)}>{s.value}</span>
            {s.sub && <span className="text-[12.5px] font-semibold text-danger">{s.sub}</span>}
          </div>
        ))}
      </div>
      <p className="m-0 text-[13.5px] text-subtle">
        SOP rule: collect the balance before go-live, and never hand over DNS or credentials with money still owed.
      </p>
      <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="text-left text-[12.5px] text-muted">
              <th className={cn(th, "px-4")}>Milestone</th>
              <th className={cn(th, "text-right")}>Amount ({usd ? "USD" : "INR"})</th>
              <th className={th}>Due</th>
              <th className={cn(th, "px-4")}>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.pays.map((r, i) => (
              <tr key={i} className="border-b border-line-soft">
                <td className="px-4 py-2.5">
                  <input
                    value={r.name}
                    onChange={(e) => patchAt(setData, "pays", i, { name: e.target.value })}
                    aria-label="Payment milestone"
                    className="min-h-[38px] w-full rounded-lg border border-transparent bg-cell px-2 text-sm font-semibold"
                  />
                </td>
                <td className="px-2.5 py-2.5 text-right">
                  <input
                    type="number"
                    value={r.amount}
                    onChange={(e) => patchAt(setData, "pays", i, { amount: Number(e.target.value) })}
                    aria-label="Amount"
                    className="min-h-[38px] w-[110px] rounded-lg border border-line-soft px-2 text-right text-sm"
                  />
                </td>
                <td className="px-2.5 py-2.5">
                  <input
                    type="date"
                    value={r.due}
                    onChange={(e) => patchAt(setData, "pays", i, { due: e.target.value })}
                    aria-label="Due date"
                    className="min-h-[38px] rounded-lg border border-line-soft px-2 text-sm"
                  />
                </td>
                <td className="px-4 py-2.5">
                  <select
                    value={r.status}
                    onChange={(e) => patchAt(setData, "pays", i, { status: e.target.value as PayStatus })}
                    aria-label="Status"
                    className={cn("min-h-[34px] rounded-[17px] border-0 px-2.5 text-[13px] font-semibold", PAY_STATUS_CLASS[r.status])}
                  >
                    {(["Scheduled", "Sent", "Overdue", "Paid"] as const).map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {data.pays.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-muted">
                  No payment milestones yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Button
        variant="dashed"
        size="sm"
        className="self-start"
        onClick={() => setData((d) => ({ ...d, pays: [...d.pays, { name: "New payment", amount: 0, due: today(), status: "Scheduled" }] }))}
      >
        Add payment milestone
      </Button>
    </div>
  );
}
