import { ACTIONS, getActionsForSkill } from '../data/actions';
import { ALL_MONSTERS, COMBAT_ZONES, WORLD_BOSSES } from '../data/combat';
import { ALL_ITEMS, ARMOR_SETS, getEquippedSetCounts, getEquipmentStyleTag, ITEMS, SKILLING_SET_BY_SKILL } from '../data/items';
import { getChestLuckyTriggerChance, LUCKY_DROP_TABLE } from '../data/luckyDropTable';
import { SKILLS } from '../data/skills';
import { computeModifiers } from './modifiers';
import { computePlayerMaxHit, EQUIPMENT_SET_META, getCombatTriangle, getLoadoutCombatStyle, isItemAllowedInSet } from './combatEngine';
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

export const EMPOWERABLE_SLOTS: Array<{ slot: EquipmentSlot; label: string }> = [
  { slot: 'weapon', label: 'Weapon' },
  { slot: 'offhand', label: 'Offhand / Shield' },
  { slot: 'helm', label: 'Helm / Headgear' },
  { slot: 'body', label: 'Body Armor' },
  { slot: 'legs', label: 'Legs' },
  { slot: 'ring', label: 'Ring 1' },
  { slot: 'ring2', label: 'Ring 2' },
  { slot: 'amulet', label: 'Amulet' },
  { slot: 'cape', label: 'Cape' },
];

export function getMaxSlotEmpowerRank(rebirthCount: number): number {
  return Math.min(10, 3 + Math.max(0, rebirthCount) * 2);
}

export function getSlotEmpowerCost(currentRank: number): { gold: number; stones: number; crystals: number } {
  const step = Math.max(0, currentRank) + 1;
  return {
    gold: Math.floor(45_000 * Math.pow(step, 2.05)),
    stones: Math.floor(6 + step * 5),
    crystals: step >= 4 ? (step - 3) * 2 : 0,
  };
}

