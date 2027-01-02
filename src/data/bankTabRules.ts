import type { BankTab, BankTabRule, ItemDef } from '../types/game';
import { getItemTags, ITEMS } from './items';

export const MAX_BANK_TABS = 16;

export interface BankTabRuleDef {
  id: BankTabRule;
  label: string;
  description: string;
  defaultSprite: string;
  group: 'combat' | 'material' | 'consumable' | 'special';
}

export const BANK_TAB_RULES: BankTabRuleDef[] = [
  { id: 'melee', label: 'Melee', description: 'Melee weapons, armor, shields, and melee relics.', defaultSprite: 'item_sword', group: 'combat' },
  { id: 'ranged', label: 'Archery', description: 'Bows, ranger armor, and archery relics.', defaultSprite: 'item_bow', group: 'combat' },
  { id: 'magic', label: 'Sorcery', description: 'Staves, arcane robes, and sorcery relics.', defaultSprite: 'item_staff', group: 'combat' },
  { id: 'hybrid', label: 'Hybrid', description: 'All-style armor, shields, capes, and hybrid gear.', defaultSprite: 'item_plate', group: 'combat' },
  { id: 'accessories', label: 'Accessories', description: 'Rings, amulets, capes, and Master Mantles.', defaultSprite: 'item_ring', group: 'combat' },
  { id: 'tools', label: 'Tools', description: 'Pickaxes, hatchets, and fishing rods.', defaultSprite: 'item_pickaxe', group: 'combat' },
  { id: 'skilling', label: 'Skilling Gear', description: 'Non-combat outfits boosting gathering, crafting, cooking, and heisting.', defaultSprite: 'item_tunic', group: 'combat' },
  { id: 'metals', label: 'Metals', description: 'All mined ores and smelted bars.', defaultSprite: 'item_bar', group: 'material' },
  { id: 'crafting', label: 'Crafting Mat', description: 'Hides, scales, gems, crystals, and refine stones.', defaultSprite: 'item_hide', group: 'material' },
  { id: 'wood', label: 'Logs', description: 'All chopped logs for Bonfires & Bowcraft.', defaultSprite: 'item_log', group: 'material' },
  { id: 'bones', label: 'Bones', description: 'Bones and Blessing offerings.', defaultSprite: 'item_bones', group: 'material' },
  { id: 'fish', label: 'Raw Fish', description: 'Uncooked catches from Angling.', defaultSprite: 'item_raw_fish', group: 'material' },
  { id: 'seeds', label: 'Seeds & Herbs', description: 'Seeds, spores, herbs, and grown crops.', defaultSprite: 'item_herb', group: 'material' },
  { id: 'food', label: 'Food', description: 'Cooked meals and edible crops that restore HP.', defaultSprite: 'item_cooked_food', group: 'consumable' },
  { id: 'potions', label: 'Potions', description: 'Elixirs and combat/skilling draughts.', defaultSprite: 'item_potion', group: 'consumable' },
  { id: 'chests', label: 'Chests', description: 'Openable chests and reliquaries.', defaultSprite: 'sys_chest', group: 'consumable' },
  { id: 'unique', label: 'Unique', description: 'Monster-exclusive unique relics.', defaultSprite: 'item_sword', group: 'special' },
  { id: 'shiny', label: 'Emberforged', description: 'Blazing +20% stat Emberforged variants.', defaultSprite: 'item_plate', group: 'special' },
  { id: 'eternal', label: 'Eternal', description: 'Ultra-rare +40% stat Eternal gear that carries over Rebirth.', defaultSprite: 'item_sword', group: 'special' },
];

export const BANK_TAB_RULES_BY_ID: Record<BankTabRule, BankTabRuleDef> = Object.fromEntries(
  BANK_TAB_RULES.map((r) => [r.id, r]),
) as Record<BankTabRule, BankTabRuleDef>;

export interface BankTabPreset {
  id: string;
  name: string;
  rules: BankTabRule[];
}

export const BANK_TAB_PRESETS: BankTabPreset[] = [
  { id: 'melee', name: 'Melee Gear', rules: ['melee'] },
  { id: 'ranged', name: 'Archery Gear', rules: ['ranged'] },
  { id: 'magic', name: 'Sorcery Gear', rules: ['magic'] },
  { id: 'metals', name: 'Metals', rules: ['metals'] },
  { id: 'bones', name: 'Bones', rules: ['bones'] },
  { id: 'crafting', name: 'Crafting', rules: ['crafting'] },
  { id: 'food', name: 'Food', rules: ['food'] },
  { id: 'fish', name: 'Raw Fish', rules: ['fish'] },
  { id: 'wood', name: 'Logs', rules: ['wood'] },
  { id: 'seeds', name: 'Seeds & Herbs', rules: ['seeds'] },
  { id: 'potions', name: 'Potions', rules: ['potions'] },
  { id: 'chests', name: 'Chests', rules: ['chests'] },
  { id: 'tools', name: 'Tools', rules: ['tools'] },
  { id: 'skilling', name: 'Skilling Gear', rules: ['skilling'] },
  { id: 'accessories', name: 'Relics & Capes', rules: ['accessories'] },
  { id: 'unique', name: 'Unique Drops', rules: ['unique'] },
  { id: 'shiny', name: 'Emberforged Gear', rules: ['shiny'] },
  { id: 'eternal', name: 'Eternal Gear', rules: ['eternal'] },
];

