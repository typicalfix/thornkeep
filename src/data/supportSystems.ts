import { WORLD_BOSSES_BY_ID } from './combat';
import type {
  BlessingPresetKey,
  GameState,
  ObstacleDef,
  PrayerDef,
  SlayerShopItemDef,
  SlayerTierDef,
  SovereignShopItemDef,
} from '../types/game';

// ============ AGILITY (6 Obstacle Slots, 3 choices each) ============
export const AGILITY_OBSTACLES: ObstacleDef[] = [
  // Slot 0
  { id: 'ag_0_a', slotIndex: 0, name: 'Mossy Cargo Net', description: 'Quick warm-up across damp timber.', levelReq: 1, xp: 24, intervalMs: 2400, costGold: 150, positiveLabel: '+5% Global Gold', modifiers: { goldPct: 5 } },
  { id: 'ag_0_b', slotIndex: 0, name: 'Log Balance Beam', description: 'Steady footing sharpens focus.', levelReq: 5, xp: 34, intervalMs: 2500, costGold: 300, positiveLabel: '+3% Global XP', modifiers: { globalXpPct: 3 } },
  { id: 'ag_0_c', slotIndex: 0, name: 'Briar Vault', description: 'Fast sprint that bruises careless runners.', levelReq: 10, xp: 45, intervalMs: 2600, costGold: 600, positiveLabel: '-4% Skilling Interval', negativeLabel: '-20 Max HP', modifiers: { intervalReductionPct: 4, maxHpFlat: -20 } },

  // Slot 1
  { id: 'ag_1_a', slotIndex: 1, name: 'Crypt Rope Swing', description: 'Momentum fuels combat prowess.', levelReq: 15, xp: 58, intervalMs: 2800, costGold: 900, positiveLabel: '+5% Melee Damage & +30 Max HP', modifiers: { meleeDamagePct: 5, maxHpFlat: 30 } },
  { id: 'ag_1_b', slotIndex: 1, name: 'Stepping Stones', description: 'Refined rhythm for artisan skills.', levelReq: 20, xp: 66, intervalMs: 2900, costGold: 1200, positiveLabel: '+5% Masterwork & +4% Fishing XP', modifiers: { masterworkPct: 5, skillXpPct: { fishing: 4 } } },
  { id: 'ag_1_c', slotIndex: 1, name: 'Thorn Tunnel', description: 'Brutal crawl yielding rich spoils.', levelReq: 25, xp: 78, intervalMs: 3000, costGold: 1500, positiveLabel: '+8% Double Loot', negativeLabel: '-2% DR', modifiers: { doublingPct: 8, damageReductionPct: -2 } },

  // Slot 2
  { id: 'ag_2_a', slotIndex: 2, name: 'Iron Wall Climb', description: 'Hardens shoulders against heavy blows.', levelReq: 30, xp: 105, intervalMs: 3200, costGold: 2800, positiveLabel: '+4% Damage Reduction & +60 Max HP', modifiers: { damageReductionPct: 4, maxHpFlat: 60 } },
  { id: 'ag_2_b', slotIndex: 2, name: 'Shadow Zipline', description: 'High-speed traversal.', levelReq: 35, xp: 128, intervalMs: 3300, costGold: 3600, positiveLabel: '+6% Attack Speed & +6% Ranged Dmg', modifiers: { attackSpeedPct: 6, rangedDamagePct: 6 } },
  { id: 'ag_2_c', slotIndex: 2, name: 'Alchemist Tightrope', description: 'Delicate poise sharpens your craft.', levelReq: 40, xp: 142, intervalMs: 3400, costGold: 4200, positiveLabel: '+6% Masterwork & +6% Farm Yield', modifiers: { masterworkPct: 6, farmYieldPct: 6 } },

  // Slot 3
  { id: 'ag_3_a', slotIndex: 3, name: 'Ashen Lava Leap', description: 'Searing trial for bold warriors.', levelReq: 45, xp: 195, intervalMs: 3600, costGold: 8500, positiveLabel: '+8% All Damage & +4% Crit Chance', negativeLabel: '-2% Food Healing', modifiers: { damagePct: 8, critChancePct: 4, foodHealingPct: -2 } },
  { id: 'ag_3_b', slotIndex: 3, name: 'Arcane Gap Vault', description: 'Bend leylines beneath your boots.', levelReq: 50, xp: 225, intervalMs: 3800, costGold: 10500, positiveLabel: '+10% Magic Dmg & -8% Blessing Drain', modifiers: { magicDamagePct: 10, prayerCostReductionPct: 8 } },
  { id: 'ag_3_c', slotIndex: 3, name: 'Gilded Chandelier', description: 'Graceful theft from vaulted halls.', levelReq: 55, xp: 250, intervalMs: 3900, costGold: 12000, positiveLabel: '+12% Gold & +8% Drop Rate', modifiers: { goldPct: 12, dropRatePct: 8 } },

  // Slot 4
  { id: 'ag_4_a', slotIndex: 4, name: 'Belfry Spire Run', description: 'Wind-swept rooftop dash.', levelReq: 65, xp: 340, intervalMs: 4100, costGold: 22000, positiveLabel: '-6% Global Interval & +6% Global XP', modifiers: { intervalReductionPct: 6, globalXpPct: 6 } },
  { id: 'ag_4_b', slotIndex: 4, name: 'Warden Gauntlet', description: 'Survive swinging obsidian blades.', levelReq: 70, xp: 390, intervalMs: 4200, costGold: 26000, positiveLabel: '+6% DR, +120 Max HP & +12% Bounty Marks', modifiers: { damageReductionPct: 6, maxHpFlat: 120, slayerCoinsPct: 12 } },
  { id: 'ag_4_c', slotIndex: 4, name: 'Emberveil Pendulum', description: 'Sync your stride to swinging brass arcs.', levelReq: 75, xp: 420, intervalMs: 4300, costGold: 29000, positiveLabel: '+8% Double Loot & +10% Pet Chance', modifiers: { doublingPct: 8, petChancePct: 10 } },

  // Slot 5
  { id: 'ag_5_a', slotIndex: 5, name: 'Riftwalker Bridge', description: 'Final leap over the shattered eclipse.', levelReq: 80, xp: 580, intervalMs: 4600, costGold: 55000, positiveLabel: '+10% All Damage, +8% Global XP & +10% Drop Rate', modifiers: { damagePct: 10, globalXpPct: 8, dropRatePct: 10 } },
  { id: 'ag_5_b', slotIndex: 5, name: 'Sovereign Ascent', description: 'Pinnacle of defensive grace.', levelReq: 85, xp: 640, intervalMs: 4700, costGold: 62000, positiveLabel: '+8% DR, +200 Max HP & +15% Food Healing', modifiers: { damageReductionPct: 8, maxHpFlat: 200, foodHealingPct: 15 } },
  { id: 'ag_5_c', slotIndex: 5, name: 'Eternal Relay', description: 'Infinite skilling mastery loop.', levelReq: 90, xp: 710, intervalMs: 4800, costGold: 70000, positiveLabel: '+10% Double Loot, +10% Masterwork & -5% Interval', modifiers: { doublingPct: 10, masterworkPct: 10, intervalReductionPct: 5 } },
];

