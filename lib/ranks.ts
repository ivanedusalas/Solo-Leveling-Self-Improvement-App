// lib/ranks.ts

export type HunterRank =
  | "E"
  | "D"
  | "C"
  | "B"
  | "A"
  | "S"
  | "NATIONAL"
  | "MONARCH";

export interface RankInfo {
  rank: HunterRank;
  name: string;
  title: string;
  minLevel: number;
  border: string;
  text: string;
  glow: string;
  description: string;
}

export const RANKS: RankInfo[] = [
  {
    rank: "E",
    name: "Rango E",
    title: "Cazador Novato",
    minLevel: 1,
    border: "border-slate-400/40",
    text: "text-slate-300",
    glow: "shadow-[0_0_20px_rgba(148,163,184,0.4)]",
    description: "El rango más bajo. Todo cazador comienza aquí.",
  },
  {
    rank: "D",
    name: "Rango D",
    title: "Cazador Iniciado",
    minLevel: 8,
    border: "border-emerald-400/40",
    text: "text-emerald-300",
    glow: "shadow-[0_0_25px_rgba(52,211,153,0.4)]",
    description: "Has empezado a destacar. Tu potencial es visible.",
  },
  {
    rank: "C",
    name: "Rango C",
    title: "Cazador Experimentado",
    minLevel: 16,
    border: "border-cyan-400/40",
    text: "text-cyan-300",
    glow: "shadow-[0_0_25px_rgba(34,211,238,0.4)]",
    description: "Pocos alcanzan este nivel. Los gremios te observan.",
  },
  {
    rank: "B",
    name: "Rango B",
    title: "Cazador de Élite",
    minLevel: 25,
    border: "border-blue-400/40",
    text: "text-blue-300",
    glow: "shadow-[0_0_30px_rgba(96,165,250,0.5)]",
    description:
      "Eres una fuerza a tener en cuenta. Las Gates de alto rango te esperan.",
  },
  {
    rank: "A",
    name: "Rango A",
    title: "Cazador de Alto Nivel",
    minLevel: 35,
    border: "border-purple-400/40",
    text: "text-purple-300",
    glow: "shadow-[0_0_35px_rgba(168,85,247,0.5)]",
    description:
      "Solo un puñado de cazadores alcanzan este rango. Eres temido y respetado.",
  },
  {
    rank: "S",
    name: "Rango S",
    title: "Cazador Soberano",
    minLevel: 45,
    border: "border-amber-400/50",
    text: "text-amber-300",
    glow: "shadow-[0_0_40px_rgba(251,191,36,0.6)]",
    description:
      "Los cazadores de Rango S son leyendas vivas. El mundo entero te conoce.",
  },
  {
    rank: "NATIONAL",
    name: "Nacional",
    title: "Poder Nacional",
    minLevel: 55,
    border: "border-red-500/50",
    text: "text-red-300",
    glow: "shadow-[0_0_45px_rgba(239,68,68,0.7)]",
    description:
      "Tu poder rivaliza con el de una nación entera. Nada puede detenerte.",
  },
  {
    rank: "MONARCH",
    name: "Monarca",
    title: "Monarca de las Sombras",
    minLevel: 70,
    border: "border-violet-500/60",
    text: "text-violet-300",
    glow: "shadow-[0_0_60px_rgba(139,92,246,0.8)]",
    description:
      "Has trascendido los límites del Sistema. Eres el Monarca.",
  },
];

export function getRankInfo(level: number): RankInfo {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (level >= r.minLevel) {
      current = r;
    } else {
      break;
    }
  }
  return current;
}

export function getNextRank(level: number): RankInfo | null {
  for (const r of RANKS) {
    if (level < r.minLevel) {
      return r;
    }
  }
  return null;
}
