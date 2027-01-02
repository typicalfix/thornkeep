import { normalizeThemeId } from '../data/themes';
import { JEWELS_BY_ID } from '../data/socketJewels';
import { ITEMS, LEGACY_UNIQUE_ITEM_REMAP } from '../data/items';
import { isValidRaceId } from '../data/races';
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
import { computeCombatLevel, levelForXp, MAX_SKILL_LEVEL, xpForLevel } from '../data/xp';
import { SHOP_UPGRADES_BY_ID, upgradeCost } from '../data/realmSystems';
import { createDefaultCombatXpTargets, getLoadoutCombatStyle, sanitizeCombatXpTargets } from './combatEngine';
import { BONFIRE_MAX_DURATION_MS } from './modifiers';
import { BATTLEFIELD_AURAS_BY_ID } from '../data/battlefieldAuras';
import { createDefaultAutoLootRules } from './salvageEngine';
import type { CharacterAppearance, EquipmentLoadout, GameModeId, GameState, ModularPortraitConfig, PersonalRecords, RaceId, ViewId, WorldTier } from '../types/game';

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
    bossRushZoneBestMs: null,
    weeklyTrialBestMs: null,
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
  raceId?: RaceId | null;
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
    raceId: null,
    defeatedZoneBossIds: [],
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
    visitedBank: false,
    pendingAmbush: null,
    lastAmbushAtMs: 0,
    activeBattlefieldAura: 'none',
    worldEventChallenge: null,
    tavernRelicDraft: null,
    ambushesDefeated: 0,
    activeTreasureTrail: null,
    treasureMapsCompleted: 0,
    ownedJewels: {},
    itemSockets: {},

    gold: 250,
    slayerCoins: 0,
    bountyStreak: 0,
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
    ],
    activeEquipmentSet: 0,
    itemRefinement: {},
    slotEmpowerLevels: {},
    activePotionCharges: {},
    equippedFoodId: 'food_trout',
    autoEquipBestGearEnabled: false,
    autoEquipSkillingGearEnabled: false,
    autoRestockPotionEnabled: false,
    emberforgedPityCounter: 0,
    phoenixWardCooldownMs: 0,
    lastSaleUndo: null,

    currentHp: 100,
    prayerPoints: 165,
    combatStyle: 'melee',
    meleeStance: 'attack',
    combatXpTargets: createDefaultCombatXpTargets(),
    combatDefenceSplitByStyle: { melee: 25, ranged: 25, magic: 25 },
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
    treasuryBuysByOffer: {},
    merchantRerolls: {},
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
      rareDropBanners: true,
      celebrationPopupsMode: 'all',
      calmVisuals: false,
      winterSnowMode: 'auto',
      dungeonBoonFocus: 'offense',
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
      sidebarCollapsed: false,
      inventoryCollapsed: false,
      compactInventory: false,
      skillSortMode: 'level',
      skillHideLocked: false,
      skillCraftableOnly: false,
      autoEngageAmbush: false,
      lastSeenChangelogVersion: APP_VERSION,
      pickerHideSupersededNormal: true,
      pickerHideSupersededShiny: false,
      pickerHideUnusable: false,
      pickerUpgradesOnly: false,
      pickerMatchStyle: false,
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
      if (parsed.skills[sid]) validSkills[sid] = { ...parsed.skills[sid] };
    }
    const legacyStrength = (parsed.skills as Record<string, { xp?: number; level?: number } | undefined>).strength;
    if (legacyStrength && typeof legacyStrength === 'object') {
      const atkRaw = validSkills.attack;
      const atkXp = Math.max(0, Number(atkRaw?.xp) || 0, xpForLevel(Number(atkRaw?.level) || 1));
      const strXp = Math.max(0, Number(legacyStrength.xp) || 0, xpForLevel(Number(legacyStrength.level) || 1));
      const maxXp = Math.max(atkXp, strXp);
      const minXp = Math.min(atkXp, strXp);
      const lv100Xp = xpForLevel(MAX_SKILL_LEVEL);
      const mergedXp = maxXp >= lv100Xp ? maxXp : Math.min(lv100Xp, maxXp + Math.floor(0.25 * minXp));
      validSkills.attack = { xp: mergedXp, level: levelForXp(mergedXp) };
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
    const out: EquipmentLoadout = {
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
    if (out.weapon && ITEMS[out.weapon]?.twoHanded) {
      out.offhand = null;
    }
    return out;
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
        ? Object.fromEntries(
            Object.entries(parsed.bountyHelmSavedBySet).filter(
              ([k]) => k === '0' || k === '1' || k === '2',
            ),
          )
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
    autoRestockPotionEnabled: parsed.autoRestockPotionEnabled ?? false,
    totalPlaytimeMs: Math.max(
      0,
      Number(parsed.totalPlaytimeMs) || 0,
      Number(parsed.activeOpenPlaytimeMs) || 0,
    ),
    activeOpenPlaytimeMs: Math.max(0, Number(parsed.activeOpenPlaytimeMs) || 0),
    visitedBank: Boolean(parsed.visitedBank),
    pendingAmbush: (() => {
      const raw = parsed.pendingAmbush;
      if (!raw || typeof raw !== 'object') return null;
      if (raw.kind !== 'cinder_smuggler' && raw.kind !== 'rival_champion') return null;
      if (typeof raw.id !== 'string' || typeof raw.zoneId !== 'string' || typeof raw.returnMonsterId !== 'string') return null;
      const expiresAtMs = Number(raw.expiresAtMs) || 0;
      if (expiresAtMs <= 0) return null;
      return {
        ...raw,
        combatLevel: Math.max(1, Math.floor(Number(raw.combatLevel) || 5)),
        expiresAtMs,
      };
    })(),
    lastAmbushAtMs: Math.max(0, Number(parsed.lastAmbushAtMs) || 0),
    ambushesDefeated: Math.max(0, Math.floor(Number(parsed.ambushesDefeated) || 0)),
    activeTreasureTrail: (() => {
      const raw = parsed.activeTreasureTrail;
      if (!raw || typeof raw !== 'object') return null;
      if (raw.tier !== 'weathered' && raw.tier !== 'gilded' && raw.tier !== 'abyssal') return null;
      if (!Array.isArray(raw.steps) || raw.steps.length !== 3) return null;
      const steps = raw.steps.map((st) => ({
        kind: st.kind,
        label: String(st.label ?? st.kind),
        targetView: st.targetView,
        target: Math.max(1, Math.floor(Number(st.target) || 1)),
        progress: Math.max(0, Math.floor(Number(st.progress) || 0)),
      }));
      return {
        tier: raw.tier,
        steps,
        currentStepIndex: Math.max(0, Math.min(3, Math.floor(Number(raw.currentStepIndex) || 0))),
        startedAtMs: Math.max(0, Number(raw.startedAtMs) || 0),
      };
    })(),
    treasureMapsCompleted: Math.max(0, Math.floor(Number(parsed.treasureMapsCompleted) || 0)),
    ownedJewels: (() => {
      const out: Record<string, number> = {};
      const raw = parsed.ownedJewels;
      if (raw && typeof raw === 'object') {
        for (const [jid, qty] of Object.entries(raw)) {
          const n = Math.floor(Number(qty) || 0);
          if (JEWELS_BY_ID[jid] && n > 0) out[jid] = n;
        }
      }
      return out;
    })(),
    itemSockets: (() => {
      const out: Record<string, Array<string | null>> = {};
      const raw = parsed.itemSockets;
      if (raw && typeof raw === 'object') {
        for (const [itemId, arr] of Object.entries(raw)) {
          if (!Array.isArray(arr)) continue;
          const clean = arr.slice(0, 2).map((jid) => (typeof jid === 'string' && JEWELS_BY_ID[jid] ? jid : null));
          if (clean.some(Boolean)) out[itemId] = clean;
        }
      }
      return out;
    })(),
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
      theme: normalizeThemeId(parsed.settings?.theme),
      shopSortMode:
        parsed.settings?.shopSortMode === 'price_asc' ||
        parsed.settings?.shopSortMode === 'price_desc' ||
        parsed.settings?.shopSortMode === 'affordable' ||
        parsed.settings?.shopSortMode === 'name'
          ? parsed.settings.shopSortMode
          : 'default',
      shopHideMaxed: Boolean(parsed.settings?.shopHideMaxed),
      calmNotifications: parsed.settings?.calmNotifications !== false,
      rareDropBanners: parsed.settings?.rareDropBanners !== false,
      celebrationPopupsMode:
        parsed.settings?.celebrationPopupsMode === 'rare_only' ||
        parsed.settings?.celebrationPopupsMode === 'off'
          ? parsed.settings.celebrationPopupsMode
          : 'all',
      calmVisuals: Boolean(parsed.settings?.calmVisuals),
      winterSnowMode:
        parsed.settings?.winterSnowMode === 'on' || parsed.settings?.winterSnowMode === 'off'
          ? parsed.settings.winterSnowMode
          : 'auto',
      dungeonBoonFocus:
        parsed.settings?.dungeonBoonFocus === 'defense' || parsed.settings?.dungeonBoonFocus === 'loot'
          ? parsed.settings.dungeonBoonFocus
          : 'offense',
      lastView:
        typeof parsed.settings?.lastView === 'string'
          ? ((parsed.settings.lastView as string) === 'strength' ? 'attack' : (parsed.settings.lastView as ViewId))
          : undefined,
      showSkillStoppedPopup: parsed.settings?.showSkillStoppedPopup !== false,
      showCombatStoppedPopup: parsed.settings?.showCombatStoppedPopup !== false,
      skipEggHatchAnimation: Boolean(parsed.settings?.skipEggHatchAnimation),
      showAllLockedContent: Boolean(parsed.settings?.showAllLockedContent),
      pickerHideSupersededNormal: parsed.settings?.pickerHideSupersededNormal ?? true,
      pickerHideSupersededShiny: parsed.settings?.pickerHideSupersededShiny ?? false,
      pickerHideUnusable: parsed.settings?.pickerHideUnusable ?? false,
      pickerUpgradesOnly: Boolean(parsed.settings?.pickerUpgradesOnly),
      pickerMatchStyle: Boolean(parsed.settings?.pickerMatchStyle),
      pickerSortMode:
        parsed.settings?.pickerSortMode === 'power' ||
        parsed.settings?.pickerSortMode === 'rarity' ||
        parsed.settings?.pickerSortMode === 'upgrade' ||
        parsed.settings?.pickerSortMode === 'style'
          ? parsed.settings.pickerSortMode
          : 'level',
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
      loadoutPriorities: (() => {
        const raw = parsed.settings?.loadoutPriorities;
        if (!raw || typeof raw !== 'object') return {};
        const isLegacyFive = Array.isArray(parsed.equipmentSets) && parsed.equipmentSets.length >= 5;
        const out: NonNullable<GameState['settings']['loadoutPriorities']> = {};
        if (raw[0]) out[0] = raw[0];
        if (raw[1]) out[1] = raw[1];
        if (raw[2]) out[2] = raw[2];
        if (isLegacyFive) {
          const oldSkilling = (raw as Record<string, typeof raw[0]>)[4];
          if (oldSkilling) out[3] = oldSkilling;
        } else if (raw[3]) {
          out[3] = raw[3];
        }
        return out;
      })(),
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
      sidebarCollapsed: Boolean(parsed.settings?.sidebarCollapsed),
      inventoryCollapsed: Boolean(parsed.settings?.inventoryCollapsed),
      compactInventory: Boolean(parsed.settings?.compactInventory),
      skillSortMode: (['level', 'xp_hr', 'xp_action', 'fastest'] as const).includes(parsed.settings?.skillSortMode as 'level')
        ? parsed.settings!.skillSortMode
        : 'level',
      skillHideLocked: Boolean(parsed.settings?.skillHideLocked),
      skillCraftableOnly: Boolean(parsed.settings?.skillCraftableOnly),
      autoEngageAmbush: Boolean(parsed.settings?.autoEngageAmbush),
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
    raceId: isValidRaceId(parsed.raceId) ? parsed.raceId : null,
    defeatedZoneBossIds: Array.isArray(parsed.defeatedZoneBossIds)
      ? Array.from(new Set(parsed.defeatedZoneBossIds.filter((id): id is string => typeof id === 'string' && id.startsWith('zb_'))))
      : [],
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
        bossRushZoneBestMs: typeof pr?.bossRushZoneBestMs === 'number' && Number.isFinite(pr.bossRushZoneBestMs) ? pr.bossRushZoneBestMs : null,
        weeklyTrialBestMs: typeof pr?.weeklyTrialBestMs === 'number' && Number.isFinite(pr.weeklyTrialBestMs) ? pr.weeklyTrialBestMs : null,
        bossRushBestWave: Math.max(0, Number(pr?.bossRushBestWave) || 0),
        elitesSlain: Math.max(0, Number(pr?.elitesSlain) || 0),
        tavernBountiesCompleted: Math.max(0, Number(pr?.tavernBountiesCompleted) || 0),
        merchantTradesCompleted: Math.max(0, Number(pr?.merchantTradesCompleted) || 0),
      };
    })(),
    lootCategoryRoutingEnabled: Boolean(parsed.lootCategoryRoutingEnabled),
    unlockedStylePerks: Array.isArray(parsed.unlockedStylePerks) ? [...new Set(parsed.unlockedStylePerks)] : [],
    bossRushMilestonesClaimed: Array.isArray(parsed.bossRushMilestonesClaimed) ? [...new Set(parsed.bossRushMilestonesClaimed)] : [],
    activeBattlefieldAura:
      typeof parsed.activeBattlefieldAura === 'string' && parsed.activeBattlefieldAura in BATTLEFIELD_AURAS_BY_ID
        ? parsed.activeBattlefieldAura
        : 'none',
    worldEventChallenge: (() => {
      const wec = parsed.worldEventChallenge;
      if (!wec || typeof wec !== 'object' || typeof wec.slotKey !== 'string' || typeof wec.eventId !== 'string') return null;
      return {
        slotKey: wec.slotKey,
        eventId: wec.eventId,
        progress: Math.max(0, Math.floor(Number(wec.progress) || 0)),
        target: Math.max(1, Math.floor(Number(wec.target) || 1)),
        claimed: Boolean(wec.claimed),
      };
    })(),
    tavernRelicDraft: (() => {
      const trd = parsed.tavernRelicDraft;
      if (!trd || typeof trd !== 'object') return null;
      const cycleId = Number(trd.cycleId);
      if (!Number.isFinite(cycleId) || cycleId < 0) return null;
      const rawPicked = trd.pickedIndex;
      const pickedIndex =
        rawPicked === null || rawPicked === undefined
          ? null
          : rawPicked === 0 || rawPicked === 1 || rawPicked === 2
            ? rawPicked
            : null;
      if (!Array.isArray(trd.cards) || trd.cards.length !== 3) return null;
      const validTiers = new Set(['solid', 'rare', 'jackpot']);
      const cards = trd.cards.map((c) => {
        if (!c || typeof c !== 'object') return null;
        if (typeof c.id !== 'string' || typeof c.title !== 'string' || typeof c.spriteKey !== 'string') return null;
        if (!validTiers.has(String(c.tier))) return null;
        return {
          id: c.id,
          tier: c.tier,
          title: c.title,
          subtitle: typeof c.subtitle === 'string' ? c.subtitle : '',
          spriteKey: c.spriteKey,
          ...(typeof c.spriteFilter === 'string' ? { spriteFilter: c.spriteFilter } : {}),
          ...(Array.isArray(c.items)
            ? {
                items: c.items
                  .filter((it) => it && typeof it.itemId === 'string' && Number(it.qty) > 0)
                  .map((it) => ({ itemId: it.itemId, qty: Math.max(1, Math.floor(Number(it.qty))) })),
              }
            : {}),
          ...(typeof c.jewelId === 'string' ? { jewelId: c.jewelId } : {}),
          ...(typeof c.jewelQty === 'number' && Number(c.jewelQty) > 0
            ? { jewelQty: Math.max(1, Math.floor(c.jewelQty)) }
            : {}),
          ...(typeof c.gold === 'number' && Number(c.gold) > 0 ? { gold: Math.floor(c.gold) } : {}),
          ...(typeof c.bountyMarks === 'number' && Number(c.bountyMarks) > 0
            ? { bountyMarks: Math.floor(c.bountyMarks) }
            : {}),
          ...(typeof c.surgeCharge === 'number' && Number(c.surgeCharge) > 0
            ? { surgeCharge: Math.floor(c.surgeCharge) }
            : {}),
        };
      });
      if (cards.some((c) => c === null)) return null;
      return {
        cycleId: Math.floor(cycleId),
        pickedIndex,
        cards: cards as NonNullable<typeof cards[number]>[],
      };
    })(),
    weeklyTrial: (() => {
      const wt = parsed.weeklyTrial;
      if (!wt || typeof wt !== 'object' || typeof wt.weekKey !== 'string') return undefined;
      const validTiers = new Set(['bronze', 'silver', 'gold']);
      return {
        weekKey: wt.weekKey,
        claimedTiers: Array.isArray(wt.claimedTiers)
          ? [...new Set(wt.claimedTiers.filter((t): t is 'bronze' | 'silver' | 'gold' => validTiers.has(String(t))))]
          : [],
        bestWaveThisWeek: Math.max(0, Math.min(3, Math.floor(Number(wt.bestWaveThisWeek) || 0))),
        bestTimeMsThisWeek:
          typeof wt.bestTimeMsThisWeek === 'number' && Number.isFinite(wt.bestTimeMsThisWeek)
            ? Math.max(100, wt.bestTimeMsThisWeek)
            : null,
        totalGoldClears: Math.max(0, Math.floor(Number(wt.totalGoldClears) || 0)),
      };
    })(),
    wantedContractRemainingMs: Math.max(0, Number(parsed.wantedContractRemainingMs) || 0),
    tavernBoard: parsed.tavernBoard,
    merchantPurchases: parsed.merchantPurchases && typeof parsed.merchantPurchases === 'object' ? { ...parsed.merchantPurchases } : {},
    merchantRerolls: (() => {
      const out: Record<number, number> = {};
      if (parsed.merchantRerolls && typeof parsed.merchantRerolls === 'object') {
        for (const [k, v] of Object.entries(parsed.merchantRerolls)) {
          const cyc = Number(k);
          const cnt = Math.floor(Number(v) || 0);
          if (Number.isFinite(cyc) && cyc >= 0 && cnt > 0) out[cyc] = cnt;
        }
      }
      return out;
    })(),
    treasuryBuysByOffer: (() => {
      const out: Record<string, number> = {};
      if (parsed.treasuryBuysByOffer && typeof parsed.treasuryBuysByOffer === 'object') {
        for (const [k, v] of Object.entries(parsed.treasuryBuysByOffer)) {
          const cnt = Math.floor(Number(v) || 0);
          if (cnt > 0) out[k] = cnt;
        }
      }
      const legacyFrenzy = Math.max(0, Math.floor(Number(parsed.treasuryFrenzyBuysThisRebirth) || 0));
      const legacyTithe = Math.max(0, Math.floor(Number(parsed.treasuryTithesThisRebirth) || 0));
      if (legacyFrenzy > 0 && out.treasury_frenzy_spark === undefined) out.treasury_frenzy_spark = legacyFrenzy;
      if (legacyTithe > 0 && out.treasury_shard_tithe === undefined) out.treasury_shard_tithe = legacyTithe;
      return out;
    })(),
    lastMerchantCycleNotified: typeof parsed.lastMerchantCycleNotified === 'number' ? parsed.lastMerchantCycleNotified : undefined,
    lootCategoryRoutes: { ...base.lootCategoryRoutes, ...(parsed.lootCategoryRoutes ?? {}) },
    dungeonCheckpoints: { ...base.dungeonCheckpoints, ...(parsed.dungeonCheckpoints ?? {}) },
    equipmentSets: (() => {
      const rawSets = Array.isArray(parsed.equipmentSets) ? parsed.equipmentSets : [];
      const isLegacyFive = rawSets.length >= 5;
      return [
        cleanLoadout(rawSets[0] ?? base.equipmentSets[0]),
        cleanLoadout(rawSets[1]),
        cleanLoadout(rawSets[2]),
        cleanLoadout(isLegacyFive ? rawSets[4] : rawSets[3]),
      ];
    })(),
  };

  // Idempotent migration from legacy 5-set (Flex at #4, Skilling at #5) to 4-set (Skilling at #4)
  const rawEquipSets = Array.isArray(parsed.equipmentSets) ? parsed.equipmentSets : [];
  if (rawEquipSets.length >= 5) {
    if ((parsed.activeEquipmentSet as number) === 4) {
      merged.activeEquipmentSet = 3;
    } else if ((parsed.activeEquipmentSet as number) === 3) {
      merged.activeEquipmentSet = 0;
      merged.combatStyle = getLoadoutCombatStyle(merged.equipmentSets[0], 0);
    }
  }
  const equipSetsDef = SHOP_UPGRADES_BY_ID.qol_equip_sets;
  const rawEquipSetsRank = Math.max(0, Math.floor(Number(merged.qolUpgrades?.qol_equip_sets) || 0));
  if (rawEquipSetsRank > 3) {
    let refund = 0;
    if (equipSetsDef) {
      for (let r = 3; r < rawEquipSetsRank; r++) {
        refund += upgradeCost(equipSetsDef, r);
      }
    }
    merged.qolUpgrades.qol_equip_sets = 3;
    if (refund > 0) {
      merged.gold = (merged.gold ?? 0) + refund;
    }
  }

  merged.contracts = [];
  merged.activeBlessing = null;
  merged.agilityCourse = [];
  if (merged.qolUpgrades && 'qol_auto_quick_dash' in merged.qolUpgrades) {
    delete merged.qolUpgrades.qol_auto_quick_dash;
  }
  // Skeleton Key (Auto-Open Chests) is now gated to Rebirth 1+ — refund R0 saves that previously bought it
  if ((merged.rebirthCount ?? 0) < 1 && (merged.qolUpgrades?.qol_auto_open_chests ?? 0) >= 1) {
    const def = SHOP_UPGRADES_BY_ID.qol_auto_open_chests;
    const refund = def ? upgradeCost(def, 0) : 11_600;
    merged.gold = (merged.gold ?? 0) + refund;
    delete merged.qolUpgrades.qol_auto_open_chests;
    merged.autoOpenChestsEnabled = false;
  }
  // Migrate combat relics moved from Gold Shop -> Bounty Shop so existing saves keep every purchased rank
  if (merged.qolUpgrades && typeof merged.qolUpgrades === 'object') {
    if (!merged.slayerUpgrades || typeof merged.slayerUpgrades !== 'object') merged.slayerUpgrades = {};
    if ((merged.qolUpgrades.qol_auto_switch_loadout ?? 0) >= 1) {
      merged.slayerUpgrades.sl_auto_loadout = Math.max(merged.slayerUpgrades.sl_auto_loadout ?? 0, 1);
      merged.slayerUpgrades.autoSwitchLoadout = Math.max(merged.slayerUpgrades.autoSwitchLoadout ?? 0, 1);
      delete merged.qolUpgrades.qol_auto_switch_loadout;
    }
    if ((merged.qolUpgrades.qol_blessing_slot ?? 0) >= 1) {
      merged.slayerUpgrades.sl_blessing_slot = Math.max(merged.slayerUpgrades.sl_blessing_slot ?? 0, 1);
      merged.slayerUpgrades.slayerBlessingSlot = Math.max(merged.slayerUpgrades.slayerBlessingSlot ?? 0, 1);
      delete merged.qolUpgrades.qol_blessing_slot;
    }
    const oldPhoenix = Math.min(2, Math.floor(Number(merged.qolUpgrades.qol_phoenix_ward) || 0));
    if (oldPhoenix > 0) {
      merged.slayerUpgrades.sl_phoenix_ward = Math.min(2, Math.max(merged.slayerUpgrades.sl_phoenix_ward ?? 0, oldPhoenix));
      merged.slayerUpgrades.slayerPhoenixWard = Math.min(2, Math.max(merged.slayerUpgrades.slayerPhoenixWard ?? 0, oldPhoenix));
      delete merged.qolUpgrades.qol_phoenix_ward;
    }
    const oldIncense = Math.floor(Number(merged.qolUpgrades.qol_blessing_eff) || 0);
    if (oldIncense > 0) {
      const nextPrayer = Math.min(4, Math.max(merged.slayerUpgrades.slayerPrayer ?? 0, 0) + oldIncense);
      merged.slayerUpgrades.sl_prayer_chalice = Math.min(4, Math.max(merged.slayerUpgrades.sl_prayer_chalice ?? 0, nextPrayer));
      merged.slayerUpgrades.slayerPrayer = nextPrayer;
      delete merged.qolUpgrades.qol_blessing_eff;
    }
  }
  // Migrate retired Hunting Trophies -> Gold and preserved 4 relics -> Gold Shop (qolUpgrades)
  if ((merged.huntingTrophies ?? 0) > 0) {
    merged.gold = (merged.gold ?? 0) + Math.min(25_000_000, Math.floor(merged.huntingTrophies * 150));
    merged.huntingTrophies = 0;
  }
  const PRESERVED_HUNTING_IDS = ['hunt_whistle', 'hunt_charm', 'hunt_snare', 'hunt_trophy'];
  const RETIRED_HUNTING_IDS = new Set([
    'hunt_frenzy',
    'hunt_event',
    'hunt_slayer_sigil',
    'hunt_preservation',
    'hunt_vitality',
    'hunt_prayer_beads',
    'hunt_crit_lens',
    'hunt_overdrive',
  ]);
  if (merged.huntingUpgrades && typeof merged.huntingUpgrades === 'object') {
    for (const hid of PRESERVED_HUNTING_IDS) {
      const rank = merged.huntingUpgrades[hid] ?? 0;
      if (rank > 0) {
        merged.qolUpgrades[hid] = Math.max(merged.qolUpgrades[hid] ?? 0, rank);
      }
    }
    merged.huntingUpgrades = {};
  }
  if (Array.isArray(merged.settings?.shopWishlist)) {
    const movedShopIds = new Set(['qol_auto_switch_loadout', 'qol_phoenix_ward', 'qol_blessing_slot', 'qol_blessing_eff']);
    merged.settings.shopWishlist = merged.settings.shopWishlist.filter(
      (id) => !RETIRED_HUNTING_IDS.has(id) && id !== 'qol_auto_quick_dash' && !movedShopIds.has(id),
    );
  }
  // Remove redundant legacy left-sidebar 'log' view and merged 'strength' view from pinned views
  if (Array.isArray(merged.pinnedViews)) {
    merged.pinnedViews = Array.from(
      new Set(
        merged.pinnedViews
          .filter((v) => v !== 'log')
          .map((v) => ((v as string) === 'strength' ? ('attack' as ViewId) : v)),
      ),
    );
  }
  if (merged.skillActionCounts && 'strength' in (merged.skillActionCounts as Record<string, number>)) {
    delete (merged.skillActionCounts as Record<string, number>).strength;
  }

  // Convert legacy Strength Master Mantles into Attack Master Mantles (idempotent)
  // and migrate 14 replaced unique weapon IDs into Unique Legs/Bodies (base, shiny_, eternal_).
  const CAPE_STRENGTH_MIGRATIONS: Array<[string, string]> = [
    ['cape_strength', 'cape_attack'],
    ['shiny_cape_strength', 'shiny_cape_attack'],
    ['eternal_cape_strength', 'eternal_cape_attack'],
  ];
  const UNIQUE_ARMOR_MIGRATIONS: Array<[string, string]> = LEGACY_UNIQUE_ITEM_REMAP.flatMap(([oldBase, newBase]) => [
    [oldBase, newBase] as [string, string],
    [`shiny_${oldBase}`, `shiny_${newBase}`] as [string, string],
    [`eternal_${oldBase}`, `eternal_${newBase}`] as [string, string],
  ]);
  for (const [oldId, newId] of [...CAPE_STRENGTH_MIGRATIONS, ...UNIQUE_ARMOR_MIGRATIONS]) {
    for (const bag of [merged.bank, merged.inventory, merged.lootBox]) {
      if (!bag) continue;
      const q = bag[oldId] ?? 0;
      if (q > 0) {
        bag[newId] = (bag[newId] ?? 0) + Math.floor(q);
      }
      delete bag[oldId];
    }
    for (const eq of merged.equipmentSets) {
      for (const slotKey of ['weapon', 'offhand', 'helm', 'body', 'legs', 'ring', 'ring2', 'amulet', 'cape'] as const) {
        if (eq[slotKey] === oldId) {
          const targetDef = ITEMS[newId];
          const fitsSlot =
            Boolean(targetDef) &&
            (targetDef.slot === slotKey || (slotKey === 'ring2' && targetDef.slot === 'ring'));
          if (fitsSlot) {
            eq[slotKey] = newId;
          } else {
            eq[slotKey] = null;
            if (targetDef) {
              merged.bank[newId] = (merged.bank[newId] ?? 0) + 1;
            }
          }
        }
      }
    }
    if ((merged.itemRefinement?.[oldId] ?? 0) > 0) {
      merged.itemRefinement[newId] = Math.max(merged.itemRefinement[newId] ?? 0, merged.itemRefinement[oldId]);
    }
    if (merged.itemRefinement) delete merged.itemRefinement[oldId];
    if (merged.lockedItems?.[oldId]) {
      merged.lockedItems[newId] = true;
    }
    if (merged.lockedItems) delete merged.lockedItems[oldId];
    if (Array.isArray(merged.discoveredItems) && merged.discoveredItems.includes(oldId)) {
      merged.discoveredItems = Array.from(new Set(merged.discoveredItems.map((id) => (id === oldId ? newId : id))));
    }
    if (Array.isArray(merged.bankPlaceholders) && merged.bankPlaceholders.includes(oldId)) {
      merged.bankPlaceholders = Array.from(new Set(merged.bankPlaceholders.map((id) => (id === oldId ? newId : id))));
    }
    if (Array.isArray(merged.bankTabs)) {
      for (const tab of merged.bankTabs) {
        if (Array.isArray(tab.itemIds) && tab.itemIds.includes(oldId)) {
          tab.itemIds = Array.from(new Set(tab.itemIds.map((id) => (id === oldId ? newId : id))));
        }
        if (Array.isArray(tab.itemOrder) && tab.itemOrder.includes(oldId)) {
          tab.itemOrder = Array.from(new Set(tab.itemOrder.map((id) => (id === oldId ? newId : id))));
        }
        if (Array.isArray(tab.excludedItemIds) && tab.excludedItemIds.includes(oldId)) {
          tab.excludedItemIds = Array.from(new Set(tab.excludedItemIds.map((id) => (id === oldId ? newId : id))));
        }
      }
    }
    if (merged.autoLootRules?.itemOverrides && oldId in merged.autoLootRules.itemOverrides) {
      if (!(newId in merged.autoLootRules.itemOverrides)) {
        merged.autoLootRules.itemOverrides[newId] = merged.autoLootRules.itemOverrides[oldId];
      }
      delete merged.autoLootRules.itemOverrides[oldId];
    }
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
  merged.combatDefenceSplitByStyle = {
    melee: parsed.combatDefenceSplitByStyle?.melee === 50 ? 50 : 25,
    ranged: parsed.combatDefenceSplitByStyle?.ranged === 50 ? 50 : 25,
    magic: parsed.combatDefenceSplitByStyle?.magic === 50 ? 50 : 25,
  };

  const bankRanks = merged.qolUpgrades?.qol_bank_slots ?? 0;
  merged.maxBankSlots = Math.max(merged.maxBankSlots ?? 160, 160 + bankRanks * 40);
  merged.metaTotalLevel = ALL_SKILL_IDS.reduce((sum, id) => sum + (merged.skills[id]?.level ?? 1), 0);
  merged.metaCombatLevel = computeCombatLevel({
    attack: merged.skills.attack.level,
    defence: merged.skills.defence.level,
    ranged: merged.skills.ranged.level,
    magic: merged.skills.magic.level,
    hitpoints: merged.skills.hitpoints.level,
    prayer: merged.skills.prayer.level,
  });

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
  merged.bountyStreak = safeNum(merged.bountyStreak, 0, 0);
  merged.sovereignSeals = safeNum(merged.sovereignSeals, 0, 0);
  merged.rebirthShards = safeNum(merged.rebirthShards, 0, 0);
  merged.rebirthCount = safeInt(merged.rebirthCount, 0, 0);
  merged.currentHp = safeNum(merged.currentHp, 100, 1);
  merged.prayerPoints = safeNum(merged.prayerPoints, 150, 0);
  merged.lastSavedAt = safeNum(merged.lastSavedAt, Date.now(), 0);
  merged.activeEquipmentSet = safeInt(merged.activeEquipmentSet, 0, 0, 3) as GameState['activeEquipmentSet'];
  merged.treasuryTithesThisRebirth = safeInt(merged.treasuryTithesThisRebirth, 0, 0);
  merged.treasuryFrenzyBuysThisRebirth = safeInt(merged.treasuryFrenzyBuysThisRebirth, 0, 0);
  if (!merged.treasuryBuysByOffer || typeof merged.treasuryBuysByOffer !== 'object') {
    merged.treasuryBuysByOffer = {};
  }
  if (!merged.merchantRerolls || typeof merged.merchantRerolls !== 'object') {
    merged.merchantRerolls = {};
  }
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
        raceId: isValidRaceId(p.raceId) ? p.raceId : null,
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
