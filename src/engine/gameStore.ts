import { create } from 'zustand';
import { ACTIONS_BY_ID } from '../data/actions';
import { AGILITY_TRIALS_BY_ID } from '../data/agilityTrials';
import { advanceContracts, createInitialContracts, rollContract } from '../data/contracts';
import { buildScaledDungeonEnemy, DUNGEONS_BY_ID, getWorldTierDef, MONSTERS, WORLD_BOSSES_BY_ID } from '../data/combat';
import { getDungeonFloorAffix } from '../data/progressionSystems';
import { rollRandomEvent } from '../data/randomEvents';
import {
  ACHIEVEMENTS,
  DEFAULT_STARTER_KIT,
  FACTIONS,
  factionRankFromRep,
  PETS,
  QUESTS,
  REBIRTH_TALENTS,
  rebirthTalentCost,
  SHOP_UPGRADES_BY_ID,
  upgradeCost,
} from '../data/realmSystems';
import {
  CHALLENGES,
  EMBER_ECHOES_BY_ID,
  getChallengeProgress,
  getMaxRefinementForRebirth,
  getUnlockedEchoSlots,
  REBIRTH_TRIALS_BY_ID,
} from '../data/rebirthMechanics';
import {
  getOrderedBankTabItemIds,
  itemMatchesBankRule,
  MAX_BANK_TABS,
  type BankTabPreset,
} from '../data/bankTabRules';
import { ITEMS, MAX_INVENTORY_SLOTS, toShinyId } from '../data/items';
import { sortItemEntries, sortRecordByMode } from '../data/itemSort';
import { SKILLS } from '../data/skills';
import { AGILITY_OBSTACLES, PRAYERS_BY_ID, SLAYER_SHOP, SOVEREIGN_SHOP } from '../data/supportSystems';
import type {
  AdventureLogEntry,
  AgilityStance,
  AutoFilterMode,
  AutoLootRules,
  BankTabRule,
  CharacterAppearance,
  ChestOpenResult,
  LootRouteCategory,
  WorldTier,
  CombatStyle,
  CombatXpSkill,
  EmberEchoId,
  EquipmentSetIndex,
  EquipmentSlot,
  FactionId,
  GameSettings,
  GameState,
  LootRouteMode,
  MeleeStance,
  NonCombatSkillId,
  OfflineReport,
  Rarity,
  RebirthTrialId,
  SkillId,
  SlayerTierDef,
  SortMode,
  ToastItem,
  ViewId,
} from '../types/game';
import {
  assignSlayerTask,
  autoSwitchEquipmentSetForEnemy,
  COMBAT_XP_OPTIONS_BY_STYLE,
  eatFood,
  EQUIPMENT_SET_META,
  getLoadoutCombatStyle,
  getMonsterVariantStats,
  hasAutoSwitchLoadout,
  isItemAllowedInSet,
  rollMonsterVariant,
  sanitizeCombatXpTargets,
  tickCombat,
  triggerCombatSpecial,
} from './combatEngine';
import { computeModifiers } from './modifiers';
import { simulateOfflineProgress } from './offlineEngine';
import { canRebirth, executeRebirth } from './rebirthEngine';
import { isSalvageableItem, previewAutoRulesOnBank } from './salvageEngine';
import {
  createInitialState,
  deleteSaveSlot,
  importSaveString,
  listSaveSlots,
  loadGameState,
  saveGameState,
  type SaveSlotSummary,
} from './saveManager';
import {
  addItemOrAutoOpenChest,
  addItemToBank,
  addItemToInventory,
  addSkillXp,
  autoEquipBestTools,
  autoEquipMatchingPet,
  consumeItemFromBank,
  consumeOwnedItem,
  createEmptyTickEvents,
  getOwnedQty,
  harvestPlotInternal,
  refreshMetaLevels,
  resolveAgilityTrialRun,
  rollChestLoot,
  salvageItemInState,
  tickSkillTask,
  type TickEvents,
} from './skillEngine';
import { soundEngine } from './soundEngine';

export { autoEquipMatchingPet } from './skillEngine';

let toastSeq = 1;
const toastTimers = new Map<number, ReturnType<typeof setTimeout>>();
let logSeq = 1;

function inferLogCategory(title: string): AdventureLogEntry['category'] {
  const t = title.toLowerCase();
  if (t.includes('drop') || t.includes('shiny') || t.includes('eternal') || t.includes('opened') || t.includes('chest') || t.includes('goblin') || t.includes('lucky find') || t.includes('jackpot') || t.includes('pet')) return 'drop';
  if (t.includes('fell') || t.includes('slayer') || t.includes('boss') || t.includes('floor') || t.includes('dungeon') || t.includes('caught') || t.includes('trap')) return 'combat';
  if (t.includes('event:') || t.includes('claimed:') || t.includes('daily') || t.includes('frenzy') || t.includes('shrine') || t.includes('quest') || t.includes('rebirth') || t.includes('achievement') || t.includes('level') || t.includes('oath') || t.includes('sworn')) return 'event';
  return 'skilling';
}
let tickInterval: ReturnType<typeof setInterval> | null = null;
let lastTickWallMs = Date.now();
let lastSaveWallMs = Date.now();
let lastTrayUpdateMs = 0;
let lastRandomEventCheckMs = Date.now();
let lastRandomEventEndedMs = 0;
let lastIdleTickMs = 0;
let isTickRunning = false;
let saveInFlight: Promise<void> | null = null;
let saveQueued = false;

function cloneTickState(s: GameState): GameState {
  const skills: GameState['skills'] = { ...s.skills };
  for (const k of Object.keys(skills) as SkillId[]) {
    skills[k] = { ...skills[k] };
  }
  return {
    ...s,
    skills,
    inventory: { ...s.inventory },
    lootBox: { ...s.lootBox },
    bank: { ...s.bank },
    activePotionCharges: { ...s.activePotionCharges },
    activeTask: s.activeTask ? { ...s.activeTask } : null,
    activeCombat: s.activeCombat ? { ...s.activeCombat, recentLogs: [...s.activeCombat.recentLogs] } : null,
    slayerTask: s.slayerTask ? { ...s.slayerTask } : null,
    monsterKills: { ...s.monsterKills },
    bossKills: { ...s.bossKills },
    bossFirstCleared: { ...s.bossFirstCleared },
    dungeonCheckpoints: { ...s.dungeonCheckpoints },
    dungeonBestFloors: { ...s.dungeonBestFloors },
    dungeonClaimedMilestones: { ...s.dungeonClaimedMilestones },
    miningOreHp: { ...s.miningOreHp },
    miningOreRespawnMs: { ...s.miningOreRespawnMs },
    cultivatingPlots: s.cultivatingPlots.map((p) => ({ ...p })),
    factionRep: { ...s.factionRep },
    challengeStats: { ...(s.challengeStats ?? {}) },
    ownedPets: [...s.ownedPets],
    discoveredItems: [...s.discoveredItems],
    unlockedAchievements: [...s.unlockedAchievements],
    adventureLog: s.adventureLog ? [...s.adventureLog] : [],
    contracts: s.contracts ? s.contracts.map((c) => ({ ...c })) : [],
    autoLootRules: {
      ...s.autoLootRules,
      gearByRarity: { ...s.autoLootRules.gearByRarity },
      itemOverrides: { ...s.autoLootRules.itemOverrides },
    },
  };
}

function autoBuryExistingBones(state: GameState, mods: ReturnType<typeof computeModifiers>): { bones: number; prayer: number } {
  if (!state.autoBuryBonesEnabled || (state.qolUpgrades.qol_auto_bury ?? 0) < 1) return { bones: 0, prayer: 0 };
  let totalBones = 0;
  let totalPrayer = 0;
  const containers: Array<Record<string, number>> = [state.lootBox, state.inventory, state.bank];
  for (const bag of containers) {
    for (const id of Object.keys(bag)) {
      const it = ITEMS[id];
      if (!it || it.kind !== 'bone' || !it.prayerRestore) continue;
      if (bag === state.bank && state.lockedItems?.[id]) continue;
      const qty = Math.floor(bag[id] ?? 0);
      if (qty <= 0) continue;
      delete bag[id];
      const restore = Math.ceil(it.prayerRestore * 1.5 * 1.3) * qty;
      state.prayerPoints = Math.min(mods.maxPrayer, state.prayerPoints + restore);
      addSkillXp(state, 'prayer', Math.floor(it.prayerRestore * 7.5 * qty * mods.skillXpMult('prayer')));
      totalBones += qty;
      totalPrayer += restore;
    }
  }
  return { bones: totalBones, prayer: totalPrayer };
}

export function autoSwitchMatchingFaction(
  state: GameState,
  opts: { skillId?: SkillId; isCombat?: boolean; isBoss?: boolean },
): FactionId | null {
  if ((state.qolUpgrades.qol_auto_faction ?? 0) < 1 || !state.autoFactionEnabled) return null;
  let target: FactionId = 'valen';
  if (opts.isBoss || opts.isCombat) {
    target = state.combatStyle === 'magic' ? 'nyx' : 'ignis';
  } else if (opts.skillId) {
    if (opts.skillId === 'woodcutting' || opts.skillId === 'fishing' || opts.skillId === 'hunting' || opts.skillId === 'cultivating') {
      target = 'thorne';
    } else if (opts.skillId === 'firemaking' || opts.skillId === 'alchemy' || opts.skillId === 'agility') {
      target = 'nyx';
    } else {
      target = 'valen'; // mining, smithing, crafting, cooking, fletching, thieving
    }
  }
  if (state.swornFaction === target) return null;
  state.swornFaction = target;
  return target;
}

function syncMusicMood(state: GameState): void {
  const c = state.activeCombat;
  if (!c) {
    soundEngine.setMusicMood('explore');
  } else if (c.mode === 'boss' || (c.mode === 'dungeon' && (c.dungeonFloor ?? 0) % 10 === 0)) {
    soundEngine.setMusicMood('boss');
  } else {
    soundEngine.setMusicMood('combat');
  }
}

function checkAchievements(state: GameState, ev: TickEvents): void {
  const bestDg = Math.max(0, ...Object.values(state.dungeonBestFloors));
  const stats: Record<string, number> = {
    totalKills: state.totalKills,
    totalActionsCompleted: state.totalActionsCompleted,
    totalFarmHarvests: state.totalFarmHarvests,
    totalChestsOpened: state.totalChestsOpened,
    totalGoldEarned: state.totalGoldEarned,
    ownedPetsCount: state.ownedPets.length,
    discoveredItemsCount: state.discoveredItems.length,
    totalLevel: state.metaTotalLevel,
    bestDungeonFloor: bestDg,
    rebirthCount: state.rebirthCount,
  };
  for (const ach of ACHIEVEMENTS) {
    if (state.unlockedAchievements.includes(ach.id)) continue;
    if ((stats[ach.statKey] ?? 0) >= ach.target) {
      state.unlockedAchievements.push(ach.id);
      ev.sounds.push('levelup');
      ev.notifications.push({
        title: `Achievement: ${ach.title}`,
        body: `Reward: ${ach.bonusLabel}`,
        tone: 'gold',
        spriteKey: 'sys_factions',
      });
    }
  }
}

export interface GameStore {
  state: GameState;
  view: ViewId;
  hydrated: boolean;
  lastSavedAtUi: number;
  offlineReport: OfflineReport | null;
  chestResult: ChestOpenResult | null;
  toasts: ToastItem[];
  saveSlots: SaveSlotSummary[];
  showSaveModal: boolean;
  showCharacterEditor: boolean;
  showAutoLootModal: boolean;

  setView: (view: ViewId) => void;
  setShowSaveModal: (open: boolean) => void;
  setShowCharacterEditor: (open: boolean) => void;
  setShowAutoLootModal: (open: boolean) => void;
  dismissOfflineReport: () => void;
  dismissChestResult: () => void;
  dismissToast: (id: number) => void;
  pushToast: (title: string, body?: string, tone?: ToastItem['tone'], spriteKey?: string) => void;
  clearAdventureLog: () => void;

  // Character Creator
  completeCharacterCreation: (name: string, appearance: CharacterAppearance, applyStarterKit: boolean) => void;
  updateCharacterAppearance: (name: string, appearance: CharacterAppearance) => void;

  initGame: () => Promise<void>;
  startLoop: () => void;
  stopLoop: () => void;
  saveNow: () => Promise<void>;
  switchSaveSlot: (slot: number) => Promise<void>;
  resetSlot: (slot: number) => Promise<void>;
  importSave: (b64: string) => Promise<boolean>;
  updateSettings: (partial: Partial<GameSettings>) => void;

  // Skilling
  startSkillAction: (skillId: NonCombatSkillId, actionId: string) => void;
  toggleSecondaryTree: (actionId: string) => void;
  stopActivity: () => void;

  // Cultivating
  plantSeed: (plotId: string, seedId: string, applyCompost?: boolean) => void;
  harvestPlot: (plotId: string) => void;
  harvestAllPlots: () => void;
  unlockPlot: (plotId: string) => void;
  toggleAutoReplant: () => void;

  // Combat
  startZoneCombat: (zoneId: string, monsterId: string) => void;
  startDungeon: (dungeonId: string, startFloor?: number) => void;
  startWorldBoss: (bossId: string) => void;
  setCombatStyle: (style: CombatStyle) => void;
  setMeleeStance: (stance: MeleeStance) => void;
  toggleCombatXpSkill: (skillId: CombatXpSkill) => void;
  toggleAutoEat: () => void;
  toggleAutoSpecial: () => void;
  triggerSpecialAttack: () => void;
  manualEat: () => void;
  equipFood: (itemId: string) => void;
  togglePrayer: (prayerId: string) => void;
  buryBones: (itemId: string, qty: number) => void;
  setDungeonAutoExit: (dungeonId: string, floor: number) => void;
  toggleDungeonHardcore: (dungeonId: string) => void;
  takeSlayerTask: (tier: SlayerTierDef['id']) => void;
  buySlayerItem: (shopId: string, qty?: number) => void;
  buySovereignItem: (shopId: string, qty?: number) => void;
  setAttunedBoss: (bossId: string | null) => void;
  setWorldTier: (tier: WorldTier) => void;
  toggleAutoSlayer: () => void;
  toggleAutoSwitchLoadout: () => void;

