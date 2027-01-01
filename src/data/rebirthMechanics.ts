import type {
  ChallengeDef,
  EmberEchoDef,
  EmberEchoId,
  GameState,
  RebirthTrialDef,
  RebirthTrialId,
} from '../types/game';
import { getPetBondInfo } from './progressionSystems';

const ZONE7_MONSTER_IDS = [
  'sundered_vanguard',
  'obsidian_riftstalker',
  'throne_pyromancer',
  'sundered_abyssdrake',
  'cataclysm_juggernaut',
  'eclipse_inquisitor',
  'throne_archon',
] as const;

const ZONE8_MONSTER_IDS = [
  'crucible_sentinel',
  'abyssal_arbalest',
  'voidfire_archmage',
  'cinder_leviathan',
  'obsidian_colossus',
  'eclipse_seraph',
  'eternity_devourer',
] as const;

export function getUnlockedEchoSlots(rebirthCount: number): number {
  if (rebirthCount >= 15) return 5;
  if (rebirthCount >= 5) return 4;
  if (rebirthCount >= 4) return 3;
  if (rebirthCount >= 2) return 2;
  if (rebirthCount >= 1) return 1;
  return 0;
}

export function getMaxRefinementForRebirth(rebirthCount: number): number {
  if (rebirthCount >= 10) return 30;
  if (rebirthCount >= 2) return 25;
  return 20;
}

export function getRebirthHeadstartLevel(rebirthCount: number): number {
  if (rebirthCount >= 20) return 30;
  if (rebirthCount >= 15) return 25;
  if (rebirthCount >= 12) return 20;
  if (rebirthCount >= 8) return 15;
  if (rebirthCount >= 5) return 10;
  return 1;
}

export function getRefinementCost(currentRank: number, tomeRank = 0): { stones: number; gold: number } {
  const overforgeStep = currentRank >= 20 ? currentRank - 19 : 0;
  const overforgeExtra = overforgeStep > 0 ? 1 + overforgeStep : 0;
  const tomeDiscount = Math.min(0.45, Math.max(0, tomeRank) * 0.15);
  const stones = Math.max(1, Math.round((1 + Math.floor(currentRank / 4) + overforgeExtra) * (1 - tomeDiscount)));
  let gold: number;
  if (overforgeStep > 0) {
    gold = Math.floor(100_000 * Math.pow(overforgeStep, 2.35));
  } else if (currentRank >= 10) {
    const midStep = currentRank - 9; // +10 -> 1 .. +19 -> 10
    gold = Math.floor(8_000 * Math.pow(midStep, 1.85));
  } else {
    gold = (currentRank + 1) * 500;
  }
  return { stones, gold };
}

export function computeRefinePreview(
  currentRank: number,
  maxRank: number,
  maxSteps: number,
  availStones: number,
  availGold: number,
  tomeRank = 0,
): { targetRank: number; steps: number; totalStones: number; totalGold: number } {
  let rank = currentRank;
  let stonesLeft = Math.max(0, availStones);
  let goldLeft = Math.max(0, availGold);
  let totalStones = 0;
  let totalGold = 0;
  let steps = 0;
  const limit = Math.max(0, maxSteps);
  while (steps < limit && rank < maxRank) {
    const cost = getRefinementCost(rank, tomeRank);
    if (stonesLeft < cost.stones || goldLeft < cost.gold) break;
    stonesLeft -= cost.stones;
    goldLeft -= cost.gold;
    totalStones += cost.stones;
    totalGold += cost.gold;
    rank += 1;
    steps += 1;
  }
  return { targetRank: rank, steps, totalStones, totalGold };
}

// ============ EMBER ECHOES (Slottable Post-Rebirth Powers — Unlocks R1+) ============
export const EMBER_ECHOES: EmberEchoDef[] = [
  {
    id: 'echo_twin_strike',
    name: 'Twin Ember Strike',
    rebirthReq: 1,
    badgeLabel: '18% Double Strike (70% DMG)',
    description: 'Your attacks have an 18% chance to unleash an echoing second strike for 70% damage (procs lifesteal & Battle Surge!).',
    modifiers: { attackSpeedPct: 8 },
  },
  {
    id: 'echo_prismatic_anvil',
    name: 'Prismatic Anvil',
    rebirthReq: 1,
    badgeLabel: '+25% Emberforged/∞ · +20% Salvage Mats',
    description: 'Raises Emberforged & ∞ Eternal gear odds by +25% (multiplicative) and boosts Salvage returns (+20% mats, +10% Upgrade Stone/Crystal chance).',
    modifiers: { masterworkPct: 8 },
  },
  {
    id: 'echo_chrono_surge',
    name: 'Chrono Surge',
    rebirthReq: 1,
    badgeLabel: '+35% Surge/Frenzy · -1.5s Spec CD',
    description: 'Charges Ember Surge & Bloodlust 35% faster, cuts Style Special cooldown by 1.5s, and grants +12% ASPD during Bloodlust.',
    modifiers: { intervalReductionPct: 5 },
  },
  {
    id: 'echo_soul_harvest',
    name: 'Soul Harvest',
    rebirthReq: 2,
    badgeLabel: '2× Kill Streak (60 Cap)',
    description: 'Doubles the Kill Streak cap (30 → 60) and doubles streak bonuses (+2% Gold & +1% Drop Rate per kill).',
    modifiers: { goldPct: 12, dropRatePct: 8 },
  },
  {
    id: 'echo_boss_breaker',
    name: 'Sovereign Breaker',
    rebirthReq: 2,
    badgeLabel: '+30% Boss DMG · +1 Boss Drop',
    description: 'Deal +30% damage to World Bosses & Guardians, gain +10% DR vs Bosses, and roll +1 bonus drop on every World Boss kill.',
    modifiers: { damagePct: 10 },
  },
  {
    id: 'echo_artisan_echo',
    name: 'Echoing Hands',
    rebirthReq: 3,
    badgeLabel: '+18% Double · -10% Interval',
    description: 'Phantom hands assist every gathering and artisan task, heavily speeding progression across all skills.',
    modifiers: { doublingPct: 18, intervalReductionPct: 10, masterworkPct: 10, globalXpPct: 15 },
  },
  {
    id: 'echo_crown_of_concord',
    name: 'Crown of Concord',
    rebirthReq: 3,
    badgeLabel: '-1 Armor Set Req (min 2)',
    description: 'Reduces Armor Set piece requirements by 1 (minimum 2 equipped pieces), letting 3-piece sets activate 4-piece bonuses alongside a ★ Unique armor piece!',
    modifiers: { damagePct: 6, damageReductionPct: 2 },
  },
];

