import { ITEMS } from '../data/items';
import { createInitialContracts } from '../data/contracts';
import { DEFAULT_MODULAR_PORTRAIT_CONFIG } from '../data/modularPortrait';
import { DEFAULT_PAINTED_HERO_CONFIG } from '../data/paintedHero';
import { ALL_SKILL_IDS } from '../data/skills';
import { getMaxActivePrayers } from '../data/supportSystems';
import { createDefaultCombatXpTargets, sanitizeCombatXpTargets } from './combatEngine';
import { BONFIRE_MAX_DURATION_MS } from './modifiers';
import { createDefaultAutoLootRules } from './salvageEngine';
import type { CharacterAppearance, EquipmentLoadout, GameState, WorldTier } from '../types/game';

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
}

interface ThornkeepNativeBridge {
  isElectron: boolean;
  saveSlot: (slot: number, json: string) => Promise<{ ok: boolean; path?: string; error?: string }>;
  loadSlot: (slot: number) => Promise<{ ok: boolean; data: string | null; recoveredFromBackup?: boolean; error?: string }>;
  listSlots: () => Promise<SaveSlotSummary[]>;
  deleteSlot: (slot: number) => Promise<{ ok: boolean; error?: string }>;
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

export function createInitialState(slot = 1, characterName = 'Wanderer'): GameState {
  const skills = Object.fromEntries(ALL_SKILL_IDS.map((id) => [id, { xp: 0, level: 1 }])) as GameState['skills'];
  const now = Date.now();
  return {
    version: SAVE_VERSION,
    characterName,
    characterCreated: false,
    characterAppearance: defaultAppearance(),
    saveSlot: slot,
    createdAt: now,
    lastSavedAt: now,
    totalPlaytimeMs: 0,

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
    activePrayers: [],
    activeTask: null,
    activeCombat: null,
    slayerTask: null,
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

    agilityCourse: [null, null, null, null, null, null],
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
    ownedPets: [],
    activePetId: null,
    petBondXp: {},
    petTrinketId: null,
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
      showTooltips: true,
      showSkillProgressBars: true,
      enableToasts: true,
      enableRandomEvents: true,
      enableAdventureLog: true,
      soundEnabled: true,
      soundVolume: 0.35,
      musicEnabled: true,
      musicVolume: 0.28,
      minimizeToTray: false,
      nativeNotifications: true,
      autoSaveIntervalSec: 30,
      syncToolsAcrossLoadouts: true,
      compactMode: false,
      pickerHideSupersededNormal: true,
      pickerHideSupersededShiny: false,
      pickerHideUnusable: false,
      pickerSortMode: 'level',
      combatArenaMode: '3d',
      combatHeroDisplay: 'fighter',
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
    attunedWorldEventId: parsed.attunedWorldEventId ?? null,
    petBondXp: { ...(parsed.petBondXp ?? {}) },
    adventureLog: Array.isArray(parsed.adventureLog) ? parsed.adventureLog.slice(-400) : [],
    autoSpecialEnabled: parsed.autoSpecialEnabled ?? true,
    autoSwitchLoadoutEnabled: parsed.autoSwitchLoadoutEnabled ?? true,
    randomEventsClaimed: parsed.randomEventsClaimed ?? 0,
    loginStreak: parsed.loginStreak ?? 0,
    lastDailyClaimDay: parsed.lastDailyClaimDay ?? null,
    bank: { ...(parsed.bank ?? base.bank) },
    bankPlaceholders: Array.isArray(parsed.bankPlaceholders) ? parsed.bankPlaceholders : [],
    bankPlaceholdersEnabled: parsed.bankPlaceholdersEnabled ?? false,
    slotEmpowerLevels: { ...(parsed.slotEmpowerLevels ?? {}) },
    autoEquipBestGearEnabled: parsed.autoEquipBestGearEnabled ?? false,
    autoEquipSkillingGearEnabled: parsed.autoEquipSkillingGearEnabled ?? false,
    autoQuickDashEnabled: parsed.autoQuickDashEnabled ?? false,
    autoRestockPotionEnabled: parsed.autoRestockPotionEnabled ?? false,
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
    settings: {
      ...base.settings,
      ...(parsed.settings ?? {}),
      uiScale: Math.max(0.85, Math.min(1.8, Number(parsed.settings?.uiScale) || 1)),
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
      hideClaimedQuests: Boolean(parsed.settings?.hideClaimedQuests),
      hideCompletedChallenges: Boolean(parsed.settings?.hideCompletedChallenges),
      hideFoundUniques: Boolean(parsed.settings?.hideFoundUniques),
      hideUnlockedAchievements: Boolean(parsed.settings?.hideUnlockedAchievements),
      muteWhenMinimized: Boolean(parsed.settings?.muteWhenMinimized),
      hideOnboardingGuide: Boolean(parsed.settings?.hideOnboardingGuide),
      highReadability: Boolean(parsed.settings?.highReadability),
      loadoutPriorities: parsed.settings?.loadoutPriorities ? { ...parsed.settings.loadoutPriorities } : {},
      autoEquipExcludedSlots: Array.isArray(parsed.settings?.autoEquipExcludedSlots) ? parsed.settings.autoEquipExcludedSlots : [],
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
    },
    autoPlantEmptyEnabled: parsed.autoPlantEmptyEnabled ?? true,
    autoCompostEnabled: parsed.autoCompostEnabled ?? false,
    bonesOffered: Math.max(0, Number(parsed.bonesOffered) || 0),
    equippedEmberEchoes: Array.isArray(parsed.equippedEmberEchoes) ? parsed.equippedEmberEchoes : [],
    activeRebirthTrials: Array.isArray(parsed.activeRebirthTrials) ? parsed.activeRebirthTrials : [],
    claimedChallenges: Array.isArray(parsed.claimedChallenges) ? parsed.claimedChallenges : [],
    challengeStats: { ...(parsed.challengeStats ?? {}) },
    sovereignSeals: Math.max(0, Number(parsed.sovereignSeals) || 0),
    sovereignUpgrades: { ...(parsed.sovereignUpgrades ?? {}) },
    treasuryTithesThisRebirth: Math.max(0, Number(parsed.treasuryTithesThisRebirth) || 0),
    attunedBossId: parsed.attunedBossId ?? null,
    awakenedBossCharges: Math.max(0, Number(parsed.awakenedBossCharges) || 0),
    emberbornLureCharges: Math.max(0, Number(parsed.emberbornLureCharges) || 0),
    worldTier: Math.max(1, Math.min(5, Math.floor(Number(parsed.worldTier) || 1))) as WorldTier,
    lootCategoryRoutingEnabled: Boolean(parsed.lootCategoryRoutingEnabled),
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

  if (merged.contracts.length === 0) {
    merged.contracts = createInitialContracts(merged);
  }

  // Clear any legacy active task referencing removed skills
  if (merged.activeTask && !ALL_SKILL_IDS.includes(merged.activeTask.skillId)) {
    merged.activeTask = null;
  }
  const maxActivePrayers = getMaxActivePrayers(merged);
  if (Array.isArray(merged.activePrayers) && merged.activePrayers.length > maxActivePrayers) {
    merged.activePrayers = merged.activePrayers.slice(0, maxActivePrayers);
  }
  if (!Array.isArray(merged.agilityCourse) || merged.agilityCourse.length !== 6) {
    merged.agilityCourse = [null, null, null, null, null, null];
  }
  if (!Array.isArray(merged.cultivatingPlots) || merged.cultivatingPlots.length === 0) {
    merged.cultivatingPlots = base.cultivatingPlots;
  }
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

  return merged;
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
  for (let slot = 1; slot <= 3; slot++) {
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
        totalLevel: p.metaTotalLevel ?? 20,
        combatLevel: p.metaCombatLevel ?? 3,
        rebirthCount: p.rebirthCount ?? 0,
        gold: p.gold ?? 0,
      });
    } catch {
      out.push({ slot, exists: true });
    }
  }
  return out;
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
