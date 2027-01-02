import { WORLD_BOSSES_BY_ID } from './combat';
import type {
  BlessingPresetKey,
  GameState,
  PrayerDef,
  SlayerShopItemDef,
  SlayerTierDef,
  SovereignShopItemDef,
} from '../types/game';

// ============ PRAYERS / BLESSINGS (15 Combat + 6 Skilling = 21 Vows & Hymns) ============
export const PRAYERS: PrayerDef[] = [
  // Combat Blessings (15)
  { id: 'pr_precision', category: 'combat', name: 'Vow of Precision', levelReq: 1, costPerAttack: 0.6, costPerHitTaken: 0, description: '+10% Accuracy.', modifiers: { accuracyPct: 10 } },
  { id: 'pr_ferocity', category: 'combat', name: 'Vow of Ferocity', levelReq: 5, costPerAttack: 1.0, costPerHitTaken: 0, description: '+10% Melee Damage.', modifiers: { meleeDamagePct: 10 } },
  { id: 'pr_stoneskin', category: 'combat', name: 'Ironbark Ward', levelReq: 15, costPerAttack: 0, costPerHitTaken: 1.0, description: '+5% Damage Reduction & +10% Evasion.', modifiers: { damageReductionPct: 5, evasionPct: 10 } },
  { id: 'pr_swiftness', category: 'combat', name: 'Vow of Swiftness', levelReq: 20, costPerAttack: 1.1, costPerHitTaken: 0, description: '+12% Attack Speed.', modifiers: { attackSpeedPct: 12 } },
  { id: 'pr_eagle', category: 'combat', name: "Hawk's Sight", levelReq: 25, costPerAttack: 1.0, costPerHitTaken: 0, description: '+12% Archery Damage & +6% Accuracy.', modifiers: { rangedDamagePct: 12, accuracyPct: 6 } },
  { id: 'pr_mystic', category: 'combat', name: 'Mystic Surge', levelReq: 35, costPerAttack: 1.0, costPerHitTaken: 0, description: '+14% Sorcery Damage.', modifiers: { magicDamagePct: 14 } },
  { id: 'pr_prot_melee', category: 'combat', name: 'Ward of Steel', levelReq: 40, costPerAttack: 0, costPerHitTaken: 2.0, description: 'Cuts incoming Melee damage by 45%.', modifiers: {}, protectStyle: 'melee' },
  { id: 'pr_execution', category: 'combat', name: 'Vow of Execution', levelReq: 45, costPerAttack: 1.6, costPerHitTaken: 0, description: '+14% Crit Damage & +5% Crit Chance.', modifiers: { critDamagePct: 14, critChancePct: 5 } },
  { id: 'pr_prot_ranged', category: 'combat', name: 'Ward of Gales', levelReq: 50, costPerAttack: 0, costPerHitTaken: 2.0, description: 'Cuts incoming Archery damage by 45%.', modifiers: {}, protectStyle: 'ranged' },
  { id: 'pr_prot_magic', category: 'combat', name: 'Ward of Null', levelReq: 55, costPerAttack: 0, costPerHitTaken: 2.0, description: 'Cuts incoming Sorcery damage by 45%.', modifiers: {}, protectStyle: 'magic' },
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
  { id: 'pr_sk_fortune', category: 'skilling', name: 'Hymn of Fortune', levelReq: 65, costPerAttack: 0, costPerHitTaken: 0, costPerSkillAction: 1.3, description: '+18% Gold & +7% Pet Chance.', modifiers: { goldPct: 18, petChancePct: 7 } },
  { id: 'pr_sk_mastery', category: 'skilling', name: 'Hymn of Sovereign Craft', levelReq: 85, costPerAttack: 0, costPerHitTaken: 0, costPerSkillAction: 2.0, description: '-10% Interval, +12% Double Loot & +10% Masterwork.', modifiers: { intervalReductionPct: 10, doublingPct: 12, masterworkPct: 10 } },
];

export const PRAYERS_BY_ID: Record<string, PrayerDef> = Object.fromEntries(PRAYERS.map((p) => [p.id, p]));

