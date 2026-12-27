import { ARMOR_SETS, EQUIPMENT_TAG_META, getEquipmentStyleTag, getItemTags, ITEM_TAG_META } from './items';
import { SKILLS } from './skills';
import { formatNumber } from './xp';
import type { ItemDef } from '../types/game';

export function buildItemStatBadges(item: ItemDef, refineLevel = 0): string[] {
  const mult = 1 + refineLevel * 0.05;
  const r = (v: number) => Math.round(v * mult);
  const badges: string[] = [];

  const s = item.stats;
  if (s) {
    if (s.attackBonus) badges.push(`+${r(s.attackBonus)} ATK`);
    if (s.strengthBonus) badges.push(`+${r(s.strengthBonus)} STR`);
    if (s.rangedAttack) badges.push(`+${r(s.rangedAttack)} R.ATK`);
    if (s.rangedStrength) badges.push(`+${r(s.rangedStrength)} R.STR`);
    if (s.magicAttack) badges.push(`+${r(s.magicAttack)} M.ATK`);
    if (s.magicDamagePct) badges.push(`+${s.magicDamagePct}% M.DMG`);
    if (s.attackIntervalMs) badges.push(`${(s.attackIntervalMs / 1000).toFixed(2)}s Spd`);
    if (s.defenceBonus) badges.push(`+${r(s.defenceBonus)} DEF`);
    if (s.damageReduction) badges.push(`+${r(s.damageReduction)}% DR`);
    if (s.maxHpBonus) badges.push(`+${r(s.maxHpBonus)} Max HP`);
    if (s.hazardResist) badges.push(`+${s.hazardResist}% HazRes`);
    if (s.prayerBonus) badges.push(`+${s.prayerBonus} Blessings`);
    if (s.toolSpeedPct && s.toolSkill) badges.push(`+${s.toolSpeedPct}% ${SKILLS[s.toolSkill].name} Spd`);
    if (s.toolYieldPct) badges.push(`+${s.toolYieldPct}% Double Yield`);
  }

  return badges;
}

export function buildItemModifierBadges(item: ItemDef): string[] {
  const m = item.modifiers;
  if (!m) return [];
  const badges: string[] = [];
  if (m.damagePct) badges.push(`+${m.damagePct}% All DMG`);
  if (m.meleeDamagePct) badges.push(`+${m.meleeDamagePct}% Melee DMG`);
  if (m.rangedDamagePct) badges.push(`+${m.rangedDamagePct}% Ranged DMG`);
  if (m.magicDamagePct) badges.push(`+${m.magicDamagePct}% Magic DMG`);
  if (m.critChancePct) badges.push(`+${m.critChancePct}% Crit Chance`);
  if (m.critDamagePct) badges.push(`+${m.critDamagePct}% Crit DMG`);
  if (m.attackSpeedPct) badges.push(`+${m.attackSpeedPct}% Atk Speed`);
  if (m.accuracyPct) badges.push(`+${m.accuracyPct}% Accuracy`);
  if (m.evasionPct) badges.push(`+${m.evasionPct}% Evasion`);
  if (m.lifestealPct) badges.push(`+${m.lifestealPct}% Lifesteal`);
  if (m.damageReductionPct) badges.push(`+${m.damageReductionPct}% DR`);
  if (m.maxHpPct) badges.push(`+${m.maxHpPct}% Max HP`);
  if (m.globalXpPct) badges.push(`+${m.globalXpPct}% Global XP`);
  if (m.combatXpPct) badges.push(`+${m.combatXpPct}% Combat XP`);
  if (m.goldPct) badges.push(`+${m.goldPct}% Gold`);
  if (m.dropRatePct) badges.push(`+${m.dropRatePct}% Drop Rate`);
  if (m.petChancePct) badges.push(`+${m.petChancePct}% Pet Chance`);
  if (m.slayerCoinsPct) badges.push(`+${m.slayerCoinsPct}% Bounty Marks`);
  if (m.chestLuckPct) badges.push(`+${m.chestLuckPct}% Chest Luck`);
  if (m.foodHealingPct) badges.push(`+${m.foodHealingPct}% Food Heal`);
  if (m.prayerCostReductionPct) badges.push(`-${m.prayerCostReductionPct}% Blessing Drain`);
  if (m.preservationPct) badges.push(`+${m.preservationPct}% Preservation`);
  if (m.doublingPct) badges.push(`+${m.doublingPct}% Double Loot`);
  if (m.intervalReductionPct) badges.push(`-${m.intervalReductionPct}% Interval`);
  if (m.farmYieldPct) badges.push(`+${m.farmYieldPct}% Farm Yield`);
  if (m.farmSpeedPct) badges.push(`+${m.farmSpeedPct}% Growth Speed`);
  return badges;
}

export function buildItemTooltipLines(item: ItemDef, qty?: number, refineLevel = 0): string[] {
  const lines: string[] = [];
  const styleTag = getEquipmentStyleTag(item);
  const allTags = getItemTags(item);
  if (styleTag) {
    lines.push(`Combat Style: ${EQUIPMENT_TAG_META[styleTag].label.toUpperCase()}`);
    const extraTags = allTags.filter((t) => t !== styleTag);
    if (extraTags.length > 0) {
      lines.push(`Tags: ${allTags.map((t) => ITEM_TAG_META[t].label).join(' · ')}`);
    }
  } else if (allTags.length > 0) {
    lines.push(`Tags: ${allTags.map((t) => ITEM_TAG_META[t].label).join(' · ')}`);
  }
  if (item.description) lines.push(item.description);

  const statBadges = buildItemStatBadges(item, refineLevel);
  if (statBadges.length > 0) lines.push(`Stats: ${statBadges.join(' · ')}`);

  const modBadges = buildItemModifierBadges(item);
  if (modBadges.length > 0) lines.push(`Bonuses: ${modBadges.join(' · ')}`);

  if (item.healAmount) lines.push(`Restores ${item.healAmount} HP when eaten.`);
  if (item.prayerRestore) {
    lines.push(`Restores ${Math.ceil(item.prayerRestore * 1.3)} Blessing Pts (auto-bury: ${Math.ceil(item.prayerRestore * 1.5 * 1.3)}) & grants Blessings XP.`);
  }
  if (item.potionCharges) lines.push(`Charges: ${item.potionCharges} actions/attacks per vial.`);
  if (item.isEternal) lines.push('∞ Eternal Artifact: +40% stats, shares set bonuses & CARRIES OVER REBIRTH!');
  if (item.isShiny) lines.push('✨ Emberforged Variant: +20% stats & matches normal set bonuses.');
  if (item.setId && ARMOR_SETS[item.setId]) {
    const set = ARMOR_SETS[item.setId];
    lines.push(`Set: ${set.name} (2-pc: ${set.twoPieceLabel})`);
    lines.push(`  4-pc: ${set.fourPieceLabel}`);
  }
  if (item.uniqueEffect) lines.push(`⚡ ${item.uniqueEffect.name}: ${item.uniqueEffect.description}`);
  if (item.uniqueDropFrom) lines.push(`★ Unique Drop from: ${item.uniqueDropFrom}`);
  if (item.levelReq) {
    const sk = item.skillReq ? SKILLS[item.skillReq].name : 'Any';
    lines.push(`Requires: ${sk} Lv ${item.levelReq}`);
  }
  if (refineLevel > 0) lines.push(`Refined: +${refineLevel} (+${refineLevel * 5}% base stats)`);
  lines.push(
    `Value: ${formatNumber(item.value)}g each${qty && qty > 1 ? ` (${formatNumber(item.value * qty)}g stack)` : ''}`,
  );
  return lines;
}
