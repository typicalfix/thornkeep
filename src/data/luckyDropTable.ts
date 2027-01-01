import type { ComputedModifiers, GameState } from '../types/game';
import { ITEMS, toEternalId, toShinyId } from './items';
import { SKILLS } from './skills';

export type LuckyDropCategory = 'skilling' | 'relic' | 'cache' | 'jackpot';

export interface LuckyDropEntry {
  id: string;
  itemId?: string;
  label: string;
  category: LuckyDropCategory;
  min: number;
  max: number;
  weight: number;
  isJackpot?: boolean;
}

export const ARTISAN_THREAD_EXCHANGE_COST = 4;
export const SOVEREIGN_SCEPTER_THREAD_COST = 12;

export function getArtisanThreadCost(itemId: string): number {
  return itemId === 'sk_sovereign_scepter'
    ? SOVEREIGN_SCEPTER_THREAD_COST
    : ARTISAN_THREAD_EXCHANGE_COST;
}

export const SKILLING_SET_IDS = [
  'sk_cutpurse',
  'sk_hearthchef',
  'sk_verdant',
  'sk_forgewarden',
  'sk_wildwood',
  'sk_artisan',
  'sk_strider',
  'sk_beastmaster',
] as const;

export const SKILLING_PIECE_IDS: string[] = [
  // Cutpurse (Heisting)
  'sk_thief_helm', 'sk_thief_body', 'sk_thief_legs', 'sk_thief_offhand', 'sk_thief_weapon',
  // Hearthchef (Cooking)
  'sk_cook_helm', 'sk_cook_body', 'sk_cook_legs', 'sk_cook_offhand', 'sk_cook_weapon',
  // Verdant (Farming)
  'sk_farm_helm', 'sk_farm_body', 'sk_farm_legs', 'sk_farm_offhand', 'sk_farm_weapon',
  // Forgewarden (Mining/Smithing)
  'sk_mine_helm', 'sk_mine_body', 'sk_mine_legs', 'sk_mine_offhand', 'sk_mine_weapon',
  // Wildwood (Logging/Fishing)
  'sk_wood_helm', 'sk_wood_body', 'sk_wood_legs', 'sk_wood_offhand', 'sk_wood_weapon',
  // Arcane Artisan (Alchemy/Crafting/Bowcraft)
  'sk_alch_helm', 'sk_alch_body', 'sk_alch_legs', 'sk_alch_offhand', 'sk_alch_weapon',
  // Trailstrider (Hunting/Acrobatics)
  'sk_hunt_helm', 'sk_hunt_body', 'sk_hunt_legs', 'sk_hunt_offhand', 'sk_hunt_weapon',
  // Beastmaster (Beastcraft)
  'sk_beast_helm', 'sk_beast_body', 'sk_beast_legs', 'sk_beast_offhand', 'sk_beast_weapon',
];

export const LUCKY_RELIC_IDS = [
  'lucky_clover_charm',
  'lucky_fortune_signet',
  'lucky_wayfarer_cloak',
  'lucky_prism_orb',
] as const;

