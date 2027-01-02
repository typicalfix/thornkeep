import type { CombatZoneDef, DungeonDef, MonsterDef, WorldBossDef, WorldTier, WorldTierDef } from '../types/game';

export const COMBAT_ZONES: CombatZoneDef[] = [
  {
    id: 'zone_woods',
    name: 'Whispering Woods',
    description: 'Moonlit ancient forest prowled by wolves, goblins, and mossy trolls.',
    backdrop: './assets/sprites/backdrops/zone_woods.webp',
    recommendedLevel: 3,
    monsterIds: ['dire_wolf', 'goblin_raider', 'plague_toad', 'forest_troll', 'thorn_sprite', 'briar_boar', 'bandit_cutthroat', 'moss_treant', 'alpha_stag', 'mire_hag', 'mossback_beetle', 'bracken_stalker', 'bog_toadstool', 'gnarled_treant', 'sylvan_wisp'],
    zoneBossId: 'zb_thornmaw',
    zoneBossKillReq: 25,
  },
  {
    id: 'zone_crypts',
    name: 'Sunken Bone Crypts',
    description: 'Fog-choked catacombs guarded by restless dead and miasma wraiths.',
    backdrop: './assets/sprites/backdrops/zone_crypts.webp',
    recommendedLevel: 24,
    hazardType: 'miasma',
    hazardLabel: 'Crypt Miasma (3% HP/hit unwarded)',
    monsterIds: ['skeleton_warrior', 'crypt_wraith', 'gargoyle_sentinel', 'shadow_assassin', 'tomb_ghoul', 'barrow_knight', 'bone_archer', 'mummy_priest', 'bone_colossus', 'banshee_cantor', 'crypt_rat_swarm', 'grave_robber', 'ossuary_hound', 'catacomb_executioner', 'plague_acolyte'],
    zoneBossId: 'zb_ossian',
    zoneBossKillReq: 25,
  },
  {
    id: 'zone_citadel',
    name: 'Ashen Citadel',
    description: 'Molten volcanic keep ruled by Blood Knights and Magma Golems.',
    backdrop: './assets/sprites/backdrops/zone_citadel.webp',
    recommendedLevel: 50,
    slayerReq: 25,
    hazardType: 'inferno',
    hazardLabel: 'Searing Ash (5% HP/hit unwarded)',
    monsterIds: ['cinder_hound', 'blood_knight', 'magma_golem', 'abyssal_naga', 'ash_imp', 'ember_warden', 'flame_cultist', 'obsidian_drake', 'pyre_executioner', 'cinder_archer', 'smolder_gargoyle', 'ember_lancer', 'cinder_witch', 'slag_juggernaut', 'pyre_zealot'],
    zoneBossId: 'zb_ignis_warden',
    zoneBossKillReq: 25,
  },
  {
    id: 'zone_drake_ridge',
    name: 'Dreadspire Ridge',
    description: 'High bone-strewn peaks haunted by wyverns, liches, and dragon-kin.',
    backdrop: './assets/sprites/backdrops/zone_drake_ridge.webp',
    recommendedLevel: 70,
    slayerReq: 50,
    hazardType: 'frost',
    hazardLabel: 'Bone Chill (6% HP/hit unwarded)',
    monsterIds: ['bone_dragon', 'lich_lord', 'dread_wyvern', 'ruin_guardian', 'frost_revenant', 'spire_harpy', 'wyrm_cultist', 'glacier_drake', 'dread_valkyr', 'frostfang_yeti', 'rime_stalker', 'stormpeak_griffin', 'glacier_weaver', 'crag_wyrm', 'dread_harbinger'],
    zoneBossId: 'zb_glacius',
    zoneBossKillReq: 25,
  },
  {
    id: 'zone_void',
    name: 'Shattered Void',
    description: 'Fractured starlight realm torn open by Azhurakâ€™s eclipse.',
    backdrop: './assets/sprites/backdrops/zone_void.webp',
    recommendedLevel: 88,
    slayerReq: 70,
    hazardType: 'void',
    hazardLabel: 'Void Erosion (8% HP/hit unwarded)',
    monsterIds: ['void_stalker', 'astral_golem', 'void_behemoth', 'rift_horror', 'eclipse_acolyte', 'null_weaver', 'void_reaver', 'nebula_watcher', 'rift_leech', 'null_stalker', 'entropy_shade', 'abyssal_ravager', 'void_marauder', 'singularity_knight'],
    zoneBossId: 'zb_nullarch',
    zoneBossKillReq: 25,
  },
  {
    id: 'zone_sanctum',
    name: 'Astral Sanctum',
    description: 'Radiant celestial citadel hovering above the Ember Rift. Home to apex mythic foes.',
    backdrop: './assets/sprites/backdrops/zone_sanctum.webp',
    recommendedLevel: 98,
    slayerReq: 85,
    hazardType: 'void',
    hazardLabel: 'Starlight Burn (9% HP/hit unwarded)',
    monsterIds: ['starbound_sentinel', 'eclipse_templar', 'cosmic_serpent', 'dawn_valkyrie', 'star_archon', 'celestial_colossus', 'solar_paladin', 'aether_phoenix', 'starlight_construct', 'comet_archer', 'nebula_oracle', 'radiant_seraph', 'eclipse_sentinel', 'astral_dragon'],
    zoneBossId: 'zb_seraphiel',
    zoneBossKillReq: 25,
  },
  {
    id: 'zone_sundered_throne',
    name: 'The Sundered Throne',
    description: 'Post-Rebirth volcanic-astral obsidian citadel fractured by molten gold fissures and eclipse storms.',
    backdrop: './assets/sprites/backdrops/zone_sundered_throne.webp',
    recommendedLevel: 122,
    slayerReq: 92,
    rebirthReq: 1,
    hazardType: 'void',
    hazardLabel: 'Sundered Eclipse (10% HP/hit unwarded)',
    monsterIds: [
      'sundered_vanguard',
      'obsidian_riftstalker',
      'throne_pyromancer',
      'sundered_abyssdrake',
      'cataclysm_juggernaut',
      'eclipse_inquisitor',
      'throne_archon',
    ],
    zoneBossId: 'zb_eclipse_regent',
    zoneBossKillReq: 25,
  },
  {
    id: 'zone_abyssal_crucible',
    name: 'The Abyssal Crucible',
    description: 'R3+ mythic volcanic-void chasm housing towering titans far beyond The Sundered Throne.',
    backdrop: './assets/sprites/backdrops/zone_abyssal_crucible.webp',
    recommendedLevel: 145,
    slayerReq: 96,
    rebirthReq: 3,
    hazardType: 'void',
    hazardLabel: 'Abyssal Crucible Heat (11% HP/hit unwarded)',
    monsterIds: [
      'crucible_sentinel',
      'abyssal_arbalest',
      'voidfire_archmage',
      'cinder_leviathan',
      'obsidian_colossus',
      'eclipse_seraph',
      'eternity_devourer',
    ],
    zoneBossId: 'zb_crucible_tyrant',
    zoneBossKillReq: 25,
  },
];

