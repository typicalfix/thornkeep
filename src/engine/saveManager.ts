import { ITEMS } from '../data/items';
import { createDefaultBeastExpeditions } from '../data/beastcraft';
import { createDefaultIncubatorSlots } from '../data/petSystems';
import { getUnlockedBadges, HERO_BADGES_BY_ID } from '../data/badges';
import { sanitizeExclusiveIds } from '../data/exclusiveCodes';
import { getUnlockedTitles } from '../data/titles';
import { getAlreadyUnlockedProgressionIds } from '../data/progressionUnlocks';
import { DEFAULT_PAINTED_HERO_CONFIG } from '../data/paintedHero';
import { ALL_SKILL_IDS } from '../data/skills';
import { getMaxActivePrayers } from '../data/supportSystems';
import { APP_VERSION } from '../data/version';
import { createDefaultCombatXpTargets, sanitizeCombatXpTargets } from './combatEngine';
import { BONFIRE_MAX_DURATION_MS } from './modifiers';
import { createDefaultAutoLootRules } from './salvageEngine';
import type { CharacterAppearance, EquipmentLoadout, GameModeId, GameState, ModularPortraitConfig, PersonalRecords, WorldTier } from '../types/game';

export function createDefaultPersonalRecords(): PersonalRecords {
  return {
    biggestHit: 0,
    biggestHitTarget: null,
    highestDps: 0,
    longestKillStreak: 0,
    fastestBossKillMs: {},
    highestDungeonFloor: 0,
    bestSingleGoldDrop: 0,
    totalPlaytimeMs: 0,
    activeOpenPlaytimeMs: 0,
    rarestDropLabel: null,
    rarestDropChancePct: null,
    bossRushStandardBestMs: null,
    bossRushApexBestMs: null,
    bossRushBestWave: 0,
    elitesSlain: 0,
    tavernBountiesCompleted: 0,
    merchantTradesCompleted: 0,
  };
}

const DEFAULT_MODULAR_PORTRAIT_CONFIG: ModularPortraitConfig = {
  faceShape: 'sharp',
  ears: 'human',
  eyeStyle: 'determined',
  browStyle: 'stern',
  mouthStyle: 'stoic',
  beard: 'stubble',
  mark: 'eye_scar',
  outfit: 'plate',
  outfitColor: '#484d56',
  trimColor: '#c79a44',
  headwear: 'none',
  bgStyle: 'keep',
  bgColor: '#25262e',
  accentColor: '#c79a44',
};

export interface SaveSlotSummary {
  slot: number;
  exists: boolean;
  updatedAt?: number;
  size?: number;
  characterName?: string;
  totalLevel?: number;
  combatLevel?: number;
  rebirthCount?: number;
  gold?: number;
  totalPlaytimeMs?: number;
  activeOpenPlaytimeMs?: number;
  gameMode?: GameModeId;
  hardcoreFallen?: boolean;
  activeTitleId?: string | null;
  pinnedBadgeIds?: string[];
  characterAppearance?: CharacterAppearance | null;
}

interface ThornkeepNativeBridge {
  isElectron: boolean;
  saveSlot: (slot: number, json: string) => Promise<{ ok: boolean; path?: string; error?: string }>;
  loadSlot: (slot: number) => Promise<{ ok: boolean; data: string | null; recoveredFromBackup?: boolean; error?: string }>;
  listSlots: () => Promise<SaveSlotSummary[]>;
  deleteSlot: (slot: number) => Promise<{ ok: boolean; error?: string }>;
  loadExclusives?: () => Promise<{ ok: boolean; ids: string[] }>;
  saveExclusives?: (ids: string[]) => Promise<{ ok: boolean; error?: string }>;
  updateTrayStatus: (tooltip: string) => Promise<{ ok: boolean }>;
  setMinimizeToTray: (enabled: boolean) => Promise<{ ok: boolean }>;
  notifyNative: (title: string, body: string) => Promise<{ ok: boolean; error?: string }>;
  openSavesFolder: () => Promise<{ ok: boolean; path: string }>;
  getAppInfo: () => Promise<{ version: string; platform: string; savesDir: string; isPackaged: boolean }>;
  checkUpdates?: () => Promise<{
    ok: boolean;
    latestTag?: string;
    releaseUrl?: string;
    downloadUrl?: string;
    assetName?: string;
    assetSize?: number;
    expectedSha256?: string;
    canAutoReplace?: boolean;
    publishedAt?: string;
    error?: string;
  }>;
  downloadAndApplyUpdate?: (payload: {
    downloadUrl: string;
    assetName: string;
    expectedSha256?: string;
  }) => Promise<{
    ok: boolean;
    mode?: 'auto_relaunch' | 'downloaded_folder';
    targetPath?: string;
    error?: string;
  }>;
  onUpdateProgress?: (
    cb: (p: { stage: string; receivedBytes: number; totalBytes: number; pct: number; message?: string }) => void,
  ) => () => void;
  setZoomFactor?: (factor: number) => void;
  getZoomFactor?: () => number;
  openExternal?: (url: string) => Promise<{ ok: boolean; error?: string }>;
  onRequestSave: (cb: () => void) => () => void;
  notifySaveComplete?: () => void;
}

declare global {
  interface Window {
    thornkeepNative?: ThornkeepNativeBridge;
  }
}

export const SAVE_VERSION = 2;

export function defaultAppearance(): CharacterAppearance {
  return {
    bodyType: 'masculine',
    skinTone: '#d4a682',
    hairStyle: 'short',
    hairColor: '#2c221d',
    eyeColor: '#d9a441',
    origin: 'ironclad',
    portraitMode: 'modular',
    portraitConfig: { ...DEFAULT_MODULAR_PORTRAIT_CONFIG },
    paintedHero: { ...DEFAULT_PAINTED_HERO_CONFIG },
    customPortraitDataUrl: null,
  };
}

function emptyLoadout(): EquipmentLoadout {
  return {
    weapon: null, offhand: null, helm: null, body: null, legs: null,
    ring: null, ring2: null, amulet: null, cape: null,
    toolPickaxe: null, toolHatchet: null, toolRod: null,
    potion: null,
  };
}

