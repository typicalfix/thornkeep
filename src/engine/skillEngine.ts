import { ACTIONS_BY_ID, findSourceSkillForItem } from '../data/actions';
import { AGILITY_TRIALS_BY_ID, STANCE_CONFIG } from '../data/agilityTrials';
import { JEWELS_BY_ID, SOCKET_JEWELS } from '../data/socketJewels';
import { getTreasureMapIdForLevel, recordTreasureClueProgress } from '../data/treasureMaps';
import { recordWorldEventChallengeProgress } from '../data/worldEventChallenges';
import { getUnlockedCollectionMilestones } from '../data/collectionMilestones';
import { recordTavernProgress } from '../data/tavernSystems';
import { canBeShiny, getItemSellValue, ITEMS, MAX_INVENTORY_SLOTS, MAX_LOOT_BOX_SLOTS, toEternalId, toShinyId } from '../data/items';
import { getMaxActivePrayers, PRAYERS_BY_ID } from '../data/supportSystems';
import { canDropSkillingItemForState, getChestLuckyTriggerChance, rollLuckyDropTable } from '../data/luckyDropTable';
import { getPetBondInfo } from '../data/progressionSystems';
import type { SfxKind } from './soundEngine';
import { grantSwornFactionRep, PETS } from '../data/realmSystems';
import { ALL_SKILL_IDS, SKILLS } from '../data/skills';
import { computeCombatLevel, levelForXp, MAX_SKILL_LEVEL } from '../data/xp';
import {
  AUTO_DISASSEMBLE_SPARE_ACTION_ID,
  DISASSEMBLE_ACTION_PREFIX,
  findNextSpareGearToDisassemble,
  getSalvagePreview,
  isSalvageableItem,
  parseDisassembleActionId,
  resolveAutoLootAction,
  rollSalvageResult,
} from './salvageEngine';
import {
  ACTION_MIN_INTERVAL_MS,
  ARTISAN_DOUBLING_CAP,
  ARTISAN_SKILL_IDS,
  BONFIRE_MAX_DURATION_MS,
  computeFrenzyChargeGain,
  formatFrenzySummary,
  getDoublingCapForSkill,
  getEffectiveChestDropChance,
  GLOBAL_XP_PACE,
  DIRECT_GOLD_DROP_MULT,
  EMBERFORGED_BASE_CHEST,
  EMBERFORGED_BASE_CRAFT,
  EMBERFORGED_CATALYST_PER_RANK,
  EMBERFORGED_CRAFT_MW_PROC_MULT,
  EMBERFORGED_CRAFT_MW_SCALING,
  EMBERFORGED_HARD_CAP,
  EMBERFORGED_LENS_PER_RANK,
  ETERNAL_RATIO_OF_SHINY,
} from './modifiers';
import { canWearItem, scoreItemPower } from './itemHelpers';
import { getAvailableInventoryMap, getStorageBreakdown } from './wornStorage';
import {
  BEAST_BAIT_BY_ACTION,
  BEAST_EXPEDITIONS_BY_ID,
  BEASTCRAFT_SUPPORT_PET_LEVEL,
  createDefaultBeastExpeditions,
  getExpeditionDurationMs,
  getHighestUnlockedExpeditionId,
  getUnlockedBeastExpeditionSlots,
  pickLowestBondAvailablePet,
} from '../data/beastcraft';
import { createDefaultIncubatorSlots, MYSTERY_EGGS_BY_ID } from '../data/petSystems';
import type {
  ActionDef,
  ActivityStoppedAlert,
  AdventureLogEntry,
  ChestBonusHighlights,
  AgilityStance,
  CombatStyle,
  ComputedModifiers,
  EggTierId,
  EquipmentSlot,
  GameState,
  NonCombatSkillId,
  PetDef,
  SkillId,
} from '../types/game';

export interface RecordBreakEvent {
  kind: 'biggest_hit' | 'fastest_boss' | 'kill_streak' | 'dungeon_floor' | 'gauntlet_pb';
  title: string;
  detail: string;
  spriteKey: string;
}

export interface TickEvents {
  xpGained: Partial<Record<SkillId, number>>;
  levelsGained: Array<{ skillId: SkillId; from: number; to: number }>;
  itemsGained: Record<string, number>;
  itemsConsumed: Record<string, number>;
  goldGained: number;
  slayerCoinsGained: number;
  sovereignSealsGained: number;
  autoSoldCount: number;
  autoSoldGold: number;
  autoSalvagedCount: number;
  rareHighlights: string[];
  petsFound: string[];
  recordsBroken: RecordBreakEvent[];
  masterworkProcs?: Partial<Record<SkillId, number>>;
  shadowstepTriggered?: boolean;
  farmHarvests: number;
  eggsReady: number;
  combatClearedCleanly?: boolean;
  stoppedActivity?: ActivityStoppedAlert;
  notifications: Array<{ title: string; body?: string; tone: 'gold' | 'emerald' | 'violet' | 'crimson' | 'info'; spriteKey?: string }>;
  logEntries: Array<{ category: AdventureLogEntry['category']; title: string; body?: string; tone: AdventureLogEntry['tone']; spriteKey?: string }>;
  sounds: SfxKind[];
}

export function createEmptyTickEvents(): TickEvents {
  return {
    xpGained: {},
    levelsGained: [],
    itemsGained: {},
    itemsConsumed: {},
    goldGained: 0,
    slayerCoinsGained: 0,
    sovereignSealsGained: 0,
    autoSoldCount: 0,
    autoSoldGold: 0,
    autoSalvagedCount: 0,
    rareHighlights: [],
    petsFound: [],
    recordsBroken: [],
    farmHarvests: 0,
    eggsReady: 0,
    notifications: [],
    logEntries: [],
    sounds: [],
  };
}

export function recordRareHighlight(ev: TickEvents | undefined, itemId: string): void {
  if (!ev) return;
  const it = ITEMS[itemId];
  if (!it) return;
  if (!it.isPinnacle && !it.isEternal && !it.isShiny && !it.uniqueDropFrom) return;
  if (ev.rareHighlights.includes(itemId) || ev.rareHighlights.length >= 16) return;
  ev.rareHighlights.push(itemId);
}

export function checkCollectionMilestoneUnlock(state: GameState, prevUnlockedCount: number, ev?: TickEvents): void {
  const unlocked = getUnlockedCollectionMilestones(state);
  if (unlocked.length > prevUnlockedCount) {
    for (let i = prevUnlockedCount; i < unlocked.length; i++) {
      const ms = unlocked[i];
      ev?.sounds.push('levelup');
      ev?.notifications.push({
        title: `🏆 Collection Milestone: ${ms.name}!`,
        body: `Permanent buff unlocked: ${ms.label}`,
        tone: 'gold',
        spriteKey: 'sys_chest',
      });
    }
  }
}

export function recordDiscoveredItem(state: GameState, itemId: string, ev?: TickEvents): void {
  if (state.discoveredItems.includes(itemId)) return;
  const prevMs = getUnlockedCollectionMilestones(state).length;
  state.discoveredItems.push(itemId);
  const it = ITEMS[itemId];
  if (ev && it) {
    ev.logEntries.push({
      category: 'drop',
      title: `📖 Collection Log: ${it.name}`,
      body: `New ${it.rarity} entry unlocked!`,
      tone: 'violet',
      spriteKey: it.spriteKey,
    });
  }
  checkCollectionMilestoneUnlock(state, prevMs, ev);
}

export function addItemToBank(state: GameState, itemId: string, qty: number, ev?: TickEvents): void {
  if (qty <= 0) return;
  const rounded = Math.floor(qty);
  if (rounded <= 0) return;
  state.bank[itemId] = (state.bank[itemId] ?? 0) + rounded;
  recordDiscoveredItem(state, itemId, ev);
  if (ev) {
    ev.itemsGained[itemId] = (ev.itemsGained[itemId] ?? 0) + rounded;
    recordRareHighlight(ev, itemId);
  }
}

export function addItemToInventory(
  state: GameState,
  itemId: string,
  qty: number,
  ev?: TickEvents,
): boolean {
  if (qty <= 0) return false;
  const rounded = Math.floor(qty);
  if (rounded <= 0) return false;
  if (!state.inventory) state.inventory = {};
  const hasSlot = Boolean(state.inventory[itemId] && state.inventory[itemId] > 0);
  const usedSlots = Object.keys(getAvailableInventoryMap(state)).length;
  if (hasSlot || usedSlots < MAX_INVENTORY_SLOTS) {
    state.inventory[itemId] = (state.inventory[itemId] ?? 0) + rounded;
    recordDiscoveredItem(state, itemId, ev);
    if (ev) {
      ev.itemsGained[itemId] = (ev.itemsGained[itemId] ?? 0) + rounded;
      recordRareHighlight(ev, itemId);
    }
    return true;
  }
  // Gracefully overflow to Bank if all 32 stackable inventory slots are full
  addItemToBank(state, itemId, rounded, ev);
  return false;
}

export function addItemToLootBox(state: GameState, itemId: string, qty: number, ev?: TickEvents): void {
  if (qty <= 0) return;
  const rounded = Math.floor(qty);
  if (rounded <= 0) return;
  if (!state.lootBox) state.lootBox = {};
  const hasSlot = Boolean(state.lootBox[itemId] && state.lootBox[itemId] > 0);
  if (hasSlot || Object.keys(state.lootBox).length < MAX_LOOT_BOX_SLOTS) {
    state.lootBox[itemId] = (state.lootBox[itemId] ?? 0) + rounded;
    recordDiscoveredItem(state, itemId, ev);
    if (ev) {
      ev.itemsGained[itemId] = (ev.itemsGained[itemId] ?? 0) + rounded;
      recordRareHighlight(ev, itemId);
    }
  } else {
    // Safety overflow to Bank so rare drops are never lost
    addItemToBank(state, itemId, rounded, ev);
  }
}

export function rollShinyItemId(
  state: GameState,
  itemId: string,
  baseChance: number,
  mods: ComputedModifiers,
  rng: () => number,
  ev?: TickEvents,
  sourceLabel?: string,
): string {
  const baseDef = ITEMS[itemId];
  if (!canBeShiny(baseDef)) return itemId;
  const frenzyBonus = state.frenzyRemainingMs > 0 && !mods.disableFrenzy ? 1.45 : 1;
  const lensBonus = (state.qolUpgrades.qol_shiny_lens ?? 0) * EMBERFORGED_LENS_PER_RANK;
  const catalystBonus = (state.qolUpgrades.qol_ember_pity ?? 0) * EMBERFORGED_CATALYST_PER_RANK;
  const gearMult = mods.shinyGearChanceMult ?? 1;
  // ~3× rarer Emberforged gear (cap 6%) with decoupled ∞ Eternal ratio preserving ~0.75% R1 cap odds
  const shinyChance = Math.min(
    EMBERFORGED_HARD_CAP,
    (baseChance + lensBonus + catalystBonus) * frenzyBonus * Math.max(1, mods.dropRateMult * 0.5 + 0.5) * gearMult,
  );
  // Ultra-rare ∞ Eternal roll — unlocks automatically at Rebirth 1+ (cap scales to 4.5% at R12+!)
  const eternalCap = state.rebirthCount >= 12 ? 0.045 : 0.035;
  const eternalChance =
    state.rebirthCount >= 1
      ? Math.min(eternalCap, shinyChance * ETERNAL_RATIO_OF_SHINY * (1 + Math.min(5, state.rebirthCount - 1) * 0.1))
      : 0;
  const roll = rng();
  if (roll < eternalChance) {
    const eternalId = toEternalId(itemId);
    state.eternalFound = (state.eternalFound ?? 0) + 1;
    if (ev) {
      ev.sounds.push('rebirth');
      ev.notifications.push({
        title: `∞ ETERNAL ${baseDef.name.toUpperCase()}!`,
        body: `${sourceLabel ? sourceLabel + ' — ' : ''}+40% stats & CARRIES OVER REBIRTH!`,
        tone: 'gold',
        spriteKey: baseDef.spriteKey,
      });
    }
    return eternalId;
  }
  if (roll < shinyChance) {
    const shinyId = toShinyId(itemId);
    state.shinyFound = (state.shinyFound ?? 0) + 1;
    if (ev) {
      ev.sounds.push('chest');
      ev.notifications.push({
        title: `✨ EMBERFORGED ${baseDef.name.toUpperCase()}!`,
        body: `${sourceLabel ? sourceLabel + ' — ' : ''}+20% stats & matches set bonus!`,
        tone: 'violet',
        spriteKey: baseDef.spriteKey,
      });
    }
    return shinyId;
  }
  return itemId;
}

function getSalvageBonuses(state: GameState, mods?: ComputedModifiers): {
  mastery: number;
  extraMatPct: number;
  extraUpgChance: number;
} {
  const mastery = state.qolUpgrades.qol_salvage_mastery ?? 0;
  if (mods) {
    return {
      mastery,
      extraMatPct: mods.salvageMatBonusPct,
      extraUpgChance: mods.salvageUpgradeChanceBonus,
    };
  }
  const salvLv = Math.max(1, state.skills.salvaging?.level ?? 1);
  const echoActive = Boolean(state.equippedEmberEchoes?.includes('echo_prismatic_anvil') && state.rebirthCount >= 1);
  return {
    mastery,
    extraMatPct: (echoActive ? 20 : 0) + salvLv * 0.5 + (salvLv >= 100 ? 15 : 0),
    extraUpgChance: (echoActive ? 0.1 : 0) + salvLv * 0.001 + (salvLv >= 100 ? 0.05 : 0),
  };
}

export function tryAutoHandleLootDrop(
  state: GameState,
  itemId: string,
  qty: number,
  rng: () => number,
  ev?: TickEvents,
  dest: 'bank' | 'inventory' | 'loot_box' = 'inventory',
  isCrafted = false,
  mods?: ComputedModifiers,
): { handled: boolean; action?: 'sell' | 'salvage'; gold?: number; items?: Record<string, number>; xpGained?: number } {
  const count = Math.floor(qty);
  if (count <= 0) return { handled: false };
  const item = ITEMS[itemId];
  if (!item) return { handled: false };

  const action = resolveAutoLootAction(state, itemId, { isCrafted });
  if (action === 'keep') return { handled: false };

  recordDiscoveredItem(state, itemId, ev);

  if (action === 'sell') {
    const gold = getItemSellValue(item) * count;
    state.gold += gold;
    state.totalGoldEarned += gold;
    if (ev) {
      ev.goldGained += gold;
      ev.autoSoldCount += count;
      ev.autoSoldGold += gold;
    }
    if (state.activeCombat) {
      state.activeCombat.goldThisSession += gold;
      state.activeCombat.recentLogs.unshift(`💰 Auto-sold ${count}× ${item.name} (+${gold.toLocaleString()}g)`);
      if (state.activeCombat.recentLogs.length > 10) state.activeCombat.recentLogs.length = 10;
    }
    ev?.logEntries.push({
      category: 'drop',
      title: `💰 Auto-Sold: ${count}× ${item.name}`,
      body: `+${gold.toLocaleString()} Gold`,
      tone: 'gold',
      spriteKey: item.spriteKey,
    });
    return { handled: true, action: 'sell', gold };
  }

  // Auto-Salvage (40% Salvaging XP + Essences + Upgrade Stones/Crystals + small Gold — NEVER raw bars/ores!)
  const { mastery, extraMatPct, extraUpgChance } = getSalvageBonuses(state, mods);
  const res = rollSalvageResult(itemId, count, mastery, rng, extraMatPct, extraUpgChance);
  state.totalItemsSalvaged = (state.totalItemsSalvaged ?? 0) + count;
  recordTavernProgress(state, 'salvage', count);
  if (ev) ev.autoSalvagedCount += count;
  if (res.gold > 0) {
    state.gold += res.gold;
    state.totalGoldEarned += res.gold;
    if (ev) ev.goldGained += res.gold;
  }
  const threadsGained = res.threads;
  if (threadsGained > 0) state.artisanThreads = (state.artisanThreads ?? 0) + threadsGained;
  const xpMult = mods ? mods.skillXpMult('salvaging') : GLOBAL_XP_PACE;
  const salvXp = Math.max(1, Math.floor(res.xpBase * 0.4 * xpMult));
  addSkillXp(state, 'salvaging', salvXp, ev);
  if (mods && ev) rollPetDrop(state, 'skill', mods, ev, rng, { skillId: 'salvaging' });

  const summaryParts: string[] = [];
  for (const [mid, mq] of Object.entries(res.items)) {
    if (mq <= 0) continue;
    if (dest === 'inventory') addItemToInventory(state, mid, mq, ev);
    else addItemToBank(state, mid, mq, ev);
    summaryParts.push(`${mq}× ${ITEMS[mid]?.name ?? mid}`);
  }
  if (res.gold > 0) summaryParts.push(`+${res.gold.toLocaleString()}g`);
  summaryParts.push(`+${salvXp} Salv XP`);
  if (threadsGained > 0) summaryParts.unshift(`+${threadsGained} Artisan Thread`);
  const summary = summaryParts.slice(0, 5).join(', ');
  if (state.activeCombat) {
    state.activeCombat.recentLogs.unshift(`♻ Auto-salvaged ${count}× ${item.name}${summary ? ` → ${summary}` : ''}`);
    if (state.activeCombat.recentLogs.length > 10) state.activeCombat.recentLogs.length = 10;
  }
  ev?.logEntries.push({
    category: 'drop',
    title: `♻ Auto-Salvaged: ${count}× ${item.name}`,
    body: summary || 'Essences stored',
    tone: 'emerald',
    spriteKey: item.spriteKey,
  });
  return { handled: true, action: 'salvage', gold: res.gold, items: res.items, xpGained: salvXp };
}

