import { getGearSocketCount, JEWELS_BY_ID } from '../data/socketJewels';
import { WEEKLY_TRIALS_BY_ID } from '../data/weeklyTrials';
import { getUnlockedCollectionMilestones } from '../data/collectionMilestones';
import { MONSTERS } from '../data/combat';
import { RACES_BY_ID } from '../data/races';
import { DUNGEON_BOONS_BY_ID } from '../data/dungeonBoons';
import { ARMOR_SETS, getArmorStylePenalties, getBaseItemId, getEquippedSetCounts, getRefinedToolStats, ITEMS } from '../data/items';
import { getUnlockedBadges } from '../data/badges';
import { getEquippedTitle, getUnlockedTitleMilestones } from '../data/titles';

import {
  ARTISAN_SKILL_IDS,
  BASE_ARTISAN_MASTERWORK_PCT,
  GLOBAL_XP_PACE,
} from './progressionCurve';

// Global XP pace & shared skilling/economy constants (single source of truth re-exported from progressionCurve!)
export { ARTISAN_SKILL_IDS, BASE_ARTISAN_MASTERWORK_PCT, GLOBAL_XP_PACE };
export const MASTERWORK_CAP = 0.6;            // 60% max Artisan Masterwork chance
export const GATHERING_DOUBLING_CAP = 1.5;    // 150% max doubling for Gathering (guaranteed 2× + 50% 3×)
export const ARTISAN_DOUBLING_CAP = 0.45;     // 45% max doubling for non-gear Artisan outputs (consumables/bars/essences)
export const ACTION_MIN_INTERVAL_MS = 350;
export const BONFIRE_MAX_DURATION_MS = 4 * 3600_000; // 4h max bonfire stack
export const PASSIVE_DR_CAP_PCT = 25;

// Chest drop dampening: 35% of bonus Drop Rate scales chests, capped at 6.4% on non-boss monsters & 2.8% on skilling
export const CHEST_DROP_RATE_DAMPENING = 0.35;
export const NON_BOSS_CHEST_CAP = 0.064;
export const SKILLING_CHEST_CAP = 0.028;

export const BASE_OFFLINE_EFFICIENCY = 0.8;
export const MAX_OFFLINE_EFFICIENCY = 1.0;

export function getChestDropRateMult(dropRateMult: number): number {
  return 1 + Math.max(0, dropRateMult - 1) * CHEST_DROP_RATE_DAMPENING;
}

export function getEffectiveChestDropChance(
  baseChance: number,
  dropRateMult: number,
  opts?: { extraMult?: number; isBoss?: boolean; isSkilling?: boolean },
): number {
  const scaled = baseChance * getChestDropRateMult(dropRateMult) * (opts?.extraMult ?? 1);
  if (opts?.isBoss) return Math.min(1, scaled);
  return Math.min(opts?.isSkilling ? SKILLING_CHEST_CAP : NON_BOSS_CHEST_CAP, scaled);
}

export const DIRECT_GOLD_DROP_MULT = 0.65;

// Emberforged & ∞ Eternal gear variant roll constants (single source of truth!)
export const EMBERFORGED_BASE_MONSTER = 0.008;
export const EMBERFORGED_BASE_BOSS = 0.012;
export const EMBERFORGED_BASE_CHEST = 0.0225;
export const EMBERFORGED_BASE_CRAFT = 0.008;
export const EMBERFORGED_CRAFT_MW_SCALING = 0.6;
export const EMBERFORGED_CRAFT_MW_PROC_MULT = 1.25;
export const EMBERFORGED_LENS_PER_RANK = 0.0015;
export const EMBERFORGED_CATALYST_PER_RANK = 0.002;
export const EMBERFORGED_HARD_CAP = 0.06;
export const ETERNAL_RATIO_OF_SHINY = 0.125;

// Golden Frenzy time-anchored recharge constants (single source of truth!)
export const FRENZY_BASE_RECHARGE_MULT = 1.75;
export const FRENZY_MIN_RECHARGE_MULT = 1.12;
export const FRENZY_MASTERWORK_CHARGE_MULT = 1.25;

export function getFrenzyTargetRechargeMs(
  state: Pick<GameState, 'qolUpgrades'>,
  mods: Pick<ComputedModifiers, 'frenzyDurationMs' | 'activeEchoes'>,
): number {
  const chargeMult =
    (1 + (state.qolUpgrades?.qol_frenzy_charge ?? 0) * 0.2) *
    (mods.activeEchoes?.has('echo_chrono_surge') ? 1.35 : 1);
  return Math.max(
    Math.round(mods.frenzyDurationMs * FRENZY_MIN_RECHARGE_MULT),
    Math.round((mods.frenzyDurationMs * FRENZY_BASE_RECHARGE_MULT) / Math.max(0.5, chargeMult)),
  );
}

export function computeFrenzyChargeGain(
  effectiveIntervalMs: number,
  state: Pick<GameState, 'qolUpgrades'>,
  mods: Pick<ComputedModifiers, 'frenzyDurationMs' | 'activeEchoes'>,
  isMasterwork = false,
): number {
  const targetMs = getFrenzyTargetRechargeMs(state, mods);
  const baseGain = (Math.max(250, effectiveIntervalMs) / Math.max(1000, targetMs)) * 100;
  return Math.max(0.2, Math.round(baseGain * (isMasterwork ? FRENZY_MASTERWORK_CHARGE_MULT : 1) * 10) / 10);
}

export function getUniqueDropCap(
  item: { isPinnacle?: boolean; uniqueDropFrom?: string; levelReq?: number } | undefined | null,
  opts?: { isBoss?: boolean; isZoneBoss?: boolean },
): number {
  if (!item) return 1;
  if (item.isPinnacle) return 0.0075;
  if (!item.uniqueDropFrom) return 1;
  if (opts?.isZoneBoss) return 0.045; // Dedicated Zone Bosses (all zone monsters defeated unlock + 3–5× HP)
  if (opts?.isBoss) return 0.028;     // World Boss ★ Uniques (long TTK)
  const lv = item.levelReq ?? 1;
  if (lv <= 65) return 0.012;         // Apex Early/Mid zone mobs (Woods, Crypts, Citadel)
  if (lv < 90) return 0.010;          // Apex Late-mid zone mobs (Dreadspire Ridge)
  return 0.0085;                      // Apex Endgame zone mobs (Void–Crucible)
}

export function getDoublingCapForSkill(skillId: SkillId): number {
  return ARTISAN_SKILL_IDS.has(skillId) ? ARTISAN_DOUBLING_CAP : GATHERING_DOUBLING_CAP;
}

// Single source of truth for Golden Frenzy bonuses & display copy (eliminates bar/popup drift!)
export const FRENZY_BONUSES = {
  speedPct: 100,
  doublePct: 50,
  xpPct: 35,
  dmgPct: 30,
  emberforgedMult: 1.45,
} as const;

export function formatFrenzySummary(): string {
  return `+${FRENZY_BONUSES.speedPct}% Speed · +${FRENZY_BONUSES.doublePct}% Double Yield · +${FRENZY_BONUSES.xpPct}% XP · +${FRENZY_BONUSES.dmgPct}% DMG · ${FRENZY_BONUSES.emberforgedMult}× Emberforged`;
}
import {
  ACHIEVEMENTS_BY_ID,
  FACTION_MILESTONES,
  FACTIONS,
  factionRankFromRep,
  getActiveWorldEvent,
  PETS_BY_ID,
  REBIRTH_MILESTONES,
  REBIRTH_TALENTS,
  SHOP_UPGRADES_BY_ID,
  WORLD_EVENT_DURATION_MS,
} from '../data/realmSystems';
import { getPetBondInfo } from '../data/progressionSystems';
import {
  CHALLENGES_BY_ID,
  EMBER_ECHOES_BY_ID,
  getMaxRefinementForRebirth,
  getUnlockedEchoSlots,
  REBIRTH_TRIALS_BY_ID,
} from '../data/rebirthMechanics';
import { getMaxActivePrayers, PRAYERS_BY_ID } from '../data/supportSystems';
import { SKILLS } from '../data/skills';
import type {
  ArmorSetId,
  ArmorSetProcId,
  CombatStyle,
  ComputedModifiers,
  EmberEchoId,
  GameState,
  ModifierBundle,
  RebirthTrialId,
  SkillId,
  StatBreakdown,
  StatSourceRow,
} from '../types/game';

interface Acc {
  globalXpPct: number;
  combatXpPct: number;
  skillXpPct: Partial<Record<SkillId, number>>;
  intervalReductionPct: number;
  skillIntervalReductionPct: Partial<Record<SkillId, number>>;
  masterworkPct: number;
  skillMasterworkPct: Partial<Record<SkillId, number>>;
  doublingPct: number;
  skillDoublingPct: Partial<Record<SkillId, number>>;
  goldPct: number;
  dropRatePct: number;
  petChancePct: number;
  damagePct: number;
  bossDamagePct: number;
  meleeDamagePct: number;
  rangedDamagePct: number;
  magicDamagePct: number;
  accuracyPct: number;
  evasionPct: number;
  damageReductionPct: number;
  maxHpFlat: number;
  maxHpPct: number;
  attackSpeedPct: number;
  critChancePct: number;
  critDamagePct: number;
  armorPenPct: number;
  lifestealPct: number;
  prayerCostReductionPct: number;
  foodHealingPct: number;
  slayerCoinsPct: number;
  hazardResistPct: number;
  farmYieldPct: number;
  farmSpeedPct: number;
  chestLuckPct: number;
  thievingSuccessPct: number;
  huntingTrophyPct: number;
  agilityDodgePct: number;
  eggHatchSpeedPct: number;
  petBondXpPct: number;
}

