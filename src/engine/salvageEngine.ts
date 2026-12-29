import { ACTIONS } from '../data/actions';
import { getEquipmentStyleTag, getItemTierKey, ITEMS, toEternalId, toShinyId } from '../data/items';
import type {
  ActionIngredient,
  AutoFilterMode,
  AutoLootRules,
  GameState,
  ItemDef,
  Rarity,
} from '../types/game';

export const ALL_RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];

export const RARITY_SALVAGE_HINT: Record<Rarity, string> = {
  common: '5% Refine Stone',
  uncommon: '12% Refine Stone',
  rare: '25% Refine Stone',
  epic: '45% Refine Stone (6% Void Crystal at Lv 80+)',
  legendary: '75% 1–2 Refine Stones · 15% Void Crystal',
  mythic: '100% 2–3 Refine Stones · 35% Void Crystal',
};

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
  fallbackItemId: string;
  artisanThreads: number;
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

// Pure recipe lookup from smithing/fletching/crafting actions (no engine imports).
const CRAFT_RECIPE_BY_OUTPUT: Record<string, ActionIngredient[]> = (() => {
  const map: Record<string, ActionIngredient[]> = {};
  for (const act of ACTIONS) {
    if (act.skillId !== 'smithing' && act.skillId !== 'fletching' && act.skillId !== 'crafting') continue;
    if (!act.inputs || act.inputs.length === 0 || act.outputs.length !== 1) continue;
    const out = act.outputs[0];
    if (out.qty !== 1) continue;
    if (!map[out.itemId]) {
      map[out.itemId] = act.inputs;
    }
  }
  return map;
})();

const TIER_TO_BAR: Record<string, string> = {
  copper: 'bar_bronze',
  iron: 'bar_iron',
  silverite: 'bar_steel',
  mithril: 'bar_mithril',
  adamant: 'bar_adamant',
  emerald: 'bar_emerald',
  runite: 'bar_runite',
  dragonite: 'bar_dragonite',
  obsidian: 'bar_obsidian',
  void: 'bar_void',
  celestial: 'bar_celestial',
};

const BAR_TO_ORE: Record<string, string> = {
  bar_bronze: 'ore_bronze',
  bar_iron: 'ore_iron',
  bar_steel: 'ore_steel',
  bar_mithril: 'ore_mithril',
  bar_adamant: 'ore_adamant',
  bar_emerald: 'ore_emerald',
  bar_runite: 'ore_runite',
  bar_dragonite: 'ore_dragonite',
  bar_obsidian: 'ore_obsidian',
  bar_void: 'ore_void',
  bar_celestial: 'ore_celestial',
};

function tierBarForLevel(levelReq: number): string {
  if (levelReq >= 94) return 'bar_celestial';
  if (levelReq >= 85) return 'bar_void';
  if (levelReq >= 75) return 'bar_obsidian';
  if (levelReq >= 65) return 'bar_dragonite';
  if (levelReq >= 55) return 'bar_runite';
  if (levelReq >= 42) return 'bar_emerald';
  if (levelReq >= 34) return 'bar_adamant';
  if (levelReq >= 25) return 'bar_mithril';
  if (levelReq >= 18) return 'bar_steel';
  if (levelReq >= 10) return 'bar_iron';
  return 'bar_bronze';
}

function getBaseItemId(item: ItemDef): string {
  return item.baseItemId ?? item.id.replace(/^(?:shiny|eternal)_/, '');
}

