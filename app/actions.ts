"use server";

import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { COOKIE } from "@/lib/auth";
import {
  HAIR_COLORS,
  HAIR_STYLES,
  SHOP_ITEMS,
  SKINS,
  blankVirtues,
  DEFAULT_AVATAR,
  STARTER_ITEMS,
} from "@/lib/catalog";
import {
  hashPassword,
  makeFamilyCode,
  newId,
  readDb,
  resetDemoFamily,
  updateDb,
  verifyPassword,
} from "@/lib/db";
import { badgeById, levelFor } from "@/lib/game";
import { missionById } from "@/lib/missions";
import type { Avatar, User, VirtueId } from "@/lib/types";

export type ActionState = { error?: string; notice?: string; code?: string };

function refresh() {
  revalidatePath("/", "layout");
}

async function setSession(token: string) {
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

async function actor(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  return readDb().users.find((user) => user.sessionToken === token) ?? null;
}

function clean(value: string, max: number) {
  return value.trim().replace(/\s+/g, " ").slice(0, max);
}

export async function registerParent(formData: FormData): Promise<ActionState> {
  const name = clean(String(formData.get("name") ?? ""), 24);
  const email = clean(String(formData.get("email") ?? ""), 80).toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (name.length < 2) return { error: "Please add your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Use a real email so you can log in again." };
  if (password.length < 6) return { error: "Use a password with at least 6 characters." };

  const created = updateDb((db) => {
    if (db.users.some((user) => user.email === email)) return { error: "That email is already registered." };
    const familyId = newId();
    const passwordParts = hashPassword(password);
    const parent: User = {
      id: newId(),
      role: "parent",
      name,
      loginName: email,
      email,
      passwordHash: passwordParts.hash,
      passwordSalt: passwordParts.salt,
      familyId,
      sessionToken: randomBytes(24).toString("hex"),
      avatarReady: true,
      avatar: { ...DEFAULT_AVATAR },
      xp: 0,
      coins: 0,
      badges: [],
      completedMissionIds: [],
      virtuePoints: blankVirtues(),
      ownedItemIds: [...STARTER_ITEMS],
      createdAt: new Date().toISOString(),
    };
    const code = makeFamilyCode(db);
    db.users.push(parent);
    db.families.push({ id: familyId, code, parentId: parent.id, demo: false });
    return { token: parent.sessionToken, code };
  });

  if ("error" in created) return { error: created.error };
  await setSession(created.token);
  refresh();
  redirect("/parent");
}

export async function loginParent(formData: FormData): Promise<ActionState> {
  const email = clean(String(formData.get("email") ?? ""), 80).toLowerCase();
  const password = String(formData.get("password") ?? "");
  const user = readDb().users.find((item) => item.role === "parent" && item.email === email);
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    return { error: "That email and password do not match." };
  }
  const token = randomBytes(24).toString("hex");
  updateDb((db) => {
    const found = db.users.find((item) => item.id === user.id);
    if (found) found.sessionToken = token;
  });
  await setSession(token);
  refresh();
  redirect("/parent");
}

export async function loginChild(formData: FormData): Promise<ActionState> {
  const hero = clean(String(formData.get("hero") ?? ""), 24).toLowerCase();
  const code = clean(String(formData.get("code") ?? ""), 8).toUpperCase();
  const password = String(formData.get("password") ?? "");
  const db = readDb();
  const family = db.families.find((item) => item.code === code);
  const user = family
    ? db.users.find((item) => item.role === "child" && item.familyId === family.id && item.loginName === hero)
    : undefined;
  if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    return { error: "Those hero details do not match. Ask a grown-up to check the family code." };
  }
  const token = randomBytes(24).toString("hex");
  updateDb((next) => {
    const found = next.users.find((item) => item.id === user.id);
    if (found) found.sessionToken = token;
  });
  await setSession(token);
  refresh();
  redirect(user.avatarReady ? "/play" : "/avatar");
}

export async function enterDemo(role: "parent" | "child") {
  const token = randomBytes(24).toString("hex");
  updateDb((db) => {
    const family = db.families.find((item) => item.demo);
    const user = db.users.find((item) => item.familyId === family?.id && item.role === role);
    if (user) user.sessionToken = token;
  });
  await setSession(token);
  refresh();
  redirect(role === "parent" ? "/parent" : "/play");
}

