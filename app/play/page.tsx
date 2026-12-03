import Link from "next/link";
import { redirect } from "next/navigation";
import { HeroAvatar } from "@/components/HeroAvatar";
import { VirtueBars } from "@/components/VirtueBars";
import { requireUser } from "@/lib/auth";
import { BADGES } from "@/lib/catalog";
import { readDb } from "@/lib/db";
import { publicSummary } from "@/lib/game";
import { badgeById } from "@/lib/game";

export default async function PlayPage() {
  const user = await requireUser();
  if (user.role !== "child") redirect("/parent");
  if (!user.avatarReady) redirect("/avatar");
  const summary = publicSummary(user);
  const db = readDb();
  const chores = db.chores.filter((chore) => chore.familyId === user.familyId);
  const mine = db.submissions.filter((submission) => submission.childId === user.id);

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <aside className="card grid justify-items-center gap-3 p-5 text-center">
        <HeroAvatar avatar={user.avatar} size={200} />
        <div>
          <h1 className="font-display text-4xl">{user.name}</h1>
          <p className="font-bold">Level {summary.level.level} · {summary.level.title}</p>
        </div>
        <div className="w-full text-left">
          <div className="mb-1 flex justify-between text-sm font-bold">
            <span>{user.xp} XP</span>
            <span>{summary.level.next ? `${summary.level.next.xp} XP` : "Legend"}</span>
          </div>
          <div className="xp-track"><span style={{ width: `${summary.level.pct}%` }} /></div>
        </div>
        <p className="font-bold">{user.coins} coins</p>
        <div className="flex flex-wrap justify-center gap-2">
          {user.badges.length === 0 && <span className="text-sm">Badges appear after hero choices.</span>}
          {user.badges.map((id) => {
            const badge = badgeById(id);
            return <span key={id} className="rounded-full border-2 border-ink bg-gold px-3 py-1 text-sm font-bold">{badge?.name ?? id}</span>;
          })}
        </div>
      </aside>

      <div className="grid gap-5">
        <section className="card grid gap-3 p-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-teal">Continue</p>
            {summary.next ? (
              <>
                <h2 className="font-display text-4xl">{summary.next.title}</h2>
                <p>{summary.next.intro}</p>
              </>
            ) : (
              <>
                <h2 className="font-display text-4xl">Legend of Goodness</h2>
                <p>You finished the first twenty missions. Family chores can still grow your legend.</p>
              </>
            )}
          </div>
          {summary.next && <Link className="btn btn-primary" href={`/missions/${summary.next.id}`}>Play</Link>}
        </section>

        <section className="grid gap-3 md:grid-cols-2">
          {summary.kingdoms.map((kingdom) => (
            <Link key={kingdom.id} href={`/missions?kingdom=${kingdom.id}`} className="card p-4 no-underline">
              <h2 className="font-display text-2xl">{kingdom.name}</h2>
              <p className="font-bold">{kingdom.done} of {kingdom.total} missions</p>
              <p className="text-sm">{kingdom.lessons.join(" · ")}</p>
            </Link>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <div className="card p-5">
            <h2 className="mb-3 font-display text-3xl">Strengths</h2>
            <p className="mb-3">{summary.strength}</p>
            <VirtueBars points={user.virtuePoints} />
          </div>
          <div className="grid gap-3">
            <h2 className="font-display text-3xl">Real-world and family quests</h2>
            {chores.map((chore) => {
              const submission = mine.find((item) => item.choreId === chore.id);
              return (
                <Link key={chore.id} href={`/missions/chore-${chore.id}`} className="card px-4 py-3 no-underline">
                  <span className="font-bold">{chore.title}</span>
                  <span className="mt-1 block text-sm">{submission?.status === "pending" ? "Waiting for a grown-up" : chore.detail}</span>
                </Link>
              );
            })}
            <Link className="btn btn-gold w-fit" href="/missions/real-world-hero">Real-World Hero Mission</Link>
          </div>
        </section>
        <p className="text-sm">There are {BADGES.length} badges to earn, including Community Hero, Earth Protector, and Family Champion.</p>
      </div>
    </div>
  );
}
