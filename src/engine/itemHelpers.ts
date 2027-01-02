import { ACTIONS, getActionsForSkill } from '../data/actions';
import { ALL_MONSTERS, COMBAT_ZONES, getWorldTierDef, WORLD_BOSSES } from '../data/combat';
import { ALL_ITEMS, ARMOR_SETS, getArmorStylePenalties, getEquippedSetCounts, getEquipmentStyleTag, getRefinedToolStats, ITEMS, SKILLING_SET_BY_SKILL } from '../data/items';
import { getChestLuckyTriggerChance, LUCKY_DROP_TABLE } from '../data/luckyDropTable';
import { SKILLS } from '../data/skills';
import { EMPOWERABLE_SLOTS, getMaxSlotEmpowerRank, getMaxTotalSlotEmpowerRanks } from '../data/slotEmpower';
import {
  computeModifiers,
  EMBERFORGED_BASE_BOSS,
  EMBERFORGED_BASE_CHEST,
  EMBERFORGED_BASE_CRAFT,
  EMBERFORGED_BASE_MONSTER,
  EMBERFORGED_CATALYST_PER_RANK,
  EMBERFORGED_CRAFT_MW_SCALING,
  EMBERFORGED_HARD_CAP,
  EMBERFORGED_LENS_PER_RANK,
  ETERNAL_RATIO_OF_SHINY,
} from './modifiers';
import { calculateCombatSafety, computePlayerMaxHit, EQUIPMENT_SET_META, getCombatTriangle, getLoadoutCombatStyle, isItemAllowedInSet, isItemStyleMatchForSet } from './combatEngine';
import type {
  ArmorSetId,
  CombatStyle,
  ComputedModifiers,
  EquipmentLoadout,
  EquipmentSetIndex,
  EquipmentSlot,
  GameState,
  ItemDef,
  LoadoutStatPriority,
  MonsterDef,
  NonCombatSkillId,
  SkillId,
  ViewId,
} from '../types/game';

export interface TooltipLine {
  text: string;
  color?: string;
}

export const COMBAT_EQUIP_SLOTS: EquipmentSlot[] = [
  'weapon',
  'offhand',
  'helm',
  'body',
  'legs',
  'ring',
  'ring2',
  'amulet',
  'cape',
];

export { EMPOWERABLE_SLOTS, getMaxSlotEmpowerRank, getMaxTotalSlotEmpowerRanks };

export function getSlotEmpowerCost(currentRank: number): { gold: number; stones: number; crystals: number } {
  const step = Math.max(0, currentRank) + 1;
  return {
    gold: Math.floor(75_000 * Math.pow(step, 2.35)),
    stones: Math.floor(6 + step * 5),
    crystals: step >= 4 ? (step - 3) * 2 : 0,
  };
}

export function scoreItemPower(
  itemId: string | null | undefined,
  preferredStyle: CombatStyle | 'skilling',
  refinement = 0,
  priority: LoadoutStatPriority = 'balanced',
  activeSkillId?: SkillId,
): number {
  if (!itemId) return 0;
  const it = ITEMS[itemId];
  if (!it) return 0;
  const refMult = 1 + refinement * 0.03;
  const s = it.stats ?? {};
  const m = it.modifiers ?? {};
  if (preferredStyle === 'skilling') {
    if (s.toolSkill) {
      const matchBoost = activeSkillId && s.toolSkill === activeSkillId ? 3 : 1;
      const spdW = priority === 'speed' ? 18 : 10;
      const yldW = priority === 'yield' ? 22 : 14;
      const tStats = getRefinedToolStats(it, refinement);
      return (tStats.speedPct * spdW + tStats.yieldPct * yldW) * matchBoost;
    }
    const skillMatchXp = activeSkillId ? (m.skillXpPct?.[activeSkillId] ?? 0) : 0;
    const skillMatchDbl = activeSkillId ? (m.skillDoublingPct?.[activeSkillId] ?? 0) : 0;
    const skillMatchMw = activeSkillId ? (m.skillMasterworkPct?.[activeSkillId] ?? 0) : 0;
    const skillMatchSpd = activeSkillId ? (m.skillIntervalReductionPct?.[activeSkillId] ?? 0) : 0;
    const activeBonus =
      priority === 'active_skill' && activeSkillId
        ? (skillMatchXp + (m.globalXpPct ?? 0)) * 45 +
          (skillMatchDbl + (m.doublingPct ?? 0)) * 48 +
          (skillMatchMw + (m.masterworkPct ?? 0)) * 44 +
          (skillMatchSpd + (m.intervalReductionPct ?? 0)) * 52
        : 0;
    const targetSkillingSet = activeSkillId ? SKILLING_SET_BY_SKILL[activeSkillId as NonCombatSkillId] : undefined;
    const matchingSetBonus =
      targetSkillingSet && it.setId === targetSkillingSet
        ? 5000 + (it.isEternal ? 300 : it.isShiny ? 150 : 0) + refinement * 10
        : 0;
    const xpW = priority === 'xp' ? 42 : 20;
    const dblW = priority === 'yield' ? 38 : 18;
    const presW = priority === 'yield' ? 36 : 18;
    const spdW = priority === 'speed' ? 46 : 22;
    return (
      matchingSetBonus +
      activeBonus +
      (m.globalXpPct ?? 0) * xpW +
      (m.doublingPct ?? 0) * dblW +
      (m.masterworkPct ?? 0) * presW +
      (m.intervalReductionPct ?? 0) * spdW +
      (m.goldPct ?? 0) * 10 +
      (m.dropRatePct ?? 0) * 10 +
      Object.values(m.skillXpPct ?? {}).reduce((a, b) => a + (b ?? 0), 0) * (priority === 'xp' ? 10 : 6) +
      Object.values(m.skillDoublingPct ?? {}).reduce((a, b) => a + (b ?? 0), 0) * (priority === 'yield' ? 12 : 7) +
      Object.values(m.skillIntervalReductionPct ?? {}).reduce((a, b) => a + (b ?? 0), 0) * (priority === 'speed' ? 14 : 7)
    );
  }

  let offense = 0;
  if (preferredStyle === 'melee') {
    offense = (s.attackBonus ?? 0) * 1.1 + (s.strengthBonus ?? 0) * 1.35 + (m.meleeDamagePct ?? 0) * 6;
  } else if (preferredStyle === 'ranged') {
    offense = (s.rangedAttack ?? 0) * 1.15 + (s.rangedStrength ?? 0) * 1.3 + (m.rangedDamagePct ?? 0) * 6;
  } else if (preferredStyle === 'magic') {
    offense = (s.magicAttack ?? 0) * 1.25 + (s.magicDamagePct ?? 0) * 3.8 + (m.magicDamagePct ?? 0) * 6;
  } else {
    offense =
      Math.max(
        (s.attackBonus ?? 0) + (s.strengthBonus ?? 0),
        (s.rangedAttack ?? 0) + (s.rangedStrength ?? 0),
        (s.magicAttack ?? 0) + (s.magicDamagePct ?? 0) * 2.5,
      ) * 1.2;
  }
  if (preferredStyle === 'melee' || preferredStyle === 'ranged' || preferredStyle === 'magic') {
    const pen = getArmorStylePenalties(it, refinement);
    if (pen) {
      const stylePen =
        preferredStyle === 'melee'
          ? pen.meleeAttackPenalty
          : preferredStyle === 'ranged'
            ? pen.rangedAttackPenalty
            : pen.magicAttackPenalty;
      offense += stylePen * 2.5;
    }
  }

  const defense =
    (s.defenceBonus ?? 0) * 0.45 +
    (s.damageReduction ?? 0) * 9 +
    (s.maxHpBonus ?? 0) * 0.25;
  const speedBonus = s.attackIntervalMs ? Math.max(0, (2600 - s.attackIntervalMs) * 0.14) : 0;
  const offMods =
    (m.damagePct ?? 0) * 5.5 +
    (m.bossDamagePct ?? 0) * 3.5 +
    (m.critChancePct ?? 0) * 4.5 +
    (m.critDamagePct ?? 0) * 2 +
    (m.armorPenPct ?? 0) * 1.8 +
    (m.attackSpeedPct ?? 0) * 5.5;
  const defMods =
    (m.lifestealPct ?? 0) * 5 +
    (m.damageReductionPct ?? 0) * 8 +
    (m.maxHpPct ?? 0) * 2.5 +
    (m.evasionPct ?? 0) * 2.5 +
    (m.foodHealingPct ?? 0) * 2;
  const lootMods =
    (m.dropRatePct ?? 0) * 14 +
    (m.goldPct ?? 0) * 10 +
    (m.slayerCoinsPct ?? 0) * 4;
  const effectBonus = it.uniqueEffect ? 24 : 0;

  let weighted = offense + defense + speedBonus + offMods + defMods + effectBonus;
  if (priority === 'dps') {
    weighted = (offense + speedBonus + offMods) * 1.85 + (defense + defMods) * 0.25 + effectBonus * 0.5;
  } else if (priority === 'tank') {
    weighted = (defense + defMods) * 2.4 + (offense + speedBonus + offMods) * 0.35 + effectBonus * 0.5;
  } else if (priority === 'loot') {
    weighted = lootMods * 2.2 + (offense + defense + offMods + defMods) * 0.45 + effectBonus * 0.5;
  } else if (priority === 'xp') {
    weighted = (m.globalXpPct ?? 0) * 28 + (offense + defense + offMods + defMods) * 0.55 + effectBonus * 0.5;
  }

  const rarityBonus = it.isPinnacle ? 120 : it.isEternal ? 80 : it.isShiny ? 25 : it.uniqueDropFrom ? 18 : 0;
  return weighted * refMult + rarityBonus;
}

export type JewelryRole = 'dps' | 'tank' | 'loot' | 'hybrid';

