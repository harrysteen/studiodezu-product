import { offsetDays } from "./dates";
import { SOP_STAGES, type Project } from "./projects";

const SOP_DATA: { owner: string; obj: string; items: string[] }[] = [
  { owner: "Project Lead · Himajaa assigns the team", obj: "Align the internal team before meeting the client.", items: ["Scope reviewed (objectives, deliverables, timeline, budget, risks)", "Team assignment sheet", "Workspace set up: Slack, Figma, Drive, task board", "Internal kickoff notes", "Internal kickoff email"] },
  { owner: "Project Lead", obj: "Establish project alignment and expectations.", items: ["Pre-discovery questionnaire personalised and sent", "Kickoff presentation", "Discovery notes", "Project timeline and milestone schedule", "Post-discovery doc sent", "Client kickoff email"] },
  { owner: "Lead designer + Project Lead", obj: "Design and validate through milestone approvals.", items: ["Design milestones presented", "Feedback documented", "Sign-off records for each milestone", "Wednesday and Friday updates running"] },
  { owner: "Project Lead", obj: "Final approval before development begins.", items: ["All screens, content, scope and design system approved", "Written sign-off from client", "Handover package in Drive (Figma, assets, specs, content)"] },
  { owner: "Developer + Project Lead", obj: "Align development requirements before building.", items: ["Development kickoff call held", "Development plan", "Credential checklist", "Development timeline", "Development email (stack, plugin costs, hosting)"] },
  { owner: "QA reviewer (designer from another project) + Project Lead", obj: "Ensure launch readiness.", items: ["Internal QA checklist done", "Bug tracker cleared", "Client UAT approval", "Final sign-off"] },
  { owner: "Developer + Project Lead", obj: "Launch successfully.", items: ["Launch checklist: backups, DNS, SSL, analytics, forms, integrations", "Launch verification report"] },
  { owner: "Project Lead · Himajaa shares the retainer proposal", obj: "Close professionally and create future revenue.", items: ["Handover package (files, credentials, docs, training)", "Project closure email", "Testimonial and review requested", "Retainer proposal shared", "Internal retrospective held"] },
];

export const SOP = SOP_DATA.map((s, i) => ({ ...s, name: SOP_STAGES[i] as string }));

export type DelivStatus = "Not started" | "In progress" | "In review" | "Approved";
export type PayStatus = "Scheduled" | "Sent" | "Overdue" | "Paid";
export type EventType = "Meeting" | "Deadline" | "Review" | "Leave";
export type RefType = "Design file" | "Folder" | "Inspiration" | "Competitor" | "Client asset";

export type Update = { date: string; who: string; done: string; next: string; blocker: string; needsMe: boolean; hours: number };
export type Deliverable = { name: string; status: DelivStatus; owner: string };
export type DetailMilestone = { name: string; date: string; done: boolean; signoff: boolean };
export type CalEvent = { title: string; date: string; type: EventType };
export type Reference = { title: string; url: string; type: RefType; note: string };
export type Payment = { name: string; amount: number; due: string; status: PayStatus };

export type ProjectDetailData = {
  estHours: number;
  checks: Record<string, true>;
  delivs: Deliverable[];
  miles: DetailMilestone[];
  updates: Update[];
  events: CalEvent[];
  refs: Reference[];
  pays: Payment[];
};

export const DELIV_STATUS_CLASS: Record<DelivStatus, string> = {
  "Not started": "bg-line-soft text-subtle",
  "In progress": "bg-info-soft text-info",
  "In review": "bg-warn-soft text-warn",
  Approved: "bg-accent-tint text-accent-ink",
};

export const PAY_STATUS_CLASS: Record<PayStatus, string> = {
  Scheduled: "bg-line-soft text-subtle",
  Sent: "bg-info-soft text-info",
  Overdue: "bg-danger-soft text-danger",
  Paid: "bg-accent-tint text-accent-ink",
};

export const REF_TYPE_CLASS: Record<RefType, string> = {
  "Design file": "bg-violet-soft text-violet",
  Folder: "bg-info-soft text-info",
  Inspiration: "bg-[#fbe6f1] text-[#a3156b]",
  Competitor: "bg-[#e8ecf1] text-[#334155]",
  "Client asset": "bg-accent-tint text-accent-ink",
};

