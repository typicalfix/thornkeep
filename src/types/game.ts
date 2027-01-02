export type SkillCategory = 'combat' | 'gathering' | 'artisan' | 'support';

export type SkillId =
  // Combat (7)
  | 'attack'
  | 'defence'
  | 'ranged'
  | 'magic'
  | 'hitpoints'
  | 'prayer'
  | 'slayer'
  // Gathering (5)
  | 'woodcutting'
  | 'mining'
  | 'fishing'
  | 'hunting'
  | 'cultivating'
  | 'thieving'
  // Artisan (7)
  | 'firemaking'
  | 'smithing'
  | 'cooking'
  | 'fletching'
  | 'crafting'
  | 'alchemy'
  | 'salvaging'
  // Support (2)
  | 'agility'
  | 'beastcraft';

export type BeastExpeditionId = 'exp_woods' | 'exp_crypts' | 'exp_citadel' | 'exp_astral';

export interface BeastExpeditionSlot {
  slotIndex: number;
  missionId: BeastExpeditionId | null;
  petId: string | null;
  elapsedMs: number;
  durationMs: number;
  ready: boolean;
}

export type NonCombatSkillId = Exclude<
  SkillId,
  'attack' | 'defence' | 'ranged' | 'magic' | 'hitpoints' | 'prayer' | 'slayer'
>;

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';

export type CombatStyle = 'melee' | 'ranged' | 'magic';
export type EquipmentTag = 'melee' | 'ranged' | 'magic' | 'hybrid';
export type MonsterVariant = 'normal' | 'shiny';
export type MeleeStance = 'attack' | 'defence';
export type CombatXpSkill = 'attack' | 'defence' | 'ranged' | 'magic';
export type DefenceXpSplitPct = 25 | 50;
export interface CombatXpTargets {
  melee: MeleeStance[];
  ranged: Array<'ranged' | 'defence'>;
  magic: Array<'magic' | 'defence'>;
}

export type CharacterOriginId = 'ironclad' | 'grovestalker' | 'riftscholar' | 'nomad';
export type HairStyleId =
  | 'short'
  | 'long'
  | 'braided'
  | 'ponytail'
  | 'hooded'
  | 'bald'
  | 'swept'
  | 'wild'
  | 'bob';

export type PortraitMode = 'modular' | 'custom';

export type PaintedHeadId =
  | 'greathelm'
  | 'horned'
  | 'ranger_hood'
  | 'necro_cowl'
  | 'wizard_hat'
  | 'coif'
  | 'tricorne'
  | 'bandana'
  | 'valkyrie'
  | 'crown'
  | 'plague_mask'
  | 'assassin_mask'
  | 'm_veteran'
  | 'm_paladin'
  | 'm_smith'
  | 'm_elder'
  | 'f_maiden'
  | 'f_huntress'
  | 'f_mystic'
  | 'f_envoy'
  | 'm_berserker'
  | 'f_silver_mystic'
  | 'm_nomad'
  | 'm_dwarf_elder'
  | 'm_dwarf_warrior'
  | 'f_dwarf_matron'
  | 'f_dwarf_maiden'
  | 'm_elf_warden'
  | 'm_elf_ranger'
  | 'f_elf_huntress'
  | 'f_elf_seer'
  | 'm_ashen_warlord'
  | 'm_ashen_scarred'
  | 'f_ashen_valkyrie'
  | 'f_ashen_oracle'
  | 'm_void_scholar'
  | 'm_void_stalker'
  | 'f_void_seer'
  | 'f_void_weaver'
  | 'm_beast_wolf'
  | 'm_beast_lion'
  | 'f_beast_lynx'
  | 'f_beast_stag'
  | 'dwarf_ranger_hood'
  | 'dwarf_wizard_hat'
  | 'dwarf_shadow_mask'
  | 'dwarf_war_helm'
  | 'elf_ranger_hood'
  | 'elf_wizard_hat'
  | 'elf_shadow_mask'
  | 'elf_war_helm'
  | 'ashen_ranger_hood'
  | 'ashen_wizard_hat'
  | 'ashen_shadow_mask'
  | 'ashen_war_helm'
  | 'void_ranger_hood'
  | 'void_wizard_hat'
  | 'void_shadow_mask'
  | 'void_war_helm'
  | 'beast_ranger_hood'
  | 'beast_wizard_hat'
  | 'beast_shadow_mask'
  | 'beast_war_helm';

export type PaintedOutfitId = 'plate' | 'leather' | 'robes' | 'apron' | 'noble' | 'shroud' | 'paladin' | 'assassin';

export type ArmorTintId =
  | 'original'
  | 'obsidian'
  | 'crimson'
  | 'emerald'
  | 'sapphire'
  | 'gilded'
  | 'amethyst'
  | 'ash'
  | 'froststeel'
  | 'copper'
  | 'royal_purple'
  | 'moss'
  | 'ivory'
  | 'rose_gold'
  | 'doomforged'
  | 'worldeater_magma'
  | 'veil_eclipse'
  | 'chrono_gold';

export type PortraitBackdropStyle =
  | 'keep'
  | 'moon'
  | 'ember'
  | 'forest'
  | 'sunburst'
  | 'void'
  | 'nebula'
  | 'frostpeak'
  | 'throne'
  | 'eclipse'
  | 'ashen_throne'
  | 'void_rift'
  | 'tempest_spire'
  | 'star_forge';

export type PortraitFrameId =
  | 'none'
  | 'iron'
  | 'ember'
  | 'frost'
  | 'void'
  | 'gilded'
  | 'eternal'
  | 'astral_sovereign'
  | 'crimson_crown'
  | 'plague_bough'
  | 'magma_core'
  | 'abyssal_tide'
  | 'solar_seraph'
  | 'gauntlet_warden'
  | 'gauntlet_sovereign'
  | 'architect_ember'
  | 'nethic_crown'
  | 'vanguard_crest'
  | 'founder_halo'
  | 'patron_gilt'
  | 'herald_radiance';

export type PortraitAuraId = 'none' | 'embers' | 'frost' | 'arcane' | 'holy' | 'shadow';

export type AutoOutfitMode = 'off' | 'fighter_only' | 'both';

export interface PaintedHeroConfig {
  headId: PaintedHeadId;
  outfitId: PaintedOutfitId;
  armorTint: ArmorTintId;
  helmTint?: ArmorTintId;
  autoOutfitMode?: AutoOutfitMode;
  bgStyle: PortraitBackdropStyle;
  bgColor: string;
  matchHelmArmorTint?: boolean;
  hideHelm?: boolean;
  showGearHelmOnPortrait?: boolean;
  portraitFrame?: PortraitFrameId;
  portraitAura?: PortraitAuraId;
}

export interface ModularPortraitConfig {
  faceShape: 'sharp' | 'noble' | 'broad' | 'weathered';
  ears: 'human' | 'pointed';
  eyeStyle: 'determined' | 'sharp' | 'weary' | 'glowing';
  browStyle: 'stern' | 'calm' | 'fierce' | 'arched';
  mouthStyle: 'stoic' | 'smirk' | 'grim' | 'serene';
  beard: 'none' | 'stubble' | 'goatee' | 'full' | 'braided' | 'mustache';
  mark: 'none' | 'eye_scar' | 'nose_scar' | 'warpaint' | 'runes' | 'soot' | 'eyepatch' | 'freckles';
  outfit: 'plate' | 'leather' | 'robes' | 'cloak' | 'apron' | 'noble' | 'shroud' | 'tunic';
  outfitColor: string;
  trimColor: string;
  headwear: 'none' | 'hood' | 'greathelm' | 'horned_helm' | 'coif' | 'wizard_hat' | 'circlet' | 'bandana' | 'tricorne' | 'laurel';
  bgStyle: 'keep' | 'moon' | 'ember' | 'forest' | 'sunburst' | 'void';
  bgColor: string;
  accentColor: string;
}

