import type { EggTierId, GameState, IncubatorSlotState, PetDef } from '../types/game';
import { getPetBondInfo } from './progressionSystems';

export const AWAKENED_PASSIVE_MULT = 1.25;
export const AWAKENED_SKILL_POWER_MULT = 1.3;
export const AWAKENED_SKILL_CD_MULT = 0.85;
export const AWAKENED_INACTIVE_AURA_MULT = 0.4;
export const EGG_WARM_REDUCTION_MULT = 0.65; // -35% remaining time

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
    exclusivePetIds: ['pet_bramble_sprite', 'pet_brook_otter'],
    dupeBondXp: 600,
    dupeDust: 60,
    dupeGold: 2500,
    color: '#5ce09d',
    spriteKey: 'item_egg_verdant',
    sourceHint: 'Skilling & Bandit/Crypt Chests',
  },
  {
    id: 'egg_ember',
    name: 'Ember Mystery Egg',
    shortLabel: 'Ember Egg',
    rarity: 'epic',
    hatchTimeMs: 45 * 60_000,
    warmDustCost: 120,
    exclusivePetIds: ['pet_ash_hound', 'pet_pyre_beetle'],
    dupeBondXp: 1250,
    dupeDust: 160,
    dupeGold: 10000,
    color: '#ff9966',
    spriteKey: 'item_egg_ember',
    sourceHint: 'Combat Zones & Ashen Chests',
  },
  {
    id: 'egg_astral',
    name: 'Astral Mystery Egg',
    shortLabel: 'Astral Egg',
    rarity: 'mythic',
    hatchTimeMs: 120 * 60_000,
    warmDustCost: 300,
    exclusivePetIds: ['pet_starlight_fox', 'pet_nebula_wyrm'],
    dupeBondXp: 2500,
    dupeDust: 400,
    dupeGold: 35000,
    color: '#c4a4fa',
    spriteKey: 'item_egg_astral',
    sourceHint: 'World Bosses, Dungeons & Void Chests',
  },
];

export const MYSTERY_EGGS_BY_ID: Record<EggTierId, MysteryEggDef> = Object.fromEntries(
  MYSTERY_EGGS.map((e) => [e.id, e]),
) as Record<EggTierId, MysteryEggDef>;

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
  if (!owned) missing.push('Pet not owned');
  if (alreadyAwakened) missing.push('Already Awakened');
  if (bondRank < 10) missing.push(`Bond Lv ${bondRank}/10`);
  if ((state.gold ?? 0) < cost.gold) missing.push(`${cost.gold.toLocaleString()}g`);
  if (getItemTotalOwned(state, 'ess_ember_dust') < cost.dust) missing.push(`${cost.dust} Ember Dust`);
  if ((state.huntingTrophies ?? 0) < cost.trophies) missing.push(`${cost.trophies} Trophies`);
  if (cost.crystals > 0 && getItemTotalOwned(state, 'mat_void_crystal') < cost.crystals) {
    missing.push(`${cost.crystals} Void Crystals`);
  }
  return { ok: missing.length === 0, alreadyAwakened, owned, bondRank, cost, missing };
}