export const EMBER_ECHOES_BY_ID: Record<EmberEchoId, EmberEchoDef> = Object.fromEntries(
  EMBER_ECHOES.map((e) => [e.id, e]),
) as Record<EmberEchoId, EmberEchoDef>;

// ============ ASCENDED TRIALS (Toggleable Post-Rebirth Challenge Modes) ============
export const REBIRTH_TRIALS: RebirthTrialDef[] = [
  {
    id: 'trial_ironclad',
    name: 'Ironclad Vow',
    description: 'Forbid food healing inside combat. Survive solely through Damage Reduction, Lifesteal, Blessings, and Pets.',
    drawbackLabel: 'Combat Food Disabled',
    rewardLabel: '+45% Global XP · +35% Drop Rate · +30% Gold',
    modifiers: { globalXpPct: 45, dropRatePct: 35, goldPct: 30 },
    disableCombatFood: true,
  },
  {
    id: 'trial_glass_cannon',
    name: 'Glass Cannon',
    description: 'Trade fragility for overwhelming offensive power — ideal for blitzing weaker zones and dungeons.',
    drawbackLabel: '-50% Max HP',
    rewardLabel: '+60% All Damage · +15% Crit Chance · +25% Crit DMG',
    modifiers: { maxHpPct: -50, damagePct: 60, critChancePct: 15, critDamagePct: 25 },
  },
  {
    id: 'trial_apex_hunt',
    name: 'Apex Hunt',
    description: 'Empower every foe across Thornkeep for massive Emberforged/Eternal hunting and extra Rebirth Shards.',
    drawbackLabel: 'Enemies 1.75× HP & 1.35× Hit',
    rewardLabel: '2× Emberborn Monsters · +35% Emberforged/∞ Gear · +50% Bounty Marks & +25% Shards',
    modifiers: { slayerCoinsPct: 50, dropRatePct: 25 },
    enemyHpMult: 1.75,
    enemyHitMult: 1.35,
    shinyMonsterMult: 2,
    shinyGearMult: 1.35,
    shardBonusPct: 25,
  },
  {
    id: 'trial_ascetic_rush',
    name: 'Ascetic Rush',
    description: 'Silence Ember Surge bursts in exchange for permanently faster, higher-yield baseline skilling.',
    drawbackLabel: 'Ember Surge Disabled',
    rewardLabel: '-15% Global Interval · +25% Double Loot · +25% Global XP',
    modifiers: { intervalReductionPct: 15, doublingPct: 25, globalXpPct: 25 },
    disableFrenzy: true,
  },
];

export const REBIRTH_TRIALS_BY_ID: Record<RebirthTrialId, RebirthTrialDef> = Object.fromEntries(
  REBIRTH_TRIALS.map((t) => [t.id, t]),
) as Record<RebirthTrialId, RebirthTrialDef>;