export function createInitialState(slot = 1, characterName = 'Wanderer', gameMode: GameModeId = 'standard'): GameState {
  const skills = Object.fromEntries(ALL_SKILL_IDS.map((id) => [id, { xp: 0, level: 1 }])) as GameState['skills'];
  const now = Date.now();
  return {
    version: SAVE_VERSION,
    characterName,
    characterCreated: false,
    characterAppearance: defaultAppearance(),
    gameMode,
    hardcoreFallen: false,
    hardcoreFallenAt: null,
    hardcoreFallenBy: null,
    activeTitleId: null,
    notifiedTitleIds: [],
    unseenTitleIds: [],
    pinnedBadgeIds: [],
    notifiedBadgeIds: [],
    unseenBadgeIds: [],
    unlockedExclusiveIds: [],
    personalRecords: createDefaultPersonalRecords(),
    petDryCounts: {},
    saveSlot: slot,
    createdAt: now,
    lastSavedAt: now,
    totalPlaytimeMs: 0,
    activeOpenPlaytimeMs: 0,

    gold: 250,
    slayerCoins: 0,
    sovereignSeals: 0,
    sovereignUpgrades: {},
    attunedBossId: null,
    awakenedBossCharges: 0,
    emberbornLureCharges: 0,
    worldTier: 1,
    lootCategoryRoutingEnabled: false,
    lootCategoryRoutes: {},
    huntingTrophies: 0,
    rebirthShards: 0,
    rebirthCount: 0,
    totalGoldEarned: 250,

    skills,

    inventory: {},
    lootBox: {},
    lootRouteMode: 'loot_box',
    bank: {
      bronze_sword: 1,
      food_trout: 18,
      log_oak: 12,
      seed_turnip: 3,
      seed_moonleaf: 2,
      chest_wood: 1,
    },
    bankTabs: [],
    bankPlaceholders: [],
    bankPlaceholdersEnabled: false,
    lockedItems: {},
    maxBankSlots: 160,
    equipmentSets: [
      { ...emptyLoadout(), weapon: 'bronze_sword' },
      emptyLoadout(),
      emptyLoadout(),
      emptyLoadout(),
      emptyLoadout(),
    ],
    activeEquipmentSet: 0,
    itemRefinement: {},
    slotEmpowerLevels: {},
    activePotionCharges: {},
    equippedFoodId: 'food_trout',
    autoEquipBestGearEnabled: false,
    autoEquipSkillingGearEnabled: false,
    autoQuickDashEnabled: false,
    autoRestockPotionEnabled: false,
    emberforgedPityCounter: 0,
    phoenixWardCooldownMs: 0,
    lastSaleUndo: null,

    currentHp: 100,
    prayerPoints: 165,
    combatStyle: 'melee',
    meleeStance: 'attack',
    combatXpTargets: createDefaultCombatXpTargets(),
    autoEatEnabled: true,
    autoSpecialEnabled: true,
    autoSwitchLoadoutEnabled: true,
    autoEquipBountyHelmEnabled: true,
    bountyHelmSavedBySet: {},
    activePrayers: [],
    blessingPresets: {},
    autoSwitchBlessingsEnabled: true,
    notifiedProgressionUnlocks: [],
    activeTask: null,
    activeCombat: null,
    slayerTask: null,
    slayerTasksByTier: {},
    slayerUpgrades: {},
    autoSlayerEnabled: false,

    dungeonCheckpoints: { dg_woods: 1, dg_echoes: 1, dg_bastion: 1, dg_drake_ridge: 1, dg_abyss: 1, dg_sanctum: 1 },
    dungeonBestFloors: {},
    dungeonAutoExit: {},
    dungeonHardcoreRepeat: {},
    dungeonClaimedMilestones: {},
    bossKills: {},
    bossFirstCleared: {},
    monsterKills: {},

    miningOreHp: {},
    miningOreRespawnMs: {},
    bonfireRemainingMs: 0,
    bonfireBonusPct: 0,
    cultivatingPlots: [
      { id: 'allot_1', plotType: 'allotment', unlocked: true, unlockCost: 0, seedId: null, plantedAt: null, elapsedMs: 0, growTimeMs: 45_000, compostApplied: false, ready: false },
      { id: 'allot_2', plotType: 'allotment', unlocked: false, unlockCost: 1200, seedId: null, plantedAt: null, elapsedMs: 0, growTimeMs: 45_000, compostApplied: false, ready: false },
      { id: 'herb_1', plotType: 'herb', unlocked: true, unlockCost: 0, seedId: null, plantedAt: null, elapsedMs: 0, growTimeMs: 60_000, compostApplied: false, ready: false },
      { id: 'herb_2', plotType: 'herb', unlocked: false, unlockCost: 2400, seedId: null, plantedAt: null, elapsedMs: 0, growTimeMs: 60_000, compostApplied: false, ready: false },
      { id: 'spirit_1', plotType: 'spirit', unlocked: false, unlockCost: 8000, seedId: null, plantedAt: null, elapsedMs: 0, growTimeMs: 300_000, compostApplied: false, ready: false },
      { id: 'spirit_2', plotType: 'spirit', unlocked: false, unlockCost: 18000, seedId: null, plantedAt: null, elapsedMs: 0, growTimeMs: 300_000, compostApplied: false, ready: false },
    ],
    autoReplantEnabled: false,
    autoOpenChestsEnabled: false,
    autoEquipPetEnabled: false,
    autoBuryBonesEnabled: false,
    autoBankSkillingEnabled: false,
    autoFactionEnabled: false,
    autoLootRules: createDefaultAutoLootRules(),
    pinnedViews: [],
    activeRandomEvent: null,
    autoClaimRandomEventsUnlocked: false,
    autoClaimRandomEventsEnabled: true,
    adventureLog: [],
    randomEventsClaimed: 0,
    loginStreak: 0,
    lastDailyClaimDay: null,

    agilityCourse: [],
    agilityTrialId: 'trial_rooftops',
    agilityStance: 'balanced',
    agilityCombo: 0,
    agilityBestCombo: 0,
    agilityTrialsCompleted: 0,
    agilityDashCooldownMs: 0,

    factionRep: { valen: 0, thorne: 0, ignis: 0, nyx: 0 },
    swornFaction: null,
    factionBountiesCompleted: 0,
    factionKillBountyBase: {},
    factionOrders: {},
    factionOrdersDay: undefined,
    factionFreeShuffleUsedDay: {},
    skillActionCounts: {},
    totalDungeonFloorsCleared: 0,
    ownedPets: [],
    activePetId: null,
    supportPetId: null,
    petBondXp: {},
    awakenedPets: [],
    incubatorSlots: createDefaultIncubatorSlots(),
    eggDupeStreak: {},
    totalEggsHatched: 0,
    beastcraftUseBait: true,
    beastExpeditions: createDefaultBeastExpeditions(),
    beastAutoDispatch: false,
    totalExpeditionsCompleted: 0,
    qolUpgrades: {},
    huntingUpgrades: {},
    rebirthTalents: {},
    treasuryTithesThisRebirth: 0,
    equippedEmberEchoes: [],
    activeRebirthTrials: [],
    claimedChallenges: [],
    challengeStats: {},
    claimedQuests: [],
    unlockedAchievements: [],
    discoveredItems: ['bronze_sword', 'food_trout', 'log_oak', 'seed_turnip', 'seed_moonleaf', 'chest_wood'],

    totalKills: 0,
    totalCrafts: 0,
    totalChestsOpened: 0,
    totalItemsSalvaged: 0,
    artisanThreads: 0,
    luckyDropsFound: 0,
    totalDeaths: 0,
    totalActionsCompleted: 0,
    totalFarmHarvests: 0,
    totalTimePlayedRebirthMs: 0,

    surgeCharge: 0,
    frenzyRemainingMs: 0,
    killStreak: 0,
    bestKillStreak: 0,
    luckyFinds: 0,
    goblinsSlain: 0,
    shinyFound: 0,
    eternalFound: 0,
    activeBlessing: null,
    contracts: [],

    worldEventSeedOffset: 0,

    metaTotalLevel: ALL_SKILL_IDS.length,
    metaCombatLevel: 3,

    settings: {
      theme: 'thornkeep',
      uiScale: 1,
      autoFitUi: true,
      shopSortMode: 'default',
      shopHideMaxed: false,
      calmNotifications: true,
      showSkillStoppedPopup: true,
      showCombatStoppedPopup: true,
      skipEggHatchAnimation: false,
      showAllLockedContent: false,
      showTooltips: true,
      itemTooltipMode: 'icon',
      showSkillProgressBars: true,
      enableToasts: true,
      enableRandomEvents: true,
      enableAdventureLog: true,
      soundEnabled: true,
      soundVolume: 0.35,
      musicEnabled: true,
      musicVolume: 0.28,
      musicTrackId: 'hearth',
      musicPlayMode: 'auto_cycle',
      notificationSoundPack: 'kalimba',
      minimizeToTray: false,
      nativeNotifications: true,
      autoSaveIntervalSec: 30,
      syncToolsAcrossLoadouts: true,
      compactMode: false,
      highReadability: true,
      inventoryCollapsed: false,
      compactInventory: false,
      lastSeenChangelogVersion: APP_VERSION,
      pickerHideSupersededNormal: true,
      pickerHideSupersededShiny: false,
      pickerHideUnusable: false,
      pickerSortMode: 'level',
      combatArenaMode: '3d',
      combatHeroDisplay: 'fighter',
      arenaWeatherEnabled: true,
      hideClaimedQuests: false,
      hideCompletedChallenges: false,
      hideFoundUniques: false,
      hideUnlockedAchievements: false,
      muteWhenMinimized: false,
    },
  };
}

