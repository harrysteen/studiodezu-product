import { offsetDays } from "./dates";

export type ProjectTab = "current" | "pipeline" | "completed";
export type Market = "India" | "USA";
export type ProjectType = "One-time" | "Retainer";
export type Health = "On track" | "At risk" | "Waiting on client" | "Paused" | "Delivered";
export type ClientStatus = "Very important" | "Important" | "General";

export type Milestone = { name: string; date: string };

export type Project = {
  id: string;
  slug: string;
  tab: ProjectTab;
  name: string;
  client: string;
  desc: string;
  start: string;
  end: string;
  stage: string;
  health: Health;
  color: string;
  lead: string;
  designers: string[];
  devs: string[];
  needsMe: boolean;
  needsNote: string;
  market: Market;
  type: ProjectType;
  fee: number | "";
  clientStatus: ClientStatus;
  brief: string;
  deliverables: string[];
  milestones: Milestone[];
  /** Retainers only: per-month deliverables ("std" is the standard list, "YYYY-MM" overrides it). */
  monthly?: Record<string, MonthlyDeliverables>;
  meet?: MeetingSchedule;
  rep?: ReportSchedule;
};

export type MonthlyDeliverables = { design: string[]; dev: string[] };
export type MeetingSchedule = {
  freq: "Weekly" | "Every two weeks" | "Monthly";
  day: string;
  date: string;
  time: string;
  first: string;
};
export type ReportSchedule = {
  freq: "Weekly" | "Monthly";
  day: string;
  date: string;
  via: "Email" | "WhatsApp" | "Slack" | "Shared doc";
  who: string;
};

export const RETAINER_DEFAULTS = {
  monthly: {
    std: {
      design: ["Monthly UI updates and new screens", "Social media creatives"],
      dev: ["Maintenance and plugin updates", "Bug fixes and small changes"],
    },
  } as Record<string, MonthlyDeliverables>,
  meet: { freq: "Weekly", day: "Monday", date: "1", time: "11:00", first: "" } as MeetingSchedule,
  rep: { freq: "Monthly", day: "Friday", date: "28", via: "Email", who: "Bhanu" } as ReportSchedule,
};

export const SOP_STAGES = [
  "Internal kickoff",
  "Client kickoff",
  "Design",
  "Design sign-off",
  "Dev kickoff",
  "QA",
  "Go live",
  "Closure",
] as const;

export const PIPELINE_STAGES = ["Lead", "Discovery call", "Proposal sent", "Negotiation"] as const;

export const TAB_LABEL: Record<ProjectTab, string> = { current: "Current", pipeline: "Pipeline", completed: "Completed" };

export const HEALTH_CLASS: Record<Health, string> = {
  "On track": "bg-success-soft text-success",
  "At risk": "bg-danger-soft text-danger",
  "Waiting on client": "bg-info-soft text-info",
  Paused: "bg-line-soft text-subtle",
  Delivered: "bg-line-soft text-subtle",
};

export const CLIENT_STATUS: Record<ClientStatus, { dot: string; hint: string; bg: string; chip: string }> = {
  "Very important": {
    dot: "#d92d20",
    hint: "Top client: senior attention, fastest response",
    bg: "#fef3f2",
    chip: "bg-danger-soft text-danger-ink",
  },
  Important: { dot: "#f79009", hint: "Key account: regular check-ins", bg: "#fff6ed", chip: "bg-warn-soft text-warn-ink" },
  General: { dot: "#9aa3a0", hint: "Standard process and timelines", bg: "#f4f5f3", chip: "bg-line-soft text-subtle" },
};

export const MARKET_CLASS: Record<Market, string> = {
  India: "bg-[#fdeee3] text-[#b4410c]",
  USA: "bg-info-soft text-info",
};

export const TYPE_CLASS: Record<ProjectType, string> = {
  "One-time": "bg-line-soft text-subtle",
  Retainer: "bg-lime-soft text-violet-deep",
};

export const BANNER_SWATCHES: [string, string][] = [
  ["Blue", "#2546c9"],
  ["Teal", "#0b6e69"],
  ["Cyan", "#0e7490"],
  ["Violet", "#6d28d9"],
  ["Pink", "#a3156b"],
  ["Rust", "#b4410c"],
  ["Brown", "#78350f"],
  ["Slate", "#334155"],
  ["Olive", "#3f6212"],
  ["Ink", "#15181a"],
];