// Combined base weight = 1000:
//   28 Skilling Pieces = 580 (58%: helm/legs 22, body 20, offhand 18.857... -> rounded nicely: 22*7 + 22*7 + 20*7 + 18*7? Actually 580 total)
//   Let's use exact integer weights summing to 1000:
//   - 28 Skilling Pieces: 7 sets × (22 helm + 22 legs + 20 body + 19 offhand) = 7 × 83 = 581 (58.1%)
//   - 4 Upgrade/Treasure Caches: 75 + 45 + 65 + 54 = 239 (23.9%)
//   - 4 Lucky-Exclusive Relics: 36 + 34 + 30 + 30 = 130 (13.0%)
//   - 1 Prismatic Jackpot: 50 (5.0%) -> rolls a skilling piece or Lucky Relic directly as Emberforged (or Eternal at R1+!)
export const LUCKY_DROP_TABLE: LuckyDropEntry[] = [
  ...SKILLING_PIECE_IDS.map((id) => {
    const slot = ITEMS[id]?.slot;
    const weight = slot === 'weapon' ? 18 : slot === 'offhand' ? 19 : slot === 'body' ? 20 : 22;
    return {
      id: `lk_${id}`,
      itemId: id,
      label: ITEMS[id]?.name ?? id,
      category: 'skilling' as const,
      min: 1,
      max: 1,
      weight,
    };
  }),
  // Caches
  { id: 'lk_stones', itemId: 'mat_refine_stone', label: 'Refinement Stone Bundle', category: 'cache', min: 2, max: 4, weight: 75 },
  { id: 'lk_void_crystal', itemId: 'mat_void_crystal', label: 'Void Crystal Cache', category: 'cache', min: 1, max: 1, weight: 45 },
  { id: 'lk_chest_crypt', itemId: 'chest_crypt', label: 'Crypt Reliquary Cache', category: 'cache', min: 1, max: 1, weight: 65 },
  { id: 'lk_chest_ashen', itemId: 'chest_ashen', label: 'Ashen Warchest Cache', category: 'cache', min: 1, max: 1, weight: 54 },
  // Lucky-Exclusive Relics & Mythic Omni-Skilling Mainhand
  { id: 'lk_clover_charm', itemId: 'lucky_clover_charm', label: 'Clover Ember Charm', category: 'relic', min: 1, max: 1, weight: 30 },
  { id: 'lk_fortune_signet', itemId: 'lucky_fortune_signet', label: "Fortune's Signet", category: 'relic', min: 1, max: 1, weight: 36 },
  { id: 'lk_wayfarer_cloak', itemId: 'lucky_wayfarer_cloak', label: 'Cloak of Providence', category: 'relic', min: 1, max: 1, weight: 30 },
  { id: 'lk_prism_orb', itemId: 'lucky_prism_orb', label: 'Prism of Fortune', category: 'relic', min: 1, max: 1, weight: 34 },
  { id: 'lk_sovereign_scepter', itemId: 'sk_sovereign_scepter', label: "Sovereign Artisan's Scepter", category: 'relic', min: 1, max: 1, weight: 20 },
  // Prismatic Jackpot
  {
    id: 'lk_jackpot_prismatic',
    label: 'Prismatic Jackpot (Emberforged Skilling/Relic · ∞ Eternal at R1+)',
    category: 'jackpot',
    min: 1,
    max: 1,
    weight: 32,
    isJackpot: true,
  },
];

export const CHEST_LUCKY_TRIGGER_CHANCE: Record<string, number> = {
  chest_wood: 0.0115,
  chest_crypt: 0.0125,
  chest_ashen: 0.0135,
  chest_void: 0.0125,
};

/**
 * Monster Lucky Drop trigger chance (STRICTLY < 1.5%).
 * Normal: 0.85% base · Boss / Emberborn: 1.1% base · gently scaled by Drop Rate · hard cap 1.45%.
 */
export function getMonsterLuckyTriggerChance(
  mods: ComputedModifiers,
  isBoss = false,
  isEmberborn = false,
): number {
  const base = isBoss || isEmberborn ? 0.011 : 0.0085;
  const scaled = base * (1 + Math.max(0, mods.dropRateMult - 1) * 0.18);
  return Math.min(0.0145, Math.round(scaled * 10000) / 10000);
}

export function getChestLuckyTriggerChance(chestId: string): number {
  return Math.min(0.0145, CHEST_LUCKY_TRIGGER_CHANCE[chestId] ?? 0.008);
}

function ownsItemAnywhere(state: GameState, itemId: string): boolean {
  if ((state.bank[itemId] ?? 0) > 0) return true;
  if ((state.inventory?.[itemId] ?? 0) > 0) return true;
  if ((state.lootBox?.[itemId] ?? 0) > 0) return true;
  for (const eq of state.equipmentSets) {
    for (const v of Object.values(eq)) {
      if (v === itemId) return true;
    }
  }
  return false;
}

function isSkillingPieceMissing(state: GameState, itemId: string): boolean {
  if (state.discoveredItems?.includes(itemId)) return false;
  if (ownsItemAnywhere(state, itemId)) return false;
  if (ownsItemAnywhere(state, toShinyId(itemId))) return false;
  if (ownsItemAnywhere(state, toEternalId(itemId))) return false;
  return true;
}

export function canDropSkillingItemForState(
  state: Pick<GameState, 'skills'>,
  itemId: string | undefined | null,
): boolean {
  if (!itemId) return true;
  const item = ITEMS[itemId];
  if (!item || !item.isSkillingGear) return true;
  if (item.levelReq && item.skillReq) {
    return (state.skills?.[item.skillReq]?.level ?? 1) >= item.levelReq;
  }
  return true;
}

