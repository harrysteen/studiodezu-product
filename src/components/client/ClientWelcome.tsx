"use client";

import Link from "next/link";
import { useState } from "react";
import { PageMain } from "@/components/PageMain";
import { cn } from "@/lib/cn";
import { SETUP_STEPS, useClient } from "@/lib/client";

const card = "flex flex-col gap-3.5 rounded-2xl border border-line bg-surface px-[22px] py-5";

const TOUR = [
  { name: "Overview", tag: "HOME", href: "/client", line: "Status of all your projects, the latest links and what is waiting on you.", cls: "bg-violet-deep text-lime" },
  { name: "Projects", tag: "PRJ", href: "/client/projects/website", line: "Each project has daily updates, links and files, and approvals in one place.", cls: "bg-success text-white" },
  { name: "Team", tag: "TEAM", href: "/client/team", line: "Who is working with you and what they are best at.", cls: "bg-info text-white" },
  { name: "Calendar", tag: "CAL", href: "/client/calendar", line: "Weekly feedback calls, other meetings, and a button to request a meeting.", cls: "bg-info-soft text-info" },
  { name: "Finance", tag: "₹", href: "/client/finance", line: "Budget, invoices with payment links, and bank and tax details.", cls: "bg-lime-soft text-violet-dark" },
  { name: "Feedback", tag: "FB", href: "/client/feedback", line: "Rate work and people, and raise anything with Himajaa directly.", cls: "bg-warn-soft text-amber" },
];

const RHYTHM = [
  ["Every day", "A written update with links by 6:30 pm IST on each project page."],
  ["Every week", "A feedback call for each project, plus a short summary after."],
  ["At key stages", "You approve the work. Key sign-offs ask you to confirm, because later changes cost extra time and budget."],
  ["Every month", "A short check-in on how the project is going, and a maintenance report."],
  ["Invoices", "Sent at each milestone, due in 7 days, payable by link or bank transfer."],
  ["Anytime", "Ask on Slack, or raise an issue with Himajaa from Feedback."],
];

const NOTIFS = [
  ["daily", "Daily updates", "One summary at 6:30 pm IST"],
  ["approvals", "Waiting for your approval", "When something needs your sign-off"],
  ["invoices", "Invoices and receipts", "New invoices, reminders and receipts"],
  ["meetings", "Meetings", "Invites, changes and reminders"],
] as const;