export function salvageItemInState(
  state: GameState,
  itemId: string,
  qty: number,
  source: 'bank' | 'inventory' | 'loot_box',
  rng: () => number = Math.random,
  ev?: TickEvents,
  mods?: ComputedModifiers,
): { count: number; items: Record<string, number>; gold: number; xpGained: number; threadsGained: number } {
  const item = ITEMS[itemId];
  if (!item || !isSalvageableItem(item)) return { count: 0, items: {}, gold: 0, xpGained: 0, threadsGained: 0 };
  if (state.lockedItems?.[itemId]) return { count: 0, items: {}, gold: 0, xpGained: 0, threadsGained: 0 };

  const bag = source === 'bank' ? state.bank : source === 'inventory' ? state.inventory : state.lootBox;
  const have =
    source === 'bank'
      ? getStorageBreakdown(state, itemId).bankAvailable
      : source === 'inventory'
        ? getStorageBreakdown(state, itemId).invAvailable
        : (state.lootBox?.[itemId] ?? 0);
  const count = Math.min(have, Math.max(0, Math.floor(qty)));
  if (count <= 0) return { count: 0, items: {}, gold: 0, xpGained: 0, threadsGained: 0 };

  if (source === 'bank') {
    consumeItemFromBank(state, itemId, count, ev);
  } else {
    bag[itemId] -= count;
    if (bag[itemId] <= 0) delete bag[itemId];
    if (ev) ev.itemsConsumed[itemId] = (ev.itemsConsumed[itemId] ?? 0) + count;
  }

  const remQty = getOwnedQty(state, itemId);
  if (remQty <= 0) {
    for (const eq of state.equipmentSets) {
      for (const slot of Object.keys(eq) as EquipmentSlot[]) {
        if (eq[slot] === itemId) eq[slot] = null;
      }
    }
  } else if (remQty === 1) {
    for (const eq of state.equipmentSets) {
      if (eq.ring === itemId && eq.ring2 === itemId) eq.ring2 = null;
    }
  }

  const { mastery, extraMatPct, extraUpgChance } = getSalvageBonuses(state, mods);
  const res = rollSalvageResult(itemId, count, mastery, rng, extraMatPct, extraUpgChance);
  state.totalItemsSalvaged = (state.totalItemsSalvaged ?? 0) + count;
  recordTavernProgress(state, 'salvage', count);
  if (res.gold > 0) {
    state.gold += res.gold;
    state.totalGoldEarned += res.gold;
    if (ev) ev.goldGained += res.gold;
  }
  const threadsGained = res.threads;
  if (threadsGained > 0) state.artisanThreads = (state.artisanThreads ?? 0) + threadsGained;
  const xpMult = mods ? mods.skillXpMult('salvaging') : GLOBAL_XP_PACE;
  const salvXp = Math.max(1, Math.floor(res.xpBase * 0.4 * xpMult));
  addSkillXp(state, 'salvaging', salvXp, ev);
  if (mods && ev) rollPetDrop(state, 'skill', mods, ev, rng, { skillId: 'salvaging' });

  for (const [mid, mq] of Object.entries(res.items)) {
    if (mq <= 0) continue;
    if (source === 'inventory') addItemToInventory(state, mid, mq, ev);
    else addItemToBank(state, mid, mq, ev);
  }
  return { count, items: res.items, gold: res.gold, xpGained: salvXp, threadsGained };
}

function getChestRewardTier(chestId: string): { tier: 1 | 2 | 3 | 4; isHoard: boolean } {
  switch (chestId) {
    case 'chest_wood': return { tier: 1, isHoard: false };
    case 'hoard_weathered': return { tier: 1, isHoard: true };
    case 'chest_crypt': return { tier: 2, isHoard: false };
    case 'chest_ashen': return { tier: 3, isHoard: false };
    case 'hoard_gilded': return { tier: 3, isHoard: true };
    case 'chest_void': return { tier: 4, isHoard: false };
    case 'hoard_abyssal': return { tier: 4, isHoard: true };
    default: return { tier: 1, isHoard: false };
  }
}

function pickRandomJewelByTier(tier: 1 | 2 | 3, rng: () => number): string {
  const pool = SOCKET_JEWELS.filter((j) => j.tier === tier);
  return pool[Math.floor(rng() * pool.length) % pool.length].id;
}

export function rollChestLoot(
  state: GameState,
  chestId: string,
  count: number,
  mods: ComputedModifiers,
  rng: () => number,
  ev?: TickEvents,
  dest: 'bank' | 'inventory' | 'loot_box' = 'bank',
  depth = 0,
): { gold: number; items: Record<string, number>; bonuses: ChestBonusHighlights } {
  const chest = ITEMS[chestId];
  const itemsOut: Record<string, number> = {};
  const bonuses: ChestBonusHighlights = {
    jackpotCount: 0,
    surgeChargeGained: 0,
    jewelsFound: {},
    mapsFound: {},
    emberbornLures: 0,
    awakenedCharges: 0,
    sovereignSeals: 0,
    insightTomeXp: 0,
    insightTomeSkillId: null,
  };
  let chestGold = 0;
  let autoGold = 0;
  if (!chest || chest.kind !== 'chest' || !chest.chestTable || count <= 0) {
    return { gold: 0, items: itemsOut, bonuses };
  }

  const routeLoot = (id: string, q: number) => {
    if (dest === 'loot_box') addItemToLootBox(state, id, q, ev);
    else if (dest === 'inventory') addItemToInventory(state, id, q, ev);
    else addItemToBank(state, id, q, ev);
  };

  state.totalChestsOpened += count;
  recordTavernProgress(state, 'chest', count);
  const filteredTable = chest.chestTable.filter((e) => canDropSkillingItemForState(state, e.itemId));
  const eligibleTable = filteredTable.length > 0 ? filteredTable : chest.chestTable;
  const totalWeight = eligibleTable.reduce((s, r) => s + r.weight, 0);
  const highValueEntries = eligibleTable.filter((e) => {
    const it = ITEMS[e.itemId];
    return Boolean(it && ((it.slot && it.kind !== 'potion') || it.id === 'mat_refine_stone' || it.id === 'mat_void_crystal'));
  });
  const highValueWeight = highValueEntries.reduce((s, r) => s + r.weight, 0);
  const autoChain = (state.rebirthCount ?? 0) >= 1 && state.autoOpenChestsEnabled && (state.qolUpgrades.qol_auto_open_chests ?? 0) >= 1 && depth < 6;
  const extraRollChance = 0.06 + (state.qolUpgrades.qol_chest_bonus_roll ?? 0) * 0.1;
  const { tier: chestTier, isHoard } = getChestRewardTier(chestId);
  const jackpotChance = isHoard ? 0.12 : 0.07;
  const jewelChance = isHoard
    ? chestTier === 1 ? 0.14 : chestTier === 3 ? 0.2 : 0.28
    : chestTier === 1 ? 0.04 : chestTier === 2 ? 0.06 : chestTier === 3 ? 0.08 : 0.1;
  const mapChance = isHoard
    ? 0.04
    : chestTier === 1 ? 0.05 : chestTier === 2 ? 0.07 : chestTier === 3 ? 0.09 : 0.11;
  const lureChance = isHoard ? 0.06 : 0.03;
  const awakenedChance = chestTier >= 3 ? (isHoard ? 0.07 : chestTier === 4 ? 0.05 : 0.03) : 0;
  const tomeChance = isHoard ? 0.09 : 0.05;
  const sealChance = chestTier === 4 ? (isHoard ? 0.06 : 0.025) : 0;

  for (let i = 0; i < count; i++) {
    let thisGold = 0;
    if (chest.chestGold) {
      thisGold = Math.floor(
        (chest.chestGold.min + rng() * (chest.chestGold.max - chest.chestGold.min)) *
          DIRECT_GOLD_DROP_MULT *
          mods.goldMult *
          (1 + mods.chestLuckPct / 100),
      );
    }

    // ★ Critical Jackpot Chest Proc (7% standard / 12% Buried Hoards)
    if (rng() < jackpotChance) {
      bonuses.jackpotCount += 1;
      thisGold *= 2;
      const bonusStones = chestTier === 1 ? 2 : chestTier === 2 ? 3 : chestTier === 3 ? 5 : 8;
      itemsOut.mat_refine_stone = (itemsOut.mat_refine_stone ?? 0) + bonusStones;
      routeLoot('mat_refine_stone', bonusStones);
      if (chestTier >= 3) {
        itemsOut.mat_void_crystal = (itemsOut.mat_void_crystal ?? 0) + 1;
        routeLoot('mat_void_crystal', 1);
      }
      bonuses.surgeChargeGained += 15;
      if (!mods.disableFrenzy && state.frenzyRemainingMs <= 0) {
        state.surgeCharge = Math.min(100, (state.surgeCharge ?? 0) + 15);
        if (state.surgeCharge >= 100) {
          state.surgeCharge = 0;
          state.frenzyRemainingMs = mods.frenzyDurationMs;
          ev?.notifications.push({
            title: '⚡ EMBER SURGE!',
            body: `${Math.round(mods.frenzyDurationMs / 1000)}s: ${formatFrenzySummary()}`,
            tone: 'gold',
            spriteKey: 'skill_firemaking',
          });
        }
      }
      ev?.logEntries.push({
        category: 'drop',
        title: `★ JACKPOT ${chest.name}!`,
        body: `2× Gold · +${bonusStones} Refine Stones${chestTier >= 3 ? ' · +1 Void Crystal' : ''} · +15% Surge!`,
        tone: 'gold',
        spriteKey: 'item_chest',
      });
    }
    chestGold += thisGold;

    // 💎 Pre-Cut Socketable Gem Jewel Chase Drop (Rebirth-safe Jewel Pouch!)
    if (rng() < jewelChance) {
      const rJ = rng();
      const jTier: 1 | 2 | 3 =
        chestTier === 1 ? 1
        : chestTier === 2 ? (rJ < 0.75 ? 1 : 2)
        : chestTier === 3 ? (rJ < 0.3 ? 1 : rJ < 0.9 ? 2 : 3)
        : (rJ < 0.6 ? 2 : 3);
      const jid = pickRandomJewelByTier(jTier, rng);
      if (!state.ownedJewels) state.ownedJewels = {};
      state.ownedJewels[jid] = (state.ownedJewels[jid] ?? 0) + 1;
      bonuses.jewelsFound[jid] = (bonuses.jewelsFound[jid] ?? 0) + 1;
      ev?.logEntries.push({
        category: 'drop',
        title: `💎 Found ${JEWELS_BY_ID[jid]?.name ?? jid}!`,
        body: `From ${chest.name} → stored safely in Forge → Gem Jewels.`,
        tone: jTier === 3 ? 'violet' : 'emerald',
        spriteKey: 'item_gem',
      });
    }

    // 🗺 Treasure Map Chase Drop
    if (rng() < mapChance) {
      const rM = rng();
      const mapId =
        chestTier === 1 ? 'map_weathered'
        : chestTier === 2 ? (rM < 0.5 ? 'map_weathered' : 'map_gilded')
        : chestTier === 3 ? (rM < 0.75 ? 'map_gilded' : 'map_abyssal')
        : 'map_abyssal';
      itemsOut[mapId] = (itemsOut[mapId] ?? 0) + 1;
      bonuses.mapsFound[mapId] = (bonuses.mapsFound[mapId] ?? 0) + 1;
      routeLoot(mapId, 1);
      ev?.logEntries.push({
        category: 'drop',
        title: `🗺 Found ${ITEMS[mapId]?.name ?? mapId}!`,
        body: `Inside ${chest.name} — start its 3-step Clue Trail in Quests!`,
        tone: 'gold',
        spriteKey: 'item_rune',
      });
    }

    // ✦ Emberborn Lure Charge
    if (rng() < lureChance) {
      state.emberbornLureCharges = (state.emberbornLureCharges ?? 0) + 1;
      bonuses.emberbornLures += 1;
    }

    // 🔥 Awakened Boss Charge (T3–T4)
    if (awakenedChance > 0 && rng() < awakenedChance) {
      state.awakenedBossCharges = (state.awakenedBossCharges ?? 0) + 1;
      bonuses.awakenedCharges += 1;
    }

    // 📖 Tome of Insight (instant XP to lowest skill < 100)
    if (rng() < tomeChance) {
      let lowSkill: SkillId | null = null;
      let lowLv = 100;
      for (const sid of ALL_SKILL_IDS) {
        const lv = state.skills[sid]?.level ?? 1;
        if (lv < 100 && lv < lowLv) {
          lowLv = lv;
          lowSkill = sid;
        }
      }
      if (lowSkill) {
        const baseXp = chestTier === 1 ? 450 : chestTier === 2 ? 1800 : chestTier === 3 ? 6500 : 18000;
        const gain = Math.floor(baseXp * mods.skillXpMult(lowSkill));
        addSkillXp(state, lowSkill, gain, ev);
        bonuses.insightTomeXp += gain;
        bonuses.insightTomeSkillId = lowSkill;
      }
    }

    // 👑 Sovereign Seal (Void Sovereign Cache & Abyssal Hoard)
    if (sealChance > 0 && rng() < sealChance) {
      state.sovereignSeals = (state.sovereignSeals ?? 0) + 1;
      bonuses.sovereignSeals += 1;
    }
    const bonusRoll = rng() < extraRollChance ? 1 : 0;
    const rolls = (chest.chestRolls ?? 3) + bonusRoll;
    for (let r = 0; r < rolls; r++) {
      // Guarantee roll 0 of each chest hits a high-value item (Gear, Skilling Outfit, Refine Stone, or Void Crystal)!
      const useHighValue = r === 0 && highValueEntries.length > 0 && highValueWeight > 0;
      const pool = useHighValue ? highValueEntries : eligibleTable;
      let pick = rng() * (useHighValue ? highValueWeight : totalWeight);
      for (const entry of pool) {
        pick -= entry.weight;
        if (pick <= 0) {
          const q = entry.min + Math.floor(rng() * (entry.max - entry.min + 1));
          const baseIt = ITEMS[entry.itemId];
          if (autoChain && baseIt?.kind === 'chest') {
            const nested = rollChestLoot(state, entry.itemId, q, mods, rng, ev, dest, depth + 1);
            // Nested rollChestLoot already credited its own gold directly at depth === 0? No, depth > 0 doesn't credit state.gold, so handle below via nested.gold!
            // Credit chest-only portion cleanly by tracking gold deltas via ev/state:
            autoGold += nested.gold;
            for (const [nid, nq] of Object.entries(nested.items)) {
              itemsOut[nid] = (itemsOut[nid] ?? 0) + nq;
            }
          } else if (baseIt?.slot && baseIt.kind !== 'potion') {
            for (let k = 0; k < q; k++) {
              const finalId = rollShinyItemId(state, entry.itemId, EMBERFORGED_BASE_CHEST, mods, rng, ev, `From ${chest.name}`);
              const handled = tryAutoHandleLootDrop(state, finalId, 1, rng, ev, dest, false, mods);
              if (handled.handled) {
                // tryAutoHandleLootDrop already credited state.gold/totalGoldEarned/ev.goldGained — track in autoGold only for modal display!
                autoGold += handled.gold ?? 0;
                if (handled.items) {
                  for (const [mid, mq] of Object.entries(handled.items)) {
                    itemsOut[mid] = (itemsOut[mid] ?? 0) + mq;
                  }
                }
              } else {
                itemsOut[finalId] = (itemsOut[finalId] ?? 0) + 1;
                routeLoot(finalId, 1);
              }
            }
          } else {
            if (baseIt?.kind === 'bone') {
              itemsOut[entry.itemId] = (itemsOut[entry.itemId] ?? 0) + q;
              addItemOrAutoOpenChest(state, entry.itemId, q, mods, rng, ev, dest);
            } else {
              const handled = tryAutoHandleLootDrop(state, entry.itemId, q, rng, ev, dest, false, mods);
              if (handled.handled) {
                // Already credited inside tryAutoHandleLootDrop — do NOT double-credit state.gold!
                autoGold += handled.gold ?? 0;
                if (handled.items) {
                  for (const [mid, mq] of Object.entries(handled.items)) {
                    itemsOut[mid] = (itemsOut[mid] ?? 0) + mq;
                  }
                }
              } else {
                itemsOut[entry.itemId] = (itemsOut[entry.itemId] ?? 0) + q;
                routeLoot(entry.itemId, q);
              }
            }
          }
          break;
        }
      }
    }
  }

  // Credit ONLY chest-native gold (auto-sell/auto-salvage gold was already credited inside tryAutoHandleLootDrop)!
  if (chestGold > 0) {
    state.gold += chestGold;
    state.totalGoldEarned += chestGold;
    if (ev) ev.goldGained += chestGold;
  }
  const totalGold = chestGold + autoGold;

  // Shared Lucky Drop Table roll per chest opened (< 2% trigger chance)
  const chestLuckyChance = getChestLuckyTriggerChance(chestId);
  for (let i = 0; i < count; i++) {
    if (rng() < chestLuckyChance) {
      const lk = rollLuckyDropTable(state, rng);
      state.luckyDropsFound = (state.luckyDropsFound ?? 0) + 1;
      const lkName = ITEMS[lk.itemId]?.name ?? lk.itemId;
      itemsOut[lk.itemId] = (itemsOut[lk.itemId] ?? 0) + lk.qty;
      routeLoot(lk.itemId, lk.qty);
      ev?.sounds.push('levelup');
      ev?.notifications.push({
        title: lk.isEternal
          ? '∞🍀 ETERNAL LUCKY JACKPOT!'
          : lk.isJackpot
            ? '✨🍀 EMBERFORGED LUCKY JACKPOT!'
            : '🍀 LUCKY DROP!',
        body: `${lk.qty}× ${lkName} from ${chest.name}`,
        tone: lk.isEternal ? 'violet' : 'emerald',
        spriteKey: ITEMS[lk.itemId]?.spriteKey ?? 'sys_chest',
      });
      ev?.logEntries.push({
        category: 'drop',
        title: `🍀 Lucky Drop: ${lk.qty}× ${lkName}`,
        body: lk.isJackpot
          ? `Prismatic Jackpot inside ${chest.name}! (${(chestLuckyChance * 100).toFixed(2)}% chance)`
          : `Shared Lucky Table (${(chestLuckyChance * 100).toFixed(2)}% trigger chance)`,
        tone: 'lucky',
        spriteKey: ITEMS[lk.itemId]?.spriteKey ?? 'sys_chest',
      });
    }
  }

  return { gold: totalGold, items: itemsOut, bonuses };
}