function getJewelryAxes(item: ItemDef): { dps: number; tank: number; loot: number } {
  const s = item.stats ?? {};
  const m = item.modifiers ?? {};
  const dps =
    (s.attackBonus ?? 0) * 1.0 +
    (s.strengthBonus ?? 0) * 1.2 +
    (s.rangedAttack ?? 0) * 1.0 +
    (s.rangedStrength ?? 0) * 1.2 +
    (s.magicAttack ?? 0) * 1.0 +
    (s.magicDamagePct ?? 0) * 3.5 +
    (m.damagePct ?? 0) * 5.5 +
    (m.meleeDamagePct ?? 0) * 5.0 +
    (m.rangedDamagePct ?? 0) * 5.0 +
    (m.magicDamagePct ?? 0) * 5.0 +
    (m.bossDamagePct ?? 0) * 3.5 +
    (m.critChancePct ?? 0) * 4.5 +
    (m.critDamagePct ?? 0) * 2.0 +
    (m.attackSpeedPct ?? 0) * 5.5;
  const tank =
    (s.defenceBonus ?? 0) * 0.6 +
    (s.damageReduction ?? 0) * 9 +
    (s.maxHpBonus ?? 0) * 0.35 +
    (s.hazardResist ?? 0) * 0.5 +
    (m.damageReductionPct ?? 0) * 9 +
    (m.maxHpPct ?? 0) * 3.0 +
    (m.lifestealPct ?? 0) * 5.5 +
    (m.foodHealingPct ?? 0) * 2.0 +
    (m.evasionPct ?? 0) * 2.5;
  const loot =
    (m.dropRatePct ?? 0) * 6.5 +
    (m.goldPct ?? 0) * 5.0 +
    (m.globalXpPct ?? 0) * 5.5 +
    (m.doublingPct ?? 0) * 5.0 +
    (m.slayerCoinsPct ?? 0) * 4.0 +
    (m.masterworkPct ?? 0) * 4.0 +
    (m.petChancePct ?? 0) * 3.5 +
    (m.intervalReductionPct ?? 0) * 4.5;
  return { dps, tank, loot };
}

export function getJewelryRole(item: ItemDef): JewelryRole {
  const { dps, tank, loot } = getJewelryAxes(item);
  const total = dps + tank + loot;
  if (total <= 0) return 'hybrid';
  const max = Math.max(dps, tank, loot);
  const share = max / total;
  if (share < 0.55) return 'hybrid';
  if (max === dps) return 'dps';
  if (max === tank) return 'tank';
  return 'loot';
}

export function getTotalOwnedPool(state: GameState): Set<string> {
  const owned = new Set<string>();
  for (const [id, q] of Object.entries(state.bank)) {
    if (q > 0 && ITEMS[id]) owned.add(id);
  }
  for (const [id, q] of Object.entries(state.inventory ?? {})) {
    if (q > 0 && ITEMS[id]) owned.add(id);
  }
  return owned;
}

export function canWearItem(state: GameState, item: ItemDef): boolean {
  if (!item.levelReq || !item.skillReq) return true;
  return (state.skills[item.skillReq]?.level ?? 1) >= item.levelReq;
}

export const CRAFT_GEAR_SKILLS: ReadonlySet<NonCombatSkillId> = new Set<NonCombatSkillId>([
  'smithing',
  'fletching',
  'crafting',
]);

export interface CraftUpgradeEvaluation {
  isEquippable: boolean;
  isUpgrade: boolean;
  isSidegrade: boolean;
  sidegradeReason?: string;
  isWearable: boolean;
  targetSetIdx: EquipmentSetIndex;
  targetSetLabel: string;
  wornItemId: string | null;
  powerDelta: number;
  comparisonLines: TooltipLine[];
}

export function evaluateCraftUpgrade(state: GameState, itemId: string): CraftUpgradeEvaluation {
  const item = ITEMS[itemId];
  const fallbackIdx = state.activeEquipmentSet;
  if (!item || !item.slot || item.kind === 'potion') {
    return {
      isEquippable: false,
      isUpgrade: false,
      isSidegrade: false,
      isWearable: false,
      targetSetIdx: fallbackIdx,
      targetSetLabel: EQUIPMENT_SET_META[fallbackIdx].label,
      wornItemId: null,
      powerDelta: 0,
      comparisonLines: [],
    };
  }

  const isTool = item.slot === 'toolPickaxe' || item.slot === 'toolHatchet' || item.slot === 'toolRod';
  const unlockedSets = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
  let targetSetIdx: EquipmentSetIndex = fallbackIdx;
  let scoreStyle: CombatStyle | 'skilling' =
    EQUIPMENT_SET_META[fallbackIdx].fixedStyle ?? 'skilling';
  let targetSetLabel = isTool ? 'Tool Slot' : EQUIPMENT_SET_META[fallbackIdx].label;

  if (isTool) {
    scoreStyle = 'skilling';
  } else if (item.isSkillingGear && unlockedSets >= 4) {
    targetSetIdx = 3;
    scoreStyle = 'skilling';
    targetSetLabel = EQUIPMENT_SET_META[3].label;
  } else {
    const tag = getEquipmentStyleTag(item);
    if (tag === 'melee' && unlockedSets > 0) {
      targetSetIdx = 0;
      scoreStyle = 'melee';
      targetSetLabel = EQUIPMENT_SET_META[0].label;
    } else if (tag === 'ranged' && unlockedSets > 1) {
      targetSetIdx = 1;
      scoreStyle = 'ranged';
      targetSetLabel = EQUIPMENT_SET_META[1].label;
    } else if (tag === 'magic' && unlockedSets > 2) {
      targetSetIdx = 2;
      scoreStyle = 'magic';
      targetSetLabel = EQUIPMENT_SET_META[2].label;
    }
  }

  const priority: LoadoutStatPriority =
    state.settings.loadoutPriorities?.[targetSetIdx] ?? (targetSetIdx === 3 ? 'active_skill' : 'balanced');
  const protectEternalPinnacle = state.settings.protectEternalPinnacle !== false;

  const eq = state.equipmentSets[targetSetIdx];
  let wornItemId: string | null = eq[item.slot] ?? null;
  if (item.slot === 'ring') {
    const r1 = eq.ring;
    const r2 = eq.ring2;
    if (!r1) wornItemId = null;
    else if (!r2) wornItemId = null;
    else {
      const s1 = scoreItemPower(r1, scoreStyle, state.itemRefinement[r1] ?? 0, priority);
      const s2 = scoreItemPower(r2, scoreStyle, state.itemRefinement[r2] ?? 0, priority);
      wornItemId = s2 < s1 ? r2 : r1;
    }
  }

  const isWearable = canWearItem(state, item);
  const newPower = scoreItemPower(itemId, scoreStyle, state.itemRefinement[itemId] ?? 0, priority, item.stats?.toolSkill);
  const wornPower = scoreItemPower(
    wornItemId,
    scoreStyle,
    wornItemId ? state.itemRefinement[wornItemId] ?? 0 : 0,
    priority,
    item.stats?.toolSkill,
  );
  const powerDelta = newPower - wornPower;

  // Avoid false-positive upgrades when the exact same item (or its Shiny/Eternal variant) is already equipped
  const wornBase = wornItemId ? wornItemId.replace(/^(eternal_|shiny_)/, '') : null;
  const newBase = itemId.replace(/^(eternal_|shiny_)/, '');
  const sameFamilyEquipped = Boolean(wornBase && wornBase === newBase && wornPower >= newPower - 0.01);

  const wornItem = wornItemId ? ITEMS[wornItemId] : null;
  const blockedByEternalProtection = Boolean(
    protectEternalPinnacle &&
      wornItem &&
      (wornItem.isEternal || wornItem.isPinnacle) &&
      !item.isEternal &&
      !item.isPinnacle,
  );

  const isJewelry = item.slot === 'ring' || item.slot === 'amulet';
  const minMargin = wornItemId ? Math.max(4, wornPower * 0.05) : 0.01;
  let isUpgrade = isWearable && !sameFamilyEquipped && !blockedByEternalProtection && powerDelta >= minMargin;
  let isSidegrade = false;
  let sidegradeReason: string | undefined;

  if (isWearable && !sameFamilyEquipped && !blockedByEternalProtection && isJewelry) {
    // If ring slot 2 is empty, don't flag crafting a weaker starter ring if a strictly stronger unequipped ring is already owned
    if (wornItemId === null && item.slot === 'ring') {
      const pool = Array.from(getTotalOwnedPool(state));
      const equippedIds = new Set([eq.ring, eq.ring2].filter(Boolean));
      for (const ownedId of pool) {
        const owned = ITEMS[ownedId];
        if (!owned || owned.slot !== 'ring' || ownedId === itemId) continue;
        if (equippedIds.has(ownedId) && (state.bank[ownedId] ?? 0) + (state.inventory?.[ownedId] ?? 0) < 2) continue;
        if (!canWearItem(state, owned)) continue;
        const ownedScore = scoreItemPower(ownedId, scoreStyle, state.itemRefinement[ownedId] ?? 0, priority);
        if (ownedScore > newPower + 1) {
          isUpgrade = false;
          isSidegrade = false;
          break;
        }
      }
    } else if (wornItem) {
      const newRole = getJewelryRole(item);
      const wornRole = getJewelryRole(wornItem);
      const newAxes = getJewelryAxes(item);
      const wornAxes = getJewelryAxes(wornItem);
      const dominantAxis = wornRole === 'dps' ? 'dps' : wornRole === 'tank' ? 'tank' : wornRole === 'loot' ? 'loot' : null;
      const preservesDominant = !dominantAxis || newAxes[dominantAxis] >= wornAxes[dominantAxis] * 0.9;
      if (
        priority === 'balanced' &&
        newRole !== wornRole &&
        !preservesDominant &&
        newPower < wornPower * 1.45
      ) {
        isUpgrade = false;
        if (newPower >= wornPower * 0.72) {
          isSidegrade = true;
          sidegradeReason = `Role trade-off (${wornRole.toUpperCase()} → ${newRole.toUpperCase()})`;
        }
      } else if (!isUpgrade && powerDelta > 0 && powerDelta < minMargin) {
        isSidegrade = true;
        sidegradeReason = 'Minor stat difference (+<5% power)';
      }
    }
  } else if (isWearable && !sameFamilyEquipped && !blockedByEternalProtection && wornItemId && powerDelta > 0 && powerDelta < minMargin) {
    isSidegrade = true;
    sidegradeReason = 'Minor stat difference (+<5% power)';
  }

  const comparisonLines = buildItemComparisonLines(itemId, state, targetSetIdx);

  return {
    isEquippable: true,
    isUpgrade,
    isSidegrade,
    sidegradeReason,
    isWearable,
    targetSetIdx,
    targetSetLabel,
    wornItemId,
    powerDelta,
    comparisonLines,
  };
}