export function getMaxActivePrayers(
  state: Pick<GameState, 'qolUpgrades' | 'rebirthCount' | 'skills'> & { slayerUpgrades?: Record<string, number> },
): number {
  let max = 1;
  const altarUnlocked =
    (state.slayerUpgrades?.slayerBlessingSlot ?? 0) >= 1 ||
    (state.qolUpgrades?.qol_blessing_slot ?? 0) >= 1;
  if (altarUnlocked) max += 1;
  if ((state.rebirthCount ?? 0) >= 1) max += 1;
  if ((state.skills?.prayer?.level ?? 1) >= 100 || (state.rebirthCount ?? 0) >= 5) max += 1;
  return Math.min(4, max);
}

export function getBlessingSlotBreakdown(
  state: Pick<GameState, 'qolUpgrades' | 'rebirthCount' | 'skills'> & { slayerUpgrades?: Record<string, number> },
): {
  max: number;
  slots: Array<{ label: string; unlocked: boolean; requirement: string }>;
} {
  const altarOk =
    (state.slayerUpgrades?.slayerBlessingSlot ?? 0) >= 1 ||
    (state.qolUpgrades?.qol_blessing_slot ?? 0) >= 1;
  const r1Ok = (state.rebirthCount ?? 0) >= 1;
  const masteryOk = (state.skills?.prayer?.level ?? 1) >= 100 || (state.rebirthCount ?? 0) >= 5;
  const slots = [
    { label: 'Slot 1 (Base)', unlocked: true, requirement: 'Always unlocked' },
    { label: 'Slot 2 (Bounty)', unlocked: altarOk, requirement: 'Buy Sanctified Altar in Bounty Shop' },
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
  ranged: { label: 'Archery', color: '#5ce09d', category: 'combat' },
  magic: { label: 'Sorcery', color: '#b88aff', category: 'combat' },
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

// ============ SLAYER TIERS & SHOP (+60% Contract Marks + Streak Bonus, Rebirth-Safe Mechanics & Migrated Combat Relics) ============
export const BOUNTY_STREAK_STEP_PCT = 10;
export const BOUNTY_STREAK_MAX_PCT = 50;

export function getBountyStreakBonusPct(streak?: number): number {
  return Math.min(BOUNTY_STREAK_MAX_PCT, Math.max(0, Math.floor(streak ?? 0)) * BOUNTY_STREAK_STEP_PCT);
}

export const REBIRTH_SAFE_SLAYER_SHOP_IDS: ReadonlySet<string> = new Set([
  'sl_auto',
  'sl_auto_loadout',
  'sl_blessing_slot',
  'sl_surge_charge',
  'sl_overdrive_dur',
  'sl_overdrive_pow',
  'sl_spec_haste',
]);

export const REBIRTH_SAFE_SLAYER_UPGRADE_KEYS: ReadonlySet<string> = new Set([
  'autoSlayer',
  'autoSwitchLoadout',
  'slayerBlessingSlot',
  'slayerSurgeCharge',
  'slayerOverdriveDur',
  'slayerOverdrivePow',
  'slayerSpecCd',
]);

export function isSlayerShopItemRebirthSafe(idOrKey: string): boolean {
  return REBIRTH_SAFE_SLAYER_SHOP_IDS.has(idOrKey) || REBIRTH_SAFE_SLAYER_UPGRADE_KEYS.has(idOrKey);
}

export const SLAYER_TIERS: SlayerTierDef[] = [
  { id: 'easy', name: 'Initiate', combatLevelReq: 3, minKills: 10, maxKills: 18, coinRewardMin: 68, coinRewardMax: 130, rewardCurrency: 'bounty_marks', monsterPool: ['dire_wolf', 'goblin_raider', 'plague_toad', 'thorn_sprite', 'briar_boar', 'bandit_cutthroat', 'moss_treant', 'alpha_stag', 'mire_hag', 'mossback_beetle', 'bracken_stalker', 'bog_toadstool', 'gnarled_treant', 'sylvan_wisp', 'skeleton_warrior'] },
  { id: 'normal', name: 'Vanguard', combatLevelReq: 25, minKills: 14, maxKills: 24, coinRewardMin: 164, coinRewardMax: 284, rewardCurrency: 'bounty_marks', monsterPool: ['forest_troll', 'crypt_wraith', 'gargoyle_sentinel', 'tomb_ghoul', 'barrow_knight', 'bone_archer', 'mummy_priest', 'bone_colossus', 'banshee_cantor', 'crypt_rat_swarm', 'grave_robber', 'ossuary_hound', 'catacomb_executioner', 'plague_acolyte', 'cinder_hound'] },
  { id: 'hard', name: 'Warden', combatLevelReq: 48, minKills: 18, maxKills: 30, coinRewardMin: 364, coinRewardMax: 587, rewardCurrency: 'bounty_marks', monsterPool: ['blood_knight', 'shadow_assassin', 'magma_golem', 'abyssal_naga', 'ash_imp', 'ember_warden', 'flame_cultist', 'obsidian_drake', 'pyre_executioner', 'cinder_archer', 'smolder_gargoyle', 'ember_lancer', 'cinder_witch', 'slag_juggernaut', 'pyre_zealot'] },
  { id: 'elite', name: 'Ascendant', combatLevelReq: 70, minKills: 20, maxKills: 34, coinRewardMin: 726, coinRewardMax: 1176, rewardCurrency: 'bounty_marks', monsterPool: ['bone_dragon', 'lich_lord', 'dread_wyvern', 'ruin_guardian', 'frost_revenant', 'spire_harpy', 'wyrm_cultist', 'glacier_drake', 'dread_valkyr', 'frostfang_yeti', 'rime_stalker', 'stormpeak_griffin', 'glacier_weaver', 'crag_wyrm', 'dread_harbinger'] },
  { id: 'mythic', name: 'Sovereign', combatLevelReq: 88, minKills: 18, maxKills: 28, coinRewardMin: 1417, coinRewardMax: 2333, rewardCurrency: 'bounty_marks', monsterPool: ['void_stalker', 'astral_golem', 'void_behemoth', 'rift_horror', 'eclipse_acolyte', 'null_weaver', 'void_reaver', 'nebula_watcher', 'rift_leech', 'null_stalker', 'entropy_shade', 'abyssal_ravager', 'void_marauder', 'singularity_knight', 'starbound_sentinel', 'eclipse_templar', 'cosmic_serpent', 'dawn_valkyrie', 'star_archon', 'celestial_colossus', 'solar_paladin', 'aether_phoenix', 'starlight_construct', 'comet_archer', 'nebula_oracle', 'radiant_seraph', 'eclipse_sentinel', 'astral_dragon', 'sundered_vanguard', 'obsidian_riftstalker', 'throne_pyromancer', 'sundered_abyssdrake', 'cataclysm_juggernaut', 'eclipse_inquisitor', 'throne_archon', 'crucible_sentinel', 'abyssal_arbalest', 'voidfire_archmage', 'cinder_leviathan', 'obsidian_colossus', 'eclipse_seraph', 'eternity_devourer'] },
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
  { id: 'sl_bounty_helm', name: "Bounty Hunter's Mask", description: 'Hybrid helm: +15% DMG & Accuracy vs active Bounty target, +50% Hazard Resist & +10% Bounty Marks.', cost: 3600, maxPurchases: 1, itemRewardId: 'bounty_helm' },
  { id: 'sl_bounty_helm_imbued', name: 'Sovereign Bounty Helm (Imbued)', description: 'Requires Bounty Hunter’s Mask. +22% DMG, +22% Accuracy & +10% Drop Rate vs active Bounty target, +75% Hazard Resist & +18% Marks.', cost: 11200, maxPurchases: 1, itemRewardId: 'bounty_helm_imbued' },
  { id: 'sl_bounty_cloak', name: "Bounty Hunter's Mantle", description: 'Hybrid cape: +12% Bounty Marks, +5% Drop Rate, +5% All Damage & +25% Hazard Resist.', cost: 5200, maxPurchases: 1, itemRewardId: 'bounty_cloak' },
  { id: 'sl_bounty_signet', name: "Trophy Collector's Signet", description: 'Hybrid ring: +15% Bounty Marks, +6% Boss Damage, +4% Crit & +10 All Style Attack.', cost: 6000, maxPurchases: 1, itemRewardId: 'bounty_signet' },

  { id: 'sl_ward_shield', name: "Warden's Ward Shield", description: '+60% Hazard Resist shield for dangerous zones.', cost: 1600, maxPurchases: 1, itemRewardId: 'slayer_ward_shield' },
  { id: 'sl_miasma_amulet', name: 'Purifier Pendant', description: '+40% Hazard Resist & +10% Bounty Marks amulet.', cost: 1250, maxPurchases: 1, itemRewardId: 'miasma_amulet' },
  { id: 'sl_auto', name: 'Auto-Bounty Writ', description: 'Automatically accept & jump to the next Bounty contract upon completion. ∞ Rebirth-Safe.', cost: 2125, maxPurchases: 1, upgradeKey: 'autoSlayer' },
  { id: 'sl_auto_loadout', name: 'Tactical Loadout Signet', description: 'Automatically switches between your 3 main Equipment Sets (Melee / Archery / Sorcery) to counter enemy weaknesses. ∞ Rebirth-Safe.', cost: 2650, maxPurchases: 1, upgradeKey: 'autoSwitchLoadout' },
  { id: 'sl_blessing_slot', name: 'Sanctified Altar', description: 'Expands your simultaneous Active Blessings cap by +1 (stacks with Rebirth 1 and Blessings Lv 100 / R5 up to 4 active). ∞ Rebirth-Safe.', cost: 2250, maxPurchases: 1, upgradeKey: 'slayerBlessingSlot' },
  { id: 'sl_phoenix_ward', name: 'Phoenix Ward', description: 'Cheats death! Survives a lethal combat hit at 40% Max HP (Rank 1: 180s CD · Rank 2: 90s CD). Resets on Rebirth.', cost: 2725, maxPurchases: 2, upgradeKey: 'slayerPhoenixWard' },
  { id: 'sl_surge_charge', name: 'Bloodlust Conduit', description: '+20% Bloodlust charge rate per rank (triggers Bloodlust much faster!). ∞ Rebirth-Safe.', cost: 1675, maxPurchases: 5, upgradeKey: 'slayerSurgeCharge' },
  { id: 'sl_overdrive_dur', name: 'Bloodlust Resonator', description: '+3s Bloodlust duration per rank (14s up to 29s!). ∞ Rebirth-Safe.', cost: 2200, maxPurchases: 5, upgradeKey: 'slayerOverdriveDur' },
  { id: 'sl_overdrive_pow', name: 'Apex Bloodlust Core', description: '+6% DMG, +4% ASPD, +2% Crit & +1% Lifesteal while Bloodlust is active per rank. ∞ Rebirth-Safe.', cost: 2800, maxPurchases: 4, upgradeKey: 'slayerOverdrivePow' },
  { id: 'sl_spec_haste', name: 'Chrono Special Mastery', description: '-1.25s Style Special Attack cooldown per rank (12s down to 7s). ∞ Rebirth-Safe.', cost: 2400, maxPurchases: 4, upgradeKey: 'slayerSpecCd' },
  { id: 'sl_variant_lure', name: 'Emberborn Monster Lure', description: '+1.5% Emberborn monster spawn chance per rank (stronger foes with 3× Gold, 2.5× Drops & +2 bonus loot!).', cost: 2475, maxPurchases: 5, upgradeKey: 'slayerVariantLure' },
  { id: 'sl_scroll', name: 'Bounty Mastery Scroll', description: '+25% Bounty Marks & +10% Bounties XP per rank for this run (resets on Rebirth).', cost: 3000, maxPurchases: 5, upgradeKey: 'slayerScroll' },
  { id: 'sl_blood_tome', name: "Executioner's Codex", description: '+6% All Combat Damage per rank for this run (resets on Rebirth).', cost: 1925, maxPurchases: 5, upgradeKey: 'slayerDamage' },
  { id: 'sl_boss_hunter', name: 'Sovereign Hunter Brand', description: '+8% Damage vs World Bosses & Dungeon Guardians per rank.', cost: 3075, maxPurchases: 4, upgradeKey: 'slayerBossDmg' },
  { id: 'sl_crit_mastery', name: 'Rending Edge Tome', description: '+12% Critical Damage & +2% Crit Chance per rank for this run (resets on Rebirth).', cost: 2125, maxPurchases: 5, upgradeKey: 'slayerCritDmg' },
  { id: 'sl_swift_boots', name: "Hunter's Stride", description: '+5% Attack Speed & +3% Crit Chance per rank for this run (resets on Rebirth).', cost: 2275, maxPurchases: 4, upgradeKey: 'slayerSpeed' },
  { id: 'sl_lucky_coin', name: 'Gilded Trophy Charm', description: '+8% Drop Rate & +10% Gold per rank for this run (resets on Rebirth).', cost: 1750, maxPurchases: 5, upgradeKey: 'slayerDrop' },
  { id: 'sl_chest_doubler', name: "Reliquary Seeker's Eye", description: '+15% Chest Luck & Gold + +5% Double Monster Drop chance per rank.', cost: 2925, maxPurchases: 4, upgradeKey: 'slayerChestLuck' },
  { id: 'sl_ward_relic', name: 'Aegis Sigil', description: '+3% Damage Reduction & +12% Hazard Resist per rank.', cost: 2475, maxPurchases: 4, upgradeKey: 'slayerWard' },
  { id: 'sl_siphon_glyph', name: 'Vampiric Rune', description: '+1.5% Lifesteal & +8% Food Healing per rank.', cost: 3150, maxPurchases: 3, upgradeKey: 'slayerLifesteal' },
  { id: 'sl_prayer_chalice', name: 'Sanctified Chalice', description: '-15% Blessing Drain & +15 Max Blessing Pool per rank for this run (resets on Rebirth).', cost: 2125, maxPurchases: 4, upgradeKey: 'slayerPrayer' },
  { id: 'sl_frenzy_ember', name: "Hunter's Spark", description: '+5s Ember Surge Duration per rank (60s hard cap).', cost: 2650, maxPurchases: 3, upgradeKey: 'slayerFrenzy' },
  { id: 'sl_slayer_pack_food', name: 'Leviathan Feast Crate x15', description: '15× Leviathan Ambrosia (+720 HP each) for boss pushes.', cost: 1075, maxPurchases: 99, itemRewardId: 'food_leviathan' },
  { id: 'sl_slayer_pack_pot', name: 'Sovereign Ambition x2', description: '2× Mythic Sovereign Ambition potions (+18% DMG, +10% DR, +12% XP).', cost: 1350, maxPurchases: 99, itemRewardId: 'pot_void_1' },
  { id: 'sl_chest_ashen', name: 'Ashen Warchest', description: 'Instant high-tier treasure chest.', cost: 1000, maxPurchases: 99, itemRewardId: 'chest_ashen' },
  { id: 'sl_refine', name: 'Refinement Stone x3', description: 'Upgrade equipped gear at The Forge.', cost: 775, maxPurchases: 99, itemRewardId: 'mat_refine_stone' },
  { id: 'sl_void_crystal_pack', name: 'Void Crystal x2', description: 'High-tier crafting & endgame crystals.', cost: 1675, maxPurchases: 99, itemRewardId: 'mat_void_crystal' },
  { id: 'sl_void_chest', name: 'Void Sovereign Cache', description: 'Mythic loot box from the shattered void.', cost: 4950, maxPurchases: 99, itemRewardId: 'chest_void' },
  { id: 'sl_wanted_contract', name: 'Wanted Contract (30m)', description: 'Doubles Elite "Wanted" Mini-Boss spawn chance in Combat Zones for 30 min (stacks up to 2h).', cost: 750, maxPurchases: 999 },
];
