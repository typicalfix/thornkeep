import type { BeastExpeditionId, BeastExpeditionSlot, GameState, ItemDef } from '../types/game';
import { getPetBondInfo } from './progressionSystems';

export const BEASTCRAFT_SUPPORT_PET_LEVEL = 75;
export const SUPPORT_PET_BASE_MULT = 0.7;
export const SUPPORT_PET_AWAKENED_MULT = 0.8;
export const EGG_SHARDS_PER_EGG = 20;

/** Lightweight Beastcraft unlock check (no progressionUnlocks import, avoids circular deps). */
export function isBeastcraftUnlocked(state: GameState): boolean {
  if (state.settings?.showAllLockedContent) return true;
  if ((state.rebirthCount ?? 0) >= 1) return true;
  if ((state.skills?.beastcraft?.level ?? 1) >= 2) return true;
  if ((state.skills?.hunting?.level ?? 1) >= 20) return true;
  const total =
    state.metaTotalLevel ||
    Object.values(state.skills ?? {}).reduce((s, sk) => s + (sk?.level ?? 1), 0);
  return total >= 150;
}

/** Expedition speed (Sanctuary Expansion +15%/rank, Turbo 1.5×) — applied ONCE to the duration at dispatch. */
export function getExpeditionSpeedMult(state: GameState): number {
  const rank = state.qolUpgrades?.qol_beast_sanctuary ?? 0;
  const turbo = state.gameMode === 'turbo' ? 1.5 : 1;
  return (1 + rank * 0.15) * turbo;
}

export function getExpeditionDurationMs(state: GameState, baseMs: number): number {
  return Math.max(60_000, Math.round(baseMs / getExpeditionSpeedMult(state)));
}

/** Sorts pet IDs so non-maxed pets come first, ascending by Bond XP (lowest Bond first). */
export function sortPetsByLowestBond(state: GameState, petIds: string[]): string[] {
  return [...petIds].sort((a, b) => {
    const xpA = state.petBondXp?.[a] ?? 0;
    const xpB = state.petBondXp?.[b] ?? 0;
    const maxA = getPetBondInfo(xpA).rank >= 10 ? 1 : 0;
    const maxB = getPetBondInfo(xpB).rank >= 10 ? 1 : 0;
    if (maxA !== maxB) return maxA - maxB;
    return xpA - xpB;
  });
}

/** Picks the lowest-Bond owned pet not currently busy on another expedition slot. */
export function pickLowestBondAvailablePet(
  state: GameState,
  excludeSlotIndex?: number,
): string | null {
  const busy = new Set<string>();
  if (Array.isArray(state.beastExpeditions)) {
    for (let i = 0; i < state.beastExpeditions.length; i++) {
      if (i === excludeSlotIndex) continue;
      const sl = state.beastExpeditions[i];
      if (sl?.missionId && sl.petId) busy.add(sl.petId);
    }
  }
  const available = (state.ownedPets ?? []).filter((pid) => !busy.has(pid));
  if (available.length === 0) return null;
  return sortPetsByLowestBond(state, available)[0] ?? null;
}

/** Returns the highest-level Beast Expedition unlocked at the player's current Beastcraft level. */
export function getHighestUnlockedExpeditionId(state: GameState): BeastExpeditionId {
  const lv = state.skills?.beastcraft?.level ?? 1;
  let best: BeastExpeditionId = 'exp_woods';
  let bestReq = 0;
  for (const m of BEAST_EXPEDITIONS) {
    if (lv >= m.levelReq && m.levelReq >= bestReq) {
      best = m.id;
      bestReq = m.levelReq;
    }
  }
  return best;
}

export const BEAST_BAIT_BY_ACTION: Record<string, { itemId: string; label: string }> = {
  bc_hare: { itemId: 'fish_raw_shrimp', label: 'Raw Minnow' },
  bc_wolf: { itemId: 'mat_wolf_hide', label: 'Wolf Pelt' },
  bc_stag: { itemId: 'crop_turnip', label: 'Gloom Turnip' },
  bc_boar: { itemId: 'fish_raw_salmon', label: 'Raw Salmon' },
  bc_drake: { itemId: 'bone_wyrm', label: 'Wyrm Bone' },
  bc_gryphon: { itemId: 'crop_spiritfruit', label: 'Spiritfruit' },
  bc_voidhound: { itemId: 'fish_raw_manta', label: 'Raw Starlight Manta' },
  bc_astral_wyrm: { itemId: 'fish_raw_leviathan', label: 'Raw Void Leviathan' },
};

export interface PetTreatDef {
  id: 'treat_herb' | 'treat_feast' | 'treat_astral';
  name: string;
  rarity: ItemDef['rarity'];
  levelReq: number;
  bondXp: number;
  beastcraftXp: number;
  spriteKey: string;
  description: string;
  inputs: Array<{ itemId: string; qty: number }>;
}