export function getCraftableUpgradeSummary(
  state: GameState,
  skillId: NonCombatSkillId,
): {
  count: number;
  actionIds: Set<string>;
  categories: Set<string>;
  evalByActionId: Record<string, CraftUpgradeEvaluation>;
} {
  const actionIds = new Set<string>();
  const categories = new Set<string>();
  const evalByActionId: Record<string, CraftUpgradeEvaluation> = {};
  if (!CRAFT_GEAR_SKILLS.has(skillId)) {
    return { count: 0, actionIds, categories, evalByActionId };
  }
  const skillLv = state.skills[skillId]?.level ?? 1;
  const actions = getActionsForSkill(skillId);
  for (const act of actions) {
    const outId = act.outputs[0]?.itemId;
    if (!outId) continue;
    const ev = evaluateCraftUpgrade(state, outId);
    evalByActionId[act.id] = ev;
    if (!ev.isUpgrade) continue;
    if (skillLv < act.levelReq) continue;
    const hasAllInputs = !act.inputs || act.inputs.every(
      (inp) => ((state.bank[inp.itemId] ?? 0) + (state.inventory?.[inp.itemId] ?? 0)) >= inp.qty,
    );
    if (!hasAllInputs) continue;
    actionIds.add(act.id);
    if (act.category) categories.add(act.category);
  }
  return { count: actionIds.size, actionIds, categories, evalByActionId };
}

export function inferSkillingSetSkill(eq: EquipmentLoadout): SkillId | undefined {
  const counts = getEquippedSetCounts(eq);
  let bestSetId: ArmorSetId | undefined;
  let bestCount = 0;
  for (const [sid, count] of Object.entries(counts)) {
    if (count > bestCount) {
      bestCount = count;
      bestSetId = sid as ArmorSetId;
    }
  }
  if (!bestSetId) return undefined;
  const entry = Object.entries(SKILLING_SET_BY_SKILL).find(([, setId]) => setId === bestSetId);
  return entry ? (entry[0] as NonCombatSkillId) : undefined;
}

function scoreModifierBundleForLoadout(
  m: ItemDef['modifiers'] | undefined,
  style: CombatStyle | 'skilling',
  priority: LoadoutStatPriority,
): number {
  if (!m) return 0;
  const dmgW = priority === 'dps' ? 5.5 : priority === 'tank' ? 1.5 : priority === 'loot' ? 1.5 : 3.2;
  const drW = priority === 'tank' ? 9 : priority === 'dps' ? 1.8 : 4.5;
  const hpW = priority === 'tank' ? 0.45 : priority === 'dps' ? 0.08 : 0.2;
  const lootW = priority === 'loot' ? 6 : 0;
  const xpW = priority === 'xp' ? 6 : 0;
  const styleDmg =
    style === 'melee'
      ? (m.meleeDamagePct ?? 0)
      : style === 'ranged'
        ? (m.rangedDamagePct ?? 0)
        : style === 'magic'
          ? (m.magicDamagePct ?? 0)
          : Math.max(m.meleeDamagePct ?? 0, m.rangedDamagePct ?? 0, m.magicDamagePct ?? 0) * 0.7;
  return (
    ((m.damagePct ?? 0) + styleDmg) * dmgW +
    (m.bossDamagePct ?? 0) * dmgW * 0.55 +
    (m.attackSpeedPct ?? 0) * dmgW * 0.9 +
    (m.critChancePct ?? 0) * dmgW * 1.1 +
    (m.critDamagePct ?? 0) * dmgW * 0.35 +
    (m.accuracyPct ?? 0) * dmgW * 0.45 +
    (m.damageReductionPct ?? 0) * drW +
    (m.evasionPct ?? 0) * drW * 0.35 +
    (m.lifestealPct ?? 0) * drW * 1.15 +
    (m.maxHpFlat ?? 0) * hpW +
    (m.dropRatePct ?? 0) * lootW +
    (m.goldPct ?? 0) * lootW * 0.65 +
    (m.globalXpPct ?? 0) * xpW +
    (m.slayerCoinsPct ?? 0) * lootW * 0.45
  );
}

function isSkillingArmorSetId(sid: ArmorSetId): boolean {
  return (Object.values(SKILLING_SET_BY_SKILL) as ArmorSetId[]).includes(sid);
}

function scoreArmorSetBonuses(
  counts: Partial<Record<ArmorSetId, number>>,
  style: CombatStyle | 'skilling',
  priority: LoadoutStatPriority,
): number {
  if (style === 'skilling') return 0;
  let total = 0;
  for (const [sid, count] of Object.entries(counts) as Array<[ArmorSetId, number]>) {
    const def = ARMOR_SETS[sid];
    if (!def || isSkillingArmorSetId(sid)) continue;
    if (count >= 2) total += scoreModifierBundleForLoadout(def.twoPieceMods, style, priority);
    if (count >= 3) total += scoreModifierBundleForLoadout(def.threePieceMods, style, priority);
    if (count >= 4) {
      total += scoreModifierBundleForLoadout(def.fourPieceMods, style, priority);
      if (def.fourPieceProcId) total += 85;
    }
  }
  return total;
}

function scoreTotalCombatLoadout(
  state: GameState,
  eq: EquipmentLoadout,
  style: CombatStyle | 'skilling',
  priority: LoadoutStatPriority,
  activeSkillId?: SkillId,
): number {
  let sum = 0;
  const twoHanded = Boolean(eq.weapon && ITEMS[eq.weapon]?.twoHanded);
  for (const slot of COMBAT_EQUIP_SLOTS) {
    if (slot === 'offhand' && twoHanded) continue;
    const id = eq[slot];
    if (!id) continue;
    sum += scoreItemPower(id, style, state.itemRefinement[id] ?? 0, priority, activeSkillId);
  }
  return sum + scoreArmorSetBonuses(getEquippedSetCounts(twoHanded ? { ...eq, offhand: null } : eq), style, priority);
}

function inferBestOwnedSkillingSkill(
  state: GameState,
  pool: string[],
  setIdx: EquipmentSetIndex,
  priority: LoadoutStatPriority,
): NonCombatSkillId | undefined {
  let bestSkill: NonCombatSkillId | undefined;
  let bestCount = 0;
  let bestScore = -1;
  for (const [sk, setId] of Object.entries(SKILLING_SET_BY_SKILL) as Array<[NonCombatSkillId, ArmorSetId]>) {
    const bestBySlot = new Map<EquipmentSlot, number>();
    for (const id of pool) {
      const it = ITEMS[id];
      if (!it || !it.slot || it.setId !== setId) continue;
      if (!canWearItem(state, it) || !isItemAllowedInSet(it, setIdx)) continue;
      const sc = scoreItemPower(id, 'skilling', state.itemRefinement[id] ?? 0, priority, sk);
      if (sc > (bestBySlot.get(it.slot) ?? -1)) bestBySlot.set(it.slot, sc);
    }
    const count = bestBySlot.size;
    if (count === 0) continue;
    const total = Array.from(bestBySlot.values()).reduce((a, b) => a + b, 0);
    if (count > bestCount || (count === bestCount && total > bestScore)) {
      bestCount = count;
      bestScore = total;
      bestSkill = sk;
    }
  }
  return bestSkill;
}

function getTrueOwnedQty(state: GameState, eq: EquipmentLoadout, id: string): number {
  const stored = (state.bank[id] ?? 0) + (state.inventory?.[id] ?? 0);
  const wornInThisSet = (eq.ring === id ? 1 : 0) + (eq.ring2 === id ? 1 : 0);
  return Math.max(stored, wornInThisSet);
}

export interface SlotPickerCandidateEval {
  itemPower: number;
  candidatePower: number;
  currentPower: number;
  powerDelta: number;
  pctGain: number | null;
  isUpgrade: boolean;
  isProtectedBlocked: boolean;
}

