import type { BossRushTier, CombatStyle, EliteAffixId, GameState } from '../types/game';

export interface EliteAffixDef {
  id: EliteAffixId;
  name: string;
  shortDesc: string;
  color: string;
  bg: string;
  border: string;
  icon: string;
}

export const ELITE_BASE_SPAWN_CHANCE = 0.035;
export const WANTED_CONTRACT_DURATION_MS = 30 * 60 * 1000;
export const WANTED_CONTRACT_MAX_MS = 2 * 60 * 60 * 1000;

export const ELITE_AFFIXES: EliteAffixDef[] = [
  {
    id: 'vampiric',
    name: 'Vampiric',
    shortDesc: 'Heals 10% of damage dealt to you',
    color: '#ff7c9c',
    bg: 'rgba(232,75,122,0.18)',
    border: 'rgba(232,75,122,0.55)',
    icon: '🩸',
  },
  {
    id: 'armored',
    name: 'Armored',
    shortDesc: '+18% Damage Reduction',
    color: '#cbd5e1',
    bg: 'rgba(148,163,184,0.18)',
    border: 'rgba(148,163,184,0.55)',
    icon: '🛡️',
  },
  {
    id: 'hasted',
    name: 'Hasted',
    shortDesc: 'Attacks 25% faster',
    color: '#7cf6ff',
    bg: 'rgba(86,214,240,0.18)',
    border: 'rgba(86,214,240,0.55)',
    icon: '⚡',
  },
  {
    id: 'voltaic',
    name: 'Voltaic',
    shortDesc: 'Every 3rd hit arcs for +25% bonus DMG',
    color: '#ffe07d',
    bg: 'rgba(242,204,118,0.18)',
    border: 'rgba(242,204,118,0.55)',
    icon: '🌩️',
  },
];

export const ELITE_AFFIXES_BY_ID: Record<EliteAffixId, EliteAffixDef> = Object.fromEntries(
  ELITE_AFFIXES.map((a) => [a.id, a]),
) as Record<EliteAffixId, EliteAffixDef>;

export function rollEliteAffixes(zoneIndex: number, rng: () => number): EliteAffixId[] {
  const pool: EliteAffixId[] = ['vampiric', 'armored', 'hasted', 'voltaic'];
  const twoChance = Math.min(0.75, 0.35 + Math.max(0, zoneIndex) * 0.06);
  const count = rng() < twoChance ? 2 : 1;
  const picked: EliteAffixId[] = [];
  const available = [...pool];
  for (let i = 0; i < count && available.length > 0; i++) {
    const idx = Math.floor(rng() * available.length) % available.length;
    picked.push(available[idx]);
    available.splice(idx, 1);
  }
  return picked;
}

export function getEliteBountyMarks(zoneIndex: number, affixCount: number, rng: () => number): number {
  const base = 4 + Math.max(0, zoneIndex) + (affixCount >= 2 ? 2 : 0);
  return Math.min(12, base + Math.floor(rng() * 3));
}

// ============ COMBAT STYLE PERKS (Mini Talent Row per Style — Rebirth-Safe!) ============
export interface CombatStylePerkDef {
  id: string;
  style: CombatStyle;
  tier: 1 | 2 | 3;
  name: string;
  levelReq: number;
  levelSkill: 'attack' | 'ranged' | 'magic';
  goldCost: number;
  emberDustCost: number;
  color: string;
  icon: string;
  shortTag: string;
  description: string;
}

