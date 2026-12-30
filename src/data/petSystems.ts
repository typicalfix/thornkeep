import type { EggTierId, GameState, IncubatorSlotState, PetDef } from '../types/game';
import { getPetBondInfo } from './progressionSystems';

export const AWAKENED_PASSIVE_MULT = 1.25;
export const AWAKENED_SKILL_POWER_MULT = 1.3;
export const AWAKENED_SKILL_CD_MULT = 0.85;
export const AWAKENED_INACTIVE_AURA_MULT = 0.4;
export const EGG_WARM_REDUCTION_MULT = 0.65; // -35% remaining time
export const EGG_PITY_THRESHOLD = 2; // 2 consecutive duplicate hatches -> next hatch guaranteed unowned
export const EGG_UNOWNED_BIAS = 0.8; // 80% unowned-first hatch bias

export interface MysteryEggDef {
  id: EggTierId;
  name: string;
  shortLabel: string;
  rarity: 'rare' | 'epic' | 'mythic';
  hatchTimeMs: number;
  warmDustCost: number;
  exclusivePetIds: string[];
  dupeBondXp: number;
  dupeDust: number;
  dupeGold: number;
  color: string;
  spriteKey: string;
  sourceHint: string;
}

export const MYSTERY_EGGS: MysteryEggDef[] = [
  {
    id: 'egg_verdant',
    name: 'Verdant Mystery Egg',
    shortLabel: 'Verdant Egg',
    rarity: 'rare',
    hatchTimeMs: 15 * 60_000,
    warmDustCost: 40,
    exclusivePetIds: [
      'pet_bramble_sprite',
      'pet_brook_otter',
      'pet_fern_fawn',
      'pet_acorn_golem',
      'pet_dewdrop_frog',
      'pet_briar_badger',
    ],
    dupeBondXp: 600,
    dupeDust: 60,
    dupeGold: 2500,
    color: '#5ce09d',
    spriteKey: 'item_egg_verdant',
    sourceHint: 'Rare from Skilling, Farming & Wood/Crypt Chests',
  },
  {
    id: 'egg_ember',
    name: 'Ember Mystery Egg',
    shortLabel: 'Ember Egg',
    rarity: 'epic',
    hatchTimeMs: 45 * 60_000,
    warmDustCost: 120,
    exclusivePetIds: [
      'pet_ash_hound',
      'pet_pyre_beetle',
      'pet_cinder_lynx',
      'pet_magma_hermit',
      'pet_brimstone_ram',
      'pet_scorch_kestrel',
    ],
    dupeBondXp: 1250,
    dupeDust: 160,
    dupeGold: 10000,
    color: '#ff9966',
    spriteKey: 'item_egg_ember',
    sourceHint: 'Rare from Combat Zones & Ashen Chests',
  },
  {
    id: 'egg_astral',
    name: 'Astral Mystery Egg',
    shortLabel: 'Astral Egg',
    rarity: 'mythic',
    hatchTimeMs: 120 * 60_000,
    warmDustCost: 300,
    exclusivePetIds: [
      'pet_starlight_fox',
      'pet_nebula_wyrm',
      'pet_lunar_moth',
      'pet_comet_wolfpup',
      'pet_rift_nautilus',
      'pet_chrono_owlet',
    ],
    dupeBondXp: 2500,
    dupeDust: 400,
    dupeGold: 35000,
    color: '#c4a4fa',
    spriteKey: 'item_egg_astral',
    sourceHint: 'Rare from World Bosses, Guardians, Zone 7 & Void Chests',
  },
];

export const MYSTERY_EGGS_BY_ID: Record<EggTierId, MysteryEggDef> = Object.fromEntries(
  MYSTERY_EGGS.map((e) => [e.id, e]),
) as Record<EggTierId, MysteryEggDef>;

export interface EggHatchRollResult {
  petId: string | null;
  isDuplicate: boolean;
  pityTriggered: boolean;
}