export function addItemOrAutoOpenChest(
  state: GameState,
  itemId: string,
  qty: number,
  mods: ComputedModifiers,
  rng: () => number,
  ev?: TickEvents,
  dest: 'inventory' | 'bank' | 'loot_box' = 'inventory',
  isCrafted = false,
): void {
  const item = ITEMS[itemId];
  // Auto-Bury Bones upgrade (1.5× Prayer Points restore for effortless sustainability!)
  if (
    item?.kind === 'bone' &&
    item.prayerRestore &&
    state.autoBuryBonesEnabled &&
    (state.qolUpgrades.qol_auto_bury ?? 0) >= 1
  ) {
    const count = Math.floor(qty);
    if (count > 0) {
      const gained = Math.ceil(item.prayerRestore * 1.5 * 1.3) * count;
      state.prayerPoints = Math.min(mods.maxPrayer, state.prayerPoints + gained);
      state.bonesOffered = (state.bonesOffered ?? 0) + count;
      const xp = Math.floor(item.prayerRestore * 7.5 * count * mods.skillXpMult('prayer'));
      addSkillXp(state, 'prayer', xp, ev);
      recordDiscoveredItem(state, itemId, ev);
      if (state.activeCombat) {
        state.activeCombat.recentLogs.unshift(`🔥 Auto-buried ${count}× ${item.name} (+${gained} Blessings)`);
        if (state.activeCombat.recentLogs.length > 10) state.activeCombat.recentLogs.length = 10;
      }
    }
    return;
  }
  const autoOpen = Boolean(
    item?.kind === 'chest' &&
      (state.rebirthCount ?? 0) >= 1 &&
      state.autoOpenChestsEnabled &&
      (state.qolUpgrades.qol_auto_open_chests ?? 0) >= 1,
  );
  if (autoOpen) {
    recordDiscoveredItem(state, itemId, ev);
    const res = rollChestLoot(state, itemId, qty, mods, rng, ev, dest, 0);
    ev?.sounds.push('chest');
    const summary = Object.entries(res.items)
      .slice(0, 4)
      .map(([id, q]) => `${q}× ${ITEMS[id]?.name ?? id}`)
      .join(', ');
    ev?.notifications.push({
      title: `🔑 Auto-Opened ${qty}× ${item.name}`,
      body: `+${res.gold.toLocaleString()}g${summary ? ` · ${summary}` : ''}${dest === 'loot_box' ? ' (in Loot Box)' : ''}`,
      tone: 'violet',
      spriteKey: item.spriteKey,
    });
    return;
  }
  if (tryAutoHandleLootDrop(state, itemId, qty, rng, ev, dest, isCrafted, mods).handled) {
    return;
  }
  if (dest === 'bank') addItemToBank(state, itemId, qty, ev);
  else if (dest === 'loot_box') addItemToLootBox(state, itemId, qty, ev);
  else addItemToInventory(state, itemId, qty, ev);
}

export function grantPetBondXp(
  state: GameState,
  amount: number,
  ev?: TickEvents,
  specificPetId?: string | null,
  mods?: ComputedModifiers,
): void {
  const bcLv = state.skills.beastcraft?.level ?? 1;
  // Prefer computed modifiers (Beastcraft level passive + Beastmaster gear/set Pet Bond XP); fall back to level-only scaling.
  const bondMult = mods?.petBondXpMult ?? 1 + (bcLv >= 100 ? 100 : Math.max(0, bcLv - 1)) * 0.003;
  const scaledAmt = Math.max(1, Math.round(amount * bondMult));
  const supportAmt = Math.max(1, Math.round(scaledAmt * 0.5));
  const targets = specificPetId
    ? [specificPetId]
    : [state.activePetId];
  let supportTarget: string | null = null;
  if (!specificPetId) {
    if (state.rebirthCount >= 3 && state.secondaryPetId && state.secondaryPetId !== state.activePetId) {
      targets.push(state.secondaryPetId);
    }
    if (
      bcLv >= BEASTCRAFT_SUPPORT_PET_LEVEL &&
      state.supportPetId &&
      !targets.includes(state.supportPetId)
    ) {
      targets.push(state.supportPetId);
      supportTarget = state.supportPetId;
    }
  }
  if (amount <= 0) return;
  if (!state.petBondXp) state.petBondXp = {};
  for (const petId of targets) {
    if (!petId || !state.ownedPets.includes(petId)) continue;
    const prevRank = getPetBondInfo(state.petBondXp[petId] ?? 0).rank;
    state.petBondXp[petId] = (state.petBondXp[petId] ?? 0) + (petId === supportTarget ? supportAmt : scaledAmt);
    const nextInfo = getPetBondInfo(state.petBondXp[petId]);
    if (nextInfo.rank > prevRank && ev) {
      const petName = PETS.find((p) => p.id === petId)?.name ?? 'Companion';
      ev.logEntries.push({
        category: 'event',
        title: `🐾 ${petName} Bond Lv ${nextInfo.rank}!`,
        body: `Pet passives & companion skill now ${nextInfo.bonusPctLabel}!`,
        tone: 'violet',
        spriteKey: PETS.find((p) => p.id === petId)?.spriteKey,
      });
    }
  }
}

export function autoEquipBestTools(state: GameState): string[] {
  if (!state.autoEquipBestToolUnlocked || state.autoEquipBestToolEnabled === false) return [];
  const excluded = new Set(state.settings.autoEquipExcludedSlots ?? []);
  const protectEternalPinnacle = state.settings.protectEternalPinnacle !== false;
  const activeSetIdx = state.activeEquipmentSet;
  const priority =
    state.settings.loadoutPriorities?.[activeSetIdx] ?? (activeSetIdx === 3 ? 'active_skill' : 'balanced');
  const slots: Array<{ slot: 'toolPickaxe' | 'toolHatchet' | 'toolRod'; skill: SkillId }> = [
    { slot: 'toolPickaxe', skill: 'mining' },
    { slot: 'toolHatchet', skill: 'woodcutting' },
    { slot: 'toolRod', skill: 'fishing' },
  ];
  const equippedIds: string[] = [];
  const candidateIds = new Set<string>([
    ...Object.keys(state.bank).filter((id) => (state.bank[id] ?? 0) > 0),
    ...Object.keys(state.inventory ?? {}).filter((id) => (state.inventory[id] ?? 0) > 0),
  ]);
  for (const { slot, skill } of slots) {
    if (excluded.has(slot)) continue;
    const curId = state.equipmentSets[activeSetIdx][slot];
    const curItem = curId ? ITEMS[curId] : null;
    const curIsProtected =
      protectEternalPinnacle && Boolean(curItem?.isEternal || curItem?.isPinnacle);
    let bestId = curId;
    let bestScore = scoreItemPower(
      curId,
      'skilling',
      curId ? state.itemRefinement[curId] ?? 0 : 0,
      priority,
      skill,
    );
    for (const cid of candidateIds) {
      if (cid === curId) continue;
      const it = ITEMS[cid];
      if (!it || it.slot !== slot || it.stats?.toolSkill !== skill) continue;
      if (!canWearItem(state, it)) continue;
      if (curIsProtected && !it.isEternal && !it.isPinnacle) continue;
      const sc = scoreItemPower(
        cid,
        'skilling',
        state.itemRefinement[cid] ?? 0,
        priority,
        skill,
      );
      if (sc > bestScore + 0.5) {
        bestScore = sc;
        bestId = cid;
      }
    }
    if (bestId && bestId !== curId) {
      if (state.settings.syncToolsAcrossLoadouts !== false) {
        for (const eq of state.equipmentSets) eq[slot] = bestId;
      } else {
        state.equipmentSets[activeSetIdx][slot] = bestId;
      }
      equippedIds.push(ITEMS[bestId]?.name ?? bestId);
    }
  }
  return equippedIds;
}

export interface SuccessChanceBreakdown {
  base: number;
  tierPenalty: number;
  overLevelBonus: number;
  agilityBonus: number;
  gearAndPerkBonus: number;
  raw: number;
  final: number;
  minCap: number;
  maxCap: number;
}

export function getThievingSuccessBreakdown(
  state: GameState,
  levelReq: number,
  bonus = 0,
): SuccessChanceBreakdown {
  const thvLv = state.skills.thieving?.level ?? 1;
  const agilLv = state.skills.agility?.level ?? 1;
  const clampedReq = Math.max(1, Math.min(95, levelReq));
  const base = 0.95;
  const tierPenalty = ((clampedReq - 1) / 94) * 0.35; // 0% at Lv 1 -> -35% at Lv 95 (60% base)
  const overLevelBonus = Math.max(0, thvLv - levelReq) * 0.003;
  const agilityBonus = agilLv * 0.0015;
  const raw = base - tierPenalty + overLevelBonus + agilityBonus + bonus;
  const minCap = 0.35;
  const maxCap = 0.98;
  return {
    base,
    tierPenalty,
    overLevelBonus,
    agilityBonus,
    gearAndPerkBonus: bonus,
    raw,
    final: Math.max(minCap, Math.min(maxCap, raw)),
    minCap,
    maxCap,
  };
}

export function getThievingSuccessChance(state: GameState, levelReq: number, bonus = 0): number {
  return getThievingSuccessBreakdown(state, levelReq, bonus).final;
}

export function getAgilitySuccessBreakdown(
  state: GameState,
  trialLevelReq: number,
  stance: AgilityStance = state.agilityStance ?? 'balanced',
  dodgeBonus = 0,
): SuccessChanceBreakdown {
  const agilLv = state.skills.agility?.level ?? 1;
  const clampedReq = Math.max(1, Math.min(90, trialLevelReq));
  const base = STANCE_CONFIG[stance]?.successChance ?? STANCE_CONFIG.balanced.successChance;
  const tierPenalty = ((clampedReq - 1) / 89) * 0.35; // 0% at Lv 1 -> -35% at Lv 90 (60% Safe / 51% Balanced / 35% Reckless)
  const overLevelBonus = Math.max(0, agilLv - trialLevelReq) * 0.0035;
  const raw = base - tierPenalty + overLevelBonus + dodgeBonus;
  const minCap = 0.25;
  const maxCap = 0.98;
  return {
    base,
    tierPenalty,
    overLevelBonus,
    agilityBonus: 0,
    gearAndPerkBonus: dodgeBonus,
    raw,
    final: Math.max(minCap, Math.min(maxCap, raw)),
    minCap,
    maxCap,
  };
}

export function getAgilitySuccessChance(
  state: GameState,
  trialLevelReq: number,
  stance: AgilityStance = state.agilityStance ?? 'balanced',
  dodgeBonus = 0,
): number {
  return getAgilitySuccessBreakdown(state, trialLevelReq, stance, dodgeBonus).final;
}

export function getOwnedQty(state: GameState, itemId: string): number {
  return (state.bank[itemId] ?? 0) + (state.inventory?.[itemId] ?? 0);
}