function synthesizeMaterials(item: ItemDef, baseId: string, rate: number): { inputs: ActionIngredient[]; fallback: string } {
  const lv = item.levelReq ?? 1;
  const tierKey = getItemTierKey(baseId);
  const barId = (tierKey && TIER_TO_BAR[tierKey]) || tierBarForLevel(lv);
  const style = getEquipmentStyleTag(item);

  const rarityQty =
    item.rarity === 'mythic' ? 5
    : item.rarity === 'legendary' ? 4
    : item.rarity === 'epic' ? 3
    : item.rarity === 'rare' ? 2.5
    : item.rarity === 'uncommon' ? 2
    : 1.5;

  const inputs: ActionIngredient[] = [];
  let fallback = BAR_TO_ORE[barId] ?? 'ore_bronze';

  if (item.kind === 'accessory' || item.kind === 'cape') {
    inputs.push({ itemId: barId, qty: Math.max(1, Math.round(rarityQty * 0.8)) });
    if (lv >= 40) {
      inputs.push({ itemId: lv >= 65 ? 'mat_ruby' : 'mat_emerald', qty: lv >= 80 ? 2 : 1 });
    }
  } else if (style === 'ranged') {
    const hideId = lv >= 65 ? 'mat_hide_dragon' : lv >= 40 ? 'mat_hide_shadow' : 'mat_hide_soft';
    const logId = lv >= 85 ? 'log_void' : lv >= 70 ? 'log_ashen' : lv >= 35 ? 'log_yew' : 'log_oak';
    inputs.push({ itemId: hideId, qty: Math.max(1, Math.round(rarityQty)) });
    inputs.push({ itemId: logId, qty: Math.max(1, Math.round(rarityQty * 0.8)) });
    fallback = hideId;
  } else if (style === 'magic') {
    const herbId = lv >= 75 ? 'herb_voidshade' : lv >= 55 ? 'herb_frostbloom' : lv >= 25 ? 'herb_bloodroot' : 'herb_moonleaf';
    inputs.push({ itemId: herbId, qty: Math.max(1, Math.round(rarityQty)) });
    inputs.push({ itemId: barId, qty: Math.max(1, Math.round(rarityQty * 0.7)) });
    fallback = herbId;
  } else {
    // Melee / hybrid / tools
    inputs.push({ itemId: barId, qty: Math.max(1.5, rarityQty * 1.15) });
    if (item.kind === 'tool') {
      const logId = lv >= 85 ? 'log_void' : lv >= 35 ? 'log_yew' : 'log_oak';
      inputs.push({ itemId: logId, qty: 2 });
    }
  }

  // Filter to valid item IDs only
  const valid = inputs.filter((inp) => Boolean(ITEMS[inp.itemId]));
  if (valid.length === 0) {
    valid.push({ itemId: 'ore_bronze', qty: 1 });
  }
  // Ensure rate is never 0
  void rate;
  return { inputs: valid, fallback: ITEMS[fallback] ? fallback : 'ore_bronze' };
}

function makeMaterialEstimate(itemId: string, expected: number, isUpgradeMat = false): SalvageMaterialEstimate {
  const safeExp = Math.max(0, expected);
  const min = Math.floor(safeExp);
  const frac = safeExp - min;
  const max = frac > 1e-6 ? min + 1 : min;
  return { itemId, min, max, chance: frac, expected: safeExp, isUpgradeMat };
}

