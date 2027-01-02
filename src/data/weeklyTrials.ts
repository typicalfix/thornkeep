import type {
  CombatStyle,
  ModifierBundle,
  MonsterDef,
  WeeklyTrialModifierId,
} from '../types/game';

export type WeeklyTrialTierId = 'bronze' | 'silver' | 'gold';

export interface WeeklyTrialDef {
  id: WeeklyTrialModifierId;
  name: string;
  subtitle: string;
  description: string;
  accentColor: string;
  icon: string;
  playerMods: ModifierBundle;
  requiredStyle?: CombatStyle;
  disableCombatFood?: boolean;
  lifestealCapOverride?: number;
  enemyHitMult?: number;
  enemyIntervalMult?: number;
  specialCooldownMult?: number;
}

export interface WeeklyTrialRewardDef {
  tier: WeeklyTrialTierId;
  label: string;
  waveIndex: number;
  combatLevel: number;
  seals: number;
  items: Array<{ itemId: string; qty: number }>;
  summary: string;
}

export const WEEKLY_TRIALS: WeeklyTrialDef[] = [
  {
    id: 'glass_cannon',
    name: 'Glass Cannon Crucible',
    subtitle: '2× Damage Dealt · 2× Incoming Damage',
    description: 'Both sides hit devastatingly hard. Burst down each wave before your defenses crack!',
    accentColor: '#ff7a8a',
    icon: '💥',
    playerMods: { damagePct: 100 },
    enemyHitMult: 2.0,
  },
  {
    id: 'archery_only',
    name: 'Galewind Marksman',
    subtitle: 'Archery +35% DMG / +15% ASPD · Others -80%',
    description: 'Swap to Loadout #2 (Archery). Non-Archery strikes deal 80% less damage.',
    accentColor: '#58d68d',
    icon: '🏹',
    playerMods: { rangedDamagePct: 35, attackSpeedPct: 15 },
    requiredStyle: 'ranged',
  },
  {
    id: 'sorcery_only',
    name: 'Astral Conclave',
    subtitle: 'Sorcery +35% DMG / +15% Crit · Others -80%',
    description: 'Swap to Loadout #3 (Sorcery). Non-Sorcery strikes deal 80% less damage.',
    accentColor: '#b88aff',
    icon: '✨',
    playerMods: { magicDamagePct: 35, critChancePct: 15 },
    requiredStyle: 'magic',
  },
  {
    id: 'melee_only',
    name: 'Iron Vanguard Duel',
    subtitle: 'Melee +35% DMG / +10% DR · Others -80%',
    description: 'Swap to Loadout #1 (Melee). Non-Melee strikes deal 80% less damage.',
    accentColor: '#f0826b',
    icon: '⚔️',
    playerMods: { meleeDamagePct: 35, damageReductionPct: 10 },
    requiredStyle: 'melee',
  },
  {
    id: 'vampiric_no_food',
    name: 'Crimson Thirst',
    subtitle: 'No Food · +14% Lifesteal & +20% Max HP',
    description: 'Healing food is sealed away. Survive purely through boosted Lifesteal (cap 22%).',
    accentColor: '#ff5278',
    icon: '🩸',
    playerMods: { lifestealPct: 14, maxHpPct: 20 },
    disableCombatFood: true,
    lifestealCapOverride: 22,
  },
  {
    id: 'speed_blitz',
    name: 'Chrono Blitz',
    subtitle: '+45% ASPD / -30% Special CD · Foes +25% Speed',
    description: 'High-tempo sprint where both hero and guardian strike at blinding pace.',
    accentColor: '#7cf6ff',
    icon: '⚡',
    playerMods: { attackSpeedPct: 45 },
    enemyIntervalMult: 0.75,
    specialCooldownMult: 0.7,
  },
];

export const WEEKLY_TRIALS_BY_ID: Record<WeeklyTrialModifierId, WeeklyTrialDef> = Object.fromEntries(
  WEEKLY_TRIALS.map((t) => [t.id, t]),
) as Record<WeeklyTrialModifierId, WeeklyTrialDef>;

export const WEEKLY_TRIAL_REWARDS: WeeklyTrialRewardDef[] = [
  {
    tier: 'bronze',
    label: 'Bronze',
    waveIndex: 0,
    combatLevel: 42,
    seals: 3,
    items: [
      { itemId: 'map_weathered', qty: 1 },
      { itemId: 'jewel_ruby_2', qty: 1 },
    ],
    summary: '+3 Seals · 1× Weathered Map · 1× Cut Crimson Jewel',
  },
  {
    tier: 'silver',
    label: 'Silver',
    waveIndex: 1,
    combatLevel: 78,
    seals: 5,
    items: [
      { itemId: 'map_gilded', qty: 1 },
      { itemId: 'jewel_aegis_2', qty: 1 },
    ],
    summary: '+5 Seals · 1× Gilded Map · 1× Cut Aegis Jewel',
  },
  {
    tier: 'gold',
    label: 'Gold',
    waveIndex: 2,
    combatLevel: 105,
    seals: 8,
    items: [
      { itemId: 'map_abyssal', qty: 1 },
      { itemId: 'jewel_void_3', qty: 1 },
    ],
    summary: '+8 Seals · 1× Abyssal Map · 1× Radiant Sovereign Jewel',
  },
];

