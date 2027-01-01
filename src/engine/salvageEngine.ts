import { ITEMS, toEternalId, toShinyId } from '../data/items';
import { getAvailableBankMap, getAvailableInventoryMap } from './wornStorage';
import type {
  AutoFilterMode,
  AutoLootRules,
  GameState,
  ItemDef,
  Rarity,
} from '../types/game';

export const ALL_RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];

export const DISASSEMBLE_ACTION_PREFIX = 'salvage_item:';
export const AUTO_DISASSEMBLE_SPARE_ACTION_ID = 'salvage_auto_spare';

export function parseDisassembleActionId(actionId: string | undefined | null): string | null {
  if (!actionId || !actionId.startsWith(DISASSEMBLE_ACTION_PREFIX)) return null;
  const itemId = actionId.slice(DISASSEMBLE_ACTION_PREFIX.length);
  return itemId.length > 0 ? itemId : null;
}

export const EMBER_DUST_ID = 'ess_ember_dust';
export const SALVAGE_ESSENCE_IDS = [EMBER_DUST_ID] as const;

export const RARITY_SALVAGE_HINT: Record<Rarity, string> = {
  common: 'Ember Dust · 5% Refine Stone · small Gold',
  uncommon: 'More Ember Dust · 12% Refine Stone · small Gold',
  rare: 'Rich Ember Dust · 25% Refine Stone · small Gold',
  epic: 'Dense Ember Dust · 45% Refine Stone (6% Void Crystal Lv 80+)',
  legendary: 'High Ember Dust · 75% 1–2 Refine Stones · 15% Void Crystal',
  mythic: 'Massive Ember Dust · 2–3 Refine Stones · 35% Void Crystal',
};

const RARITY_ORDER: Record<Rarity, number> = {
  common: 0,
  uncommon: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  mythic: 5,
};

export const ONE_TIME_BOUNTY_GEAR_IDS: ReadonlySet<string> = new Set([
  'bounty_helm',
  'bounty_helm_imbued',
  'bounty_cloak',
  'bounty_signet',
  'slayer_ward_shield',
  'miasma_amulet',
]);

function isEligibleAutoSpare(state: GameState, itemId: string): boolean {
  if (state.lockedItems?.[itemId]) return false;
  const item = ITEMS[itemId];
  if (!isSalvageableItem(item)) return false;
  if (
    item.isShiny ||
    item.isEternal ||
    item.isPinnacle ||
    item.isSkillingGear ||
    item.isLuckyRelic ||
    item.uniqueDropFrom ||
    ONE_TIME_BOUNTY_GEAR_IDS.has(item.id) ||
    item.kind === 'tool' ||
    item.rarity === 'mythic' ||
    item.rarity === 'legendary'
  ) {
    return false;
  }
  return true;
}

export function findNextSpareGearToDisassemble(state: GameState): string | null {
  const candidates = new Set<string>();
  for (const [id, q] of Object.entries(getAvailableInventoryMap(state))) {
    if (q > 0 && isEligibleAutoSpare(state, id)) candidates.add(id);
  }
  for (const [id, q] of Object.entries(getAvailableBankMap(state))) {
    if (q > 0 && isEligibleAutoSpare(state, id)) candidates.add(id);
  }
  if (candidates.size === 0) return null;
  const sorted = Array.from(candidates).sort((a, b) => {
    const ia = ITEMS[a];
    const ib = ITEMS[b];
    return (
      RARITY_ORDER[ia.rarity] - RARITY_ORDER[ib.rarity] ||
      (ia.levelReq ?? 0) - (ib.levelReq ?? 0) ||
      ia.name.localeCompare(ib.name)
    );
  });
  return sorted[0];
}

export function countSpareGearToDisassemble(state: GameState): number {
  let total = 0;
  for (const [id, q] of Object.entries(getAvailableInventoryMap(state))) {
    if (q > 0 && isEligibleAutoSpare(state, id)) total += q;
  }
  for (const [id, q] of Object.entries(getAvailableBankMap(state))) {
    if (q > 0 && isEligibleAutoSpare(state, id)) total += q;
  }
  return total;
}

