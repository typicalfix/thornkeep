import { isRebirthKeptItemId, ITEMS } from '../data/items';
import { createDefaultBeastExpeditions } from '../data/beastcraft';
import { getRebirthHeadstartLevel, REBIRTH_TRIALS_BY_ID } from '../data/rebirthMechanics';
import { isQuestAvailableForRebirth, QUESTS } from '../data/realmSystems';
import { ALL_SKILL_IDS } from '../data/skills';
import { MAX_SKILL_LEVEL, xpForLevel } from '../data/xp';
import type { GameState } from '../types/game';
import { computeModifiers } from './modifiers';
import { refreshMetaLevels } from './skillEngine';

const ONE_TIME_SLAYER_GEAR_KEYS = [
  'sl_bounty_helm',
  'sl_bounty_helm_imbued',
  'sl_bounty_cloak',
  'sl_bounty_signet',
  'sl_ward_shield',
  'sl_miasma_amulet',
] as const;

export function canRebirth(state: GameState): {
  ready: boolean;
  reason: string;
  totalLevel: number;
  maxSkillsCount: number;
  totalSkillsCount: number;
  questsDone: number;
  questsTotal: number;
  morvaneCleared: boolean;
} {
  const totalLevel = ALL_SKILL_IDS.reduce((s, sid) => s + (state.skills[sid]?.level ?? 1), 0);
  const maxSkillsCount = ALL_SKILL_IDS.filter((sid) => (state.skills[sid]?.level ?? 1) >= MAX_SKILL_LEVEL).length;
  const totalSkillsCount = ALL_SKILL_IDS.length;
  const eligibleQuests = QUESTS.filter((q) => isQuestAvailableForRebirth(q, state.rebirthCount));
  const questsDone = eligibleQuests.filter((q) => state.claimedQuests.includes(q.id)).length;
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
  };
}

export function calculateRebirthShards(state: GameState): number {
  const totalLevel = ALL_SKILL_IDS.reduce((s, sid) => s + (state.skills[sid]?.level ?? 1), 0);
  const levelPart = Math.floor(totalLevel / 15);
  const questPart = state.claimedQuests.length * 2;
  const rawBossPart =
    (state.bossKills.wb_kaelith ?? 0) * 10 +
    (state.bossKills.wb_vorgath ?? 0) * 20 +
    (state.bossKills.wb_morvane ?? 0) * 25 +
    (state.bossKills.wb_serath ?? 0) * 45 +
    (state.bossKills.wb_azhurak ?? 0) * 85 +
    (state.bossKills.wb_solarys ?? 0) * 120 +
    (state.bossKills.wb_kaelor ?? 0) * 150 +
    (state.bossKills.wb_veyla ?? 0) * 150 +
    (state.bossKills.wb_thalor ?? 0) * 165 +
    (state.bossKills.wb_malakor ?? 0) * 210 +
    (state.bossKills.wb_nyxara ?? 0) * 240 +
    (state.bossKills.wb_aurelion ?? 0) * 280;
  const bossPart = Math.min(1800, rawBossPart);
  const dgPart = Math.floor(
    Object.values(state.dungeonBestFloors).reduce((s, f) => s + f, 0) / 5,
  );
  const killPart = Math.min(120, Math.floor((state.totalKills ?? 0) / 25));
  const collectionPart = Math.floor((state.discoveredItems?.length ?? 0) / 8);
  const raw = 200 + levelPart + questPart + bossPart + dgPart + killPart + collectionPart;
  let trialBonusPct = 0;
  if (state.rebirthCount >= 1 && Array.isArray(state.activeRebirthTrials)) {
    for (const tid of state.activeRebirthTrials) {
      trialBonusPct += REBIRTH_TRIALS_BY_ID[tid]?.shardBonusPct ?? 0;
    }
  }
  const r20Mult = state.rebirthCount >= 20 ? 2 : 1;
  return Math.max(250, Math.floor(raw * (1 + state.rebirthCount * 0.35) * (1 + trialBonusPct / 100) * r20Mult));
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
  state.huntingUpgrades = {};
  state.huntingTrophies = 0;
  state.activeTask = null;
  state.activeCombat = null;
  state.slayerTask = null;
  state.slayerTasksByTier = {};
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
  // Reset one-time Bounty Shop gear purchase flags so players are never soft-locked after Rebirth wipes non-Eternal items
  if (state.slayerUpgrades) {
    for (const key of ONE_TIME_SLAYER_GEAR_KEYS) {
      delete state.slayerUpgrades[key];
    }
  }
  state.bonfireRemainingMs = 0;
  state.bonfireBonusPct = 0;
  state.frenzyRemainingMs = 0;
  state.surgeCharge = 0;
  state.killStreak = 0;
  state.treasuryTithesThisRebirth = 0;
  state.treasuryFrenzyBuysThisRebirth = 0;

  // Preserve: characterCreated, characterAppearance, ownedPets, activePetId,
  // factionRep, swornFaction, qolUpgrades,
  // maxBankSlots, dungeonCheckpoints, dungeonBestFloors, unlockedAchievements,
  // rebirthTalents, bossFirstCleared, bankTabs, settings, AND ∞ Eternal gear (+ its Forge refinement)!
  // (Hunting Store upgrades & unspent Trophies intentionally reset each Rebirth run.)

  state.inventory = {};
  state.lootBox = {};
  state.activePotionCharges = {};
  state.bankPlaceholders = [];
  state.itemRefinement = keptRefinements;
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