export type HeroPortraitId =
  | 'male_melee'
  | 'female_melee'
  | 'male_ranged'
  | 'female_ranged'
  | 'male_magic'
  | 'female_magic'
  | 'paladin'
  | 'rogue'
  | 'druid'
  | 'necromancer'
  | 'blacksmith'
  | 'alchemist'
  | 'merchant'
  | 'chef'
  | 'chronicler'
  | 'angler'
  | 'emissary'
  | 'wayfarer'
  | 'valkyrie'
  | 'sovereign'
  | 'plague_doc'
  | 'nightblade'
  | 'berserker'
  | 'silver_oracle'
  | 'nomad'
  | 'runeforge_elder';

export type RaceId = 'human' | 'dwarf' | 'elf' | 'ashenborn' | 'voidtouched' | 'beastkin';

export interface RaceDef {
  id: RaceId;
  name: string;
  title: string;
  icon: string;
  accent: string;
  lore: string;
  bonusLabel: string;
  modifiers: ModifierBundle;
  factionRepBonusPct?: number;
  salvageMatBonusPct?: number;
}

export interface CharacterAppearance {
  bodyType: 'masculine' | 'feminine';
  skinTone: string;
  hairStyle: HairStyleId;
  hairColor: string;
  eyeColor: string;
  origin: CharacterOriginId;
  heroPortraitId?: HeroPortraitId;
  portraitMode?: PortraitMode;
  portraitConfig?: ModularPortraitConfig;
  paintedHero?: PaintedHeroConfig;
  customPortraitDataUrl?: string | null;
}

export interface AdventureLogEntry {
  id: number;
  atMs: number;
  category: 'drop' | 'event' | 'combat' | 'skilling';
  title: string;
  body?: string;
  tone: 'gold' | 'emerald' | 'violet' | 'crimson' | 'info' | 'lucky';
  spriteKey?: string;
}

export interface CharacterOriginDef {
  id: CharacterOriginId;
  name: string;
  title: string;
  description: string;
  bonusLabel: string;
  accentColor: string;
  previewWeapon: string;
  previewBody: string;
  previewHelm: string | null;
  previewOffhand: string | null;
  starterItems: ActionIngredient[];
  starterGold: number;
  modifiers: ModifierBundle;
}

export type EquipmentSlot =
  | 'weapon'
  | 'offhand'
  | 'helm'
  | 'body'
  | 'legs'
  | 'ring'
  | 'ring2'
  | 'amulet'
  | 'cape'
  | 'toolPickaxe'
  | 'toolHatchet'
  | 'toolRod'
  | 'potion';

export type ArmorSetId =
  | 'bronze_squire'
  | 'iron_vanguard'
  | 'steel_sentinel'
  | 'mithril_strider'
  | 'adamant_bastion'
  | 'emerald_warden'
  | 'runite_warden'
  | 'shadowstalker'
  | 'astral_arcanist'
  | 'dragonite_warlord'
  | 'obsidian_juggernaut'
  | 'voidforged_sovereign'
  | 'celestial_paragon'
  | 'briar_leather'
  | 'ironhide_scout'
  | 'duskhide_ranger'
  | 'redwood_stalker'
  | 'emerald_stalker'
  | 'wyvernscale_deadeye'
  | 'void_ranger'
  | 'apprentice_weave'
  | 'runethread_adept'
  | 'emberweave_mage'
  | 'cobalt_mystic'
  | 'tidebound_mystic'
  | 'runesage_archon'
  | 'celestial_arcanist'
  | 'doomblade_sovereign'
  | 'stormrend_phantom'
  | 'astral_eternity'
  | 'sk_cutpurse'
  | 'sk_hearthchef'
  | 'sk_verdant'
  | 'sk_forgewarden'
  | 'sk_wildwood'
  | 'sk_artisan'
  | 'sk_strider'
  | 'sk_beastmaster';

export type AgilityStance = 'safe' | 'balanced' | 'reckless';
export type LootRouteMode = 'loot_box' | 'inventory' | 'bank';

export interface ShrineBlessing {
  id: 'gold' | 'haste' | 'luck' | 'power' | 'xp';
  name: string;
  label: string;
  remainingMs: number;
  durationMs: number;
  modifiers: ModifierBundle;
}

export type FactionId = 'valen' | 'thorne' | 'ignis' | 'nyx';

export type ViewId =
  | 'home'
  | 'guide'
  | 'wiki'
  | 'combat'
  | 'dungeons'
  | 'bosses'
  | 'bank'
  | 'forge'
  | 'collection'
  | 'log'
  | 'shop'
  | 'factions'
  | 'pets'
  | 'quests'
  | 'tavern'
  | 'stats'
  | 'rebirth'
  | SkillId;

export type ThemeId =
  | 'thornkeep'
  | 'winterkeep'
  | 'ashenfall'
  | 'sakura_keep'
  | 'starfall_sanctum'
  | 'autumnhearth'
  | 'firefly_glade'
  | 'bloodmoon'
  | 'parchment';

export type WinterSnowMode = 'auto' | 'on' | 'off';

export type CelebrationPopupsMode = 'all' | 'rare_only' | 'off';

export interface ModifierBundle {
  globalXpPct?: number;
  combatXpPct?: number;
  skillXpPct?: Partial<Record<SkillId, number>>;
  intervalReductionPct?: number;
  skillIntervalReductionPct?: Partial<Record<SkillId, number>>;
  masterworkPct?: number;
  skillMasterworkPct?: Partial<Record<SkillId, number>>;
  doublingPct?: number;
  skillDoublingPct?: Partial<Record<SkillId, number>>;
  goldPct?: number;
  dropRatePct?: number;
  petChancePct?: number;
  damagePct?: number;
  bossDamagePct?: number;
  meleeDamagePct?: number;
  rangedDamagePct?: number;
  magicDamagePct?: number;
  accuracyPct?: number;
  evasionPct?: number;
  damageReductionPct?: number;
  maxHpFlat?: number;
  maxHpPct?: number;
  attackSpeedPct?: number;
  critChancePct?: number;
  critDamagePct?: number;
  armorPenPct?: number;
  lifestealPct?: number;
  prayerCostReductionPct?: number;
  autoEatThresholdPct?: number;
  foodHealingPct?: number;
  slayerCoinsPct?: number;
  hazardResistPct?: number;
  burnBonusPct?: number;
  farmYieldPct?: number;
  farmSpeedPct?: number;
  boneXpPct?: number;
  chestLuckPct?: number;
  thievingSuccessPct?: number;
  huntingTrophyPct?: number;
  eggHatchSpeedPct?: number;
  petBondXpPct?: number;
  agilityDodgePct?: number;
}

export interface SkillDef {
  id: SkillId;
  name: string;
  category: SkillCategory;
  description: string;
  accentColor: string;
  masterPerk: string;
  skillcapeId?: string;
}

export type ItemKind =
  | 'resource'
  | 'food'
  | 'weapon'
  | 'armor'
  | 'accessory'
  | 'tool'
  | 'cape'
  | 'potion'
  | 'chest'
  | 'seed'
  | 'currency_item'
  | 'material'
  | 'rune'
  | 'arrow'
  | 'bone';

export interface ItemStats {
  attackBonus?: number;
  strengthBonus?: number;
  defenceBonus?: number;
  rangedAttack?: number;
  rangedStrength?: number;
  magicAttack?: number;
  magicDamagePct?: number;
  damageReduction?: number;
  attackIntervalMs?: number;
  combatStyle?: CombatStyle;
  maxHpBonus?: number;
  toolSkill?: SkillId;
  toolSpeedPct?: number;
  toolYieldPct?: number;
  prayerBonus?: number;
  hazardResist?: number;
  isSkillcape?: boolean;
  isMaxCape?: boolean;
}

