import { isBeastcraftUnlocked } from './beastcraft';
import { WORLD_BOSSES_BY_ID } from './combat';
import { ITEMS } from './items';
import { getMaxTotalSlotEmpowerRanks } from './slotEmpower';
import type {
  AchievementDef,
  CharacterOriginDef,
  CharacterOriginId,
  FactionDef,
  FactionId,
  FactionOrderKind,
  FactionOrderState,
  GameState,
  HairStyleId,
  ModifierBundle,
  PetDef,
  QuestDef,
  RebirthTalentDef,
  RoyalTreasuryOfferDef,
  ShopUpgradeDef,
  SkillId,
  WorldEventDef,
} from '../types/game';

// ============ CHARACTER CREATOR DATA (Purely Cosmetic — No Class Stat Bias!) ============
export const DEFAULT_STARTER_KIT = {
  gold: 300,
  weapon: 'bronze_sword',
  items: [
    { itemId: 'bronze_sword', qty: 1 },
    { itemId: 'oak_bow', qty: 1 },
    { itemId: 'apprentice_staff', qty: 1 },
    { itemId: 'food_trout', qty: 20 },
    { itemId: 'log_oak', qty: 10 },
    { itemId: 'seed_turnip', qty: 3 },
    { itemId: 'seed_moonleaf', qty: 2 },
    { itemId: 'chest_wood', qty: 1 },
  ],
};

export const CHARACTER_ORIGINS: Record<CharacterOriginId, CharacterOriginDef> = {
  ironclad: {
    id: 'ironclad',
    name: 'Adventurer',
    title: 'Champion of Thornkeep',
    description: 'Every champion enters Thornkeep on equal footing and may freely master Melee, Ranged, Magic, and all 23 skills.',
    bonusLabel: 'Purely cosmetic portrait — no class stat bias',
    accentColor: '#d4a84f',
    previewWeapon: 'bronze_sword',
    previewBody: 'iron_body',
    previewHelm: 'iron_helm',
    previewOffhand: null,
    starterItems: DEFAULT_STARTER_KIT.items,
    starterGold: DEFAULT_STARTER_KIT.gold,
    modifiers: {},
  },
  grovestalker: {
    id: 'grovestalker',
    name: 'Adventurer',
    title: 'Champion of Thornkeep',
    description: 'Every champion enters Thornkeep on equal footing and may freely master Melee, Ranged, Magic, and all 23 skills.',
    bonusLabel: 'Purely cosmetic portrait — no class stat bias',
    accentColor: '#34c27d',
    previewWeapon: 'bronze_sword',
    previewBody: 'shadow_body',
    previewHelm: 'shadow_helm',
    previewOffhand: null,
    starterItems: DEFAULT_STARTER_KIT.items,
    starterGold: DEFAULT_STARTER_KIT.gold,
    modifiers: {},
  },
  riftscholar: {
    id: 'riftscholar',
    name: 'Adventurer',
    title: 'Champion of Thornkeep',
    description: 'Every champion enters Thornkeep on equal footing and may freely master Melee, Ranged, Magic, and all 23 skills.',
    bonusLabel: 'Purely cosmetic portrait — no class stat bias',
    accentColor: '#9564ed',
    previewWeapon: 'bronze_sword',
    previewBody: 'astral_body',
    previewHelm: 'astral_helm',
    previewOffhand: null,
    starterItems: DEFAULT_STARTER_KIT.items,
    starterGold: DEFAULT_STARTER_KIT.gold,
    modifiers: {},
  },
  nomad: {
    id: 'nomad',
    name: 'Adventurer',
    title: 'Champion of Thornkeep',
    description: 'Every champion enters Thornkeep on equal footing and may freely master Melee, Ranged, Magic, and all 23 skills.',
    bonusLabel: 'Purely cosmetic portrait — no class stat bias',
    accentColor: '#d4a84f',
    previewWeapon: 'bronze_sword',
    previewBody: 'emerald_body',
    previewHelm: null,
    previewOffhand: null,
    starterItems: DEFAULT_STARTER_KIT.items,
    starterGold: DEFAULT_STARTER_KIT.gold,
    modifiers: {},
  },
};

export const CHARACTER_ORIGIN_LIST: CharacterOriginDef[] = Object.values(CHARACTER_ORIGINS);

export const SKIN_TONES: Array<{ name: string; hex: string }> = [
  { name: 'Alabaster', hex: '#f0d5be' },
  { name: 'Fair', hex: '#e2bd9b' },
  { name: 'Olive', hex: '#c89a70' },
  { name: 'Amber', hex: '#a9744d' },
  { name: 'Umber', hex: '#7c5136' },
  { name: 'Ashen', hex: '#9ea8b8' },
];

export const HAIR_STYLES: Array<{ id: HairStyleId; label: string }> = [
  { id: 'short', label: 'Short' },
  { id: 'long', label: 'Long' },
  { id: 'braided', label: 'Braided' },
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'hooded', label: 'Cloaked' },
  { id: 'bald', label: 'Shaved' },
];

export const HAIR_COLORS: Array<{ name: string; hex: string }> = [
  { name: 'Obsidian', hex: '#1d212b' },
  { name: 'Chestnut', hex: '#593726' },
  { name: 'Crimson', hex: '#8f2c33' },
  { name: 'Copper', hex: '#b5612e' },
  { name: 'Gold', hex: '#d1a858' },
  { name: 'Silver', hex: '#c8ced9' },
  { name: 'Emerald', hex: '#2e6f56' },
  { name: 'Violet', hex: '#6341a8' },
];

export const EYE_COLORS: Array<{ name: string; hex: string }> = [
  { name: 'Amber', hex: '#f2b84b' },
  { name: 'Azure', hex: '#5eb8ff' },
  { name: 'Emerald', hex: '#43e091' },
  { name: 'Violet', hex: '#b37dff' },
  { name: 'Crimson', hex: '#ff5c6f' },
  { name: 'Silver', hex: '#dce5f2' },
];

export const RANDOM_HERO_NAMES = [
  'Kaelen', 'Veyra', 'Tharok', 'Lyssara', 'Dorian', 'Seren', 'Maelor', 'Nyxia',
  'Garrick', 'Isolde', 'Rowan', 'Caelum', 'Morrigan', 'Alistair', 'Sylva', 'Oryn',
];

// ============ 4 GREAT HOUSES (Switchable Oath, No Lockout) ============
export const FACTIONS: Record<FactionId, FactionDef> = {
  valen: {
    id: 'valen',
    name: 'House Valen',
    title: 'Keepers of the Gilded Anvil',
    color: '#d4a84f',
    description: 'Master builders and merchants whose vaults sustain the frontier.',
    oathBonusLabel: '+15% Global Gold & +10% Masterwork',
    oathModifiers: { goldPct: 15, masterworkPct: 10 },
    rankPassiveLabel: '+2% Gold & +1% Masterwork per Rank',
    rankModifiersPerLevel: { goldPct: 2, masterworkPct: 1 },
    bounties: [
      { id: 'val_gold', name: 'Treasury Tithe', description: 'Donate 2,500 Gold to fortify the citadel.', kind: 'donate_gold', targetQty: 2500, repReward: 65, goldReward: 0 },
      { id: 'val_iron', name: 'Iron Shipment', description: 'Deliver 20 Iron Bars.', kind: 'donate_item', targetItemId: 'bar_iron', targetQty: 20, repReward: 80, goldReward: 1200 },
      { id: 'val_oak', name: 'Timber Contract', description: 'Deliver 40 Alder Logs.', kind: 'donate_item', targetItemId: 'log_oak', targetQty: 40, repReward: 55, goldReward: 650 },
    ],
  },
  thorne: {
    id: 'thorne',
    name: 'House Thorne',
    title: 'Wardens of the Deep Wood',
    color: '#34c77f',
    description: 'Rangers and druids bound to Thornkeep’s ancient groves and wild companions.',
    oathBonusLabel: '+11% Pet Chance & +12% Gathering Double Loot',
    oathModifiers: { petChancePct: 11, doublingPct: 12 },
    rankPassiveLabel: '+1.2% Pet Chance & +2% Harvest Yield per Rank',
    rankModifiersPerLevel: { petChancePct: 1.2, farmYieldPct: 2 },
    bounties: [
      { id: 'tho_fish', name: 'Provisions for Rangers', description: 'Deliver 20 Herb-Crusted Trout.', kind: 'donate_item', targetItemId: 'food_trout', targetQty: 20, repReward: 70, goldReward: 950 },
      { id: 'tho_herb', name: 'Apothecary Supply', description: 'Deliver 25 Moonleaf Herbs.', kind: 'donate_item', targetItemId: 'herb_moonleaf', targetQty: 25, repReward: 75, goldReward: 1050 },
      { id: 'tho_kills', name: 'Forest Cull', description: 'Slay 25 monsters across any zone.', kind: 'kills', targetQty: 25, repReward: 90, goldReward: 1500 },
    ],
  },
  ignis: {
    id: 'ignis',
    name: 'House Ignis',
    title: 'Order of the Ashen Spear',
    color: '#e06040',
    description: 'Relentless crusaders dedicated to purging the molten bastion and spire.',
    oathBonusLabel: '+14% All Damage & +3% Damage Reduction',
    oathModifiers: { damagePct: 14, damageReductionPct: 3 },
    rankPassiveLabel: '+1.5% Damage & +0.25% DR per Rank',
    rankModifiersPerLevel: { damagePct: 1.5, damageReductionPct: 0.25 },
    bounties: [
      { id: 'ign_bones', name: 'Pyre Offering', description: 'Deliver 25 Ancient Bones.', kind: 'donate_item', targetItemId: 'mat_bones', targetQty: 25, repReward: 75, goldReward: 1100 },
      { id: 'ign_kills', name: 'Blood Oath', description: 'Slay 40 monsters in battle.', kind: 'kills', targetQty: 40, repReward: 110, goldReward: 2200 },
      { id: 'ign_mithril', name: 'Vanguard Armaments', description: 'Deliver 15 Cobalt Bars.', kind: 'donate_item', targetItemId: 'bar_mithril', targetQty: 15, repReward: 120, goldReward: 3200 },
    ],
  },
  nyx: {
    id: 'nyx',
    name: 'House Nyx',
    title: 'Sages of the Eclipse',
    color: '#9b6bff',
    description: 'Arcane scholars piercing the veil between runes, shadows, and the void.',
    oathBonusLabel: '+14% Global XP & +15% Drop Rate',
    oathModifiers: { globalXpPct: 14, dropRatePct: 15 },
    rankPassiveLabel: '+1.5% Global XP & +1.5% Drop Rate per Rank',
    rankModifiersPerLevel: { globalXpPct: 1.5, dropRatePct: 1.5 },
    bounties: [
      { id: 'nyx_astral', name: 'Astral Tribute', description: 'Deliver 4 Cut Emeralds.', kind: 'donate_item', targetItemId: 'mat_emerald', targetQty: 4, repReward: 95, goldReward: 1800 },
      { id: 'nyx_runes', name: 'Arcane Herbs', description: 'Deliver 20 Moonleaf Herbs.', kind: 'donate_item', targetItemId: 'herb_moonleaf', targetQty: 20, repReward: 65, goldReward: 850 },
      { id: 'nyx_gold', name: 'Sanctum Grant', description: 'Donate 8,000 Gold.', kind: 'donate_gold', targetQty: 8000, repReward: 130, goldReward: 0 },
    ],
  },
};

export const FACTION_IDS: FactionId[] = ['valen', 'thorne', 'ignis', 'nyx'];

export const MAX_FACTION_RANK = 20;

export const FACTION_MILESTONES: Array<{ rank: number; label: string; modifiers: ModifierBundle }> = [
  { rank: 5, label: '+5% Global XP & +5% Gold', modifiers: { globalXpPct: 5, goldPct: 5 } },
  { rank: 10, label: '+8% Double Loot & +8% Drop Rate', modifiers: { doublingPct: 8, dropRatePct: 8 } },
  { rank: 15, label: '+10% All Damage & -5% Interval', modifiers: { damagePct: 10, intervalReductionPct: 5 } },
  { rank: 20, label: '+20% Global XP, +20% Gold & +3% DR', modifiers: { globalXpPct: 20, goldPct: 20, damageReductionPct: 3 } },
];

export function factionRankFromRep(rep: number): { rank: number; current: number; needed: number } {
  // Long-term progression curve up to Rank 20 (~43,320 rep for Rank 20)
  const rank = Math.min(MAX_FACTION_RANK, Math.floor(Math.sqrt(Math.max(0, rep) / 120)) + 1);
  const start = (rank - 1) * (rank - 1) * 120;
  const end = rank >= MAX_FACTION_RANK ? start : rank * rank * 120;
  const needed = Math.max(1, end - start);
  return { rank, current: rank >= MAX_FACTION_RANK ? needed : Math.max(0, rep - start), needed };
}

export const FACTION_SHUFFLE_GOLD_COST = 5000;

// ============ ROTATING GREAT HOUSE ORDERS & PASSIVE OATH REP ============
export function grantSwornFactionRep(state: GameState, amount: number): void {
  if (!state.swornFaction || amount <= 0) return;
  if (!state.factionRep) state.factionRep = { valen: 0, thorne: 0, ignis: 0, nyx: 0 };
  state.factionRep[state.swornFaction] = (state.factionRep[state.swornFaction] ?? 0) + amount;
}

export function getFactionCounterValue(
  state: GameState,
  kind: FactionOrderKind,
  skillId?: SkillId,
): number {
  if (kind === 'kills') return state.totalKills ?? 0;
  if (kind === 'boss_kills') {
    return Object.values(state.bossKills ?? {}).reduce((sum, v) => sum + (v ?? 0), 0);
  }
  if (kind === 'dungeon_floors') return state.totalDungeonFloorsCleared ?? 0;
  if (kind === 'skill_actions' && skillId) return state.skillActionCounts?.[skillId] ?? 0;
  return 0;
}

interface FactionOrderTemplate {
  templateId: string;
  name: string;
  kind: FactionOrderKind;
  skillId?: SkillId;
  minCombatLv?: number;
  baseQty: number;
  itemChoices?: Array<{ itemId: string; skillId: SkillId; minLv: number; qty: number }>;
  repReward: number;
  goldReward: number;
  descriptionFn: (qty: number, itemName?: string) => string;
}