const MONSTER_LIST: MonsterDef[] = [
  // Whispering Woods
  {
    id: 'dire_wolf', name: 'Dire Wolf', zoneId: 'zone_woods', style: 'melee', combatLevel: 5,
    maxHp: 65, attack: 8, strength: 7, defence: 5, accuracy: 22, maxHit: 9, attackIntervalMs: 2400, damageReduction: 0,
    goldMin: 12, goldMax: 28, xpReward: 26, spriteKey: 'mon_dire_wolf',
    drops: [
      { itemId: 'mat_bones', min: 1, max: 2, chance: 0.75 },
      { itemId: 'mat_hide_soft', min: 1, max: 2, chance: 0.5 },
      { itemId: 'log_oak', min: 2, max: 5, chance: 0.32 },
      { itemId: 'ore_bronze', min: 1, max: 3, chance: 0.25 },
      { itemId: 'food_minnow', min: 1, max: 1, chance: 0.056 },
      { itemId: 'seed_turnip', min: 1, max: 2, chance: 0.16 },
      { itemId: 'chest_wood', min: 1, max: 1, chance: 0.03 },
    ],
  },
  {
    id: 'goblin_raider', name: 'Goblin Raider', zoneId: 'zone_woods', style: 'ranged', combatLevel: 9,
    maxHp: 95, attack: 12, strength: 10, defence: 8, accuracy: 30, maxHit: 14, attackIntervalMs: 2300, damageReduction: 2,
    goldMin: 22, goldMax: 48, xpReward: 38, spriteKey: 'mon_goblin_raider',
    drops: [
      { itemId: 'ore_iron', min: 1, max: 3, chance: 0.38 },
      { itemId: 'bar_bronze', min: 1, max: 2, chance: 0.25 },
      { itemId: 'food_minnow', min: 1, max: 1, chance: 0.064 },
      { itemId: 'herb_moonleaf', min: 1, max: 3, chance: 0.3 },
      { itemId: 'log_willow', min: 2, max: 4, chance: 0.22 },
      { itemId: 'chest_wood', min: 1, max: 1, chance: 0.039 },
      { itemId: 'bronze_sword', min: 1, max: 1, chance: 0.06 },
      { itemId: 'ring_greedy_goblin', min: 1, max: 1, chance: 0.04 },
      { itemId: 'uniq_raider_band', min: 1, max: 1, chance: 0.035 },
    ],
  },
  {
    id: 'plague_toad', name: 'Plague Toad', zoneId: 'zone_woods', style: 'magic', combatLevel: 14,
    maxHp: 140, attack: 16, strength: 14, defence: 12, accuracy: 38, maxHit: 21, attackIntervalMs: 2600, damageReduction: 4,
    goldMin: 35, goldMax: 72, xpReward: 56, spriteKey: 'mon_plague_toad',
    drops: [
      { itemId: 'herb_moonleaf', min: 1, max: 3, chance: 0.52 },
      { itemId: 'seed_moonleaf', min: 1, max: 2, chance: 0.2 },
      { itemId: 'fish_raw_trout', min: 1, max: 3, chance: 0.34 },
      { itemId: 'herb_moonleaf', min: 1, max: 3, chance: 0.3 },
      { itemId: 'pot_xp_1', min: 1, max: 1, chance: 0.08 },
      { itemId: 'chest_wood', min: 1, max: 1, chance: 0.045 },
    ],
  },
  {
    id: 'forest_troll', name: 'Forest Troll', zoneId: 'zone_woods', style: 'melee', combatLevel: 21,
    maxHp: 220, attack: 24, strength: 25, defence: 20, accuracy: 52, maxHit: 32, attackIntervalMs: 3000, damageReduction: 6,
    goldMin: 55, goldMax: 115, xpReward: 90, spriteKey: 'mon_forest_troll',
    drops: [
      { itemId: 'mat_bones', min: 1, max: 3, chance: 0.8 },
      { itemId: 'log_maple', min: 2, max: 5, chance: 0.38 },
      { itemId: 'ore_steel', min: 1, max: 3, chance: 0.3 },
      { itemId: 'food_trout', min: 1, max: 1, chance: 0.064 },
      { itemId: 'seed_sunberry', min: 1, max: 2, chance: 0.16 },
      { itemId: 'chest_wood', min: 1, max: 1, chance: 0.066 },
      { itemId: 'ruby_ring', min: 1, max: 1, chance: 0.035 },
      { itemId: 'ring_artisan_loop', min: 1, max: 1, chance: 0.025 },
    ],
  },

  // Sunken Bone Crypts
  {
    id: 'skeleton_warrior', name: 'Skeletal Warrior', zoneId: 'zone_crypts', style: 'melee', combatLevel: 28,
    maxHp: 280, attack: 30, strength: 30, defence: 26, accuracy: 65, maxHit: 40, attackIntervalMs: 2500, damageReduction: 8,
    goldMin: 75, goldMax: 150, xpReward: 120, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_skeleton_warrior',
    drops: [
      { itemId: 'mat_bones', min: 2, max: 4, chance: 0.85 },
      { itemId: 'bar_iron', min: 1, max: 3, chance: 0.38 },
      { itemId: 'bar_steel', min: 1, max: 2, chance: 0.28 },
      { itemId: 'food_salmon', min: 1, max: 1, chance: 0.052 },
      { itemId: 'herb_bloodroot', min: 1, max: 3, chance: 0.3 },
      { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.036 },
      { itemId: 'iron_helm', min: 1, max: 1, chance: 0.04 },
    ],
  },
  {
    id: 'crypt_wraith', name: 'Crypt Wraith', zoneId: 'zone_crypts', style: 'magic', combatLevel: 36,
    maxHp: 370, attack: 38, strength: 36, defence: 30, accuracy: 82, maxHit: 54, attackIntervalMs: 2400, damageReduction: 10,
    goldMin: 110, goldMax: 215, xpReward: 165, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_crypt_wraith',
    drops: [
      { itemId: 'herb_moonleaf', min: 2, max: 5, chance: 0.48 },
      { itemId: 'mat_emerald', min: 1, max: 2, chance: 0.2 },
      { itemId: 'ore_mithril', min: 1, max: 3, chance: 0.32 },
      { itemId: 'herb_bloodroot', min: 1, max: 3, chance: 0.28 },
      { itemId: 'pot_gather_1', min: 1, max: 1, chance: 0.08 },
      { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.07 },
      { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.045 },
      { itemId: 'amulet_prayer_halo', min: 1, max: 1, chance: 0.025 },
    ],
  },
  {
    id: 'gargoyle_sentinel', name: 'Gargoyle Sentinel', zoneId: 'zone_crypts', style: 'melee', combatLevel: 44,
    maxHp: 500, attack: 46, strength: 48, defence: 46, accuracy: 96, maxHit: 68, attackIntervalMs: 2700, damageReduction: 14,
    goldMin: 155, goldMax: 290, xpReward: 220, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_gargoyle_sentinel',
    drops: [
      { itemId: 'ore_adamant', min: 1, max: 3, chance: 0.42 },
      { itemId: 'bar_adamant', min: 1, max: 2, chance: 0.24 },
      { itemId: 'ore_emerald', min: 1, max: 3, chance: 0.38 },
      { itemId: 'mat_emerald', min: 1, max: 2, chance: 0.18 },
      { itemId: 'food_crab', min: 1, max: 1, chance: 0.052 },
      { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.057 },
      { itemId: 'emerald_sword', min: 1, max: 1, chance: 0.02 },
    ],
  },
  {
    id: 'shadow_assassin', name: 'Shadow Assassin', zoneId: 'zone_crypts', style: 'ranged', combatLevel: 50,
    maxHp: 540, attack: 54, strength: 54, defence: 40, accuracy: 112, maxHit: 78, attackIntervalMs: 2100, damageReduction: 12,
    goldMin: 190, goldMax: 350, xpReward: 270, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_shadow_assassin',
    drops: [
      { itemId: 'mat_hide_shadow', min: 1, max: 2, chance: 0.46 },
      { itemId: 'log_yew', min: 2, max: 5, chance: 0.34 },
      { itemId: 'seed_bloodroot', min: 1, max: 2, chance: 0.18 },
      { itemId: 'pot_combat_1', min: 1, max: 1, chance: 0.09 },
      { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.09 },
      { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.063 },
      { itemId: 'shadow_ring', min: 1, max: 1, chance: 0.022 },
      { itemId: 'ring_gambler_coin', min: 1, max: 1, chance: 0.028 },
      { itemId: 'uniq_nightstalker_bow', min: 1, max: 1, chance: 0.022 },
    ],
  },

  // Ashen Citadel
  {
    id: 'cinder_hound', name: 'Cinder Hound', zoneId: 'zone_citadel', style: 'melee', combatLevel: 55,
    maxHp: 680, attack: 58, strength: 60, defence: 48, accuracy: 124, maxHit: 90, attackIntervalMs: 2300, damageReduction: 15,
    goldMin: 240, goldMax: 440, xpReward: 325, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_cinder_hound',
    drops: [
      { itemId: 'mat_ruby', min: 1, max: 2, chance: 0.24 },
      { itemId: 'herb_bloodroot', min: 1, max: 3, chance: 0.38 },
      { itemId: 'mat_bones', min: 2, max: 4, chance: 0.45 },
      { itemId: 'ore_adamant', min: 2, max: 4, chance: 0.3 },
      { itemId: 'log_ironwood', min: 2, max: 4, chance: 0.28 },
      { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.03 },
    ],
  },
  {
    id: 'blood_knight', name: 'Blood Knight', zoneId: 'zone_citadel', style: 'melee', combatLevel: 63,
    maxHp: 880, attack: 68, strength: 70, defence: 62, accuracy: 145, maxHit: 112, attackIntervalMs: 2450, damageReduction: 18,
    goldMin: 320, goldMax: 580, xpReward: 420, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_blood_knight',
    drops: [
      { itemId: 'bar_runite', min: 1, max: 3, chance: 0.38 },
      { itemId: 'mat_ruby', min: 1, max: 2, chance: 0.18 },
      { itemId: 'food_ironfin', min: 1, max: 1, chance: 0.056 },
      { itemId: 'pot_combat_1', min: 1, max: 1, chance: 0.12 },
      { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.14 },
      { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.039 },
      { itemId: 'obsidian_helm', min: 1, max: 1, chance: 0.018 },
      { itemId: 'ring_bloodthirst', min: 1, max: 1, chance: 0.022 },
      { itemId: 'uniq_crimson_siphon', min: 1, max: 1, chance: 0.02 },
    ],
  },
  {
    id: 'magma_golem', name: 'Magma Golem', zoneId: 'zone_citadel', style: 'magic', combatLevel: 68,
    maxHp: 1120, attack: 72, strength: 74, defence: 72, accuracy: 152, maxHit: 126, attackIntervalMs: 2800, damageReduction: 22,
    goldMin: 390, goldMax: 720, xpReward: 510, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_magma_golem',
    drops: [
      { itemId: 'ore_obsidian', min: 1, max: 3, chance: 0.48 },
      { itemId: 'bar_obsidian', min: 1, max: 2, chance: 0.24 },
      { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.18 },
      { itemId: 'mat_ruby', min: 1, max: 2, chance: 0.2 },
      { itemId: 'log_ashen', min: 2, max: 5, chance: 0.3 },
      { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.048 },
    ],
  },
  {
    id: 'abyssal_naga', name: 'Abyssal Naga', zoneId: 'zone_citadel', style: 'ranged', combatLevel: 72,
    maxHp: 1180, attack: 76, strength: 78, defence: 64, accuracy: 165, maxHit: 138, attackIntervalMs: 2250, damageReduction: 18,
    goldMin: 430, goldMax: 810, xpReward: 575, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_abyssal_naga',
    drops: [
      { itemId: 'fish_raw_manta', min: 2, max: 5, chance: 0.38 },
      { itemId: 'mat_emerald', min: 1, max: 3, chance: 0.26 },
      { itemId: 'herb_frostbloom', min: 1, max: 3, chance: 0.28 },
      { itemId: 'seed_frostbloom', min: 1, max: 2, chance: 0.14 },
      { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.22 },
      { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.057 },
      { itemId: 'obsidian_legs', min: 1, max: 1, chance: 0.016 },
      { itemId: 'ring_lightning_band', min: 1, max: 1, chance: 0.022 },
      { itemId: 'uniq_tidecaller_staff', min: 1, max: 1, chance: 0.02 },
    ],
  },

  // Dreadspire Ridge
  {
    id: 'bone_dragon', name: 'Bone Dragon', zoneId: 'zone_drake_ridge', style: 'magic', combatLevel: 78,
    maxHp: 1650, attack: 84, strength: 88, defence: 78, accuracy: 185, maxHit: 165, attackIntervalMs: 2700, damageReduction: 24,
    goldMin: 600, goldMax: 1100, xpReward: 780, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_bone_dragon',
    drops: [
      { itemId: 'mat_dragon_bones', min: 2, max: 4, chance: 0.85 },
      { itemId: 'mat_hide_dragon', min: 1, max: 2, chance: 0.42 },
      { itemId: 'food_manta', min: 1, max: 1, chance: 0.056 },
      { itemId: 'pot_dr_1', min: 1, max: 1, chance: 0.1 },
      { itemId: 'log_elder', min: 2, max: 5, chance: 0.28 },
      { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.069 },
      { itemId: 'uniq_dracolich_shield', min: 1, max: 1, chance: 0.018 },
    ],
  },
  {
    id: 'lich_lord', name: 'Lich Lord', zoneId: 'zone_drake_ridge', style: 'magic', combatLevel: 82,
    maxHp: 1850, attack: 90, strength: 92, defence: 80, accuracy: 198, maxHit: 182, attackIntervalMs: 2500, damageReduction: 22,
    goldMin: 720, goldMax: 1320, xpReward: 890, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_lich_lord',
    drops: [
      { itemId: 'mat_ruby', min: 1, max: 3, chance: 0.32 },
      { itemId: 'herb_voidshade', min: 1, max: 2, chance: 0.26 },
      { itemId: 'seed_voidshade', min: 1, max: 1, chance: 0.14 },
      { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.2 },
      { itemId: 'astral_amulet', min: 1, max: 1, chance: 0.025 },
      { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.075 },
    ],
  },
  {
    id: 'dread_wyvern', name: 'Dread Wyvern', zoneId: 'zone_drake_ridge', style: 'ranged', combatLevel: 86,
    maxHp: 2200, attack: 96, strength: 98, defence: 88, accuracy: 215, maxHit: 205, attackIntervalMs: 2350, damageReduction: 26,
    goldMin: 880, goldMax: 1600, xpReward: 1060, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_dread_wyvern',
    drops: [
      { itemId: 'mat_hide_dragon', min: 2, max: 3, chance: 0.55 },
      { itemId: 'mat_dragon_bones', min: 2, max: 5, chance: 0.85 },
      { itemId: 'bar_obsidian', min: 1, max: 3, chance: 0.34 },
      { itemId: 'seed_spirit', min: 1, max: 1, chance: 0.12 },
      { itemId: 'pot_combat_1', min: 1, max: 1, chance: 0.12 },
      { itemId: 'amulet_phoenix_ember', min: 1, max: 1, chance: 0.018 },
      { itemId: 'cape_hunter_trophy', min: 1, max: 1, chance: 0.018 },
      { itemId: 'chest_void', min: 1, max: 1, chance: 0.027 },
      { itemId: 'uniq_wyvernwing_mantle', min: 1, max: 1, chance: 0.018 },
    ],
  },
  {
    id: 'ruin_guardian', name: 'Ruin Guardian', zoneId: 'zone_drake_ridge', style: 'melee', combatLevel: 90,
    maxHp: 2600, attack: 102, strength: 106, defence: 98, accuracy: 228, maxHit: 228, attackIntervalMs: 2600, damageReduction: 30,
    goldMin: 1050, goldMax: 1950, xpReward: 1280, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_ruin_guardian',
    drops: [
      { itemId: 'bar_obsidian', min: 2, max: 4, chance: 0.44 },
      { itemId: 'ore_obsidian', min: 2, max: 5, chance: 0.42 },
      { itemId: 'mat_refine_stone', min: 1, max: 3, chance: 0.3 },
      { itemId: 'food_manta', min: 1, max: 1, chance: 0.06 },
      { itemId: 'mat_void_crystal', min: 1, max: 1, chance: 0.08 },
      { itemId: 'chest_void', min: 1, max: 1, chance: 0.036 },
    ],
  },

  // Shattered Void
  {
    id: 'void_stalker', name: 'Void Stalker', zoneId: 'zone_void', style: 'ranged', combatLevel: 95,
    maxHp: 3680, attack: 112, strength: 116, defence: 104, accuracy: 260, maxHit: 265, attackIntervalMs: 2150, damageReduction: 30,
    goldMin: 1650, goldMax: 3080, xpReward: 1850, slayerReq: 70, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_void_stalker',
    drops: [
      { itemId: 'mat_void_bones', min: 1, max: 3, chance: 0.72 },
      { itemId: 'mat_void_crystal', min: 1, max: 1, chance: 0.2 },
      { itemId: 'log_void', min: 1, max: 3, chance: 0.3 },
      { itemId: 'fish_raw_leviathan', min: 1, max: 3, chance: 0.26 },
      { itemId: 'pot_void_1', min: 1, max: 1, chance: 0.06 },
      { itemId: 'chest_void', min: 1, max: 1, chance: 0.054 },
      { itemId: 'uniq_riftpiercer_bow', min: 1, max: 1, chance: 0.016 },
    ],
  },
  {
    id: 'astral_golem', name: 'Astral Golem', zoneId: 'zone_void', style: 'magic', combatLevel: 99,
    maxHp: 4490, attack: 118, strength: 122, defence: 118, accuracy: 280, maxHit: 295, attackIntervalMs: 2550, damageReduction: 34,
    goldMin: 2040, goldMax: 3740, xpReward: 2260, slayerReq: 70, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_astral_golem',
    drops: [
      { itemId: 'ore_void', min: 1, max: 3, chance: 0.48 },
      { itemId: 'bar_void', min: 1, max: 2, chance: 0.2 },
      { itemId: 'mat_void_crystal', min: 1, max: 2, chance: 0.26 },
      { itemId: 'mat_emerald', min: 2, max: 4, chance: 0.32 },
      { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.24 },
      { itemId: 'amulet_chrono_locket', min: 1, max: 1, chance: 0.02 },
      { itemId: 'chest_void', min: 1, max: 1, chance: 0.066 },
    ],
  },
  {
    id: 'void_behemoth', name: 'Void Behemoth', zoneId: 'zone_void', style: 'melee', combatLevel: 102,
    maxHp: 5290, attack: 124, strength: 130, defence: 126, accuracy: 295, maxHit: 320, attackIntervalMs: 2650, damageReduction: 36,
    goldMin: 2420, goldMax: 4290, xpReward: 2700, slayerReq: 72, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_void_behemoth',
    drops: [
      { itemId: 'ore_void', min: 2, max: 4, chance: 0.5 },
      { itemId: 'bar_void', min: 1, max: 2, chance: 0.24 },
      { itemId: 'mat_void_crystal', min: 1, max: 2, chance: 0.28 },
      { itemId: 'mat_void_bones', min: 1, max: 3, chance: 0.72 },
      { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.26 },
      { itemId: 'chest_void', min: 1, max: 1, chance: 0.072 },
    ],
  },
  // Astral Sanctum (Apex Zone 6)
  {
    id: 'starbound_sentinel', name: 'Starbound Sentinel', zoneId: 'zone_sanctum', style: 'melee', combatLevel: 108,
    maxHp: 7000, attack: 136, strength: 140, defence: 130, accuracy: 330, maxHit: 355, attackIntervalMs: 2450, damageReduction: 38,
    goldMin: 3480, goldMax: 6240, xpReward: 3840, slayerReq: 85, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_starbound_sentinel',
    drops: [
      { itemId: 'ore_celestial', min: 1, max: 3, chance: 0.44 },
      { itemId: 'bar_celestial', min: 1, max: 2, chance: 0.18 },
      { itemId: 'mat_void_crystal', min: 2, max: 3, chance: 0.32 },
      { itemId: 'mat_void_bones', min: 2, max: 3, chance: 0.75 },
      { itemId: 'food_leviathan', min: 1, max: 1, chance: 0.07 },
      { itemId: 'chest_void', min: 1, max: 1, chance: 0.084 },
      { itemId: 'uniq_starbound_blade', min: 1, max: 1, chance: 0.014 },
    ],
  },
  {
    id: 'eclipse_templar', name: 'Eclipse Templar', zoneId: 'zone_sanctum', style: 'magic', combatLevel: 112,
    maxHp: 7750, attack: 142, strength: 144, defence: 136, accuracy: 350, maxHit: 390, attackIntervalMs: 2400, damageReduction: 40,
    goldMin: 4080, goldMax: 7320, xpReward: 4500, slayerReq: 86, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_eclipse_templar',
    drops: [
      { itemId: 'ore_celestial', min: 1, max: 4, chance: 0.48 },
      { itemId: 'bar_celestial', min: 1, max: 2, chance: 0.22 },
      { itemId: 'mat_ruby', min: 2, max: 5, chance: 0.38 },
      { itemId: 'mat_void_crystal', min: 2, max: 4, chance: 0.36 },
      { itemId: 'mat_refine_stone', min: 3, max: 5, chance: 0.32 },
      { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 },
    ],
  },
  {
    id: 'cosmic_serpent', name: 'Cosmic Serpent', zoneId: 'zone_sanctum', style: 'ranged', combatLevel: 116,
    maxHp: 8500, attack: 148, strength: 150, defence: 140, accuracy: 365, maxHit: 415, attackIntervalMs: 2250, damageReduction: 38,
    goldMin: 4800, goldMax: 8640, xpReward: 5160, slayerReq: 88, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_cosmic_serpent',
    drops: [
      { itemId: 'ore_celestial', min: 2, max: 4, chance: 0.5 },
      { itemId: 'bar_celestial', min: 1, max: 3, chance: 0.25 },
      { itemId: 'mat_hide_dragon', min: 2, max: 4, chance: 0.45 },
      { itemId: 'mat_void_crystal', min: 2, max: 5, chance: 0.4 },
      { itemId: 'pot_void_1', min: 1, max: 1, chance: 0.14 },
      { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 },
      { itemId: 'cape_starlight_cloak', min: 1, max: 1, chance: 0.016 },
    ],
  },
  // Expanded Zone Monsters (+21 across all 6 zones!)
  // Whispering Woods (+4)
  { id: 'thorn_sprite', name: 'Thorn Sprite', zoneId: 'zone_woods', style: 'magic', combatLevel: 6, maxHp: 72, attack: 9, strength: 8, defence: 5, accuracy: 24, maxHit: 10, attackIntervalMs: 2250, damageReduction: 0, goldMin: 15, goldMax: 32, xpReward: 29, spriteKey: 'mon_thorn_sprite', drops: [{ itemId: 'herb_moonleaf', min: 1, max: 2, chance: 0.55 }, { itemId: 'seed_moonleaf', min: 1, max: 1, chance: 0.25 }, { itemId: 'herb_moonleaf', min: 1, max: 2, chance: 0.35 }, { itemId: 'log_oak', min: 2, max: 4, chance: 0.3 }, { itemId: 'food_minnow', min: 1, max: 1, chance: 0.05 }, { itemId: 'pot_gather_1', min: 1, max: 1, chance: 0.08 }, { itemId: 'chest_wood', min: 1, max: 1, chance: 0.03 },] },
  { id: 'briar_boar', name: 'Briar Boar', zoneId: 'zone_woods', style: 'melee', combatLevel: 11, maxHp: 115, attack: 14, strength: 13, defence: 10, accuracy: 34, maxHit: 16, attackIntervalMs: 2350, damageReduction: 2, goldMin: 26, goldMax: 54, xpReward: 44, spriteKey: 'mon_briar_boar', drops: [{ itemId: 'mat_bones', min: 1, max: 2, chance: 0.78 }, { itemId: 'mat_hide_soft', min: 1, max: 3, chance: 0.55 }, { itemId: 'food_trout', min: 1, max: 1, chance: 0.06 }, { itemId: 'ore_bronze', min: 2, max: 4, chance: 0.28 }, { itemId: 'seed_turnip', min: 1, max: 2, chance: 0.2 }, { itemId: 'ring_greedy_goblin', min: 1, max: 1, chance: 0.025 }, { itemId: 'chest_wood', min: 1, max: 1, chance: 0.036 },] },
  { id: 'bandit_cutthroat', name: 'Bandit Cutthroat', zoneId: 'zone_woods', style: 'ranged', combatLevel: 16, maxHp: 160, attack: 18, strength: 17, defence: 14, accuracy: 42, maxHit: 23, attackIntervalMs: 2200, damageReduction: 4, goldMin: 42, goldMax: 88, xpReward: 65, spriteKey: 'mon_bandit_cutthroat', drops: [{ itemId: 'bar_iron', min: 1, max: 2, chance: 0.32 }, { itemId: 'food_trout', min: 1, max: 1, chance: 0.068 }, { itemId: 'mat_hide_soft', min: 1, max: 2, chance: 0.4 }, { itemId: 'herb_bloodroot', min: 1, max: 2, chance: 0.24 }, { itemId: 'ring_greedy_goblin', min: 1, max: 1, chance: 0.035 }, { itemId: 'chest_wood', min: 1, max: 1, chance: 0.054 }, { itemId: 'pot_xp_1', min: 1, max: 1, chance: 0.1 },] },
  { id: 'moss_treant', name: 'Moss Treant', zoneId: 'zone_woods', style: 'melee', combatLevel: 23, maxHp: 260, attack: 26, strength: 26, defence: 24, accuracy: 56, maxHit: 34, attackIntervalMs: 2950, damageReduction: 8, goldMin: 62, goldMax: 128, xpReward: 98, spriteKey: 'mon_moss_treant', drops: [{ itemId: 'log_yew', min: 2, max: 5, chance: 0.45 }, { itemId: 'seed_sunberry', min: 1, max: 2, chance: 0.2 }, { itemId: 'herb_bloodroot', min: 1, max: 2, chance: 0.3 }, { itemId: 'bar_steel', min: 1, max: 2, chance: 0.25 }, { itemId: 'mat_emerald', min: 1, max: 1, chance: 0.12 }, { itemId: 'ring_artisan_loop', min: 1, max: 1, chance: 0.025 }, { itemId: 'chest_wood', min: 1, max: 1, chance: 0.072 },] },
  // Sunken Bone Crypts (+4)
  { id: 'tomb_ghoul', name: 'Tomb Ghoul', zoneId: 'zone_crypts', style: 'melee', combatLevel: 29, maxHp: 340, attack: 34, strength: 34, defence: 28, accuracy: 74, maxHit: 46, attackIntervalMs: 2350, damageReduction: 10, goldMin: 95, goldMax: 190, xpReward: 145, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_tomb_ghoul', drops: [{ itemId: 'mat_crypt_bones', min: 2, max: 4, chance: 0.85 }, { itemId: 'ore_mithril', min: 1, max: 3, chance: 0.32 }, { itemId: 'food_salmon', min: 1, max: 1, chance: 0.064 }, { itemId: 'herb_bloodroot', min: 1, max: 3, chance: 0.28 }, { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.1 }, { itemId: 'pot_combat_1', min: 1, max: 1, chance: 0.09 }, { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.042 },] },
  { id: 'barrow_knight', name: 'Barrow Knight', zoneId: 'zone_crypts', style: 'melee', combatLevel: 34, maxHp: 440, attack: 40, strength: 42, defence: 36, accuracy: 88, maxHit: 58, attackIntervalMs: 2450, damageReduction: 14, goldMin: 130, goldMax: 245, xpReward: 190, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_barrow_knight', drops: [{ itemId: 'mat_crypt_bones', min: 2, max: 4, chance: 0.82 }, { itemId: 'bar_steel', min: 2, max: 3, chance: 0.35 }, { itemId: 'bar_mithril', min: 1, max: 2, chance: 0.24 }, { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.12 }, { itemId: 'mat_ruby', min: 1, max: 1, chance: 0.12 }, { itemId: 'amulet_prayer_halo', min: 1, max: 1, chance: 0.022 }, { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.054 },] },
  { id: 'bone_archer', name: 'Bone Archer', zoneId: 'zone_crypts', style: 'ranged', combatLevel: 38, maxHp: 490, attack: 44, strength: 44, defence: 34, accuracy: 96, maxHit: 66, attackIntervalMs: 2150, damageReduction: 12, goldMin: 155, goldMax: 290, xpReward: 220, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_bone_archer', drops: [{ itemId: 'mat_crypt_bones', min: 2, max: 4, chance: 0.8 }, { itemId: 'log_yew', min: 2, max: 5, chance: 0.35 }, { itemId: 'mat_hide_shadow', min: 1, max: 2, chance: 0.26 }, { itemId: 'food_salmon', min: 1, max: 1, chance: 0.06 }, { itemId: 'ring_gambler_coin', min: 1, max: 1, chance: 0.025 }, { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.12 }, { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.054 },] },
  { id: 'mummy_priest', name: 'Mummy Priest', zoneId: 'zone_crypts', style: 'magic', combatLevel: 44, maxHp: 620, attack: 50, strength: 48, defence: 42, accuracy: 112, maxHit: 78, attackIntervalMs: 2500, damageReduction: 14, goldMin: 210, goldMax: 390, xpReward: 295, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_mummy_priest', drops: [{ itemId: 'mat_crypt_bones', min: 2, max: 5, chance: 0.8 }, { itemId: 'mat_ruby', min: 1, max: 2, chance: 0.22 }, { itemId: 'herb_frostbloom', min: 1, max: 2, chance: 0.28 }, { itemId: 'mat_emerald', min: 1, max: 2, chance: 0.16 }, { itemId: 'pot_xp_1', min: 1, max: 1, chance: 0.12 }, { itemId: 'amulet_prayer_halo', min: 1, max: 1, chance: 0.028 }, { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.066 }, { itemId: 'uniq_mummy_pendant', min: 1, max: 1, chance: 0.022 }] },
  // Ashen Citadel (+4)
  { id: 'ash_imp', name: 'Ash Imp', zoneId: 'zone_citadel', style: 'ranged', combatLevel: 52, maxHp: 820, attack: 60, strength: 58, defence: 50, accuracy: 138, maxHit: 96, attackIntervalMs: 2100, damageReduction: 16, goldMin: 310, goldMax: 580, xpReward: 420, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_ash_imp', drops: [{ itemId: 'ore_emerald', min: 1, max: 3, chance: 0.38 }, { itemId: 'herb_bloodroot', min: 2, max: 4, chance: 0.34 }, { itemId: 'herb_bloodroot', min: 2, max: 4, chance: 0.3 }, { itemId: 'mat_ruby', min: 1, max: 1, chance: 0.14 }, { itemId: 'ring_lightning_band', min: 1, max: 1, chance: 0.02 }, { itemId: 'food_ironfin', min: 1, max: 1, chance: 0.056 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.036 },] },
  { id: 'ember_warden', name: 'Ember Warden', zoneId: 'zone_citadel', style: 'melee', combatLevel: 58, maxHp: 1120, attack: 68, strength: 70, defence: 64, accuracy: 158, maxHit: 122, attackIntervalMs: 2550, damageReduction: 22, goldMin: 410, goldMax: 760, xpReward: 560, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_ember_warden', drops: [{ itemId: 'bar_runite', min: 1, max: 2, chance: 0.28 }, { itemId: 'ore_dragonite', min: 1, max: 3, chance: 0.32 }, { itemId: 'mat_ashen_bones', min: 2, max: 5, chance: 0.72 }, { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.18 }, { itemId: 'pot_dr_1', min: 1, max: 1, chance: 0.11 }, { itemId: 'ring_bloodthirst', min: 1, max: 1, chance: 0.02 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.048 },] },
  { id: 'flame_cultist', name: 'Flame Cultist', zoneId: 'zone_citadel', style: 'magic', combatLevel: 62, maxHp: 1260, attack: 72, strength: 74, defence: 60, accuracy: 170, maxHit: 138, attackIntervalMs: 2350, damageReduction: 18, goldMin: 480, goldMax: 880, xpReward: 640, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_flame_cultist', drops: [{ itemId: 'mat_ruby', min: 1, max: 2, chance: 0.28 }, { itemId: 'mat_emerald', min: 1, max: 2, chance: 0.24 }, { itemId: 'herb_frostbloom', min: 2, max: 4, chance: 0.3 }, { itemId: 'pot_combat_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'amulet_chrono_locket', min: 1, max: 1, chance: 0.018 }, { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.18 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.054 },] },
  { id: 'obsidian_drake', name: 'Obsidian Drake', zoneId: 'zone_citadel', style: 'melee', combatLevel: 67, maxHp: 1580, attack: 80, strength: 84, defence: 72, accuracy: 188, maxHit: 158, attackIntervalMs: 2450, damageReduction: 24, goldMin: 590, goldMax: 1080, xpReward: 780, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_obsidian_drake', drops: [{ itemId: 'ore_obsidian', min: 1, max: 3, chance: 0.4 }, { itemId: 'bar_obsidian', min: 1, max: 2, chance: 0.18 }, { itemId: 'mat_ashen_bones', min: 1, max: 2, chance: 0.68 }, { itemId: 'mat_hide_dragon', min: 1, max: 2, chance: 0.32 }, { itemId: 'food_manta', min: 1, max: 1, chance: 0.056 }, { itemId: 'cape_hunter_trophy', min: 1, max: 1, chance: 0.018 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.066 },] },
  // Dreadspire Ridge (+3)
  { id: 'frost_revenant', name: 'Frost Revenant', zoneId: 'zone_drake_ridge', style: 'melee', combatLevel: 74, maxHp: 2150, attack: 88, strength: 92, defence: 84, accuracy: 215, maxHit: 192, attackIntervalMs: 2350, damageReduction: 26, goldMin: 790, goldMax: 1450, xpReward: 1020, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_frost_revenant', drops: [{ itemId: 'bar_runite', min: 1, max: 3, chance: 0.36 }, { itemId: 'mat_dragon_bones', min: 1, max: 3, chance: 0.7 }, { itemId: 'herb_frostbloom', min: 2, max: 4, chance: 0.36 }, { itemId: 'food_ironfin', min: 1, max: 1, chance: 0.064 }, { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.22 }, { itemId: 'amulet_phoenix_ember', min: 1, max: 1, chance: 0.018 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.066 },] },
  { id: 'spire_harpy', name: 'Spire Harpy', zoneId: 'zone_drake_ridge', style: 'ranged', combatLevel: 78, maxHp: 2400, attack: 94, strength: 96, defence: 86, accuracy: 228, maxHit: 212, attackIntervalMs: 2100, damageReduction: 24, goldMin: 920, goldMax: 1680, xpReward: 1180, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_spire_harpy', drops: [{ itemId: 'mat_hide_dragon', min: 1, max: 3, chance: 0.4 }, { itemId: 'log_elder', min: 2, max: 5, chance: 0.34 }, { itemId: 'mat_refine_stone', min: 1, max: 3, chance: 0.2 }, { itemId: 'food_manta', min: 1, max: 1, chance: 0.056 }, { itemId: 'cape_hunter_trophy', min: 1, max: 1, chance: 0.018 }, { itemId: 'pot_xp_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.066 },] },
  { id: 'wyrm_cultist', name: 'Wyrm Cultist', zoneId: 'zone_drake_ridge', style: 'magic', combatLevel: 82, maxHp: 2750, attack: 100, strength: 102, defence: 92, accuracy: 242, maxHit: 235, attackIntervalMs: 2300, damageReduction: 28, goldMin: 1100, goldMax: 2050, xpReward: 1380, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_wyrm_cultist', drops: [{ itemId: 'bar_dragonite', min: 1, max: 3, chance: 0.34 }, { itemId: 'mat_dragon_bones', min: 2, max: 3, chance: 0.72 }, { itemId: 'mat_emerald', min: 1, max: 3, chance: 0.28 }, { itemId: 'mat_ruby', min: 1, max: 3, chance: 0.28 }, { itemId: 'mat_void_crystal', min: 1, max: 1, chance: 0.1 }, { itemId: 'amulet_chrono_locket', min: 1, max: 1, chance: 0.02 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.042 }, { itemId: 'uniq_wyrm_robe', min: 1, max: 1, chance: 0.017 }] },
  // Shattered Void (+3)
  { id: 'rift_horror', name: 'Rift Horror', zoneId: 'zone_void', style: 'melee', combatLevel: 94, maxHp: 4140, attack: 114, strength: 118, defence: 110, accuracy: 270, maxHit: 275, attackIntervalMs: 2350, damageReduction: 32, goldMin: 1820, goldMax: 3300, xpReward: 2040, slayerReq: 70, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_rift_horror', drops: [{ itemId: 'ore_void', min: 1, max: 3, chance: 0.45 }, { itemId: 'mat_void_bones', min: 1, max: 2, chance: 0.7 }, { itemId: 'mat_void_crystal', min: 1, max: 2, chance: 0.24 }, { itemId: 'food_manta', min: 1, max: 1, chance: 0.064 }, { itemId: 'ring_bloodthirst', min: 1, max: 1, chance: 0.022 }, { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.26 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.06 },] },
  { id: 'eclipse_acolyte', name: 'Eclipse Acolyte', zoneId: 'zone_void', style: 'magic', combatLevel: 97, maxHp: 4430, attack: 118, strength: 120, defence: 114, accuracy: 282, maxHit: 290, attackIntervalMs: 2300, damageReduction: 34, goldMin: 2090, goldMax: 3800, xpReward: 2310, slayerReq: 70, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_eclipse_acolyte', drops: [{ itemId: 'mat_emerald', min: 2, max: 4, chance: 0.32 }, { itemId: 'herb_voidshade', min: 2, max: 4, chance: 0.32 }, { itemId: 'mat_void_crystal', min: 1, max: 2, chance: 0.26 }, { itemId: 'pot_void_1', min: 1, max: 1, chance: 0.1 }, { itemId: 'cape_starlight_cloak', min: 1, max: 1, chance: 0.015 }, { itemId: 'mat_refine_stone', min: 2, max: 3, chance: 0.24 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.066 }, { itemId: 'uniq_eclipse_hood', min: 1, max: 1, chance: 0.016 }] },
  { id: 'null_weaver', name: 'Null Weaver', zoneId: 'zone_void', style: 'magic', combatLevel: 104, maxHp: 5520, attack: 126, strength: 128, defence: 124, accuracy: 300, maxHit: 325, attackIntervalMs: 2400, damageReduction: 36, goldMin: 2640, goldMax: 4680, xpReward: 2860, slayerReq: 72, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_null_weaver', drops: [{ itemId: 'bar_void', min: 1, max: 2, chance: 0.26 }, { itemId: 'mat_void_crystal', min: 1, max: 3, chance: 0.3 }, { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.28 }, { itemId: 'food_leviathan', min: 1, max: 1, chance: 0.06 }, { itemId: 'amulet_chrono_locket', min: 1, max: 1, chance: 0.022 }, { itemId: 'pot_void_1', min: 1, max: 1, chance: 0.12 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.072 },] },
  // Astral Sanctum (+3)
  { id: 'dawn_valkyrie', name: 'Dawn Valkyrie', zoneId: 'zone_sanctum', style: 'ranged', combatLevel: 110, maxHp: 7380, attack: 138, strength: 142, defence: 132, accuracy: 340, maxHit: 372, attackIntervalMs: 2200, damageReduction: 38, goldMin: 3840, goldMax: 6960, xpReward: 4200, slayerReq: 85, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_dawn_valkyrie', drops: [{ itemId: 'ore_celestial', min: 1, max: 4, chance: 0.46 }, { itemId: 'mat_hide_dragon', min: 2, max: 4, chance: 0.44 }, { itemId: 'mat_void_crystal', min: 2, max: 3, chance: 0.34 }, { itemId: 'food_leviathan', min: 1, max: 1, chance: 0.068 }, { itemId: 'amulet_phoenix_ember', min: 1, max: 1, chance: 0.022 }, { itemId: 'mat_refine_stone', min: 3, max: 5, chance: 0.3 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.09 },] },
  { id: 'star_archon', name: 'Star Archon', zoneId: 'zone_sanctum', style: 'magic', combatLevel: 114, maxHp: 8130, attack: 145, strength: 148, defence: 138, accuracy: 358, maxHit: 405, attackIntervalMs: 2250, damageReduction: 40, goldMin: 4440, goldMax: 7920, xpReward: 4860, slayerReq: 86, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_star_archon', drops: [{ itemId: 'bar_celestial', min: 1, max: 2, chance: 0.24 }, { itemId: 'mat_ruby', min: 2, max: 5, chance: 0.36 }, { itemId: 'mat_void_crystal', min: 2, max: 4, chance: 0.38 }, { itemId: 'mat_refine_stone', min: 3, max: 6, chance: 0.34 }, { itemId: 'cape_starlight_cloak', min: 1, max: 1, chance: 0.02 }, { itemId: 'pot_void_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 },] },
  { id: 'celestial_colossus', name: 'Celestial Colossus', zoneId: 'zone_sanctum', style: 'melee', combatLevel: 118, maxHp: 9250, attack: 152, strength: 156, defence: 144, accuracy: 375, maxHit: 430, attackIntervalMs: 2500, damageReduction: 42, goldMin: 5280, goldMax: 9360, xpReward: 5640, slayerReq: 88, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_celestial_colossus', drops: [{ itemId: 'bar_celestial', min: 2, max: 3, chance: 0.28 }, { itemId: 'mat_astral_bones', min: 2, max: 4, chance: 0.78 }, { itemId: 'mat_void_crystal', min: 3, max: 5, chance: 0.42 }, { itemId: 'mat_refine_stone', min: 4, max: 7, chance: 0.38 }, { itemId: 'cape_hunter_trophy', min: 1, max: 1, chance: 0.022 }, { itemId: 'food_leviathan', min: 1, max: 1, chance: 0.072 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 },] },

  // Zone 7 (R1+): The Sundered Throne (7 bespoke obsidian-astral foes)
  { id: 'sundered_vanguard', name: 'Sundered Vanguard', zoneId: 'zone_sundered_throne', style: 'melee', combatLevel: 122, maxHp: 11800, attack: 162, strength: 166, defence: 154, accuracy: 400, maxHit: 465, attackIntervalMs: 2350, damageReduction: 43, goldMin: 6400, goldMax: 11200, xpReward: 6850, slayerReq: 92, hazardType: 'void', hazardDamagePct: 10, spriteKey: 'mon_sundered_vanguard', drops: [{ itemId: 'ore_celestial', min: 2, max: 5, chance: 0.48 }, { itemId: 'mat_astral_bones', min: 2, max: 4, chance: 0.78 }, { itemId: 'mat_void_crystal', min: 3, max: 5, chance: 0.44 }, { itemId: 'mat_refine_stone', min: 4, max: 8, chance: 0.42 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.1 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.002 },] },
  { id: 'obsidian_riftstalker', name: 'Obsidian Riftstalker', zoneId: 'zone_sundered_throne', style: 'ranged', combatLevel: 125, maxHp: 12900, attack: 168, strength: 172, defence: 158, accuracy: 420, maxHit: 490, attackIntervalMs: 2150, damageReduction: 44, goldMin: 6900, goldMax: 12100, xpReward: 7400, slayerReq: 92, hazardType: 'void', hazardDamagePct: 10, spriteKey: 'mon_obsidian_riftstalker', drops: [{ itemId: 'mat_hide_dragon', min: 3, max: 6, chance: 0.46 }, { itemId: 'mat_void_crystal', min: 3, max: 6, chance: 0.46 }, { itemId: 'food_leviathan', min: 1, max: 2, chance: 0.085 }, { itemId: 'mat_refine_stone', min: 4, max: 8, chance: 0.42 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.1 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.0022 }, { itemId: 'uniq_riftstalker_longbow', min: 1, max: 1, chance: 0.012 }] },
  { id: 'throne_pyromancer', name: 'Throne Pyromancer', zoneId: 'zone_sundered_throne', style: 'magic', combatLevel: 128, maxHp: 14100, attack: 174, strength: 178, defence: 162, accuracy: 438, maxHit: 515, attackIntervalMs: 2200, damageReduction: 44, goldMin: 7500, goldMax: 13200, xpReward: 8050, slayerReq: 92, hazardType: 'void', hazardDamagePct: 10, spriteKey: 'mon_throne_pyromancer', drops: [{ itemId: 'herb_voidshade', min: 3, max: 6, chance: 0.44 }, { itemId: 'pot_void_1', min: 1, max: 1, chance: 0.16 }, { itemId: 'mat_void_crystal', min: 3, max: 6, chance: 0.48 }, { itemId: 'mat_refine_stone', min: 5, max: 9, chance: 0.44 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.11 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.0025 }, { itemId: 'uniq_throne_pyrerobe', min: 1, max: 1, chance: 0.012 }] },
  { id: 'sundered_abyssdrake', name: 'Sundered Abyssdrake', zoneId: 'zone_sundered_throne', style: 'ranged', combatLevel: 131, maxHp: 15600, attack: 182, strength: 184, defence: 168, accuracy: 455, maxHit: 545, attackIntervalMs: 2150, damageReduction: 46, goldMin: 8300, goldMax: 14600, xpReward: 8900, slayerReq: 92, hazardType: 'void', hazardDamagePct: 10, spriteKey: 'mon_sundered_abyssdrake', drops: [{ itemId: 'bar_celestial', min: 2, max: 3, chance: 0.34 }, { itemId: 'mat_dragon_bones', min: 3, max: 6, chance: 0.72 }, { itemId: 'mat_void_crystal', min: 4, max: 6, chance: 0.48 }, { itemId: 'mat_refine_stone', min: 5, max: 9, chance: 0.44 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.11 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.0028 },] },
  { id: 'cataclysm_juggernaut', name: 'Cataclysm Juggernaut', zoneId: 'zone_sundered_throne', style: 'melee', combatLevel: 134, maxHp: 17400, attack: 188, strength: 194, defence: 176, accuracy: 472, maxHit: 575, attackIntervalMs: 2450, damageReduction: 48, goldMin: 9100, goldMax: 16200, xpReward: 9800, slayerReq: 92, hazardType: 'void', hazardDamagePct: 10, spriteKey: 'mon_cataclysm_juggernaut', drops: [{ itemId: 'bar_celestial', min: 2, max: 4, chance: 0.38 }, { itemId: 'mat_astral_bones', min: 3, max: 5, chance: 0.8 }, { itemId: 'mat_void_crystal', min: 4, max: 7, chance: 0.5 }, { itemId: 'mat_refine_stone', min: 5, max: 10, chance: 0.46 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.12 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.003 },] },
  { id: 'eclipse_inquisitor', name: 'Eclipse Inquisitor', zoneId: 'zone_sundered_throne', style: 'magic', combatLevel: 137, maxHp: 19200, attack: 196, strength: 202, defence: 182, accuracy: 492, maxHit: 605, attackIntervalMs: 2200, damageReduction: 48, goldMin: 10200, goldMax: 18000, xpReward: 10900, slayerReq: 92, hazardType: 'void', hazardDamagePct: 10, spriteKey: 'mon_eclipse_inquisitor', drops: [{ itemId: 'bar_celestial', min: 3, max: 4, chance: 0.4 }, { itemId: 'mat_void_crystal', min: 4, max: 8, chance: 0.52 }, { itemId: 'pot_void_1', min: 1, max: 2, chance: 0.18 }, { itemId: 'mat_refine_stone', min: 6, max: 11, chance: 0.48 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.12 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.0032 },] },
  { id: 'throne_archon', name: 'Throne Archon', zoneId: 'zone_sundered_throne', style: 'melee', combatLevel: 140, maxHp: 22500, attack: 208, strength: 214, defence: 190, accuracy: 515, maxHit: 645, attackIntervalMs: 2300, damageReduction: 50, goldMin: 12000, goldMax: 21500, xpReward: 12500, slayerReq: 92, hazardType: 'void', hazardDamagePct: 10, spriteKey: 'mon_throne_archon', drops: [{ itemId: 'bar_celestial', min: 3, max: 5, chance: 0.45 }, { itemId: 'mat_astral_bones', min: 3, max: 6, chance: 0.85 }, { itemId: 'mat_void_crystal', min: 5, max: 8, chance: 0.56 }, { itemId: 'mat_refine_stone', min: 6, max: 12, chance: 0.5 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.12 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.0035 },] },

  // Zone 8 (R3+): The Abyssal Crucible (7 endgame molten-void titans)
  { id: 'crucible_sentinel', name: 'Crucible Sentinel', zoneId: 'zone_abyssal_crucible', style: 'melee', combatLevel: 145, maxHp: 30000, attack: 222, strength: 230, defence: 205, accuracy: 555, maxHit: 695, attackIntervalMs: 2350, damageReduction: 50, goldMin: 15500, goldMax: 27500, xpReward: 16500, slayerReq: 96, hazardType: 'void', hazardDamagePct: 11, spriteKey: 'mon_crucible_sentinel', drops: [{ itemId: 'ore_celestial', min: 3, max: 6, chance: 0.52 }, { itemId: 'mat_astral_bones', min: 3, max: 6, chance: 0.82 }, { itemId: 'mat_void_crystal', min: 5, max: 9, chance: 0.56 }, { itemId: 'mat_refine_stone', min: 7, max: 13, chance: 0.52 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.13 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.004 },] },
  { id: 'abyssal_arbalest', name: 'Abyssal Arbalest', zoneId: 'zone_abyssal_crucible', style: 'ranged', combatLevel: 150, maxHp: 35500, attack: 234, strength: 240, defence: 212, accuracy: 585, maxHit: 740, attackIntervalMs: 2100, damageReduction: 50, goldMin: 18000, goldMax: 32000, xpReward: 19200, slayerReq: 96, hazardType: 'void', hazardDamagePct: 11, spriteKey: 'mon_abyssal_arbalest', drops: [{ itemId: 'mat_hide_dragon', min: 4, max: 7, chance: 0.5 }, { itemId: 'mat_void_crystal', min: 6, max: 10, chance: 0.58 }, { itemId: 'food_leviathan', min: 1, max: 2, chance: 0.11 }, { itemId: 'mat_refine_stone', min: 8, max: 14, chance: 0.54 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.13 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.0042 },] },
  { id: 'voidfire_archmage', name: 'Voidfire Archmage', zoneId: 'zone_abyssal_crucible', style: 'magic', combatLevel: 155, maxHp: 42000, attack: 248, strength: 254, defence: 220, accuracy: 615, maxHit: 790, attackIntervalMs: 2180, damageReduction: 51, goldMin: 21000, goldMax: 37000, xpReward: 22500, slayerReq: 96, hazardType: 'void', hazardDamagePct: 11, spriteKey: 'mon_voidfire_archmage', drops: [{ itemId: 'herb_voidshade', min: 4, max: 8, chance: 0.48 }, { itemId: 'pot_void_1', min: 1, max: 2, chance: 0.2 }, { itemId: 'mat_void_crystal', min: 6, max: 11, chance: 0.6 }, { itemId: 'mat_refine_stone', min: 8, max: 15, chance: 0.55 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.14 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.0045 }, { itemId: 'uniq_voidfire_staff', min: 1, max: 1, chance: 0.0105 }] },
  { id: 'cinder_leviathan', name: 'Cinder Leviathan', zoneId: 'zone_abyssal_crucible', style: 'ranged', combatLevel: 160, maxHp: 49500, attack: 262, strength: 268, defence: 232, accuracy: 648, maxHit: 840, attackIntervalMs: 2150, damageReduction: 52, goldMin: 24500, goldMax: 43000, xpReward: 26400, slayerReq: 96, hazardType: 'void', hazardDamagePct: 11, spriteKey: 'mon_cinder_leviathan', drops: [{ itemId: 'bar_celestial', min: 3, max: 6, chance: 0.46 }, { itemId: 'mat_dragon_bones', min: 4, max: 8, chance: 0.8 }, { itemId: 'mat_void_crystal', min: 7, max: 12, chance: 0.62 }, { itemId: 'mat_refine_stone', min: 9, max: 16, chance: 0.56 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.14 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.0048 },] },
  { id: 'obsidian_colossus', name: 'Obsidian Colossus', zoneId: 'zone_abyssal_crucible', style: 'melee', combatLevel: 165, maxHp: 58000, attack: 276, strength: 284, defence: 246, accuracy: 680, maxHit: 895, attackIntervalMs: 2420, damageReduction: 54, goldMin: 28500, goldMax: 50000, xpReward: 31000, slayerReq: 96, hazardType: 'void', hazardDamagePct: 11, spriteKey: 'mon_obsidian_colossus', drops: [{ itemId: 'bar_celestial', min: 4, max: 7, chance: 0.5 }, { itemId: 'mat_astral_bones', min: 4, max: 8, chance: 0.84 }, { itemId: 'mat_void_crystal', min: 8, max: 13, chance: 0.64 }, { itemId: 'mat_refine_stone', min: 10, max: 18, chance: 0.58 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.15 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.0052 },] },
  { id: 'eclipse_seraph', name: 'Eclipse Seraph', zoneId: 'zone_abyssal_crucible', style: 'magic', combatLevel: 170, maxHp: 66500, attack: 292, strength: 298, defence: 258, accuracy: 718, maxHit: 950, attackIntervalMs: 2150, damageReduction: 54, goldMin: 33500, goldMax: 58000, xpReward: 36500, slayerReq: 96, hazardType: 'void', hazardDamagePct: 11, spriteKey: 'mon_eclipse_seraph', drops: [{ itemId: 'bar_celestial', min: 4, max: 8, chance: 0.54 }, { itemId: 'pot_void_1', min: 1, max: 3, chance: 0.24 }, { itemId: 'mat_void_crystal', min: 9, max: 14, chance: 0.66 }, { itemId: 'mat_refine_stone', min: 11, max: 20, chance: 0.6 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.15 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.0055 }, { itemId: 'uniq_seraph_aegis', min: 1, max: 1, chance: 0.01 }] },
  { id: 'eternity_devourer', name: 'Eternity Devourer', zoneId: 'zone_abyssal_crucible', style: 'melee', combatLevel: 175, maxHp: 78000, attack: 310, strength: 318, defence: 274, accuracy: 755, maxHit: 1015, attackIntervalMs: 2250, damageReduction: 56, goldMin: 40000, goldMax: 70000, xpReward: 44000, slayerReq: 96, hazardType: 'void', hazardDamagePct: 11, spriteKey: 'mon_eternity_devourer', drops: [{ itemId: 'bar_celestial', min: 5, max: 9, chance: 0.58 }, { itemId: 'mat_astral_bones', min: 5, max: 9, chance: 0.88 }, { itemId: 'mat_void_crystal', min: 10, max: 16, chance: 0.7 }, { itemId: 'mat_refine_stone', min: 12, max: 22, chance: 0.62 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.16 }, { itemId: 'egg_astral', min: 1, max: 1, chance: 0.006 },] },

  // ============ MYTHIC WORLD BOSSES (2-Phase! 6 Total!) ============
  {
    id: 'boss_kaelith', name: 'Kaelith, Plague Sovereign', phaseTwoName: 'Kaelith, Blight Unbound', phaseTwoEnrageMult: 1.2,
    zoneId: 'zone_woods', style: 'magic', combatLevel: 38, isBoss: true,
    maxHp: 3600, attack: 42, strength: 40, defence: 36, accuracy: 96, maxHit: 78, attackIntervalMs: 2450, damageReduction: 15,
    goldMin: 2000, goldMax: 3625, xpReward: 1375, spriteKey: 'boss_kaelith',
    special: { name: 'Spore Tempest', intervalAttacks: 4, damageMultiplier: 1.4, healSelfPct: 4, telegraph: 'Kaelith erupts in toxic emerald spores!' },
    drops: [
      { itemId: 'chest_crypt', min: 1, max: 2, chance: 1.0 },
      { itemId: 'herb_bloodroot', min: 4, max: 8, chance: 0.7 },
      { itemId: 'mat_refine_stone', min: 1, max: 3, chance: 0.65 },
      { itemId: 'pot_combat_1', min: 1, max: 2, chance: 0.4 },
      { itemId: 'mat_emerald', min: 2, max: 4, chance: 0.5 },
      { itemId: 'emerald_ring', min: 1, max: 1, chance: 0.12 },
      { itemId: 'uniq_plague_scepter', min: 1, max: 1, chance: 0.14 },
    ],
  },
  {
    id: 'boss_vorgath', name: 'Vorgath, Magma Colossus', phaseTwoName: 'Vorgath, Core Meltdown', phaseTwoEnrageMult: 1.25,
    zoneId: 'zone_citadel', style: 'melee', combatLevel: 72, isBoss: true,
    maxHp: 12500, attack: 86, strength: 92, defence: 78, accuracy: 205, maxHit: 230, attackIntervalMs: 2650, damageReduction: 27,
    goldMin: 6000, goldMax: 10500, xpReward: 4000, spriteKey: 'boss_vorgath',
    special: { name: 'Caldera Slam', intervalAttacks: 4, damageMultiplier: 1.5, bypassDrPct: 15, telegraph: 'Vorgath superheats his molten fists!' },
    drops: [
      { itemId: 'chest_ashen', min: 1, max: 2, chance: 1.0 },
      { itemId: 'bar_dragonite', min: 3, max: 7, chance: 0.75 },
      { itemId: 'bar_obsidian', min: 2, max: 5, chance: 0.55 },
      { itemId: 'mat_refine_stone', min: 2, max: 5, chance: 0.85 },
      { itemId: 'mat_ruby', min: 2, max: 4, chance: 0.55 },
      { itemId: 'dragonite_sword', min: 1, max: 1, chance: 0.12 },
      { itemId: 'uniq_vorgath_maul', min: 1, max: 1, chance: 0.11 },
    ],
  },
  {
    id: 'boss_morvane', name: 'Morvane, Ashen King', phaseTwoName: 'Morvane, Crown of Cinders', phaseTwoEnrageMult: 1.25,
    zoneId: 'zone_citadel', style: 'melee', combatLevel: 92, isBoss: true,
    maxHp: 21250, attack: 110, strength: 112, defence: 96, accuracy: 265, maxHit: 336, attackIntervalMs: 2500, damageReduction: 32,
    goldMin: 10625, goldMax: 18125, xpReward: 6875, spriteKey: 'boss_morvane',
    special: { name: 'Cinder Cleave', intervalAttacks: 4, damageMultiplier: 1.55, bypassDrPct: 20, telegraph: 'Morvane raises his blazing greatsword!' },
    drops: [
      { itemId: 'chest_ashen', min: 2, max: 3, chance: 1.0 },
      { itemId: 'mat_refine_stone', min: 3, max: 6, chance: 0.9 },
      { itemId: 'bar_obsidian', min: 3, max: 6, chance: 0.7 },
      { itemId: 'obsidian_sword', min: 1, max: 1, chance: 0.14 },
      { itemId: 'obsidian_body', min: 1, max: 1, chance: 0.12 },
      { itemId: 'obsidian_shield', min: 1, max: 1, chance: 0.12 },
      { itemId: 'uniq_crown_of_cinders', min: 1, max: 1, chance: 0.12 },
      { itemId: 'uniq_morvane_claymore', min: 1, max: 1, chance: 0.04 },
    ],
  },
  {
    id: 'boss_serath', name: 'Serath, Abyssal Queen', phaseTwoName: 'Serath, Tide of Ruin', phaseTwoEnrageMult: 1.3,
    zoneId: 'zone_crypts', style: 'magic', combatLevel: 105, isBoss: true,
    maxHp: 39600, attack: 126, strength: 128, defence: 114, accuracy: 315, maxHit: 440, attackIntervalMs: 2350, damageReduction: 36,
    goldMin: 20000, goldMax: 32500, xpReward: 11875, spriteKey: 'boss_serath',
    special: { name: 'Abyssal Maelstrom', intervalAttacks: 4, damageMultiplier: 1.65, healSelfPct: 6, bypassDrPct: 20, telegraph: 'Serath summons a drowning vortex!' },
    drops: [
      { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 },
      { itemId: 'mat_void_crystal', min: 2, max: 4, chance: 0.85 },
      { itemId: 'food_leviathan', min: 1, max: 1, chance: 0.13 },
      { itemId: 'astral_staff', min: 1, max: 1, chance: 0.14 },
      { itemId: 'shadow_bow', min: 1, max: 1, chance: 0.14 },
      { itemId: 'void_amulet', min: 1, max: 1, chance: 0.08 },
      { itemId: 'uniq_drowned_mantle', min: 1, max: 1, chance: 0.1 },
      { itemId: 'uniq_serath_arbalest', min: 1, max: 1, chance: 0.04 },
    ],
  },
  {
    id: 'boss_azhurak', name: 'Azhurak, Void Sovereign', phaseTwoName: 'Azhurak, Eclipse Unbound', phaseTwoEnrageMult: 1.35,
    zoneId: 'zone_void', style: 'magic', combatLevel: 120, isBoss: true,
    maxHp: 79800, attack: 148, strength: 152, defence: 135, accuracy: 375, maxHit: 600, attackIntervalMs: 2200, damageReduction: 42,
    goldMin: 43750, goldMax: 72500, xpReward: 23125, spriteKey: 'boss_azhurak',
    special: { name: 'Shatter Reality', intervalAttacks: 3, damageMultiplier: 1.75, bypassDrPct: 25, telegraph: 'Azhurak tears open the eclipsed sky!' },
    drops: [
      { itemId: 'chest_void', min: 2, max: 4, chance: 1.0 },
      { itemId: 'mat_void_crystal', min: 4, max: 8, chance: 1.0 },
      { itemId: 'bar_void', min: 2, max: 5, chance: 0.75 },
      { itemId: 'void_greatsword', min: 1, max: 1, chance: 0.12 },
      { itemId: 'void_bow', min: 1, max: 1, chance: 0.12 },
      { itemId: 'sovereign_staff', min: 1, max: 1, chance: 0.12 },
      { itemId: 'void_body', min: 1, max: 1, chance: 0.1 },
      { itemId: 'uniq_eclipse_signet', min: 1, max: 1, chance: 0.08 },
      { itemId: 'uniq_azhurak_wand', min: 1, max: 1, chance: 0.035 },
    ],
  },
  {
    id: 'boss_solarys', name: 'Solarys, Crowned Seraph', phaseTwoName: 'Solarys, Dawn Supernova', phaseTwoEnrageMult: 1.35,
    zoneId: 'zone_sanctum', style: 'magic', combatLevel: 132, isBoss: true,
    maxHp: 136000, attack: 165, strength: 170, defence: 152, accuracy: 420, maxHit: 685, attackIntervalMs: 2100, damageReduction: 46,
    goldMin: 68750, goldMax: 118750, xpReward: 36250, spriteKey: 'boss_solarys',
    special: { name: 'Solar Judgment', intervalAttacks: 3, damageMultiplier: 1.7, bypassDrPct: 25, healSelfPct: 4, telegraph: 'Solarys calls down a blinding pillar of dawn!' },
    drops: [
      { itemId: 'chest_void', min: 3, max: 6, chance: 1.0 },
      { itemId: 'bar_celestial', min: 3, max: 6, chance: 0.85 },
      { itemId: 'mat_void_crystal', min: 6, max: 12, chance: 1.0 },
      { itemId: 'mat_refine_stone', min: 6, max: 10, chance: 0.9 },
      { itemId: 'celestial_blade', min: 1, max: 1, chance: 0.09 },
      { itemId: 'celestial_body', min: 1, max: 1, chance: 0.08 },
      { itemId: 'ring_celestial_halo', min: 1, max: 1, chance: 0.1 },
      { itemId: 'uniq_seraph_crown', min: 1, max: 1, chance: 0.08 },
      { itemId: 'uniq_solarys_grimoire', min: 1, max: 1, chance: 0.035 },
    ],
  },
  // 3 Apex Style-Set World Bosses (Ultra-Rare Boss Sets + Weapons)
  {
    id: 'boss_kaelor', name: 'Kaelor, Doomblade Titan', phaseTwoName: 'Kaelor, Bloodforged Colossus', phaseTwoEnrageMult: 1.35,
    zoneId: 'zone_sanctum', style: 'melee', combatLevel: 140, isBoss: true,
    maxHp: 193600, attack: 178, strength: 186, defence: 162, accuracy: 455, maxHit: 760, attackIntervalMs: 2150, damageReduction: 50,
    goldMin: 90000, goldMax: 150000, xpReward: 47500, spriteKey: 'boss_kaelor',
    special: { name: 'Doomblade Execution', intervalAttacks: 3, damageMultiplier: 1.75, bypassDrPct: 25, telegraph: 'Kaelor raises the blazing Doomblade!' },
    drops: [
      { itemId: 'chest_void', min: 4, max: 7, chance: 1.0 },
      { itemId: 'mat_void_crystal', min: 6, max: 14, chance: 1.0 },
      { itemId: 'mat_refine_stone', min: 6, max: 12, chance: 0.9 },
      { itemId: 'doomblade_sword', min: 1, max: 1, chance: 0.045 },
      { itemId: 'doomblade_helm', min: 1, max: 1, chance: 0.055 },
      { itemId: 'doomblade_body', min: 1, max: 1, chance: 0.05 },
      { itemId: 'doomblade_legs', min: 1, max: 1, chance: 0.055 },
      { itemId: 'doomblade_shield', min: 1, max: 1, chance: 0.055 },
    ],
  },
  {
    id: 'boss_veyla', name: 'Veyla, Tempest Empress', phaseTwoName: 'Veyla, Hurricane Phantom', phaseTwoEnrageMult: 1.35,
    zoneId: 'zone_sanctum', style: 'ranged', combatLevel: 140, isBoss: true,
    maxHp: 180400, attack: 182, strength: 180, defence: 155, accuracy: 470, maxHit: 735, attackIntervalMs: 1950, damageReduction: 46,
    goldMin: 90000, goldMax: 150000, xpReward: 47500, spriteKey: 'boss_veyla',
    special: { name: 'Stormrend Barrage', intervalAttacks: 3, damageMultiplier: 1.7, bypassDrPct: 20, telegraph: 'Veyla draws a sky-shattering tempest arrow!' },
    drops: [
      { itemId: 'chest_void', min: 4, max: 7, chance: 1.0 },
      { itemId: 'mat_void_crystal', min: 6, max: 14, chance: 1.0 },
      { itemId: 'mat_refine_stone', min: 6, max: 12, chance: 0.9 },
      { itemId: 'stormrend_bow', min: 1, max: 1, chance: 0.045 },
      { itemId: 'stormrend_helm', min: 1, max: 1, chance: 0.055 },
      { itemId: 'stormrend_body', min: 1, max: 1, chance: 0.05 },
      { itemId: 'stormrend_legs', min: 1, max: 1, chance: 0.055 },
      { itemId: 'stormrend_amulet', min: 1, max: 1, chance: 0.055 },
    ],
  },
  {
    id: 'boss_thalor', name: 'Thalor, Architect of Stars', phaseTwoName: 'Thalor, Supernova Eternal', phaseTwoEnrageMult: 1.38,
    zoneId: 'zone_sanctum', style: 'magic', combatLevel: 142, isBoss: true,
    maxHp: 206800, attack: 188, strength: 188, defence: 165, accuracy: 485, maxHit: 786, attackIntervalMs: 2050, damageReduction: 50,
    goldMin: 97500, goldMax: 165000, xpReward: 52500, spriteKey: 'boss_thalor',
    special: { name: 'Constellation Collapse', intervalAttacks: 3, damageMultiplier: 1.8, bypassDrPct: 25, healSelfPct: 3, telegraph: 'Thalor collapses the stars overhead!' },
    drops: [
      { itemId: 'chest_void', min: 4, max: 8, chance: 1.0 },
      { itemId: 'mat_void_crystal', min: 7, max: 16, chance: 1.0 },
      { itemId: 'mat_refine_stone', min: 7, max: 14, chance: 0.9 },
      { itemId: 'eternity_staff', min: 1, max: 1, chance: 0.045 },
      { itemId: 'eternity_helm', min: 1, max: 1, chance: 0.055 },
      { itemId: 'eternity_body', min: 1, max: 1, chance: 0.05 },
      { itemId: 'eternity_legs', min: 1, max: 1, chance: 0.055 },
      { itemId: 'eternity_ring', min: 1, max: 1, chance: 0.055 },
    ],
  },

  // ============ v2.1.0-beta EXPANDED ZONE MONSTERS (+12, 2 per zone!) ============
  { id: 'alpha_stag', name: 'Blighted Stag', zoneId: 'zone_woods', style: 'melee', combatLevel: 12, maxHp: 132, attack: 15, strength: 14, defence: 11, accuracy: 36, maxHit: 18, attackIntervalMs: 2250, damageReduction: 3, goldMin: 28, goldMax: 60, xpReward: 48, spriteKey: 'mon_alpha_stag', drops: [{ itemId: 'mat_bones', min: 1, max: 2, chance: 0.78 }, { itemId: 'mat_hide_soft', min: 1, max: 3, chance: 0.52 }, { itemId: 'herb_moonleaf', min: 1, max: 2, chance: 0.4 }, { itemId: 'log_oak', min: 2, max: 4, chance: 0.34 }, { itemId: 'food_trout', min: 1, max: 1, chance: 0.06 }, { itemId: 'chest_wood', min: 1, max: 1, chance: 0.042 },] },
  { id: 'mire_hag', name: 'Bog Hag', zoneId: 'zone_woods', style: 'magic', combatLevel: 18, maxHp: 192, attack: 20, strength: 19, defence: 15, accuracy: 46, maxHit: 26, attackIntervalMs: 2450, damageReduction: 5, goldMin: 46, goldMax: 96, xpReward: 74, spriteKey: 'mon_mire_hag', drops: [{ itemId: 'herb_moonleaf', min: 2, max: 4, chance: 0.55 }, { itemId: 'herb_bloodroot', min: 1, max: 2, chance: 0.32 }, { itemId: 'seed_moonleaf', min: 1, max: 2, chance: 0.25 }, { itemId: 'pot_gather_1', min: 1, max: 1, chance: 0.1 }, { itemId: 'food_trout', min: 1, max: 1, chance: 0.06 }, { itemId: 'chest_wood', min: 1, max: 1, chance: 0.054 }, { itemId: 'uniq_mire_lantern', min: 1, max: 1, chance: 0.03 }] },
  { id: 'bone_colossus', name: 'Ossuary Brute', zoneId: 'zone_crypts', style: 'melee', combatLevel: 35, maxHp: 465, attack: 42, strength: 44, defence: 40, accuracy: 92, maxHit: 62, attackIntervalMs: 2650, damageReduction: 15, goldMin: 140, goldMax: 270, xpReward: 205, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_bone_colossus', drops: [{ itemId: 'mat_crypt_bones', min: 3, max: 6, chance: 0.88 }, { itemId: 'bar_steel', min: 1, max: 3, chance: 0.36 }, { itemId: 'bar_mithril', min: 1, max: 2, chance: 0.26 }, { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.14 }, { itemId: 'food_salmon', min: 1, max: 1, chance: 0.06 }, { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.054 }, { itemId: 'uniq_ossuary_plate', min: 1, max: 1, chance: 0.028 }] },
  { id: 'banshee_cantor', name: 'Weeping Banshee', zoneId: 'zone_crypts', style: 'magic', combatLevel: 42, maxHp: 560, attack: 48, strength: 46, defence: 38, accuracy: 108, maxHit: 74, attackIntervalMs: 2250, damageReduction: 13, goldMin: 185, goldMax: 345, xpReward: 260, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_banshee_cantor', drops: [{ itemId: 'herb_frostbloom', min: 1, max: 3, chance: 0.34 }, { itemId: 'mat_emerald', min: 1, max: 2, chance: 0.22 }, { itemId: 'mat_crypt_bones', min: 2, max: 4, chance: 0.78 }, { itemId: 'pot_xp_1', min: 1, max: 1, chance: 0.12 }, { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.12 }, { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.06 },] },
  { id: 'pyre_executioner', name: 'Pyre Executioner', zoneId: 'zone_citadel', style: 'melee', combatLevel: 64, maxHp: 1340, attack: 74, strength: 78, defence: 68, accuracy: 174, maxHit: 144, attackIntervalMs: 2450, damageReduction: 23, goldMin: 520, goldMax: 960, xpReward: 690, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_pyre_executioner', drops: [{ itemId: 'bar_runite', min: 1, max: 3, chance: 0.38 }, { itemId: 'ore_obsidian', min: 1, max: 3, chance: 0.36 }, { itemId: 'mat_ruby', min: 1, max: 2, chance: 0.26 }, { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.22 }, { itemId: 'food_ironfin', min: 1, max: 1, chance: 0.064 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.06 },] },
  { id: 'cinder_archer', name: 'Ashbow Marksman', zoneId: 'zone_citadel', style: 'ranged', combatLevel: 66, maxHp: 1290, attack: 76, strength: 74, defence: 60, accuracy: 184, maxHit: 148, attackIntervalMs: 2150, damageReduction: 19, goldMin: 550, goldMax: 1010, xpReward: 720, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_cinder_archer', drops: [{ itemId: 'log_ashen', min: 2, max: 5, chance: 0.38 }, { itemId: 'mat_hide_shadow', min: 1, max: 3, chance: 0.4 }, { itemId: 'mat_ruby', min: 1, max: 2, chance: 0.24 }, { itemId: 'pot_combat_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.2 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.066 },] },
  { id: 'glacier_drake', name: 'Glacier Drake', zoneId: 'zone_drake_ridge', style: 'ranged', combatLevel: 80, maxHp: 2580, attack: 96, strength: 98, defence: 90, accuracy: 235, maxHit: 222, attackIntervalMs: 2300, damageReduction: 27, goldMin: 980, goldMax: 1820, xpReward: 1260, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_glacier_drake', drops: [{ itemId: 'mat_dragon_bones', min: 2, max: 5, chance: 0.8 }, { itemId: 'mat_hide_dragon', min: 2, max: 3, chance: 0.48 }, { itemId: 'herb_frostbloom', min: 2, max: 4, chance: 0.38 }, { itemId: 'food_manta', min: 1, max: 1, chance: 0.064 }, { itemId: 'mat_refine_stone', min: 2, max: 3, chance: 0.24 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.036 },] },
  { id: 'dread_valkyr', name: 'Dreadbone Knight', zoneId: 'zone_drake_ridge', style: 'melee', combatLevel: 88, maxHp: 2950, attack: 106, strength: 110, defence: 102, accuracy: 248, maxHit: 248, attackIntervalMs: 2400, damageReduction: 32, goldMin: 1220, goldMax: 2240, xpReward: 1520, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_dread_valkyr', drops: [{ itemId: 'bar_obsidian', min: 2, max: 4, chance: 0.42 }, { itemId: 'mat_dragon_bones', min: 2, max: 5, chance: 0.78 }, { itemId: 'mat_void_crystal', min: 1, max: 2, chance: 0.16 }, { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.28 }, { itemId: 'pot_dr_1', min: 1, max: 1, chance: 0.12 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.048 },] },
  { id: 'void_reaver', name: 'Void Reaver', zoneId: 'zone_void', style: 'melee', combatLevel: 100, maxHp: 4950, attack: 128, strength: 134, defence: 120, accuracy: 306, maxHit: 342, attackIntervalMs: 2100, damageReduction: 36, goldMin: 2450, goldMax: 4380, xpReward: 2720, slayerReq: 72, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_void_reaver', drops: [{ itemId: 'ore_void', min: 2, max: 4, chance: 0.48 }, { itemId: 'bar_void', min: 1, max: 2, chance: 0.26 }, { itemId: 'mat_void_crystal', min: 2, max: 3, chance: 0.32 }, { itemId: 'mat_void_bones', min: 2, max: 3, chance: 0.74 }, { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.28 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.072 },] },
  { id: 'nebula_watcher', name: 'Nebula Eye', zoneId: 'zone_void', style: 'magic', combatLevel: 106, maxHp: 5650, attack: 134, strength: 136, defence: 126, accuracy: 325, maxHit: 365, attackIntervalMs: 2250, damageReduction: 38, goldMin: 2800, goldMax: 4950, xpReward: 3080, slayerReq: 74, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_nebula_watcher', drops: [{ itemId: 'bar_void', min: 1, max: 3, chance: 0.3 }, { itemId: 'herb_voidshade', min: 2, max: 4, chance: 0.36 }, { itemId: 'mat_void_crystal', min: 2, max: 4, chance: 0.34 }, { itemId: 'pot_void_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'mat_refine_stone', min: 3, max: 5, chance: 0.3 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.084 },] },
  { id: 'solar_paladin', name: 'Solar Justicar', zoneId: 'zone_sanctum', style: 'melee', combatLevel: 120, maxHp: 9850, attack: 158, strength: 164, defence: 148, accuracy: 392, maxHit: 465, attackIntervalMs: 2300, damageReduction: 42, goldMin: 5600, goldMax: 9900, xpReward: 6050, slayerReq: 88, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_solar_paladin', drops: [{ itemId: 'ore_celestial', min: 2, max: 5, chance: 0.52 }, { itemId: 'bar_celestial', min: 2, max: 3, chance: 0.28 }, { itemId: 'mat_void_crystal', min: 3, max: 5, chance: 0.44 }, { itemId: 'mat_refine_stone', min: 4, max: 7, chance: 0.38 }, { itemId: 'food_leviathan', min: 1, max: 1, chance: 0.072 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 },] },
  { id: 'aether_phoenix', name: 'Aether Phoenix', zoneId: 'zone_sanctum', style: 'magic', combatLevel: 124, maxHp: 10900, attack: 166, strength: 168, defence: 152, accuracy: 410, maxHit: 495, attackIntervalMs: 2150, damageReduction: 42, goldMin: 6400, goldMax: 11200, xpReward: 6850, slayerReq: 90, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_aether_phoenix', drops: [{ itemId: 'bar_celestial', min: 2, max: 4, chance: 0.32 }, { itemId: 'mat_void_crystal', min: 3, max: 6, chance: 0.48 }, { itemId: 'mat_ruby', min: 3, max: 6, chance: 0.42 }, { itemId: 'pot_void_1', min: 1, max: 2, chance: 0.16 }, { itemId: 'mat_refine_stone', min: 4, max: 8, chance: 0.42 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 },] },

  // ============ v2.4 EXPANSION — 33 NEW MONSTERS (88 NON-BOSS + 12 BOSSES = 100 ENEMIES!) ============
  // Whispering Woods (+5)
  { id: 'mossback_beetle', name: 'Mossback Beetle', zoneId: 'zone_woods', style: 'melee', combatLevel: 4, maxHp: 58, attack: 7, strength: 6, defence: 6, accuracy: 20, maxHit: 8, attackIntervalMs: 2500, damageReduction: 2, goldMin: 10, goldMax: 24, xpReward: 22, spriteKey: 'mon_mossback_beetle', drops: [{ itemId: 'mat_bones', min: 1, max: 2, chance: 0.7 }, { itemId: 'ore_bronze', min: 1, max: 2, chance: 0.3 }, { itemId: 'herb_moonleaf', min: 1, max: 2, chance: 0.35 }, { itemId: 'log_oak', min: 1, max: 3, chance: 0.3 }, { itemId: 'food_minnow', min: 1, max: 1, chance: 0.05 }, { itemId: 'chest_wood', min: 1, max: 1, chance: 0.024 },] },
  { id: 'bracken_stalker', name: 'Bracken Stalker', zoneId: 'zone_woods', style: 'ranged', combatLevel: 8, maxHp: 88, attack: 11, strength: 10, defence: 7, accuracy: 28, maxHit: 13, attackIntervalMs: 2150, damageReduction: 1, goldMin: 18, goldMax: 38, xpReward: 34, spriteKey: 'mon_bracken_stalker', drops: [{ itemId: 'log_oak', min: 2, max: 4, chance: 0.42 }, { itemId: 'mat_hide_soft', min: 1, max: 2, chance: 0.48 }, { itemId: 'seed_turnip', min: 1, max: 2, chance: 0.25 }, { itemId: 'ore_iron', min: 1, max: 2, chance: 0.22 }, { itemId: 'food_minnow', min: 1, max: 1, chance: 0.05 }, { itemId: 'chest_wood', min: 1, max: 1, chance: 0.03 }, { itemId: 'uniq_bracken_chaps', min: 1, max: 1, chance: 0.024 }] },
  { id: 'bog_toadstool', name: 'Bog Toadstool', zoneId: 'zone_woods', style: 'magic', combatLevel: 12, maxHp: 126, attack: 15, strength: 14, defence: 10, accuracy: 35, maxHit: 18, attackIntervalMs: 2400, damageReduction: 2, goldMin: 26, goldMax: 58, xpReward: 47, spriteKey: 'mon_bog_toadstool', drops: [{ itemId: 'herb_moonleaf', min: 2, max: 3, chance: 0.55 }, { itemId: 'seed_moonleaf', min: 1, max: 2, chance: 0.28 }, { itemId: 'herb_bloodroot', min: 1, max: 2, chance: 0.26 }, { itemId: 'pot_gather_1', min: 1, max: 1, chance: 0.08 }, { itemId: 'food_trout', min: 1, max: 1, chance: 0.05 }, { itemId: 'chest_wood', min: 1, max: 1, chance: 0.036 },] },
  { id: 'gnarled_treant', name: 'Gnarled Treant', zoneId: 'zone_woods', style: 'melee', combatLevel: 17, maxHp: 196, attack: 20, strength: 21, defence: 18, accuracy: 44, maxHit: 25, attackIntervalMs: 2700, damageReduction: 6, goldMin: 44, goldMax: 90, xpReward: 70, spriteKey: 'mon_gnarled_treant', drops: [{ itemId: 'log_yew', min: 2, max: 4, chance: 0.45 }, { itemId: 'seed_sunberry', min: 1, max: 1, chance: 0.22 }, { itemId: 'bar_iron', min: 1, max: 2, chance: 0.28 }, { itemId: 'mat_emerald', min: 1, max: 1, chance: 0.12 }, { itemId: 'food_trout', min: 1, max: 1, chance: 0.06 }, { itemId: 'chest_wood', min: 1, max: 1, chance: 0.045 },] },
  { id: 'sylvan_wisp', name: 'Sylvan Wisp', zoneId: 'zone_woods', style: 'magic', combatLevel: 22, maxHp: 235, attack: 25, strength: 24, defence: 20, accuracy: 54, maxHit: 32, attackIntervalMs: 2250, damageReduction: 6, goldMin: 58, goldMax: 118, xpReward: 90, spriteKey: 'mon_sylvan_wisp', drops: [{ itemId: 'herb_bloodroot', min: 1, max: 3, chance: 0.4 }, { itemId: 'mat_emerald', min: 1, max: 1, chance: 0.18 }, { itemId: 'pot_xp_1', min: 1, max: 1, chance: 0.12 }, { itemId: 'bar_steel', min: 1, max: 2, chance: 0.22 }, { itemId: 'seed_sunberry', min: 1, max: 2, chance: 0.2 }, { itemId: 'chest_wood', min: 1, max: 1, chance: 0.054 },] },
  // Sunken Bone Crypts (+5)
  { id: 'crypt_rat_swarm', name: 'Crypt Rat Swarm', zoneId: 'zone_crypts', style: 'melee', combatLevel: 26, maxHp: 295, attack: 30, strength: 30, defence: 24, accuracy: 66, maxHit: 40, attackIntervalMs: 2000, damageReduction: 8, goldMin: 80, goldMax: 155, xpReward: 122, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_crypt_rat_swarm', drops: [{ itemId: 'mat_crypt_bones', min: 2, max: 4, chance: 0.85 }, { itemId: 'mat_hide_soft', min: 1, max: 3, chance: 0.4 }, { itemId: 'ore_mithril', min: 1, max: 2, chance: 0.3 }, { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.09 }, { itemId: 'food_salmon', min: 1, max: 1, chance: 0.05 }, { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.036 },] },
  { id: 'grave_robber', name: 'Grave Robber', zoneId: 'zone_crypts', style: 'ranged', combatLevel: 38, maxHp: 495, attack: 44, strength: 45, defence: 34, accuracy: 96, maxHit: 66, attackIntervalMs: 2150, damageReduction: 12, goldMin: 162, goldMax: 305, xpReward: 225, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_grave_robber', drops: [{ itemId: 'mat_crypt_bones', min: 2, max: 4, chance: 0.78 }, { itemId: 'bar_mithril', min: 1, max: 2, chance: 0.28 }, { itemId: 'mat_hide_shadow', min: 1, max: 2, chance: 0.32 }, { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.12 }, { itemId: 'pot_combat_1', min: 1, max: 1, chance: 0.1 }, { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.06 },] },
  { id: 'ossuary_hound', name: 'Ossuary Hound', zoneId: 'zone_crypts', style: 'melee', combatLevel: 42, maxHp: 565, attack: 48, strength: 49, defence: 38, accuracy: 106, maxHit: 74, attackIntervalMs: 2050, damageReduction: 14, goldMin: 185, goldMax: 350, xpReward: 265, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_ossuary_hound', drops: [{ itemId: 'mat_crypt_bones', min: 3, max: 5, chance: 0.88 }, { itemId: 'mat_hide_shadow', min: 1, max: 2, chance: 0.34 }, { itemId: 'mat_ruby', min: 1, max: 1, chance: 0.18 }, { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.14 }, { itemId: 'food_crab', min: 1, max: 1, chance: 0.05 }, { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.06 },] },
  { id: 'catacomb_executioner', name: 'Catacomb Executioner', zoneId: 'zone_crypts', style: 'melee', combatLevel: 46, maxHp: 655, attack: 53, strength: 55, defence: 45, accuracy: 118, maxHit: 84, attackIntervalMs: 2450, damageReduction: 16, goldMin: 230, goldMax: 425, xpReward: 325, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_catacomb_executioner', drops: [{ itemId: 'mat_crypt_bones', min: 3, max: 6, chance: 0.84 }, { itemId: 'bar_adamant', min: 1, max: 2, chance: 0.32 }, { itemId: 'mat_ruby', min: 1, max: 2, chance: 0.22 }, { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.16 }, { itemId: 'pot_dr_1', min: 1, max: 1, chance: 0.09 }, { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.066 },] },
  { id: 'plague_acolyte', name: 'Plague Acolyte', zoneId: 'zone_crypts', style: 'magic', combatLevel: 49, maxHp: 710, attack: 56, strength: 56, defence: 46, accuracy: 128, maxHit: 90, attackIntervalMs: 2300, damageReduction: 16, goldMin: 265, goldMax: 490, xpReward: 370, hazardType: 'miasma', hazardDamagePct: 3, spriteKey: 'mon_plague_acolyte', drops: [{ itemId: 'herb_frostbloom', min: 1, max: 3, chance: 0.38 }, { itemId: 'mat_emerald', min: 1, max: 2, chance: 0.24 }, { itemId: 'mat_crypt_bones', min: 2, max: 5, chance: 0.78 }, { itemId: 'pot_xp_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.16 }, { itemId: 'chest_crypt', min: 1, max: 1, chance: 0.066 },] },
  // Ashen Citadel (+5)
  { id: 'smolder_gargoyle', name: 'Smolder Gargoyle', zoneId: 'zone_citadel', style: 'melee', combatLevel: 53, maxHp: 870, attack: 62, strength: 62, defence: 54, accuracy: 142, maxHit: 102, attackIntervalMs: 2400, damageReduction: 18, goldMin: 325, goldMax: 605, xpReward: 445, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_smolder_gargoyle', drops: [{ itemId: 'ore_emerald', min: 1, max: 3, chance: 0.38 }, { itemId: 'bar_adamant', min: 1, max: 2, chance: 0.3 }, { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.18 }, { itemId: 'mat_ruby', min: 1, max: 2, chance: 0.18 }, { itemId: 'food_ironfin', min: 1, max: 1, chance: 0.06 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.042 },] },
  { id: 'ember_lancer', name: 'Ember Lancer', zoneId: 'zone_citadel', style: 'ranged', combatLevel: 58, maxHp: 1100, attack: 68, strength: 69, defence: 60, accuracy: 158, maxHit: 120, attackIntervalMs: 2150, damageReduction: 20, goldMin: 405, goldMax: 745, xpReward: 550, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_ember_lancer', drops: [{ itemId: 'ore_dragonite', min: 1, max: 3, chance: 0.34 }, { itemId: 'bar_runite', min: 1, max: 2, chance: 0.28 }, { itemId: 'mat_hide_shadow', min: 1, max: 3, chance: 0.36 }, { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.18 }, { itemId: 'pot_combat_1', min: 1, max: 1, chance: 0.12 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.048 },] },
  { id: 'cinder_witch', name: 'Cinder Witch', zoneId: 'zone_citadel', style: 'magic', combatLevel: 62, maxHp: 1240, attack: 72, strength: 74, defence: 58, accuracy: 170, maxHit: 136, attackIntervalMs: 2280, damageReduction: 18, goldMin: 485, goldMax: 890, xpReward: 645, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_cinder_witch', drops: [{ itemId: 'herb_frostbloom', min: 2, max: 4, chance: 0.36 }, { itemId: 'mat_ruby', min: 1, max: 2, chance: 0.3 }, { itemId: 'mat_emerald', min: 1, max: 2, chance: 0.26 }, { itemId: 'pot_xp_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.2 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.054 }, { itemId: 'uniq_witch_orb', min: 1, max: 1, chance: 0.02 }] },
  { id: 'slag_juggernaut', name: 'Slag Juggernaut', zoneId: 'zone_citadel', style: 'melee', combatLevel: 67, maxHp: 1620, attack: 80, strength: 85, defence: 74, accuracy: 188, maxHit: 162, attackIntervalMs: 2600, damageReduction: 25, goldMin: 595, goldMax: 1090, xpReward: 790, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_slag_juggernaut', drops: [{ itemId: 'ore_obsidian', min: 2, max: 4, chance: 0.4 }, { itemId: 'bar_obsidian', min: 1, max: 2, chance: 0.2 }, { itemId: 'mat_refine_stone', min: 1, max: 3, chance: 0.24 }, { itemId: 'pot_dr_1', min: 1, max: 1, chance: 0.12 }, { itemId: 'food_manta', min: 1, max: 1, chance: 0.06 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.066 },] },
  { id: 'pyre_zealot', name: 'Pyre Zealot', zoneId: 'zone_citadel', style: 'magic', combatLevel: 71, maxHp: 1840, attack: 84, strength: 86, defence: 74, accuracy: 202, maxHit: 174, attackIntervalMs: 2250, damageReduction: 22, goldMin: 680, goldMax: 1250, xpReward: 910, slayerReq: 25, hazardType: 'inferno', hazardDamagePct: 5, spriteKey: 'mon_pyre_zealot', drops: [{ itemId: 'bar_dragonite', min: 1, max: 2, chance: 0.34 }, { itemId: 'mat_ashen_bones', min: 1, max: 3, chance: 0.72 }, { itemId: 'mat_ruby', min: 2, max: 3, chance: 0.3 }, { itemId: 'mat_refine_stone', min: 1, max: 3, chance: 0.22 }, { itemId: 'pot_combat_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.066 },] },
  // Dreadspire Ridge (+6)
  { id: 'frostfang_yeti', name: 'Frostfang Yeti', zoneId: 'zone_drake_ridge', style: 'melee', combatLevel: 74, maxHp: 2180, attack: 88, strength: 92, defence: 84, accuracy: 214, maxHit: 194, attackIntervalMs: 2450, damageReduction: 26, goldMin: 800, goldMax: 1470, xpReward: 1030, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_frostfang_yeti', drops: [{ itemId: 'mat_hide_dragon', min: 1, max: 3, chance: 0.4 }, { itemId: 'bar_runite', min: 1, max: 3, chance: 0.35 }, { itemId: 'herb_frostbloom', min: 2, max: 4, chance: 0.36 }, { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.22 }, { itemId: 'food_ironfin', min: 1, max: 1, chance: 0.06 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.066 },] },
  { id: 'rime_stalker', name: 'Rime Stalker', zoneId: 'zone_drake_ridge', style: 'ranged', combatLevel: 77, maxHp: 2340, attack: 93, strength: 94, defence: 84, accuracy: 226, maxHit: 206, attackIntervalMs: 2050, damageReduction: 24, goldMin: 900, goldMax: 1640, xpReward: 1150, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_rime_stalker', drops: [{ itemId: 'log_elder', min: 2, max: 5, chance: 0.36 }, { itemId: 'mat_hide_dragon', min: 1, max: 3, chance: 0.42 }, { itemId: 'mat_refine_stone', min: 1, max: 3, chance: 0.22 }, { itemId: 'mat_emerald', min: 1, max: 2, chance: 0.26 }, { itemId: 'pot_xp_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'chest_ashen', min: 1, max: 1, chance: 0.066 },] },
  { id: 'stormpeak_griffin', name: 'Stormpeak Griffin', zoneId: 'zone_drake_ridge', style: 'ranged', combatLevel: 80, maxHp: 2560, attack: 96, strength: 98, defence: 88, accuracy: 234, maxHit: 220, attackIntervalMs: 2150, damageReduction: 26, goldMin: 990, goldMax: 1840, xpReward: 1270, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_stormpeak_griffin', drops: [{ itemId: 'mat_hide_dragon', min: 2, max: 3, chance: 0.44 }, { itemId: 'mat_dragon_bones', min: 2, max: 4, chance: 0.72 }, { itemId: 'mat_refine_stone', min: 2, max: 3, chance: 0.24 }, { itemId: 'mat_void_crystal', min: 1, max: 1, chance: 0.1 }, { itemId: 'food_manta', min: 1, max: 1, chance: 0.06 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.036 },] },
  { id: 'glacier_weaver', name: 'Glacier Weaver', zoneId: 'zone_drake_ridge', style: 'magic', combatLevel: 83, maxHp: 2790, attack: 101, strength: 103, defence: 92, accuracy: 244, maxHit: 238, attackIntervalMs: 2280, damageReduction: 28, goldMin: 1120, goldMax: 2080, xpReward: 1410, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_glacier_weaver', drops: [{ itemId: 'herb_frostbloom', min: 2, max: 5, chance: 0.4 }, { itemId: 'mat_emerald', min: 1, max: 3, chance: 0.3 }, { itemId: 'mat_void_crystal', min: 1, max: 1, chance: 0.12 }, { itemId: 'mat_refine_stone', min: 2, max: 3, chance: 0.24 }, { itemId: 'pot_dr_1', min: 1, max: 1, chance: 0.12 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.042 },] },
  { id: 'crag_wyrm', name: 'Crag Wyrm', zoneId: 'zone_drake_ridge', style: 'melee', combatLevel: 87, maxHp: 2990, attack: 106, strength: 110, defence: 102, accuracy: 250, maxHit: 250, attackIntervalMs: 2420, damageReduction: 32, goldMin: 1240, goldMax: 2260, xpReward: 1550, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_crag_wyrm', drops: [{ itemId: 'bar_obsidian', min: 2, max: 3, chance: 0.4 }, { itemId: 'mat_dragon_bones', min: 2, max: 5, chance: 0.8 }, { itemId: 'mat_hide_dragon', min: 2, max: 3, chance: 0.44 }, { itemId: 'mat_void_crystal', min: 1, max: 2, chance: 0.16 }, { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.26 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.048 },] },
  { id: 'dread_harbinger', name: 'Dread Harbinger', zoneId: 'zone_drake_ridge', style: 'melee', combatLevel: 91, maxHp: 3420, attack: 112, strength: 115, defence: 106, accuracy: 262, maxHit: 266, attackIntervalMs: 2300, damageReduction: 33, goldMin: 1520, goldMax: 2780, xpReward: 1790, slayerReq: 50, hazardType: 'frost', hazardDamagePct: 6, spriteKey: 'mon_dread_harbinger', drops: [{ itemId: 'bar_obsidian', min: 2, max: 4, chance: 0.42 }, { itemId: 'mat_dragon_bones', min: 2, max: 5, chance: 0.82 }, { itemId: 'mat_void_crystal', min: 1, max: 2, chance: 0.2 }, { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.28 }, { itemId: 'pot_combat_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.054 },] },
  // Shattered Void (+6)
  { id: 'rift_leech', name: 'Rift Leech', zoneId: 'zone_void', style: 'magic', combatLevel: 93, maxHp: 3980, attack: 114, strength: 116, defence: 108, accuracy: 268, maxHit: 272, attackIntervalMs: 2200, damageReduction: 32, goldMin: 1780, goldMax: 3220, xpReward: 1990, slayerReq: 70, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_rift_leech', drops: [{ itemId: 'herb_voidshade', min: 2, max: 4, chance: 0.36 }, { itemId: 'ore_void', min: 1, max: 3, chance: 0.44 }, { itemId: 'mat_void_crystal', min: 1, max: 2, chance: 0.24 }, { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.24 }, { itemId: 'food_manta', min: 1, max: 1, chance: 0.06 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.06 },] },
  { id: 'null_stalker', name: 'Null Stalker', zoneId: 'zone_void', style: 'ranged', combatLevel: 96, maxHp: 4320, attack: 118, strength: 120, defence: 112, accuracy: 280, maxHit: 288, attackIntervalMs: 2050, damageReduction: 33, goldMin: 2050, goldMax: 3740, xpReward: 2260, slayerReq: 70, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_null_stalker', drops: [{ itemId: 'ore_void', min: 2, max: 3, chance: 0.46 }, { itemId: 'mat_hide_dragon', min: 2, max: 3, chance: 0.42 }, { itemId: 'mat_void_crystal', min: 1, max: 2, chance: 0.26 }, { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.26 }, { itemId: 'pot_void_1', min: 1, max: 1, chance: 0.1 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.066 },] },
  { id: 'entropy_shade', name: 'Entropy Shade', zoneId: 'zone_void', style: 'magic', combatLevel: 98, maxHp: 4620, attack: 122, strength: 124, defence: 116, accuracy: 290, maxHit: 306, attackIntervalMs: 2250, damageReduction: 34, goldMin: 2240, goldMax: 4050, xpReward: 2480, slayerReq: 70, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_entropy_shade', drops: [{ itemId: 'bar_void', min: 1, max: 2, chance: 0.26 }, { itemId: 'mat_void_bones', min: 2, max: 3, chance: 0.72 }, { itemId: 'mat_void_crystal', min: 2, max: 3, chance: 0.3 }, { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.28 }, { itemId: 'herb_voidshade', min: 2, max: 4, chance: 0.34 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.072 },] },
  { id: 'abyssal_ravager', name: 'Abyssal Ravager', zoneId: 'zone_void', style: 'melee', combatLevel: 100, maxHp: 5020, attack: 128, strength: 134, defence: 120, accuracy: 306, maxHit: 342, attackIntervalMs: 2150, damageReduction: 36, goldMin: 2480, goldMax: 4420, xpReward: 2740, slayerReq: 72, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_abyssal_ravager', drops: [{ itemId: 'ore_void', min: 2, max: 4, chance: 0.48 }, { itemId: 'mat_void_bones', min: 2, max: 4, chance: 0.74 }, { itemId: 'mat_void_crystal', min: 2, max: 3, chance: 0.32 }, { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.28 }, { itemId: 'food_leviathan', min: 1, max: 1, chance: 0.06 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.072 },] },
  { id: 'void_marauder', name: 'Void Marauder', zoneId: 'zone_void', style: 'ranged', combatLevel: 103, maxHp: 5360, attack: 131, strength: 132, defence: 123, accuracy: 316, maxHit: 355, attackIntervalMs: 2020, damageReduction: 36, goldMin: 2680, goldMax: 4740, xpReward: 2940, slayerReq: 72, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_void_marauder', drops: [{ itemId: 'bar_void', min: 1, max: 3, chance: 0.28 }, { itemId: 'mat_void_crystal', min: 2, max: 4, chance: 0.34 }, { itemId: 'mat_refine_stone', min: 2, max: 5, chance: 0.3 }, { itemId: 'mat_ruby', min: 2, max: 4, chance: 0.32 }, { itemId: 'pot_void_1', min: 1, max: 1, chance: 0.12 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.078 },] },
  { id: 'singularity_knight', name: 'Singularity Knight', zoneId: 'zone_void', style: 'melee', combatLevel: 105, maxHp: 5720, attack: 135, strength: 138, defence: 128, accuracy: 326, maxHit: 368, attackIntervalMs: 2350, damageReduction: 39, goldMin: 2880, goldMax: 5050, xpReward: 3150, slayerReq: 74, hazardType: 'void', hazardDamagePct: 8, spriteKey: 'mon_singularity_knight', drops: [{ itemId: 'bar_void', min: 2, max: 3, chance: 0.3 }, { itemId: 'mat_void_bones', min: 2, max: 4, chance: 0.78 }, { itemId: 'mat_void_crystal', min: 2, max: 4, chance: 0.36 }, { itemId: 'mat_refine_stone', min: 3, max: 5, chance: 0.32 }, { itemId: 'pot_dr_1', min: 1, max: 1, chance: 0.12 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.084 },] },
  // Astral Sanctum (+6)
  { id: 'starlight_construct', name: 'Starlight Construct', zoneId: 'zone_sanctum', style: 'melee', combatLevel: 107, maxHp: 6950, attack: 136, strength: 138, defence: 132, accuracy: 334, maxHit: 364, attackIntervalMs: 2450, damageReduction: 38, goldMin: 3650, goldMax: 6600, xpReward: 3950, slayerReq: 85, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_starlight_construct', drops: [{ itemId: 'ore_celestial', min: 1, max: 4, chance: 0.46 }, { itemId: 'mat_void_crystal', min: 2, max: 3, chance: 0.34 }, { itemId: 'mat_refine_stone', min: 3, max: 5, chance: 0.3 }, { itemId: 'mat_emerald', min: 2, max: 4, chance: 0.32 }, { itemId: 'food_leviathan', min: 1, max: 1, chance: 0.06 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.09 },] },
  { id: 'comet_archer', name: 'Comet Archer', zoneId: 'zone_sanctum', style: 'ranged', combatLevel: 110, maxHp: 7420, attack: 140, strength: 142, defence: 132, accuracy: 342, maxHit: 376, attackIntervalMs: 2050, damageReduction: 38, goldMin: 3920, goldMax: 7050, xpReward: 4280, slayerReq: 85, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_comet_archer', drops: [{ itemId: 'ore_celestial', min: 2, max: 4, chance: 0.48 }, { itemId: 'mat_hide_dragon', min: 2, max: 4, chance: 0.44 }, { itemId: 'mat_void_crystal', min: 2, max: 3, chance: 0.36 }, { itemId: 'mat_refine_stone', min: 3, max: 5, chance: 0.32 }, { itemId: 'pot_combat_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 },] },
  { id: 'nebula_oracle', name: 'Nebula Oracle', zoneId: 'zone_sanctum', style: 'magic', combatLevel: 113, maxHp: 7980, attack: 144, strength: 146, defence: 136, accuracy: 355, maxHit: 398, attackIntervalMs: 2220, damageReduction: 39, goldMin: 4320, goldMax: 7750, xpReward: 4720, slayerReq: 86, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_nebula_oracle', drops: [{ itemId: 'bar_celestial', min: 1, max: 2, chance: 0.24 }, { itemId: 'mat_void_crystal', min: 2, max: 4, chance: 0.38 }, { itemId: 'mat_refine_stone', min: 3, max: 6, chance: 0.34 }, { itemId: 'pot_void_1', min: 1, max: 1, chance: 0.14 }, { itemId: 'mat_ruby', min: 2, max: 5, chance: 0.36 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 },] },
  { id: 'radiant_seraph', name: 'Radiant Seraph', zoneId: 'zone_sanctum', style: 'magic', combatLevel: 115, maxHp: 8420, attack: 148, strength: 152, defence: 140, accuracy: 365, maxHit: 416, attackIntervalMs: 2180, damageReduction: 40, goldMin: 4750, goldMax: 8420, xpReward: 5180, slayerReq: 86, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_radiant_seraph', drops: [{ itemId: 'bar_celestial', min: 2, max: 3, chance: 0.26 }, { itemId: 'mat_astral_bones', min: 2, max: 4, chance: 0.78 }, { itemId: 'mat_void_crystal', min: 3, max: 4, chance: 0.4 }, { itemId: 'mat_refine_stone', min: 3, max: 6, chance: 0.36 }, { itemId: 'food_leviathan', min: 1, max: 1, chance: 0.07 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 }, { itemId: 'uniq_seraph_leggings', min: 1, max: 1, chance: 0.014 }] },
  { id: 'eclipse_sentinel', name: 'Eclipse Sentinel', zoneId: 'zone_sanctum', style: 'melee', combatLevel: 118, maxHp: 9380, attack: 154, strength: 158, defence: 146, accuracy: 378, maxHit: 438, attackIntervalMs: 2450, damageReduction: 42, goldMin: 5380, goldMax: 9520, xpReward: 5760, slayerReq: 88, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_eclipse_sentinel', drops: [{ itemId: 'bar_celestial', min: 2, max: 3, chance: 0.28 }, { itemId: 'mat_astral_bones', min: 2, max: 5, chance: 0.8 }, { itemId: 'mat_void_crystal', min: 3, max: 5, chance: 0.44 }, { itemId: 'mat_refine_stone', min: 4, max: 7, chance: 0.38 }, { itemId: 'pot_dr_1', min: 1, max: 2, chance: 0.14 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 },] },
  { id: 'astral_dragon', name: 'Astral Dragon', zoneId: 'zone_sanctum', style: 'ranged', combatLevel: 122, maxHp: 10450, attack: 162, strength: 166, defence: 150, accuracy: 398, maxHit: 478, attackIntervalMs: 2150, damageReduction: 42, goldMin: 6150, goldMax: 10850, xpReward: 6520, slayerReq: 90, hazardType: 'void', hazardDamagePct: 9, spriteKey: 'mon_astral_dragon', drops: [{ itemId: 'ore_celestial', min: 2, max: 5, chance: 0.54 }, { itemId: 'bar_celestial', min: 2, max: 4, chance: 0.34 }, { itemId: 'mat_astral_bones', min: 3, max: 6, chance: 0.82 }, { itemId: 'mat_void_crystal', min: 3, max: 6, chance: 0.48 }, { itemId: 'mat_refine_stone', min: 4, max: 8, chance: 0.42 }, { itemId: 'chest_void', min: 1, max: 1, chance: 0.095 },] },

  // ============ 3 PINNACLE WORLD BOSSES (Sub-1% Rebirth-Safe Pinnacle Ultra-Uniques!) ============
  {
    id: 'boss_malakor', name: 'Malakor, Ashen Worldeater', phaseTwoName: 'Malakor, Caldera Cataclysm', phaseTwoEnrageMult: 1.4,
    zoneId: 'zone_citadel', style: 'melee', combatLevel: 150, isBoss: true,
    maxHp: 340000, attack: 205, strength: 215, defence: 185, accuracy: 530, maxHit: 840, attackIntervalMs: 2100, damageReduction: 52,
    goldMin: 140000, goldMax: 240000, xpReward: 78000, spriteKey: 'boss_malakor',
    special: { name: 'Worldeater Rupture', intervalAttacks: 3, damageMultiplier: 1.82, bypassDrPct: 28, telegraph: 'Malakor splits the magma crust!' },
    drops: [
      { itemId: 'chest_void', min: 5, max: 9, chance: 1.0 },
      { itemId: 'mat_void_crystal', min: 10, max: 20, chance: 1.0 },
      { itemId: 'mat_refine_stone', min: 10, max: 18, chance: 0.95 },
      { itemId: 'bar_celestial', min: 4, max: 8, chance: 0.85 },
      { itemId: 'food_leviathan', min: 1, max: 2, chance: 0.14 },
      { itemId: 'pinnacle_worldeater_greataxe', min: 1, max: 1, chance: 0.0055 },
      { itemId: 'pinnacle_ashen_heart', min: 1, max: 1, chance: 0.0055 },
    ],
  },
  {
    id: 'boss_nyxara', name: 'Nyxara, Sovereign of the Veil', phaseTwoName: 'Nyxara, Eclipse Empress', phaseTwoEnrageMult: 1.42,
    zoneId: 'zone_void', style: 'ranged', combatLevel: 158, isBoss: true,
    maxHp: 450000, attack: 222, strength: 226, defence: 196, accuracy: 570, maxHit: 920, attackIntervalMs: 1950, damageReduction: 50,
    goldMin: 185000, goldMax: 315000, xpReward: 105000, spriteKey: 'boss_nyxara',
    special: { name: 'Veilpiercer Barrage', intervalAttacks: 3, damageMultiplier: 1.85, bypassDrPct: 28, healSelfPct: 3, telegraph: 'Nyxara bends eclipse arrows across the veil!' },
    drops: [
      { itemId: 'chest_void', min: 6, max: 10, chance: 1.0 },
      { itemId: 'mat_void_crystal', min: 12, max: 24, chance: 1.0 },
      { itemId: 'mat_refine_stone', min: 12, max: 20, chance: 0.95 },
      { itemId: 'bar_celestial', min: 5, max: 10, chance: 0.85 },
      { itemId: 'pot_void_1', min: 1, max: 3, chance: 0.55 },
      { itemId: 'pinnacle_veil_longbow', min: 1, max: 1, chance: 0.005 },
      { itemId: 'pinnacle_eclipse_shroud', min: 1, max: 1, chance: 0.005 },
    ],
  },
  {
    id: 'boss_aurelion', name: 'Aurelion, Eternal Chronomancer', phaseTwoName: 'Aurelion, Fractured Eternity', phaseTwoEnrageMult: 1.45,
    zoneId: 'zone_sanctum', style: 'magic', combatLevel: 168, isBoss: true,
    maxHp: 600000, attack: 242, strength: 248, defence: 215, accuracy: 620, maxHit: 1020, attackIntervalMs: 1900, damageReduction: 54,
    goldMin: 250000, goldMax: 420000, xpReward: 145000, spriteKey: 'boss_aurelion',
    special: { name: 'Chronos Collapse', intervalAttacks: 3, damageMultiplier: 1.9, bypassDrPct: 30, healSelfPct: 4, telegraph: 'Aurelion shatters the golden hourglass!' },
    drops: [
      { itemId: 'chest_void', min: 7, max: 12, chance: 1.0 },
      { itemId: 'mat_void_crystal', min: 16, max: 30, chance: 1.0 },
      { itemId: 'mat_refine_stone', min: 14, max: 24, chance: 0.95 },
      { itemId: 'bar_celestial', min: 6, max: 12, chance: 0.9 },
      { itemId: 'pot_void_1', min: 2, max: 4, chance: 0.65 },
      { itemId: 'pinnacle_chrono_scepter', min: 1, max: 1, chance: 0.0045 },
      { itemId: 'pinnacle_crown_of_eternity', min: 1, max: 1, chance: 0.0045 },
    ],
  },
  // ============ 8 ZONE BOSSES (Unlocked after 25 kills in each Zone; First-Clear Permanent Mastery!) ============
  {
    id: 'zb_thornmaw', name: 'Thornmaw, Elder Treant', zoneId: 'zone_woods', style: 'melee', combatLevel: 18, isZoneBoss: true,
    maxHp: 460, attack: 22, strength: 20, defence: 16, accuracy: 58, maxHit: 24, attackIntervalMs: 2500, damageReduction: 6,
    critChance: 0.07, critMult: 1.5,
    goldMin: 260, goldMax: 440, xpReward: 220, spriteKey: 'zb_thornmaw',
    zoneMasteryLabel: '+3% Global XP & +4% Woodcutting/Hunting Speed',
    zoneMasteryMods: { globalXpPct: 3, skillIntervalReductionPct: { woodcutting: 4, hunting: 4 } },
    special: { name: 'Rootbound Slam', intervalAttacks: 4, damageMultiplier: 1.45, bypassDrPct: 10, telegraph: 'Thornmaw tears the mossy roots upward!' },
    drops: [
      { itemId: 'mat_bones', min: 2, max: 4, chance: 0.9 },
      { itemId: 'log_oak', min: 3, max: 6, chance: 0.65 },
      { itemId: 'food_trout', min: 1, max: 3, chance: 0.12 },
      { itemId: 'chest_wood', min: 1, max: 2, chance: 0.42 },
      { itemId: 'mat_refine_stone', min: 1, max: 1, chance: 0.18 },
      { itemId: 'uniq_zb_thornmaw_ring', min: 1, max: 1, chance: 0.06 },
      { itemId: 'uniq_zb_thornmaw_hood', min: 1, max: 1, chance: 0.045 },
    ],
  },
  {
    id: 'zb_ossian', name: 'Ossian, Crypt Warden', zoneId: 'zone_crypts', style: 'magic', combatLevel: 38, isZoneBoss: true,
    maxHp: 1350, attack: 48, strength: 46, defence: 36, accuracy: 118, maxHit: 52, attackIntervalMs: 2400, damageReduction: 12,
    critChance: 0.08, critMult: 1.55,
    goldMin: 820, goldMax: 1380, xpReward: 680, spriteKey: 'zb_ossian',
    hazardType: 'miasma', hazardDamagePct: 3,
    zoneMasteryLabel: '+4% Gold & +2% Damage Reduction',
    zoneMasteryMods: { goldPct: 4, damageReductionPct: 2 },
    special: { name: 'Soul Lantern Hex', intervalAttacks: 4, damageMultiplier: 1.5, bypassDrPct: 12, telegraph: 'Ossian raises the spectral lantern!' },
    drops: [
      { itemId: 'mat_bones', min: 3, max: 6, chance: 0.92 },
      { itemId: 'ore_iron', min: 3, max: 6, chance: 0.55 },
      { itemId: 'chest_crypt', min: 1, max: 2, chance: 0.42 },
      { itemId: 'mat_refine_stone', min: 1, max: 2, chance: 0.28 },
      { itemId: 'food_trout', min: 2, max: 4, chance: 0.12 },
      { itemId: 'uniq_zb_ossian_amulet', min: 1, max: 1, chance: 0.055 },
      { itemId: 'uniq_zb_ossian_quiver', min: 1, max: 1, chance: 0.045 },
    ],
  },
  {
    id: 'zb_ignis_warden', name: 'Pyraxx, Cinder Sovereign', zoneId: 'zone_citadel', style: 'melee', combatLevel: 62, isZoneBoss: true,
    maxHp: 3400, attack: 88, strength: 92, defence: 72, accuracy: 205, maxHit: 98, attackIntervalMs: 2300, damageReduction: 20,
    critChance: 0.09, critMult: 1.55,
    goldMin: 2200, goldMax: 3600, xpReward: 1850, spriteKey: 'zb_ignis_warden',
    hazardType: 'inferno', hazardDamagePct: 5,
    zoneMasteryLabel: '+3% All DMG & +4% Masterwork',
    zoneMasteryMods: { damagePct: 3, masterworkPct: 4 },
    special: { name: 'Molten Cleave', intervalAttacks: 4, damageMultiplier: 1.55, bypassDrPct: 15, telegraph: 'Pyraxx ignites his molten greatsword!' },
    drops: [
      { itemId: 'mat_dragon_bones', min: 2, max: 4, chance: 0.85 },
      { itemId: 'chest_ashen', min: 1, max: 2, chance: 0.4 },
      { itemId: 'mat_refine_stone', min: 2, max: 3, chance: 0.38 },
      { itemId: 'bar_mithril', min: 2, max: 4, chance: 0.5 },
      { itemId: 'mat_void_crystal', min: 1, max: 1, chance: 0.14 },
      { itemId: 'uniq_zb_pyraxx_legs', min: 1, max: 1, chance: 0.05 },
      { itemId: 'uniq_zb_pyraxx_ring', min: 1, max: 1, chance: 0.035 },
    ],
  },
  {
    id: 'zb_glacius', name: 'Valkyrion, Frostwyrm Matriarch', zoneId: 'zone_drake_ridge', style: 'ranged', combatLevel: 80, isZoneBoss: true,
    maxHp: 6800, attack: 128, strength: 132, defence: 104, accuracy: 285, maxHit: 148, attackIntervalMs: 2200, damageReduction: 26,
    critChance: 0.1, critMult: 1.6,
    goldMin: 4800, goldMax: 7800, xpReward: 4200, spriteKey: 'zb_glacius',
    hazardType: 'frost', hazardDamagePct: 6,
    zoneMasteryLabel: '+3% Crit Chance & +4% Drop Rate',
    zoneMasteryMods: { critChancePct: 3, dropRatePct: 4 },
    special: { name: 'Glacial Gale', intervalAttacks: 4, damageMultiplier: 1.55, bypassDrPct: 18, telegraph: 'Valkyrion draws a freezing breath!' },
    drops: [
      { itemId: 'mat_dragon_bones', min: 3, max: 6, chance: 0.9 },
      { itemId: 'chest_ashen', min: 1, max: 3, chance: 0.45 },
      { itemId: 'mat_refine_stone', min: 2, max: 4, chance: 0.45 },
      { itemId: 'bar_adamant', min: 2, max: 4, chance: 0.5 },
      { itemId: 'mat_void_crystal', min: 1, max: 2, chance: 0.22 },
      { itemId: 'uniq_zb_valkyrion_legs', min: 1, max: 1, chance: 0.05 },
      { itemId: 'uniq_zb_valkyrion_amulet', min: 1, max: 1, chance: 0.035 },
    ],
  },
  {
    id: 'zb_nullarch', name: 'Xylar, Rift Devourer', zoneId: 'zone_void', style: 'magic', combatLevel: 95, isZoneBoss: true,
    maxHp: 12500, attack: 162, strength: 168, defence: 132, accuracy: 365, maxHit: 210, attackIntervalMs: 2150, damageReduction: 32,
    critChance: 0.11, critMult: 1.6,
    goldMin: 9800, goldMax: 16500, xpReward: 8800, spriteKey: 'zb_nullarch',
    hazardType: 'void', hazardDamagePct: 8,
    zoneMasteryLabel: '+4% Drop Rate & +4% Double Loot',
    zoneMasteryMods: { dropRatePct: 4, doublingPct: 4 },
    special: { name: 'Singularity Lash', intervalAttacks: 3, damageMultiplier: 1.6, bypassDrPct: 20, telegraph: 'Xylar tears open the rift core!' },
    drops: [
      { itemId: 'mat_dragon_bones', min: 4, max: 7, chance: 0.9 },
      { itemId: 'chest_void', min: 1, max: 2, chance: 0.36 },
      { itemId: 'mat_refine_stone', min: 3, max: 5, chance: 0.55 },
      { itemId: 'mat_void_crystal', min: 2, max: 4, chance: 0.45 },
      { itemId: 'bar_runite', min: 2, max: 4, chance: 0.48 },
      { itemId: 'uniq_zb_xylar_cape', min: 1, max: 1, chance: 0.045 },
      { itemId: 'uniq_zb_xylar_staff', min: 1, max: 1, chance: 0.025 },
    ],
  },
  {
    id: 'zb_seraphiel', name: 'Seraphiel, Astral Judicator', zoneId: 'zone_sanctum', style: 'melee', combatLevel: 112, isZoneBoss: true,
    maxHp: 21500, attack: 192, strength: 198, defence: 158, accuracy: 430, maxHit: 290, attackIntervalMs: 2080, damageReduction: 38,
    critChance: 0.11, critMult: 1.62,
    goldMin: 18500, goldMax: 30000, xpReward: 16500, spriteKey: 'zb_seraphiel',
    hazardType: 'void', hazardDamagePct: 9,
    zoneMasteryLabel: '+4% All DMG & +2% Lifesteal',
    zoneMasteryMods: { damagePct: 4, lifestealPct: 2 },
    special: { name: 'Solar Halberd Verdict', intervalAttacks: 3, damageMultiplier: 1.65, bypassDrPct: 22, telegraph: 'Seraphiel lowers the blazing halberd!' },
    drops: [
      { itemId: 'chest_void', min: 1, max: 3, chance: 0.42 },
      { itemId: 'mat_refine_stone', min: 4, max: 7, chance: 0.65 },
      { itemId: 'mat_void_crystal', min: 3, max: 6, chance: 0.55 },
      { itemId: 'bar_celestial', min: 2, max: 4, chance: 0.42 },
      { itemId: 'mat_dragon_bones', min: 5, max: 8, chance: 0.85 },
      { itemId: 'uniq_zb_seraphiel_helm', min: 1, max: 1, chance: 0.045 },
      { itemId: 'uniq_zb_seraphiel_quiver', min: 1, max: 1, chance: 0.025 },
    ],
  },
  {
    id: 'zb_eclipse_regent', name: 'Korrath, Sundered Regent', zoneId: 'zone_sundered_throne', style: 'melee', combatLevel: 134, isZoneBoss: true, rebirthReq: 1,
    maxHp: 42000, attack: 218, strength: 226, defence: 182, accuracy: 505, maxHit: 410, attackIntervalMs: 2000, damageReduction: 44,
    critChance: 0.12, critMult: 1.65,
    goldMin: 36000, goldMax: 58000, xpReward: 32000, spriteKey: 'zb_eclipse_regent',
    hazardType: 'void', hazardDamagePct: 10,
    zoneMasteryLabel: '+5% All DMG & +5% Bounty Marks',
    zoneMasteryMods: { damagePct: 5, slayerCoinsPct: 5 },
    special: { name: 'Shattered Crown Strike', intervalAttacks: 3, damageMultiplier: 1.7, bypassDrPct: 25, telegraph: 'Korrath fractures the sky with his greatsword!' },
    drops: [
      { itemId: 'chest_void', min: 2, max: 4, chance: 0.5 },
      { itemId: 'mat_refine_stone', min: 5, max: 9, chance: 0.72 },
      { itemId: 'mat_void_crystal', min: 4, max: 8, chance: 0.65 },
      { itemId: 'bar_celestial', min: 3, max: 6, chance: 0.55 },
      { itemId: 'pot_void_1', min: 1, max: 2, chance: 0.35 },
      { itemId: 'uniq_zb_korrath_body', min: 1, max: 1, chance: 0.04 },
      { itemId: 'uniq_zb_korrath_hood', min: 1, max: 1, chance: 0.025 },
    ],
  },
  {
    id: 'zb_crucible_tyrant', name: 'Malgrath, Crucible Overlord', zoneId: 'zone_abyssal_crucible', style: 'magic', combatLevel: 158, isZoneBoss: true, rebirthReq: 3,
    maxHp: 82000, attack: 245, strength: 252, defence: 210, accuracy: 585, maxHit: 560, attackIntervalMs: 1940, damageReduction: 50,
    critChance: 0.13, critMult: 1.68,
    goldMin: 68000, goldMax: 112000, xpReward: 62000, spriteKey: 'zb_crucible_tyrant',
    hazardType: 'void', hazardDamagePct: 11,
    zoneMasteryLabel: '+6% All DMG, +3% DR & +5% Drop Rate',
    zoneMasteryMods: { damagePct: 6, damageReductionPct: 3, dropRatePct: 5 },
    special: { name: 'Crucible Cataclysm', intervalAttacks: 3, damageMultiplier: 1.75, bypassDrPct: 28, telegraph: 'Malgrath unleashes the abyssal furnace!' },
    drops: [
      { itemId: 'chest_void', min: 3, max: 5, chance: 0.58 },
      { itemId: 'mat_refine_stone', min: 7, max: 12, chance: 0.8 },
      { itemId: 'mat_void_crystal', min: 6, max: 12, chance: 0.72 },
      { itemId: 'bar_celestial', min: 4, max: 8, chance: 0.65 },
      { itemId: 'pot_void_1', min: 1, max: 3, chance: 0.45 },
      { itemId: 'uniq_zb_malgrath_ring', min: 1, max: 1, chance: 0.04 },
      { itemId: 'uniq_zb_malgrath_body', min: 1, max: 1, chance: 0.025 },
    ],
  },
];

// Rebalance drop rates: early/mid chests & uniques punchier; Void/endgame chests & Pinnacle kept tight; monster logs -80% (capped 8%, max 2)
const NON_EQUIP_DROP_PREFIXES = ['mat_', 'ore_', 'bar_', 'log_', 'fish_', 'food_', 'herb_', 'seed_', 'crop_', 'pot_'];
for (const mon of MONSTER_LIST) {
  for (const drop of mon.drops) {
    if (drop.itemId.startsWith('pinnacle_')) continue; // Keep Pinnacle Ultra-Uniques at exact sub-1% rates!
    if (drop.itemId.startsWith('chest_')) {
      if (mon.isBoss || mon.isZoneBoss) {
        drop.chance = Math.round(drop.chance * 0.44 * 10000) / 10000;
      } else if (drop.itemId === 'chest_wood') {
        drop.chance = Math.min(0.044, Math.max(0.018, Math.round(drop.chance * 0.38 * 10000) / 10000));
      } else if (drop.itemId === 'chest_crypt') {
        drop.chance = Math.min(0.048, Math.max(0.021, Math.round(drop.chance * 0.38 * 10000) / 10000));
      } else if (drop.itemId === 'chest_ashen') {
        drop.chance = Math.min(0.044, Math.max(0.018, Math.round(drop.chance * 0.34 * 10000) / 10000));
      } else {
        drop.chance = Math.min(0.036, Math.round(drop.chance * 0.24 * 10000) / 10000);
      }
      if (drop.max > 1) {
        drop.min = Math.max(1, Math.round(drop.min * 0.75));
        drop.max = Math.max(drop.min, Math.round(drop.max * 0.75));
      }
    } else if (drop.itemId.startsWith('log_')) {
      drop.chance = Math.min(0.08, Math.round(drop.chance * 0.2 * 10000) / 10000);
      drop.min = 1;
      drop.max = Math.min(2, drop.max);
    } else if (drop.itemId.startsWith('uniq_')) {
      const isEarly = mon.zoneId === 'zone_woods' || mon.zoneId === 'zone_crypts';
      const isMid = mon.zoneId === 'zone_citadel' || mon.zoneId === 'zone_drake_ridge';
      if (mon.isZoneBoss) {
        drop.chance = isEarly ? 0.03 : isMid ? 0.023 : 0.016;
      } else if (mon.isBoss) {
        drop.chance =
          mon.id === 'boss_kaelith' || mon.id === 'boss_vorgath' ? 0.016
          : mon.id === 'boss_morvane' || mon.id === 'boss_serath' ? 0.014
          : 0.012;
      } else if (isEarly) {
        drop.chance = Math.min(0.0058, Math.max(0.005, Math.round(drop.chance * 0.24 * 10000) / 10000));
      } else if (isMid) {
        drop.chance = Math.min(0.0042, Math.max(0.0035, Math.round(drop.chance * 0.2 * 10000) / 10000));
      } else {
        drop.chance = Math.min(0.0032, Math.max(0.0022, Math.round(drop.chance * 0.16 * 10000) / 10000));
      }
    } else if (!NON_EQUIP_DROP_PREFIXES.some((p) => drop.itemId.startsWith(p)) && drop.chance <= 0.16) {
      drop.chance = Math.round(drop.chance * 0.75 * 10000) / 10000;
    }
  }
}

// Global Batch 2 Monster Buff (+15% HP/ATK, +5% Acc) + Zone 1-8 & World Boss Heavy Escalation + 1.55x Enemy Crits + Reward Bump
const ZONE_COMBAT_SCALING: Record<string, { hp: number; hit: number; acc: number; reward: number }> = {
  zone_woods: { hp: 1.15, hit: 1.2, acc: 1.15, reward: 1.0 },
  zone_crypts: { hp: 1.56, hit: 2.1, acc: 1.44, reward: 1.15 },
  zone_citadel: { hp: 1.74, hit: 2.4, acc: 1.56, reward: 1.15 },
  zone_drake_ridge: { hp: 1.92, hit: 2.63, acc: 1.69, reward: 1.2 },
  zone_void: { hp: 1.98, hit: 2.78, acc: 1.75, reward: 1.2 },
  zone_sanctum: { hp: 2.04, hit: 2.85, acc: 1.81, reward: 1.2 },
  zone_sundered_throne: { hp: 2.04, hit: 2.93, acc: 1.81, reward: 1.25 },
  zone_abyssal_crucible: { hp: 2.1, hit: 3.0, acc: 1.88, reward: 1.25 },
};

const BOSS_COMBAT_SCALING: Record<string, { hp: number; hit: number; acc: number; reward: number }> = {
  boss_kaelith: { hp: 1.56, hit: 2.18, acc: 1.56, reward: 1.2 },
  boss_vorgath: { hp: 1.62, hit: 2.33, acc: 1.63, reward: 1.2 },
  boss_morvane: { hp: 1.62, hit: 2.4, acc: 1.69, reward: 1.25 },
};

const DEFAULT_BOSS_SCALING = { hp: 1.68, hit: 2.48, acc: 1.69, reward: 1.25 };

const BUFFED_MONSTER_LIST: MonsterDef[] = MONSTER_LIST.map((m) => {
  if (m.isZoneBoss) return m;
  const tier =
    !m.isBoss && m.id === 'dire_wolf'
      ? { hp: 1.1, hit: 1.15, acc: 1.1, reward: 1.0 }
      : !m.isBoss && m.zoneId === 'zone_woods' && m.combatLevel > 10
        ? { hp: 1.2, hit: 1.35, acc: 1.2, reward: 1.05 }
        : m.isBoss
          ? (BOSS_COMBAT_SCALING[m.id] ?? DEFAULT_BOSS_SCALING)
          : (ZONE_COMBAT_SCALING[m.zoneId] ?? { hp: 1.0, hit: 1.0, acc: 1.0, reward: 1.0 });
  return {
    ...m,
    maxHp: Math.max(1, Math.round(m.maxHp * 1.15 * tier.hp)),
    maxHit: Math.max(1, Math.round(m.maxHit * 1.15 * tier.hit)),
    accuracy: Math.max(1, Math.round(m.accuracy * 1.05 * tier.acc)),
    goldMin: Math.max(1, Math.round(m.goldMin * tier.reward)),
    goldMax: Math.max(1, Math.round(m.goldMax * tier.reward)),
    xpReward: Math.max(1, Math.round(m.xpReward * tier.reward)),
    critChance:
      m.critChance ??
      (m.isBoss
        ? Math.min(0.12, Math.round((0.08 + Math.max(0, m.combatLevel - 35) / 2500) * 1000) / 1000)
        : Math.min(0.1, Math.round((0.05 + m.combatLevel / 1800) * 1000) / 1000)),
    critMult: m.critMult ?? 1.55,
    special:
      m.isBoss && m.special
        ? { ...m.special, bypassDrPct: Math.min(45, (m.special.bypassDrPct ?? 0) + 5) }
        : m.special,
  };
});

export const MONSTERS: Record<string, MonsterDef> = Object.fromEntries(BUFFED_MONSTER_LIST.map((m) => [m.id, m]));
export const ALL_MONSTERS: MonsterDef[] = BUFFED_MONSTER_LIST;
export const ZONE_BOSSES: MonsterDef[] = BUFFED_MONSTER_LIST.filter((m) => m.isZoneBoss);
export const ZONE_BOSSES_BY_ZONE_ID: Record<string, MonsterDef> = Object.fromEntries(
  ZONE_BOSSES.map((b) => [b.zoneId, b]),
);

export function getZoneKillCount(state: { monsterKills?: Record<string, number> }, zoneId: string): number {
  const zone = COMBAT_ZONES.find((z) => z.id === zoneId);
  if (!zone) return 0;
  let total = 0;
  for (const mid of zone.monsterIds) {
    total += state.monsterKills?.[mid] ?? 0;
  }
  return total;
}

export interface ZoneBossUnlockProgress {
  defeatedIds: string[];
  missingIds: string[];
  defeatedCount: number;
  totalCount: number;
  allDefeated: boolean;
}

export function getZoneBossUnlockProgress(
  state: { monsterKills?: Record<string, number> },
  zoneId: string,
): ZoneBossUnlockProgress {
  const zone = COMBAT_ZONES.find((z) => z.id === zoneId);
  if (!zone) {
    return { defeatedIds: [], missingIds: [], defeatedCount: 0, totalCount: 0, allDefeated: false };
  }
  const defeatedIds: string[] = [];
  const missingIds: string[] = [];
  for (const mid of zone.monsterIds) {
    if ((state.monsterKills?.[mid] ?? 0) >= 1) defeatedIds.push(mid);
    else missingIds.push(mid);
  }
  return {
    defeatedIds,
    missingIds,
    defeatedCount: defeatedIds.length,
    totalCount: zone.monsterIds.length,
    allDefeated: zone.monsterIds.length > 0 && missingIds.length === 0,
  };
}

export const DUNGEONS: DungeonDef[] = [
  {
    id: 'dg_woods',
    name: 'Whispering Woods Gauntlet',
    description: 'Repeatable forest gauntlet cycling through all 10 Whispering Woods monsters with escalating loot.',
    backdrop: './assets/sprites/backdrops/zone_woods.webp',
    baseRecommendedLevel: 10,
    monsterPool: ['dire_wolf', 'goblin_raider', 'plague_toad', 'forest_troll', 'thorn_sprite', 'briar_boar', 'bandit_cutthroat', 'moss_treant', 'alpha_stag', 'mire_hag', 'mossback_beetle', 'bracken_stalker', 'bog_toadstool', 'gnarled_treant', 'sylvan_wisp'],
    guardianId: 'moss_treant',
    guardianName: 'Heartwood Treant',
    baseGoldPerFloor: 65,
    milestoneRewards: [
      { floor: 10, gold: 1200, items: [{ itemId: 'chest_wood', qty: 3 }, { itemId: 'food_trout', qty: 3 }] },
      { floor: 20, gold: 3200, items: [{ itemId: 'chest_crypt', qty: 2 }, { itemId: 'mat_refine_stone', qty: 2 }] },
      { floor: 30, gold: 7500, items: [{ itemId: 'chest_crypt', qty: 3 }, { itemId: 'mat_refine_stone', qty: 4 }] },
    ],
  },
  {
    id: 'dg_echoes',
    name: 'Crypt of Echoes',
    description: 'Repeatable crypt dungeon cycling through all 10 Sunken Bone Crypts monsters with checkpoints & Void Crystals.',
    backdrop: './assets/sprites/backdrops/zone_crypts.webp',
    baseRecommendedLevel: 25,
    monsterPool: ['skeleton_warrior', 'crypt_wraith', 'gargoyle_sentinel', 'shadow_assassin', 'tomb_ghoul', 'barrow_knight', 'bone_archer', 'mummy_priest', 'bone_colossus', 'banshee_cantor', 'crypt_rat_swarm', 'grave_robber', 'ossuary_hound', 'catacomb_executioner', 'plague_acolyte'],
    guardianId: 'lich_lord',
    guardianName: 'Echo Warden',
    baseGoldPerFloor: 180,
    milestoneRewards: [
      { floor: 10, gold: 2500, items: [{ itemId: 'chest_crypt', qty: 2 }, { itemId: 'food_crab', qty: 3 }] },
      { floor: 20, gold: 6000, items: [{ itemId: 'mat_refine_stone', qty: 4 }, { itemId: 'chest_ashen', qty: 1 }] },
      { floor: 30, gold: 14000, items: [{ itemId: 'mat_void_crystal', qty: 2 }, { itemId: 'chest_ashen', qty: 2 }] },
      { floor: 50, gold: 35000, items: [{ itemId: 'mat_void_crystal', qty: 5 }, { itemId: 'chest_void', qty: 2 }] },
    ],
  },
  {
    id: 'dg_bastion',
    name: 'Ashen Bastion',
    description: 'Repeatable volcanic gauntlet cycling through all 10 Ashen Citadel monsters. Rich in Obsidian & Refinement Stones.',
    backdrop: './assets/sprites/backdrops/zone_citadel.webp',
    baseRecommendedLevel: 55,
    monsterPool: ['cinder_hound', 'blood_knight', 'magma_golem', 'abyssal_naga', 'ash_imp', 'ember_warden', 'flame_cultist', 'obsidian_drake', 'pyre_executioner', 'cinder_archer', 'smolder_gargoyle', 'ember_lancer', 'cinder_witch', 'slag_juggernaut', 'pyre_zealot'],
    guardianId: 'ruin_guardian',
    guardianName: 'Bastion Colossus',
    baseGoldPerFloor: 480,
    milestoneRewards: [
      { floor: 10, gold: 8000, items: [{ itemId: 'chest_ashen', qty: 2 }, { itemId: 'food_manta', qty: 3 }] },
      { floor: 20, gold: 18000, items: [{ itemId: 'mat_refine_stone', qty: 6 }, { itemId: 'mat_void_crystal', qty: 2 }] },
      { floor: 30, gold: 40000, items: [{ itemId: 'chest_void', qty: 2 }, { itemId: 'mat_void_crystal', qty: 4 }] },
      { floor: 50, gold: 95000, items: [{ itemId: 'chest_void', qty: 4 }, { itemId: 'mat_void_crystal', qty: 10 }] },
    ],
  },
  {
    id: 'dg_drake_ridge',
    name: 'Dreadspire Ascent',
    description: 'Repeatable peak gauntlet cycling through all 9 Dreadspire Ridge monsters for dragon bones & astral caches.',
    backdrop: './assets/sprites/backdrops/zone_drake_ridge.webp',
    baseRecommendedLevel: 72,
    monsterPool: ['bone_dragon', 'lich_lord', 'dread_wyvern', 'ruin_guardian', 'frost_revenant', 'spire_harpy', 'wyrm_cultist', 'glacier_drake', 'dread_valkyr', 'frostfang_yeti', 'rime_stalker', 'stormpeak_griffin', 'glacier_weaver', 'crag_wyrm', 'dread_harbinger'],
    guardianId: 'bone_dragon',
    guardianName: 'Dreadspire Wyrm',
    baseGoldPerFloor: 820,
    milestoneRewards: [
      { floor: 10, gold: 14000, items: [{ itemId: 'chest_ashen', qty: 3 }, { itemId: 'mat_dragon_bones', qty: 12 }] },
      { floor: 20, gold: 32000, items: [{ itemId: 'chest_void', qty: 2 }, { itemId: 'mat_void_crystal', qty: 4 }] },
      { floor: 30, gold: 72000, items: [{ itemId: 'chest_void', qty: 3 }, { itemId: 'mat_refine_stone', qty: 8 }] },
    ],
  },
  {
    id: 'dg_abyss',
    name: 'Abyssal Spire',
    description: 'Repeatable void gauntlet cycling through all 8 Shattered Void monsters.',
    backdrop: './assets/sprites/backdrops/zone_void.webp',
    baseRecommendedLevel: 88,
    monsterPool: ['void_stalker', 'astral_golem', 'void_behemoth', 'rift_horror', 'eclipse_acolyte', 'null_weaver', 'void_reaver', 'nebula_watcher', 'rift_leech', 'null_stalker', 'entropy_shade', 'abyssal_ravager', 'void_marauder', 'singularity_knight'],
    guardianId: 'astral_golem',
    guardianName: 'Void Arbiter',
    baseGoldPerFloor: 1200,
    milestoneRewards: [
      { floor: 10, gold: 22000, items: [{ itemId: 'chest_void', qty: 2 }, { itemId: 'food_leviathan', qty: 4 }] },
      { floor: 20, gold: 55000, items: [{ itemId: 'mat_void_crystal', qty: 6 }, { itemId: 'chest_void', qty: 3 }] },
      { floor: 30, gold: 120000, items: [{ itemId: 'mat_void_crystal', qty: 12 }, { itemId: 'mat_refine_stone', qty: 10 }] },
      { floor: 50, gold: 280000, items: [{ itemId: 'chest_void', qty: 6 }, { itemId: 'void_amulet', qty: 1 }] },
    ],
  },
  {
    id: 'dg_sanctum',
    name: 'Astral Sanctum Gauntlet',
    description: 'Supreme repeatable endgame gauntlet cycling through all 8 Astral Sanctum foes.',
    backdrop: './assets/sprites/backdrops/zone_sanctum.webp',
    baseRecommendedLevel: 100,
    monsterPool: ['starbound_sentinel', 'eclipse_templar', 'cosmic_serpent', 'dawn_valkyrie', 'star_archon', 'celestial_colossus', 'solar_paladin', 'aether_phoenix', 'starlight_construct', 'comet_archer', 'nebula_oracle', 'radiant_seraph', 'eclipse_sentinel', 'astral_dragon'],
    guardianId: 'celestial_colossus',
    guardianName: 'Sanctum Warden',
    baseGoldPerFloor: 1950,
    milestoneRewards: [
      { floor: 10, gold: 38000, items: [{ itemId: 'chest_void', qty: 3 }, { itemId: 'bar_celestial', qty: 6 }] },
      { floor: 20, gold: 88000, items: [{ itemId: 'chest_void', qty: 4 }, { itemId: 'mat_void_crystal', qty: 12 }] },
      { floor: 30, gold: 185000, items: [{ itemId: 'chest_void', qty: 6 }, { itemId: 'mat_refine_stone', qty: 16 }] },
    ],
  },
  {
    id: 'dg_sundered_throne',
    name: 'The Sundered Spire',
    description: 'Post-Rebirth endless obsidian spire cycling all 7 foes of The Sundered Throne for Astral Eggs & Celestial relics.',
    backdrop: './assets/sprites/backdrops/zone_sundered_throne.webp',
    baseRecommendedLevel: 122,
    rebirthReq: 1,
    monsterPool: [
      'sundered_vanguard',
      'obsidian_riftstalker',
      'throne_pyromancer',
      'sundered_abyssdrake',
      'cataclysm_juggernaut',
      'eclipse_inquisitor',
      'throne_archon',
    ],
    guardianId: 'throne_archon',
    guardianName: 'Sundered Sovereign',
    baseGoldPerFloor: 2800,
    milestoneRewards: [
      { floor: 10, gold: 65000, items: [{ itemId: 'chest_void', qty: 4 }, { itemId: 'bar_celestial', qty: 8 }] },
      { floor: 20, gold: 145000, items: [{ itemId: 'chest_void', qty: 5 }, { itemId: 'egg_astral', qty: 1 }] },
      { floor: 30, gold: 280000, items: [{ itemId: 'chest_void', qty: 7 }, { itemId: 'mat_void_crystal', qty: 18 }] },
      { floor: 50, gold: 620000, items: [{ itemId: 'chest_void', qty: 10 }, { itemId: 'egg_astral', qty: 2 }] },
    ],
  },
  {
    id: 'dg_abyssal_crucible',
    name: 'The Abyssal Crucible Depths',
    description: 'R3+ mythic endless crucible cycling all 7 abyssal titans for Celestial Bars, Void Crystals & Astral Eggs.',
    backdrop: './assets/sprites/backdrops/zone_abyssal_crucible.webp',
    baseRecommendedLevel: 148,
    rebirthReq: 3,
    monsterPool: [
      'crucible_sentinel',
      'abyssal_arbalest',
      'voidfire_archmage',
      'cinder_leviathan',
      'obsidian_colossus',
      'eclipse_seraph',
      'eternity_devourer',
    ],
    guardianId: 'eternity_devourer',
    guardianName: 'Crucible Sovereign',
    baseGoldPerFloor: 4200,
    milestoneRewards: [
      { floor: 10, gold: 110000, items: [{ itemId: 'chest_void', qty: 5 }, { itemId: 'bar_celestial', qty: 12 }] },
      { floor: 20, gold: 240000, items: [{ itemId: 'chest_void', qty: 7 }, { itemId: 'egg_astral', qty: 2 }] },
      { floor: 30, gold: 460000, items: [{ itemId: 'chest_void', qty: 10 }, { itemId: 'mat_void_crystal', qty: 28 }] },
      { floor: 50, gold: 950000, items: [{ itemId: 'chest_void', qty: 14 }, { itemId: 'egg_astral', qty: 3 }, { itemId: 'mat_refine_stone', qty: 35 }] },
    ],
  },
];

export const DUNGEONS_BY_ID: Record<string, DungeonDef> = Object.fromEntries(DUNGEONS.map((d) => [d.id, d]));

export const WORLD_BOSSES: WorldBossDef[] = [
  {
    id: 'wb_kaelith',
    monsterId: 'boss_kaelith',
    name: 'Kaelith, Plague Sovereign',
    title: 'Matriarch of the Rotten Mire',
    description: 'An accessible early-mid world boss brimming with herbs, potions, emeralds, and her Blightbound Scepter.',
    backdrop: './assets/sprites/backdrops/zone_woods.webp',
    recommendedLevel: 35,
    mythicDrops: MONSTERS.boss_kaelith.drops,
    firstClearRewards: [{ itemId: 'chest_crypt', qty: 2 }, { itemId: 'mat_refine_stone', qty: 3 }],
    factionRepReward: { factionId: 'thorne', amount: 220 },
  },
  {
    id: 'wb_vorgath',
    monsterId: 'boss_vorgath',
    name: 'Vorgath, Magma Colossus',
    title: 'Forgemaster of the Caldera',
    description: 'Molten titan dropping Crimsonite, Obsidian, Rubies, and his colossal greathammer.',
    backdrop: './assets/sprites/backdrops/zone_citadel.webp',
    recommendedLevel: 68,
    mythicDrops: MONSTERS.boss_vorgath.drops,
    firstClearRewards: [{ itemId: 'chest_ashen', qty: 2 }, { itemId: 'mat_refine_stone', qty: 5 }],
    factionRepReward: { factionId: 'valen', amount: 260 },
  },
  {
    id: 'wb_morvane',
    monsterId: 'boss_morvane',
    name: 'Morvane, Ashen King',
    title: 'Usurper of the Molten Throne',
    description: 'A towering spectral monarch wielding a cinder greatsword. Defeating him unlocks Rebirth!',
    backdrop: './assets/sprites/backdrops/zone_citadel.webp',
    recommendedLevel: 82,
    mythicDrops: MONSTERS.boss_morvane.drops,
    firstClearRewards: [{ itemId: 'chest_ashen', qty: 3 }, { itemId: 'mat_refine_stone', qty: 6 }],
    factionRepReward: { factionId: 'ignis', amount: 180 },
  },
  {
    id: 'wb_serath',
    monsterId: 'boss_serath',
    name: 'Serath, Abyssal Queen',
    title: 'Sovereign of the Drowned Choir',
    description: 'Channels drowning maelstroms that heal her in Phase 2 unless out-damaged with high precision.',
    backdrop: './assets/sprites/backdrops/zone_crypts.webp',
    recommendedLevel: 92,
    mythicDrops: MONSTERS.boss_serath.drops,
    firstClearRewards: [{ itemId: 'chest_void', qty: 2 }, { itemId: 'mat_void_crystal', qty: 5 }],
    factionRepReward: { factionId: 'thorne', amount: 260 },
  },
  {
    id: 'wb_azhurak',
    monsterId: 'boss_azhurak',
    name: 'Azhurak, Void Sovereign',
    title: 'Architect of the Eclipse',
    description: 'The apex titan of Thornkeep. Recommended for geared Rebirth champions with Voidforged relics.',
    backdrop: './assets/sprites/backdrops/zone_void.webp',
    recommendedLevel: 100,
    rebirthReq: 1,
    mythicDrops: MONSTERS.boss_azhurak.drops,
    firstClearRewards: [{ itemId: 'chest_void', qty: 5 }, { itemId: 'mat_void_crystal', qty: 12 }],
    factionRepReward: { factionId: 'nyx', amount: 400 },
  },
  {
    id: 'wb_solarys',
    monsterId: 'boss_solarys',
    name: 'Solarys, Crowned Seraph',
    title: 'Radiant Warden of the Astral Sanctum',
    description: 'The ultimate post-Rebirth sovereign. Rewards Celestial gear, Void Crystals, and her Radiant Diadem.',
    backdrop: './assets/sprites/backdrops/zone_sanctum.webp',
    recommendedLevel: 112,
    rebirthReq: 1,
    mythicDrops: MONSTERS.boss_solarys.drops,
    firstClearRewards: [{ itemId: 'chest_void', qty: 6 }, { itemId: 'bar_celestial', qty: 10 }, { itemId: 'mat_void_crystal', qty: 16 }],
    factionRepReward: { factionId: 'valen', amount: 650 },
  },
  {
    id: 'wb_kaelor',
    monsterId: 'boss_kaelor',
    name: 'Kaelor, Doomblade Titan',
    title: 'Champion of the Ultra-Rare Melee Set',
    description: 'Colossal melee warlord dropping the mythic 5-piece Doomblade Sovereign set & greatsword.',
    backdrop: './assets/sprites/backdrops/zone_citadel.webp',
    recommendedLevel: 118,
    rebirthReq: 1,
    mythicDrops: MONSTERS.boss_kaelor.drops,
    firstClearRewards: [{ itemId: 'chest_void', qty: 6 }, { itemId: 'mat_void_crystal', qty: 18 }],
    factionRepReward: { factionId: 'ignis', amount: 800 },
  },
  {
    id: 'wb_veyla',
    monsterId: 'boss_veyla',
    name: 'Veyla, Tempest Empress',
    title: 'Sovereign of the Ultra-Rare Ranged Set',
    description: 'Storm-crowned archer dropping the mythic 5-piece Stormrend Phantom set & bow.',
    backdrop: './assets/sprites/backdrops/zone_drake_ridge.webp',
    recommendedLevel: 118,
    rebirthReq: 1,
    mythicDrops: MONSTERS.boss_veyla.drops,
    firstClearRewards: [{ itemId: 'chest_void', qty: 6 }, { itemId: 'mat_void_crystal', qty: 18 }],
    factionRepReward: { factionId: 'thorne', amount: 800 },
  },
  {
    id: 'wb_thalor',
    monsterId: 'boss_thalor',
    name: 'Thalor, Architect of Stars',
    title: 'Keeper of the Ultra-Rare Magic Set',
    description: 'Cosmic archmage dropping the mythic 5-piece Astral Eternity set & starstaff.',
    backdrop: './assets/sprites/backdrops/zone_sanctum.webp',
    recommendedLevel: 120,
    rebirthReq: 1,
    mythicDrops: MONSTERS.boss_thalor.drops,
    firstClearRewards: [{ itemId: 'chest_void', qty: 7 }, { itemId: 'mat_void_crystal', qty: 20 }],
    factionRepReward: { factionId: 'nyx', amount: 900 },
  },
  // 3 Pinnacle World Bosses (Drop Rebirth-Safe Sub-1% ❖ Pinnacle Ultra-Uniques!)
  {
    id: 'wb_malakor',
    monsterId: 'boss_malakor',
    name: 'Malakor, Ashen Worldeater',
    title: '❖ Pinnacle Sovereign · Melee Ultra-Uniques',
    description: 'Colossal obsidian demon lord dropping the Rebirth-safe ❖ Worldeater Cataclysm Axe & Heart of the Worldeater (<1%).',
    backdrop: './assets/sprites/backdrops/zone_citadel.webp',
    recommendedLevel: 135,
    rebirthReq: 2,
    mythicDrops: MONSTERS.boss_malakor.drops,
    firstClearRewards: [{ itemId: 'chest_void', qty: 8 }, { itemId: 'mat_void_crystal', qty: 24 }],
    factionRepReward: { factionId: 'ignis', amount: 1100 },
  },
  {
    id: 'wb_nyxara',
    monsterId: 'boss_nyxara',
    name: 'Nyxara, Sovereign of the Veil',
    title: '❖ Pinnacle Sovereign · Ranged Ultra-Uniques',
    description: 'Eclipse shadow empress dropping the Rebirth-safe ❖ Veilbreaker Eclipse Bow & Shroud of the Veil Empress (<1%).',
    backdrop: './assets/sprites/backdrops/zone_void.webp',
    recommendedLevel: 145,
    rebirthReq: 3,
    mythicDrops: MONSTERS.boss_nyxara.drops,
    firstClearRewards: [{ itemId: 'chest_void', qty: 10 }, { itemId: 'mat_void_crystal', qty: 28 }],
    factionRepReward: { factionId: 'thorne', amount: 1300 },
  },
  {
    id: 'wb_aurelion',
    monsterId: 'boss_aurelion',
    name: 'Aurelion, Eternal Chronomancer',
    title: '❖ Pinnacle Sovereign · Apex Magic Ultra-Uniques',
    description: 'Transcendent time-sovereign dropping the Rebirth-safe ❖ Hourglass & Crown of Eternal Aeons (<1%).',
    backdrop: './assets/sprites/backdrops/zone_sanctum.webp',
    recommendedLevel: 155,
    rebirthReq: 4,
    mythicDrops: MONSTERS.boss_aurelion.drops,
    firstClearRewards: [{ itemId: 'chest_void', qty: 12 }, { itemId: 'mat_void_crystal', qty: 35 }],
    factionRepReward: { factionId: 'valen', amount: 1600 },
  },
];

export const WORLD_BOSSES_BY_ID: Record<string, WorldBossDef> = Object.fromEntries(WORLD_BOSSES.map((b) => [b.id, b]));

// Opt-In World Tiers I–V (R1+ Awakened Difficulty Scaling)
export const WORLD_TIERS: WorldTierDef[] = [
  { tier: 1, roman: 'I', name: 'Standard', rebirthReq: 0, enemyHpMult: 1.0, enemyHitMult: 1.0, enemyDrBonus: 0, rewardMult: 1.0, pinnacleLuckMult: 1.0, bonusSeals: 0, voidCrystalBonusPct: 0, accent: '#9ba5b8', summary: 'Baseline realm difficulty.' },
  { tier: 2, roman: 'II', name: 'Emberforged', rebirthReq: 1, enemyHpMult: 1.55, enemyHitMult: 1.18, enemyDrBonus: 3, rewardMult: 1.25, pinnacleLuckMult: 1.15, bonusSeals: 1, voidCrystalBonusPct: 20, accent: '#f5a15a', summary: '+55% HP, +18% Hit, +3% DR · +25% Gold/XP, +1 Seal, +15% Pinnacle Luck' },
  { tier: 3, roman: 'III', name: 'Ashen', rebirthReq: 2, enemyHpMult: 2.25, enemyHitMult: 1.38, enemyDrBonus: 6, rewardMult: 1.55, pinnacleLuckMult: 1.32, bonusSeals: 2, voidCrystalBonusPct: 45, accent: '#ff7059', summary: '+125% HP, +38% Hit, +6% DR · +55% Gold/XP, +2 Seals, +32% Pinnacle Luck' },
  { tier: 4, roman: 'IV', name: 'Abyssal', rebirthReq: 3, enemyHpMult: 3.1, enemyHitMult: 1.45, enemyDrBonus: 9, rewardMult: 1.9, pinnacleLuckMult: 1.5, bonusSeals: 3, voidCrystalBonusPct: 75, accent: '#c084ff', summary: '+210% HP, +45% Hit, +9% DR · +90% Gold/XP, +3 Seals, +50% Pinnacle Luck' },
  { tier: 5, roman: 'V', name: 'Sovereign', rebirthReq: 5, enemyHpMult: 4.2, enemyHitMult: 1.6, enemyDrBonus: 12, rewardMult: 2.35, pinnacleLuckMult: 1.7, bonusSeals: 5, voidCrystalBonusPct: 110, accent: '#ffd966', summary: '+320% HP, +60% Hit, +12% DR · +135% Gold/XP, +5 Seals, +70% Pinnacle Luck (<1% cap)' },
];

export function getWorldTierDef(tier?: WorldTier | number, rebirthCount = 0): WorldTierDef {
  const wanted = Math.max(1, Math.min(5, Math.floor(Number(tier) || 1))) as WorldTier;
  const def = WORLD_TIERS.find((w) => w.tier === wanted) ?? WORLD_TIERS[0];
  if (rebirthCount < def.rebirthReq) return WORLD_TIERS[0];
  return def;
}

export function buildScaledDungeonEnemy(dungeon: DungeonDef, floor: number): MonsterDef {
  const isGuardian = floor % 10 === 0;
  const baseId = isGuardian
    ? dungeon.guardianId
    : dungeon.monsterPool[(floor - 1) % dungeon.monsterPool.length];
  const base = MONSTERS[baseId];
  const scale = 1 + (floor - 1) * 0.085 + (isGuardian ? 0.85 : 0);
  const hpScale = isGuardian ? scale * 1.9 : scale;

  return {
    ...base,
    id: `${dungeon.id}_f${floor}_${base.id}`,
    name: isGuardian ? `F${floor} Guardian: ${dungeon.guardianName}` : `F${floor} ${base.name}`,
    combatLevel: Math.floor(base.combatLevel + floor * 0.8),
    maxHp: Math.floor(base.maxHp * hpScale),
    maxHit: Math.floor(base.maxHit * (1 + (floor - 1) * 0.055 + (isGuardian ? 0.25 : 0))),
    accuracy: Math.floor(base.accuracy * (1 + (floor - 1) * 0.05)),
    defence: Math.floor(base.defence * (1 + (floor - 1) * 0.05)),
    damageReduction: Math.min(55, Math.floor(base.damageReduction + floor * 0.4 + (isGuardian ? 6 : 0))),
    critChance: Math.min(0.15, Math.round(((base.critChance ?? 0.05) + Math.min(0.04, floor * 0.0008)) * 1000) / 1000),
    critMult: base.critMult ?? 1.55,
    goldMin: Math.floor((dungeon.baseGoldPerFloor + base.goldMin) * (1 + floor * 0.12) * (isGuardian ? 3 : 1)),
    goldMax: Math.floor((dungeon.baseGoldPerFloor + base.goldMax) * (1 + floor * 0.14) * (isGuardian ? 3.5 : 1)),
    xpReward: Math.floor(base.xpReward * (1 + floor * 0.11) * (isGuardian ? 3 : 1)),
    isGuardian,
    special: isGuardian
      ? {
          name: 'Floorwarden Judgment',
          intervalAttacks: 4,
          damageMultiplier: 1.45,
          bypassDrPct: 15,
          telegraph: `${dungeon.guardianName} channels judgment!`,
        }
      : undefined,
  };
}
