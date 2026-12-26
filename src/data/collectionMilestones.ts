import type { GameState, ModifierBundle } from '../types/game';
import { ALL_MONSTERS, WORLD_BOSSES } from './combat';
import { ITEMS } from './items';

export interface CollectionMilestoneDef {
  id: string;
  entriesRequired: number;
  name: string;
  label: string;
  modifiers: ModifierBundle;
}

export const COLLECTION_MILESTONES: CollectionMilestoneDef[] = [
  {
    id: 'col_1',
    entriesRequired: 15,
    name: 'Apprentice Archivist',
    label: '+3% Global XP & +4% Gold',
    modifiers: { globalXpPct: 3, goldPct: 4 },
  },
  {
    id: 'col_2',
    entriesRequired: 35,
    name: 'Field Chronicler',
    label: '+4% Drop Rate & +3% All Damage',
    modifiers: { dropRatePct: 4, damagePct: 3 },
  },
  {
    id: 'col_3',
    entriesRequired: 60,
    name: 'Relic Seeker',
    label: '+4% Global XP, +3% Crit Chance & +30 Max HP',
    modifiers: { globalXpPct: 4, critChancePct: 3, maxHpFlat: 30 },
  },
  {
    id: 'col_4',
    entriesRequired: 95,
    name: 'Seasoned Collector',
    label: '+5% Drop Rate, +5% Gold & +3% Preservation',
    modifiers: { dropRatePct: 5, goldPct: 5, preservationPct: 3 },
  },
  {
    id: 'col_5',
    entriesRequired: 135,
    name: 'Vault Keeper',
    label: '+4% All Damage, +4% Double Loot & +5% Pet Chance',
    modifiers: { damagePct: 4, doublingPct: 4, petChancePct: 5 },
  },
  {
    id: 'col_6',
    entriesRequired: 180,
    name: 'Lorewarden',
    label: '+5% Global XP, +4% Attack Speed & +3% DR',
    modifiers: { globalXpPct: 5, attackSpeedPct: 4, damageReductionPct: 3 },
  },
  {
    id: 'col_7',
    entriesRequired: 230,
    name: 'Master Curator',
    label: '+6% Drop Rate, +6% Gold & +60 Max HP',
    modifiers: { dropRatePct: 6, goldPct: 6, maxHpFlat: 60 },
  },
  {
    id: 'col_8',
    entriesRequired: 290,
    name: 'Mythic Archivist',
    label: '+6% All Damage, +6% Crit Damage & +8% Pet Chance',
    modifiers: { damagePct: 6, critDamagePct: 6, petChancePct: 8 },
  },
  {
    id: 'col_9',
    entriesRequired: 360,
    name: 'Realm Completionist',
    label: '+6% Global XP, +6% Double Loot & +3% Lifesteal',
    modifiers: { globalXpPct: 6, doublingPct: 6, lifestealPct: 3 },
  },
  {
    id: 'col_10',
    entriesRequired: 450,
    name: 'Sovereign of the Codex',
    label: '+10% All Damage, +10% Drop Rate, +10% Global XP & +10% Gold',
    modifiers: { damagePct: 10, dropRatePct: 10, globalXpPct: 10, goldPct: 10 },
  },
];

export function getCollectionLogScore(state: GameState): number {
  let score = 0;
  for (const id of state.discoveredItems ?? []) {
    if (ITEMS[id]) score += 1;
  }
  for (const m of ALL_MONSTERS) {
    if (!m.isBoss && (state.monsterKills?.[m.id] ?? 0) > 0) score += 1;
  }
  for (const wb of WORLD_BOSSES) {
    if ((state.bossKills?.[wb.monsterId] ?? 0) > 0 || (state.bossKills?.[wb.id] ?? 0) > 0 || state.bossFirstCleared?.[wb.id]) {
      score += 1;
    }
  }
  score += (state.ownedPets ?? []).length;
  return score;
}

export function getUnlockedCollectionMilestones(state: GameState): CollectionMilestoneDef[] {
  const score = getCollectionLogScore(state);
  return COLLECTION_MILESTONES.filter((m) => score >= m.entriesRequired);
}

export function getNextCollectionMilestone(state: GameState): CollectionMilestoneDef | null {
  const score = getCollectionLogScore(state);
  return COLLECTION_MILESTONES.find((m) => score < m.entriesRequired) ?? null;
}