export const AGILITY_OBSTACLES_BY_ID: Record<string, ObstacleDef> = Object.fromEntries(
  AGILITY_OBSTACLES.map((o) => [o.id, o]),
);

// ============ PRAYERS / BLESSINGS (15 Combat + 6 Skilling = 21 Vows & Hymns) ============
export const PRAYERS: PrayerDef[] = [
  // Combat Blessings (15)
  { id: 'pr_precision', category: 'combat', name: 'Vow of Precision', levelReq: 1, costPerAttack: 0.6, costPerHitTaken: 0, description: '+10% Accuracy.', modifiers: { accuracyPct: 10 } },
  { id: 'pr_ferocity', category: 'combat', name: 'Vow of Ferocity', levelReq: 5, costPerAttack: 1.0, costPerHitTaken: 0, description: '+10% Melee Damage.', modifiers: { meleeDamagePct: 10 } },
  { id: 'pr_stoneskin', category: 'combat', name: 'Ironbark Ward', levelReq: 15, costPerAttack: 0, costPerHitTaken: 1.0, description: '+5% Damage Reduction & +10% Evasion.', modifiers: { damageReductionPct: 5, evasionPct: 10 } },
  { id: 'pr_swiftness', category: 'combat', name: 'Vow of Swiftness', levelReq: 20, costPerAttack: 1.1, costPerHitTaken: 0, description: '+12% Attack Speed.', modifiers: { attackSpeedPct: 12 } },
  { id: 'pr_eagle', category: 'combat', name: "Hawk's Sight", levelReq: 25, costPerAttack: 1.0, costPerHitTaken: 0, description: '+12% Ranged Damage & +6% Accuracy.', modifiers: { rangedDamagePct: 12, accuracyPct: 6 } },
  { id: 'pr_mystic', category: 'combat', name: 'Mystic Surge', levelReq: 35, costPerAttack: 1.0, costPerHitTaken: 0, description: '+14% Magic Damage.', modifiers: { magicDamagePct: 14 } },
  { id: 'pr_prot_melee', category: 'combat', name: 'Ward of Steel', levelReq: 40, costPerAttack: 0, costPerHitTaken: 2.0, description: 'Cuts incoming Melee damage by 45%.', modifiers: {}, protectStyle: 'melee' },
  { id: 'pr_execution', category: 'combat', name: 'Vow of Execution', levelReq: 45, costPerAttack: 1.6, costPerHitTaken: 0, description: '+14% Crit Damage & +5% Crit Chance.', modifiers: { critDamagePct: 14, critChancePct: 5 } },
  { id: 'pr_prot_ranged', category: 'combat', name: 'Ward of Gales', levelReq: 50, costPerAttack: 0, costPerHitTaken: 2.0, description: 'Cuts incoming Ranged damage by 45%.', modifiers: {}, protectStyle: 'ranged' },
  { id: 'pr_prot_magic', category: 'combat', name: 'Ward of Null', levelReq: 55, costPerAttack: 0, costPerHitTaken: 2.0, description: 'Cuts incoming Magic damage by 45%.', modifiers: {}, protectStyle: 'magic' },
  { id: 'pr_tithe', category: 'combat', name: 'Tithe of Spoils', levelReq: 60, costPerAttack: 1.5, costPerHitTaken: 0, description: '+15% Gold & +10% Drop Rate in battle.', modifiers: { goldPct: 15, dropRatePct: 10 } },
  { id: 'pr_siphon', category: 'combat', name: 'Soul Siphon', levelReq: 70, costPerAttack: 2.2, costPerHitTaken: 0, description: '+8% Lifesteal & +8% All Damage.', modifiers: { lifestealPct: 8, damagePct: 8 } },
  { id: 'pr_aegis', category: 'combat', name: 'Sovereign Aegis', levelReq: 75, costPerAttack: 0, costPerHitTaken: 2.2, description: '+10% Damage Reduction & +140 Max HP.', modifiers: { damageReductionPct: 10, maxHpFlat: 140 } },
  { id: 'pr_wrath', category: 'combat', name: 'Wrath of the Ember', levelReq: 80, costPerAttack: 3.2, costPerHitTaken: 1.0, description: '+20% All Damage, +8% Crit & +6% DR.', modifiers: { damagePct: 20, critChancePct: 8, damageReductionPct: 6 } },
  { id: 'pr_ascendant_fury', category: 'combat', name: 'Ascendant Fury', levelReq: 90, costPerAttack: 3.8, costPerHitTaken: 1.2, description: '+25% All Damage, +10% Attack Speed & +10% Crit.', modifiers: { damagePct: 25, attackSpeedPct: 10, critChancePct: 10 } },

  // Skilling Blessings (6) — drain Blessing Points per skill action & award Blessings XP!
  { id: 'pr_sk_haste', category: 'skilling', name: 'Hymn of Haste', levelReq: 10, costPerAttack: 0, costPerHitTaken: 0, costPerSkillAction: 0.8, description: '-10% Skilling Action Interval.', modifiers: { intervalReductionPct: 10 } },
  { id: 'pr_sk_bounty', category: 'skilling', name: 'Hymn of Abundance', levelReq: 25, costPerAttack: 0, costPerHitTaken: 0, costPerSkillAction: 1.0, description: '+12% Double Loot on skilling.', modifiers: { doublingPct: 12 } },
  { id: 'pr_sk_preserve', category: 'skilling', name: 'Hymn of Craftsmanship', levelReq: 40, costPerAttack: 0, costPerHitTaken: 0, costPerSkillAction: 1.0, description: '+12% Artisan Masterwork Chance (pre-refined gear, +30% XP & bonus charges).', modifiers: { masterworkPct: 12 } },
  { id: 'pr_sk_wisdom', category: 'skilling', name: 'Hymn of Enlightenment', levelReq: 50, costPerAttack: 0, costPerHitTaken: 0, costPerSkillAction: 1.2, description: '+14% Global Skilling XP.', modifiers: { globalXpPct: 14 } },
  { id: 'pr_sk_fortune', category: 'skilling', name: 'Hymn of Fortune', levelReq: 65, costPerAttack: 0, costPerHitTaken: 0, costPerSkillAction: 1.3, description: '+18% Gold & +12% Pet Chance.', modifiers: { goldPct: 18, petChancePct: 12 } },
  { id: 'pr_sk_mastery', category: 'skilling', name: 'Hymn of Sovereign Craft', levelReq: 85, costPerAttack: 0, costPerHitTaken: 0, costPerSkillAction: 2.0, description: '-10% Interval, +12% Double Loot & +10% Masterwork.', modifiers: { intervalReductionPct: 10, doublingPct: 12, masterworkPct: 10 } },
];

