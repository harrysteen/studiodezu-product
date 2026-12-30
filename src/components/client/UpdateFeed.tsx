"use client";

import { cn } from "@/lib/cn";
import { CLIENT_PROJECTS, PERSON_COLOR, groupByDay, timeLabel, type ClientUpdate } from "@/lib/client";

/** Daily updates from the team, grouped by day. */
export function UpdateFeed({ list, showProject, emptyText }: { list: ClientUpdate[]; showProject?: boolean; emptyText: string }) {
  const days = groupByDay(list);
  if (days.length === 0) return <p className="m-0 rounded-xl bg-cell-2 p-[18px] text-[14.5px] text-ink-3">{emptyText}</p>;
  return (
    <>
      {days.map((d) => (
        <div key={d.key} className="flex flex-col gap-2.5">
          <h3 className="mt-1.5 mb-0 font-sans text-sm font-bold text-muted">{d.label}</h3>
          {d.items.map((u) => {
            const mine = u.who === "You";
            return (
              <article key={u.id} className={cn("flex gap-3.5 rounded-[14px] px-4 py-3.5", mine ? "border border-[#e4d9f5] bg-[#faf7ff]" : "border border-track")}>
                <span aria-hidden="true" className="flex size-9 flex-none items-center justify-center rounded-full text-[13px] font-bold text-white" style={{ background: PERSON_COLOR[u.who] ?? "#645e6e" }}>
                  {mine ? "SA" : u.who[0]}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="flex flex-wrap items-center gap-2 text-[13.5px]">
                    <strong>{u.who}</strong>
                    <span className="text-muted">{timeLabel(u.ts)}</span>
                    {showProject && !mine && (
                      <span className={cn("rounded-[10px] px-2.5 py-[3px] text-[12.5px] font-bold", CLIENT_PROJECTS[u.p].tagCls)}>{CLIENT_PROJECTS[u.p].short}</span>
                    )}
                    {mine && <span className="rounded-[10px] bg-violet-deep px-2.5 py-[3px] text-[12.5px] font-bold text-lime">Your question</span>}
                  </span>
                  <p className="m-0 text-[15px] leading-normal">{u.text}</p>
                  {u.next && <p className="m-0 text-sm text-ink-3"><strong>Next:</strong> {u.next}</p>}
                  {u.link && (
                    <a href={u.link.url} target="_blank" rel="noopener" className="inline-flex min-h-[34px] items-center self-start rounded-lg bg-[#f7fdef] px-3 text-[13.5px] font-bold text-accent no-underline">
                      {u.link.tag} · {u.link.title}
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ))}
    </>
  );
}

export function LatestLink({ link, when, className }: { link: { tag: string; title: string; url: string }; when: string; className?: string }) {
  return (
    <a href={link.url} target="_blank" rel="noopener" className={cn("flex items-center gap-3 rounded-xl border border-[#d3f5ad] px-3.5 py-3 text-ink no-underline", className)}>
      <span aria-hidden="true" className="flex size-9 flex-none items-center justify-center rounded-lg bg-violet-deep text-[11px] font-bold text-white">{link.tag}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[12.5px] font-bold text-accent">Latest link · {when}</span>
        <span className="truncate text-[14.5px] font-semibold">{link.title}</span>
      </span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg>
    </a>
  );
}
