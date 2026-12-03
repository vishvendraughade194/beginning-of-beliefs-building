import { BADGES, KINGDOMS, LEVELS, VIRTUES } from "./catalog";
import type { Mission, PublicUser, VirtueId } from "./types";
import { MISSIONS } from "./missions";

export function levelFor(xp: number) {
  let current = LEVELS[0];
  for (const level of LEVELS) {
    if (xp >= level.xp) current = level;
  }
  const next = LEVELS.find((level) => level.level === current.level + 1);
  const span = next ? next.xp - current.xp : 1;
  const into = next ? xp - current.xp : span;
  const pct = next ? Math.min(100, Math.round((into / span) * 100)) : 100;
  return { ...current, next, pct, into, span };
}

export function badgeById(id: string) {
  return BADGES.find((badge) => badge.id === id);
}

export function virtueStats(points: Record<VirtueId, number>) {
  return VIRTUES.map((virtue) => {
    const score = points[virtue.id] ?? 0;
    return {
      ...virtue,
      score,
      pct: Math.max(0, Math.min(100, score)),
    };
  });
}

export function strengthLine(name: string, points: Record<VirtueId, number>) {
  const ranked = virtueStats(points)
    .filter((virtue) => virtue.score > 0)
    .sort((a, b) => b.score - a.score);
  if (ranked.length === 0) {
    return `${name} is just opening the academy gates.`;
  }
  if (ranked.length === 1) {
    return `${name} is growing in ${ranked[0].label.toLowerCase()}.`;
  }
  return `${name} is growing in ${ranked[0].label.toLowerCase()} and ${ranked[1].label.toLowerCase()}.`;
}

export function kingdomProgress(completed: string[]) {
  return KINGDOMS.map((kingdom) => {
    const missions = MISSIONS.filter((mission) => mission.kingdom === kingdom.id);
    const done = missions.filter((mission) => completed.includes(mission.id)).length;
    return { ...kingdom, total: missions.length, done };
  });
}

export function nextMission(completed: string[]): Mission | undefined {
  return MISSIONS.find((mission) => !completed.includes(mission.id));
}

export function publicSummary(user: PublicUser) {
  const level = levelFor(user.xp);
  return {
    level,
    virtues: virtueStats(user.virtuePoints),
    kingdoms: kingdomProgress(user.completedMissionIds),
    next: nextMission(user.completedMissionIds),
    strength: strengthLine(user.name, user.virtuePoints),
  };
}
