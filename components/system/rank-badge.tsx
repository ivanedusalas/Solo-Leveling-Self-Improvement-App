"use client";

import { cn } from "@/lib/utils";
import { useUser } from "@/context/user-context";
import { getNextRank } from "@/lib/ranks";

export function RankBadge() {
  const { rank, userStats } = useUser();
  const next = getNextRank(userStats.level);

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full border-2 px-4 py-1.5",
          "bg-slate-900/60 backdrop-blur-sm",
          rank.border,
          rank.glow
        )}
      >
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full animate-pulse bg-current",
            rank.text
          )}
        />
        <span
          className={cn(
            "text-xs font-bold uppercase tracking-[0.2em]",
            rank.text
          )}
        >
          {rank.name}
        </span>
      </div>
      {next && (
        <span className="text-[10px] text-slate-500 uppercase tracking-wider">
          Siguiente: {next.name} (Nv. {next.minLevel})
        </span>
      )}
    </div>
  );
}
