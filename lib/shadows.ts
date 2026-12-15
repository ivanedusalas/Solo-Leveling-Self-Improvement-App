// lib/shadows.ts

export type ShadowGrade =
  | "SOLDADO"
  | "ÉLITE"
  | "CABALLERO"
  | "COMANDANTE"
  | "MARISCAL"
  | "GRAN_MARISCAL";

export type ShadowBonusType =
  | "exp"
  | "gold"
  | "hp"
  | "mp"
  | "str"
  | "agi"
  | "vit"
  | "int"
  | "per";

export interface ShadowBonus {
  type: ShadowBonusType;
  valuePerLevel: number;
  label: string;
}

export interface ShadowTemplate {
  enemyId: string;
  shadowName: string;
  title: string;
  grade: ShadowGrade;
  extractionChance: number; // 0 a 1
  bonus: ShadowBonus;
  quote: string;
  upgradeBaseCost: number;
}

export interface ShadowSoldier {
  id: string;
  enemyId: string;
  name: string;
  title: string;
  grade: ShadowGrade;
  level: number;
  quantity: number;
  bonus: ShadowBonus;
  obtainedAt: number;
}

export const SHADOW_GRADE_STYLES: Record<
  ShadowGrade,
  {
    label: string;
    border: string;
    text: string;
    glow: string;
    badgeBg: string;
  }
> = {
  SOLDADO: {
    label: "Soldado de Sombra",
    border: "border-slate-400/50",
    text: "text-slate-200",
    glow: "shadow-[0_0_15px_rgba(148,163,184,0.4)]",
    badgeBg: "bg-slate-500/20",
  },
  ÉLITE: {
    label: "Élite de Sombra",
    border: "border-cyan-400/50",
    text: "text-cyan-300",
    glow: "shadow-[0_0_18px_rgba(34,211,238,0.5)]",
    badgeBg: "bg-cyan-500/20",
  },
  CABALLERO: {
    label: "Caballero de Sombra",
    border: "border-blue-400/50",
    text: "text-blue-300",
    glow: "shadow-[0_0_20px_rgba(96,165,250,0.55)]",
    badgeBg: "bg-blue-500/20",
  },
  COMANDANTE: {
    label: "Comandante de Sombra",
    border: "border-purple-400/60",
    text: "text-purple-300",
    glow: "shadow-[0_0_25px_rgba(168,85,247,0.65)]",
    badgeBg: "bg-purple-500/20",
  },
  MARISCAL: {
    label: "Mariscal de Sombra",
    border: "border-amber-400/60",
    text: "text-amber-300",
    glow: "shadow-[0_0_30px_rgba(251,191,36,0.7)]",
    badgeBg: "bg-amber-500/20",
  },
  GRAN_MARISCAL: {
    label: "Gran Mariscal de Sombra",
    border: "border-red-500/70",
    text: "text-red-300",
    glow: "shadow-[0_0_35px_rgba(239,68,68,0.8)]",
    badgeBg: "bg-red-500/20",
  },
};