/** Detail data for a project. Kestrel has a full sample history; others start from their own fields. */
export function seedDetail(p: Project): ProjectDetailData {
  if (p.id === "p1") {
    const checks: Record<string, true> = {};
    ["0-0", "0-1", "0-2", "0-3", "0-4", "1-0", "1-1", "1-2", "1-3", "1-5", "2-0", "2-1"].forEach((k) => (checks[k] = true));
    return {
      estHours: 220,
      checks,
      delivs: [
        { name: "Sitemap and wireframes", status: "Approved", owner: "Sunny" },
        { name: "Visual design for 8 key pages", status: "In review", owner: "Sunny" },
        { name: "Webflow build with CMS", status: "In progress", owner: "Kumar" },
        { name: "Launch checklist and handover", status: "Not started", owner: "Rishita" },
      ],
      miles: [
        { name: "Client kickoff", date: offsetDays(-30), done: true, signoff: true },
        { name: "Wireframes approved", date: offsetDays(-12), done: true, signoff: true },
        { name: "Design sign-off", date: offsetDays(10), done: false, signoff: false },
        { name: "Build complete", date: offsetDays(34), done: false, signoff: false },
        { name: "Go live", date: offsetDays(44), done: false, signoff: false },
      ],
      updates: [
        { date: offsetDays(0), who: "Sunny", done: "Pricing page high-fidelity, version 2.", next: "Demo request flow screens.", blocker: "", needsMe: false, hours: 7 },
        { date: offsetDays(0), who: "Rishita", done: "Sent the homepage for client review; prepped Thursday sync.", next: "Chase homepage feedback.", blocker: "Waiting on client feedback for the homepage since 3 Dec.", needsMe: false, hours: 4 },
        { date: offsetDays(0), who: "Kumar", done: "Set up Webflow CMS collections for case studies.", next: "Build the component library.", blocker: "", needsMe: false, hours: 5 },
        { date: offsetDays(-1), who: "Rishita", done: "Reworked the timeline after the client pushed feedback by a week.", next: "Share the new timeline with the client.", blocker: "Need Himajaa to approve the revised timeline before it goes to the client.", needsMe: true, hours: 3 },
        { date: offsetDays(-1), who: "Sunny", done: "Features page high-fidelity.", next: "Pricing page revisions.", blocker: "", needsMe: false, hours: 8 },
        { date: offsetDays(-1), who: "Kumar", done: "Webflow project and staging set up.", next: "CMS collections.", blocker: "", needsMe: false, hours: 4 },
      ],
      events: [
        { title: "Weekly client sync", date: offsetDays(3), type: "Meeting" },
        { title: "Weekly client sync", date: offsetDays(10), type: "Meeting" },
        { title: "Internal design critique", date: offsetDays(1), type: "Review" },
        { title: "Sunny on leave", date: offsetDays(15), type: "Leave" },
      ],
      refs: [
        { title: "Kestrel website design file", url: "https://www.figma.com/", type: "Design file", note: "Wireframes, high-fidelity pages and components." },
        { title: "Project Drive folder", url: "https://drive.google.com/", type: "Folder", note: "Brief, discovery notes, client assets, handover." },
        { title: "Moodboard", url: "https://www.figma.com/", type: "Inspiration", note: "Data-heavy SaaS sites the client liked." },
        { title: "Kestrel brand guidelines", url: "https://drive.google.com/", type: "Client asset", note: "Logo files, colours and type from the client." },
        { title: "Competitor pricing pages", url: "https://www.notion.so/", type: "Competitor", note: "Screens of five competitor pricing pages with notes." },
      ],
      pays: [
        { name: "Advance on signing (40%)", amount: 2400, due: offsetDays(-34), status: "Paid" },
        { name: "Wireframes approved (20%)", amount: 1200, due: offsetDays(-3), status: "Overdue" },
        { name: "Balance before go-live (40%)", amount: 2400, due: offsetDays(40), status: "Scheduled" },
      ],
    };
  }
  return {
    estHours: 0,
    checks: {},
    delivs: p.deliverables.map((name) => ({ name, status: "Not started", owner: p.lead || "Himajaa" })),
    miles: p.milestones.map((m) => ({ ...m, done: false, signoff: false })),
    updates: [],
    events: [],
    refs: [],
    pays: [],
  };
}