export const PET_TREATS: PetTreatDef[] = [
  {
    id: 'treat_herb',
    name: 'Herb-Baked Biscuit',
    rarity: 'common',
    levelReq: 1,
    bondXp: 60,
    beastcraftXp: 10,
    spriteKey: 'item_treat_herb',
    description: 'Feed any owned pet for +60 Bond XP (+10 Beastcraft XP).',
    inputs: [
      { itemId: 'fish_raw_shrimp', qty: 2 },
      { itemId: 'herb_moonleaf', qty: 1 },
    ],
  },
  {
    id: 'treat_feast',
    name: "Hunter's Feast Treat",
    rarity: 'rare',
    levelReq: 35,
    bondXp: 220,
    beastcraftXp: 30,
    spriteKey: 'item_treat_feast',
    description: 'Feed any owned pet for +220 Bond XP (+30 Beastcraft XP).',
    inputs: [
      { itemId: 'fish_raw_salmon', qty: 2 },
      { itemId: 'mat_wolf_hide', qty: 1 },
      { itemId: 'crop_sunberry', qty: 1 },
    ],
  },
  {
    id: 'treat_astral',
    name: 'Astral Starlight Treat',
    rarity: 'epic',
    levelReq: 75,
    bondXp: 650,
    beastcraftXp: 80,
    spriteKey: 'item_treat_astral',
    description: 'Feed any owned pet for +650 Bond XP (+80 Beastcraft XP).',
    inputs: [
      { itemId: 'fish_raw_manta', qty: 1 },
      { itemId: 'herb_voidshade', qty: 1 },
      { itemId: 'ess_ember_dust', qty: 15 },
    ],
  },
];

export const PET_TREATS_BY_ID: Record<string, PetTreatDef> = Object.fromEntries(
  PET_TREATS.map((t) => [t.id, t]),
);

export interface EggShardRecipe {
  shardId: 'shard_verdant' | 'shard_ember' | 'shard_astral';
  eggId: 'egg_verdant' | 'egg_ember' | 'egg_astral';
  label: string;
  cost: number;
  color: string;
  spriteKey: string;
  eggSpriteKey: string;
}

export const EGG_SHARD_RECIPES: EggShardRecipe[] = [
  {
    shardId: 'shard_verdant',
    eggId: 'egg_verdant',
    label: 'Verdant Mystery Egg',
    cost: EGG_SHARDS_PER_EGG,
    color: '#5ce09d',
    spriteKey: 'item_shard_verdant',
    eggSpriteKey: 'item_egg_verdant',
  },
  {
    shardId: 'shard_ember',
    eggId: 'egg_ember',
    label: 'Ember Mystery Egg',
    cost: EGG_SHARDS_PER_EGG,
    color: '#ff9966',
    spriteKey: 'item_shard_ember',
    eggSpriteKey: 'item_egg_ember',
  },
  {
    shardId: 'shard_astral',
    eggId: 'egg_astral',
    label: 'Astral Mystery Egg',
    cost: EGG_SHARDS_PER_EGG,
    color: '#c4a4fa',
    spriteKey: 'item_shard_astral',
    eggSpriteKey: 'item_egg_astral',
  },
];

export interface BeastExpeditionDef {
  id: BeastExpeditionId;
  name: string;
  description: string;
  levelReq: number;
  durationMs: number;
  beastcraftXp: number;
  goldMin: number;
  goldMax: number;
  bondXpForPet: number;
  guaranteedRewards: Array<{ itemId: string; min: number; max: number }>;
  bonusRewards: Array<{ itemId: string; min: number; max: number; chance: number }>;
  trophiesMin: number;
  trophiesMax: number;
  color: string;
}

