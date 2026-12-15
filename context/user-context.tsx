"use client";

import type React from "react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import {
  type UserStats,
  initialUserStats,
  loadUserStats,
  saveUserStats,
  addExperience,
  allocateStat,
  deallocateStat,
  addItemToInventory,
  removeItemFromInventory,
  useConsumableItem,
} from "@/utils/storage";
import type { InventoryItem } from "@/data/enemies";
import { v4 as uuidv4 } from "uuid";
import { Quest } from "@/interface/quest.interface";
import {
  DAILY_QUEST_TEMPLATES,
  getTodayKey,
  type DailyQuestsState,
} from "@/lib/daily-quests";
import { getRankInfo, type RankInfo } from "@/lib/ranks";
import { AwakeningModal } from "@/components/system/awakening-modal";
import {
  type ShadowSoldier,
  getShadowTemplate,
  calculateShadowTotals,
  getUpgradeCost,
  type ShadowTotals,
} from "@/lib/shadows";

const DAILY_QUESTS_STORAGE_KEY = "solo-leveling-daily-quests";
const SHADOWS_STORAGE_KEY = "solo-leveling-shadows";

interface UserContextType {
  userStats: UserStats;
  setUserStats: React.Dispatch<React.SetStateAction<UserStats>>;
  addExp: (exp: number) => void;
  allocateStatPoint: (stat: keyof UserStats["stats"]) => void;
  deallocateStatPoint: (stat: keyof UserStats["stats"]) => void;
  completeQuest: (questId: string) => void;
  updateQuestProgress: (questId: string, progress: number) => void;
  updateQuest: (
    questId: string,
    updates: Partial<Omit<Quest, "id" | "completed" | "progress">>
  ) => void;
  addCustomQuest: (
    quest: Omit<Quest, "id" | "active" | "completed" | "progress">
  ) => void;
  deleteQuest: (questId: string) => void;
  addItem: (item: InventoryItem) => void;
  removeItem: (itemId: string, quantity?: number) => void;
  useItem: (itemId: string) => void;
  addGold: (amount: number) => void;
  levelUpCount: number;
  showLevelUpModal: boolean;
  setShowLevelUpModal: (show: boolean) => void;
  resetLevelUpCount: () => void;
  inCombat: boolean;
  setInCombat: React.Dispatch<React.SetStateAction<boolean>>;
  // Daily quests
  dailyQuests: DailyQuestsState | null;
  completeDailyQuest: (questId: string) => void;
  syncDailyQuests: () => void;
  // Rank / Awakening
  rank: RankInfo;
  pendingRankUp: RankInfo | null;
  showAwakeningModal: boolean;
  acknowledgeAwakening: () => void;
  // Shadows
  shadows: ShadowSoldier[];
  shadowTotals: ShadowTotals;
  extractShadow: (enemyId: string) => {
    success: boolean;
    shadow?: ShadowSoldier;
    message: string;
  };
  upgradeShadow: (shadowId: string) => { success: boolean; message: string };
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userStats, setUserStats] = useState<UserStats>(initialUserStats);
  const [isInitialized, setIsInitialized] = useState(false);
  const [itemToUse, setItemToUse] = useState<string | null>(null);
  const [levelUpCount, setLevelUpCount] = useState(0);
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);
  const [lastRecoveryTime, setLastRecoveryTime] = useState<number>(Date.now());
  const recoveryIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [inCombat, setInCombat] = useState(false);

  // Daily quests
  const [dailyQuests, setDailyQuests] = useState<DailyQuestsState | null>(null);
  const [isDailyInitialized, setIsDailyInitialized] = useState(false);
  const dailyQuestsRef = useRef<DailyQuestsState | null>(null);

  // Rank / Awakening
  const [pendingRankUp, setPendingRankUp] = useState<RankInfo | null>(null);
  const [showAwakeningModal, setShowAwakeningModal] = useState(false);
  const lastRankRef = useRef<string | null>(null);

  // Shadows
  const [shadows, setShadows] = useState<ShadowSoldier[]>([]);
  const [isShadowsInitialized, setIsShadowsInitialized] = useState(false);
  const shadowsRef = useRef<ShadowSoldier[]>([]);

  const resetLevelUpCount = () => {
    setLevelUpCount(0);
  };

  // Load user stats from localStorage on initial render
  useEffect(() => {
    let loadedStats = loadUserStats();

    const storedLastRecoveryTime = localStorage.getItem("lastRecoveryTime");
    if (storedLastRecoveryTime) {
      setLastRecoveryTime(parseInt(storedLastRecoveryTime, 10));
    }

    if (storedLastRecoveryTime) {
      const lastTime = parseInt(storedLastRecoveryTime, 10);
      const now = Date.now();
      const RECOVERY_INTERVAL = 500 * 60 * 10;
      const RECOVERY_PERCENTAGE = 0.1;

      const timeDifference = now - lastTime;
      const recoveryPeriods = Math.floor(timeDifference / RECOVERY_INTERVAL);

      if (recoveryPeriods > 0) {
        const newStats = { ...loadedStats };

        if (newStats.hp < newStats.maxHp || newStats.mp < newStats.maxMp) {
          const hpRecoveryTotal = Math.min(
            newStats.maxHp - newStats.hp,
            Math.floor(newStats.maxHp * RECOVERY_PERCENTAGE * recoveryPeriods)
          );

          const mpRecoveryTotal = Math.min(
            newStats.maxMp - newStats.mp,
            Math.floor(newStats.maxMp * RECOVERY_PERCENTAGE * recoveryPeriods)
          );

          newStats.hp = Math.min(newStats.maxHp, newStats.hp + hpRecoveryTotal);
          newStats.mp = Math.min(newStats.maxMp, newStats.mp + mpRecoveryTotal);

          const mostRecentRecoveryTime =
            lastTime + recoveryPeriods * RECOVERY_INTERVAL;
          setLastRecoveryTime(mostRecentRecoveryTime);
          localStorage.setItem(
            "lastRecoveryTime",
            mostRecentRecoveryTime.toString()
          );

          loadedStats = newStats;
        }
      }
    }

    setUserStats(loadedStats);
    setIsInitialized(true);
  }, []);

  // Save user stats to localStorage whenever they change
  useEffect(() => {
    if (isInitialized) {
      saveUserStats(userStats);
    }
  }, [userStats, isInitialized]);

  // Natural HP and MP recovery system
  useEffect(() => {
    if (!isInitialized) return;

    if (recoveryIntervalRef.current) {
      clearInterval(recoveryIntervalRef.current);
    }

    const RECOVERY_INTERVAL = 500 * 60 * 10;
    const RECOVERY_PERCENTAGE = 0.1;
    const CHECK_INTERVAL = 60000;

    if (!inCombat) {
      const needsRecovery =
        userStats.hp < userStats.maxHp || userStats.mp < userStats.maxMp;

      if (needsRecovery) {
        recoveryIntervalRef.current = setInterval(() => {
          const now = Date.now();
          const timeSinceLastRecovery = now - lastRecoveryTime;

          if (timeSinceLastRecovery >= RECOVERY_INTERVAL) {
            setUserStats((prevStats) => {
              if (inCombat) return prevStats;

              const hpRecoveryAmount = Math.floor(
                prevStats.maxHp * RECOVERY_PERCENTAGE
              );
              const mpRecoveryAmount = Math.floor(
                prevStats.maxMp * RECOVERY_PERCENTAGE
              );

              const newHp = Math.min(
                prevStats.maxHp,
                prevStats.hp + hpRecoveryAmount
              );
              const newMp = Math.min(
                prevStats.maxMp,
                prevStats.mp + mpRecoveryAmount
              );

              if (newHp === prevStats.hp && newMp === prevStats.mp) {
                return prevStats;
              }

              return { ...prevStats, hp: newHp, mp: newMp };
            });

            const newRecoveryTime = now;
            setLastRecoveryTime(newRecoveryTime);
            localStorage.setItem(
              "lastRecoveryTime",
              newRecoveryTime.toString()
            );
          }
        }, CHECK_INTERVAL);
      }
    }

    return () => {
      if (recoveryIntervalRef.current) {
        clearInterval(recoveryIntervalRef.current);
      }
    };
  }, [
    isInitialized,
    userStats.hp,
    userStats.mp,
    userStats.maxHp,
    userStats.maxMp,
    lastRecoveryTime,
    inCombat,
  ]);

  useEffect(() => {
    return () => {
      localStorage.setItem("lastRecoveryTime", lastRecoveryTime.toString());
    };
  }, [lastRecoveryTime]);

  // ============ DAILY QUESTS ============

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DAILY_QUESTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DailyQuestsState;
        dailyQuestsRef.current = parsed;
        setDailyQuests(parsed);
      } else {
        const fresh: DailyQuestsState = {
          dateKey: getTodayKey(),
          completed: [],
          streak: 0,
          lastFailedDate: null,
        };
        dailyQuestsRef.current = fresh;
        setDailyQuests(fresh);
      }
    } catch {
      const fresh: DailyQuestsState = {
        dateKey: getTodayKey(),
        completed: [],
        streak: 0,
        lastFailedDate: null,
      };
      dailyQuestsRef.current = fresh;
      setDailyQuests(fresh);
    }
    setIsDailyInitialized(true);
  }, []);

  useEffect(() => {
    if (isDailyInitialized && dailyQuests) {
      try {
        localStorage.setItem(
          DAILY_QUESTS_STORAGE_KEY,
          JSON.stringify(dailyQuests)
        );
      } catch (e) {
        console.error("Failed to save daily quests:", e);
      }
    }
  }, [dailyQuests, isDailyInitialized]);

  const syncDailyQuests = useCallback(() => {
    const today = getTodayKey();
    const current = dailyQuestsRef.current;

    if (!current) {
      const fresh: DailyQuestsState = {
        dateKey: today,
        completed: [],
        streak: 0,
        lastFailedDate: null,
      };
      dailyQuestsRef.current = fresh;
      setDailyQuests(fresh);
      return;
    }

    if (current.dateKey === today) return;

    const allCompleted = DAILY_QUEST_TEMPLATES.every((t) =>
      current.completed.includes(t.id)
    );

    const newStreak = allCompleted ? current.streak : 0;
    const failedDate = allCompleted ? current.lastFailedDate : current.dateKey;

    if (!allCompleted) {
      setUserStats((prevStats) => {
        const currentExp =
          typeof prevStats.exp === "number" ? prevStats.exp : 0;
        return {
          ...prevStats,
          exp: Math.max(0, currentExp - Math.ceil(currentExp * 0.2)),
        };
      });
    }

    const next: DailyQuestsState = {
      dateKey: today,
      completed: [],
      streak: newStreak,
      lastFailedDate: failedDate,
    };
    dailyQuestsRef.current = next;
    setDailyQuests(next);
  }, []);

  useEffect(() => {
    if (!isDailyInitialized) return;
    syncDailyQuests();
    const interval = setInterval(syncDailyQuests, 60_000);
    return () => clearInterval(interval);
  }, [isDailyInitialized, syncDailyQuests]);

  const completeDailyQuest = useCallback((questId: string) => {
    const template = DAILY_QUEST_TEMPLATES.find((t) => t.id === questId);
    if (!template) return;

    const current = dailyQuestsRef.current;
    if (!current) return;
    if (current.dateKey !== getTodayKey()) return;
    if (current.completed.includes(questId)) return;

    const newCompleted = [...current.completed, questId];
    const allDone = DAILY_QUEST_TEMPLATES.every((t) =>
      newCompleted.includes(t.id)
    );
    const nextDQ: DailyQuestsState = {
      ...current,
      completed: newCompleted,
      streak: allDone ? current.streak + 1 : current.streak,
    };
    dailyQuestsRef.current = nextDQ;
    setDailyQuests(nextDQ);

    setUserStats((prevStats) => {
      const prevLevel = prevStats.level;
      let newStats = addExperience(prevStats, template.xpReward);

      const levelDifference = newStats.level - prevLevel;
      if (levelDifference > 0) {
        setLevelUpCount(levelDifference);
        setShowLevelUpModal(true);
      }

      const statKey = template.statReward.stat;
      newStats = {
        ...newStats,
        stats: {
          ...newStats.stats,
          [statKey]: newStats.stats[statKey] + template.statReward.amount,
        },
      };

      if (statKey === "vit") {
        newStats.maxHp = Math.floor(
          100 + newStats.level * 10 + newStats.stats.vit * 5
        );
        newStats.hp = newStats.maxHp;
      }
      if (statKey === "int") {
        newStats.maxMp = Math.floor(
          10 + newStats.level * 2 + newStats.stats.int * 2
        );
        newStats.mp = newStats.maxMp;
      }

      return newStats;
    });
  }, []);

  // ============ RANK / AWAKENING ============

  useEffect(() => {
    if (!isInitialized) return;
    const currentRank = getRankInfo(userStats.level);
    if (lastRankRef.current === null) {
      lastRankRef.current = currentRank.rank;
      return;
    }
    if (lastRankRef.current !== currentRank.rank) {
      setPendingRankUp(currentRank);
      setShowAwakeningModal(true);
      lastRankRef.current = currentRank.rank;
    }
  }, [userStats.level, isInitialized]);

  const acknowledgeAwakening = useCallback(() => {
    setShowAwakeningModal(false);
    setPendingRankUp(null);
  }, []);

  // ============ SHADOWS ============

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SHADOWS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ShadowSoldier[];
        shadowsRef.current = parsed;
        setShadows(parsed);
      }
    } catch (e) {
      console.error("Failed to load shadows:", e);
    }
    setIsShadowsInitialized(true);
  }, []);

  useEffect(() => {
    if (isShadowsInitialized) {
      try {
        localStorage.setItem(SHADOWS_STORAGE_KEY, JSON.stringify(shadows));
      } catch (e) {
        console.error("Failed to save shadows:", e);
      }
    }
  }, [shadows, isShadowsInitialized]);

  const extractShadow = useCallback((enemyId: string) => {
    const template = getShadowTemplate(enemyId);
    if (!template) {
      return { success: false, message: "Este enemigo no puede ser extraído." };
    }

    const roll = Math.random();
    if (roll > template.extractionChance) {
      return {
        success: false,
        message:
          "La extracción de sombra ha fallado... El cadáver se desvanece en la oscuridad.",
      };
    }

    const current = shadowsRef.current;
    const existing = current.find((s) => s.enemyId === enemyId);
    let createdOrUpdated: ShadowSoldier;

    if (existing) {
      createdOrUpdated = { ...existing, quantity: existing.quantity + 1 };
      const next = current.map((s) =>
        s.enemyId === enemyId ? createdOrUpdated : s
      );
      shadowsRef.current = next;
      setShadows(next);
    } else {
      createdOrUpdated = {
        id: uuidv4(),
        enemyId,
        name: template.shadowName,
        title: template.title,
        grade: template.grade,
        level: 1,
        quantity: 1,
        bonus: template.bonus,
        obtainedAt: Date.now(),
      };
      const next = [...current, createdOrUpdated];
      shadowsRef.current = next;
      setShadows(next);
    }

    return {
      success: true,
      shadow: createdOrUpdated,
      message: `¡LEVÁNTATE! ${template.shadowName} se ha unido a tu Ejército de Sombras.`,
    };
  }, []);

  const upgradeShadow = useCallback((shadowId: string) => {
    const current = shadowsRef.current;
    const target = current.find((s) => s.id === shadowId);
    if (!target) return { success: false, message: "Sombra no encontrada." };

    const cost = getUpgradeCost(target);

    let canAfford = false;
    setUserStats((prevStats) => {
      if (prevStats.gold < cost) return prevStats;
      canAfford = true;
      return { ...prevStats, gold: prevStats.gold - cost };
    });

    if (!canAfford) {
      return {
        success: false,
        message: `Oro insuficiente. Necesitas ${cost} de oro.`,
      };
    }

    const updated = { ...target, level: target.level + 1 };
    const next = current.map((s) => (s.id === shadowId ? updated : s));
    shadowsRef.current = next;
    setShadows(next);

    return {
      success: true,
      message: `${target.name} ha subido al nivel ${updated.level}.`,
    };
  }, []);

  const shadowTotals = calculateShadowTotals(shadows);

  // ============ EXISTING FUNCTIONS ============

  const addExp = (exp: number) => {
    const prevLevel = userStats.level;

    setUserStats((prevStats) => {
      const updatedStats = addExperience(prevStats, exp);
      const levelDifference = updatedStats.level - prevLevel;

      if (levelDifference > 0) {
        setLevelUpCount(levelDifference);
        setShowLevelUpModal(true);
      }

      return updatedStats;
    });
  };

  const allocateStatPoint = (stat: keyof UserStats["stats"]) => {
    setUserStats((prevStats) => allocateStat(prevStats, stat));
  };

  const deallocateStatPoint = (stat: keyof UserStats["stats"]) => {
    setUserStats((prevStats) => deallocateStat(prevStats, stat));
  };

  const completeQuest = (questId: string) => {
    const prevLevel = userStats.level;

    setUserStats((prevStats) => {
      const quest = prevStats.quests.find((q) => q.id === questId);
      if (!quest) return prevStats;

      let newStats = addExperience(prevStats, quest.expReward);
      const levelDifference = newStats.level - prevLevel;

      if (levelDifference > 0) {
        setLevelUpCount(levelDifference);
        setShowLevelUpModal(true);
      }

      newStats = {
        ...newStats,
        statPoints: newStats.statPoints + quest.statPointsReward,
        completedQuests: [...newStats.completedQuests, questId],
        quests: newStats.quests.map((q) =>
          q.id === questId
            ? {
                ...q,
                progress: 100,
                completed: true,
                active: false,
                completedAt: Date.now(),
              }
            : q
        ),
      };

      if (quest.statRewards) {
        Object.entries(quest.statRewards).forEach(([stat, value]) => {
          if (value && value > 0) {
            newStats.stats[stat as keyof UserStats["stats"]] += value;
          }
        });

        if (quest.statRewards.vit) {
          newStats.maxHp = Math.floor(
            100 + newStats.level * 10 + newStats.stats.vit * 5
          );
          newStats.hp = newStats.maxHp;
        }
        if (quest.statRewards.int) {
          newStats.maxMp = Math.floor(
            10 + newStats.level * 2 + newStats.stats.int * 2
          );
          newStats.mp = newStats.maxMp;
        }
      }

      if (quest.goldReward) {
        newStats.gold += quest.goldReward;
      }

      if (quest.itemRewards && quest.itemRewards.length > 0) {
        quest.itemRewards.forEach((item) => {
          newStats = addItemToInventory(newStats, item);
        });
      }

      return newStats;
    });
  };

  const updateQuestProgress = (questId: string, progress: number) => {
    setUserStats((prevStats) => ({
      ...prevStats,
      quests: prevStats.quests.map((quest) =>
        quest.id === questId ? { ...quest, progress } : quest
      ),
    }));
  };

  const addCustomQuest = (
    quest: Omit<Quest, "id" | "active" | "completed" | "progress">
  ) => {
    const newQuest = {
      ...quest,
      id: uuidv4(),
      active: true,
      completed: false,
      progress: 0,
      isCustom: true,
      createdAt: Date.now(),
    };

    setUserStats((prevStats) => ({
      ...prevStats,
      quests: [...prevStats.quests, newQuest],
    }));
  };

  const deleteQuest = (questId: string) => {
    setUserStats((prevStats) => ({
      ...prevStats,
      quests: prevStats.quests.filter((quest) => quest.id !== questId),
    }));
  };

  const addItem = (item: InventoryItem) => {
    setUserStats((prevStats) => addItemToInventory(prevStats, item));
  };

  const removeItem = (itemId: string, quantity?: number) => {
    setUserStats((prevStats) =>
      removeItemFromInventory(prevStats, itemId, quantity)
    );
  };

  const useItem = (itemId: string) => {
    setItemToUse(itemId);
  };

  const addGold = (amount: number) => {
    setUserStats((prevStats) => ({
      ...prevStats,
      gold: prevStats.gold + amount,
    }));
  };

  const handleUseConsumableItem = u
