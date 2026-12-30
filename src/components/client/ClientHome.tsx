"use client";

import Link from "next/link";
import { useState } from "react";
import { PageMain } from "@/components/PageMain";
import { Segmented } from "@/components/ui/Segmented";
import { cn } from "@/lib/cn";
import { CLIENT_PROJECTS, rangeStart, useClient, whenLabel, type ClientProjectKey } from "@/lib/client";
import { LatestLink, UpdateFeed } from "./UpdateFeed";

export const BUILD_STAGES = ["Kickoff", "Discovery", "Wireframes", "Visual design", "Development", "Content and QA", "Launch", "Handover"];
export const BUILD_STAGE_NOW = 4;

const card = "flex flex-col gap-3.5 rounded-2xl border border-line bg-surface px-[22px] py-5";

export function ClientHome() {
  const { updates, approvals, photosSent, setPhotosSent, waitingCount } = useClient();
  const [proj, setProj] = useState<"all" | ClientProjectKey>("all");
  const [range, setRange] = useState("week");
  const [toast, setToast] = useState("");
  const now = new Date();
  const h = now.getHours();

  const latest = (k: ClientProjectKey) => updates.filter((u) => u.p === k && u.link).sort((a, b) => b.ts - a.ts)[0];
  const from = rangeStart(range);
  const list = updates.filter((u) => u.ts >= from && (proj === "all" || u.p === proj));
  const plus = (n: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);

  return (
    <PageMain maxWidth={1180} className="gap-5 px-9 pt-7 pb-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="m-0 text-sm text-muted">{now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="m-0 text-[40px] leading-[1.1]">{h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"}, Sumeet</h1>
          <p className="mt-0.5 mb-0 text-[15px] text-ink-3">Here&apos;s where your projects with Studio Dezu stand today.</p>
        </div>
        <Link href="/client/team" className="inline-flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-sm text-ink no-underline">
          <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full bg-info text-[13px] font-bold text-white">R</span>
          <span className="flex flex-col leading-[1.25]">
            <span className="font-bold">Rishita</span>
            <span className="text-[12.5px] text-muted">Your project lead</span>
          </span>
        </Link>
      </header>

      {waitingCount > 0 && (
        <section aria-labelledby="h-wait" className="flex flex-col gap-3.5 rounded-2xl border border-[#fed7aa] bg-warn-faint px-[22px] py-5">
          <h2 id="h-wait" className="m-0 flex items-center gap-2 text-[17px]">
            Waiting on you <span className="rounded-[10px] bg-warn px-2.5 py-[3px] text-[12.5px] font-bold text-white">{waitingCount}</span>
          </h2>
          {approvals.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-3">
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px] font-bold">{a.options.length ? `Pick an option for the ${a.title.toLowerCase()}` : `Sign off: ${a.title}`}</span>
                <span className="text-[13.5px] text-ink-3">{CLIENT_PROJECTS.web.name} · {a.due}</span>
              </span>
              <span className="flex flex-wrap gap-2">
                <a href={a.url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-lg border border-line-input bg-surface px-3.5 text-[13.5px] font-bold text-ink no-underline">
                  {a.options.length ? `See the ${a.options.length} options` : "Review it"}
                </a>
                <Link href="/client/projects/website?tab=approvals" className="inline-flex min-h-11 items-center rounded-lg bg-accent px-3.5 text-[13.5px] font-bold text-white no-underline hover:bg-accent-hover hover:text-white">
                  {a.options.length ? "Choose one" : "Review and sign off"}
                </Link>
              </span>
            </div>
          ))}
          {!photosSent && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-3">
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px] font-bold">Send the photos for the Programs page</span>
                <span className="text-[13.5px] text-ink-3">{CLIENT_PROJECTS.web.name} · Needed by 16 Dec</span>
              </span>
              <span className="flex flex-wrap gap-2">
                <a href="https://drive.google.com" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-lg border border-line-input bg-surface px-3.5 text-[13.5px] font-bold text-ink no-underline">Open upload folder</a>
                <button
                  type="button"
                  onClick={() => {
                    setPhotosSent(true);
                    setToast("Thanks! Rishita has been told.");
                  }}
                  className="min-h-11 cursor-pointer rounded-lg border-0 bg-lime px-3.5 text-[13.5px] font-bold text-violet-deep"
                >
                  Sent
                </button>
              </span>
            </div>
          )}
        </section>
      )}
      {toast && <div role="status" className="rounded-xl bg-lime-soft px-4 py-3 text-[15px] font-semibold text-violet-dark">{toast}</div>}

      <section aria-label="Your projects" className="grid grid-cols-[repeat(auto-fit,minmax(340px,1fr))] gap-4">
        <article className={card}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-[12.5px] font-bold tracking-[0.06em] text-muted uppercase">{CLIENT_PROJECTS.web.type}</span>
              <h2 className="m-0 text-[21px]">{CLIENT_PROJECTS.web.name}</h2>
            </div>
            <span className={cn("flex-none rounded-[10px] px-2.5 py-[3px] text-[12.5px] font-bold", waitingCount ? "bg-warn-soft text-amber" : "bg-success-soft text-success")}>
              {waitingCount ? "Waiting on you" : "On track"}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex justify-between text-sm">
              <span><strong>Stage {BUILD_STAGE_NOW} of {BUILD_STAGES.length}:</strong> {BUILD_STAGES[BUILD_STAGE_NOW - 1]}</span>
              <span className="text-muted">{Math.round(((BUILD_STAGE_NOW - 0.5) / BUILD_STAGES.length) * 100)}% done</span>
            </div>
            <div aria-hidden="true" className="flex gap-1">
              {BUILD_STAGES.map((n, i) => (
                <span key={n} title={n} className={cn("h-2 flex-1 rounded", i < BUILD_STAGE_NOW - 1 ? "bg-success" : i === BUILD_STAGE_NOW - 1 ? "bg-lime" : "bg-line")} />
              ))}
            </div>
            <span className="text-[13.5px] text-ink-3">
              Next: <strong>Design sign-off</strong> · {plus(10).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
            </span>
          </div>
          {latest("web")?.link && <LatestLink link={latest("web").link!} when={whenLabel(latest("web").ts)} className="bg-[#f7fdef]" />}
          <Link href={CLIENT_PROJECTS.web.href} className="self-start text-sm font-bold">Open project</Link>
        </article>

        <article className={card}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-[12.5px] font-bold tracking-[0.06em] text-muted uppercase">{CLIENT_PROJECTS.ret.type}</span>
              <h2 className="m-0 text-[21px]">{CLIENT_PROJECTS.ret.name}</h2>
            </div>
            <span className="flex-none rounded-[10px] bg-success-soft px-2.5 py-[3px] text-[12.5px] font-bold text-success">Running smoothly</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[["4", "Requests done this month"], ["1", "In progress"], ["99.9%", "Site uptime"]].map(([v, k]) => (
              <div key={k} className="flex flex-col gap-0.5 rounded-[10px] bg-cell-2 p-2.5">
                <span className="text-xl font-bold">{v}</span>
                <span className="text-[12.5px] text-muted">{k}</span>
              </div>
            ))}
          </div>
          <span className="text-[13.5px] text-ink-3">
            Next monthly report on {new Date(now.getFullYear(), now.getMonth() + 1, 0).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}. Renews on 1 April.
          </span>
          {latest("ret")?.link && <LatestLink link={latest("ret").link!} when={whenLabel(latest("ret").ts)} className="bg-[#f7fdef]" />}
          <Link href={CLIENT_PROJECTS.ret.href} className="self-start text-sm font-bold">Open project</Link>
        </article>
      </section>

      <section aria-labelledby="h-up" className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="h-up" className="m-0 text-xl">Updates</h2>
          <div className="flex flex-wrap gap-2.5">
            <Segmented
              label="Project"
              size="md"
              track="dark"
              value={proj}
              onChange={setProj}
              options={[{ value: "all", label: "All projects" }, { value: "web", label: "Website" }, { value: "ret", label: "Maintenance" }]}
            />
            <Segmented
              label="When"
              size="md"
              track="dark"
              value={range}
              onChange={setRange}
              options={[{ value: "today", label: "Today" }, { value: "week", label: "This week" }, { value: "month", label: "This month" }]}
            />
          </div>
        </div>
        <UpdateFeed list={list} showProject emptyText={range === "today" ? "No updates yet today. The team posts by 6:30 pm." : "No updates in this period."} />
      </section>
    </PageMain>
  );
}
