import type { Tone } from "@/components/ui/Pill";
import { offsetDays } from "./dates";

export const TASK_CATEGORIES = ["Projects", "Finance", "Sales", "Marketing", "Compliance", "Admin"] as const;
export type TaskCategory = (typeof TASK_CATEGORIES)[number];

export const PRIORITIES = ["High", "Medium", "Low"] as const;
export type Priority = (typeof PRIORITIES)[number];

export type Task = {
  id: string;
  name: string;
  desc: string;
  cat: TaskCategory;
  pri: Priority;
  due: string;
  who: string;
  done: boolean;
};

export const CATEGORY_STYLE: Record<TaskCategory, { color: string; bg: string }> = {
  Projects: { color: "#0b6e69", bg: "#e0f2ef" },
  Finance: { color: "#1d4ed8", bg: "#e6edfd" },
  Sales: { color: "#6d28d9", bg: "#efe8fd" },
  Marketing: { color: "#a3156b", bg: "#fbe6f1" },
  Compliance: { color: "#334155", bg: "#e8ecf1" },
  Admin: { color: "#3f6212", bg: "#ecf5dc" },
};

export const PRIORITY_CLASS: Record<Priority, string> = {
  High: "bg-danger-soft text-danger shadow-[inset_0_0_0_1px_#fbc5bf]",
  Medium: "bg-warn-soft text-warn shadow-[inset_0_0_0_1px_#fed7aa]",
  Low: "bg-[#fef7c3] text-[#854d0e] shadow-[inset_0_0_0_1px_#fde68a]",
};

export const CATEGORY_TONE: Record<TaskCategory, Tone> = {
  Projects: "accent",
  Finance: "info",
  Sales: "violet",
  Marketing: "pink",
  Compliance: "slate",
  Admin: "olive",
};

export function seedTasks(): Task[] {
  const t = (id: string, name: string, desc: string, cat: TaskCategory, pri: Priority, d: number, who: string, done = false): Task => ({
    id, name, desc, cat, pri, due: offsetDays(d), who, done,
  });
  return [
    t("t1", "Deposit TDS deducted in November", "Challan before end of day; send the receipt to the CA.", "Compliance", "High", 0, "Himajaa"),
    t("t2", "Chase payment from Kestrel Analytics", "Design sign-off invoice, $2,400.", "Finance", "High", -3, "Himajaa"),
    t("t3", "Assign the team for Anvaya rebrand", "SOP stage 1: name the Project Lead and pod.", "Projects", "High", 0, "Himajaa"),
    t("t4", "Review the Lumen Health QA build", "Check the QA checklist before client UAT.", "Projects", "Medium", 0, "Bhanu", true),
    t("t5", "Approve Saffron Table logo direction", "Pick one of the two routes Vishwa shared.", "Projects", "Medium", 0, "Himajaa", true),
    t("t6", "Send budget bands to Meridian Finserv", "Before the discovery call.", "Sales", "Medium", 1, "Himajaa"),
    t("t7", "Follow up on the Northfield proposal", "Paid discovery sprint, $3,500.", "Sales", "High", 2, "Rishita"),
    t("t8", "LinkedIn post on paid discovery", "Draft, then schedule for the morning.", "Marketing", "Low", 3, "Himajaa"),
    t("t9", "Plan the advance tax payment with the CA", "Third instalment, 75% cumulative, due 15 Dec.", "Compliance", "High", 4, "Himajaa"),
    t("t10", "Renew the design tool subscriptions", "Check seats before renewing.", "Admin", "Low", 10, "Kumar"),
    t("t11", "Draft the Brewline case study", "Lead with the client result number.", "Marketing", "Medium", 18, "Vishwa"),
  ];
}