export function eatFood(state: GameState, mods: ComputedModifiers, ev?: TickEvents): boolean {
  if (state.activeCombat && mods.disableCombatFood) return false;
  const foodId = state.equippedFoodId;
  if (!foodId) return false;
  const item = ITEMS[foodId];
  if (!item || !item.healAmount) return false;
  if (state.currentHp >= mods.maxHp) return false;
  if (state.activeCombat && state.activeCombat.mode === 'boss_rush') {
    if ((state.activeCombat.bossRushFoodRemaining ?? 0) <= 0) return false;
  }
  if (!consumeOwnedItem(state, foodId, 1, ev)) return false;
  if (state.activeCombat && state.activeCombat.mode === 'boss_rush') {
    state.activeCombat.bossRushFoodRemaining = Math.max(0, (state.activeCombat.bossRushFoodRemaining ?? 0) - 1);
  }
  const heal = Math.floor(item.healAmount * mods.foodHealingMult);
  state.currentHp = Math.min(mods.maxHp, state.currentHp + heal);
  if (state.activeCombat) {
    state.activeCombat.lastHealAmount = heal;
    state.activeCombat.lastHealSeq += 1;
  }
  ev?.sounds.push('heal');
  return true;
}

export function tryAutoEat(state: GameState, mods: ComputedModifiers, ev?: TickEvents): boolean {
  if (state.activeCombat && mods.disableCombatFood) return false;
  if (
    !state.autoEatEnabled ||
    mods.autoEatTier <= 0 ||
    state.currentHp <= 0 ||
    state.currentHp > mods.maxHp * mods.autoEatThresholdPct
  ) {
    return false;
  }
  let ate = false;
  const targetHp = mods.maxHp * Math.min(0.92, mods.autoEatThresholdPct + 0.35);
  while (state.currentHp < targetHp) {
    if (!eatFood(state, mods, ev)) break;
    ate = true;
  }
  return ate;
}

export function getThievingFailDamage(actionLevelReq: number, mods: ComputedModifiers): number {
  const raw = Math.max(2, Math.floor(mods.maxHp * (0.04 + actionLevelReq * 0.0014)));
  return Math.max(1, Math.floor(raw * (1 - mods.damageReduction / 100)));
}

export function getWayfaringTrapDamage(stance: AgilityStance, mods: ComputedModifiers): number {
  const stCfg = STANCE_CONFIG[stance];
  const raw = Math.max(2, Math.floor(mods.maxHp * stCfg.hpLossPct));
  return Math.max(1, Math.floor(raw * (1 - (mods.damageReduction * 0.5) / 100)));
}

export interface SkillingSafetyReport {
  maxHitDmg: number;
  autoEatThresholdHp: number;
  hasFood: boolean;
  status: 'SAFE' | 'RISKY' | 'LETHAL';
}

export function calculateSkillingSafety(
  state: GameState,
  maxHitDmg: number,
  mods: ComputedModifiers,
): SkillingSafetyReport {
  const autoEatThresholdHp = Math.floor(mods.maxHp * mods.autoEatThresholdPct);
  const hasFood = Boolean(state.equippedFoodId && getOwnedQty(state, state.equippedFoodId) > 0);
  let status: 'SAFE' | 'RISKY' | 'LETHAL' = 'LETHAL';
  if (state.autoEatEnabled && hasFood && mods.autoEatTier > 0) {
    if (maxHitDmg <= autoEatThresholdHp) status = 'SAFE';
    else if (maxHitDmg <= mods.maxHp * 0.72) status = 'RISKY';
    else status = 'LETHAL';
  } else if (maxHitDmg <= mods.maxHp * 0.12) {
    status = 'RISKY';
  } else {
    status = 'LETHAL';
  }
  return { maxHitDmg, autoEatThresholdHp, hasFood, status };
}

export function consumeItemFromBank(state: GameState, itemId: string, qty: number, ev?: TickEvents): boolean {
  if (!Number.isFinite(qty) || qty <= 0) return false;
  const count = Math.floor(qty);
  if (count <= 0) return false;
  const have = state.bank[itemId] ?? 0;
  if (have < count) return false;
  const remaining = have - count;
  if (remaining <= 0) {
    delete state.bank[itemId];
    if (state.bankPlaceholdersEnabled) {
      if (!state.bankPlaceholders) state.bankPlaceholders = [];
      if (!state.bankPlaceholders.includes(itemId)) state.bankPlaceholders.push(itemId);
    }
  } else state.bank[itemId] = remaining;
  if (ev) {
    ev.itemsConsumed[itemId] = (ev.itemsConsumed[itemId] ?? 0) + count;
  }
  return true;
}

export function consumeOwnedItem(state: GameState, itemId: string, qty: number, ev?: TickEvents): boolean {
  if (!Number.isFinite(qty) || qty <= 0) return false;
  const count = Math.floor(qty);
  if (count <= 0) return false;
  if (getOwnedQty(state, itemId) < count) return false;
  let need = count;
  const invHave = state.inventory?.[itemId] ?? 0;
  if (invHave > 0) {
    const takeInv = Math.min(invHave, need);
    state.inventory[itemId] -= takeInv;
    if (state.inventory[itemId] <= 0) delete state.inventory[itemId];
    need -= takeInv;
    if (ev) ev.itemsConsumed[itemId] = (ev.itemsConsumed[itemId] ?? 0) + takeInv;
  }
  if (need > 0) {
    consumeItemFromBank(state, itemId, need, ev);
  }
  return true;
}

export function addSkillXp(state: GameState, skillId: SkillId, rawXp: number, ev?: TickEvents): void {
  if (rawXp <= 0) return;
  const s = state.skills[skillId];
  const prevLevel = s.level;
  s.xp += rawXp;
  const newLevel = levelForXp(s.xp);
  s.level = newLevel;
  if (ev) {
    ev.xpGained[skillId] = (ev.xpGained[skillId] ?? 0) + rawXp;
  }
  if (newLevel > prevLevel) {
    if (ev) {
      ev.levelsGained.push({ skillId, from: prevLevel, to: newLevel });
      ev.sounds.push('levelup');
      ev.notifications.push({
        title: `${SKILLS[skillId].name} Level ${newLevel}!`,
        body: newLevel === MAX_SKILL_LEVEL ? `Master Perk unlocked + Master Mantle awarded!` : undefined,
        tone: newLevel === MAX_SKILL_LEVEL ? 'gold' : 'emerald',
        spriteKey: `skill_${skillId}`,
      });
    }
    if (newLevel === MAX_SKILL_LEVEL) {
      const capeId = SKILLS[skillId].skillcapeId;
      if (capeId && (state.bank[capeId] ?? 0) === 0) {
        addItemToBank(state, capeId, 1, ev);
      }
      const allMax = Object.values(state.skills).every((sk) => sk.level >= MAX_SKILL_LEVEL);
      if (allMax && (state.bank.cape_max ?? 0) === 0) {
        addItemToBank(state, 'cape_max', 1, ev);
        ev?.notifications.push({
          title: 'Thornkeep Sovereign Mantle Awarded!',
          body: 'You have mastered all 22 skills to Level 100!',
          tone: 'gold',
          spriteKey: 'item_cape',
        });
      }
    }
    refreshMetaLevels(state);
  }
}

export function refreshMetaLevels(state: GameState): void {
  state.metaTotalLevel = Object.values(state.skills).reduce((sum, s) => sum + s.level, 0);
  state.metaCombatLevel = computeCombatLevel({
    attack: state.skills.attack.level,
    defence: state.skills.defence.level,
    ranged: state.skills.ranged.level,
    magic: state.skills.magic.level,
    hitpoints: state.skills.hitpoints.level,
    prayer: state.skills.prayer.level,
  });
}

export function consumeEquippedPotionCharge(state: GameState, ev?: TickEvents): void {
  const potId = state.equipmentSets[state.activeEquipmentSet].potion;
  if (!potId) return;
  const cur = state.activePotionCharges[potId] ?? 0;
  if (cur > 0) {
    state.activePotionCharges[potId] = cur - 1;
    if (cur - 1 <= 0) {
      const hasAutoPot = (state.qolUpgrades.qol_auto_potion ?? 0) >= 1;
      const canRestock = hasAutoPot && state.autoRestockPotionEnabled !== false;
      const nextCharges = Math.round((ITEMS[potId]?.potionCharges ?? 25) * (hasAutoPot ? 1.25 : 1));
      if (canRestock && (state.bank[potId] ?? 0) > 0) {
        consumeItemFromBank(state, potId, 1, ev);
        state.activePotionCharges[potId] = nextCharges;
      } else if (canRestock && (state.inventory?.[potId] ?? 0) > 0) {
        state.inventory[potId] -= 1;
        if (state.inventory[potId] <= 0) delete state.inventory[potId];
        if (ev) ev.itemsConsumed[potId] = (ev.itemsConsumed[potId] ?? 0) + 1;
        state.activePotionCharges[potId] = nextCharges;
      } else {
        for (const eq of state.equipmentSets) {
          if (eq.potion === potId) eq.potion = null;
        }
      }
    }
  }
}

export function scorePetForCombatStyle(pet: PetDef, style: CombatStyle): number {
  const m = pet.passiveModifiers;
  const styleBonus =
    style === 'melee'
      ? m.meleeDamagePct ?? 0
      : style === 'ranged'
        ? m.rangedDamagePct ?? 0
        : m.magicDamagePct ?? 0;
  // Exact style bonus dominates, then global damage, speed, crit, lifesteal, DR, and companion power
  return (
    styleBonus * 1000 +
    (m.damagePct ?? 0) * 40 +
    (m.attackSpeedPct ?? 0) * 25 +
    (m.critChancePct ?? 0) * 20 +
    (m.critDamagePct ?? 0) * 12 +
    (m.lifestealPct ?? 0) * 15 +
    (m.damageReductionPct ?? 0) * 18 +
    (pet.companionSkillKind === 'strike' || pet.companionSkillKind === 'hex' ? pet.companionSkillPower * 0.5 : 0)
  );
}

export function scorePetForSkill(state: GameState, pet: PetDef, skillId: SkillId): number {
  const m = pet.passiveModifiers;
  let score =
    (m.skillXpPct?.[skillId] ?? 0) * 60 +
    (m.skillDoublingPct?.[skillId] ?? 0) * 55 +
    (m.skillMasterworkPct?.[skillId] ?? 0) * 55 +
    (m.skillIntervalReductionPct?.[skillId] ?? 0) * 65;

  if (skillId === 'cultivating') {
    score += (m.farmYieldPct ?? 0) * 55 + (m.farmSpeedPct ?? 0) * 55;
  } else if (skillId === 'beastcraft') {
    score += (m.petBondXpPct ?? 0) * 45 + (m.eggHatchSpeedPct ?? 0) * 40 + (m.petChancePct ?? 0) * 35;
  } else if (skillId === 'thieving') {
    score += (m.thievingSuccessPct ?? 0) * 55 + (m.goldPct ?? 0) * 20 + (m.dropRatePct ?? 0) * 15;
  } else if (skillId === 'agility') {
    score += (m.agilityDodgePct ?? 0) * 55;
  } else if (skillId === 'prayer') {
    score += (m.prayerCostReductionPct ?? 0) * 40;
  } else if (skillId === 'slayer') {
    score += (m.slayerCoinsPct ?? 0) * 45;
  }

  if (pet.sourceSkill === skillId) score += 200;
  if (score <= 0) return 0;

  const bondRank = getPetBondInfo(state.petBondXp?.[pet.id] ?? 0).rank;
  const awkMult = state.awakenedPets?.includes(pet.id) ? 1.25 : 1;
  return score * (1 + bondRank * 0.03) * awkMult;
}

export function selectBestCombatPet(state: GameState, style: CombatStyle): PetDef | null {
  if (!state.ownedPets || state.ownedPets.length === 0) return null;
  let best: PetDef | null = null;
  let bestScore = -1;
  for (const pet of PETS) {
    if (!state.ownedPets.includes(pet.id)) continue;
    const raw = scorePetForCombatStyle(pet, style);
    const bondRank = getPetBondInfo(state.petBondXp?.[pet.id] ?? 0).rank;
    const awkMult = state.awakenedPets?.includes(pet.id) ? 1.08 : 1;
    const score = raw > 0 ? raw * awkMult + bondRank * 0.5 : raw;
    if (score > bestScore) {
      bestScore = score;
      best = pet;
    }
  }
  return best;
}

export function autoEquipMatchingPet(
  state: GameState,
  opts: { skillId?: SkillId; combatStyle?: CombatStyle; zoneId?: string; isBoss?: boolean; bossId?: string },
): string | null {
  if ((state.qolUpgrades.qol_auto_pet ?? 0) < 1 || !state.autoEquipPetEnabled) return null;
  let match: PetDef | null = null;
  if (opts.skillId) {
    let bestScore = 0;
    for (const pet of PETS) {
      if (!state.ownedPets.includes(pet.id)) continue;
      const sc = scorePetForSkill(state, pet, opts.skillId);
      if (sc > bestScore) {
        bestScore = sc;
        match = pet;
      }
    }
  } else {
    // Combat: pick the owned pet with the highest bonus for the active Combat Style (Melee/Ranged/Magic)!
    match = selectBestCombatPet(state, opts.combatStyle ?? state.combatStyle);
    if (!match && opts.isBoss && opts.bossId) {
      match =
        PETS.find((p) => p.sourceType === 'boss' && p.sourceBossId === opts.bossId && state.ownedPets.includes(p.id)) ??
        null;
    }
    if (!match && opts.zoneId) {
      match =
        PETS.find((p) => p.sourceType === 'combat' && p.sourceZoneId === opts.zoneId && state.ownedPets.includes(p.id)) ??
        null;
    }
  }
  if (match && state.activePetId !== match.id) {
    const prevActive = state.activePetId;
    state.activePetId = match.id;
    // Prevent R3+ secondaryPetId and BC Lv 75 supportPetId collisions from double-slotting or silently disabling slots!
    if (state.secondaryPetId === match.id) {
      state.secondaryPetId =
        prevActive && prevActive !== match.id && prevActive !== state.supportPetId ? prevActive : null;
    }
    if (state.supportPetId === match.id) {
      state.supportPetId =
        prevActive && prevActive !== match.id && prevActive !== state.secondaryPetId ? prevActive : null;
    }
    if (state.secondaryPetId && state.secondaryPetId === state.supportPetId) {
      state.supportPetId = null;
    }
    return match.name;
  }
  if (state.activePetId) {
    if (state.secondaryPetId === state.activePetId) state.secondaryPetId = null;
    if (state.supportPetId === state.activePetId) state.supportPetId = null;
  }
  if (state.secondaryPetId && state.secondaryPetId === state.supportPetId) {
    state.supportPetId = null;
  }
  return null;
}

export const MAX_EFFECTIVE_PET_CHANCE = 0.015; // 1.5% hard cap even with all pet-find bonuses stacked
export const FARMING_PET_MIN_BASE_CHANCE = 0.0025; // 0.25%
export const FARMING_PET_MAX_BASE_CHANCE = 0.0065; // 0.65%

export function getExpeditionPetBaseChance(missionId: string): number {
  if (missionId === 'exp_woods') return 0.0035;
  if (missionId === 'exp_crypts') return 0.0045;
  if (missionId === 'exp_citadel') return 0.0055;
  return 0.0065;
}

export function getFarmingPetBaseChance(growTimeMs: number): number {
  const minMs = 45_000;
  const maxMs = 600_000;
  const t = Math.max(0, Math.min(1, (growTimeMs - minMs) / (maxMs - minMs)));
  return FARMING_PET_MIN_BASE_CHANCE + t * (FARMING_PET_MAX_BASE_CHANCE - FARMING_PET_MIN_BASE_CHANCE);
}

