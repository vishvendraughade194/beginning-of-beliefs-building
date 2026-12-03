import type { VirtueId } from "@/lib/types";
import { virtueStats } from "@/lib/game";

export function VirtueBars({ points }: { points: Record<VirtueId, number> }) {
  const stats = virtueStats(points);
  return (
    <ul className="grid gap-3">
      {stats.map((virtue) => (
        <li key={virtue.id}>
          <div className="mb-1 flex justify-between text-sm font-bold">
            <span>{virtue.label}</span>
            <span>{virtue.pct}%</span>
          </div>
          <div className="xp-track">
            <span style={{ width: `${virtue.pct}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
