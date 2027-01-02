import { isRebirthKeptItemId, ITEMS } from '../data/items';
import { createDefaultBeastExpeditions } from '../data/beastcraft';
import { getRebirthHeadstartLevel, REBIRTH_TRIALS_BY_ID } from '../data/rebirthMechanics';
import { isSlayerShopItemRebirthSafe } from '../data/supportSystems';
import { isShopUpgradeRebirthSafe, isQuestAvailableForRebirth, QUESTS } from '../data/realmSystems';
import { ALL_SKILL_IDS } from '../data/skills';
import { MAX_SKILL_LEVEL, xpForLevel } from '../data/xp';
import type { GameState, QuestDef, SkillId } from '../types/game';
import { computeModifiers } from './modifiers';
import { refreshMetaLevels } from './skillEngine';

export function canRebirth(state: GameState): {
  ready: boolean;
  reason: string;
  totalLevel: number;
  maxSkillsCount: number;
  totalSkillsCount: number;
  questsDone: number;
  questsTotal: number;
  morvaneCleared: boolean;
  missingSkillIds: SkillId[];
  remainingQuests: QuestDef[];
} {
  const totalLevel = ALL_SKILL_IDS.reduce((s, sid) => s + (state.skills[sid]?.level ?? 1), 0);
  const missingSkillIds = ALL_SKILL_IDS.filter((sid) => (state.skills[sid]?.level ?? 1) < MAX_SKILL_LEVEL);
  const maxSkillsCount = ALL_SKILL_IDS.length - missingSkillIds.length;
  const totalSkillsCount = ALL_SKILL_IDS.length;
  const eligibleQuests = QUESTS.filter((q) => isQuestAvailableForRebirth(q, state.rebirthCount));
  const remainingQuests = eligibleQuests.filter((q) => !state.claimedQuests.includes(q.id));
  const questsDone = eligibleQuests.length - remainingQuests.length;
  const questsTotal = eligibleQuests.length;
  const morvaneCleared = Boolean(state.bossFirstCleared.wb_morvane);

  const allSkillsMaxed = maxSkillsCount >= totalSkillsCount;
  const allQuestsClaimed = questsDone >= questsTotal;
  const ready = allSkillsMaxed && allQuestsClaimed;

  let reason = 'All skills maxed & all quests claimed — ready to ascend!';
  if (!allSkillsMaxed && !allQuestsClaimed) {
    reason = `Max all skills (${maxSkillsCount}/${totalSkillsCount}) and claim all quests (${questsDone}/${questsTotal}).`;
  } else if (!allSkillsMaxed) {
    reason = `Max all skills to Lv ${MAX_SKILL_LEVEL} (${maxSkillsCount}/${totalSkillsCount}).`;
  } else if (!allQuestsClaimed) {
    reason = `Claim all quests (${questsDone}/${questsTotal}).`;
  }

  return {
    ready,
    reason,
    totalLevel,
    maxSkillsCount,
    totalSkillsCount,
    questsDone,
    questsTotal,
    morvaneCleared,
    missingSkillIds,
    remainingQuests,
  };
}

export function calculateRebirthShards(state: GameState): number {
  const totalLevel = ALL_SKILL_IDS.reduce((s, sid) => s + (state.skills[sid]?.level ?? 1), 0);
  const levelPart = Math.floor(totalLevel / 25);
  const questPart = Math.floor(state.claimedQuests.length * 1.2);
  const rawBossPart =
    (state.bossKills.wb_kaelith ?? 0) * 6 +
    (state.bossKills.wb_vorgath ?? 0) * 12 +
    (state.bossKills.wb_morvane ?? 0) * 16 +
    (state.bossKills.wb_serath ?? 0) * 26 +
    (state.bossKills.wb_azhurak ?? 0) * 45 +
    (state.bossKills.wb_solarys ?? 0) * 60 +
    (state.bossKills.wb_kaelor ?? 0) * 75 +
    (state.bossKills.wb_veyla ?? 0) * 75 +
    (state.bossKills.wb_thalor ?? 0) * 85 +
    (state.bossKills.wb_malakor ?? 0) * 110 +
    (state.bossKills.wb_nyxara ?? 0) * 125 +
    (state.bossKills.wb_aurelion ?? 0) * 145;
  const bossPart = Math.min(350, rawBossPart);
  const dgPart = Math.min(
    120,
    Math.floor(Object.values(state.dungeonBestFloors).reduce((s, f) => s + f, 0) / 12),
  );
  const killPart = Math.min(60, Math.floor((state.totalKills ?? 0) / 50));
  const collectionPart = Math.min(80, Math.floor((state.discoveredItems?.length ?? 0) / 16));
  const raw = 100 + levelPart + questPart + bossPart + dgPart + killPart + collectionPart;
  let trialBonusPct = 0;
  if (state.rebirthCount >= 1 && Array.isArray(state.activeRebirthTrials)) {
    for (const tid of state.activeRebirthTrials) {
      trialBonusPct += REBIRTH_TRIALS_BY_ID[tid]?.shardBonusPct ?? 0;
    }
  }
  const r20Mult = state.rebirthCount >= 20 ? 2 : 1;
  return Math.max(150, Math.floor(raw * (1 + state.rebirthCount * 0.25) * (1 + trialBonusPct / 100) * r20Mult));
}

