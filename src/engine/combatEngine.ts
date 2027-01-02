import {
  AMBUSH_COOLDOWN_MS,
  AMBUSH_PROC_CHANCE,
  AMBUSH_RIVAL_FLEE_MS,
  AMBUSH_SMUGGLER_FLEE_MS,
  buildAmbushMonster,
  getAmbushChestIdForLevel,
  getAmbushMapIdForLevel,
  rollAmbushOffer,
} from '../data/ambushEvents';
import { getTreasureMapIdForLevel, recordTreasureClueProgress } from '../data/treasureMaps';
import { recordWorldEventChallengeProgress } from '../data/worldEventChallenges';
import { JEWELS_BY_ID } from '../data/socketJewels';
import {
  buildWeeklyTrialEnemy,
  WEEKLY_TRIAL_REWARDS,
  WEEKLY_TRIALS_BY_ID,
} from '../data/weeklyTrials';
import {
  buildScaledDungeonEnemy,
  COMBAT_ZONES,
  DUNGEONS_BY_ID,
  getWorldTierDef,
  MONSTERS,
  WORLD_BOSSES_BY_ID,
} from '../data/combat';
import {
  BOSS_RUSH_MILESTONES,
  BOSS_RUSH_TIERS,
  ELITE_AFFIXES_BY_ID,
  ELITE_BASE_SPAWN_CHANCE,
  getEliteBountyMarks,
  hasStylePerk,
  rollEliteAffixes,
} from '../data/endgameSystems';
import { BOSS_TROPHY_BY_BOSS_ID } from '../data/bossCosmetics';
import {
  applyDungeonBoonSelection,
  DUNGEON_BOON_COUNTDOWN_MS,
  pickPreferredBoonFromOffer,
  rollDungeonBoonOffer,
} from '../data/dungeonBoons';
import { recordTavernProgress } from '../data/tavernSystems';
import { getUnlockedCollectionMilestones } from '../data/collectionMilestones';
import { getEquipmentStyleTag, isPinnacleItemId, ITEMS } from '../data/items';
import { getMonsterLuckyTriggerChance, rollLuckyDropTable } from '../data/luckyDropTable';
import { getBestiaryBonuses, getCompanionSkillPower, getDungeonFloorAffix, getPetBondInfo } from '../data/progressionSystems';
import { grantSwornFactionRep, PETS_BY_ID } from '../data/realmSystems';
import { getBossContractSealRange, getBountyStreakBonusPct, getMaxActivePrayers, PRAYERS_BY_ID, SLAYER_TIERS } from '../data/supportSystems';
import type {
  CombatStyle,
  CombatXpSkill,
  CombatXpTargets,
  ComputedModifiers,
  EquipmentLoadout,
  EquipmentSetIndex,
  GameState,
  ItemDef,
  LootRouteCategory,
  MeleeStance,
  MonsterDef,
  MonsterVariant,
  SlayerTierDef,
} from '../types/game';
import {
  DIRECT_GOLD_DROP_MULT,
  EMBERFORGED_BASE_BOSS,
  EMBERFORGED_BASE_MONSTER,
  getEffectiveChestDropChance,
  getUniqueDropCap,
} from './modifiers';
import {
  addItemOrAutoOpenChest,
  addItemToBank,
  addSkillXp,
  autoEquipMatchingPet,
  checkCollectionMilestoneUnlock,
  consumeEquippedPotionCharge,
  eatFood,
  getOwnedQty,
  grantPetBondXp,
  recordRareHighlight,
  rollMysteryEggDrop,
  rollPetDrop,
  rollShinyItemId,
  tryAutoEat,
  type TickEvents,
} from './skillEngine';

export { eatFood } from './skillEngine';

export const COMBAT_XP_OPTIONS_BY_STYLE: Record<CombatStyle, readonly CombatXpSkill[]> = {
  melee: ['attack', 'defence'],
  ranged: ['ranged', 'defence'],
  magic: ['magic', 'defence'],
};

export function createDefaultCombatXpTargets(): CombatXpTargets {
  return {
    melee: ['attack'],
    ranged: ['ranged'],
    magic: ['magic'],
  };
}

export function sanitizeCombatXpTargets(
  raw?: Partial<CombatXpTargets> | null,
  legacyMeleeStance?: MeleeStance | string,
): CombatXpTargets {
  const validMelee: MeleeStance[] = ['attack', 'defence'];
  const mapLegacyMelee = (v: unknown): MeleeStance | null =>
    v === 'strength' || v === 'attack' ? 'attack' : v === 'defence' ? 'defence' : null;
  const fallbackMelee: MeleeStance = mapLegacyMelee(legacyMeleeStance) ?? 'attack';

  const mappedRawMelee = Array.isArray(raw?.melee)
    ? (raw.melee as unknown[]).map(mapLegacyMelee).filter((s): s is MeleeStance => s !== null)
    : [];
  const meleeFiltered = validMelee.filter((s) => mappedRawMelee.includes(s));
  const rangedFiltered = Array.isArray(raw?.ranged)
    ? (['ranged', 'defence'] as Array<'ranged' | 'defence'>).filter((s) => raw.ranged!.includes(s))
    : [];
  const magicFiltered = Array.isArray(raw?.magic)
    ? (['magic', 'defence'] as Array<'magic' | 'defence'>).filter((s) => raw.magic!.includes(s))
    : [];

  return {
    melee: meleeFiltered.length > 0 ? meleeFiltered : [fallbackMelee],
    ranged: rangedFiltered.length > 0 ? rangedFiltered : ['ranged'],
    magic: magicFiltered.length > 0 ? magicFiltered : ['magic'],
  };
}

export function getActiveCombatXpSkills(
  state: GameState,
  style: CombatStyle = state.combatStyle,
): CombatXpSkill[] {
  const allowed = COMBAT_XP_OPTIONS_BY_STYLE[style];
  const rawList = state.combatXpTargets?.[style];
  if (Array.isArray(rawList) && rawList.length > 0) {
    const filtered = allowed.filter((s) => (rawList as CombatXpSkill[]).includes(s));
    if (filtered.length > 0) return filtered;
  }
  if (style === 'melee') {
    const ms = state.meleeStance;
    return [ms === 'defence' ? 'defence' : 'attack'];
  }
  return [style];
}

export function getDefenceXpSplitPct(
  state: Pick<GameState, 'combatDefenceSplitByStyle'>,
  style: CombatStyle,
): 25 | 50 {
  return state.combatDefenceSplitByStyle?.[style] === 50 ? 50 : 25;
}

export function getCombatXpSharePct(
  activeXpSkills: readonly CombatXpSkill[],
  sid: CombatXpSkill,
  defenceSplitPct: 25 | 50 = 25,
): number {
  if (!activeXpSkills.includes(sid)) return 0;
  if (activeXpSkills.length === 1) return 100;
  if (activeXpSkills.includes('defence')) {
    return sid === 'defence' ? defenceSplitPct : 100 - defenceSplitPct;
  }
  return Math.round(100 / activeXpSkills.length);
}

export function grantCombatStyleXp(
  state: GameState,
  style: CombatStyle,
  totalMainXp: number,
  ev?: TickEvents,
): number {
  if (totalMainXp <= 0) return 0;
  const targets = getActiveCombatXpSkills(state, style);
  const n = targets.length;
  if (n === 1) {
    addSkillXp(state, targets[0], totalMainXp, ev);
    return totalMainXp;
  }
  if (n === 2 && targets.includes('defence')) {
    const offenseSkill = targets.find((s) => s !== 'defence')!;
    const defPct = getDefenceXpSplitPct(state, style);
    let defShare: number;
    if (defPct === 50) {
      const hitPhase = (state.activeCombat?.lastHitSeq ?? 0) % 2;
      defShare = Math.floor(totalMainXp / 2) + (totalMainXp % 2 === 1 && hitPhase === 1 ? 1 : 0);
    } else {
      const rem = totalMainXp % 4;
      const hitPhase = (state.activeCombat?.lastHitSeq ?? 0) % 4;
      defShare = Math.floor(totalMainXp / 4) + (rem > 0 && hitPhase < rem ? 1 : 0);
    }
    const offShare = totalMainXp - defShare;
    if (offShare > 0) addSkillXp(state, offenseSkill, offShare, ev);
    if (defShare > 0) addSkillXp(state, 'defence', defShare, ev);
    return totalMainXp;
  }
  const base = Math.floor(totalMainXp / n);
  const rem = totalMainXp % n;
  const offset = n > 1 ? ((state.activeCombat?.lastHitSeq ?? 0) % n) : 0;
  for (let i = 0; i < n; i++) {
    const sid = targets[(i + offset) % n];
    const share = base + (i < rem ? 1 : 0);
    if (share > 0) addSkillXp(state, sid, share, ev);
  }
  return totalMainXp;
}

export const COMBAT_STYLE_LABEL: Record<CombatStyle, string> = {
  melee: 'Melee',
  ranged: 'Archery',
  magic: 'Sorcery',
};

export function formatCombatStyleLabel(style: CombatStyle): string {
  return COMBAT_STYLE_LABEL[style];
}

export const EQUIPMENT_SET_META: Array<{
  idx: EquipmentSetIndex;
  label: string;
  shortLabel: string;
  fixedStyle: CombatStyle | null;
  isSkillingSet?: boolean;
  color: string;
}> = [
  { idx: 0, label: 'Melee', shortLabel: 'Melee', fixedStyle: 'melee', color: '#f0746a' },
  { idx: 1, label: 'Archery', shortLabel: 'Archery', fixedStyle: 'ranged', color: '#58d68d' },
  { idx: 2, label: 'Sorcery', shortLabel: 'Sorcery', fixedStyle: 'magic', color: '#a882ff' },
  { idx: 3, label: 'Skilling', shortLabel: 'Skilling', fixedStyle: null, isSkillingSet: true, color: '#5ce09d' },
];

export function hasAutoSwitchLoadout(state: GameState): boolean {
  return (state.slayerUpgrades.autoSwitchLoadout ?? 0) >= 1 || (state.qolUpgrades.qol_auto_switch_loadout ?? 0) >= 1;
}

export function getRebirth0EnemyHpMult(
  monster: Pick<MonsterDef, 'isBoss' | 'isZoneBoss'>,
  rebirthCount?: number,
): number {
  if ((rebirthCount ?? 0) >= 1) return 1;
  // World Bosses (isBoss && !isZoneBoss): -15% HP at R0; Regular monsters, Zone Bosses, and Dungeons: -25% HP at R0
  return monster.isBoss && !monster.isZoneBoss ? 0.85 : 0.75;
}

export function getEffectiveMonsterMaxHp(
  monster: Pick<MonsterDef, 'maxHp' | 'isBoss' | 'isZoneBoss'>,
  state: Pick<GameState, 'rebirthCount'>,
): number {
  return Math.max(1, Math.round(monster.maxHp * getRebirth0EnemyHpMult(monster, state.rebirthCount)));
}

export function isItemStyleMatchForSet(item: ItemDef | null | undefined, setIdx: EquipmentSetIndex): boolean {
  if (!item || !item.slot) return false;
  if (item.isLuckyRelic) return true; // Lucky-Exclusive Relics work in all 4 sets!
  // Set #4 (Skilling) accepts skilling outfits, tools, potions, capes, and utility accessories
  if (setIdx === 3) {
    if (item.isSkillingGear || item.kind === 'tool' || item.kind === 'potion' || item.kind === 'cape') return true;
    if ((item.kind === 'accessory' || item.slot === 'ring' || item.slot === 'amulet') && !item.stats?.combatStyle) {
      return true;
    }
    return false;
  }
  const fixed = EQUIPMENT_SET_META[setIdx]?.fixedStyle ?? null;
  if (!fixed) return false;
  if (item.isSkillingGear) return false; // Keep skilling outfits strictly inside Set #4 (Skilling)
  if (item.kind === 'tool' || item.kind === 'potion') return true;
  const tag = getEquipmentStyleTag(item);
  if (!tag || tag === 'hybrid') return true;
  return tag === fixed;
}

export function isItemAllowedInSet(item: ItemDef | null | undefined, setIdx: EquipmentSetIndex): boolean {
  if (!item || !item.slot) return false;
  if (item.isLuckyRelic) return true; // Lucky-Exclusive Relics work in all 4 sets!
  // Set #4 (Skilling) keeps strict skilling/utility rules
  if (setIdx === 3) {
    return isItemStyleMatchForSet(item, 3);
  }
  // Combat Sets #1–#3 allow ANY non-skilling combat item (off-style armor still incurs style penalties)
  if (item.isSkillingGear) return false;
  return true;
}

export function getLoadoutCombatStyle(loadout: EquipmentLoadout, setIdx?: EquipmentSetIndex): CombatStyle {
  if (loadout.weapon) {
    const w = ITEMS[loadout.weapon];
    if (w?.stats?.combatStyle) return w.stats.combatStyle;
  }
  if (setIdx !== undefined) {
    const fixed = EQUIPMENT_SET_META[setIdx]?.fixedStyle;
    if (fixed) return fixed;
  }
  const counts: Record<CombatStyle, number> = { melee: 0, ranged: 0, magic: 0 };
  for (const slot of ['body', 'helm', 'legs', 'offhand'] as const) {
    const id = loadout[slot];
    if (!id) continue;
    const tag = getEquipmentStyleTag(ITEMS[id]);
    if (tag === 'melee' || tag === 'ranged' || tag === 'magic') counts[tag] += 1;
  }
  if (counts.ranged > counts.melee && counts.ranged >= counts.magic) return 'ranged';
  if (counts.magic > counts.melee && counts.magic > counts.ranged) return 'magic';
  return 'melee';
}

export function getCounterStyle(enemyStyle: CombatStyle): CombatStyle {
  if (enemyStyle === 'melee') return 'magic';
  if (enemyStyle === 'ranged') return 'melee';
  return 'ranged';
}

const BOUNTY_HELM_PRIORITY = [
  'eternal_bounty_helm_imbued',
  'shiny_bounty_helm_imbued',
  'bounty_helm_imbued',
  'eternal_bounty_helm',
  'shiny_bounty_helm',
  'bounty_helm',
] as const;

export function isBountyHelmId(itemId: string | null | undefined): boolean {
  if (!itemId) return false;
  return (
    itemId === 'bounty_helm' ||
    itemId === 'bounty_helm_imbued' ||
    itemId.endsWith('_bounty_helm') ||
    itemId.endsWith('_bounty_helm_imbued')
  );
}

export function findBestOwnedBountyHelm(state: GameState): string | null {
  const curHelm = state.equipmentSets[state.activeEquipmentSet]?.helm;
  for (const id of BOUNTY_HELM_PRIORITY) {
    if (!ITEMS[id]) continue;
    if (getOwnedQty(state, id) > 0 || curHelm === id) return id;
  }
  return null;
}

export function syncBountyHelmForCombat(
  state: GameState,
  targetMonsterId: string | null,
  ev?: TickEvents,
): boolean {
  const restoreSetHelm = (setIdx: 0 | 1 | 2): boolean => {
    const savedMap = state.bountyHelmSavedBySet;
    if (!savedMap || savedMap[setIdx] === undefined) return false;
    const saved = savedMap[setIdx];
    delete savedMap[setIdx];
    if (isBountyHelmId(state.equipmentSets[setIdx]?.helm)) {
      state.equipmentSets[setIdx].helm = saved && getOwnedQty(state, saved) > 0 ? saved : null;
      return true;
    }
    return false;
  };
  const restoreAllSaved = (): boolean => {
    let changed = false;
    for (const s of [0, 1, 2] as const) {
      if (restoreSetHelm(s)) changed = true;
    }
    return changed;
  };

  if (state.settings.autoEquipExcludedSlots?.includes('helm')) {
    return restoreAllSaved();
  }
  if (state.autoEquipBountyHelmEnabled === false) {
    return restoreAllSaved();
  }
  const isActiveBountyTarget = Boolean(
    targetMonsterId && state.slayerTask && state.slayerTask.monsterId === targetMonsterId,
  );
  if (!isActiveBountyTarget) {
    return restoreAllSaved();
  }
  const bestHelm = findBestOwnedBountyHelm(state);
  if (!bestHelm) {
    return restoreAllSaved();
  }

  const curIdx = state.activeEquipmentSet;
  let restoredOther = false;
  for (const s of [0, 1, 2] as const) {
    if (s !== curIdx && restoreSetHelm(s)) restoredOther = true;
  }
  // Never modify Set #4 (Skilling)
  if (curIdx !== 0 && curIdx !== 1 && curIdx !== 2) {
    return restoredOther;
  }
  const eq = state.equipmentSets[curIdx];
  if (eq.helm === bestHelm) return restoredOther;

  if (!state.bountyHelmSavedBySet) state.bountyHelmSavedBySet = {};
  if (state.bountyHelmSavedBySet[curIdx] === undefined && !isBountyHelmId(eq.helm)) {
    state.bountyHelmSavedBySet[curIdx] = eq.helm ?? null;
  }
  eq.helm = bestHelm;
  ev?.logEntries.push({
    category: 'combat',
    title: `Auto-Equipped ${ITEMS[bestHelm]?.name ?? bestHelm}`,
    body: 'Active Bounty Contract target engaged.',
    tone: 'info',
    spriteKey: 'skill_slayer',
  });
  return true;
}

export function autoSwitchEquipmentSetForEnemy(
  state: GameState,
  enemyStyle: CombatStyle,
  ev?: TickEvents,
): boolean {
  const curIdx = state.activeEquipmentSet;
  const desired = getCounterStyle(enemyStyle);
  const styleToSet: Record<CombatStyle, EquipmentSetIndex> = { melee: 0, ranged: 1, magic: 2 };
  const targetIdx = styleToSet[desired];
  const unlockedCount = Math.min(3, 1 + (state.qolUpgrades.qol_equip_sets ?? 0));
  if (!hasAutoSwitchLoadout(state) || state.autoSwitchLoadoutEnabled === false) {
    // If entering combat while wearing Set #4 (Skilling), safely fall back to Set #1 (Melee)
    if (curIdx === 3) {
      state.activeEquipmentSet = 0;
      state.combatStyle = getLoadoutCombatStyle(state.equipmentSets[0], 0);
      return true;
    }
    state.combatStyle = getLoadoutCombatStyle(state.equipmentSets[curIdx], curIdx);
    return false;
  }
  if (targetIdx === curIdx) {
    state.combatStyle = desired;
    return false;
  }
  if (targetIdx < unlockedCount) {
    state.activeEquipmentSet = targetIdx;
    state.combatStyle = desired;
    const petName = autoEquipMatchingPet(state, { combatStyle: desired });
    ev?.logEntries.push({
      category: 'combat',
      title: `Auto-Switched to Set #${targetIdx + 1} (${formatCombatStyleLabel(desired).toUpperCase()})`,
      body: `Countering ${formatCombatStyleLabel(enemyStyle).toUpperCase()} foe weakness${petName ? ` · Pet: ${petName}` : ''}`,
      tone: 'info',
      spriteKey: 'skill_slayer',
    });
    return true;
  }
  // If desired combat set isn't unlocked yet and currently on Skilling Set #4, swap to Set #1 (Melee)
  if (curIdx === 3) {
    state.activeEquipmentSet = 0;
    state.combatStyle = getLoadoutCombatStyle(state.equipmentSets[0], 0);
    return true;
  }
  state.combatStyle = getLoadoutCombatStyle(state.equipmentSets[curIdx], curIdx);
  return false;
}

