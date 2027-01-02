import { ARMOR_SETS, EQUIPMENT_TAG_META, getArmorStylePenalties, getEquippedSetCounts, getEquipmentStyleTag, getItemSellValue, getItemTags, getRefinedToolStats, ITEM_TAG_META } from './items';
import { getGearSocketCount, JEWELS_BY_ID } from './socketJewels';
import { SKILLS } from './skills';
import { formatNumber } from './xp';
import type { EquipmentLoadout, ItemDef } from '../types/game';

export function buildItemStatBadges(item: ItemDef, refineLevel = 0): string[] {
  const offMult = 1 + refineLevel * 0.025;
  const defMult = 1 + refineLevel * 0.04;
  const off = (v: number) => Math.floor(v * offMult);
  const def = (v: number) => Math.floor(v * defMult);
  const badges: string[] = [];

  const s = item.stats;
  if (s) {
    if (s.attackBonus) badges.push(`+${off(s.attackBonus)} ATK`);
    if (s.strengthBonus) badges.push(`+${off(s.strengthBonus)} STR`);
    if (s.rangedAttack) badges.push(`+${off(s.rangedAttack)} R.ATK`);
    if (s.rangedStrength) badges.push(`+${off(s.rangedStrength)} R.STR`);
    if (s.magicAttack) badges.push(`+${off(s.magicAttack)} M.ATK`);
    if (s.magicDamagePct) badges.push(`+${off(s.magicDamagePct)}% M.DMG`);
    if (s.attackIntervalMs) badges.push(`${(s.attackIntervalMs / 1000).toFixed(2)}s Spd`);
    if (s.defenceBonus) badges.push(`+${def(s.defenceBonus)} DEF`);
    if (s.damageReduction) {
      const dr = Math.round((s.damageReduction + refineLevel * 0.12) * 10) / 10;
      badges.push(`+${dr}% DR`);
    }
    if (s.maxHpBonus) badges.push(`+${def(s.maxHpBonus)} Max HP`);
    if (s.hazardResist) badges.push(`+${s.hazardResist}% HazRes`);
    if (s.prayerBonus) badges.push(`+${s.prayerBonus} Blessings`);
    if (s.toolSpeedPct && s.toolSkill) {
      const tStats = getRefinedToolStats(item, refineLevel);
      badges.push(`+${tStats.speedPct}% ${SKILLS[s.toolSkill].name} Spd`);
      if (s.toolYieldPct) badges.push(`+${tStats.yieldPct}% Double Yield`);
    } else if (s.toolYieldPct) {
      badges.push(`+${s.toolYieldPct}% Double Yield`);
    }
  }

  return badges;
}

export function buildItemModifierBadges(item: ItemDef): string[] {
  const m = item.modifiers;
  if (!m) return [];
  const badges: string[] = [];
  if (m.damagePct) badges.push(`+${m.damagePct}% All DMG`);
  if (m.meleeDamagePct) badges.push(`+${m.meleeDamagePct}% Melee DMG`);
  if (m.rangedDamagePct) badges.push(`+${m.rangedDamagePct}% Archery DMG`);
  if (m.magicDamagePct) badges.push(`+${m.magicDamagePct}% Sorcery DMG`);
  if (m.critChancePct) badges.push(`+${m.critChancePct}% Crit Chance`);
  if (m.critDamagePct) badges.push(`+${m.critDamagePct}% Crit DMG`);
  if (m.armorPenPct) badges.push(`+${m.armorPenPct}% Armor Pen`);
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
  if (m.masterworkPct) badges.push(`+${m.masterworkPct}% Masterwork`);
  const skillLabel = (sk: string) => (SKILLS[sk as keyof typeof SKILLS]?.name ?? (sk[0].toUpperCase() + sk.slice(1)));
  if (m.skillXpPct) {
    for (const [sk, pct] of Object.entries(m.skillXpPct)) {
      if (pct) badges.push(`+${pct}% ${skillLabel(sk)} XP`);
    }
  }
  if (m.skillDoublingPct) {
    for (const [sk, pct] of Object.entries(m.skillDoublingPct)) {
      if (pct) badges.push(`+${pct}% ${skillLabel(sk)} Double`);
    }
  }
  if (m.skillMasterworkPct) {
    for (const [sk, pct] of Object.entries(m.skillMasterworkPct)) {
      if (pct) badges.push(`+${pct}% ${skillLabel(sk)} Masterwork`);
    }
  }
  if (m.skillIntervalReductionPct) {
    for (const [sk, pct] of Object.entries(m.skillIntervalReductionPct)) {
      if (pct) badges.push(`-${pct}% ${skillLabel(sk)} Interval`);
    }
  }
  if (m.doublingPct) badges.push(`+${m.doublingPct}% Double Loot`);
  if (m.intervalReductionPct) badges.push(`-${m.intervalReductionPct}% Interval`);
  if (m.farmYieldPct) badges.push(`+${m.farmYieldPct}% Farm Yield`);
  if (m.farmSpeedPct) badges.push(`+${m.farmSpeedPct}% Growth Speed`);
  if (m.thievingSuccessPct) badges.push(`+${m.thievingSuccessPct}% Heist Success`);
  if (m.agilityDodgePct) badges.push(`+${m.agilityDodgePct}% Trap Dodge`);
  if (m.huntingTrophyPct) badges.push(`+${m.huntingTrophyPct}% Hunting Trophies`);
  return badges;
}

