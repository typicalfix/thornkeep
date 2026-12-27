import { getUnlockedCollectionMilestones } from '../data/collectionMilestones';
import { ARMOR_SETS, ITEMS } from '../data/items';

// Global XP pace calibrated for steady early/mid progression
export const GLOBAL_XP_PACE = 0.54;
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
import { AGILITY_OBSTACLES_BY_ID, PRAYERS_BY_ID } from '../data/supportSystems';
import { SKILLS } from '../data/skills';
import type {
  ArmorSetId,
  CombatStyle,
  ComputedModifiers,
  EmberEchoId,
  GameState,
  ModifierBundle,
  RebirthTrialId,
  SkillId,
} from '../types/game';

interface Acc {
  globalXpPct: number;
  combatXpPct: number;
  skillXpPct: Partial<Record<SkillId, number>>;
  intervalReductionPct: number;
  skillIntervalReductionPct: Partial<Record<SkillId, number>>;
  preservationPct: number;
  skillPreservationPct: Partial<Record<SkillId, number>>;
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
}

function emptyAcc(): Acc {
  return {
    globalXpPct: 0,
    combatXpPct: 0,
    skillXpPct: {},
    intervalReductionPct: 0,
    skillIntervalReductionPct: {},
    preservationPct: 0,
    skillPreservationPct: {},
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
  };
}

