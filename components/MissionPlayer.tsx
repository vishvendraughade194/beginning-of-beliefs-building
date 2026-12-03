"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { completeMission, submitQuest } from "@/app/actions";
import type { MissionResult } from "@/app/actions";
import type { Mission } from "@/lib/types";

export function MissionPlayer({
  mission,
  done,
  pendingReview,
  choreId,
}: {
  mission: Mission;
  done: boolean;
  pendingReview: boolean;
  choreId?: string;
}) {
  const router = useRouter();
  const [result, setResult] = useState<MissionResult | null>(done ? { ok: true, already: true, lesson: mission.lesson, response: "You already walked this path." } : null);
  const [busy, start] = useTransition();
  const [order, setOrder] = useState<string[]>([]);
  const pool = useMemo(() => shuffle(mission.orderSteps ?? []), [mission.orderSteps]);
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [sorts, setSorts] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [choiceId, setChoiceId] = useState(mission.questChoices?.[0]?.id ?? "");
  const [questMessage, setQuestMessage] = useState("");

  function play(input: Parameters<typeof completeMission>[0]) {
    start(async () => {
      const next = await completeMission(input);
      setResult(next);
      if (next.ok) router.refresh();
    });
  }

  const answers = ["Kindness", "Honesty", "Responsibility", "Gratitude"];

  return (
    <article className="card grid gap-5 p-6 md:p-8">
      <p className="text-sm font-bold uppercase tracking-wide text-teal">Mission {mission.number}</p>
      <h1 className="font-display text-4xl leading-tight md:text-5xl">{mission.title}</h1>
      <p className="max-w-2xl text-lg leading-relaxed">{mission.intro}</p>

      {result?.ok && (
        <div className="grid gap-4 rounded-3xl border-2 border-ink bg-teal px-5 py-6 text-cream md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-gold">Lesson learned</p>
            <p className="font-display text-3xl">{result.lesson}</p>
            <p className="mt-2">{result.response}</p>
            {!result.already && (
              <p className="mt-3 font-bold">+{result.xp} XP · +{result.coins} coins{result.leveledUp ? ` · Level up: ${result.levelTitle}` : ""}</p>
            )}
          </div>
          {result.badgeName && <div className="stamp bg-cream">{result.badgeName}</div>}
          <Link className="btn btn-gold md:col-span-2 md:w-fit" href="/missions">Choose another mission</Link>
        </div>
      )}

      {!result?.ok && mission.mode === "choice" && (
        <div className="grid gap-3">
          {mission.choices?.map((choice, index) => (
            <button key={choice.text} className="btn btn-cream justify-start text-left" disabled={busy} type="button" onClick={() => play({ missionId: mission.id, choiceIndex: index })}>
              {choice.text}
            </button>
          ))}
        </div>
      )}

      {!result?.ok && mission.mode === "order" && (
        <div className="grid gap-4">
          <ol className="grid min-h-16 gap-2">
            {order.map((step, index) => (
              <li key={step} className="rounded-2xl border-2 border-ink bg-white px-4 py-3 font-bold">{index + 1}. {step}</li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2">
            {pool.filter((step) => !order.includes(step)).map((step) => (
              <button key={step} className="btn btn-cream" type="button" onClick={() => setOrder((current) => [...current, step])}>{step}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-quiet" type="button" onClick={() => setOrder([])}>Start over</button>
            <button className="btn btn-primary" type="button" disabled={busy || order.length !== pool.length} onClick={() => play({ missionId: mission.id, order })}>
              Check the order
            </button>
          </div>
        </div>
      )}

      {!result?.ok && mission.mode === "match" && (
        <div className="grid gap-3">
          {mission.matchPairs?.map((pair) => (
            <label key={pair.prompt} className="grid gap-2 rounded-2xl border-2 border-ink bg-white p-3 font-bold">
              {pair.prompt}
              <select className="field" value={matches[pair.prompt] ?? ""} onChange={(event) => setMatches((current) => ({ ...current, [pair.prompt]: event.target.value }))}>
                <option value="">Choose a value</option>
                {answers.map((answer) => <option key={answer}>{answer}</option>)}
              </select>
            </label>
          ))}
          <button className="btn btn-primary w-fit" type="button" disabled={busy} onClick={() => play({ missionId: mission.id, matches })}>Check matches</button>
        </div>
      )}

      {!result?.ok && mission.mode === "sort" && (
        <div className="grid gap-3">
          {mission.sortItems?.map((item) => (
            <label key={item.item} className="grid gap-2 rounded-2xl border-2 border-ink bg-white p-3 font-bold">
              {item.item}
              <select className="field" value={sorts[item.item] ?? ""} onChange={(event) => setSorts((current) => ({ ...current, [item.item]: event.target.value }))}>
                <option value="">Choose a bin</option>
                {mission.bins?.map((bin) => <option key={bin}>{bin}</option>)}
              </select>
            </label>
          ))}
          <button className="btn btn-primary w-fit" type="button" disabled={busy} onClick={() => play({ missionId: mission.id, sorts })}>Sort the bins</button>
        </div>
      )}

      {mission.mode === "quest" && !done && (
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            start(async () => {
              const response = await submitQuest({
                missionId: choreId ? undefined : mission.id,
                choreId,
                note,
                questChoiceId: mission.questChoices ? choiceId : undefined,
              });
              setQuestMessage(response.error || response.notice || "");
              if (!response.error) router.refresh();
            });
          }}
        >
          <ul className="grid gap-2">
            {mission.questSteps?.map((step) => (
              <li key={step} className="rounded-2xl border-2 border-dashed border-ink px-4 py-3 font-bold">{step}</li>
            ))}
          </ul>
          {mission.questChoices && (
            <div className="grid gap-2">
              {mission.questChoices.map((choice) => (
                <label key={choice.id} className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-white px-4 py-3 font-bold">
                  <input type="radio" name="quest" checked={choiceId === choice.id} onChange={() => setChoiceId(choice.id)} />
                  {choice.label}
                </label>
              ))}
            </div>
          )}
          <label className="grid gap-1 text-sm font-bold">
            What happened?
            <textarea className="field min-h-28" value={note} onChange={(event) => setNote(event.target.value)} placeholder="I helped by..." />
          </label>
          {pendingReview && <p className="font-bold text-teal">A grown-up is checking this mission.</p>}
          {questMessage && <p className="rounded-2xl bg-gold/30 px-3 py-2 font-bold">{questMessage}</p>}
          <button className="btn btn-primary w-fit" disabled={busy || pendingReview} type="submit">Ask a grown-up to confirm</button>
        </form>
      )}

      {result && !result.ok && result.response && (
        <p className="rounded-2xl border-2 border-ink bg-gold/35 px-4 py-3 font-bold">{result.response}</p>
      )}
      <p className="text-sm font-bold text-ink/70">Reward waiting: {mission.xp} XP and {mission.coins} coins</p>
    </article>
  );
}

function shuffle(items: string[]) {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [next[index], next[swap]] = [next[swap], next[index]];
  }
  if (items.length > 1 && next.every((item, index) => item === items[index])) {
    [next[0], next[1]] = [next[1], next[0]];
  }
  return next;
}
