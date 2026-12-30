"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { daysBetween, parseYmd, ymd } from "@/lib/dates";
import { DESIGNERS, DEVELOPERS, PEOPLE } from "@/lib/people";
import {
  BANNER_SWATCHES,
  CLIENT_STATUS,
  clientInitials,
  PIPELINE_STAGES,
  RETAINER_DEFAULTS,
  SOP_STAGES,
  type ClientStatus,
  type MeetingSchedule,
  type MonthlyDeliverables,
  type Project,
  type ReportSchedule,
} from "@/lib/projects";
import { Button, IconButton } from "../ui/Button";
import { Input, Label, Select, Textarea } from "../ui/Field";
import { Icon } from "../ui/Icon";
import { Modal } from "../ui/Modal";

export type ProjectDraft = Omit<Project, "id" | "slug">;

type Props = {
  open: boolean;
  initial: ProjectDraft;
  editing: boolean;
  onClose: () => void;
  onSave: (d: ProjectDraft) => void;
  onDelete: () => void;
};

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ordinal = (n: number) =>
  n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
const MONTH_DATES = [
  ...Array.from({ length: 28 }, (_, i) => ({ v: String(i + 1), l: ordinal(i + 1) })),
  { v: "last", l: "Last day" },
];
const dayText = (date: string) => (date === "last" ? "the last day" : `the ${ordinal(Number(date))}`);

const choiceOn = "border-2 border-accent bg-accent-soft text-accent-ink";
const choiceOff = "border border-line-input bg-surface text-ink-2";
const smallControl = "min-h-11 rounded-[10px] border border-line-input bg-surface px-2.5 text-[15px]";

function Section({ title, aside, children, className }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 border-b border-line-soft px-7 py-4", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2.5">
        <h3 className="m-0 text-[13px] font-bold tracking-[0.02em] text-muted">{title}</h3>
        {aside}
      </div>
      {children}
    </div>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <IconButton label={label} onClick={onClick} className="size-10 rounded-lg bg-canvas text-muted">
      <Icon name="close" size={16} strokeWidth={2} />
    </IconButton>
  );
}