export function rollMonsterVariant(
  mods: ComputedModifiers,
  rng: () => number,
  isBoss = false,
): MonsterVariant {
  const mult = isBoss ? 0.5 : 1;
  return rng() < mods.shinyMonsterChance * mult ? 'shiny' : 'normal';
}

export function getMonsterVariantStats(variant?: MonsterVariant): {
  label: string;
  hpMult: number;
  hitMult: number;
  goldMult: number;
  xpMult: number;
  dropMult: number;
  shinyGearMult: number;
  extraRolls: number;
} {
  if (variant === 'shiny') {
    return {
      label: '✦ Emberborn',
      hpMult: 1.38,
      hitMult: 1.2,
      goldMult: 3.0,
      xpMult: 2.25,
      dropMult: 2.5,
      shinyGearMult: 3.0,
      extraRolls: 2,
    };
  }
  return {
    label: '',
    hpMult: 1,
    hitMult: 1,
    goldMult: 1,
    xpMult: 1,
    dropMult: 1,
    shinyGearMult: 1,
    extraRolls: 0,
  };
}

// Combat Triangle:
// Melee beats Ranged, Ranged beats Magic, Magic beats Melee
export function getCombatTriangle(playerStyle: CombatStyle, enemyStyle: CombatStyle): {
  label: 'Advantage' | 'Neutral' | 'Disadvantage';
  accuracyMult: number;
  damageMult: number;
  drDelta: number;
} {
  if (playerStyle === enemyStyle) {
    return { label: 'Neutral', accuracyMult: 1, damageMult: 1, drDelta: 0 };
  }
  const win =
    (playerStyle === 'melee' && enemyStyle === 'ranged') ||
    (playerStyle === 'ranged' && enemyStyle === 'magic') ||
    (playerStyle === 'magic' && enemyStyle === 'melee');
  if (win) {
    return { label: 'Advantage', accuracyMult: 1.25, damageMult: 1.35, drDelta: 12 };
  }
  return { label: 'Disadvantage', accuracyMult: 0.75, damageMult: 0.75, drDelta: -12 };
}

export function resolveBossRushMonster(id: string): { monster: MonsterDef; worldBossId?: string } | null {
  const wb = WORLD_BOSSES_BY_ID[id];
  if (wb) {
    const mon = MONSTERS[wb.monsterId];
    return mon ? { monster: mon, worldBossId: wb.id } : null;
  }
  const zm = MONSTERS[id];
  return zm ? { monster: zm, worldBossId: undefined } : null;
}

export function getActiveMonsterDef(state: GameState): MonsterDef | null {
  const c = state.activeCombat;
  if (!c) return null;
  if (c.mode === 'ambush') {
    return buildAmbushMonster(
      c.ambushKind ?? 'cinder_smuggler',
      c.ambushLevel ?? Math.max(5, state.metaCombatLevel || 10),
      c.zoneId ?? c.ambushReturnZoneId ?? 'zone_woods',
    );
  }
  if (c.mode === 'boss_rush' && c.bossRushTier) {
    const tierDef = BOSS_RUSH_TIERS[c.bossRushTier];
    const bid = tierDef?.bossIds[c.bossRushIndex ?? 0];
    return bid ? resolveBossRushMonster(bid)?.monster ?? null : null;
  }
  if (c.mode === 'weekly_trial' && c.weeklyTrialId) {
    const wtDef = WEEKLY_TRIALS_BY_ID[c.weeklyTrialId];
    return wtDef ? buildWeeklyTrialEnemy(wtDef, c.weeklyTrialWave ?? 0) : null;
  }
  if (c.mode === 'dungeon' && c.dungeonId && c.dungeonFloor) {
    const dg = DUNGEONS_BY_ID[c.dungeonId];
    return dg ? buildScaledDungeonEnemy(dg, c.dungeonFloor) : null;
  }
  return MONSTERS[c.monsterId] ?? null;
}

export function computePlayerMaxHit(state: GameState, mods: ComputedModifiers): number {
  const style = state.combatStyle;
  let base = 10;
  if (style === 'melee') {
    base = 11 + state.skills.attack.level * 0.9 + mods.strengthBonus * 0.34;
  } else if (style === 'ranged') {
    base = 10 + state.skills.ranged.level * 0.8 + mods.rangedStrength * 0.295;
  } else {
    base = 9 + state.skills.magic.level * 0.7 + mods.magicAttack * 0.225;
  }
  return Math.max(5, Math.floor(base * mods.damageMult(style)));
}

export function computePlayerAccuracy(state: GameState, mods: ComputedModifiers): number {
  const style = state.combatStyle;
  let raw = 20;
  if (style === 'melee') raw = 30 + state.skills.attack.level * 3.15 + mods.attackBonus * 2.05;
  else if (style === 'ranged') raw = 24 + state.skills.ranged.level * 2.5 + mods.rangedAttack * 1.35;
  else raw = 24 + state.skills.magic.level * 2.5 + mods.magicAttack * 1.35;
  return Math.max(10, Math.floor(raw * mods.accuracyMult));
}

export function computePlayerEvasion(state: GameState, mods: ComputedModifiers): number {
  return Math.max(10, Math.floor((20 + state.skills.defence.level * 2.3 + mods.defenceBonus * 1.15) * mods.evasionMult));
}

export function calculateHitChance(attackerAcc: number, defenderEva: number): number {
  if (attackerAcc <= 0) return 0.1;
  const ratio = attackerAcc / (attackerAcc + Math.max(1, defenderEva) * 0.85);
  return Math.max(0.18, Math.min(0.96, ratio));
}

export interface CombatSafetyReport {
  enemyMaxHitAfterDr: number;
  normalMaxHitAfterDr: number;
  autoEatThresholdHp: number;
  healPerFood: number;
  autoEatSafeCeilingHp: number;
  safetyReason: string;
  hasFood: boolean;
  status: 'SAFE' | 'RISKY' | 'LETHAL';
  effectiveDrPct: number;
  triangleLabel: 'Advantage' | 'Neutral' | 'Disadvantage';
  hazardDamage: number;
  enemyDps: number;
  lifestealHps: number;
  netDrainHps: number;
  foodPerMin: number;
  playerDps: number;
  estKillTimeSec: number;
  enemyHitChancePct: number;
  enemyCritChancePct: number;
  enemyCritMult: number;
  playerHitChancePct: number;
}

export function calculateCombatSafety(state: GameState, enemy: MonsterDef, mods: ComputedModifiers): CombatSafetyReport {
  const tri = getCombatTriangle(state.combatStyle, enemy.style);
  const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
  const bossDrBonus = enemy.isBoss ? (mods.bossDrBonus ?? 0) + (mods.uniqueEffects.has('molten_aegis') ? 4 : 0) : 0;
  const bossBreakerDr = enemy.isBoss && mods.activeEchoes?.has('echo_boss_breaker') ? 10 : 0;
  const bossDrCap = enemy.isBoss ? Math.min(74, 70 + bossDrBonus) : 70;
  const armorStyleDr = mods.styleDrAdjust?.[enemy.style] ?? 0;
  const effectiveDr = Math.max(-15, Math.min(bossDrCap, mods.damageReduction + tri.drDelta + armorStyleDr + bossBreakerDr + bossDrBonus));
  const enrageMult = enemy.isBoss ? enemy.phaseTwoEnrageMult ?? 1.25 : 1;
  const specMult = enemy.special ? enemy.special.damageMultiplier : 1;
  const specBypass = enemy.special?.bypassDrPct ?? 0;

  const isActiveEnemy = state.activeCombat?.monsterId === enemy.id;
  const variantHit = isActiveEnemy
    ? getMonsterVariantStats(state.activeCombat!.enemyVariant).hitMult
    : 1;
  const awkHit = state.activeCombat?.mode === 'boss' && isActiveEnemy && (state.awakenedBossCharges ?? 0) > 0 ? 1.2 : 1;
  const activeAffixHit =
    state.activeCombat?.mode === 'dungeon' && isActiveEnemy
      ? getDungeonFloorAffix(state.activeCombat.dungeonId, state.activeCombat.dungeonFloor)
      : null;
  const enemyCritChance = enemy.critChance ?? 0.05;
  const enemyCritMult = enemy.critMult ?? 1.55;
  const worstHitMult = Math.max(specMult, enemyCritMult);
  const baseHitMult =
    enrageMult *
    variantHit *
    (mods.trialEnemyHitMult ?? 1) *
    wt.enemyHitMult *
    awkHit *
    (activeAffixHit?.enemyHitMult ?? 1);

  let rawMax = Math.floor(enemy.maxHit * baseHitMult * worstHitMult);
  let normalRawMax = Math.floor(enemy.maxHit * baseHitMult);
  if (mods.protectStyles.has(enemy.style)) {
    rawMax = Math.floor(rawMax * 0.55);
    normalRawMax = Math.floor(normalRawMax * 0.55);
  }
  const isLiveElite = Boolean(state.activeCombat?.isEliteWanted && state.activeCombat.monsterId === enemy.id);
  const eliteVoltaicMult = isLiveElite && state.activeCombat?.eliteAffixes?.includes('voltaic') ? 1.25 : 1;
  const eliteHastedMult = isLiveElite && state.activeCombat?.eliteAffixes?.includes('hasted') ? 0.75 : 1;
  const eliteHpMult = isLiveElite ? 1.85 : 1;
  const awkHpMult = state.activeCombat?.mode === 'boss' && (state.awakenedBossCharges ?? 0) > 0 ? 1.5 : 1;

  const drAfterBypass = Math.max(-15, effectiveDr - specBypass);
  const afterDr = Math.max(1, Math.floor(rawMax * eliteVoltaicMult * (1 - drAfterBypass / 100)));
  const normalAfterDr = Math.max(1, Math.floor(normalRawMax * (1 - effectiveDr / 100)));

  let hazardDamage = 0;
  if (enemy.hazardDamagePct) {
    const unresisted = Math.max(0, 1 - mods.hazardResist / 100);
    hazardDamage = Math.floor(mods.maxHp * (enemy.hazardDamagePct / 100) * unresisted);
  }

  const totalWorstHit = afterDr + hazardDamage;
  const normalMaxHitAfterDr = normalAfterDr + hazardDamage;
  const autoEatThresholdHp = Math.floor(mods.maxHp * mods.autoEatThresholdPct);
  const bossRushOutOfFood =
    state.activeCombat?.mode === 'boss_rush' && (state.activeCombat.bossRushFoodRemaining ?? 0) <= 0;
  const hasFood =
    !mods.disableCombatFood &&
    !bossRushOutOfFood &&
    Boolean(state.equippedFoodId && getOwnedQty(state, state.equippedFoodId) > 0);
  const foodItem = state.equippedFoodId ? ITEMS[state.equippedFoodId] : null;
  const healPerFood = foodItem?.healAmount ? Math.max(1, Math.floor(foodItem.healAmount * mods.foodHealingMult)) : 0;
  const autoEatActive = state.autoEatEnabled && hasFood && mods.autoEatTier > 0;
  const autoEatSafeCeilingHp = autoEatActive ? Math.min(mods.maxHp, autoEatThresholdHp + healPerFood) : 0;

  // Live Combat Sustain Telemetry (Incoming Enemy DPS vs Lifesteal HP/s vs Est. Food/min)
  const eHitChance = calculateHitChance(enemy.accuracy, computePlayerEvasion(state, mods));
  const avgEnemyCritFactor = 1 + enemyCritChance * (enemyCritMult - 1);
  const avgEnemyDmg = Math.max(1, (0.625 * rawMax / worstHitMult) * avgEnemyCritFactor * (1 - effectiveDr / 100)) + hazardDamage;
  const effIntervalSec = Math.max(0.5, (enemy.attackIntervalMs * eliteHastedMult) / 1000);
  const enemyDps = Math.round((avgEnemyDmg * eHitChance) / effIntervalSec * 10) / 10;

  const pHitChance = calculateHitChance(computePlayerAccuracy(state, mods) * tri.accuracyMult, enemy.defence);
  const pMax = Math.floor(computePlayerMaxHit(state, mods) * tri.damageMult);
  const effSafetyDr = Math.max(0, Math.min(80, enemy.damageReduction + wt.enemyDrBonus) - (mods.armorPenPct ?? 0));
  const avgPlayerDmg = Math.max(1, 0.675 * pMax * (1 - effSafetyDr / 100));
  const playerDps = Math.round(((avgPlayerDmg * pHitChance) / Math.max(0.5, mods.attackIntervalMs / 1000)) * 10) / 10;
  const variantHpMult = isActiveEnemy
    ? getMonsterVariantStats(state.activeCombat!.enemyVariant).hpMult
    : 1;
  const scaledEnemyHp = Math.max(
    1,
    Math.round(getEffectiveMonsterMaxHp(enemy, state) * variantHpMult * eliteHpMult * awkHpMult * (mods.trialEnemyHpMult ?? 1) * wt.enemyHpMult),
  );
  const estKillTimeSec = Math.round((scaledEnemyHp / Math.max(0.1, playerDps)) * 10) / 10;
  const perHitLsCap = Math.max(1, Math.floor(mods.maxHp * (enemy.isBoss ? 0.02 : 0.04)));
  const avgHealPerHit = mods.lifestealPct > 0 ? Math.min(perHitLsCap, avgPlayerDmg * (mods.lifestealPct / 100)) : 0;
  const lifestealHps = Math.round((avgHealPerHit * pHitChance) / Math.max(0.6, mods.attackIntervalMs / 1000) * 10) / 10;

  const netDrainHps = Math.max(0, Math.round((enemyDps - lifestealHps) * 10) / 10);
  const foodPerMin = healPerFood > 0 && netDrainHps > 0 ? Math.round((netDrainHps * 60) / healPerFood * 10) / 10 : 0;

  let status: 'SAFE' | 'RISKY' | 'LETHAL' = 'LETHAL';
  let safetyReason = '';
  if (autoEatActive) {
    if (totalWorstHit <= autoEatThresholdHp && foodPerMin <= 60) {
      status = 'SAFE';
      safetyReason = `100% AFK-safe: worst hit (${totalWorstHit}) is at or below Auto-Heal trigger (${autoEatThresholdHp} HP).`;
    } else if (
      netDrainHps <= 0 &&
      totalWorstHit <= Math.min(autoEatThresholdHp, Math.floor(mods.maxHp * 0.35))
    ) {
      status = 'SAFE';
      safetyReason = `Sustain-safe: lifesteal (${lifestealHps} HP/s) outheals enemy DPS (${enemyDps}) and worst hit (${totalWorstHit}) stays below Auto-Heal (${autoEatThresholdHp} HP).`;
    } else if (
      totalWorstHit >= mods.maxHp * 0.85 ||
      (normalMaxHitAfterDr > autoEatThresholdHp && totalWorstHit > autoEatSafeCeilingHp) ||
      totalWorstHit > autoEatThresholdHp * 1.55 ||
      foodPerMin > 90
    ) {
      status = 'LETHAL';
      safetyReason =
        foodPerMin > 90
          ? `Lethal drain: incoming damage requires ~${foodPerMin} food/min with worst hit ${totalWorstHit} vs ${autoEatSafeCeilingHp} HP buffer.`
          : `Lethal danger: worst hit (${totalWorstHit}) can one-shot you past your Auto-Heal trigger (${autoEatThresholdHp} HP).`;
    } else {
      status = 'RISKY';
      safetyReason =
        normalMaxHitAfterDr <= autoEatThresholdHp
          ? `Risky: normal hits (${normalMaxHitAfterDr}) stay below Auto-Heal (${autoEatThresholdHp} HP), but a crit/special (${totalWorstHit}) can spike past it — boost DR, Max HP, or Auto-Heal tier.`
          : `Risky: worst hit (${totalWorstHit}) exceeds Auto-Heal trigger (${autoEatThresholdHp} HP) — boost DR, Max HP, or Auto-Heal tier.`;
    }
  } else if (netDrainHps <= 0 && totalWorstHit <= Math.floor(mods.maxHp * 0.15)) {
    status = 'SAFE';
    safetyReason = `Sustain-safe without food: lifesteal (${lifestealHps} HP/s) outheals enemy DPS (${enemyDps}) and worst hit is only ${totalWorstHit}.`;
  } else if (totalWorstHit < mods.maxHp * 0.25) {
    status = 'RISKY';
    safetyReason = 'No Auto-Heal food active — keep an eye on HP or equip cooked food.';
  } else {
    status = 'LETHAL';
    safetyReason = `No Auto-Heal food active and enemy hits hard (${totalWorstHit} max). Equip food first!`;
  }

  return {
    enemyMaxHitAfterDr: totalWorstHit,
    normalMaxHitAfterDr,
    autoEatThresholdHp,
    healPerFood,
    autoEatSafeCeilingHp,
    safetyReason,
    hasFood,
    status,
    effectiveDrPct: effectiveDr,
    triangleLabel: tri.label,
    hazardDamage,
    enemyDps,
    lifestealHps,
    netDrainHps,
    foodPerMin,
    playerDps,
    estKillTimeSec,
    enemyHitChancePct: Math.round(eHitChance * 1000) / 10,
    enemyCritChancePct: Math.round(enemyCritChance * 1000) / 10,
    enemyCritMult,
    playerHitChancePct: Math.round(pHitChance * 1000) / 10,
  };
}