function hydrateState(parsed: Partial<GameState>, slot: number): GameState {
  const base = createInitialState(slot, parsed.characterName ?? 'Wanderer');
  const validSkills = { ...base.skills };
  if (parsed.skills) {
    for (const sid of ALL_SKILL_IDS) {
      if (parsed.skills[sid]) validSkills[sid] = parsed.skills[sid];
    }
  }
  const cleanLoadout = (raw?: Partial<EquipmentLoadout> & { tool?: string | null }): EquipmentLoadout => {
    let toolPickaxe = raw?.toolPickaxe ?? null;
    let toolHatchet = raw?.toolHatchet ?? null;
    let toolRod = raw?.toolRod ?? null;
    const legacyTool = raw?.tool ?? null;
    if (legacyTool && ITEMS[legacyTool]?.stats?.toolSkill) {
      const tSkill = ITEMS[legacyTool].stats!.toolSkill;
      if (tSkill === 'mining' && !toolPickaxe) toolPickaxe = legacyTool;
      else if (tSkill === 'woodcutting' && !toolHatchet) toolHatchet = legacyTool;
      else if (tSkill === 'fishing' && !toolRod) toolRod = legacyTool;
    }
    return {
      weapon: raw?.weapon ?? null,
      offhand: raw?.offhand ?? null,
      helm: raw?.helm ?? null,
      body: raw?.body ?? null,
      legs: raw?.legs ?? null,
      ring: raw?.ring ?? null,
      ring2: raw?.ring2 ?? null,
      amulet: raw?.amulet ?? null,
      cape: raw?.cape ?? null,
      toolPickaxe,
      toolHatchet,
      toolRod,
      potion: raw?.potion ?? null,
    };
  };

  const merged: GameState = {
    ...base,
    ...parsed,
    version: SAVE_VERSION,
    saveSlot: slot,
    characterCreated: parsed.characterCreated ?? false,
    characterAppearance: (() => {
      const rawApp = parsed.characterAppearance;
      if (!rawApp) return base.characterAppearance;
      const hasConfig = Boolean(rawApp.portraitConfig);
      return {
        ...base.characterAppearance,
        ...rawApp,
        portraitMode: rawApp.portraitMode ?? 'modular',
        portraitConfig: hasConfig
          ? { ...DEFAULT_MODULAR_PORTRAIT_CONFIG, ...rawApp.portraitConfig }
          : undefined,
        paintedHero: rawApp.paintedHero
          ? { ...DEFAULT_PAINTED_HERO_CONFIG, ...rawApp.paintedHero }
          : undefined,
        customPortraitDataUrl:
          typeof rawApp.customPortraitDataUrl === 'string' && rawApp.customPortraitDataUrl.startsWith('data:image/')
            ? rawApp.customPortraitDataUrl
            : null,
      };
    })(),
    skills: validSkills,
    inventory: { ...(parsed.inventory ?? {}) },
    lootBox: { ...(parsed.lootBox ?? {}) },
    lootRouteMode: parsed.lootRouteMode ?? 'loot_box',
    autoOpenChestsEnabled: parsed.autoOpenChestsEnabled ?? false,
    autoEquipPetEnabled: parsed.autoEquipPetEnabled ?? false,
    autoBuryBonesEnabled: parsed.autoBuryBonesEnabled ?? false,
    autoBankSkillingEnabled: parsed.autoBankSkillingEnabled ?? false,
    autoFactionEnabled: parsed.autoFactionEnabled ?? false,
    bonfireRemainingMs: Math.min(BONFIRE_MAX_DURATION_MS, Math.max(0, Number(parsed.bonfireRemainingMs) || 0)),
    autoLootRules: (() => {
      const def = createDefaultAutoLootRules();
      const raw = parsed.autoLootRules;
      if (!raw) return def;
      return {
        ...def,
        ...raw,
        normalIfUpgradedOwned: raw.normalIfUpgradedOwned ?? 'keep',
        gearByRarity: { ...def.gearByRarity, ...(raw.gearByRarity ?? {}) },
        itemOverrides: { ...(raw.itemOverrides ?? {}) },
      };
    })(),
    totalItemsSalvaged: parsed.totalItemsSalvaged ?? 0,
    artisanThreads: parsed.artisanThreads ?? 0,
    luckyDropsFound: parsed.luckyDropsFound ?? 0,
    pinnedViews: Array.isArray(parsed.pinnedViews) ? parsed.pinnedViews : [],
    activeRandomEvent: parsed.activeRandomEvent ?? null,
    autoClaimRandomEventsUnlocked: parsed.autoClaimRandomEventsUnlocked ?? false,
    autoClaimRandomEventsEnabled: parsed.autoClaimRandomEventsEnabled ?? true,
    autoEquipBestToolUnlocked: parsed.autoEquipBestToolUnlocked ?? false,
    autoEquipBestToolEnabled: parsed.autoEquipBestToolEnabled ?? true,
    secondaryPetId: parsed.secondaryPetId ?? null,
    supportPetId:
      typeof parsed.supportPetId === 'string' &&
      Array.isArray(parsed.ownedPets) &&
      parsed.ownedPets.includes(parsed.supportPetId) &&
      parsed.supportPetId !== parsed.activePetId &&
      parsed.supportPetId !== parsed.secondaryPetId
        ? parsed.supportPetId
        : null,
    beastcraftUseBait: parsed.beastcraftUseBait !== false,
    beastAutoDispatch: Boolean(parsed.beastAutoDispatch),
    totalExpeditionsCompleted: Math.max(0, Number(parsed.totalExpeditionsCompleted) || 0),
    beastExpeditions: (() => {
      const def = createDefaultBeastExpeditions();
      if (!Array.isArray(parsed.beastExpeditions)) return def;
      return def.map((d, idx) => {
        const raw = parsed.beastExpeditions?.[idx];
        if (!raw || !raw.missionId) return d;
        const dur = Math.max(60_000, Number(raw.durationMs) || 900_000);
        const el = Math.max(0, Math.min(dur, Number(raw.elapsedMs) || 0));
        return {
          slotIndex: idx,
          missionId: raw.missionId,
          petId: typeof raw.petId === 'string' && Array.isArray(parsed.ownedPets) && parsed.ownedPets.includes(raw.petId) ? raw.petId : null,
          elapsedMs: el,
          durationMs: dur,
          ready: Boolean(raw.ready) || el >= dur,
        };
      });
    })(),
    attunedWorldEventId: parsed.attunedWorldEventId ?? null,
    petBondXp: { ...(parsed.petBondXp ?? {}) },
    adventureLog: Array.isArray(parsed.adventureLog) ? parsed.adventureLog.slice(-400) : [],
    autoSpecialEnabled: parsed.autoSpecialEnabled ?? true,
    autoSwitchLoadoutEnabled: parsed.autoSwitchLoadoutEnabled ?? true,
    autoEquipBountyHelmEnabled: parsed.autoEquipBountyHelmEnabled ?? true,
    bountyHelmSavedBySet:
      parsed.bountyHelmSavedBySet && typeof parsed.bountyHelmSavedBySet === 'object'
        ? { ...parsed.bountyHelmSavedBySet }
        : {},
    randomEventsClaimed: parsed.randomEventsClaimed ?? 0,
    loginStreak: parsed.loginStreak ?? 0,
    lastDailyClaimDay: parsed.lastDailyClaimDay ?? null,
    bank: { ...(parsed.bank ?? base.bank) },
    bankPlaceholders: Array.isArray(parsed.bankPlaceholders) ? parsed.bankPlaceholders : [],
    bankPlaceholdersEnabled: parsed.bankPlaceholdersEnabled ?? false,
    slotEmpowerLevels: { ...(parsed.slotEmpowerLevels ?? {}) },
    autoEquipBestGearEnabled: parsed.autoEquipBestGearEnabled ?? ((parsed.qolUpgrades?.qol_auto_equip_best ?? 0) >= 1),
    autoEquipSkillingGearEnabled: parsed.autoEquipSkillingGearEnabled ?? ((parsed.qolUpgrades?.qol_auto_skilling_gear ?? 0) >= 1),
    autoQuickDashEnabled: parsed.autoQuickDashEnabled ?? false,
    autoRestockPotionEnabled: parsed.autoRestockPotionEnabled ?? false,
    totalPlaytimeMs: Math.max(
      0,
      Number(parsed.totalPlaytimeMs) || 0,
      Number(parsed.activeOpenPlaytimeMs) || 0,
    ),
    activeOpenPlaytimeMs: Math.max(0, Number(parsed.activeOpenPlaytimeMs) || 0),
    emberforgedPityCounter: Math.max(0, Number(parsed.emberforgedPityCounter) || 0),
    phoenixWardCooldownMs: Math.max(0, Number(parsed.phoenixWardCooldownMs) || 0),
    lastSaleUndo: null,
    bankTabs: Array.isArray(parsed.bankTabs)
      ? parsed.bankTabs.map((t) => ({
          id: String(t.id),
          name: String(t.name),
          itemIds: Array.isArray(t.itemIds) ? t.itemIds : [],
          rules: Array.isArray(t.rules) ? t.rules : [],
          ...(Array.isArray(t.itemOrder) && t.itemOrder.length > 0 ? { itemOrder: t.itemOrder } : {}),
          ...(Array.isArray(t.excludedItemIds) && t.excludedItemIds.length > 0 ? { excludedItemIds: t.excludedItemIds } : {}),
        }))
      : [],
    factionRep: { ...base.factionRep, ...(parsed.factionRep ?? {}) },
    factionKillBountyBase: { ...(parsed.factionKillBountyBase ?? {}) },
    factionOrders: parsed.factionOrders && typeof parsed.factionOrders === 'object' ? { ...parsed.factionOrders } : {},
    factionOrdersDay: typeof parsed.factionOrdersDay === 'string' ? parsed.factionOrdersDay : undefined,
    factionFreeShuffleUsedDay:
      parsed.factionFreeShuffleUsedDay && typeof parsed.factionFreeShuffleUsedDay === 'object'
        ? { ...parsed.factionFreeShuffleUsedDay }
        : {},
    skillActionCounts:
      parsed.skillActionCounts && typeof parsed.skillActionCounts === 'object'
        ? { ...parsed.skillActionCounts }
        : {},
    totalDungeonFloorsCleared: Math.max(0, Number(parsed.totalDungeonFloorsCleared) || 0),
    slayerTasksByTier: (() => {
      const map = parsed.slayerTasksByTier && typeof parsed.slayerTasksByTier === 'object'
        ? { ...parsed.slayerTasksByTier }
        : {};
      if (parsed.slayerTask && !map[parsed.slayerTask.tier]) {
        map[parsed.slayerTask.tier] = { ...parsed.slayerTask };
      }
      return map;
    })(),
    settings: {
      ...base.settings,
      ...(parsed.settings ?? {}),
      uiScale: Math.max(0.85, Math.min(1.8, Number(parsed.settings?.uiScale) || 1)),
      autoFitUi: parsed.settings?.autoFitUi !== false,
      shopSortMode:
        parsed.settings?.shopSortMode === 'price_asc' ||
        parsed.settings?.shopSortMode === 'price_desc' ||
        parsed.settings?.shopSortMode === 'affordable' ||
        parsed.settings?.shopSortMode === 'name'
          ? parsed.settings.shopSortMode
          : 'default',
      shopHideMaxed: Boolean(parsed.settings?.shopHideMaxed),
      calmNotifications: parsed.settings?.calmNotifications !== false,
      showSkillStoppedPopup: parsed.settings?.showSkillStoppedPopup !== false,
      showCombatStoppedPopup: parsed.settings?.showCombatStoppedPopup !== false,
      skipEggHatchAnimation: Boolean(parsed.settings?.skipEggHatchAnimation),
      showAllLockedContent: Boolean(parsed.settings?.showAllLockedContent),
      pickerHideSupersededNormal: parsed.settings?.pickerHideSupersededNormal ?? true,
      pickerHideSupersededShiny: parsed.settings?.pickerHideSupersededShiny ?? false,
      pickerHideUnusable: parsed.settings?.pickerHideUnusable ?? false,
      pickerSortMode: parsed.settings?.pickerSortMode ?? 'level',
      syncToolsAcrossLoadouts: parsed.settings?.syncToolsAcrossLoadouts ?? true,
      oledBlack: parsed.settings?.oledBlack ?? false,
      feedHiddenCategories: Array.isArray(parsed.settings?.feedHiddenCategories) ? parsed.settings.feedHiddenCategories : [],
      adventureFeedHeightPx: Math.max(110, Math.min(560, Number(parsed.settings?.adventureFeedHeightPx) || 190)),
      combatArenaMode: parsed.settings?.combatArenaMode === '2d' ? '2d' : '3d',
      combatHeroDisplay: parsed.settings?.combatHeroDisplay === 'portrait' ? 'portrait' : 'fighter',
      arenaWeatherEnabled: parsed.settings?.arenaWeatherEnabled !== false,
      hideClaimedQuests: Boolean(parsed.settings?.hideClaimedQuests),
      hideCompletedChallenges: Boolean(parsed.settings?.hideCompletedChallenges),
      hideFoundUniques: Boolean(parsed.settings?.hideFoundUniques),
      hideUnlockedAchievements: Boolean(parsed.settings?.hideUnlockedAchievements),
      muteWhenMinimized: Boolean(parsed.settings?.muteWhenMinimized),
      hideOnboardingGuide: Boolean(parsed.settings?.hideOnboardingGuide),
      highReadability: parsed.settings?.highReadability ?? true,
      musicTrackId:
        parsed.settings?.musicTrackId === 'hearth' ||
        parsed.settings?.musicTrackId === 'woods' ||
        parsed.settings?.musicTrackId === 'crypts' ||
        parsed.settings?.musicTrackId === 'forge' ||
        parsed.settings?.musicTrackId === 'frostpeak' ||
        parsed.settings?.musicTrackId === 'astral' ||
        parsed.settings?.musicTrackId === 'tavern' ||
        parsed.settings?.musicTrackId === 'harbor' ||
        parsed.settings?.musicTrackId === 'citadel' ||
        parsed.settings?.musicTrackId === 'shadow' ||
        parsed.settings?.musicTrackId === 'void' ||
        parsed.settings?.musicTrackId === 'throne'
          ? parsed.settings.musicTrackId
          : 'hearth',
      musicPlayMode:
        parsed.settings?.musicPlayMode === 'auto_cycle' ||
        parsed.settings?.musicPlayMode === 'shuffle' ||
        parsed.settings?.musicPlayMode === 'pinned' ||
        parsed.settings?.musicPlayMode === 'auto_zone'
          ? parsed.settings.musicPlayMode
          : 'auto_cycle',
      notificationSoundPack:
        parsed.settings?.notificationSoundPack === 'kalimba' ||
        parsed.settings?.notificationSoundPack === 'crystal' ||
        parsed.settings?.notificationSoundPack === 'tavern' ||
        parsed.settings?.notificationSoundPack === 'woodblock' ||
        parsed.settings?.notificationSoundPack === 'arcane'
          ? parsed.settings.notificationSoundPack
          : 'kalimba',
      loadoutPriorities: parsed.settings?.loadoutPriorities ? { ...parsed.settings.loadoutPriorities } : {},
      autoEquipExcludedSlots: Array.isArray(parsed.settings?.autoEquipExcludedSlots) ? parsed.settings.autoEquipExcludedSlots : [],
      protectEternalPinnacle: parsed.settings?.protectEternalPinnacle ?? true,
      shopWishlist: Array.isArray(parsed.settings?.shopWishlist) ? parsed.settings.shopWishlist : [],
      lastCombatZoneId: typeof parsed.settings?.lastCombatZoneId === 'string' ? parsed.settings.lastCombatZoneId : undefined,
      lastCombatTab:
        parsed.settings?.lastCombatTab === 'dungeons' ||
        parsed.settings?.lastCombatTab === 'bosses' ||
        parsed.settings?.lastCombatTab === 'slayer' ||
        parsed.settings?.lastCombatTab === 'zones'
          ? parsed.settings.lastCombatTab
          : undefined,
      eventChimeEnabled: parsed.settings?.eventChimeEnabled ?? true,
      farmPreferredSeeds: parsed.settings?.farmPreferredSeeds ? { ...parsed.settings.farmPreferredSeeds } : {},
      inventoryCollapsed: Boolean(parsed.settings?.inventoryCollapsed),
      compactInventory: Boolean(parsed.settings?.compactInventory),
      itemTooltipMode: parsed.settings?.itemTooltipMode === 'tile' ? 'tile' : 'icon',
      lastSeenChangelogVersion:
        typeof parsed.settings?.lastSeenChangelogVersion === 'string'
          ? parsed.settings.lastSeenChangelogVersion
          : undefined,
    },
    autoPlantEmptyEnabled: parsed.autoPlantEmptyEnabled ?? true,
    autoCompostEnabled: parsed.autoCompostEnabled ?? false,
    bonesOffered: Math.max(0, Number(parsed.bonesOffered) || 0),
    equippedEmberEchoes: Array.isArray(parsed.equippedEmberEchoes) ? parsed.equippedEmberEchoes : [],
    activeRebirthTrials: Array.isArray(parsed.activeRebirthTrials) ? parsed.activeRebirthTrials : [],
    claimedChallenges: Array.isArray(parsed.claimedChallenges) ? parsed.claimedChallenges : [],
    challengeStats: {
      ...(parsed.challengeStats ?? {}),
      maxRefinementEver: Math.max(
        parsed.challengeStats?.maxRefinementEver ?? 0,
        0,
        ...Object.values(parsed.itemRefinement ?? {}).map((v) => Number(v) || 0),
      ),
    },
    sovereignSeals: Math.max(0, Number(parsed.sovereignSeals) || 0),
    sovereignUpgrades: { ...(parsed.sovereignUpgrades ?? {}) },
    treasuryTithesThisRebirth: Math.max(0, Number(parsed.treasuryTithesThisRebirth) || 0),
    attunedBossId: parsed.attunedBossId ?? null,
    awakenedBossCharges: Math.max(0, Number(parsed.awakenedBossCharges) || 0),
    emberbornLureCharges: Math.max(0, Number(parsed.emberbornLureCharges) || 0),
    worldTier: Math.max(1, Math.min(5, Math.floor(Number(parsed.worldTier) || 1))) as WorldTier,
    gameMode:
      parsed.gameMode === 'hardcore' || parsed.gameMode === 'ironman' || parsed.gameMode === 'turbo'
        ? parsed.gameMode
        : 'standard',
    hardcoreFallen: Boolean(parsed.hardcoreFallen),
    hardcoreFallenAt: typeof parsed.hardcoreFallenAt === 'number' ? parsed.hardcoreFallenAt : null,
    hardcoreFallenBy: typeof parsed.hardcoreFallenBy === 'string' ? parsed.hardcoreFallenBy : null,
    activeTitleId: typeof parsed.activeTitleId === 'string' ? parsed.activeTitleId : null,
    unseenTitleIds: Array.isArray(parsed.unseenTitleIds) ? [...parsed.unseenTitleIds] : [],
    pinnedBadgeIds: Array.isArray(parsed.pinnedBadgeIds)
      ? parsed.pinnedBadgeIds.filter((id) => typeof id === 'string' && Boolean(HERO_BADGES_BY_ID[id])).slice(0, 3)
      : [],
    unseenBadgeIds: Array.isArray(parsed.unseenBadgeIds) ? [...parsed.unseenBadgeIds] : [],
    unlockedExclusiveIds: sanitizeExclusiveIds(parsed.unlockedExclusiveIds),
    petDryCounts: parsed.petDryCounts && typeof parsed.petDryCounts === 'object' ? { ...parsed.petDryCounts } : {},
    personalRecords: (() => {
      const def = createDefaultPersonalRecords();
      const pr = parsed.personalRecords;
      const bestDgFloor = Object.values(parsed.dungeonBestFloors ?? {}).reduce((m, f) => Math.max(m, Number(f) || 0), 0);
      return {
        biggestHit: Math.max(0, Number(pr?.biggestHit) || 0),
        biggestHitTarget: typeof pr?.biggestHitTarget === 'string' ? pr.biggestHitTarget : null,
        highestDps: Math.max(0, Number(pr?.highestDps) || 0),
        longestKillStreak: Math.max(0, Number(pr?.longestKillStreak) || 0, Number(parsed.bestKillStreak) || 0),
        fastestBossKillMs: pr?.fastestBossKillMs && typeof pr.fastestBossKillMs === 'object' ? { ...pr.fastestBossKillMs } : {},
        highestDungeonFloor: Math.max(0, Number(pr?.highestDungeonFloor) || 0, bestDgFloor),
        bestSingleGoldDrop: Math.max(0, Number(pr?.bestSingleGoldDrop) || 0),
        totalPlaytimeMs: Math.max(0, Number(pr?.totalPlaytimeMs) || 0, Number(parsed.totalPlaytimeMs) || 0),
        rarestDropLabel: typeof pr?.rarestDropLabel === 'string' ? pr.rarestDropLabel : null,
        rarestDropChancePct: typeof pr?.rarestDropChancePct === 'number' && Number.isFinite(pr.rarestDropChancePct) ? pr.rarestDropChancePct : null,
        bossRushStandardBestMs: typeof pr?.bossRushStandardBestMs === 'number' && Number.isFinite(pr.bossRushStandardBestMs) ? pr.bossRushStandardBestMs : null,
        bossRushApexBestMs: typeof pr?.bossRushApexBestMs === 'number' && Number.isFinite(pr.bossRushApexBestMs) ? pr.bossRushApexBestMs : null,
        bossRushBestWave: Math.max(0, Number(pr?.bossRushBestWave) || 0),
        elitesSlain: Math.max(0, Number(pr?.elitesSlain) || 0),
        tavernBountiesCompleted: Math.max(0, Number(pr?.tavernBountiesCompleted) || 0),
        merchantTradesCompleted: Math.max(0, Number(pr?.merchantTradesCompleted) || 0),
      };
    })(),
    lootCategoryRoutingEnabled: Boolean(parsed.lootCategoryRoutingEnabled),
    unlockedStylePerks: Array.isArray(parsed.unlockedStylePerks) ? [...new Set(parsed.unlockedStylePerks)] : [],
    bossRushMilestonesClaimed: Array.isArray(parsed.bossRushMilestonesClaimed) ? [...new Set(parsed.bossRushMilestonesClaimed)] : [],
    wantedContractRemainingMs: Math.max(0, Number(parsed.wantedContractRemainingMs) || 0),
    tavernBoard: parsed.tavernBoard,
    merchantPurchases: parsed.merchantPurchases && typeof parsed.merchantPurchases === 'object' ? { ...parsed.merchantPurchases } : {},
    lastMerchantCycleNotified: typeof parsed.lastMerchantCycleNotified === 'number' ? parsed.lastMerchantCycleNotified : undefined,
    lootCategoryRoutes: { ...base.lootCategoryRoutes, ...(parsed.lootCategoryRoutes ?? {}) },
    dungeonCheckpoints: { ...base.dungeonCheckpoints, ...(parsed.dungeonCheckpoints ?? {}) },
    equipmentSets: [
      cleanLoadout(parsed.equipmentSets?.[0] ?? base.equipmentSets[0]),
      cleanLoadout(parsed.equipmentSets?.[1]),
      cleanLoadout(parsed.equipmentSets?.[2]),
      cleanLoadout(parsed.equipmentSets?.[3]),
      cleanLoadout(parsed.equipmentSets?.[4]),
    ],
  };

  merged.contracts = [];
  merged.activeBlessing = null;
  merged.agilityCourse = [];
  // Remove redundant legacy left-sidebar 'log' view from pinned views
  if (Array.isArray(merged.pinnedViews)) {
    merged.pinnedViews = merged.pinnedViews.filter((v) => v !== 'log');
  }

  // Seed notifiedTitleIds for legacy saves so existing unlocked titles don't spam toasts on load
  if (Array.isArray(parsed.notifiedTitleIds)) {
    merged.notifiedTitleIds = [...parsed.notifiedTitleIds];
  } else {
    merged.notifiedTitleIds = getUnlockedTitles(merged).map((t) => t.id);
    merged.unseenTitleIds = [];
  }

  // Seed notifiedBadgeIds for legacy saves so existing unlocked badges don't spam toasts on load
  if (Array.isArray(parsed.notifiedBadgeIds)) {
    merged.notifiedBadgeIds = [...parsed.notifiedBadgeIds];
  } else {
    merged.notifiedBadgeIds = getUnlockedBadges(merged).map((b) => b.id);
    merged.unseenBadgeIds = [];
  }

  // Clear any legacy active task referencing removed skills
  if (merged.activeTask && !ALL_SKILL_IDS.includes(merged.activeTask.skillId)) {
    merged.activeTask = null;
  }
  const maxActivePrayers = getMaxActivePrayers(merged);
  if (Array.isArray(merged.activePrayers) && merged.activePrayers.length > maxActivePrayers) {
    merged.activePrayers = merged.activePrayers.slice(0, maxActivePrayers);
  }
  if (!Array.isArray(merged.cultivatingPlots) || merged.cultivatingPlots.length === 0) {
    merged.cultivatingPlots = base.cultivatingPlots;
  }
  if (!Array.isArray(merged.incubatorSlots) || merged.incubatorSlots.length !== 3) {
    merged.incubatorSlots = createDefaultIncubatorSlots();
  } else {
    merged.incubatorSlots = merged.incubatorSlots.map((sl, idx) => ({
      slotIndex: idx,
      eggId: sl?.eggId === 'egg_verdant' || sl?.eggId === 'egg_ember' || sl?.eggId === 'egg_astral' ? sl.eggId : null,
      elapsedMs: Math.max(0, Number(sl?.elapsedMs) || 0),
      hatchTimeMs: Math.max(0, Number(sl?.hatchTimeMs) || 0),
      ready: Boolean(sl?.ready),
      warmed: Boolean(sl?.warmed),
    }));
  }
  merged.awakenedPets = Array.isArray(parsed.awakenedPets) ? [...parsed.awakenedPets] : [];
  merged.eggDupeStreak =
    parsed.eggDupeStreak && typeof parsed.eggDupeStreak === 'object'
      ? { ...parsed.eggDupeStreak }
      : {};
  merged.totalEggsHatched = Math.max(0, Math.floor(Number(parsed.totalEggsHatched) || 0));
  merged.autoSwitchBlessingsEnabled = parsed.autoSwitchBlessingsEnabled !== false;
  merged.blessingPresets =
    parsed.blessingPresets && typeof parsed.blessingPresets === 'object'
      ? Object.fromEntries(
          Object.entries(parsed.blessingPresets).map(([k, v]) => [k, Array.isArray(v) ? [...v] : []]),
        )
      : {};
  merged.notifiedProgressionUnlocks = Array.isArray(parsed.notifiedProgressionUnlocks)
    ? [...parsed.notifiedProgressionUnlocks]
    : getAlreadyUnlockedProgressionIds(merged);
  // Convert removed legacy rune items into Gold seamlessly on load
  const legacyRuneIds = ['mat_rune_air', 'mat_rune_fire', 'mat_rune_water', 'mat_rune_astral'];
  for (const rid of legacyRuneIds) {
    const qty = (merged.bank[rid] ?? 0) + (merged.inventory[rid] ?? 0) + (merged.lootBox[rid] ?? 0);
    if (qty > 0) {
      merged.gold = (merged.gold ?? 0) + qty * 15;
    }
    delete merged.bank[rid];
    delete merged.inventory[rid];
    delete merged.lootBox[rid];
  }
  merged.discoveredItems = (merged.discoveredItems ?? []).filter((id) => !legacyRuneIds.includes(id));

  // Migrate removed 'lucky' monster variant cleanly into merged 'shiny' variant
  if (merged.activeCombat && (merged.activeCombat.enemyVariant as string) === 'lucky') {
    merged.activeCombat.enemyVariant = 'shiny';
  }
  merged.eternalFound = merged.eternalFound ?? 0;

  merged.combatXpTargets = sanitizeCombatXpTargets(parsed.combatXpTargets, parsed.meleeStance);
  merged.meleeStance = merged.combatXpTargets.melee[0] ?? 'attack';

  const bankRanks = merged.qolUpgrades?.qol_bank_slots ?? 0;
  merged.maxBankSlots = Math.max(merged.maxBankSlots ?? 160, 160 + bankRanks * 40);
  merged.metaTotalLevel = ALL_SKILL_IDS.reduce((sum, id) => sum + (merged.skills[id]?.level ?? 1), 0);

  // Seamlessly migrate legacy 4-tier Salvage Essences into universal Ember Dust
  const LEGACY_ESSENCE_RATES: Record<string, number> = {
    ess_scrap: 1,
    ess_ember: 4,
    ess_aether: 14,
    ess_void: 45,
  };
  let migratedAnyEssence = false;
  for (const bag of [merged.bank, merged.inventory, merged.lootBox]) {
    if (!bag) continue;
    let gainedDust = 0;
    for (const [legacyId, rate] of Object.entries(LEGACY_ESSENCE_RATES)) {
      const q = bag[legacyId] ?? 0;
      if (q > 0) {
        gainedDust += Math.floor(q * rate);
        delete bag[legacyId];
        migratedAnyEssence = true;
      }
    }
    if (gainedDust > 0) {
      bag.ess_ember_dust = (bag.ess_ember_dust ?? 0) + gainedDust;
    }
  }
  const legacyEssKeys = new Set(Object.keys(LEGACY_ESSENCE_RATES));
  if (Array.isArray(merged.discoveredItems)) {
    merged.discoveredItems = merged.discoveredItems.filter((id) => !legacyEssKeys.has(id));
    if (migratedAnyEssence && !merged.discoveredItems.includes('ess_ember_dust')) {
      merged.discoveredItems.push('ess_ember_dust');
    }
  }
  if (Array.isArray(merged.bankPlaceholders)) {
    merged.bankPlaceholders = merged.bankPlaceholders.filter((id) => !legacyEssKeys.has(id));
  }
  if (merged.lockedItems) {
    for (const k of legacyEssKeys) delete merged.lockedItems[k];
  }
  if (Array.isArray(merged.bankTabs)) {
    for (const tab of merged.bankTabs) {
      if (Array.isArray(tab.itemIds)) tab.itemIds = tab.itemIds.filter((id) => !legacyEssKeys.has(id));
      if (Array.isArray(tab.itemOrder)) tab.itemOrder = tab.itemOrder.filter((id) => !legacyEssKeys.has(id));
    }
  }

  // Sanitize numeric & bounds fields against corrupted/NaN/Infinity/negative values
  const safeNum = (v: unknown, fallback = 0, min = 0): number =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(min, v) : fallback;
  const safeInt = (v: unknown, fallback = 0, min = 0, max = Number.MAX_SAFE_INTEGER): number =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.floor(v))) : fallback;

  merged.gold = safeNum(merged.gold, 0, 0);
  merged.totalGoldEarned = safeNum(merged.totalGoldEarned, 0, 0);
  merged.slayerCoins = safeNum(merged.slayerCoins, 0, 0);
  merged.sovereignSeals = safeNum(merged.sovereignSeals, 0, 0);
  merged.rebirthShards = safeNum(merged.rebirthShards, 0, 0);
  merged.rebirthCount = safeInt(merged.rebirthCount, 0, 0);
  merged.currentHp = safeNum(merged.currentHp, 100, 1);
  merged.prayerPoints = safeNum(merged.prayerPoints, 150, 0);
  merged.lastSavedAt = safeNum(merged.lastSavedAt, Date.now(), 0);
  merged.activeEquipmentSet = safeInt(merged.activeEquipmentSet, 0, 0, 4) as GameState['activeEquipmentSet'];
  merged.treasuryTithesThisRebirth = safeInt(merged.treasuryTithesThisRebirth, 0, 0);
  merged.treasuryFrenzyBuysThisRebirth = safeInt(merged.treasuryFrenzyBuysThisRebirth, 0, 0);
  for (const sid of ALL_SKILL_IDS) {
    const sk = merged.skills[sid];
    if (!sk) continue;
    sk.xp = safeNum(sk.xp, 0, 0);
    sk.level = safeInt(sk.level, 1, 1, 100);
  }
  const sanitizeBag = (bag: Record<string, number> | undefined) => {
    if (!bag) return;
    for (const [k, v] of Object.entries(bag)) {
      if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) delete bag[k];
      else bag[k] = Math.floor(v);
    }
  };
  sanitizeBag(merged.bank);
  sanitizeBag(merged.inventory);
  sanitizeBag(merged.lootBox);
  sanitizeBag(merged.activePotionCharges);
  sanitizeBag(merged.itemRefinement);

  return merged;
}