export const PRAYERS_BY_ID: Record<string, PrayerDef> = Object.fromEntries(PRAYERS.map((p) => [p.id, p]));

export function getMaxActivePrayers(
  state: Pick<GameState, 'qolUpgrades' | 'rebirthCount' | 'skills'>,
): number {
  let max = 1;
  if ((state.qolUpgrades?.qol_blessing_slot ?? 0) >= 1) max += 1;
  if ((state.rebirthCount ?? 0) >= 1) max += 1;
  if ((state.skills?.prayer?.level ?? 1) >= 100 || (state.rebirthCount ?? 0) >= 5) max += 1;
  return Math.min(4, max);
}

export function getBlessingSlotBreakdown(
  state: Pick<GameState, 'qolUpgrades' | 'rebirthCount' | 'skills'>,
): {
  max: number;
  slots: Array<{ label: string; unlocked: boolean; requirement: string }>;
} {
  const shopOk = (state.qolUpgrades?.qol_blessing_slot ?? 0) >= 1;
  const r1Ok = (state.rebirthCount ?? 0) >= 1;
  const masteryOk = (state.skills?.prayer?.level ?? 1) >= 100 || (state.rebirthCount ?? 0) >= 5;
  const slots = [
    { label: 'Slot 1 (Base)', unlocked: true, requirement: 'Always unlocked' },
    { label: 'Slot 2 (Shop)', unlocked: shopOk, requirement: 'Buy Sanctified Altar in Shop' },
    { label: 'Slot 3 (Rebirth)', unlocked: r1Ok, requirement: 'Reach Rebirth 1 (R1)' },
    { label: 'Slot 4 (Mastery)', unlocked: masteryOk, requirement: 'Reach Blessings Lv 100 or Rebirth 5' },
  ];
  return { max: slots.filter((s) => s.unlocked).length, slots };
}