export function assignSlayerTask(
  state: GameState,
  tierId: SlayerTierDef['id'],
  rng: () => number,
  options?: { forceNew?: boolean; excludeMonsterId?: string },
): void {
  if (!state.slayerTasksByTier) state.slayerTasksByTier = {};
  // Lock to 1 active contract across ALL tiers unless forceNew (completion, Auto-Bounty, or Paid Reroll)
  if (!options?.forceNew && state.slayerTask && state.slayerTask.progress < state.slayerTask.required) {
    return;
  }

  const tier = SLAYER_TIERS.find((t) => t.id === tierId) ?? SLAYER_TIERS[0];
  let pool = tier.monsterPool;
  const isBossContract = tier.id === 'boss';
  if (isBossContract) {
    pool = tier.monsterPool.filter((id) => {
      const boss = WORLD_BOSSES_BY_ID[id];
      return boss && state.rebirthCount >= (boss.rebirthReq ?? 0);
    });
    if (pool.length === 0) pool = ['wb_kaelith'];
  } else {
    const slayerLv = state.skills.slayer?.level ?? 1;
    pool = tier.monsterPool.filter((id) => {
      const mon = MONSTERS[id];
      if (!mon) return false;
      const z = COMBAT_ZONES.find((cz) => cz.id === mon.zoneId);
      const reqRebirth = z?.rebirthReq ?? 0;
      const reqSlayer = Math.max(mon.slayerReq ?? 0, z?.slayerReq ?? 0);
      return state.rebirthCount >= reqRebirth && slayerLv >= reqSlayer;
    });
    if (pool.length === 0) {
      // Never lock a player into an unreachable monster — fall back to lowest-req unlocked monster
      pool = Object.values(MONSTERS).filter((mon) => {
        if (mon.isBoss) return false;
        const z = COMBAT_ZONES.find((cz) => cz.id === mon.zoneId);
        return state.rebirthCount >= (z?.rebirthReq ?? 0) && slayerLv >= Math.max(mon.slayerReq ?? 0, z?.slayerReq ?? 0);
      }).map((m) => m.id);
      if (pool.length === 0) pool = ['dire_wolf'];
    }
  }
  if (options?.excludeMonsterId && pool.length > 1) {
    const filtered = pool.filter((id) => {
      const resolved = isBossContract ? WORLD_BOSSES_BY_ID[id]?.monsterId ?? id : id;
      return resolved !== options.excludeMonsterId;
    });
    if (filtered.length > 0) pool = filtered;
  }
  const pickedId = pool[Math.floor(rng() * pool.length) % pool.length];
  const monsterId = isBossContract ? WORLD_BOSSES_BY_ID[pickedId]?.monsterId ?? pickedId : pickedId;
  const required = tier.minKills + Math.floor(rng() * (tier.maxKills - tier.minKills + 1));
  const rewardCoins = isBossContract
    ? 0
    : tier.coinRewardMin + Math.floor(rng() * (tier.coinRewardMax - tier.coinRewardMin + 1));
  let rewardSeals = 0;
  if (isBossContract) {
    const [sealMin, sealMax] = getBossContractSealRange(pickedId);
    rewardSeals = sealMin + Math.floor(rng() * (sealMax - sealMin + 1));
  }
  const nextTask = {
    tier: tier.id,
    monsterId,
    required,
    progress: 0,
    rewardCoins,
    ...(isBossContract ? { isBossContract: true, bossId: pickedId, rewardSeals } : {}),
  };
  state.slayerTask = nextTask;
  state.slayerTasksByTier = { [tier.id]: nextTask };
}

function pushLog(state: GameState, line: string): void {
  if (!state.activeCombat) return;
  state.activeCombat.recentLogs.unshift(line);
  if (state.activeCombat.recentLogs.length > 10) {
    state.activeCombat.recentLogs.length = 10;
  }
}

function drainPrayers(state: GameState, kind: 'attack' | 'hit', mods: ComputedModifiers): boolean {
  if (state.prayerPoints <= 0 || state.activePrayers.length === 0) return false;
  let drain = 0;
  for (const pid of state.activePrayers.slice(0, getMaxActivePrayers(state))) {
    const pr = PRAYERS_BY_ID[pid];
    if (!pr || pr.category === 'skilling') continue;
    drain += kind === 'attack' ? pr.costPerAttack : pr.costPerHitTaken;
  }
  if (drain <= 0) return false;
  const actual = Math.ceil(drain * mods.prayerCostMult);
  state.prayerPoints = Math.max(0, state.prayerPoints - actual);
  return true;
}

function hasActiveDrainingCombatPrayer(state: GameState): boolean {
  if (state.prayerPoints <= 0 || state.activePrayers.length === 0) return false;
  return state.activePrayers.slice(0, getMaxActivePrayers(state)).some((pid) => {
    const pr = PRAYERS_BY_ID[pid];
    return Boolean(pr && pr.category !== 'skilling' && (pr.costPerAttack > 0 || pr.costPerHitTaken > 0));
  });
}

function grantSlayerProgress(
  state: GameState,
  enemy: MonsterDef,
  isShiny: boolean,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
): void {
  const task = state.slayerTask;
  if (!task) return;
  if (task.monsterId !== enemy.id) return;
  // Steady per-kill Bounty XP so leveling feels rewarding throughout the contract
  addSkillXp(state, 'slayer', Math.floor((enemy.xpReward ?? 50) * (isShiny ? 0.75 : 0.45) * mods.skillXpMult('slayer')), ev);
  task.progress += 1;
  if (!state.slayerTasksByTier) state.slayerTasksByTier = {};
  state.slayerTasksByTier[task.tier] = task;
  if (task.progress >= task.required) {
    state.bountyStreak = (state.bountyStreak ?? 0) + 1;
    if (task.isBossContract) {
      const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
      const titheBonus = state.sovereignUpgrades?.sovSealTithe ?? 0;
      const crownBonus = mods.uniqueEffects.has('aeon_sovereign') ? 1 : 0;
      const seals = Math.max(1, (task.rewardSeals ?? 3) + wt.bonusSeals + titheBonus + crownBonus);
      state.sovereignSeals = (state.sovereignSeals ?? 0) + seals;
      ev.sovereignSealsGained += seals;
      addSkillXp(state, 'slayer', Math.floor(seals * 4200 * mods.skillXpMult('slayer')), ev);
      const chestId = state.rebirthCount >= 1 || state.metaCombatLevel >= 110 ? 'chest_void' : 'chest_ashen';
      addItemToBank(state, chestId, 1, ev);
      ev.notifications.push({
        title: '👑 Boss Contract Complete!',
        body: `Earned ${seals} Sovereign Seals + Bonus Chest!`,
        tone: 'gold',
        spriteKey: 'skill_slayer',
      });
    } else {
      const streakPct = getBountyStreakBonusPct(state.bountyStreak);
      const coins = Math.floor(task.rewardCoins * mods.slayerCoinsMult * (1 + streakPct / 100));
      state.slayerCoins += coins;
      ev.slayerCoinsGained += coins;
      addSkillXp(state, 'slayer', Math.floor(coins * 9.5 * mods.skillXpMult('slayer')), ev);
      ev.notifications.push({
        title: 'Bounty Contract Complete!',
        body: streakPct > 0
          ? `Earned ${coins} Bounty Marks (🔥 ${state.bountyStreak} streak · +${streakPct}%).`
          : `Earned ${coins} Bounty Marks.`,
        tone: 'gold',
        spriteKey: 'skill_slayer',
      });
    }
    const prevTier = task.tier;
    state.slayerTask = null;
    if (state.slayerTasksByTier) delete state.slayerTasksByTier[prevTier];
    if (state.autoSlayerEnabled && (state.slayerUpgrades.autoSlayer ?? 0) >= 1) {
      assignSlayerTask(state, prevTier, rng, { forceNew: true });
      const nextTask = state.slayerTask as GameState['slayerTask'];
      if (nextTask && state.activeCombat && state.activeCombat.mode === 'zone') {
        const nextMon = MONSTERS[nextTask.monsterId];
        const nextZone = nextMon ? COMBAT_ZONES.find((cz) => cz.id === nextMon.zoneId) : null;
        const canEnterZone =
          nextMon &&
          state.rebirthCount >= (nextZone?.rebirthReq ?? 0) &&
          (state.skills.slayer?.level ?? 1) >= Math.max(nextMon.slayerReq ?? 0, nextZone?.slayerReq ?? 0);
        if (nextMon && canEnterZone) {
          const nextVariant = rollMonsterVariant(mods, rng, false);
          const vStats = getMonsterVariantStats(nextVariant);
          state.activeCombat.zoneId = nextMon.zoneId;
          state.activeCombat.monsterId = nextMon.id;
          state.activeCombat.enemyVariant = nextVariant;
          state.activeCombat.isEliteWanted = false;
          state.activeCombat.eliteAffixes = [];
          state.activeCombat.eliteVoltaicCount = 0;
          state.activeCombat.sunderStacks = 0;
          state.activeCombat.momentumStacks = 0;
          state.activeCombat.enemyChilledHits = 0;
          state.activeCombat.enemyMaxHp = Math.round(getEffectiveMonsterMaxHp(nextMon, state) * vStats.hpMult * (mods.trialEnemyHpMult ?? 1) * getWorldTierDef(state.worldTier, state.rebirthCount).enemyHpMult);
          state.activeCombat.enemyHp = state.activeCombat.enemyMaxHp;
          state.activeCombat.enemyPhase = 1;
          state.activeCombat.enemyAttackCount = 0;
          state.activeCombat.enemyAttackProgressMs = 0;
          state.activeCombat.playerAttackProgressMs = 0;
          state.activeCombat.enemyTelegraph = null;
          state.activeCombat.drownedGraceUsed = false;
          state.activeCombat.nextEnemyChilled = false;
          state.activeCombat.aegisWardActive = false;
          autoSwitchEquipmentSetForEnemy(state, nextMon.style, ev);
          syncBountyHelmForCombat(state, nextMon.id, ev);
          pushLog(state, `⚔ Auto-Slayer engaged ${vStats.label ? `${vStats.label} ` : ''}${nextMon.name} (${nextTask.required} kills)!`);
          ev.notifications.push({
            title: `Auto-Bounty: ${nextMon.name}`,
            body: `Jumped to new task target (${nextTask.required} kills).`,
            tone: 'violet',
            spriteKey: nextMon.spriteKey,
          });
        } else {
          syncBountyHelmForCombat(state, null, ev);
        }
      } else {
        syncBountyHelmForCombat(state, null, ev);
      }
    } else {
      syncBountyHelmForCombat(state, null, ev);
    }
  }
}

export function classifyLootCategory(itemId: string): LootRouteCategory {
  const it = ITEMS[itemId];
  if (!it) return 'materials';
  if (it.kind === 'bone') return 'bones';
  if (it.kind === 'chest') return 'chests';
  if (it.kind === 'food' || itemId.startsWith('fish_raw_')) return 'food';
  if (it.kind === 'potion' || it.kind === 'seed' || itemId.startsWith('herb_') || itemId.startsWith('crop_')) {
    return 'consumables';
  }
  if (it.slot) {
    if (it.isPinnacle || it.isEternal || it.isShiny || it.uniqueDropFrom) return 'gear_rare';
    return 'gear_normal';
  }
  return 'materials';
}

function deliverCombatDrop(
  state: GameState,
  itemId: string,
  qty: number,
  mods: ComputedModifiers,
  rng: () => number,
  ev: TickEvents,
): void {
  const autoLvl = state.qolUpgrades.qol_auto_loot ?? 0;
  let desired: 'loot_box' | 'inventory' | 'bank' = state.lootRouteMode;
  if (state.lootCategoryRoutingEnabled && autoLvl >= 1) {
    const cat = classifyLootCategory(itemId);
    const catMode = state.lootCategoryRoutes?.[cat];
    if (catMode) desired = catMode;
  }
  const mode =
    autoLvl >= 2 && desired === 'bank'
      ? 'bank'
      : autoLvl >= 1 && (desired === 'inventory' || desired === 'bank')
        ? 'inventory'
        : 'loot_box';
  addItemOrAutoOpenChest(state, itemId, qty, mods, rng, ev, mode);
}

function ensureRecords(state: GameState) {
  if (!state.personalRecords) {
    state.personalRecords = {
      biggestHit: 0,
      biggestHitTarget: null,
      highestDps: 0,
      longestKillStreak: state.bestKillStreak ?? 0,
      fastestBossKillMs: {},
      highestDungeonFloor: 0,
      bestSingleGoldDrop: 0,
      totalPlaytimeMs: state.totalPlaytimeMs ?? 0,
      rarestDropLabel: null,
      rarestDropChancePct: null,
    };
  }
  return state.personalRecords;
}

function recordRarestDrop(state: GameState, label: string, chance: number): void {
  const rec = ensureRecords(state);
  const pct = Math.round(chance * 100000) / 1000;
  if (pct <= 0) return;
  if (rec.rarestDropChancePct == null || pct < rec.rarestDropChancePct) {
    rec.rarestDropChancePct = pct;
    rec.rarestDropLabel = label;
  }
}

function resumeFromAmbush(
  state: GameState,
  mods: ComputedModifiers,
  ev: TickEvents,
): void {
  const c = state.activeCombat;
  if (!c) return;
  const retZoneId = c.ambushReturnZoneId ?? c.zoneId;
  const retMonId = c.ambushReturnMonsterId;
  const retMon = retMonId ? MONSTERS[retMonId] : undefined;
  if (retZoneId && retMon) {
    const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
    const maxHp = Math.round(getEffectiveMonsterMaxHp(retMon, state) * (mods.trialEnemyHpMult ?? 1) * wt.enemyHpMult);
    c.mode = 'zone';
    c.zoneId = retZoneId;
    c.monsterId = retMon.id;
    c.enemyVariant = 'normal';
    c.isEliteWanted = false;
    c.eliteAffixes = [];
    c.ambushKind = undefined;
    c.ambushLevel = undefined;
    c.ambushExpiresAtMs = undefined;
    c.ambushReturnZoneId = undefined;
    c.ambushReturnMonsterId = undefined;
    c.enemyMaxHp = maxHp;
    c.enemyHp = maxHp;
    c.enemyPhase = 1;
    c.enemyAttackCount = 0;
    c.enemyTelegraph = null;
    c.fightElapsedMs = 0;
    c.respawnTimerMs = 800;
    autoSwitchEquipmentSetForEnemy(state, retMon.style, ev);
    pushLog(state, `Returning to fight ${retMon.name}.`);
    return;
  }
  ev.combatClearedCleanly = true;
  state.activeCombat = null;
  syncBountyHelmForCombat(state, null, ev);
}