// ============ CHALLENGES (10 Anytime + 8 Post-Rebirth Ascended Challenges) ============
export const CHALLENGES: ChallengeDef[] = [
  // Anytime Combat Challenges
  {
    id: 'ch_streak_25',
    title: 'Relentless Momentum',
    description: 'Reach a combat kill streak of 25 without falling.',
    category: 'combat',
    target: 25,
    rewardLabel: '+5% All Damage & +5% Gold',
    rewardGold: 4500,
    rewardItems: [{ itemId: 'chest_crypt', qty: 2 }],
    modifiers: { damagePct: 5, goldPct: 5 },
  },
  {
    id: 'ch_dg_15',
    title: 'Spire Veteran',
    description: 'Reach Floor 15 in any Endless Dungeon.',
    category: 'combat',
    target: 15,
    rewardLabel: '+4% Damage Reduction & +60 Max HP',
    rewardGold: 8500,
    rewardItems: [{ itemId: 'mat_refine_stone', qty: 4 }],
    modifiers: { damageReductionPct: 4, maxHpFlat: 60 },
  },
  {
    id: 'ch_dg_40',
    title: 'Master of the Spire',
    description: 'Reach Floor 40 in any Endless Dungeon.',
    category: 'combat',
    target: 40,
    rewardLabel: '+10% All Damage & +8% Attack Speed',
    rewardGold: 30000,
    rewardItems: [{ itemId: 'chest_ashen', qty: 3 }, { itemId: 'mat_void_crystal', qty: 2 }],
    modifiers: { damagePct: 10, attackSpeedPct: 8 },
  },
  {
    id: 'ch_core_bosses',
    title: 'Sovereign Slayer',
    description: 'Defeat all 3 core World Bosses (Kaelith, Vorgath, Morvane).',
    category: 'combat',
    target: 3,
    rewardLabel: '+12% All Damage & +10% Bounty Marks',
    rewardGold: 22000,
    rewardItems: [{ itemId: 'chest_ashen', qty: 2 }, { itemId: 'mat_refine_stone', qty: 5 }],
    modifiers: { damagePct: 12, slayerCoinsPct: 10 },
  },

  // Anytime Skilling Challenges
  {
    id: 'ch_salvage_25',
    title: 'Scrap Breaker',
    description: 'Salvage 25 pieces of gear (manual or auto).',
    category: 'skilling',
    target: 25,
    rewardLabel: '+5% Masterwork & +5% Double Loot',
    rewardGold: 3500,
    rewardItems: [{ itemId: 'mat_refine_stone', qty: 3 }],
    modifiers: { masterworkPct: 5, doublingPct: 5 },
  },
  {
    id: 'ch_salvage_150',
    title: 'Crucible Virtuoso',
    description: 'Salvage 150 pieces of gear (manual or auto).',
    category: 'skilling',
    target: 150,
    rewardLabel: '+10% Global XP & +8% Masterwork',
    rewardGold: 16000,
    rewardItems: [{ itemId: 'mat_refine_stone', qty: 6 }, { itemId: 'mat_void_crystal', qty: 2 }],
    modifiers: { globalXpPct: 10, masterworkPct: 8 },
  },
  {
    id: 'ch_refine_10',
    title: 'Tempered Steel',
    description: 'Refine any piece of gear to +10 in the Forge.',
    category: 'skilling',
    target: 10,
    rewardLabel: '+5% Damage & +5% Defense Evasion',
    rewardGold: 10000,
    rewardItems: [{ itemId: 'mat_refine_stone', qty: 5 }],
    modifiers: { damagePct: 5, evasionPct: 5 },
  },

  // Anytime Economy / Collection Challenges
  {
    id: 'ch_refine_20',
    title: 'Masterwork Forger',
    description: 'Refine any piece of gear to max rank (+20) in the Forge.',
    category: 'economy',
    target: 20,
    rewardLabel: '+8% All Damage & +2.5% Damage Reduction',
    rewardGold: 35000,
    rewardItems: [{ itemId: 'chest_void', qty: 2 }, { itemId: 'mat_refine_stone', qty: 8 }],
    modifiers: { damagePct: 8, damageReductionPct: 2.5 },
  },
  {
    id: 'ch_shiny_10',
    title: 'Prism Collector',
    description: 'Find 10 ✨ Emberforged or ∞ Eternal gear pieces.',
    category: 'economy',
    target: 10,
    rewardLabel: '+12% Drop Rate & +12% Gold',
    rewardGold: 18000,
    rewardItems: [{ itemId: 'chest_ashen', qty: 2 }],
    modifiers: { dropRatePct: 12, goldPct: 12 },
  },
  {
    id: 'ch_eternal_1',
    title: 'Touched by Eternity',
    description: 'Discover your first ∞ Eternal Artifact.',
    category: 'economy',
    target: 1,
    rewardLabel: '+15% Global XP & +10% Drop Rate',
    rewardGold: 25000,
    rewardItems: [{ itemId: 'mat_refine_stone', qty: 6 }, { itemId: 'mat_void_crystal', qty: 3 }],
    modifiers: { globalXpPct: 15, dropRatePct: 10 },
  },

  // Post-Rebirth Ascended Challenges (R1+)
  {
    id: 'ch_rb_ironclad_50',
    title: 'Trial: Ironclad Vow',
    description: 'Defeat 50 monsters with the Ironclad Vow trial active (no combat food).',
    category: 'rebirth',
    rebirthReq: 1,
    target: 50,
    rewardLabel: '+2.5% Lifesteal & +2.5% Damage Reduction',
    rewardGold: 45000,
    rewardRebirthShards: 35,
    modifiers: { lifestealPct: 2.5, damageReductionPct: 2.5 },
  },
  {
    id: 'ch_rb_glass_100',
    title: 'Trial: Razor Edge',
    description: 'Defeat 100 monsters with the Glass Cannon trial active.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 100,
    rewardLabel: '+10% Crit Chance & +20% Crit Damage',
    rewardGold: 55000,
    rewardRebirthShards: 40,
    modifiers: { critChancePct: 10, critDamagePct: 20 },
  },
  {
    id: 'ch_rb_apex_50',
    title: 'Trial: Apex Hunter',
    description: 'Defeat 50 monsters with the Apex Hunt trial active.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 50,
    rewardLabel: '+15% Drop Rate & +15% Bounty Marks',
    rewardGold: 60000,
    rewardRebirthShards: 50,
    modifiers: { dropRatePct: 15, slayerCoinsPct: 15 },
  },
  {
    id: 'ch_rb_apex_boss',
    title: 'Trial: Sovereign Predator',
    description: 'Defeat any World Boss while the Apex Hunt trial is active.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 1,
    rewardLabel: '+12% All Damage & +2.5% DR',
    rewardGold: 95000,
    rewardRebirthShards: 80,
    rewardItems: [{ itemId: 'chest_void', qty: 3 }],
    modifiers: { damagePct: 12, damageReductionPct: 2.5 },
  },
  {
    id: 'ch_rb_ascetic_250',
    title: 'Trial: Disciplined Artisan',
    description: 'Complete 250 skilling actions while the Ascetic Rush trial is active.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 250,
    rewardLabel: '-5% Global Interval & +15% Double Loot',
    rewardGold: 50000,
    rewardRebirthShards: 40,
    modifiers: { intervalReductionPct: 5, doublingPct: 15 },
  },
  {
    id: 'ch_rb_multi_trial',
    title: 'Twin-Bound Sovereign',
    description: 'Defeat 40 monsters with 2 or more Ascended Trials active simultaneously.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 40,
    rewardLabel: '+20% Global XP, +20% Gold & +10% All DMG',
    rewardGold: 120000,
    rewardRebirthShards: 100,
    modifiers: { globalXpPct: 20, goldPct: 20, damagePct: 10 },
  },
  {
    id: 'ch_rb_apex_trio',
    title: 'Triad of the Rift',
    description: 'Defeat all 3 Apex Bosses (Kaelor, Veyla, Thalor).',
    category: 'rebirth',
    rebirthReq: 1,
    target: 3,
    rewardLabel: '+15% All Damage & +10% Drop Rate',
    rewardGold: 150000,
    rewardRebirthShards: 120,
    rewardItems: [{ itemId: 'chest_void', qty: 4 }],
    modifiers: { damagePct: 15, dropRatePct: 10 },
  },
  {
    id: 'ch_rb_triple_ascend',
    title: 'Eternal Ascendant',
    description: 'Reach Rebirth Tier 3.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 3,
    rewardLabel: '+22% Global XP & +18% Gold',
    rewardGold: 200000,
    rewardRebirthShards: 150,
    modifiers: { globalXpPct: 22, goldPct: 18 },
  },
  {
    id: 'ch_lucky_5',
    title: 'Touched by Fortune',
    description: 'Trigger 5 Lucky Drops from monsters or treasure chests.',
    category: 'economy',
    target: 5,
    rewardLabel: '+2% Drop Rate',
    rewardGold: 12000,
    rewardItems: [{ itemId: 'chest_crypt', qty: 2 }],
    modifiers: { dropRatePct: 2 },
  },
  {
    id: 'ch_lucky_25',
    title: 'Child of Providence',
    description: 'Trigger 25 Lucky Drops from monsters or treasure chests.',
    category: 'economy',
    target: 25,
    rewardLabel: '+4% Drop Rate & +5% Gold',
    rewardGold: 65000,
    rewardItems: [{ itemId: 'chest_ashen', qty: 3 }],
    modifiers: { dropRatePct: 4, goldPct: 5 },
  },
  {
    id: 'ch_skilling_set_1',
    title: 'Master Outfitter',
    description: 'Discover 12 distinct Skilling Outfit pieces from Lucky Drops or Chests.',
    category: 'skilling',
    target: 12,
    rewardLabel: '+5% Global XP & +4% Double Loot',
    rewardGold: 45000,
    rewardItems: [{ itemId: 'chest_ashen', qty: 2 }],
    modifiers: { globalXpPct: 5, doublingPct: 4 },
  },
  // v2.5 Expansion Challenges (+14)
  {
    id: 'ch_uniques_50',
    title: 'Relic Vault Collector',
    description: 'Discover 20 distinct ★ Unique monster relics.',
    category: 'combat',
    target: 20,
    rewardLabel: '+4% Drop Rate & +5% Damage',
    rewardGold: 95000,
    rewardItems: [{ itemId: 'chest_void', qty: 3 }],
    modifiers: { dropRatePct: 4, damagePct: 5 },
  },
  {
    id: 'ch_uniques_100',
    title: 'Grand Relic Sovereign',
    description: 'Discover 40 distinct ★ Unique relics across Thornkeep!',
    category: 'combat',
    target: 40,
    rewardLabel: '+8% All Damage, +8% Drop Rate & +6% Gold',
    rewardGold: 350000,
    rewardItems: [{ itemId: 'chest_void', qty: 8 }, { itemId: 'mat_void_crystal', qty: 12 }],
    modifiers: { damagePct: 8, dropRatePct: 8, goldPct: 6 },
  },
  {
    id: 'ch_empower_30',
    title: 'Runebound Vanguard',
    description: 'Reach 30 total Equipment Slot Empowering ranks.',
    category: 'economy',
    target: 30,
    rewardLabel: '+4% Damage & +3% DR',
    rewardGold: 65000,
    rewardItems: [{ itemId: 'mat_refine_stone', qty: 12 }],
    modifiers: { damagePct: 4, damageReductionPct: 3 },
  },
  {
    id: 'ch_empower_75',
    title: 'Apex Runeforge',
    description: 'Reach 75 total Equipment Slot Empowering ranks.',
    category: 'economy',
    target: 75,
    rewardLabel: '+6% Damage, +4% DR & +5% ASPD',
    rewardGold: 220000,
    rewardItems: [{ itemId: 'mat_void_crystal', qty: 10 }],
    modifiers: { damagePct: 6, damageReductionPct: 4, attackSpeedPct: 5 },
  },
  {
    id: 'ch_shiny_25',
    title: 'Emberforged Virtuoso',
    description: 'Find or forge 25 Emberforged or ∞ Eternal gear pieces.',
    category: 'economy',
    target: 25,
    rewardLabel: '+4% Crit Chance & +8% Crit DMG',
    rewardGold: 85000,
    rewardItems: [{ itemId: 'chest_ashen', qty: 4 }],
    modifiers: { critChancePct: 4, critDamagePct: 8 },
  },
  {
    id: 'ch_eternal_5',
    title: 'Prismatic Curator',
    description: 'Acquire 5 ∞ Eternal Artifacts across Rebirths.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 5,
    rewardLabel: '+10% Global XP & +6% Double Loot',
    rewardGold: 180000,
    rewardRebirthShards: 120,
    modifiers: { globalXpPct: 10, doublingPct: 6 },
  },
  {
    id: 'ch_pinnacle_trio',
    title: 'Crown of the Three',
    description: 'Defeat all 3 Pinnacle World Bosses (Malakor, Nyxara & Aurelion).',
    category: 'rebirth',
    rebirthReq: 2,
    target: 3,
    rewardLabel: '+12% Boss DMG & +5% Drop Rate',
    rewardGold: 320000,
    rewardRebirthShards: 220,
    modifiers: { bossDamagePct: 12, dropRatePct: 5 },
  },
  {
    id: 'ch_dg_75',
    title: 'Spire Demigod',
    description: 'Reach Floor 75 in any Endless Dungeon.',
    category: 'combat',
    target: 75,
    rewardLabel: '+6% Damage & +100 Max HP',
    rewardGold: 145000,
    rewardItems: [{ itemId: 'chest_void', qty: 4 }],
    modifiers: { damagePct: 6, maxHpFlat: 100 },
  },
  {
    id: 'ch_dg_150',
    title: 'Endless Sovereign',
    description: 'Reach Floor 150 in any Endless Dungeon.',
    category: 'combat',
    target: 150,
    rewardLabel: '+10% Damage, +4% DR & +10% Gold',
    rewardGold: 400000,
    rewardItems: [{ itemId: 'chest_void', qty: 10 }],
    modifiers: { damagePct: 10, damageReductionPct: 4, goldPct: 10 },
  },
  {
    id: 'ch_salvage_500',
    title: 'Master Foundry',
    description: 'Salvage 500 pieces of spare equipment.',
    category: 'economy',
    target: 500,
    rewardLabel: '+6% Masterwork & +5% Gold',
    rewardGold: 95000,
    rewardItems: [{ itemId: 'mat_refine_stone', qty: 15 }],
    modifiers: { masterworkPct: 6, goldPct: 5 },
  },
  {
    id: 'ch_farm_100',
    title: 'Verdant Archon',
    description: 'Harvest 100 Farming plots.',
    category: 'skilling',
    target: 100,
    rewardLabel: '+20% Farming Yield & +10% Growth Speed',
    rewardGold: 62000,
    rewardItems: [{ itemId: 'seed_spirit', qty: 10 }],
    modifiers: { farmYieldPct: 20, farmSpeedPct: 10 },
  },
  {
    id: 'ch_bones_500',
    title: 'Sanctum High Priest',
    description: 'Offer 500 bones across all 6 bone tiers.',
    category: 'skilling',
    target: 500,
    rewardLabel: '-10% Blessing Drain & +6% Global XP',
    rewardGold: 78000,
    rewardItems: [{ itemId: 'mat_astral_bones', qty: 15 }],
    modifiers: { prayerCostReductionPct: 10, globalXpPct: 6 },
  },
  {
    id: 'ch_pets_20',
    title: 'Grand Menagerie',
    description: 'Discover 20 Wild & Boss Companion Pets.',
    category: 'economy',
    target: 20,
    rewardLabel: '+9% Pet Chance & +8% Global XP',
    rewardGold: 160000,
    rewardItems: [{ itemId: 'chest_void', qty: 3 }],
    modifiers: { petChancePct: 9, globalXpPct: 8 },
  },
  {
    id: 'ch_rb_5',
    title: 'Fifth Ember',
    description: 'Reach Rebirth Tier 5.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 5,
    rewardLabel: '+25% Global XP & +20% Gold',
    rewardGold: 380000,
    rewardRebirthShards: 260,
    modifiers: { globalXpPct: 25, goldPct: 20 },
  },
  // Batch 4 Post-Rebirth Challenges (R1–R20)
  {
    id: 'ch_rb_8',
    title: 'Eighth Ember',
    description: 'Reach Rebirth Tier 8.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 8,
    rewardLabel: '+12% Global XP & +10% Gold',
    rewardGold: 520000,
    rewardRebirthShards: 360,
    modifiers: { globalXpPct: 12, goldPct: 10 },
  },
  {
    id: 'ch_rb_10',
    title: 'Decade of Ash',
    description: 'Reach Rebirth Tier 10.',
    category: 'rebirth',
    rebirthReq: 3,
    target: 10,
    rewardLabel: '+15% Global XP & +8% All Damage',
    rewardGold: 750000,
    rewardRebirthShards: 500,
    modifiers: { globalXpPct: 15, damagePct: 8 },
  },
  {
    id: 'ch_rb_15',
    title: 'Ashen Paragon',
    description: 'Reach Rebirth Tier 15.',
    category: 'rebirth',
    rebirthReq: 5,
    target: 15,
    rewardLabel: '+18% Global XP & +10% Drop Rate',
    rewardGold: 1200000,
    rewardRebirthShards: 750,
    modifiers: { globalXpPct: 18, dropRatePct: 10 },
  },
  {
    id: 'ch_rb_20',
    title: 'Undying Sovereign',
    description: 'Reach Rebirth Tier 20.',
    category: 'rebirth',
    rebirthReq: 10,
    target: 20,
    rewardLabel: '+25% Global XP, +12% All Damage & +10% Gold',
    rewardGold: 2000000,
    rewardRebirthShards: 1200,
    modifiers: { globalXpPct: 25, damagePct: 12, goldPct: 10 },
  },
  {
    id: 'ch_rb_wt3_kills',
    title: 'Ashen World Conqueror',
    description: 'Defeat 150 foes on World Tier III or higher.',
    category: 'rebirth',
    rebirthReq: 2,
    target: 150,
    rewardLabel: '+8% All Damage & +6% Drop Rate',
    rewardGold: 260000,
    rewardRebirthShards: 180,
    modifiers: { damagePct: 8, dropRatePct: 6 },
  },
  {
    id: 'ch_rb_wt5_kills',
    title: 'Sovereign Tier Tyrant',
    description: 'Defeat 250 foes on World Tier V (Sovereign).',
    category: 'rebirth',
    rebirthReq: 5,
    target: 250,
    rewardLabel: '+14% All Damage, +8% Drop Rate & +4% DR',
    rewardGold: 650000,
    rewardRebirthShards: 450,
    modifiers: { damagePct: 14, dropRatePct: 8, damageReductionPct: 4 },
  },
  {
    id: 'ch_rb_boss_rush_std',
    title: 'Gauntlet Challenger',
    description: 'Complete a Standard Boss Rush Gauntlet (6/6 Bosses).',
    category: 'rebirth',
    rebirthReq: 1,
    target: 1,
    rewardLabel: '+10% Boss Damage & +6% Crit Chance',
    rewardGold: 240000,
    rewardRebirthShards: 160,
    modifiers: { bossDamagePct: 10, critChancePct: 6 },
  },
  {
    id: 'ch_rb_boss_rush_apex',
    title: 'Apex Gauntlet Sovereign',
    description: 'Complete an Apex Boss Rush Gauntlet (all 12 Bosses).',
    category: 'rebirth',
    rebirthReq: 2,
    target: 1,
    rewardLabel: '+16% Boss Damage, +8% ASPD & +15% Crit DMG',
    rewardGold: 560000,
    rewardRebirthShards: 380,
    modifiers: { bossDamagePct: 16, attackSpeedPct: 8, critDamagePct: 15 },
  },
  {
    id: 'ch_rb_awaken_5',
    title: 'Pack Awakener',
    description: 'Awaken 5 Companion Pets.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 5,
    rewardLabel: '+10% Pet Bond XP & +6% Pet Chance',
    rewardGold: 210000,
    rewardRebirthShards: 150,
    modifiers: { petBondXpPct: 10, petChancePct: 6 },
  },
  {
    id: 'ch_rb_awaken_15',
    title: 'Sovereign Menagerie',
    description: 'Awaken 15 Companion Pets.',
    category: 'rebirth',
    rebirthReq: 2,
    target: 15,
    rewardLabel: '+15% Pet Bond XP, +8% Global XP & +6% All DMG',
    rewardGold: 480000,
    rewardRebirthShards: 340,
    modifiers: { petBondXpPct: 15, globalXpPct: 8, damagePct: 6 },
  },
  {
    id: 'ch_rb_bond_10',
    title: 'Devoted Companions',
    description: 'Raise 10 Companion Pets to Max Bond Lv 10.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 10,
    rewardLabel: '+12% Egg Hatch Speed & +8% Double Loot',
    rewardGold: 310000,
    rewardRebirthShards: 220,
    modifiers: { eggHatchSpeedPct: 12, doublingPct: 8 },
  },
  {
    id: 'ch_rb_expeditions_50',
    title: 'Master Beastmaster',
    description: 'Complete 50 Beastcraft Expeditions.',
    category: 'rebirth',
    rebirthReq: 1,
    target: 50,
    rewardLabel: '+15% Pet Bond XP & +10% Gold',
    rewardGold: 250000,
    rewardRebirthShards: 180,
    modifiers: { petBondXpPct: 15, goldPct: 10 },
  },
  {
    id: 'ch_rb_overforge_25',
    title: 'Overforged Edge',
    description: 'Overforge any piece of gear to +25 in The Forge.',
    category: 'rebirth',
    rebirthReq: 2,
    target: 25,
    rewardLabel: '+10% All Damage & +3% DR',
    rewardGold: 350000,
    rewardRebirthShards: 240,
    modifiers: { damagePct: 10, damageReductionPct: 3 },
  },
  {
    id: 'ch_rb_overforge_30',
    title: 'Mythic Transcendence',
    description: 'Overforge any piece of gear to +30 in The Forge.',
    category: 'rebirth',
    rebirthReq: 10,
    target: 30,
    rewardLabel: '+15% All Damage, +5% DR & +12% Crit DMG',
    rewardGold: 950000,
    rewardRebirthShards: 650,
    modifiers: { damagePct: 15, damageReductionPct: 5, critDamagePct: 12 },
  },
  {
    id: 'ch_rb_eternal_15',
    title: 'Vault of Eternity',
    description: 'Discover 15 ∞ Eternal Artifacts across Rebirths.',
    category: 'rebirth',
    rebirthReq: 2,
    target: 15,
    rewardLabel: '+14% Global XP, +10% Drop Rate & +8% Double Loot',
    rewardGold: 520000,
    rewardRebirthShards: 350,
    modifiers: { globalXpPct: 14, dropRatePct: 10, doublingPct: 8 },
  },
  {
    id: 'ch_rb_pinnacle_3',
    title: 'Pinnacle Archivist',
    description: 'Discover 3 distinct ❖ Pinnacle Ultra-Uniques.',
    category: 'rebirth',
    rebirthReq: 2,
    target: 3,
    rewardLabel: '+18% Boss Damage, +10% All DMG & +10% Drop Rate',
    rewardGold: 750000,
    rewardRebirthShards: 500,
    modifiers: { bossDamagePct: 18, damagePct: 10, dropRatePct: 10 },
  },
  {
    id: 'ch_rb_dg_200',
    title: 'Abyssal Spire Climber',
    description: 'Reach Floor 200 in any Endless Dungeon.',
    category: 'rebirth',
    rebirthReq: 2,
    target: 200,
    rewardLabel: '+12% All Damage & +4% DR',
    rewardGold: 460000,
    rewardRebirthShards: 300,
    modifiers: { damagePct: 12, damageReductionPct: 4 },
  },
  {
    id: 'ch_rb_dg_300',
    title: 'Infinite Spire Monarch',
    description: 'Reach Floor 300 in any Endless Dungeon.',
    category: 'rebirth',
    rebirthReq: 4,
    target: 300,
    rewardLabel: '+16% All Damage, +5% DR & +12% Gold',
    rewardGold: 850000,
    rewardRebirthShards: 550,
    modifiers: { damagePct: 16, damageReductionPct: 5, goldPct: 12 },
  },
  {
    id: 'ch_rb_zone7_250',
    title: 'Thronebreaker Vanguard',
    description: 'Defeat 250 monsters from The Sundered Throne (Zone 7).',
    category: 'rebirth',
    rebirthReq: 1,
    target: 250,
    rewardLabel: '+10% All Damage & +8% Drop Rate',
    rewardGold: 280000,
    rewardRebirthShards: 180,
    modifiers: { damagePct: 10, dropRatePct: 8 },
  },
  {
    id: 'ch_rb_zone8_250',
    title: 'Crucible Conqueror',
    description: 'Defeat 250 titans from The Abyssal Crucible (Zone 8).',
    category: 'rebirth',
    rebirthReq: 3,
    target: 250,
    rewardLabel: '+15% All Damage, +10% Boss DMG & +10% Drop Rate',
    rewardGold: 620000,
    rewardRebirthShards: 420,
    modifiers: { damagePct: 15, bossDamagePct: 10, dropRatePct: 10 },
  },
];