export function evaluateSlotPickerCandidate(
  state: GameState,
  setIdx: EquipmentSetIndex,
  slot: EquipmentSlot,
  itemId: string,
): SlotPickerCandidateEval {
  const it = ITEMS[itemId];
  const eq = state.equipmentSets[setIdx];
  const meta = EQUIPMENT_SET_META[setIdx];
  const style: CombatStyle | 'skilling' =
    slot.startsWith('tool') ? 'skilling' : meta.fixedStyle ?? 'skilling';
  const priority: LoadoutStatPriority =
    state.settings.loadoutPriorities?.[setIdx] ?? (setIdx === 3 ? 'active_skill' : 'balanced');
  const activeSkillId =
    state.activeTask?.skillId ?? (setIdx === 3 ? inferSkillingSetSkill(eq) : undefined);

  const curId = eq[slot];
  const curItem = curId ? ITEMS[curId] : null;
  const itemPower = scoreItemPower(
    itemId,
    style,
    state.itemRefinement[itemId] ?? 0,
    priority,
    activeSkillId,
  );
  const isDuplicateRing = Boolean(
    (slot === 'ring2' && itemId === eq.ring && getTrueOwnedQty(state, eq, itemId) < 2) ||
      (slot === 'ring' && itemId === eq.ring2 && getTrueOwnedQty(state, eq, itemId) < 2),
  );
  const isProtectedBlocked = Boolean(
    state.settings.protectEternalPinnacle !== false &&
      it &&
      !it.isEternal &&
      !it.isPinnacle &&
      ((curItem?.isEternal || curItem?.isPinnacle) ||
        (slot === 'weapon' &&
          it.twoHanded &&
          eq.offhand &&
          (ITEMS[eq.offhand]?.isEternal || ITEMS[eq.offhand]?.isPinnacle))),
  );

  let currentPower = 0;
  let candidatePower = 0;
  if (style === 'skilling' || !COMBAT_EQUIP_SLOTS.includes(slot)) {
    currentPower = scoreItemPower(
      curId,
      style,
      curId ? state.itemRefinement[curId] ?? 0 : 0,
      priority,
      activeSkillId,
    );
    candidatePower = itemPower;
  } else {
    const nextEq: EquipmentLoadout = { ...eq, [slot]: itemId };
    if (slot === 'weapon' && it?.twoHanded) nextEq.offhand = null;
    if (slot === 'offhand' && eq.weapon && ITEMS[eq.weapon]?.twoHanded) nextEq.weapon = null;
    currentPower = scoreTotalCombatLoadout(state, eq, style, priority, activeSkillId);
    candidatePower = scoreTotalCombatLoadout(state, nextEq, style, priority, activeSkillId);
  }

  const powerDelta = candidatePower - currentPower;
  const pctGain = currentPower > 0 ? Math.round((powerDelta / currentPower) * 100) : null;
  const isUpgrade = Boolean(
    it &&
      canWearItem(state, it) &&
      isItemAllowedInSet(it, setIdx) &&
      !isDuplicateRing &&
      itemId !== curId &&
      powerDelta > 0.01,
  );

  return {
    itemPower,
    candidatePower,
    currentPower,
    powerDelta,
    pctGain,
    isUpgrade,
    isProtectedBlocked,
  };
}