function emptyAcc(): Acc {
  return {
    globalXpPct: 0,
    combatXpPct: 0,
    skillXpPct: {},
    intervalReductionPct: 0,
    skillIntervalReductionPct: {},
    masterworkPct: 0,
    skillMasterworkPct: {},
    doublingPct: 0,
    skillDoublingPct: {},
    goldPct: 0,
    dropRatePct: 0,
    petChancePct: 0,
    damagePct: 0,
    bossDamagePct: 0,
    meleeDamagePct: 0,
    rangedDamagePct: 0,
    magicDamagePct: 0,
    accuracyPct: 0,
    evasionPct: 0,
    damageReductionPct: 0,
    maxHpFlat: 0,
    maxHpPct: 0,
    attackSpeedPct: 0,
    critChancePct: 0,
    critDamagePct: 0,
    armorPenPct: 0,
    lifestealPct: 0,
    prayerCostReductionPct: 0,
    foodHealingPct: 0,
    slayerCoinsPct: 0,
    hazardResistPct: 0,
    farmYieldPct: 0,
    farmSpeedPct: 0,
    chestLuckPct: 0,
    thievingSuccessPct: 0,
    huntingTrophyPct: 0,
    agilityDodgePct: 0,
    eggHatchSpeedPct: 0,
    petBondXpPct: 0,
  };
}

function merge(acc: Acc, mods?: ModifierBundle, mult = 1): void {
  if (!mods || mult === 0) return;
  if (mods.globalXpPct) acc.globalXpPct += mods.globalXpPct * mult;
  if (mods.combatXpPct) acc.combatXpPct += mods.combatXpPct * mult;
  if (mods.intervalReductionPct) acc.intervalReductionPct += mods.intervalReductionPct * mult;
  if (mods.masterworkPct) acc.masterworkPct += mods.masterworkPct * mult;
  if (mods.doublingPct) acc.doublingPct += mods.doublingPct * mult;
  if (mods.goldPct) acc.goldPct += mods.goldPct * mult;
  if (mods.dropRatePct) acc.dropRatePct += mods.dropRatePct * mult;
  if (mods.petChancePct) acc.petChancePct += mods.petChancePct * mult;
  if (mods.damagePct) acc.damagePct += mods.damagePct * mult;
  if (mods.bossDamagePct) acc.bossDamagePct += mods.bossDamagePct * mult;
  if (mods.meleeDamagePct) acc.meleeDamagePct += mods.meleeDamagePct * mult;
  if (mods.rangedDamagePct) acc.rangedDamagePct += mods.rangedDamagePct * mult;
  if (mods.magicDamagePct) acc.magicDamagePct += mods.magicDamagePct * mult;
  if (mods.accuracyPct) acc.accuracyPct += mods.accuracyPct * mult;
  if (mods.evasionPct) acc.evasionPct += mods.evasionPct * mult;
  if (mods.damageReductionPct) acc.damageReductionPct += mods.damageReductionPct * mult;
  if (mods.maxHpFlat) acc.maxHpFlat += mods.maxHpFlat * mult;
  if (mods.maxHpPct) acc.maxHpPct += mods.maxHpPct * mult;
  if (mods.attackSpeedPct) acc.attackSpeedPct += mods.attackSpeedPct * mult;
  if (mods.critChancePct) acc.critChancePct += mods.critChancePct * mult;
  if (mods.critDamagePct) acc.critDamagePct += mods.critDamagePct * mult;
  if (mods.armorPenPct) acc.armorPenPct += mods.armorPenPct * mult;
  if (mods.lifestealPct) acc.lifestealPct += mods.lifestealPct * mult;
  if (mods.prayerCostReductionPct) acc.prayerCostReductionPct += mods.prayerCostReductionPct * mult;
  if (mods.foodHealingPct) acc.foodHealingPct += mods.foodHealingPct * mult;
  if (mods.slayerCoinsPct) acc.slayerCoinsPct += mods.slayerCoinsPct * mult;
  if (mods.hazardResistPct) acc.hazardResistPct += mods.hazardResistPct * mult;
  if (mods.farmYieldPct) acc.farmYieldPct += mods.farmYieldPct * mult;
  if (mods.farmSpeedPct) acc.farmSpeedPct += mods.farmSpeedPct * mult;
  if (mods.chestLuckPct) acc.chestLuckPct += mods.chestLuckPct * mult;
  if (mods.thievingSuccessPct) acc.thievingSuccessPct += mods.thievingSuccessPct * mult;
  if (mods.huntingTrophyPct) acc.huntingTrophyPct += mods.huntingTrophyPct * mult;
  if (mods.agilityDodgePct) acc.agilityDodgePct += mods.agilityDodgePct * mult;
  if (mods.eggHatchSpeedPct) acc.eggHatchSpeedPct += mods.eggHatchSpeedPct * mult;
  if (mods.petBondXpPct) acc.petBondXpPct += mods.petBondXpPct * mult;
  if (mods.skillXpPct) {
    for (const [k, v] of Object.entries(mods.skillXpPct)) {
      if (v) acc.skillXpPct[k as SkillId] = (acc.skillXpPct[k as SkillId] ?? 0) + v * mult;
    }
  }
  if (mods.skillIntervalReductionPct) {
    for (const [k, v] of Object.entries(mods.skillIntervalReductionPct)) {
      if (v) acc.skillIntervalReductionPct[k as SkillId] = (acc.skillIntervalReductionPct[k as SkillId] ?? 0) + v * mult;
    }
  }
  if (mods.skillMasterworkPct) {
    for (const [k, v] of Object.entries(mods.skillMasterworkPct)) {
      if (v) acc.skillMasterworkPct[k as SkillId] = (acc.skillMasterworkPct[k as SkillId] ?? 0) + v * mult;
    }
  }
  if (mods.skillDoublingPct) {
    for (const [k, v] of Object.entries(mods.skillDoublingPct)) {
      if (v) acc.skillDoublingPct[k as SkillId] = (acc.skillDoublingPct[k as SkillId] ?? 0) + v * mult;
    }
  }
}

