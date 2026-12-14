// lib/daily-quests.ts

export interface DailyQuestTemplate {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  statReward: {
    stat: "str" | "agi" | "vit" | "int";
    amount: number;
  };
}

/** Estado que persiste en localStorage para las misiones diarias */
export interface DailyQuestsState {
  dateKey: string;
  completed: string[];
  streak: number;
  lastFailedDate: string | null;
}

export const DAILY_QUEST_TEMPLATES: DailyQuestTemplate[] = [
  {
    id: "daily-pushups",
    title: "100 Flexiones",
    description: "Completa 100 flexiones antes de medianoche.",
    xpReward: 50,
    statReward: { stat: "str", amount: 1 },
  },
  {
    id: "daily-squats",
    title: "100 Sentadillas",
    description: "Completa 100 sentadillas antes de medianoche.",
    xpReward: 50,
    statReward: { stat: "agi", amount: 1 },
  },
  {
    id: "daily-run",
    title: "10 km de Carrera",
    description: "Corre 10 km antes de medianoche.",
    xpReward: 80,
    statReward: { stat: "vit", amount: 1 },
  },
  {
    id: "daily-study",
    title: "Sesión de Estudio",
    description: "Estudia al menos 30 minutos.",
    xpReward: 50,
    statReward: { stat: "int", amount: 1 },
  },
];

/** Devuelve la fecha de hoy como "YYYY-MM-DD" */
export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Devuelve la fecha de ayer en el mismo formato */
export function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
