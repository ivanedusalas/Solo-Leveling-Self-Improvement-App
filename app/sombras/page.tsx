"use client";

import Link from "next/link";
import { ChevronLeft, Ghost, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/context/user-context";
import {
  SHADOW_GRADE_STYLES,
  getUpgradeCost,
  getShadowTemplate,
  type ShadowSoldier,
} from "@/lib/shadows";

function formatBonus(type: string, total: number) {
  switch (type) {
    case "exp":
      return `+${total}% EXP`;
    case "gold":
      return `+${total}% Oro`;
    case "hp":
      return `+${total}% HP`;
    case "mp":
      return `+${total}% MP`;
    case "str":
      return `+${total} FUE`;
    case "agi":
      return `+${total} AGI`;
    case "vit":
      return `+${total} VIT`;
    case "int":
      return `+${total} INT`;
    case "per":
      return `+${total} PER`;
    default:
      return `+${total}`;
  }
}

export default function ShadowsPage() {
  const { shadows, shadowTotals, upgradeShadow, userStats } = useUser();
  const { toast } = useToast();

  const totalQuantity = shadows.reduce((acc, s) => acc + s.quantity, 0);

  const bonusSummary = [
    shadowTotals.expPercent > 0 && `+${shadowTotals.expPercent}% EXP`,
    shadowTotals.goldPercent > 0 && `+${shadowTotals.goldPercent}% Oro`,
    shadowTotals.hpPercent > 0 && `+${shadowTotals.hpPercent}% HP`,
    shadowTotals.mpPercent > 0 && `+${shadowTotals.mpPercent}% MP`,
    shadowTotals.strFlat > 0 && `+${shadowTotals.strFlat} FUE`,
    shadowTotals.agiFlat > 0 && `+${shadowTotals.agiFlat} AGI`,
    shadowTotals.vitFlat > 0 && `+${shadowTotals.vitFlat} VIT`,
    shadowTotals.intFlat > 0 && `+${shadowTotals.intFlat} INT`,
    shadowTotals.perFlat > 0 && `+${shadowTotals.perFlat} PER`,
  ].filter(Boolean) as string[];

  const handleUpgrade = (shadow: ShadowSoldier) => {
    const res = upgradeShadow(shadow.id);
    toast({
      title: res.success ? "Sombra fortalecida" : "No se pudo mejorar",
      description: res.message,
      variant: res.success ? "default" : "destructive",
    });
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] text-[#e0f2ff] pb-16 md:pb-0">
      <div className="container mx-auto px-4 py-6">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <Link href="/combate" className="mr-4">
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-[#1e2a3a]"
              >
                <ChevronLeft className="h-5 w-5" />
                <span className="sr-only">Volver</span>
              </Button>
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-[#a78bfa] flex items-center gap-2">
              <Ghost className="h-6 w-6" /> EJÉRCITO DE SOMBRAS
            </h1>
          </div>
          <div className="bg-[#1e2a3a] px-3 py-1 rounded-lg flex items-center">
            <span className="text-[#8bacc1] mr-2">Oro:</span>
            <span className="text-yellow-400 font-bold">
              {userStats.gold}
            </span>
          </div>
        </header>

        <Card className="bg-[#0a0e14]/80 border-[#1e2a3a] relative mb-6">
          <div className="absolute inset-0 border border-purple-500/20 rounded-lg" />
          <CardHeader className="relative z-10 pb-2">
            <CardTitle className="text-[#a78bfa] text-base">
              Resumen del Ejército
            </CardTitle>
            <CardDescription>
              {shadows.length} tipos de sombra · {totalQuantity} unidades
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {bonusSummary.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {bonusSummary.map((b, i) => (
                  <Badge
                    key={i}
                    className="bg-purple-500/20 text-purple-200 border border-purple-400/40"
                  >
                    {b}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#8bacc1]">
                Aún no tienes bonificaciones activas. Derrota enemigos y extrae
                sus sombras.
              </p>
            )}
          </CardContent>
        </Card>

        {shadows.length === 0 ? (
          <Card className="bg-[#0a0e14]/80 border-[#1e2a3a] relative">
            <CardContent className="p-8 text-center relative z-10">
              <Ghost className="h-12 w-12 text-purple-400 mx-auto mb-4 opacity-60" />
              <h3 className="text-lg font-bold text-[#a78bfa] mb-2">
                Sin sombras extraídas
              </h3>
              <p className="text-sm text-[#8bacc1] mb-4">
                Derrota enemigos en combate y usa{" "}
                <span className="text-purple-300 font-bold">¡LEVÁNTATE!</span>{" "}
                para reclamar sus sombras.
              </p>
              <Link href="/combate">
                <Button className="bg-transparent border border-purple-400 text-purple-300 hover:bg-purple-500/10">
                  Ir a Combat Arena
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shadows.map((shadow) => {
              const styles = SHADOW_GRADE_STYLES[shadow.grade];
              const totalBonus =
                shadow.bonus.valuePerLevel * shadow.level * shadow.quantity;
              const cost = getUpgradeCost(shadow);
              const canUpgrade = userStats.gold >= cost;
              const template = getShadowTemplate(shadow.enemyId);

              return (
                <Card
                  key={shadow.id}
                  className={`bg-[#0a0e14]/80 border ${styles.border} ${styles.glow} relative`}
                >
                  <div className="absolute inset-0 rounded-lg pointer-events-none" />
                  <CardHeader className="pb-2 relative z-10">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <CardTitle className={`text-base ${styles.text}`}>
                          {shadow.name}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {shadow.title}
                        </CardDescription>
                      </div>
                      <Badge
                        className={`${styles.badgeBg} ${styles.text} border ${styles.border} whitespace-nowrap`}
                      >
                        {styles.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-[#8bacc1]">Nivel</span>
                      <span className="font-bold">{shadow.level}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-[#8bacc1]">Cantidad</span>
                      <span className="font-bold">x{shadow.quantity}</span>
                    </div>

                    {template?.quote && (
                      <p className="text-xs italic text-[#8bacc1] mb-2">
                        “{template.quote}”
                      </p>
                    )}

                    <Separator className="my-2 bg-[#1e2a3a]" />

                    <div className="text-xs text-[#8bacc1] mb-1">
                      Bonus por nivel: {shadow.bonus.label}
                    </div>
                    <div className="text-sm text-purple-300 mb-3">
                      Bonus total:{" "}
                      <span className="font-bold">
                        {formatBonus(shadow.bonus.type, totalBonus)}
                      </span>
                    </div>

                    <Button
                      className="w-full bg-transparent border border-purple-400/50 text-purple-300 hover:bg-purple-500/10"
                      disabled={!canUpgrade}
                      onClick={() => handleUpgrade(shadow)}
                    >
                      <ArrowUp className="h-4 w-4 mr-2" />
                      Mejorar a Nv. {shadow.level + 1} · {cost} Oro
                    </Button>
                    {!canUpgrade && (
                      <p className="text-[10px] text-red-300/80 mt-1 text-center">
                        Oro insuficiente
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
                }