export interface SalvageMaterialEstimate {
  itemId: string;
  min: number;
  max: number;
  chance: number; // fractional probability for +1 above min when max > min, or chance to drop when min === 0
  expected: number;
  isUpgradeMat?: boolean;
}

export interface SalvagePreview {
  materials: SalvageMaterialEstimate[];
  upgradeMats: SalvageMaterialEstimate[];
  goldExpected: number;
  xpPerItem: number;
  disassembleIntervalMs: number;
  fallbackItemId: string;
  artisanThreads: number;
}

export interface SalvageRollResult {
  items: Record<string, number>;
  gold: number;
  xpBase: number;
  threads: number;
}

export function createDefaultAutoLootRules(): AutoLootRules {
  return {
    autoSellEnabled: false,
    autoSalvageEnabled: false,
    gearByRarity: {
      common: 'keep',
      uncommon: 'keep',
      rare: 'keep',
      epic: 'keep',
      legendary: 'keep',
      mythic: 'keep',
    },
    normalIfUpgradedOwned: 'keep',
    protectShiny: true,
    protectUnique: true,
    protectUndiscovered: true,
    protectTools: true,
    applyToCraftedGear: false,
    itemOverrides: {},
  };
}

function hasAnyCopy(state: GameState, itemId: string): boolean {
  if ((state.bank[itemId] ?? 0) > 0) return true;
  if ((state.inventory?.[itemId] ?? 0) > 0) return true;
  for (const eq of state.equipmentSets) {
    for (const v of Object.values(eq)) {
      if (v === itemId) return true;
    }
  }
  return false;
}

export function ownsEternalVariant(state: GameState, baseItemId: string): boolean {
  const eternalId = toEternalId(baseItemId);
  return Boolean(ITEMS[eternalId]) && hasAnyCopy(state, eternalId);
}

export function ownsShinyOrEternalVariant(state: GameState, baseItemId: string): boolean {
  const shinyId = toShinyId(baseItemId);
  if (ITEMS[shinyId] && hasAnyCopy(state, shinyId)) return true;
  return ownsEternalVariant(state, baseItemId);
}

export function isSalvageableItem(item: ItemDef | null | undefined): boolean {
  if (!item) return false;
  if (!item.slot) return false;
  if (item.kind === 'potion') return false;
  if (item.stats?.isSkillcape || item.stats?.isMaxCape) return false;
  return true;
}

function makeMaterialEstimate(itemId: string, expected: number, isUpgradeMat = false): SalvageMaterialEstimate {
  const safeExp = Math.max(0, expected);
  const min = Math.floor(safeExp);
  const frac = safeExp - min;
  const max = frac > 1e-6 ? min + 1 : min;
  return { itemId, min, max, chance: frac, expected: safeExp, isUpgradeMat };
}

function rarityYieldMult(rarity: Rarity): number {
  switch (rarity) {
    case 'mythic': return 4.8;
    case 'legendary': return 3.2;
    case 'epic': return 2.25;
    case 'rare': return 1.65;
    case 'uncommon': return 1.25;
    default: return 1.0;
  }
}

function rarityXpMult(rarity: Rarity): number {
  switch (rarity) {
    case 'mythic': return 3.8;
    case 'legendary': return 2.8;
    case 'epic': return 2.1;
    case 'rare': return 1.6;
    case 'uncommon': return 1.25;
    default: return 1.0;
  }
}

function rarityDisassembleMs(rarity: Rarity): number {
  switch (rarity) {
    case 'mythic': return 2600;
    case 'legendary': return 2400;
    case 'epic': return 2200;
    case 'rare': return 2000;
    case 'uncommon': return 1800;
    default: return 1600;
  }
}

/**
 * Computes Salvaging yields for an equipment item.
 * ANTI-EXPLOIT INVARIANT: Salvaging ONLY ever returns universal Ember Dust
 * (`ess_ember_dust`), Upgrade Mats (`mat_refine_stone`, `mat_void_crystal`),
 * small Gold, and Artisan Threads (for Skilling Gear).
 * It NEVER returns raw bars, ores, hides, logs, herbs, or gems.
 */