function handleEnemyDefeat(
  state: GameState,
  enemy: MonsterDef,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
  allowAmbush = false,
): void {
  const c = state.activeCombat;
  if (!c) return;

  const variant: MonsterVariant = c.enemyVariant ?? 'normal';
  const vStats = getMonsterVariantStats(variant);
  const displayEnemyName = vStats.label ? `${vStats.label} ${enemy.name}` : enemy.name;
  const prevCollectionMs = getUnlockedCollectionMilestones(state).length;

  state.totalKills += 1;
  c.killsThisSession += 1;
  if (mods.activeSetProcs?.has('void_kill_ward')) {
    c.voidWardActive = true;
    pushLog(state, '✦ Void Ward raised! (-25% next incoming hit)');
  }
  state.killStreak = (state.killStreak ?? 0) + 1;
  if (state.killStreak > (state.bestKillStreak ?? 0)) state.bestKillStreak = state.killStreak;
  const recStreak = ensureRecords(state);
  const prevBestStreak = recStreak.longestKillStreak ?? 0;
  if (state.bestKillStreak > prevBestStreak) {
    recStreak.longestKillStreak = state.bestKillStreak;
    if (state.bestKillStreak >= 25 && Math.floor(state.bestKillStreak / 25) > Math.floor(prevBestStreak / 25)) {
      ev.recordsBroken.push({
        kind: 'kill_streak',
        title: `Longest Kill Streak: ${state.bestKillStreak}!`,
        detail: prevBestStreak > 0 ? `Previous best: ${prevBestStreak}` : 'First 25+ streak!',
        spriteKey: enemy.spriteKey,
      });
    }
  }
  recordTavernProgress(state, 'kill', 1);
  recordTreasureClueProgress(state, 'slay_monsters', 1, ev);
  recordWorldEventChallengeProgress(state, 'combat_kill', 1);
  const isEliteKill = Boolean(c.mode === 'zone' && c.isEliteWanted);
  const zoneIdx = Math.max(0, COMBAT_ZONES.findIndex((z) => z.id === (c.zoneId ?? enemy.zoneId)));
  // Passive Sworn-Oath House Reputation on kills
  grantSwornFactionRep(state, c.mode === 'boss' ? 15 : isEliteKill || enemy.isGuardian ? 5 : 2);

  // Track post-Rebirth Ascended Trial challenge progress
  if (mods.activeTrials?.size > 0) {
    if (!state.challengeStats) state.challengeStats = {};
    const cs = state.challengeStats;
    if (mods.activeTrials.has('trial_ironclad')) cs.ironcladKills = (cs.ironcladKills ?? 0) + 1;
    if (mods.activeTrials.has('trial_glass_cannon')) cs.glassCannonKills = (cs.glassCannonKills ?? 0) + 1;
    if (mods.activeTrials.has('trial_apex_hunt')) {
      cs.apexKills = (cs.apexKills ?? 0) + 1;
      if (c.mode === 'boss') cs.apexBossKills = (cs.apexBossKills ?? 0) + 1;
    }
    if (mods.activeTrials.size >= 2) cs.multiTrialKills = (cs.multiTrialKills ?? 0) + 1;
  }
  const baseKey = enemy.id;
  if (c.mode === 'zone') {
    const firstKill = (state.monsterKills[baseKey] ?? 0) === 0;
    state.monsterKills[baseKey] = (state.monsterKills[baseKey] ?? 0) + 1;
    if (firstKill) {
      ev.logEntries.push({
        category: 'drop',
        title: `📖 Bestiary: ${enemy.name}`,
        body: 'First defeat recorded in Collection Log!',
        tone: 'violet',
        spriteKey: enemy.spriteKey,
      });
      checkCollectionMilestoneUnlock(state, prevCollectionMs, ev);
    }
    if (enemy.isZoneBoss) {
      if (!Array.isArray(state.defeatedZoneBossIds)) state.defeatedZoneBossIds = [];
      if (!state.defeatedZoneBossIds.includes(enemy.id)) {
        state.defeatedZoneBossIds.push(enemy.id);
        ev.sounds.push('pinnacle');
        ev.notifications.push({
          title: `👑 ZONE BOSS DEFEATED: ${enemy.name}!`,
          body: `Permanent Zone Mastery unlocked: ${enemy.zoneMasteryLabel ?? 'Permanent Bonus'}`,
          tone: 'gold',
          spriteKey: enemy.spriteKey,
        });
        ev.logEntries.push({
          category: 'combat',
          title: `👑 Zone Boss Mastered: ${enemy.name}`,
          body: `Permanent mastery unlocked: ${enemy.zoneMasteryLabel ?? 'Permanent Bonus'}`,
          tone: 'gold',
          spriteKey: enemy.spriteKey,
        });
      }
    }
  } else if (c.mode === 'dungeon') {
    if (enemy.zoneId === 'zone_sundered_throne') {
      if (!state.challengeStats) state.challengeStats = {};
      state.challengeStats.zone7DungeonKills = (state.challengeStats.zone7DungeonKills ?? 0) + 1;
    } else if (enemy.zoneId === 'zone_abyssal_crucible') {
      if (!state.challengeStats) state.challengeStats = {};
      state.challengeStats.zone8DungeonKills = (state.challengeStats.zone8DungeonKills ?? 0) + 1;
    }
  }

  const bestiary = getBestiaryBonuses(
    state,
    c.mode === 'boss' ? enemy.id : enemy.id,
    Boolean(enemy.isBoss),
    c.bossId,
  );
  const spireAffix = c.mode === 'dungeon' ? getDungeonFloorAffix(c.dungeonId, c.dungeonFloor) : null;
  const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
  if (wt.tier >= 3) {
    if (!state.challengeStats) state.challengeStats = {};
    state.challengeStats.worldTier3PlusKills = (state.challengeStats.worldTier3PlusKills ?? 0) + 1;
    if (wt.tier >= 5) {
      state.challengeStats.worldTier5Kills = (state.challengeStats.worldTier5Kills ?? 0) + 1;
    }
  }
  const rawGold = (enemy.goldMin + rng() * (enemy.goldMax - enemy.goldMin)) * DIRECT_GOLD_DROP_MULT;
  const titheBonus = mods.uniqueEffects.has('greeds_tithe') ? 25 : 0;
  const eliteGoldMult = isEliteKill ? 2.4 : 1;
  let gold =
    Math.max(
      1,
      Math.floor(
        rawGold *
          mods.goldMult *
          vStats.goldMult *
          eliteGoldMult *
          bestiary.goldMult *
          wt.rewardMult *
          (spireAffix?.goldMult ?? 1),
      ),
    ) + titheBonus;
  if (mods.uniqueEffects.has('midas_touch') && rng() < 0.2) {
    gold = Math.floor(gold * 1.45);
    pushLog(state, `✦ Midas Touch! Bonus gold burst (+${gold.toLocaleString()}g).`);
  }
  state.gold += gold;
  state.totalGoldEarned += gold;
  ev.goldGained += gold;
  c.goldThisSession += gold;
  const recGold = ensureRecords(state);
  if (gold > recGold.bestSingleGoldDrop) recGold.bestSingleGoldDrop = gold;

  // Bonus kill XP for Emberborn monster variants, Elites, Spire Affixes & World Tiers
  const affixXpMult = spireAffix?.xpMult ?? 1;
  const eliteXpMult = isEliteKill ? 2.2 : 1;
  const totalKillXpMult = vStats.xpMult * eliteXpMult * affixXpMult * wt.rewardMult;
  if (totalKillXpMult > 1) {
    const bonusXp = Math.floor(enemy.xpReward * (totalKillXpMult - 1) * mods.combatXpMult);
    if (bonusXp > 0) {
      grantCombatStyleXp(state, state.combatStyle, bonusXp, ev);
      c.xpThisSession += bonusXp;
    }
  }

  // Pet Bond XP for active companion
  grantPetBondXp(state, c.mode === 'boss' ? 15 : 4, ev, null, mods);

  // Safety sweep: ensure auto-bury catches any bone stacks sitting in lootBox/inventory right in combat
  if (state.autoBuryBonesEnabled && (state.qolUpgrades.qol_auto_bury ?? 0) >= 1) {
    for (const bag of [state.lootBox, state.inventory]) {
      for (const id of Object.keys(bag)) {
        const it = ITEMS[id];
        if (!it || it.kind !== 'bone' || !it.prayerRestore) continue;
        const qty = Math.floor(bag[id] ?? 0);
        if (qty <= 0) continue;
        delete bag[id];
        const gained = Math.ceil(it.prayerRestore * 1.5 * 1.3) * qty;
        state.prayerPoints = Math.min(mods.maxPrayer, state.prayerPoints + gained);
        state.bonesOffered = (state.bonesOffered ?? 0) + qty;
        addSkillXp(state, 'prayer', Math.floor(it.prayerRestore * 7.5 * qty * mods.skillXpMult('prayer')), ev);
        pushLog(state, `🔥 Auto-buried ${qty}× ${it.name} (+${gained} Blessings)`);
      }
    }
  }

  // Battle Surge boost on kill!
  gainCombatSurge(state, 18, ev, mods);

  // Unique Effect: Blood Harvest (heals 8% Max HP on every kill)
  if (mods.uniqueEffects.has('blood_harvest')) {
    const heal = Math.floor(mods.maxHp * 0.08);
    state.currentHp = Math.min(mods.maxHp, state.currentHp + heal);
    c.lastHealAmount = heal;
    c.lastHealSeq += 1;
  }

  const droppedSummary: string[] = [];

  // Elite "Wanted" Mini-Boss guaranteed rewards (Chest + Bonus Bounty Marks + Record + Tavern!)
  if (isEliteKill) {
    const eliteChest =
      enemy.combatLevel >= 88 ? 'chest_void'
      : enemy.combatLevel >= 55 ? 'chest_ashen'
      : enemy.combatLevel >= 24 ? 'chest_crypt'
      : 'chest_wood';
    const marks = Math.round(getEliteBountyMarks(zoneIdx, c.eliteAffixes?.length ?? 1, rng) * mods.slayerCoinsMult);
    deliverCombatDrop(state, eliteChest, 1, mods, rng, ev);
    state.slayerCoins += marks;
    ev.slayerCoinsGained += marks;
    const recEl = ensureRecords(state);
    recEl.elitesSlain = (recEl.elitesSlain ?? 0) + 1;
    recordTavernProgress(state, 'elite', 1);
    droppedSummary.push(`☠ 1× ${ITEMS[eliteChest]?.name ?? eliteChest}`, `+${marks} Marks`);
    ev.sounds.push('chest');
    ev.notifications.push({
      title: `☠ WANTED ELITE SLAIN!`,
      body: `${enemy.name}: Guaranteed ${ITEMS[eliteChest]?.name} & +${marks} Bounty Marks!`,
      tone: 'gold',
      spriteKey: enemy.spriteKey,
    });
    pushLog(state, `☠ Wanted Elite slain! Guaranteed ${ITEMS[eliteChest]?.name} + ${marks} Bounty Marks!`);
  }

  // Rare Treasure Goblin Ambush (1.5% per kill — calmer cadence, juicy reward!)
  if (rng() < 0.015) {
    state.goblinsSlain = (state.goblinsSlain ?? 0) + 1;
    const goblinGold = Math.floor(gold * (3 + rng() * 2.5));
    const goblinChest =
      enemy.combatLevel >= 82 ? 'chest_void'
      : enemy.combatLevel >= 52 ? 'chest_ashen'
      : enemy.combatLevel >= 24 ? 'chest_crypt'
      : 'chest_wood';
    state.gold += goblinGold;
    state.totalGoldEarned += goblinGold;
    ev.goldGained += goblinGold;
    c.goldThisSession += goblinGold;
    deliverCombatDrop(state, goblinChest, 1, mods, rng, ev);
    droppedSummary.push(`1× ${ITEMS[goblinChest]?.name ?? goblinChest}`);
    ev.sounds.push('chest');
    ev.notifications.push({
      title: '💰 TREASURE GOBLIN!',
      body: `+${goblinGold.toLocaleString()}g & 1× ${ITEMS[goblinChest]?.name}!`,
      tone: 'gold',
      spriteKey: 'item_chest',
    });
    pushLog(state, `💰 Treasure Goblin dropped +${goblinGold.toLocaleString()}g & ${ITEMS[goblinChest]?.name}!`);
  }

  const slDoubleDropChance = Math.min(0.4, (state.slayerUpgrades.slayerChestLuck ?? 0) * 0.05);
  const isBountyTarget = Boolean(state.slayerTask && state.slayerTask.monsterId === enemy.id);
  const bountyDropMult = isBountyTarget ? 1 + (mods.bountyTaskDropPct ?? 0) / 100 : 1;
  const effectiveDropBoost = bestiary.dropMult * (spireAffix?.dropMult ?? 1) * bountyDropMult;
  const rollDropTableOnce = (dropBoost: number) => {
    const isAttunedBoss = c.mode === 'boss' && state.attunedBossId && state.attunedBossId === c.bossId;
    const uniqueCompassMult = 1 + (state.qolUpgrades.qol_unique_compass ?? 0) * 0.1;
    for (const drop of enemy.drops) {
      const baseItem = ITEMS[drop.itemId];
      const isPin = Boolean(baseItem?.isPinnacle || isPinnacleItemId(drop.itemId));
      const isChest = baseItem?.kind === 'chest';
      const maxEffChance = getUniqueDropCap(baseItem, {
        isBoss: Boolean(enemy.isBoss),
        isZoneBoss: Boolean(enemy.isZoneBoss),
      });
      const pinLuck = isPin ? mods.pinnacleLuckMult * (isAttunedBoss ? 1 : 0.85) : 1;
      const chance = isPin
        ? Math.min(0.0075, drop.chance * pinLuck)
        : isChest
          ? getEffectiveChestDropChance(drop.chance, mods.dropRateMult, {
              extraMult: dropBoost * effectiveDropBoost,
              isBoss: c.mode === 'boss',
            })
          : baseItem?.uniqueDropFrom
            ? Math.min(maxEffChance, drop.chance * mods.dropRateMult * dropBoost * effectiveDropBoost * uniqueCompassMult * (isEliteKill ? 2 : 1))
            : Math.min(maxEffChance, drop.chance * mods.dropRateMult * dropBoost * effectiveDropBoost);
      if (rng() < chance) {
        let qty = drop.min + Math.floor(rng() * (drop.max - drop.min + 1));
        if (drop.itemId === 'mat_void_crystal' && wt.voidCrystalBonusPct > 0) {
          qty = Math.max(qty, Math.round(qty * (1 + wt.voidCrystalBonusPct / 100)));
        }
        if (slDoubleDropChance > 0 && !(isChest && c.mode !== 'boss') && rng() < slDoubleDropChance) qty *= 2;
        const shinyChance = (c.mode === 'boss' || enemy.isZoneBoss ? EMBERFORGED_BASE_BOSS : EMBERFORGED_BASE_MONSTER) * vStats.shinyGearMult;
        if (isPin) {
          state.lockedItems[drop.itemId] = true;
          deliverCombatDrop(state, drop.itemId, 1, mods, rng, ev);
          recordRareHighlight(ev, drop.itemId);
          recordRarestDrop(state, `❖ ${baseItem?.name ?? drop.itemId}`, chance);
          droppedSummary.push(`❖ 1× ${baseItem?.name ?? drop.itemId}`);
          ev.sounds.push('pinnacle');
          ev.notifications.push({
            title: '❖ PINNACLE ULTRA-UNIQUE!',
            body: `${baseItem?.name ?? drop.itemId} dropped by ${displayEnemyName}! (Locked & Rebirth-Safe)`,
            tone: 'violet',
            spriteKey: baseItem?.spriteKey ?? 'item_axe',
          });
          pushLog(state, `❖ PINNACLE ULTRA-UNIQUE: ${baseItem?.name ?? drop.itemId}!`);
        } else if (baseItem?.slot && baseItem.kind !== 'potion') {
          for (let q = 0; q < qty; q++) {
            const finalId = rollShinyItemId(state, drop.itemId, shinyChance, mods, rng, ev, `From ${displayEnemyName}`);
            deliverCombatDrop(state, finalId, 1, mods, rng, ev);
            droppedSummary.push(`1× ${ITEMS[finalId]?.name ?? finalId}`);
          }
        } else {
          deliverCombatDrop(state, drop.itemId, qty, mods, rng, ev);
          if (baseItem) droppedSummary.push(`${qty}× ${baseItem.name}`);
        }
        if (!isPin && baseItem?.uniqueDropFrom) {
          recordRarestDrop(state, `★ ${baseItem.name}`, chance);
          ev.sounds.push('chest');
          ev.notifications.push({
            title: '★ UNIQUE DROP!',
            body: `${baseItem.name} dropped by ${displayEnemyName}!`,
            tone: 'gold',
            spriteKey: baseItem.spriteKey,
          });
          pushLog(state, `★ UNIQUE DROP: ${baseItem.name}!`);
        }
      }
    }
  };

  rollDropTableOnce(vStats.dropMult);
  // Extra bonus loot rolls from Emberborn monsters, Awakened Boss Keystone & Sovereign Breaker Echo!
  const awakenedBonusRoll = c.mode === 'boss' && (state.awakenedBossCharges ?? 0) > 0 ? 1 : 0;
  if (awakenedBonusRoll > 0) {
    state.awakenedBossCharges = Math.max(0, (state.awakenedBossCharges ?? 0) - 1);
    state.sovereignSeals = (state.sovereignSeals ?? 0) + 1;
    ev.sovereignSealsGained += 1;
    pushLog(state, `👑 Awakened Boss slain! +1 bonus loot roll & +1 Sovereign Seal.`);
  }
  const totalExtraRolls =
    vStats.extraRolls +
    awakenedBonusRoll +
    (c.mode === 'boss' && mods.activeEchoes?.has('echo_boss_breaker') ? 1 : 0);
  if (totalExtraRolls > 0 && enemy.drops.length > 0) {
    // Exclude Pinnacle, Unique, ultra-rare boss set drops (<=2.5%), and non-boss chests so extra rolls respect rarity caps
    const bonusPool = enemy.drops.filter((d) => {
      if (isPinnacleItemId(d.itemId)) return false;
      const baseItem = ITEMS[d.itemId];
      if (!baseItem) return false;
      if (baseItem.uniqueDropFrom) return false;
      if (c.mode !== 'boss' && baseItem.kind === 'chest') return false;
      if (d.chance <= 0.025) return false;
      return true;
    });
    const bonusTotalWeight = bonusPool.reduce((s, d) => s + Math.max(0.001, d.chance), 0);
    if (bonusPool.length > 0 && bonusTotalWeight > 0) {
      for (let r = 0; r < totalExtraRolls; r++) {
        let pick = rng() * bonusTotalWeight;
        let bonusDrop = bonusPool[bonusPool.length - 1];
        for (const cand of bonusPool) {
          pick -= Math.max(0.001, cand.chance);
          if (pick <= 0) {
            bonusDrop = cand;
            break;
          }
        }
        const baseItem = ITEMS[bonusDrop.itemId];
        const qty = bonusDrop.min + Math.floor(rng() * (bonusDrop.max - bonusDrop.min + 1));
        if (baseItem?.slot && baseItem.kind !== 'potion') {
          const finalId = rollShinyItemId(state, bonusDrop.itemId, EMBERFORGED_BASE_BOSS * vStats.shinyGearMult, mods, rng, ev, `Bonus from ${displayEnemyName}`);
          deliverCombatDrop(state, finalId, 1, mods, rng, ev);
          droppedSummary.push(`1× ${ITEMS[finalId]?.name ?? finalId}`);
        } else {
          deliverCombatDrop(state, bonusDrop.itemId, qty, mods, rng, ev);
          if (baseItem) droppedSummary.push(`${qty}× ${baseItem.name}`);
        }
      }
    }
  }

  // Shared Lucky Drop Table roll (< 2% trigger chance across monsters & chests!)
  const luckyTrigger = getMonsterLuckyTriggerChance(mods, c.mode === 'boss', variant === 'shiny');
  if (rng() < luckyTrigger) {
    const lk = rollLuckyDropTable(state, rng);
    state.luckyDropsFound = (state.luckyDropsFound ?? 0) + 1;
    deliverCombatDrop(state, lk.itemId, lk.qty, mods, rng, ev);
    const lkName = ITEMS[lk.itemId]?.name ?? lk.itemId;
    droppedSummary.push(`🍀 ${lk.qty}× ${lkName}`);
    ev.sounds.push('levelup');
    ev.notifications.push({
      title: lk.isEternal
        ? '∞🍀 ETERNAL LUCKY JACKPOT!'
        : lk.isJackpot
          ? '✨🍀 EMBERFORGED LUCKY JACKPOT!'
          : '🍀 LUCKY DROP!',
      body: `${lk.qty}× ${lkName} from ${displayEnemyName}`,
      tone: lk.isEternal ? 'violet' : 'emerald',
      spriteKey: ITEMS[lk.itemId]?.spriteKey ?? 'sys_chest',
    });
    ev.logEntries.push({
      category: 'drop',
      title: `🍀 Lucky Drop: ${lk.qty}× ${lkName}`,
      body: lk.isJackpot ? `Prismatic Jackpot from ${displayEnemyName}!` : `Shared Lucky Table (${(luckyTrigger * 100).toFixed(2)}% roll)`,
      tone: 'lucky',
      spriteKey: ITEMS[lk.itemId]?.spriteKey ?? 'sys_chest',
    });
  }

  // Record every monster kill & its drops directly to the live Adventure Feed!
  ev.logEntries.push({
    category: 'combat',
    title: `Slain ${displayEnemyName}`,
    body: `+${gold.toLocaleString()}g${droppedSummary.length > 0 ? ` · Drops: ${droppedSummary.slice(0, 5).join(', ')}${droppedSummary.length > 5 ? ` (+${droppedSummary.length - 5})` : ''}` : ''}`,
    tone: variant !== 'normal' ? 'gold' : 'crimson',
    spriteKey: enemy.spriteKey,
  });

  if (c.mode === 'ambush') {
    const kind = c.ambushKind ?? 'cinder_smuggler';
    const lv = c.ambushLevel ?? enemy.combatLevel;
    state.ambushesDefeated = (state.ambushesDefeated ?? 0) + 1;
    const isSmuggler = kind === 'cinder_smuggler';
    const bonusGold = Math.round((isSmuggler ? 420 + lv * 55 : 260 + lv * 35) * mods.goldMult);
    state.gold += bonusGold;
    state.totalGoldEarned += bonusGold;
    ev.goldGained += bonusGold;
    const stones = isSmuggler ? 2 + Math.floor(rng() * 4) : 2 + Math.floor(rng() * 3);
    addItemToBank(state, 'mat_refine_stone', stones, ev);
    const chestId = getAmbushChestIdForLevel(lv);
    addItemToBank(state, chestId, 1, ev);
    const rivalMarks = !isSmuggler ? Math.round((15 + Math.floor(lv * 0.35)) * 1.5) : 0;
    if (!isSmuggler) {
      state.slayerCoins += rivalMarks;
      ev.slayerCoinsGained += rivalMarks;
      if (lv >= 65) addItemToBank(state, 'mat_void_crystal', 1, ev);
    }
    const mapDropped = rng() < (isSmuggler ? 0.35 : 0.3);
    const mapId = getAmbushMapIdForLevel(lv);
    if (mapDropped) {
      addItemToBank(state, mapId, 1, ev);
    }
    ev.sounds.push('rare_drop');
    ev.notifications.push({
      title: isSmuggler ? '🔥 Cinder Smuggler Defeated!' : '⚔ Rival Champion Defeated!',
      body: `+${bonusGold.toLocaleString()}g, ${stones}× Refine Stones, 1× ${ITEMS[chestId]?.name ?? chestId}${!isSmuggler ? ` & +${rivalMarks} Marks` : ''}${mapDropped ? ` + 🗺 ${ITEMS[mapId]?.name ?? mapId}!` : ''}`,
      tone: 'gold',
      spriteKey: enemy.spriteKey,
    });
    ev.logEntries.push({
      category: 'event',
      title: isSmuggler ? '🔥 Cinder Smuggler Looted!' : '⚔ Rival Champion Won!',
      body: `+${bonusGold.toLocaleString()}g · ${stones}× Refine Stones · 1× ${ITEMS[chestId]?.name ?? chestId}${mapDropped ? ` · 1× ${ITEMS[mapId]?.name ?? mapId}` : ''}`,
      tone: 'gold',
      spriteKey: enemy.spriteKey,
    });
    resumeFromAmbush(state, mods, ev);
    return;
  }

  // Passive Treasure Map drop roll on regular, dungeon, Zone Boss & World Boss kills
  const mapDropChance = c.mode === 'boss' || c.mode === 'boss_rush' ? 0.04 : enemy.isZoneBoss ? 0.025 : 0.006;
  if (rng() < mapDropChance) {
    const mapId = getTreasureMapIdForLevel(enemy.combatLevel);
    addItemToBank(state, mapId, 1, ev);
    ev.logEntries.push({
      category: 'drop',
      title: `🗺 Found ${ITEMS[mapId]?.name ?? mapId}!`,
      body: 'Start its 3-step Clue Trail in Quests → Treasure Maps or Bank!',
      tone: 'gold',
      spriteKey: 'item_rune',
    });
  }

  if (c.mode === 'zone' || (c.mode === 'boss' && state.slayerTask?.isBossContract)) {
    grantSlayerProgress(state, enemy, variant === 'shiny', mods, ev, rng);
  }

  if (c.mode === 'boss' || c.mode === 'boss_rush') {
    rollPetDrop(state, 'boss', mods, ev, rng, { bossId: enemy.id });
    rollMysteryEggDrop(state, 'egg_astral', 0.0035, mods, ev, rng);
    recordTavernProgress(state, 'boss', 1);
  } else {
    rollPetDrop(state, 'combat', mods, ev, rng, { zoneId: c.zoneId });
    if (enemy.isGuardian) {
      rollMysteryEggDrop(state, 'egg_astral', 0.0035, mods, ev, rng);
    } else {
      rollMysteryEggDrop(state, 'egg_ember', 0.00055, mods, ev, rng);
    }
  }

  if (c.mode === 'dungeon' && c.dungeonId && c.dungeonFloor) {
    recordTavernProgress(state, 'dungeon_floor', 1);
    state.totalDungeonFloorsCleared = (state.totalDungeonFloorsCleared ?? 0) + 1;
    const dg = DUNGEONS_BY_ID[c.dungeonId];
    const clearedFloor = c.dungeonFloor;
    const prevBest = state.dungeonBestFloors[dg.id] ?? 0;
    if (clearedFloor > prevBest) {
      state.dungeonBestFloors[dg.id] = clearedFloor;
    }
    // Endless Spire F20+ affix bonus materials every 5 floors
    if (spireAffix && clearedFloor % 5 === 0) {
      if (spireAffix.bonusStoneOnF5 > 0) addItemToBank(state, 'mat_refine_stone', spireAffix.bonusStoneOnF5, ev);
      if (spireAffix.bonusCrystalOnF5 > 0) addItemToBank(state, 'mat_void_crystal', spireAffix.bonusCrystalOnF5, ev);
      pushLog(
        state,
        `✦ ${spireAffix.name} F${clearedFloor} bonus: ${spireAffix.bonusStoneOnF5}× Refine Stone${spireAffix.bonusCrystalOnF5 > 0 ? `, ${spireAffix.bonusCrystalOnF5}× Void Crystal` : ''}`,
      );
    }
    // Endless Dungeon -> Sovereign Seal tie-in on milestone floors (F30 / F50 / F100+)
    const dgSealBonus =
      clearedFloor === 30 ? 1 : clearedFloor === 50 ? 2 : clearedFloor >= 100 && clearedFloor % 50 === 0 ? 4 : 0;
    if (dgSealBonus > 0) {
      state.sovereignSeals = (state.sovereignSeals ?? 0) + dgSealBonus;
      ev.sovereignSealsGained += dgSealBonus;
      ev.notifications.push({
        title: `👑 Dungeon Milestone: +${dgSealBonus} Sovereign Seal${dgSealBonus > 1 ? 's' : ''}!`,
        body: `Cleared ${dg.name} Floor ${clearedFloor}.`,
        tone: 'gold',
        spriteKey: 'skill_slayer',
      });
      ev.logEntries.push({
        category: 'event',
        title: `👑 +${dgSealBonus} Sovereign Seal${dgSealBonus > 1 ? 's' : ''} (${dg.name} F${clearedFloor})`,
        body: 'Major dungeon milestone reward!',
        tone: 'gold',
        spriteKey: 'skill_slayer',
      });
    }
    if (clearedFloor % 10 === 0) {
      const prevCp = state.dungeonCheckpoints[dg.id] ?? 1;
      if (clearedFloor > prevCp) {
        state.dungeonCheckpoints[dg.id] = clearedFloor;
        ev.notifications.push({
          title: `Checkpoint Unlocked: ${dg.name} F${clearedFloor}!`,
          body: 'You can now jump directly back to this floor.',
          tone: 'gold',
        });
      }
      const claimed = state.dungeonClaimedMilestones[dg.id] ?? [];
      const ms = dg.milestoneRewards.find((m) => m.floor === clearedFloor && !claimed.includes(m.floor));
      if (ms) {
        state.dungeonClaimedMilestones[dg.id] = [...claimed, ms.floor];
        state.gold += ms.gold;
        state.totalGoldEarned += ms.gold;
        ev.goldGained += ms.gold;
        for (const r of ms.items) addItemToBank(state, r.itemId, r.qty, ev);
        ev.notifications.push({
          title: `${dg.name} Floor ${ms.floor} Milestone!`,
          body: `Bonus cache & ${ms.gold.toLocaleString()} Gold claimed.`,
          tone: 'emerald',
          spriteKey: 'item_chest',
        });
      }
    }

    const autoExit = state.dungeonAutoExit[dg.id] ?? 0;
    if (autoExit > 0 && clearedFloor >= autoExit) {
      pushLog(state, `Auto-exited ${dg.name} after clearing Floor ${clearedFloor}.`);
      ev.combatClearedCleanly = true;
      state.activeCombat = null;
      syncBountyHelmForCombat(state, null, ev);
      return;
    }

    const nextFloor = clearedFloor + 1;
    const recFloor = ensureRecords(state);
    const prevFloor = recFloor.highestDungeonFloor ?? 0;
    if (clearedFloor > prevFloor) {
      recFloor.highestDungeonFloor = clearedFloor;
      if (clearedFloor >= 5 && Math.floor(clearedFloor / 5) > Math.floor(prevFloor / 5)) {
        ev.recordsBroken.push({
          kind: 'dungeon_floor',
          title: `Deepest Dungeon: Floor ${clearedFloor}!`,
          detail: prevFloor > 0 ? `Previous best: Floor ${prevFloor}` : 'New delve record!',
          spriteKey: enemy.spriteKey,
        });
      }
    }
    if (clearedFloor % 10 === 0) {
      if (c.pendingDungeonBoonOffer && c.pendingDungeonBoonOffer.length > 0) {
        const prevFocus = state.settings.dungeonBoonFocus ?? 'offense';
        const prevPick = applyDungeonBoonSelection(c, pickPreferredBoonFromOffer(c.pendingDungeonBoonOffer, prevFocus));
        if (prevPick) {
          pushLog(state, `✦ Auto-Picked Boon (${prevFocus.toUpperCase()}): ${prevPick.name} (${prevPick.effectLabel})`);
        }
      }
      c.pendingDungeonBoonOffer = rollDungeonBoonOffer(c.dungeonRunBoons ?? {}, rng);
      c.pendingDungeonBoonTimerMs = DUNGEON_BOON_COUNTDOWN_MS;
      c.pendingDungeonBoonFloor = clearedFloor;
      const focusLabel = (state.settings.dungeonBoonFocus ?? 'offense').toUpperCase();
      pushLog(state, `✦ Floor ${clearedFloor} Guardian Boon ready! Pick 1 of 3 above arena (auto-picks ${focusLabel} in 10s).`);
    }
    const nextEnemy = buildScaledDungeonEnemy(dg, nextFloor);
    const nextAffix = getDungeonFloorAffix(dg.id, nextFloor);
    const nextMods = nextAffix && nextAffix.shinyMonsterMult > 1
      ? { ...mods, shinyMonsterChance: Math.min(0.45, mods.shinyMonsterChance * nextAffix.shinyMonsterMult) }
      : mods;
    const nextVariant = rollMonsterVariant(nextMods, rng, Boolean(nextEnemy.isGuardian));
    const nv = getMonsterVariantStats(nextVariant);
    c.dungeonFloor = nextFloor;
    c.monsterId = nextEnemy.id;
    c.enemyVariant = nextVariant;
    c.enemyMaxHp = Math.round(getEffectiveMonsterMaxHp(nextEnemy, state) * nv.hpMult * wt.enemyHpMult * (mods.trialEnemyHpMult ?? 1) * (nextAffix?.enemyHpMult ?? 1));
    c.enemyHp = c.enemyMaxHp;
    c.enemyPhase = 1;
    c.enemyAttackCount = 0;
    c.enemyTelegraph = null;
    c.drownedGraceUsed = false;
    c.emberReviveUsed = false;
    c.nextEnemyChilled = false;
    c.aegisWardActive = false;
    c.fightElapsedMs = 0;
    c.respawnTimerMs = 800;
    autoSwitchEquipmentSetForEnemy(state, nextEnemy.style, ev);
    if (nextVariant === 'shiny') {
      ev.logEntries.push({
        category: 'event',
        title: `${nv.label} ${nextEnemy.name} appeared!`,
        body: `Stronger foe · ${nv.goldMult}× Gold · ${nv.dropMult}× Drops · +${nv.extraRolls} bonus loot!`,
        tone: 'gold',
        spriteKey: nextEnemy.spriteKey,
      });
    }
    pushLog(state, `Cleared Floor ${clearedFloor}! Advancing to Floor ${nextFloor}.`);
  } else if (c.mode === 'boss_rush' && c.bossRushTier) {
    const tierDef = BOSS_RUSH_TIERS[c.bossRushTier];
    const waveIdx = c.bossRushIndex ?? 0;
    const waveNum = waveIdx + 1;
    const bid = tierDef.bossIds[waveIdx];
    const waveSeals = tierDef.waveSeals[waveIdx] ?? 1;
    state.sovereignSeals = (state.sovereignSeals ?? 0) + waveSeals;
    ev.sovereignSealsGained += waveSeals;
    c.bossRushSealsEarned = (c.bossRushSealsEarned ?? 0) + waveSeals;
    if (bid) {
      if (WORLD_BOSSES_BY_ID[bid]) {
        state.bossKills[bid] = (state.bossKills[bid] ?? 0) + 1;
      } else {
        state.monsterKills[bid] = (state.monsterKills[bid] ?? 0) + 1;
      }
    }
    const recBr = ensureRecords(state);
    if (c.bossRushTier !== 'zone_gauntlet' && waveNum > (recBr.bossRushBestWave ?? 0)) {
      recBr.bossRushBestWave = waveNum;
    }

    // One-time Boss Rush Milestones (waves 3 / 6 / 9 / 12 — World Boss tiers only)
    if (c.bossRushTier !== 'zone_gauntlet') {
      if (!Array.isArray(state.bossRushMilestonesClaimed)) state.bossRushMilestonesClaimed = [];
      for (const ms of BOSS_RUSH_MILESTONES) {
        if (waveNum >= ms.wave && !state.bossRushMilestonesClaimed.includes(ms.wave)) {
          state.bossRushMilestonesClaimed.push(ms.wave);
          state.sovereignSeals = (state.sovereignSeals ?? 0) + ms.seals;
          ev.sovereignSealsGained += ms.seals;
          for (const reward of ms.items) addItemToBank(state, reward.itemId, reward.qty, ev);
          ev.notifications.push({
            title: `🏆 Boss Rush Milestone W${ms.wave}!`,
            body: ms.rewardLabel,
            tone: 'gold',
            spriteKey: 'skill_slayer',
          });
        }
      }
    }

    const nextIdx = waveIdx + 1;
    if (nextIdx >= tierDef.bossIds.length) {
      // Gauntlet Cleared!
      const clearBonus = tierDef.clearBonusSeals;
      state.sovereignSeals = (state.sovereignSeals ?? 0) + clearBonus;
      ev.sovereignSealsGained += clearBonus;
      c.bossRushSealsEarned += clearBonus;
      const runMs = Math.max(100, Math.round(Date.now() - (c.bossRushRunStartMs ?? Date.now())));
      const prevPb =
        c.bossRushTier === 'zone_gauntlet'
          ? recBr.bossRushZoneBestMs
          : c.bossRushTier === 'standard'
            ? recBr.bossRushStandardBestMs
            : recBr.bossRushApexBestMs;
      if (!prevPb || runMs < prevPb) {
        if (c.bossRushTier === 'zone_gauntlet') recBr.bossRushZoneBestMs = runMs;
        else if (c.bossRushTier === 'standard') recBr.bossRushStandardBestMs = runMs;
        else recBr.bossRushApexBestMs = runMs;
        if (!prevPb || runMs <= prevPb - 500) {
          ev.recordsBroken.push({
            kind: 'gauntlet_pb',
            title: `${tierDef.name} PB!`,
            detail: `${(runMs / 1000).toFixed(1)}s${prevPb ? ` (was ${(prevPb / 1000).toFixed(1)}s)` : ''}`,
            spriteKey: c.bossRushTier === 'zone_gauntlet' ? 'zb_crucible_tyrant' : 'boss_aurelion',
          });
        }
      }
      ev.sounds.push('rebirth');
      ev.notifications.push({
        title: `👑 ${tierDef.name} CLEARED!`,
        body: `All ${tierDef.bossIds.length} bosses defeated in ${(runMs / 1000).toFixed(1)}s! Earned ${c.bossRushSealsEarned} Sovereign Seals total.`,
        tone: 'gold',
        spriteKey: c.bossRushTier === 'zone_gauntlet' ? 'zb_crucible_tyrant' : 'boss_aurelion',
      });
      ev.logEntries.push({
        category: 'event',
        title: `👑 ${tierDef.name} Cleared (${(runMs / 1000).toFixed(1)}s)`,
        body: `Earned ${c.bossRushSealsEarned} Sovereign Seals (+${clearBonus} clear bonus)!`,
        tone: 'gold',
        spriteKey: c.bossRushTier === 'zone_gauntlet' ? 'zb_crucible_tyrant' : 'boss_aurelion',
      });
      ev.combatClearedCleanly = true;
      state.activeCombat = null;
      syncBountyHelmForCombat(state, null, ev);
      return;
    }

    const nextBossId = tierDef.bossIds[nextIdx];
    const resolvedNext = resolveBossRushMonster(nextBossId);
    const nextMon = resolvedNext?.monster ?? null;
    if (!nextMon) {
      state.activeCombat = null;
      syncBountyHelmForCombat(state, null, ev);
      return;
    }
    c.bossRushIndex = nextIdx;
    c.bossId = resolvedNext?.worldBossId;
    c.monsterId = nextMon.id;
    c.enemyVariant = 'normal';
    c.isEliteWanted = false;
    c.eliteAffixes = [];
    c.enemyMaxHp = Math.round(getEffectiveMonsterMaxHp(nextMon, state) * (mods.trialEnemyHpMult ?? 1) * wt.enemyHpMult);
    c.enemyHp = c.enemyMaxHp;
    c.enemyPhase = 1;
    c.enemyAttackCount = 0;
    c.enemyTelegraph = null;
    c.sunderStacks = 0;
    c.momentumStacks = 0;
    c.enemyChilledHits = 0;
    c.drownedGraceUsed = false;
    c.emberReviveUsed = false;
    c.nextEnemyChilled = false;
    c.aegisWardActive = false;
    c.fightElapsedMs = 0;
    c.respawnTimerMs = 1300;
    autoSwitchEquipmentSetForEnemy(state, nextMon.style, ev);
    pushLog(state, `👑 Wave ${waveNum} cleared (+${waveSeals} Seals)! Next: Wave ${nextIdx + 1}/${tierDef.bossIds.length} — ${nextMon.name}.`);
  } else if (c.mode === 'weekly_trial' && c.weeklyTrialId) {
    const wtDef = WEEKLY_TRIALS_BY_ID[c.weeklyTrialId];
    const waveIdx = c.weeklyTrialWave ?? 0;
    const reward = WEEKLY_TRIAL_REWARDS[waveIdx];
    const weekKey = c.weeklyTrialWeekKey ?? 'current';
    if (!state.weeklyTrial || state.weeklyTrial.weekKey !== weekKey) {
      state.weeklyTrial = {
        weekKey,
        claimedTiers: [],
        bestWaveThisWeek: 0,
        bestTimeMsThisWeek: null,
        totalGoldClears: state.weeklyTrial?.totalGoldClears ?? 0,
      };
    }
    if (waveIdx + 1 > state.weeklyTrial.bestWaveThisWeek) {
      state.weeklyTrial.bestWaveThisWeek = waveIdx + 1;
    }
    if (reward && !state.weeklyTrial.claimedTiers.includes(reward.tier)) {
      state.weeklyTrial.claimedTiers.push(reward.tier);
      state.sovereignSeals = (state.sovereignSeals ?? 0) + reward.seals;
      ev.sovereignSealsGained += reward.seals;
      for (const item of reward.items) {
        if (JEWELS_BY_ID[item.itemId]) {
          if (!state.ownedJewels) state.ownedJewels = {};
          state.ownedJewels[item.itemId] = (state.ownedJewels[item.itemId] ?? 0) + item.qty;
        } else {
          addItemToBank(state, item.itemId, item.qty, ev);
        }
      }
      if (reward.tier === 'gold') {
        state.weeklyTrial.totalGoldClears = (state.weeklyTrial.totalGoldClears ?? 0) + 1;
      }
      ev.notifications.push({
        title: `🏛️ Tower ${reward.label} Cleared!`,
        body: reward.summary,
        tone: 'gold',
        spriteKey: enemy.spriteKey,
      });
    }
    const nextWave = waveIdx + 1;
    if (nextWave >= WEEKLY_TRIAL_REWARDS.length || !wtDef) {
      const runMs = Math.max(100, Math.round(Date.now() - (c.weeklyTrialStartMs ?? Date.now())));
      const recWt = ensureRecords(state);
      const prevBest = recWt.weeklyTrialBestMs;
      if (!state.weeklyTrial.bestTimeMsThisWeek || runMs < state.weeklyTrial.bestTimeMsThisWeek) {
        state.weeklyTrial.bestTimeMsThisWeek = runMs;
      }
      if (!prevBest || runMs < prevBest) {
        recWt.weeklyTrialBestMs = runMs;
        if (!prevBest || runMs <= prevBest - 500) {
          ev.recordsBroken.push({
            kind: 'gauntlet_pb',
            title: 'Tower of Trials Gold PB!',
            detail: `${(runMs / 1000).toFixed(1)}s${prevBest ? ` (was ${(prevBest / 1000).toFixed(1)}s)` : ''}`,
            spriteKey: 'zb_seraphiel',
          });
        }
      }
      ev.sounds.push('rebirth');
      ev.logEntries.push({
        category: 'event',
        title: `🏛️ ${wtDef?.name ?? 'Tower of Trials'} Gold Clear (${(runMs / 1000).toFixed(1)}s)`,
        body: 'All 3 weekly waves conquered!',
        tone: 'gold',
        spriteKey: 'zb_seraphiel',
      });
      ev.combatClearedCleanly = true;
      state.activeCombat = null;
      syncBountyHelmForCombat(state, null, ev);
      return;
    }
    const nextEnemy = buildWeeklyTrialEnemy(wtDef, nextWave);
    c.weeklyTrialWave = nextWave;
    c.monsterId = nextEnemy.id;
    c.enemyMaxHp = nextEnemy.maxHp;
    c.enemyHp = nextEnemy.maxHp;
    c.enemyPhase = 1;
    c.enemyAttackCount = 0;
    c.enemyTelegraph = null;
    c.fightElapsedMs = 0;
    c.respawnTimerMs = 1100;
    pushLog(state, `🏛️ ${reward?.label ?? 'Wave'} cleared! Advancing to ${nextEnemy.name}.`);
  } else if (c.mode === 'boss' && c.bossId) {
    const boss = WORLD_BOSSES_BY_ID[c.bossId];
    const prevMsBoss = getUnlockedCollectionMilestones(state).length;
    const firstBossKill = (state.bossKills[c.bossId] ?? 0) === 0;
    state.bossKills[c.bossId] = (state.bossKills[c.bossId] ?? 0) + 1;
    if ((c.fightElapsedMs ?? 0) > 0) {
      const recBoss = ensureRecords(state);
      const prevBest = recBoss.fastestBossKillMs[c.bossId];
      const elapsed = Math.max(100, Math.round(c.fightElapsedMs ?? 0));
      if (!prevBest || elapsed < prevBest) {
        recBoss.fastestBossKillMs[c.bossId] = elapsed;
        if (prevBest && elapsed <= prevBest - 500) {
          ev.recordsBroken.push({
            kind: 'fastest_boss',
            title: `Fastest ${enemy.name}`,
            detail: `${(elapsed / 1000).toFixed(1)}s (was ${(prevBest / 1000).toFixed(1)}s)`,
            spriteKey: enemy.spriteKey,
          });
        }
      }
    }
    if (firstBossKill) {
      ev.logEntries.push({
        category: 'drop',
        title: `📖 Boss Codex: ${enemy.name}`,
        body: 'World Boss defeat logged!',
        tone: 'gold',
        spriteKey: enemy.spriteKey,
      });
      const bossTrophy = BOSS_TROPHY_BY_BOSS_ID[c.bossId];
      if (bossTrophy) {
        ev.notifications.push({
          title: '🏆 Boss Cosmetic Unlocked!',
          body: `${bossTrophy.kindLabel}: ${bossTrophy.label} — equip in Hero Appearance!`,
          tone: 'gold',
          spriteKey: enemy.spriteKey,
        });
      }
      checkCollectionMilestoneUnlock(state, prevMsBoss, ev);
    }
    if (boss) {
      state.factionRep[boss.factionRepReward.factionId] =
        (state.factionRep[boss.factionRepReward.factionId] ?? 0) + boss.factionRepReward.amount;
      if (!state.bossFirstCleared[c.bossId]) {
        state.bossFirstCleared[c.bossId] = true;
        for (const r of boss.firstClearRewards) addItemToBank(state, r.itemId, r.qty, ev);
        ev.notifications.push({
          title: `FIRST CLEAR: ${boss.name}!`,
          body: `Awarded first-clear relic cache & House Reputation!`,
          tone: 'gold',
          spriteKey: enemy.spriteKey,
        });
      }
    }
    const nextVariant = rollMonsterVariant(mods, rng, true);
    const nv = getMonsterVariantStats(nextVariant);
    const awkMult = (state.awakenedBossCharges ?? 0) > 0 ? 1.5 : 1;
    c.enemyVariant = nextVariant;
    c.enemyMaxHp = Math.round(getEffectiveMonsterMaxHp(enemy, state) * nv.hpMult * (mods.trialEnemyHpMult ?? 1) * wt.enemyHpMult * awkMult);
    c.enemyHp = c.enemyMaxHp;
    c.enemyPhase = 1;
    c.enemyAttackCount = 0;
    c.enemyTelegraph = null;
    c.drownedGraceUsed = false;
    c.emberReviveUsed = false;
    c.nextEnemyChilled = false;
    c.aegisWardActive = false;
    c.fightElapsedMs = 0;
    c.respawnTimerMs = 2200;
    autoSwitchEquipmentSetForEnemy(state, enemy.style, ev);
    if (nextVariant === 'shiny') {
      ev.logEntries.push({
        category: 'event',
        title: `${nv.label} ${enemy.name} reforms!`,
        body: `Empowered sovereign — ${nv.goldMult}× Gold, ${nv.dropMult}× Drops & +${nv.extraRolls} bonus loot!`,
        tone: 'gold',
        spriteKey: enemy.spriteKey,
      });
    }
    pushLog(state, `Defeated ${displayEnemyName}! Boss reforms in 2.2s.`);
  } else {
    const respawnEnemy = c.monsterId !== enemy.id ? MONSTERS[c.monsterId] ?? enemy : enemy;
    let nextVariant: MonsterVariant;
    let nextIsElite = false;
    let nextAffixes: ReturnType<typeof rollEliteAffixes> = [];
    if (c.monsterId !== enemy.id) {
      nextVariant = c.enemyVariant ?? 'normal';
    } else if ((state.emberbornLureCharges ?? 0) > 0) {
      state.emberbornLureCharges = Math.max(0, (state.emberbornLureCharges ?? 0) - 1);
      nextVariant = 'shiny';
    } else {
      nextVariant = rollMonsterVariant(mods, rng, false);
      const eliteChance = ELITE_BASE_SPAWN_CHANCE * ((state.wantedContractRemainingMs ?? 0) > 0 ? 2 : 1);
      if (nextVariant === 'normal' && rng() < eliteChance) {
        nextIsElite = true;
        nextAffixes = rollEliteAffixes(zoneIdx, rng);
      }
    }
    const nv = getMonsterVariantStats(nextVariant);
    const eliteHpMult = nextIsElite ? 1.85 : 1;
    c.enemyVariant = nextVariant;
    c.isEliteWanted = nextIsElite;
    c.eliteAffixes = nextAffixes;
    c.eliteVoltaicCount = 0;
    c.sunderStacks = 0;
    c.momentumStacks = 0;
    c.enemyChilledHits = 0;
    c.enemyMaxHp = Math.round(getEffectiveMonsterMaxHp(respawnEnemy, state) * nv.hpMult * eliteHpMult * (mods.trialEnemyHpMult ?? 1) * wt.enemyHpMult);
    c.enemyHp = c.enemyMaxHp;
    c.enemyPhase = 1;
    c.enemyAttackCount = 0;
    c.enemyTelegraph = null;
    c.drownedGraceUsed = false;
    c.emberReviveUsed = false;
    c.nextEnemyChilled = false;
    c.aegisWardActive = false;
    c.fightElapsedMs = 0;
    c.respawnTimerMs = 1100;
    autoSwitchEquipmentSetForEnemy(state, respawnEnemy.style, ev);
    if (nextIsElite) {
      const affLabel = nextAffixes.map((id) => ELITE_AFFIXES_BY_ID[id]?.name ?? id).join(' · ');
      ev.logEntries.push({
        category: 'event',
        title: `☠ WANTED ${respawnEnemy.name} appeared!`,
        body: `Affixes: ${affLabel} · Guaranteed Chest + Bounty Marks + 2× Unique Odds!`,
        tone: 'crimson',
        spriteKey: respawnEnemy.spriteKey,
      });
    } else if (nextVariant === 'shiny') {
      ev.logEntries.push({
        category: 'event',
        title: `${nv.label} ${respawnEnemy.name} spotted!`,
        body: `Stronger foe · ${nv.goldMult}× Gold · ${nv.dropMult}× Drop Rate · +${nv.extraRolls} bonus loot!`,
        tone: 'gold',
        spriteKey: respawnEnemy.spriteKey,
      });
    }

    // Wandering Ambush Event roll (online zone combat only; skips Zone Bosses)
    const nowMs = Date.now();
    if (
      allowAmbush &&
      c.mode === 'zone' &&
      !enemy.isZoneBoss &&
      !state.pendingAmbush &&
      nowMs - (state.lastAmbushAtMs ?? 0) >= AMBUSH_COOLDOWN_MS &&
      rng() < AMBUSH_PROC_CHANCE
    ) {
      const retZoneId = c.zoneId ?? enemy.zoneId;
      const offer = rollAmbushOffer(state, retZoneId, enemy.id, nowMs, rng);
      state.lastAmbushAtMs = nowMs;
      if (state.settings.autoEngageAmbush) {
        const ambushMon = buildAmbushMonster(offer.kind, offer.combatLevel, retZoneId);
        c.mode = 'ambush';
        c.zoneId = retZoneId;
        c.monsterId = ambushMon.id;
        c.ambushKind = offer.kind;
        c.ambushLevel = offer.combatLevel;
        c.ambushExpiresAtMs = nowMs + (offer.kind === 'cinder_smuggler' ? AMBUSH_SMUGGLER_FLEE_MS : AMBUSH_RIVAL_FLEE_MS);
        c.ambushReturnZoneId = retZoneId;
        c.ambushReturnMonsterId = enemy.id;
        c.enemyVariant = 'normal';
        c.isEliteWanted = false;
        c.eliteAffixes = [];
        c.enemyMaxHp = ambushMon.maxHp;
        c.enemyHp = ambushMon.maxHp;
        c.enemyPhase = 1;
        c.enemyAttackCount = 0;
        c.enemyTelegraph = null;
        c.respawnTimerMs = 400;
        ev.sounds.push('pet');
        ev.notifications.push({
          title: `Auto-Engaged: ${offer.title}`,
          body: `Non-lethal encounter — returning to ${enemy.name} afterward!`,
          tone: 'gold',
          spriteKey: offer.spriteKey,
        });
      } else {
        state.pendingAmbush = offer;
        ev.sounds.push('pet');
        ev.notifications.push({
          title: offer.title,
          body: 'Click Engage Now on the ambush banner before it escapes!',
          tone: 'gold',
          spriteKey: offer.spriteKey,
        });
      }
    }
  }
}

