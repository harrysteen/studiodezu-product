/* ---------- projects the designer can see ---------- */

export type DProject = {
  slug: string;
  name: string;
  client: string;
  desc: string;
  start: number;
  end: number;
  stage: string;
  health: "On track" | "At risk" | "Waiting on client";
  color: string;
  lead: string;
  designers: string[];
  devs: string[];
  market: "India" | "USA";
  type: "One-time" | "Retainer";
  clientStatus: "Very important" | "Important" | "General";
  myNext?: string;
};

export const D_SOP = ["Internal kickoff", "Client kickoff", "Design", "Design sign-off", "Dev kickoff", "QA", "Go live", "Closure"];

export const DESIGNER_PROJECTS: DProject[] = [
  { slug: "evoque-website", name: "Evoque website", client: "Evoque Impact", desc: "Website redesign for a non-profit: 12 pages, CMS and a Razorpay donation flow.", start: -70, end: 56, stage: "Design sign-off", health: "Waiting on client", color: "#2a0b4b", lead: "Rishita", designers: ["Sunny"], devs: ["Kumar"], market: "India", type: "One-time", clientStatus: "Very important", myNext: "Make the donate button easier to see on mobile (client feedback), due tomorrow" },
  { slug: "kestrel-website", name: "Kestrel website", client: "Kestrel Analytics", desc: "Marketing site rebuild for a US analytics SaaS, with a new pricing page and demo flow.", start: -34, end: 44, stage: "Design", health: "Waiting on client", color: "#3d3fb8", lead: "Rishita", designers: ["Sunny"], devs: ["Kumar"], market: "USA", type: "One-time", clientStatus: "Very important", myNext: "Pricing page screens for design sign-off, due in 10 days" },
  { slug: "orbit-care-retainer", name: "Orbit care retainer", client: "Orbit Fintech", desc: "Monthly design and development retainer: app and website upkeep, small features and weekly maintenance.", start: -128, end: 236, stage: "Design", health: "On track", color: "#7a3fb8", lead: "Bhanu", designers: ["Bhanu", "Sunny"], devs: [], market: "India", type: "Retainer", clientStatus: "General", myNext: "This month’s social creatives, due in 5 days" },
  { slug: "anvaya-rebrand", name: "Anvaya rebrand", client: "Anvaya Foods", desc: "Brand identity, packaging system and launch assets for a D2C food brand.", start: 0, end: 70, stage: "Internal kickoff", health: "On track", color: "#b4410c", lead: "", designers: ["Vishwa", "Siddhartha"], devs: [], market: "India", type: "One-time", clientStatus: "Important" },
  { slug: "lumen-health-dashboard", name: "Lumen Health dashboard", client: "Lumen Health", desc: "Clinician dashboard UI and design system for a US health startup.", start: -60, end: 15, stage: "QA", health: "On track", color: "#2f6b2a", lead: "Bhanu", designers: ["Bhanu"], devs: ["Kumar"], market: "USA", type: "Retainer", clientStatus: "Very important" },
  { slug: "tidewater-site-refresh", name: "Tidewater site refresh", client: "Tidewater Logistics", desc: "Website refresh with a shipment-tracking landing page.", start: -40, end: 11, stage: "Dev kickoff", health: "At risk", color: "#334155", lead: "Kumar", designers: ["Rakesh"], devs: ["Kumar"], market: "India", type: "One-time", clientStatus: "Important" },
  { slug: "saffron-table-brand", name: "Saffron Table brand", client: "Saffron Table", desc: "Brand identity and menu design for a new restaurant.", start: -28, end: 24, stage: "Design sign-off", health: "On track", color: "#a3156b", lead: "Vishwa", designers: ["Vishwa"], devs: [], market: "India", type: "One-time", clientStatus: "General" },
];

export const ME = "Sunny";

export function isMine(p: DProject): boolean {
  return p.designers.includes(ME) || p.lead === ME;
}