export const BLESSING_PRESET_META: Record<
  BlessingPresetKey,
  { label: string; color: string; category: 'combat' | 'skilling' }
> = {
  melee: { label: 'Melee', color: '#f0826b', category: 'combat' },
  ranged: { label: 'Ranged', color: '#5ce09d', category: 'combat' },
  magic: { label: 'Magic', color: '#b88aff', category: 'combat' },
  skilling: { label: 'Skilling', color: '#7cc2f5', category: 'skilling' },
};

export function applyBlessingPresetToState(
  state: GameState,
  presetKey: BlessingPresetKey,
): { changed: boolean; appliedIds: string[]; usedPreset: boolean } {
  const meta = BLESSING_PRESET_META[presetKey];
  const wantSkilling = meta.category === 'skilling';
  const maxSlots = getMaxActivePrayers(state);
  const prayerLv = state.skills.prayer?.level ?? 1;
  const rawPreset = state.blessingPresets?.[presetKey] ?? [];
  const validPreset = rawPreset
    .filter((id) => {
      const pr = PRAYERS_BY_ID[id];
      if (!pr || prayerLv < pr.levelReq) return false;
      return wantSkilling ? pr.category === 'skilling' : pr.category !== 'skilling';
    })
    .slice(0, maxSlots);

  const prev = Array.isArray(state.activePrayers) ? state.activePrayers : [];
  let next: string[];
  let usedPreset = false;
  if (validPreset.length > 0) {
    next = validPreset;
    usedPreset = true;
  } else {
    // No saved preset for this mode — strip opposite-category vows so points/slots are never wasted
    next = prev.filter((id) => {
      const pr = PRAYERS_BY_ID[id];
      if (!pr) return false;
      return wantSkilling ? pr.category === 'skilling' : pr.category !== 'skilling';
    });
  }

  const changed = next.length !== prev.length || next.some((id, idx) => id !== prev[idx]);
  if (changed) state.activePrayers = next;
  return { changed, appliedIds: next, usedPreset };
}

