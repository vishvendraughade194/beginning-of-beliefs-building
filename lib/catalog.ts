import type { Avatar, KingdomId, VirtueId } from "./types";

export const VIRTUES: { id: VirtueId; label: string; blurb: string }[] = [
  { id: "honesty", label: "Honesty", blurb: "Telling the truth, even when it is hard" },
  { id: "discipline", label: "Discipline", blurb: "Doing the next right thing on time" },
  { id: "kindness", label: "Kindness", blurb: "Helping someone feel safe and welcome" },
  { id: "responsibility", label: "Responsibility", blurb: "Keeping promises and finishing what you start" },
  { id: "respect", label: "Respect", blurb: "Treating people, places, and things with care" },
  { id: "teamwork", label: "Teamwork", blurb: "Sharing the work and the win" },
  { id: "gratitude", label: "Gratitude", blurb: "Noticing what you already have" },
  { id: "environment", label: "Earth care", blurb: "Protecting water, plants, and home" },
];

export const KINGDOMS: {
  id: KingdomId;
  name: string;
  place: string;
  lessons: string[];
  hue: string;
}[] = [
  {
    id: "discipline",
    name: "Discipline Kingdom",
    place: "Castle of",
    lessons: ["Following routines", "Time management", "Self-control"],
    hue: "gold",
  },
  {
    id: "responsibility",
    name: "Responsibility Forest",
    place: "Tall trees",
    lessons: ["Telling the truth", "Caring for pets", "Keeping promises"],
    hue: "leaf",
  },
  {
    id: "kindness",
    name: "Kindness Valley",
    place: "Warm hills",
    lessons: ["Helping others", "Empathy", "Respect"],
    hue: "rose",
  },
  {
    id: "earth",
    name: "Earth Guardian Island",
    place: "Shore and garden",
    lessons: ["Planting and watering", "Saving water", "Recycling"],
    hue: "sea",
  },
];

export const LEVELS: { level: number; title: string; xp: number }[] = [
  { level: 1, title: "Rookie Hero", xp: 0 },
  { level: 2, title: "Helper Hero", xp: 80 },
  { level: 3, title: "Responsibility Ranger", xp: 200 },
  { level: 4, title: "Kindness Knight", xp: 400 },
  { level: 5, title: "Discipline Master", xp: 700 },
  { level: 6, title: "Respect Ranger", xp: 1000 },
  { level: 7, title: "Gratitude Guide", xp: 1300 },
  { level: 8, title: "Earth Guardian", xp: 1650 },
  { level: 9, title: "Teamwork Captain", xp: 2000 },
  { level: 10, title: "Legend of Goodness", xp: 2400 },
];

export const BADGES: { id: string; name: string; mark: string; line: string }[] = [
  { id: "honesty", name: "Honesty Badge", mark: "H", line: "You chose the truth." },
  { id: "discipline", name: "Discipline Star", mark: "D", line: "You kept your routine." },
  { id: "kindness", name: "Kind Heart", mark: "K", line: "You made room for someone." },
  { id: "promise", name: "Promise Keeper", mark: "P", line: "Your word meant something." },
  { id: "respect", name: "Respect Ribbon", mark: "R", line: "You gave someone their turn." },
  { id: "teamwork", name: "Teamwork Torch", mark: "T", line: "You shared the work." },
  { id: "gratitude", name: "Gratitude Bloom", mark: "G", line: "You noticed a gift." },
  { id: "earth", name: "Earth Protector", mark: "E", line: "You cared for the living world." },
  { id: "community", name: "Community Hero", mark: "C", line: "You helped beyond your front door." },
  { id: "family", name: "Family Champion", mark: "F", line: "You showed up for your family." },
];

export const SKINS = [
  { id: "sand", color: "#f6d3b0", label: "Sand" },
  { id: "peach", color: "#efb496", label: "Peach" },
  { id: "amber", color: "#d5956a", label: "Amber" },
  { id: "bronze", color: "#a86b3c", label: "Bronze" },
  { id: "cocoa", color: "#6b3e2e", label: "Cocoa" },
  { id: "deep", color: "#3f291f", label: "Deep" },
];

export const HAIR_STYLES = [
  { id: "crop", label: "Crop" },
  { id: "curls", label: "Curls" },
  { id: "bob", label: "Bob" },
  { id: "bun", label: "Bun" },
];

export const HAIR_COLORS = [
  { id: "ink", color: "#241c18", label: "Ink" },
  { id: "brown", color: "#6b3e26", label: "Brown" },
  { id: "honey", color: "#e0aa45", label: "Honey" },
  { id: "copper", color: "#b94a32", label: "Copper" },
  { id: "night", color: "#2a2650", label: "Night" },
];

export interface ShopItem {
  id: string;
  kind: "outfit" | "pet" | "theme";
  name: string;
  cost: number;
  swatch: string;
  line: string;
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: "outfit-cape", kind: "outfit", name: "Sprout Cape", cost: 0, swatch: "#14635c", line: "The academy starter cape." },
  { id: "outfit-scout", kind: "outfit", name: "Scout Vest", cost: 40, swatch: "#e6a31a", line: "Pockets for maps and snacks." },
  { id: "outfit-ranger", kind: "outfit", name: "Forest Ranger", cost: 60, swatch: "#2d8a4e", line: "Made for Responsibility Forest." },
  { id: "outfit-knight", kind: "outfit", name: "Kindness Knight", cost: 80, swatch: "#e15b4c", line: "A bright cloak for brave help." },
  { id: "outfit-guardian", kind: "outfit", name: "Island Guardian", cost: 80, swatch: "#2f7ea5", line: "Colors of water and sky." },
  { id: "pet-sparrow", kind: "pet", name: "Sparrow", cost: 0, swatch: "#e6a31a", line: "A small friend who likes picnics." },
  { id: "pet-pup", kind: "pet", name: "Puppy", cost: 50, swatch: "#c47a45", line: "Loyal, wiggly, and ready to help." },
  { id: "pet-kit", kind: "pet", name: "Kitten", cost: 50, swatch: "#d9a15a", line: "Quiet company for reading time." },
  { id: "pet-owl", kind: "pet", name: "Owl", cost: 70, swatch: "#6d5a3a", line: "Watches the routine with you." },
  { id: "pet-turtle", kind: "pet", name: "Turtle", cost: 40, swatch: "#2d8a4e", line: "Slow and steady is a superpower." },
  { id: "theme-meadow", kind: "theme", name: "Meadow", cost: 0, swatch: "#d7ead0", line: "Open grass and a big sky." },
  { id: "theme-castle", kind: "theme", name: "Castle", cost: 40, swatch: "#f3ddb0", line: "Stone walls and gold banners." },
  { id: "theme-forest", kind: "theme", name: "Forest", cost: 40, swatch: "#c9e2c4", line: "Dappled light under leaves." },
  { id: "theme-shore", kind: "theme", name: "Shore", cost: 40, swatch: "#cfe6f2", line: "Sand, shells, and tide pools." },
];

export const STARTER_ITEMS = ["outfit-cape", "pet-sparrow", "theme-meadow"];

export const DEFAULT_AVATAR: Avatar = {
  skin: "sand",
  hair: "crop",
  hairColor: "brown",
  outfit: "outfit-cape",
  pet: "pet-sparrow",
  theme: "theme-meadow",
};

export function blankVirtues(): Record<VirtueId, number> {
  return {
    honesty: 0,
    discipline: 0,
    kindness: 0,
    responsibility: 0,
    respect: 0,
    teamwork: 0,
    gratitude: 0,
    environment: 0,
  };
}