export const RECOMMENDED_BANK_SETUP: BankTabPreset[] = [
  { id: 'rec_melee', name: 'Melee Gear', rules: ['melee'] },
  { id: 'rec_rm', name: 'Archery & Sorcery', rules: ['ranged', 'magic'] },
  { id: 'rec_metals', name: 'Metals', rules: ['metals'] },
  { id: 'rec_bones', name: 'Bones', rules: ['bones'] },
  { id: 'rec_crafting', name: 'Crafting', rules: ['crafting'] },
  { id: 'rec_food', name: 'Food', rules: ['food', 'fish'] },
  { id: 'rec_pot_chest', name: 'Potions & Chests', rules: ['potions', 'chests'] },
  { id: 'rec_wood_seed', name: 'Logs & Seeds', rules: ['wood', 'seeds'] },
  { id: 'rec_tools', name: 'Tools & Relics', rules: ['tools', 'accessories', 'unique', 'shiny', 'eternal'] },
];

export function itemMatchesBankRule(item: ItemDef, rule: BankTabRule): boolean {
  if (rule === 'ranged' && item.kind === 'arrow') return true;
  if (rule === 'magic' && item.kind === 'rune') return true;
  return getItemTags(item).includes(rule);
}

/**
 * Resolves which custom bank tab owns an item:
 * 1) Explicit manual assignment (`tab.itemIds`) always wins.
 * 2) Otherwise the first tab (in user's tab order) whose `rules` (tags) match the item
 *    and that hasn't explicitly excluded this item (e.g. dragged back to Main).
 * 3) Otherwise `null` (Main bank tab).
 */
export function resolveItemBankTabId(itemId: string, tabs: BankTab[]): string | null {
  for (const tab of tabs) {
    if (tab.itemIds.includes(itemId)) return tab.id;
  }
  const item = ITEMS[itemId];
  if (!item) return null;
  for (const tab of tabs) {
    if (tab.excludedItemIds?.includes(itemId)) continue;
    if (tab.rules && tab.rules.some((r) => itemMatchesBankRule(item, r))) {
      return tab.id;
    }
  }
  return null;
}

/**
 * Computes the exact ordered item IDs displayed in a given bank tab (`null` = Main),
 * combining manually dragged items, auto-routed tagged items, and optional placeholders.
 */
export function getOrderedBankTabItemIds(
  bank: Record<string, number>,
  placeholders: string[] | undefined,
  tabs: BankTab[],
  tabId: string | null,
): string[] {
  const placeholderSet = new Set(
    (placeholders ?? []).filter((id) => (bank[id] ?? 0) <= 0 && Boolean(ITEMS[id])),
  );

  // Collect all active item IDs in bank key order, then placeholder order
  const candidateIds: string[] = [];
  const seen = new Set<string>();
  for (const [id, qty] of Object.entries(bank)) {
    if (qty > 0 && ITEMS[id]) {
      candidateIds.push(id);
      seen.add(id);
    }
  }
  for (const pid of placeholderSet) {
    if (!seen.has(pid)) {
      candidateIds.push(pid);
      seen.add(pid);
    }
  }

  const matching = candidateIds.filter((id) => resolveItemBankTabId(id, tabs) === tabId);
  if (!tabId) return matching;

  const tab = tabs.find((t) => t.id === tabId);
  if (!tab) return matching;

  const matchingSet = new Set(matching);
  const ordered: string[] = [];
  const added = new Set<string>();

  // 1) Respect saved custom/sorted order if present
  if (tab.itemOrder && tab.itemOrder.length > 0) {
    for (const id of tab.itemOrder) {
      if (matchingSet.has(id) && !added.has(id)) {
        ordered.push(id);
        added.add(id);
      }
    }
  }
  // 2) Preserve manually dragged items' order
  for (const id of tab.itemIds) {
    if (matchingSet.has(id) && !added.has(id)) {
      ordered.push(id);
      added.add(id);
    }
  }
  // 3) Append newly arrived tag-routed items in bank order
  for (const id of matching) {
    if (!added.has(id)) {
      ordered.push(id);
      added.add(id);
    }
  }

  return ordered;
}

/**
 * Picks a representative icon for a tab based on the items currently inside it,
 * falling back to its first rule's icon when empty.
 */
export function getBankTabIcon(
  tab: BankTab,
  itemIdsInTab: string[],
): { spriteKey: string; spriteFilter?: string } {
  for (const id of itemIdsInTab) {
    const it = ITEMS[id];
    if (it) return { spriteKey: it.spriteKey, spriteFilter: it.spriteFilter };
  }
  const firstRule = tab.rules?.[0];
  if (firstRule && BANK_TAB_RULES_BY_ID[firstRule]) {
    return { spriteKey: BANK_TAB_RULES_BY_ID[firstRule].defaultSprite };
  }
  return { spriteKey: 'sys_chest' };
}
