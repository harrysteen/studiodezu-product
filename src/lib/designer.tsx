"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { offsetDays } from "./dates";

/**
 * Designer side of the product. The logged-in designer is Sunny (prototype).
 * Tasks, reviews, leave and profile live here so the overview, the task list
 * and the side menu all stay in step.
 */

export type DTaskSource = "ceo" | "lead" | "me";
export type DTaskStatus = "To do" | "In progress" | "Ready for review" | "Done";
export type DPriority = "High" | "Medium" | "Low";

export type DTask = {
  id: string;
  name: string;
  project: string;
  from: string;
  role: DTaskSource;
  priority: DPriority;
  due: string;
  status: DTaskStatus;
  brief: string;
  comments: { who: string; text: string; when: string }[];
  links: { name: string; href: string }[];
};

export type DReview = { id: string; type: "act" | "wait"; title: string; by: string; note: string; when: string };
export type DLeave = { type: string; dates: string; status: "Approved" | "Pending" | "Declined" };

export const PROFILE_THEMES = [
  { key: "forest", name: "Forest", color: "#2f6b2a" },
  { key: "indigo", name: "Indigo", color: "#3d3fb8" },
  { key: "plum", name: "Plum", color: "#7a2a83" },
  { key: "rust", name: "Rust", color: "#b4410c" },
  { key: "ink", name: "Ink", color: "#2d2737" },
] as const;

export type DProfile = {
  name: string;
  nick: string;
  pronouns: string;
  city: string;
  hours: string;
  bio: string;
  theme: string;
  photo: string;
  greet: boolean;
};

export const DESIGNER_PROJECT_NAMES = ["Kestrel website", "Orbit care retainer", "Internal", "Learning"];

function T(
  id: string,
  name: string,
  project: string,
  from: string,
  role: DTaskSource,
  priority: DPriority,
  due: number,
  status: DTaskStatus,
  brief = "",
  extra: Partial<DTask> = {},
): DTask {
  return { id, name, project, from, role, priority, due: offsetDays(due), status, brief, comments: [], links: [], ...extra };
}

function seedTasks(): DTask[] {
  return [
    T("a1", "Send the revised Orbit KYC error states to the client", "Orbit care retainer", "Himajaa", "ceo", "High", -1, "In progress",
      "The client flagged the error states on Monday. Fix the two comments, check with Bhanu, then send by email with a short note on what changed.",
      { comments: [{ who: "Himajaa", text: "Please send this today. They are waiting on it for their release.", when: "Yesterday" }] }),
    T("a2", "Pricing page: 3 layout options", "Kestrel website", "Rishita", "lead", "High", 0, "In progress",
      "Three layouts for the pricing page: a simple 3-plan table, a calculator version and one with a comparison table. Use the new type scale. Share in Figma by 5 pm for review.",
      { links: [{ name: "Kestrel Figma file", href: "#figma" }, { name: "Pricing copy doc", href: "#doc" }] }),
    T("a3", "Change the interest rate banner on the home page", "Orbit care retainer", "Bhanu", "lead", "High", 1, "To do",
      "New rate is 8.4%. Update the desktop and mobile banners, export for Kumar.",
      { comments: [{ who: "Bhanu", text: "Assets folder is updated with the new photos.", when: "2 hours ago" }] }),
    T("a4", "Prepare the Friday crit: onboarding flow walk-through", "Orbit care retainer", "Himajaa", "ceo", "Medium", 3, "To do",
      "Walk the team through the onboarding flow: the problem, two options and why you picked one. 10 minutes."),
    T("a5", "Fix spacing on the demo request form", "Kestrel website", "Rishita", "lead", "Medium", 0, "To do",
      "Use the 8 px grid. Labels above inputs, 24 px between groups."),
    T("a6", "Content and image updates on the site", "Orbit care retainer", "Bhanu", "lead", "Low", 1, "To do",
      "Weekly maintenance: swap the team photo and update the FAQ answers from the doc."),
    T("a7", "Visual QA on the live site and app", "Orbit care retainer", "Bhanu", "lead", "Medium", 2, "To do",
      "Check the home, pricing and KYC screens on mobile and desktop. Log issues in the QA sheet."),
    T("a8", "Kestrel home page v2: apply review comments", "Kestrel website", "Rishita", "lead", "High", 2, "Ready for review",
      "Six comments in Figma: tighten the hero copy, darker CTA, fewer logos."),
    T("a9", "Update your portfolio page on the studio site", "Internal", "Himajaa", "ceo", "Low", 12, "To do",
      "Add your two best projects from this year with a short write-up each."),
    T("m1", "Collect references for the Kestrel hero section", "Kestrel website", "Sunny", "me", "Medium", 0, "To do",
      "Look at analytics SaaS sites with outcome-led heroes."),
    T("m2", "Clean up my Orbit Figma page", "Orbit care retainer", "Sunny", "me", "Low", 2, "To do"),
    T("m3", "Finish the auto layout course module", "Learning", "Sunny", "me", "Low", 4, "To do"),
    T("m4", "Rename layers before the Kestrel handoff", "Kestrel website", "Sunny", "me", "High", 6, "To do"),
    T("d1", "Orbit FAQ page visuals", "Orbit care retainer", "Bhanu", "lead", "Medium", -3, "Done"),
    T("d2", "Kestrel moodboard", "Kestrel website", "Rishita", "lead", "Medium", -6, "Done"),
  ];
}

