"use client";

import type React from "react";
import Link from "next/link";
import { Shield, Zap, Eye, Brain, Heart, Menu, X, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useUser } from "@/context/user-context";
import { MobileNav } from "@/components/mobile-nav";
import { NameInputModal } from "@/components/name-input-modal";
import { RankBadge } from "@/components/system/rank-badge";

type RarityEs = "Común" | "Poco común" | "Raro" | "Épico" | "Legendario";

export default function Dashboard() {
  const { userStats, addExp, completeQuest } = useUser();

  const expPercentage =
    userStats.expToNextLevel > 0
      ? (userStats.exp / userStats.expToNextLevel) * 100
      : 0;

  return (
    <div className="min-h-screen bg-[#0a0e14] text-[#e0f2ff] pb-16 md:pb-0">
      <NameInputModal />

      <div className="container mx-auto px-4 py-6">
        {/* Encabezado */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Award className="h-8 w-8 text-[#4cc9ff]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#4cc9ff]">
              SOLO LEVEL UP
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-6">
              <Link
                href="/misiones"
                className="text-sm font-medium hover:text-[#4cc9ff] transition-colors"
              >
                Misiones
              </Link>
              <Link
                href="/inventario"
                className="text-sm font-medium hover:text-[#4cc9ff] transition-colors"
              >
                Inventario
              </Link>
              <Link
                href="/equipamiento"
                className="text-sm font-medium hover:text-[#4cc9ff] transition-colors"
              >
                Equipamiento
              </Link>
              <Link
                href="/combate"
                className="text-sm font-medium hover:text-[#4cc9ff] transition-colors"
              >
                Combate
              </Link>
              <Link
                href="/habilidades"
                className="text-sm font-medium hover:text-[#4cc9ff] transition-colors"
              >
                Habilidades
              </Link>
              <Link
                href="/perfil"
                className="text-sm font-medium hover:text-[#4cc9ff] transition-colors"
              >
                Perfil
              </Link>
            </div>

            <div className="hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Alternar menú</span>
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="bg-[#0a0e14] border-[#1e2a3a]"
                >
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-xl font-bold text-[#4cc9ff]">Menú</h2>
                    <SheetTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <X className="h-5 w-5" />
                        <span className="sr-only">Cerrar menú</span>
                      </Button>
                    </SheetTrigger>
                  </div>
                  <nav className="flex flex-col gap-4">
                    <Link
                      href="/misiones"
                      className="text-base font-medium hover:text-[#4cc9ff] transition-colors"
                    >
                      Misiones
                    </Link>
                    <Link
                      href="/inventario"
                      className="text-base font-medium hover:text-[#4cc9ff] transition-colors"
                    >
                      Inventario
                    </Link>
                    <Link
                      href="/equipamiento"
                      className="text-base font-medium hover:text-[#4cc9ff] transition-colors"
                    >
                      Equipamiento
                    </Link>
                    <Link
                      href="/combate"
                      className="text-base font-medium hover:text-[#4cc9ff] transition-colors"
                    >
                      Combate
                    </Link>
                    <Link
                      href="/habilidades"
                      className="text-base font-medium hover:text-[#4cc9ff] transition-colors"
                    >
                      Habilidades
                    </Link>
                    <Link
                      href="/perfil"
                      className="text-base font-medium hover:text-[#4cc9ff] transition-colors"
                    >
                      Perfil
                    </Link>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </header>

        {/* Panel Principal de Estado */}
        <div className="mb-8 relative">
          <div className="absolute inset-0 border border-[#4cc9ff]/30 rounded-lg shadow-[0_0_15px_rgba(76,201,255,0.15)]"></div>
          <div className="absolute inset-0 border-t-2 border-l-2 border-r-2 border-b-2 border-[#4cc9ff]/20 rounded-lg"></div>
          <div className="absolute top-0 left-0 w-[20px] h-[20px] border-t-2 border-l-2 border-[#4cc9ff]"></div>
          <div className="absolute top-0 right-0 w-[20px] h-[20px] border-t-2 border-r-2 border-[#4cc9ff]"></div>
          <div className="absolute bottom-0 left-0 w-[20px] h-[20px] border-b-2 border-l-2 border-[#4cc9ff]"></div>
          <div className="absolute bottom-0 right-0 w-[20px] h-[20px] border-b-2 border-r-2 border-[#4cc9ff]"></div>

          <div className="p-6 relative z-10">
            <div className="text-center mb-6">
              <h2 className="text-xl uppercase tracking-wider text-[#4cc9ff] border-b border-[#4cc9ff]/30 pb-2 inline-block">
                ESTADO
              </h2>
            </div>

            <div className="flex flex-col md:flex-row gap-8 items-center justify-center">
              {/* Nivel, Nombre, Clase y Título */}
              <div className="text-center">
                <div className="text-7xl font-bold text-[#4cc9ff] mb-1">
                  {userStats.level}
                </div>
                <div className="text-sm uppercase tracking-wider text-[#8bacc1]">
                  NIVEL
                </div>
                <div className="mt-3 flex justify-center">
                  <RankBadge />
                </div>

                <div className="mt-4">
                  <div className="text-xs text-[#8bacc1]">NOMBRE:</div>
                  <div className="text-sm font-medium">
                    {userStats.name || "Sin nombre"}
                  </div>
                </div>

                <div className="mt-2">
                  <div className="text-xs text-[#8bacc1]">CLASE:</div>
                  <div className="text-sm">{userStats.job || "Ninguno"}</div>
                </div>

                <div className="mt-2">
                  <div className="text-xs text-[#8bacc1]">TÍTULO:</div>
                  <div className="text-sm">{userStats.title || "Ninguno"}</div>
                </div>
              </div>

              {/* Barras de HP, MP, EXP y Fatiga */}
              <div className="w-full max-w-md">
                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center">
                      <span className="text-[#4cc9ff] mr-1">HP</span>
                    </span>
                    <span>
                      {userStats.hp}/{userStats.maxHp}
                    </span>
                  </div>
                  <Progress
                    value={
                      userStats.maxHp > 0
                        ? (userStats.hp / userStats.maxHp) * 100
                        : 0
                    }
                    className="h-2 bg-[#1e2a3a]"
                  >
                    <div className="h-full bg-gradient-to-r from-[#4cc9ff] to-[#4cc9ff]/70 rounded-full" />
                  </Progress>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center">
                      <span className="text-[#4cc9ff] mr-1">MP</span>
                    </span>
                    <span>
                      {userStats.mp}/{userStats.maxMp}
                    </span>
                  </div>
                  <Progress
                    value={
                      userStats.maxMp > 0
                        ? (userStats.mp / userStats.maxMp) * 100
                        : 0
                    }
                    className="h-2 bg-[#1e2a3a]"
                  >
                    <div className="h-full bg-gradient-to-r from-[#4cc9ff] to-[#4cc9ff]/70 rounded-full" />
                  </Progress>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center">
                      <span className="text-[#4cc9ff] mr-1">EXP</span>
                    </span>
                    <span>
                      {userStats.exp}/{userStats.expToNextLevel}
                    </span>
                  </div>
                  <Progress value={expPercentage} className="h-2 bg-[#1e2a3a]">
                    <div className="h-full bg-gradient-to-r from-[#4cc9ff] to-[#4cc9ff]/70 rounded-full" />
                  </Progress>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center">
                      <span className="text-[#4cc9ff] mr-1">FATIGA</span>
                    </span>
                    <span>{userStats.fatigue}</span>
                  </div>
                  <Progress
                    value={userStats.fatigue}
                    className="h-2 bg-[#1e2a3a]"
                  >
                    <div className="h-full bg-gradient-to-r from-[#ff4c4c] to-[#ff4c4c]/70 rounded-full" />
                  </Progress>
                </div>
              </div>
            </div>

            {/* Cuadrícula de Estadísticas */}
            <div className="mt-8 relative">
              <div className="absolute inset-0 border border-[#4cc9ff]/20 rounded-lg"></div>
              <div className="p-6 relative z-10">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-12">
                  <StatDisplay
                    icon={<Shield className="h-5 w-5 text-[#4cc9ff]" />}
                    name="FUE"
                    value={userStats.stats.str}
                  />
                  <StatDisplay
                    icon={<Heart className="h-5 w-5 text-[#4cc9ff]" />}
                    name="VIT"
                    value={userStats.stats.vit}
                  />
                  <StatDisplay
                    icon={<Zap className="h-5 w-5 text-[#4cc9ff]" />}
                    name="AGI"
                    value={userStats.stats.agi}
                  />
                  <StatDisplay
                    icon={<Brain className="h-5 w-5 text-[#4cc9ff]" />}
                    name="INT"
                    value={userStats.stats.int}
                  />
                  <StatDisplay
                    icon={<Eye className="h-5 w-5 text-[#4cc9ff]" />}
                    name="PER"
                    value={userStats.stats.per}
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center">
                    <div>
                      <div className="text-xs text-[#8bacc1] mb-1">
                        Puntos disponibles
                      </div>
                      <div className="text-3xl font-bold text-[#4cc9ff]">
                        {userStats.statPoints}
                      </div>
                    </div>
                    <Link href="/stats" className="mt-2 sm:mt-0 sm:ml-4">
                      <Button className="w-full sm:w-auto bg-transparent border border-[#4cc9ff] hover:bg-[#4cc9ff]/10 text-[#4cc9ff]">
                        Asignar
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sección de Equipamiento */}
        <div className="mb-8 relative">
          <div className="absolute inset-0 border border-[#4cc9ff]/30 rounded-lg shadow-[0_0_15px_rgba(76,201,255,0.15)]"></div>
          <div className="absolute inset-0 border-t-2 border-l-2 border-r-2 border-b-2 border-[#4cc9ff]/20 rounded-lg"></div>
          <div className="absolute top-0 left-0 w-[20px] h-[20px] border-t-2 border-l-2 border-[#4cc9ff]"></div>
          <div className="absolute top-0 right-0 w-[20px] h-[20px] border-t-2 border-r-2 border-[#4cc9ff]"></div>
          <div className="absolute bottom-0 left-0 w-[20px] h-[20px] border-b-2 border-l-2 border-[#4cc9ff]"></div>
          <div className="absolute bottom-0 right-0 w-[20px] h-[20px] border-b-2 border-r-2 border-[#4cc9ff]"></div>

          <div className="p-6 relative z-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl uppercase tracking-wider text-[#4cc9ff]">
                EQUIPAMIENTO
              </h2>
              <Link href="/equipamiento">
                <Button className="bg-transparent border border-[#4cc9ff] hover:bg-[#4cc9ff]/10 text-[#4cc9ff]">
                  Ver Todo
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <EquipmentCard
                name="Yelmo del Monarca de las Sombras"
                rarity="Legendario"
                stats={["+15% Inteligencia", "+10% Percepción"]}
                setBonus="Conjunto del Monarca de las Sombras (2/5)"
                slot="Cabeza"
              />
              <EquipmentCard
                name="Guanteletes de Fuerza"
                rarity="Épico"
                stats={["+12 Fuerza", "+8% Probabilidad Crítica"]}
                setBonus="Conjunto del Guerrero (1/5)"
                slot="Manos"
              />
              <EquipmentCard
                name="Botas de Agilidad"
                rarity="Raro"
                stats={["+10 Agilidad", "+5% Velocidad de Movimiento"]}
                setBonus="Ninguno"
                slot="Pies"
              />
            </div>
          </div>
        </div>

        {/* Sección de Misiones Activas */}
        <div className="relative">
          <div className="absolute inset-0 border border-[#4cc9ff]/30 rounded-lg shadow-[0_0_15px_rgba(76,201,255,0.15)]"></div>
          <div className="absolute inset-0 border-t-2 border-l-2 border-r-2 border-b-2 border-[#4cc9ff]/20 rounded-lg"></div>
          <div className="absolute top-0 left-0 w-[20px] h-[20px] border-t-2 border-l-2 border-[#4cc9ff]"></div>
          <div className="absolute top-0 right-0 w-[20px] h-[20px] border-t-2 border-r-2 border-[#4cc9ff]"></div>
          <div className="absolute bottom-0 left-0 w-[20px] h-[20px] border-b-2 border-l-2 border-[#4cc9ff]"></div>
          <div className="absolute bottom-0 right-0 w-[20px] h-[20px] border-b-2 border-r-2 border-[#4cc9ff]"></div>

          <div className="p-6 relative z-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl uppercase tracking-wider text-[#4cc9ff]">
                MISIONES ACTIVAS
              </h2>
              <Link href="/misiones">
                <Button className="bg-transparent border border-[#4cc9ff] hover:bg-[#4cc9ff]/10 text-[#4cc9ff]">
                  Ver Todas
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userStats.quests
                .filter((q) => !q.completed)
                .slice(0, 4)
                .map((quest) => (
                  <QuestCard
                    key={quest.id}
                    title={quest.title}
                    description={quest.description}
                    reward={quest.reward}
                    progress={quest.progress}
                    difficulty={quest.difficulty}
                    onComplete={() => completeQuest(quest.id)}
                  />
                ))}
              {userStats.quests.filter((q) => !q.completed).length === 0 && (
                <div className="col-span-2 text-center py-8 text-[#8bacc1]">
                  No hay misiones activas. ¡Creá algunas misiones para empezar a
                  subir de nivel!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <MobileNav />
    </div>
  );
}

function StatDisplay({
  icon,
  name,
  value,
}: {
  icon: React.ReactNode;
  name: string;
  value: number;
}) {
  return (
    <div className="flex items-center">
      <div className="mr-3">{icon}</div>
      <div>
        <div className="text-xs text-[#8bacc1] mb-1">{name}</div>
        <div className="text-3xl font-bold text-[#4cc9ff]">{value}</div>
      </div>
    </div>
  );
}

function EquipmentCard({
  name,
  rarity,
  stats,
  setBonus,
  slot,
}: {
  name: string;
  rarity: RarityEs;
  stats: string[];
  setBonus: string;
  slot: string;
}) {
  const rarityColors: Record<RarityEs, string> = {
    Común: "text-gray-400",
    "Poco común": "text-green-400",
    Raro: "text-[#4cc9ff]",
    Épico: "text-purple-400",
    Legendario: "text-yellow-400",
  };

  const rarityGradients: Record<RarityEs, string> = {
    Común: "from-gray-500 to-gray-600",
    "Poco común": "from-green-500 to-green-600",
    Raro: "from-[#4cc9ff] to-[#4cc9ff]/60",
    Épico: "from-purple-500 to-purple-600",
    Legendario: "from-yellow-500 to-yellow-600",
  };

  return (
    <Card className="bg-[#0a0e14]/80 border-[#1e2a3a] overflow-hidden relative">
      <div className="absolute inset-0 border border-[#4cc9ff]/10"></div>
      <div
        className={`h-1 w-full bg-gradient-to-r ${rarityGradients[rarity]}`}
      ></div>
      <CardHeader className="pb-2 relative z-10">
        <div className="flex justify-between items-start">
          <CardTitle className={`text-base ${rarityColors[rarity]}`}>
            {name}
          </CardTitle>
          <span className="text-xs text-[#8bacc1]">{slot}</span>
        </div>
        <CardDescription className={rarityColors[rarity]}>
          {rarity}
        </CardDescription>
      </CardHeader>
      <CardContent className="relative z-10">
        <div className="space-y-1">
          {stats.map((stat, index) => (
            <div key={index} className="text-xs">
              {stat}
            </div>
          ))}
          <Separator className="my-2 bg-[#1e2a3a]" />
          <div className="text-xs text-[#8bacc1]">{setBonus}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function QuestCard({
  title,
  description,
  reward,
  progress,
  difficulty,
  onComplete,
}: {
  title: string;
  description: string;
  reward: string;
  progress: number;
  difficulty: "S" | "A" | "B" | "C" | "D" | "E";
  onComplete: () => void;
}) {
  const difficultyColors = {
    S: "bg-red-500",
    A: "bg-orange-500",
    B: "bg-yellow-500",
    C: "bg-green-500",
    D: "bg-blue-500",
    E: "bg-purple-500",
  };

  return (
    <Card className="bg-[#0a0e14]/80 border-[#1e2a3a] relative">
      <div className="absolute inset-0 border border-[#4cc9ff]/10"></div>
      <CardHeader className="pb-2 relative z-10">
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-base">{title}</CardTitle>
          <span
            className={`${difficultyColors[difficulty]} text-white text-xs font-bold px-2 py-0.5 rounded`}
          >
            Rango {difficulty}
          </span>
        </div>
        <CardDescription className="text-[#8bacc1]">{description}</CardDescription>
      </CardHeader>
      <CardContent className="relative z-10 space-y-2">
        <div className="text-xs text-[#8bacc1]">Recompensa: {reward}</div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Progreso</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-1.5 bg-[#1e2a3a]" />
        </div>
      </CardContent>
      <CardFooter className="relative z-10 pt-0">
        <Button
          size="sm"
          onClick={onComplete}
          className="bg-transparent border border-[#4cc9ff] hover:bg-[#4cc9ff]/10 text-[#4cc9ff]"
        >
          Completar
        </Button>
      </CardFooter>
    </Card>
  );
}
