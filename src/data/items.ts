import type { ArmorSetDef, ArmorSetId, EquipmentLoadout, EquipmentTag, ItemDef, ItemTag, NonCombatSkillId } from '../types/game';
import { applyDynamicCultivatingSeedUnlocks } from '../engine/progressionCurve';

export const MAX_INVENTORY_SLOTS = 32;
export const MAX_LOOT_BOX_SLOTS = 64;

export const EQUIPMENT_TAG_META: Record<
  EquipmentTag,
  { label: string; short: string; color: string }
> = {
  melee: { label: 'Melee', short: 'MEL', color: '#f0746a' },
  ranged: { label: 'Ranged', short: 'RNG', color: '#58d68d' },
  magic: { label: 'Magic', short: 'MAG', color: '#a882ff' },
  hybrid: { label: 'Hybrid', short: 'HYB', color: '#f2cc76' },
};

export interface ItemTagMeta {
  label: string;
  short: string;
  color: string;
  group: 'combat' | 'material' | 'consumable' | 'special';
  searchAliases?: string;
}

export const ITEM_TAG_META: Record<ItemTag, ItemTagMeta> = {
  melee: { label: 'Melee', short: 'MEL', color: '#f0746a', group: 'combat', searchAliases: 'sword axe plate shield' },
  ranged: { label: 'Ranged', short: 'RNG', color: '#58d68d', group: 'combat', searchAliases: 'range bow archer' },
  magic: { label: 'Magic', short: 'MAG', color: '#a882ff', group: 'combat', searchAliases: 'mage staff robe arcane' },
  hybrid: { label: 'Hybrid', short: 'HYB', color: '#f2cc76', group: 'combat', searchAliases: 'all-style tank' },
  accessories: { label: 'Accessory', short: 'ACC', color: '#7cc2f5', group: 'combat', searchAliases: 'ring amulet cape jewelry' },
  tools: { label: 'Tool', short: 'TOOL', color: '#b8c7dc', group: 'combat', searchAliases: 'pickaxe hatchet rod' },
  skilling: { label: 'Skilling Gear', short: 'SKL', color: '#5ce09d', group: 'combat', searchAliases: 'skilling outfit apron hat hood lockpick skillet creel alembic' },
  metals: { label: 'Metals', short: 'MTL', color: '#e8a86b', group: 'material', searchAliases: 'metal ore bar ingot mining smithing' },
  crafting: { label: 'Crafting Mat', short: 'MAT', color: '#52d4c8', group: 'material', searchAliases: 'material hide gem scale crystal stone' },
  wood: { label: 'Logs', short: 'LOG', color: '#c99a6b', group: 'material', searchAliases: 'wood timber log' },
  bones: { label: 'Bones', short: 'BONE', color: '#e6dec8', group: 'material', searchAliases: 'bone blessings' },
  fish: { label: 'Raw Fish', short: 'FISH', color: '#6ec6f0', group: 'material', searchAliases: 'raw fish fishing' },
  seeds: { label: 'Seeds & Herbs', short: 'HERB', color: '#7de38b', group: 'material', searchAliases: 'seed herb spore crop farming' },
  food: { label: 'Food', short: 'FOOD', color: '#8ee884', group: 'consumable', searchAliases: 'heal meal cooked' },
  potions: { label: 'Potions', short: 'POT', color: '#e58cff', group: 'consumable', searchAliases: 'potion elixir vial draught' },
  chests: { label: 'Chests', short: 'CHST', color: '#f5cb69', group: 'consumable', searchAliases: 'chest coffer reliquary cache' },
  unique: { label: 'Unique', short: 'UNQ', color: '#f6b46b', group: 'special', searchAliases: 'unique drop relic' },
  shiny: { label: 'Emberforged', short: 'EMB', color: '#ffe885', group: 'special', searchAliases: 'emberforged shiny rare variant' },
  eternal: { label: 'Eternal', short: 'ETN', color: '#7cf6ff', group: 'special', searchAliases: 'eternal rebirth keep permanent mythic' },
};

export function getEquipmentStyleTag(item: ItemDef | null | undefined): EquipmentTag | null {
  if (!item || !item.slot || item.kind === 'potion' || item.kind === 'tool' || item.isSkillingGear) return null;
  if (item.combatTag) return item.combatTag;
  if (item.stats?.combatStyle) return item.stats.combatStyle;

  const s = item.stats;
  const m = item.modifiers;
  const hasMelee =
    item.skillReq === 'attack' ||
    Boolean(s?.attackBonus || s?.strengthBonus || m?.meleeDamagePct);
  const hasRanged =
    item.skillReq === 'ranged' ||
    Boolean(s?.rangedAttack || s?.rangedStrength || m?.rangedDamagePct);
  const hasMagic =
    item.skillReq === 'magic' ||
    Boolean(s?.magicAttack || s?.magicDamagePct || m?.magicDamagePct);

  const count = Number(hasMelee) + Number(hasRanged) + Number(hasMagic);
  if (count === 1) {
    if (hasMelee) return 'melee';
    if (hasRanged) return 'ranged';
    return 'magic';
  }
  return 'hybrid';
}

export function getItemTags(item: ItemDef | null | undefined): ItemTag[] {
  if (!item) return [];
  const tags: ItemTag[] = [];
  const style = getEquipmentStyleTag(item);
  if (style) tags.push(style);

  if (item.kind === 'accessory' || item.kind === 'cape') tags.push('accessories');
  if (item.kind === 'tool') tags.push('tools');
  if (item.isSkillingGear) tags.push('skilling');
  if (item.id.startsWith('ore_') || item.id.startsWith('bar_')) tags.push('metals');
  if (item.kind === 'material' || item.kind === 'currency_item') tags.push('crafting');
  if (item.id.startsWith('log_')) tags.push('wood');
  if (item.kind === 'bone') tags.push('bones');
  if (item.id.startsWith('fish_raw_')) tags.push('fish');
  if (item.kind === 'food') tags.push('food');
  if (item.kind === 'seed' || item.id.startsWith('herb_') || item.id.startsWith('crop_')) tags.push('seeds');
  if (item.kind === 'potion') tags.push('potions');
  if (item.kind === 'chest') tags.push('chests');
  if (item.uniqueDropFrom) tags.push('unique');
  if (item.isShiny) tags.push('shiny');
  if (item.isEternal) tags.push('eternal');

  return tags;
}

export function getPrimaryItemTag(item: ItemDef | null | undefined): ItemTag | null {
  const tags = getItemTags(item);
  return tags.length > 0 ? tags[0] : null;
}

export const ARMOR_SETS: Record<ArmorSetId, ArmorSetDef> = {
  bronze_squire: {
    id: 'bronze_squire',
    name: 'Copper Squire',
    description: 'Light starter kit hammered from native Thornkeep copper.',
    pieces: ['bronze_helm', 'bronze_body', 'bronze_legs', 'bronze_shield'],
    twoPieceLabel: '+2% Damage Reduction & +10 Max HP',
    twoPieceMods: { damageReductionPct: 2, maxHpFlat: 10 },
    threePieceLabel: '+2% Melee Damage & +10 Max HP',
    threePieceMods: { meleeDamagePct: 2, maxHpFlat: 10 },
    fourPieceLabel: '+4% Melee Damage, +1% Damage Reduction & +5% Global XP',
    fourPieceMods: { meleeDamagePct: 4, damageReductionPct: 1, globalXpPct: 5 },
  },
  iron_vanguard: {
    id: 'iron_vanguard',
    name: 'Iron Vanguard',
    description: 'Stalwart borderland plate forged for front-line soldiers of Thornkeep.',
    pieces: ['iron_helm', 'iron_body', 'iron_legs', 'iron_shield'],
    twoPieceLabel: '+2% Damage Reduction & +20 Max HP',
    twoPieceMods: { damageReductionPct: 2, maxHpFlat: 20 },
    threePieceLabel: '+3% Melee Damage, +2% Damage Reduction & +20 Max HP',
    threePieceMods: { meleeDamagePct: 3, damageReductionPct: 2, maxHpFlat: 20 },
    fourPieceLabel: '+7% Melee Damage, +1% Damage Reduction & +8% Defense XP',
    fourPieceMods: { meleeDamagePct: 7, damageReductionPct: 1, skillXpPct: { defence: 8 } },
  },
  steel_sentinel: {
    id: 'steel_sentinel',
    name: 'Silverite Sentinel',
    description: 'Pale silverite regalia mined from deep seams and worn by gatekeepers.',
    pieces: ['steel_helm', 'steel_body', 'steel_legs', 'steel_shield'],
    twoPieceLabel: '+2% Damage Reduction & +25 Max HP',
    twoPieceMods: { damageReductionPct: 2, maxHpFlat: 25 },
    threePieceLabel: '+3% Melee Damage, +2% Damage Reduction & +35 Max HP',
    threePieceMods: { meleeDamagePct: 3, damageReductionPct: 2, maxHpFlat: 35 },
    fourPieceLabel: '+7% Melee Damage, +1% Damage Reduction & +8% Gold Gain',
    fourPieceMods: { meleeDamagePct: 7, damageReductionPct: 1, goldPct: 8 },
  },
  mithril_strider: {
    id: 'mithril_strider',
    name: 'Cobalt Strider',
    description: 'Featherlight azure armor prized for swift strikes.',
    pieces: ['mithril_helm', 'mithril_body', 'mithril_legs', 'mithril_shield'],
    twoPieceLabel: '+2% Attack Speed & +30 Max HP',
    twoPieceMods: { attackSpeedPct: 2, maxHpFlat: 30 },
    threePieceLabel: '+4% All Damage, +2% Attack Speed & +45 Max HP',
    threePieceMods: { damagePct: 4, attackSpeedPct: 2, maxHpFlat: 45 },
    fourPieceLabel: '+8% All Damage, +2% Attack Speed & +5% Crit Chance',
    fourPieceMods: { damagePct: 8, attackSpeedPct: 2, critChancePct: 5 },
  },
  adamant_bastion: {
    id: 'adamant_bastion',
    name: 'Malachite Bastion',
    description: 'Dense mossy-green plate built to endure dungeon delvers.',
    pieces: ['adamant_helm', 'adamant_body', 'adamant_legs', 'adamant_shield'],
    twoPieceLabel: '+3% Damage Reduction & +40 Max HP',
    twoPieceMods: { damageReductionPct: 3, maxHpFlat: 40 },
    threePieceLabel: '+4% Melee Damage, +2% Damage Reduction & +60 Max HP',
    threePieceMods: { meleeDamagePct: 4, damageReductionPct: 2, maxHpFlat: 60 },
    fourPieceLabel: '+8% Melee Damage, +2% Damage Reduction & +10% Food Healing',
    fourPieceMods: { meleeDamagePct: 8, damageReductionPct: 2, foodHealingPct: 10 },
  },
  emerald_warden: {
    id: 'emerald_warden',
    name: 'Emerald Warden',
    description: 'Iconic enchanted jade-metal regalia prized by veteran adventurers.',
    pieces: ['emerald_helm', 'emerald_body', 'emerald_legs', 'emerald_amulet'],
    twoPieceLabel: '+2% Damage Reduction & +4% Global XP',
    twoPieceMods: { damageReductionPct: 2, globalXpPct: 4 },
    threePieceLabel: '+4% All Damage, +2% Damage Reduction & +50 Max HP',
    threePieceMods: { damagePct: 4, damageReductionPct: 2, maxHpFlat: 50 },
    fourPieceLabel: '+8% All Damage, +2% DR, +4% Global XP, +10% Drop Rate & +70 Max HP',
    fourPieceMods: { damagePct: 8, damageReductionPct: 2, globalXpPct: 4, dropRatePct: 10, maxHpFlat: 70 },
  },
  runite_warden: {
    id: 'runite_warden',
    name: 'Aetherite Warden',
    description: 'Rune-inscribed cyan armor echoing with protective wards.',
    pieces: ['runite_helm', 'runite_body', 'runite_legs', 'runite_shield'],
    twoPieceLabel: '+3% Damage Reduction & +50 Max HP',
    twoPieceMods: { damageReductionPct: 3, maxHpFlat: 50 },
    threePieceLabel: '+5% All Damage, +3% Damage Reduction & +90 Max HP',
    threePieceMods: { damagePct: 5, damageReductionPct: 3, maxHpFlat: 90 },
    fourPieceLabel: '+9% All Damage, +2% DR, +6% Crit Chance & +15% Hazard Resist',
    fourPieceMods: { damagePct: 9, damageReductionPct: 2, critChancePct: 6, hazardResistPct: 15 },
  },
  shadowstalker: {
    id: 'shadowstalker',
    name: 'Shadowstalker',
    description: 'Supple dusk-hide armor attuned to silent bows and lethal precision.',
    pieces: ['shadow_helm', 'shadow_body', 'shadow_legs', 'shadow_ring'],
    twoPieceLabel: '+5% Ranged Damage & +2% Crit Chance',
    twoPieceMods: { rangedDamagePct: 5, critChancePct: 2 },
    threePieceLabel: '+7% Ranged Damage & +4% Attack Speed',
    threePieceMods: { rangedDamagePct: 7, attackSpeedPct: 4 },
    fourPieceLabel: '+11% Ranged Damage, +6% Attack Speed & +3% Crit Chance',
    fourPieceMods: { rangedDamagePct: 11, attackSpeedPct: 6, critChancePct: 3 },
  },
  astral_arcanist: {
    id: 'astral_arcanist',
    name: 'Astral Arcanist',
    description: 'Star-woven silk vestments channeling violet leyline surges.',
    pieces: ['astral_helm', 'astral_body', 'astral_legs', 'astral_amulet'],
    twoPieceLabel: '+6% Magic Damage & -4% Blessing Drain',
    twoPieceMods: { magicDamagePct: 6, prayerCostReductionPct: 4 },
    threePieceLabel: '+8% Magic Damage, -6% Blessing Drain & +2% Lifesteal',
    threePieceMods: { magicDamagePct: 8, prayerCostReductionPct: 6, lifestealPct: 2 },
    fourPieceLabel: '+14% Magic Damage, +6% Crit Chance & +6% Lifesteal',
    fourPieceMods: { magicDamagePct: 14, critChancePct: 6, lifestealPct: 6 },
  },
  dragonite_warlord: {
    id: 'dragonite_warlord',
    name: 'Crimsonite Warlord',
    description: 'Crimson drake-forged plate radiating relentless fury.',
    pieces: ['dragonite_helm', 'dragonite_body', 'dragonite_legs', 'dragonite_shield'],
    twoPieceLabel: '+3% Damage Reduction & +60 Max HP',
    twoPieceMods: { damageReductionPct: 3, maxHpFlat: 60 },
    threePieceLabel: '+5% Melee Damage, +3% Damage Reduction & +110 Max HP',
    threePieceMods: { meleeDamagePct: 5, damageReductionPct: 3, maxHpFlat: 110 },
    fourPieceLabel: '+11% Melee Damage, +3% DR, +7% Lifesteal & +8% Crit Chance',
    fourPieceMods: { meleeDamagePct: 11, damageReductionPct: 3, lifestealPct: 7, critChancePct: 8 },
  },
  obsidian_juggernaut: {
    id: 'obsidian_juggernaut',
    name: 'Obsidian Juggernaut',
    description: 'Volcanic bastion armor quenched in the blood of the Ashen Citadel.',
    pieces: ['obsidian_helm', 'obsidian_body', 'obsidian_legs', 'obsidian_shield'],
    twoPieceLabel: '+4% Damage Reduction & +70 Max HP',
    twoPieceMods: { damageReductionPct: 4, maxHpFlat: 70 },
    threePieceLabel: '+6% Melee Damage, +3% Damage Reduction & +130 Max HP',
    threePieceMods: { meleeDamagePct: 6, damageReductionPct: 3, maxHpFlat: 130 },
    fourPieceLabel: '+12% Melee Damage, +3% DR, +10% Lifesteal & +25% Hazard Resist · Proc: Magma Retaliation',
    fourPieceMods: { meleeDamagePct: 12, damageReductionPct: 3, lifestealPct: 10, hazardResistPct: 25 },
    fourPieceProcId: 'obsidian_bastion',
    fourPieceProcLabel: 'Magma Retaliation: 22% on hit for +35% shockwave DMG & +3% Max HP heal',
  },
  voidforged_sovereign: {
    id: 'voidforged_sovereign',
    name: 'Voidforged Sovereign',
    description: 'Mythic starlight plate torn from the heralds of Azhurak.',
    pieces: ['void_helm', 'void_body', 'void_legs', 'void_amulet'],
    twoPieceLabel: '+7% All Damage & +4% Damage Reduction',
    twoPieceMods: { damagePct: 7, damageReductionPct: 4 },
    threePieceLabel: '+11% All Damage, +4% Damage Reduction & +150 Max HP',
    threePieceMods: { damagePct: 11, damageReductionPct: 4, maxHpFlat: 150 },
    fourPieceLabel: '+19% All Damage, +4% DR, +15% Attack Speed, +15% Drop Rate & +200 Max HP · Proc: Void Rift Ward',
    fourPieceMods: { damagePct: 19, damageReductionPct: 4, attackSpeedPct: 15, dropRatePct: 15, maxHpFlat: 200 },
    fourPieceProcId: 'void_kill_ward',
    fourPieceProcLabel: 'Void Rift Ward: 20% on hit for +40% armor-piercing cleave; kills grant Void Ward (-25% next hit)',
  },
  celestial_paragon: {
    id: 'celestial_paragon',
    name: 'Celestial Paragon',
    description: 'Apex astral regalia forged from fallen starlight.',
    pieces: ['celestial_helm', 'celestial_body', 'celestial_legs', 'celestial_shield'],
    twoPieceLabel: '+9% All Damage & +5% Damage Reduction',
    twoPieceMods: { damagePct: 9, damageReductionPct: 5 },
    threePieceLabel: '+13% All Damage, +5% Damage Reduction & +180 Max HP',
    threePieceMods: { damagePct: 13, damageReductionPct: 5, maxHpFlat: 180 },
    fourPieceLabel: '+23% All Damage, +4% DR, +18% Attack Speed, +20% Drop Rate & +270 Max HP · Proc: Starlight Radiance',
    fourPieceMods: { damagePct: 23, damageReductionPct: 4, attackSpeedPct: 18, dropRatePct: 20, maxHpFlat: 270 },
    fourPieceProcId: 'celestial_radiance',
    fourPieceProcLabel: 'Starlight Radiance: Every 4th attack deals +55% solar DMG & heals +4% Max HP',
  },
  // Ranged Armor Sets
  briar_leather: {
    id: 'briar_leather',
    name: 'Briar Leather',
    description: 'Supple stitched hide worn by forest trackers.',
    pieces: ['r_briar_helm', 'r_briar_body', 'r_briar_legs', 'r_briar_ring'],
    twoPieceLabel: '+3% Ranged Damage & +10 Max HP',
    twoPieceMods: { rangedDamagePct: 3, maxHpFlat: 10 },
    threePieceLabel: '+4% Ranged Damage & +15 Max HP',
    threePieceMods: { rangedDamagePct: 4, maxHpFlat: 15 },
    fourPieceLabel: '+8% Ranged Damage & +5% Attack Speed',
    fourPieceMods: { rangedDamagePct: 8, attackSpeedPct: 5 },
  },
  duskhide_ranger: {
    id: 'duskhide_ranger',
    name: 'Duskhide Ranger',
    description: 'Studded twilight leather favored by frontier bowmen.',
    pieces: ['r_dusk_helm', 'r_dusk_body', 'r_dusk_legs', 'r_dusk_amulet'],
    twoPieceLabel: '+4% Ranged Damage & +1% Crit Chance',
    twoPieceMods: { rangedDamagePct: 4, critChancePct: 1 },
    threePieceLabel: '+6% Ranged Damage & +25 Max HP',
    threePieceMods: { rangedDamagePct: 6, maxHpFlat: 25 },
    fourPieceLabel: '+9% Ranged Damage, +7% Attack Speed, +2% Crit Chance & +25 Max HP',
    fourPieceMods: { rangedDamagePct: 9, attackSpeedPct: 7, critChancePct: 2, maxHpFlat: 25 },
  },
  emerald_stalker: {
    id: 'emerald_stalker',
    name: 'Emerald Stalker',
    description: 'Verdant ranger garb laced with jade clasps.',
    pieces: ['r_em_helm', 'r_em_body', 'r_em_legs', 'r_em_ring'],
    twoPieceLabel: '+4% Ranged Damage & +2% Crit Chance',
    twoPieceMods: { rangedDamagePct: 4, critChancePct: 2 },
    threePieceLabel: '+7% Ranged Damage & +45 Max HP',
    threePieceMods: { rangedDamagePct: 7, maxHpFlat: 45 },
    fourPieceLabel: '+11% Ranged Damage, +3% Crit Chance, +10% Drop Rate & +45 Max HP',
    fourPieceMods: { rangedDamagePct: 11, critChancePct: 3, dropRatePct: 10, maxHpFlat: 45 },
  },
  wyvernscale_deadeye: {
    id: 'wyvernscale_deadeye',
    name: 'Wyvernscale Deadeye',
    description: 'Scaled drakehide engineered for lethal long-range volleys.',
    pieces: ['r_wyv_helm', 'r_wyv_body', 'r_wyv_legs', 'r_wyv_amulet'],
    twoPieceLabel: '+6% Ranged Damage & +3% Crit Chance',
    twoPieceMods: { rangedDamagePct: 6, critChancePct: 3 },
    threePieceLabel: '+10% Ranged Damage, +4% Attack Speed & +80 Max HP',
    threePieceMods: { rangedDamagePct: 10, attackSpeedPct: 4, maxHpFlat: 80 },
    fourPieceLabel: '+16% Ranged Damage, +8% Attack Speed, +4% Crit Chance & +100 Max HP',
    fourPieceMods: { rangedDamagePct: 16, attackSpeedPct: 8, critChancePct: 4, maxHpFlat: 100 },
  },
  void_ranger: {
    id: 'void_ranger',
    name: 'Voidstalker Sovereign',
    description: 'Phase-threaded ranger armor drawn from the shattered veil.',
    pieces: ['r_void_helm', 'r_void_body', 'r_void_legs', 'r_void_ring'],
    twoPieceLabel: '+8% Ranged Damage & +4% Damage Reduction',
    twoPieceMods: { rangedDamagePct: 8, damageReductionPct: 4 },
    threePieceLabel: '+12% Ranged Damage, +3% Damage Reduction, +4% Crit Chance & +120 Max HP',
    threePieceMods: { rangedDamagePct: 12, damageReductionPct: 3, critChancePct: 4, maxHpFlat: 120 },
    fourPieceLabel: '+20% Ranged Damage, +3% DR, +16% Attack Speed, +8% Crit Chance & +160 Max HP · Proc: Phase Barrage',
    fourPieceMods: { rangedDamagePct: 20, damageReductionPct: 3, attackSpeedPct: 16, critChancePct: 8, maxHpFlat: 160 },
    fourPieceProcId: 'void_barrage',
    fourPieceProcLabel: 'Phase Barrage: 22% on hit for +45% shadow bolt DMG & +15 Bloodlust Charge',
  },
  // Magic Armor Sets
  apprentice_weave: {
    id: 'apprentice_weave',
    name: 'Apprentice Weave',
    description: 'Air-runed linen vestments for fledgling spellweavers.',
    pieces: ['m_app_helm', 'm_app_body', 'm_app_legs', 'm_app_amulet'],
    twoPieceLabel: '+3% Magic Damage & -3% Blessing Drain',
    twoPieceMods: { magicDamagePct: 3, prayerCostReductionPct: 3 },
    threePieceLabel: '+5% Magic Damage & -3% Blessing Drain',
    threePieceMods: { magicDamagePct: 5, prayerCostReductionPct: 3 },
    fourPieceLabel: '+8% Magic Damage & +6% Global XP',
    fourPieceMods: { magicDamagePct: 8, globalXpPct: 6 },
  },
  emberweave_mage: {
    id: 'emberweave_mage',
    name: 'Emberweave Mage',
    description: 'Cinder-sewn battle robes crackling with fire glyphs.',
    pieces: ['m_emb_helm', 'm_emb_body', 'm_emb_legs', 'm_emb_ring'],
    twoPieceLabel: '+4% Magic Damage & +1% Crit Chance',
    twoPieceMods: { magicDamagePct: 4, critChancePct: 1 },
    threePieceLabel: '+6% Magic Damage & +25 Max HP',
    threePieceMods: { magicDamagePct: 6, maxHpFlat: 25 },
    fourPieceLabel: '+11% Magic Damage, +2% Crit Chance, +5% Lifesteal & +25 Max HP',
    fourPieceMods: { magicDamagePct: 11, critChancePct: 2, lifestealPct: 5, maxHpFlat: 25 },
  },
  tidebound_mystic: {
    id: 'tidebound_mystic',
    name: 'Tidebound Mystic',
    description: 'Deep-sea silk attuned to restorative water currents.',
    pieces: ['m_tide_helm', 'm_tide_body', 'm_tide_legs', 'm_tide_amulet'],
    twoPieceLabel: '+5% Magic Damage & -4% Blessing Drain',
    twoPieceMods: { magicDamagePct: 5, prayerCostReductionPct: 4 },
    threePieceLabel: '+8% Magic Damage, -6% Blessing Drain & +2% Lifesteal',
    threePieceMods: { magicDamagePct: 8, prayerCostReductionPct: 6, lifestealPct: 2 },
    fourPieceLabel: '+13% Magic Damage, +4% Lifesteal & +10% Food Healing',
    fourPieceMods: { magicDamagePct: 13, lifestealPct: 4, foodHealingPct: 10 },
  },
  runesage_archon: {
    id: 'runesage_archon',
    name: 'Runesage Archon',
    description: 'Inscribed archmage vestments pulsing with astral fury.',
    pieces: ['m_rune_helm', 'm_rune_body', 'm_rune_legs', 'm_rune_ring'],
    twoPieceLabel: '+7% Magic Damage & +2% Crit Chance',
    twoPieceMods: { magicDamagePct: 7, critChancePct: 2 },
    threePieceLabel: '+10% Magic Damage, -6% Blessing Drain & +80 Max HP',
    threePieceMods: { magicDamagePct: 10, prayerCostReductionPct: 6, maxHpFlat: 80 },
    fourPieceLabel: '+18% Magic Damage, +4% Crit Chance, +9% Lifesteal, -9% Blessing Drain & +100 Max HP',
    fourPieceMods: { magicDamagePct: 18, critChancePct: 4, lifestealPct: 9, prayerCostReductionPct: 9, maxHpFlat: 100 },
  },
  celestial_arcanist: {
    id: 'celestial_arcanist',
    name: 'Celestial Arcanist',
    description: 'Star-spun sovereign robes radiating cosmic spellpower.',
    pieces: ['m_cel_helm', 'm_cel_body', 'm_cel_legs', 'm_cel_amulet'],
    twoPieceLabel: '+9% Magic Damage & +4% Damage Reduction',
    twoPieceMods: { magicDamagePct: 9, damageReductionPct: 4 },
    threePieceLabel: '+13% Magic Damage, +4% Damage Reduction, +4% Crit Chance & +120 Max HP',
    threePieceMods: { magicDamagePct: 13, damageReductionPct: 4, critChancePct: 4, maxHpFlat: 120 },
    fourPieceLabel: '+22% Magic Damage, +3% DR, +12% Lifesteal, +8% Crit Chance & +180 Max HP · Proc: Cosmic Echo',
    fourPieceMods: { magicDamagePct: 22, damageReductionPct: 3, lifestealPct: 12, critChancePct: 8, maxHpFlat: 180 },
    fourPieceProcId: 'arcane_echo',
    fourPieceProcLabel: 'Cosmic Echo: 22% on cast for +45% starlight echo DMG & +6% Blessing Points',
  },
  // Ultra-Rare Boss / Void Cache Sets (5-Piece with Weapon!)
  doomblade_sovereign: {
    id: 'doomblade_sovereign',
    name: 'Doomblade Sovereign',
    description: 'Mythic melee war-regalia dropped only by Kaelor, Doomblade Titan or rarely Void Sovereign Caches.',
    pieces: ['doomblade_sword', 'doomblade_helm', 'doomblade_body', 'doomblade_legs', 'doomblade_shield'],
    twoPieceLabel: '+12% Melee Damage & +4% Damage Reduction',
    twoPieceMods: { meleeDamagePct: 12, damageReductionPct: 4 },
    threePieceLabel: '+18% Melee Damage, +4% Damage Reduction, +4% Lifesteal & +240 Max HP',
    threePieceMods: { meleeDamagePct: 18, damageReductionPct: 4, lifestealPct: 4, maxHpFlat: 240 },
    fourPieceLabel: '+34% Melee Damage, +4% DR, +10% Lifesteal, +16% Attack Speed & +360 Max HP · Proc: Bloodforged Reap',
    fourPieceMods: { meleeDamagePct: 34, damageReductionPct: 4, lifestealPct: 10, attackSpeedPct: 16, maxHpFlat: 360 },
    fourPieceProcId: 'doomblade_reap',
    fourPieceProcLabel: 'Bloodforged Reap: 25% on hit for +50% armor-piercing cleave & +4% Max HP siphon',
  },
  stormrend_phantom: {
    id: 'stormrend_phantom',
    name: 'Stormrend Phantom',
    description: 'Mythic ranged battlegear dropped only by Veyla, Tempest Empress or rarely Void Sovereign Caches.',
    pieces: ['stormrend_bow', 'stormrend_helm', 'stormrend_body', 'stormrend_legs', 'stormrend_amulet'],
    twoPieceLabel: '+12% Ranged Damage & +4% Crit Chance',
    twoPieceMods: { rangedDamagePct: 12, critChancePct: 4 },
    threePieceLabel: '+18% Ranged Damage, +4% Crit Chance, +8% Attack Speed & +180 Max HP',
    threePieceMods: { rangedDamagePct: 18, critChancePct: 4, attackSpeedPct: 8, maxHpFlat: 180 },
    fourPieceLabel: '+34% Ranged Damage, +4% Crit Chance, +14% Attack Speed, +22% Crit Damage & +300 Max HP · Proc: Tempest Salvo',
    fourPieceMods: { rangedDamagePct: 34, critChancePct: 4, attackSpeedPct: 14, critDamagePct: 22, maxHpFlat: 300 },
    fourPieceProcId: 'stormrend_tempest',
    fourPieceProcLabel: 'Tempest Salvo: 25% on hit for +50% lightning DMG & chills enemy next attack',
  },
  astral_eternity: {
    id: 'astral_eternity',
    name: 'Astral Eternity',
    description: 'Mythic arcane vestments dropped only by Thalor, Architect of Stars or rarely Void Sovereign Caches.',
    pieces: ['eternity_staff', 'eternity_helm', 'eternity_body', 'eternity_legs', 'eternity_ring'],
    twoPieceLabel: '+14% Magic Damage & -8% Blessing Drain',
    twoPieceMods: { magicDamagePct: 14, prayerCostReductionPct: 8 },
    threePieceLabel: '+20% Magic Damage, -12% Blessing Drain, +5% Lifesteal & +200 Max HP',
    threePieceMods: { magicDamagePct: 20, prayerCostReductionPct: 12, lifestealPct: 5, maxHpFlat: 200 },
    fourPieceLabel: '+34% Magic Damage, +11% Lifesteal, +10% Crit Chance, +10% Attack Speed, +14% Crit DMG & +300 Max HP · Proc: Eternal Supernova',
    fourPieceMods: { magicDamagePct: 34, lifestealPct: 11, critChancePct: 10, attackSpeedPct: 10, critDamagePct: 14, maxHpFlat: 300 },
    fourPieceProcId: 'astral_supernova',
    fourPieceProcLabel: 'Eternal Supernova: Every 3rd cast detonates for +65% armor-piercing DMG & +5% Max HP heal',
  },
  // Early/Mid Ranged & Magic Sets
  ironhide_scout: {
    id: 'ironhide_scout',
    name: 'Ironhide Scout',
    description: 'Riveted iron-studded hide crafted for fledgling skirmishers.',
    pieces: ['r_iron_helm', 'r_iron_body', 'r_iron_legs', 'r_iron_ring'],
    twoPieceLabel: '+3% Ranged Damage & +15 Max HP',
    twoPieceMods: { rangedDamagePct: 3, maxHpFlat: 15 },
    threePieceLabel: '+5% Ranged Damage & +20 Max HP',
    threePieceMods: { rangedDamagePct: 5, maxHpFlat: 20 },
    fourPieceLabel: '+9% Ranged Damage, +5% Attack Speed & +3% Crit Chance',
    fourPieceMods: { rangedDamagePct: 9, attackSpeedPct: 5, critChancePct: 3 },
  },
  redwood_stalker: {
    id: 'redwood_stalker',
    name: 'Redwood Stalker',
    description: 'Supple crimson-dyed leather reinforced with cobalt clasps.',
    pieces: ['r_red_helm', 'r_red_body', 'r_red_legs', 'r_red_amulet'],
    twoPieceLabel: '+4% Ranged Damage & +2% Crit Chance',
    twoPieceMods: { rangedDamagePct: 4, critChancePct: 2 },
    threePieceLabel: '+6% Ranged Damage & +35 Max HP',
    threePieceMods: { rangedDamagePct: 6, maxHpFlat: 35 },
    fourPieceLabel: '+11% Ranged Damage, +8% Attack Speed, +2% Crit Chance & +35 Max HP',
    fourPieceMods: { rangedDamagePct: 11, attackSpeedPct: 8, critChancePct: 2, maxHpFlat: 35 },
  },
  runethread_adept: {
    id: 'runethread_adept',
    name: 'Runethread Adept',
    description: 'Iron-stitched arcane cloth channeling steady elemental bolts.',
    pieces: ['m_runeth_helm', 'm_runeth_body', 'm_runeth_legs', 'm_runeth_amulet'],
    twoPieceLabel: '+4% Magic Damage & -4% Blessing Drain',
    twoPieceMods: { magicDamagePct: 4, prayerCostReductionPct: 4 },
    threePieceLabel: '+6% Magic Damage & -4% Blessing Drain',
    threePieceMods: { magicDamagePct: 6, prayerCostReductionPct: 4 },
    fourPieceLabel: '+9% Magic Damage, +3% Crit Chance & +6% Global XP',
    fourPieceMods: { magicDamagePct: 9, critChancePct: 3, globalXpPct: 6 },
  },
  cobalt_mystic: {
    id: 'cobalt_mystic',
    name: 'Cobalt Mystic',
    description: 'Sapphire-threaded vestments humming with mid-tier leyline energy.',
    pieces: ['m_cob_helm', 'm_cob_body', 'm_cob_legs', 'm_cob_ring'],
    twoPieceLabel: '+5% Magic Damage & -4% Blessing Drain',
    twoPieceMods: { magicDamagePct: 5, prayerCostReductionPct: 4 },
    threePieceLabel: '+7% Magic Damage, -5% Blessing Drain & +35 Max HP',
    threePieceMods: { magicDamagePct: 7, prayerCostReductionPct: 5, maxHpFlat: 35 },
    fourPieceLabel: '+11% Magic Damage, +5% Lifesteal & +35 Max HP',
    fourPieceMods: { magicDamagePct: 11, lifestealPct: 5, maxHpFlat: 35 },
  },
  // 7 Non-Combat Skilling Outfits (zero combat damage stats!)
  sk_cutpurse: {
    id: 'sk_cutpurse',
    name: 'Nightveil Cutpurse',
    description: 'Shadow-stitched heist garb built for nimble fingers and deep purses.',
    pieces: ['sk_thief_helm', 'sk_thief_body', 'sk_thief_legs', 'sk_thief_offhand'],
    twoPieceLabel: '+4% Heist Success & +4% Gold',
    twoPieceMods: { thievingSuccessPct: 4, goldPct: 4 },
    threePieceLabel: '+5% Heist Success, +8% Gold & +5% Double Heist',
    threePieceMods: { thievingSuccessPct: 5, goldPct: 8, skillDoublingPct: { thieving: 5 } },
    fourPieceLabel: '+7% Heist Success, +10% Double Heist & -8% Interval',
    fourPieceMods: { thievingSuccessPct: 7, skillDoublingPct: { thieving: 10 }, skillIntervalReductionPct: { thieving: 8 } },
  },
  sk_hearthchef: {
    id: 'sk_hearthchef',
    name: 'Hearthchef',
    description: 'Flame-proof kitchen attire crafted for bountiful feasts.',
    pieces: ['sk_cook_helm', 'sk_cook_body', 'sk_cook_legs', 'sk_cook_offhand'],
    twoPieceLabel: '+4% Cooking Masterwork & +3% Double Cook',
    twoPieceMods: { skillMasterworkPct: { cooking: 4 }, skillDoublingPct: { cooking: 3 } },
    threePieceLabel: '+6% Cooking Masterwork & +5% Double Cook',
    threePieceMods: { skillMasterworkPct: { cooking: 6 }, skillDoublingPct: { cooking: 5 } },
    fourPieceLabel: '+10% Masterwork, +10% Food Healing & +10% Cooking XP',
    fourPieceMods: { skillMasterworkPct: { cooking: 10 }, foodHealingPct: 10, skillXpPct: { cooking: 10 } },
  },
  sk_verdant: {
    id: 'sk_verdant',
    name: 'Verdant Keeper',
    description: 'Sun-blessed botanical vestments accelerating every plot.',
    pieces: ['sk_farm_helm', 'sk_farm_body', 'sk_farm_legs', 'sk_farm_offhand'],
    twoPieceLabel: '+6% Harvest Yield & +4% Growth Speed',
    twoPieceMods: { farmYieldPct: 6, farmSpeedPct: 4 },
    threePieceLabel: '+10% Harvest Yield & +6% Growth Speed',
    threePieceMods: { farmYieldPct: 10, farmSpeedPct: 6 },
    fourPieceLabel: '+14% Harvest Yield, +10% Growth Speed & +10% Farming XP',
    fourPieceMods: { farmYieldPct: 14, farmSpeedPct: 10, skillXpPct: { cultivating: 10 } },
  },
  sk_forgewarden: {
    id: 'sk_forgewarden',
    name: 'Forgewarden',
    description: 'Soot-blackened leatherwork shielding miners, master smiths, and salvagers.',
    pieces: ['sk_mine_helm', 'sk_mine_body', 'sk_mine_legs', 'sk_mine_offhand'],
    twoPieceLabel: '+4% Double Ore & +4% Smithing/Salvaging Masterwork',
    twoPieceMods: { skillDoublingPct: { mining: 4 }, skillMasterworkPct: { smithing: 4, salvaging: 4 } },
    threePieceLabel: '+6% Double Ore & +6% Smithing/Salvaging Masterwork',
    threePieceMods: { skillDoublingPct: { mining: 6 }, skillMasterworkPct: { smithing: 6, salvaging: 6 } },
    fourPieceLabel: '+8% Double Ore, +8% Masterwork & -6% Interval (Mining/Smithing/Salvaging)',
    fourPieceMods: { skillDoublingPct: { mining: 8 }, skillMasterworkPct: { smithing: 8, salvaging: 8 }, skillIntervalReductionPct: { mining: 6, smithing: 6, salvaging: 6 } },
  },
  sk_wildwood: {
    id: 'sk_wildwood',
    name: 'Wildwood Angler',
    description: 'Weatherproof woodland garb prized by loggers and river captains.',
    pieces: ['sk_wood_helm', 'sk_wood_body', 'sk_wood_legs', 'sk_wood_offhand'],
    twoPieceLabel: '+4% Double Logs & Fish',
    twoPieceMods: { skillDoublingPct: { woodcutting: 4, fishing: 4 } },
    threePieceLabel: '+6% Double Logs & Fish',
    threePieceMods: { skillDoublingPct: { woodcutting: 6, fishing: 6 } },
    fourPieceLabel: '+10% Double Logs & Fish & +8% Pet Chance',
    fourPieceMods: { skillDoublingPct: { woodcutting: 10, fishing: 10 }, petChancePct: 5 },
  },
  sk_artisan: {
    id: 'sk_artisan',
    name: 'Arcane Artisan',
    description: 'Glass-buttoned studio coat tailored for alchemists and jewelers.',
    pieces: ['sk_alch_helm', 'sk_alch_body', 'sk_alch_legs', 'sk_alch_offhand'],
    twoPieceLabel: '+4% Alchemy/Crafting/Bowcraft Masterwork',
    twoPieceMods: { skillMasterworkPct: { alchemy: 4, crafting: 4, fletching: 4 } },
    threePieceLabel: '+6% Masterwork & +4% Double Brew/Craft',
    threePieceMods: { skillMasterworkPct: { alchemy: 6, crafting: 6, fletching: 6 }, skillDoublingPct: { alchemy: 4, crafting: 4 } },
    fourPieceLabel: '+10% Masterwork & +6% Double Brew/Craft',
    fourPieceMods: { skillMasterworkPct: { alchemy: 10, crafting: 10, fletching: 10 }, skillDoublingPct: { alchemy: 6, crafting: 6 } },
  },
  sk_strider: {
    id: 'sk_strider',
    name: 'Trailstrider',
    description: 'Featherweight cloak-harness built for hunters and acrobats.',
    pieces: ['sk_hunt_helm', 'sk_hunt_body', 'sk_hunt_legs', 'sk_hunt_offhand', 'sk_hunt_weapon'],
    twoPieceLabel: '+5% Trap Dodge & +6% Double Hunting Loot',
    twoPieceMods: { agilityDodgePct: 5, skillDoublingPct: { hunting: 6 } },
    threePieceLabel: '+7% Trap Dodge, +8% Double Hunting & +8% Gold',
    threePieceMods: { agilityDodgePct: 7, skillDoublingPct: { hunting: 8 }, goldPct: 8 },
    fourPieceLabel: '+10% Trap Dodge, +12% Double Hunting, +12% Gold & -6% Interval',
    fourPieceMods: { agilityDodgePct: 10, skillDoublingPct: { hunting: 12 }, goldPct: 12, skillIntervalReductionPct: { hunting: 6, agility: 6 } },
  },
  sk_beastmaster: {
    id: 'sk_beastmaster',
    name: 'Beastmaster',
    description: 'Wildwood pelt-and-brass regalia attuned to companions and mystery eggs.',
    pieces: ['sk_beast_helm', 'sk_beast_body', 'sk_beast_legs', 'sk_beast_offhand', 'sk_beast_weapon'],
    twoPieceLabel: '+5% Pet Chance & +10% Egg Hatch Speed',
    twoPieceMods: { petChancePct: 5, eggHatchSpeedPct: 10 },
    threePieceLabel: '+10% Beastcraft XP & +10% Pet Bond XP',
    threePieceMods: { skillXpPct: { beastcraft: 10 }, petBondXpPct: 10 },
    fourPieceLabel: '-10% Beastcraft Interval, +12% Pet Chance & +15% Egg Hatch Speed',
    fourPieceMods: { skillIntervalReductionPct: { beastcraft: 10 }, petChancePct: 7, eggHatchSpeedPct: 15 },
  },
};