export function gainCombatSurge(
  state: GameState,
  amount: number,
  ev?: TickEvents,
  mods?: ComputedModifiers,
): void {
  const c = state.activeCombat;
  if (!c) return;
  if ((c.combatOverdriveMs ?? 0) > 0) return;
  const gainMult =
    mods?.combatSurgeGainMult ??
    (1 + (state.huntingUpgrades.hunt_overdrive ?? 0) * 0.12) *
      (1 + (state.slayerUpgrades.slayerSurgeCharge ?? 0) * 0.2);
  const odDurMs = mods?.overdriveDurationMs ?? 14_000 + (state.slayerUpgrades.slayerOverdriveDur ?? 0) * 3_000;
  const odPow = mods?.overdrivePowerRank ?? (state.slayerUpgrades.slayerOverdrivePow ?? 0);
  const next = (c.combatSurgeCharge ?? 0) + Math.max(1, Math.round(amount * gainMult));
  if (next >= 100) {
    c.combatSurgeCharge = 0;
    c.combatOverdriveMs = odDurMs;
    const durSec = Math.round(odDurMs / 1000);
    const aspd = 22 + odPow * 4;
    const dmgB = 18 + odPow * 6;
    const critB = 10 + odPow * 2;
    const lsB = 3 + odPow * 1;
    pushLog(state, `🔥 BLOODLUST! ${durSec}s: +${aspd}% ASPD, +${dmgB}% DMG, +${critB}% Crit & +${lsB}% Lifesteal!`);
    ev?.sounds.push('bloodlust_roar');
    ev?.notifications.push({
      title: '🔥 BLOODLUST!',
      body: `${durSec}s combat frenzy: +${aspd}% ASPD, +${dmgB}% DMG, +${critB}% Crit & +${lsB}% Lifesteal!`,
      tone: 'gold',
      spriteKey: 'skill_attack',
    });
  } else {
    c.combatSurgeCharge = next;
  }
}