function effectiveEntryWeight(
  state: GameState,
  entry: LuckyDropEntry,
): { weight: number; biased: boolean; locked: boolean } {
  if (entry.itemId && !canDropSkillingItemForState(state, entry.itemId)) {
    return { weight: 0, biased: false, locked: true };
  }
  if (entry.category === 'skilling' && entry.itemId && isSkillingPieceMissing(state, entry.itemId)) {
    return { weight: entry.weight * 2.0, biased: true, locked: false };
  }
  return { weight: entry.weight, biased: false, locked: false };
}

export interface LuckyDropRollResult {
  itemId: string;
  qty: number;
  isJackpot: boolean;
  isEternal: boolean;
  isEmberforged: boolean;
  category: LuckyDropCategory;
}

export function rollLuckyDropTable(
  state: GameState,
  rng: () => number = Math.random,
): LuckyDropRollResult {
  const weighted = LUCKY_DROP_TABLE.map((entry) => ({
    entry,
    ...effectiveEntryWeight(state, entry),
  })).filter((w) => w.weight > 0);
  const totalW = weighted.reduce((sum, e) => sum + e.weight, 0);
  let roll = rng() * totalW;
  let picked = weighted[0].entry;
  for (const w of weighted) {
    roll -= w.weight;
    if (roll <= 0) {
      picked = w.entry;
      break;
    }
  }

  if (picked.isJackpot) {
    const pool = [
      ...SKILLING_PIECE_IDS.filter((id) => canDropSkillingItemForState(state, id)),
      ...LUCKY_RELIC_IDS,
    ];
    // Mild bias toward unowned skilling pieces on jackpot too
    const jWeights = pool.map((id) =>
      ITEMS[id]?.isSkillingGear && isSkillingPieceMissing(state, id) ? 2 : 1,
    );
    const jTotal = jWeights.reduce((a, b) => a + b, 0);
    let jr = rng() * jTotal;
    let baseId = pool[0];
    for (let i = 0; i < pool.length; i++) {
      jr -= jWeights[i];
      if (jr <= 0) {
        baseId = pool[i];
        break;
      }
    }
    const eternalId = toEternalId(baseId);
    const shinyId = toShinyId(baseId);
    const canEternal = state.rebirthCount >= 1 && Boolean(ITEMS[eternalId]);
    if (canEternal && rng() < 0.05) {
      return { itemId: eternalId, qty: 1, isJackpot: true, isEternal: true, isEmberforged: false, category: 'jackpot' };
    }
    const finalId = ITEMS[shinyId] ? shinyId : baseId;
    return { itemId: finalId, qty: 1, isJackpot: true, isEternal: false, isEmberforged: finalId === shinyId, category: 'jackpot' };
  }

  const qty = picked.max > picked.min ? picked.min + Math.floor(rng() * (picked.max - picked.min + 1)) : picked.min;
  return {
    itemId: picked.itemId!,
    qty,
    isJackpot: false,
    isEternal: false,
    isEmberforged: false,
    category: picked.category,
  };
}

export interface LuckyTableOddsRow {
  entry: LuckyDropEntry;
  basePct: number;
  effectivePct: number;
  biased: boolean;
  owned: boolean;
  locked: boolean;
  reqLabel?: string;
}

export function getLuckyTableOddsDisplay(state: GameState): LuckyTableOddsRow[] {
  const baseTotal = LUCKY_DROP_TABLE.reduce((s, e) => s + e.weight, 0);
  const effRows = LUCKY_DROP_TABLE.map((entry) => ({ entry, ...effectiveEntryWeight(state, entry) }));
  const effTotal = effRows.reduce((s, r) => s + r.weight, 0);
  return effRows.map(({ entry, weight, biased, locked }) => {
    const it = entry.itemId ? ITEMS[entry.itemId] : null;
    const reqLabel =
      locked && it?.skillReq && it?.levelReq
        ? `${SKILLS[it.skillReq]?.name ?? it.skillReq} Lv ${it.levelReq}`
        : undefined;
    return {
      entry,
      basePct: (entry.weight / baseTotal) * 100,
      effectivePct: locked || effTotal <= 0 ? 0 : (weight / effTotal) * 100,
      biased,
      owned: entry.itemId
        ? !isSkillingPieceMissing(state, entry.itemId) && entry.category === 'skilling'
          ? true
          : ownsItemAnywhere(state, entry.itemId) || (state.discoveredItems?.includes(entry.itemId) ?? false)
        : false,
      locked,
      reqLabel,
    };
  });
}