export function getEffectivePetChance(
  baseRate: number,
  petChanceMult: number,
  _dryCount = 0,
  _isBossPet = false,
): { baseEffective: number; pityMult: number; finalChance: number; expected: number } {
  const baseEffective = Math.min(MAX_EFFECTIVE_PET_CHANCE, baseRate * petChanceMult);
  const expected = Math.max(1, Math.round(1 / Math.max(0.0001, baseEffective)));
  return { baseEffective, pityMult: 1, finalChance: baseEffective, expected };
}

export function rollMysteryEggDrop(
  state: GameState,
  eggId: EggTierId,
  baseChance: number,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
): boolean {
  const egg = MYSTERY_EGGS_BY_ID[eggId];
  if (!egg) return false;
  const eff = Math.min(0.06, baseChance * mods.petChanceMult);
  if (rng() < eff) {
    addItemToBank(state, eggId, 1, ev);
    ev.sounds.push('pet');
    ev.notifications.push({
      title: `🥚 Mystery Egg Found: ${egg.name}!`,
      body: 'Open Pets to place it in your Incubator.',
      tone: 'violet',
      spriteKey: egg.spriteKey,
    });
    ev.logEntries.push({
      category: 'drop',
      title: `🥚 Mystery Egg Found: ${egg.name}`,
      body: `${(eff * 100).toFixed(2)}% chance · Hatch in Pets → Incubator`,
      tone: 'violet',
      spriteKey: egg.spriteKey,
    });
    return true;
  }
  return false;
}

export function claimBeastExpedition(
  state: GameState,
  slotIndex: number,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
): boolean {
  if (!Array.isArray(state.beastExpeditions) || state.beastExpeditions.length !== 3) {
    state.beastExpeditions = createDefaultBeastExpeditions();
  }
  const slot = state.beastExpeditions[slotIndex];
  if (!slot || !slot.missionId || !slot.ready) return false;
  const mission = BEAST_EXPEDITIONS_BY_ID[slot.missionId];
  if (!mission) return false;
  const petMult = slot.petId && state.ownedPets.includes(slot.petId) ? 1.25 : 1.0;

  const xp = Math.max(1, Math.floor(mission.beastcraftXp * mods.skillXpMult('beastcraft') * petMult));
  addSkillXp(state, 'beastcraft', xp, ev);
  const rawGold = (mission.goldMin + rng() * (mission.goldMax - mission.goldMin)) * DIRECT_GOLD_DROP_MULT;
  const goldGain = Math.max(1, Math.floor(rawGold * mods.goldMult * petMult));
  state.gold += goldGain;
  state.totalGoldEarned += goldGain;
  ev.goldGained += goldGain;

  const legacyTrophBonus = mission.trophiesMax > 0
    ? Math.max(
        0,
        Math.floor((mission.trophiesMin + rng() * (mission.trophiesMax - mission.trophiesMin + 1)) * (mods.huntingTrophyMult ?? 1) * petMult),
      )
    : 0;
  const expBonusGold = legacyTrophBonus * 120;
  if (expBonusGold > 0) {
    state.gold += expBonusGold;
    state.totalGoldEarned += expBonusGold;
    ev.goldGained += expBonusGold;
  }

  for (const r of mission.guaranteedRewards) {
    const qty = Math.max(1, Math.round((r.min + rng() * (r.max - r.min)) * petMult));
    addItemToBank(state, r.itemId, qty, ev);
  }
  for (const b of mission.bonusRewards) {
    if (rng() < Math.min(0.95, b.chance * petMult)) {
      const qty = Math.max(1, Math.round(b.min + rng() * (b.max - b.min)));
      addItemToBank(state, b.itemId, qty, ev);
    }
  }
  if (slot.petId && state.ownedPets.includes(slot.petId)) {
    grantPetBondXp(state, mission.bondXpForPet, ev, slot.petId, mods);
  }
  state.totalExpeditionsCompleted = (state.totalExpeditionsCompleted ?? 0) + 1;
  const expPetBase = getExpeditionPetBaseChance(mission.id);
  rollPetDrop(state, 'skill', mods, ev, rng, {
    skillId: 'beastcraft',
    expeditionId: mission.id,
    baseChanceOverride: expPetBase,
  });
  ev.notifications.push({
    title: 'Expedition Returned!',
    body: `${mission.name}: +${xp.toLocaleString()} BC XP, +${(goldGain + expBonusGold).toLocaleString()}g`,
    tone: 'emerald',
    spriteKey: 'skill_beastcraft',
  });
  ev.sounds.push('chest');

  if (state.beastAutoDispatch && (state.qolUpgrades.qol_beast_auto_dispatch ?? 0) >= 1) {
    const highestId = getHighestUnlockedExpeditionId(state);
    const highestMission = BEAST_EXPEDITIONS_BY_ID[highestId];
    const nextMission = highestMission && highestMission.levelReq > mission.levelReq ? highestMission : mission;
    slot.missionId = nextMission.id;
    slot.petId = pickLowestBondAvailablePet(state, slotIndex);
    slot.elapsedMs = 0;
    slot.durationMs = getExpeditionDurationMs(state, nextMission.durationMs);
    slot.ready = false;
  } else {
    slot.missionId = null;
    slot.petId = null;
    slot.elapsedMs = 0;
    slot.durationMs = 0;
    slot.ready = false;
  }
  return true;
}

export function tickBeastExpeditions(
  state: GameState,
  dtMs: number,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
): void {
  if (!Array.isArray(state.beastExpeditions) || state.beastExpeditions.length !== 3) {
    state.beastExpeditions = createDefaultBeastExpeditions();
  }
  const autoOn = Boolean(state.beastAutoDispatch && (state.qolUpgrades.qol_beast_auto_dispatch ?? 0) >= 1);
  const unlockedSlots = getUnlockedBeastExpeditionSlots(state);
  // Speed (Sanctuary + Turbo) is baked into durationMs at dispatch, so expeditions tick at 100% real time with overshoot carry-over.
  for (let i = 0; i < state.beastExpeditions.length; i++) {
    const slot = state.beastExpeditions[i];
    if (!slot) continue;
    let remaining = Math.max(0, dtMs);
    let iter = 0;
    while (iter < 500) {
      iter += 1;
      if (!slot.missionId) {
        if (autoOn && i < unlockedSlots) {
          const missionId = getHighestUnlockedExpeditionId(state);
          const mission = BEAST_EXPEDITIONS_BY_ID[missionId];
          if (mission) {
            slot.missionId = missionId;
            slot.petId = pickLowestBondAvailablePet(state, i);
            slot.elapsedMs = 0;
            slot.durationMs = getExpeditionDurationMs(state, mission.durationMs);
            slot.ready = false;
          } else {
            break;
          }
        } else {
          break;
        }
      }
      if (slot.ready) {
        if (autoOn) {
          claimBeastExpedition(state, i, mods, ev, rng);
          if (remaining <= 0) break;
          continue;
        }
        break;
      }
      if (remaining <= 0) break;
      const needed = Math.max(1, slot.durationMs - slot.elapsedMs);
      if (remaining >= needed) {
        remaining -= needed;
        slot.elapsedMs = slot.durationMs;
        slot.ready = true;
        if (autoOn) {
          claimBeastExpedition(state, i, mods, ev, rng);
          continue;
        }
        ev.notifications.push({
          title: 'Expedition Ready!',
          body: `${BEAST_EXPEDITIONS_BY_ID[slot.missionId]?.name ?? 'Beast Expedition'} has returned to Beastcraft.`,
          tone: 'gold',
          spriteKey: 'skill_beastcraft',
        });
        break;
      }
      slot.elapsedMs += remaining;
      remaining = 0;
      break;
    }
  }
}

export function tickIncubatorSlots(
  state: GameState,
  dtMs: number,
  ev: TickEvents,
  hatchSpeedMult = 1,
): void {
  if (!Array.isArray(state.incubatorSlots) || state.incubatorSlots.length === 0) {
    state.incubatorSlots = createDefaultIncubatorSlots();
  }
  const effDt = dtMs * Math.max(0.5, hatchSpeedMult);
  for (const slot of state.incubatorSlots) {
    if (!slot.eggId || slot.ready) continue;
    slot.elapsedMs += effDt;
    if (slot.elapsedMs >= slot.hatchTimeMs) {
      slot.elapsedMs = slot.hatchTimeMs;
      slot.ready = true;
      ev.eggsReady += 1;
      const egg = MYSTERY_EGGS_BY_ID[slot.eggId];
      ev.sounds.push('pet');
      ev.notifications.push({
        title: '🥚 Mystery Egg Ready to Hatch!',
        body: `Open Pets to hatch your ${egg?.name ?? 'Mystery Egg'}.`,
        tone: 'violet',
        spriteKey: egg?.spriteKey ?? 'item_egg_verdant',
      });
    }
  }
}

export function rollPetDrop(
  state: GameState,
  sourceType: 'skill' | 'combat' | 'boss',
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
  opts?: {
    skillId?: SkillId;
    actionId?: string;
    expeditionId?: string;
    zoneId?: string;
    bossId?: string;
    baseChanceOverride?: number;
  },
): void {
  for (const pet of PETS) {
    if (state.ownedPets.includes(pet.id)) continue;
    if (pet.sourceType !== sourceType) continue;
    if (sourceType === 'skill') {
      if (opts?.expeditionId) {
        if (pet.sourceExpeditionId !== opts.expeditionId) continue;
      } else {
        if (pet.sourceSkill !== opts?.skillId) continue;
        if (pet.sourceActionIds && pet.sourceActionIds.length > 0) {
          if (!opts?.actionId || !pet.sourceActionIds.includes(opts.actionId)) continue;
        }
      }
    }
    if (sourceType === 'combat' && pet.sourceZoneId && pet.sourceZoneId !== opts?.zoneId) continue;
    if (sourceType === 'boss' && pet.sourceBossId && pet.sourceBossId !== opts?.bossId) continue;
    const baseRate = opts?.baseChanceOverride ?? pet.dropChance;
    const { finalChance } = getEffectivePetChance(baseRate, mods.petChanceMult, 0, pet.sourceType === 'boss');
    if (rng() < finalChance) {
      const prevMs = getUnlockedCollectionMilestones(state).length;
      state.ownedPets.push(pet.id);
      if (!state.activePetId) state.activePetId = pet.id;
      if (state.personalRecords) {
        const pct = finalChance * 100;
        if (state.personalRecords.rarestDropChancePct == null || pct < state.personalRecords.rarestDropChancePct) {
          state.personalRecords.rarestDropChancePct = Math.round(pct * 1000) / 1000;
          state.personalRecords.rarestDropLabel = `Pet: ${pet.name}`;
        }
      }
      ev.petsFound.push(pet.id);
      ev.sounds.push('pet');
      ev.notifications.push({
        title: `Wild Pet Found: ${pet.name}!`,
        body: `Passive: ${pet.passiveLabel}`,
        tone: 'violet',
        spriteKey: pet.spriteKey,
      });
      ev.logEntries.push({
        category: 'drop',
        title: `📖 Collection Log: ${pet.name}`,
        body: `New Companion Pet unlocked!`,
        tone: 'violet',
        spriteKey: pet.spriteKey,
      });
      checkCollectionMilestoneUnlock(state, prevMs, ev);
    }
  }
}

// Parallel Cultivating plots tick EVERY frame regardless of active task/combat
function tryAutoApplyCompost(
  state: GameState,
  plot: GameState['cultivatingPlots'][number],
): void {
  if (
    (state.qolUpgrades.qol_auto_replant ?? 0) >= 3 &&
    state.autoCompostEnabled !== false &&
    !plot.compostApplied &&
    state.gold >= 75
  ) {
    state.gold -= 75;
    plot.compostApplied = true;
  }
}

function pickAutoPlantSeedId(
  state: GameState,
  plotType: 'allotment' | 'herb' | 'spirit',
): string | null {
  const pref = state.settings.farmPreferredSeeds?.[plotType] ?? 'highest_xp';
  if (pref === 'none') return null;
  if (pref !== 'highest_xp') {
    const it = ITEMS[pref];
    if (
      it &&
      it.kind === 'seed' &&
      it.cropType === plotType &&
      (state.skills.cultivating?.level ?? 1) >= (it.levelReq ?? 1) &&
      getOwnedQty(state, pref) > 0
    ) {
      return pref;
    }
    return null;
  }
  let bestId: string | null = null;
  let bestXp = -1;
  const cultLv = state.skills.cultivating?.level ?? 1;
  for (const it of Object.values(ITEMS)) {
    if (it.kind !== 'seed' || it.cropType !== plotType) continue;
    if (cultLv < (it.levelReq ?? 1)) continue;
    if (getOwnedQty(state, it.id) <= 0) continue;
    const xp = it.farmXp ?? 0;
    if (xp > bestXp) {
      bestXp = xp;
      bestId = it.id;
    }
  }
  return bestId;
}

export function tickCultivatingPlots(
  state: GameState,
  dtMs: number,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
): void {
  const replantRank = state.qolUpgrades.qol_auto_replant ?? 0;
  for (const plot of state.cultivatingPlots) {
    if (!plot.unlocked) continue;
    let remainingMs = dtMs;
    let cycles = 0;
    while (remainingMs > 0 && cycles < 200) {
      cycles += 1;
      if (!plot.seedId) {
        if (state.autoReplantEnabled && replantRank >= 2 && state.autoPlantEmptyEnabled !== false) {
          const nextSeedId = pickAutoPlantSeedId(state, plot.plotType);
          if (nextSeedId && consumeOwnedItem(state, nextSeedId, 1, ev)) {
            const seed = ITEMS[nextSeedId];
            plot.seedId = nextSeedId;
            plot.plantedAt = Date.now();
            plot.elapsedMs = 0;
            plot.growTimeMs = seed?.growTimeMs ?? 60_000;
            plot.ready = false;
            plot.compostApplied = false;
            tryAutoApplyCompost(state, plot);
          } else {
            break;
          }
        } else {
          break;
        }
      }
      if (plot.seedId && plot.ready) {
        if (state.autoReplantEnabled) {
          harvestPlotInternal(state, plot, mods, ev, rng, true);
          continue;
        }
        break;
      }
      if (plot.seedId && !plot.ready) {
        const effSpeed = Math.max(0.1, mods.farmSpeedMult);
        const needGrow = Math.max(0, plot.growTimeMs - plot.elapsedMs);
        const needRealMs = needGrow / effSpeed;
        if (remainingMs >= needRealMs) {
          plot.elapsedMs = plot.growTimeMs;
          plot.ready = true;
          remainingMs -= needRealMs;
          if (state.autoReplantEnabled) {
            harvestPlotInternal(state, plot, mods, ev, rng, true);
            continue;
          }
          break;
        } else {
          plot.elapsedMs += remainingMs * effSpeed;
          remainingMs = 0;
        }
      }
    }
  }
}

