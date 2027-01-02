import type { GameState, ViewId } from '../types/game';

export interface GuideStep {
  id: string;
  phase: 1 | 2;
  title: string;
  tip: string;
  sprite: string;
  targetView: ViewId;
  actionLabel: string;
  done: (s: GameState) => boolean;
}

export function isGuideStepDone(step: GuideStep, state: GameState): boolean {
  if ((state.rebirthCount ?? 0) >= 1) return true;
  return step.done(state);
}

export const EARLY_GAME_STEPS: GuideStep[] = [
  // Phase 1: First Steps (1–8)
  {
    id: 'step_wood',
    phase: 1,
    title: '1. Chop Alder Logs',
    tip: 'Logging fuels Bonfires (+Global XP) and Bowcraft bows.',
    sprite: 'skill_woodcutting',
    targetView: 'woodcutting',
    actionLabel: 'Logging',
    done: (s) => s.skills.woodcutting.level >= 2 || (s.bank.log_oak ?? 0) + (s.inventory?.log_oak ?? 0) >= 16,
  },
  {
    id: 'step_bonfire',
    phase: 1,
    title: '2. Light a Bonfire',
    tip: 'Burn logs in Bonfires for a live Global XP boost across every skill (stacks up to 4 hours).',
    sprite: 'skill_firemaking',
    targetView: 'firemaking',
    actionLabel: 'Bonfires',
    done: (s) => s.skills.firemaking.level >= 2 || (s.bonfireRemainingMs ?? 0) > 0,
  },
  {
    id: 'step_mine',
    phase: 1,
    title: '3. Mine Copper Ore',
    tip: 'Every metal bar in Thornkeep smelts cleanly from a single ore type.',
    sprite: 'skill_mining',
    targetView: 'mining',
    actionLabel: 'Mining',
    done: (s) => s.skills.mining.level >= 2 || s.discoveredItems.includes('ore_bronze'),
  },
  {
    id: 'step_smith',
    phase: 1,
    title: '4. Smelt Bars & Forge Gear',
    tip: 'Open Forging → Smelting to turn Copper Ore into bars, then forge armor & weapons.',
    sprite: 'skill_smithing',
    targetView: 'smithing',
    actionLabel: 'Forging',
    done: (s) => s.skills.smithing.level >= 2 || s.discoveredItems.includes('bar_bronze'),
  },
  {
    id: 'step_fish',
    phase: 1,
    title: '5. Catch Raw Fish',
    tip: 'Reel in raw Minnows or Trout to stock up for Cooking and combat healing.',
    sprite: 'skill_fishing',
    targetView: 'fishing',
    actionLabel: 'Angling',
    done: (s) =>
      s.skills.fishing.level >= 2 ||
      s.discoveredItems.includes('fish_raw_shrimp') ||
      s.discoveredItems.includes('fish_raw_trout'),
  },
  {
    id: 'step_cook',
    phase: 1,
    title: '6. Cook Healing Food',
    tip: 'Open Cooking to turn raw fish into Auto-Heal meals before heading into battle!',
    sprite: 'skill_cooking',
    targetView: 'cooking',
    actionLabel: 'Cooking',
    done: (s) => s.skills.cooking.level >= 2 || (s.skillActionCounts?.cooking ?? 0) >= 1,
  },
  {
    id: 'step_equip',
    phase: 1,
    title: '7. Open Bank & Loadouts',
    tip: 'Open your Bank to browse stored gear, compare stats, and preview Loadouts. Editing inactive sets in Bank never disrupts your active combat loadout!',
    sprite: 'sys_chest',
    targetView: 'bank',
    actionLabel: 'Open Bank & Loadouts',
    done: (s) =>
      Boolean(s.visitedBank) ||
      s.totalKills >= 1 ||
      s.equipmentSets.some((set) => {
        const entries = Object.entries(set).filter(([, id]) => Boolean(id));
        if (entries.length >= 2) return true;
        return entries.some(([slot, id]) => slot !== 'weapon' || id !== 'bronze_sword');
      }),
  },
  {
    id: 'step_fight',
    phase: 1,
    title: '8. Equip Food & Slay Your First Monster',
    tip: 'Tier 1 Auto-Heal (20% HP) is built-in free! Equip cooked fish in Combat and defeat a Whispering Woods foe.',
    sprite: 'skill_attack',
    targetView: 'combat',
    actionLabel: 'Combat Zones',
    done: (s) => s.totalKills >= 1,
  },

  // Phase 2: Growing Stronger (9–16)
  {
    id: 'step_farm',
    phase: 2,
    title: '9. Plant Seeds in Farming',
    tip: 'Farming grows in parallel in the background while you fight or train any other skill!',
    sprite: 'skill_cultivating',
    targetView: 'cultivating',
    actionLabel: 'Farming',
    done: (s) => s.totalFarmHarvests >= 1 || s.cultivatingPlots.some((p) => Boolean(p.seedId)),
  },
  {
    id: 'step_quest',
    phase: 2,
    title: '10. Claim Your First Quest',
    tip: 'Quests pay out Gold, treasure chests, Bounty Marks, and permanent Ember Surge duration.',
    sprite: 'item_rune',
    targetView: 'quests',
    actionLabel: 'Quests',
    done: (s) => s.claimedQuests.length >= 1,
  },
  {
    id: 'step_shop',
    phase: 2,
    title: '11. Buy a Shop Upgrade',
    tip: 'Unlock permanent Auto-QoL and Capacity upgrades (like Auto-Loot Magnet, Vault Expansion, or Armory Loadouts) that survive Rebirth!',
    sprite: 'item_gold',
    targetView: 'shop',
    actionLabel: 'Open Shop',
    done: (s) => Object.values(s.qolUpgrades ?? {}).some((r) => r > 0),
  },
  {
    id: 'step_blessings',
    phase: 2,
    title: '12. Offer Bones & Activate a Blessing',
    tip: 'Offer monster bones on the Blessings altar to sustain Combat Wards and Skilling Vows.',
    sprite: 'skill_prayer',
    targetView: 'prayer',
    actionLabel: 'Blessings',
    done: (s) => (s.bonesOffered ?? 0) >= 1 || s.skills.prayer.level >= 2 || s.activePrayers.length >= 1,
  },
  {
    id: 'step_faction',
    phase: 2,
    title: '13. Swear an Oath to a Great House',
    tip: 'Join one of the four Great Houses for an active Oath buff and permanent Rank passives.',
    sprite: 'sys_factions',
    targetView: 'factions',
    actionLabel: 'Great Houses',
    done: (s) => Boolean(s.swornFaction) || Object.values(s.factionRep ?? {}).some((r) => r > 0),
  },
  {
    id: 'step_artisan',
    phase: 2,
    title: '14. Salvage Spare Gear or Brew a Potion',
    tip: 'Salvage extra gear into Ember Dust & Refinement Stones, or brew Combat/Skilling potions in Alchemy.',
    sprite: 'skill_salvaging',
    targetView: 'salvaging',
    actionLabel: 'Salvaging',
    done: (s) =>
      (s.totalItemsSalvaged ?? 0) >= 1 ||
      (s.skills.salvaging?.level ?? 1) >= 2 ||
      s.skills.alchemy.level >= 2,
  },
  {
    id: 'step_slayer_forge',
    phase: 2,
    title: '15. Start a Bounty or Refine at The Forge',
    tip: 'Complete Bounty Contracts for Marks & gear, and temper gear at The Forge up to +20 (+30 post-Rebirth).',
    sprite: 'skill_slayer',
    targetView: 'forge',
    actionLabel: 'Forge',
    done: (s) =>
      Boolean(s.slayerTask) ||
      s.slayerCoins > 0 ||
      Object.values(s.itemRefinement ?? {}).some((r) => r > 0),
  },
  {
    id: 'step_endgame',
    phase: 2,
    title: '16. Delve a Dungeon, Fight a Boss, or Tame a Pet',
    tip: 'Push Endless Spire floors, challenge World Boss Kaelith, or discover/incubate your first Companion Pet!',
    sprite: 'skill_beastcraft',
    targetView: 'combat',
    actionLabel: 'Combat & Bosses',
    done: (s) =>
      Object.values(s.dungeonBestFloors ?? {}).some((f) => f >= 1) ||
      Object.values(s.bossKills ?? {}).some((k) => k >= 1) ||
      s.ownedPets.length >= 1 ||
      (s.skills.beastcraft?.level ?? 1) >= 2,
  },
];