export function getSalvagePreview(
  itemId: string,
  salvageMasteryRank = 0,
  extraMatPct = 0,
  extraUpgradeChance = 0,
): SalvagePreview {
  const item = ITEMS[itemId];
  if (!item || !isSalvageableItem(item)) {
    return {
      materials: [],
      upgradeMats: [],
      goldExpected: 0,
      xpPerItem: 0,
      disassembleIntervalMs: 1600,
      fallbackItemId: EMBER_DUST_ID,
      artisanThreads: 0,
    };
  }

  const mastery = Math.max(0, Math.min(3, Math.floor(salvageMasteryRank)));
  const lv = Math.max(1, item.levelReq ?? 1);
  const isUniqueNonPin = Boolean(item.uniqueDropFrom && !item.isPinnacle);
  const variantMult =
    (isUniqueNonPin ? 2.0 : item.uniqueDropFrom ? 1.35 : 1) *
    (item.isShiny ? 1.5 : 1) *
    (item.isEternal ? 2.0 : 1);
  const yieldMult = (1 + mastery * 0.1 + Math.max(0, extraMatPct) / 100) * rarityYieldMult(item.rarity) * variantMult;

  const dustExpected = Math.max(1, (1.4 + lv * 0.16) * yieldMult);
  const materials: SalvageMaterialEstimate[] = [
    makeMaterialEstimate(EMBER_DUST_ID, dustExpected, false),
  ];
  const fallbackItemId = EMBER_DUST_ID;

  // Upgrade materials (Refinement Stones & Void Crystals)
  const upgradeMats: SalvageMaterialEstimate[] = [];
  const masteryBonus = mastery * 0.05 + Math.max(0, extraUpgradeChance);

  if (item.isEternal) {
    upgradeMats.push({
      itemId: 'mat_refine_stone',
      min: 3,
      max: 5,
      chance: 1,
      expected: 4,
      isUpgradeMat: true,
    });
    upgradeMats.push({
      itemId: 'mat_void_crystal',
      min: 0,
      max: 1,
      chance: Math.min(0.95, 0.60 + masteryBonus),
      expected: Math.min(0.95, 0.60 + masteryBonus),
      isUpgradeMat: true,
    });
  } else if (item.rarity === 'mythic') {
    const extraStone = isUniqueNonPin ? 1 : 0;
    upgradeMats.push({
      itemId: 'mat_refine_stone',
      min: 2 + extraStone,
      max: 3 + extraStone,
      chance: isUniqueNonPin ? 0.85 : 0.5,
      expected: (isUniqueNonPin ? 2.85 : 2.5) + extraStone,
      isUpgradeMat: true,
    });
    const vcChance = Math.min(0.95, (isUniqueNonPin ? 0.50 : 0.35) + masteryBonus);
    upgradeMats.push({
      itemId: 'mat_void_crystal',
      min: 0,
      max: 1,
      chance: vcChance,
      expected: vcChance,
      isUpgradeMat: true,
    });
  } else if (item.rarity === 'legendary') {
    const baseStoneChance = 0.75 + masteryBonus + (isUniqueNonPin ? 0.35 : item.uniqueDropFrom ? 0.20 : 0) + (item.isShiny ? 0.25 : 0);
    if (baseStoneChance >= 1) {
      const extraChance = Math.min(0.95, (isUniqueNonPin ? 0.55 : 0.35) + (baseStoneChance - 1) * 0.6);
      upgradeMats.push({
        itemId: 'mat_refine_stone',
        min: 1 + (isUniqueNonPin ? 1 : 0),
        max: 2 + (isUniqueNonPin ? 1 : 0),
        chance: extraChance,
        expected: 1 + (isUniqueNonPin ? 1 : 0) + extraChance,
        isUpgradeMat: true,
      });
    } else {
      const dropChance = Math.min(0.98, Math.max(0.75, baseStoneChance));
      upgradeMats.push({
        itemId: 'mat_refine_stone',
        min: 0,
        max: 2,
        chance: dropChance,
        expected: dropChance * 1.35,
        isUpgradeMat: true,
      });
    }
    const vcChance = Math.min(0.9, 0.15 + mastery * 0.03 + Math.max(0, extraUpgradeChance) * 0.5);
    upgradeMats.push({
      itemId: 'mat_void_crystal',
      min: 0,
      max: 1,
      chance: vcChance,
      expected: vcChance,
      isUpgradeMat: true,
    });
  } else {
    const baseByRarity: Record<string, number> = {
      common: 0.05,
      uncommon: 0.12,
      rare: 0.25,
      epic: 0.45,
    };
    const totalStoneChance =
      (baseByRarity[item.rarity] ?? 0.05) +
      masteryBonus +
      (isUniqueNonPin ? 0.35 : item.uniqueDropFrom ? 0.20 : 0) +
      (item.isShiny ? 0.25 : 0);

    if (totalStoneChance > 1.0) {
      const overflow = Math.min(0.95, totalStoneChance - 1.0);
      upgradeMats.push({
        itemId: 'mat_refine_stone',
        min: 1,
        max: 2,
        chance: overflow,
        expected: 1 + overflow,
        isUpgradeMat: true,
      });
    } else {
      upgradeMats.push({
        itemId: 'mat_refine_stone',
        min: 0,
        max: 1,
        chance: totalStoneChance,
        expected: totalStoneChance,
        isUpgradeMat: true,
      });
    }

    if (item.rarity === 'epic' && lv >= 80) {
      const vcChance = Math.min(0.6, 0.06 + mastery * 0.02 + Math.max(0, extraUpgradeChance) * 0.4);
      upgradeMats.push({
        itemId: 'mat_void_crystal',
        min: 0,
        max: 1,
        chance: vcChance,
        expected: vcChance,
        isUpgradeMat: true,
      });
    }
  }

  // Small coin refund (~12% of sell value so pure selling remains best for raw Gold)
  const goldExpected = Math.max(5, Math.floor(item.value * 0.12));

  // Base Salvaging XP (100% granted by active Disassembly Queue; 40% by Instant/Auto-Salvage)
  const xpPerItem = Math.max(
    18,
    Math.round((18 + lv * 3.8) * rarityXpMult(item.rarity) * (item.isShiny ? 1.5 : 1) * (item.isEternal ? 2.0 : 1)),
  );

  return {
    materials,
    upgradeMats,
    goldExpected,
    xpPerItem,
    disassembleIntervalMs: rarityDisassembleMs(item.rarity),
    fallbackItemId,
    artisanThreads: item.isSkillingGear ? 1 : 0,
  };
}