export function harvestPlotInternal(
  state: GameState,
  plot: GameState['cultivatingPlots'][number],
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
  replant: boolean,
): boolean {
  if (!plot.ready || !plot.seedId) return false;
  const seed = ITEMS[plot.seedId];
  if (!seed || !seed.cropOutputId) return false;

  const minY = seed.yieldMin ?? 3;
  const maxY = seed.yieldMax ?? 6;
  const baseQty = minY + Math.floor(rng() * (maxY - minY + 1));
  const compostMult = plot.compostApplied ? 1.5 : 1;
  const finalQty = Math.max(1, Math.floor(baseQty * compostMult * mods.farmYieldMult));

  addItemToBank(state, seed.cropOutputId, finalQty, ev);
  const xp = Math.floor((seed.farmXp ?? 50) * mods.skillXpMult('cultivating') * (plot.compostApplied ? 1.4 : 1));
  addSkillXp(state, 'cultivating', xp, ev);
  state.totalFarmHarvests += 1;
  recordTreasureClueProgress(state, 'harvest_farm', 1, ev);
  state.totalActionsCompleted += 1;
  if (!state.skillActionCounts) state.skillActionCounts = {};
  state.skillActionCounts.cultivating = (state.skillActionCounts.cultivating ?? 0) + 1;
  grantSwornFactionRep(state, 8);
  rollPetDrop(state, 'skill', mods, ev, rng, {
    skillId: 'cultivating',
    baseChanceOverride: getFarmingPetBaseChance(seed.growTimeMs ?? 60_000),
  });
  rollMysteryEggDrop(state, 'egg_verdant', 0.003, mods, ev, rng);
  ev.farmHarvests += 1;
  ev.sounds.push('loot');

  const prevSeed = plot.seedId;
  plot.ready = false;
  plot.elapsedMs = 0;
  plot.compostApplied = false;

  if (
    replant &&
    (state.skills.cultivating?.level ?? 1) >= (seed.levelReq ?? 1) &&
    getOwnedQty(state, prevSeed) > 0 &&
    consumeOwnedItem(state, prevSeed, 1, ev)
  ) {
    plot.seedId = prevSeed;
    plot.plantedAt = Date.now();
    plot.growTimeMs = seed.growTimeMs ?? 60_000;
    tryAutoApplyCompost(state, plot);
  } else {
    plot.seedId = null;
    plot.plantedAt = null;
  }
  return true;
}

export function hasIngredients(state: GameState, inputs?: Array<{ itemId: string; qty: number }>): boolean {
  if (!inputs || inputs.length === 0) return true;
  return inputs.every((inp) => getOwnedQty(state, inp.itemId) >= inp.qty);
}

export function isGearCraftAction(action: ActionDef): boolean {
  if (!ARTISAN_SKILL_IDS.has(action.skillId)) return false;
  return action.outputs.some((o) => {
    const it = ITEMS[o.itemId];
    return Boolean(it?.slot && it.kind !== 'potion');
  });
}

export interface EffectiveActionStats {
  intervalMs: number;
  xpPerAction: number;
  xpPerHour: number;
  masterworkChance: number;
  doublingChance: number;
  doublingCap: number;
  isArtisan: boolean;
  isGearCraft: boolean;
  expectedOutputMult: number;
  bonfireBonusPct: number;
  bonfireAddMinutes: number;
  bonfireMaxHours: number;
}

export function getEffectiveActionStats(
  state: GameState,
  action: ActionDef,
  mods: ComputedModifiers,
): EffectiveActionStats {
  const skillId = action.skillId;
  const intervalMs = Math.max(ACTION_MIN_INTERVAL_MS, Math.floor(action.baseIntervalMs * mods.intervalMult(skillId)));
  const isArtisan = ARTISAN_SKILL_IDS.has(skillId);
  const isGearCraft = isGearCraftAction(action);
  const masterworkChance = isArtisan ? mods.masterworkChance(skillId) : 0;
  const xpPerAction = Math.floor(action.xp * mods.skillXpMult(skillId));
  const avgXpPerAction = xpPerAction * (1 + masterworkChance * 0.5);
  const xpPerHour = Math.round((avgXpPerAction / intervalMs) * 3_600_000);
  const doublingCap = isGearCraft ? 0 : getDoublingCapForSkill(skillId);
  const doublingChance = isGearCraft ? 0 : Math.min(doublingCap, mods.doublingChance(skillId));
  let expectedOutputMult: number;
  if (isGearCraft) {
    expectedOutputMult = 1;
  } else if (isArtisan) {
    expectedOutputMult = 1 + doublingChance + 0.03 * (1 - doublingChance);
  } else if (doublingChance >= 1) {
    const pTriple = doublingChance - 1;
    expectedOutputMult = 2 + pTriple + 0.03 * (1 - pTriple);
  } else {
    expectedOutputMult = 1 + doublingChance + 0.03 * (2 - doublingChance);
  }
  const bonfireBonusPct = action.bonfireXpBonusPct
    ? action.bonfireXpBonusPct + (state.skills.firemaking.level >= 100 ? 5 : 0)
    : 0;
  const bonfireAddMinutes = action.bonfireDurationMs ? Math.round(action.bonfireDurationMs / 60_000) : 0;
  return {
    intervalMs,
    xpPerAction,
    xpPerHour,
    masterworkChance,
    doublingChance,
    doublingCap,
    isArtisan,
    isGearCraft,
    expectedOutputMult,
    bonfireBonusPct,
    bonfireAddMinutes,
    bonfireMaxHours: BONFIRE_MAX_DURATION_MS / 3600_000,
  };
}

function getActionIntervalMs(skillId: NonCombatSkillId, baseMs: number, mods: ComputedModifiers): number {
  return Math.max(ACTION_MIN_INTERVAL_MS, Math.floor(baseMs * mods.intervalMult(skillId)));
}

function runSingleStandardAction(
  state: GameState,
  skillId: NonCombatSkillId,
  actionId: string,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
): boolean {
  const action = ACTIONS_BY_ID[actionId];
  if (!action) return false;
  if (state.skills[skillId].level < action.levelReq) return false;

  if (skillId === 'mining' && action.veinMaxHp) {
    const respawn = state.miningOreRespawnMs[actionId] ?? 0;
    if (respawn > 0) return false;
  }

  if (!hasIngredients(state, action.inputs)) {
    return false;
  }

  // Larceny: stealth success roll boosted by Larceny level + Wayfaring passive, with Auto-Heal!
  if (skillId === 'thieving') {
    if (state.currentHp <= mods.maxHp * mods.autoEatThresholdPct) {
      tryAutoEat(state, mods, ev);
    }
    const chance = getThievingSuccessChance(state, action.levelReq, mods.thievingSuccessBonus);
    if (rng() >= chance) {
      const dmg = getThievingFailDamage(action.levelReq, mods);
      state.currentHp = Math.max(0, state.currentHp - dmg);
      const pityXp = Math.floor(action.xp * 0.3 * mods.skillXpMult('thieving'));
      addSkillXp(state, 'thieving', pityXp, ev);
      if (state.activeTask) state.activeTask.xpGainedSession += pityXp;
      if (state.currentHp > 0) {
        tryAutoEat(state, mods, ev);
        ev.logEntries.push({
          category: 'skilling',
          title: `Caught on ${action.name}`,
          body: `-${dmg} HP · +${pityXp} XP`,
          tone: 'crimson',
          spriteKey: 'skill_thieving',
        });
      } else {
        const sessXp = state.activeTask?.xpGainedSession ?? 0;
        const sessItems = state.activeTask?.itemsGainedSession ?? 0;
        state.activeTask = null;
        state.currentHp = Math.max(25, Math.floor(mods.maxHp * 0.35));
        ev.sounds.push('death');
        ev.notifications.push({
          title: 'Knocked Out in Heisting!',
          body: `Retreated safely from ${action.name}. Equip food & enable Auto-Heal to sustain high-tier heists.`,
          tone: 'crimson',
          spriteKey: 'skill_thieving',
        });
        ev.stoppedActivity = {
          kind: 'heist_ko',
          title: 'Knocked Out in Heisting!',
          reason: `Retreated safely from ${action.name}. Equip food and enable Auto-Heal to sustain high-tier targets.`,
          skillId: 'thieving',
          actionName: action.name,
          spriteKey: 'skill_thieving',
          sessionXp: sessXp,
          sessionItems: sessItems,
        };
        ev.logEntries.push({
          category: 'skilling',
          title: `Knocked out on ${action.name}`,
          body: 'Retreated safely — equip food & enable Auto-Heal!',
          tone: 'crimson',
          spriteKey: 'skill_thieving',
        });
      }
      return true;
    }
  }

  // Preservation removed: every craft strictly consumes 100% of its inputs!
  if (action.inputs && action.inputs.length > 0) {
    for (const inp of action.inputs) {
      consumeOwnedItem(state, inp.itemId, inp.qty, ev);
    }
  }

  const isArtisan = ARTISAN_SKILL_IDS.has(skillId);
  const gearCraft = isGearCraftAction(action);
  const mwChance = isArtisan ? mods.masterworkChance(skillId) : 0;
  const isMasterwork = mwChance > 0 && rng() < mwChance;

  // Consumable/bar/essence Artisan crafts cap doubling at 35%; gear crafts never double (use Masterwork instead!)
  const rawDouble = gearCraft
    ? 0
    : Math.max(0, Math.min(isArtisan ? ARTISAN_DOUBLING_CAP : getDoublingCapForSkill(skillId), mods.doublingChance(skillId)));
  let qtyMult = rawDouble >= 1 ? (rng() < rawDouble - 1 ? 3 : 2) : (rng() < rawDouble ? 2 : 1);
  // Critical Gather / Artisan Jackpot (3% chance → ×2 on non-gear Artisan, ×3 on Gathering; skipped on gear crafts!)
  if (!gearCraft && rng() < 0.03) {
    if (isArtisan) {
      if (qtyMult < 2) {
        qtyMult = 2;
        ev.sounds.push('crit');
        ev.notifications.push({
          title: '💥 ×2 ARTISAN CRIT!',
          body: `Double yield on ${action.name}!`,
          tone: 'gold',
          spriteKey: action.spriteKey,
        });
      }
    } else {
      qtyMult = Math.max(qtyMult, 3);
      ev.sounds.push('crit');
      ev.notifications.push({
        title: '💥 ×3 JACKPOT!',
        body: `Triple yield on ${action.name}!`,
        tone: 'gold',
        spriteKey: action.spriteKey,
      });
    }
  }

  const skillDest: 'bank' | 'inventory' =
    state.autoBankSkillingEnabled && (state.qolUpgrades.qol_auto_bank_skill ?? 0) >= 1
      ? 'bank'
      : 'inventory';

  for (const out of action.outputs) {
    const outItem = ITEMS[out.itemId];
    if (canBeShiny(outItem)) {
      const total = out.qty * qtyMult;
      const craftShinyBase =
        EMBERFORGED_BASE_CRAFT *
        (1 + mwChance * EMBERFORGED_CRAFT_MW_SCALING) *
        (isMasterwork ? EMBERFORGED_CRAFT_MW_PROC_MULT : 1);
      for (let i = 0; i < total; i++) {
        const finalId = rollShinyItemId(state, out.itemId, craftShinyBase, mods, rng, ev, isMasterwork ? 'Masterwork Craft' : 'Emberforged Craft');
        if (isMasterwork) {
          const mwRank = rng() < 0.25 ? 3 : rng() < 0.65 ? 2 : 1;
          const cappedRank = Math.min(mods.maxRefinementRank, mwRank);
          if (cappedRank > (state.itemRefinement[finalId] ?? 0)) {
            state.itemRefinement[finalId] = cappedRank;
          }
          ev.sounds.push('chest');
          ev.logEntries.push({
            category: 'skilling',
            title: `✨ Masterwork: ${ITEMS[finalId]?.name ?? finalId} (+${cappedRank})`,
            body: `Pre-refined Forge rank +50% XP & 2.5× Ember Surge charge`,
            tone: 'gold',
            spriteKey: ITEMS[finalId]?.spriteKey ?? action.spriteKey,
          });
        }
        if (!tryAutoHandleLootDrop(state, finalId, 1, rng, ev, skillDest, true, mods).handled) {
          if (skillDest === 'bank') addItemToBank(state, finalId, 1, ev);
          else addItemToInventory(state, finalId, 1, ev);
        }
      }
    } else {
      addItemOrAutoOpenChest(state, out.itemId, out.qty * qtyMult, mods, rng, ev, skillDest, true);
      if (isMasterwork && outItem?.kind === 'potion') {
        addItemOrAutoOpenChest(state, out.itemId, 1, mods, rng, ev, skillDest, true);
        if (state.activeTask) state.activeTask.itemsGainedSession += 1;
        ev.logEntries.push({
          category: 'skilling',
          title: `✨ Masterwork Brew: ${outItem.name}`,
          body: `+1 bonus bottle, +50% XP & 2.5× Ember Surge charge`,
          tone: 'emerald',
          spriteKey: outItem.spriteKey,
        });
      }
    }
    if (state.activeTask) state.activeTask.itemsGainedSession += out.qty * qtyMult;
  }

  if (action.artisanThreadsOut && action.artisanThreadsOut > 0) {
    const tGain = action.artisanThreadsOut * qtyMult;
    state.artisanThreads = (state.artisanThreads ?? 0) + tGain;
    if (state.activeTask) state.activeTask.itemsGainedSession += tGain;
    ev.logEntries.push({
      category: 'skilling',
      title: `Wove ${tGain}× Artisan Thread`,
      body: `From ${action.name}`,
      tone: 'violet',
      spriteKey: action.spriteKey,
    });
  }

  if (action.bonusOutputs) {
    const baitDef = skillId === 'beastcraft' && state.beastcraftUseBait ? BEAST_BAIT_BY_ACTION[actionId] : undefined;
    const hasBait = Boolean(baitDef && getOwnedQty(state, baitDef.itemId) >= 1);
    const baitConsumed = hasBait && baitDef ? consumeOwnedItem(state, baitDef.itemId, 1, ev) : false;
    const baitBonusMult = baitConsumed ? 2.0 : 1.0;

    for (const bonus of action.bonusOutputs) {
      const bItem = ITEMS[bonus.itemId];
      const effChance = bItem?.kind === 'chest'
        ? getEffectiveChestDropChance(bonus.chance, mods.dropRateMult, { isSkilling: true })
        : Math.min(0.95, bonus.chance * mods.dropRateMult * baitBonusMult);
      if (rng() < effChance) {
        addItemOrAutoOpenChest(state, bonus.itemId, bonus.qty, mods, rng, ev, skillDest);
        if (bItem) {
          ev.logEntries.push({
            category: 'drop',
            title: `Bonus Drop: ${bonus.qty}× ${bItem.name}`,
            body: `From ${action.name}${baitConsumed ? ' (Baited)' : ''}`,
            tone: bItem.kind === 'chest' ? 'violet' : 'emerald',
            spriteKey: bItem.spriteKey,
          });
        }
        if (state.activeTask) state.activeTask.itemsGainedSession += bonus.qty;
      }
    }
    if (skillId === 'beastcraft' && baitConsumed) {
      // Flag bait boost on action completion via extra XP & Bond below
      const extraXp = Math.floor(action.xp * 0.5 * mods.skillXpMult('beastcraft'));
      addSkillXp(state, 'beastcraft', extraXp, ev);
      if (state.activeTask) state.activeTask.xpGainedSession += extraXp;
      // Base taming grants 2 Bond XP per action; bait adds a true +50% (+1)
      grantPetBondXp(state, 1, ev, null, mods);
    }
  }

  if (skillId === 'thieving' && action.goldMin !== undefined && action.goldMax !== undefined) {
    const rawGold = (action.goldMin + rng() * (action.goldMax - action.goldMin)) * DIRECT_GOLD_DROP_MULT;
    const goldGain = Math.max(1, Math.floor(rawGold * mods.goldMult));
    state.gold += goldGain;
    state.totalGoldEarned += goldGain;
    ev.goldGained += goldGain;
    if (state.activeTask) state.activeTask.itemsGainedSession += 1;
  }

  if (skillId === 'hunting') {
    const bonusChance = Math.min(0.45, (0.16 + action.levelReq * 0.0025) * mods.dropRateMult);
    if (rng() < bonusChance) {
      const huntGold = Math.max(
        12,
        Math.floor(
          (14 + action.levelReq * 4.5) *
          (state.skills.hunting.level >= 100 ? 1.15 : 1) *
          mods.goldMult *
          (rawDouble >= 1 ? (rng() < rawDouble - 1 ? 3 : 2) : rng() < rawDouble ? 2 : 1),
        ),
      );
      state.gold += huntGold;
      state.totalGoldEarned += huntGold;
      ev.goldGained += huntGold;
    }
  }

  if (skillId === 'firemaking' && action.bonfireDurationMs && action.bonfireXpBonusPct) {
    const masterBonus = state.skills.firemaking.level >= 100 ? 5 : 0;
    const bonus = action.bonfireXpBonusPct + masterBonus;
    const durAdd = Math.floor(action.bonfireDurationMs * (isMasterwork ? 1.35 : 1));
    if (bonus === state.bonfireBonusPct) {
      state.bonfireRemainingMs = Math.min(BONFIRE_MAX_DURATION_MS, state.bonfireRemainingMs + durAdd);
    } else if (bonus > state.bonfireBonusPct) {
      // Scale down weaker bonfire time proportionally so low-tier logs cannot charge a full 4h top-tier bonfire
      const scaledPrev = state.bonfireBonusPct > 0
        ? Math.floor(state.bonfireRemainingMs * (state.bonfireBonusPct / bonus))
        : 0;
      state.bonfireBonusPct = bonus;
      state.bonfireRemainingMs = Math.min(BONFIRE_MAX_DURATION_MS, scaledPrev + durAdd);
    }
    // Lower-tier logs never extend a higher-tier bonfire timer
  }

  if (skillId === 'mining' && action.veinMaxHp && state.skills.mining.level < MAX_SKILL_LEVEL) {
    const curHp = state.miningOreHp[actionId] ?? action.veinMaxHp;
    const nextHp = curHp - 1;
    if (nextHp <= 0) {
      state.miningOreHp[actionId] = action.veinMaxHp;
      state.miningOreRespawnMs[actionId] = action.veinRespawnMs ?? 4000;
    } else {
      state.miningOreHp[actionId] = nextHp;
    }
  }

  const xpGain = Math.floor(action.xp * mods.skillXpMult(skillId) * (isMasterwork ? 1.5 : 1));
  if (isMasterwork) {
    recordTavernProgress(state, 'masterwork', 1);
    if (!ev.masterworkProcs) ev.masterworkProcs = {};
    ev.masterworkProcs[skillId] = (ev.masterworkProcs[skillId] ?? 0) + 1;
  }
  addSkillXp(state, skillId, xpGain, ev);
  if (state.activeTask) state.activeTask.xpGainedSession += xpGain;
  grantPetBondXp(state, 2, ev, null, mods);

  // Drain active Skilling Blessings & grant Blessings XP!
  if (state.prayerPoints > 0 && state.activePrayers.length > 0) {
    let skDrain = 0;
    for (const pid of state.activePrayers.slice(0, getMaxActivePrayers(state))) {
      const pr = PRAYERS_BY_ID[pid];
      if (pr?.category === 'skilling' && pr.costPerSkillAction) {
        skDrain += pr.costPerSkillAction;
      }
    }
    if (skDrain > 0) {
      const actual = Math.min(state.prayerPoints, Math.max(0.2, skDrain * mods.prayerCostMult));
      state.prayerPoints = Math.max(0, state.prayerPoints - actual);
      addSkillXp(state, 'prayer', Math.max(1, Math.floor(actual * 4.5 * mods.skillXpMult('prayer'))), ev);
    }
  }

  state.totalActionsCompleted += 1;
  if (!state.skillActionCounts) state.skillActionCounts = {};
  state.skillActionCounts[skillId] = (state.skillActionCounts[skillId] ?? 0) + 1;
  grantSwornFactionRep(state, Math.max(1, Math.min(4, Math.round((action.baseIntervalMs / 1000) * 0.55))));
  if (mods.activeTrials?.has('trial_ascetic_rush')) {
    if (!state.challengeStats) state.challengeStats = {};
    state.challengeStats.asceticActions = (state.challengeStats.asceticActions ?? 0) + 1;
  }
  if (
    skillId === 'smithing' ||
    skillId === 'cooking' ||
    skillId === 'fletching' ||
    skillId === 'crafting' ||
    skillId === 'alchemy' ||
    skillId === 'salvaging'
  ) {
    state.totalCrafts += 1;
  }

  // Tavern bounty progress
  if (skillId === 'mining' || skillId === 'woodcutting' || skillId === 'fishing' || skillId === 'beastcraft') {
    recordTavernProgress(state, 'gather', 1);
  }
  if (skillId === 'woodcutting') recordTreasureClueProgress(state, 'gather_logs', 1, ev);
  else if (skillId === 'mining') recordTreasureClueProgress(state, 'mine_ore', 1, ev);
  else if (skillId === 'fishing') recordTreasureClueProgress(state, 'catch_fish', 1, ev);
  else if (skillId === 'cooking') recordTreasureClueProgress(state, 'cook_food', 1, ev);
  else if (skillId === 'smithing' || skillId === 'fletching' || skillId === 'crafting' || skillId === 'alchemy') {
    recordTreasureClueProgress(state, 'smith_bar', 1, ev);
  }
  recordWorldEventChallengeProgress(state, 'skill_action', 1);

  // Passive Treasure Map drop roll on skilling completions
  if (rng() < 0.0035) {
    const mapId = getTreasureMapIdForLevel(state.skills[skillId]?.level ?? 1);
    addItemOrAutoOpenChest(state, mapId, 1, mods, rng, ev, skillDest);
    ev.logEntries.push({
      category: 'drop',
      title: `🗺 Found ${ITEMS[mapId]?.name ?? mapId}!`,
      body: 'Start its 3-step Clue Trail in Quests → Treasure Maps or Bank!',
      tone: 'gold',
      spriteKey: 'item_rune',
    });
  }

  // Golden Frenzy Surge Meter (time-anchored recharge >= 1.3× Frenzy duration; disabled in Ascetic Rush!)
  if (!mods.disableFrenzy && state.frenzyRemainingMs <= 0) {
    const effFrenzyIntMs = Math.max(ACTION_MIN_INTERVAL_MS, Math.floor(action.baseIntervalMs * mods.intervalMult(skillId)));
    const chargeGain = computeFrenzyChargeGain(effFrenzyIntMs, state, mods, isMasterwork);
    state.surgeCharge = Math.min(100, Math.round(((state.surgeCharge ?? 0) + chargeGain) * 10) / 10);
    if (state.surgeCharge >= 100) {
      state.surgeCharge = 0;
      state.frenzyRemainingMs = mods.frenzyDurationMs;
      ev.sounds.push('levelup');
      ev.notifications.push({
        title: '⚡ EMBER SURGE!',
        body: `${Math.round(mods.frenzyDurationMs / 1000)}s: ${formatFrenzySummary()}`,
        tone: 'gold',
        spriteKey: 'skill_firemaking',
      });
    }
  }

  // Lucky Find Proc (boosted by Gambler's Die QoL upgrade — toned down for calmer pop-ups!)
  const luckyChance = 0.014 + (state.qolUpgrades.qol_lucky_charm ?? 0) * 0.006;
  if (rng() < luckyChance) {
    state.luckyFinds = (state.luckyFinds ?? 0) + 1;
    const bonusGold = Math.floor((25 + state.skills[skillId].level * 8) * mods.goldMult);
    state.gold += bonusGold;
    state.totalGoldEarned += bonusGold;
    ev.goldGained += bonusGold;
    const roll = rng();
    const bonusItem =
      roll < 0.26 ? 'mat_refine_stone'
      : roll < 0.31 ? (state.metaCombatLevel >= 50 ? 'chest_ashen' : state.metaCombatLevel >= 22 ? 'chest_crypt' : 'chest_wood')
      : roll < 0.72 ? 'mat_emerald'
      : 'mat_ruby';
    addItemOrAutoOpenChest(state, bonusItem, 1, mods, rng, ev, skillDest);
    ev.sounds.push('chest');
    ev.notifications.push({
      title: '✦ LUCKY FIND!',
      body: `+${bonusGold.toLocaleString()}g & 1× ${ITEMS[bonusItem]?.name} (${(luckyChance * 100).toFixed(2)}% chance)!`,
      tone: 'emerald',
      spriteKey: ITEMS[bonusItem]?.spriteKey,
    });
    ev.logEntries.push({
      category: 'drop',
      title: `✦ Lucky Find: +${bonusGold.toLocaleString()}g & 1× ${ITEMS[bonusItem]?.name}`,
      body: `Skilling Lucky Find (${(luckyChance * 100).toFixed(2)}% chance)`,
      tone: 'lucky',
      spriteKey: ITEMS[bonusItem]?.spriteKey ?? 'item_gold',
    });
  }

  consumeEquippedPotionCharge(state);
  rollPetDrop(state, 'skill', mods, ev, rng, { skillId, actionId: action.id });
  rollMysteryEggDrop(state, 'egg_verdant', 0.00045, mods, ev, rng);
  return true;
}

