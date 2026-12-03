"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createChild, createChore, resetDemo, reviewSubmission } from "@/app/actions";
import type { ActionState } from "@/app/actions";
import { VIRTUES } from "@/lib/catalog";
import { strengthLine } from "@/lib/game";
import type { Chore, PublicUser, Submission } from "@/lib/types";
import { HeroAvatar } from "./HeroAvatar";
import { VirtueBars } from "./VirtueBars";

const empty: ActionState = {};

export function ParentDesk({
  code,
  demo,
  childrenUsers,
  submissions,
  chores,
}: {
  code: string;
  demo: boolean;
  childrenUsers: PublicUser[];
  submissions: (Submission & { childName: string })[];
  chores: Chore[];
}) {
  const router = useRouter();
  const [childState, addChild, adding] = useActionState(createChild, empty);
  const [choreState, addChore, addingChore] = useActionState(createChore, empty);
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const waiting = submissions.filter((submission) => submission.status === "pending");

  function review(id: string, approve: boolean) {
    start(async () => {
      const result = await reviewSubmission(id, approve);
      setMessage(result.error || result.notice || "");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6">
      <section className="card grid gap-4 p-6 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-teal">Family code</p>
          <p className="font-display text-5xl tracking-wide">{code}</p>
          <p className="max-w-xl">Heroes log in with their name, this code, and the secret word you choose.</p>
        </div>
        {demo && (
          <form action={resetDemo}>
            <button className="btn btn-quiet" type="submit">Reset demo</button>
          </form>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        {childrenUsers.map((child) => (
          <article key={child.id} className="card grid gap-4 p-5">
            <div className="flex items-center gap-4">
              <HeroAvatar avatar={child.avatar} size={96} />
              <div>
                <h2 className="font-display text-3xl">{child.name}</h2>
                <p>{strengthLine(child.name, child.virtuePoints)}</p>
                <p className="font-bold">{child.xp} XP · {child.coins} coins · {child.badges.length} badges</p>
              </div>
            </div>
            <VirtueBars points={child.virtuePoints} />
          </article>
        ))}
        {childrenUsers.length === 0 && <p className="card p-5">No heroes yet. Add the first one below.</p>}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <form action={addChild} className="card grid gap-3 p-5">
          <h2 className="font-display text-3xl">Add a hero</h2>
          <input className="field" name="name" placeholder="Hero name" required />
          <input className="field" name="password" placeholder="Secret word" minLength={4} required />
          {childState.error && <p className="font-bold text-coral">{childState.error}</p>}
          {childState.notice && <p className="font-bold text-teal">{childState.notice}</p>}
          <button className="btn btn-primary" disabled={adding} type="submit">{adding ? "Adding..." : "Create hero"}</button>
        </form>
        <form action={addChore} className="card grid gap-3 p-5">
          <h2 className="font-display text-3xl">Custom chore</h2>
          <input className="field" name="title" placeholder="Water the plants" required />
          <input className="field" name="detail" placeholder="What done looks like" />
          <select className="field" name="virtue" defaultValue="responsibility">
            {VIRTUES.map((virtue) => <option key={virtue.id} value={virtue.id}>{virtue.label}</option>)}
          </select>
          {choreState.error && <p className="font-bold text-coral">{choreState.error}</p>}
          {choreState.notice && <p className="font-bold text-teal">{choreState.notice}</p>}
          <button className="btn btn-gold" disabled={addingChore} type="submit">{addingChore ? "Saving..." : "Add chore · 40 XP"}</button>
        </form>
      </section>

      <section className="card grid gap-3 p-5">
        <h2 className="font-display text-3xl">Waiting for you</h2>
        {message && <p className="font-bold">{message}</p>}
        {waiting.length === 0 && <p>No missions are waiting. When a hero finishes a real-life quest, it appears here.</p>}
        {waiting.map((submission) => (
          <article key={submission.id} className="rounded-2xl border-2 border-ink bg-white p-4">
            <p className="font-bold">{submission.childName} · {submission.title}</p>
            <p className="mt-1">{submission.note}</p>
            <p className="mt-1 text-sm font-bold">+{submission.xp} XP · +{submission.coins} coins</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn btn-primary" type="button" disabled={pending} onClick={() => review(submission.id, true)}>Approve</button>
              <button className="btn btn-cream" type="button" disabled={pending} onClick={() => review(submission.id, false)}>Try again</button>
            </div>
          </article>
        ))}
      </section>

      {chores.length > 0 && (
        <section className="grid gap-2">
          <h2 className="font-display text-3xl">Family chores</h2>
          {chores.map((chore) => (
            <p key={chore.id} className="card px-4 py-3 font-bold">{chore.title} · {chore.detail}</p>
          ))}
        </section>
      )}
    </div>
  );
}
