export const PEOPLE = [
  "Himajaa",
  "Bhanu",
  "Rishita",
  "Sunny",
  "Rakesh",
  "Kumar",
  "Vishwa",
  "Siddhartha",
] as const;

export type Person = (typeof PEOPLE)[number];

export const DESIGNERS: Person[] = ["Bhanu", "Rishita", "Sunny", "Rakesh", "Vishwa", "Siddhartha"];
export const DEVELOPERS: Person[] = ["Kumar"];

/**
 * Profile tones: each person keeps one tone everywhere (avatar, chips, calendar blocks).
 * `deep` takes white initials; `soft` is for chips and blocks with `deep` text.
 */
export const TONES: Record<string, { name: string; deep: string; soft: string }> = {
  Himajaa: { name: "Violet", deep: "#2a0b4b", soft: "#efe9f7" },
  Rishita: { name: "Indigo", deep: "#3d3fb8", soft: "#ebebfb" },
  Sunny: { name: "Forest", deep: "#2f6b2a", soft: "#e9f6e3" },
  Vishwa: { name: "Ember", deep: "#b4410c", soft: "#fdeee3" },
  Siddhartha: { name: "Orchid", deep: "#7a3fb8", soft: "#f3ecfb" },
  Bhanu: { name: "Slate", deep: "#4a4455", soft: "#efedf2" },
  Kumar: { name: "Berry", deep: "#a3156b", soft: "#fbe6f1" },
  Rakesh: { name: "Olive", deep: "#5b6b13", soft: "#f2f5dc" },
};

export function personColor(name: string): string {
  return TONES[name]?.deep ?? "#645e6e";
}

export function personSoft(name: string): string {
  return TONES[name]?.soft ?? "#f3f2f6";
}

export const CURRENT_USER = { name: "Himajaa", role: "CEO, Studio Dezu" };
