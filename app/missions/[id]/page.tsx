import { notFound, redirect } from "next/navigation";
import { MissionPlayer } from "@/components/MissionPlayer";
import { requireUser } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { missionById } from "@/lib/missions";
import type { Mission } from "@/lib/types";

export default async function MissionPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (user.role !== "child") redirect("/parent");
  if (!user.avatarReady) redirect("/avatar");
  const { id } = await params;

  if (id.startsWith("chore-")) {
    const chore = readDb().chores.find((item) => item.id === id.slice("chore-".length) && item.familyId === user.familyId);
    if (!chore) notFound();
    const mission: Mission = {
      id: chore.id,
      number: 0,
      kingdom: "discipline",
      title: chore.title,
      mode: "quest",
      virtue: chore.virtue,
      xp: chore.xp,
      coins: chore.coins,
      virtuePoints: 20,
      intro: chore.detail || "A grown-up made this quest for your family.",
      lesson: "Family quests turn ordinary jobs into hero work.",
      questSteps: ["Do the chore in real life", "Write what you did", "Ask a grown-up to confirm"],
    };
    const pending = readDb().submissions.some(
      (submission) => submission.childId === user.id && submission.choreId === chore.id && submission.status === "pending",
    );
    return <MissionPlayer mission={mission} done={false} pendingReview={pending} choreId={chore.id} />;
  }

  const mission = missionById(id);
  if (!mission) notFound();
  const pending = readDb().submissions.some(
    (submission) => submission.childId === user.id && submission.missionId === mission.id && submission.status === "pending",
  );
  return (
    <MissionPlayer
      mission={mission}
      done={user.completedMissionIds.includes(mission.id)}
      pendingReview={pending}
    />
  );
}