export function getLoadoutUpgrades(
  state: GameState,
  setIdx: EquipmentSetIndex,
  options?: {
    activeSkillId?: SkillId;
    forAutoEquip?: boolean;
    includeTools?: boolean;
    respectExcludedSlots?: boolean;
    protectEternalPinnacle?: boolean;
  },
): {
  count: number;
  bySlot: Partial<Record<EquipmentSlot, string>>;
  skippedLockedSlots: EquipmentSlot[];
  skippedProtectedSlots: EquipmentSlot[];
} {
  const eq = state.equipmentSets[setIdx];
  const meta = EQUIPMENT_SET_META[setIdx];
  const style: CombatStyle | 'skilling' =
    meta.fixedStyle ?? 'skilling';
  const priority: LoadoutStatPriority =
    state.settings.loadoutPriorities?.[setIdx] ?? (setIdx === 3 ? 'active_skill' : 'balanced');
  const isAuto = Boolean(options?.forAutoEquip);
  const pool = Array.from(getTotalOwnedPool(state));
  const activeSkillId =
    options?.activeSkillId ??
    state.activeTask?.skillId ??
    (setIdx === 3 ? (inferSkillingSetSkill(eq) ?? inferBestOwnedSkillingSkill(state, pool, setIdx, priority)) : undefined);
  const respectExcluded = options?.respectExcludedSlots !== false;
  const includeTools = options?.includeTools !== false;
  const protectEternalPinnacle =
    options?.protectEternalPinnacle ?? (state.settings.protectEternalPinnacle !== false);
  const excluded = new Set(respectExcluded ? (state.settings.autoEquipExcludedSlots ?? []) : []);
  const bySlot: Partial<Record<EquipmentSlot, string>> = {};
  const skippedLockedSlots: EquipmentSlot[] = [];
  const skippedProtectedSlots: EquipmentSlot[] = [];
  const ownedQtyFor = (baseEq: EquipmentLoadout, id: string) => getTrueOwnedQty(state, baseEq, id);

  const pickBestForSlot = (
    slot: EquipmentSlot,
    baseEq: EquipmentLoadout,
    slotStyle: CombatStyle | 'skilling',
    forcedSetId?: ArmorSetId,
    skipSetWeaponBonus = false,
    ignoreProtection = false,
    handFilter?: '1h' | '2h',
  ): string | null => {
    const curId = baseEq[slot];
    const curItem = curId ? ITEMS[curId] : null;
    const curIsProtected =
      !ignoreProtection &&
      protectEternalPinnacle &&
      Boolean(curItem?.isEternal || curItem?.isPinnacle);
    const curScore = handFilter
      ? -1
      : scoreItemPower(
          curId,
          slotStyle,
          curId ? state.itemRefinement[curId] ?? 0 : 0,
          priority,
          activeSkillId,
        );
    let bestId: string | null = null;
    let bestScore = forcedSetId || handFilter ? -1 : curScore;

    for (const id of pool) {
      const it = ITEMS[id];
      if (!it || !it.slot) continue;
      const slotMatch = it.slot === slot || (slot === 'ring2' && it.slot === 'ring');
      if (!slotMatch) continue;
      if (it.kind === 'potion') continue;
      if (slot === 'weapon' && handFilter === '1h' && it.twoHanded) continue;
      if (slot === 'weapon' && handFilter === '2h' && !it.twoHanded) continue;
      if (forcedSetId && it.setId !== forcedSetId) continue;
      if (curIsProtected && !it.isEternal && !it.isPinnacle) continue;
      if (!forcedSetId && !handFilter && id === curId) continue;
      if (slot === 'ring2' && id === baseEq.ring && ownedQtyFor(baseEq, id) < 2) continue;
      if (slot === 'ring' && id === baseEq.ring2 && ownedQtyFor(baseEq, id) < 2) continue;
      if (!canWearItem(state, it)) continue;
      if (!isItemStyleMatchForSet(it, setIdx)) continue;
      let sc = scoreItemPower(id, slotStyle, state.itemRefinement[id] ?? 0, priority, activeSkillId);
      if (skipSetWeaponBonus && slot === 'weapon' && slotStyle === 'skilling' && it.setId && activeSkillId) {
        const targetSkSet = SKILLING_SET_BY_SKILL[activeSkillId as NonCombatSkillId];
        if (targetSkSet && it.setId === targetSkSet) {
          sc -= 5000 + (it.isEternal ? 300 : it.isShiny ? 150 : 0) + (state.itemRefinement[id] ?? 0) * 10;
        }
      }
      if (forcedSetId) {
        if (sc > bestScore) {
          bestScore = sc;
          bestId = id;
        }
        continue;
      }
      if (!curId) {
        if (sc > bestScore + 0.01) {
          bestScore = sc;
          bestId = id;
        }
        continue;
      }
      const isJewelrySlot = slot === 'ring' || slot === 'ring2' || slot === 'amulet';
      let requiredMinFromCur = curScore + (isAuto ? Math.max(0.5, curScore * 0.01) : 0.01);
      if (isAuto && isJewelrySlot && priority === 'balanced' && curItem) {
        const curRole = getJewelryRole(curItem);
        const candRole = getJewelryRole(it);
        const curAxes = getJewelryAxes(curItem);
        const candAxes = getJewelryAxes(it);
        const domAxis = curRole === 'dps' ? 'dps' : curRole === 'tank' ? 'tank' : curRole === 'loot' ? 'loot' : null;
        const preservesDom = !domAxis || candAxes[domAxis] >= curAxes[domAxis] * 0.9;
        if (curRole !== candRole && !preservesDom) {
          requiredMinFromCur = Math.max(requiredMinFromCur, curScore * 1.1);
        }
      }
      if (sc > requiredMinFromCur && sc > bestScore) {
        bestScore = sc;
        bestId = id;
      }
    }
    return bestId;
  };

  // Track slots skipped by lock or ∞ Eternal/Pinnacle protection so UI/toasts can explain clearly
  const diagnosticSlots: EquipmentSlot[] = includeTools
    ? [...COMBAT_EQUIP_SLOTS, 'toolPickaxe', 'toolHatchet', 'toolRod']
    : [...COMBAT_EQUIP_SLOTS];
  for (const slot of diagnosticSlots) {
    const slotStyle: CombatStyle | 'skilling' = slot.startsWith('tool') ? 'skilling' : style;
    const curId = eq[slot];
    const curItem = curId ? ITEMS[curId] : null;
    if (excluded.has(slot)) {
      if (pickBestForSlot(slot, eq, slotStyle, undefined, false, false)) {
        skippedLockedSlots.push(slot);
      }
      continue;
    }
    if (protectEternalPinnacle && (curItem?.isEternal || curItem?.isPinnacle)) {
      if (pickBestForSlot(slot, eq, slotStyle, undefined, false, true)) {
        skippedProtectedSlots.push(slot);
      }
    }
  }

  if (style === 'skilling') {
    const working: EquipmentLoadout = { ...eq };
    const nonWeaponSlots = COMBAT_EQUIP_SLOTS.filter((s) => s !== 'weapon');
    for (const slot of nonWeaponSlots) {
      if (excluded.has(slot)) continue;
      const cand = pickBestForSlot(slot, working, 'skilling');
      if (cand) working[slot] = cand;
    }
    const targetSkSet = activeSkillId ? SKILLING_SET_BY_SKILL[activeSkillId as NonCombatSkillId] : undefined;
    const armorSetCount = targetSkSet
      ? nonWeaponSlots.filter((s) => {
          const id = working[s];
          return id && ITEMS[id]?.setId === targetSkSet;
        }).length
      : 0;
    if (!excluded.has('weapon')) {
      // Once 4 armor/offhand slots already fulfill the 4-piece skilling set bonus, let utility weapons (e.g. Sovereign Scepter) win!
      const cand = pickBestForSlot('weapon', working, 'skilling', undefined, armorSetCount >= 4);
      if (cand) working.weapon = cand;
    }
    for (const slot of COMBAT_EQUIP_SLOTS) {
      if (working[slot] !== eq[slot] && working[slot]) {
        bySlot[slot] = working[slot]!;
      }
    }
  } else {
    // Combat holistic evaluation: compares raw best, 1H+Offhand vs 2H, owned 2+/3+/4+ sets, keep-current-set + upgrades, and greedy ascent!
    const sanitize2H = (l: EquipmentLoadout): EquipmentLoadout =>
      l.weapon && ITEMS[l.weapon]?.twoHanded ? { ...l, offhand: null } : l;
    const offhandLockedOrProtected =
      excluded.has('offhand') ||
      (protectEternalPinnacle &&
        Boolean(eq.offhand && (ITEMS[eq.offhand]?.isEternal || ITEMS[eq.offhand]?.isPinnacle)));

    const baseTotal = scoreTotalCombatLoadout(state, eq, style, priority, activeSkillId);
    const rawCand: EquipmentLoadout = { ...eq };
    for (const slot of COMBAT_EQUIP_SLOTS) {
      if (excluded.has(slot)) continue;
      if (slot === 'offhand' && rawCand.weapon && ITEMS[rawCand.weapon]?.twoHanded) continue;
      const cand = pickBestForSlot(slot, rawCand, style);
      if (cand) {
        rawCand[slot] = cand;
        if (slot === 'weapon' && ITEMS[cand]?.twoHanded) rawCand.offhand = null;
      }
    }

    const candidates: EquipmentLoadout[] = [sanitize2H(rawCand)];

    // Explicit 1H + Off-Hand vs 2H comparison so Equip Best picks whichever setup truly wins!
    if (!excluded.has('weapon')) {
      const baseNonWep: EquipmentLoadout = { ...rawCand, weapon: eq.weapon, offhand: eq.offhand };
      const best1H = pickBestForSlot('weapon', baseNonWep, style, undefined, false, false, '1h');
      if (best1H) {
        const cand1H: EquipmentLoadout = { ...baseNonWep, weapon: best1H };
        if (!excluded.has('offhand')) {
          const bestOff = pickBestForSlot('offhand', cand1H, style);
          if (bestOff) cand1H.offhand = bestOff;
        }
        candidates.push(cand1H);
      }
      if (!offhandLockedOrProtected) {
        const best2H = pickBestForSlot('weapon', baseNonWep, style, undefined, false, false, '2h');
        if (best2H) {
          candidates.push({ ...baseNonWep, weapon: best2H, offhand: null });
        }
      }
    }

    // Preserve any currently worn 2+/3+/4+ combat set while freely upgrading non-set slots (weapon, cape, rings, amulet)
    const curSetCounts = getEquippedSetCounts(eq);
    for (const [curSid, curCnt] of Object.entries(curSetCounts) as Array<[ArmorSetId, number]>) {
      if (curCnt < 2 || !ARMOR_SETS[curSid] || isSkillingArmorSetId(curSid)) continue;
      const keepEq: EquipmentLoadout = { ...eq };
      for (const slot of COMBAT_EQUIP_SLOTS) {
        if (excluded.has(slot)) continue;
        if (slot === 'offhand' && keepEq.weapon && ITEMS[keepEq.weapon]?.twoHanded) continue;
        const curId = keepEq[slot];
        const curItem = curId ? ITEMS[curId] : null;
        if (protectEternalPinnacle && (curItem?.isEternal || curItem?.isPinnacle)) continue;
        if (curItem?.setId === curSid) {
          const betterSame = pickBestForSlot(slot, keepEq, style, curSid);
          if (betterSame) keepEq[slot] = betterSame;
        } else {
          const better = pickBestForSlot(slot, keepEq, style);
          if (better) keepEq[slot] = better;
        }
        if (slot === 'weapon' && keepEq.weapon && ITEMS[keepEq.weapon]?.twoHanded) {
          keepEq.offhand = null;
        }
      }
      if (keepEq.ring && keepEq.ring === keepEq.ring2 && ownedQtyFor(eq, keepEq.ring) < 2) {
        keepEq.ring2 = eq.ring2 !== keepEq.ring ? eq.ring2 : null;
      }
      candidates.push(sanitize2H(keepEq));
    }

    // Collect owned combat sets with >= 2 wearable slots in pool
    const setSlotsOwned = new Map<ArmorSetId, Set<EquipmentSlot>>();
    for (const id of pool) {
      const it = ITEMS[id];
      if (!it || !it.slot || !it.setId || !ARMOR_SETS[it.setId] || isSkillingArmorSetId(it.setId)) continue;
      if (!COMBAT_EQUIP_SLOTS.includes(it.slot)) continue;
      if (!canWearItem(state, it) || !isItemStyleMatchForSet(it, setIdx)) continue;
      if (!setSlotsOwned.has(it.setId)) setSlotsOwned.set(it.setId, new Set());
      setSlotsOwned.get(it.setId)!.add(it.slot);
    }
    for (const [sid, slots] of setSlotsOwned.entries()) {
      if (slots.size < 2) continue;
      const setEq: EquipmentLoadout = { ...rawCand };
      for (const slot of slots) {
        if (excluded.has(slot)) continue;
        if (slot === 'offhand' && setEq.weapon && ITEMS[setEq.weapon]?.twoHanded) continue;
        const curId = setEq[slot];
        const curItem = curId ? ITEMS[curId] : null;
        if (protectEternalPinnacle && (curItem?.isEternal || curItem?.isPinnacle)) continue;
        const bestSetPiece = pickBestForSlot(slot, setEq, style, sid);
        if (bestSetPiece) {
          setEq[slot] = bestSetPiece;
          if (slot === 'weapon' && ITEMS[bestSetPiece]?.twoHanded) setEq.offhand = null;
        }
      }
      // Re-check jewelry/weapon ring duplicate safety
      if (setEq.ring && setEq.ring === setEq.ring2 && ownedQtyFor(eq, setEq.ring) < 2) {
        setEq.ring2 = eq.ring2 !== setEq.ring ? eq.ring2 : null;
      }
      candidates.push(sanitize2H(setEq));
    }

    // Greedy single-slot refinement over eq (protects current set when swapping 1 marginal piece)
    const greedy: EquipmentLoadout = { ...eq };
    let greedyTotal = baseTotal;
    for (const slot of COMBAT_EQUIP_SLOTS) {
      if (excluded.has(slot)) continue;
      if (slot === 'offhand' && greedy.weapon && ITEMS[greedy.weapon]?.twoHanded) continue;
      const curId = greedy[slot];
      const curItem = curId ? ITEMS[curId] : null;
      if (protectEternalPinnacle && (curItem?.isEternal || curItem?.isPinnacle)) continue;
      const minDelta = isAuto ? Math.max(0.5, greedyTotal * 0.005) : 0.01;
      let bestItem: string | null = null;
      let bestTotal = greedyTotal;
      for (const id of pool) {
        const it = ITEMS[id];
        if (!it || !it.slot) continue;
        const slotMatch = it.slot === slot || (slot === 'ring2' && it.slot === 'ring');
        if (!slotMatch || it.kind === 'potion' || id === curId) continue;
        if (slot === 'weapon' && it.twoHanded && offhandLockedOrProtected) continue;
        if (slot === 'ring2' && id === greedy.ring && ownedQtyFor(greedy, id) < 2) continue;
        if (slot === 'ring' && id === greedy.ring2 && ownedQtyFor(greedy, id) < 2) continue;
        if (!canWearItem(state, it) || !isItemStyleMatchForSet(it, setIdx)) continue;
        const trialEq: EquipmentLoadout = { ...greedy, [slot]: id };
        if (slot === 'weapon' && it.twoHanded) trialEq.offhand = null;
        const nextTotal = scoreTotalCombatLoadout(state, trialEq, style, priority, activeSkillId);
        if (nextTotal > bestTotal + minDelta && nextTotal > bestTotal) {
          bestTotal = nextTotal;
          bestItem = id;
        }
      }
      if (bestItem) {
        greedy[slot] = bestItem;
        if (slot === 'weapon' && ITEMS[bestItem]?.twoHanded) greedy.offhand = null;
        greedyTotal = bestTotal;
      }
    }
    candidates.push(sanitize2H(greedy));

    let winner: EquipmentLoadout = eq;
    let bestTotal = baseTotal;
    for (const candRaw of candidates) {
      const cand = sanitize2H(candRaw);
      const changedSlots = COMBAT_EQUIP_SLOTS.filter((s) => cand[s] !== eq[s]);
      if (changedSlots.length === 0) continue;
      const candTotal = scoreTotalCombatLoadout(state, cand, style, priority, activeSkillId);
      const filledChanged = changedSlots.filter((s) => Boolean(eq[s]));
      const requiredMargin =
        !isAuto || filledChanged.length === 0 ? 0.01 : Math.max(0.5, baseTotal * 0.005);
      if (candTotal > baseTotal + requiredMargin && candTotal > bestTotal) {
        bestTotal = candTotal;
        winner = cand;
      }
    }

    for (const slot of COMBAT_EQUIP_SLOTS) {
      if (winner[slot] !== eq[slot] && winner[slot]) {
        bySlot[slot] = winner[slot]!;
      }
    }
  }

  if (includeTools) {
    for (const slot of ['toolPickaxe', 'toolHatchet', 'toolRod'] as EquipmentSlot[]) {
      if (excluded.has(slot)) continue;
      const cand = pickBestForSlot(slot, eq, 'skilling');
      if (cand) bySlot[slot] = cand;
    }
  }

  return { count: Object.keys(bySlot).length, bySlot, skippedLockedSlots, skippedProtectedSlots };
}

