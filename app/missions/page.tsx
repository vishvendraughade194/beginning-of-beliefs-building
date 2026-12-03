import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { KINGDOMS } from "@/lib/catalog";
import { MISSIONS } from "@/lib/missions";

export default async function MissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ kingdom?: string }>;
}) {
  const user = await requireUser();
  if (user.role !== "child") redirect("/parent");
  if (!user.avatarReady) redirect("/avatar");
  const { kingdom } = await searchParams;
  const active = KINGDOMS.find((item) => item.id === kingdom);
  const list = MISSIONS.filter((mission) => !active || mission.kingdom === active.id);

  return (
    <div className="grid gap-5">
      <div>
        <h1 className="font-display text-5xl">Missions</h1>
        <p>Twenty paths. Stories pay rewards right away. Real-life quests wait for a grown-up.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link className={`btn min-h-10 ${!active ? "btn-primary" : "btn-cream"}`} href="/missions">All</Link>
        {KINGDOMS.map((item) => (
          <Link key={item.id} className={`btn min-h-10 ${active?.id === item.id ? "btn-primary" : "btn-cream"}`} href={`/missions?kingdom=${item.id}`}>
            {item.name}
          </Link>
        ))}
      </div>
      <div className="grid gap-3">
        {list.map((mission) => {
          const done = user.completedMissionIds.includes(mission.id);
          return (
            <Link key={mission.id} href={`/missions/${mission.id}`} className="card grid gap-1 px-4 py-4 no-underline md:grid-cols-[auto_1fr_auto] md:items-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-ink bg-gold font-display text-2xl">{mission.number}</span>
              <span>
                <span className="block font-display text-2xl">{mission.title}</span>
                <span className="text-sm font-bold">{mission.mode === "quest" ? "Real-life quest" : "Story mission"} · {mission.xp} XP</span>
              </span>
              <span className="font-bold">{done ? "Done" : "Open"}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
