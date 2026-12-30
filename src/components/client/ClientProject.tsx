"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PageMain } from "@/components/PageMain";
import { Segmented } from "@/components/ui/Segmented";
import { cn } from "@/lib/cn";
import { rangeStart, useClient, whenLabel, type Approval } from "@/lib/client";
import { BUILD_STAGES, BUILD_STAGE_NOW } from "./ClientHome";
import { LatestLink, UpdateFeed } from "./UpdateFeed";

type Tab = "overview" | "updates" | "links" | "approvals";
const card = "flex flex-col gap-3.5 rounded-2xl border border-line bg-surface px-[22px] py-5";
const STAGE_DAYS = [-60, -52, -34, 10, 34, 40, 44, 50];

const DELIVERABLES: [string, "Done" | "In progress" | "Not started"][] = [
  ["Sitemap and wireframes", "Done"],
  ["Home page design", "Done"],
  ["Inner page designs (8 pages)", "In progress"],
  ["Icon set", "Done"],
  ["Responsive website build", "In progress"],
  ["Donation form with Razorpay", "Not started"],
  ["Content upload", "Not started"],
  ["Training video and handover", "Not started"],
];
const DEL_CLS = {
  Done: ["bg-success-soft text-success", "bg-violet-deep text-white", "✓"],
  "In progress": ["bg-info-soft text-[#2f3196]", "bg-lime text-violet-deep", "•"],
  "Not started": ["bg-seg text-muted", "bg-line text-muted", ""],
} as const;

const LINKS = [
  ["Figma", "FIG", "#17121f", "Designs (view and comment)", "https://figma.com"],
  ["Staging site", "WEB", "#2f6b2a", "Preview of the new website", "https://example.com"],
  ["Shared Drive", "DRV", "#2f6b2a", "Send us photos and content", "https://drive.google.com"],
  ["Project plan", "DOC", "#3d3fb8", "Scope, timeline and milestones", "https://docs.google.com"],
];
const COMMS = [
  ["Weekly call", "MEET", "#3d3fb8", "Google Meet · Thursdays, 11 am", "https://meet.google.com"],
  ["Email", "MAIL", "#645e6e", "For invoices and formal sign-offs", "#"],
];

function LinkTile({ l }: { l: string[] }) {
  const [name, tag, bg, line, url] = l;
  return (
    <a href={url} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-xl border border-line p-3.5 text-ink no-underline hover:border-line-dash">
      <span aria-hidden="true" className="flex size-[38px] flex-none items-center justify-center rounded-[9px] text-[11px] font-bold text-white" style={{ background: bg }}>{tag}</span>
      <span className="flex flex-col">
        <span className="text-[15px] font-bold">{name}</span>
        <span className="text-[13px] text-muted">{line}</span>
      </span>
    </a>
  );
}