export type AmbushKind = 'cinder_smuggler' | 'rival_champion';

export interface WanderingAmbushOffer {
  id: string;
  kind: AmbushKind;
  title: string;
  description: string;
  spriteKey: string;
  spriteFilter?: string;
  combatLevel: number;
  zoneId: string;
  returnMonsterId: string;
  expiresAtMs: number;
}

export type TreasureMapTier = 'weathered' | 'gilded' | 'abyssal';

export type ClueObjectiveKind =
  | 'gather_logs'
  | 'mine_ore'
  | 'catch_fish'
  | 'cook_food'
  | 'smith_bar'
  | 'slay_monsters'
  | 'offer_bones'
  | 'run_agility'
  | 'salvage_gear'
  | 'harvest_farm';

export interface TreasureClueStep {
  kind: ClueObjectiveKind;
  label: string;
  targetView: ViewId;
  target: number;
  progress: number;
}

export interface ActiveTreasureTrail {
  tier: TreasureMapTier;
  steps: TreasureClueStep[];
  currentStepIndex: number;
  startedAtMs: number;
}

export interface ItemDef {
  id: string;
  name: string;
  kind: ItemKind;
  rarity: Rarity;
  value: number;
  description: string;
  spriteKey: string;
  spriteFilter?: string;
  slot?: EquipmentSlot;
  twoHanded?: boolean;
  combatTag?: EquipmentTag;
  levelReq?: number;
  skillReq?: SkillId;
  setId?: ArmorSetId;
  uniqueDropFrom?: string;
  uniqueEffect?: { id: string; name: string; description: string };
  isShiny?: boolean;
  isEternal?: boolean;
  isPinnacle?: boolean;
  isSkillingGear?: boolean;
  isLuckyRelic?: boolean;
  isTreasureMap?: boolean;
  treasureMapTier?: TreasureMapTier;
  baseItemId?: string;
  stats?: ItemStats;
  modifiers?: ModifierBundle;
  healAmount?: number;
  prayerRestore?: number;
  potionCharges?: number;
  chestTable?: Array<{ itemId: string; min: number; max: number; weight: number }>;
  chestGold?: { min: number; max: number };
  chestRolls?: number;
  cropOutputId?: string;
  cropType?: 'allotment' | 'herb' | 'spirit';
  growTimeMs?: number;
  farmXp?: number;
  yieldMin?: number;
  yieldMax?: number;
}

export type ArmorSetProcId =
  | 'obsidian_bastion'
  | 'void_kill_ward'
  | 'celestial_radiance'
  | 'void_barrage'
  | 'arcane_echo'
  | 'doomblade_reap'
  | 'stormrend_tempest'
  | 'astral_supernova';

export interface ArmorSetDef {
  id: ArmorSetId;
  name: string;
  description: string;
  pieces: string[];
  twoPieceLabel: string;
  twoPieceMods: ModifierBundle;
  threePieceLabel: string;
  threePieceMods: ModifierBundle;
  fourPieceLabel: string;
  fourPieceMods: ModifierBundle;
  fourPieceProcId?: ArmorSetProcId;
  fourPieceProcLabel?: string;
}

export interface ActionIngredient {
  itemId: string;
  qty: number;
}

export interface ActionDef {
  id: string;
  skillId: NonCombatSkillId;
  name: string;
  description: string;
  levelReq: number;
  xp: number;
  baseIntervalMs: number;
  spriteKey: string;
  spriteFilter?: string;
  inputs?: ActionIngredient[];
  outputs: ActionIngredient[];
  artisanThreadsOut?: number;
  bonusOutputs?: Array<{ itemId: string; qty: number; chance: number }>;
  goldReward?: number;
  goldMin?: number;
  goldMax?: number;
  veinMaxHp?: number;
  veinRespawnMs?: number;
  bonfireDurationMs?: number;
  bonfireXpBonusPct?: number;
  category?: string;
}

export interface DropEntry {
  itemId: string;
  min: number;
  max: number;
  chance: number;
}

export interface MonsterSpecialAttack {
  name: string;
  intervalAttacks: number;
  damageMultiplier: number;
  bypassDrPct?: number;
  healSelfPct?: number;
  phaseTwoOnly?: boolean;
  telegraph: string;
}

export interface MonsterDef {
  id: string;
  name: string;
  zoneId: string;
  style: CombatStyle;
  combatLevel: number;
  maxHp: number;
  attack: number;
  strength: number;
  defence: number;
  accuracy: number;
  maxHit: number;
  attackIntervalMs: number;
  damageReduction: number;
  critChance?: number;
  critMult?: number;
  goldMin: number;
  goldMax: number;
  xpReward: number;
  slayerReq?: number;
  rebirthReq?: number;
  hazardType?: 'miasma' | 'frost' | 'inferno' | 'void';
  hazardDamagePct?: number;
  spriteKey: string;
  spriteFilter?: string;
  drops: DropEntry[];
  special?: MonsterSpecialAttack;
  isBoss?: boolean;
  isZoneBoss?: boolean;
  isGuardian?: boolean;
  zoneMasteryLabel?: string;
  zoneMasteryMods?: ModifierBundle;
  phaseTwoName?: string;
  phaseTwoEnrageMult?: number;
}

export interface CombatZoneDef {
  id: string;
  name: string;
  description: string;
  backdrop: string;
  recommendedLevel: number;
  slayerReq?: number;
  rebirthReq?: number;
  hazardType?: 'miasma' | 'frost' | 'inferno' | 'void';
  hazardLabel?: string;
  monsterIds: string[];
  zoneBossId?: string;
  zoneBossKillReq?: number;
}

export interface DungeonDef {
  id: string;
  name: string;
  description: string;
  backdrop: string;
  baseRecommendedLevel: number;
  rebirthReq?: number;
  monsterPool: string[];
  guardianId: string;
  guardianName: string;
  baseGoldPerFloor: number;
  milestoneRewards: Array<{ floor: number; items: ActionIngredient[]; gold: number }>;
}

export interface WorldBossDef {
  id: string;
  monsterId: string;
  name: string;
  title: string;
  description: string;
  backdrop: string;
  recommendedLevel: number;
  rebirthReq?: number;
  mythicDrops: DropEntry[];
  firstClearRewards: ActionIngredient[];
  factionRepReward: { factionId: FactionId; amount: number };
}

export interface ObstacleDef {
  id: string;
  slotIndex: number; // 0..5
  name: string;
  description: string;
  levelReq: number;
  xp: number;
  intervalMs: number;
  costGold: number;
  costItems?: ActionIngredient[];
  positiveLabel: string;
  negativeLabel?: string;
  modifiers: ModifierBundle;
}

export interface PrayerDef {
  id: string;
  name: string;
  category?: 'combat' | 'skilling';
  levelReq: number;
  costPerAttack: number;
  costPerHitTaken: number;
  costPerSkillAction?: number;
  description: string;
  modifiers: ModifierBundle;
  protectStyle?: CombatStyle;
}

export interface SlayerTierDef {
  id: 'easy' | 'normal' | 'hard' | 'elite' | 'mythic' | 'boss';
  name: string;
  combatLevelReq: number;
  minKills: number;
  maxKills: number;
  coinRewardMin: number;
  coinRewardMax: number;
  rewardCurrency?: 'bounty_marks' | 'sovereign_seals';
  sealRewardMin?: number;
  sealRewardMax?: number;
  monsterPool: string[];
}

