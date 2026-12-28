import { getEquipmentStyleTag, ITEMS } from '../data/items';
import { getChestLuckyTriggerChance, LUCKY_DROP_TABLE } from '../data/luckyDropTable';
import { computeModifiers } from './modifiers';
import { computePlayerMaxHit, EQUIPMENT_SET_META, getCombatTriangle, isItemAllowedInSet } from './combatEngine';
import type {
  CombatStyle,
  EquipmentSetIndex,
  EquipmentSlot,
  GameState,
  ItemDef,
  MonsterDef,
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

export function getSlotEmpowerCost(currentRank: number): { gold: number; stones: number; crystals: number } {
  const step = Math.max(0, currentRank) + 1;
  return {
    gold: Math.floor(15_000 * Math.pow(step, 1.85)),
    stones: Math.floor(3 + step * 2.5),
    crystals: step >= 6 ? step - 4 : 0,
  };
}

export function scoreItemPower(
  itemId: string | null | undefined,
  preferredStyle: CombatStyle | 'skilling' | 'flex',
  refinement = 0,
): number {
  if (!itemId) return 0;
  const it = ITEMS[itemId];
  if (!it) return 0;
  const refMult = 1 + refinement * 0.03;
  const s = it.stats ?? {};
  const m = it.modifiers ?? {};
  if (preferredStyle === 'skilling') {
    if (s.toolSkill) {
      return ((s.toolSpeedPct ?? 0) * 10 + (s.toolYieldPct ?? 0) * 14) * refMult;
    }
    return (
      (m.globalXpPct ?? 0) * 20 +
      (m.doublingPct ?? 0) * 18 +
      (m.preservationPct ?? 0) * 18 +
      (m.intervalReductionPct ?? 0) * 22 +
      (m.goldPct ?? 0) * 10 +
      (m.dropRatePct ?? 0) * 10 +
      Object.values(m.skillXpPct ?? {}).reduce((a, b) => a + (b ?? 0), 0) * 6 +
      Object.values(m.skillDoublingPct ?? {}).reduce((a, b) => a + (b ?? 0), 0) * 7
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
  const modsScore =
    (m.damagePct ?? 0) * 5.5 +
    (m.bossDamagePct ?? 0) * 3.5 +
    (m.critChancePct ?? 0) * 4.5 +
    (m.critDamagePct ?? 0) * 2 +
    (m.attackSpeedPct ?? 0) * 5.5 +
    (m.lifestealPct ?? 0) * 5 +
    (m.damageReductionPct ?? 0) * 8 +
    (m.maxHpPct ?? 0) * 2.5;
  const rarityBonus = it.isPinnacle ? 120 : it.isEternal ? 80 : it.isShiny ? 25 : it.uniqueDropFrom ? 18 : 0;
  return (offense + defense + speedBonus + modsScore) * refMult + rarityBonus;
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

export function getLoadoutUpgrades(
  state: GameState,
  setIdx: EquipmentSetIndex,
): { count: number; bySlot: Partial<Record<EquipmentSlot, string>> } {
  const eq = state.equipmentSets[setIdx];
  const meta = EQUIPMENT_SET_META[setIdx];
  const style: CombatStyle | 'skilling' | 'flex' =
    meta.fixedStyle ?? (setIdx === 4 ? 'skilling' : 'flex');
  const pool = getTotalOwnedPool(state);
  const bySlot: Partial<Record<EquipmentSlot, string>> = {};
  const checkSlots: EquipmentSlot[] = [
    ...COMBAT_EQUIP_SLOTS,
    'toolPickaxe',
    'toolHatchet',
    'toolRod',
  ];

  for (const slot of checkSlots) {
    const curId = eq[slot];
    const curScore = scoreItemPower(
      curId,
      slot.startsWith('tool') ? 'skilling' : style,
      curId ? state.itemRefinement[curId] ?? 0 : 0,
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
      if (slot === 'ring2' && id === eq.ring && (state.bank[id] ?? 0) + (state.inventory?.[id] ?? 0) < 2) {
        continue;
      }
      if (slot === 'ring' && id === eq.ring2 && (state.bank[id] ?? 0) + (state.inventory?.[id] ?? 0) < 2) {
        continue;
      }
      if (!canWearItem(state, it)) continue;
      if (!isItemAllowedInSet(it, setIdx)) continue;
      const sc = scoreItemPower(
        id,
        slot.startsWith('tool') ? 'skilling' : style,
        state.itemRefinement[id] ?? 0,
      );
      if (sc > bestScore + 0.5) {
        bestScore = sc;
        bestId = id;
      }
    }
    if (bestId) bySlot[slot] = bestId;
  }

  return { count: Object.keys(bySlot).length, bySlot };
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

  let wornId: string | null = eq[it.slot] ?? null;
  let slotLabel = it.slot.toUpperCase();
  if (it.slot === 'ring') {
    const r1 = eq.ring;
    const r2 = eq.ring2;
    const style = EQUIPMENT_SET_META[idx].fixedStyle ?? state.combatStyle;
    const s1 = scoreItemPower(r1, style, r1 ? state.itemRefinement[r1] ?? 0 : 0);
    const s2 = scoreItemPower(r2, style, r2 ? state.itemRefinement[r2] ?? 0 : 0);
    if (!r1) {
      wornId = null;
      slotLabel = 'RING 1 (empty)';
    } else if (!r2) {
      wornId = null;
      slotLabel = 'RING 2 (empty)';
    } else if (s2 < s1) {
      wornId = r2;
      slotLabel = `RING 2 (${ITEMS[r2]?.name ?? r2})`;
    } else {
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
  const styleTag = getEquipmentStyleTag(it);
  if (styleTag && !isItemAllowedInSet(it, idx)) {
    lines.push({ text: `⚠ Not usable in Set #${idx + 1} (${EQUIPMENT_SET_META[idx].label})`, color: '#f0b86c' });
  }
  return lines;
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

export function buildChestPreviewLines(chestId: string, state: GameState): TooltipLine[] {
  const chest = ITEMS[chestId];
  if (!chest || chest.kind !== 'chest' || !chest.chestTable) return [];
  const luckyPct = (getChestLuckyTriggerChance(chestId) * 100).toFixed(2);
  const lines: TooltipLine[] = [
    { text: `Rolls per chest: ${chest.chestRolls ?? 3} (+${10 + (state.qolUpgrades.qol_chest_bonus_roll ?? 0) * 15}% bonus roll)`, color: '#9aa7bd' },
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