export function tickSkillTask(
  state: GameState,
  dtMs: number,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
): void {
  const frenzyWasActive = state.frenzyRemainingMs > 0;
  try {
    tickSkillTaskBody(state, dtMs, mods, ev, rng);
  } finally {
    if (frenzyWasActive && state.frenzyRemainingMs > 0) {
      state.frenzyRemainingMs = Math.max(0, state.frenzyRemainingMs - dtMs);
    }
  }
}

function tickSkillTaskBody(
  state: GameState,
  dtMs: number,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
): void {
  if (state.bonfireRemainingMs > 0) {
    state.bonfireRemainingMs = Math.max(0, state.bonfireRemainingMs - dtMs);
    if (state.bonfireRemainingMs === 0) state.bonfireBonusPct = 0;
  }
  if (state.agilityDashCooldownMs > 0) {
    state.agilityDashCooldownMs = Math.max(0, state.agilityDashCooldownMs - dtMs);
  }
  for (const [id, ms] of Object.entries(state.miningOreRespawnMs)) {
    if (ms > 0) {
      state.miningOreRespawnMs[id] = Math.max(0, ms - dtMs);
    }
  }

  tickCultivatingPlots(state, dtMs, mods, ev, rng);

  // Peaceful passive HP recovery while idle or doing non-damaging skills
  if (
    !state.activeCombat &&
    state.activeTask?.skillId !== 'thieving' &&
    state.activeTask?.skillId !== 'agility' &&
    state.currentHp > 0 &&
    state.currentHp < mods.maxHp &&
    dtMs > 0
  ) {
    const regen = Math.max(1, Math.floor(mods.maxHp * 0.015 * (dtMs / 1000)));
    state.currentHp = Math.min(mods.maxHp, state.currentHp + regen);
  }

  const task = state.activeTask;
  if (!task) return;

  // SHADOW TRIALS AGILITY RUN (Reworked: risk/reward stances + combo + chests!)
  if (task.skillId === 'agility') {
    const trial = AGILITY_TRIALS_BY_ID[state.agilityTrialId] ?? AGILITY_TRIALS_BY_ID[task.actionId];
    if (!trial || state.skills.agility.level < trial.levelReq) {
      state.activeTask = null;
      return;
    }
    const interval = Math.max(700, Math.floor(trial.baseIntervalMs * mods.intervalMult('agility')));
    task.progressMs += dtMs;
    while (task.progressMs >= interval) {
      if (!state.activeTask) break;
      task.progressMs -= interval;
      resolveAgilityTrialRun(state, trial.id, mods, ev, rng);
      if (!state.activeTask) break;
    }
    return;
  }

  // ACTIVE DISASSEMBLY QUEUE & AUTO-DISASSEMBLE SPARE GEAR (100% Salvaging XP, Ember Dust + Stones/Crystals + small Gold — NEVER preserved!)
  const isAutoSpare = task.skillId === 'salvaging' && task.actionId === AUTO_DISASSEMBLE_SPARE_ACTION_ID;
  if (task.skillId === 'salvaging' && (isAutoSpare || task.actionId.startsWith(DISASSEMBLE_ACTION_PREFIX))) {
    const pickTargetId = () => (isAutoSpare ? findNextSpareGearToDisassemble(state) : parseDisassembleActionId(task.actionId));
    let disItemId = pickTargetId();
    let disItem = disItemId ? ITEMS[disItemId] : null;
    if (!disItemId || !disItem || !isSalvageableItem(disItem) || state.lockedItems?.[disItemId] || getStorageBreakdown(state, disItemId).totalAvailable <= 0) {
      const sessXp = task.xpGainedSession;
      const sessItems = task.itemsGainedSession;
      task.progressMs = 0;
      state.activeTask = null;
      if (isAutoSpare) {
        ev.notifications.push({
          title: 'Auto-Disassembly Complete',
          body: 'All unlocked spare gear has been dismantled into Ember Dust!',
          tone: 'emerald',
          spriteKey: 'skill_salvaging',
        });
        ev.stoppedActivity = {
          kind: 'disassembly_done',
          title: 'Auto-Disassembly Complete',
          reason: 'All unlocked spare gear has been dismantled into Ember Dust.',
          skillId: 'salvaging',
          spriteKey: 'skill_salvaging',
          sessionXp: sessXp,
          sessionItems: sessItems,
        };
      }
      return;
    }
    const { mastery, extraMatPct, extraUpgChance } = getSalvageBonuses(state, mods);
    const skillDest: 'bank' | 'inventory' =
      state.autoBankSkillingEnabled && (state.qolUpgrades.qol_auto_bank_skill ?? 0) >= 1
        ? 'bank'
        : 'inventory';
    task.progressMs += dtMs;
    while (true) {
      disItemId = pickTargetId();
      disItem = disItemId ? ITEMS[disItemId] : null;
      if (!disItemId || !disItem || !isSalvageableItem(disItem) || state.lockedItems?.[disItemId] || getStorageBreakdown(state, disItemId).totalAvailable <= 0) {
        const sessXp = task.xpGainedSession;
        const sessItems = task.itemsGainedSession;
        task.progressMs = 0;
        state.activeTask = null;
        ev.notifications.push({
          title: isAutoSpare ? 'Auto-Disassembly Complete' : 'Disassembly Complete',
          body: isAutoSpare ? 'All unlocked spare gear dismantled into Ember Dust!' : 'Finished dismantling stack.',
          tone: 'emerald',
          spriteKey: 'skill_salvaging',
        });
        ev.stoppedActivity = {
          kind: 'disassembly_done',
          title: isAutoSpare ? 'Auto-Disassembly Complete' : 'Disassembly Complete',
          reason: isAutoSpare ? 'All unlocked spare gear has been dismantled into Ember Dust.' : 'Finished dismantling the entire stack.',
          skillId: 'salvaging',
          spriteKey: 'skill_salvaging',
          sessionXp: sessXp,
          sessionItems: sessItems,
        };
        return;
      }
      const preview = getSalvagePreview(disItemId, mastery, extraMatPct, extraUpgChance);
      const interval = getActionIntervalMs('salvaging', preview.disassembleIntervalMs, mods);
      if (task.progressMs < interval) break;
      task.progressMs -= interval;
      // Consume 1 spare unit strictly without preservation (never destroys worn copies!)
      const disStorage = getStorageBreakdown(state, disItemId);
      if (disStorage.invAvailable > 0) {
        state.inventory[disItemId] -= 1;
        if (state.inventory[disItemId] <= 0) delete state.inventory[disItemId];
        ev.itemsConsumed[disItemId] = (ev.itemsConsumed[disItemId] ?? 0) + 1;
      } else if (disStorage.bankAvailable > 0) {
        consumeItemFromBank(state, disItemId, 1, ev);
      } else {
        continue;
      }
      const remQty = getOwnedQty(state, disItemId);
      if (remQty <= 0) {
        for (const eq of state.equipmentSets) {
          for (const slot of Object.keys(eq) as EquipmentSlot[]) {
            if (eq[slot] === disItemId) eq[slot] = null;
          }
        }
      } else if (remQty === 1) {
        for (const eq of state.equipmentSets) {
          if (eq.ring === disItemId && eq.ring2 === disItemId) eq.ring2 = null;
        }
      }
      const res = rollSalvageResult(disItemId, 1, mastery, rng, extraMatPct, extraUpgChance);
      for (const [mid, mq] of Object.entries(res.items)) {
        if (mq <= 0) continue;
        if (skillDest === 'bank') addItemToBank(state, mid, mq, ev);
        else addItemToInventory(state, mid, mq, ev);
        if (state.activeTask) state.activeTask.itemsGainedSession += mq;
      }
      if (res.gold > 0) {
        state.gold += res.gold;
        state.totalGoldEarned += res.gold;
        ev.goldGained += res.gold;
      }
      if (res.threads > 0) {
        state.artisanThreads = (state.artisanThreads ?? 0) + res.threads;
      }
      const xpGain = Math.max(1, Math.floor(res.xpBase * mods.skillXpMult('salvaging')));
      addSkillXp(state, 'salvaging', xpGain, ev);
      if (state.activeTask) state.activeTask.xpGainedSession += xpGain;
      state.totalItemsSalvaged = (state.totalItemsSalvaged ?? 0) + 1;
      recordTavernProgress(state, 'salvage', 1);
      recordTreasureClueProgress(state, 'salvage_gear', 1, ev);
      state.totalActionsCompleted += 1;
      state.totalCrafts += 1;
      if (!state.skillActionCounts) state.skillActionCounts = {};
      state.skillActionCounts.salvaging = (state.skillActionCounts.salvaging ?? 0) + 1;
      grantSwornFactionRep(state, 2);
      grantPetBondXp(state, 2, ev, null, mods);
      // Drain active Skilling Blessings & grant Blessings XP!
      if (state.prayerPoints > 0 && state.activePrayers.length > 0) {
        let skDrain = 0;
        for (const pid of state.activePrayers.slice(0, getMaxActivePrayers(state))) {
          const pr = PRAYERS_BY_ID[pid];
          if (pr?.category === 'skilling' && pr.costPerSkillAction) skDrain += pr.costPerSkillAction;
        }
        if (skDrain > 0) {
          const actual = Math.min(state.prayerPoints, Math.max(0.2, skDrain * mods.prayerCostMult));
          state.prayerPoints = Math.max(0, state.prayerPoints - actual);
          addSkillXp(state, 'prayer', Math.max(1, Math.floor(actual * 4.5 * mods.skillXpMult('prayer'))), ev);
        }
      }
      // Golden Frenzy charge (time-anchored)
      if (!mods.disableFrenzy && state.frenzyRemainingMs <= 0) {
        const chargeGain = computeFrenzyChargeGain(interval, state, mods, false);
        state.surgeCharge = Math.min(100, Math.round(((state.surgeCharge ?? 0) + chargeGain) * 10) / 10);
        if (state.surgeCharge >= 100) {
          state.surgeCharge = 0;
          state.frenzyRemainingMs = mods.frenzyDurationMs;
          ev.sounds.push('levelup');
          ev.notifications.push({
            title: '⚡ EMBER SURGE!',
            body: `${Math.round(mods.frenzyDurationMs / 1000)}s: ${formatFrenzySummary()}`,
            tone: 'gold',
            spriteKey: 'skill_firemaking',
          });
        }
      }
      consumeEquippedPotionCharge(state);
      rollPetDrop(state, 'skill', mods, ev, rng, { skillId: 'salvaging' });
      if (!isAutoSpare && getOwnedQty(state, disItemId) <= 0) {
        const sessXp = task.xpGainedSession;
        const sessItems = task.itemsGainedSession;
        task.progressMs = 0;
        state.activeTask = null;
        ev.notifications.push({
          title: 'Disassembly Complete',
          body: `Finished dismantling ${disItem.name}.`,
          tone: 'emerald',
          spriteKey: disItem.spriteKey,
        });
        ev.stoppedActivity = {
          kind: 'disassembly_done',
          title: 'Disassembly Complete',
          reason: `Finished dismantling ${disItem.name}.`,
          skillId: 'salvaging',
          actionName: disItem.name,
          spriteKey: disItem.spriteKey,
          sessionXp: sessXp,
          sessionItems: sessItems,
        };
        return;
      }
    }
    return;
  }

  const primaryAction = ACTIONS_BY_ID[task.actionId];
  if (!primaryAction) {
    state.activeTask = null;
    return;
  }
  const interval = getActionIntervalMs(task.skillId, primaryAction.baseIntervalMs, mods);

  const initialRespawn = task.skillId === 'mining' ? (state.miningOreRespawnMs[task.actionId] ?? 0) : 0;
  let availableDt = dtMs;
  if (initialRespawn > 0) {
    if (availableDt >= initialRespawn) {
      availableDt -= initialRespawn;
      state.miningOreRespawnMs[task.actionId] = 0;
    } else {
      state.miningOreRespawnMs[task.actionId] = initialRespawn - availableDt;
      availableDt = 0;
    }
  }
  if (availableDt > 0) {
    task.progressMs += availableDt;
    while (task.progressMs >= interval) {
      if (!state.activeTask) break;
      if (!hasIngredients(state, primaryAction.inputs)) {
        const sessXp = task.xpGainedSession;
        const sessItems = task.itemsGainedSession;
        const missingInputs = (primaryAction.inputs ?? [])
          .map((inp) => ({
            itemId: inp.itemId,
            needed: inp.qty,
            have: getOwnedQty(state, inp.itemId),
            sourceSkill: findSourceSkillForItem(inp.itemId),
          }))
          .filter((m) => m.have < m.needed);
        task.progressMs = 0;
        state.activeTask = null;
        ev.notifications.push({
          title: 'Out of Ingredients',
          body: `Stopped ${primaryAction.name}.`,
          tone: 'crimson',
        });
        ev.stoppedActivity = {
          kind: 'out_of_materials',
          title: 'Out of Materials!',
          reason: `Stopped ${primaryAction.name} because required ingredients ran out.`,
          skillId: task.skillId,
          actionName: primaryAction.name,
          spriteKey: primaryAction.spriteKey,
          sessionXp: sessXp,
          sessionItems: sessItems,
          missingInputs,
        };
        return;
      }
      task.progressMs -= interval;
      runSingleStandardAction(state, task.skillId, task.actionId, mods, ev, rng);
      if (!state.activeTask) break;
      if (task.skillId === 'mining' && (state.miningOreRespawnMs[task.actionId] ?? 0) > 0) {
        const resp = state.miningOreRespawnMs[task.actionId] ?? 0;
        if (task.progressMs >= resp) {
          task.progressMs -= resp;
          state.miningOreRespawnMs[task.actionId] = 0;
        } else {
          state.miningOreRespawnMs[task.actionId] = resp - task.progressMs;
          task.progressMs = 0;
          break;
        }
      }
    }
  }

  if (task.skillId === 'woodcutting' && task.secondaryActionId && (state.qolUpgrades.qol_dual_wc ?? 0) >= 1) {
    const secAction = ACTIONS_BY_ID[task.secondaryActionId];
    if (secAction && secAction.skillId === 'woodcutting') {
      const secInterval = getActionIntervalMs('woodcutting', secAction.baseIntervalMs, mods);
      task.secondaryProgressMs = (task.secondaryProgressMs ?? 0) + dtMs;
      while (task.secondaryProgressMs >= secInterval) {
        task.secondaryProgressMs -= secInterval;
        runSingleStandardAction(state, 'woodcutting', secAction.id, mods, ev, rng);
      }
    }
  }
}