export interface SovereignShopItemDef {
  id: string;
  name: string;
  description: string;
  cost: number;
  maxPurchases: number;
  upgradeKey?:
    | 'sovAttune'
    | 'sovBossResilience'
    | 'sovBossPrecision'
    | 'sovOverforgeTome'
    | 'sovSealTithe';
  chargeKind?: 'awakened_keystone' | 'emberborn_horn' | 'pet_bond_elixir' | 'reliquary';
}

export type WorldTier = 1 | 2 | 3 | 4 | 5;
export type GameModeId = 'standard' | 'hardcore' | 'ironman' | 'turbo';

export interface PersonalRecords {
  biggestHit: number;
  biggestHitTarget?: string | null;
  highestDps: number;
  longestKillStreak: number;
  fastestBossKillMs: Record<string, number>;
  highestDungeonFloor: number;
  bestSingleGoldDrop: number;
  totalPlaytimeMs: number;
  activeOpenPlaytimeMs?: number;
  rarestDropLabel?: string | null;
  rarestDropChancePct?: number | null;
  bossRushStandardBestMs?: number | null;
  bossRushApexBestMs?: number | null;
  bossRushZoneBestMs?: number | null;
  weeklyTrialBestMs?: number | null;
  bossRushBestWave?: number;
  elitesSlain?: number;
  tavernBountiesCompleted?: number;
  merchantTradesCompleted?: number;
}

export type EliteAffixId = 'vampiric' | 'armored' | 'hasted' | 'voltaic';
export type BossRushTier = 'zone_gauntlet' | 'standard' | 'apex';
export type WeeklyTrialModifierId =
  | 'glass_cannon'
  | 'archery_only'
  | 'sorcery_only'
  | 'melee_only'
  | 'vampiric_no_food'
  | 'speed_blitz';

export interface WeeklyTrialProgress {
  weekKey: string;
  claimedTiers: Array<'bronze' | 'silver' | 'gold'>;
  bestWaveThisWeek: number;
  bestTimeMsThisWeek?: number | null;
  totalGoldClears: number;
}
export type StylePerkFxKind = 'sunder' | 'execute' | 'double_arrow' | 'frost_chill' | 'chain_arc';
export type TavernTaskKind = 'kill' | 'elite' | 'dungeon_floor' | 'boss' | 'gather' | 'masterwork' | 'salvage' | 'bones' | 'chest';

export interface TavernBountyRewards {
  gold?: number;
  seals?: number;
  threads?: number;
  bountyMarks?: number;
  emberDust?: number;
  itemId?: string;
  itemQty?: number;
}

export interface TavernBountyState {
  id: string;
  cadence: 'daily' | 'weekly';
  kind: TavernTaskKind;
  title: string;
  target: number;
  progress: number;
  claimed: boolean;
  rewards: TavernBountyRewards;
}

export interface TavernBoardState {
  dayKey: string;
  weekKey: string;
  dailies: TavernBountyState[];
  weeklies: TavernBountyState[];
  weeklyBonusClaimed: boolean;
}

export interface WorldTierDef {
  tier: WorldTier;
  roman: string;
  name: string;
  rebirthReq: number;
  enemyHpMult: number;
  enemyHitMult: number;
  enemyDrBonus: number;
  rewardMult: number;
  pinnacleLuckMult: number;
  bonusSeals: number;
  voidCrystalBonusPct: number;
  accent: string;
  summary: string;
}

export type LootRouteCategory =
  | 'materials'
  | 'bones'
  | 'food'
  | 'consumables'
  | 'chests'
  | 'gear_normal'
  | 'gear_rare';

export interface SlayerShopItemDef {
  id: string;
  name: string;
  description: string;
  cost: number;
  maxPurchases: number;
  itemRewardId?: string;
  upgradeKey?:
    | 'autoSlayer'
    | 'autoSwitchLoadout'
    | 'slayerBlessingSlot'
    | 'slayerPhoenixWard'
    | 'slayerSurgeCharge'
    | 'slayerOverdriveDur'
    | 'slayerOverdrivePow'
    | 'slayerSpecCd'
    | 'slayerVariantLure'
    | 'slayerBossDmg'
    | 'slayerCritDmg'
    | 'slayerChestLuck'
    | 'slayerScroll'
    | 'mythicPass'
    | 'slayerDamage'
    | 'slayerSpeed'
    | 'slayerDrop'
    | 'slayerWard'
    | 'slayerLifesteal'
    | 'slayerPrayer'
    | 'slayerFrenzy';
  hazardResist?: number;
}

export type FactionOrderKind =
  | 'kills'
  | 'boss_kills'
  | 'dungeon_floors'
  | 'skill_actions'
  | 'donate_item'
  | 'donate_gold';

export interface FactionOrderState {
  id: string;
  templateId: string;
  name: string;
  description: string;
  kind: FactionOrderKind;
  targetQty: number;
  targetItemId?: string;
  targetSkillId?: SkillId;
  baseline?: number;
  repReward: number;
  goldReward: number;
}

export interface FactionDef {
  id: FactionId;
  name: string;
  title: string;
  color: string;
  description: string;
  oathBonusLabel: string;
  oathModifiers: ModifierBundle;
  rankPassiveLabel: string;
  rankModifiersPerLevel: ModifierBundle;
  bounties: Array<{
    id: string;
    name: string;
    description: string;
    kind: 'donate_item' | 'donate_gold' | 'kills';
    targetItemId?: string;
    targetQty: number;
    repReward: number;
    goldReward: number;
  }>;
}

export type EggTierId = 'egg_verdant' | 'egg_ember' | 'egg_astral';

export interface IncubatorSlotState {
  slotIndex: number;
  eggId: EggTierId | null;
  elapsedMs: number;
  hatchTimeMs: number;
  ready: boolean;
  warmed?: boolean;
}

export interface PetDef {
  id: string;
  name: string;
  sourceLabel: string;
  sourceSkill?: SkillId;
  sourceActionIds?: string[];
  sourceExpeditionId?: BeastExpeditionId;
  sourceZoneId?: string;
  sourceBossId?: string;
  sourceType: 'skill' | 'combat' | 'dungeon' | 'boss' | 'egg';
  dropChance: number;
  spriteKey: string;
  spriteFilter?: string;
  passiveLabel: string;
  passiveModifiers: ModifierBundle;
  companionSkillName: string;
  companionSkillKind: 'strike' | 'mend' | 'aegis' | 'hex';
  companionSkillIntervalMs: number;
  companionSkillPower: number;
}

export interface ShopUpgradeDef {
  id: string;
  store: 'qol' | 'hunting';
  name: string;
  description: string;
  baseCost: number;
  costScale: number;
  maxLevel: number;
  currency: 'gold' | 'huntingTrophies';
  modifiersPerLevel?: ModifierBundle;
  effectLabel: string;
}

export type BattlefieldAuraId =
  | 'none'
  | 'ember_halo'
  | 'frost_mist'
  | 'void_crackles'
  | 'solar_crown'
  | 'astral_orbit'
  | 'bloodmoon_veil';

export interface WorldEventChallengeState {
  slotKey: string;
  eventId: string;
  progress: number;
  target: number;
  claimed: boolean;
}

export type TavernRelicDraftTier = 'solid' | 'rare' | 'jackpot';

export interface TavernRelicDraftCard {
  id: string;
  tier: TavernRelicDraftTier;
  title: string;
  subtitle: string;
  spriteKey: string;
  spriteFilter?: string;
  items?: Array<{ itemId: string; qty: number }>;
  jewelId?: string;
  jewelQty?: number;
  gold?: number;
  bountyMarks?: number;
  surgeCharge?: number;
}