export function activateCombatGuard(state: GameState): boolean {
  const c = state.activeCombat;
  if (!c || c.respawnTimerMs > 0) return false;
  if (c.guardActive || (c.guardCooldownMs ?? 0) > 0) return false;
  c.guardActive = true;
  c.guardCooldownMs = 8_000;
  pushLog(state, '🛡 Guard raised! Next enemy special attack will be countered (-50% DMG).');
  return true;
}

export function triggerCombatSpecial(
  state: GameState,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
): boolean {
  const c = state.activeCombat;
  if (!c || c.respawnTimerMs > 0) return false;
  if ((c.specialCooldownMs ?? 0) > 0) return false;
  const enemy = getActiveMonsterDef(state);
  if (!enemy) return false;

  const tri = getCombatTriangle(state.combatStyle, enemy.style);
  const isBountySpec = Boolean(state.slayerTask && state.slayerTask.monsterId === enemy.id);
  const bountySpecDmgMult = isBountySpec ? 1 + (mods.bountyTaskDamagePct ?? 0) / 100 : 1;
  const maxHit = Math.floor(computePlayerMaxHit(state, mods) * tri.damageMult * bountySpecDmgMult);
  const isBossOrGuard = Boolean(enemy.isBoss || enemy.isGuardian);
  const bossMult = (enemy.isBoss && mods.uniqueEffects.has('apex_hunter') ? 1.1 : 1) * (isBossOrGuard ? mods.bossDamageMult : 1);
  c.specialCooldownMs = mods.specialCooldownMs;
  gainCombatSurge(state, 15, ev, mods);

  const wtSpec = getWorldTierDef(state.worldTier, state.rebirthCount);
  const specAffix = c.mode === 'dungeon' ? getDungeonFloorAffix(c.dungeonId, c.dungeonFloor) : null;
  const specEnemyDr = Math.max(
    0,
    enemy.damageReduction + wtSpec.enemyDrBonus + (specAffix?.enemyDrBonus ?? 0) - (mods.armorPenPct ?? 0),
  );
  let dmg = 0;
  let label = '';
  if (state.combatStyle === 'melee') {
    const effDr = Math.max(0, specEnemyDr - 25);
    dmg = Math.max(1, Math.floor(maxHit * 1.55 * bossMult * (1 - effDr / 100)));
    const heal = Math.floor(mods.maxHp * 0.08);
    state.currentHp = Math.min(mods.maxHp, state.currentHp + heal);
    c.lastHealAmount = heal;
    c.lastHealSeq += 1;
    label = `Sunder Cleave! (${dmg} crit & +${heal} HP)`;
  } else if (state.combatStyle === 'ranged') {
    const effDr = Math.max(0, specEnemyDr - 15);
    const arrow = Math.max(1, Math.floor(maxHit * 0.56 * bossMult * (1 - effDr / 100)));
    dmg = arrow * 3;
    c.nextEnemyChilled = true;
    label = `Eclipse Volley! (3×${arrow} = ${dmg} & Slow)`;
  } else {
    const effDr = Math.max(0, specEnemyDr - 20);
    dmg = Math.max(1, Math.floor(maxHit * 1.65 * bossMult * (1 - effDr / 100)));
    const heal = Math.floor(mods.maxHp * 0.1);
    const pray = Math.ceil(mods.maxPrayer * 0.15);
    state.currentHp = Math.min(mods.maxHp, state.currentHp + heal);
    state.prayerPoints = Math.min(mods.maxPrayer, state.prayerPoints + pray);
    c.lastHealAmount = heal;
    c.lastHealSeq += 1;
    label = `Astral Nova! (${dmg}, +${heal} HP & +${pray} Pray)`;
  }

  const didShatter = Boolean(isBossOrGuard && c.enemyTelegraph);
  if (didShatter) {
    dmg = Math.floor(dmg * 1.45);
    c.enemyTelegraph = null;
    c.enemyAttackProgressMs = 0;
    c.nextEnemyChilled = true;
    c.lastCounterSeq = (c.lastCounterSeq ?? 0) + 1;
    c.lastCounterBanner = '💥 SHATTERED! +45% DMG';
    ev.sounds.push('guard_clang');
    label += ' · 💥 SHIELD SHATTERED (+45% DMG & -50% next hit)!';
  }

  c.enemyHp = Math.max(0, c.enemyHp - dmg);
  c.lastDamageDealt = dmg;
  c.lastHitCrit = false;
  c.lastHitSpecial = true;
  c.lastHitSeq += 1;
  c.lastSpecialSeq = (c.lastSpecialSeq ?? 0) + 1;
  ev.sounds.push('crit');
  pushLog(state, `⚡ ${label}`);

  const mainXp = Math.floor(dmg * 2.25 * mods.combatXpMult);
  const hpXp = Math.floor(mainXp * 0.33);
  grantCombatStyleXp(state, state.combatStyle, mainXp, ev);
  addSkillXp(state, 'hitpoints', hpXp, ev);
  c.xpThisSession += mainXp + hpXp;

  if (enemy.isBoss && c.enemyPhase === 1 && c.enemyHp > 0 && c.enemyHp <= c.enemyMaxHp * 0.5) {
    c.enemyPhase = 2;
    c.enemyTelegraph = `${enemy.phaseTwoName ?? enemy.name} enters ENRAGE!`;
    ev.sounds.push('boss_phase2');
    pushLog(state, `${enemy.name} shifts to Phase 2!`);
    if (mods.uniqueEffects.has('molten_aegis')) {
      const heal = Math.floor(mods.maxHp * 0.05);
      state.currentHp = Math.min(mods.maxHp, state.currentHp + heal);
      c.lastHealAmount = heal;
      c.lastHealSeq += 1;
      pushLog(state, `❖ Molten Aegis restored +${heal} HP on Phase 2!`);
    }
  }
  if (c.enemyHp <= 0) {
    handleEnemyDefeat(state, enemy, mods, ev, rng);
  }
  return true;
}

