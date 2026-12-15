"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import type { ShadowSoldier } from "@/lib/shadows";
import { SHADOW_GRADE_STYLES } from "@/lib/shadows";
import { Button } from "@/components/ui/button";
import { Ghost } from "lucide-react";

interface ShadowExtractionModalProps {
  isOpen: boolean;
  result: {
    success: boolean;
    message: string;
    shadow?: ShadowSoldier;
  } | null;
  onClose: () => void;
}

export function ShadowExtractionModal({
  isOpen,
  result,
  onClose,
}: ShadowExtractionModalProps) {
  const [phase, setPhase] = useState<"summoning" | "result">("summoning");

  useEffect(() => {
    if (!isOpen) return;
    setPhase("summoning");
    const t = setTimeout(() => setPhase("result"), 1500);
    return () => clearTimeout(t);
  }, [isOpen]);

  if (!isOpen || !result) return null;

  const styles = result.shadow
    ? SHADOW_GRADE_STYLES[result.shadow.grade]
    : null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/95 backdrop-blur-md" />

      <div className="system-boot relative z-10 w-full max-w-md">
        {phase === "summoning" && (
          <div className="flex flex-col items-center gap-6 text-center">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-purple-600 blur-3xl animate-pulse" />
              <div className="relative h-28 w-28 rounded-full bg-gradient-to-br from-purple-900 via-black to-purple-700 animate-pulse flex items-center justify-center">
                <Ghost className="h-12 w-12 text-purple-200" />
              </div>
            </div>
            <p className="text-purple-300 text-sm uppercase tracking-[0.4em] animate-pulse">
              Extrayendo sombra...
            </p>
          </div>
        )}

        {phase === "result" && (
          <div className="flex flex-col items-center gap-4 text-center">
            {result.success && result.shadow && styles ? (
              <>
                <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-purple-300 drop-shadow-2xl">
                  ¡LEVÁNTATE!
                </h1>
                <div
                  className={cn(
                    "rounded-full px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] border",
                    styles.border,
                    styles.text,
                    styles.badgeBg
                  )}
                >
                  {styles.label}
                </div>
                <h2 className={cn("text-2xl font-bold", styles.text)}>
                  {result.shadow.name}
                </h2>
                <p className="text-xs text-[#8bacc1]">
                  {result.shadow.title}
                </p>
                <p className="text-sm text-slate-300 italic">
                  “{result.message}”
                </p>
                <div className="text-xs text-purple-300">
                  Bonus: {result.shadow.bonus.label}
                </div>
              </>
            ) : (
              <>
                <h1 className="text-3xl font-black text-red-400">
                  EXTRACCIÓN FALLIDA
                </h1>
                <p className="text-sm text-slate-300">{result.message}</p>
              </>
            )}

            <Button
              onClick={onClose}
              className={cn(
                "mt-4 border bg-slate-900/60 text-sm font-bold uppercase tracking-[0.2em]",
                result.success && styles
                  ? `${styles.border} ${styles.text}`
                  : "border-red-400/50 text-red-300"
              )}
            >
              Aceptar
            </Button>
          </div>
        )}
      </div>
    </div>
  );
                }