export const CHALLENGES_BY_ID: Record<string, ChallengeDef> = Object.fromEntries(
  CHALLENGES.map((c) => [c.id, c]),
);

export function getChallengeProgress(state: GameState, ch: ChallengeDef): number {
  const cs = state.challengeStats ?? {};
  switch (ch.id) {
    case 'ch_streak_25': return Math.max(state.bestKillStreak ?? 0, state.killStreak ?? 0);
    case 'ch_dg_15':
    case 'ch_dg_40':
    case 'ch_dg_75':
    case 'ch_dg_150': return Math.max(0, ...Object.values(state.dungeonBestFloors ?? {}));
    case 'ch_core_bosses':
      return ['wb_kaelith', 'wb_vorgath', 'wb_morvane'].filter((id) => (state.bossKills[id] ?? 0) > 0).length;
    case 'ch_salvage_25':
    case 'ch_salvage_150':
    case 'ch_salvage_500': return state.totalItemsSalvaged ?? 0;
    case 'ch_refine_10':
    case 'ch_refine_20':
    case 'ch_rb_overforge_25':
    case 'ch_rb_overforge_30':
      return Math.max(cs.maxRefinementEver ?? 0, 0, ...Object.values(state.itemRefinement ?? {}));
    case 'ch_shiny_10':
    case 'ch_shiny_25': return (state.shinyFound ?? 0) + (state.eternalFound ?? 0);
    case 'ch_eternal_1':
    case 'ch_eternal_5': return state.eternalFound ?? 0;
    case 'ch_uniques_50':
    case 'ch_uniques_100':
      return (state.discoveredItems ?? []).filter((id) => id.startsWith('uniq_') || id.startsWith('shiny_uniq_') || id.startsWith('eternal_uniq_')).length;
    case 'ch_empower_30':
    case 'ch_empower_75':
      return Object.values(state.slotEmpowerLevels ?? {}).reduce((a, b) => a + (b ?? 0), 0);
    case 'ch_pinnacle_trio':
      return ['wb_malakor', 'wb_nyxara', 'wb_aurelion'].filter((id) => (state.bossKills[id] ?? 0) > 0).length;
    case 'ch_farm_100': return state.totalFarmHarvests ?? 0;
    case 'ch_bones_500': return state.bonesOffered ?? 0;
    case 'ch_pets_20': return (state.ownedPets ?? []).length;
    case 'ch_rb_5':
    case 'ch_rb_8':
    case 'ch_rb_10':
    case 'ch_rb_15':
    case 'ch_rb_20': return state.rebirthCount ?? 0;
    case 'ch_rb_wt3_kills': return cs.worldTier3PlusKills ?? 0;
    case 'ch_rb_wt5_kills': return cs.worldTier5Kills ?? 0;
    case 'ch_rb_boss_rush_std': return (state.personalRecords?.bossRushStandardBestMs ?? 0) > 0 ? 1 : 0;
    case 'ch_rb_boss_rush_apex': return (state.personalRecords?.bossRushApexBestMs ?? 0) > 0 ? 1 : 0;
    case 'ch_rb_awaken_5':
    case 'ch_rb_awaken_15': return (state.awakenedPets ?? []).length;
    case 'ch_rb_bond_10':
      return (state.ownedPets ?? []).filter((pid) => getPetBondInfo(state.petBondXp?.[pid] ?? 0).rank >= 10).length;
    case 'ch_rb_expeditions_50': return state.totalExpeditionsCompleted ?? 0;
    case 'ch_rb_eternal_15': return state.eternalFound ?? 0;
    case 'ch_rb_pinnacle_3':
      return new Set((state.discoveredItems ?? []).filter((id) => id.startsWith('pinnacle_'))).size;
    case 'ch_rb_dg_200':
    case 'ch_rb_dg_300': return Math.max(0, ...Object.values(state.dungeonBestFloors ?? {}));
    case 'ch_rb_zone7_250':
      return ZONE7_MONSTER_IDS.reduce((sum, id) => sum + (state.monsterKills?.[id] ?? 0), 0) + (cs.zone7DungeonKills ?? 0);
    case 'ch_rb_zone8_250':
      return ZONE8_MONSTER_IDS.reduce((sum, id) => sum + (state.monsterKills?.[id] ?? 0), 0) + (cs.zone8DungeonKills ?? 0);
    case 'ch_rb_ironclad_50': return cs.ironcladKills ?? 0;
    case 'ch_rb_glass_100': return cs.glassCannonKills ?? 0;
    case 'ch_rb_apex_50': return cs.apexKills ?? 0;
    case 'ch_rb_apex_boss': return cs.apexBossKills ?? 0;
    case 'ch_rb_ascetic_250': return cs.asceticActions ?? 0;
    case 'ch_rb_multi_trial': return cs.multiTrialKills ?? 0;
    case 'ch_rb_apex_trio':
      return ['wb_kaelor', 'wb_veyla', 'wb_thalor'].filter((id) => (state.bossKills[id] ?? 0) > 0).length;
    case 'ch_rb_triple_ascend': return state.rebirthCount ?? 0;
    case 'ch_lucky_5':
    case 'ch_lucky_25': return state.luckyDropsFound ?? 0;
    case 'ch_skilling_set_1': {
      const skIds = [
        'sk_thief_helm', 'sk_thief_body', 'sk_thief_legs', 'sk_thief_offhand',
        'sk_cook_helm', 'sk_cook_body', 'sk_cook_legs', 'sk_cook_offhand',
        'sk_farm_helm', 'sk_farm_body', 'sk_farm_legs', 'sk_farm_offhand',
        'sk_mine_helm', 'sk_mine_body', 'sk_mine_legs', 'sk_mine_offhand',
        'sk_wood_helm', 'sk_wood_body', 'sk_wood_legs', 'sk_wood_offhand',
        'sk_alch_helm', 'sk_alch_body', 'sk_alch_legs', 'sk_alch_offhand',
        'sk_hunt_helm', 'sk_hunt_body', 'sk_hunt_legs', 'sk_hunt_offhand',
      ];
      return skIds.filter((id) => state.discoveredItems?.includes(id)).length;
    }
    default: return 0;
  }
}