// ============ SLAYER TIERS & SHOP (Rebalanced: -40% Marks, ~2.2× Shop Prices + Boss Contracts & Bounty Gear!) ============
export const SLAYER_TIERS: SlayerTierDef[] = [
  { id: 'easy', name: 'Initiate', combatLevelReq: 3, minKills: 10, maxKills: 18, coinRewardMin: 24, coinRewardMax: 45, rewardCurrency: 'bounty_marks', monsterPool: ['dire_wolf', 'goblin_raider', 'plague_toad', 'thorn_sprite', 'briar_boar', 'bandit_cutthroat', 'moss_treant', 'alpha_stag', 'mire_hag', 'mossback_beetle', 'bracken_stalker', 'bog_toadstool', 'gnarled_treant', 'sylvan_wisp', 'skeleton_warrior'] },
  { id: 'normal', name: 'Vanguard', combatLevelReq: 25, minKills: 14, maxKills: 24, coinRewardMin: 57, coinRewardMax: 99, rewardCurrency: 'bounty_marks', monsterPool: ['forest_troll', 'crypt_wraith', 'gargoyle_sentinel', 'tomb_ghoul', 'barrow_knight', 'bone_archer', 'mummy_priest', 'bone_colossus', 'banshee_cantor', 'crypt_rat_swarm', 'grave_robber', 'ossuary_hound', 'catacomb_executioner', 'plague_acolyte', 'cinder_hound'] },
  { id: 'hard', name: 'Warden', combatLevelReq: 48, minKills: 18, maxKills: 30, coinRewardMin: 126, coinRewardMax: 204, rewardCurrency: 'bounty_marks', monsterPool: ['blood_knight', 'shadow_assassin', 'magma_golem', 'abyssal_naga', 'ash_imp', 'ember_warden', 'flame_cultist', 'obsidian_drake', 'pyre_executioner', 'cinder_archer', 'smolder_gargoyle', 'ember_lancer', 'cinder_witch', 'slag_juggernaut', 'pyre_zealot'] },
  { id: 'elite', name: 'Ascendant', combatLevelReq: 70, minKills: 20, maxKills: 34, coinRewardMin: 252, coinRewardMax: 408, rewardCurrency: 'bounty_marks', monsterPool: ['bone_dragon', 'lich_lord', 'dread_wyvern', 'ruin_guardian', 'frost_revenant', 'spire_harpy', 'wyrm_cultist', 'glacier_drake', 'dread_valkyr', 'frostfang_yeti', 'rime_stalker', 'stormpeak_griffin', 'glacier_weaver', 'crag_wyrm', 'dread_harbinger'] },
  { id: 'mythic', name: 'Sovereign', combatLevelReq: 88, minKills: 18, maxKills: 28, coinRewardMin: 492, coinRewardMax: 810, rewardCurrency: 'bounty_marks', monsterPool: ['void_stalker', 'astral_golem', 'void_behemoth', 'rift_horror', 'eclipse_acolyte', 'null_weaver', 'void_reaver', 'nebula_watcher', 'rift_leech', 'null_stalker', 'entropy_shade', 'abyssal_ravager', 'void_marauder', 'singularity_knight', 'starbound_sentinel', 'eclipse_templar', 'cosmic_serpent', 'dawn_valkyrie', 'star_archon', 'celestial_colossus', 'solar_paladin', 'aether_phoenix', 'starlight_construct', 'comet_archer', 'nebula_oracle', 'radiant_seraph', 'eclipse_sentinel', 'astral_dragon', 'sundered_vanguard', 'obsidian_riftstalker', 'throne_pyromancer', 'sundered_abyssdrake', 'cataclysm_juggernaut', 'eclipse_inquisitor', 'throne_archon'] },
  { id: 'boss', name: 'Boss Contract', combatLevelReq: 45, minKills: 2, maxKills: 4, coinRewardMin: 0, coinRewardMax: 0, rewardCurrency: 'sovereign_seals', sealRewardMin: 2, sealRewardMax: 10, monsterPool: ['wb_kaelith', 'wb_vorgath', 'wb_morvane', 'wb_serath', 'wb_azhurak', 'wb_solarys', 'wb_kaelor', 'wb_veyla', 'wb_thalor', 'wb_malakor', 'wb_nyxara', 'wb_aurelion'] },
];