export function ClientProject() {
  const { updates, ask, approvals, setApproval, finishApproval, history, photosSent, setPhotosSent } = useClient();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const tab = (params.get("tab") as Tab) || "overview";
  const [range, setRange] = useState("all");
  const [toast, setToast] = useState("");
  const [question, setQuestion] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState<{ id: string; ack: boolean; err: string } | null>(null);

  const web = updates.filter((u) => u.p === "web");
  const linked = web.filter((u) => u.link).sort((a, b) => b.ts - a.ts);
  const now = new Date();
  const dt = (n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const waiting = approvals.length + (photosSent ? 0 : 1);
  const cur = BUILD_STAGE_NOW - 1;
  const modal = confirm ? approvals.find((a) => a.id === confirm.id) : undefined;

  useEffect(() => {
    if (!confirm) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setConfirm(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirm]);

  function go(t: Tab) {
    setToast("");
    router.replace(t === "overview" ? pathname : `${pathname}?tab=${t}`, { scroll: false });
  }

  function finish(a: Approval, result: "Approved" | "Changes asked") {
    finishApproval(a, result);
    setToast(result === "Approved" ? "Signed off. The team can move ahead." : "Sent to the team. They'll share a new version.");
  }

  const tabs: { k: Tab; name: string; badge?: number }[] = [
    { k: "overview", name: "Overview", badge: waiting },
    { k: "updates", name: "Updates" },
    { k: "links", name: "Links and files" },
    { k: "approvals", name: "Approvals", badge: approvals.length },
  ];

  return (
    <PageMain maxWidth={1180} className="gap-[18px] px-9 pt-7 pb-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="m-0 text-sm text-muted">Evoque Impact · Website build</p>
          <h1 className="m-0 text-[40px] leading-[1.1]">Website redesign</h1>
          <span className="flex flex-wrap items-center gap-2.5 text-sm text-ink-3">
            <span className={cn("rounded-[10px] px-2.5 py-[3px] text-[12.5px] font-bold", waiting ? "bg-warn-soft text-amber" : "bg-success-soft text-success")}>
              {waiting ? "Waiting on you" : "On track"}
            </span>
            Stage {BUILD_STAGE_NOW} of {BUILD_STAGES.length} · {BUILD_STAGES[cur]} · lead Rishita
          </span>
        </div>
        {linked[0]?.link && <LatestLink link={linked[0].link} when={whenLabel(linked[0].ts)} className="max-w-[380px] bg-surface" />}
      </header>

      <div role="tablist" aria-label="Project sections" className="flex gap-1 overflow-x-auto border-b border-line-input">
        {tabs.map((t) => {
          const on = tab === t.k;
          return (
            <button
              key={t.k}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => go(t.k)}
              className={cn(
                "inline-flex min-h-12 flex-none cursor-pointer items-center gap-2 border-0 bg-transparent px-4 text-[15px] whitespace-nowrap",
                on ? "font-bold text-accent shadow-[inset_0_-3px_0_var(--color-accent)]" : "font-medium text-ink-3",
              )}
            >
              {t.name}
              {t.badge ? <span className="rounded-[10px] bg-warn px-2.5 py-[3px] text-[12.5px] font-bold text-white">{t.badge}</span> : null}
            </button>
          );
        })}
      </div>

      {toast && <div role="status" className="rounded-xl bg-lime-soft px-4 py-3 text-[15px] font-semibold text-violet-dark">{toast}</div>}

      {tab === "overview" && (
        <>
          {waiting > 0 && (
            <section aria-labelledby="h-wait" className="flex flex-col gap-3.5 rounded-2xl border border-[#fed7aa] bg-warn-faint px-[22px] py-5">
              <h2 id="h-wait" className="m-0 text-[17px]">Waiting on you</h2>
              {approvals.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-3">
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[15px] font-bold">Sign off: {a.title}</span>
                    <span className="text-[13.5px] text-ink-3">{a.due}</span>
                  </span>
                  <button type="button" onClick={() => go("approvals")} className="min-h-11 cursor-pointer rounded-[10px] border-0 bg-accent px-3.5 text-sm font-bold text-white hover:bg-accent-hover">
                    Review and sign off
                  </button>
                </div>
              ))}
              {!photosSent && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-3">
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[15px] font-bold">Send the photos for the Programs page</span>
                    <span className="text-[13.5px] text-ink-3">Needed by 16 Dec</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotosSent(true);
                      setToast("Thanks! Rishita has been told.");
                    }}
                    className="min-h-11 cursor-pointer rounded-[10px] border-0 bg-lime px-3.5 text-sm font-bold text-violet-deep"
                  >
                    I&apos;ve sent them
                  </button>
                </div>
              )}
            </section>
          )}

          <section aria-labelledby="h-tl" className={card}>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="h-tl" className="m-0 text-[19px]">Timeline</h2>
              <span className="text-sm text-ink-3">
                {Math.round(((cur + 0.5) / BUILD_STAGES.length) * 100)}% done · launch planned for {dt(44)}
              </span>
            </div>
            <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-2 p-0">
              {BUILD_STAGES.map((name, i) => {
                const done = i < cur;
                const isNow = i === cur;
                return (
                  <li key={name} className={cn("flex flex-col gap-1.5 rounded-xl p-3", isNow ? "bg-lime-soft shadow-[inset_0_0_0_2px_var(--color-accent)]" : done ? "bg-[#f7fdef]" : "bg-cell-2")}>
                    <span className={cn("flex items-center gap-1.5 text-[12.5px] font-bold", done ? "text-success" : isNow ? "text-accent" : "text-faint")}>
                      {done ? "✓ Done" : isNow ? "● Now" : "○ Coming up"}
                    </span>
                    <span className="text-[14.5px] font-bold">{name}</span>
                    <span className="text-[12.5px] text-muted">{(done ? "Finished " : isNow ? "Sign-off " : "Planned ") + dt(STAGE_DAYS[i])}</span>
                  </li>
                );
              })}
            </ol>
          </section>

          <div className="flex flex-wrap items-start gap-[18px]">
            <section aria-labelledby="h-del" className={cn(card, "min-w-0 flex-[999_1_420px]")}>
              <h2 id="h-del" className="m-0 text-[19px]">What we&apos;re delivering</h2>
              <ul className="m-0 flex list-none flex-col p-0">
                {DELIVERABLES.map(([name, st]) => (
                  <li key={name} className="flex items-center justify-between gap-3 border-t border-track py-[11px]">
                    <span className="flex items-center gap-2.5 text-[15px]">
                      <span aria-hidden="true" className={cn("flex size-5 items-center justify-center rounded-full text-xs font-bold", DEL_CLS[st][1])}>{DEL_CLS[st][2]}</span>
                      {name}
                    </span>
                    <span className={cn("rounded-[10px] px-2.5 py-[3px] text-[12.5px] font-bold", DEL_CLS[st][0])}>{st}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="h-team" className={cn(card, "min-w-0 flex-[1_1_280px]")}>
              <h2 id="h-team" className="m-0 text-[17px]">Your team</h2>
              {[["Rishita", "#3d3fb8", "Project lead · your main contact"], ["Sunny", "#2f6b2a", "Designer"], ["Kumar", "#a3156b", "Developer"]].map(([name, color, role]) => (
                <div key={name} className="flex items-center gap-3">
                  <span aria-hidden="true" className="flex size-[38px] flex-none items-center justify-center rounded-full font-bold text-white" style={{ background: color }}>{name[0]}</span>
                  <span className="flex flex-col">
                    <span className="text-[15px] font-bold">{name}</span>
                    <span className="text-[13px] text-muted">{role}</span>
                  </span>
                </div>
              ))}
              <span className="border-t border-track pt-2.5 text-[13px] text-muted">Weekly call: Thursdays, 11 am IST</span>
            </section>
          </div>
        </>
      )}

      {tab === "updates" && (
        <>
          <section aria-labelledby="h-ask" className={card}>
            <h2 id="h-ask" className="m-0 text-[17px]">Ask Rishita a question</h2>
            <form
              className="flex flex-wrap gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const q = question.trim();
                if (q.length < 5) return setToast("Please type your question first.");
                ask("web", q);
                setQuestion("");
                setRange("all");
                setToast("Sent. The team will reply here.");
              }}
            >
              <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="For example: Can we add a volunteer sign-up form?" aria-label="Your question" className="min-h-11 flex-[1_1_320px] rounded-[10px] border border-line-input px-3 text-[15px]" />
              <button type="submit" className="min-h-11 cursor-pointer rounded-[10px] border-0 bg-accent px-4 text-sm font-bold text-white hover:bg-accent-hover">Send</button>
            </form>
            <span className="text-[13px] text-muted">Rishita usually replies the same working day.</span>
          </section>
          <section aria-labelledby="h-up" className={card}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="h-up" className="m-0 text-xl">Daily updates</h2>
              <Segmented
                label="When"
                size="md"
                track="dark"
                value={range}
                onChange={setRange}
                options={[{ value: "today", label: "Today" }, { value: "week", label: "This week" }, { value: "month", label: "This month" }, { value: "all", label: "All" }]}
              />
            </div>
            <UpdateFeed list={web.filter((u) => u.ts >= rangeStart(range))} emptyText={range === "today" ? "No updates yet today. The team posts by 6:30 pm." : "No updates in this period."} />
          </section>
        </>
      )}

      {tab === "links" && (
        <>
          <section aria-labelledby="h-comms" className={card}>
            <h2 id="h-comms" className="m-0 text-[19px]">Communication</h2>
            <p className="-mt-1.5 mb-0 text-sm text-ink-3">Talk to the team here. Slack is the fastest way to reach us.</p>
            <a href="https://slack.com" target="_blank" rel="noopener" className="flex flex-wrap items-center gap-3.5 rounded-[14px] border border-[#d3f5ad] bg-[#f7fdef] px-[18px] py-4 text-ink no-underline">
              <span aria-hidden="true" className="flex size-[46px] flex-none items-center justify-center rounded-[11px] bg-[#4a154b] text-xs font-bold text-white">SLK</span>
              <span className="flex flex-[1_1_220px] flex-col gap-[3px]">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-[16.5px] font-bold">#evoque-dezu</span>
                  <span className="rounded-[10px] bg-violet-deep px-2.5 py-[3px] text-xs font-bold text-white">Main channel</span>
                </span>
                <span className="text-[13.5px] text-ink-3">Shared channel with Rishita and the team. Questions, feedback and quick calls. Replies within the working day.</span>
              </span>
              <span className="inline-flex min-h-11 items-center rounded-[10px] bg-accent px-3.5 text-sm font-bold text-white">Open in Slack</span>
            </a>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-2.5">
              {COMMS.map((l) => <LinkTile key={l[0]} l={l} />)}
            </div>
          </section>
          <section aria-labelledby="h-links" className={card}>
            <h2 id="h-links" className="m-0 text-[19px]">Project links</h2>
            <p className="-mt-1.5 mb-0 text-sm text-ink-3">Where the work lives: designs, the preview site, files and the plan.</p>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-2.5">
              {LINKS.map((l) => <LinkTile key={l[0]} l={l} />)}
            </div>
          </section>
          <section aria-labelledby="h-daily" className={card}>
            <h2 id="h-daily" className="m-0 text-[19px]">Work links by day</h2>
            <ul className="m-0 flex list-none flex-col p-0">
              {linked.map((u) => (
                <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-track py-[11px]">
                  <span className="flex flex-col">
                    <span className="text-[15px] font-semibold">{u.link!.title}</span>
                    <span className="text-[13px] text-muted">{whenLabel(u.ts)} · shared by {u.who}</span>
                  </span>
                  <a href={u.link!.url} target="_blank" rel="noopener" className="inline-flex min-h-[34px] items-center rounded-lg bg-[#f7fdef] px-3 text-[13.5px] font-bold text-accent no-underline">
                    Open {u.link!.tag}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {tab === "approvals" && (
        <>
          <section aria-labelledby="h-ap" className={card}>
            <h2 id="h-ap" className="m-0 text-[19px]">Needs your sign-off</h2>
            {approvals.length === 0 && <p className="m-0 text-[14.5px] text-muted">Nothing to sign off right now.</p>}
            {approvals.map((a) => {
              const err = errors[a.id];
              const setErr = (v: string) => setErrors((e) => ({ ...e, [a.id]: v }));
              return (
                <div key={a.id} className="flex flex-col gap-2.5 rounded-[14px] border border-[#fed7aa] bg-[#fffaf5] px-4 py-3.5">
                  <div className="flex flex-wrap justify-between gap-3">
                    <span className="flex flex-col gap-0.5">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold">{a.title}</span>
                        {a.critical && <span className="rounded-[10px] bg-warn px-2.5 py-[3px] text-[12.5px] font-bold text-white">Key stage sign-off</span>}
                      </span>
                      <span className="text-[13.5px] text-ink-3">{a.desc}</span>
                      <span className="text-[12.5px] font-bold text-warn">{a.due}</span>
                    </span>
                    <a href={a.url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center self-start rounded-lg border border-line-input bg-surface px-3.5 text-[13.5px] font-bold text-ink no-underline">Review it</a>
                  </div>
                  {a.options.length > 0 && (
                    <div role="radiogroup" aria-label="Pick an option" className="flex flex-wrap gap-2">
                      {a.options.map((o) => {
                        const on = a.pick === o;
                        return (
                          <button
                            key={o}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => {
                              setApproval(a.id, { pick: o });
                              setErr("");
                            }}
                            className={cn("min-h-11 cursor-pointer rounded-full px-3.5 text-sm font-semibold", on ? "border border-accent bg-accent text-white" : "border border-line-input bg-surface text-ink-2")}
                          >
                            {o}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <textarea
                    value={a.note}
                    onChange={(e) => {
                      setApproval(a.id, { note: e.target.value });
                      setErr("");
                    }}
                    placeholder="Comments for the team (needed if you ask for changes)"
                    aria-label="Comments"
                    className="min-h-16 resize-y rounded-[10px] border border-line-input bg-surface px-3 py-2.5 text-[15px] leading-[1.45]"
                  />
                  {err && <span role="alert" className="text-[13.5px] font-semibold text-danger">{err}</span>}
                  <span className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (a.options.length && !a.pick) return setErr("Please pick an option first.");
                        setConfirm({ id: a.id, ack: false, err: "" });
                      }}
                      className="min-h-11 cursor-pointer rounded-[10px] border-0 bg-lime px-4 text-sm font-bold text-violet-deep"
                    >
                      {a.options.length ? `Go with ${a.pick || "this option"}` : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (a.note.trim().length < 5) return setErr("Please tell the team what to change.");
                        finish(a, "Changes asked");
                      }}
                      className="min-h-11 cursor-pointer rounded-[10px] border border-danger-line bg-danger-faint px-4 text-sm font-bold text-danger"
                    >
                      Ask for changes
                    </button>
                  </span>
                </div>
              );
            })}
          </section>
          <section aria-labelledby="h-hist" className={card}>
            <h2 id="h-hist" className="m-0 text-[19px]">Signed off so far</h2>
            <ul className="m-0 flex list-none flex-col p-0">
              {history.slice().sort((x, y) => y.ts - x.ts).map((h) => (
                <li key={h.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-track py-[11px]">
                  <span className="flex flex-col">
                    <span className="text-[15px] font-semibold">{h.title}</span>
                    {h.note && <span className="text-[13px] text-muted">“{h.note}”</span>}
                  </span>
                  <span className="flex flex-col items-end">
                    <span className={cn("rounded-[10px] px-2.5 py-[3px] text-[12.5px] font-bold", h.result === "Approved" ? "bg-success-soft text-success" : "bg-warn-soft text-amber")}>{h.result}</span>
                    <span className="mt-[3px] text-[12.5px] text-muted">{new Date(h.ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {confirm && modal && (
        <div className="fixed inset-0 z-50 box-border flex items-start justify-center bg-ink/45 px-6 pt-[140px] pb-6" onClick={(e) => e.target === e.currentTarget && setConfirm(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="h-confirm" className="box-border flex w-full max-w-[520px] flex-col gap-4 rounded-[18px] bg-surface px-7 py-[26px] shadow-modal">
            <h2 id="h-confirm" className="m-0 text-[22px] leading-[1.25]">Are you sure you want to sign off?</h2>
            <div className="flex flex-col gap-1 rounded-xl bg-cell-2 px-3.5 py-3">
              <span className="text-base font-bold">{modal.title}</span>
              {modal.pick && <span className="text-sm text-ink-2">Your choice: <strong>{modal.pick}</strong></span>}
              {modal.note.trim() && <span className="text-sm text-ink-3">Your note: “{modal.note.trim()}”</span>}
            </div>
            {modal.critical && (
              <>
                <div role="note" className="flex gap-3 rounded-xl border border-[#fdba74] bg-warn-faint px-4 py-3.5">
                  <span aria-hidden="true" className="flex size-[26px] flex-none items-center justify-center rounded-full bg-warn font-extrabold text-white">!</span>
                  <span className="flex flex-col gap-1 text-[14.5px] leading-normal text-[#4a2508]">
                    <strong>This is a key stage: {modal.stage}</strong>
                    Once you sign off, the team moves to the next stage. Going back to change this step later will need extra budget and time, which we&apos;ll quote before starting.
                  </span>
                </div>
                <label className="flex cursor-pointer items-start gap-2.5 text-[14.5px]">
                  <input type="checkbox" checked={confirm.ack} onChange={() => setConfirm({ ...confirm, ack: !confirm.ack, err: "" })} className="mt-0.5 size-[18px] flex-none accent-[#2a0b4b]" />
                  I understand that changes after sign-off may cost extra and move the timeline.
                </label>
              </>
            )}
            {confirm.err && <span role="alert" className="text-[13.5px] font-semibold text-danger">{confirm.err}</span>}
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setConfirm(null)} className="min-h-11 cursor-pointer rounded-[10px] border border-line-input bg-surface px-3.5 text-sm font-bold text-ink-2">Not yet, go back</button>
              <button
                type="button"
                aria-disabled={modal.critical && !confirm.ack}
                onClick={() => {
                  if (modal.critical && !confirm.ack) return setConfirm({ ...confirm, err: "Please tick the box to confirm you have read this." });
                  setConfirm(null);
                  finish(modal, "Approved");
                }}
                className={cn("min-h-11 cursor-pointer rounded-[10px] border-0 px-4 text-sm font-bold", modal.critical && !confirm.ack ? "bg-lime/45 text-violet-deep/60" : "bg-lime text-violet-deep")}
              >
                Yes, sign off
              </button>
            </div>
          </div>
        </div>
      )}
    </PageMain>
  );
}