export const COMBAT_STYLE_PERKS: CombatStylePerkDef[] = [
  // Melee (3)
  {
    id: 'melee_armor_sunder',
    style: 'melee',
    tier: 1,
    name: 'Armor Sunder',
    levelReq: 30,
    levelSkill: 'attack',
    goldCost: 15000,
    emberDustCost: 150,
    color: '#ff9666',
    icon: '🪓',
    shortTag: '-12% DR',
    description: 'Each Melee hit shreds 3% enemy DR (up to 4 stacks / -12% DR) with a shockwave crack.',
  },
  {
    id: 'melee_momentum',
    style: 'melee',
    tier: 2,
    name: 'Blade Momentum',
    levelReq: 60,
    levelSkill: 'attack',
    goldCost: 85000,
    emberDustCost: 450,
    color: '#ff7b52',
    icon: '⚔️',
    shortTag: '+16% ASPD',
    description: 'Consecutive Melee hits build +4% Attack Speed per stack (up to 4 stacks / +16%).',
  },
  {
    id: 'melee_executioner',
    style: 'melee',
    tier: 3,
    name: 'Executioner',
    levelReq: 90,
    levelSkill: 'attack',
    goldCost: 320000,
    emberDustCost: 1100,
    color: '#ff5268',
    icon: '💀',
    shortTag: '+25% Low HP',
    description: 'Melee strikes deal +25% damage to foes below 35% HP with twin crimson cross-slashes.',
  },

  // Ranged (3)
  {
    id: 'ranged_double_arrow',
    style: 'ranged',
    tier: 1,
    name: 'Twin Volley',
    levelReq: 30,
    levelSkill: 'ranged',
    goldCost: 15000,
    emberDustCost: 150,
    color: '#6ceaa3',
    icon: '🏹',
    shortTag: '20% ×2 Hit',
    description: '20% chance on Ranged attacks to loose a 2nd arrow dealing 65% damage.',
  },
  {
    id: 'ranged_hawkeye',
    style: 'ranged',
    tier: 2,
    name: 'Hawkeye Focus',
    levelReq: 60,
    levelSkill: 'ranged',
    goldCost: 85000,
    emberDustCost: 450,
    color: '#8df5b5',
    icon: '🎯',
    shortTag: '+10% Crit',
    description: 'Gain +10% Crit Chance and +20% Critical Damage while fighting with Ranged.',
  },
  {
    id: 'ranged_piercing',
    style: 'ranged',
    tier: 3,
    name: 'Armor-Piercing Shafts',
    levelReq: 90,
    levelSkill: 'ranged',
    goldCost: 320000,
    emberDustCost: 1100,
    color: '#4de0c5',
    icon: '📌',
    shortTag: 'Ignore 15% DR',
    description: 'Ranged shots pierce straight through 15% of the target’s Damage Reduction.',
  },

  // Magic (3)
  {
    id: 'magic_frost_chill',
    style: 'magic',
    tier: 1,
    name: 'Frost Chill',
    levelReq: 30,
    levelSkill: 'magic',
    goldCost: 15000,
    emberDustCost: 150,
    color: '#7cf6ff',
    icon: '❄️',
    shortTag: '24% Slow',
    description: '24% chance on Magic hits to chill the enemy, slowing their next attack by 20%.',
  },
  {
    id: 'magic_chain_arc',
    style: 'magic',
    tier: 2,
    name: 'Chain Arc',
    levelReq: 60,
    levelSkill: 'magic',
    goldCost: 85000,
    emberDustCost: 450,
    color: '#c29eff',
    icon: '⚡',
    shortTag: 'Every 4th Cast',
    description: 'Every 4th Magic cast unleashes a crackling Chain Arc for +60% armor-piercing damage.',
  },
  {
    id: 'magic_astral_siphon',
    style: 'magic',
    tier: 3,
    name: 'Astral Siphon',
    levelReq: 90,
    levelSkill: 'magic',
    goldCost: 320000,
    emberDustCost: 1100,
    color: '#ffe29a',
    icon: '✨',
    shortTag: 'Crit Heal+Surge',
    description: 'Magic crits restore 2.5% Max HP and grant +25% bonus Battle Surge charge.',
  },
];

export const COMBAT_STYLE_PERKS_BY_ID: Record<string, CombatStylePerkDef> = Object.fromEntries(
  COMBAT_STYLE_PERKS.map((p) => [p.id, p]),
);

export function hasStylePerk(state: Pick<GameState, 'unlockedStylePerks'>, perkId: string): boolean {
  return Boolean(state.unlockedStylePerks?.includes(perkId));
}

