import { ITEMS } from '../data/items';
import type { GameState } from '../types/game';

export interface StorageBreakdown {
  invRaw: number;
  bankRaw: number;
  totalOwned: number;
  wornReserved: number;
  invAvailable: number;
  bankAvailable: number;
  totalAvailable: number;
}

/**
 * Number of copies of `itemId` that must remain reserved because they are worn.
 * Uses max count across any single loadout set so:
 *  - Sharing 1 copy across Sets #1, #2, #5 reserves 1 (not 3).
 *  - Wearing the same ring in both `ring` + `ring2` of one set reserves 2.
 * Potions return 0 because they consume via `activePotionCharges` and spare bottles stay visible.
 */
export function getWornReservedCount(state: GameState, itemId: string): number {
  const item = ITEMS[itemId];
  if (!item || item.kind === 'potion') return 0;
  let maxInOneSet = 0;
  const sets = state.equipmentSets ?? [];
  for (let i = 0; i < sets.length; i++) {
    const eq = sets[i];
    if (!eq) continue;
    let countInSet = 0;
    const vals = Object.values(eq);
    for (let j = 0; j < vals.length; j++) {
      if (vals[j] === itemId) countInSet += 1;
    }
    if (countInSet > maxInOneSet) maxInOneSet = countInSet;
  }
  return maxInOneSet;
}

/**
 * Unique non-potion item IDs currently equipped in any Loadout Set (#1-#5).
 */
export function getUniqueWornItemIds(state: GameState): string[] {
  const seen = new Set<string>();
  const sets = state.equipmentSets ?? [];
  for (let i = 0; i < sets.length; i++) {
    const eq = sets[i];
    if (!eq) continue;
    const vals = Object.values(eq);
    for (let j = 0; j < vals.length; j++) {
      const id = vals[j];
      if (!id || seen.has(id)) continue;
      const item = ITEMS[id];
      if (!item || item.kind === 'potion') continue;
      seen.add(id);
    }
  }
  return Array.from(seen);
}

/**
 * Splits raw Inventory/Bank quantities into worn-reserved vs. visible spare counts.
 * Reserves from Inventory first so equipping directly from Inventory immediately hides it.
 */
export function getStorageBreakdown(state: GameState, itemId: string): StorageBreakdown {
  const invRaw = Math.max(0, state.inventory?.[itemId] ?? 0);
  const bankRaw = Math.max(0, state.bank?.[itemId] ?? 0);
  const totalOwned = invRaw + bankRaw;
  const wornReserved = Math.min(totalOwned, getWornReservedCount(state, itemId));
  const invReserved = Math.min(invRaw, wornReserved);
  const bankReserved = Math.min(bankRaw, wornReserved - invReserved);
  const invAvailable = invRaw - invReserved;
  const bankAvailable = bankRaw - bankReserved;
  return {
    invRaw,
    bankRaw,
    totalOwned,
    wornReserved,
    invAvailable,
    bankAvailable,
    totalAvailable: invAvailable + bankAvailable,
  };
}

/**
 * Inventory map containing only spare (unequipped) items with available qty > 0.
 */
export function getAvailableInventoryMap(state: GameState): Record<string, number> {
  const out: Record<string, number> = {};
  const inv = state.inventory ?? {};
  for (const id of Object.keys(inv)) {
    const raw = inv[id] ?? 0;
    if (raw <= 0) continue;
    const { invAvailable } = getStorageBreakdown(state, id);
    if (invAvailable > 0) out[id] = invAvailable;
  }
  return out;
}

/**
 * Bank map containing only spare (unequipped) items with available qty > 0.
 */
export function getAvailableBankMap(state: GameState): Record<string, number> {
  const out: Record<string, number> = {};
  const bank = state.bank ?? {};
  for (const id of Object.keys(bank)) {
    const raw = bank[id] ?? 0;
    if (raw <= 0) continue;
    const { bankAvailable } = getStorageBreakdown(state, id);
    if (bankAvailable > 0) out[id] = bankAvailable;
  }
  return out;
}

/**
 * Relocates the minimal needed worn backing count from Inventory into Bank so
 * equipped gear never consumes one of the 32 Inventory slots and reappears in Bank on unequip.
 * Total (invRaw + bankRaw) is strictly conserved.
 */
export function relocateWornCopiesFromInventoryToBank(state: GameState, onlyItemId?: string): void {
  const inv = state.inventory;
  if (!inv) return;
  const targets = onlyItemId ? [onlyItemId] : Object.keys(inv);
  for (let i = 0; i < targets.length; i++) {
    const id = targets[i];
    const invRaw = inv[id] ?? 0;
    if (invRaw <= 0) continue;
    const reserved = getWornReservedCount(state, id);
    if (reserved <= 0) continue;
    const bankRaw = state.bank[id] ?? 0;
    const needInBank = Math.max(0, reserved - bankRaw);
    const move = Math.min(invRaw, needInBank);
    if (move > 0) {
      const nextInv = invRaw - move;
      if (nextInv <= 0) delete inv[id];
      else inv[id] = nextInv;
      state.bank[id] = bankRaw + move;
    }
  }
}