export function ClientWelcome() {
  const { setup, setSetup } = useClient();
  const [toast, setToast] = useState("");
  const [tour, setTour] = useState(false);
  const [notifs, setNotifs] = useState<Record<string, string[]>>({ daily: ["Email"], approvals: ["Email", "Slack"], invoices: ["Email"], meetings: ["Email"] });

  const doneCount = SETUP_STEPS.filter((s) => setup[s.key]).length;
  const reqLeft = SETUP_STEPS.filter((s) => s.required && !setup[s.key]).length;
  const pct = Math.round((doneCount / SETUP_STEPS.length) * 100);

  return (
    <PageMain maxWidth={1180} className="gap-[18px] px-9 pt-7 pb-14">
      <section aria-labelledby="h-hi" className="theme-night flex flex-wrap items-center justify-between gap-6 rounded-[20px] bg-night-2 px-[30px] py-7 text-white">
        <div className="flex flex-[1_1_420px] flex-col gap-2.5">
          <span className="text-[13px] font-bold tracking-[0.08em] text-lime uppercase">Welcome to Studio Dezu</span>
          <h1 id="h-hi" className="m-0 text-[40px] leading-[1.1]">Hi Sumeet, good to have you here.</h1>
          <p className="m-0 max-w-[600px] text-base leading-[1.55] text-[#d9d4e3]">
            This is your space for everything we&apos;re building for Evoque Impact. See progress every day, give feedback, approve work, join meetings and pay invoices, all in one place.
          </p>
          <div className="mt-1 flex flex-wrap gap-2.5">
            <Link href="/client" className="inline-flex min-h-[46px] items-center rounded-[10px] bg-lime px-[18px] text-[15px] font-bold text-night-2 no-underline hover:text-night-2">
              Go to my overview
            </Link>
            <button
              type="button"
              onClick={() => {
                setTour(true);
                setToast("Here is what each section does. Tap any card to open it.");
                document.getElementById("h-tour")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="min-h-[46px] cursor-pointer rounded-[10px] border border-[#5a4d6e] bg-transparent px-[18px] text-[15px] font-bold text-white"
            >
              Show me around
            </button>
          </div>
        </div>
        <div className="flex flex-[0_1_260px] flex-col gap-2.5 rounded-2xl bg-[#1d1030] p-[18px]">
          <span className="text-sm text-[#d9d4e3]">Getting set up</span>
          <span className="text-[30px] font-bold">
            {doneCount} of {SETUP_STEPS.length} <span className="text-base font-semibold text-[#d9d4e3]">done</span>
          </span>
          <div role="img" aria-label={`${pct} percent set up`} className="h-2.5 overflow-hidden rounded-[5px] bg-[#3a2f4a]">
            <span className="block h-full bg-lime transition-[width]" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-[13.5px] text-[#d9d4e3]">
            {doneCount === SETUP_STEPS.length ? "All set. You're ready to go." : reqLeft ? `${reqLeft} step${reqLeft > 1 ? "s" : ""} needed before we start.` : "The essentials are done. The rest is optional."}
          </span>
        </div>
      </section>

      {toast && <div role="status" className="rounded-xl bg-lime-soft px-3.5 py-3 text-[14.5px] font-semibold text-violet-dark">{toast}</div>}

      <section aria-labelledby="h-steps" className={card}>
        <div className="flex flex-col gap-[3px]">
          <h2 id="h-steps" className="m-0 text-xl">Your next steps</h2>
          <span className="text-sm text-ink-3">A few things so we can start smoothly. Most take under a minute.</span>
        </div>
        <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
          {SETUP_STEPS.map((s, i) => {
            const d = !!setup[s.key];
            const external = s.href.startsWith("http");
            return (
              <li key={s.key} className={cn("flex flex-wrap items-center gap-3.5 rounded-[14px] px-4 py-3.5", d ? "bg-cell-2" : "border border-line")}>
                <span aria-hidden="true" className={cn("flex size-[34px] flex-none items-center justify-center rounded-full text-sm font-bold", d ? "bg-violet-deep text-lime" : "bg-track text-ink-2")}>
                  {d ? "✓" : i + 1}
                </span>
                <span className="flex min-w-0 flex-[1_1_300px] flex-col gap-[3px]">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className={cn("text-[15.5px] font-bold", d && "text-ink-3")}>{s.title}</span>
                    {s.required && !d && <span className="rounded-[10px] bg-warn-soft px-[9px] py-0.5 text-[11.5px] font-bold text-amber">Needed to start</span>}
                  </span>
                  <span className="text-[13.5px] text-ink-3">{s.line}</span>
                </span>
                {d ? (
                  <span className="flex items-center gap-2.5">
                    <span className="text-[13.5px] font-bold text-accent">✓ {s.doneText}</span>
                    <button type="button" onClick={() => setSetup(s.key, false)} className="min-h-9 cursor-pointer border-0 bg-transparent px-2.5 text-[13px] text-muted underline">Undo</button>
                  </span>
                ) : (
                  <span className="flex flex-wrap gap-2">
                    {external ? (
                      <a href={s.href} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-[10px] bg-accent px-3.5 text-sm font-bold text-white no-underline hover:bg-accent-hover hover:text-white">{s.cta}</a>
                    ) : (
                      <Link href={s.href} className="inline-flex min-h-11 items-center rounded-[10px] bg-accent px-3.5 text-sm font-bold text-white no-underline hover:bg-accent-hover hover:text-white">{s.cta}</Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSetup(s.key, true);
                        const left = SETUP_STEPS.filter((x) => x.key !== s.key && !setup[x.key]).length;
                        setToast(left ? "" : "All set. You're ready to go.");
                      }}
                      className="min-h-11 cursor-pointer rounded-[10px] border border-line-input bg-surface px-3.5 text-sm font-bold"
                    >
                      Mark as done
                    </button>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="h-tour" className={cn(card, tour && "shadow-[0_0_0_3px_#abff4f]")}>
        <div className="flex flex-col gap-[3px]">
          <h2 id="h-tour" className="m-0 text-xl">What&apos;s in here</h2>
          <span className="text-sm text-ink-3">Everything lives in the menu on the left.</span>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3">
          {TOUR.map((t) => (
            <Link key={t.name} href={t.href} className="flex flex-col gap-2 rounded-[14px] border border-line p-4 text-ink no-underline hover:border-line-dash">
              <span className="flex items-center gap-2.5">
                <span aria-hidden="true" className={cn("flex size-9 flex-none items-center justify-center rounded-[9px] text-[11px] font-bold", t.cls)}>{t.tag}</span>
                <span className="text-base font-bold">{t.name}</span>
              </span>
              <span className="text-sm leading-[1.45] text-ink-3">{t.line}</span>
              <span className="text-[13.5px] font-bold text-accent">Open {t.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-[18px]">
        <section aria-labelledby="h-how" className={card}>
          <h2 id="h-how" className="m-0 text-lg">How we work together</h2>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
            {RHYTHM.map(([when, what]) => (
              <li key={when} className="flex items-start gap-3">
                <span className="min-w-[92px] flex-none rounded-[10px] bg-[#f7fdef] px-2.5 py-[3px] text-center text-[12.5px] font-bold text-violet-dark">{when}</span>
                <span className="text-[14.5px] leading-[1.45]">{what}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="h-notif" className={card}>
          <div className="flex flex-col gap-[3px]">
            <h2 id="h-notif" className="m-0 text-lg">How should we notify you?</h2>
            <span className="text-sm text-ink-3">You can change this later in My profile.</span>
          </div>
          {NOTIFS.map(([k, name, line]) => (
            <div key={k} className="flex items-center justify-between gap-3 border-t border-track py-2">
              <span className="flex flex-col">
                <span className="text-[14.5px] font-bold">{name}</span>
                <span className="text-[13px] text-muted">{line}</span>
              </span>
              <div role="group" aria-label={name} className="flex gap-1.5">
                {["Email", "Slack"].map((c) => {
                  const on = notifs[k].includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setNotifs({ ...notifs, [k]: on ? notifs[k].filter((x) => x !== c) : notifs[k].concat(c) })}
                      className={cn("min-h-9 cursor-pointer rounded-full px-3 text-[13px] font-bold", on ? "border border-accent bg-lime-soft text-violet-dark" : "border border-line-input bg-surface text-ink-3")}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <button type="button" onClick={() => setToast("Saved. You can change this anytime in My profile.")} className="min-h-11 cursor-pointer self-start rounded-[10px] border-0 bg-accent px-3.5 text-sm font-bold text-white hover:bg-accent-hover">
            Save preferences
          </button>
        </section>
      </div>

      <section aria-labelledby="h-help" className="flex flex-wrap items-center justify-between gap-3.5 rounded-2xl border border-line bg-surface px-[22px] py-5">
        <span className="flex items-center gap-3.5">
          <span aria-hidden="true" className="flex size-12 flex-none items-center justify-center rounded-full bg-info text-lg font-bold text-white">R</span>
          <span className="flex flex-col gap-0.5">
            <h2 id="h-help" className="m-0 font-sans text-base font-bold">Questions? Rishita is your project lead.</h2>
            <span className="text-sm text-ink-3">She replies on Slack within the working day. For anything serious, you can always reach Himajaa directly.</span>
          </span>
        </span>
        <span className="flex flex-wrap gap-2">
          <a href="https://slack.com" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-[10px] bg-accent px-3.5 text-sm font-bold text-white no-underline hover:bg-accent-hover hover:text-white">Message on Slack</a>
          <Link href="/client/feedback" className="inline-flex min-h-11 items-center rounded-[10px] border border-line-input px-3.5 text-sm font-bold text-ink no-underline">Contact Himajaa</Link>
        </span>
      </section>
    </PageMain>
  );
}