export interface TavernRelicDraftState {
  cycleId: number;
  pickedIndex: number | null; // 0 | 1 | 2 once drafted for this Merchant cycle
  cards: TavernRelicDraftCard[];
}

export interface WorldEventDef {
  id: string;
  name: string;
  description: string;
  color: string;
  modifiers: ModifierBundle;
}

export type EquipmentSetIndex = 0 | 1 | 2 | 3;

export type EmberEchoId =
  | 'echo_twin_strike'
  | 'echo_prismatic_anvil'
  | 'echo_chrono_surge'
  | 'echo_soul_harvest'
  | 'echo_boss_breaker'
  | 'echo_artisan_echo'
  | 'echo_crown_of_concord';

export type RebirthTrialId =
  | 'trial_ironclad'
  | 'trial_glass_cannon'
  | 'trial_apex_hunt'
  | 'trial_ascetic_rush';

export interface EmberEchoDef {
  id: EmberEchoId;
  name: string;
  rebirthReq: number;
  description: string;
  badgeLabel: string;
  modifiers: ModifierBundle;
}

export interface RebirthTrialDef {
  id: RebirthTrialId;
  name: string;
  description: string;
  drawbackLabel: string;
  rewardLabel: string;
  modifiers: ModifierBundle;
  enemyHpMult?: number;
  enemyHitMult?: number;
  disableCombatFood?: boolean;
  disableFrenzy?: boolean;
  shinyMonsterMult?: number;
  shinyGearMult?: number;
  shardBonusPct?: number;
}

export interface ChallengeDef {
  id: string;
  title: string;
  description: string;
  category: 'combat' | 'skilling' | 'economy' | 'rebirth';
  rebirthReq?: number;
  target: number;
  rewardLabel: string;
  rewardGold: number;
  rewardItems?: ActionIngredient[];
  rewardRebirthShards?: number;
  modifiers: ModifierBundle;
}

export interface QuestDef {
  id: string;
  title: string;
  description: string;
  kind:
    | 'skill_level'
    | 'total_level'
    | 'kills'
    | 'gold_earned'
    | 'dungeon_floor'
    | 'boss_kill'
    | 'pet_count'
    | 'craft_count'
    | 'salvage_count'
    | 'faction_rank'
    | 'chest_count'
    | 'unique_count'
    | 'shiny_count'
    | 'farm_harvests'
    | 'agility_trials'
    | 'goblin_kills'
    | 'rebirth_count'
    | 'slot_empower_total'
    | 'skilling_pieces_count'
    | 'bone_offerings'
    | 'pinnacle_boss_kills';
  skillId?: SkillId;
  bossId?: string;
  rebirthReq?: number;
  target: number;
  rewardGold: number;
  rewardItems: ActionIngredient[];
  rewardSlayerCoins?: number;
  rewardRebirthShards?: number;
  rewardFrenzySec?: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: 'combat' | 'skilling' | 'collection' | 'endgame';
  target: number;
  statKey: string;
  bonusLabel: string;
  modifiers: ModifierBundle;
}

export interface RebirthTalentDef {
  id: string;
  name: string;
  description: string;
  branch?: 'economy' | 'warfare' | 'artisan' | 'mastery';
  maxRank: number;
  costPerRank: number;
  costScale: number;
  modifiersPerRank: ModifierBundle;
}

export interface ActiveRandomEvent {
  id: string;
  title: string;
  description: string;
  spriteKey: string;
  tone: 'gold' | 'emerald' | 'violet' | 'crimson';
  rewardLabel: string;
  gold?: number;
  itemId?: string;
  itemQty?: number;
  frenzyCharge?: number;
  slayerCoins?: number;
  trophies?: number;
  expiresAtMs: number;
}

export interface CultivatingPlot {
  id: string;
  plotType: 'allotment' | 'herb' | 'spirit';
  unlocked: boolean;
  unlockCost: number;
  seedId: string | null;
  plantedAt: number | null;
  elapsedMs: number;
  growTimeMs: number;
  compostApplied: boolean;
  ready: boolean;
}

export interface ActiveSkillTask {
  skillId: NonCombatSkillId;
  actionId: string;
  secondaryActionId?: string;
  progressMs: number;
  secondaryProgressMs?: number;
  startedAt: number;
  xpGainedSession: number;
  itemsGainedSession: number;
}

export interface ActiveCombatState {
  mode: 'zone' | 'dungeon' | 'boss' | 'boss_rush' | 'ambush' | 'weekly_trial';
  zoneId?: string;
  monsterId: string;
  weeklyTrialId?: WeeklyTrialModifierId;
  weeklyTrialWeekKey?: string;
  weeklyTrialWave?: number;
  weeklyTrialStartMs?: number;
  ambushKind?: AmbushKind;
  ambushLevel?: number;
  ambushExpiresAtMs?: number;
  ambushReturnZoneId?: string;
  ambushReturnMonsterId?: string;
  enemyVariant?: MonsterVariant;
  isEliteWanted?: boolean;
  eliteAffixes?: EliteAffixId[];
  eliteVoltaicCount?: number;
  sunderStacks?: number;
  momentumStacks?: number;
  magicCastCount?: number;
  enemyChilledHits?: number;
  lastStylePerkSeq?: number;
  lastStylePerkKind?: StylePerkFxKind;
  bossRushTier?: BossRushTier;
  bossRushIndex?: number;
  bossRushTotal?: number;
  bossRushRunStartMs?: number;
  bossRushFoodRemaining?: number;
  bossRushSealsEarned?: number;
  dungeonId?: string;
  dungeonFloor?: number;
  bossId?: string;
  enemyHp: number;
  enemyMaxHp: number;
  enemyPhase: 1 | 2;
  enemyAttackProgressMs: number;
  enemyAttackCount: number;
  enemyTelegraph: string | null;
  playerAttackProgressMs: number;
  petCooldownProgressMs: number;
  startedAt?: number;
  fightElapsedMs?: number;
  respawnTimerMs: number;
  killsThisSession: number;
  goldThisSession: number;
  xpThisSession: number;
  lastDamageDealt: number;
  lastDamageTaken: number;
  lastEnemyHitWasCrit?: boolean;
  lastHitSeq: number;
  lastSpecialSeq?: number;
  lastHitCrit: boolean;
  lastHitSpecial?: boolean;
  lastPlayerHitSeq: number;
  lastHealSeq: number;
  lastHealAmount: number;
  lastPetEvent: string | null;
  lastPetEventSeq: number;
  drownedGraceUsed?: boolean;
  emberReviveUsed?: boolean;
  nextEnemyChilled?: boolean;
  aegisWardActive?: boolean;
  combatSurgeCharge?: number;
  combatOverdriveMs?: number;
  specialCooldownMs?: number;
  guardActive?: boolean;
  guardCooldownMs?: number;
  lastCounterSeq?: number;
  lastCounterBanner?: string;
  setProcHitCount?: number;
  voidWardActive?: boolean;
  lastSetProcSeq?: number;
  lastSetProcLabel?: string;
  dungeonRunBoons?: Record<string, number>;
  pendingDungeonBoonOffer?: string[] | null;
  pendingDungeonBoonTimerMs?: number;
  pendingDungeonBoonFloor?: number;
  recentLogs: string[];
}

export interface SlayerTaskState {
  tier: SlayerTierDef['id'];
  monsterId: string;
  required: number;
  progress: number;
  rewardCoins: number;
  rewardSeals?: number;
  isBossContract?: boolean;
  bossId?: string;
}