export const SKILLING_SET_BY_SKILL: Partial<Record<NonCombatSkillId, ArmorSetId>> = {
  thieving: 'sk_cutpurse',
  cooking: 'sk_hearthchef',
  cultivating: 'sk_verdant',
  mining: 'sk_forgewarden',
  smithing: 'sk_forgewarden',
  salvaging: 'sk_forgewarden',
  woodcutting: 'sk_wildwood',
  fishing: 'sk_wildwood',
  alchemy: 'sk_artisan',
  crafting: 'sk_artisan',
  fletching: 'sk_artisan',
  hunting: 'sk_strider',
  agility: 'sk_strider',
  beastcraft: 'sk_beastmaster',
};

const T_FILTERS = {
  oak: 'none',
  ash: 'hue-rotate(15deg) brightness(1.08)',
  yew: 'hue-rotate(55deg) saturate(1.15)',
  ironwood: 'grayscale(0.55) brightness(0.92)',
  elder: 'hue-rotate(135deg) saturate(1.3)',
  copper: 'sepia(0.75) hue-rotate(-18deg) saturate(2.3) brightness(1.05)',
  iron: 'grayscale(1) brightness(0.88) contrast(1.25)',
  steel: 'grayscale(1) brightness(1.42) contrast(1.12)',
  mithril: 'sepia(0.45) hue-rotate(192deg) saturate(3.2) brightness(1.12)',
  adamant: 'sepia(0.5) hue-rotate(72deg) saturate(2.2) brightness(0.84)',
  emerald: 'sepia(0.45) hue-rotate(102deg) saturate(3.5) brightness(1.18)',
  runite: 'sepia(0.45) hue-rotate(152deg) saturate(3.4) brightness(1.22)',
  dragon: 'sepia(0.55) hue-rotate(322deg) saturate(3.8) brightness(1.02)',
  dragonite: 'sepia(0.55) hue-rotate(322deg) saturate(3.8) brightness(1.04)',
  obsidian: 'brightness(0.58) contrast(1.52) saturate(1.6) hue-rotate(255deg)',
  void: 'sepia(0.5) hue-rotate(252deg) saturate(4.0) brightness(1.22)',
  celestial: 'sepia(0.2) hue-rotate(172deg) saturate(2.4) brightness(1.44) drop-shadow(0 0 5px rgba(155,235,255,0.85))',
  crimson: 'hue-rotate(325deg) saturate(2.1)',
  gold: 'sepia(0.85) saturate(2.6) brightness(1.12)',
};

export function getItemTierKey(itemId: string): string | null {
  const base = itemId.replace(/^(?:shiny|eternal)_/, '');
  if (base.startsWith('celestial_') || base.startsWith('m_cel_') || base.startsWith('eternity_') || base === 'ring_celestial_halo' || base.includes('_celestial')) return 'celestial';
  if (base.startsWith('void_') || base.startsWith('r_void_') || base.startsWith('stormrend_') || base === 'amulet_void_sovereign' || base.includes('_void')) return 'void';
  if (base.startsWith('obsidian_') || base === 'ring_obsidian_reaper' || base.includes('_obsidian')) return 'obsidian';
  if (base.startsWith('dragonite_') || base.startsWith('r_wyv_') || base.startsWith('doomblade_') || base === 'amulet_dragonite_might' || base.includes('_dragonite')) return 'dragonite';
  if (base.startsWith('runite_') || base.startsWith('m_rune_') || base === 'ring_runite_sage' || base.includes('_runite')) return 'runite';
  if (base.startsWith('emerald_') || base.startsWith('r_em_') || base.includes('_emerald')) return 'emerald';
  if (base.startsWith('adamant_') || base === 'ring_adamant_guard' || base.includes('_adamant')) return 'adamant';
  if (base.startsWith('mithril_') || base.startsWith('m_tide_') || base === 'amulet_mithril_grace' || base.includes('_mithril')) return 'mithril';
  if (base.startsWith('steel_') || base.startsWith('r_dusk_') || base.startsWith('m_emb_') || base === 'ring_silverite_loop' || base.includes('_steel')) return 'silverite';
  if (base.startsWith('iron_') || base === 'amulet_iron_charm' || base.includes('_iron')) return 'iron';
  if (base.startsWith('bronze_') || base.startsWith('r_briar_') || base.startsWith('m_app_') || base === 'ring_copper_band' || base.includes('_bronze')) return 'copper';
  return null;
}

