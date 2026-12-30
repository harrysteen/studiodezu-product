"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

/**
 * Client side of the product. The logged-in client is Sumeet Ahuja of Evoque Impact
 * (prototype). Updates, approvals and set-up steps live here so the overview,
 * the project pages and the side menu stay in step.
 */

export const CLIENT_USER = { name: "Sumeet Ahuja", initials: "SA", company: "Evoque Impact" };

export type ClientProjectKey = "web" | "ret";

export const CLIENT_PROJECTS: Record<
  ClientProjectKey,
  { name: string; short: string; type: string; href: string; tagCls: string }
> = {
  web: { name: "Website redesign", short: "Website", type: "Website build", href: "/client/projects/website", tagCls: "bg-info-soft text-[#2f3196]" },
  ret: { name: "Website maintenance", short: "Maintenance (retainer)", type: "Retainer · monthly", href: "/client/projects/maintenance", tagCls: "bg-violet-soft text-[#6b21a8]" },
};

export type ClientLink = { tag: string; title: string; url: string };
export type ClientUpdate = { id: string; p: ClientProjectKey; who: string; ts: number; text: string; next?: string; link?: ClientLink };
export type Approval = {
  id: string;
  title: string;
  desc: string;
  due: string;
  url: string;
  options: string[];
  pick: string;
  note: string;
  critical: boolean;
  stage?: string;
};
export type SignOff = { id: string; title: string; result: "Approved" | "Changes asked"; note: string; ts: number };

function at(d: number, h: number, m = 0) {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate() + d, h, m).getTime();
}

function seedUpdates(): ClientUpdate[] {
  return [
    { id: "u1", p: "web", who: "Rishita", ts: at(0, 12, 40), text: "Mobile layouts for the Programs and Donate pages are ready. We tightened the donation form to 3 steps.", next: "Desktop polish for Programs, then hand over to development on Monday.", link: { tag: "Figma", title: "Programs and Donate · mobile", url: "https://figma.com" } },
    { id: "u2", p: "ret", who: "Bhanu", ts: at(0, 10, 15), text: "Plugin and security updates done. Site speed checked: home page loads in 1.8 seconds on mobile.", link: { tag: "Report", title: "Weekly health check", url: "https://docs.google.com" } },
    { id: "u3", p: "web", who: "Kumar", ts: at(-1, 18, 5), text: "Staging site is live with the new home page and About page. Forms are not connected yet.", next: "Connect the contact form to your email tomorrow.", link: { tag: "Staging", title: "staging.evoqueimpact.org", url: "https://example.com" } },
    { id: "u4", p: "ret", who: "Bhanu", ts: at(-2, 16, 30), text: "Updated the team page with the two new trustees you sent. Photos are cropped to match the others.", link: { tag: "Live", title: "Team page", url: "https://example.com" } },
    { id: "u5", p: "web", who: "Rishita", ts: at(-3, 19, 0), text: "Shared three options for the impact numbers section. Option B uses your annual report figures.", next: "Waiting for your pick to move ahead.", link: { tag: "Figma", title: "Impact section · 3 options", url: "https://figma.com" } },
    { id: "u6", p: "web", who: "Sunny", ts: at(-9, 17, 20), text: "Icon set for the five program areas is done and added to the design system.", link: { tag: "Figma", title: "Program icons", url: "https://figma.com" } },
    { id: "u7", p: "ret", who: "Bhanu", ts: at(-16, 15, 0), text: "November maintenance report is ready: 6 requests done, uptime 99.9%.", link: { tag: "Report", title: "November report", url: "https://docs.google.com" } },
    { id: "u8", p: "web", who: "Rishita", ts: at(-17, 18, 30), text: "Home page design approved by you. Moving to inner pages.", link: { tag: "Figma", title: "Home page · final", url: "https://figma.com" } },
  ];
}

const SEED_APPROVALS: Approval[] = [
  { id: "a1", title: "Impact numbers section", desc: "Pick one of the three layouts.", due: "Needed by Monday", url: "https://figma.com", options: ["Option A", "Option B", "Option C"], pick: "", note: "", critical: false },
  { id: "a2", title: "Programs and Donate pages · mobile", desc: "Final sign-off on the visual design. After this, development starts.", due: "Needed by 18 Dec", url: "https://figma.com", options: [], pick: "", note: "", critical: true, stage: "Visual design sign-off" },
];

function seedHistory(): SignOff[] {
  return [
    { id: "h1", title: "Home page design", result: "Approved", note: "Love the hero photo. Go ahead.", ts: at(-17, 11) },
    { id: "h2", title: "Sitemap and wireframes", result: "Approved", note: "", ts: at(-34, 16) },
    { id: "h3", title: "Moodboard", result: "Changes asked", note: "Less corporate, more grassroots photos please.", ts: at(-45, 12) },
    { id: "h4", title: "Moodboard, round 2", result: "Approved", note: "", ts: at(-41, 12) },
  ];
}

