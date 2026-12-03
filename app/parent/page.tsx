import { redirect } from "next/navigation";
import { ParentDesk } from "@/components/ParentDesk";
import { requireUser, toPublic } from "@/lib/auth";
import { readDb } from "@/lib/db";

export default async function ParentPage() {
  const user = await requireUser();
  if (user.role !== "parent") redirect("/play");
  const db = readDb();
  const childrenUsers = db.users
    .filter((item) => item.familyId === user.familyId && item.role === "child")
    .map(toPublic);
  const submissions = db.submissions
    .filter((item) => item.familyId === user.familyId)
    .map((item) => ({
      ...item,
      childName: db.users.find((child) => child.id === item.childId)?.name ?? "Hero",
    }));
  const chores = db.chores.filter((item) => item.familyId === user.familyId);

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="font-display text-5xl">Parent desk</h1>
        <p>Confirm real-life missions, add chores, and see where each hero is growing.</p>
      </div>
      <ParentDesk
        code={user.familyCode}
        demo={user.demo}
        childrenUsers={childrenUsers}
        submissions={submissions}
        chores={chores}
      />
    </div>
  );
}