export function computeModifiers(state: GameState, nowMs = Date.now()): ComputedModifiers {
  const acc = emptyAcc();
  let attackBonus = 0;
  let strengthBonus = 0;
  let defenceBonus = 0;
  let rangedAttack = 0;
  let rangedStrength = 0;
  let magicAttack = 0;
  let magicDamagePct = 0;
  let damageReduction = 0;
  let maxHpItem = 0;
  let prayerBonus = 0;
  let hazardResist = 0;
  let weaponIntervalMs = 2500;
  const toolSpeed: Partial<Record<SkillId, number>> = {};
  const toolYield: Partial<Record<SkillId, number>> = {};
  const protectStyles = new Set<CombatStyle>();
  const styleDrAdjust: Record<CombatStyle, number> = { melee: 0, ranged: 0, magic: 0 };

  // 1. Equipped items + Refinement (+0..+20 => +5% stats per refine level)
  const eq = state.equipmentSets[state.activeEquipmentSet];
  const uniqueEffects = new Set<string>();

  const maxRefinementRank = getMaxRefinementForRebirth(state.rebirthCount);
  const weaponIsTwoHanded = Boolean(eq.weapon && ITEMS[eq.weapon]?.twoHanded);
  let bountyTaskDamagePct = 0;
  let bountyTaskAccuracyPct = 0;
  let bountyTaskDropPct = 0;

  for (const [slot, itemId] of Object.entries(eq)) {
    if (!itemId) continue;
    if (slot === 'offhand' && weaponIsTwoHanded) continue;
    const item = ITEMS[itemId];
    if (!item) continue;

    if (slot === 'potion' && (state.activePotionCharges[itemId] ?? 0) <= 0) continue;
    if (itemId === 'bounty_helm' || itemId.endsWith('_bounty_helm')) {
      bountyTaskDamagePct = Math.max(bountyTaskDamagePct, 15);
      bountyTaskAccuracyPct = Math.max(bountyTaskAccuracyPct, 15);
    } else if (itemId === 'bounty_helm_imbued' || itemId.endsWith('_bounty_helm_imbued')) {
      bountyTaskDamagePct = Math.max(bountyTaskDamagePct, 22);
      bountyTaskAccuracyPct = Math.max(bountyTaskAccuracyPct, 22);
      bountyTaskDropPct = Math.max(bountyTaskDropPct, 10);
    }

    if (item.uniqueEffect && !uniqueEffects.has(item.uniqueEffect.id)) {
      uniqueEffects.add(item.uniqueEffect.id);
    } else if (slot === 'ring2' && item.uniqueEffect && uniqueEffects.has(item.uniqueEffect.id)) {
      // Prevent stacking the exact same ring unique passive twice; base stats & modifiers still apply
    }

    const baseRefine = state.itemRefinement[itemId] ?? 0;
    const rebirthRefineBonus =
      slot === 'weapon' || slot === 'helm' || slot === 'body' || slot === 'legs' || slot === 'offhand'
        ? Math.min(10, state.rebirthCount * 2)
        : 0;
    const totalRefine = Math.min(35, baseRefine + rebirthRefineBonus);
    const empowerLv = Math.max(0, Math.min(10, state.slotEmpowerLevels?.[slot as keyof typeof eq] ?? 0));
    const empowerMult = 1 + empowerLv * 0.02;
    const offRefMult = (1 + totalRefine * 0.025) * empowerMult;
    const defRefMult = (1 + totalRefine * 0.04) * empowerMult;

    if (item.stats) {
      if (item.stats.attackBonus) attackBonus += Math.floor(item.stats.attackBonus * offRefMult);
      if (item.stats.strengthBonus) strengthBonus += Math.floor(item.stats.strengthBonus * offRefMult);
      if (item.stats.defenceBonus) defenceBonus += Math.floor(item.stats.defenceBonus * defRefMult);
      if (item.stats.rangedAttack) rangedAttack += Math.floor(item.stats.rangedAttack * offRefMult);
      if (item.stats.rangedStrength) rangedStrength += Math.floor(item.stats.rangedStrength * offRefMult);
      if (item.stats.magicAttack) magicAttack += Math.floor(item.stats.magicAttack * offRefMult);
      if (item.stats.magicDamagePct) magicDamagePct += Math.floor(item.stats.magicDamagePct * offRefMult);
      if (item.stats.damageReduction) damageReduction += item.stats.damageReduction + totalRefine * 0.12;
      if (item.stats.maxHpBonus) maxHpItem += Math.floor(item.stats.maxHpBonus * defRefMult);
      if (item.stats.prayerBonus) prayerBonus += item.stats.prayerBonus;
      if (item.stats.hazardResist) hazardResist += item.stats.hazardResist;
      if (slot === 'weapon' && item.stats.attackIntervalMs) {
        weaponIntervalMs = item.stats.attackIntervalMs;
      }
      if (item.stats.toolSkill) {
        const toolReqMet =
          !item.levelReq || !item.skillReq || (state.skills[item.skillReq]?.level ?? 1) >= item.levelReq;
        if (toolReqMet) {
          const tStats = getRefinedToolStats(item, baseRefine);
          toolSpeed[item.stats.toolSkill] = (toolSpeed[item.stats.toolSkill] ?? 0) + tStats.speedPct;
          toolYield[item.stats.toolSkill] = (toolYield[item.stats.toolSkill] ?? 0) + tStats.yieldPct;
        }
      }
    }

    const armorPen = getArmorStylePenalties(item, totalRefine);
    if (armorPen) {
      attackBonus += armorPen.meleeAttackPenalty;
      rangedAttack += armorPen.rangedAttackPenalty;
      magicAttack += armorPen.magicAttackPenalty;
      styleDrAdjust[armorPen.vsStyle] = Math.max(
        -15,
        Math.round((styleDrAdjust[armorPen.vsStyle] + armorPen.vsStyleDrDelta) * 10) / 10,
      );
    }

    const skillingRefineMult = item.isSkillingGear && baseRefine > 0 ? 1 + baseRefine * 0.02 : 1;
    merge(acc, item.modifiers, skillingRefineMult);

    const maxSockets = getGearSocketCount(item, baseRefine);
    if (maxSockets > 0) {
      const slots = state.itemSockets?.[itemId] ?? [];
      for (let i = 0; i < maxSockets; i++) {
        const jid = slots[i];
        const jewel = jid ? JEWELS_BY_ID[jid] : undefined;
        if (jewel) merge(acc, jewel.modifiers, 1);
      }
    }
  }

  // 2. Armor Set Bonuses (2-pc / 3-pc / 4-pc — Emberforged & Eternal share setId; Crown of Concord Echo reduces req by 1, min 2!)
  const echoCapForSets = getUnlockedEchoSlots(state.rebirthCount);
  const hasConcord =
    echoCapForSets > 0 &&
    Array.isArray(state.equippedEmberEchoes) &&
    state.equippedEmberEchoes.slice(0, echoCapForSets).includes('echo_crown_of_concord');
  const setCounts = getEquippedSetCounts(eq);
  const activeSetBonuses: ComputedModifiers['activeSetBonuses'] = [];
  const activeSetProcs = new Set<ArmorSetProcId>();
  for (const [setId, count] of Object.entries(setCounts) as Array<[ArmorSetId, number]>) {
    const def = ARMOR_SETS[setId];
    if (!def) continue;
    const effCount = hasConcord && count >= 2 ? count + 1 : count;
    const concordTag = hasConcord && count >= 2 ? ' (Concord)' : '';
    if (effCount >= 2) {
      merge(acc, def.twoPieceMods, 1);
      activeSetBonuses.push({ setId, name: def.name, count, label: `2-pc: ${def.twoPieceLabel}${concordTag}` });
    }
    if (effCount >= 3) {
      merge(acc, def.threePieceMods, 1);
      activeSetBonuses.push({ setId, name: def.name, count, label: `3-pc: ${def.threePieceLabel}${concordTag}` });
    }
    if (effCount >= 4) {
      merge(acc, def.fourPieceMods, 1);
      activeSetBonuses.push({ setId, name: def.name, count, label: `4-pc: ${def.fourPieceLabel}${concordTag}` });
      if (def.fourPieceProcId) activeSetProcs.add(def.fourPieceProcId);
    }
  }

  // Snapshot gear/potion/set-bonus DR before non-gear passive systems accumulate
  const gearModDr = acc.damageReductionPct;

  // Unique Effect: Gale Volley (+15% Attack Speed while above 70% HP)
  const preMaxHp = Math.max(100, Math.floor((100 + (state.skills.hitpoints.level - 1) * 8 + maxHpItem + acc.maxHpFlat) * (1 + acc.maxHpPct / 100)));
  if (uniqueEffects.has('gale_volley') && state.currentHp >= preMaxHp * 0.7) {
    acc.attackSpeedPct += 15;
  }

  // Conditional / Special Accessory Unique Modifiers (non-duplicated with item.modifiers!)
  if (uniqueEffects.has('lucky_dice')) {
    acc.critDamagePct += 20;
  }
  if (uniqueEffects.has('blood_frenzy') && state.currentHp <= preMaxHp * 0.5) {
    acc.damagePct += 20;
  }

  // Post-Rebirth Ember Echoes & Active Ascended Trials
  const activeEchoes = new Set<EmberEchoId>();
  const echoSlotCap = getUnlockedEchoSlots(state.rebirthCount);
  if (echoSlotCap > 0 && Array.isArray(state.equippedEmberEchoes)) {
    for (const eid of state.equippedEmberEchoes.slice(0, echoSlotCap)) {
      const def = EMBER_ECHOES_BY_ID[eid];
      if (!def || state.rebirthCount < def.rebirthReq) continue;
      activeEchoes.add(eid);
      merge(acc, def.modifiers, 1);
    }
  }

  const activeTrials = new Set<RebirthTrialId>();
  let disableCombatFood = false;
  let disableFrenzy = false;
  let trialEnemyHpMult = 1;
  let trialEnemyHitMult = 1;
  let trialShardBonusPct = 0;
  let trialShinyMonsterMult = 1;
  let trialShinyGearMult = 1;
  if (state.rebirthCount >= 1 && Array.isArray(state.activeRebirthTrials)) {
    for (const tid of state.activeRebirthTrials) {
      const def = REBIRTH_TRIALS_BY_ID[tid];
      if (!def) continue;
      activeTrials.add(tid);
      merge(acc, def.modifiers, 1);
      if (def.disableCombatFood) disableCombatFood = true;
      if (def.disableFrenzy) disableFrenzy = true;
      if (def.enemyHpMult) trialEnemyHpMult *= def.enemyHpMult;
      if (def.enemyHitMult) trialEnemyHitMult *= def.enemyHitMult;
      if (def.shardBonusPct) trialShardBonusPct += def.shardBonusPct;
      if (def.shinyMonsterMult) trialShinyMonsterMult *= def.shinyMonsterMult;
      if (def.shinyGearMult) trialShinyGearMult *= def.shinyGearMult;
    }
  }

  // Weekly Modifier Arena ("Tower of Trials" — active only during mode === 'weekly_trial')
  const activeWeeklyTrial =
    state.activeCombat?.mode === 'weekly_trial' && state.activeCombat.weeklyTrialId
      ? WEEKLY_TRIALS_BY_ID[state.activeCombat.weeklyTrialId]
      : undefined;
  if (activeWeeklyTrial) {
    merge(acc, activeWeeklyTrial.playerMods, 1);
    if (activeWeeklyTrial.disableCombatFood) disableCombatFood = true;
    if (activeWeeklyTrial.enemyHitMult) trialEnemyHitMult *= activeWeeklyTrial.enemyHitMult;
  }

  // Battle Overdrive (Combat Frenzy! Firmly rebalanced in v2.1.0-beta)
  const slOdPow = state.slayerUpgrades.slayerOverdrivePow ?? 0;
  if (state.activeCombat && (state.activeCombat.combatOverdriveMs ?? 0) > 0) {
    acc.attackSpeedPct += 22 + slOdPow * 4 + (activeEchoes.has('echo_chrono_surge') ? 12 : 0);
    acc.damagePct += 18 + slOdPow * 6;
    acc.critChancePct += 10 + slOdPow * 2;
    acc.lifestealPct += 3 + slOdPow * 1;
  }

  // Golden Frenzy Surge (+100% multiplicative speed applied in intervalMult, +50% Double Loot, +35% XP, +30% DMG, max 60s)
  const frenzyActive = !disableFrenzy && state.frenzyRemainingMs > 0;
  if (frenzyActive) {
    acc.globalXpPct += FRENZY_BONUSES.xpPct;
    acc.doublingPct += FRENZY_BONUSES.doublePct;
    acc.damagePct += FRENZY_BONUSES.dmgPct;
  }

  // Combat Kill Streak (+1% Gold / +0.5% Drop per kill up to 30; doubled to 60 cap with Soul Harvest Echo!)
  const hasSoulHarvest = activeEchoes.has('echo_soul_harvest');
  const maxKillStreak = hasSoulHarvest ? 60 : 30;
  if (state.killStreak > 0) {
    const capped = Math.min(maxKillStreak, state.killStreak);
    acc.goldPct += capped * (hasSoulHarvest ? 2 : 1);
    acc.dropRatePct += capped * (hasSoulHarvest ? 1 : 0.5);
  }

  // Combat Style Perks (Ranged Hawkeye passive + Melee Blade Momentum stacks)
  if (state.unlockedStylePerks?.length) {
    if (state.combatStyle === 'ranged' && state.unlockedStylePerks.includes('ranged_hawkeye')) {
      acc.critChancePct += 10;
      acc.critDamagePct += 20;
    }
    if (state.combatStyle === 'melee' && state.unlockedStylePerks.includes('melee_momentum')) {
      const stacks = Math.max(0, Math.min(4, state.activeCombat?.momentumStacks ?? 0));
      if (stacks > 0) acc.attackSpeedPct += stacks * 4;
    }
  }

  // Endless Dungeon Run Boons (run-only, strictly scoped to active dungeon mode)
  if (state.activeCombat?.mode === 'dungeon' && state.activeCombat.dungeonRunBoons) {
    for (const [boonId, rawStacks] of Object.entries(state.activeCombat.dungeonRunBoons)) {
      const bDef = DUNGEON_BOONS_BY_ID[boonId];
      const stacks = Math.max(0, Math.min(bDef?.maxStacks ?? 0, Math.floor(rawStacks ?? 0)));
      if (bDef && stacks > 0) merge(acc, bDef.modifiers, stacks);
    }
  }

  // Agility Level Passive Bonuses (scales every single level; folded legacy Trial Rank stats cleanly here!)
  const agilLv = Math.max(0, state.skills.agility.level);
  if (agilLv > 0) {
    acc.evasionPct += agilLv * 0.35;           // up to +35% Evasion at Lv 100
    acc.intervalReductionPct += agilLv * 0.15; // up to +15% Global Action Speed
    acc.attackSpeedPct += agilLv * 0.15;       // up to +15% Combat Attack Speed
    acc.goldPct += agilLv * 0.25;              // up to +25% Gold Gain
  }
  if ((state.agilityCombo ?? 0) > 0) {
    acc.evasionPct += Math.min(10, state.agilityCombo);
  }

  // 3. Level 100 Master Perks
  if (state.skills.attack.level >= 100) {
    acc.accuracyPct += 8;
    acc.meleeDamagePct += 8;
    acc.critDamagePct += 5;
  }
  if (state.skills.defence.level >= 100) {
    acc.damageReductionPct += 5;
    acc.evasionPct += 10;
  }
  if (state.skills.ranged.level >= 100) {
    acc.rangedDamagePct += 8;
    acc.attackSpeedPct += 5;
  }
  if (state.skills.magic.level >= 100) {
    acc.magicDamagePct += 10;
    acc.critChancePct += 5;
  }
  if (state.skills.hitpoints.level >= 100) {
    acc.maxHpFlat += 200;
    acc.foodHealingPct += 10;
  }
  if (state.skills.prayer.level >= 100) {
    acc.prayerCostReductionPct += 20;
    prayerBonus += 45;
  }
  if (state.skills.slayer.level >= 100) acc.slayerCoinsPct += 25;
  if (state.skills.woodcutting.level >= 100) acc.skillIntervalReductionPct.woodcutting = (acc.skillIntervalReductionPct.woodcutting ?? 0) + 10;
  if (state.skills.mining.level >= 100) acc.skillDoublingPct.mining = (acc.skillDoublingPct.mining ?? 0) + 10;
  if (state.skills.fishing.level >= 100) acc.skillDoublingPct.fishing = (acc.skillDoublingPct.fishing ?? 0) + 12;
  if (state.skills.hunting.level >= 100) acc.petChancePct += 12;
  if (state.skills.cultivating.level >= 100) {
    acc.farmYieldPct += 25;
    acc.farmSpeedPct += 20;
  }
  if (state.skills.firemaking.level >= 100) acc.globalXpPct += 5;
  if (state.skills.smithing.level >= 100) acc.skillMasterworkPct.smithing = (acc.skillMasterworkPct.smithing ?? 0) + 10;
  if (state.skills.cooking.level >= 100) {
    acc.foodHealingPct += 15;
    acc.skillDoublingPct.cooking = (acc.skillDoublingPct.cooking ?? 0) + 10;
  }
  if (state.skills.fletching.level >= 100) {
    acc.skillMasterworkPct.fletching = (acc.skillMasterworkPct.fletching ?? 0) + 12;
    acc.rangedDamagePct += 8;
  }
  if (state.skills.crafting.level >= 100) {
    acc.skillMasterworkPct.crafting = (acc.skillMasterworkPct.crafting ?? 0) + 12;
    acc.dropRatePct += 5;
  }
  if (state.skills.alchemy.level >= 100) acc.skillMasterworkPct.alchemy = (acc.skillMasterworkPct.alchemy ?? 0) + 15;
  if (state.skills.agility.level >= 100) {
    acc.intervalReductionPct += 5;
    acc.goldPct += 15;
  }
  if (state.skills.thieving.level >= 100) {
    acc.goldPct += 20;
    acc.skillDoublingPct.thieving = (acc.skillDoublingPct.thieving ?? 0) + 12;
  }

  // 5. Active Firemaking Bonfire
  if (state.bonfireRemainingMs > 0 && state.bonfireBonusPct > 0) {
    acc.globalXpPct += state.bonfireBonusPct;
  }

  // 7. Factions (Sworn House + All House Rank Passives + Long-Term Rank Milestones)
  for (const [fid, def] of Object.entries(FACTIONS)) {
    const rep = state.factionRep[fid as keyof typeof FACTIONS] ?? 0;
    const { rank } = factionRankFromRep(rep);
    if (rank > 1) merge(acc, def.rankModifiersPerLevel, rank - 1);
    for (const ms of FACTION_MILESTONES) {
      if (rank >= ms.rank) merge(acc, ms.modifiers, 1);
    }
    if (state.swornFaction === fid) {
      merge(acc, def.oathModifiers, 1);
    }
  }

  // Beastcraft Passive Bonuses (scales cleanly from Lv 1 -> 0 drift on un-started saves!)
  const bcLv = Math.max(1, state.skills.beastcraft?.level ?? 1);
  const bcScaled = bcLv >= 100 ? 100 : bcLv - 1;
  if (bcScaled > 0) {
    acc.petChancePct += bcScaled * 0.21;       // up to +21% Pet Find at Lv 100
    acc.eggHatchSpeedPct += bcScaled * 0.4;    // up to +40% Egg Hatch Speed at Lv 100
    acc.petBondXpPct += bcScaled * 0.3;        // up to +30% Pet Bond XP at Lv 100
  }
  const bcMasterActiveMult = bcLv >= 100 ? 1.25 : 1.0;
  const bcMasterAuraBonus = bcLv >= 100 ? 0.15 : 0;

  // 8. Owned Pets — Active Companion(s) grant 100%; Beastcraft Lv 75 Support grants 70% (80% Awakened); inactive grant 30% (40% Awakened) Collection Aura!
  const activePetSet = new Set<string>();
  if (state.activePetId) activePetSet.add(state.activePetId);
  if (state.rebirthCount >= 3 && state.secondaryPetId) activePetSet.add(state.secondaryPetId);
  const supportPetActive =
    bcLv >= 75 &&
    state.supportPetId &&
    !activePetSet.has(state.supportPetId)
      ? state.supportPetId
      : null;
  for (const petId of state.ownedPets) {
    const pet = PETS_BY_ID[petId];
    if (!pet) continue;
    const isAwakened = Boolean(state.awakenedPets?.includes(petId));
    const bondMult = getPetBondInfo(state.petBondXp?.[petId] ?? 0).bonusMult;
    const awakenedPassiveMult = isAwakened ? 1.25 : 1.0;
    const petAuraMult = activePetSet.has(petId)
      ? 1.0 * bcMasterActiveMult
      : petId === supportPetActive
        ? (isAwakened ? 0.8 : 0.7) * bcMasterActiveMult
        : (isAwakened ? 0.4 : 0.3) + bcMasterAuraBonus;
    merge(acc, pet.passiveModifiers, bondMult * awakenedPassiveMult * petAuraMult);
  }

  // 9. Active Prayers / Blessings (Combat + Skilling vows, clamped to slot cap!)
  const prePrayerDr = acc.damageReductionPct;
  if (state.prayerPoints > 0) {
    const maxPrayers = getMaxActivePrayers(state);
    for (const pid of state.activePrayers.slice(0, maxPrayers)) {
      const pr = PRAYERS_BY_ID[pid];
      if (!pr || state.skills.prayer.level < pr.levelReq) continue;
      if (pr.category === 'skilling') {
        if (!state.activeCombat) merge(acc, pr.modifiers, 1);
      } else {
        if (state.activeCombat || !state.activeTask) merge(acc, pr.modifiers, 1);
        if (pr.protectStyle) protectStyles.add(pr.protectStyle);
      }
    }
  }
  const prayerModDr = Math.max(0, acc.damageReductionPct - prePrayerDr);

  // 10. QoL Store, Hunting Store & Expanded Slayer Shop Upgrades
  for (const [uid, rank] of Object.entries(state.qolUpgrades)) {
    const def = SHOP_UPGRADES_BY_ID[uid];
    if (def?.modifiersPerLevel && rank > 0) merge(acc, def.modifiersPerLevel, rank);
  }
  for (const [uid, rank] of Object.entries(state.huntingUpgrades)) {
    const def = SHOP_UPGRADES_BY_ID[uid];
    if (def?.modifiersPerLevel && rank > 0) {
      merge(acc, def.modifiersPerLevel, rank);
    }
  }
  const slayerScrollRank = state.slayerUpgrades.slayerScroll ?? 0;
  if (slayerScrollRank > 0) {
    acc.slayerCoinsPct += slayerScrollRank * 25;
    acc.skillXpPct.slayer = (acc.skillXpPct.slayer ?? 0) + slayerScrollRank * 10;
  }
  const slDmg = state.slayerUpgrades.slayerDamage ?? 0;
  if (slDmg > 0) acc.damagePct += slDmg * 6;
  const slSpd = state.slayerUpgrades.slayerSpeed ?? 0;
  if (slSpd > 0) {
    acc.attackSpeedPct += slSpd * 5;
    acc.critChancePct += slSpd * 3;
  }
  const slDrop = state.slayerUpgrades.slayerDrop ?? 0;
  if (slDrop > 0) {
    acc.dropRatePct += slDrop * 8;
    acc.goldPct += slDrop * 10;
  }
  const slWard = state.slayerUpgrades.slayerWard ?? 0;
  if (slWard > 0) {
    acc.damageReductionPct += slWard * 3;
    acc.hazardResistPct += slWard * 12;
  }
  const slLs = state.slayerUpgrades.slayerLifesteal ?? 0;
  if (slLs > 0) {
    acc.lifestealPct += slLs * 1.5;
    acc.foodHealingPct += slLs * 8;
  }
  const slPr = state.slayerUpgrades.slayerPrayer ?? 0;
  if (slPr > 0) {
    acc.prayerCostReductionPct += slPr * 15;
    prayerBonus += slPr * 15;
  }
  const slCrit = state.slayerUpgrades.slayerCritDmg ?? 0;
  if (slCrit > 0) {
    acc.critDamagePct += slCrit * 12;
    acc.critChancePct += slCrit * 2;
  }
  const slChestLuck = state.slayerUpgrades.slayerChestLuck ?? 0;
  if (slChestLuck > 0) {
    acc.chestLuckPct += slChestLuck * 15;
    acc.doublingPct += slChestLuck * 5;
  }

  // 10b. Collection Log Milestone Permanent Buffs
  const unlockedColMilestones = getUnlockedCollectionMilestones(state);
  for (const ms of unlockedColMilestones) {
    merge(acc, ms.modifiers, 1);
  }

  // 10c. Active Equipped Hero Title Perk & Title Collection Milestones
  const activeTitle = getEquippedTitle(state);
  if (activeTitle?.modifiers) merge(acc, activeTitle.modifiers, 1);
  const unlockedTitleMilestones = getUnlockedTitleMilestones(state);
  for (const tms of unlockedTitleMilestones) {
    merge(acc, tms.modifiers, 1);
  }

  // 10d. Skill Level Milestone Badges (permanent stacking prestige perks)
  const unlockedBadges = getUnlockedBadges(state);
  for (const b of unlockedBadges) {
    if (b.modifiers) merge(acc, b.modifiers, 1);
  }

  // 11. Achievements & Claimed Challenges (O(1) lookup)
  for (const achId of state.unlockedAchievements) {
    const ach = ACHIEVEMENTS_BY_ID[achId];
    if (ach) merge(acc, ach.modifiers, 1);
  }
  if (Array.isArray(state.claimedChallenges)) {
    for (const chId of state.claimedChallenges) {
      const ch = CHALLENGES_BY_ID[chId];
      if (ch) merge(acc, ch.modifiers, 1);
    }
  }

  // 11b. Permanent Hero Race Heritage & Zone Boss Mastery
  const raceDef = state.raceId ? RACES_BY_ID[state.raceId] : null;
  if (raceDef) merge(acc, raceDef.modifiers, 1);
  if (Array.isArray(state.defeatedZoneBossIds)) {
    for (const zbId of state.defeatedZoneBossIds) {
      const zb = MONSTERS[zbId];
      if (zb?.isZoneBoss && zb.zoneMasteryMods) {
        merge(acc, zb.zoneMasteryMods, 1);
      }
    }
  }

  // 12. Rebirth Count Permanent Multipliers (compressed in v2.1.0-beta + smooth soft-caps below!)
  if (state.rebirthCount > 0) {
    acc.globalXpPct += state.rebirthCount * 18;
    acc.goldPct += state.rebirthCount * 15;
    acc.dropRatePct += state.rebirthCount * 10;
    acc.damagePct += state.rebirthCount * 4;
    acc.doublingPct += state.rebirthCount * 5;
    for (const ms of REBIRTH_MILESTONES) {
      if (state.rebirthCount >= ms.count) merge(acc, ms.modifiers, 1);
    }
  }
  for (const talent of REBIRTH_TALENTS) {
    const rank = state.rebirthTalents[talent.id] ?? 0;
    if (rank > 0) merge(acc, talent.modifiersPerRank, rank);
  }

  // 13. Rotating World Event (R4 Leyline Sovereign can pin any event with +25% bonus!)
  const { event: worldEvent } = getActiveWorldEvent(
    nowMs,
    state.worldEventSeedOffset,
    state.attunedWorldEventId,
    state.rebirthCount,
  );
  merge(acc, worldEvent.modifiers, 1);

  // Universal smooth square-root soft-caps (prevents runaway late-Rebirth inflation while every upgrade still helps!)
  const softCapXp = (rawPct: number) => {
    if (rawPct <= 150) return Math.max(0.25, 1 + rawPct / 100);
    return 2.5 + Math.sqrt((rawPct - 150) / 100) * 0.95;
  };
  const softCapGold = (rawPct: number) => {
    if (rawPct <= 100) return Math.max(0.5, 1 + rawPct / 100);
    return 2.0 + Math.sqrt((rawPct - 100) / 100) * 0.6;
  };
  const softCapDrop = (rawPct: number) => {
    if (rawPct <= 100) return Math.max(0.5, 1 + rawPct / 100);
    return 2.0 + Math.sqrt((rawPct - 100) / 100) * 0.65;
  };
  const softCapDmg = (rawPct: number) => {
    if (rawPct <= 60) return Math.max(0.5, 1 + rawPct / 100);
    return 1.6 + Math.sqrt((rawPct - 60) / 100) * 0.55;
  };

  // Sovereign Vault upgrades
  const sov = state.sovereignUpgrades ?? {};
  const sovAttune = (sov.sovAttune ?? 0) >= 1;
  const bossDrBonus = (sov.sovBossResilience ?? 0) * 2.5;
  const bossPrecisionPct = (sov.sovBossPrecision ?? 0) * 5;
  const bossCritPct = (sov.sovBossPrecision ?? 0) * 3;
  const overforgeCrystalDiscountPct = Math.min(45, (sov.sovOverforgeTome ?? 0) * 15);
  const overforgeSuccessBonusPct = (sov.sovOverforgeTome ?? 0) * 6;
  const worldTierNum = Math.max(1, Math.min(5, state.worldTier ?? 1));
  const worldTierPinnacleLuck =
    worldTierNum === 5 && state.rebirthCount >= 5 ? 1.7
    : worldTierNum === 4 && state.rebirthCount >= 3 ? 1.5
    : worldTierNum === 3 && state.rebirthCount >= 2 ? 1.32
    : worldTierNum === 2 && state.rebirthCount >= 1 ? 1.15
    : 1.0;
  const pinnacleLuckMult = worldTierPinnacleLuck * (sovAttune ? 1.35 : 1.0);

  const isTurbo = state.gameMode === 'turbo';
  const turboXpMult = isTurbo ? 2 : 1;
  const turboSpeedDiv = isTurbo ? 1.5 : 1;
  const turboLuckMult = isTurbo ? 1.5 : 1;

  const globalXpMult = Math.max(0.25, softCapXp(acc.globalXpPct) * GLOBAL_XP_PACE * turboXpMult);
  const combatXpMult = globalXpMult * (1 + Math.min(120, acc.combatXpPct) / 100);
  const goldMult = softCapGold(acc.goldPct);
  const dropRateMult = softCapDrop(acc.dropRatePct) * turboLuckMult;
  const gearAndActiveDrPct = Math.round((damageReduction + gearModDr + prayerModDr) * 10) / 10;
  const passiveDrRawPct = Math.max(0, Math.round((acc.damageReductionPct - gearModDr - prayerModDr) * 10) / 10);
  const passiveDrEffectivePct = Math.min(PASSIVE_DR_CAP_PCT, passiveDrRawPct);
  const drRawPct = Math.round((gearAndActiveDrPct + passiveDrRawPct) * 10) / 10;
  const totalDr = Math.max(0, Math.min(70, Math.round((gearAndActiveDrPct + passiveDrEffectivePct) * 10) / 10));
  const lifestealRawPct = Math.max(0, Math.round(acc.lifestealPct * 10) / 10);
  const lifestealCap = activeWeeklyTrial?.lifestealCapOverride ?? 12;
  const lifestealEffPct = Math.max(0, Math.min(lifestealCap, lifestealRawPct));
  const bossMaxHpBonusPct = state.activeCombat?.mode === 'boss' ? (sov.sovBossResilience ?? 0) * 4 : 0;
  const rawHp = 100 + (state.skills.hitpoints.level - 1) * 8 + maxHpItem + acc.maxHpFlat;
  const maxHp = Math.max(50, Math.floor(rawHp * (1 + Math.min(85 + bossMaxHpBonusPct, acc.maxHpPct + bossMaxHpBonusPct) / 100)));
  const maxPrayer = (50 + state.skills.prayer.level * 5 + prayerBonus) * 3;
  const autoEatTier = 1 + (state.qolUpgrades.qol_autoeat ?? 0);
  const autoEatThresholdPct = autoEatTier === 1 ? 0.2 : autoEatTier === 2 ? 0.3 : autoEatTier === 3 ? 0.4 : 0.5;
  const maxOfflineHours = 24 + (state.qolUpgrades.qol_offline_cap ?? 0) * 24;
  const offlineEfficiency = Math.min(MAX_OFFLINE_EFFICIENCY, BASE_OFFLINE_EFFICIENCY + (state.qolUpgrades.qol_offline_eff ?? 0) * 0.04);
  const combatSurgeGainMult =
    (1 + (state.huntingUpgrades.hunt_overdrive ?? 0) * 0.12) *
    (1 + (state.slayerUpgrades.slayerSurgeCharge ?? 0) * 0.2) *
    (activeEchoes.has('echo_chrono_surge') ? 1.35 : 1) *
    (uniqueEffects.has('chronos_haste') ? 1.15 : 1);
  const overdriveDurationMs = 14_000 + (state.slayerUpgrades.slayerOverdriveDur ?? 0) * 3_000;
  const baseSpecialCd = Math.max(
    4_000,
    12_000 -
      (state.slayerUpgrades.slayerSpecCd ?? 0) * 1_250 -
      (activeEchoes.has('echo_chrono_surge') ? 1_500 : 0) -
      (uniqueEffects.has('chronos_haste') ? 1_500 : 0),
  );
  const specialCooldownMs = activeWeeklyTrial?.specialCooldownMult
    ? Math.max(3_000, Math.round(baseSpecialCd * activeWeeklyTrial.specialCooldownMult))
    : baseSpecialCd;
  const slLure = state.slayerUpgrades.slayerVariantLure ?? 0;
  const shinyMonsterChance = Math.min(0.32, (0.05 + slLure * 0.015) * trialShinyMonsterMult);
  const shinyGearChanceMult =
    (activeEchoes.has('echo_prismatic_anvil') ? 1.25 : 1) * trialShinyGearMult;
  const salvagingLv = Math.max(1, state.skills.salvaging?.level ?? 1);
  const salvagingMasterBonusMat = salvagingLv >= 100 ? 15 : 0;
  const salvagingMasterBonusUpg = salvagingLv >= 100 ? 0.05 : 0;
  const salvageMatBonusPct =
    (activeEchoes.has('echo_prismatic_anvil') ? 20 : 0) +
    (raceDef?.salvageMatBonusPct ?? 0) +
    salvagingLv * 0.5 +
    salvagingMasterBonusMat;
  const salvageUpgradeChanceBonus =
    (activeEchoes.has('echo_prismatic_anvil') ? 0.1 : 0) +
    salvagingLv * 0.001 +
    salvagingMasterBonusUpg;
  const bossDamageMult =
    1 + (state.slayerUpgrades.slayerBossDmg ?? 0) * 0.08 + acc.bossDamagePct / 100 + (activeEchoes.has('echo_boss_breaker') ? 0.3 : 0);

  const curStyle = state.combatStyle;
  let dmgRawCur = acc.damagePct;
  if (curStyle === 'melee') dmgRawCur += acc.meleeDamagePct;
  if (curStyle === 'ranged') dmgRawCur += acc.rangedDamagePct;
  if (curStyle === 'magic') dmgRawCur += acc.magicDamagePct + Math.floor(magicDamagePct * 0.22);

  return {
    globalXpMult,
    combatXpMult,
    skillXpMult: (skillId) => Math.max(0.25, globalXpMult * (1 + (acc.skillXpPct[skillId] ?? 0) / 100)),
    intervalMult: (skillId) => {
      const pct = Math.min(
        65,
        acc.intervalReductionPct + (acc.skillIntervalReductionPct[skillId] ?? 0) + (toolSpeed[skillId] ?? 0),
      );
      const baseMult = Math.max(0.35, 1 - pct / 100);
      return (baseMult * (frenzyActive ? 0.5 : 1)) / turboSpeedDiv;
    },
    masterworkChance: (skillId) => {
      const basePct = ARTISAN_SKILL_IDS.has(skillId) ? BASE_ARTISAN_MASTERWORK_PCT : 0;
      return Math.max(
        0,
        Math.min(MASTERWORK_CAP, (basePct + acc.masterworkPct + (acc.skillMasterworkPct[skillId] ?? 0)) / 100),
      );
    },
    doublingChance: (skillId) =>
      Math.max(0, Math.min(getDoublingCapForSkill(skillId), (acc.doublingPct + (acc.skillDoublingPct[skillId] ?? 0) + (toolYield[skillId] ?? 0)) / 100)),
    goldMult,
    dropRateMult,
    petChanceMult: Math.max(0.5, (1 + acc.petChancePct / 100) * turboLuckMult),
    attackBonus,
    strengthBonus,
    defenceBonus,
    rangedAttack,
    rangedStrength,
    magicAttack,
    magicDamagePct: magicDamagePct + acc.magicDamagePct,
    damageMult: (style) => {
      let extra = acc.damagePct;
      if (style === 'melee') extra += acc.meleeDamagePct;
      if (style === 'ranged') extra += acc.rangedDamagePct;
      if (style === 'magic') extra += acc.magicDamagePct + Math.floor(magicDamagePct * 0.22);
      const rawMult = softCapDmg(extra);
      if (activeWeeklyTrial?.requiredStyle && style !== activeWeeklyTrial.requiredStyle) {
        return rawMult * 0.2;
      }
      return rawMult;
    },
    accuracyMult: Math.max(0.5, 1 + acc.accuracyPct / 100),
    evasionMult: Math.max(0.5, 1 + acc.evasionPct / 100),
    damageReduction: totalDr,
    styleDrAdjust,
    maxHp,
    maxPrayer,
    attackIntervalMs: (() => {
      const effAspdPct =
        acc.attackSpeedPct <= 80 ? acc.attackSpeedPct : 80 + Math.sqrt((acc.attackSpeedPct - 80) * 20);
      const relFloorMs = Math.max(isTurbo ? 633 : 950, Math.floor((weaponIntervalMs * 0.48) / turboSpeedDiv));
      const baseInterval = Math.floor(weaponIntervalMs / (1 + Math.max(-0.5, effAspdPct / 100)));
      return Math.max(relFloorMs, Math.floor(baseInterval / turboSpeedDiv));
    })(),
    critChance: Math.max(0.02, Math.min(0.60, 0.05 + acc.critChancePct / 100)),
    critDamageMult: 1.4 + Math.min(0.85, acc.critDamagePct / 140),
    armorPenPct: Math.min(50, acc.armorPenPct),
    lifestealPct: lifestealEffPct,
    prayerCostMult: Math.max(0.25, 1 - acc.prayerCostReductionPct / 100),
    autoEatTier,
    autoEatThresholdPct,
    foodHealingMult: Math.max(0.5, 1 + acc.foodHealingPct / 100),
    slayerCoinsMult: Math.max(0.5, 1 + acc.slayerCoinsPct / 100),
    hazardResist: Math.min(100, hazardResist + acc.hazardResistPct),
    farmYieldMult: Math.max(0.5, 1 + acc.farmYieldPct / 100),
    farmSpeedMult: Math.max(0.5, 1.25 * (1 + acc.farmSpeedPct / 100) * turboSpeedDiv),
    chestLuckPct: acc.chestLuckPct,
    thievingSuccessBonus: acc.thievingSuccessPct / 100,
    huntingTrophyMult: Math.max(0.5, 1 + acc.huntingTrophyPct / 100),
    agilityDodgeBonus: acc.agilityDodgePct / 100,
    eggHatchSpeedMult: Math.max(0.5, 1 + acc.eggHatchSpeedPct / 100),
    petBondXpMult: Math.max(0.5, 1 + acc.petBondXpPct / 100),
    beastcraftPowerMult: bcMasterActiveMult,
    frenzyDurationMs: Math.min(
      60_000,
      25_000 +
        (state.qolUpgrades.qol_frenzy_duration ?? 0) * 5_000 +
        (state.claimedQuests.includes('q_frenzy_master') ? 5_000 : 0) +
        (state.rebirthTalents.rt_frenzy ?? 0) * 2_000 +
        (state.slayerUpgrades.slayerFrenzy ?? 0) * 5_000,
    ),
    combatSurgeGainMult,
    overdriveDurationMs,
    overdrivePowerRank: slOdPow,
    specialCooldownMs,
    shinyMonsterChance,
    shinyGearChanceMult,
    salvageMatBonusPct,
    salvageUpgradeChanceBonus,
    disableCombatFood,
    disableFrenzy,
    trialEnemyHpMult,
    trialEnemyHitMult,
    trialShardBonusPct,
    activeEchoes,
    activeTrials,
    maxKillStreak,
    bossDamageMult,
    collectionMilestoneCount: unlockedColMilestones.length,
    uniqueEffects,
    activeSetBonuses,
    activeSetProcs,
    protectStyles,
    toolSpeedPct: (s) => toolSpeed[s] ?? 0,
    toolYieldPct: (s) => toolYield[s] ?? 0,
    maxOfflineHours,
    offlineEfficiency,
    maxRefinementRank,
    bountyTaskDamagePct,
    bountyTaskAccuracyPct,
    bountyTaskDropPct,
    pinnacleLuckMult,
    bossDrBonus,
    bossPrecisionPct,
    bossCritPct,
    overforgeCrystalDiscountPct,
    overforgeSuccessBonusPct,
    rawStatSummary: {
      damageRawPct: Math.round(dmgRawCur),
      damageEffectiveMult: Number(softCapDmg(dmgRawCur).toFixed(2)),
      xpRawPct: Math.round(acc.globalXpPct),
      xpEffectiveMult: Number(softCapXp(acc.globalXpPct).toFixed(2)),
      goldRawPct: Math.round(acc.goldPct),
      goldEffectiveMult: Number(goldMult.toFixed(2)),
      dropRawPct: Math.round(acc.dropRatePct),
      dropEffectiveMult: Number(dropRateMult.toFixed(2)),
      drRawPct: drRawPct,
      drEffectivePct: totalDr,
      gearAndActiveDrPct,
      passiveDrRawPct,
      passiveDrEffectivePct,
      lifestealRawPct,
      lifestealEffectivePct: lifestealEffPct,
    },
  };
}