export function rollEggHatch(
  state: Pick<GameState, 'ownedPets' | 'eggDupeStreak'>,
  eggDef: MysteryEggDef,
  allPets: PetDef[],
  rng: () => number,
): EggHatchRollResult {
  const owned = new Set(state.ownedPets ?? []);
  const unownedExclusive = eggDef.exclusivePetIds.filter((id) => !owned.has(id));
  const wildSource = eggDef.id === 'egg_verdant' ? 'skill' : eggDef.id === 'egg_ember' ? 'combat' : 'boss';
  const unownedWild = allPets
    .filter((p) => p.sourceType === wildSource && !owned.has(p.id))
    .map((p) => p.id);
  const fullExclusive = [...eggDef.exclusivePetIds];

  const streak = state.eggDupeStreak?.[eggDef.id] ?? 0;
  const hasAnyUnowned = unownedExclusive.length > 0 || unownedWild.length > 0;

  if (streak >= EGG_PITY_THRESHOLD && hasAnyUnowned) {
    const useExclusive = unownedExclusive.length > 0 && (unownedWild.length === 0 || rng() < 0.85);
    const pool = useExclusive ? unownedExclusive : unownedWild;
    return {
      petId: pool[Math.floor(rng() * pool.length) % pool.length],
      isDuplicate: false,
      pityTriggered: true,
    };
  }

  // 80% unowned-first bias when unowned pets remain
  if (hasAnyUnowned && rng() < EGG_UNOWNED_BIAS) {
    const useExclusive = unownedExclusive.length > 0 && (unownedWild.length === 0 || rng() < 0.75);
    const pool = useExclusive ? unownedExclusive : unownedWild;
    return {
      petId: pool[Math.floor(rng() * pool.length) % pool.length],
      isDuplicate: false,
      pityTriggered: false,
    };
  }

  // Remaining 20% rolls from full exclusive pool (can yield duplicate bonus when owned!)
  if (fullExclusive.length > 0) {
    const rolledId = fullExclusive[Math.floor(rng() * fullExclusive.length) % fullExclusive.length];
    if (!owned.has(rolledId)) {
      return { petId: rolledId, isDuplicate: false, pityTriggered: false };
    }
    return { petId: null, isDuplicate: true, pityTriggered: false };
  }

  return { petId: null, isDuplicate: true, pityTriggered: false };
}

export function createDefaultIncubatorSlots(): IncubatorSlotState[] {
  return [
    { slotIndex: 0, eggId: null, elapsedMs: 0, hatchTimeMs: 0, ready: false, warmed: false },
    { slotIndex: 1, eggId: null, elapsedMs: 0, hatchTimeMs: 0, ready: false, warmed: false },
    { slotIndex: 2, eggId: null, elapsedMs: 0, hatchTimeMs: 0, ready: false, warmed: false },
  ];
}

export function getUnlockedIncubatorSlotCount(state: GameState): number {
  let count = 1;
  if ((state.qolUpgrades?.qol_incubator_slot ?? 0) >= 1) count += 1;
  if ((state.rebirthCount ?? 0) >= 2) count += 1;
  return count;
}

export interface PetAwakeningCost {
  gold: number;
  dust: number;
  trophies: number;
  crystals: number;
}

export function getPetAwakeningCost(pet: PetDef): PetAwakeningCost {
  if (pet.sourceType === 'boss' || pet.sourceLabel.includes('Astral')) {
    return { gold: 300_000, dust: 800, trophies: 90, crystals: 10 };
  }
  if (pet.sourceType === 'combat' || pet.sourceLabel.includes('Ember')) {
    return { gold: 150_000, dust: 450, trophies: 60, crystals: 4 };
  }
  return { gold: 75_000, dust: 250, trophies: 35, crystals: 0 };
}

export function getItemTotalOwned(state: GameState, itemId: string): number {
  return (state.bank[itemId] ?? 0) + (state.inventory?.[itemId] ?? 0);
}

export function canAwakenPet(
  state: GameState,
  pet: PetDef,
): { ok: boolean; alreadyAwakened: boolean; owned: boolean; bondRank: number; cost: PetAwakeningCost; missing: string[] } {
  const owned = state.ownedPets.includes(pet.id);
  const alreadyAwakened = Boolean(state.awakenedPets?.includes(pet.id));
  const bondRank = getPetBondInfo(state.petBondXp?.[pet.id] ?? 0).rank;
  const cost = getPetAwakeningCost(pet);
  const missing: string[] = [];

  if (!owned) missing.push('Own this pet');
  if (alreadyAwakened) missing.push('Already Awakened');
  if (bondRank < 5) missing.push(`Bond Lv 5+ (now ${bondRank})`);
  if (state.gold < cost.gold) missing.push(`${cost.gold.toLocaleString()} Gold`);
  const dust = getItemTotalOwned(state, 'ess_ember_dust');
  if (dust < cost.dust) missing.push(`${cost.dust.toLocaleString()} Ember Dust`);
  if ((state.huntingTrophies ?? 0) < cost.trophies) missing.push(`${cost.trophies} Hunting Trophies`);
  if (cost.crystals > 0) {
    const crys = getItemTotalOwned(state, 'mat_void_crystal');
    if (crys < cost.crystals) missing.push(`${cost.crystals} Void Crystals`);
  }

  return { ok: missing.length === 0, alreadyAwakened, owned, bondRank, cost, missing };
}