export function applyBestGearToLoadout(
  state: GameState,
  setIdx: EquipmentSetIndex,
  options?: {
    activeSkillId?: SkillId;
    includeTools?: boolean;
    respectExcludedSlots?: boolean;
    forAutoEquip?: boolean;
  },
): Array<{ slot: EquipmentSlot; itemId: string; itemName: string }> {
  const unlockedSets = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
  if (setIdx >= unlockedSets) return [];
  const includeTools = options?.includeTools !== false;
  const { bySlot } = getLoadoutUpgrades(state, setIdx, {
    activeSkillId: options?.activeSkillId,
    includeTools,
    respectExcludedSlots: options?.respectExcludedSlots,
    forAutoEquip: options?.forAutoEquip,
  });
  const eq = state.equipmentSets[setIdx];
  const orderedSlots: EquipmentSlot[] = includeTools
    ? [...COMBAT_EQUIP_SLOTS, 'toolPickaxe', 'toolHatchet', 'toolRod']
    : [...COMBAT_EQUIP_SLOTS];
  const applied: Array<{ slot: EquipmentSlot; itemId: string; itemName: string }> = [];

  for (const slot of orderedSlots) {
    const bestId = bySlot[slot];
    if (!bestId) continue;
    const nextItem = ITEMS[bestId];
    if (!nextItem) continue;
    if (eq[slot] === bestId) continue;
    if (slot === 'ring2' && eq.ring === bestId && getTrueOwnedQty(state, eq, bestId) < 2) {
      continue;
    }
    if (slot === 'ring' && eq.ring2 === bestId && getTrueOwnedQty(state, eq, bestId) < 2) {
      continue;
    }
    if (slot === 'offhand' && eq.weapon && ITEMS[eq.weapon]?.twoHanded) {
      continue;
    }
    eq[slot] = bestId;
    if (slot === 'weapon' && nextItem.twoHanded) {
      eq.offhand = null;
    }
    if (slot.startsWith('tool') && state.settings.syncToolsAcrossLoadouts !== false) {
      for (const s of state.equipmentSets) s[slot] = bestId;
    }
    applied.push({ slot, itemId: bestId, itemName: nextItem.name });
  }

  if (applied.length > 0 && setIdx === state.activeEquipmentSet) {
    state.combatStyle = getLoadoutCombatStyle(eq, setIdx);
  }
  return applied;
}

export function runAutoEquipBestSweep(state: GameState): string[] {
  if ((state.qolUpgrades.qol_auto_equip_best ?? 0) < 1) return [];
  if (state.autoEquipBestGearEnabled === false) return [];
  const unlockedSets = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
  const hasWardrobe =
    (state.qolUpgrades.qol_auto_skilling_gear ?? 0) >= 1 &&
    state.autoEquipSkillingGearEnabled !== false &&
    unlockedSets >= 4;
  const candidateSets: EquipmentSetIndex[] =
    state.activeTask && unlockedSets >= 4 && !hasWardrobe ? [0, 1, 2, 3] : [0, 1, 2];
  const upgradesApplied: string[] = [];

  for (const sIdx of candidateSets) {
    if (sIdx >= unlockedSets) continue;
    const applied = applyBestGearToLoadout(state, sIdx, {
      includeTools: false,
      respectExcludedSlots: true,
      forAutoEquip: true,
      activeSkillId: sIdx === 3 ? state.activeTask?.skillId : undefined,
    });
    for (const entry of applied) {
      upgradesApplied.push(`Set #${sIdx + 1} ${entry.slot}: ${entry.itemName}`);
    }
  }
  return upgradesApplied;
}

export function buildItemComparisonLines(
  itemId: string,
  state: GameState,
  targetSetIdx?: EquipmentSetIndex,
): TooltipLine[] {
  const it = ITEMS[itemId];
  if (!it || !it.slot || it.kind === 'potion') return [];
  const idx = targetSetIdx ?? state.activeEquipmentSet;
  const eq = state.equipmentSets[idx];

  let targetSlot: EquipmentSlot = it.slot;
  let wornId: string | null = eq[it.slot] ?? null;
  let slotLabel = it.slot.toUpperCase();
  if (it.slot === 'ring') {
    const r1 = eq.ring;
    const r2 = eq.ring2;
    const style = EQUIPMENT_SET_META[idx].fixedStyle ?? state.combatStyle;
    const s1 = scoreItemPower(r1, style, r1 ? state.itemRefinement[r1] ?? 0 : 0);
    const s2 = scoreItemPower(r2, style, r2 ? state.itemRefinement[r2] ?? 0 : 0);
    if (!r1) {
      targetSlot = 'ring';
      wornId = null;
      slotLabel = 'RING 1 (empty)';
    } else if (!r2) {
      targetSlot = 'ring2';
      wornId = null;
      slotLabel = 'RING 2 (empty)';
    } else if (s2 < s1) {
      targetSlot = 'ring2';
      wornId = r2;
      slotLabel = `RING 2 (${ITEMS[r2]?.name ?? r2})`;
    } else {
      targetSlot = 'ring';
      wornId = r1;
      slotLabel = `RING 1 (${ITEMS[r1]?.name ?? r1})`;
    }
  } else if (wornId) {
    slotLabel = `${it.slot.toUpperCase()} (${ITEMS[wornId]?.name ?? wornId})`;
  } else {
    slotLabel = `${it.slot.toUpperCase()} (empty)`;
  }

  if (wornId === itemId) {
    return [{ text: '✓ Currently equipped in this slot', color: '#7ceab0' }];
  }

  const worn = wornId ? ITEMS[wornId] : null;
  const refA = state.itemRefinement[itemId] ?? 0;
  const refB = wornId ? state.itemRefinement[wornId] ?? 0 : 0;
  const lines: TooltipLine[] = [{ text: `vs ${slotLabel}`, color: '#9aa7bd' }];

  const sA = it.stats ?? {};
  const sB = worn?.stats ?? {};
  const offA = 1 + refA * 0.025;
  const offB = 1 + refB * 0.025;
  const defA = 1 + refA * 0.04;
  const defB = 1 + refB * 0.04;

  const pushDiff = (label: string, a: number, b: number, suffix = '', lowerBetter = false) => {
    if (a === 0 && b === 0) return;
    const d = Math.round((a - b) * 10) / 10;
    if (Math.abs(d) < 0.1) return;
    const good = lowerBetter ? d < 0 : d > 0;
    const sign = d > 0 ? '+' : '';
    lines.push({
      text: `${label}: ${sign}${d}${suffix} ${good ? '▲' : '▼'}`,
      color: good ? '#5ce09d' : '#ff7c8a',
    });
  };

  if (sA.toolSkill || sB.toolSkill) {
    const tA = getRefinedToolStats(it, refA);
    const tB = getRefinedToolStats(worn, refB);
    pushDiff('Tool Speed', tA.speedPct, tB.speedPct, '%');
    pushDiff('Double Yield', tA.yieldPct, tB.yieldPct, '%');
  } else {
    pushDiff('ATK', Math.floor((sA.attackBonus ?? 0) * offA), Math.floor((sB.attackBonus ?? 0) * offB));
    pushDiff('STR', Math.floor((sA.strengthBonus ?? 0) * offA), Math.floor((sB.strengthBonus ?? 0) * offB));
    pushDiff('R.ATK', Math.floor((sA.rangedAttack ?? 0) * offA), Math.floor((sB.rangedAttack ?? 0) * offB));
    pushDiff('R.STR', Math.floor((sA.rangedStrength ?? 0) * offA), Math.floor((sB.rangedStrength ?? 0) * offB));
    pushDiff('M.ATK', Math.floor((sA.magicAttack ?? 0) * offA), Math.floor((sB.magicAttack ?? 0) * offB));
    pushDiff('M.DMG', Math.floor((sA.magicDamagePct ?? 0) * offA), Math.floor((sB.magicDamagePct ?? 0) * offB), '%');
    pushDiff('DEF', Math.floor((sA.defenceBonus ?? 0) * defA), Math.floor((sB.defenceBonus ?? 0) * defB));
    pushDiff('DR', Math.round(((sA.damageReduction ?? 0) + (sA.damageReduction ? refA * 0.12 : 0)) * 10) / 10, Math.round(((sB.damageReduction ?? 0) + (sB.damageReduction ? refB * 0.12 : 0)) * 10) / 10, '%');
    pushDiff('HP', Math.floor((sA.maxHpBonus ?? 0) * defA), Math.floor((sB.maxHpBonus ?? 0) * defB));
    if (sA.attackIntervalMs || sB.attackIntervalMs) {
      const a = (sA.attackIntervalMs ?? 2400) / 1000;
      const b = (sB.attackIntervalMs ?? 2400) / 1000;
      pushDiff('Interval', Math.round(a * 100) / 100, Math.round(b * 100) / 100, 's', true);
    }
    const mA = it.modifiers ?? {};
    const mB = worn?.modifiers ?? {};
    pushDiff('DMG%', mA.damagePct ?? 0, mB.damagePct ?? 0, '%');
    pushDiff('Crit', mA.critChancePct ?? 0, mB.critChancePct ?? 0, '%');
    pushDiff('ASPD', mA.attackSpeedPct ?? 0, mB.attackSpeedPct ?? 0, '%');
    pushDiff('LS', mA.lifestealPct ?? 0, mB.lifestealPct ?? 0, '%');
    pushDiff('Gold', mA.goldPct ?? 0, mB.goldPct ?? 0, '%');
    pushDiff('Drop', mA.dropRatePct ?? 0, mB.dropRatePct ?? 0, '%');
    pushDiff('XP', mA.globalXpPct ?? 0, mB.globalXpPct ?? 0, '%');
  }

  if (lines.length === 1) {
    lines.push({ text: 'Identical base stats', color: '#9aa7bd' });
  }
  // Set-break / set-activation warnings when swapping into targetSlot
  const beforeCounts = getEquippedSetCounts(eq);
  const afterEq: EquipmentLoadout = { ...eq, [targetSlot]: itemId };
  const afterCounts = getEquippedSetCounts(afterEq);
  if (worn?.setId && worn.setId !== it.setId && ARMOR_SETS[worn.setId]) {
    const prev = beforeCounts[worn.setId] ?? 0;
    const next = afterCounts[worn.setId] ?? 0;
    const dropped = [4, 3, 2].filter((t) => prev >= t && next < t);
    if (dropped.length > 0) {
      lines.push({
        text: `⚠ Breaks ${ARMOR_SETS[worn.setId].name} ${dropped.map((t) => `${t}-pc`).join(' & ')} bonus! (${prev}/4 → ${next}/4)`,
        color: '#f0b86c',
      });
    }
  }
  if (it.setId && ARMOR_SETS[it.setId]) {
    const prev = beforeCounts[it.setId] ?? 0;
    const next = afterCounts[it.setId] ?? 0;
    const gained = [2, 3, 4].filter((t) => prev < t && next >= t);
    if (gained.length > 0) {
      lines.push({
        text: `✦ Activates ${ARMOR_SETS[it.setId].name} ${gained.map((t) => `${t}-pc`).join(' & ')} bonus! (${prev}/4 → ${next}/4)`,
        color: '#5ce09d',
      });
    }
  }
  const styleTag = getEquipmentStyleTag(it);
  if (styleTag && !isItemStyleMatchForSet(it, idx)) {
    lines.push({ text: `⚠ Off-style for Set #${idx + 1} (${EQUIPMENT_SET_META[idx].label}) — armor penalties apply`, color: '#f0b86c' });
  }
  return lines;
}