  // Bank, Equipment & Forge
  equipItem: (itemId: string, targetSlot?: EquipmentSlot, setIdx?: EquipmentSetIndex) => void;
  unequipSlot: (slot: EquipmentSlot, setIdx?: EquipmentSetIndex) => void;
  setEquipmentSet: (idx: EquipmentSetIndex) => void;
  toggleLockItem: (itemId: string) => void;
  sellItem: (itemId: string, qty: number) => void;
  sellInventoryItem: (itemId: string, qty: number) => void;
  sellAllUnlockedTrash: () => void;
  salvageItem: (itemId: string, qty: number, source?: 'bank' | 'inventory' | 'loot_box') => void;
  salvageAllUnlockedSpareGear: () => void;
  salvageLootBoxGear: () => void;
  updateAutoLootRules: (partial: Partial<AutoLootRules>) => void;
  setAutoLootRarityMode: (rarity: Rarity, mode: AutoFilterMode) => void;
  setAutoLootItemOverride: (itemId: string, mode: AutoFilterMode | null) => void;
  applyAutoLootRulesToBank: () => void;
  openChest: (chestId: string, qty: number) => void;
  toggleAutoOpenChests: () => void;
  toggleAutoBuryBones: () => void;
  toggleAutoBankSkilling: () => void;
  toggleAutoFaction: () => void;
  toggleBankPlaceholders: () => void;
  clearBankPlaceholder: (itemId: string) => void;
  clearAllBankPlaceholders: () => void;
  togglePinView: (viewId: ViewId) => void;
  claimRandomEvent: () => void;
  dismissRandomEvent: () => void;
  claimDailyTribute: () => void;
  refineItem: (itemId: string, steps?: number) => void;

  // Inventory & Loot Box (32 stackable slots + Monster Loot Box)
  depositInventoryAll: () => void;
  moveInventoryToBank: (itemId: string, qty?: number) => void;
  moveBankToInventory: (itemId: string, qty?: number) => void;
  sortBank: (mode: SortMode, tabId?: string | null) => void;
  sortInventory: (mode: SortMode) => void;
  createBankTab: (name: string, rules?: BankTabRule[]) => string | null;
  renameBankTab: (tabId: string, name: string) => void;
  deleteBankTab: (tabId: string) => void;
  reorderBankTabs: (fromTabId: string, toTabId: string) => void;
  reorderBankItem: (fromItemId: string, toItemId: string, tabId: string | null) => void;
  setBankTabRules: (tabId: string, rules: BankTabRule[]) => void;
  applyBankTabPresets: (presets: BankTabPreset[]) => string | null;
  assignItemToBankTab: (itemId: string, tabId: string | null) => void;
  lootItemFromBox: (itemId: string) => void;
  lootAllFromBox: (dest?: 'inventory' | 'bank') => void;
  clearLootBox: () => void;
  setLootRouteMode: (mode: LootRouteMode) => void;
  setLootCategoryRouting: (enabled: boolean, category?: LootRouteCategory, mode?: LootRouteMode) => void;
  applyLootRoutePreset: (preset: 'mats_bank_gear_box' | 'all_box' | 'all_bank') => void;

  // Support (Shadow Trials Agility rework)
  buildAgilityObstacle: (slotIndex: number, obstacleId: string) => void;
  clearAgilitySlot: (slotIndex: number) => void;
  setAgilityTrial: (trialId: string) => void;
  setAgilityStance: (stance: AgilityStance) => void;
  agilityQuickDash: () => void;

  // Realm Systems
  buyShopUpgrade: (upgradeId: string) => void;
  swearFaction: (factionId: FactionId) => void;
  completeFactionBounty: (factionId: FactionId, bountyId: string) => void;
  setActivePet: (petId: string | null) => void;
  setSecondaryPet: (petId: string | null) => void;
  setAttunedWorldEvent: (eventId: string | null) => void;
  toggleAutoEquipPet: () => void;
  claimQuest: (questId: string) => void;
  claimChallenge: (challengeId: string) => void;
  claimAllReadyChallenges: () => void;
  toggleEmberEcho: (echoId: EmberEchoId) => void;
  toggleRebirthTrial: (trialId: RebirthTrialId) => void;
  buyAutoClaimRandomEvents: () => void;
  toggleAutoClaimRandomEvents: () => void;
  buyAutoEquipBestTool: () => void;
  toggleAutoEquipBestTool: () => void;
  infuseItemToEmberforged: (itemId: string) => void;
  claimSkillingPieceWithThreads: (itemId: string) => void;
  claimContract: (contractId: string) => void;
  performRebirth: () => void;
  buyRebirthTalent: (talentId: string) => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  state: createInitialState(1, 'Kaelen'),
  view: 'home',
  hydrated: false,
  lastSavedAtUi: Date.now(),
  offlineReport: null,
  chestResult: null,
  toasts: [],
  saveSlots: [],
  showSaveModal: false,
  showCharacterEditor: false,
  showAutoLootModal: false,

