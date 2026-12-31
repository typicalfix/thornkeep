import type { GameState, ViewId } from '../types/game';

export interface GuideStep {
  id: string;
  title: string;
  tip: string;
  sprite: string;
  targetView: ViewId;
  actionLabel: string;
  done: (s: GameState) => boolean;
}

export const EARLY_GAME_STEPS: GuideStep[] = [
  {
    id: 'step_wood',
    title: '1. Chop Alder Logs',
    tip: 'Logging fuels Bonfires (+Global XP) and Bowcraft bows.',
    sprite: 'skill_woodcutting',
    targetView: 'woodcutting',
    actionLabel: 'Logging',
    done: (s) => s.skills.woodcutting.level >= 2 || (s.bank.log_oak ?? 0) + (s.inventory?.log_oak ?? 0) >= 16,
  },
  {
    id: 'step_mine',
    title: '2. Mine Copper Ore',
    tip: 'Every metal bar in Thornkeep smelts cleanly from a single ore type.',
    sprite: 'skill_mining',
    targetView: 'mining',
    actionLabel: 'Mining',
    done: (s) => s.skills.mining.level >= 2 || s.discoveredItems.includes('ore_bronze'),
  },
  {
    id: 'step_smith',
    title: '3. Smelt Copper Bars & Forge Gear',
    tip: 'Open Smithing -> Smelting to turn Copper Ore into bars, then switch to the Copper tab to craft armor & weapons.',
    sprite: 'skill_smithing',
    targetView: 'smithing',
    actionLabel: 'Smithing',
    done: (s) => s.skills.smithing.level >= 2 || s.discoveredItems.includes('bar_bronze'),
  },
  {
    id: 'step_food',
    title: '4. Catch & Cook Fish',
    tip: 'Cooked fish heals you in battle. Equip your best food in the Combat controls bar.',
    sprite: 'skill_fishing',
    targetView: 'fishing',
    actionLabel: 'Fishing',
    done: (s) => s.skills.fishing.level >= 2 || s.skills.cooking.level >= 2,
  },
  {
    id: 'step_equip',
    title: '5. Equip Gear in Your Bank',
    tip: 'Click any slot in the Bank to browse & compare gear. Editing inactive sets in Bank never disrupts your active combat loadout!',
    sprite: 'sys_chest',
    targetView: 'bank',
    actionLabel: 'Open Bank & Gear',
    done: (s) =>
      s.equipmentSets.some((set) => {
        const entries = Object.entries(set).filter(([, id]) => Boolean(id));
        if (entries.length >= 2) return true;
        return entries.some(([slot, id]) => slot !== 'weapon' || id !== 'bronze_sword');
      }),
  },
  {
    id: 'step_autoeat',
    title: '6. Keep Food Equipped (Auto-Heal)',
    tip: 'Tier 1 Auto-Heal (20% HP) is built-in free! Keep cooked fish equipped to idle Combat, Heisting & Acrobatics — Shop upgrades raise the threshold to 30% / 40% / 50%.',
    sprite: 'item_food_trout',
    targetView: 'combat',
    actionLabel: 'Combat Zones',
    done: (s) =>
      (s.qolUpgrades.qol_autoeat ?? 0) >= 1 ||
      (s.autoEatEnabled && Boolean(s.equippedFoodId) && ((s.bank[s.equippedFoodId!] ?? 0) + (s.inventory?.[s.equippedFoodId!] ?? 0)) >= 1 && s.skills.cooking.level >= 2),
  },
  {
    id: 'step_fight',
    title: '7. Defeat Your First Monster',
    tip: 'Start in Whispering Woods (Dire Wolf or Thorn Sprite). Collect drops from the Monster Loot Box right below the enemy!',
    sprite: 'skill_attack',
    targetView: 'combat',
    actionLabel: 'Combat Zones',
    done: (s) => s.totalKills >= 1,
  },
  {
    id: 'step_farm',
    title: '8. Plant Seeds in Farming',
    tip: 'Farming grows in parallel in the background while you fight or train any other skill!',
    sprite: 'skill_cultivating',
    targetView: 'cultivating',
    actionLabel: 'Farming',
    done: (s) => s.totalFarmHarvests >= 1 || s.cultivatingPlots.some((p) => Boolean(p.seedId)),
  },
  {
    id: 'step_quest',
    title: '9. Claim Your First Quest',
    tip: 'Quests award hefty gold, treasure chests, Bounty Marks, and permanent Golden Frenzy duration.',
    sprite: 'item_rune',
    targetView: 'quests',
    actionLabel: 'Quests',
    done: (s) => s.claimedQuests.length >= 1,
  },
  {
    id: 'step_slayer_forge',
    title: '10. Start Bounty or Refine Gear at Forge',
    tip: 'Bounty unlocks tactical upgrades (like Auto-Switch Loadout) while Forge tempers any gear up to +20 (+100% stats!).',
    sprite: 'skill_slayer',
    targetView: 'forge',
    actionLabel: 'Forge',
    done: (s) =>
      Boolean(s.slayerTask) ||
      s.slayerCoins > 0 ||
      Object.values(s.itemRefinement ?? {}).some((r) => r > 0),
  },
];