export function resolveAgilityTrialRun(
  state: GameState,
  trialId: string,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
  isBonusLap = false,
): boolean {
  const trial = AGILITY_TRIALS_BY_ID[trialId];
  if (!trial) return false;
  const stCfg = STANCE_CONFIG[state.agilityStance ?? 'balanced'];
  const prevCombo = state.agilityCombo ?? 0;
  const success = isBonusLap
    ? true
    : rng() <
      getAgilitySuccessChance(
        state,
        trial.levelReq,
        state.agilityStance ?? 'balanced',
        mods.agilityDodgeBonus ?? 0,
      );

  if (!isBonusLap) {
    state.totalActionsCompleted += 1;
    if (mods.activeTrials?.has('trial_ascetic_rush')) {
      if (!state.challengeStats) state.challengeStats = {};
      state.challengeStats.asceticActions = (state.challengeStats.asceticActions ?? 0) + 1;
    }
  }
  if (success) {
    if (!isBonusLap) {
      state.agilityCombo = Math.min(10, prevCombo + 1);
      if (state.agilityCombo > (state.agilityBestCombo ?? 0)) state.agilityBestCombo = state.agilityCombo;
      state.agilityTrialsCompleted = (state.agilityTrialsCompleted ?? 0) + 1;
      recordTreasureClueProgress(state, 'run_agility', 1, ev);
      if (!state.skillActionCounts) state.skillActionCounts = {};
      state.skillActionCounts.agility = (state.skillActionCounts.agility ?? 0) + 1;
      grantSwornFactionRep(state, Math.max(1, Math.min(4, Math.round((trial.baseIntervalMs / 1000) * 0.55))));
    }

    const comboMult = 1 + state.agilityCombo * 0.05;
    const xp = Math.floor(trial.xpReward * stCfg.rewardMult * comboMult * mods.skillXpMult('agility'));
    const rawGold = trial.goldMin + rng() * (trial.goldMax - trial.goldMin);
    const gold = Math.max(1, Math.floor(rawGold * stCfg.rewardMult * comboMult * mods.goldMult));
    addSkillXp(state, 'agility', xp, ev);
    if (state.activeTask?.skillId === 'agility') {
      state.activeTask.xpGainedSession += xp;
      state.activeTask.itemsGainedSession += 1;
    }
    state.gold += gold;
    state.totalGoldEarned += gold;
    ev.goldGained += gold;

    const agilDest: 'bank' | 'inventory' =
      state.autoBankSkillingEnabled && (state.qolUpgrades.qol_auto_bank_skill ?? 0) >= 1
        ? 'bank'
        : 'inventory';
    if (rng() < getEffectiveChestDropChance(trial.chestChance, mods.dropRateMult, { extraMult: stCfg.lootMult, isSkilling: true })) {
      addItemOrAutoOpenChest(state, trial.chestId, 1, mods, rng, ev, agilDest);
    }
    if (state.agilityStance === 'reckless' && rng() < 0.05) {
      if (agilDest === 'bank') addItemToBank(state, 'mat_refine_stone', 1, ev);
      else addItemToInventory(state, 'mat_refine_stone', 1, ev);
    }
    if (!mods.disableFrenzy && state.frenzyRemainingMs <= 0) {
      const trialIntervalMs = Math.max(ACTION_MIN_INTERVAL_MS, Math.floor(trial.baseIntervalMs * mods.intervalMult('agility')));
      const chargeGain = computeFrenzyChargeGain(trialIntervalMs, state, mods, false);
      state.surgeCharge = Math.min(100, Math.round(((state.surgeCharge ?? 0) + chargeGain) * 10) / 10);
      if (state.surgeCharge >= 100) {
        state.surgeCharge = 0;
        state.frenzyRemainingMs = mods.frenzyDurationMs;
        ev.sounds.push('levelup');
        ev.notifications.push({
          title: '⚡ EMBER SURGE!',
          body: `${Math.round(mods.frenzyDurationMs / 1000)}s: ${formatFrenzySummary()}`,
          tone: 'gold',
          spriteKey: 'skill_firemaking',
        });
      }
    }
    grantPetBondXp(state, 2, ev, null, mods);
    if (state.prayerPoints > 0 && state.activePrayers.length > 0) {
      let skDrain = 0;
      for (const pid of state.activePrayers.slice(0, getMaxActivePrayers(state))) {
        const pr = PRAYERS_BY_ID[pid];
        if (pr?.category === 'skilling' && pr.costPerSkillAction) skDrain += pr.costPerSkillAction;
      }
      if (skDrain > 0) {
        const actual = Math.min(state.prayerPoints, Math.max(0.2, skDrain * mods.prayerCostMult));
        state.prayerPoints = Math.max(0, state.prayerPoints - actual);
        addSkillXp(state, 'prayer', Math.max(1, Math.floor(actual * 4.5 * mods.skillXpMult('prayer'))), ev);
      }
    }
    consumeEquippedPotionCharge(state, ev);
    rollPetDrop(state, 'skill', mods, ev, rng, { skillId: 'agility' });
    rollMysteryEggDrop(state, 'egg_verdant', 0.0006, mods, ev, rng);
    if (!isBonusLap) {
      const curCombo = state.agilityCombo ?? 0;
      const hitMilestone =
        (prevCombo < 5 && curCombo === 5) ||
        (prevCombo < 10 && curCombo === 10) ||
        (curCombo === 10 && (state.agilityTrialsCompleted ?? 0) % 5 === 0);
      if (hitMilestone) {
        ev.shadowstepTriggered = true;
        resolveAgilityTrialRun(state, trialId, mods, ev, rng, true);
        ev.logEntries.push({
          category: 'skilling',
          title: 'Shadowstep Bonus Lap!',
          body: `Combo ${curCombo}/10 triggered a free trap-safe lap on ${trial.name}.`,
          tone: 'violet',
          spriteKey: 'skill_agility',
        });
      }
    }
    return true;
  }

  // Trap hit — resets combo and deals stance-scaled HP damage with Auto-Heal support
  if (state.currentHp <= mods.maxHp * mods.autoEatThresholdPct) {
    tryAutoEat(state, mods, ev);
  }
  state.agilityCombo = 0;
  const dmg = getWayfaringTrapDamage(state.agilityStance ?? 'balanced', mods);
  state.currentHp = Math.max(0, state.currentHp - dmg);
  const pityXp = Math.floor(trial.xpReward * 0.25 * mods.skillXpMult('agility'));
  addSkillXp(state, 'agility', pityXp, ev);
  if (state.currentHp > 0) {
    tryAutoEat(state, mods, ev);
    ev.logEntries.push({
      category: 'skilling',
      title: `Trap on ${trial.name}`,
      body: `Combo reset · -${dmg} HP · +${pityXp} XP`,
      tone: 'crimson',
      spriteKey: 'skill_agility',
    });
  } else {
    const sessXp = state.activeTask?.xpGainedSession ?? 0;
    const sessItems = state.activeTask?.itemsGainedSession ?? 0;
    state.activeTask = null;
    state.currentHp = Math.max(25, Math.floor(mods.maxHp * 0.35));
    ev.sounds.push('death');
    ev.notifications.push({
      title: 'Exhausted in Acrobatics!',
      body: `Stopped ${trial.name}. Equip food & enable Auto-Heal for Balanced/Reckless trials.`,
      tone: 'crimson',
      spriteKey: 'skill_agility',
    });
    ev.stoppedActivity = {
      kind: 'agility_ko',
      title: 'Exhausted in Acrobatics!',
      reason: `Stopped ${trial.name}. Equip food and enable Auto-Heal for Balanced or Reckless trials.`,
      skillId: 'agility',
      actionName: trial.name,
      spriteKey: 'skill_agility',
      sessionXp: sessXp,
      sessionItems: sessItems,
    };
    ev.logEntries.push({
      category: 'skilling',
      title: `Exhausted on ${trial.name}`,
      body: 'Stopped safely — equip food & enable Auto-Heal!',
      tone: 'crimson',
      spriteKey: 'skill_agility',
    });
  }
  return false;
}