function rollEstimateOnce(est: SalvageMaterialEstimate, rng: () => number): number {
  if (est.itemId === 'mat_refine_stone' && est.min === 0 && est.max === 2) {
    return rng() < est.chance ? (rng() < 0.35 ? 2 : 1) : 0;
  }
  if (est.isUpgradeMat && est.max > est.min + 1) {
    return est.min + Math.floor(rng() * (est.max - est.min + 1));
  }
  return est.min + (est.chance > 0 && rng() < est.chance ? 1 : 0);
}

export function rollSalvageOutput(
  itemId: string,
  qty: number,
  salvageMasteryRank = 0,
  rng: () => number = Math.random,
  extraMatPct = 0,
  extraUpgradeChance = 0,
): Record<string, number> {
  const count = Math.floor(qty);
  const out: Record<string, number> = {};
  if (count <= 0) return out;
  const preview = getSalvagePreview(itemId, salvageMasteryRank, extraMatPct, extraUpgradeChance);
  if (preview.materials.length === 0 && preview.upgradeMats.length === 0) return out;

  const directRolls = Math.min(count, 200);
  const remainder = count - directRolls;

  for (let i = 0; i < directRolls; i++) {
    let gainedAnyMat = false;
    for (const est of preview.materials) {
      const q = rollEstimateOnce(est, rng);
      if (q > 0) {
        out[est.itemId] = (out[est.itemId] ?? 0) + q;
        gainedAnyMat = true;
      }
    }
    for (const est of preview.upgradeMats) {
      const q = rollEstimateOnce(est, rng);
      if (q > 0) {
        out[est.itemId] = (out[est.itemId] ?? 0) + q;
      }
    }
    // Never leave empty-handed — always falls back to an Essence, NEVER a raw bar/ore/log/hide/herb!
    if (!gainedAnyMat) {
      out[preview.fallbackItemId] = (out[preview.fallbackItemId] ?? 0) + 1;
    }
  }

  if (remainder > 0) {
    let scaledAnyMat = false;
    for (const est of preview.materials) {
      const q = Math.floor(est.expected * remainder + (rng() < (est.expected * remainder) % 1 ? 1 : 0));
      if (q > 0) {
        out[est.itemId] = (out[est.itemId] ?? 0) + q;
        scaledAnyMat = true;
      }
    }
    for (const est of preview.upgradeMats) {
      const expTotal = est.expected * remainder;
      const q = Math.floor(expTotal + (rng() < expTotal % 1 ? 1 : 0));
      if (q > 0) {
        out[est.itemId] = (out[est.itemId] ?? 0) + q;
      }
    }
    if (!scaledAnyMat) {
      out[preview.fallbackItemId] = (out[preview.fallbackItemId] ?? 0) + remainder;
    }
  }

  return out;
}