// WeakMap cache keyed by state object reference & 15-min world-event slot for O(1) React UI reuse
const uiModCache = new WeakMap<
  GameState,
  { slot: number; offset: number; mods: ComputedModifiers }
>();

export function getCachedUiModifiers(state: GameState, nowMs = Date.now()): ComputedModifiers {
  const slot = Math.floor(nowMs / WORLD_EVENT_DURATION_MS);
  const hit = uiModCache.get(state);
  if (hit && hit.slot === slot && hit.offset === state.worldEventSeedOffset) {
    return hit.mods;
  }
  const mods = computeModifiers(state, nowMs);
  uiModCache.set(state, { slot, offset: state.worldEventSeedOffset, mods });
  return mods;
}

function emptySourceRow(source: string): StatSourceRow {
  return {
    source,
    damagePct: 0,
    damageReductionPct: 0,
    lifestealPct: 0,
    attackSpeedPct: 0,
    critChancePct: 0,
    globalXpPct: 0,
    goldPct: 0,
    dropRatePct: 0,
    doublingPct: 0,
    intervalReductionPct: 0,
  };
}

function addBundleToRow(row: StatSourceRow, b: ModifierBundle | undefined, mult = 1): void {
  if (!b) return;
  row.damagePct += (b.damagePct ?? 0) * mult;
  row.damageReductionPct += (b.damageReductionPct ?? 0) * mult;
  row.lifestealPct += (b.lifestealPct ?? 0) * mult;
  row.attackSpeedPct += (b.attackSpeedPct ?? 0) * mult;
  row.critChancePct += (b.critChancePct ?? 0) * mult;
  row.globalXpPct += (b.globalXpPct ?? 0) * mult;
  row.goldPct += (b.goldPct ?? 0) * mult;
  row.dropRatePct += (b.dropRatePct ?? 0) * mult;
  row.doublingPct += (b.doublingPct ?? 0) * mult;
  row.intervalReductionPct += (b.intervalReductionPct ?? 0) * mult;
}

