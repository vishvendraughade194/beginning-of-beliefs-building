export type VirtueId =
  | "honesty"
  | "discipline"
  | "kindness"
  | "responsibility"
  | "respect"
  | "teamwork"
  | "gratitude"
  | "environment";

export type Role = "parent" | "child";

export type KingdomId = "discipline" | "responsibility" | "kindness" | "earth";

export type MissionMode = "choice" | "order" | "match" | "sort" | "quest";

export interface Avatar {
  skin: string;
  hair: string;
  hairColor: string;
  outfit: string;
  pet: string;
  theme: string;
}

export interface User {
  id: string;
  role: Role;
  name: string;
  loginName: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  familyId: string;
  sessionToken: string;
  avatarReady: boolean;
  avatar: Avatar;
  xp: number;
  coins: number;
  badges: string[];
  completedMissionIds: string[];
  virtuePoints: Record<VirtueId, number>;
  ownedItemIds: string[];
  createdAt: string;
}

export interface Family {
  id: string;
  code: string;
  parentId: string;
  demo: boolean;
}

export interface Submission {
  id: string;
  childId: string;
  familyId: string;
  missionId?: string;
  choreId?: string;
  questChoiceId?: string;
  title: string;
  note: string;
  status: "pending" | "approved" | "rejected";
  xp: number;
  coins: number;
  badgeId?: string;
  virtue: VirtueId;
  virtuePoints: number;
  createdAt: string;
  reviewedAt?: string;
}

export interface Chore {
  id: string;
  familyId: string;
  title: string;
  detail: string;
  virtue: VirtueId;
  xp: number;
  coins: number;
  createdAt: string;
}

export interface Db {
  users: User[];
  families: Family[];
  submissions: Submission[];
  chores: Chore[];
}

export interface PublicUser {
  id: string;
  role: Role;
  name: string;
  loginName: string;
  email: string;
  familyId: string;
  familyCode: string;
  demo: boolean;
  avatarReady: boolean;
  avatar: Avatar;
  xp: number;
  coins: number;
  badges: string[];
  completedMissionIds: string[];
  virtuePoints: Record<VirtueId, number>;
  ownedItemIds: string[];
}

export interface MissionChoice {
  text: string;
  correct: boolean;
  response: string;
}

export interface QuestChoice {
  id: string;
  label: string;
  badgeId: string;
  virtue: VirtueId;
  detail: string;
}

export interface Mission {
  id: string;
  number: number;
  kingdom: KingdomId;
  title: string;
  mode: MissionMode;
  virtue: VirtueId;
  xp: number;
  coins: number;
  virtuePoints: number;
  badgeId?: string;
  intro: string;
  lesson: string;
  choices?: MissionChoice[];
  orderSteps?: string[];
  orderHint?: string;
  matchPairs?: { prompt: string; answer: string }[];
  sortItems?: { item: string; bin: string }[];
  bins?: string[];
  questSteps?: string[];
  questChoices?: QuestChoice[];
}
