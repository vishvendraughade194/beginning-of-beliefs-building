import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readDb } from "./db";
import type { PublicUser, User } from "./types";

const COOKIE = "bbb_session";

export function toPublic(user: User): PublicUser {
  const family = readDb().families.find((item) => item.id === user.familyId);
  return {
    id: user.id,
    role: user.role,
    name: user.name,
    loginName: user.loginName,
    email: user.email,
    familyId: user.familyId,
    familyCode: family?.code ?? "",
    demo: family?.demo ?? false,
    avatarReady: user.avatarReady,
    avatar: user.avatar,
    xp: user.xp,
    coins: user.coins,
    badges: user.badges,
    completedMissionIds: user.completedMissionIds,
    virtuePoints: user.virtuePoints,
    ownedItemIds: user.ownedItemIds,
  };
}

export async function currentUser(): Promise<PublicUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const user = readDb().users.find((item) => item.sessionToken && item.sessionToken === token);
  return user ? toPublic(user) : null;
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

export { COOKIE };