export function clientInitials(client: string): string {
  return String(client || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

/** Progress through the SOP (or sales pipeline) as a percentage. */
export function stageProgress(p: Pick<Project, "tab" | "stage">): { pct: number; index: number; label: string } {
  if (p.tab === "completed") return { pct: 100, index: 7, label: `SOP stage 8 of 8: ${p.stage}` };
  if (p.tab === "pipeline") {
    const i = PIPELINE_STAGES.indexOf(p.stage as (typeof PIPELINE_STAGES)[number]);
    return { pct: Math.round(((i + 1) / PIPELINE_STAGES.length) * 100), index: i, label: `Sales stage: ${p.stage}` };
  }
  const i = SOP_STAGES.indexOf(p.stage as (typeof SOP_STAGES)[number]);
  return { pct: Math.round(((i + 1) / SOP_STAGES.length) * 100), index: i, label: `SOP stage ${i + 1} of 8: ${p.stage}` };
}

export function feeLabel(p: Pick<Project, "type" | "fee" | "market">, compact = false): string {
  if (p.type !== "Retainer" || !p.fee) return p.type;
  const n = Number(p.fee);
  if (compact) {
    const v =
      p.market === "USA"
        ? "$" + (n >= 1000 ? (n / 1000).toFixed(n % 1000 ? 1 : 0) + "k" : n)
        : "₹" + (n >= 1000 ? Math.round(n / 1000) + "k" : n);
    return `Retainer · ${v}/mo`;
  }
  const v = p.market === "USA" ? "$" + n.toLocaleString("en-US") : "₹" + n.toLocaleString("en-IN");
  return `Retainer · ${v}/mo`;
}

/** Team in display order: lead first, then designers, then developers. */
export function projectTeam(p: Pick<Project, "lead" | "designers" | "devs">) {
  const team: { name: string; role: string }[] = [];
  if (p.lead) team.push({ name: p.lead, role: "Project lead" });
  p.designers.forEach((n) => n !== p.lead && team.push({ name: n, role: "Designer" }));
  p.devs.forEach((n) => {
    if (n !== p.lead) team.push({ name: n, role: "Developer" });
    else team[0].role = "Project lead, developer";
  });
  return team;
}

/** Kanban lanes for a list: SOP stages grouped in pairs, or the sales stages. */
export function kanbanLanes(tab: ProjectTab): { name: string; hint: string; match: (p: Project) => boolean }[] {
  const sopIdx = (p: Project) => SOP_STAGES.indexOf(p.stage as (typeof SOP_STAGES)[number]);
  if (tab === "pipeline")
    return PIPELINE_STAGES.map((s) => ({ name: s, hint: "", match: (p: Project) => p.stage === s }));
  if (tab === "completed") return [{ name: "Delivered", hint: "", match: () => true }];
  return (
    [
      ["Kickoff", "Internal and client kickoff", [0, 1]],
      ["Design", "Design and sign-off", [2, 3]],
      ["Build", "Dev kickoff and QA", [4, 5]],
      ["Launch", "Go live and closure", [6, 7]],
    ] as const
  ).map(([name, hint, idx]) => ({ name, hint, match: (p: Project) => (idx as readonly number[]).includes(sopIdx(p)) }));
}

export function projectHref(p: Pick<Project, "slug">) {
  return `/ceo/projects/${p.slug}`;
}

type Seed = [
  id: string,
  tab: ProjectTab,
  name: string,
  client: string,
  desc: string,
  start: number,
  end: number,
  stage: string,
  health: Health,
  color: string,
  lead: string,
  designers: string[],
  devs: string[],
  needsMe: boolean,
  needsNote: string,
  market: Market,
  type: ProjectType,
  fee: number | "",
  clientStatus: ClientStatus,
];

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function seedProjects(): Project[] {
  const rows: Seed[] = [
    ["p1", "current", "Kestrel website", "Kestrel Analytics", "Marketing site rebuild for a US analytics SaaS, with a new pricing page and demo flow.", -34, 44, "Design", "Waiting on client", "#2546c9", "Rishita", ["Sunny"], ["Kumar"], false, "", "USA", "One-time", "", "Very important"],
    ["p2", "current", "Anvaya rebrand", "Anvaya Foods", "Brand identity, packaging system and launch assets for a D2C food brand.", 0, 70, "Internal kickoff", "On track", "#b4410c", "", ["Vishwa", "Siddhartha"], [], true, "Assign the team and name a Project Lead", "India", "One-time", "", "Important"],
    ["p3", "current", "Lumen Health dashboard", "Lumen Health", "Clinician dashboard UI and design system for a US health startup.", -60, 15, "QA", "On track", "#0b6e69", "Bhanu", ["Bhanu"], ["Kumar"], false, "", "USA", "Retainer", 2500, "Very important"],
    ["p4", "current", "Tidewater site refresh", "Tidewater Logistics", "Website refresh with a shipment-tracking landing page.", -40, 11, "Dev kickoff", "At risk", "#334155", "Kumar", ["Rakesh"], ["Kumar"], true, "Approve the extra plugin costs before the build continues", "India", "One-time", "", "Important"],
    ["p5", "current", "Orbit care retainer", "Orbit Fintech", "Monthly design and development retainer: app and website upkeep, small features and weekly maintenance.", -128, 236, "Design", "On track", "#6d28d9", "Bhanu", ["Bhanu", "Sunny"], [], false, "", "India", "Retainer", 75000, "General"],
    ["p6", "current", "Saffron Table brand", "Saffron Table", "Brand identity and menu design for a new restaurant.", -28, 24, "Design sign-off", "On track", "#a3156b", "Vishwa", ["Vishwa"], [], false, "", "India", "One-time", "", "General"],
    ["p7", "pipeline", "Discovery sprint", "Northfield Labs", "Paid two-week discovery sprint, $3,500. Proposal sent.", 14, 28, "Proposal sent", "On track", "#1d4ed8", "Rishita", [], [], true, "Follow up on the proposal", "USA", "One-time", "", "Very important"],
    ["p8", "pipeline", "Website", "Meridian Finserv", "Corporate website, about ₹4.5L. Discovery call booked.", 21, 90, "Discovery call", "On track", "#0e7490", "Bhanu", [], [], false, "", "India", "One-time", "", "General"],
    ["p9", "pipeline", "Brand identity", "Halcyon Health", "Brand identity for a US health company, about $8,000.", 30, 75, "Lead", "On track", "#3f6212", "", [], [], false, "", "USA", "One-time", "", "General"],
    ["p10", "completed", "Brewline website", "Brewline Coffee", "Website and online ordering for a coffee roaster.", -130, -40, "Closure", "Delivered", "#78350f", "Bhanu", ["Rakesh"], ["Kumar"], false, "", "India", "One-time", "", "General"],
    ["p11", "completed", "Kora brand system", "Kora Studio", "Brand system and guidelines.", -90, -18, "Closure", "Delivered", "#15181a", "Rakesh", ["Rakesh", "Vishwa"], [], false, "", "India", "Retainer", 40000, "General"],
  ];

  const extra: Partial<Record<string, Partial<Project>>> = {
    p1: {
      brief:
        "Kestrel sells analytics software to mid-size US retailers. The current site explains features but not outcomes, and demo requests have flattened. The new site should lead with customer results, make pricing clear, and turn the demo request into a two-step flow. Audience: heads of e-commerce and operations. Success: more demo requests per month and a shorter path from homepage to demo.",
      deliverables: ["Sitemap and wireframes", "Visual design for 8 key pages", "Webflow build with CMS", "Launch checklist and handover"],
      milestones: [
        { name: "Wireframes approved", date: offsetDays(-12) },
        { name: "Design sign-off", date: offsetDays(10) },
        { name: "Build complete", date: offsetDays(34) },
        { name: "Go live", date: offsetDays(44) },
      ],
    },
    p2: {
      deliverables: ["Brand strategy", "Logo and identity system", "Packaging for 3 SKUs"],
      milestones: [
        { name: "Client kickoff", date: offsetDays(5) },
        { name: "Brand routes", date: offsetDays(25) },
      ],
    },
  };

  return rows.map(
    ([id, tab, name, client, desc, s, e, stage, health, color, lead, designers, devs, needsMe, needsNote, market, type, fee, clientStatus]) => ({
      id,
      slug: slugify(name + (tab === "pipeline" ? "-" + client : "")),
      tab, name, client, desc,
      start: offsetDays(s),
      end: offsetDays(e),
      stage, health, color, lead, designers, devs, needsMe, needsNote, market, type, fee, clientStatus,
      brief: "",
      deliverables: [],
      milestones: [],
      ...extra[id],
    }),
  );
}