const SEED_REVIEWS: DReview[] = [
  { id: "r1", type: "act", title: "Kestrel home page v2", by: "Rishita", note: "6 comments: tighten the hero copy, darker CTA", when: "Yesterday" },
  { id: "r2", type: "act", title: "Orbit KYC screens", by: "Client · Orbit", note: "2 comments on the error states", when: "2 days ago" },
  { id: "r3", type: "wait", title: "Kestrel pricing page layouts", by: "Rishita", note: "Sent for review", when: "Today, 11:20" },
];

type Store = {
  tasks: DTask[];
  setTask: (id: string, patch: Partial<DTask>) => void;
  addTask: (t: Omit<DTask, "id" | "comments" | "links" | "from" | "role" | "brief"> & { brief?: string }) => string;
  removeTask: (id: string) => void;
  reviews: DReview[];
  resolveReview: (id: string) => void;
  leaves: DLeave[];
  addLeave: (l: DLeave) => void;
  profile: DProfile;
  setProfile: (patch: Partial<DProfile>) => void;
  themeColor: string;
  shownName: string;
};

const Ctx = createContext<Store | null>(null);

export function DesignerProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<DTask[]>(seedTasks);
  const [reviews, setReviews] = useState<DReview[]>(SEED_REVIEWS);
  const [leaves, setLeaves] = useState<DLeave[]>([{ type: "Casual", dates: "24–26 Dec", status: "Approved" }]);
  const [profile, setProfileState] = useState<DProfile>({
    name: "Sunny Reddy",
    nick: "Sunny",
    pronouns: "",
    city: "Hyderabad, India",
    hours: "10 am – 7 pm IST",
    bio: "I design websites and apps that feel calm to use. Happiest when I am turning a messy flow into three clean screens.",
    theme: "forest",
    photo: "",
    greet: true,
  });

  const value = useMemo<Store>(() => {
    const themeColor = PROFILE_THEMES.find((t) => t.key === profile.theme)?.color ?? PROFILE_THEMES[0].color;
    const shownName = profile.nick.trim() || profile.name.trim().split(" ")[0] || "there";
    return {
      tasks,
      setTask: (id, patch) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t))),
      addTask: (t) => {
        const id = "m" + Date.now();
        setTasks((ts) => ts.concat({ ...t, brief: t.brief ?? "", id, from: "Sunny", role: "me", comments: [], links: [] }));
        return id;
      },
      removeTask: (id) => setTasks((ts) => ts.filter((t) => t.id !== id)),
      reviews,
      resolveReview: (id) =>
        setReviews((rs) => rs.map((r) => (r.id === id ? { ...r, type: "wait", note: "Changes sent back", when: "Just now" } : r))),
      leaves,
      addLeave: (l) => setLeaves((ls) => ls.concat(l)),
      profile,
      setProfile: (patch) => setProfileState((p) => ({ ...p, ...patch })),
      themeColor,
      shownName,
    };
  }, [tasks, reviews, leaves, profile]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDesigner(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useDesigner must be used inside <DesignerProvider>");
  return s;
}

/* ---------- shared presentation ---------- */

export const D_PRIO_CLASS: Record<DPriority, string> = {
  High: "bg-danger-soft text-danger",
  Medium: "bg-warn-soft text-warn",
  Low: "bg-[#fef7c3] text-[#854d0e]",
};

export const D_PRIO_BAR: Record<DPriority, string> = { High: "#d92d20", Medium: "#f79009", Low: "#eab308" };

export const D_STATUS_CLASS: Record<DTaskStatus, string> = {
  "To do": "bg-chip text-ink-3",
  "In progress": "bg-info-soft text-info",
  "Ready for review": "bg-violet-soft text-[#5a2a91]",
  Done: "bg-lime-soft text-violet-dark",
};

export function fromLabel(t: DTask, mineLabel = "Self-assigned"): string {
  return t.role === "me" ? mineLabel : t.role === "ceo" ? "From Himajaa" : `From ${t.from} · lead`;
}

export function fromClass(t: DTask): string {
  return t.role === "me" ? "bg-seg text-ink-3" : t.role === "ceo" ? "bg-ink text-white" : "bg-lime-soft text-violet-dark";
}

export const PRIO_ORDER: DPriority[] = ["High", "Medium", "Low"];

/** End of this week (Sunday), as YYYY-MM-DD. */
export function weekEnd(): string {
  const now = new Date();
  const d = new Date(now);
  d.setDate(now.getDate() + (7 - ((now.getDay() + 6) % 7)) - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export { DESIGNER_PROJECTS, D_SOP, ME, isMine, type DProject } from "./designerProjects";
