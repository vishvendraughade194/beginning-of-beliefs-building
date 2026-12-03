import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { blankVirtues, DEFAULT_AVATAR, STARTER_ITEMS } from "./catalog";
import type { Db, Family, User } from "./types";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "db.json");

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 32).toString("hex");
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, hash: string) {
  const next = scryptSync(password, salt, 32);
  const prev = Buffer.from(hash, "hex");
  if (prev.length !== next.length) return false;
  return timingSafeEqual(prev, next);
}

function makeUser(input: {
  role: User["role"];
  name: string;
  loginName: string;
  email: string;
  password: string;
  familyId: string;
  avatarReady?: boolean;
  xp?: number;
  coins?: number;
  badges?: string[];
  completedMissionIds?: string[];
  virtuePoints?: User["virtuePoints"];
}): User {
  const password = hashPassword(input.password);
  const virtues = input.virtuePoints ?? blankVirtues();
  return {
    id: randomBytes(8).toString("hex"),
    role: input.role,
    name: input.name,
    loginName: input.loginName,
    email: input.email,
    passwordHash: password.hash,
    passwordSalt: password.salt,
    familyId: input.familyId,
    sessionToken: "",
    avatarReady: input.avatarReady ?? input.role === "parent",
    avatar: { ...DEFAULT_AVATAR },
    xp: input.xp ?? 0,
    coins: input.coins ?? 0,
    badges: input.badges ?? [],
    completedMissionIds: input.completedMissionIds ?? [],
    virtuePoints: virtues,
    ownedItemIds: [...STARTER_ITEMS],
    createdAt: new Date().toISOString(),
  };
}

export function freshDemo(): Db {
  const familyId = "family-demo";
  const virtues = blankVirtues();
  virtues.honesty = 30;
  const parent = makeUser({
    role: "parent",
    name: "Demo Parent",
    loginName: "demo-parent",
    email: "parent@beliefs.local",
    password: "hero123",
    familyId,
  });
  const child = makeUser({
    role: "child",
    name: "Asha",
    loginName: "asha",
    email: "",
    password: "hero123",
    familyId,
    avatarReady: true,
    xp: 50,
    coins: 10,
    badges: ["honesty"],
    completedMissionIds: ["honest-explorer"],
    virtuePoints: virtues,
  });
  child.avatar = { ...DEFAULT_AVATAR, hair: "curls", hairColor: "honey", skin: "amber" };
  const family: Family = { id: familyId, code: "HEROES", parentId: parent.id, demo: true };
  return {
    users: [parent, child],
    families: [family],
    chores: [
      {
        id: "chore-demo-read",
        familyId,
        title: "Read together for ten minutes",
        detail: "Pick a book and read a few pages with a grown-up.",
        virtue: "discipline",
        xp: 40,
        coins: 8,
        createdAt: new Date().toISOString(),
      },
    ],
    submissions: [
      {
        id: "sub-demo-routine",
        childId: child.id,
        familyId,
        missionId: "morning-routine",
        title: "Discipline Challenge",
        note: "I made my bed, put the blocks in the bin, and brushed my teeth before breakfast.",
        status: "pending",
        xp: 100,
        coins: 20,
        badgeId: "discipline",
        virtue: "discipline",
        virtuePoints: 35,
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

function writeDb(db: Db) {
  mkdirSync(dataDir, { recursive: true });
  writeFileSync(dbPath, JSON.stringify(db, null, 2));
}

export function readDb(): Db {
  if (!existsSync(dbPath)) {
    const seeded = freshDemo();
    writeDb(seeded);
    return seeded;
  }
  const parsed = JSON.parse(readFileSync(dbPath, "utf8")) as Db;
  parsed.users ??= [];
  parsed.families ??= [];
  parsed.submissions ??= [];
  parsed.chores ??= [];
  return parsed;
}

export function updateDb<T>(change: (db: Db) => T): T {
  const db = readDb();
  const result = change(db);
  writeDb(db);
  return result;
}

export function resetDemoFamily() {
  const current = readDb();
  const fresh = freshDemo();
  const demoIds = new Set(current.families.filter((family) => family.demo).map((family) => family.id));
  const next: Db = {
    users: [
      ...current.users.filter((user) => !demoIds.has(user.familyId)),
      ...fresh.users,
    ],
    families: [...current.families.filter((family) => !family.demo), ...fresh.families],
    chores: [...current.chores.filter((chore) => !demoIds.has(chore.familyId)), ...fresh.chores],
    submissions: [
      ...current.submissions.filter((submission) => !demoIds.has(submission.familyId)),
      ...fresh.submissions,
    ],
  };
  writeDb(next);
}

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeFamilyCode(db: Db) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    let code = "";
    const bytes = randomBytes(6);
    for (let i = 0; i < 6; i += 1) code += alphabet[bytes[i] % alphabet.length];
    if (!db.families.some((family) => family.code === code)) return code;
  }
  return randomBytes(4).toString("hex").toUpperCase();
}

export function newId() {
  return randomBytes(8).toString("hex");
}
