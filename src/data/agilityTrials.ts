import type { AgilityStance, ShrineBlessing } from '../types/game';
import { applyDynamicAgilityTrialUnlocks } from '../engine/progressionCurve';

export interface AgilityTrialDef {
  id: string;
  name: string;
  description: string;
  levelReq: number;
  baseIntervalMs: number;
  xpReward: number;
  goldMin: number;
  goldMax: number;
  chestId: string;
  chestChance: number;
  spriteKey: string;
}

export const AGILITY_TRIALS: AgilityTrialDef[] = [
  {
    id: 'trial_rooftops',
    name: 'Lantern Rooftops',
    description: 'Leap rain-slicked eaves across the outer market district.',
    levelReq: 1,
    baseIntervalMs: 2200,
    xpReward: 34,
    goldMin: 7,
    goldMax: 15,
    chestId: 'chest_wood',
    chestChance: 0.005,
    spriteKey: 'skill_agility',
  },
  {
    id: 'trial_catacombs',
    name: 'Catacomb Hurdles',
    description: 'Vault collapsing sarcophagi and dodge sweeping scythes.',
    levelReq: 15,
    baseIntervalMs: 2500,
    xpReward: 82,
    goldMin: 22,
    goldMax: 46,
    chestId: 'chest_wood',
    chestChance: 0.006,
    spriteKey: 'mon_skeleton_warrior',
  },
  {
    id: 'trial_gale_canyon',
    name: 'Gale Canyon Run',
    description: 'Sprint crumbling wind bridges spanning the emerald abyss.',
    levelReq: 35,
    baseIntervalMs: 2800,
    xpReward: 165,
    goldMin: 58,
    goldMax: 115,
    chestId: 'chest_crypt',
    chestChance: 0.0065,
    spriteKey: 'skill_agility',
  },
  {
    id: 'trial_ashen_vault',
    name: 'Ashen Vault Heist',
    description: 'Thread molten laser-vents and steal gilded war-relics.',
    levelReq: 55,
    baseIntervalMs: 3100,
    xpReward: 372,
    goldMin: 168,
    goldMax: 330,
    chestId: 'chest_ashen',
    chestChance: 0.007,
    spriteKey: 'item_chest',
  },
  {
    id: 'trial_dreadspire',
    name: 'Dreadspire Ascent',
    description: 'Scale freezing chains battered by wyvern downdrafts.',
    levelReq: 75,
    baseIntervalMs: 3400,
    xpReward: 672,
    goldMin: 372,
    goldMax: 708,
    chestId: 'chest_ashen',
    chestChance: 0.008,
    spriteKey: 'mon_dread_wyvern',
  },
  {
    id: 'trial_eclipse_rift',
    name: 'Eclipse Rift Dash',
    description: 'Chain gravity-defying blinks across shattered starlight.',
    levelReq: 90,
    baseIntervalMs: 3700,
    xpReward: 1128,
    goldMin: 744,
    goldMax: 1416,
    chestId: 'chest_void',
    chestChance: 0.009,
    spriteKey: 'mon_void_stalker',
  },
];

export const AGILITY_TRIALS_BY_ID: Record<string, AgilityTrialDef> = Object.fromEntries(
  AGILITY_TRIALS.map((t) => [t.id, t]),
);

export const STANCE_CONFIG: Record<
  AgilityStance,
  {
    label: string;
    successChance: number;
    rewardMult: number;
    lootMult: number;
    hpLossPct: number;
    color: string;
    desc: string;
  }
> = {
  safe: {
    label: 'Safe',
    successChance: 0.95,
    rewardMult: 1.0,
    lootMult: 0.9,
    hpLossPct: 0.03,
    color: '#5ce09d',
    desc: '95% base (60% at Lv 90) · Mild trap risk (3% HP) · Steady XP & combo',
  },
  balanced: {
    label: 'Balanced',
    successChance: 0.86,
    rewardMult: 1.45,
    lootMult: 1.3,
    hpLossPct: 0.08,
    color: '#7cc2f5',
    desc: '86% base (51% at Lv 90) · +45% XP/Gold · +30% chests (8% HP trap)',
  },
  reckless: {
    label: 'Reckless',
    successChance: 0.70,
    rewardMult: 2.25,
    lootMult: 2.1,
    hpLossPct: 0.16,
    color: '#f27c8b',
    desc: '70% base (35% at Lv 90) · +125% XP/Gold · 2.1× chests + Stones (16% HP trap)',
  },
};

export const LEGACY_AGILITY_TRIAL_LEVEL_REQS: Record<string, number> = Object.fromEntries(
  AGILITY_TRIALS.map((t) => [t.id, t.levelReq]),
);
export const AGILITY_PROGRESSION_REPORT = applyDynamicAgilityTrialUnlocks(
  AGILITY_TRIALS,
  STANCE_CONFIG.balanced,
);

export const SHRINE_BLESSINGS: Array<Omit<ShrineBlessing, 'remainingMs'>> = [
  { id: 'gold', name: 'Midas Shrine', label: '+40% Gold', durationMs: 45_000, modifiers: { goldPct: 40 } },
  { id: 'haste', name: 'Zephyr Shrine', label: '-18% Interval & +12% ASPD', durationMs: 45_000, modifiers: { intervalReductionPct: 18, attackSpeedPct: 12 } },
  { id: 'luck', name: 'Fortune Shrine', label: '+35% Drop Rate & +15% Double', durationMs: 45_000, modifiers: { dropRatePct: 35, doublingPct: 15 } },
  { id: 'power', name: 'Valor Shrine', label: '+25% All Damage & +8% Crit', durationMs: 45_000, modifiers: { damagePct: 25, critChancePct: 8 } },
  { id: 'xp', name: 'Sage Shrine', label: '+30% Global XP', durationMs: 45_000, modifiers: { globalXpPct: 30 } },
];