function nextWeekday(dayName: string) {
  const d = new Date();
  const want = WEEKDAYS.indexOf(dayName) + 1;
  d.setDate(d.getDate() + ((want - d.getDay() + 7) % 7 || 7));
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function contractMonths(start: string, end: string): string[] {
  if (!start || !end || start > end) return [];
  const a = parseYmd(start);
  const b = parseYmd(end);
  const out: string[] = [];
  for (let d = new Date(a.getFullYear(), a.getMonth(), 1); d <= b && out.length < 36; d = new Date(d.getFullYear(), d.getMonth() + 1, 1))
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  return out;
}

const monthLabel = (k: string) => {
  const [y, m] = k.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
};

export function ProjectDialog({ open, initial, editing, onClose, onSave, onDelete }: Props) {
  const [f, setF] = useState<ProjectDraft>(initial);
  const [confirmDel, setConfirmDel] = useState(false);
  const [rmSel, setRmSel] = useState("std");

  useEffect(() => {
    if (open) {
      setF(initial);
      setConfirmDel(false);
      setRmSel("std");
    }
  }, [open, initial]);

  const set = <K extends keyof ProjectDraft>(k: K, v: ProjectDraft[K]) => setF((x) => ({ ...x, [k]: v }));
  const isRet = f.type === "Retainer";
  const words = f.brief.trim().split(/\s+/).filter(Boolean).length;
  const briefOver = words > 500;
  const dur = f.start && f.end ? daysBetween(f.start, f.end) : null;
  const months = contractMonths(f.start, f.end);

  // Retainer schedule
  const monthly = { ...RETAINER_DEFAULTS.monthly, ...f.monthly };
  const meet: MeetingSchedule = { ...RETAINER_DEFAULTS.meet, ...f.meet };
  const rep: ReportSchedule = { ...RETAINER_DEFAULTS.rep, ...f.rep };
  const sel = rmSel === "std" || months.includes(rmSel) ? rmSel : "std";
  const custom = sel !== "std" && !!monthly[sel];
  const locked = sel !== "std" && !custom;
  const curList = sel === "std" ? monthly.std : (monthly[sel] ?? monthly.std);
  const setMonthList = (area: keyof MonthlyDeliverables, arr: string[]) =>
    set("monthly", { ...monthly, [sel]: { ...curList, [area]: arr } });

  const milesOutside = f.milestones.some((m) => m.date && (m.date < f.start || m.date > f.end));

  const pickType = (t: ProjectDraft["type"]) => {
    const next = { ...f, type: t };
    // Retainers default to a one-year contract.
    if (t === "Retainer" && next.start) {
      const st = parseYmd(next.start);
      if (!next.end || daysBetween(next.start, next.end) < 120)
        next.end = ymd(new Date(st.getFullYear() + 1, st.getMonth(), st.getDate() - 1));
    }
    setF(next);
  };

  const toggleIn = (key: "designers" | "devs", n: string) =>
    set(key, f[key].includes(n) ? f[key].filter((x) => x !== n) : [...f[key], n]);

  const devOptions = [...DEVELOPERS, ...PEOPLE.filter((n) => !DEVELOPERS.includes(n) && n !== "Himajaa" && !DESIGNERS.includes(n))];

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="project-dialog-title"
      maxWidth={760}
      className="flex flex-col overflow-hidden"
      onSubmit={() => {
        if (!f.name.trim() || briefOver) return;
        onSave({
          ...f,
          name: f.name.trim(),
          deliverables: f.deliverables.filter((x) => x.trim()),
          milestones: f.milestones.filter((m) => m.name.trim()),
        });
      }}
    >
      <div className="relative h-[72px]" style={{ background: f.color }}>
        <span
          className="absolute -bottom-6 left-7 flex size-[52px] items-center justify-center rounded-xl bg-surface text-lg font-bold shadow-logo"
          style={{ color: f.color }}
        >
          {clientInitials(f.client || f.name)}
        </span>
        <IconButton label="Close" onClick={onClose} className="absolute top-3.5 right-3.5 size-10 rounded-full bg-white/90">
          <Icon name="close" size={18} strokeWidth={2} />
        </IconButton>
      </div>
      <div className="flex flex-col gap-1 px-7 pt-[38px] pb-2">
        <h2 id="project-dialog-title" className="m-0 text-2xl font-bold">
          {editing ? "Edit project" : "Add new project"}
        </h2>
        <p className="m-0 text-sm text-muted">Fields marked * are required. Everything can be edited later.</p>
      </div>

      <Section title="Basics" className="gap-3.5">
        <div className="grid grid-cols-2 gap-3">
          {(
            [
              ["Market", "market", ["India", "USA"]],
              ["Type", "type", ["One-time", "Retainer"]],
            ] as const
          ).map(([label, k, opts]) => (
            <div key={k} className="flex flex-col gap-1.5">
              <span className="text-[13.5px] font-semibold">{label} *</span>
              <div role="radiogroup" aria-label={label} className="flex gap-2">
                {opts.map((o) => {
                  const on = f[k] === o;
                  return (
                    <button
                      key={o}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => (k === "type" ? pickType(o as ProjectDraft["type"]) : set("market", o as ProjectDraft["market"]))}
                      className={cn("min-h-[46px] flex-1 cursor-pointer rounded-[10px] text-[15px] font-semibold", on ? choiceOn : choiceOff)}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Label label="Name of the project *">
            <Input value={f.name} onChange={(e) => set("name", e.target.value)} required placeholder="e.g. Website redesign" />
          </Label>
          <Label label="Client *">
            <Input value={f.client} onChange={(e) => set("client", e.target.value)} required placeholder="Client company" />
          </Label>
        </div>
        {isRet && (
          <Label label={`Monthly retainer (${f.market === "USA" ? "$" : "₹"})`} className="max-w-[340px]">
            <Input
              type="number"
              value={f.fee}
              onChange={(e) => set("fee", e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="e.g. 60000"
            />
          </Label>
        )}
        <Label
          label={
            <span className="flex justify-between">
              Description<span className="font-medium text-muted">{f.desc.length} / 160</span>
            </span>
          }
        >
          <Textarea
            value={f.desc}
            onChange={(e) => set("desc", e.target.value)}
            maxLength={160}
            rows={2}
            placeholder="One or two lines that sum up the project"
            className="min-h-16 resize-none"
          />
        </Label>
        <div className="flex flex-col gap-1.5">
          <span className="text-[13.5px] font-semibold">{isRet ? "Contract dates" : "Project dates"} *</span>
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex flex-[1_1_180px] flex-col gap-1 text-[12.5px] text-muted">
              Start date
              <Input type="date" value={f.start} onChange={(e) => set("start", e.target.value)} required className="px-2.5 font-normal text-ink" />
            </label>
            <span className="pt-[18px] text-sm text-muted">to</span>
            <label className="flex flex-[1_1_180px] flex-col gap-1 text-[12.5px] text-muted">
              End date
              <Input type="date" value={f.end} onChange={(e) => set("end", e.target.value)} required className="px-2.5 font-normal text-ink" />
            </label>
            <span className={cn("flex-none pt-[18px] text-[13.5px] font-semibold", dur !== null && dur < 0 ? "text-danger" : "text-muted")}>
              {dur === null ? "" : dur < 0 ? "End is before start" : isRet ? `${months.length} months` : dur >= 14 ? `${Math.round(dur / 7)} weeks` : `${dur} days`}
            </span>
          </div>
        </div>
      </Section>

      <Section title="Client status">
        <div role="radiogroup" aria-label="Client status" className="grid grid-cols-3 gap-2.5">
          {(Object.keys(CLIENT_STATUS) as ClientStatus[]).map((name) => {
            const cs = CLIENT_STATUS[name];
            const on = f.clientStatus === name;
            return (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => set("clientStatus", name)}
                className={cn("flex min-h-16 cursor-pointer flex-col gap-0.5 rounded-xl px-3 py-2.5 text-left", !on && "border border-line-input bg-surface")}
                style={on ? { border: `2px solid ${cs.dot}`, background: cs.bg } : undefined}
              >
                <span className="flex items-center gap-2 text-[15px] font-bold">
                  <span className="size-2.5 rounded-full" style={{ background: cs.dot }} />
                  {name}
                </span>
                <span className="text-[12.5px] font-medium text-muted">{cs.hint}</span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Assigned team" className="gap-3.5">
        <Label label="Team lead" className="max-w-[340px]">
          <Select value={f.lead} onChange={(e) => set("lead", e.target.value)}>
            <option value="">Not named yet</option>
            {PEOPLE.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </Select>
        </Label>
        {(
          [
            ["Designers", "designers", DESIGNERS],
            ["Developer", "devs", devOptions],
          ] as const
        ).map(([legend, key, names]) => (
          <fieldset key={key} className="m-0 border-0 p-0">
            <legend className="mb-2 p-0 text-[13.5px] font-semibold">{legend}</legend>
            <div className="flex flex-wrap gap-2">
              {names.map((n) => {
                const on = f[key].includes(n);
                return (
                  <label
                    key={n}
                    className={cn(
                      "inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-[19px] px-3 text-sm font-medium",
                      on ? "bg-accent-soft text-accent-ink shadow-[inset_0_0_0_1px_#9fd3cc]" : "bg-canvas text-ink-2",
                    )}
                  >
                    <input type="checkbox" checked={on} onChange={() => toggleIn(key, n)} className="m-0 size-4 accent-accent" />
                    {n}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </Section>

      <Section
        title="Project brief"
        aside={
          <span className={cn("text-[13px] font-semibold", briefOver ? "text-danger" : words > 450 ? "text-warn" : "text-muted")}>
            {words} / 500 words
          </span>
        }
        className="gap-2.5"
      >
        <textarea
          aria-label="Project brief, up to 500 words"
          value={f.brief}
          onChange={(e) => set("brief", e.target.value)}
          placeholder="Background, goals, audience, what success looks like, constraints, references"
          className={cn("min-h-[180px] resize-y rounded-[10px] border p-3 text-[15.5px] leading-[1.55]", briefOver ? "border-danger-dot" : "border-line-input")}
        />
        {briefOver && <span className="text-[13px] font-semibold text-danger">The brief is over 500 words. Shorten it to save.</span>}
      </Section>

      {isRet ? (
        <>
          <Section
            title="Deliverables for each month"
            aside={
              <span className="text-[12.5px] text-muted">
                {months.length
                  ? `${months.length} months · ${months.filter((k) => f.monthly?.[k]).length} changed from the standard list`
                  : "Set the contract dates to see the months"}
              </span>
            }
          >
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {[{ k: "std", name: "Every month", sub: "Standard list" }, ...months.map((k) => ({ k, name: monthLabel(k), sub: f.monthly?.[k] ? "Changed" : "Standard" }))].map((c) => (
                <button
                  key={c.k}
                  type="button"
                  aria-pressed={sel === c.k}
                  onClick={() => setRmSel(c.k)}
                  className={cn(
                    "flex min-h-11 flex-none cursor-pointer flex-col items-start gap-px rounded-[10px] px-3 py-1",
                    sel === c.k ? "border-2 border-accent bg-accent-soft" : "border border-line-input bg-surface",
                  )}
                >
                  <span className="text-[13.5px] font-bold">{c.name}</span>
                  <span className={cn("text-[11px]", c.sub === "Changed" ? "font-semibold text-warn" : "text-muted")}>{c.sub}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-2.5 rounded-xl bg-cell-2 px-3.5 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <span className="text-sm font-bold">
                  {sel === "std" ? "Standard list for every month" : monthLabel(sel) + (custom ? " · changed for this month" : "")}
                </span>
                {locked && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className="min-h-[34px] text-[13px]"
                    onClick={() => set("monthly", { ...monthly, [sel]: { design: [...monthly.std.design], dev: [...monthly.std.dev] } })}
                  >
                    Change this month only
                  </Button>
                )}
                {custom && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="min-h-[34px] text-[13px]"
                    onClick={() => {
                      const m = { ...monthly };
                      delete m[sel];
                      set("monthly", m);
                    }}
                  >
                    Use the standard list again
                  </Button>
                )}
              </div>
              {locked && (
                <span className="text-[13px] text-muted">
                  This month uses the standard list below. Change it only if this month is different.
                </span>
              )}
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    ["design", "Design", "#a3156b", "e.g. 8 social creatives"],
                    ["dev", "Development", "#2546c9", "e.g. Plugin and security updates"],
                  ] as const
                ).map(([area, name, color, ph]) => (
                  <div key={area} className="flex flex-col gap-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-bold">
                      <span className="size-[9px] rounded-[3px]" style={{ background: color }} />
                      {name}
                    </span>
                    {curList[area].map((v, i) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <input
                          value={v}
                          disabled={locked}
                          aria-label={`${name} deliverable`}
                          placeholder={ph}
                          onChange={(e) => setMonthList(area, curList[area].map((x, j) => (j === i ? e.target.value : x)))}
                          className="min-h-[38px] min-w-0 flex-1 rounded-lg border border-line-input bg-surface px-2.5 text-sm disabled:text-muted"
                        />
                        {!locked && (
                          <IconButton
                            label="Remove"
                            onClick={() => setMonthList(area, curList[area].filter((_, j) => j !== i))}
                            className="size-8 rounded-md bg-transparent text-faint"
                          >
                            <Icon name="close" size={14} strokeWidth={2} />
                          </IconButton>
                        )}
                      </div>
                    ))}
                    {!locked && (
                      <Button variant="dashed" size="sm" className="min-h-8 self-start px-2.5 text-[13px]" onClick={() => setMonthList(area, [...curList[area], ""])}>
                        + Add
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Section>

          <Section title="Recurring client meeting">
            <div className="grid grid-cols-3 gap-3">
              <Label label="How often">
                <select value={meet.freq} onChange={(e) => set("meet", { ...meet, freq: e.target.value as MeetingSchedule["freq"] })} className={smallControl}>
                  <option>Weekly</option>
                  <option>Every two weeks</option>
                  <option>Monthly</option>
                </select>
              </Label>
              {meet.freq === "Monthly" ? (
                <Label label="Date of the month">
                  <select value={meet.date} onChange={(e) => set("meet", { ...meet, date: e.target.value })} className={smallControl}>
                    {MONTH_DATES.map((d) => (
                      <option key={d.v} value={d.v}>{d.l}</option>
                    ))}
                  </select>
                </Label>
              ) : (
                <Label label="Day">
                  <select value={meet.day} onChange={(e) => set("meet", { ...meet, day: e.target.value })} className={smallControl}>
                    {WEEKDAYS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </Label>
              )}
              <Label label="Time">
                <input type="time" value={meet.time} onChange={(e) => set("meet", { ...meet, time: e.target.value })} className={smallControl} />
              </Label>
            </div>
            <Label label="First meeting on">
              <input type="date" value={meet.first} onChange={(e) => set("meet", { ...meet, first: e.target.value })} className={cn(smallControl, "max-w-[220px]")} />
            </Label>
            <span className="text-[13px] text-muted">
              {meet.freq === "Monthly" ? `On ${dayText(meet.date)} of every month` : `${meet.freq === "Weekly" ? "Every" : "Every other"} ${meet.day}`} at {meet.time}
              {meet.first
                ? `, starting ${parseYmd(meet.first).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
                : meet.freq !== "Monthly"
                  ? `, next on ${nextWeekday(meet.day)}`
                  : ""}
              . It goes on the calendar under Client calls, and the team gets a reminder the day before.
            </span>
          </Section>

          <Section title="Reports to the client">
            <div role="radiogroup" aria-label="Report frequency" className="flex max-w-[360px] gap-2">
              {(["Weekly", "Monthly"] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={rep.freq === o}
                  onClick={() => set("rep", { ...rep, freq: o })}
                  className={cn("min-h-11 flex-1 cursor-pointer rounded-[10px] text-[15px] font-semibold", rep.freq === o ? choiceOn : choiceOff)}
                >
                  {o}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3">
              {rep.freq === "Weekly" ? (
                <Label label="Send every">
                  <select value={rep.day} onChange={(e) => set("rep", { ...rep, day: e.target.value })} className={smallControl}>
                    {WEEKDAYS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </Label>
              ) : (
                <Label label="Send on">
                  <select value={rep.date} onChange={(e) => set("rep", { ...rep, date: e.target.value })} className={smallControl}>
                    {MONTH_DATES.map((d) => (
                      <option key={d.v} value={d.v}>{d.l}</option>
                    ))}
                  </select>
                </Label>
              )}
              <Label label="Sent by">
                <select value={rep.via} onChange={(e) => set("rep", { ...rep, via: e.target.value as ReportSchedule["via"] })} className={smallControl}>
                  <option>Email</option>
                  <option>WhatsApp</option>
                  <option>Slack</option>
                  <option>Shared doc</option>
                </select>
              </Label>
              <Label label="Prepared by">
                <select value={rep.who} onChange={(e) => set("rep", { ...rep, who: e.target.value })} className={smallControl}>
                  {PEOPLE.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </Label>
            </div>
            <span className="text-[13px] text-muted">
              {rep.freq === "Weekly" ? `A weekly report every ${rep.day}` : `A monthly report on ${dayText(rep.date)}`}, sent by {rep.via} and prepared by{" "}
              {rep.who}. {rep.who} gets a reminder {rep.freq === "Weekly" ? "the day before" : "two days before"}.
            </span>
          </Section>
        </>
      ) : (
        <>
          <Section title="Expected deliverables" className="gap-2.5">
            {f.deliverables.map((d, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-[22px] flex-none text-[13px] font-semibold text-faint">{i + 1}.</span>
                <input
                  value={d}
                  onChange={(e) => set("deliverables", f.deliverables.map((x, j) => (j === i ? e.target.value : x)))}
                  aria-label={`Deliverable ${i + 1}`}
                  placeholder="e.g. Logo suite in SVG and PNG"
                  className="min-h-[42px] min-w-0 flex-1 rounded-[10px] border border-line-input px-3 text-[15px]"
                />
                <RemoveButton label={`Remove deliverable ${i + 1}`} onClick={() => set("deliverables", f.deliverables.filter((_, j) => j !== i))} />
              </div>
            ))}
            <Button variant="dashed" size="sm" className="self-start" onClick={() => set("deliverables", [...f.deliverables, ""])}>
              <Icon name="plus" size={16} strokeWidth={2.2} />
              Add deliverable
            </Button>
          </Section>

          <Section title="Milestones" className="gap-2.5">
            {f.milestones.map((m, i) => {
              const outside = m.date && (m.date < f.start || m.date > f.end);
              const update = (patch: Partial<typeof m>) => set("milestones", f.milestones.map((x, j) => (j === i ? { ...x, ...patch } : x)));
              return (
                <div key={i} className="flex flex-wrap items-center gap-2">
                  <span className="flex size-[22px] flex-none items-center justify-center rounded-full border-2 border-accent text-[11px] font-bold text-accent">
                    {i + 1}
                  </span>
                  <input
                    value={m.name}
                    onChange={(e) => update({ name: e.target.value })}
                    aria-label={`Milestone ${i + 1} name`}
                    placeholder="e.g. Design sign-off"
                    className="min-h-[42px] min-w-0 flex-[1_1_240px] rounded-[10px] border border-line-input px-3 text-[15px]"
                  />
                  <input
                    type="date"
                    value={m.date}
                    onChange={(e) => update({ date: e.target.value })}
                    aria-label={`Milestone ${i + 1} date`}
                    className={cn("min-h-[42px] flex-[0_1_170px] rounded-[10px] border px-2.5 text-[15px]", outside ? "border-[#f79009]" : "border-line-input")}
                  />
                  <RemoveButton label={`Remove milestone ${i + 1}`} onClick={() => set("milestones", f.milestones.filter((_, j) => j !== i))} />
                </div>
              );
            })}
            <div className="flex flex-wrap gap-2">
              <Button variant="dashed" size="sm" onClick={() => set("milestones", [...f.milestones, { name: "", date: "" }])}>
                <Icon name="plus" size={16} strokeWidth={2.2} />
                Add milestone
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="text-ink-2"
                onClick={() => {
                  const a = parseYmd(f.start).getTime();
                  const span = Math.max(1, parseYmd(f.end).getTime() - a);
                  const plan: [string, number][] = [
                    ["Client kickoff", 0.05],
                    ["Design sign-off", 0.45],
                    ["Development complete", 0.75],
                    ["QA and client UAT", 0.88],
                    ["Go live", 1],
                  ];
                  set("milestones", plan.map(([name, r]) => ({ name, date: ymd(new Date(a + span * r)) })));
                }}
              >
                Use the SOP milestones
              </Button>
            </div>
            {milesOutside && <span className="text-[13px] font-semibold text-warn">A milestone falls outside the project dates.</span>}
          </Section>
        </>
      )}

      <details className="border-b border-line-soft px-7 py-3.5">
        <summary className="flex min-h-8 cursor-pointer items-center text-sm font-semibold">
          More settings: list, stage, status, banner, waiting on me
        </summary>
        <div className="flex flex-col gap-3.5 pt-3">
          <div className="grid grid-cols-3 gap-3">
            <Label label="List">
              <select
                value={f.tab}
                onChange={(e) => {
                  const t = e.target.value as ProjectDraft["tab"];
                  setF((x) => ({ ...x, tab: t, stage: t === "pipeline" ? "Lead" : t === "completed" ? "Closure" : "Internal kickoff" }));
                }}
                className={smallControl}
              >
                <option value="current">Current</option>
                <option value="pipeline">Pipeline</option>
                <option value="completed">Completed</option>
              </select>
            </Label>
            <Label label="Stage">
              <select value={f.stage} onChange={(e) => set("stage", e.target.value)} className={smallControl}>
                {(f.tab === "pipeline" ? PIPELINE_STAGES : SOP_STAGES).map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Label>
            <Label label="Status">
              <select value={f.health} onChange={(e) => set("health", e.target.value as ProjectDraft["health"])} className={smallControl}>
                <option>On track</option>
                <option>At risk</option>
                <option>Waiting on client</option>
                <option>Paused</option>
                <option>Delivered</option>
              </select>
            </Label>
          </div>
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 p-0 text-[13.5px] font-semibold">Banner colour</legend>
            <div className="flex flex-wrap gap-2">
              {BANNER_SWATCHES.map(([name, hex]) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Banner colour ${name}`}
                  aria-pressed={f.color === hex}
                  onClick={() => set("color", hex)}
                  className="size-[34px] cursor-pointer rounded-full border-0"
                  style={{ background: hex, boxShadow: f.color === hex ? `0 0 0 3px #fff, 0 0 0 5px ${hex}` : undefined }}
                />
              ))}
            </div>
          </fieldset>
          <div className="flex flex-col gap-2.5 rounded-xl bg-danger-faint px-3.5 py-3">
            <label className="flex cursor-pointer items-center gap-2.5 text-[14.5px] font-semibold text-danger-ink">
              <input
                type="checkbox"
                checked={f.needsMe}
                onChange={() => set("needsMe", !f.needsMe)}
                className="m-0 size-5 accent-danger-dot"
              />
              This project is waiting on me
            </label>
            {f.needsMe && (
              <input
                value={f.needsNote}
                onChange={(e) => set("needsNote", e.target.value)}
                placeholder="What do they need from you?"
                aria-label="What do they need from you?"
                className="min-h-[42px] rounded-lg border border-danger-line bg-surface px-3 text-[15px]"
              />
            )}
          </div>
        </div>
      </details>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-2.5 border-t border-line-soft bg-surface px-7 py-4">
        <span>
          {editing && (
            <Button variant="danger" onClick={() => (confirmDel ? onDelete() : setConfirmDel(true))}>
              {confirmDel ? "Tap again to delete" : "Delete"}
            </Button>
          )}
        </span>
        <span className="flex gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={briefOver} className="px-[22px]">
            {editing ? "Save changes" : "Add project"}
          </Button>
        </span>
      </div>
    </Modal>
  );
}