export function buildItemPenaltyBadges(item: ItemDef, refineLevel = 0): string[] {
  const pen = getArmorStylePenalties(item, refineLevel);
  if (!pen) return [];
  const badges: string[] = [];
  if (pen.meleeAttackPenalty) badges.push(`${pen.meleeAttackPenalty} Melee ATK`);
  if (pen.rangedAttackPenalty) badges.push(`${pen.rangedAttackPenalty} Archery ATK`);
  if (pen.magicAttackPenalty) badges.push(`${pen.magicAttackPenalty} Sorcery ATK`);
  if (pen.vsStyleDrDelta) {
    const label = pen.vsStyle === 'melee' ? 'Melee' : pen.vsStyle === 'ranged' ? 'Archery' : 'Sorcery';
    badges.push(`${pen.vsStyleDrDelta}% DR vs ${label}`);
  }
  return badges;
}

export function buildItemTooltipLines(
  item: ItemDef,
  qty?: number,
  refineLevel = 0,
  equippedLoadout?: EquipmentLoadout,
  socketedJewels?: Array<string | null>,
): Array<string | { text: string; color?: string }> {
  const lines: Array<string | { text: string; color?: string }> = [];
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
  if (item.isSkillingGear && item.slot === 'weapon') {
    lines.push({ text: '⚒ Skilling Weapon · Equips in Loadout #4 (Skilling)', color: '#6ee7b7' });
  } else if (item.kind === 'weapon' && item.slot === 'weapon') {
    lines.push(
      item.twoHanded
        ? { text: '⚔ 2H Weapon · Occupies Off-Hand slot', color: '#f6d37f' }
        : { text: '⚔ 1H Weapon · Pairs with Off-Hand', color: '#94c5f8' },
    );
  }
  if (item.description) lines.push(item.description);

  const statBadges = buildItemStatBadges(item, refineLevel);
  if (statBadges.length > 0) lines.push(`Stats: ${statBadges.join(' · ')}`);

  const modBadges = buildItemModifierBadges(item);
  if (modBadges.length > 0) lines.push(`Bonuses: ${modBadges.join(' · ')}`);

  const penBadges = buildItemPenaltyBadges(item, refineLevel);
  if (penBadges.length > 0) {
    lines.push({ text: `Off-Style Penalties: ${penBadges.join(' · ')}`, color: '#ff8594' });
  }

  if (item.healAmount) lines.push(`Restores ${item.healAmount} HP when eaten.`);
  if (item.prayerRestore) {
    lines.push(`Restores ${Math.ceil(item.prayerRestore * 1.3)} Blessing Pts (auto-bury: ${Math.ceil(item.prayerRestore * 1.5 * 1.3)}) & grants Blessings XP.`);
  }
  if (item.potionCharges) lines.push(`Charges: ${item.potionCharges} actions/attacks per vial.`);
  if (item.isEternal) lines.push('∞ Eternal Artifact: +40% stats, shares set bonuses & CARRIES OVER REBIRTH!');
  if (item.isShiny) lines.push('✨ Emberforged Variant: +20% stats & matches normal set bonuses.');
  if (item.setId && ARMOR_SETS[item.setId]) {
    const set = ARMOR_SETS[item.setId];
    const wornCount = equippedLoadout ? (getEquippedSetCounts(equippedLoadout)[item.setId] ?? 0) : null;
    lines.push({
      text: `Set: ${set.name}${wornCount !== null ? ` [${wornCount}/4]` : ''}`,
      color: '#f2cc76',
    });
    const tiers: Array<[number, string]> = [
      [2, set.twoPieceLabel],
      [3, set.threePieceLabel],
      [4, set.fourPieceLabel],
    ];
    for (const [req, label] of tiers) {
      const active = wornCount !== null && wornCount >= req;
      lines.push({
        text: `  ${active ? '✓ ' : wornCount !== null ? '○ ' : ''}${req}-pc: ${label}`,
        color: active ? '#5ce09d' : wornCount !== null ? '#8c98ad' : '#c5cedd',
      });
    }
  }
  if (item.uniqueEffect) lines.push(`⚡ ${item.uniqueEffect.name}: ${item.uniqueEffect.description}`);
  if (item.uniqueDropFrom) lines.push(`★ Unique Drop from: ${item.uniqueDropFrom}`);
  if (item.levelReq) {
    const sk = item.skillReq ? SKILLS[item.skillReq].name : 'Any';
    lines.push(`Requires: ${sk} Lv ${item.levelReq}`);
  }
  if (refineLevel > 0) {
    lines.push(
      item.kind === 'tool'
        ? `Refined: +${refineLevel} (+${refineLevel * 2}% Tool Speed & Double Yield)`
        : item.isSkillingGear
          ? `Refined: +${refineLevel} (+${refineLevel * 2}% Skilling Modifiers)`
          : `Refined: +${refineLevel} (+${(refineLevel * 2.5).toFixed(1)}% Off · +${refineLevel * 4}% Def/HP · +${(refineLevel * 0.12).toFixed(2)}% DR)`,
    );
  }
  const socketCount = getGearSocketCount(item, refineLevel);
  if (socketCount > 0) {
    for (let i = 0; i < socketCount; i++) {
      const jid = socketedJewels?.[i];
      const jewel = jid ? JEWELS_BY_ID[jid] : undefined;
      if (jewel) {
        lines.push({ text: `💎 Socket ${i + 1}: ${jewel.name} (${jewel.summary})`, color: jewel.color });
      } else {
        lines.push({ text: `◇ Socket ${i + 1}: Empty (Forge → Gem Jewels)`, color: '#8fa3b8' });
      }
    }
    if (refineLevel < 10) {
      lines.push({ text: '🔒 Socket 2 unlocks at +10 Refinement', color: '#8c98ad' });
    }
  }
  lines.push(
    `Value: ${formatNumber(getItemSellValue(item))}g each${qty && qty > 1 ? ` (${formatNumber(getItemSellValue(item) * qty)}g stack)` : ''}`,
  );
  return lines;
}