export async function logout() {
  const user = await actor();
  if (user) {
    updateDb((db) => {
      const found = db.users.find((item) => item.id === user.id);
      if (found) found.sessionToken = "";
    });
  }
  const jar = await cookies();
  jar.delete(COOKIE);
  refresh();
  redirect("/");
}

export async function createChild(formData: FormData): Promise<ActionState> {
  const parent = await actor();
  if (!parent || parent.role !== "parent") return { error: "Only a grown-up can add a hero." };
  const name = clean(String(formData.get("name") ?? ""), 24);
  const password = String(formData.get("password") ?? "");
  if (name.length < 2) return { error: "Give your hero a name of at least 2 letters." };
  if (password.length < 4) return { error: "Use a secret word of at least 4 characters." };
  const loginName = name.toLowerCase();

  const result = updateDb((db) => {
    const taken = db.users.some(
      (user) => user.familyId === parent.familyId && user.role === "child" && user.loginName === loginName,
    );
    if (taken) return { error: "A hero in this family already uses that name." };
    const passwordParts = hashPassword(password);
    db.users.push({
      id: newId(),
      role: "child",
      name,
      loginName,
      email: "",
      passwordHash: passwordParts.hash,
      passwordSalt: passwordParts.salt,
      familyId: parent.familyId,
      sessionToken: "",
      avatarReady: false,
      avatar: { ...DEFAULT_AVATAR },
      xp: 0,
      coins: 0,
      badges: [],
      completedMissionIds: [],
      virtuePoints: blankVirtues(),
      ownedItemIds: [...STARTER_ITEMS],
      createdAt: new Date().toISOString(),
    });
    return { notice: `${name} can log in with the family code and the secret word you chose.` };
  });
  refresh();
  return result;
}

export async function saveAvatar(avatar: Avatar, displayName: string): Promise<ActionState> {
  const user = await actor();
  if (!user || user.role !== "child") return { error: "Log in as a hero to design a character." };
  const name = clean(displayName, 24);
  if (name.length < 2) return { error: "Keep a hero name with at least 2 letters." };
  if (!SKINS.some((item) => item.id === avatar.skin)) return { error: "Pick a skin tone." };
  if (!HAIR_STYLES.some((item) => item.id === avatar.hair)) return { error: "Pick a hairstyle." };
  if (!HAIR_COLORS.some((item) => item.id === avatar.hairColor)) return { error: "Pick a hair color." };
  for (const id of [avatar.outfit, avatar.pet, avatar.theme]) {
    if (!user.ownedItemIds.includes(id)) return { error: "That item is still in the shop." };
  }
  updateDb((db) => {
    const found = db.users.find((item) => item.id === user.id);
    if (!found) return;
    found.name = name;
    found.avatar = avatar;
    found.avatarReady = true;
  });
  refresh();
  return { notice: "Your hero is ready." };
}

export type MissionResult = {
  ok: boolean;
  error?: string;
  response?: string;
  lesson?: string;
  xp?: number;
  coins?: number;
  badgeName?: string;
  leveledUp?: boolean;
  levelTitle?: string;
  already?: boolean;
};

