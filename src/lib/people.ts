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

const COLORS: Record<string, string> = {
  Himajaa: "#15181a",
  Rishita: "#2546c9",
  Sunny: "#0b6e69",
  Vishwa: "#b4410c",
  Siddhartha: "#7a3fb8",
  Bhanu: "#3f4a47",
  Kumar: "#a3156b",
  Rakesh: "#5b6b13",
};

export function personColor(name: string): string {
  return COLORS[name] ?? "#626a67";
}

export const CURRENT_USER = { name: "Himajaa", role: "CEO, Studio Dezu" };