export function tickCombat(
  state: GameState,
  dtMs: number,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
  allowAmbush = false,
): boolean {
  const c = state.activeCombat;
  if (!c) return false;
  if (c.mode === 'ambush' && c.ambushExpiresAtMs && Date.now() >= c.ambushExpiresAtMs) {
    ev.notifications.push({
      title: '💨 Ambush Escaped!',
      body: 'The wandering foe slipped away before you finished them — returning to your zone.',
      tone: 'crimson',
    });
    ev.logEntries.push({
      category: 'event',
      title: '💨 Ambush Escaped',
      body: 'Foe fled after the timer expired — resumed prior target.',
      tone: 'crimson',
    });
    resumeFromAmbush(state, mods, ev);
    return false;
  }
  const enemy = getActiveMonsterDef(state);
  if (!enemy) {
    state.activeCombat = null;
    syncBountyHelmForCombat(state, null, ev);
    return false;
  }

  if (state.currentHp > mods.maxHp) state.currentHp = mods.maxHp;

  if (c.respawnTimerMs > 0) {
    if (dtMs <= c.respawnTimerMs) {
      c.respawnTimerMs = Math.max(0, c.respawnTimerMs - dtMs);
      return false;
    }
    dtMs -= c.respawnTimerMs;
    c.respawnTimerMs = 0;
  }

  // Tick Wanted Contract timer during active zone combat
  if (c.mode === 'zone' && (state.wantedContractRemainingMs ?? 0) > 0) {
    state.wantedContractRemainingMs = Math.max(0, (state.wantedContractRemainingMs ?? 0) - dtMs);
  }

  // Tick fight elapsed timer (for Fastest World Boss Kill records)
  c.fightElapsedMs = (c.fightElapsedMs ?? 0) + dtMs;

  // Tick Battle Overdrive & Special Attack cooldown
  if ((c.combatOverdriveMs ?? 0) > 0) {
    c.combatOverdriveMs = Math.max(0, (c.combatOverdriveMs ?? 0) - dtMs);
  }
  if ((c.specialCooldownMs ?? 0) > 0) {
    c.specialCooldownMs = Math.max(0, (c.specialCooldownMs ?? 0) - dtMs);
  }
  if ((c.guardCooldownMs ?? 0) > 0) {
    c.guardCooldownMs = Math.max(0, (c.guardCooldownMs ?? 0) - dtMs);
  }
  if (c.mode === 'dungeon' && c.pendingDungeonBoonOffer && c.pendingDungeonBoonOffer.length > 0) {
    c.pendingDungeonBoonTimerMs = Math.max(0, (c.pendingDungeonBoonTimerMs ?? 0) - dtMs);
    if (c.pendingDungeonBoonTimerMs <= 0) {
      const focus = state.settings.dungeonBoonFocus ?? 'offense';
      const autoId = pickPreferredBoonFromOffer(c.pendingDungeonBoonOffer, focus);
      const picked = applyDungeonBoonSelection(c, autoId);
      if (picked) {
        pushLog(state, `✦ Auto-Picked Boon (${focus.toUpperCase()}): ${picked.name} (${picked.effectLabel})`);
      }
    }
  }
  if (state.autoSpecialEnabled !== false && (c.specialCooldownMs ?? 0) <= 0 && c.enemyHp > 0) {
    triggerCombatSpecial(state, mods, ev, rng);
    if (!state.activeCombat || c.enemyHp <= 0 || c.respawnTimerMs > 0) return false;
  }

  const tri = getCombatTriangle(state.combatStyle, enemy.style);

  // 1. Player Attack Timer (bounded while-loop keeps offline simulation accurate)
  const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
  c.playerAttackProgressMs = Math.min(mods.attackIntervalMs * 8, c.playerAttackProgressMs + dtMs);
  let playerSwings = 0;
  while (c.playerAttackProgressMs >= mods.attackIntervalMs && playerSwings < 8) {
    playerSwings += 1;
    c.playerAttackProgressMs -= mods.attackIntervalMs;
    const isBountyHit = Boolean(state.slayerTask && state.slayerTask.monsterId === enemy.id);
    const bountyAccMult = isBountyHit ? 1 + (mods.bountyTaskAccuracyPct ?? 0) / 100 : 1;
    const bossAccMult = enemy.isBoss ? 1 + (mods.bossPrecisionPct ?? 0) / 100 : 1;
    const pAcc = computePlayerAccuracy(state, mods) * tri.accuracyMult * bountyAccMult * bossAccMult;
    const hitChance = calculateHitChance(pAcc, enemy.defence);
    drainPrayers(state, 'attack', mods);
    consumeEquippedPotionCharge(state, ev);

    if (rng() < hitChance) {
      const fx = mods.uniqueEffects;
      const isOpeningHit = c.enemyHp >= c.enemyMaxHp;
      const bountyDmgMult = isBountyHit ? 1 + (mods.bountyTaskDamagePct ?? 0) / 100 : 1;
      const maxHit = Math.floor(computePlayerMaxHit(state, mods) * tri.damageMult * bountyDmgMult);
      const eclipseProc = fx.has('eclipse_ascendant') && (c.lastHitSeq + 1) % 3 === 0;
      const effCritChance = Math.min(0.65, mods.critChance + (enemy.isBoss ? (mods.bossCritPct ?? 0) / 100 : 0));
      const isCrit =
        (fx.has('first_strike') && isOpeningHit) || eclipseProc || rng() < effCritChance;

      // Armor Shatter / Magma Shatter / Rift Pierce / Armored Elite / Style Perks
      const activeAffix = c.mode === 'dungeon' ? getDungeonFloorAffix(c.dungeonId, c.dungeonFloor) : null;
      const isArmoredElite = Boolean(c.isEliteWanted && c.eliteAffixes?.includes('armored'));
      let effEnemyDr = Math.min(75, enemy.damageReduction + wt.enemyDrBonus + (activeAffix?.enemyDrBonus ?? 0) + (isArmoredElite ? 18 : 0));
      if (mods.armorPenPct) effEnemyDr = Math.max(0, effEnemyDr - mods.armorPenPct);
      if (fx.has('armor_shatter')) effEnemyDr = Math.max(0, effEnemyDr - 15);
      if (fx.has('magma_shatter')) effEnemyDr = Math.max(0, effEnemyDr - 20);
      if (fx.has('rift_pierce')) effEnemyDr = Math.max(0, effEnemyDr - 25);
      if (fx.has('frost_sunder')) effEnemyDr = Math.max(0, effEnemyDr - 12);
      if (fx.has('worldeater_rend')) effEnemyDr = Math.max(0, effEnemyDr - 20);
      if (state.combatStyle === 'melee' && hasStylePerk(state, 'melee_armor_sunder')) {
        effEnemyDr = Math.max(0, effEnemyDr - (c.sunderStacks ?? 0) * 3);
      }
      if (state.combatStyle === 'ranged' && hasStylePerk(state, 'ranged_piercing')) {
        effEnemyDr = Math.max(0, effEnemyDr - 15);
      }

      const phaseTwoMult = fx.has('ashen_sovereignty') && c.enemyPhase === 2 ? 1.35 : 1;
      const isBossOrGuard = Boolean(enemy.isBoss || enemy.isGuardian);
      const bestiaryDmgMult = getBestiaryBonuses(state, enemy.id, Boolean(enemy.isBoss), c.bossId).dmgMult;
      const apexBossMult = (enemy.isBoss && fx.has('apex_hunter') ? 1.1 : 1) * (isBossOrGuard ? mods.bossDamageMult : 1) * bestiaryDmgMult;
      const critBonus = isCrit && fx.has('titans_cleave') ? 0.3 : 0;
      let dmg = Math.max(
        1,
        Math.floor(
          (0.35 + rng() * 0.65) *
            maxHit *
            phaseTwoMult *
            apexBossMult *
            (isCrit ? mods.critDamageMult + critBonus : 1) *
            (1 - effEnemyDr / 100),
        ),
      );

      // Unique on-hit / on-crit offensive procs
      if (fx.has('pack_rend') && rng() < 0.2) dmg = Math.floor(dmg * 1.5);
      if (fx.has('ember_burn') && isCrit) dmg += Math.floor(c.enemyHp * 0.03);
      if (fx.has('tidal_surge') && (c.lastHitSeq + 1) % 4 === 0) {
        dmg = Math.floor(dmg * 1.45);
        state.currentHp = Math.min(mods.maxHp, state.currentHp + Math.floor(mods.maxHp * 0.05));
      }
      if (fx.has('soul_echo') && rng() < 0.18) dmg = Math.floor(dmg * 1.65);
      if (fx.has('rift_pierce') && rng() < 0.15) dmg = Math.floor(dmg * 1.5);
      if (fx.has('chain_spark') && (c.lastHitSeq + 1) % 3 === 0) dmg = Math.floor(dmg * 1.55);
      if (fx.has('prism_echo') && rng() < 0.15) {
        dmg = Math.floor(dmg * 1.35);
        state.prayerPoints = Math.min(mods.maxPrayer, state.prayerPoints + 4);
      }
      if (fx.has('devout_aura') && rng() < 0.2) {
        state.prayerPoints = Math.min(mods.maxPrayer, state.prayerPoints + 8);
      }
      if (fx.has('lucky_dice') && isCrit) {
        const bonusGold = Math.max(5, Math.floor((enemy.goldMin + enemy.goldMax) * 0.12 * DIRECT_GOLD_DROP_MULT * mods.goldMult));
        state.gold += bonusGold;
        state.totalGoldEarned += bonusGold;
        ev.goldGained += bonusGold;
        c.goldThisSession += bonusGold;
      }

      // Twin Ember Strike Echo: 18% chance to deal an extra 70% damage echo hit
      if (mods.activeEchoes?.has('echo_twin_strike') && rng() < 0.18) {
        const echoDmg = Math.max(1, Math.floor(dmg * 0.7));
        dmg += echoDmg;
        pushLog(state, `✦ Twin Ember Strike! (+${echoDmg} echo dmg)`);
      }

      // Veil Piercer (Pinnacle): 18% chance for a 45% shadow echo arrow on ranged hits
      if (fx.has('veil_piercer') && state.combatStyle === 'ranged' && rng() < 0.18) {
        const arrowEcho = Math.max(1, Math.floor(dmg * 0.45));
        dmg += arrowEcho;
        pushLog(state, `❖ Veil Piercer! (+${arrowEcho} shadow arrow)`);
      }

      // ---- Combat Style Perks (Distinct Active Procs & 3D FX triggers!) ----
      if (state.combatStyle === 'melee') {
        if (hasStylePerk(state, 'melee_armor_sunder') && (c.sunderStacks ?? 0) < 4) {
          c.sunderStacks = (c.sunderStacks ?? 0) + 1;
          c.lastStylePerkKind = 'sunder';
          c.lastStylePerkSeq = (c.lastStylePerkSeq ?? 0) + 1;
        }
        if (hasStylePerk(state, 'melee_momentum') && (c.momentumStacks ?? 0) < 4) {
          c.momentumStacks = (c.momentumStacks ?? 0) + 1;
        }
        if (hasStylePerk(state, 'melee_executioner') && c.enemyHp <= c.enemyMaxHp * 0.35) {
          dmg = Math.floor(dmg * 1.25);
          c.lastStylePerkKind = 'execute';
          c.lastStylePerkSeq = (c.lastStylePerkSeq ?? 0) + 1;
        }
      } else if (state.combatStyle === 'ranged') {
        if (hasStylePerk(state, 'ranged_double_arrow') && rng() < 0.2) {
          const bonusArrow = Math.max(1, Math.floor(dmg * 0.65));
          dmg += bonusArrow;
          c.lastStylePerkKind = 'double_arrow';
          c.lastStylePerkSeq = (c.lastStylePerkSeq ?? 0) + 1;
          pushLog(state, `🏹 Twin Volley! (+${bonusArrow} bonus arrow)`);
        }
      } else if (state.combatStyle === 'magic') {
        if (hasStylePerk(state, 'magic_frost_chill') && rng() < 0.24) {
          c.enemyChilledHits = 1;
          c.lastStylePerkKind = 'frost_chill';
          c.lastStylePerkSeq = (c.lastStylePerkSeq ?? 0) + 1;
        }
        if (hasStylePerk(state, 'magic_chain_arc')) {
          c.magicCastCount = (c.magicCastCount ?? 0) + 1;
          if (c.magicCastCount % 4 === 0) {
            const chainDmg = Math.max(1, Math.floor(maxHit * 0.6));
            dmg += chainDmg;
            c.lastStylePerkKind = 'chain_arc';
            c.lastStylePerkSeq = (c.lastStylePerkSeq ?? 0) + 1;
            pushLog(state, `⚡ Chain Arc! (+${chainDmg} armor-piercing dmg)`);
          }
        }
        if (hasStylePerk(state, 'magic_astral_siphon') && isCrit) {
          const siphHeal = Math.max(1, Math.floor(mods.maxHp * 0.025));
          state.currentHp = Math.min(mods.maxHp, state.currentHp + siphHeal);
          c.lastHealAmount = siphHeal;
          c.lastHealSeq += 1;
          gainCombatSurge(state, 25, ev, mods);
        }
      }

      // ---- Endgame 4-Piece Armor Set Active Procs ----
      if (mods.activeSetProcs && mods.activeSetProcs.size > 0) {
        const sp = mods.activeSetProcs;
        const bossMult = enemy.isBoss || enemy.isGuardian ? mods.bossDamageMult : 1;
        c.setProcHitCount = (c.setProcHitCount ?? 0) + 1;
        const fireSetProc = (label: string, bonusDmg: number, healPct = 0, extra?: () => void) => {
          dmg += Math.max(1, Math.floor(bonusDmg));
          if (healPct > 0) {
            const pHeal = Math.max(1, Math.floor(mods.maxHp * healPct));
            state.currentHp = Math.min(mods.maxHp, state.currentHp + pHeal);
            c.lastHealAmount = pHeal;
            c.lastHealSeq += 1;
          }
          if (extra) extra();
          c.lastSetProcSeq = (c.lastSetProcSeq ?? 0) + 1;
          c.lastSetProcLabel = label;
          pushLog(state, `${label} (+${Math.max(1, Math.floor(bonusDmg))} bonus DMG)`);
        };
        if (sp.has('doomblade_reap') && rng() < 0.25) {
          const effDr = Math.max(0, enemy.damageReduction - 30);
          fireSetProc('⚔ BLOODFORGED REAP!', maxHit * 0.5 * bossMult * (1 - effDr / 100), 0.04);
        } else if (sp.has('stormrend_tempest') && rng() < 0.25) {
          fireSetProc('⚡ TEMPEST SALVO!', dmg * 0.5, 0, () => {
            c.enemyChilledHits = 1;
          });
        } else if (sp.has('astral_supernova') && c.setProcHitCount % 3 === 0) {
          fireSetProc('✦ ETERNAL SUPERNOVA!', maxHit * 0.65 * bossMult, 0.05);
        } else if (sp.has('celestial_radiance') && c.setProcHitCount % 4 === 0) {
          fireSetProc('☀ STARLIGHT RADIANCE!', dmg * 0.55, 0.04);
        } else if (sp.has('arcane_echo') && rng() < 0.22) {
          fireSetProc('✦ COSMIC ECHO!', dmg * 0.45, 0, () => {
            state.prayerPoints = Math.min(mods.maxPrayer, state.prayerPoints + Math.ceil(mods.maxPrayer * 0.06));
          });
        } else if (sp.has('void_barrage') && rng() < 0.22) {
          fireSetProc('🏹 PHASE BARRAGE!', dmg * 0.45, 0, () => {
            gainCombatSurge(state, 15, ev, mods);
          });
        } else if (sp.has('void_kill_ward') && rng() < 0.2) {
          fireSetProc('✦ VOID CLEAVE!', maxHit * 0.4 * bossMult, 0);
        } else if (sp.has('obsidian_bastion') && rng() < 0.22) {
          fireSetProc('🌋 MAGMA RETALIATION!', dmg * 0.35, 0.03);
        }
      }

      gainCombatSurge(state, isCrit ? 12 : 9, ev, mods);

      c.enemyHp = Math.max(0, c.enemyHp - dmg);
      // Titan's Cleave execute below 12% HP (non-bosses)
      if (fx.has('titans_cleave') && !enemy.isBoss && c.enemyHp > 0 && c.enemyHp <= c.enemyMaxHp * 0.12) {
        c.enemyHp = 0;
      }
      c.lastDamageDealt = dmg;
      c.lastHitCrit = isCrit;
      c.lastHitSpecial = false;
      c.lastHitSeq += 1;
      const recHit = ensureRecords(state);
      const prevHit = recHit.biggestHit ?? 0;
      if (dmg > prevHit) {
        recHit.biggestHit = dmg;
        recHit.biggestHitTarget = enemy.name;
        if (dmg >= 50 && (prevHit === 0 || dmg >= Math.max(prevHit + 50, Math.floor(prevHit * 1.1)))) {
          ev.recordsBroken.push({
            kind: 'biggest_hit',
            title: `New Max Hit: ${dmg.toLocaleString()}!`,
            detail: `vs ${enemy.name}${prevHit > 0 ? ` (was ${prevHit.toLocaleString()})` : ''}`,
            spriteKey: state.combatStyle === 'ranged' ? 'skill_ranged' : state.combatStyle === 'magic' ? 'skill_magic' : 'skill_attack',
          });
        }
      }
      const hitSfx = state.combatStyle === 'ranged' ? 'hit_ranged' : state.combatStyle === 'magic' ? 'hit_magic' : 'hit_melee';
      ev.sounds.push(isCrit ? 'crit' : hitSfx);

      if (mods.lifestealPct > 0) {
        const perHitCap = Math.max(1, Math.floor(mods.maxHp * (enemy.isBoss ? 0.02 : 0.04)));
        const heal = Math.min(perHitCap, Math.floor(dmg * (mods.lifestealPct / 100)));
        if (heal > 0) {
          state.currentHp = Math.min(mods.maxHp, state.currentHp + heal);
          c.lastHealAmount = heal;
          c.lastHealSeq += 1;
        }
      }

      const xpPerDmg = 2.25 * mods.combatXpMult;
      const mainXp = Math.floor(dmg * xpPerDmg);
      const hpXp = Math.floor(dmg * xpPerDmg * 0.33);
      grantCombatStyleXp(state, state.combatStyle, mainXp, ev);
      addSkillXp(state, 'hitpoints', hpXp, ev);
      if (hasActiveDrainingCombatPrayer(state)) {
        addSkillXp(state, 'prayer', Math.max(1, Math.floor(mainXp * 0.14)), ev);
      }
      c.xpThisSession += mainXp + hpXp;

      if (enemy.isBoss && c.enemyPhase === 1 && c.enemyHp > 0 && c.enemyHp <= c.enemyMaxHp * 0.5) {
        c.enemyPhase = 2;
        c.enemyTelegraph = `${enemy.phaseTwoName ?? enemy.name} enters ENRAGE!`;
        ev.sounds.push('boss_phase2');
        pushLog(state, `${enemy.name} shifts to Phase 2!`);
        if (fx.has('molten_aegis')) {
          const heal = Math.floor(mods.maxHp * 0.05);
          state.currentHp = Math.min(mods.maxHp, state.currentHp + heal);
          c.lastHealAmount = heal;
          c.lastHealSeq += 1;
          pushLog(state, `❖ Molten Aegis restored +${heal} HP on Phase 2!`);
        }
      }

      if (c.enemyHp <= 0) {
        handleEnemyDefeat(state, enemy, mods, ev, rng, allowAmbush);
        return false;
      }
    } else {
      c.lastDamageDealt = 0;
      c.lastHitCrit = false;
      c.lastHitSpecial = false;
      c.lastHitSeq += 1;
    }
  }

  // 2. Active Companion Pet Skill
  if (state.activePetId || (state.rebirthCount >= 3 && state.secondaryPetId)) {
    const primaryPet = state.activePetId ? PETS_BY_ID[state.activePetId] : null;
    const primaryAwakened = primaryPet ? Boolean(state.awakenedPets?.includes(primaryPet.id)) : false;
    const baseInterval = Math.floor((primaryPet?.companionSkillIntervalMs ?? 5000) * (primaryAwakened ? 0.85 : 1));
    c.petCooldownProgressMs += dtMs;
    let petFires = 0;
    while (c.petCooldownProgressMs >= baseInterval && petFires < 8) {
      petFires += 1;
      c.petCooldownProgressMs -= baseInterval;
      const petsToFire = [state.activePetId];
      if (state.rebirthCount >= 3 && state.secondaryPetId && state.secondaryPetId !== state.activePetId) {
        petsToFire.push(state.secondaryPetId);
      }
      for (const pid of petsToFire) {
        const pet = pid ? PETS_BY_ID[pid] : null;
        if (!pet || !state.ownedPets.includes(pet.id)) continue;
        const power = getCompanionSkillPower(state, pet);
        if (pet.companionSkillKind === 'strike') {
          const petDmg = Math.max(1, Math.floor(power * (1 - enemy.damageReduction / 100)));
          c.enemyHp = Math.max(0, c.enemyHp - petDmg);
          c.lastPetEvent = `${pet.name} (${pet.companionSkillName}): ${petDmg}`;
          c.lastPetEventSeq += 1;
          if (c.enemyHp <= 0) {
            handleEnemyDefeat(state, enemy, mods, ev, rng);
            return false;
          }
        } else if (pet.companionSkillKind === 'hex') {
          const petDmg = Math.max(1, power);
          c.enemyHp = Math.max(0, c.enemyHp - petDmg);
          c.lastPetEvent = `${pet.name} (${pet.companionSkillName}): ${petDmg} (Pierce)`;
          c.lastPetEventSeq += 1;
          if (c.enemyHp <= 0) {
            handleEnemyDefeat(state, enemy, mods, ev, rng);
            return false;
          }
        } else if (pet.companionSkillKind === 'mend') {
          state.currentHp = Math.min(mods.maxHp, state.currentHp + power);
          c.lastHealAmount = power;
          c.lastHealSeq += 1;
          c.lastPetEvent = `${pet.name} (${pet.companionSkillName}): +${power} HP`;
          c.lastPetEventSeq += 1;
        } else if (pet.companionSkillKind === 'aegis') {
          state.currentHp = Math.min(mods.maxHp, state.currentHp + power);
          c.aegisWardActive = true;
          c.lastHealAmount = power;
          c.lastHealSeq += 1;
          c.lastPetEvent = `${pet.name} (${pet.companionSkillName}): +${power} HP & Aegis (-20% next hit)`;
          c.lastPetEventSeq += 1;
        }
      }
    }
  }

  // 3. Enemy Attack Timer (respects Hasted Elite affix & Magic Frost Chill!)
  const isHastedElite = Boolean(c.isEliteWanted && c.eliteAffixes?.includes('hasted'));
  const chillMult = (c.enemyChilledHits ?? 0) > 0 ? 1.2 : 1;
  const weeklySpdMult =
    c.mode === 'weekly_trial' && c.weeklyTrialId
      ? WEEKLY_TRIALS_BY_ID[c.weeklyTrialId]?.enemyIntervalMult ?? 1
      : 1;
  const effEnemyIntervalMs = Math.max(600, Math.round(enemy.attackIntervalMs * (isHastedElite ? 0.75 : 1) * chillMult * weeklySpdMult));
  c.enemyAttackProgressMs += dtMs;
  let enemySwings = 0;
  while (c.enemyAttackProgressMs >= effEnemyIntervalMs && enemySwings < 8) {
    enemySwings += 1;
    c.enemyAttackProgressMs -= effEnemyIntervalMs;
    if ((c.enemyChilledHits ?? 0) > 0) c.enemyChilledHits = 0;
    c.enemyAttackCount += 1;
    drainPrayers(state, 'hit', mods);

    const enrage = c.enemyPhase === 2 ? enemy.phaseTwoEnrageMult ?? 1.25 : 1;
    const isSpecial = Boolean(enemy.special && c.enemyAttackCount % enemy.special.intervalAttacks === 0);
    const eHitChance = calculateHitChance(enemy.accuracy, computePlayerEvasion(state, mods));

    if (enemy.special && (c.enemyAttackCount + 1) % enemy.special.intervalAttacks === 0) {
      c.enemyTelegraph = enemy.special.telegraph;
    } else if (!isSpecial) {
      c.enemyTelegraph = null;
    }

    if (isSpecial || rng() < eHitChance) {
      const fx = mods.uniqueEffects;
      // Phase Drift: 12% dodge non-special hits
      if (!isSpecial && fx.has('phase_drift') && rng() < 0.12) {
        c.lastDamageTaken = 0;
        c.lastEnemyHitWasCrit = false;
        c.lastPlayerHitSeq += 1;
        continue;
      }

      const bossBreakerDr = enemy.isBoss && mods.activeEchoes?.has('echo_boss_breaker') ? 10 : 0;
      const bossSovDr = enemy.isBoss ? (mods.bossDrBonus ?? 0) + (fx.has('molten_aegis') ? 4 : 0) : 0;
      const drCap = enemy.isBoss ? Math.min(74, 70 + bossSovDr) : 70;
      const armorStyleDr = mods.styleDrAdjust?.[enemy.style] ?? 0;
      const effectiveDr = Math.max(-15, Math.min(drCap, mods.damageReduction + tri.drDelta + armorStyleDr + bossBreakerDr + bossSovDr));
      const wtHit = getWorldTierDef(state.worldTier, state.rebirthCount).enemyHitMult;
      const awkHit = c.mode === 'boss' && (state.awakenedBossCharges ?? 0) > 0 ? 1.2 : 1;
      const specMult = isSpecial && enemy.special ? enemy.special.damageMultiplier : 1;
      const specBypass = isSpecial && enemy.special?.bypassDrPct ? enemy.special.bypassDrPct : 0;
      const drAfterBypass = Math.max(-15, effectiveDr - specBypass);
      const variantHitMult = getMonsterVariantStats(c.enemyVariant).hitMult;
      const activeAffixHit = c.mode === 'dungeon' ? getDungeonFloorAffix(c.dungeonId, c.dungeonFloor) : null;
      let raw =
        (isSpecial ? 0.72 + rng() * 0.28 : 0.25 + rng() * 0.75) *
        enemy.maxHit *
        enrage *
        specMult *
        variantHitMult *
        wtHit *
        awkHit *
        (mods.trialEnemyHitMult ?? 1) *
        (activeAffixHit?.enemyHitMult ?? 1);
      if (isSpecial && fx.has('granite_shell')) raw *= 0.75;
      const wasParried = Boolean(isSpecial && c.guardActive);
      if (isSpecial && c.guardActive) {
        c.guardActive = false;
        c.lastCounterSeq = (c.lastCounterSeq ?? 0) + 1;
        raw *= 0.5;
        c.specialCooldownMs = Math.max(0, (c.specialCooldownMs ?? 0) - 2_500);
        gainCombatSurge(state, 25, ev, mods);
        const parryDr = Math.max(0, enemy.damageReduction - 25);
        const counterDmg = Math.max(
          1,
          Math.floor(computePlayerMaxHit(state, mods) * tri.damageMult * 2.0 * (1 - parryDr / 100)),
        );
        c.enemyHp = Math.max(0, c.enemyHp - counterDmg);
        c.enemyAttackProgressMs = Math.max(0, c.enemyAttackProgressMs - 1_500);
        c.enemyChilledHits = 1;
        c.lastCounterBanner = `🛡 PARRIED! ${counterDmg}`;
        ev.sounds.push('guard_clang');
        pushLog(state, `🛡 PARRIED ${enemy.special?.name ?? 'Special'}! (-50% DMG, ${counterDmg} counter-burst & Staggered!)`);
        if (c.enemyHp <= 0) {
          handleEnemyDefeat(state, enemy, mods, ev, rng);
          return false;
        }
      }
      if (c.voidWardActive) {
        raw *= 0.75;
        c.voidWardActive = false;
      }
      if (c.nextEnemyChilled) {
        raw *= 0.5;
        c.nextEnemyChilled = false;
      }
      if (c.aegisWardActive) {
        raw *= 0.8;
        c.aegisWardActive = false;
      }
      if (mods.protectStyles.has(enemy.style)) raw *= 0.55;
      if (c.isEliteWanted && c.eliteAffixes?.includes('voltaic')) {
        c.eliteVoltaicCount = (c.eliteVoltaicCount ?? 0) + 1;
        if (c.eliteVoltaicCount % 3 === 0) {
          raw *= 1.25;
          c.enemyTelegraph = 'Voltaic Surge (+25% DMG)!';
        }
      }
      const enemyCritChance = enemy.critChance ?? 0.05;
      const enemyCritMult = enemy.critMult ?? 1.55;
      const isEnemyCrit = !isSpecial && rng() < enemyCritChance;
      if (isEnemyCrit) raw *= enemyCritMult;
      let dmg = Math.max(1, Math.floor(raw * (1 - drAfterBypass / 100)));

      if (enemy.hazardDamagePct) {
        const unresisted = Math.max(0, 1 - mods.hazardResist / 100);
        dmg += Math.floor(mods.maxHp * (enemy.hazardDamagePct / 100) * unresisted);
      }

      if (c.isEliteWanted && c.eliteAffixes?.includes('vampiric')) {
        c.enemyHp = Math.min(c.enemyMaxHp, c.enemyHp + Math.floor(dmg * 0.1));
      }

      if (isSpecial && !wasParried && enemy.special?.healSelfPct) {
        c.enemyHp = Math.min(c.enemyMaxHp, c.enemyHp + Math.floor(c.enemyMaxHp * (enemy.special.healSelfPct / 100)));
      }
      if (activeAffixHit && activeAffixHit.enemyLifestealPct > 0) {
        c.enemyHp = Math.min(c.enemyMaxHp, c.enemyHp + Math.floor(dmg * (activeAffixHit.enemyLifestealPct / 100)));
      }

      // Pre-hit Auto-Heal (matches Thieving & Agility so reviving at 40% HP in a SAFE fight cannot 1-shot on hit #1)
      if (state.currentHp > 0 && state.currentHp <= mods.maxHp * mods.autoEatThresholdPct) {
        tryAutoEat(state, mods, ev);
      }

      state.currentHp = Math.max(0, state.currentHp - dmg);
      c.lastDamageTaken = dmg;
      c.lastEnemyHitWasCrit = isEnemyCrit;
      c.lastPlayerHitSeq += 1;
      if (isEnemyCrit) {
        pushLog(state, `💥 ${enemy.name} lands a Critical Hit for ${dmg}!`);
      }
      gainCombatSurge(state, 4, ev, mods);

      // Defensive Unique Procs
      if (fx.has('briar_thorns') && enemy.style === 'melee') {
        c.enemyHp = Math.max(0, c.enemyHp - Math.floor(dmg * 0.08));
      }
      if (fx.has('venom_coat')) {
        c.enemyHp = Math.max(0, c.enemyHp - Math.floor(dmg * 0.15));
      }
      if (fx.has('ashen_sovereignty')) {
        c.enemyHp = Math.max(0, c.enemyHp - Math.floor(dmg * 0.2));
      }
      if (fx.has('rift_bastion')) {
        c.enemyHp = Math.max(0, c.enemyHp - Math.floor(dmg * 0.18));
      }
      if (fx.has('magma_nova') && rng() < 0.2) {
        const nova = Math.max(1, Math.floor(computePlayerMaxHit(state, mods) * 0.15));
        c.enemyHp = Math.max(0, c.enemyHp - nova);
      }
      if (fx.has('frostbite_ward') && rng() < 0.2) {
        c.nextEnemyChilled = true;
      }
      if (fx.has('troll_regen') && state.currentHp > 0) {
        state.currentHp = Math.min(mods.maxHp, state.currentHp + Math.floor(mods.maxHp * 0.02));
      }
      if (c.enemyHp <= 0 && state.currentHp > 0) {
        handleEnemyDefeat(state, enemy, mods, ev, rng, allowAmbush);
        return false;
      }

      // Phoenix Ward (Bounty Shop, with legacy Gold Shop fallback): survives a lethal hit at 40% HP (180s / 90s CD)
      const phoenixRank = Math.max(
        state.slayerUpgrades?.slayerPhoenixWard ?? 0,
        state.qolUpgrades?.qol_phoenix_ward ?? 0,
      );
      if (state.currentHp <= 0 && phoenixRank >= 1 && (state.phoenixWardCooldownMs ?? 0) <= 0) {
        state.phoenixWardCooldownMs = phoenixRank >= 2 ? 90_000 : 180_000;
        state.currentHp = Math.max(1, Math.floor(mods.maxHp * 0.4));
        pushLog(state, `🔥 Phoenix Ward saved you at 40% HP! (${phoenixRank >= 2 ? '90s' : '180s'} cooldown)`);
        ev.sounds.push('heal');
        ev.notifications.push({
          title: '🔥 Phoenix Ward Triggered!',
          body: `Survived lethal blow at 40% HP (${phoenixRank >= 2 ? '90s' : '180s'} CD).`,
          tone: 'gold',
          spriteKey: 'item_amulet',
        });
      }

      // Phoenix Tear Pendant: Once per fight revive at 35% HP & deal burn counter
      if (state.currentHp <= 0 && fx.has('ember_revive') && !c.emberReviveUsed) {
        c.emberReviveUsed = true;
        state.currentHp = Math.max(1, Math.floor(mods.maxHp * 0.35));
        const burn = Math.max(1, Math.floor(computePlayerMaxHit(state, mods) * 2));
        c.enemyHp = Math.max(0, c.enemyHp - burn);
        pushLog(state, `🔥 Phoenix Tear revived you at 35% HP and seared ${enemy.name} for ${burn}!`);
        ev.sounds.push('heal');
      }

      // Drowned Grace: Once per enemy survive lethal hit at 25% HP
      if (state.currentHp <= 0 && fx.has('drowned_grace') && !c.drownedGraceUsed) {
        c.drownedGraceUsed = true;
        state.currentHp = Math.max(1, Math.floor(mods.maxHp * 0.25));
        pushLog(state, 'Drowned Grace saved you from a lethal blow!');
        ev.sounds.push('heal');
      }

      // Resolve kill from thorns / revive burn ONLY after player survives (prevents 0-HP soft-lock!)
      if (c.enemyHp <= 0 && state.currentHp > 0) {
        handleEnemyDefeat(state, enemy, mods, ev, rng, allowAmbush);
        return false;
      }

      tryAutoEat(state, mods, ev);

      if (state.currentHp <= 0) {
        if (c.mode === 'weekly_trial') {
          state.currentHp = Math.max(1, Math.floor(mods.maxHp * 0.4));
          ev.logEntries.push({
            category: 'event',
            title: '🏛️ Tower of Trials Ended (Non-Lethal)',
            body: `Fell to ${enemy.name}. Any earned Bronze/Silver rewards are safely banked!`,
            tone: 'gold',
            spriteKey: enemy.spriteKey,
          });
          ev.combatClearedCleanly = true;
          state.activeCombat = null;
          syncBountyHelmForCombat(state, null, ev);
          return false;
        }
        if (c.mode === 'ambush') {
          // Ambushes are strictly non-lethal — never mark Hardcore fallen or increment deaths!
          state.currentHp = Math.max(1, Math.floor(mods.maxHp * 0.35));
          ev.logEntries.push({
            category: 'event',
            title: '⚔ Ambush Ended Safely',
            body: `${enemy.name} withdrew as you caught your breath (non-lethal). Returning to your zone.`,
            tone: 'gold',
            spriteKey: enemy.spriteKey,
          });
          resumeFromAmbush(state, mods, ev);
          return false;
        }
        state.totalDeaths += 1;
        state.killStreak = 0;
        if (state.gameMode === 'hardcore' && !state.hardcoreFallen) {
          state.hardcoreFallen = true;
          state.hardcoreFallenAt = Date.now();
          state.hardcoreFallenBy = enemy.name;
          state.gameMode = 'standard';
          ev.notifications.push({
            title: '🪦 HARDCORE FALLEN',
            body: `Slain by ${enemy.name}. Your hero now continues as a Fallen Hardcore (Standard) save — all progress is kept.`,
            tone: 'crimson',
          });
          ev.logEntries.push({
            category: 'event',
            title: `🪦 Hardcore Fallen — Slain by ${enemy.name}`,
            body: 'Converted to Fallen Hardcore (Standard rules). All progress preserved.',
            tone: 'crimson',
            spriteKey: enemy.spriteKey,
          });
        }
        state.currentHp = Math.max(25, Math.floor(mods.maxHp * 0.4));
        ev.sounds.push('death');
        if (c.mode === 'dungeon' && c.dungeonId) {
          const dg = DUNGEONS_BY_ID[c.dungeonId];
          if (state.dungeonHardcoreRepeat[dg.id]) {
            const cp = state.dungeonCheckpoints[dg.id] ?? 1;
            const enemyNext = buildScaledDungeonEnemy(dg, cp);
            const wtCp = getWorldTierDef(state.worldTier, state.rebirthCount);
            const affixCp = getDungeonFloorAffix(dg.id, cp);
            c.dungeonFloor = cp;
            c.monsterId = enemyNext.id;
            c.enemyVariant = 'normal';
            c.enemyMaxHp = Math.round(getEffectiveMonsterMaxHp(enemyNext, state) * wtCp.enemyHpMult * (mods.trialEnemyHpMult ?? 1) * (affixCp?.enemyHpMult ?? 1));
            c.enemyHp = c.enemyMaxHp;
            c.enemyPhase = 1;
            c.enemyAttackCount = 0;
            c.enemyTelegraph = null;
            c.drownedGraceUsed = false;
            c.emberReviveUsed = false;
            c.nextEnemyChilled = false;
            c.aegisWardActive = false;
            c.dungeonRunBoons = {};
            c.pendingDungeonBoonOffer = null;
            c.pendingDungeonBoonTimerMs = 0;
            c.pendingDungeonBoonFloor = undefined;
            c.respawnTimerMs = 2000;
            autoSwitchEquipmentSetForEnemy(state, enemyNext.style, ev);
            pushLog(state, `Fallen! Hardcore Repeat restarted at Checkpoint F${cp}.`);
            return true;
          }
        }
        state.activeCombat = null;
        syncBountyHelmForCombat(state, null, ev);
        ev.notifications.push({
          title: 'Defeated in Battle',
          body: `You retreated safely from ${enemy.name}. No gear was lost.`,
          tone: 'crimson',
        });
        return true;
      }
    }
  }

  return false;
}