const FACTION_ORDER_TEMPLATES: Record<FactionId, FactionOrderTemplate[]> = {
  valen: [
    { templateId: 'val_act_smith', name: 'Forge Quota', kind: 'skill_actions', skillId: 'smithing', baseQty: 20, repReward: 95, goldReward: 1500, descriptionFn: (q) => `Complete ${q} Smithing actions.` },
    { templateId: 'val_act_mine', name: 'Quarry Mandate', kind: 'skill_actions', skillId: 'mining', baseQty: 25, repReward: 85, goldReward: 1100, descriptionFn: (q) => `Complete ${q} Mining actions.` },
    { templateId: 'val_act_wood', name: 'Lumber Levy', kind: 'skill_actions', skillId: 'woodcutting', baseQty: 25, repReward: 80, goldReward: 1000, descriptionFn: (q) => `Complete ${q} Logging actions.` },
    { templateId: 'val_act_dg', name: 'Vault Reclamation', kind: 'dungeon_floors', minCombatLv: 15, baseQty: 5, repReward: 120, goldReward: 2200, descriptionFn: (q) => `Clear ${q} Dungeon floors.` },
    { templateId: 'val_act_kills', name: 'Caravan Guard', kind: 'kills', baseQty: 25, repReward: 95, goldReward: 1400, descriptionFn: (q) => `Slay ${q} monsters to secure trade routes.` },
    {
      templateId: 'val_don_bar', name: 'Armory Shipment', kind: 'donate_item', baseQty: 18,
      itemChoices: [
        { itemId: 'bar_bronze', skillId: 'smithing', minLv: 1, qty: 20 },
        { itemId: 'bar_iron', skillId: 'smithing', minLv: 12, qty: 18 },
        { itemId: 'bar_steel', skillId: 'smithing', minLv: 30, qty: 15 },
        { itemId: 'bar_mithril', skillId: 'smithing', minLv: 50, qty: 12 },
      ],
      repReward: 90, goldReward: 1500, descriptionFn: (q, name) => `Deliver ${q} ${name ?? 'metal bars'}.`,
    },
    {
      templateId: 'val_don_log', name: 'Timber Contract', kind: 'donate_item', baseQty: 30,
      itemChoices: [
        { itemId: 'log_oak', skillId: 'woodcutting', minLv: 1, qty: 35 },
        { itemId: 'log_willow', skillId: 'woodcutting', minLv: 15, qty: 30 },
        { itemId: 'log_maple', skillId: 'woodcutting', minLv: 35, qty: 25 },
      ],
      repReward: 70, goldReward: 900, descriptionFn: (q, name) => `Deliver ${q} ${name ?? 'logs'}.`,
    },
    { templateId: 'val_don_gold', name: 'Treasury Tithe', kind: 'donate_gold', baseQty: 2500, repReward: 75, goldReward: 0, descriptionFn: (q) => `Donate ${q.toLocaleString()} Gold to fortify the citadel.` },
  ],
  thorne: [
    { templateId: 'tho_act_kills', name: 'Forest Cull', kind: 'kills', baseQty: 25, repReward: 100, goldReward: 1600, descriptionFn: (q) => `Slay ${q} monsters across any zone.` },
    { templateId: 'tho_act_fish', name: 'River Watch', kind: 'skill_actions', skillId: 'fishing', baseQty: 24, repReward: 85, goldReward: 1150, descriptionFn: (q) => `Complete ${q} Fishing actions.` },
    { templateId: 'tho_act_hunt', name: 'Wild Stalking', kind: 'skill_actions', skillId: 'hunting', baseQty: 20, repReward: 95, goldReward: 1400, descriptionFn: (q) => `Complete ${q} Hunting actions.` },
    { templateId: 'tho_act_fletch', name: 'Warden Quivers', kind: 'skill_actions', skillId: 'fletching', baseQty: 20, repReward: 90, goldReward: 1300, descriptionFn: (q) => `Complete ${q} Bowcraft actions.` },
    { templateId: 'tho_act_farm', name: 'Grove Tending', kind: 'skill_actions', skillId: 'cultivating', baseQty: 4, repReward: 110, goldReward: 1650, descriptionFn: (q) => `Harvest ${q} Farming plots.` },
    { templateId: 'tho_act_beast', name: 'Beast Census', kind: 'skill_actions', skillId: 'beastcraft', baseQty: 18, repReward: 95, goldReward: 1400, descriptionFn: (q) => `Complete ${q} Beastcraft taming actions.` },
    {
      templateId: 'tho_don_food', name: 'Ranger Provisions', kind: 'donate_item', baseQty: 18,
      itemChoices: [
        { itemId: 'food_trout', skillId: 'cooking', minLv: 1, qty: 20 },
        { itemId: 'food_salmon', skillId: 'cooking', minLv: 20, qty: 18 },
        { itemId: 'food_lobster', skillId: 'cooking', minLv: 45, qty: 15 },
      ],
      repReward: 80, goldReward: 1150, descriptionFn: (q, name) => `Deliver ${q} ${name ?? 'rations'}.`,
    },
    {
      templateId: 'tho_don_herb', name: 'Apothecary Supply', kind: 'donate_item', baseQty: 20,
      itemChoices: [
        { itemId: 'herb_moonleaf', skillId: 'cultivating', minLv: 1, qty: 20 },
        { itemId: 'herb_bloodroot', skillId: 'cultivating', minLv: 30, qty: 16 },
      ],
      repReward: 85, goldReward: 1200, descriptionFn: (q, name) => `Deliver ${q} ${name ?? 'herbs'}.`,
    },
    {
      templateId: 'tho_don_log', name: 'Watchtower Timber', kind: 'donate_item', baseQty: 30,
      itemChoices: [
        { itemId: 'log_oak', skillId: 'woodcutting', minLv: 1, qty: 32 },
        { itemId: 'log_willow', skillId: 'woodcutting', minLv: 15, qty: 28 },
      ],
      repReward: 70, goldReward: 950, descriptionFn: (q, name) => `Deliver ${q} ${name ?? 'logs'}.`,
    },
  ],
  ignis: [
    { templateId: 'ign_act_kills', name: 'Blood Oath', kind: 'kills', baseQty: 35, repReward: 115, goldReward: 2200, descriptionFn: (q) => `Slay ${q} monsters in battle.` },
    { templateId: 'ign_act_boss', name: 'Regicide Decree', kind: 'boss_kills', minCombatLv: 35, baseQty: 2, repReward: 165, goldReward: 3800, descriptionFn: (q) => `Defeat ${q} World Bosses.` },
    { templateId: 'ign_act_dg', name: 'Crucible Descent', kind: 'dungeon_floors', minCombatLv: 18, baseQty: 6, repReward: 130, goldReward: 2600, descriptionFn: (q) => `Clear ${q} Dungeon floors.` },
    { templateId: 'ign_act_fm', name: 'Signal Pyres', kind: 'skill_actions', skillId: 'firemaking', baseQty: 24, repReward: 90, goldReward: 1300, descriptionFn: (q) => `Burn ${q} logs in Bonfires.` },
    { templateId: 'ign_act_salv', name: 'Reclaim the Slag', kind: 'skill_actions', skillId: 'salvaging', baseQty: 12, repReward: 105, goldReward: 1750, descriptionFn: (q) => `Complete ${q} Salvaging actions.` },
    {
      templateId: 'ign_don_bones', name: 'Pyre Offering', kind: 'donate_item', baseQty: 20,
      itemChoices: [{ itemId: 'mat_bones', skillId: 'attack', minLv: 1, qty: 22 }],
      repReward: 85, goldReward: 1250, descriptionFn: (q, name) => `Deliver ${q} ${name ?? 'bones'}.`,
    },
    {
      templateId: 'ign_don_bar', name: 'Vanguard Armaments', kind: 'donate_item', baseQty: 15,
      itemChoices: [
        { itemId: 'bar_iron', skillId: 'smithing', minLv: 1, qty: 18 },
        { itemId: 'bar_steel', skillId: 'smithing', minLv: 30, qty: 15 },
        { itemId: 'bar_mithril', skillId: 'smithing', minLv: 50, qty: 12 },
      ],
      repReward: 110, goldReward: 2200, descriptionFn: (q, name) => `Deliver ${q} ${name ?? 'bars'}.`,
    },
    { templateId: 'ign_don_gold', name: 'War Chest Levy', kind: 'donate_gold', baseQty: 4000, repReward: 95, goldReward: 0, descriptionFn: (q) => `Contribute ${q.toLocaleString()} Gold to the vanguard.` },
  ],
  nyx: [
    { templateId: 'nyx_act_alch', name: 'Distillation Rite', kind: 'skill_actions', skillId: 'alchemy', baseQty: 18, repReward: 95, goldReward: 1450, descriptionFn: (q) => `Complete ${q} Alchemy brews.` },
    { templateId: 'nyx_act_craft', name: 'Sigil Weaving', kind: 'skill_actions', skillId: 'crafting', baseQty: 18, repReward: 95, goldReward: 1450, descriptionFn: (q) => `Complete ${q} Crafting actions.` },
    { templateId: 'nyx_act_thief', name: 'Whispered Ledger', kind: 'skill_actions', skillId: 'thieving', baseQty: 22, repReward: 90, goldReward: 1200, descriptionFn: (q) => `Complete ${q} Heisting actions.` },
    { templateId: 'nyx_act_agil', name: 'Eclipse Relay', kind: 'skill_actions', skillId: 'agility', baseQty: 18, repReward: 95, goldReward: 1350, descriptionFn: (q) => `Complete ${q} Acrobatics trials.` },
    { templateId: 'nyx_act_boss', name: 'Planar Dissection', kind: 'boss_kills', minCombatLv: 35, baseQty: 2, repReward: 165, goldReward: 3800, descriptionFn: (q) => `Defeat ${q} World Bosses.` },
    { templateId: 'nyx_act_kills', name: 'Veil Purge', kind: 'kills', baseQty: 28, repReward: 100, goldReward: 1650, descriptionFn: (q) => `Slay ${q} monsters across any zone.` },
    {
      templateId: 'nyx_don_herb', name: 'Arcane Reagents', kind: 'donate_item', baseQty: 20,
      itemChoices: [
        { itemId: 'herb_moonleaf', skillId: 'cultivating', minLv: 1, qty: 20 },
        { itemId: 'herb_bloodroot', skillId: 'cultivating', minLv: 30, qty: 15 },
      ],
      repReward: 80, goldReward: 1100, descriptionFn: (q, name) => `Deliver ${q} ${name ?? 'reagents'}.`,
    },
    {
      templateId: 'nyx_don_gem', name: 'Astral Tribute', kind: 'donate_item', baseQty: 4,
      itemChoices: [{ itemId: 'mat_emerald', skillId: 'mining', minLv: 1, qty: 4 }],
      repReward: 105, goldReward: 1950, descriptionFn: (q, name) => `Deliver ${q} ${name ?? 'gems'}.`,
    },
    { templateId: 'nyx_don_gold', name: 'Sanctum Grant', kind: 'donate_gold', baseQty: 6000, repReward: 120, goldReward: 0, descriptionFn: (q) => `Donate ${q.toLocaleString()} Gold to the archive.` },
  ],
};

let factionOrderSeq = 1;

function isDonationKind(kind: FactionOrderKind): boolean {
  return kind === 'donate_item' || kind === 'donate_gold';
}

export function generateFactionOrder(
  state: GameState,
  factionId: FactionId,
  excludeTemplateIds: string[],
  rng: () => number,
  options?: { forceActivity?: boolean },
): FactionOrderState {
  const combatLv = state.metaCombatLevel ?? 3;
  const templates = FACTION_ORDER_TEMPLATES[factionId];
  const eligible = templates.filter((t) => {
    if (t.minCombatLv && combatLv < t.minCombatLv) return false;
    if (t.skillId === 'beastcraft' && !isBeastcraftUnlocked(state)) return false;
    if (options?.forceActivity && isDonationKind(t.kind)) return false;
    return true;
  });
  const pool = eligible.filter((t) => !excludeTemplateIds.includes(t.templateId));
  const candidates = pool.length > 0 ? pool : (eligible.length > 0 ? eligible : templates);
  const tpl = candidates[Math.floor(rng() * candidates.length) % candidates.length];

  let targetQty = tpl.baseQty;
  let targetItemId: string | undefined;
  let itemName: string | undefined;

  if (tpl.kind === 'donate_item' && tpl.itemChoices && tpl.itemChoices.length > 0) {
    const allowed = tpl.itemChoices.filter((c) => {
      const lv = state.skills?.[c.skillId]?.level ?? 1;
      return lv >= c.minLv && Boolean(ITEMS[c.itemId]);
    });
    const pickPool = allowed.length > 0 ? allowed : tpl.itemChoices;
    const picked = pickPool[Math.floor(rng() * pickPool.length) % pickPool.length];
    targetItemId = picked.itemId;
    targetQty = picked.qty;
    itemName = ITEMS[picked.itemId]?.name ?? picked.itemId;
  }

  const baseline = isDonationKind(tpl.kind)
    ? undefined
    : getFactionCounterValue(state, tpl.kind, tpl.skillId);

  const uniqueId = `${tpl.templateId}_${Date.now().toString(36)}_${(factionOrderSeq++).toString(36)}`;
  return {
    id: uniqueId,
    templateId: tpl.templateId,
    name: tpl.name,
    description: tpl.descriptionFn(targetQty, itemName),
    kind: tpl.kind,
    targetQty,
    ...(targetItemId ? { targetItemId } : {}),
    ...(tpl.skillId ? { targetSkillId: tpl.skillId } : {}),
    ...(baseline !== undefined ? { baseline } : {}),
    repReward: tpl.repReward,
    goldReward: tpl.goldReward,
  };
}

export function generateFreshHouseOrders(
  state: GameState,
  factionId: FactionId,
  rng: () => number,
): FactionOrderState[] {
  const list: FactionOrderState[] = [];
  list.push(generateFactionOrder(state, factionId, [], rng, { forceActivity: true }));
  while (list.length < 3) {
    list.push(generateFactionOrder(state, factionId, list.map((o) => o.templateId), rng));
  }
  return list;
}

export function ensureFactionOrders(
  state: GameState,
  todayKey = new Date().toISOString().slice(0, 10),
  rng: () => number = Math.random,
): boolean {
  let changed = false;
  if (!state.factionOrders) {
    state.factionOrders = {};
    changed = true;
  }
  const dayRolledOver = state.factionOrdersDay !== todayKey;
  for (const fid of FACTION_IDS) {
    const existing = state.factionOrders[fid];
    if (!Array.isArray(existing) || existing.length === 0) {
      state.factionOrders[fid] = generateFreshHouseOrders(state, fid, rng);
      changed = true;
      continue;
    }
    if (dayRolledOver) {
      const next: FactionOrderState[] = [];
      const usedTpl: string[] = [];
      for (const ord of existing.slice(0, 3)) {
        if (!isDonationKind(ord.kind)) {
          const prog = Math.max(0, getFactionCounterValue(state, ord.kind, ord.targetSkillId) - (ord.baseline ?? 0));
          if (prog > 0) {
            next.push(ord);
            usedTpl.push(ord.templateId);
            continue;
          }
        }
        const replacement = generateFactionOrder(state, fid, usedTpl, rng, {
          forceActivity: next.length === 0,
        });
        next.push(replacement);
        usedTpl.push(replacement.templateId);
      }
      while (next.length < 3) {
        const replacement = generateFactionOrder(state, fid, usedTpl, rng, {
          forceActivity: next.every((o) => isDonationKind(o.kind)),
        });
        next.push(replacement);
        usedTpl.push(replacement.templateId);
      }
      state.factionOrders[fid] = next;
      changed = true;
    }
  }
  if (state.factionOrdersDay !== todayKey) {
    state.factionOrdersDay = todayKey;
    changed = true;
  }
  return changed;
}