export const BEAST_EXPEDITIONS: BeastExpeditionDef[] = [
  {
    id: 'exp_woods',
    name: 'Whispering Trail',
    description: 'Short forage for Herb Biscuits, the odd Verdant Egg Shard, and woodland seeds.',
    levelReq: 1,
    durationMs: 15 * 60_000,
    beastcraftXp: 450,
    goldMin: 400,
    goldMax: 850,
    bondXpForPet: 350,
    guaranteedRewards: [
      { itemId: 'treat_herb', min: 1, max: 2 },
    ],
    bonusRewards: [
      { itemId: 'shard_verdant', min: 1, max: 1, chance: 0.6 },
      { itemId: 'seed_turnip', min: 2, max: 4, chance: 0.55 },
      { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.25 },
      { itemId: 'egg_verdant', min: 1, max: 1, chance: 0.01 },
    ],
    trophiesMin: 0,
    trophiesMax: 0,
    color: '#5ce09d',
  },
  {
    id: 'exp_crypts',
    name: 'Crypt Hollows',
    description: 'Deeper expedition recovering Feast Treats, Verdant/Ember Shards, and Refine Stones.',
    levelReq: 25,
    durationMs: 35 * 60_000,
    beastcraftXp: 1350,
    goldMin: 1500,
    goldMax: 2800,
    bondXpForPet: 650,
    guaranteedRewards: [
      { itemId: 'shard_verdant', min: 1, max: 2 },
      { itemId: 'treat_feast', min: 1, max: 2 },
    ],
    bonusRewards: [
      { itemId: 'shard_ember', min: 1, max: 2, chance: 0.6 },
      { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.45 },
      { itemId: 'egg_ember', min: 1, max: 1, chance: 0.01 },
    ],
    trophiesMin: 1,
    trophiesMax: 2,
    color: '#7cc2f5',
  },
  {
    id: 'exp_citadel',
    name: 'Ashen Caldera',
    description: 'Perilous fiery trek yielding Ember Shards, Void Crystals, and Feast Treats.',
    levelReq: 55,
    durationMs: 60 * 60_000,
    beastcraftXp: 3200,
    goldMin: 4000,
    goldMax: 7500,
    bondXpForPet: 1100,
    guaranteedRewards: [
      { itemId: 'shard_ember', min: 2, max: 3 },
      { itemId: 'treat_feast', min: 1, max: 2 },
    ],
    bonusRewards: [
      { itemId: 'shard_astral', min: 1, max: 1, chance: 0.5 },
      { itemId: 'mat_refine_stone', min: 2, max: 3, chance: 0.6 },
      { itemId: 'mat_void_crystal', min: 1, max: 1, chance: 0.25 },
      { itemId: 'egg_ember', min: 1, max: 1, chance: 0.012 },
    ],
    trophiesMin: 1,
    trophiesMax: 3,
    color: '#ff9966',
  },
  {
    id: 'exp_astral',
    name: 'Astral Rift',
    description: 'Mythic expedition into starlight rifts for Astral Egg Shards & Starlight Treats.',
    levelReq: 80,
    durationMs: 120 * 60_000,
    beastcraftXp: 8500,
    goldMin: 12000,
    goldMax: 22000,
    bondXpForPet: 1800,
    guaranteedRewards: [
      { itemId: 'shard_astral', min: 1, max: 2 },
      { itemId: 'treat_astral', min: 1, max: 2 },
    ],
    bonusRewards: [
      { itemId: 'mat_void_crystal', min: 1, max: 2, chance: 0.5 },
      { itemId: 'mat_refine_stone', min: 3, max: 5, chance: 0.7 },
      { itemId: 'egg_astral', min: 1, max: 1, chance: 0.01 },
    ],
    trophiesMin: 2,
    trophiesMax: 5,
    color: '#c4a4fa',
  },
];

export const BEAST_EXPEDITIONS_BY_ID: Record<BeastExpeditionId, BeastExpeditionDef> = Object.fromEntries(
  BEAST_EXPEDITIONS.map((e) => [e.id, e]),
) as Record<BeastExpeditionId, BeastExpeditionDef>;

export function createDefaultBeastExpeditions(): BeastExpeditionSlot[] {
  return [
    { slotIndex: 0, missionId: null, petId: null, elapsedMs: 0, durationMs: 0, ready: false },
    { slotIndex: 1, missionId: null, petId: null, elapsedMs: 0, durationMs: 0, ready: false },
    { slotIndex: 2, missionId: null, petId: null, elapsedMs: 0, durationMs: 0, ready: false },
  ];
}

export function getUnlockedBeastExpeditionSlots(state: GameState): number {
  const bcLv = state.skills.beastcraft?.level ?? 1;
  let slots = 1;
  if (bcLv >= 40 || (state.qolUpgrades?.qol_beast_sanctuary ?? 0) >= 1) slots += 1;
  if (bcLv >= 80 || (state.rebirthCount ?? 0) >= 1 || (state.qolUpgrades?.qol_beast_sanctuary ?? 0) >= 2) slots += 1;
  return Math.min(3, slots);
}

export function getBeastcraftPassiveBonus(level: number): {
  petChancePct: number;
  eggHatchSpeedPct: number;
  petBondXpPct: number;
  masterActiveMult: number;
  masterAuraBonus: number;
} {
  const lv = Math.max(1, Math.min(100, Math.floor(level)));
  const scaled = lv >= 100 ? 100 : lv - 1;
  return {
    petChancePct: Math.round(scaled * 0.21 * 100) / 100,
    eggHatchSpeedPct: Math.round(scaled * 0.4 * 100) / 100,
    petBondXpPct: Math.round(scaled * 0.3 * 100) / 100,
    masterActiveMult: lv >= 100 ? 1.25 : 1.0,
    masterAuraBonus: lv >= 100 ? 0.15 : 0,
  };
}