export interface OfflineReport {
  elapsedMs: number;
  cappedMs: number;
  offlineEfficiency?: number;
  effectiveActionMs?: number;
  activityLabel: string;
  xpBySkill: Partial<Record<SkillId, number>>;
  levelsGained: Array<{ skillId: SkillId; from: number; to: number }>;
  itemsGained: Record<string, number>;
  itemsConsumed: Record<string, number>;
  goldGained: number;
  slayerCoinsGained: number;
  kills: number;
  floorsCleared: number;
  petsFound: string[];
  died: boolean;
  farmHarvests: number;
  eggsReady?: number;
  sovereignSealsGained: number;
  autoSoldCount: number;
  autoSoldGold: number;
  autoSalvagedCount: number;
  rareHighlights: string[];
}

export interface ChestBonusHighlights {
  jackpotCount: number;
  surgeChargeGained: number;
  jewelsFound: Record<string, number>;
  mapsFound: Record<string, number>;
  emberbornLures: number;
  awakenedCharges: number;
  sovereignSeals: number;
  insightTomeXp: number;
  insightTomeSkillId: SkillId | null;
  bountyMarksGained?: number;
  chainedMapId?: string;
  ancientRelicJackpot?: boolean;
}

export interface ChestOpenResult {
  chestId: string;
  opened: number;
  gold: number;
  items: Record<string, number>;
  bonuses?: ChestBonusHighlights;
  titleOverride?: string;
  subtitleOverride?: string;
}

export interface ToastItem {
  id: number;
  title: string;
  body?: string;
  tone: 'gold' | 'emerald' | 'violet' | 'crimson' | 'info';
  spriteKey?: string;
  count?: number;
  createdAt: number;
}

export type LoadoutStatPriority =
  | 'balanced'
  | 'dps'
  | 'tank'
  | 'loot'
  | 'xp'
  | 'speed'
  | 'yield'
  | 'active_skill';

export type BlessingPresetKey = 'melee' | 'ranged' | 'magic' | 'skilling';

export interface CombatFocusTarget {
  mode: 'zone' | 'boss';
  zoneId?: string;
  monsterId?: string;
  bossId?: string;
  nonce: number;
}

export type ShopSortMode = 'default' | 'price_asc' | 'price_desc' | 'affordable' | 'name';

export interface ActivityStoppedAlert {
  kind: 'out_of_materials' | 'disassembly_done' | 'heist_ko' | 'agility_ko' | 'combat_ko';
  title: string;
  reason: string;
  skillId?: NonCombatSkillId;
  actionName?: string;
  spriteKey?: string;
  sessionXp?: number;
  sessionItems?: number;
  missingInputs?: Array<{
    itemId: string;
    needed: number;
    have: number;
    sourceSkill: NonCombatSkillId | null;
  }>;
}

export interface EggHatchRevealItem {
  eggId: EggTierId;
  eggName: string;
  eggSpriteKey: string;
  eggColor: string;
  isDuplicate: boolean;
  pityTriggered: boolean;
  petId?: string;
  petName?: string;
  petSpriteKey?: string;
  petSpriteFilter?: string;
  petPassiveLabel?: string;
  petSkillName?: string;
  dupeBondXp?: number;
  dupeTargetPetName?: string;
  dupeDust?: number;
  dupeGold?: number;
  pityStreak?: number;
}

export interface GameSettings {
  theme: ThemeId;
  uiScale: number;
  autoFitUi?: boolean;
  shopSortMode?: ShopSortMode;
  shopHideMaxed?: boolean;
  calmNotifications?: boolean;
  rareDropBanners?: boolean;
  celebrationPopupsMode?: CelebrationPopupsMode;
  calmVisuals?: boolean;
  winterSnowMode?: WinterSnowMode;
  dungeonBoonFocus?: DungeonBoonFocus;
  lastView?: ViewId;
  showSkillStoppedPopup?: boolean;
  showCombatStoppedPopup?: boolean;
  skipEggHatchAnimation?: boolean;
  showAllLockedContent?: boolean;
  showTooltips: boolean;
  itemTooltipMode?: 'icon' | 'tile';
  showSkillProgressBars: boolean;
  enableToasts: boolean;
  enableRandomEvents: boolean;
  enableAdventureLog: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  musicEnabled: boolean;
  musicVolume: number;
  musicTrackId?: MusicTrackId;
  musicPlayMode?: MusicPlayMode;
  notificationSoundPack?: NotificationSoundPack;
  minimizeToTray: boolean;
  nativeNotifications: boolean;
  autoSaveIntervalSec: number;
  compactMode: boolean;
  pickerHideSupersededNormal?: boolean;
  pickerHideSupersededShiny?: boolean;
  pickerHideUnusable?: boolean;
  pickerUpgradesOnly?: boolean;
  pickerMatchStyle?: boolean;
  pickerSortMode?: 'level' | 'power' | 'rarity' | 'upgrade' | 'style';
  syncToolsAcrossLoadouts?: boolean;
  oledBlack?: boolean;
  feedHiddenCategories?: Array<AdventureLogEntry['category']>;
  adventureFeedHeightPx?: number;
  combatArenaMode?: '3d' | '2d';
  combatHeroDisplay?: 'fighter' | 'portrait';
  arenaWeatherEnabled?: boolean;
  hideClaimedQuests?: boolean;
  hideCompletedChallenges?: boolean;
  hideFoundUniques?: boolean;
  hideUnlockedAchievements?: boolean;
  muteWhenMinimized?: boolean;
  hideOnboardingGuide?: boolean;
  highReadability?: boolean;
  loadoutPriorities?: Partial<Record<EquipmentSetIndex, LoadoutStatPriority>>;
  autoEquipExcludedSlots?: EquipmentSlot[];
  protectEternalPinnacle?: boolean;
  shopWishlist?: string[];
  lastCombatZoneId?: string;
  lastCombatTab?: 'zones' | 'dungeons' | 'bosses' | 'slayer';
  eventChimeEnabled?: boolean;
  farmPreferredSeeds?: Partial<Record<'allotment' | 'herb' | 'spirit', string>>;
  sidebarCollapsed?: boolean;
  inventoryCollapsed?: boolean;
  compactInventory?: boolean;
  skillSortMode?: 'level' | 'xp_hr' | 'xp_action' | 'fastest';
  skillHideLocked?: boolean;
  skillCraftableOnly?: boolean;
  autoEngageAmbush?: boolean;
  lastSeenChangelogVersion?: string;
}

export interface EquipmentLoadout {
  weapon: string | null;
  offhand: string | null;
  helm: string | null;
  body: string | null;
  legs: string | null;
  ring: string | null;
  ring2: string | null;
  amulet: string | null;
  cape: string | null;
  toolPickaxe: string | null;
  toolHatchet: string | null;
  toolRod: string | null;
  potion: string | null;
}

export type DungeonBoonFocus = 'offense' | 'defense' | 'loot';

export type MusicTrackId =
  | 'hearth'
  | 'woods'
  | 'crypts'
  | 'forge'
  | 'frostpeak'
  | 'astral'
  | 'tavern'
  | 'harbor'
  | 'citadel'
  | 'shadow'
  | 'void'
  | 'throne';
export type MusicPlayMode = 'auto_cycle' | 'shuffle' | 'pinned' | 'auto_zone';
export type NotificationSoundPack = 'kalimba' | 'crystal' | 'tavern' | 'woodblock' | 'arcane';

export type SortMode = 'rarity' | 'style' | 'levelReq' | 'levelReqAsc' | 'slot' | 'value' | 'type' | 'qty' | 'name';

export type AutoFilterMode = 'keep' | 'sell' | 'salvage';

export interface AutoLootRules {
  autoSellEnabled: boolean;
  autoSalvageEnabled: boolean;
  gearByRarity: Record<Rarity, AutoFilterMode>;
  normalIfUpgradedOwned: AutoFilterMode;
  protectShiny: boolean;
  protectUnique: boolean;
  protectUndiscovered: boolean;
  protectTools: boolean;
  applyToCraftedGear: boolean;
  itemOverrides: Record<string, AutoFilterMode>;
}