  setView: (view) => set({ view }),
  setShowSaveModal: (open) => {
    set({ showSaveModal: open });
    if (open) {
      void listSaveSlots().then((slots) => set({ saveSlots: slots }));
    }
  },
  setShowCharacterEditor: (open) => set({ showCharacterEditor: open }),
  setShowAutoLootModal: (open) => set({ showAutoLootModal: open }),
  dismissOfflineReport: () => set({ offlineReport: null }),
  dismissChestResult: () => set({ chestResult: null }),
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  pushToast: (title, body, tone = 'info', spriteKey) => {
    const curState = get().state;
    const now = Date.now();
    // Always record meaningful events/drops in Adventure Log when enabled
    if (curState.settings.enableAdventureLog !== false) {
      const entry: AdventureLogEntry = {
        id: logSeq++,
        atMs: now,
        category: inferLogCategory(title),
        title,
        body,
        tone,
        spriteKey,
      };
      set((s) => ({
        state: {
          ...s.state,
          adventureLog: [...(s.state.adventureLog ?? []), entry].slice(-400),
        },
      }));
    }
    if (curState.settings.enableToasts === false) return;
    // Coalesce identical active toasts into a single pill with ×N counter
    const existing = get().toasts.find((t) => t.title === title && (t.body ?? '') === (body ?? ''));
    if (existing) {
      const nextCount = (existing.count ?? 1) + 1;
      set((s) => ({
        toasts: s.toasts.map((t) => (t.id === existing.id ? { ...t, count: nextCount, createdAt: now } : t)),
      }));
      const prevTimer = toastTimers.get(existing.id);
      if (prevTimer) clearTimeout(prevTimer);
      toastTimers.set(
        existing.id,
        setTimeout(() => {
          toastTimers.delete(existing.id);
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== existing.id) }));
        }, 3800),
      );
      return;
    }
    const id = toastSeq++;
    const toast: ToastItem = { id, title, body, tone, spriteKey, count: 1, createdAt: now };
    set((s) => ({ toasts: [toast, ...s.toasts].slice(0, 4) }));
    toastTimers.set(
      id,
      setTimeout(() => {
        toastTimers.delete(id);
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
      }, 3800),
    );
  },

  clearAdventureLog: () => {
    const state = structuredClone(get().state);
    state.adventureLog = [];
    set({ state });
  },

  // ============ CHARACTER CREATOR ============
  completeCharacterCreation: (name, appearance, applyStarterKit) => {
    const state = structuredClone(get().state);
    const trimmed = name.trim().slice(0, 24) || 'Wanderer';
    state.characterName = trimmed;
    state.characterAppearance = { ...appearance };
    state.characterCreated = true;

    if (applyStarterKit) {
      state.gold = DEFAULT_STARTER_KIT.gold;
      state.totalGoldEarned = Math.max(state.totalGoldEarned, DEFAULT_STARTER_KIT.gold);
      state.bank = {};
      for (const it of DEFAULT_STARTER_KIT.items) {
        addItemToBank(state, it.itemId, it.qty);
      }
      const eq = state.equipmentSets[0];
      eq.weapon = DEFAULT_STARTER_KIT.weapon;
      eq.offhand = null;
      eq.body = null;
      eq.helm = null;
      eq.legs = null;
      state.combatStyle = getLoadoutCombatStyle(eq);
      if ((state.bank.food_trout ?? 0) > 0) state.equippedFoodId = 'food_trout';
    }

    refreshMetaLevels(state);
    if (!state.contracts || state.contracts.length === 0) {
      state.contracts = createInitialContracts(state);
    }
    soundEngine.unlockAudio();
    soundEngine.play('levelup');
    set({ state, showCharacterEditor: false });
    void saveGameState(state);
    get().pushToast(`Welcome, ${trimmed}!`, 'Your journey across Thornkeep begins. Open Gameplay Guide anytime!', 'gold');
  },

  updateCharacterAppearance: (name, appearance) => {
    const state = structuredClone(get().state);
    state.characterName = name.trim().slice(0, 24) || state.characterName;
    // Keep original origin locked after initial creation so players can't swap starter perks/kits
    state.characterAppearance = {
      ...appearance,
      origin: state.characterAppearance.origin,
    };
    soundEngine.play('loot');
    set({ state, showCharacterEditor: false });
    void saveGameState(state);
    get().pushToast('Appearance Updated', state.characterName, 'emerald');
  },

  initGame: async () => {
    const loaded = await loadGameState(1);
    const state = loaded ?? createInitialState(1, 'Kaelen');
    refreshMetaLevels(state);
    soundEngine.setConfig(
      state.settings.soundEnabled,
      state.settings.soundVolume,
      state.settings.musicEnabled,
      state.settings.musicVolume,
    );
    syncMusicMood(state);
    window.thornkeepNative?.setMinimizeToTray(state.settings.minimizeToTray);

    let offlineReport: OfflineReport | null = null;
    if (loaded && loaded.characterCreated) {
      const elapsed = Date.now() - loaded.lastSavedAt;
      offlineReport = simulateOfflineProgress(state, elapsed, Date.now());
      refreshMetaLevels(state);
    }

    const slots = await listSaveSlots();
    set({ state, hydrated: true, offlineReport, saveSlots: slots, lastSavedAtUi: Date.now() });
    get().startLoop();

    if (window.thornkeepNative) {
      window.thornkeepNative.onRequestSave(() => {
        void get().saveNow().finally(() => {
          window.thornkeepNative?.notifySaveComplete?.();
        });
      });
    }
  },

  startLoop: () => {
    if (tickInterval) clearInterval(tickInterval);
    lastTickWallMs = Date.now();
    lastSaveWallMs = Date.now();

    tickInterval = setInterval(() => {
      if (isTickRunning) return;
      isTickRunning = true;
      try {
        const now = Date.now();
        const rawDt = now - lastTickWallMs;
        lastTickWallMs = now;
        if (rawDt <= 0) return;

        const store = get();
        if (!store.state.characterCreated) return;

        // Throttle completely idle ticks to 1 Hz to save CPU & React renders
        const cur = store.state;
        const hasGrowingPlot = cur.cultivatingPlots.some((p) => p.unlocked && p.seedId && !p.ready);
        const isIdle =
          !cur.activeTask &&
          !cur.activeCombat &&
          !hasGrowingPlot &&
          cur.bonfireRemainingMs <= 0 &&
          cur.frenzyRemainingMs <= 0 &&
          !cur.activeBlessing &&
          cur.agilityDashCooldownMs <= 0 &&
          !cur.activeRandomEvent;
        if (isIdle && now - lastIdleTickMs < 1000) return;
        lastIdleTickMs = now;

        const state = cloneTickState(cur);
        const ev = createEmptyTickEvents();

        const clampedDt = Math.min(rawDt, 4_000);
        const steps = clampedDt > 1500 ? Math.min(4, Math.ceil(clampedDt / 1000)) : 1;
        const dtPerStep = clampedDt / steps;
        const mods = computeModifiers(state, now);

        for (let i = 0; i < steps; i++) {
          tickSkillTask(state, dtPerStep, mods, ev, Math.random);
          if (state.activeCombat) {
            tickCombat(state, dtPerStep, mods, ev, Math.random);
          }
          state.totalPlaytimeMs += dtPerStep;
          state.totalTimePlayedRebirthMs += dtPerStep;
        }

        checkAchievements(state, ev);
        refreshMetaLevels(state);
        syncMusicMood(state);

        // Periodic interactive Random Events (~every 4-6 mins while active — much calmer cadence!)
        if (state.activeRandomEvent && now >= state.activeRandomEvent.expiresAtMs) {
          state.activeRandomEvent = null;
          lastRandomEventEndedMs = now;
        }
        if (
          state.settings.enableRandomEvents !== false &&
          !state.activeRandomEvent &&
          (state.activeTask || state.activeCombat) &&
          now - lastRandomEventEndedMs > 180_000 &&
          now - lastRandomEventCheckMs > 60_000
        ) {
          lastRandomEventCheckMs = now;
          if (Math.random() < 0.22) {
            const evObj = rollRandomEvent(state, now);
            const autoClaim =
              state.rebirthCount >= 1 &&
              Boolean(state.autoClaimRandomEventsUnlocked) &&
              state.autoClaimRandomEventsEnabled !== false;
            if (autoClaim) {
              state.randomEventsClaimed = (state.randomEventsClaimed ?? 0) + 1;
              lastRandomEventEndedMs = now;
              const bonusMult = 1.15;
              if (evObj.gold) {
                const g = Math.floor(evObj.gold * bonusMult);
                state.gold += g;
                state.totalGoldEarned += g;
                ev.goldGained += g;
              }
              if (evObj.slayerCoins) state.slayerCoins += evObj.slayerCoins;
              if (evObj.trophies) state.huntingTrophies += evObj.trophies;
              if (evObj.itemId) {
                addItemOrAutoOpenChest(state, evObj.itemId, evObj.itemQty ?? 1, mods, Math.random, ev, 'bank');
              }
              if (evObj.frenzyCharge && state.frenzyRemainingMs <= 0) {
                const fc = Math.max(1, Math.round(evObj.frenzyCharge * 0.7 * bonusMult));
                state.surgeCharge = Math.min(100, (state.surgeCharge ?? 0) + fc);
                if (state.surgeCharge >= 100) {
                  state.surgeCharge = 0;
                  state.frenzyRemainingMs = mods.frenzyDurationMs;
                  ev.notifications.push({
                    title: '⚡ GOLDEN FRENZY!',
                    body: `${Math.round(mods.frenzyDurationMs / 1000)}s: +100% Speed, +50% Double, +35% XP, +30% DMG & 1.45× Emberforged!`,
                    tone: 'gold',
                    spriteKey: 'skill_firemaking',
                  });
                }
              }
              ev.logEntries.push({
                category: 'event',
                title: `✦ Auto-Claimed: ${evObj.title}`,
                body: `${evObj.rewardLabel} (+15% Herald bonus)`,
                tone: evObj.tone,
                spriteKey: evObj.spriteKey,
              });
            } else {
              state.activeRandomEvent = evObj;
              ev.sounds.push('pet');
              ev.notifications.push({
                title: `🎲 Event: ${evObj.title}!`,
                body: `Click the glowing banner at the bottom to claim ${evObj.rewardLabel}!`,
                tone: evObj.tone,
                spriteKey: evObj.spriteKey,
              });
            }
          }
        }

        for (const sfx of ev.sounds.slice(0, 2)) soundEngine.play(sfx);

        // Flush continuous Adventure Feed entries (kills, drops, collection log — no toast spam!)
        const logEnabled = state.settings.enableAdventureLog !== false;
        if (logEnabled && ev.logEntries.length > 0) {
          for (const le of ev.logEntries) {
            state.adventureLog.push({
              id: logSeq++,
              atMs: now,
              category: le.category,
              title: le.title,
              body: le.body,
              tone: le.tone,
              spriteKey: le.spriteKey,
            });
          }
        }

        if (
          state.autoEquipBestToolUnlocked &&
          state.autoEquipBestToolEnabled !== false &&
          (ev.levelsGained.length > 0 ||
            Object.keys(ev.itemsGained).some((id) => id.includes('tool_pick_') || id.includes('tool_axe_') || id.includes('tool_rod_')))
        ) {
          const swapped = autoEquipBestTools(state);
          if (swapped.length > 0) {
            ev.logEntries.push({
              category: 'event',
              title: '🔧 Auto-Equipped Best Tool',
              body: swapped.join(', '),
              tone: 'emerald',
            });
          }
        }

        // Batch notifications ONCE into Adventure Log + Toast queue (eliminates combat kill freezes!)
        const newToasts: ToastItem[] = [];
        if (ev.notifications.length > 0) {
          const toastsEnabled = state.settings.enableToasts !== false;
          for (const n of ev.notifications) {
            if (logEnabled) {
              state.adventureLog.push({
                id: logSeq++,
                atMs: now,
                category: inferLogCategory(n.title),
                title: n.title,
                body: n.body,
                tone: n.tone,
                spriteKey: n.spriteKey,
              });
            }
            if (toastsEnabled) {
              newToasts.push({ id: toastSeq++, title: n.title, body: n.body, tone: n.tone, spriteKey: n.spriteKey, createdAt: now });
            }
            if (
              state.settings.nativeNotifications &&
              window.thornkeepNative &&
              (n.tone === 'violet' || n.tone === 'gold') &&
              document.hidden
            ) {
              void window.thornkeepNative.notifyNative(n.title, n.body ?? '');
            }
          }
        }
        if (state.adventureLog.length > 400) {
          state.adventureLog = state.adventureLog.slice(-400);
        }

        if (newToasts.length > 0) {
          const toastIds = new Set(newToasts.map((t) => t.id));
          set((s) => ({
            state,
            toasts: [...newToasts.slice().reverse(), ...s.toasts].slice(0, 5),
          }));
          setTimeout(() => {
            set((s) => ({ toasts: s.toasts.filter((t) => !toastIds.has(t.id)) }));
          }, 4500);
        } else {
          set({ state });
        }

        if (window.thornkeepNative && now - lastTrayUpdateMs > 3000) {
          lastTrayUpdateMs = now;
          let tip = `Thornkeep — Lv ${state.metaTotalLevel}`;
          if (state.activeTask) {
            tip = `Thornkeep — ${SKILLS[state.activeTask.skillId].name} Lv ${state.skills[state.activeTask.skillId].level}`;
          } else if (state.activeCombat) {
            const mName = MONSTERS[state.activeCombat.monsterId]?.name ?? 'Dungeon';
            tip = `Thornkeep — Fighting ${mName} (HP ${state.currentHp})`;
          }
          void window.thornkeepNative.updateTrayStatus(tip);
        }

        if (now - lastSaveWallMs >= state.settings.autoSaveIntervalSec * 1000) {
          lastSaveWallMs = now;
          void store.saveNow();
        }
      } finally {
        isTickRunning = false;
      }
    }, 100);
  },

  stopLoop: () => {
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
  },

  saveNow: async () => {
    if (saveInFlight) {
      saveQueued = true;
      await saveInFlight;
      return;
    }
    saveInFlight = (async () => {
      do {
        saveQueued = false;
        const snapshot = get().state;
        const res = await saveGameState(snapshot);
        if (res.ok) {
          set({ lastSavedAtUi: res.savedAt ?? Date.now() });
        } else {
          get().pushToast('Save Failed', res.error, 'crimson');
        }
      } while (saveQueued);
    })();
    try {
      await saveInFlight;
    } finally {
      saveInFlight = null;
    }
  },

  switchSaveSlot: async (slot) => {
    await get().saveNow();
    const loaded = await loadGameState(slot);
    const state = loaded ?? createInitialState(slot, `Warden #${slot}`);
    refreshMetaLevels(state);
    syncMusicMood(state);
    const offlineReport =
      loaded && loaded.characterCreated ? simulateOfflineProgress(state, Date.now() - loaded.lastSavedAt, Date.now()) : null;
    const slots = await listSaveSlots();
    set({ state, offlineReport, saveSlots: slots, showSaveModal: false });
    get().pushToast(`Loaded Slot ${slot}`, state.characterName, 'emerald');
  },

  resetSlot: async (slot) => {
    await deleteSaveSlot(slot);
    if (get().state.saveSlot === slot) {
      const fresh = createInitialState(slot, 'Kaelen');
      await saveGameState(fresh);
      set({ state: fresh, offlineReport: null, showSaveModal: false });
    }
    const slots = await listSaveSlots();
    set({ saveSlots: slots });
    get().pushToast(`Slot ${slot} Reset`, 'Create your new hero.', 'info');
  },

  importSave: async (b64) => {
    try {
      const curSlot = get().state.saveSlot;
      const imported = importSaveString(b64, curSlot);
      await saveGameState(imported);
      refreshMetaLevels(imported);
      set({ state: imported, showSaveModal: false });
      get().pushToast('Save Imported', imported.characterName, 'emerald');
      return true;
    } catch {
      get().pushToast('Invalid Save String', 'Could not decode backup data.', 'crimson');
      return false;
    }
  },

  updateSettings: (partial) => {
    const state = structuredClone(get().state);
    state.settings = { ...state.settings, ...partial };
    soundEngine.setConfig(
      state.settings.soundEnabled,
      state.settings.soundVolume,
      state.settings.musicEnabled,
      state.settings.musicVolume,
    );
    window.thornkeepNative?.setMinimizeToTray(state.settings.minimizeToTray);
    set({ state });
    void saveGameState(state);
  },

  // ============ SKILLING ============
  startSkillAction: (skillId, actionId) => {
    const state = structuredClone(get().state);
    if (skillId === 'woodcutting' && state.activeTask?.skillId === 'woodcutting' && state.activeTask.actionId === actionId) {
      state.activeTask = null;
      set({ state });
      return;
    }
    state.activeCombat = null;
    state.activeTask = {
      skillId,
      actionId,
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    let switchedToSkilling = false;
    const unlockedSets = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
    if (
      hasAutoSwitchLoadout(state) &&
      state.autoSwitchLoadoutEnabled !== false &&
      unlockedSets >= 5 &&
      state.activeEquipmentSet !== 4 &&
      Object.values(state.equipmentSets[4]).some(Boolean)
    ) {
      state.activeEquipmentSet = 4;
      switchedToSkilling = true;
    }
    const petName = autoEquipMatchingPet(state, { skillId });
    const switchedFaction = autoSwitchMatchingFaction(state, { skillId });
    syncMusicMood(state);
    set({ state });
    if (switchedToSkilling) get().pushToast('Switched to Set #5 (Skilling)', `Ready for ${SKILLS[skillId].name}.`, 'emerald');
    if (petName) get().pushToast(`Auto-Equipped: ${petName}`, `Matched ${SKILLS[skillId].name}.`, 'violet');
    if (switchedFaction) get().pushToast(`Oath Switched: ${FACTIONS[switchedFaction].name}`, `Matched ${SKILLS[skillId].name}.`, 'gold', 'sys_factions');
  },

  toggleSecondaryTree: (actionId) => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_dual_wc ?? 0) < 1) {
      get().pushToast('Multi-Tree Axe Required', 'Purchase in the QoL Shop to chop 2 trees at once.', 'gold');
      return;
    }
    if (!state.activeTask || state.activeTask.skillId !== 'woodcutting') {
      state.activeTask = {
        skillId: 'woodcutting',
        actionId,
        progressMs: 0,
        startedAt: Date.now(),
        xpGainedSession: 0,
        itemsGainedSession: 0,
      };
    } else if (state.activeTask.secondaryActionId === actionId) {
      state.activeTask.secondaryActionId = undefined;
      state.activeTask.secondaryProgressMs = 0;
    } else if (state.activeTask.actionId !== actionId) {
      state.activeTask.secondaryActionId = actionId;
      state.activeTask.secondaryProgressMs = 0;
    }
    set({ state });
  },

  stopActivity: () => {
    const state = structuredClone(get().state);
    state.activeTask = null;
    state.activeCombat = null;
    syncMusicMood(state);
    set({ state });
  },

  // ============ CULTIVATING ============
  plantSeed: (plotId, seedId, applyCompost = false) => {
    const state = structuredClone(get().state);
    const plot = state.cultivatingPlots.find((p) => p.id === plotId);
    const seed = ITEMS[seedId];
    if (!plot || !plot.unlocked || plot.seedId || !seed || seed.kind !== 'seed') return;
    if (seed.cropType !== plot.plotType) return;
    if (!consumeOwnedItem(state, seedId, 1)) return;
    if (applyCompost && state.gold >= 75) {
      state.gold -= 75;
      plot.compostApplied = true;
    }
    plot.seedId = seedId;
    plot.plantedAt = Date.now();
    plot.elapsedMs = 0;
    plot.growTimeMs = seed.growTimeMs ?? 60_000;
    plot.ready = false;
    set({ state });
  },

  harvestPlot: (plotId) => {
    const state = structuredClone(get().state);
    const plot = state.cultivatingPlots.find((p) => p.id === plotId);
    if (!plot || !plot.ready) return;
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    harvestPlotInternal(state, plot, mods, ev, Math.random, state.autoReplantEnabled);
    soundEngine.play('loot');
    set({ state });
  },

  harvestAllPlots: () => {
    const state = structuredClone(get().state);
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    let count = 0;
    for (const plot of state.cultivatingPlots) {
      if (plot.ready && harvestPlotInternal(state, plot, mods, ev, Math.random, state.autoReplantEnabled)) {
        count++;
      }
    }
    if (count > 0) {
      soundEngine.play('loot');
      get().pushToast(`Harvested ${count} Plot${count > 1 ? 's' : ''}!`, undefined, 'emerald');
    }
    set({ state });
  },

  unlockPlot: (plotId) => {
    const state = structuredClone(get().state);
    const plot = state.cultivatingPlots.find((p) => p.id === plotId);
    if (!plot || plot.unlocked || state.gold < plot.unlockCost) return;
    state.gold -= plot.unlockCost;
    plot.unlocked = true;
    soundEngine.play('chest');
    set({ state });
  },

  toggleAutoReplant: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_replant ?? 0) < 1) {
      get().pushToast('Sprinkler Rune Required', 'Unlock in the QoL Shop first.', 'gold');
      return;
    }
    state.autoReplantEnabled = !state.autoReplantEnabled;
    set({ state });
  },

  // ============ COMBAT ============
  startZoneCombat: (zoneId, monsterId) => {
    const state = structuredClone(get().state);
    const mon = MONSTERS[monsterId];
    if (!mon) return;
    if (mon.slayerReq && state.skills.slayer.level < mon.slayerReq) {
      get().pushToast(`Requires Bounties Lv ${mon.slayerReq}`, 'Complete Bounty contracts to unlock this hunting ground.', 'crimson');
      return;
    }
    const mods = computeModifiers(state);
    autoSwitchEquipmentSetForEnemy(state, mon.style);
    const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
    let variant = rollMonsterVariant(mods, Math.random, false);
    if ((state.emberbornLureCharges ?? 0) > 0) {
      state.emberbornLureCharges = Math.max(0, (state.emberbornLureCharges ?? 0) - 1);
      variant = 'shiny';
    }
    const vStats = getMonsterVariantStats(variant);
    const scaledHp = Math.round(mon.maxHp * vStats.hpMult * (mods.trialEnemyHpMult ?? 1) * wt.enemyHpMult);
    state.activeTask = null;
    state.activeCombat = {
      mode: 'zone',
      zoneId,
      monsterId,
      enemyVariant: variant,
      enemyHp: scaledHp,
      enemyMaxHp: scaledHp,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      startedAt: Date.now(),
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
      recentLogs: [`Entered combat with ${vStats.label ? `${vStats.label} ` : ''}${mon.name}.`],
    };
    const petName = autoEquipMatchingPet(state, { zoneId, combatStyle: state.combatStyle });
    const switchedFaction = autoSwitchMatchingFaction(state, { isCombat: true });
    syncMusicMood(state);
    set({ state, view: 'combat' });
    if (petName) get().pushToast(`Auto-Equipped: ${petName}`, `Matched combat zone.`, 'violet');
    if (switchedFaction) get().pushToast(`Oath Switched: ${FACTIONS[switchedFaction].name}`, `Matched combat style.`, 'gold', 'sys_factions');
  },

  startDungeon: (dungeonId, startFloor) => {
    const state = structuredClone(get().state);
    const dg = DUNGEONS_BY_ID[dungeonId];
    if (!dg) return;
    const maxCp = state.dungeonCheckpoints[dungeonId] ?? 1;
    const floor = Math.max(1, Math.min(maxCp, startFloor ?? maxCp));
    const enemy = buildScaledDungeonEnemy(dg, floor);
    const mods = computeModifiers(state);
    autoSwitchEquipmentSetForEnemy(state, enemy.style);
    const floorAffix = getDungeonFloorAffix(dungeonId, floor);
    const dgMods = floorAffix && floorAffix.shinyMonsterMult > 1
      ? { ...mods, shinyMonsterChance: Math.min(0.45, mods.shinyMonsterChance * floorAffix.shinyMonsterMult) }
      : mods;
    const variant = rollMonsterVariant(dgMods, Math.random, Boolean(enemy.isGuardian));
    const vStats = getMonsterVariantStats(variant);
    const scaledHp = Math.round(enemy.maxHp * vStats.hpMult * (mods.trialEnemyHpMult ?? 1) * (floorAffix?.enemyHpMult ?? 1));
    state.activeTask = null;
    state.activeCombat = {
      mode: 'dungeon',
      dungeonId,
      dungeonFloor: floor,
      monsterId: enemy.id,
      enemyVariant: variant,
      enemyHp: scaledHp,
      enemyMaxHp: scaledHp,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      startedAt: Date.now(),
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
      recentLogs: [`Entered ${dg.name} at Floor ${floor}.`],
    };
    const petName = autoEquipMatchingPet(state, { combatStyle: state.combatStyle });
    const switchedFaction = autoSwitchMatchingFaction(state, { isCombat: true });
    syncMusicMood(state);
    set({ state, view: 'combat' });
    if (petName) get().pushToast(`Auto-Equipped: ${petName}`, `Matched ${state.combatStyle.toUpperCase()} style.`, 'violet');
    if (switchedFaction) get().pushToast(`Oath Switched: ${FACTIONS[switchedFaction].name}`, `Matched combat style.`, 'gold', 'sys_factions');
  },

  startWorldBoss: (bossId) => {
    const state = structuredClone(get().state);
    const wb = WORLD_BOSSES_BY_ID[bossId];
    if (!wb) return;
    if (wb.rebirthReq && state.rebirthCount < wb.rebirthReq) {
      get().pushToast(`Requires Rebirth ${wb.rebirthReq}`, 'Ascend at the Rebirth Altar to challenge this sovereign.', 'crimson');
      return;
    }
    const mon = MONSTERS[wb.monsterId];
    const mods = computeModifiers(state);
    autoSwitchEquipmentSetForEnemy(state, mon.style);
    const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
    const awkMult = (state.awakenedBossCharges ?? 0) > 0 ? 1.5 : 1;
    const variant = rollMonsterVariant(mods, Math.random, true);
    const vStats = getMonsterVariantStats(variant);
    const scaledHp = Math.round(mon.maxHp * vStats.hpMult * (mods.trialEnemyHpMult ?? 1) * wt.enemyHpMult * awkMult);
    state.activeTask = null;
    state.activeCombat = {
      mode: 'boss',
      bossId,
      monsterId: wb.monsterId,
      enemyVariant: variant,
      enemyHp: scaledHp,
      enemyMaxHp: scaledHp,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      startedAt: Date.now(),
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
      recentLogs: [`Challenged World Boss: ${wb.name}!`],
    };
    const petName = autoEquipMatchingPet(state, { isBoss: true, bossId: wb.monsterId, combatStyle: state.combatStyle });
    const switchedFaction = autoSwitchMatchingFaction(state, { isBoss: true });
    syncMusicMood(state);
    set({ state, view: 'combat' });
    if (petName) get().pushToast(`Auto-Equipped: ${petName}`, `Ready for ${wb.name}.`, 'violet');
    if (switchedFaction) get().pushToast(`Oath Switched: ${FACTIONS[switchedFaction].name}`, `Matched boss encounter.`, 'gold', 'sys_factions');
  },

  setCombatStyle: (style) => {
    const state = structuredClone(get().state);
    state.combatStyle = style;
    set({ state });
  },

  setMeleeStance: (stance) => {
    const state = structuredClone(get().state);
    const targets = sanitizeCombatXpTargets(state.combatXpTargets, stance);
    targets.melee = [stance];
    state.meleeStance = stance;
    state.combatXpTargets = targets;
    set({ state });
  },

  toggleCombatXpSkill: (skillId) => {
    const state = structuredClone(get().state);
    const style = state.combatStyle;
    const allowed = COMBAT_XP_OPTIONS_BY_STYLE[style];
    if (!allowed.includes(skillId)) return;
    const targets = sanitizeCombatXpTargets(state.combatXpTargets, state.meleeStance);
    const current = targets[style] as CombatXpSkill[];
    let next: CombatXpSkill[];
    if (current.includes(skillId)) {
      if (current.length <= 1) return;
      next = current.filter((s) => s !== skillId);
    } else {
      next = allowed.filter((s) => current.includes(s) || s === skillId);
    }
    if (style === 'melee') {
      targets.melee = next as MeleeStance[];
      state.meleeStance = targets.melee[0];
    } else if (style === 'ranged') {
      targets.ranged = next as Array<'ranged' | 'defence'>;
    } else {
      targets.magic = next as Array<'magic' | 'defence'>;
    }
    state.combatXpTargets = targets;
    set({ state });
  },

  toggleAutoEat: () => {
    const state = structuredClone(get().state);
    state.autoEatEnabled = !state.autoEatEnabled;
    set({ state });
  },

  toggleAutoSpecial: () => {
    const state = structuredClone(get().state);
    state.autoSpecialEnabled = state.autoSpecialEnabled === false;
    set({ state });
  },

  triggerSpecialAttack: () => {
    const state = structuredClone(get().state);
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    if (triggerCombatSpecial(state, mods, ev, Math.random)) {
      soundEngine.play('crit');
      for (const n of ev.notifications) get().pushToast(n.title, n.body, n.tone, n.spriteKey);
      set({ state });
    }
  },

  manualEat: () => {
    const state = structuredClone(get().state);
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    if (eatFood(state, mods, ev)) soundEngine.play('heal');
    set({ state });
  },

  equipFood: (itemId) => {
    const state = structuredClone(get().state);
    const item = ITEMS[itemId];
    if (!item || !item.healAmount || getOwnedQty(state, itemId) <= 0) return;
    state.equippedFoodId = itemId;
    set({ state });
  },

  togglePrayer: (prayerId) => {
    const state = structuredClone(get().state);
    const pr = PRAYERS_BY_ID[prayerId];
    if (!pr || state.skills.prayer.level < pr.levelReq) return;
    if (state.activePrayers.includes(prayerId)) {
      state.activePrayers = state.activePrayers.filter((id) => id !== prayerId);
    } else {
      state.activePrayers = [...state.activePrayers, prayerId];
    }
    set({ state });
  },

  buryBones: (itemId, qty) => {
    const state = structuredClone(get().state);
    const item = ITEMS[itemId];
    if (!item || !item.prayerRestore) return;
    const count = Math.min(qty, getOwnedQty(state, itemId));
    if (count <= 0) return;
    consumeOwnedItem(state, itemId, count);
    const mods = computeModifiers(state);
    state.prayerPoints = Math.min(mods.maxPrayer, state.prayerPoints + Math.ceil(item.prayerRestore * 1.3) * count);
    const ev = createEmptyTickEvents();
    addSkillXp(state, 'prayer', Math.floor(item.prayerRestore * 6.5 * count * mods.skillXpMult('prayer')), ev);
    soundEngine.play('loot');
    set({ state });
  },

  setDungeonAutoExit: (dungeonId, floor) => {
    const state = structuredClone(get().state);
    state.dungeonAutoExit[dungeonId] = Math.max(0, Math.floor(floor));
    set({ state });
  },

  toggleDungeonHardcore: (dungeonId) => {
    const state = structuredClone(get().state);
    state.dungeonHardcoreRepeat[dungeonId] = !state.dungeonHardcoreRepeat[dungeonId];
    set({ state });
  },

  takeSlayerTask: (tier) => {
    const state = structuredClone(get().state);
    assignSlayerTask(state, tier, Math.random);
    soundEngine.play('loot');
    set({ state });
  },

  buySlayerItem: (shopId, qty = 1) => {
    const state = structuredClone(get().state);
    const def = SLAYER_SHOP.find((s) => s.id === shopId);
    if (!def) return;
    const bought = state.slayerUpgrades[shopId] ?? 0;
    const remaining = def.maxPurchases - bought;
    const count = Math.max(1, Math.min(remaining, Math.floor(qty)));
    if (remaining <= 0) return;
    if (def.id === 'sl_bounty_helm_imbued' && getOwnedQty(state, 'bounty_helm') <= 0) {
      get().pushToast('Requires Bounty Hunter’s Mask', 'Purchase Bounty Hunter’s Mask first before imbuing it.', 'crimson');
      return;
    }
    const totalCost = def.cost * count;
    if (state.slayerCoins < totalCost) return;
    state.slayerCoins -= totalCost;
    state.slayerUpgrades[shopId] = bought + count;
    if (def.upgradeKey) {
      state.slayerUpgrades[def.upgradeKey] = (state.slayerUpgrades[def.upgradeKey] ?? 0) + count;
      if (def.upgradeKey === 'autoSlayer') state.autoSlayerEnabled = true;
      if (def.upgradeKey === 'autoSwitchLoadout') state.autoSwitchLoadoutEnabled = true;
    }
    if (def.itemRewardId) {
      const perPack =
        def.id === 'sl_refine'
          ? 3
          : def.id === 'sl_void_crystal_pack' || def.id === 'sl_slayer_pack_pot'
            ? 2
            : def.id === 'sl_slayer_pack_food'
              ? 15
              : 1;
      addItemToBank(state, def.itemRewardId, perPack * count);
    }
    soundEngine.play('chest');
    get().pushToast(`Purchased: ${def.name}${count > 1 ? ` (×${count})` : ''}`, undefined, 'gold');
    set({ state });
  },

  buySovereignItem: (shopId, qty = 1) => {
    const state = structuredClone(get().state);
    const def = SOVEREIGN_SHOP.find((s) => s.id === shopId);
    if (!def) return;
    if (!state.sovereignUpgrades) state.sovereignUpgrades = {};
    const bought = state.sovereignUpgrades[shopId] ?? 0;
    const remaining = def.maxPurchases - bought;
    const count = Math.max(1, Math.min(remaining, Math.floor(qty)));
    if (remaining <= 0) return;
    const totalCost = def.cost * count;
    if ((state.sovereignSeals ?? 0) < totalCost) return;
    state.sovereignSeals = (state.sovereignSeals ?? 0) - totalCost;
    state.sovereignUpgrades[shopId] = bought + count;
    if (def.upgradeKey) {
      state.sovereignUpgrades[def.upgradeKey] = (state.sovereignUpgrades[def.upgradeKey] ?? 0) + count;
    }
    if (def.chargeKind === 'awakened_keystone') {
      state.awakenedBossCharges = (state.awakenedBossCharges ?? 0) + 3 * count;
    } else if (def.chargeKind === 'emberborn_horn') {
      state.emberbornLureCharges = (state.emberbornLureCharges ?? 0) + 5 * count;
    } else if (def.chargeKind === 'pet_bond_elixir') {
      if (state.activePetId) {
        if (!state.petBondXp) state.petBondXp = {};
        state.petBondXp[state.activePetId] = (state.petBondXp[state.activePetId] ?? 0) + 600 * count;
      }
    } else if (def.chargeKind === 'reliquary') {
      addItemToBank(state, 'mat_refine_stone', 8 * count);
      addItemToBank(state, 'mat_void_crystal', 4 * count);
      addItemToBank(state, 'chest_void', count);
    }
    soundEngine.play('chest');
    get().pushToast(`👑 Sovereign Vault: ${def.name}${count > 1 ? ` (×${count})` : ''}`, undefined, 'violet');
    set({ state });
  },

  setAttunedBoss: (bossId) => {
    const state = structuredClone(get().state);
    if ((state.sovereignUpgrades?.sovAttune ?? 0) < 1) return;
    state.attunedBossId = bossId;
    const name = bossId ? WORLD_BOSSES_BY_ID[bossId]?.name ?? bossId : 'None';
    get().pushToast('❖ Pinnacle Attunement', `Focused boss: ${name}`, 'violet');
    set({ state });
  },

  setWorldTier: (tier) => {
    const state = structuredClone(get().state);
    const def = getWorldTierDef(tier, state.rebirthCount);
    if (def.tier !== tier) {
      get().pushToast('World Tier Locked', `Requires higher Rebirth tier.`, 'crimson');
      return;
    }
    state.worldTier = def.tier;
    get().pushToast(`World Tier ${def.roman}: ${def.name}`, def.summary, 'gold');
    set({ state });
  },

  toggleAutoSlayer: () => {
    const state = structuredClone(get().state);
    if ((state.slayerUpgrades.autoSlayer ?? 0) < 1) return;
    state.autoSlayerEnabled = !state.autoSlayerEnabled;
    set({ state });
  },

  toggleAutoSwitchLoadout: () => {
    const state = structuredClone(get().state);
    if (!hasAutoSwitchLoadout(state)) return;
    state.autoSwitchLoadoutEnabled = state.autoSwitchLoadoutEnabled === false;
    set({ state });
  },

  // ============ BANK, GEAR & FORGE ============
  equipItem: (itemId, targetSlot, setIdx) => {
    const state = structuredClone(get().state);
    const item = ITEMS[itemId];
    const inBank = state.bank[itemId] ?? 0;
    const inInv = state.inventory?.[itemId] ?? 0;
    if (!item || (inBank <= 0 && inInv <= 0)) return;
    if (item.levelReq && item.skillReq && state.skills[item.skillReq].level < item.levelReq) {
      get().pushToast(`Requires ${SKILLS[item.skillReq].name} Lv ${item.levelReq}`, undefined, 'crimson');
      return;
    }
    const unlocked = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
    const targetSetIdx = setIdx ?? state.activeEquipmentSet;
    if (targetSetIdx >= unlocked) {
      get().pushToast('Loadout Locked', 'Unlock extra Equipment Sets in the Upgrade Shop.', 'gold');
      return;
    }
    if (!isItemAllowedInSet(item, targetSetIdx)) {
      const meta = EQUIPMENT_SET_META[targetSetIdx];
      get().pushToast(
        `Set #${targetSetIdx + 1} is ${meta.label} Only`,
        targetSetIdx === 4
          ? `${item.name} is combat gear. Set #5 (Skilling) holds skilling outfits, tools, potions, capes, and utility accessories!`
          : `${item.name} doesn't match ${meta.label} or Hybrid gear. Use Set #4 (Flex) for mixed styles!`,
        'crimson',
      );
      return;
    }
    const eq = state.equipmentSets[targetSetIdx];
    const slot = targetSlot ?? item.slot;
    if (!slot) return;
    if (item.kind === 'potion') {
      if ((state.activePotionCharges[itemId] ?? 0) <= 0) {
        if (inInv > 0) {
          state.inventory[itemId] -= 1;
          if (state.inventory[itemId] <= 0) delete state.inventory[itemId];
        } else {
          consumeItemFromBank(state, itemId, 1);
        }
        state.activePotionCharges[itemId] = item.potionCharges ?? 25;
      }
    }
    eq[slot] = itemId;
    const isToolSlot = slot === 'toolPickaxe' || slot === 'toolHatchet' || slot === 'toolRod';
    if (isToolSlot && state.settings.syncToolsAcrossLoadouts !== false) {
      for (const s of state.equipmentSets) s[slot] = itemId;
    }
    if (targetSetIdx === state.activeEquipmentSet) {
      state.combatStyle = getLoadoutCombatStyle(eq, targetSetIdx);
    }
    soundEngine.play('tick');
    set({ state });
  },

  unequipSlot: (slot, setIdx) => {
    const state = structuredClone(get().state);
    const targetSetIdx = setIdx ?? state.activeEquipmentSet;
    state.equipmentSets[targetSetIdx][slot] = null;
    const isToolSlot = slot === 'toolPickaxe' || slot === 'toolHatchet' || slot === 'toolRod';
    if (isToolSlot && state.settings.syncToolsAcrossLoadouts !== false) {
      for (const s of state.equipmentSets) s[slot] = null;
    }
    if (targetSetIdx === state.activeEquipmentSet) {
      state.combatStyle = getLoadoutCombatStyle(state.equipmentSets[targetSetIdx], targetSetIdx);
    }
    set({ state });
  },

  setEquipmentSet: (idx) => {
    const state = structuredClone(get().state);
    const unlocked = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
    if (idx >= unlocked) {
      get().pushToast('Loadout Locked', 'Unlock extra Equipment Sets in the Upgrade Shop.', 'gold');
      return;
    }
    state.activeEquipmentSet = idx;
    state.combatStyle = getLoadoutCombatStyle(state.equipmentSets[idx], idx);
    const petName = autoEquipMatchingPet(state, { combatStyle: state.combatStyle });
    set({ state });
    if (petName) get().pushToast(`Auto-Equipped: ${petName}`, `Best owned pet for ${state.combatStyle.toUpperCase()}.`, 'violet');
  },

  toggleLockItem: (itemId) => {
    const state = structuredClone(get().state);
    state.lockedItems[itemId] = !state.lockedItems[itemId];
    set({ state });
  },

  sellItem: (itemId, qty) => {
    const state = structuredClone(get().state);
    if (state.lockedItems[itemId]) return;
    const item = ITEMS[itemId];
    if (!item) return;
    const have = state.bank[itemId] ?? 0;
    const count = Math.min(have, Math.max(0, Math.floor(qty)));
    if (count <= 0) return;
    consumeItemFromBank(state, itemId, count);
    if (getOwnedQty(state, itemId) <= 0) {
      for (const eq of state.equipmentSets) {
        for (const slot of Object.keys(eq) as EquipmentSlot[]) {
          if (eq[slot] === itemId) eq[slot] = null;
        }
      }
    }
    const gold = item.value * count;
    state.gold += gold;
    state.totalGoldEarned += gold;
    soundEngine.play('loot');
    set({ state });
  },

  sellInventoryItem: (itemId, qty) => {
    const state = structuredClone(get().state);
    if (state.lockedItems[itemId]) return;
    const item = ITEMS[itemId];
    if (!item) return;
    const have = state.inventory?.[itemId] ?? 0;
    const count = Math.min(have, Math.max(0, Math.floor(qty)));
    if (count <= 0) return;
    state.inventory[itemId] -= count;
    if (state.inventory[itemId] <= 0) delete state.inventory[itemId];
    if (getOwnedQty(state, itemId) <= 0) {
      for (const eq of state.equipmentSets) {
        for (const slot of Object.keys(eq) as EquipmentSlot[]) {
          if (eq[slot] === itemId) eq[slot] = null;
        }
      }
    }
    const gold = item.value * count;
    state.gold += gold;
    state.totalGoldEarned += gold;
    soundEngine.play('loot');
    set({ state });
  },

  salvageItem: (itemId, qty, source = 'bank') => {
    const state = structuredClone(get().state);
    const item = ITEMS[itemId];
    if (!item || !isSalvageableItem(item)) return;
    if (state.lockedItems[itemId]) {
      get().pushToast('Item Locked', 'Unlock this item before salvaging.', 'crimson');
      return;
    }
    const ev = createEmptyTickEvents();
    const res = salvageItemInState(state, itemId, qty, source, Math.random, ev);
    if (res.count <= 0) return;
    soundEngine.play('chest');
    const summary = Object.entries(res.items)
      .slice(0, 5)
      .map(([id, q]) => `${q}× ${ITEMS[id]?.name ?? id}`)
      .join(', ');
    get().pushToast(
      `♻ Salvaged ${res.count}× ${item.name}`,
      `${res.threadsGained > 0 ? `+${res.threadsGained} Artisan Thread · ` : ''}${summary || 'Materials stored.'}`,
      res.items.mat_void_crystal || res.items.mat_refine_stone ? 'gold' : 'emerald',
      item.spriteKey,
    );
    set({ state });
  },

  salvageAllUnlockedSpareGear: () => {
    const state = structuredClone(get().state);
    const worn = new Set(
      state.equipmentSets.flatMap((eq) => Object.values(eq).filter(Boolean) as string[]),
    );
    const ev = createEmptyTickEvents();
    let totalCount = 0;
    const totalOut: Record<string, number> = {};
    for (const [id, qty] of Object.entries({ ...state.bank })) {
      if (qty <= 0 || state.lockedItems[id] || worn.has(id)) continue;
      const item = ITEMS[id];
      if (
        !isSalvageableItem(item) ||
        item.isShiny ||
        item.isEternal ||
        item.isPinnacle ||
        item.uniqueDropFrom ||
        item.kind === 'tool' ||
        item.rarity === 'mythic' ||
        item.rarity === 'legendary'
      ) {
        continue;
      }
      const res = salvageItemInState(state, id, qty, 'bank', Math.random, ev);
      totalCount += res.count;
      for (const [mid, mq] of Object.entries(res.items)) {
        totalOut[mid] = (totalOut[mid] ?? 0) + mq;
      }
    }
    if (totalCount > 0) {
      soundEngine.play('chest');
      const summary = Object.entries(totalOut)
        .sort((a, b) => {
          const score = (id: string) => (id === 'mat_void_crystal' ? 3 : id === 'mat_refine_stone' ? 2 : 1);
          return score(b[0]) - score(a[0]);
        })
        .slice(0, 5)
        .map(([id, q]) => `${q}× ${ITEMS[id]?.name ?? id}`)
        .join(', ');
      get().pushToast(
        `♻ Salvaged ${totalCount} Spare Gear Item${totalCount === 1 ? '' : 's'}`,
        summary || 'Materials deposited to Bank.',
        totalOut.mat_void_crystal || totalOut.mat_refine_stone ? 'gold' : 'emerald',
      );
    } else {
      get().pushToast('Nothing to Salvage', 'No unlocked spare Common–Epic gear found in Bank.', 'info');
    }
    set({ state });
  },

  salvageLootBoxGear: () => {
    const state = structuredClone(get().state);
    const ev = createEmptyTickEvents();
    let totalCount = 0;
    const totalOut: Record<string, number> = {};
    for (const [id, qty] of Object.entries({ ...(state.lootBox ?? {}) })) {
      if (qty <= 0 || state.lockedItems[id]) continue;
      const item = ITEMS[id];
      if (!isSalvageableItem(item) || item.isShiny || item.isEternal || item.isPinnacle || item.uniqueDropFrom) continue;
      const res = salvageItemInState(state, id, qty, 'loot_box', Math.random, ev);
      totalCount += res.count;
      for (const [mid, mq] of Object.entries(res.items)) {
        totalOut[mid] = (totalOut[mid] ?? 0) + mq;
      }
    }
    if (totalCount > 0) {
      soundEngine.play('chest');
      const summary = Object.entries(totalOut)
        .slice(0, 5)
        .map(([id, q]) => `${q}× ${ITEMS[id]?.name ?? id}`)
        .join(', ');
      get().pushToast(
        `♻ Salvaged ${totalCount} Loot Box Item${totalCount === 1 ? '' : 's'}`,
        summary ? `${summary} (sent to Bank)` : 'Materials sent to Bank.',
        totalOut.mat_void_crystal || totalOut.mat_refine_stone ? 'gold' : 'emerald',
      );
    } else {
      get().pushToast('No Gear to Salvage', 'Loot Box has no eligible non-Emberforged, non-Unique gear.', 'info');
    }
    set({ state });
  },

  updateAutoLootRules: (partial) => {
    const state = structuredClone(get().state);
    state.autoLootRules = {
      ...state.autoLootRules,
      ...partial,
      gearByRarity: { ...state.autoLootRules.gearByRarity, ...(partial.gearByRarity ?? {}) },
      itemOverrides: { ...state.autoLootRules.itemOverrides, ...(partial.itemOverrides ?? {}) },
    };
    soundEngine.play('tick');
    set({ state });
  },

  setAutoLootRarityMode: (rarity, mode) => {
    const state = structuredClone(get().state);
    state.autoLootRules.gearByRarity = { ...state.autoLootRules.gearByRarity, [rarity]: mode };
    soundEngine.play('tick');
    set({ state });
  },

  setAutoLootItemOverride: (itemId, mode) => {
    const state = structuredClone(get().state);
    const next = { ...(state.autoLootRules.itemOverrides ?? {}) };
    if (mode === null) delete next[itemId];
    else next[itemId] = mode;
    state.autoLootRules.itemOverrides = next;
    soundEngine.play('tick');
    set({ state });
  },

  applyAutoLootRulesToBank: () => {
    const state = structuredClone(get().state);
    const preview = previewAutoRulesOnBank(state);
    if (preview.toSell.length === 0 && preview.toSalvage.length === 0) {
      get().pushToast('Nothing Matches Rules', 'No unlocked, unequipped Bank items matched your active rules.', 'info');
      return;
    }
    let soldCount = 0;
    let soldGold = 0;
    for (const [id, qty] of preview.toSell) {
      const it = ITEMS[id];
      if (!it || !consumeItemFromBank(state, id, qty)) continue;
      soldCount += qty;
      soldGold += it.value * qty;
    }
    if (soldGold > 0) {
      state.gold += soldGold;
      state.totalGoldEarned += soldGold;
    }
    let salvagedCount = 0;
    const totalOut: Record<string, number> = {};
    const ev = createEmptyTickEvents();
    for (const [id, qty] of preview.toSalvage) {
      const res = salvageItemInState(state, id, qty, 'bank', Math.random, ev);
      salvagedCount += res.count;
      for (const [mid, mq] of Object.entries(res.items)) {
        totalOut[mid] = (totalOut[mid] ?? 0) + mq;
      }
    }
    soundEngine.play('chest');
    const parts: string[] = [];
    if (soldCount > 0) parts.push(`Sold ${soldCount} (+${soldGold.toLocaleString()}g)`);
    if (salvagedCount > 0) {
      const matStr = Object.entries(totalOut).slice(0, 3).map(([id, q]) => `${q}× ${ITEMS[id]?.name ?? id}`).join(', ');
      parts.push(`Salvaged ${salvagedCount}${matStr ? ` (${matStr})` : ''}`);
    }
    get().pushToast('Auto-Rules Applied to Bank', parts.join(' · '), 'gold');
    set({ state });
  },

  sellAllUnlockedTrash: () => {
    const state = structuredClone(get().state);
    const worn = new Set(
      state.equipmentSets.flatMap((eq) => Object.values(eq).filter(Boolean) as string[]),
    );
    let gained = 0;
    for (const [id, qty] of Object.entries({ ...state.bank })) {
      if (state.lockedItems[id] || worn.has(id)) continue;
      const item = ITEMS[id];
      if (
        !item ||
        item.isShiny ||
        item.isEternal ||
        item.isPinnacle ||
        item.uniqueDropFrom ||
        item.kind === 'chest' ||
        item.kind === 'food' ||
        item.kind === 'seed' ||
        item.kind === 'cape' ||
        item.kind === 'potion' ||
        item.kind === 'tool' ||
        item.kind === 'resource' ||
        item.kind === 'material' ||
        item.kind === 'bone' ||
        item.rarity === 'mythic' ||
        item.rarity === 'legendary'
      ) {
        continue;
      }
      consumeItemFromBank(state, id, qty);
      gained += item.value * qty;
    }
    if (gained > 0) {
      state.gold += gained;
      state.totalGoldEarned += gained;
      soundEngine.play('loot');
      get().pushToast('Sold Unlocked Items', `+${gained.toLocaleString()} Gold`, 'gold');
    }
    set({ state });
  },

  openChest: (chestId, qty) => {
    const state = structuredClone(get().state);
    const chest = ITEMS[chestId];
    if (!chest || chest.kind !== 'chest' || !chest.chestTable) return;
    const inInv = state.inventory?.[chestId] ?? 0;
    const inBank = state.bank[chestId] ?? 0;
    const count = Math.min(qty, inInv + inBank);
    if (count <= 0) return;

    const mods = computeModifiers(state);
    const fromInv = Math.min(count, inInv);
    const fromBank = count - fromInv;
    if (fromInv > 0) {
      state.inventory[chestId] -= fromInv;
      if (state.inventory[chestId] <= 0) delete state.inventory[chestId];
    }
    if (fromBank > 0) consumeItemFromBank(state, chestId, fromBank);

    const ev = createEmptyTickEvents();
    const res = rollChestLoot(state, chestId, count, mods, Math.random, ev, 'bank', 0);
    soundEngine.play('chest');
    for (const n of ev.notifications) get().pushToast(n.title, n.body, n.tone, n.spriteKey);
    set({ state, chestResult: { chestId, opened: count, gold: res.gold, items: res.items } });
  },

  toggleAutoOpenChests: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_open_chests ?? 0) < 1) {
      get().pushToast('Skeleton Key Required', 'Buy Skeleton Key in the QoL Shop to auto-open chests.', 'gold');
      return;
    }
    state.autoOpenChestsEnabled = !state.autoOpenChestsEnabled;
    set({ state });
  },

  toggleAutoBuryBones: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_bury ?? 0) < 1) {
      get().pushToast("Bonekeeper's Urn Required", "Buy Bonekeeper's Urn in the QoL Shop to auto-bury bones.", 'gold');
      return;
    }
    state.autoBuryBonesEnabled = !state.autoBuryBonesEnabled;
    if (state.autoBuryBonesEnabled) {
      const offered = autoBuryExistingBones(state, computeModifiers(state));
      if (offered.bones > 0) {
        get().pushToast('Auto-Bury Active!', `Offered ${offered.bones} stored bone(s) (+${offered.prayer} Blessing Pts).`, 'gold', 'skill_prayer');
      }
    }
    set({ state });
  },

  toggleAutoBankSkilling: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_bank_skill ?? 0) < 1) {
      get().pushToast("Courier's Satchel Required", "Buy Courier's Satchel in the QoL Shop to auto-bank skilling loot.", 'gold');
      return;
    }
    state.autoBankSkillingEnabled = !state.autoBankSkillingEnabled;
    set({ state });
  },

  toggleAutoFaction: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_faction ?? 0) < 1) {
      get().pushToast("Envoy's Signet Required", "Buy Envoy's Signet in the QoL Shop to auto-switch Great Houses.", 'gold');
      return;
    }
    state.autoFactionEnabled = !state.autoFactionEnabled;
    set({ state });
  },

  toggleBankPlaceholders: () => {
    const state = structuredClone(get().state);
    state.bankPlaceholdersEnabled = !state.bankPlaceholdersEnabled;
    soundEngine.play('tick');
    set({ state });
  },

  clearBankPlaceholder: (itemId) => {
    const state = structuredClone(get().state);
    state.bankPlaceholders = (state.bankPlaceholders ?? []).filter((id) => id !== itemId);
    soundEngine.play('tick');
    set({ state });
  },

  clearAllBankPlaceholders: () => {
    const state = structuredClone(get().state);
    state.bankPlaceholders = [];
    soundEngine.play('tick');
    set({ state });
  },

  togglePinView: (viewId) => {
    const state = structuredClone(get().state);
    const cur = state.pinnedViews ?? [];
    if (cur.includes(viewId)) {
      state.pinnedViews = cur.filter((id) => id !== viewId);
    } else if (cur.length < 8) {
      state.pinnedViews = [...cur, viewId];
    } else {
      get().pushToast('Pin Limit Reached', 'Maximum of 8 pinned favorites.', 'crimson');
      return;
    }
    soundEngine.play('tick');
    set({ state });
  },

  claimRandomEvent: () => {
    const state = structuredClone(get().state);
    const re = state.activeRandomEvent;
    if (!re) return;
    state.activeRandomEvent = null;
    lastRandomEventEndedMs = Date.now();
    state.randomEventsClaimed = (state.randomEventsClaimed ?? 0) + 1;

    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    if (re.gold) {
      state.gold += re.gold;
      state.totalGoldEarned += re.gold;
    }
    if (re.slayerCoins) state.slayerCoins += re.slayerCoins;
    if (re.trophies) state.huntingTrophies += re.trophies;
    if (re.itemId) {
      addItemOrAutoOpenChest(state, re.itemId, re.itemQty ?? 1, mods, Math.random, ev, 'bank');
    }
    if (re.frenzyCharge && state.frenzyRemainingMs <= 0) {
      const fc = Math.max(1, Math.round(re.frenzyCharge * 0.7));
      state.surgeCharge = Math.min(100, (state.surgeCharge ?? 0) + fc);
      if (state.surgeCharge >= 100) {
        state.surgeCharge = 0;
        state.frenzyRemainingMs = mods.frenzyDurationMs;
        get().pushToast('⚡ GOLDEN FRENZY!', `${Math.round(mods.frenzyDurationMs / 1000)}s: +100% Speed, +50% Double, +35% XP, +30% DMG & 1.45× Emberforged!`, 'gold', 'skill_firemaking');
      }
    }
    soundEngine.play('chest');
    get().pushToast(`Claimed: ${re.title}!`, re.rewardLabel, re.tone, re.spriteKey);
    set({ state });
  },

  dismissRandomEvent: () => {
    const state = structuredClone(get().state);
    state.activeRandomEvent = null;
    lastRandomEventEndedMs = Date.now();
    set({ state });
  },

  claimDailyTribute: () => {
    const state = structuredClone(get().state);
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastDailyClaimDay === today) return;
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    state.loginStreak = state.lastDailyClaimDay === yesterday ? Math.min(30, (state.loginStreak ?? 0) + 1) : 1;
    state.lastDailyClaimDay = today;

    const scale = 1 + state.loginStreak * 0.25 + state.rebirthCount * 0.6;
    const gold = Math.floor((1200 + state.metaTotalLevel * 18) * scale);
    const chestId = state.metaCombatLevel >= 70 ? 'chest_void' : state.metaCombatLevel >= 40 ? 'chest_ashen' : 'chest_crypt';
    const stones = Math.min(10, 1 + Math.floor(state.loginStreak / 3));
    const bonusMarks = 25 * state.loginStreak;
    const bonusTrophies = 2 + Math.floor(state.loginStreak / 4);

    state.gold += gold;
    state.totalGoldEarned += gold;
    state.slayerCoins += bonusMarks;
    state.huntingTrophies += bonusTrophies;
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    addItemOrAutoOpenChest(state, chestId, 1, mods, Math.random, ev, 'bank');
    addItemToBank(state, 'mat_refine_stone', stones, ev);
    if (state.frenzyRemainingMs <= 0) {
      state.surgeCharge = Math.min(100, (state.surgeCharge ?? 0) + 35);
    }

    soundEngine.play('levelup');
    get().pushToast(
      `Daily Tribute (Day ${state.loginStreak})!`,
      `+${gold.toLocaleString()}g, +${bonusMarks} BM, +${bonusTrophies} Trophies, 1× ${ITEMS[chestId]?.name}, ${stones}× Refine Stone & +35% Frenzy!`,
      'gold',
      'item_chest',
    );
    set({ state });
  },

  refineItem: (itemId, steps = 1) => {
    const state = structuredClone(get().state);
    const maxRank = getMaxRefinementForRebirth(state.rebirthCount);
    let cur = state.itemRefinement[itemId] ?? 0;
    if (cur >= maxRank) return;
    let applied = 0;
    for (let i = 0; i < Math.max(1, steps) && cur < maxRank; i++) {
      const overforgeExtra = cur >= 20 ? 1 + (cur - 19) : 0;
      const tomeDiscount = Math.min(0.45, (state.sovereignUpgrades?.sovOverforgeTome ?? 0) * 0.15);
      const stonesNeeded = Math.max(1, Math.round((1 + Math.floor(cur / 4) + overforgeExtra) * (1 - tomeDiscount)));
      const goldNeeded = (cur + 1) * (cur >= 20 ? 900 : 450);
      if (getOwnedQty(state, 'mat_refine_stone') < stonesNeeded || state.gold < goldNeeded) {
        if (applied === 0) {
          get().pushToast('Missing Forge Materials', `Need ${stonesNeeded} Refinement Stone(s) & ${goldNeeded.toLocaleString()}g.`, 'crimson');
        }
        break;
      }
      consumeOwnedItem(state, 'mat_refine_stone', stonesNeeded);
      state.gold -= goldNeeded;
      cur += 1;
      state.itemRefinement[itemId] = cur;
      applied += 1;
    }
    if (applied > 0) {
      soundEngine.play('levelup');
      get().pushToast(`Refined to +${cur}!`, `${ITEMS[itemId]?.name} (+${(cur * 2.5).toFixed(1)}% Off / +${cur * 4}% Def & HP).`, 'gold', ITEMS[itemId]?.spriteKey);
      set({ state });
    }
  },

  infuseItemToEmberforged: (itemId) => {
    const state = structuredClone(get().state);
    if (state.rebirthCount < 5) {
      get().pushToast('Requires Rebirth 5', 'Unlock Emberforged Infusion at Rebirth Tier 5 (Astral Transcendence).', 'crimson');
      return;
    }
    const base = ITEMS[itemId];
    const shinyId = toShinyId(itemId);
    if (!base || base.isShiny || base.isEternal || !ITEMS[shinyId]) return;
    if (getOwnedQty(state, itemId) <= 0) return;
    const stoneCost = 18;
    const crystalCost = 4;
    if (getOwnedQty(state, 'mat_refine_stone') < stoneCost || getOwnedQty(state, 'mat_void_crystal') < crystalCost) {
      get().pushToast('Missing Infusion Materials', `Need ${stoneCost} Refinement Stones & ${crystalCost} Void Crystals.`, 'crimson');
      return;
    }
    consumeOwnedItem(state, itemId, 1);
    consumeOwnedItem(state, 'mat_refine_stone', stoneCost);
    consumeOwnedItem(state, 'mat_void_crystal', crystalCost);
    addItemToBank(state, shinyId, 1);
    const prevRef = state.itemRefinement[itemId] ?? 0;
    if (prevRef > (state.itemRefinement[shinyId] ?? 0)) {
      state.itemRefinement[shinyId] = prevRef;
    }
    if (getOwnedQty(state, itemId) <= 0) {
      for (const eq of state.equipmentSets) {
        for (const sl of Object.keys(eq) as EquipmentSlot[]) {
          if (eq[sl] === itemId) eq[sl] = shinyId;
        }
      }
    }
    soundEngine.play('rebirth');
    get().pushToast(`✨ Infused ${ITEMS[shinyId].name}!`, '+20% stats & set-bonus compatible.', 'violet', base.spriteKey);
    set({ state });
  },

  // ============ INVENTORY (32 Stackable Slots) & LOOT BOX ============
  depositInventoryAll: () => {
    const state = structuredClone(get().state);
    const keys = Object.keys(state.inventory ?? {});
    if (keys.length === 0) return;
    let moved = 0;
    for (const id of keys) {
      const qty = state.inventory[id] ?? 0;
      if (qty > 0) {
        addItemToBank(state, id, qty);
        moved += qty;
      }
      delete state.inventory[id];
    }
    if (moved > 0) {
      soundEngine.play('loot');
      get().pushToast('Deposited to Bank', `Stored ${keys.length} stack(s) safely.`, 'emerald');
    }
    set({ state });
  },

  moveInventoryToBank: (itemId, qty) => {
    const state = structuredClone(get().state);
    const have = state.inventory?.[itemId] ?? 0;
    const count = qty === undefined ? have : Math.min(have, Math.max(0, Math.floor(qty)));
    if (count <= 0) return;
    state.inventory[itemId] -= count;
    if (state.inventory[itemId] <= 0) delete state.inventory[itemId];
    addItemToBank(state, itemId, count);
    soundEngine.play('tick');
    set({ state });
  },

  moveBankToInventory: (itemId, qty) => {
    const state = structuredClone(get().state);
    const have = state.bank[itemId] ?? 0;
    const count = qty === undefined ? have : Math.min(have, Math.max(0, Math.floor(qty)));
    if (count <= 0) return;
    const alreadyInInv = Boolean(state.inventory?.[itemId] && state.inventory[itemId] > 0);
    if (!alreadyInInv && Object.keys(state.inventory ?? {}).length >= MAX_INVENTORY_SLOTS) {
      get().pushToast('Inventory Full (32/32)', 'Deposit items to Bank first.', 'crimson');
      return;
    }
    consumeItemFromBank(state, itemId, count);
    addItemToInventory(state, itemId, count);
    soundEngine.play('tick');
    set({ state });
  },

  sortBank: (mode, tabId = null) => {
    const state = structuredClone(get().state);
    if (tabId) {
      const tab = state.bankTabs?.find((t) => t.id === tabId);
      if (tab) {
        const visibleIds = getOrderedBankTabItemIds(state.bank, state.bankPlaceholders, state.bankTabs ?? [], tabId);
        const entries: Array<[string, number]> = visibleIds.map((id) => [id, state.bank[id] ?? 0]);
        const sortedIds = sortItemEntries(entries, mode).map(([id]) => id);
        tab.itemOrder = sortedIds;
        const orderRank = new Map(sortedIds.map((id, idx) => [id, idx]));
        tab.itemIds = [...tab.itemIds].sort(
          (a, b) => (orderRank.get(a) ?? Number.MAX_SAFE_INTEGER) - (orderRank.get(b) ?? Number.MAX_SAFE_INTEGER),
        );
      }
    } else {
      state.bank = sortRecordByMode(state.bank, mode);
      if (state.bankPlaceholders && state.bankPlaceholders.length > 1) {
        state.bankPlaceholders = sortItemEntries(
          state.bankPlaceholders.map((id) => [id, 0] as [string, number]),
          mode,
        ).map(([id]) => id);
      }
    }
    soundEngine.play('tick');
    get().pushToast('Bank Sorted', `Ordered by ${mode.toUpperCase()}.`, 'info');
    set({ state });
  },

  sortInventory: (mode) => {
    const state = structuredClone(get().state);
    state.inventory = sortRecordByMode(state.inventory ?? {}, mode);
    soundEngine.play('tick');
    get().pushToast('Inventory Sorted', `Ordered by ${mode.toUpperCase()}.`, 'info');
    set({ state });
  },

  createBankTab: (name, rules = []) => {
    const trimmed = name.trim().slice(0, 20);
    if (!trimmed) return null;
    const state = structuredClone(get().state);
    if (!state.bankTabs) state.bankTabs = [];
    if (state.bankTabs.length >= MAX_BANK_TABS) {
      get().pushToast('Tab Limit Reached', `Maximum of ${MAX_BANK_TABS} custom bank tabs.`, 'crimson');
      return null;
    }
    const id = `tab_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    state.bankTabs.push({ id, name: trimmed, itemIds: [], rules: [...rules] });
    soundEngine.play('tick');
    set({ state });
    return id;
  },

  renameBankTab: (tabId, name) => {
    const trimmed = name.trim().slice(0, 20);
    if (!trimmed) return;
    const state = structuredClone(get().state);
    const tab = state.bankTabs?.find((t) => t.id === tabId);
    if (!tab) return;
    tab.name = trimmed;
    set({ state });
  },

  deleteBankTab: (tabId) => {
    const state = structuredClone(get().state);
    state.bankTabs = (state.bankTabs ?? []).filter((t) => t.id !== tabId);
    soundEngine.play('tick');
    get().pushToast('Tab Removed', 'All items remain safe in your vault.', 'info');
    set({ state });
  },

  reorderBankTabs: (fromTabId, toTabId) => {
    if (fromTabId === toTabId) return;
    const state = structuredClone(get().state);
    if (!state.bankTabs) return;
    const fromIdx = state.bankTabs.findIndex((t) => t.id === fromTabId);
    const toIdx = state.bankTabs.findIndex((t) => t.id === toTabId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = state.bankTabs.splice(fromIdx, 1);
    state.bankTabs.splice(toIdx, 0, moved);
    soundEngine.play('tick');
    set({ state });
  },

  reorderBankItem: (fromItemId, toItemId, tabId) => {
    if (fromItemId === toItemId) return;
    const state = structuredClone(get().state);
    if (tabId) {
      const tab = state.bankTabs?.find((t) => t.id === tabId);
      if (!tab) return;
      const ordered = getOrderedBankTabItemIds(state.bank, state.bankPlaceholders, state.bankTabs ?? [], tabId);
      const fromIdx = ordered.indexOf(fromItemId);
      const toIdx = ordered.indexOf(toItemId);
      if (fromIdx === -1 || toIdx === -1) return;
      const [moved] = ordered.splice(fromIdx, 1);
      ordered.splice(toIdx, 0, moved);
      tab.itemOrder = ordered;
      const manualFrom = tab.itemIds.indexOf(fromItemId);
      const manualTo = tab.itemIds.indexOf(toItemId);
      if (manualFrom !== -1 && manualTo !== -1) {
        const [m] = tab.itemIds.splice(manualFrom, 1);
        tab.itemIds.splice(manualTo, 0, m);
      }
    } else {
      const orderedKeys = Object.keys(state.bank);
      const fromIdx = orderedKeys.indexOf(fromItemId);
      const toIdx = orderedKeys.indexOf(toItemId);
      if (fromIdx !== -1 && toIdx !== -1) {
        const [moved] = orderedKeys.splice(fromIdx, 1);
        orderedKeys.splice(toIdx, 0, moved);
        const rebuilt: Record<string, number> = {};
        for (const k of orderedKeys) rebuilt[k] = state.bank[k];
        state.bank = rebuilt;
      }
    }
    soundEngine.play('tick');
    set({ state });
  },

  setBankTabRules: (tabId, rules) => {
    const state = structuredClone(get().state);
    const tab = state.bankTabs?.find((t) => t.id === tabId);
    if (!tab) return;
    const prevRules = new Set(tab.rules ?? []);
    const nextRules = Array.from(new Set(rules));
    const addedRules = nextRules.filter((r) => !prevRules.has(r));
    tab.rules = nextRules;
    // Clear previous exclusions for any item matching a newly added tag
    if (addedRules.length > 0 && tab.excludedItemIds && tab.excludedItemIds.length > 0) {
      tab.excludedItemIds = tab.excludedItemIds.filter((id) => {
        const it = ITEMS[id];
        return !it || !addedRules.some((r) => itemMatchesBankRule(it, r));
      });
    }
    soundEngine.play('tick');
    set({ state });
  },

  applyBankTabPresets: (presets) => {
    const state = structuredClone(get().state);
    if (!state.bankTabs) state.bankTabs = [];
    let added = 0;
    let firstCreatedId: string | null = null;
    for (const preset of presets) {
      if (state.bankTabs.length >= MAX_BANK_TABS) break;
      const existing = state.bankTabs.find((t) => t.name.toLowerCase() === preset.name.toLowerCase());
      if (existing) {
        existing.rules = Array.from(new Set([...(existing.rules ?? []), ...preset.rules]));
        continue;
      }
      const id = `tab_${Date.now()}_${added}_${Math.floor(Math.random() * 1000)}`;
      state.bankTabs.push({ id, name: preset.name.slice(0, 20), itemIds: [], rules: [...preset.rules] });
      if (!firstCreatedId) firstCreatedId = id;
      added++;
    }
    soundEngine.play(added > 0 ? 'chest' : 'tick');
    get().pushToast(
      added > 0 ? `Added ${added} Preset Tab${added > 1 ? 's' : ''}` : 'Presets Synced',
      added > 0 ? 'Items are automatically sorted into matching tabs.' : 'Existing tab rules were updated.',
      'emerald',
    );
    set({ state });
    return firstCreatedId ?? state.bankTabs[0]?.id ?? null;
  },

  assignItemToBankTab: (itemId, tabId) => {
    const state = structuredClone(get().state);
    if (!state.bankTabs) state.bankTabs = [];
    for (const t of state.bankTabs) {
      t.itemIds = t.itemIds.filter((id) => id !== itemId);
    }
    const item = ITEMS[itemId];
    if (tabId) {
      const target = state.bankTabs.find((t) => t.id === tabId);
      if (target) {
        target.itemIds.push(itemId);
        if (target.excludedItemIds) {
          target.excludedItemIds = target.excludedItemIds.filter((id) => id !== itemId);
        }
        if (target.itemOrder && !target.itemOrder.includes(itemId)) {
          target.itemOrder.push(itemId);
        }
      }
    } else if (item) {
      // Dropped onto Main: exclude from any tab whose tags would auto-pull it back
      for (const t of state.bankTabs) {
        if (t.rules && t.rules.some((r) => itemMatchesBankRule(item, r))) {
          const ex = new Set(t.excludedItemIds ?? []);
          ex.add(itemId);
          t.excludedItemIds = Array.from(ex);
        }
      }
    }
    soundEngine.play('tick');
    set({ state });
  },

  lootItemFromBox: (itemId) => {
    const state = structuredClone(get().state);
    const qty = state.lootBox?.[itemId] ?? 0;
    if (qty <= 0) return;
    delete state.lootBox[itemId];
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    addItemOrAutoOpenChest(state, itemId, qty, mods, Math.random, ev, 'inventory');
    soundEngine.play('loot');
    for (const n of ev.notifications) get().pushToast(n.title, n.body, n.tone, n.spriteKey);
    set({ state });
  },

  lootAllFromBox: (dest = 'inventory') => {
    const state = structuredClone(get().state);
    const keys = Object.keys(state.lootBox ?? {});
    if (keys.length === 0) return;
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    for (const id of keys) {
      const qty = state.lootBox[id] ?? 0;
      delete state.lootBox[id];
      if (qty <= 0) continue;
      addItemOrAutoOpenChest(state, id, qty, mods, Math.random, ev, dest);
    }
    soundEngine.play('loot');
    for (const n of ev.notifications) get().pushToast(n.title, n.body, n.tone, n.spriteKey);
    set({ state });
  },

  clearLootBox: () => {
    const state = structuredClone(get().state);
    state.lootBox = {};
    set({ state });
  },

  setLootRouteMode: (mode) => {
    const state = structuredClone(get().state);
    const autoLvl = state.qolUpgrades.qol_auto_loot ?? 0;
    if (mode === 'inventory' && autoLvl < 1) {
      get().pushToast('Upgrade Required', 'Buy Auto-Loot Magnet Lv 1 in the QoL Shop.', 'gold');
      return;
    }
    if (mode === 'bank' && autoLvl < 2) {
      get().pushToast('Upgrade Required', 'Upgrade Auto-Loot Magnet to Lv 2 in the QoL Shop.', 'gold');
      return;
    }
    state.lootRouteMode = mode;
    set({ state });
  },

  setLootCategoryRouting: (enabled, category, mode) => {
    const state = structuredClone(get().state);
    const autoLvl = state.qolUpgrades.qol_auto_loot ?? 0;
    if (enabled && autoLvl < 1) {
      get().pushToast('Upgrade Required', 'Buy Auto-Loot Magnet Lv 1 in the Upgrade Shop.', 'gold');
      return;
    }
    state.lootCategoryRoutingEnabled = enabled;
    if (category && mode) {
      const clamped: LootRouteMode = mode === 'bank' && autoLvl < 2 ? 'inventory' : mode;
      state.lootCategoryRoutes = { ...(state.lootCategoryRoutes ?? {}), [category]: clamped };
    }
    set({ state });
  },

  applyLootRoutePreset: (preset) => {
    const state = structuredClone(get().state);
    const autoLvl = state.qolUpgrades.qol_auto_loot ?? 0;
    if (preset !== 'all_box' && autoLvl < 1) {
      get().pushToast('Upgrade Required', 'Buy Auto-Loot Magnet Lv 1+ in the Upgrade Shop.', 'gold');
      return;
    }
    const dest: LootRouteMode = autoLvl >= 2 ? 'bank' : 'inventory';
    state.lootCategoryRoutingEnabled = true;
    if (preset === 'mats_bank_gear_box') {
      state.lootCategoryRoutes = {
        materials: dest,
        bones: dest,
        food: dest,
        consumables: dest,
        chests: dest,
        gear_normal: 'loot_box',
        gear_rare: 'loot_box',
      };
      get().pushToast('Loot Route Preset Applied', `Mats/Food/Bones/Chests → ${dest === 'bank' ? 'Bank' : 'Inv'} · Gear stays in Loot Box.`, 'emerald');
    } else if (preset === 'all_bank') {
      state.lootCategoryRoutes = {
        materials: dest, bones: dest, food: dest, consumables: dest, chests: dest, gear_normal: dest, gear_rare: dest,
      };
    } else {
      state.lootCategoryRoutingEnabled = false;
      state.lootRouteMode = 'loot_box';
    }
    set({ state });
  },

  // ============ SUPPORT (SHADOW TRIALS AGILITY) ============
  buildAgilityObstacle: (slotIndex, obstacleId) => {
    const state = structuredClone(get().state);
    const obs = AGILITY_OBSTACLES.find((o) => o.id === obstacleId && o.slotIndex === slotIndex);
    if (!obs || state.skills.agility.level < obs.levelReq || state.gold < obs.costGold) return;
    state.gold -= obs.costGold;
    state.agilityCourse = [...state.agilityCourse];
    state.agilityCourse[slotIndex] = obstacleId;
    soundEngine.play('chest');
    set({ state });
  },

  setAgilityTrial: (trialId) => {
    const state = structuredClone(get().state);
    const trial = AGILITY_TRIALS_BY_ID[trialId];
    if (!trial || state.skills.agility.level < trial.levelReq) return;
    state.agilityTrialId = trialId;
    if (state.activeTask?.skillId === 'agility') {
      state.activeTask.actionId = trialId;
      state.activeTask.progressMs = 0;
    }
    set({ state });
  },

  setAgilityStance: (stance) => {
    const state = structuredClone(get().state);
    state.agilityStance = stance;
    set({ state });
  },

  agilityQuickDash: () => {
    const state = structuredClone(get().state);
    if ((state.agilityDashCooldownMs ?? 0) > 0) return;
    const trial = AGILITY_TRIALS_BY_ID[state.agilityTrialId];
    if (!trial || state.skills.agility.level < trial.levelReq) return;
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    const ok = resolveAgilityTrialRun(state, trial.id, mods, ev, Math.random);
    state.agilityDashCooldownMs = 4000;
    refreshMetaLevels(state);
    soundEngine.play(ok ? 'crit' : 'hit');
    for (const n of ev.notifications) get().pushToast(n.title, n.body, n.tone, n.spriteKey);
    set({ state });
  },

  clearAgilitySlot: (slotIndex) => {
    const state = structuredClone(get().state);
    state.agilityCourse = [...state.agilityCourse];
    state.agilityCourse[slotIndex] = null;
    set({ state });
  },

  // ============ REALM SYSTEMS ============
  buyShopUpgrade: (upgradeId) => {
    const state = structuredClone(get().state);
    const def = SHOP_UPGRADES_BY_ID[upgradeId];
    if (!def) return;
    const bucket = def.store === 'qol' ? state.qolUpgrades : state.huntingUpgrades;
    const cur = bucket[upgradeId] ?? 0;
    if (cur >= def.maxLevel) return;
    const cost = upgradeCost(def, cur);
    if (def.currency === 'gold') {
      if (state.gold < cost) return;
      state.gold -= cost;
    } else {
      if (state.huntingTrophies < cost) return;
      state.huntingTrophies -= cost;
    }
    bucket[upgradeId] = cur + 1;
    if (upgradeId === 'qol_bank_slots') state.maxBankSlots += 40;
    if (upgradeId === 'qol_auto_replant') state.autoReplantEnabled = true;
    if (upgradeId === 'qol_auto_open_chests') state.autoOpenChestsEnabled = true;
    if (upgradeId === 'qol_auto_pet') state.autoEquipPetEnabled = true;
    if (upgradeId === 'qol_auto_bury') {
      state.autoBuryBonesEnabled = true;
      autoBuryExistingBones(state, computeModifiers(state));
    }
    if (upgradeId === 'qol_auto_bank_skill') state.autoBankSkillingEnabled = true;
    if (upgradeId === 'qol_auto_faction') state.autoFactionEnabled = true;
    if (upgradeId === 'qol_auto_switch_loadout') {
      state.autoSwitchLoadoutEnabled = true;
      get().pushToast('Tactical Loadout Codex Active', 'Auto-switches between Sets #1–#3 (Melee/Ranged/Magic) vs enemy weakness!', 'violet');
    }
    if (upgradeId === 'qol_auto_sell') {
      state.autoLootRules.autoSellEnabled = true;
      get().pushToast("Merchant's Ledger Active", 'Configure what to auto-sell via Auto-Rules in Bank or Upgrade Shop.', 'gold');
    }
    if (upgradeId === 'qol_auto_salvage') {
      state.autoLootRules.autoSalvageEnabled = true;
      get().pushToast("Runesmith's Crucible Active", 'Configure what to auto-salvage via Auto-Rules in Bank or Upgrade Shop.', 'emerald');
    }
    soundEngine.play('chest');
    get().pushToast(`Upgraded: ${def.name}`, `Level ${cur + 1}/${def.maxLevel}`, 'gold');
    set({ state });
  },

  swearFaction: (factionId) => {
    const state = structuredClone(get().state);
    state.swornFaction = factionId;
    soundEngine.play('loot');
    get().pushToast(`Sworn to ${FACTIONS[factionId].name}`, FACTIONS[factionId].oathBonusLabel, 'gold', 'sys_factions');
    set({ state });
  },

  completeFactionBounty: (factionId, bountyId) => {
    const state = structuredClone(get().state);
    const def = FACTIONS[factionId];
    const b = def.bounties.find((x) => x.id === bountyId);
    if (!b) return;
    if (b.kind === 'donate_gold') {
      if (state.gold < b.targetQty) return;
      state.gold -= b.targetQty;
    } else if (b.kind === 'donate_item' && b.targetItemId) {
      if (!consumeOwnedItem(state, b.targetItemId, b.targetQty)) return;
    } else if (b.kind === 'kills') {
      const baseKills = state.factionKillBountyBase?.[b.id] ?? 0;
      if (state.totalKills - baseKills < b.targetQty) return;
      if (!state.factionKillBountyBase) state.factionKillBountyBase = {};
      state.factionKillBountyBase[b.id] = state.totalKills;
    }
    state.factionRep[factionId] = (state.factionRep[factionId] ?? 0) + b.repReward;
    state.factionBountiesCompleted += 1;
    if (b.goldReward > 0) {
      state.gold += b.goldReward;
      state.totalGoldEarned += b.goldReward;
    }
    soundEngine.play('loot');
    const r = factionRankFromRep(state.factionRep[factionId]);
    get().pushToast(`${def.name} Bounty Done!`, `+${b.repReward} Rep (Rank ${r.rank})`, 'emerald', 'sys_factions');
    set({ state });
  },

  setActivePet: (petId) => {
    const state = structuredClone(get().state);
    if (petId && !state.ownedPets.includes(petId)) return;
    state.activePetId = petId;
    if (petId && state.secondaryPetId === petId) state.secondaryPetId = null;
    soundEngine.play('pet');
    set({ state });
  },

  setSecondaryPet: (petId) => {
    const state = structuredClone(get().state);
    if (state.rebirthCount < 3) {
      get().pushToast('Requires Rebirth 3', 'Unlock the 2nd Companion Slot at Rebirth Tier 3 (Twin Soul).', 'crimson');
      return;
    }
    if (petId && !state.ownedPets.includes(petId)) return;
    if (petId && state.activePetId === petId) state.activePetId = null;
    state.secondaryPetId = petId;
    soundEngine.play('pet');
    set({ state });
  },

  setAttunedWorldEvent: (eventId) => {
    const state = structuredClone(get().state);
    if (state.rebirthCount < 4) {
      get().pushToast('Requires Rebirth 4', 'Unlock World Event Attunement at Rebirth Tier 4 (Leyline Sovereign).', 'crimson');
      return;
    }
    state.attunedWorldEventId = eventId;
    soundEngine.play('tick');
    get().pushToast(eventId ? 'Leyline Attuned!' : 'Returned to Rotating Events', eventId ? 'Selected World Event pinned with +25% bonus power!' : 'World Events now rotate every 15 minutes.', 'violet');
    set({ state });
  },

  toggleAutoEquipPet: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_pet ?? 0) < 1) {
      get().pushToast("Beastcaller's Collar Required", 'Buy it in the Upgrade Shop to auto-equip matching pets.', 'gold');
      return;
    }
    state.autoEquipPetEnabled = !state.autoEquipPetEnabled;
    if (state.autoEquipPetEnabled) {
      const petName = state.activeTask
        ? autoEquipMatchingPet(state, { skillId: state.activeTask.skillId })
        : autoEquipMatchingPet(state, { combatStyle: state.combatStyle });
      if (petName) get().pushToast(`Auto-Equipped: ${petName}`, `Best match for current activity.`, 'violet');
    }
    set({ state });
  },

  claimChallenge: (challengeId) => {
    const state = structuredClone(get().state);
    if (state.claimedChallenges.includes(challengeId)) return;
    const ch = CHALLENGES.find((x) => x.id === challengeId);
    if (!ch) return;
    if (ch.rebirthReq && state.rebirthCount < ch.rebirthReq) return;
    if (getChallengeProgress(state, ch) < ch.target) return;
    state.claimedChallenges.push(ch.id);
    state.gold += ch.rewardGold;
    state.totalGoldEarned += ch.rewardGold;
    if (ch.rewardRebirthShards) state.rebirthShards += ch.rewardRebirthShards;
    if (ch.rewardItems) {
      for (const r of ch.rewardItems) addItemToBank(state, r.itemId, r.qty);
    }
    soundEngine.play('levelup');
    get().pushToast(`Challenge Complete: ${ch.title}`, `${ch.rewardLabel}`, 'gold', 'sys_rebirth');
    set({ state });
  },

  claimAllReadyChallenges: () => {
    const state = structuredClone(get().state);
    let claimed = 0;
    let totalGold = 0;
    let totalShards = 0;
    for (const ch of CHALLENGES) {
      if (state.claimedChallenges.includes(ch.id)) continue;
      if (ch.rebirthReq && state.rebirthCount < ch.rebirthReq) continue;
      if (getChallengeProgress(state, ch) < ch.target) continue;
      state.claimedChallenges.push(ch.id);
      state.gold += ch.rewardGold;
      state.totalGoldEarned += ch.rewardGold;
      totalGold += ch.rewardGold;
      if (ch.rewardRebirthShards) {
        state.rebirthShards += ch.rewardRebirthShards;
        totalShards += ch.rewardRebirthShards;
      }
      if (ch.rewardItems) {
        for (const r of ch.rewardItems) addItemToBank(state, r.itemId, r.qty);
      }
      claimed++;
    }
    if (claimed > 0) {
      soundEngine.play('levelup');
      get().pushToast(
        `Claimed ${claimed} Challenge${claimed > 1 ? 's' : ''}!`,
        `+${totalGold.toLocaleString()}g${totalShards > 0 ? ` · +${totalShards} Shards` : ''}`,
        'gold',
        'sys_rebirth',
      );
      set({ state });
    }
  },

  toggleEmberEcho: (echoId) => {
    const state = structuredClone(get().state);
    const def = EMBER_ECHOES_BY_ID[echoId];
    if (!def) return;
    if (state.rebirthCount < def.rebirthReq) {
      get().pushToast(`Requires Rebirth R${def.rebirthReq}`, `Ascend further to unlock ${def.name}.`, 'crimson');
      return;
    }
    const maxSlots = getUnlockedEchoSlots(state.rebirthCount);
    const cur = [...(state.equippedEmberEchoes ?? [])];
    if (cur.includes(echoId)) {
      state.equippedEmberEchoes = cur.filter((id) => id !== echoId);
      soundEngine.play('tick');
    } else if (cur.length < maxSlots) {
      cur.push(echoId);
      state.equippedEmberEchoes = cur;
      soundEngine.play('levelup');
      get().pushToast(`Equipped Echo: ${def.name}`, def.badgeLabel, 'violet', 'sys_rebirth');
    } else {
      get().pushToast(`Echo Slots Full (${cur.length}/${maxSlots})`, 'Unequip an Ember Echo first or reach higher Rebirth for more slots.', 'gold');
      return;
    }
    set({ state });
  },

  toggleRebirthTrial: (trialId) => {
    const state = structuredClone(get().state);
    if (state.rebirthCount < 1) {
      get().pushToast('Requires Rebirth R1', 'Ascended Trials unlock after your first Rebirth.', 'crimson');
      return;
    }
    const def = REBIRTH_TRIALS_BY_ID[trialId];
    if (!def) return;
    const cur = [...(state.activeRebirthTrials ?? [])];
    if (cur.includes(trialId)) {
      state.activeRebirthTrials = cur.filter((id) => id !== trialId);
      get().pushToast(`Trial Disabled: ${def.name}`, 'Normal rules restored.', 'info');
    } else {
      cur.push(trialId);
      state.activeRebirthTrials = cur;
      get().pushToast(`Trial Active: ${def.name}`, `${def.drawbackLabel} · ${def.rewardLabel}`, 'crimson', 'sys_rebirth');
    }
    soundEngine.play('chest');
    set({ state });
  },

  claimQuest: (questId) => {
    const state = structuredClone(get().state);
    if (state.claimedQuests.includes(questId)) return;
    const q = QUESTS.find((x) => x.id === questId);
    if (!q) return;
    if (q.rebirthReq && state.rebirthCount < q.rebirthReq) return;
    state.claimedQuests.push(questId);
    state.gold += q.rewardGold;
    state.totalGoldEarned += q.rewardGold;
    if (q.rewardSlayerCoins) state.slayerCoins += q.rewardSlayerCoins;
    if (q.rewardRebirthShards) state.rebirthShards += q.rewardRebirthShards;
    for (const r of q.rewardItems) addItemToBank(state, r.itemId, r.qty);
    soundEngine.play('levelup');
    get().pushToast(
      `Quest Complete: ${q.title}`,
      `+${q.rewardGold.toLocaleString()} Gold${q.rewardFrenzySec ? ` & +${q.rewardFrenzySec}s Frenzy Duration!` : ''}`,
      'gold',
    );
    set({ state });
  },

  buyAutoClaimRandomEvents: () => {
    const state = structuredClone(get().state);
    if (state.rebirthCount < 1) {
      get().pushToast('Requires Rebirth 1', 'Ascend once at the Altar of Rebirth to unlock Ember Herald’s Seal.', 'crimson');
      return;
    }
    if (state.autoClaimRandomEventsUnlocked) return;
    const cost = 45;
    if (state.rebirthShards < cost) {
      get().pushToast('Need 45 Rebirth Shards', `You have ${state.rebirthShards} Shards.`, 'crimson');
      return;
    }
    state.rebirthShards -= cost;
    state.autoClaimRandomEventsUnlocked = true;
    state.autoClaimRandomEventsEnabled = true;
    soundEngine.play('rebirth');
    get().pushToast(
      "Ember Herald's Seal Unlocked!",
      'Random Events now auto-claim immediately with +15% bonus Gold & Frenzy charge!',
      'gold',
      'sys_rebirth',
    );
    set({ state });
  },

  toggleAutoClaimRandomEvents: () => {
    const state = structuredClone(get().state);
    if (!state.autoClaimRandomEventsUnlocked) return;
    state.autoClaimRandomEventsEnabled = state.autoClaimRandomEventsEnabled === false;
    set({ state });
  },

  buyAutoEquipBestTool: () => {
    const state = structuredClone(get().state);
    if (state.rebirthCount < 1) {
      get().pushToast('Requires Rebirth 1', "Ascend once at the Altar of Rebirth to unlock Artisan's Toolbelt Sigil.", 'crimson');
      return;
    }
    if (state.autoEquipBestToolUnlocked) return;
    const cost = 35;
    if (state.rebirthShards < cost) {
      get().pushToast('Need 35 Rebirth Shards', `You have ${state.rebirthShards} Shards.`, 'crimson');
      return;
    }
    state.rebirthShards -= cost;
    state.autoEquipBestToolUnlocked = true;
    state.autoEquipBestToolEnabled = true;
    const swapped = autoEquipBestTools(state);
    soundEngine.play('rebirth');
    get().pushToast(
      "Artisan's Toolbelt Sigil Unlocked!",
      swapped.length > 0 ? `Auto-equipped: ${swapped.join(', ')}` : 'Will automatically equip your strongest usable Pickaxe, Hatchet & Rod!',
      'emerald',
      'sys_rebirth',
    );
    set({ state });
  },

  toggleAutoEquipBestTool: () => {
    const state = structuredClone(get().state);
    if (!state.autoEquipBestToolUnlocked) return;
    state.autoEquipBestToolEnabled = state.autoEquipBestToolEnabled === false;
    if (state.autoEquipBestToolEnabled) {
      autoEquipBestTools(state);
    }
    set({ state });
  },

  claimSkillingPieceWithThreads: (itemId) => {
    const state = structuredClone(get().state);
    const item = ITEMS[itemId];
    if (!item || !item.isSkillingGear) return;
    const cost = 4;
    if ((state.artisanThreads ?? 0) < cost) {
      get().pushToast('Need 4 Artisan Threads', `Salvage duplicate skilling gear to earn Threads (you have ${state.artisanThreads ?? 0}).`, 'crimson');
      return;
    }
    state.artisanThreads = (state.artisanThreads ?? 0) - cost;
    const ev = createEmptyTickEvents();
    addItemToBank(state, itemId, 1, ev);
    soundEngine.play('chest');
    get().pushToast('Artisan Exchange!', `Claimed 1× ${item.name} (-${cost} Artisan Threads).`, 'emerald', item.spriteKey);
    set({ state });
  },

  claimContract: (contractId) => {
    const state = structuredClone(get().state);
    const idx = state.contracts.findIndex((c) => c.id === contractId);
    if (idx === -1) return;
    const ct = state.contracts[idx];
    if (ct.claimed || ct.progress < ct.target) return;

    state.gold += ct.rewardGold;
    state.totalGoldEarned += ct.rewardGold;
    if (ct.rewardItemId) {
      addItemToBank(state, ct.rewardItemId, ct.rewardItemQty ?? 1);
    }
    if (ct.rewardSurge && state.frenzyRemainingMs <= 0) {
      const mods = computeModifiers(state);
      const fc = Math.max(1, Math.round(ct.rewardSurge * 0.7));
      state.surgeCharge = Math.min(100, (state.surgeCharge ?? 0) + fc);
      if (state.surgeCharge >= 100) {
        state.surgeCharge = 0;
        state.frenzyRemainingMs = mods.frenzyDurationMs;
        get().pushToast('⚡ GOLDEN FRENZY!', `${Math.round(mods.frenzyDurationMs / 1000)}s: +100% Speed, +50% Double, +35% XP, +30% DMG & 1.45× Emberforged!`, 'gold', 'skill_firemaking');
      }
    }

    const otherKinds = state.contracts.filter((_, i) => i !== idx).map((c) => c.kind);
    state.contracts[idx] = rollContract(state, otherKinds);
    soundEngine.play('chest');
    get().pushToast(
      `Contract Complete!`,
      `+${ct.rewardGold.toLocaleString()}g${ct.rewardItemId ? ` & ${ct.rewardItemQty ?? 1}× ${ITEMS[ct.rewardItemId]?.name}` : ''}`,
      'emerald',
      ct.rewardItemId ? ITEMS[ct.rewardItemId]?.spriteKey : 'item_gold',
    );
    set({ state });
  },

  performRebirth: () => {
    const state = structuredClone(get().state);
    const check = canRebirth(state);
    if (!check.ready) {
      get().pushToast('Not Ready to Rebirth', check.reason, 'crimson');
      return;
    }
    const { shardsEarned, newRebirthCount, eternalsKept } = executeRebirth(state);
    soundEngine.play('rebirth');
    get().pushToast(
      `Rebirth #${newRebirthCount} Complete!`,
      `Earned ${shardsEarned} Rebirth Shards${eternalsKept > 0 ? ` · ${eternalsKept} ∞ Eternal / ❖ Pinnacle item${eternalsKept > 1 ? 's' : ''} carried over!` : ' & permanent multipliers.'}`,
      'gold',
      'sys_rebirth',
    );
    set({ state, view: 'rebirth' });
    void saveGameState(state);
  },

  buyRebirthTalent: (talentId) => {
    const state = structuredClone(get().state);
    const t = REBIRTH_TALENTS.find((x) => x.id === talentId);
    if (!t) return;
    const cur = state.rebirthTalents[talentId] ?? 0;
    if (cur >= t.maxRank) return;
    const cost = rebirthTalentCost(t, cur);
    if (state.rebirthShards < cost) return;
    state.rebirthShards -= cost;
    state.rebirthTalents[talentId] = cur + 1;
    soundEngine.play('levelup');
    set({ state });
  },
}));