export async function completeMission(input: {
  missionId: string;
  choiceIndex?: number;
  order?: string[];
  matches?: Record<string, string>;
  sorts?: Record<string, string>;
}): Promise<MissionResult> {
  const user = await actor();
  if (!user || user.role !== "child") return { ok: false, error: "Log in as a hero to play." };
  const mission = missionById(input.missionId);
  if (!mission || mission.mode === "quest") return { ok: false, error: "That mission is not a story game." };
  if (user.completedMissionIds.includes(mission.id)) {
    return { ok: true, already: true, lesson: mission.lesson, response: "You already finished this mission." };
  }

  let correct = false;
  let response = "Try another path.";
  if (mission.mode === "choice") {
    const choice = mission.choices?.[input.choiceIndex ?? -1];
    if (!choice) return { ok: false, error: "Choose one path." };
    correct = choice.correct;
    response = choice.response;
  } else if (mission.mode === "order") {
    const expected = mission.orderSteps ?? [];
    correct = !!input.order && input.order.length === expected.length && input.order.every((step, index) => step === expected[index]);
    response = correct ? "The morning is in order." : mission.orderHint ?? "The order is different. Try again.";
  } else if (mission.mode === "match") {
    correct = (mission.matchPairs ?? []).every((pair) => input.matches?.[pair.prompt] === pair.answer);
    response = correct ? "Every action found its value." : "One match is off. Look again.";
  } else if (mission.mode === "sort") {
    correct = (mission.sortItems ?? []).every((item) => input.sorts?.[item.item] === item.bin);
    response = correct ? "Every item found its bin." : "A bin is mixed up. Sort again.";
  }

  if (!correct) return { ok: false, response };

  const reward = updateDb((db) => {
    const found = db.users.find((item) => item.id === user.id);
    if (!found) return null;
    return grant(found, mission);
  });
  refresh();
  return {
    ok: true,
    response,
    lesson: mission.lesson,
    xp: mission.xp,
    coins: mission.coins,
    badgeName: reward?.badgeName ? badgeById(reward.badgeName)?.name : undefined,
    leveledUp: reward?.leveledUp,
    levelTitle: reward?.levelTitle,
  };
}

function grant(
  user: User,
  reward: { id?: string; xp: number; coins: number; badgeId?: string; virtue: VirtueId; virtuePoints: number },
) {
  const before = levelFor(user.xp).level;
  if (reward.id && !user.completedMissionIds.includes(reward.id)) user.completedMissionIds.push(reward.id);
  user.xp += reward.xp;
  user.coins += reward.coins;
  let badgeName: string | undefined;
  if (reward.badgeId && !user.badges.includes(reward.badgeId)) {
    user.badges.push(reward.badgeId);
    badgeName = reward.badgeId;
  }
  user.virtuePoints[reward.virtue] = Math.min(100, (user.virtuePoints[reward.virtue] ?? 0) + reward.virtuePoints);
  const after = levelFor(user.xp);
  return { leveledUp: after.level > before, levelTitle: after.title, badgeName };
}

export async function submitQuest(input: {
  missionId?: string;
  choreId?: string;
  note: string;
  questChoiceId?: string;
}): Promise<ActionState> {
  const user = await actor();
  if (!user || user.role !== "child") return { error: "Log in as a hero to turn in a quest." };
  const note = clean(input.note, 280);
  if (note.length < 8) return { error: "Write one sentence about what you did." };

  const saved = updateDb((db) => {
    const pending = db.submissions.some(
      (submission) =>
        submission.childId === user.id &&
        submission.status === "pending" &&
        ((input.missionId && submission.missionId === input.missionId) ||
          (input.choreId && submission.choreId === input.choreId)),
    );
    if (pending) return { error: "A grown-up is already checking this one." };

    if (input.missionId) {
      const mission = missionById(input.missionId);
      if (!mission || mission.mode !== "quest") return { error: "That quest could not be found." };
      if (user.completedMissionIds.includes(mission.id)) return { error: "You already completed this quest." };
      let badgeId = mission.badgeId;
      let virtue = mission.virtue;
      if (mission.questChoices) {
        const choice = mission.questChoices.find((item) => item.id === input.questChoiceId);
        if (!choice) return { error: "Choose which real-world mission you did." };
        badgeId = choice.badgeId;
        virtue = choice.virtue;
      }
      db.submissions.push({
        id: newId(),
        childId: user.id,
        familyId: user.familyId,
        missionId: mission.id,
        questChoiceId: input.questChoiceId,
        title: mission.title,
        note,
        status: "pending",
        xp: mission.xp,
        coins: mission.coins,
        badgeId,
        virtue,
        virtuePoints: mission.virtuePoints,
        createdAt: new Date().toISOString(),
      });
    } else if (input.choreId) {
      const chore = db.chores.find((item) => item.id === input.choreId && item.familyId === user.familyId);
      if (!chore) return { error: "That family quest is gone." };
      db.submissions.push({
        id: newId(),
        childId: user.id,
        familyId: user.familyId,
        choreId: chore.id,
        title: chore.title,
        note,
        status: "pending",
        xp: chore.xp,
        coins: chore.coins,
        virtue: chore.virtue,
        virtuePoints: 20,
        createdAt: new Date().toISOString(),
      });
    } else {
      return { error: "Choose a quest first." };
    }
    return { notice: "Sent to your grown-up. The reward arrives when they confirm." };
  });
  if (!saved.error) refresh();
  return saved;
}