export type BankTabRule =
  | 'melee'
  | 'ranged'
  | 'magic'
  | 'hybrid'
  | 'accessories'
  | 'tools'
  | 'skilling'
  | 'metals'
  | 'crafting'
  | 'wood'
  | 'bones'
  | 'food'
  | 'fish'
  | 'seeds'
  | 'potions'
  | 'chests'
  | 'unique'
  | 'shiny'
  | 'eternal';

export type ItemTag = BankTabRule;

export interface BankTab {
  id: string;
  name: string;
  itemIds: string[];
  rules?: BankTabRule[];
  itemOrder?: string[];
  excludedItemIds?: string[];
}

export interface ContractDef {
  id: string;
  kind: 'mine' | 'chop' | 'fish' | 'smelt' | 'craft' | 'kill' | 'cook' | 'harvest' | 'chest' | 'steal' | 'tame';
  title: string;
  target: number;
  rewardGold: number;
  rewardItemId?: string;
  rewardItemQty?: number;
  rewardSurge?: number;
}

export interface ContractState extends ContractDef {
  progress: number;
  claimed: boolean;
}

export interface GameState {
  version: number;
  characterName: string;
  characterCreated: boolean;
  characterAppearance: CharacterAppearance;
  raceId?: RaceId | null;
  defeatedZoneBossIds?: string[];
  gameMode?: GameModeId;
  hardcoreFallen?: boolean;
  hardcoreFallenAt?: number | null;
  hardcoreFallenBy?: string | null;
  activeTitleId?: string | null;
  notifiedTitleIds?: string[];
  unseenTitleIds?: string[];
  pinnedBadgeIds?: string[];
  notifiedBadgeIds?: string[];
  unseenBadgeIds?: string[];
  unlockedExclusiveIds?: string[];
  personalRecords?: PersonalRecords;
  petDryCounts?: Record<string, number>;
  saveSlot: number;
  createdAt: number;
  lastSavedAt: number;
  totalPlaytimeMs: number;
  activeOpenPlaytimeMs?: number;
  visitedBank?: boolean;
  pendingAmbush?: WanderingAmbushOffer | null;
  lastAmbushAtMs?: number;
  ambushesDefeated?: number;
  activeTreasureTrail?: ActiveTreasureTrail | null;
  treasureMapsCompleted?: number;
  ownedJewels?: Record<string, number>;
  itemSockets?: Record<string, Array<string | null>>;

  // Core currencies
  gold: number;
  slayerCoins: number;
  bountyStreak?: number;
  sovereignSeals?: number;
  sovereignUpgrades?: Record<string, number>;
  unlockedStylePerks?: string[];
  bossRushMilestonesClaimed?: number[];
  weeklyTrial?: WeeklyTrialProgress;
  wantedContractRemainingMs?: number;
  tavernBoard?: TavernBoardState;
  merchantPurchases?: Record<string, number>;
  merchantRerolls?: Record<number, number>;
  lastMerchantCycleNotified?: number;
  attunedBossId?: string | null;
  awakenedBossCharges?: number;
  emberbornLureCharges?: number;
  worldTier?: WorldTier;
  lootCategoryRoutingEnabled?: boolean;
  lootCategoryRoutes?: Partial<Record<LootRouteCategory, LootRouteMode>>;
  huntingTrophies: number;
  rebirthShards: number;
  rebirthCount: number;
  totalGoldEarned: number;

  // Skills
  skills: Record<SkillId, { xp: number; level: number }>;

  // Inventory & Equipment
  inventory: Record<string, number>; // 32 stackable slots on right sidebar
  lootBox: Record<string, number>; // Monster loot inventory under the monster
  lootRouteMode: LootRouteMode;
  bank: Record<string, number>;
  bankTabs: BankTab[];
  bankPlaceholders?: string[];
  bankPlaceholdersEnabled?: boolean;
  lockedItems: Record<string, boolean>;
  maxBankSlots: number;
  equipmentSets: [EquipmentLoadout, EquipmentLoadout, EquipmentLoadout, EquipmentLoadout];
  activeEquipmentSet: EquipmentSetIndex;
  itemRefinement: Record<string, number>;
  slotEmpowerLevels?: Partial<Record<EquipmentSlot, number>>;
  activePotionCharges: Record<string, number>;
  equippedFoodId: string | null;
  autoEquipBestGearEnabled?: boolean;
  autoEquipSkillingGearEnabled?: boolean;
  autoPlantEmptyEnabled?: boolean;
  autoCompostEnabled?: boolean;
  autoQuickDashEnabled?: boolean;
  autoRestockPotionEnabled?: boolean;
  emberforgedPityCounter?: number;
  phoenixWardCooldownMs?: number;
  lastSaleUndo?: { itemId: string; qty: number; gold: number; source: 'inventory' | 'bank'; expiresAt: number } | null;

  // Combat & Resources
  currentHp: number;
  prayerPoints: number;
  combatStyle: CombatStyle;
  meleeStance: MeleeStance;
  combatXpTargets: CombatXpTargets;
  combatDefenceSplitByStyle?: Partial<Record<CombatStyle, DefenceXpSplitPct>>;
  autoEatEnabled: boolean;
  autoSpecialEnabled?: boolean;
  autoSwitchLoadoutEnabled?: boolean;
  autoEquipBountyHelmEnabled?: boolean;
  bountyHelmSavedBySet?: Partial<Record<EquipmentSetIndex, string | null>>;
  activePrayers: string[];
  blessingPresets?: Partial<Record<BlessingPresetKey, string[]>>;
  autoSwitchBlessingsEnabled?: boolean;
  notifiedProgressionUnlocks?: string[];
  activeTask: ActiveSkillTask | null;
  activeCombat: ActiveCombatState | null;
  slayerTask: SlayerTaskState | null;
  slayerTasksByTier?: Partial<Record<SlayerTierDef['id'], SlayerTaskState>>;
  slayerUpgrades: Record<string, number>;
  autoSlayerEnabled: boolean;

  // Dungeons & Bosses
  dungeonCheckpoints: Record<string, number>;
  dungeonBestFloors: Record<string, number>;
  dungeonAutoExit: Record<string, number>;
  dungeonHardcoreRepeat: Record<string, boolean>;
  dungeonClaimedMilestones: Record<string, number[]>;
  bossKills: Record<string, number>;
  bossFirstCleared: Record<string, boolean>;
  monsterKills: Record<string, number>;

  // Skilling state
  miningOreHp: Record<string, number>;
  miningOreRespawnMs: Record<string, number>;
  bonfireRemainingMs: number;
  bonfireBonusPct: number;
  cultivatingPlots: CultivatingPlot[];
  autoReplantEnabled: boolean;
  autoOpenChestsEnabled: boolean;
  autoEquipPetEnabled: boolean;
  autoBuryBonesEnabled: boolean;
  autoBankSkillingEnabled: boolean;
  autoFactionEnabled: boolean;
  autoLootRules: AutoLootRules;
  pinnedViews: ViewId[];
  activeRandomEvent: ActiveRandomEvent | null;
  autoClaimRandomEventsUnlocked?: boolean;
  autoClaimRandomEventsEnabled?: boolean;
  autoEquipBestToolUnlocked?: boolean;
  autoEquipBestToolEnabled?: boolean;
  secondaryPetId?: string | null;
  attunedWorldEventId?: string | null;
  adventureLog: AdventureLogEntry[];
  randomEventsClaimed: number;
  loginStreak: number;
  lastDailyClaimDay: string | null;