export function getEffectiveUniqueDropChance(
  state: GameState,
  itemId: string,
  baseChance: number,
  mods: ComputedModifiers,
  opts?: { bossId?: string; monsterId?: string; isZoneBoss?: boolean },
): number {
  const item = ITEMS[itemId];
  const isPin = Boolean(item?.isPinnacle || isPinnacleItemId(itemId));
  if (isPin) {
    const isAttunedBoss = Boolean(opts?.bossId && state.attunedBossId && state.attunedBossId === opts.bossId);
    const pinLuck = mods.pinnacleLuckMult * (isAttunedBoss ? 1 : 0.85);
    return Math.min(0.0095, baseChance * pinLuck);
  }
  const maxEff = getUniqueDropCap(item, {
    isBoss: Boolean(opts?.bossId),
    isZoneBoss: Boolean(opts?.isZoneBoss),
  });
  const uniqueCompassMult = 1 + (state.qolUpgrades.qol_unique_compass ?? 0) * 0.1;
  const bestiaryMult = opts?.monsterId
    ? getBestiaryBonuses(state, opts.monsterId, Boolean(opts.bossId), opts.bossId).dropMult
    : 1;
  return Math.min(maxEff, baseChance * mods.dropRateMult * bestiaryMult * uniqueCompassMult);
}