export const SHADOW_TEMPLATES: Record<string, ShadowTemplate> = {
  "enemy-goblin": {
    enemyId: "enemy-goblin",
    shadowName: "Sombra de Goblin",
    title: "Explorador de las Sombras",
    grade: "SOLDADO",
    extractionChance: 0.65,
    bonus: { type: "gold", valuePerLevel: 2, label: "+2% Oro por nivel" },
    quote: "Un soldado débil... pero útil en números.",
    upgradeBaseCost: 100,
  },
  "enemy-1": {
    enemyId: "enemy-1",
    shadowName: "Sombra de Lycan",
    title: "Colmillo de Acero",
    grade: "SOLDADO",
    extractionChance: 0.55,
    bonus: { type: "agi", valuePerLevel: 1, label: "+1 AGI por nivel" },
    quote: "Su velocidad ahora te sirve en la oscuridad.",
    upgradeBaseCost: 250,
  },
  "enemy-spider": {
    enemyId: "enemy-spider",
    shadowName: "Sombra de Araña Gigante",
    title: "Tejedora del Pantano",
    grade: "ÉLITE",
    extractionChance: 0.5,
    bonus: { type: "exp", valuePerLevel: 2, label: "+2% EXP por nivel" },
    quote: "Sus telas atraparán a tus enemigos.",
    upgradeBaseCost: 400,
  },
  "enemy-cerberus": {
    enemyId: "enemy-cerberus",
    shadowName: "Sombra de Cerberus",
    title: "Guardián del Infierno",
    grade: "ÉLITE",
    extractionChance: 0.45,
    bonus: { type: "hp", valuePerLevel: 3, label: "+3% HP Máximo por nivel" },
    quote: "El guardián de tres cabezas responde a tu llamada.",
    upgradeBaseCost: 600,
  },
  "enemy-igris": {
    enemyId: "enemy-igris",
    shadowName: "Igris",
    title: "Caballero Comandante de Sangre Roja",
    grade: "COMANDANTE",
    extractionChance: 0.5,
    bonus: { type: "exp", valuePerLevel: 5, label: "+5% EXP y Oro por nivel" },
    quote: "¡Levántate, Igris! El caballero más leal de tu ejército.",
    upgradeBaseCost: 1000,
  },
  "enemy-kargalgan": {
    enemyId: "enemy-kargalgan",
    shadowName: "Kargalgan",
    title: "Chamán Orco Superior",
    grade: "COMANDANTE",
    extractionChance: 0.45,
    bonus: { type: "int", valuePerLevel: 2, label: "+2 INT y MP por nivel" },
    quote: "Su magia oscura ahora te obedece.",
    upgradeBaseCost: 1500,
  },
  "enemy-5": {
    enemyId: "enemy-5",
    shadowName: "Baran",
    title: "Rey Demonio",
    grade: "MARISCAL",
    extractionChance: 0.45,
    bonus: { type: "exp", valuePerLevel: 8, label: "+8% EXP por nivel" },
    quote: "El Rey Demonio se arrodilla ante el Monarca.",
    upgradeBaseCost: 2500,
  },
  "enemy-beru": {
    enemyId: "enemy-beru",
    shadowName: "Beru",
    title: "Rey de las Hormigas",
    grade: "MARISCAL",
    extractionChance: 0.55,
    bonus: { type: "exp", valuePerLevel: 10, label: "+10% EXP y Oro por nivel" },
    quote: "¡Beru ha despertado! El depredador definitivo es tuyo.",
    upgradeBaseCost: 4000,
  },
  "enemy-frost-monarch": {
    enemyId: "enemy-frost-monarch",
    shadowName: "Monarca de la Escarcha",
    title: "Soberano del Hielo",
    grade: "GRAN_MARISCAL",
    extractionChance: 0.4,
    bonus: { type: "exp", valuePerLevel: 15, label: "+15% EXP por nivel" },
    quote: "El hielo eterno ahora se inclina ante ti.",
    upgradeBaseCost: 8000,
  },
  "enemy-antares": {
    enemyId: "enemy-antares",
    shadowName: "Antares",
    title: "Monarca de la Destrucción",
    grade: "GRAN_MARISCAL",
    extractionChance: 0.4,
    bonus: { type: "exp", valuePerLevel: 25, label: "+25% EXP y Oro por nivel" },
    quote: "El dragón de la destrucción ha caído... y ahora te sirve.",
    upgradeBaseCost: 15000,
  },
};

export function getShadowTemplate(enemyId: string): ShadowTemplate | null {
  return SHADOW_TEMPLATES[enemyId] ?? null;
}

export interface ShadowTotals {
  expPercent: number;
  goldPercent: number;
  hpPercent: number;
  mpPercent: number;
  strFlat: number;
  agiFlat: number;
  vitFlat: number;
  intFlat: number;
  perFlat: number;
}

export function calculateShadowTotals(shadows: ShadowSoldier[]): ShadowTotals {
  const totals: ShadowTotals = {
    expPercent: 0,
    goldPercent: 0,
    hpPercent: 0,
    mpPercent: 0,
    strFlat: 0,
    agiFlat: 0,
    vitFlat: 0,
    intFlat: 0,
    perFlat: 0,
  };

  for (const s of shadows) {
    const amount = s.bonus.valuePerLevel * s.level * s.quantity;
    switch (s.bonus.type) {
      case "exp":
        totals.expPercent += amount;
        break;
      case "gold":
        totals.goldPercent += amount;
        break;
      case "hp":
        totals.hpPercent += amount;
        break;
      case "mp":
        totals.mpPercent += amount;
        break;
      case "str":
        totals.strFlat += amount;
        break;
      case "agi":
        totals.agiFlat += amount;
        break;
      case "vit":
        totals.vitFlat += amount;
        break;
      case "int":
        totals.intFlat += amount;
        break;
      case "per":
        totals.perFlat += amount;
        break;
    }
  }

  return totals;
}

export function getUpgradeCost(shadow: ShadowSoldier): number {
  const base =
    SHADOW_TEMPLATES[shadow.enemyId]?.upgradeBaseCost ??
    100;
  return Math.floor(base * shadow.level * 1.5);
    }