  // Support Systems (Shadow Trials Agility rework)
  agilityCourse?: Array<string | null>;
  agilityTrialId: string;
  agilityStance: AgilityStance;
  agilityCombo: number;
  agilityBestCombo: number;
  agilityTrialsCompleted: number;
  agilityDashCooldownMs: number;

  // Realm Systems
  factionRep: Record<FactionId, number>;
  swornFaction: FactionId | null;
  factionBountiesCompleted: number;
  factionKillBountyBase?: Record<string, number>;
  factionOrders?: Partial<Record<FactionId, FactionOrderState[]>>;
  factionOrdersDay?: string;
  factionFreeShuffleUsedDay?: Partial<Record<FactionId, string>>;
  skillActionCounts?: Partial<Record<SkillId, number>>;
  totalDungeonFloorsCleared?: number;
  ownedPets: string[];
  activePetId: string | null;
  supportPetId?: string | null;
  petBondXp?: Record<string, number>;
  awakenedPets?: string[];
  incubatorSlots?: IncubatorSlotState[];
  totalEggsHatched?: number;
  eggDupeStreak?: Partial<Record<EggTierId, number>>;
  beastcraftUseBait?: boolean;
  beastExpeditions?: BeastExpeditionSlot[];
  beastAutoDispatch?: boolean;
  totalExpeditionsCompleted?: number;
  qolUpgrades: Record<string, number>;
  huntingUpgrades: Record<string, number>;
  rebirthTalents: Record<string, number>;
  treasuryTithesThisRebirth?: number;
  treasuryFrenzyBuysThisRebirth?: number;
  treasuryBuysByOffer?: Record<string, number>;
  equippedEmberEchoes: EmberEchoId[];
  activeRebirthTrials: RebirthTrialId[];
  claimedChallenges: string[];
  challengeStats: Record<string, number>;
  claimedQuests: string[];
  unlockedAchievements: string[];
  discoveredItems: string[];

  // Counters
  totalKills: number;
  totalCrafts: number;
  totalChestsOpened: number;
  totalItemsSalvaged: number;
  artisanThreads: number;
  luckyDropsFound: number;
  totalDeaths: number;
  totalActionsCompleted: number;
  totalFarmHarvests: number;
  bonesOffered?: number;
  totalTimePlayedRebirthMs: number;

  // Fun & Momentum Gameplay Systems
  surgeCharge: number; // 0..100 — triggers Golden Frenzy
  frenzyRemainingMs: number; // Golden Frenzy (+100% Speed, +50% Double, +35% XP, +30% DMG, max 60s)
  killStreak: number; // consecutive combat kills (+1% Gold & +0.5% Drop per kill, capped)
  bestKillStreak: number;
  luckyFinds: number;
  goblinsSlain: number;
  shinyFound: number;
  eternalFound?: number;
  activeBlessing?: ShrineBlessing | null;
  contracts?: ContractState[];

  // World event
  worldEventSeedOffset: number;
  worldEventChallenge?: WorldEventChallengeState | null;
  tavernRelicDraft?: TavernRelicDraftState | null;
  activeBattlefieldAura?: BattlefieldAuraId;

  // Metadata for fast slot previews
  metaTotalLevel: number;
  metaCombatLevel: number;

  // Settings
  settings: GameSettings;
}

export interface ComputedModifiers {
  globalXpMult: number;
  combatXpMult: number;
  skillXpMult: (skillId: SkillId) => number;
  intervalMult: (skillId: SkillId) => number;
  masterworkChance: (skillId: SkillId) => number;
  doublingChance: (skillId: SkillId) => number;
  goldMult: number;
  dropRateMult: number;
  petChanceMult: number;
  attackBonus: number;
  strengthBonus: number;
  defenceBonus: number;
  rangedAttack: number;
  rangedStrength: number;
  magicAttack: number;
  magicDamagePct: number;
  damageMult: (style: CombatStyle) => number;
  accuracyMult: number;
  evasionMult: number;
  damageReduction: number;
  styleDrAdjust: Record<CombatStyle, number>;
  maxHp: number;
  maxPrayer: number;
  attackIntervalMs: number;
  critChance: number;
  critDamageMult: number;
  armorPenPct?: number;
  lifestealPct: number;
  prayerCostMult: number;
  autoEatTier: number;
  autoEatThresholdPct: number;
  foodHealingMult: number;
  slayerCoinsMult: number;
  hazardResist: number;
  farmYieldMult: number;
  farmSpeedMult: number;
  chestLuckPct: number;
  thievingSuccessBonus: number;
  huntingTrophyMult: number;
  eggHatchSpeedMult?: number;
  petBondXpMult?: number;
  beastcraftPowerMult?: number;
  agilityDodgeBonus: number;
  frenzyDurationMs: number;
  combatSurgeGainMult: number;
  overdriveDurationMs: number;
  overdrivePowerRank: number;
  specialCooldownMs: number;
  shinyMonsterChance: number;
  shinyGearChanceMult: number;
  salvageMatBonusPct: number;
  salvageUpgradeChanceBonus: number;
  disableCombatFood: boolean;
  disableFrenzy: boolean;
  trialEnemyHpMult: number;
  trialEnemyHitMult: number;
  trialShardBonusPct: number;
  activeEchoes: Set<EmberEchoId>;
  activeTrials: Set<RebirthTrialId>;
  maxKillStreak: number;
  bossDamageMult: number;
  collectionMilestoneCount: number;
  uniqueEffects: Set<string>;
  activeSetBonuses: Array<{ setId: ArmorSetId; name: string; count: number; label: string }>;
  activeSetProcs: Set<ArmorSetProcId>;
  protectStyles: Set<CombatStyle>;
  toolSpeedPct: (skillId: SkillId) => number;
  toolYieldPct: (skillId: SkillId) => number;
  maxOfflineHours: number;
  offlineEfficiency: number;
  maxRefinementRank: number;
  bountyTaskDamagePct: number;
  bountyTaskAccuracyPct: number;
  bountyTaskDropPct: number;
  pinnacleLuckMult: number;
  bossDrBonus: number;
  bossPrecisionPct: number;
  bossCritPct: number;
  overforgeCrystalDiscountPct: number;
  overforgeSuccessBonusPct: number;
  rawStatSummary: {
    damageRawPct: number;
    damageEffectiveMult: number;
    xpRawPct: number;
    xpEffectiveMult: number;
    goldRawPct: number;
    goldEffectiveMult: number;
    dropRawPct: number;
    dropEffectiveMult: number;
    drRawPct: number;
    drEffectivePct: number;
    gearAndActiveDrPct?: number;
    passiveDrRawPct?: number;
    passiveDrEffectivePct?: number;
    lifestealRawPct: number;
    lifestealEffectivePct: number;
  };
}

export interface RoyalTreasuryOfferDef {
  id: string;
  name: string;
  description: string;
  baseGoldCost: number;
  costScale?: number;
  rebirthReq?: number;
  kind: 'item' | 'frenzy' | 'shard_tithe' | 'awakened_keystone';
  itemId?: string;
  itemQty?: number;
  shardsGranted?: number;
  chargesGranted?: number;
  allowBulk?: boolean;
}

export interface StatSourceRow {
  source: string;
  damagePct: number;
  damageReductionPct: number;
  lifestealPct: number;
  attackSpeedPct: number;
  critChancePct: number;
  globalXpPct: number;
  goldPct: number;
  dropRatePct: number;
  doublingPct: number;
  intervalReductionPct: number;
}

export interface StatBreakdown {
  rows: StatSourceRow[];
  totals: StatSourceRow;
  activePetCount: number;
  inactivePetCount: number;
  totalOwnedPets: number;
  frenzyActive: boolean;
  weaponIntervalMs: number;
  relativeFloorMs: number;
}
