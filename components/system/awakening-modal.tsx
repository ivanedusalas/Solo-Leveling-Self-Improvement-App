"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import type { RankInfo } from "@/lib/ranks";

interface AwakeningModalProps {
  isOpen: boolean;
  rank: RankInfo | null;
  onClose: () => void;
}

export function AwakeningModal({ isOpen, rank, onClose }: AwakeningModalProps) {
  const [phase, setPhase] = useState<"intro" | "awakening" | "reveal">("intro");

  useEffect(() => {
    if (!isOpen) return;
    setPhase("intro");
    const t1 = setTimeout(() => setPhase("awakening"), 600);
    const t2 = setTimeout(() => setPhase("reveal"), 2200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isOpen]);

  if (!isOpen || !rank) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/95 backdrop-blur-md" />

      {/* Ambient glow */}
      <div className={cn("absolute inset-0 opacity-20", rank.glow)} />

      {/* Content */}
      <div className="system-boot relative z-10 flex flex-col items-center justify-center text-center">
        {phase === "intro" && (
          <div className="flex flex-col items-center gap-4">
            <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            <p className="text-cyan-300 text-sm uppercase tracking-[0.4em] animate-pulse">
              Sistema detectando cambio...
            </p>
          </div>
        )}

        {phase === "awakening" && (
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-cyan-400 blur-3xl animate-pulse" />
              <div className="relative h-40 w-40 rounded-full bg-gradient-to-br from-white via-cyan-200 to-cyan-500 animate-pulse" />
            </div>
            <p className="text-white text-2xl uppercase tracking-[0.4em] font-black">
              ¡DESPERTANDO!
            </p>
          </div>
        )}

        {phase === "reveal" && (
          <div className="flex flex-col items-center gap-6 max-w-lg">
            <div
              className={cn(
                "rounded-full px-6 py-2 text-xs uppercase tracking-[0.3em] font-bold border-2",
                rank.border,
                rank.text,
                rank.glow
              )}
            >
              {rank.name}
            </div>

            <h1
              className={cn(
                "text-5xl md:text-7xl font-black tracking-tighter drop-shadow-2xl",
                rank.text
              )}
              style={{ textShadow: "0 0 40px currentColor" }}
            >
              {rank.title}
            </h1>

            <p className="text-sm md:text-base text-slate-300 opacity-80">
              {rank.description}
            </p>

            <div className="h-px w-48 bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

            <button
              onClick={onClose}
              className={cn(
                "mt-4 rounded-md border-2 px-10 py-3 text-sm font-bold uppercase tracking-[0.2em]",
                "transition-all hover:scale-105 active:scale-95",
                "bg-slate-900/60 backdrop-blur-sm",
                rank.border,
                rank.text
              )}
            >
              Aceptar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