export function countOwnedEternalItems(state: GameState): number {
  const collected = new Map<string, number>();
  for (const bag of [state.bank, state.inventory ?? {}, state.lootBox ?? {}]) {
    for (const [id, qty] of Object.entries(bag)) {
      if (qty > 0 && isRebirthKeptItemId(id) && ITEMS[id]) {
        collected.set(id, (collected.get(id) ?? 0) + Math.floor(qty));
      }
    }
  }
  for (const eq of state.equipmentSets) {
    for (const id of Object.values(eq)) {
      if (id && isRebirthKeptItemId(id) && ITEMS[id] && !collected.has(id)) {
        collected.set(id, 1);
      }
    }
  }
  let total = 0;
  for (const qty of collected.values()) total += qty;
  return total;
}

export function executeRebirth(state: GameState): {
  shardsEarned: number;
  newRebirthCount: number;
  eternalsKept: number;
} {
  const shardsEarned = calculateRebirthShards(state);

  // Gather ALL ∞ Eternal & ❖ Pinnacle items (from Bank, Inventory, Loot Box & Equipment Sets) + their Forge refinements!
  const keptEternals: Record<string, number> = {};
  for (const bag of [state.bank, state.inventory ?? {}, state.lootBox ?? {}]) {
    for (const [id, qty] of Object.entries(bag)) {
      if (qty > 0 && isRebirthKeptItemId(id) && ITEMS[id]) {
        keptEternals[id] = (keptEternals[id] ?? 0) + Math.floor(qty);
      }
    }
  }
  for (const eq of state.equipmentSets) {
    for (const id of Object.values(eq)) {
      if (id && isRebirthKeptItemId(id) && ITEMS[id] && !keptEternals[id]) {
        keptEternals[id] = 1;
      }
    }
  }
  const keptRefinements: Record<string, number> = {};
  for (const [id, rank] of Object.entries(state.itemRefinement ?? {})) {
    if (rank > 0 && isRebirthKeptItemId(id) && keptEternals[id]) {
      keptRefinements[id] = rank;
    }
  }
  const eternalsKept = Object.values(keptEternals).reduce((s, q) => s + q, 0);

  // Backfill Overforge challenge high-water mark before wiping non-Eternal refinements
  if (!state.challengeStats) state.challengeStats = {};
  state.challengeStats.maxRefinementEver = Math.max(
    state.challengeStats.maxRefinementEver ?? 0,
    0,
    ...Object.values(state.itemRefinement ?? {}),
  );
  // Preserve permanent Rebirth-safe Equipment Slot Empowering levels alongside ∞ Eternal & ❖ Pinnacle gear!
  const keptSlotEmpower = { ...(state.slotEmpowerLevels ?? {}) };
  state.rebirthCount += 1;
  state.rebirthShards += shardsEarned;
  state.slotEmpowerLevels = keptSlotEmpower;

  const headstartLv = getRebirthHeadstartLevel(state.rebirthCount);
  const headstartXp = headstartLv > 1 ? xpForLevel(headstartLv) : 0;
  for (const sid of ALL_SKILL_IDS) {
    state.skills[sid] = { xp: headstartXp, level: headstartLv };
  }

  state.gold = 5000 * state.rebirthCount;
  // Preserve permanent capacity, structural unlock, and core Auto-QoL upgrades; reset Gold power/economy upgrades
  const keptQolUpgrades: Record<string, number> = {};
  for (const [id, rank] of Object.entries(state.qolUpgrades ?? {})) {
    if (rank > 0 && isShopUpgradeRebirthSafe(id)) {
      keptQolUpgrades[id] = rank;
    }
  }
  state.qolUpgrades = keptQolUpgrades;
  state.huntingUpgrades = {};
  state.huntingTrophies = 0;
  state.slayerCoins = 0;
  const keptSlayerUpgrades: Record<string, number> = {};
  for (const [k, rank] of Object.entries(state.slayerUpgrades ?? {})) {
    if (rank > 0 && isSlayerShopItemRebirthSafe(k)) {
      keptSlayerUpgrades[k] = rank;
    }
  }
  state.slayerUpgrades = keptSlayerUpgrades;
  state.bountyStreak = 0;
  state.activeTask = null;
  state.activeCombat = null;
  state.pendingAmbush = null;
  state.lastAmbushAtMs = 0;
  state.activeTreasureTrail = null;
  state.worldEventChallenge = null;
  state.tavernRelicDraft = null;
  state.slayerTask = null;
  state.slayerTasksByTier = {};
  state.bountyHelmSavedBySet = {};
  state.lastSaleUndo = null;
  state.activePrayers = [];
  state.activeBlessing = null;
  state.agilityCourse = [];
  state.agilityCombo = 0;
  state.agilityDashCooldownMs = 0;
  state.beastExpeditions = createDefaultBeastExpeditions();
  state.miningOreHp = {};
  state.miningOreRespawnMs = {};
  state.cultivatingPlots = state.cultivatingPlots.map((p) => ({
    ...p,
    seedId: null,
    plantedAt: null,
    elapsedMs: 0,
    ready: false,
    compostApplied: false,
  }));
  state.settings = { ...state.settings, hideOnboardingGuide: true };
  state.bonfireRemainingMs = 0;
  state.bonfireBonusPct = 0;
  state.frenzyRemainingMs = 0;
  state.surgeCharge = 0;
  state.killStreak = 0;
  state.treasuryTithesThisRebirth = 0;
  state.treasuryFrenzyBuysThisRebirth = 0;
  state.treasuryBuysByOffer = {};

  // Preserve: characterCreated, characterAppearance, ownedPets, activePetId,
  // factionRep, swornFaction, Rebirth-safe QoL upgrades, Sovereign Seals & Vault,
  // maxBankSlots, dungeonCheckpoints, dungeonBestFloors, unlockedAchievements,
  // rebirthTalents, bossFirstCleared, bankTabs, settings, AND ∞ Eternal gear (+ its Forge refinement)!
  // (Gold power/economy Shop upgrades, Hunting Store, Trophies, Bounty Marks & Bounty Shop reset each Rebirth run.)

  state.inventory = {};
  state.lootBox = {};
  state.activePotionCharges = {};
  state.bankPlaceholders = [];
  state.itemRefinement = keptRefinements;
  const keptSockets: Record<string, Array<string | null>> = {};
  if (!state.ownedJewels) state.ownedJewels = {};
  for (const [itemId, slots] of Object.entries(state.itemSockets ?? {})) {
    if (!Array.isArray(slots)) continue;
    if (keptEternals[itemId]) {
      const clean = slots.slice(0, 2).map((j) => (j ? j : null));
      if (clean.some(Boolean)) keptSockets[itemId] = clean;
    } else {
      for (const jid of slots) {
        if (jid) state.ownedJewels[jid] = (state.ownedJewels[jid] ?? 0) + 1;
      }
    }
  }
  state.itemSockets = keptSockets;
  state.lockedItems = {};
  state.bank = {
    bronze_sword: 1,
    food_salmon: 30 + state.rebirthCount * 15,
    chest_ashen: 2 + Math.min(8, state.rebirthCount),
    mat_refine_stone: 5 + state.rebirthCount * 3,
    ...keptEternals,
  };
  for (const eid of Object.keys(keptEternals)) {
    state.lockedItems[eid] = true;
  }
  // Reset active trials safely on fresh Lv 1 restart; preserve Ember Echoes, Challenges & Auto-Loot rules
  state.activeRebirthTrials = [];
  state.equippedFoodId = 'food_salmon';
  state.equipmentSets = [
    {
      weapon: 'bronze_sword',
      offhand: null,
      helm: null,
      body: null,
      legs: null,
      ring: null,
      ring2: null,
      amulet: null,
      cape: null,
      toolPickaxe: null,
      toolHatchet: null,
      toolRod: null,
      potion: null,
    },
    {
      weapon: null, offhand: null, helm: null, body: null, legs: null,
      ring: null, ring2: null, amulet: null, cape: null, toolPickaxe: null, toolHatchet: null, toolRod: null, potion: null,
    },
    {
      weapon: null, offhand: null, helm: null, body: null, legs: null,
      ring: null, ring2: null, amulet: null, cape: null, toolPickaxe: null, toolHatchet: null, toolRod: null, potion: null,
    },
    {
      weapon: null, offhand: null, helm: null, body: null, legs: null,
      ring: null, ring2: null, amulet: null, cape: null, toolPickaxe: null, toolHatchet: null, toolRod: null, potion: null,
    },
  ];
  state.activeEquipmentSet = 0;
  state.combatStyle = 'melee';
  const freshMods = computeModifiers(state);
  state.currentHp = freshMods.maxHp;
  state.prayerPoints = freshMods.maxPrayer;
  state.totalTimePlayedRebirthMs = 0;

  refreshMetaLevels(state);
  return { shardsEarned, newRebirthCount: state.rebirthCount, eternalsKept };
}
