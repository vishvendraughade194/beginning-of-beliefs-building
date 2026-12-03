import { redirect } from "next/navigation";
import { AvatarStudio } from "@/components/AvatarStudio";
import { requireUser } from "@/lib/auth";

export default async function AvatarPage() {
  const user = await requireUser();
  if (user.role !== "child") redirect("/parent");
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="font-display text-5xl">Build your hero</h1>
        <p>Pick a look that feels like you. More clothes and pets wait in the shop.</p>
      </div>
      <AvatarStudio initial={user.avatar} owned={user.ownedItemIds} heroName={user.name} />
    </div>
  );
}