const WEEK_MS = 7 * 24 * 3600_000;
const EPOCH_MONDAY_MS = Date.UTC(2026, 0, 5, 0, 0, 0); // Monday 2026-01-05 00:00 UTC

export function getWeeklyTrialClock(nowMs = Date.now()): {
  weekIndex: number;
  weekKey: string;
  resetsInMs: number;
} {
  const diff = Math.max(0, nowMs - EPOCH_MONDAY_MS);
  const weekIndex = Math.floor(diff / WEEK_MS);
  const weekStart = EPOCH_MONDAY_MS + weekIndex * WEEK_MS;
  const d = new Date(weekStart);
  const weekKey = d.toISOString().slice(0, 10);
  const resetsInMs = Math.max(0, weekStart + WEEK_MS - nowMs);
  return { weekIndex, weekKey, resetsInMs };
}

export function getActiveWeeklyTrial(nowMs = Date.now()): {
  trial: WeeklyTrialDef;
  weekIndex: number;
  weekKey: string;
  resetsInMs: number;
} {
  const clock = getWeeklyTrialClock(nowMs);
  const trial = WEEKLY_TRIALS[clock.weekIndex % WEEKLY_TRIALS.length];
  return { trial, ...clock };
}

const WAVE_TEMPLATES: Array<{
  title: string;
  hp: number;
  attack: number;
  strength: number;
  defence: number;
  accuracy: number;
  maxHit: number;
  intervalMs: number;
  dr: number;
  xp: number;
  spriteKey: string;
  spriteFilter?: string;
}> = [
  {
    title: 'Bronze Arbiter',
    hp: 3_600,
    attack: 44,
    strength: 42,
    defence: 36,
    accuracy: 118,
    maxHit: 48,
    intervalMs: 2_350,
    dr: 8,
    xp: 650,
    spriteKey: 'zb_ossian',
    spriteFilter: 'sepia(0.55) hue-rotate(-10deg) saturate(1.4)',
  },
  {
    title: 'Silver Sentinel',
    hp: 14_500,
    attack: 82,
    strength: 80,
    defence: 68,
    accuracy: 260,
    maxHit: 105,
    intervalMs: 2_150,
    dr: 14,
    xp: 2_200,
    spriteKey: 'zb_glacius',
    spriteFilter: 'saturate(1.25) brightness(1.08)',
  },
  {
    title: 'Gold Sovereign',
    hp: 42_000,
    attack: 118,
    strength: 116,
    defence: 104,
    accuracy: 430,
    maxHit: 195,
    intervalMs: 1_950,
    dr: 20,
    xp: 6_500,
    spriteKey: 'zb_seraphiel',
    spriteFilter: 'sepia(0.35) hue-rotate(15deg) saturate(2.0) brightness(1.16)',
  },
];

export function buildWeeklyTrialEnemy(trial: WeeklyTrialDef, waveIdx: number): MonsterDef {
  const safeIdx = Math.max(0, Math.min(2, waveIdx));
  const tpl = WAVE_TEMPLATES[safeIdx];
  const reward = WEEKLY_TRIAL_REWARDS[safeIdx];
  const styleOrder: CombatStyle[] =
    trial.requiredStyle === 'ranged'
      ? ['magic', 'magic', 'ranged']
      : trial.requiredStyle === 'magic'
        ? ['melee', 'melee', 'magic']
        : trial.requiredStyle === 'melee'
          ? ['ranged', 'ranged', 'melee']
          : ['melee', 'ranged', 'magic'];
  const style = styleOrder[safeIdx];
  return {
    id: `wt_${trial.id}_w${safeIdx}`,
    name: `${tpl.title} (${reward.label})`,
    zoneId: 'zone_sanctum',
    style,
    combatLevel: reward.combatLevel,
    maxHp: tpl.hp,
    attack: tpl.attack,
    strength: tpl.strength,
    defence: tpl.defence,
    accuracy: tpl.accuracy,
    maxHit: tpl.maxHit,
    attackIntervalMs: tpl.intervalMs,
    damageReduction: tpl.dr,
    goldMin: 0,
    goldMax: 0,
    xpReward: tpl.xp,
    spriteKey: tpl.spriteKey,
    spriteFilter: tpl.spriteFilter,
    isBoss: true,
    isGuardian: true,
    drops: [],
  };
}