export function autoEquipSkillingSetForSkill(
  state: GameState,
  skillId: NonCombatSkillId,
): {
  swappedSlots: EquipmentSlot[];
  setId: ArmorSetId | null;
  setName: string | null;
  setPiecesEquipped: number;
} {
  const eq = state.equipmentSets[3];
  const pool = getTotalOwnedPool(state);
  for (const wornId of Object.values(eq)) {
    if (wornId && ITEMS[wornId]) pool.add(wornId);
  }
  const excluded = new Set(state.settings.autoEquipExcludedSlots ?? []);
  const protectEternalPinnacle = state.settings.protectEternalPinnacle !== false;
  const targetSetId = SKILLING_SET_BY_SKILL[skillId] ?? null;
  const swappedSlots: EquipmentSlot[] = [];

  const variantRank = (item: ItemDef): number =>
    item.isPinnacle ? 3 : item.isEternal ? 2 : item.isShiny ? 1 : 0;
  const getTotalCopies = (id: string): number =>
    (state.bank[id] ?? 0) + (state.inventory?.[id] ?? 0);

  // Step A: Outfit slots prioritize matching skilling set (Eternal > Emberforged > Normal > Refinement)
  const outfitSlots: EquipmentSlot[] = ['helm', 'body', 'legs', 'offhand'];
  for (const slot of outfitSlots) {
    if (excluded.has(slot)) continue;
    const curId = eq[slot];
    const curItem = curId ? ITEMS[curId] : null;
    const curIsProtected =
      protectEternalPinnacle && Boolean(curItem?.isEternal || curItem?.isPinnacle);
    let bestId: string | null = null;
    if (targetSetId) {
      const setMatches: string[] = [];
      for (const id of pool) {
        const it = ITEMS[id];
        if (!it || it.slot !== slot || it.setId !== targetSetId) continue;
        if (!canWearItem(state, it) || !isItemAllowedInSet(it, 3)) continue;
        setMatches.push(id);
      }
      if (setMatches.length > 0) {
        setMatches.sort((a, b) => {
          const vDiff = variantRank(ITEMS[b]) - variantRank(ITEMS[a]);
          if (vDiff !== 0) return vDiff;
          return (state.itemRefinement[b] ?? 0) - (state.itemRefinement[a] ?? 0);
        });
        bestId = setMatches[0];
      }
    }
    if (!bestId) {
      let bestScore = scoreItemPower(
        curId,
        'skilling',
        curId ? state.itemRefinement[curId] ?? 0 : 0,
        'active_skill',
        skillId,
      );
      for (const id of pool) {
        const it = ITEMS[id];
        if (!it || it.slot !== slot || it.kind === 'potion') continue;
        if (!canWearItem(state, it) || !isItemAllowedInSet(it, 3)) continue;
        if (curIsProtected && !it.isEternal && !it.isPinnacle) continue;
        const sc = scoreItemPower(id, 'skilling', state.itemRefinement[id] ?? 0, 'active_skill', skillId);
        if (sc > bestScore + 0.5) {
          bestScore = sc;
          bestId = id;
        }
      }
    }
    if (bestId && eq[slot] !== bestId) {
      eq[slot] = bestId;
      swappedSlots.push(slot);
    }
  }

  // Step B: Cape, Amulet, Rings, Weapon pick best active-skill utility gear allowed in Set #4
  // (For Weapon, if the target skilling set is under 4 pieces, prioritize completing the 4-pc bonus first!)
  const utilitySlots: EquipmentSlot[] = ['cape', 'amulet', 'ring', 'ring2', 'weapon'];
  for (const slot of utilitySlots) {
    if (excluded.has(slot)) continue;
    const curId = eq[slot];
    const curItem = curId ? ITEMS[curId] : null;
    const curSetCount = targetSetId ? (getEquippedSetCounts(eq)[targetSetId] ?? 0) : 0;
    const curMatchesSetWithoutSelf =
      targetSetId && curItem?.setId === targetSetId ? Math.max(0, curSetCount - 1) : curSetCount;
    const weaponNeedsSetCompletion = slot === 'weapon' && Boolean(targetSetId) && curMatchesSetWithoutSelf < 4;

    const scoreCandidate = (id: string | null | undefined): number => {
      if (!id) return 0;
      const it = ITEMS[id];
      const base = scoreItemPower(
        id,
        'skilling',
        state.itemRefinement[id] ?? 0,
        'active_skill',
        skillId,
      );
      if (weaponNeedsSetCompletion && it?.setId === targetSetId) {
        return base + 50_000;
      }
      if (slot === 'weapon' && !weaponNeedsSetCompletion && targetSetId && it?.setId === targetSetId) {
        return Math.max(0, base - 5000);
      }
      return base;
    };

    const curScore = scoreCandidate(curId);
    let bestId: string | null = null;
    let bestScore = curScore;
    for (const id of pool) {
      if (id === curId) continue;
      const it = ITEMS[id];
      if (!it || !it.slot || it.kind === 'potion') continue;
      const slotMatch = it.slot === slot || (slot === 'ring2' && it.slot === 'ring');
      if (!slotMatch) continue;
      if (slot === 'ring2' && id === eq.ring && getTotalCopies(id) < 2) continue;
      if (slot === 'ring' && id === eq.ring2 && getTotalCopies(id) < 2) continue;
      if (!canWearItem(state, it) || !isItemAllowedInSet(it, 3)) continue;
      if (protectEternalPinnacle && (curItem?.isEternal || curItem?.isPinnacle) && !it.isEternal && !it.isPinnacle) continue;
      const sc = scoreCandidate(id);
      if (sc <= 0) continue;
      if ((!curId && !bestId) || sc > bestScore + 0.5) {
        bestScore = sc;
        bestId = id;
      }
    }
    if (bestId && eq[slot] !== bestId) {
      eq[slot] = bestId;
      swappedSlots.push(slot);
    }
  }

  const setPiecesEquipped = targetSetId ? (getEquippedSetCounts(eq)[targetSetId] ?? 0) : 0;
  return {
    swappedSlots,
    setId: targetSetId,
    setName: targetSetId ? ARMOR_SETS[targetSetId].name : null,
    setPiecesEquipped,
  };
}

export type CombatSuccessTier = 'impossible' | 'very_hard' | 'risky' | 'even' | 'safe' | 'guaranteed';

export interface CombatSuccessEstimate {
  tier: CombatSuccessTier;
  label: string;
  color: string;
  bg: string;
  detail: string;
}

export function estimateCombatSuccess(
  state: GameState,
  enemy: MonsterDef,
  isBoss = false,
  cachedMods?: ComputedModifiers,
): CombatSuccessEstimate {
  const mods = cachedMods ?? computeModifiers(state);
  const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
  const safety = calculateCombatSafety(state, enemy, mods);
  const tri = getCombatTriangle(state.combatStyle, enemy.style);
  const maxHit = computePlayerMaxHit(state, mods) * tri.damageMult;
  const playerDps = Math.max(1, (maxHit * 0.55) / Math.max(0.5, mods.attackIntervalMs / 1000));
  const scaledHp = enemy.maxHp * wt.enemyHpMult * (mods.trialEnemyHpMult ?? 1);
  const ttkSec = Math.max(1, Math.round(scaledHp / playerDps));
  const worstHit = safety.enemyMaxHitAfterDr;

  if (safety.status === 'LETHAL') {
    return {
      tier: 'impossible',
      label: 'Lethal',
      color: '#ff6e7f',
      bg: 'rgba(217,75,91,0.2)',
      detail: safety.safetyReason,
    };
  }
  if (safety.status === 'RISKY') {
    return {
      tier: 'risky',
      label: 'Risky',
      color: '#f5b85c',
      bg: 'rgba(245,184,92,0.18)',
      detail: safety.safetyReason,
    };
  }
  if (worstHit <= mods.maxHp * 0.08 && ttkSec <= 12) {
    return {
      tier: 'guaranteed',
      label: 'Guaranteed',
      color: '#7cf6ff',
      bg: 'rgba(124,246,255,0.14)',
      detail: `Effortless farm (~${ttkSec}s/kill · worst hit ~${worstHit}).`,
    };
  }
  return {
    tier: 'safe',
    label: isBoss ? 'Safe (Boss)' : 'Safe',
    color: '#5ce09d',
    bg: 'rgba(92,224,157,0.16)',
    detail: `Safe to idle (~${ttkSec}s/kill · worst hit ~${worstHit}).`,
  };
}