export function getSlayerRerollCost(tier: SlayerTierDef['id']): number {
  return tier === 'boss' ? 450 : 150;
}

export function getBossContractSealRange(bossId: string): [number, number] {
  const recLv = WORLD_BOSSES_BY_ID[bossId]?.recommendedLevel ?? 35;
  if (recLv <= 45) return [2, 3]; // Kaelith
  if (recLv <= 75) return [3, 4]; // Vorgath
  if (recLv <= 95) return [4, 5]; // Morvane, Serath
  if (recLv <= 112) return [5, 7]; // Azhurak, Solarys
  if (recLv <= 130) return [6, 8]; // Kaelor, Veyla, Thalor
  return [8, 10]; // Malakor, Nyxara, Aurelion (Pinnacle)
}

// ============ SOVEREIGN VAULT (Boss Contract Currency: 👑 Sovereign Seals — Rebirth-Safe) ============
export const SOVEREIGN_SHOP: SovereignShopItemDef[] = [
  { id: 'sov_pinnacle_attune', name: 'Pinnacle Attunement Seal', description: 'Unlocks Boss Attunement: focus one chosen World Boss for +35% relative ❖ Pinnacle drop luck (still strictly <1% cap).', cost: 12, maxPurchases: 1, upgradeKey: 'sovAttune' },
  { id: 'sov_boss_resilience', name: 'Sovereign Bulwark Sigil', description: '+2.5% Boss Damage Reduction & +4% Max HP vs World Bosses per rank.', cost: 10, maxPurchases: 4, upgradeKey: 'sovBossResilience' },
  { id: 'sov_boss_precision', name: 'Regicide Targeting Crest', description: '+5% Accuracy & +3% Crit Chance vs World Bosses per rank.', cost: 10, maxPurchases: 4, upgradeKey: 'sovBossPrecision' },
  { id: 'sov_overforge_tome', name: 'Overforge Protection Tome', description: '-15% Refinement Stone cost per rank at The Forge (all ranks).', cost: 14, maxPurchases: 3, upgradeKey: 'sovOverforgeTome' },
  { id: 'sov_seal_tithe', name: 'Imperial Seal Writ', description: '+1 bonus 👑 Sovereign Seal on every Boss Contract completion per rank.', cost: 16, maxPurchases: 3, upgradeKey: 'sovSealTithe' },
  { id: 'sov_awakened_keystone', name: 'Awakened Boss Keystone (×3)', description: 'Grants +3 Awakened Boss charges (+50% HP, +20% Hit, +1 extra loot roll & +1 Seal on kill).', cost: 6, maxPurchases: 999, chargeKind: 'awakened_keystone' },
  { id: 'sov_emberborn_horn', name: 'Emberborn Lure Horn (×5)', description: 'Guarantees your next 5 zone monster spawns are ✦ Emberborn variants!', cost: 5, maxPurchases: 999, chargeKind: 'emberborn_horn' },
  { id: 'sov_pet_bond_elixir', name: 'Pet Bond Elixir (+600 XP)', description: 'Grants +600 Bond XP immediately to your active companion pet.', cost: 4, maxPurchases: 999, chargeKind: 'pet_bond_elixir' },
  { id: 'sov_reliquary', name: 'Sovereign Reliquary Pack', description: 'Instant bundle: 8× Refinement Stones, 4× Void Crystals & 1× Void Sovereign Cache.', cost: 8, maxPurchases: 999, chargeKind: 'reliquary' },
];