export function canUnlockStylePerk(
  state: Pick<GameState, 'skills' | 'gold' | 'bank' | 'inventory' | 'unlockedStylePerks'>,
  perk: CombatStylePerkDef,
): { ok: boolean; reason?: string; ownedDust: number } {
  const ownedDust = (state.bank['ess_ember_dust'] ?? 0) + (state.inventory?.['ess_ember_dust'] ?? 0);
  if (hasStylePerk(state, perk.id)) return { ok: false, reason: 'Already unlocked', ownedDust };
  const skillLv = state.skills[perk.levelSkill]?.level ?? 1;
  if (skillLv < perk.levelReq) {
    return {
      ok: false,
      reason: `Requires ${perk.levelSkill === 'attack' ? 'Attack' : perk.levelSkill === 'ranged' ? 'Ranged' : 'Magic'} Lv ${perk.levelReq}`,
      ownedDust,
    };
  }
  if (state.gold < perk.goldCost) {
    return { ok: false, reason: `Need ${perk.goldCost.toLocaleString()}g`, ownedDust };
  }
  if (ownedDust < perk.emberDustCost) {
    return { ok: false, reason: `Need ${perk.emberDustCost.toLocaleString()} Ember Dust`, ownedDust };
  }
  return { ok: true, ownedDust };
}

// ============ BOSS RUSH GAUNTLET (Single Food/Potion Run!) ============
export interface BossRushTierDef {
  id: BossRushTier;
  name: string;
  subtitle: string;
  rebirthReq: number;
  bossIds: string[];
  waveSeals: number[];
  clearBonusSeals: number;
  color: string;
}

export const BOSS_RUSH_TIERS: Record<BossRushTier, BossRushTierDef> = {
  standard: {
    id: 'standard',
    name: 'Standard Rush',
    subtitle: 'Bosses 1–6 · Open Pre-Rebirth',
    rebirthReq: 0,
    bossIds: ['wb_kaelith', 'wb_vorgath', 'wb_morvane', 'wb_serath', 'wb_azhurak', 'wb_solarys'],
    waveSeals: [1, 1, 2, 2, 3, 3],
    clearBonusSeals: 4,
    color: '#f2cc76',
  },
  apex: {
    id: 'apex',
    name: 'Full Apex Rush',
    subtitle: 'All 12 World Bosses · R1+ Sovereign Trial',
    rebirthReq: 1,
    bossIds: [
      'wb_kaelith',
      'wb_vorgath',
      'wb_morvane',
      'wb_serath',
      'wb_azhurak',
      'wb_solarys',
      'wb_kaelor',
      'wb_veyla',
      'wb_thalor',
      'wb_malakor',
      'wb_nyxara',
      'wb_aurelion',
    ],
    waveSeals: [1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8],
    clearBonusSeals: 12,
    color: '#ff8cc6',
  },
};

export interface BossRushMilestoneDef {
  wave: number;
  title: string;
  seals: number;
  items: Array<{ itemId: string; qty: number }>;
  rewardLabel: string;
}

export const BOSS_RUSH_MILESTONES: BossRushMilestoneDef[] = [
  {
    wave: 3,
    title: 'Challenger of the Keep',
    seals: 2,
    items: [
      { itemId: 'chest_ashen', qty: 2 },
      { itemId: 'mat_refine_stone', qty: 4 },
    ],
    rewardLabel: '2× Ashen Chest, 4× Refine Stones, +2 Seals',
  },
  {
    wave: 6,
    title: 'Gauntlet Conqueror',
    seals: 5,
    items: [
      { itemId: 'chest_void', qty: 3 },
      { itemId: 'mat_void_crystal', qty: 6 },
    ],
    rewardLabel: '3× Void Chest, 6× Void Crystals, +5 Seals',
  },
  {
    wave: 9,
    title: 'Sovereign Breaker',
    seals: 8,
    items: [
      { itemId: 'chest_void', qty: 4 },
      { itemId: 'egg_astral', qty: 1 },
    ],
    rewardLabel: '4× Void Chest, 1× Astral Egg, +8 Seals',
  },
  {
    wave: 12,
    title: 'Apex Immortal',
    seals: 15,
    items: [
      { itemId: 'chest_void', qty: 6 },
      { itemId: 'egg_astral', qty: 2 },
      { itemId: 'mat_void_crystal', qty: 15 },
    ],
    rewardLabel: '6× Void Chest, 2× Astral Eggs, 15× Void Crystals, +15 Seals',
  },
];