export function estimatePotionRemainingMs(state: GameState, potionId: string | null): number {
  if (!potionId) return 0;
  const charges = state.activePotionCharges[potionId] ?? 0;
  if (charges <= 0) return 0;
  const mods = computeModifiers(state);
  const perChargeMs = state.activeCombat
    ? mods.attackIntervalMs
    : state.activeTask
      ? Math.max(800, 2200 * mods.intervalMult(state.activeTask.skillId))
      : 2200;
  return Math.round(charges * perChargeMs);
}

export interface RareVariantOdds {
  monster: { shinyPct: number; eternalPct: number };
  emberborn: { shinyPct: number; eternalPct: number };
  boss: { shinyPct: number; eternalPct: number };
  chest: { shinyPct: number; eternalPct: number };
  craft: { shinyPct: number; eternalPct: number };
  eternalUnlocked: boolean;
  eternalCapPct: number;
  frenzyMult: number;
  lensBonusPct: number;
  catalystBonusPct: number;
  dropScaleMult: number;
  gearMult: number;
  pityCount: number;
  pityThreshold: number;
}

export function getRareVariantOdds(state: GameState, mods?: ComputedModifiers): RareVariantOdds {
  const m = mods ?? computeModifiers(state);
  const frenzyMult = state.frenzyRemainingMs > 0 && !m.disableFrenzy ? 1.45 : 1;
  const lensBonus = (state.qolUpgrades.qol_shiny_lens ?? 0) * EMBERFORGED_LENS_PER_RANK;
  const catalystBonus = (state.qolUpgrades.qol_ember_pity ?? 0) * EMBERFORGED_CATALYST_PER_RANK;
  const dropScaleMult = Math.max(1, m.dropRateMult * 0.5 + 0.5);
  const gearMult = m.shinyGearChanceMult ?? 1;
  const eternalCap = state.rebirthCount >= 12 ? 0.045 : 0.035;
  const eternalScale =
    state.rebirthCount >= 1 ? ETERNAL_RATIO_OF_SHINY * (1 + Math.min(5, state.rebirthCount - 1) * 0.1) : 0;

  const calc = (baseChance: number) => {
    const sc = Math.min(EMBERFORGED_HARD_CAP, (baseChance + lensBonus + catalystBonus) * frenzyMult * dropScaleMult * gearMult);
    const ec = state.rebirthCount >= 1 ? Math.min(eternalCap, sc * eternalScale) : 0;
    return {
      shinyPct: Math.round(sc * 10000) / 100,
      eternalPct: Math.round(ec * 10000) / 100,
    };
  };

  const craftMwBoost = 1 + m.masterworkChance('smithing') * EMBERFORGED_CRAFT_MW_SCALING;
  return {
    monster: calc(EMBERFORGED_BASE_MONSTER),
    emberborn: calc(EMBERFORGED_BASE_MONSTER * 3),
    boss: calc(EMBERFORGED_BASE_BOSS),
    chest: calc(EMBERFORGED_BASE_CHEST),
    craft: calc(EMBERFORGED_BASE_CRAFT * craftMwBoost),
    eternalUnlocked: state.rebirthCount >= 1,
    eternalCapPct: eternalCap * 100,
    frenzyMult,
    lensBonusPct: Math.round(lensBonus * 10000) / 100,
    catalystBonusPct: Math.round(catalystBonus * 10000) / 100,
    dropScaleMult: Math.round(dropScaleMult * 100) / 100,
    gearMult: Math.round(gearMult * 100) / 100,
    pityCount: 0,
    pityThreshold: 0,
  };
}

export interface ItemEnemyDropSource {
  kind: 'monster' | 'boss';
  monsterId: string;
  bossId?: string;
  zoneId?: string;
  name: string;
  locationName: string;
  chance: number;
  combatLevel: number;
}

const enemyDropCache = new Map<string, ItemEnemyDropSource[]>();

export function findEnemyDropSources(itemId: string): ItemEnemyDropSource[] {
  const cached = enemyDropCache.get(itemId);
  if (cached) return cached;
  const results: ItemEnemyDropSource[] = [];
  const bossByMonsterId = new Map(WORLD_BOSSES.map((wb) => [wb.monsterId, wb]));

  for (const m of ALL_MONSTERS) {
    let bestChance = 0;
    for (const d of m.drops) {
      if (d.itemId === itemId && d.chance > bestChance) bestChance = d.chance;
    }
    if (bestChance <= 0) continue;
    const wb = bossByMonsterId.get(m.id);
    if (wb || m.isBoss) {
      results.push({
        kind: 'boss',
        monsterId: m.id,
        bossId: wb?.id,
        name: wb?.name ?? m.name,
        locationName: 'World Boss',
        chance: bestChance,
        combatLevel: m.combatLevel,
      });
    } else {
      const zone = COMBAT_ZONES.find((z) => z.id === m.zoneId);
      results.push({
        kind: 'monster',
        monsterId: m.id,
        zoneId: m.zoneId,
        name: m.name,
        locationName: zone?.name ?? 'Combat Zone',
        chance: bestChance,
        combatLevel: m.combatLevel,
      });
    }
  }

  results.sort((a, b) => b.chance - a.chance);
  enemyDropCache.set(itemId, results);
  return results;
}

export function formatEnemyDropSourceLines(itemId: string, limit = 3): TooltipLine[] {
  const sources = findEnemyDropSources(itemId).slice(0, limit);
  return sources.map((src) => ({
    text: `${src.kind === 'boss' ? '👑 ' : '⚔️ '}${src.name} (${src.locationName}) — ${(src.chance * 100).toFixed(src.chance < 0.01 ? 2 : 1)}%`,
    color: src.kind === 'boss' ? '#c4a4fa' : '#f2cc76',
  }));
}

export interface SeedSourceEntry {
  label: string;
  targetView: ViewId;
  detail: string;
  monsterId?: string;
  bossId?: string;
  zoneId?: string;
  chance?: number;
}

const seedSourceCache = new Map<string, SeedSourceEntry[]>();

export function findSeedSources(seedId: string): SeedSourceEntry[] {
  const cached = seedSourceCache.get(seedId);
  if (cached) return cached;
  const sources: SeedSourceEntry[] = [];
  const bossByMonsterId = new Map(WORLD_BOSSES.map((wb) => [wb.monsterId, wb]));

  for (const act of ACTIONS) {
    const outMatch = act.outputs.find((o) => o.itemId === seedId);
    const bonusMatch = (act.bonusOutputs ?? []).find((b) => b.itemId === seedId);
    if (outMatch || bonusMatch) {
      sources.push({
        label: `${SKILLS[act.skillId].name}: ${act.name}`,
        targetView: act.skillId,
        detail: `Lv ${act.levelReq}`,
        chance: bonusMatch?.chance,
      });
    }
  }

  for (const m of ALL_MONSTERS) {
    const drop = m.drops.find((d) => d.itemId === seedId);
    if (drop) {
      const zone = COMBAT_ZONES.find((z) => z.id === m.zoneId);
      const wb = bossByMonsterId.get(m.id);
      sources.push({
        label: m.isBoss ? `Boss: ${m.name}` : `${zone?.name ?? 'Combat'}: ${m.name}`,
        targetView: m.isBoss ? 'bosses' : 'combat',
        detail: `Lv ${m.combatLevel}`,
        monsterId: m.id,
        bossId: wb?.id,
        zoneId: m.zoneId,
        chance: drop.chance,
      });
    }
  }

  for (const it of ALL_ITEMS) {
    if (it.kind === 'chest' && it.chestTable?.some((e) => e.itemId === seedId)) {
      sources.push({
        label: it.name,
        targetView: 'bank',
        detail: 'Chest',
      });
    }
  }

  const trimmed = sources.slice(0, 6);
  seedSourceCache.set(seedId, trimmed);
  return trimmed;
}

export function buildChestPreviewLines(chestId: string, state: GameState, mods?: ComputedModifiers): TooltipLine[] {
  const chest = ITEMS[chestId];
  if (!chest || chest.kind !== 'chest' || !chest.chestTable) return [];
  const luckyPct = (getChestLuckyTriggerChance(chestId) * 100).toFixed(2);
  const odds = getRareVariantOdds(state, mods);
  const lines: TooltipLine[] = [
    { text: `Rolls per chest: ${chest.chestRolls ?? 3} (+${6 + (state.qolUpgrades.qol_chest_bonus_roll ?? 0) * 10}% bonus roll)`, color: '#9aa7bd' },
    { text: `✨ Emberforged: ${odds.chest.shinyPct.toFixed(2)}% · ∞ Eternal: ${odds.eternalUnlocked ? `${odds.chest.eternalPct.toFixed(2)}%` : '0% (R1+)'}`, color: '#ffe484' },
    { text: `🍀 Lucky Table trigger: ${luckyPct}% (${LUCKY_DROP_TABLE.length} shared drops)`, color: '#5ef2d6' },
  ];
  const rare = [...chest.chestTable]
    .sort((a, b) => a.weight - b.weight)
    .slice(0, 4)
    .map((e) => ITEMS[e.itemId]?.name ?? e.itemId);
  if (rare.length > 0) {
    lines.push({ text: `Top rares: ${rare.join(', ')}`, color: '#f2cc76' });
  }
  return lines;
}