export function computeStatBreakdown(state: GameState, nowMs = Date.now()): StatBreakdown {
  const eq = state.equipmentSets[state.activeEquipmentSet];
  const rEquip = emptySourceRow('Equipment & Forge');
  const rSets = emptySourceRow('Armor Set Bonuses');
  const rPets = emptySourceRow('Pets & Bond (100% / 30%)');
  const rHouses = emptySourceRow('Great Houses');
  const rRebirth = emptySourceRow('Rebirth & Talents');
  const rEchoes = emptySourceRow('Echoes & Trials');
  const rShop = emptySourceRow('Bounty / QoL / Hunting / Challenges');
  const rTemp = emptySourceRow('Blessings, Bonfire, Event & Agility');

  let weaponIntervalMs = 2500;
  const setPieceBases: Partial<Record<ArmorSetId, Set<string>>> = {};
  const rebirthRefineBonus =
    state.rebirthCount >= 20 ? 10 : state.rebirthCount >= 15 ? 7 : state.rebirthCount >= 10 ? 5 : state.rebirthCount >= 5 ? 3 : 0;

  for (const itemId of Object.values(eq)) {
    if (!itemId) continue;
    const item = ITEMS[itemId];
    if (!item) continue;
    if (item.kind === 'potion' && (state.activePotionCharges[itemId] ?? 0) <= 0) continue;
    if (item.levelReq && item.skillReq && (state.skills[item.skillReq]?.level ?? 1) < item.levelReq) continue;
    const ref = state.itemRefinement[itemId] ?? 0;
    const totalRefine = Math.min(35, ref + rebirthRefineBonus);
    if (item.setId) {
      if (!setPieceBases[item.setId]) setPieceBases[item.setId] = new Set<string>();
      setPieceBases[item.setId]!.add(getBaseItemId(itemId));
    }
    if (item.stats) {
      if (item.stats.damageReduction) rEquip.damageReductionPct += item.stats.damageReduction + totalRefine * 0.12;
      if (item.slot === 'weapon' && item.stats.attackIntervalMs) weaponIntervalMs = item.stats.attackIntervalMs;
    }
    addBundleToRow(rEquip, item.modifiers, 1);
    const maxSocketsBd = getGearSocketCount(item, ref);
    if (maxSocketsBd > 0) {
      const slotsBd = state.itemSockets?.[itemId] ?? [];
      for (let i = 0; i < maxSocketsBd; i++) {
        const jid = slotsBd[i];
        const jewel = jid ? JEWELS_BY_ID[jid] : undefined;
        if (jewel) addBundleToRow(rEquip, jewel.modifiers, 1);
      }
    }
  }

  const echoCapForBd = getUnlockedEchoSlots(state.rebirthCount);
  const hasConcordBd =
    echoCapForBd > 0 &&
    Array.isArray(state.equippedEmberEchoes) &&
    state.equippedEmberEchoes.slice(0, echoCapForBd).includes('echo_crown_of_concord');
  for (const [setId, bases] of Object.entries(setPieceBases) as Array<[ArmorSetId, Set<string>]>) {
    const def = ARMOR_SETS[setId];
    if (!def) continue;
    const count = bases.size;
    const effCount = hasConcordBd && count >= 2 ? count + 1 : count;
    if (effCount >= 2) addBundleToRow(rSets, def.twoPieceMods, 1);
    if (effCount >= 3) addBundleToRow(rSets, def.threePieceMods, 1);
    if (effCount >= 4) addBundleToRow(rSets, def.fourPieceMods, 1);
  }

  const bcLvBd = Math.max(1, state.skills.beastcraft?.level ?? 1);
  const bcMasterActiveMultBd = bcLvBd >= 100 ? 1.25 : 1.0;
  const bcMasterAuraBonusBd = bcLvBd >= 100 ? 0.15 : 0;
  const activePetSet = new Set<string>();
  if (state.activePetId) activePetSet.add(state.activePetId);
  if (state.rebirthCount >= 3 && state.secondaryPetId) activePetSet.add(state.secondaryPetId);
  const supportPetActiveBd =
    bcLvBd >= 75 && state.supportPetId && !activePetSet.has(state.supportPetId) ? state.supportPetId : null;
  let activePetCount = 0;
  let inactivePetCount = 0;
  for (const petId of state.ownedPets) {
    const pet = PETS_BY_ID[petId];
    if (!pet) continue;
    const isAwakened = Boolean(state.awakenedPets?.includes(petId));
    const bondMult = getPetBondInfo(state.petBondXp?.[petId] ?? 0).bonusMult;
    const awakenedPassiveMult = isAwakened ? 1.25 : 1.0;
    const isAct = activePetSet.has(petId);
    const isSup = petId === supportPetActiveBd;
    if (isAct || isSup) activePetCount += 1;
    else inactivePetCount += 1;
    const auraMult = isAct
      ? 1.0 * bcMasterActiveMultBd
      : isSup
        ? (isAwakened ? 0.8 : 0.7) * bcMasterActiveMultBd
        : (isAwakened ? 0.4 : 0.3) + bcMasterAuraBonusBd;
    addBundleToRow(rPets, pet.passiveModifiers, bondMult * awakenedPassiveMult * auraMult);
  }

  for (const [fid, def] of Object.entries(FACTIONS)) {
    const rep = state.factionRep[fid as keyof typeof FACTIONS] ?? 0;
    const { rank } = factionRankFromRep(rep);
    if (rank > 1) addBundleToRow(rHouses, def.rankModifiersPerLevel, rank - 1);
    for (const ms of FACTION_MILESTONES) {
      if (rank >= ms.rank) addBundleToRow(rHouses, ms.modifiers, 1);
    }
    if (state.swornFaction === fid) addBundleToRow(rHouses, def.oathModifiers, 1);
  }

  if (state.rebirthCount > 0) {
    rRebirth.globalXpPct += state.rebirthCount * 18;
    rRebirth.goldPct += state.rebirthCount * 15;
    rRebirth.dropRatePct += state.rebirthCount * 10;
    rRebirth.damagePct += state.rebirthCount * 4;
    rRebirth.doublingPct += state.rebirthCount * 5;
    for (const ms of REBIRTH_MILESTONES) {
      if (state.rebirthCount >= ms.count) addBundleToRow(rRebirth, ms.modifiers, 1);
    }
  }
  for (const talent of REBIRTH_TALENTS) {
    const rank = state.rebirthTalents[talent.id] ?? 0;
    if (rank > 0) addBundleToRow(rRebirth, talent.modifiersPerRank, rank);
  }

  let disableFrenzy = false;
  const echoCap = getUnlockedEchoSlots(state.rebirthCount);
  if (echoCap > 0 && Array.isArray(state.equippedEmberEchoes)) {
    for (const eid of state.equippedEmberEchoes.slice(0, echoCap)) {
      const def = EMBER_ECHOES_BY_ID[eid];
      if (def && state.rebirthCount >= def.rebirthReq) addBundleToRow(rEchoes, def.modifiers, 1);
    }
  }
  if (state.rebirthCount >= 1 && Array.isArray(state.activeRebirthTrials)) {
    for (const tid of state.activeRebirthTrials) {
      const def = REBIRTH_TRIALS_BY_ID[tid];
      if (!def) continue;
      if (def.disableFrenzy) disableFrenzy = true;
      addBundleToRow(rEchoes, def.modifiers, 1);
    }
  }

  for (const [uid, rank] of Object.entries(state.qolUpgrades)) {
    const def = SHOP_UPGRADES_BY_ID[uid];
    if (def?.modifiersPerLevel && rank > 0) addBundleToRow(rShop, def.modifiersPerLevel, rank);
  }
  for (const [uid, rank] of Object.entries(state.huntingUpgrades)) {
    const def = SHOP_UPGRADES_BY_ID[uid];
    if (def?.modifiersPerLevel && rank > 0) addBundleToRow(rShop, def.modifiersPerLevel, rank);
  }
  rShop.damagePct += (state.slayerUpgrades.slayerDamage ?? 0) * 6;
  rShop.attackSpeedPct += (state.slayerUpgrades.slayerSpeed ?? 0) * 5;
  rShop.critChancePct += (state.slayerUpgrades.slayerSpeed ?? 0) * 3 + (state.slayerUpgrades.slayerCritDmg ?? 0) * 2;
  rShop.dropRatePct += (state.slayerUpgrades.slayerDrop ?? 0) * 8;
  rShop.goldPct += (state.slayerUpgrades.slayerDrop ?? 0) * 10;
  rShop.damageReductionPct += (state.slayerUpgrades.slayerWard ?? 0) * 3;
  rShop.lifestealPct += (state.slayerUpgrades.slayerLifesteal ?? 0) * 1.5;
  rShop.doublingPct += (state.slayerUpgrades.slayerChestLuck ?? 0) * 5;
  for (const ms of getUnlockedCollectionMilestones(state)) addBundleToRow(rShop, ms.modifiers, 1);
  const eqTitle = getEquippedTitle(state);
  if (eqTitle?.modifiers) addBundleToRow(rShop, eqTitle.modifiers, 1);
  for (const tms of getUnlockedTitleMilestones(state)) addBundleToRow(rShop, tms.modifiers, 1);
  for (const b of getUnlockedBadges(state)) {
    if (b.modifiers) addBundleToRow(rShop, b.modifiers, 1);
  }
  for (const achId of state.unlockedAchievements) {
    const ach = ACHIEVEMENTS_BY_ID[achId];
    if (ach) addBundleToRow(rShop, ach.modifiers, 1);
  }
  for (const chId of state.claimedChallenges ?? []) {
    const ch = CHALLENGES_BY_ID[chId];
    if (ch) addBundleToRow(rShop, ch.modifiers, 1);
  }

  const frenzyActive = !disableFrenzy && state.frenzyRemainingMs > 0;
  if (frenzyActive) {
    rTemp.globalXpPct += 35;
    rTemp.doublingPct += 50;
    rTemp.damagePct += 30;
  }
  if (state.bonfireRemainingMs > 0) rTemp.globalXpPct += state.bonfireBonusPct;
  const { event: worldEvent } = getActiveWorldEvent(nowMs, state.worldEventSeedOffset, state.attunedWorldEventId, state.rebirthCount);
  addBundleToRow(rTemp, worldEvent.modifiers, 1);
  const agilLv = Math.max(0, state.skills.agility.level);
  rTemp.intervalReductionPct += agilLv * 0.15;
  rTemp.attackSpeedPct += agilLv * 0.15;
  rTemp.goldPct += agilLv * 0.25;
  if (state.prayerPoints > 0) {
    const maxPrayers = getMaxActivePrayers(state);
    for (const pid of state.activePrayers.slice(0, maxPrayers)) {
      const pr = PRAYERS_BY_ID[pid];
      if (!pr || state.skills.prayer.level < pr.levelReq) continue;
      if (pr.category === 'skilling' && !state.activeCombat) addBundleToRow(rTemp, pr.modifiers, 1);
      else if (pr.category !== 'skilling' && (state.activeCombat || !state.activeTask)) addBundleToRow(rTemp, pr.modifiers, 1);
    }
  }

  const rows = [rEquip, rSets, rPets, rHouses, rRebirth, rEchoes, rShop, rTemp];
  if (state.raceId && RACES_BY_ID[state.raceId]) {
    const rd = RACES_BY_ID[state.raceId];
    const rRace = emptySourceRow(`${rd.icon} Race: ${rd.name}`);
    addBundleToRow(rRace, rd.modifiers, 1);
    rows.splice(3, 0, rRace);
  }
  if (Array.isArray(state.defeatedZoneBossIds) && state.defeatedZoneBossIds.length > 0) {
    const rZb = emptySourceRow(`👑 Zone Boss Mastery (${state.defeatedZoneBossIds.length}/8)`);
    let hasZb = false;
    for (const zbId of state.defeatedZoneBossIds) {
      const zb = MONSTERS[zbId];
      if (zb?.isZoneBoss && zb.zoneMasteryMods) {
        addBundleToRow(rZb, zb.zoneMasteryMods, 1);
        hasZb = true;
      }
    }
    if (hasZb) rows.splice(4, 0, rZb);
  }
  if (state.activeCombat?.mode === 'dungeon' && state.activeCombat.dungeonRunBoons) {
    const rBoons = emptySourceRow('✦ Dungeon Run Boons');
    let hasAnyBoon = false;
    for (const [boonId, rawStacks] of Object.entries(state.activeCombat.dungeonRunBoons)) {
      const bDef = DUNGEON_BOONS_BY_ID[boonId];
      const stacks = Math.max(0, Math.min(bDef?.maxStacks ?? 0, Math.floor(rawStacks ?? 0)));
      if (bDef && stacks > 0) {
        addBundleToRow(rBoons, bDef.modifiers, stacks);
        hasAnyBoon = true;
      }
    }
    if (hasAnyBoon) rows.push(rBoons);
  }
  if (state.gameMode === 'turbo') {
    const rTurbo = emptySourceRow('⚡ Blaze Mode (2× XP, 1.5× Spd, +50% Luck)');
    rTurbo.globalXpPct = 100;
    rTurbo.attackSpeedPct = 50;
    rTurbo.dropRatePct = 50;
    rows.push(rTurbo);
  }
  const totals = emptySourceRow('Total Raw Stacked');
  for (const r of rows) {
    totals.damagePct += r.damagePct;
    totals.damageReductionPct += r.damageReductionPct;
    totals.lifestealPct += r.lifestealPct;
    totals.attackSpeedPct += r.attackSpeedPct;
    totals.critChancePct += r.critChancePct;
    totals.globalXpPct += r.globalXpPct;
    totals.goldPct += r.goldPct;
    totals.dropRatePct += r.dropRatePct;
    totals.doublingPct += r.doublingPct;
    totals.intervalReductionPct += r.intervalReductionPct;
  }
  const roundRow = (r: StatSourceRow) => {
    r.damagePct = Math.round(r.damagePct * 10) / 10;
    r.damageReductionPct = Math.round(r.damageReductionPct * 10) / 10;
    r.lifestealPct = Math.round(r.lifestealPct * 10) / 10;
    r.attackSpeedPct = Math.round(r.attackSpeedPct * 10) / 10;
    r.critChancePct = Math.round(r.critChancePct * 10) / 10;
    r.globalXpPct = Math.round(r.globalXpPct * 10) / 10;
    r.goldPct = Math.round(r.goldPct * 10) / 10;
    r.dropRatePct = Math.round(r.dropRatePct * 10) / 10;
    r.doublingPct = Math.round(r.doublingPct * 10) / 10;
    r.intervalReductionPct = Math.round(r.intervalReductionPct * 10) / 10;
  };
  rows.forEach(roundRow);
  roundRow(totals);

  return {
    rows,
    totals,
    activePetCount,
    inactivePetCount,
    totalOwnedPets: state.ownedPets.length,
    frenzyActive,
    weaponIntervalMs,
    relativeFloorMs: Math.max(950, Math.floor(weaponIntervalMs * 0.48)),
  };
}