function merge(acc: Acc, mods?: ModifierBundle, mult = 1): void {
  if (!mods || mult === 0) return;
  if (mods.globalXpPct) acc.globalXpPct += mods.globalXpPct * mult;
  if (mods.combatXpPct) acc.combatXpPct += mods.combatXpPct * mult;
  if (mods.intervalReductionPct) acc.intervalReductionPct += mods.intervalReductionPct * mult;
  if (mods.preservationPct) acc.preservationPct += mods.preservationPct * mult;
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
  if (mods.skillPreservationPct) {
    for (const [k, v] of Object.entries(mods.skillPreservationPct)) {
      if (v) acc.skillPreservationPct[k as SkillId] = (acc.skillPreservationPct[k as SkillId] ?? 0) + v * mult;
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

  // 1. Equipped items + Refinement (+0..+20 => +5% stats per refine level)
  const eq = state.equipmentSets[state.activeEquipmentSet];
  const setCounts: Partial<Record<ArmorSetId, number>> = {};
  const uniqueEffects = new Set<string>();
  let wildcardUniqueCount = 0;

  const maxRefinementRank = getMaxRefinementForRebirth(state.rebirthCount);
  let bountyTaskDamagePct = 0;
  let bountyTaskAccuracyPct = 0;
  let bountyTaskDropPct = 0;

  for (const [slot, itemId] of Object.entries(eq)) {
    if (!itemId) continue;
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

    if (item.setId) {
      setCounts[item.setId] = (setCounts[item.setId] ?? 0) + 1;
    } else if (item.uniqueDropFrom) {
      wildcardUniqueCount += 1;
    }
    if (item.uniqueEffect) {
      uniqueEffects.add(item.uniqueEffect.id);
    }

    const baseRefine = state.itemRefinement[itemId] ?? 0;
    const rebirthRefineBonus =
      slot === 'weapon' || slot === 'helm' || slot === 'body' || slot === 'legs' || slot === 'offhand'
        ? Math.min(10, state.rebirthCount * 2)
        : 0;
    const totalRefine = Math.min(35, baseRefine + rebirthRefineBonus);
    const offRefMult = 1 + totalRefine * 0.025;
    const defRefMult = 1 + totalRefine * 0.04;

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
          toolSpeed[item.stats.toolSkill] = (toolSpeed[item.stats.toolSkill] ?? 0) + (item.stats.toolSpeedPct ?? 0);
          toolYield[item.stats.toolSkill] = (toolYield[item.stats.toolSkill] ?? 0) + (item.stats.toolYieldPct ?? 0);
        }
      }
    }

    merge(acc, item.modifiers, 1);
  }

  // 2. Armor Set Bonuses (2-pc & 4-pc — Unique gear acts as a Wildcard so equipping Uniques never breaks your set bonus!)
  let bestSetId: ArmorSetId | null = null;
  let bestSetCount = 0;
  for (const [sid, cnt] of Object.entries(setCounts) as Array<[ArmorSetId, number]>) {
    if (cnt > bestSetCount) {
      bestSetCount = cnt;
      bestSetId = sid;
    }
  }
  const activeSetBonuses: ComputedModifiers['activeSetBonuses'] = [];
  for (const [setId, rawCount] of Object.entries(setCounts) as Array<[ArmorSetId, number]>) {
    const def = ARMOR_SETS[setId];
    if (!def) continue;
    const isPrimary = setId === bestSetId;
    const count = isPrimary ? Math.min(4, rawCount + wildcardUniqueCount) : rawCount;
    const wildTag = isPrimary && wildcardUniqueCount > 0 && count > rawCount ? ` (+${count - rawCount}★)` : '';
    if (count >= 2) {
      merge(acc, def.twoPieceMods, 1);
      activeSetBonuses.push({ setId, name: def.name, count, label: `2-pc${wildTag}: ${def.twoPieceLabel}` });
    }
    if (count >= 4) {
      merge(acc, def.fourPieceMods, 1);
      activeSetBonuses.push({ setId, name: def.name, count, label: `4-pc${wildTag}: ${def.fourPieceLabel}` });
    }
  }

  // Unique Effect: Gale Volley (+15% Attack Speed while above 70% HP)
  const preMaxHp = Math.max(100, Math.floor((100 + (state.skills.hitpoints.level - 1) * 10 + maxHpItem + acc.maxHpFlat) * (1 + acc.maxHpPct / 100)));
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

  // Battle Overdrive (Combat Frenzy! Firmly rebalanced in v2.1.0-beta)
  const slOdPow = state.slayerUpgrades.slayerOverdrivePow ?? 0;
  if (state.activeCombat && (state.activeCombat.combatOverdriveMs ?? 0) > 0) {
    acc.attackSpeedPct += 22 + slOdPow * 4 + (activeEchoes.has('echo_chrono_surge') ? 12 : 0);
    acc.damagePct += 18 + slOdPow * 6;
    acc.critChancePct += 10 + slOdPow * 2;
    acc.lifestealPct += 3 + slOdPow * 1;
  }

  // Golden Frenzy Surge (+100% Speed, +50% Double Loot, +35% XP, +30% DMG & 1.45× Emberforged, max 60s)
  if (!disableFrenzy && state.frenzyRemainingMs > 0) {
    acc.globalXpPct += 35;
    acc.intervalReductionPct += 50; // exact 2.0x (+100%) speed
    acc.doublingPct += 50;
    acc.damagePct += 30;
  }

  // Combat Kill Streak (+1% Gold / +0.5% Drop per kill up to 30; doubled to 60 cap with Soul Harvest Echo!)
  const hasSoulHarvest = activeEchoes.has('echo_soul_harvest');
  const maxKillStreak = hasSoulHarvest ? 60 : 30;
  if (state.killStreak > 0) {
    const capped = Math.min(maxKillStreak, state.killStreak);
    acc.goldPct += capped * (hasSoulHarvest ? 2 : 1);
    acc.dropRatePct += capped * (hasSoulHarvest ? 1 : 0.5);
  }

  // Active Shrine Blessing (Random RNG micro-buff)
  if (state.activeBlessing && state.activeBlessing.remainingMs > 0) {
    merge(acc, state.activeBlessing.modifiers, 1);
  }

  // Agility Level Passive Bonuses (scales every single level!)
  const agilLv = Math.max(0, state.skills.agility.level);
  if (agilLv > 0) {
    acc.evasionPct += agilLv * 0.25;          // up to +25% Evasion at Lv 100
    acc.intervalReductionPct += agilLv * 0.1; // up to +10% Global Action Speed
    acc.attackSpeedPct += agilLv * 0.12;      // up to +12% Combat Attack Speed
    acc.goldPct += agilLv * 0.2;              // up to +20% Gold Gain
  }

  // Shadow Trials Agility passive progression (combo & lifetime rank)
  const trialRank = Math.floor((state.agilityTrialsCompleted ?? 0) / 5);
  if (trialRank > 0) {
    acc.evasionPct += Math.min(15, trialRank * 0.5);
    acc.intervalReductionPct += Math.min(5, trialRank * 0.15);
  }
  if ((state.agilityCombo ?? 0) > 0) {
    acc.evasionPct += Math.min(10, state.agilityCombo);
  }

  // 3. Level 100 Master Perks
  if (state.skills.attack.level >= 100) acc.accuracyPct += 8;
  if (state.skills.strength.level >= 100) {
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
  if (state.skills.hunting.level >= 100) acc.petChancePct += 20;
  if (state.skills.cultivating.level >= 100) {
    acc.farmYieldPct += 25;
    acc.farmSpeedPct += 20;
  }
  if (state.skills.firemaking.level >= 100) acc.globalXpPct += 5;
  if (state.skills.smithing.level >= 100) acc.skillPreservationPct.smithing = (acc.skillPreservationPct.smithing ?? 0) + 10;
  if (state.skills.cooking.level >= 100) {
    acc.foodHealingPct += 15;
    acc.skillDoublingPct.cooking = (acc.skillDoublingPct.cooking ?? 0) + 10;
  }
  if (state.skills.fletching.level >= 100) {
    acc.skillPreservationPct.fletching = (acc.skillPreservationPct.fletching ?? 0) + 12;
    acc.rangedDamagePct += 8;
  }
  if (state.skills.crafting.level >= 100) {
    acc.skillPreservationPct.crafting = (acc.skillPreservationPct.crafting ?? 0) + 12;
    acc.dropRatePct += 5;
  }
  if (state.skills.alchemy.level >= 100) acc.skillPreservationPct.alchemy = (acc.skillPreservationPct.alchemy ?? 0) + 15;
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

  // 6. Agility Course Obstacles (O(1) lookup)
  for (const obsId of state.agilityCourse) {
    if (!obsId) continue;
    const obs = AGILITY_OBSTACLES_BY_ID[obsId];
    if (obs) merge(acc, obs.modifiers, 1);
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

  // 8. Owned Pets (scaled by Pet Bond Rank Lv 1–10: +5% power per rank above 1!)
  for (const petId of state.ownedPets) {
    const pet = PETS_BY_ID[petId];
    if (!pet) continue;
    const bondMult = getPetBondInfo(state.petBondXp?.[petId] ?? 0).bonusMult;
    merge(acc, pet.passiveModifiers, bondMult);
  }

  // 9. Active Prayers / Blessings (Combat + Skilling vows!)
  if (state.prayerPoints > 0) {
    for (const pid of state.activePrayers) {
      const pr = PRAYERS_BY_ID[pid];
      if (!pr) continue;
      if (pr.category === 'skilling') {
        if (!state.activeCombat) merge(acc, pr.modifiers, 1);
      } else {
        if (state.activeCombat || !state.activeTask) merge(acc, pr.modifiers, 1);
        if (pr.protectStyle) protectStyles.add(pr.protectStyle);
      }
    }
  }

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
    acc.prayerCostReductionPct += slPr * 10;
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
    if (rawPct <= 150) return Math.max(0.5, 1 + rawPct / 100);
    return 2.5 + Math.sqrt((rawPct - 150) / 100) * 0.9;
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

  const globalXpMult = Math.max(0.25, softCapXp(acc.globalXpPct) * GLOBAL_XP_PACE);
  const combatXpMult = globalXpMult * (1 + Math.min(120, acc.combatXpPct) / 100);
  const goldMult = softCapGold(acc.goldPct);
  const dropRateMult = softCapDrop(acc.dropRatePct);
  const drRawPct = Math.round((damageReduction + acc.damageReductionPct) * 10) / 10;
  const totalDr = Math.max(0, Math.min(70, drRawPct));
  const lifestealRawPct = Math.max(0, Math.round(acc.lifestealPct * 10) / 10);
  const lifestealEffPct = Math.max(0, Math.min(12, lifestealRawPct));
  const rawHp = 100 + (state.skills.hitpoints.level - 1) * 8 + maxHpItem + acc.maxHpFlat;
  const maxHp = Math.max(50, Math.floor(rawHp * (1 + Math.min(85, acc.maxHpPct) / 100)));
  const maxPrayer = (50 + state.skills.prayer.level * 5 + prayerBonus) * 3;
  const autoEatTier = state.qolUpgrades.qol_autoeat ?? 0;
  const autoEatThresholdPct = autoEatTier === 0 ? 0 : autoEatTier === 1 ? 0.25 : autoEatTier === 2 ? 0.35 : 0.45;
  const maxOfflineHours = 24 + (state.qolUpgrades.qol_offline_cap ?? 0) * 24;
  const combatSurgeGainMult =
    (1 + (state.huntingUpgrades.hunt_overdrive ?? 0) * 0.12) *
    (1 + (state.slayerUpgrades.slayerSurgeCharge ?? 0) * 0.2) *
    (activeEchoes.has('echo_chrono_surge') ? 1.35 : 1) *
    (uniqueEffects.has('chronos_haste') ? 1.15 : 1);
  const overdriveDurationMs = 14_000 + (state.slayerUpgrades.slayerOverdriveDur ?? 0) * 3_000;
  const specialCooldownMs = Math.max(
    4_000,
    12_000 -
      (state.slayerUpgrades.slayerSpecCd ?? 0) * 1_250 -
      (activeEchoes.has('echo_chrono_surge') ? 1_500 : 0) -
      (uniqueEffects.has('chronos_haste') ? 1_500 : 0),
  );
  const slLure = state.slayerUpgrades.slayerVariantLure ?? 0;
  const shinyMonsterChance = Math.min(0.32, (0.05 + slLure * 0.015) * trialShinyMonsterMult);
  const shinyGearChanceMult =
    (activeEchoes.has('echo_prismatic_anvil') ? 1.25 : 1) * trialShinyGearMult;
  const salvageMatBonusPct = activeEchoes.has('echo_prismatic_anvil') ? 20 : 0;
  const salvageUpgradeChanceBonus = activeEchoes.has('echo_prismatic_anvil') ? 0.1 : 0;
  const bossDamageMult =
    1 + (state.slayerUpgrades.slayerBossDmg ?? 0) * 0.08 + acc.bossDamagePct / 100 + (activeEchoes.has('echo_boss_breaker') ? 0.3 : 0);

  const curStyle = state.combatStyle;
  let dmgRawCur = acc.damagePct;
  if (curStyle === 'melee') dmgRawCur += acc.meleeDamagePct;
  if (curStyle === 'ranged') dmgRawCur += acc.rangedDamagePct;
  if (curStyle === 'magic') dmgRawCur += acc.magicDamagePct + magicDamagePct;

  return {
    globalXpMult,
    combatXpMult,
    skillXpMult: (skillId) => Math.max(0.25, globalXpMult * (1 + (acc.skillXpPct[skillId] ?? 0) / 100)),
    intervalMult: (skillId) => {
      const pct = Math.min(
        70,
        acc.intervalReductionPct + (acc.skillIntervalReductionPct[skillId] ?? 0) + (toolSpeed[skillId] ?? 0),
      );
      return Math.max(0.3, 1 - pct / 100);
    },
    preservationChance: (skillId) =>
      Math.max(0, Math.min(0.8, (acc.preservationPct + (acc.skillPreservationPct[skillId] ?? 0)) / 100)),
    doublingChance: (skillId) =>
      Math.max(0, Math.min(1.0, (acc.doublingPct + (acc.skillDoublingPct[skillId] ?? 0) + (toolYield[skillId] ?? 0)) / 100)),
    goldMult,
    dropRateMult,
    petChanceMult: Math.max(0.5, 1 + acc.petChancePct / 100),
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
      if (style === 'magic') extra += acc.magicDamagePct + magicDamagePct;
      return softCapDmg(extra);
    },
    accuracyMult: Math.max(0.5, 1 + acc.accuracyPct / 100),
    evasionMult: Math.max(0.5, 1 + acc.evasionPct / 100),
    damageReduction: totalDr,
    maxHp,
    maxPrayer,
    attackIntervalMs: Math.max(1100, Math.floor(weaponIntervalMs / (1 + Math.max(-0.5, acc.attackSpeedPct / 100)))),
    critChance: Math.max(0.02, Math.min(0.75, 0.05 + acc.critChancePct / 100)),
    critDamageMult: 1.4 + Math.min(0.85, acc.critDamagePct / 140),
    lifestealPct: lifestealEffPct,
    prayerCostMult: Math.max(0.25, 1 - acc.prayerCostReductionPct / 100),
    autoEatTier,
    autoEatThresholdPct,
    foodHealingMult: Math.max(0.5, 1 + acc.foodHealingPct / 100),
    slayerCoinsMult: Math.max(0.5, 1 + acc.slayerCoinsPct / 100),
    hazardResist: Math.min(100, hazardResist + acc.hazardResistPct),
    farmYieldMult: Math.max(0.5, 1 + acc.farmYieldPct / 100),
    farmSpeedMult: Math.max(0.5, 1.25 * (1 + acc.farmSpeedPct / 100)),
    chestLuckPct: acc.chestLuckPct,
    thievingSuccessBonus: acc.thievingSuccessPct / 100,
    huntingTrophyMult: Math.max(0.5, 1 + acc.huntingTrophyPct / 100),
    agilityDodgeBonus: acc.agilityDodgePct / 100,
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
    protectStyles,
    toolSpeedPct: (s) => toolSpeed[s] ?? 0,
    toolYieldPct: (s) => toolYield[s] ?? 0,
    maxOfflineHours,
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