const ITEM_LIST: ItemDef[] = [
  // ============ LOGS ============
  { id: 'log_oak', name: 'Alder Log', kind: 'resource', rarity: 'common', value: 4, description: 'Sturdy timber from Whispering Woods.', spriteKey: 'item_log' },
  { id: 'log_willow', name: 'Briarwood Log', kind: 'resource', rarity: 'common', value: 9, description: 'Pliant river wood ideal for bows.', spriteKey: 'item_log', spriteFilter: 'hue-rotate(42deg) saturate(1.15)' },
  { id: 'log_maple', name: 'Redwood Log', kind: 'resource', rarity: 'uncommon', value: 18, description: 'Dense crimson-grained timber.', spriteKey: 'item_log', spriteFilter: 'hue-rotate(-18deg) saturate(1.3)' },
  { id: 'log_yew', name: 'Duskwood Log', kind: 'resource', rarity: 'uncommon', value: 32, description: 'Ancient darkwood favored by master bowyers.', spriteKey: 'item_log', spriteFilter: 'hue-rotate(60deg) brightness(0.88)' },
  { id: 'log_ironwood', name: 'Ironwood Log', kind: 'resource', rarity: 'rare', value: 58, description: 'Hard as forged iron.', spriteKey: 'item_log', spriteFilter: T_FILTERS.ironwood },
  { id: 'log_elder', name: 'Heartwood Log', kind: 'resource', rarity: 'rare', value: 95, description: 'Hums with faint emerald lifeforce.', spriteKey: 'item_log', spriteFilter: T_FILTERS.elder },
  { id: 'log_ashen', name: 'Emberwood Log', kind: 'resource', rarity: 'epic', value: 150, description: 'Warm charcoal timber from volcanic ridges.', spriteKey: 'item_log', spriteFilter: T_FILTERS.obsidian },
  { id: 'log_void', name: 'Voidwood Log', kind: 'resource', rarity: 'legendary', value: 260, description: 'Weightless bark drifted from the shattered void.', spriteKey: 'item_log', spriteFilter: T_FILTERS.void },

  // ============ ORES ============
  { id: 'ore_bronze', name: 'Copper Ore', kind: 'resource', rarity: 'common', value: 6, description: 'Ruddy native ore dug from shallow veins; smelts straight into Copper Bars.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.copper },
  { id: 'ore_iron', name: 'Iron Ore', kind: 'resource', rarity: 'common', value: 11, description: 'Reliable dark metal ore.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.iron },
  { id: 'ore_steel', name: 'Silverite Ore', kind: 'resource', rarity: 'uncommon', value: 20, description: 'Pale gleaming mineral that smelts straight into Silverite Bars.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.steel },
  { id: 'ore_mithril', name: 'Cobalt Ore', kind: 'resource', rarity: 'uncommon', value: 36, description: 'Light sapphire-tinted ore.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.mithril },
  { id: 'ore_adamant', name: 'Malachite Ore', kind: 'resource', rarity: 'uncommon', value: 52, description: 'Hard mossy-green ore that smelts straight into Malachite Bars.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.adamant },
  { id: 'ore_emerald', name: 'Emerald Ore', kind: 'resource', rarity: 'rare', value: 70, description: 'Vein-grown crystal ore prized across Thornkeep.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.emerald },
  { id: 'ore_runite', name: 'Aetherite Ore', kind: 'resource', rarity: 'rare', value: 120, description: 'Vibrant cyan metal resonating with runes.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.runite },
  { id: 'ore_dragonite', name: 'Crimsonite Ore', kind: 'resource', rarity: 'epic', value: 165, description: 'Crimson drake-vein ore that smelts straight into Crimsonite Bars.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.dragonite },
  { id: 'ore_obsidian', name: 'Obsidian Ore', kind: 'resource', rarity: 'epic', value: 210, description: 'Razor-sharp volcanic glass.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.obsidian },
  { id: 'ore_void', name: 'Voidstone Ore', kind: 'resource', rarity: 'legendary', value: 380, description: 'Star-forged ore pulsing with cosmic energy.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.void },
  { id: 'ore_celestial', name: 'Celestial Ore', kind: 'resource', rarity: 'mythic', value: 520, description: 'Radiant starlight ore fallen from the shattered heavens.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.celestial },
  // Legacy ores kept for backwards save compatibility
  { id: 'ore_copper', name: 'Weathered Copper Chunk', kind: 'resource', rarity: 'common', value: 6, description: 'Weathered mineral relic. Safe to sell.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.copper },
  { id: 'ore_tin', name: 'Tarnished Ore Shard', kind: 'resource', rarity: 'common', value: 6, description: 'Weathered mineral relic. Safe to sell.', spriteKey: 'item_ore', spriteFilter: T_FILTERS.steel },
  { id: 'ore_coal', name: 'Charred Slag', kind: 'resource', rarity: 'common', value: 14, description: 'Burnt kiln residue. Safe to sell.', spriteKey: 'item_ore', spriteFilter: 'grayscale(1) brightness(0.5)' },

  // ============ BARS ============
  { id: 'bar_bronze', name: 'Copper Bar', kind: 'resource', rarity: 'common', value: 18, description: 'Smelted from native Copper Ore.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.copper },
  { id: 'bar_iron', name: 'Iron Bar', kind: 'resource', rarity: 'common', value: 28, description: 'Smelted from Iron Ore.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.iron },
  { id: 'bar_steel', name: 'Silverite Bar', kind: 'resource', rarity: 'uncommon', value: 52, description: 'Smelted from pale Silverite Ore.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.steel },
  { id: 'bar_mithril', name: 'Cobalt Bar', kind: 'resource', rarity: 'uncommon', value: 92, description: 'Smelted from Cobalt Ore.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.mithril },
  { id: 'bar_adamant', name: 'Malachite Bar', kind: 'resource', rarity: 'uncommon', value: 125, description: 'Smelted from Malachite Ore.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.adamant },
  { id: 'bar_emerald', name: 'Emerald Bar', kind: 'resource', rarity: 'rare', value: 165, description: 'Smelted from Emerald Ore.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.emerald },
  { id: 'bar_runite', name: 'Aetherite Bar', kind: 'resource', rarity: 'rare', value: 280, description: 'Smelted from Aetherite Ore.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.runite },
  { id: 'bar_dragonite', name: 'Crimsonite Bar', kind: 'resource', rarity: 'epic', value: 390, description: 'Smelted from Crimsonite Ore.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.dragonite },
  { id: 'bar_obsidian', name: 'Obsidian Bar', kind: 'resource', rarity: 'epic', value: 490, description: 'Smelted from Obsidian Ore.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.obsidian },
  { id: 'bar_void', name: 'Voidforged Bar', kind: 'resource', rarity: 'legendary', value: 920, description: 'Smelted from Voidstone Ore.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.void },
  { id: 'bar_celestial', name: 'Celestial Bar', kind: 'resource', rarity: 'mythic', value: 1350, description: 'Smelted from Celestial Ore.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.celestial },

  // ============ RAW & COOKED FISH ============
  { id: 'fish_raw_shrimp', name: 'Raw Minnow', kind: 'resource', rarity: 'common', value: 5, description: 'Small river catch.', spriteKey: 'item_raw_fish' },
  { id: 'fish_raw_trout', name: 'Raw Trout', kind: 'resource', rarity: 'common', value: 12, description: 'Speckled woodland fish.', spriteKey: 'item_raw_fish', spriteFilter: 'hue-rotate(30deg)' },
  { id: 'fish_raw_salmon', name: 'Raw Salmon', kind: 'resource', rarity: 'uncommon', value: 24, description: 'Rich pink fillet.', spriteKey: 'item_raw_fish', spriteFilter: 'hue-rotate(-35deg) saturate(1.3)' },
  { id: 'fish_raw_lobster', name: 'Raw Abyssal Crab', kind: 'resource', rarity: 'uncommon', value: 48, description: 'Armored coastal crustacean.', spriteKey: 'item_raw_fish', spriteFilter: T_FILTERS.dragon },
  { id: 'fish_raw_shark', name: 'Raw Ironfin', kind: 'resource', rarity: 'rare', value: 92, description: 'Ferocious deepwater predator.', spriteKey: 'item_raw_fish', spriteFilter: T_FILTERS.mithril },
  { id: 'fish_raw_manta', name: 'Raw Starlight Manta', kind: 'resource', rarity: 'epic', value: 165, description: 'Glows faintly with lunar luminescence.', spriteKey: 'item_raw_fish', spriteFilter: T_FILTERS.void },
  { id: 'fish_raw_leviathan', name: 'Raw Void Leviathan', kind: 'resource', rarity: 'legendary', value: 310, description: 'Mythic beast dragged from sunken rifts.', spriteKey: 'item_raw_fish', spriteFilter: 'hue-rotate(250deg) saturate(1.8) brightness(1.15)' },

  { id: 'food_minnow', name: 'Seared Minnow', kind: 'food', rarity: 'common', value: 12, healAmount: 35, description: 'Restores 35 HP.', spriteKey: 'item_food_minnow' },
  { id: 'food_trout', name: 'Herb-Crusted Trout', kind: 'food', rarity: 'common', value: 26, healAmount: 75, description: 'Restores 75 HP.', spriteKey: 'item_food_trout' },
  { id: 'food_salmon', name: 'Spiced Salmon', kind: 'food', rarity: 'uncommon', value: 52, healAmount: 130, description: 'Restores 130 HP.', spriteKey: 'item_food_salmon' },
  { id: 'food_crab', name: 'Gilded Crab Feast', kind: 'food', rarity: 'uncommon', value: 105, healAmount: 210, description: 'Restores 210 HP.', spriteKey: 'item_food_crab' },
  { id: 'food_ironfin', name: 'Ironfin Roast', kind: 'food', rarity: 'rare', value: 190, healAmount: 320, description: 'Restores 320 HP.', spriteKey: 'item_food_ironfin' },
  { id: 'food_manta', name: 'Starlight Banquet', kind: 'food', rarity: 'epic', value: 340, healAmount: 480, description: 'Restores 480 HP.', spriteKey: 'item_food_manta' },
  { id: 'food_leviathan', name: 'Leviathan Ambrosia', kind: 'food', rarity: 'legendary', value: 650, healAmount: 720, description: 'Restores 720 HP.', spriteKey: 'item_food_leviathan' },

  // ============ HERBS, CROPS & SEEDS ============
  { id: 'herb_moonleaf', name: 'Moonleaf', kind: 'resource', rarity: 'common', value: 14, description: 'Silver-edged alchemy herb.', spriteKey: 'item_herb' },
  { id: 'herb_bloodroot', name: 'Bloodroot', kind: 'resource', rarity: 'uncommon', value: 32, description: 'Crimson root radiating vigor.', spriteKey: 'item_herb', spriteFilter: T_FILTERS.dragon },
  { id: 'herb_frostbloom', name: 'Frostbloom', kind: 'resource', rarity: 'rare', value: 65, description: 'Chilled petal used for resilience elixirs.', spriteKey: 'item_herb', spriteFilter: T_FILTERS.mithril },
  { id: 'herb_voidshade', name: 'Voidshade', kind: 'resource', rarity: 'epic', value: 135, description: 'Rare luminescent blossom grown in dark soil.', spriteKey: 'item_herb', spriteFilter: T_FILTERS.void },
  { id: 'crop_turnip', name: 'Gloom Turnip', kind: 'food', rarity: 'common', value: 18, healAmount: 55, description: 'Earthy crop that restores 55 HP.', spriteKey: 'item_herb', spriteFilter: 'hue-rotate(30deg) brightness(1.05)' },
  { id: 'crop_sunberry', name: 'Emberberry', kind: 'food', rarity: 'uncommon', value: 45, healAmount: 155, description: 'Sweet glowing berries that restore 155 HP.', spriteKey: 'item_herb', spriteFilter: 'hue-rotate(-40deg) saturate(1.5)' },
  { id: 'crop_spiritfruit', name: 'Spiritfruit', kind: 'food', rarity: 'rare', value: 130, healAmount: 360, description: 'Radiant fruit restoring 360 HP.', spriteKey: 'item_herb', spriteFilter: T_FILTERS.gold },

  { id: 'seed_turnip', name: 'Turnip Seeds', kind: 'seed', rarity: 'common', value: 15, description: 'Grow Gloom Turnips in Allotment plots.', spriteKey: 'item_herb', cropOutputId: 'crop_turnip', cropType: 'allotment', growTimeMs: 45_000, farmXp: 160, yieldMin: 4, yieldMax: 8 },
  { id: 'seed_sunberry', name: 'Emberberry Seeds', kind: 'seed', rarity: 'uncommon', value: 55, description: 'Grow Emberberries in Allotment plots.', spriteKey: 'item_herb', spriteFilter: 'hue-rotate(-40deg) saturate(1.5)', cropOutputId: 'crop_sunberry', cropType: 'allotment', growTimeMs: 90_000, farmXp: 450, yieldMin: 4, yieldMax: 9 },
  { id: 'seed_moonleaf', name: 'Moonleaf Spores', kind: 'seed', rarity: 'common', value: 30, description: 'Grow Moonleaf in Herb patches.', spriteKey: 'item_herb', cropOutputId: 'herb_moonleaf', cropType: 'herb', growTimeMs: 60_000, farmXp: 240, yieldMin: 3, yieldMax: 7 },
  { id: 'seed_bloodroot', name: 'Bloodroot Spores', kind: 'seed', rarity: 'uncommon', value: 75, description: 'Grow Bloodroot in Herb patches.', spriteKey: 'item_herb', spriteFilter: T_FILTERS.dragon, cropOutputId: 'herb_bloodroot', cropType: 'herb', growTimeMs: 120_000, farmXp: 720, yieldMin: 3, yieldMax: 7 },
  { id: 'seed_frostbloom', name: 'Frostbloom Spores', kind: 'seed', rarity: 'rare', value: 150, description: 'Grow Frostbloom in Herb patches.', spriteKey: 'item_herb', spriteFilter: T_FILTERS.mithril, cropOutputId: 'herb_frostbloom', cropType: 'herb', growTimeMs: 180_000, farmXp: 1450, yieldMin: 3, yieldMax: 8 },
  { id: 'seed_voidshade', name: 'Voidshade Spores', kind: 'seed', rarity: 'epic', value: 320, description: 'Grow Voidshade in Herb patches.', spriteKey: 'item_herb', spriteFilter: T_FILTERS.void, cropOutputId: 'herb_voidshade', cropType: 'herb', growTimeMs: 240_000, farmXp: 2850, yieldMin: 3, yieldMax: 8 },
  { id: 'seed_spirit', name: 'Spirit Sapling', kind: 'seed', rarity: 'rare', value: 240, description: 'Grow Spiritfruit in Spirit Groves.', spriteKey: 'item_herb', spriteFilter: T_FILTERS.gold, cropOutputId: 'crop_spiritfruit', cropType: 'spirit', growTimeMs: 300_000, farmXp: 4400, yieldMin: 4, yieldMax: 10 },

  // ============ MONSTER LOOT & MATERIALS ============
  { id: 'mat_bones', name: 'Ancient Bones', kind: 'bone', rarity: 'common', value: 10, prayerRestore: 20, description: 'Offer to restore 26 Blessing Points & gain Blessings XP. (Woods & early Hunting)', spriteKey: 'item_bones' },
  { id: 'mat_crypt_bones', name: 'Crypt Bones', kind: 'bone', rarity: 'uncommon', value: 32, prayerRestore: 38, description: 'Chill tomb-bleached remains. Restores 50 Blessing Points. (Sunken Bone Crypts)', spriteKey: 'item_bones', spriteFilter: 'hue-rotate(175deg) saturate(0.85) brightness(1.08)' },
  { id: 'mat_ashen_bones', name: 'Ashen Bones', kind: 'bone', rarity: 'uncommon', value: 58, prayerRestore: 60, description: 'Scorched marrow glowing faintly with embers. Restores 78 Blessing Points. (Ashen Citadel)', spriteKey: 'item_bones', spriteFilter: T_FILTERS.copper },
  { id: 'mat_dragon_bones', name: 'Dragon Bones', kind: 'bone', rarity: 'rare', value: 95, prayerRestore: 90, description: 'Dense wyrm-bone steeped in ancient might. Restores 117 Blessing Points. (Dreadspire Ridge)', spriteKey: 'item_bones', spriteFilter: T_FILTERS.gold },
  { id: 'mat_void_bones', name: 'Void-Touched Bones', kind: 'bone', rarity: 'epic', value: 240, prayerRestore: 145, description: 'Radiating astral ashes. Restores 189 Blessing Points. (Shattered Void)', spriteKey: 'item_bones', spriteFilter: T_FILTERS.void },
  { id: 'mat_astral_bones', name: 'Astral Relic Bones', kind: 'bone', rarity: 'legendary', value: 420, prayerRestore: 220, description: 'Starlit celestial remains from the Sanctum. Restores 286 Blessing Points. (Astral Sanctum)', spriteKey: 'item_bones', spriteFilter: 'hue-rotate(48deg) saturate(2.4) brightness(1.35)' },
  { id: 'mat_hide_soft', name: 'Beast Hide', kind: 'material', rarity: 'common', value: 14, description: 'Sturdy hide for ranger armor.', spriteKey: 'item_hide' },
  { id: 'mat_hide_shadow', name: 'Shadow Pelt', kind: 'material', rarity: 'rare', value: 78, description: 'Light-absorbing hide from nocturnal predators.', spriteKey: 'item_hide', spriteFilter: T_FILTERS.obsidian },
  { id: 'mat_hide_dragon', name: 'Wyvern Scale', kind: 'material', rarity: 'epic', value: 190, description: 'Impenetrable draconic hide.', spriteKey: 'item_hide', spriteFilter: T_FILTERS.dragon },
  { id: 'mat_emerald', name: 'Cut Emerald', kind: 'material', rarity: 'rare', value: 180, description: 'Faceted green jewel used in rings, amulets, and Emerald gear.', spriteKey: 'item_gem' },
  { id: 'mat_ruby', name: 'Blood Ruby', kind: 'material', rarity: 'rare', value: 210, description: 'Fiery crimson gemstone.', spriteKey: 'item_gem', spriteFilter: T_FILTERS.dragon },
  { id: 'mat_void_crystal', name: 'Void Crystal', kind: 'material', rarity: 'legendary', value: 850, description: 'Pure crystallized rift energy used for Refining and Voidforged gear.', spriteKey: 'item_void_crystal' },
  { id: 'mat_refine_stone', name: 'Refinement Stone', kind: 'material', rarity: 'rare', value: 300, description: 'Enhances equipped gear (+0 to +20) at the Forge.', spriteKey: 'item_gem', spriteFilter: T_FILTERS.gold },

  // ============ SALVAGE MATERIAL (Skill #22: Salvaging) ============
  { id: 'ess_ember_dust', name: 'Ember Dust', kind: 'material', rarity: 'uncommon', value: 28, description: 'Universal glowing dust reclaimed from dismantling equipment. Spent at the Salvaging Workbench.', spriteKey: 'item_rune', spriteFilter: T_FILTERS.copper },

  // ============ POTIONS (Charged!) ============
  { id: 'pot_xp_1', name: 'Scholar Draught', kind: 'potion', rarity: 'uncommon', value: 140, slot: 'potion', potionCharges: 25, description: '+10% Global XP (25 charges).', spriteKey: 'item_potion', spriteFilter: T_FILTERS.gold, modifiers: { globalXpPct: 10 } },
  { id: 'pot_swift_1', name: 'Swift-Hands Draught', kind: 'potion', rarity: 'common', value: 110, slot: 'potion', potionCharges: 20, description: '-6% Global Interval & +5% Global XP (20 charges).', spriteKey: 'item_potion', spriteFilter: T_FILTERS.iron, modifiers: { intervalReductionPct: 6, globalXpPct: 5 } },
  { id: 'pot_gather_1', name: 'Harvester Tonic', kind: 'potion', rarity: 'uncommon', value: 160, slot: 'potion', potionCharges: 25, description: '+12% Double Loot & -8% Interval (25 charges).', spriteKey: 'item_potion', spriteFilter: T_FILTERS.emerald, modifiers: { doublingPct: 12, intervalReductionPct: 8 } },
  { id: 'pot_prospect_1', name: "Prospector's Brew", kind: 'potion', rarity: 'uncommon', value: 200, slot: 'potion', potionCharges: 25, description: '+10% Double Loot & +8% Gold (25 charges).', spriteKey: 'item_potion', spriteFilter: T_FILTERS.copper, modifiers: { doublingPct: 10, goldPct: 8 } },
  { id: 'pot_preserve_1', name: 'Masterwork Elixir', kind: 'potion', rarity: 'rare', value: 240, slot: 'potion', potionCharges: 25, description: '+15% Artisan Masterwork Chance (25 charges).', spriteKey: 'item_potion', spriteFilter: T_FILTERS.mithril, modifiers: { masterworkPct: 15 } },
  { id: 'pot_combat_1', name: 'Fury Vial', kind: 'potion', rarity: 'rare', value: 280, slot: 'potion', potionCharges: 30, description: '+12% All Damage & +6% Crit Chance (30 charges).', spriteKey: 'item_potion', spriteFilter: T_FILTERS.dragon, modifiers: { damagePct: 12, critChancePct: 6 } },
  { id: 'pot_dr_1', name: 'Bastion Philter', kind: 'potion', rarity: 'epic', value: 420, slot: 'potion', potionCharges: 30, description: '+8% Damage Reduction & +10% Food Healing (30 charges).', spriteKey: 'item_potion', spriteFilter: T_FILTERS.steel, modifiers: { damageReductionPct: 8, foodHealingPct: 10 } },
  { id: 'pot_void_1', name: 'Sovereign Ambition', kind: 'potion', rarity: 'legendary', value: 900, slot: 'potion', potionCharges: 40, description: '+18% Damage, +10% DR, +12% Global XP (40 charges).', spriteKey: 'item_potion', spriteFilter: T_FILTERS.void, modifiers: { damagePct: 18, damageReductionPct: 10, globalXpPct: 12 } },

  // ============ TREASURE CHESTS (Rich & Varied Loot Tables!) ============
  {
    id: 'chest_wood', name: 'Bandit Coffer', kind: 'chest', rarity: 'common', value: 90,
    description: 'Iron-bound chest stuffed with starter ores, bars, food, herbs, potions, and gear.',
    spriteKey: 'item_chest', chestRolls: 3, chestGold: { min: 155, max: 435 },
    chestTable: [
      { itemId: 'ore_bronze', min: 4, max: 10, weight: 22 },
      { itemId: 'ore_iron', min: 4, max: 10, weight: 24 },
      { itemId: 'ore_steel', min: 2, max: 6, weight: 14 },
      { itemId: 'bar_iron', min: 2, max: 6, weight: 16 },
      { itemId: 'food_trout', min: 1, max: 3, weight: 4 },
      { itemId: 'food_salmon', min: 1, max: 2, weight: 2 },
      { itemId: 'herb_moonleaf', min: 2, max: 6, weight: 15 },
      { itemId: 'seed_turnip', min: 1, max: 3, weight: 14 },
      { itemId: 'seed_moonleaf', min: 1, max: 2, weight: 12 },
      { itemId: 'mat_bones', min: 3, max: 7, weight: 18 },
      { itemId: 'mat_hide_soft', min: 2, max: 6, weight: 14 },
      { itemId: 'mat_emerald', min: 1, max: 2, weight: 10 },
      { itemId: 'pot_xp_1', min: 1, max: 1, weight: 9 },
      { itemId: 'pot_gather_1', min: 1, max: 1, weight: 7 },
      { itemId: 'mat_refine_stone', min: 1, max: 1, weight: 7 },
      { itemId: 'iron_sword', min: 1, max: 1, weight: 1.5 },
      { itemId: 'steel_sword', min: 1, max: 1, weight: 0.75 },
      { itemId: 'briar_bow', min: 1, max: 1, weight: 1.25 },
      { itemId: 'redwood_bow', min: 1, max: 1, weight: 0.75 },
      { itemId: 'briar_staff', min: 1, max: 1, weight: 1.25 },
      { itemId: 'emberweave_staff', min: 1, max: 1, weight: 0.75 },
      { itemId: 'sk_thief_helm', min: 1, max: 1, weight: 2 },
      { itemId: 'sk_thief_body', min: 1, max: 1, weight: 1.5 },
      { itemId: 'sk_thief_legs', min: 1, max: 1, weight: 1.8 },
      { itemId: 'sk_thief_offhand', min: 1, max: 1, weight: 1.2 },
      { itemId: 'sk_cook_helm', min: 1, max: 1, weight: 2 },
      { itemId: 'sk_cook_body', min: 1, max: 1, weight: 1.5 },
      { itemId: 'sk_cook_legs', min: 1, max: 1, weight: 1.8 },
      { itemId: 'sk_cook_offhand', min: 1, max: 1, weight: 1.2 },
      { itemId: 'sk_beast_helm', min: 1, max: 1, weight: 1.8 },
      { itemId: 'steel_helm', min: 1, max: 1, weight: 1 },
      { itemId: 'tool_pick_iron', min: 1, max: 1, weight: 1 },
      { itemId: 'tool_axe_iron', min: 1, max: 1, weight: 1 },
      { itemId: 'tool_rod_iron', min: 1, max: 1, weight: 1 },
      { itemId: 'ruby_ring', min: 1, max: 1, weight: 3 },
      { itemId: 'ring_greedy_goblin', min: 1, max: 1, weight: 3 },
      { itemId: 'egg_verdant', min: 1, max: 1, weight: 1 },
    ],
  },
  {
    id: 'chest_crypt', name: 'Crypt Reliquary', kind: 'chest', rarity: 'uncommon', value: 280,
    description: 'Ancient tomb chest overflowing with gems, herbs, potions, and Cobalt/Malachite/Emerald gear.',
    spriteKey: 'item_chest', spriteFilter: T_FILTERS.mithril, chestRolls: 4, chestGold: { min: 505, max: 1375 },
    chestTable: [
      { itemId: 'bar_mithril', min: 3, max: 7, weight: 22 },
      { itemId: 'ore_adamant', min: 3, max: 8, weight: 18 },
      { itemId: 'bar_adamant', min: 2, max: 6, weight: 16 },
      { itemId: 'bar_emerald', min: 2, max: 4, weight: 12 },
      { itemId: 'mat_emerald', min: 1, max: 2, weight: 16 },
      { itemId: 'mat_ruby', min: 1, max: 2, weight: 12 },
      { itemId: 'mat_hide_shadow', min: 2, max: 5, weight: 14 },
      { itemId: 'mat_crypt_bones', min: 3, max: 7, weight: 12 },
      { itemId: 'herb_bloodroot', min: 2, max: 6, weight: 14 },
      { itemId: 'seed_bloodroot', min: 1, max: 2, weight: 11 },
      { itemId: 'seed_frostbloom', min: 1, max: 2, weight: 8 },
      { itemId: 'food_salmon', min: 1, max: 3, weight: 3 },
      { itemId: 'food_crab', min: 2, max: 3, weight: 4 },
      { itemId: 'pot_preserve_1', min: 1, max: 1, weight: 9 },
      { itemId: 'pot_combat_1', min: 1, max: 1, weight: 7 },
      { itemId: 'mat_refine_stone', min: 1, max: 2, weight: 14 },
      { itemId: 'adamant_sword', min: 1, max: 1, weight: 1.25 },
      { itemId: 'mithril_axe', min: 1, max: 1, weight: 1 },
      { itemId: 'yew_bow', min: 1, max: 1, weight: 1 },
      { itemId: 'ironwood_bow', min: 1, max: 1, weight: 0.75 },
      { itemId: 'tidal_staff', min: 1, max: 1, weight: 1 },
      { itemId: 'emerald_staff', min: 1, max: 1, weight: 0.75 },
      { itemId: 'sk_farm_helm', min: 1, max: 1, weight: 2 },
      { itemId: 'sk_farm_body', min: 1, max: 1, weight: 1.5 },
      { itemId: 'sk_farm_legs', min: 1, max: 1, weight: 1.8 },
      { itemId: 'sk_farm_offhand', min: 1, max: 1, weight: 1.2 },
      { itemId: 'sk_mine_helm', min: 1, max: 1, weight: 2 },
      { itemId: 'sk_mine_body', min: 1, max: 1, weight: 1.5 },
      { itemId: 'sk_mine_legs', min: 1, max: 1, weight: 1.8 },
      { itemId: 'sk_mine_offhand', min: 1, max: 1, weight: 1.2 },
      { itemId: 'sk_wood_helm', min: 1, max: 1, weight: 2 },
      { itemId: 'sk_wood_body', min: 1, max: 1, weight: 1.5 },
      { itemId: 'sk_wood_legs', min: 1, max: 1, weight: 1.8 },
      { itemId: 'sk_wood_offhand', min: 1, max: 1, weight: 1.2 },
      { itemId: 'sk_beast_body', min: 1, max: 1, weight: 1.5 },
      { itemId: 'sk_beast_legs', min: 1, max: 1, weight: 1.6 },
      { itemId: 'emerald_helm', min: 1, max: 1, weight: 1 },
      { itemId: 'emerald_ring', min: 1, max: 1, weight: 4 },
      { itemId: 'tool_pick_steel', min: 1, max: 1, weight: 0.75 },
      { itemId: 'tool_axe_steel', min: 1, max: 1, weight: 0.75 },
      { itemId: 'tool_rod_steel', min: 1, max: 1, weight: 0.75 },
      { itemId: 'shadow_ring', min: 1, max: 1, weight: 3 },
      { itemId: 'egg_verdant', min: 1, max: 1, weight: 1 },
    ],
  },
  {
    id: 'chest_ashen', name: 'Ashen Warchest', kind: 'chest', rarity: 'epic', value: 950,
    description: 'Scorched vault overflowing with Aetherite/Crimsonite/Obsidian ingots, potions, scales, gems, and epic gear.',
    spriteKey: 'item_chest', spriteFilter: T_FILTERS.dragon, chestRolls: 4, chestGold: { min: 2100, max: 5880 },
    chestTable: [
      { itemId: 'bar_runite', min: 3, max: 7, weight: 18 },
      { itemId: 'ore_dragonite', min: 3, max: 7, weight: 16 },
      { itemId: 'bar_dragonite', min: 2, max: 5, weight: 16 },
      { itemId: 'bar_obsidian', min: 2, max: 6, weight: 18 },
      { itemId: 'mat_dragon_bones', min: 3, max: 8, weight: 18 },
      { itemId: 'mat_hide_dragon', min: 2, max: 6, weight: 14 },
      { itemId: 'mat_ruby', min: 1, max: 3, weight: 14 },
      { itemId: 'mat_emerald', min: 1, max: 3, weight: 12 },
      { itemId: 'mat_refine_stone', min: 1, max: 3, weight: 18 },
      { itemId: 'mat_void_crystal', min: 1, max: 1, weight: 6 },
      { itemId: 'herb_frostbloom', min: 2, max: 6, weight: 12 },
      { itemId: 'herb_voidshade', min: 1, max: 3, weight: 9 },
      { itemId: 'seed_spirit', min: 1, max: 1, weight: 8 },
      { itemId: 'food_ironfin', min: 1, max: 3, weight: 3 },
      { itemId: 'food_manta', min: 2, max: 3, weight: 4 },
      { itemId: 'pot_combat_1', min: 1, max: 2, weight: 9 },
      { itemId: 'pot_dr_1', min: 1, max: 1, weight: 8 },
      { itemId: 'runite_body', min: 1, max: 1, weight: 1 },
      { itemId: 'dragonite_sword', min: 1, max: 1, weight: 1 },
      { itemId: 'obsidian_helm', min: 1, max: 1, weight: 0.75 },
      { itemId: 'obsidian_sword', min: 1, max: 1, weight: 0.5 },
      { itemId: 'emerald_bow', min: 1, max: 1, weight: 1 },
      { itemId: 'heartwood_bow', min: 1, max: 1, weight: 0.75 },
      { itemId: 'shadow_bow', min: 1, max: 1, weight: 0.6 },
      { itemId: 'aetherite_staff', min: 1, max: 1, weight: 0.9 },
      { itemId: 'astral_staff', min: 1, max: 1, weight: 0.6 },
      { itemId: 'obsidian_staff', min: 1, max: 1, weight: 0.5 },
      { itemId: 'sk_alch_helm', min: 1, max: 1, weight: 2 },
      { itemId: 'sk_alch_body', min: 1, max: 1, weight: 1.5 },
      { itemId: 'sk_alch_legs', min: 1, max: 1, weight: 1.8 },
      { itemId: 'sk_alch_offhand', min: 1, max: 1, weight: 1.2 },
      { itemId: 'sk_hunt_helm', min: 1, max: 1, weight: 2 },
      { itemId: 'sk_hunt_body', min: 1, max: 1, weight: 1.5 },
      { itemId: 'sk_hunt_legs', min: 1, max: 1, weight: 1.8 },
      { itemId: 'sk_hunt_offhand', min: 1, max: 1, weight: 1.2 },
      { itemId: 'sk_beast_offhand', min: 1, max: 1, weight: 1.2 },
      { itemId: 'tool_pick_runite', min: 1, max: 1, weight: 0.75 },
      { itemId: 'tool_axe_runite', min: 1, max: 1, weight: 0.75 },
      { itemId: 'tool_rod_runite', min: 1, max: 1, weight: 0.75 },
      { itemId: 'egg_ember', min: 1, max: 1, weight: 1 },
    ],
  },
  {
    id: 'chest_void', name: 'Void Sovereign Cache', kind: 'chest', rarity: 'mythic', value: 3200,
    description: 'Astral lockbox packed with Void & Celestial materials, Sovereign elixirs, relics, and mythic gear.',
    spriteKey: 'item_chest', spriteFilter: T_FILTERS.void, chestRolls: 5, chestGold: { min: 9800, max: 25900 },
    chestTable: [
      { itemId: 'mat_void_crystal', min: 1, max: 2, weight: 20 },
      { itemId: 'ore_void', min: 2, max: 6, weight: 16 },
      { itemId: 'bar_void', min: 2, max: 4, weight: 18 },
      { itemId: 'ore_celestial', min: 1, max: 3, weight: 12 },
      { itemId: 'bar_celestial', min: 1, max: 3, weight: 12 },
      { itemId: 'mat_void_bones', min: 2, max: 6, weight: 16 },
      { itemId: 'mat_hide_dragon', min: 3, max: 7, weight: 14 },
      { itemId: 'mat_refine_stone', min: 2, max: 4, weight: 20 },
      { itemId: 'herb_voidshade', min: 2, max: 6, weight: 12 },
      { itemId: 'seed_voidshade', min: 1, max: 2, weight: 9 },
      { itemId: 'seed_spirit', min: 1, max: 2, weight: 9 },
      { itemId: 'food_manta', min: 2, max: 3, weight: 2 },
      { itemId: 'food_leviathan', min: 2, max: 3, weight: 4 },
      { itemId: 'pot_dr_1', min: 1, max: 2, weight: 8 },
      { itemId: 'pot_void_1', min: 1, max: 1, weight: 7 },
      { itemId: 'obsidian_shield', min: 1, max: 1, weight: 0.75 },
      { itemId: 'void_helm', min: 1, max: 1, weight: 0.75 },
      { itemId: 'void_amulet', min: 1, max: 1, weight: 3 },
      { itemId: 'egg_astral', min: 1, max: 1, weight: 1 },
      { itemId: 'void_greatsword', min: 1, max: 1, weight: 0.5 },
      { itemId: 'void_bow', min: 1, max: 1, weight: 0.5 },
      { itemId: 'emberwood_bow', min: 1, max: 1, weight: 0.6 },
      { itemId: 'sovereign_staff', min: 1, max: 1, weight: 0.5 },
      { itemId: 'celestial_staff', min: 1, max: 1, weight: 0.4 },
      { itemId: 'celestial_helm', min: 1, max: 1, weight: 0.4 },
      { itemId: 'celestial_blade', min: 1, max: 1, weight: 0.25 },
      { itemId: 'tool_pick_celestial', min: 1, max: 1, weight: 0.4 },
      { itemId: 'tool_axe_celestial', min: 1, max: 1, weight: 0.4 },
      { itemId: 'tool_rod_celestial', min: 1, max: 1, weight: 0.4 },
      { itemId: 'sk_thief_offhand', min: 1, max: 1, weight: 0.9 },
      { itemId: 'sk_mine_offhand', min: 1, max: 1, weight: 0.9 },
      { itemId: 'sk_alch_offhand', min: 1, max: 1, weight: 0.9 },
      { itemId: 'sk_hunt_offhand', min: 1, max: 1, weight: 0.9 },
      // Ultra-rare Boss Armor Sets (very low drop weight from highest-tier cache!)
      { itemId: 'doomblade_sword', min: 1, max: 1, weight: 0.35 },
      { itemId: 'doomblade_helm', min: 1, max: 1, weight: 0.45 },
      { itemId: 'doomblade_body', min: 1, max: 1, weight: 0.4 },
      { itemId: 'doomblade_legs', min: 1, max: 1, weight: 0.45 },
      { itemId: 'doomblade_shield', min: 1, max: 1, weight: 0.45 },
      { itemId: 'stormrend_bow', min: 1, max: 1, weight: 0.35 },
      { itemId: 'stormrend_helm', min: 1, max: 1, weight: 0.45 },
      { itemId: 'stormrend_body', min: 1, max: 1, weight: 0.4 },
      { itemId: 'stormrend_legs', min: 1, max: 1, weight: 0.45 },
      { itemId: 'stormrend_amulet', min: 1, max: 1, weight: 0.45 },
      { itemId: 'eternity_staff', min: 1, max: 1, weight: 0.35 },
      { itemId: 'eternity_helm', min: 1, max: 1, weight: 0.45 },
      { itemId: 'eternity_body', min: 1, max: 1, weight: 0.4 },
      { itemId: 'eternity_legs', min: 1, max: 1, weight: 0.45 },
      { itemId: 'eternity_ring', min: 1, max: 1, weight: 0.45 },
    ],
  },

  // ============ ULTRA-RARE BOSS ARMOR SETS (Melee, Ranged, Magic) ============
  // Melee — Doomblade Sovereign (Kaelor, Doomblade Titan / Void Sovereign Cache)
  { id: 'doomblade_sword', name: 'Doomblade Greatsword', kind: 'weapon', rarity: 'mythic', value: 95000, slot: 'weapon', setId: 'doomblade_sovereign', levelReq: 96, skillReq: 'attack', uniqueEffect: { id: 'titans_cleave', name: "Titan's Cleave", description: 'Crits deal +30% extra dmg & execute foes below 12% HP.' }, description: 'Ultra-rare titan greatsword claimed from Kaelor or Void Sovereign Caches.', spriteKey: 'item_sword', spriteFilter: 'sepia(0.55) hue-rotate(-32deg) saturate(3.2) brightness(1.22)', stats: { combatStyle: 'melee', attackBonus: 268, strengthBonus: 315, attackIntervalMs: 1720 }, modifiers: { meleeDamagePct: 18, attackSpeedPct: 6, critChancePct: 12, lifestealPct: 6 } },
  { id: 'doomblade_helm', name: 'Doomblade Crown', kind: 'armor', rarity: 'mythic', value: 62000, slot: 'helm', setId: 'doomblade_sovereign', levelReq: 96, skillReq: 'defence', description: 'Ultra-rare mythic helm of the Doomblade Sovereign set.', spriteKey: 'item_helm_war', spriteFilter: 'sepia(0.55) hue-rotate(-32deg) saturate(3.0) brightness(1.18)', stats: { attackBonus: 48, strengthBonus: 54, defenceBonus: 178, damageReduction: 14, maxHpBonus: 240, hazardResist: 35 }, modifiers: { meleeDamagePct: 10 } },
  { id: 'doomblade_body', name: 'Doomblade Warplate', kind: 'armor', rarity: 'mythic', value: 88000, slot: 'body', setId: 'doomblade_sovereign', levelReq: 96, skillReq: 'defence', description: 'Ultra-rare mythic chestplate of the Doomblade Sovereign set.', spriteKey: 'item_plate', spriteFilter: 'sepia(0.55) hue-rotate(-32deg) saturate(3.0) brightness(1.18)', stats: { attackBonus: 68, strengthBonus: 76, defenceBonus: 268, damageReduction: 20, maxHpBonus: 380, hazardResist: 45 }, modifiers: { meleeDamagePct: 14, damageReductionPct: 5 } },
  { id: 'doomblade_legs', name: 'Doomblade Greaves', kind: 'armor', rarity: 'mythic', value: 72000, slot: 'legs', setId: 'doomblade_sovereign', levelReq: 96, skillReq: 'defence', description: 'Ultra-rare mythic legplates of the Doomblade Sovereign set.', spriteKey: 'item_legs', spriteFilter: 'sepia(0.55) hue-rotate(-32deg) saturate(3.0) brightness(1.18)', stats: { attackBonus: 52, strengthBonus: 60, defenceBonus: 208, damageReduction: 16, maxHpBonus: 280, hazardResist: 35 }, modifiers: { meleeDamagePct: 10, attackSpeedPct: 6 } },
  { id: 'doomblade_shield', name: 'Doomblade Bulwark', kind: 'armor', rarity: 'mythic', value: 74000, slot: 'offhand', setId: 'doomblade_sovereign', levelReq: 96, skillReq: 'defence', description: 'Ultra-rare mythic shield of the Doomblade Sovereign set.', spriteKey: 'item_shield', spriteFilter: 'sepia(0.55) hue-rotate(-32deg) saturate(3.0) brightness(1.18)', stats: { attackBonus: 34, strengthBonus: 38, defenceBonus: 196, damageReduction: 17, maxHpBonus: 260, hazardResist: 50 }, modifiers: { meleeDamagePct: 8, damageReductionPct: 6, lifestealPct: 6 } },

  // Ranged — Stormrend Phantom (Veyla, Tempest Empress / Void Sovereign Cache)
  { id: 'stormrend_bow', name: 'Stormrend Sovereign Bow', kind: 'weapon', rarity: 'mythic', value: 95000, slot: 'weapon', setId: 'stormrend_phantom', levelReq: 96, skillReq: 'ranged', uniqueEffect: { id: 'rift_pierce', name: 'Rift Pierce', description: 'Ignores 25% of enemy DR & 15% chance for double arrow.' }, description: 'Ultra-rare tempest longbow claimed from Veyla or Void Sovereign Caches.', spriteKey: 'item_bow', spriteFilter: 'sepia(0.35) hue-rotate(178deg) saturate(3.2) brightness(1.28)', stats: { combatStyle: 'ranged', rangedAttack: 274, rangedStrength: 272, attackIntervalMs: 1740 }, modifiers: { rangedDamagePct: 18, attackSpeedPct: 6, critChancePct: 12 } },
  { id: 'stormrend_helm', name: 'Stormrend Visor', kind: 'armor', rarity: 'mythic', value: 62000, slot: 'helm', setId: 'stormrend_phantom', levelReq: 96, skillReq: 'ranged', description: 'Ultra-rare mythic visor of the Stormrend Phantom set.', spriteKey: 'item_ranger_hood', spriteFilter: 'sepia(0.35) hue-rotate(178deg) saturate(3.0) brightness(1.22)', stats: { rangedAttack: 64, rangedStrength: 38, defenceBonus: 132, damageReduction: 12, maxHpBonus: 180, hazardResist: 35 }, modifiers: { rangedDamagePct: 10, critChancePct: 6 } },
  { id: 'stormrend_body', name: 'Stormrend Shroud', kind: 'armor', rarity: 'mythic', value: 88000, slot: 'body', setId: 'stormrend_phantom', levelReq: 96, skillReq: 'ranged', description: 'Ultra-rare mythic tunic of the Stormrend Phantom set.', spriteKey: 'item_tunic', spriteFilter: 'sepia(0.35) hue-rotate(178deg) saturate(3.0) brightness(1.22)', stats: { rangedAttack: 98, rangedStrength: 62, defenceBonus: 196, damageReduction: 16, maxHpBonus: 280, hazardResist: 45 }, modifiers: { rangedDamagePct: 14, attackSpeedPct: 8 } },
  { id: 'stormrend_legs', name: 'Stormrend Striders', kind: 'armor', rarity: 'mythic', value: 72000, slot: 'legs', setId: 'stormrend_phantom', levelReq: 96, skillReq: 'ranged', description: 'Ultra-rare mythic leggings of the Stormrend Phantom set.', spriteKey: 'item_legs', spriteFilter: 'sepia(0.35) hue-rotate(178deg) saturate(3.0) brightness(1.22)', stats: { rangedAttack: 74, rangedStrength: 44, defenceBonus: 148, damageReduction: 13, maxHpBonus: 210, hazardResist: 35 }, modifiers: { rangedDamagePct: 10, evasionPct: 10 } },
  { id: 'stormrend_amulet', name: 'Stormrend Eye', kind: 'accessory', rarity: 'mythic', value: 76000, slot: 'amulet', setId: 'stormrend_phantom', levelReq: 96, description: 'Ultra-rare mythic amulet of the Stormrend Phantom set.', spriteKey: 'item_amulet', spriteFilter: 'sepia(0.35) hue-rotate(178deg) saturate(3.2) brightness(1.28)', stats: { rangedAttack: 58, rangedStrength: 36, maxHpBonus: 180, hazardResist: 45 }, modifiers: { critChancePct: 10, critDamagePct: 18, dropRatePct: 10 } },

  // Magic — Astral Eternity (Thalor, Architect of Stars / Void Sovereign Cache)
  { id: 'eternity_staff', name: 'Eternity Starstaff', kind: 'weapon', rarity: 'mythic', value: 95000, slot: 'weapon', setId: 'astral_eternity', levelReq: 96, skillReq: 'magic', uniqueEffect: { id: 'soul_echo', name: 'Soul Echo', description: '18% chance on hit for a resonant astral blast (+65% DMG).' }, description: 'Ultra-rare cosmic staff claimed from Thalor or Void Sovereign Caches.', spriteKey: 'item_staff', spriteFilter: 'sepia(0.35) hue-rotate(245deg) saturate(3.4) brightness(1.32)', stats: { combatStyle: 'magic', magicAttack: 318, magicDamagePct: 68, attackIntervalMs: 1700 }, modifiers: { magicDamagePct: 22, lifestealPct: 10, critChancePct: 12, attackSpeedPct: 8 } },
  { id: 'eternity_helm', name: 'Eternity Diadem', kind: 'armor', rarity: 'mythic', value: 62000, slot: 'helm', setId: 'astral_eternity', levelReq: 96, skillReq: 'magic', description: 'Ultra-rare mythic crown of the Astral Eternity set.', spriteKey: 'item_circlet', spriteFilter: 'sepia(0.35) hue-rotate(245deg) saturate(3.1) brightness(1.25)', stats: { magicAttack: 74, magicDamagePct: 24, defenceBonus: 128, damageReduction: 12, maxHpBonus: 190, hazardResist: 35 }, modifiers: { magicDamagePct: 10, critChancePct: 6 } },
  { id: 'eternity_body', name: 'Eternity Vestments', kind: 'armor', rarity: 'mythic', value: 88000, slot: 'body', setId: 'astral_eternity', levelReq: 96, skillReq: 'magic', description: 'Ultra-rare mythic robes of the Astral Eternity set.', spriteKey: 'item_robe', spriteFilter: 'sepia(0.35) hue-rotate(245deg) saturate(3.1) brightness(1.25)', stats: { magicAttack: 112, magicDamagePct: 36, defenceBonus: 188, damageReduction: 16, maxHpBonus: 300, hazardResist: 45 }, modifiers: { magicDamagePct: 14, prayerCostReductionPct: 12 } },
  { id: 'eternity_legs', name: 'Eternity Skirt', kind: 'armor', rarity: 'mythic', value: 72000, slot: 'legs', setId: 'astral_eternity', levelReq: 96, skillReq: 'magic', description: 'Ultra-rare mythic vestments of the Astral Eternity set.', spriteKey: 'item_legs', spriteFilter: 'sepia(0.35) hue-rotate(245deg) saturate(3.1) brightness(1.25)', stats: { magicAttack: 86, magicDamagePct: 28, defenceBonus: 142, damageReduction: 13, maxHpBonus: 220, hazardResist: 35 }, modifiers: { magicDamagePct: 10, lifestealPct: 6, attackSpeedPct: 6 } },
  { id: 'eternity_ring', name: 'Eternity Singularity', kind: 'accessory', rarity: 'mythic', value: 76000, slot: 'ring', setId: 'astral_eternity', levelReq: 96, description: 'Ultra-rare mythic ring of the Astral Eternity set.', spriteKey: 'item_ring', spriteFilter: 'sepia(0.35) hue-rotate(245deg) saturate(3.4) brightness(1.32)', stats: { magicAttack: 66, magicDamagePct: 22, maxHpBonus: 190 }, modifiers: { globalXpPct: 12, dropRatePct: 12, critChancePct: 8 } },

  // ============ WEAPONS — MELEE ============
  { id: 'bronze_sword', name: 'Copper Broadsword', kind: 'weapon', rarity: 'common', value: 65, slot: 'weapon', levelReq: 1, skillReq: 'attack', description: 'Reliable starter blade hammered from native copper.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.copper, stats: { combatStyle: 'melee', attackBonus: 10, strengthBonus: 12, attackIntervalMs: 2450 } },
  { id: 'iron_sword', name: 'Iron Broadsword', kind: 'weapon', rarity: 'common', value: 140, slot: 'weapon', levelReq: 10, skillReq: 'attack', description: 'Balanced iron blade.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.iron, stats: { combatStyle: 'melee', attackBonus: 22, strengthBonus: 26, attackIntervalMs: 2400 } },
  { id: 'steel_sword', name: 'Silverite Longsword', kind: 'weapon', rarity: 'common', value: 260, slot: 'weapon', levelReq: 20, skillReq: 'attack', description: 'Gleaming silverite edge prized for border skirmishes.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.steel, stats: { combatStyle: 'melee', attackBonus: 31, strengthBonus: 38, attackIntervalMs: 2350 } },
  { id: 'mithril_axe', name: 'Cobalt Battleaxe', kind: 'weapon', rarity: 'uncommon', value: 420, slot: 'weapon', levelReq: 25, skillReq: 'attack', description: 'Heavy cleaving axe.', spriteKey: 'item_axe', spriteFilter: T_FILTERS.mithril, stats: { combatStyle: 'melee', attackBonus: 38, strengthBonus: 52, attackIntervalMs: 2550 } },
  { id: 'adamant_sword', name: 'Malachite Longsword', kind: 'weapon', rarity: 'uncommon', value: 760, slot: 'weapon', levelReq: 35, skillReq: 'attack', description: 'Dense verdant blade forged from Malachite Bars.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.adamant, stats: { combatStyle: 'melee', attackBonus: 50, strengthBonus: 62, attackIntervalMs: 2350 } },
  { id: 'emerald_sword', name: 'Emerald Runeblade', kind: 'weapon', rarity: 'rare', value: 1200, slot: 'weapon', levelReq: 40, skillReq: 'attack', description: 'Sings with green edge-light.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.emerald, stats: { combatStyle: 'melee', attackBonus: 62, strengthBonus: 74, attackIntervalMs: 2300 } },
  { id: 'runite_axe', name: 'Aetherite Executioner', kind: 'weapon', rarity: 'rare', value: 2600, slot: 'weapon', levelReq: 55, skillReq: 'attack', description: 'Carves deep through plated foes.', spriteKey: 'item_axe', spriteFilter: T_FILTERS.runite, stats: { combatStyle: 'melee', attackBonus: 88, strengthBonus: 108, attackIntervalMs: 2400 } },
  { id: 'dragonite_sword', name: 'Crimsonite Greatsword', kind: 'weapon', rarity: 'epic', value: 4400, slot: 'weapon', levelReq: 65, skillReq: 'attack', description: 'Seared blade quenched in drake blood.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.dragonite, stats: { combatStyle: 'melee', attackBonus: 106, strengthBonus: 128, attackIntervalMs: 2250 }, modifiers: { critChancePct: 4 } },
  { id: 'obsidian_sword', name: 'Obsidian Reaver', kind: 'weapon', rarity: 'epic', value: 6500, slot: 'weapon', levelReq: 70, skillReq: 'attack', description: 'Heated edge forged in Morvane’s citadel.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.obsidian, stats: { combatStyle: 'melee', attackBonus: 124, strengthBonus: 146, attackIntervalMs: 2100 }, modifiers: { critChancePct: 6 } },
  { id: 'void_greatsword', name: 'Voidforged Greatsword', kind: 'weapon', rarity: 'mythic', value: 28000, slot: 'weapon', levelReq: 85, skillReq: 'attack', description: 'A blade torn between dimensions.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.void, stats: { combatStyle: 'melee', attackBonus: 182, strengthBonus: 215, attackIntervalMs: 1920 }, modifiers: { critChancePct: 12, lifestealPct: 6 } },
  { id: 'celestial_blade', name: 'Celestial Starblade', kind: 'weapon', rarity: 'mythic', value: 46000, slot: 'weapon', levelReq: 94, skillReq: 'attack', description: 'Apex radiant blade forged from fallen stars.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.celestial, stats: { combatStyle: 'melee', attackBonus: 218, strengthBonus: 252, attackIntervalMs: 1820 }, modifiers: { critChancePct: 15, lifestealPct: 8, damagePct: 10 } },

  // ============ WEAPONS — RANGED ============
  { id: 'oak_bow', name: 'Alder Shortbow', kind: 'weapon', rarity: 'common', value: 60, slot: 'weapon', levelReq: 1, skillReq: 'ranged', description: 'Simple hunting bow.', spriteKey: 'item_bow', stats: { combatStyle: 'ranged', rangedAttack: 14, rangedStrength: 14, attackIntervalMs: 2400 } },
  { id: 'briar_bow', name: 'Briarwood Bow', kind: 'weapon', rarity: 'common', value: 145, slot: 'weapon', levelReq: 10, skillReq: 'ranged', description: 'Pliant river-wood bow with a quick draw.', spriteKey: 'item_bow', spriteFilter: 'hue-rotate(42deg) saturate(1.15)', stats: { combatStyle: 'ranged', rangedAttack: 24, rangedStrength: 26, attackIntervalMs: 2350 } },
  { id: 'redwood_bow', name: 'Redwood Longbow', kind: 'weapon', rarity: 'common', value: 260, slot: 'weapon', levelReq: 18, skillReq: 'ranged', description: 'Dense crimson-grained bow with crisp flight.', spriteKey: 'item_bow', spriteFilter: 'hue-rotate(-18deg) saturate(1.3)', stats: { combatStyle: 'ranged', rangedAttack: 33, rangedStrength: 36, attackIntervalMs: 2300 } },
  { id: 'yew_bow', name: 'Duskwood Warbow', kind: 'weapon', rarity: 'uncommon', value: 410, slot: 'weapon', levelReq: 25, skillReq: 'ranged', description: 'Long-draw recurve bow.', spriteKey: 'item_bow', spriteFilter: 'hue-rotate(60deg) brightness(0.95)', stats: { combatStyle: 'ranged', rangedAttack: 42, rangedStrength: 46, attackIntervalMs: 2250 } },
  { id: 'ironwood_bow', name: 'Ironwood Recurve', kind: 'weapon', rarity: 'uncommon', value: 780, slot: 'weapon', levelReq: 38, skillReq: 'ranged', description: 'Stiff ironwood limbs built to punch through plate.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.ironwood, stats: { combatStyle: 'ranged', rangedAttack: 58, rangedStrength: 63, attackIntervalMs: 2180 } },
  { id: 'emerald_bow', name: 'Emerald Longbow', kind: 'weapon', rarity: 'rare', value: 1350, slot: 'weapon', levelReq: 45, skillReq: 'ranged', description: 'Fires emerald-tipped shafts at blinding speed.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.emerald, stats: { combatStyle: 'ranged', rangedAttack: 74, rangedStrength: 80, attackIntervalMs: 2100 } },
  { id: 'heartwood_bow', name: 'Heartwood Warbow', kind: 'weapon', rarity: 'rare', value: 3200, slot: 'weapon', levelReq: 60, skillReq: 'ranged', description: 'Living heartwood bow humming with primal tension.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.elder, stats: { combatStyle: 'ranged', rangedAttack: 102, rangedStrength: 112, attackIntervalMs: 2020 }, modifiers: { critChancePct: 5 } },
  { id: 'shadow_bow', name: 'Shadowstalker Bow', kind: 'weapon', rarity: 'epic', value: 3800, slot: 'weapon', levelReq: 70, skillReq: 'ranged', description: 'Silent bow whispered from duskwood.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.obsidian, stats: { combatStyle: 'ranged', rangedAttack: 128, rangedStrength: 140, attackIntervalMs: 1950 }, modifiers: { critChancePct: 8 } },
  { id: 'emberwood_bow', name: 'Emberwood Greatbow', kind: 'weapon', rarity: 'legendary', value: 7500, slot: 'weapon', levelReq: 82, skillReq: 'ranged', description: 'Charcoal-forged greatbow firing blazing shafts.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.dragonite, stats: { combatStyle: 'ranged', rangedAttack: 158, rangedStrength: 174, attackIntervalMs: 1900 }, modifiers: { critChancePct: 11, attackSpeedPct: 4 } },
  { id: 'void_bow', name: 'Eclipse Starbow', kind: 'weapon', rarity: 'mythic', value: 14500, slot: 'weapon', levelReq: 85, skillReq: 'ranged', description: 'Launches piercing beams of starlight.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.void, stats: { combatStyle: 'ranged', rangedAttack: 185, rangedStrength: 205, attackIntervalMs: 1850 }, modifiers: { critChancePct: 14, attackSpeedPct: 6 } },

  // ============ WEAPONS — MAGIC ============
  { id: 'apprentice_staff', name: 'Apprentice Staff', kind: 'weapon', rarity: 'common', value: 70, slot: 'weapon', levelReq: 1, skillReq: 'magic', description: 'Focuses modest arcane bolts.', spriteKey: 'item_staff', stats: { combatStyle: 'magic', magicAttack: 16, magicDamagePct: 6, attackIntervalMs: 2500 } },
  { id: 'briar_staff', name: 'Briarwood Staff', kind: 'weapon', rarity: 'common', value: 155, slot: 'weapon', levelReq: 10, skillReq: 'magic', description: 'Carved grove focus bound with moonleaf twine.', spriteKey: 'item_staff', spriteFilter: 'hue-rotate(42deg) saturate(1.15)', stats: { combatStyle: 'magic', magicAttack: 26, magicDamagePct: 9, attackIntervalMs: 2450 } },
  { id: 'emberweave_staff', name: 'Emberweave Staff', kind: 'weapon', rarity: 'common', value: 280, slot: 'weapon', levelReq: 20, skillReq: 'magic', description: 'Charred redwood staff crackling with cinder sparks.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.dragon, stats: { combatStyle: 'magic', magicAttack: 37, magicDamagePct: 12, attackIntervalMs: 2400 } },
  { id: 'tidal_staff', name: 'Tidal Spire Staff', kind: 'weapon', rarity: 'uncommon', value: 460, slot: 'weapon', levelReq: 25, skillReq: 'magic', description: 'Channels crushing abyssal currents.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.mithril, stats: { combatStyle: 'magic', magicAttack: 48, magicDamagePct: 14, attackIntervalMs: 2350 } },
  { id: 'emerald_staff', name: 'Verdant Sage Staff', kind: 'weapon', rarity: 'rare', value: 1400, slot: 'weapon', levelReq: 45, skillReq: 'magic', description: 'Resonates with primal forest leylines.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.emerald, stats: { combatStyle: 'magic', magicAttack: 78, magicDamagePct: 24, attackIntervalMs: 2250 } },
  { id: 'aetherite_staff', name: 'Aetherite Conduit', kind: 'weapon', rarity: 'rare', value: 3400, slot: 'weapon', levelReq: 56, skillReq: 'magic', description: 'Rune-tipped cyan focus amplifying spell resonance.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.runite, stats: { combatStyle: 'magic', magicAttack: 106, magicDamagePct: 31, attackIntervalMs: 2200 }, modifiers: { critChancePct: 4 } },
  { id: 'astral_staff', name: 'Astral Archon Staff', kind: 'weapon', rarity: 'epic', value: 6800, slot: 'weapon', levelReq: 70, skillReq: 'magic', description: 'Calls down violet meteor fire.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.void, stats: { combatStyle: 'magic', magicAttack: 136, magicDamagePct: 40, attackIntervalMs: 2050 }, modifiers: { lifestealPct: 4, critChancePct: 4 } },
  { id: 'obsidian_staff', name: 'Obsidian Scepter', kind: 'weapon', rarity: 'legendary', value: 9200, slot: 'weapon', levelReq: 82, skillReq: 'magic', description: 'Volcanic spire radiating seared voidfire.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.obsidian, stats: { combatStyle: 'magic', magicAttack: 168, magicDamagePct: 48, attackIntervalMs: 2000 }, modifiers: { critChancePct: 8, lifestealPct: 6 } },
  { id: 'sovereign_staff', name: 'Scepter of Azhurak', kind: 'weapon', rarity: 'mythic', value: 30000, slot: 'weapon', levelReq: 85, skillReq: 'magic', description: 'Command the void itself.', spriteKey: 'item_staff', spriteFilter: 'hue-rotate(285deg) saturate(1.9) brightness(1.2)', stats: { combatStyle: 'magic', magicAttack: 200, magicDamagePct: 58, attackIntervalMs: 1950 }, modifiers: { critChancePct: 10, lifestealPct: 8 } },
  { id: 'celestial_staff', name: 'Celestial Archstaff', kind: 'weapon', rarity: 'mythic', value: 24000, slot: 'weapon', levelReq: 92, skillReq: 'magic', description: 'Star-forged archstaff channeling pure dawnlight.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.celestial, stats: { combatStyle: 'magic', magicAttack: 228, magicDamagePct: 66, attackIntervalMs: 1920 }, modifiers: { critChancePct: 12, lifestealPct: 9, damagePct: 8 } },

  // ============ ARMOR TIERS & SETS ============
  // 0. Copper Gear (Copper Squire set — Melee)
  { id: 'bronze_helm', name: 'Copper Helm', kind: 'armor', rarity: 'common', value: 55, slot: 'helm', setId: 'bronze_squire', levelReq: 1, skillReq: 'defence', description: 'Lightweight starter helm forged from Copper Bars.', spriteKey: 'item_helm_kettle', spriteFilter: T_FILTERS.copper, stats: { defenceBonus: 8, damageReduction: 1 }, modifiers: { meleeDamagePct: 1 } },
  { id: 'bronze_body', name: 'Copper Chestplate', kind: 'armor', rarity: 'common', value: 95, slot: 'body', setId: 'bronze_squire', levelReq: 1, skillReq: 'defence', description: 'Basic protective breastplate forged from Copper Bars.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.copper, stats: { defenceBonus: 14, damageReduction: 2 }, modifiers: { meleeDamagePct: 2 } },
  { id: 'bronze_legs', name: 'Copper Greaves', kind: 'armor', rarity: 'common', value: 75, slot: 'legs', setId: 'bronze_squire', levelReq: 1, skillReq: 'defence', description: 'Simple leg guards forged from Copper Bars.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.copper, stats: { defenceBonus: 11, damageReduction: 1 }, modifiers: { meleeDamagePct: 1 } },
  { id: 'bronze_shield', name: 'Copper Shield', kind: 'armor', rarity: 'common', value: 70, slot: 'offhand', setId: 'bronze_squire', levelReq: 1, skillReq: 'defence', description: 'Sturdy native copper buckler.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.copper, stats: { defenceBonus: 10, damageReduction: 2 }, modifiers: { meleeDamagePct: 1 } },

  // 1. Iron Vanguard (Melee)
  { id: 'iron_helm', name: 'Iron Vanguard Helm', kind: 'armor', rarity: 'common', value: 120, slot: 'helm', setId: 'iron_vanguard', levelReq: 10, skillReq: 'defence', description: 'Part of the Iron Vanguard set.', spriteKey: 'item_helm_kettle', spriteFilter: T_FILTERS.iron, stats: { defenceBonus: 18, damageReduction: 3 }, modifiers: { meleeDamagePct: 1 } },
  { id: 'iron_body', name: 'Iron Vanguard Plate', kind: 'armor', rarity: 'common', value: 210, slot: 'body', setId: 'iron_vanguard', levelReq: 10, skillReq: 'defence', description: 'Part of the Iron Vanguard set.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.iron, stats: { defenceBonus: 32, damageReduction: 5 }, modifiers: { meleeDamagePct: 2 } },
  { id: 'iron_legs', name: 'Iron Vanguard Greaves', kind: 'armor', rarity: 'common', value: 165, slot: 'legs', setId: 'iron_vanguard', levelReq: 10, skillReq: 'defence', description: 'Part of the Iron Vanguard set.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.iron, stats: { defenceBonus: 24, damageReduction: 4 }, modifiers: { meleeDamagePct: 1 } },
  { id: 'iron_shield', name: 'Iron Vanguard Shield', kind: 'armor', rarity: 'common', value: 150, slot: 'offhand', setId: 'iron_vanguard', levelReq: 10, skillReq: 'defence', description: 'Part of the Iron Vanguard set.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.iron, stats: { defenceBonus: 26, damageReduction: 4 }, modifiers: { meleeDamagePct: 1 } },

  // Silverite Gear (Silverite Sentinel set — Melee)
  { id: 'steel_helm', name: 'Silverite Full Helm', kind: 'armor', rarity: 'common', value: 220, slot: 'helm', setId: 'steel_sentinel', levelReq: 20, skillReq: 'defence', description: 'Pale gleaming helm forged from Silverite Bars.', spriteKey: 'item_helm_kettle', spriteFilter: T_FILTERS.steel, stats: { defenceBonus: 25, damageReduction: 4, maxHpBonus: 10 }, modifiers: { meleeDamagePct: 2 } },
  { id: 'steel_body', name: 'Silverite Cuirass', kind: 'armor', rarity: 'common', value: 380, slot: 'body', setId: 'steel_sentinel', levelReq: 20, skillReq: 'defence', description: 'Lustrous chest armor forged from Silverite Bars.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.steel, stats: { defenceBonus: 44, damageReduction: 6, maxHpBonus: 20 }, modifiers: { meleeDamagePct: 3 } },
  { id: 'steel_legs', name: 'Silverite Greaves', kind: 'armor', rarity: 'common', value: 290, slot: 'legs', setId: 'steel_sentinel', levelReq: 20, skillReq: 'defence', description: 'Polished silverite leg guards.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.steel, stats: { defenceBonus: 34, damageReduction: 5, maxHpBonus: 15 }, modifiers: { meleeDamagePct: 2 } },
  { id: 'steel_shield', name: 'Silverite Shield', kind: 'armor', rarity: 'common', value: 270, slot: 'offhand', setId: 'steel_sentinel', levelReq: 20, skillReq: 'defence', description: 'Reinforced silverite tower shield.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.steel, stats: { defenceBonus: 36, damageReduction: 5, maxHpBonus: 10 }, modifiers: { meleeDamagePct: 2 } },

  // Mithril Gear (Mithril Strider set — Melee)
  { id: 'mithril_helm', name: 'Cobalt Full Helm', kind: 'armor', rarity: 'uncommon', value: 380, slot: 'helm', setId: 'mithril_strider', levelReq: 30, skillReq: 'defence', description: 'Featherlight sapphire-tinted helm.', spriteKey: 'item_helm', spriteFilter: T_FILTERS.mithril, stats: { defenceBonus: 31, damageReduction: 4, maxHpBonus: 15 }, modifiers: { meleeDamagePct: 2 } },
  { id: 'mithril_body', name: 'Cobalt Cuirass', kind: 'armor', rarity: 'uncommon', value: 640, slot: 'body', setId: 'mithril_strider', levelReq: 30, skillReq: 'defence', description: 'Supple azure cuirass.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.mithril, stats: { defenceBonus: 53, damageReduction: 7, maxHpBonus: 30 }, modifiers: { meleeDamagePct: 3 } },
  { id: 'mithril_legs', name: 'Cobalt Greaves', kind: 'armor', rarity: 'uncommon', value: 490, slot: 'legs', setId: 'mithril_strider', levelReq: 30, skillReq: 'defence', description: 'Nimble mithril leg armor.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.mithril, stats: { defenceBonus: 41, damageReduction: 5, maxHpBonus: 20 }, modifiers: { meleeDamagePct: 2 } },
  { id: 'mithril_shield', name: 'Cobalt Shield', kind: 'armor', rarity: 'uncommon', value: 450, slot: 'offhand', setId: 'mithril_strider', levelReq: 30, skillReq: 'defence', description: 'Light yet resilient mithril shield.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.mithril, stats: { defenceBonus: 44, damageReduction: 6, maxHpBonus: 15 }, modifiers: { meleeDamagePct: 2 } },

  // Adamant Gear (Adamant Bastion set — Melee)
  { id: 'adamant_helm', name: 'Malachite Full Helm', kind: 'armor', rarity: 'uncommon', value: 520, slot: 'helm', setId: 'adamant_bastion', levelReq: 35, skillReq: 'defence', description: 'Sturdy helm hammered from Malachite Bars.', spriteKey: 'item_helm', spriteFilter: T_FILTERS.adamant, stats: { defenceBonus: 36, damageReduction: 5, maxHpBonus: 20 }, modifiers: { meleeDamagePct: 3 } },
  { id: 'adamant_body', name: 'Malachite Cuirass', kind: 'armor', rarity: 'uncommon', value: 920, slot: 'body', setId: 'adamant_bastion', levelReq: 35, skillReq: 'defence', description: 'Heavy green-alloy chestplate forged from Malachite Bars.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.adamant, stats: { defenceBonus: 62, damageReduction: 8, maxHpBonus: 40 }, modifiers: { meleeDamagePct: 4 } },
  { id: 'adamant_legs', name: 'Malachite Greaves', kind: 'armor', rarity: 'uncommon', value: 680, slot: 'legs', setId: 'adamant_bastion', levelReq: 35, skillReq: 'defence', description: 'Reinforced leg armor forged from Malachite Bars.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.adamant, stats: { defenceBonus: 48, damageReduction: 6, maxHpBonus: 30 }, modifiers: { meleeDamagePct: 3 } },
  { id: 'adamant_shield', name: 'Malachite Shield', kind: 'armor', rarity: 'uncommon', value: 640, slot: 'offhand', setId: 'adamant_bastion', levelReq: 35, skillReq: 'defence', description: 'Dense adamant shield built for dungeon delves.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.adamant, stats: { defenceBonus: 52, damageReduction: 7, maxHpBonus: 25 }, modifiers: { meleeDamagePct: 3 } },

  // 2. Emerald Warden (iconic Melee set)
  { id: 'emerald_helm', name: 'Emerald Warden Helm', kind: 'armor', rarity: 'rare', value: 950, slot: 'helm', setId: 'emerald_warden', levelReq: 40, skillReq: 'defence', description: 'Part of the iconic Emerald Warden set.', spriteKey: 'item_helm', spriteFilter: T_FILTERS.emerald, stats: { defenceBonus: 46, damageReduction: 6, maxHpBonus: 30 }, modifiers: { meleeDamagePct: 3 } },
  { id: 'emerald_body', name: 'Emerald Warden Plate', kind: 'armor', rarity: 'rare', value: 1650, slot: 'body', setId: 'emerald_warden', levelReq: 40, skillReq: 'defence', description: 'Part of the iconic Emerald Warden set.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.emerald, stats: { defenceBonus: 78, damageReduction: 9, maxHpBonus: 55 }, modifiers: { meleeDamagePct: 4 } },
  { id: 'emerald_legs', name: 'Emerald Warden Greaves', kind: 'armor', rarity: 'rare', value: 1200, slot: 'legs', setId: 'emerald_warden', levelReq: 40, skillReq: 'defence', description: 'Part of the iconic Emerald Warden set.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.emerald, stats: { defenceBonus: 60, damageReduction: 7, maxHpBonus: 40 }, modifiers: { meleeDamagePct: 3 } },
  { id: 'emerald_shield', name: 'Emerald Bulwark', kind: 'armor', rarity: 'rare', value: 1300, slot: 'offhand', levelReq: 40, skillReq: 'defence', description: 'Enchanted emerald shield.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.emerald, stats: { defenceBonus: 66, damageReduction: 8, maxHpBonus: 35 }, modifiers: { meleeDamagePct: 3 } },
  { id: 'emerald_amulet', name: 'Emerald Warden Amulet', kind: 'accessory', rarity: 'rare', value: 1100, slot: 'amulet', setId: 'emerald_warden', levelReq: 30, description: 'Part of the iconic Emerald Warden set.', spriteKey: 'item_amulet', stats: { defenceBonus: 20, maxHpBonus: 40 }, modifiers: { meleeDamagePct: 2, globalXpPct: 5 } },

  // Runite Gear (Runite Warden set — Melee)
  { id: 'runite_helm', name: 'Aetherite Full Helm', kind: 'armor', rarity: 'rare', value: 1650, slot: 'helm', setId: 'runite_warden', levelReq: 55, skillReq: 'defence', description: 'Runic deep-earth greathelm.', spriteKey: 'item_helm', spriteFilter: T_FILTERS.runite, stats: { defenceBonus: 58, damageReduction: 7, maxHpBonus: 45 }, modifiers: { meleeDamagePct: 4 } },
  { id: 'runite_body', name: 'Aetherite Cuirass', kind: 'armor', rarity: 'rare', value: 2700, slot: 'body', setId: 'runite_warden', levelReq: 55, skillReq: 'defence', description: 'Inscribed cyan cuirass.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.runite, stats: { defenceBonus: 96, damageReduction: 10, maxHpBonus: 75 }, modifiers: { meleeDamagePct: 5 } },
  { id: 'runite_legs', name: 'Aetherite Greaves', kind: 'armor', rarity: 'rare', value: 2100, slot: 'legs', setId: 'runite_warden', levelReq: 55, skillReq: 'defence', description: 'Rune-etched leg armor.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.runite, stats: { defenceBonus: 74, damageReduction: 8, maxHpBonus: 55 }, modifiers: { meleeDamagePct: 4 } },
  { id: 'runite_shield', name: 'Aetherite Shield', kind: 'armor', rarity: 'rare', value: 1950, slot: 'offhand', setId: 'runite_warden', levelReq: 55, skillReq: 'defence', description: 'Ward-inscribed runite shield.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.runite, stats: { defenceBonus: 80, damageReduction: 9, maxHpBonus: 50, hazardResist: 15 }, modifiers: { meleeDamagePct: 4 } },

  // Dragonite Gear (Dragonite Warlord set — Melee)
  { id: 'dragonite_helm', name: 'Crimsonite Greathelm', kind: 'armor', rarity: 'epic', value: 2900, slot: 'helm', setId: 'dragonite_warlord', levelReq: 65, skillReq: 'defence', description: 'Horns of crimson metal forged from Crimsonite Bars.', spriteKey: 'item_helm_war', spriteFilter: T_FILTERS.dragonite, stats: { defenceBonus: 70, strengthBonus: 12, damageReduction: 8, maxHpBonus: 60 }, modifiers: { meleeDamagePct: 5 } },
  { id: 'dragonite_body', name: 'Crimsonite Cuirass', kind: 'armor', rarity: 'epic', value: 4600, slot: 'body', setId: 'dragonite_warlord', levelReq: 65, skillReq: 'defence', description: 'Blazing scarlet chestplate infused with drake heat.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.dragonite, stats: { defenceBonus: 114, strengthBonus: 20, damageReduction: 11, maxHpBonus: 95 }, modifiers: { meleeDamagePct: 6 } },
  { id: 'dragonite_legs', name: 'Crimsonite Greaves', kind: 'armor', rarity: 'epic', value: 3600, slot: 'legs', setId: 'dragonite_warlord', levelReq: 65, skillReq: 'defence', description: 'Crimson leg armor hardened for dragonfire.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.dragonite, stats: { defenceBonus: 86, strengthBonus: 14, damageReduction: 9, maxHpBonus: 70 }, modifiers: { meleeDamagePct: 5 } },
  { id: 'dragonite_shield', name: 'Crimsonite Aegis', kind: 'armor', rarity: 'epic', value: 3400, slot: 'offhand', setId: 'dragonite_warlord', levelReq: 65, skillReq: 'defence', description: 'Heat-forged shield that wards volcanic strikes.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.dragonite, stats: { defenceBonus: 94, damageReduction: 10, maxHpBonus: 65, hazardResist: 20 }, modifiers: { meleeDamagePct: 5 } },

  // 3. Shadowstalker (Ranged)
  { id: 'shadow_helm', name: 'Shadowstalker Hood', kind: 'armor', rarity: 'epic', value: 1200, slot: 'helm', setId: 'shadowstalker', levelReq: 60, skillReq: 'ranged', description: 'Part of the Shadowstalker set.', spriteKey: 'item_ranger_hood', spriteFilter: T_FILTERS.obsidian, stats: { rangedAttack: 24, defenceBonus: 40, damageReduction: 5 } },
  { id: 'shadow_body', name: 'Shadowstalker Tunic', kind: 'armor', rarity: 'epic', value: 1900, slot: 'body', setId: 'shadowstalker', levelReq: 60, skillReq: 'ranged', description: 'Part of the Shadowstalker set.', spriteKey: 'item_tunic', spriteFilter: T_FILTERS.obsidian, stats: { rangedAttack: 42, rangedStrength: 24, defenceBonus: 68, damageReduction: 8 } },
  { id: 'shadow_legs', name: 'Shadowstalker Leggings', kind: 'armor', rarity: 'epic', value: 1500, slot: 'legs', setId: 'shadowstalker', levelReq: 60, skillReq: 'ranged', description: 'Part of the Shadowstalker set.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.obsidian, stats: { rangedAttack: 30, defenceBonus: 52, damageReduction: 6 } },
  { id: 'shadow_ring', name: 'Shadowstalker Signet', kind: 'accessory', rarity: 'epic', value: 2500, slot: 'ring', setId: 'shadowstalker', levelReq: 55, description: 'Part of the Shadowstalker set.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.obsidian, stats: { rangedAttack: 20 }, modifiers: { critChancePct: 5 } },

  // 4. Astral Arcanist (Magic)
  { id: 'astral_helm', name: 'Astral Crown', kind: 'armor', rarity: 'epic', value: 2600, slot: 'helm', setId: 'astral_arcanist', levelReq: 60, skillReq: 'magic', description: 'Part of the Astral Arcanist set.', spriteKey: 'item_circlet', spriteFilter: T_FILTERS.void, stats: { magicAttack: 28, magicDamagePct: 8, damageReduction: 5 } },
  { id: 'astral_body', name: 'Astral Robes', kind: 'armor', rarity: 'epic', value: 4200, slot: 'body', setId: 'astral_arcanist', levelReq: 60, skillReq: 'magic', description: 'Part of the Astral Arcanist set.', spriteKey: 'item_robe', spriteFilter: T_FILTERS.void, stats: { magicAttack: 48, magicDamagePct: 16, damageReduction: 8 } },
  { id: 'astral_legs', name: 'Astral Skirt', kind: 'armor', rarity: 'epic', value: 3100, slot: 'legs', setId: 'astral_arcanist', levelReq: 60, skillReq: 'magic', description: 'Part of the Astral Arcanist set.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.void, stats: { magicAttack: 34, magicDamagePct: 10, damageReduction: 6 } },
  { id: 'astral_amulet', name: 'Astral Pendant', kind: 'accessory', rarity: 'epic', value: 2800, slot: 'amulet', setId: 'astral_arcanist', levelReq: 55, description: 'Part of the Astral Arcanist set.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.void, stats: { magicAttack: 24, magicDamagePct: 10, prayerBonus: 20 } },

  // 5. Obsidian Juggernaut (Melee/Tank)
  { id: 'obsidian_helm', name: 'Obsidian Helm', kind: 'armor', rarity: 'epic', value: 3800, slot: 'helm', setId: 'obsidian_juggernaut', levelReq: 70, skillReq: 'defence', description: 'Part of the Obsidian Juggernaut set.', spriteKey: 'item_helm_war', spriteFilter: T_FILTERS.dragon, stats: { defenceBonus: 82, strengthBonus: 18, damageReduction: 8, maxHpBonus: 70 }, modifiers: { meleeDamagePct: 6 } },
  { id: 'obsidian_body', name: 'Obsidian Plate', kind: 'armor', rarity: 'epic', value: 6200, slot: 'body', setId: 'obsidian_juggernaut', levelReq: 70, skillReq: 'defence', description: 'Part of the Obsidian Juggernaut set.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.dragon, stats: { defenceBonus: 132, strengthBonus: 32, damageReduction: 12, maxHpBonus: 120 }, modifiers: { meleeDamagePct: 7 } },
  { id: 'obsidian_legs', name: 'Obsidian Greaves', kind: 'armor', rarity: 'epic', value: 4600, slot: 'legs', setId: 'obsidian_juggernaut', levelReq: 70, skillReq: 'defence', description: 'Part of the Obsidian Juggernaut set.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.dragon, stats: { defenceBonus: 98, strengthBonus: 22, damageReduction: 9, maxHpBonus: 85 }, modifiers: { meleeDamagePct: 6 } },
  { id: 'obsidian_shield', name: 'Obsidian Bulwark', kind: 'armor', rarity: 'epic', value: 4400, slot: 'offhand', setId: 'obsidian_juggernaut', levelReq: 70, skillReq: 'defence', description: 'Part of the Obsidian Juggernaut set.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.dragon, stats: { defenceBonus: 105, damageReduction: 11, hazardResist: 25 }, modifiers: { meleeDamagePct: 6 } },

  // 6. Voidforged Sovereign (Mythic Endgame)
  { id: 'void_helm', name: 'Voidforged Helm', kind: 'armor', rarity: 'mythic', value: 14000, slot: 'helm', setId: 'voidforged_sovereign', levelReq: 85, skillReq: 'defence', description: 'Part of the mythic Voidforged Sovereign set.', spriteKey: 'item_helm_war', spriteFilter: 'hue-rotate(270deg) saturate(1.8) brightness(1.18)', stats: { attackBonus: 25, rangedAttack: 25, magicAttack: 25, defenceBonus: 120, damageReduction: 10, maxHpBonus: 120 } },
  { id: 'void_body', name: 'Voidforged Cuirass', kind: 'armor', rarity: 'mythic', value: 22000, slot: 'body', setId: 'voidforged_sovereign', levelReq: 85, skillReq: 'defence', description: 'Part of the mythic Voidforged Sovereign set.', spriteKey: 'item_plate', spriteFilter: 'hue-rotate(270deg) saturate(1.8) brightness(1.18)', stats: { attackBonus: 40, rangedAttack: 40, magicAttack: 40, defenceBonus: 185, damageReduction: 15, maxHpBonus: 220 } },
  { id: 'void_legs', name: 'Voidforged Greaves', kind: 'armor', rarity: 'mythic', value: 16500, slot: 'legs', setId: 'voidforged_sovereign', levelReq: 85, skillReq: 'defence', description: 'Part of the mythic Voidforged Sovereign set.', spriteKey: 'item_legs', spriteFilter: 'hue-rotate(270deg) saturate(1.8) brightness(1.18)', stats: { attackBonus: 30, rangedAttack: 30, magicAttack: 30, defenceBonus: 140, damageReduction: 12, maxHpBonus: 150 } },
  { id: 'void_amulet', name: 'Voidforged Heart', kind: 'accessory', rarity: 'mythic', value: 18000, slot: 'amulet', setId: 'voidforged_sovereign', levelReq: 80, description: 'Part of the mythic Voidforged Sovereign set.', spriteKey: 'item_amulet', spriteFilter: 'hue-rotate(270deg) saturate(1.8) brightness(1.18)', stats: { damageReduction: 6, maxHpBonus: 140, hazardResist: 40 }, modifiers: { globalXpPct: 10, dropRatePct: 10 } },

  // Celestial Apex Tier (Celestial Paragon set)
  { id: 'celestial_helm', name: 'Celestial Crown', kind: 'armor', rarity: 'mythic', value: 26000, slot: 'helm', setId: 'celestial_paragon', levelReq: 94, skillReq: 'defence', description: 'Radiant star-forged crown of the shattered heavens.', spriteKey: 'item_helm_war', spriteFilter: T_FILTERS.celestial, stats: { attackBonus: 36, rangedAttack: 36, magicAttack: 36, defenceBonus: 142, damageReduction: 12, maxHpBonus: 180, hazardResist: 25 }, modifiers: { damagePct: 6 } },
  { id: 'celestial_body', name: 'Celestial Aegisplate', kind: 'armor', rarity: 'mythic', value: 42000, slot: 'body', setId: 'celestial_paragon', levelReq: 94, skillReq: 'defence', description: 'Supreme astral armor radiating starlight.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.celestial, stats: { attackBonus: 54, rangedAttack: 54, magicAttack: 54, defenceBonus: 220, damageReduction: 18, maxHpBonus: 280, hazardResist: 35 }, modifiers: { damagePct: 10 } },
  { id: 'celestial_legs', name: 'Celestial Greaves', kind: 'armor', rarity: 'mythic', value: 32000, slot: 'legs', setId: 'celestial_paragon', levelReq: 94, skillReq: 'defence', description: 'Sky-touched leg armor granting effortless balance.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.celestial, stats: { attackBonus: 42, rangedAttack: 42, magicAttack: 42, defenceBonus: 168, damageReduction: 14, maxHpBonus: 210, hazardResist: 25 }, modifiers: { attackSpeedPct: 4 } },
  { id: 'celestial_shield', name: 'Celestial Bulwark', kind: 'armor', rarity: 'mythic', value: 30000, slot: 'offhand', setId: 'celestial_paragon', levelReq: 94, skillReq: 'defence', description: 'Refracts mortal blows into shimmering sparks.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.celestial, stats: { defenceBonus: 158, damageReduction: 14, maxHpBonus: 180, hazardResist: 45 }, modifiers: { lifestealPct: 4 } },

  // ============ ACCESSORIES & HAZARD GEAR ============
  { id: 'emerald_ring', name: 'Ring of Fortune', kind: 'accessory', rarity: 'rare', value: 900, slot: 'ring', description: '+8% Gold & +8% Drop Rate.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.emerald, modifiers: { goldPct: 8, dropRatePct: 8 } },
  { id: 'ruby_ring', name: 'Bloodruby Band', kind: 'accessory', rarity: 'uncommon', value: 450, slot: 'ring', description: '+6% All Damage & +3% Crit Chance.', spriteKey: 'item_ring', modifiers: { damagePct: 6, critChancePct: 3 } },
  { id: 'ring_copper_band', name: 'Copper Signet', kind: 'accessory', rarity: 'common', value: 85, slot: 'ring', levelReq: 1, description: '+3% Gold & +2% Global XP.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.copper, modifiers: { goldPct: 3, globalXpPct: 2 } },
  { id: 'amulet_iron_charm', name: 'Iron Ward Amulet', kind: 'accessory', rarity: 'common', value: 180, slot: 'amulet', levelReq: 10, description: '+3% Damage Reduction & +25 Max HP.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.iron, stats: { defenceBonus: 8, maxHpBonus: 25 }, modifiers: { damageReductionPct: 3 } },
  { id: 'ring_silverite_loop', name: 'Silverite Signet', kind: 'accessory', rarity: 'uncommon', value: 320, slot: 'ring', levelReq: 20, description: '+4% Crit Chance & +5% Gold.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.steel, modifiers: { critChancePct: 4, goldPct: 5 } },
  { id: 'amulet_mithril_grace', name: 'Cobalt Grace Pendant', kind: 'accessory', rarity: 'uncommon', value: 580, slot: 'amulet', levelReq: 30, description: '+6% Attack Speed & +5% Global XP.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.mithril, stats: { maxHpBonus: 35 }, modifiers: { attackSpeedPct: 6, globalXpPct: 5 } },
  { id: 'ring_adamant_guard', name: 'Malachite Bastion Ring', kind: 'accessory', rarity: 'uncommon', value: 820, slot: 'ring', levelReq: 40, description: '+4% Damage Reduction & +55 Max HP.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.adamant, stats: { defenceBonus: 14, maxHpBonus: 55 }, modifiers: { damageReductionPct: 4 } },
  { id: 'amulet_ruby_fury', name: 'Bloodruby Amulet', kind: 'accessory', rarity: 'rare', value: 1550, slot: 'amulet', levelReq: 50, description: '+10% All Damage & +5% Crit Chance.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.dragon, stats: { attackBonus: 12, rangedAttack: 12, magicAttack: 12 }, modifiers: { damagePct: 10, critChancePct: 5 } },
  { id: 'ring_runite_sage', name: 'Aetherite Arcana Ring', kind: 'accessory', rarity: 'rare', value: 2400, slot: 'ring', levelReq: 60, description: '+10% Magic DMG, +8% Ranged DMG & +5% Drop Rate.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.runite, stats: { rangedAttack: 16, magicAttack: 16 }, modifiers: { magicDamagePct: 10, rangedDamagePct: 8, dropRatePct: 5 } },
  { id: 'amulet_dragonite_might', name: 'Crimsonite Might Amulet', kind: 'accessory', rarity: 'epic', value: 4100, slot: 'amulet', levelReq: 70, description: '+14% Melee DMG, +5% Lifesteal & +80 Max HP.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.dragonite, stats: { attackBonus: 22, strengthBonus: 22, maxHpBonus: 80 }, modifiers: { meleeDamagePct: 14, lifestealPct: 5 } },
  { id: 'ring_obsidian_reaper', name: 'Obsidian Reaper Ring', kind: 'accessory', rarity: 'epic', value: 6400, slot: 'ring', levelReq: 80, description: '+12% All Damage, +7% Crit Chance & +10% Crit Damage.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.obsidian, stats: { attackBonus: 20, rangedAttack: 20, magicAttack: 20 }, modifiers: { damagePct: 12, critChancePct: 7, critDamagePct: 10 } },
  { id: 'amulet_void_sovereign', name: 'Void Sovereign Amulet', kind: 'accessory', rarity: 'legendary', value: 16500, slot: 'amulet', levelReq: 90, description: '+14% All Damage, +10% Drop Rate, +10% XP & +130 Max HP.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.void, stats: { maxHpBonus: 130, hazardResist: 30 }, modifiers: { damagePct: 14, dropRatePct: 10, globalXpPct: 10 } },
  { id: 'ring_celestial_halo', name: 'Celestial Signet', kind: 'accessory', rarity: 'mythic', value: 28000, slot: 'ring', levelReq: 95, description: '+18% All Damage, +10% Attack Speed, +8% Lifesteal & +150 Max HP.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.celestial, stats: { attackBonus: 28, rangedAttack: 28, magicAttack: 28, maxHpBonus: 150 }, modifiers: { damagePct: 18, attackSpeedPct: 10, lifestealPct: 8 } },
  { id: 'slayer_ward_shield', name: "Warden's Ward Shield", kind: 'armor', rarity: 'rare', value: 1800, slot: 'offhand', description: 'Wards against lethal Zone Hazards (+60% Hazard Resist).', spriteKey: 'item_shield', spriteFilter: T_FILTERS.gold, stats: { defenceBonus: 55, damageReduction: 7, hazardResist: 60 } },
  { id: 'miasma_amulet', name: 'Purifier Pendant', kind: 'accessory', rarity: 'rare', value: 1400, slot: 'amulet', description: '+40% Hazard Resist & +10% Bounty Marks.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.gold, stats: { hazardResist: 40, defenceBonus: 18 }, modifiers: { slayerCoinsPct: 10 } },
  { id: 'bounty_helm', name: "Bounty Hunter's Mask", kind: 'armor', rarity: 'epic', value: 9500, slot: 'helm', combatTag: 'hybrid', description: 'Hybrid Bounty helm. +15% DMG & Accuracy vs active Bounty target, +50% Hazard Resist & +10% Bounty Marks.', spriteKey: 'item_helm_war', spriteFilter: 'hue-rotate(15deg) saturate(1.15) brightness(0.95)', stats: { damageReduction: 6, hazardResist: 50, maxHpBonus: 70 }, modifiers: { slayerCoinsPct: 10 } },
  { id: 'bounty_helm_imbued', name: 'Sovereign Bounty Helm (Imbued)', kind: 'armor', rarity: 'mythic', value: 32000, slot: 'helm', combatTag: 'hybrid', description: 'Ascended Hybrid Bounty helm. +22% DMG, +22% Accuracy & +10% Drop Rate vs active Bounty target, +75% Hazard Resist & +18% Bounty Marks.', spriteKey: 'item_helm_war', spriteFilter: 'hue-rotate(255deg) saturate(1.6) brightness(1.12)', stats: { damageReduction: 10, hazardResist: 75, maxHpBonus: 140 }, modifiers: { slayerCoinsPct: 18, bossDamagePct: 8 } },
  { id: 'bounty_cloak', name: "Bounty Hunter's Mantle", kind: 'cape', rarity: 'epic', value: 12000, slot: 'cape', combatTag: 'hybrid', description: 'Hybrid Bounty cloak. +12% Bounty Marks, +5% Drop Rate, +5% All Damage & +25% Hazard Resist.', spriteKey: 'item_cape', spriteFilter: 'hue-rotate(-20deg) saturate(1.3) brightness(0.92)', stats: { damageReduction: 4, hazardResist: 25 }, modifiers: { slayerCoinsPct: 12, dropRatePct: 5, damagePct: 5 } },
  { id: 'bounty_signet', name: "Trophy Collector's Signet", kind: 'accessory', rarity: 'epic', value: 14000, slot: 'ring', combatTag: 'hybrid', description: 'Hybrid Bounty ring. +15% Bounty Marks, +6% Boss Damage, +4% Crit & +10 All Style Attack.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.crimson, stats: { attackBonus: 10, rangedAttack: 10, magicAttack: 10 }, modifiers: { slayerCoinsPct: 15, bossDamagePct: 6, critChancePct: 4 } },
  // Fun Effect Jewelry & Accessories
  { id: 'ring_greedy_goblin', name: "Greedy Goblin's Hoop", kind: 'accessory', rarity: 'uncommon', value: 650, slot: 'ring', levelReq: 10, uniqueEffect: { id: 'midas_touch', name: 'Midas Touch', description: '20% chance on kill to burst +45% bonus Gold!' }, description: 'Tarnished gold hoop humming with mischievous greed.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.gold, modifiers: { goldPct: 12, dropRatePct: 4 } },
  { id: 'ring_gambler_coin', name: "High-Roller's Signet", kind: 'accessory', rarity: 'rare', value: 1650, slot: 'ring', levelReq: 25, uniqueEffect: { id: 'lucky_dice', name: 'Lucky Dice', description: 'Critical hits grant bonus Gold & +20% Crit Damage!' }, description: 'Weighted coin-ring that always lands in your favor.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.gold, modifiers: { critChancePct: 5, goldPct: 10 } },
  { id: 'ring_artisan_loop', name: "Master Artisan's Seal", kind: 'accessory', rarity: 'rare', value: 2100, slot: 'ring', levelReq: 25, uniqueEffect: { id: 'golden_hands', name: 'Golden Hands', description: '+10% Masterwork, +10% Double Loot & +8% Global XP.' }, description: 'Fine jeweler loop prized by every guild crafter.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.emerald, modifiers: { masterworkPct: 10, doublingPct: 10, globalXpPct: 8 } },
  { id: 'amulet_prayer_halo', name: "Seraph's Blessings Beads", kind: 'accessory', rarity: 'rare', value: 2600, slot: 'amulet', levelReq: 35, uniqueEffect: { id: 'devout_aura', name: 'Devout Aura', description: '-20% Blessing Drain & 20% chance on hit to restore 8 Blessings.' }, description: 'Blest silverite rosary keeping sacred vows burning bright.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.steel, stats: { prayerBonus: 35, defenceBonus: 16 }, modifiers: { prayerCostReductionPct: 20 } },
  { id: 'ring_lightning_band', name: 'Stormcoil Signet', kind: 'accessory', rarity: 'epic', value: 4200, slot: 'ring', levelReq: 45, uniqueEffect: { id: 'chain_spark', name: 'Chain Spark', description: 'Every 3rd hit arcs lightning for +55% bonus damage!' }, description: 'Crackling cobalt band charged in thunder peaks.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.runite, stats: { attackBonus: 18, rangedAttack: 18, magicAttack: 18 }, modifiers: { attackSpeedPct: 6 } },
  { id: 'ring_bloodthirst', name: 'Sanguine Fang Band', kind: 'accessory', rarity: 'epic', value: 5200, slot: 'ring', levelReq: 55, uniqueEffect: { id: 'blood_frenzy', name: 'Blood Frenzy', description: '+10% Lifesteal & +20% Damage while below 50% HP!' }, description: 'Crimson fang ring that grows hungrier as danger rises.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.dragonite, stats: { strengthBonus: 20, maxHpBonus: 65 }, modifiers: { lifestealPct: 10 } },
  { id: 'amulet_chrono_locket', name: 'Chrono Pendulum', kind: 'accessory', rarity: 'epic', value: 6400, slot: 'amulet', levelReq: 60, uniqueEffect: { id: 'haste_pulse', name: 'Haste Pulse', description: '+12% Attack Speed & -6% Global Skilling Interval!' }, description: 'Ticking astral locket that bends moments in your favor.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.mithril, modifiers: { attackSpeedPct: 12, intervalReductionPct: 6 } },
  { id: 'cape_hunter_trophy', name: 'Apex Trophy Mantle', kind: 'cape', rarity: 'legendary', value: 9800, slot: 'cape', levelReq: 65, uniqueEffect: { id: 'apex_hunter', name: 'Apex Hunter', description: '+11% Pet Chance, +15% Bounty Marks & +10% DMG vs Bosses.' }, description: 'Fur-trimmed sovereign cloak lined with rare monster crests.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.gold, stats: { defenceBonus: 42, damageReduction: 6 }, modifiers: { petChancePct: 11, slayerCoinsPct: 15 } },
  { id: 'amulet_phoenix_ember', name: 'Phoenix Tear Pendant', kind: 'accessory', rarity: 'legendary', value: 14500, slot: 'amulet', levelReq: 75, uniqueEffect: { id: 'ember_revive', name: 'Ember Revive', description: 'Once per fight, revive at 35% HP & deal 200% burn counter!' }, description: 'Warm crystalline tear housing a flicker of immortal flame.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.dragonite, stats: { defenceBonus: 32, maxHpBonus: 110, damageReduction: 6 }, modifiers: { foodHealingPct: 15 } },
  { id: 'cape_starlight_cloak', name: 'Starlight Nomad Cape', kind: 'cape', rarity: 'mythic', value: 24000, slot: 'cape', levelReq: 85, uniqueEffect: { id: 'astral_stride', name: 'Astral Stride', description: '+10% Global XP, +12% Drop Rate & +15% Evasion!' }, description: 'Gossamer star-woven mantle leaving faint comet trails.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.celestial, stats: { defenceBonus: 62, damageReduction: 8, maxHpBonus: 140 }, modifiers: { globalXpPct: 10, dropRatePct: 12, evasionPct: 15 } },

  // ============ RANGED ARMOR SETS ============
  // Briar Leather (Lv 1)
  { id: 'r_briar_helm', name: 'Briar Leather Hood', kind: 'armor', rarity: 'common', value: 55, slot: 'helm', setId: 'briar_leather', levelReq: 1, skillReq: 'ranged', description: 'Light stitched hood for novice rangers.', spriteKey: 'item_coif', spriteFilter: 'sepia(0.55) saturate(1.1)', stats: { rangedAttack: 6, defenceBonus: 6, damageReduction: 1 } },
  { id: 'r_briar_body', name: 'Briar Leather Tunic', kind: 'armor', rarity: 'common', value: 95, slot: 'body', setId: 'briar_leather', levelReq: 1, skillReq: 'ranged', description: 'Supple hide tunic stitched with oak thread.', spriteKey: 'item_tunic', spriteFilter: 'sepia(0.55) saturate(1.1)', stats: { rangedAttack: 11, rangedStrength: 6, defenceBonus: 11, damageReduction: 2 } },
  { id: 'r_briar_legs', name: 'Briar Leather Chaps', kind: 'armor', rarity: 'common', value: 75, slot: 'legs', setId: 'briar_leather', levelReq: 1, skillReq: 'ranged', description: 'Flexible ranger chaps built for quick draws.', spriteKey: 'item_legs', spriteFilter: 'sepia(0.55) saturate(1.1)', stats: { rangedAttack: 8, defenceBonus: 8, damageReduction: 1 } },
  { id: 'r_briar_ring', name: 'Briar Archer Band', kind: 'accessory', rarity: 'common', value: 70, slot: 'ring', setId: 'briar_leather', levelReq: 1, description: 'Carved bow-ring completing the Briar Leather set.', spriteKey: 'item_ring', spriteFilter: 'sepia(0.55) saturate(1.1)', stats: { rangedAttack: 5 }, modifiers: { critChancePct: 2 } },

  // Ironhide Scout (Lv 10)
  { id: 'r_iron_helm', name: 'Ironhide Coif', kind: 'armor', rarity: 'common', value: 120, slot: 'helm', setId: 'ironhide_scout', levelReq: 10, skillReq: 'ranged', description: 'Iron-studded hood for early skirmishes.', spriteKey: 'item_coif', spriteFilter: T_FILTERS.copper, stats: { rangedAttack: 9, defenceBonus: 12, damageReduction: 2, maxHpBonus: 6 } },
  { id: 'r_iron_body', name: 'Ironhide Tunic', kind: 'armor', rarity: 'common', value: 210, slot: 'body', setId: 'ironhide_scout', levelReq: 10, skillReq: 'ranged', description: 'Reinforced leather tunic studded with iron.', spriteKey: 'item_tunic', spriteFilter: T_FILTERS.copper, stats: { rangedAttack: 16, rangedStrength: 9, defenceBonus: 21, damageReduction: 4, maxHpBonus: 12 } },
  { id: 'r_iron_legs', name: 'Ironhide Chaps', kind: 'armor', rarity: 'common', value: 165, slot: 'legs', setId: 'ironhide_scout', levelReq: 10, skillReq: 'ranged', description: 'Rugged studded chaps.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.copper, stats: { rangedAttack: 11, defenceBonus: 16, damageReduction: 3, maxHpBonus: 9 } },
  { id: 'r_iron_ring', name: 'Ironhide Scout Band', kind: 'accessory', rarity: 'common', value: 150, slot: 'ring', setId: 'ironhide_scout', levelReq: 10, description: 'Scout ring completing Ironhide Scout.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.iron, stats: { rangedAttack: 8 }, modifiers: { critChancePct: 2 } },

  // Duskhide Ranger (Lv 20)
  { id: 'r_dusk_helm', name: 'Duskhide Coif', kind: 'armor', rarity: 'common', value: 220, slot: 'helm', setId: 'duskhide_ranger', levelReq: 20, skillReq: 'ranged', description: 'Riveted twilight hood reinforced with silverite.', spriteKey: 'item_coif', spriteFilter: T_FILTERS.iron, stats: { rangedAttack: 12, defenceBonus: 18, damageReduction: 3, maxHpBonus: 10 } },
  { id: 'r_dusk_body', name: 'Duskhide Jerkin', kind: 'armor', rarity: 'common', value: 380, slot: 'body', setId: 'duskhide_ranger', levelReq: 20, skillReq: 'ranged', description: 'Hardy frontier leather jerkin.', spriteKey: 'item_tunic', spriteFilter: T_FILTERS.iron, stats: { rangedAttack: 22, rangedStrength: 12, defenceBonus: 32, damageReduction: 5, maxHpBonus: 20 } },
  { id: 'r_dusk_legs', name: 'Duskhide Leggings', kind: 'armor', rarity: 'common', value: 290, slot: 'legs', setId: 'duskhide_ranger', levelReq: 20, skillReq: 'ranged', description: 'Reinforced ranger leggings.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.iron, stats: { rangedAttack: 15, defenceBonus: 24, damageReduction: 4, maxHpBonus: 15 } },
  { id: 'r_dusk_amulet', name: "Ranger's Fang Charm", kind: 'accessory', rarity: 'uncommon', value: 260, slot: 'amulet', setId: 'duskhide_ranger', levelReq: 20, description: 'Talon amulet completing the Duskhide Ranger set.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.steel, stats: { rangedAttack: 10, maxHpBonus: 20 }, modifiers: { critChancePct: 3 } },

  // Redwood Stalker (Lv 30)
  { id: 'r_red_helm', name: 'Redwood Stalker Hood', kind: 'armor', rarity: 'uncommon', value: 460, slot: 'helm', setId: 'redwood_stalker', levelReq: 30, skillReq: 'ranged', description: 'Dyed canopy hood fitted with cobalt studs.', spriteKey: 'item_ranger_hood', spriteFilter: T_FILTERS.dragon, stats: { rangedAttack: 16, defenceBonus: 24, damageReduction: 4, maxHpBonus: 18 } },
  { id: 'r_red_body', name: 'Redwood Stalker Jerkin', kind: 'armor', rarity: 'uncommon', value: 780, slot: 'body', setId: 'redwood_stalker', levelReq: 30, skillReq: 'ranged', description: 'Supple crimson ranger jerkin.', spriteKey: 'item_tunic', spriteFilter: T_FILTERS.dragon, stats: { rangedAttack: 28, rangedStrength: 15, defenceBonus: 43, damageReduction: 6, maxHpBonus: 32 } },
  { id: 'r_red_legs', name: 'Redwood Stalker Chaps', kind: 'armor', rarity: 'uncommon', value: 590, slot: 'legs', setId: 'redwood_stalker', levelReq: 30, skillReq: 'ranged', description: 'Sturdy woodland ranger leggings.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.dragon, stats: { rangedAttack: 20, defenceBonus: 32, damageReduction: 5, maxHpBonus: 25 } },
  { id: 'r_red_amulet', name: 'Cobalt Bowstring Charm', kind: 'accessory', rarity: 'uncommon', value: 520, slot: 'amulet', setId: 'redwood_stalker', levelReq: 30, description: 'Lucky charm completing Redwood Stalker.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.mithril, stats: { rangedAttack: 13 }, modifiers: { critChancePct: 4 } },

  // Emerald Stalker (Lv 40)
  { id: 'r_em_helm', name: 'Emerald Stalker Hood', kind: 'armor', rarity: 'rare', value: 920, slot: 'helm', setId: 'emerald_stalker', levelReq: 40, skillReq: 'ranged', description: 'Jade-clasped cowl worn by canopy hunters.', spriteKey: 'item_ranger_hood', spriteFilter: T_FILTERS.emerald, stats: { rangedAttack: 19, defenceBonus: 30, damageReduction: 4, maxHpBonus: 25 } },
  { id: 'r_em_body', name: 'Emerald Stalker Coat', kind: 'armor', rarity: 'rare', value: 1600, slot: 'body', setId: 'emerald_stalker', levelReq: 40, skillReq: 'ranged', description: 'Enchanted emerald ranger coat.', spriteKey: 'item_tunic', spriteFilter: T_FILTERS.emerald, stats: { rangedAttack: 34, rangedStrength: 18, defenceBonus: 54, damageReduction: 7, maxHpBonus: 45 } },
  { id: 'r_em_legs', name: 'Emerald Stalker Greaves', kind: 'armor', rarity: 'rare', value: 1180, slot: 'legs', setId: 'emerald_stalker', levelReq: 40, skillReq: 'ranged', description: 'Agile jade-lined leggings.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.emerald, stats: { rangedAttack: 24, defenceBonus: 40, damageReduction: 5, maxHpBonus: 35 } },
  { id: 'r_em_ring', name: 'Emerald Keen Signet', kind: 'accessory', rarity: 'rare', value: 1050, slot: 'ring', setId: 'emerald_stalker', levelReq: 40, description: 'Sharp-eyed signet completing Emerald Stalker.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.emerald, stats: { rangedAttack: 15 }, modifiers: { critChancePct: 4, dropRatePct: 4 } },

  // Wyvernscale Deadeye (Lv 75)
  { id: 'r_wyv_helm', name: 'Wyvernscale Visor', kind: 'armor', rarity: 'epic', value: 4200, slot: 'helm', setId: 'wyvernscale_deadeye', levelReq: 75, skillReq: 'ranged', description: 'Crimson drakehide hood granting sharp sight.', spriteKey: 'item_ranger_hood', spriteFilter: T_FILTERS.dragonite, stats: { rangedAttack: 32, rangedStrength: 20, defenceBonus: 58, damageReduction: 7, maxHpBonus: 55, hazardResist: 15 } },
  { id: 'r_wyv_body', name: 'Wyvernscale Brigandine', kind: 'armor', rarity: 'epic', value: 6800, slot: 'body', setId: 'wyvernscale_deadeye', levelReq: 75, skillReq: 'ranged', description: 'Light yet tough drake-scale armor.', spriteKey: 'item_tunic', spriteFilter: T_FILTERS.dragonite, stats: { rangedAttack: 54, rangedStrength: 34, defenceBonus: 96, damageReduction: 10, maxHpBonus: 90, hazardResist: 25 } },
  { id: 'r_wyv_legs', name: 'Wyvernscale Tassets', kind: 'armor', rarity: 'epic', value: 5100, slot: 'legs', setId: 'wyvernscale_deadeye', levelReq: 75, skillReq: 'ranged', description: 'Scaled leg guards built for high peaks.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.dragonite, stats: { rangedAttack: 38, rangedStrength: 24, defenceBonus: 72, damageReduction: 8, maxHpBonus: 65, hazardResist: 15 } },
  { id: 'r_wyv_amulet', name: 'Deadeye Talon Pendant', kind: 'accessory', rarity: 'epic', value: 4800, slot: 'amulet', setId: 'wyvernscale_deadeye', levelReq: 75, description: 'Carved wyvern claw completing Wyvernscale Deadeye.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.dragonite, stats: { rangedAttack: 28, rangedStrength: 18 }, modifiers: { critChancePct: 6 } },

  // Voidstalker Sovereign (Lv 90)
  { id: 'r_void_helm', name: 'Voidstalker Cowl', kind: 'armor', rarity: 'mythic', value: 10500, slot: 'helm', setId: 'void_ranger', levelReq: 90, skillReq: 'ranged', description: 'Spectral cowl stitched from void hide.', spriteKey: 'item_ranger_hood', spriteFilter: T_FILTERS.void, stats: { rangedAttack: 48, rangedStrength: 24, defenceBonus: 98, damageReduction: 9, maxHpBonus: 120, hazardResist: 25 }, modifiers: { critChancePct: 5 } },
  { id: 'r_void_body', name: 'Voidstalker Shroud', kind: 'armor', rarity: 'mythic', value: 29000, slot: 'body', setId: 'void_ranger', levelReq: 90, skillReq: 'ranged', description: 'Phase-shifted ranger armor.', spriteKey: 'item_tunic', spriteFilter: T_FILTERS.void, stats: { rangedAttack: 78, rangedStrength: 46, defenceBonus: 152, damageReduction: 13, maxHpBonus: 200, hazardResist: 35 }, modifiers: { attackSpeedPct: 6 } },
  { id: 'r_void_legs', name: 'Voidstalker Striders', kind: 'armor', rarity: 'mythic', value: 12500, slot: 'legs', setId: 'void_ranger', levelReq: 90, skillReq: 'ranged', description: 'Weightless rift-weave leggings.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.void, stats: { rangedAttack: 56, rangedStrength: 30, defenceBonus: 114, damageReduction: 11, maxHpBonus: 150, hazardResist: 25 } },
  { id: 'r_void_ring', name: 'Voidstalker Eclipse Band', kind: 'accessory', rarity: 'mythic', value: 12000, slot: 'ring', setId: 'void_ranger', levelReq: 90, description: 'Ring of piercing stillness completing Voidstalker Sovereign.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.void, stats: { rangedAttack: 42, rangedStrength: 24 }, modifiers: { critChancePct: 8, dropRatePct: 6 } },

  // ============ MAGIC ARMOR SETS ============
  // Apprentice Weave (Lv 1)
  { id: 'm_app_helm', name: 'Apprentice Hat', kind: 'armor', rarity: 'common', value: 55, slot: 'helm', setId: 'apprentice_weave', levelReq: 1, skillReq: 'magic', description: 'Pointed linen hat inscribed with air glyphs.', spriteKey: 'item_wizard_hat', spriteFilter: T_FILTERS.mithril, stats: { magicAttack: 7, magicDamagePct: 4, defenceBonus: 4, damageReduction: 1 } },
  { id: 'm_app_body', name: 'Apprentice Robes', kind: 'armor', rarity: 'common', value: 95, slot: 'body', setId: 'apprentice_weave', levelReq: 1, skillReq: 'magic', description: 'Light spellcaster robes.', spriteKey: 'item_robe', spriteFilter: T_FILTERS.mithril, stats: { magicAttack: 13, magicDamagePct: 7, defenceBonus: 8, damageReduction: 2 } },
  { id: 'm_app_legs', name: 'Apprentice Skirt', kind: 'armor', rarity: 'common', value: 75, slot: 'legs', setId: 'apprentice_weave', levelReq: 1, skillReq: 'magic', description: 'Runic cloth skirt.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.mithril, stats: { magicAttack: 9, magicDamagePct: 5, defenceBonus: 6, damageReduction: 1 } },
  { id: 'm_app_amulet', name: 'Air-Glyph Talisman', kind: 'accessory', rarity: 'common', value: 70, slot: 'amulet', setId: 'apprentice_weave', levelReq: 1, description: 'Focused talisman completing Apprentice Weave.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.steel, stats: { magicAttack: 6, prayerBonus: 10 }, modifiers: { globalXpPct: 3 } },

  // Runethread Adept (Lv 10)
  { id: 'm_runeth_helm', name: 'Runethread Hood', kind: 'armor', rarity: 'common', value: 125, slot: 'helm', setId: 'runethread_adept', levelReq: 10, skillReq: 'magic', description: 'Stitched linen hood threaded with iron runes.', spriteKey: 'item_wizard_hat', spriteFilter: T_FILTERS.steel, stats: { magicAttack: 11, magicDamagePct: 5, defenceBonus: 9, damageReduction: 2, maxHpBonus: 6 } },
  { id: 'm_runeth_body', name: 'Runethread Robes', kind: 'armor', rarity: 'common', value: 215, slot: 'body', setId: 'runethread_adept', levelReq: 10, skillReq: 'magic', description: 'Steady spellcaster robes for apprentices.', spriteKey: 'item_robe', spriteFilter: T_FILTERS.steel, stats: { magicAttack: 19, magicDamagePct: 9, defenceBonus: 17, damageReduction: 4, maxHpBonus: 12 } },
  { id: 'm_runeth_legs', name: 'Runethread Skirt', kind: 'armor', rarity: 'common', value: 170, slot: 'legs', setId: 'runethread_adept', levelReq: 10, skillReq: 'magic', description: 'Warded cloth legwear.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.steel, stats: { magicAttack: 13, magicDamagePct: 6, defenceBonus: 13, damageReduction: 3, maxHpBonus: 9 } },
  { id: 'm_runeth_amulet', name: 'Runethread Talisman', kind: 'accessory', rarity: 'common', value: 155, slot: 'amulet', setId: 'runethread_adept', levelReq: 10, description: 'Carved ward completing Runethread Adept.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.iron, stats: { magicAttack: 9, prayerBonus: 12 }, modifiers: { globalXpPct: 3 } },

  // Emberweave Mage (Lv 20)
  { id: 'm_emb_helm', name: 'Emberweave Hood', kind: 'armor', rarity: 'common', value: 225, slot: 'helm', setId: 'emberweave_mage', levelReq: 20, skillReq: 'magic', description: 'Warm flame-runed hood.', spriteKey: 'item_wizard_hat', spriteFilter: T_FILTERS.dragon, stats: { magicAttack: 14, magicDamagePct: 6, defenceBonus: 14, damageReduction: 3, maxHpBonus: 10 } },
  { id: 'm_emb_body', name: 'Emberweave Mantle', kind: 'armor', rarity: 'common', value: 385, slot: 'body', setId: 'emberweave_mage', levelReq: 20, skillReq: 'magic', description: 'Battle robes woven with glowing embers.', spriteKey: 'item_robe', spriteFilter: T_FILTERS.dragon, stats: { magicAttack: 25, magicDamagePct: 11, defenceBonus: 26, damageReduction: 5, maxHpBonus: 20 } },
  { id: 'm_emb_legs', name: 'Emberweave Trousers', kind: 'armor', rarity: 'common', value: 295, slot: 'legs', setId: 'emberweave_mage', levelReq: 20, skillReq: 'magic', description: 'Singed spellcloth trousers.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.dragon, stats: { magicAttack: 18, magicDamagePct: 8, defenceBonus: 19, damageReduction: 4, maxHpBonus: 15 } },
  { id: 'm_emb_ring', name: 'Emberfocus Band', kind: 'accessory', rarity: 'uncommon', value: 265, slot: 'ring', setId: 'emberweave_mage', levelReq: 20, description: 'Cinder ring completing Emberweave Mage.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.dragon, stats: { magicAttack: 12, magicDamagePct: 5 }, modifiers: { critChancePct: 3 } },

  // Cobalt Mystic (Lv 30)
  { id: 'm_cob_helm', name: 'Cobalt Mystic Hat', kind: 'armor', rarity: 'uncommon', value: 470, slot: 'helm', setId: 'cobalt_mystic', levelReq: 30, skillReq: 'magic', description: 'Sapphire-hemmed hat sharpening spell bolts.', spriteKey: 'item_wizard_hat', spriteFilter: T_FILTERS.mithril, stats: { magicAttack: 18, magicDamagePct: 7, defenceBonus: 20, damageReduction: 4, maxHpBonus: 18 } },
  { id: 'm_cob_body', name: 'Cobalt Mystic Robes', kind: 'armor', rarity: 'uncommon', value: 800, slot: 'body', setId: 'cobalt_mystic', levelReq: 30, skillReq: 'magic', description: 'Resonant azure robes lined with cobalt.', spriteKey: 'item_robe', spriteFilter: T_FILTERS.mithril, stats: { magicAttack: 32, magicDamagePct: 12, defenceBonus: 36, damageReduction: 6, maxHpBonus: 32 } },
  { id: 'm_cob_legs', name: 'Cobalt Mystic Skirt', kind: 'armor', rarity: 'uncommon', value: 600, slot: 'legs', setId: 'cobalt_mystic', levelReq: 30, skillReq: 'magic', description: 'Cool sapphire-threaded skirt.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.mithril, stats: { magicAttack: 22, magicDamagePct: 9, defenceBonus: 26, damageReduction: 5, maxHpBonus: 25 } },
  { id: 'm_cob_ring', name: 'Cobalt Leyline Band', kind: 'accessory', rarity: 'uncommon', value: 530, slot: 'ring', setId: 'cobalt_mystic', levelReq: 30, description: 'Arcane ring completing Cobalt Mystic.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.mithril, stats: { magicAttack: 15, magicDamagePct: 6 }, modifiers: { critChancePct: 3 } },

  // Tidebound Mystic (Lv 40)
  { id: 'm_tide_helm', name: 'Tidebound Circlet', kind: 'armor', rarity: 'rare', value: 940, slot: 'helm', setId: 'tidebound_mystic', levelReq: 40, skillReq: 'magic', description: 'Cool sapphire circlet calming spell surge.', spriteKey: 'item_circlet', spriteFilter: T_FILTERS.runite, stats: { magicAttack: 22, magicDamagePct: 9, defenceBonus: 26, damageReduction: 5, maxHpBonus: 25 } },
  { id: 'm_tide_body', name: 'Tidebound Vestments', kind: 'armor', rarity: 'rare', value: 1620, slot: 'body', setId: 'tidebound_mystic', levelReq: 40, skillReq: 'magic', description: 'Shimmering sea-silk vestments.', spriteKey: 'item_robe', spriteFilter: T_FILTERS.runite, stats: { magicAttack: 38, magicDamagePct: 14, defenceBonus: 46, damageReduction: 7, maxHpBonus: 45 } },
  { id: 'm_tide_legs', name: 'Tidebound Sarong', kind: 'armor', rarity: 'rare', value: 1190, slot: 'legs', setId: 'tidebound_mystic', levelReq: 40, skillReq: 'magic', description: 'Flowing water-warded robes.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.runite, stats: { magicAttack: 27, magicDamagePct: 10, defenceBonus: 34, damageReduction: 5, maxHpBonus: 35 } },
  { id: 'm_tide_amulet', name: 'Tidepearl Pendant', kind: 'accessory', rarity: 'rare', value: 1080, slot: 'amulet', setId: 'tidebound_mystic', levelReq: 40, description: 'Luminous pearl pendant completing Tidebound Mystic.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.runite, stats: { magicAttack: 18, magicDamagePct: 7, prayerBonus: 18 }, modifiers: { foodHealingPct: 8 } },

  // Runesage Archon (Lv 75)
  { id: 'm_rune_helm', name: 'Runesage Diadem', kind: 'armor', rarity: 'epic', value: 4400, slot: 'helm', setId: 'runesage_archon', levelReq: 75, skillReq: 'magic', description: 'Arcane ruby-set diadem.', spriteKey: 'item_circlet', spriteFilter: T_FILTERS.emerald, stats: { magicAttack: 36, magicDamagePct: 14, defenceBonus: 52, damageReduction: 7, maxHpBonus: 55, hazardResist: 15 } },
  { id: 'm_rune_body', name: 'Runesage Raiment', kind: 'armor', rarity: 'epic', value: 7100, slot: 'body', setId: 'runesage_archon', levelReq: 75, skillReq: 'magic', description: 'Master-woven leyline raiment.', spriteKey: 'item_robe', spriteFilter: T_FILTERS.emerald, stats: { magicAttack: 60, magicDamagePct: 22, defenceBonus: 88, damageReduction: 10, maxHpBonus: 90, hazardResist: 25 } },
  { id: 'm_rune_legs', name: 'Runesage Greaves', kind: 'armor', rarity: 'epic', value: 5300, slot: 'legs', setId: 'runesage_archon', levelReq: 75, skillReq: 'magic', description: 'Rune-embroidered silk legwear.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.emerald, stats: { magicAttack: 42, magicDamagePct: 15, defenceBonus: 66, damageReduction: 8, maxHpBonus: 65, hazardResist: 15 } },
  { id: 'm_rune_ring', name: 'Runesage Seal', kind: 'accessory', rarity: 'epic', value: 4900, slot: 'ring', setId: 'runesage_archon', levelReq: 75, description: 'Arcane signet completing Runesage Archon.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.emerald, stats: { magicAttack: 30, magicDamagePct: 12 }, modifiers: { critChancePct: 6, lifestealPct: 4 } },

  // Celestial Arcanist (Lv 92)
  { id: 'm_cel_helm', name: 'Celestial Halo', kind: 'armor', rarity: 'mythic', value: 12500, slot: 'helm', setId: 'celestial_arcanist', levelReq: 92, skillReq: 'magic', description: 'Radiant halo of woven starlight.', spriteKey: 'item_circlet', spriteFilter: T_FILTERS.celestial, stats: { magicAttack: 54, magicDamagePct: 18, defenceBonus: 94, damageReduction: 10, maxHpBonus: 140, hazardResist: 25 }, modifiers: { critChancePct: 6 } },
  { id: 'm_cel_body', name: 'Celestial Star-Robes', kind: 'armor', rarity: 'mythic', value: 34000, slot: 'body', setId: 'celestial_arcanist', levelReq: 92, skillReq: 'magic', description: 'Supreme astral spell-robes.', spriteKey: 'item_robe', spriteFilter: T_FILTERS.celestial, stats: { magicAttack: 86, magicDamagePct: 28, defenceBonus: 146, damageReduction: 14, maxHpBonus: 220, hazardResist: 35 }, modifiers: { lifestealPct: 6 } },
  { id: 'm_cel_legs', name: 'Celestial Weave', kind: 'armor', rarity: 'mythic', value: 26000, slot: 'legs', setId: 'celestial_arcanist', levelReq: 92, skillReq: 'magic', description: 'Skylight lower vestments of the arcanist.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.celestial, stats: { magicAttack: 62, magicDamagePct: 20, defenceBonus: 108, damageReduction: 11, maxHpBonus: 165, hazardResist: 25 } },
  { id: 'm_cel_amulet', name: 'Starlight Heart Pendant', kind: 'accessory', rarity: 'mythic', value: 14500, slot: 'amulet', setId: 'celestial_arcanist', levelReq: 92, description: 'Astral pendant completing Celestial Arcanist.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.celestial, stats: { magicAttack: 48, magicDamagePct: 18, prayerBonus: 40 }, modifiers: { critChancePct: 8, globalXpPct: 8 } },

  // ============ 21 UNIQUE MONSTER-EXCLUSIVE EQUIPMENT DROPS (Standalone Relics + Special Combat Effects!) ============
  { id: 'uniq_wolf_fang_blade', name: 'Fang of the Alpha', kind: 'weapon', rarity: 'rare', value: 520, slot: 'weapon', levelReq: 5, skillReq: 'attack', uniqueDropFrom: 'Dire Wolf', uniqueEffect: { id: 'pack_rend', name: 'Pack Rend', description: '20% chance on hit to strike again for +50% bonus damage.' }, description: 'Razor blade carved from an alpha wolf fang. Cannot be crafted.', spriteKey: 'item_sword', spriteFilter: 'sepia(0.3) saturate(1.4) brightness(1.18)', stats: { combatStyle: 'melee', attackBonus: 16, strengthBonus: 18, attackIntervalMs: 2200 }, modifiers: { critChancePct: 4 } },
  { id: 'uniq_raider_band', name: "Raider's Lucky Band", kind: 'accessory', rarity: 'uncommon', value: 480, slot: 'ring', levelReq: 8, uniqueDropFrom: 'Goblin Raider', uniqueEffect: { id: 'greeds_tithe', name: "Greed's Tithe", description: 'Awards +25 bonus Gold on every monster kill.' }, description: 'Tarnished brass ring pried from a goblin raider.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.copper, modifiers: { goldPct: 10, dropRatePct: 5 } },
  { id: 'uniq_venomspine_amulet', name: 'Venomspine Pendant', kind: 'accessory', rarity: 'rare', value: 780, slot: 'amulet', levelReq: 12, uniqueDropFrom: 'Plague Toad', uniqueEffect: { id: 'venom_coat', name: 'Venom Coat', description: 'Reflects 15% of incoming damage back to attackers.' }, description: 'Thrumming bog-crystal amulet dripping harmless bile.', spriteKey: 'item_amulet', spriteFilter: 'hue-rotate(85deg) saturate(1.9) brightness(1.1)', stats: { magicAttack: 14, maxHpBonus: 35 }, modifiers: { foodHealingPct: 10 } },
  { id: 'uniq_trollhide_bulwark', name: 'Mossbark Bulwark', kind: 'armor', rarity: 'rare', value: 1150, slot: 'offhand', levelReq: 18, skillReq: 'defence', uniqueDropFrom: 'Forest Troll', uniqueEffect: { id: 'troll_regen', name: 'Troll Regeneration', description: 'Restores 2% Max HP every time you are struck.' }, description: 'Living bark shield that mends its bearer in battle.', spriteKey: 'item_shield', spriteFilter: 'hue-rotate(70deg) saturate(1.5) brightness(0.95)', stats: { defenceBonus: 36, damageReduction: 6, maxHpBonus: 55 }, modifiers: { lifestealPct: 3 } },
  { id: 'uniq_bonebreaker', name: 'Crypt Bonebreaker', kind: 'weapon', rarity: 'rare', value: 1650, slot: 'weapon', levelReq: 26, skillReq: 'attack', uniqueDropFrom: 'Skeletal Warrior', uniqueEffect: { id: 'armor_shatter', name: 'Armor Shatter', description: 'Ignores 15% of enemy Damage Reduction.' }, description: 'Heavy tomb-forged cleaver that shatters armor.', spriteKey: 'item_axe', spriteFilter: 'grayscale(0.7) contrast(1.2) brightness(1.18)', stats: { combatStyle: 'melee', attackBonus: 46, strengthBonus: 58, attackIntervalMs: 2550 }, modifiers: { critDamagePct: 12 } },
  { id: 'uniq_wraith_shroud', name: 'Wraithweave Shroud', kind: 'cape', rarity: 'rare', value: 2100, slot: 'cape', levelReq: 32, uniqueDropFrom: 'Crypt Wraith', uniqueEffect: { id: 'phase_drift', name: 'Phase Drift', description: '12% chance to phase through any non-special hit.' }, description: 'Spectral cloak woven from drifting tomb mist.', spriteKey: 'item_cape', spriteFilter: 'hue-rotate(190deg) saturate(1.3) brightness(1.15)', stats: { magicAttack: 20, damageReduction: 4, hazardResist: 20 }, modifiers: { evasionPct: 8 } },
  { id: 'uniq_stoneheart_plate', name: 'Stoneheart Cuirass', kind: 'armor', rarity: 'epic', value: 3400, slot: 'body', levelReq: 40, skillReq: 'defence', uniqueDropFrom: 'Gargoyle Sentinel', uniqueEffect: { id: 'granite_shell', name: 'Granite Shell', description: 'Reduces enemy special attack damage by 25%.' }, description: 'Animated granite breastplate of ancient watchtowers.', spriteKey: 'item_plate', spriteFilter: 'grayscale(0.9) contrast(1.25) brightness(1.05)', stats: { defenceBonus: 88, damageReduction: 10, maxHpBonus: 85, hazardResist: 15 } },
  { id: 'uniq_nightstalker_bow', name: 'Nightstalker Recurve', kind: 'weapon', rarity: 'epic', value: 4600, slot: 'weapon', levelReq: 48, skillReq: 'ranged', uniqueDropFrom: 'Shadow Assassin', uniqueEffect: { id: 'first_strike', name: 'First Strike', description: 'Guaranteed critical hit on your opening shot vs each foe.' }, description: 'Whisper-silent recurve that strikes before the draw finishes.', spriteKey: 'item_bow', spriteFilter: 'brightness(0.72) contrast(1.35) hue-rotate(240deg)', stats: { combatStyle: 'ranged', rangedAttack: 92, rangedStrength: 98, attackIntervalMs: 1950 }, modifiers: { critChancePct: 7 } },
  { id: 'uniq_emberfang_signet', name: 'Emberfang Signet', kind: 'accessory', rarity: 'epic', value: 5100, slot: 'ring', levelReq: 52, uniqueDropFrom: 'Cinder Hound', uniqueEffect: { id: 'ember_burn', name: 'Ember Burn', description: 'Critical hits sear enemies for +3% of their current HP.' }, description: 'Volcanic band warm enough to sear through gauntlets.', spriteKey: 'item_ring', spriteFilter: 'hue-rotate(-25deg) saturate(1.9) brightness(1.15)', stats: { attackBonus: 18, strengthBonus: 18 }, modifiers: { critChancePct: 5, attackSpeedPct: 4 } },
  { id: 'uniq_crimson_siphon', name: 'Crimson Siphonblade', kind: 'weapon', rarity: 'epic', value: 7200, slot: 'weapon', levelReq: 60, skillReq: 'attack', uniqueDropFrom: 'Blood Knight', uniqueEffect: { id: 'blood_harvest', name: 'Blood Harvest', description: 'Restores 8% Max HP on every monster kill.' }, description: 'Cursed dueling sword that drinks vitality from every wound.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.crimson, stats: { combatStyle: 'melee', attackBonus: 108, strengthBonus: 124, attackIntervalMs: 2250 }, modifiers: { lifestealPct: 8 } },
  { id: 'uniq_molten_helm', name: 'Molten Core Visage', kind: 'armor', rarity: 'epic', value: 7600, slot: 'helm', levelReq: 64, skillReq: 'defence', uniqueDropFrom: 'Magma Golem', uniqueEffect: { id: 'magma_nova', name: 'Magma Nova', description: '20% chance when hit to erupt for 15% of your Max Hit.' }, description: 'Slag-crusted greathelm shielding against searing heat.', spriteKey: 'item_helm_war', spriteFilter: 'hue-rotate(-30deg) saturate(2) brightness(1.05)', stats: { defenceBonus: 92, damageReduction: 9, maxHpBonus: 95, hazardResist: 30 } },
  { id: 'uniq_tidecaller_staff', name: 'Tidecaller Spire', kind: 'weapon', rarity: 'epic', value: 8400, slot: 'weapon', levelReq: 68, skillReq: 'magic', uniqueDropFrom: 'Abyssal Naga', uniqueEffect: { id: 'tidal_surge', name: 'Tidal Surge', description: 'Every 4th attack deals +45% damage & heals 5% Max HP.' }, description: 'Coral-entwined spire humming with sunken ocean fury.', spriteKey: 'item_staff', spriteFilter: 'hue-rotate(170deg) saturate(1.7) brightness(1.18)', stats: { combatStyle: 'magic', magicAttack: 122, magicDamagePct: 34, attackIntervalMs: 2150 }, modifiers: { dropRatePct: 6 } },
  { id: 'uniq_dracolich_shield', name: 'Dracolich Aegis', kind: 'armor', rarity: 'legendary', value: 12500, slot: 'offhand', levelReq: 74, skillReq: 'defence', uniqueDropFrom: 'Bone Dragon', uniqueEffect: { id: 'frostbite_ward', name: 'Frostbite Ward', description: '20% chance when hit to chill the foe (halves next hit).' }, description: 'Shield forged from bleached wyrm ribs and frostbound iron.', spriteKey: 'item_shield', spriteFilter: 'hue-rotate(200deg) brightness(1.25) contrast(1.15)', stats: { defenceBonus: 122, damageReduction: 12, maxHpBonus: 110, hazardResist: 30 } },
  { id: 'uniq_echo_phylactery', name: 'Phylactery of Echoes', kind: 'accessory', rarity: 'legendary', value: 14200, slot: 'amulet', levelReq: 78, uniqueDropFrom: 'Lich Lord', uniqueEffect: { id: 'soul_echo', name: 'Soul Echo', description: '18% chance on hit to launch an extra 65% spectral bolt.' }, description: 'Soul-glass pendant whispering forgotten blessings verses.', spriteKey: 'item_amulet', spriteFilter: 'hue-rotate(225deg) saturate(1.8) brightness(1.2)', stats: { magicAttack: 42, magicDamagePct: 16, prayerBonus: 40 }, modifiers: { prayerCostReductionPct: 18, lifestealPct: 5 } },
  { id: 'uniq_wyvernwing_mantle', name: 'Wyvernwing Mantle', kind: 'cape', rarity: 'legendary', value: 16000, slot: 'cape', levelReq: 82, uniqueDropFrom: 'Dread Wyvern', uniqueEffect: { id: 'gale_volley', name: 'Gale Volley', description: '+15% Attack Speed while above 70% HP.' }, description: 'Pinion cloak that catches tailwinds for rapid volleys.', spriteKey: 'item_cape', spriteFilter: 'hue-rotate(335deg) saturate(1.5) brightness(1.08)', stats: { rangedAttack: 36, defenceBonus: 45, damageReduction: 6 }, modifiers: { attackSpeedPct: 6, goldPct: 12 } },
  { id: 'uniq_colossus_waraxe', name: 'Colossus Waraxe', kind: 'weapon', rarity: 'legendary', value: 19500, slot: 'weapon', levelReq: 84, skillReq: 'attack', uniqueDropFrom: 'Ruin Guardian', uniqueEffect: { id: 'titans_cleave', name: "Titan's Cleave", description: 'Crits deal +30% extra dmg & execute foes below 12% HP.' }, description: 'Monolith-blade only a champion can swing with intent.', spriteKey: 'item_axe', spriteFilter: T_FILTERS.gold, stats: { combatStyle: 'melee', attackBonus: 156, strengthBonus: 188, attackIntervalMs: 2350 }, modifiers: { critDamagePct: 18, damageReductionPct: 4 } },
  { id: 'uniq_riftpiercer_bow', name: 'Riftpiercer Longbow', kind: 'weapon', rarity: 'mythic', value: 32000, slot: 'weapon', levelReq: 88, skillReq: 'ranged', uniqueDropFrom: 'Void Stalker', uniqueEffect: { id: 'rift_pierce', name: 'Rift Pierce', description: 'Ignores 25% of enemy DR & 15% chance for double arrow.' }, description: 'Draws phantom arrows straight from fractured space.', spriteKey: 'item_bow', spriteFilter: 'hue-rotate(275deg) saturate(2.0) brightness(1.22)', stats: { combatStyle: 'ranged', rangedAttack: 174, rangedStrength: 192, attackIntervalMs: 1850 }, modifiers: { critChancePct: 11, dropRatePct: 8 } },
  { id: 'uniq_astral_prism_ring', name: 'Astral Prism Ring', kind: 'accessory', rarity: 'mythic', value: 34000, slot: 'ring', levelReq: 90, uniqueDropFrom: 'Astral Golem', uniqueEffect: { id: 'prism_echo', name: 'Prism Echo', description: '15% chance on hit to restore 4 Blessings & +35% astral burst.' }, description: 'Refracts starlight into sharpened arcane insight.', spriteKey: 'item_ring', spriteFilter: 'hue-rotate(255deg) saturate(2.1) brightness(1.28)', stats: { magicAttack: 46, magicDamagePct: 14, defenceBonus: 35 }, modifiers: { globalXpPct: 8, damagePct: 10 } },
  { id: 'uniq_crown_of_cinders', name: 'Crown of Cinders', kind: 'armor', rarity: 'mythic', value: 42000, slot: 'helm', levelReq: 85, skillReq: 'defence', uniqueDropFrom: 'Morvane, Ashen King', uniqueEffect: { id: 'ashen_sovereignty', name: 'Ashen Sovereignty', description: '+35% damage vs Phase 2 bosses & reflects 20% damage.' }, description: 'Shattered diadem of the Ashen King, still burning cold.', spriteKey: 'item_circlet', spriteFilter: 'hue-rotate(340deg) saturate(2.2) brightness(1.2)', stats: { attackBonus: 38, strengthBonus: 42, defenceBonus: 128, damageReduction: 11, maxHpBonus: 160, hazardResist: 35 }, modifiers: { meleeDamagePct: 14, critChancePct: 6 } },
  { id: 'uniq_drowned_mantle', name: 'Mantle of the Drowned Choir', kind: 'cape', rarity: 'mythic', value: 48000, slot: 'cape', levelReq: 90, uniqueDropFrom: 'Serath, Abyssal Queen', uniqueEffect: { id: 'drowned_grace', name: 'Drowned Grace', description: 'Once per enemy, survive a lethal blow at 25% Max HP.' }, description: 'Tide-kissed sovereign cape that bends lethal curses.', spriteKey: 'item_cape', spriteFilter: 'hue-rotate(195deg) saturate(1.9) brightness(1.22)', stats: { magicAttack: 52, magicDamagePct: 18, defenceBonus: 65, damageReduction: 8, maxHpBonus: 140 }, modifiers: { lifestealPct: 9, dropRatePct: 12 } },
  { id: 'uniq_eclipse_signet', name: 'Eclipse Sovereign Signet', kind: 'accessory', rarity: 'mythic', value: 65000, slot: 'ring', levelReq: 95, uniqueDropFrom: 'Azhurak, Void Sovereign', uniqueEffect: { id: 'eclipse_ascendant', name: 'Eclipse Ascendant', description: 'Every 3rd attack unleashes a guaranteed-crit Eclipse Strike.' }, description: 'Ring of the eclipsed throne, coveted across every realm.', spriteKey: 'item_ring', spriteFilter: 'hue-rotate(290deg) saturate(2.4) brightness(1.3)', stats: { attackBonus: 45, rangedAttack: 45, magicAttack: 45, damageReduction: 6, maxHpBonus: 180 }, modifiers: { damagePct: 16, attackSpeedPct: 8, critChancePct: 10, globalXpPct: 10 } },
  // New Monsters & Bosses Unique Relics
  { id: 'uniq_plague_scepter', name: 'Blightbound Scepter', kind: 'weapon', rarity: 'rare', value: 3800, slot: 'weapon', levelReq: 35, skillReq: 'magic', uniqueDropFrom: 'Kaelith, Plague Sovereign', uniqueEffect: { id: 'plague_siphon', name: 'Plague Siphon', description: '+6% Lifesteal & +12% Magic Damage vs afflicted foes.' }, description: 'Venom-carved scepter taken from the Plague Sovereign.', spriteKey: 'item_staff', spriteFilter: 'hue-rotate(90deg) saturate(1.7) brightness(1.1)', stats: { combatStyle: 'magic', magicAttack: 66, magicDamagePct: 22, attackIntervalMs: 2250 }, modifiers: { lifestealPct: 6, magicDamagePct: 12, globalXpPct: 4 } },
  { id: 'uniq_vorgath_maul', name: "Vorgath's Molten Greathammer", kind: 'weapon', rarity: 'legendary', value: 18000, slot: 'weapon', levelReq: 68, skillReq: 'attack', uniqueDropFrom: 'Vorgath, Magma Colossus', uniqueEffect: { id: 'magma_shatter', name: 'Magma Shatter', description: 'Ignores 20% DR & crits deal +25% extra damage.' }, description: 'Slag-forged titan hammer still radiating caldera heat.', spriteKey: 'item_axe', spriteFilter: 'hue-rotate(-28deg) saturate(2.2) brightness(1.1)', stats: { combatStyle: 'melee', attackBonus: 142, strengthBonus: 170, attackIntervalMs: 2400 }, modifiers: { critDamagePct: 25, damagePct: 8 } },
  { id: 'uniq_behemoth_plate', name: 'Behemoth Riftplate', kind: 'armor', rarity: 'mythic', value: 38000, slot: 'body', levelReq: 90, skillReq: 'defence', uniqueDropFrom: 'Void Behemoth', uniqueEffect: { id: 'rift_bastion', name: 'Rift Bastion', description: '+6% DR & reflects 18% of incoming damage.' }, description: 'Carapace of a towering abyssal colossus.', spriteKey: 'item_plate', spriteFilter: 'hue-rotate(280deg) saturate(2.0) brightness(0.95)', stats: { defenceBonus: 198, damageReduction: 17, maxHpBonus: 260, hazardResist: 40 }, modifiers: { damageReductionPct: 6 } },
  { id: 'uniq_starbound_blade', name: 'Starbound Greatsword', kind: 'weapon', rarity: 'mythic', value: 48000, slot: 'weapon', levelReq: 95, skillReq: 'attack', uniqueDropFrom: 'Starbound Sentinel', uniqueEffect: { id: 'star_cleave', name: 'Star Cleave', description: '+12% Crit Chance & +10% Attack Speed.' }, description: 'Blade tempered inside the falling light of Astral Sanctum.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.celestial, stats: { combatStyle: 'melee', attackBonus: 224, strengthBonus: 260, attackIntervalMs: 1900 }, modifiers: { critChancePct: 12, attackSpeedPct: 10, lifestealPct: 6 } },
  { id: 'uniq_templar_aegis', name: 'Eclipse Templar Aegis', kind: 'armor', rarity: 'mythic', value: 46000, slot: 'offhand', levelReq: 95, skillReq: 'defence', uniqueDropFrom: 'Eclipse Templar', uniqueEffect: { id: 'dawn_guard', name: 'Dawn Guard', description: '+8% DR & +15% Food Healing.' }, description: 'Sacred mirror-shield reflecting eclipse wrath.', spriteKey: 'item_shield', spriteFilter: 'hue-rotate(210deg) saturate(2.0) brightness(1.3)', stats: { defenceBonus: 172, damageReduction: 16, maxHpBonus: 210, hazardResist: 50 }, modifiers: { damageReductionPct: 8, foodHealingPct: 15 } },
  { id: 'uniq_cosmic_fang', name: 'Cosmic Serpent Longbow', kind: 'weapon', rarity: 'mythic', value: 52000, slot: 'weapon', levelReq: 96, skillReq: 'ranged', uniqueDropFrom: 'Cosmic Serpent', uniqueEffect: { id: 'astral_volley', name: 'Astral Volley', description: '+14% Attack Speed & +18% Ranged Damage.' }, description: 'Flexing star-sinew bow drawn from the Astral Sanctum.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.celestial, stats: { combatStyle: 'ranged', rangedAttack: 228, rangedStrength: 248, attackIntervalMs: 1750 }, modifiers: { attackSpeedPct: 14, rangedDamagePct: 18, critChancePct: 12 } },
  { id: 'uniq_seraph_crown', name: "Solarys' Radiant Diadem", kind: 'armor', rarity: 'mythic', value: 78000, slot: 'helm', levelReq: 98, skillReq: 'defence', uniqueDropFrom: 'Solarys, Crowned Seraph', uniqueEffect: { id: 'seraphic_grace', name: 'Seraphic Grace', description: '+20% All DMG, +15% Global XP & +10% Double Loot.' }, description: 'Blazing mythic crown won from the apex Seraph.', spriteKey: 'item_circlet', spriteFilter: 'sepia(0.5) saturate(2.6) brightness(1.35)', stats: { attackBonus: 58, rangedAttack: 58, magicAttack: 58, defenceBonus: 175, damageReduction: 15, maxHpBonus: 240, hazardResist: 50 }, modifiers: { damagePct: 20, globalXpPct: 15, doublingPct: 10, critChancePct: 10 } },
  // 21 Expanded Zone Monster Uniques (3-4 per zone)
  { id: 'uniq_thorn_band', name: 'Thornwoven Band', kind: 'accessory', rarity: 'uncommon', value: 360, slot: 'ring', levelReq: 4, uniqueDropFrom: 'Thorn Sprite', uniqueEffect: { id: 'thorn_prick', name: 'Thorn Prick', description: '+6% Magic Damage & +4% Gold.' }, description: 'Living briar ring pulsing with forest spark.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.emerald, modifiers: { magicDamagePct: 6, goldPct: 4 } },
  { id: 'uniq_boar_tusk_axe', name: 'Briar Tusk Cleaver', kind: 'weapon', rarity: 'uncommon', value: 490, slot: 'weapon', levelReq: 8, skillReq: 'attack', uniqueDropFrom: 'Briar Boar', uniqueEffect: { id: 'tusk_charge', name: 'Tusk Charge', description: '+6% Crit Chance & +25 Max HP.' }, description: 'Crude tusk-bound axe favored by woodland raiders.', spriteKey: 'item_axe', spriteFilter: T_FILTERS.copper, stats: { combatStyle: 'melee', attackBonus: 18, strengthBonus: 22, maxHpBonus: 25, attackIntervalMs: 2300 }, modifiers: { critChancePct: 6 } },
  { id: 'uniq_cutthroat_cloak', name: "Cutthroat's Dusk Cloak", kind: 'cape', rarity: 'rare', value: 820, slot: 'cape', levelReq: 14, uniqueDropFrom: 'Bandit Cutthroat', uniqueEffect: { id: 'quick_loot', name: 'Quick Loot', description: '+10% Gold & +6% Attack Speed.' }, description: 'Shadowed bandit cloak with hidden coin pockets.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.iron, stats: { defenceBonus: 16, damageReduction: 3 }, modifiers: { goldPct: 10, attackSpeedPct: 6 } },
  { id: 'uniq_treant_amulet', name: 'Heartwood Talisman', kind: 'accessory', rarity: 'rare', value: 1250, slot: 'amulet', levelReq: 20, uniqueDropFrom: 'Moss Treant', uniqueEffect: { id: 'oak_bark', name: 'Alder Bark', description: '+4% DR & +12% Food Healing.' }, description: 'Ancient amber heart of a fallen treant.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.adamant, stats: { defenceBonus: 20, maxHpBonus: 55 }, modifiers: { damageReductionPct: 4, foodHealingPct: 12 } },
  { id: 'uniq_ghoul_claw', name: 'Ghoulripper Blade', kind: 'weapon', rarity: 'rare', value: 1900, slot: 'weapon', levelReq: 28, skillReq: 'attack', uniqueDropFrom: 'Tomb Ghoul', uniqueEffect: { id: 'grave_hunger', name: 'Grave Hunger', description: '+5% Lifesteal & +8% Attack Speed.' }, description: 'Jagged crypt blade thirsting for warmth.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.adamant, stats: { combatStyle: 'melee', attackBonus: 48, strengthBonus: 56, attackIntervalMs: 2250 }, modifiers: { lifestealPct: 5, attackSpeedPct: 8 } },
  { id: 'uniq_barrow_helm', name: 'Barrow Lord Greathelm', kind: 'armor', rarity: 'rare', value: 2300, slot: 'helm', levelReq: 32, skillReq: 'defence', uniqueDropFrom: 'Barrow Knight', uniqueEffect: { id: 'crypt_resolve', name: 'Crypt Resolve', description: '+5% DR & +15% Hazard Resist.' }, description: 'Corroded noble helm still bearing royal wards.', spriteKey: 'item_helm_war', spriteFilter: T_FILTERS.steel, stats: { defenceBonus: 54, damageReduction: 7, maxHpBonus: 60, hazardResist: 15 }, modifiers: { damageReductionPct: 5 } },
  { id: 'uniq_bone_recurve', name: 'Marrowstring Bow', kind: 'weapon', rarity: 'rare', value: 2500, slot: 'weapon', levelReq: 35, skillReq: 'ranged', uniqueDropFrom: 'Bone Archer', uniqueEffect: { id: 'pierce_shot', name: 'Pierce Shot', description: '+8% Ranged Damage & +5% Crit Chance.' }, description: 'Pale rib-bone bow firing silent shafts.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.steel, stats: { combatStyle: 'ranged', rangedAttack: 64, rangedStrength: 70, attackIntervalMs: 2100 }, modifiers: { rangedDamagePct: 8, critChancePct: 5 } },
  { id: 'uniq_mummy_pendant', name: 'Sun-Wrapped Ankh', kind: 'accessory', rarity: 'epic', value: 3600, slot: 'amulet', levelReq: 40, uniqueDropFrom: 'Mummy Priest', uniqueEffect: { id: 'sacred_ward', name: 'Sacred Ward', description: '-12% Blessing Drain & +10% Global XP.' }, description: 'Bandaged gold talisman pulsing with old hymns.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.gold, stats: { magicAttack: 26, prayerBonus: 25, maxHpBonus: 50 }, modifiers: { prayerCostReductionPct: 12, globalXpPct: 10 } },
  { id: 'uniq_imp_ring', name: 'Cinder Imp Signet', kind: 'accessory', rarity: 'epic', value: 4200, slot: 'ring', levelReq: 48, uniqueDropFrom: 'Ash Imp', uniqueEffect: { id: 'imp_spark', name: 'Imp Spark', description: '+8% Crit Chance & +8% Attack Speed.' }, description: 'Hot iron signet forged in mischievous ember.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.dragonite, modifiers: { critChancePct: 8, attackSpeedPct: 8 } },
  { id: 'uniq_ember_plate', name: 'Emberwarden Cuirass', kind: 'armor', rarity: 'epic', value: 5800, slot: 'body', levelReq: 56, skillReq: 'defence', uniqueDropFrom: 'Ember Warden', uniqueEffect: { id: 'ash_armor', name: 'Ash Armor', description: '+6% DR & +25% Hazard Resist.' }, description: 'Soot-dark citadel breastplate forged against inferno.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.dragonite, stats: { defenceBonus: 102, damageReduction: 10, maxHpBonus: 105, hazardResist: 25 }, modifiers: { damageReductionPct: 6 } },
  { id: 'uniq_cultist_staff', name: 'Pyreweaver Staff', kind: 'weapon', rarity: 'epic', value: 6400, slot: 'weapon', levelReq: 58, skillReq: 'magic', uniqueDropFrom: 'Flame Cultist', uniqueEffect: { id: 'pyre_bloom', name: 'Pyre Bloom', description: '+14% Magic Damage & +6% Crit Chance.' }, description: 'Blazing ritual staff crackling with ashfire.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.dragonite, stats: { combatStyle: 'magic', magicAttack: 112, magicDamagePct: 28, attackIntervalMs: 2150 }, modifiers: { magicDamagePct: 14, critChancePct: 6 } },
  { id: 'uniq_obsidian_scale_cape', name: 'Drakewing Obsidian Cape', kind: 'cape', rarity: 'epic', value: 7800, slot: 'cape', levelReq: 64, uniqueDropFrom: 'Obsidian Drake', uniqueEffect: { id: 'volcanic_veil', name: 'Volcanic Veil', description: '+10% Melee Damage & +25% Hazard Resist.' }, description: 'Heavy volcanic membrane repelling searing blows.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.obsidian, stats: { defenceBonus: 48, damageReduction: 7, hazardResist: 25 }, modifiers: { meleeDamagePct: 10, damageReductionPct: 4 } },
  { id: 'uniq_frost_blade', name: 'Rimefrost Saber', kind: 'weapon', rarity: 'legendary', value: 11500, slot: 'weapon', levelReq: 72, skillReq: 'attack', uniqueDropFrom: 'Frost Revenant', uniqueEffect: { id: 'chill_edge', name: 'Chill Edge', description: '+12% All Damage & +6% Lifesteal.' }, description: 'Glacial blade that freezes blood on contact.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.runite, stats: { combatStyle: 'melee', attackBonus: 132, strengthBonus: 156, attackIntervalMs: 2200 }, modifiers: { damagePct: 12, lifestealPct: 6 } },
  { id: 'uniq_harpy_bow', name: 'Galescream Shortbow', kind: 'weapon', rarity: 'legendary', value: 13200, slot: 'weapon', levelReq: 76, skillReq: 'ranged', uniqueDropFrom: 'Spire Harpy', uniqueEffect: { id: 'tailwind', name: 'Tailwind', description: '+14% Attack Speed & +8% Crit Chance.' }, description: 'Featherlight summit bow humming with storm winds.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.mithril, stats: { combatStyle: 'ranged', rangedAttack: 142, rangedStrength: 158, attackIntervalMs: 1850 }, modifiers: { attackSpeedPct: 14, critChancePct: 8 } },
  { id: 'uniq_wyrm_robe', name: 'Wyrmspeaker Vestments', kind: 'armor', rarity: 'legendary', value: 15500, slot: 'body', levelReq: 78, skillReq: 'magic', uniqueDropFrom: 'Wyrm Cultist', uniqueEffect: { id: 'drake_echo', name: 'Drake Echo', description: '+16% Magic Damage & +8% Lifesteal.' }, description: 'Scaled cultist robes infused with ancient dragonfire.', spriteKey: 'item_robe', spriteFilter: T_FILTERS.dragonite, stats: { magicAttack: 74, magicDamagePct: 24, defenceBonus: 92, damageReduction: 10, maxHpBonus: 110, hazardResist: 25 }, modifiers: { magicDamagePct: 16, lifestealPct: 8 } },
  { id: 'uniq_rift_band', name: 'Rift-Horror Signet', kind: 'accessory', rarity: 'mythic', value: 26000, slot: 'ring', levelReq: 88, uniqueDropFrom: 'Rift Horror', uniqueEffect: { id: 'void_frenzy', name: 'Void Frenzy', description: '+14% All Damage & +8% Crit Chance.' }, description: 'Twisted ring whispering from between the stars.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.void, stats: { attackBonus: 32, rangedAttack: 32, magicAttack: 32 }, modifiers: { damagePct: 14, critChancePct: 8 } },
  { id: 'uniq_eclipse_hood', name: 'Eclipse Acolyte Hood', kind: 'armor', rarity: 'mythic', value: 29000, slot: 'helm', levelReq: 90, skillReq: 'magic', uniqueDropFrom: 'Eclipse Acolyte', uniqueEffect: { id: 'null_ward', name: 'Null Ward', description: '+16% Magic Damage & +10% Drop Rate.' }, description: 'Star-black veil granting clarity inside the void.', spriteKey: 'item_cutpurse_cowl', spriteFilter: T_FILTERS.void, stats: { magicAttack: 52, magicDamagePct: 18, defenceBonus: 96, damageReduction: 10, maxHpBonus: 130, hazardResist: 35 }, modifiers: { magicDamagePct: 16, dropRatePct: 10 } },
  { id: 'uniq_null_staff', name: 'Nullweaver Spire', kind: 'weapon', rarity: 'mythic', value: 36000, slot: 'weapon', levelReq: 92, skillReq: 'magic', uniqueDropFrom: 'Null Weaver', uniqueEffect: { id: 'void_siphon', name: 'Void Siphon', description: '+22% Magic Damage & +10% Lifesteal.' }, description: 'Arcane focus unspooling gravity itself.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.void, stats: { combatStyle: 'magic', magicAttack: 204, magicDamagePct: 54, attackIntervalMs: 2000 }, modifiers: { magicDamagePct: 22, lifestealPct: 10, critChancePct: 10 } },
  { id: 'uniq_valkyrie_cape', name: 'Dawn Valkyrie Wings', kind: 'cape', rarity: 'mythic', value: 44000, slot: 'cape', levelReq: 96, uniqueDropFrom: 'Dawn Valkyrie', uniqueEffect: { id: 'seraph_stride', name: 'Seraph Stride', description: '+12% Attack Speed & +12% Gold.' }, description: 'Radiant feathered mantle from Astral Sanctum.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.celestial, stats: { defenceBonus: 72, damageReduction: 9, maxHpBonus: 150, hazardResist: 35 }, modifiers: { attackSpeedPct: 12, goldPct: 12, globalXpPct: 8 } },
  { id: 'uniq_archon_amulet', name: 'Star Archon Medallion', kind: 'accessory', rarity: 'mythic', value: 50000, slot: 'amulet', levelReq: 96, uniqueDropFrom: 'Star Archon', uniqueEffect: { id: 'star_pulse', name: 'Star Pulse', description: '+16% All Damage & +12% Drop Rate.' }, description: 'Blazing pendant pulsing with sanctum energy.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.celestial, stats: { attackBonus: 40, rangedAttack: 40, magicAttack: 40, maxHpBonus: 170 }, modifiers: { damagePct: 16, dropRatePct: 12, globalXpPct: 8 } },
  { id: 'uniq_colossus_legs', name: 'Celestial Colossus Greaves', kind: 'armor', rarity: 'mythic', value: 54000, slot: 'legs', levelReq: 98, skillReq: 'defence', uniqueDropFrom: 'Celestial Colossus', uniqueEffect: { id: 'titan_stance', name: 'Titan Stance', description: '+9% DR & +12% Double Loot.' }, description: 'Monumental star-forged leg armor of the Sanctum.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.celestial, stats: { defenceBonus: 185, damageReduction: 16, maxHpBonus: 240, hazardResist: 40 }, modifiers: { damageReductionPct: 9, doublingPct: 12 } },

  // Zone 7 (R1+): The Sundered Throne — 7 fresh ★ Unique Relics
  { id: 'uniq_sundered_halberd', name: 'Sundered Vanguard Halberd', kind: 'weapon', rarity: 'mythic', value: 68000, slot: 'weapon', levelReq: 98, skillReq: 'attack', uniqueDropFrom: 'Sundered Vanguard', uniqueEffect: { id: 'thronebreaker', name: 'Thronebreaker', description: '+20% Melee DMG & +10% Boss DMG.' }, description: 'Obsidian polearm fractured with molten astral gold.', spriteKey: 'item_axe', spriteFilter: T_FILTERS.obsidian, stats: { combatStyle: 'melee', attackBonus: 218, strengthBonus: 238, attackIntervalMs: 2250 }, modifiers: { meleeDamagePct: 20, bossDamagePct: 10, critChancePct: 8 } },
  { id: 'uniq_riftstalker_longbow', name: 'Riftstalker Eclipse Bow', kind: 'weapon', rarity: 'mythic', value: 70000, slot: 'weapon', levelReq: 98, skillReq: 'ranged', uniqueDropFrom: 'Obsidian Riftstalker', uniqueEffect: { id: 'eclipse_volley', name: 'Eclipse Volley', description: '+20% Ranged DMG & +12% ASPD.' }, description: 'Shadow-carved warbow strung with captured starlight.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.void, stats: { combatStyle: 'ranged', rangedAttack: 222, rangedStrength: 235, attackIntervalMs: 1850 }, modifiers: { rangedDamagePct: 20, attackSpeedPct: 12, critChancePct: 9 } },
  { id: 'uniq_throne_pyrestaff', name: 'Throne Pyre Starstaff', kind: 'weapon', rarity: 'mythic', value: 72000, slot: 'weapon', levelReq: 99, skillReq: 'magic', uniqueDropFrom: 'Throne Pyromancer', uniqueEffect: { id: 'cataclysm_surge', name: 'Cataclysm Surge', description: '+24% Magic DMG & +10% Crit DMG.' }, description: 'Charred gold staff burning with eclipse flame.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.dragonite, stats: { combatStyle: 'magic', magicAttack: 228, magicDamagePct: 60, attackIntervalMs: 2000 }, modifiers: { magicDamagePct: 24, critDamagePct: 10, lifestealPct: 6 } },
  { id: 'uniq_abyssdrake_vest', name: 'Abyssdrake Scale Mantle', kind: 'cape', rarity: 'mythic', value: 64000, slot: 'cape', levelReq: 98, uniqueDropFrom: 'Sundered Abyssdrake', uniqueEffect: { id: 'voidscale', name: 'Voidscale', description: '+10% DR & +12% Drop Rate.' }, description: 'Storm-crackled obsidian dragonhide cloak.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.obsidian, stats: { defenceBonus: 88, damageReduction: 12, maxHpBonus: 190, hazardResist: 50 }, modifiers: { damageReductionPct: 10, dropRatePct: 12, globalXpPct: 8 } },
  { id: 'uniq_cataclysm_plate', name: 'Cataclysm Obsidian Cuirass', kind: 'armor', rarity: 'mythic', value: 78000, slot: 'body', levelReq: 99, skillReq: 'defence', uniqueDropFrom: 'Cataclysm Juggernaut', uniqueEffect: { id: 'obsidian_bastion', name: 'Obsidian Bastion', description: '+12% DR, +12% Melee DMG & +60% Hazard Resist.' }, description: 'Heavy volcanic chestplate pulsing with molten veins.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.obsidian, stats: { defenceBonus: 215, damageReduction: 20, maxHpBonus: 310, hazardResist: 60 }, modifiers: { damageReductionPct: 12, meleeDamagePct: 12 } },
  { id: 'uniq_inquisitor_crown', name: 'Eclipse Inquisitor Halo', kind: 'armor', rarity: 'mythic', value: 82000, slot: 'helm', levelReq: 99, uniqueDropFrom: 'Eclipse Inquisitor', uniqueEffect: { id: 'astral_verdict', name: 'Astral Verdict', description: '+18% All DMG & +10% Crit Chance.' }, description: 'Floating fractured crown of gilded eclipse blades.', spriteKey: 'item_circlet', spriteFilter: T_FILTERS.celestial, stats: { attackBonus: 42, rangedAttack: 42, magicAttack: 42, defenceBonus: 112, damageReduction: 12, maxHpBonus: 165, hazardResist: 45 }, modifiers: { damagePct: 18, critChancePct: 10 } },
  { id: 'uniq_archon_signet', name: 'Archon Throne Signet', kind: 'accessory', rarity: 'mythic', value: 96000, slot: 'ring', levelReq: 100, uniqueDropFrom: 'Throne Archon', uniqueEffect: { id: 'sovereign_sealband', name: 'Sovereign Sealband', description: '+18% Boss DMG, +12% Gold & +12% Drop Rate.' }, description: 'Royal seal of the Sundered Throne.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.celestial, stats: { attackBonus: 48, rangedAttack: 48, magicAttack: 48, maxHpBonus: 180 }, modifiers: { bossDamagePct: 18, goldPct: 12, dropRatePct: 12, critDamagePct: 16 } },

  // Zone 8 (R3+): The Abyssal Crucible — 7 endgame ★ Unique Relics
  { id: 'uniq_crucible_greatsword', name: 'Crucible Molten Greatsword', kind: 'weapon', rarity: 'mythic', value: 112000, slot: 'weapon', levelReq: 100, skillReq: 'attack', uniqueDropFrom: 'Crucible Sentinel', uniqueEffect: { id: 'crucible_cleave', name: 'Crucible Cleave', description: '+24% Melee DMG, +14% Boss DMG & +10% Crit Chance.' }, description: 'Obsidian forge-blade veined with screaming abyssal magma.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.obsidian, stats: { combatStyle: 'melee', attackBonus: 242, strengthBonus: 268, attackIntervalMs: 2200 }, modifiers: { meleeDamagePct: 24, bossDamagePct: 14, critChancePct: 10 } },
  { id: 'uniq_abyssal_arbalest', name: 'Abyssal Void Arbalest', kind: 'weapon', rarity: 'mythic', value: 115000, slot: 'weapon', levelReq: 100, skillReq: 'ranged', uniqueDropFrom: 'Abyssal Arbalest', uniqueEffect: { id: 'abyssal_bolt', name: 'Abyssal Bolt', description: '+24% Ranged DMG, +14% ASPD & +11% Crit Chance.' }, description: 'Heavy void-forged siege arbalest firing rift-piercing bolts.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.void, stats: { combatStyle: 'ranged', rangedAttack: 246, rangedStrength: 262, attackIntervalMs: 1820 }, modifiers: { rangedDamagePct: 24, attackSpeedPct: 14, critChancePct: 11 } },
  { id: 'uniq_voidfire_staff', name: 'Voidfire Sovereign Spire', kind: 'weapon', rarity: 'mythic', value: 118000, slot: 'weapon', levelReq: 100, skillReq: 'magic', uniqueDropFrom: 'Voidfire Archmage', uniqueEffect: { id: 'voidfire_nova', name: 'Voidfire Nova', description: '+28% Magic DMG, +14% Crit DMG & +8% Lifesteal.' }, description: 'Shattered crucible staff ablaze with crimson-violet starfire.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.dragonite, stats: { combatStyle: 'magic', magicAttack: 254, magicDamagePct: 68, attackIntervalMs: 1980 }, modifiers: { magicDamagePct: 28, critDamagePct: 14, lifestealPct: 8 } },
  { id: 'uniq_leviathan_mantle', name: 'Cinder Leviathan Mantle', kind: 'cape', rarity: 'mythic', value: 108000, slot: 'cape', levelReq: 100, uniqueDropFrom: 'Cinder Leviathan', uniqueEffect: { id: 'cinder_shroud', name: 'Cinder Shroud', description: '+12% DR, +15% Drop Rate & +10% Global XP.' }, description: 'Molten obsidian dragonhide cloak radiating abyssal embers.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.dragonite, stats: { defenceBonus: 104, damageReduction: 14, maxHpBonus: 235, hazardResist: 60 }, modifiers: { damageReductionPct: 12, dropRatePct: 15, globalXpPct: 10 } },
  { id: 'uniq_crucible_cuirass', name: 'Obsidian Colossus Bulwark', kind: 'armor', rarity: 'mythic', value: 126000, slot: 'body', levelReq: 100, skillReq: 'defence', uniqueDropFrom: 'Obsidian Colossus', uniqueEffect: { id: 'colossus_shell', name: 'Colossus Shell', description: '+14% DR, +14% All DMG & +70% Hazard Resist.' }, description: 'Furnace-hearted titan cuirass forged in the deepest chasm.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.obsidian, stats: { defenceBonus: 242, damageReduction: 22, maxHpBonus: 365, hazardResist: 70 }, modifiers: { damageReductionPct: 14, damagePct: 14 } },
  { id: 'uniq_seraph_aegis', name: 'Eclipse Seraph Ward', kind: 'armor', rarity: 'mythic', value: 132000, slot: 'offhand', levelReq: 100, skillReq: 'defence', uniqueDropFrom: 'Eclipse Seraph', uniqueEffect: { id: 'seraph_barrier', name: 'Seraph Barrier', description: '+11% DR, +18% Food Healing & +10% Crit DMG.' }, description: 'Blackened gilded bulwark humming with eclipsed seraphic fire.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.celestial, stats: { defenceBonus: 198, damageReduction: 18, maxHpBonus: 270, hazardResist: 65 }, modifiers: { damageReductionPct: 11, foodHealingPct: 18, critDamagePct: 10 } },
  { id: 'uniq_devourer_amulet', name: 'Amulet of the Devourer', kind: 'accessory', rarity: 'mythic', value: 155000, slot: 'amulet', levelReq: 100, uniqueDropFrom: 'Eternity Devourer', uniqueEffect: { id: 'eternity_maw', name: 'Eternity Maw', description: '+22% Boss DMG, +15% Drop Rate, +15% Gold & +20% Crit DMG.' }, description: 'Starburst relic torn from the maw of the Eternity Devourer.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.void, stats: { attackBonus: 56, rangedAttack: 56, magicAttack: 56, maxHpBonus: 220 }, modifiers: { bossDamagePct: 22, dropRatePct: 15, goldPct: 15, critDamagePct: 20 } },

  // ============ UPGRADABLE TOOLS ============
  { id: 'tool_pick_iron', name: 'Iron Pickaxe', kind: 'tool', rarity: 'common', value: 160, slot: 'toolPickaxe', levelReq: 10, skillReq: 'mining', description: '+12% Mining speed & +5% double ore.', spriteKey: 'item_pickaxe', stats: { toolSkill: 'mining', toolSpeedPct: 12, toolYieldPct: 5 } },
  { id: 'tool_pick_steel', name: 'Silverite Pickaxe', kind: 'tool', rarity: 'common', value: 420, slot: 'toolPickaxe', levelReq: 20, skillReq: 'mining', description: '+18% Mining speed & +9% double ore.', spriteKey: 'item_pickaxe', spriteFilter: T_FILTERS.steel, stats: { toolSkill: 'mining', toolSpeedPct: 18, toolYieldPct: 9 } },
  { id: 'tool_pick_emerald', name: 'Emerald Pickaxe', kind: 'tool', rarity: 'rare', value: 1600, slot: 'toolPickaxe', levelReq: 45, skillReq: 'mining', description: '+25% Mining speed & +15% double ore.', spriteKey: 'item_pickaxe', spriteFilter: T_FILTERS.emerald, stats: { toolSkill: 'mining', toolSpeedPct: 25, toolYieldPct: 15 } },
  { id: 'tool_pick_runite', name: 'Aetherite Pickaxe', kind: 'tool', rarity: 'rare', value: 4200, slot: 'toolPickaxe', levelReq: 60, skillReq: 'mining', description: '+32% Mining speed & +20% double ore.', spriteKey: 'item_pickaxe', spriteFilter: T_FILTERS.runite, stats: { toolSkill: 'mining', toolSpeedPct: 32, toolYieldPct: 20 } },
  { id: 'tool_pick_void', name: 'Void Pickaxe', kind: 'tool', rarity: 'legendary', value: 14000, slot: 'toolPickaxe', levelReq: 85, skillReq: 'mining', description: '+40% Mining speed & +28% double ore.', spriteKey: 'item_pickaxe', spriteFilter: T_FILTERS.void, stats: { toolSkill: 'mining', toolSpeedPct: 40, toolYieldPct: 28 } },
  { id: 'tool_pick_celestial', name: 'Celestial Pickaxe', kind: 'tool', rarity: 'mythic', value: 32000, slot: 'toolPickaxe', levelReq: 95, skillReq: 'mining', description: '+48% Mining speed & +36% double ore.', spriteKey: 'item_pickaxe', spriteFilter: T_FILTERS.celestial, stats: { toolSkill: 'mining', toolSpeedPct: 48, toolYieldPct: 36 } },

  { id: 'tool_axe_iron', name: 'Iron Hatchet', kind: 'tool', rarity: 'common', value: 160, slot: 'toolHatchet', levelReq: 10, skillReq: 'woodcutting', description: '+12% Logging speed & +5% double logs.', spriteKey: 'item_hatchet', stats: { toolSkill: 'woodcutting', toolSpeedPct: 12, toolYieldPct: 5 } },
  { id: 'tool_axe_steel', name: 'Silverite Hatchet', kind: 'tool', rarity: 'common', value: 420, slot: 'toolHatchet', levelReq: 20, skillReq: 'woodcutting', description: '+18% Logging speed & +9% double logs.', spriteKey: 'item_hatchet', spriteFilter: T_FILTERS.steel, stats: { toolSkill: 'woodcutting', toolSpeedPct: 18, toolYieldPct: 9 } },
  { id: 'tool_axe_emerald', name: 'Emerald Hatchet', kind: 'tool', rarity: 'rare', value: 1600, slot: 'toolHatchet', levelReq: 45, skillReq: 'woodcutting', description: '+25% Logging speed & +15% double logs.', spriteKey: 'item_hatchet', spriteFilter: T_FILTERS.emerald, stats: { toolSkill: 'woodcutting', toolSpeedPct: 25, toolYieldPct: 15 } },
  { id: 'tool_axe_runite', name: 'Aetherite Hatchet', kind: 'tool', rarity: 'rare', value: 4200, slot: 'toolHatchet', levelReq: 60, skillReq: 'woodcutting', description: '+32% Logging speed & +20% double logs.', spriteKey: 'item_hatchet', spriteFilter: T_FILTERS.runite, stats: { toolSkill: 'woodcutting', toolSpeedPct: 32, toolYieldPct: 20 } },
  { id: 'tool_axe_void', name: 'Void Hatchet', kind: 'tool', rarity: 'legendary', value: 14000, slot: 'toolHatchet', levelReq: 85, skillReq: 'woodcutting', description: '+40% Logging speed & +28% double logs.', spriteKey: 'item_hatchet', spriteFilter: T_FILTERS.void, stats: { toolSkill: 'woodcutting', toolSpeedPct: 40, toolYieldPct: 28 } },
  { id: 'tool_axe_celestial', name: 'Celestial Hatchet', kind: 'tool', rarity: 'mythic', value: 32000, slot: 'toolHatchet', levelReq: 95, skillReq: 'woodcutting', description: '+48% Logging speed & +36% double logs.', spriteKey: 'item_hatchet', spriteFilter: T_FILTERS.celestial, stats: { toolSkill: 'woodcutting', toolSpeedPct: 48, toolYieldPct: 36 } },

  { id: 'tool_rod_iron', name: 'Reinforced Rod', kind: 'tool', rarity: 'common', value: 160, slot: 'toolRod', levelReq: 10, skillReq: 'fishing', description: '+12% Fishing speed & +5% double catch.', spriteKey: 'item_rod', stats: { toolSkill: 'fishing', toolSpeedPct: 12, toolYieldPct: 5 } },
  { id: 'tool_rod_steel', name: 'Silverite Rod', kind: 'tool', rarity: 'common', value: 420, slot: 'toolRod', levelReq: 20, skillReq: 'fishing', description: '+18% Fishing speed & +9% double catch.', spriteKey: 'item_rod', spriteFilter: T_FILTERS.steel, stats: { toolSkill: 'fishing', toolSpeedPct: 18, toolYieldPct: 9 } },
  { id: 'tool_rod_emerald', name: 'Emerald Rod', kind: 'tool', rarity: 'rare', value: 1600, slot: 'toolRod', levelReq: 45, skillReq: 'fishing', description: '+25% Fishing speed & +15% double catch.', spriteKey: 'item_rod', spriteFilter: T_FILTERS.emerald, stats: { toolSkill: 'fishing', toolSpeedPct: 25, toolYieldPct: 15 } },
  { id: 'tool_rod_runite', name: 'Aetherite Rod', kind: 'tool', rarity: 'rare', value: 4200, slot: 'toolRod', levelReq: 60, skillReq: 'fishing', description: '+32% Fishing speed & +20% double catch.', spriteKey: 'item_rod', spriteFilter: T_FILTERS.runite, stats: { toolSkill: 'fishing', toolSpeedPct: 32, toolYieldPct: 20 } },
  { id: 'tool_rod_void', name: 'Void Angler Rod', kind: 'tool', rarity: 'legendary', value: 14000, slot: 'toolRod', levelReq: 85, skillReq: 'fishing', description: '+40% Fishing speed & +28% double catch.', spriteKey: 'item_rod', spriteFilter: T_FILTERS.void, stats: { toolSkill: 'fishing', toolSpeedPct: 40, toolYieldPct: 28 } },
  { id: 'tool_rod_celestial', name: 'Celestial Rod', kind: 'tool', rarity: 'mythic', value: 32000, slot: 'toolRod', levelReq: 95, skillReq: 'fishing', description: '+48% Fishing speed & +36% double catch.', spriteKey: 'item_rod', spriteFilter: T_FILTERS.celestial, stats: { toolSkill: 'fishing', toolSpeedPct: 48, toolYieldPct: 36 } },

  // ============ 7 BALANCED SKILLING OUTFITS (No Combat Damage Stats) ============
  // 1. Nightveil Cutpurse (Heisting)
  { id: 'sk_thief_helm', name: 'Cutpurse Hood', kind: 'armor', rarity: 'uncommon', value: 420, slot: 'helm', setId: 'sk_cutpurse', isSkillingGear: true, levelReq: 15, skillReq: 'thieving', description: 'Skilling gear: +4% Heist Success, +10% Gold & -4% Interval.', spriteKey: 'item_cutpurse_cowl', spriteFilter: T_FILTERS.obsidian, modifiers: { thievingSuccessPct: 4, goldPct: 10, skillIntervalReductionPct: { thieving: 4 } } },
  { id: 'sk_thief_body', name: 'Cutpurse Cloak', kind: 'armor', rarity: 'uncommon', value: 640, slot: 'body', setId: 'sk_cutpurse', isSkillingGear: true, levelReq: 20, skillReq: 'thieving', description: 'Skilling gear: +6% Heist Success, +12% Gold & -4% Interval.', spriteKey: 'item_sk_thief_body', modifiers: { thievingSuccessPct: 6, goldPct: 12, skillIntervalReductionPct: { thieving: 4 } } },
  { id: 'sk_thief_legs', name: 'Cutpurse Boots & Leggings', kind: 'armor', rarity: 'uncommon', value: 520, slot: 'legs', setId: 'sk_cutpurse', isSkillingGear: true, levelReq: 18, skillReq: 'thieving', description: 'Skilling gear: +5% Heist Success, +10% Gold & -3% Interval.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.obsidian, modifiers: { thievingSuccessPct: 5, goldPct: 10, skillIntervalReductionPct: { thieving: 3 } } },
  { id: 'sk_thief_offhand', name: 'Skeleton Lockpicks', kind: 'armor', rarity: 'rare', value: 780, slot: 'offhand', setId: 'sk_cutpurse', isSkillingGear: true, levelReq: 25, skillReq: 'thieving', description: 'Skilling offhand: +6% Heist Success & +12% Double Heist.', spriteKey: 'item_rune', spriteFilter: T_FILTERS.steel, modifiers: { thievingSuccessPct: 6, skillDoublingPct: { thieving: 12 } } },

  // 2. Hearthchef (Cooking)
  { id: 'sk_cook_helm', name: "Hearthchef's Toque", kind: 'armor', rarity: 'uncommon', value: 380, slot: 'helm', setId: 'sk_hearthchef', isSkillingGear: true, levelReq: 15, skillReq: 'cooking', description: 'Skilling gear: +5% Cooking Masterwork, +5% Double & +5% XP.', spriteKey: 'item_hearth_cap', spriteFilter: T_FILTERS.gold, modifiers: { skillMasterworkPct: { cooking: 5 }, skillDoublingPct: { cooking: 5 }, skillXpPct: { cooking: 5 } } },
  { id: 'sk_cook_body', name: "Hearthchef's Apron", kind: 'armor', rarity: 'uncommon', value: 580, slot: 'body', setId: 'sk_hearthchef', isSkillingGear: true, levelReq: 20, skillReq: 'cooking', description: 'Skilling gear: +6% Cooking Masterwork, +6% Double & +5% XP.', spriteKey: 'item_sk_cook_body', modifiers: { skillMasterworkPct: { cooking: 6 }, skillDoublingPct: { cooking: 6 }, skillXpPct: { cooking: 5 } } },
  { id: 'sk_cook_legs', name: "Hearthchef's Slacks", kind: 'armor', rarity: 'uncommon', value: 460, slot: 'legs', setId: 'sk_hearthchef', isSkillingGear: true, levelReq: 18, skillReq: 'cooking', description: 'Skilling gear: +5% Cooking Masterwork, +5% Double & +4% XP.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.gold, modifiers: { skillMasterworkPct: { cooking: 5 }, skillDoublingPct: { cooking: 5 }, skillXpPct: { cooking: 4 } } },
  { id: 'sk_cook_offhand', name: 'Cast-Iron Skillet', kind: 'armor', rarity: 'rare', value: 720, slot: 'offhand', setId: 'sk_hearthchef', isSkillingGear: true, levelReq: 25, skillReq: 'cooking', description: 'Skilling offhand: +8% Double Cook & -6% Cooking Interval.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.iron, modifiers: { skillDoublingPct: { cooking: 8 }, skillIntervalReductionPct: { cooking: 6 } } },

  // 3. Verdant Keeper (Farming)
  { id: 'sk_farm_helm', name: 'Verdant Sunhat', kind: 'armor', rarity: 'uncommon', value: 420, slot: 'helm', setId: 'sk_verdant', isSkillingGear: true, levelReq: 15, skillReq: 'cultivating', description: 'Skilling gear: +8% Harvest Yield & +6% Growth Speed.', spriteKey: 'item_straw_hat', spriteFilter: T_FILTERS.emerald, modifiers: { farmYieldPct: 8, farmSpeedPct: 6 } },
  { id: 'sk_farm_body', name: 'Verdant Overcoat', kind: 'armor', rarity: 'uncommon', value: 640, slot: 'body', setId: 'sk_verdant', isSkillingGear: true, levelReq: 20, skillReq: 'cultivating', description: 'Skilling gear: +10% Harvest Yield & +6% Growth Speed.', spriteKey: 'item_sk_farm_body', modifiers: { farmYieldPct: 10, farmSpeedPct: 6 } },
  { id: 'sk_farm_legs', name: 'Verdant Waders', kind: 'armor', rarity: 'uncommon', value: 520, slot: 'legs', setId: 'sk_verdant', isSkillingGear: true, levelReq: 18, skillReq: 'cultivating', description: 'Skilling gear: +8% Harvest Yield & +5% Growth Speed.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.emerald, modifiers: { farmYieldPct: 8, farmSpeedPct: 5 } },
  { id: 'sk_farm_offhand', name: 'Gilded Watering Can', kind: 'armor', rarity: 'rare', value: 780, slot: 'offhand', setId: 'sk_verdant', isSkillingGear: true, levelReq: 25, skillReq: 'cultivating', description: 'Skilling offhand: +12% Harvest Yield & +10% Growth Speed.', spriteKey: 'item_potion', spriteFilter: T_FILTERS.emerald, modifiers: { farmYieldPct: 12, farmSpeedPct: 10 } },

  // 4. Forgewarden (Mining, Smithing & Salvaging)
  { id: 'sk_mine_helm', name: 'Forgewarden Visor', kind: 'armor', rarity: 'uncommon', value: 480, slot: 'helm', setId: 'sk_forgewarden', isSkillingGear: true, levelReq: 20, skillReq: 'smithing', description: 'Skilling gear: +5% Double Ore, +5% Smith/Salvage Masterwork & -4% Interval.', spriteKey: 'item_helm', spriteFilter: T_FILTERS.copper, modifiers: { skillDoublingPct: { mining: 5 }, skillMasterworkPct: { smithing: 5, salvaging: 5 }, skillIntervalReductionPct: { mining: 4, smithing: 4, salvaging: 4 } } },
  { id: 'sk_mine_body', name: "Forgewarden's Apron", kind: 'armor', rarity: 'uncommon', value: 720, slot: 'body', setId: 'sk_forgewarden', isSkillingGear: true, levelReq: 25, skillReq: 'smithing', description: 'Skilling gear: +6% Double Ore, +6% Smith/Salvage Masterwork & +5% XP.', spriteKey: 'item_sk_mine_body', modifiers: { skillDoublingPct: { mining: 6 }, skillMasterworkPct: { smithing: 6, salvaging: 6 }, skillXpPct: { mining: 5, smithing: 5, salvaging: 5 } } },
  { id: 'sk_mine_legs', name: 'Forgewarden Greaves', kind: 'armor', rarity: 'uncommon', value: 580, slot: 'legs', setId: 'sk_forgewarden', isSkillingGear: true, levelReq: 22, skillReq: 'mining', description: 'Skilling gear: +5% Double Ore, +4% Smith/Salvage Masterwork & -4% Interval.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.copper, modifiers: { skillDoublingPct: { mining: 5 }, skillMasterworkPct: { smithing: 4, salvaging: 4 }, skillIntervalReductionPct: { mining: 4, smithing: 4, salvaging: 4 } } },
  { id: 'sk_mine_offhand', name: "Smelter's Tongs", kind: 'armor', rarity: 'rare', value: 840, slot: 'offhand', setId: 'sk_forgewarden', isSkillingGear: true, levelReq: 30, skillReq: 'smithing', description: 'Skilling offhand: +8% Smith/Salvage Masterwork & -6% Interval.', spriteKey: 'item_bar', spriteFilter: T_FILTERS.steel, modifiers: { skillMasterworkPct: { smithing: 8, salvaging: 8 }, skillIntervalReductionPct: { smithing: 6, salvaging: 6 } } },

  // 5. Wildwood Angler (Logging & Fishing)
  { id: 'sk_wood_helm', name: 'Wildwood Cap', kind: 'armor', rarity: 'uncommon', value: 420, slot: 'helm', setId: 'sk_wildwood', isSkillingGear: true, levelReq: 15, skillReq: 'woodcutting', description: 'Skilling gear: +6% Double Logs/Fish & -4% Interval.', spriteKey: 'item_coif', spriteFilter: T_FILTERS.adamant, modifiers: { skillDoublingPct: { woodcutting: 6, fishing: 6 }, skillIntervalReductionPct: { woodcutting: 4, fishing: 4 } } },
  { id: 'sk_wood_body', name: 'Wildwood Oilskin', kind: 'armor', rarity: 'uncommon', value: 640, slot: 'body', setId: 'sk_wildwood', isSkillingGear: true, levelReq: 20, skillReq: 'fishing', description: 'Skilling gear: +6% Double Logs/Fish & +5% XP.', spriteKey: 'item_sk_wood_body', modifiers: { skillDoublingPct: { woodcutting: 6, fishing: 6 }, skillXpPct: { woodcutting: 5, fishing: 5 } } },
  { id: 'sk_wood_legs', name: 'Wildwood Boots', kind: 'armor', rarity: 'uncommon', value: 520, slot: 'legs', setId: 'sk_wildwood', isSkillingGear: true, levelReq: 18, skillReq: 'woodcutting', description: 'Skilling gear: +5% Double Logs/Fish & -4% Interval.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.adamant, modifiers: { skillDoublingPct: { woodcutting: 5, fishing: 5 }, skillIntervalReductionPct: { woodcutting: 4, fishing: 4 } } },
  { id: 'sk_wood_offhand', name: 'Woven Creel', kind: 'armor', rarity: 'rare', value: 780, slot: 'offhand', setId: 'sk_wildwood', isSkillingGear: true, levelReq: 25, skillReq: 'fishing', description: 'Skilling offhand: +8% Double Logs/Fish & +4% Pet Chance.', spriteKey: 'item_hide', spriteFilter: T_FILTERS.copper, modifiers: { skillDoublingPct: { woodcutting: 8, fishing: 8 }, petChancePct: 4 } },

  // 6. Arcane Artisan (Alchemy, Crafting & Bowcraft)
  { id: 'sk_alch_helm', name: 'Artisan Spectacles', kind: 'armor', rarity: 'rare', value: 620, slot: 'helm', setId: 'sk_artisan', isSkillingGear: true, levelReq: 25, skillReq: 'crafting', description: 'Skilling gear: +6% Masterwork & +5% Double Brew/Craft.', spriteKey: 'item_wizard_hat', spriteFilter: T_FILTERS.runite, modifiers: { skillMasterworkPct: { alchemy: 6, crafting: 6, fletching: 6 }, skillDoublingPct: { alchemy: 5, crafting: 5 } } },
  { id: 'sk_alch_body', name: 'Artisan Lab Coat', kind: 'armor', rarity: 'rare', value: 920, slot: 'body', setId: 'sk_artisan', isSkillingGear: true, levelReq: 30, skillReq: 'alchemy', description: 'Skilling gear: +6% Masterwork & +5% Artisan XP.', spriteKey: 'item_sk_alch_body', modifiers: { skillMasterworkPct: { alchemy: 6, crafting: 6, fletching: 6 }, skillXpPct: { alchemy: 5, crafting: 5, fletching: 5 } } },
  { id: 'sk_alch_legs', name: 'Artisan Apron-Leggings', kind: 'armor', rarity: 'rare', value: 760, slot: 'legs', setId: 'sk_artisan', isSkillingGear: true, levelReq: 28, skillReq: 'crafting', description: 'Skilling gear: +5% Masterwork & +5% Double Brew/Craft.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.runite, modifiers: { skillMasterworkPct: { alchemy: 5, crafting: 5, fletching: 5 }, skillDoublingPct: { alchemy: 5, crafting: 5 } } },
  { id: 'sk_alch_offhand', name: 'Alembic Flask', kind: 'armor', rarity: 'epic', value: 1100, slot: 'offhand', setId: 'sk_artisan', isSkillingGear: true, levelReq: 35, skillReq: 'alchemy', description: 'Skilling offhand: +8% Masterwork & -6% Artisan Interval.', spriteKey: 'item_potion', spriteFilter: T_FILTERS.mithril, modifiers: { skillMasterworkPct: { alchemy: 8, crafting: 8, fletching: 8 }, skillIntervalReductionPct: { alchemy: 6, crafting: 6, fletching: 6 } } },

  // 7. Trailstrider (Hunting & Acrobatics)
  { id: 'sk_hunt_helm', name: 'Trailstrider Bandana', kind: 'armor', rarity: 'uncommon', value: 480, slot: 'helm', setId: 'sk_strider', isSkillingGear: true, levelReq: 20, skillReq: 'hunting', description: 'Skilling gear: +8% Trap Dodge, +6% Double Hunting, +6% Gold & -5% Interval.', spriteKey: 'item_ranger_hood', spriteFilter: T_FILTERS.emerald, modifiers: { agilityDodgePct: 8, skillDoublingPct: { hunting: 6 }, goldPct: 6, skillIntervalReductionPct: { hunting: 5, agility: 5 } } },
  { id: 'sk_hunt_body', name: 'Trailstrider Harness', kind: 'armor', rarity: 'uncommon', value: 720, slot: 'body', setId: 'sk_strider', isSkillingGear: true, levelReq: 25, skillReq: 'agility', description: 'Skilling gear: +8% Trap Dodge, +8% Double Hunting, +8% Gold & +5% XP.', spriteKey: 'item_sk_hunt_body', modifiers: { agilityDodgePct: 8, skillDoublingPct: { hunting: 8 }, goldPct: 8, skillXpPct: { hunting: 5, agility: 5 } } },
  { id: 'sk_hunt_legs', name: 'Trailstrider Striders', kind: 'armor', rarity: 'uncommon', value: 580, slot: 'legs', setId: 'sk_strider', isSkillingGear: true, levelReq: 22, skillReq: 'agility', description: 'Skilling gear: +6% Trap Dodge, +6% Double Hunting, +6% Gold & -5% Interval.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.emerald, modifiers: { agilityDodgePct: 6, skillDoublingPct: { hunting: 6 }, goldPct: 6, skillIntervalReductionPct: { hunting: 5, agility: 5 } } },
  { id: 'sk_hunt_offhand', name: "Tracker's Lantern", kind: 'armor', rarity: 'rare', value: 840, slot: 'offhand', setId: 'sk_strider', isSkillingGear: true, levelReq: 30, skillReq: 'hunting', description: 'Skilling offhand: +10% Double Hunting, +10% Gold & +4% Pet Chance.', spriteKey: 'item_gem', spriteFilter: T_FILTERS.emerald, modifiers: { skillDoublingPct: { hunting: 10 }, goldPct: 10, petChancePct: 4 } },

  // ============ 7 SKILLING SET WEAPONS + 1 MYTHIC OMNI-SKILLING MAINHAND ============
  { id: 'sk_thief_weapon', name: 'Shadowblade Dirk', kind: 'weapon', rarity: 'rare', value: 950, slot: 'weapon', setId: 'sk_cutpurse', isSkillingGear: true, levelReq: 30, skillReq: 'thieving', description: 'Skilling weapon: +6% Heist Success, +14% Gold & -5% Heisting Interval. Counts toward any 4-of-5 Cutpurse bonus.', spriteKey: 'item_sk_dirk', modifiers: { thievingSuccessPct: 6, goldPct: 14, skillIntervalReductionPct: { thieving: 5 } } },
  { id: 'sk_cook_weapon', name: 'Hearthfire Cleaver', kind: 'weapon', rarity: 'rare', value: 900, slot: 'weapon', setId: 'sk_hearthchef', isSkillingGear: true, levelReq: 30, skillReq: 'cooking', description: 'Skilling weapon: +8% Cooking Masterwork, +8% Double Cook & +8% Cooking XP. Counts toward any 4-of-5 Hearthchef bonus.', spriteKey: 'item_sk_cleaver', modifiers: { skillMasterworkPct: { cooking: 8 }, skillDoublingPct: { cooking: 8 }, skillXpPct: { cooking: 8 } } },
  { id: 'sk_farm_weapon', name: 'Verdant Pruning Sickle', kind: 'weapon', rarity: 'rare', value: 950, slot: 'weapon', setId: 'sk_verdant', isSkillingGear: true, levelReq: 30, skillReq: 'cultivating', description: 'Skilling weapon: +12% Harvest Yield, +12% Growth Speed & +8% Farming XP. Counts toward any 4-of-5 Verdant bonus.', spriteKey: 'item_sk_sickle', modifiers: { farmYieldPct: 12, farmSpeedPct: 12, skillXpPct: { cultivating: 8 } } },
  { id: 'sk_mine_weapon', name: 'Runeforge Blacksmith Hammer', kind: 'weapon', rarity: 'rare', value: 1050, slot: 'weapon', setId: 'sk_forgewarden', isSkillingGear: true, levelReq: 35, skillReq: 'smithing', description: 'Skilling weapon: +6% Double Ore, +8% Smith/Salvage Masterwork & -5% Interval. Counts toward any 4-of-5 Forgewarden bonus.', spriteKey: 'item_sk_hammer', modifiers: { skillDoublingPct: { mining: 6 }, skillMasterworkPct: { smithing: 8, salvaging: 8 }, skillIntervalReductionPct: { mining: 5, smithing: 5, salvaging: 5 } } },
  { id: 'sk_wood_weapon', name: 'Wildwood Carve-Knife', kind: 'weapon', rarity: 'rare', value: 950, slot: 'weapon', setId: 'sk_wildwood', isSkillingGear: true, levelReq: 30, skillReq: 'woodcutting', description: 'Skilling weapon: +8% Double Logs/Fish, -5% Logging/Fishing/Bonfires Interval & +4% Pet Chance. Counts toward any 4-of-5 Wildwood bonus.', spriteKey: 'item_sk_carveknife', modifiers: { skillDoublingPct: { woodcutting: 8, fishing: 8 }, skillIntervalReductionPct: { woodcutting: 5, fishing: 5, firemaking: 5 }, petChancePct: 4 } },
  { id: 'sk_alch_weapon', name: "Alchemist's Transmutation Rod", kind: 'weapon', rarity: 'epic', value: 1350, slot: 'weapon', setId: 'sk_artisan', isSkillingGear: true, levelReq: 35, skillReq: 'alchemy', description: 'Skilling weapon: +8% Artisan Masterwork, +6% Double Brew/Craft & +6% Artisan XP. Counts toward any 4-of-5 Artisan bonus.', spriteKey: 'item_sk_transmute_rod', modifiers: { skillMasterworkPct: { alchemy: 8, crafting: 8, fletching: 8 }, skillDoublingPct: { alchemy: 6, crafting: 6 }, skillXpPct: { alchemy: 6, crafting: 6, fletching: 6 } } },
  { id: 'sk_hunt_weapon', name: 'Trailstrider Hunting Spear', kind: 'weapon', rarity: 'rare', value: 1050, slot: 'weapon', setId: 'sk_strider', isSkillingGear: true, levelReq: 35, skillReq: 'hunting', description: 'Skilling weapon: +8% Trap Dodge, +12% Double Hunting, +12% Gold & -5% Hunting/Acrobatics Interval. Counts toward any 4-of-5 Trailstrider bonus.', spriteKey: 'item_sk_hunt_spear', modifiers: { agilityDodgePct: 8, skillDoublingPct: { hunting: 12 }, goldPct: 12, skillIntervalReductionPct: { hunting: 5, agility: 5 } } },

  // 8. Beastmaster (Beastcraft)
  { id: 'sk_beast_helm', name: "Beastmaster's Hood", kind: 'armor', rarity: 'uncommon', value: 520, slot: 'helm', setId: 'sk_beastmaster', isSkillingGear: true, levelReq: 20, skillReq: 'beastcraft', description: 'Skilling gear: +3% Pet Chance, +6% Egg Hatch Speed & +5% Beastcraft XP.', spriteKey: 'item_beast_helm', modifiers: { petChancePct: 3, eggHatchSpeedPct: 6, skillXpPct: { beastcraft: 5 } } },
  { id: 'sk_beast_body', name: "Beastmaster's Vest", kind: 'armor', rarity: 'uncommon', value: 780, slot: 'body', setId: 'sk_beastmaster', isSkillingGear: true, levelReq: 25, skillReq: 'beastcraft', description: 'Skilling gear: +4% Pet Chance, +8% Pet Bond XP & +5% Beastcraft XP.', spriteKey: 'item_sk_beast_body', modifiers: { petChancePct: 4, petBondXpPct: 8, skillXpPct: { beastcraft: 5 } } },
  { id: 'sk_beast_legs', name: "Beastmaster's Leggings", kind: 'armor', rarity: 'uncommon', value: 640, slot: 'legs', setId: 'sk_beastmaster', isSkillingGear: true, levelReq: 22, skillReq: 'beastcraft', description: 'Skilling gear: +3% Pet Chance, +6% Egg Hatch Speed & -4% Beastcraft Interval.', spriteKey: 'item_legs', spriteFilter: T_FILTERS.emerald, modifiers: { petChancePct: 3, eggHatchSpeedPct: 6, skillIntervalReductionPct: { beastcraft: 4 } } },
  { id: 'sk_beast_offhand', name: "Tamer's Calling Horn", kind: 'armor', rarity: 'rare', value: 920, slot: 'offhand', setId: 'sk_beastmaster', isSkillingGear: true, levelReq: 30, skillReq: 'beastcraft', description: 'Skilling offhand: +8% Egg Hatch Speed, +10% Pet Bond XP & +8% Double Taming.', spriteKey: 'item_beast_offhand', modifiers: { eggHatchSpeedPct: 8, petBondXpPct: 10, skillDoublingPct: { beastcraft: 8 } } },
  { id: 'sk_beast_weapon', name: "Beastmaster's Crook", kind: 'weapon', rarity: 'rare', value: 1120, slot: 'weapon', setId: 'sk_beastmaster', isSkillingGear: true, levelReq: 35, skillReq: 'beastcraft', description: 'Skilling weapon: +5% Pet Chance, +12% Egg Hatch Speed, +12% Pet Bond XP & -6% Beastcraft Interval. Counts toward any 4-of-5 Beastmaster bonus.', spriteKey: 'item_sk_beast_crook', modifiers: { petChancePct: 5, eggHatchSpeedPct: 12, petBondXpPct: 12, skillIntervalReductionPct: { beastcraft: 6 } } },

  // ============ BEASTCRAFT TREATS & MYSTERY EGG SHARDS ============
  { id: 'treat_herb', name: 'Herb-Baked Biscuit', kind: 'material', rarity: 'common', value: 35, description: 'A savory pet treat. Feed to any owned pet in Beastcraft or Pets for +60 Bond XP (+10 Beastcraft XP).', spriteKey: 'item_treat_herb' },
  { id: 'treat_feast', name: "Hunter's Feast Treat", kind: 'material', rarity: 'rare', value: 180, description: 'A rich jerky bundle. Feed to any owned pet for +220 Bond XP (+30 Beastcraft XP).', spriteKey: 'item_treat_feast' },
  { id: 'treat_astral', name: 'Astral Starlight Treat', kind: 'material', rarity: 'epic', value: 650, description: 'A radiant starlight biscuit. Feed to any owned pet for +650 Bond XP (+80 Beastcraft XP).', spriteKey: 'item_treat_astral' },
  { id: 'shard_verdant', name: 'Verdant Egg Shard', kind: 'material', rarity: 'rare', value: 160, description: 'Combine 20 shards in Beastcraft to assemble 1 Verdant Mystery Egg.', spriteKey: 'item_shard_verdant' },
  { id: 'shard_ember', name: 'Ember Egg Shard', kind: 'material', rarity: 'epic', value: 480, description: 'Combine 20 shards in Beastcraft to assemble 1 Ember Mystery Egg.', spriteKey: 'item_shard_ember' },
  { id: 'shard_astral', name: 'Astral Egg Shard', kind: 'material', rarity: 'mythic', value: 1500, description: 'Combine 20 shards in Beastcraft to assemble 1 Astral Mystery Egg.', spriteKey: 'item_shard_astral' },
  { id: 'sk_sovereign_scepter', name: "Sovereign Artisan's Scepter", kind: 'weapon', rarity: 'mythic', value: 28000, slot: 'weapon', isSkillingGear: true, description: 'Mythic omni-skilling mainhand: +8% Global XP, +8% Double Loot, +8% Masterwork & -5% Action Interval across every skill.', spriteKey: 'item_sk_sovereign_scepter', modifiers: { globalXpPct: 8, doublingPct: 8, masterworkPct: 8, intervalReductionPct: 5 } },

  // ============ MYSTERY PET EGGS (Hatchable in Pets → Incubator) ============
  { id: 'egg_verdant', name: 'Verdant Mystery Egg', kind: 'material', rarity: 'rare', value: 1500, description: 'A moss-bound egg humming with forest vitality. Hatch in Pets (15m) exclusively for a Verdant egg-only hatchling.', spriteKey: 'item_egg_verdant' },
  { id: 'egg_ember', name: 'Ember Mystery Egg', kind: 'material', rarity: 'epic', value: 4500, description: 'A cracked obsidian egg radiating furnace heat. Hatch in Pets (45m) exclusively for an Ember egg-only hatchling.', spriteKey: 'item_egg_ember' },
  { id: 'egg_astral', name: 'Astral Mystery Egg', kind: 'material', rarity: 'mythic', value: 14000, description: 'A crystalline cosmic egg pulsing with starlight. Hatch in Pets (2h) exclusively for an Astral egg-only hatchling.', spriteKey: 'item_egg_astral' },

  // ============ LUCKY-EXCLUSIVE RELICS (Shared Lucky Drop Table Only!) ============
  { id: 'lucky_clover_charm', name: 'Clover Ember Charm', kind: 'accessory', rarity: 'legendary', value: 18500, slot: 'amulet', isLuckyRelic: true, description: 'Rare Lucky Table relic. +8% Drop Rate, +10% Gold & +4% Pet Chance.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.emerald, modifiers: { dropRatePct: 8, goldPct: 10, petChancePct: 4 } },
  { id: 'lucky_fortune_signet', name: "Fortune's Signet", kind: 'accessory', rarity: 'epic', value: 11200, slot: 'ring', isLuckyRelic: true, description: 'Rare Lucky Table relic. +14% Gold, +6% Double Loot & +4% Global XP.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.gold, modifiers: { goldPct: 14, doublingPct: 6, globalXpPct: 4 } },
  { id: 'lucky_wayfarer_cloak', name: 'Cloak of Providence', kind: 'cape', rarity: 'legendary', value: 21000, slot: 'cape', isLuckyRelic: true, description: 'Rare Lucky Table relic. +6% Global XP, -5% Action Interval & +5% Drop Rate.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.gold, modifiers: { globalXpPct: 6, intervalReductionPct: 5, dropRatePct: 5 } },
  { id: 'lucky_prism_orb', name: 'Prism of Fortune', kind: 'armor', rarity: 'epic', value: 14800, slot: 'offhand', isLuckyRelic: true, description: 'Rare Lucky Table relic. +8% Double Loot, +8% Masterwork & +6% Drop Rate.', spriteKey: 'item_gem', spriteFilter: T_FILTERS.celestial, modifiers: { doublingPct: 8, masterworkPct: 8, dropRatePct: 6 } },

  // ============ MASTER MANTLES (Lv 100!) & SOVEREIGN MANTLE ============
  { id: 'cape_firemaking', name: 'Bonfires Mantle', kind: 'cape', rarity: 'legendary', value: 25000, slot: 'cape', description: 'Awarded at Lv 100 Bonfires. +8% Global XP.', spriteKey: 'item_cape', spriteFilter: 'hue-rotate(-25deg) saturate(1.5)', stats: { isSkillcape: true, damageReduction: 3 }, modifiers: { globalXpPct: 8 } },
  { id: 'cape_woodcutting', name: 'Logging Mantle', kind: 'cape', rarity: 'legendary', value: 25000, slot: 'cape', description: 'Lv 100 Logging. -12% Logging Interval & +12% Double Logs.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.emerald, stats: { isSkillcape: true, damageReduction: 3 }, modifiers: { skillIntervalReductionPct: { woodcutting: 12 }, skillDoublingPct: { woodcutting: 12 } } },
  { id: 'cape_mining', name: 'Mining Mantle', kind: 'cape', rarity: 'legendary', value: 25000, slot: 'cape', description: 'Lv 100 Mining. +15% Double Ore & -10% Interval.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.steel, stats: { isSkillcape: true, damageReduction: 3 }, modifiers: { skillDoublingPct: { mining: 15 }, skillIntervalReductionPct: { mining: 10 } } },
  { id: 'cape_fishing', name: 'Fishing Mantle', kind: 'cape', rarity: 'legendary', value: 25000, slot: 'cape', description: 'Lv 100 Fishing. +15% Double Catch.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.mithril, stats: { isSkillcape: true, damageReduction: 3 }, modifiers: { skillDoublingPct: { fishing: 15 } } },
  { id: 'cape_smithing', name: 'Smithing Mantle', kind: 'cape', rarity: 'legendary', value: 25000, slot: 'cape', description: 'Lv 100 Smithing. +15% Masterwork.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.iron, stats: { isSkillcape: true, damageReduction: 3 }, modifiers: { skillMasterworkPct: { smithing: 15 } } },
  { id: 'cape_salvaging', name: 'Salvaging Mantle', kind: 'cape', rarity: 'legendary', value: 25000, slot: 'cape', description: 'Lv 100 Salvaging. +15% Salvaging XP & -10% Disassembly/Workbench Interval.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.copper, stats: { isSkillcape: true, damageReduction: 3 }, modifiers: { skillXpPct: { salvaging: 15 }, skillIntervalReductionPct: { salvaging: 10 } } },
  { id: 'cape_combat', name: "Warlord's Mantle", kind: 'cape', rarity: 'legendary', value: 25000, slot: 'cape', description: 'Combat mastery cape. +8% All Damage & +5% DR.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.dragon, stats: { isSkillcape: true, damageReduction: 5 }, modifiers: { damagePct: 8 } },
  { id: 'cape_max', name: 'Thornkeep Sovereign Mantle', kind: 'cape', rarity: 'mythic', value: 250000, slot: 'cape', description: 'Forged by achieving Lv 100 in all 22 skills. Radiates supreme mastery.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.void, stats: { isMaxCape: true, damageReduction: 10, maxHpBonus: 200 }, modifiers: { globalXpPct: 15, damagePct: 15, masterworkPct: 10, doublingPct: 10, goldPct: 20 } },
];

// Add Master Mantles for any remaining skill referenced by SKILLS
const EXTRA_CAPE_SKILLS: Array<{ id: string; name: string; filter: string; mods: ItemDef['modifiers'] }> = [
  { id: 'attack', name: 'Attack Mantle', filter: T_FILTERS.dragon, mods: { meleeDamagePct: 12, accuracyPct: 10, critDamagePct: 10 } },
  { id: 'defence', name: 'Defense Mantle', filter: T_FILTERS.mithril, mods: { damageReductionPct: 7, evasionPct: 12 } },
  { id: 'ranged', name: 'Ranged Mantle', filter: T_FILTERS.emerald, mods: { rangedDamagePct: 12, attackSpeedPct: 6 } },
  { id: 'magic', name: 'Magic Mantle', filter: T_FILTERS.void, mods: { magicDamagePct: 14, critChancePct: 6 } },
  { id: 'hitpoints', name: 'Health Mantle', filter: T_FILTERS.dragon, mods: { maxHpFlat: 250, foodHealingPct: 12 } },
  { id: 'prayer', name: 'Blessings Mantle', filter: T_FILTERS.gold, mods: { prayerCostReductionPct: 20 } },
  { id: 'slayer', name: 'Bounty Mantle', filter: 'hue-rotate(300deg) saturate(1.5)', mods: { slayerCoinsPct: 25, damagePct: 8 } },
  { id: 'hunting', name: 'Hunting Mantle', filter: T_FILTERS.copper, mods: { petChancePct: 12, dropRatePct: 8 } },
  { id: 'cultivating', name: 'Farming Mantle', filter: T_FILTERS.emerald, mods: { farmYieldPct: 25, farmSpeedPct: 15 } },
  { id: 'cooking', name: 'Cooking Mantle', filter: T_FILTERS.gold, mods: { foodHealingPct: 18, skillMasterworkPct: { cooking: 12 } } },
  { id: 'fletching', name: 'Bowcraft Mantle', filter: 'hue-rotate(70deg) saturate(1.2)', mods: { skillMasterworkPct: { fletching: 15 }, rangedDamagePct: 8 } },
  { id: 'crafting', name: 'Crafting Mantle', filter: T_FILTERS.void, mods: { skillMasterworkPct: { crafting: 15 }, doublingPct: 6 } },
  { id: 'alchemy', name: 'Alchemy Mantle', filter: 'hue-rotate(140deg) saturate(1.4)', mods: { skillMasterworkPct: { alchemy: 18 }, doublingPct: 8 } },
  { id: 'agility', name: 'Acrobatics Mantle', filter: T_FILTERS.runite, mods: { intervalReductionPct: 6, goldPct: 15 } },
  { id: 'beastcraft', name: 'Beastcraft Mantle', filter: T_FILTERS.emerald, mods: { petChancePct: 9, eggHatchSpeedPct: 20, skillXpPct: { beastcraft: 10 } } },
];

for (const c of EXTRA_CAPE_SKILLS) {
  if (!ITEM_LIST.some((i) => i.id === `cape_${c.id}`)) {
    ITEM_LIST.push({
      id: `cape_${c.id}`,
      name: c.name,
      kind: 'cape',
      rarity: 'legendary',
      value: 25000,
      slot: 'cape',
      description: `Awarded at Lv 100 ${c.name.replace(' Mantle', '')}.`,
      spriteKey: 'item_cape',
      spriteFilter: c.filter,
      stats: { isSkillcape: true, damageReduction: 3 },
      modifiers: c.mods,
    });
  }
}

// 12 New Zone Monster Uniques (v2.1.0-beta)
const V21_NEW_ITEMS: ItemDef[] = [
  { id: 'uniq_blighted_antler', name: 'Blighted Antler Crown', kind: 'armor', rarity: 'uncommon', value: 1800, slot: 'helm', levelReq: 12, skillReq: 'defence', uniqueDropFrom: 'Blighted Stag', uniqueEffect: { id: 'briar_thorns', name: 'Briar Thorns', description: 'Reflects 8% of incoming melee hits & +6% Max HP.' }, description: 'Tangled moss-rune antlers harvested from the Blighted Stag.', spriteKey: 'item_helm_war', spriteFilter: T_FILTERS.emerald, stats: { defenceBonus: 18, damageReduction: 3, maxHpBonus: 35 }, modifiers: { maxHpPct: 6, goldPct: 4 } },
  { id: 'uniq_mire_lantern', name: 'Mirefire Lantern', kind: 'armor', rarity: 'uncommon', value: 2400, slot: 'offhand', levelReq: 18, skillReq: 'magic', uniqueDropFrom: 'Bog Hag', uniqueEffect: { id: 'marsh_ward', name: 'Marsh Ward', description: '+25% Hazard Resist & +10% Blessing pool efficiency.' }, description: 'A sputtering swampfire lantern carried by the Bog Hag.', spriteKey: 'item_amulet', spriteFilter: 'hue-rotate(90deg) saturate(1.5)', stats: { magicAttack: 24, magicDamagePct: 6, defenceBonus: 12, hazardResist: 25 }, modifiers: { prayerCostReductionPct: 10, magicDamagePct: 4 } },
  { id: 'uniq_ossuary_plate', name: 'Ossuary Ribplate', kind: 'armor', rarity: 'rare', value: 4600, slot: 'body', levelReq: 34, skillReq: 'defence', uniqueDropFrom: 'Ossuary Brute', uniqueEffect: { id: 'bone_plating', name: 'Bone Plating', description: '+4% Damage Reduction & +60 Max HP.' }, description: 'Interlocking fused-bone chestplate from an Ossuary Brute.', spriteKey: 'item_plate', spriteFilter: 'grayscale(0.75) brightness(1.12)', stats: { defenceBonus: 62, damageReduction: 6, maxHpBonus: 80 }, modifiers: { damageReductionPct: 4, maxHpFlat: 60 } },
  { id: 'uniq_banshee_shroud', name: 'Wailing Banshee Shroud', kind: 'cape', rarity: 'rare', value: 5200, slot: 'cape', levelReq: 40, uniqueDropFrom: 'Weeping Banshee', uniqueEffect: { id: 'spectral_wail', name: 'Spectral Wail', description: '+6% Evasion & +6% Crit Chance.' }, description: 'Whispering pale shroud torn from a Weeping Banshee.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.runite, stats: { defenceBonus: 22, damageReduction: 3, magicAttack: 18 }, modifiers: { evasionPct: 6, critChancePct: 6 } },
  { id: 'uniq_pyre_cleaver', name: 'Pyre Executioner Cleaver', kind: 'weapon', rarity: 'epic', value: 12500, slot: 'weapon', levelReq: 62, skillReq: 'attack', uniqueDropFrom: 'Pyre Executioner', uniqueEffect: { id: 'cinder_edge', name: 'Cinder Edge', description: '+8% Melee DMG & +6% Crit DMG.' }, description: 'Volcanic blackened-iron greatblade radiating forge heat.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.dragon, stats: { combatStyle: 'melee', attackBonus: 112, strengthBonus: 126, attackIntervalMs: 2150 }, modifiers: { meleeDamagePct: 8, critDamagePct: 6 } },
  { id: 'uniq_ashbow_quiver', name: 'Emberfletch Longbow', kind: 'weapon', rarity: 'epic', value: 13200, slot: 'weapon', levelReq: 64, skillReq: 'ranged', uniqueDropFrom: 'Ashbow Marksman', uniqueEffect: { id: 'ember_volley', name: 'Ember Volley', description: '+8% Ranged DMG & +5% Attack Speed.' }, description: 'Scorched citadel warbow firing smoldering iron shafts.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.dragon, stats: { combatStyle: 'ranged', rangedAttack: 118, rangedStrength: 126, attackIntervalMs: 1980 }, modifiers: { rangedDamagePct: 8, attackSpeedPct: 5 } },
  { id: 'uniq_glacier_fang', name: 'Glacier Drake Fang', kind: 'accessory', rarity: 'epic', value: 18500, slot: 'amulet', levelReq: 76, uniqueDropFrom: 'Glacier Drake', uniqueEffect: { id: 'frost_focus', name: 'Frost Focus', description: '+6% Crit Chance & +25% Hazard Resist.' }, description: 'Frozen fang pendant pulsing with biting alpine frost.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.runite, stats: { hazardResist: 25, attackBonus: 14, rangedAttack: 14, magicAttack: 14 }, modifiers: { critChancePct: 6, damagePct: 4 } },
  { id: 'uniq_dreadbone_halberd', name: 'Dreadbone Runic Halberd', kind: 'weapon', rarity: 'legendary', value: 28000, slot: 'weapon', levelReq: 82, skillReq: 'attack', uniqueDropFrom: 'Dreadbone Knight', uniqueEffect: { id: 'frost_sunder', name: 'Frost Sunder', description: 'Ignores 12% enemy DR & +8% Boss DMG.' }, description: 'Frost-etched polearm of an undead dread lord.', spriteKey: 'item_axe', spriteFilter: T_FILTERS.mithril, stats: { combatStyle: 'melee', attackBonus: 162, strengthBonus: 178, attackIntervalMs: 2100 }, modifiers: { meleeDamagePct: 10, bossDamagePct: 8 } },
  { id: 'uniq_void_scythe', name: 'Twin Void Reavers', kind: 'weapon', rarity: 'legendary', value: 36000, slot: 'weapon', levelReq: 92, skillReq: 'attack', uniqueDropFrom: 'Void Reaver', uniqueEffect: { id: 'rift_tempo', name: 'Rift Tempo', description: '+8% Attack Speed & +3% Lifesteal.' }, description: 'Paired violet-edge scythes sheared from the Shattered Void.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.void, stats: { combatStyle: 'melee', attackBonus: 196, strengthBonus: 212, attackIntervalMs: 1820 }, modifiers: { attackSpeedPct: 8, lifestealPct: 3 } },
  { id: 'uniq_nebula_lens', name: 'Nebula Watcher Lens', kind: 'accessory', rarity: 'legendary', value: 38000, slot: 'ring', levelReq: 94, uniqueDropFrom: 'Nebula Eye', uniqueEffect: { id: 'astral_sight', name: 'Astral Sight', description: '+10% Accuracy, +8% Drop Rate & +5% Crit.' }, description: 'Living starlight iris that predicts every foe’s step.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.void, stats: { magicAttack: 26, rangedAttack: 22, attackBonus: 22 }, modifiers: { accuracyPct: 10, dropRatePct: 8, critChancePct: 5 } },
  { id: 'uniq_solar_spear', name: 'Dawnforged Sun-Spear', kind: 'weapon', rarity: 'mythic', value: 58000, slot: 'weapon', levelReq: 96, skillReq: 'attack', uniqueDropFrom: 'Solar Justicar', uniqueEffect: { id: 'solar_judgment', name: 'Solar Judgment', description: '+12% Melee DMG & +10% Boss DMG.' }, description: 'Gleaming celestial lance wielded by the Astral Justicars.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.gold, stats: { combatStyle: 'melee', attackBonus: 224, strengthBonus: 244, attackIntervalMs: 1880 }, modifiers: { meleeDamagePct: 12, bossDamagePct: 10 } },
  { id: 'uniq_aether_plume', name: 'Aether Phoenix Plume', kind: 'cape', rarity: 'mythic', value: 64000, slot: 'cape', levelReq: 96, uniqueDropFrom: 'Aether Phoenix', uniqueEffect: { id: 'starfire_rebirth', name: 'Starfire Grace', description: '+10% Food Healing, +8% All DMG & +5% Global XP.' }, description: 'Weightless golden tailfeather glowing with immortal starlight.', spriteKey: 'item_cape', spriteFilter: 'sepia(0.55) hue-rotate(15deg) saturate(2.4) brightness(1.25)', stats: { defenceBonus: 65, damageReduction: 6, maxHpBonus: 140 }, modifiers: { foodHealingPct: 10, damagePct: 8, globalXpPct: 5 } },

  // 6 ❖ PINNACLE ULTRA-UNIQUES (Sub-1% drop chance, permanently carry over Rebirth + Forge rank!)
  { id: 'pinnacle_worldeater_greataxe', name: 'Worldeater Cataclysm Axe', kind: 'weapon', rarity: 'mythic', value: 250000, slot: 'weapon', levelReq: 98, skillReq: 'attack', isPinnacle: true, uniqueDropFrom: 'Malakor, Ashen Worldeater', uniqueEffect: { id: 'worldeater_rend', name: 'Worldeater Rend', description: '❖ Pinnacle: Ignores 20% DR, +12% Boss DMG & keeps Forge rank across Rebirth.' }, description: '❖ Pinnacle Ultra-Unique (<1% drop). Molten obsidian greataxe forged in a dying core. CARRIES OVER REBIRTH.', spriteKey: 'item_axe', spriteFilter: 'sepia(0.6) hue-rotate(-35deg) saturate(3.4) brightness(1.24) drop-shadow(0 0 8px rgba(255,90,50,0.95))', stats: { combatStyle: 'melee', attackBonus: 298, strengthBonus: 350, attackIntervalMs: 1720 }, modifiers: { meleeDamagePct: 16, bossDamagePct: 12, critChancePct: 12, attackSpeedPct: 6, lifestealPct: 3 } },
  { id: 'pinnacle_ashen_heart', name: 'Heart of the Worldeater', kind: 'accessory', rarity: 'mythic', value: 220000, slot: 'amulet', levelReq: 98, isPinnacle: true, uniqueDropFrom: 'Malakor, Ashen Worldeater', uniqueEffect: { id: 'molten_aegis', name: 'Molten Aegis', description: '❖ Pinnacle: +4% Boss DR, +10% Max HP & keeps Forge rank across Rebirth.' }, description: '❖ Pinnacle Ultra-Unique (<1% drop). Still-beating volcanic core of Malakor. CARRIES OVER REBIRTH.', spriteKey: 'item_amulet', spriteFilter: 'sepia(0.6) hue-rotate(-35deg) saturate(3.4) brightness(1.26) drop-shadow(0 0 8px rgba(255,110,60,0.95))', stats: { attackBonus: 42, strengthBonus: 48, defenceBonus: 62, damageReduction: 6, maxHpBonus: 260, hazardResist: 50 }, modifiers: { maxHpPct: 10, damageReductionPct: 4, bossDamagePct: 8 } },
  { id: 'pinnacle_veil_longbow', name: 'Veilbreaker Eclipse Bow', kind: 'weapon', rarity: 'mythic', value: 250000, slot: 'weapon', levelReq: 98, skillReq: 'ranged', isPinnacle: true, uniqueDropFrom: 'Nyxara, Sovereign of the Veil', uniqueEffect: { id: 'veil_piercer', name: 'Veil Piercer', description: '❖ Pinnacle: +16% Ranged DMG, +8% ASPD & 18% chance for a 45% echo arrow. Rebirth-safe.' }, description: '❖ Pinnacle Ultra-Unique (<1% drop). Ethereal eclipse bow spun from Nyxara’s shadow wings. CARRIES OVER REBIRTH.', spriteKey: 'item_bow', spriteFilter: 'sepia(0.35) hue-rotate(248deg) saturate(3.5) brightness(1.28) drop-shadow(0 0 8px rgba(190,110,255,0.95))', stats: { combatStyle: 'ranged', rangedAttack: 304, rangedStrength: 290, attackIntervalMs: 1720 }, modifiers: { rangedDamagePct: 16, attackSpeedPct: 8, critChancePct: 12, bossDamagePct: 10 } },
  { id: 'pinnacle_eclipse_shroud', name: 'Shroud of the Veil Empress', kind: 'cape', rarity: 'mythic', value: 220000, slot: 'cape', levelReq: 98, isPinnacle: true, uniqueDropFrom: 'Nyxara, Sovereign of the Veil', uniqueEffect: { id: 'veiled_step', name: 'Veiled Step', description: '❖ Pinnacle: +14% Evasion, +8% Drop Rate & +10% Crit DMG. Rebirth-safe.' }, description: '❖ Pinnacle Ultra-Unique (<1% drop). Shimmering shadow mantle woven beyond the eclipse. CARRIES OVER REBIRTH.', spriteKey: 'item_cape', spriteFilter: 'sepia(0.35) hue-rotate(248deg) saturate(3.4) brightness(1.24) drop-shadow(0 0 8px rgba(190,110,255,0.95))', stats: { rangedAttack: 38, magicAttack: 38, attackBonus: 32, defenceBonus: 92, damageReduction: 7, maxHpBonus: 180, hazardResist: 40 }, modifiers: { evasionPct: 14, dropRatePct: 8, critDamagePct: 10, damagePct: 8 } },
  { id: 'pinnacle_chrono_scepter', name: 'Hourglass of Eternal Aeons', kind: 'weapon', rarity: 'mythic', value: 275000, slot: 'weapon', levelReq: 99, skillReq: 'magic', isPinnacle: true, uniqueDropFrom: 'Aurelion, Eternal Chronomancer', uniqueEffect: { id: 'chronos_haste', name: 'Chronos Haste', description: '❖ Pinnacle: -1.5s Special Cooldown, +18% Magic DMG & +15% Battle Surge gain. Rebirth-safe.' }, description: '❖ Pinnacle Ultra-Unique (<1% drop). Golden astrolabe scepter bending combat time. CARRIES OVER REBIRTH.', spriteKey: 'item_staff', spriteFilter: 'sepia(0.5) hue-rotate(15deg) saturate(3.2) brightness(1.32) drop-shadow(0 0 8px rgba(255,220,110,0.98))', stats: { combatStyle: 'magic', magicAttack: 332, magicDamagePct: 74, attackIntervalMs: 1700 }, modifiers: { magicDamagePct: 18, attackSpeedPct: 8, critChancePct: 12, bossDamagePct: 12 } },
  { id: 'pinnacle_crown_of_eternity', name: 'Crown of Eternal Aeons', kind: 'armor', rarity: 'mythic', value: 275000, slot: 'helm', levelReq: 99, isPinnacle: true, uniqueDropFrom: 'Aurelion, Eternal Chronomancer', uniqueEffect: { id: 'aeon_sovereign', name: 'Aeon Sovereign', description: '❖ Pinnacle: +1 Sovereign Seal per Boss Contract, +12% All DMG & +5% Global XP. Rebirth-safe.' }, description: '❖ Pinnacle Ultra-Unique (<1% drop). Radiant astrolabe diadem of Aurelion. CARRIES OVER REBIRTH.', spriteKey: 'item_helm_war', spriteFilter: 'sepia(0.5) hue-rotate(15deg) saturate(3.2) brightness(1.32) drop-shadow(0 0 8px rgba(255,220,110,0.98))', stats: { attackBonus: 56, strengthBonus: 56, rangedAttack: 56, rangedStrength: 44, magicAttack: 56, defenceBonus: 170, damageReduction: 12, maxHpBonus: 280, hazardResist: 55 }, modifiers: { damagePct: 12, globalXpPct: 5, dropRatePct: 8, damageReductionPct: 4 } },
];

// 33 New Zone Monster Uniques (v2.4 Expansion — 100 total unique enemies!)
const V24_NEW_ITEMS: ItemDef[] = [
  // Whispering Woods (+5)
  { id: 'uniq_beetle_carapace', name: 'Mossback Shell Shield', kind: 'armor', rarity: 'common', value: 380, slot: 'offhand', levelReq: 4, skillReq: 'defence', uniqueDropFrom: 'Mossback Beetle', uniqueEffect: { id: 'moss_bark', name: 'Moss Bark', description: '+2% Damage Reduction & +25 Max HP.' }, description: 'Hardened mossy carapace pried from a Mossback Beetle.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.emerald, stats: { defenceBonus: 12, damageReduction: 2, maxHpBonus: 25 }, modifiers: { damageReductionPct: 2 } },
  { id: 'uniq_bracken_bow', name: 'Bracken Twig Shortbow', kind: 'weapon', rarity: 'common', value: 640, slot: 'weapon', levelReq: 8, skillReq: 'ranged', uniqueDropFrom: 'Bracken Stalker', uniqueEffect: { id: 'thorn_barb', name: 'Thorn Barb', description: '+5% Ranged DMG & +3% Crit Chance.' }, description: 'Thorny woodland bow carved by a Bracken Stalker.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.emerald, stats: { combatStyle: 'ranged', rangedAttack: 18, rangedStrength: 20, attackIntervalMs: 2150 }, modifiers: { rangedDamagePct: 5, critChancePct: 3 } },
  { id: 'uniq_toadstool_cap', name: 'Sporecap Hood', kind: 'armor', rarity: 'uncommon', value: 920, slot: 'helm', levelReq: 12, skillReq: 'magic', uniqueDropFrom: 'Bog Toadstool', uniqueEffect: { id: 'toxic_spore', name: 'Toxic Spore', description: '+5% Magic DMG & +10% Hazard Resist.' }, description: 'Luminescent lime mushroom cap humming with spores.', spriteKey: 'item_wizard_hat', spriteFilter: T_FILTERS.emerald, stats: { magicAttack: 14, magicDamagePct: 5, defenceBonus: 14, hazardResist: 10 }, modifiers: { magicDamagePct: 5 } },
  { id: 'uniq_gnarled_maul', name: 'Heartwood Greatclub', kind: 'weapon', rarity: 'uncommon', value: 1550, slot: 'weapon', levelReq: 17, skillReq: 'attack', uniqueDropFrom: 'Gnarled Treant', uniqueEffect: { id: 'root_crush', name: 'Root Crush', description: '+6% Melee DMG & +30 Max HP.' }, description: 'Iron-hard living timber swung by a Gnarled Treant.', spriteKey: 'item_axe', spriteFilter: T_FILTERS.copper, stats: { combatStyle: 'melee', attackBonus: 28, strengthBonus: 34, attackIntervalMs: 2300 }, modifiers: { meleeDamagePct: 6, maxHpFlat: 30 } },
  { id: 'uniq_sylvan_lantern', name: 'Sylvan Spirit Lantern', kind: 'accessory', rarity: 'uncommon', value: 2100, slot: 'amulet', levelReq: 22, uniqueDropFrom: 'Sylvan Wisp', uniqueEffect: { id: 'forest_grace', name: 'Forest Grace', description: '+4% Global XP & +5% Drop Rate.' }, description: 'Floating forest lantern trapped inside emerald glass.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.emerald, stats: { magicAttack: 12, maxHpBonus: 35 }, modifiers: { globalXpPct: 4, dropRatePct: 5 } },
  // Sunken Bone Crypts (+5)
  { id: 'uniq_rat_fang_ring', name: 'Plaguerat Tooth Band', kind: 'accessory', rarity: 'uncommon', value: 2350, slot: 'ring', levelReq: 26, uniqueDropFrom: 'Crypt Rat Swarm', uniqueEffect: { id: 'vermin_bite', name: 'Vermin Bite', description: '+4% Attack Speed & +3% Crit Chance.' }, description: 'Chipped ivory ring forged from crypt rat fangs.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.emerald, stats: { attackBonus: 8, rangedAttack: 8 }, modifiers: { attackSpeedPct: 4, critChancePct: 3 } },
  { id: 'uniq_robber_crossbow', name: 'Lantern-Sight Crossbow', kind: 'weapon', rarity: 'rare', value: 4200, slot: 'weapon', levelReq: 38, skillReq: 'ranged', uniqueDropFrom: 'Grave Robber', uniqueEffect: { id: 'pillager_eye', name: 'Pillager Eye', description: '+8% Gold & +6% Ranged DMG.' }, description: 'Rusted tomb-raider crossbow balanced with bone weights.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.iron, stats: { combatStyle: 'ranged', rangedAttack: 66, rangedStrength: 72, attackIntervalMs: 2050 }, modifiers: { goldPct: 8, rangedDamagePct: 6 } },
  { id: 'uniq_ossuary_collar', name: 'Houndmaster Iron Collar', kind: 'accessory', rarity: 'rare', value: 4800, slot: 'amulet', levelReq: 42, uniqueDropFrom: 'Ossuary Hound', uniqueEffect: { id: 'pack_instinct', name: 'Pack Instinct', description: '+6% Melee DMG & +2% Pet Chance.' }, description: 'Spiked burial iron collar radiating spectral chill.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.steel, stats: { attackBonus: 14, strengthBonus: 16, defenceBonus: 14 }, modifiers: { meleeDamagePct: 6, petChancePct: 2 } },
  { id: 'uniq_executioner_axe', name: 'Catacomb Headsman Axe', kind: 'weapon', rarity: 'rare', value: 5900, slot: 'weapon', levelReq: 46, skillReq: 'attack', uniqueDropFrom: 'Catacomb Executioner', uniqueEffect: { id: 'sever_blow', name: 'Sever Blow', description: '+8% Melee DMG & +8% Crit DMG.' }, description: 'Heavy green-runed halberd of an undead executioner.', spriteKey: 'item_axe', spriteFilter: T_FILTERS.steel, stats: { combatStyle: 'melee', attackBonus: 82, strengthBonus: 92, attackIntervalMs: 2250 }, modifiers: { meleeDamagePct: 8, critDamagePct: 8 } },
  { id: 'uniq_plague_censer', name: 'Acolyte Plague Censer', kind: 'weapon', rarity: 'rare', value: 6400, slot: 'weapon', levelReq: 49, skillReq: 'magic', uniqueDropFrom: 'Plague Acolyte', uniqueEffect: { id: 'blight_cloud', name: 'Blight Cloud', description: '+8% Magic DMG & +2% Lifesteal.' }, description: 'Smoking brass staff swung by a masked plague priest.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.emerald, stats: { combatStyle: 'magic', magicAttack: 88, magicDamagePct: 24, attackIntervalMs: 2200 }, modifiers: { magicDamagePct: 8, lifestealPct: 2 } },
  // Ashen Citadel (+5)
  { id: 'uniq_gargoyle_wings', name: 'Smolderstone Mantle', kind: 'cape', rarity: 'epic', value: 9200, slot: 'cape', levelReq: 53, uniqueDropFrom: 'Smolder Gargoyle', uniqueEffect: { id: 'stone_skin', name: 'Stone Skin', description: '+4% DR & +20% Hazard Resist.' }, description: 'Cracked volcanic cape laced with faint magma veins.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.obsidian, stats: { defenceBonus: 36, damageReduction: 5, hazardResist: 20 }, modifiers: { damageReductionPct: 4 } },
  { id: 'uniq_ember_lance', name: 'Cinderheart Warlance', kind: 'weapon', rarity: 'epic', value: 11200, slot: 'weapon', levelReq: 58, skillReq: 'ranged', uniqueDropFrom: 'Ember Lancer', uniqueEffect: { id: 'sear_pierce', name: 'Sear Pierce', description: '+9% Ranged DMG & +5% Crit Chance.' }, description: 'Blazing obsidian throwing-lance forged inside the Citadel.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.dragon, stats: { combatStyle: 'ranged', rangedAttack: 108, rangedStrength: 116, attackIntervalMs: 1960 }, modifiers: { rangedDamagePct: 9, critChancePct: 5 } },
  { id: 'uniq_witch_orb', name: 'Cinder Witch Focus', kind: 'armor', rarity: 'epic', value: 12800, slot: 'offhand', levelReq: 62, skillReq: 'magic', uniqueDropFrom: 'Cinder Witch', uniqueEffect: { id: 'hearth_flame', name: 'Hearth Flame', description: '+10% Magic DMG & +6% Burn Crit DMG.' }, description: 'Swirling orb of trapped volcanic fire.', spriteKey: 'item_gem', spriteFilter: T_FILTERS.dragon, stats: { magicAttack: 48, magicDamagePct: 16, defenceBonus: 24 }, modifiers: { magicDamagePct: 10, critDamagePct: 6 } },
  { id: 'uniq_slag_hammer', name: 'Furnace Titan Hammer', kind: 'weapon', rarity: 'epic', value: 14600, slot: 'weapon', levelReq: 67, skillReq: 'attack', uniqueDropFrom: 'Slag Juggernaut', uniqueEffect: { id: 'molten_crush', name: 'Molten Crush', description: '+10% Melee DMG & +60 Max HP.' }, description: 'Dripping molten-iron maul ripped from a Slag Juggernaut.', spriteKey: 'item_axe', spriteFilter: T_FILTERS.dragonite, stats: { combatStyle: 'melee', attackBonus: 122, strengthBonus: 140, attackIntervalMs: 2250 }, modifiers: { meleeDamagePct: 10, maxHpFlat: 60 } },
  { id: 'uniq_zealot_brazier', name: 'Pyre Zealot Brazier', kind: 'weapon', rarity: 'epic', value: 16200, slot: 'weapon', levelReq: 71, skillReq: 'magic', uniqueDropFrom: 'Pyre Zealot', uniqueEffect: { id: 'pyre_vow', name: 'Pyre Vow', description: '-10% Blessing Drain & +10% Magic DMG.' }, description: 'Gilded ashwood brazier burning with sacred embers.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.gold, stats: { combatStyle: 'magic', magicAttack: 136, magicDamagePct: 36, attackIntervalMs: 2100 }, modifiers: { prayerCostReductionPct: 10, magicDamagePct: 10 } },
  // Dreadspire Ridge (+6)
  { id: 'uniq_yeti_pelt', name: 'Frostfang Yeti Hide', kind: 'armor', rarity: 'epic', value: 17800, slot: 'body', levelReq: 74, skillReq: 'defence', uniqueDropFrom: 'Frostfang Yeti', uniqueEffect: { id: 'winter_coat', name: 'Winter Coat', description: '+30% Hazard Resist & +8% Max HP.' }, description: 'Thick frosted pelt built for Dreadspire blizzards.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.mithril, stats: { defenceBonus: 112, damageReduction: 9, maxHpBonus: 130, hazardResist: 30 }, modifiers: { maxHpPct: 8 } },
  { id: 'uniq_rime_bow', name: 'Rimecrystal Recurve', kind: 'weapon', rarity: 'epic', value: 19400, slot: 'weapon', levelReq: 77, skillReq: 'ranged', uniqueDropFrom: 'Rime Stalker', uniqueEffect: { id: 'frost_shot', name: 'Frost Shot', description: '+10% Ranged DMG & +6% Attack Speed.' }, description: 'Crystalline glacial bow that never loosens its draw.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.runite, stats: { combatStyle: 'ranged', rangedAttack: 146, rangedStrength: 158, attackIntervalMs: 1880 }, modifiers: { rangedDamagePct: 10, attackSpeedPct: 6 } },
  { id: 'uniq_griffin_feather', name: 'Stormpeak Talon Cape', kind: 'cape', rarity: 'legendary', value: 21800, slot: 'cape', levelReq: 80, uniqueDropFrom: 'Stormpeak Griffin', uniqueEffect: { id: 'gale_glide', name: 'Gale Glide', description: '+8% Evasion & +6% Attack Speed.' }, description: 'Lightning-charged slate mantle of mountain feathers.', spriteKey: 'item_cape', spriteFilter: T_FILTERS.mithril, stats: { rangedAttack: 24, defenceBonus: 48, damageReduction: 4 }, modifiers: { evasionPct: 8, attackSpeedPct: 6 } },
  { id: 'uniq_weaver_crown', name: 'Glacier Weaver Circlet', kind: 'armor', rarity: 'legendary', value: 24600, slot: 'helm', levelReq: 83, skillReq: 'magic', uniqueDropFrom: 'Glacier Weaver', uniqueEffect: { id: 'cryo_focus', name: 'Cryo Focus', description: '+10% Magic DMG & +6% Crit Chance.' }, description: 'Floating ice-crystal diadem pulsing with quiet frost.', spriteKey: 'item_circlet', spriteFilter: T_FILTERS.runite, stats: { magicAttack: 42, magicDamagePct: 14, defenceBonus: 58, damageReduction: 6 }, modifiers: { magicDamagePct: 10, critChancePct: 6 } },
  { id: 'uniq_crag_scale', name: 'Crag Wyrm Greatshield', kind: 'armor', rarity: 'legendary', value: 27400, slot: 'offhand', levelReq: 87, skillReq: 'defence', uniqueDropFrom: 'Crag Wyrm', uniqueEffect: { id: 'granite_ward', name: 'Granite Ward', description: '+5% Damage Reduction & +100 Max HP.' }, description: 'Jagged slate drake shield warming with inner magma.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.obsidian, stats: { defenceBonus: 138, damageReduction: 12, maxHpBonus: 140 }, modifiers: { damageReductionPct: 5, maxHpFlat: 100 } },
  { id: 'uniq_harbinger_halberd', name: 'Dread Harbinger Halberd', kind: 'weapon', rarity: 'legendary', value: 30200, slot: 'weapon', levelReq: 91, skillReq: 'attack', uniqueDropFrom: 'Dread Harbinger', uniqueEffect: { id: 'death_toll', name: 'Death Toll', description: '+11% Melee DMG & +8% Boss DMG.' }, description: 'Frost-bone herald polearm echoing with battle chimes.', spriteKey: 'item_axe', spriteFilter: T_FILTERS.void, stats: { combatStyle: 'melee', attackBonus: 186, strengthBonus: 204, attackIntervalMs: 2020 }, modifiers: { meleeDamagePct: 11, bossDamagePct: 8 } },
  // Shattered Void (+6)
  { id: 'uniq_leech_ring', name: 'Rift Leech Coil', kind: 'accessory', rarity: 'legendary', value: 32800, slot: 'ring', levelReq: 93, uniqueDropFrom: 'Rift Leech', uniqueEffect: { id: 'void_siphon', name: 'Void Siphon', description: '+4% Lifesteal & +8% Magic DMG.' }, description: 'Violet lamprey ring that drinks stray astral energy.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.void, stats: { magicAttack: 24, maxHpBonus: 80 }, modifiers: { lifestealPct: 4, magicDamagePct: 8 } },
  { id: 'uniq_null_blades', name: 'Nullstalker Edgebow', kind: 'weapon', rarity: 'legendary', value: 35600, slot: 'weapon', levelReq: 96, skillReq: 'ranged', uniqueDropFrom: 'Null Stalker', uniqueEffect: { id: 'shadow_tempo', name: 'Shadow Tempo', description: '+10% Ranged DMG & +8% Attack Speed.' }, description: 'Featherlight void-energy weapon favored by Null Stalkers.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.void, stats: { combatStyle: 'ranged', rangedAttack: 212, rangedStrength: 228, attackIntervalMs: 1780 }, modifiers: { rangedDamagePct: 10, attackSpeedPct: 8 } },
  { id: 'uniq_entropy_mask', name: 'Entropy Shade Visage', kind: 'armor', rarity: 'legendary', value: 38400, slot: 'helm', levelReq: 98, skillReq: 'magic', uniqueDropFrom: 'Entropy Shade', uniqueEffect: { id: 'void_orbit', name: 'Void Orbit', description: '+12% Magic DMG & +8% Crit Chance.' }, description: 'Cracked obsidian mask orbited by dark rift motes.', spriteKey: 'item_helm_war', spriteFilter: T_FILTERS.void, stats: { magicAttack: 52, magicDamagePct: 18, defenceBonus: 88, damageReduction: 8 }, modifiers: { magicDamagePct: 12, critChancePct: 8 } },
  { id: 'uniq_ravager_claws', name: 'Abyssal Ravager Blade', kind: 'weapon', rarity: 'mythic', value: 44000, slot: 'weapon', levelReq: 98, skillReq: 'attack', uniqueDropFrom: 'Abyssal Ravager', uniqueEffect: { id: 'savage_rift', name: 'Savage Rift', description: '+12% Melee DMG & +8% Crit Chance.' }, description: 'Carapace-forged curved blade dripping void ichor.', spriteKey: 'item_sword', spriteFilter: T_FILTERS.void, stats: { combatStyle: 'melee', attackBonus: 214, strengthBonus: 236, attackIntervalMs: 1880 }, modifiers: { meleeDamagePct: 12, critChancePct: 8 } },
  { id: 'uniq_marauder_xbow', name: 'Void Corsair Arbalest', kind: 'weapon', rarity: 'mythic', value: 47200, slot: 'weapon', levelReq: 98, skillReq: 'ranged', uniqueDropFrom: 'Void Marauder', uniqueEffect: { id: 'star_bolt', name: 'Star Bolt', description: '+12% Ranged DMG & +10% Gold.' }, description: 'Repeating cosmic crossbow carried by void privateers.', spriteKey: 'item_bow', spriteFilter: 'hue-rotate(255deg) saturate(2.2) brightness(1.2)', stats: { combatStyle: 'ranged', rangedAttack: 222, rangedStrength: 242, attackIntervalMs: 1760 }, modifiers: { rangedDamagePct: 12, goldPct: 10 } },
  { id: 'uniq_singularity_plate', name: 'Singularity Aegis Plate', kind: 'armor', rarity: 'mythic', value: 51000, slot: 'body', levelReq: 98, skillReq: 'defence', uniqueDropFrom: 'Singularity Knight', uniqueEffect: { id: 'event_horizon', name: 'Event Horizon', description: '+5% DR, +10% All DMG & +160 Max HP.' }, description: 'Obsidian warplate housing a miniature violet star.', spriteKey: 'item_plate', spriteFilter: T_FILTERS.void, stats: { attackBonus: 34, strengthBonus: 38, defenceBonus: 214, damageReduction: 16, maxHpBonus: 260, hazardResist: 40 }, modifiers: { damageReductionPct: 5, damagePct: 10 } },
  // Astral Sanctum (+6)
  { id: 'uniq_starlight_core', name: 'Starlight Construct Core', kind: 'accessory', rarity: 'mythic', value: 54000, slot: 'amulet', levelReq: 98, uniqueDropFrom: 'Starlight Construct', uniqueEffect: { id: 'gilded_pulse', name: 'Gilded Pulse', description: '+8% All DMG, +6% DR & +5% Global XP.' }, description: 'Spinning cyan star-core ringed with gilded bronze.', spriteKey: 'item_amulet', spriteFilter: T_FILTERS.celestial, stats: { attackBonus: 28, rangedAttack: 28, magicAttack: 28, defenceBonus: 48, damageReduction: 5 }, modifiers: { damagePct: 8, damageReductionPct: 6, globalXpPct: 5 } },
  { id: 'uniq_comet_bow', name: 'Cometfall Starbow', kind: 'weapon', rarity: 'mythic', value: 58000, slot: 'weapon', levelReq: 98, skillReq: 'ranged', uniqueDropFrom: 'Comet Archer', uniqueEffect: { id: 'meteor_shaft', name: 'Meteor Shaft', description: '+14% Ranged DMG & +10% Attack Speed.' }, description: 'Radiant bronze warbow firing twin blue-gold comets.', spriteKey: 'item_bow', spriteFilter: T_FILTERS.celestial, stats: { combatStyle: 'ranged', rangedAttack: 238, rangedStrength: 256, attackIntervalMs: 1700 }, modifiers: { rangedDamagePct: 14, attackSpeedPct: 10 } },
  { id: 'uniq_oracle_astrolabe', name: 'Nebula Oracle Astrolabe', kind: 'armor', rarity: 'mythic', value: 60500, slot: 'offhand', levelReq: 98, skillReq: 'magic', uniqueDropFrom: 'Nebula Oracle', uniqueEffect: { id: 'star_chart', name: 'Star Chart', description: '+14% Magic DMG, +8% Drop Rate & +5% XP.' }, description: 'Rotating golden astrolabe mapping forgotten constellations.', spriteKey: 'item_rune', spriteFilter: T_FILTERS.celestial, stats: { magicAttack: 74, magicDamagePct: 24, defenceBonus: 42 }, modifiers: { magicDamagePct: 14, dropRatePct: 8, globalXpPct: 5 } },
  { id: 'uniq_seraph_spear', name: 'Radiant Seraph Lance', kind: 'weapon', rarity: 'mythic', value: 65000, slot: 'weapon', levelReq: 99, skillReq: 'magic', uniqueDropFrom: 'Radiant Seraph', uniqueEffect: { id: 'halo_burn', name: 'Halo Burn', description: '+14% Magic DMG & +10% Boss DMG.' }, description: 'Six-winged angel’s burning spear of dawnlight.', spriteKey: 'item_staff', spriteFilter: T_FILTERS.gold, stats: { combatStyle: 'magic', magicAttack: 242, magicDamagePct: 52, attackIntervalMs: 1820 }, modifiers: { magicDamagePct: 14, bossDamagePct: 10 } },
  { id: 'uniq_eclipse_shield', name: 'Eclipse Tower Bulwark', kind: 'armor', rarity: 'mythic', value: 68500, slot: 'offhand', levelReq: 99, skillReq: 'defence', uniqueDropFrom: 'Eclipse Sentinel', uniqueEffect: { id: 'sun_moon_ward', name: 'Sun & Moon Ward', description: '+6% DR, +12% Boss DMG & +200 Max HP.' }, description: 'Towering obsidian-and-gold shield of the astral gates.', spriteKey: 'item_shield', spriteFilter: T_FILTERS.celestial, stats: { attackBonus: 36, strengthBonus: 38, defenceBonus: 198, damageReduction: 15, maxHpBonus: 240, hazardResist: 50 }, modifiers: { damageReductionPct: 6, bossDamagePct: 12 } },
  { id: 'uniq_astral_dragon_ring', name: 'Astral Dragon Signet', kind: 'accessory', rarity: 'mythic', value: 72000, slot: 'ring', levelReq: 99, uniqueDropFrom: 'Astral Dragon', uniqueEffect: { id: 'cosmic_scale', name: 'Cosmic Scale', description: '+14% All DMG, +8% Crit & +6% Global XP.' }, description: 'Star-studded drake band etched with nebula runes.', spriteKey: 'item_ring', spriteFilter: T_FILTERS.celestial, stats: { attackBonus: 38, rangedAttack: 38, magicAttack: 38, maxHpBonus: 180 }, modifiers: { damagePct: 14, critChancePct: 8, globalXpPct: 6 } },
];

for (const it of V24_NEW_ITEMS) {
  if (!ITEM_LIST.some((e) => e.id === it.id)) ITEM_LIST.push(it);
}

for (const it of V21_NEW_ITEMS) {
  if (!ITEM_LIST.some((e) => e.id === it.id)) ITEM_LIST.push(it);
}

export function isShinyItemId(itemId: string): boolean {
  return itemId.startsWith('shiny_');
}

export function isEternalItemId(itemId: string): boolean {
  return itemId.startsWith('eternal_');
}

export function isPinnacleItemId(itemId: string): boolean {
  return Boolean(ITEMS[itemId]?.isPinnacle || itemId.startsWith('pinnacle_'));
}

export function isRebirthKeptItemId(itemId: string): boolean {
  return isEternalItemId(itemId) || isPinnacleItemId(itemId);
}

export function getBaseItemId(itemId: string): string {
  if (itemId.startsWith('eternal_')) return itemId.slice(8);
  if (itemId.startsWith('shiny_')) return itemId.slice(6);
  return itemId;
}

export function toShinyId(itemId: string): string {
  const base = getBaseItemId(itemId);
  return `shiny_${base}`;
}

export function toEternalId(itemId: string): string {
  const base = getBaseItemId(itemId);
  return `eternal_${base}`;
}

export function canBeShiny(item?: ItemDef): boolean {
  return Boolean(item && item.slot && item.kind !== 'potion' && !item.isShiny && !item.isEternal && !item.isPinnacle);
}

export function canBeEternal(item?: ItemDef): boolean {
  return canBeShiny(item);
}

function boostNum(n: number | undefined, mult = 1.2, minAdd = 1): number | undefined {
  if (!n) return n;
  return Math.max(n + minAdd, Math.round(n * mult));
}

function makeShinyVariant(base: ItemDef): ItemDef {
  const s = base.stats;
  const shinyStats = s
    ? {
        ...s,
        attackBonus: boostNum(s.attackBonus),
        strengthBonus: boostNum(s.strengthBonus),
        defenceBonus: boostNum(s.defenceBonus),
        rangedAttack: boostNum(s.rangedAttack),
        rangedStrength: boostNum(s.rangedStrength),
        magicAttack: boostNum(s.magicAttack),
        magicDamagePct: boostNum(s.magicDamagePct),
        damageReduction: boostNum(s.damageReduction),
        maxHpBonus: boostNum(s.maxHpBonus),
        toolSpeedPct: boostNum(s.toolSpeedPct),
        toolYieldPct: boostNum(s.toolYieldPct),
        prayerBonus: boostNum(s.prayerBonus),
        hazardResist: boostNum(s.hazardResist),
        attackIntervalMs: s.attackIntervalMs ? Math.max(1000, Math.round(s.attackIntervalMs * 0.94)) : undefined,
      }
    : undefined;

  const scaleModMap = (
    map: Partial<Record<string, number>> | undefined,
    mult: number,
    minAdd: number,
  ): Partial<Record<string, number>> | undefined => {
    if (!map) return undefined;
    const out: Partial<Record<string, number>> = {};
    for (const [sk, val] of Object.entries(map)) {
      if (typeof val === 'number' && val !== 0) {
        out[sk] = Math.max(val + minAdd, Math.round(val * mult));
      }
    }
    return out;
  };

  const shinyMods = base.modifiers ? { ...base.modifiers } : undefined;
  if (shinyMods) {
    for (const k of Object.keys(shinyMods) as Array<keyof typeof shinyMods>) {
      const v = shinyMods[k];
      if (typeof v === 'number') {
        (shinyMods as Record<string, number>)[k] = Math.max(v + 1, Math.round(v * 1.2));
      }
    }
    if (base.modifiers?.skillXpPct) shinyMods.skillXpPct = scaleModMap(base.modifiers.skillXpPct, 1.2, 1);
    if (base.modifiers?.skillDoublingPct) shinyMods.skillDoublingPct = scaleModMap(base.modifiers.skillDoublingPct, 1.2, 1);
    if (base.modifiers?.skillMasterworkPct) shinyMods.skillMasterworkPct = scaleModMap(base.modifiers.skillMasterworkPct, 1.2, 1);
    if (base.modifiers?.skillIntervalReductionPct) shinyMods.skillIntervalReductionPct = scaleModMap(base.modifiers.skillIntervalReductionPct, 1.2, 1);
  }

  return {
    ...base,
    id: `shiny_${base.id}`,
    name: `Emberforged ${base.name}`,
    value: Math.round(base.value * 2.5),
    isShiny: true,
    baseItemId: base.id,
    setId: base.setId, // Same setId = 100% compatible with non-shiny set bonuses!
    spriteFilter: `${base.spriteFilter && base.spriteFilter !== 'none' ? base.spriteFilter + ' ' : ''}brightness(1.22) saturate(1.38) drop-shadow(0 0 6px rgba(255,220,120,0.85))`,
    description: `✨ Emberforged variant (+20% stats, shares set bonuses). ${base.description}`,
    stats: shinyStats,
    modifiers: shinyMods,
  };
}

function makeEternalVariant(base: ItemDef): ItemDef {
  const s = base.stats;
  const eternalStats = s
    ? {
        ...s,
        attackBonus: boostNum(s.attackBonus, 1.4, 2),
        strengthBonus: boostNum(s.strengthBonus, 1.4, 2),
        defenceBonus: boostNum(s.defenceBonus, 1.4, 2),
        rangedAttack: boostNum(s.rangedAttack, 1.4, 2),
        rangedStrength: boostNum(s.rangedStrength, 1.4, 2),
        magicAttack: boostNum(s.magicAttack, 1.4, 2),
        magicDamagePct: boostNum(s.magicDamagePct, 1.4, 2),
        damageReduction: boostNum(s.damageReduction, 1.4, 2),
        maxHpBonus: boostNum(s.maxHpBonus, 1.4, 5),
        toolSpeedPct: boostNum(s.toolSpeedPct, 1.4, 3),
        toolYieldPct: boostNum(s.toolYieldPct, 1.4, 2),
        prayerBonus: boostNum(s.prayerBonus, 1.4, 2),
        hazardResist: boostNum(s.hazardResist, 1.4, 3),
        attackIntervalMs: s.attackIntervalMs ? Math.max(950, Math.round(s.attackIntervalMs * 0.9)) : undefined,
      }
    : undefined;

  const scaleModMap = (
    map: Partial<Record<string, number>> | undefined,
    mult: number,
    minAdd: number,
  ): Partial<Record<string, number>> | undefined => {
    if (!map) return undefined;
    const out: Partial<Record<string, number>> = {};
    for (const [sk, val] of Object.entries(map)) {
      if (typeof val === 'number' && val !== 0) {
        out[sk] = Math.max(val + minAdd, Math.round(val * mult));
      }
    }
    return out;
  };

  const eternalMods = base.modifiers ? { ...base.modifiers } : undefined;
  if (eternalMods) {
    for (const k of Object.keys(eternalMods) as Array<keyof typeof eternalMods>) {
      const v = eternalMods[k];
      if (typeof v === 'number') {
        (eternalMods as Record<string, number>)[k] = Math.max(v + 2, Math.round(v * 1.4));
      }
    }
    if (base.modifiers?.skillXpPct) eternalMods.skillXpPct = scaleModMap(base.modifiers.skillXpPct, 1.4, 2);
    if (base.modifiers?.skillDoublingPct) eternalMods.skillDoublingPct = scaleModMap(base.modifiers.skillDoublingPct, 1.4, 2);
    if (base.modifiers?.skillMasterworkPct) eternalMods.skillMasterworkPct = scaleModMap(base.modifiers.skillMasterworkPct, 1.4, 2);
    if (base.modifiers?.skillIntervalReductionPct) eternalMods.skillIntervalReductionPct = scaleModMap(base.modifiers.skillIntervalReductionPct, 1.4, 2);
  }

  return {
    ...base,
    id: `eternal_${base.id}`,
    name: `Eternal ${base.name}`,
    value: Math.round(base.value * 6),
    isEternal: true,
    baseItemId: base.id,
    setId: base.setId, // Same setId = 100% compatible with Normal & Shiny set bonuses!
    spriteFilter: `${base.spriteFilter && base.spriteFilter !== 'none' ? base.spriteFilter + ' ' : ''}brightness(1.28) saturate(1.52) drop-shadow(0 0 8px rgba(102,240,255,0.92))`,
    description: `∞ Eternal artifact (+40% stats, shares set bonuses & CARRIES OVER REBIRTH). ${base.description}`,
    stats: eternalStats,
    modifiers: eternalMods,
  };
}

// Dynamically solve Cultivating seed unlocks using parallel multi-plot XP/sec simulation (2 plots per crop type)
export const CULTIVATING_PROGRESSION_REPORT = applyDynamicCultivatingSeedUnlocks(ITEM_LIST);

const ITEMS_MAP: Record<string, ItemDef> = {};
for (const item of ITEM_LIST) {
  ITEMS_MAP[item.id] = item;
  if (canBeShiny(item)) {
    const shiny = makeShinyVariant(item);
    ITEMS_MAP[shiny.id] = shiny;
    const eternal = makeEternalVariant(item);
    ITEMS_MAP[eternal.id] = eternal;
  }
}

export const ITEMS: Record<string, ItemDef> = ITEMS_MAP;
export const ALL_ITEMS: ItemDef[] = ITEM_LIST;
export const UNIQUE_DROP_ITEMS: ItemDef[] = ITEM_LIST.filter((i) => Boolean(i.uniqueDropFrom));
export const PINNACLE_ITEMS: ItemDef[] = ITEM_LIST.filter((i) => Boolean(i.isPinnacle));

export function getEquippedSetCounts(loadout: EquipmentLoadout): Partial<Record<ArmorSetId, number>> {
  const bySet: Partial<Record<ArmorSetId, Set<string>>> = {};
  for (const itemId of Object.values(loadout)) {
    if (!itemId) continue;
    const item = ITEMS[itemId];
    if (!item || !item.setId) continue;
    if (!bySet[item.setId]) bySet[item.setId] = new Set<string>();
    bySet[item.setId]!.add(getBaseItemId(itemId));
  }
  const counts: Partial<Record<ArmorSetId, number>> = {};
  for (const [sid, set] of Object.entries(bySet) as Array<[ArmorSetId, Set<string>]>) {
    counts[sid] = set.size;
  }
  return counts;
}