export function rollSalvageResult(
  itemId: string,
  qty: number,
  salvageMasteryRank = 0,
  rng: () => number = Math.random,
  extraMatPct = 0,
  extraUpgradeChance = 0,
): SalvageRollResult {
  const count = Math.floor(qty);
  if (count <= 0) return { items: {}, gold: 0, xpBase: 0, threads: 0 };
  const preview = getSalvagePreview(itemId, salvageMasteryRank, extraMatPct, extraUpgradeChance);
  const items = rollSalvageOutput(itemId, count, salvageMasteryRank, rng, extraMatPct, extraUpgradeChance);
  return {
    items,
    gold: preview.goldExpected * count,
    xpBase: preview.xpPerItem * count,
    threads: preview.artisanThreads * count,
  };
}

export function formatSalvagePreviewLines(
  itemId: string,
  salvageMasteryRank = 0,
  extraMatPct = 0,
  extraUpgradeChance = 0,
): string[] {
  const preview = getSalvagePreview(itemId, salvageMasteryRank, extraMatPct, extraUpgradeChance);
  if (preview.materials.length === 0 && preview.upgradeMats.length === 0) return [];
  const lines: string[] = [];
  const item = ITEMS[itemId];
  if (item?.uniqueDropFrom && !item.isPinnacle) {
    lines.push('★ Unique Salvage Bonus: 2× Essence & boosted Upgrade Stones');
  }
  for (const est of preview.materials) {
    const name = ITEMS[est.itemId]?.name ?? est.itemId;
    if (est.min === est.max) {
      lines.push(`${est.min}× ${name}`);
    } else if (est.min === 0) {
      lines.push(`${Math.round(est.chance * 100)}% → 1× ${name}`);
    } else {
      lines.push(`${est.min}–${est.max}× ${name} (${Math.round(est.chance * 100)}% bonus)`);
    }
  }
  for (const est of preview.upgradeMats) {
    const name = ITEMS[est.itemId]?.name ?? est.itemId;
    if (est.min === est.max) {
      lines.push(`★ ${est.min}× ${name}`);
    } else if (est.max > est.min + 1) {
      lines.push(`★ ${est.min}–${est.max}× ${name}`);
    } else if (est.min === 0) {
      lines.push(`★ ${Math.round(est.chance * 100)}% → 1× ${name}`);
    } else {
      lines.push(`★ ${est.min}–${est.max}× ${name} (${Math.round(est.chance * 100)}% bonus)`);
    }
  }
  if (preview.goldExpected > 0) {
    lines.push(`+${preview.goldExpected.toLocaleString()} Gold`);
  }
  if (preview.xpPerItem > 0) {
    lines.push(`+${preview.xpPerItem} Salvaging XP (Disassemble) · +${Math.max(1, Math.floor(preview.xpPerItem * 0.4))} XP (Instant)`);
  }
  return lines;
}