export function getSalvagePreview(
  itemId: string,
  salvageMasteryRank = 0,
  extraMatPct = 0,
  extraUpgradeChance = 0,
): SalvagePreview {
  const item = ITEMS[itemId];
  if (!item || !isSalvageableItem(item)) {
    return { materials: [], upgradeMats: [], fallbackItemId: 'ore_bronze', artisanThreads: 0 };
  }

  const baseId = getBaseItemId(item);
  const mastery = Math.max(0, Math.min(3, Math.floor(salvageMasteryRank)));
  // Base 20% -> 26% at rank 3 (strictly capped at 30% before unique/variant multipliers so crafting+salvaging is always a net material sink!)
  let rate = Math.min(0.30, 0.20 * (1 + mastery * 0.10 + Math.max(0, extraMatPct) / 100));
  if (item.uniqueDropFrom) rate *= 1.35;
  if (item.isShiny) rate *= 1.5;
  if (item.isEternal) rate *= 2.0;

  const recipe = CRAFT_RECIPE_BY_OUTPUT[baseId];
  let sourceInputs: ActionIngredient[];
  let fallbackItemId = 'ore_bronze';

  if (recipe && recipe.length > 0) {
    sourceInputs = recipe;
    const first = recipe[0].itemId;
    fallbackItemId = BAR_TO_ORE[first] ?? (ITEMS[first] ? first : 'ore_bronze');
  } else {
    const synth = synthesizeMaterials(item, baseId, rate);
    sourceInputs = synth.inputs;
    fallbackItemId = synth.fallback;
  }

  const materials: SalvageMaterialEstimate[] = [];
  for (const inp of sourceInputs) {
    if (!ITEMS[inp.itemId]) continue;
    const exp = inp.qty * rate;
    if (exp > 0) {
      materials.push(makeMaterialEstimate(inp.itemId, exp, false));
    }
  }

  // Upgrade materials (Refinement Stones & Void Crystals)
  const upgradeMats: SalvageMaterialEstimate[] = [];
  const masteryBonus = mastery * 0.05 + Math.max(0, extraUpgradeChance);
  const lv = item.levelReq ?? 1;

  if (item.isEternal) {
    // Eternal items are ultra-rare — huge upgrade material payout if intentionally salvaged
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
    upgradeMats.push({
      itemId: 'mat_refine_stone',
      min: 2,
      max: 3,
      chance: 1,
      expected: 2.5,
      isUpgradeMat: true,
    });
    const vcChance = Math.min(0.95, 0.35 + masteryBonus);
    upgradeMats.push({
      itemId: 'mat_void_crystal',
      min: 0,
      max: 1,
      chance: vcChance,
      expected: vcChance,
      isUpgradeMat: true,
    });
  } else if (item.rarity === 'legendary') {
    const baseStoneChance = 0.75 + masteryBonus + (item.uniqueDropFrom ? 0.20 : 0) + (item.isShiny ? 0.25 : 0);
    const minStones = baseStoneChance >= 1 ? 2 : 1;
    const extraChance = baseStoneChance >= 1 ? Math.min(0.95, baseStoneChance - 1) : Math.min(1, baseStoneChance);
    upgradeMats.push({
      itemId: 'mat_refine_stone',
      min: minStones === 2 ? 1 : 0,
      max: 2,
      chance: extraChance,
      expected: Math.min(2, Math.max(0.75, baseStoneChance) + (minStones === 2 ? 0.5 : 0.25)),
      isUpgradeMat: true,
    });
    const vcChance = Math.min(0.9, 0.15 + mastery * 0.03);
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
      (item.uniqueDropFrom ? 0.20 : 0) +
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
      const vcChance = Math.min(0.6, 0.06 + mastery * 0.02);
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

  return { materials, upgradeMats, fallbackItemId, artisanThreads: item.isSkillingGear ? 1 : 0 };
}

function rollEstimateOnce(est: SalvageMaterialEstimate, rng: () => number): number {
  if (est.isUpgradeMat && est.max > est.min + 1) {
    // Discrete uniform range e.g. 2..3 or 3..5 stones
    return est.min + Math.floor(rng() * (est.max - est.min + 1));
  }
  if (est.itemId === 'mat_refine_stone' && est.min === 0 && est.max === 2) {
    // Legendary stone special case: guaranteed 1 or chance for 2
    const r = rng();
    if (r < est.chance) return 2;
    if (r < Math.min(0.98, est.chance + 0.55)) return 1;
    return 0;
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
    // Never leave a player empty-handed from salvaging an item
    if (!gainedAnyMat) {
      out[preview.fallbackItemId] = (out[preview.fallbackItemId] ?? 0) + 1;
    }
  }

  // Fast proportional scaling for massive stacks (>200)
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

export function formatSalvagePreviewLines(
  itemId: string,
  salvageMasteryRank = 0,
  extraMatPct = 0,
  extraUpgradeChance = 0,
): string[] {
  const preview = getSalvagePreview(itemId, salvageMasteryRank, extraMatPct, extraUpgradeChance);
  if (preview.materials.length === 0 && preview.upgradeMats.length === 0) return [];
  const lines: string[] = [];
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
  const worn = new Set(
    state.equipmentSets.flatMap((eq) => Object.values(eq).filter(Boolean) as string[]),
  );
  const toSell: Array<[string, number]> = [];
  const toSalvage: Array<[string, number]> = [];
  let totalSellGold = 0;

  for (const [id, qty] of Object.entries(state.bank)) {
    if (qty <= 0 || worn.has(id) || state.lockedItems?.[id]) continue;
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