export const MAX_SAVE_SLOTS = 5;
export const LAST_ACTIVE_SLOT_KEY = 'thornkeep_last_active_slot';

export function getLastActiveSaveSlot(): number | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(LAST_ACTIVE_SLOT_KEY);
    if (!raw) return null;
    const num = Number(raw);
    if (Number.isInteger(num) && num >= 1 && num <= MAX_SAVE_SLOTS) return num;
    return null;
  } catch {
    return null;
  }
}

export function setLastActiveSaveSlot(slot: number): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (Number.isInteger(slot) && slot >= 1 && slot <= MAX_SAVE_SLOTS) {
      localStorage.setItem(LAST_ACTIVE_SLOT_KEY, String(slot));
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

const lsKey = (slot: number) => `thornkeep_save_slot_${slot}`;

export async function saveGameState(state: GameState): Promise<{ ok: boolean; savedAt?: number; error?: string }> {
  const savedAt = Date.now();
  const json = JSON.stringify({ ...state, lastSavedAt: savedAt });
  if (typeof window !== 'undefined' && window.thornkeepNative) {
    const res = await window.thornkeepNative.saveSlot(state.saveSlot, json);
    return res.ok ? { ...res, savedAt } : res;
  }
  try {
    localStorage.setItem(lsKey(state.saveSlot), json);
    return { ok: true, savedAt };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export async function loadGameState(slot: number): Promise<GameState | null> {
  let raw: string | null = null;
  if (typeof window !== 'undefined' && window.thornkeepNative) {
    const res = await window.thornkeepNative.loadSlot(slot);
    if (res.ok && res.data) raw = res.data;
  } else {
    raw = localStorage.getItem(lsKey(slot));
  }
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return hydrateState(parsed, slot);
  } catch {
    return null;
  }
}

export async function listSaveSlots(): Promise<SaveSlotSummary[]> {
  if (typeof window !== 'undefined' && window.thornkeepNative) {
    return window.thornkeepNative.listSlots();
  }
  const out: SaveSlotSummary[] = [];
  if (typeof localStorage === 'undefined') {
    for (let slot = 1; slot <= MAX_SAVE_SLOTS; slot++) out.push({ slot, exists: false });
    return out;
  }
  for (let slot = 1; slot <= MAX_SAVE_SLOTS; slot++) {
    const raw = localStorage.getItem(lsKey(slot));
    if (!raw) {
      out.push({ slot, exists: false });
      continue;
    }
    try {
      const p = JSON.parse(raw) as Partial<GameState>;
      out.push({
        slot,
        exists: true,
        updatedAt: p.lastSavedAt,
        size: raw.length,
        characterName: p.characterName ?? 'Wanderer',
        totalLevel: p.metaTotalLevel ?? ALL_SKILL_IDS.length,
        combatLevel: p.metaCombatLevel ?? 3,
        rebirthCount: p.rebirthCount ?? 0,
        gold: p.gold ?? 0,
        totalPlaytimeMs: Math.max(0, Number(p.totalPlaytimeMs) || 0),
        activeOpenPlaytimeMs: Math.max(0, Number(p.activeOpenPlaytimeMs) || 0),
        gameMode:
          p.gameMode === 'hardcore' || p.gameMode === 'ironman' || p.gameMode === 'turbo'
            ? p.gameMode
            : 'standard',
        hardcoreFallen: Boolean(p.hardcoreFallen),
        activeTitleId: typeof p.activeTitleId === 'string' ? p.activeTitleId : null,
        pinnedBadgeIds: Array.isArray(p.pinnedBadgeIds)
          ? p.pinnedBadgeIds.filter((id) => typeof id === 'string' && Boolean(HERO_BADGES_BY_ID[id])).slice(0, 3)
          : [],
        characterAppearance: p.characterAppearance ?? null,
      });
    } catch {
      out.push({ slot, exists: true });
    }
  }
  return out;
}

export async function duplicateSaveSlot(
  fromSlot: number,
  toSlot: number,
  sourceStateOverride?: GameState,
): Promise<boolean> {
  if (
    !Number.isInteger(fromSlot) ||
    !Number.isInteger(toSlot) ||
    fromSlot === toSlot ||
    fromSlot < 1 ||
    fromSlot > MAX_SAVE_SLOTS ||
    toSlot < 1 ||
    toSlot > MAX_SAVE_SLOTS
  ) {
    return false;
  }
  const src = sourceStateOverride ?? (await loadGameState(fromSlot));
  if (!src) return false;
  const cloned = JSON.parse(JSON.stringify(src)) as GameState;
  cloned.saveSlot = toSlot;
  cloned.lastSavedAt = Date.now();
  const baseName = (cloned.characterName ?? 'Wanderer').trim() || 'Wanderer';
  cloned.characterName = baseName.endsWith(' (Copy)') ? baseName : `${baseName} (Copy)`;
  const res = await saveGameState(cloned);
  return res.ok;
}

export async function deleteSaveSlot(slot: number): Promise<void> {
  if (typeof window !== 'undefined' && window.thornkeepNative) {
    await window.thornkeepNative.deleteSlot(slot);
    return;
  }
  localStorage.removeItem(lsKey(slot));
}

export function exportSaveString(state: GameState): string {
  const json = JSON.stringify({ ...state, lastSavedAt: Date.now() });
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

export function importSaveString(b64: string, slot: number): GameState {
  const bin = atob(b64.trim());
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const json = new TextDecoder().decode(bytes);
  const parsed = JSON.parse(json) as Partial<GameState>;
  return hydrateState(parsed, slot);
}

const ACCOUNT_EXCLUSIVES_LS_KEY = 'thornkeep_account_exclusives_v1';

export async function loadAccountExclusives(): Promise<string[]> {
  if (typeof window !== 'undefined' && window.thornkeepNative?.loadExclusives) {
    try {
      const res = await window.thornkeepNative.loadExclusives();
      return sanitizeExclusiveIds(res?.ids);
    } catch {
      return [];
    }
  }
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(ACCOUNT_EXCLUSIVES_LS_KEY) : null;
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return sanitizeExclusiveIds(parsed);
  } catch {
    return [];
  }
}

export async function saveAccountExclusives(ids: string[]): Promise<void> {
  const clean = sanitizeExclusiveIds(ids);
  if (typeof window !== 'undefined' && window.thornkeepNative?.saveExclusives) {
    await window.thornkeepNative.saveExclusives(clean);
    return;
  }
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ACCOUNT_EXCLUSIVES_LS_KEY, JSON.stringify(clean));
    }
  } catch {
    // ignore storage errors
  }
}

export function mergeAccountExclusivesIntoState(state: GameState, accountIds: string[]): boolean {
  const merged = sanitizeExclusiveIds([...(state.unlockedExclusiveIds ?? []), ...accountIds]);
  const prev = sanitizeExclusiveIds(state.unlockedExclusiveIds);
  const changed = merged.length !== prev.length || merged.some((id) => !prev.includes(id));
  state.unlockedExclusiveIds = merged;
  return changed;
}