export function resolveAutoLootAction(
  state: GameState,
  itemId: string,
  opts?: { isCrafted?: boolean; ignoreDiscoveryGuard?: boolean },
): AutoFilterMode {
  const item = ITEMS[itemId];
  if (!item) return 'keep';
  // Hard safety blocks — never auto-destroy/sell Eternal gear, Pinnacle Ultra-Uniques, Master Mantles, or locked items
  if (item.isEternal || item.isPinnacle || item.stats?.isSkillcape || item.stats?.isMaxCape || state.lockedItems?.[itemId]) {
    return 'keep';
  }

  const rules = state.autoLootRules;
  if (!rules) return 'keep';
  if (opts?.isCrafted && !rules.applyToCraftedGear) return 'keep';

  const autoSellActive = rules.autoSellEnabled && (state.qolUpgrades.qol_auto_sell ?? 0) >= 1;
  const autoSalvageActive = rules.autoSalvageEnabled && (state.qolUpgrades.qol_auto_salvage ?? 0) >= 1;
  if (!autoSellActive && !autoSalvageActive) return 'keep';

  const override = rules.itemOverrides?.[itemId];
  if (override !== undefined) {
    if (override === 'keep') return 'keep';
    if (override === 'sell') return autoSellActive ? 'sell' : 'keep';
    if (override === 'salvage') return autoSalvageActive && isSalvageableItem(item) ? 'salvage' : 'keep';
  }

  if (!isSalvageableItem(item)) return 'keep';

  // Auto-sell or auto-salvage normal gear when a Shiny or ∞ Eternal variant is already owned
  if (
    !item.isShiny &&
    !item.isEternal &&
    rules.normalIfUpgradedOwned &&
    rules.normalIfUpgradedOwned !== 'keep' &&
    ownsShinyOrEternalVariant(state, itemId)
  ) {
    if (rules.normalIfUpgradedOwned === 'sell' && autoSellActive) return 'sell';
    if (rules.normalIfUpgradedOwned === 'salvage' && autoSalvageActive) return 'salvage';
  }

  if (rules.protectShiny && item.isShiny) return 'keep';
  if (rules.protectUnique && item.uniqueDropFrom) return 'keep';
  if (rules.protectTools && item.kind === 'tool') return 'keep';
  if (!opts?.ignoreDiscoveryGuard && rules.protectUndiscovered && !state.discoveredItems.includes(itemId)) {
    return 'keep';
  }

  const mode = rules.gearByRarity?.[item.rarity] ?? 'keep';
  if (mode === 'sell') return autoSellActive ? 'sell' : 'keep';
  if (mode === 'salvage') return autoSalvageActive ? 'salvage' : 'keep';
  return 'keep';
}

export function previewAutoRulesOnBank(state: GameState): {
  toSell: Array<[string, number]>;
  toSalvage: Array<[string, number]>;
  totalSellGold: number;
} {
  const toSell: Array<[string, number]> = [];
  const toSalvage: Array<[string, number]> = [];
  let totalSellGold = 0;

  for (const [id, qty] of Object.entries(getAvailableBankMap(state))) {
    if (qty <= 0 || state.lockedItems?.[id]) continue;
    const item = ITEMS[id];
    if (!item || item.isEternal || item.stats?.isSkillcape || item.stats?.isMaxCape) continue;
    const action = resolveAutoLootAction(state, id, { ignoreDiscoveryGuard: true });
    if (action === 'sell') {
      toSell.push([id, qty]);
      totalSellGold += item.value * qty;
    } else if (action === 'salvage' && isSalvageableItem(item)) {
      toSalvage.push([id, qty]);
    }
  }

  return { toSell, toSalvage, totalSellGold };
}
