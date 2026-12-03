import Link from "next/link";
import { enterDemo } from "@/app/actions";
import { KINGDOMS } from "@/lib/catalog";
import { MISSIONS } from "@/lib/missions";

const rewards = [
  ["XP", "Every finished mission moves your hero up a level."],
  ["Badges", "Honesty, kindness, discipline, and rare real-world honors."],
  ["Coins", "Spend them on capes, pets, and new backdrops."],
  ["Levels", "From Rookie Hero all the way to Legend of Goodness."],
];

export default function HomePage() {
  const sample = MISSIONS[0];
  return (
    <div className="grid gap-8">
      <section className="grid items-center gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="grid gap-4">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-teal">Life, practiced as play</p>
          <h1 className="font-display text-5xl leading-[0.95] md:text-7xl">Beginning of Beliefs Building</h1>
          <p className="max-w-xl text-lg leading-relaxed">
            Children make a hero, then walk through stories, puzzles, and real-life quests.
            Honesty, kindness, discipline, and care are the way you level up.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className="btn btn-primary" href="/register">Start a family</Link>
            <Link className="btn btn-cream" href="/login">Log in</Link>
            <form action={enterDemo.bind(null, "child")}>
              <button className="btn btn-gold" type="submit">Try as a hero</button>
            </form>
            <form action={enterDemo.bind(null, "parent")}>
              <button className="btn btn-cream" type="submit">Try the parent desk</button>
            </form>
          </div>
        </div>
        <aside className="card grid gap-4 p-6">
          <p className="text-sm font-bold text-teal">Level 1 · {sample.title}</p>
          <p className="font-display text-3xl leading-tight">{sample.intro}</p>
          <ul className="grid gap-2">
            {sample.choices?.map((choice) => (
              <li key={choice.text} className={`rounded-2xl border-2 border-ink px-4 py-3 font-bold ${choice.correct ? "bg-gold/50" : "bg-white"}`}>
                {choice.text}
              </li>
            ))}
          </ul>
          <p className="text-sm font-bold">The gold path is the hero path. Play it yourself inside the academy.</p>
        </aside>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        {KINGDOMS.map((kingdom) => (
          <article key={kingdom.id} className="card p-5">
            <p className="text-sm font-bold uppercase tracking-wide">{kingdom.place}</p>
            <h2 className="font-display text-3xl">{kingdom.name}</h2>
            <p className="mt-2">{kingdom.lessons.join(" · ")}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-3 md:grid-cols-4">
        {rewards.map(([title, line]) => (
          <article key={title} className="rounded-3xl border-2 border-ink bg-cream px-4 py-5">
            <h2 className="font-display text-2xl">{title}</h2>
            <p className="mt-1 text-sm">{line}</p>
          </article>
        ))}
      </section>

      <section className="card grid gap-3 bg-teal-deep p-6 text-cream md:grid-cols-[1.4fr_auto] md:items-center">
        <div>
          <h2 className="font-display text-4xl text-cream">Grown-ups confirm the real missions</h2>
          <p className="mt-2 max-w-2xl text-cream/90">
            Making a bed, sharing a toy, watering a plant, helping grandparents. The child tells what happened.
            You approve it, and the rare badges arrive.
          </p>
        </div>
        <Link className="btn btn-gold" href="/register">Open a parent desk</Link>
      </section>
    </div>
  );
}
