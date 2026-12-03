"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { buyItem } from "@/app/actions";
import type { ShopItem } from "@/lib/catalog";

export function ShopStand({ items, owned, coins }: { items: ShopItem[]; owned: string[]; coins: number }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const groups = [
    ["outfit", "Clothes"],
    ["pet", "Pets"],
    ["theme", "Backdrops"],
  ] as const;

  return (
    <div className="grid gap-6">
      <p className="font-display text-2xl">{coins} coins in your pouch</p>
      {message && <p className="rounded-2xl bg-gold/40 px-4 py-3 font-bold">{message}</p>}
      {groups.map(([kind, label]) => (
        <section key={kind} className="grid gap-3">
          <h2 className="font-display text-3xl">{label}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {items.filter((item) => item.kind === kind).map((item) => {
              const mine = owned.includes(item.id);
              return (
                <article key={item.id} className="card flex items-center justify-between gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <span className="h-12 w-12 rounded-2xl border-2 border-ink" style={{ background: item.swatch }} />
                    <div>
                      <h3 className="font-display text-2xl">{item.name}</h3>
                      <p className="text-sm">{item.line}</p>
                    </div>
                  </div>
                  <button
                    className={`btn ${mine ? "btn-cream" : "btn-gold"}`}
                    type="button"
                    disabled={pending}
                    onClick={() => {
                      start(async () => {
                        const result = await buyItem(item.id);
                        setMessage(result.error || result.notice || "");
                        router.refresh();
                      });
                    }}
                  >
                    {mine ? "Wear" : `${item.cost} coins`}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