export function scoreItemPower(
  itemId: string | null | undefined,
  preferredStyle: CombatStyle | 'skilling' | 'flex',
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
      return ((s.toolSpeedPct ?? 0) * spdW + (s.toolYieldPct ?? 0) * yldW) * matchBoost * refMult;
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

  const defense =
    (s.defenceBonus ?? 0) * 0.45 +
    (s.damageReduction ?? 0) * 9 +
    (s.maxHpBonus ?? 0) * 0.25 +
    (s.hazardResist ?? 0) * 0.4;
  const speedBonus = s.attackIntervalMs ? Math.max(0, (2600 - s.attackIntervalMs) * 0.14) : 0;
  const offMods =
    (m.damagePct ?? 0) * 5.5 +
    (m.bossDamagePct ?? 0) * 3.5 +
    (m.critChancePct ?? 0) * 4.5 +
    (m.critDamagePct ?? 0) * 2 +
    (m.attackSpeedPct ?? 0) * 5.5;
  const defMods =
    (m.lifestealPct ?? 0) * 5 +
    (m.damageReductionPct ?? 0) * 8 +
    (m.maxHpPct ?? 0) * 2.5;
  const lootMods =
    (m.dropRatePct ?? 0) * 14 +
    (m.goldPct ?? 0) * 10 +
    (m.globalXpPct ?? 0) * 10 +
    (m.doublingPct ?? 0) * 10;
  const utilityMods =
    lootMods * 0.45 +
    (m.slayerCoinsPct ?? 0) * 4 +
    (m.prayerCostReductionPct ?? 0) * 2.5 +
    (m.masterworkPct ?? 0) * 4 +
    (m.intervalReductionPct ?? 0) * 5 +
    (m.petChancePct ?? 0) * 3 +
    (m.evasionPct ?? 0) * 2.5 +
    (m.foodHealingPct ?? 0) * 2 +
    (s.prayerBonus ?? 0) * 0.6;
  const effectBonus = it.uniqueEffect ? 24 : 0;

  let weighted = offense + defense + speedBonus + offMods + defMods + utilityMods + effectBonus;
  if (priority === 'dps') {
    weighted = (offense + speedBonus + offMods) * 1.85 + (defense + defMods) * 0.25 + utilityMods * 0.15 + effectBonus * 0.5;
  } else if (priority === 'tank') {
    weighted = (defense + defMods) * 2.4 + (offense + speedBonus + offMods) * 0.35 + utilityMods * 0.15 + effectBonus * 0.5;
  } else if (priority === 'loot') {
    weighted = lootMods * 2.2 + (offense + defense + offMods + defMods) * 0.45 + effectBonus * 0.5;
  } else if (priority === 'xp') {
    weighted = (m.globalXpPct ?? 0) * 28 + (offense + defense + offMods + defMods) * 0.55 + utilityMods * 0.2 + effectBonus * 0.5;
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
  let scoreStyle: CombatStyle | 'skilling' | 'flex' =
    EQUIPMENT_SET_META[fallbackIdx].fixedStyle ?? state.combatStyle;
  let targetSetLabel = isTool ? 'Tool Slot' : EQUIPMENT_SET_META[fallbackIdx].label;

  if (isTool) {
    scoreStyle = 'skilling';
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
    state.settings.loadoutPriorities?.[targetSetIdx] ?? (targetSetIdx === 4 ? 'active_skill' : 'balanced');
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
      const pool = getTotalOwnedPool(state);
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
): { count: number; bySlot: Partial<Record<EquipmentSlot, string>> } {
  const eq = state.equipmentSets[setIdx];
  const meta = EQUIPMENT_SET_META[setIdx];
  const style: CombatStyle | 'skilling' | 'flex' =
    meta.fixedStyle ?? (setIdx === 4 ? 'skilling' : 'flex');
  const priority: LoadoutStatPriority =
    state.settings.loadoutPriorities?.[setIdx] ?? (setIdx === 4 ? 'active_skill' : 'balanced');
  const activeSkillId = options?.activeSkillId ?? state.activeTask?.skillId;
  const respectExcluded = options?.respectExcludedSlots !== false;
  const includeTools = options?.includeTools !== false;
  const protectEternalPinnacle =
    options?.protectEternalPinnacle ?? (state.settings.protectEternalPinnacle !== false);
  const excluded = new Set(respectExcluded ? (state.settings.autoEquipExcludedSlots ?? []) : []);
  const pool = getTotalOwnedPool(state);
  const bySlot: Partial<Record<EquipmentSlot, string>> = {};
  const checkSlots: EquipmentSlot[] = includeTools
    ? [...COMBAT_EQUIP_SLOTS, 'toolPickaxe', 'toolHatchet', 'toolRod']
    : [...COMBAT_EQUIP_SLOTS];

  for (const slot of checkSlots) {
    if (!includeTools && slot.startsWith('tool')) continue;
    if (excluded.has(slot)) continue;
    const curId = eq[slot];
    const curItem = curId ? ITEMS[curId] : null;
    const curIsProtected =
      protectEternalPinnacle && Boolean(curItem?.isEternal || curItem?.isPinnacle);
    const slotStyle = slot.startsWith('tool') ? 'skilling' : style;
    const curScore = scoreItemPower(
      curId,
      slotStyle,
      curId ? state.itemRefinement[curId] ?? 0 : 0,
      priority,
      activeSkillId,
    );
    let bestId: string | null = null;
    let bestScore = curScore;

    for (const id of pool) {
      const it = ITEMS[id];
      if (!it || !it.slot) continue;
      // Match ring items against both ring and ring2 slots
      const slotMatch =
        it.slot === slot || (slot === 'ring2' && it.slot === 'ring');
      if (!slotMatch) continue;
      if (it.kind === 'potion') continue;
      if (id === curId) continue;
      if (curIsProtected && !it.isEternal && !it.isPinnacle) continue;
      if (slot === 'ring2' && id === (bySlot.ring ?? eq.ring) && (state.bank[id] ?? 0) + (state.inventory?.[id] ?? 0) < 2) {
        continue;
      }
      if (slot === 'ring' && id === (bySlot.ring2 ?? eq.ring2) && (state.bank[id] ?? 0) + (state.inventory?.[id] ?? 0) < 2) {
        continue;
      }
      if (!canWearItem(state, it)) continue;
      if (!isItemAllowedInSet(it, setIdx)) continue;
      const sc = scoreItemPower(
        id,
        slotStyle,
        state.itemRefinement[id] ?? 0,
        priority,
        activeSkillId,
      );
      if (!curId) {
        if (sc > bestScore + 0.01) {
          bestScore = sc;
          bestId = id;
        }
        continue;
      }
      const isJewelrySlot = slot === 'ring' || slot === 'ring2' || slot === 'amulet';
      let minScoreNeeded = bestScore + Math.max(1.5, bestScore * 0.03);
      if (isJewelrySlot && priority === 'balanced' && curItem) {
        const curRole = getJewelryRole(curItem);
        const candRole = getJewelryRole(it);
        const curAxes = getJewelryAxes(curItem);
        const candAxes = getJewelryAxes(it);
        const domAxis = curRole === 'dps' ? 'dps' : curRole === 'tank' ? 'tank' : curRole === 'loot' ? 'loot' : null;
        const preservesDom = !domAxis || candAxes[domAxis] >= curAxes[domAxis] * 0.9;
        if (curRole !== candRole && !preservesDom) {
          minScoreNeeded = Math.max(minScoreNeeded, bestScore * 1.25);
        }
      }
      if (sc > minScoreNeeded) {
        bestScore = sc;
        bestId = id;
      }
    }
    if (bestId) bySlot[slot] = bestId;
  }

  return { count: Object.keys(bySlot).length, bySlot };
}

export function applyBestGearToLoadout(
  state: GameState,
  setIdx: EquipmentSetIndex,
  options?: { activeSkillId?: SkillId; includeTools?: boolean },
): Array<{ slot: EquipmentSlot; itemId: string; itemName: string }> {
  const unlockedSets = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
  if (setIdx >= unlockedSets) return [];
  const includeTools = options?.includeTools !== false;
  const { bySlot } = getLoadoutUpgrades(state, setIdx, {
    activeSkillId: options?.activeSkillId,
    includeTools,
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
    if (slot === 'ring2' && eq.ring === bestId && (state.bank[bestId] ?? 0) + (state.inventory?.[bestId] ?? 0) < 2) {
      continue;
    }
    if (slot === 'ring' && eq.ring2 === bestId && (state.bank[bestId] ?? 0) + (state.inventory?.[bestId] ?? 0) < 2) {
      continue;
    }
    eq[slot] = bestId;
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
    unlockedSets >= 5;
  const candidateSets: EquipmentSetIndex[] =
    state.activeTask && unlockedSets >= 5 && !hasWardrobe ? [0, 1, 2, 4] : [0, 1, 2];
  const upgradesApplied: string[] = [];

  for (const sIdx of candidateSets) {
    if (sIdx >= unlockedSets) continue;
    const applied = applyBestGearToLoadout(state, sIdx, {
      includeTools: false,
      activeSkillId: sIdx === 4 ? state.activeTask?.skillId : undefined,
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
    pushDiff('Tool Speed', sA.toolSpeedPct ?? 0, sB.toolSpeedPct ?? 0, '%');
    pushDiff('Double Yield', sA.toolYieldPct ?? 0, sB.toolYieldPct ?? 0, '%');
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
  if (styleTag && !isItemAllowedInSet(it, idx)) {
    lines.push({ text: `⚠ Not usable in Set #${idx + 1} (${EQUIPMENT_SET_META[idx].label})`, color: '#f0b86c' });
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
  const eq = state.equipmentSets[4];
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
        if (!canWearItem(state, it) || !isItemAllowedInSet(it, 4)) continue;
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
        if (!canWearItem(state, it) || !isItemAllowedInSet(it, 4)) continue;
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

  // Step B: Cape, Amulet, Rings, Weapon pick best active-skill utility gear allowed in Set #5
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
      if (!canWearItem(state, it) || !isItemAllowedInSet(it, 4)) continue;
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
): CombatSuccessEstimate {
  const mods = computeModifiers(state);
  const tri = getCombatTriangle(state.combatStyle, enemy.style);
  const maxHit = computePlayerMaxHit(state, mods) * tri.damageMult;
  const enemyMaxRaw = enemy.maxHit * (isBoss ? 1.35 : 1) * mods.trialEnemyHitMult;
  const effDr = Math.min(isBoss ? 74 : 70, mods.damageReduction + (isBoss ? mods.bossDrBonus : 0));
  const hazardHit = enemy.hazardDamagePct
    ? mods.maxHp * (enemy.hazardDamagePct / 100) * Math.max(0, 1 - mods.hazardResist / 100)
    : 0;
  const worstHit = Math.max(1, enemyMaxRaw * (1 - effDr / 100) + hazardHit);

  const playerDps = Math.max(1, (maxHit * 0.55) / Math.max(0.5, mods.attackIntervalMs / 1000));
  const enemyDps = Math.max(0.2, (worstHit * 0.55) / Math.max(0.6, enemy.attackIntervalMs / 1000));
  const ttkSec = enemy.maxHp / playerDps;
  const surviveSec = mods.maxHp / enemyDps;

  const hasAutoEat = mods.autoEatTier > 0 && state.autoEatEnabled && !mods.disableCombatFood;
  const foodItem = state.equippedFoodId ? ITEMS[state.equippedFoodId] : null;
  const foodHeal = foodItem?.healAmount ? foodItem.healAmount * mods.foodHealingMult : 0;
  const thresholdHp = mods.maxHp * mods.autoEatThresholdPct;
  const canOneShot = worstHit >= mods.maxHp * 0.96 || (hasAutoEat && worstHit >= thresholdHp + foodHeal * 0.45 && worstHit >= mods.maxHp * 0.72);

  if (canOneShot || (surviveSec < ttkSec * 0.45 && !hasAutoEat)) {
    return {
      tier: 'impossible',
      label: 'Impossible',
      color: '#ff6e7f',
      bg: 'rgba(217,75,91,0.2)',
      detail: `Worst hit ~${Math.round(worstHit)} vs ${mods.maxHp} HP — likely instant KO.`,
    };
  }
  if (!hasAutoEat && surviveSec < ttkSec * 1.1) {
    return {
      tier: 'very_hard',
      label: 'Very Hard',
      color: '#ff9070',
      bg: 'rgba(240,115,65,0.2)',
      detail: `Low sustain (~${Math.round(surviveSec)}s survival vs ~${Math.round(ttkSec)}s kill).`,
    };
  }
  if (worstHit >= thresholdHp * 1.05 && hasAutoEat) {
    return {
      tier: 'risky',
      label: 'Risky',
      color: '#f5b85c',
      bg: 'rgba(245,184,92,0.18)',
      detail: `Hits ~${Math.round(worstHit)} exceed Auto-Heal trigger (${Math.round(thresholdHp)} HP).`,
    };
  }
  if (worstHit >= mods.maxHp * 0.28 || (ttkSec > 25 && isBoss)) {
    return {
      tier: 'even',
      label: 'Even',
      color: '#e8d275',
      bg: 'rgba(232,210,117,0.16)',
      detail: `Steady fight (~${Math.round(ttkSec)}s/kill · ~${Math.round(worstHit)} max hit).`,
    };
  }
  if (worstHit <= mods.maxHp * 0.08 && ttkSec <= 12) {
    return {
      tier: 'guaranteed',
      label: 'Guaranteed',
      color: '#7cf6ff',
      bg: 'rgba(124,246,255,0.14)',
      detail: `Effortless farm (~${Math.max(1, Math.round(ttkSec))}s/kill · max hit ~${Math.round(worstHit)}).`,
    };
  }
  return {
    tier: 'safe',
    label: 'Safe',
    color: '#5ce09d',
    bg: 'rgba(92,224,157,0.16)',
    detail: `Safe to idle (~${Math.round(ttkSec)}s/kill · max hit ~${Math.round(worstHit)}).`,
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
  dropScaleMult: number;
  gearMult: number;
  pityCount: number;
  pityThreshold: number;
}

export function getRareVariantOdds(state: GameState, mods?: ComputedModifiers): RareVariantOdds {
  const m = mods ?? computeModifiers(state);
  const frenzyMult = state.frenzyRemainingMs > 0 ? 1.45 : 1;
  const lensBonus = (state.qolUpgrades.qol_shiny_lens ?? 0) * 0.004;
  const dropScaleMult = Math.max(1, m.dropRateMult * 0.5 + 0.5);
  const gearMult = m.shinyGearChanceMult ?? 1;
  const eternalCap = state.rebirthCount >= 12 ? 0.045 : 0.035;
  const eternalScale =
    state.rebirthCount >= 1 ? 0.042 * (1 + Math.min(5, state.rebirthCount - 1) * 0.1) : 0;

  const calc = (baseChance: number) => {
    const sc = Math.min(0.18, (baseChance + lensBonus) * frenzyMult * dropScaleMult * gearMult);
    const ec = state.rebirthCount >= 1 ? Math.min(eternalCap, sc * eternalScale) : 0;
    return {
      shinyPct: Math.round(sc * 10000) / 100,
      eternalPct: Math.round(ec * 10000) / 100,
    };
  };

  const pityRank = state.qolUpgrades.qol_ember_pity ?? 0;
  const pityThreshold = pityRank === 1 ? 90 : pityRank === 2 ? 65 : pityRank >= 3 ? 45 : 0;

  const craftMwBoost = 1 + m.masterworkChance('smithing') * 1.5;
  return {
    monster: calc(0.022),
    emberborn: calc(0.022 * 3),
    boss: calc(0.032),
    chest: calc(0.04),
    craft: calc(0.022 * craftMwBoost),
    eternalUnlocked: state.rebirthCount >= 1,
    eternalCapPct: eternalCap * 100,
    frenzyMult,
    lensBonusPct: Math.round(lensBonus * 10000) / 100,
    dropScaleMult: Math.round(dropScaleMult * 100) / 100,
    gearMult: Math.round(gearMult * 100) / 100,
    pityCount: state.emberforgedPityCounter ?? 0,
    pityThreshold,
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
