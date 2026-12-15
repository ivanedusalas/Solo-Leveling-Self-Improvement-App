"use client";

import type React from "react";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  Sword,
  Shield,
  Zap,
  Heart,
  Brain,
  Eye,
  Ghost,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/context/user-context";
import { enemies, type Enemy } from "@/data/enemies";
import { CombatActions } from "@/components/combat-actions";
import { EnemySelection } from "@/components/enemy-selection";
import { CombatVisualization } from "@/components/combat-visualization";
import { ShadowExtractionModal } from "@/components/system/shadow-extraction-modal";
import { getShadowTemplate, type ShadowSoldier } from "@/lib/shadows";

export default function CombatPage() {
  const {
    userStats,
    setUserStats,
    addExp,
    addItem,
    addGold,
    removeItem,
    inCombat: contextInCombat,
    setInCombat: setContextInCombat,
    extractShadow,
    shadowTotals,
    shadows,
  } = useUser();
  const { toast } = useToast();

  // Combat states
  const [selectedEnemy, setSelectedEnemy] = useState<Enemy | null>(null);
  const [inCombat, setInCombat] = useState(false);
  const [playerTurn, setPlayerTurn] = useState(true);
  const [playerHp, setPlayerHp] = useState(userStats.hp);
  const [playerMp, setPlayerMp] = useState(userStats.mp);
  const [enemyHp, setEnemyHp] = useState(0);
  const [enemyMaxHp, setEnemyMaxHp] = useState(0);
  const [showRewards, setShowRewards] = useState(false);
  const [rewards, setRewards] = useState<{
    exp: number;
    gold: number;
    items: any[];
  }>({ exp: 0, gold: 0, items: [] });
  const [isDefending, setIsDefending] = useState(false);
  const [skillCooldowns, setSkillCooldowns] = useState<Record<string, number>>(
    {}
  );
  const [combatLog, setCombatLog] = useState<string[]>([]);

  // Animation states
  const [isAttacking, setIsAttacking] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentDamage, setCurrentDamage] = useState(0);
  const [isCriticalHit, setIsCriticalHit] = useState(false);
  const [currentSkill, setCurrentSkill] = useState<string | undefined>(
    undefined
  );

  // Shadow extraction states
  const [showExtractionModal, setShowExtractionModal] = useState(false);
  const [extractionResult, setExtractionResult] = useState<{
    success: boolean;
    message: string;
    shadow?: ShadowSoldier;
  } | null>(null);
  const [extractionAttempted, setExtractionAttempted] = useState(false);

  // Effective stats with shadow bonuses
  const effectiveStats = {
    str: userStats.stats.str + (shadowTotals.strFlat || 0),
    vit: userStats.stats.vit + (shadowTotals.vitFlat || 0),
    agi: userStats.stats.agi + (shadowTotals.agiFlat || 0),
    int: userStats.stats.int + (shadowTotals.intFlat || 0),
    per: userStats.stats.per + (shadowTotals.perFlat || 0),
  };

  const expMultiplier = 1 + (shadowTotals.expPercent || 0) / 100;
  const goldMultiplier = 1 + (shadowTotals.goldPercent || 0) / 100;
  const boostedExp = Math.floor(rewards.exp * expMultiplier);
  const boostedGold = Math.floor(rewards.gold * goldMultiplier);

  // Reset combat state when component unmounts
  useEffect(() => {
    return () => {
      if (inCombat) {
        setUserStats((prev) => ({
          ...prev,
          hp: playerHp,
          mp: playerMp,
        }));
      }
    };
  }, [inCombat, playerHp, playerMp, setUserStats]);

  // Sync local combat state with context combat state
  useEffect(() => {
    setContextInCombat(inCombat);
  }, [inCombat, setContextInCombat]);

  // Start combat with selected enemy
  const startCombat = (enemy: Enemy) => {
    setSelectedEnemy(enemy);
    setEnemyHp(calculateEnemyHp(enemy));
    setEnemyMaxHp(calculateEnemyHp(enemy));
    setPlayerHp(userStats.hp);
    setPlayerMp(userStats.mp);
    setPlayerTurn(true);
    setInCombat(true);
    setIsDefending(false);
    setSkillCooldowns({});
    setCombatLog([]);
    setShowExtractionModal(false);
    setExtractionResult(null);
    setExtractionAttempted(false);
  };

  // Calculate enemy HP based on level and vitality
  const calculateEnemyHp = (enemy: Enemy) => {
    return Math.floor(100 + enemy.level * 10 + enemy.stats.vit * 5);
  };

  // Calculate damage based on attacker's strength and defender's vitality
  const calculateDamage = (
    attackerStr: number,
    defenderVit: number,
    isCritical = false
  ) => {
    const baseDamage = Math.max(
      1,
      Math.floor(attackerStr * 1.5 - defenderVit * 0.5)
    );
    const randomFactor = 0.8 + Math.random() * 0.4;
    const criticalMultiplier = isCritical ? 1.5 : 1;
    return Math.floor(baseDamage * randomFactor * criticalMultiplier);
  };

  // Check for critical hit based on agility
  const checkCritical = (agility: number) => {
    const critChance = agility * 0.5;
    return Math.random() * 100 < critChance;
  };

  // Player attacks enemy
  const playerAttack = () => {
    if (!selectedEnemy || !inCombat || !playerTurn || isAnimating) return;

    const isCritical = checkCritical(effectiveStats.agi);
    const damage = calculateDamage(
      effectiveStats.str,
      selectedEnemy.stats.vit,
      isCritical
    );

    setCurrentDamage(damage);
    setIsCriticalHit(isCritical);
    setCurrentSkill(undefined);

    setIsAnimating(true);
    setIsAttacking(true);
    addToCombatLog(`You attacked ${selectedEnemy.name} for ${damage} damage!`);
  };

  // Handle animation completion
  const handleAnimationComplete = () => {
    setIsAnimating(false);
    setIsAttacking(false);

    if (!selectedEnemy || !inCombat) return;

    if (playerTurn) {
      const newEnemyHp = Math.max(0, enemyHp - currentDamage);
      setEnemyHp(newEnemyHp);

      if (newEnemyHp <= 0) {
        endCombat(true);
        return;
      } else {
        setPlayerTurn(false);
        setTimeout(() => enemyTurn(), 300);
      }
    } else {
      if (isDefending) {
        setIsDefending(false);
      }

      if (playerHp <= 0) {
        endCombat(false);
        return;
      }

      setPlayerTurn(true);
    }
  };

  // Player defends to reduce incoming damage
  const playerDefend = () => {
    if (!inCombat || !playerTurn || isAnimating) return;

    setIsAnimating(true);
    setIsDefending(true);
    addToCombatLog("You defended!");

    setTimeout(() => {
      setIsAnimating(false);
      setPlayerTurn(false);
      setTimeout(() => enemyTurn(), 300);
    }, 600);
  };

  // Player uses a skill
  const playerUseSkill = (
    skillName: string,
    mpCost: number,
    cooldown: number
  ) => {
    if (!selectedEnemy || !inCombat || !playerTurn || isAnimating) return;

    if (playerMp < mpCost) {
      toast({
        title: "Not enough MP",
        description: `You need ${mpCost} MP to use this skill.`,
        variant: "destructive",
      });
      return;
    }

    if (skillCooldowns[skillName] && skillCooldowns[skillName] > 0) {
      toast({
        title: "Skill on cooldown",
        description: `This skill will be available in ${skillCooldowns[skillName]} turns.`,
        variant: "destructive",
      });
      return;
    }

    setPlayerMp((prev) => prev - mpCost);
    setSkillCooldowns((prev) => ({
      ...prev,
      [skillName]: cooldown,
    }));

    let damage = 0;

    switch (skillName) {
      case "Power Strike":
        damage = calculateDamage(
          effectiveStats.str * 2,
          selectedEnemy.stats.vit
        );
        break;
      case "Double Slash":
        const hit1 = calculateDamage(
          effectiveStats.str * 0.7,
          selectedEnemy.stats.vit
        );
        const hit2 = calculateDamage(
          effectiveStats.str * 0.7,
          selectedEnemy.stats.vit
        );
        damage = hit1 + hit2;
        break;
      case "Fireball":
        damage = calculateDamage(
          effectiveStats.int * 2,
          selectedEnemy.stats.vit
        );
        break;
      case "Heal":
        const healAmount = Math.floor(effectiveStats.int * 1.5);
        setPlayerHp((prev) => Math.min(userStats.maxHp, prev + healAmount));
        damage = 0;
        break;
      default:
        damage = 0;
    }

    setCurrentDamage(damage);
    setIsCriticalHit(false);
    setCurrentSkill(skillName);

    setIsAnimating(true);
    setIsAttacking(true);
    addToCombatLog(`You used ${skillName} for ${damage} damage!`);
  };

  // Player uses an item
  const playerUseItem = (itemId: string) => {
    if (!inCombat || !playerTurn || isAnimating) return;

    const item = userStats.inventory.find((i) => i.id === itemId);

    if (!item) {
      toast({
        title: "Item not found",
        description: "The selected item could not be found in your inventory.",
        variant: "destructive",
      });
      return;
    }

    let effectApplied = false;

    if (item.type === "Consumable") {
      if (item.id === "item-health-potion") {
        const healAmount = 100;
        setPlayerHp((prev) => Math.min(userStats.maxHp, prev + healAmount));
        toast({
          title: "Health Restored",
          description: `You used a Health Potion and restored ${healAmount} HP.`,
        });
        effectApplied = true;
      } else if (item.id === "item-mana-potion") {
        const manaAmount = 50;
        setPlayerMp((prev) => Math.min(userStats.maxMp, prev + manaAmount));
        toast({
          title: "Mana Restored",
          description: `You used a Mana Potion and restored ${manaAmount} MP.`,
        });
        effectApplied = true;
      } else if (item.id === "item-greater-health-potion") {
        const healAmount = 200;
        setPlayerHp((prev) => Math.min(userStats.maxHp, prev + healAmount));
        toast({
          title: "Health Restored",
          description: `You used a Greater Health Potion and restored ${healAmount} HP.`,
        });
        effectApplied = true;
      } else if (item.id === "item-greater-mana-potion") {
        const manaAmount = 100;
        setPlayerMp((prev) => Math.min(userStats.maxMp, prev + manaAmount));
        toast({
          title: "Mana Restored",
          description: `You used a Greater Mana Potion and restored ${manaAmount} MP.`,
        });
        effectApplied = true;
      } else if (item.id === "item-healing-elixir") {
        const healAmount = 350;
        setPlayerHp((prev) => Math.min(userStats.maxHp, prev + healAmount));
        toast({
          title: "Health Restored",
          description: `You used a Healing Elixir and restored ${healAmount} HP.`,
        });
        effectApplied = true;
      } else if (item.id === "item-mana-elixir") {
        const manaAmount = 175;
        setPlayerMp((prev) => Math.min(userStats.maxMp, prev + manaAmount));
        toast({
          title: "Mana Restored",
          description: `You used a Mana Elixir and restored ${manaAmount} MP.`,
        });
        effectApplied = true;
      } else if (
        item.name.toLowerCase().includes("health") ||
        item.name.toLowerCase().includes("healing") ||
        item.name.toLowerCase().includes("hp")
      ) {
        let healAmount = 50;
        if (item.rarity === "Uncommon") healAmount = 100;
        if (item.rarity === "Rare") healAmount = 200;
        if (item.rarity === "Epic") healAmount = 350;
        if (item.rarity === "Legendary") healAmount = 500;

        setPlayerHp((prev) => Math.min(userStats.maxHp, prev + healAmount));
        toast({
          title: "Health Restored",
          description: `You used ${item.name} and restored ${healAmount} HP.`,
        });
        effectApplied = true;
      } else if (
        item.name.toLowerCase().includes("mana") ||
        item.name.toLowerCase().includes("mp")
      ) {
        let manaAmount = 25;
        if (item.rarity === "Uncommon") manaAmount = 50;
        if (item.rarity === "Rare") manaAmount = 100;
        if (item.rarity === "Epic") manaAmount = 175;
        if (item.rarity === "Legendary") manaAmount = 250;

        setPlayerMp((prev) => Math.min(userStats.maxMp, prev + manaAmount));
        toast({
          title: "Mana Restored",
          description: `You used ${item.name} and restored ${manaAmount} MP.`,
        });
        effectApplied = true;
      } else {
        toast({
          title: "Item Effect Unknown",
          description: "This item's effect is not implemented yet.",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Cannot Use Item",
        description: "Only consumable items can be used in combat.",
        variant: "destructive",
      });
      return;
    }

    if (effectApplied) {
      removeItem(itemId, 1);
      setPlayerTurn(false);
      setTimeout(() => enemyTurn(), 300);
    }
  };

  // Enemy takes their turn
  const enemyTurn = () => {
    if (!selectedEnemy || !inCombat) return;

    setSkillCooldowns((prev) => {
      const newCooldowns = { ...prev };
      Object.keys(newCooldowns).forEach((skill) => {
        if (newCooldowns[skill] > 0) {
          newCooldowns[skill] -= 1;
        }
      });
      return newCooldowns;
    });

    const damage = calculateDamage(
      selectedEnemy.stats.str,
      effectiveStats.vit
    );

    const actualDamage = isDefending ? Math.floor(damage * 0.5) : damage;

    setCurrentDamage(actualDamage);
    setIsCriticalHit(false);
    setCurrentSkill(undefined);

    setIsAnimating(true);
    setIsAttacking(true);

    const newPlayerHp = Math.max(0, playerHp - actualDamage);
    setPlayerHp(newPlayerHp);
    addToCombatLog(
      `${selectedEnemy.name} attacked you for ${actualDamage} damage!`
    );
  };

  const addToCombatLog = (message: string) => {
    setCombatLog((prev) => [...prev, message]);
  };

  // End combat and determine rewards or penalties
  const endCombat = (victory: boolean) => {
    if (!selectedEnemy) return;

    if (victory) {
      addToCombatLog(`You have defeated ${selectedEnemy.name}!`);

      const combatRewards = {
        exp: selectedEnemy.rewards.exp,
        gold: selectedEnemy.rewards.gold,
        items: selectedEnemy.rewards.items,
      };

      setRewards(combatRewards);
      setShowRewards(true);

      toast({
        title: "Victory!",
        description: `You have defeated ${selectedEnemy.name}!`,
      });
    } else {
      addToCombatLog(`You have been defeated by ${selectedEnemy.name}.`);

      const goldLoss = Math.floor(userStats.gold * 0.1);

      setUserStats((prev) => ({
        ...prev,
        hp: Math.max(1, Math.floor(prev.maxHp * 0.1)),
        gold: Math.max(0, prev.gold - goldLoss),
      }));

      addToCombatLog(
        `You lost ${goldLoss} gold and barely escaped with your life.`
      );
    }

    setInCombat(false);
    setIsAnimating(false);
    setIsAttacking(false);
  };

  // Extract shadow from defeated enemy
  const handleExtractShadow = () => {
    if (!selectedEnemy || extractionAttempted) return;

    const result = extractShadow(selectedEnemy.id);
    setExtractionResult(result);
    setExtractionAttempted(true);
    setShowExtractionModal(true);

    if (result.success) {
      addToCombatLog(
        `¡LEVÁNTATE! ${result.shadow?.name} se ha unido a tu ejército.`
      );
    } else {
      addToCombatLog(result.message);
    }
  };

  // Claim rewards after victory
  const claimRewards = () => {
    if (!selectedEnemy) return;

    addExp(boostedExp);
    addGold(boostedGold);

    rewards.items.forEach((item) => {
      addItem(item);
    });

    toast({
      title: "Rewards Claimed",
      description: `You gained ${boostedExp} EXP, ${boostedGold} Gold, and ${rewards.items.length} items.`,
    });

    setShowRewards(false);
    setSelectedEnemy(null);
  };

  // Skip turn (for testing)
  const skipTurn = () => {
    if (!inCombat) return;

    if (playerTurn) {
      setPlayerTurn(false);
      setTimeout(() => enemyTurn(), 500);
    } else {
      setPlayerTurn(true);
    }
  };

  // Flee from combat
  const fleeCombat = () => {
    if (!inCombat || !selectedEnemy || isAnimating) return;

    const fleeChance =
      50 + (effectiveStats.agi - selectedEnemy.stats.agi) * 2;

    if (Math.random() * 100 < fleeChance) {
      toast({
        title: "Escaped",
        description: "You successfully fled from combat!",
      });
      setInCombat(false);
      setSelectedEnemy(null);
    } else {
      toast({
        title: "Failed to Escape",
        description: "You failed to flee!",
      });
      setPlayerTurn(false);
      setTimeout(() => enemyTurn(), 300);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e14] text-[#e0f2ff] pb-16 md:pb-0">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <Link href="/" className="mr-4">
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-[#1e2a3a]"
              >
                <ChevronLeft className="h-5 w-5" />
                <span className="sr-only">Back</span>
              </Button>
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-[#4cc9ff]">
              Combat Arena
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/sombras">
              <Button
                variant="ghost"
                size="sm"
                className="text-[#a78bfa] hover:bg-[#1e2a3a] border border-purple-500/30"
              >
                <Ghost className="h-4 w-4 mr-1" />
                Sombras ({shadows.length})
              </Button>
            </Link>
            <div className="bg-[#1e2a3a] px-3 py-1 rounded-lg flex items-center">
              <span className="text-[#8bacc1] mr-2">Gold:</span>
              <span className="text-yellow-400 font-bold">
                {userStats.gold}
              </span>
            </div>
          </div>
        </header>

        {/* Recovery notification card */}
        <div className="mb-6">
          <Card className="bg-[#0a0e14]/80 border-[#1e2a3a] relative">
            <div className="absolute inset-0 border border-[#4cc9ff]/10"></div>
            <CardContent className="p-4 relative z-10">
              <div className="flex items-start gap-3">
                <Heart className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="text-sm font-medium text-[#4cc9ff] mb-1">
                    Automatic Recovery System
                  </h3>
                  <p className="text-xs text-[#8bacc1]">
                    Your character naturally recovers 10% of maximum HP and MP
                    every 5 minutes when not in combat. This recovery continues
                    even when you're offline, allowing you to return stronger
                    after a break.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Combat Area */}
        <div className="grid grid-cols-1 gap-6">
          <div className="lg:col-span-1">
            {!selectedEnemy && !inCombat ? (
              <EnemySelection enemies={enemies} onSelectEnemy={startCombat} />
            ) : (
              <>
                {inCombat && selectedEnemy && (
                  <CombatVisualization
                    playerName={userStats.name || "Hunter"}
                  