export const SLAYER_SHOP: SlayerShopItemDef[] = [
  // Bounty Gear (OSRS Slayer Helmet style!)
  { id: 'sl_bounty_helm', name: "Bounty Hunter's Mask", description: 'Hybrid helm: +15% DMG & Accuracy vs active Bounty target, +50% Hazard Resist & +10% Bounty Marks.', cost: 4500, maxPurchases: 1, itemRewardId: 'bounty_helm' },
  { id: 'sl_bounty_helm_imbued', name: 'Sovereign Bounty Helm (Imbued)', description: 'Requires Bounty Hunter’s Mask. +22% DMG, +22% Accuracy & +10% Drop Rate vs active Bounty target, +75% Hazard Resist & +18% Marks.', cost: 14000, maxPurchases: 1, itemRewardId: 'bounty_helm_imbued' },
  { id: 'sl_bounty_cloak', name: "Bounty Hunter's Mantle", description: 'Hybrid cape: +12% Bounty Marks, +5% Drop Rate, +5% All Damage & +25% Hazard Resist.', cost: 6500, maxPurchases: 1, itemRewardId: 'bounty_cloak' },
  { id: 'sl_bounty_signet', name: "Trophy Collector's Signet", description: 'Hybrid ring: +15% Bounty Marks, +6% Boss Damage, +4% Crit & +10 All Style Attack.', cost: 7500, maxPurchases: 1, itemRewardId: 'bounty_signet' },

  { id: 'sl_ward_shield', name: "Warden's Ward Shield", description: '+60% Hazard Resist shield for dangerous zones.', cost: 2000, maxPurchases: 1, itemRewardId: 'slayer_ward_shield' },
  { id: 'sl_miasma_amulet', name: 'Purifier Pendant', description: '+40% Hazard Resist & +10% Bounty Marks amulet.', cost: 1550, maxPurchases: 1, itemRewardId: 'miasma_amulet' },
  { id: 'sl_auto', name: 'Auto-Bounty Writ', description: 'Automatically accept & jump to the next Bounty contract upon completion.', cost: 2650, maxPurchases: 1, upgradeKey: 'autoSlayer' },
  { id: 'sl_auto_loadout', name: 'Tactical Loadout Signet', description: 'Automatically switches between your 3 main Equipment Sets (Melee / Ranged / Magic) to counter enemy weaknesses (never overrides your 4th Flex loadout). Shared with Tactical Loadout Codex in Shop.', cost: 3300, maxPurchases: 1, upgradeKey: 'autoSwitchLoadout' },
  { id: 'sl_surge_charge', name: 'Battle Surge Conduit', description: '+20% Battle Surge charge rate per rank (triggers Battle Overdrive much faster!).', cost: 2100, maxPurchases: 5, upgradeKey: 'slayerSurgeCharge' },
  { id: 'sl_overdrive_dur', name: 'Overdrive Resonator', description: '+3s Battle Overdrive duration per rank (14s up to 29s!).', cost: 2750, maxPurchases: 5, upgradeKey: 'slayerOverdriveDur' },
  { id: 'sl_overdrive_pow', name: 'Apex Overdrive Core', description: '+6% DMG, +4% ASPD, +2% Crit & +1% Lifesteal while Battle Overdrive is active per rank.', cost: 3500, maxPurchases: 4, upgradeKey: 'slayerOverdrivePow' },
  { id: 'sl_spec_haste', name: 'Chrono Special Mastery', description: '-1.25s Style Special Attack cooldown per rank (12s down to 7s).', cost: 3000, maxPurchases: 4, upgradeKey: 'slayerSpecCd' },
  { id: 'sl_variant_lure', name: 'Emberborn Monster Lure', description: '+1.5% Emberborn monster spawn chance per rank (stronger foes with 3× Gold, 2.5× Drops & +2 bonus loot!).', cost: 3100, maxPurchases: 5, upgradeKey: 'slayerVariantLure' },
  { id: 'sl_scroll', name: 'Bounty Mastery Scroll', description: '+25% Bounty Marks & +10% Bounties XP permanently per rank.', cost: 3750, maxPurchases: 5, upgradeKey: 'slayerScroll' },
  { id: 'sl_blood_tome', name: "Executioner's Codex", description: '+6% All Combat Damage permanently per rank.', cost: 2400, maxPurchases: 5, upgradeKey: 'slayerDamage' },
  { id: 'sl_boss_hunter', name: 'Sovereign Hunter Brand', description: '+8% Damage vs World Bosses & Dungeon Guardians per rank.', cost: 3850, maxPurchases: 4, upgradeKey: 'slayerBossDmg' },
  { id: 'sl_crit_mastery', name: 'Rending Edge Tome', description: '+12% Critical Damage & +2% Crit Chance permanently per rank.', cost: 2650, maxPurchases: 5, upgradeKey: 'slayerCritDmg' },
  { id: 'sl_swift_boots', name: "Hunter's Stride", description: '+5% Attack Speed & +3% Crit Chance permanently per rank.', cost: 2850, maxPurchases: 4, upgradeKey: 'slayerSpeed' },
  { id: 'sl_lucky_coin', name: 'Gilded Trophy Charm', description: '+8% Drop Rate & +10% Gold permanently per rank.', cost: 2200, maxPurchases: 5, upgradeKey: 'slayerDrop' },
  { id: 'sl_chest_doubler', name: "Reliquary Seeker's Eye", description: '+15% Chest Luck & Gold + +5% Double Monster Drop chance per rank.', cost: 3650, maxPurchases: 4, upgradeKey: 'slayerChestLuck' },
  { id: 'sl_ward_relic', name: 'Aegis Sigil', description: '+3% Damage Reduction & +12% Hazard Resist per rank.', cost: 3100, maxPurchases: 4, upgradeKey: 'slayerWard' },
  { id: 'sl_siphon_glyph', name: 'Vampiric Rune', description: '+1.5% Lifesteal & +8% Food Healing per rank.', cost: 3950, maxPurchases: 3, upgradeKey: 'slayerLifesteal' },
  { id: 'sl_prayer_chalice', name: 'Sanctified Chalice', description: '-10% Blessing Drain & +15 Max Blessing Pool per rank.', cost: 2650, maxPurchases: 4, upgradeKey: 'slayerPrayer' },
  { id: 'sl_frenzy_ember', name: "Hunter's Spark", description: '+5s Golden Frenzy Duration per rank (60s hard cap).', cost: 3300, maxPurchases: 3, upgradeKey: 'slayerFrenzy' },
  { id: 'sl_slayer_pack_food', name: 'Leviathan Feast Crate x15', description: '15× Leviathan Ambrosia (+720 HP each) for boss pushes.', cost: 1350, maxPurchases: 99, itemRewardId: 'food_leviathan' },
  { id: 'sl_slayer_pack_pot', name: 'Sovereign Ambition x2', description: '2× Mythic Sovereign Ambition potions (+18% DMG, +10% DR, +12% XP).', cost: 1700, maxPurchases: 99, itemRewardId: 'pot_void_1' },
  { id: 'sl_chest_ashen', name: 'Ashen Warchest', description: 'Instant high-tier treasure chest.', cost: 1250, maxPurchases: 99, itemRewardId: 'chest_ashen' },
  { id: 'sl_refine', name: 'Refinement Stone x3', description: 'Upgrade equipped gear at The Forge.', cost: 975, maxPurchases: 99, itemRewardId: 'mat_refine_stone' },
  { id: 'sl_void_crystal_pack', name: 'Void Crystal x2', description: 'High-tier crafting & endgame crystals.', cost: 2100, maxPurchases: 99, itemRewardId: 'mat_void_crystal' },
  { id: 'sl_void_chest', name: 'Void Sovereign Cache', description: 'Mythic loot box from the shattered void.', cost: 6200, maxPurchases: 99, itemRewardId: 'chest_void' },
  { id: 'sl_wanted_contract', name: 'Wanted Contract (30m)', description: 'Doubles Elite "Wanted" Mini-Boss spawn chance in Combat Zones for 30 min (stacks up to 2h).', cost: 950, maxPurchases: 999 },
];