// ============ 30 WILD & BOSS PETS (Persist through Rebirth + Active Combat Companion) ============
export const PETS: PetDef[] = [
  { id: 'pet_ember_fox', name: 'Ember Fox', sourceLabel: 'Bonfires', sourceSkill: 'firemaking', sourceType: 'skill', dropChance: 0.0009, spriteKey: 'pet_ember_fox', passiveLabel: '+6% Global XP, +12% Bonfires XP & -8% Bonfires Interval', passiveModifiers: { globalXpPct: 6, skillXpPct: { firemaking: 12 }, skillIntervalReductionPct: { firemaking: 8 } }, companionSkillName: 'Cinder Bite', companionSkillKind: 'strike', companionSkillIntervalMs: 4200, companionSkillPower: 38 },
  { id: 'pet_moss_stag', name: 'Moss Stag', sourceLabel: 'Logging', sourceSkill: 'woodcutting', sourceType: 'skill', dropChance: 0.0008, spriteKey: 'pet_moss_stag', passiveLabel: '+10% Double Logs, +10% Logging XP & -6% Logging Interval', passiveModifiers: { skillDoublingPct: { woodcutting: 10 }, skillXpPct: { woodcutting: 10 }, skillIntervalReductionPct: { woodcutting: 6 } }, companionSkillName: 'Sylvan Mend', companionSkillKind: 'mend', companionSkillIntervalMs: 5500, companionSkillPower: 45 },
  { id: 'pet_iron_golemling', name: 'Iron Golemling', sourceLabel: 'Mining', sourceSkill: 'mining', sourceType: 'skill', dropChance: 0.0008, spriteKey: 'pet_iron_golemling', passiveLabel: '+2% DR, +10% Double Ore, +10% Mining XP & -6% Mining Interval', passiveModifiers: { damageReductionPct: 2, skillDoublingPct: { mining: 10 }, skillXpPct: { mining: 10 }, skillIntervalReductionPct: { mining: 6 } }, companionSkillName: 'Iron Aegis', companionSkillKind: 'aegis', companionSkillIntervalMs: 6000, companionSkillPower: 35 },
  { id: 'pet_abyssal_crab', name: 'Abyssal Crab', sourceLabel: 'Fishing', sourceSkill: 'fishing', sourceType: 'skill', dropChance: 0.0008, spriteKey: 'pet_abyssal_crab', passiveLabel: '+10% Food Healing, +10% Fishing XP, +10% Double Fish & -6% Fishing Interval', passiveModifiers: { foodHealingPct: 10, skillXpPct: { fishing: 10 }, skillDoublingPct: { fishing: 10 }, skillIntervalReductionPct: { fishing: 6 } }, companionSkillName: 'Shell Snap', companionSkillKind: 'strike', companionSkillIntervalMs: 4500, companionSkillPower: 42 },
  { id: 'pet_frost_owl', name: 'Frost Owl', sourceLabel: 'Farming', sourceSkill: 'cultivating', sourceType: 'skill', dropChance: 0.0025, spriteKey: 'pet_frost_owl', passiveLabel: '+15% Harvest Yield, +12% Growth Speed & +10% Farming XP', passiveModifiers: { farmYieldPct: 15, farmSpeedPct: 12, skillXpPct: { cultivating: 10 } }, companionSkillName: 'Chill Hex', companionSkillKind: 'hex', companionSkillIntervalMs: 4800, companionSkillPower: 52 },
  { id: 'pet_shadow_panther', name: 'Shadow Panther', sourceLabel: 'Hunting', sourceSkill: 'hunting', sourceType: 'skill', dropChance: 0.0008, spriteKey: 'pet_shadow_panther', passiveLabel: '+6% Crit, +8% Ranged Dmg, +12% Hunting XP & +10% Double Hunting', passiveModifiers: { critChancePct: 6, rangedDamagePct: 8, skillXpPct: { hunting: 12 }, skillDoublingPct: { hunting: 10 } }, companionSkillName: 'Dusk Pounce', companionSkillKind: 'strike', companionSkillIntervalMs: 3600, companionSkillPower: 64 },
  { id: 'pet_cinder_drake', name: 'Cinder Drake', sourceLabel: 'Smithing', sourceSkill: 'smithing', sourceType: 'skill', dropChance: 0.0009, spriteKey: 'pet_cinder_drake', passiveLabel: '+8% Melee Dmg, +10% Smithing Masterwork & +10% Smithing XP', passiveModifiers: { meleeDamagePct: 8, skillMasterworkPct: { smithing: 10 }, skillXpPct: { smithing: 10 } }, companionSkillName: 'Ember Breath', companionSkillKind: 'strike', companionSkillIntervalMs: 3800, companionSkillPower: 78 },
  { id: 'pet_bone_pup', name: 'Bone Pup', sourceLabel: 'Sunken Bone Crypts', sourceZoneId: 'zone_crypts', sourceType: 'combat', dropChance: 0.0012, spriteKey: 'pet_bone_pup', passiveLabel: '+12% Bounty Marks, +2.5% Lifesteal & +10% Blessings XP', passiveModifiers: { slayerCoinsPct: 12, lifestealPct: 2.5, skillXpPct: { prayer: 10 } }, companionSkillName: 'Soul Gnaw', companionSkillKind: 'mend', companionSkillIntervalMs: 5000, companionSkillPower: 62 },
  { id: 'pet_crystal_moth', name: 'Crystal Moth', sourceLabel: 'Alchemy', sourceSkill: 'alchemy', sourceType: 'skill', dropChance: 0.0009, spriteKey: 'pet_crystal_moth', passiveLabel: '+10% Magic Dmg, +12% Alchemy Masterwork & +10% Alchemy XP', passiveModifiers: { magicDamagePct: 10, skillMasterworkPct: { alchemy: 12 }, skillXpPct: { alchemy: 10 } }, companionSkillName: 'Spore Glow', companionSkillKind: 'mend', companionSkillIntervalMs: 4900, companionSkillPower: 74 },
  { id: 'pet_runic_toad', name: 'Runic Toad', sourceLabel: 'Cooking', sourceSkill: 'cooking', sourceType: 'skill', dropChance: 0.0009, spriteKey: 'pet_runic_toad', passiveLabel: '+14% Food Healing, +12% Cooking Masterwork & +12% Cooking XP', passiveModifiers: { foodHealingPct: 14, skillMasterworkPct: { cooking: 12 }, skillXpPct: { cooking: 12 } }, companionSkillName: 'Toad Ward', companionSkillKind: 'aegis', companionSkillIntervalMs: 5600, companionSkillPower: 65 },
  { id: 'pet_astral_cat', name: 'Astral Cat', sourceLabel: 'Crafting', sourceSkill: 'crafting', sourceType: 'skill', dropChance: 0.0009, spriteKey: 'pet_astral_cat', passiveLabel: '+8% Double Loot, +12% Crafting Masterwork & +10% Crafting XP', passiveModifiers: { doublingPct: 8, skillMasterworkPct: { crafting: 12 }, skillXpPct: { crafting: 10 } }, companionSkillName: 'Star Swipe', companionSkillKind: 'hex', companionSkillIntervalMs: 3900, companionSkillPower: 82 },
  { id: 'pet_void_wisp', name: 'Void Wisp', sourceLabel: 'Shattered Void', sourceZoneId: 'zone_void', sourceType: 'combat', dropChance: 0.001, spriteKey: 'pet_void_wisp', passiveLabel: '+10% Magic Dmg, -5% Global Interval & +8% Drop Rate', passiveModifiers: { magicDamagePct: 10, intervalReductionPct: 5, dropRatePct: 8 }, companionSkillName: 'Rift Pulse', companionSkillKind: 'hex', companionSkillIntervalMs: 3700, companionSkillPower: 105 },
  { id: 'pet_golden_scarab', name: 'Golden Scarab', sourceLabel: 'Whispering Woods', sourceZoneId: 'zone_woods', sourceType: 'combat', dropChance: 0.0012, spriteKey: 'pet_golden_scarab', passiveLabel: '+18% Global Gold, +6% Drop Rate & +8% Chest Luck', passiveModifiers: { goldPct: 18, dropRatePct: 6, chestLuckPct: 8 }, companionSkillName: 'Gilded Sting', companionSkillKind: 'strike', companionSkillIntervalMs: 4100, companionSkillPower: 48 },
  { id: 'pet_venom_spider', name: 'Venom Spider', sourceLabel: 'Bowcraft', sourceSkill: 'fletching', sourceType: 'skill', dropChance: 0.0009, spriteKey: 'pet_venom_spider', passiveLabel: '+10% Ranged Dmg, +12% Bowcraft Double & +10% Bowcraft XP', passiveModifiers: { rangedDamagePct: 10, skillDoublingPct: { fletching: 12 }, skillXpPct: { fletching: 10 } }, companionSkillName: 'Venom Fang', companionSkillKind: 'hex', companionSkillIntervalMs: 3800, companionSkillPower: 76 },
  { id: 'pet_storm_hawk', name: 'Storm Hawk', sourceLabel: 'Acrobatics', sourceSkill: 'agility', sourceType: 'skill', dropChance: 0.0009, spriteKey: 'pet_storm_hawk', passiveLabel: '+8% Attack Speed, -6% Global Interval & +12% Acrobatics XP', passiveModifiers: { attackSpeedPct: 8, intervalReductionPct: 6, skillXpPct: { agility: 12 } }, companionSkillName: 'Tempest Dive', companionSkillKind: 'strike', companionSkillIntervalMs: 3200, companionSkillPower: 88 },
  { id: 'pet_sly_raccoon', name: 'Dusk Bandit Fox', sourceLabel: 'Heisting', sourceSkill: 'thieving', sourceType: 'skill', dropChance: 0.0009, spriteKey: 'pet_sly_raccoon', passiveLabel: '+12% Gold, +12% Heisting XP & -8% Heisting Interval', passiveModifiers: { goldPct: 12, skillXpPct: { thieving: 12 }, skillIntervalReductionPct: { thieving: 8 } }, companionSkillName: 'Cutpurse Slash', companionSkillKind: 'strike', companionSkillIntervalMs: 3500, companionSkillPower: 68 },
  { id: 'pet_crucible_wisp', name: 'Crucible Wisp', sourceLabel: 'Salvaging', sourceSkill: 'salvaging', sourceType: 'skill', dropChance: 0.0012, spriteKey: 'pet_crucible_wisp', passiveLabel: '+12% Salvaging XP, -8% Salvaging Interval & +8% Gold', passiveModifiers: { skillXpPct: { salvaging: 12 }, skillIntervalReductionPct: { salvaging: 8 }, goldPct: 8 }, companionSkillName: 'Slag Spark', companionSkillKind: 'strike', companionSkillIntervalMs: 3600, companionSkillPower: 74 },
  { id: 'pet_mini_phoenix', name: 'Mini Phoenix', sourceLabel: 'Any World Boss & Dungeon', sourceType: 'boss', dropChance: 0.0042, spriteKey: 'pet_mini_phoenix', passiveLabel: '+12% All Damage, +10% Global XP & +2% DR', passiveModifiers: { damagePct: 12, globalXpPct: 10, damageReductionPct: 2 }, companionSkillName: 'Solar Rebirth', companionSkillKind: 'mend', companionSkillIntervalMs: 4500, companionSkillPower: 145 },
  // 6 Dedicated World Boss Pets
  { id: 'pet_kaelith', name: "Kaelith's Sporeling", sourceLabel: 'Kaelith, Plague Sovereign', sourceBossId: 'boss_kaelith', sourceType: 'boss', dropChance: 0.0065, spriteKey: 'pet_kaelith', passiveLabel: '+10% Magic Dmg, +3% Lifesteal & +12% Alchemy Yield', passiveModifiers: { magicDamagePct: 10, lifestealPct: 3, skillDoublingPct: { alchemy: 12 } }, companionSkillName: 'Spore Burst', companionSkillKind: 'hex', companionSkillIntervalMs: 4100, companionSkillPower: 112 },
  { id: 'pet_vorgath', name: 'Cinderheart Golem', sourceLabel: 'Vorgath, Magma Colossus', sourceBossId: 'boss_vorgath', sourceType: 'boss', dropChance: 0.006, spriteKey: 'pet_vorgath', passiveLabel: '+12% Melee Dmg, +2.5% DR & +12% Crit Damage', passiveModifiers: { meleeDamagePct: 12, damageReductionPct: 2.5, critDamagePct: 12 }, companionSkillName: 'Magma Slam', companionSkillKind: 'strike', companionSkillIntervalMs: 3900, companionSkillPower: 140 },
  { id: 'pet_morvane', name: 'Ashen Scepterling', sourceLabel: 'Morvane, Ashen King', sourceBossId: 'boss_morvane', sourceType: 'boss', dropChance: 0.0055, spriteKey: 'pet_morvane', passiveLabel: '+14% All Dmg, +8% Crit Chance & +15% Bounty Marks', passiveModifiers: { damagePct: 14, critChancePct: 8, slayerCoinsPct: 15 }, companionSkillName: 'Cinder Decree', companionSkillKind: 'strike', companionSkillIntervalMs: 3600, companionSkillPower: 165 },
  { id: 'pet_serath', name: 'Abyssal Hatchling', sourceLabel: 'Serath, Abyssal Queen', sourceBossId: 'boss_serath', sourceType: 'boss', dropChance: 0.005, spriteKey: 'pet_serath', passiveLabel: '+12% Drop Rate, +3.5% Lifesteal & +12% Food Healing', passiveModifiers: { dropRatePct: 12, lifestealPct: 3.5, foodHealingPct: 12 }, companionSkillName: 'Abyssal Tide', companionSkillKind: 'mend', companionSkillIntervalMs: 4200, companionSkillPower: 185 },
  { id: 'pet_azhurak', name: 'Eclipse Spawn', sourceLabel: 'Azhurak, Void Sovereign', sourceBossId: 'boss_azhurak', sourceType: 'boss', dropChance: 0.0045, spriteKey: 'pet_azhurak', passiveLabel: '+18% All Dmg, +10% Attack Speed & +12% Double Loot', passiveModifiers: { damagePct: 18, attackSpeedPct: 10, doublingPct: 12 }, companionSkillName: 'Eclipse Rend', companionSkillKind: 'hex', companionSkillIntervalMs: 3400, companionSkillPower: 220 },
  { id: 'pet_solarys', name: 'Dawn Seraphling', sourceLabel: 'Solarys, Crowned Seraph', sourceBossId: 'boss_solarys', sourceType: 'boss', dropChance: 0.0042, spriteKey: 'pet_solarys', passiveLabel: '+20% Global XP, +16% All Dmg, +12% Drop Rate & +3% DR', passiveModifiers: { globalXpPct: 20, damagePct: 16, dropRatePct: 12, damageReductionPct: 3 }, companionSkillName: 'Dawn Nova', companionSkillKind: 'mend', companionSkillIntervalMs: 3800, companionSkillPower: 265 },
  { id: 'pet_kaelor', name: 'Doomblade Cub', sourceLabel: 'Kaelor, Doomblade Titan', sourceBossId: 'boss_kaelor', sourceType: 'boss', dropChance: 0.0042, spriteKey: 'pet_kaelor', passiveLabel: '+20% Melee Dmg, +3.5% DR & +15% Crit DMG', passiveModifiers: { meleeDamagePct: 20, damageReductionPct: 3.5, critDamagePct: 15 }, companionSkillName: 'Titan Cleave', companionSkillKind: 'strike', companionSkillIntervalMs: 3300, companionSkillPower: 280 },
  { id: 'pet_veyla', name: 'Stormrend Falcon', sourceLabel: 'Veyla, Tempest Empress', sourceBossId: 'boss_veyla', sourceType: 'boss', dropChance: 0.0042, spriteKey: 'pet_veyla', passiveLabel: '+20% Ranged Dmg, +12% Attack Speed & +10% Crit Chance', passiveModifiers: { rangedDamagePct: 20, attackSpeedPct: 12, critChancePct: 10 }, companionSkillName: 'Gale Piercer', companionSkillKind: 'strike', companionSkillIntervalMs: 3000, companionSkillPower: 260 },
  { id: 'pet_thalor', name: 'Astral Architect', sourceLabel: 'Thalor, Architect of Stars', sourceBossId: 'boss_thalor', sourceType: 'boss', dropChance: 0.0042, spriteKey: 'pet_thalor', passiveLabel: '+22% Magic Dmg, +4% Lifesteal & +15% Drop Rate', passiveModifiers: { magicDamagePct: 22, lifestealPct: 4, dropRatePct: 15 }, companionSkillName: 'Starfall Nova', companionSkillKind: 'hex', companionSkillIntervalMs: 3200, companionSkillPower: 290 },
  // 3 Pinnacle Sovereign Pets (utility/boss-focused, no DR/LS bloat!)
  { id: 'pet_malakor', name: 'Caldera Wyrmling', sourceLabel: 'Malakor, Ashen Worldeater', sourceBossId: 'boss_malakor', sourceType: 'boss', dropChance: 0.0035, spriteKey: 'pet_malakor', passiveLabel: '+12% Boss Damage, +12% Smithing Masterwork & +10% Gold', passiveModifiers: { bossDamagePct: 12, skillMasterworkPct: { smithing: 12 }, goldPct: 10 }, companionSkillName: 'Caldera Fang', companionSkillKind: 'strike', companionSkillIntervalMs: 3100, companionSkillPower: 320 },
  { id: 'pet_nyxara', name: 'Veilshade Moth', sourceLabel: 'Nyxara, Sovereign of the Veil', sourceBossId: 'boss_nyxara', sourceType: 'boss', dropChance: 0.0035, spriteKey: 'pet_nyxara', passiveLabel: '+12% Crit Damage, +10% Drop Rate & +12% Heisting XP', passiveModifiers: { critDamagePct: 12, dropRatePct: 10, skillXpPct: { thieving: 12 } }, companionSkillName: 'Eclipse Volley', companionSkillKind: 'hex', companionSkillIntervalMs: 3000, companionSkillPower: 315 },
  { id: 'pet_aurelion', name: 'Chrono Seraph', sourceLabel: 'Aurelion, Eternal Chronomancer', sourceBossId: 'boss_aurelion', sourceType: 'boss', dropChance: 0.0035, spriteKey: 'pet_aurelion', passiveLabel: '+14% Global XP, +10% Boss Damage & +12% Alchemy Masterwork', passiveModifiers: { globalXpPct: 14, bossDamagePct: 10, skillMasterworkPct: { alchemy: 12 } }, companionSkillName: 'Aeon Pulse', companionSkillKind: 'mend', companionSkillIntervalMs: 3400, companionSkillPower: 330 },
  // 18 Egg-Exclusive Mystery Hatchling Pets (6 per tier)
  { id: 'pet_bramble_sprite', name: 'Bramble Sprite', sourceLabel: 'Verdant Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_bramble_sprite', passiveLabel: '+10% Double Loot, +10% Global XP & +8% Harvest Yield', passiveModifiers: { doublingPct: 10, globalXpPct: 10, farmYieldPct: 8 }, companionSkillName: 'Verdant Pulse', companionSkillKind: 'mend', companionSkillIntervalMs: 4400, companionSkillPower: 54 },
  { id: 'pet_brook_otter', name: 'Brook Otter', sourceLabel: 'Verdant Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_brook_otter', passiveLabel: '+12% Fishing & Cooking XP, +12% Food Healing & -6% Global Interval', passiveModifiers: { skillXpPct: { fishing: 12, cooking: 12 }, foodHealingPct: 12, intervalReductionPct: 6 }, companionSkillName: 'Tide Shell', companionSkillKind: 'aegis', companionSkillIntervalMs: 5200, companionSkillPower: 58 },
  { id: 'pet_fern_fawn', name: 'Fern Fawn', sourceLabel: 'Verdant Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_fern_fawn', passiveLabel: '+14% Farming Yield, +12% Logging XP & +10% Growth Speed', passiveModifiers: { farmYieldPct: 14, skillXpPct: { woodcutting: 12 }, farmSpeedPct: 10 }, companionSkillName: 'Moss Mend', companionSkillKind: 'mend', companionSkillIntervalMs: 4500, companionSkillPower: 60 },
  { id: 'pet_acorn_golem', name: 'Acorn Golem', sourceLabel: 'Verdant Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_acorn_golem', passiveLabel: '+2% DR, +12% Mining XP & +10% Double Ore', passiveModifiers: { damageReductionPct: 2, skillXpPct: { mining: 12 }, skillDoublingPct: { mining: 10 } }, companionSkillName: 'Bark Ward', companionSkillKind: 'aegis', companionSkillIntervalMs: 5400, companionSkillPower: 56 },
  { id: 'pet_dewdrop_frog', name: 'Dewdrop Frog', sourceLabel: 'Verdant Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_dewdrop_frog', passiveLabel: '+12% Alchemy XP, +10% Food Healing & +10% Egg Hatch Speed', passiveModifiers: { skillXpPct: { alchemy: 12 }, foodHealingPct: 10, eggHatchSpeedPct: 10 }, companionSkillName: 'Dew Hex', companionSkillKind: 'hex', companionSkillIntervalMs: 4300, companionSkillPower: 58 },
  { id: 'pet_briar_badger', name: 'Briar Badger', sourceLabel: 'Verdant Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_briar_badger', passiveLabel: '+6% Heist Success, +12% Hunting XP & +8% Gold', passiveModifiers: { thievingSuccessPct: 6, skillXpPct: { hunting: 12 }, goldPct: 8 }, companionSkillName: 'Thorn Maul', companionSkillKind: 'strike', companionSkillIntervalMs: 3900, companionSkillPower: 66 },
  { id: 'pet_ash_hound', name: 'Ashfang Pup', sourceLabel: 'Ember Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_ash_hound', passiveLabel: '+10% Melee & Ranged DMG, +6% Crit & +12% Bounty Marks', passiveModifiers: { meleeDamagePct: 10, rangedDamagePct: 10, critChancePct: 6, slayerCoinsPct: 12 }, companionSkillName: 'Cinder Snap', companionSkillKind: 'strike', companionSkillIntervalMs: 3500, companionSkillPower: 96 },
  { id: 'pet_pyre_beetle', name: 'Pyre Scarab', sourceLabel: 'Ember Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_pyre_beetle', passiveLabel: '+12% Masterwork, +15% Gold & +2.5% DR', passiveModifiers: { masterworkPct: 12, goldPct: 15, damageReductionPct: 2.5 }, companionSkillName: 'Magma Carapace', companionSkillKind: 'aegis', companionSkillIntervalMs: 4800, companionSkillPower: 92 },
  { id: 'pet_cinder_lynx', name: 'Cinder Lynx', sourceLabel: 'Ember Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_cinder_lynx', passiveLabel: '+10% Crit DMG, +8% Attack Speed & +6% Acrobatics Trap Dodge', passiveModifiers: { critDamagePct: 10, attackSpeedPct: 8, agilityDodgePct: 6 }, companionSkillName: 'Ember Pounce', companionSkillKind: 'strike', companionSkillIntervalMs: 3300, companionSkillPower: 108 },
  { id: 'pet_magma_hermit', name: 'Magma Hermit', sourceLabel: 'Ember Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_magma_hermit', passiveLabel: '+3% DR, +12% Smithing Masterwork & +10% Salvaging XP', passiveModifiers: { damageReductionPct: 3, skillMasterworkPct: { smithing: 12 }, skillXpPct: { salvaging: 10 } }, companionSkillName: 'Molten Shell', companionSkillKind: 'aegis', companionSkillIntervalMs: 5000, companionSkillPower: 98 },
  { id: 'pet_brimstone_ram', name: 'Brimstone Ram', sourceLabel: 'Ember Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_brimstone_ram', passiveLabel: '+12% Melee DMG, +10% Boss DMG & +10% Bonfires XP', passiveModifiers: { meleeDamagePct: 12, bossDamagePct: 10, skillXpPct: { firemaking: 10 } }, companionSkillName: 'Slag Charge', companionSkillKind: 'strike', companionSkillIntervalMs: 3600, companionSkillPower: 112 },
  { id: 'pet_scorch_kestrel', name: 'Scorch Kestrel', sourceLabel: 'Ember Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_scorch_kestrel', passiveLabel: '+12% Ranged DMG, +10% Chest Luck & +6% Heist Success', passiveModifiers: { rangedDamagePct: 12, chestLuckPct: 10, thievingSuccessPct: 6 }, companionSkillName: 'Blaze Talon', companionSkillKind: 'hex', companionSkillIntervalMs: 3500, companionSkillPower: 104 },
  { id: 'pet_thorn_griffin', name: 'Briar Griffin', sourceLabel: 'Beastcraft (Taming)', sourceSkill: 'beastcraft', sourceType: 'skill', dropChance: 0.0009, spriteKey: 'pet_thorn_griffin', passiveLabel: '+6% Pet Chance, +12% Egg Hatch Speed & +10% Beastcraft XP', passiveModifiers: { petChancePct: 6, eggHatchSpeedPct: 12, skillXpPct: { beastcraft: 10 } }, companionSkillName: 'Talon Gust', companionSkillKind: 'strike', companionSkillIntervalMs: 3600, companionSkillPower: 86 },
  { id: 'pet_timber_cub', name: 'Timber Cub', sourceLabel: 'Beastcraft (Hare/Wolf Taming & Whispering Trail)', sourceSkill: 'beastcraft', sourceActionIds: ['bc_hare', 'bc_wolf'], sourceExpeditionId: 'exp_woods', sourceType: 'skill', dropChance: 0.001, spriteKey: 'pet_timber_cub', passiveLabel: '+8% Logging & Hunting XP, +6% Double Loot & +8% Pet Bond XP', passiveModifiers: { skillXpPct: { woodcutting: 8, hunting: 8 }, doublingPct: 6, petBondXpPct: 8 }, companionSkillName: 'Timber Swipe', companionSkillKind: 'strike', companionSkillIntervalMs: 3900, companionSkillPower: 62 },
  { id: 'pet_moss_antler', name: 'Grove Fawnling', sourceLabel: 'Beastcraft (Stag/Boar Taming & Crypt Hollows)', sourceSkill: 'beastcraft', sourceActionIds: ['bc_stag', 'bc_boar'], sourceExpeditionId: 'exp_crypts', sourceType: 'skill', dropChance: 0.00095, spriteKey: 'pet_moss_antler', passiveLabel: '+10% Harvest Yield, +8% Beastcraft XP & +2% DR', passiveModifiers: { farmYieldPct: 10, skillXpPct: { beastcraft: 8 }, damageReductionPct: 2 }, companionSkillName: 'Antler Aegis', companionSkillKind: 'aegis', companionSkillIntervalMs: 4900, companionSkillPower: 78 },
  { id: 'pet_cinder_boar', name: 'Ironjaw Tuskling', sourceLabel: 'Beastcraft (Boar/Drake Taming & Ashen Caldera)', sourceSkill: 'beastcraft', sourceActionIds: ['bc_boar', 'bc_drake'], sourceExpeditionId: 'exp_citadel', sourceType: 'skill', dropChance: 0.0009, spriteKey: 'pet_cinder_boar', passiveLabel: '+10% Melee DMG, +8% Smithing Masterwork & +10% Pet Bond XP', passiveModifiers: { meleeDamagePct: 10, skillMasterworkPct: { smithing: 8 }, petBondXpPct: 10 }, companionSkillName: 'Magma Gore', companionSkillKind: 'strike', companionSkillIntervalMs: 3600, companionSkillPower: 104 },
  { id: 'pet_storm_gryphon', name: 'Stormpeak Chick', sourceLabel: 'Beastcraft (Gryphon/Rift Taming & Ashen Caldera)', sourceSkill: 'beastcraft', sourceActionIds: ['bc_gryphon', 'bc_voidhound'], sourceExpeditionId: 'exp_citadel', sourceType: 'skill', dropChance: 0.00085, spriteKey: 'pet_storm_gryphon', passiveLabel: '+8% Attack Speed, +8% Ranged DMG, +10% Egg Hatch Speed & +8% Beastcraft XP', passiveModifiers: { attackSpeedPct: 8, rangedDamagePct: 8, eggHatchSpeedPct: 10, skillXpPct: { beastcraft: 8 } }, companionSkillName: 'Gale Talon', companionSkillKind: 'strike', companionSkillIntervalMs: 3300, companionSkillPower: 122 },
  { id: 'pet_rift_hound', name: 'Astral Riftpup', sourceLabel: 'Beastcraft (Rift/Astral Taming & Astral Rift)', sourceSkill: 'beastcraft', sourceActionIds: ['bc_voidhound', 'bc_astral_wyrm'], sourceExpeditionId: 'exp_astral', sourceType: 'skill', dropChance: 0.0008, spriteKey: 'pet_rift_hound', passiveLabel: '+12% Boss DMG, +10% Magic DMG, +8% Drop Rate & +10% Beastcraft XP', passiveModifiers: { bossDamagePct: 12, magicDamagePct: 10, dropRatePct: 8, skillXpPct: { beastcraft: 10 } }, companionSkillName: 'Void Fang', companionSkillKind: 'hex', companionSkillIntervalMs: 3400, companionSkillPower: 148 },
  { id: 'pet_starlight_fox', name: 'Starlight Kitsune', sourceLabel: 'Astral Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_starlight_fox', passiveLabel: '+14% Magic DMG, +12% Drop Rate & +14% Global XP', passiveModifiers: { magicDamagePct: 14, dropRatePct: 12, globalXpPct: 14 }, companionSkillName: 'Starfire Lance', companionSkillKind: 'hex', companionSkillIntervalMs: 3400, companionSkillPower: 175 },
  { id: 'pet_nebula_wyrm', name: 'Nebula Wyrmling', sourceLabel: 'Astral Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_nebula_wyrm', passiveLabel: '+14% Boss DMG, +10% Crit DMG & +6% Pet Chance', passiveModifiers: { bossDamagePct: 14, critDamagePct: 10, petChancePct: 6 }, companionSkillName: 'Nova Fang', companionSkillKind: 'strike', companionSkillIntervalMs: 3200, companionSkillPower: 195 },
  { id: 'pet_lunar_moth', name: 'Lunar Moth', sourceLabel: 'Astral Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_lunar_moth', passiveLabel: '+12% Global XP, +15% Egg Hatch Speed & +12% Blessings XP', passiveModifiers: { globalXpPct: 12, eggHatchSpeedPct: 15, skillXpPct: { prayer: 12 } }, companionSkillName: 'Moonbeam Mend', companionSkillKind: 'mend', companionSkillIntervalMs: 4100, companionSkillPower: 185 },
  { id: 'pet_comet_wolfpup', name: 'Comet Wolfpup', sourceLabel: 'Astral Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_comet_wolfpup', passiveLabel: '+12% All DMG, +8% Crit Chance & +8% Attack Speed', passiveModifiers: { damagePct: 12, critChancePct: 8, attackSpeedPct: 8 }, companionSkillName: 'Meteor Howl', companionSkillKind: 'strike', companionSkillIntervalMs: 3100, companionSkillPower: 205 },
  { id: 'pet_rift_nautilus', name: 'Rift Nautilus', sourceLabel: 'Astral Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_rift_nautilus', passiveLabel: '+12% Drop Rate, +3% DR & +12% Bounty Marks', passiveModifiers: { dropRatePct: 12, damageReductionPct: 3, slayerCoinsPct: 12 }, companionSkillName: 'Void Shell', companionSkillKind: 'aegis', companionSkillIntervalMs: 4600, companionSkillPower: 190 },
  { id: 'pet_chrono_owlet', name: 'Chrono Owlet', sourceLabel: 'Astral Mystery Egg', sourceType: 'egg', dropChance: 0, spriteKey: 'pet_chrono_owlet', passiveLabel: '-6% Global Interval, +20% Egg Hatch Speed & +8% Acrobatics Trap Dodge', passiveModifiers: { intervalReductionPct: 6, eggHatchSpeedPct: 20, agilityDodgePct: 8 }, companionSkillName: 'Time Warp', companionSkillKind: 'hex', companionSkillIntervalMs: 3300, companionSkillPower: 198 },
  { id: 'pet_obsidian_crownling', name: 'Obsidian Crownling', sourceLabel: 'The Sundered Throne (R1+)', sourceZoneId: 'zone_sundered_throne', sourceType: 'combat', dropChance: 0.0009, spriteKey: 'pet_obsidian_crownling', passiveLabel: '+10% All DMG, +8% Boss DMG & +10% Drop Rate', passiveModifiers: { damagePct: 10, bossDamagePct: 8, dropRatePct: 10 }, companionSkillName: 'Sundered Nova', companionSkillKind: 'hex', companionSkillIntervalMs: 3400, companionSkillPower: 210 },
];

