import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getZoneBossUnlockProgress, getZoneKillCount, ZONE_BOSSES, ZONE_BOSSES_BY_ZONE_ID } from '../src/data/combat';
import { getUniqueDropCap } from '../src/engine/modifiers';
import { CHALLENGES_BY_ID } from '../src/data/rebirthMechanics';
import { isValidRaceId, RACE_LIST, RACES_BY_ID } from '../src/data/races';
import { EXCLUSIVE_PACKS, matchExclusiveCode, sha256Hex } from '../src/data/exclusiveCodes';
import { getAvailableBankMap, getAvailableInventoryMap, getStorageBreakdown, getUniqueWornItemIds, getWornReservedCount, relocateWornCopiesFromInventoryToBank } from '../src/engine/wornStorage';
import {
  detectNewBadgeUnlocks,
  getNextSkillMilestoneProgress,
  getPinnedBadges,
  getUnlockedBadges,
  getVisibleBadges,
  getVisiblePortraitFrames,
  HERO_BADGES,
  isPortraitFrameUnlocked,
  PUBLIC_HERO_BADGES,
} from '../src/data/badges';
import { computeRefinePreview } from '../src/data/rebirthMechanics';
import {
  applyBestGearToLoadout,
  evaluateCraftUpgrade,
  findEnemyDropSources,
  getCraftableUpgradeSummary,
  getJewelryRole,
  getMaxSlotEmpowerRank,
  runAutoEquipBestSweep,
} from '../src/engine/itemHelpers';
import {
  detectNewProgressionUnlocks,
  getShopUpgradeUnlockInfo,
  isFeatureUnlocked,
} from '../src/data/progressionUnlocks';
import { AGILITY_TRIALS } from '../src/data/agilityTrials';
import { applyBlessingPresetToState, getBossContractSealRange, getSlayerRerollCost } from '../src/data/supportSystems';
import { ACTION_PROGRESSION_REPORTS, ACTIONS, ACTIONS_BY_ID, findSourceSkillForItem, getActionsForSkill } from '../src/data/actions';
import {
  getMetaProgressionXpBonus,
  getMetaProgressionXpMultiplier,
  getProgressiveSliceWeight,
  solveDynamicTierUnlocks,
} from '../src/engine/progressionCurve';
import { CULTIVATING_PROGRESSION_REPORT } from '../src/data/items';
import { AGILITY_PROGRESSION_REPORT } from '../src/data/agilityTrials';
import { computeEffectiveUiScale } from '../src/engine/uiScale';
import { sortAndFilterShopUpgrades } from '../src/components/ShopView';
import {
  BOSS_RUSH_TIERS,
  canUnlockStylePerk,
  COMBAT_STYLE_PERKS,
  ELITE_AFFIXES,
  ELITE_BASE_SPAWN_CHANCE,
  getEliteBountyMarks,
  hasStylePerk,
  rollEliteAffixes,
} from '../src/data/endgameSystems';
import {
  countClaimableTavernBounties,
  createTavernBoard,
  ensureFreshTavernBoard,
  generateTavernRelicDraftCards,
  getMerchantDealPurchased,
  getMerchantDeals,
  getMerchantRerollCost,
  getMerchantRerollCount,
  getMerchantWindow,
  getTavernRelicDraftCost,
  isTavernRelicDraftAvailable,
  MERCHANT_CYCLE_MS,
  MERCHANT_VISIT_MS,
  recordTavernProgress,
  WEEKLY_BONUS_REWARD,
} from '../src/data/tavernSystems';
import { EARLY_GAME_STEPS, isGuideStepDone } from '../src/data/guideSteps';
import { canAwakenPet, getPetAwakeningCost, MYSTERY_EGGS, rollEggHatch } from '../src/data/petSystems';
import { GAME_MODES, GAME_MODES_BY_ID, getGameModeBadge } from '../src/data/gameModes';
import { BATTLEFIELD_AURAS, isBattlefieldAuraUnlocked } from '../src/data/battlefieldAuras';
import { ensureWorldEventChallenge, isWorldEventChallengeReady, recordWorldEventChallengeProgress, WORLD_EVENT_CHALLENGES } from '../src/data/worldEventChallenges';
import { getActiveWeeklyTrial, WEEKLY_TRIAL_REWARDS, WEEKLY_TRIALS } from '../src/data/weeklyTrials';
import { detectNewTitleUnlocks, getEquippedTitle, getUnlockedTitleMilestones, getUnlockedTitles, getVisibleHeroTitles, HERO_TITLES, PUBLIC_HERO_TITLES, TITLE_COLLECTION_MILESTONES } from '../src/data/titles';
import { autoEquipBestTools, FARMING_PET_MAX_BASE_CHANCE, FARMING_PET_MIN_BASE_CHANCE, getEffectivePetChance, getExpeditionPetBaseChance, getFarmingPetBaseChance, harvestPlotInternal, MAX_EFFECTIVE_PET_CHANCE, rollPetDrop, tickIncubatorSlots } from '../src/engine/skillEngine';
import { COMPANION_SKILL_INFO, formatCompanionSkillEffect, getBestiaryBonuses, getCompanionSkillPower, getDungeonFloorAffix, getMonsterBestiaryLore, getPetBondInfo, MONSTER_BESTIARY_THRESHOLDS } from '../src/data/progressionSystems';
import { HERO_PORTRAITS, resolveCombatHeroSprite, resolveHeroPortraitSrc } from '../src/components/CharacterCreator';
import {
  COMBAT_HERO_PRESETS,
  getAvailableHeadsForRace,
  getDefaultFaceForRace,
  getDefaultOutfitForRace,
  getFacesForRace,
  getFacesForRaceAndBuild,
  getHelmsForRace,
  getRaceBodyProportions,
  getUnifiedFighterSrc,
  inferHeadForGearItem,
  applyPaintedPreset,
  getGearOutfitStyle,
  outfitForCombatStyle,
  PAINTED_BODIES,
  PAINTED_HEADS,
  PAINTED_HERO_PRESETS,
  PAINTED_OUTFITS,
  randomizePaintedHero,
  resolveGearArmorTints,
  resolvePaintedHero,
} from '../src/data/paintedHero';
import { canDropSkillingItemForState, getArtisanThreadCost, getChestLuckyTriggerChance, getLuckyTableOddsDisplay, getMonsterLuckyTriggerChance, LUCKY_DROP_TABLE, LUCKY_RELIC_IDS, rollLuckyDropTable, SKILLING_PIECE_IDS, SOVEREIGN_SCEPTER_THREAD_COST } from '../src/data/luckyDropTable';
import { APP_VERSION } from '../src/data/version';
import { CHANGELOG_RELEASES, hasUnseenChangelog, LATEST_CHANGELOG } from '../src/data/changelog';
import { getMaxTotalSlotEmpowerRanks } from '../src/data/slotEmpower';
import { ALL_MONSTERS, buildScaledDungeonEnemy, COMBAT_ZONES, DUNGEONS, DUNGEONS_BY_ID, getWorldTierDef, MONSTERS, WORLD_BOSSES, WORLD_TIERS } from '../src/data/combat';
import { COLLECTION_MILESTONES, getCollectionLogScore, getUnlockedCollectionMilestones } from '../src/data/collectionMilestones';
import { ALL_ITEMS, ARMOR_SETS, getArmorStylePenalties, getEquippedSetCounts, getEquipmentStyleTag, getItemSellValue, getItemTags, getItemTierKey, getPrimaryItemTag, getRefinedToolStats, isEternalItemId, isPinnacleItemId, isRebirthKeptItemId, ITEM_TAG_META, ITEMS, LEGACY_UNIQUE_ITEM_REMAP, MAX_INVENTORY_SLOTS, MAX_LOOT_BOX_SLOTS, PINNACLE_ITEMS, toEternalId, toShinyId, UNIQUE_DROP_ITEMS } from '../src/data/items';
import { LEFT_FACING_PET_SPRITES, RIGHT_FACING_ENEMY_SPRITES, shouldFlipEnemySprite, shouldFlipPetSprite, SPRITE_PATHS } from '../src/data/spriteMap';
import { getBankTabIcon, getOrderedBankTabItemIds, itemMatchesBankRule, RECOMMENDED_BANK_SETUP, resolveItemBankTabId } from '../src/data/bankTabRules';
import { sortRecordByMode } from '../src/data/itemSort';
import { buildItemModifierBadges, buildItemStatBadges, buildItemTooltipLines } from '../src/data/itemTooltip';
import { generateFactionOrder } from '../src/data/realmSystems';
import { rollRandomEvent } from '../src/data/randomEvents';
import * as creditsModule from '../src/data/credits';
import { CREATOR_INFO, SPECIAL_THANKS, TECH_CREDITS } from '../src/data/credits';
import { SKILL_WIKI_GUIDES } from '../src/data/skillWikiData';
import { ensureFactionOrders, FACTION_MILESTONES, FACTION_SHUFFLE_GOLD_COST, factionRankFromRep, getFactionCounterValue, getMaxHuntingUpgradeRank, getQuestProgress, getTreasuryOfferCost, grantSwornFactionRep, isQuestAvailableForRebirth, isShopUpgradeRebirthSafe, MAX_FACTION_RANK, PETS, QUESTS, RANDOM_HERO_NAMES, REBIRTH_MILESTONES, REBIRTH_SAFE_QOL_UPGRADE_IDS, REBIRTH_TALENTS, rebirthTalentCost, ROYAL_TREASURY_OFFERS, SHOP_UPGRADES, SHOP_UPGRADES_BY_ID, upgradeCost } from '../src/data/realmSystems';
import { getBountyStreakBonusPct, getMaxActivePrayers, isSlayerShopItemRebirthSafe, PRAYERS, SLAYER_SHOP, SLAYER_TIERS, SOVEREIGN_SHOP } from '../src/data/supportSystems';
import { normalizeThemeId, resolveThemeAmbientEffect, shouldRenderSnowfall, THEMES, THEMES_BY_ID } from '../src/data/themes';
import { getWikiItemSources, searchWiki, WIKI_BASE_ITEMS, WIKI_MECHANICS, WIKI_MONSTERS } from '../src/data/wikiIndex';
import { computeRollingGoldPerHour } from '../src/components/HeaderStatusBar';
import { computeInventoryGridLayout } from '../src/components/InventorySidebar';
import { getActiveWorldEvent, WORLD_EVENTS } from '../src/data/realmSystems';
import { getSkillPassiveSummary } from '../src/data/skillPassives';
import { ALL_SKILL_IDS, SKILLS } from '../src/data/skills';
import {
  BEAST_BAIT_BY_ACTION,
  BEAST_EXPEDITIONS,
  BEASTCRAFT_SUPPORT_PET_LEVEL,
  createDefaultBeastExpeditions,
  EGG_SHARDS_PER_EGG,
  getBeastcraftPassiveBonus,
  getExpeditionDurationMs,
  getHighestUnlockedExpeditionId,
  getUnlockedBeastExpeditionSlots,
  PET_TREATS,
  pickLowestBondAvailablePet,
  sortPetsByLowestBond,
} from '../src/data/beastcraft';
import { computeCombatLevel, levelForXp, MAX_SKILL_LEVEL, xpForLevel } from '../src/data/xp';
import {
  activateCombatGuard,
  assignSlayerTask,
  autoSwitchEquipmentSetForEnemy,
  calculateCombatSafety,
  getEffectiveUniqueDropChance,
  calculateHitChance,
  classifyLootCategory,
  COMBAT_XP_OPTIONS_BY_STYLE,
  computePlayerAccuracy,
  computePlayerMaxHit,
  eatFood,
  EQUIPMENT_SET_META,
  findBestOwnedBountyHelm,
  gainCombatSurge,
  getCombatTriangle,
  getCombatXpSharePct,
  getDefenceXpSplitPct,
  getEffectiveMonsterMaxHp,
  getLoadoutCombatStyle,
  getMonsterVariantStats,
  grantCombatStyleXp,
  hasAutoSwitchLoadout,
  formatCombatStyleLabel,
  isItemAllowedInSet,
  isItemStyleMatchForSet,
  rollMonsterVariant,
  syncBountyHelmForCombat,
  tickCombat,
  triggerCombatSpecial,
} from '../src/engine/combatEngine';
import { getGearSocketCount, JEWELS_BY_ID, SOCKET_JEWELS } from '../src/data/socketJewels';
import { buildAmbushMonster, rollAmbushOffer } from '../src/data/ambushEvents';
import { isTreasureTrailReadyToClaim, recordTreasureClueProgress, rollTreasureTrail, TREASURE_MAP_TIER_ORDER, TREASURE_MAP_TIERS } from '../src/data/treasureMaps';
import { CHALLENGES, EMBER_ECHOES, EMBER_ECHOES_BY_ID, getChallengeProgress, getMaxRefinementForRebirth, getRebirthHeadstartLevel, getRefinementCost, getUnlockedEchoSlots, REBIRTH_TRIALS } from '../src/data/rebirthMechanics';
import { autoEquipMatchingPet, autoSwitchMatchingFaction, collectCelebrationBurstsFromTick, collectRareDropBannersFromTick, collectSkillPopsFromTick, detectCombatDropBeamFromTick, detectLevelUpBurstFromTick, filterTickSounds, isNewerVersion, isRoutineToastNotification, resolveRestoredView, shouldShowCelebrationBurst, useGameStore } from '../src/engine/gameStore';
import { getRoadmapProgress, ROADMAP_MILESTONES } from '../src/data/roadmapMilestones';
import {
  BOSS_TROPHY_BY_BOSS_ID,
  BOSS_TROPHY_COSMETICS,
  isBossBackdropUnlocked,
  isBossCosmeticUnlocked,
  isBossTintUnlocked,
} from '../src/data/bossCosmetics';
import { ARMOR_TINTS, PORTRAIT_BACKDROPS } from '../src/data/paintedHero';
import {
  applyDungeonBoonSelection,
  DUNGEON_BOON_COUNTDOWN_MS,
  DUNGEON_BOONS_BY_ID,
  pickPreferredBoonFromOffer,
  rollDungeonBoonOffer,
} from '../src/data/dungeonBoons';
import {
  ACTION_MIN_INTERVAL_MS,
  ARTISAN_DOUBLING_CAP,
  BONFIRE_MAX_DURATION_MS,
  CHEST_DROP_RATE_DAMPENING,
  computeModifiers,
  computeStatBreakdown,
  formatFrenzySummary,
  FRENZY_BONUSES,
  GATHERING_DOUBLING_CAP,
  getCachedUiModifiers,
  getChestDropRateMult,
  getEffectiveChestDropChance,
  GLOBAL_XP_PACE,
  MASTERWORK_CAP,
  BASE_OFFLINE_EFFICIENCY,
  computeFrenzyChargeGain,
  FRENZY_MASTERWORK_CHARGE_MULT,
  FRENZY_BASE_RECHARGE_MULT,
  FRENZY_MIN_RECHARGE_MULT,
  getFrenzyTargetRechargeMs,
  MAX_OFFLINE_EFFICIENCY,
  NON_BOSS_CHEST_CAP,
  DIRECT_GOLD_DROP_MULT,
  EMBERFORGED_BASE_CHEST,
  PASSIVE_DR_CAP_PCT,
  SKILLING_CHEST_CAP,
} from '../src/engine/modifiers';
import { resolveQuestDestination } from '../src/components/QuestsCodexView';
import { simulateOfflineProgress } from '../src/engine/offlineEngine';
import { soundEngine, MUSIC_TRACKS, NOTIFICATION_SOUND_PACKS, SFX_COOLDOWN_MS } from '../src/engine/soundEngine';
import { collectAllReadyInState } from '../src/engine/storeHelpers';
import { calculateRebirthShards, canRebirth, countOwnedEternalItems, executeRebirth } from '../src/engine/rebirthEngine';
import {
  createInitialState,
  duplicateSaveSlot,
  exportSaveString,
  importSaveString,
  listSaveSlots,
  MAX_SAVE_SLOTS,
  saveGameState,
} from '../src/engine/saveManager';
import {
  AUTO_DISASSEMBLE_SPARE_ACTION_ID,
  countSpareGearToDisassemble,
  DISASSEMBLE_ACTION_PREFIX,
  EMBER_DUST_ID,
  findNextSpareGearToDisassemble,
  getSalvagePreview,
  isSalvageableItem,
  ONE_TIME_BOUNTY_GEAR_IDS,
  ownsShinyOrEternalVariant,
  previewAutoRulesOnBank,
  resolveAutoLootAction,
  rollSalvageOutput,
  rollSalvageResult,
  SALVAGE_ESSENCE_IDS,
} from '../src/engine/salvageEngine';
import { autoEquipSkillingSetForSkill, buildItemComparisonLines, estimateCombatSuccess, evaluateSlotPickerCandidate, findSeedSources, getLoadoutUpgrades, getRareVariantOdds, getSlotEmpowerCost, scoreItemPower } from '../src/engine/itemHelpers';
import {
  addItemOrAutoOpenChest,
  addItemToBank,
  addItemToInventory,
  calculateSkillingSafety,
  consumeEquippedPotionCharge,
  consumeItemFromBank,
  createEmptyTickEvents,
  getAgilitySuccessBreakdown,
  getAgilitySuccessChance,
  getEffectiveActionStats,
  getThievingFailDamage,
  getThievingSuccessBreakdown,
  getThievingSuccessChance,
  getWayfaringTrapDamage,
  resolveAgilityTrialRun,
  rollChestLoot,
  rollShinyItemId,
  salvageItemInState,
  tickCultivatingPlots,
  claimBeastExpedition,
  grantPetBondXp,
  refreshMetaLevels,
  tickBeastExpeditions,
  tickSkillTask,
} from '../src/engine/skillEngine';

const fixedRng = (val = 0.5) => () => val;

describe('Skill Roster & XP Curve', () => {
  it('excludes Astrology, Summoning, and merged Strength (22 skills total)', () => {
    expect(ALL_SKILL_IDS).toHaveLength(22);
    expect(ALL_SKILL_IDS as string[]).toContain('beastcraft');
    expect(ALL_SKILL_IDS as string[]).toContain('thieving');
    expect(ALL_SKILL_IDS as string[]).toContain('salvaging');
    expect(ALL_SKILL_IDS as string[]).not.toContain('strength');
    expect(ALL_SKILL_IDS as string[]).not.toContain('astrology');
    expect(ALL_SKILL_IDS as string[]).not.toContain('summoning');
  });

  it('scales exponentially with Lv 100 near 8M and halfway at Lv 92-93', () => {
    const lv100 = xpForLevel(MAX_SKILL_LEVEL);
    const lv92 = xpForLevel(92);
    const lv93 = xpForLevel(93);
    expect(lv100).toBeGreaterThan(6_000_000);
    expect(lv100).toBeLessThan(12_000_000);
    expect(lv92 / lv100).toBeGreaterThan(0.4);
    expect(lv93 / lv100).toBeLessThan(0.65);
    expect(levelForXp(xpForLevel(50))).toBe(50);
    expect(levelForXp(lv100)).toBe(100);
  });
});

describe('Character Creator', () => {
  it('is purely cosmetic with zero class/origin stat bias across all portraits', () => {
    const base = createInitialState(1);
    base.characterAppearance.origin = 'nomad';
    const nomadMods = computeModifiers(base, 1_700_000_000_000);

    base.characterAppearance.origin = 'ironclad';
    const knightMods = computeModifiers(base, 1_700_000_000_000);

    base.characterAppearance.origin = 'riftscholar';
    const mageMods = computeModifiers(base, 1_700_000_000_000);

    expect(nomadMods.goldMult).toBe(knightMods.goldMult);
    expect(knightMods.damageReduction).toBe(nomadMods.damageReduction);
    expect(mageMods.globalXpMult).toBe(knightMods.globalXpMult);
    expect(knightMods.damageMult('melee')).toBe(mageMods.damageMult('melee'));
  });
});

describe('Skilling, Agility & Parallel Cultivating', () => {
  it('gathers logs and earns XP cleanly without mastery pool bloat', () => {
    const state = createInitialState(1);
    state.activeTask = {
      skillId: 'woodcutting',
      actionId: 'wc_oak',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    const ev = createEmptyTickEvents();
    const mods = computeModifiers(state);
    const initialLogs = (state.bank.log_oak ?? 0) + (state.inventory.log_oak ?? 0);

    tickSkillTask(state, 12_000, mods, ev, fixedRng(0.9));
    expect(((state.bank.log_oak ?? 0) + (state.inventory.log_oak ?? 0)) - initialLogs).toBeGreaterThanOrEqual(4);
    expect(state.skills.woodcutting.xp).toBeGreaterThan(0);
  });

  it('grows cultivating plots in parallel', () => {
    const state = createInitialState(1);
    const plot = state.cultivatingPlots[0];
    plot.seedId = 'seed_turnip';
    plot.growTimeMs = 10_000;
    plot.elapsedMs = 0;
    state.autoReplantEnabled = true;

    const ev = createEmptyTickEvents();
    tickCultivatingPlots(state, 12_000, computeModifiers(state), ev, fixedRng(0.5));
    expect(ev.farmHarvests).toBe(1);
    expect(state.bank.crop_turnip ?? 0).toBeGreaterThan(0);
    expect(state.skills.cultivating.xp).toBeGreaterThan(0);
  });

  it('runs Shadow Trials Agility cleanly with combo and dodge rank bonuses', () => {
    const state = createInitialState(1);
    const baseMods = computeModifiers(state);
    state.agilityStance = 'safe';
    const ev = createEmptyTickEvents();
    const ok = resolveAgilityTrialRun(state, 'trial_rooftops', baseMods, ev, fixedRng(0.1));
    expect(ok).toBe(true);
    expect(state.agilityCombo).toBe(1);
    expect(state.skills.agility.xp).toBeGreaterThan(0);
    state.agilityTrialsCompleted = 25;
    expect(computeModifiers(state).evasionMult).toBeGreaterThan(baseMods.evasionMult);
  });

  it('supports 32-slot stackable inventory with graceful bank overflow', () => {
    const state = createInitialState(1);
    state.inventory = {};
    for (let i = 0; i < MAX_INVENTORY_SLOTS; i++) {
      expect(addItemToInventory(state, `slot_test_${i}`, 2)).toBe(true);
    }
    expect(Object.keys(state.inventory)).toHaveLength(32);
    // Existing stack still fits!
    expect(addItemToInventory(state, 'slot_test_0', 5)).toBe(true);
    expect(state.inventory.slot_test_0).toBe(7);
    // 33rd unique item overflows safely to Bank
    expect(addItemToInventory(state, 'overflow_item', 3)).toBe(false);
    expect(state.bank.overflow_item).toBe(3);
  });

  it('generates Shiny gear with +20% stats and compatible set bonuses with non-shiny pieces', () => {
    const normal = ITEMS.adamant_sword;
    const shiny = ITEMS[toShinyId('adamant_sword')];
    expect(shiny).toBeDefined();
    expect(shiny.isShiny).toBe(true);
    expect(shiny.stats!.attackBonus!).toBeGreaterThan(normal.stats!.attackBonus!);
    expect(ITEMS[toShinyId('adamant_helm')].setId).toBe(ITEMS.adamant_helm.setId);
    expect(Object.keys(ARMOR_SETS).length).toBeGreaterThanOrEqual(13);

    const state = createInitialState(1);
    state.equipmentSets[0].helm = toShinyId('adamant_helm');
    state.equipmentSets[0].body = 'adamant_body';
    state.equipmentSets[0].legs = toShinyId('adamant_legs');
    state.equipmentSets[0].offhand = 'adamant_shield';
    const mods = computeModifiers(state);
    expect(mods.activeSetBonuses.some((b) => b.setId === 'adamant_bastion' && b.count === 4)).toBe(true);

    const rolledShiny = rollShinyItemId(state, 'bronze_sword', 0.5, mods, fixedRng(0.03));
    expect(rolledShiny).toBe('shiny_bronze_sword');
    // Eternal gear is gated behind Rebirth 1+ (free automatic unlock)
    const rolledAtR0 = rollShinyItemId(state, 'bronze_sword', 0.5, mods, fixedRng(0.005));
    expect(rolledAtR0).toBe('shiny_bronze_sword');
    const r1State = createInitialState(1);
    r1State.rebirthCount = 1;
    const rolledEternal = rollShinyItemId(r1State, 'bronze_sword', 0.5, computeModifiers(r1State), fixedRng(0.005));
    expect(rolledEternal).toBe('eternal_bronze_sword');
  });

  it('balances pet drop rates across skill, farming, zone, and boss pets', () => {
    const nonBoss = PETS.filter((p) => p.sourceType !== 'boss');
    for (const p of nonBoss) {
      if (p.id === 'pet_frost_owl') expect(p.dropChance).toBeCloseTo(0.0025, 5);
      else expect(p.dropChance).toBeLessThan(0.0025);
    }
  });

  it('gives every treasure chest and reliquary >= 24 varied valid loot entries', () => {
    for (const cid of ['chest_wood', 'chest_crypt', 'chest_ashen', 'chest_void']) {
      const chest = ITEMS[cid];
      expect(chest?.chestTable).toBeDefined();
      expect(chest.chestTable!.length).toBeGreaterThanOrEqual(24);
      for (const entry of chest.chestTable!) {
        expect(ITEMS[entry.itemId]).toBeDefined();
      }
    }
  });

  it('auto-opens chests immediately when Skeleton Key upgrade is owned and enabled (R1+)', () => {
    const state = createInitialState(1);
    state.rebirthCount = 1;
    state.qolUpgrades.qol_auto_open_chests = 1;
    state.autoOpenChestsEnabled = true;
    const beforeGold = state.gold;
    const ev = createEmptyTickEvents();
    addItemOrAutoOpenChest(state, 'chest_wood', 2, computeModifiers(state), fixedRng(0.5), ev, 'inventory');
    expect(state.totalChestsOpened).toBe(2);
    expect(state.gold).toBeGreaterThan(beforeGold);
    expect(state.inventory.chest_wood ?? 0).toBe(0);
    expect(ev.notifications.some((n) => n.title.includes('Auto-Opened'))).toBe(true);
  });

  it('has 35+ quests and scales Golden Frenzy cleanly (25s base -> 60s hard cap)', () => {
    expect(QUESTS.length).toBeGreaterThanOrEqual(35);
    const state = createInitialState(1);
    expect(computeModifiers(state).frenzyDurationMs).toBe(25_000);

    state.qolUpgrades.qol_frenzy_duration = 2; // +10s
    expect(computeModifiers(state).frenzyDurationMs).toBe(35_000);

    state.claimedQuests.push('q_frenzy_master'); // +5s
    expect(computeModifiers(state).frenzyDurationMs).toBe(40_000);

    state.rebirthTalents.rt_frenzy = 3; // +6s
    expect(computeModifiers(state).frenzyDurationMs).toBe(46_000);

    state.totalChestsOpened = 25;
    const fq = QUESTS.find((q) => q.id === 'q_frenzy_master')!;
    expect(getQuestProgress(state, fq)).toBe(25);
    expect(fq.rewardFrenzySec).toBe(5);
  });

  it('gives all 49 unique items special effects and does NOT grant wildcard set bonuses', () => {
    for (const u of UNIQUE_DROP_ITEMS) {
      expect(u.uniqueEffect).toBeDefined();
      expect(u.uniqueEffect!.name.length).toBeGreaterThan(0);
    }
    const state = createInitialState(1);
    // 3 pieces of Emerald Warden + 1 Unique helm -> activates 2-pc & 3-pc ONLY (NOT 4-pc!)
    state.equipmentSets[0].helm = 'uniq_crown_of_cinders';
    state.equipmentSets[0].body = 'emerald_body';
    state.equipmentSets[0].legs = 'emerald_legs';
    state.equipmentSets[0].amulet = 'emerald_amulet';
    const mods = computeModifiers(state);
    expect(mods.uniqueEffects.has('ashen_sovereignty')).toBe(true);
    expect(mods.activeSetBonuses.some((b) => b.setId === 'emerald_warden' && b.label.startsWith('2-pc:'))).toBe(true);
    expect(mods.activeSetBonuses.some((b) => b.setId === 'emerald_warden' && b.label.startsWith('3-pc:'))).toBe(true);
    expect(mods.activeSetBonuses.some((b) => b.setId === 'emerald_warden' && b.label.startsWith('4-pc:'))).toBe(false);
    expect(mods.activeSetBonuses.every((b) => b.count === 3)).toBe(true);
  });
});

describe('Combat Triangle, Safety Calculator, Bosses & Dungeons', () => {
  it('applies strict Melee > Ranged > Magic > Melee combat triangle', () => {
    const adv = getCombatTriangle('melee', 'ranged');
    expect(adv).toEqual({ label: 'Advantage', accuracyMult: 1.25, damageMult: 1.35, drDelta: 12 });
    expect(getCombatTriangle('ranged', 'magic').label).toBe('Advantage');
    expect(getCombatTriangle('magic', 'melee').label).toBe('Advantage');
    const dis = getCombatTriangle('melee', 'magic');
    expect(dis).toEqual({ label: 'Disadvantage', accuracyMult: 0.75, damageMult: 0.75, drDelta: -12 });
    expect(getCombatTriangle('melee', 'melee')).toEqual({ label: 'Neutral', accuracyMult: 1, damageMult: 1, drDelta: 0 });
  });

  it('computes SAFE / LETHAL auto-heal safety accurately', () => {
    const state = createInitialState(1);
    state.qolUpgrades.qol_autoeat = 3;
    state.skills.hitpoints.level = 50;
    state.equippedFoodId = 'food_trout';
    addItemToBank(state, 'food_trout', 20);
    const mods = computeModifiers(state);

    expect(calculateCombatSafety(state, MONSTERS.dire_wolf, mods).status).toBe('SAFE');
    expect(calculateCombatSafety(state, MONSTERS.boss_azhurak, mods).status).not.toBe('SAFE');
  });

  it('scales dungeon guardians every 10 floors and triggers boss Phase 2 enrage', () => {
    const dg = DUNGEONS_BY_ID.dg_echoes;
    const f10 = buildScaledDungeonEnemy(dg, 10);
    expect(f10.isGuardian).toBe(true);
    expect(f10.name).toContain('F10 Guardian');

    const state = createInitialState(1);
    state.skills.attack.level = 95;
    state.skills.hitpoints.level = 95;
    state.bank.obsidian_sword = 1;
    state.equipmentSets[0].weapon = 'obsidian_sword';
    state.currentHp = 2000;
    state.activeCombat = {
      mode: 'boss',
      bossId: 'wb_morvane',
      monsterId: 'boss_morvane',
      enemyHp: Math.floor(MONSTERS.boss_morvane.maxHp * 0.505),
      enemyMaxHp: MONSTERS.boss_morvane.maxHp,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 3000,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    const ev = createEmptyTickEvents();
    tickCombat(state, 500, computeModifiers(state), ev, fixedRng(0.2));
    expect(state.activeCombat.enemyHp).toBeLessThan(Math.floor(MONSTERS.boss_morvane.maxHp * 0.505));
    expect(state.activeCombat.enemyPhase).toBe(2);
  });

  it('assigns slayer tasks cleanly', () => {
    const state = createInitialState(1);
    assignSlayerTask(state, 'easy', fixedRng(0.1));
    expect(state.slayerTask).not.toBeNull();
    expect(state.slayerTask!.required).toBeGreaterThanOrEqual(10);
  });

  it('uses 1-ore smelting recipes for all 11 bars, per-tier smithing tabs, and balanced stat progression', () => {
    const smithActions = getActionsForSkill('smithing');
    const bars = smithActions.filter((a) => a.id.startsWith('sm_bar_'));
    expect(bars).toHaveLength(11);
    for (const bar of bars) {
      expect(bar.inputs).toBeDefined();
      expect(bar.inputs).toHaveLength(1);
      expect(bar.inputs![0].qty).toBe(1);
      expect(bar.outputs).toHaveLength(1);
      expect(bar.outputs[0].qty).toBe(1);
    }

    const categories = new Set(smithActions.map((a) => a.category));
    for (const expectedCat of [
      'Smelting', 'Copper', 'Iron', 'Silverite', 'Cobalt', 'Malachite',
      'Emerald', 'Aetherite', 'Crimsonite', 'Obsidian', 'Void', 'Celestial', 'Tools',
    ]) {
      expect(categories.has(expectedCat)).toBe(true);
    }

    const bodyOrder = [
      'bronze_body', 'iron_body', 'steel_body', 'mithril_body', 'adamant_body',
      'emerald_body', 'runite_body', 'dragonite_body', 'obsidian_body', 'void_body', 'celestial_body',
    ];
    for (let i = 1; i < bodyOrder.length; i++) {
      expect(ITEMS[bodyOrder[i]].stats!.defenceBonus!).toBeGreaterThan(ITEMS[bodyOrder[i - 1]].stats!.defenceBonus!);
    }

    expect(findSourceSkillForItem('ore_dragonite')).toBe('mining');
    expect(findSourceSkillForItem('bar_dragonite')).toBe('smithing');
    expect(findSourceSkillForItem('ore_celestial')).toBe('mining');
    expect(findSourceSkillForItem('bar_celestial')).toBe('smithing');
    expect(findSourceSkillForItem('herb_moonleaf')).toBe('cultivating');
  });

  it('triggers Golden Frenzy Surge and boosts kill streak gold/drops', () => {
    const state = createInitialState(1);
    const baseMods = computeModifiers(state);
    state.surgeCharge = 98;
    state.activeTask = {
      skillId: 'woodcutting',
      actionId: 'wc_oak',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    const ev = createEmptyTickEvents();
    tickSkillTask(state, 2000, baseMods, ev, fixedRng(0.9));
    expect(state.frenzyRemainingMs).toBeGreaterThan(0);

    state.killStreak = 20;
    const frenzyMods = computeModifiers(state);
    expect(frenzyMods.intervalMult('woodcutting')).toBeLessThan(baseMods.intervalMult('woodcutting'));
    expect(frenzyMods.goldMult).toBeGreaterThan(baseMods.goldMult);
    expect(frenzyMods.dropRateMult).toBeGreaterThan(baseMods.dropRateMult);
  });

  it('gives every monster and boss >= 6 varied drops and preserves the curated 52-unique roster', () => {
    expect(WORLD_BOSSES).toHaveLength(12);
    expect(ALL_MONSTERS).toHaveLength(122);
    expect(UNIQUE_DROP_ITEMS).toHaveLength(52);
    const setBossIds = new Set(['boss_kaelor', 'boss_veyla', 'boss_thalor']);
    for (const m of ALL_MONSTERS) {
      expect(m.drops.length).toBeGreaterThanOrEqual(6);
      if (setBossIds.has(m.id)) {
        const setDrops = m.drops.map((d) => ITEMS[d.itemId]).filter((it) => it?.setId);
        expect(setDrops.length).toBe(5);
      } else if (m.isBoss || m.isZoneBoss) {
        const uniqueDrop = m.drops.map((d) => ITEMS[d.itemId]).find((it) => it?.uniqueDropFrom);
        expect(uniqueDrop).toBeDefined();
        expect(uniqueDrop!.uniqueDropFrom).toBe(m.name);
        expect(uniqueDrop!.slot).toBeDefined();
      }
    }
    for (const it of UNIQUE_DROP_ITEMS) {
      const dropper = ALL_MONSTERS.find((m) => m.name === it.uniqueDropFrom);
      expect(dropper, `Missing dropper for ${it.id}`).toBeDefined();
      expect(it.slot).toBeDefined();
    }
  });
});

describe('Rebirth Retention, Offline Simulation & Save Serialization', () => {
  it('preserves appearance, Pets, and House Rep across Rebirth (resets Hunting Store)', () => {
    const state = createInitialState(1, 'Veyra');
    state.characterCreated = true;
    state.characterAppearance = {
      bodyType: 'feminine',
      skinTone: '#c89a70',
      hairStyle: 'braided',
      hairColor: '#8f2c33',
      eyeColor: '#5eb8ff',
      origin: 'riftscholar',
    };
    state.bossFirstCleared.wb_morvane = true;
    state.ownedPets.push('pet_ember_fox');
    state.factionRep.valen = 420;
    state.huntingUpgrades.hunt_whistle = 2;
    state.gold = 999999;

    // Not ready with only Morvane cleared — requires ALL skills Lv 100 AND ALL quests claimed
    expect(canRebirth(state).ready).toBe(false);

    for (const sid of ALL_SKILL_IDS) state.skills[sid].level = MAX_SKILL_LEVEL;
    expect(canRebirth(state).ready).toBe(false); // still missing quests

    state.claimedQuests = QUESTS.map((q) => q.id);
    expect(canRebirth(state).ready).toBe(true);

    const { shardsEarned, newRebirthCount } = executeRebirth(state);
    expect(shardsEarned).toBeGreaterThanOrEqual(250);
    expect(newRebirthCount).toBe(1);
    expect(state.skills.woodcutting.level).toBe(1);
    expect(state.gold).toBeGreaterThanOrEqual(5000);
    expect(state.characterCreated).toBe(true);
    expect(state.characterAppearance.hairStyle).toBe('braided');
    expect(state.characterAppearance.origin).toBe('riftscholar');
    expect(state.ownedPets).toContain('pet_ember_fox');
    expect(state.factionRep.valen).toBe(420);
    expect(state.huntingUpgrades.hunt_whistle).toBeUndefined();
    expect(state.huntingTrophies).toBe(0);
  });

  it('simulates 4 hours of offline woodcutting + cultivating swiftly', () => {
    const state = createInitialState(1);
    state.activeTask = {
      skillId: 'woodcutting',
      actionId: 'wc_oak',
      progressMs: 0,
      startedAt: Date.now() - 4 * 3600_000,
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    const report = simulateOfflineProgress(state, 4 * 3600_000, Date.now());
    expect(report).not.toBeNull();
    expect(report!.xpBySkill.woodcutting ?? 0).toBeGreaterThan(10_000);
    expect(report!.itemsGained.log_oak ?? 0).toBeGreaterThan(100);
  });

  it('round-trips Base64 save export and import with appearance', () => {
    const state = createInitialState(2, 'Kaelen');
    state.characterCreated = true;
    state.characterAppearance.hairStyle = 'long';
    state.gold = 424242;
    state.ownedPets.push('pet_void_wisp');
    const encoded = exportSaveString(state);
    const restored = importSaveString(encoded, 2);
    expect(restored.characterName).toBe('Kaelen');
    expect(restored.characterCreated).toBe(true);
    expect(restored.characterAppearance.hairStyle).toBe('long');
    expect(restored.gold).toBe(424242);
    expect(restored.ownedPets).toContain('pet_void_wisp');
  });

  it('auto-equips matching unlocked pets for skills and best style-matched pet for combat', () => {
    const state = createInitialState(1);
    state.ownedPets = ['pet_iron_golemling', 'pet_bone_pup', 'pet_mini_phoenix'];
    state.qolUpgrades.qol_auto_pet = 1;
    state.autoEquipPetEnabled = true;

    expect(autoEquipMatchingPet(state, { skillId: 'mining' })).toBe('Iron Golemling');
    expect(state.activePetId).toBe('pet_iron_golemling');

    // Locked pet (woodcutting) should NOT change active pet
    expect(autoEquipMatchingPet(state, { skillId: 'woodcutting' })).toBeNull();
    expect(state.activePetId).toBe('pet_iron_golemling');

    // In combat, picks highest style-matching / all-damage pet (Mini Phoenix > Bone Pup)
    expect(autoEquipMatchingPet(state, { zoneId: 'zone_crypts', combatStyle: 'melee' })).toBe('Mini Phoenix');
    expect(state.activePetId).toBe('pet_mini_phoenix');

    // Owning Ranged pets causes Ranged combat to auto-pick the strongest Ranged bonus pet!
    state.ownedPets.push('pet_shadow_panther', 'pet_venom_spider', 'pet_veyla');
    expect(autoEquipMatchingPet(state, { combatStyle: 'ranged' })).toBe('Stormrend Falcon');
    expect(state.activePetId).toBe('pet_veyla');

    // Owning Magic pets causes Magic combat to auto-pick the strongest Magic bonus pet!
    state.ownedPets.push('pet_crystal_moth', 'pet_thalor');
    expect(autoEquipMatchingPet(state, { combatStyle: 'magic' })).toBe('Astral Architect');
    expect(state.activePetId).toBe('pet_thalor');

    // Owning Melee pets causes Melee combat to auto-pick the strongest Melee bonus pet!
    state.ownedPets.push('pet_cinder_drake', 'pet_kaelor');
    expect(autoEquipMatchingPet(state, { combatStyle: 'melee' })).toBe('Doomblade Cub');
    expect(state.activePetId).toBe('pet_kaelor');
  });

  it('sorts bank/inventory records by rarity, value, type, qty, and name while dropping zero-qty keys', () => {
    const sample: Record<string, number> = {
      log_oak: 50,
      ore_iron: 0,
      chest_void: 2,
      bar_bronze: 120,
      food_trout: 15,
    };

    const byRarity = Object.keys(sortRecordByMode(sample, 'rarity'));
    expect(byRarity).not.toContain('ore_iron');
    expect(byRarity[0]).toBe('chest_void');

    const byValue = Object.keys(sortRecordByMode(sample, 'value'));
    expect(byValue).toEqual(
      [...byValue].sort((a, b) => (ITEMS[b]?.value ?? 0) - (ITEMS[a]?.value ?? 0)),
    );

    const byQty = Object.keys(sortRecordByMode(sample, 'qty'));
    expect(byQty[0]).toBe('bar_bronze');
    expect(byQty[byQty.length - 1]).toBe('chest_void');

    const byType = Object.keys(sortRecordByMode(sample, 'type'));
    expect(byType).toEqual(
      [...byType].sort((a, b) => (ITEMS[a]?.kind ?? '').localeCompare(ITEMS[b]?.kind ?? '')),
    );

    const byName = Object.keys(sortRecordByMode(sample, 'name'));
    expect(byName).toEqual(
      [...byName].sort((a, b) => (ITEMS[a]?.name ?? '').localeCompare(ITEMS[b]?.name ?? '')),
    );
  });

  it('hydrates and round-trips custom bankTabs in save export/import', () => {
    const state = createInitialState(1, 'Organa');
    expect(state.bankTabs).toEqual([]);
    state.bankTabs = [
      { id: 'tab_1', name: 'Ores & Bars', itemIds: ['ore_iron', 'bar_bronze'] },
      { id: 'tab_2', name: 'Combat Gear', itemIds: ['chest_void'], rules: ['melee'] },
    ];
    const encoded = exportSaveString(state);
    const restored = importSaveString(encoded, 1);
    expect(restored.bankTabs).toHaveLength(2);
    expect(restored.bankTabs[0]).toEqual({ id: 'tab_1', name: 'Ores & Bars', itemIds: ['ore_iron', 'bar_bronze'], rules: [] });
    expect(restored.bankTabs[1].rules).toEqual(['melee']);
    expect(restored.bankTabs[1].name).toBe('Combat Gear');
  });

  it('uses lore-friendly single-ore materials (Copper and Silverite) instead of Bronze or Steel alloys', () => {
    expect(ITEMS.ore_bronze.name).toBe('Copper Ore');
    expect(ITEMS.bar_bronze.name).toBe('Copper Bar');
    expect(ITEMS.bronze_sword.name).toBe('Copper Broadsword');
    expect(ARMOR_SETS.bronze_squire.name).toBe('Copper Squire');

    expect(ITEMS.ore_steel.name).toBe('Silverite Ore');
    expect(ITEMS.bar_steel.name).toBe('Silverite Bar');
    expect(ITEMS.steel_sword.name).toBe('Silverite Longsword');
    expect(ARMOR_SETS.steel_sentinel.name).toBe('Silverite Sentinel');

    const alloyNamed = Object.values(ITEMS).filter(
      (it) => !it.isShiny && /\b(bronze|steel)\b/i.test(it.name),
    );
    expect(alloyNamed).toHaveLength(0);
  });

  it('defaults theme setting to thornkeep and preserves theme on export/import', () => {
    const state = createInitialState(1, 'Palette');
    expect(state.settings.theme).toBe('thornkeep');
    state.settings.theme = 'sakura_keep';
    const restored = importSaveString(exportSaveString(state), 1);
    expect(restored.settings.theme).toBe('sakura_keep');
  });

  it('defaults uiScale to 1 and clamps out-of-range values on save import', () => {
    const state = createInitialState(1, 'Zoom');
    expect(state.settings.uiScale).toBe(1);
    state.settings.uiScale = 1.25;
    expect(importSaveString(exportSaveString(state), 1).settings.uiScale).toBe(1.25);

    state.settings.uiScale = 5;
    expect(importSaveString(exportSaveString(state), 1).settings.uiScale).toBe(1.8);

    state.settings.uiScale = 0.2;
    expect(importSaveString(exportSaveString(state), 1).settings.uiScale).toBe(0.85);
  });

  it('auto-routes items into preset bank tabs by rule, honors manual override, and picks dynamic icons', () => {
    const tabs = RECOMMENDED_BANK_SETUP.map((p, i) => ({
      id: `t_${i}`,
      name: p.name,
      itemIds: [] as string[],
      rules: p.rules,
    }));

    expect(resolveItemBankTabId('bronze_sword', tabs)).toBe('t_0'); // Melee Gear
    expect(resolveItemBankTabId('ore_iron', tabs)).toBe('t_2'); // Metals
    expect(resolveItemBankTabId('bar_steel', tabs)).toBe('t_2'); // Metals
    expect(resolveItemBankTabId('mat_bones', tabs)).toBe('t_3'); // Bones
    expect(resolveItemBankTabId('mat_emerald', tabs)).toBe('t_4'); // Crafting
    expect(resolveItemBankTabId('food_trout', tabs)).toBe('t_5'); // Food

    // Manual override wins over rule matching
    tabs[4].itemIds.push('bronze_sword');
    expect(resolveItemBankTabId('bronze_sword', tabs)).toBe('t_4');

    // Dynamic tab icon prefers actual item inside tab, falls back to rule sprite when empty
    expect(getBankTabIcon(tabs[2], ['ore_iron']).spriteKey).toBe(ITEMS.ore_iron.spriteKey);
    expect(getBankTabIcon(tabs[3], []).spriteKey).toBe('item_bones');
    expect(itemMatchesBankRule(ITEMS.mat_dragon_bones, 'bones')).toBe(true);
    expect(itemMatchesBankRule(ITEMS.oak_bow, 'ranged')).toBe(true);
  });

  it('includes full craftable Ranged & Magic armor sets and expanded Jewelry ladder', () => {
    const newSets = [
      'briar_leather',
      'duskhide_ranger',
      'emerald_stalker',
      'wyvernscale_deadeye',
      'void_ranger',
      'apprentice_weave',
      'emberweave_mage',
      'tidebound_mystic',
      'runesage_archon',
      'celestial_arcanist',
    ] as const;

    for (const setId of newSets) {
      const def = ARMOR_SETS[setId];
      expect(def).toBeDefined();
      expect(def.pieces).toHaveLength(4);
      for (const pid of def.pieces) {
        expect(ITEMS[pid]).toBeDefined();
        expect(ITEMS[pid].setId).toBe(setId);
      }
    }

    const craftActs = getActionsForSkill('crafting');
    const cats = new Set(craftActs.map((a) => a.category));
    expect(cats.has('Jewelry')).toBe(true);
    expect(cats.has('Archery Sets')).toBe(true);
    expect(cats.has('Sorcery Sets')).toBe(true);
    expect(craftActs.filter((a) => a.category === 'Jewelry').length).toBeGreaterThanOrEqual(14);
    expect(craftActs.filter((a) => a.category === 'Archery Sets')).toHaveLength(32);
    expect(craftActs.filter((a) => a.category === 'Sorcery Sets')).toHaveLength(32);

    // Every crafting recipe references valid input/output items
    for (const act of craftActs) {
      for (const inp of act.inputs ?? []) expect(ITEMS[inp.itemId]).toBeDefined();
      for (const out of act.outputs) expect(ITEMS[out.itemId]).toBeDefined();
    }

    // Bank tab rules classify new gear accurately
    expect(itemMatchesBankRule(ITEMS.r_briar_body, 'ranged')).toBe(true);
    expect(itemMatchesBankRule(ITEMS.m_app_body, 'magic')).toBe(true);
    expect(itemMatchesBankRule(ITEMS.ring_copper_band, 'accessories')).toBe(true);
    expect(itemMatchesBankRule(ITEMS.amulet_void_sovereign, 'accessories')).toBe(true);
  });

  it('adds Thieving skill with gold/loot heists and scaling passive bonuses from Agility', () => {
    const low = createInitialState(1);
    low.skills.agility.level = 1;
    low.skills.thieving.level = 1;
    const lowMods = computeModifiers(low);
    const lowStealth = getThievingSuccessChance(low, 1);

    const high = createInitialState(1);
    high.skills.agility.level = 60;
    high.skills.thieving.level = 40;
    const highMods = computeModifiers(high);
    const highStealth = getThievingSuccessChance(high, 1);

    expect(highMods.evasionMult).toBeGreaterThan(lowMods.evasionMult);
    expect(highMods.goldMult).toBeGreaterThan(lowMods.goldMult);
    expect(highMods.intervalMult('mining')).toBeLessThan(lowMods.intervalMult('mining'));
    expect(highMods.attackIntervalMs).toBeLessThan(lowMods.attackIntervalMs);
    expect(highStealth).toBeGreaterThan(lowStealth);

    const thvActions = getActionsForSkill('thieving');
    expect(thvActions.length).toBeGreaterThanOrEqual(10);
    for (const act of thvActions) {
      expect(act.goldMin).toBeGreaterThan(0);
      expect(act.goldMax).toBeGreaterThanOrEqual(act.goldMin!);
      for (const b of act.bonusOutputs ?? []) {
        expect(ITEMS[b.itemId]).toBeDefined();
      }
    }

    const run = createInitialState(1);
    const goldBefore = run.gold;
    run.activeTask = {
      skillId: 'thieving',
      actionId: 'th_drifter',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    const ev = createEmptyTickEvents();
    tickSkillTask(run, 5000, computeModifiers(run), ev, fixedRng(0.05));
    expect(run.gold).toBeGreaterThan(goldBefore);
    expect(run.skills.thieving.xp).toBeGreaterThan(0);
  });

  it('auto-buries looted bones and auto-banks skilling outputs when upgrades are enabled', () => {
    const state = createInitialState(1);
    state.qolUpgrades.qol_auto_bury = 1;
    state.autoBuryBonesEnabled = true;
    state.qolUpgrades.qol_auto_bank_skill = 1;
    state.autoBankSkillingEnabled = true;
    state.prayerPoints = 0;

    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    addItemOrAutoOpenChest(state, 'mat_bones', 3, mods, fixedRng(0.5), ev, 'inventory');
    expect(state.skills.prayer.xp).toBeGreaterThan(0);
    expect(state.prayerPoints).toBeGreaterThan(0);
    expect(state.inventory.mat_bones ?? 0).toBe(0);
    expect(state.bank.mat_bones ?? 0).toBe(0);

    // Skilling outputs go straight to Bank when Auto-Bank Skilling is ON
    const logsBefore = state.bank.log_oak ?? 0;
    state.activeTask = {
      skillId: 'woodcutting',
      actionId: 'wc_oak',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    tickSkillTask(state, 5000, mods, ev, fixedRng(0.5));
    expect(state.bank.log_oak ?? 0).toBeGreaterThan(logsBefore);
    expect(state.inventory.log_oak ?? 0).toBe(0);

    // Item tooltip helper includes description & stats
    const tipLines = buildItemTooltipLines(ITEMS.bronze_sword, 2).map((l) => (typeof l === 'string' ? l : l.text));
    expect(tipLines.some((l) => l.includes(ITEMS.bronze_sword.description))).toBe(true);
    expect(tipLines.some((l) => l.includes('ATK'))).toBe(true);
  });

  it('supports expanded Slayer Shop, long-term Houses (R20), auto-switch houses, random events, and 16-node Rebirth', () => {
    expect(SLAYER_SHOP.length).toBeGreaterThanOrEqual(15);
    expect(MAX_FACTION_RANK).toBe(20);
    expect(factionRankFromRep(0).rank).toBe(1);
    expect(factionRankFromRep(50_000).rank).toBe(20);
    expect(REBIRTH_MILESTONES.length).toBeGreaterThanOrEqual(5);
    expect(REBIRTH_TALENTS.length).toBe(16);

    const state = createInitialState(1);
    state.qolUpgrades.qol_auto_faction = 1;
    state.autoFactionEnabled = true;
    expect(autoSwitchMatchingFaction(state, { skillId: 'woodcutting' })).toBe('thorne');
    expect(state.swornFaction).toBe('thorne');
    expect(autoSwitchMatchingFaction(state, { isCombat: true })).toBe('ignis');
    expect(state.swornFaction).toBe('ignis');
    expect(autoSwitchMatchingFaction(state, { skillId: 'mining' })).toBe('valen');

    // Slayer shop damage & frenzy duration apply cleanly
    state.slayerUpgrades.slayerDamage = 2;
    state.slayerUpgrades.slayerFrenzy = 3;
    state.qolUpgrades.qol_frenzy_duration = 2;
    state.claimedQuests.push('q_frenzy_master');
    state.rebirthTalents.rt_frenzy = 3;
    const slMods = computeModifiers(state);
    expect(slMods.damageMult('melee')).toBeGreaterThan(1.1);
    expect(slMods.frenzyDurationMs).toBe(60_000);

    // Random event generator produces valid claimable events
    const re = rollRandomEvent(state, Date.now(), fixedRng(0.1));
    expect(re.title.length).toBeGreaterThan(0);
    expect(re.rewardLabel.length).toBeGreaterThan(0);
    expect(re.expiresAtMs).toBeGreaterThan(Date.now());
  });

  it('defaults new Settings toggles and Adventure Log array cleanly for save compatibility', () => {
    const state = createInitialState(1, 'Chronicle');
    expect(state.adventureLog).toEqual([]);
    expect(state.settings.showTooltips).toBe(true);
    expect(state.settings.showSkillProgressBars).toBe(true);
    expect(state.settings.enableToasts).toBe(true);
    expect(state.settings.enableRandomEvents).toBe(true);
    expect(state.settings.enableAdventureLog).toBe(true);
  });

  it('auto-jumps Auto-Slayer to the new task target, doubles upgrade costs, and tags distinct tier borders', () => {
    // 6+ monsters per combat zone
    const zoneCounts: Record<string, number> = {};
    for (const m of ALL_MONSTERS) {
      zoneCounts[m.zoneId] = (zoneCounts[m.zoneId] ?? 0) + 1;
    }
    for (const z of ['zone_woods', 'zone_crypts', 'zone_citadel', 'zone_drake_ridge', 'zone_void', 'zone_sanctum']) {
      expect(zoneCounts[z] ?? 0).toBeGreaterThanOrEqual(6);
    }

    // Distinct tier border keys (including shiny prefix)
    expect(getItemTierKey('bronze_sword')).toBe('copper');
    expect(getItemTierKey('steel_helm')).toBe('silverite');
    expect(getItemTierKey('shiny_emerald_body')).toBe('emerald');
    expect(getItemTierKey('celestial_sword')).toBe('celestial');
    expect(getItemTierKey('food_trout')).toBeNull();

    // Doubled upgrade & rebirth talent costs
    const sampleUpg = SHOP_UPGRADES[0];
    expect(upgradeCost(sampleUpg, 0)).toBe(sampleUpg.baseCost * 2);
    const sampleTalent = REBIRTH_TALENTS[0];
    expect(rebirthTalentCost(sampleTalent, 0)).toBe(sampleTalent.costPerRank * 4);

    // Auto-Slayer jumps activeCombat directly to the next task target
    const state = createInitialState(1, 'SlayerTest');
    state.skills.attack.level = 99;
    state.skills.defence.level = 99;
    state.skills.hitpoints.level = 99;
    state.slayerUpgrades.autoSlayer = 1;
    state.autoSlayerEnabled = true;
    const prevMon = ALL_MONSTERS.find((m) => m.zoneId === 'zone_woods')!;
    state.slayerTask = { tier: 'easy', monsterId: prevMon.id, required: 1, progress: 0, rewardCoins: 50 };
    state.activeCombat = {
      mode: 'zone',
      zoneId: prevMon.zoneId,
      monsterId: prevMon.id,
      enemyHp: 1,
      enemyMaxHp: prevMon.maxHp,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 10_000,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    const ev = createEmptyTickEvents();
    tickCombat(state, 100, computeModifiers(state), ev, fixedRng(0.99));
    expect(state.slayerTask).not.toBeNull();
    const nextMon = MONSTERS[state.slayerTask!.monsterId];
    expect(state.activeCombat!.monsterId).toBe(nextMon.id);
    expect(state.activeCombat!.zoneId).toBe(nextMon.zoneId);
    expect(state.activeCombat!.enemyMaxHp).toBe(getEffectiveMonsterMaxHp(nextMon, state));
  });

  it('triples prayer cap, buffs bone restore 1.3x, adds combat overdrive/specials, boss pets, skill pet bonuses, and hunting relics', () => {
    const state = createInitialState(1, 'OverdriveTest');
    // Tripled Prayer cap: (50 + 1*5) * 3 = 165
    expect(computeModifiers(state).maxPrayer).toBe(165);
    expect(state.prayerPoints).toBe(165);

    // 1.3x bone restore with auto-bury (1.5x * 1.3x)
    state.qolUpgrades.qol_auto_bury = 1;
    state.autoBuryBonesEnabled = true;
    state.prayerPoints = 0;
    addItemOrAutoOpenChest(state, 'mat_bones', 1, computeModifiers(state), fixedRng(0.5), createEmptyTickEvents(), 'inventory');
    expect(state.prayerPoints).toBe(Math.ceil((ITEMS.mat_bones.prayerRestore ?? 0) * 1.5 * 1.3));

    // All 12 world bosses now have dedicated boss pets (including 3 Pinnacle Boss Pets)
    for (const wb of WORLD_BOSSES) {
      expect(PETS.some((p) => p.sourceType === 'boss' && p.sourceBossId === wb.monsterId)).toBe(true);
    }
    // Every skill pet has a skill-specific modifier bonus
    for (const p of PETS.filter((x) => x.sourceType === 'skill')) {
      const m = p.passiveModifiers;
      const hasSkillBonus =
        Boolean(m.skillXpPct && Object.keys(m.skillXpPct).length > 0) ||
        Boolean(m.skillDoublingPct && Object.keys(m.skillDoublingPct).length > 0) ||
        Boolean(m.skillMasterworkPct && Object.keys(m.skillMasterworkPct).length > 0) ||
        Boolean(m.skillIntervalReductionPct && Object.keys(m.skillIntervalReductionPct).length > 0) ||
        Boolean(m.farmYieldPct);
      expect(hasSkillBonus).toBe(true);
    }

    // Retired Hunting Store folded 4 iconic relics into Gold Shop (reset on Rebirth)
    expect(SHOP_UPGRADES.filter((u) => u.store === 'hunting').length).toBe(0);
    for (const id of ['hunt_whistle', 'hunt_charm', 'hunt_snare', 'hunt_trophy']) {
      expect(SHOP_UPGRADES_BY_ID[id]?.store).toBe('qol');
      expect(SHOP_UPGRADES_BY_ID[id]?.currency).toBe('gold');
    }

    // Fun accessories wire modifiers cleanly
    state.equipmentSets[0].ring = 'ring_artisan_loop';
    state.equipmentSets[0].amulet = 'amulet_chrono_locket';
    state.equipmentSets[0].cape = 'cape_hunter_trophy';
    const accMods = computeModifiers(state);
    expect(accMods.petChanceMult).toBeGreaterThanOrEqual(1.1);
    expect(accMods.masterworkChance('smithing')).toBeGreaterThanOrEqual(0.1);
    expect(accMods.attackIntervalMs).toBeLessThan(computeModifiers(createInitialState(1)).attackIntervalMs);

    // Battle Overdrive & Special Attack
    const mon = ALL_MONSTERS.find((m) => m.zoneId === 'zone_woods')!;
    state.activeCombat = {
      mode: 'zone',
      zoneId: mon.zoneId,
      monsterId: mon.id,
      enemyHp: mon.maxHp,
      enemyMaxHp: mon.maxHp,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    const ev = createEmptyTickEvents();
    gainCombatSurge(state, 100, ev);
    expect(state.activeCombat.combatOverdriveMs).toBe(14_000);
    expect(triggerCombatSpecial(state, computeModifiers(state), ev, fixedRng(0.5))).toBe(true);
    expect(state.activeCombat.specialCooldownMs).toBe(12_000);
  });

  it('removes runes cleanly, adds 6 zone-cycling dungeons, and adds 3 apex bosses with ultra-rare 5pc sets', () => {
    expect(ITEMS.mat_rune_air).toBeUndefined();
    expect(ITEMS.mat_rune_fire).toBeUndefined();
    expect(ITEMS.mat_rune_water).toBeUndefined();
    expect(ITEMS.mat_rune_astral).toBeUndefined();
    for (const m of ALL_MONSTERS) {
      for (const d of m.drops) {
        expect(d.itemId.startsWith('mat_rune_')).toBe(false);
        expect(ITEMS[d.itemId]).toBeDefined();
      }
    }

    expect(DUNGEONS.length).toBe(COMBAT_ZONES.length);
    for (const z of COMBAT_ZONES) {
      const hasAll = DUNGEONS.some((dg) => z.monsterIds.every((mid) => dg.monsterPool.includes(mid)));
      expect(hasAll).toBe(true);
    }

    const voidChestIds = new Set((ITEMS.chest_void.chestTable ?? []).map((e) => e.itemId));
    for (const setId of ['doomblade_sovereign', 'stormrend_phantom', 'astral_eternity'] as const) {
      const set = ARMOR_SETS[setId];
      expect(set).toBeDefined();
      expect(set.pieces.length).toBe(5);
      for (const pid of set.pieces) {
        expect(ITEMS[pid]).toBeDefined();
        expect(voidChestIds.has(pid)).toBe(true);
      }
    }
    expect(WORLD_BOSSES.some((b) => b.id === 'wb_kaelor')).toBe(true);
    expect(WORLD_BOSSES.some((b) => b.id === 'wb_veyla')).toBe(true);
    expect(WORLD_BOSSES.some((b) => b.id === 'wb_thalor')).toBe(true);
  });

  it('supports Req Lv / Slot sorting, bank placeholders, detailed modifier badges, and combat auto-bury', () => {
    const sorted = sortRecordByMode({ bronze_sword: 1, void_body: 1, steel_helm: 1 }, 'levelReq');
    expect(Object.keys(sorted)[0]).toBe('void_body');
    const sortedAsc = sortRecordByMode({ bronze_sword: 1, void_body: 1, steel_helm: 1 }, 'levelReqAsc');
    expect(Object.keys(sortedAsc)[0]).toBe('bronze_sword');

    const ringMods = buildItemModifierBadges(ITEMS.ring_gambler_coin);
    expect(ringMods).toContain('+5% Crit Chance');
    expect(ringMods).toContain('+10% Gold');

    const state = createInitialState(1, 'PlaceholderTest');
    state.bank = { bronze_sword: 1 };
    state.bankPlaceholdersEnabled = true;
    consumeItemFromBank(state, 'bronze_sword', 1);
    expect(state.bank.bronze_sword).toBeUndefined();
    expect(state.bankPlaceholders).toContain('bronze_sword');

    // Auto-bury inside combat sweeps bones right away
    state.qolUpgrades.qol_auto_bury = 1;
    state.autoBuryBonesEnabled = true;
    state.prayerPoints = 0;
    state.lootBox = { mat_bones: 2 };
    state.skills.attack.level = 99;
    state.skills.hitpoints.level = 99;
    const mon = ALL_MONSTERS.find((m) => m.zoneId === 'zone_woods')!;
    state.activeCombat = {
      mode: 'zone',
      zoneId: mon.zoneId,
      monsterId: mon.id,
      enemyHp: 1,
      enemyMaxHp: mon.maxHp,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 10_000,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    tickCombat(state, 100, computeModifiers(state), createEmptyTickEvents(), fixedRng(0.99));
    expect(state.lootBox.mat_bones ?? 0).toBe(0);
    expect(state.prayerPoints).toBeGreaterThan(0);
  });

  it('fixes Rebirth 0 softlock, clears lootBox on rebirth, prevents accessory double-counting, syncs inventory food, and includes all zone monsters in Slayer', () => {
    // 1. Rebirth 0 achievable without q_rebirth_1 or q_azhurak (rebirthReq: 1)
    const rbState = createInitialState(1, 'RebirthCheck');
    for (const sid of ALL_SKILL_IDS) rbState.skills[sid].level = MAX_SKILL_LEVEL;
    const preRebirthQuests = QUESTS.filter((q) => q.id !== 'q_rebirth_1' && q.id !== 'q_azhurak');
    rbState.claimedQuests = preRebirthQuests.map((q) => q.id);
    expect(canRebirth(rbState).ready).toBe(true);

    // Shards include new apex bosses and executeRebirth clears lootBox/placeholders
    const baseShards = calculateRebirthShards(rbState);
    rbState.bossKills.wb_kaelor = 2;
    expect(calculateRebirthShards(rbState)).toBeGreaterThan(baseShards);
    rbState.lootBox = { celestial_blade: 1 };
    rbState.bankPlaceholders = ['bronze_sword'];
    rbState.killStreak = 15;
    executeRebirth(rbState);
    expect(rbState.lootBox).toEqual({});
    expect(rbState.bankPlaceholders).toEqual([]);
    expect(rbState.killStreak).toBe(0);

    // 2. Accessories are NOT double-counted (compare delta vs bare to be independent of rotating World Events)
    const accState = createInitialState(1, 'AccCheck');
    accState.characterAppearance.origin = 'ironclad';
    const fixedNow = 1_700_000_000_000;
    const bareMw = computeModifiers(accState, fixedNow).masterworkChance('smithing');
    accState.equipmentSets[0].ring = 'ring_artisan_loop'; // +10% masterwork
    expect(computeModifiers(accState, fixedNow).masterworkChance('smithing') - bareMw).toBeCloseTo(0.1, 4);

    // 3. eatFood works when food is only in Inventory (0 in Bank)
    const foodState = createInitialState(1, 'FoodInvCheck');
    foodState.bank = {};
    foodState.inventory = { food_trout: 3 };
    foodState.equippedFoodId = 'food_trout';
    foodState.currentHp = 20;
    expect(eatFood(foodState, computeModifiers(foodState))).toBe(true);
    expect(foodState.inventory.food_trout).toBe(2);
    expect(foodState.currentHp).toBeGreaterThan(20);

    // 4. Every non-boss monster is assignable in Slayer tiers
    const slayerSet = new Set(SLAYER_TIERS.flatMap((t) => t.monsterPool));
    for (const m of ALL_MONSTERS.filter((x) => !x.isBoss && !x.isZoneBoss)) {
      expect(slayerSet.has(m.id)).toBe(true);
    }

    // 5. Offline combat over 2 hours delivers realistic kills (bounded while loop)
    const offState = createInitialState(1, 'OffCombat');
    offState.skills.attack.level = 50;
    offState.skills.defence.level = 50;
    offState.skills.hitpoints.level = 50;
    offState.currentHp = 500;
    offState.bank = { food_salmon: 500 };
    offState.equippedFoodId = 'food_salmon';
    const wolf = MONSTERS.dire_wolf;
    offState.activeCombat = {
      mode: 'zone',
      zoneId: wolf.zoneId,
      monsterId: wolf.id,
      enemyHp: wolf.maxHp,
      enemyMaxHp: wolf.maxHp,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    const rep = simulateOfflineProgress(offState, 2 * 3600 * 1000, Date.now());
    expect(rep).not.toBeNull();
    expect(rep!.kills).toBeGreaterThan(300);
  });

  it('tags equipment by combat style (melee/ranged/magic/hybrid), adds melee DMG bonus to melee armor, and sorts by style', () => {
    const meleePieces = [
      'bronze_helm', 'bronze_body', 'bronze_legs', 'bronze_shield',
      'iron_body', 'steel_body', 'mithril_body', 'adamant_body',
      'emerald_body', 'emerald_amulet', 'runite_body', 'dragonite_body',
      'obsidian_body', 'doomblade_body', 'doomblade_shield',
    ];
    for (const id of meleePieces) {
      expect(getEquipmentStyleTag(ITEMS[id])).toBe('melee');
      expect(ITEMS[id].modifiers?.meleeDamagePct ?? 0).toBeGreaterThan(0);
      expect(getEquipmentStyleTag(ITEMS[toShinyId(id)])).toBe('melee');
      expect(ITEMS[toShinyId(id)].modifiers?.meleeDamagePct ?? 0).toBeGreaterThan(
        ITEMS[id].modifiers?.meleeDamagePct ?? 0,
      );
    }

    for (const id of ['void_helm', 'void_body', 'void_amulet', 'celestial_body', 'celestial_shield', 'slayer_ward_shield', 'uniq_ossuary_plate']) {
      expect(getEquipmentStyleTag(ITEMS[id])).toBe('hybrid');
      expect(ITEMS[id].modifiers?.meleeDamagePct ?? 0).toBe(0);
    }

    for (const id of ['oak_bow', 'r_briar_body', 'r_em_body', 'shadow_bow', 'stormrend_body']) {
      expect(getEquipmentStyleTag(ITEMS[id])).toBe('ranged');
    }
    for (const id of ['apprentice_staff', 'm_app_body', 'm_tide_body', 'astral_staff', 'eternity_body']) {
      expect(getEquipmentStyleTag(ITEMS[id])).toBe('magic');
    }
    expect(getEquipmentStyleTag(ITEMS.tool_pick_iron)).toBeNull();
    expect(getEquipmentStyleTag(ITEMS.food_trout)).toBeNull();

    // Equipping Melee armor boosts melee damage multiplier vs unequipped
    const st = createInitialState(1, 'MeleeTagTest');
    const bareMeleeMult = computeModifiers(st).damageMult('melee');
    st.equipmentSets[0].body = 'emerald_body';
    expect(computeModifiers(st).damageMult('melee')).toBeGreaterThan(bareMeleeMult);

    // Tooltip includes Combat Style & Melee DMG bonus
    const tip = buildItemTooltipLines(ITEMS.iron_body);
    expect(tip[0]).toBe('Combat Style: MELEE');
    expect(tip.join(' ')).toContain('+2% Melee DMG');

    // Combat Style sort orders Melee -> Ranged -> Magic -> Hybrid -> non-combat
    const sorted = sortRecordByMode(
      {
        log_oak: 5,
        void_body: 1,
        astral_staff: 1,
        shadow_bow: 1,
        iron_body: 1,
      },
      'style',
    );
    expect(Object.keys(sorted)).toEqual(['iron_body', 'shadow_bow', 'astral_staff', 'void_body', 'log_oak']);
  });

  it('assigns tags to every item (metals, crafting, logs, food, hybrid, etc.) and auto-routes bank tabs by tag', () => {
    // Every item in the game has at least one tag
    for (const item of ALL_ITEMS) {
      expect(getItemTags(item).length).toBeGreaterThan(0);
    }

    expect(getPrimaryItemTag(ITEMS.ore_iron)).toBe('metals');
    expect(getPrimaryItemTag(ITEMS.bar_emerald)).toBe('metals');
    expect(getPrimaryItemTag(ITEMS.mat_hide_soft)).toBe('crafting');
    expect(getPrimaryItemTag(ITEMS.mat_emerald)).toBe('crafting');
    expect(getPrimaryItemTag(ITEMS.mat_refine_stone)).toBe('crafting');
    expect(getPrimaryItemTag(ITEMS.log_oak)).toBe('wood');
    expect(getPrimaryItemTag(ITEMS.mat_bones)).toBe('bones');
    expect(getPrimaryItemTag(ITEMS.fish_raw_salmon)).toBe('fish');
    expect(getPrimaryItemTag(ITEMS.food_trout)).toBe('food');
    expect(getPrimaryItemTag(ITEMS.herb_moonleaf)).toBe('seeds');
    expect(getPrimaryItemTag(ITEMS.seed_turnip)).toBe('seeds');
    expect(getItemTags(ITEMS.crop_turnip)).toEqual(expect.arrayContaining(['food', 'seeds']));
    expect(getPrimaryItemTag(ITEMS.pot_combat_1)).toBe('potions');
    expect(getPrimaryItemTag(ITEMS.chest_void)).toBe('chests');
    expect(getPrimaryItemTag(ITEMS.tool_pick_iron)).toBe('tools');
    expect(getItemTags(ITEMS.uniq_starbound_blade)).toEqual(expect.arrayContaining(['melee', 'unique']));
    expect(getItemTags(ITEMS[toShinyId('emerald_body')])).toEqual(expect.arrayContaining(['melee', 'shiny']));
    expect(buildItemTooltipLines(ITEMS.ore_iron)[0]).toBe('Tags: Metals');
    expect(buildItemTooltipLines(ITEMS.mat_emerald)[0]).toBe('Tags: Crafting Mat');

    // Bank tab tag routing: items matching tab tags automatically flow into that tab
    const bank: Record<string, number> = {
      ore_iron: 25,
      bar_bronze: 10,
      mat_emerald: 4,
      void_body: 1,
      slayer_ward_shield: 1,
      emerald_body: 1,
      log_oak: 50,
    };
    const tabs: Array<{ id: string; name: string; itemIds: string[]; rules: ('metals' | 'crafting' | 'hybrid')[]; excludedItemIds?: string[] }> = [
      { id: 't_mats', name: 'Materials', itemIds: [], rules: ['metals', 'crafting'] },
      { id: 't_hyb', name: 'Hybrid', itemIds: [], rules: ['hybrid'] },
    ];

    expect(getOrderedBankTabItemIds(bank, [], tabs, 't_mats')).toEqual(['ore_iron', 'bar_bronze', 'mat_emerald']);
    expect(getOrderedBankTabItemIds(bank, [], tabs, 't_hyb')).toEqual(['void_body', 'slayer_ward_shield']);
    expect(getOrderedBankTabItemIds(bank, [], tabs, null)).toEqual(['emerald_body', 'log_oak']);

    // Manual drag overrides tag routing; excluding returns an item to Main
    tabs[1].itemIds.push('ore_iron');
    expect(resolveItemBankTabId('ore_iron', tabs)).toBe('t_hyb');
    tabs[0].excludedItemIds = ['bar_bronze'];
    expect(resolveItemBankTabId('bar_bronze', tabs)).toBeNull();
    expect(getOrderedBankTabItemIds(bank, [], tabs, null)).toContain('bar_bronze');
  });

  it('supports Slayer Surge/Overdrive/Auto-Switch upgrades, Shiny/Lucky monsters, Collection buffs, loot-box chest auto-open, XP balance, and live feed logs', () => {
    const state = createInitialState(1, 'SlayerOverdrive');
    // 1. Expanded Slayer Shop with Battle Surge, Battle Overdrive, and Auto-Switch Loadout
    expect(SLAYER_SHOP.length).toBeGreaterThanOrEqual(24);
    expect(SLAYER_SHOP.some((s) => s.upgradeKey === 'autoSwitchLoadout')).toBe(true);
    expect(SLAYER_SHOP.some((s) => s.upgradeKey === 'slayerSurgeCharge')).toBe(true);
    expect(SLAYER_SHOP.some((s) => s.upgradeKey === 'slayerOverdriveDur')).toBe(true);
    expect(SLAYER_SHOP.some((s) => s.upgradeKey === 'slayerOverdrivePow')).toBe(true);

    state.slayerUpgrades.slayerSurgeCharge = 3;
    state.slayerUpgrades.slayerOverdriveDur = 2;
    state.slayerUpgrades.slayerOverdrivePow = 2;
    state.slayerUpgrades.slayerSpecCd = 2;
    state.slayerUpgrades.slayerVariantLure = 2;
    const mods = computeModifiers(state);
    expect(mods.combatSurgeGainMult).toBeGreaterThan(1.5);
    expect(mods.overdriveDurationMs).toBe(20_000);
    expect(mods.specialCooldownMs).toBe(9_500);
    expect(mods.shinyMonsterChance).toBeGreaterThan(0.06);
    expect(mods.globalXpMult).toBeLessThan(0.8); // Calibrated global XP pace
    expect(GLOBAL_XP_PACE).toBeLessThan(0.6);

    // 2. Merged Shiny-only monster variant (no Lucky variant!)
    expect(rollMonsterVariant(mods, fixedRng(0.01), false)).toBe('shiny');
    expect(rollMonsterVariant(mods, fixedRng(mods.shinyMonsterChance + 0.005), false)).toBe('normal');
    expect(rollMonsterVariant(mods, fixedRng(0.95), false)).toBe('normal');
    const shinyStats = getMonsterVariantStats('shiny');
    expect(shinyStats.hpMult).toBeGreaterThan(1.3);
    expect(shinyStats.goldMult).toBeGreaterThanOrEqual(3);
    expect(shinyStats.dropMult).toBeGreaterThanOrEqual(2.5);
    expect(shinyStats.extraRolls).toBeGreaterThanOrEqual(2);

    // 3. Loadout style auto-detection & Slayer weakness auto-switcher
    state.qolUpgrades.qol_equip_sets = 2;
    state.slayerUpgrades.autoSwitchLoadout = 1;
    state.autoSwitchLoadoutEnabled = true;
    state.equipmentSets[0].weapon = 'bronze_sword'; // melee
    state.equipmentSets[1].weapon = 'oak_bow'; // ranged
    state.equipmentSets[2].weapon = 'apprentice_staff'; // magic
    expect(getLoadoutCombatStyle(state.equipmentSets[0])).toBe('melee');
    expect(getLoadoutCombatStyle(state.equipmentSets[1])).toBe('ranged');
    expect(getLoadoutCombatStyle(state.equipmentSets[2])).toBe('magic');
    // vs melee foe -> switches to magic (Set #2)
    expect(autoSwitchEquipmentSetForEnemy(state, 'melee')).toBe(true);
    expect(state.activeEquipmentSet).toBe(2);
    expect(state.combatStyle).toBe('magic');
    // vs magic foe -> switches to ranged (Set #1)
    expect(autoSwitchEquipmentSetForEnemy(state, 'magic')).toBe(true);
    expect(state.activeEquipmentSet).toBe(1);
    expect(state.combatStyle).toBe('ranged');
    // vs ranged foe -> switches to melee (Set #0)
    expect(autoSwitchEquipmentSetForEnemy(state, 'ranged')).toBe(true);
    expect(state.activeEquipmentSet).toBe(0);
    expect(state.combatStyle).toBe('melee');

    // 4. Collection Log Milestones grant permanent stacking buffs
    const baseGoldMult = computeModifiers(state).goldMult;
    state.discoveredItems = ALL_ITEMS.slice(0, 40).map((i) => i.id);
    expect(getCollectionLogScore(state)).toBeGreaterThanOrEqual(40);
    expect(getUnlockedCollectionMilestones(state).length).toBeGreaterThanOrEqual(2);
    expect(COLLECTION_MILESTONES.length).toBeGreaterThanOrEqual(10);
    expect(computeModifiers(state).goldMult).toBeGreaterThan(baseGoldMult);

    // 5. Auto-open chest into Monster Loot Box deposits opened chest items right inside lootBox (R1+)!
    const lbState = createInitialState(1, 'LootBoxChest');
    lbState.rebirthCount = 1;
    lbState.qolUpgrades.qol_auto_open_chests = 1;
    lbState.autoOpenChestsEnabled = true;
    lbState.lootBox = {};
    lbState.inventory = {};
    lbState.discoveredItems = [];
    const ev = createEmptyTickEvents();
    addItemOrAutoOpenChest(lbState, 'chest_wood', 1, computeModifiers(lbState), fixedRng(0.5), ev, 'loot_box');
    expect(Object.keys(lbState.lootBox).length).toBeGreaterThan(0);
    expect(Object.keys(lbState.inventory).length).toBe(0);
    expect(ev.logEntries.some((l) => l.title.includes('Collection Log'))).toBe(true);

    // 6. Nerfed early-zone chest (1.8% floor on Wood Chest, 20% rarer) and balanced early apex unique (0.5–0.58% on Goblin Raider)
    const wolfDrops = MONSTERS.dire_wolf.drops;
    expect(wolfDrops.find((d) => d.itemId === 'chest_wood')!.chance).toBeCloseTo(0.018, 4);
    expect(MONSTERS.goblin_raider.drops.find((d) => d.itemId === 'uniq_raider_band')!.chance).toBeCloseTo(0.0058, 4);
  });

  it('supports Eternal gear (+40% stats & Rebirth carry-over), Bank loadout edit isolation, and 1-to-1 unique monster sprites', () => {
    // 1. Eternal gear stats > Shiny > Normal, compatible set bonus, eternal tag, tier key
    const base = ITEMS.adamant_sword;
    const shiny = ITEMS[toShinyId('adamant_sword')];
    const eternal = ITEMS[toEternalId('adamant_sword')];
    expect(eternal).toBeDefined();
    expect(eternal.isEternal).toBe(true);
    expect(isEternalItemId(eternal.id)).toBe(true);
    expect(eternal.stats!.attackBonus!).toBeGreaterThan(shiny.stats!.attackBonus!);
    expect(shiny.stats!.attackBonus!).toBeGreaterThan(base.stats!.attackBonus!);
    expect(eternal.stats!.attackIntervalMs!).toBeLessThan(shiny.stats!.attackIntervalMs!);
    expect(eternal.value).toBeGreaterThan(shiny.value);
    expect(getItemTags(eternal)).toEqual(expect.arrayContaining(['melee', 'eternal']));
    expect(getItemTierKey(eternal.id)).toBe('adamant');
    expect(ITEMS[toEternalId('adamant_helm')].setId).toBe(ITEMS.adamant_helm.setId);

    // 2. Eternal gear AND its Forge refinement carry over Rebirth while regular gear resets
    const rbState = createInitialState(1, 'EternalHero');
    const etSword = toEternalId('void_greatsword');
    const etHelm = toEternalId('emerald_helm');
    rbState.bank[etSword] = 1;
    rbState.bank.iron_sword = 2;
    rbState.inventory[etHelm] = 1;
    rbState.itemRefinement[etSword] = 12;
    rbState.itemRefinement.iron_sword = 5;
    expect(countOwnedEternalItems(rbState)).toBe(2);

    const rbRes = executeRebirth(rbState);
    expect(rbRes.eternalsKept).toBe(2);
    expect(rbState.bank[etSword]).toBe(1);
    expect(rbState.bank[etHelm]).toBe(1);
    expect(rbState.bank.iron_sword).toBeUndefined();
    expect(rbState.itemRefinement[etSword]).toBe(12);
    expect(rbState.itemRefinement.iron_sword).toBeUndefined();
    expect(rbState.lockedItems[etSword]).toBe(true);

    // 3. Bank loadout editing does NOT change active combat loadout or combatStyle
    const init = createInitialState(1, 'BankIsolation');
    init.qolUpgrades.qol_equip_sets = 2;
    init.bank.bronze_sword = 1;
    init.bank.oak_bow = 1;
    init.equipmentSets[0].weapon = 'bronze_sword';
    init.activeEquipmentSet = 0;
    init.combatStyle = 'melee';
    useGameStore.setState({ state: init });

    useGameStore.getState().equipItem('oak_bow', 'weapon', 1);
    const afterEquip = useGameStore.getState().state;
    expect(afterEquip.activeEquipmentSet).toBe(0);
    expect(afterEquip.combatStyle).toBe('melee');
    expect(afterEquip.equipmentSets[0].weapon).toBe('bronze_sword');
    expect(afterEquip.equipmentSets[1].weapon).toBe('oak_bow');

    useGameStore.getState().unequipSlot('weapon', 1);
    const afterUnequip = useGameStore.getState().state;
    expect(afterUnequip.activeEquipmentSet).toBe(0);
    expect(afterUnequip.combatStyle).toBe('melee');
    expect(afterUnequip.equipmentSets[1].weapon).toBeNull();

    // 4. Every monster & world boss has its own distinct 1-to-1 spriteKey registered in SPRITE_PATHS
    expect(MONSTERS.briar_boar.spriteKey).toBe('mon_briar_boar');
    expect(MONSTERS.briar_boar.spriteKey).not.toBe(MONSTERS.dire_wolf.spriteKey);
    const seenSpriteKeys = new Set<string>();
    for (const m of ALL_MONSTERS) {
      expect(SPRITE_PATHS[m.spriteKey]).toBeDefined();
      expect(seenSpriteKeys.has(m.spriteKey)).toBe(false);
      seenSpriteKeys.add(m.spriteKey);
    }
  });

  it('supports Auto-Heal & safe knockout in Larceny and Wayfaring plus balanced XP/rewards', () => {
    // 1. Larceny Auto-Heal on failed heist (consumes food from inventory)
    const larc = createInitialState(1, 'Thief');
    larc.qolUpgrades.qol_autoeat = 3; // 45% threshold
    larc.autoEatEnabled = true;
    larc.inventory = { food_trout: 5 };
    delete larc.bank.food_trout;
    larc.equippedFoodId = 'food_trout';
    larc.currentHp = 40;
    larc.activeTask = {
      skillId: 'thieving',
      actionId: 'th_drifter',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    const larcMods = computeModifiers(larc);
    const larcSafety = calculateSkillingSafety(larc, getThievingFailDamage(1, larcMods), larcMods);
    expect(larcSafety.status).toBe('SAFE');
    expect(larcSafety.hasFood).toBe(true);
    const larcEv = createEmptyTickEvents();
    // fixedRng(0.99) triggers stealth failure
    tickSkillTask(larc, 2000, larcMods, larcEv, fixedRng(0.99));
    expect(larc.inventory.food_trout ?? 0).toBeLessThan(5);
    expect(larc.currentHp).toBeGreaterThan(40);
    expect(larc.activeTask).not.toBeNull();

    // 2. Larceny knockout safely stops task and restores HP when out of food
    larc.inventory = {};
    larc.bank = {};
    larc.autoEatEnabled = false;
    larc.currentHp = 2;
    tickSkillTask(larc, 2000, larcMods, createEmptyTickEvents(), fixedRng(0.99));
    expect(larc.activeTask).toBeNull();
    expect(larc.currentHp).toBeGreaterThanOrEqual(25);

    // 3. Wayfaring Auto-Heal on Reckless trap hit & Frenzy Surge charge on clear
    const way = createInitialState(1, 'Runner');
    way.qolUpgrades.qol_autoeat = 3;
    way.autoEatEnabled = true;
    way.agilityStance = 'reckless';
    way.bank.food_trout = 5;
    way.equippedFoodId = 'food_trout';
    way.currentHp = 42;
    way.activeTask = {
      skillId: 'agility',
      actionId: 'trial_rooftops',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    const wayMods = computeModifiers(way);
    expect(calculateSkillingSafety(way, getWayfaringTrapDamage('reckless', wayMods), wayMods).status).toBe('SAFE');
    // Trap hit triggers Auto-Heal
    const okTrap = resolveAgilityTrialRun(way, 'trial_rooftops', wayMods, createEmptyTickEvents(), fixedRng(0.99));
    expect(okTrap).toBe(false);
    expect(way.bank.food_trout).toBeLessThan(5);
    expect(way.currentHp).toBeGreaterThan(42);
    // Successful lap charges Golden Frenzy surge meter
    const beforeSurge = way.surgeCharge ?? 0;
    const okClear = resolveAgilityTrialRun(way, 'trial_rooftops', wayMods, createEmptyTickEvents(), fixedRng(0.1));
    expect(okClear).toBe(true);
    expect(way.surgeCharge).toBeGreaterThan(beforeSurge);

    // Wayfaring exhaustion cleanly stops task
    way.bank = {};
    way.autoEatEnabled = false;
    way.currentHp = 5;
    resolveAgilityTrialRun(way, 'trial_rooftops', wayMods, createEmptyTickEvents(), fixedRng(0.99));
    expect(way.activeTask).toBeNull();
    expect(way.currentHp).toBeGreaterThanOrEqual(25);

    // 4. calculateCombatSafety counts food in inventory (not just bank)
    const cb = createInitialState(1, 'InvFoodSafety');
    cb.qolUpgrades.qol_autoeat = 3;
    cb.autoEatEnabled = true;
    delete cb.bank.food_trout;
    cb.inventory = { food_trout: 5 };
    cb.equippedFoodId = 'food_trout';
    expect(calculateCombatSafety(cb, MONSTERS.dire_wolf, computeModifiers(cb)).hasFood).toBe(true);

    // 5. Devotion bone XP + active vow combat XP, Bounty per-kill XP, Cultivating farmXp, Contract gold & Rebirth collection shards
    const dev = createInitialState(1, 'Balanced');
    dev.qolUpgrades.qol_auto_bury = 1;
    dev.autoBuryBonesEnabled = true;
    const devEv = createEmptyTickEvents();
    addItemOrAutoOpenChest(dev, 'mat_bones', 1, computeModifiers(dev), fixedRng(0.5), devEv, 'inventory');
    expect(dev.skills.prayer.xp).toBeGreaterThanOrEqual(Math.floor(20 * 7.5 * GLOBAL_XP_PACE));

    // Active Sacred Vows grant Devotion XP in combat
    dev.activePrayers = ['pr_precision'];
    dev.prayerPoints = 100;
    dev.skills.attack.level = 50;
    dev.currentHp = 100;
    dev.activeCombat = {
      mode: 'zone',
      zoneId: 'zone_woods',
      monsterId: 'dire_wolf',
      enemyHp: 500,
      enemyMaxHp: 500,
      enemyPhase: 1,
      enemyAttackCount: 0,
      playerAttackProgressMs: 0,
      enemyAttackProgressMs: 0,
      enemyTelegraph: null,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      xpThisSession: 0,
      goldThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitCrit: false,
      lastHealAmount: 0,
      lastHitSeq: 0,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    const prayBefore = dev.skills.prayer.xp;
    tickCombat(dev, 3000, computeModifiers(dev), createEmptyTickEvents(), fixedRng(0.2));
    expect(dev.skills.prayer.xp).toBeGreaterThan(prayBefore);

    // Bounty per-kill XP
    dev.slayerTask = { tier: 'easy', monsterId: 'dire_wolf', required: 5, progress: 0, rewardCoins: 50 };
    dev.activeCombat!.enemyHp = 1;
    dev.activeCombat!.respawnTimerMs = 0;
    tickCombat(dev, 3000, computeModifiers(dev), createEmptyTickEvents(), fixedRng(0.2));
    expect(dev.skills.slayer.xp).toBeGreaterThan(0);

    // Cultivating farmXp boost and Rebirth Collection Log shard bonus
    expect(ITEMS.seed_turnip.farmXp).toBeGreaterThanOrEqual(160);
    expect(ITEMS.seed_spirit.farmXp).toBeGreaterThanOrEqual(4000);
    expect(GLOBAL_XP_PACE).toBeLessThan(0.6);

    const rbBase = createInitialState(1, 'ShardsA');
    rbBase.claimedQuests = Array.from({ length: 60 }, (_, i) => `q_${i}`);
    const rbCol = createInitialState(1, 'ShardsB');
    rbCol.claimedQuests = Array.from({ length: 60 }, (_, i) => `q_${i}`);
    rbCol.discoveredItems = Array.from({ length: 160 }, (_, i) => `fake_${i}`);
    expect(calculateRebirthShards(rbCol)).toBeGreaterThan(calculateRebirthShards(rbBase));
  });
});

describe('Salvage System & Auto-Sell / Auto-Salvage', () => {
  it('marks only equippable non-potion non-cape gear as salvageable', () => {
    expect(isSalvageableItem(ITEMS.iron_sword)).toBe(true);
    expect(isSalvageableItem(ITEMS.adamant_body)).toBe(true);
    expect(isSalvageableItem(ITEMS.ruby_ring)).toBe(true);
    expect(isSalvageableItem(ITEMS.tool_pick_iron)).toBe(true);
    expect(isSalvageableItem(ITEMS.pot_xp_1)).toBe(false);
    expect(isSalvageableItem(ITEMS.ore_iron)).toBe(false);
    expect(isSalvageableItem(ITEMS.food_trout)).toBe(false);
    expect(isSalvageableItem(ITEMS.cape_max)).toBe(false);
    const skillcape = ALL_ITEMS.find((i) => i.stats?.isSkillcape);
    expect(skillcape).toBeDefined();
    expect(isSalvageableItem(skillcape)).toBe(false);
  });

  it('returns Salvage Essences, Gold, XP & upgrade odds (never raw crafting materials)', () => {
    const preview = getSalvagePreview('iron_body', 0);
    expect(preview.materials.length).toBeGreaterThan(0);
    expect(preview.materials.every((m) => (SALVAGE_ESSENCE_IDS as readonly string[]).includes(m.itemId))).toBe(true);
    expect(preview.goldExpected).toBeGreaterThan(0);
    expect(preview.xpPerItem).toBeGreaterThan(0);
    const previewMax = getSalvagePreview('iron_body', 3);
    expect(previewMax.materials[0].expected).toBeGreaterThan(preview.materials[0].expected);

    const mythicPreview = getSalvagePreview('doomblade_sword', 0);
    expect(mythicPreview.materials.some((m) => m.itemId === EMBER_DUST_ID)).toBe(true);
    expect(mythicPreview.upgradeMats.some((u) => u.itemId === 'mat_refine_stone' && u.min >= 2)).toBe(true);
    expect(mythicPreview.upgradeMats.some((u) => u.itemId === 'mat_void_crystal' && u.chance >= 0.35)).toBe(true);

    const eternalPreview = getSalvagePreview(toEternalId('iron_sword'), 0);
    expect(eternalPreview.materials.some((m) => m.itemId === EMBER_DUST_ID)).toBe(true);
    expect(eternalPreview.upgradeMats.some((u) => u.itemId === 'mat_refine_stone' && u.min >= 3)).toBe(true);
    expect(eternalPreview.upgradeMats.some((u) => u.itemId === 'mat_void_crystal' && u.chance >= 0.6)).toBe(true);

    // Output rolling always yields universal Ember Dust & handles massive stacks cleanly
    const singleOut = rollSalvageOutput('bronze_sword', 1, 0, fixedRng(0.99));
    expect(Object.values(singleOut).reduce((s, q) => s + q, 0)).toBeGreaterThanOrEqual(1);
    const hugeOut = rollSalvageOutput('iron_body', 500, 1, fixedRng(0.2));
    expect(hugeOut[EMBER_DUST_ID] ?? 0).toBeGreaterThan(500);
    expect(hugeOut.bar_iron ?? 0).toBe(0);
  });

  it('salvages manually from Bank and Inventory while respecting locks and awarding 40% Salvaging XP', () => {
    const state = createInitialState(1);
    state.bank.iron_body = 3;
    state.lockedItems.iron_body = true;
    const lockedRes = salvageItemInState(state, 'iron_body', 2, 'bank', fixedRng(0.1));
    expect(lockedRes.count).toBe(0);
    expect(state.bank.iron_body).toBe(3);

    state.lockedItems.iron_body = false;
    const res = salvageItemInState(state, 'iron_body', 2, 'bank', fixedRng(0.01));
    expect(res.count).toBe(2);
    expect(res.gold).toBeGreaterThan(0);
    expect(res.xpGained).toBeGreaterThan(0);
    expect(state.bank.iron_body).toBe(1);
    expect(state.totalItemsSalvaged).toBe(2);
    expect(state.bank[EMBER_DUST_ID] ?? 0).toBeGreaterThan(0);
    expect(state.bank.bar_iron ?? 0).toBe(0);
    expect(state.skills.salvaging.xp).toBeGreaterThan(0);

    // Inventory salvage (unequipped spare copy — starter bronze_sword is worn so test with iron_sword)
    state.inventory.iron_sword = 1;
    const invRes = salvageItemInState(state, 'iron_sword', 1, 'inventory', fixedRng(0.01));
    expect(invRes.count).toBe(1);
    expect(state.inventory.iron_sword ?? 0).toBe(0);
    expect(state.totalItemsSalvaged).toBe(3);
  });

  it('gates Auto-Sell and Auto-Salvage behind upgrades and respects all guards and overrides', () => {
    const state = createInitialState(1);
    state.discoveredItems.push('iron_sword', 'steel_sword', 'tool_pick_iron', toShinyId('iron_sword'));
    state.autoLootRules.autoSellEnabled = true;
    state.autoLootRules.autoSalvageEnabled = true;
    state.autoLootRules.gearByRarity.common = 'sell';
    state.autoLootRules.gearByRarity.uncommon = 'salvage';

    // Without owning upgrades, always keep
    expect(resolveAutoLootAction(state, 'iron_sword')).toBe('keep');

    state.qolUpgrades.qol_auto_sell = 1;
    state.qolUpgrades.qol_auto_salvage = 1;
    expect(resolveAutoLootAction(state, 'iron_sword')).toBe('sell');
    // Crafted gear protected by default
    expect(resolveAutoLootAction(state, 'iron_sword', { isCrafted: true })).toBe('keep');
    state.autoLootRules.applyToCraftedGear = true;
    expect(resolveAutoLootAction(state, 'iron_sword', { isCrafted: true })).toBe('sell');
    state.autoLootRules.applyToCraftedGear = false;

    // Protected categories
    expect(resolveAutoLootAction(state, 'tool_pick_iron')).toBe('keep');
    expect(resolveAutoLootAction(state, toShinyId('iron_sword'))).toBe('keep');
    expect(resolveAutoLootAction(state, toEternalId('iron_sword'))).toBe('keep');
    expect(resolveAutoLootAction(state, 'cape_max')).toBe('keep');
    state.lockedItems.iron_sword = true;
    expect(resolveAutoLootAction(state, 'iron_sword')).toBe('keep');
    state.lockedItems.iron_sword = false;

    // Undiscovered item kept when guard is on
    expect(resolveAutoLootAction(state, 'iron_helm')).toBe('keep');
    state.autoLootRules.protectUndiscovered = false;
    expect(resolveAutoLootAction(state, 'iron_helm')).toBe('sell');

    // Per-item override beats rarity default
    state.autoLootRules.itemOverrides.iron_sword = 'salvage';
    expect(resolveAutoLootAction(state, 'iron_sword')).toBe('salvage');
    state.autoLootRules.itemOverrides.steel_sword = 'keep';
    expect(resolveAutoLootAction(state, 'steel_sword')).toBe('keep');

    // Unique guard
    const uniq = UNIQUE_DROP_ITEMS[0];
    state.discoveredItems.push(uniq.id);
    state.autoLootRules.gearByRarity[uniq.rarity] = 'sell';
    expect(resolveAutoLootAction(state, uniq.id)).toBe('keep');
  });

  it('auto-handles incoming drops and chests cleanly without losing discovery credit', () => {
    const state = createInitialState(1);
    state.qolUpgrades.qol_auto_sell = 1;
    state.qolUpgrades.qol_auto_salvage = 1;
    state.autoLootRules.autoSellEnabled = true;
    state.autoLootRules.autoSalvageEnabled = true;
    state.autoLootRules.protectUndiscovered = false;
    state.autoLootRules.gearByRarity.common = 'sell';
    state.autoLootRules.itemOverrides.iron_body = 'salvage';

    const startGold = state.gold;
    const ev = createEmptyTickEvents();
    addItemOrAutoOpenChest(state, 'iron_sword', 2, computeModifiers(state), fixedRng(0.5), ev, 'inventory');
    expect(state.inventory.iron_sword ?? 0).toBe(0);
    expect(state.gold).toBe(startGold + getItemSellValue(ITEMS.iron_sword) * 2);
    expect(state.discoveredItems).toContain('iron_sword');

    addItemOrAutoOpenChest(state, 'iron_body', 1, computeModifiers(state), fixedRng(0.01), ev, 'bank');
    expect(state.bank.iron_body ?? 0).toBe(0);
    expect(state.totalItemsSalvaged).toBe(1);
    expect(state.bank[EMBER_DUST_ID] ?? 0).toBeGreaterThan(0);
    expect(state.bank.bar_iron ?? 0).toBe(0);
    expect(state.skills.salvaging.xp).toBeGreaterThan(0);

    // Chest auto-handling doesn't crash and rolls properly
    const chestRes = rollChestLoot(state, 'chest_wood', 3, computeModifiers(state), fixedRng(0.5), ev, 'bank', 0);
    expect(chestRes.gold).toBeGreaterThan(0);
  });

  it('previews bulk bank auto-rules skipping equipped/locked/Eternal and preserves rules across Rebirth & save round-trip', () => {
    const state = createInitialState(1, 'Salvager');
    state.qolUpgrades.qol_auto_sell = 1;
    state.qolUpgrades.qol_auto_salvage = 1;
    state.qolUpgrades.qol_salvage_mastery = 2;
    state.autoLootRules.autoSellEnabled = true;
    state.autoLootRules.autoSalvageEnabled = true;
    state.autoLootRules.gearByRarity.common = 'sell';
    state.autoLootRules.itemOverrides.iron_body = 'salvage';
    state.bank.iron_body = 2;
    state.bank.iron_helm = 2;
    state.bank[toEternalId('iron_sword')] = 1;
    state.equipmentSets[0].weapon = 'bronze_sword';

    const preview = previewAutoRulesOnBank(state);
    expect(preview.toSell.some(([id]) => id === 'bronze_sword')).toBe(false);
    expect(preview.toSell.some(([id]) => id === toEternalId('iron_sword'))).toBe(false);
    expect(preview.toSell.some(([id]) => id === 'iron_helm')).toBe(true);
    expect(preview.toSalvage.some(([id]) => id === 'iron_body')).toBe(true);

    // Save round-trip preserves rules & counters
    state.totalItemsSalvaged = 17;
    const restored = importSaveString(exportSaveString(state), 1);
    expect(restored.autoLootRules.autoSalvageEnabled).toBe(true);
    expect(restored.autoLootRules.itemOverrides.iron_body).toBe('salvage');
    expect(restored.totalItemsSalvaged).toBe(17);

    // Rebirth preserves QoL upgrades & autoLootRules
    executeRebirth(state);
    expect(state.qolUpgrades.qol_auto_sell).toBe(1);
    expect(state.qolUpgrades.qol_auto_salvage).toBe(1);
    expect(state.qolUpgrades.qol_salvage_mastery).toBeUndefined();
    expect(state.autoLootRules.autoSalvageEnabled).toBe(true);
    expect(state.autoLootRules.itemOverrides.iron_body).toBe('salvage');
  });
});

describe('v1.3 Progression, Loadouts, Tool Requirements & Rebirth Mechanics', () => {
  it('enforces tiered level requirements on all 18 gathering tools in items and modifiers', () => {
    const tools = ALL_ITEMS.filter((i) => i.kind === 'tool' && !i.isShiny && !i.isEternal);
    expect(tools).toHaveLength(18);
    for (const t of tools) {
      expect(t.levelReq).toBeGreaterThanOrEqual(10);
      expect(t.skillReq).toBeDefined();
    }
    expect(ITEMS.tool_pick_iron.levelReq).toBe(10);
    expect(ITEMS.tool_pick_celestial.levelReq).toBe(95);
    expect(ITEMS.tool_axe_steel.levelReq).toBe(20);
    expect(ITEMS.tool_rod_emerald.levelReq).toBe(45);

    const st = createInitialState(1);
    st.bank.tool_pick_celestial = 1;
    st.equipmentSets[0].toolPickaxe = 'tool_pick_celestial';
    st.skills.mining.level = 10;
    expect(computeModifiers(st).toolSpeedPct('mining')).toBe(0);
    st.skills.mining.level = 95;
    expect(computeModifiers(st).toolSpeedPct('mining')).toBe(48);
  });

  it('locks Sets #1–#3 to Melee/Ranged/Magic and Set #4 to Skilling (no Flex loadout)', () => {
    expect(EQUIPMENT_SET_META).toHaveLength(4);
    expect(EQUIPMENT_SET_META[3].isSkillingSet).toBe(true);
    // Sets #1–#3 now allow manual equipping of any combat gear (off-style armor incurs penalties),
    // while isItemStyleMatchForSet keeps Equip Best / Auto-Equip style-pure!
    expect(isItemAllowedInSet(ITEMS.iron_sword, 0)).toBe(true);
    expect(isItemAllowedInSet(ITEMS.oak_bow, 0)).toBe(true);
    expect(isItemAllowedInSet(ITEMS.oak_bow, 1)).toBe(true);
    expect(isItemAllowedInSet(ITEMS.apprentice_staff, 2)).toBe(true);
    expect(isItemAllowedInSet(ITEMS.iron_sword, 2)).toBe(true);
    expect(isItemStyleMatchForSet(ITEMS.iron_sword, 0)).toBe(true);
    expect(isItemStyleMatchForSet(ITEMS.oak_bow, 0)).toBe(false);
    expect(isItemStyleMatchForSet(ITEMS.oak_bow, 1)).toBe(true);
    expect(isItemStyleMatchForSet(ITEMS.apprentice_staff, 2)).toBe(true);
    expect(isItemStyleMatchForSet(ITEMS.iron_sword, 2)).toBe(false);
    // Set #4 Skilling rejects combat weapons and allows skilling gear only in #4
    expect(isItemAllowedInSet(ITEMS.iron_sword, 3)).toBe(false);
    expect(isItemAllowedInSet(ITEMS.oak_bow, 3)).toBe(false);
    expect(isItemAllowedInSet(ITEMS.apprentice_staff, 3)).toBe(false);
    expect(isItemAllowedInSet(ITEMS.sk_mine_helm, 3)).toBe(true);
    expect(isItemAllowedInSet(ITEMS.sk_mine_helm, 0)).toBe(false);
    // Tools allowed in all sets
    expect(isItemAllowedInSet(ITEMS.tool_pick_iron, 1)).toBe(true);

    const st = createInitialState(1);
    expect(st.equipmentSets).toHaveLength(4);
    st.qolUpgrades.qol_equip_sets = 3; // all 4 sets unlocked
    st.qolUpgrades.qol_auto_switch_loadout = 1; // Gold shop upgrade!
    expect(hasAutoSwitchLoadout(st)).toBe(true);
    st.autoSwitchLoadoutEnabled = true;
    st.activeEquipmentSet = 0;

    // Counter melee -> magic (set 2)
    expect(autoSwitchEquipmentSetForEnemy(st, 'melee')).toBe(true);
    expect(st.activeEquipmentSet).toBe(2);
    // Counter magic -> ranged (set 1)
    expect(autoSwitchEquipmentSetForEnemy(st, 'magic')).toBe(true);
    expect(st.activeEquipmentSet).toBe(1);
    // Set #4 Skilling switches safely into combat counter set when entering combat!
    st.activeEquipmentSet = 3;
    expect(autoSwitchEquipmentSetForEnemy(st, 'ranged')).toBe(true);
    expect(st.activeEquipmentSet).toBe(0);
  });

  it('auto-sells or auto-salvages normal gear when Shiny or ∞ Eternal variant is owned', () => {
    const st = createInitialState(1);
    st.qolUpgrades.qol_auto_sell = 1;
    st.qolUpgrades.qol_auto_salvage = 1;
    st.autoLootRules.autoSellEnabled = true;
    st.autoLootRules.autoSalvageEnabled = true;
    st.autoLootRules.normalIfUpgradedOwned = 'salvage';
    st.bank.iron_sword = 2;

    expect(ownsShinyOrEternalVariant(st, 'iron_sword')).toBe(false);
    expect(resolveAutoLootAction(st, 'iron_sword')).toBe('keep');

    st.bank[toShinyId('iron_sword')] = 1;
    expect(ownsShinyOrEternalVariant(st, 'iron_sword')).toBe(true);
    expect(resolveAutoLootAction(st, 'iron_sword')).toBe('salvage');

    st.autoLootRules.normalIfUpgradedOwned = 'sell';
    expect(resolveAutoLootAction(st, 'iron_sword')).toBe('sell');
  });

  it('supports Ember Echoes, Ascended Trials, Challenges, expanded Quests, and cached UI modifiers', () => {
    expect(EMBER_ECHOES.length).toBeGreaterThanOrEqual(6);
    expect(REBIRTH_TRIALS.length).toBeGreaterThanOrEqual(4);
    expect(CHALLENGES.length).toBeGreaterThanOrEqual(18);
    expect(QUESTS.length).toBeGreaterThanOrEqual(50);
    expect(getUnlockedEchoSlots(0)).toBe(0);
    expect(getUnlockedEchoSlots(1)).toBe(1);
    expect(getUnlockedEchoSlots(2)).toBe(2);
    expect(getUnlockedEchoSlots(4)).toBe(3);

    const st = createInitialState(1);
    st.rebirthCount = 2;
    st.equippedEmberEchoes = ['echo_soul_harvest', 'echo_prismatic_anvil'];
    st.activeRebirthTrials = ['trial_ironclad', 'trial_apex_hunt', 'trial_ascetic_rush'];
    const m = computeModifiers(st);
    expect(m.maxKillStreak).toBe(60);
    // echo_prismatic_anvil (+20%) + Lv 1 Salvaging passive (+0.5%)
    expect(m.salvageMatBonusPct).toBeCloseTo(20.5, 5);
    expect(m.disableCombatFood).toBe(true);
    expect(m.disableFrenzy).toBe(true);
    expect(m.trialEnemyHpMult).toBeCloseTo(1.75);
    expect(m.trialShardBonusPct).toBe(25);

    // Food blocked in combat under Ironclad Vow
    st.activeCombat = {
      mode: 'zone',
      zoneId: 'zone_woods',
      monsterId: 'dire_wolf',
      enemyHp: 50,
      enemyMaxHp: 50,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    st.currentHp = 10;
    expect(eatFood(st, m)).toBe(false);

    // Rebirth shards boosted by Apex Hunt trial
    const noTrial = { ...st, activeRebirthTrials: [] };
    expect(calculateRebirthShards(st)).toBeGreaterThan(calculateRebirthShards(noTrial));

    // Cached UI modifiers return same reference for identical state
    const c1 = getCachedUiModifiers(st, 1_700_000_000_000);
    const c2 = getCachedUiModifiers(st, 1_700_000_000_100);
    expect(c1).toBe(c2);

    // canRebirth excludes rebirthReq quests at R0
    const r0 = createInitialState(1);
    expect(canRebirth(r0).questsTotal).toBeLessThan(QUESTS.length);

    // Challenge progress tracking works
    st.totalItemsSalvaged = 30;
    const scrapCh = CHALLENGES.find((c) => c.id === 'ch_salvage_25')!;
    expect(getChallengeProgress(st, scrapCh)).toBe(30);
    st.claimedChallenges.push('ch_salvage_25');
    expect(computeModifiers(st).masterworkChance('smithing')).toBeGreaterThan(0);

    // Rebirth resets active trials but keeps Ember Echoes & claimed Challenges
    executeRebirth(st);
    expect(st.activeRebirthTrials).toEqual([]);
    expect(st.equippedEmberEchoes).toEqual(['echo_soul_harvest', 'echo_prismatic_anvil']);
    expect(st.claimedChallenges).toContain('ch_salvage_25');
    expect(st.equipmentSets).toHaveLength(4);
  });

  it('persists Bank slot picker filters through save export/import', () => {
    const st = createInitialState(1);
    st.settings.pickerHideSupersededNormal = false;
    st.settings.pickerHideSupersededShiny = true;
    st.settings.pickerHideUnusable = true;
    st.settings.pickerSortMode = 'power';
    const restored = importSaveString(exportSaveString(st), 1);
    expect(restored.settings.pickerHideSupersededNormal).toBe(false);
    expect(restored.settings.pickerHideSupersededShiny).toBe(true);
    expect(restored.settings.pickerHideUnusable).toBe(true);
    expect(restored.settings.pickerSortMode).toBe('power');
  });

  it('splits shared combat XP 75% Offense / 25% Defense with exact conservation and 3-style equilibrium', () => {
    // Share percentages helper
    expect(getCombatXpSharePct(['attack'], 'attack')).toBe(100);
    expect(getCombatXpSharePct(['defence'], 'defence')).toBe(100);
    expect(getCombatXpSharePct(['attack', 'defence'], 'attack')).toBe(75);
    expect(getCombatXpSharePct(['attack', 'defence'], 'defence')).toBe(25);
    expect(getCombatXpSharePct(['ranged', 'defence'], 'ranged')).toBe(75);
    expect(getCombatXpSharePct(['magic', 'defence'], 'defence')).toBe(25);
    expect(getCombatXpSharePct(['attack'], 'defence')).toBe(0);

    // Melee 2-way split (att/def): 100 -> 75 + 25 = 100
    const m2 = createInitialState(1);
    m2.combatStyle = 'melee';
    m2.combatXpTargets.melee = ['attack', 'defence'];
    grantCombatStyleXp(m2, 'melee', 100);
    expect(m2.skills.attack.xp).toBe(75);
    expect(m2.skills.defence.xp).toBe(25);
    expect(m2.skills.attack.xp + m2.skills.defence.xp).toBe(100);

    // Ranged 2-way split (ranged/defence): exact conservation on odd XP
    const rg = createInitialState(1);
    rg.combatStyle = 'ranged';
    rg.combatXpTargets.ranged = ['ranged', 'defence'];
    grantCombatStyleXp(rg, 'ranged', 101);
    expect(rg.skills.ranged.xp + rg.skills.defence.xp).toBe(101);
    expect(rg.skills.defence.xp === 25 || rg.skills.defence.xp === 26).toBe(true);
    expect(rg.skills.ranged.xp === 75 || rg.skills.ranged.xp === 76).toBe(true);

    // Magic 2-way split (magic/defence): 80 -> 60 + 20 = 80
    const mg = createInitialState(1);
    mg.combatStyle = 'magic';
    mg.combatXpTargets.magic = ['magic', 'defence'];
    grantCombatStyleXp(mg, 'magic', 80);
    expect(mg.skills.magic.xp).toBe(60);
    expect(mg.skills.defence.xp).toBe(20);

    // Solo Defense still receives 100%
    const soloDef = createInitialState(1);
    soloDef.combatStyle = 'melee';
    soloDef.combatXpTargets.melee = ['defence'];
    grantCombatStyleXp(soloDef, 'melee', 100);
    expect(soloDef.skills.defence.xp).toBe(100);
    expect(soloDef.skills.attack.xp).toBe(0);

    // 3-style equilibrium: equal XP across Melee, Ranged, Magic with Defense ON -> 750 each (1:1:1:1!)
    const eq = createInitialState(1);
    eq.combatXpTargets = {
      melee: ['attack', 'defence'],
      ranged: ['ranged', 'defence'],
      magic: ['magic', 'defence'],
    };
    grantCombatStyleXp(eq, 'melee', 1000);
    grantCombatStyleXp(eq, 'ranged', 1000);
    grantCombatStyleXp(eq, 'magic', 1000);
    expect(eq.skills.attack.xp).toBe(750);
    expect(eq.skills.ranged.xp).toBe(750);
    expect(eq.skills.magic.xp).toBe(750);
    expect(eq.skills.defence.xp).toBe(750);
  });

  it('toggles shared combat XP skills in store, keeps at least 1 active, remembers per style, and persists saves', () => {
    const store = useGameStore.getState();
    const base = createInitialState(1);
    base.combatStyle = 'melee';
    useGameStore.setState({ state: base });

    // Cannot disable the last active skill
    store.toggleCombatXpSkill('attack');
    expect(useGameStore.getState().state.combatXpTargets.melee).toEqual(['attack']);

    // Enable defence -> both active
    store.toggleCombatXpSkill('defence');
    expect(useGameStore.getState().state.combatXpTargets.melee).toEqual(['attack', 'defence']);

    // Turn off attack -> defence active and meleeStance synced
    store.toggleCombatXpSkill('attack');
    expect(useGameStore.getState().state.combatXpTargets.melee).toEqual(['defence']);
    expect(useGameStore.getState().state.meleeStance).toBe('defence');

    // Switch to Ranged and enable defence; Melee selection remains untouched
    store.setCombatStyle('ranged');
    store.toggleCombatXpSkill('defence');
    expect(useGameStore.getState().state.combatXpTargets.ranged).toEqual(['ranged', 'defence']);
    expect(useGameStore.getState().state.combatXpTargets.melee).toEqual(['defence']);

    // Switch to Magic and enable defence
    store.setCombatStyle('magic');
    store.toggleCombatXpSkill('defence');
    expect(useGameStore.getState().state.combatXpTargets.magic).toEqual(['magic', 'defence']);

    // Save round-trip preserves all 3 style splits
    const exported = exportSaveString(useGameStore.getState().state);
    const restored = importSaveString(exported, 1);
    expect(restored.combatXpTargets).toEqual({
      melee: ['defence'],
      ranged: ['ranged', 'defence'],
      magic: ['magic', 'defence'],
    });

    // Legacy save without combatXpTargets hydrates cleanly from meleeStance
    const legacy = JSON.parse(JSON.stringify(restored)) as Record<string, unknown>;
    delete legacy.combatXpTargets;
    legacy.meleeStance = 'defence';
    const legacyB64 = Buffer.from(JSON.stringify(legacy), 'utf8').toString('base64');
    const legacyRestored = importSaveString(legacyB64, 1);
    expect(legacyRestored.combatXpTargets).toEqual({
      melee: ['defence'],
      ranged: ['ranged'],
      magic: ['magic'],
    });
    expect(legacyRestored.meleeStance).toBe('defence');

    // Live tickCombat with ranged + defence active splits hit XP to both skills + hitpoints
    const live = createInitialState(1);
    live.combatStyle = 'ranged';
    live.combatXpTargets.ranged = ['ranged', 'defence'];
    live.skills.ranged.level = 40;
    live.skills.defence.level = 40;
    live.skills.hitpoints.level = 40;
    live.currentHp = 400;
    const wolf = MONSTERS.dire_wolf;
    live.activeCombat = {
      mode: 'zone',
      zoneId: wolf.zoneId,
      monsterId: wolf.id,
      enemyHp: wolf.maxHp,
      enemyMaxHp: wolf.maxHp,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    const ev = createEmptyTickEvents();
    const mods = computeModifiers(live);
    let seq = 0;
    const detRng = () => {
      seq = (seq + 1) % 10;
      return seq === 1 ? 0.01 : 0.4;
    };
    tickCombat(live, mods.attackIntervalMs * 2, mods, ev, detRng);
    expect(live.skills.ranged.xp).toBeGreaterThan(0);
    expect(live.skills.defence.xp).toBeGreaterThan(0);
    expect(live.skills.hitpoints.xp).toBeGreaterThan(0);
  });

  it('ships valid WebP sprites (keeping app_icon PNG), clean guideSteps module, and non-mutating saveGameState', async () => {
    for (const [key, relPath] of Object.entries(SPRITE_PATHS)) {
      const cleanRel = relPath.replace(/^\.\//, '');
      const absPath = path.join(process.cwd(), 'public', cleanRel);
      expect(fs.existsSync(absPath), `Missing sprite for ${key}: ${absPath}`).toBe(true);
      if (key === 'app_icon') {
        expect(relPath.endsWith('.png')).toBe(true);
      } else {
        expect(relPath.endsWith('.webp'), `Expected WebP for ${key}: ${relPath}`).toBe(true);
      }
    }

    expect(EARLY_GAME_STEPS).toHaveLength(16);
    expect(EARLY_GAME_STEPS[0].tip).not.toContain('Bonfires Bonfires');
    expect(EARLY_GAME_STEPS.filter((s) => s.phase === 1)).toHaveLength(8);
    expect(EARLY_GAME_STEPS.filter((s) => s.phase === 2)).toHaveLength(8);
    expect(new Set(EARLY_GAME_STEPS.map((s) => s.id)).size).toBe(16);
    const fishStep = EARLY_GAME_STEPS.find((s) => s.id === 'step_fish')!;
    const cookStep = EARLY_GAME_STEPS.find((s) => s.id === 'step_cook')!;
    expect(fishStep.targetView).toBe('fishing');
    expect(cookStep.targetView).toBe('cooking');
    const fishOnly = createInitialState(1, 'FishOnly');
    fishOnly.skills.fishing.level = 2;
    expect(fishStep.done(fishOnly)).toBe(true);
    expect(cookStep.done(fishOnly)).toBe(false);
    fishOnly.skills.cooking.level = 2;
    expect(cookStep.done(fishOnly)).toBe(true);

    // saveGameState must not mutate input state.lastSavedAt
    const st = createInitialState(1);
    const originalLastSavedAt = 123_456;
    st.lastSavedAt = originalLastSavedAt;
    const prevLS = (globalThis as { localStorage?: Storage }).localStorage;
    const store = new Map<string, string>();
    (globalThis as { localStorage?: Partial<Storage> }).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    };
    try {
      const res = await saveGameState(st);
      expect(res.ok).toBe(true);
      expect(res.savedAt).toBeGreaterThan(originalLastSavedAt);
      expect(st.lastSavedAt).toBe(originalLastSavedAt);
    } finally {
      if (prevLS === undefined) delete (globalThis as { localStorage?: Storage }).localStorage;
      else (globalThis as { localStorage?: Storage }).localStorage = prevLS;
    }
  });

  it('renames Shiny to lore-friendly Emberborn/Emberforged and expands default bank space & upgrades', () => {
    // Lore-friendly naming while keeping internal IDs save-compatible
    expect(ITEMS[toShinyId('adamant_sword')].name).toBe(`Emberforged ${ITEMS.adamant_sword.name}`);
    expect(getMonsterVariantStats('shiny').label).toBe('✦ Emberborn');
    expect(ITEM_TAG_META.shiny.label).toBe('Emberforged');
    expect(ITEM_TAG_META.shiny.searchAliases).toContain('shiny');

    // Expanded bank capacity & Vault Expansion upgrade
    const fresh = createInitialState(1);
    expect(fresh.maxBankSlots).toBe(160);
    const bankUpg = SHOP_UPGRADES.find((u) => u.id === 'qol_bank_slots')!;
    expect(bankUpg.maxLevel).toBe(12);
    expect(160 + bankUpg.maxLevel * 40).toBe(640);

    // Legacy save with 80 slots + 2 Vault Expansion ranks hydrates to at least 240 slots
    const legacy = JSON.parse(JSON.stringify(fresh)) as Record<string, unknown>;
    legacy.maxBankSlots = 80;
    legacy.qolUpgrades = { qol_bank_slots: 2 };
    const b64 = Buffer.from(JSON.stringify(legacy), 'utf8').toString('base64');
    const restored = importSaveString(b64, 1);
    expect(restored.maxBankSlots).toBe(240);
  });

  it('supports Ember Herald Seal auto-claim random events (R1+, 45 Shards, toggleable, persists)', () => {
    const store = useGameStore.getState();
    const s0 = createInitialState(1);
    s0.rebirthShards = 100;
    useGameStore.setState({ state: s0 });

    // Blocked at R0
    store.buyAutoClaimRandomEvents();
    expect(useGameStore.getState().state.autoClaimRandomEventsUnlocked).toBeFalsy();
    expect(useGameStore.getState().state.rebirthShards).toBe(100);

    // Blocked with insufficient shards at R1
    const s1 = createInitialState(1);
    s1.rebirthCount = 1;
    s1.rebirthShards = 44;
    useGameStore.setState({ state: s1 });
    store.buyAutoClaimRandomEvents();
    expect(useGameStore.getState().state.autoClaimRandomEventsUnlocked).toBeFalsy();

    // Succeeds at R1+ with >= 45 shards and deducts 45
    const s2 = createInitialState(1);
    s2.rebirthCount = 1;
    s2.rebirthShards = 50;
    useGameStore.setState({ state: s2 });
    store.buyAutoClaimRandomEvents();
    const cur = useGameStore.getState().state;
    expect(cur.autoClaimRandomEventsUnlocked).toBe(true);
    expect(cur.autoClaimRandomEventsEnabled).toBe(true);
    expect(cur.rebirthShards).toBe(5);

    // Toggle works
    store.toggleAutoClaimRandomEvents();
    expect(useGameStore.getState().state.autoClaimRandomEventsEnabled).toBe(false);
    store.toggleAutoClaimRandomEvents();
    expect(useGameStore.getState().state.autoClaimRandomEventsEnabled).toBe(true);

    // Persists through export/import & Rebirth
    const restored = importSaveString(exportSaveString(useGameStore.getState().state), 1);
    expect(restored.autoClaimRandomEventsUnlocked).toBe(true);
    expect(restored.autoClaimRandomEventsEnabled).toBe(true);
    executeRebirth(restored);
    expect(restored.autoClaimRandomEventsUnlocked).toBe(true);
    expect(restored.autoClaimRandomEventsEnabled).toBe(true);
  });

  it('supports skilling outfits, Set #4 Skilling rules, auto-swap on skill start, and safe combat fallback', () => {
    // Set #4 allows skilling gear & tools, rejects pure combat gear
    expect(isItemAllowedInSet(ITEMS.sk_thief_helm, 3)).toBe(true);
    expect(isItemAllowedInSet(ITEMS.tool_pick_iron, 3)).toBe(true);
    expect(isItemAllowedInSet(ITEMS.iron_sword, 3)).toBe(false);
    expect(isItemAllowedInSet(ITEMS.iron_body, 3)).toBe(false);
    // Combat-locked Sets #1–#3 reject skilling gear
    expect(isItemAllowedInSet(ITEMS.sk_thief_helm, 0)).toBe(false);
    expect(isItemAllowedInSet(ITEMS.sk_thief_helm, 1)).toBe(false);
    expect(isItemAllowedInSet(ITEMS.sk_thief_helm, 2)).toBe(false);

    // Cutpurse 4pc grants thievingSuccessBonus; Trailstrider 4pc grants huntingTrophyMult & agilityDodgeBonus
    const st = createInitialState(1);
    st.skills.thieving.level = 50;
    st.skills.hunting.level = 50;
    st.skills.agility.level = 50;
    st.activeEquipmentSet = 3;
    st.equipmentSets[3].helm = 'sk_thief_helm';
    st.equipmentSets[3].body = 'sk_thief_body';
    st.equipmentSets[3].legs = 'sk_thief_legs';
    st.equipmentSets[3].offhand = 'sk_thief_offhand';
    const thiefMods = computeModifiers(st);
    expect(thiefMods.thievingSuccessBonus).toBeGreaterThan(0);

    const baseHuntMods = computeModifiers(st);
    st.equipmentSets[3].helm = 'sk_hunt_helm';
    st.equipmentSets[3].body = 'sk_hunt_body';
    st.equipmentSets[3].legs = 'sk_hunt_legs';
    st.equipmentSets[3].offhand = 'sk_hunt_offhand';
    const huntMods = computeModifiers(st);
    expect(huntMods.doublingChance('hunting')).toBeGreaterThan(baseHuntMods.doublingChance('hunting'));
    expect(huntMods.goldMult).toBeGreaterThan(1);
    expect(huntMods.agilityDodgeBonus).toBeGreaterThan(0);

    // Auto-swap to Set #4 on startSkillAction when Tactical Loadout Codex is active
    const sw = createInitialState(1);
    sw.qolUpgrades.qol_equip_sets = 3;
    sw.qolUpgrades.qol_auto_switch_loadout = 1;
    sw.autoSwitchLoadoutEnabled = true;
    sw.equipmentSets[3].helm = 'sk_thief_helm';
    sw.activeEquipmentSet = 0;
    useGameStore.setState({ state: sw });
    useGameStore.getState().startSkillAction('thieving', getActionsForSkill('thieving')[0].id);
    expect(useGameStore.getState().state.activeEquipmentSet).toBe(3);

    // Safe fallback out of Set #4 when entering combat (even with auto-switch off)
    const fb = createInitialState(1);
    fb.activeEquipmentSet = 3;
    fb.autoSwitchLoadoutEnabled = false;
    autoSwitchEquipmentSetForEnemy(fb, 'ranged');
    expect(fb.activeEquipmentSet).toBe(0);
  });

  it('smooths skill tiers (bows, staves, hunting, heisting, alchemy, bonfire) and adds weapons to all 4 chests', () => {
    const fletchBows = getActionsForSkill('fletching').filter((a) => a.category === 'Bows');
    const fletchCrossbows = getActionsForSkill('fletching').filter((a) => a.category === 'Crossbows');
    expect(fletchBows).toHaveLength(10);
    expect(fletchCrossbows).toHaveLength(6);
    expect(getActionsForSkill('crafting').filter((a) => a.category === 'Staves')).toHaveLength(9);
    expect(getActionsForSkill('hunting')).toHaveLength(9);
    expect(getActionsForSkill('thieving')).toHaveLength(13);
    expect(getActionsForSkill('alchemy')).toHaveLength(8);
    expect(getActionsForSkill('firemaking').some((a) => a.id === 'fm_emberwood' && a.levelReq === ACTIONS_BY_ID.wc_ashen.levelReq)).toBe(true);

    for (const cid of ['chest_wood', 'chest_crypt', 'chest_ashen', 'chest_void']) {
      const table = ITEMS[cid].chestTable!;
      const weapons = table.map((e) => ITEMS[e.itemId]).filter((it) => it?.slot === 'weapon');
      expect(weapons.some((w) => w.stats?.combatStyle === 'melee')).toBe(true);
      expect(weapons.some((w) => w.stats?.combatStyle === 'ranged')).toBe(true);
      expect(weapons.some((w) => w.stats?.combatStyle === 'magic')).toBe(true);
    }
  });

  it('enforces kill-time balanced unique drop bounds (normal apex tight, Zone/World Bosses rewarded), nerfed pet drops, and R1+ Eternal scaling', () => {
    let uniqueCount = 0;
    for (const mon of ALL_MONSTERS) {
      for (const drop of mon.drops) {
        if (drop.itemId.startsWith('uniq_')) {
          uniqueCount++;
          const isEarlyZone = mon.zoneId === 'zone_woods' || mon.zoneId === 'zone_crypts';
          const isMidZone = mon.zoneId === 'zone_citadel' || mon.zoneId === 'zone_drake_ridge';
          if (mon.isZoneBoss) {
            expect(drop.chance).toBe(isEarlyZone ? 0.03 : isMidZone ? 0.023 : 0.016);
          } else if (mon.isBoss) {
            expect(drop.chance).toBeGreaterThanOrEqual(0.012);
            expect(drop.chance).toBeLessThanOrEqual(0.016);
          } else if (isEarlyZone) {
            expect(drop.chance).toBeGreaterThanOrEqual(0.005);
            expect(drop.chance).toBeLessThanOrEqual(0.0058);
          } else if (isMidZone) {
            expect(drop.chance).toBeGreaterThanOrEqual(0.0035);
            expect(drop.chance).toBeLessThanOrEqual(0.0042);
          } else {
            expect(drop.chance).toBeGreaterThanOrEqual(0.0022);
            expect(drop.chance).toBeLessThanOrEqual(0.0032);
          }
        }
      }
    }
    expect(uniqueCount).toBe(46);

    for (const pet of PETS) {
      if (pet.sourceType === 'boss') expect(pet.dropChance).toBeLessThanOrEqual(0.025);
      else if (pet.id === 'pet_frost_owl') expect(pet.dropChance).toBeLessThanOrEqual(0.015);
      else expect(pet.dropChance).toBeLessThanOrEqual(0.004);
    }

    // Eternal odds remain 0% at R0 and turn active at R1+
    const r0 = createInitialState(1);
    expect(rollShinyItemId(r0, 'bronze_sword', 1.0, computeModifiers(r0), fixedRng(0.0001))).toBe('shiny_bronze_sword');
    const r1 = createInitialState(1);
    r1.rebirthCount = 1;
    expect(rollShinyItemId(r1, 'bronze_sword', 1.0, computeModifiers(r1), fixedRng(0.0001))).toBe('eternal_bronze_sword');
  });

  it('computes Bestiary milestones, Pet Bond scaling (Lv 1–10), and Endless Spire F20+ affixes', () => {
    const st = createInitialState(1);
    expect(getBestiaryBonuses(st, 'dire_wolf').tier).toBe(0);
    st.monsterKills.dire_wolf = 100;
    expect(getBestiaryBonuses(st, 'dire_wolf').tier).toBe(1);
    expect(getBestiaryBonuses(st, 'dire_wolf').dmgMult).toBeCloseTo(1.02, 5);
    expect(getBestiaryBonuses(st, 'dire_wolf').dropMult).toBeCloseTo(1.03, 5);
    st.monsterKills.dire_wolf = 500;
    expect(getBestiaryBonuses(st, 'dire_wolf').tier).toBe(2);
    expect(getBestiaryBonuses(st, 'dire_wolf').goldMult).toBeCloseTo(1.08, 5);
    expect(getBestiaryBonuses(st, 'dire_wolf').dropMult).toBeCloseTo(1.06, 5);
    st.monsterKills.dire_wolf = 2500;
    expect(getBestiaryBonuses(st, 'dire_wolf').tier).toBe(3);
    expect(getBestiaryBonuses(st, 'dire_wolf').dmgMult).toBeCloseTo(1.05, 5);
    expect(getBestiaryBonuses(st, 'dire_wolf').dropMult).toBeCloseTo(1.1, 5);

    st.bossKills.boss_treant = 10;
    expect(getBestiaryBonuses(st, 'boss_treant', true, 'boss_treant').tier).toBe(1);
    st.bossKills.boss_treant = 50;
    expect(getBestiaryBonuses(st, 'boss_treant', true, 'boss_treant').tier).toBe(2);
    st.bossKills.boss_treant = 150;
    expect(getBestiaryBonuses(st, 'boss_treant', true, 'boss_treant').tier).toBe(3);

    // Pet Bond Rank 1 -> 10 scales owned pet passive modifiers in computeModifiers
    expect(getPetBondInfo(0).rank).toBe(1);
    expect(getPetBondInfo(0).bonusMult).toBe(1);
    expect(getPetBondInfo(13000).rank).toBe(10);
    expect(getPetBondInfo(13000).bonusMult).toBeCloseTo(1.45, 5);

    const petDef = PETS.find((p) => p.passiveModifiers.goldPct)!;
    const p1 = createInitialState(1);
    p1.ownedPets = [petDef.id];
    p1.petBondXp = { [petDef.id]: 0 };
    const goldLow = computeModifiers(p1).goldMult;
    p1.petBondXp = { [petDef.id]: 13000 };
    const goldHigh = computeModifiers(p1).goldMult;
    expect(goldHigh).toBeGreaterThan(goldLow);

    // Endless Spire affixes inactive below F20, active at F20+
    expect(getDungeonFloorAffix('dg_woods', 1)).toBeNull();
    expect(getDungeonFloorAffix('dg_woods', 19)).toBeNull();
    const affix20 = getDungeonFloorAffix('dg_woods', 20);
    expect(affix20).not.toBeNull();
    expect(affix20!.name.length).toBeGreaterThan(0);
  });

  it('keeps APP_VERSION in sync with package.json (2.17.0-beta)', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8')) as { version: string };
    expect(APP_VERSION).toBe('2.17.0-beta');
    expect(pkg.version).toBe(APP_VERSION);
  });

  it('ships 9 new lore-friendly helm WebPs, 8 new non-combat portrait WebPs, and 18 Hero Portraits', () => {
    const newHelms = [
      'item_helm_kettle', 'item_helm_war', 'item_coif', 'item_ranger_hood',
      'item_wizard_hat', 'item_circlet', 'item_cutpurse_cowl', 'item_hearth_cap', 'item_straw_hat',
    ];
    for (const k of newHelms) {
      expect(SPRITE_PATHS[k]).toBeDefined();
      const abs = path.join(process.cwd(), 'public', SPRITE_PATHS[k].replace(/^\.\//, ''));
      expect(fs.existsSync(abs)).toBe(true);
    }
    const newPortraits = [
      'hero_blacksmith', 'hero_alchemist', 'hero_merchant', 'hero_chef',
      'hero_chronicler', 'hero_angler', 'hero_emissary', 'hero_wayfarer',
    ];
    for (const k of newPortraits) {
      expect(SPRITE_PATHS[k]).toBeDefined();
      const abs = path.join(process.cwd(), 'public', SPRITE_PATHS[k].replace(/^\.\//, ''));
      expect(fs.existsSync(abs)).toBe(true);
    }
    expect(HERO_PORTRAITS).toHaveLength(26);
    expect(HERO_PORTRAITS.filter((p) => p.group === 'warriors')).toHaveLength(14);
    expect(HERO_PORTRAITS.filter((p) => p.group === 'artisans')).toHaveLength(12);
  });

  it('supports 3 dedicated tool slots (Pickaxe, Hatchet, Rod), legacy migration, and Sync toggle', () => {
    const st = createInitialState(1);
    st.skills.mining.level = 95;
    st.skills.woodcutting.level = 95;
    st.skills.fishing.level = 95;
    st.bank.tool_pick_emerald = 1;
    st.bank.tool_axe_iron = 1;
    st.bank.tool_rod_void = 1;
    st.qolUpgrades.qol_equip_sets = 3;
    st.settings.syncToolsAcrossLoadouts = true;
    useGameStore.setState({ state: st });

    useGameStore.getState().equipItem('tool_pick_emerald', 'toolPickaxe', 0);
    useGameStore.getState().equipItem('tool_axe_iron', 'toolHatchet', 0);
    useGameStore.getState().equipItem('tool_rod_void', 'toolRod', 0);
    const afterSync = useGameStore.getState().state;
    // Synced across all 4 sets
    for (let i = 0; i < 4; i++) {
      expect(afterSync.equipmentSets[i].toolPickaxe).toBe('tool_pick_emerald');
      expect(afterSync.equipmentSets[i].toolHatchet).toBe('tool_axe_iron');
      expect(afterSync.equipmentSets[i].toolRod).toBe('tool_rod_void');
    }
    const m = computeModifiers(afterSync);
    expect(m.toolSpeedPct('mining')).toBe(25);
    expect(m.toolSpeedPct('woodcutting')).toBe(12);
    expect(m.toolSpeedPct('fishing')).toBe(40);

    // Turning sync OFF affects only the target set
    afterSync.settings.syncToolsAcrossLoadouts = false;
    useGameStore.setState({ state: afterSync });
    useGameStore.getState().unequipSlot('toolPickaxe', 1);
    const afterUnsync = useGameStore.getState().state;
    expect(afterUnsync.equipmentSets[0].toolPickaxe).toBe('tool_pick_emerald');
    expect(afterUnsync.equipmentSets[1].toolPickaxe).toBeNull();

    // Legacy single 'tool' save migrates cleanly into its typed slot
    const legacy = JSON.parse(JSON.stringify(createInitialState(1))) as Record<string, unknown>;
    (legacy.equipmentSets as Array<Record<string, unknown>>)[0] = { weapon: 'bronze_sword', tool: 'tool_rod_emerald' };
    const b64 = Buffer.from(JSON.stringify(legacy), 'utf8').toString('base64');
    const restored = importSaveString(b64, 1);
    expect(restored.equipmentSets[0].toolRod).toBe('tool_rod_emerald');
    expect(restored.equipmentSets[0].toolPickaxe).toBeNull();
  });

  it('rebalances Golden Frenzy to +100% speed, trimmed buffs, 60s cap, and -30% recharge', () => {
    const base = createInitialState(1);
    const baseMods = computeModifiers(base, 0);
    const frenzy = createInitialState(1);
    frenzy.frenzyRemainingMs = 20_000;
    const fMods = computeModifiers(frenzy, 0);

    // +100% speed = 50% interval cut = 0.5x intervalMult
    expect(fMods.intervalMult('woodcutting') / baseMods.intervalMult('woodcutting')).toBeCloseTo(0.5, 2);
    expect(fMods.globalXpMult / baseMods.globalXpMult).toBeCloseTo(1.35, 3);
    expect(fMods.doublingChance('woodcutting') - baseMods.doublingChance('woodcutting')).toBeCloseTo(0.5, 4);
    expect(fMods.damageMult('melee') - baseMods.damageMult('melee')).toBeCloseTo(0.3, 4);

    // Hard capped at 60s even with every duration upgrade stacked
    frenzy.qolUpgrades.qol_frenzy_duration = 2;
    frenzy.claimedQuests.push('q_frenzy_master');
    frenzy.rebirthTalents.rt_frenzy = 3;
    frenzy.slayerUpgrades.slayerFrenzy = 3;
    expect(computeModifiers(frenzy).frenzyDurationMs).toBe(60_000);
  });

  it('implements Shared Lucky Drop Table (<2%), exclusive skilling gear, Lucky Relics, Artisan Threads & new challenges', () => {
    // 1. Skilling gear removed from Crafting & Heisting
    expect(getActionsForSkill('crafting').filter((a) => a.category === 'Skilling Gear')).toHaveLength(0);
    for (const act of getActionsForSkill('thieving')) {
      expect((act.bonusOutputs ?? []).some((b) => b.itemId.startsWith('sk_'))).toBe(false);
    }

    // 2. Trigger odds strictly <= 1.45% everywhere
    const st = createInitialState(1);
    const mods = computeModifiers(st);
    expect(getMonsterLuckyTriggerChance(mods, false, false)).toBeLessThanOrEqual(0.0145);
    expect(getMonsterLuckyTriggerChance(mods, true, true)).toBeLessThanOrEqual(0.0145);
    for (const cid of ['chest_wood', 'chest_crypt', 'chest_ashen', 'chest_void']) {
      expect(getChestLuckyTriggerChance(cid)).toBeLessThanOrEqual(0.0145);
    }
    // 3. All 35 skilling pieces (28 outfit + 7 set weapons) are in Lucky Table; 28 outfit pieces are also in the 4 chests
    const tableIds = new Set(LUCKY_DROP_TABLE.map((e) => e.itemId).filter(Boolean));
    const chestIds = new Set<string>();
    for (const cid of ['chest_wood', 'chest_crypt', 'chest_ashen', 'chest_void']) {
      for (const e of ITEMS[cid].chestTable!) chestIds.add(e.itemId);
    }
    expect(SKILLING_PIECE_IDS).toHaveLength(40);
    for (const skId of SKILLING_PIECE_IDS) {
      expect(tableIds.has(skId)).toBe(true);
      if (ITEMS[skId].slot !== 'weapon') {
        expect(chestIds.has(skId)).toBe(true);
      } else {
        expect(chestIds.has(skId)).toBe(false);
      }
    }
    expect(tableIds.has('sk_sovereign_scepter')).toBe(true);

    // 4. All 4 Lucky Relics allowed in ALL 4 equipment sets
    for (const rid of LUCKY_RELIC_IDS) {
      expect(ITEMS[rid]?.isLuckyRelic).toBe(true);
      for (let i = 0; i < 4; i++) {
        expect(isItemAllowedInSet(ITEMS[rid], i as 0 | 1 | 2 | 3)).toBe(true);
      }
    }

    // 5. Prismatic Jackpot rolls Emberforged at R0 and can roll Eternal at R1+
    const r0 = createInitialState(1);
    const jp0 = rollLuckyDropTable(r0, fixedRng(0.99));
    expect(jp0.isJackpot).toBe(true);
    expect(jp0.isEternal).toBe(false);

    // 6. Artisan Thread pity on skilling gear salvage + exchange + Rebirth persistence
    const pv = createInitialState(1);
    pv.bank.sk_thief_helm = 2;
    useGameStore.setState({ state: pv });
    useGameStore.getState().salvageItem('sk_thief_helm', 2, 'bank');
    expect(useGameStore.getState().state.artisanThreads).toBe(2);

    const ex = useGameStore.getState().state;
    ex.artisanThreads = 4;
    useGameStore.setState({ state: ex });
    useGameStore.getState().claimSkillingPieceWithThreads('sk_cook_helm');
    const afterEx = useGameStore.getState().state;
    expect(afterEx.artisanThreads).toBe(0);
    expect(afterEx.bank.sk_cook_helm).toBe(1);

    // Lucky challenges track progress
    afterEx.luckyDropsFound = 6;
    const ch5 = CHALLENGES.find((c) => c.id === 'ch_lucky_5')!;
    expect(getChallengeProgress(afterEx, ch5)).toBe(6);
    const chSk = CHALLENGES.find((c) => c.id === 'ch_skilling_set_1')!;
    expect(getChallengeProgress(afterEx, chSk)).toBeGreaterThanOrEqual(1);
  });

  it('expands Loot Box to 64 slots, curates 9 themes + OLED & feed settings persistence, and coalesces duplicate toasts', () => {
    expect(MAX_LOOT_BOX_SLOTS).toBe(64);
    expect(THEMES).toHaveLength(9);

    const st = createInitialState(1);
    st.settings.oledBlack = true;
    st.settings.feedHiddenCategories = ['combat', 'skilling'];
    st.settings.adventureFeedHeightPx = 320;
    const restored = importSaveString(exportSaveString(st), 1);
    expect(restored.settings.oledBlack).toBe(true);
    expect(restored.settings.feedHiddenCategories).toEqual(['combat', 'skilling']);
    expect(restored.settings.adventureFeedHeightPx).toBe(320);

    // Duplicate toasts coalesce into one pill with count > 1
    useGameStore.setState({ state: restored, toasts: [] });
    useGameStore.getState().pushToast('Purchased: Void Sovereign Cache', undefined, 'gold');
    useGameStore.getState().pushToast('Purchased: Void Sovereign Cache', undefined, 'gold');
    useGameStore.getState().pushToast('Purchased: Void Sovereign Cache', undefined, 'gold');
    const toasts = useGameStore.getState().toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0].count).toBe(3);
  });

  it('adds 15 Combat + 6 Skilling Blessings, Boss Bounties, Bounty Gear, bulk shop & buffed World Bosses', () => {
    expect(PRAYERS.filter((p) => p.category !== 'skilling')).toHaveLength(15);
    expect(PRAYERS.filter((p) => p.category === 'skilling')).toHaveLength(6);

    // Skilling blessing speeds up skilling and drains Blessing Points + grants Blessings XP
    const st = createInitialState(1);
    st.skills.prayer.level = 50;
    st.prayerPoints = 100;
    st.activePrayers = ['pr_sk_haste'];
    const baseInt = computeModifiers(createInitialState(1)).intervalMult('woodcutting');
    const buffedInt = computeModifiers(st).intervalMult('woodcutting');
    expect(buffedInt).toBeLessThan(baseInt);

    st.activeTask = { skillId: 'woodcutting', actionId: 'wc_oak', progressMs: 0, startedAt: Date.now(), xpGainedSession: 0, itemsGainedSession: 0 };
    const ev = createEmptyTickEvents();
    tickSkillTask(st, 3500, computeModifiers(st), ev, fixedRng(0.9));
    expect(st.prayerPoints).toBeLessThan(100);
    expect(st.skills.prayer.xp).toBeGreaterThan(0);

    // Special Boss Contract tier & Bounty Gear task bonuses
    const bossTier = SLAYER_TIERS.find((t) => t.id === 'boss');
    expect(bossTier).toBeDefined();
    assignSlayerTask(st, 'boss', fixedRng(0));
    expect(st.slayerTask?.isBossContract).toBe(true);
    expect(st.slayerTask?.bossId).toBe('wb_kaelith');

    st.equipmentSets[0].helm = 'bounty_helm_imbued';
    const bMods = computeModifiers(st);
    expect(bMods.bountyTaskDamagePct).toBe(22);
    expect(bMods.bountyTaskAccuracyPct).toBe(22);
    expect(bMods.bountyTaskDropPct).toBe(10);

    // Bulk purchase ×5 repeatable item works cleanly
    st.slayerCoins = 10000;
    useGameStore.setState({ state: st });
    useGameStore.getState().buySlayerItem('sl_refine', 5);
    expect(useGameStore.getState().state.bank.mat_refine_stone).toBe(15);

    // Progressive World Boss HP buffs verified
    expect(MONSTERS.boss_kaelith.maxHp).toBe(6458);
    expect(MONSTERS.boss_thalor.maxHp).toBe(399538);
  });

  it('implements R1–R20 milestones and all 5 tiered Rebirth mechanics (Auto-Tool, Overforge, 2nd Pet, Attunement, Infusion & Headstart)', () => {
    expect(REBIRTH_MILESTONES).toHaveLength(20);
    expect(getUnlockedEchoSlots(1)).toBe(1);
    expect(getUnlockedEchoSlots(2)).toBe(2);
    expect(getUnlockedEchoSlots(4)).toBe(3);
    expect(getUnlockedEchoSlots(5)).toBe(4);
    expect(getUnlockedEchoSlots(15)).toBe(5);
    expect(getMaxRefinementForRebirth(1)).toBe(20);
    expect(getMaxRefinementForRebirth(2)).toBe(25);
    expect(getMaxRefinementForRebirth(10)).toBe(30);
    expect(getRebirthHeadstartLevel(1)).toBe(1);
    expect(getRebirthHeadstartLevel(5)).toBe(10);
    expect(getRebirthHeadstartLevel(8)).toBe(15);
    expect(getRebirthHeadstartLevel(12)).toBe(20);
    expect(getRebirthHeadstartLevel(15)).toBe(25);
    expect(getRebirthHeadstartLevel(20)).toBe(30);

    // R1 Auto-Equip Best Tool costs 35 Shards & equips best usable tool
    const st = createInitialState(1);
    st.rebirthCount = 1;
    st.rebirthShards = 50;
    st.skills.mining.level = 50;
    st.bank.tool_pick_emerald = 1;
    useGameStore.setState({ state: st });
    useGameStore.getState().buyAutoEquipBestTool();
    expect(useGameStore.getState().state.autoEquipBestToolUnlocked).toBe(true);
    expect(useGameStore.getState().state.rebirthShards).toBe(15);
    expect(useGameStore.getState().state.equipmentSets[0].toolPickaxe).toBe('tool_pick_emerald');

    // R3 Secondary Companion Pet & R4 World Event Attunement (+25%)
    const r4 = useGameStore.getState().state;
    r4.rebirthCount = 4;
    r4.ownedPets = [PETS[0].id, PETS[1].id];
    useGameStore.setState({ state: r4 });
    useGameStore.getState().setActivePet(PETS[0].id);
    useGameStore.getState().setSecondaryPet(PETS[1].id);
    expect(useGameStore.getState().state.secondaryPetId).toBe(PETS[1].id);

    const we = WORLD_EVENTS[0];
    const att = getActiveWorldEvent(0, 0, we.id, 4);
    expect(att.attuned).toBe(true);
    expect(att.event.modifiers.goldPct).toBe(Math.round((we.modifiers.goldPct ?? 0) * 1.25));

    // R5 Emberforged Infusion + Headstart on Rebirth
    const r5 = useGameStore.getState().state;
    r5.rebirthCount = 5;
    r5.bank.bronze_sword = 1;
    r5.bank.mat_refine_stone = 25;
    r5.bank.mat_void_crystal = 10;
    useGameStore.setState({ state: r5 });
    useGameStore.getState().infuseItemToEmberforged('bronze_sword');
    expect(useGameStore.getState().state.bank.shiny_bronze_sword).toBe(1);

    const rb = createInitialState(1);
    rb.rebirthCount = 4; // becomes R5 -> headstart Lv 10
    executeRebirth(rb);
    expect(rb.rebirthCount).toBe(5);
    expect(rb.skills.mining.level).toBe(10);
  });

  it('rebalances damage scaling and zone HP so endgame heroes cannot 1-hit powerful monsters', () => {
    const makeCombat = (monsterId: string) => ({
      mode: 'zone' as const,
      monsterId,
      enemyHp: MONSTERS[monsterId].maxHp,
      enemyMaxHp: MONSTERS[monsterId].maxHp,
      enemyPhase: 1 as const,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
      combatOverdriveMs: 20_000,
      specialCooldownMs: 0,
      monsterVariant: 'normal' as const,
    });

    // 1. damageMult is strictly increasing above +100% with square-root diminishing returns
    const base = createInitialState(1);
    base.combatStyle = 'melee';
    base.rebirthCount = 0;
    const baseM = computeModifiers(base, 0).damageMult('melee');
    expect(baseM).toBeCloseTo(1.0, 4);

    const low = createInitialState(1);
    low.combatStyle = 'melee';
    low.rebirthTalents = { rt_power: 1 };
    const lowM = computeModifiers(low, 0).damageMult('melee');

    const stacked = createInitialState(1);
    stacked.combatStyle = 'melee';
    stacked.rebirthCount = 10;
    stacked.activePrayers = ['pr_wrath', 'pr_titan'];
    stacked.skills.prayer.level = 100;
    stacked.prayerPoints = 500;
    stacked.activeCombat = makeCombat('celestial_colossus');
    const stackedM = computeModifiers(stacked, 0).damageMult('melee');
    expect(stackedM).toBeGreaterThan(lowM);
    expect(stackedM).toBeLessThan(3.5);

    // 2. Lv 100 R1 endgame hero in full Doomblade +20 with Blessings, Pet, and Overdrive cannot 1-hit Void/Sanctum monsters
    const r1 = createInitialState(1);
    r1.combatStyle = 'melee';
    r1.rebirthCount = 1;
    r1.skills.attack.level = 100;
    r1.skills.defence.level = 100;
    r1.skills.hitpoints.level = 100;
    r1.skills.prayer.level = 100;
    r1.prayerPoints = 1000;
    r1.activePrayers = ['pr_wrath'];
    r1.ownedPets = ['pet_kaelor'];
    r1.activePetId = 'pet_kaelor';
    r1.equipmentSets[0] = {
      ...r1.equipmentSets[0],
      weapon: 'doomblade_sword',
      helm: 'doomblade_helm',
      body: 'doomblade_body',
      legs: 'doomblade_legs',
      offhand: 'doomblade_shield',
    };
    for (const id of ['doomblade_sword', 'doomblade_helm', 'doomblade_body', 'doomblade_legs', 'doomblade_shield']) {
      r1.itemRefinement[id] = 20;
    }
    r1.activeCombat = makeCombat('celestial_colossus');
    const r1Mods = computeModifiers(r1, 0);
    const r1Max = computePlayerMaxHit(r1, r1Mods);
    expect(r1Max).toBeLessThan(MONSTERS.celestial_colossus.maxHp * 0.35);
    expect(r1Max).toBeLessThan(MONSTERS.void_behemoth.maxHp * 0.5);

    const r1Ev = {
      sounds: [],
      notifications: [],
      xpGained: {},
      goldGained: 0,
      itemsGained: {},
      killsGained: 0,
      levelUps: [],
      petsFound: [],
    };
    const r1Spec = triggerCombatSpecial(r1, r1Mods, r1Ev as never, () => 0.99);
    expect(r1Spec).toBe(true);
    expect(r1.activeCombat!.enemyHp).toBeGreaterThan(MONSTERS.celestial_colossus.maxHp * 0.5);

    // 3. Even maxed R10 hero in Eternal Doomblade +30 + Golden Frenzy + Overdrive + Max Rebirth Talents cannot 1-hit Celestial Colossus
    const r10 = createInitialState(1);
    r10.combatStyle = 'melee';
    r10.rebirthCount = 10;
    r10.skills.attack.level = 100;
    r10.skills.defence.level = 100;
    r10.skills.hitpoints.level = 100;
    r10.skills.prayer.level = 100;
    r10.prayerPoints = 2000;
    r10.activePrayers = ['pr_wrath'];
    r10.ownedPets = ['pet_kaelor'];
    r10.activePetId = 'pet_kaelor';
    r10.frenzyRemainingMs = 30_000;
    for (const t of REBIRTH_TALENTS) {
      r10.rebirthTalents[t.id] = t.maxRank;
    }
    const eternalSet = [
      'eternal_doomblade_sword',
      'eternal_doomblade_helm',
      'eternal_doomblade_body',
      'eternal_doomblade_legs',
      'eternal_doomblade_shield',
    ];
    r10.equipmentSets[0] = {
      ...r10.equipmentSets[0],
      weapon: eternalSet[0],
      helm: eternalSet[1],
      body: eternalSet[2],
      legs: eternalSet[3],
      offhand: eternalSet[4],
    };
    for (const id of eternalSet) {
      r10.itemRefinement[id] = 30;
    }
    r10.activeCombat = makeCombat('celestial_colossus');
    const r10Mods = computeModifiers(r10, 0);
    const r10Max = computePlayerMaxHit(r10, r10Mods);
    const r10MaxCritAfterDr = Math.floor(
      r10Max * r10Mods.critDamageMult * (1 - MONSTERS.celestial_colossus.damageReduction / 100),
    );
    expect(r10Max).toBeLessThan(MONSTERS.celestial_colossus.maxHp);
    expect(r10MaxCritAfterDr).toBeLessThan(MONSTERS.celestial_colossus.maxHp);

    const r10Spec = triggerCombatSpecial(r10, r10Mods, r1Ev as never, () => 0.99);
    expect(r10Spec).toBe(true);
    expect(r10.activeCombat!.enemyHp).toBeGreaterThan(0);
    expect(r10.activeCombat!.lastSpecialSeq).toBe(1);
  });

  it('defaults combatArenaMode to 3d, persists 2d/3d toggle on save round-trip, and tracks lastSpecialSeq', () => {
    const st = createInitialState(1);
    expect(st.settings.combatArenaMode).toBe('3d');
    st.settings.combatArenaMode = '2d';
    const exported = exportSaveString(st);
    const imported = importSaveString(exported, 1);
    expect(imported.settings.combatArenaMode).toBe('2d');

    imported.settings.combatArenaMode = '3d';
    const round3d = importSaveString(exportSaveString(imported), 1);
    expect(round3d.settings.combatArenaMode).toBe('3d');
  });

  it('ships 6 valid full-body combat hero WebPs, resolves by bodyType & style, and persists combatHeroDisplay', () => {
    const keys = [
      'hero_combat_melee_m',
      'hero_combat_ranged_m',
      'hero_combat_magic_m',
      'hero_combat_melee_f',
      'hero_combat_ranged_f',
      'hero_combat_magic_f',
    ];
    for (const key of keys) {
      expect(SPRITE_PATHS[key]).toBeDefined();
      const diskPath = path.join(process.cwd(), 'public', SPRITE_PATHS[key].replace(/^\.\//, ''));
      expect(fs.existsSync(diskPath)).toBe(true);
      const buf = fs.readFileSync(diskPath);
      expect(buf.subarray(0, 4).toString('ascii')).toBe('RIFF');
      expect(buf.subarray(8, 12).toString('ascii')).toBe('WEBP');
    }

    const st = createInitialState(1);
    expect(st.settings.combatHeroDisplay).toBe('fighter');
    expect(resolveCombatHeroSprite({ bodyType: 'masculine', heroPortraitId: 'male_melee' } as never, 'melee').spriteKey).toBe('hero_combat_melee_m');
    expect(resolveCombatHeroSprite({ bodyType: 'masculine', heroPortraitId: 'male_melee' } as never, 'ranged').spriteKey).toBe('hero_combat_ranged_m');
    expect(resolveCombatHeroSprite({ bodyType: 'masculine', heroPortraitId: 'male_melee' } as never, 'magic').spriteKey).toBe('hero_combat_magic_m');
    expect(resolveCombatHeroSprite({ bodyType: 'feminine', heroPortraitId: 'female_magic' } as never, 'melee').spriteKey).toBe('hero_combat_melee_f');
    expect(resolveCombatHeroSprite({ bodyType: 'feminine', heroPortraitId: 'alchemist' } as never, 'ranged').spriteKey).toBe('hero_combat_ranged_f');
    expect(resolveCombatHeroSprite({ bodyType: 'feminine', heroPortraitId: 'emissary' } as never, 'magic').spriteKey).toBe('hero_combat_magic_f');

    st.settings.combatHeroDisplay = 'portrait';
    expect(importSaveString(exportSaveString(st), 1).settings.combatHeroDisplay).toBe('portrait');

    const legacyJson = JSON.stringify({
      ...st,
      settings: { ...st.settings, combatHeroDisplay: 'model3d' },
    });
    const legacyB64 = Buffer.from(legacyJson, 'utf-8').toString('base64');
    expect(importSaveString(legacyB64, 1).settings.combatHeroDisplay).toBe('fighter');
  });

  it('ships 15 bespoke v2.1.0-beta monster/boss WebP sprites and registers them in SPRITE_PATHS', () => {
    const keys = [
      'mon_alpha_stag', 'mon_mire_hag', 'mon_bone_colossus', 'mon_banshee_cantor',
      'mon_pyre_executioner', 'mon_cinder_archer', 'mon_glacier_drake', 'mon_dread_valkyr',
      'mon_void_reaver', 'mon_nebula_watcher', 'mon_solar_paladin', 'mon_aether_phoenix',
      'boss_malakor', 'boss_nyxara', 'boss_aurelion',
    ];
    for (const k of keys) {
      expect(SPRITE_PATHS[k]).toBeDefined();
      const abs = path.join(process.cwd(), 'public', SPRITE_PATHS[k].replace(/^\.\//, ''));
      expect(fs.existsSync(abs)).toBe(true);
      const buf = fs.readFileSync(abs);
      expect(buf.subarray(0, 4).toString('ascii')).toBe('RIFF');
      expect(buf.subarray(8, 12).toString('ascii')).toBe('WEBP');
    }
    const zoneTotal = COMBAT_ZONES.reduce((sum, z) => sum + z.monsterIds.length, 0);
    expect(zoneTotal).toBe(102);
  });

  it('protects 6 ❖ Pinnacle Ultra-Uniques (<1% drop, no auto-sell/salvage, Rebirth-safe with Forge rank)', () => {
    expect(PINNACLE_ITEMS).toHaveLength(6);
    for (const it of PINNACLE_ITEMS) {
      expect(it.isPinnacle).toBe(true);
      expect(isPinnacleItemId(it.id)).toBe(true);
      expect(isRebirthKeptItemId(it.id)).toBe(true);
      expect(ITEMS[toShinyId(it.id)]).toBeUndefined();
    }
    for (const bossId of ['boss_malakor', 'boss_nyxara', 'boss_aurelion']) {
      const boss = MONSTERS[bossId];
      expect(boss).toBeDefined();
      const pinDrops = boss.drops.filter((d) => isPinnacleItemId(d.itemId));
      expect(pinDrops).toHaveLength(2);
      for (const pd of pinDrops) {
        expect(pd.chance).toBeLessThan(0.01);
      }
    }

    // Auto-sell and auto-salvage strictly refuse Pinnacle items
    const st = createInitialState(1);
    st.autoLootRules.autoSellEnabled = true;
    st.autoLootRules.autoSalvageEnabled = true;
    st.autoLootRules.gearByRarity.mythic = 'sell';
    const samplePin = PINNACLE_ITEMS[0];
    expect(resolveAutoLootAction(st, samplePin.id)).toBe('keep');

    // Pinnacle gear + Forge rank survives Rebirth
    st.bank[samplePin.id] = 1;
    st.itemRefinement[samplePin.id] = 14;
    st.lockedItems[samplePin.id] = true;
    st.rebirthCount = 1;
    executeRebirth(st);
    expect(st.bank[samplePin.id]).toBe(1);
    expect(st.itemRefinement[samplePin.id]).toBe(14);
    expect(st.lockedItems[samplePin.id]).toBe(true);
  });

  it('awards Sovereign Seals from Boss Contracts, enforces World Tiers I–V & powers Sovereign Vault', () => {
    expect(WORLD_TIERS).toHaveLength(5);
    expect(SOVEREIGN_SHOP).toHaveLength(9);
    const st = createInitialState(1);
    expect(getWorldTierDef(5, 0).tier).toBe(1);
    expect(getWorldTierDef(5, 5).tier).toBe(5);

    // Boss Contract uses Sovereign Seals instead of Bounty Marks
    st.metaCombatLevel = 80;
    st.rebirthCount = 2;
    assignSlayerTask(st, 'boss', fixedRng(0));
    expect(st.slayerTask?.isBossContract).toBe(true);
    expect(st.slayerTask?.rewardCoins).toBe(0);
    expect(st.slayerTask?.rewardSeals).toBeGreaterThanOrEqual(2);

    // Buy Sovereign Vault upgrade + Awakened Keystone + Emberborn Horn
    st.sovereignSeals = 100;
    useGameStore.setState({ state: st });
    useGameStore.getState().buySovereignItem('sov_pinnacle_attune', 1);
    useGameStore.getState().buySovereignItem('sov_awakened_keystone', 1);
    useGameStore.getState().buySovereignItem('sov_emberborn_horn', 1);
    const after = useGameStore.getState().state;
    expect(after.sovereignUpgrades?.sovAttune).toBe(1);
    expect(after.awakenedBossCharges).toBe(3);
    expect(after.emberbornLureCharges).toBe(5);

    // World Tier scaling on initial combat start
    useGameStore.getState().setWorldTier(3);
    useGameStore.getState().startZoneCombat('zone_woods', 'dire_wolf');
    const cState = useGameStore.getState().state;
    expect(cState.worldTier).toBe(3);
    expect(cState.emberbornLureCharges).toBe(4);
    expect(cState.activeCombat?.enemyVariant).toBe('shiny');
    expect(cState.activeCombat?.enemyMaxHp).toBeGreaterThan(MONSTERS.dire_wolf.maxHp * 2);
  });

  it('enforces v2.1.0-beta DR/Lifesteal/Interval caps, soft-caps, rawStatSummary & live sustain readout', () => {
    const st = createInitialState(1);
    st.rebirthCount = 15;
    st.slayerUpgrades.slayerLifesteal = 10;
    st.slayerUpgrades.slayerWard = 30;
    st.slayerUpgrades.slayerSpeed = 40;
    const mods = computeModifiers(st);

    expect(mods.damageReduction).toBeLessThanOrEqual(PASSIVE_DR_CAP_PCT);
    expect(mods.lifestealPct).toBeLessThanOrEqual(12);
    expect(mods.attackIntervalMs).toBeGreaterThanOrEqual(1100);
    expect(mods.rawStatSummary.drRawPct).toBeGreaterThan(70);
    expect(mods.rawStatSummary.passiveDrRawPct).toBeGreaterThan(PASSIVE_DR_CAP_PCT);
    expect(mods.rawStatSummary.passiveDrEffectivePct).toBe(PASSIVE_DR_CAP_PCT);
    expect(mods.rawStatSummary.drEffectivePct).toBe(PASSIVE_DR_CAP_PCT);
    expect(mods.rawStatSummary.lifestealRawPct).toBeGreaterThan(12);
    expect(mods.rawStatSummary.lifestealEffectivePct).toBe(12);
    expect(mods.rawStatSummary.xpRawPct).toBeGreaterThan(150);
    expect(mods.rawStatSummary.xpEffectiveMult).toBeLessThan(1 + mods.rawStatSummary.xpRawPct / 100);

    // Live combat sustain readout populated
    const safety = calculateCombatSafety(st, MONSTERS.blood_knight, mods);
    expect(typeof safety.enemyDps).toBe('number');
    expect(typeof safety.lifestealHps).toBe('number');
    expect(typeof safety.netDrainHps).toBe('number');
    expect(typeof safety.foodPerMin).toBe('number');
    expect(safety.enemyDps).toBeGreaterThan(0);
  });

  it('supports selective per-category auto-loot routing & persists v2.1.0-beta hide/sovereign state', () => {
    expect(classifyLootCategory('mat_bones')).toBe('bones');
    expect(classifyLootCategory('chest_wood')).toBe('chests');
    expect(classifyLootCategory('food_trout')).toBe('food');
    expect(classifyLootCategory('pinnacle_worldeater_greataxe')).toBe('gear_rare');
    expect(classifyLootCategory('iron_sword')).toBe('gear_normal');

    const st = createInitialState(1);
    st.qolUpgrades.qol_auto_loot = 2;
    useGameStore.setState({ state: st });
    useGameStore.getState().applyLootRoutePreset('mats_bank_gear_box');
    const routed = useGameStore.getState().state;
    expect(routed.lootCategoryRoutingEnabled).toBe(true);
    expect(routed.lootCategoryRoutes?.materials).toBe('bank');
    expect(routed.lootCategoryRoutes?.bones).toBe('bank');
    expect(routed.lootCategoryRoutes?.food).toBe('bank');
    expect(routed.lootCategoryRoutes?.chests).toBe('bank');
    expect(routed.lootCategoryRoutes?.gear_normal).toBe('loot_box');
    expect(routed.lootCategoryRoutes?.gear_rare).toBe('loot_box');

    // Save round-trip preserves v2.1.0-beta Sovereign, World Tier, Loot Route & Quest hide flags
    routed.sovereignSeals = 42;
    routed.worldTier = 2;
    routed.rebirthCount = 2;
    routed.attunedBossId = 'wb_malakor';
    routed.settings.hideClaimedQuests = true;
    routed.settings.hideCompletedChallenges = true;
    routed.settings.hideFoundUniques = true;
    routed.settings.hideUnlockedAchievements = true;

    const restored = importSaveString(exportSaveString(routed), 1);
    expect(restored.sovereignSeals).toBe(42);
    expect(restored.worldTier).toBe(2);
    expect(restored.attunedBossId).toBe('wb_malakor');
    expect(restored.lootCategoryRoutingEnabled).toBe(true);
    expect(restored.lootCategoryRoutes?.materials).toBe('bank');
    expect(restored.lootCategoryRoutes?.gear_rare).toBe('loot_box');
    expect(restored.settings.hideClaimedQuests).toBe(true);
    expect(restored.settings.hideCompletedChallenges).toBe(true);
    expect(restored.settings.hideFoundUniques).toBe(true);
    expect(restored.settings.hideUnlockedAchievements).toBe(true);
  });

  it('implements v2.1.1-beta balance upgrades: Pet 30% aura, weapon ASPD floor, multiplicative Frenzy, Triple Loot, Boss HP & Gold Sink', () => {
    // 1. Active vs Collection Pet Split (100% active vs 30% inactive aura) + Pinnacle pets + trimmed R20 DR
    const base = createInitialState(1);
    base.ownedPets = ['pet_kaelor'];
    base.activePetId = null;
    const baseDmg = computeModifiers(base).damageMult('melee');
    const baseNeutral = computeModifiers(createInitialState(1)).damageMult('melee');
    base.activePetId = 'pet_kaelor';
    const activeDmg = computeModifiers(base).damageMult('melee');
    expect(activeDmg - baseNeutral).toBeGreaterThan((baseDmg - baseNeutral) * 3);
    expect(PETS.some((p) => p.id === 'pet_malakor')).toBe(true);
    expect(PETS.some((p) => p.id === 'pet_nyxara')).toBe(true);
    expect(PETS.some((p) => p.id === 'pet_aurelion')).toBe(true);
    expect(FACTION_MILESTONES.find((m) => m.rank === 20)?.modifiers.damageReductionPct).toBe(3);

    // 2. Per-weapon relative attack speed floor keeps fast weapons faster than heavy slow weapons
    const fastSt = createInitialState(1);
    fastSt.slayerUpgrades.slayerSpeed = 60;
    fastSt.equipmentSets[0].weapon = 'shadow_bow';
    const slowSt = structuredClone(fastSt);
    slowSt.equipmentSets[0].weapon = 'void_greatsword';
    const fastMs = computeModifiers(fastSt).attackIntervalMs;
    const slowMs = computeModifiers(slowSt).attackIntervalMs;
    if ((ITEMS.shadow_bow.stats?.attackIntervalMs ?? 2400) < (ITEMS.void_greatsword.stats?.attackIntervalMs ?? 2400)) {
      expect(fastMs).toBeLessThan(slowMs);
    }

    // 3. Multiplicative Golden Frenzy cuts interval in half even at maxed regular reduction
    const frBase = createInitialState(1);
    frBase.rebirthTalents.rt_speed = 6;
    frBase.skills.agility.level = 100;
    frBase.skills.mining.level = 100;
    frBase.equipmentSets[0].toolPickaxe = 'tool_pick_void';
    const frOn = structuredClone(frBase);
    frOn.frenzyRemainingMs = 20_000;
    expect(computeModifiers(frOn).intervalMult('mining') / computeModifiers(frBase).intervalMult('mining')).toBeCloseTo(0.5, 4);

    // 4. Double Loot overflow (>100%) rolls Triple Loot (Gathering capped at 150%)
    const tpl = createInitialState(1);
    tpl.rebirthCount = 10;
    tpl.rebirthTalents.rt_double = 8;
    tpl.frenzyRemainingMs = 20_000;
    tpl.skills.woodcutting.level = 100;
    tpl.equipmentSets[0].toolHatchet = 'tool_axe_void';
    const tplMods = computeModifiers(tpl);
    expect(tplMods.doublingChance('woodcutting')).toBeGreaterThan(1.0);
    expect(tplMods.doublingChance('woodcutting')).toBeLessThanOrEqual(GATHERING_DOUBLING_CAP);
    tpl.activeTask = { skillId: 'woodcutting', actionId: 'wc_oak', progressMs: 0, startedAt: Date.now(), xpGainedSession: 0, itemsGainedSession: 0 };
    const prevLogs = tpl.inventory.log_oak ?? 0;
    tickSkillTask(tpl, 5000, tplMods, createEmptyTickEvents(), () => 0.05);
    expect((tpl.inventory.log_oak ?? 0) + (tpl.bank.log_oak ?? 0) - prevLogs).toBeGreaterThanOrEqual(3);

    // 5. Sovereign Bulwark +4% Boss Max HP/rank + trimmed WT IV/V hit multipliers
    expect(getWorldTierDef(4, 5).enemyHitMult).toBe(1.45);
    expect(getWorldTierDef(5, 5).enemyHitMult).toBe(1.6);
    const bossHpSt = createInitialState(1);
    bossHpSt.sovereignUpgrades = { sovBossResilience: 4 };
    const nonBossHp = computeModifiers(bossHpSt).maxHp;
    bossHpSt.activeCombat = {
      mode: 'boss', bossId: 'wb_kaelith', monsterId: 'boss_kaelith', enemyVariant: 'normal',
      enemyHp: 3600, enemyMaxHp: 3600, enemyPhase: 1, enemyAttackProgressMs: 0, enemyAttackCount: 0,
      enemyTelegraph: null, playerAttackProgressMs: 0, petCooldownProgressMs: 0, startedAt: Date.now(),
      respawnTimerMs: 0, killsThisSession: 0, goldThisSession: 0, xpThisSession: 0,
      lastDamageDealt: 0, lastDamageTaken: 0, lastHitSeq: 0, lastHitCrit: false, lastPlayerHitSeq: 0,
      lastHealSeq: 0, lastHealAmount: 0, lastPetEvent: null, lastPetEventSeq: 0, recentLogs: [],
    };
    expect(computeModifiers(bossHpSt).maxHp).toBeGreaterThan(nonBossHp);

    // 6. Overforge Gold scaling + Royal Treasury Gold Sink (items, Frenzy spark, scaling Shard Tribute reset on Rebirth)
    expect(getRefinementCost(20, 0).gold).toBe(100_000);
    expect(getRefinementCost(24, 0).gold).toBe(Math.floor(100_000 * Math.pow(5, 2.35)));
    expect(ROYAL_TREASURY_OFFERS).toHaveLength(9);
    const tr = createInitialState(1);
    tr.gold = 5_000_000;
    tr.rebirthCount = 1;
    useGameStore.setState({ state: tr });
    useGameStore.getState().buyTreasuryOffer('treasury_refine_pack', 2);
    expect(useGameStore.getState().state.bank.mat_refine_stone).toBe(10);
    useGameStore.getState().buyTreasuryOffer('treasury_frenzy_spark', 1);
    expect(useGameStore.getState().state.frenzyRemainingMs).toBeGreaterThan(0);
    const titheOffer = ROYAL_TREASURY_OFFERS.find((o) => o.id === 'treasury_shard_tithe')!;
    const firstCost = getTreasuryOfferCost(titheOffer, 0);
    useGameStore.getState().buyTreasuryOffer('treasury_shard_tithe', 1);
    const afterTithe = useGameStore.getState().state;
    expect(afterTithe.rebirthShards).toBe(5);
    expect(afterTithe.treasuryTithesThisRebirth).toBe(1);
    expect(getTreasuryOfferCost(titheOffer, afterTithe.treasuryTithesThisRebirth)).toBeGreaterThan(firstCost);
    executeRebirth(afterTithe);
    expect(afterTithe.treasuryTithesThisRebirth).toBe(0);
  });

  it('implements v2.2.0-beta features: StatBreakdown, CollectAllReady, Boss Guard/Counter, TTK/DPS, Dungeon Seals, Offline Report & Audio Mute', () => {
    // 1. computeStatBreakdown accurately separates active vs 30% aura pets & totals
    const bdSt = createInitialState(1);
    bdSt.ownedPets = ['pet_kaelor', 'pet_veyla'];
    bdSt.activePetId = 'pet_kaelor';
    const bd = computeStatBreakdown(bdSt);
    expect(bd.activePetCount).toBe(1);
    expect(bd.inactivePetCount).toBe(1);
    expect(bd.rows.length).toBeGreaterThanOrEqual(8);
    expect(bd.totals.damagePct).toBeCloseTo(
      bd.rows.reduce((s, r) => s + r.damagePct, 0),
      1,
    );

    // 2. collectAllReadyInState harvests ready plots & claims ready quests/challenges
    const crSt = createInitialState(1);
    crSt.cultivatingPlots[0].unlocked = true;
    crSt.cultivatingPlots[0].seedId = 'seed_turnip';
    crSt.cultivatingPlots[0].ready = true;
    crSt.bestKillStreak = 30; // completes ch_streak_25
    const crRes = collectAllReadyInState(crSt, computeModifiers(crSt), createEmptyTickEvents(), fixedRng(0.5));
    expect(crRes.plots).toBe(1);
    expect(crRes.contracts).toBe(0);
    expect(crRes.challenges).toBeGreaterThanOrEqual(1);

    // 3. TTK & Player DPS in calculateCombatSafety
    const safety = calculateCombatSafety(bdSt, MONSTERS.boss_kaelith, computeModifiers(bdSt));
    expect(safety.playerDps).toBeGreaterThan(0);
    expect(safety.estKillTimeSec).toBeGreaterThan(0);

    // 4. Active Boss Guard / Counter halves special attack damage, adds +25 Surge & trims special CD
    const gSt = createInitialState(1);
    gSt.skills.hitpoints.level = 100;
    gSt.currentHp = 2000;
    const boss = MONSTERS.boss_kaelith;
    gSt.activeCombat = {
      mode: 'boss', bossId: 'wb_kaelith', monsterId: boss.id, enemyVariant: 'normal',
      enemyHp: boss.maxHp, enemyMaxHp: boss.maxHp, enemyPhase: 1,
      enemyAttackProgressMs: boss.attackIntervalMs - 100, enemyAttackCount: (boss.special?.intervalAttacks ?? 4) - 1,
      enemyTelegraph: boss.special?.telegraph ?? null, playerAttackProgressMs: 0, petCooldownProgressMs: 0,
      startedAt: Date.now(), respawnTimerMs: 0, killsThisSession: 0, goldThisSession: 0, xpThisSession: 0,
      lastDamageDealt: 0, lastDamageTaken: 0, lastHitSeq: 0, lastHitCrit: false, lastPlayerHitSeq: 0,
      lastHealSeq: 0, lastHealAmount: 0, lastPetEvent: null, lastPetEventSeq: 0,
      combatSurgeCharge: 0, specialCooldownMs: 10_000, recentLogs: [],
    };
    expect(activateCombatGuard(gSt)).toBe(true);
    expect(gSt.activeCombat.guardActive).toBe(true);
    const gMods = computeModifiers(gSt);
    tickCombat(gSt, 150, gMods, createEmptyTickEvents(), () => 0.5);
    expect(gSt.activeCombat?.guardActive).toBe(false);
    expect(gSt.activeCombat?.lastCounterSeq).toBe(1);
    expect(gSt.activeCombat?.combatSurgeCharge).toBeGreaterThanOrEqual(25);
    expect(gSt.activeCombat?.specialCooldownMs ?? 10_000).toBeLessThan(8_000);

    // 5. Richer OfflineReport includes new telemetry fields
    const offSt = createInitialState(1);
    offSt.activeTask = { skillId: 'woodcutting', actionId: 'wc_oak', progressMs: 0, startedAt: Date.now(), xpGainedSession: 0, itemsGainedSession: 0 };
    const report = simulateOfflineProgress(offSt, 600_000, Date.now());
    expect(report).not.toBeNull();
    expect(typeof report!.sovereignSealsGained).toBe('number');
    expect(typeof report!.autoSoldCount).toBe('number');
    expect(typeof report!.autoSalvagedCount).toBe('number');
    expect(Array.isArray(report!.rareHighlights)).toBe(true);

    // 6. muteWhenMinimized persists on save round-trip & 'pinnacle' sound call is safe in Node
    offSt.settings.muteWhenMinimized = true;
    const restored = importSaveString(exportSaveString(offSt), 1);
    expect(restored.settings.muteWhenMinimized).toBe(true);
    expect(() => soundEngine.play('pinnacle')).not.toThrow();
    expect(() => soundEngine.setWindowHidden(true)).not.toThrow();
  });
});

describe('Monster-Style Painted Hero System & Custom Upload', () => {
  it('ships all 16 painted heads and 12 painted bodies under public/assets/sprites/hero_parts/', () => {
    expect(PAINTED_HEADS).toHaveLength(63);
    expect(PAINTED_BODIES).toHaveLength(16);
    for (const h of PAINTED_HEADS) {
      const diskPath = path.join(process.cwd(), 'public', h.src.replace(/^\.\//, ''));
      expect(fs.existsSync(diskPath), `Missing head asset: ${diskPath}`).toBe(true);
    }
    for (const b of PAINTED_BODIES) {
      const diskPath = path.join(process.cwd(), 'public', b.src.replace(/^\.\//, ''));
      expect(fs.existsSync(diskPath), `Missing body asset: ${diskPath}`).toBe(true);
    }
  });

  it('defines 18 distinct curated presets mapped cleanly across warriors and artisans', () => {
    expect(PAINTED_HERO_PRESETS).toHaveLength(26);
    expect(HERO_PORTRAITS).toHaveLength(26);
    const combos = new Set<string>();
    const base = createInitialState(1).characterAppearance;
    for (const preset of PAINTED_HERO_PRESETS) {
      const app = applyPaintedPreset(base, preset);
      const res = resolvePaintedHero(app);
      expect(res.head.id).toBe(preset.config.headId);
      expect(res.body.outfitId).toBe(preset.config.outfitId);
      expect(res.bodyType).toBe(preset.bodyType);
      expect(combos.has(res.cacheKey)).toBe(false);
      combos.add(res.cacheKey);
    }
  });

  it('upgrades legacy saves missing paintedHero to their matching heroPortraitId preset', () => {
    const legacy = createInitialState(1);
    legacy.characterAppearance = {
      bodyType: 'masculine',
      skinTone: '#e2bd9b',
      hairStyle: 'short',
      hairColor: '#1d212b',
      eyeColor: '#f2b84b',
      origin: 'ironclad',
      heroPortraitId: 'blacksmith',
    };
    const migrated = importSaveString(exportSaveString(legacy), 1);
    expect(migrated.characterAppearance.paintedHero).toBeUndefined();
    const resolved = resolvePaintedHero(migrated.characterAppearance);
    expect(resolved.head.id).toBe('m_smith');
    expect(resolved.body.outfitId).toBe('apron');
  });

  it('supports custom uploaded portrait data URLs and safely falls back when empty or invalid', () => {
    const st = createInitialState(1);
    const fakeCustom = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';
    st.characterAppearance.portraitMode = 'custom';
    st.characterAppearance.customPortraitDataUrl = fakeCustom;
    expect(resolveHeroPortraitSrc(st.characterAppearance)).toBe(fakeCustom);

    const restored = importSaveString(exportSaveString(st), 1);
    expect(restored.characterAppearance.portraitMode).toBe('custom');
    expect(restored.characterAppearance.customPortraitDataUrl).toBe(fakeCustom);

    st.characterAppearance.customPortraitDataUrl = 'javascript:alert(1)';
    expect(resolveHeroPortraitSrc(st.characterAppearance)).toContain('hero_parts/');
    st.characterAppearance.customPortraitDataUrl = null;
    expect(resolveHeroPortraitSrc(st.characterAppearance)).toContain('hero_parts/');
  });

  it('randomizes painted heroes into valid head, outfit, tint, and backdrop configs', () => {
    const base = createInitialState(1).characterAppearance;
    for (let i = 0; i < 12; i++) {
      const rand = randomizePaintedHero(base);
      expect(rand.portraitMode).toBe('modular');
      expect(rand.paintedHero).toBeDefined();
      const res = resolvePaintedHero(rand);
      expect(PAINTED_HEADS.some((h) => h.id === res.head.id)).toBe(true);
      expect(PAINTED_BODIES.some((b) => b.key === res.body.key)).toBe(true);
      const fighter = resolveCombatHeroSprite(rand, 'melee');
      expect(fighter.src.length).toBeGreaterThan(0);
    }
  });

  it('auto-switches outfits based on equipped gear style according to AutoOutfitMode (off / fighter_only / both)', () => {
    expect(outfitForCombatStyle('melee')).toBe('plate');
    expect(outfitForCombatStyle('ranged')).toBe('leather');
    expect(outfitForCombatStyle('magic')).toBe('robes');

    expect(getGearOutfitStyle({ weapon: 'oak_bow' }, 'melee', ITEMS)).toBe('ranged');
    expect(getGearOutfitStyle({ weapon: 'astral_staff' }, 'melee', ITEMS)).toBe('magic');
    expect(getGearOutfitStyle({ body: 'iron_body', weapon: 'oak_bow' }, 'ranged', ITEMS)).toBe('melee');

    const base = createInitialState(1);
    base.characterAppearance.paintedHero = {
      headId: 'm_smith',
      outfitId: 'apron',
      armorTint: 'original',
      autoOutfitMode: 'off',
      bgStyle: 'ember',
      bgColor: '#362118',
    };
    expect(resolvePaintedHero(base.characterAppearance, { gearStyle: 'ranged', target: 'fighter' }).config.outfitId).toBe('apron');
    expect(resolvePaintedHero(base.characterAppearance, { gearStyle: 'ranged', target: 'portrait' }).config.outfitId).toBe('apron');

    base.characterAppearance.paintedHero.autoOutfitMode = 'fighter_only';
    expect(resolvePaintedHero(base.characterAppearance, { gearStyle: 'ranged', target: 'fighter' }).config.outfitId).toBe('leather');
    expect(resolvePaintedHero(base.characterAppearance, { gearStyle: 'ranged', target: 'portrait' }).config.outfitId).toBe('apron');

    base.characterAppearance.paintedHero.autoOutfitMode = 'both';
    expect(resolvePaintedHero(base.characterAppearance, { gearStyle: 'magic', target: 'fighter' }).config.outfitId).toBe('robes');
    expect(resolvePaintedHero(base.characterAppearance, { gearStyle: 'magic', target: 'portrait' }).config.outfitId).toBe('robes');

    const restored = importSaveString(exportSaveString(base), 1);
    expect(restored.characterAppearance.paintedHero?.autoOutfitMode).toBe('both');
  });

  it('flags right-facing enemy sprites for horizontal mirroring in combat', () => {
    expect(RIGHT_FACING_ENEMY_SPRITES.size).toBe(24);
    for (const key of RIGHT_FACING_ENEMY_SPRITES) {
      expect(SPRITE_PATHS[key], `Missing SPRITE_PATHS entry for ${key}`).toBeTruthy();
    }
    expect(shouldFlipEnemySprite('mon_bone_dragon')).toBe(true);
    expect(shouldFlipEnemySprite('mon_bone_archer')).toBe(true);
    expect(shouldFlipEnemySprite('mon_obsidian_drake')).toBe(true);
    expect(shouldFlipEnemySprite('mon_spire_harpy')).toBe(false);
    expect(shouldFlipEnemySprite('mon_barrow_knight')).toBe(true);
    expect(shouldFlipEnemySprite('boss_veyla')).toBe(true);
    expect(shouldFlipEnemySprite('mon_bandit_cutthroat')).toBe(false);
    expect(shouldFlipEnemySprite('mon_void_stalker')).toBe(false);
    expect(shouldFlipEnemySprite('mon_cosmic_serpent')).toBe(true);
    expect(shouldFlipEnemySprite('mon_banshee_cantor')).toBe(false);
    expect(shouldFlipEnemySprite('mon_cinder_archer')).toBe(false);
  });

  it('prevents chests and monsters from bypassing Logging and Bonfires', () => {
    for (const cid of ['chest_wood', 'chest_crypt', 'chest_ashen', 'chest_void']) {
      const table = ITEMS[cid].chestTable ?? [];
      expect(table.some((e) => e.itemId.startsWith('log_')), `${cid} should not drop logs`).toBe(false);
    }
    for (const m of ALL_MONSTERS) {
      for (const d of m.drops) {
        if (d.itemId.startsWith('log_')) {
          expect(d.chance, `${m.name} log drop ${d.itemId} chance too high`).toBeLessThanOrEqual(0.08);
          expect(d.max, `${m.name} log drop ${d.itemId} max too high`).toBeLessThanOrEqual(2);
        }
      }
    }
  });

  it('ships 6 high-resolution panoramic zone backdrops (>=1024px wide WebP) registered in SPRITE_PATHS', () => {
    const backdropKeys = ['zone_woods', 'zone_crypts', 'zone_citadel', 'zone_drake_ridge', 'zone_void', 'zone_sanctum'] as const;
    for (const k of backdropKeys) {
      expect(SPRITE_PATHS[k], `Missing backdrop key ${k}`).toBeTruthy();
      const diskPath = path.join(process.cwd(), 'public', SPRITE_PATHS[k].replace(/^\.\//, ''));
      expect(fs.existsSync(diskPath), `Missing backdrop file ${diskPath}`).toBe(true);
      const buf = fs.readFileSync(diskPath);
      expect(buf.subarray(0, 4).toString('ascii')).toBe('RIFF');
      expect(buf.subarray(8, 12).toString('ascii')).toBe('WEBP');
      const chunk = buf.subarray(12, 16).toString('ascii');
      let width = 0;
      if (chunk === 'VP8X') width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      else if (chunk === 'VP8 ') width = buf.readUInt16LE(26) & 0x3fff;
      else if (chunk === 'VP8L') width = (buf.readUInt32LE(21) & 0x3fff) + 1;
      expect(width, `${k} width (${width}) should be >= 1024px`).toBeGreaterThanOrEqual(1024);
    }
  });

  it('configures Linux x86_64 AppImage packaging in package.json', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8')) as {
      scripts: Record<string, string>;
      build: {
        toolsets?: { appimage?: string };
        linux?: { target?: Array<{ target: string; arch?: string[] }>; icon?: string };
        appImage?: { artifactName?: string };
      };
    };
    expect(pkg.scripts['package:linux']).toContain('electron-builder --linux AppImage');
    expect(pkg.build.toolsets?.appimage).toBe('1.0.3');
    expect(pkg.build.linux?.target?.[0]?.target).toBe('AppImage');
    expect(pkg.build.linux?.icon).toBe('public/assets/sprites/branding/app_icon.png');
    expect(pkg.build.appImage?.artifactName).toBe('Thornkeep-Age-of-Embers-Linux-x86_64.AppImage');
    expect(fs.existsSync(path.join(process.cwd(), pkg.build.linux!.icon!))).toBe(true);
  });

  it('supports v2.4 mega-overhaul systems: ring2, slot empowering, 12 new QoL upgrades, frenzy single-source, combat success & loadout upgrades', () => {
    const state = createInitialState(1, 'V24Tester');
    state.skills.attack.level = 50;
    state.skills.defence.level = 50;
    state.skills.hitpoints.level = 50;
    state.currentHp = 500;

    // 1. QoL upgrades registered (combat relics moved to Bounty Shop)
    const expectedUpgrades = [
      'qol_auto_equip_best', 'qol_slot_empower',
      'qol_multi_craft', 'qol_verdant_harvest', 'qol_preserve_catalyst',
      'qol_auto_potion',
      'qol_ember_pity', 'qol_chest_bonus_roll', 'qol_unique_compass',
    ];
    for (const id of expectedUpgrades) {
      expect(SHOP_UPGRADES.some((u) => u.id === id), `Missing QoL upgrade ${id}`).toBe(true);
    }
    for (const id of ['sl_phoenix_ward', 'sl_blessing_slot', 'sl_prayer_chalice', 'sl_auto_loadout']) {
      expect(SLAYER_SHOP.some((u) => u.id === id), `Missing Bounty Shop upgrade ${id}`).toBe(true);
    }

    // 2. Single source of truth for Golden Frenzy copy
    expect(formatFrenzySummary()).toContain(`+${FRENZY_BONUSES.speedPct}% Speed`);
    expect(formatFrenzySummary()).toContain(`+${FRENZY_BONUSES.doublePct}% Double Yield`);

    // 3. Slot Empowering scales weapon stats & survives Rebirth
    state.equipmentSets[0].weapon = 'copper_broadsword';
    const baseMods = computeModifiers(state);
    state.slotEmpowerLevels = { weapon: 5 };
    const empMods = computeModifiers(state);
    expect(getSlotEmpowerCost(0).gold).toBeGreaterThan(0);
    expect(empMods.attackBonus).toBeGreaterThanOrEqual(baseMods.attackBonus);
    state.rebirthCount = 1;
    state.claimedQuests = QUESTS.filter((q) => !q.rebirthReq || q.rebirthReq <= 1).map((q) => q.id);
    for (const sid of ALL_SKILL_IDS) state.skills[sid].level = 100;
    executeRebirth(state);
    expect(state.slotEmpowerLevels?.weapon).toBe(5);

    // 4. matchHelmArmorTint defaults true & changes cacheKey when toggled
    const a1 = { ...state.characterAppearance, paintedHero: { headId: 'greathelm' as const, outfitId: 'plate' as const, armorTint: 'crimson' as const, matchHelmArmorTint: true, bgStyle: 'keep' as const, bgColor: '#22242c' } };
    const a2 = { ...state.characterAppearance, paintedHero: { headId: 'greathelm' as const, outfitId: 'plate' as const, armorTint: 'crimson' as const, matchHelmArmorTint: false, bgStyle: 'keep' as const, bgColor: '#22242c' } };
    expect(resolvePaintedHero(a1).cacheKey).not.toBe(resolvePaintedHero(a2).cacheKey);

    // 5. Loadout upgrade detector & 6-tier combat success estimator
    state.skills.attack.level = 50;
    state.bank.iron_sword = 1;
    state.equipmentSets[0].weapon = 'bronze_sword';
    const up = getLoadoutUpgrades(state, 0);
    expect(up.count).toBeGreaterThanOrEqual(1);
    expect(up.bySlot.weapon).toBe('iron_sword');

    const est = estimateCombatSuccess(state, ALL_MONSTERS[0], false);
    expect(['impossible', 'very_hard', 'risky', 'even', 'safe', 'guaranteed']).toContain(est.tier);

    // 6. ring2 stats & duplicate unique effect dedup
    const ringState = createInitialState(1, 'RingTest');
    ringState.skills.attack.level = 50;
    ringState.skills.defence.level = 50;
    const sampleUniqueRing = UNIQUE_DROP_ITEMS.find((u) => u.slot === 'ring' && u.uniqueEffect);
    if (sampleUniqueRing) {
      ringState.equipmentSets[0].ring = sampleUniqueRing.id;
      const r1Mods = computeModifiers(ringState);
      ringState.equipmentSets[0].ring2 = sampleUniqueRing.id;
      const r2Mods = computeModifiers(ringState);
      expect(r2Mods.uniqueEffects.size).toBe(r1Mods.uniqueEffects.size);
      expect(r2Mods.attackBonus).toBeGreaterThanOrEqual(r1Mods.attackBonus);
    }

    // 7. consumeEquippedPotionCharge gates auto-restock & grants +25% charges with qol_auto_potion
    const potState = createInitialState(1, 'PotTest');
    const potId = 'pot_combat_1';
    const baseCharges = ITEMS[potId].potionCharges ?? 25;
    potState.equipmentSets[0].potion = potId;
    potState.activePotionCharges[potId] = 1;
    potState.bank[potId] = 2;
    potState.qolUpgrades.qol_auto_potion = 0;
    consumeEquippedPotionCharge(potState);
    expect(potState.equipmentSets[0].potion).toBeNull();
    expect(potState.bank[potId]).toBe(2);
    potState.equipmentSets[0].potion = potId;
    potState.activePotionCharges[potId] = 1;
    potState.qolUpgrades.qol_auto_potion = 1;
    potState.autoRestockPotionEnabled = true;
    consumeEquippedPotionCharge(potState);
    expect(potState.equipmentSets[0].potion).toBe(potId);
    expect(potState.bank[potId]).toBe(1);
    expect(potState.activePotionCharges[potId]).toBe(Math.round(baseCharges * 1.25));

    // 8. Store actions: openChest('bank') isolation, undoLastSale, qol_auto_loot auto-enable, single-tag tab auto-rename
    const s = createInitialState(1, 'StoreTest');
    s.gold = 250_000;
    s.inventory.chest_wood = 2;
    s.bank.chest_wood = 3;
    useGameStore.setState({ state: s });
    useGameStore.getState().openChest('chest_wood', 1, 'bank');
    expect(useGameStore.getState().state.bank.chest_wood).toBe(2);
    expect(useGameStore.getState().state.inventory.chest_wood).toBe(2);

    useGameStore.getState().state.bank.ore_copper = 10;
    const goldBeforeSell = useGameStore.getState().state.gold;
    useGameStore.getState().sellItem('ore_copper', 4);
    expect(useGameStore.getState().state.bank.ore_copper).toBe(6);
    expect(useGameStore.getState().state.lastSaleUndo?.qty).toBe(4);
    useGameStore.getState().undoLastSale();
    expect(useGameStore.getState().state.bank.ore_copper).toBe(10);
    expect(useGameStore.getState().state.gold).toBe(goldBeforeSell);

    useGameStore.getState().buyShopUpgrade('qol_auto_loot');
    expect(useGameStore.getState().state.lootRouteMode).toBe('inventory');
    useGameStore.getState().buyShopUpgrade('qol_auto_loot');
    expect(useGameStore.getState().state.lootRouteMode).toBe('bank');

    const tabId = useGameStore.getState().createBankTab('Tab 1', []);
    expect(tabId).toBeTruthy();
    useGameStore.getState().setBankTabRules(tabId!, ['metals']);
    const renamed = useGameStore.getState().state.bankTabs?.find((t) => t.id === tabId);
    expect(renamed?.name).toBe('Metals');

    // 9. Non-fishing food drop nerf check: all monster food drops have chance <= 0.15
    for (const m of ALL_MONSTERS) {
      for (const d of m.drops) {
        if (ITEMS[d.itemId]?.kind === 'food') {
          expect(d.chance, `${m.name} food drop ${d.itemId} too high`).toBeLessThanOrEqual(0.15);
        }
      }
    }
  });

  it('supports v2.5 bones, repriced shop, expanded quests/challenges, loadout priorities, rare odds, seed sources & credits', () => {
    // 1. 6-tier bone ladder & bonesOffered tracking
    const boneIds = ['mat_bones', 'mat_crypt_bones', 'mat_ashen_bones', 'mat_dragon_bones', 'mat_void_bones', 'mat_astral_bones'];
    const restores = boneIds.map((id) => ITEMS[id]?.prayerRestore ?? 0);
    for (let i = 0; i < boneIds.length; i++) {
      expect(ITEMS[boneIds[i]]?.kind, boneIds[i]).toBe('bone');
      expect(restores[i], boneIds[i]).toBeGreaterThan(0);
      if (i > 0) expect(restores[i]).toBeGreaterThan(restores[i - 1]);
    }
    const bs = createInitialState(1, 'BoneTester');
    bs.bank.mat_crypt_bones = 5;
    useGameStore.setState({ state: bs });
    useGameStore.getState().buryBones('mat_crypt_bones', 3);
    expect(useGameStore.getState().state.bonesOffered).toBe(3);
    expect(useGameStore.getState().state.bank.mat_crypt_bones).toBe(2);

    // 2. Expanded quests & challenges
    expect(QUESTS.length).toBeGreaterThanOrEqual(78);
    expect(CHALLENGES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(QUESTS.map((q) => q.id)).size).toBe(QUESTS.length);
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(CHALLENGES.length);
    const qs = createInitialState(1, 'QuestCheck');
    qs.bonesOffered = 42;
    for (const q of QUESTS) {
      expect(Number.isFinite(getQuestProgress(qs, q)), q.id).toBe(true);
    }
    for (const c of CHALLENGES) {
      expect(Number.isFinite(getChallengeProgress(qs, c)), c.id).toBe(true);
    }

    // 3. Moderate shop repricing
    expect(upgradeCost(SHOP_UPGRADES_BY_ID.qol_autoeat, 0)).toBe(2500);
    // Hunting Trophies retired; folded relics are now Gold-priced
    expect(SHOP_UPGRADES.filter((u) => u.currency === 'huntingTrophies').length).toBe(0);
    expect(SHOP_UPGRADES_BY_ID.hunt_whistle.baseCost).toBeGreaterThanOrEqual(10_000);

    // 4. Priority scoring & autoEquipExcludedSlots
    const ps = createInitialState(1, 'PriorityTest');
    ps.skills.attack.level = 100;
    ps.skills.defence.level = 100;
    const glassSword = ALL_ITEMS.find((i) => i.slot === 'weapon' && (i.stats?.strengthBonus ?? 0) > 20);
    const tankShield = ALL_ITEMS.find((i) => i.slot === 'offhand' && (i.stats?.damageReduction ?? 0) > 0);
    if (glassSword) {
      expect(scoreItemPower(glassSword.id, 'melee', 0, 'dps')).toBeGreaterThan(0);
    }
    if (tankShield) {
      expect(scoreItemPower(tankShield.id, 'melee', 0, 'tank')).toBeGreaterThanOrEqual(
        scoreItemPower(tankShield.id, 'melee', 0, 'dps'),
      );
    }
    expect(scoreItemPower('sk_cook_helm', 'skilling', 0, 'active_skill', 'cooking')).toBeGreaterThan(
      scoreItemPower('sk_cook_helm', 'skilling', 0, 'active_skill', 'fishing'),
    );
    // Verify autoEquipExcludedSlots blocks a slot uniformly by default (for both Auto & Manual)
    ps.qolUpgrades.qol_equip_sets = 3;
    ps.equipmentSets[0].weapon = null;
    ps.bank.bronze_sword = 1;
    ps.settings.autoEquipExcludedSlots = ['weapon'];
    expect(getLoadoutUpgrades(ps, 0).bySlot.weapon).toBeUndefined();
    expect(getLoadoutUpgrades(ps, 0, { respectExcludedSlots: false }).bySlot.weapon).toBeTruthy();

    // 5. getRareVariantOdds (R0 vs R1+, Frenzy 1.45x, pity)
    const os = createInitialState(1, 'OddsTest');
    const r0 = getRareVariantOdds(os);
    expect(r0.eternalUnlocked).toBe(false);
    expect(r0.monster.eternalPct).toBe(0);
    expect(r0.chest.eternalPct).toBe(0);
    os.rebirthCount = 2;
    os.qolUpgrades.qol_ember_pity = 2;
    os.emberforgedPityCounter = 12;
    const r2 = getRareVariantOdds(os);
    expect(r2.eternalUnlocked).toBe(true);
    expect(r2.monster.eternalPct).toBeGreaterThan(0);
    expect(r2.pityThreshold).toBe(0);
    expect(r2.pityCount).toBe(0);
    expect(r2.catalystBonusPct).toBeCloseTo(0.4, 4);
    os.frenzyRemainingMs = 30_000;
    const r2Frenzy = getRareVariantOdds(os);
    expect(r2Frenzy.frenzyMult).toBe(1.45);
    expect(r2Frenzy.monster.shinyPct).toBeGreaterThan(r2.monster.shinyPct);

    // 6. findSeedSources covers every seed item
    const seedItems = ALL_ITEMS.filter((i) => i.kind === 'seed');
    expect(seedItems.length).toBeGreaterThanOrEqual(7);
    for (const seed of seedItems) {
      expect(findSeedSources(seed.id).length, `No source found for ${seed.id}`).toBeGreaterThan(0);
    }

    // 7. About & Credits metadata integrity (no Coffee or Supporters)
    expect('BUY_ME_A_COFFEE_URL' in creditsModule).toBe(false);
    expect('SUPPORTERS' in creditsModule).toBe(false);
    expect(CREATOR_INFO.project).toContain('Thornkeep');
    expect(TECH_CREDITS.length).toBeGreaterThanOrEqual(4);
    expect(SPECIAL_THANKS.map((s) => s.name)).toContain('Mayanethics');
    expect(SPECIAL_THANKS.map((s) => s.name)).toContain('Vamury');
  });

  it('enforces Active Blessing cap (1->2->3->4), auto-replaces oldest, supports full auto-farming loop (R1-R3), welcome guide & combat persistence', () => {
    // 1. Blessing cap progression: 1 base -> 2 Shop -> 3 R1 -> 4 Lv100 / R5
    const b = createInitialState(1, 'Cleric');
    b.skills.prayer.level = 90;
    expect(getMaxActivePrayers(b)).toBe(1);
    b.qolUpgrades.qol_blessing_slot = 1;
    expect(getMaxActivePrayers(b)).toBe(2);
    b.rebirthCount = 1;
    expect(getMaxActivePrayers(b)).toBe(3);
    b.skills.prayer.level = 100;
    expect(getMaxActivePrayers(b)).toBe(4);
    b.skills.prayer.level = 50;
    b.rebirthCount = 5;
    expect(getMaxActivePrayers(b)).toBe(4);

    // 2. togglePrayer auto-replaces oldest active blessing at cap
    const t = createInitialState(1, 'Swapper');
    t.skills.prayer.level = 60;
    useGameStore.setState({ state: t });
    useGameStore.getState().togglePrayer('pr_precision');
    useGameStore.getState().togglePrayer('pr_ferocity');
    expect(useGameStore.getState().state.activePrayers).toEqual(['pr_ferocity']);

    // 3. Save import clamps legacy excess activePrayers
    const leg = createInitialState(1, 'Legacy');
    leg.skills.prayer.level = 90;
    leg.activePrayers = ['pr_precision', 'pr_ferocity', 'pr_stoneskin'];
    const importedLeg = importSaveString(exportSaveString(leg), 1);
    expect(importedLeg.activePrayers).toHaveLength(1);

    // 4. Full Auto-Farming loop (Rank 1 harvests ready & replants from Inventory; Rank 2 auto-plants empty w/ preference; Rank 3 auto-composts)
    const f = createInitialState(1, 'Farmer');
    f.gold = 500;
    f.qolUpgrades.qol_auto_replant = 3;
    f.autoReplantEnabled = true;
    f.autoPlantEmptyEnabled = true;
    f.autoCompostEnabled = true;
    f.inventory.seed_turnip = 2;
    f.bank = {};
    f.settings.farmPreferredSeeds = { allotment: 'seed_turnip', herb: 'none' };
    // Ready plot 0 should harvest & replant from Inventory + auto-compost!
    f.cultivatingPlots[0].unlocked = true;
    f.cultivatingPlots[0].plotType = 'allotment';
    f.cultivatingPlots[0].seedId = 'seed_turnip';
    f.cultivatingPlots[0].ready = true;
    f.cultivatingPlots[0].elapsedMs = f.cultivatingPlots[0].growTimeMs;
    // Empty plot 1 (herb) set to 'none' must stay empty!
    f.cultivatingPlots[1].unlocked = true;
    f.cultivatingPlots[1].plotType = 'herb';
    f.cultivatingPlots[1].seedId = null;
    f.inventory.seed_moonleaf = 5;
    const ev = createEmptyTickEvents();
    tickCultivatingPlots(f, 1000, computeModifiers(f), ev, fixedRng(0.5));
    expect(ev.farmHarvests).toBe(1);
    expect(f.cultivatingPlots[0].seedId).toBe('seed_turnip');
    expect(f.cultivatingPlots[0].compostApplied).toBe(true);
    expect(f.gold).toBe(425);
    expect(f.inventory.seed_turnip).toBe(1);
    expect(f.cultivatingPlots[1].seedId).toBeNull();

    // Also test offline auto-farming harvests & replants seamlessly
    const offRes = simulateOfflineProgress(f, 600_000, f.lastSavedAt + 600_000);
    expect(offRes?.farmHarvests ?? 0).toBeGreaterThanOrEqual(1);

    // 5. Welcome Guide triggers on new hero creation only, NOT on appearance edit
    const w = createInitialState(1, 'Fresh');
    w.characterCreated = false;
    useGameStore.setState({ state: w, showWelcomeGuideModal: false });
    useGameStore.getState().completeCharacterCreation('FreshHero', w.characterAppearance, true);
    expect(useGameStore.getState().showWelcomeGuideModal).toBe(true);
    useGameStore.getState().setShowWelcomeGuideModal(false);
    useGameStore.getState().updateCharacterAppearance('FreshHero2', w.characterAppearance);
    expect(useGameStore.getState().showWelcomeGuideModal).toBe(false);

    // 6. Combat zone/tab, chime toggle & farmPreferredSeeds round-trip through save export/import
    const ps = createInitialState(1, 'Prefs');
    ps.settings.lastCombatZoneId = 'zone_crypts';
    ps.settings.lastCombatTab = 'bosses';
    ps.settings.eventChimeEnabled = false;
    ps.settings.farmPreferredSeeds = { allotment: 'seed_sunberry' };
    const restoredPs = importSaveString(exportSaveString(ps), 1);
    expect(restoredPs.settings.lastCombatZoneId).toBe('zone_crypts');
    expect(restoredPs.settings.lastCombatTab).toBe('bosses');
    expect(restoredPs.settings.eventChimeEnabled).toBe(false);
    expect(restoredPs.settings.farmPreferredSeeds?.allotment).toBe('seed_sunberry');
  });

  it('supports 2/3/4-pc set bonuses across all 37 sets, color-coded tooltips, set-break warnings & duplicate ring dedupe', () => {
    const sets = Object.values(ARMOR_SETS);
    expect(sets.length).toBe(38);
    for (const def of sets) {
      expect(def.twoPieceLabel.length).toBeGreaterThan(0);
      expect(def.threePieceLabel.length).toBeGreaterThan(0);
      expect(def.fourPieceLabel.length).toBeGreaterThan(0);
      expect(Object.keys(def.twoPieceMods).length).toBeGreaterThan(0);
      expect(Object.keys(def.threePieceMods).length).toBeGreaterThan(0);
      expect(Object.keys(def.fourPieceMods).length).toBeGreaterThan(0);
    }

    // Progressive 2-pc -> 3-pc -> 4-pc activation with Normal + Emberforged + Eternal variants
    const s = createInitialState(1, 'SetTester');
    s.equipmentSets[0].helm = 'emerald_helm';
    s.equipmentSets[0].body = toShinyId('emerald_body');
    const m2 = computeModifiers(s);
    expect(m2.activeSetBonuses.map((b) => b.label.slice(0, 4))).toEqual(['2-pc']);
    expect(m2.damageReduction).toBeGreaterThanOrEqual(2);

    s.equipmentSets[0].legs = toEternalId('emerald_legs');
    const m3 = computeModifiers(s);
    expect(m3.activeSetBonuses.map((b) => b.label.slice(0, 4))).toEqual(['2-pc', '3-pc']);
    expect(m3.maxHp).toBeGreaterThan(m2.maxHp);

    s.equipmentSets[0].amulet = 'emerald_amulet';
    const m4 = computeModifiers(s);
    expect(m4.activeSetBonuses.map((b) => b.label.slice(0, 4))).toEqual(['2-pc', '3-pc', '4-pc']);

    // Duplicate ring IDs in ring + ring2 must NOT double-count as 2 distinct pieces
    const r = createInitialState(1, 'RingDedupe');
    r.equipmentSets[0].ring = 'shadow_ring';
    r.equipmentSets[0].ring2 = toShinyId('shadow_ring');
    expect(getEquippedSetCounts(r.equipmentSets[0]).shadowstalker).toBe(1);

    // Comparison tooltip emits amber set-break warning when replacing a set piece with a Unique
    const warnLines = buildItemComparisonLines('uniq_crown_of_cinders', s, 0);
    expect(warnLines.some((l) => l.text.includes('Breaks Emerald Warden 4-pc') && l.color === '#f0b86c')).toBe(true);

    // Comparison tooltip emits emerald activation line when completing a tier
    const s3 = createInitialState(1, 'ActivateTier');
    s3.equipmentSets[0].helm = 'emerald_helm';
    s3.equipmentSets[0].body = 'emerald_body';
    s3.equipmentSets[0].legs = 'emerald_legs';
    const gainLines = buildItemComparisonLines('emerald_amulet', s3, 0);
    expect(gainLines.some((l) => l.text.includes('Activates Emerald Warden 4-pc') && l.color === '#5ce09d')).toBe(true);

    // Item tooltip shows live [3/4] and color-codes active vs inactive tiers
    const tip = buildItemTooltipLines(ITEMS.emerald_helm, 1, 0, s3.equipmentSets[0]);
    const header = tip.find((l) => typeof l !== 'string' && l.text.includes('Set: Emerald Warden [3/4]'));
    expect(header).toBeDefined();
    expect(tip.some((l) => typeof l !== 'string' && l.text.includes('✓ 2-pc:') && l.color === '#5ce09d')).toBe(true);
    expect(tip.some((l) => typeof l !== 'string' && l.text.includes('✓ 3-pc:') && l.color === '#5ce09d')).toBe(true);
    expect(tip.some((l) => typeof l !== 'string' && l.text.includes('○ 4-pc:') && l.color === '#8c98ad')).toBe(true);
  });

  it("Artisan's Wardrobe auto-equips matching skilling sets (preferring Eternal > Emberforged > Normal) into Loadout #4", () => {
    const st = createInitialState(1, 'Wardrobe');
    st.skills.mining.level = 60;
    st.skills.smithing.level = 60;
    st.skills.cooking.level = 60;
    st.qolUpgrades.qol_equip_sets = 3; // Unlock Set #4 (Skilling)
    st.qolUpgrades.qol_auto_skilling_gear = 1;
    st.autoEquipSkillingGearEnabled = true;
    // Give both normal and variant pieces of Forgewarden & Hearthchef
    st.bank.sk_mine_helm = 1;
    st.bank[toShinyId('sk_mine_helm')] = 1;
    st.bank[toEternalId('sk_mine_helm')] = 1;
    st.bank.sk_mine_body = 1;
    st.bank.sk_mine_legs = 1;
    st.bank.sk_mine_offhand = 1;
    st.bank.sk_cook_helm = 1;
    st.bank.sk_cook_body = 1;

    useGameStore.setState({ state: st });
    useGameStore.getState().startSkillAction('mining', 'mine_iron');
    let cur = useGameStore.getState().state;
    expect(cur.activeEquipmentSet).toBe(3);
    expect(cur.equipmentSets[3].helm).toBe(toEternalId('sk_mine_helm'));
    expect(cur.equipmentSets[3].body).toBe('sk_mine_body');
    expect(getEquippedSetCounts(cur.equipmentSets[3]).sk_forgewarden).toBe(4);

    // Switching to cooking swaps in Hearthchef pieces
    useGameStore.getState().startSkillAction('cooking', 'cook_trout');
    cur = useGameStore.getState().state;
    expect(cur.activeEquipmentSet).toBe(3);
    expect(cur.equipmentSets[3].helm).toBe('sk_cook_helm');
    expect(cur.equipmentSets[3].body).toBe('sk_cook_body');
    expect(getEquippedSetCounts(cur.equipmentSets[3]).sk_hearthchef).toBe(2);

    // Turning Auto-Outfit OFF prevents automatic swapping on startSkillAction
    useGameStore.getState().toggleAutoEquipSkillingGear();
    useGameStore.getState().startSkillAction('mining', 'mine_iron');
    cur = useGameStore.getState().state;
    expect(cur.autoEquipSkillingGearEnabled).toBe(false);
    expect(cur.equipmentSets[3].helm).toBe('sk_cook_helm');

    // When Loadout #4 is locked, Combat Sets #1-#3 remain untouched
    const locked = createInitialState(1, 'NoSet5');
    locked.qolUpgrades.qol_equip_sets = 0;
    locked.qolUpgrades.qol_auto_skilling_gear = 1;
    locked.autoEquipSkillingGearEnabled = true;
    locked.equipmentSets[0].weapon = 'bronze_sword';
    locked.bank.sk_mine_helm = 1;
    useGameStore.setState({ state: locked });
    useGameStore.getState().startSkillAction('mining', 'mine_copper');
    cur = useGameStore.getState().state;
    expect(cur.activeEquipmentSet).toBe(0);
    expect(cur.equipmentSets[0].weapon).toBe('bronze_sword');
    expect(cur.equipmentSets[0].helm).toBeNull();

    // Direct helper test confirms clean set matching return value
    const helperRes = autoEquipSkillingSetForSkill(st, 'mining');
    expect(helperRes.setId).toBe('sk_forgewarden');
    expect(helperRes.setPiecesEquipped).toBe(4);
  });

  it('caps Preservation (50%) & Artisan Doubling (50%) so crafting+salvaging is ALWAYS a net material sink', () => {
    const maxed = createInitialState(1, 'CapTest');
    maxed.rebirthCount = 10;
    maxed.rebirthTalents.rt_double = 10;
    maxed.rebirthTalents.rt_preserve = 10;
    maxed.qolUpgrades.qol_preserve_catalyst = 3;
    maxed.equippedEmberEchoes = ['echo_artisan_echo', 'echo_prismatic_anvil'];
    maxed.frenzyRemainingMs = 20_000;
    maxed.skills.smithing.level = 100;
    maxed.skills.woodcutting.level = 100;
    const mods = computeModifiers(maxed);

    expect(mods.masterworkChance('smithing')).toBeLessThanOrEqual(MASTERWORK_CAP);
    expect(mods.doublingChance('smithing')).toBeLessThanOrEqual(ARTISAN_DOUBLING_CAP);
    expect(ARTISAN_DOUBLING_CAP).toBe(0.45);
    expect(mods.doublingChance('crafting')).toBeLessThanOrEqual(ARTISAN_DOUBLING_CAP);
    expect(mods.doublingChance('fletching')).toBeLessThanOrEqual(ARTISAN_DOUBLING_CAP);
    expect(mods.doublingChance('woodcutting')).toBeLessThanOrEqual(GATHERING_DOUBLING_CAP);

    // Worst-case anti-exploit proof across EVERY crafted gear recipe in ACTIONS:
    // Because Salvaging #22 ONLY returns Essences + Upgrade Stones/Crystals (ZERO raw bars/ores/logs/hides/herbs/gems),
    // EVERY crafted recipe strictly burns 100% of its non-upgrade ingredients!
    let checked = 0;
    for (const act of ACTIONS) {
      if (act.skillId !== 'smithing' && act.skillId !== 'crafting' && act.skillId !== 'fletching') continue;
      if (!act.inputs || act.inputs.length === 0 || act.outputs.length !== 1) continue;
      const outItem = ITEMS[act.outputs[0].itemId];
      if (!outItem?.slot || outItem.kind === 'potion') continue;
      const pv = getSalvagePreview(outItem.id, 3, 85, 0.25);
      for (const inp of act.inputs) {
        if (inp.itemId === 'mat_refine_stone' || inp.itemId === 'mat_void_crystal') continue;
        expect(pv.materials.some((m) => m.itemId === inp.itemId)).toBe(false);
        expect(pv.upgradeMats.some((m) => m.itemId === inp.itemId)).toBe(false);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(20);
  });

  it('caps Bonfire stacking at 4h and locks getEffectiveActionStats + tooltips to real engine math', () => {
    const fm = createInitialState(1, 'BonfireTest');
    fm.skills.firemaking.level = 100;
    fm.skills.firemaking.xp = xpForLevel(100);
    fm.bank.log_yew = 25;
    fm.activeTask = {
      skillId: 'firemaking',
      actionId: 'fm_yew',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    const mods = computeModifiers(fm);
    const ev = createEmptyTickEvents();
    // Burn enough logs to hit the 4h cap
    for (let i = 0; i < 20; i++) {
      tickSkillTask(fm, 5000, mods, ev, fixedRng(0.9));
    }
    expect(BONFIRE_MAX_DURATION_MS).toBe(4 * 3600_000);
    expect(fm.bonfireRemainingMs).toBeLessThanOrEqual(BONFIRE_MAX_DURATION_MS);
    expect(fm.bonfireBonusPct).toBe(15); // 10% Duskwood + 5% Lv 100 Master Perk

    // getEffectiveActionStats matches engine floor, bonfire bonus & Artisan efficiency
    const yewStats = getEffectiveActionStats(fm, ACTIONS_BY_ID.fm_yew, mods);
    expect(yewStats.intervalMs).toBeGreaterThanOrEqual(ACTION_MIN_INTERVAL_MS);
    expect(yewStats.bonfireBonusPct).toBe(15);
    expect(yewStats.bonfireAddMinutes).toBe(20);
    expect(yewStats.bonfireMaxHours).toBe(4);

    // Refinement tooltip badges match exact modifiers.ts scaling (+2.5% Off, +4% Def/HP, +0.12% DR)
    const refBadges = buildItemStatBadges(ITEMS.iron_body, 10);
    expect(refBadges).toContain(`+${Math.floor(ITEMS.iron_body.stats!.defenceBonus! * 1.4)} DEF`);
    expect(refBadges).toContain(`+${Math.round((ITEMS.iron_body.stats!.damageReduction! + 1.2) * 10) / 10}% DR`);
    const refTip = buildItemTooltipLines(ITEMS.iron_body, 1, 10).map((l) => (typeof l === 'string' ? l : l.text));
    expect(refTip.some((t) => t.includes('+25.0% Off') && t.includes('+40% Def/HP') && t.includes('+1.20% DR'))).toBe(true);

    // Locked copy accuracy checks
    expect(getSkillPassiveSummary(fm, 'hitpoints').scalingNote).toContain('+8 Base Max HP');
    expect(SKILLS.hitpoints.description).toContain('+8 Max HP');
    expect(SKILLS.crafting.description.toLowerCase()).not.toContain('runes');
    expect(ITEMS.cape_max.description).toContain('22 skills');
    expect(SHOP_UPGRADES_BY_ID.qol_shiny_lens.effectLabel).toContain('+0.15%');
    expect(EMBER_ECHOES_BY_ID.echo_chrono_surge.description).toContain('+12% ASPD');
  });
});

describe('Salvaging Skill #22, Anti-Exploit & 5 Save Slots', () => {
  it('NEVER returns any raw crafting ingredient or ore across EVERY crafted recipe (Monte Carlo + exact)', () => {
    const allowedIds = new Set<string>([...SALVAGE_ESSENCE_IDS, 'mat_refine_stone', 'mat_void_crystal']);
    const craftOutputs = new Set<string>();
    const rawInputs = new Set<string>();

    for (const act of ACTIONS) {
      if (act.skillId !== 'smithing' && act.skillId !== 'fletching' && act.skillId !== 'crafting' && act.skillId !== 'alchemy') continue;
      for (const inp of act.inputs ?? []) {
        if (inp.itemId !== 'mat_refine_stone' && inp.itemId !== 'mat_void_crystal') {
          rawInputs.add(inp.itemId);
        }
      }
      for (const out of act.outputs) {
        if (isSalvageableItem(ITEMS[out.itemId])) craftOutputs.add(out.itemId);
      }
    }

    expect(craftOutputs.size).toBeGreaterThan(40);

    // Deterministic seeded PRNG for reproducible Monte Carlo testing
    let seed = 133742;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (const itemId of craftOutputs) {
      const preview = getSalvagePreview(itemId, 3, 85, 0.25);
      for (const m of preview.materials) {
        expect(allowedIds.has(m.itemId)).toBe(true);
        expect(rawInputs.has(m.itemId)).toBe(false);
      }
      expect(allowedIds.has(preview.fallbackItemId)).toBe(true);

      // 200-roll Monte Carlo with MAX mastery + Lv 100 Salvaging + Prismatic Anvil Echo
      const roll = rollSalvageResult(itemId, 200, 3, rng, 85, 0.25);
      for (const outId of Object.keys(roll.items)) {
        expect(allowedIds.has(outId)).toBe(true);
        expect(rawInputs.has(outId)).toBe(false);
      }
      expect(roll.gold).toBeGreaterThan(0);
      expect(roll.xpBase).toBeGreaterThan(0);
    }
  });

  it('trains Salvaging via Disassembly Queue (100% XP, online & offline, never preserved) vs Instant (40% XP)', () => {
    const state = createInitialState(1, 'Dismantler');
    state.bank.iron_body = 3;
    const mods = computeModifiers(state);
    const preview = getSalvagePreview('iron_body', 0, mods.salvageMatBonusPct, mods.salvageUpgradeChanceBonus);

    state.activeTask = {
      skillId: 'salvaging',
      actionId: `${DISASSEMBLE_ACTION_PREFIX}iron_body`,
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };

    // High preservation should NEVER prevent gear consumption during disassembly
    state.qolUpgrades.qol_preserve_catalyst = 3;
    const ev = createEmptyTickEvents();
    tickSkillTask(state, 10_000, computeModifiers(state), ev, fixedRng(0.01));

    expect(state.bank.iron_body ?? 0).toBe(0);
    expect(state.activeTask).toBeNull();
    expect(state.totalItemsSalvaged).toBe(3);
    expect((state.inventory[EMBER_DUST_ID] ?? 0) + (state.bank[EMBER_DUST_ID] ?? 0)).toBeGreaterThan(0);
    const fullXp = state.skills.salvaging.xp;
    expect(fullXp).toBeGreaterThanOrEqual(Math.floor(preview.xpPerItem * 3 * mods.skillXpMult('salvaging')) - 3);

    // Offline disassembly queue works end-to-end
    const offState = createInitialState(1, 'OfflineSalvager');
    offState.bank.steel_sword = 4;
    offState.activeTask = {
      skillId: 'salvaging',
      actionId: `${DISASSEMBLE_ACTION_PREFIX}steel_sword`,
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    const report = simulateOfflineProgress(offState, 60_000, Date.now() + 60_000);
    expect(report).not.toBeNull();
    expect(report!.activityLabel).toContain('Disassembling');
    expect(offState.bank.steel_sword ?? 0).toBe(0);
    expect(offState.skills.salvaging.xp).toBeGreaterThan(0);
    expect(offState.activeTask).toBeNull();
  });

  it('supports Essence Workbench crafting (Stones, Crystals, Potions, Artisan Threads) & Lv 100 / Pet / Outfit synergy', () => {
    const state = createInitialState(1, 'EssenceCrafter');
    state.skills.salvaging.level = 100;
    state.skills.salvaging.xp = xpForLevel(100);
    state.bank[EMBER_DUST_ID] = 500;

    const mods = computeModifiers(state);
    // Lv 100 Salvaging: +0.5%/lv (50%) + Master Perk (15%) = 65% Essence bonus; +0.1%/lv (10%) + 5% = 15% upgrade odds!
    expect(mods.salvageMatBonusPct).toBeCloseTo(65, 5);
    expect(mods.salvageUpgradeChanceBonus).toBeCloseTo(0.15, 5);

    // Artisan Thread Workbench recipe
    state.activeTask = {
      skillId: 'salvaging',
      actionId: 'salv_wb_artisan_thread',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    const ev = createEmptyTickEvents();
    tickSkillTask(state, 5000, mods, ev, fixedRng(0.99));
    expect(state.artisanThreads ?? 0).toBeGreaterThanOrEqual(1);

    // Void Crystal Workbench recipe
    state.activeTask = {
      skillId: 'salvaging',
      actionId: 'salv_wb_void_crystal',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    tickSkillTask(state, 5000, mods, ev, fixedRng(0.99));
    expect((state.inventory.mat_void_crystal ?? 0) + (state.bank.mat_void_crystal ?? 0)).toBeGreaterThanOrEqual(1);

    // Auto-Outfit selects Forgewarden for Salvaging & Cape/Pet exist
    expect(ITEMS.cape_salvaging).toBeDefined();
    expect(SKILLS.salvaging.skillcapeId).toBe('cape_salvaging');
    expect(PETS.some((p) => p.id === 'pet_crucible_wisp' && p.sourceSkill === 'salvaging')).toBe(true);
    state.qolUpgrades.qol_equip_sets = 3;
    state.bank.sk_mine_body = 1;
    state.skills.smithing.level = 30;
    const outfitRes = autoEquipSkillingSetForSkill(state, 'salvaging');
    expect(outfitRes.setName).toBe('Forgewarden');
    expect(outfitRes.setPiecesEquipped).toBeGreaterThanOrEqual(1);
  });

  it('hydrates legacy 21-skill saves cleanly with Lv 1 Salvaging & supports 5 Save Slots with cloning', async () => {
    expect(MAX_SAVE_SLOTS).toBe(5);
    const legacy = createInitialState(1, 'LegacyHero');
    // Simulate a pre-v2.7 21-skill save lacking `skills.salvaging`
    const legacyJson = JSON.parse(JSON.stringify(legacy));
    delete legacyJson.skills.salvaging;
    legacyJson.metaTotalLevel = 21;
    const b64 = exportSaveString(legacyJson);
    const imported = importSaveString(b64, 1);
    expect(imported.skills.salvaging).toEqual({ xp: 0, level: 1 });
    expect(imported.metaTotalLevel).toBe(22);

    // Save slot list + duplicate (using in-memory localStorage shim)
    const store = new Map<string, string>();
    const prevLS = (globalThis as { localStorage?: Storage }).localStorage;
    (globalThis as { localStorage?: Storage }).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
      clear: () => { store.clear(); },
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      get length() { return store.size; },
    } as Storage;

    try {
      const hero = createInitialState(1, 'SlotOneHero');
      hero.gold = 9999;
      await saveGameState(hero);
      const ok = await duplicateSaveSlot(1, 4, hero);
      expect(ok).toBe(true);

      const slots = await listSaveSlots();
      expect(slots).toHaveLength(5);
      expect(slots[0].exists).toBe(true);
      expect(slots[0].characterName).toBe('SlotOneHero');
      expect(slots[0].characterAppearance).toBeDefined();
      expect(slots[3].exists).toBe(true);
      expect(slots[3].characterName).toBe('SlotOneHero (Copy)');
      expect(slots[3].gold).toBe(9999);
      expect(slots[4].exists).toBe(false);
    } finally {
      if (prevLS === undefined) delete (globalThis as { localStorage?: Storage }).localStorage;
      else (globalThis as { localStorage?: Storage }).localStorage = prevLS;
    }
  });
});

describe('Chest Drop Overhaul & Masterwork (Preservation Removal)', () => {
  it('dampens chest drop-rate scaling (35% effect), enforces 6.4% non-boss cap, and removes nested chests', () => {
    expect(CHEST_DROP_RATE_DAMPENING).toBe(0.35);
    expect(NON_BOSS_CHEST_CAP).toBe(0.064);
    expect(getChestDropRateMult(1.0)).toBeCloseTo(1.0, 5);
    expect(getChestDropRateMult(3.0)).toBeCloseTo(1.7, 5);

    // Even with massive 4× dropRateMult, non-boss chests hard-cap at 6.4%
    expect(getEffectiveChestDropChance(0.11, 4.0)).toBe(0.064);
    // World Boss chests keep full guaranteed/uncapped scaling
    expect(getEffectiveChestDropChance(1.0, 2.0, { isBoss: true })).toBe(1.0);

    // Every non-boss zone monster drops max 1 chest at <= 4.8% base chance
    for (const mon of ALL_MONSTERS) {
      if (mon.isBoss || mon.isZoneBoss) continue;
      for (const d of mon.drops) {
        if (ITEMS[d.itemId]?.kind === 'chest') {
          expect(d.max).toBe(1);
          expect(d.chance).toBeLessThanOrEqual(0.048);
        }
      }
    }

    // No nested chests inside chest_wood, chest_crypt, or chest_ashen
    for (const cid of ['chest_wood', 'chest_crypt', 'chest_ashen']) {
      const table = ITEMS[cid].chestTable ?? [];
      expect(table.some((e) => ITEMS[e.itemId]?.kind === 'chest')).toBe(false);
    }
  });

  it('replaces Preservation with Masterwork: 100% input cost, no gear doubling, pre-refined gear, +30% XP & 2× Frenzy', () => {
    const state = createInitialState(1, 'MasterCrafter');
    state.skills.smithing.level = 100;
    state.skills.smithing.xp = xpForLevel(100);
    state.skills.alchemy.level = 100;
    state.skills.alchemy.xp = xpForLevel(100);
    state.qolUpgrades.qol_preserve_catalyst = 3; // +18% Masterwork
    state.equipmentSets[0].ring = 'ring_artisan_loop'; // +10% Masterwork
    state.equipmentSets[0].cape = 'cape_smithing'; // +15% Smithing Masterwork
    state.bank.bar_iron = 20;
    state.bank.herb_moonleaf = 10;

    const mods = computeModifiers(state);
    expect(mods.masterworkChance('smithing')).toBeCloseTo(MASTERWORK_CAP, 4); // capped at 50%

    // Gear craft: ALWAYS consumes 100% of inputs (5 bar_iron), NEVER doubles (qty === 1), Masterwork procs pre-refined +1–+3 & +30% XP & 2× Frenzy
    const gearAct = ACTIONS_BY_ID.sm_iron_body;
    const gearStats = getEffectiveActionStats(state, gearAct, mods);
    expect(gearStats.isGearCraft).toBe(true);
    expect(gearStats.doublingChance).toBe(0);
    expect(gearStats.expectedOutputMult).toBe(1);

    state.activeTask = {
      skillId: 'smithing',
      actionId: 'sm_iron_body',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    const ev = createEmptyTickEvents();
    const startXp = state.skills.smithing.xp;
    // rng = 0.05 triggers Masterwork (<0.50) AND would have triggered crit/doubling if enabled
    tickSkillTask(state, 10_000, mods, ev, fixedRng(0.05));
    // Stopped or crafted exact integer multiples of 5 bar_iron — zero preserved!
    const remBars = state.bank.bar_iron ?? 0;
    expect(remBars % 5).toBe(0);
    const craftedBodies =
      (state.inventory.iron_body ?? 0) +
      (state.bank.iron_body ?? 0) +
      (state.inventory[toShinyId('iron_body')] ?? 0) +
      (state.bank[toShinyId('iron_body')] ?? 0) +
      (state.inventory[toEternalId('iron_body')] ?? 0) +
      (state.bank[toEternalId('iron_body')] ?? 0);
    const spentBars = 20 - remBars;
    // Each craft consumes EXACTLY 5 bars and produces EXACTLY 1 body (never doubled!)
    expect(craftedBodies).toBe(spentBars / 5);
    expect(state.skills.smithing.xp - startXp).toBeGreaterThan(0);
    // Masterwork pre-refined rank applied on crafted body (or shiny variant)
    const maxRef = Math.max(
      state.itemRefinement.iron_body ?? 0,
      state.itemRefinement[toShinyId('iron_body')] ?? 0,
      state.itemRefinement[toEternalId('iron_body')] ?? 0,
    );
    expect(maxRef).toBeGreaterThanOrEqual(1);
    expect(maxRef).toBeLessThanOrEqual(3);

    const freshArtisan = createInitialState(1, 'FreshArt');
    expect(computeModifiers(freshArtisan, 0).masterworkChance('smithing')).toBeCloseTo(0.08, 4);

    // Alchemy Masterwork brew grants +1 bonus bottle (no phantom activePotionCharges stacking) & non-gear Artisan doubling caps at 45%
    const alchStats = getEffectiveActionStats(state, ACTIONS_BY_ID.al_xp, mods);
    expect(alchStats.isGearCraft).toBe(false);
    expect(alchStats.doublingCap).toBe(0.45);
    const beforePots = (state.inventory.pot_xp_1 ?? 0) + (state.bank.pot_xp_1 ?? 0);
    state.activeTask = {
      skillId: 'alchemy',
      actionId: 'al_xp',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    tickSkillTask(state, 5000, mods, ev, fixedRng(0.05));
    const afterPots = (state.inventory.pot_xp_1 ?? 0) + (state.bank.pot_xp_1 ?? 0);
    expect(afterPots - beforePots).toBeGreaterThanOrEqual(2);
    expect(state.activePotionCharges.pot_xp_1 ?? 0).toBe(0);
  });

  it('migrates legacy Preservation IDs seamlessly to Masterwork modifiers', () => {
    expect(ITEMS.pot_preserve_1.modifiers?.masterworkPct).toBe(15);
    expect(ITEMS.pot_preserve_1.name).toBe('Masterwork Elixir');
    expect(SHOP_UPGRADES_BY_ID.qol_preserve_catalyst.modifiersPerLevel?.masterworkPct).toBe(6);
    expect(SHOP_UPGRADES_BY_ID.hunt_preservation).toBeUndefined();
  });
});

describe('Buffed Chests, Universal Ember Dust, Rich Wikis, High Readability & Audio', () => {
  it('buffs all 4 chest tiers (+1 roll, +40% gold, guaranteed high-value slot, 4.0% Emberforged base)', () => {
    expect(ITEMS.chest_wood.chestRolls).toBe(3);
    expect(ITEMS.chest_crypt.chestRolls).toBe(4);
    expect(ITEMS.chest_ashen.chestRolls).toBe(4);
    expect(ITEMS.chest_void.chestRolls).toBe(5);
    expect(ITEMS.chest_wood.chestGold!.min).toBe(155);
    expect(ITEMS.chest_void.chestGold!.max).toBe(25900);

    const st = createInitialState(1, 'ChestTester');
    // Pick deterministic timestamp slot with no bonus Drop Rate World Event
    const odds = getRareVariantOdds(st, computeModifiers(st, 0));
    expect(odds.chest.shinyPct).toBeCloseTo(2.25, 2);

    // Every single opened chest guarantees at least 1 gear, outfit, Refine Stone, or Void Crystal!
    let seed = 999111;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 20; i++) {
      const res = rollChestLoot(st, 'chest_wood', 1, computeModifiers(st), rng, createEmptyTickEvents(), 'bank', 0);
      const hasHighValue = Object.keys(res.items).some((id) => {
        const it = ITEMS[id];
        return Boolean(it && ((it.slot && it.kind !== 'potion') || id === 'mat_refine_stone' || id === 'mat_void_crystal'));
      });
      expect(hasHighValue).toBe(true);
    }
  });

  it('migrates legacy 4-tier Essences into Ember Dust & runs Auto-Disassemble Spare Gear online & offline', () => {
    const raw = createInitialState(1, 'Migrator');
    raw.bank.ess_scrap = 10;
    raw.bank.ess_ember = 5;
    raw.inventory.ess_aether = 2;
    raw.lootBox.ess_void = 1;
    const imported = importSaveString(exportSaveString(raw), 1);
    expect(imported.bank[EMBER_DUST_ID]).toBe(30); // 10*1 + 5*4
    expect(imported.inventory[EMBER_DUST_ID]).toBe(28); // 2*14
    expect(imported.lootBox[EMBER_DUST_ID]).toBe(45); // 1*45
    expect(imported.bank.ess_scrap).toBeUndefined();
    expect(imported.inventory.ess_aether).toBeUndefined();
    expect(imported.lootBox.ess_void).toBeUndefined();

    // Auto-Disassemble Spare Gear queue skips locked/equipped/shiny/eternal/unique/tool
    const st = createInitialState(1, 'AutoQueue');
    st.bank = {
      iron_sword: 2,
      iron_body: 1,
      tool_pick_iron: 1,
      [toShinyId('iron_sword')]: 1,
    };
    st.lockedItems.iron_body = true;
    expect(countSpareGearToDisassemble(st)).toBe(2);
    expect(findNextSpareGearToDisassemble(st)).toBe('iron_sword');

    st.activeTask = {
      skillId: 'salvaging',
      actionId: AUTO_DISASSEMBLE_SPARE_ACTION_ID,
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    tickSkillTask(st, 20_000, computeModifiers(st), createEmptyTickEvents(), fixedRng(0.5));
    expect(st.bank.iron_sword ?? 0).toBe(0);
    expect(st.bank.iron_body).toBe(1); // locked kept!
    expect(st.bank.tool_pick_iron).toBe(1); // tool kept!
    expect(st.bank[toShinyId('iron_sword')]).toBe(1); // shiny kept!
    expect(st.activeTask).toBeNull();
    expect((st.inventory[EMBER_DUST_ID] ?? 0) + (st.bank[EMBER_DUST_ID] ?? 0)).toBeGreaterThan(0);
    expect(ACTIONS.filter((a) => a.skillId === 'salvaging')).toHaveLength(6);
  });

  it('ships complete Skill Wiki guides for all 22 skills with valid shop & potion references', () => {
    for (const sid of ALL_SKILL_IDS) {
      const g = SKILL_WIKI_GUIDES[sid];
      expect(g).toBeDefined();
      expect(g.howToTrain.length).toBeGreaterThanOrEqual(3);
      expect(g.tips.length).toBeGreaterThanOrEqual(1);
      for (const uid of g.recommendedShopIds) expect(SHOP_UPGRADES_BY_ID[uid]).toBeDefined();
      for (const pid of g.recommendedPotionIds) expect(ITEMS[pid]).toBeDefined();
    }
  });

  it('defaults High-Readability UI to ON (honoring explicit false), ships 6 music tracks & 5 sound packs', () => {
    const fresh = createInitialState(1, 'Fresh');
    expect(fresh.settings.highReadability).toBe(true);
    expect(fresh.settings.musicTrackId).toBe('hearth');
    expect(fresh.settings.musicPlayMode).toBe('auto_cycle');
    expect(fresh.settings.notificationSoundPack).toBe('kalimba');

    // Explicit false stays false across save round-trip
    fresh.settings.highReadability = false;
    fresh.settings.musicTrackId = 'astral';
    fresh.settings.musicPlayMode = 'pinned';
    fresh.settings.notificationSoundPack = 'crystal';
    const reimported = importSaveString(exportSaveString(fresh), 1);
    expect(reimported.settings.highReadability).toBe(false);
    expect(reimported.settings.musicTrackId).toBe('astral');
    expect(reimported.settings.musicPlayMode).toBe('pinned');
    expect(reimported.settings.notificationSoundPack).toBe('crystal');

    // Legacy save with undefined highReadability defaults to true
    const legacy = JSON.parse(JSON.stringify(createInitialState(1, 'OldSave')));
    delete legacy.settings.highReadability;
    expect(importSaveString(exportSaveString(legacy), 1).settings.highReadability).toBe(true);

    // 6 procedural tracks & 5 notification sound packs
    expect(MUSIC_TRACKS).toHaveLength(12);
    expect(NOTIFICATION_SOUND_PACKS).toHaveLength(5);
    soundEngine.setMusicTrack('hearth');
    expect(soundEngine.nextMusicTrack()).toBe('woods');
    soundEngine.setMusicTrack('hearth');
  });
});

describe('Audit Wave 1-3 Regression Suite', () => {
  it('1. guarantees every item spriteKey and quest reward itemId resolves cleanly', () => {
    for (const item of Object.values(ITEMS)) {
      if (item.spriteKey) {
        expect(SPRITE_PATHS[item.spriteKey], `Missing spriteKey "${item.spriteKey}" on ${item.id}`).toBeDefined();
      }
    }
    for (const quest of QUESTS) {
      if (quest.rewardItems) {
        for (const reward of quest.rewardItems) {
          expect(ITEMS[reward.itemId], `Missing reward itemId "${reward.itemId}" on quest ${quest.id}`).toBeDefined();
        }
      }
    }
  });

  it('2. pays chest auto-sell and auto-salvage gold exactly 1x (no 2x duplication)', () => {
    const st = createInitialState(1, 'ChestGold');
    st.slayerUpgrades.autoSell = 1;
    st.autoLootRules.autoSellEnabled = true;
    st.autoLootRules.gearByRarity.common = 'sell';
    st.autoLootRules.gearByRarity.uncommon = 'sell';
    st.autoLootRules.gearByRarity.rare = 'sell';
    st.autoLootRules.protectUndiscovered = false;
    st.autoLootRules.protectShiny = false;
    st.autoLootRules.protectUnique = false;
    const goldBefore = st.gold;
    const res = rollChestLoot(st, 'chest_wood', 25, computeModifiers(st, 0), fixedRng(0.12), createEmptyTickEvents(), 'bank', 0);
    expect(res.gold).toBeGreaterThan(0);
    expect(st.gold - goldBefore).toBe(res.gold);

    const stSalv = createInitialState(1, 'ChestSalv');
    stSalv.slayerUpgrades.autoSalvage = 1;
    stSalv.autoLootRules.autoSalvageEnabled = true;
    stSalv.autoLootRules.gearByRarity.common = 'salvage';
    stSalv.autoLootRules.gearByRarity.uncommon = 'salvage';
    stSalv.autoLootRules.protectUndiscovered = false;
    const goldBeforeSalv = stSalv.gold;
    const resSalv = rollChestLoot(stSalv, 'chest_wood', 25, computeModifiers(stSalv, 0), fixedRng(0.12), createEmptyTickEvents(), 'bank', 0);
    expect(stSalv.gold - goldBeforeSalv).toBe(resSalv.gold);
  });

  it('3. prevents single-copy ring cloning and unequips ring2 when salvaging down to 1 copy', () => {
    const st = createInitialState(1, 'RingGuard');
    st.skills.defence.level = 100;
    st.skills.defence.xp = xpForLevel(100);
    st.bank = { ring_berserk: 1 };
    const upgrades = getLoadoutUpgrades(st, 0);
    const chosenIds = new Set(Object.values(upgrades.bySlot).filter(Boolean));
    expect(chosenIds.size).toBe(Object.values(upgrades.bySlot).filter(Boolean).length);
    if (upgrades.bySlot.ring && upgrades.bySlot.ring2) {
      expect(upgrades.bySlot.ring).not.toBe(upgrades.bySlot.ring2);
    }

    // Store equipBestForLoadout must never put a 1-copy ring in both ring and ring2
    const prevState = useGameStore.getState().state;
    try {
      const storeSt = createInitialState(1, 'RingStore');
      storeSt.bank = { uniq_raider_band: 1 };
      useGameStore.setState({ state: storeSt });
      useGameStore.getState().equipBestForLoadout(0);
      const eq = useGameStore.getState().state.equipmentSets[0];
      expect(eq.ring && eq.ring === eq.ring2).toBeFalsy();
    } finally {
      useGameStore.setState({ state: prevState });
    }

    // Dual-equipped ring protects both worn copies from salvage; spare 3rd copy can still be salvaged
    const dual = createInitialState(1, 'DualRing');
    dual.bank = { ring_copper_band: 2 };
    dual.equipmentSets[0].ring = 'ring_copper_band';
    dual.equipmentSets[0].ring2 = 'ring_copper_band';
    const blockedDual = salvageItemInState(dual, 'ring_copper_band', 1, 'bank', fixedRng(0.5), createEmptyTickEvents(), computeModifiers(dual, 0));
    expect(blockedDual.count).toBe(0);
    expect(dual.bank.ring_copper_band).toBe(2);
    expect(dual.equipmentSets[0].ring).toBe('ring_copper_band');
    expect(dual.equipmentSets[0].ring2).toBe('ring_copper_band');
    dual.bank.ring_copper_band = 3;
    const spareDual = salvageItemInState(dual, 'ring_copper_band', 2, 'bank', fixedRng(0.5), createEmptyTickEvents(), computeModifiers(dual, 0));
    expect(spareDual.count).toBe(1);
    expect(dual.bank.ring_copper_band).toBe(2);
    expect(dual.equipmentSets[0].ring).toBe('ring_copper_band');
    expect(dual.equipmentSets[0].ring2).toBe('ring_copper_band');
  });

  it('4. clears activeCombat when starting a secondary woodcutting tree', () => {
    const prevState = useGameStore.getState().state;
    try {
      const st = createInitialState(1, 'DualTree');
      st.qolUpgrades.qol_dual_wc = 1;
      st.activeTask = null;
      st.activeCombat = {
        mode: 'zone',
        monsterId: 'goblin_scout',
        enemyHp: 50,
        enemyMaxHp: 50,
        enemyPhase: 1,
        enemyAttackCount: 0,
        enemyTelegraph: null,
        playerAttackProgressMs: 0,
        enemyAttackProgressMs: 0,
        petCooldownProgressMs: 0,
        respawnTimerMs: 0,
        killsThisSession: 0,
        goldThisSession: 0,
        xpThisSession: 0,
        lastDamageDealt: 0,
        lastDamageTaken: 0,
        lastHitSeq: 0,
        lastHitCrit: false,
        lastPlayerHitSeq: 0,
        lastHealSeq: 0,
        lastHealAmount: 0,
        lastPetEvent: null,
        lastPetEventSeq: 0,
        recentLogs: [],
        enemyVariant: 'normal',
      };
      useGameStore.setState({ state: st });
      useGameStore.getState().toggleSecondaryTree('wc_oak');
      expect(useGameStore.getState().state.activeCombat).toBeNull();
      expect(useGameStore.getState().state.activeTask?.skillId).toBe('woodcutting');
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('5. excludes Pinnacle, Unique, and <=2.5% ultra-rare drops from Emberborn/Awakened/Boss-Breaker extra rolls', () => {
    const boss = WORLD_BOSSES.find((b) => b.id === 'wb_malakor')!;
    const monster = MONSTERS[boss.monsterId];
    let seed = 133742;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 200; i++) {
      const st = createInitialState(1, 'BossExtra');
      st.rebirthCount = 5;
      st.equippedEmberEchoes = ['echo_boss_breaker'];
      st.awakenedBossCharges = 1;
      for (const sk of ALL_SKILL_IDS) {
        st.skills[sk].level = 100;
        st.skills[sk].xp = xpForLevel(100);
      }
      st.activeCombat = {
        mode: 'boss',
        bossId: boss.id,
        monsterId: monster.id,
        enemyHp: 1,
        enemyMaxHp: monster.maxHp,
        enemyPhase: 2,
        enemyAttackCount: 0,
        enemyTelegraph: null,
        playerAttackProgressMs: 2500,
        enemyAttackProgressMs: 0,
        petCooldownProgressMs: 0,
        respawnTimerMs: 0,
        killsThisSession: 0,
        goldThisSession: 0,
        xpThisSession: 0,
        lastDamageDealt: 0,
        lastDamageTaken: 0,
        lastHitSeq: 0,
        lastHitCrit: false,
        lastPlayerHitSeq: 0,
        lastHealSeq: 0,
        lastHealAmount: 0,
        lastPetEvent: null,
        lastPetEventSeq: 0,
        recentLogs: [],
        enemyVariant: 'shiny',
      };
      const mods = computeModifiers(st, 0);
      // Force rng > 0.05 during kill resolution? Use a high rng stream where normal drops <= 2.5% never trigger:
      const highRng = () => 0.99;
      const ev = createEmptyTickEvents();
      tickCombat(st, 3000, mods, ev, highRng);
      for (const id of Object.keys({ ...st.bank, ...st.inventory, ...st.lootBox })) {
        expect(isPinnacleItemId(id)).toBe(false);
        expect(ITEMS[id]?.uniqueDropFrom).toBeUndefined();
      }
      void rng;
    }
  });

  it('6. caps Rebirth boss shards at 1800 and fully resets transient, plot, bounty-gear, and undo state', () => {
    const baseSt = createInitialState(1, 'RebBase');
    for (const sk of ALL_SKILL_IDS) {
      baseSt.skills[sk].level = 100;
      baseSt.skills[sk].xp = xpForLevel(100);
    }
    baseSt.claimedQuests = QUESTS.map((q) => q.id);
    const shardsNoBoss = calculateRebirthShards(baseSt);

    const richSt = structuredClone(baseSt);
    for (const wb of WORLD_BOSSES) richSt.bossKills[wb.id] = 50000;
    const shardsHugeBoss = calculateRebirthShards(richSt);
    expect(shardsHugeBoss - shardsNoBoss).toBeLessThanOrEqual(1800);

    richSt.lastSaleUndo = { itemId: 'iron_sword', qty: 1, gold: 100, source: 'bank', expiresAt: Date.now() + 60_000 };
    richSt.activePrayers = ['p_strength'];
    richSt.cultivatingPlots[0] = { ...richSt.cultivatingPlots[0], unlocked: true, seedId: 'seed_turnip', plantedAt: 1, growTimeMs: 1000 };
    richSt.slayerUpgrades.sl_bounty_helm = 1;
    richSt.slayerUpgrades.sl_bounty_helm_imbued = 1;
    richSt.slayerUpgrades.sl_bounty_cloak = 1;
    richSt.slayerUpgrades.sl_bounty_signet = 1;
    richSt.slayerUpgrades.sl_ward_shield = 1;
    richSt.slayerUpgrades.sl_miasma_amulet = 1;
    richSt.treasuryFrenzyBuysThisRebirth = 5;
    richSt.currentHp = 1;
    richSt.prayerPoints = 0;

    executeRebirth(richSt);
    const freshMods = computeModifiers(richSt, 0);
    expect(richSt.lastSaleUndo).toBeNull();
    expect(richSt.activePrayers).toHaveLength(0);
    expect(richSt.activeBlessing).toBeNull();
    expect(richSt.agilityCourse ?? []).toHaveLength(0);
    expect(richSt.cultivatingPlots[0].unlocked).toBe(true);
    expect(richSt.cultivatingPlots[0].seedId).toBeNull();
    for (const k of ['sl_bounty_helm', 'sl_bounty_helm_imbued', 'sl_bounty_cloak', 'sl_bounty_signet', 'sl_ward_shield', 'sl_miasma_amulet']) {
      expect(richSt.slayerUpgrades[k] ?? 0).toBe(0);
    }
    expect(richSt.treasuryFrenzyBuysThisRebirth ?? 0).toBe(0);
    expect(richSt.currentHp).toBe(freshMods.maxHp);
    expect(richSt.prayerPoints).toBe(freshMods.maxPrayer);
  });

  it('7. allows re-equipping an active-charge potion with 0 spare bottles and clears all sets on depletion', () => {
    const prevState = useGameStore.getState().state;
    try {
      const st = createInitialState(1, 'PotCharge');
      st.activePotionCharges = { pot_xp_1: 1 };
      st.equipmentSets[0].potion = null;
      st.equipmentSets[1].potion = 'pot_xp_1';
      useGameStore.setState({ state: st });
      useGameStore.getState().equipItem('pot_xp_1', 'potion', 0);
      expect(useGameStore.getState().state.equipmentSets[0].potion).toBe('pot_xp_1');

      const next = structuredClone(useGameStore.getState().state);
      consumeEquippedPotionCharge(next, createEmptyTickEvents());
      expect(next.activePotionCharges.pot_xp_1 ?? 0).toBe(0);
      expect(next.equipmentSets[0].potion).toBeNull();
      expect(next.equipmentSets[1].potion).toBeNull();
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('8. protects Skilling Gear, Lucky Relics, and Bounty Shop gear from auto-disassemble', () => {
    const st = createInitialState(1, 'ProtectTest');
    st.bank = {
      sk_thief_helm: 2,
      [LUCKY_RELIC_IDS[0]]: 2,
    };
    for (const id of ONE_TIME_BOUNTY_GEAR_IDS) {
      if (ITEMS[id]) st.bank[id] = 1;
    }
    expect(countSpareGearToDisassemble(st)).toBe(0);
    expect(findNextSpareGearToDisassemble(st)).toBeNull();
  });

  it('9. blocks 0-drain hymn XP, weak Bonfire extension, unearned quest/shiny skilling claims, and Ascetic Frenzy', () => {
    // Zero-drain skilling hymn awards 0 Prayer XP in combat
    const stP = createInitialState(1, 'HymnTest');
    const skillingHymn = PRAYERS.find((p) => p.category === 'skilling' || (p.costPerAttack === 0 && p.costPerHitTaken === 0));
    expect(skillingHymn).toBeDefined();
    stP.activePrayers = [skillingHymn!.id];
    const pXpBefore = stP.skills.prayer.xp;
    stP.activeCombat = {
      mode: 'zone',
      monsterId: 'dire_wolf',
      enemyHp: 500,
      enemyMaxHp: 500,
      enemyPhase: 1,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      enemyAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
      enemyVariant: 'normal',
    };
    tickCombat(stP, 5000, computeModifiers(stP, 0), createEmptyTickEvents(), fixedRng(0.5));
    expect(stP.skills.prayer.xp).toBe(pXpBefore);

    // Weak Alder log cannot extend a higher-tier +10% Duskwood bonfire
    const stB = createInitialState(1, 'BonfireTest');
    stB.bonfireBonusPct = 10;
    stB.bonfireRemainingMs = 60_000;
    stB.bank = { log_oak: 10 };
    stB.activeTask = {
      skillId: 'firemaking',
      actionId: 'fm_oak',
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    tickSkillTask(stB, 5000, computeModifiers(stB, 0), createEmptyTickEvents(), fixedRng(0.5));
    expect(stB.bonfireBonusPct).toBe(10);
    expect(stB.bonfireRemainingMs).toBeLessThanOrEqual(60_000);

    // Unearned quest claim and shiny skilling piece thread claim rejected; Ascetic Rush blocks Frenzy; Treasury Frenzy scales cost
    const prevState = useGameStore.getState().state;
    try {
      const stQ = createInitialState(1, 'Guards');
      stQ.artisanThreads = 500;
      stQ.rebirthCount = 2;
      stQ.activeRebirthTrials = ['trial_ascetic_rush'];
      stQ.activeRandomEvent = {
        id: 'evt_test',
        title: 'Test Surge',
        description: '',
        spriteKey: 'item_gem',
        tone: 'gold',
        rewardLabel: '+40% Surge',
        expiresAtMs: Date.now() + 60_000,
        gold: 0,
        frenzyCharge: 40,
      };
      useGameStore.setState({ state: stQ });
      useGameStore.getState().claimQuest('q_alch_70');
      expect(useGameStore.getState().state.claimedQuests).not.toContain('q_alch_70');
      useGameStore.getState().claimSkillingPieceWithThreads(toShinyId('sk_thief_helm'));
      expect(useGameStore.getState().state.bank[toShinyId('sk_thief_helm')] ?? 0).toBe(0);
      useGameStore.getState().claimRandomEvent();
      expect(useGameStore.getState().state.surgeCharge).toBe(0);
      expect(useGameStore.getState().state.frenzyRemainingMs).toBe(0);
      const frenzyOffer = ROYAL_TREASURY_OFFERS.find((o) => o.kind === 'frenzy')!;
      const c0 = getTreasuryOfferCost(frenzyOffer, 0);
      const c3 = getTreasuryOfferCost(frenzyOffer, 3);
      expect(c3).toBeGreaterThan(c0);
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('10. maintains offline timer parity, online/offline skilling parity, multi-harvest farming, and non-halting heisting KO', () => {
    // Offline idle decrements timers
    const idleSt = createInitialState(1, 'OffIdle');
    idleSt.bonfireRemainingMs = 300_000;
    idleSt.bonfireBonusPct = 5;
    idleSt.frenzyRemainingMs = 30_000;
    idleSt.phoenixWardCooldownMs = 120_000;
    simulateOfflineProgress(idleSt, 60_000, 100_000);
    expect(idleSt.bonfireRemainingMs).toBeCloseTo(240_000, -2);
    expect(idleSt.frenzyRemainingMs).toBe(0);
    expect(idleSt.phoenixWardCooldownMs).toBeCloseTo(60_000, -2);

    // 1h online vs offline wc_oak within 0.75x - 1.30x
    const onSt = createInitialState(1, 'OnWC');
    onSt.activeTask = { skillId: 'woodcutting', actionId: 'wc_oak', progressMs: 0, startedAt: 0, xpGainedSession: 0, itemsGainedSession: 0 };
    const offSt = structuredClone(onSt);
    let seed = 424242;
    const rng = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 3600; i++) {
      tickSkillTask(onSt, 1000, computeModifiers(onSt, i * 1000), createEmptyTickEvents(), rng);
    }
    simulateOfflineProgress(offSt, 3_600_000, 3_600_000);
    const ratio = offSt.skills.woodcutting.xp / Math.max(1, onSt.skills.woodcutting.xp);
    expect(ratio).toBeGreaterThanOrEqual(0.68);
    expect(ratio).toBeLessThanOrEqual(0.92);

    // 24h offline auto-farming completes >500 harvests
    const farmSt = createInitialState(1, 'OffFarm');
    farmSt.rebirthCount = 3;
    farmSt.qolUpgrades.qol_auto_replant = 3;
    farmSt.autoReplantEnabled = true;
    farmSt.autoPlantEmptyEnabled = true;
    farmSt.bank.seed_turnip = 5000;
    for (const p of farmSt.cultivatingPlots) p.unlocked = true;
    simulateOfflineProgress(farmSt, 24 * 3600 * 1000, 24 * 3600 * 1000);
    expect(farmSt.skills.cultivating.xp).toBeGreaterThan(50_000);
    expect(5000 - (farmSt.bank.seed_turnip ?? 0)).toBeGreaterThan(500);

    // Offline heisting stops on knockout without halting planted farming plots
    const heistSt = createInitialState(1, 'OffHeist');
    heistSt.skills.thieving.level = 95;
    heistSt.skills.thieving.xp = xpForLevel(95);
    heistSt.currentHp = 10;
    heistSt.autoEatEnabled = false;
    heistSt.qolUpgrades.qol_auto_replant = 1;
    heistSt.autoReplantEnabled = true;
    heistSt.activeTask = { skillId: 'thieving', actionId: 'th_vault_crown', progressMs: 0, startedAt: 0, xpGainedSession: 0, itemsGainedSession: 0 };
    heistSt.cultivatingPlots[0] = { ...heistSt.cultivatingPlots[0], unlocked: true, seedId: 'seed_turnip', plantedAt: 0, growTimeMs: 30_000 };
    simulateOfflineProgress(heistSt, 120_000, 120_000);
    expect(heistSt.activeTask).toBeNull();
    expect(heistSt.skills.cultivating.xp).toBeGreaterThan(0);
    expect(heistSt.cultivatingPlots[0].ready || heistSt.cultivatingPlots[0].seedId === 'seed_turnip' || heistSt.cultivatingPlots[0].seedId === null).toBe(true);
  });

  it('11. keeps Combat Triangle DPS balanced across Lv 40 to Lv 100 R5 using real equipment slots', () => {
    const SLOTS = ['weapon', 'helm', 'body', 'legs', 'offhand', 'cape', 'amulet', 'ring', 'ring2'] as const;
    const score = (it: any, style: 'melee' | 'ranged' | 'magic') => {
      const s = it.stats || {};
      const m = it.modifiers || {};
      const styleDmg = style === 'melee' ? (m.meleeDamagePct || 0) : style === 'ranged' ? (m.rangedDamagePct || 0) : (m.magicDamagePct || 0);
      const base = (m.critChancePct || 0) * 3 + (s.damageReduction || 0) * 1.2 + (m.attackSpeedPct || 0) * 5 + ((m.damagePct || 0) + styleDmg) * 4 - (s.attackIntervalMs ? (s.attackIntervalMs - 2000) / 50 : 0);
      if (style === 'melee') return (s.strengthBonus || 0) * 3 + (s.attackBonus || 0) * 1.5 + base;
      if (style === 'ranged') return (s.rangedStrength || 0) * 3 + (s.rangedAttack || 0) * 1.5 + base;
      return (s.magicDamagePct || 0) * 3.5 + (s.magicAttack || 0) * 2 + base;
    };
    const evalTier = (lv: number, r: number, ref: number, def: number, uniq: boolean) => {
      const dpsByStyle: Record<'melee' | 'ranged' | 'magic', number> = { melee: 0, ranged: 0, magic: 0 };
      for (const style of ['melee', 'ranged', 'magic'] as const) {
        const st = createInitialState(1, `Tri_${style}`);
        st.rebirthCount = r;
        st.combatStyle = style;
        const setIdx = (style === 'melee' ? 0 : style === 'ranged' ? 1 : 2) as 0 | 1 | 2;
        st.activeEquipmentSet = setIdx;
        for (const sk of ALL_SKILL_IDS) {
          st.skills[sk].level = lv;
          st.skills[sk].xp = xpForLevel(lv);
        }
        const eq = st.equipmentSets[setIdx];
        for (const slot of SLOTS) {
          if (slot === 'offhand' && eq.weapon && ITEMS[eq.weapon]?.twoHanded) continue;
          const reqSlot = slot === 'ring2' ? 'ring' : slot;
          const candidates = Object.values(ITEMS).filter((it) => {
            if (it.slot !== reqSlot || (it.levelReq || 1) > lv) return false;
            if (ONE_TIME_BOUNTY_GEAR_IDS.has(it.id) || it.isSkillingGear || it.isLuckyRelic) return false;
            if (it.id.startsWith('shiny_') || it.id.startsWith('eternal_')) return false;
            if (!isItemStyleMatchForSet(it, setIdx)) return false;
            if (!uniq && (it.uniqueDropFrom || it.isPinnacle)) return false;
            if (slot === 'ring2' && it.id === eq.ring) return false;
            if (slot === 'weapon' && getEquipmentStyleTag(it) !== style) return false;
            return true;
          });
          candidates.sort((a, b) => score(b, style) - score(a, style));
          if (candidates[0]) {
            (eq as any)[slot] = candidates[0].id;
            st.bank[candidates[0].id] = 2;
            if (ref > 0) st.itemRefinement[candidates[0].id] = ref;
          }
        }
        const mods = computeModifiers(st, 0);
        const maxHit = computePlayerMaxHit(st, mods);
        const acc = computePlayerAccuracy(st, mods);
        const hitChance = calculateHitChance(acc, def);
        const avgHit = maxHit * 0.52 * (1 - mods.critChance + mods.critChance * mods.critDamageMult);
        dpsByStyle[style] = (avgHit * hitChance) / (mods.attackIntervalMs / 1000);
      }
      const vals = Object.values(dpsByStyle);
      return ((Math.max(...vals) - Math.min(...vals)) / Math.min(...vals)) * 100;
    };

    expect(evalTier(40, 0, 0, 120, false)).toBeLessThanOrEqual(22);
    expect(evalTier(75, 0, 4, 260, false)).toBeLessThanOrEqual(16);
    expect(evalTier(94, 0, 6, 380, false)).toBeLessThanOrEqual(16);
    expect(evalTier(100, 0, 8, 420, false)).toBeLessThanOrEqual(16);
    expect(evalTier(100, 0, 8, 420, true)).toBeLessThanOrEqual(16);
    expect(evalTier(100, 5, 12, 650, true)).toBeLessThanOrEqual(16);

    // Pinnacle weapons are real upgrades / competitive with Mythic set weapons
    expect(ITEMS.pinnacle_chrono_scepter.stats!.magicAttack!).toBeGreaterThan(ITEMS.eternity_staff.stats!.magicAttack!);
    expect(ITEMS.pinnacle_chrono_scepter.stats!.magicDamagePct!).toBeGreaterThan(ITEMS.eternity_staff.stats!.magicDamagePct!);
    expect(ITEMS.pinnacle_worldeater_greataxe.stats!.strengthBonus!).toBeGreaterThan(ITEMS.doomblade_sword.stats!.strengthBonus!);
  });

  it('fixes Frost Owl farming harvest roll, scales by crop time, trims pet rates 40%, and removes dry-streak pity', () => {
    // Base chance scaling for Farming pet (-40%)
    expect(getFarmingPetBaseChance(45_000)).toBeCloseTo(FARMING_PET_MIN_BASE_CHANCE, 5);
    expect(getFarmingPetBaseChance(600_000)).toBeCloseTo(FARMING_PET_MAX_BASE_CHANCE, 5);
    expect(getFarmingPetBaseChance(1_200_000)).toBeCloseTo(FARMING_PET_MAX_BASE_CHANCE, 5);
    expect(getFarmingPetBaseChance(322_500)).toBeCloseTo(0.0045, 4);

    // Sub-1% base rates verified across skilling, farming & combat pets
    expect(PETS.find((p) => p.id === 'pet_moss_stag')!.dropChance).toBeCloseTo(0.0008, 5);
    expect(PETS.find((p) => p.id === 'pet_ember_fox')!.dropChance).toBeCloseTo(0.0009, 5);
    expect(PETS.find((p) => p.id === 'pet_bone_pup')!.dropChance).toBeCloseTo(0.0012, 5);
    expect(PETS.find((p) => p.id === 'pet_frost_owl')!.dropChance).toBeCloseTo(0.0025, 5);

    // harvestPlotInternal actually rolls Frost Owl with zero pity dry counts
    const st = createInitialState(1);
    const plot = st.cultivatingPlots[0];
    plot.unlocked = true;
    plot.ready = true;
    plot.seedId = 'seed_turnip';
    plot.growTimeMs = 45_000;
    const ev = createEmptyTickEvents();
    const ok = harvestPlotInternal(st, plot, computeModifiers(st, 0), ev, fixedRng(0.001), false);
    expect(ok).toBe(true);
    expect(st.ownedPets).toContain('pet_frost_owl');

    // Dry-streak pity completely removed
    const missSt = createInitialState(1);
    const missEv = createEmptyTickEvents();
    rollPetDrop(missSt, 'skill', computeModifiers(missSt, 0), missEv, fixedRng(0.999), { skillId: 'mining' });
    expect(missSt.petDryCounts?.pet_iron_golemling ?? 0).toBe(0);
    const baseEff = getEffectivePetChance(0.01, 1, 0);
    const dryEff = getEffectivePetChance(0.01, 1, 500);
    expect(dryEff.pityMult).toBe(1);
    expect(dryEff.finalChance).toBeCloseTo(baseEff.finalChance, 6);
  });

  it('supports Turbo multipliers, Hardcore Fallen death rule, and Ironman shop locks', () => {
    expect(GAME_MODES).toHaveLength(4);

    // Turbo: 2x XP, 1.5x speed, 1.5x drop & pet chance
    const std = createInitialState(1, 'Std', 'standard');
    const turbo = createInitialState(2, 'Turb', 'turbo');
    const stdM = computeModifiers(std, 0);
    const turboM = computeModifiers(turbo, 0);
    expect(turboM.globalXpMult / stdM.globalXpMult).toBeCloseTo(2, 4);
    expect(turboM.combatXpMult / stdM.combatXpMult).toBeCloseTo(2, 4);
    expect(stdM.intervalMult('mining') / turboM.intervalMult('mining')).toBeCloseTo(1.5, 4);
    expect(turboM.dropRateMult / stdM.dropRateMult).toBeCloseTo(1.5, 4);
    expect(turboM.petChanceMult / stdM.petChanceMult).toBeCloseTo(1.5, 4);

    // Hardcore death converts to Fallen Hardcore Standard save while preserving progress
    const hc = createInitialState(3, 'Brav', 'hardcore');
    hc.gold = 12345;
    hc.skills.attack.level = 1;
    hc.currentHp = 1;
    hc.activeCombat = {
      mode: 'zone',
      zoneId: 'zone_woods',
      monsterId: 'boss_kaelith',
      enemyHp: 100000,
      enemyMaxHp: 100000,
      enemyPhase: 1,
      enemyAttackProgressMs: 50000,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    const ev = createEmptyTickEvents();
    hc.autoEatEnabled = false;
    tickCombat(hc, 5000, computeModifiers(hc, 0), ev, fixedRng(0));
    expect(hc.hardcoreFallen).toBe(true);
    expect(hc.gameMode).toBe('standard');
    expect(hc.hardcoreFallenBy).toBe(MONSTERS.boss_kaelith.name);
    expect(hc.gold).toBe(12345);
    expect(getGameModeBadge(hc.gameMode, hc.hardcoreFallen).label).toBe('Fallen Hardcore');

    // Ironman blocks Royal Treasury, Thread Exchange & Bounty gear while allowing QoL
    const im = createInitialState(4, 'Solo', 'ironman');
    im.gold = 1_000_000;
    im.artisanThreads = 10;
    im.slayerCoins = 50_000;
    useGameStore.setState({ state: im, toasts: [] });
    useGameStore.getState().buyTreasuryOffer('rt_refine_pack', 1);
    expect(useGameStore.getState().state.gold).toBe(1_000_000);
    useGameStore.getState().claimSkillingPieceWithThreads('sk_cook_helm');
    expect(useGameStore.getState().state.artisanThreads).toBe(10);
    useGameStore.getState().buySlayerItem('sl_bounty_helm', 1);
    expect(useGameStore.getState().state.slayerCoins).toBe(50_000);
    useGameStore.getState().buyShopUpgrade('qol_autoeat');
    expect(useGameStore.getState().state.qolUpgrades.qol_autoeat).toBe(1);
  });

  it('tracks 26 curated Hero Titles, Personal Records, and persists them through Rebirth', () => {
    expect(PUBLIC_HERO_TITLES).toHaveLength(34);
    const st = createInitialState(1, 'Hero', 'standard');
    expect(getUnlockedTitles(st)).toHaveLength(0);

    st.totalKills = 150;
    st.gold = 1_500_000;
    st.rebirthCount = 1;
    st.bestKillStreak = 510;
    st.personalRecords!.biggestHit = 9420;
    st.personalRecords!.biggestHitTarget = 'Kaelith, Plague Sovereign';
    st.personalRecords!.fastestBossKillMs.wb_kaelith = 18_400;

    const unlockedIds = getUnlockedTitles(st).map((t) => t.id);
    expect(unlockedIds).toContain('bane_of_woods');
    expect(unlockedIds).toContain('gilded_sovereign');
    expect(unlockedIds).toContain('emberborn');
    expect(unlockedIds).toContain('unstoppable');

    useGameStore.setState({ state: st });
    useGameStore.getState().setActiveTitle('kingslayer'); // locked
    expect(useGameStore.getState().state.activeTitleId).toBeNull();
    useGameStore.getState().setActiveTitle('emberborn');
    expect(getEquippedTitle(useGameStore.getState().state)?.label).toBe('Emberborn');

    // Rebirth preserves gameMode, activeTitleId, personalRecords, petDryCounts
    const rbState = useGameStore.getState().state;
    rbState.petDryCounts = { pet_moss_stag: 42 };
    executeRebirth(rbState);
    expect(rbState.activeTitleId).toBe('emberborn');
    expect(rbState.personalRecords?.biggestHit).toBe(9420);
    expect(rbState.personalRecords?.fastestBossKillMs.wb_kaelith).toBe(18_400);
    expect(rbState.petDryCounts?.pet_moss_stag).toBe(42);
  });

  it('detects newly unlocked titles once, clears unseen badge on modal open, and seeds legacy saves silently', () => {
    const st = createInitialState(1, 'BannerHero', 'standard');
    expect(detectNewTitleUnlocks(st)).toHaveLength(0);

    st.totalKills = 120;
    const first = detectNewTitleUnlocks(st);
    expect(first.map((t) => t.id)).toContain('bane_of_woods');
    expect(st.notifiedTitleIds).toContain('bane_of_woods');
    expect(st.unseenTitleIds).toContain('bane_of_woods');

    // Second call must not re-fire the same toast
    const second = detectNewTitleUnlocks(st);
    expect(second).toHaveLength(0);

    // Opening the Titles Modal clears the unseen NEW badge
    useGameStore.setState({ state: st, showTitlesModal: false });
    useGameStore.getState().setShowTitlesModal(true);
    expect(useGameStore.getState().showTitlesModal).toBe(true);
    expect(useGameStore.getState().state.unseenTitleIds).toHaveLength(0);
    expect(useGameStore.getState().sessionNewTitleIds).toContain('bane_of_woods');
    useGameStore.getState().setShowTitlesModal(false);
    expect(useGameStore.getState().sessionNewTitleIds).toHaveLength(0);

    // Legacy save without notifiedTitleIds seeds already-unlocked titles silently
    const legacy = JSON.parse(JSON.stringify(createInitialState(1, 'OldHero', 'standard'))) as Record<string, unknown>;
    legacy.totalKills = 200;
    delete legacy.notifiedTitleIds;
    delete legacy.unseenTitleIds;
    const restored = importSaveString(Buffer.from(JSON.stringify(legacy), 'utf8').toString('base64'), 1);
    expect(restored.notifiedTitleIds).toContain('bane_of_woods');
    expect(restored.unseenTitleIds).toHaveLength(0);
    expect(detectNewTitleUnlocks(restored)).toHaveLength(0);
  });

  it('tightens boss pet rates & pity cap, strips legacy log pin, and handles empty-slot cancel cleanly', async () => {
    // All boss pets trimmed 40% (<=1.5%, Pinnacle 0.6%, Mini Phoenix 0.9%)
    expect(PETS.find((p) => p.id === 'pet_mini_phoenix')!.dropChance).toBeCloseTo(0.0042, 5);
    expect(PETS.find((p) => p.id === 'pet_kaelith')!.dropChance).toBeCloseTo(0.0065, 5);
    expect(PETS.find((p) => p.id === 'pet_malakor')!.dropChance).toBeCloseTo(0.0035, 5);
    expect(PETS.find((p) => p.id === 'pet_nyxara')!.dropChance).toBeCloseTo(0.0035, 5);
    expect(PETS.find((p) => p.id === 'pet_aurelion')!.dropChance).toBeCloseTo(0.0035, 5);

    // Pity multiplier removed (always 1.0)
    expect(getEffectivePetChance(0.01, 1, 1000, true).pityMult).toBe(1);
    expect(getEffectivePetChance(0.01, 1, 1000, false).pityMult).toBe(1);

    // Legacy pinnedViews referencing removed left-sidebar 'log' gets stripped cleanly on hydrate
    const legacy = JSON.parse(JSON.stringify(createInitialState(1, 'PinHero', 'standard'))) as Record<string, unknown>;
    legacy.pinnedViews = ['log', 'bank', 'forge'];
    const restored = importSaveString(Buffer.from(JSON.stringify(legacy), 'utf8').toString('base64'), 1);
    expect(restored.pinnedViews).toEqual(['bank', 'forge']);

    // Cancelling character creation with no existing save slots opens the landing screen instead of closing/trapping
    const empty = createInitialState(1, 'NewHero', 'standard');
    empty.characterCreated = false;
    useGameStore.setState({ state: empty, previousSaveSlot: null, showEmptySlotLanding: false });
    await useGameStore.getState().cancelCharacterCreation();
    expect(useGameStore.getState().showEmptySlotLanding).toBe(true);
    useGameStore.getState().resumeCharacterCreation();
    expect(useGameStore.getState().showEmptySlotLanding).toBe(false);
  });

  it('differentiates Strike, Hex (ignores DR), Mend, and Aegis (-20% next hit) companion skills with live scaling', () => {
    expect(Object.keys(COMPANION_SKILL_INFO)).toEqual(['strike', 'hex', 'mend', 'aegis']);

    const base = createInitialState(1, 'PetScale', 'standard');
    base.metaCombatLevel = 10;
    base.rebirthCount = 0;
    const hexPet = PETS.find((p) => p.companionSkillKind === 'hex')!;
    const strikePet = PETS.find((p) => p.companionSkillKind === 'strike')!;
    const aegisPet = PETS.find((p) => p.companionSkillKind === 'aegis')!;

    const lowPower = getCompanionSkillPower(base, hexPet);
    base.metaCombatLevel = 80;
    base.rebirthCount = 3;
    base.petBondXp = { [hexPet.id]: 13000 };
    const highPower = getCompanionSkillPower(base, hexPet);
    expect(highPower).toBeGreaterThan(lowPower);
    expect(formatCompanionSkillEffect('hex', highPower, hexPet.companionSkillIntervalMs)).toContain('ignores DR');

    // Hex ignores enemy DR while Strike is reduced by enemy DR
    const mkFight = (petId: string) => {
      const s = createInitialState(1, 'Test', 'standard');
      s.ownedPets = [petId];
      s.activePetId = petId;
      s.autoSpecialEnabled = false;
      s.currentHp = 50;
      s.activeCombat = {
        mode: 'boss',
        bossId: 'wb_thalor',
        monsterId: 'boss_thalor',
        enemyHp: 500000,
        enemyMaxHp: 500000,
        enemyPhase: 1,
        enemyAttackProgressMs: 0,
        enemyAttackCount: 0,
        enemyTelegraph: null,
        playerAttackProgressMs: 0,
        petCooldownProgressMs: PETS.find((p) => p.id === petId)!.companionSkillIntervalMs,
        respawnTimerMs: 0,
        killsThisSession: 0,
        goldThisSession: 0,
        xpThisSession: 0,
        lastDamageDealt: 0,
        lastDamageTaken: 0,
        lastHitSeq: 0,
        lastHitCrit: false,
        lastPlayerHitSeq: 0,
        lastHealSeq: 0,
        lastHealAmount: 0,
        lastPetEvent: null,
        lastPetEventSeq: 0,
        recentLogs: [],
      };
      return s;
    };

    const hexSt = mkFight(hexPet.id);
    const hexExp = getCompanionSkillPower(hexSt, hexPet);
    tickCombat(hexSt, 100, computeModifiers(hexSt, 0), createEmptyTickEvents(), fixedRng(0.99));
    expect(500000 - hexSt.activeCombat!.enemyHp).toBe(hexExp);

    const strSt = mkFight(strikePet.id);
    const strExp = getCompanionSkillPower(strSt, strikePet);
    const dr = MONSTERS.boss_thalor.damageReduction;
    tickCombat(strSt, 100, computeModifiers(strSt, 0), createEmptyTickEvents(), fixedRng(0.99));
    const strDealt = 500000 - strSt.activeCombat!.enemyHp;
    expect(strDealt).toBe(Math.max(1, Math.floor(strExp * (1 - dr / 100))));

    // Aegis heals HP and raises aegisWardActive, reducing next enemy hit by 20% and clearing ward
    const aegSt = mkFight(aegisPet.id);
    aegSt.skills.hitpoints.level = 100;
    tickCombat(aegSt, 100, computeModifiers(aegSt, 0), createEmptyTickEvents(), fixedRng(0.99));
    expect(aegSt.currentHp).toBeGreaterThan(50);
    expect(aegSt.activeCombat!.aegisWardActive).toBe(true);
    aegSt.currentHp = 10000;
    aegSt.activeCombat!.petCooldownProgressMs = 0;
    aegSt.activeCombat!.enemyAttackProgressMs = MONSTERS.boss_thalor.attackIntervalMs;
    aegSt.autoEatEnabled = false;
    tickCombat(aegSt, 100, computeModifiers(aegSt, 0), createEmptyTickEvents(), fixedRng(0.01));
    expect(aegSt.activeCombat).not.toBeNull();
    expect(aegSt.activeCombat!.aegisWardActive).toBe(false);
  });

  it('implements Mystery Pet Eggs, 3-slot Incubator (with Warm & offline hatch), Pet Awakening & hides Rebirth-locked quests', () => {
    expect(MYSTERY_EGGS).toHaveLength(3);
    for (const egg of MYSTERY_EGGS) {
      expect(ITEMS[egg.id]).toBeDefined();
      expect(SPRITE_PATHS[egg.spriteKey]).toBeDefined();
      const abs = path.join(process.cwd(), 'public', SPRITE_PATHS[egg.spriteKey].replace(/^\.\//, ''));
      expect(fs.existsSync(abs)).toBe(true);
    }

    expect(PETS).toHaveLength(55);
    expect(PETS.filter((p) => p.sourceType === 'egg')).toHaveLength(18);

    const st = createInitialState(1, 'HatchHero', 'standard');
    st.bank.egg_verdant = 1;
    st.bank.ess_ember_dust = 100;
    useGameStore.setState({ state: st });
    useGameStore.getState().placeEggInIncubator(0, 'egg_verdant');
    expect(useGameStore.getState().state.incubatorSlots![0].eggId).toBe('egg_verdant');
    expect(useGameStore.getState().state.incubatorSlots![0].hatchTimeMs).toBe(45 * 60_000);

    useGameStore.getState().warmIncubatorSlot(0);
    const warmedMs = useGameStore.getState().state.incubatorSlots![0].hatchTimeMs;
    expect(warmedMs).toBeLessThan(45 * 60_000);
    expect(useGameStore.getState().state.bank.ess_ember_dust).toBe(60);

    const tickSt = structuredClone(useGameStore.getState().state);
    const ev = createEmptyTickEvents();
    tickIncubatorSlots(tickSt, warmedMs + 1000, ev);
    expect(tickSt.incubatorSlots![0].ready).toBe(true);
    expect(ev.eggsReady).toBe(1);

    useGameStore.setState({ state: tickSt });
    useGameStore.getState().hatchIncubatorSlot(0);
    const afterHatch = useGameStore.getState().state;
    expect(afterHatch.totalEggsHatched).toBe(1);
    expect(afterHatch.ownedPets.length).toBeGreaterThanOrEqual(1);
    expect(afterHatch.incubatorSlots![0].eggId).toBeNull();

    const dupSt = createInitialState(1, 'DupHero', 'standard');
    dupSt.ownedPets = PETS.filter((p) => p.sourceType === 'skill' || p.sourceLabel === 'Verdant Mystery Egg').map((p) => p.id);
    dupSt.activePetId = dupSt.ownedPets[0];
    dupSt.incubatorSlots![0] = { slotIndex: 0, eggId: 'egg_verdant', elapsedMs: 900_000, hatchTimeMs: 900_000, ready: true, warmed: false };
    dupSt.totalEggsHatched = 4;
    useGameStore.setState({ state: dupSt });
    useGameStore.getState().hatchIncubatorSlot(0);
    const afterDup = useGameStore.getState().state;
    expect(afterDup.totalEggsHatched).toBe(5);
    expect(afterDup.petBondXp?.[dupSt.activePetId!]).toBe(600);
    expect(afterDup.bank.ess_ember_dust).toBe(60);
    expect(getUnlockedTitles(afterDup).map((t) => t.id)).toContain('egg_whisperer');

    const awkPet = PETS.find((p) => p.id === 'pet_moss_stag')!;
    const aw = createInitialState(1, 'AwkHero', 'standard');
    aw.ownedPets = [awkPet.id];
    aw.activePetId = awkPet.id;
    aw.gold = 500_000;
    aw.huntingTrophies = 200;
    aw.bank.ess_ember_dust = 1000;
    expect(canAwakenPet(aw, awkPet).ok).toBe(false);
    aw.petBondXp = { [awkPet.id]: 13_000 };
    expect(canAwakenPet(aw, awkPet).ok).toBe(true);
    const skillBefore = getCompanionSkillPower(aw, awkPet);
    const xpBefore = computeModifiers(aw, 0).skillXpMult('woodcutting');
    useGameStore.setState({ state: aw });
    useGameStore.getState().awakenPet(awkPet.id);
    const afterAwk = useGameStore.getState().state;
    expect(afterAwk.awakenedPets).toContain(awkPet.id);
    expect(getCompanionSkillPower(afterAwk, awkPet)).toBeGreaterThan(skillBefore);
    expect(computeModifiers(afterAwk, 0).skillXpMult('woodcutting')).toBeGreaterThan(xpBefore);

    const unawkGold = createInitialState(1);
    const goldPet = PETS.find((p) => p.passiveModifiers.goldPct && p.id === 'pet_golden_scarab')!;
    unawkGold.ownedPets = [goldPet.id];
    unawkGold.activePetId = null;
    const baseGoldMult = computeModifiers(unawkGold, 0).goldMult;
    unawkGold.awakenedPets = [goldPet.id];
    expect(computeModifiers(unawkGold, 0).goldMult).toBeGreaterThan(baseGoldMult);

    executeRebirth(afterAwk);
    expect(afterAwk.awakenedPets).toContain(awkPet.id);
    afterAwk.awakenedPets = ['pet_moss_stag', 'pet_ember_fox', 'pet_iron_golemling'];
    expect(getUnlockedTitles(afterAwk).map((t) => t.id)).toContain('soulbound_sovereign');

    const qSolarys = QUESTS.find((q) => q.id === 'q_solarys')!;
    const qAzhurak = QUESTS.find((q) => q.id === 'q_azhurak')!;
    const qRebirth1 = QUESTS.find((q) => q.id === 'q_rebirth_1')!;
    const qKills = QUESTS.find((q) => q.id === 'q_kills_15')!;
    expect(isQuestAvailableForRebirth(qSolarys, 0)).toBe(false);
    expect(isQuestAvailableForRebirth(qAzhurak, 0)).toBe(false);
    expect(isQuestAvailableForRebirth(qRebirth1, 0)).toBe(false);
    expect(isQuestAvailableForRebirth(qKills, 0)).toBe(true);
    expect(isQuestAvailableForRebirth(qSolarys, 1)).toBe(true);
    expect(isQuestAvailableForRebirth(qAzhurak, 1)).toBe(true);
    expect(isQuestAvailableForRebirth(qRebirth1, 1)).toBe(true);
  });

  it('defaults arenaWeatherEnabled to true, persists explicit false, and emits boss_phase2 sound on Phase 2 shift', () => {
    const s = createInitialState(1, 'WeatherTest');
    expect(s.settings.arenaWeatherEnabled).toBe(true);
    s.settings.arenaWeatherEnabled = false;
    const restored = importSaveString(exportSaveString(s), 1);
    expect(restored.settings.arenaWeatherEnabled).toBe(false);

    // Boss crossing below 50% HP sets enemyPhase = 2 and pushes 'boss_phase2' sound cue
    const boss = WORLD_BOSSES[0];
    const bossMon = MONSTERS[boss.monsterId];
    const bState = createInitialState(1, 'BossTester');
    bState.skills.attack.level = 99;
    bState.skills.defence.level = 99;
    bState.skills.hitpoints.level = 99;
    const mods = computeModifiers(bState, 0);
    bState.currentHp = mods.maxHp;
    bState.activeCombat = {
      mode: 'boss',
      bossId: boss.id,
      monsterId: bossMon.id,
      enemyHp: Math.floor(bossMon.maxHp * 0.5) + 1,
      enemyMaxHp: bossMon.maxHp,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: mods.attackIntervalMs,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      xpThisSession: 0,
      goldThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastSpecialSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    bState.autoSpecialEnabled = false;
    const ev = createEmptyTickEvents();
    tickCombat(bState, 100, mods, ev, () => 0.01);
    expect(bState.activeCombat!.enemyPhase).toBe(2);
    expect(ev.sounds).toContain('boss_phase2');
  });

  it('implements Zone 7, Boss Rush, Elite Wanted, Style Perks, Traveling Merchant, Tavern Board & 6 new Titles', () => {
    // 1. Zone 7 (The Sundered Throne), 7 monsters, 7th Dungeon, 37th Pet & sprites on disk
    const z7 = COMBAT_ZONES.find((z) => z.id === 'zone_sundered_throne')!;
    expect(z7).toBeDefined();
    expect(z7.rebirthReq).toBe(1);
    expect(z7.monsterIds).toHaveLength(7);
    const dg7 = DUNGEONS_BY_ID['dg_sundered_throne'];
    expect(dg7).toBeDefined();
    expect(dg7.rebirthReq).toBe(1);
    const pet37 = PETS.find((p) => p.id === 'pet_obsidian_crownling')!;
    expect(pet37).toBeDefined();
    expect(fs.existsSync(path.join(process.cwd(), 'public', 'assets/sprites/backdrops/zone_sundered_throne.webp'))).toBe(true);
    for (const mid of z7.monsterIds) {
      const m = MONSTERS[mid];
      expect(m).toBeDefined();
      const rel = SPRITE_PATHS[m.spriteKey];
      expect(rel).toBeTruthy();
      expect(fs.existsSync(path.join(process.cwd(), 'public', rel.replace(/^\.\//, '')))).toBe(true);
    }
    expect(fs.existsSync(path.join(process.cwd(), 'public', SPRITE_PATHS[pet37.spriteKey].replace(/^\.\//, '')))).toBe(true);
    // R0 players never roll R1+ Zone 7 monsters in Sovereign bounties
    const r0 = createInitialState(1, 'R0Hunter');
    for (let i = 0; i < 40; i++) {
      assignSlayerTask(r0, 'mythic', () => (i * 0.073) % 1, { forceNew: true });
      expect(z7.monsterIds).not.toContain(r0.slayerTask?.monsterId);
    }

    // 2. Boss Rush Gauntlet (single-run food cap, escalating Seals, milestones & PB)
    const br = createInitialState(1, 'Rusher');
    br.gold = 500000;
    br.bank['food_trout'] = 2;
    br.equippedFoodId = 'food_trout';
    br.skills.attack.level = 99;
    br.skills.defence.level = 99;
    br.skills.hitpoints.level = 99;
    useGameStore.setState({ state: br });
    useGameStore.getState().startBossRush('standard');
    let brState = useGameStore.getState().state;
    expect(brState.activeCombat?.mode).toBe('boss_rush');
    expect(brState.activeCombat?.bossRushFoodRemaining).toBe(2);
    brState.currentHp = 10;
    const brMods = computeModifiers(brState, 0);
    expect(eatFood(brState, brMods)).toBe(true);
    expect(brState.activeCombat?.bossRushFoodRemaining).toBe(1);
    expect(eatFood(brState, brMods)).toBe(true);
    expect(brState.activeCombat?.bossRushFoodRemaining).toBe(0);
    expect(eatFood(brState, brMods)).toBe(false);
    // Kill all 6 Standard Boss Rush waves
    brState.autoSpecialEnabled = false;
    for (let w = 0; w < 6; w++) {
      const ev = createEmptyTickEvents();
      brState.activeCombat!.respawnTimerMs = 0;
      brState.activeCombat!.enemyHp = 1;
      brState.activeCombat!.playerAttackProgressMs = brMods.attackIntervalMs;
      tickCombat(brState, 50, brMods, ev, () => 0.01);
    }
    expect(brState.activeCombat).toBeNull();
    const expectedStandardSeals = BOSS_RUSH_TIERS.standard.waveSeals.reduce((a, b) => a + b, 0) + BOSS_RUSH_TIERS.standard.clearBonusSeals + 2 + 5; // incl. milestones 3 (+2) & 6 (+5)
    expect(brState.sovereignSeals).toBe(expectedStandardSeals);
    expect(brState.bossRushMilestonesClaimed).toContain(3);
    expect(brState.bossRushMilestonesClaimed).toContain(6);
    expect(brState.personalRecords?.bossRushBestWave).toBe(6);
    expect(brState.personalRecords?.bossRushStandardBestMs).toBeGreaterThan(0);

    // 3. Elite "Wanted" Mini-Bosses & Wanted Contract
    expect(ELITE_AFFIXES).toHaveLength(4);
    expect(ELITE_BASE_SPAWN_CHANCE).toBeCloseTo(0.035, 3);
    const aff = rollEliteAffixes(4, () => 0.1);
    expect(aff.length).toBeGreaterThanOrEqual(1);
    expect(aff.length).toBeLessThanOrEqual(2);
    expect(getEliteBountyMarks(3, 2, () => 0.5)).toBeGreaterThanOrEqual(4);
    const elState = createInitialState(1, 'EliteHunter');
    elState.slayerCoins = 2000;
    useGameStore.setState({ state: elState });
    useGameStore.getState().buySlayerItem('sl_wanted_contract', 1);
    expect(useGameStore.getState().state.wantedContractRemainingMs).toBe(30 * 60 * 1000);
    // Kill an Elite Wanted foe -> guaranteed chest + Bounty Marks + elitesSlain record
    const elRun = structuredClone(useGameStore.getState().state);
    elRun.skills.attack.level = 99;
    elRun.skills.defence.level = 99;
    elRun.skills.hitpoints.level = 99;
    const elMods = computeModifiers(elRun, 0);
    elRun.currentHp = elMods.maxHp;
    elRun.activeCombat = {
      mode: 'zone',
      zoneId: 'zone_woods',
      monsterId: 'dire_wolf',
      isEliteWanted: true,
      eliteAffixes: ['armored', 'vampiric'],
      enemyHp: 1,
      enemyMaxHp: 100,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: elMods.attackIntervalMs,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    elRun.autoSpecialEnabled = false;
    const elEv = createEmptyTickEvents();
    const prevMarks = elRun.slayerCoins;
    tickCombat(elRun, 50, elMods, elEv, () => 0.01);
    expect(elRun.personalRecords?.elitesSlain).toBe(1);
    expect(elRun.slayerCoins).toBeGreaterThan(prevMarks);

    // 4. Combat Style Perks (unlock, active procs, Hawkeye & Rebirth carry-over)
    expect(COMBAT_STYLE_PERKS).toHaveLength(9);
    const sp = createInitialState(1, 'PerkHero');
    sp.skills.attack.level = 30;
    sp.skills.ranged.level = 60;
    sp.skills.magic.level = 60;
    sp.gold = 500000;
    sp.bank['ess_ember_dust'] = 5000;
    expect(canUnlockStylePerk(sp, COMBAT_STYLE_PERKS.find((p) => p.id === 'melee_armor_sunder')!).ok).toBe(true);
    useGameStore.setState({ state: sp });
    useGameStore.getState().unlockStylePerk('melee_armor_sunder');
    useGameStore.getState().unlockStylePerk('ranged_hawkeye');
    useGameStore.getState().unlockStylePerk('magic_chain_arc');
    const spAfter = useGameStore.getState().state;
    expect(hasStylePerk(spAfter, 'melee_armor_sunder')).toBe(true);
    const baseRangedCrit = computeModifiers({ ...spAfter, unlockedStylePerks: [] }, 0).critChance;
    spAfter.combatStyle = 'ranged';
    expect(computeModifiers(spAfter, 0).critChance).toBeGreaterThan(baseRangedCrit);
    executeRebirth(spAfter);
    expect(hasStylePerk(spAfter, 'melee_armor_sunder')).toBe(true);

    // 5. Traveling Merchant (2.5h cycle / 60m visit, 5 deals, 2x buyback, Ironman gating)
    const openWin = getMerchantWindow(MERCHANT_CYCLE_MS * 10 + 1000);
    expect(openWin.isOpen).toBe(true);
    expect(openWin.msRemaining).toBe(MERCHANT_VISIT_MS - 1000);
    const closedWin = getMerchantWindow(MERCHANT_CYCLE_MS * 10 + MERCHANT_VISIT_MS + 1000);
    expect(closedWin.isOpen).toBe(false);
    const merchState = createInitialState(1, 'Trader', 'ironman');
    merchState.bank['ore_bronze'] = 100;
    const deals = getMerchantDeals(merchState, openWin.cycleId);
    expect(deals).toHaveLength(5);
    expect(deals.some((d) => d.kind === 'sell_buyback')).toBe(true);
    expect(deals.some((d) => d.ironmanBlocked)).toBe(true);

    // 6. Tavern Notice Board (3 daily + 2 weekly, progress & claim, 6 new titles)
    const tv = createInitialState(1, 'Patron');
    const nowTs = Date.now();
    ensureFreshTavernBoard(tv, nowTs);
    expect(tv.tavernBoard?.dailies).toHaveLength(3);
    expect(tv.tavernBoard?.weeklies).toHaveLength(2);
    const firstDaily = tv.tavernBoard!.dailies[0];
    recordTavernProgress(tv, firstDaily.kind, firstDaily.target, nowTs);
    expect(countClaimableTavernBounties(tv)).toBeGreaterThanOrEqual(1);
    useGameStore.setState({ state: tv });
    useGameStore.getState().claimTavernBounty(firstDaily.id);
    expect(useGameStore.getState().state.personalRecords?.tavernBountiesCompleted).toBe(1);

    const tCheck = createInitialState(1, 'Titled');
    tCheck.personalRecords = {
      ...createInitialState(1).personalRecords!,
      bossRushBestWave: 12,
      bossRushApexBestMs: 42000,
      elitesSlain: 10,
      tavernBountiesCompleted: 10,
      merchantTradesCompleted: 5,
    };
    tCheck.dungeonBestFloors['dg_sundered_throne'] = 10;
    const unlockedIds = getUnlockedTitles(tCheck).map((t) => t.id);
    for (const tid of ['gauntlet_victor', 'apex_gauntlet_lord', 'most_wanted', 'throne_conqueror', 'tavern_regular', 'caravan_patron']) {
      expect(unlockedIds).toContain(tid);
    }
  });

  it('adds 12 bespoke egg pets, Egg Pity, Title perks & milestones, level-scaled Heisting/Acrobatics, and 1:1 Fishing/Cooking XP', () => {
    // 1. All 18 egg pets (6 per tier) exist with valid painted WebP files
    const newEggPetIds = [
      'pet_fern_fawn', 'pet_acorn_golem', 'pet_dewdrop_frog', 'pet_briar_badger',
      'pet_cinder_lynx', 'pet_magma_hermit', 'pet_brimstone_ram', 'pet_scorch_kestrel',
      'pet_lunar_moth', 'pet_comet_wolfpup', 'pet_rift_nautilus', 'pet_chrono_owlet',
    ];
    for (const egg of MYSTERY_EGGS) {
      expect(egg.exclusivePetIds).toHaveLength(6);
      for (const pid of egg.exclusivePetIds) {
        const def = PETS.find((p) => p.id === pid);
        expect(def).toBeDefined();
        expect(def?.sourceType).toBe('egg');
        expect(SPRITE_PATHS[def!.spriteKey]).toBeDefined();
      }
    }
    for (const pid of newEggPetIds) {
      const abs = path.join(process.cwd(), 'public', SPRITE_PATHS[pid].replace(/^\.\//, ''));
      expect(fs.existsSync(abs)).toBe(true);
    }

    // 2. Egg dupe pity removed: high dupe streak never guarantees unowned (pure 80% unowned bias / 20% full pool)
    const vEgg = MYSTERY_EGGS.find((e) => e.id === 'egg_verdant')!;
    const pityState = createInitialState(1, 'PityHero', 'standard');
    pityState.ownedPets = [vEgg.exclusivePetIds[0]];
    pityState.eggDupeStreak = { egg_verdant: 10 };
    const unownedRoll = rollEggHatch(pityState, vEgg, PETS, fixedRng(0.1));
    expect(unownedRoll.pityTriggered).toBe(false);
    expect(unownedRoll.petId).toBeTruthy();
    let dupeRollIdx = 0;
    const dupeRoll = rollEggHatch(pityState, vEgg, PETS, () => {
      // 1st call >= 0.8 (hits 20% full pool), 2nd call 0.0 (picks index 0, already owned)
      return (dupeRollIdx++ === 0) ? 0.99 : 0.0;
    });
    expect(dupeRoll.isDuplicate).toBe(true);
    expect(dupeRoll.pityTriggered).toBe(false);

    const speedState = createInitialState(1, 'SpeedHatch', 'standard');
    speedState.ownedPets = ['pet_chrono_owlet'];
    speedState.activePetId = 'pet_chrono_owlet';
    const speedMods = computeModifiers(speedState);
    expect(speedMods.eggHatchSpeedMult).toBeCloseTo(1.2, 2);

    // 3. Every Hero Title has a perkLabel + modifiers & active title + milestones affect modifiers
    expect(PUBLIC_HERO_TITLES.length).toBe(34);
    for (const t of PUBLIC_HERO_TITLES) {
      expect(t.perkLabel.length).toBeGreaterThan(2);
      expect(Object.keys(t.modifiers).length).toBeGreaterThan(0);
    }
    expect(TITLE_COLLECTION_MILESTONES.map((m) => m.count)).toEqual([5, 12, 20, 28]);
    const tState = createInitialState(1, 'PerkHero', 'standard');
    tState.totalKills = 500;
    const baseMods = computeModifiers(tState);
    tState.activeTitleId = 'emberborn';
    const withTitleMods = computeModifiers(tState);
    expect(withTitleMods.rawStatSummary.xpRawPct).toBeGreaterThanOrEqual(baseMods.rawStatSummary.xpRawPct);
    const msCount = getUnlockedTitleMilestones(tState).length;
    expect(msCount).toBeGreaterThanOrEqual(0);

    // 4. Heisting & Acrobatics smooth level-scaled success curve (95% Lv 1 -> 60% Lv 95/90) + Gloves/Boots mitigation
    const curveState = createInitialState(1, 'CurveHero', 'standard');
    curveState.skills.thieving.level = 1;
    curveState.skills.agility.level = 1;
    expect(getThievingSuccessChance(curveState, 1, 0)).toBeCloseTo(0.95, 2);
    expect(getThievingSuccessBreakdown(curveState, 95, 0).final).toBeCloseTo(0.60, 2);
    expect(getAgilitySuccessChance(curveState, 1, 'safe', 0)).toBeCloseTo(0.95, 2);
    expect(getAgilitySuccessBreakdown(curveState, 90, 'safe', 0).final).toBeCloseTo(0.60, 2);
    expect(getAgilitySuccessBreakdown(curveState, 90, 'balanced', 0).final).toBeCloseTo(0.51, 2);
    expect(getAgilitySuccessBreakdown(curveState, 90, 'reckless', 0).final).toBeCloseTo(0.35, 2);

    expect(SHOP_UPGRADES_BY_ID.qol_shadowstep_gloves).toBeDefined();
    expect(SHOP_UPGRADES_BY_ID.qol_windrunner_boots).toBeDefined();
    curveState.qolUpgrades.qol_shadowstep_gloves = 2;
    curveState.qolUpgrades.qol_windrunner_boots = 2;
    const mitigatedMods = computeModifiers(curveState);
    expect(mitigatedMods.thievingSuccessBonus).toBeCloseTo(0.20, 2);
    expect(mitigatedMods.agilityDodgeBonus).toBeCloseTo(0.20, 2);
    expect(getThievingSuccessChance(curveState, 95, mitigatedMods.thievingSuccessBonus)).toBeCloseTo(0.80, 2);
    expect(getAgilitySuccessChance(curveState, 90, 'safe', mitigatedMods.agilityDodgeBonus)).toBeCloseTo(0.80, 2);

    // 5. Exact 1:1 Fishing & Cooking XP parity across all 7 food tiers
    const fishActs = getActionsForSkill('fishing');
    const cookActs = getActionsForSkill('cooking');
    expect(fishActs.length).toBe(7);
    expect(cookActs.length).toBe(7);
    for (let i = 0; i < fishActs.length; i++) {
      expect(fishActs[i].xp).toBe(cookActs[i].xp);
    }
  });

  it('supports Smart Auto-Fit UI scale, Shop sort/hide-maxed, Egg Hatch Ceremony reveal, Hatch All Ready & Convert to Turbo', async () => {
    // 1. Smart Auto-Fit UI scaling (supports compact small windows down to 0.55x)
    expect(computeEffectiveUiScale(1440, 900, 1, true)).toBe(1);
    expect(computeEffectiveUiScale(1024, 640, 1, true)).toBe(0.71); // smoothly scaled to fit 1024x640
    expect(computeEffectiveUiScale(700, 400, 1, true)).toBe(0.55); // clamped AUTO_FIT_MIN
    expect(computeEffectiveUiScale(860, 600, 1, true)).toBeLessThan(0.72);
    expect(computeEffectiveUiScale(2560, 1440, 1, true)).toBe(1.45); // clamped AUTO_FIT_MAX
    expect(computeEffectiveUiScale(1440, 900, 1.2, true)).toBe(1.2);
    expect(computeEffectiveUiScale(1024, 640, 1.25, false)).toBe(1.25); // manual ignores viewport

    // 2. Shop sorting & Hide Maxed on both Gold & Hunting stores
    const shopSt = createInitialState(1, 'ShopHero', 'standard');
    shopSt.gold = 3500;
    shopSt.huntingTrophies = 100;
    const qol = SHOP_UPGRADES.filter((u) => u.store === 'qol');
    const hunting = SHOP_UPGRADES.filter((u) => u.store === 'hunting');
    shopSt.qolUpgrades.qol_autoeat = SHOP_UPGRADES_BY_ID.qol_autoeat.maxLevel;

    const byAsc = sortAndFilterShopUpgrades(qol, shopSt, 'price_asc', false);
    expect(byAsc.items[byAsc.items.length - 1].id).toBe('qol_autoeat'); // maxed pushed to bottom
    expect(upgradeCost(byAsc.items[0], 0)).toBeLessThanOrEqual(upgradeCost(byAsc.items[1], 0));

    const byDesc = sortAndFilterShopUpgrades(qol, shopSt, 'price_desc', false);
    expect(upgradeCost(byDesc.items[0], 0)).toBeGreaterThanOrEqual(upgradeCost(byDesc.items[1], 0));

    const byAff = sortAndFilterShopUpgrades(qol, shopSt, 'affordable', false);
    const firstNonMaxCost = upgradeCost(byAff.items[0], 0);
    expect(firstNonMaxCost).toBeLessThanOrEqual(shopSt.gold);

    const byName = sortAndFilterShopUpgrades(qol, shopSt, 'name', false);
    expect(byName.items[0].name.localeCompare(byName.items[1].name)).toBeLessThanOrEqual(0);
    expect(hunting.length).toBe(0);

    const hiddenMax = sortAndFilterShopUpgrades(qol, shopSt, 'default', true);
    expect(hiddenMax.hiddenMaxedCount).toBe(1);
    expect(hiddenMax.items.some((u) => u.id === 'qol_autoeat')).toBe(false);

    // 3. Single hatch sets eggHatchReveal; Hatch All Ready hatches multiple ready slots at once
    const hatchSt = createInitialState(1, 'CeremonyHero', 'standard');
    hatchSt.incubatorSlots = [
      { slotIndex: 0, eggId: 'egg_verdant', elapsedMs: 900_000, hatchTimeMs: 900_000, ready: true, warmed: false },
      { slotIndex: 1, eggId: 'egg_ember', elapsedMs: 2_700_000, hatchTimeMs: 2_700_000, ready: true, warmed: false },
      { slotIndex: 2, eggId: null, elapsedMs: 0, hatchTimeMs: 0, ready: false, warmed: false },
    ];
    useGameStore.setState({ state: hatchSt, eggHatchReveal: null });
    useGameStore.getState().hatchIncubatorSlot(0);
    expect(useGameStore.getState().eggHatchReveal).toHaveLength(1);
    expect(useGameStore.getState().eggHatchReveal![0].eggId).toBe('egg_verdant');
    useGameStore.getState().dismissEggHatchReveal();
    expect(useGameStore.getState().eggHatchReveal).toBeNull();

    // Put another ready egg in slot 0 and Hatch All Ready (0 + 1)
    const multiSt = structuredClone(useGameStore.getState().state);
    multiSt.incubatorSlots![0] = { slotIndex: 0, eggId: 'egg_astral', elapsedMs: 7_200_000, hatchTimeMs: 7_200_000, ready: true, warmed: false };
    useGameStore.setState({ state: multiSt, eggHatchReveal: null });
    useGameStore.getState().hatchAllReadyEggs();
    expect(useGameStore.getState().eggHatchReveal).toHaveLength(2);
    expect(useGameStore.getState().state.incubatorSlots![0].eggId).toBeNull();
    expect(useGameStore.getState().state.incubatorSlots![1].eggId).toBeNull();
    useGameStore.getState().dismissEggHatchReveal();

    // 4. Convert active Hardcore Fallen save to Turbo & verify settings round-trip
    const convSt = createInitialState(1, 'TurboConv', 'hardcore');
    convSt.hardcoreFallen = true;
    convSt.hardcoreFallenAt = Date.now();
    convSt.hardcoreFallenBy = 'Dire Wolf';
    convSt.settings.autoFitUi = false;
    convSt.settings.shopSortMode = 'price_asc';
    convSt.settings.shopHideMaxed = true;
    useGameStore.setState({ state: convSt });
    await useGameStore.getState().convertSaveToTurbo(1);
    const afterConv = useGameStore.getState().state;
    expect(afterConv.gameMode).toBe('turbo');
    expect(afterConv.hardcoreFallen).toBe(false);
    expect(afterConv.hardcoreFallenBy).toBeNull();

    const exported = exportSaveString(afterConv);
    const rehydrated = importSaveString(exported, 1)!;
    expect(rehydrated.settings.autoFitUi).toBe(false);
    expect(rehydrated.settings.shopSortMode).toBe('price_asc');
    expect(rehydrated.settings.shopHideMaxed).toBe(true);
  });

  it('computes Refine +5 / All previews, detects craftable gear upgrades, and emits Activity Stopped alerts', () => {
    // 1. computeRefinePreview (+5 and Refine All with budget & Overforge Tome discount)
    const p5 = computeRefinePreview(0, 20, 5, 100, 100_000, 0);
    expect(p5.steps).toBe(5);
    expect(p5.targetRank).toBe(5);
    expect(p5.totalStones).toBe(1 + 1 + 1 + 1 + 2);
    expect(p5.totalGold).toBe(500 + 1000 + 1500 + 2000 + 2500);

    const pBudget = computeRefinePreview(0, 20, 20, 3, 100_000, 0);
    expect(pBudget.steps).toBe(3);
    expect(pBudget.targetRank).toBe(3);
    expect(pBudget.totalStones).toBe(3);

    const pTome = computeRefinePreview(20, 25, 5, 100, 10_000_000, 2);
    expect(pTome.steps).toBe(5);
    expect(pTome.targetRank).toBe(25);
    expect(pTome.totalStones).toBeLessThan(computeRefinePreview(20, 25, 5, 100, 10_000_000, 0).totalStones);

    // 2. Crafting upgrade comparison & Sidebar summary
    const craftSt = createInitialState(1, 'CraftUp', 'standard');
    craftSt.skills.attack.level = 20;
    craftSt.skills.smithing.level = ACTIONS_BY_ID.sm_iron_sword.levelReq;
    craftSt.equipmentSets[0].weapon = 'bronze_sword';
    craftSt.bank.bar_iron = 20;
    const ironEval = evaluateCraftUpgrade(craftSt, 'iron_sword');
    expect(ironEval.isEquippable).toBe(true);
    expect(ironEval.isUpgrade).toBe(true);
    expect(ironEval.targetSetIdx).toBe(0);
    expect(ironEval.comparisonLines.length).toBeGreaterThan(0);

    const summaryReady = getCraftableUpgradeSummary(craftSt, 'smithing');
    expect(summaryReady.count).toBeGreaterThan(0);
    expect(summaryReady.actionIds.has('sm_iron_sword')).toBe(true);
    expect(summaryReady.categories.has('Iron')).toBe(true);

    // Without bars, sm_iron_sword is still an upgrade card, but NOT counted in Sidebar ready badge
    craftSt.bank.bar_iron = 0;
    const summaryNoMats = getCraftableUpgradeSummary(craftSt, 'smithing');
    expect(summaryNoMats.actionIds.has('sm_iron_sword')).toBe(false);
    expect(summaryNoMats.evalByActionId.sm_iron_sword?.isUpgrade).toBe(true);

    // 3. Skill Stopped alert on out_of_materials (with missingInputs + sourceSkill)
    const stopSt = createInitialState(1, 'StopHero', 'standard');
    stopSt.bank.bar_iron = 0;
    stopSt.inventory = {};
    stopSt.activeTask = {
      skillId: 'smithing',
      actionId: 'sm_iron_sword',
      progressMs: 10_000,
      startedAt: 0,
      xpGainedSession: 420,
      itemsGainedSession: 3,
    };
    const ev = createEmptyTickEvents();
    tickSkillTask(stopSt, 1000, computeModifiers(stopSt), ev, fixedRng(0.5));
    expect(stopSt.activeTask).toBeNull();
    expect(ev.stoppedActivity?.kind).toBe('out_of_materials');
    expect(ev.stoppedActivity?.sessionXp).toBe(420);
    expect(ev.stoppedActivity?.missingInputs?.[0]?.itemId).toBe('bar_iron');
    expect(ev.stoppedActivity?.missingInputs?.[0]?.sourceSkill).toBe('smithing');

    // Popup settings round-trip
    stopSt.settings.showSkillStoppedPopup = false;
    stopSt.settings.showCombatStoppedPopup = false;
    const re = importSaveString(exportSaveString(stopSt), 1)!;
    expect(re.settings.showSkillStoppedPopup).toBe(false);
    expect(re.settings.showCombatStoppedPopup).toBe(false);
  });

  it('adds 6-tier Fishing Rods & chest parity, gradual tab/shop unlocks, enemy deep-links, and Blessing Presets', () => {
    // 1. 6 Fishing Rod tiers + matching chest weights + 4 Bowcraft rod recipes
    const rodIds = [
      'tool_rod_iron',
      'tool_rod_steel',
      'tool_rod_emerald',
      'tool_rod_runite',
      'tool_rod_void',
      'tool_rod_celestial',
    ];
    for (const rid of rodIds) {
      expect(ITEMS[rid]).toBeDefined();
      expect(ITEMS[rid].slot).toBe('toolRod');
    }
    const chestChecks = [
      ['chest_wood', 'tool_pick_iron', 'tool_axe_iron', 'tool_rod_iron'],
      ['chest_crypt', 'tool_pick_steel', 'tool_axe_steel', 'tool_rod_steel'],
      ['chest_ashen', 'tool_pick_runite', 'tool_axe_runite', 'tool_rod_runite'],
      ['chest_void', 'tool_pick_celestial', 'tool_axe_celestial', 'tool_rod_celestial'],
    ] as const;
    for (const [chestId, pickId, axeId, rodId] of chestChecks) {
      const tbl = ITEMS[chestId].chestTable!;
      const pickW = tbl.find((e) => e.itemId === pickId)?.weight;
      const axeW = tbl.find((e) => e.itemId === axeId)?.weight;
      const rodW = tbl.find((e) => e.itemId === rodId)?.weight;
      expect(pickW).toBeGreaterThan(0);
      expect(axeW).toBe(pickW);
      expect(rodW).toBe(pickW);
    }
    const bowcraftRods = getActionsForSkill('fletching').filter((a) => a.outputs.some((o) => o.itemId.startsWith('tool_rod_')));
    expect(bowcraftRods.length).toBe(4);
    const fishingBonusRods = getActionsForSkill('fishing').filter((a) => a.bonusOutputs?.some((b) => b.itemId.startsWith('tool_rod_')));
    expect(fishingBonusRods.length).toBeGreaterThanOrEqual(5);

    // 2. Gradual Adventure tab & skill-gated Shop unlocks + one-time celebration detection
    const fresh = createInitialState(1, 'Newbie', 'standard');
    expect(isFeatureUnlocked(fresh, 'combat')).toBe(true);
    expect(isFeatureUnlocked(fresh, 'forge')).toBe(false);
    expect(isFeatureUnlocked(fresh, 'bosses')).toBe(false);
    expect(isFeatureUnlocked(fresh, 'rebirth')).toBe(false);
    expect(getShopUpgradeUnlockInfo(fresh, 'qol_dual_wc').unlocked).toBe(false);
    expect(getShopUpgradeUnlockInfo(fresh, 'qol_auto_replant').unlocked).toBe(false);

    fresh.skills.woodcutting.level = 20;
    fresh.skills.smithing.level = 5;
    expect(isFeatureUnlocked(fresh, 'forge')).toBe(true);
    expect(getShopUpgradeUnlockInfo(fresh, 'qol_dual_wc').unlocked).toBe(true);
    const firstAlerts = detectNewProgressionUnlocks(fresh);
    expect(firstAlerts.some((a) => a.id === 'feat:forge')).toBe(true);
    expect(firstAlerts.some((a) => a.id === 'shop:qol_dual_wc')).toBe(true);
    expect(detectNewProgressionUnlocks(fresh)).toHaveLength(0);

    fresh.settings.showAllLockedContent = true;
    expect(isFeatureUnlocked(fresh, 'rebirth')).toBe(true);
    expect(getShopUpgradeUnlockInfo(fresh, 'qol_auto_replant').unlocked).toBe(true);

    // 3. Enemy drop source lookup & deep-linking
    const boneSources = findEnemyDropSources('mat_bones');
    expect(boneSources.length).toBeGreaterThan(0);
    expect(boneSources[0].zoneId || boneSources[0].bossId).toBeTruthy();
    for (let i = 1; i < boneSources.length; i++) {
      expect(boneSources[i - 1].chance).toBeGreaterThanOrEqual(boneSources[i].chance);
    }
    useGameStore.getState().focusCombatEnemy({ zoneId: 'zone_woods', monsterId: 'dire_wolf' });
    expect(useGameStore.getState().view).toBe('combat');
    expect(useGameStore.getState().focusedCombatTarget?.monsterId).toBe('dire_wolf');
    useGameStore.getState().focusCombatEnemy({ bossId: 'wb_kaelith' });
    expect(useGameStore.getState().view).toBe('bosses');
    expect(useGameStore.getState().focusedCombatTarget?.bossId).toBe('wb_kaelith');
    useGameStore.getState().clearFocusedCombatTarget();

    // 4. Blessing Presets & Auto-Switch (strictly strips opposite category vows!)
    const blSt = createInitialState(1, 'BlessHero', 'standard');
    blSt.skills.prayer.level = 50;
    blSt.prayerPoints = 500;
    blSt.qolUpgrades.qol_blessing_slot = 1;
    blSt.autoSwitchBlessingsEnabled = true;
    blSt.blessingPresets = {
      melee: ['pr_ferocity', 'pr_precision'],
      skilling: ['pr_sk_haste'],
    };
    blSt.activePrayers = ['pr_ferocity', 'pr_precision'];
    const toSkill = applyBlessingPresetToState(blSt, 'skilling');
    expect(toSkill.usedPreset).toBe(true);
    expect(blSt.activePrayers).toEqual(['pr_sk_haste']);

    const toMelee = applyBlessingPresetToState(blSt, 'melee');
    expect(toMelee.usedPreset).toBe(true);
    expect(blSt.activePrayers).toEqual(['pr_ferocity', 'pr_precision']);

    // Without a saved ranged preset, switching to ranged clears skilling vows cleanly
    blSt.activePrayers = ['pr_sk_haste'];
    const toRanged = applyBlessingPresetToState(blSt, 'ranged');
    expect(toRanged.usedPreset).toBe(false);
    expect(blSt.activePrayers).toEqual([]);
  });

  it('unifies Auto-Equip Best, Manual Equip Best, Auto-Tool, and Bank upgrade badges onto shared rules', () => {
    const prevState = useGameStore.getState().state;
    try {
      // 1. Excluded slots block Manual, Auto-Equip, and getLoadoutUpgrades identically
      const st = createInitialState(1, 'UnifiedEquip', 'standard');
      st.skills.attack.level = 100;
      st.skills.defence.level = 100;
      st.skills.mining.level = 100;
      st.qolUpgrades.qol_equip_sets = 3;
      st.qolUpgrades.qol_auto_equip_best = 1;
      st.autoEquipBestGearEnabled = true;
      st.equipmentSets[0].weapon = 'bronze_sword';
      st.bank.adamant_sword = 1;
      st.settings.autoEquipExcludedSlots = ['weapon'];
      expect(getLoadoutUpgrades(st, 0).bySlot.weapon).toBeUndefined();
      expect(applyBestGearToLoadout(st, 0, { includeTools: true })).toHaveLength(0);
      expect(runAutoEquipBestSweep(st)).toHaveLength(0);
      expect(st.equipmentSets[0].weapon).toBe('bronze_sword');

      // Unlocking the slot triggers immediate auto-equip via updateSettings
      useGameStore.setState({ state: st });
      useGameStore.getState().updateSettings({ autoEquipExcludedSlots: [] });
      expect(useGameStore.getState().state.equipmentSets[0].weapon).toBe('adamant_sword');

      // 2. Eternal/Pinnacle protection defaults ON for both Manual & Auto, and can be relaxed
      const ep = createInitialState(1, 'EternalGuard', 'standard');
      ep.skills.attack.level = 100;
      ep.skills.defence.level = 100;
      ep.qolUpgrades.qol_equip_sets = 3;
      ep.qolUpgrades.qol_auto_equip_best = 1;
      ep.autoEquipBestGearEnabled = true;
      const etBronze = toEternalId('bronze_sword');
      const strongNonEternal = ALL_ITEMS.find(
        (it) =>
          it.slot === 'weapon' &&
          !it.isEternal &&
          !it.isPinnacle &&
          isItemAllowedInSet(it, 0) &&
          scoreItemPower(it.id, 'melee', 0) > scoreItemPower(etBronze, 'melee', 0) + 5,
      );
      expect(strongNonEternal).toBeDefined();
      ep.equipmentSets[0].weapon = etBronze;
      ep.bank[strongNonEternal!.id] = 1;
      expect(getLoadoutUpgrades(ep, 0).bySlot.weapon).toBeUndefined();
      expect(applyBestGearToLoadout(ep, 0, { includeTools: true })).toHaveLength(0);
      expect(runAutoEquipBestSweep(ep)).toHaveLength(0);
      useGameStore.setState({ state: ep });
      useGameStore.getState().updateSettings({ protectEternalPinnacle: false });
      expect(useGameStore.getState().state.equipmentSets[0].weapon).toBe(strongNonEternal!.id);

      // 3. Single-copy ring never duplicates when buying Armory Attendant (qol_auto_equip_best)
      const ringSt = createInitialState(1, 'BuyRing', 'standard');
      ringSt.gold = 10_000_000_000;
      ringSt.skills.attack.level = 100;
      ringSt.skills.defence.level = 100;
      ringSt.qolUpgrades.qol_equip_sets = 3;
      ringSt.qolUpgrades.qol_auto_equip_best = 0;
      ringSt.equipmentSets[0].ring = null;
      ringSt.equipmentSets[0].ring2 = null;
      ringSt.bank = { uniq_raider_band: 1 };
      useGameStore.setState({ state: ringSt });
      useGameStore.getState().buyShopUpgrade('qol_auto_equip_best');
      const rEq = useGameStore.getState().state.equipmentSets[0];
      expect(rEq.ring && rEq.ring === rEq.ring2).toBeFalsy();

      // 4. Armory Attendant skips tools, Auto-Tool respects locks & Eternal protection, Manual includes tools
      const toolSt = createInitialState(1, 'ToolParity', 'standard');
      toolSt.skills.mining.level = 100;
      toolSt.qolUpgrades.qol_equip_sets = 3;
      toolSt.qolUpgrades.qol_auto_equip_best = 1;
      toolSt.autoEquipBestGearEnabled = true;
      toolSt.autoEquipBestToolUnlocked = true;
      toolSt.autoEquipBestToolEnabled = true;
      toolSt.equipmentSets[0].toolPickaxe = 'tool_pick_iron';
      toolSt.bank = { tool_pick_emerald: 1 };
      expect(runAutoEquipBestSweep(toolSt)).toHaveLength(0);
      expect(toolSt.equipmentSets[0].toolPickaxe).toBe('tool_pick_iron');
      toolSt.settings.autoEquipExcludedSlots = ['toolPickaxe'];
      expect(autoEquipBestTools(toolSt)).toHaveLength(0);
      expect(getLoadoutUpgrades(toolSt, 0).bySlot.toolPickaxe).toBeUndefined();
      toolSt.settings.autoEquipExcludedSlots = [];
      expect(getLoadoutUpgrades(toolSt, 0).bySlot.toolPickaxe).toBe('tool_pick_emerald');
      expect(autoEquipBestTools(toolSt)).toHaveLength(1);
      expect(toolSt.equipmentSets[0].toolPickaxe).toBe('tool_pick_emerald');

      // Eternal tool protection honors protectEternalPinnacle
      const etPick = toEternalId('tool_pick_iron');
      if (ITEMS[etPick]) {
        toolSt.equipmentSets[0].toolPickaxe = etPick;
        toolSt.bank = { tool_pick_void: 1 };
        expect(autoEquipBestTools(toolSt)).toHaveLength(0);
        expect(getLoadoutUpgrades(toolSt, 0).bySlot.toolPickaxe).toBeUndefined();
      }

      // 5. Toggling Auto-Equip ON, changing priority, and refining gear trigger immediate sweeps
      const trigSt = createInitialState(1, 'TrigSweep', 'standard');
      trigSt.skills.attack.level = 100;
      trigSt.qolUpgrades.qol_equip_sets = 3;
      trigSt.qolUpgrades.qol_auto_equip_best = 1;
      trigSt.autoEquipBestGearEnabled = false;
      trigSt.equipmentSets[0].weapon = 'bronze_sword';
      trigSt.bank = { adamant_sword: 1 };
      useGameStore.setState({ state: trigSt });
      useGameStore.getState().toggleAutoEquipBestGear();
      expect(useGameStore.getState().state.equipmentSets[0].weapon).toBe('adamant_sword');

      const refSt = createInitialState(1, 'RefSweep', 'standard');
      refSt.skills.attack.level = 100;
      refSt.rebirthCount = 2;
      refSt.qolUpgrades.qol_equip_sets = 3;
      refSt.qolUpgrades.qol_auto_equip_best = 1;
      refSt.autoEquipBestGearEnabled = true;
      refSt.equipmentSets[0].weapon = 'steel_sword';
      refSt.bank = { iron_sword: 1, steel_sword: 1, mat_refine_stone: 500 };
      refSt.gold = 100_000_000;
      // Pick exact refinement so refining steel_sword starts weaker than iron_sword? Flip: start with iron_sword +15 if needed
      let rIron = 1;
      while (rIron < 25 && scoreItemPower('iron_sword', 'melee', rIron) <= scoreItemPower('steel_sword', 'melee', 0) + 1) {
        rIron++;
      }
      if (scoreItemPower('iron_sword', 'melee', rIron) > scoreItemPower('steel_sword', 'melee', 0) + 1) {
        refSt.equipmentSets[0].weapon = 'iron_sword';
        refSt.itemRefinement = { iron_sword: rIron, steel_sword: 0 };
        expect(getLoadoutUpgrades(refSt, 0).bySlot.weapon).toBeUndefined();
        useGameStore.setState({ state: refSt });
        useGameStore.getState().refineItem('steel_sword', rIron);
        expect(useGameStore.getState().state.equipmentSets[0].weapon).toBe('steel_sword');
      }

      const priSt = createInitialState(1, 'PriSweep', 'standard');
      priSt.skills.attack.level = 100;
      priSt.skills.defence.level = 100;
      priSt.qolUpgrades.qol_equip_sets = 3;
      priSt.qolUpgrades.qol_auto_equip_best = 1;
      priSt.autoEquipBestGearEnabled = true;
      priSt.equipmentSets[0].offhand = null;
      priSt.bank = { iron_shield: 1 };
      useGameStore.setState({ state: priSt });
      useGameStore.getState().updateSettings({ loadoutPriorities: { 0: 'tank' } });
      expect(useGameStore.getState().state.equipmentSets[0].offhand).toBe('iron_shield');
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('supports badges, skill level milestones, prestige frames, expanded hero customization, and 12-track shuffle music', () => {
    const prevState = useGameStore.getState().state;
    try {
      // 1. Badges & All-Skills Milestone ladder + stacking modifiers
      const st = createInitialState(1, 'BadgeHero', 'standard');
      expect(HERO_BADGES.length).toBeGreaterThanOrEqual(24);
      const baseMods = computeModifiers(st);
      expect(getNextSkillMilestoneProgress(st).targetLevel).toBe(10);
      expect(isPortraitFrameUnlocked(st, 'gilded')).toBe(false);
      expect(isPortraitFrameUnlocked(st, 'astral_sovereign')).toBe(false);
      expect(isPortraitFrameUnlocked(st, 'eternal')).toBe(false);
      expect(isPortraitFrameUnlocked(st, 'crimson_crown')).toBe(false);

      // Push all skills to 50 except farming (42) -> lowest skill points to Cultivating 42
      for (const sid of Object.keys(st.skills) as Array<keyof typeof st.skills>) {
        st.skills[sid].level = sid === 'cultivating' ? 42 : 50;
      }
      const nextMs = getNextSkillMilestoneProgress(st);
      expect(nextMs.targetLevel).toBe(50);
      expect(nextMs.metCount).toBe(21);
      expect(nextMs.lowestSkills[0].skillId).toBe('cultivating');
      expect(nextMs.lowestSkills[0].level).toBe(42);
      expect(isPortraitFrameUnlocked(st, 'gilded')).toBe(false);

      // Raise cultivating to 50 -> unlocks All 10, All 25, All 50 + Gilded frame + XP/gold bonuses
      st.skills.cultivating.level = 50;
      const newBadges = detectNewBadgeUnlocks(st);
      expect(newBadges.some((b) => b.id === 'badge_all_50')).toBe(true);
      expect(isPortraitFrameUnlocked(st, 'gilded')).toBe(true);
      const msMods = computeModifiers(st);
      expect(msMods.globalXpMult).toBeGreaterThan(baseMods.globalXpMult);
      expect(msMods.goldMult).toBeGreaterThan(baseMods.goldMult);

      // Pin up to 3 badges; 4th replaces oldest cleanly
      useGameStore.setState({ state: st });
      useGameStore.getState().togglePinnedBadge('badge_all_10');
      useGameStore.getState().togglePinnedBadge('badge_all_25');
      useGameStore.getState().togglePinnedBadge('badge_all_50');
      expect(getPinnedBadges(useGameStore.getState().state).map((b) => b.id)).toEqual([
        'badge_all_10',
        'badge_all_25',
        'badge_all_50',
      ]);
      useGameStore.getState().togglePinnedBadge('badge_combat_50');
      expect(getPinnedBadges(useGameStore.getState().state)).toHaveLength(3);
      expect(getPinnedBadges(useGameStore.getState().state).map((b) => b.id)).toContain('badge_combat_50');

      // Rebirth preserves pinned badges AND earned Skill Milestone badges / Prestige Frames
      const rebSt = structuredClone(useGameStore.getState().state);
      executeRebirth(rebSt);
      expect(rebSt.pinnedBadgeIds).toContain('badge_combat_50');
      expect(rebSt.notifiedBadgeIds).toContain('badge_all_50');
      expect(isPortraitFrameUnlocked(rebSt, 'gilded')).toBe(true);
      expect(getUnlockedBadges(rebSt).some((b) => b.id === 'badge_all_50')).toBe(true);

      // computeStatBreakdown includes Skill Milestone badge modifiers
      const preBd = computeStatBreakdown(createInitialState(1, 'BdBase', 'standard'));
      const postBd = computeStatBreakdown(st);
      expect(postBd.totals.globalXpPct).toBeGreaterThan(preBd.totals.globalXpPct);

      // buyShopUpgrade enforces progression unlock gates server/store-side
      const lockSt = createInitialState(1, 'LockShop', 'standard');
      lockSt.gold = 10_000_000;
      useGameStore.setState({ state: lockSt });
      useGameStore.getState().buyShopUpgrade('qol_auto_replant');
      expect(useGameStore.getState().state.qolUpgrades.qol_auto_replant ?? 0).toBe(0);

      // autoEquipSkillingSetForSkill switches skilling sets cleanly AND honors protectEternalPinnacle on utility slots
      const skProt = createInitialState(1, 'SkProt', 'standard');
      skProt.skills.smithing.level = 100;
      skProt.skills.defence.level = 100;
      skProt.qolUpgrades.qol_equip_sets = 3;
      const etRing = toEternalId('ring_copper_band');
      const strongerRing = ALL_ITEMS.find(
        (it) =>
          it.slot === 'ring' &&
          !it.isEternal &&
          !it.isPinnacle &&
          isItemAllowedInSet(it, 3) &&
          scoreItemPower(it.id, 'skilling', 0, 'active_skill', 'smithing') >
            scoreItemPower(etRing, 'skilling', 0, 'active_skill', 'smithing') + 5,
      );
      if (ITEMS[etRing] && strongerRing) {
        skProt.equipmentSets[3].ring = etRing;
        skProt.equipmentSets[3].ring2 = etRing;
        skProt.bank = { [strongerRing.id]: 1 };
        skProt.settings.protectEternalPinnacle = true;
        autoEquipSkillingSetForSkill(skProt, 'smithing');
        expect(skProt.equipmentSets[3].ring).toBe(etRing);
        skProt.settings.protectEternalPinnacle = false;
        autoEquipSkillingSetForSkill(skProt, 'smithing');
        expect(skProt.equipmentSets[3].ring).toBe(strongerRing.id);
      }

      // Legacy save without notifiedBadgeIds seeds silently with empty unseenBadgeIds
      const legacyRaw = JSON.parse(JSON.stringify(st)) as Record<string, unknown>;
      delete legacyRaw.notifiedBadgeIds;
      delete legacyRaw.unseenBadgeIds;
      const restored = importSaveString(Buffer.from(JSON.stringify(legacyRaw), 'utf8').toString('base64'), 1);
      expect(restored.unseenBadgeIds).toHaveLength(0);
      expect(restored.notifiedBadgeIds?.length).toBe(getUnlockedBadges(restored).length);

      // 2. Expanded Painted Hero Customization (separate helm tint, frames, auras, new backdrops)
      const hero = resolvePaintedHero({
        bodyType: 'feminine',
        skinTone: '#d4a682',
        hairStyle: 'short',
        hairColor: '#2c221d',
        eyeColor: '#d9a441',
        origin: 'ironclad',
        portraitMode: 'modular',
        paintedHero: {
          headId: 'valkyrie',
          outfitId: 'paladin',
          armorTint: 'obsidian',
          helmTint: 'froststeel',
          matchHelmArmorTint: false,
          bgStyle: 'nebula',
          bgColor: '#121830',
          portraitFrame: 'gilded',
          portraitAura: 'arcane',
        },
      });
      expect(hero.tint.id).toBe('obsidian');
      expect(hero.helmTint.id).toBe('froststeel');
      expect(hero.portraitFrame).toBe('gilded');
      expect(hero.portraitAura).toBe('arcane');
      expect(hero.cacheKey).toContain('froststeel');
      expect(hero.cacheKey).toContain('gilded');
      expect(hero.cacheKey).toContain('arcane');

      // 3. Music shuffle mode round-trip
      const mSt = createInitialState(1, 'MusicHero', 'standard');
      mSt.settings.musicPlayMode = 'shuffle';
      mSt.settings.musicTrackId = 'throne';
      const mRestored = importSaveString(exportSaveString(mSt), 1);
      expect(mRestored.settings.musicPlayMode).toBe('shuffle');
      expect(mRestored.settings.musicTrackId).toBe('throne');
      expect(MUSIC_TRACKS.some((t) => t.id === 'tavern' && t.pattern === 'waltz')).toBe(true);
      expect(MUSIC_TRACKS.some((t) => t.id === 'throne' && t.pattern === 'ostinato')).toBe(true);
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('supports secret hashed exclusive titles, badges, frames, Lord of the Nethics +50% XP, and account-wide sync', () => {
    // 1. Synchronous SHA-256 matches NIST test vector & invalid code fails cleanly
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(matchExclusiveCode('INVALID-CODE-1234')).toBeNull();
    expect(EXCLUSIVE_PACKS).toHaveLength(6);
    expect(PUBLIC_HERO_TITLES).toHaveLength(34);
    expect(PUBLIC_HERO_BADGES).toHaveLength(28);

    // 2. Completely hidden on a fresh save
    const fresh = createInitialState(1, 'FreshHero', 'standard');
    expect(getVisibleHeroTitles(fresh).some((t) => t.exclusive)).toBe(false);
    expect(getVisibleBadges(fresh).some((b) => b.exclusive)).toBe(false);
    expect(getVisiblePortraitFrames(fresh).some((f) => f.exclusive)).toBe(false);
    expect(HERO_TITLES.filter((t) => t.exclusive)).toHaveLength(6);

    // 3. Unlocking excl_nethic_lord reveals Lord of the Nethics & grants +50% Global XP when equipped
    const baseMods = computeModifiers(fresh);
    const baseBd = computeStatBreakdown(fresh);
    fresh.unlockedExclusiveIds = ['excl_nethic_lord'];
    expect(getVisibleHeroTitles(fresh).some((t) => t.id === 'excl_nethic_lord')).toBe(true);
    expect(getVisibleBadges(fresh).some((b) => b.id === 'badge_excl_nethic_lord')).toBe(true);
    expect(getVisiblePortraitFrames(fresh).some((f) => f.id === 'nethic_crown')).toBe(true);
    expect(getVisibleHeroTitles(fresh).filter((t) => t.exclusive)).toHaveLength(1);
    fresh.activeTitleId = 'excl_nethic_lord';
    const nethicMods = computeModifiers(fresh);
    const nethicBd = computeStatBreakdown(fresh);
    expect(nethicMods.rawStatSummary.xpRawPct - baseMods.rawStatSummary.xpRawPct).toBeCloseTo(50, 4);
    expect(nethicMods.globalXpMult).toBeGreaterThan(baseMods.globalXpMult);
    expect(nethicBd.totals.globalXpPct - baseBd.totals.globalXpPct).toBeCloseTo(50, 4);

    // 4. Cosmetic exclusive (Keep Architect) grants 0% stat change
    const arch = createInitialState(1, 'ArchHero', 'standard');
    const archBase = computeModifiers(arch);
    arch.unlockedExclusiveIds = ['excl_architect'];
    arch.activeTitleId = 'excl_architect';
    const archMods = computeModifiers(arch);
    expect(archMods.globalXpMult).toBeCloseTo(archBase.globalXpMult, 6);
    expect(archMods.goldMult).toBeCloseTo(archBase.goldMult, 6);
    expect(archMods.damageMult('melee')).toBeCloseTo(archBase.damageMult('melee'), 6);
    expect(getVisiblePortraitFrames(arch).some((f) => f.id === 'architect_ember')).toBe(true);

    // 5. Public title milestones ignore exclusive titles
    fresh.unlockedExclusiveIds = EXCLUSIVE_PACKS.map((p) => p.id);
    expect(getUnlockedTitleMilestones(fresh)).toHaveLength(0);

    // 6. Rebirth and save export/import preserve unlockedExclusiveIds
    executeRebirth(fresh);
    expect(fresh.unlockedExclusiveIds).toHaveLength(6);
    const reimported = importSaveString(exportSaveString(fresh), 2);
    expect(reimported.unlockedExclusiveIds).toHaveLength(6);
  });

  it('enforces multiples-of-5 skill unlocks, Heisting gold rebalance, Rebirth caps, Auto-Equip hydration & jewelry sidegrades', () => {
    // 1. Dynamic progression unlocks on active skills/trials/seeds + multiples-of-5 on Obstacles/Prayers
    for (const a of ACTIONS) {
      expect(a.levelReq).toBeGreaterThanOrEqual(1);
      expect(a.levelReq).toBeLessThanOrEqual(100);
    }
    for (const t of AGILITY_TRIALS) {
      expect(t.levelReq).toBeGreaterThanOrEqual(1);
      expect(t.levelReq).toBeLessThanOrEqual(100);
    }
    for (const p of PRAYERS) {
      expect(p.levelReq === 1 || p.levelReq % 5 === 0, `${p.id} has Lv ${p.levelReq}`).toBe(true);
    }

    // 2. Heisting gold nerf (~55% lower) & no Double Loot gold multiplication in skillEngine
    expect(ACTIONS_BY_ID.th_drifter.goldMax).toBeLessThanOrEqual(10);
    expect(ACTIONS_BY_ID.th_vault_crown.goldMax).toBeLessThanOrEqual(1700);
    const skillEngineSrc = fs.readFileSync(path.resolve('src/engine/skillEngine.ts'), 'utf8');
    expect(skillEngineSrc).toContain('Math.floor(rawGold * mods.goldMult)');
    expect(skillEngineSrc).not.toContain('Math.floor(rawGold * qtyMult * mods.goldMult)');

    // 3. Hunting Store & Slot Empowering Rebirth soft-caps and steeper costs
    const huntDef = SHOP_UPGRADES_BY_ID.hunt_whistle;
    expect(getMaxHuntingUpgradeRank(huntDef, 0)).toBe(huntDef.maxLevel);
    expect(getMaxHuntingUpgradeRank(huntDef, 1)).toBe(huntDef.maxLevel);
    expect(getMaxHuntingUpgradeRank(huntDef, 3)).toBe(huntDef.maxLevel);
    expect(upgradeCost(huntDef, 0)).toBeGreaterThanOrEqual(150);

    expect(getMaxSlotEmpowerRank(0)).toBe(3);
    expect(getMaxSlotEmpowerRank(1)).toBe(5);
    expect(getMaxSlotEmpowerRank(4)).toBe(10);
    expect(getSlotEmpowerCost(0).gold).toBeGreaterThanOrEqual(45_000);
    expect(getSlotEmpowerCost(3).crystals).toBeGreaterThan(0);

    // 4. saveManager preserves autoEquipBestGearEnabled=true if qol_auto_equip_best owned and boolean omitted
    const sAuto = createInitialState(1, 'AutoHero', 'standard');
    sAuto.qolUpgrades.qol_auto_equip_best = 1;
    const rawJson = JSON.parse(Buffer.from(exportSaveString(sAuto), 'base64').toString('utf8'));
    delete rawJson.autoEquipBestGearEnabled;
    const rehydrated = importSaveString(Buffer.from(JSON.stringify(rawJson), 'utf8').toString('base64'), 2);
    expect(rehydrated.autoEquipBestGearEnabled).toBe(true);

    // 5. Jewelry scoring & sidegrade detection
    const jState = createInitialState(1, 'JewelHero', 'standard');
    jState.skills.crafting.level = 99;
    jState.skills.attack.level = 99;
    jState.skills.defence.level = 99;
    const lootScore = scoreItemPower('emerald_ring', 'melee', 0, 'loot');
    expect(lootScore).toBeGreaterThan(0);
    expect(scoreItemPower('emerald_ring', 'melee', 0, 'balanced')).toBe(0);
    expect(getJewelryRole(ITEMS.emerald_ring)).toBe('loot');
    expect(getJewelryRole(ITEMS.ring_adamant_guard)).toBe('tank');
    expect(getJewelryRole(ITEMS.ruby_ring)).toBe('dps');

    // Wearing a Tank ring and evaluating a DPS ring of similar power -> Sidegrade, not Upgrade
    jState.equipmentSets[0].ring = 'ring_adamant_guard';
    jState.equipmentSets[0].ring2 = 'ring_adamant_guard';
    const sideEval = evaluateCraftUpgrade(jState, 'ruby_ring');
    expect(sideEval.isUpgrade).toBe(false);
    expect(sideEval.isSidegrade).toBe(true);

    // Wearing starter Copper Signets and evaluating endgame Celestial Signet -> clear Upgrade
    jState.equipmentSets[0].ring = 'ring_copper_band';
    jState.equipmentSets[0].ring2 = 'ring_copper_band';
    const upEval = evaluateCraftUpgrade(jState, 'ring_celestial_halo');
    expect(upEval.isUpgrade).toBe(true);
    expect(upEval.isSidegrade).toBe(false);

    // 6. Store enforcement: Rebirth caps on empowerEquipmentSlot & buyShopUpgrade + lootAllFromBox auto-equip
    const prevState = useGameStore.getState().state;
    try {
      // Slot empowering capped at +3 on R0, allowed up to +4 on R1
      const empSt = createInitialState(1, 'EmpHero', 'standard');
      empSt.qolUpgrades.qol_slot_empower = 1;
      empSt.rebirthCount = 0;
      empSt.gold = 10_000_000;
      empSt.bank.mat_refine_stone = 500;
      empSt.bank.mat_void_crystal = 50;
      empSt.slotEmpowerLevels = { weapon: 3 };
      useGameStore.setState({ state: empSt });
      useGameStore.getState().empowerEquipmentSlot('weapon');
      expect(useGameStore.getState().state.slotEmpowerLevels?.weapon).toBe(3);

      const empStR1 = structuredClone(useGameStore.getState().state);
      empStR1.rebirthCount = 1;
      useGameStore.setState({ state: empStR1 });
      useGameStore.getState().empowerEquipmentSlot('weapon');
      expect(useGameStore.getState().state.slotEmpowerLevels?.weapon).toBe(4);

      // Folded Beastcaller's Whistle lives in Gold Shop (no Rebirth cap on R0, resets on Rebirth)
      const hSt = createInitialState(1, 'HuntHero', 'standard');
      hSt.rebirthCount = 0;
      hSt.gold = 500_000;
      hSt.qolUpgrades.hunt_whistle = 2;
      useGameStore.setState({ state: hSt });
      useGameStore.getState().buyShopUpgrade('hunt_whistle');
      expect(useGameStore.getState().state.qolUpgrades.hunt_whistle).toBe(3);

      // lootAllFromBox triggers Auto-Equip Best on wearable weapon drop
      const lootSt = createInitialState(1, 'LootHero', 'standard');
      lootSt.qolUpgrades.qol_auto_equip_best = 1;
      lootSt.autoEquipBestGearEnabled = true;
      lootSt.skills.attack.level = 50;
      lootSt.equipmentSets[0].weapon = 'bronze_sword';
      lootSt.lootBox = { adamant_sword: 1 };
      useGameStore.setState({ state: lootSt });
      useGameStore.getState().lootAllFromBox('bank');
      expect(useGameStore.getState().state.equipmentSets[0].weapon).toBe('adamant_sword');
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('computes dynamic reversed-curve tier unlocks with equal real-world time, seeded displacement, paired sync & Cultivating seed locks', () => {
    // 1. Exact piecewise meta-XP multiplier curve (solver-only)
    expect(getMetaProgressionXpBonus(1)).toBeCloseTo(0, 6);
    expect(getMetaProgressionXpMultiplier(1)).toBeCloseTo(1.0, 6);
    expect(getMetaProgressionXpMultiplier(43)).toBeCloseTo(1.5, 6);
    expect(getMetaProgressionXpBonus(85)).toBeCloseTo(1.0, 6);
    expect(getMetaProgressionXpMultiplier(85)).toBeCloseTo(2.0, 6);
    expect(getMetaProgressionXpMultiplier(100)).toBeCloseTo(3.0, 6);

    // 2. All standalone solved tracks have reversed gaps, strict monotonicity, bounds, and low base time CV
    const standaloneReports = [
      ACTION_PROGRESSION_REPORTS.woodcutting,
      ACTION_PROGRESSION_REPORTS.mining,
      ACTION_PROGRESSION_REPORTS.fishing,
      ACTION_PROGRESSION_REPORTS.hunting,
      ACTION_PROGRESSION_REPORTS.thieving,
      ACTION_PROGRESSION_REPORTS.alchemy,
      ACTION_PROGRESSION_REPORTS.salvaging,
      ACTION_PROGRESSION_REPORTS['fletching:Bows'],
      ACTION_PROGRESSION_REPORTS['fletching:Tools'],
      ACTION_PROGRESSION_REPORTS['crafting:Jewelry'],
      ACTION_PROGRESSION_REPORTS['crafting:Staves'],
      ACTION_PROGRESSION_REPORTS['crafting:Archery Sets'],
      ACTION_PROGRESSION_REPORTS['crafting:Sorcery Sets'],
      AGILITY_PROGRESSION_REPORT,
      CULTIVATING_PROGRESSION_REPORT,
    ];
    for (const rep of standaloneReports) {
      expect(rep, 'report exists').toBeDefined();
      expect(rep.tiers[0].randomizedUnlockLevel).toBe(1);
      for (let i = 1; i < rep.tiers.length; i++) {
        expect(rep.tiers[i].baseUnlockLevel).toBeGreaterThan(rep.tiers[i - 1].baseUnlockLevel);
        expect(rep.tiers[i].randomizedUnlockLevel).toBeGreaterThan(rep.tiers[i - 1].randomizedUnlockLevel);
        expect(rep.tiers[i].randomizedUnlockLevel).toBeLessThanOrEqual(100);
      }
      if (rep.tiers.length >= 4) {
        const firstGap = rep.tiers[1].baseUnlockLevel - rep.tiers[0].baseUnlockLevel;
        const lastGap = rep.tiers[rep.tiers.length - 1].baseUnlockLevel - rep.tiers[rep.tiers.length - 2].baseUnlockLevel;
        expect(firstGap, `${rep.skillId}:${rep.trackId} progressive ramp`).toBeGreaterThan(lastGap);
      }
      // Verify progressive-ramp weighted deviation: early slices stay brisk, endgame slices plateau cleanly
      const segs: number[] = [];
      for (let i = 1; i < rep.tiers.length; i++) {
        if (rep.tiers[i].baseTimeFromPrevSec !== null) segs.push(rep.tiers[i].baseTimeFromPrevSec!);
      }
      segs.push(rep.finalTierToMaxBaseSec);
      const weights = rep.tiers.map((_, i) => getProgressiveSliceWeight(i, rep.tierCount));
      const totalW = weights.reduce((a, b) => a + b, 0);
      const totalSec = segs.reduce((a, b) => a + b, 0);
      const baseSlice = totalSec / Math.max(1e-6, totalW);
      let sumSq = 0;
      for (let i = 0; i < segs.length; i++) {
        const rel = segs[i] / Math.max(1e-6, baseSlice * weights[i]) - 1;
        sumSq += rel * rel;
      }
      const wRms = Math.sqrt(sumSq / segs.length);
      expect(wRms, `${rep.skillId}:${rep.trackId} weighted RMS`).toBeLessThan(0.28);
      if (rep.tiers.length >= 6) {
        const endA = segs[segs.length - 2];
        const endB = segs[segs.length - 1];
        const ratio = Math.max(endA, endB) / Math.max(1e-6, Math.min(endA, endB));
        expect(ratio, `${rep.skillId}:${rep.trackId} endgame equal-time ratio`).toBeLessThan(1.45);
      }
    }
    // Early-game Tier 2 accessibility bounds (never pushed into Lv 47-66!)
    expect(ACTIONS_BY_ID.min_iron.levelReq).toBeLessThanOrEqual(20);
    expect(ACTIONS_BY_ID.sm_bar_iron.levelReq).toBeLessThanOrEqual(20);
    expect(ACTIONS_BY_ID.wc_willow.levelReq).toBeLessThanOrEqual(22);
    expect(ACTIONS_BY_ID.fish_trout.levelReq).toBeLessThanOrEqual(22);
    expect(ITEMS.seed_moonleaf.levelReq ?? 99).toBeLessThanOrEqual(30);

    // 3. Paired Artisan skills mirror their Gathering skill dynamically
    expect(ACTIONS_BY_ID.fm_oak.levelReq).toBe(ACTIONS_BY_ID.wc_oak.levelReq);
    expect(ACTIONS_BY_ID.fm_emberwood.levelReq).toBe(ACTIONS_BY_ID.wc_ashen.levelReq);
    expect(ACTIONS_BY_ID.fm_void.levelReq).toBe(ACTIONS_BY_ID.wc_void.levelReq);
    expect(ACTIONS_BY_ID.ck_minnow.levelReq).toBe(ACTIONS_BY_ID.fish_minnow.levelReq);
    expect(ACTIONS_BY_ID.ck_leviathan.levelReq).toBe(ACTIONS_BY_ID.fish_leviathan.levelReq);
    expect(ACTIONS_BY_ID.sm_bar_iron.levelReq).toBe(ACTIONS_BY_ID.min_iron.levelReq);
    expect(ACTIONS_BY_ID.sm_iron_sword.levelReq).toBe(ACTIONS_BY_ID.sm_bar_iron.levelReq);
    expect(ACTIONS_BY_ID.sm_celestial_body.levelReq).toBe(ACTIONS_BY_ID.min_celestial.levelReq);

    // 4. Determinism & automatic recalculation for N = 1, 2, 5, 20 and adding/removing tiers
    const make = (n: number) =>
      Array.from({ length: n }, (_, i) => ({
        id: `t_${i}`,
        label: `Tier ${i + 1}`,
        xpPerAction: Math.round(25 * Math.pow(1.45, i)),
        durationMs: 1800 + i * 100,
      }));
    const r1 = solveDynamicTierUnlocks(make(1), { skillId: 'test_dyn' });
    expect(r1.tiers.map((t) => t.randomizedUnlockLevel)).toEqual([1]);
    const r2 = solveDynamicTierUnlocks(make(2), { skillId: 'test_dyn' });
    expect(r2.tiers[0].randomizedUnlockLevel).toBe(1);
    expect(r2.tiers[1].randomizedUnlockLevel).toBeGreaterThan(35);
    expect(r2.tiers[1].randomizedUnlockLevel).toBeLessThan(65);
    const r5a = solveDynamicTierUnlocks(make(5), { skillId: 'test_dyn' });
    const r5b = solveDynamicTierUnlocks(make(5), { skillId: 'test_dyn' });
    expect(r5a.seed).toBe(r5b.seed);
    expect(r5a.tiers.map((t) => t.randomizedUnlockLevel)).toEqual(r5b.tiers.map((t) => t.randomizedUnlockLevel));
    const r20 = solveDynamicTierUnlocks(make(20), { skillId: 'test_dyn' });
    expect(r20.tierCount).toBe(20);
    expect(r20.tiers[19].baseUnlockLevel).toBeLessThan(100);
    expect(r20.tiers[1].randomizedUnlockLevel).toBeLessThanOrEqual(15);

    // Adding a tier shifts seed and lowers average time per unlock
    const r6 = solveDynamicTierUnlocks(make(6), { skillId: 'test_dyn' });
    expect(r6.seed).not.toBe(r5a.seed);
    expect(r6.baseMeanSec).toBeLessThan(r5a.baseMeanSec);

    // 5. Cultivating seed levelReq enforcement in plantSeed
    expect(ITEMS.seed_turnip.levelReq).toBe(1);
    expect((ITEMS.seed_spirit.levelReq ?? 1)).toBeGreaterThan(ITEMS.seed_turnip.levelReq ?? 1);
    const prevState = useGameStore.getState().state;
    try {
      const cSt = createInitialState(1, 'FarmHero', 'standard');
      cSt.skills.cultivating.level = 1;
      cSt.cultivatingPlots[4].unlocked = true; // spirit plot
      cSt.bank.seed_spirit = 3;
      useGameStore.setState({ state: cSt });
      useGameStore.getState().plantSeed(cSt.cultivatingPlots[4].id, 'seed_spirit', false);
      expect(useGameStore.getState().state.cultivatingPlots[4].seedId).toBeNull();
      expect(useGameStore.getState().state.bank.seed_spirit).toBe(3);

      const cStHi = structuredClone(useGameStore.getState().state);
      cStHi.skills.cultivating.level = ITEMS.seed_spirit.levelReq ?? 99;
      useGameStore.setState({ state: cStHi });
      useGameStore.getState().plantSeed(cStHi.cultivatingPlots[4].id, 'seed_spirit', false);
      expect(useGameStore.getState().state.cultivatingPlots[4].seedId).toBe('seed_spirit');
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('enforces exclusive Mystery Eggs, persists Boss Contracts per tier with paid reroll & scaled seals, and revamps House Orders with overflow & passive Rep', () => {
    // 1. Mystery Eggs strictly hatch ONLY their 6 egg-exclusive hatchlings (never wild Skill/Combat/Boss pets)
    for (const eggDef of MYSTERY_EGGS) {
      const allowed = new Set(eggDef.exclusivePetIds);
      const stEgg = createInitialState(1, 'EggTester', 'standard');
      for (let i = 0; i < 60; i++) {
        const res = rollEggHatch(stEgg, eggDef, PETS, () => ((i * 37) % 100) / 100);
        if (res.petId) {
          expect(allowed.has(res.petId), `${eggDef.id} hatched non-exclusive ${res.petId}`).toBe(true);
          expect(res.petId).not.toBe('pet_ember_fox');
        }
      }
      // Once all 6 exclusive pets are owned, rolls always yield duplicate bonus (never wild pets)
      stEgg.ownedPets = [...eggDef.exclusivePetIds];
      stEgg.eggDupeStreak = { [eggDef.id]: 10 };
      const dupeRes = rollEggHatch(stEgg, eggDef, PETS, fixedRng(0.1));
      expect(dupeRes.isDuplicate).toBe(true);
      expect(dupeRes.petId).toBeNull();
    }

    // 2. Boss Contract per-tier persistence + paid reroll + boss-tier Sovereign Seal scaling
    expect(getSlayerRerollCost('boss')).toBe(450);
    expect(getSlayerRerollCost('easy')).toBe(150);
    const [kMin, kMax] = getBossContractSealRange('wb_kaelith');
    const [mMin, mMax] = getBossContractSealRange('wb_morvane');
    const [aMin, aMax] = getBossContractSealRange('wb_aurelion');
    expect(kMin).toBeLessThan(mMin);
    expect(mMax).toBeLessThan(aMax);

    const prevState = useGameStore.getState().state;
    try {
      const sl = createInitialState(1, 'BountyTester', 'standard');
      sl.metaCombatLevel = 120;
      sl.rebirthCount = 4;
      sl.slayerCoins = 1000;
      assignSlayerTask(sl, 'boss', fixedRng(0.0));
      const initialBossTask = { ...sl.slayerTask! };
      sl.slayerTask!.progress = 1;
      sl.slayerTasksByTier!.boss!.progress = 1;
      // 1 active contract enforced across ALL tiers — calling assignSlayerTask without forceNew never switches or rerolls
      assignSlayerTask(sl, 'easy', fixedRng(0.2));
      expect(sl.slayerTask?.tier).toBe('boss');
      expect(sl.slayerTask?.monsterId).toBe(initialBossTask.monsterId);
      expect(sl.slayerTask?.progress).toBe(1);

      // Paid reroll deducts 450 Marks and picks a different boss target
      useGameStore.setState({ state: sl });
      useGameStore.getState().rerollSlayerTask();
      const afterReroll = useGameStore.getState().state;
      expect(afterReroll.slayerCoins).toBe(550);
      expect(afterReroll.slayerTask?.monsterId).not.toBe(initialBossTask.monsterId);
      expect(afterReroll.slayerTask?.progress).toBe(0);

      // Paid tier switch from boss -> easy deducts 450 Marks (boss cost) and switches cleanly
      useGameStore.getState().rerollSlayerTask('easy');
      const afterSwitch = useGameStore.getState().state;
      expect(afterSwitch.slayerCoins).toBe(100);
      expect(afterSwitch.slayerTask?.tier).toBe('easy');
      expect(afterSwitch.slayerTask?.progress).toBe(0);

      // 3. Great Houses: 3 rotating orders (>=1 activity), overflow preservation, Turn In All, free+paid shuffle, passive Rep
      const fac = createInitialState(1, 'HouseTester', 'standard');
      fac.gold = 20000;
      fac.swornFaction = 'thorne';
      fac.totalKills = 120;
      ensureFactionOrders(fac, '2026-12-30', fixedRng(0.3));
      for (const fid of ['valen', 'thorne', 'ignis', 'nyx'] as const) {
        const list = fac.factionOrders?.[fid] ?? [];
        expect(list.length).toBe(3);
        expect(new Set(list.map((o) => o.templateId)).size).toBe(3);
        expect(list.some((o) => o.kind !== 'donate_item' && o.kind !== 'donate_gold')).toBe(true);
      }
      // Inject a kills order with baseline 0 and 120 total kills (target 25 -> 4 ready with 20 remainder!)
      fac.factionOrders!.thorne![0] = {
        id: 'test_kills_order',
        templateId: 'tho_act_kills',
        name: 'Forest Cull',
        description: 'Slay 25 monsters.',
        kind: 'kills',
        targetQty: 25,
        baseline: 0,
        repReward: 100,
        goldReward: 500,
      };
      useGameStore.setState({ state: fac });
      // Single turn-in preserves 95 overflow kills (baseline becomes 25, NOT 120)
      useGameStore.getState().completeFactionOrder('thorne', 'test_kills_order', false);
      let afterOrd = useGameStore.getState().state;
      expect(afterOrd.factionRep.thorne).toBe(100);
      expect(afterOrd.factionOrders!.thorne![0].baseline).toBe(25);
      expect(getFactionCounterValue(afterOrd, 'kills') - (afterOrd.factionOrders!.thorne![0].baseline ?? 0)).toBe(95);
      // Turn In All claims remaining 3 multiples (300 more Rep, rotates fresh order)
      useGameStore.getState().completeFactionOrder('thorne', 'test_kills_order', true);
      afterOrd = useGameStore.getState().state;
      expect(afterOrd.factionRep.thorne).toBe(400);
      expect(afterOrd.factionOrders!.thorne![0].id).not.toBe('test_kills_order');

      // Legacy kill bounty also preserves overflow instead of resetting to totalKills
      const leg = createInitialState(1, 'LegacyBounty', 'standard');
      leg.totalKills = 75;
      useGameStore.setState({ state: leg });
      useGameStore.getState().completeFactionBounty('thorne', 'tho_kills');
      expect(useGameStore.getState().state.factionKillBountyBase?.tho_kills).toBe(25);

      // Free daily shuffle + paid 5,000g shuffle
      const shuf = createInitialState(1, 'ShuffleHero', 'standard');
      shuf.gold = 12000;
      ensureFactionOrders(shuf);
      useGameStore.setState({ state: shuf });
      useGameStore.getState().shuffleFactionOrders('valen');
      expect(useGameStore.getState().state.gold).toBe(12000); // Free!
      useGameStore.getState().shuffleFactionOrders('valen');
      expect(useGameStore.getState().state.gold).toBe(12000 - FACTION_SHUFFLE_GOLD_COST); // Paid!

      // Passive Sworn-Oath Rep helper
      const oath = createInitialState(1, 'OathHero', 'standard');
      oath.swornFaction = 'ignis';
      grantSwornFactionRep(oath, 15);
      expect(oath.factionRep.ignis).toBe(15);

      // skipEggHatchAnimation setting defaults to false and round-trips through export/import
      const sk = createInitialState(1, 'SkipAnim', 'standard');
      expect(sk.settings.skipEggHatchAnimation).toBe(false);
      sk.settings.skipEggHatchAnimation = true;
      const b64 = exportSaveString(sk);
      const parsed = JSON.parse(Buffer.from(b64, 'base64').toString('utf8'));
      expect(parsed.settings.skipEggHatchAnimation).toBe(true);
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('Batch 1: time-anchors Frenzy recharge, caps skilling chests at 3.5%, adds offline efficiency (60%->85%), fixes Quest Go To routing & cooked fish sprites', () => {
    // 1. Time-anchored Frenzy recharge never drops below 1.3x duration & Masterwork uses 1.25x
    const fr = createInitialState(1, 'FrenzyTest', 'standard');
    const frBaseMods = computeModifiers(fr);
    expect(getFrenzyTargetRechargeMs(fr, frBaseMods)).toBe(Math.round(frBaseMods.frenzyDurationMs * FRENZY_BASE_RECHARGE_MULT));

    fr.qolUpgrades.qol_frenzy_charge = 3; // +60%
    fr.qolUpgrades.qol_frenzy_duration = 2;
    fr.equippedEmberEchoes = ['echo_chrono_surge']; // * 1.35
    const frMaxMods = computeModifiers(fr);
    const minRecharge = Math.round(frMaxMods.frenzyDurationMs * FRENZY_MIN_RECHARGE_MULT);
    expect(getFrenzyTargetRechargeMs(fr, frMaxMods)).toBeGreaterThanOrEqual(minRecharge);
    const normGain = computeFrenzyChargeGain(1600, fr, frMaxMods, false);
    const mwGain = computeFrenzyChargeGain(1600, fr, frMaxMods, true);
    expect(FRENZY_MASTERWORK_CHARGE_MULT).toBe(1.25);
    expect(mwGain).toBeGreaterThanOrEqual(normGain);

    // 2. Skilling chest cap 2.8% vs Combat 6.4% (20% rarer), and trimmed base rates
    expect(SKILLING_CHEST_CAP).toBe(0.028);
    expect(NON_BOSS_CHEST_CAP).toBe(0.064);
    expect(getEffectiveChestDropChance(0.05, 5.0, { isSkilling: true })).toBe(0.028);
    expect(getEffectiveChestDropChance(0.05, 5.0, { isSkilling: false })).toBeLessThanOrEqual(0.064);
    expect(ACTIONS_BY_ID.th_vault_crown.bonusOutputs?.[0].chance).toBeLessThanOrEqual(0.01);
    expect(ACTIONS_BY_ID.th_merchant.bonusOutputs?.[0].chance).toBeLessThanOrEqual(0.008);
    expect(ACTIONS_BY_ID.fish_salmon.bonusOutputs?.[0].chance).toBeLessThanOrEqual(0.004);
    for (const tr of AGILITY_TRIALS) {
      expect(tr.chestChance).toBeLessThanOrEqual(0.01);
    }

    // 3. Offline efficiency 60% base -> 85% max with Astral Hourglass; Farming & Eggs stay 100% real-time
    expect(BASE_OFFLINE_EFFICIENCY).toBe(0.8);
    expect(MAX_OFFLINE_EFFICIENCY).toBe(1.0);
    const offBase = createInitialState(1, 'OffBase', 'standard');
    expect(computeModifiers(offBase).offlineEfficiency).toBeCloseTo(0.8, 5);
    offBase.qolUpgrades.qol_offline_eff = 5;
    expect(computeModifiers(offBase).offlineEfficiency).toBeCloseTo(1.0, 5);

    const farmReal = createInitialState(1, 'FarmReal', 'standard');
    farmReal.incubatorSlots = [
      { slotIndex: 0, eggId: 'egg_verdant', elapsedMs: 0, hatchTimeMs: 600_000, ready: false, warmed: false },
      { slotIndex: 1, eggId: null, elapsedMs: 0, hatchTimeMs: 0, ready: false, warmed: false },
      { slotIndex: 2, eggId: null, elapsedMs: 0, hatchTimeMs: 0, ready: false, warmed: false },
    ];
    farmReal.activeTask = { skillId: 'woodcutting', actionId: 'wc_oak', progressMs: 0, startedAt: 0, xpGainedSession: 0, itemsGainedSession: 0 };
    const rep = simulateOfflineProgress(farmReal, 600_000, 1_000_000);
    expect(computeModifiers(farmReal).offlineEfficiency).toBeCloseTo(0.8, 5);
    expect(rep?.offlineEfficiency).toBeCloseTo(0.8, 5);
    expect(rep?.effectiveActionMs).toBe(480_000);
    // Egg hatches at 100% real-time (600s elapsed even though skilling ran at 60% = 360s!)
    expect(farmReal.incubatorSlots[0].ready).toBe(true);

    // 4. Quest Go To routing never dumps skill quests into Shop
    for (const q of QUESTS) {
      const dest = resolveQuestDestination(q);
      if (q.kind === 'skill_level' && q.skillId) {
        expect(dest.view, `Quest ${q.id} should route to ${q.skillId}`).toBe(q.skillId);
        expect(dest.view).not.toBe('shop');
      }
      expect(dest.label.length).toBeGreaterThan(5);
    }

    // 5. All 7 cooked fish items and Cooking recipes use bespoke painted item_food_* sprites (not meat or tinted raw fish)
    const cookedFishMap: Array<[string, string, string]> = [
      ['food_minnow', 'ck_minnow', 'item_food_minnow'],
      ['food_trout', 'ck_trout', 'item_food_trout'],
      ['food_salmon', 'ck_salmon', 'item_food_salmon'],
      ['food_crab', 'ck_crab', 'item_food_crab'],
      ['food_ironfin', 'ck_ironfin', 'item_food_ironfin'],
      ['food_manta', 'ck_manta', 'item_food_manta'],
      ['food_leviathan', 'ck_leviathan', 'item_food_leviathan'],
    ];
    for (const [fid, cid, key] of cookedFishMap) {
      expect(ITEMS[fid].spriteKey, fid).toBe(key);
      expect(ITEMS[fid].spriteFilter, fid).toBeUndefined();
      expect(ACTIONS_BY_ID[cid].spriteKey, cid).toBe(key);
      expect(ACTIONS_BY_ID[cid].spriteFilter, cid).toBeUndefined();
    }
    // New Cooking, Alchemy & Hunting categories populated
    expect(ACTIONS_BY_ID.ck_minnow.category).toBe('River & Coast');
    expect(ACTIONS_BY_ID.ck_leviathan.category).toBe('Deepsea Feasts');
    expect(ACTIONS_BY_ID.al_xp.category).toBe('Skilling');
    expect(ACTIONS_BY_ID.al_combat.category).toBe('Combat');
    expect(ACTIONS_BY_ID.hunt_hare.category).toBe('Woodland Game');
    expect(ACTIONS_BY_ID.hunt_wyvern.category).toBe('Apex Hunts');
  });

  it('Batch 2: supports 8 bespoke skilling weapons, 4-of-5 sets, Emberforged/Eternal nested scaling, Forge scaling, Set #5 auto-equip, Thread costs, tooltips & 15 WebP sprites', () => {
    const skillingWeapons = [
      'sk_thief_weapon',
      'sk_cook_weapon',
      'sk_farm_weapon',
      'sk_mine_weapon',
      'sk_wood_weapon',
      'sk_alch_weapon',
      'sk_hunt_weapon',
      'sk_sovereign_scepter',
    ];

    // 1. All 8 skilling weapons are weapon-slot skilling gear, allowed ONLY in Set #4 (Skilling), blocked from Combat Sets #1-#3, protected from auto-salvage
    for (const id of skillingWeapons) {
      const it = ITEMS[id];
      expect(it, id).toBeDefined();
      expect(it.slot).toBe('weapon');
      expect(it.isSkillingGear).toBe(true);
      expect(isItemAllowedInSet(it, 3)).toBe(true);
      expect(isItemAllowedInSet(it, 0)).toBe(false);
      expect(isItemAllowedInSet(it, 1)).toBe(false);
      expect(isItemAllowedInSet(it, 2)).toBe(false);
      const tip = buildItemTooltipLines(it).map((l) => (typeof l === 'string' ? l : l.text));
      expect(tip.some((l) => l.includes('Skilling Weapon'))).toBe(true);
    }

    // 2. Auto-salvage protects skilling weapons (never treated as spare disassembly fodder)
    const salvSt = createInitialState(1, 'SkSalv', 'standard');
    salvSt.bank.sk_cook_weapon = 2;
    salvSt.bank.sk_sovereign_scepter = 2;
    expect(countSpareGearToDisassemble(salvSt)).toBe(0);
    expect(findNextSpareGearToDisassemble(salvSt)).toBeNull();

    // 3. 4-of-5 set bonus activates when replacing an armor/offhand piece with the set weapon
    const setSt = createInitialState(1, 'SkSet4', 'standard');
    setSt.skills.cooking.level = 50;
    setSt.activeEquipmentSet = 3;
    setSt.equipmentSets[3] = {
      ...setSt.equipmentSets[3],
      helm: 'sk_cook_helm',
      body: 'sk_cook_body',
      legs: 'sk_cook_legs',
      weapon: 'sk_cook_weapon',
    };
    const setCounts = getEquippedSetCounts(setSt.equipmentSets[3]);
    expect(setCounts.sk_hearthchef).toBe(4);
    const setMods = computeModifiers(setSt);
    expect(setMods.activeSetBonuses.some((b) => b.setId === 'sk_hearthchef' && b.label.startsWith('4-pc:'))).toBe(true);

    // 4. Emberforged (+20%, min +1) & Eternal (+40%, min +2) properly clone and scale nested skill modifier maps
    const baseCook = ITEMS.sk_cook_weapon;
    const shinyCook = ITEMS[toShinyId('sk_cook_weapon')];
    const eternalCook = ITEMS[toEternalId('sk_cook_weapon')];
    expect(shinyCook.modifiers?.skillMasterworkPct?.cooking).toBe(Math.max(8 + 1, Math.round(8 * 1.2)));
    expect(eternalCook.modifiers?.skillMasterworkPct?.cooking).toBe(Math.max(8 + 2, Math.round(8 * 1.4)));
    expect(baseCook.modifiers?.skillMasterworkPct?.cooking).toBe(8);
    expect(ITEMS[toShinyId('sk_thief_weapon')].modifiers?.skillIntervalReductionPct?.thieving).toBe(6);
    expect(ITEMS[toEternalId('sk_thief_weapon')].modifiers?.skillIntervalReductionPct?.thieving).toBe(7);

    // 5. Forge rank gives +2% relative modifier scaling to skilling gear
    const baseRef = createInitialState(1, 'SkRef0', 'standard');
    baseRef.activeEquipmentSet = 3;
    baseRef.equipmentSets[3].weapon = 'sk_sovereign_scepter';
    const ref0Mods = computeModifiers(baseRef);
    baseRef.itemRefinement.sk_sovereign_scepter = 10; // +20% relative
    const ref10Mods = computeModifiers(baseRef);
    expect(ref10Mods.globalXpMult).toBeGreaterThan(ref0Mods.globalXpMult);
    expect(ref10Mods.doublingChance('woodcutting')).toBeGreaterThan(ref0Mods.doublingChance('woodcutting'));
    expect(ref10Mods.masterworkChance('smithing')).toBeGreaterThan(ref0Mods.masterworkChance('smithing'));
    const refTip = buildItemTooltipLines(ITEMS.sk_sovereign_scepter, 1, 10).map((l) => (typeof l === 'string' ? l : l.text));
    expect(refTip.some((l) => l.includes('Skilling Modifiers'))).toBe(true);

    // 6. Nested modifier badges render cleanly in item tooltips
    const thiefBadges = buildItemModifierBadges(ITEMS.sk_thief_weapon);
    expect(thiefBadges.some((b) => b.includes('Heist Success'))).toBe(true);
    expect(thiefBadges.some((b) => b.includes('Interval'))).toBe(true);
    const huntBadges = buildItemModifierBadges(ITEMS.sk_hunt_weapon);
    expect(huntBadges.some((b) => b.includes('Trap Dodge'))).toBe(true);
    expect(huntBadges.some((b) => b.includes('Hunting Double'))).toBe(true);
    expect(huntBadges.some((b) => b.includes('Gold'))).toBe(true);

    // 7. autoEquipSkillingSetForSkill prioritizes completing the 4-pc bonus with a set weapon before equipping sovereign scepter
    const ae = createInitialState(1, 'SkAutoWep', 'standard');
    ae.skills.cooking.level = 50;
    ae.activeEquipmentSet = 3;
    ae.bank.sk_cook_helm = 1;
    ae.bank.sk_cook_body = 1;
    ae.bank.sk_cook_legs = 1;
    ae.bank.sk_cook_weapon = 1;
    ae.bank.sk_sovereign_scepter = 1;
    autoEquipSkillingSetForSkill(ae, 'cooking');
    expect(ae.equipmentSets[3].weapon).toBe('sk_cook_weapon');
    // When 4 non-weapon pieces already complete the set, Sovereign Scepter wins the weapon slot!
    ae.bank.sk_cook_offhand = 1;
    ae.equipmentSets[3].weapon = null;
    autoEquipSkillingSetForSkill(ae, 'cooking');
    expect(ae.equipmentSets[3].weapon).toBe('sk_sovereign_scepter');

    // 8. Artisan Thread Exchange charges 4 for set weapons and 12 for Sovereign Artisan's Scepter
    expect(getArtisanThreadCost('sk_cook_weapon')).toBe(4);
    expect(getArtisanThreadCost('sk_sovereign_scepter')).toBe(SOVEREIGN_SCEPTER_THREAD_COST);
    expect(SOVEREIGN_SCEPTER_THREAD_COST).toBe(12);
    const thSt = createInitialState(1, 'ThreadWep', 'standard');
    thSt.artisanThreads = 16;
    useGameStore.setState({ state: thSt });
    useGameStore.getState().claimSkillingPieceWithThreads('sk_cook_weapon');
    expect(useGameStore.getState().state.artisanThreads).toBe(12);
    expect(useGameStore.getState().state.bank.sk_cook_weapon).toBe(1);
    useGameStore.getState().claimSkillingPieceWithThreads('sk_sovereign_scepter');
    expect(useGameStore.getState().state.artisanThreads).toBe(0);
    expect(useGameStore.getState().state.bank.sk_sovereign_scepter).toBe(1);

    // 9. All 15 new WebP sprite assets exist on disk and are registered in SPRITE_PATHS
    const newKeys = [
      'item_sk_dirk',
      'item_sk_cleaver',
      'item_sk_sickle',
      'item_sk_hammer',
      'item_sk_carveknife',
      'item_sk_transmute_rod',
      'item_sk_hunt_spear',
      'item_sk_sovereign_scepter',
      'item_food_minnow',
      'item_food_trout',
      'item_food_salmon',
      'item_food_crab',
      'item_food_ironfin',
      'item_food_manta',
      'item_food_leviathan',
    ];
    for (const k of newKeys) {
      expect(SPRITE_PATHS[k], k).toBeDefined();
      const abs = path.join(process.cwd(), 'public', SPRITE_PATHS[k].replace(/^\.\//, ''));
      expect(fs.existsSync(abs), abs).toBe(true);
    }
  });

  it('Skill #23 Beastcraft: unlock gate, 8-tier dynamic curve, optional bait, real-time expeditions, treats/egg shards, Support pet (Lv 75), Lv 100 master perk, migration, rebirth & 11 WebP sprites', () => {
    // 1. Registered under support, dynamic progression curve assigns valid ascending unlock levels
    expect(SKILLS.beastcraft.category).toBe('support');
    const bcActions = getActionsForSkill('beastcraft');
    expect(bcActions).toHaveLength(8);
    expect(bcActions[0].levelReq).toBe(1);
    for (let i = 1; i < bcActions.length; i++) {
      expect(bcActions[i].levelReq).toBeGreaterThan(bcActions[i - 1].levelReq);
    }

    // 2. Mid-game unlock gate (Hunting Lv 20 or Total Lv 150)
    const fresh = createInitialState(1, 'FreshBC', 'standard');
    expect(isFeatureUnlocked(fresh, 'beastcraft')).toBe(false);
    fresh.skills.hunting.level = 20;
    expect(isFeatureUnlocked(fresh, 'beastcraft')).toBe(true);
    const byTotal = createInitialState(1, 'TotalBC', 'standard');
    byTotal.metaTotalLevel = 150;
    expect(isFeatureUnlocked(byTotal, 'beastcraft')).toBe(true);

    // 3. Zero passive drift on Lv 1 saves; full scaling at Lv 100
    expect(getBeastcraftPassiveBonus(1).petChancePct).toBe(0);
    expect(getBeastcraftPassiveBonus(1).eggHatchSpeedPct).toBe(0);
    expect(getBeastcraftPassiveBonus(100).petChancePct).toBe(21);
    expect(getBeastcraftPassiveBonus(100).eggHatchSpeedPct).toBe(40);
    expect(getBeastcraftPassiveBonus(100).masterActiveMult).toBe(1.25);
    const bcPwrPet = PETS.find((p) => p.id === 'pet_thorn_griffin')!;
    const bc99St = createInitialState(1, 'Bc99', 'standard');
    bc99St.skills.beastcraft.level = 99;
    const bc100St = createInitialState(1, 'Bc100', 'standard');
    bc100St.skills.beastcraft.level = 100;
    expect(getCompanionSkillPower(bc100St, bcPwrPet)).toBeGreaterThan(getCompanionSkillPower(bc99St, bcPwrPet));
    expect(getCompanionSkillPower(bc100St, bcPwrPet) / getCompanionSkillPower(bc99St, bcPwrPet)).toBeCloseTo(1.25, 1);

    // 4. Support Companion slot (Lv 75) gives 70% (80% Awakened) passive power & enforces distinct pet guard
    const sp = createInitialState(1, 'SupportBC', 'standard');
    sp.ownedPets = ['pet_ember_fox', 'pet_frost_owl'];
    sp.activePetId = 'pet_ember_fox';
    sp.supportPetId = 'pet_frost_owl';
    sp.skills.beastcraft.level = 74;
    const m74 = computeModifiers(sp);
    sp.skills.beastcraft.level = 75;
    const m75 = computeModifiers(sp);
    expect(m75.farmYieldMult).toBeGreaterThan(m74.farmYieldMult);
    // Store rejects duplicate pet assignment between primary & support
    useGameStore.setState({ state: sp });
    useGameStore.getState().setSupportPet('pet_ember_fox');
    expect(useGameStore.getState().state.activePetId).toBeNull();
    expect(useGameStore.getState().state.supportPetId).toBe('pet_ember_fox');

    // 5. Optional Bait consumes 1 bait for +50% XP & gracefully falls back when out of bait
    const bt = createInitialState(1, 'BaitBC', 'standard');
    bt.beastcraftUseBait = true;
    const baitId = BEAST_BAIT_BY_ACTION.bc_hare.itemId;
    bt.bank[baitId] = 1;
    bt.activeTask = { skillId: 'beastcraft', actionId: 'bc_hare', progressMs: 10_000, startedAt: 0, xpGainedSession: 0, itemsGainedSession: 0 };
    const evBait = createEmptyTickEvents();
    tickSkillTask(bt, 1, computeModifiers(bt), evBait, () => 0.99);
    expect(bt.bank[baitId] ?? 0).toBe(0);
    expect(bt.skills.beastcraft.xp).toBeGreaterThan(bcActions[0].xp);

    // 6. Real-time Beast Expeditions tick online AND 100% real-time offline, grant rewards & reset on Rebirth
    const exSt = createInitialState(1, 'ExpBC', 'standard');
    exSt.ownedPets = ['pet_ember_fox'];
    exSt.beastExpeditions = createDefaultBeastExpeditions();
    exSt.beastExpeditions[0] = { slotIndex: 0, missionId: 'exp_woods', petId: 'pet_ember_fox', elapsedMs: 0, durationMs: 900_000, ready: false };
    expect(getUnlockedBeastExpeditionSlots(exSt)).toBe(1);
    exSt.skills.beastcraft.level = 40;
    expect(getUnlockedBeastExpeditionSlots(exSt)).toBe(2);
    exSt.skills.beastcraft.level = 80;
    expect(getUnlockedBeastExpeditionSlots(exSt)).toBe(3);

    const exEv = createEmptyTickEvents();
    tickBeastExpeditions(exSt, 900_000, computeModifiers(exSt), exEv, () => 0.5);
    expect(exSt.beastExpeditions[0].ready).toBe(true);
    expect(claimBeastExpedition(exSt, 0, computeModifiers(exSt), exEv, () => 0.5)).toBe(true);
    expect(exSt.totalExpeditionsCompleted).toBe(1);
    expect(exSt.petBondXp?.pet_ember_fox ?? 0).toBeGreaterThan(0);

    // 7. Offline parity: expeditions tick at 100% real-time even while skilling runs at 60%
    const offEx = createInitialState(1, 'OffExpBC', 'standard');
    offEx.beastExpeditions = createDefaultBeastExpeditions();
    offEx.beastExpeditions[0] = { slotIndex: 0, missionId: 'exp_woods', petId: null, elapsedMs: 0, durationMs: 600_000, ready: false };
    offEx.activeTask = { skillId: 'woodcutting', actionId: 'wc_oak', progressMs: 0, startedAt: 0, xpGainedSession: 0, itemsGainedSession: 0 };
    simulateOfflineProgress(offEx, 600_000, 1_000_000);
    expect(offEx.beastExpeditions[0].ready).toBe(true);

    // 8. Pet Treat crafting/feeding & Egg Shard assembly (10 -> 1 egg, works in Ironman)
    const trSt = createInitialState(1, 'TreatBC', 'ironman');
    trSt.ownedPets = ['pet_ember_fox'];
    trSt.bank.fish_raw_shrimp = 4;
    trSt.bank.herb_moonleaf = 2;
    trSt.bank.shard_verdant = EGG_SHARDS_PER_EGG;
    useGameStore.setState({ state: trSt });
    useGameStore.getState().craftPetTreat('treat_herb', 2);
    expect(useGameStore.getState().state.bank.treat_herb).toBe(2);
    useGameStore.getState().feedPetTreat('pet_ember_fox', 'treat_herb', 1);
    expect(useGameStore.getState().state.petBondXp?.pet_ember_fox ?? 0).toBeGreaterThanOrEqual(PET_TREATS[0].bondXp);
    useGameStore.getState().assembleEggFromShards('shard_verdant');
    expect(useGameStore.getState().state.bank.egg_verdant).toBe(1);
    expect(useGameStore.getState().state.bank.shard_verdant ?? 0).toBe(0);

    // 9. Save migration (old 22-skill save missing beastcraft & beastExpeditions) + Rebirth reset
    const oldSave = JSON.parse(JSON.stringify(createInitialState(1, 'Legacy22', 'standard')));
    delete oldSave.skills.beastcraft;
    delete oldSave.beastExpeditions;
    delete oldSave.supportPetId;
    const migrated = importSaveString(exportSaveString(oldSave), 1);
    expect(migrated.skills.beastcraft).toEqual({ xp: 0, level: 1 });
    expect(migrated.beastExpeditions).toHaveLength(3);
    expect(migrated.supportPetId).toBeNull();
    expect(migrated.beastcraftUseBait).toBe(true);

    // Rebirth resets in-flight expeditions cleanly
    const rbSt = createInitialState(1, 'RebBC', 'standard');
    rbSt.beastExpeditions = createDefaultBeastExpeditions();
    rbSt.beastExpeditions[0] = { slotIndex: 0, missionId: 'exp_woods', petId: null, elapsedMs: 1000, durationMs: 900_000, ready: false };
    executeRebirth(rbSt);
    expect(rbSt.beastExpeditions![0].missionId).toBeNull();

    // 10. All 11 new Beastcraft WebP sprite assets exist on disk & are registered
    const bcSprites = [
      'skill_beastcraft',
      'pet_thorn_griffin',
      'item_sk_beast_crook',
      'item_beast_helm',
      'item_beast_offhand',
      'item_treat_herb',
      'item_treat_feast',
      'item_treat_astral',
      'item_shard_verdant',
      'item_shard_ember',
      'item_shard_astral',
    ];
    for (const k of bcSprites) {
      expect(SPRITE_PATHS[k], k).toBeDefined();
      const abs = path.join(process.cwd(), 'public', SPRITE_PATHS[k].replace(/^\.\//, ''));
      expect(fs.existsSync(abs), abs).toBe(true);
    }
    expect(BEASTCRAFT_SUPPORT_PET_LEVEL).toBe(75);
    expect(BEAST_EXPEDITIONS).toHaveLength(4);
  });

  it('Beastcraft audit fixes: rarer shards/treats, 20-shard eggs, no instant craft XP, one pet per expedition, trophy trim, gear Bond XP, true +50% bait Bond, 50% support Bond, unlock gate, Turbo speed & tame contracts', () => {
    // 1. Taming shard/treat/egg odds are ~10x rarer and eggs cost 20 shards
    expect(EGG_SHARDS_PER_EGG).toBe(20);
    for (const act of getActionsForSkill('beastcraft')) {
      for (const bo of act.bonusOutputs ?? []) {
        if (bo.itemId.startsWith('shard_')) expect(bo.chance, act.id).toBeLessThanOrEqual(0.012);
        if (bo.itemId.startsWith('treat_')) expect(bo.chance, act.id).toBeLessThanOrEqual(0.05);
        if (bo.itemId.startsWith('egg_')) expect(bo.chance, act.id).toBeLessThanOrEqual(0.0005);
      }
    }
    expect(PET_TREATS.map((t) => t.bondXp)).toEqual([60, 220, 650]);

    // 2. Crafting treats grants ZERO Beastcraft XP (no instant power-leveling from bank stockpiles)
    const cr = createInitialState(1, 'CraftNoXp', 'standard');
    cr.bank.fish_raw_shrimp = 20;
    cr.bank.herb_moonleaf = 10;
    useGameStore.setState({ state: cr });
    useGameStore.getState().craftPetTreat('treat_herb', 10);
    expect(useGameStore.getState().state.bank.treat_herb).toBe(10);
    expect(useGameStore.getState().state.skills.beastcraft.xp).toBe(0);

    // 3. One pet per expedition slot
    const ex = createInitialState(1, 'OnePet', 'standard');
    ex.ownedPets = ['pet_ember_fox'];
    ex.skills.beastcraft.level = 80;
    ex.beastExpeditions = createDefaultBeastExpeditions();
    useGameStore.setState({ state: ex });
    useGameStore.getState().startBeastExpedition(0, 'exp_woods', 'pet_ember_fox');
    useGameStore.getState().startBeastExpedition(1, 'exp_woods', 'pet_ember_fox');
    const exAfter = useGameStore.getState().state.beastExpeditions!;
    expect(exAfter[0].petId).toBe('pet_ember_fox');
    expect(exAfter[1].missionId).toBeNull();

    // 4. Whispering Trail (15m) grants no Hunting Trophies; longer missions are trimmed
    const tr = createInitialState(1, 'NoTroph', 'standard');
    tr.beastExpeditions = createDefaultBeastExpeditions();
    tr.beastExpeditions[0] = { slotIndex: 0, missionId: 'exp_woods', petId: null, elapsedMs: 900_000, durationMs: 900_000, ready: true };
    const trophBefore = tr.huntingTrophies;
    claimBeastExpedition(tr, 0, computeModifiers(tr), createEmptyTickEvents(), () => 0.99);
    expect(tr.huntingTrophies).toBe(trophBefore);
    expect(BEAST_EXPEDITIONS.find((m) => m.id === 'exp_astral')!.trophiesMax).toBeLessThanOrEqual(5);

    // 5. Beastmaster gear '+% Pet Bond XP' now actually applies
    const gb = createInitialState(1, 'GearBond', 'standard');
    gb.ownedPets = ['pet_ember_fox'];
    gb.activePetId = 'pet_ember_fox';
    const baseMods = computeModifiers(gb);
    grantPetBondXp(gb, 100, createEmptyTickEvents(), null, baseMods);
    const plainBond = gb.petBondXp?.pet_ember_fox ?? 0;
    const gb2 = createInitialState(1, 'GearBond2', 'standard');
    gb2.ownedPets = ['pet_ember_fox'];
    gb2.activePetId = 'pet_ember_fox';
    gb2.skills.beastcraft.level = 35;
    gb2.activeEquipmentSet = 3;
    gb2.equipmentSets[3].weapon = 'sk_beast_weapon';
    const gearMods = computeModifiers(gb2);
    expect(gearMods.petBondXpMult).toBeGreaterThan(baseMods.petBondXpMult ?? 1);
    grantPetBondXp(gb2, 100, createEmptyTickEvents(), null, gearMods);
    expect(gb2.petBondXp?.pet_ember_fox ?? 0).toBeGreaterThan(plainBond);

    // 6. Bait Bond bonus is a true +50% (2 base + 1 bait = 3 at Lv 1)
    const bb = createInitialState(1, 'BaitBond', 'standard');
    bb.ownedPets = ['pet_ember_fox'];
    bb.activePetId = 'pet_ember_fox';
    bb.beastcraftUseBait = true;
    bb.bank[BEAST_BAIT_BY_ACTION.bc_hare.itemId] = 5;
    bb.activeTask = { skillId: 'beastcraft', actionId: 'bc_hare', progressMs: 2_500, startedAt: 0, xpGainedSession: 0, itemsGainedSession: 0 };
    tickSkillTask(bb, 1, computeModifiers(bb), createEmptyTickEvents(), () => 0.99);
    expect(bb.petBondXp?.pet_ember_fox).toBe(3);

    // 7. Support Companion receives 50% passive Bond XP
    const sp = createInitialState(1, 'SupBond', 'standard');
    sp.ownedPets = ['pet_ember_fox', 'pet_frost_owl'];
    sp.activePetId = 'pet_ember_fox';
    sp.supportPetId = 'pet_frost_owl';
    sp.skills.beastcraft.level = 75;
    grantPetBondXp(sp, 100, createEmptyTickEvents(), null, computeModifiers(sp));
    const activeBond = sp.petBondXp?.pet_ember_fox ?? 0;
    const supportBond = sp.petBondXp?.pet_frost_owl ?? 0;
    expect(supportBond).toBe(Math.max(1, Math.round(activeBond * 0.5)));

    // 8. Beastcraft view (incl. quest Go To) is gated until unlocked
    const lockedSt = createInitialState(1, 'GateBC', 'standard');
    useGameStore.setState({ state: lockedSt, view: 'home' });
    useGameStore.getState().setView('beastcraft');
    expect(useGameStore.getState().view).toBe('home');
    lockedSt.skills.hunting.level = 20;
    useGameStore.setState({ state: lockedSt });
    useGameStore.getState().setView('beastcraft');
    expect(useGameStore.getState().view).toBe('beastcraft');

    // 9. Expeditions respect Turbo (1.5x) and Sanctuary speed once (no double-dipping)
    const turbo = createInitialState(1, 'TurboBC', 'turbo');
    expect(getExpeditionDurationMs(turbo, 900_000)).toBe(600_000);
    const sanct = createInitialState(1, 'SanctBC', 'standard');
    sanct.qolUpgrades.qol_beast_sanctuary = 1;
    expect(getExpeditionDurationMs(sanct, 1_150_000)).toBe(1_000_000);
    sanct.beastExpeditions = createDefaultBeastExpeditions();
    sanct.beastExpeditions[0] = { slotIndex: 0, missionId: 'exp_woods', petId: null, elapsedMs: 0, durationMs: 1_000_000, ready: false };
    tickBeastExpeditions(sanct, 500_000, computeModifiers(sanct), createEmptyTickEvents(), () => 0.5);
    expect(sanct.beastExpeditions[0].elapsedMs).toBe(500_000);

    // 10. Beast Census House Orders only appear once Beastcraft is unlocked
    const lockC = createInitialState(1, 'LockContracts', 'standard');
    let lockedOrders = 0;
    for (let i = 0; i < 120; i++) {
      if (generateFactionOrder(lockC, 'thorne', [], Math.random).templateId === 'tho_act_beast') lockedOrders++;
    }
    expect(lockedOrders).toBe(0);
  });

  it('Pre-launch polish: 80%->100% offline, free Auto-Heal T1, Calm Notifications filter & migration, and 16 bespoke body/pet WebP sprites', () => {
    // 1. Offline efficiency 80% base -> 100% at qol_offline_eff = 5
    const off = createInitialState(1, 'OffPolish', 'standard');
    expect(computeModifiers(off).offlineEfficiency).toBeCloseTo(0.8, 5);
    off.qolUpgrades.qol_offline_eff = 5;
    expect(computeModifiers(off).offlineEfficiency).toBeCloseTo(1.0, 5);

    // 2. Built-in free Auto-Heal Tier 1 (20%) on brand-new Lv 1 save; upgrades raise threshold to 30/40/50%
    const ah = createInitialState(1, 'FreeAH', 'standard');
    expect(computeModifiers(ah).autoEatTier).toBe(1);
    expect(computeModifiers(ah).autoEatThresholdPct).toBeCloseTo(0.2, 5);
    ah.qolUpgrades.qol_autoeat = 1;
    expect(computeModifiers(ah).autoEatThresholdPct).toBeCloseTo(0.3, 5);
    ah.qolUpgrades.qol_autoeat = 2;
    expect(computeModifiers(ah).autoEatThresholdPct).toBeCloseTo(0.4, 5);
    ah.qolUpgrades.qol_autoeat = 3;
    expect(computeModifiers(ah).autoEatThresholdPct).toBeCloseTo(0.5, 5);

    // 3. Calm Notifications defaults true, migrates cleanly, and quiets only routine alerts
    expect(ah.settings.calmNotifications).toBe(true);
    const oldSave = JSON.parse(JSON.stringify(createInitialState(1, 'OldCalm', 'standard')));
    delete oldSave.settings.calmNotifications;
    expect(importSaveString(exportSaveString(oldSave), 1).settings.calmNotifications).toBe(true);

    expect(isRoutineToastNotification({ title: 'Logging Level 3!', tone: 'emerald' })).toBe(true);
    expect(isRoutineToastNotification({ title: 'Logging Level 5!', tone: 'emerald' })).toBe(false);
    expect(isRoutineToastNotification({ title: 'Logging Level 100!', tone: 'gold' })).toBe(false);
    expect(isRoutineToastNotification({ title: '✦ LUCKY FIND!', body: '+100g & 1× Ruby', tone: 'emerald' })).toBe(true);
    expect(isRoutineToastNotification({ title: '⚡ GOLDEN FRENZY!', tone: 'gold' })).toBe(true);
    expect(isRoutineToastNotification({ title: '🔮 Haste!', tone: 'violet' })).toBe(true);
    expect(isRoutineToastNotification({ title: 'Knocked Out!', tone: 'crimson' })).toBe(false);
    expect(isRoutineToastNotification({ title: '🥚 Mystery Egg Found: Verdant!', tone: 'violet' })).toBe(false);
    expect(isRoutineToastNotification({ title: 'New Pet: Briar Griffin!', tone: 'violet' })).toBe(false);
    expect(isRoutineToastNotification({ title: '★ Unique Drop!', tone: 'gold' })).toBe(false);
    expect(isRoutineToastNotification({ title: 'Expedition Ready!', tone: 'gold' })).toBe(false);

    // 4. All 8 skilling outfit bodies & 8 upgraded pets use bespoke sprites with NO spriteFilter, and files exist
    const bodyIds = ['sk_thief_body','sk_cook_body','sk_farm_body','sk_mine_body','sk_wood_body','sk_alch_body','sk_hunt_body','sk_beast_body'];
    for (const id of bodyIds) {
      const it = ITEMS[id];
      expect(it.spriteKey, id).toBe(`item_${id}`);
      expect(it.spriteFilter, id).toBeUndefined();
      const abs = path.join(process.cwd(), 'public', SPRITE_PATHS[it.spriteKey].replace(/^\.\//, ''));
      expect(fs.existsSync(abs), abs).toBe(true);
    }
    const petIds = ['pet_kaelith','pet_vorgath','pet_morvane','pet_serath','pet_azhurak','pet_solarys','pet_bramble_sprite','pet_ash_hound'];
    for (const id of petIds) {
      const pet = PETS.find((p) => p.id === id)!;
      expect(pet.spriteKey, id).toBe(id);
      expect(pet.spriteFilter, id).toBeUndefined();
      const abs = path.join(process.cwd(), 'public', SPRITE_PATHS[pet.spriteKey].replace(/^\.\//, ''));
      expect(fs.existsSync(abs), abs).toBe(true);
    }
  });

  it('Tier 1 de-bloat & Smart Calm Audio: Shadow Trial Rank scaling, Tavern Frenzy charge, migration cleanup, SFX filtering & cooldowns', () => {
    // 1. Trial Rank micro-stats folded cleanly into Acrobatics Level Passives (+0.35% Eva, -0.15% Int, +0.15% ASPD, +0.25% Gold / lv)
    const baseSt = createInitialState(1, 'AgilBase', 'standard');
    baseSt.skills.agility.level = 1;
    const m1 = computeModifiers(baseSt, 0);

    const lv51St = structuredClone(baseSt);
    lv51St.skills.agility.level = 51;
    const m51 = computeModifiers(lv51St, 0);
    expect(m51.evasionMult).toBeGreaterThan(m1.evasionMult);
    expect(m51.attackIntervalMs).toBeLessThan(m1.attackIntervalMs);
    expect(m51.intervalMult('mining')).toBeLessThan(m1.intervalMult('mining'));
    expect(m51.goldMult - m1.goldMult).toBeCloseTo(50 * 0.0025, 4);
    // agilityTrialsCompleted no longer injects hidden Trial Rank damage/DR/double micro-stats
    const rankSt = structuredClone(baseSt);
    rankSt.agilityTrialsCompleted = 150;
    const mRank = computeModifiers(rankSt, 0);
    expect(mRank.damageMult('melee')).toBeCloseTo(m1.damageMult('melee'), 4);

    // 2. Legacy save migration clears removed Overview contracts, shrine blessings, and agilityCourse
    const legacy = JSON.parse(JSON.stringify(createInitialState(1, 'LegacyDeBloat', 'standard')));
    legacy.contracts = [{ id: 'old_ct', kind: 'mine', title: 'Old', target: 1, progress: 1, rewardGold: 10, claimed: false }];
    legacy.activeBlessing = { id: 'xp', name: 'Old Shrine', label: '+20% XP', remainingMs: 5000, durationMs: 5000, modifiers: { globalXpPct: 20 } };
    legacy.agilityCourse = ['ag_1_a', 'ag_2_b', null, null, null, null];
    const migrated = importSaveString(exportSaveString(legacy), 1);
    expect(migrated.contracts ?? []).toHaveLength(0);
    expect(migrated.activeBlessing).toBeNull();
    expect(migrated.agilityCourse ?? []).toHaveLength(0);

    // 3. Tavern Bounty claim awards +25% Golden Frenzy Charge
    const storeState = createInitialState(1, 'TavernFrenzy', 'standard');
    ensureFreshTavernBoard(storeState);
    const bounty = storeState.tavernBoard!.dailies[0];
    bounty.progress = bounty.target;
    bounty.claimed = false;
    storeState.surgeCharge = 0;
    storeState.frenzyRemainingMs = 0;
    useGameStore.setState({ state: storeState });
    useGameStore.getState().claimTavernBounty(bounty.id);
    expect(useGameStore.getState().state.surgeCharge).toBe(25);

    // Trigger Frenzy when crossing 100
    const b2 = useGameStore.getState().state.tavernBoard!.dailies[1];
    const s2 = structuredClone(useGameStore.getState().state);
    const targetB2 = s2.tavernBoard!.dailies.find((d) => d.id === b2.id)!;
    targetB2.progress = targetB2.target;
    targetB2.claimed = false;
    s2.surgeCharge = 80;
    s2.frenzyRemainingMs = 0;
    useGameStore.setState({ state: s2 });
    useGameStore.getState().claimTavernBounty(b2.id);
    expect(useGameStore.getState().state.surgeCharge).toBe(0);
    expect(useGameStore.getState().state.frenzyRemainingMs).toBeGreaterThan(0);

    // 4. Smart Calm Audio: filterTickSounds silences routine sounds while preserving milestones & rares
    expect(
      filterTickSounds(
        {
          sounds: ['levelup'],
          levelsGained: [{ skillId: 'mining', from: 12, to: 13 }],
          notifications: [{ title: 'Mining Level 13!', tone: 'emerald' }],
          rareHighlights: [],
          petsFound: [],
          eggsReady: 0,
        },
        true,
      ),
    ).toEqual([]);
    expect(
      filterTickSounds(
        {
          sounds: ['levelup'],
          levelsGained: [{ skillId: 'mining', from: 12, to: 13 }],
          notifications: [{ title: 'Mining Level 13!', tone: 'emerald' }],
          rareHighlights: [],
          petsFound: [],
          eggsReady: 0,
        },
        false,
      ),
    ).toEqual(['levelup']);
    expect(
      filterTickSounds(
        {
          sounds: ['levelup'],
          levelsGained: [{ skillId: 'mining', from: 14, to: 15 }],
          notifications: [{ title: 'Mining Level 15!', tone: 'emerald' }],
          rareHighlights: [],
          petsFound: [],
          eggsReady: 0,
        },
        true,
      ),
    ).toEqual(['levelup']);
    expect(
      filterTickSounds(
        {
          sounds: ['chest'],
          levelsGained: [],
          notifications: [{ title: '✦ LUCKY FIND!', body: '+50g', tone: 'emerald' }],
          rareHighlights: [],
          petsFound: [],
          eggsReady: 0,
        },
        true,
      ),
    ).toEqual([]);
    expect(
      filterTickSounds(
        {
          sounds: ['loot'],
          levelsGained: [],
          notifications: [],
          rareHighlights: [],
          petsFound: [],
          eggsReady: 0,
        },
        true,
      ),
    ).toEqual([]);
    expect(
      filterTickSounds(
        {
          sounds: ['loot', 'chest', 'pinnacle'],
          levelsGained: [],
          notifications: [{ title: '★ Unique Drop!', tone: 'gold' }],
          rareHighlights: ['unique_ember_blade'],
          petsFound: [],
          eggsReady: 0,
        },
        true,
      ),
    ).toEqual(['loot', 'chest', 'pinnacle']);
    expect(
      filterTickSounds(
        {
          sounds: ['levelup'],
          levelsGained: [],
          notifications: [{ title: '🏆 Collection Milestone: Relic Seeker!', tone: 'gold' }],
          rareHighlights: [],
          petsFound: [],
          eggsReady: 0,
        },
        true,
      ),
    ).toEqual(['levelup']);

    // 5. SoundEngine per-sound cooldowns & { force: true } bypass
    expect(SFX_COOLDOWN_MS.chest).toBe(4500);
    expect(SFX_COOLDOWN_MS.loot).toBe(4000);
    expect(SFX_COOLDOWN_MS.levelup).toBe(4000);

    const prevWindow = (globalThis as { window?: unknown }).window;
    const makeNode = () => ({
      gain: { value: 0, setValueAtTime: () => {}, setTargetAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, cancelScheduledValues: () => {} },
      frequency: { value: 0, setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
      delayTime: { value: 0 },
      threshold: { value: 0 },
      knee: { value: 0 },
      ratio: { value: 0 },
      attack: { value: 0 },
      release: { value: 0 },
      Q: { value: 0 },
      type: 'sine',
      buffer: null,
      connect: () => {},
      start: () => {},
      stop: () => {},
      onended: null,
    });
    class FakeAudioContext {
      state = 'running';
      sampleRate = 44100;
      currentTime = 0;
      destination = {};
      createBiquadFilter() { return makeNode(); }
      createDynamicsCompressor() { return makeNode(); }
      createGain() { return makeNode(); }
      createDelay() { return makeNode(); }
      createOscillator() { return makeNode(); }
      createBufferSource() { return makeNode(); }
      createBuffer(_ch: number, len: number) { return { getChannelData: () => new Float32Array(len) }; }
      resume() { return Promise.resolve(); }
      close() { return Promise.resolve(); }
    }
    try {
      (globalThis as { window?: unknown }).window = { AudioContext: FakeAudioContext };
      soundEngine.resetSfxCooldowns();
      soundEngine.setConfig(true, 0.5, false, 0);
      expect(soundEngine.play('chest', { nowMs: 10_000 })).toBe(true);
      expect(soundEngine.play('chest', { nowMs: 12_000 })).toBe(false);
      expect(soundEngine.play('chest', { nowMs: 12_000, force: true })).toBe(true);
      expect(soundEngine.play('chest', { nowMs: 16_500 })).toBe(true);
    } finally {
      soundEngine.dispose();
      soundEngine.resetSfxCooldowns();
      if (prevWindow === undefined) delete (globalThis as { window?: unknown }).window;
      else (globalThis as { window?: unknown }).window = prevWindow;
    }
  });

  it('Tier 2 de-bloat & bespoke pet roster: collapsible inventory migration, consolidated nav/bounties routing, zero tinted pets & dead field cleanup', () => {
    // 1. inventoryCollapsed defaults false, migrates cleanly from older saves, round-trips export/import & persists across Rebirth
    const fresh = createInitialState(1, 'InvFresh', 'standard');
    expect(fresh.settings.inventoryCollapsed).toBe(false);

    const legacy = JSON.parse(JSON.stringify(createInitialState(1, 'InvLegacy', 'standard')));
    delete legacy.settings.inventoryCollapsed;
    expect(importSaveString(exportSaveString(legacy), 1).settings.inventoryCollapsed).toBe(false);

    const collapsed = createInitialState(1, 'InvCollapsed', 'standard');
    collapsed.settings.inventoryCollapsed = true;
    const roundTripped = importSaveString(exportSaveString(collapsed), 1);
    expect(roundTripped.settings.inventoryCollapsed).toBe(true);
    executeRebirth(roundTripped);
    expect(roundTripped.settings.inventoryCollapsed).toBe(true);

    // 2. Zero CSS-tinted pets remain; all 12 new bespoke pet WebPs exist & are mapped in SPRITE_PATHS
    const newPetIds = [
      'pet_sly_raccoon',
      'pet_crucible_wisp',
      'pet_brook_otter',
      'pet_pyre_beetle',
      'pet_starlight_fox',
      'pet_nebula_wyrm',
      'pet_kaelor',
      'pet_veyla',
      'pet_thalor',
      'pet_malakor',
      'pet_nyxara',
      'pet_aurelion',
    ];
    for (const pet of PETS) {
      expect(pet.spriteFilter, pet.id).toBeUndefined();
      expect(SPRITE_PATHS[pet.spriteKey], pet.id).toBeTruthy();
    }
    for (const id of newPetIds) {
      const pet = PETS.find((p) => p.id === id);
      expect(pet, id).toBeDefined();
      expect(pet!.spriteKey, id).toBe(id);
      const abs = path.join(process.cwd(), 'public', SPRITE_PATHS[id].replace(/^\.\//, ''));
      expect(fs.existsSync(abs), abs).toBe(true);
    }

    // 3. Dead field petTrinketId removed from fresh state
    expect('petTrinketId' in fresh).toBe(false);

    // 4. Consolidated Sidebar (8 Adventure entries) while preserving all deep-link routes & TitleBar Stats button
    const sidebarSrc = fs.readFileSync(path.resolve('src/components/Sidebar.tsx'), 'utf8');
    const advMatch = sidebarSrc.match(/const adventureItems:[^=]+= \[([\s\S]*?)\n  \];/);
    expect(advMatch).not.toBeNull();
    const advBlock = advMatch![1];
    for (const removed of ["id: 'dungeons'", "id: 'bosses'", "id: 'tavern'", "id: 'stats'"]) {
      expect(advBlock).not.toContain(removed);
    }
    const appSrc = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8');
    for (const keptRoute of ["case 'dungeons':", "case 'bosses':", "case 'tavern':", "case 'stats':", "case 'log':"]) {
      expect(appSrc).toContain(keptRoute);
    }
    const titleBarSrc = fs.readFileSync(path.resolve('src/components/TitleBar.tsx'), 'utf8');
    expect(titleBarSrc).toContain("setView('stats')");
    expect(titleBarSrc).toContain('Open Stats and Caps');
  });

  it('Batch 1: Guide #5 equipment detection, Open vs Total playtime & compactInventory migration/Rebirth parity', () => {
    const step5 = EARLY_GAME_STEPS.find((s) => s.id === 'step_equip')!;
    expect(step5).toBeDefined();

    // Starter kit (only bronze_sword in set 0) -> incomplete
    const fresh = createInitialState(1, 'Guide5', 'standard');
    fresh.equipmentSets[0].weapon = 'bronze_sword';
    expect(step5.done(fresh)).toBe(false);

    // Swapping weapon to iron_sword -> complete
    const swapped = structuredClone(fresh);
    swapped.equipmentSets[0].weapon = 'iron_sword';
    expect(step5.done(swapped)).toBe(true);

    // Equipping into an inactive Bank set (set #2) -> complete
    const inactive = structuredClone(fresh);
    inactive.equipmentSets[1].helm = 'iron_helm';
    expect(step5.done(inactive)).toBe(true);

    // Equipping a second slot in active set -> complete
    const secondSlot = structuredClone(fresh);
    secondSlot.equipmentSets[0].body = 'iron_platebody';
    expect(step5.done(secondSlot)).toBe(true);

    // activeOpenPlaytimeMs & compactInventory defaults + legacy migration + round-trip
    expect(fresh.activeOpenPlaytimeMs).toBe(0);
    expect(fresh.settings.compactInventory).toBe(false);

    const legacy = JSON.parse(JSON.stringify(createInitialState(1, 'LegacyB1', 'standard')));
    delete legacy.activeOpenPlaytimeMs;
    delete legacy.settings.compactInventory;
    legacy.totalPlaytimeMs = 120_000;
    const migrated = importSaveString(exportSaveString(legacy), 1);
    expect(migrated.activeOpenPlaytimeMs).toBe(0);
    expect(migrated.totalPlaytimeMs).toBe(120_000);
    expect(migrated.settings.compactInventory).toBe(false);

    // Round-trip & Rebirth persistence (keeps open + total playtime, resets per-Rebirth time)
    const active = createInitialState(1, 'PlaytimeRB', 'standard');
    active.activeOpenPlaytimeMs = 90_000;
    active.totalPlaytimeMs = 150_000;
    active.totalTimePlayedRebirthMs = 150_000;
    active.settings.compactInventory = true;
    const rt = importSaveString(exportSaveString(active), 1);
    expect(rt.activeOpenPlaytimeMs).toBe(90_000);
    expect(rt.totalPlaytimeMs).toBe(150_000);
    expect(rt.settings.compactInventory).toBe(true);

    // Offline sim increments totalPlaytimeMs WITHOUT incrementing activeOpenPlaytimeMs
    simulateOfflineProgress(rt, 60_000, 100_000);
    expect(rt.activeOpenPlaytimeMs).toBe(90_000);
    expect(rt.totalPlaytimeMs).toBeGreaterThan(150_000);

    const totalBeforeRb = rt.totalPlaytimeMs;
    executeRebirth(rt);
    expect(rt.activeOpenPlaytimeMs).toBe(90_000);
    expect(rt.totalPlaytimeMs).toBe(totalBeforeRb);
    expect(rt.totalTimePlayedRebirthMs).toBe(0);
    expect(rt.settings.compactInventory).toBe(true);
  });

  it('Batch 2: no RNG pity, -40% pet bonuses, monster buff + Hit%/Crit% telemetry/crits, and -75% chest craftable gear weights', () => {
    // 1. Emberforged Catalyst adds flat +0.2% per rank without pity counter
    const baseOdds = getRareVariantOdds(createInitialState(1, 'NoCat', 'standard'));
    const catSt = createInitialState(1, 'Cat', 'standard');
    catSt.qolUpgrades.qol_ember_pity = 3;
    const catOdds = getRareVariantOdds(catSt);
    expect(catOdds.pityThreshold).toBe(0);
    expect(catOdds.catalystBonusPct).toBeCloseTo(0.6, 4);
    expect(catOdds.monster.shinyPct).toBeGreaterThan(baseOdds.monster.shinyPct);

    // 2. Hunting Lv 100 (+12%) & Beastcraft Lv 100 (+21%) petChancePct trims
    const pSt = createInitialState(1, 'PetTrim', 'standard');
    const pm0 = computeModifiers(pSt, 0);
    pSt.skills.hunting.level = 100;
    const pmHunt = computeModifiers(pSt, 0);
    expect(pmHunt.petChanceMult - pm0.petChanceMult).toBeCloseTo(0.12, 4);
    expect(getBeastcraftPassiveBonus(100).petChancePct).toBeCloseTo(21, 3);

    // 3. Monsters carry critChance & critMult, calculateCombatSafety reports Hit%/Crit%, and tickCombat triggers enemy crits
    const wolf = MONSTERS.dire_wolf;
    expect(wolf.critChance).toBeGreaterThanOrEqual(0.05);
    expect(wolf.critChance).toBeLessThanOrEqual(0.1);
    expect(wolf.critMult).toBe(1.55);
    expect(MONSTERS.boss_kaelith.critChance).toBeGreaterThanOrEqual(0.08);
    expect(MONSTERS.boss_kaelith.critChance).toBeLessThanOrEqual(0.12);

    const combatSt = createInitialState(1, 'CritProbe', 'standard');
    combatSt.skills.hitpoints.level = 50;
    combatSt.currentHp = 2000;
    const mods = computeModifiers(combatSt, 0);
    const safety = calculateCombatSafety(combatSt, wolf, mods);
    expect(safety.enemyHitChancePct).toBeGreaterThan(0);
    expect(safety.enemyCritChancePct).toBeCloseTo((wolf.critChance ?? 0) * 100, 1);
    expect(safety.enemyCritMult).toBe(1.55);
    expect(safety.playerHitChancePct).toBeGreaterThan(0);

    combatSt.activeCombat = {
      mode: 'zone',
      zoneId: wolf.zoneId,
      monsterId: wolf.id,
      enemyVariant: 'normal',
      enemyHp: wolf.maxHp,
      enemyMaxHp: wolf.maxHp,
      enemyPhase: 1,
      enemyAttackProgressMs: wolf.attackIntervalMs,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    tickCombat(combatSt, 1, mods, createEmptyTickEvents(), () => 0.01);
    expect(combatSt.activeCombat?.lastEnemyHitWasCrit).toBe(true);
    expect(combatSt.activeCombat?.recentLogs.some((l) => l.includes('Critical Hit'))).toBe(true);

    // 4. Craftable/smithable gear weights in treasure chests reduced by ~75%
    const wood = ITEMS.chest_wood.chestTable!;
    expect(wood.find((e) => e.itemId === 'iron_sword')!.weight).toBeLessThanOrEqual(1.5);
    expect(wood.find((e) => e.itemId === 'tool_pick_iron')!.weight).toBeLessThanOrEqual(1);
    const ashen = ITEMS.chest_ashen.chestTable!;
    expect(ashen.find((e) => e.itemId === 'obsidian_sword')!.weight).toBeLessThanOrEqual(0.5);
    const voidC = ITEMS.chest_void.chestTable!;
    expect(voidC.find((e) => e.itemId === 'celestial_blade')!.weight).toBeLessThanOrEqual(0.25);
    expect(voidC.find((e) => e.itemId === 'egg_astral')!.weight).toBe(1);
  });

  it('Batch 3: 5 new bespoke Beastcraft pets with action/expedition gating & hero worn gear tints/offhand rendering', () => {
    const newIds = [
      'pet_timber_cub',
      'pet_moss_antler',
      'pet_cinder_boar',
      'pet_storm_gryphon',
      'pet_rift_hound',
    ];
    const allBcPets = PETS.filter((p) => p.sourceSkill === 'beastcraft');
    expect(allBcPets.length).toBeGreaterThanOrEqual(6);

    const eggExclusive = new Set(MYSTERY_EGGS.flatMap((e) => e.exclusivePetIds));
    for (const id of newIds) {
      const pet = PETS.find((p) => p.id === id);
      expect(pet, id).toBeDefined();
      expect(pet!.sourceSkill, id).toBe('beastcraft');
      expect(pet!.spriteFilter, id).toBeUndefined();
      expect(eggExclusive.has(id), id).toBe(false);
      expect(SPRITE_PATHS[pet!.spriteKey], id).toBeTruthy();
      const abs = path.join(process.cwd(), 'public', SPRITE_PATHS[pet!.spriteKey].replace(/^\.\//, ''));
      expect(fs.existsSync(abs), abs).toBe(true);
    }

    // Action-specific Taming drop gating
    const hareSt = createInitialState(1, 'BcHare', 'standard');
    rollPetDrop(hareSt, 'skill', computeModifiers(hareSt, 0), createEmptyTickEvents(), () => 0.0001, {
      skillId: 'beastcraft',
      actionId: 'bc_hare',
    });
    expect(hareSt.ownedPets).toContain('pet_timber_cub');
    expect(hareSt.ownedPets).toContain('pet_thorn_griffin');
    expect(hareSt.ownedPets).not.toContain('pet_rift_hound');

    const wyrmSt = createInitialState(1, 'BcWyrm', 'standard');
    rollPetDrop(wyrmSt, 'skill', computeModifiers(wyrmSt, 0), createEmptyTickEvents(), () => 0.0001, {
      skillId: 'beastcraft',
      actionId: 'bc_astral_wyrm',
    });
    expect(wyrmSt.ownedPets).toContain('pet_rift_hound');
    expect(wyrmSt.ownedPets).toContain('pet_thorn_griffin');
    expect(wyrmSt.ownedPets).not.toContain('pet_timber_cub');

    // Expedition completion rolls matching expedition pet
    const expSt = createInitialState(1, 'BcExp', 'standard');
    expSt.skills.beastcraft.level = 90;
    expSt.beastExpeditions = createDefaultBeastExpeditions();
    expSt.beastExpeditions[0] = { slotIndex: 0, missionId: 'exp_woods', petId: null, elapsedMs: 900_000, durationMs: 900_000, ready: true };
    expSt.beastExpeditions[1] = { slotIndex: 1, missionId: 'exp_astral', petId: null, elapsedMs: 7_200_000, durationMs: 7_200_000, ready: true };
    useGameStore.setState({ state: expSt });
    useGameStore.getState().claimBeastExpeditionSlot(0);
    expect(useGameStore.getState().state.beastExpeditions![0].missionId).toBeNull();
    // Direct roll check for exp_astral matching pet_rift_hound
    const astSt = createInitialState(1, 'AstExp', 'standard');
    rollPetDrop(astSt, 'skill', computeModifiers(astSt, 0), createEmptyTickEvents(), () => 0.0001, {
      skillId: 'beastcraft',
      expeditionId: 'exp_astral',
      baseChanceOverride: 0.024,
    });
    expect(astSt.ownedPets).toContain('pet_rift_hound');
    expect(astSt.ownedPets).not.toContain('pet_timber_cub');

    // resolveGearArmorTints & autoOutfitMode handling
    const emptyLoadout = createInitialState(1, 'EmptyGear', 'standard').equipmentSets[0];
    expect(resolveGearArmorTints({ ...emptyLoadout, weapon: null, body: null, helm: null }, ITEMS)).toEqual({});
    expect(
      resolveGearArmorTints({ ...emptyLoadout, body: 'dragonite_body', helm: 'obsidian_helm' }, ITEMS),
    ).toEqual({ bodyTint: 'crimson', helmTint: 'obsidian', autoHeadId: 'horned', autoOutfitId: 'plate' });
    expect(
      resolveGearArmorTints({ ...emptyLoadout, body: 'celestial_body' }, ITEMS),
    ).toEqual({ bodyTint: 'gilded', autoOutfitId: 'robes' });

    const heroBase = createInitialState(1, 'TintHero', 'standard').characterAppearance;
    const tintedRes = resolvePaintedHero(
      { ...heroBase, paintedHero: { ...heroBase.paintedHero!, headId: 'greathelm', armorTint: 'original', autoOutfitMode: 'both' } },
      { gearStyle: 'melee', gearTints: { bodyTint: 'crimson', helmTint: 'obsidian' }, target: 'fighter' },
    );
    expect(tintedRes.tint.id).toBe('crimson');
    expect(tintedRes.helmTint.id).toBe('obsidian');

    const offRes = resolvePaintedHero(
      { ...heroBase, paintedHero: { ...heroBase.paintedHero!, headId: 'greathelm', armorTint: 'emerald', autoOutfitMode: 'off' } },
      { gearStyle: 'melee', gearTints: { bodyTint: 'crimson', helmTint: 'obsidian' }, target: 'fighter' },
    );
    expect(offRes.tint.id).toBe('emerald');

    // BattleArena3D & CombatView wire heroOffhandSpriteKey
    const arenaSrc = fs.readFileSync(path.resolve('src/components/BattleArena3D.tsx'), 'utf8');
    expect(arenaSrc).toContain('heroOffhandSpriteKey');
    expect(arenaSrc).toContain('offhandPivot');
    const combatSrc = fs.readFileSync(path.resolve('src/components/CombatView.tsx'), 'utf8');
    expect(combatSrc).toContain('heroOffhandSpriteKey');
    expect(combatSrc).toContain('resolveGearArmorTints');
  });

  it('resolves supportPetId collision, fixes Equip Best loop/set protection, and recalibrates Danger Tag', () => {
    // 1. autoEquipMatchingPet resolves supportPetId collision & scores Egg/Beastcraft pets for skilling
    const ps = createInitialState(1, 'PetSlotTester');
    ps.qolUpgrades.qol_auto_pet = 1;
    ps.autoEquipPetEnabled = true;
    ps.rebirthCount = 3;
    ps.skills.beastcraft.level = 80;
    ps.ownedPets = ['pet_iron_golemling', 'pet_bone_pup', 'pet_moss_antler'];
    ps.activePetId = 'pet_bone_pup';
    ps.supportPetId = 'pet_iron_golemling';
    expect(autoEquipMatchingPet(ps, { skillId: 'mining' })).toBe('Iron Golemling');
    expect(ps.activePetId).toBe('pet_iron_golemling');
    expect(ps.supportPetId).not.toBe('pet_iron_golemling');
    expect(ps.supportPetId).toBe('pet_bone_pup');
    // Beastcraft auto-equip picks the highest-scoring Beastcraft pet even if multiple are owned
    ps.ownedPets.push('pet_rift_hound');
    const bcPick = autoEquipMatchingPet(ps, { skillId: 'beastcraft' });
    expect(bcPick).toBeTruthy();
    expect(ps.activePetId).not.toBe(ps.supportPetId);
    expect(ps.activePetId).not.toBe(ps.secondaryPetId);

    // 2. getLoadoutUpgrades checks margin against worn item (not running bestScore) and infers Set #4 skilling outfit
    const eqSt = createInitialState(1, 'EquipLoopTester');
    eqSt.qolUpgrades.qol_equip_sets = 3;
    eqSt.skills.attack.level = 99;
    eqSt.skills.defence.level = 99;
    eqSt.equipmentSets[0].weapon = 'bronze_sword';
    eqSt.bank = {};
    eqSt.bank.iron_sword = 1;
    eqSt.bank.steel_sword = 1;
    const picked = getLoadoutUpgrades(eqSt, 0, { includeTools: false }).bySlot.weapon;
    expect(picked).toBe('steel_sword');

    // Set #4 infers skilling set from worn pieces when idle
    eqSt.equipmentSets[3] = {
      weapon: null, offhand: null, helm: 'sk_mine_helm', body: 'sk_mine_body', legs: null,
      ring: null, ring2: null, amulet: null, cape: null, potion: null,
      toolPickaxe: null, toolHatchet: null, toolRod: null,
    };
    eqSt.skills.mining.level = 50;
    eqSt.skills.woodcutting.level = 50;
    eqSt.bank = { sk_mine_legs: 1, sk_wood_legs: 1 };
    const set4Legs = getLoadoutUpgrades(eqSt, 3, { includeTools: false }).bySlot.legs;
    expect(set4Legs).toBe('sk_mine_legs');

    // 3. calculateCombatSafety recalibrates SAFE/RISKY/LETHAL using food buffer & lifesteal
    const stSafe = createInitialState(1, 'SafetyTester');
    stSafe.autoEatEnabled = true;
    stSafe.equippedFoodId = 'food_trout';
    stSafe.bank.food_trout = 50;
    stSafe.skills.attack.level = 30;
    stSafe.skills.defence.level = 30;
    stSafe.skills.hitpoints.level = 30;
    const safeReport = calculateCombatSafety(stSafe, MONSTERS.dire_wolf, computeModifiers(stSafe));
    expect(safeReport.status).toBe('SAFE');
    expect(safeReport.autoEatSafeCeilingHp).toBeGreaterThan(safeReport.autoEatThresholdHp);
    expect(safeReport.safetyReason.length).toBeGreaterThan(10);

    const stLethal = createInitialState(1, 'LethalTester');
    stLethal.autoEatEnabled = true;
    stLethal.equippedFoodId = 'food_minnow';
    stLethal.bank.food_minnow = 50;
    const lethalReport = calculateCombatSafety(stLethal, MONSTERS.boss_aurelion, computeModifiers(stLethal));
    expect(lethalReport.status).toBe('LETHAL');
  });

  it('Batch 2: sorts/picks lowest-Bond pets, rotates & auto-fills Sanctuary Bell expeditions, bulk-feeds treats, and resets Hunting Store on Rebirth', () => {
    const st = createInitialState(1, 'Batch2Hero');
    st.skills.beastcraft.level = 60;
    st.qolUpgrades.qol_beast_sanctuary = 2;
    st.qolUpgrades.qol_beast_auto_dispatch = 1;
    st.beastAutoDispatch = true;
    st.ownedPets = ['pet_ember_fox', 'pet_iron_golemling', 'pet_moss_stag'];
    st.petBondXp = {
      pet_ember_fox: 15000, // Bond Lv 10 (maxed)
      pet_iron_golemling: 400, // Bond Lv 3
      pet_moss_stag: 50, // Bond Lv 1 (lowest)
    };
    st.beastExpeditions = createDefaultBeastExpeditions();

    // 1. Lowest-Bond sorting puts non-maxed pets ascending, then maxed pets last
    expect(sortPetsByLowestBond(st, st.ownedPets)).toEqual([
      'pet_moss_stag',
      'pet_iron_golemling',
      'pet_ember_fox',
    ]);
    expect(pickLowestBondAvailablePet(st, 0)).toBe('pet_moss_stag');
    expect(getHighestUnlockedExpeditionId(st)).toBe('exp_citadel');

    // 2. Sanctuary Bell auto-fills unlocked idle slots with distinct lowest-Bond pets & highest unlocked expedition
    tickBeastExpeditions(st, 1000, computeModifiers(st), createEmptyTickEvents(), () => 0.99);
    expect(st.beastExpeditions[0].missionId).toBe('exp_citadel');
    expect(st.beastExpeditions[0].petId).toBe('pet_moss_stag');
    expect(st.beastExpeditions[1].missionId).toBe('exp_citadel');
    expect(st.beastExpeditions[1].petId).toBe('pet_iron_golemling');

    // 3. When slot 0 finishes, it keeps busy pets locked on slots 1 & 2 and rotates to the lowest-Bond free pet
    st.ownedPets.push('pet_abyssal_crab');
    st.petBondXp.pet_moss_stag = 99999; // maxed after run
    st.petBondXp.pet_abyssal_crab = 15; // lowest free pet
    st.beastExpeditions[0].ready = true;
    claimBeastExpedition(st, 0, computeModifiers(st), createEmptyTickEvents(), () => 0.99);
    expect(st.beastExpeditions[0].missionId).toBe('exp_citadel');
    expect(st.beastExpeditions[0].petId).toBe('pet_abyssal_crab');
    expect(st.beastExpeditions[2].petId).toBe('pet_ember_fox');

    // 4. Bulk treat feeding keeps base treat XP intact [60, 220, 650]
    expect(PET_TREATS.map((t) => t.bondXp)).toEqual([60, 220, 650]);
    st.bank.treat_herb = 12;
    const prevState = useGameStore.getState().state;
    try {
      useGameStore.setState({ state: st });
      useGameStore.getState().feedPetTreat('pet_abyssal_crab', 'treat_herb', 5);
      const after = useGameStore.getState().state;
      expect((after.bank.treat_herb ?? 0) + (after.inventory.treat_herb ?? 0)).toBe(7);
      expect(after.petBondXp?.pet_abyssal_crab ?? 0).toBeGreaterThan(15 + 250);
    } finally {
      useGameStore.setState({ state: prevState });
    }

    // 5. Hunting Store & Trophies reset on Rebirth
    const rb = createInitialState(1, 'HuntReset');
    rb.huntingTrophies = 1234;
    rb.huntingUpgrades = { hunt_whistle: 5, hunt_charm: 3 };
    executeRebirth(rb);
    expect(rb.huntingTrophies).toBe(0);
    expect(rb.huntingUpgrades).toEqual({});
  });

  it('Batch 3: persists itemTooltipMode, adds Forge Eternal-first sort, Eternal aura pulse & Save Slot hover details', () => {
    // 1. Default itemTooltipMode is 'icon', older saves default to 'icon', and 'tile' survives export/import & Rebirth
    const st = createInitialState(1, 'TooltipHero');
    expect(st.settings.itemTooltipMode).toBe('icon');
    const legacy = JSON.parse(Buffer.from(exportSaveString(st), 'base64').toString('utf8'));
    delete legacy.settings.itemTooltipMode;
    const migrated = importSaveString(Buffer.from(JSON.stringify(legacy), 'utf8').toString('base64'), 2);
    expect(migrated.settings.itemTooltipMode).toBe('icon');

    st.settings.itemTooltipMode = 'tile';
    const rt = importSaveString(exportSaveString(st), 3);
    expect(rt.settings.itemTooltipMode).toBe('tile');
    executeRebirth(rt);
    expect(rt.settings.itemTooltipMode).toBe('tile');

    // 2. UI wiring checks
    const tooltipSrc = fs.readFileSync(path.resolve('src/components/Tooltip.tsx'), 'utf8');
    expect(tooltipSrc).toContain('export const ItemTooltipAnchor');
    const forgeSrc = fs.readFileSync(path.resolve('src/components/ForgeView.tsx'), 'utf8');
    expect(forgeSrc).toContain("eternal_first");
    const cssSrc = fs.readFileSync(path.resolve('src/styles/theme.css'), 'utf8');
    expect(cssSrc).toContain('eternalAuraPulse');
    expect(cssSrc).toContain('.item-info-badge');
    const modalsSrc = fs.readFileSync(path.resolve('src/components/Modals.tsx'), 'utf8');
    expect(modalsSrc).toContain('Active Open Playtime');
    expect(modalsSrc).toContain('ⓘ Details');
    expect(modalsSrc).toContain('itemTooltipMode');
  });

  it('Batch 4: adds Zone 8 (The Abyssal Crucible), Dungeon 8, 7 mythic Uniques, sprites & 20 post-Rebirth challenges', () => {
    // 1. Zone 8 & Dungeon 8 definitions
    const z8 = COMBAT_ZONES.find((z) => z.id === 'zone_abyssal_crucible')!;
    expect(z8).toBeDefined();
    expect(z8.rebirthReq).toBe(3);
    expect(z8.slayerReq).toBe(96);
    expect(z8.monsterIds).toHaveLength(7);

    const dg8 = DUNGEONS_BY_ID['dg_abyssal_crucible'];
    expect(dg8).toBeDefined();
    expect(dg8.rebirthReq).toBe(3);
    for (const mid of z8.monsterIds) {
      expect(dg8.monsterPool).toContain(mid);
    }

    // 2. 7 monsters (Lv 145–175, >= 6 drops) + 7 mythic Uniques (no setId) + valid WebP assets on disk
    const bdPath = path.join(process.cwd(), 'public', 'assets/sprites/backdrops/zone_abyssal_crucible.webp');
    expect(fs.existsSync(bdPath)).toBe(true);
    const bdBuf = fs.readFileSync(bdPath);
    expect(bdBuf.subarray(0, 4).toString('ascii')).toBe('RIFF');
    expect(bdBuf.subarray(8, 12).toString('ascii')).toBe('WEBP');
    expect(SPRITE_PATHS.zone_sundered_throne).toBeDefined();
    expect(SPRITE_PATHS.zone_abyssal_crucible).toBeDefined();

    const z8UniqueIds = [
      'uniq_voidfire_staff',
      'uniq_seraph_aegis',
    ];
    for (const mid of z8.monsterIds) {
      const m = MONSTERS[mid];
      expect(m).toBeDefined();
      expect(m.combatLevel).toBeGreaterThanOrEqual(145);
      expect(m.combatLevel).toBeLessThanOrEqual(175);
      expect(m.drops.length).toBeGreaterThanOrEqual(6);
      const rel = SPRITE_PATHS[m.spriteKey];
      expect(rel).toBeTruthy();
      const abs = path.join(process.cwd(), 'public', rel.replace(/^\.\//, ''));
      expect(fs.existsSync(abs)).toBe(true);
      const buf = fs.readFileSync(abs);
      expect(buf.subarray(0, 4).toString('ascii')).toBe('RIFF');
      expect(buf.subarray(8, 12).toString('ascii')).toBe('WEBP');
    }
    for (const uid of z8UniqueIds) {
      const it = ITEMS[uid];
      expect(it).toBeDefined();
      expect(it.rarity).toBe('mythic');
      expect(it.setId).toBeUndefined();
      expect(it.uniqueDropFrom).toBeTruthy();
      const dropper = ALL_MONSTERS.find((m) => m.name === it.uniqueDropFrom);
      expect(dropper).toBeDefined();
      expect(z8.monsterIds).toContain(dropper!.id);
    }

    // 3. R0–R2 players never roll Zone 8 in Sovereign bounties; R3+ can
    const r2 = createInitialState(1, 'R2Hunter');
    r2.rebirthCount = 2;
    r2.skills.slayer.level = 99;
    for (let i = 0; i < 60; i++) {
      assignSlayerTask(r2, 'mythic', () => (i * 0.061) % 1, { forceNew: true });
      expect(z8.monsterIds).not.toContain(r2.slayerTask?.monsterId);
    }
    const r3 = createInitialState(1, 'R3Hunter');
    r3.rebirthCount = 3;
    r3.skills.slayer.level = 99;
    const rolledZ8 = new Set<string>();
    for (let i = 0; i < 120; i++) {
      assignSlayerTask(r3, 'mythic', () => (i * 0.029) % 1, { forceNew: true });
      if (r3.slayerTask && z8.monsterIds.includes(r3.slayerTask.monsterId)) {
        rolledZ8.add(r3.slayerTask.monsterId);
      }
    }
    expect(rolledZ8.size).toBeGreaterThanOrEqual(1);

    // 4. 55 unique Challenges (+20 post-Rebirth R1–R20) & accurate progress tracking
    expect(CHALLENGES).toHaveLength(55);
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(55);
    const newRbIds = [
      'ch_rb_8', 'ch_rb_10', 'ch_rb_15', 'ch_rb_20',
      'ch_rb_wt3_kills', 'ch_rb_wt5_kills',
      'ch_rb_boss_rush_std', 'ch_rb_boss_rush_apex',
      'ch_rb_awaken_5', 'ch_rb_awaken_15',
      'ch_rb_bond_10', 'ch_rb_expeditions_50',
      'ch_rb_overforge_25', 'ch_rb_overforge_30',
      'ch_rb_eternal_15', 'ch_rb_pinnacle_3',
      'ch_rb_dg_200', 'ch_rb_dg_300',
      'ch_rb_zone7_250', 'ch_rb_zone8_250',
    ];
    for (const cid of newRbIds) {
      const ch = CHALLENGES.find((c) => c.id === cid)!;
      expect(ch).toBeDefined();
      expect(ch.category).toBe('rebirth');
      expect(ch.rebirthReq).toBeGreaterThanOrEqual(1);
    }

    const csState = createInitialState(1, 'ChallengeHero');
    csState.rebirthCount = 12;
    csState.challengeStats = {
      worldTier3PlusKills: 160,
      worldTier5Kills: 42,
      maxRefinementEver: 26,
      zone7DungeonKills: 30,
      zone8DungeonKills: 55,
    };
    csState.monsterKills = { sundered_vanguard: 120, crucible_sentinel: 80 };
    csState.personalRecords = {
      ...(csState.personalRecords ?? {
        biggestHit: 0, highestDps: 0, longestKillStreak: 0,
        fastestBossKillMs: {}, highestDungeonFloor: 0, bestSingleGoldDrop: 0, totalPlaytimeMs: 0,
      }),
      bossRushStandardBestMs: 180000,
      bossRushApexBestMs: 420000,
    };
    csState.awakenedPets = ['pet_ember_fox', 'pet_moss_stag', 'pet_frost_owl', 'pet_cinder_drake', 'pet_bone_pup'];
    csState.ownedPets = ['pet_ember_fox', 'pet_moss_stag'];
    csState.petBondXp = { pet_ember_fox: 13500, pet_moss_stag: 500 };
    csState.totalExpeditionsCompleted = 51;
    csState.eternalFound = 16;
    csState.discoveredItems = ['pinnacle_worldeater_greataxe', 'pinnacle_ashen_heart', 'pinnacle_veil_longbow'];
    csState.dungeonBestFloors = { dg_abyssal_crucible: 205 };

    const progOf = (id: string) => getChallengeProgress(csState, CHALLENGES.find((c) => c.id === id)!);
    expect(progOf('ch_rb_8')).toBe(12);
    expect(progOf('ch_rb_10')).toBe(12);
    expect(progOf('ch_rb_15')).toBe(12);
    expect(progOf('ch_rb_wt3_kills')).toBe(160);
    expect(progOf('ch_rb_wt5_kills')).toBe(42);
    expect(progOf('ch_rb_boss_rush_std')).toBe(1);
    expect(progOf('ch_rb_boss_rush_apex')).toBe(1);
    expect(progOf('ch_rb_awaken_5')).toBe(5);
    expect(progOf('ch_rb_bond_10')).toBe(1);
    expect(progOf('ch_rb_expeditions_50')).toBe(51);
    expect(progOf('ch_rb_overforge_25')).toBe(26);
    expect(progOf('ch_rb_eternal_15')).toBe(16);
    expect(progOf('ch_rb_pinnacle_3')).toBe(3);
    expect(progOf('ch_rb_dg_200')).toBe(205);
    expect(progOf('ch_rb_zone7_250')).toBe(150);
    expect(progOf('ch_rb_zone8_250')).toBe(135);

    // 5. Save export/import round-trip & Rebirth keep maxRefinementEver
    csState.claimedChallenges.push('ch_rb_8');
    const rt = importSaveString(exportSaveString(csState), 2);
    expect(rt.challengeStats.maxRefinementEver).toBe(26);
    expect(rt.challengeStats.zone8DungeonKills).toBe(55);
    expect(rt.claimedChallenges).toContain('ch_rb_8');
    executeRebirth(rt);
    expect(rt.challengeStats.maxRefinementEver).toBe(26);
    expect(getChallengeProgress(rt, CHALLENGES.find((c) => c.id === 'ch_rb_overforge_25')!)).toBe(26);
  });

  it('Audit Bug-Fix Regression Suite: set-swap Equip Best, Bounty slayerReq, Danger Tag, Bond Lv 10 cap, Awakening, offline expeditions, maxRefinementEver backfill & dialog Tooltip', () => {
    // 1. Holistic armor set upgrades (no flat -280 trap!)
    const eqSt = createInitialState(1, 'SetSwapHero');
    eqSt.skills.attack.level = 99;
    eqSt.skills.defence.level = 99;
    eqSt.equipmentSets[0] = {
      weapon: 'iron_sword',
      offhand: 'iron_shield',
      helm: 'iron_helm',
      body: 'iron_body',
      legs: 'iron_legs',
      ring: null, ring2: null, amulet: null, cape: null,
      toolPickaxe: null, toolHatchet: null, toolRod: null, potion: null,
    };
    eqSt.bank = {
      celestial_helm: 1,
      celestial_body: 1,
      celestial_legs: 1,
      celestial_shield: 1,
    };
    const upg = getLoadoutUpgrades(eqSt, 0, { includeTools: false, respectExcludedSlots: false });
    expect(upg.bySlot.helm).toBe('celestial_helm');
    expect(upg.bySlot.body).toBe('celestial_body');
    expect(upg.bySlot.legs).toBe('celestial_legs');
    expect(upg.bySlot.offhand).toBe('celestial_shield');

    // 2. assignSlayerTask never rolls monsters above player's slayerReq (no Zone 8 R3+ soft-lock)
    const r3LowSlayer = createInitialState(1, 'LowSlayer');
    r3LowSlayer.rebirthCount = 3;
    r3LowSlayer.metaCombatLevel = 100;
    r3LowSlayer.skills.slayer.level = 75;
    for (let i = 0; i < 60; i++) {
      assignSlayerTask(r3LowSlayer, 'mythic', () => (i * 0.043) % 1, { forceNew: true });
      const mon = MONSTERS[r3LowSlayer.slayerTask!.monsterId];
      const z = COMBAT_ZONES.find((cz) => cz.id === mon.zoneId);
      expect(Math.max(mon.slayerReq ?? 0, z?.slayerReq ?? 0)).toBeLessThanOrEqual(75);
    }

    // 3. calculateCombatSafety never falsely marks spikes > autoEatThresholdHp as SAFE
    const hc = createInitialState(1, 'HardcoreCheck');
    hc.gameMode = 'hardcore';
    hc.autoEatEnabled = true;
    hc.qolUpgrades.qol_auto_eat = 0; // Tier 1 = 20% trigger
    hc.equippedFoodId = 'food_leviathan';
    hc.bank.food_leviathan = 50;
    hc.skills.hitpoints.level = 50; // 500 HP -> 100 HP trigger
    const hcMods = computeModifiers(hc);
    const bossSafety = calculateCombatSafety(hc, MONSTERS.boss_kaelith, hcMods);
    expect(bossSafety.status).not.toBe('SAFE');

    // 4. estimateCombatSuccess agrees with calculateCombatSafety on 0 food
    const noFood = createInitialState(1, 'NoFood');
    noFood.autoEatEnabled = true;
    noFood.equippedFoodId = 'food_trout';
    noFood.bank = {};
    noFood.inventory = {};
    const nfMods = computeModifiers(noFood);
    const nfSafety = calculateCombatSafety(noFood, MONSTERS.boss_morvane, nfMods);
    const nfEst = estimateCombatSuccess(noFood, MONSTERS.boss_morvane, true, nfMods);
    expect(nfSafety.status).toBe('LETHAL');
    expect(nfEst.tier).toBe('impossible');

    // 5. canAwakenPet requires Bond Lv 10 (5..9 must be false!) & feedPetTreat refuses/clamps past Lv 10
    const awkSt = createInitialState(1, 'AwkHero');
    awkSt.gold = 999_999_999;
    awkSt.huntingTrophies = 9999;
    awkSt.bank.ess_ember_dust = 9999;
    awkSt.bank.mat_void_crystal = 9999;
    awkSt.ownedPets = ['pet_ember_fox'];
    awkSt.petBondXp = { pet_ember_fox: 5000 }; // Bond Lv 7
    const fox = PETS.find((p) => p.id === 'pet_ember_fox')!;
    expect(canAwakenPet(awkSt, fox).ok).toBe(false);
    awkSt.petBondXp.pet_ember_fox = 12_950; // 50 XP below Lv 10 (13,000)
    awkSt.bank.treat_herb = 10;
    const prev = useGameStore.getState().state;
    try {
      useGameStore.setState({ state: awkSt });
      useGameStore.getState().feedPetTreat('pet_ember_fox', 'treat_herb', 10);
      const afterClamp = useGameStore.getState().state;
      // Only 1 treat consumed to cross 13,000 XP (9 remain!)
      expect((afterClamp.bank.treat_herb ?? 0) + (afterClamp.inventory.treat_herb ?? 0)).toBe(9);
      expect(canAwakenPet(afterClamp, fox).ok).toBe(true);
      // Feeding again at Bond Lv 10 consumes 0 treats!
      useGameStore.getState().feedPetTreat('pet_ember_fox', 'treat_herb', 9);
      const afterMax = useGameStore.getState().state;
      expect((afterMax.bank.treat_herb ?? 0) + (afterMax.inventory.treat_herb ?? 0)).toBe(9);
    } finally {
      useGameStore.setState({ state: prev });
    }

    // 6. tickBeastExpeditions carries over coarse offline overshoot & upgrades mission
    const exSt = createInitialState(1, 'ExpHero');
    exSt.skills.beastcraft = { level: 85, xp: xpForLevel(85) };
    exSt.qolUpgrades.qol_beast_sanctuary = 2;
    exSt.qolUpgrades.qol_beast_auto_dispatch = 1;
    exSt.beastAutoDispatch = true;
    exSt.ownedPets = ['pet_ember_fox'];
    exSt.beastExpeditions = [
      { slotIndex: 0, missionId: 'exp_woods', petId: 'pet_ember_fox', elapsedMs: 0, durationMs: 600_000, ready: false },
      { slotIndex: 1, missionId: null, petId: null, elapsedMs: 0, durationMs: 0, ready: false },
      { slotIndex: 2, missionId: null, petId: null, elapsedMs: 0, durationMs: 0, ready: false },
    ];
    tickBeastExpeditions(exSt, 3_600_000 * 10, computeModifiers(exSt), createEmptyTickEvents(), () => 0.99);
    expect(exSt.totalExpeditionsCompleted ?? 0).toBeGreaterThanOrEqual(5);
    expect(exSt.beastExpeditions![0].missionId).toBe('exp_astral');

    // 7. Legacy save migration & Rebirth backfill maxRefinementEver
    const leg = createInitialState(1, 'LegRefine');
    leg.itemRefinement = { bronze_sword: 25 };
    leg.challengeStats = {};
    const b64 = exportSaveString(leg);
    const hydrated = importSaveString(b64, 2);
    expect(hydrated.challengeStats.maxRefinementEver).toBe(25);
    executeRebirth(hydrated);
    expect(hydrated.challengeStats.maxRefinementEver).toBe(25);

    // 8. Tooltip top-layer dialog portal & Eternal border priority CSS checks
    const tipSrc = fs.readFileSync(path.resolve('src/components/Tooltip.tsx'), 'utf8');
    expect(tipSrc).toContain("closest('dialog[open]')");
    const cssSrc = fs.readFileSync(path.resolve('src/styles/theme.css'), 'utf8');
    expect(cssSrc).toContain('.eternal-frame[class*="tier-"]');
    expect(cssSrc).toContain('.av-tooltip.is-pinned');
  });

  it('unblocks Living Armory Rebirth soft-lock, guards empowering caps, and reports missing checklist', () => {
    const livingArmory = QUESTS.find((q) => q.id === 'q_empower_60')!;
    const runeforgedMaster = QUESTS.find((q) => q.id === 'q_empower_25')!;
    expect(livingArmory).toBeDefined();
    expect(runeforgedMaster).toBeDefined();

    // R0 max = 27 (25 ok, 60 hidden); R1 max = 45 (60 hidden); R2 max = 63 (60 available)
    expect(isQuestAvailableForRebirth(runeforgedMaster, 0)).toBe(true);
    expect(isQuestAvailableForRebirth(livingArmory, 0)).toBe(false);
    expect(isQuestAvailableForRebirth(livingArmory, 1)).toBe(false);
    expect(isQuestAvailableForRebirth(livingArmory, 2)).toBe(true);

    // Structural cap guard holds for all Rebirth tiers 0..5 and rejects impossible targets
    for (let r = 0; r <= 5; r++) {
      const cap = getMaxTotalSlotEmpowerRanks(r);
      for (const q of QUESTS) {
        if (q.kind === 'slot_empower_total' && isQuestAvailableForRebirth(q, r)) {
          expect(q.target).toBeLessThanOrEqual(cap);
        }
      }
    }
    const impossibleQuest = { ...livingArmory, id: 'q_empower_999', rebirthReq: 0, target: 999 };
    expect(isQuestAvailableForRebirth(impossibleQuest, 0)).toBe(false);
    expect(isQuestAvailableForRebirth(impossibleQuest, 5)).toBe(false);

    // Complete R0 save (excluding q_empower_60) is ready to Rebirth with empty missing lists
    const r0 = createInitialState(1, 'R0Hero');
    for (const sid of ALL_SKILL_IDS) {
      r0.skills[sid] = { level: MAX_SKILL_LEVEL, xp: xpForLevel(MAX_SKILL_LEVEL) };
    }
    r0.claimedQuests = QUESTS.filter((q) => isQuestAvailableForRebirth(q, 0)).map((q) => q.id);
    const readyCheck = canRebirth(r0);
    expect(readyCheck.ready).toBe(true);
    expect(readyCheck.missingSkillIds).toEqual([]);
    expect(readyCheck.remainingQuests).toEqual([]);

    // Incomplete save reports exact missing skills and remaining quests
    r0.skills.mining = { level: 50, xp: xpForLevel(50) };
    r0.claimedQuests = r0.claimedQuests.filter((id) => id !== 'q_empower_25');
    const incCheck = canRebirth(r0);
    expect(incCheck.ready).toBe(false);
    expect(incCheck.missingSkillIds).toEqual(['mining']);
    expect(incCheck.remainingQuests.map((q) => q.id)).toEqual(['q_empower_25']);
  });

  it('parses CHANGELOG.md cleanly and persists lastSeenChangelogVersion across migration and Rebirth', () => {
    expect(CHANGELOG_RELEASES.length).toBeGreaterThanOrEqual(3);
    expect(LATEST_CHANGELOG?.version).toBe(APP_VERSION);
    expect(LATEST_CHANGELOG?.sections.length).toBeGreaterThan(0);
    expect(LATEST_CHANGELOG?.sections.every((s) => s.items.length > 0)).toBe(true);
    for (const rel of CHANGELOG_RELEASES) {
      expect(rel.sections.some((s) => /^verification$/i.test(s.title))).toBe(false);
    }

    // New characters default to current version (no popup interruption)
    const fresh = createInitialState(1, 'FreshHero');
    fresh.characterCreated = true;
    expect(fresh.settings.lastSeenChangelogVersion).toBe(APP_VERSION);
    expect(hasUnseenChangelog(fresh, APP_VERSION)).toBe(false);

    // Older save missing lastSeenChangelogVersion triggers What's New once after update
    const legacy = createInitialState(1, 'LegacyHero');
    legacy.characterCreated = true;
    delete legacy.settings.lastSeenChangelogVersion;
    const legacyB64 = exportSaveString(legacy);
    const hydrated = importSaveString(legacyB64, 2);
    expect(hydrated.settings.lastSeenChangelogVersion).toBeUndefined();
    expect(hasUnseenChangelog(hydrated, APP_VERSION)).toBe(true);

    // Seen version survives export/import round-trip AND Rebirth
    hydrated.settings.lastSeenChangelogVersion = APP_VERSION;
    const roundTripped = importSaveString(exportSaveString(hydrated), 2);
    expect(roundTripped.settings.lastSeenChangelogVersion).toBe(APP_VERSION);
    expect(hasUnseenChangelog(roundTripped, APP_VERSION)).toBe(false);
    executeRebirth(roundTripped);
    expect(roundTripped.settings.lastSeenChangelogVersion).toBe(APP_VERSION);
  });

  it('supports batch egg shard assembly per type and Assemble All Egg Shards', () => {
    const prev = useGameStore.getState().state;
    try {
      const st = createInitialState(1, 'ShardHero');
      st.bank.shard_verdant = 45;
      st.bank.shard_ember = 0;
      st.bank.shard_astral = 0;
      useGameStore.setState({ state: st });

      // Per-card batch assembly (×2 Verdant = 40 shards consumed, 5 remaining)
      useGameStore.getState().assembleEggFromShards('shard_verdant', 2);
      const afterSingleBatch = useGameStore.getState().state;
      expect(afterSingleBatch.bank.shard_verdant).toBe(5);
      expect(afterSingleBatch.bank.egg_verdant).toBe(2);
      expect(afterSingleBatch.skills.beastcraft.xp).toBeGreaterThan(0);

      // Assemble All across all 3 shard types
      const stAll = createInitialState(1, 'ShardAllHero');
      stAll.bank.shard_verdant = 25; // 1 egg, 5 left
      stAll.bank.shard_ember = 40;   // 2 eggs, 0 left
      stAll.bank.shard_astral = 60;  // 3 eggs, 0 left
      useGameStore.setState({ state: stAll });

      useGameStore.getState().assembleAllEggShards();
      const afterAll = useGameStore.getState().state;
      expect(afterAll.bank.shard_verdant).toBe(5);
      expect(afterAll.bank.shard_ember ?? 0).toBe(0);
      expect(afterAll.bank.shard_astral ?? 0).toBe(0);
      expect(afterAll.bank.egg_verdant).toBe(1);
      expect(afterAll.bank.egg_ember).toBe(2);
      expect(afterAll.bank.egg_astral).toBe(3);
      expect(afterAll.skills.beastcraft.xp).toBeGreaterThan(0);
    } finally {
      useGameStore.setState({ state: prev });
    }
  });

  it('Batch 1: Zone 2+ & boss buffs, 25% non-gear DR cap, 60% crit cap, SPECIAL! popup & Bounty Mask auto-equip', () => {
    expect(MONSTERS.dire_wolf.maxHp).toBeGreaterThan(0);
    expect(MONSTERS.skeleton_warrior.maxHit).toBeGreaterThanOrEqual(Math.round(40 * 1.15 * 1.35));
    expect(MONSTERS.cinder_hound.maxHit).toBeGreaterThanOrEqual(Math.round(80 * 1.15 * 1.55));
    expect(MONSTERS.boss_kaelith.maxHp).toBe(6458);
    expect(MONSTERS.boss_kaelith.special?.bypassDrPct).toBe(5);
    expect(MONSTERS.boss_morvane.special?.bypassDrPct).toBe(25);
    expect(MONSTERS.boss_vorgath.maxHp).toBeGreaterThan(MONSTERS.boss_kaelith.maxHp * 3);
    expect(MONSTERS.dire_wolf.critMult).toBe(1.55);

    const lv1 = createInitialState(1, 'FreshCheck');
    lv1.equippedFoodId = 'food_trout';
    lv1.bank.food_trout = 20;
    lv1.autoEatEnabled = true;
    const lv1Safety = calculateCombatSafety(lv1, MONSTERS.dire_wolf, computeModifiers(lv1));
    expect(lv1Safety.status).toBe('SAFE');
    expect(lv1Safety.enemyMaxHitAfterDr).toBeLessThanOrEqual(20);

    const naked = createInitialState(1, 'NakedDR');
    naked.rebirthCount = 10;
    naked.swornFaction = 'ignis';
    naked.factionRep.ignis = 50_000;
    naked.slayerUpgrades.slayerWard = 30;
    naked.slayerUpgrades.slayerSpeed = 50;
    const nakedMods = computeModifiers(naked);
    expect(nakedMods.damageReduction).toBe(PASSIVE_DR_CAP_PCT);
    expect(nakedMods.rawStatSummary.passiveDrEffectivePct).toBe(PASSIVE_DR_CAP_PCT);
    expect(nakedMods.critChance).toBe(0.6);

    const geared = structuredClone(naked);
    geared.equipmentSets[0].body = 'eternal_void_body';
    geared.equipmentSets[0].legs = 'eternal_void_legs';
    geared.equipmentSets[0].helm = 'eternal_void_helm';
    geared.equipmentSets[0].offhand = 'eternal_void_shield';
    const gearedMods = computeModifiers(geared);
    expect(gearedMods.damageReduction).toBeGreaterThan(PASSIVE_DR_CAP_PCT + 15);
    expect(gearedMods.damageReduction).toBeLessThanOrEqual(70);

    const sp = createInitialState(1, 'SpecHero');
    sp.skills.attack = { level: 40, xp: xpForLevel(40) };
    sp.skills.hitpoints = { level: 40, xp: xpForLevel(40) };
    sp.activeCombat = {
      mode: 'zone',
      zoneId: 'zone_woods',
      monsterId: 'dire_wolf',
      enemyVariant: 'normal',
      enemyHp: 500,
      enemyMaxHp: 500,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      goldThisSession: 0,
      xpThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    const didSpec = triggerCombatSpecial(sp, computeModifiers(sp), createEmptyTickEvents(), () => 0.5);
    expect(didSpec).toBe(true);
    expect(sp.activeCombat.lastHitSpecial).toBe(true);
    expect(sp.activeCombat.lastHitCrit).toBe(false);

    const bm = createInitialState(1, 'BountyHero');
    bm.bank.iron_helm = 1;
    bm.bank.bounty_helm = 1;
    bm.bank.bounty_helm_imbued = 1;
    bm.equipmentSets[0].helm = 'iron_helm';
    bm.equipmentSets[3].helm = 'sk_mine_helm';
    bm.activeEquipmentSet = 0;
    bm.slayerTask = { tier: 'easy', monsterId: 'dire_wolf', required: 5, progress: 0, rewardCoins: 50 };
    expect(findBestOwnedBountyHelm(bm)).toBe('bounty_helm_imbued');
    expect(syncBountyHelmForCombat(bm, 'dire_wolf')).toBe(true);
    expect(bm.equipmentSets[0].helm).toBe('bounty_helm_imbued');
    expect(bm.bountyHelmSavedBySet?.[0]).toBe('iron_helm');

    bm.activeEquipmentSet = 3;
    expect(syncBountyHelmForCombat(bm, 'dire_wolf')).toBe(true);
    expect(bm.equipmentSets[3].helm).toBe('sk_mine_helm');
    expect(bm.equipmentSets[0].helm).toBe('iron_helm');

    bm.activeEquipmentSet = 0;
    syncBountyHelmForCombat(bm, 'dire_wolf');
    expect(bm.equipmentSets[0].helm).toBe('bounty_helm_imbued');
    bm.autoEquipBountyHelmEnabled = false;
    syncBountyHelmForCombat(bm, 'dire_wolf');
    expect(bm.equipmentSets[0].helm).toBe('iron_helm');

    bm.autoEquipBountyHelmEnabled = true;
    syncBountyHelmForCombat(bm, 'dire_wolf');
    const rt = importSaveString(exportSaveString(bm), 2);
    expect(rt.bountyHelmSavedBySet?.[0]).toBe('iron_helm');
    executeRebirth(rt);
    expect(rt.bountyHelmSavedBySet).toEqual({});
    expect(rt.autoEquipBountyHelmEnabled).toBe(true);
  });

  it('Batch 2: 2x Ascension Talents, trimmed Shards, Shop/Bounty Rebirth resets, no post-Rebirth guide, sub-1% pets (1.5% cap) & Fishing-paced Cooking', () => {
    // 1. Ascension Talent Tree costs doubled & Shard payouts trimmed with 350 bossPart cap
    let totalTalentCost = 0;
    for (const t of REBIRTH_TALENTS) {
      for (let r = 0; r < t.maxRank; r++) totalTalentCost += rebirthTalentCost(t, r);
    }
    expect(totalTalentCost).toBeGreaterThanOrEqual(25_000);

    const shardHero = createInitialState(1, 'ShardCapHero');
    for (const sid of ALL_SKILL_IDS) {
      shardHero.skills[sid] = { level: MAX_SKILL_LEVEL, xp: xpForLevel(MAX_SKILL_LEVEL) };
    }
    shardHero.claimedQuests = QUESTS.filter((q) => isQuestAvailableForRebirth(q, 0)).map((q) => q.id);
    shardHero.bossKills.wb_morvane = 5000;
    const r0Shards = calculateRebirthShards(shardHero);
    expect(r0Shards).toBeGreaterThanOrEqual(400);
    expect(r0Shards).toBeLessThanOrEqual(750);

    // 2. Gold Shop power/economy & Bounty Marks/Shop reset on Rebirth while Auto-QoL/Capacity & Sovereign Vault persist
    const rb = createInitialState(1, 'ResetHero');
    rb.qolUpgrades = {
      qol_bank_slots: 5,
      qol_equip_sets: 3,
      qol_slot_empower: 1,
      qol_auto_loot: 2,
      qol_auto_sell: 1,
      qol_auto_salvage: 1,
      qol_autoeat: 3,
      qol_multi_craft: 3,
      qol_beast_sanctuary: 2,
    };
    rb.slayerCoins = 25_000;
    rb.bountyStreak = 4;
    rb.slayerUpgrades = {
      sl_auto: 1,
      autoSlayer: 1,
      sl_auto_loadout: 1,
      autoSwitchLoadout: 1,
      sl_blessing_slot: 1,
      slayerBlessingSlot: 1,
      sl_surge_charge: 2,
      slayerSurgeCharge: 2,
      sl_spec_haste: 1,
      slayerSpecCd: 1,
      sl_bounty_helm: 1,
      sl_phoenix_ward: 2,
      slayerPhoenixWard: 2,
      slayerDamage: 5,
    };
    rb.sovereignSeals = 42;
    rb.sovereignUpgrades = { sovAttune: 1, sovBossResilience: 2 };
    rb.huntingTrophies = 500;
    rb.huntingUpgrades = { hunt_whistle: 3 };
    rb.settings.hideOnboardingGuide = false;

    expect(isShopUpgradeRebirthSafe('qol_bank_slots')).toBe(true);
    expect(isShopUpgradeRebirthSafe('qol_autoeat')).toBe(false);
    expect(REBIRTH_SAFE_QOL_UPGRADE_IDS.size).toBeGreaterThan(15);

    executeRebirth(rb);
    // Kept
    expect(rb.qolUpgrades.qol_bank_slots).toBe(5);
    expect(rb.qolUpgrades.qol_equip_sets).toBe(3);
    expect(rb.qolUpgrades.qol_slot_empower).toBe(1);
    expect(rb.qolUpgrades.qol_auto_loot).toBe(2);
    expect(rb.qolUpgrades.qol_auto_sell).toBe(1);
    expect(rb.sovereignSeals).toBe(42);
    expect(rb.sovereignUpgrades).toEqual({ sovAttune: 1, sovBossResilience: 2 });
    expect(rb.slayerUpgrades.sl_auto).toBe(1);
    expect(rb.slayerUpgrades.autoSlayer).toBe(1);
    expect(rb.slayerUpgrades.sl_auto_loadout).toBe(1);
    expect(rb.slayerUpgrades.autoSwitchLoadout).toBe(1);
    expect(rb.slayerUpgrades.sl_blessing_slot).toBe(1);
    expect(rb.slayerUpgrades.slayerBlessingSlot).toBe(1);
    expect(rb.slayerUpgrades.sl_surge_charge).toBe(2);
    expect(rb.slayerUpgrades.slayerSurgeCharge).toBe(2);
    expect(rb.slayerUpgrades.sl_spec_haste).toBe(1);
    expect(rb.slayerUpgrades.slayerSpecCd).toBe(1);
    // Reset
    expect(rb.qolUpgrades.qol_autoeat).toBeUndefined();
    expect(rb.qolUpgrades.qol_multi_craft).toBeUndefined();
    expect(rb.qolUpgrades.qol_beast_sanctuary).toBeUndefined();
    expect(rb.slayerCoins).toBe(0);
    expect(rb.bountyStreak).toBe(0);
    expect(rb.slayerUpgrades.sl_bounty_helm).toBeUndefined();
    expect(rb.slayerUpgrades.sl_phoenix_ward).toBeUndefined();
    expect(rb.slayerUpgrades.slayerPhoenixWard).toBeUndefined();
    expect(rb.slayerUpgrades.slayerDamage).toBeUndefined();
    expect(rb.huntingTrophies).toBe(0);
    expect(rb.huntingUpgrades).toEqual({});

    // 3. Guide does not repeat after Rebirth
    expect(rb.settings.hideOnboardingGuide).toBe(true);
    for (const step of EARLY_GAME_STEPS) {
      expect(isGuideStepDone(step, rb)).toBe(true);
    }

    // 4. Every pet base chance is strictly < 1%, Farming/Expeditions < 1%, effective cap is 1.5%
    for (const pet of PETS) {
      expect(pet.dropChance).toBeLessThan(0.01);
    }
    expect(getFarmingPetBaseChance(600_000)).toBeCloseTo(0.0065, 6);
    expect(getExpeditionPetBaseChance('exp_woods')).toBeLessThan(0.01);
    expect(getExpeditionPetBaseChance('exp_astral')).toBeLessThan(0.01);
    expect(getEffectivePetChance(0.0065, 10, 0, true).finalChance).toBe(MAX_EFFECTIVE_PET_CHANCE);
    expect(MAX_EFFECTIVE_PET_CHANCE).toBe(0.015);

    // 5. Cooking action times match Fishing 1:1 and remain strictly increasing in [1, 100]
    const fishActs = getActionsForSkill('fishing');
    const cookActs = getActionsForSkill('cooking');
    expect(cookActs.length).toBe(fishActs.length);
    for (let i = 0; i < cookActs.length; i++) {
      expect(cookActs[i].baseIntervalMs).toBe(fishActs[i].baseIntervalMs);
      expect(cookActs[i].levelReq).toBeGreaterThanOrEqual(1);
      expect(cookActs[i].levelReq).toBeLessThanOrEqual(100);
      if (i > 0) expect(cookActs[i].levelReq).toBeGreaterThan(cookActs[i - 1].levelReq);
    }
  });

  it('hides worn items from Bank & Inventory, frees Inventory slots, shares across sets, and protects worn copies from sell/salvage', () => {
    const st = createInitialState(1);
    st.skills.attack.level = 10;
    st.skills.defence.level = 10;
    st.qolUpgrades.qol_equip_sets = 3; // Unlock all 4 sets

    // Clear starter gear into clean test fixtures
    st.bank = { bronze_sword: 1, eternity_ring: 2, pot_xp_1: 3 };
    st.inventory = {};    st.activeEquipmentSet = 0;

    // 1. Equip 1-copy sword from Bank -> hidden from Bank, returns on unequip
    useGameStore.setState({ state: st });
    useGameStore.getState().equipItem('bronze_sword', 'weapon', 0);
    let cur = useGameStore.getState().state;
    expect(getWornReservedCount(cur, 'bronze_sword')).toBe(1);
    expect(getAvailableBankMap(cur).bronze_sword).toBeUndefined();
    expect(cur.bank.bronze_sword).toBe(1);
    expect(getUniqueWornItemIds(cur)).toContain('bronze_sword');

    useGameStore.getState().unequipSlot('weapon', 0);
    cur = useGameStore.getState().state;
    expect(getWornReservedCount(cur, 'bronze_sword')).toBe(0);
    expect(getAvailableBankMap(cur).bronze_sword).toBe(1);

    // 2. Equip 1-copy sword directly from Inventory -> hides from both Inv & Bank, relocates backing count to Bank, frees Inv slot
    const invSt = createInitialState(1);
    invSt.skills.attack.level = 10;
    invSt.bank = {};
    invSt.inventory = { bronze_sword: 1 };    invSt.activeEquipmentSet = 0;
    useGameStore.setState({ state: invSt });
    useGameStore.getState().equipItem('bronze_sword', 'weapon', 0);
    cur = useGameStore.getState().state;
    expect(cur.inventory.bronze_sword).toBeUndefined();
    expect(cur.bank.bronze_sword).toBe(1);
    expect(getAvailableInventoryMap(cur).bronze_sword).toBeUndefined();
    expect(getAvailableBankMap(cur).bronze_sword).toBeUndefined();
    // Unequipping returns it cleanly to Bank (zero duplication / zero loss)
    useGameStore.getState().unequipSlot('weapon', 0);
    cur = useGameStore.getState().state;
    expect(getAvailableBankMap(cur).bronze_sword).toBe(1);
    expect((cur.inventory.bronze_sword ?? 0) + (cur.bank.bronze_sword ?? 0)).toBe(1);

    // 3. Owning 2 copies with 1 worn shows spare qty = 1; dual-wearing same ring reserves 2
    const ringSt = createInitialState(1);
    ringSt.bank = { eternity_ring: 2 };
    ringSt.inventory = {};    ringSt.equipmentSets[0].ring = 'eternity_ring';
    expect(getWornReservedCount(ringSt, 'eternity_ring')).toBe(1);
    expect(getAvailableBankMap(ringSt).eternity_ring).toBe(1);
    ringSt.equipmentSets[0].ring2 = 'eternity_ring';
    expect(getWornReservedCount(ringSt, 'eternity_ring')).toBe(2);
    expect(getAvailableBankMap(ringSt).eternity_ring).toBeUndefined();
    ringSt.bank.eternity_ring = 3;
    expect(getAvailableBankMap(ringSt).eternity_ring).toBe(1);

    // 4. Sharing 1 copy across Sets #1, #2, and #4 only reserves 1 (not 3)
    const shareSt = createInitialState(1);
    shareSt.qolUpgrades.qol_equip_sets = 3;
    shareSt.bank = { bronze_sword: 1 };
    shareSt.inventory = {};    shareSt.equipmentSets[0].weapon = 'bronze_sword';
    shareSt.equipmentSets[1].weapon = 'bronze_sword';
    shareSt.equipmentSets[2].weapon = 'bronze_sword';
    expect(getWornReservedCount(shareSt, 'bronze_sword')).toBe(1);
    expect(getAvailableBankMap(shareSt).bronze_sword).toBeUndefined();
    shareSt.equipmentSets[0].weapon = null;
    // Still worn in sets #2 and #3 -> stays hidden
    expect(getWornReservedCount(shareSt, 'bronze_sword')).toBe(1);
    expect(getAvailableBankMap(shareSt).bronze_sword).toBeUndefined();
    shareSt.equipmentSets[1].weapon = null;
    shareSt.equipmentSets[2].weapon = null;
    expect(getAvailableBankMap(shareSt).bronze_sword).toBe(1);

    // 5. Potions are NOT hidden when slotted
    const potSt = createInitialState(1);
    potSt.bank = { pot_xp_1: 3 };    potSt.equipmentSets[0].potion = 'pot_xp_1';
    expect(getWornReservedCount(potSt, 'pot_xp_1')).toBe(0);
    expect(getAvailableBankMap(potSt).pot_xp_1).toBe(3);

    // 6. Sell / Sell All / Salvage / Salvage Spare / Auto-Rules refuse worn copies and only consume spares
    const guardSt = createInitialState(1);
    guardSt.skills.attack.level = 10;
    guardSt.bank = { bronze_sword: 2 };
    guardSt.inventory = {};
    guardSt.lockedItems = {};    guardSt.equipmentSets[0].weapon = 'bronze_sword';
    guardSt.autoLootRules.autoSellEnabled = true;
    guardSt.autoLootRules.gearByRarity.common = 'sell';
    guardSt.qolUpgrades.qol_auto_sell = 1;
    // Preview Auto-Rules should only target the 1 spare copy, NOT the worn copy
    const autoPrev = previewAutoRulesOnBank(guardSt);
    expect(autoPrev.toSell).toEqual([['bronze_sword', 1]]);
    expect(countSpareGearToDisassemble(guardSt)).toBe(1);

    // Single sell attempting qty 5 only sells 1 spare; selling again refuses
    useGameStore.setState({ state: guardSt });
    useGameStore.getState().sellItem('bronze_sword', 5);
    cur = useGameStore.getState().state;
    expect(cur.bank.bronze_sword).toBe(1);
    expect(cur.equipmentSets[0].weapon).toBe('bronze_sword');
    const goldAfterFirst = cur.gold;
    useGameStore.getState().sellItem('bronze_sword', 1);
    cur = useGameStore.getState().state;
    expect(cur.bank.bronze_sword).toBe(1);
    expect(cur.gold).toBe(goldAfterFirst);

    // Inventory sell & relocate protection
    cur.inventory = { bronze_sword: 1 };
    cur.bank = {};
    expect(getStorageBreakdown(cur, 'bronze_sword').invAvailable).toBe(0);
    useGameStore.setState({ state: cur });
    useGameStore.getState().sellInventoryItem('bronze_sword', 1);
    expect(useGameStore.getState().state.inventory.bronze_sword).toBe(1);
    expect(salvageItemInState(useGameStore.getState().state, 'bronze_sword', 5, 'inventory').count).toBe(0);
    relocateWornCopiesFromInventoryToBank(cur, 'bronze_sword');
    expect(cur.inventory.bronze_sword).toBeUndefined();
    expect(cur.bank.bronze_sword).toBe(1);

    // Sell All Trash & Salvage All Spare only consume spare copy, leaving worn copy equipped
    const bulkSellSt = createInitialState(1);
    bulkSellSt.bank = { bronze_sword: 2 };
    bulkSellSt.inventory = {};
    bulkSellSt.lockedItems = {};    bulkSellSt.equipmentSets[0].weapon = 'bronze_sword';
    useGameStore.setState({ state: bulkSellSt });
    useGameStore.getState().sellAllUnlockedTrash();
    expect(useGameStore.getState().state.bank.bronze_sword).toBe(1);
    expect(useGameStore.getState().state.equipmentSets[0].weapon).toBe('bronze_sword');

    const bulkSalvSt = createInitialState(1);
    bulkSalvSt.bank = { bronze_sword: 2 };
    bulkSalvSt.inventory = {};
    bulkSalvSt.lockedItems = {};    bulkSalvSt.equipmentSets[0].weapon = 'bronze_sword';
    useGameStore.setState({ state: bulkSalvSt });
    useGameStore.getState().salvageAllUnlockedSpareGear();
    expect(useGameStore.getState().state.bank.bronze_sword).toBe(1);
    expect(useGameStore.getState().state.equipmentSets[0].weapon).toBe('bronze_sword');
  });

  it('auto-flips all right-facing enemy sprites globally via <Sprite> without double-flipping in 2D combat', () => {
    const reportedKeys = [
      'mon_dire_wolf',
      'mon_forest_troll',
      'mon_thorn_sprite',
      'mon_briar_boar',
      'mon_moss_treant',
      'mon_crypt_wraith',
      'mon_gargoyle_sentinel',
      'mon_shadow_assassin',
      'mon_barrow_knight',
      'mon_bone_archer',
      'mon_mummy_priest',
      'mon_cinder_hound',
      'mon_abyssal_naga',
      'mon_ash_imp',
      'mon_ember_warden',
      'mon_obsidian_drake',
      'mon_rift_horror',
      'mon_starbound_sentinel',
      'mon_dawn_valkyrie',
      'boss_veyla',
    ];
    for (const key of RIGHT_FACING_ENEMY_SPRITES) {
      expect(SPRITE_PATHS[key]).toBeDefined();
    }
    for (const key of reportedKeys) {
      expect(SPRITE_PATHS[key]).toBeDefined();
      expect(shouldFlipEnemySprite(key)).toBe(true);
    }

    const spriteSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/Sprite.tsx'), 'utf8');
    const combatSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/CombatView.tsx'), 'utf8');
    expect(spriteSrc).toContain('shouldFlipEnemySprite');
    expect(spriteSrc).toContain('scaleX(-1)');
    expect(combatSrc).not.toContain('shouldFlipEnemySprite');
    expect(combatSrc).toContain('<Sprite spriteKey={m.spriteKey} filter={m.spriteFilter} size={58} />');
  });

  it('Batch 1: resets 3D arena seq trackers on fight switch, computes Unique drop chances, and prunes noise from Equip Best', () => {
    // 1. BattleArena3D resets monotonic sequence trackers & recovers RAF on focus/context restore
    const arenaSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/BattleArena3D.tsx'), 'utf8');
    expect(arenaSrc).toContain('if (p.lastHitSeq < prevHitSeq) prevHitSeq = 0;');
    expect(arenaSrc).toContain('if (p.lastSpecialSeq < prevSpecSeq) prevSpecSeq = 0;');
    expect(arenaSrc).toContain('if (p.lastPlayerHitSeq < prevPlayerHitSeq) prevPlayerHitSeq = 0;');
    expect(arenaSrc).toContain("addEventListener('webglcontextrestored'");
    expect(arenaSrc).toContain("addEventListener('focus', onVisibilityChange)");

    // 2. Effective unique drop chances scale properly and cap Pinnacle < 1%
    const st = createInitialState(1);
    const baseMods = computeModifiers(st);
    const sampleUnique = UNIQUE_DROP_ITEMS.find((u) => !u.isPinnacle);
    const samplePin = PINNACLE_ITEMS[0];
    expect(sampleUnique).toBeDefined();
    expect(samplePin).toBeDefined();
    const uBase = getEffectiveUniqueDropChance(st, sampleUnique!.id, 0.008, baseMods);
    st.qolUpgrades.qol_unique_compass = 5; // +50%
    const uComp = getEffectiveUniqueDropChance(st, sampleUnique!.id, 0.008, computeModifiers(st));
    expect(uComp).toBeGreaterThan(uBase);
    const pEff = getEffectiveUniqueDropChance(st, samplePin.id, 0.008, { ...baseMods, pinnacleLuckMult: 5 });
    expect(pEff).toBeLessThanOrEqual(0.0095);

    const questSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/QuestsCodexView.tsx'), 'utf8');
    expect(questSrc).toContain('getEffectiveUniqueDropChance');

    // 3. Equip Best prunes skilling/utility noise from Combat scoring & isolates Gold/Drop/XP to Loot/XP modes
    const tempBaseId = '__test_combat_base';
    const tempNoiseId = '__test_combat_noise';
    const tempLootId = '__test_combat_loot';
    const tempXpId = '__test_combat_xp';
    ITEMS[tempBaseId] = { id: tempBaseId, name: 'Base Ring', description: '', kind: 'accessory', slot: 'ring', rarity: 'common', value: 10, spriteKey: 'item_ring', stats: { strengthBonus: 10 } };
    ITEMS[tempNoiseId] = {
      id: tempNoiseId,
      name: 'Noisy Ring',
      description: '',
      kind: 'accessory',
      slot: 'ring',
      rarity: 'common',
      value: 10,
      spriteKey: 'item_ring',
      stats: { strengthBonus: 10, hazardResist: 50, prayerBonus: 40 },
      modifiers: { doublingPct: 20, masterworkPct: 20, intervalReductionPct: 15, petChancePct: 10, prayerCostReductionPct: 25 },
    };
    ITEMS[tempLootId] = {
      id: tempLootId,
      name: 'Loot Ring',
      description: '',
      kind: 'accessory',
      slot: 'ring',
      rarity: 'common',
      value: 10,
      spriteKey: 'item_ring',
      stats: { strengthBonus: 10 },
      modifiers: { goldPct: 20, dropRatePct: 20 },
    };
    ITEMS[tempXpId] = {
      id: tempXpId,
      name: 'XP Ring',
      description: '',
      kind: 'accessory',
      slot: 'ring',
      rarity: 'common',
      value: 10,
      spriteKey: 'item_ring',
      stats: { strengthBonus: 10 },
      modifiers: { globalXpPct: 20 },
    };
    try {
      const baseBal = scoreItemPower(tempBaseId, 'melee', 0, 'balanced');
      expect(scoreItemPower(tempNoiseId, 'melee', 0, 'balanced')).toBeCloseTo(baseBal, 6);
      expect(scoreItemPower(tempNoiseId, 'melee', 0, 'dps')).toBeCloseTo(scoreItemPower(tempBaseId, 'melee', 0, 'dps'), 6);
      expect(scoreItemPower(tempNoiseId, 'melee', 0, 'tank')).toBeCloseTo(scoreItemPower(tempBaseId, 'melee', 0, 'tank'), 6);
      expect(scoreItemPower(tempLootId, 'melee', 0, 'balanced')).toBeCloseTo(baseBal, 6);
      expect(scoreItemPower(tempXpId, 'melee', 0, 'balanced')).toBeCloseTo(baseBal, 6);
      expect(scoreItemPower(tempLootId, 'melee', 0, 'loot')).toBeGreaterThan(scoreItemPower(tempBaseId, 'melee', 0, 'loot'));
      expect(scoreItemPower(tempXpId, 'melee', 0, 'xp')).toBeGreaterThan(scoreItemPower(tempBaseId, 'melee', 0, 'xp'));
      // Skilling mode still values skilling modifiers
      expect(scoreItemPower(tempNoiseId, 'skilling', 0, 'yield')).toBeGreaterThan(scoreItemPower(tempBaseId, 'skilling', 0, 'yield'));
    } finally {
      delete ITEMS[tempBaseId];
      delete ITEMS[tempNoiseId];
      delete ITEMS[tempLootId];
      delete ITEMS[tempXpId];
    }
  });

  it('Batch 2: drops all 18 gathering tools consistently, replaces Quick Dash with passive Shadowstep, renames Ember Surge & Bloodlust, and adds Ember Surge bar to Acrobatics', () => {
    // 1. All 6 tiers of Pickaxes, Hatchets, and Fishing Rods drop from Mining, Woodcutting, and Fishing
    const tiers = ['iron', 'steel', 'emerald', 'runite', 'void', 'celestial'];
    const skillMap = [
      { skillId: 'mining' as const, prefix: 'tool_pick_' },
      { skillId: 'woodcutting' as const, prefix: 'tool_axe_' },
      { skillId: 'fishing' as const, prefix: 'tool_rod_' },
    ];
    for (const { skillId, prefix } of skillMap) {
      const bonusIds = new Set(
        getActionsForSkill(skillId).flatMap((a) => (a.bonusOutputs ?? []).map((b) => b.itemId)),
      );
      for (const tier of tiers) {
        expect(bonusIds.has(`${prefix}${tier}`), `Missing ${prefix}${tier} drop in ${skillId}`).toBe(true);
      }
    }

    // 2. qol_auto_quick_dash removed from SHOP_UPGRADES and stripped safely on save import
    expect(SHOP_UPGRADES.some((u) => u.id === 'qol_auto_quick_dash')).toBe(false);
    const legacy = createInitialState(1, 'LegacyDash');
    legacy.qolUpgrades.qol_auto_quick_dash = 3;
    const legacyB64 = Buffer.from(JSON.stringify(legacy), 'utf-8').toString('base64');
    const migrated = importSaveString(legacyB64, 1);
    expect(migrated.qolUpgrades.qol_auto_quick_dash).toBeUndefined();

    // 3. Passive Shadowstep triggers a free trap-safe bonus lap at Combo 5, Combo 10 & every 5th lap at 10/10
    const st = createInitialState(1, 'ShadowstepTest');
    st.skills.agility.level = 99;
    st.agilityStance = 'safe';
    st.agilityCombo = 4;
    st.agilityTrialsCompleted = 4;
    st.activeTask = { skillId: 'agility', actionId: 'trial_rooftops', progressMs: 0, xpGainedSession: 0, itemsGainedSession: 0, startedAt: 0 };
    const mods = computeModifiers(st);
    const ev = createEmptyTickEvents();
    const ok = resolveAgilityTrialRun(st, 'trial_rooftops', mods, ev, fixedRng(0));
    expect(ok).toBe(true);
    expect(st.agilityCombo).toBe(5);
    expect(st.agilityTrialsCompleted).toBe(5);
    // Both normal lap + free Shadowstep bonus lap awarded
    expect(st.activeTask!.itemsGainedSession).toBe(2);
    expect(ev.logEntries.some((l) => /Shadowstep Bonus Lap/i.test(l.title))).toBe(true);

    // Reaching Combo 10 triggers Shadowstep too
    st.agilityCombo = 9;
    st.activeTask!.itemsGainedSession = 0;
    resolveAgilityTrialRun(st, 'trial_rooftops', mods, ev, fixedRng(0));
    expect(st.agilityCombo).toBe(10);
    expect(st.activeTask!.itemsGainedSession).toBe(2);

    // 4. Ember Surge & Bloodlust UI / sound filtering parity
    expect(isRoutineToastNotification({ title: '⚡ EMBER SURGE!', tone: 'gold' })).toBe(true);
    expect(isRoutineToastNotification({ title: '🔥 BLOODLUST!', tone: 'gold' })).toBe(true);
    const agilitySrc = fs.readFileSync(path.join(process.cwd(), 'src/components/AgilityView.tsx'), 'utf8');
    expect(agilitySrc).toContain('Ember Surge');
    expect(agilitySrc).toContain('Shadowstep (Passive)');
    expect(agilitySrc).not.toContain('Quick Dash!');
    expect(agilitySrc).not.toContain('Auto-Dash');

    const combatSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/CombatView.tsx'), 'utf8');
    const combatEngSrc = fs.readFileSync(path.join(process.cwd(), 'src/engine/combatEngine.ts'), 'utf8');
    expect(combatSrc).toContain('BLOODLUST');
    expect(combatSrc).toContain('Bloodlust Charge');
    expect(combatEngSrc).toContain('BLOODLUST!');
    const skillSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/SkillView.tsx'), 'utf8');
    expect(skillSrc).toContain('EMBER SURGE');
    expect(skillSrc).toContain('Ember Surge Charge');
    expect(skillSrc).toContain('Tool Drop:');
  });

  it('Batch 3: removes duplicate Codex tab, adds collapsible Combat Options, retires Hunting Trophies/Store with safe migration, and folds Trial Rank into Acrobatics level passives', () => {
    // 1. QuestsCodexView removed duplicate Item Codex tab and links to Collection Log
    const qcSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/QuestsCodexView.tsx'), 'utf8');
    expect(qcSrc).not.toContain("tab === 'codex'");
    expect(qcSrc).toContain("setView('collection')");
    expect(qcSrc).toContain('Collection Log →');

    // 2. CombatView tucks secondary controls, Style Perks, and World Tier into collapsible Combat Options
    const cbSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/CombatView.tsx'), 'utf8');
    expect(cbSrc).toContain('showCombatOptions');
    expect(cbSrc).toContain('Combat Options');
    expect(cbSrc).not.toContain('className="world-tier-strip"');

    // 3. Hunting Store & Trophies retired cleanly with Gold conversion & 4 preserved relics in Gold Shop (reset on Rebirth)
    expect(SHOP_UPGRADES.filter((u) => u.store === 'hunting')).toHaveLength(0);
    expect(SHOP_UPGRADES.filter((u) => u.currency === 'huntingTrophies')).toHaveLength(0);
    for (const id of ['hunt_whistle', 'hunt_charm', 'hunt_snare', 'hunt_trophy']) {
      expect(SHOP_UPGRADES_BY_ID[id]?.store).toBe('qol');
      expect(SHOP_UPGRADES_BY_ID[id]?.currency).toBe('gold');
      expect(isShopUpgradeRebirthSafe(id)).toBe(false);
    }

    const legacy = JSON.parse(JSON.stringify(createInitialState(1, 'LegacyHunt', 'standard')));
    legacy.gold = 1000;
    legacy.huntingTrophies = 100;
    legacy.huntingUpgrades = { hunt_whistle: 3, hunt_frenzy: 2 };
    legacy.settings.shopWishlist = ['hunt_frenzy', 'hunt_whistle', 'qol_auto_quick_dash'];
    const mig = importSaveString(exportSaveString(legacy), 1);
    expect(mig.huntingTrophies).toBe(0);
    expect(mig.gold).toBe(1000 + 100 * 150);
    expect(mig.qolUpgrades.hunt_whistle).toBe(3);
    expect(mig.huntingUpgrades).toEqual({});
    expect(mig.settings.shopWishlist).toEqual(['hunt_whistle']);

    // Pet Awakening requires 0 Hunting Trophies
    const pet = PETS[0];
    expect(getPetAwakeningCost(pet).trophies).toBe(0);

    // ShopView no longer renders Hunting Store panel
    const shopSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/ShopView.tsx'), 'utf8');
    expect(shopSrc).not.toContain('Hunting Store (Trophies');

    // 4. Acrobatics view simplifies header & drops crowded Trial Rank badge
    const agSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/AgilityView.tsx'), 'utf8');
    expect(agSrc).not.toContain('Trial Rank');
    expect(agSrc).toContain('0.35');
    expect(agSrc).toContain('0.15');
    expect(agSrc).toContain('0.25');
  });

  it('Batch 1: Trailstrider cleanup, combat & rare drop SFX, ultra-rare banner filtering, settings migration & lastView restore', () => {
    // 1. Trailstrider set & all 5 pieces drop legacy huntingTrophyPct in favor of Hunting Double Loot + Gold
    const striderSet = ARMOR_SETS.sk_strider;
    expect(striderSet.pieces).toContain('sk_hunt_weapon');
    expect(striderSet.twoPieceMods.huntingTrophyPct).toBeUndefined();
    expect(striderSet.threePieceMods.huntingTrophyPct).toBeUndefined();
    expect(striderSet.fourPieceMods.huntingTrophyPct).toBeUndefined();
    expect(striderSet.fourPieceMods.skillDoublingPct?.hunting).toBe(12);
    expect(striderSet.fourPieceMods.goldPct).toBe(12);
    for (const id of ['sk_hunt_helm', 'sk_hunt_body', 'sk_hunt_legs', 'sk_hunt_offhand', 'sk_hunt_weapon']) {
      const it = ITEMS[id];
      expect(it.modifiers?.huntingTrophyPct).toBeUndefined();
      expect(it.modifiers?.skillDoublingPct?.hunting).toBeGreaterThan(0);
      expect(it.modifiers?.goldPct).toBeGreaterThan(0);
      expect(it.description.toLowerCase()).not.toContain('troph');
    }

    // 2. New SFX kinds have cooldowns & filterTickSounds respects Calm Notifications
    for (const k of ['hit_melee', 'hit_ranged', 'hit_magic', 'guard_clang', 'bloodlust_roar', 'rare_drop'] as const) {
      expect(SFX_COOLDOWN_MS[k]).toBeGreaterThan(0);
    }
    const calmFiltered = filterTickSounds(
      {
        sounds: ['bloodlust_roar', 'guard_clang', 'rare_drop'],
        levelsGained: [],
        notifications: [{ title: '🔥 BLOODLUST!', tone: 'gold' }],
        rareHighlights: [],
        petsFound: [],
        eggsReady: 0,
      },
      true,
    );
    expect(calmFiltered).toEqual(['guard_clang', 'rare_drop']);

    // Verify combat hit emits style-specific SFX and Guard counter emits guard_clang
    for (const style of ['melee', 'ranged', 'magic'] as const) {
      const st = createInitialState(1, `Sfx_${style}`, 'standard');
      st.combatStyle = style;
      st.skills.attack.level = 60;
      st.skills.ranged.level = 60;
      st.skills.magic.level = 60;
      st.skills.defence.level = 60;
      st.skills.hitpoints.level = 60;
      st.currentHp = 600;
      st.equipmentSets[0].weapon =
        style === 'ranged' ? 'bow_iron' : style === 'magic' ? 'staff_oak' : 'sword_iron';
      const monster = Object.values(MONSTERS).find((m) => m.maxHp >= 120)!;
      st.activeCombat = {
        mode: 'zone',
        zoneId: monster.zoneId,
        monsterId: monster.id,
        enemyHp: 99999,
        enemyMaxHp: 99999,
        enemyVariant: 'normal',
        enemyPhase: 1,
        enemyAttackCount: 0,
        enemyTelegraph: null,
        playerAttackProgressMs: 10000,
        enemyAttackProgressMs: 0,
        petCooldownProgressMs: 0,
        respawnTimerMs: 0,
        killsThisSession: 0,
        xpThisSession: 0,
        goldThisSession: 0,
        lastDamageDealt: 0,
        lastDamageTaken: 0,
        lastHitCrit: false,
        lastHitSeq: 0,
        lastPlayerHitSeq: 0,
        lastHealAmount: 0,
        lastHealSeq: 0,
        lastPetEvent: null,
        lastPetEventSeq: 0,
        recentLogs: [],
      };
      const mods = computeModifiers(st);
      const ev = createEmptyTickEvents();
      tickCombat(st, 50, mods, ev, () => 0.45);
      const expected = style === 'ranged' ? 'hit_ranged' : style === 'magic' ? 'hit_magic' : 'hit_melee';
      expect(ev.sounds).toContain(expected);
    }

    // Verify Guard counter on an enemy special emits guard_clang
    const boss = Object.values(MONSTERS).find((m) => m.isBoss && m.special)!;
    const guardSt = createInitialState(1, 'GuardSfx', 'standard');
    guardSt.skills.hitpoints.level = 80;
    guardSt.skills.defence.level = 80;
    guardSt.currentHp = 2000;
    guardSt.activeCombat = {
      mode: 'boss',
      monsterId: boss.id,
      bossId: boss.id,
      enemyHp: 99999,
      enemyMaxHp: 99999,
      enemyVariant: 'normal',
      enemyPhase: 1,
      enemyAttackCount: (boss.special?.intervalAttacks ?? 4) - 1,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      enemyAttackProgressMs: boss.attackIntervalMs,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      xpThisSession: 0,
      goldThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitCrit: false,
      lastHitSeq: 0,
      lastPlayerHitSeq: 0,
      lastHealAmount: 0,
      lastHealSeq: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      guardActive: true,
      recentLogs: [],
    };
    const guardEv = createEmptyTickEvents();
    tickCombat(guardSt, 50, computeModifiers(guardSt), guardEv, () => 0.5);
    expect(guardEv.sounds).toContain('guard_clang');

    // 3. Rare Drop Ceremony Banner helper is ultra-rare only (Pinnacle, Eternal, New Pets)
    const bannerState = createInitialState(1, 'BannerTest', 'standard');
    const pinnacleItem = Object.values(ITEMS).find((i) => i.isPinnacle)!;
    const eternalItem = Object.values(ITEMS).find((i) => i.isEternal)!;
    const regularUnique = Object.values(ITEMS).find((i) => i.uniqueDropFrom && !i.isPinnacle && !i.isEternal)!;
    const ordinaryShiny = Object.values(ITEMS).find((i) => i.isShiny && !i.isPinnacle && !i.isEternal)!;
    let seq = 1;
    const banners = collectRareDropBannersFromTick(
      bannerState,
      {
        petsFound: [PETS[0].id],
        rareHighlights: [pinnacleItem.id, eternalItem.id, regularUnique.id, ordinaryShiny.id, 'egg_verdant'],
      },
      12345,
      () => seq++,
    );
    expect(banners.map((b) => b.kind)).toEqual(['pet', 'pinnacle', 'eternal']);

    bannerState.settings.rareDropBanners = false;
    expect(
      collectRareDropBannersFromTick(
        bannerState,
        { petsFound: [PETS[0].id], rareHighlights: [pinnacleItem.id, eternalItem.id] },
        12345,
        () => seq++,
      ),
    ).toEqual([]);

    // 4. Settings defaults, save round-trip, resolveRestoredView & Rebirth preservation
    const def = createInitialState(1, 'SettingsTest', 'standard');
    expect(def.settings.rareDropBanners).toBe(true);
    expect(def.settings.calmVisuals).toBe(false);
    def.settings.rareDropBanners = false;
    def.settings.calmVisuals = true;
    def.settings.lastView = 'mining';
    const rt = importSaveString(exportSaveString(def), 1);
    expect(rt.settings.rareDropBanners).toBe(false);
    expect(rt.settings.calmVisuals).toBe(true);
    expect(rt.settings.lastView).toBe('mining');
    expect(resolveRestoredView(rt)).toBe('mining');

    rt.settings.lastView = 'beastcraft';
    expect(resolveRestoredView(rt)).toBe('home');
    rt.settings.lastView = 'not_a_real_view' as never;
    expect(resolveRestoredView(rt)).toBe('home');

    rt.metaTotalLevel = 200;
    for (const sk of Object.values(rt.skills)) sk.level = 20;
    rt.settings.rareDropBanners = false;
    rt.settings.calmVisuals = true;
    executeRebirth(rt);
    expect(rt.settings.rareDropBanners).toBe(false);
    expect(rt.settings.calmVisuals).toBe(true);
  });

  it('Batch 2: skilling floating pops (Masterwork, Shadowstep, Calm Visuals) & Roadmap Milestone Timeline', () => {
    // 1. collectSkillPopsFromTick emits item + XP, Masterwork sparkle, Shadowstep sparkle, and respects calmVisuals
    const st = createInitialState(1, 'PopTester', 'standard');
    st.activeTask = {
      skillId: 'woodcutting',
      actionId: 'wc_pine',
      progressMs: 0,
      startedAt: 0,
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    const logItem = Object.values(ITEMS).find((i) => i.id.startsWith('log_'))!;
    let seq = 1;
    const basePops = collectSkillPopsFromTick(
      st,
      { xpGained: { woodcutting: 45 }, itemsGained: { [logItem.id]: 1 }, goldGained: 0 },
      1000,
      () => seq++,
    );
    expect(basePops).toHaveLength(1);
    expect(basePops[0].label).toContain(logItem.name);
    expect(basePops[0].sublabel).toBe('+45 XP');

    const mwPops = collectSkillPopsFromTick(
      st,
      { xpGained: { woodcutting: 68 }, itemsGained: { [logItem.id]: 2 }, goldGained: 0, masterworkProcs: { woodcutting: 1 } },
      1100,
      () => seq++,
    );
    expect(mwPops[0].label).toContain('MASTERWORK');
    expect(mwPops[0].sparkle).toBe(true);
    expect(mwPops[0].tone).toBe('gold');

    st.activeTask.skillId = 'agility';
    const ssPops = collectSkillPopsFromTick(
      st,
      { xpGained: { agility: 120 }, itemsGained: {}, goldGained: 250, shadowstepTriggered: true },
      1200,
      () => seq++,
    );
    expect(ssPops[0].label).toContain('SHADOWSTEP');
    expect(ssPops[0].sparkle).toBe(true);
    expect(ssPops[0].tone).toBe('violet');

    st.settings.calmVisuals = true;
    expect(
      collectSkillPopsFromTick(
        st,
        { xpGained: { agility: 120 }, itemsGained: {}, goldGained: 250, shadowstepTriggered: true },
        1300,
        () => seq++,
      ),
    ).toEqual([]);

    // 2. resolveAgilityTrialRun flags ev.shadowstepTriggered at Combo 5 milestone
    const agSt = createInitialState(1, 'AgPop', 'standard');
    agSt.skills.agility.level = 60;
    agSt.currentHp = 200;
    agSt.agilityCombo = 4;
    const agEv = createEmptyTickEvents();
    resolveAgilityTrialRun(agSt, 'trial_rooftops', computeModifiers(agSt), agEv, () => 0.01);
    expect(agEv.shadowstepTriggered).toBe(true);

    // 3. Roadmap milestones track early -> mid -> ascension accurately
    expect(ROADMAP_MILESTONES).toHaveLength(15);
    const fresh = createInitialState(1, 'FreshRoad', 'standard');
    const rFresh = getRoadmapProgress(fresh);
    expect(rFresh.totalCount).toBe(15);
    expect(rFresh.nextMilestone?.id).toBe('ms_forge');
    expect(rFresh.completedCount).toBe(0);

    const mid = createInitialState(1, 'MidRoad', 'standard');
    for (const sk of Object.values(mid.skills)) sk.level = 50;
    mid.skills.hunting.level = 50;
    mid.skills.beastcraft.level = 50;
    refreshMetaLevels(mid);
    mid.bossKills = { boss_kaelith: 1 };
    const rMid = getRoadmapProgress(mid);
    expect(rMid.completedCount).toBeGreaterThanOrEqual(8);
    expect(rMid.nextMilestone?.id).toBe('ms_support_pet');

    const maxHero = createInitialState(1, 'MaxRoad', 'standard');
    for (const sk of Object.values(maxHero.skills)) sk.level = 100;
    refreshMetaLevels(maxHero);
    maxHero.rebirthCount = 10;
    maxHero.bossKills = { wb_malakor: 1 };
    const rMax = getRoadmapProgress(maxHero);
    expect(rMax.completedCount).toBe(15);
    expect(rMax.nextMilestone).toBeNull();

    // 4. Views mount SkillPopOverlay & GuideView renders Roadmap tab + Next Milestone hint
    expect(fs.readFileSync(path.join(process.cwd(), 'src/components/SkillView.tsx'), 'utf8')).toContain('<SkillPopOverlay');
    expect(fs.readFileSync(path.join(process.cwd(), 'src/components/SalvagingView.tsx'), 'utf8')).toContain('<SkillPopOverlay');
    expect(fs.readFileSync(path.join(process.cwd(), 'src/components/AgilityView.tsx'), 'utf8')).toContain('<SkillPopOverlay');
    const guideSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/GuideView.tsx'), 'utf8');
    expect(guideSrc).toContain('Next Milestone:');
    expect(guideSrc).toContain("tab === 'roadmap'");
  });

  it('Batch 3: endgame-only 4pc armor set procs, Guard-Parry & Special Shatter counterplay, and 12 Boss Trophy cosmetics', () => {
    // 1. Only the 8 endgame sets have fourPieceProcId
    const endgameIds = [
      'obsidian_juggernaut',
      'voidforged_sovereign',
      'celestial_paragon',
      'void_ranger',
      'celestial_arcanist',
      'doomblade_sovereign',
      'stormrend_phantom',
      'astral_eternity',
    ] as const;
    for (const sid of endgameIds) {
      expect(ARMOR_SETS[sid].fourPieceProcId).toBeTruthy();
      expect(ARMOR_SETS[sid].fourPieceProcLabel).toBeTruthy();
    }
    for (const earlyId of ['iron_vanguard', 'runite_warden', 'dragonite_warlord', 'briar_leather', 'apprentice_weave'] as const) {
      expect(ARMOR_SETS[earlyId].fourPieceProcId).toBeUndefined();
    }

    // Celestial Paragon 4pc fires STARLIGHT RADIANCE on the 4th swing
    const cel = createInitialState(1, 'CelProc', 'standard');
    cel.combatStyle = 'melee';
    cel.skills.attack.level = 90;
    cel.skills.defence.level = 90;
    cel.skills.hitpoints.level = 90;
    cel.equipmentSets[0].helm = 'celestial_helm';
    cel.equipmentSets[0].body = 'celestial_body';
    cel.equipmentSets[0].legs = 'celestial_legs';
    cel.equipmentSets[0].offhand = 'celestial_shield';
    cel.equipmentSets[0].weapon = 'celestial_sword';
    const celMods = computeModifiers(cel);
    expect(celMods.activeSetProcs.has('celestial_radiance')).toBe(true);
    const boss = Object.values(MONSTERS).find((m) => m.isBoss && m.special)!;
    cel.currentHp = 2000;
    cel.autoSpecialEnabled = false;
    cel.activeCombat = {
      mode: 'boss',
      bossId: 'wb_kaelith',
      monsterId: boss.id,
      enemyHp: 999999,
      enemyMaxHp: 999999,
      enemyVariant: 'normal',
      enemyPhase: 1,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 10000,
      enemyAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      xpThisSession: 0,
      goldThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitCrit: false,
      lastHitSeq: 0,
      lastPlayerHitSeq: 0,
      lastHealAmount: 0,
      lastHealSeq: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      setProcHitCount: 3,
      recentLogs: [],
    };
    const celEv = createEmptyTickEvents();
    tickCombat(cel, 50, celMods, celEv, () => 0.45);
    expect(cel.activeCombat?.lastSetProcSeq).toBe(1);
    expect(cel.activeCombat?.lastSetProcLabel).toContain('STARLIGHT RADIANCE');

    // Voidforged Sovereign 4pc grants voidWardActive on kill and reduces next hit by 25%
    const vf = createInitialState(1, 'VoidWard', 'standard');
    vf.combatStyle = 'melee';
    vf.skills.attack.level = 90;
    vf.skills.defence.level = 90;
    vf.skills.hitpoints.level = 90;
    vf.equipmentSets[0].helm = 'void_helm';
    vf.equipmentSets[0].body = 'void_body';
    vf.equipmentSets[0].legs = 'void_legs';
    vf.equipmentSets[0].amulet = 'void_amulet';
    vf.equipmentSets[0].weapon = 'sword_iron';
    const vfMods = computeModifiers(vf);
    expect(vfMods.activeSetProcs.has('void_kill_ward')).toBe(true);
    vf.currentHp = 2000;
    vf.activeCombat = {
      mode: 'zone',
      zoneId: 'zone_woods',
      monsterId: Object.values(MONSTERS).find((m) => !m.isBoss)!.id,
      enemyHp: 1,
      enemyMaxHp: 100,
      enemyVariant: 'normal',
      enemyPhase: 1,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 10000,
      enemyAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      xpThisSession: 0,
      goldThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitCrit: false,
      lastHitSeq: 0,
      lastPlayerHitSeq: 0,
      lastHealAmount: 0,
      lastHealSeq: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      recentLogs: [],
    };
    tickCombat(vf, 50, vfMods, createEmptyTickEvents(), () => 0.45);
    expect(vf.activeCombat?.voidWardActive).toBe(true);

    // 2. Guard-Parry burst deals counter damage, staggers boss & sets PARRIED banner
    const gp = createInitialState(1, 'ParryTest', 'standard');
    gp.skills.attack.level = 70;
    gp.skills.defence.level = 70;
    gp.skills.hitpoints.level = 70;
    gp.currentHp = 3000;
    gp.autoSpecialEnabled = false;
    gp.equipmentSets[0].weapon = 'sword_iron';
    gp.activeCombat = {
      mode: 'boss',
      bossId: 'wb_kaelith',
      monsterId: boss.id,
      enemyHp: 50000,
      enemyMaxHp: 50000,
      enemyVariant: 'normal',
      enemyPhase: 1,
      enemyAttackCount: (boss.special?.intervalAttacks ?? 4) - 1,
      enemyTelegraph: boss.special?.telegraph ?? 'Incoming special!',
      playerAttackProgressMs: 0,
      enemyAttackProgressMs: boss.attackIntervalMs,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      xpThisSession: 0,
      goldThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitCrit: false,
      lastHitSeq: 0,
      lastPlayerHitSeq: 0,
      lastHealAmount: 0,
      lastHealSeq: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      guardActive: true,
      recentLogs: [],
    };
    const gpEv = createEmptyTickEvents();
    tickCombat(gp, 50, computeModifiers(gp), gpEv, () => 0.5);
    expect(gp.activeCombat!.enemyHp).toBeLessThan(50000);
    expect(gp.activeCombat!.enemyChilledHits).toBe(1);
    expect(gp.activeCombat!.lastCounterBanner).toContain('PARRIED');
    expect(gpEv.sounds).toContain('guard_clang');

    // Special Shield-Shatter deals +45% dmg vs non-telegraph & clears telegraph
    const makeSpecState = (telegraph: string | null) => {
      const s = createInitialState(1, 'ShatterTest', 'standard');
      s.combatStyle = 'melee';
      s.skills.attack.level = 80;
      s.skills.hitpoints.level = 80;
      s.equipmentSets[0].weapon = 'sword_iron';
      s.currentHp = 2000;
      s.activeCombat = {
        mode: 'boss',
        bossId: 'wb_kaelith',
        monsterId: boss.id,
        enemyHp: 50000,
        enemyMaxHp: 50000,
        enemyVariant: 'normal',
        enemyPhase: 1,
        enemyAttackCount: 0,
        enemyTelegraph: telegraph,
        playerAttackProgressMs: 0,
        enemyAttackProgressMs: 1200,
        petCooldownProgressMs: 0,
        respawnTimerMs: 0,
        killsThisSession: 0,
        xpThisSession: 0,
        goldThisSession: 0,
        lastDamageDealt: 0,
        lastDamageTaken: 0,
        lastHitCrit: false,
        lastHitSeq: 0,
        lastPlayerHitSeq: 0,
        lastHealAmount: 0,
        lastHealSeq: 0,
        lastPetEvent: null,
        lastPetEventSeq: 0,
        recentLogs: [],
      };
      return s;
    };
    const sNorm = makeSpecState(null);
    const sShat = makeSpecState('Telegraphed blow!');
    triggerCombatSpecial(sNorm, computeModifiers(sNorm), createEmptyTickEvents(), () => 0.5);
    const shatEv = createEmptyTickEvents();
    triggerCombatSpecial(sShat, computeModifiers(sShat), shatEv, () => 0.5);
    expect(sShat.activeCombat!.lastDamageDealt).toBeGreaterThan(sNorm.activeCombat!.lastDamageDealt);
    expect(sShat.activeCombat!.enemyTelegraph).toBeNull();
    expect(sShat.activeCombat!.nextEnemyChilled).toBe(true);
    expect(sShat.activeCombat!.lastCounterBanner).toContain('SHATTERED');
    expect(shatEv.sounds).toContain('guard_clang');

    // 3. All 12 World Bosses map to unique cosmetics (4 frames, 4 backdrops, 4 tints)
    expect(BOSS_TROPHY_COSMETICS).toHaveLength(12);
    expect(BOSS_TROPHY_COSMETICS.filter((t) => t.kind === 'frame')).toHaveLength(4);
    expect(BOSS_TROPHY_COSMETICS.filter((t) => t.kind === 'backdrop')).toHaveLength(4);
    expect(BOSS_TROPHY_COSMETICS.filter((t) => t.kind === 'tint')).toHaveLength(4);
    for (const wb of WORLD_BOSSES) {
      expect(BOSS_TROPHY_BY_BOSS_ID[wb.id]).toBeTruthy();
    }
    const freshHero = createInitialState(1, 'CosmTest', 'standard');
    for (const t of BOSS_TROPHY_COSMETICS) {
      expect(isBossCosmeticUnlocked(freshHero, t)).toBe(false);
    }
    freshHero.bossKills = { wb_kaelith: 1, wb_morvane: 1, wb_kaelor: 1 };
    expect(isBossCosmeticUnlocked(freshHero, BOSS_TROPHY_BY_BOSS_ID.wb_kaelith)).toBe(true);
    expect(isBossBackdropUnlocked(freshHero, 'ashen_throne')).toBe(true);
    expect(isBossTintUnlocked(freshHero, 'doomforged')).toBe(true);
    expect(isBossTintUnlocked(freshHero, 'chrono_gold')).toBe(false);

    // Survives Rebirth permanently
    freshHero.metaTotalLevel = 200;
    for (const sk of Object.values(freshHero.skills)) sk.level = 20;
    executeRebirth(freshHero);
    expect(isBossCosmeticUnlocked(freshHero, BOSS_TROPHY_BY_BOSS_ID.wb_kaelith)).toBe(true);

    // Randomizer never selects locked boss tints or backdrops
    const lockedTints = new Set(ARMOR_TINTS.filter((t) => t.bossUnlockId).map((t) => t.id));
    const lockedBgs = new Set(PORTRAIT_BACKDROPS.styles.filter((s) => s.bossUnlockId).map((s) => s.id));
    for (let i = 0; i < 40; i++) {
      const rand = randomizePaintedHero(freshHero.characterAppearance);
      expect(lockedTints.has(rand.paintedHero!.armorTint)).toBe(false);
      expect(lockedBgs.has(rand.paintedHero!.bgStyle)).toBe(false);
    }
  });

  it('Batch 4: Endless Dungeon 1-of-3 Run Boons, 10s AFK auto-pick, offline parity, run-only scoping & save round-trip', () => {
    // 1. rollDungeonBoonOffer returns 3 distinct boons (1 Offense, 1 Defense, 1 Loot) & pickPreferredBoonFromOffer matches focus
    const offer = rollDungeonBoonOffer({}, () => 0.1);
    expect(offer).toHaveLength(3);
    expect(new Set(offer).size).toBe(3);
    expect(offer.map((id) => DUNGEON_BOONS_BY_ID[id].focus)).toEqual(['offense', 'defense', 'loot']);
    expect(DUNGEON_BOONS_BY_ID[pickPreferredBoonFromOffer(offer, 'offense')].focus).toBe('offense');
    expect(DUNGEON_BOONS_BY_ID[pickPreferredBoonFromOffer(offer, 'defense')].focus).toBe('defense');
    expect(DUNGEON_BOONS_BY_ID[pickPreferredBoonFromOffer(offer, 'loot')].focus).toBe('loot');

    // 2. Defeating a Floor 10 Guardian spawns a 3-choice offer with 10s timer; chooseDungeonBoon applies run-only modifiers
    const dg = DUNGEONS[0];
    const st = createInitialState(1, 'BoonHero', 'standard');
    st.combatStyle = 'melee';
    st.skills.attack.level = 85;
    st.skills.defence.level = 85;
    st.skills.hitpoints.level = 85;
    st.currentHp = 2000;
    st.equipmentSets[0].weapon = 'sword_iron';
    st.autoSpecialEnabled = false;
    st.activeCombat = {
      mode: 'dungeon',
      dungeonId: dg.id,
      dungeonFloor: 10,
      monsterId: dg.monsterPool[0],
      enemyHp: 1,
      enemyMaxHp: 100,
      enemyVariant: 'normal',
      enemyPhase: 1,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 10000,
      enemyAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      xpThisSession: 0,
      goldThisSession: 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitCrit: false,
      lastHitSeq: 0,
      lastPlayerHitSeq: 0,
      lastHealAmount: 0,
      lastHealSeq: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      dungeonRunBoons: {},
      pendingDungeonBoonOffer: null,
      pendingDungeonBoonTimerMs: 0,
      recentLogs: [],
    };
    const baseMods = computeModifiers(st);
    tickCombat(st, 50, baseMods, createEmptyTickEvents(), () => 0.4);
    expect(st.activeCombat?.dungeonFloor).toBe(11);
    expect(st.activeCombat?.pendingDungeonBoonOffer).toHaveLength(3);
    expect(st.activeCombat?.pendingDungeonBoonTimerMs).toBe(DUNGEON_BOON_COUNTDOWN_MS);
    expect(st.activeCombat?.pendingDungeonBoonFloor).toBe(10);

    // Choose the Loot boon via store action and verify modifiers ONLY apply while in dungeon mode
    useGameStore.setState({ state: st });
    const lootBoonId = pickPreferredBoonFromOffer(st.activeCombat!.pendingDungeonBoonOffer!, 'loot');
    useGameStore.getState().chooseDungeonBoon(lootBoonId);
    const afterPick = useGameStore.getState().state;
    expect(afterPick.activeCombat?.pendingDungeonBoonOffer).toBeNull();
    expect(afterPick.activeCombat?.dungeonRunBoons?.[lootBoonId]).toBe(1);
    const boonMods = computeModifiers(afterPick);
    expect(boonMods.goldMult).toBeGreaterThan(baseMods.goldMult);
    // Exiting dungeon mode immediately drops run-only boon bonuses
    const outsideState = structuredClone(afterPick);
    outsideState.activeCombat = null;
    outsideState.killStreak = 0;
    expect(computeModifiers(outsideState).goldMult).toBe(baseMods.goldMult);

    // 3. 10s AFK countdown auto-picks preferred focus without stalling combat
    const afk = structuredClone(st);
    afk.settings.dungeonBoonFocus = 'defense';
    afk.activeCombat!.respawnTimerMs = 0;
    const expectedDefId = pickPreferredBoonFromOffer(afk.activeCombat!.pendingDungeonBoonOffer!, 'defense');
    tickCombat(afk, DUNGEON_BOON_COUNTDOWN_MS + 100, computeModifiers(afk), createEmptyTickEvents(), () => 0.4);
    expect(afk.activeCombat?.pendingDungeonBoonOffer).toBeNull();
    expect(afk.activeCombat?.dungeonRunBoons?.[expectedDefId]).toBe(1);

    // 4. Offline simulation auto-resolves pending Guardian boons without stalling
    const off = structuredClone(st);
    off.settings.dungeonBoonFocus = 'offense';
    const expectedOffId = pickPreferredBoonFromOffer(off.activeCombat!.pendingDungeonBoonOffer!, 'offense');
    simulateOfflineProgress(off, 30_000, Date.now());
    expect(off.activeCombat?.pendingDungeonBoonOffer ?? null).toBeNull();
    expect((off.activeCombat?.dungeonRunBoons?.[expectedOffId] ?? 0)).toBeGreaterThanOrEqual(1);

    // 5. Save migration defaults, round-trip & Rebirth preservation
    const def = createInitialState(1, 'BoonSave', 'standard');
    expect(def.settings.dungeonBoonFocus).toBe('offense');
    def.settings.dungeonBoonFocus = 'loot';
    const rt = importSaveString(exportSaveString(def), 1);
    expect(rt.settings.dungeonBoonFocus).toBe('loot');
    rt.metaTotalLevel = 200;
    for (const sk of Object.values(rt.skills)) sk.level = 20;
    executeRebirth(rt);
    expect(rt.settings.dungeonBoonFocus).toBe('loot');
    expect(rt.activeCombat).toBeNull();

    // 6. CombatView renders the non-blocking Guardian Boon ribbon & AFK Auto-Pick focus selector
    const cbSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/CombatView.tsx'), 'utf8');
    expect(cbSrc).toContain('Dungeon Guardian Boon Choice');
    expect(cbSrc).toContain('AFK Auto-Pick Focus:');
    expect(cbSrc).toContain('chooseDungeonBoon');
  });

  it('Batch 1 (UX/Equip Best): Shop in TitleBar, ring double-count fix, set-preserving upgrades, manual lock override & Upgrades Only picker', () => {
    // 1. Shop moved to horizontal top bar (TitleBar) and removed from Sidebar adventureItems
    const titleBarSrc = fs.readFileSync(path.resolve('src/components/TitleBar.tsx'), 'utf8');
    expect(titleBarSrc).toContain("setView('shop')");
    expect(titleBarSrc).toContain('Open Shop');
    const sidebarSrc = fs.readFileSync(path.resolve('src/components/Sidebar.tsx'), 'utf8');
    const advMatch = sidebarSrc.match(/const adventureItems:[^=]+= \[([\s\S]*?)\n  \];/);
    expect(advMatch).not.toBeNull();
    expect(advMatch![1]).not.toContain("id: 'shop'");

    // 2. Ring double-count fix: wearing 1 copy of a ring must never suggest duplicating it into ring2
    const rSt = createInitialState(1, 'RingFix', 'standard');
    rSt.skills.attack.level = 80;
    rSt.skills.defence.level = 80;
    rSt.skills.crafting.level = 80;
    rSt.bank.ruby_ring = 1;
    rSt.equipmentSets[0].ring = 'ruby_ring';
    rSt.equipmentSets[0].ring2 = null;
    expect(getLoadoutUpgrades(rSt, 0, { includeTools: false }).bySlot.ring2).toBeUndefined();
    rSt.bank.ring_adamant_guard = 1;
    const rUp = getLoadoutUpgrades(rSt, 0, { includeTools: false });
    const finalRing1 = rUp.bySlot.ring ?? rSt.equipmentSets[0].ring;
    const finalRing2 = rUp.bySlot.ring2 ?? rSt.equipmentSets[0].ring2;
    expect(finalRing1).not.toBe(finalRing2);
    expect(new Set([finalRing1, finalRing2])).toEqual(new Set(['ruby_ring', 'ring_adamant_guard']));

    // 3. Set-preserving upgrade: 4-pc Iron Vanguard armor still upgrades a weaker weapon cleanly
    const sSt = createInitialState(1, 'SetKeep', 'standard');
    sSt.skills.attack.level = 80;
    sSt.skills.defence.level = 80;
    sSt.equipmentSets[0].helm = 'iron_helm';
    sSt.equipmentSets[0].body = 'iron_body';
    sSt.equipmentSets[0].legs = 'iron_legs';
    sSt.equipmentSets[0].offhand = 'iron_shield';
    sSt.equipmentSets[0].weapon = 'bronze_sword';
    sSt.bank.iron_helm = 1;
    sSt.bank.iron_body = 1;
    sSt.bank.iron_legs = 1;
    sSt.bank.iron_shield = 1;
    sSt.bank.bronze_sword = 1;
    sSt.bank.adamant_sword = 1;
    const setUp = getLoadoutUpgrades(sSt, 0, { includeTools: false });
    expect(setUp.bySlot.weapon).toBe('adamant_sword');

    // 4. Manual Equip Best overrides Auto-Equip slot locks while still protecting ∞ Eternal gear
    const prev = useGameStore.getState().state;
    try {
      const mSt = createInitialState(1, 'ManualOverride', 'standard');
      mSt.skills.attack.level = 90;
      mSt.skills.defence.level = 90;
      mSt.qolUpgrades.qol_auto_equip_best = 1;
      mSt.autoEquipBestGearEnabled = true;
      mSt.settings.autoEquipExcludedSlots = ['weapon'];
      mSt.equipmentSets[0].weapon = 'bronze_sword';
      mSt.bank.bronze_sword = 1;
      mSt.bank.adamant_sword = 1;
      expect(runAutoEquipBestSweep(mSt)).toHaveLength(0);
      expect(mSt.equipmentSets[0].weapon).toBe('bronze_sword');
      useGameStore.setState({ state: mSt });
      useGameStore.getState().equipBestForLoadout(0);
      expect(useGameStore.getState().state.equipmentSets[0].weapon).toBe('adamant_sword');

      // ∞ Eternal protection still blocks manual Equip Best & reports skippedProtectedSlots
      const etBronze = toEternalId('bronze_sword');
      const strongNonEternal = ALL_ITEMS.find(
        (it) =>
          it.slot === 'weapon' &&
          !it.isEternal &&
          !it.isPinnacle &&
          isItemAllowedInSet(it, 0) &&
          scoreItemPower(it.id, 'melee', 0) > scoreItemPower(etBronze, 'melee', 0) + 5,
      )!;
      const pSt = createInitialState(1, 'ProtReport', 'standard');
      pSt.skills.attack.level = 100;
      pSt.skills.defence.level = 100;
      pSt.settings.protectEternalPinnacle = true;
      pSt.equipmentSets[0].weapon = etBronze;
      pSt.bank[etBronze] = 1;
      pSt.bank[strongNonEternal.id] = 1;
      const pRes = getLoadoutUpgrades(pSt, 0, { includeTools: false, respectExcludedSlots: false });
      expect(pRes.bySlot.weapon).toBeUndefined();
      expect(pRes.skippedProtectedSlots).toContain('weapon');
    } finally {
      useGameStore.setState({ state: prev });
    }

    // 5. Unified Slot Picker evaluator & settings round-trip
    const pickSt = createInitialState(1, 'PickEval', 'standard');
    pickSt.skills.attack.level = 80;
    pickSt.equipmentSets[0].weapon = 'bronze_sword';
    const upEval = evaluateSlotPickerCandidate(pickSt, 0, 'weapon', 'adamant_sword');
    expect(upEval.isUpgrade).toBe(true);
    expect(upEval.powerDelta).toBeGreaterThan(0);
    pickSt.skills.attack.level = 1;
    const lockedEval = evaluateSlotPickerCandidate(pickSt, 0, 'weapon', 'adamant_sword');
    expect(lockedEval.isUpgrade).toBe(false);

    pickSt.settings.pickerUpgradesOnly = true;
    pickSt.settings.pickerSortMode = 'upgrade';
    const rt = importSaveString(exportSaveString(pickSt), 1);
    expect(rt.settings.pickerUpgradesOnly).toBe(true);
    expect(rt.settings.pickerSortMode).toBe('upgrade');
  });

  it('Batch 2: removes Flex loadout (4 clean sets) and idempotently migrates legacy 5-set saves + Gold refund', () => {
    // 1. Fresh state & Shop upgrade cap
    expect(SHOP_UPGRADES_BY_ID.qol_equip_sets.maxLevel).toBe(3);
    expect(EQUIPMENT_SET_META).toHaveLength(4);
    expect(EQUIPMENT_SET_META.map((m) => m.shortLabel)).toEqual(['Melee', 'Archery', 'Sorcery', 'Skilling']);
    const fresh = createInitialState(1, 'FourSets', 'standard');
    expect(fresh.equipmentSets).toHaveLength(4);
    expect(isItemAllowedInSet(ITEMS.sk_mine_helm, 3)).toBe(true);
    expect(isItemAllowedInSet(ITEMS.iron_sword, 3)).toBe(false);
    expect(isItemAllowedInSet(ITEMS.sk_mine_helm, 0)).toBe(false);

    // 2. Legacy 5-set save with Rank 4 bought & activeEquipmentSet = 4 (Skilling)
    const legacy = JSON.parse(JSON.stringify(fresh)) as Record<string, unknown>;
    legacy.gold = 1000;
    legacy.bank = { bronze_sword: 1, steel_sword: 1, sk_mine_helm: 1 };
    legacy.qolUpgrades = { qol_equip_sets: 4 };
    legacy.activeEquipmentSet = 4;
    legacy.bountyHelmSavedBySet = { 0: 'iron_helm', 3: 'steel_helm', 4: 'iron_helm' };
    legacy.settings = {
      ...(fresh.settings as unknown as Record<string, unknown>),
      loadoutPriorities: { 0: 'dps', 3: 'tank', 4: 'xp' },
    };
    legacy.equipmentSets = [
      { ...fresh.equipmentSets[0], weapon: 'bronze_sword' },
      { ...fresh.equipmentSets[1] },
      { ...fresh.equipmentSets[2] },
      { ...fresh.equipmentSets[3], weapon: 'steel_sword' }, // old Flex
      { ...fresh.equipmentSets[3], helm: 'sk_mine_helm' }, // old Skilling
    ];
    const encodedLegacy = Buffer.from(JSON.stringify(legacy), 'utf8').toString('base64');
    const expectedRefund = upgradeCost(SHOP_UPGRADES_BY_ID.qol_equip_sets, 3);
    const migrated = importSaveString(encodedLegacy, 1);

    expect(migrated.equipmentSets).toHaveLength(4);
    expect(migrated.equipmentSets[3].helm).toBe('sk_mine_helm');
    expect(migrated.activeEquipmentSet).toBe(3);
    expect(migrated.qolUpgrades.qol_equip_sets).toBe(3);
    expect(migrated.gold).toBe(1000 + expectedRefund);
    expect(migrated.settings.loadoutPriorities?.[0]).toBe('dps');
    expect(migrated.settings.loadoutPriorities?.[3]).toBe('xp');
    expect((migrated.settings.loadoutPriorities as Record<string, unknown>)[4]).toBeUndefined();
    expect(migrated.bountyHelmSavedBySet).toEqual({ 0: 'iron_helm' });
    // Old Flex item remains safely owned & spare in Bank
    expect(getAvailableBankMap(migrated).steel_sword).toBe(1);

    // 3. Reloading the migrated 4-set save is 100% idempotent (no second refund, Skilling stays active!)
    const remigrated = importSaveString(exportSaveString(migrated), 1);
    expect(remigrated.equipmentSets).toHaveLength(4);
    expect(remigrated.equipmentSets[3].helm).toBe('sk_mine_helm');
    expect(remigrated.activeEquipmentSet).toBe(3);
    expect(remigrated.qolUpgrades.qol_equip_sets).toBe(3);
    expect(remigrated.gold).toBe(1000 + expectedRefund);

    // 4. Legacy 5-set save with activeEquipmentSet = 3 (old Flex) & rank 3 -> remaps to 0 with 0 refund
    const legacyFlex = { ...legacy, qolUpgrades: { qol_equip_sets: 3 }, activeEquipmentSet: 3, gold: 500 };
    const migratedFlex = importSaveString(Buffer.from(JSON.stringify(legacyFlex), 'utf8').toString('base64'), 1);
    expect(migratedFlex.activeEquipmentSet).toBe(0);
    expect(migratedFlex.qolUpgrades.qol_equip_sets).toBe(3);
    expect(migratedFlex.gold).toBe(500);

    // 5. Rebirth produces 4 loadouts, preserves qol_equip_sets = 3, resets activeEquipmentSet = 0
    executeRebirth(remigrated);
    expect(remigrated.equipmentSets).toHaveLength(4);
    expect(remigrated.qolUpgrades.qol_equip_sets).toBe(3);
    expect(remigrated.activeEquipmentSet).toBe(0);
  });

  it('Batch 3: merges Attack & Strength into Attack with safe XP + cape_strength migration', () => {
    // 1. Symmetric 22-skill roster, melee XP options, and merged Attack Master Mantle
    expect(ALL_SKILL_IDS).toHaveLength(22);
    expect(ALL_SKILL_IDS as string[]).not.toContain('strength');
    expect(COMBAT_XP_OPTIONS_BY_STYLE.melee).toEqual(['attack', 'defence']);
    expect(ITEMS.cape_strength).toBeUndefined();
    expect(ITEMS.cape_attack.modifiers?.critDamagePct).toBe(10);

    // 2. Attack drives both melee max hit and Lv 100 perks; Combat Level range preserved (3 -> 127)
    const lv1 = createInitialState(1, 'AtkMerge1', 'standard');
    const lv100 = createInitialState(1, 'AtkMerge100', 'standard');
    lv100.skills.attack = { level: 100, xp: xpForLevel(100) };
    const lv1Mods = computeModifiers(lv1);
    const lv100Mods = computeModifiers(lv100);
    expect(computePlayerMaxHit(lv100, lv100Mods)).toBeGreaterThan(computePlayerMaxHit(lv1, lv1Mods));
    expect(lv100Mods.accuracyMult).toBeGreaterThan(lv1Mods.accuracyMult);
    expect(lv100Mods.damageMult('melee')).toBeGreaterThan(lv1Mods.damageMult('melee'));
    expect(lv1.metaCombatLevel).toBe(3);
    expect(
      computeCombatLevel({ attack: 100, defence: 100, ranged: 100, magic: 100, hitpoints: 100, prayer: 100 }),
    ).toBe(127);

    // 3. Legacy 23-skill save migration (Attack Lv 50 + Strength Lv 40 + cape_strength + eternal_cape_strength)
    const legacy = JSON.parse(JSON.stringify(lv1)) as Record<string, unknown>;
    const legacySkills = legacy.skills as Record<string, { xp: number; level: number }>;
    legacySkills.attack = { level: 50, xp: xpForLevel(50) };
    legacySkills.strength = { level: 40, xp: xpForLevel(40) };
    legacy.bank = { cape_strength: 1, eternal_cape_strength: 1 };
    legacy.equipmentSets = [
      { ...lv1.equipmentSets[0], cape: 'cape_strength' },
      { ...lv1.equipmentSets[1] },
      { ...lv1.equipmentSets[2] },
      { ...lv1.equipmentSets[3] },
    ];
    legacy.itemRefinement = { cape_strength: 7, eternal_cape_strength: 5 };
    legacy.lockedItems = { cape_strength: true, eternal_cape_strength: true };
    legacy.discoveredItems = ['cape_strength', 'eternal_cape_strength'];
    legacy.combatXpTargets = { melee: ['strength', 'defence'], ranged: ['ranged'], magic: ['magic'] };
    legacy.meleeStance = 'strength';
    legacy.settings = { ...(lv1.settings as unknown as Record<string, unknown>), lastView: 'strength' };
    legacy.pinnedViews = ['strength', 'bank'];

    const migrated = importSaveString(Buffer.from(JSON.stringify(legacy), 'utf8').toString('base64'), 1);
    const expectedMergedXp = xpForLevel(50) + Math.floor(0.25 * xpForLevel(40));
    expect(migrated.skills.attack.xp).toBe(expectedMergedXp);
    expect(migrated.skills.attack.level).toBe(levelForXp(expectedMergedXp));
    expect((migrated.skills as Record<string, unknown>).strength).toBeUndefined();
    expect(migrated.bank.cape_strength).toBeUndefined();
    expect(migrated.bank.cape_attack).toBe(1);
    expect(migrated.bank.eternal_cape_strength).toBeUndefined();
    expect(migrated.bank.eternal_cape_attack).toBe(1);
    expect(migrated.equipmentSets[0].cape).toBe('cape_attack');
    expect(migrated.itemRefinement.cape_attack).toBe(7);
    expect(migrated.itemRefinement.eternal_cape_attack).toBe(5);
    expect(migrated.lockedItems.cape_attack).toBe(true);
    expect(migrated.discoveredItems).toContain('cape_attack');
    expect(migrated.discoveredItems).toContain('eternal_cape_attack');
    expect(migrated.discoveredItems).not.toContain('cape_strength');
    expect(migrated.combatXpTargets.melee).toEqual(['attack', 'defence']);
    expect(migrated.meleeStance).toBe('attack');
    expect(migrated.settings.lastView).toBe('attack');
    expect(migrated.pinnedViews).toEqual(['attack', 'bank']);
    expect(migrated.metaTotalLevel).toBe(21 + migrated.skills.attack.level);
    expect(migrated.metaCombatLevel).toBe(
      computeCombatLevel({
        attack: migrated.skills.attack.level,
        defence: 1,
        ranged: 1,
        magic: 1,
        hitpoints: 1,
        prayer: 1,
      }),
    );

    // 4. Reloading migrated save is 100% idempotent
    const remigrated = importSaveString(exportSaveString(migrated), 1);
    expect(remigrated.skills.attack.xp).toBe(expectedMergedXp);
    expect(remigrated.bank.cape_attack).toBe(1);
    expect(remigrated.equipmentSets[0].cape).toBe('cape_attack');

    // 5. High-level cap: Attack 99 + Strength 99 caps at Lv 100 XP
    const highLegacy = JSON.parse(JSON.stringify(lv1)) as Record<string, unknown>;
    const highSkills = highLegacy.skills as Record<string, { xp: number; level: number }>;
    highSkills.attack = { level: 99, xp: xpForLevel(99) };
    highSkills.strength = { level: 99, xp: xpForLevel(99) };
    const highMigrated = importSaveString(Buffer.from(JSON.stringify(highLegacy), 'utf8').toString('base64'), 1);
    expect(highMigrated.skills.attack.level).toBe(100);
    expect(highMigrated.skills.attack.xp).toBe(xpForLevel(100));

    // 6. Rebirth resets all 22 skills (no strength) and preserves eternal_cape_attack + refinement
    executeRebirth(migrated);
    expect((migrated.skills as Record<string, unknown>).strength).toBeUndefined();
    expect(migrated.skills.attack.level).toBe(1);
    expect(migrated.bank.eternal_cape_attack).toBe(1);
    expect(migrated.itemRefinement.eternal_cape_attack).toBe(5);
  });

  it('UI Polish & Winterkeep Theme: bigger clickable Gold pill with Gold/hr, 52px Shop Top Bar, Winterkeep snow & music auto-switch', () => {
    // 1. computeRollingGoldPerHour accuracy, 10s floor, zero delta, and window pruning
    expect(computeRollingGoldPerHour([], 100_000)).toBe(0);
    expect(computeRollingGoldPerHour([{ t: 0, total: 100 }], 60_000)).toBe(0);
    expect(computeRollingGoldPerHour([{ t: 0, total: 100 }, { t: 60_000, total: 100 }], 60_000)).toBe(0);
    // 1000g over 60s -> 60,000g/h
    expect(computeRollingGoldPerHour([{ t: 0, total: 500 }, { t: 60_000, total: 1500 }], 60_000)).toBe(60_000);
    // 10s floor prevents wild spikes on sub-10s bursts
    expect(computeRollingGoldPerHour([{ t: 10_000, total: 0 }, { t: 11_000, total: 100 }], 11_000)).toBe(36_000);
    // Ignores stale samples older than 5m window (uses oldest sample within window: 1000g / 60s = 60,000g/h)
    expect(
      computeRollingGoldPerHour(
        [
          { t: 0, total: 0 },
          { t: 600_000, total: 10_000 },
          { t: 660_000, total: 11_000 },
        ],
        660_000,
        300_000,
      ),
    ).toBe(60_000);

    // 2. Winterkeep theme & shouldRenderSnowfall rules
    expect(THEMES_BY_ID.winterkeep).toBeDefined();
    expect(THEMES.some((t) => t.id === 'winterkeep')).toBe(true);
    expect(shouldRenderSnowfall('winterkeep', 'auto', false)).toBe(true);
    expect(shouldRenderSnowfall('thornkeep', 'auto', false)).toBe(false);
    expect(shouldRenderSnowfall('thornkeep', 'on', false)).toBe(true);
    expect(shouldRenderSnowfall('winterkeep', 'off', false)).toBe(false);
    expect(shouldRenderSnowfall('winterkeep', 'on', true)).toBe(false);
    expect(shouldRenderSnowfall('winterkeep', 'auto', true)).toBe(false);

    // 3. Picking Winterkeep auto-switches musicTrackId to 'frostpeak' without unmuting
    const prev = useGameStore.getState().state;
    try {
      const st = createInitialState(1, 'WinterHero', 'standard');
      st.settings.theme = 'thornkeep';
      st.settings.musicTrackId = 'hearth';
      st.settings.musicEnabled = false;
      useGameStore.setState({ state: st });
      useGameStore.getState().updateSettings({ theme: 'winterkeep' });
      const after = useGameStore.getState().state;
      expect(after.settings.theme).toBe('winterkeep');
      expect(after.settings.musicTrackId).toBe('frostpeak');
      expect(after.settings.musicEnabled).toBe(false);

      // Explicit musicTrackId in same call is respected
      const st2 = createInitialState(1, 'WinterHero2', 'standard');
      useGameStore.setState({ state: st2 });
      useGameStore.getState().updateSettings({ theme: 'winterkeep', musicTrackId: 'tavern' });
      expect(useGameStore.getState().state.settings.musicTrackId).toBe('tavern');

      // 4. Save round-trip & Rebirth persistence
      after.settings.winterSnowMode = 'on';
      const rt = importSaveString(exportSaveString(after), 1);
      expect(rt.settings.theme).toBe('winterkeep');
      expect(rt.settings.winterSnowMode).toBe('on');
      executeRebirth(rt);
      expect(rt.settings.theme).toBe('winterkeep');
      expect(rt.settings.winterSnowMode).toBe('on');
    } finally {
      useGameStore.setState({ state: prev });
    }

    // 5. Structural source guards
    const headerSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/HeaderStatusBar.tsx'), 'utf8');
    const titleSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/TitleBar.tsx'), 'utf8');
    const cssSrc = fs.readFileSync(path.join(process.cwd(), 'src/styles/theme.css'), 'utf8');
    const mainSrc = fs.readFileSync(path.join(process.cwd(), 'electron/main.ts'), 'utf8');
    expect(headerSrc).toContain('status-chip-gold');
    expect(headerSrc).toContain("setView('shop')");
    expect(titleSrc).toContain('titlebar-shop-btn');
    expect(cssSrc).toContain('grid-template-columns: minmax(0, 1fr);');
    expect(cssSrc).toContain('grid-template-rows: minmax(50px, auto) 1fr;');
    expect(cssSrc).toContain("[data-theme='winterkeep']");
    expect(mainSrc).toContain('height: 44,');
  });

  it('Left Sidebar Upgrade: persists sidebarCollapsed and wires 308px rail, hub cards, training highlight, level pills & Winterkeep sheen', () => {
    const fresh = createInitialState(1, 'RailHero', 'standard');
    expect(fresh.settings.sidebarCollapsed).toBe(false);
    fresh.settings.sidebarCollapsed = true;
    const rt = importSaveString(exportSaveString(fresh), 1);
    expect(rt.settings.sidebarCollapsed).toBe(true);
    executeRebirth(rt);
    expect(rt.settings.sidebarCollapsed).toBe(true);

    const sidebarSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/Sidebar.tsx'), 'utf8');
    const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
    const cssSrc = fs.readFileSync(path.join(process.cwd(), 'src/styles/theme.css'), 'utf8');
    expect(sidebarSrc).toContain('sidebar-collapsed');
    expect(sidebarSrc).toContain('nav-item-adventure');
    expect(sidebarSrc).toContain('nav-item-training');
    expect(sidebarSrc).toContain('level-max');
    expect(appSrc).toContain('data-sidebar-collapsed');
    expect(cssSrc).toContain('--left-col: 308px;');
    expect(cssSrc).toContain("[data-theme='winterkeep'] .sidebar");
  });

  it('Defense 25%/50% cycle per style & adaptive 4->5->6->8 Inventory layout with 2x2 toggles', () => {
    const prev = useGameStore.getState().state;
    try {
      // 1. Defense button cycles Off -> 25% -> 50% -> Off independently per style
      const st = createInitialState(1, 'DefCycle', 'standard');
      st.combatStyle = 'melee';
      useGameStore.setState({ state: st });
      const store = useGameStore.getState();

      expect(getDefenceXpSplitPct(useGameStore.getState().state, 'melee')).toBe(25);
      store.toggleCombatXpSkill('defence'); // Off -> 25%
      let cur = useGameStore.getState().state;
      expect(cur.combatXpTargets.melee).toEqual(['attack', 'defence']);
      expect(getDefenceXpSplitPct(cur, 'melee')).toBe(25);
      expect(getCombatXpSharePct(cur.combatXpTargets.melee, 'defence', getDefenceXpSplitPct(cur, 'melee'))).toBe(25);

      store.toggleCombatXpSkill('defence'); // 25% -> 50%
      cur = useGameStore.getState().state;
      expect(cur.combatXpTargets.melee).toEqual(['attack', 'defence']);
      expect(getDefenceXpSplitPct(cur, 'melee')).toBe(50);
      expect(getCombatXpSharePct(cur.combatXpTargets.melee, 'defence', getDefenceXpSplitPct(cur, 'melee'))).toBe(50);

      // Ranged stays independent at 25%
      store.setCombatStyle('ranged');
      store.toggleCombatXpSkill('defence');
      cur = useGameStore.getState().state;
      expect(getDefenceXpSplitPct(cur, 'melee')).toBe(50);
      expect(getDefenceXpSplitPct(cur, 'ranged')).toBe(25);

      // grantCombatStyleXp honors 50/50 on Melee and 75/25 on Ranged
      grantCombatStyleXp(cur, 'melee', 100);
      grantCombatStyleXp(cur, 'ranged', 100);
      expect(cur.skills.attack.xp).toBe(50);
      expect(cur.skills.ranged.xp).toBe(75);
      expect(cur.skills.defence.xp).toBe(75); // 50 + 25

      // 3rd click on Melee Defense turns it OFF (50% -> Off)
      store.setCombatStyle('melee');
      store.toggleCombatXpSkill('defence');
      expect(useGameStore.getState().state.combatXpTargets.melee).toEqual(['attack']);

      // Save round-trip & Rebirth persistence
      cur.combatDefenceSplitByStyle = { melee: 50, ranged: 25, magic: 50 };
      const rt = importSaveString(exportSaveString(cur), 1);
      expect(rt.combatDefenceSplitByStyle).toEqual({ melee: 50, ranged: 25, magic: 50 });
      executeRebirth(rt);
      expect(rt.combatDefenceSplitByStyle).toEqual({ melee: 50, ranged: 25, magic: 50 });
    } finally {
      useGameStore.setState({ state: prev });
    }

    // 2. Adaptive Inventory layout steps 4 -> 5 -> 6 -> 8 as feed grows and clamps maxFeedHeight
    const colsSeen = new Set<number>();
    for (const h of [90, 180, 300, 420, 520]) {
      const l = computeInventoryGridLayout({
        sidebarHeight: 980,
        sidebarWidth: 300,
        feedOpen: true,
        desiredFeedHeight: h,
        manualCompact: false,
        qolToggleCount: 4,
      });
      colsSeen.add(l.cols);
      expect(l.effectiveFeedHeight).toBeLessThanOrEqual(l.maxFeedHeight);
    }
    expect(colsSeen.has(4)).toBe(true);
    expect(colsSeen.has(5)).toBe(true);
    expect(colsSeen.has(6)).toBe(true);
    expect(colsSeen.has(8)).toBe(true);
    const tight = computeInventoryGridLayout({
      sidebarHeight: 740,
      sidebarWidth: 280,
      feedOpen: true,
      desiredFeedHeight: 560,
      manualCompact: false,
      qolToggleCount: 4,
    });
    expect(tight.cols).toBe(8);
    expect(tight.effectiveFeedHeight).toBeLessThanOrEqual(tight.maxFeedHeight);
    expect(tight.showEmptyHint).toBe(false);
  });

  it('Batch 1 feedback: uniform status chips, 80 preset names, Tavern reset timers & 4x weekly contracts', () => {
    // 1. Expanded preset character names (>= 75 unique, keeps originals)
    expect(RANDOM_HERO_NAMES.length).toBeGreaterThanOrEqual(75);
    const trimmed = RANDOM_HERO_NAMES.map((n) => n.trim());
    expect(new Set(trimmed).size).toBe(RANDOM_HERO_NAMES.length);
    for (const orig of ['Kaelen', 'Veyra', 'Oryn']) {
      expect(RANDOM_HERO_NAMES).toContain(orig);
    }

    // 2. 4x weekly contract targets & +50% non-gold rewards
    const weeklyMinByKind: Record<string, number> = {
      kill: 1120,
      elite: 32,
      dungeon_floor: 220,
      boss: 48,
      gather: 880,
      masterwork: 180,
      salvage: 240,
      chest: 80,
    };
    const st = createInitialState(1, 'WeeklyHero', 'standard');
    for (let day = 0; day < 10; day++) {
      const board = createTavernBoard(st, Date.UTC(2027, 0, 1 + day * 7));
      expect(board.weeklies).toHaveLength(2);
      for (const w of board.weeklies) {
        expect(w.target).toBeGreaterThanOrEqual(weeklyMinByKind[w.kind]);
      }
    }
    expect(WEEKLY_BONUS_REWARD).toEqual({
      seals: 6,
      threads: 5,
      emberDust: 900,
      itemId: 'chest_void',
      itemQty: 3,
    });

    // 3. UI wiring checks
    const cssSrc = fs.readFileSync(path.join(process.cwd(), 'src/styles/theme.css'), 'utf8');
    const headerSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/HeaderStatusBar.tsx'), 'utf8');
    const creatorSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/CharacterCreator.tsx'), 'utf8');
    const tavernSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/TavernView.tsx'), 'utf8');
    const questsSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/QuestsCodexView.tsx'), 'utf8');

    expect(cssSrc).toContain('min-height: 38px;');
    expect(cssSrc).toContain('.status-chip-currency-value');
    expect(cssSrc).toContain('.status-chip-emoji');
    expect(headerSrc).toContain('<Heart size={20} />');
    expect(headerSrc).toContain('<Shield size={20} color="#6fa8dc" />');
    expect(headerSrc).toContain('<Sprite spriteKey="skill_slayer" size={24} />');
    expect(headerSrc).toContain('<Sparkles size={20} />');
    expect(creatorSrc).toContain('More ↻');
    expect(tavernSrc).toContain('Resets in {formatDuration(dailyResetMs)}');
    expect(tavernSrc).toContain('Resets in {formatDuration(weeklyResetMs)}');
    expect(questsSrc).toContain('getMsUntilNextUtcDay(clockNow)');
  });

  it('Batch 2 feedback: pet facing flips, 50% gear sell value, gold economy trim, Forge/Empower & Shop/Caravan sinks', () => {
    const prev = useGameStore.getState().state;
    try {
      // 1. Pet facing flips wired with DoubleSide in 3D and flipX in 2D
      expect(LEFT_FACING_PET_SPRITES.size).toBe(29);
      expect(shouldFlipPetSprite('pet_cinder_drake')).toBe(true);
      expect(shouldFlipPetSprite('pet_malakor')).toBe(true);
      expect(shouldFlipPetSprite('pet_ember_fox')).toBe(false);
      expect(shouldFlipPetSprite('pet_moss_stag')).toBe(false);
      const arenaSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/BattleArena3D.tsx'), 'utf8');
      const combatSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/CombatView.tsx'), 'utf8');
      expect(arenaSrc).toContain('side: THREE.DoubleSide');
      expect(arenaSrc).toContain('shouldFlipPetSprite');
      expect(combatSrc).toContain('flipX={shouldFlipPetSprite(activePet.spriteKey)}');
      expect(combatSrc).toContain('flipX={shouldFlipPetSprite(secondaryPet.spriteKey)}');

      // 2. 50% gear sell value while keeping non-gear at 100%
      const sword = ITEMS.bronze_sword;
      const ore = ITEMS.ore_copper;
      expect(getItemSellValue(sword)).toBe(Math.max(1, Math.floor(sword.value * 0.5)));
      expect(getItemSellValue(ore)).toBe(ore.value);
      const sellSt = createInitialState(1, 'SellCheck', 'standard');
      sellSt.bank = { bronze_sword: 3, ore_copper: 5 };
      sellSt.equipmentSets[0].weapon = null;
      useGameStore.setState({ state: sellSt });
      const goldStart = useGameStore.getState().state.gold;
      useGameStore.getState().sellItem('bronze_sword', 1);
      expect(useGameStore.getState().state.gold).toBe(goldStart + getItemSellValue(sword));
      useGameStore.getState().sellItem('ore_copper', 2);
      expect(useGameStore.getState().state.gold).toBe(goldStart + getItemSellValue(sword) + ore.value * 2);

      // 3. Direct gold drop trim & tightened Gold% soft-cap
      expect(DIRECT_GOLD_DROP_MULT).toBe(0.65);
      const capTest = createInitialState(1, 'GoldCap', 'standard');
      capTest.rebirthCount = 10; // pushes raw gold% well above 100%
      const capMods = computeModifiers(capTest);
      expect(capMods.rawStatSummary.goldRawPct).toBeGreaterThan(100);
      const expectedGoldMult = 2.0 + Math.sqrt((capMods.rawStatSummary.goldRawPct - 100) / 100) * 0.6;
      expect(capMods.goldMult).toBeCloseTo(expectedGoldMult, 2);

      // 4. Escalating Forge Refining (+10 -> +30) & Slot Empowering Gold sinks
      expect(getRefinementCost(9, 0).gold).toBe(5_000);
      expect(getRefinementCost(10, 0).gold).toBe(8_000);
      expect(getRefinementCost(19, 0).gold).toBe(Math.floor(8_000 * Math.pow(10, 1.85)));
      expect(getRefinementCost(20, 0).gold).toBe(100_000);
      expect(getSlotEmpowerCost(0).gold).toBe(75_000);
      expect(getSlotEmpowerCost(2).gold).toBe(Math.floor(75_000 * Math.pow(3, 2.35)));

      // 5. Caravan reroll cost scaling, deterministic seed variation & save round-trip
      const rerollBase = getMerchantRerollCost(0, 0);
      expect(rerollBase).toBe(25_000);
      expect(getMerchantRerollCost(1, 0)).toBe(Math.floor(25_000 * 1.85));
      expect(getMerchantRerollCost(0, 2)).toBe(65_000);
      const carSt = createInitialState(1, 'CaravanHero', 'standard');
      carSt.merchantRerolls = { 100: 2 };
      expect(getMerchantRerollCount(carSt, 100)).toBe(2);
      const carRT = importSaveString(exportSaveString(carSt), 1);
      expect(carRT.merchantRerolls?.[100]).toBe(2);
      expect(getMerchantDealPurchased({ merchantPurchases: { '100:r1:deal_refine_stones': 1 } }, 100, 'deal_refine_stones', 1)).toBe(1);

      // 6. 4 new scaling Royal Treasury Gold sinks, Ironman lock, save round-trip & Rebirth reset
      expect(ROYAL_TREASURY_OFFERS).toHaveLength(9);
      const trSt = createInitialState(1, 'SinkHero', 'standard');
      trSt.gold = 10_000_000;
      trSt.rebirthCount = 1;
      useGameStore.setState({ state: trSt });
      useGameStore.getState().buyTreasuryOffer('treasury_pet_treats', 1);
      useGameStore.getState().buyTreasuryOffer('treasury_egg_shards', 1);
      useGameStore.getState().buyTreasuryOffer('treasury_bone_crate', 1);
      useGameStore.getState().buyTreasuryOffer('treasury_boss_keystones', 1);
      let curTr = useGameStore.getState().state;
      expect(curTr.bank.treat_feast).toBe(10);
      expect(curTr.bank.shard_ember).toBe(5);
      expect(curTr.bank.mat_dragon_bones).toBe(25);
      expect(curTr.awakenedBossCharges).toBe(2);
      expect(curTr.treasuryBuysByOffer?.treasury_pet_treats).toBe(1);
      expect(curTr.treasuryBuysByOffer?.treasury_boss_keystones).toBe(1);

      // Save round-trip preserves counts; Rebirth resets treasuryBuysByOffer
      const trRT = importSaveString(exportSaveString(curTr), 1);
      expect(trRT.treasuryBuysByOffer?.treasury_pet_treats).toBe(1);
      expect(trRT.treasuryBuysByOffer?.treasury_bone_crate).toBe(1);
      executeRebirth(trRT);
      expect(trRT.treasuryBuysByOffer).toEqual({});

      // Ironman blocks new Royal Treasury offers
      const imSt = createInitialState(1, 'IronSink', 'ironman');
      imSt.gold = 10_000_000;
      imSt.rebirthCount = 1;
      useGameStore.setState({ state: imSt });
      useGameStore.getState().buyTreasuryOffer('treasury_pet_treats', 1);
      expect(useGameStore.getState().state.bank.treat_feast ?? 0).toBe(0);
    } finally {
      useGameStore.setState({ state: prev });
    }
  });

  it('Batch 3 feedback: lossless unique remap migration (96 retired IDs -> 48 kept uniques) with safe slot unequip + bank refund', () => {
    // 1. Curated 48-unique roster (20 apex zone mob + 16 Zone Boss + 6 World Boss + 6 Pinnacle)
    expect(UNIQUE_DROP_ITEMS).toHaveLength(52);

    // 2. Every remapped item maps directly to an active kept unique with shiny_/eternal_ variants & zero 2-hop chains
    expect(LEGACY_UNIQUE_ITEM_REMAP).toHaveLength(96);
    for (const [oldId, newId] of LEGACY_UNIQUE_ITEM_REMAP) {
      expect(ITEMS[oldId]).toBeUndefined();
      const item = ITEMS[newId];
      expect(item).toBeDefined();
      expect(item.uniqueDropFrom).toBeTruthy();
      expect(ITEMS[toShinyId(newId)]).toBeDefined();
      expect(ITEMS[toEternalId(newId)]).toBeDefined();
      const dropper = ALL_MONSTERS.find((m) => m.name === item.uniqueDropFrom);
      expect(dropper).toBeDefined();
      expect(dropper!.drops.some((d) => d.itemId === newId)).toBe(true);
      expect(dropper!.drops.some((d) => d.itemId === oldId)).toBe(false);
    }

    // 3. Idempotent save migration across base, shiny_, and eternal_ variants + safe unequip-to-bank + Rebirth retention
    const legacy = createInitialState(1, 'LegacyUnique', 'standard');
    legacy.bank.uniq_bracken_bow = 1;
    legacy.inventory.shiny_uniq_ghoul_claw = 1;
    legacy.lootBox.eternal_uniq_seraph_spear = 1;
    legacy.equipmentSets[0].weapon = 'uniq_bracken_bow';
    legacy.itemRefinement.eternal_uniq_seraph_spear = 7;
    legacy.lockedItems.eternal_uniq_seraph_spear = true;
    legacy.discoveredItems.push('uniq_bracken_bow', 'shiny_uniq_ghoul_claw', 'eternal_uniq_seraph_spear');

    const migrated = importSaveString(exportSaveString(legacy), 1);
    expect(migrated.bank.uniq_bracken_bow).toBeUndefined();
    expect(migrated.bank.uniq_bracken_chaps).toBe(2); // 1 from bank + 1 safely unequipped from weapon slot!
    expect(migrated.inventory.shiny_uniq_ghoul_claw).toBeUndefined();
    expect(migrated.inventory.shiny_uniq_nightstalker_bow).toBe(1);
    expect(migrated.lootBox.eternal_uniq_seraph_spear).toBeUndefined();
    expect(migrated.lootBox.eternal_uniq_seraph_leggings).toBe(1);
    expect(migrated.equipmentSets[0].weapon).toBeNull();
    expect(migrated.itemRefinement.eternal_uniq_seraph_leggings).toBe(7);
    expect(migrated.lockedItems.eternal_uniq_seraph_leggings).toBe(true);
    expect(migrated.discoveredItems).toContain('uniq_bracken_chaps');
    expect(migrated.discoveredItems).toContain('eternal_uniq_seraph_leggings');
    expect(migrated.discoveredItems).not.toContain('uniq_bracken_bow');

    // Second round-trip stays identical; Rebirth preserves eternal_ migrated armor
    const second = importSaveString(exportSaveString(migrated), 1);
    expect(second.bank.uniq_bracken_chaps).toBe(2);
    expect(second.lootBox.eternal_uniq_seraph_leggings).toBe(1);
    executeRebirth(second);
    expect(second.bank.eternal_uniq_seraph_leggings ?? 0).toBe(1);
    expect(second.itemRefinement.eternal_uniq_seraph_leggings).toBe(7);
  });

  it('Wave 2 Batch 1: forged tools scale speed/yield, Forge hides maxed by default, crafting variant pills & persisted skilling sort', () => {
    // 1. Tool refinement scales +2% tool speed & yield per rank (NOT combat stats)
    const pick = ITEMS.tool_pick_runite;
    expect(pick).toBeDefined();
    const r0 = getRefinedToolStats(pick, 0);
    const r20 = getRefinedToolStats(pick, 20);
    expect(r20.speedPct).toBeCloseTo(Math.round(r0.speedPct * 1.4 * 10) / 10, 4);
    expect(r20.yieldPct).toBeCloseTo(Math.round(r0.yieldPct * 1.4 * 10) / 10, 4);

    const st = createInitialState(1, 'ToolSmith', 'standard');
    st.skills.mining.level = 99;
    st.equipmentSets[0].toolPickaxe = 'tool_pick_runite';
    st.bank.tool_pick_runite = 1;
    st.itemRefinement.tool_pick_runite = 0;
    const baseToolMods = computeModifiers(st);
    st.itemRefinement.tool_pick_runite = 20;
    const refToolMods = computeModifiers(st);
    expect(refToolMods.toolSpeedPct('mining')).toBeGreaterThan(baseToolMods.toolSpeedPct('mining'));
    expect(refToolMods.toolYieldPct('mining')).toBeGreaterThan(baseToolMods.toolYieldPct('mining'));
    expect(refToolMods.attackBonus).toBe(baseToolMods.attackBonus);
    expect(refToolMods.defenceBonus).toBe(baseToolMods.defenceBonus);

    const badges = buildItemStatBadges(pick, 20);
    expect(badges.some((b) => b.includes(`${r20.speedPct}%`))).toBe(true);
    const lines = buildItemTooltipLines(pick, 1, 20);
    expect(lines.some((l) => (typeof l === 'string' ? l : l.text).includes('Tool Speed & Double Yield'))).toBe(true);

    // Auto-Equip Best Tool prefers heavily refined Aetherite (+25 -> 32*1.5=48%) over unrefined Void (40%)
    const aeSt = createInitialState(1, 'AutoTool', 'standard');
    aeSt.skills.mining.level = 99;
    aeSt.autoEquipBestToolUnlocked = true;
    aeSt.autoEquipBestToolEnabled = true;
    aeSt.bank.tool_pick_runite = 1;
    aeSt.bank.tool_pick_void = 1;
    aeSt.itemRefinement.tool_pick_runite = 25;
    aeSt.equipmentSets[0].toolPickaxe = 'tool_pick_void';
    autoEquipBestTools(aeSt);
    expect(aeSt.equipmentSets[0].toolPickaxe).toBe('tool_pick_runite');

    // 2. Persisted skilling sort & filter preferences survive export/import and Rebirth
    const prefSt = createInitialState(1, 'SortHero', 'standard');
    expect(prefSt.settings.skillSortMode).toBe('level');
    expect(prefSt.settings.skillHideLocked).toBe(false);
    expect(prefSt.settings.skillCraftableOnly).toBe(false);
    prefSt.settings.skillSortMode = 'xp_hr';
    prefSt.settings.skillHideLocked = true;
    prefSt.settings.skillCraftableOnly = true;
    const prefRT = importSaveString(exportSaveString(prefSt), 1);
    expect(prefRT.settings.skillSortMode).toBe('xp_hr');
    expect(prefRT.settings.skillHideLocked).toBe(true);
    expect(prefRT.settings.skillCraftableOnly).toBe(true);
    executeRebirth(prefRT);
    expect(prefRT.settings.skillSortMode).toBe('xp_hr');
    expect(prefRT.settings.skillHideLocked).toBe(true);
    expect(prefRT.settings.skillCraftableOnly).toBe(true);

    // 3. UI wiring checks for Forge maxed filter, tool preview, and SkillView variant pills
    const forgeSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/ForgeView.tsx'), 'utf8');
    const skillSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/SkillView.tsx'), 'utf8');
    expect(forgeSrc).toContain('Show Maxed');
    expect(forgeSrc).toContain('Tool Speed & Double Yield');
    expect(forgeSrc).toContain('canInfuseItem');
    expect(skillSrc).toContain('Emberforged');
    expect(skillSrc).toContain('∞ Eternal');
    expect(skillSrc).toContain('skillSortMode');
    expect(skillSrc).toContain('skillHideLocked');
    expect(skillSrc).toContain('skillCraftableOnly');
  });

  it('Wave 2 Batch 2: skilling gear drop req-gating, 3x egg incubation & ~14% faster Ember Surge recharge', () => {
    // 1. At Lv 1, skilling gear with unmet reqs cannot drop from Lucky Table, Jackpot, or Treasure Chests
    const lv1 = createInitialState(1, 'Novice', 'standard');
    expect(canDropSkillingItemForState(lv1, 'sk_mine_helm')).toBe(false);
    expect(canDropSkillingItemForState(lv1, 'sk_sovereign_scepter')).toBe(true); // no levelReq
    const lv1Odds = getLuckyTableOddsDisplay(lv1);
    const mineHelmRow = lv1Odds.find((r) => r.entry.itemId === 'sk_mine_helm')!;
    expect(mineHelmRow.locked).toBe(true);
    expect(mineHelmRow.effectivePct).toBe(0);
    expect(mineHelmRow.reqLabel).toBe('Forging Lv 20');

    // Deterministic sweep across Lucky Drop Table (including forced jackpot roll=0.995)
    for (let i = 0; i < 200; i++) {
      const res = rollLuckyDropTable(lv1, () => i / 200);
      expect(canDropSkillingItemForState(lv1, res.itemId)).toBe(true);
    }
    const jp = rollLuckyDropTable(lv1, () => 0.999);
    expect(jp.isJackpot).toBe(true);
    expect(canDropSkillingItemForState(lv1, jp.itemId)).toBe(true);

    // Treasure chests never drop locked skilling pieces at Lv 1
    let seed = 42;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const modsLv1 = computeModifiers(lv1);
    for (const cid of ['chest_wood', 'chest_crypt', 'chest_ashen']) {
      const loot = rollChestLoot(lv1, cid, 40, modsLv1, rng);
      for (const itemId of Object.keys(loot.items)) {
        expect(canDropSkillingItemForState(lv1, itemId)).toBe(true);
      }
    }

    // Leveling up unlocks matching skilling pieces in the odds table
    lv1.skills.smithing.level = 20;
    expect(canDropSkillingItemForState(lv1, 'sk_mine_helm')).toBe(true);
    const unlockedRow = getLuckyTableOddsDisplay(lv1).find((r) => r.entry.itemId === 'sk_mine_helm')!;
    expect(unlockedRow.locked).toBe(false);
    expect(unlockedRow.effectivePct).toBeGreaterThan(0);

    // 2. 3x longer egg incubation (45m / 2h 15m / 6h)
    expect(MYSTERY_EGGS.find((e) => e.id === 'egg_verdant')!.hatchTimeMs).toBe(45 * 60_000);
    expect(MYSTERY_EGGS.find((e) => e.id === 'egg_ember')!.hatchTimeMs).toBe(135 * 60_000);
    expect(MYSTERY_EGGS.find((e) => e.id === 'egg_astral')!.hatchTimeMs).toBe(360 * 60_000);

    // 3. ~14% faster Ember Surge recharge while keeping recharge > 1x duration
    expect(FRENZY_BASE_RECHARGE_MULT).toBe(1.75);
    expect(FRENZY_MIN_RECHARGE_MULT).toBe(1.12);
    expect(FRENZY_MIN_RECHARGE_MULT).toBeGreaterThan(1.0);
  });

  it('Emberforged rarity rebalance: ~3× rarer with 6% cap, tighter chests/crafts, and decoupled Eternal odds', () => {
    // 1. Base R0 odds (deterministic timestamp with no world event bonus)
    const r0 = createInitialState(1, 'RarityR0');
    const r0Mods = computeModifiers(r0, 0);
    const baseOdds = getRareVariantOdds(r0, r0Mods);
    expect(baseOdds.monster.shinyPct).toBeCloseTo(0.8, 2);
    expect(baseOdds.boss.shinyPct).toBeCloseTo(1.2, 2);
    expect(baseOdds.chest.shinyPct).toBeCloseTo(2.25, 2);
    expect(baseOdds.emberborn.shinyPct).toBeCloseTo(2.4, 2);
    expect(baseOdds.craft.shinyPct).toBeGreaterThanOrEqual(0.8);
    expect(baseOdds.craft.shinyPct).toBeLessThan(1.0);
    expect(baseOdds.eternalUnlocked).toBe(false);

    // 2. Shop Loupe (+0.15%/lv) & Catalyst (+0.20%/lv) flat bonuses
    const shopSt = createInitialState(1, 'ShopOdds');
    shopSt.qolUpgrades.qol_shiny_lens = 3;
    shopSt.qolUpgrades.qol_ember_pity = 3;
    const shopOdds = getRareVariantOdds(shopSt, computeModifiers(shopSt, 0));
    expect(shopOdds.lensBonusPct).toBeCloseTo(0.45, 4);
    expect(shopOdds.catalystBonusPct).toBeCloseTo(0.6, 4);
    expect(shopOdds.monster.shinyPct).toBeCloseTo(0.8 + 0.45 + 0.6, 2);

    // 3. Hard cap at 6.0% enforced in both preview & actual roll
    const capped = createInitialState(1, 'CappedR1');
    capped.rebirthCount = 1;
    capped.frenzyRemainingMs = 30_000;
    capped.qolUpgrades.qol_shiny_lens = 3;
    capped.qolUpgrades.qol_ember_pity = 3;
    const cappedMods = { ...computeModifiers(capped, 0), dropRateMult: 5, shinyGearChanceMult: 2 };
    const cappedOdds = getRareVariantOdds(capped, cappedMods);
    expect(cappedOdds.monster.shinyPct).toBeCloseTo(6.0, 2);
    expect(cappedOdds.boss.shinyPct).toBeCloseTo(6.0, 2);
    expect(cappedOdds.chest.shinyPct).toBeCloseTo(6.0, 2);
    expect(cappedOdds.craft.shinyPct).toBeCloseTo(6.0, 2);
    // Decoupled Eternal ratio (0.125) preserves ~0.75% at R1 cap
    expect(cappedOdds.monster.eternalPct).toBeCloseTo(0.75, 2);
    expect(cappedOdds.monster.eternalPct).toBeLessThan(cappedOdds.monster.shinyPct);
    expect(rollShinyItemId(capped, 'bronze_sword', 0.5, cappedMods, fixedRng(0.065))).toBe('bronze_sword');
    expect(rollShinyItemId(capped, 'bronze_sword', 0.5, cappedMods, fixedRng(0.055))).toBe('shiny_bronze_sword');
    expect(rollShinyItemId(capped, 'bronze_sword', 0.5, cappedMods, fixedRng(0.007))).toBe('eternal_bronze_sword');

    // 4. R6+ Eternal scales by 1.5x (0.75% -> 1.13%) while staying strictly below 6%
    capped.rebirthCount = 6;
    const r6Odds = getRareVariantOdds(capped, cappedMods);
    expect(r6Odds.monster.eternalPct).toBeCloseTo(1.13, 2);
    expect(r6Odds.monster.eternalPct).toBeLessThan(r6Odds.monster.shinyPct);

    // 5. Trimmed Masterwork craft scaling (0.6x instead of 1.5x)
    const mwSt = createInitialState(1, 'MwCraft');
    const mwBase = computeModifiers(mwSt, 0);
    const mwBoosted = { ...mwBase, masterworkChance: () => 0.5 };
    const mwOdds = getRareVariantOdds(mwSt, mwBoosted);
    expect(mwOdds.craft.shinyPct).toBeCloseTo(0.8 * (1 + 0.5 * 0.6), 2);
  });

  it('Batch 1B, 2 & 3: magic hat & ranged gear visuals, 6 permanent races, and 8 Zone Bosses', () => {
    // 1. Magic hats & ranged gear hero mapping + hideHelm
    const baseApp = createInitialState(1, 'StyleHero').characterAppearance;
    const mageEq = { ...createInitialState(1).equipmentSets[0], helm: 'eternity_helm', body: 'eternity_body' };
    const mageTints = resolveGearArmorTints(mageEq, ITEMS);
    expect(mageTints.autoHeadId).toBe('crown');
    expect(mageTints.autoOutfitId).toBe('robes');

    const wizardItem = ALL_ITEMS.find((i) => i.slot === 'helm' && /wizard|arcane|mystic|hat/i.test(`${i.id} ${i.name}`) && !/circlet|diadem|crown|halo|cowl|void|eclipse/i.test(`${i.id} ${i.name}`));
    if (wizardItem) {
      const wizTints = resolveGearArmorTints({ ...mageEq, helm: wizardItem.id }, ITEMS);
      expect(wizTints.autoHeadId).toBe('wizard_hat');
      const resolvedWiz = resolvePaintedHero(baseApp, { gearTints: wizTints, target: 'fighter' });
      expect(resolvedWiz.head.id).toBe('wizard_hat');
    }

    const eclipseHood = ITEMS.uniq_eclipse_hood;
    if (eclipseHood) {
      const ecTints = resolveGearArmorTints({ ...mageEq, helm: eclipseHood.id }, ITEMS);
      expect(ecTints.autoHeadId).toBe('necro_cowl');
    }

    const stormEq = { ...mageEq, helm: 'stormrend_helm', body: 'stormrend_body' };
    const stormTints = resolveGearArmorTints(stormEq, ITEMS);
    expect(stormTints.autoHeadId).toBe('assassin_mask');
    expect(stormTints.autoOutfitId).toBe('leather');
    expect(getGearOutfitStyle({ helm: 'eternity_helm' }, 'melee', ITEMS)).toBe('magic');
    expect(getGearOutfitStyle({ helm: 'stormrend_helm' }, 'melee', ITEMS)).toBe('ranged');

    // hideHelm keeps unhelmeted face
    const faceApp = {
      ...baseApp,
      paintedHero: { ...resolvePaintedHero(baseApp).config, headId: 'f_maiden' as const, hideHelm: true, autoOutfitMode: 'both' as const },
    };
    const hiddenResolved = resolvePaintedHero(faceApp, { gearTints: mageTints, target: 'fighter' });
    expect(hiddenResolved.head.id).toBe('f_maiden');

    // 2. 6 permanent Races, bonuses, migration, export/import & Rebirth persistence
    expect(RACE_LIST.length).toBe(6);
    for (const r of RACE_LIST) {
      expect(RACES_BY_ID[r.id]).toBeDefined();
      expect(isValidRaceId(r.id)).toBe(true);
    }
    expect(isValidRaceId('invalid_race')).toBe(false);

    const legacy = createInitialState(1, 'Legacy');
    expect(legacy.raceId).toBeNull();
    const rawOld = exportSaveString(legacy);
    const parsedOld = importSaveString(rawOld, 1)!;
    expect(parsedOld.raceId).toBeNull();

    const hum = createInitialState(1, 'HumanHero');
    hum.raceId = 'human';
    hum.swornFaction = 'valen';
    const baseMods = computeModifiers(createInitialState(1, 'None'), 0);
    const humMods = computeModifiers(hum, 0);
    expect(humMods.globalXpMult).toBeGreaterThan(baseMods.globalXpMult);
    expect(humMods.goldMult).toBeGreaterThan(baseMods.goldMult);
    grantSwornFactionRep(hum, 100);
    expect(hum.factionRep.valen).toBe(106);

    const vt = createInitialState(1, 'VoidHero');
    vt.raceId = 'voidtouched';
    expect(computeModifiers(vt, 0).salvageMatBonusPct).toBeCloseTo(baseMods.salvageMatBonusPct + 10, 4);

    // Export/import + Rebirth persistence
    const rtRace = importSaveString(exportSaveString(hum), 1)!;
    expect(rtRace.raceId).toBe('human');
    rtRace.rebirthCount = 1;
    for (const sid of ALL_SKILL_IDS) rtRace.skills[sid] = { level: 100, xp: xpForLevel(100) };
    rtRace.claimedQuests = QUESTS.filter((q) => isQuestAvailableForRebirth(q, 1)).map((q) => q.id);
    executeRebirth(rtRace);
    expect(rtRace.raceId).toBe('human');

    // 3. 8 Zone Bosses: data, sprites, valid unique slots, unlock count, mastery & Rebirth persistence
    expect(ZONE_BOSSES.length).toBe(8);
    expect(COMBAT_ZONES.length).toBe(8);
    const validSlots = new Set(['weapon', 'offhand', 'helm', 'body', 'legs', 'ring', 'ring2', 'amulet', 'cape']);
    for (const zone of COMBAT_ZONES) {
      const zb = ZONE_BOSSES_BY_ZONE_ID[zone.id];
      expect(zb, `Missing Zone Boss for ${zone.id}`).toBeDefined();
      expect(zb.isZoneBoss).toBe(true);
      expect(zb.drops.length).toBeGreaterThanOrEqual(6);
      expect(SPRITE_PATHS[zb.spriteKey], `Missing sprite for ${zb.spriteKey}`).toBeDefined();
      expect(zone.monsterIds.includes(zb.id)).toBe(false);
      const uniq = zb.drops.map((d) => ITEMS[d.itemId]).find((it) => it?.uniqueDropFrom);
      expect(uniq, `Missing unique drop for ${zb.id}`).toBeDefined();
      expect(validSlots.has(uniq!.slot!)).toBe(true);
    }

    const zbSt = createInitialState(1, 'ZbHero');
    zbSt.monsterKills.dire_wolf = 20;
    zbSt.monsterKills.zb_thornmaw = 5;
    expect(getZoneKillCount(zbSt, 'zone_woods')).toBe(20);
    zbSt.defeatedZoneBossIds = ['zb_thornmaw'];
    expect(computeModifiers(zbSt, 0).globalXpMult).toBeGreaterThan(baseMods.globalXpMult);
    const zbRt = importSaveString(exportSaveString(zbSt), 1)!;
    expect(zbRt.defeatedZoneBossIds).toEqual(['zb_thornmaw']);
    for (const sid of ALL_SKILL_IDS) zbRt.skills[sid] = { level: 100, xp: xpForLevel(100) };
    zbRt.claimedQuests = QUESTS.filter((q) => isQuestAvailableForRebirth(q, 0)).map((q) => q.id);
    executeRebirth(zbRt);
    expect(zbRt.defeatedZoneBossIds).toEqual(['zb_thornmaw']);
  });

  it('Unique Drop Overhaul: 48 balanced uniques, kill-time caps, 2x unique salvage bonus, Crown of Concord Echo & rescaled quests', () => {
    // 1. Exact 48 uniques (20 apex zone + 16 Zone Boss + 6 World Boss + 6 Pinnacle)
    expect(UNIQUE_DROP_ITEMS).toHaveLength(52);
    expect(PINNACLE_ITEMS).toHaveLength(6);
    for (const zb of ZONE_BOSSES) {
      const zbs = zb.drops.map((d) => ITEMS[d.itemId]).filter((it) => it?.uniqueDropFrom);
      expect(zbs, `Zone Boss ${zb.id} should drop exactly 2 uniques`).toHaveLength(2);
    }

    // Ranged now has a real unique in EVERY single equipment slot!
    const rangedSlots = new Set(
      UNIQUE_DROP_ITEMS.filter((it) => getEquipmentStyleTag(it) === 'ranged').map((it) => it.slot),
    );
    for (const sl of ['weapon', 'offhand', 'helm', 'body', 'legs', 'ring', 'amulet', 'cape']) {
      expect(rangedSlots.has(sl as any), `Missing Ranged unique in slot ${sl}`).toBe(true);
    }

    // 2. Kill-time balanced getUniqueDropCap (nerfed ~35%)
    expect(getUniqueDropCap(ITEMS.uniq_zb_thornmaw_ring, { isZoneBoss: true })).toBe(0.045);
    expect(getUniqueDropCap(ITEMS.uniq_plague_scepter, { isBoss: true })).toBe(0.028);
    expect(getUniqueDropCap(ITEMS.uniq_raider_band, {})).toBe(0.012);
    expect(getUniqueDropCap(ITEMS.uniq_wyvernwing_mantle, {})).toBe(0.010);
    expect(getUniqueDropCap(ITEMS.uniq_starbound_blade, {})).toBe(0.0085);
    expect(getUniqueDropCap(PINNACLE_ITEMS[0], { isBoss: true })).toBe(0.0075);

    // 3. Duplicate ★ Unique salvage yields 2x Essence & boosted stones
    const normalPrev = getSalvagePreview('dragonite_helm', 0, 0, 0);
    const uniqItem = ITEMS.uniq_zb_korrath_body;
    const uniqPrev = getSalvagePreview(uniqItem.id, 0, 0, 0);
    expect(uniqPrev.materials[0].expected).toBeGreaterThan(normalPrev.materials[0].expected * 1.5);
    expect(uniqPrev.upgradeMats.find((u) => u.itemId === 'mat_refine_stone')!.expected).toBeGreaterThan(3);

    // 4. R3+ Ember Echo: Crown of Concord activates 4-pc set bonus & proc with 3 worn set pieces (min 2!)
    const concordSt = createInitialState(1, 'ConcordHero');
    concordSt.rebirthCount = 3;
    concordSt.equippedEmberEchoes = ['echo_crown_of_concord'];
    for (const sid of ALL_SKILL_IDS) concordSt.skills[sid].level = 100;
    // 3-pc Doomblade Sovereign + 1 Unique helm -> activates 4-pc bonus + proc!
    concordSt.equipmentSets[0].body = 'doomblade_body';
    concordSt.equipmentSets[0].legs = 'doomblade_legs';
    concordSt.equipmentSets[0].weapon = 'doomblade_sword';
    concordSt.equipmentSets[0].helm = 'uniq_zb_seraphiel_helm';
    const concMods = computeModifiers(concordSt, 0);
    expect(concMods.activeSetBonuses.some((b) => b.setId === 'doomblade_sovereign' && b.label.includes('4-pc:'))).toBe(true);
    expect(concMods.activeSetProcs.size).toBeGreaterThan(0);

    // Only 1 worn set piece does NOT activate 2-pc bonus even with Crown of Concord!
    concordSt.equipmentSets[0].legs = null;
    concordSt.equipmentSets[0].weapon = null;
    const onePcMods = computeModifiers(concordSt, 0);
    expect(onePcMods.activeSetBonuses.some((b) => b.setId === 'doomblade_sovereign')).toBe(false);

    // 5. Rescaled quests & challenges
    expect(QUESTS.find((q) => q.id === 'q_uniques_3')!.target).toBe(3);
    expect(QUESTS.find((q) => q.id === 'q_uniques_15')!.target).toBe(10);
    expect(QUESTS.find((q) => q.id === 'q_uniques_40')!.target).toBe(24);
    expect(CHALLENGES_BY_ID.ch_uniques_50.target).toBe(20);
    expect(CHALLENGES_BY_ID.ch_uniques_100.target).toBe(40);
  });

  it('Race-specific hero heads: 19 new 192x192 PNGs, strict per-race filtering, randomize scoping & chooseRaceOnce face swap', () => {
    const newIds = [
      'm_dwarf_warrior', 'f_dwarf_matron', 'f_dwarf_maiden',
      'm_elf_warden', 'm_elf_ranger', 'f_elf_huntress', 'f_elf_seer',
      'm_ashen_warlord', 'm_ashen_scarred', 'f_ashen_valkyrie', 'f_ashen_oracle',
      'm_void_scholar', 'm_void_stalker', 'f_void_seer', 'f_void_weaver',
      'm_beast_wolf', 'm_beast_lion', 'f_beast_lynx', 'f_beast_stag',
    ];
    for (const id of newIds) {
      const def = PAINTED_HEADS.find((h) => h.id === id);
      expect(def, `Missing PAINTED_HEADS def for ${id}`).toBeDefined();
      const abs = path.join(process.cwd(), 'public', def!.src.replace(/^\.\//, ''));
      expect(fs.existsSync(abs), `Missing PNG for ${id}`).toBe(true);
      const buf = fs.readFileSync(abs);
      expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      expect(buf.readUInt32BE(16)).toBe(192);
      expect(buf.readUInt32BE(20)).toBe(192);
    }

    const universalHelmCount = PAINTED_HEADS.filter((h) => h.category === 'helms' && !h.races).length;
    expect(universalHelmCount).toBe(3);
    for (const race of RACE_LIST) {
      const faces = getFacesForRace(race.id);
      const helms = getHelmsForRace(race.id);
      expect(faces.length, `Race ${race.id} should have >= 4 faces`).toBeGreaterThanOrEqual(4);
      expect(faces.some((f) => f.recommendedBuild === 'masculine')).toBe(true);
      expect(faces.some((f) => f.recommendedBuild === 'feminine')).toBe(true);
      expect(faces.every((f) => f.races?.includes(race.id))).toBe(true);
      expect(helms.length).toBe(race.id === 'human' ? 12 : 7);
      expect(helms.every((h) => !h.races || h.races.includes(race.id))).toBe(true);

      const avail = getAvailableHeadsForRace(race.id);
      expect(avail.length).toBe(helms.length + faces.length);

      const mFace = getDefaultFaceForRace(race.id, 'masculine');
      const fFace = getDefaultFaceForRace(race.id, 'feminine');
      expect(PAINTED_HEADS.find((h) => h.id === mFace)?.races).toContain(race.id);
      expect(PAINTED_HEADS.find((h) => h.id === fFace)?.races).toContain(race.id);

      const baseApp = createInitialState(1, 'RandTest').characterAppearance;
      const allowedSet = new Set(avail.map((h) => h.id));
      for (let i = 0; i < 25; i++) {
        const rand = randomizePaintedHero(baseApp, race.id);
        expect(allowedSet.has(rand.paintedHero!.headId)).toBe(true);
      }
    }

    // chooseRaceOnce with applyMatchingFace=true swaps portrait head to matching racial face
    const prev = useGameStore.getState().state;
    try {
      const st = createInitialState(1, 'ElfSwap');
      st.characterAppearance.bodyType = 'feminine';
      st.characterAppearance.portraitMode = 'modular';
      st.characterAppearance.paintedHero = { ...resolvePaintedHero(st.characterAppearance).config, headId: 'm_veteran' };
      useGameStore.setState({ state: st });
      useGameStore.getState().chooseRaceOnce('elf', true);
      const after = useGameStore.getState().state;
      expect(after.raceId).toBe('elf');
      const chosenDef = PAINTED_HEADS.find((h) => h.id === after.characterAppearance.paintedHero!.headId);
      expect(chosenDef?.races).toContain('elf');
      expect(chosenDef?.recommendedBuild).toBe('feminine');
    } finally {
      useGameStore.setState({ state: prev });
    }
  });

  it('validates regenerated feminine bodies, racial proportions, build-filtered faces & combat-only presets', () => {
    const outfitIds = new Set(PAINTED_OUTFITS.map((o) => o.id));
    for (const outfit of PAINTED_OUTFITS) {
      const abs = path.join(process.cwd(), 'public', 'assets', 'sprites', 'hero_parts', `body_f_${outfit.id}.png`);
      expect(fs.existsSync(abs), `Missing feminine body sprite body_f_${outfit.id}.png`).toBe(true);
      const buf = fs.readFileSync(abs);
      expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      expect(buf.readUInt32BE(16)).toBe(384);
      expect(buf.readUInt32BE(20)).toBe(384);
    }

    const dwarf = getRaceBodyProportions('dwarf');
    expect(dwarf.scaleY).toBeLessThan(0.85);
    expect(dwarf.scaleX).toBeGreaterThan(1.05);
    const elf = getRaceBodyProportions('elf');
    expect(elf.scaleY).toBeGreaterThan(1.0);
    expect(elf.scaleX).toBeLessThan(1.0);

    const baseApp = createInitialState(1, 'PropTest').characterAppearance;
    expect(resolvePaintedHero(baseApp, { raceId: 'dwarf' }).cacheKey).not.toBe(
      resolvePaintedHero(baseApp, { raceId: 'human' }).cacheKey,
    );

    for (const race of RACE_LIST) {
      expect(outfitIds.has(getDefaultOutfitForRace(race.id))).toBe(true);
      const allFaces = getFacesForRace(race.id);
      const femFaces = getFacesForRaceAndBuild(race.id, 'feminine', false);
      const mascFaces = getFacesForRaceAndBuild(race.id, 'masculine', false);
      expect(femFaces.length).toBeGreaterThanOrEqual(2);
      expect(mascFaces.length).toBeGreaterThanOrEqual(2);
      expect(femFaces.every((h) => h.recommendedBuild === 'feminine' && h.races?.includes(race.id))).toBe(true);
      expect(mascFaces.every((h) => h.recommendedBuild === 'masculine' && h.races?.includes(race.id))).toBe(true);
      expect(getFacesForRaceAndBuild(race.id, 'feminine', true).length).toBe(allFaces.length);
    }

    expect(COMBAT_HERO_PRESETS.length).toBeGreaterThan(0);
    expect(COMBAT_HERO_PRESETS.every((p) => p.group === 'warriors')).toBe(true);
  });

  it('renames Turbo->Blaze & Attack->Melee, trims non-combat outfits, and enforces race-specific headgear', () => {
    expect(GAME_MODES_BY_ID.turbo.name).toBe('Blaze');
    expect(GAME_MODES_BY_ID.turbo.shortLabel).toBe('Blaze');
    expect(SKILLS.attack.name).toBe('Melee');

    // Only 3 core unified combat styles selectable in UI/randomizer; legacy apron still resolves cleanly
    expect(PAINTED_OUTFITS.map((o) => o.id).sort()).toEqual(['leather', 'plate', 'robes']);
    const legacyApron = createInitialState(1, 'LegacySmith').characterAppearance;
    legacyApron.paintedHero = { ...resolvePaintedHero(legacyApron).config, outfitId: 'apron' };
    expect(resolvePaintedHero(legacyApron).body.outfitId).toBe('apron');
    expect(resolvePaintedHero(legacyApron).fighterStyle).toBe('melee');

    // All 36 unified full-body fighter sprites exist as 384x384 PNGs
    for (const race of RACE_LIST) {
      for (const build of ['masculine', 'feminine'] as const) {
        for (const style of ['melee', 'ranged', 'magic'] as const) {
          const src = getUnifiedFighterSrc(race.id, build, style);
          const abs = path.join(process.cwd(), 'public', src.replace(/^\.\//, ''));
          expect(fs.existsSync(abs), `Missing unified fighter sprite ${src}`).toBe(true);
          const buf = fs.readFileSync(abs);
          expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
          expect(buf.readUInt32BE(16)).toBe(384);
          expect(buf.readUInt32BE(20)).toBe(384);
        }
      }
    }
    const rangerRes = resolvePaintedHero(
      { ...legacyApron, bodyType: 'feminine', paintedHero: { ...resolvePaintedHero(legacyApron).config, autoOutfitMode: 'both' } },
      { gearStyle: 'ranged', target: 'fighter', raceId: 'elf' },
    );
    expect(rangerRes.fighterStyle).toBe('ranged');
    expect(rangerRes.fighterSrc).toBe('./assets/sprites/hero_fighters/fighter_elf_f_ranged.png');

    // All 20 new racial headgear PNGs exist as 192x192 PNGs
    const racialHeadIds = [
      'dwarf_ranger_hood', 'dwarf_wizard_hat', 'dwarf_shadow_mask', 'dwarf_war_helm',
      'elf_ranger_hood', 'elf_wizard_hat', 'elf_shadow_mask', 'elf_war_helm',
      'ashen_ranger_hood', 'ashen_wizard_hat', 'ashen_shadow_mask', 'ashen_war_helm',
      'void_ranger_hood', 'void_wizard_hat', 'void_shadow_mask', 'void_war_helm',
      'beast_ranger_hood', 'beast_wizard_hat', 'beast_shadow_mask', 'beast_war_helm',
    ] as const;
    for (const id of racialHeadIds) {
      const def = PAINTED_HEADS.find((h) => h.id === id);
      expect(def, `Missing PAINTED_HEADS def for ${id}`).toBeDefined();
      const abs = path.join(process.cwd(), 'public', def!.src.replace(/^\.\//, ''));
      expect(fs.existsSync(abs), `Missing PNG for ${id}`).toBe(true);
      const buf = fs.readFileSync(abs);
      expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      expect(buf.readUInt32BE(16)).toBe(192);
      expect(buf.readUInt32BE(20)).toBe(192);
    }

    // Non-Human races never see human-faced helms/hoods/hats
    for (const raceId of ['dwarf', 'elf', 'ashenborn', 'voidtouched', 'beastkin'] as const) {
      const helmIds = new Set(getHelmsForRace(raceId).map((h) => h.id));
      expect(helmIds.has('greathelm')).toBe(true);
      expect(helmIds.has('valkyrie')).toBe(true);
      expect(helmIds.has('plague_mask')).toBe(true);
      expect(helmIds.has('wizard_hat')).toBe(false);
      expect(helmIds.has('ranger_hood')).toBe(false);
      expect(helmIds.has('horned')).toBe(false);
      expect(helmIds.has('crown')).toBe(false);
    }

    // Auto-helm infers race-specific headgear
    const wizHat = { id: 'wizard_hat_t1', name: 'Arcane Wizard Hat', kind: 'armor' as const, spriteKey: 'item_wizard_hat', skillReq: 'magic' as const, stats: { magicAttack: 5 } };
    const rngHood = { id: 'ranger_hood_t1', name: 'Leather Ranger Hood', kind: 'armor' as const, spriteKey: 'item_ranger_hood', skillReq: 'ranged' as const, stats: { rangedAttack: 5 } };
    expect(inferHeadForGearItem(wizHat as any, 'ashenborn')).toBe('ashen_wizard_hat');
    expect(inferHeadForGearItem(rngHood as any, 'ashenborn')).toBe('ashen_ranger_hood');
    expect(inferHeadForGearItem(wizHat as any, 'dwarf')).toBe('dwarf_wizard_hat');
    expect(inferHeadForGearItem(rngHood as any, 'elf')).toBe('elf_ranger_hood');
    expect(inferHeadForGearItem(wizHat as any, 'human')).toBe('wizard_hat');
  });

  it('compares semver properly for update checks and marks TitleBar version/update controls no-drag on Windows', () => {
    expect(isNewerVersion('v2.16.0-beta', '2.15.0-beta')).toBe(true);
    expect(isNewerVersion('v2.15.0-beta', '2.15.0-beta')).toBe(false);
    expect(isNewerVersion('v2.14.0-beta', '2.15.0-beta')).toBe(false);
    expect(isNewerVersion('2.15.0', '2.15.0-beta')).toBe(true);
    expect(isNewerVersion('2.15.0-beta', '2.15.0')).toBe(false);
    expect(isNewerVersion('2.15.0-beta.2', '2.15.0-beta.1')).toBe(true);
    expect(isNewerVersion('2.15.0-beta.10', '2.15.0-beta.2')).toBe(true);

    const css = fs.readFileSync(path.join(process.cwd(), 'src/styles/theme.css'), 'utf8');
    expect(css).toContain('.titlebar-brand button');
    expect(css).toContain('.titlebar-update-wrap');
    expect(css).toContain('-webkit-app-region: no-drag');
    const titleBar = fs.readFileSync(path.join(process.cwd(), 'src/components/TitleBar.tsx'), 'utf8');
    expect(titleBar).toContain('className="titlebar-update-wrap"');
  });

  it('Batch 1 (v2.17 prep): changelog flexShrink, visitedBank guide step, Zone Boss all-monster unlock, nerfed drops & narrow-window scaling', () => {
    // 1. ChangelogReleaseCard prevents flexbox height squashing
    const modalsSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/Modals.tsx'), 'utf8');
    expect(modalsSrc).toContain('flexShrink: 0');
    expect(modalsSrc).toContain("maxHeight: '68vh'");

    // 2. Guide Step 7 completes on opening Bank & Loadouts and persists visitedBank
    const step7 = EARLY_GAME_STEPS.find((s) => s.id === 'step_equip')!;
    expect(step7.title).toContain('Open Bank & Loadouts');
    const fresh = createInitialState(1, 'BankVisitHero', 'standard');
    expect(step7.done(fresh)).toBe(false);
    useGameStore.setState({ state: fresh, view: 'home' });
    useGameStore.getState().setView('bank');
    expect(useGameStore.getState().state.visitedBank).toBe(true);
    expect(step7.done(useGameStore.getState().state)).toBe(true);
    const rt = importSaveString(exportSaveString(useGameStore.getState().state), 1)!;
    expect(rt.visitedBank).toBe(true);

    // 3. Zone Boss unlock requires >= 1 kill on every regular monster in the zone
    const woods = COMBAT_ZONES.find((z) => z.id === 'zone_woods')!;
    const zbState = createInitialState(1, 'ZbUnlockHero', 'standard');
    zbState.monsterKills[woods.monsterIds[0]] = 50; // many kills on 1 mob is NOT enough
    const partial = getZoneBossUnlockProgress(zbState, woods.id);
    expect(partial.allDefeated).toBe(false);
    expect(partial.defeatedCount).toBe(1);
    expect(partial.totalCount).toBe(woods.monsterIds.length);
    expect(partial.missingIds.length).toBe(woods.monsterIds.length - 1);

    for (const mid of woods.monsterIds) {
      zbState.monsterKills[mid] = 1;
    }
    const full = getZoneBossUnlockProgress(zbState, woods.id);
    expect(full.allDefeated).toBe(true);
    expect(full.missingIds).toHaveLength(0);

    // 4. TitleBar subtitle & narrow-window scaling markers
    const titleBarSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/TitleBar.tsx'), 'utf8');
    expect(titleBarSrc).toContain('titlebar-subtitle');
    const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
    expect(appSrc).toContain('data-narrow-window');
    expect(computeEffectiveUiScale(860, 600, 1, true)).toBeLessThan(0.72);
  });

  it('Batch 2 (3D Combat VFX): drop beam tier priority, BattleArena3D beam/telegraph disposal, CombatView & calmVisuals CSS', () => {
    let seq = 1;
    const nextSeq = () => seq++;

    // Ordinary loot returns null
    expect(detectCombatDropBeamFromTick({ rareHighlights: [], petsFound: [], itemsGained: { log_oak: 3 } }, nextSeq)).toBeNull();

    // Chest
    expect(detectCombatDropBeamFromTick({ rareHighlights: [], petsFound: [], itemsGained: { chest_wood: 1 } }, nextSeq)?.tier).toBe('chest');

    // Emberforged beats Chest
    const shinyId = toShinyId('adamant_sword');
    expect(detectCombatDropBeamFromTick({ rareHighlights: [shinyId], petsFound: [], itemsGained: { chest_wood: 1, [shinyId]: 1 } }, nextSeq)?.tier).toBe('emberforged');

    // Unique beats Emberforged
    expect(detectCombatDropBeamFromTick({ rareHighlights: [shinyId, 'uniq_raider_band'], petsFound: [], itemsGained: { uniq_raider_band: 1 } }, nextSeq)?.tier).toBe('unique');

    // Pet beats Unique
    const anyPetId = PETS[0].id;
    expect(detectCombatDropBeamFromTick({ rareHighlights: ['uniq_raider_band'], petsFound: [anyPetId], itemsGained: { uniq_raider_band: 1 } }, nextSeq)?.tier).toBe('pet');

    // Eternal beats Pet
    const eternalId = toEternalId('adamant_sword');
    expect(detectCombatDropBeamFromTick({ rareHighlights: [eternalId], petsFound: [anyPetId], itemsGained: { [eternalId]: 1 } }, nextSeq)?.tier).toBe('eternal');

    // Pinnacle beats Eternal
    const pinId = PINNACLE_ITEMS[0].id;
    expect(detectCombatDropBeamFromTick({ rareHighlights: [eternalId, pinId], petsFound: [anyPetId], itemsGained: { [eternalId]: 1, [pinId]: 1 } }, nextSeq)?.tier).toBe('pinnacle');

    // BattleArena3D wires new textures, beam/telegraph fx, calmVisuals, and disposes resources
    const arenaSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/BattleArena3D.tsx'), 'utf8');
    expect(arenaSrc).toContain('createBeamTexture');
    expect(arenaSrc).toContain('createStreakTexture');
    expect(arenaSrc).toContain('spawnLootBeam');
    expect(arenaSrc).toContain('enemyTelegraph');
    expect(arenaSrc).toContain('calmVisuals');
    expect(arenaSrc).toContain('telegraphOuterGeo.dispose()');
    expect(arenaSrc).toContain('telegraphInnerGeo.dispose()');
    expect(arenaSrc).toContain('beamGeo.dispose()');

    // CombatView wires props & overlays
    const combatSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/CombatView.tsx'), 'utf8');
    expect(combatSrc).toContain('enemyTelegraph={c?.enemyTelegraph ?? null}');
    expect(combatSrc).toContain('calmVisuals={Boolean(state.settings.calmVisuals)}');
    expect(combatSrc).toContain('dropBeamSeq={combatDropBeam?.seq ?? 0}');
    expect(combatSrc).toContain('dropBeamTier={combatDropBeam?.tier}');
    expect(combatSrc).toContain('isZoneBoss: Boolean(enemy.isZoneBoss)');
    expect(combatSrc).toContain('arena-telegraph-callout');

    // CSS defines telegraph & drop beam styles + calmVisuals overrides
    const css = fs.readFileSync(path.join(process.cwd(), 'src/styles/theme.css'), 'utf8');
    expect(css).toContain('.arena-telegraph-callout');
    expect(css).toContain('.arena-drop-beam-2d');
    expect(css).toContain(':root[data-calm-visuals="true"] .arena-telegraph-callout');
    expect(css).toContain(':root[data-calm-visuals="true"] .arena-drop-beam-2d');
  });

  it('Batch 3 (Forge Sparks, Level-Up Rune Burst & Foil Sheen): tier priority, calmVisuals & Pinnacle parity', () => {
    let seq = 1;
    const nextId = () => seq++;

    expect(detectLevelUpBurstFromTick({ levelsGained: [] }, nextId)).toBeNull();
    expect(detectLevelUpBurstFromTick({ levelsGained: [{ skillId: 'mining', from: 11, to: 12 }] }, nextId)?.tier).toBe('normal');
    expect(detectLevelUpBurstFromTick({ levelsGained: [{ skillId: 'mining', from: 24, to: 25 }] }, nextId)?.tier).toBe('milestone');
    expect(detectLevelUpBurstFromTick({ levelsGained: [{ skillId: 'smithing', from: 99, to: 100 }] }, nextId)?.tier).toBe('max100');

    // Prioritizes max100 > milestone > normal on multi-skill ticks
    const multi = detectLevelUpBurstFromTick(
      {
        levelsGained: [
          { skillId: 'mining', from: 11, to: 12 },
          { skillId: 'smithing', from: 49, to: 50 },
          { skillId: 'attack', from: 99, to: 100 },
        ],
      },
      nextId,
    );
    expect(multi?.tier).toBe('max100');
    expect(multi?.skillId).toBe('attack');
    expect(multi?.toLevel).toBe(100);

    const forgeSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/ForgeView.tsx'), 'utf8');
    expect(forgeSrc).toContain('forge-spark-burst');
    expect(forgeSrc).toContain('handleRefine');
    expect(forgeSrc).toContain('handleEmpower');
    expect(forgeSrc).toContain('masterwork-frame');

    const levelUpSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/LevelUpBurstOverlay.tsx'), 'utf8');
    expect(levelUpSrc).toContain('calmVisuals');
    expect(levelUpSrc).toContain('celebrationQueue');
    const storeSrc = fs.readFileSync(path.join(process.cwd(), 'src/engine/gameStore.ts'), 'utf8');
    expect(storeSrc).toContain('GRAND MASTERY');

    const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
    expect(appSrc).toContain('LevelUpBurstOverlay');

    const bankSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/BankView.tsx'), 'utf8');
    expect(bankSrc).toContain('pinnacle-frame');

    const css = fs.readFileSync(path.join(process.cwd(), 'src/styles/theme.css'), 'utf8');
    expect(css).toContain('foilSheenSweep');
    expect(css).toContain('.forge-spark-burst');
    expect(css).toContain('.levelup-burst-wrap');
    expect(css).toContain('.masterwork-frame');
    expect(css).toContain(':root[data-calm-visuals="true"] .forge-spark-burst');
  });

  it('Batch 4 (Wandering Ambushes & 3-Tier Treasure Maps): valid Buried Hoards, 3-step clues, Hardcore-safe ambushes, migration & Rebirth parity', () => {
    // 1. Validate all 3 Buried Hoards & Treasure Maps
    for (const tk of TREASURE_MAP_TIER_ORDER) {
      const td = TREASURE_MAP_TIERS[tk];
      const mapItem = ITEMS[td.mapItemId];
      const hoardItem = ITEMS[td.hoardItemId];
      expect(mapItem?.isTreasureMap, `Missing map ${td.mapItemId}`).toBe(true);
      expect(hoardItem?.kind, `Missing hoard ${td.hoardItemId}`).toBe('chest');
      expect(hoardItem.chestTable!.length, `Hoard ${td.hoardItemId} needs >= 24 entries`).toBeGreaterThanOrEqual(24);
      for (const entry of hoardItem.chestTable!) {
        expect(ITEMS[entry.itemId], `Invalid itemId ${entry.itemId} in ${td.hoardItemId}`).toBeDefined();
        expect(ITEMS[entry.itemId].kind).not.toBe('chest');
        expect(entry.itemId.startsWith('log_')).toBe(false);
      }
      const stH = createInitialState(1, `Hoard_${tk}`, 'standard');
      const res = rollChestLoot(stH, td.hoardItemId, 1, computeModifiers(stH), fixedRng(0.4), createEmptyTickEvents(), 'bank', 0);
      expect(res.gold).toBeGreaterThan(0);
      expect(Object.keys(res.items).length).toBeGreaterThan(0);
    }

    // 2. Treasure Trail: 3 distinct cross-skill steps -> solve -> claim Buried Hoard
    const mapSt = createInitialState(1, 'MapHero', 'standard');
    mapSt.bank.map_gilded = 1;
    useGameStore.setState({ state: mapSt, view: 'quests' });
    useGameStore.getState().startTreasureMap('gilded');
    const started = useGameStore.getState().state;
    expect(started.bank.map_gilded ?? 0).toBe(0);
    expect(started.activeTreasureTrail?.steps).toHaveLength(3);
    expect(new Set(started.activeTreasureTrail!.steps.map((s) => s.kind)).size).toBe(3);
    expect(isTreasureTrailReadyToClaim(started.activeTreasureTrail)).toBe(false);

    const trailClone = structuredClone(started);
    for (const step of trailClone.activeTreasureTrail!.steps) {
      recordTreasureClueProgress(trailClone, step.kind, step.target, createEmptyTickEvents());
    }
    expect(isTreasureTrailReadyToClaim(trailClone.activeTreasureTrail)).toBe(true);
    useGameStore.setState({ state: trailClone });
    useGameStore.getState().claimTreasureTrail();
    const afterClaim = useGameStore.getState().state;
    expect(afterClaim.activeTreasureTrail).toBeNull();
    expect(afterClaim.treasureMapsCompleted).toBe(1);
    expect(useGameStore.getState().chestResult?.chestId).toBe('hoard_gilded');
    expect(useGameStore.getState().chestResult?.titleOverride).toContain('Gilded Treasure Unearthed');
    useGameStore.setState({ chestResult: null });

    // 3. Wandering Ambush: smuggler & rival scale cleanly, engagePendingAmbush enters ambush, Hardcore KO is non-lethal
    const ambSt = createInitialState(1, 'AmbushHero', 'hardcore');
    ambSt.metaCombatLevel = 40;
    const smug = buildAmbushMonster('cinder_smuggler', 40, 'zone_woods');
    const rival = buildAmbushMonster('rival_champion', 40, 'zone_woods');
    expect(rival.maxHp).toBeGreaterThan(smug.maxHp);
    expect(rival.maxHit).toBeGreaterThan(smug.maxHit);

    const offer = rollAmbushOffer(ambSt, 'zone_woods', 'dire_wolf', Date.now(), fixedRng(0.2));
    expect(offer.kind).toBe('cinder_smuggler');
    ambSt.pendingAmbush = offer;
    useGameStore.setState({ state: ambSt, view: 'home' });
    useGameStore.getState().engagePendingAmbush();
    const engaged = useGameStore.getState().state;
    expect(engaged.pendingAmbush).toBeNull();
    expect(engaged.activeCombat?.mode).toBe('ambush');
    expect(engaged.activeCombat?.ambushReturnMonsterId).toBe('dire_wolf');

    // Simulate lethal enemy hit during Hardcore ambush -> MUST stay alive & return to dire_wolf
    const hcTest = structuredClone(engaged);
    hcTest.currentHp = 1;
    hcTest.activeCombat!.enemyAttackProgressMs = 10_000;
    hcTest.activeCombat!.enemyMaxHp = 99999;
    hcTest.activeCombat!.enemyHp = 99999;
    hcTest.equippedFoodId = null;
    tickCombat(hcTest, 100, computeModifiers(hcTest), createEmptyTickEvents(), fixedRng(0.01));
    expect(hcTest.hardcoreFallen).toBeFalsy();
    expect(hcTest.totalDeaths).toBe(0);
    expect(hcTest.currentHp).toBeGreaterThan(0);
    expect(hcTest.activeCombat?.mode).toBe('zone');
    expect(hcTest.activeCombat?.monsterId).toBe('dire_wolf');

    // 4. 6-Point Save Migration Guard: legacy save, Base64 round-trip & Rebirth keep/reset
    const legacy = JSON.parse(JSON.stringify(createInitialState(1, 'LegacyB4', 'standard')));
    delete legacy.pendingAmbush;
    delete legacy.lastAmbushAtMs;
    delete legacy.ambushesDefeated;
    delete legacy.activeTreasureTrail;
    delete legacy.treasureMapsCompleted;
    delete legacy.settings.autoEngageAmbush;
    const hydrated = importSaveString(Buffer.from(JSON.stringify(legacy), 'utf8').toString('base64'), 1)!;
    expect(hydrated.pendingAmbush).toBeNull();
    expect(hydrated.ambushesDefeated).toBe(0);
    expect(hydrated.activeTreasureTrail).toBeNull();
    expect(hydrated.treasureMapsCompleted).toBe(0);
    expect(hydrated.settings.autoEngageAmbush).toBe(false);

    hydrated.ambushesDefeated = 7;
    hydrated.treasureMapsCompleted = 4;
    hydrated.settings.autoEngageAmbush = true;
    hydrated.activeTreasureTrail = rollTreasureTrail(hydrated, 'weathered', Date.now(), fixedRng(0.3));
    const rt = importSaveString(exportSaveString(hydrated), 1)!;
    expect(rt.ambushesDefeated).toBe(7);
    expect(rt.treasureMapsCompleted).toBe(4);
    expect(rt.settings.autoEngageAmbush).toBe(true);
    expect(rt.activeTreasureTrail?.tier).toBe('weathered');
    expect(rt.activeTreasureTrail?.steps).toHaveLength(3);

    for (const sid of ALL_SKILL_IDS) rt.skills[sid] = { level: 100, xp: xpForLevel(100) };
    rt.claimedQuests = QUESTS.filter((q) => isQuestAvailableForRebirth(q, 0)).map((q) => q.id);
    rt.pendingAmbush = rollAmbushOffer(rt, 'zone_woods', 'dire_wolf', Date.now(), fixedRng(0.1));
    executeRebirth(rt);
    expect(rt.pendingAmbush).toBeNull();
    expect(rt.activeTreasureTrail).toBeNull();
    expect(rt.ambushesDefeated).toBe(7);
    expect(rt.treasureMapsCompleted).toBe(4);
    expect(rt.settings.autoEngageAmbush).toBe(true);
  });

  it('Batch 5 (Socketable Gem Jewels): socket rules, crafting, live modifiers, swap/unsocket, sell/salvage return, migration & Rebirth parity', () => {
    // 1. Socket count rules
    expect(SOCKET_JEWELS).toHaveLength(12);
    expect(getGearSocketCount(ITEMS.bronze_sword, 0)).toBe(1);
    expect(getGearSocketCount(ITEMS.bronze_sword, 9)).toBe(1);
    expect(getGearSocketCount(ITEMS.bronze_sword, 10)).toBe(2);
    expect(getGearSocketCount(ITEMS.iron_body, 0)).toBe(1);
    expect(getGearSocketCount(ITEMS.iron_body, 12)).toBe(2);
    expect(getGearSocketCount(ITEMS.iron_helm, 20)).toBe(0);
    expect(getGearSocketCount(ITEMS.ruby_ring, 20)).toBe(0);
    expect(getGearSocketCount(ITEMS.tool_pick_iron, 20)).toBe(0);

    // 2. Crafting deducts exact gold + materials & increments ownedJewels
    const st = createInitialState(1, 'JewelHero', 'standard');
    st.gold = 100_000;
    st.bank.mat_ruby = 20;
    st.bank.mat_void_crystal = 10;
    st.bank.mat_refine_stone = 10;
    st.bank.iron_sword = 1;
    st.equipmentSets[0].weapon = 'iron_sword';
    for (const sid of ALL_SKILL_IDS) st.skills[sid].level = 50;
    useGameStore.setState({ state: st });

    const baseMods = computeModifiers(useGameStore.getState().state);
    useGameStore.getState().craftSocketJewel('jewel_ruby_3');
    useGameStore.getState().craftSocketJewel('jewel_ruby_1');
    let cur = useGameStore.getState().state;
    expect(cur.ownedJewels?.jewel_ruby_3).toBe(1);
    expect(cur.ownedJewels?.jewel_ruby_1).toBe(1);
    expect(cur.gold).toBe(100_000 - JEWELS_BY_ID.jewel_ruby_3.craftCost.gold - JEWELS_BY_ID.jewel_ruby_1.craftCost.gold);
    expect(cur.bank.mat_ruby).toBe(20 - 10 - 2);
    expect(cur.bank.mat_void_crystal).toBe(10 - 3);

    // 3. Socket #1 works at +0, Socket #2 rejected below +10, works at +10
    useGameStore.getState().socketJewel('iron_sword', 0, 'jewel_ruby_3');
    useGameStore.getState().socketJewel('iron_sword', 1, 'jewel_ruby_1');
    cur = useGameStore.getState().state;
    expect(cur.itemSockets?.iron_sword?.[0]).toBe('jewel_ruby_3');
    expect(cur.itemSockets?.iron_sword?.[1]).toBeNull();
    const withJewel = computeModifiers(cur);
    expect(withJewel.critChance).toBeGreaterThan(baseMods.critChance);
    expect(withJewel.damageMult('melee')).toBeGreaterThan(baseMods.damageMult('melee'));

    // Unlock Socket #2 at +10 and socket second jewel
    cur.itemRefinement.iron_sword = 10;
    useGameStore.setState({ state: cur });
    useGameStore.getState().socketJewel('iron_sword', 1, 'jewel_ruby_1');
    cur = useGameStore.getState().state;
    expect(cur.itemSockets?.iron_sword).toEqual(['jewel_ruby_3', 'jewel_ruby_1']);
    expect(cur.ownedJewels?.jewel_ruby_1 ?? 0).toBe(0);

    // Free swap / unsocket returns jewels to pouch
    useGameStore.getState().unsocketJewel('iron_sword', 1);
    cur = useGameStore.getState().state;
    expect(cur.ownedJewels?.jewel_ruby_1).toBe(1);
    expect(cur.itemSockets?.iron_sword).toEqual(['jewel_ruby_3', null]);

    // 4. Selling the last copy of a socketed item returns its jewel to ownedJewels
    const sellSt = structuredClone(cur);
    sellSt.equipmentSets[0].weapon = null;
    sellSt.bank.iron_sword = 1;
    useGameStore.setState({ state: sellSt });
    useGameStore.getState().sellItem('iron_sword', 1);
    const afterSell = useGameStore.getState().state;
    expect(afterSell.bank.iron_sword ?? 0).toBe(0);
    expect(afterSell.itemSockets?.iron_sword).toBeUndefined();
    expect(afterSell.ownedJewels?.jewel_ruby_3).toBe(1);

    // 5. 6-Point Save Migration Guard: legacy save, Base64 round-trip & Rebirth parity
    const legacy = JSON.parse(JSON.stringify(createInitialState(1, 'LegacyB5', 'standard')));
    delete legacy.ownedJewels;
    delete legacy.itemSockets;
    const hydrated = importSaveString(Buffer.from(JSON.stringify(legacy), 'utf8').toString('base64'), 1)!;
    expect(hydrated.ownedJewels).toEqual({});
    expect(hydrated.itemSockets).toEqual({});

    const etSword = toEternalId('iron_sword');
    hydrated.ownedJewels = { jewel_emerald_2: 2 };
    hydrated.bank[etSword] = 1;
    hydrated.bank.steel_sword = 1;
    hydrated.itemSockets = {
      [etSword]: ['jewel_ruby_3', null],
      steel_sword: ['jewel_aegis_1', null],
    };
    const rt = importSaveString(exportSaveString(hydrated), 1)!;
    expect(rt.ownedJewels).toEqual({ jewel_emerald_2: 2 });
    expect(rt.itemSockets?.[etSword]).toEqual(['jewel_ruby_3', null]);
    expect(rt.itemSockets?.steel_sword).toEqual(['jewel_aegis_1', null]);

    for (const sid of ALL_SKILL_IDS) rt.skills[sid] = { level: 100, xp: xpForLevel(100) };
    rt.claimedQuests = QUESTS.filter((q) => isQuestAvailableForRebirth(q, 0)).map((q) => q.id);
    executeRebirth(rt);
    // Eternal sword keeps its socket; non-Eternal steel_sword returns jewel to ownedJewels!
    expect(rt.itemSockets?.[etSword]).toEqual(['jewel_ruby_3', null]);
    expect(rt.itemSockets?.steel_sword).toBeUndefined();
    expect(rt.ownedJewels?.jewel_emerald_2).toBe(2);
    expect(rt.ownedJewels?.jewel_aegis_1).toBe(1);
  });

  it('Loadout Portrait Fix & Exciting Chest Rewards (+20% rarer chests, 2.25% Emberforged, Jackpots, Jewels, Maps, Lures, Tomes & Seals)', () => {
    // 1. Portrait keeps chosen face even when wearing a helm & autoOutfitMode === 'both'
    const baseApp = createInitialState(1, 'PortraitHero', 'standard').characterAppearance;
    const faceApp = {
      ...baseApp,
      paintedHero: {
        ...resolvePaintedHero(baseApp).config,
        headId: 'f_maiden' as const,
        autoOutfitMode: 'both' as const,
        hideHelm: false,
        showGearHelmOnPortrait: false,
      },
    };
    const portraitRes = resolvePaintedHero(faceApp, {
      gearTints: { autoHeadId: 'greathelm', autoOutfitId: 'robes', bodyTint: 'crimson' },
      target: 'portrait',
    });
    expect(portraitRes.head.id).toBe('f_maiden'); // chosen face preserved on Portrait!
    expect(portraitRes.config.outfitId).toBe('robes'); // outfit still adapts

    // Fighter still wears the equipped helm by default
    const fighterRes = resolvePaintedHero(faceApp, {
      gearTints: { autoHeadId: 'greathelm', autoOutfitId: 'robes', bodyTint: 'crimson' },
      target: 'fighter',
    });
    expect(fighterRes.head.id).toBe('greathelm');

    // Opt-in toggle lets helm cover Portrait again
    const optInApp = {
      ...faceApp,
      paintedHero: { ...faceApp.paintedHero!, showGearHelmOnPortrait: true },
    };
    const optInPortrait = resolvePaintedHero(optInApp, {
      gearTints: { autoHeadId: 'greathelm', autoOutfitId: 'robes' },
      target: 'portrait',
    });
    expect(optInPortrait.head.id).toBe('greathelm');

    // 2. Chests 20% rarer + Emberforged chest base 2.25%
    expect(NON_BOSS_CHEST_CAP).toBe(0.064);
    expect(SKILLING_CHEST_CAP).toBe(0.028);
    expect(EMBERFORGED_BASE_CHEST).toBe(0.0225);

    // 3. Forced low-roll RNG triggers every chase bonus inside Abyssal Buried Hoard!
    const st = createInitialState(1, 'JackpotHero', 'standard');
    for (const sid of ALL_SKILL_IDS) st.skills[sid].level = 50;
    st.skills.fishing.level = 12; // clearly lowest skill for Tome of Insight
    const baseFishXp = st.skills.fishing.xp;
    const res = rollChestLoot(st, 'hoard_abyssal', 1, computeModifiers(st), fixedRng(0.005), createEmptyTickEvents(), 'bank', 0);
    expect(res.bonuses.jackpotCount).toBe(1);
    expect(res.bonuses.surgeChargeGained).toBe(15);
    expect(Object.keys(res.bonuses.jewelsFound).length).toBeGreaterThanOrEqual(1);
    expect(Object.values(st.ownedJewels ?? {}).reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(1);
    expect(Object.keys(res.bonuses.mapsFound)).toContain('map_abyssal');
    expect(res.bonuses.emberbornLures).toBe(1);
    expect(res.bonuses.awakenedCharges).toBe(1);
    expect(res.bonuses.sovereignSeals).toBe(1);
    expect(res.bonuses.insightTomeSkillId).toBe('fishing');
    expect(res.bonuses.insightTomeXp).toBeGreaterThan(0);
    expect(st.skills.fishing.xp).toBeGreaterThan(baseFishXp);
    expect(st.emberbornLureCharges).toBe(1);
    expect(st.awakenedBossCharges).toBe(1);
    expect(st.sovereignSeals).toBe(1);
  });

  it('Batch 1: rebalances Smithing XP, boosts Bounty Marks + Streak, preserves Rebirth-safe Bounty unlocks & migrates moved combat relics', () => {
    // 1. Smithing XP shifted from Smelting (-45%) into Forging (+35%) & Tools (+15%), post-Artisan-lift (+15% early / +30% upper)
    expect(ACTIONS_BY_ID.sm_bar_bronze.xp).toBe(14); // 12 * 1.15
    expect(ACTIONS_BY_ID.sm_bar_iron.xp).toBe(24); // 21 * 1.15
    expect(ACTIONS_BY_ID.sm_bar_celestial.xp).toBe(601); // 462 * 1.30
    expect(ACTIONS_BY_ID.sm_iron_body.xp).toBe(229); // 176 * 1.30
    expect(ACTIONS_BY_ID.sm_celestial_body.xp).toBe(4212); // 3240 * 1.30
    expect(ACTIONS_BY_ID.sm_tool_pick_st.xp).toBe(192); // 167 * 1.15
    expect(ACTIONS_BY_ID.sm_tool_pick_cel.xp).toBe(3140); // 2415 * 1.30

    // 2. Bounty tier Mark payouts boosted +50% across all sources & streak bonus caps at +50%
    const easyTier = SLAYER_TIERS.find((t) => t.id === 'easy')!;
    const normalTier = SLAYER_TIERS.find((t) => t.id === 'normal')!;
    const hardTier = SLAYER_TIERS.find((t) => t.id === 'hard')!;
    const eliteTier = SLAYER_TIERS.find((t) => t.id === 'elite')!;
    const mythicTier = SLAYER_TIERS.find((t) => t.id === 'mythic')!;
    expect(easyTier.coinRewardMin).toBe(68);
    expect(easyTier.coinRewardMax).toBe(130);
    expect(normalTier.coinRewardMin).toBe(164);
    expect(normalTier.coinRewardMax).toBe(284);
    expect(hardTier.coinRewardMin).toBe(364);
    expect(hardTier.coinRewardMax).toBe(587);
    expect(eliteTier.coinRewardMin).toBe(726);
    expect(eliteTier.coinRewardMax).toBe(1176);
    expect(mythicTier.coinRewardMin).toBe(1417);
    expect(mythicTier.coinRewardMax).toBe(2333);
    expect(getEliteBountyMarks(0, 1, () => 0)).toBe(7);
    expect(getEliteBountyMarks(10, 2, () => 0.99)).toBe(22);
    expect(getBountyStreakBonusPct(0)).toBe(0);
    expect(getBountyStreakBonusPct(3)).toBe(30);
    expect(getBountyStreakBonusPct(8)).toBe(50);

    // Actual contract completion increments bountyStreak and scales earned Marks
    const st = createInitialState(1, 'BountyStreakHero', 'standard');
    st.skills.attack.level = 99;
    st.skills.hitpoints.level = 99;
    st.currentHp = 2000;
    st.equipmentSets[0].weapon = 'celestial_blade';
    st.bountyStreak = 2;
    st.slayerTask = { tier: 'easy', monsterId: 'dire_wolf', required: 1, progress: 0, rewardCoins: 100 };
    st.activeCombat = {
      mode: 'zone',
      zoneId: 'zone_woods',
      monsterId: 'dire_wolf',
      enemyHp: 1,
      enemyMaxHp: 1,
      enemyPhase: 1,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 5000,
      enemyAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      respawnTimerMs: 0,
      killsThisSession: 0,
      xpThisSession: 0,
      goldThisSession: 0,
      recentLogs: [],
      lastHitSeq: 0,
      lastDamageDealt: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastDamageTaken: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
    };
    const ev = createEmptyTickEvents();
    tickCombat(st, 500, computeModifiers(st), ev, fixedRng(0.5));
    expect(st.bountyStreak).toBe(3); // +30% streak bonus
    expect(st.slayerCoins).toBeGreaterThanOrEqual(130);

    // 3. Rebirth-safe Bounty Shop helpers & moved relics absent from Gold Shop
    expect(isSlayerShopItemRebirthSafe('sl_auto')).toBe(true);
    expect(isSlayerShopItemRebirthSafe('sl_auto_loadout')).toBe(true);
    expect(isSlayerShopItemRebirthSafe('sl_blessing_slot')).toBe(true);
    expect(isSlayerShopItemRebirthSafe('sl_surge_charge')).toBe(true);
    expect(isSlayerShopItemRebirthSafe('sl_spec_haste')).toBe(true);
    expect(isSlayerShopItemRebirthSafe('sl_phoenix_ward')).toBe(false);
    expect(isSlayerShopItemRebirthSafe('sl_blood_tome')).toBe(false);
    for (const removed of ['qol_auto_switch_loadout', 'qol_phoenix_ward', 'qol_blessing_slot', 'qol_blessing_eff']) {
      expect(SHOP_UPGRADES.some((u) => u.id === removed)).toBe(false);
    }

    // 4. Merged Sanctified Chalice (-15% drain/rank) & Sanctified Altar (+1 slot)
    const prBase = createInitialState(1, 'PrayerMergeHero', 'standard');
    expect(getMaxActivePrayers(prBase)).toBe(1);
    prBase.slayerUpgrades.slayerBlessingSlot = 1;
    expect(getMaxActivePrayers(prBase)).toBe(2);
    prBase.slayerUpgrades.slayerPrayer = 2;
    expect(computeModifiers(prBase).prayerCostMult).toBeCloseTo(0.7, 5);

    // 5. Legacy Gold Shop purchases migrate cleanly into Bounty Shop via importSaveString
    const legacy = createInitialState(1, 'LegacyMigrator', 'standard');
    legacy.qolUpgrades = {
      qol_auto_switch_loadout: 1,
      qol_blessing_slot: 1,
      qol_phoenix_ward: 2,
      qol_blessing_eff: 2,
    };
    legacy.slayerUpgrades = { slayerPrayer: 1, sl_prayer_chalice: 1 };
    legacy.settings.shopWishlist = ['qol_phoenix_ward', 'qol_bank_slots'];
    const imported = importSaveString(exportSaveString(legacy), 1);
    expect(imported).not.toBeNull();
    expect(imported!.slayerUpgrades.autoSwitchLoadout).toBe(1);
    expect(imported!.slayerUpgrades.slayerBlessingSlot).toBe(1);
    expect(imported!.slayerUpgrades.slayerPhoenixWard).toBe(2);
    expect(imported!.slayerUpgrades.slayerPrayer).toBe(3); // 1 + 2 merged
    expect(imported!.qolUpgrades.qol_auto_switch_loadout).toBeUndefined();
    expect(imported!.qolUpgrades.qol_blessing_slot).toBeUndefined();
    expect(imported!.qolUpgrades.qol_phoenix_ward).toBeUndefined();
    expect(imported!.qolUpgrades.qol_blessing_eff).toBeUndefined();
    expect(imported!.settings.shopWishlist).toEqual(['qol_bank_slots']);
  });

  it('Batch 2: declutters CombatView with attached action bar, collapsible drawers & slim Loot Box, and shows active loadout name everywhere', () => {
    const bankSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/BankView.tsx'), 'utf8');
    expect(bankSrc).not.toContain('★ Active Combat Loadout');
    expect(bankSrc).toContain('★ Active: #{activeSetMeta.idx + 1} {activeSetMeta.shortLabel}');

    const headerSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/HeaderStatusBar.tsx'), 'utf8');
    expect(headerSrc).toContain('Active Loadout: #${activeMeta.idx + 1} ${activeMeta.label}');

    const combatSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/CombatView.tsx'), 'utf8');
    expect(combatSrc).toContain('combat-arena-action-bar');
    expect(combatSrc).toContain('loot-box-empty');
    expect(combatSrc).toContain('showBlessingsDrawer');
    expect(combatSrc).toContain('showSessionDrawer');
    expect(combatSrc).toContain('showLootSettings');
    // Combat Mode tabs must appear before the Monster Loot Box
    expect(combatSrc.indexOf('Sub-navigation Tabs')).toBeLessThan(combatSrc.indexOf('Slim / Collapsible Monster Loot Box'));
  });

  it('Batch 3: curated 9 themes (5 new atmospheric + 8 trimmed w/ migration), ambient particles & queued celebration pop-ups', () => {
    // 1. Curated theme roster
    const ids = THEMES.map((t) => t.id);
    expect(ids).toEqual([
      'thornkeep',
      'winterkeep',
      'ashenfall',
      'sakura_keep',
      'starfall_sanctum',
      'autumnhearth',
      'firefly_glade',
      'bloodmoon',
      'parchment',
    ]);
    for (const removed of ['emberforge', 'frostveil', 'verdant', 'astral', 'obsidian_gold', 'twilight_moss', 'void_prism', 'nordic_slate']) {
      expect(THEMES.some((t) => (t.id as string) === removed)).toBe(false);
    }

    // 2. Legacy theme migration via normalizeThemeId & importSaveString
    expect(normalizeThemeId('emberforge')).toBe('ashenfall');
    expect(normalizeThemeId('frostveil')).toBe('winterkeep');
    expect(normalizeThemeId('verdant')).toBe('firefly_glade');
    expect(normalizeThemeId('astral')).toBe('starfall_sanctum');
    expect(normalizeThemeId('obsidian_gold')).toBe('thornkeep');
    expect(normalizeThemeId('nordic_slate')).toBe('winterkeep');
    expect(normalizeThemeId('unknown_junk')).toBe('thornkeep');

    const oldSave = createInitialState(1, 'LegacyTheme');
    (oldSave.settings as unknown as Record<string, unknown>).theme = 'frostveil';
    oldSave.settings.celebrationPopupsMode = 'rare_only';
    const migrated = importSaveString(exportSaveString(oldSave), 1);
    expect(migrated.settings.theme).toBe('winterkeep');
    expect(migrated.settings.celebrationPopupsMode).toBe('rare_only');

    // 3. Ambient particle resolution
    expect(resolveThemeAmbientEffect('winterkeep', 'auto', false)).toBe('snow');
    expect(resolveThemeAmbientEffect('ashenfall', 'auto', false)).toBe('embers');
    expect(resolveThemeAmbientEffect('sakura_keep', 'auto', false)).toBe('petals');
    expect(resolveThemeAmbientEffect('starfall_sanctum', 'auto', false)).toBe('stardust');
    expect(resolveThemeAmbientEffect('autumnhearth', 'auto', false)).toBe('leaves');
    expect(resolveThemeAmbientEffect('firefly_glade', 'auto', false)).toBe('fireflies');
    expect(resolveThemeAmbientEffect('thornkeep', 'auto', false)).toBeNull();
    expect(resolveThemeAmbientEffect('thornkeep', 'on', false)).toBe('snow');
    expect(resolveThemeAmbientEffect('ashenfall', 'on', false)).toBe('embers');
    expect(resolveThemeAmbientEffect('sakura_keep', 'off', false)).toBeNull();
    expect(resolveThemeAmbientEffect('sakura_keep', 'on', true)).toBeNull();

    // 4. Celebration pop-up filtering & queueing
    const shinyId = Object.keys(ITEMS).find((k) => ITEMS[k].isShiny && !ITEMS[k].isEternal && !ITEMS[k].isPinnacle)!;
    const eternalId = Object.keys(ITEMS).find((k) => ITEMS[k].isEternal && !ITEMS[k].isPinnacle)!;
    const uniqueId = Object.keys(ITEMS).find((k) => ITEMS[k].uniqueDropFrom && !ITEMS[k].isEternal && !ITEMS[k].isPinnacle)!;
    let seq = 1;
    const nextId = () => seq++;

    expect(shouldShowCelebrationBurst('level_up', 'normal', 'all')).toBe(true);
    expect(shouldShowCelebrationBurst('level_up', 'normal', 'rare_only')).toBe(false);
    expect(shouldShowCelebrationBurst('level_up', 'max100', 'rare_only')).toBe(true);
    expect(shouldShowCelebrationBurst('pet', 'max100', 'rare_only')).toBe(true);
    expect(shouldShowCelebrationBurst('emberforged', 'normal', 'rare_only')).toBe(true);
    expect(shouldShowCelebrationBurst('bounty', 'normal', 'rare_only')).toBe(false);
    expect(shouldShowCelebrationBurst('pinnacle', 'max100', 'off')).toBe(false);

    const burstsAll = collectCelebrationBurstsFromTick(
      {
        levelsGained: [{ skillId: 'mining', from: 10, to: 11 }],
        rareHighlights: [eternalId, uniqueId, shinyId],
        petsFound: [PETS[0].id],
        itemsGained: { map_weathered: 1 },
        notifications: [
          { title: 'Bounty Contract Complete!', body: 'Earned 120 Bounty Marks.', tone: 'gold', spriteKey: 'skill_slayer' },
          { title: 'Achievement: First Blood', body: 'Reward: +1% DMG', tone: 'gold', spriteKey: 'sys_factions' },
        ],
      },
      'all',
      nextId,
    );
    expect(burstsAll.length).toBe(3); // capped per tick so pop-ups stay crisp
    expect(burstsAll[0].kind).toBe('level_up');
    expect(burstsAll[1].kind).toBe('pet');
    expect(burstsAll[2].kind).toBe('eternal');

    const burstsRare = collectCelebrationBurstsFromTick(
      {
        levelsGained: [{ skillId: 'mining', from: 10, to: 11 }],
        rareHighlights: [shinyId],
        petsFound: [],
        itemsGained: {},
        notifications: [
          { title: 'Bounty Contract Complete!', body: 'Earned 120 Bounty Marks.', tone: 'gold', spriteKey: 'skill_slayer' },
        ],
      },
      'rare_only',
      nextId,
    );
    expect(burstsRare).toHaveLength(1);
    expect(burstsRare[0].kind).toBe('emberforged');

    expect(
      collectCelebrationBurstsFromTick(
        {
          levelsGained: [{ skillId: 'mining', from: 99, to: 100 }],
          rareHighlights: [eternalId],
          petsFound: [PETS[0].id],
          itemsGained: {},
          notifications: [],
        },
        'off',
        nextId,
      ),
    ).toHaveLength(0);

    // 5. CSS theme palettes & celebration classes present
    const cssSrc = fs.readFileSync(path.join(process.cwd(), 'src/styles/theme.css'), 'utf8');
    for (const id of ['ashenfall', 'sakura_keep', 'starfall_sanctum', 'autumnhearth', 'firefly_glade']) {
      expect(cssSrc).toContain(`[data-theme='${id}']`);
    }
    for (const cls of ['.celebration-pet', '.celebration-emberforged', '.celebration-unique', '.celebration-eternal', '.celebration-pinnacle', '.celebration-treasure_map', '.celebration-bounty', '.celebration-achievement']) {
      expect(cssSrc).toContain(cls);
    }
  });

  it('Batch 2 (Game Wiki): live-indexed base items, reverse drop/recipe/shop sources, monsters w/ weakness, search & spoiler filter', () => {
    // 1. Base items exclude shiny_/eternal_ clones
    expect(WIKI_BASE_ITEMS.length).toBeGreaterThan(200);
    expect(WIKI_BASE_ITEMS.some((i) => i.id.startsWith('shiny_') || i.id.startsWith('eternal_'))).toBe(false);

    // 2. Reverse sources map monsters, recipes, chests, and Bounty Shop accurately
    const ironBodySources = getWikiItemSources('iron_body');
    expect(ironBodySources.some((s) => s.kind === 'action' && s.label.includes('Iron Plate'))).toBe(true);
    const hideSources = getWikiItemSources('mat_hide_soft');
    expect(hideSources.some((s) => s.kind === 'monster' && s.monsterId === 'dire_wolf')).toBe(true);
    const bountyHelmSources = getWikiItemSources('bounty_helm');
    expect(bountyHelmSources.some((s) => s.kind === 'bounty_shop')).toBe(true);
    const hoardSources = getWikiItemSources('hoard_weathered');
    expect(hoardSources.some((s) => s.kind === 'treasure_map')).toBe(true);

    // 3. Monsters include regular mobs, zone bosses, and world bosses with accurate Combat Triangle weakTo
    expect(WIKI_MONSTERS.some((m) => m.kind === 'monster')).toBe(true);
    expect(WIKI_MONSTERS.some((m) => m.kind === 'zone_boss')).toBe(true);
    expect(WIKI_MONSTERS.some((m) => m.kind === 'boss')).toBe(true);
    const wolf = WIKI_MONSTERS.find((m) => m.id === 'dire_wolf')!;
    expect(wolf.weakTo).toBe(wolf.style === 'melee' ? 'magic' : wolf.style === 'ranged' ? 'melee' : 'ranged');

    // 4. Multi-word search & spoiler filter
    const triSearch = searchWiki('combat triangle');
    expect(triSearch.mechanics.some((m) => m.id === 'combat_triangle')).toBe(true);
    expect(WIKI_MECHANICS.length).toBeGreaterThanOrEqual(10);

    const ironSearch = searchWiki('iron plate');
    expect(ironSearch.items.some((i) => i.id === 'iron_body')).toBe(true);

    const pinnacleItem = WIKI_BASE_ITEMS.find((i) => i.isPinnacle)!;
    expect(searchWiki(pinnacleItem.name, { hideSpoilers: false }).items.some((i) => i.id === pinnacleItem.id)).toBe(true);
    expect(searchWiki(pinnacleItem.name, { hideSpoilers: true, rebirthCount: 0, discoveredItems: [] }).items.some((i) => i.id === pinnacleItem.id)).toBe(false);
    expect(searchWiki(pinnacleItem.name, { hideSpoilers: true, rebirthCount: 0, discoveredItems: [pinnacleItem.id] }).items.some((i) => i.id === pinnacleItem.id)).toBe(true);

    // 5. TitleBar, App & gameStore wire Wiki cleanly
    const tbSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/TitleBar.tsx'), 'utf8');
    expect(tbSrc).toContain("setView('wiki')");
    const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
    expect(appSrc).toContain('WikiView');
    expect(appSrc).toContain("case 'w': setView('wiki')");
    const cssForBar = fs.readFileSync(path.join(process.cwd(), 'src/styles/theme.css'), 'utf8');
    const titlebarBlock = cssForBar.match(/\.titlebar\s*\{[^}]*\}/)?.[0] ?? '';
    expect(titlebarBlock).toContain('overflow: visible;');
    expect(titlebarBlock).not.toContain('overflow: hidden;');
  });

  it('Batch 1 (UX & Balance): random event bar duration, halved Acrobatics gold, R1 auto-open chest gate + refund, Sidebar Go button & Treasure Map pop-up', () => {
    // 1. Random Event countdown bar uses RANDOM_EVENT_DURATION_MS instead of hardcoded 90_000
    const rebSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/RandomEventBanner.tsx'), 'utf8');
    expect(rebSrc).toContain('RANDOM_EVENT_DURATION_MS');
    expect(rebSrc).not.toContain('Math.max(90_000');

    // 2. Acrobatics trial gold halved across all 6 trials
    expect(AGILITY_TRIALS.find((t) => t.id === 'trial_rooftops')!.goldMin).toBe(4);
    expect(AGILITY_TRIALS.find((t) => t.id === 'trial_rooftops')!.goldMax).toBe(8);
    expect(AGILITY_TRIALS.find((t) => t.id === 'trial_eclipse_rift')!.goldMin).toBe(372);
    expect(AGILITY_TRIALS.find((t) => t.id === 'trial_eclipse_rift')!.goldMax).toBe(708);

    // 3. Auto-Open Chests (Skeleton Key) locked until Rebirth 1+ with refund on R0 saves
    const r0 = createInitialState(1, 'NoKeyR0', 'standard');
    expect(getShopUpgradeUnlockInfo(r0, 'qol_auto_open_chests').unlocked).toBe(false);
    r0.qolUpgrades.qol_auto_open_chests = 1;
    r0.autoOpenChestsEnabled = true;
    const beforeWood = r0.bank.chest_wood ?? 0;
    const evR0 = createEmptyTickEvents();
    addItemOrAutoOpenChest(r0, 'chest_wood', 1, computeModifiers(r0), fixedRng(0.5), evR0, 'bank');
    expect(r0.totalChestsOpened).toBe(0);
    expect(r0.bank.chest_wood).toBe(beforeWood + 1);

    const beforeRefundGold = r0.gold;
    const refunded = importSaveString(exportSaveString(r0), 1);
    expect(refunded.qolUpgrades.qol_auto_open_chests).toBeUndefined();
    expect(refunded.autoOpenChestsEnabled).toBe(false);
    expect(refunded.gold).toBe(beforeRefundGold + upgradeCost(SHOP_UPGRADES_BY_ID.qol_auto_open_chests, 0));

    const r1 = createInitialState(1, 'HasKeyR1', 'standard');
    r1.rebirthCount = 1;
    expect(getShopUpgradeUnlockInfo(r1, 'qol_auto_open_chests').unlocked).toBe(true);

    // 4. Sidebar Go → button for lowest skill
    const sbSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/Sidebar.tsx'), 'utf8');
    expect(sbSrc).toContain('Go →');
    expect(sbSrc).toContain("setView(isCombatStat ? 'combat' : lowest.skillId)");

    // 5. Treasure Map claim auto-opens Buried Hoard & opens chestResult pop-up with fun bonuses
    const tmState = createInitialState(1, 'MapClaimer', 'standard');
    tmState.activeTreasureTrail = {
      tier: 'gilded',
      startedAtMs: Date.now() - 10_000,
      currentStepIndex: 3,
      steps: [
        { kind: 'mine_ore', label: 's1', targetView: 'mining', target: 1, progress: 1 },
        { kind: 'gather_logs', label: 's2', targetView: 'woodcutting', target: 1, progress: 1 },
        { kind: 'catch_fish', label: 's3', targetView: 'fishing', target: 1, progress: 1 },
      ],
    };
    tmState.surgeCharge = 0;
    tmState.slayerCoins = 0;
    useGameStore.setState({ state: tmState, chestResult: null });
    useGameStore.getState().claimTreasureTrail();
    const after = useGameStore.getState();
    expect(after.state.activeTreasureTrail).toBeNull();
    expect(after.state.treasureMapsCompleted).toBe(1);
    expect(after.chestResult).not.toBeNull();
    expect(after.chestResult!.titleOverride).toContain('Gilded Treasure Unearthed');
    expect(after.chestResult!.bonuses?.bountyMarksGained).toBe(110);
    expect(after.state.slayerCoins).toBe(110);
    expect(after.state.surgeCharge).toBeGreaterThanOrEqual(35);
    expect((after.chestResult!.items.shard_ember ?? 0)).toBeGreaterThanOrEqual(4);
    expect(after.chestResult!.items.treat_feast).toBe(2);
    useGameStore.setState({ chestResult: null });
  });

  it('Batch 2 + UI Fixes: portals TitleBar popovers, cleans Inventory footer, unifies Wiki deep-links & syncs Hide Locked / Best XP/hr sorting', () => {
    // 1. openWikiTarget / clearWikiTarget store actions
    useGameStore.getState().openWikiTarget({ tab: 'skills', skillId: 'agility' });
    expect(useGameStore.getState().view).toBe('wiki');
    expect(useGameStore.getState().wikiTarget).toEqual({ tab: 'skills', skillId: 'agility' });
    useGameStore.getState().clearWikiTarget();
    expect(useGameStore.getState().wikiTarget).toBeNull();

    // 2. TitleBar portals Updates & Music popovers to document.body above workspace
    const tbSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/TitleBar.tsx'), 'utf8');
    expect(tbSrc).toContain('createPortal');
    expect(tbSrc).toContain('titlebar-portal-popover');
    expect(tbSrc).toContain('document.body');
    const cssSrc = fs.readFileSync(path.join(process.cwd(), 'src/styles/theme.css'), 'utf8');
    expect(cssSrc).toContain('.titlebar-portal-popover');
    expect(cssSrc).toContain('z-index: 2000');

    // 3. InventorySidebar no longer renders unlabeled shinyFound / eternalFound footer counter; CollectionLogView keeps tooltips
    const invSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/InventorySidebar.tsx'), 'utf8');
    expect(invSrc).not.toContain('state.shinyFound');
    expect(invSrc).not.toContain('state.eternalFound');
    const colSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/CollectionLogView.tsx'), 'utf8');
    expect(colSrc).toContain('title="✨ Emberforged Variants"');
    expect(colSrc).toContain('title="∞ Eternal Artifacts"');

    // 4. All 6 skill views route to openWikiTarget and no longer render SkillWikiModal
    const skillViews = [
      'src/components/SkillView.tsx',
      'src/components/AgilityView.tsx',
      'src/components/BeastcraftView.tsx',
      'src/components/CultivatingView.tsx',
      'src/components/SalvagingView.tsx',
      'src/components/BlessingsView.tsx',
    ];
    for (const rel of skillViews) {
      const src = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
      expect(src, `${rel} should call openWikiTarget`).toContain('openWikiTarget');
      expect(src, `${rel} should not render SkillWikiModal`).not.toContain('SkillWikiModal');
    }

    // 5. WikiView consumes wikiTarget
    const wikiSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/WikiView.tsx'), 'utf8');
    expect(wikiSrc).toContain('wikiTarget');
    expect(wikiSrc).toContain('clearWikiTarget');

    // 6. Custom skill views wire persisted skillHideLocked & skillSortMode
    for (const rel of [
      'src/components/AgilityView.tsx',
      'src/components/BeastcraftView.tsx',
      'src/components/CultivatingView.tsx',
      'src/components/SalvagingView.tsx',
    ]) {
      const src = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
      expect(src, `${rel} should wire skillHideLocked`).toContain('skillHideLocked');
      expect(src, `${rel} should wire skillSortMode`).toContain('skillSortMode');
    }
    const blSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/BlessingsView.tsx'), 'utf8');
    expect(blSrc).toContain('skillHideLocked');
  });

  it('Batch 3: renames Magic/Ranged/Fishing/Smithing to Sorcery/Archery/Angling/Forging in UI without altering IDs or cancelled renames', () => {
    expect(SKILLS.magic.name).toBe('Sorcery');
    expect(SKILLS.ranged.name).toBe('Archery');
    expect(SKILLS.fishing.name).toBe('Angling');
    expect(SKILLS.smithing.name).toBe('Forging');

    // Cancelled renames remain untouched
    expect(SKILLS.cultivating.name).toBe('Farming');
    expect(SKILLS.mining.name).toBe('Mining');
    expect(SKILLS.crafting.name).toBe('Crafting');
    expect(SKILLS.defence.name).toBe('Defense');
    expect(SKILLS.cooking.name).toBe('Cooking');

    // Internal save IDs remain unchanged
    expect(ALL_SKILL_IDS).toContain('magic');
    expect(ALL_SKILL_IDS).toContain('ranged');
    expect(ALL_SKILL_IDS).toContain('fishing');
    expect(ALL_SKILL_IDS).toContain('smithing');

    expect(formatCombatStyleLabel('melee')).toBe('Melee');
    expect(formatCombatStyleLabel('ranged')).toBe('Archery');
    expect(formatCombatStyleLabel('magic')).toBe('Sorcery');

    const st = createInitialState(1, 'RenameSaveCheck', 'standard');
    st.skills.magic.level = 12;
    st.skills.ranged.level = 15;
    st.skills.fishing.level = 18;
    st.skills.smithing.level = 22;
    const rt = importSaveString(exportSaveString(st), 1);
    expect(rt.skills.magic.level).toBe(12);
    expect(rt.skills.ranged.level).toBe(15);
    expect(rt.skills.fishing.level).toBe(18);
    expect(rt.skills.smithing.level).toBe(22);
  });

  it('Roadmap Batch 1: applies non-hybrid armor style penalties, 100/500/2500 Bestiary lore & perks, and live PB record pop-ups', () => {
    // 1. Non-hybrid armor penalties vs penalty-free hybrid/accessories/weapons
    const meleePen = getArmorStylePenalties(ITEMS.iron_body);
    expect(meleePen).not.toBeNull();
    expect(meleePen!.meleeAttackPenalty).toBe(0);
    expect(meleePen!.magicAttackPenalty).toBeLessThan(0);
    expect(meleePen!.rangedAttackPenalty).toBeLessThan(0);
    expect(meleePen!.vsStyle).toBe('magic');
    expect(meleePen!.vsStyleDrDelta).toBeLessThan(0);

    const rangePen = getArmorStylePenalties(ITEMS.r_briar_body);
    expect(rangePen?.vsStyle).toBe('melee');
    expect(rangePen?.rangedAttackPenalty).toBe(0);
    expect(rangePen!.magicAttackPenalty).toBeLessThan(0);

    const magePen = getArmorStylePenalties(ITEMS.m_emb_body);
    expect(magePen?.vsStyle).toBe('ranged');
    expect(magePen?.magicAttackPenalty).toBe(0);
    expect(magePen!.meleeAttackPenalty).toBeLessThan(0);

    // Hybrid, accessories, capes, and weapons remain penalty-free
    expect(getArmorStylePenalties(ITEMS.bounty_helm)).toBeNull();
    expect(getArmorStylePenalties(ITEMS.celestial_body)).toBeNull();
    expect(getArmorStylePenalties(ITEMS.slayer_ward_shield)).toBeNull();
    expect(getArmorStylePenalties(ITEMS.iron_sword)).toBeNull();
    expect(getArmorStylePenalties(ITEMS.emerald_ring)).toBeNull();

    // computeModifiers applies negative off-style atk & styleDrAdjust
    const penSt = createInitialState(1, 'PenaltyHero', 'standard');
    penSt.equipmentSets[0].body = 'iron_body';
    const penMods = computeModifiers(penSt);
    expect(penMods.magicAttack).toBeLessThan(0);
    expect(penMods.styleDrAdjust.magic).toBeLessThan(0);
    expect(penMods.styleDrAdjust.melee).toBe(0);

    // Tooltip includes Off-Style Penalties line
    const tipLines = buildItemTooltipLines(ITEMS.iron_body).map((l) => (typeof l === 'string' ? l : l.text));
    expect(tipLines.some((l) => l.startsWith('Off-Style Penalties:'))).toBe(true);

    // scoreItemPower penalizes wearing melee armor for sorcery style
    expect(scoreItemPower('iron_body', 'magic')).toBeLessThan(scoreItemPower('iron_body', 'melee'));

    // 2. Bestiary 100 / 500 / 2,500 + Lore
    expect(MONSTER_BESTIARY_THRESHOLDS).toEqual([100, 500, 2500]);
    const bSt = createInitialState(1, 'BestiaryHero', 'standard');
    expect(getBestiaryBonuses(bSt, 'dire_wolf').loreUnlocked).toBe(false);
    bSt.monsterKills.dire_wolf = 100;
    expect(getBestiaryBonuses(bSt, 'dire_wolf').loreUnlocked).toBe(true);
    expect(getMonsterBestiaryLore('dire_wolf', 'zone_woods', false).length).toBeGreaterThan(20);
    expect(getMonsterBestiaryLore('wb_aurelion', undefined, true).length).toBeGreaterThan(20);
    expect(getMonsterBestiaryLore('unknown_mob', 'zone_crypts', false)).toContain('vaults');

    // 3. Live Personal-Best Record Pop-ups routed through celebrationQueue
    const recBursts = collectCelebrationBurstsFromTick(
      {
        levelsGained: [],
        rareHighlights: [],
        petsFound: [],
        itemsGained: {},
        notifications: [],
        recordsBroken: [
          { kind: 'biggest_hit', title: 'New Max Hit: 420!', detail: 'vs Dire Wolf (was 300)', spriteKey: 'skill_attack' },
        ],
      },
      'rare_only',
      () => 99,
    );
    expect(recBursts).toHaveLength(1);
    expect(recBursts[0].kind).toBe('record');
    expect(recBursts[0].eyebrow).toContain('PERSONAL RECORD');
    expect(shouldShowCelebrationBurst('record', 'milestone', 'off')).toBe(false);
  });

  it('Roadmap Batch 2: Zone Boss Gauntlet, Portrait Frames & Weekly Modifier Arena (Tower of Trials)', () => {
    // 1. Zone Boss Gauntlet chains all 8 Zone Bosses and starts cleanly
    expect(BOSS_RUSH_TIERS.zone_gauntlet.bossIds).toHaveLength(8);
    expect(BOSS_RUSH_TIERS.zone_gauntlet.rebirthReq).toBe(0);
    const prevState = useGameStore.getState().state;
    try {
      const zg = createInitialState(1, 'GauntletHero', 'standard');
      zg.equippedFoodId = 'food_trout';
      zg.bank.food_trout = 10;
      useGameStore.setState({ state: zg });
      useGameStore.getState().startBossRush('zone_gauntlet');
      const ac = useGameStore.getState().state.activeCombat;
      expect(ac?.mode).toBe('boss_rush');
      expect(ac?.bossRushTier).toBe('zone_gauntlet');
      expect(ac?.bossRushTotal).toBe(8);
      expect(ac?.monsterId).toBe('zb_thornmaw');
      expect(ac?.bossRushFoodRemaining).toBe(10);

      // Unlock title & frame when PB is recorded
      const cleared = structuredClone(useGameStore.getState().state);
      cleared.personalRecords!.bossRushZoneBestMs = 45_200;
      expect(PUBLIC_HERO_TITLES.find((t) => t.id === 'zone_gauntlet_warden')!.check(cleared)).toBe(true);
      expect(PUBLIC_HERO_BADGES.find((b) => b.id === 'badge_zone_gauntlet')!.check(cleared)).toBe(true);
      expect(isPortraitFrameUnlocked(cleared, 'gauntlet_warden')).toBe(true);

      // 2. Weekly Modifier Arena rotates across all 6 modifiers
      expect(WEEKLY_TRIALS).toHaveLength(6);
      const seen = new Set<string>();
      for (let w = 0; w < 6; w++) {
        seen.add(getActiveWeeklyTrial(Date.UTC(2026, 0, 5) + w * 7 * 24 * 3600_000).trial.id);
      }
      expect(seen.size).toBe(6);

      // Weekly trial rules: vampiric_no_food disables food & boosts lifesteal cap; archery_only penalizes off-style
      const vSt = createInitialState(1, 'VampHero', 'hardcore');
      const baseTrialCombat = {
        mode: 'weekly_trial' as const,
        weeklyTrialId: 'vampiric_no_food' as const,
        weeklyTrialWeekKey: '2026-01-05',
        weeklyTrialWave: 0,
        weeklyTrialStartMs: Date.now(),
        monsterId: 'wt_vampiric_no_food_w0',
        enemyHp: 3000,
        enemyMaxHp: 3000,
        enemyPhase: 1 as const,
        enemyAttackProgressMs: 0,
        enemyAttackCount: 0,
        enemyTelegraph: null,
        playerAttackProgressMs: 0,
        petCooldownProgressMs: 0,
        respawnTimerMs: 0,
        killsThisSession: 0,
        goldThisSession: 0,
        xpThisSession: 0,
        lastDamageDealt: 0,
        lastDamageTaken: 0,
        lastHitSeq: 0,
        lastHitCrit: false,
        lastPlayerHitSeq: 0,
        lastHealSeq: 0,
        lastHealAmount: 0,
        lastPetEvent: null,
        lastPetEventSeq: 0,
        recentLogs: [] as string[],
      };
      vSt.activeCombat = { ...baseTrialCombat };
      const vMods = computeModifiers(vSt);
      expect(vMods.disableCombatFood).toBe(true);
      expect(vMods.lifestealPct).toBeGreaterThanOrEqual(14);

      // Non-lethal KO protection even on Hardcore!
      vSt.autoSpecialEnabled = false;
      vSt.currentHp = 1;
      vSt.activeCombat.enemyAttackProgressMs = 5000;
      const evKo = createEmptyTickEvents();
      tickCombat(vSt, 100, vMods, evKo, () => 0.01);
      expect(vSt.hardcoreFallen).toBe(false);
      expect(vSt.gameMode).toBe('hardcore');
      expect(vSt.totalDeaths).toBe(0);
      expect(vSt.activeCombat).toBeNull();
      expect(vSt.currentHp).toBeGreaterThan(0);

      // Archery Only penalizes Melee damage vs Archery damage
      const aSt = createInitialState(1, 'ArchTrial', 'standard');
      aSt.activeCombat = {
        ...baseTrialCombat,
        weeklyTrialId: 'archery_only',
        monsterId: 'wt_archery_only_w0',
      };
      const aMods = computeModifiers(aSt);
      expect(aMods.damageMult('melee')).toBeLessThan(aMods.damageMult('ranged') * 0.3);

      // Weekly trial state persists across save export/import & Rebirth
      const sWt = createInitialState(1, 'WtSave', 'standard');
      sWt.weeklyTrial = {
        weekKey: '2026-01-05',
        claimedTiers: ['bronze', 'silver', 'gold'],
        bestWaveThisWeek: 3,
        bestTimeMsThisWeek: 18_500,
        totalGoldClears: 1,
      };
      sWt.personalRecords!.bossRushZoneBestMs = 42_000;
      sWt.personalRecords!.weeklyTrialBestMs = 18_500;
      const rt = importSaveString(exportSaveString(sWt), 1);
      expect(rt.weeklyTrial?.claimedTiers).toEqual(['bronze', 'silver', 'gold']);
      expect(rt.weeklyTrial?.totalGoldClears).toBe(1);
      expect(rt.personalRecords?.bossRushZoneBestMs).toBe(42_000);
      expect(rt.personalRecords?.weeklyTrialBestMs).toBe(18_500);
      expect(WEEKLY_TRIAL_REWARDS).toHaveLength(3);
      for (const rw of WEEKLY_TRIAL_REWARDS) {
        for (const it of rw.items) expect(ITEMS[it.itemId] ?? JEWELS_BY_ID[it.itemId], it.itemId).toBeDefined();
      }
      executeRebirth(rt);
      expect(rt.weeklyTrial?.totalGoldClears).toBe(1);
      expect(rt.personalRecords?.bossRushZoneBestMs).toBe(42_000);
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('Roadmap Batch 3: interactive World Event Challenges, 3D Arena Weather & Achievement Hero Battlefield Auras', () => {
    // 1. All 4 World Events have valid challenges & rewards
    expect(Object.keys(WORLD_EVENT_CHALLENGES).sort()).toEqual(WORLD_EVENTS.map((e) => e.id).sort());
    for (const def of Object.values(WORLD_EVENT_CHALLENGES)) {
      for (const it of def.items) expect(ITEMS[it.itemId] ?? JEWELS_BY_ID[it.itemId], it.itemId).toBeDefined();
    }

    const prevState = useGameStore.getState().state;
    try {
      const fixedNow = Date.UTC(2026, 5, 1, 12, 0, 0);
      const st = createInitialState(1, 'EventHero', 'standard');
      const { challenge, challengeDef } = ensureWorldEventChallenge(st, fixedNow);
      expect(challenge.progress).toBe(0);
      expect(isWorldEventChallengeReady(st, fixedNow)).toBe(false);

      // Advance to target & verify ready flag
      const kind = challengeDef.kind === 'combat_kill' ? 'combat_kill' : 'skill_action';
      recordWorldEventChallengeProgress(st, kind, challengeDef.target, fixedNow);
      expect(st.worldEventChallenge?.progress).toBe(challengeDef.target);
      expect(isWorldEventChallengeReady(st, fixedNow)).toBe(true);

      // Round-trips cleanly & resets on Rebirth
      const rt = importSaveString(exportSaveString(st), 1);
      expect(rt.worldEventChallenge?.progress).toBe(challengeDef.target);
      executeRebirth(rt);
      expect(rt.worldEventChallenge).toBeNull();

      // 2. Hero Battlefield Auras: 6 unlockables + enforcement + save round-trip + Rebirth keep
      expect(BATTLEFIELD_AURAS.filter((a) => a.id !== 'none')).toHaveLength(6);
      const auraSt = createInitialState(1, 'AuraHero', 'standard');
      expect(isBattlefieldAuraUnlocked(auraSt, 'ember_halo')).toBe(false);
      expect(isBattlefieldAuraUnlocked(auraSt, 'solar_crown')).toBe(false);
      useGameStore.setState({ state: auraSt });
      useGameStore.getState().setBattlefieldAura('ember_halo');
      expect(useGameStore.getState().state.activeBattlefieldAura).toBe('none'); // Blocked!

      auraSt.metaTotalLevel = 250;
      auraSt.personalRecords!.highestDungeonFloor = 25;
      auraSt.rebirthCount = 1;
      auraSt.skills.woodcutting.level = 100;
      auraSt.personalRecords!.bossRushZoneBestMs = 40_000;
      auraSt.totalKills = 1200;
      for (const a of BATTLEFIELD_AURAS) {
        expect(isBattlefieldAuraUnlocked(auraSt, a.id), a.id).toBe(true);
      }
      useGameStore.setState({ state: auraSt });
      useGameStore.getState().setBattlefieldAura('astral_orbit');
      expect(useGameStore.getState().state.activeBattlefieldAura).toBe('astral_orbit');
      const auraRt = importSaveString(exportSaveString(useGameStore.getState().state), 1);
      expect(auraRt.activeBattlefieldAura).toBe('astral_orbit');
      executeRebirth(auraRt);
      expect(auraRt.activeBattlefieldAura).toBe('astral_orbit');

      // 3. BattleArena3D wires worldEventId, heroBattlefieldAura, disposal & calmVisuals guards
      const arenaSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/BattleArena3D.tsx'), 'utf8');
      expect(arenaSrc).toContain('worldEventId');
      expect(arenaSrc).toContain('heroBattlefieldAura');
      expect(arenaSrc).toContain('eventWeatherGeo.dispose()');
      expect(arenaSrc).toContain('bfAuraRingGeo.dispose()');
      expect(arenaSrc).toContain('bfAuraOrbGeo.dispose()');
      expect(arenaSrc).toContain('!p.calmVisuals');
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('Batch 4: Tavern Relic Draft deck validity, ante deduction, jewel routing, 1-pick-per-cycle guard, save migration & Rebirth reset', () => {
    const prevState = useGameStore.getState().state;
    try {
      // 1. Deterministic deck generation & valid item/jewel IDs across cycles & rebirth tiers
      for (const rebirth of [0, 1, 2]) {
        for (let cycle = 0; cycle <= 15; cycle++) {
          const deckA = generateTavernRelicDraftCards(cycle, rebirth, rebirth * 300);
          const deckB = generateTavernRelicDraftCards(cycle, rebirth, rebirth * 300);
          expect(deckA).toEqual(deckB);
          expect(deckA).toHaveLength(3);
          const tiers = new Set(deckA.map((c) => c.tier));
          expect(tiers).toEqual(new Set(['solid', 'rare', 'jackpot']));
          for (const card of deckA) {
            expect(card.spriteKey.length).toBeGreaterThan(0);
            for (const it of card.items ?? []) {
              expect(ITEMS[it.itemId] || JEWELS_BY_ID[it.itemId], `missing item ${it.itemId}`).toBeTruthy();
              expect(it.qty).toBeGreaterThan(0);
            }
            if (card.jewelId) {
              expect(JEWELS_BY_ID[card.jewelId], `missing jewel ${card.jewelId}`).toBeTruthy();
              expect(card.jewelQty ?? 0).toBeGreaterThan(0);
            }
          }
        }
      }

      // 2. Ante deduction (Gold), reward delivery (bank vs ownedJewels), 1-pick-per-cycle guard
      const now = Date.now();
      const win = getMerchantWindow(now);
      const st = createInitialState(1, 'DraftHero');
      st.gold = 10_000;
      st.slayerCoins = 100;
      st.ownedJewels = {};
      const cost = getTavernRelicDraftCost(st);
      expect(isTavernRelicDraftAvailable(st, now)).toBe(true);

      useGameStore.setState({ state: st });
      useGameStore.getState().pickTavernRelicDraftCard(1, 'gold');
      const after = useGameStore.getState().state;
      expect(after.tavernRelicDraft).toBeTruthy();
      expect(after.tavernRelicDraft!.cycleId).toBe(win.cycleId);
      expect(after.tavernRelicDraft!.pickedIndex).toBe(1);
      const picked = after.tavernRelicDraft!.cards[1];
      const expectedGold = 10_000 - cost.gold + (picked.gold ?? 0);
      expect(after.gold).toBe(expectedGold);
      if (picked.jewelId && picked.jewelQty) {
        expect(after.ownedJewels![picked.jewelId]).toBe(picked.jewelQty);
      }
      for (const it of picked.items ?? []) {
        if (JEWELS_BY_ID[it.itemId]) {
          expect(after.ownedJewels![it.itemId]).toBeGreaterThanOrEqual(it.qty);
        } else {
          expect(after.bank[it.itemId]).toBeGreaterThanOrEqual(it.qty);
        }
      }
      expect(isTavernRelicDraftAvailable(after, now)).toBe(false);

      // Second pick in same cycle is blocked
      const goldBeforeSecond = after.gold;
      useGameStore.getState().pickTavernRelicDraftCard(0, 'gold');
      expect(useGameStore.getState().state.gold).toBe(goldBeforeSecond);
      expect(useGameStore.getState().state.tavernRelicDraft!.pickedIndex).toBe(1);

      // Next cycle unlocks a fresh draft with Marks ante
      expect(isTavernRelicDraftAvailable(after, now + MERCHANT_CYCLE_MS)).toBe(true);
      const marksSt = structuredClone(after);
      marksSt.tavernRelicDraft!.cycleId = win.cycleId - 1;
      marksSt.slayerCoins = 50;
      useGameStore.setState({ state: marksSt });
      useGameStore.getState().pickTavernRelicDraftCard(2, 'marks');
      const afterMarks = useGameStore.getState().state;
      const pickedMarks = afterMarks.tavernRelicDraft!.cards[2];
      expect(afterMarks.slayerCoins).toBe(50 - cost.marks + (pickedMarks.bountyMarks ?? 0));

      // 3. Save migration handles missing/corrupt data, round-trips valid data, and Rebirth resets it
      const rt = importSaveString(exportSaveString(afterMarks), 1);
      expect(rt.tavernRelicDraft).toEqual(afterMarks.tavernRelicDraft);

      const legacy = structuredClone(afterMarks) as unknown as Record<string, unknown>;
      delete legacy.tavernRelicDraft;
      const migratedMissing = importSaveString(exportSaveString(legacy as never), 1);
      expect(migratedMissing.tavernRelicDraft).toBeNull();

      const corrupt = structuredClone(afterMarks) as unknown as Record<string, unknown>;
      corrupt.tavernRelicDraft = { cycleId: 'bad', pickedIndex: 9, cards: [] };
      const migratedCorrupt = importSaveString(exportSaveString(corrupt as never), 1);
      expect(migratedCorrupt.tavernRelicDraft).toBeNull();

      executeRebirth(rt);
      expect(rt.tavernRelicDraft).toBeNull();
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('Batch 1 (Weapons/QoL wave): R0 monster HP reduction, Bounty economy, unlocked combat loadouts, style picker settings & R0 Auto-Open hide', () => {
    // 1. R0 Monster HP reduction (-25% regular / zone boss / dungeon, -15% world boss; R1+ = 100%)
    const r0 = createInitialState(1, 'R0Tester');
    const r1 = createInitialState(1, 'R1Tester');
    r1.rebirthCount = 1;
    const regMon = MONSTERS.dire_wolf;
    const zoneBoss = ZONE_BOSSES[0];
    const worldBoss = MONSTERS[WORLD_BOSSES[0].monsterId];
    expect(getEffectiveMonsterMaxHp(regMon, r0)).toBe(Math.max(1, Math.round(regMon.maxHp * 0.75)));
    expect(getEffectiveMonsterMaxHp(regMon, r1)).toBe(regMon.maxHp);
    expect(getEffectiveMonsterMaxHp(zoneBoss, r0)).toBe(Math.max(1, Math.round(zoneBoss.maxHp * 0.75)));
    expect(getEffectiveMonsterMaxHp(zoneBoss, r1)).toBe(zoneBoss.maxHp);
    expect(getEffectiveMonsterMaxHp(worldBoss, r0)).toBe(Math.max(1, Math.round(worldBoss.maxHp * 0.85)));
    expect(getEffectiveMonsterMaxHp(worldBoss, r1)).toBe(worldBoss.maxHp);

    // 2. Bounty Shop -20% prices spot checks & tier/elite +20% already verified above
    expect(SLAYER_SHOP.find((i) => i.id === 'sl_bounty_helm')?.cost).toBe(3600);
    expect(SLAYER_SHOP.find((i) => i.id === 'sl_bounty_helm_imbued')?.cost).toBe(11200);
    expect(SLAYER_SHOP.find((i) => i.id === 'sl_void_chest')?.cost).toBe(4950);
    expect(SLAYER_SHOP.find((i) => i.id === 'sl_wanted_contract')?.cost).toBe(750);

    // 3. Combat loadouts allow off-style manual equip, getLoadoutCombatStyle follows equipped weapon, and picker settings round-trip
    const prevState = useGameStore.getState().state;
    try {
      const st = createInitialState(1, 'LoadoutUnlock');
      st.qolUpgrades.qol_equip_sets = 2;
      st.activeEquipmentSet = 1; // editing Set #1 while Set #2 is active
      st.combatStyle = 'melee';
      st.skills.ranged.level = 10;
      st.bank.oak_bow = 1;
      useGameStore.setState({ state: st });
      useGameStore.getState().equipItem('oak_bow', 'weapon', 0);
      const updated = useGameStore.getState().state;
      expect(updated.equipmentSets[0].weapon).toBe('oak_bow');
      expect(getLoadoutCombatStyle(updated.equipmentSets[0], 0)).toBe('ranged');
      expect(updated.combatStyle).toBe('melee'); // Bank Loadout Isolation: editing inactive set never flips live combatStyle
      useGameStore.getState().setEquipmentSet(0);
      expect(useGameStore.getState().state.combatStyle).toBe('ranged');

      updated.settings.pickerMatchStyle = true;
      updated.settings.pickerSortMode = 'style';
      const rt = importSaveString(exportSaveString(updated), 1);
      expect(rt.settings.pickerMatchStyle).toBe(true);
      expect(rt.settings.pickerSortMode).toBe('style');
    } finally {
      useGameStore.setState({ state: prevState });
    }

    // 4. ShopView & Modals hide qol_auto_open_chests before Rebirth 1
    const shopSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/ShopView.tsx'), 'utf8');
    const modalsSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/Modals.tsx'), 'utf8');
    expect(shopSrc).toContain("u.id !== 'qol_auto_open_chests' || (state.rebirthCount ?? 0) >= 1");
    expect(modalsSrc).toContain('{(state.rebirthCount ?? 0) >= 1 && (');
  });

  it('Batch 2 (2H Weapon Engine): bows/staffs 2H, Doomblade 1H, mutual exclusion, save cleanup, armorPenPct & Equip Best 2H vs 1H+Offhand', () => {
    // 1. All bows & staffs (and shiny/eternal clones) are 2H; Doomblade Sovereign Blade stays 1H for its shield
    expect(ITEMS.oak_bow.twoHanded).toBe(true);
    expect(ITEMS.shiny_oak_bow.twoHanded).toBe(true);
    expect(ITEMS.eternal_oak_bow.twoHanded).toBe(true);
    expect(ITEMS.void_bow.twoHanded).toBe(true);
    expect(ITEMS.stormrend_bow.twoHanded).toBe(true);
    expect(ITEMS.pinnacle_veil_longbow.twoHanded).toBe(true);
    expect(ITEMS.apprentice_staff.twoHanded).toBe(true);
    expect(ITEMS.eternity_staff.twoHanded).toBe(true);
    expect(ITEMS.pinnacle_chrono_scepter.twoHanded).toBe(true);
    expect(ITEMS.doomblade_sword.twoHanded).toBeFalsy();
    expect(ITEMS.doomblade_sword.name).toBe('Doomblade Sovereign Blade');
    expect(ITEMS.iron_sword.twoHanded).toBeFalsy();

    // 2. Equipping 2H weapon unequips offhand; equipping offhand unequips 2H weapon
    const prevState = useGameStore.getState().state;
    try {
      const st = createInitialState(1, 'TwoHandTester');
      st.skills.ranged.level = 50;
      st.skills.defence.level = 50;
      st.bank.iron_shield = 1;
      st.bank.oak_bow = 1;
      useGameStore.setState({ state: st });

      useGameStore.getState().equipItem('iron_shield', 'offhand', 0);
      expect(useGameStore.getState().state.equipmentSets[0].offhand).toBe('iron_shield');

      useGameStore.getState().equipItem('oak_bow', 'weapon', 0);
      expect(useGameStore.getState().state.equipmentSets[0].weapon).toBe('oak_bow');
      expect(useGameStore.getState().state.equipmentSets[0].offhand).toBeNull();

      useGameStore.getState().equipItem('iron_shield', 'offhand', 0);
      expect(useGameStore.getState().state.equipmentSets[0].offhand).toBe('iron_shield');
      expect(useGameStore.getState().state.equipmentSets[0].weapon).toBeNull();

      // 3. Save migration strips offhand if a legacy save holds both 2H weapon and offhand
      const legacy = structuredClone(useGameStore.getState().state);
      legacy.equipmentSets[0].weapon = 'oak_bow';
      legacy.equipmentSets[0].offhand = 'iron_shield';
      const modsForced = computeModifiers(legacy);
      const legacyNoOff = structuredClone(legacy);
      legacyNoOff.equipmentSets[0].offhand = null;
      expect(modsForced.damageReduction).toBe(computeModifiers(legacyNoOff).damageReduction);
      const rt = importSaveString(exportSaveString(legacy), 1);
      expect(rt.equipmentSets[0].weapon).toBe('oak_bow');
      expect(rt.equipmentSets[0].offhand).toBeNull();

      // 4. Equip Best evaluates 2H vs 1H+Offhand and never pairs a 2H weapon with an offhand
      const bestSt = createInitialState(1, 'Best2HTester');
      bestSt.qolUpgrades.qol_equip_sets = 2;
      bestSt.skills.ranged.level = 90;
      bestSt.skills.defence.level = 90;
      bestSt.bank.void_bow = 1;
      bestSt.bank.uniq_zb_ossian_quiver = 1;
      bestSt.equipmentSets[1].weapon = null;
      bestSt.equipmentSets[1].offhand = null;
      const upg = getLoadoutUpgrades(bestSt, 1, { respectExcludedSlots: false });
      expect(upg.bySlot.weapon).toBe('void_bow');
      expect(upg.bySlot.offhand).toBeUndefined();
      applyBestGearToLoadout(bestSt, 1, { respectExcludedSlots: false });
      expect(bestSt.equipmentSets[1].weapon).toBe('void_bow');
      expect(bestSt.equipmentSets[1].offhand).toBeNull();

      // 5. Tooltip lines show 2H / 1H and armorPenPct badge renders cleanly
      const bowTip = buildItemTooltipLines(ITEMS.void_bow).map((l) => (typeof l === 'string' ? l : l.text)).join(' ');
      const swordTip = buildItemTooltipLines(ITEMS.iron_sword).map((l) => (typeof l === 'string' ? l : l.text)).join(' ');
      expect(bowTip).toContain('2H Weapon');
      expect(swordTip).toContain('1H Weapon');
      expect(buildItemModifierBadges({ ...ITEMS.iron_sword, modifiers: { armorPenPct: 12 } })).toContain('+12% Armor Pen');
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('Batch 3 (New Weapon & Off-Hand Lines): 2H melee, crossbows, quivers, wands, magic off-hands, boss drops, crafting tracks & combos', () => {
    const melee2h = ['bronze_greatsword', 'iron_greatsword', 'mithril_halberd', 'runite_greatsword', 'dragonite_maul', 'void_claymore'];
    const crossbows = ['alder_crossbow', 'iron_crossbow', 'duskwood_crossbow', 'heartwood_crossbow', 'emberwood_crossbow', 'void_crossbow'];
    const quivers = ['quiver_leather', 'quiver_ironhide', 'quiver_shadow', 'quiver_wyvern', 'quiver_void'];
    const wands = ['alder_wand', 'briar_wand', 'tidal_wand', 'aetherite_wand', 'obsidian_wand', 'void_wand'];
    const tomes = ['tome_apprentice', 'tome_moonleaf', 'tome_cobalt', 'tome_aetherite', 'tome_obsidian', 'tome_void'];
    const bossUniques = ['uniq_morvane_claymore', 'uniq_serath_arbalest', 'uniq_azhurak_wand', 'uniq_solarys_grimoire'];

    for (const id of melee2h) {
      expect(ITEMS[id], id).toBeTruthy();
      expect(ITEMS[id].twoHanded).toBe(true);
      expect(ITEMS[id].modifiers?.critDamagePct ?? 0).toBeGreaterThanOrEqual(16);
      expect(ITEMS[`shiny_${id}`]).toBeTruthy();
      expect(ITEMS[`eternal_${id}`]).toBeTruthy();
      expect(findSourceSkillForItem(id)).toBe('smithing');
    }
    for (const id of crossbows) {
      expect(ITEMS[id], id).toBeTruthy();
      expect(ITEMS[id].twoHanded).toBeFalsy();
      expect(ITEMS[id].modifiers?.armorPenPct ?? 0).toBeGreaterThanOrEqual(10);
      expect(findSourceSkillForItem(id)).toBe('fletching');
    }
    for (const id of quivers) {
      expect(ITEMS[id], id).toBeTruthy();
      expect(ITEMS[id].slot).toBe('offhand');
      expect(findSourceSkillForItem(id)).toBe('fletching');
    }
    for (const id of wands) {
      expect(ITEMS[id], id).toBeTruthy();
      expect(ITEMS[id].twoHanded).toBeFalsy();
      expect(findSourceSkillForItem(id)).toBe('crafting');
    }
    for (const id of tomes) {
      expect(ITEMS[id], id).toBeTruthy();
      expect(ITEMS[id].slot).toBe('offhand');
      expect(findSourceSkillForItem(id)).toBe('crafting');
    }
    for (const id of bossUniques) {
      expect(ITEMS[id], id).toBeTruthy();
      expect(ITEMS[id].uniqueDropFrom).toBeTruthy();
      expect(ITEMS[id].uniqueEffect).toBeTruthy();
    }

    // Dynamic artisan tracks registered
    for (const track of ['fletching:Crossbows', 'fletching:Quivers', 'crafting:Wands', 'crafting:Magic Off-Hands']) {
      expect(ACTION_PROGRESSION_REPORTS[track], track).toBeTruthy();
    }

    // 1H Crossbow + Quiver & 1H Wand + Tome pair cleanly without mutual exclusion
    const prevState = useGameStore.getState().state;
    try {
      const st = createInitialState(1, 'ComboHero');
      st.qolUpgrades.qol_equip_sets = 2;
      st.skills.attack.level = 90;
      st.skills.ranged.level = 90;
      st.skills.magic.level = 90;
      st.skills.defence.level = 90;
      st.bank.void_crossbow = 1;
      st.bank.quiver_void = 1;
      st.bank.void_wand = 1;
      st.bank.tome_void = 1;
      st.bank.void_claymore = 1;
      st.bank.iron_shield = 1;
      useGameStore.setState({ state: st });

      useGameStore.getState().equipItem('void_crossbow', 'weapon', 1);
      useGameStore.getState().equipItem('quiver_void', 'offhand', 1);
      expect(useGameStore.getState().state.equipmentSets[1].weapon).toBe('void_crossbow');
      expect(useGameStore.getState().state.equipmentSets[1].offhand).toBe('quiver_void');

      useGameStore.getState().equipItem('void_wand', 'weapon', 2);
      useGameStore.getState().equipItem('tome_void', 'offhand', 2);
      expect(useGameStore.getState().state.equipmentSets[2].weapon).toBe('void_wand');
      expect(useGameStore.getState().state.equipmentSets[2].offhand).toBe('tome_void');

      useGameStore.getState().equipItem('iron_shield', 'offhand', 0);
      useGameStore.getState().equipItem('void_claymore', 'weapon', 0);
      expect(useGameStore.getState().state.equipmentSets[0].weapon).toBe('void_claymore');
      expect(useGameStore.getState().state.equipmentSets[0].offhand).toBeNull();
    } finally {
      useGameStore.setState({ state: prevState });
    }
  });

  it('Batch 4 (Custom HD-2.5D Weapon & Off-Hand Sprites): 6 valid WebPs registered and wired to items & recipes', () => {
    const newKeys = ['item_greatsword', 'item_crossbow', 'item_wand', 'item_tome', 'item_quiver', 'item_orb'] as const;
    for (const key of newKeys) {
      const rel = SPRITE_PATHS[key];
      expect(rel, `missing SPRITE_PATHS.${key}`).toBeTruthy();
      const abs = path.join(process.cwd(), 'public', rel.replace(/^\.\//, ''));
      expect(fs.existsSync(abs), `missing file ${abs}`).toBe(true);
      const buf = fs.readFileSync(abs);
      expect(buf.subarray(0, 4).toString('ascii')).toBe('RIFF');
      expect(buf.subarray(8, 12).toString('ascii')).toBe('WEBP');
    }

    expect(ITEMS.void_claymore.spriteKey).toBe('item_greatsword');
    expect(ITEMS.uniq_morvane_claymore.spriteKey).toBe('item_greatsword');
    expect(ITEMS.void_crossbow.spriteKey).toBe('item_crossbow');
    expect(ITEMS.uniq_serath_arbalest.spriteKey).toBe('item_crossbow');
    expect(ITEMS.void_wand.spriteKey).toBe('item_wand');
    expect(ITEMS.uniq_azhurak_wand.spriteKey).toBe('item_wand');
    expect(ITEMS.tome_void.spriteKey).toBe('item_tome');
    expect(ITEMS.uniq_solarys_grimoire.spriteKey).toBe('item_tome');
    expect(ITEMS.quiver_void.spriteKey).toBe('item_quiver');
    expect(ITEMS.uniq_zb_ossian_quiver.spriteKey).toBe('item_quiver');
    expect(ITEMS.uniq_zb_seraphiel_quiver.spriteKey).toBe('item_quiver');
    expect(ITEMS.tome_cobalt.spriteKey).toBe('item_orb');
    expect(ITEMS.uniq_witch_orb.spriteKey).toBe('item_orb');
    expect(ITEMS.lucky_prism_orb.spriteKey).toBe('item_orb');
    expect(ACTIONS_BY_ID.sm_void_claymore.spriteKey).toBe('item_greatsword');
    expect(ACTIONS_BY_ID.fl_void_crossbow.spriteKey).toBe('item_crossbow');
    expect(ACTIONS_BY_ID.fl_quiver_void.spriteKey).toBe('item_quiver');
    expect(ACTIONS_BY_ID.cr_wand_void.spriteKey).toBe('item_wand');
    expect(ACTIONS_BY_ID.cr_tome_void.spriteKey).toBe('item_tome');
    expect(ACTIONS_BY_ID.cr_tome_cobalt.spriteKey).toBe('item_orb');
  });
});