export async function reviewSubmission(submissionId: string, approve: boolean): Promise<ActionState> {
  const parent = await actor();
  if (!parent || parent.role !== "parent") return { error: "Only a grown-up can confirm a quest." };
  const result = updateDb((db) => {
    const submission = db.submissions.find((item) => item.id === submissionId);
    if (!submission || submission.familyId !== parent.familyId) return { error: "That quest is not in your family." };
    if (submission.status !== "pending") return { error: "This one was already reviewed." };
    submission.status = approve ? "approved" : "rejected";
    submission.reviewedAt = new Date().toISOString();
    if (!approve) return { notice: "Sent back so they can try again." };
    const child = db.users.find((item) => item.id === submission.childId);
    if (!child) return { error: "That hero could not be found." };
    const names: Record<string, string> = {
      honesty: "Honesty Badge",
      discipline: "Discipline Star",
      kindness: "Kind Heart",
      promise: "Promise Keeper",
      respect: "Respect Ribbon",
      teamwork: "Teamwork Torch",
      gratitude: "Gratitude Bloom",
      earth: "Earth Protector",
      community: "Community Hero",
      family: "Family Champion",
    };
    grant(child, { ...submission, id: submission.missionId });
    const badge = submission.badgeId ? names[submission.badgeId] : undefined;
    return { notice: badge ? `Approved. ${child.name} earned ${badge}.` : `Approved. ${child.name} earned the reward.` };
  });
  refresh();
  return result;
}

export async function createChore(formData: FormData): Promise<ActionState> {
  const parent = await actor();
  if (!parent || parent.role !== "parent") return { error: "Only a grown-up can add a chore." };
  const title = clean(String(formData.get("title") ?? ""), 60);
  const detail = clean(String(formData.get("detail") ?? ""), 160);
  const virtue = String(formData.get("virtue") ?? "") as VirtueId;
  if (title.length < 3) return { error: "Name the chore." };
  if (!blankVirtues() || !(virtue in blankVirtues())) return { error: "Pick a value this chore practices." };
  updateDb((db) => {
    db.chores.push({
      id: newId(),
      familyId: parent.familyId,
      title,
      detail,
      virtue,
      xp: 40,
      coins: 8,
      createdAt: new Date().toISOString(),
    });
  });
  refresh();
  return { notice: "The chore is on your hero's mission list." };
}

export async function buyItem(itemId: string): Promise<ActionState> {
  const user = await actor();
  if (!user || user.role !== "child") return { error: "Log in as a hero to shop." };
  const item = SHOP_ITEMS.find((entry) => entry.id === itemId);
  if (!item) return { error: "That item is not in the shop." };
  const result = updateDb((db) => {
    const found = db.users.find((entry) => entry.id === user.id);
    if (!found) return { error: "Log in again." };
    if (found.ownedItemIds.includes(item.id)) {
      equip(found, item.kind, item.id);
      return { notice: `${item.name} is what you are wearing.` };
    }
    if (found.coins < item.cost) return { error: `You need ${item.cost - found.coins} more coins.` };
    found.coins -= item.cost;
    found.ownedItemIds.push(item.id);
    equip(found, item.kind, item.id);
    return { notice: `${item.name} is yours.` };
  });
  refresh();
  return result;
}

function equip(user: User, kind: "outfit" | "pet" | "theme", id: string) {
  if (kind === "outfit") user.avatar.outfit = id;
  if (kind === "pet") user.avatar.pet = id;
  if (kind === "theme") user.avatar.theme = id;
}

export async function resetDemo(): Promise<ActionState> {
  const user = await actor();
  if (!user) return { error: "Log in first." };
  const family = readDb().families.find((item) => item.id === user.familyId);
  if (!family?.demo) return { error: "Only the demo family can be reset." };
  resetDemoFamily();
  const jar = await cookies();
  jar.delete(COOKIE);
  refresh();
  redirect("/");
}