export const PETS_BY_ID: Record<string, PetDef> = Object.fromEntries(PETS.map((p) => [p.id, p]));

// ============ QOL & HUNTING STORE (QoL survives Rebirth; Hunting Store resets on Rebirth) ============
export const SHOP_UPGRADES: ShopUpgradeDef[] = [
  { id: 'qol_autoeat', store: 'qol', name: 'Auto-Heal Mastery', description: 'Tier 1 Auto-Heal (20% HP) is built-in for free! Automatically eats equipped food in Combat, Heisting, and Acrobatics before knockout. Each Shop rank raises the safe HP threshold (30% / 40% / 50%).', baseCost: 1250, costScale: 4.8, maxLevel: 3, currency: 'gold', effectLabel: 'Auto-Heal Threshold +10% (30% / 40% / 50%)' },
  { id: 'qol_bank_slots', store: 'qol', name: 'Vault Expansion', description: 'Adds +40 permanent Bank slots (up to 640 total).', baseCost: 1250, costScale: 1.95, maxLevel: 12, currency: 'gold', effectLabel: '+40 Bank Slots' },
  { id: 'qol_dual_wc', store: 'qol', name: 'Multi-Tree Axe', description: 'Chop two trees simultaneously in Logging!', baseCost: 12000, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Unlocks Dual-Tree Logging' },
  { id: 'qol_equip_sets', store: 'qol', name: 'Armory Loadouts', description: 'Unlock extra Equipment Sets (up to 5 total: Melee, Ranged, Magic, unrestricted Flex, plus a dedicated Skilling loadout).', baseCost: 5200, costScale: 2.55, maxLevel: 4, currency: 'gold', effectLabel: '+1 Equipment Set Slot' },
  { id: 'qol_auto_switch_loadout', store: 'qol', name: 'Tactical Loadout Codex', description: 'Automatically switches between your 3 main Equipment Sets (Melee / Ranged / Magic) to counter each enemy’s combat weakness! Never overrides your 4th Flex loadout.', baseCost: 9500, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Auto-Switch Sets #1–#3 vs Weakness' },
  { id: 'qol_offline_cap', store: 'qol', name: 'Eternal Chronometer', description: 'Extends maximum offline simulation window (24h → 48h → 72h).', baseCost: 9500, costScale: 4.4, maxLevel: 2, currency: 'gold', effectLabel: '+24h Offline Cap' },
  { id: 'qol_offline_eff', store: 'qol', name: 'Astral Hourglass', description: 'Raises closed-game (offline) Combat & Skilling speed from 80% up to 100% (+4% per rank). Farming plots, Mystery Eggs & Beast Expeditions always run at 100% real-time.', baseCost: 12000, costScale: 2.6, maxLevel: 5, currency: 'gold', effectLabel: '+4% Offline Speed / lv (80% → 100%)' },
  { id: 'qol_auto_replant', store: 'qol', name: 'Sprinkler Rune', description: 'Lv 1: Auto-Harvest & Replant (Bank/Inv) · Lv 2: Auto-Plant Empty Plots (with Preferred Seed) · Lv 3: Auto-Compost (75g for +50% yield & +40% XP). Works offline too!', baseCost: 8000, costScale: 3.2, maxLevel: 3, currency: 'gold', effectLabel: 'Lv1 Harvest/Replant · Lv2 Auto-Plant · Lv3 Auto-Compost' },
  { id: 'qol_auto_loot', store: 'qol', name: 'Auto-Loot Magnet', description: 'Lv 1: Route monster drops directly to Inventory. Lv 2: Route directly to Bank (toggleable in Combat).', baseCost: 3600, costScale: 6, maxLevel: 2, currency: 'gold', effectLabel: 'Direct Drop Routing' },
  { id: 'qol_auto_open_chests', store: 'qol', name: 'Skeleton Key', description: 'Automatically opens treasure chests & reliquaries as soon as you receive them (toggleable in Bank & Inventory).', baseCost: 5800, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Auto-Open Chests' },
  { id: 'qol_frenzy_duration', store: 'qol', name: 'Frenzy Hourglass', description: 'Extends Golden Frenzy duration by +5s per level (base 25s → capped at 60s max with Quest, Bounty & Rebirth).', baseCost: 11000, costScale: 4.8, maxLevel: 2, currency: 'gold', effectLabel: '+5s Frenzy Duration' },
  { id: 'qol_auto_pet', store: 'qol', name: "Beastcaller's Collar", description: 'Automatically equips the matching unlocked Pet when training a skill or entering a pet’s combat zone or World Boss.', baseCost: 7500, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Auto-Equip Pets' },
  { id: 'qol_auto_bury', store: 'qol', name: "Bonekeeper's Urn", description: 'Automatically offers looted bones for Blessings XP and Blessing Points so they never clutter your inventory or bank.', baseCost: 4800, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Auto-Bury Bones' },
  { id: 'qol_auto_bank_skill', store: 'qol', name: "Courier's Satchel", description: 'Automatically sends items gathered or crafted from skilling directly to your Bank instead of filling your 32 inventory slots.', baseCost: 6500, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Auto-Bank Skilling' },
  { id: 'qol_auto_faction', store: 'qol', name: "Envoy's Signet", description: 'Automatically swears oath to the best matching Great House when starting a skill or combat activity.', baseCost: 8500, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Auto-Switch Houses' },
  { id: 'qol_frenzy_charge', store: 'qol', name: 'Kinetic Catalyst', description: 'Charges your Golden Frenzy Surge meter faster from every action and kill.', baseCost: 14500, costScale: 3.7, maxLevel: 3, currency: 'gold', effectLabel: '+20% Frenzy Charge / lv' },
  { id: 'qol_lucky_charm', store: 'qol', name: "Gambler's Die", description: 'Boosts Lucky Find procs during skilling and global Gold gain.', baseCost: 16000, costScale: 3.5, maxLevel: 3, currency: 'gold', modifiersPerLevel: { goldPct: 10 }, effectLabel: '+0.6% Lucky Find & +10% Gold / lv' },
  { id: 'qol_shiny_lens', store: 'qol', name: 'Emberglass Loupe', description: 'Sharpens your eye for blazing Emberforged & ultra-rare ∞ Eternal gear (unlocks at Rebirth 1; +0.4% bonus chance per rank).', baseCost: 24000, costScale: 3.8, maxLevel: 3, currency: 'gold', effectLabel: '+0.4% Emberforged & Eternal Chance / lv' },
  { id: 'qol_chest_luck', store: 'qol', name: 'Master Lockpick', description: 'Pries extra gold and treasure out of every opened chest and reliquary.', baseCost: 12500, costScale: 3.1, maxLevel: 3, currency: 'gold', modifiersPerLevel: { chestLuckPct: 10 }, effectLabel: '+10% Chest Luck / lv' },
  { id: 'qol_auto_sell', store: 'qol', name: "Merchant's Ledger", description: 'Automatically sells newly looted gear or chosen items for Gold using your custom Auto-Sell rules (never sells locked, equipped, or ∞ Eternal items).', baseCost: 4200, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Unlocks Configurable Auto-Sell' },
  { id: 'qol_auto_salvage', store: 'qol', name: "Runesmith's Crucible", description: 'Automatically salvages newly looted spare gear into universal Ember Dust, Refinement Stones/Void Crystals, small Gold, and 40% Salvaging XP using your custom rules (never salvages locked, equipped, or ∞ Eternal items).', baseCost: 5800, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Unlocks Configurable Auto-Salvage' },
  { id: 'qol_salvage_mastery', store: 'qol', name: 'Master Crucible', description: 'Improves all manual and automatic Salvaging yields (+10% Ember Dust yield & +5% Upgrade Stone/Crystal odds per rank).', baseCost: 11500, costScale: 3.1, maxLevel: 3, currency: 'gold', effectLabel: '+10% Ember Dust & +5% Upgrade Odds / lv' },
  { id: 'qol_auto_equip_best', store: 'qol', name: 'Armory Attendant', description: 'Automatically equips stronger wearable style-matched gear into Sets #1–#3 when looted or crafted (never overrides locked slots, ∞ Eternal / ❖ Pinnacle downgrades, #4 Flex, or #5 Skilling).', baseCost: 18000, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Auto-Equip Best Style Gear' },
  { id: 'qol_incubator_slot', store: 'qol', name: 'Ember Incubator Chamber', description: 'Unlocks a 2nd Mystery Egg Incubator slot in the Pets screen so you can hatch two eggs simultaneously (3rd slot unlocks at Rebirth 2).', baseCost: 15000, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: '+1 Incubator Slot' },
  { id: 'qol_shadowstep_gloves', store: 'qol', name: 'Shadowstep Gloves', description: 'Supple velvet gloves that steady your hands during high-tier Heisting targets, counteracting level-scaled difficulty.', baseCost: 8500, costScale: 3.4, maxLevel: 2, currency: 'gold', modifiersPerLevel: { thievingSuccessPct: 10 }, effectLabel: '+10% Heist Success / lv' },
  { id: 'qol_windrunner_boots', store: 'qol', name: 'Windrunner Boots', description: 'Featherlight boots granting sure footing across high-tier Acrobatics trials, reducing trap triggers.', baseCost: 8500, costScale: 3.4, maxLevel: 2, currency: 'gold', modifiersPerLevel: { agilityDodgePct: 10 }, effectLabel: '+10% Acrobatics Trap Dodge / lv' },
  { id: 'qol_auto_skilling_gear', store: 'qol', name: "Artisan's Wardrobe", description: 'Automatically equips the matching Skilling Outfit, Skillcape, and best utility accessories into Loadout #5 (Skilling) and activates Set #5 whenever you train a non-combat skill (requires Loadout #5 via Armory Loadouts).', baseCost: 14000, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Auto-Equip Matching Skilling Set on Skill Start' },
  { id: 'qol_auto_quick_dash', store: 'qol', name: 'Auto-Dash Reflex', description: 'Automatically triggers Acrobatics Quick Dash while running Shadow Trials. Rank 1: every 8s · Rank 2: every 6s · Rank 3: every 4s (instant off cooldown).', baseCost: 10000, costScale: 2.9, maxLevel: 3, currency: 'gold', effectLabel: 'Auto Quick Dash (8s / 6s / 4s)' },
  { id: 'qol_slot_empower', store: 'qol', name: 'Runeforged Arsenal', description: 'Unlocks permanent Equipment Slot Empowering (Lv 0 → 10) inside Forge! Each rank grants +2% base stats to ANY item worn in that slot — survives Rebirth!', baseCost: 26000, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Unlocks Slot Empowering (Rebirth-Safe)' },
  { id: 'qol_multi_craft', store: 'qol', name: "Artisan's Furnace", description: 'Accelerates Smithing, Cooking, Bowcraft, Crafting, Alchemy, and Salvaging actions.', baseCost: 14000, costScale: 3.2, maxLevel: 3, currency: 'gold', modifiersPerLevel: { skillIntervalReductionPct: { smithing: 8, cooking: 8, fletching: 8, crafting: 8, alchemy: 8, salvaging: 8 } }, effectLabel: '+8% Artisan Speed / lv' },
  { id: 'qol_verdant_harvest', store: 'qol', name: 'Verdant Harvester', description: 'Reaps richer crops and herbs from every Farming harvest.', baseCost: 12000, costScale: 3, maxLevel: 3, currency: 'gold', modifiersPerLevel: { farmYieldPct: 20 }, effectLabel: '+20% Farming Yield / lv' },
  { id: 'qol_preserve_catalyst', store: 'qol', name: 'Masterwork Anvil', description: 'Boosts Artisan Masterwork chance globally (pre-refined +1–+3 gear, better Emberforged odds, +30% XP & 1.25× Frenzy charge).', baseCost: 17000, costScale: 3.3, maxLevel: 3, currency: 'gold', modifiersPerLevel: { masterworkPct: 6 }, effectLabel: '+6% Masterwork / lv' },
  { id: 'qol_phoenix_ward', store: 'qol', name: 'Phoenix Ward', description: 'Cheats death! Survives a lethal combat hit at 40% Max HP (Rank 1: 180s cooldown · Rank 2: 90s cooldown).', baseCost: 23000, costScale: 3.5, maxLevel: 2, currency: 'gold', effectLabel: 'Survive Lethal Hit (180s / 90s CD)' },
  { id: 'qol_auto_potion', store: 'qol', name: "Alchemist's Bandolier", description: 'Automatically restocks the same equipped potion from Bank or Inventory when its charges hit 0, and grants +25% bonus charges per bottle.', baseCost: 9000, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Auto-Restock Potion · +25% Charges' },
  { id: 'qol_blessing_eff', store: 'qol', name: 'Sanctified Incense', description: 'Reduces Blessing Point drain across both Combat and Skilling vows.', baseCost: 12000, costScale: 2.9, maxLevel: 3, currency: 'gold', modifiersPerLevel: { prayerCostReductionPct: 15 }, effectLabel: '-15% Blessing Drain / lv' },
  { id: 'qol_ember_pity', store: 'qol', name: 'Emberforged Catalyst', description: 'Adds a flat +0.5% base chance per rank for looted, chest, and crafted gear to roll as ✨ Emberforged (+20% stats). Stacks with Emberglass Loupe!', baseCost: 30000, costScale: 3.3, maxLevel: 3, currency: 'gold', effectLabel: '+0.5% Emberforged Chance / lv' },
  { id: 'qol_chest_bonus_roll', store: 'qol', name: 'Gilded Lockpick', description: 'Grants extra chance for an additional loot roll on every opened chest and reliquary.', baseCost: 15500, costScale: 3.1, maxLevel: 3, currency: 'gold', effectLabel: '+10% Bonus Chest Roll / lv' },
  { id: 'qol_blessing_slot', store: 'qol', name: 'Sanctified Altar', description: 'Expands your simultaneous Active Blessings cap by +1 (stacks with Rebirth 1 and Blessings Lv 100 / R5 up to 4 active).', baseCost: 14000, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: '+1 Active Blessing Slot' },
  { id: 'qol_unique_compass', store: 'qol', name: "Relic Seeker's Lens", description: 'Boosts non-Pinnacle ★ Unique relic drop odds (tiered cap: 3.2% early/mid, 2.2% Ridge, 1.25% endgame; Pinnacle <1%).', baseCost: 27000, costScale: 3.4, maxLevel: 3, currency: 'gold', effectLabel: '+10% Relative ★ Unique Odds / lv' },

  { id: 'hunt_whistle', store: 'hunting', name: 'Beastcaller’s Whistle', description: 'Boosts Wild Pet find odds online & offline for this run (resets on Rebirth).', baseCost: 75, costScale: 2.35, maxLevel: 5, currency: 'huntingTrophies', modifiersPerLevel: { petChancePct: 11 }, effectLabel: '+11% Pet Chance / lv' },
  { id: 'hunt_charm', store: 'hunting', name: 'Tracker’s Fortune Charm', description: 'Drop rate and chest luck bonus for this run (resets on Rebirth).', baseCost: 100, costScale: 2.45, maxLevel: 5, currency: 'huntingTrophies', modifiersPerLevel: { dropRatePct: 8, chestLuckPct: 10 }, effectLabel: '+8% Drop Rate & +10% Chest Luck' },
  { id: 'hunt_snare', store: 'hunting', name: 'Swift Snare', description: 'Accelerates gathering & artisan actions for this run (resets on Rebirth).', baseCost: 125, costScale: 2.65, maxLevel: 5, currency: 'huntingTrophies', modifiersPerLevel: { intervalReductionPct: 3 }, effectLabel: '-3% Global Interval / lv' },
  { id: 'hunt_trophy', store: 'hunting', name: 'Trophy Hunter Codex', description: 'Boosts Global XP across every skill for this run (resets on Rebirth).', baseCost: 150, costScale: 2.75, maxLevel: 5, currency: 'huntingTrophies', modifiersPerLevel: { globalXpPct: 8 }, effectLabel: '+8% Global XP / lv' },
  { id: 'hunt_frenzy', store: 'hunting', name: 'Apex Predator Horn', description: 'Potent combat power relic for this run (resets on Rebirth).', baseCost: 175, costScale: 2.85, maxLevel: 4, currency: 'huntingTrophies', modifiersPerLevel: { damagePct: 6, critChancePct: 5 }, effectLabel: '+6% Damage & +5% Crit / lv' },
  { id: 'qol_beast_sanctuary', store: 'qol', name: 'Sanctuary Expansion', description: 'Expands your Beastcraft Sanctuary with extra expedition capacity and faster expedition runs.', baseCost: 65000, costScale: 3.0, maxLevel: 2, currency: 'gold', effectLabel: '+1 Expedition Slot & +15% Expedition Speed / lv' },
  { id: 'qol_beast_auto_dispatch', store: 'qol', name: 'Sanctuary Bell', description: 'Unlocks Auto-Dispatch in Beastcraft to automatically claim and restart completed expeditions.', baseCost: 140000, costScale: 1, maxLevel: 1, currency: 'gold', effectLabel: 'Auto-claim & restart Beast Expeditions' },
  { id: 'hunt_event', store: 'hunting', name: "Wayfarer's Compass", description: 'Increases fortune from every expedition and random encounter (resets on Rebirth).', baseCost: 125, costScale: 2.55, maxLevel: 4, currency: 'huntingTrophies', modifiersPerLevel: { goldPct: 10, doublingPct: 8 }, effectLabel: '+10% Gold & +8% Double Loot / lv' },
  { id: 'hunt_slayer_sigil', store: 'hunting', name: "Hunter's Guild Sigil", description: 'Bounty charter increasing Bounty Marks and rare drops (resets on Rebirth).', baseCost: 150, costScale: 2.55, maxLevel: 5, currency: 'huntingTrophies', modifiersPerLevel: { slayerCoinsPct: 12, dropRatePct: 8 }, effectLabel: '+12% Bounty Marks & +8% Drop Rate / lv' },
  { id: 'hunt_preservation', store: 'hunting', name: 'Artisan’s Quiver', description: 'Sharpens crafting Masterwork odds and doubles gathered yields (resets on Rebirth).', baseCost: 140, costScale: 2.6, maxLevel: 5, currency: 'huntingTrophies', modifiersPerLevel: { masterworkPct: 4, doublingPct: 4 }, effectLabel: '+4% Masterwork & +4% Double / lv' },
  { id: 'hunt_vitality', store: 'hunting', name: 'Heart of the Wild', description: 'Fortify your maximum Health and Damage Reduction for this run (resets on Rebirth).', baseCost: 160, costScale: 2.65, maxLevel: 5, currency: 'huntingTrophies', modifiersPerLevel: { maxHpPct: 5, damageReductionPct: 2 }, effectLabel: '+5% Max HP & +2% DR / lv' },
  { id: 'hunt_prayer_beads', store: 'hunting', name: "Druid's Totem", description: 'Conserve Blessing Points and strengthen food healing for this run (resets on Rebirth).', baseCost: 130, costScale: 2.55, maxLevel: 4, currency: 'huntingTrophies', modifiersPerLevel: { prayerCostReductionPct: 8, foodHealingPct: 12 }, effectLabel: '-8% Blessing Drain & +12% Heal / lv' },
  { id: 'hunt_crit_lens', store: 'hunting', name: 'Hawkeye Scope', description: 'Sharpen critical strikes and boost attack speed across every style (resets on Rebirth).', baseCost: 180, costScale: 2.7, maxLevel: 5, currency: 'huntingTrophies', modifiersPerLevel: { critDamagePct: 10, attackSpeedPct: 4 }, effectLabel: '+10% Crit DMG & +4% ASPD / lv' },
  { id: 'hunt_overdrive', store: 'hunting', name: 'Feral Instinct', description: 'Charges Battle Overdrive faster in combat and boosts Lifesteal (resets on Rebirth).', baseCost: 210, costScale: 2.85, maxLevel: 3, currency: 'huntingTrophies', modifiersPerLevel: { lifestealPct: 6 }, effectLabel: '+12% Battle Surge & +6% Lifesteal / lv' },
];

export const REBIRTH_SAFE_QOL_UPGRADE_IDS: ReadonlySet<string> = new Set([
  'qol_bank_slots',
  'qol_equip_sets',
  'qol_slot_empower',
  'qol_incubator_slot',
  'qol_dual_wc',
  'qol_offline_cap',
  'qol_offline_eff',
  'qol_auto_loot',
  'qol_auto_open_chests',
  'qol_auto_bury',
  'qol_auto_bank_skill',
  'qol_auto_pet',
  'qol_auto_switch_loadout',
  'qol_auto_faction',
  'qol_auto_sell',
  'qol_auto_salvage',
  'qol_auto_equip_best',
  'qol_auto_skilling_gear',
  'qol_auto_replant',
  'qol_auto_potion',
  'qol_auto_quick_dash',
  'qol_beast_auto_dispatch',
]);

export function isShopUpgradeRebirthSafe(upgradeId: string): boolean {
  return REBIRTH_SAFE_QOL_UPGRADE_IDS.has(upgradeId);
}

export const SHOP_UPGRADES_BY_ID: Record<string, ShopUpgradeDef> = Object.fromEntries(SHOP_UPGRADES.map((u) => [u.id, u]));

export function upgradeCost(u: ShopUpgradeDef, currentLevel: number): number {
  return Math.floor(u.baseCost * 2 * Math.pow(u.costScale, currentLevel));
}

export function getMaxHuntingUpgradeRank(u: ShopUpgradeDef, _rebirthCount: number): number {
  return u.maxLevel;
}

// ============ ROTATING WORLD EVENTS (Every 15 Minutes) ============
export const WORLD_EVENTS: WorldEventDef[] = [
  { id: 'ev_gilded_tide', name: 'Gilded Tide', description: '+25% Gold & +20% Double Loot across Thornkeep.', color: '#d4a84f', modifiers: { goldPct: 25, doublingPct: 20 } },
  { id: 'ev_solar_flare', name: 'Solar Flare', description: '+25% Global XP & +12% Masterwork.', color: '#f08b3e', modifiers: { globalXpPct: 25, masterworkPct: 12 } },
  { id: 'ev_blood_moon', name: 'Blood Moon', description: '+20% All Damage, +25% Drop Rate & +15% Bounty Marks.', color: '#d94b5b', modifiers: { damagePct: 20, dropRatePct: 25, slayerCoinsPct: 15 } },
  { id: 'ev_starfall', name: 'Eclipse Surge', description: '+18% Pet Chance, +15% Double Loot & -10% Interval.', color: '#9b6bff', modifiers: { petChancePct: 18, doublingPct: 15, intervalReductionPct: 10 } },
];

export const WORLD_EVENT_DURATION_MS = 15 * 60 * 1000;

export function getActiveWorldEvent(
  nowMs: number,
  offset = 0,
  attunedWorldEventId?: string | null,
  rebirthCount = 0,
): { event: WorldEventDef; remainingMs: number; attuned: boolean } {
  if (rebirthCount >= 4 && attunedWorldEventId) {
    const pinned = WORLD_EVENTS.find((e) => e.id === attunedWorldEventId);
    if (pinned) {
      const boostedMods: ModifierBundle = {};
      for (const [k, v] of Object.entries(pinned.modifiers)) {
        if (typeof v === 'number') (boostedMods as Record<string, number>)[k] = Math.round(v * 1.25);
      }
      return {
        event: { ...pinned, description: `${pinned.description} (+25% R4 Attunement)`, modifiers: boostedMods },
        remainingMs: WORLD_EVENT_DURATION_MS,
        attuned: true,
      };
    }
  }
  const idx = (Math.floor(nowMs / WORLD_EVENT_DURATION_MS) + offset) % WORLD_EVENTS.length;
  const safeIdx = (idx + WORLD_EVENTS.length) % WORLD_EVENTS.length;
  const elapsedInSlot = nowMs % WORLD_EVENT_DURATION_MS;
  return { event: WORLD_EVENTS[safeIdx], remainingMs: WORLD_EVENT_DURATION_MS - elapsedInSlot, attuned: false };
}

// ============ GUIDED QUESTS (36 Milestones Across Every System!) ============
export const QUESTS: QuestDef[] = [
  // Gathering & Artisan Progression
  { id: 'q_wc_10', title: 'First Timber', description: 'Reach Logging Lv 10.', kind: 'skill_level', skillId: 'woodcutting', target: 10, rewardGold: 450, rewardItems: [{ itemId: 'tool_axe_iron', qty: 1 }, { itemId: 'log_oak', qty: 20 }] },
  { id: 'q_wc_35', title: 'Forest Warden', description: 'Reach Logging Lv 35.', kind: 'skill_level', skillId: 'woodcutting', target: 35, rewardGold: 1800, rewardItems: [{ itemId: 'log_yew', qty: 30 }, { itemId: 'chest_wood', qty: 2 }] },
  { id: 'q_wc_70', title: 'Heartwood Arborist', description: 'Reach Logging Lv 70.', kind: 'skill_level', skillId: 'woodcutting', target: 70, rewardGold: 8500, rewardItems: [{ itemId: 'chest_ashen', qty: 2 }, { itemId: 'tool_axe_runite', qty: 1 }] },
  { id: 'q_fm_15', title: 'Kindle the Hearth', description: 'Reach Bonfires Lv 15 to empower your Global XP Bonfire.', kind: 'skill_level', skillId: 'firemaking', target: 15, rewardGold: 650, rewardItems: [{ itemId: 'pot_xp_1', qty: 2 }] },
  { id: 'q_fm_50', title: 'Blazing Beacon', description: 'Reach Bonfires Lv 50.', kind: 'skill_level', skillId: 'firemaking', target: 50, rewardGold: 4200, rewardItems: [{ itemId: 'pot_xp_1', qty: 4 }, { itemId: 'chest_crypt', qty: 2 }] },
  { id: 'q_min_15', title: 'Into the Seam', description: 'Reach Mining Lv 15.', kind: 'skill_level', skillId: 'mining', target: 15, rewardGold: 750, rewardItems: [{ itemId: 'tool_pick_iron', qty: 1 }, { itemId: 'ore_iron', qty: 25 }] },
  { id: 'q_min_45', title: 'Malachite Prospector', description: 'Reach Mining Lv 45.', kind: 'skill_level', skillId: 'mining', target: 45, rewardGold: 3200, rewardItems: [{ itemId: 'ore_adamant', qty: 30 }, { itemId: 'chest_crypt', qty: 2 }] },
  { id: 'q_min_80', title: 'Heart of the Mountain', description: 'Reach Mining Lv 80.', kind: 'skill_level', skillId: 'mining', target: 80, rewardGold: 14000, rewardItems: [{ itemId: 'chest_ashen', qty: 2 }, { itemId: 'mat_refine_stone', qty: 5 }] },
  { id: 'q_sm_25', title: 'Apprentice Smith', description: 'Reach Smithing Lv 25.', kind: 'skill_level', skillId: 'smithing', target: 25, rewardGold: 1400, rewardItems: [{ itemId: 'bar_steel', qty: 20 }, { itemId: 'mat_refine_stone', qty: 1 }] },
  { id: 'q_sm_60', title: 'Master of the Anvil', description: 'Reach Smithing Lv 60.', kind: 'skill_level', skillId: 'smithing', target: 60, rewardGold: 6500, rewardItems: [{ itemId: 'bar_emerald', qty: 20 }, { itemId: 'chest_ashen', qty: 1 }] },
  { id: 'q_sm_90', title: 'Voidforged Artisan', description: 'Reach Smithing Lv 90.', kind: 'skill_level', skillId: 'smithing', target: 90, rewardGold: 22000, rewardItems: [{ itemId: 'mat_void_crystal', qty: 3 }, { itemId: 'chest_void', qty: 2 }] },
  { id: 'q_fish_25', title: 'River Angler', description: 'Reach Fishing Lv 25.', kind: 'skill_level', skillId: 'fishing', target: 25, rewardGold: 1200, rewardItems: [{ itemId: 'food_salmon', qty: 20 }, { itemId: 'tool_rod_iron', qty: 1 }] },
  { id: 'q_fish_60', title: 'Deepsea Captain', description: 'Reach Fishing Lv 60.', kind: 'skill_level', skillId: 'fishing', target: 60, rewardGold: 6200, rewardItems: [{ itemId: 'food_ironfin', qty: 20 }, { itemId: 'chest_crypt', qty: 2 }] },
  { id: 'q_cook_20', title: 'Provisioner', description: 'Reach Cooking Lv 20 for stronger Auto-Heal meals.', kind: 'skill_level', skillId: 'cooking', target: 20, rewardGold: 1100, rewardItems: [{ itemId: 'food_salmon', qty: 15 }] },
  { id: 'q_hunt_25', title: 'Wilderness Tracker', description: 'Reach Hunting Lv 25.', kind: 'skill_level', skillId: 'hunting', target: 25, rewardGold: 1500, rewardItems: [{ itemId: 'mat_hide_soft', qty: 25 }, { itemId: 'chest_wood', qty: 2 }] },
  { id: 'q_fletch_30', title: 'Bowyer of the Woods', description: 'Reach Bowcraft Lv 30.', kind: 'skill_level', skillId: 'fletching', target: 30, rewardGold: 1700, rewardItems: [{ itemId: 'log_yew', qty: 25 }, { itemId: 'chest_crypt', qty: 1 }] },
  { id: 'q_craft_20', title: 'Artisan Hands', description: 'Complete 20 artisan crafts/actions.', kind: 'craft_count', target: 20, rewardGold: 1200, rewardItems: [{ itemId: 'mat_refine_stone', qty: 2 }] },
  { id: 'q_craft_200', title: 'Guildwork Legend', description: 'Complete 200 artisan crafts/actions.', kind: 'craft_count', target: 200, rewardGold: 5500, rewardItems: [{ itemId: 'mat_refine_stone', qty: 4 }, { itemId: 'chest_crypt', qty: 2 }] },
  { id: 'q_alch_35', title: 'Elixir Brewer', description: 'Reach Alchemy Lv 35.', kind: 'skill_level', skillId: 'alchemy', target: 35, rewardGold: 2400, rewardItems: [{ itemId: 'pot_gather_1', qty: 3 }, { itemId: 'pot_combat_1', qty: 2 }] },
  { id: 'q_farm_10', title: 'First Harvests', description: 'Harvest 10 Farming plots.', kind: 'farm_harvests', target: 10, rewardGold: 1500, rewardItems: [{ itemId: 'seed_bloodroot', qty: 5 }, { itemId: 'seed_frostbloom', qty: 3 }] },
  { id: 'q_agil_15', title: 'Shadow Runner', description: 'Complete 15 Shadow Trial parkour runs.', kind: 'agility_trials', target: 15, rewardGold: 1800, rewardItems: [{ itemId: 'chest_wood', qty: 3 }, { itemId: 'pot_gather_1', qty: 2 }] },
  { id: 'q_agil_75', title: 'Phantom Acrobat', description: 'Complete 75 Shadow Trial parkour runs.', kind: 'agility_trials', target: 75, rewardGold: 9500, rewardItems: [{ itemId: 'chest_ashen', qty: 2 }, { itemId: 'mat_refine_stone', qty: 4 }] },

  // Combat, Bounty, Dungeons & Bosses
  { id: 'q_kills_15', title: 'Rite of Blood', description: 'Slay 15 monsters in combat.', kind: 'kills', target: 15, rewardGold: 900, rewardItems: [{ itemId: 'chest_wood', qty: 2 }, { itemId: 'food_trout', qty: 15 }], rewardSlayerCoins: 60 },
  { id: 'q_kills_100', title: 'Seasoned Hunter', description: 'Slay 100 monsters in combat.', kind: 'kills', target: 100, rewardGold: 3600, rewardItems: [{ itemId: 'chest_crypt', qty: 2 }, { itemId: 'food_crab', qty: 20 }], rewardSlayerCoins: 180 },
  { id: 'q_kills_500', title: 'Scourge of Thornkeep', description: 'Slay 500 monsters in combat.', kind: 'kills', target: 500, rewardGold: 15000, rewardItems: [{ itemId: 'chest_ashen', qty: 3 }, { itemId: 'mat_refine_stone', qty: 5 }], rewardSlayerCoins: 450 },
  { id: 'q_goblins_3', title: 'Goblin Bounty', description: 'Ambush and slay 3 Treasure Goblins.', kind: 'goblin_kills', target: 3, rewardGold: 5000, rewardItems: [{ itemId: 'chest_crypt', qty: 2 }, { itemId: 'mat_refine_stone', qty: 2 }] },
  { id: 'q_dg_10', title: 'Echo Breaker', description: 'Reach Floor 10 in any Endless Spire Dungeon.', kind: 'dungeon_floor', target: 10, rewardGold: 4000, rewardItems: [{ itemId: 'chest_crypt', qty: 3 }, { itemId: 'mat_refine_stone', qty: 3 }] },
  { id: 'q_dg_25', title: 'Spire Conqueror', description: 'Reach Floor 25 in any Endless Spire Dungeon.', kind: 'dungeon_floor', target: 25, rewardGold: 16000, rewardItems: [{ itemId: 'chest_ashen', qty: 3 }, { itemId: 'mat_void_crystal', qty: 2 }] },
  { id: 'q_morvane', title: 'Regicide', description: 'Defeat Morvane, the Ashen King.', kind: 'boss_kill', bossId: 'wb_morvane', target: 1, rewardGold: 25000, rewardItems: [{ itemId: 'chest_void', qty: 2 }, { itemId: 'mat_void_crystal', qty: 4 }], rewardRebirthShards: 25 },
  { id: 'q_serath', title: 'Silencing the Choir', description: 'Defeat Serath, Abyssal Queen.', kind: 'boss_kill', bossId: 'wb_serath', target: 1, rewardGold: 45000, rewardItems: [{ itemId: 'chest_void', qty: 3 }, { itemId: 'mat_void_crystal', qty: 6 }], rewardRebirthShards: 40 },
  { id: 'q_azhurak', title: 'Eclipse Shattered', description: 'Defeat Azhurak, Void Sovereign.', kind: 'boss_kill', bossId: 'wb_azhurak', target: 1, rewardGold: 100000, rewardItems: [{ itemId: 'chest_void', qty: 6 }, { itemId: 'mat_void_crystal', qty: 12 }], rewardRebirthShards: 80 },

  // Collection, Momentum (Frenzy Bonus!), Factions & Endgame
  { id: 'q_frenzy_master', title: 'Master of Momentum', description: 'Open 25 treasure chests to extend Golden Frenzy permanently by +5s!', kind: 'chest_count', target: 25, rewardGold: 4500, rewardItems: [{ itemId: 'chest_crypt', qty: 2 }], rewardFrenzySec: 5 },
  { id: 'q_uniques_3', title: 'Relic Hunter', description: 'Discover 3 unique monster-exclusive equipment drops.', kind: 'unique_count', target: 3, rewardGold: 6000, rewardItems: [{ itemId: 'chest_crypt', qty: 2 }, { itemId: 'mat_refine_stone', qty: 3 }] },
  { id: 'q_shiny_3', title: 'Emberforged Hoard', description: 'Obtain 3 Emberforged gear pieces from crafting, drops, or chests.', kind: 'shiny_count', target: 3, rewardGold: 8000, rewardItems: [{ itemId: 'chest_ashen', qty: 2 }, { itemId: 'mat_refine_stone', qty: 4 }] },
  { id: 'q_pet_2', title: 'Beastcaller', description: 'Discover 2 Wild Pets.', kind: 'pet_count', target: 2, rewardGold: 3500, rewardItems: [{ itemId: 'mat_refine_stone', qty: 3 }] },
  { id: 'q_fac_3', title: 'Sworn Envoy', description: 'Reach Rank 3 with any Great House.', kind: 'faction_rank', target: 3, rewardGold: 5000, rewardItems: [{ itemId: 'chest_ashen', qty: 1 }] },
  { id: 'q_total_150', title: 'Seasoned Wanderer', description: 'Reach Total Level 150.', kind: 'total_level', target: 150, rewardGold: 2500, rewardItems: [{ itemId: 'chest_crypt', qty: 2 }, { itemId: 'mat_emerald', qty: 4 }], rewardSlayerCoins: 150 },
  { id: 'q_total_400', title: 'Champion of Thornkeep', description: 'Reach Total Level 400.', kind: 'total_level', target: 400, rewardGold: 12000, rewardItems: [{ itemId: 'chest_ashen', qty: 3 }, { itemId: 'mat_void_crystal', qty: 2 }], rewardRebirthShards: 10 },
  { id: 'q_rebirth_1', title: 'Ember Reborn', description: 'Complete your first Rebirth Ascension.', kind: 'rebirth_count', target: 1, rewardGold: 15000, rewardItems: [{ itemId: 'chest_void', qty: 2 }], rewardRebirthShards: 20 },

  // Expanded Early / Mid / Late Quests
  { id: 'q_salvage_10', title: 'First Salvage', description: 'Salvage 10 pieces of spare gear into materials.', kind: 'salvage_count', target: 10, rewardGold: 1500, rewardItems: [{ itemId: 'mat_refine_stone', qty: 2 }] },
  { id: 'q_salvage_75', title: 'Master Scrapper', description: 'Salvage 75 pieces of gear (manual or auto).', kind: 'salvage_count', target: 75, rewardGold: 8500, rewardItems: [{ itemId: 'mat_refine_stone', qty: 4 }, { itemId: 'chest_ashen', qty: 1 }] },
  { id: 'q_thieve_25', title: 'Cutpurse Apprentice', description: 'Reach Heisting Lv 25.', kind: 'skill_level', skillId: 'thieving', target: 25, rewardGold: 2200, rewardItems: [{ itemId: 'chest_wood', qty: 3 }] },
  { id: 'q_thieve_65', title: 'Vault Phantom', description: 'Reach Heisting Lv 65.', kind: 'skill_level', skillId: 'thieving', target: 65, rewardGold: 12000, rewardItems: [{ itemId: 'chest_ashen', qty: 2 }, { itemId: 'pot_xp_1', qty: 3 }] },
  { id: 'q_prayer_30', title: 'Voice of Devotion', description: 'Reach Blessings Lv 30.', kind: 'skill_level', skillId: 'prayer', target: 30, rewardGold: 2400, rewardItems: [{ itemId: 'mat_dragon_bones', qty: 10 }] },
  { id: 'q_prayer_75', title: 'High Confessor', description: 'Reach Blessings Lv 75.', kind: 'skill_level', skillId: 'prayer', target: 75, rewardGold: 14000, rewardItems: [{ itemId: 'mat_void_bones', qty: 12 }, { itemId: 'chest_ashen', qty: 2 }] },
  { id: 'q_slayer_30', title: 'Contract Enforcer', description: 'Reach Bounties Lv 30.', kind: 'skill_level', skillId: 'slayer', target: 30, rewardGold: 2800, rewardItems: [{ itemId: 'chest_crypt', qty: 2 }], rewardSlayerCoins: 180 },
  { id: 'q_slayer_70', title: 'Executioner Prime', description: 'Reach Bounties Lv 70.', kind: 'skill_level', skillId: 'slayer', target: 70, rewardGold: 16000, rewardItems: [{ itemId: 'chest_ashen', qty: 2 }], rewardSlayerCoins: 450 },
  { id: 'q_crafting_50', title: 'Master Jeweler', description: 'Reach Crafting Lv 50.', kind: 'skill_level', skillId: 'crafting', target: 50, rewardGold: 5500, rewardItems: [{ itemId: 'mat_emerald', qty: 6 }, { itemId: 'mat_ruby', qty: 4 }] },
  { id: 'q_cooking_65', title: 'Royal Chef', description: 'Reach Cooking Lv 65.', kind: 'skill_level', skillId: 'cooking', target: 65, rewardGold: 7500, rewardItems: [{ itemId: 'food_manta', qty: 25 }] },
  { id: 'q_kaelith', title: 'Plague Purged', description: 'Defeat Kaelith, Plague Sovereign.', kind: 'boss_kill', bossId: 'wb_kaelith', target: 1, rewardGold: 9500, rewardItems: [{ itemId: 'chest_crypt', qty: 3 }, { itemId: 'mat_refine_stone', qty: 3 }], rewardRebirthShards: 10 },
  { id: 'q_vorgath', title: 'Titan Toppled', description: 'Defeat Vorgath, Magma Colossus.', kind: 'boss_kill', bossId: 'wb_vorgath', target: 1, rewardGold: 16000, rewardItems: [{ itemId: 'chest_ashen', qty: 3 }, { itemId: 'mat_refine_stone', qty: 5 }], rewardRebirthShards: 15 },

  // Post-Rebirth Quests (R1+)
  { id: 'q_solarys', title: 'Eclipse the Dawn', description: 'Defeat Solarys, Crowned Seraph.', kind: 'boss_kill', bossId: 'wb_solarys', rebirthReq: 1, target: 1, rewardGold: 120000, rewardItems: [{ itemId: 'chest_void', qty: 4 }], rewardRebirthShards: 60 },
  { id: 'q_kaelor', title: 'Breaker of Doomblade', description: 'Defeat Kaelor, Doomblade Titan.', kind: 'boss_kill', bossId: 'wb_kaelor', rebirthReq: 1, target: 1, rewardGold: 145000, rewardItems: [{ itemId: 'chest_void', qty: 4 }], rewardRebirthShards: 75 },
  { id: 'q_veyla', title: 'Storm Silenced', description: 'Defeat Veyla, Tempest Empress.', kind: 'boss_kill', bossId: 'wb_veyla', rebirthReq: 1, target: 1, rewardGold: 145000, rewardItems: [{ itemId: 'chest_void', qty: 4 }], rewardRebirthShards: 75 },
  { id: 'q_thalor', title: 'Unmaking the Stars', description: 'Defeat Thalor, Architect of Stars.', kind: 'boss_kill', bossId: 'wb_thalor', rebirthReq: 1, target: 1, rewardGold: 165000, rewardItems: [{ itemId: 'chest_void', qty: 5 }], rewardRebirthShards: 90 },
  { id: 'q_rebirth_2', title: 'Twice Forged', description: 'Complete your second Rebirth Ascension.', kind: 'rebirth_count', target: 2, rewardGold: 50000, rewardItems: [{ itemId: 'chest_void', qty: 4 }], rewardRebirthShards: 50 },
  // v2.5 Expansion Quests (+24: 100 Enemies, Bones, Slot Empowering, Outfits, Mid/Late & R3–R5)
  { id: 'q_bones_25', title: 'Keeper of the Pyre', description: 'Offer 25 bones (any tier) to restore Blessings.', kind: 'bone_offerings', target: 25, rewardGold: 2200, rewardItems: [{ itemId: 'mat_crypt_bones', qty: 12 }] },
  { id: 'q_bones_150', title: 'Reliquary Devotee', description: 'Offer 150 bones (any tier) to the altar.', kind: 'bone_offerings', target: 150, rewardGold: 12000, rewardItems: [{ itemId: 'mat_ashen_bones', qty: 15 }, { itemId: 'chest_crypt', qty: 2 }] },
  { id: 'q_bones_500', title: 'Voice of the Sanctum', description: 'Offer 500 bones (any tier) across your journey.', kind: 'bone_offerings', target: 500, rewardGold: 36000, rewardItems: [{ itemId: 'mat_astral_bones', qty: 10 }, { itemId: 'chest_ashen', qty: 3 }] },
  { id: 'q_empower_5', title: 'Runeforged Initiate', description: 'Reach 5 total ranks in Equipment Slot Empowering (Forge).', kind: 'slot_empower_total', target: 5, rewardGold: 14000, rewardItems: [{ itemId: 'mat_refine_stone', qty: 6 }] },
  { id: 'q_empower_25', title: 'Runeforged Master', description: 'Reach 25 total ranks in Equipment Slot Empowering.', kind: 'slot_empower_total', target: 25, rewardGold: 55000, rewardItems: [{ itemId: 'mat_refine_stone', qty: 14 }, { itemId: 'mat_void_crystal', qty: 4 }] },
  { id: 'q_empower_60', title: 'Living Armory', description: 'Reach 60 total ranks in Equipment Slot Empowering.', kind: 'slot_empower_total', rebirthReq: 2, target: 60, rewardGold: 140000, rewardItems: [{ itemId: 'mat_void_crystal', qty: 10 }, { itemId: 'chest_void', qty: 4 }] },
  { id: 'q_outfit_4', title: 'Tailor of Fate', description: 'Discover 4 Skilling Outfit pieces from Lucky Drops or Chests.', kind: 'skilling_pieces_count', target: 4, rewardGold: 8500, rewardItems: [{ itemId: 'chest_crypt', qty: 2 }] },
  { id: 'q_outfit_12', title: 'Guild Regalia', description: 'Discover 12 Skilling Outfit pieces.', kind: 'skilling_pieces_count', target: 12, rewardGold: 34000, rewardItems: [{ itemId: 'chest_ashen', qty: 3 }] },
  { id: 'q_uniques_15', title: 'Curator of Oddities', description: 'Discover 15 monster-exclusive ★ Unique relics.', kind: 'unique_count', target: 15, rewardGold: 22000, rewardItems: [{ itemId: 'chest_ashen', qty: 3 }, { itemId: 'mat_refine_stone', qty: 6 }] },
  { id: 'q_uniques_40', title: 'Trophy Vault', description: 'Discover 40 monster-exclusive ★ Unique relics.', kind: 'unique_count', target: 40, rewardGold: 68000, rewardItems: [{ itemId: 'chest_void', qty: 3 }, { itemId: 'mat_void_crystal', qty: 5 }] },
  { id: 'q_kills_1500', title: 'Bane of the Realm', description: 'Slay 1,500 monsters across Thornkeep.', kind: 'kills', target: 1500, rewardGold: 38000, rewardItems: [{ itemId: 'chest_ashen', qty: 4 }], rewardSlayerCoins: 750 },
  { id: 'q_farm_45', title: 'Bountiful Steward', description: 'Harvest 45 Farming plots.', kind: 'farm_harvests', target: 45, rewardGold: 11000, rewardItems: [{ itemId: 'seed_frostbloom', qty: 8 }, { itemId: 'seed_voidshade', qty: 5 }] },
  { id: 'q_farm_120', title: 'Harvest Sovereign', description: 'Harvest 120 Farming plots.', kind: 'farm_harvests', target: 120, rewardGold: 36000, rewardItems: [{ itemId: 'seed_spirit', qty: 10 }, { itemId: 'chest_ashen', qty: 2 }] },
  { id: 'q_alch_70', title: 'Grand Alchemist', description: 'Reach Alchemy Lv 70.', kind: 'skill_level', skillId: 'alchemy', target: 70, rewardGold: 18500, rewardItems: [{ itemId: 'pot_combat_1', qty: 8 }, { itemId: 'pot_xp_1', qty: 6 }] },
  { id: 'q_fletch_70', title: 'Master Fletcher', description: 'Reach Bowcraft Lv 70.', kind: 'skill_level', skillId: 'fletching', target: 70, rewardGold: 16500, rewardItems: [{ itemId: 'chest_ashen', qty: 2 }, { itemId: 'mat_refine_stone', qty: 4 }] },
  { id: 'q_crafting_80', title: 'Arcane Goldsmith', description: 'Reach Crafting Lv 80.', kind: 'skill_level', skillId: 'crafting', target: 80, rewardGold: 26000, rewardItems: [{ itemId: 'mat_void_crystal', qty: 4 }, { itemId: 'chest_void', qty: 2 }] },
  { id: 'q_beast_20', title: 'Kindred Whistle', description: 'Reach Beastcraft Lv 20.', kind: 'skill_level', skillId: 'beastcraft', target: 20, rewardGold: 6500, rewardItems: [{ itemId: 'treat_herb', qty: 6 }, { itemId: 'shard_verdant', qty: 4 }] },
  { id: 'q_beast_50', title: 'Sanctuary Keeper', description: 'Reach Beastcraft Lv 50.', kind: 'skill_level', skillId: 'beastcraft', target: 50, rewardGold: 16500, rewardItems: [{ itemId: 'treat_feast', qty: 5 }, { itemId: 'shard_ember', qty: 4 }] },
  { id: 'q_beast_80', title: 'Companion Marshal', description: 'Reach Beastcraft Lv 80.', kind: 'skill_level', skillId: 'beastcraft', target: 80, rewardGold: 38000, rewardItems: [{ itemId: 'treat_astral', qty: 4 }, { itemId: 'shard_astral', qty: 5 }] },
  { id: 'q_beast_100', title: 'Sovereign Beastmaster', description: 'Reach Beastcraft Lv 100.', kind: 'skill_level', skillId: 'beastcraft', target: 100, rewardGold: 75000, rewardItems: [{ itemId: 'egg_astral', qty: 1 }, { itemId: 'treat_astral', qty: 6 }] },
  { id: 'q_hunt_65', title: 'Apex Stalker', description: 'Reach Hunting Lv 65.', kind: 'skill_level', skillId: 'hunting', target: 65, rewardGold: 15500, rewardItems: [{ itemId: 'mat_dragon_bones', qty: 15 }, { itemId: 'chest_ashen', qty: 2 }] },
  { id: 'q_cook_90', title: 'Feastmaster', description: 'Reach Cooking Lv 90.', kind: 'skill_level', skillId: 'cooking', target: 90, rewardGold: 28000, rewardItems: [{ itemId: 'chest_void', qty: 2 }, { itemId: 'mat_refine_stone', qty: 5 }] },
  { id: 'q_dg_40', title: 'Abyssal Climber', description: 'Reach Floor 40 in any Endless Spire Dungeon.', kind: 'dungeon_floor', target: 40, rewardGold: 42000, rewardItems: [{ itemId: 'chest_void', qty: 3 }, { itemId: 'mat_void_crystal', qty: 4 }] },
  { id: 'q_dg_60', title: 'Spire Monarch', description: 'Reach Floor 60 in any Endless Spire Dungeon.', kind: 'dungeon_floor', target: 60, rewardGold: 95000, rewardItems: [{ itemId: 'chest_void', qty: 5 }, { itemId: 'mat_void_crystal', qty: 8 }] },
  { id: 'q_chests_100', title: 'Vault Breaker', description: 'Open 100 treasure chests or reliquaries.', kind: 'chest_count', target: 100, rewardGold: 24000, rewardItems: [{ itemId: 'chest_ashen', qty: 3 }, { itemId: 'mat_refine_stone', qty: 6 }] },
  { id: 'q_pinnacle_1', title: 'Touch the Pinnacle', description: 'Defeat any Pinnacle World Boss (Malakor, Nyxara, or Aurelion).', kind: 'pinnacle_boss_kills', rebirthReq: 2, target: 1, rewardGold: 200000, rewardItems: [{ itemId: 'chest_void', qty: 5 }, { itemId: 'mat_astral_bones', qty: 12 }], rewardRebirthShards: 120 },
  { id: 'q_rebirth_3', title: 'Twin Soul Awakened', description: 'Complete your 3rd Rebirth Ascension.', kind: 'rebirth_count', target: 3, rewardGold: 120000, rewardItems: [{ itemId: 'chest_void', qty: 5 }], rewardRebirthShards: 85 },
  { id: 'q_rebirth_5', title: 'Transcendent Flame', description: 'Complete your 5th Rebirth Ascension.', kind: 'rebirth_count', target: 5, rewardGold: 280000, rewardItems: [{ itemId: 'chest_void', qty: 8 }, { itemId: 'mat_void_crystal', qty: 12 }], rewardRebirthShards: 150 },
];

export function isQuestAvailableForRebirth(q: QuestDef, rebirthCount: number): boolean {
  if (q.rebirthReq && rebirthCount < q.rebirthReq) return false;
  if (q.kind === 'rebirth_count' && rebirthCount < q.target) return false;
  if (q.kind === 'slot_empower_total' && q.target > getMaxTotalSlotEmpowerRanks(rebirthCount)) return false;
  if (q.bossId) {
    const req = WORLD_BOSSES_BY_ID[q.bossId]?.rebirthReq ?? 0;
    if (rebirthCount < req) return false;
  }
  return true;
}

export function getQuestProgress(state: {
  skills: Record<string, { level: number }>;
  metaTotalLevel: number;
  totalKills: number;
  totalCrafts: number;
  totalItemsSalvaged?: number;
  totalChestsOpened: number;
  totalFarmHarvests: number;
  totalGoldEarned: number;
  agilityTrialsCompleted?: number;
  goblinsSlain?: number;
  shinyFound?: number;
  eternalFound?: number;
  rebirthCount: number;
  dungeonBestFloors: Record<string, number>;
  factionRep: Record<string, number>;
  ownedPets: string[];
  bossKills: Record<string, number>;
  discoveredItems: string[];
  bonesOffered?: number;
  slotEmpowerLevels?: Partial<Record<string, number>>;
}, q: QuestDef): number {
  switch (q.kind) {
    case 'skill_level': return q.skillId ? state.skills[q.skillId]?.level ?? 0 : 0;
    case 'total_level': return state.metaTotalLevel;
    case 'kills': return state.totalKills;
    case 'craft_count': return state.totalCrafts;
    case 'salvage_count': return state.totalItemsSalvaged ?? 0;
    case 'chest_count': return state.totalChestsOpened;
    case 'farm_harvests': return state.totalFarmHarvests;
    case 'gold_earned': return state.totalGoldEarned;
    case 'agility_trials': return state.agilityTrialsCompleted ?? 0;
    case 'goblin_kills': return state.goblinsSlain ?? 0;
    case 'shiny_count': return (state.shinyFound ?? 0) + (state.eternalFound ?? 0);
    case 'rebirth_count': return state.rebirthCount;
    case 'unique_count': return state.discoveredItems.filter((id) => id.startsWith('uniq_') || id.startsWith('shiny_uniq_') || id.startsWith('eternal_uniq_')).length;
    case 'dungeon_floor': return Math.max(0, ...Object.values(state.dungeonBestFloors));
    case 'pet_count': return state.ownedPets.length;
    case 'faction_rank': return Math.max(...Object.values(state.factionRep).map((r) => factionRankFromRep(r).rank));
    case 'boss_kill': return q.bossId ? state.bossKills[q.bossId] ?? 0 : 0;
    case 'bone_offerings': return state.bonesOffered ?? 0;
    case 'slot_empower_total': return Object.values(state.slotEmpowerLevels ?? {}).reduce<number>((a, b) => a + (b ?? 0), 0);
    case 'skilling_pieces_count': return state.discoveredItems.filter((id) => id.startsWith('sk_')).length;
    case 'pinnacle_boss_kills': return (state.bossKills.wb_malakor ?? 0) + (state.bossKills.wb_nyxara ?? 0) + (state.bossKills.wb_aurelion ?? 0);
    default: return 0;
  }
}

// ============ ACHIEVEMENTS (Permanent Passive Bonuses) ============
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'ach_kill_10', title: 'First Blood', description: 'Slay 10 monsters.', category: 'combat', target: 10, statKey: 'totalKills', bonusLabel: '+2% All Damage', modifiers: { damagePct: 2 } },
  { id: 'ach_kill_100', title: 'Scourge of Beasts', description: 'Slay 100 monsters.', category: 'combat', target: 100, statKey: 'totalKills', bonusLabel: '+4% All Damage', modifiers: { damagePct: 4 } },
  { id: 'ach_kill_500', title: 'Reaper of Thornkeep', description: 'Slay 500 monsters.', category: 'combat', target: 500, statKey: 'totalKills', bonusLabel: '+6% Damage & +2% DR', modifiers: { damagePct: 6, damageReductionPct: 2 } },
  { id: 'ach_act_100', title: 'Steady Labor', description: 'Complete 100 skilling actions.', category: 'skilling', target: 100, statKey: 'totalActionsCompleted', bonusLabel: '+3% Global XP', modifiers: { globalXpPct: 3 } },
  { id: 'ach_act_1000', title: 'Tireless Artisan', description: 'Complete 1,000 skilling actions.', category: 'skilling', target: 1000, statKey: 'totalActionsCompleted', bonusLabel: '+5% Masterwork', modifiers: { masterworkPct: 5 } },
  { id: 'ach_farm_10', title: 'Green Thumb', description: 'Harvest 10 Farming plots.', category: 'skilling', target: 10, statKey: 'totalFarmHarvests', bonusLabel: '+12% Harvest Yield', modifiers: { farmYieldPct: 12 } },
  { id: 'ach_chest_10', title: 'Treasure Seeker', description: 'Open 10 treasure chests.', category: 'collection', target: 10, statKey: 'totalChestsOpened', bonusLabel: '+6% Drop Rate', modifiers: { dropRatePct: 6 } },
  { id: 'ach_gold_50k', title: 'Gilded Purse', description: 'Earn 50,000 cumulative Gold.', category: 'collection', target: 50000, statKey: 'totalGoldEarned', bonusLabel: '+8% Gold Gain', modifiers: { goldPct: 8 } },
  { id: 'ach_gold_500k', title: 'Baron of Valen', description: 'Earn 500,000 cumulative Gold.', category: 'collection', target: 500000, statKey: 'totalGoldEarned', bonusLabel: '+12% Gold & +5% Drop Rate', modifiers: { goldPct: 12, dropRatePct: 5 } },
  { id: 'ach_pets_4', title: 'Kindred Spirits', description: 'Collect 4 Wild Pets.', category: 'collection', target: 4, statKey: 'ownedPetsCount', bonusLabel: '+6% Pet Chance', modifiers: { petChancePct: 6 } },
  { id: 'ach_pets_10', title: 'Menagerie Keeper', description: 'Collect 10 Wild Pets.', category: 'collection', target: 10, statKey: 'ownedPetsCount', bonusLabel: '+6% Global XP & +5% All Dmg', modifiers: { globalXpPct: 6, damagePct: 5 } },
  { id: 'ach_items_25', title: 'Archivist', description: 'Discover 25 unique items in the Codex.', category: 'collection', target: 25, statKey: 'discoveredItemsCount', bonusLabel: '+5% Global XP', modifiers: { globalXpPct: 5 } },
  { id: 'ach_items_60', title: 'Grand Chronicler', description: 'Discover 60 unique items in the Codex.', category: 'collection', target: 60, statKey: 'discoveredItemsCount', bonusLabel: '+8% Global XP', modifiers: { globalXpPct: 8 } },
  { id: 'ach_total_250', title: 'Forgotten Heir', description: 'Reach Total Level 250.', category: 'endgame', target: 250, statKey: 'totalLevel', bonusLabel: '+5% Global XP', modifiers: { globalXpPct: 5 } },
  { id: 'ach_total_600', title: 'Ascendant Soul', description: 'Reach Total Level 600.', category: 'endgame', target: 600, statKey: 'totalLevel', bonusLabel: '+8% XP & -4% Interval', modifiers: { globalXpPct: 8, intervalReductionPct: 4 } },
  { id: 'ach_dg_20', title: 'Spire Delver', description: 'Reach Floor 20 in an Endless Spire.', category: 'endgame', target: 20, statKey: 'bestDungeonFloor', bonusLabel: '+5% Damage Reduction', modifiers: { damageReductionPct: 5 } },
  { id: 'ach_rebirth_1', title: 'Ashes Reborn', description: 'Complete your first Rebirth.', category: 'endgame', target: 1, statKey: 'rebirthCount', bonusLabel: '+10% Global XP & +6% Drop Rate', modifiers: { globalXpPct: 10, dropRatePct: 6 } },
];

export const ACHIEVEMENTS_BY_ID: Record<string, AchievementDef> = Object.fromEntries(
  ACHIEVEMENTS.map((a) => [a.id, a]),
);

// ============ REBIRTH MILESTONES & DEEP TALENT TREE (4 Branches, 16 Nodes) ============
export const REBIRTH_MILESTONES: Array<{ count: number; title: string; bonusLabel: string; mechanicLabel?: string; modifiers: ModifierBundle }> = [
  { count: 1, title: 'R1 — Embers Awakened', mechanicLabel: 'Free ∞ Eternal · 1st Echo · Trials · Altar Seals · World Tier II', bonusLabel: '+10% XP, +10% Gold & +25% Frenzy Power', modifiers: { globalXpPct: 10, goldPct: 10 } },
  { count: 2, title: 'R2 — Forge Awakening', mechanicLabel: '2nd Echo · Overforge (+25 Max Refine) · World Tier III', bonusLabel: '+6% DMG, +6% Drop Rate & +4% Double Loot', modifiers: { damagePct: 6, dropRatePct: 6, doublingPct: 4 } },
  { count: 3, title: 'R3 — Twin Soul', mechanicLabel: '2nd Active Pet Companion Slot · World Tier IV', bonusLabel: '+3% DR, +4% Crit & -4% Interval', modifiers: { damageReductionPct: 3, critChancePct: 4, intervalReductionPct: 4 } },
  { count: 4, title: 'R4 — Leyline Sovereign', mechanicLabel: '3rd Echo · World Event Attunement (+25%)', bonusLabel: '+12% XP, +10% Gold & +6% Masterwork', modifiers: { globalXpPct: 12, goldPct: 10, masterworkPct: 6 } },
  { count: 5, title: 'R5 — Astral Transcendence', mechanicLabel: '4th Echo · Emberforged Infusion · Headstart Lv 10 · World Tier V', bonusLabel: '+20% XP, +14% DMG & +2% Lifesteal', modifiers: { globalXpPct: 20, damagePct: 14, lifestealPct: 2 } },
  { count: 6, title: 'R6 — Cinder Ascendant', bonusLabel: '+12% Gold, +8% Drop Rate & +4% ASPD', modifiers: { goldPct: 12, dropRatePct: 8, attackSpeedPct: 4 } },
  { count: 7, title: 'R7 — Starforge Herald', bonusLabel: '+15% XP, +6% Double Loot & +5% Crit DMG', modifiers: { globalXpPct: 15, doublingPct: 6, critDamagePct: 5 } },
  { count: 8, title: 'R8 — Dawnbreaker', mechanicLabel: 'Rebirth Headstart Lv 15', bonusLabel: '+12% DMG, +2% DR & +8% Masterwork', modifiers: { damagePct: 12, damageReductionPct: 2, masterworkPct: 8 } },
  { count: 9, title: 'R9 — Veilbreaker', bonusLabel: '+18% Gold, +10% Bounty Marks & -3% Interval', modifiers: { goldPct: 18, slayerCoinsPct: 10, intervalReductionPct: 3 } },
  { count: 10, title: 'R10 — Eternal Monarch', mechanicLabel: 'Apex Overforge (+30 Max Refine)', bonusLabel: '+45% XP, +45% Gold, +24% DMG & +10% Double', modifiers: { globalXpPct: 45, goldPct: 45, damagePct: 24, doublingPct: 10 } },
  { count: 11, title: 'R11 — Ember Paragon', bonusLabel: '+15% XP, +10% Drop Rate & +1.5% Lifesteal', modifiers: { globalXpPct: 15, dropRatePct: 10, lifestealPct: 1.5 } },
  { count: 12, title: 'R12 — Prismatic Arbiter', mechanicLabel: 'Headstart Lv 20 · ∞ Eternal Cap 4.5%', bonusLabel: '+16% DMG, +6% Double Loot & +5% ASPD', modifiers: { damagePct: 16, doublingPct: 6, attackSpeedPct: 5 } },
  { count: 13, title: 'R13 — Ashen Sovereign', bonusLabel: '+20% Gold, +10% Crit DMG & +2% DR', modifiers: { goldPct: 20, critDamagePct: 10, damageReductionPct: 2 } },
  { count: 14, title: 'R14 — Rift Warden', bonusLabel: '+22% XP, +8% Masterwork & +6% Pet Chance', modifiers: { globalXpPct: 22, masterworkPct: 8, petChancePct: 6 } },
  { count: 15, title: 'R15 — Void Sovereign', mechanicLabel: '5th Echo Slot · Headstart Lv 25', bonusLabel: '+30% DMG, +6% ASPD, +2% Lifesteal & -4% Interval', modifiers: { damagePct: 30, attackSpeedPct: 6, lifestealPct: 2, intervalReductionPct: 4 } },
  { count: 16, title: 'R16 — Astral Regent', bonusLabel: '+24% Gold, +12% Drop Rate & +6% Double', modifiers: { goldPct: 24, dropRatePct: 12, doublingPct: 6 } },
  { count: 17, title: 'R17 — Dreadspire Lord', bonusLabel: '+26% XP, +12% Boss DMG & +4% Crit', modifiers: { globalXpPct: 26, bossDamagePct: 12, critChancePct: 4 } },
  { count: 18, title: 'R18 — Eclipse Vanguard', bonusLabel: '+24% DMG, +3% DR & +12% Bounty Marks', modifiers: { damagePct: 24, damageReductionPct: 3, slayerCoinsPct: 12 } },
  { count: 19, title: 'R19 — Crownbound Immortal', bonusLabel: '+30% XP, +30% Gold & +8% Double Loot', modifiers: { globalXpPct: 30, goldPct: 30, doublingPct: 8 } },
  { count: 20, title: 'R20 — Sovereign of the Shattered Crown', mechanicLabel: 'Headstart Lv 30 · +100% Rebirth Shards', bonusLabel: '+80% XP, +80% Gold, +40% DMG, +5% DR & +14% Double', modifiers: { globalXpPct: 80, goldPct: 80, damagePct: 40, damageReductionPct: 5, doublingPct: 14 } },
];

export const REBIRTH_TALENTS: RebirthTalentDef[] = [
  // Economy Branch
  { id: 'rt_gold', branch: 'economy', name: 'Sovereign Mint', description: '+25% Global Gold per rank.', maxRank: 10, costPerRank: 8, costScale: 1.45, modifiersPerRank: { goldPct: 25 } },
  { id: 'rt_drop', branch: 'economy', name: 'Eclipse Luck', description: '+12% Drop Rate & +15% Chest Luck per rank.', maxRank: 8, costPerRank: 10, costScale: 1.55, modifiersPerRank: { dropRatePct: 12, chestLuckPct: 15 } },
  { id: 'rt_slayer_coin', branch: 'economy', name: 'Tithe of Ash', description: '+20% Bounty Marks & +10% Gold per rank.', maxRank: 6, costPerRank: 12, costScale: 1.55, modifiersPerRank: { slayerCoinsPct: 20, goldPct: 10 } },
  { id: 'rt_pet', branch: 'economy', name: 'Eternal Bond', description: '+13% Pet Chance & +10% Drop Rate per rank.', maxRank: 6, costPerRank: 10, costScale: 1.5, modifiersPerRank: { petChancePct: 13, dropRatePct: 10 } },

  // Warfare Branch
  { id: 'rt_dmg', branch: 'warfare', name: 'Blood of Titans', description: '+14% All Combat Damage per rank.', maxRank: 10, costPerRank: 8, costScale: 1.48, modifiersPerRank: { damagePct: 14 } },
  { id: 'rt_dr', branch: 'warfare', name: 'Ironbound Soul', description: '+4% Damage Reduction & +90 Max HP per rank.', maxRank: 8, costPerRank: 10, costScale: 1.55, modifiersPerRank: { damageReductionPct: 4, maxHpFlat: 90 } },
  { id: 'rt_crit', branch: 'warfare', name: 'Reaper Edge', description: '+4% Crit Chance & +12% Crit Damage per rank.', maxRank: 6, costPerRank: 12, costScale: 1.6, modifiersPerRank: { critChancePct: 4, critDamagePct: 12 } },
  { id: 'rt_vamp', branch: 'warfare', name: 'Immortal Drain', description: '+3% Lifesteal & +8% Attack Speed per rank.', maxRank: 6, costPerRank: 14, costScale: 1.65, modifiersPerRank: { lifestealPct: 3, attackSpeedPct: 8 } },

  // Artisan Branch
  { id: 'rt_speed', branch: 'artisan', name: 'Temporal Pulse', description: '-5% Global Skilling Interval per rank.', maxRank: 6, costPerRank: 12, costScale: 1.65, modifiersPerRank: { intervalReductionPct: 5 } },
  { id: 'rt_preserve', branch: 'artisan', name: 'Masterwork Forge', description: '+8% Artisan Masterwork Chance per rank.', maxRank: 8, costPerRank: 10, costScale: 1.5, modifiersPerRank: { masterworkPct: 8 } },
  { id: 'rt_double', branch: 'artisan', name: 'Twin Harvest', description: '+10% Double Loot per rank.', maxRank: 8, costPerRank: 10, costScale: 1.5, modifiersPerRank: { doublingPct: 10 } },
  { id: 'rt_farm', branch: 'artisan', name: 'Verdant Pulse', description: '+18% Farming Yield & +15% Growth Speed per rank.', maxRank: 6, costPerRank: 10, costScale: 1.5, modifiersPerRank: { farmYieldPct: 18, farmSpeedPct: 15 } },

  // Mastery Branch
  { id: 'rt_xp', branch: 'mastery', name: 'Echoes of Wisdom', description: '+22% Global XP per rank.', maxRank: 10, costPerRank: 8, costScale: 1.45, modifiersPerRank: { globalXpPct: 22 } },
  { id: 'rt_mastery', branch: 'mastery', name: 'Mnemonic Star', description: '+15% Global XP & +6% Double Loot per rank.', maxRank: 6, costPerRank: 10, costScale: 1.55, modifiersPerRank: { globalXpPct: 15, doublingPct: 6 } },
  { id: 'rt_frenzy', branch: 'mastery', name: 'Burning Momentum', description: '+2s Golden Frenzy duration (60s cap) & +5% XP per rank.', maxRank: 3, costPerRank: 12, costScale: 1.65, modifiersPerRank: { globalXpPct: 5 } },
  { id: 'rt_prayer', branch: 'mastery', name: 'Halo of Grace', description: '-12% Blessing Drain & +12% Food Healing per rank.', maxRank: 5, costPerRank: 10, costScale: 1.55, modifiersPerRank: { prayerCostReductionPct: 12, foodHealingPct: 12 } },
];

export function rebirthTalentCost(t: RebirthTalentDef, rank: number): number {
  return Math.floor(t.costPerRank * 4 * Math.pow(t.costScale, rank));
}

// ============ ROYAL TREASURY (Endgame Gold Sink) ============
export const ROYAL_TREASURY_OFFERS: RoyalTreasuryOfferDef[] = [
  { id: 'treasury_refine_pack', name: 'Refinement Stone Crate (×5)', description: 'Instant supply of 5× Refinement Stones deposited directly into your Bank.', baseGoldCost: 75_000, kind: 'item', itemId: 'mat_refine_stone', itemQty: 5, allowBulk: true },
  { id: 'treasury_void_crystal', name: 'Void Crystal Vault (×2)', description: 'Endgame tempering pack containing 2× Void Crystals for Infusion and high crafting.', baseGoldCost: 180_000, kind: 'item', itemId: 'mat_void_crystal', itemQty: 2, allowBulk: true },
  { id: 'treasury_void_cache', name: 'Void Sovereign Cache (×1)', description: 'Mythic reliquary chest filled with endgame gear, crystals, and skilling outfit luck.', baseGoldCost: 450_000, kind: 'item', itemId: 'chest_void', itemQty: 1, allowBulk: true },
  { id: 'treasury_frenzy_spark', name: 'Gilded Frenzy Spark', description: 'Ignites an instant Golden Frenzy Surge (full duration, 2× speed, +50% Double Loot, +35% XP). Cost scales ×1.35 per buy and resets on Rebirth.', baseGoldCost: 120_000, costScale: 1.35, kind: 'frenzy', allowBulk: false },
  { id: 'treasury_shard_tithe', name: 'Imperial Shard Tribute (+5 Shards · R1+)', description: 'Converts massive Gold reserves into +5 Rebirth Shards. Cost scales ×2.2 each purchase and resets on Rebirth.', baseGoldCost: 500_000, costScale: 2.2, rebirthReq: 1, kind: 'shard_tithe', shardsGranted: 5, allowBulk: false },
];

export function getTreasuryOfferCost(offer: RoyalTreasuryOfferDef, tithesThisRebirth = 0): number {
  if ((offer.kind === 'shard_tithe' || offer.kind === 'frenzy') && offer.costScale) {
    return Math.floor(offer.baseGoldCost * Math.pow(offer.costScale, Math.max(0, tithesThisRebirth)));
  }
  return offer.baseGoldCost;
}