export const SETUP_STEPS = [
  { key: "wo", title: "Sign the work order", line: "Signed on 3 Oct. You can find it under Finance, then Bank and tax details.", cta: "View work order", href: "/client/finance", required: true, doneText: "Signed" },
  { key: "details", title: "Check your billing details", line: "Make sure your company name, GSTIN and billing email are right before the first invoice.", cta: "Check details", href: "/client/finance", required: true, doneText: "Confirmed" },
  { key: "slack", title: "Join the shared Slack channel", line: "Use #evoque-dezu for questions and quick feedback. It is our main way to talk.", cta: "Join #evoque-dezu", href: "https://slack.com", required: true, doneText: "Joined" },
  { key: "call", title: "Accept the weekly feedback call", line: "Thursdays at 11 am IST on Google Meet. Accept the invite in your Google Calendar.", cta: "See calendar", href: "/client/calendar", required: false, doneText: "Accepted" },
  { key: "tz", title: "Set your time zone", line: "So meeting times show in your local time.", cta: "Set time zone", href: "/client/profile", required: false, doneText: "Set" },
  { key: "team", title: "Meet your team", line: "See who is working on your projects and what each person is best at.", cta: "Meet the team", href: "/client/team", required: false, doneText: "Done" },
] as const;

type Store = {
  updates: ClientUpdate[];
  ask: (p: ClientProjectKey, text: string) => void;
  approvals: Approval[];
  setApproval: (id: string, patch: Partial<Approval>) => void;
  finishApproval: (a: Approval, result: SignOff["result"]) => void;
  history: SignOff[];
  photosSent: boolean;
  setPhotosSent: (v: boolean) => void;
  setup: Record<string, boolean>;
  setSetup: (key: string, v: boolean) => void;
  /** Items the client still has to act on for the website build. */
  waitingCount: number;
};

const Ctx = createContext<Store | null>(null);

export function ClientProvider({ children }: { children: ReactNode }) {
  const [updates, setUpdates] = useState(seedUpdates);
  const [approvals, setApprovals] = useState(SEED_APPROVALS);
  const [history, setHistory] = useState(seedHistory);
  const [photosSent, setPhotosSent] = useState(false);
  const [setup, setSetupState] = useState<Record<string, boolean>>({ wo: true });

  const value = useMemo<Store>(
    () => ({
      updates,
      ask: (p, text) => setUpdates((u) => u.concat({ id: "q" + Date.now(), p, who: "You", ts: Date.now(), text })),
      approvals,
      setApproval: (id, patch) => setApprovals((as) => as.map((a) => (a.id === id ? { ...a, ...patch } : a))),
      finishApproval: (a, result) => {
        setApprovals((as) => as.filter((x) => x.id !== a.id));
        setHistory((h) => [{ id: "h" + Date.now(), title: a.title + (a.pick ? ` · ${a.pick}` : ""), result, note: a.note.trim(), ts: Date.now() }, ...h]);
      },
      history,
      photosSent,
      setPhotosSent,
      setup,
      setSetup: (key, v) => setSetupState((s) => ({ ...s, [key]: v })),
      waitingCount: approvals.length + (photosSent ? 0 : 1),
    }),
    [updates, approvals, history, photosSent, setup],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useClient(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useClient must be used inside <ClientProvider>");
  return s;
}

/* ---------- time helpers for update feeds ---------- */

export const PERSON_COLOR: Record<string, string> = { Rishita: "#3d3fb8", Bhanu: "#4a4455", Kumar: "#a3156b", Sunny: "#2f6b2a", You: "#2a0b4b" };

export function startOfDay(ts: number) {
  const d = new Date(ts);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function rangeStart(range: string): number {
  const now = new Date();
  const t0 = startOfDay(now.getTime());
  if (range === "today") return t0;
  if (range === "week") return t0 - ((now.getDay() + 6) % 7) * 864e5;
  if (range === "month") return new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  return 0;
}

export function dayLabel(dayTs: number) {
  const d = Math.round((startOfDay(Date.now()) - dayTs) / 864e5);
  return d === 0 ? "Today" : d === 1 ? "Yesterday" : new Date(dayTs).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
}

export function whenLabel(ts: number) {
  const d = Math.round((startOfDay(Date.now()) - startOfDay(ts)) / 864e5);
  const t = timeLabel(ts);
  return d === 0 ? `Today, ${t}` : d === 1 ? `Yesterday, ${t}` : new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function timeLabel(ts: number) {
  return new Date(ts).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

/** Group a list of updates by day, newest first. */
export function groupByDay(list: ClientUpdate[]) {
  const sorted = list.slice().sort((a, b) => b.ts - a.ts);
  const keys = [...new Set(sorted.map((u) => startOfDay(u.ts)))];
  return keys.map((k) => ({ key: k, label: dayLabel(k), items: sorted.filter((u) => startOfDay(u.ts) === k) }));
}
