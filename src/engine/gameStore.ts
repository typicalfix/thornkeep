import { create } from 'zustand';
import { ACTIONS_BY_ID } from '../data/actions';
import { AGILITY_TRIALS_BY_ID } from '../data/agilityTrials';
import { AMBUSH_RIVAL_FLEE_MS, AMBUSH_SMUGGLER_FLEE_MS, buildAmbushMonster } from '../data/ambushEvents';
import { getGearSocketCount, isSocketableGear, JEWELS_BY_ID, returnSocketedJewelsForItem, SOCKET_JEWELS } from '../data/socketJewels';
import { isTreasureTrailReadyToClaim, recordTreasureClueProgress, rollTreasureTrail, TREASURE_MAP_TIERS } from '../data/treasureMaps';
import { BATTLEFIELD_AURAS_BY_ID, isBattlefieldAuraUnlocked } from '../data/battlefieldAuras';
import { ensureWorldEventChallenge } from '../data/worldEventChallenges';
import { buildWeeklyTrialEnemy, getActiveWeeklyTrial } from '../data/weeklyTrials';
import { buildScaledDungeonEnemy, COMBAT_ZONES, DUNGEONS_BY_ID, getWorldTierDef, getZoneBossUnlockProgress, MONSTERS, WORLD_BOSSES_BY_ID } from '../data/combat';
import { applyDungeonBoonSelection } from '../data/dungeonBoons';
import {
  BOSS_RUSH_TIERS,
  canUnlockStylePerk,
  COMBAT_STYLE_PERKS_BY_ID,
  ELITE_AFFIXES_BY_ID,
  ELITE_BASE_SPAWN_CHANCE,
  rollEliteAffixes,
  WANTED_CONTRACT_DURATION_MS,
  WANTED_CONTRACT_MAX_MS,
} from '../data/endgameSystems';
import {
  ensureFreshTavernBoard,
  generateTavernRelicDraftCards,
  getMerchantDealPurchased,
  getMerchantDeals,
  getMerchantPurchaseKey,
  getMerchantRerollCost,
  getMerchantRerollCount,
  getMerchantWindow,
  getTavernRelicDraftCost,
  WEEKLY_BONUS_REWARD,
} from '../data/tavernSystems';
import { getDungeonFloorAffix, PET_BOND_THRESHOLDS } from '../data/progressionSystems';
import { rollRandomEvent } from '../data/randomEvents';
import {
  ACHIEVEMENTS,
  DEFAULT_STARTER_KIT,
  ensureFactionOrders,
  FACTION_SHUFFLE_GOLD_COST,
  FACTIONS,
  factionRankFromRep,
  generateFactionOrder,
  generateFreshHouseOrders,
  getFactionCounterValue,
  getMaxHuntingUpgradeRank,
  getQuestProgress,
  getTreasuryOfferCost,
  PETS,
  PETS_BY_ID,
  QUESTS,
  REBIRTH_TALENTS,
  rebirthTalentCost,
  ROYAL_TREASURY_OFFERS,
  SHOP_UPGRADES_BY_ID,
  upgradeCost,
} from '../data/realmSystems';
import {
  CHALLENGES,
  EMBER_ECHOES_BY_ID,
  getChallengeProgress,
  getMaxRefinementForRebirth,
  getRefinementCost,
  getUnlockedEchoSlots,
  REBIRTH_TRIALS_BY_ID,
} from '../data/rebirthMechanics';
import {
  BANK_TAB_RULES_BY_ID,
  getOrderedBankTabItemIds,
  itemMatchesBankRule,
  MAX_BANK_TABS,
  type BankTabPreset,
} from '../data/bankTabRules';
import {
  canAwakenPet,
  createDefaultIncubatorSlots,
  EGG_WARM_REDUCTION_MULT,
  getUnlockedIncubatorSlotCount,
  MYSTERY_EGGS_BY_ID,
  rollEggHatch,
} from '../data/petSystems';
import { getUnlockedCollectionMilestones } from '../data/collectionMilestones';
import {
  BEAST_EXPEDITIONS_BY_ID,
  BEASTCRAFT_SUPPORT_PET_LEVEL,
  createDefaultBeastExpeditions,
  EGG_SHARD_RECIPES,
  EGG_SHARDS_PER_EGG,
  getExpeditionDurationMs,
  getHighestUnlockedExpeditionId,
  getUnlockedBeastExpeditionSlots,
  PET_TREATS_BY_ID,
  pickLowestBondAvailablePet,
} from '../data/beastcraft';
import { hasUnseenChangelog, setLastSeenChangelogInStorage } from '../data/changelog';
import { APP_VERSION } from '../data/version';
import { isValidRaceId, RACES_BY_ID } from '../data/races';
import { DEFAULT_PAINTED_HERO_CONFIG, getDefaultFaceForRace } from '../data/paintedHero';
import { getArtisanThreadCost } from '../data/luckyDropTable';
import { getItemSellValue, ITEMS, MAX_INVENTORY_SLOTS, toShinyId } from '../data/items';
import { matchExclusiveCode } from '../data/exclusiveCodes';
import { detectNewBadgeUnlocks, HERO_BADGES_BY_ID, isBadgeUnlocked } from '../data/badges';
import { detectNewTitleUnlocks, HERO_TITLES_BY_ID, isTitleUnlocked } from '../data/titles';
import { detectNewProgressionUnlocks, getShopUpgradeUnlockInfo, isFeatureUnlocked } from '../data/progressionUnlocks';
import { sortItemEntries, sortRecordByMode } from '../data/itemSort';
import { ALL_SKILL_IDS, SKILLS } from '../data/skills';
import { formatNumber } from '../data/xp';
import {
  applyBlessingPresetToState,
  BLESSING_PRESET_META,
  getMaxActivePrayers,
  getSlayerRerollCost,
  PRAYERS_BY_ID,
  SLAYER_SHOP,
  SLAYER_TIERS,
  SOVEREIGN_SHOP,
} from '../data/supportSystems';
import type {
  AdventureLogEntry,
  AgilityStance,
  AutoFilterMode,
  AutoLootRules,
  BankTabRule,
  BlessingPresetKey,
  BossRushTier,
  BattlefieldAuraId,
  CharacterAppearance,
  ActivityStoppedAlert,
  ChestOpenResult,
  CelebrationPopupsMode,
  CombatFocusTarget,
  EggHatchRevealItem,
  LootRouteCategory,
  WorldTier,
  CombatStyle,
  CombatXpSkill,
  EmberEchoId,
  EggTierId,
  EquipmentSetIndex,
  EquipmentSlot,
  FactionId,
  GameModeId,
  GameSettings,
  GameState,
  LootRouteMode,
  MeleeStance,
  NonCombatSkillId,
  OfflineReport,
  RaceId,
  Rarity,
  RebirthTrialId,
  SkillId,
  SlayerTierDef,
  SortMode,
  ToastItem,
  TreasureMapTier,
  ViewId,
} from '../types/game';
import {
  activateCombatGuard,
  assignSlayerTask,
  autoSwitchEquipmentSetForEnemy,
  COMBAT_XP_OPTIONS_BY_STYLE,
  computePlayerMaxHit,
  eatFood,
  EQUIPMENT_SET_META,
  formatCombatStyleLabel,
  getEffectiveMonsterMaxHp,
  getLoadoutCombatStyle,
  getMonsterVariantStats,
  hasAutoSwitchLoadout,
  isItemAllowedInSet,
  resolveBossRushMonster,
  rollMonsterVariant,
  sanitizeCombatXpTargets,
  syncBountyHelmForCombat,
  tickCombat,
  triggerCombatSpecial,
} from './combatEngine';
import { computeModifiers, formatFrenzySummary } from './modifiers';
import {
  applyBestGearToLoadout,
  autoEquipSkillingSetForSkill,
  getLoadoutUpgrades,
  getMaxSlotEmpowerRank,
  getSlotEmpowerCost,
  inferSkillingSetSkill,
  runAutoEquipBestSweep,
  scoreItemPower,
} from './itemHelpers';
import { simulateOfflineProgress } from './offlineEngine';
import { canRebirth, executeRebirth } from './rebirthEngine';
import {
  AUTO_DISASSEMBLE_SPARE_ACTION_ID,
  DISASSEMBLE_ACTION_PREFIX,
  findNextSpareGearToDisassemble,
  isSalvageableItem,
  ONE_TIME_BOUNTY_GEAR_IDS,
  previewAutoRulesOnBank,
} from './salvageEngine';
import {
  createInitialState,
  deleteSaveSlot,
  duplicateSaveSlot as duplicateSaveSlotFile,
  getLastActiveSaveSlot,
  importSaveString,
  listSaveSlots,
  loadAccountExclusives,
  loadGameState,
  mergeAccountExclusivesIntoState,
  saveAccountExclusives,
  saveGameState,
  setLastActiveSaveSlot,
  type SaveSlotSummary,
} from './saveManager';
import {
  addItemOrAutoOpenChest,
  addItemToBank,
  addItemToInventory,
  addSkillXp,
  autoEquipBestTools,
  autoEquipMatchingPet,
  checkCollectionMilestoneUnlock,
  claimBeastExpedition,
  consumeItemFromBank,
  consumeOwnedItem,
  createEmptyTickEvents,
  getOwnedQty,
  grantPetBondXp,
  harvestPlotInternal,
  refreshMetaLevels,
  resolveAgilityTrialRun,
  rollChestLoot,
  salvageItemInState,
  tickBeastExpeditions,
  tickIncubatorSlots,
  tickSkillTask,
  type TickEvents,
} from './skillEngine';
import {
  autoBuryExistingBones,
  autoSwitchMatchingFaction,
  checkAchievements,
  cloneTickState,
  collectAllReadyInState,
  inferLogCategory,
  syncMusicMood,
} from './storeHelpers';
import { soundEngine } from './soundEngine';
import {
  getAvailableBankMap,
  getAvailableInventoryMap,
  getStorageBreakdown,
  getWornReservedCount,
  relocateWornCopiesFromInventoryToBank,
} from './wornStorage';

export { autoEquipMatchingPet } from './skillEngine';
export { autoSwitchMatchingFaction } from './storeHelpers';

let toastSeq = 1;
const toastTimers = new Map<number, ReturnType<typeof setTimeout>>();
let logSeq = 1;
let rareBannerSeq = 1;
let skillPopSeq = 1;
let dropBeamSeq = 1;
let levelUpBurstSeq = 1;

export interface SkillPopItem {
  id: number;
  skillId: SkillId;
  label: string;
  sublabel?: string;
  spriteKey?: string;
  spriteFilter?: string;
  tone: 'emerald' | 'gold' | 'violet' | 'cyan';
  sparkle?: boolean;
  lane: number;
  createdAt: number;
}

export function collectSkillPopsFromTick(
  state: GameState,
  ev: Pick<TickEvents, 'xpGained' | 'itemsGained' | 'goldGained' | 'masterworkProcs' | 'shadowstepTriggered'>,
  nowMs: number,
  nextId: () => number,
): SkillPopItem[] {
  if (state.settings.calmVisuals || !state.activeTask) return [];
  const sid = state.activeTask.skillId;
  const xp = Math.floor(ev.xpGained[sid] ?? 0);
  const mw = ev.masterworkProcs?.[sid] ?? 0;
  const gold = Math.floor(ev.goldGained ?? 0);
  const gained = Object.entries(ev.itemsGained).filter(([, q]) => q > 0);
  if (xp <= 0 && mw <= 0 && gold <= 0 && gained.length === 0 && !ev.shadowstepTriggered) {
    return [];
  }

  const pops: SkillPopItem[] = [];
  if (mw > 0) {
    const id = nextId();
    pops.push({
      id,
      skillId: sid,
      label: mw > 1 ? `★ MASTERWORK ×${mw}!` : '★ MASTERWORK!',
      sublabel: xp > 0 ? `+${formatNumber(xp)} XP` : undefined,
      tone: 'gold',
      sparkle: true,
      lane: id % 4,
      createdAt: nowMs,
    });
  } else if (ev.shadowstepTriggered) {
    const id = nextId();
    pops.push({
      id,
      skillId: sid,
      label: '⚡ SHADOWSTEP!',
      sublabel: 'Free bonus lap!',
      tone: 'violet',
      sparkle: true,
      lane: id % 4,
      createdAt: nowMs,
    });
  }

  if (gained.length > 0) {
    const sorted = gained.sort((a, b) => (ITEMS[b[0]]?.value ?? 0) - (ITEMS[a[0]]?.value ?? 0));
    const [topId, topQty] = sorted[0];
    const it = ITEMS[topId];
    const id = nextId();
    const isFrenzy = state.frenzyRemainingMs > 0;
    pops.push({
      id,
      skillId: sid,
      label: `+${formatNumber(topQty)} ${it?.name ?? topId}`,
      sublabel:
        mw === 0 && xp > 0
          ? `+${formatNumber(xp)} XP`
          : gained.length > 1
            ? `+${gained.length - 1} more`
            : undefined,
      spriteKey: it?.spriteKey,
      spriteFilter: it?.spriteFilter,
      tone: isFrenzy ? 'gold' : 'emerald',
      sparkle: isFrenzy,
      lane: id % 4,
      createdAt: nowMs,
    });
  } else if (gold > 0) {
    const id = nextId();
    const isFrenzy = state.frenzyRemainingMs > 0;
    pops.push({
      id,
      skillId: sid,
      label: `+${formatNumber(gold)} Gold`,
      sublabel: mw === 0 && xp > 0 ? `+${formatNumber(xp)} XP` : undefined,
      spriteKey: 'item_gold',
      tone: 'gold',
      sparkle: isFrenzy,
      lane: id % 4,
      createdAt: nowMs,
    });
  } else if (xp > 0 && mw === 0) {
    const id = nextId();
    pops.push({
      id,
      skillId: sid,
      label: `+${formatNumber(xp)} XP`,
      spriteKey: `skill_${sid}`,
      tone: 'emerald',
      lane: id % 4,
      createdAt: nowMs,
    });
  }

  return pops.slice(0, 2);
}

export type CombatDropBeamTier = 'chest' | 'unique' | 'emberforged' | 'pet' | 'eternal' | 'pinnacle';

export interface CombatDropBeamEvent {
  seq: number;
  tier: CombatDropBeamTier;
  label: string;
  itemName: string;
}

export function detectCombatDropBeamFromTick(
  ev: Pick<TickEvents, 'rareHighlights' | 'petsFound' | 'itemsGained'>,
  nextSeq: () => number,
): CombatDropBeamEvent | null {
  const candidateIds = new Set<string>([...ev.rareHighlights, ...Object.keys(ev.itemsGained).filter((id) => (ev.itemsGained[id] ?? 0) > 0)]);
  for (const id of candidateIds) {
    const it = ITEMS[id];
    if (it?.isPinnacle) {
      return { seq: nextSeq(), tier: 'pinnacle', label: '❖ PINNACLE DROP!', itemName: it.name };
    }
  }
  for (const id of candidateIds) {
    const it = ITEMS[id];
    if (it?.isEternal) {
      return { seq: nextSeq(), tier: 'eternal', label: '∞ ETERNAL DROP!', itemName: it.name };
    }
  }
  if (ev.petsFound.length > 0) {
    const pet = PETS_BY_ID[ev.petsFound[0]];
    if (pet) {
      return { seq: nextSeq(), tier: 'pet', label: '🐾 COMPANION PET!', itemName: pet.name };
    }
  }
  for (const id of candidateIds) {
    const it = ITEMS[id];
    if (it?.uniqueDropFrom) {
      return { seq: nextSeq(), tier: 'unique', label: '★ UNIQUE DROP!', itemName: it.name };
    }
  }
  for (const id of candidateIds) {
    const it = ITEMS[id];
    if (it?.isShiny) {
      return { seq: nextSeq(), tier: 'emberforged', label: '✨ EMBERFORGED!', itemName: it.name };
    }
  }
  for (const [id, qty] of Object.entries(ev.itemsGained)) {
    if ((qty ?? 0) <= 0) continue;
    const it = ITEMS[id];
    if (it?.isTreasureMap) {
      return { seq: nextSeq(), tier: 'unique', label: '🗺 TREASURE MAP!', itemName: it.name };
    }
    if (it?.kind === 'chest') {
      return { seq: nextSeq(), tier: 'chest', label: '🧰 TREASURE CHEST!', itemName: it.name };
    }
  }
  return null;
}

export type LevelUpBurstTier = 'normal' | 'milestone' | 'max100';

export interface LevelUpBurstEvent {
  id: number;
  skillId: SkillId;
  skillName: string;
  spriteKey: string;
  fromLevel: number;
  toLevel: number;
  tier: LevelUpBurstTier;
}

export function detectLevelUpBurstFromTick(
  ev: Pick<TickEvents, 'levelsGained'>,
  nextId: () => number,
): LevelUpBurstEvent | null {
  if (ev.levelsGained.length === 0) return null;
  let best = ev.levelsGained[0];
  let bestRank = best.to >= 100 ? 3 : best.to % 5 === 0 ? 2 : 1;
  for (let i = 1; i < ev.levelsGained.length; i++) {
    const cur = ev.levelsGained[i];
    const rank = cur.to >= 100 ? 3 : cur.to % 5 === 0 ? 2 : 1;
    if (rank > bestRank || (rank === bestRank && cur.to > best.to)) {
      best = cur;
      bestRank = rank;
    }
  }
  const tier: LevelUpBurstTier = bestRank === 3 ? 'max100' : bestRank === 2 ? 'milestone' : 'normal';
  const skillDef = SKILLS[best.skillId];
  return {
    id: nextId(),
    skillId: best.skillId,
    skillName: skillDef?.name ?? best.skillId,
    spriteKey: `skill_${best.skillId}`,
    fromLevel: best.from,
    toLevel: best.to,
    tier,
  };
}

export type CelebrationBurstKind =
  | 'level_up'
  | 'pet'
  | 'emberforged'
  | 'unique'
  | 'eternal'
  | 'pinnacle'
  | 'treasure_map'
  | 'bounty'
  | 'achievement'
  | 'record';

export interface CelebrationBurstEvent {
  id: number;
  kind: CelebrationBurstKind;
  tier: LevelUpBurstTier;
  eyebrow: string;
  title: string;
  pill: string;
  spriteKey: string;
  spriteFilter?: string;
}

export function shouldShowCelebrationBurst(
  kind: CelebrationBurstKind,
  tier: LevelUpBurstTier,
  mode: CelebrationPopupsMode | undefined,
): boolean {
  if (mode === 'off') return false;
  if (mode === 'rare_only') {
    if (
      kind === 'pinnacle' ||
      kind === 'eternal' ||
      kind === 'pet' ||
      kind === 'unique' ||
      kind === 'emberforged' ||
      kind === 'treasure_map' ||
      kind === 'record'
    ) {
      return true;
    }
    return kind === 'level_up' && tier === 'max100';
  }
  return true;
}

export function collectCelebrationBurstsFromTick(
  ev: Pick<TickEvents, 'levelsGained' | 'rareHighlights' | 'petsFound' | 'itemsGained' | 'notifications'> & {
    recordsBroken?: TickEvents['recordsBroken'];
  },
  mode: CelebrationPopupsMode | undefined,
  nextId: () => number,
): CelebrationBurstEvent[] {
  if (mode === 'off') return [];
  const out: CelebrationBurstEvent[] = [];
  const pushIfAllowed = (evItem: Omit<CelebrationBurstEvent, 'id'>) => {
    if (out.length >= 3) return;
    if (!shouldShowCelebrationBurst(evItem.kind, evItem.tier, mode)) return;
    out.push({ ...evItem, id: nextId() });
  };

  // 1. Level-up burst (highest level / milestone priority)
  const lvl = detectLevelUpBurstFromTick(ev, () => 0);
  if (lvl) {
    pushIfAllowed({
      kind: 'level_up',
      tier: lvl.tier,
      eyebrow:
        lvl.tier === 'max100'
          ? '👑 GRAND MASTERY · LEVEL 100!'
          : lvl.tier === 'milestone'
            ? '✦ SKILL MILESTONE!'
            : 'LEVEL UP!',
      title: lvl.skillName,
      pill: `Lv ${lvl.fromLevel} → ${lvl.toLevel}`,
      spriteKey: lvl.spriteKey,
    });
  }

  // 2. Pets found
  const seenPets = new Set<string>();
  for (const petId of ev.petsFound) {
    if (seenPets.has(petId)) continue;
    seenPets.add(petId);
    const pet = PETS_BY_ID[petId];
    if (!pet) continue;
    pushIfAllowed({
      kind: 'pet',
      tier: 'max100',
      eyebrow: '🐾 NEW COMPANION PET!',
      title: pet.name,
      pill: pet.companionSkillName,
      spriteKey: pet.spriteKey,
      spriteFilter: pet.spriteFilter,
    });
  }

  // 3. Rare gear & Treasure Maps (Pinnacle > Eternal > Unique > Emberforged > Map)
  const itemIds = new Set<string>([
    ...ev.rareHighlights,
    ...Object.keys(ev.itemsGained).filter((id) => (ev.itemsGained[id] ?? 0) > 0),
  ]);
  const rankedItems: Array<{ priority: number; ev: Omit<CelebrationBurstEvent, 'id'> }> = [];
  for (const id of itemIds) {
    const it = ITEMS[id];
    if (!it) continue;
    if (it.isPinnacle) {
      rankedItems.push({
        priority: 5,
        ev: {
          kind: 'pinnacle',
          tier: 'max100',
          eyebrow: '❖ PINNACLE RELIC!',
          title: it.name,
          pill: 'Rebirth-Safe Mythic',
          spriteKey: it.spriteKey,
          spriteFilter: it.spriteFilter,
        },
      });
    } else if (it.isEternal) {
      rankedItems.push({
        priority: 4,
        ev: {
          kind: 'eternal',
          tier: 'max100',
          eyebrow: '∞ ETERNAL GEAR!',
          title: it.name,
          pill: 'Rebirth-Safe Forever',
          spriteKey: it.spriteKey,
          spriteFilter: it.spriteFilter,
        },
      });
    } else if (it.uniqueDropFrom) {
      rankedItems.push({
        priority: 3,
        ev: {
          kind: 'unique',
          tier: 'milestone',
          eyebrow: '★ UNIQUE DROP!',
          title: it.name,
          pill: it.rarity.toUpperCase(),
          spriteKey: it.spriteKey,
          spriteFilter: it.spriteFilter,
        },
      });
    } else if (it.isShiny) {
      rankedItems.push({
        priority: 2,
        ev: {
          kind: 'emberforged',
          tier: 'normal',
          eyebrow: '✨ EMBERFORGED!',
          title: it.name,
          pill: '+20% Base Stats',
          spriteKey: it.spriteKey,
          spriteFilter: it.spriteFilter,
        },
      });
    } else if (it.isTreasureMap) {
      rankedItems.push({
        priority: 1,
        ev: {
          kind: 'treasure_map',
          tier: 'milestone',
          eyebrow: '🗺 TREASURE MAP!',
          title: it.name,
          pill: '3-Step Clue Trail',
          spriteKey: it.spriteKey,
          spriteFilter: it.spriteFilter,
        },
      });
    }
  }
  rankedItems.sort((a, b) => b.priority - a.priority);
  for (const r of rankedItems) {
    pushIfAllowed(r.ev);
  }

  // 4. Live Personal-Best Record Pop-ups
  for (const rb of ev.recordsBroken ?? []) {
    pushIfAllowed({
      kind: 'record',
      tier: 'milestone',
      eyebrow: '🏆 NEW PERSONAL RECORD!',
      title: rb.title,
      pill: rb.detail,
      spriteKey: rb.spriteKey,
    });
  }

  // 5. Bounty Contracts & Achievements from notifications
  for (const n of ev.notifications) {
    if (n.title === '👑 Boss Contract Complete!' || n.title === 'Bounty Contract Complete!') {
      const isBoss = n.title.includes('Boss');
      pushIfAllowed({
        kind: 'bounty',
        tier: isBoss ? 'milestone' : 'normal',
        eyebrow: isBoss ? '👑 BOSS CONTRACT!' : '🎯 BOUNTY COMPLETE!',
        title: n.title.replace(/^👑\s*/, ''),
        pill: n.body ?? 'Contract Paid',
        spriteKey: n.spriteKey ?? 'skill_slayer',
      });
    } else if (n.title.startsWith('Achievement: ')) {
      pushIfAllowed({
        kind: 'achievement',
        tier: 'milestone',
        eyebrow: '🏅 ACHIEVEMENT UNLOCKED!',
        title: n.title.replace(/^Achievement:\s*/, ''),
        pill: (n.body ?? '').replace(/^Reward:\s*/, '') || 'Permanent Bonus',
        spriteKey: n.spriteKey ?? 'sys_factions',
      });
    }
  }

  return out;
}

export interface RareDropBannerItem {
  id: number;
  kind: 'pinnacle' | 'eternal' | 'pet';
  name: string;
  badgeLabel: string;
  subtitle: string;
  spriteKey: string;
  spriteFilter?: string;
  tone: 'violet' | 'emerald' | 'cyan';
  targetView: ViewId;
  createdAt: number;
}

const VALID_VIEWS = new Set<string>([
  'home',
  'guide',
  'wiki',
  'combat',
  'dungeons',
  'bosses',
  'bank',
  'forge',
  'collection',
  'log',
  'shop',
  'factions',
  'pets',
  'quests',
  'tavern',
  'stats',
  'rebirth',
  ...ALL_SKILL_IDS,
]);

export function resolveRestoredView(state: GameState): ViewId {
  const saved = state.settings.lastView;
  if (saved && VALID_VIEWS.has(saved) && isFeatureUnlocked(state, saved)) {
    return saved;
  }
  return 'home';
}

export function collectRareDropBannersFromTick(
  state: GameState,
  ev: Pick<TickEvents, 'rareHighlights' | 'petsFound'>,
  nowMs: number,
  nextId: () => number,
): RareDropBannerItem[] {
  if (state.settings.rareDropBanners === false) return [];
  const items: RareDropBannerItem[] = [];
  const seen = new Set<string>();

  for (const petId of ev.petsFound) {
    const pet = PETS_BY_ID[petId];
    if (!pet) continue;
    const key = `pet:${pet.name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({
      id: nextId(),
      kind: 'pet',
      name: pet.name,
      badgeLabel: 'NEW COMPANION PET',
      subtitle: pet.passiveLabel,
      spriteKey: pet.spriteKey,
      tone: 'emerald',
      targetView: 'pets',
      createdAt: nowMs,
    });
  }

  for (const itemId of ev.rareHighlights) {
    const it = ITEMS[itemId];
    if (!it) continue;
    if (it.isPinnacle) {
      const key = `pinnacle:${it.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({
        id: nextId(),
        kind: 'pinnacle',
        name: it.name,
        badgeLabel: '❖ PINNACLE ULTRA-UNIQUE',
        subtitle: 'Locked & Rebirth-Safe relic',
        spriteKey: it.spriteKey,
        spriteFilter: it.spriteFilter,
        tone: 'violet',
        targetView: 'bank',
        createdAt: nowMs,
      });
    } else if (it.isEternal) {
      const key = `eternal:${it.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({
        id: nextId(),
        kind: 'eternal',
        name: it.name,
        badgeLabel: '∞ ETERNAL RELIC',
        subtitle: 'Rebirth-Safe forged gear',
        spriteKey: it.spriteKey,
        spriteFilter: it.spriteFilter,
        tone: 'cyan',
        targetView: 'bank',
        createdAt: nowMs,
      });
    }
  }

  return items;
}

function hatchOneSlotInState(
  state: GameState,
  slotIndex: number,
  evOut?: TickEvents,
): EggHatchRevealItem | null {
  const slot = state.incubatorSlots?.[slotIndex];
  if (!slot || !slot.eggId || !slot.ready) return null;
  const eggDef = MYSTERY_EGGS_BY_ID[slot.eggId];
  if (!eggDef) return null;

  const ev = evOut ?? createEmptyTickEvents();
  const prevMs = getUnlockedCollectionMilestones(state).length;
  if (!state.eggDupeStreak) state.eggDupeStreak = {};

  const hatchResult = rollEggHatch(state, eggDef, PETS, Math.random);

  // Clear incubator slot
  slot.eggId = null;
  slot.elapsedMs = 0;
  slot.hatchTimeMs = 0;
  slot.ready = false;
  slot.warmed = false;
  state.totalEggsHatched = (state.totalEggsHatched ?? 0) + 1;

  if (!hatchResult.isDuplicate && hatchResult.petId) {
    const pet = PETS.find((p) => p.id === hatchResult.petId)!;
    state.ownedPets.push(pet.id);
    if (!state.activePetId) state.activePetId = pet.id;
    if (state.petDryCounts) delete state.petDryCounts[pet.id];
    state.eggDupeStreak[eggDef.id] = 0;
    checkCollectionMilestoneUnlock(state, prevMs, ev);
    return {
      eggId: eggDef.id,
      eggName: eggDef.name,
      eggSpriteKey: eggDef.spriteKey,
      eggColor: eggDef.color,
      isDuplicate: false,
      pityTriggered: hatchResult.pityTriggered,
      petId: pet.id,
      petName: pet.name,
      petSpriteKey: pet.spriteKey,
      petSpriteFilter: pet.spriteFilter,
      petPassiveLabel: pet.passiveLabel,
      petSkillName: pet.companionSkillName,
    };
  }

  const nextStreak = (state.eggDupeStreak[eggDef.id] ?? 0) + 1;
  state.eggDupeStreak[eggDef.id] = nextStreak;
  if (!state.petBondXp) state.petBondXp = {};
  const targetPetId = state.activePetId ?? state.ownedPets[0];
  if (targetPetId) {
    state.petBondXp[targetPetId] = (state.petBondXp[targetPetId] ?? 0) + eggDef.dupeBondXp;
  }
  addItemToBank(state, 'ess_ember_dust', eggDef.dupeDust, ev);
  state.gold += eggDef.dupeGold;
  state.totalGoldEarned += eggDef.dupeGold;
  return {
    eggId: eggDef.id,
    eggName: eggDef.name,
    eggSpriteKey: eggDef.spriteKey,
    eggColor: eggDef.color,
    isDuplicate: true,
    pityTriggered: false,
    dupeBondXp: eggDef.dupeBondXp,
    dupeTargetPetName: targetPetId ? PETS.find((p) => p.id === targetPetId)?.name : undefined,
    dupeDust: eggDef.dupeDust,
    dupeGold: eggDef.dupeGold,
    pityStreak: nextStreak,
  };
}
function runAllAutoEquips(state: GameState): string[] {
  const results: string[] = [];
  if (state.autoEquipBestToolUnlocked && state.autoEquipBestToolEnabled !== false) {
    const tools = autoEquipBestTools(state);
    for (const t of tools) results.push(t);
  }
  const unlockedSets = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
  const hasWardrobe =
    (state.qolUpgrades.qol_auto_skilling_gear ?? 0) >= 1 &&
    state.autoEquipSkillingGearEnabled !== false &&
    unlockedSets >= 4;
  if (hasWardrobe && state.activeTask) {
    const res = autoEquipSkillingSetForSkill(state, state.activeTask.skillId);
    if (res.swappedSlots.length > 0) {
      results.push(
        res.setName && res.setPiecesEquipped > 0
          ? `${res.setName} (${res.setPiecesEquipped}/4)`
          : res.swappedSlots.join(', '),
      );
    }
  }
  if ((state.qolUpgrades.qol_auto_equip_best ?? 0) >= 1 && state.autoEquipBestGearEnabled !== false) {
    results.push(...runAutoEquipBestSweep(state));
  }
  relocateWornCopiesFromInventoryToBank(state);
  return results;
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

export type WikiTabId = 'all' | 'items' | 'monsters' | 'skills' | 'companions' | 'mechanics';

export interface WikiDeepLink {
  tab?: WikiTabId;
  skillId?: SkillId;
  itemId?: string;
  monsterId?: string;
  query?: string;
}

export interface GameStore {
  state: GameState;
  view: ViewId;
  wikiTarget: WikiDeepLink | null;
  hydrated: boolean;
  lastSavedAtUi: number;
  offlineReport: OfflineReport | null;
  chestResult: ChestOpenResult | null;
  eggHatchReveal: EggHatchRevealItem[] | null;
  eggHatchRevealSeq: number;
  activityStoppedAlert: ActivityStoppedAlert | null;
  rareDropBannerQueue: RareDropBannerItem[];
  combatDropBeam: CombatDropBeamEvent | null;
  levelUpBurst: LevelUpBurstEvent | null;
  celebrationQueue: CelebrationBurstEvent[];
  skillPopFeed: SkillPopItem[];
  focusedCombatTarget: CombatFocusTarget | null;
  shopTab: 'upgrades' | 'caravan' | 'treasury';
  toasts: ToastItem[];
  saveSlots: SaveSlotSummary[];
  showSaveModal: boolean;
  showCharacterEditor: boolean;
  showAutoLootModal: boolean;
  showCreditsModal: boolean;
  showChangelogModal: boolean;
  showWelcomeGuideModal: boolean;
  showTitlesModal: boolean;
  titlesModalTab: 'titles' | 'badges';
  updateStatus: {
    checking: boolean;
    message: string;
    url?: string;
    isNewer?: boolean;
    downloadUrl?: string;
    assetName?: string;
    assetSize?: number;
    expectedSha256?: string;
    canAutoReplace?: boolean;
    latestTag?: string;
  } | null;
  updateDownloadProgress: {
    active: boolean;
    phase: string;
    pct: number;
    message: string;
    error?: boolean;
  } | null;
  checkForUpdates: () => Promise<void>;
  downloadAndApplyUpdate: () => Promise<void>;
  sessionNewTitleIds: string[];
  sessionNewBadgeIds: string[];
  previousSaveSlot: number | null;
  showEmptySlotLanding: boolean;

  setView: (view: ViewId) => void;
  openWikiTarget: (target: WikiDeepLink) => void;
  clearWikiTarget: () => void;
  setShowSaveModal: (open: boolean) => void;
  setShowCharacterEditor: (open: boolean) => void;
  setShowAutoLootModal: (open: boolean) => void;
  setShowCreditsModal: (open: boolean) => void;
  setShowChangelogModal: (open: boolean) => void;
  markChangelogSeen: () => void;
  setShowWelcomeGuideModal: (open: boolean) => void;
  setShowTitlesModal: (open: boolean, tab?: 'titles' | 'badges') => void;
  setTitlesModalTab: (tab: 'titles' | 'badges') => void;
  togglePinnedBadge: (badgeId: string) => void;
  redeemExclusiveCode: (rawCode: string) => Promise<{ ok: boolean; message: string; packName?: string }>;
  cancelCharacterCreation: () => Promise<void>;
  resumeCharacterCreation: () => void;
  dismissOfflineReport: () => void;
  dismissChestResult: () => void;
  dismissEggHatchReveal: () => void;
  dismissActivityStoppedAlert: () => void;
  dismissRareDropBanner: (id?: number) => void;
  dismissLevelUpBurst: (id?: number) => void;
  dismissCelebrationBurst: (id?: number) => void;
  focusCombatEnemy: (opts: { zoneId?: string; monsterId?: string; bossId?: string }) => void;
  clearFocusedCombatTarget: () => void;
  setShopTab: (tab: 'upgrades' | 'caravan' | 'treasury') => void;
  dismissToast: (id: number) => void;
  pushToast: (title: string, body?: string, tone?: ToastItem['tone'], spriteKey?: string) => void;
  clearAdventureLog: () => void;

  // Character Creator
  completeCharacterCreation: (name: string, appearance: CharacterAppearance, applyStarterKit: boolean, gameMode?: GameModeId, raceId?: RaceId) => void;
  updateCharacterAppearance: (name: string, appearance: CharacterAppearance) => void;
  chooseRaceOnce: (raceId: RaceId, applyMatchingFace?: boolean) => void;
  setActiveTitle: (titleId: string | null) => void;

  initGame: () => Promise<void>;
  startLoop: () => void;
  stopLoop: () => void;
  saveNow: () => Promise<void>;
  switchSaveSlot: (slot: number) => Promise<void>;
  duplicateSaveSlot: (fromSlot: number, toSlot: number) => Promise<void>;
  convertSaveToTurbo: (slot: number) => Promise<void>;
  resetSlot: (slot: number) => Promise<void>;
  importSave: (b64: string) => Promise<boolean>;
  updateSettings: (partial: Partial<GameSettings>) => void;
  cycleNextMusicTrack: () => void;

  // Skilling
  startSkillAction: (skillId: NonCombatSkillId, actionId: string) => void;
  startDisassemblyQueue: (itemId: string) => void;
  startAutoDisassembleSpare: () => void;
  toggleSecondaryTree: (actionId: string) => void;
  stopActivity: () => void;

  // Cultivating
  plantSeed: (plotId: string, seedId: string, applyCompost?: boolean) => void;
  harvestPlot: (plotId: string) => void;
  harvestAllPlots: () => void;
  unlockPlot: (plotId: string) => void;
  toggleAutoReplant: () => void;
  toggleAutoPlantEmpty: () => void;
  toggleAutoCompost: () => void;
  setFarmPreferredSeed: (plotType: 'allotment' | 'herb' | 'spirit', pref: string) => void;

  // Combat
  startZoneCombat: (zoneId: string, monsterId: string) => void;
  startDungeon: (dungeonId: string, startFloor?: number) => void;
  chooseDungeonBoon: (boonId: string) => void;
  startWorldBoss: (bossId: string) => void;
  startBossRush: (tier: BossRushTier) => void;
  startWeeklyTrial: () => void;
  unlockStylePerk: (perkId: string) => void;
  claimTavernBounty: (bountyId: string) => void;
  claimTavernWeeklyBonus: () => void;
  buyMerchantDeal: (dealId: string) => void;
  rerollMerchantDeals: () => void;
  pickTavernRelicDraftCard: (cardIndex: number, currency: 'gold' | 'marks') => void;
  setCombatStyle: (style: CombatStyle) => void;
  setMeleeStance: (stance: MeleeStance) => void;
  toggleCombatXpSkill: (skillId: CombatXpSkill) => void;
  toggleAutoEat: () => void;
  toggleAutoSpecial: () => void;
  triggerSpecialAttack: () => void;
  triggerCombatGuard: () => void;
  collectAllReady: () => void;
  manualEat: () => void;
  equipFood: (itemId: string) => void;
  togglePrayer: (prayerId: string) => void;
  saveBlessingPreset: (presetKey: BlessingPresetKey) => void;
  applyBlessingPreset: (presetKey: BlessingPresetKey) => void;
  clearBlessingPreset: (presetKey: BlessingPresetKey) => void;
  toggleAutoSwitchBlessings: () => void;
  buryBones: (itemId: string, qty: number) => void;
  setDungeonAutoExit: (dungeonId: string, floor: number) => void;
  toggleDungeonHardcore: (dungeonId: string) => void;
  takeSlayerTask: (tier: SlayerTierDef['id']) => void;
  rerollSlayerTask: (targetTier?: SlayerTierDef['id']) => void;
  buySlayerItem: (shopId: string, qty?: number) => void;
  buySovereignItem: (shopId: string, qty?: number) => void;
  setAttunedBoss: (bossId: string | null) => void;
  setWorldTier: (tier: WorldTier) => void;
  toggleAutoSlayer: () => void;
  toggleAutoSwitchLoadout: () => void;
  toggleAutoEquipBountyHelm: () => void;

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
  openChest: (chestId: string, qty: number, source?: 'inventory' | 'bank') => void;
  toggleAutoOpenChests: () => void;
  empowerEquipmentSlot: (slot: EquipmentSlot) => void;
  equipBestForLoadout: (setIdx?: EquipmentSetIndex) => void;
  toggleAutoEquipBestGear: () => void;
  toggleAutoEquipSkillingGear: () => void;
  equipSkillingSetForSkill: (skillId: NonCombatSkillId) => void;
  toggleAutoRestockPotion: () => void;
  undoLastSale: () => void;
  toggleAutoBuryBones: () => void;
  toggleAutoBankSkilling: () => void;
  toggleAutoFaction: () => void;
  toggleBankPlaceholders: () => void;
  clearBankPlaceholder: (itemId: string) => void;
  clearAllBankPlaceholders: () => void;
  togglePinView: (viewId: ViewId) => void;
  claimRandomEvent: () => void;
  claimWorldEventChallenge: () => void;
  setBattlefieldAura: (auraId: BattlefieldAuraId) => void;
  dismissRandomEvent: () => void;
  engagePendingAmbush: () => void;
  dismissPendingAmbush: () => void;
  startTreasureMap: (tier: TreasureMapTier) => void;
  claimTreasureTrail: () => void;
  abandonTreasureTrail: () => void;
  claimDailyTribute: () => void;
  refineItem: (itemId: string, steps?: number) => void;
  craftSocketJewel: (jewelId: string) => void;
  socketJewel: (itemId: string, socketIndex: number, jewelId: string) => void;
  unsocketJewel: (itemId: string, socketIndex: number) => void;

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
  setAgilityTrial: (trialId: string) => void;
  setAgilityStance: (stance: AgilityStance) => void;

  // Realm Systems
  buyShopUpgrade: (upgradeId: string) => void;
  buyTreasuryOffer: (offerId: string, qty?: number) => void;
  swearFaction: (factionId: FactionId) => void;
  completeFactionBounty: (factionId: FactionId, bountyId: string) => void;
  completeFactionOrder: (factionId: FactionId, orderId: string, turnInAll?: boolean) => void;
  shuffleFactionOrders: (factionId: FactionId) => void;
  syncDailyFactionOrders: () => void;
  setActivePet: (petId: string | null) => void;
  setSecondaryPet: (petId: string | null) => void;
  setSupportPet: (petId: string | null) => void;
  toggleBeastcraftBait: () => void;
  toggleBeastAutoDispatch: () => void;
  startBeastExpedition: (slotIndex: number, missionId: import('../types/game').BeastExpeditionId, petId: string | null) => void;
  dispatchAllIdleExpeditionsLowestBond: (preferredMissionBySlot?: Record<number, string>) => void;
  claimBeastExpeditionSlot: (slotIndex: number) => void;
  claimAllReadyExpeditions: () => void;
  craftPetTreat: (treatId: string, qty?: number) => void;
  feedPetTreat: (petId: string, treatId: string, qty?: number) => void;
  assembleEggFromShards: (shardId: string, qty?: number) => void;
  assembleAllEggShards: () => void;
  placeEggInIncubator: (slotIndex: number, eggId: EggTierId) => void;
  warmIncubatorSlot: (slotIndex: number) => void;
  hatchIncubatorSlot: (slotIndex: number) => void;
  hatchAllReadyEggs: () => void;
  awakenPet: (petId: string) => void;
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
  performRebirth: () => void;
  buyRebirthTalent: (talentId: string) => void;
}

export function isRoutineToastNotification(n: { title: string; body?: string; tone?: string }): boolean {
  if (n.tone === 'crimson') return false;
  const title = n.title ?? '';
  const body = n.body ?? '';
  const text = `${title} ${body}`;
  if (
    /(pet|egg|unique|★|emberforged|eternal|pinnacle|❖|mantle|unlocked|quest|title|badge|boss|expedition|rebirth|level 100|master|contract|milestone|awakened|discovered)/i.test(
      text,
    )
  ) {
    return false;
  }
  const lvMatch = title.match(/\bLevel (\d+)!/i);
  if (lvMatch) {
    const lv = Number(lvMatch[1]);
    return Number.isFinite(lv) && lv % 5 !== 0;
  }
  if (/lucky find/i.test(title)) return true;
  if (/golden frenzy|ember surge|bloodlust/i.test(title)) return true;
  if (title.startsWith('🔮')) return true;
  return false;
}

export function filterTickSounds(
  ev: Pick<TickEvents, 'sounds' | 'levelsGained' | 'notifications' | 'rareHighlights' | 'petsFound' | 'eggsReady'>,
  calmOn: boolean,
): TickEvents['sounds'] {
  if (!calmOn || ev.sounds.length === 0) return ev.sounds;
  const hasMilestoneLv = ev.levelsGained.some((l) => l.to % 5 === 0 || l.to >= 100);
  const hasImportantNotif = ev.notifications.some((n) => !isRoutineToastNotification(n));
  const hasImportantNonLevelNotif = ev.notifications.some(
    (n) => !isRoutineToastNotification(n) && !/\bLevel \d+!/i.test(n.title ?? '') && !/golden frenzy|ember surge|bloodlust/i.test(n.title ?? ''),
  );
  const hasRare = ev.rareHighlights.length > 0 || ev.petsFound.length > 0 || ev.eggsReady > 0;
  const hasLuckyFindNotif = ev.notifications.some((n) => /lucky find/i.test(n.title ?? ''));
  return ev.sounds.filter((sfx) => {
    if (sfx === 'levelup') return hasMilestoneLv || hasImportantNonLevelNotif;
    if (sfx === 'loot') return hasImportantNotif || hasRare;
    if (sfx === 'chest') return !(hasLuckyFindNotif && !hasImportantNotif && !hasRare);
    if (sfx === 'bloodlust_roar') return false;
    return true;
  });
}

export function isNewerVersion(latestRaw: string, currentRaw: string): boolean {
  const parse = (raw: string) => {
    const clean = String(raw ?? '').trim().replace(/^v/i, '');
    const [core, ...preParts] = clean.split('-');
    const nums = core.split('.').map((p) => {
      const n = Number.parseInt(p, 10);
      return Number.isFinite(n) ? n : 0;
    });
    while (nums.length < 3) nums.push(0);
    return { nums: nums.slice(0, 3), pre: preParts.join('-') };
  };
  const a = parse(latestRaw);
  const b = parse(currentRaw);
  for (let i = 0; i < 3; i++) {
    if (a.nums[i] !== b.nums[i]) return a.nums[i] > b.nums[i];
  }
  if (!a.pre && !b.pre) return false;
  if (!a.pre && b.pre) return true;
  if (a.pre && !b.pre) return false;
  const ap = a.pre.split('.');
  const bp = b.pre.split('.');
  const len = Math.max(ap.length, bp.length);
  for (let i = 0; i < len; i++) {
    if (ap[i] === undefined) return false;
    if (bp[i] === undefined) return true;
    const an = /^\d+$/.test(ap[i]) ? Number(ap[i]) : null;
    const bn = /^\d+$/.test(bp[i]) ? Number(bp[i]) : null;
    if (an !== null && bn !== null) {
      if (an !== bn) return an > bn;
    } else if (ap[i] !== bp[i]) {
      return ap[i] > bp[i];
    }
  }
  return false;
}

export const useGameStore = create<GameStore>((set, get) => ({
  state: createInitialState(1, 'Kaelen'),
  view: 'home',
  wikiTarget: null,
  hydrated: false,
  lastSavedAtUi: Date.now(),
  offlineReport: null,
  chestResult: null,
  eggHatchReveal: null,
  eggHatchRevealSeq: 0,
  activityStoppedAlert: null,
  rareDropBannerQueue: [],
  combatDropBeam: null,
  levelUpBurst: null,
  celebrationQueue: [],
  skillPopFeed: [],
  focusedCombatTarget: null,
  shopTab: 'upgrades',
  toasts: [],
  saveSlots: [],
  showSaveModal: false,
  showCharacterEditor: false,
  showAutoLootModal: false,
  showCreditsModal: false,
  showChangelogModal: false,
  showWelcomeGuideModal: false,
  showTitlesModal: false,
  titlesModalTab: 'titles',
  updateStatus: null,
  updateDownloadProgress: null,
  checkForUpdates: async () => {
    set({
      updateDownloadProgress: null,
      updateStatus: { checking: true, message: 'Checking GitHub Releases...' },
    });
    try {
      const res = window.thornkeepNative?.checkUpdates
        ? await window.thornkeepNative.checkUpdates()
        : await fetch('https://api.github.com/repos/typicalfix/thornkeep/releases/latest', {
            headers: { Accept: 'application/vnd.github+json' },
          }).then(async (r) => {
            if (!r.ok) return { ok: false, error: `HTTP ${r.status}` };
            const d = (await r.json()) as { tag_name?: string; html_url?: string };
            return { ok: true, latestTag: d.tag_name ?? '', releaseUrl: d.html_url };
          });
      if (!res.ok || !res.latestTag) {
        set({
          updateStatus: { checking: false, message: `Could not check (${res.error ?? 'offline'}).` },
        });
        return;
      }
      const latest = res.latestTag.replace(/^v/, '');
      const isNewer = isNewerVersion(latest, APP_VERSION);
      const nativeRes = res as {
        latestTag: string;
        releaseUrl?: string;
        downloadUrl?: string;
        assetName?: string;
        assetSize?: number;
        expectedSha256?: string;
        canAutoReplace?: boolean;
      };
      set({
        updateStatus: {
          checking: false,
          message: isNewer
            ? `New version available: ${res.latestTag} (you have v${APP_VERSION})`
            : `You're up to date (v${APP_VERSION}).`,
          url: nativeRes.releaseUrl ?? 'https://github.com/typicalfix/thornkeep/releases/latest',
          isNewer,
          downloadUrl: nativeRes.downloadUrl,
          assetName: nativeRes.assetName,
          assetSize: nativeRes.assetSize,
          expectedSha256: nativeRes.expectedSha256,
          canAutoReplace: nativeRes.canAutoReplace,
          latestTag: nativeRes.latestTag,
        },
      });
    } catch {
      set({
        updateStatus: { checking: false, message: 'Offline or GitHub unreachable.' },
      });
    }
  },
  downloadAndApplyUpdate: async () => {
    const bridge = window.thornkeepNative;
    const status = get().updateStatus;
    if (!bridge?.downloadAndApplyUpdate || !status?.downloadUrl || !status?.assetName) return;
    set({
      updateDownloadProgress: {
        active: true,
        phase: 'downloading',
        pct: 0,
        message: 'Saving progress & starting download...',
      },
    });
    const unsub = bridge.onUpdateProgress?.((evt) => {
      const pct = Number.isFinite(evt.pct)
        ? Math.min(100, Math.max(0, Math.round(evt.pct)))
        : evt.totalBytes > 0
          ? Math.min(100, Math.round((evt.receivedBytes / evt.totalBytes) * 100))
          : 0;
      set({
        updateDownloadProgress: {
          active:
            evt.stage === 'downloading' ||
            evt.stage === 'verifying' ||
            evt.stage === 'applying' ||
            evt.stage === 'installing',
          phase: evt.stage,
          pct,
          message: evt.message ?? evt.stage,
          error: evt.stage === 'error',
        },
      });
    });
    try {
      await get().saveNow();
      const res = await bridge.downloadAndApplyUpdate({
        downloadUrl: status.downloadUrl,
        assetName: status.assetName,
        expectedSha256: status.expectedSha256,
      });
      if (!res.ok) {
        set({
          updateDownloadProgress: {
            active: false,
            phase: 'error',
            pct: 0,
            message: res.error ?? 'Update failed.',
            error: true,
          },
        });
      } else if (res.mode === 'auto_relaunch') {
        set({
          updateDownloadProgress: {
            active: false,
            phase: 'done',
            pct: 100,
            message: 'Verified! Restarting Thornkeep...',
          },
        });
      } else {
        set({
          updateDownloadProgress: {
            active: false,
            phase: 'done',
            pct: 100,
            message: res.targetPath
              ? `Verified & saved to ${res.targetPath}`
              : 'Downloaded to your Downloads folder.',
          },
        });
      }
    } catch (e) {
      set({
        updateDownloadProgress: {
          active: false,
          phase: 'error',
          pct: 0,
          message: e instanceof Error ? e.message : 'Update failed.',
          error: true,
        },
      });
    } finally {
      unsub?.();
    }
  },
  sessionNewTitleIds: [],
  sessionNewBadgeIds: [],
  previousSaveSlot: null,
  showEmptySlotLanding: false,

  setView: (view) => {
    if (view === 'beastcraft' && !isFeatureUnlocked(get().state, 'beastcraft')) {
      get().pushToast('Beastcraft Locked', 'Beastcraft unlocks at Hunting Lv 20 or Total Lv 150.', 'crimson', 'skill_beastcraft');
      return;
    }
    set((s) => {
      const markBankVisited = view === 'bank' && !s.state.visitedBank;
      if (s.state.settings.lastView === view && !markBankVisited) {
        return { view };
      }
      return {
        view,
        state: {
          ...s.state,
          ...(markBankVisited ? { visitedBank: true } : {}),
          settings:
            s.state.settings.lastView === view
              ? s.state.settings
              : { ...s.state.settings, lastView: view },
        },
      };
    });
  },
  openWikiTarget: (target) => set({ view: 'wiki', wikiTarget: target }),
  clearWikiTarget: () => set({ wikiTarget: null }),
  setShopTab: (shopTab) => set({ shopTab }),
  dismissEggHatchReveal: () => set({ eggHatchReveal: null }),
  dismissActivityStoppedAlert: () => set({ activityStoppedAlert: null }),
  dismissRareDropBanner: (id) =>
    set((s) => ({
      rareDropBannerQueue:
        id === undefined
          ? s.rareDropBannerQueue.slice(1)
          : s.rareDropBannerQueue.filter((item) => item.id !== id),
    })),
  dismissLevelUpBurst: (id) =>
    set((s) => ({
      levelUpBurst: id === undefined || s.levelUpBurst?.id === id ? null : s.levelUpBurst,
    })),
  dismissCelebrationBurst: (id) =>
    set((s) => ({
      celebrationQueue:
        id === undefined
          ? s.celebrationQueue.slice(1)
          : s.celebrationQueue.filter((item) => item.id !== id),
    })),
  focusCombatEnemy: (opts) => {
    const isBoss = Boolean(opts.bossId);
    const cur = get().state;
    const nextState = !isBoss && opts.zoneId && cur.settings.lastCombatZoneId !== opts.zoneId
      ? { ...cur, settings: { ...cur.settings, lastCombatZoneId: opts.zoneId, lastCombatTab: 'zones' as const } }
      : cur;
    set({
      state: nextState,
      view: isBoss ? 'bosses' : 'combat',
      focusedCombatTarget: {
        mode: isBoss ? 'boss' : 'zone',
        zoneId: opts.zoneId,
        monsterId: opts.monsterId,
        bossId: opts.bossId,
        nonce: Date.now(),
      },
    });
  },
  clearFocusedCombatTarget: () => set({ focusedCombatTarget: null }),
  setShowSaveModal: (open) => {
    set({ showSaveModal: open });
    if (open) {
      void listSaveSlots().then((slots) => set({ saveSlots: slots }));
    }
  },
  setShowCharacterEditor: (open) => set({ showCharacterEditor: open }),
  setShowAutoLootModal: (open) => set({ showAutoLootModal: open }),
  setShowCreditsModal: (open) => set({ showCreditsModal: open }),
  markChangelogSeen: () => {
    setLastSeenChangelogInStorage(APP_VERSION);
    const cur = get().state;
    if (cur.settings.lastSeenChangelogVersion !== APP_VERSION) {
      const state: GameState = {
        ...cur,
        settings: { ...cur.settings, lastSeenChangelogVersion: APP_VERSION },
      };
      set({ state });
      if (state.characterCreated) {
        void saveGameState(state);
      }
    }
  },
  setShowChangelogModal: (open) => {
    set({ showChangelogModal: open });
    if (get().state.characterCreated) {
      get().markChangelogSeen();
    }
  },
  setShowWelcomeGuideModal: (open) => set({ showWelcomeGuideModal: open }),
  setTitlesModalTab: (tab) => set({ titlesModalTab: tab }),
  setShowTitlesModal: (open, tab) => {
    if (open) {
      const cur = get().state;
      const newTitleIds = [...(cur.unseenTitleIds ?? [])];
      const newBadgeIds = [...(cur.unseenBadgeIds ?? [])];
      const nextTab = tab ?? (newBadgeIds.length > 0 && newTitleIds.length === 0 ? 'badges' : 'titles');
      if (newTitleIds.length > 0 || newBadgeIds.length > 0) {
        const state = structuredClone(cur);
        state.unseenTitleIds = [];
        state.unseenBadgeIds = [];
        set({
          state,
          showTitlesModal: true,
          titlesModalTab: nextTab,
          sessionNewTitleIds: newTitleIds,
          sessionNewBadgeIds: newBadgeIds,
        });
        return;
      }
      set({
        showTitlesModal: true,
        titlesModalTab: nextTab,
        sessionNewTitleIds: [],
        sessionNewBadgeIds: [],
      });
      return;
    }
    set({
      showTitlesModal: false,
      sessionNewTitleIds: [],
      sessionNewBadgeIds: [],
    });
  },
  togglePinnedBadge: (badgeId) => {
    const state = structuredClone(get().state);
    const def = HERO_BADGES_BY_ID[badgeId];
    if (!def || !isBadgeUnlocked(state, def)) {
      get().pushToast('Badge Locked', 'Complete its requirement to pin this badge.', 'crimson');
      return;
    }
    const cur = Array.isArray(state.pinnedBadgeIds) ? [...state.pinnedBadgeIds] : [];
    const existingIdx = cur.indexOf(badgeId);
    if (existingIdx >= 0) {
      cur.splice(existingIdx, 1);
      state.pinnedBadgeIds = cur;
      set({ state });
      void saveGameState(state);
      get().pushToast('Badge Unpinned', def.label, 'info');
      return;
    }
    let replacedLabel: string | null = null;
    if (cur.length >= 3) {
      const oldest = cur.shift()!;
      replacedLabel = HERO_BADGES_BY_ID[oldest]?.label ?? oldest;
    }
    cur.push(badgeId);
    state.pinnedBadgeIds = cur;
    soundEngine.play('loot');
    set({ state });
    void saveGameState(state);
    get().pushToast(
      `Badge Pinned: ${def.label}`,
      replacedLabel ? `Replaced «${replacedLabel}» (${cur.length}/3 pinned).` : `${cur.length}/3 badges pinned.`,
      'gold',
    );
  },
  redeemExclusiveCode: async (rawCode) => {
    const pack = matchExclusiveCode(rawCode);
    if (!pack) {
      return { ok: false, message: 'Invalid or unrecognized code.' };
    }
    const curState = get().state;
    const accountIds = await loadAccountExclusives();
    const alreadyOwned =
      Boolean(curState.unlockedExclusiveIds?.includes(pack.id)) &&
      accountIds.includes(pack.id);
    if (alreadyOwned) {
      return { ok: true, message: `«${pack.label}» is already unlocked on your account!`, packName: pack.label };
    }
    const mergedAccount = Array.from(new Set([...accountIds, ...(curState.unlockedExclusiveIds ?? []), pack.id]));
    await saveAccountExclusives(mergedAccount);

    const state = structuredClone(curState);
    state.unlockedExclusiveIds = mergedAccount;
    if (!Array.isArray(state.notifiedTitleIds)) state.notifiedTitleIds = [];
    if (!state.notifiedTitleIds.includes(pack.titleId)) state.notifiedTitleIds.push(pack.titleId);
    if (!Array.isArray(state.notifiedBadgeIds)) state.notifiedBadgeIds = [];
    if (!state.notifiedBadgeIds.includes(pack.badgeId)) state.notifiedBadgeIds.push(pack.badgeId);

    const nextNewTitles = Array.from(new Set([...get().sessionNewTitleIds, pack.titleId]));
    const nextNewBadges = Array.from(new Set([...get().sessionNewBadgeIds, pack.badgeId]));
    soundEngine.play('rebirth');
    set({ state, sessionNewTitleIds: nextNewTitles, sessionNewBadgeIds: nextNewBadges });
    void saveGameState(state);
    get().pushToast(
      `✨ Exclusive Unlocked: «${pack.label}»!`,
      'Unlocked Title, Badge & Prestige Frame across all 5 save slots.',
      'gold',
    );
    return {
      ok: true,
      message: `Unlocked «${pack.label}» (Title, Badge & Portrait Frame) across all save slots!`,
      packName: pack.label,
    };
  },
  dismissOfflineReport: () => {
    if (hasUnseenChangelog(get().state, APP_VERSION)) {
      get().markChangelogSeen();
    }
    set({ offlineReport: null });
  },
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
  completeCharacterCreation: (name, appearance, applyStarterKit, gameMode, raceId) => {
    const state = structuredClone(get().state);
    const trimmed = name.trim().slice(0, 24) || 'Wanderer';
    state.characterName = trimmed;
    state.characterAppearance = { ...appearance };
    state.characterCreated = true;
    if (raceId && !state.raceId) {
      state.raceId = raceId;
    } else if (applyStarterKit && !state.raceId) {
      state.raceId = 'human';
    }
    if (applyStarterKit && gameMode) {
      state.gameMode = gameMode;
      state.hardcoreFallen = false;
      state.hardcoreFallenAt = null;
      state.hardcoreFallenBy = null;
    }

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
    state.settings.lastView = 'home';
    soundEngine.unlockAudio();
    soundEngine.play('levelup');
    setLastActiveSaveSlot(state.saveSlot);
    set({
      state,
      view: 'home',
      showCharacterEditor: false,
      previousSaveSlot: null,
      showEmptySlotLanding: false,
      showWelcomeGuideModal: applyStarterKit ? true : get().showWelcomeGuideModal,
    });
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

  chooseRaceOnce: (raceId, applyMatchingFace = false) => {
    const cur = get().state;
    if (cur.raceId) {
      get().pushToast('Race Already Locked', 'Your hero heritage is permanent for this character.', 'crimson');
      return;
    }
    if (!isValidRaceId(raceId)) return;
    const state = structuredClone(cur);
    state.raceId = raceId;
    if (applyMatchingFace && state.characterAppearance.portraitMode !== 'custom') {
      const nextFaceId = getDefaultFaceForRace(raceId, state.characterAppearance.bodyType);
      state.characterAppearance = {
        ...state.characterAppearance,
        paintedHero: {
          ...(state.characterAppearance.paintedHero ?? DEFAULT_PAINTED_HERO_CONFIG),
          headId: nextFaceId,
        },
      };
    }
    const race = RACES_BY_ID[raceId];
    soundEngine.play('levelup');
    set({ state });
    void saveGameState(state);
    get().pushToast(`${race.icon} ${race.name} Chosen!`, race.bonusLabel, 'gold');
  },

  setActiveTitle: (titleId) => {
    const state = structuredClone(get().state);
    if (titleId === null) {
      state.activeTitleId = null;
      set({ state });
      void saveGameState(state);
      get().pushToast('Title Unequipped', undefined, 'info');
      return;
    }
    const def = HERO_TITLES_BY_ID[titleId];
    if (!def || !isTitleUnlocked(state, def)) {
      get().pushToast('Title Locked', 'Complete its requirement to equip this title.', 'crimson');
      return;
    }
    state.activeTitleId = titleId;
    soundEngine.play('loot');
    set({ state });
    void saveGameState(state);
    get().pushToast(`Title Equipped: ${def.label}`, undefined, 'gold');
  },

  initGame: async () => {
    const slots = await listSaveSlots();
    const lastSlot = getLastActiveSaveSlot();
    let targetSlot = 1;
    if (lastSlot && slots.some((s) => s.slot === lastSlot && s.exists)) {
      targetSlot = lastSlot;
    } else {
      const existing = slots
        .filter((s) => s.exists)
        .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
      if (existing.length > 0) targetSlot = existing[0].slot;
    }
    const loaded = await loadGameState(targetSlot);
    const state = loaded ?? createInitialState(targetSlot, targetSlot === 1 ? 'Kaelen' : `Warden #${targetSlot}`);
    const accountExcl = await loadAccountExclusives();
    if (mergeAccountExclusivesIntoState(state, accountExcl) && loaded?.characterCreated) {
      void saveGameState(state);
    }
    if ((state.unlockedExclusiveIds?.length ?? 0) > accountExcl.length) {
      void saveAccountExclusives(state.unlockedExclusiveIds ?? []);
    }
    if (loaded?.characterCreated) setLastActiveSaveSlot(targetSlot);
    refreshMetaLevels(state);
    ensureFactionOrders(state);
    soundEngine.setConfig(
      state.settings.soundEnabled,
      state.settings.soundVolume,
      state.settings.musicEnabled,
      state.settings.musicVolume,
      Boolean(state.settings.muteWhenMinimized),
      state.settings.musicTrackId,
      state.settings.musicPlayMode,
      state.settings.notificationSoundPack,
    );
    syncMusicMood(state);
    if (typeof window !== 'undefined') {
      window.thornkeepNative?.setMinimizeToTray(state.settings.minimizeToTray);
    }

    let offlineReport: OfflineReport | null = null;
    if (loaded && loaded.characterCreated) {
      const elapsed = Date.now() - loaded.lastSavedAt;
      offlineReport = simulateOfflineProgress(state, elapsed, Date.now());
      runAllAutoEquips(state);
      refreshMetaLevels(state);
    }

    const shouldOpenChangelog = Boolean(loaded && loaded.characterCreated && !offlineReport && hasUnseenChangelog(state, APP_VERSION));
    set({
      state,
      view: state.characterCreated ? resolveRestoredView(state) : 'home',
      hydrated: true,
      offlineReport,
      showChangelogModal: shouldOpenChangelog,
      saveSlots: slots,
      lastSavedAtUi: Date.now(),
      showEmptySlotLanding: false,
    });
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
        if (rawDt <= 0) return;

        const store = get();
        if (!store.state.characterCreated) {
          lastTickWallMs = now;
          return;
        }

        // Throttle completely idle ticks to 1 Hz to save CPU & React renders without dropping elapsed time
        const cur = store.state;
        const hasGrowingPlot = cur.cultivatingPlots.some((p) => p.unlocked && p.seedId && !p.ready);
        const hasHatchingEgg = Boolean(cur.incubatorSlots?.some((sl) => sl.eggId && !sl.ready));
        const hasActiveExpedition = Boolean(cur.beastExpeditions?.some((sl) => sl.missionId && !sl.ready));
        const isIdle =
          !cur.activeTask &&
          !cur.activeCombat &&
          !hasGrowingPlot &&
          !hasHatchingEgg &&
          !hasActiveExpedition &&
          cur.bonfireRemainingMs <= 0 &&
          cur.frenzyRemainingMs <= 0 &&
          cur.agilityDashCooldownMs <= 0 &&
          !cur.activeRandomEvent;
        if (isIdle && now - lastIdleTickMs < 1000) return;
        lastIdleTickMs = now;
        lastTickWallMs = now;

        const state = cloneTickState(cur);
        const ev = createEmptyTickEvents();
        const prevCombat = state.activeCombat
          ? {
              mode: state.activeCombat.mode,
              monsterId: state.activeCombat.monsterId,
              bossId: state.activeCombat.bossId,
              dungeonFloor: state.activeCombat.dungeonFloor,
            }
          : null;

        const clampedDt = Math.min(rawDt, 4_000);
        const steps = clampedDt > 1500 ? Math.min(4, Math.ceil(clampedDt / 1000)) : 1;
        const dtPerStep = clampedDt / steps;
        const mods = computeModifiers(state, now);

        for (let i = 0; i < steps; i++) {
          tickSkillTask(state, dtPerStep, mods, ev, Math.random);
          tickIncubatorSlots(state, dtPerStep, ev, mods.eggHatchSpeedMult ?? 1);
          tickBeastExpeditions(state, dtPerStep, mods, ev, Math.random);
          if (state.activeCombat) {
            const styleBeforeTick = state.combatStyle;
            tickCombat(state, dtPerStep, mods, ev, Math.random, true);
            if (state.activeCombat && state.combatStyle !== styleBeforeTick && state.autoSwitchBlessingsEnabled) {
              applyBlessingPresetToState(state, state.combatStyle);
            }
          }
          if ((state.phoenixWardCooldownMs ?? 0) > 0) {
            state.phoenixWardCooldownMs = Math.max(0, (state.phoenixWardCooldownMs ?? 0) - dtPerStep);
          }
          state.totalPlaytimeMs += dtPerStep;
          state.activeOpenPlaytimeMs = (state.activeOpenPlaytimeMs ?? 0) + dtPerStep;
          state.totalTimePlayedRebirthMs += dtPerStep;
          if (!state.personalRecords) {
            state.personalRecords = {
              biggestHit: 0,
              biggestHitTarget: null,
              highestDps: 0,
              longestKillStreak: state.bestKillStreak ?? 0,
              fastestBossKillMs: {},
              highestDungeonFloor: 0,
              bestSingleGoldDrop: 0,
              totalPlaytimeMs: state.totalPlaytimeMs,
              rarestDropLabel: null,
              rarestDropChancePct: null,
            };
          }
          state.personalRecords.totalPlaytimeMs += dtPerStep;
        }
        if (state.activeCombat && state.personalRecords) {
          const liveMaxHit = computePlayerMaxHit(state, mods);
          const liveDps = Math.round(((0.675 * liveMaxHit * 0.85) / Math.max(0.5, mods.attackIntervalMs / 1000)) * 10) / 10;
          if (liveDps > state.personalRecords.highestDps) {
            state.personalRecords.highestDps = liveDps;
          }
        }

        // Expire 10s Undo Last Sale window
        if (state.lastSaleUndo && now > state.lastSaleUndo.expiresAt) {
          state.lastSaleUndo = null;
        }

        checkAchievements(state, ev);
        const newTitles = detectNewTitleUnlocks(state);
        for (const t of newTitles) {
          ev.sounds.push('loot');
          ev.notifications.push({
            title: `🏆 Title Unlocked: «${t.label}»`,
            body: 'Click Titles in the top bar (or press T) to equip.',
            tone: 'gold',
          });
        }
        const newBadges = detectNewBadgeUnlocks(state);
        for (const b of newBadges) {
          ev.sounds.push(b.isSkillMilestone ? 'levelup' : 'loot');
          const extras: string[] = [];
          if (b.perkLabel) extras.push(b.perkLabel);
          if (b.unlockFrameId) extras.push('New Portrait Frame unlocked!');
          ev.notifications.push({
            title: b.isSkillMilestone
              ? `🌟 Skill Milestone: ${b.shortLabel} — ${b.label}!`
              : `🎖 Badge Unlocked: ${b.label}!`,
            body: extras.length > 0 ? extras.join(' · ') : 'Open Titles & Badges (T) to pin up to 3.',
            tone: 'gold',
          });
          ev.logEntries.push({
            category: 'event',
            title: `${b.icon} Badge Unlocked: ${b.label}`,
            body: extras.length > 0 ? extras.join(' · ') : b.requirement,
            tone: 'gold',
          });
        }
        refreshMetaLevels(state);
        const newUnlocks = detectNewProgressionUnlocks(state);
        for (const u of newUnlocks) {
          ev.sounds.push(u.kind === 'feature' ? 'levelup' : 'loot');
          ev.notifications.push({
            title: u.title,
            body: u.body,
            tone: u.kind === 'feature' ? 'gold' : 'emerald',
            spriteKey: u.spriteKey,
          });
        }
        syncMusicMood(state);
        const liveTrack = soundEngine.getTrackId();
        if (state.settings.musicTrackId !== liveTrack) {
          state.settings = { ...state.settings, musicTrackId: liveTrack };
        }

        // Periodic interactive Random Events (~every 4-6 mins while active — much calmer cadence!)
        if (state.activeRandomEvent && now >= state.activeRandomEvent.expiresAtMs) {
          state.activeRandomEvent = null;
          lastRandomEventEndedMs = now;
        }
        if (state.pendingAmbush && now >= state.pendingAmbush.expiresAtMs) {
          state.pendingAmbush = null;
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
              if (evObj.frenzyCharge && !mods.disableFrenzy && state.frenzyRemainingMs <= 0) {
                const fc = Math.max(1, Math.round(evObj.frenzyCharge * 0.7 * bonusMult));
                state.surgeCharge = Math.min(100, (state.surgeCharge ?? 0) + fc);
                if (state.surgeCharge >= 100) {
                  state.surgeCharge = 0;
                  state.frenzyRemainingMs = mods.frenzyDurationMs;
                  ev.notifications.push({
                    title: '⚡ EMBER SURGE!',
                    body: `${Math.round(mods.frenzyDurationMs / 1000)}s: ${formatFrenzySummary()}`,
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
              if (state.settings.eventChimeEnabled !== false) ev.sounds.push('pet');
              ev.notifications.push({
                title: `🎲 Event: ${evObj.title}!`,
                body: `Click the glowing banner at the top of the screen to claim ${evObj.rewardLabel}!`,
                tone: evObj.tone,
                spriteKey: evObj.spriteKey,
              });
            }
          }
        }

        // Keep Tavern Notice Board fresh & announce Traveling Merchant arrival once per 2.5h cycle
        ensureFreshTavernBoard(state, now);
        const mWin = getMerchantWindow(now);
        if (mWin.isOpen && state.lastMerchantCycleNotified !== mWin.cycleId) {
          state.lastMerchantCycleNotified = mWin.cycleId;
          ev.notifications.push({
            title: '🛒 Traveling Merchant Arrived!',
            body: 'Visit Shop → Caravan for 5 rotating deals (stays 60 min).',
            tone: 'gold',
            spriteKey: 'item_gold',
          });
          ev.logEntries.push({
            category: 'event',
            title: '🛒 Traveling Merchant Arrived',
            body: '5 rotating deals & 2× Gold material buyback open for 60 min!',
            tone: 'gold',
            spriteKey: 'item_gold',
          });
          if (state.settings.eventChimeEnabled !== false) ev.sounds.push('pet');
        }

        const newRareBanners = collectRareDropBannersFromTick(state, ev, now, () => rareBannerSeq++);
        const nextDropBeam =
          prevCombat || state.activeCombat
            ? detectCombatDropBeamFromTick(ev, () => dropBeamSeq++)
            : null;
        const nextLevelUpBurst =
          ev.levelsGained.length > 0
            ? detectLevelUpBurstFromTick(ev, () => levelUpBurstSeq++)
            : null;
        const newCelebrations = collectCelebrationBurstsFromTick(
          ev,
          state.settings.celebrationPopupsMode,
          () => levelUpBurstSeq++,
        );
        const newSkillPops = collectSkillPopsFromTick(state, ev, now, () => skillPopSeq++);
        const curSkillPops = get().skillPopFeed;
        const shouldUpdateSkillPops =
          newSkillPops.length > 0 || curSkillPops.some((p) => now - p.createdAt >= 1650);
        if (newRareBanners.length > 0 && !ev.sounds.includes('pinnacle')) {
          ev.sounds.push('rare_drop');
        }

        for (const sfx of filterTickSounds(ev, state.settings.calmNotifications !== false).slice(0, 2)) {
          soundEngine.play(sfx);
        }

        // Auto-equip best tools BEFORE flushing ev.logEntries so the log entry actually appears!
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

        // Auto-equip matching skilling outfit in Set #4 when Artisan's Wardrobe is active
        const unlockedSetsForSkill = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
        const hasWardrobe =
          (state.qolUpgrades.qol_auto_skilling_gear ?? 0) >= 1 &&
          state.autoEquipSkillingGearEnabled !== false &&
          unlockedSetsForSkill >= 4;
        if (
          hasWardrobe &&
          state.activeTask &&
          (ev.levelsGained.length > 0 ||
            Object.keys(ev.itemsGained).some((id) => {
              const it = ITEMS[id];
              return Boolean(it?.slot && it.kind !== 'potion' && !it.slot.startsWith('tool'));
            }))
        ) {
          const res = autoEquipSkillingSetForSkill(state, state.activeTask.skillId);
          if (res.swappedSlots.length > 0) {
            ev.logEntries.push({
              category: 'event',
              title: '🧰 Auto-Equipped Skilling Gear',
              body: res.setName && res.setPiecesEquipped > 0
                ? `${res.setName} (${res.setPiecesEquipped}/4)`
                : res.swappedSlots.join(', '),
              tone: 'emerald',
            });
          }
        }

        // Auto-equip best style-matched gear into Sets #1–#3 (never downgrading Eternal/Pinnacle or touching Set #4 Skilling when Wardrobe is active)
        if (
          (state.qolUpgrades.qol_auto_equip_best ?? 0) >= 1 &&
          state.autoEquipBestGearEnabled !== false &&
          (ev.levelsGained.length > 0 ||
            Object.keys(ev.itemsGained).some((id) => {
              const it = ITEMS[id];
              return Boolean(it?.slot && it.kind !== 'potion' && !it.slot.startsWith('tool'));
            }))
        ) {
          const upgradesApplied = runAutoEquipBestSweep(state);
          if (upgradesApplied.length > 0) {
            ev.logEntries.push({
              category: 'event',
              title: '⚔ Auto-Equipped Best Gear',
              body: upgradesApplied.slice(0, 3).join(', ') + (upgradesApplied.length > 3 ? ` (+${upgradesApplied.length - 3})` : ''),
              tone: 'emerald',
            });
          }
        }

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

        // Batch notifications ONCE into Adventure Log + Toast queue (eliminates combat kill freezes!)
        const newToasts: ToastItem[] = [];
        if (ev.notifications.length > 0) {
          const toastsEnabled = state.settings.enableToasts !== false;
          const calmOn = state.settings.calmNotifications !== false;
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
            if (toastsEnabled && (!calmOn || !isRoutineToastNotification(n))) {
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

        let nextStoppedAlert: ActivityStoppedAlert | undefined;
        if (ev.stoppedActivity && state.settings.showSkillStoppedPopup !== false) {
          nextStoppedAlert = ev.stoppedActivity;
        } else if (prevCombat && !state.activeCombat && !ev.combatClearedCleanly && state.settings.showCombatStoppedPopup !== false) {
          const foeName =
            MONSTERS[prevCombat.monsterId]?.name ??
            (prevCombat.bossId ? WORLD_BOSSES_BY_ID[prevCombat.bossId]?.name : undefined) ??
            'Combat';
          nextStoppedAlert = {
            kind: 'combat_ko',
            title: 'Combat Halted!',
            reason: `Defeated or retreated from ${foeName}${prevCombat.dungeonFloor ? ` (Floor ${prevCombat.dungeonFloor})` : ''}. Check your food, Auto-Heal, or loadout safety.`,
            spriteKey: MONSTERS[prevCombat.monsterId]?.spriteKey ?? 'skill_attack',
          };
        }

        if (newToasts.length > 0) {
          const toastIds = new Set(newToasts.map((t) => t.id));
          set((s) => ({
            state,
            ...(nextStoppedAlert ? { activityStoppedAlert: nextStoppedAlert } : {}),
            ...(newRareBanners.length > 0
              ? { rareDropBannerQueue: [...s.rareDropBannerQueue, ...newRareBanners].slice(-5) }
              : {}),
            ...(nextDropBeam ? { combatDropBeam: nextDropBeam } : {}),
            ...(nextLevelUpBurst ? { levelUpBurst: nextLevelUpBurst } : {}),
            ...(newCelebrations.length > 0
              ? { celebrationQueue: [...s.celebrationQueue, ...newCelebrations].slice(-6) }
              : {}),
            ...(shouldUpdateSkillPops
              ? { skillPopFeed: [...s.skillPopFeed.filter((p) => now - p.createdAt < 1650), ...newSkillPops].slice(-8) }
              : {}),
            toasts: [...newToasts.slice().reverse(), ...s.toasts].slice(0, 5),
          }));
          setTimeout(() => {
            set((s) => ({ toasts: s.toasts.filter((t) => !toastIds.has(t.id)) }));
          }, 4500);
        } else if (newRareBanners.length > 0 || nextDropBeam || nextLevelUpBurst || newCelebrations.length > 0 || nextStoppedAlert || shouldUpdateSkillPops) {
          set((s) => ({
            state,
            ...(nextStoppedAlert ? { activityStoppedAlert: nextStoppedAlert } : {}),
            ...(newRareBanners.length > 0
              ? { rareDropBannerQueue: [...s.rareDropBannerQueue, ...newRareBanners].slice(-5) }
              : {}),
            ...(nextDropBeam ? { combatDropBeam: nextDropBeam } : {}),
            ...(nextLevelUpBurst ? { levelUpBurst: nextLevelUpBurst } : {}),
            ...(newCelebrations.length > 0
              ? { celebrationQueue: [...s.celebrationQueue, ...newCelebrations].slice(-6) }
              : {}),
            ...(shouldUpdateSkillPops
              ? { skillPopFeed: [...s.skillPopFeed.filter((p) => now - p.createdAt < 1650), ...newSkillPops].slice(-8) }
              : {}),
          }));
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
    const curState = get().state;
    const prevSlot = curState.characterCreated ? curState.saveSlot : get().previousSaveSlot;
    if (curState.characterCreated) await get().saveNow();
    const loaded = await loadGameState(slot);
    const state = loaded ?? createInitialState(slot, `Warden #${slot}`);
    const accountExcl = await loadAccountExclusives();
    if (mergeAccountExclusivesIntoState(state, accountExcl) && loaded?.characterCreated) {
      void saveGameState(state);
    }
    if (loaded?.characterCreated) setLastActiveSaveSlot(slot);
    refreshMetaLevels(state);
    soundEngine.setConfig(
      state.settings.soundEnabled,
      state.settings.soundVolume,
      state.settings.musicEnabled,
      state.settings.musicVolume,
      Boolean(state.settings.muteWhenMinimized),
      state.settings.musicTrackId,
      state.settings.musicPlayMode,
      state.settings.notificationSoundPack,
    );
    syncMusicMood(state);
    state.settings.musicTrackId = soundEngine.getTrackId();
    if (typeof window !== 'undefined') {
      window.thornkeepNative?.setMinimizeToTray(state.settings.minimizeToTray);
    }
    const offlineReport =
      loaded && loaded.characterCreated ? simulateOfflineProgress(state, Date.now() - loaded.lastSavedAt, Date.now()) : null;
    if (loaded && loaded.characterCreated) {
      runAllAutoEquips(state);
    }
    const slots = await listSaveSlots();
    const shouldOpenChangelog = Boolean(loaded && loaded.characterCreated && !offlineReport && hasUnseenChangelog(state, APP_VERSION));
    set({
      state,
      view: state.characterCreated ? resolveRestoredView(state) : 'home',
      rareDropBannerQueue: [],
      combatDropBeam: null,
      levelUpBurst: null,
      celebrationQueue: [],
      skillPopFeed: [],
      offlineReport,
      showChangelogModal: shouldOpenChangelog,
      saveSlots: slots,
      showSaveModal: false,
      previousSaveSlot: prevSlot,
      showEmptySlotLanding: false,
    });
    if (loaded?.characterCreated) {
      get().pushToast(`Loaded Slot ${slot}`, state.characterName, 'emerald');
    }
  },

  cancelCharacterCreation: async () => {
    const curSlot = get().state.saveSlot;
    const slots = await listSaveSlots();
    const prev = get().previousSaveSlot;
    let fallbackSlot: number | null = null;
    if (prev && prev !== curSlot && slots.some((s) => s.slot === prev && s.exists)) {
      fallbackSlot = prev;
    } else {
      const others = slots
        .filter((s) => s.exists && s.slot !== curSlot)
        .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
      if (others.length > 0) fallbackSlot = others[0].slot;
    }
    if (fallbackSlot !== null) {
      await get().switchSaveSlot(fallbackSlot);
    } else {
      set({ saveSlots: slots, showEmptySlotLanding: true });
    }
  },

  resumeCharacterCreation: () => set({ showEmptySlotLanding: false }),

  duplicateSaveSlot: async (fromSlot, toSlot) => {
    const isActive = get().state.saveSlot === fromSlot;
    if (isActive) await get().saveNow();
    const ok = await duplicateSaveSlotFile(fromSlot, toSlot, isActive ? get().state : undefined);
    if (ok && toSlot === get().state.saveSlot) {
      const reloaded = await loadGameState(toSlot);
      if (reloaded) {
        refreshMetaLevels(reloaded);
        set({ state: reloaded });
      }
    }
    const slots = await listSaveSlots();
    set({ saveSlots: slots });
    if (ok) {
      soundEngine.play('chest');
      get().pushToast(`Cloned Slot #${fromSlot} → Slot #${toSlot}`, 'Backup hero created.', 'emerald');
    } else {
      get().pushToast('Clone Failed', `Could not duplicate Slot #${fromSlot} into Slot #${toSlot}.`, 'crimson');
    }
  },

  convertSaveToTurbo: async (slot) => {
    const isActive = get().state.saveSlot === slot;
    if (isActive) {
      const cur = get().state;
      if (cur.gameMode === 'turbo') return;
      const state = structuredClone(cur);
      state.gameMode = 'turbo';
      state.hardcoreFallen = false;
      state.hardcoreFallenAt = null;
      state.hardcoreFallenBy = null;
      set({ state });
      await saveGameState(state);
      const slots = await listSaveSlots();
      set({ saveSlots: slots });
      soundEngine.play('levelup');
      get().pushToast('⚡ Converted to Blaze Mode!', '2× XP, 1.5× speed & +50% Drop/Pet chance are now active.', 'gold');
      return;
    }
    const loaded = await loadGameState(slot);
    if (!loaded) {
      get().pushToast('Conversion Failed', `Could not load Save Slot #${slot}.`, 'crimson');
      return;
    }
    if (loaded.gameMode === 'turbo') return;
    loaded.gameMode = 'turbo';
    loaded.hardcoreFallen = false;
    loaded.hardcoreFallenAt = null;
    loaded.hardcoreFallenBy = null;
    await saveGameState(loaded);
    const slots = await listSaveSlots();
    set({ saveSlots: slots });
    soundEngine.play('levelup');
    get().pushToast(`⚡ Slot #${slot} Converted to Blaze!`, 'Load it anytime to enjoy 2× XP, 1.5× speed & +50% Drop/Pet chance.', 'gold');
  },

  resetSlot: async (slot) => {
    await deleteSaveSlot(slot);
    const slots = await listSaveSlots();
    if (get().state.saveSlot === slot) {
      const otherExisting = slots
        .filter((s) => s.exists && s.slot !== slot)
        .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
      const fresh = createInitialState(slot, slot === 1 ? 'Kaelen' : `Warden #${slot}`);
      const accountExcl = await loadAccountExclusives();
      mergeAccountExclusivesIntoState(fresh, accountExcl);
      soundEngine.setConfig(
        fresh.settings.soundEnabled,
        fresh.settings.soundVolume,
        fresh.settings.musicEnabled,
        fresh.settings.musicVolume,
        Boolean(fresh.settings.muteWhenMinimized),
        fresh.settings.musicTrackId,
        fresh.settings.musicPlayMode,
        fresh.settings.notificationSoundPack,
      );
      syncMusicMood(fresh);
      window.thornkeepNative?.setMinimizeToTray(fresh.settings.minimizeToTray);
      set({
        state: fresh,
        offlineReport: null,
        saveSlots: slots,
        showSaveModal: false,
        previousSaveSlot: otherExisting[0]?.slot ?? null,
        showEmptySlotLanding: false,
      });
    } else {
      set({ saveSlots: slots });
    }
    get().pushToast(`Slot ${slot} Reset`, 'Create your new hero.', 'info');
  },

  importSave: async (b64) => {
    try {
      const curSlot = get().state.saveSlot;
      const imported = importSaveString(b64, curSlot);
      const accountExcl = await loadAccountExclusives();
      mergeAccountExclusivesIntoState(imported, accountExcl);
      if ((imported.unlockedExclusiveIds?.length ?? 0) > accountExcl.length) {
        await saveAccountExclusives(imported.unlockedExclusiveIds ?? []);
      }
      await saveGameState(imported);
      setLastActiveSaveSlot(curSlot);
      refreshMetaLevels(imported);
      soundEngine.setConfig(
        imported.settings.soundEnabled,
        imported.settings.soundVolume,
        imported.settings.musicEnabled,
        imported.settings.musicVolume,
        Boolean(imported.settings.muteWhenMinimized),
        imported.settings.musicTrackId,
        imported.settings.musicPlayMode,
        imported.settings.notificationSoundPack,
      );
      syncMusicMood(imported);
      imported.settings.musicTrackId = soundEngine.getTrackId();
      window.thornkeepNative?.setMinimizeToTray(imported.settings.minimizeToTray);
      set({
        state: imported,
        view: imported.characterCreated ? resolveRestoredView(imported) : 'home',
        rareDropBannerQueue: [],
        combatDropBeam: null,
        levelUpBurst: null,
        celebrationQueue: [],
        skillPopFeed: [],
        showSaveModal: false,
        showEmptySlotLanding: false,
        previousSaveSlot: null,
      });
      get().pushToast('Save Imported', imported.characterName, 'emerald');
      return true;
    } catch {
      get().pushToast('Invalid Save String', 'Could not decode backup data.', 'crimson');
      return false;
    }
  },

  updateSettings: (partial) => {
    const state = structuredClone(get().state);
    const prevExcluded = new Set(state.settings.autoEquipExcludedSlots ?? []);
    const priorityChanged = partial.loadoutPriorities !== undefined;
    const protectionRelaxed =
      partial.protectEternalPinnacle === false && state.settings.protectEternalPinnacle !== false;
    const unlockedSlots =
      partial.autoEquipExcludedSlots !== undefined
        ? Array.from(prevExcluded).filter((s) => !partial.autoEquipExcludedSlots!.includes(s))
        : [];
    const prevTheme = state.settings.theme;
    state.settings = { ...state.settings, ...partial };
    if (partial.theme === 'winterkeep' && prevTheme !== 'winterkeep' && partial.musicTrackId === undefined) {
      state.settings.musicTrackId = 'frostpeak';
    }
    if (priorityChanged || protectionRelaxed || unlockedSlots.some((s) => !s.startsWith('tool'))) {
      runAutoEquipBestSweep(state);
    }
    if (
      (protectionRelaxed || unlockedSlots.some((s) => s.startsWith('tool')) || priorityChanged) &&
      state.autoEquipBestToolUnlocked &&
      state.autoEquipBestToolEnabled !== false
    ) {
      autoEquipBestTools(state);
    }
    soundEngine.setConfig(
      state.settings.soundEnabled,
      state.settings.soundVolume,
      state.settings.musicEnabled,
      state.settings.musicVolume,
      Boolean(state.settings.muteWhenMinimized),
      state.settings.musicTrackId,
      state.settings.musicPlayMode,
      state.settings.notificationSoundPack,
    );
    if (partial.musicPlayMode === 'auto_zone') {
      syncMusicMood(state);
      state.settings.musicTrackId = soundEngine.getTrackId();
    }
    if (typeof window !== 'undefined') {
      window.thornkeepNative?.setMinimizeToTray(state.settings.minimizeToTray);
    }
    set({ state });
    void saveGameState(state);
  },

  cycleNextMusicTrack: () => {
    const nextId = soundEngine.nextMusicTrack();
    get().updateSettings({ musicTrackId: nextId, musicEnabled: true });
  },

  // ============ SKILLING ============
  startSkillAction: (skillId, actionId) => {
    set({ activityStoppedAlert: null, skillPopFeed: [] });
    const state = structuredClone(get().state);
    if (skillId === 'woodcutting' && state.activeTask?.skillId === 'woodcutting' && state.activeTask.actionId === actionId) {
      state.activeTask = null;
      set({ state });
      return;
    }
    state.activeCombat = null;
    syncBountyHelmForCombat(state, null);
    state.activeTask = {
      skillId,
      actionId,
      progressMs: 0,
      startedAt: Date.now(),
      xpGainedSession: 0,
      itemsGainedSession: 0,
    };
    let switchedToSkilling = false;
    let wardrobeToast: { title: string; body: string } | null = null;
    const unlockedSets = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
    const autoSkillGearActive =
      (state.qolUpgrades.qol_auto_skilling_gear ?? 0) >= 1 &&
      state.autoEquipSkillingGearEnabled !== false;
    if (autoSkillGearActive && unlockedSets >= 4) {
      const res = autoEquipSkillingSetForSkill(state, skillId);
      const switched = state.activeEquipmentSet !== 3;
      state.activeEquipmentSet = 3;
      if (switched || res.swappedSlots.length > 0) {
        wardrobeToast = {
          title:
            res.setName && res.setPiecesEquipped > 0
              ? `Artisan's Wardrobe: ${res.setName}`
              : 'Switched to Set #4 (Skilling)',
          body:
            res.setName && res.setPiecesEquipped > 0
              ? `Equipped ${res.setPiecesEquipped}/4 pieces for ${SKILLS[skillId].name} (Set #4 active).`
              : `Ready for ${SKILLS[skillId].name}.`,
        };
      }
    } else if (
      hasAutoSwitchLoadout(state) &&
      state.autoSwitchLoadoutEnabled !== false &&
      unlockedSets >= 4 &&
      state.activeEquipmentSet !== 3 &&
      Object.values(state.equipmentSets[3]).some(Boolean)
    ) {
      state.activeEquipmentSet = 3;
      switchedToSkilling = true;
    }
    const petName = autoEquipMatchingPet(state, { skillId });
    const switchedFaction = autoSwitchMatchingFaction(state, { skillId });
    if (state.autoSwitchBlessingsEnabled !== false) {
      applyBlessingPresetToState(state, 'skilling');
    }
    syncMusicMood(state);
    set({ state });
    if (wardrobeToast) get().pushToast(wardrobeToast.title, wardrobeToast.body, 'emerald');
    else if (switchedToSkilling) get().pushToast('Switched to Set #4 (Skilling)', `Ready for ${SKILLS[skillId].name}.`, 'emerald');
    if (petName) get().pushToast(`Auto-Equipped: ${petName}`, `Matched ${SKILLS[skillId].name}.`, 'violet');
    if (switchedFaction) get().pushToast(`Oath Switched: ${FACTIONS[switchedFaction].name}`, `Matched ${SKILLS[skillId].name}.`, 'gold', 'sys_factions');
  },

  startDisassemblyQueue: (itemId) => {
    set({ activityStoppedAlert: null });
    const item = ITEMS[itemId];
    if (!item || !isSalvageableItem(item)) return;
    const cur = get().state;
    if (cur.lockedItems?.[itemId]) {
      get().pushToast('Item Locked', 'Unlock this item before disassembling.', 'crimson');
      return;
    }
    if (getOwnedQty(cur, itemId) <= 0) {
      get().pushToast('None Owned', `No ${item.name} left to disassemble.`, 'info');
      return;
    }
    get().startSkillAction('salvaging', `${DISASSEMBLE_ACTION_PREFIX}${itemId}`);
  },

  startAutoDisassembleSpare: () => {
    set({ activityStoppedAlert: null });
    const cur = get().state;
    if (!findNextSpareGearToDisassemble(cur)) {
      get().pushToast('No Spare Gear Found', 'No unlocked, unequipped Common–Epic gear to auto-disassemble.', 'info');
      return;
    }
    get().startSkillAction('salvaging', AUTO_DISASSEMBLE_SPARE_ACTION_ID);
  },

  toggleSecondaryTree: (actionId) => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_dual_wc ?? 0) < 1) {
      get().pushToast('Multi-Tree Axe Required', 'Purchase in the Shop to chop 2 trees at once.', 'gold');
      return;
    }
    if (!state.activeTask || state.activeTask.skillId !== 'woodcutting') {
      state.activeCombat = null;
      state.activeTask = {
        skillId: 'woodcutting',
        actionId,
        progressMs: 0,
        startedAt: Date.now(),
        xpGainedSession: 0,
        itemsGainedSession: 0,
      };
      if (state.autoSwitchBlessingsEnabled) {
        applyBlessingPresetToState(state, 'skilling');
      }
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
    syncBountyHelmForCombat(state, null);
    syncMusicMood(state);
    set({ state, skillPopFeed: [] });
  },

  // ============ CULTIVATING ============
  plantSeed: (plotId, seedId, applyCompost = false) => {
    const state = structuredClone(get().state);
    const plot = state.cultivatingPlots.find((p) => p.id === plotId);
    const seed = ITEMS[seedId];
    if (!plot || !plot.unlocked || plot.seedId || !seed || seed.kind !== 'seed') return;
    if (seed.cropType !== plot.plotType) return;
    const reqLv = seed.levelReq ?? 1;
    if ((state.skills.cultivating?.level ?? 1) < reqLv) {
      get().pushToast('Cultivating Level Required', `Requires Cultivating Lv ${reqLv} to plant ${seed.name}.`, 'crimson');
      return;
    }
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
      get().pushToast('Sprinkler Rune Required', 'Unlock in the Shop first.', 'gold');
      return;
    }
    state.autoReplantEnabled = !state.autoReplantEnabled;
    set({ state });
  },

  toggleAutoPlantEmpty: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_replant ?? 0) < 2) {
      get().pushToast('Sprinkler Rune Rank 2 Required', 'Upgrade Sprinkler Rune in the Shop to auto-plant empty plots.', 'gold');
      return;
    }
    state.autoPlantEmptyEnabled = state.autoPlantEmptyEnabled === false;
    set({ state });
  },

  toggleAutoCompost: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_replant ?? 0) < 3) {
      get().pushToast('Sprinkler Rune Rank 3 Required', 'Upgrade Sprinkler Rune to Rank 3 in the Shop to auto-apply Compost.', 'gold');
      return;
    }
    state.autoCompostEnabled = state.autoCompostEnabled === false;
    set({ state });
  },

  setFarmPreferredSeed: (plotType, pref) => {
    const state = structuredClone(get().state);
    state.settings.farmPreferredSeeds = {
      ...(state.settings.farmPreferredSeeds ?? {}),
      [plotType]: pref,
    };
    set({ state });
  },

  // ============ COMBAT ============
  startZoneCombat: (zoneId, monsterId) => {
    set({ activityStoppedAlert: null });
    const state = structuredClone(get().state);
    const mon = MONSTERS[monsterId];
    if (!mon) return;
    if (mon.slayerReq && state.skills.slayer.level < mon.slayerReq) {
      get().pushToast(`Requires Bounties Lv ${mon.slayerReq}`, 'Complete Bounty contracts to unlock this hunting ground.', 'crimson');
      return;
    }
    const mods = computeModifiers(state);
    autoSwitchEquipmentSetForEnemy(state, mon.style);
    syncBountyHelmForCombat(state, monsterId);
    if (state.autoSwitchBlessingsEnabled !== false) {
      applyBlessingPresetToState(state, state.combatStyle);
    }
    state.settings.lastCombatZoneId = zoneId;
    state.settings.lastCombatTab = 'zones';
    const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
    let variant = rollMonsterVariant(mods, Math.random, false);
    if ((state.emberbornLureCharges ?? 0) > 0) {
      state.emberbornLureCharges = Math.max(0, (state.emberbornLureCharges ?? 0) - 1);
      variant = 'shiny';
    }
    const zoneDef = COMBAT_ZONES.find((z) => z.id === zoneId);
    if (zoneDef?.rebirthReq && state.rebirthCount < zoneDef.rebirthReq) {
      get().pushToast(`Requires Rebirth ${zoneDef.rebirthReq}`, `Ascend at the Rebirth Altar to enter ${zoneDef.name}.`, 'crimson');
      return;
    }
    if (mon.isZoneBoss && zoneDef) {
      if (zoneDef.slayerReq && state.skills.slayer.level < zoneDef.slayerReq) {
        get().pushToast(`Requires Bounties Lv ${zoneDef.slayerReq}`, `Raise Bounties to unlock ${zoneDef.name}.`, 'crimson');
        return;
      }
      const zbProgress = getZoneBossUnlockProgress(state, zoneId);
      if (!zbProgress.allDefeated) {
        const remaining = zbProgress.missingIds.length;
        get().pushToast(
          `Zone Boss Locked (${zbProgress.defeatedCount}/${zbProgress.totalCount})`,
          `Defeat ${remaining} remaining monster type${remaining === 1 ? '' : 's'} in ${zoneDef.name} to challenge ${mon.name}.`,
          'crimson',
        );
        return;
      }
    }
    const vStats = getMonsterVariantStats(variant);
    const zIdx = Math.max(0, COMBAT_ZONES.findIndex((z) => z.id === zoneId));
    const eliteChance = ELITE_BASE_SPAWN_CHANCE * ((state.wantedContractRemainingMs ?? 0) > 0 ? 2 : 1);
    const isElite = variant === 'normal' && Math.random() < eliteChance;
    const eliteAffixes = isElite ? rollEliteAffixes(zIdx, Math.random) : [];
    const scaledHp = Math.round(getEffectiveMonsterMaxHp(mon, state) * vStats.hpMult * (isElite ? 1.85 : 1) * (mods.trialEnemyHpMult ?? 1) * wt.enemyHpMult);
    state.activeTask = null;
    state.activeCombat = {
      mode: 'zone',
      zoneId,
      monsterId,
      enemyVariant: variant,
      isEliteWanted: isElite,
      eliteAffixes,
      eliteVoltaicCount: 0,
      sunderStacks: 0,
      momentumStacks: 0,
      enemyChilledHits: 0,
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
      recentLogs: [
        isElite
          ? `☠ WANTED ${mon.name} (${eliteAffixes.map((a) => ELITE_AFFIXES_BY_ID[a]?.name ?? a).join(' · ')})!`
          : `Entered combat with ${vStats.label ? `${vStats.label} ` : ''}${mon.name}.`,
      ],
    };
    const petName = autoEquipMatchingPet(state, { zoneId, combatStyle: state.combatStyle });
    const switchedFaction = autoSwitchMatchingFaction(state, { isCombat: true });
    syncMusicMood(state);
    set({ state, view: 'combat' });
    if (petName) get().pushToast(`Auto-Equipped: ${petName}`, `Matched combat zone.`, 'violet');
    if (switchedFaction) get().pushToast(`Oath Switched: ${FACTIONS[switchedFaction].name}`, `Matched combat style.`, 'gold', 'sys_factions');
  },

  startDungeon: (dungeonId, startFloor) => {
    set({ activityStoppedAlert: null });
    const state = structuredClone(get().state);
    const dg = DUNGEONS_BY_ID[dungeonId];
    if (!dg) return;
    if (dg.rebirthReq && state.rebirthCount < dg.rebirthReq) {
      get().pushToast(`Requires Rebirth ${dg.rebirthReq}`, `Ascend at the Rebirth Altar to enter ${dg.name}.`, 'crimson');
      return;
    }
    const maxCp = state.dungeonCheckpoints[dungeonId] ?? 1;
    const floor = Math.max(1, Math.min(maxCp, startFloor ?? maxCp));
    const enemy = buildScaledDungeonEnemy(dg, floor);
    const mods = computeModifiers(state);
    autoSwitchEquipmentSetForEnemy(state, enemy.style);
    syncBountyHelmForCombat(state, null);
    if (state.autoSwitchBlessingsEnabled !== false) {
      applyBlessingPresetToState(state, state.combatStyle);
    }
    const floorAffix = getDungeonFloorAffix(dungeonId, floor);
    const dgMods = floorAffix && floorAffix.shinyMonsterMult > 1
      ? { ...mods, shinyMonsterChance: Math.min(0.45, mods.shinyMonsterChance * floorAffix.shinyMonsterMult) }
      : mods;
    const variant = rollMonsterVariant(dgMods, Math.random, Boolean(enemy.isGuardian));
    const vStats = getMonsterVariantStats(variant);
    const wtDg = getWorldTierDef(state.worldTier, state.rebirthCount);
    const scaledHp = Math.round(getEffectiveMonsterMaxHp(enemy, state) * vStats.hpMult * wtDg.enemyHpMult * (mods.trialEnemyHpMult ?? 1) * (floorAffix?.enemyHpMult ?? 1));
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
      dungeonRunBoons: {},
      pendingDungeonBoonOffer: null,
      pendingDungeonBoonTimerMs: 0,
      recentLogs: [`Entered ${dg.name} at Floor ${floor}.`],
    };
    const petName = autoEquipMatchingPet(state, { combatStyle: state.combatStyle });
    const switchedFaction = autoSwitchMatchingFaction(state, { isCombat: true });
    syncMusicMood(state);
    set({ state, view: 'combat' });
    if (petName) get().pushToast(`Auto-Equipped: ${petName}`, `Matched ${formatCombatStyleLabel(state.combatStyle).toUpperCase()} style.`, 'violet');
    if (switchedFaction) get().pushToast(`Oath Switched: ${FACTIONS[switchedFaction].name}`, `Matched combat style.`, 'gold', 'sys_factions');
  },

  chooseDungeonBoon: (boonId) => {
    const cur = get().state.activeCombat;
    if (!cur || cur.mode !== 'dungeon' || !cur.pendingDungeonBoonOffer?.includes(boonId)) return;
    const state = structuredClone(get().state);
    const c = state.activeCombat;
    if (!c || c.mode !== 'dungeon' || !c.pendingDungeonBoonOffer?.includes(boonId)) return;
    const picked = applyDungeonBoonSelection(c, boonId);
    if (!picked) return;
    c.recentLogs = [...c.recentLogs, `✦ Selected Boon: ${picked.name} (${picked.effectLabel})`].slice(-25);
    soundEngine.play('loot', { force: true });
    set({ state });
  },

  startWorldBoss: (bossId) => {
    set({ activityStoppedAlert: null });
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
    syncBountyHelmForCombat(state, wb.monsterId);
    if (state.autoSwitchBlessingsEnabled !== false) {
      applyBlessingPresetToState(state, state.combatStyle);
    }
    state.settings.lastCombatTab = 'bosses';
    const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
    const awkMult = (state.awakenedBossCharges ?? 0) > 0 ? 1.5 : 1;
    const variant = rollMonsterVariant(mods, Math.random, true);
    const vStats = getMonsterVariantStats(variant);
    const scaledHp = Math.round(getEffectiveMonsterMaxHp(mon, state) * vStats.hpMult * (mods.trialEnemyHpMult ?? 1) * wt.enemyHpMult * awkMult);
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

  startBossRush: (tier) => {
    set({ activityStoppedAlert: null });
    const state = structuredClone(get().state);
    const tierDef = BOSS_RUSH_TIERS[tier];
    if (!tierDef) return;
    if (state.rebirthCount < tierDef.rebirthReq) {
      get().pushToast(`Requires Rebirth ${tierDef.rebirthReq}`, `Unlock ${tierDef.name} at Rebirth ${tierDef.rebirthReq}.`, 'crimson');
      return;
    }
    const firstBossId = tierDef.bossIds[0];
    const resolvedFirst = resolveBossRushMonster(firstBossId);
    const mon = resolvedFirst?.monster ?? null;
    if (!mon) return;
    const foodQty = state.equippedFoodId ? getOwnedQty(state, state.equippedFoodId) : 0;
    const mods = computeModifiers(state);
    autoSwitchEquipmentSetForEnemy(state, mon.style);
    syncBountyHelmForCombat(state, null);
    if (state.autoSwitchBlessingsEnabled !== false) {
      applyBlessingPresetToState(state, state.combatStyle);
    }
    const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
    const scaledHp = Math.round(getEffectiveMonsterMaxHp(mon, state) * (mods.trialEnemyHpMult ?? 1) * wt.enemyHpMult);
    state.activeTask = null;
    state.activeCombat = {
      mode: 'boss_rush',
      bossRushTier: tier,
      bossRushIndex: 0,
      bossRushTotal: tierDef.bossIds.length,
      bossRushRunStartMs: Date.now(),
      bossRushFoodRemaining: foodQty,
      bossRushSealsEarned: 0,
      bossId: resolvedFirst?.worldBossId,
      monsterId: mon.id,
      enemyVariant: 'normal',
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
      recentLogs: [`👑 Started ${tierDef.name} (${tierDef.bossIds.length} bosses · ${foodQty} food carried)!`],
    };
    const petName = autoEquipMatchingPet(state, { isBoss: true, bossId: mon.id, combatStyle: state.combatStyle });
    syncMusicMood(state);
    set({ state, view: 'combat' });
    soundEngine.play('boss_phase2');
    get().pushToast(`👑 ${tierDef.name} Started!`, `${tierDef.bossIds.length} back-to-back bosses · Single food run (${foodQty} carried).`, 'gold', 'boss_aurelion');
    if (petName) get().pushToast(`Auto-Equipped: ${petName}`, `Ready for the Gauntlet.`, 'violet');
  },

  startWeeklyTrial: () => {
    set({ activityStoppedAlert: null });
    const state = structuredClone(get().state);
    const { trial, weekKey } = getActiveWeeklyTrial(Date.now());
    if (!state.weeklyTrial || state.weeklyTrial.weekKey !== weekKey) {
      state.weeklyTrial = {
        weekKey,
        claimedTiers: [],
        bestWaveThisWeek: 0,
        bestTimeMsThisWeek: null,
        totalGoldClears: state.weeklyTrial?.totalGoldClears ?? 0,
      };
    }
    const firstEnemy = buildWeeklyTrialEnemy(trial, 0);
    if (trial.requiredStyle) {
      const styleToSet: Record<'melee' | 'ranged' | 'magic', EquipmentSetIndex> = { melee: 0, ranged: 1, magic: 2 };
      const targetSet = styleToSet[trial.requiredStyle];
      if (targetSet < 1 + (state.qolUpgrades.qol_equip_sets ?? 0)) {
        state.activeEquipmentSet = targetSet;
      }
      state.combatStyle = trial.requiredStyle;
    }
    syncBountyHelmForCombat(state, null);
    if (state.autoSwitchBlessingsEnabled !== false) {
      applyBlessingPresetToState(state, state.combatStyle);
    }
    state.activeTask = null;
    state.activeCombat = {
      mode: 'weekly_trial',
      weeklyTrialId: trial.id,
      weeklyTrialWeekKey: weekKey,
      weeklyTrialWave: 0,
      weeklyTrialStartMs: Date.now(),
      monsterId: firstEnemy.id,
      enemyVariant: 'normal',
      enemyHp: firstEnemy.maxHp,
      enemyMaxHp: firstEnemy.maxHp,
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
      recentLogs: [`Entered Tower of Trials: ${trial.name} (${trial.subtitle})`],
    };
    syncMusicMood(state);
    set({ state, view: 'combat' });
    soundEngine.play('boss_phase2');
    get().pushToast(`🏛️ ${trial.name}`, `${trial.subtitle} · Non-Lethal 3-Wave Challenge!`, 'gold', 'zb_seraphiel');
  },

  unlockStylePerk: (perkId) => {
    const state = structuredClone(get().state);
    const perk = COMBAT_STYLE_PERKS_BY_ID[perkId];
    if (!perk) return;
    const check = canUnlockStylePerk(state, perk);
    if (!check.ok) {
      get().pushToast('Cannot Unlock Perk', check.reason ?? 'Requirements not met.', 'crimson');
      return;
    }
    const ev = createEmptyTickEvents();
    state.gold -= perk.goldCost;
    consumeOwnedItem(state, 'ess_ember_dust', perk.emberDustCost, ev);
    if (!Array.isArray(state.unlockedStylePerks)) state.unlockedStylePerks = [];
    state.unlockedStylePerks.push(perk.id);
    soundEngine.play('levelup');
    set({ state });
    void saveGameState(state);
    get().pushToast(`${perk.icon} ${perk.name} Unlocked!`, perk.description, 'gold');
  },

  claimTavernBounty: (bountyId) => {
    const state = structuredClone(get().state);
    ensureFreshTavernBoard(state);
    const board = state.tavernBoard!;
    const bounty = [...board.dailies, ...board.weeklies].find((b) => b.id === bountyId);
    if (!bounty || bounty.claimed || bounty.progress < bounty.target) return;
    bounty.claimed = true;
    const r = bounty.rewards;
    const ev = createEmptyTickEvents();
    if (r.gold) { state.gold += r.gold; state.totalGoldEarned += r.gold; }
    if (r.bountyMarks) state.slayerCoins += r.bountyMarks;
    if (r.seals) state.sovereignSeals = (state.sovereignSeals ?? 0) + r.seals;
    if (r.threads) addItemToBank(state, 'mat_artisan_thread', r.threads, ev);
    if (r.emberDust) addItemToBank(state, 'ess_ember_dust', r.emberDust, ev);
    if (r.itemId && r.itemQty) addItemToBank(state, r.itemId, r.itemQty, ev);
    runAllAutoEquips(state);
    if (!state.personalRecords) {
      state.personalRecords = {
        biggestHit: 0, highestDps: 0, longestKillStreak: 0, fastestBossKillMs: {}, highestDungeonFloor: 0, bestSingleGoldDrop: 0, totalPlaytimeMs: 0,
      };
    }
    state.personalRecords.tavernBountiesCompleted = (state.personalRecords.tavernBountiesCompleted ?? 0) + 1;
    const mods = computeModifiers(state);
    let frenzyNote = '';
    if (!mods.disableFrenzy && state.frenzyRemainingMs <= 0) {
      state.surgeCharge = Math.min(100, Math.round(((state.surgeCharge ?? 0) + 25) * 10) / 10);
      if (state.surgeCharge >= 100) {
        state.surgeCharge = 0;
        state.frenzyRemainingMs = mods.frenzyDurationMs;
        frenzyNote = ' · ⚡ Golden Frenzy Triggered!';
      } else {
        frenzyNote = ' · ⚡ +25% Frenzy';
      }
    }
    soundEngine.play('chest', { force: true });
    set({ state });
    void saveGameState(state);
    get().pushToast('📜 Tavern Bounty Claimed!', `${bounty.title}${frenzyNote}`, 'gold', 'item_chest');
  },

  claimTavernWeeklyBonus: () => {
    const state = structuredClone(get().state);
    ensureFreshTavernBoard(state);
    const board = state.tavernBoard!;
    if (board.weeklyBonusClaimed || board.weeklies.length === 0 || !board.weeklies.every((w) => w.claimed)) return;
    board.weeklyBonusClaimed = true;
    const ev = createEmptyTickEvents();
    const r = WEEKLY_BONUS_REWARD;
    if (r.seals) state.sovereignSeals = (state.sovereignSeals ?? 0) + r.seals;
    if (r.threads) addItemToBank(state, 'mat_artisan_thread', r.threads, ev);
    if (r.emberDust) addItemToBank(state, 'ess_ember_dust', r.emberDust, ev);
    if (r.itemId && r.itemQty) addItemToBank(state, r.itemId, r.itemQty, ev);
    soundEngine.play('rebirth', { force: true });
    set({ state });
    void saveGameState(state);
    get().pushToast(
      '🏆 Weekly Tavern Chest Claimed!',
      `+${r.seals ?? 0} Sovereign Seals, +${r.threads ?? 0} Threads, +${r.emberDust ?? 0} Ember Dust & ${r.itemQty ?? 0}× Void Chest!`,
      'gold',
      'item_chest',
    );
  },

  buyMerchantDeal: (dealId) => {
    const state = structuredClone(get().state);
    const win = getMerchantWindow();
    if (!win.isOpen) {
      get().pushToast('Merchant Departed', 'The Traveling Merchant will return on the next caravan window.', 'crimson');
      return;
    }
    const rerollCount = getMerchantRerollCount(state, win.cycleId);
    const deals = getMerchantDeals(state, win.cycleId, rerollCount);
    const deal = deals.find((d) => d.id === dealId);
    if (!deal) return;
    if (state.gameMode === 'ironman' && deal.ironmanBlocked) {
      get().pushToast('🛡️ Ironman Self-Found', 'Gear, outfit, and cache shortcuts from the Caravan are locked in Ironman mode.', 'crimson');
      return;
    }
    const key = getMerchantPurchaseKey(win.cycleId, deal.id, rerollCount);
    const bought = getMerchantDealPurchased(state, win.cycleId, deal.id, rerollCount);
    if (bought >= deal.maxStock) return;
    const ev = createEmptyTickEvents();

    if (deal.kind === 'sell_buyback') {
      const owned = getOwnedQty(state, deal.itemId);
      if (owned < deal.qty) {
        get().pushToast('Not Enough Materials', `Need ${deal.qty}× ${ITEMS[deal.itemId]?.name ?? deal.itemId}.`, 'crimson');
        return;
      }
      consumeOwnedItem(state, deal.itemId, deal.qty, ev);
      const payout = deal.goldPayout ?? 0;
      state.gold += payout;
      state.totalGoldEarned += payout;
      get().pushToast('💰 2× Buyback Complete!', `Sold ${deal.qty}× ${ITEMS[deal.itemId]?.name} for ${payout.toLocaleString()}g!`, 'emerald', 'item_gold');
    } else {
      const gCost = deal.goldCost ?? 0;
      const tCost = deal.threadCost ?? 0;
      if (state.gold < gCost) {
        get().pushToast('Insufficient Gold', `Need ${gCost.toLocaleString()}g.`, 'crimson');
        return;
      }
      if (tCost > 0 && getOwnedQty(state, 'mat_artisan_thread') < tCost) {
        get().pushToast('Need Artisan Threads', `Need ${tCost}× Artisan Threads.`, 'crimson');
        return;
      }
      state.gold -= gCost;
      if (tCost > 0) consumeOwnedItem(state, 'mat_artisan_thread', tCost, ev);
      addItemToBank(state, deal.itemId, deal.qty, ev);
      runAllAutoEquips(state);
      get().pushToast('🛒 Caravan Deal Purchased!', `Received ${deal.qty}× ${ITEMS[deal.itemId]?.name ?? deal.itemId}.`, 'gold', ITEMS[deal.itemId]?.spriteKey ?? 'item_gold');
    }

    if (!state.merchantPurchases) state.merchantPurchases = {};
    state.merchantPurchases[key] = bought + 1;
    if (!state.personalRecords) {
      state.personalRecords = {
        biggestHit: 0, highestDps: 0, longestKillStreak: 0, fastestBossKillMs: {}, highestDungeonFloor: 0, bestSingleGoldDrop: 0, totalPlaytimeMs: 0,
      };
    }
    state.personalRecords.merchantTradesCompleted = (state.personalRecords.merchantTradesCompleted ?? 0) + 1;
    soundEngine.play('loot');
    set({ state });
    void saveGameState(state);
  },

  rerollMerchantDeals: () => {
    const state = structuredClone(get().state);
    const win = getMerchantWindow();
    if (!win.isOpen) {
      get().pushToast('Merchant Departed', 'Wait for the Traveling Merchant to return before rerolling stock.', 'crimson');
      return;
    }
    const curRerolls = getMerchantRerollCount(state, win.cycleId);
    const cost = getMerchantRerollCost(curRerolls, state.rebirthCount);
    if (state.gold < cost) {
      get().pushToast('Not Enough Gold', `Need ${cost.toLocaleString()}g to reroll Caravan stock.`, 'crimson');
      return;
    }
    state.gold -= cost;
    state.merchantRerolls = { [win.cycleId]: curRerolls + 1 };
    soundEngine.play('loot');
    set({ state });
    void saveGameState(state);
    get().pushToast('🎲 Caravan Stock Rerolled!', `Paid ${cost.toLocaleString()}g for fresh Merchant offers.`, 'gold', 'item_gold');
  },

  pickTavernRelicDraftCard: (cardIndex, currency) => {
    if (cardIndex !== 0 && cardIndex !== 1 && cardIndex !== 2) return;
    const state = structuredClone(get().state);
    const win = getMerchantWindow(Date.now());
    if (
      state.tavernRelicDraft &&
      state.tavernRelicDraft.cycleId === win.cycleId &&
      state.tavernRelicDraft.pickedIndex !== null
    ) {
      return;
    }
    const cost = getTavernRelicDraftCost(state);
    if (currency === 'gold') {
      if (state.gold < cost.gold) {
        get().pushToast('Not Enough Gold', `Need ${cost.gold.toLocaleString()}g to draw a Relic card.`, 'crimson');
        return;
      }
      state.gold -= cost.gold;
    } else {
      if ((state.slayerCoins ?? 0) < cost.marks) {
        get().pushToast('Not Enough Bounty Marks', `Need ${cost.marks} Bounty Marks to draw a Relic card.`, 'crimson');
        return;
      }
      state.slayerCoins -= cost.marks;
    }

    const cards = generateTavernRelicDraftCards(
      win.cycleId,
      state.rebirthCount ?? 0,
      state.metaTotalLevel ?? 0,
    );
    state.tavernRelicDraft = {
      cycleId: win.cycleId,
      pickedIndex: cardIndex,
      cards,
    };

    const picked = cards[cardIndex];
    const ev = createEmptyTickEvents();
    const parts: string[] = [];

    for (const it of picked.items ?? []) {
      if (JEWELS_BY_ID[it.itemId]) {
        if (!state.ownedJewels) state.ownedJewels = {};
        state.ownedJewels[it.itemId] = (state.ownedJewels[it.itemId] ?? 0) + it.qty;
        parts.push(`${it.qty}× ${JEWELS_BY_ID[it.itemId].name}`);
      } else {
        addItemToBank(state, it.itemId, it.qty, ev);
        parts.push(`${it.qty}× ${ITEMS[it.itemId]?.name ?? it.itemId}`);
      }
    }
    if (picked.jewelId && picked.jewelQty) {
      if (!state.ownedJewels) state.ownedJewels = {};
      state.ownedJewels[picked.jewelId] = (state.ownedJewels[picked.jewelId] ?? 0) + picked.jewelQty;
      parts.push(`${picked.jewelQty}× ${JEWELS_BY_ID[picked.jewelId]?.name ?? picked.jewelId}`);
    }
    if (picked.gold) {
      state.gold += picked.gold;
      state.totalGoldEarned += picked.gold;
      parts.push(`+${picked.gold.toLocaleString()}g`);
    }
    if (picked.bountyMarks) {
      state.slayerCoins = (state.slayerCoins ?? 0) + picked.bountyMarks;
      parts.push(`+${picked.bountyMarks} Bounty Marks`);
    }
    if (picked.surgeCharge) {
      state.surgeCharge = Math.min(100, Math.round(((state.surgeCharge ?? 0) + picked.surgeCharge) * 10) / 10);
      parts.push(`+${picked.surgeCharge}% Surge`);
    }

    runAllAutoEquips(state);
    soundEngine.play(picked.tier === 'jackpot' ? 'rebirth' : 'chest', { force: true });
    set({ state });
    void saveGameState(state);

    const tierLabel =
      picked.tier === 'jackpot' ? '🏆 Jackpot!' : picked.tier === 'rare' ? '✦ Rare Relic!' : 'Solid Haul!';
    get().pushToast(
      `Tavern Draft — ${tierLabel}`,
      `${picked.title}: ${parts.join(' · ')}`,
      picked.tier === 'jackpot' ? 'gold' : picked.tier === 'rare' ? 'violet' : 'emerald',
      picked.spriteKey,
    );
  },

  setCombatStyle: (style) => {
    const state = structuredClone(get().state);
    state.combatStyle = style;
    if (state.activeCombat && state.autoSwitchBlessingsEnabled !== false) {
      applyBlessingPresetToState(state, style);
    }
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
    const splitMap = { ...(state.combatDefenceSplitByStyle ?? {}) };
    let next: CombatXpSkill[];
    if (skillId === 'defence') {
      if (!current.includes('defence')) {
        // Off -> 25% (balanced 75/25)
        next = allowed.filter((s) => current.includes(s) || s === 'defence');
        splitMap[style] = 25;
      } else if (current.length > 1) {
        if ((splitMap[style] ?? 25) === 25) {
          // 25% -> 50% (even 50/50)
          next = current;
          splitMap[style] = 50;
        } else {
          // 50% -> Off (100% offense)
          next = current.filter((s) => s !== 'defence');
          splitMap[style] = 25;
        }
      } else {
        // Cannot disable last active skill (Defense solo stays 100%)
        return;
      }
    } else if (current.includes(skillId)) {
      if (current.length <= 1) return;
      next = current.filter((s) => s !== skillId);
    } else {
      next = allowed.filter((s) => current.includes(s) || s === skillId);
    }
    state.combatDefenceSplitByStyle = splitMap;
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

  triggerCombatGuard: () => {
    const state = structuredClone(get().state);
    if (activateCombatGuard(state)) {
      soundEngine.play('guard_clang');
      set({ state });
    }
  },

  collectAllReady: () => {
    const state = structuredClone(get().state);
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    const res = collectAllReadyInState(state, mods, ev, Math.random);
    const total = res.plots + res.quests + res.challenges;
    if (total === 0) {
      get().pushToast('All Caught Up', 'No ready crops, quests, or challenges right now.', 'info');
      return;
    }
    const parts: string[] = [];
    if (res.plots > 0) parts.push(`${res.plots} crop${res.plots > 1 ? 's' : ''}`);
    if (res.quests > 0) parts.push(`${res.quests} quest${res.quests > 1 ? 's' : ''}`);
    if (res.challenges > 0) parts.push(`${res.challenges} challenge${res.challenges > 1 ? 's' : ''}`);
    soundEngine.play('chest', { force: true });
    get().pushToast(`Collected All Ready (${total})`, parts.join(' · '), 'emerald', 'item_gold');
    set({ state });
  },

  manualEat: () => {
    const state = structuredClone(get().state);
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    if (eatFood(state, mods, ev)) soundEngine.play('heal', { force: true });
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
      const maxSlots = getMaxActivePrayers(state);
      if (state.activePrayers.length >= maxSlots) {
        const keep = Math.max(0, maxSlots - 1);
        const replacedId = state.activePrayers[0];
        state.activePrayers = [...state.activePrayers.slice(state.activePrayers.length - keep), prayerId];
        get().pushToast(
          'Swapped Blessing',
          `Replaced ${PRAYERS_BY_ID[replacedId]?.name ?? replacedId} (${state.activePrayers.length}/${maxSlots} slots)`,
          'info',
          'skill_prayer',
        );
      } else {
        state.activePrayers = [...state.activePrayers, prayerId];
      }
    }
    set({ state });
  },

  saveBlessingPreset: (presetKey) => {
    const state = structuredClone(get().state);
    const meta = BLESSING_PRESET_META[presetKey];
    const wantSkilling = meta.category === 'skilling';
    const matching = state.activePrayers.filter((id) => {
      const pr = PRAYERS_BY_ID[id];
      if (!pr) return false;
      return wantSkilling ? pr.category === 'skilling' : pr.category !== 'skilling';
    });
    if (matching.length === 0) {
      get().pushToast(
        `No ${meta.label} Blessings Active`,
        `Activate ${wantSkilling ? 'Skilling' : 'Combat'} blessings first before saving to the ${meta.label} preset.`,
        'info',
      );
      return;
    }
    if (!state.blessingPresets) state.blessingPresets = {};
    state.blessingPresets[presetKey] = matching.slice(0, getMaxActivePrayers(state));
    set({ state });
    void saveGameState(state);
    get().pushToast(`Saved ${meta.label} Preset`, `${matching.map((id) => PRAYERS_BY_ID[id]?.name).join(', ')}`, 'emerald', 'skill_prayer');
  },

  applyBlessingPreset: (presetKey) => {
    const state = structuredClone(get().state);
    const meta = BLESSING_PRESET_META[presetKey];
    const res = applyBlessingPresetToState(state, presetKey);
    set({ state });
    if (res.usedPreset) {
      get().pushToast(`Applied ${meta.label} Preset`, `${res.appliedIds.map((id) => PRAYERS_BY_ID[id]?.name).join(', ')}`, 'gold', 'skill_prayer');
    } else {
      get().pushToast(`${meta.label} Mode`, `Cleared opposite-category vows (no ${meta.label} preset saved yet).`, 'info', 'skill_prayer');
    }
  },

  clearBlessingPreset: (presetKey) => {
    const state = structuredClone(get().state);
    if (!state.blessingPresets?.[presetKey]) return;
    delete state.blessingPresets[presetKey];
    set({ state });
    void saveGameState(state);
    get().pushToast(`Cleared ${BLESSING_PRESET_META[presetKey].label} Preset`, 'Saved vows removed.', 'info');
  },

  toggleAutoSwitchBlessings: () => {
    const state = structuredClone(get().state);
    state.autoSwitchBlessingsEnabled = state.autoSwitchBlessingsEnabled === false;
    set({ state });
    get().pushToast(
      `Blessing Auto-Switch: ${state.autoSwitchBlessingsEnabled ? 'ON' : 'OFF'}`,
      state.autoSwitchBlessingsEnabled
        ? 'Automatically swaps Combat/Skilling presets and disables opposite vows.'
        : 'Blessings will stay active until toggled manually.',
      state.autoSwitchBlessingsEnabled ? 'emerald' : 'info',
    );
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
    state.bonesOffered = (state.bonesOffered ?? 0) + count;
    const ev = createEmptyTickEvents();
    recordTreasureClueProgress(state, 'offer_bones', count, ev);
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
    const tierDef = SLAYER_TIERS.find((t) => t.id === tier);
    if (!tierDef || state.metaCombatLevel < tierDef.combatLevelReq) {
      get().pushToast('Tier Locked', `Requires Combat Lv ${tierDef?.combatLevelReq ?? 1}.`, 'crimson');
      return;
    }
    if (state.slayerTask && state.slayerTask.progress < state.slayerTask.required) {
      get().pushToast(
        'Contract Already Active',
        'Complete your active contract or use Paid Reroll to change target or tier.',
        'gold',
      );
      return;
    }
    if (tier !== 'boss') {
      const slayerLv = state.skills.slayer?.level ?? 1;
      const hasUnlocked = tierDef.monsterPool.some((id) => {
        const mon = MONSTERS[id];
        if (!mon) return false;
        const z = COMBAT_ZONES.find((cz) => cz.id === mon.zoneId);
        return state.rebirthCount >= (z?.rebirthReq ?? 0) && slayerLv >= Math.max(mon.slayerReq ?? 0, z?.slayerReq ?? 0);
      });
      if (!hasUnlocked) {
        get().pushToast('Bounties Level Too Low', 'Unlock at least one zone in this contract tier first.', 'crimson');
        return;
      }
    }
    assignSlayerTask(state, tier, Math.random);
    soundEngine.play('loot');
    set({ state });
    void saveGameState(state);
  },

  rerollSlayerTask: (targetTier) => {
    const state = structuredClone(get().state);
    const cur = state.slayerTask;
    if (!cur) return;
    const nextTier = targetTier ?? cur.tier;
    const tierDef = SLAYER_TIERS.find((t) => t.id === nextTier);
    if (!tierDef || state.metaCombatLevel < tierDef.combatLevelReq) {
      get().pushToast('Tier Locked', `Requires Combat Lv ${tierDef?.combatLevelReq ?? 1}.`, 'crimson');
      return;
    }
    const cost = getSlayerRerollCost(nextTier === 'boss' || cur.tier === 'boss' ? 'boss' : nextTier);
    if (state.slayerCoins < cost) {
      get().pushToast('Not Enough Bounty Marks', `Rerolling this contract costs ${cost} Bounty Marks.`, 'crimson');
      return;
    }
    state.slayerCoins -= cost;
    assignSlayerTask(state, nextTier, Math.random, {
      forceNew: true,
      excludeMonsterId: cur.monsterId,
    });
    soundEngine.play('loot');
    const nextName = MONSTERS[state.slayerTask?.monsterId ?? '']?.name ?? 'new target';
    get().pushToast(
      nextTier !== cur.tier ? `Switched to ${tierDef.name}` : 'Bounty Rerolled',
      `New target: ${nextName} (-${cost} Marks).`,
      'gold',
      'skill_slayer',
    );
    set({ state });
    void saveGameState(state);
  },

  buySlayerItem: (shopId, qty = 1) => {
    const state = structuredClone(get().state);
    const def = SLAYER_SHOP.find((s) => s.id === shopId);
    if (!def) return;
    if (state.gameMode === 'ironman' && def.itemRewardId) {
      get().pushToast('🛡️ Ironman Self-Found', 'Direct gear & supply purchases from the Bounty Shop are locked in Ironman mode.', 'crimson');
      return;
    }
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
    if (def.id === 'sl_wanted_contract') {
      const added = WANTED_CONTRACT_DURATION_MS * count;
      state.wantedContractRemainingMs = Math.min(WANTED_CONTRACT_MAX_MS, (state.wantedContractRemainingMs ?? 0) + added);
      soundEngine.play('loot');
      set({ state });
      void saveGameState(state);
      get().pushToast('☠ Wanted Contract Active!', `Elite spawn chance doubled for ${Math.round(state.wantedContractRemainingMs / 60000)}m.`, 'gold', 'skill_slayer');
      return;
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
      runAllAutoEquips(state);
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
    if (def.chargeKind === 'pet_bond_elixir' && !state.activePetId) {
      get().pushToast('No Active Pet', 'Equip a companion pet before buying a Pet Bond Elixir.', 'crimson');
      return;
    }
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
      const ev = createEmptyTickEvents();
      addItemToBank(state, 'mat_refine_stone', 8 * count, ev);
      addItemToBank(state, 'mat_void_crystal', 4 * count, ev);
      addItemOrAutoOpenChest(state, 'chest_void', count, computeModifiers(state), Math.random, ev, 'bank');
      for (const n of ev.notifications) get().pushToast(n.title, n.body, n.tone, n.spriteKey);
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

  toggleAutoEquipBountyHelm: () => {
    const state = structuredClone(get().state);
    state.autoEquipBountyHelmEnabled = state.autoEquipBountyHelmEnabled === false ? true : false;
    syncBountyHelmForCombat(state, state.activeCombat?.monsterId ?? null);
    set({ state });
    void saveGameState(state);
  },

  // ============ BANK, GEAR & FORGE ============
  equipItem: (itemId, targetSlot, setIdx) => {
    const state = structuredClone(get().state);
    const item = ITEMS[itemId];
    const inBank = state.bank[itemId] ?? 0;
    const inInv = state.inventory?.[itemId] ?? 0;
    const hasActivePotionCharges = item?.kind === 'potion' && (state.activePotionCharges[itemId] ?? 0) > 0;
    if (!item || (inBank <= 0 && inInv <= 0 && !hasActivePotionCharges)) return;
    if (item.levelReq && item.skillReq && state.skills[item.skillReq].level < item.levelReq) {
      get().pushToast(`Requires ${SKILLS[item.skillReq].name} Lv ${item.levelReq}`, undefined, 'crimson');
      return;
    }
    const unlocked = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
    const targetSetIdx = setIdx ?? state.activeEquipmentSet;
    if (targetSetIdx >= unlocked) {
      get().pushToast('Loadout Locked', 'Unlock extra Equipment Sets in the Shop.', 'gold');
      return;
    }
    if (!isItemAllowedInSet(item, targetSetIdx)) {
      const meta = EQUIPMENT_SET_META[targetSetIdx];
      get().pushToast(
        `Set #${targetSetIdx + 1} is ${meta.label} Only`,
        targetSetIdx === 3
          ? `${item.name} is combat gear. Set #4 (Skilling) holds skilling outfits, tools, potions, capes, and utility accessories!`
          : item.isSkillingGear
            ? `${item.name} is skilling gear. Equip it in Set #4 (Skilling)!`
            : `${item.name} doesn't match ${meta.label} or Hybrid gear. Equip it in its matching style loadout!`,
        'crimson',
      );
      return;
    }
    const eq = state.equipmentSets[targetSetIdx];
    let slot = targetSlot ?? item.slot;
    if (!slot) return;
    if (item.slot === 'ring') {
      const ownedTotal = inBank + inInv;
      if (!targetSlot) {
        if (!eq.ring || eq.ring === itemId) {
          slot = 'ring';
        } else if (!eq.ring2 || eq.ring2 === itemId) {
          if (eq.ring === itemId && ownedTotal < 2) {
            get().pushToast('Need 2 Copies', `You only own 1× ${item.name} — cannot equip in both ring slots.`, 'crimson');
            return;
          }
          slot = 'ring2';
        } else {
          const style = EQUIPMENT_SET_META[targetSetIdx].fixedStyle ?? state.combatStyle;
          const s1 = scoreItemPower(eq.ring, style, state.itemRefinement[eq.ring] ?? 0);
          const s2 = scoreItemPower(eq.ring2, style, state.itemRefinement[eq.ring2] ?? 0);
          slot = s2 < s1 ? 'ring2' : 'ring';
        }
      } else if (targetSlot === 'ring' || targetSlot === 'ring2') {
        const otherId = targetSlot === 'ring' ? eq.ring2 : eq.ring;
        if (otherId === itemId && ownedTotal < 2) {
          get().pushToast('Need 2 Copies', `You only own 1× ${item.name} — cannot equip in both ring slots.`, 'crimson');
          return;
        }
        slot = targetSlot;
      }
    }
    if (item.kind === 'potion') {
      if ((state.activePotionCharges[itemId] ?? 0) <= 0) {
        if (inInv > 0) {
          state.inventory[itemId] -= 1;
          if (state.inventory[itemId] <= 0) delete state.inventory[itemId];
        } else {
          consumeItemFromBank(state, itemId, 1);
        }
        const potBonusMult = (state.qolUpgrades.qol_auto_potion ?? 0) >= 1 ? 1.25 : 1;
        state.activePotionCharges[itemId] = Math.round((item.potionCharges ?? 25) * potBonusMult);
      }
    }
    eq[slot] = itemId;
    if (slot === 'weapon' && item.twoHanded) {
      eq.offhand = null;
    } else if (slot === 'offhand' && eq.weapon && ITEMS[eq.weapon]?.twoHanded) {
      eq.weapon = null;
    }
    if (slot === 'helm' && state.bountyHelmSavedBySet?.[targetSetIdx] !== undefined) {
      delete state.bountyHelmSavedBySet[targetSetIdx];
    }
    const isToolSlot = slot === 'toolPickaxe' || slot === 'toolHatchet' || slot === 'toolRod';
    if (isToolSlot && state.settings.syncToolsAcrossLoadouts !== false) {
      for (const s of state.equipmentSets) s[slot] = itemId;
    }
    if (item.kind !== 'potion') {
      relocateWornCopiesFromInventoryToBank(state, itemId);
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
    if (slot === 'helm' && state.bountyHelmSavedBySet?.[targetSetIdx] !== undefined) {
      delete state.bountyHelmSavedBySet[targetSetIdx];
    }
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
      get().pushToast('Loadout Locked', 'Unlock extra Equipment Sets in the Shop.', 'gold');
      return;
    }
    state.activeEquipmentSet = idx;
    state.combatStyle = getLoadoutCombatStyle(state.equipmentSets[idx], idx);
    if (state.activeCombat && state.autoSwitchBlessingsEnabled !== false) {
      applyBlessingPresetToState(state, state.combatStyle);
    }
    const petName = autoEquipMatchingPet(state, { combatStyle: state.combatStyle });
    set({ state });
    if (petName) get().pushToast(`Auto-Equipped: ${petName}`, `Best owned pet for ${formatCombatStyleLabel(state.combatStyle).toUpperCase()}.`, 'violet');
  },

  toggleLockItem: (itemId) => {
    const state = structuredClone(get().state);
    state.lockedItems[itemId] = !state.lockedItems[itemId];
    set({ state });
  },

  sellItem: (itemId, qty) => {
    if (!Number.isFinite(qty) || qty <= 0) return;
    const state = structuredClone(get().state);
    if (state.lockedItems[itemId]) return;
    const item = ITEMS[itemId];
    if (!item) return;
    const { bankAvailable, wornReserved } = getStorageBreakdown(state, itemId);
    const count = Math.min(bankAvailable, Math.max(0, Math.floor(qty)));
    if (count <= 0) {
      if (wornReserved > 0) {
        get().pushToast('Item Equipped', 'Unequip this item before selling it.', 'crimson');
      }
      return;
    }
    consumeItemFromBank(state, itemId, count);
    const remainingQty = getOwnedQty(state, itemId);
    if (remainingQty <= 0) {
      for (const eq of state.equipmentSets) {
        for (const slot of Object.keys(eq) as EquipmentSlot[]) {
          if (eq[slot] === itemId) eq[slot] = null;
        }
      }
      returnSocketedJewelsForItem(state, itemId);
    } else if (remainingQty === 1) {
      for (const eq of state.equipmentSets) {
        if (eq.ring === itemId && eq.ring2 === itemId) eq.ring2 = null;
      }
    }
    const gold = getItemSellValue(item) * count;
    state.gold += gold;
    state.totalGoldEarned += gold;
    state.lastSaleUndo = {
      itemId,
      qty: count,
      gold,
      source: 'bank',
      expiresAt: Date.now() + 10_000,
    };
    soundEngine.play('loot');
    set({ state });
  },

  sellInventoryItem: (itemId, qty) => {
    if (!Number.isFinite(qty) || qty <= 0) return;
    const state = structuredClone(get().state);
    if (state.lockedItems[itemId]) return;
    const item = ITEMS[itemId];
    if (!item) return;
    const { invAvailable, wornReserved } = getStorageBreakdown(state, itemId);
    const count = Math.min(invAvailable, Math.max(0, Math.floor(qty)));
    if (count <= 0) {
      if (wornReserved > 0) {
        get().pushToast('Item Equipped', 'Unequip this item before selling it.', 'crimson');
      }
      return;
    }
    state.inventory[itemId] -= count;
    if (state.inventory[itemId] <= 0) delete state.inventory[itemId];
    const remainingQty = getOwnedQty(state, itemId);
    if (remainingQty <= 0) {
      for (const eq of state.equipmentSets) {
        for (const slot of Object.keys(eq) as EquipmentSlot[]) {
          if (eq[slot] === itemId) eq[slot] = null;
        }
      }
      returnSocketedJewelsForItem(state, itemId);
    } else if (remainingQty === 1) {
      for (const eq of state.equipmentSets) {
        if (eq.ring === itemId && eq.ring2 === itemId) eq.ring2 = null;
      }
    }
    const gold = getItemSellValue(item) * count;
    state.gold += gold;
    state.totalGoldEarned += gold;
    state.lastSaleUndo = {
      itemId,
      qty: count,
      gold,
      source: 'inventory',
      expiresAt: Date.now() + 10_000,
    };
    soundEngine.play('loot');
    set({ state });
  },

  undoLastSale: () => {
    const state = structuredClone(get().state);
    const u = state.lastSaleUndo;
    if (!u) return;
    if (Date.now() > u.expiresAt) {
      state.lastSaleUndo = null;
      set({ state });
      get().pushToast('Buyback Expired', 'The 10-second buyback window has ended.', 'info');
      return;
    }
    if (state.gold < u.gold) {
      get().pushToast('Not Enough Gold', `Need ${u.gold.toLocaleString()}g to buy back ${ITEMS[u.itemId]?.name ?? u.itemId}.`, 'crimson');
      return;
    }
    state.gold -= u.gold;
    state.totalGoldEarned = Math.max(0, state.totalGoldEarned - u.gold);
    if (u.source === 'inventory') {
      const alreadyInInv = Boolean(state.inventory?.[u.itemId] && state.inventory[u.itemId] > 0);
      if (alreadyInInv || Object.keys(state.inventory ?? {}).length < MAX_INVENTORY_SLOTS) {
        addItemToInventory(state, u.itemId, u.qty);
      } else {
        addItemToBank(state, u.itemId, u.qty);
      }
    } else {
      addItemToBank(state, u.itemId, u.qty);
    }
    state.lastSaleUndo = null;
    soundEngine.play('tick');
    get().pushToast('Sale Undone', `Restored ${u.qty}× ${ITEMS[u.itemId]?.name ?? u.itemId} (-${u.gold.toLocaleString()}g).`, 'emerald', ITEMS[u.itemId]?.spriteKey);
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
    const mods = computeModifiers(state);
    const res = salvageItemInState(state, itemId, qty, source, Math.random, ev, mods);
    if (res.count <= 0) {
      if (getWornReservedCount(state, itemId) > 0) {
        get().pushToast('Item Equipped', 'Unequip this item before salvaging it.', 'crimson');
      }
      return;
    }
    if (getOwnedQty(state, itemId) <= 0 && getWornReservedCount(state, itemId) <= 0) {
      returnSocketedJewelsForItem(state, itemId);
    }
    soundEngine.play('chest');
    const summary = Object.entries(res.items)
      .slice(0, 5)
      .map(([id, q]) => `${q}× ${ITEMS[id]?.name ?? id}`)
      .join(', ');
    const extras = [
      res.threadsGained > 0 ? `+${res.threadsGained} Artisan Thread` : '',
      res.gold > 0 ? `+${res.gold.toLocaleString()}g` : '',
      res.xpGained > 0 ? `+${res.xpGained.toLocaleString()} Salv XP` : '',
    ].filter(Boolean).join(' · ');
    get().pushToast(
      `♻ Salvaged ${res.count}× ${item.name}`,
      `${extras}${extras && summary ? ' · ' : ''}${summary || (extras ? '' : 'Ember Dust stored.')}`,
      res.items.mat_void_crystal || res.items.mat_refine_stone ? 'gold' : 'emerald',
      item.spriteKey,
    );
    set({ state });
  },

  salvageAllUnlockedSpareGear: () => {
    const state = structuredClone(get().state);
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    let totalCount = 0;
    let totalGold = 0;
    let totalXp = 0;
    const totalOut: Record<string, number> = {};
    for (const [id, qty] of Object.entries(getAvailableBankMap(state))) {
      if (qty <= 0 || state.lockedItems[id]) continue;
      const item = ITEMS[id];
      if (
        !isSalvageableItem(item) ||
        item.isShiny ||
        item.isEternal ||
        item.isPinnacle ||
        item.isSkillingGear ||
        item.isLuckyRelic ||
        item.uniqueDropFrom ||
        ONE_TIME_BOUNTY_GEAR_IDS.has(item.id) ||
        item.kind === 'tool' ||
        item.rarity === 'mythic' ||
        item.rarity === 'legendary'
      ) {
        continue;
      }
      const res = salvageItemInState(state, id, qty, 'bank', Math.random, ev, mods);
      totalCount += res.count;
      totalGold += res.gold;
      totalXp += res.xpGained;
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
      const extras = [
        totalGold > 0 ? `+${totalGold.toLocaleString()}g` : '',
        totalXp > 0 ? `+${totalXp.toLocaleString()} Salv XP` : '',
      ].filter(Boolean).join(' · ');
      get().pushToast(
        `♻ Salvaged ${totalCount} Spare Gear Item${totalCount === 1 ? '' : 's'}`,
        `${extras}${extras && summary ? ' · ' : ''}${summary || 'Ember Dust deposited to Bank.'}`,
        totalOut.mat_void_crystal || totalOut.mat_refine_stone ? 'gold' : 'emerald',
      );
    } else {
      get().pushToast('Nothing to Salvage', 'No unlocked spare Common–Epic gear found in Bank.', 'info');
    }
    set({ state });
  },

  salvageLootBoxGear: () => {
    const state = structuredClone(get().state);
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    let totalCount = 0;
    let totalGold = 0;
    let totalXp = 0;
    const totalOut: Record<string, number> = {};
    for (const [id, qty] of Object.entries({ ...(state.lootBox ?? {}) })) {
      if (qty <= 0 || state.lockedItems[id]) continue;
      const item = ITEMS[id];
      if (
        !isSalvageableItem(item) ||
        item.isShiny ||
        item.isEternal ||
        item.isPinnacle ||
        item.isSkillingGear ||
        item.isLuckyRelic ||
        item.uniqueDropFrom ||
        ONE_TIME_BOUNTY_GEAR_IDS.has(item.id)
      ) continue;
      const res = salvageItemInState(state, id, qty, 'loot_box', Math.random, ev, mods);
      totalCount += res.count;
      totalGold += res.gold;
      totalXp += res.xpGained;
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
      const extras = [
        totalGold > 0 ? `+${totalGold.toLocaleString()}g` : '',
        totalXp > 0 ? `+${totalXp.toLocaleString()} Salv XP` : '',
      ].filter(Boolean).join(' · ');
      get().pushToast(
        `♻ Salvaged ${totalCount} Loot Box Item${totalCount === 1 ? '' : 's'}`,
        `${extras}${extras && summary ? ' · ' : ''}${summary ? `${summary} (sent to Bank)` : 'Ember Dust sent to Bank.'}`,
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
    let salvagedGold = 0;
    let salvagedXp = 0;
    const totalOut: Record<string, number> = {};
    const ev = createEmptyTickEvents();
    const mods = computeModifiers(state);
    for (const [id, qty] of preview.toSalvage) {
      const res = salvageItemInState(state, id, qty, 'bank', Math.random, ev, mods);
      salvagedCount += res.count;
      salvagedGold += res.gold;
      salvagedXp += res.xpGained;
      for (const [mid, mq] of Object.entries(res.items)) {
        totalOut[mid] = (totalOut[mid] ?? 0) + mq;
      }
    }
    soundEngine.play('chest');
    const parts: string[] = [];
    if (soldCount > 0) parts.push(`Sold ${soldCount} (+${soldGold.toLocaleString()}g)`);
    if (salvagedCount > 0) {
      const matStr = Object.entries(totalOut).slice(0, 3).map(([id, q]) => `${q}× ${ITEMS[id]?.name ?? id}`).join(', ');
      const exStr = [
        salvagedGold > 0 ? `+${salvagedGold.toLocaleString()}g` : '',
        salvagedXp > 0 ? `+${salvagedXp.toLocaleString()} Salv XP` : '',
      ].filter(Boolean).join(', ');
      parts.push(`Salvaged ${salvagedCount}${exStr || matStr ? ` (${[exStr, matStr].filter(Boolean).join(', ')})` : ''}`);
    }
    get().pushToast('Auto-Rules Applied to Bank', parts.join(' · '), 'gold');
    set({ state });
  },

  sellAllUnlockedTrash: () => {
    const state = structuredClone(get().state);
    let gained = 0;
    for (const [id, qty] of Object.entries(getAvailableBankMap(state))) {
      if (state.lockedItems[id]) continue;
      const item = ITEMS[id];
      if (
        !item ||
        item.isShiny ||
        item.isEternal ||
        item.isPinnacle ||
        item.isSkillingGear ||
        item.isLuckyRelic ||
        item.uniqueDropFrom ||
        ONE_TIME_BOUNTY_GEAR_IDS.has(item.id) ||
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
      gained += getItemSellValue(item) * qty;
    }
    if (gained > 0) {
      state.gold += gained;
      state.totalGoldEarned += gained;
      soundEngine.play('loot');
      get().pushToast('Sold Unlocked Items', `+${gained.toLocaleString()} Gold`, 'gold');
    }
    set({ state });
  },

  openChest: (chestId, qty, source) => {
    const state = structuredClone(get().state);
    const chest = ITEMS[chestId];
    if (!chest || chest.kind !== 'chest' || !chest.chestTable) return;
    const inInv = state.inventory?.[chestId] ?? 0;
    const inBank = state.bank[chestId] ?? 0;
    let fromInv = 0;
    let fromBank = 0;
    let count = 0;
    if (source === 'bank') {
      count = Math.min(qty, inBank);
      fromBank = count;
    } else if (source === 'inventory') {
      count = Math.min(qty, inInv);
      fromInv = count;
    } else {
      count = Math.min(qty, inInv + inBank);
      fromInv = Math.min(count, inInv);
      fromBank = count - fromInv;
    }
    if (count <= 0) return;

    const mods = computeModifiers(state);
    if (fromInv > 0) {
      state.inventory[chestId] -= fromInv;
      if (state.inventory[chestId] <= 0) delete state.inventory[chestId];
    }
    if (fromBank > 0) consumeItemFromBank(state, chestId, fromBank);

    const ev = createEmptyTickEvents();
    const res = rollChestLoot(state, chestId, count, mods, Math.random, ev, 'bank', 0);
    runAllAutoEquips(state);
    const hasExcitingBonus = Boolean(
      res.bonuses &&
        (res.bonuses.jackpotCount > 0 ||
          Object.keys(res.bonuses.jewelsFound).length > 0 ||
          Object.keys(res.bonuses.mapsFound).length > 0 ||
          res.bonuses.sovereignSeals > 0 ||
          res.bonuses.awakenedCharges > 0),
    );
    const chestItemsGained: Record<string, number> = {};
    for (const [id, q] of Object.entries(res.items)) {
      if (q > 0) chestItemsGained[id] = q;
    }
    if (res.bonuses?.mapsFound) {
      for (const [mid, q] of Object.entries(res.bonuses.mapsFound)) {
        if (q > 0) chestItemsGained[mid] = q;
      }
    }
    const chestCelebrations = collectCelebrationBurstsFromTick(
      {
        levelsGained: ev.levelsGained,
        rareHighlights: ev.rareHighlights,
        petsFound: ev.petsFound,
        itemsGained: chestItemsGained,
        notifications: ev.notifications,
      },
      state.settings.celebrationPopupsMode,
      () => levelUpBurstSeq++,
    );
    soundEngine.play(hasExcitingBonus ? 'rare_drop' : 'chest');
    for (const n of ev.notifications) get().pushToast(n.title, n.body, n.tone, n.spriteKey);
    set((s) => ({
      state,
      chestResult: { chestId, opened: count, gold: res.gold, items: res.items, bonuses: res.bonuses },
      ...(chestCelebrations.length > 0
        ? { celebrationQueue: [...s.celebrationQueue, ...chestCelebrations].slice(-6) }
        : {}),
    }));
  },

  toggleAutoOpenChests: () => {
    const state = structuredClone(get().state);
    if ((state.rebirthCount ?? 0) < 1) {
      get().pushToast('Rebirth 1 Required', 'Auto-Open Chests (Skeleton Key) unlocks at Rebirth 1+.', 'gold');
      return;
    }
    if ((state.qolUpgrades.qol_auto_open_chests ?? 0) < 1) {
      get().pushToast('Skeleton Key Required', 'Buy Skeleton Key in the Shop to auto-open chests.', 'gold');
      return;
    }
    state.autoOpenChestsEnabled = !state.autoOpenChestsEnabled;
    if (state.autoOpenChestsEnabled) {
      const mods = computeModifiers(state);
      const ev = createEmptyTickEvents();
      let totalOpened = 0;
      let totalGold = 0;
      const sweep = (bag: Record<string, number>, isBank: boolean) => {
        for (const [id, q] of Object.entries({ ...bag })) {
          const it = ITEMS[id];
          if (!it || it.kind !== 'chest' || !it.chestTable || q <= 0 || state.lockedItems[id]) continue;
          if (isBank) consumeItemFromBank(state, id, q);
          else delete bag[id];
          const res = rollChestLoot(state, id, q, mods, Math.random, ev, 'bank', 0);
          totalOpened += q;
          totalGold += res.gold;
        }
      };
      sweep(state.lootBox, false);
      sweep(state.inventory, false);
      sweep(state.bank, true);
      if (totalOpened > 0) {
        soundEngine.play('chest');
        get().pushToast(
          `Auto-Opened ${totalOpened} Chest${totalOpened === 1 ? '' : 's'}!`,
          `+${totalGold.toLocaleString()}g & loot sent to Bank.`,
          'gold',
          'sys_chest',
        );
      }
      for (const n of ev.notifications) get().pushToast(n.title, n.body, n.tone, n.spriteKey);
    }
    set({ state });
  },

  empowerEquipmentSlot: (slot) => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_slot_empower ?? 0) < 1) {
      get().pushToast('Runeforged Arsenal Required', 'Unlock Runeforged Arsenal in the Shop first.', 'gold');
      return;
    }
    if (!state.slotEmpowerLevels) state.slotEmpowerLevels = {};
    const cur = state.slotEmpowerLevels[slot] ?? 0;
    if (cur >= 10) return;
    const maxRank = getMaxSlotEmpowerRank(state.rebirthCount);
    if (cur >= maxRank) {
      get().pushToast(
        'Rebirth Cap Reached',
        `Reach Rebirth ${state.rebirthCount + 1} to empower slots up to +${Math.min(10, maxRank + 2)}.`,
        'gold',
      );
      return;
    }
    const cost = getSlotEmpowerCost(cur);
    if (state.gold < cost.gold) {
      get().pushToast('Not Enough Gold', `Need ${cost.gold.toLocaleString()}g.`, 'crimson');
      return;
    }
    if (getOwnedQty(state, 'mat_refine_stone') < cost.stones) {
      get().pushToast('Missing Refinement Stones', `Need ${cost.stones} Refinement Stones.`, 'crimson');
      return;
    }
    if (cost.crystals > 0 && getOwnedQty(state, 'mat_void_crystal') < cost.crystals) {
      get().pushToast('Missing Void Crystals', `Need ${cost.crystals} Void Crystal(s).`, 'crimson');
      return;
    }
    state.gold -= cost.gold;
    consumeOwnedItem(state, 'mat_refine_stone', cost.stones);
    if (cost.crystals > 0) consumeOwnedItem(state, 'mat_void_crystal', cost.crystals);
    state.slotEmpowerLevels[slot] = cur + 1;
    soundEngine.play('levelup');
    get().pushToast(
      `Empowered ${slot.toUpperCase()} to Rank ${cur + 1}/10!`,
      `+${(cur + 1) * 2}% base stats on ANY item worn in this slot (Rebirth-safe).`,
      'violet',
    );
    set({ state });
  },

  equipBestForLoadout: (setIdx) => {
    const state = structuredClone(get().state);
    const idx = setIdx ?? state.activeEquipmentSet;
    const unlocked = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
    if (idx >= unlocked) return;
    const activeSkillId =
      idx === 3 ? (state.activeTask?.skillId ?? inferSkillingSetSkill(state.equipmentSets[3])) : undefined;
    const preview = getLoadoutUpgrades(state, idx, {
      includeTools: true,
      respectExcludedSlots: false,
      forAutoEquip: false,
      activeSkillId,
    });
    const applied = applyBestGearToLoadout(state, idx, {
      includeTools: true,
      respectExcludedSlots: false,
      forAutoEquip: false,
      activeSkillId,
    });
    if (applied.length === 0) {
      if (preview.skippedProtectedSlots.length > 0) {
        get().pushToast(
          'Loadout Protected',
          `Set #${idx + 1}: ${preview.skippedProtectedSlots.length} slot${preview.skippedProtectedSlots.length === 1 ? '' : 's'} skipped by ∞ Eternal/Pinnacle Protection (${preview.skippedProtectedSlots.join(', ')}).`,
          'info',
        );
      } else {
        get().pushToast('Loadout Already Optimal', `Set #${idx + 1} has no stronger wearable upgrades owned.`, 'info');
      }
      return;
    }
    relocateWornCopiesFromInventoryToBank(state);
    soundEngine.play('chest');
    const protNote =
      preview.skippedProtectedSlots.length > 0
        ? ` · ${preview.skippedProtectedSlots.length} protected slot${preview.skippedProtectedSlots.length === 1 ? '' : 's'} kept`
        : '';
    get().pushToast(
      `Equipped ${applied.length} Upgrade${applied.length === 1 ? '' : 's'}!`,
      `Updated Set #${idx + 1}${protNote}.`,
      'emerald',
    );
    set({ state });
  },

  toggleAutoEquipBestGear: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_equip_best ?? 0) < 1) {
      get().pushToast('Armory Attendant Required', 'Unlock Armory Attendant in the Shop first.', 'gold');
      return;
    }
    state.autoEquipBestGearEnabled = !(state.autoEquipBestGearEnabled !== false);
    if (state.autoEquipBestGearEnabled) {
      const upgrades = runAutoEquipBestSweep(state);
      if (upgrades.length > 0) {
        get().pushToast(
          `Auto-Equipped ${upgrades.length} Upgrade${upgrades.length === 1 ? '' : 's'}!`,
          upgrades.slice(0, 3).join(', ') + (upgrades.length > 3 ? ` (+${upgrades.length - 3})` : ''),
          'emerald',
        );
      }
    }
    set({ state });
  },

  toggleAutoEquipSkillingGear: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_skilling_gear ?? 0) < 1) {
      get().pushToast("Artisan's Wardrobe Required", "Unlock Artisan's Wardrobe in the Shop first.", 'gold');
      return;
    }
    state.autoEquipSkillingGearEnabled = !(state.autoEquipSkillingGearEnabled !== false);
    set({ state });
  },

  equipSkillingSetForSkill: (skillId) => {
    const state = structuredClone(get().state);
    const unlockedSets = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
    if (unlockedSets < 4) {
      get().pushToast(
        'Loadout #4 Required',
        'Unlock all 3 ranks of Armory Loadouts in the Shop to use Set #4 (Skilling).',
        'gold',
      );
      return;
    }
    const res = autoEquipSkillingSetForSkill(state, skillId);
    state.activeEquipmentSet = 3;
    set({ state });
    void saveGameState(state);
    get().pushToast(
      res.setName && res.setPiecesEquipped > 0
        ? `Equipped ${res.setName} (${res.setPiecesEquipped}/4)`
        : `Set #4 Ready for ${SKILLS[skillId].name}`,
      res.swappedSlots.length > 0
        ? `Updated ${res.swappedSlots.length} slot${res.swappedSlots.length === 1 ? '' : 's'} in Loadout #4.`
        : `Loadout #4 already optimal for ${SKILLS[skillId].name}.`,
      'emerald',
    );
  },

  toggleAutoRestockPotion: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_potion ?? 0) < 1) {
      get().pushToast("Alchemist's Bandolier Required", "Unlock Alchemist's Bandolier in the Shop first.", 'gold');
      return;
    }
    state.autoRestockPotionEnabled = !(state.autoRestockPotionEnabled !== false);
    set({ state });
  },

  toggleAutoBuryBones: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_bury ?? 0) < 1) {
      get().pushToast("Bonekeeper's Urn Required", "Buy Bonekeeper's Urn in the Shop to auto-bury bones.", 'gold');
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
      get().pushToast("Courier's Satchel Required", "Buy Courier's Satchel in the Shop to auto-bank skilling loot.", 'gold');
      return;
    }
    state.autoBankSkillingEnabled = !state.autoBankSkillingEnabled;
    set({ state });
  },

  toggleAutoFaction: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_auto_faction ?? 0) < 1) {
      get().pushToast("Envoy's Signet Required", "Buy Envoy's Signet in the Shop to auto-switch Great Houses.", 'gold');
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

  claimWorldEventChallenge: () => {
    const state = structuredClone(get().state);
    const { challenge, challengeDef, event } = ensureWorldEventChallenge(state, Date.now());
    if (challenge.claimed || challenge.progress < challenge.target) return;
    challenge.claimed = true;
    const ev = createEmptyTickEvents();
    const parts: string[] = [];
    if (challengeDef.goldBase) {
      const gold = Math.round(challengeDef.goldBase * (1 + (state.metaTotalLevel ?? 0) / 200));
      state.gold += gold;
      state.totalGoldEarned += gold;
      parts.push(`+${gold.toLocaleString()}g`);
    }
    if (challengeDef.bountyMarks) {
      state.slayerCoins += challengeDef.bountyMarks;
      parts.push(`+${challengeDef.bountyMarks} Marks`);
    }
    if (challengeDef.surgeCharge) {
      state.surgeCharge = Math.min(100, (state.surgeCharge ?? 0) + challengeDef.surgeCharge);
      parts.push(`+${challengeDef.surgeCharge}% Surge`);
    }
    for (const it of challengeDef.items) {
      if (JEWELS_BY_ID[it.itemId]) {
        if (!state.ownedJewels) state.ownedJewels = {};
        state.ownedJewels[it.itemId] = (state.ownedJewels[it.itemId] ?? 0) + it.qty;
        parts.push(`${it.qty}× ${JEWELS_BY_ID[it.itemId].name}`);
      } else {
        addItemToBank(state, it.itemId, it.qty, ev);
        parts.push(`${it.qty}× ${ITEMS[it.itemId]?.name ?? it.itemId}`);
      }
    }
    soundEngine.play('chest');
    set({ state });
    void saveGameState(state);
    get().pushToast(`✦ ${event.name} Challenge Complete!`, parts.join(' · '), 'gold', 'sys_chest');
  },

  setBattlefieldAura: (auraId) => {
    const state = structuredClone(get().state);
    if (!isBattlefieldAuraUnlocked(state, auraId)) {
      const def = BATTLEFIELD_AURAS_BY_ID[auraId];
      get().pushToast('Aura Locked', def?.requirement ?? 'Complete the milestone to unlock this aura.', 'crimson');
      return;
    }
    state.activeBattlefieldAura = auraId;
    soundEngine.play('loot');
    set({ state });
    void saveGameState(state);
    const def = BATTLEFIELD_AURAS_BY_ID[auraId];
    get().pushToast('Battlefield Aura Equipped', def?.label ?? 'None', 'violet');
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
    if (re.frenzyCharge && !mods.disableFrenzy && state.frenzyRemainingMs <= 0) {
      const fc = Math.max(1, Math.round(re.frenzyCharge * 0.7));
      state.surgeCharge = Math.min(100, (state.surgeCharge ?? 0) + fc);
      if (state.surgeCharge >= 100) {
        state.surgeCharge = 0;
        state.frenzyRemainingMs = mods.frenzyDurationMs;
        get().pushToast('⚡ EMBER SURGE!', `${Math.round(mods.frenzyDurationMs / 1000)}s: ${formatFrenzySummary()}`, 'gold', 'skill_firemaking');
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

  engagePendingAmbush: () => {
    const state = structuredClone(get().state);
    const offer = state.pendingAmbush;
    if (!offer || Date.now() >= offer.expiresAtMs) {
      state.pendingAmbush = null;
      set({ state });
      return;
    }
    const now = Date.now();
    const ambushMon = buildAmbushMonster(offer.kind, offer.combatLevel, offer.zoneId);
    const curCombat = state.activeCombat;
    const retZoneId = curCombat?.mode === 'zone' ? (curCombat.zoneId ?? offer.zoneId) : offer.zoneId;
    const retMonId = curCombat?.mode === 'zone' ? curCombat.monsterId : offer.returnMonsterId;
    state.pendingAmbush = null;
    state.activeTask = null;
    state.activeCombat = {
      mode: 'ambush',
      zoneId: retZoneId,
      monsterId: ambushMon.id,
      ambushKind: offer.kind,
      ambushLevel: offer.combatLevel,
      ambushExpiresAtMs: now + (offer.kind === 'cinder_smuggler' ? AMBUSH_SMUGGLER_FLEE_MS : AMBUSH_RIVAL_FLEE_MS),
      ambushReturnZoneId: retZoneId,
      ambushReturnMonsterId: retMonId,
      enemyVariant: 'normal',
      enemyHp: ambushMon.maxHp,
      enemyMaxHp: ambushMon.maxHp,
      enemyPhase: 1,
      enemyAttackProgressMs: 0,
      enemyAttackCount: 0,
      enemyTelegraph: null,
      playerAttackProgressMs: 0,
      petCooldownProgressMs: 0,
      startedAt: now,
      fightElapsedMs: 0,
      respawnTimerMs: 0,
      killsThisSession: curCombat?.killsThisSession ?? 0,
      goldThisSession: curCombat?.goldThisSession ?? 0,
      xpThisSession: curCombat?.xpThisSession ?? 0,
      lastDamageDealt: 0,
      lastDamageTaken: 0,
      lastHitSeq: 0,
      lastHitCrit: false,
      lastPlayerHitSeq: 0,
      lastHealSeq: 0,
      lastHealAmount: 0,
      lastPetEvent: null,
      lastPetEventSeq: 0,
      lastSpecialSeq: 0,
      specialCooldownMs: 0,
      guardCooldownMs: 0,
      guardActive: false,
      combatOverdriveMs: 0,
      recentLogs: curCombat?.recentLogs ? [...curCombat.recentLogs] : [],
    };
    soundEngine.play('levelup');
    set({ state, view: 'combat' });
    get().pushToast(offer.title, 'Non-lethal encounter engaged — win fast before escape!', 'gold', offer.spriteKey);
  },

  dismissPendingAmbush: () => {
    const state = structuredClone(get().state);
    state.pendingAmbush = null;
    set({ state });
  },

  startTreasureMap: (tier) => {
    const state = structuredClone(get().state);
    if (state.activeTreasureTrail) {
      get().pushToast('Trail Already Active', 'Complete or abandon your active Treasure Trail first.', 'crimson', 'item_rune');
      return;
    }
    const tierDef = TREASURE_MAP_TIERS[tier];
    if (getOwnedQty(state, tierDef.mapItemId) <= 0) {
      get().pushToast('No Map Owned', `Find a ${tierDef.name} from combat, skilling, or ambushes.`, 'crimson');
      return;
    }
    consumeOwnedItem(state, tierDef.mapItemId, 1);
    state.activeTreasureTrail = rollTreasureTrail(state, tier, Date.now(), Math.random);
    const first = state.activeTreasureTrail.steps[0];
    soundEngine.play('loot');
    set({ state });
    get().pushToast(`🗺 ${tierDef.shortLabel} Trail Started!`, `Step 1/3: ${first?.label ?? 'Explore Thornkeep'}`, 'gold', 'item_rune');
  },

  claimTreasureTrail: () => {
    const state = structuredClone(get().state);
    const trail = state.activeTreasureTrail;
    if (!isTreasureTrailReadyToClaim(trail) || !trail) return;
    const tierDef = TREASURE_MAP_TIERS[trail.tier];
    const mods = computeModifiers(state);
    const ev = createEmptyTickEvents();
    const res = rollChestLoot(state, tierDef.hoardItemId, 1, mods, Math.random, ev, 'bank', 0);

    const bonuses = res.bonuses ?? {
      jackpotCount: 0,
      surgeChargeGained: 0,
      jewelsFound: {},
      mapsFound: {},
      emberbornLures: 0,
      awakenedCharges: 0,
      sovereignSeals: 0,
      insightTomeXp: 0,
      insightTomeSkillId: null,
    };

    // Trail completion bonus Gold, Stones, Seals & Bounty Marks
    let totalGold = res.gold + tierDef.bonusGold;
    if (tierDef.bonusGold > 0) {
      state.gold += tierDef.bonusGold;
      state.totalGoldEarned += tierDef.bonusGold;
    }
    if (tierDef.bonusStones > 0) {
      addItemToBank(state, 'mat_refine_stone', tierDef.bonusStones, ev);
      res.items.mat_refine_stone = (res.items.mat_refine_stone ?? 0) + tierDef.bonusStones;
    }
    if (tierDef.sovereignSeals > 0) {
      state.sovereignSeals = (state.sovereignSeals ?? 0) + tierDef.sovereignSeals;
      bonuses.sovereignSeals += tierDef.sovereignSeals;
    }
    if (tierDef.bonusBountyMarks > 0) {
      state.slayerCoins += tierDef.bonusBountyMarks;
      bonuses.bountyMarksGained = (bonuses.bountyMarksGained ?? 0) + tierDef.bonusBountyMarks;
    }
    if (tierDef.surgeChargePct > 0) {
      state.surgeCharge = Math.min(100, (state.surgeCharge ?? 0) + tierDef.surgeChargePct);
      bonuses.surgeChargeGained += tierDef.surgeChargePct;
    }

    // Mystery Egg Shards & Pet Treats
    const [shMin, shMax] = tierDef.eggShardRange;
    const shardQty = shMin + Math.floor(Math.random() * (shMax - shMin + 1));
    addItemToBank(state, tierDef.eggShardId, shardQty, ev);
    res.items[tierDef.eggShardId] = (res.items[tierDef.eggShardId] ?? 0) + shardQty;
    if (tierDef.petTreatQty > 0) {
      addItemToBank(state, tierDef.petTreatId, tierDef.petTreatQty, ev);
      res.items[tierDef.petTreatId] = (res.items[tierDef.petTreatId] ?? 0) + tierDef.petTreatQty;
    }

    // Bonus Map Chain proc!
    if (Math.random() < tierDef.mapChainChance) {
      addItemToBank(state, tierDef.mapChainTargetId, 1, ev);
      bonuses.mapsFound[tierDef.mapChainTargetId] = (bonuses.mapsFound[tierDef.mapChainTargetId] ?? 0) + 1;
      bonuses.chainedMapId = tierDef.mapChainTargetId;
    }

    // Rare Ancient Relic Jackpot (2× total gold + guaranteed Cut Gem Jewel + Tome of Insight XP)
    if (Math.random() < tierDef.ancientJackpotChance) {
      bonuses.ancientRelicJackpot = true;
      state.gold += totalGold;
      state.totalGoldEarned += totalGold;
      totalGold *= 2;
      const jTier: 1 | 2 | 3 = trail.tier === 'abyssal' ? 3 : 2;
      const jPool = SOCKET_JEWELS.filter((j) => j.tier === jTier);
      const pickedJewel = jPool[Math.floor(Math.random() * jPool.length)] ?? SOCKET_JEWELS[0];
      if (pickedJewel) {
        if (!state.ownedJewels) state.ownedJewels = {};
        state.ownedJewels[pickedJewel.id] = (state.ownedJewels[pickedJewel.id] ?? 0) + 1;
        bonuses.jewelsFound[pickedJewel.id] = (bonuses.jewelsFound[pickedJewel.id] ?? 0) + 1;
      }
      if (bonuses.insightTomeXp <= 0) {
        const candidates = ALL_SKILL_IDS.filter((sid) => (state.skills[sid]?.level ?? 1) < 100)
          .sort((a, b) => (state.skills[a]?.level ?? 1) - (state.skills[b]?.level ?? 1));
        const targetSid = candidates[0];
        if (targetSid) {
          const baseXp = trail.tier === 'abyssal' ? 12000 : trail.tier === 'gilded' ? 4500 : 1200;
          const granted = Math.round(baseXp * mods.skillXpMult(targetSid));
          addSkillXp(state, targetSid, granted, ev);
          bonuses.insightTomeSkillId = targetSid;
          bonuses.insightTomeXp = granted;
        }
      }
    }

    state.treasureMapsCompleted = (state.treasureMapsCompleted ?? 0) + 1;
    state.activeTreasureTrail = null;
    runAllAutoEquips(state);
    soundEngine.play('rare_drop');

    const mapItemsGained: Record<string, number> = {};
    for (const [id, q] of Object.entries(res.items)) {
      if (q > 0) mapItemsGained[id] = q;
    }
    for (const [mid, q] of Object.entries(bonuses.mapsFound)) {
      if (q > 0) mapItemsGained[mid] = q;
    }
    const mapCelebrations = collectCelebrationBurstsFromTick(
      {
        levelsGained: ev.levelsGained,
        rareHighlights: ev.rareHighlights,
        petsFound: ev.petsFound,
        itemsGained: mapItemsGained,
        notifications: ev.notifications,
      },
      state.settings.celebrationPopupsMode,
      () => levelUpBurstSeq++,
    );

    set((s) => ({
      state,
      chestResult: {
        chestId: tierDef.hoardItemId,
        opened: 1,
        gold: totalGold,
        items: res.items,
        bonuses,
        titleOverride: `🗺 ${tierDef.shortLabel} Treasure Unearthed!`,
        subtitleOverride: `Opened ${ITEMS[tierDef.hoardItemId]?.name ?? tierDef.hoardItemId} + Trail Completion Bonus`,
      },
      ...(mapCelebrations.length > 0
        ? { celebrationQueue: [...s.celebrationQueue, ...mapCelebrations].slice(-6) }
        : {}),
    }));
    get().pushToast(
      `🗺 ${tierDef.shortLabel} Hoard Opened!`,
      `+${totalGold.toLocaleString()}g, +${tierDef.bonusBountyMarks} Marks, +${tierDef.surgeChargePct}% Surge${bonuses.chainedMapId ? ` · Map Chain!` : ''}${bonuses.ancientRelicJackpot ? ` · Ancient Jackpot!` : ''}`,
      'gold',
      'item_chest',
    );
  },

  abandonTreasureTrail: () => {
    const state = structuredClone(get().state);
    state.activeTreasureTrail = null;
    set({ state });
    get().pushToast('Trail Abandoned', 'You can now start a different Treasure Map.', 'info');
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
    if (!mods.disableFrenzy && state.frenzyRemainingMs <= 0) {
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
      const { stones: stonesNeeded, gold: goldNeeded } = getRefinementCost(cur, state.sovereignUpgrades?.sovOverforgeTome ?? 0);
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
      if (!state.challengeStats) state.challengeStats = {};
      state.challengeStats.maxRefinementEver = Math.max(state.challengeStats.maxRefinementEver ?? 0, cur);
      runAutoEquipBestSweep(state);
      if (ITEMS[itemId]?.slot?.startsWith('tool') && state.autoEquipBestToolUnlocked && state.autoEquipBestToolEnabled !== false) {
        autoEquipBestTools(state);
      }
      soundEngine.play('levelup');
      get().pushToast(`Refined to +${cur}!`, `${ITEMS[itemId]?.name} (+${(cur * 2.5).toFixed(1)}% Off / +${cur * 4}% Def & HP).`, 'gold', ITEMS[itemId]?.spriteKey);
      set({ state });
    }
  },

  craftSocketJewel: (jewelId) => {
    const state = structuredClone(get().state);
    const jewel = JEWELS_BY_ID[jewelId];
    if (!jewel) return;
    if (state.gold < jewel.craftCost.gold) {
      get().pushToast('Need More Gold', `Requires ${jewel.craftCost.gold.toLocaleString()}g to cut ${jewel.name}.`, 'crimson');
      return;
    }
    for (const mat of jewel.craftCost.materials) {
      if (getOwnedQty(state, mat.itemId) < mat.qty) {
        get().pushToast('Missing Materials', `Need ${mat.qty}× ${ITEMS[mat.itemId]?.name ?? mat.itemId}.`, 'crimson');
        return;
      }
    }
    state.gold -= jewel.craftCost.gold;
    for (const mat of jewel.craftCost.materials) {
      consumeOwnedItem(state, mat.itemId, mat.qty);
    }
    if (!state.ownedJewels) state.ownedJewels = {};
    state.ownedJewels[jewelId] = (state.ownedJewels[jewelId] ?? 0) + 1;
    soundEngine.play('loot');
    get().pushToast(`💎 Cut ${jewel.name}!`, jewel.summary, 'gold', jewel.spriteKey);
    set({ state });
  },

  socketJewel: (itemId, socketIndex, jewelId) => {
    const state = structuredClone(get().state);
    const item = ITEMS[itemId];
    const jewel = JEWELS_BY_ID[jewelId];
    if (!item || !jewel || !isSocketableGear(item)) return;
    const ref = state.itemRefinement[itemId] ?? 0;
    const maxSockets = getGearSocketCount(item, ref);
    if (socketIndex < 0 || socketIndex >= maxSockets) {
      get().pushToast('Socket Locked', 'Refine this item to +10 to unlock Socket 2.', 'crimson');
      return;
    }
    if ((state.ownedJewels?.[jewelId] ?? 0) < 1) {
      get().pushToast('No Jewel Owned', `Cut a ${jewel.name} first.`, 'crimson');
      return;
    }
    if (!state.itemSockets) state.itemSockets = {};
    if (!state.ownedJewels) state.ownedJewels = {};
    const curSlots = state.itemSockets[itemId] ? [...state.itemSockets[itemId]] : [null, null];
    const prev = curSlots[socketIndex];
    if (prev === jewelId) return;
    if (prev && JEWELS_BY_ID[prev]) {
      state.ownedJewels[prev] = (state.ownedJewels[prev] ?? 0) + 1;
    }
    state.ownedJewels[jewelId] -= 1;
    if (state.ownedJewels[jewelId] <= 0) delete state.ownedJewels[jewelId];
    curSlots[socketIndex] = jewelId;
    state.itemSockets[itemId] = curSlots.slice(0, 2);
    soundEngine.play('loot');
    get().pushToast(`💎 Socketed ${jewel.name}`, `${item.name} · Socket ${socketIndex + 1}`, 'emerald', jewel.spriteKey);
    set({ state });
  },

  unsocketJewel: (itemId, socketIndex) => {
    const state = structuredClone(get().state);
    const slots = state.itemSockets?.[itemId];
    if (!slots || !slots[socketIndex]) return;
    const prev = slots[socketIndex]!;
    if (!state.ownedJewels) state.ownedJewels = {};
    if (JEWELS_BY_ID[prev]) {
      state.ownedJewels[prev] = (state.ownedJewels[prev] ?? 0) + 1;
    }
    const nextSlots = [...slots];
    nextSlots[socketIndex] = null;
    if (nextSlots.some(Boolean)) state.itemSockets![itemId] = nextSlots;
    else delete state.itemSockets![itemId];
    soundEngine.play('loot');
    get().pushToast(`Removed ${JEWELS_BY_ID[prev]?.name ?? 'Jewel'}`, 'Returned safely to your Jewel Pouch.', 'info');
    set({ state });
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
    const remAfterInfuse = getOwnedQty(state, itemId);
    if (remAfterInfuse <= 0) {
      for (const eq of state.equipmentSets) {
        for (const sl of Object.keys(eq) as EquipmentSlot[]) {
          if (eq[sl] === itemId) eq[sl] = shinyId;
        }
      }
    } else if (remAfterInfuse === 1) {
      for (const eq of state.equipmentSets) {
        if (eq.ring === itemId && eq.ring2 === itemId) eq.ring2 = null;
      }
    }
    runAutoEquipBestSweep(state);
    if (ITEMS[shinyId]?.slot?.startsWith('tool') && state.autoEquipBestToolUnlocked && state.autoEquipBestToolEnabled !== false) {
      autoEquipBestTools(state);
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
    const visibleStackCount = Object.keys(getAvailableInventoryMap(state)).length;
    let moved = 0;
    for (const id of keys) {
      const qty = state.inventory[id] ?? 0;
      if (qty > 0) {
        addItemToBank(state, id, qty);
        moved += qty;
      }
      delete state.inventory[id];
    }
    if (moved > 0 && visibleStackCount > 0) {
      soundEngine.play('loot');
      get().pushToast('Deposited to Bank', `Stored ${visibleStackCount} stack(s) safely.`, 'emerald');
    }
    set({ state });
  },

  moveInventoryToBank: (itemId, qty) => {
    const state = structuredClone(get().state);
    const have = getStorageBreakdown(state, itemId).invAvailable;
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
    const have = getStorageBreakdown(state, itemId).bankAvailable;
    const count = qty === undefined ? have : Math.min(have, Math.max(0, Math.floor(qty)));
    if (count <= 0) return;
    const availableInv = getAvailableInventoryMap(state);
    const alreadyInInv = Boolean(availableInv[itemId] && availableInv[itemId] > 0);
    if (!alreadyInInv && Object.keys(availableInv).length >= MAX_INVENTORY_SLOTS) {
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
    // Auto-rename default/tag-named tabs when narrowed to exactly 1 tag
    if (nextRules.length === 1) {
      const targetLabel = BANK_TAB_RULES_BY_ID[nextRules[0]]?.label;
      const isDefaultName = /^Tab \d+$/i.test(tab.name.trim());
      const isRuleLabel = Object.values(BANK_TAB_RULES_BY_ID).some(
        (d) => d.label.toLowerCase() === tab.name.trim().toLowerCase(),
      );
      if (targetLabel && (isDefaultName || isRuleLabel)) {
        tab.name = targetLabel.slice(0, 20);
      }
    }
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
    runAllAutoEquips(state);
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
    runAllAutoEquips(state);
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
      get().pushToast('Upgrade Required', 'Buy Auto-Loot Magnet Lv 1 in the Shop.', 'gold');
      return;
    }
    if (mode === 'bank' && autoLvl < 2) {
      get().pushToast('Upgrade Required', 'Upgrade Auto-Loot Magnet to Lv 2 in the Shop.', 'gold');
      return;
    }
    state.lootRouteMode = mode;
    set({ state });
  },

  setLootCategoryRouting: (enabled, category, mode) => {
    const state = structuredClone(get().state);
    const autoLvl = state.qolUpgrades.qol_auto_loot ?? 0;
    if (enabled && autoLvl < 1) {
      get().pushToast('Upgrade Required', 'Buy Auto-Loot Magnet Lv 1 in the Shop.', 'gold');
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
      get().pushToast('Upgrade Required', 'Buy Auto-Loot Magnet Lv 1+ in the Shop.', 'gold');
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

  // ============ REALM SYSTEMS ============
  buyShopUpgrade: (upgradeId) => {
    const state = structuredClone(get().state);
    const def = SHOP_UPGRADES_BY_ID[upgradeId];
    if (!def) return;
    const lockInfo = getShopUpgradeUnlockInfo(state, upgradeId);
    if (!lockInfo.unlocked) {
      get().pushToast('Upgrade Locked', lockInfo.requirementLabel ?? 'Level up to unlock this upgrade.', 'crimson');
      return;
    }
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
    if (upgradeId === 'qol_auto_replant') {
      const nextLvl = cur + 1;
      state.autoReplantEnabled = true;
      if (nextLvl >= 2) state.autoPlantEmptyEnabled = true;
      if (nextLvl >= 3) state.autoCompostEnabled = true;
    }
    if (upgradeId === 'qol_auto_loot') {
      const nextLvl = cur + 1;
      state.lootRouteMode = nextLvl >= 2 ? 'bank' : 'inventory';
      get().pushToast(
        'Auto-Loot Magnet Enabled!',
        nextLvl >= 2 ? 'Loot now auto-routes directly to your Bank.' : 'Loot now auto-routes into your Inventory.',
        'emerald',
      );
    }
    if (upgradeId === 'qol_auto_open_chests') {
      state.autoOpenChestsEnabled = true;
      const mods = computeModifiers(state);
      const ev = createEmptyTickEvents();
      let totalOpened = 0;
      const sweep = (bag: Record<string, number>, isBank: boolean) => {
        for (const [id, q] of Object.entries({ ...bag })) {
          const it = ITEMS[id];
          if (!it || it.kind !== 'chest' || !it.chestTable || q <= 0 || state.lockedItems[id]) continue;
          if (isBank) consumeItemFromBank(state, id, q);
          else delete bag[id];
          rollChestLoot(state, id, q, mods, Math.random, ev, 'bank', 0);
          totalOpened += q;
        }
      };
      sweep(state.lootBox, false);
      sweep(state.inventory, false);
      sweep(state.bank, true);
      if (totalOpened > 0) {
        runAllAutoEquips(state);
        get().pushToast(`Auto-Opened ${totalOpened} Stored Chest${totalOpened === 1 ? '' : 's'}!`, 'Loot delivered to Bank.', 'gold', 'sys_chest');
      }
    }
    if (upgradeId === 'qol_auto_equip_best') {
      state.autoEquipBestGearEnabled = true;
      const upgrades = runAutoEquipBestSweep(state);
      get().pushToast(
        'Armory Attendant Active',
        upgrades.length > 0
          ? `Auto-equipped ${upgrades.length} upgrade${upgrades.length === 1 ? '' : 's'} for Sets #1–#3.`
          : 'Auto-equipping strongest wearable gear for Sets #1–#3.',
        'emerald',
      );
    }
    if (upgradeId === 'qol_auto_skilling_gear') {
      state.autoEquipSkillingGearEnabled = true;
      const unlockedSets = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
      if (unlockedSets >= 4 && state.activeTask) {
        autoEquipSkillingSetForSkill(state, state.activeTask.skillId);
        state.activeEquipmentSet = 3;
        get().pushToast("Artisan's Wardrobe Active", `Equipped matching skilling set for ${SKILLS[state.activeTask.skillId].name}.`, 'emerald');
      } else if (unlockedSets < 4) {
        get().pushToast("Artisan's Wardrobe Unlocked", 'Unlock Loadout #4 (Skilling) via Armory Loadouts to enable automatic outfit swapping.', 'gold');
      } else {
        get().pushToast("Artisan's Wardrobe Active", 'Auto-equips matching Skilling Sets into Loadout #4 whenever you train a skill.', 'emerald');
      }
    }
    if (upgradeId === 'qol_auto_potion') {
      state.autoRestockPotionEnabled = true;
    }
    if (upgradeId === 'qol_auto_pet') state.autoEquipPetEnabled = true;
    if (upgradeId === 'qol_auto_bury') {
      state.autoBuryBonesEnabled = true;
      autoBuryExistingBones(state, computeModifiers(state));
    }
    if (upgradeId === 'qol_auto_bank_skill') state.autoBankSkillingEnabled = true;
    if (upgradeId === 'qol_auto_faction') state.autoFactionEnabled = true;
    if (upgradeId === 'qol_auto_switch_loadout') {
      state.autoSwitchLoadoutEnabled = true;
      get().pushToast('Tactical Loadout Codex Active', 'Auto-switches between Sets #1–#3 (Melee/Archery/Sorcery) vs enemy weakness!', 'violet');
    }
    if (upgradeId === 'qol_auto_sell') {
      state.autoLootRules.autoSellEnabled = true;
      get().pushToast("Merchant's Ledger Active", 'Configure what to auto-sell via Auto-Rules in Bank or Shop.', 'gold');
    }
    if (upgradeId === 'qol_auto_salvage') {
      state.autoLootRules.autoSalvageEnabled = true;
      get().pushToast("Runesmith's Crucible Active", 'Configure what to auto-salvage via Auto-Rules in Bank or Shop.', 'emerald');
    }
    if (upgradeId === 'qol_equip_sets') {
      runAllAutoEquips(state);
    }
    soundEngine.play('chest');
    get().pushToast(`Upgraded: ${def.name}`, `Level ${cur + 1}/${def.maxLevel}`, 'gold');
    set({ state });
  },

  buyTreasuryOffer: (offerId, qty = 1) => {
    const state = structuredClone(get().state);
    if (state.gameMode === 'ironman') {
      get().pushToast('🛡️ Ironman Self-Found', 'Royal Treasury tributes are locked in Ironman mode.', 'crimson');
      return;
    }
    const offer = ROYAL_TREASURY_OFFERS.find((o) => o.id === offerId);
    if (!offer) return;
    if (offer.rebirthReq && state.rebirthCount < offer.rebirthReq) {
      get().pushToast(`Requires Rebirth ${offer.rebirthReq}`, 'Ascend at the Altar of Rebirth to unlock this tribute.', 'crimson');
      return;
    }
    const count = offer.allowBulk ? Math.max(1, Math.min(100, Math.floor(qty))) : 1;
    const curBuys = offer.kind === 'frenzy'
      ? (state.treasuryBuysByOffer?.[offer.id] ?? state.treasuryFrenzyBuysThisRebirth ?? 0)
      : offer.kind === 'shard_tithe'
        ? (state.treasuryBuysByOffer?.[offer.id] ?? state.treasuryTithesThisRebirth ?? 0)
        : (state.treasuryBuysByOffer?.[offer.id] ?? 0);
    const unitCost = getTreasuryOfferCost(offer, curBuys);
    const totalCost = unitCost * count;
    if (state.gold < totalCost) {
      get().pushToast('Not Enough Gold', `Need ${totalCost.toLocaleString()}g.`, 'crimson');
      return;
    }
    const recordOfferBuy = () => {
      if (!offer.costScale) return;
      if (!state.treasuryBuysByOffer) state.treasuryBuysByOffer = {};
      state.treasuryBuysByOffer[offer.id] = curBuys + 1;
    };
    if (offer.kind === 'frenzy') {
      const mods = computeModifiers(state);
      if (mods.disableFrenzy) {
        get().pushToast('Ember Surge Disabled', 'Disable the Ascetic Rush trial to ignite Ember Surge.', 'crimson');
        return;
      }
      if (state.frenzyRemainingMs > 0) {
        get().pushToast('Ember Surge Already Active', 'Wait for the current surge to end first.', 'gold');
        return;
      }
      state.gold -= totalCost;
      state.treasuryFrenzyBuysThisRebirth = curBuys + 1;
      recordOfferBuy();
      state.surgeCharge = 0;
      state.frenzyRemainingMs = mods.frenzyDurationMs;
      soundEngine.play('levelup');
      get().pushToast('⚡ Ember Surge Spark!', `${Math.round(mods.frenzyDurationMs / 1000)}s: ${formatFrenzySummary()}`, 'gold', 'skill_firemaking');
    } else if (offer.kind === 'shard_tithe') {
      state.gold -= totalCost;
      state.treasuryTithesThisRebirth = curBuys + 1;
      recordOfferBuy();
      const shards = offer.shardsGranted ?? 5;
      state.rebirthShards += shards;
      soundEngine.play('rebirth');
      get().pushToast('Imperial Shard Tribute!', `+${shards} Rebirth Shards (-${totalCost.toLocaleString()}g).`, 'violet', 'sys_rebirth');
    } else if (offer.kind === 'awakened_keystone') {
      const charges = offer.chargesGranted ?? 2;
      state.gold -= totalCost;
      state.awakenedBossCharges = (state.awakenedBossCharges ?? 0) + charges;
      recordOfferBuy();
      soundEngine.play('rebirth');
      get().pushToast('Awakened Boss Keystones!', `+${charges} Awakened Boss charges (-${totalCost.toLocaleString()}g).`, 'violet', 'item_chest');
    } else if (offer.kind === 'item' && offer.itemId) {
      const totalItems = (offer.itemQty ?? 1) * count;
      state.gold -= totalCost;
      recordOfferBuy();
      addItemToBank(state, offer.itemId, totalItems);
      soundEngine.play('chest');
      get().pushToast(`Royal Treasury: ${totalItems}× ${ITEMS[offer.itemId]?.name ?? offer.itemId}`, `-${totalCost.toLocaleString()}g deposited to Bank.`, 'gold', ITEMS[offer.itemId]?.spriteKey);
    }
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
      state.factionKillBountyBase[b.id] = baseKills + b.targetQty;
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

  syncDailyFactionOrders: () => {
    const cur = get().state;
    const today = new Date().toISOString().slice(0, 10);
    const hasAll = Boolean(
      cur.factionOrdersDay === today &&
      cur.factionOrders?.valen?.length &&
      cur.factionOrders?.thorne?.length &&
      cur.factionOrders?.ignis?.length &&
      cur.factionOrders?.nyx?.length,
    );
    if (hasAll) return;
    const state = structuredClone(cur);
    if (ensureFactionOrders(state, today)) {
      set({ state });
    }
  },

  completeFactionOrder: (factionId, orderId, turnInAll = false) => {
    const state = structuredClone(get().state);
    const def = FACTIONS[factionId];
    const orders = state.factionOrders?.[factionId];
    if (!orders) return;
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx < 0) return;
    const order = orders[idx];
    const isDonation = order.kind === 'donate_item' || order.kind === 'donate_gold';

    let availableCount = 0;
    if (order.kind === 'donate_gold') {
      availableCount = Math.min(25, Math.floor(state.gold / Math.max(1, order.targetQty)));
    } else if (order.kind === 'donate_item' && order.targetItemId) {
      const owned = getOwnedQty(state, order.targetItemId);
      availableCount = Math.min(25, Math.floor(owned / Math.max(1, order.targetQty)));
    } else {
      const progress = Math.max(0, getFactionCounterValue(state, order.kind, order.targetSkillId) - (order.baseline ?? 0));
      availableCount = Math.floor(progress / Math.max(1, order.targetQty));
    }
    if (availableCount < 1) return;

    const count = turnInAll ? availableCount : 1;
    const totalQty = count * order.targetQty;
    if (order.kind === 'donate_gold') {
      if (state.gold < totalQty) return;
      state.gold -= totalQty;
    } else if (order.kind === 'donate_item' && order.targetItemId) {
      if (!consumeOwnedItem(state, order.targetItemId, totalQty)) return;
    } else {
      order.baseline = (order.baseline ?? 0) + totalQty;
    }

    const repGain = count * order.repReward;
    const goldGain = count * order.goldReward;
    state.factionRep[factionId] = (state.factionRep[factionId] ?? 0) + repGain;
    state.factionBountiesCompleted += count;
    if (goldGain > 0) {
      state.gold += goldGain;
      state.totalGoldEarned += goldGain;
    }

    // Rotate in a fresh order once donations are turned in, or when a counter order has no remaining ready multiples
    const shouldRotate = isDonation || turnInAll || (() => {
      const rem = Math.max(0, getFactionCounterValue(state, order.kind, order.targetSkillId) - (order.baseline ?? 0));
      return rem < order.targetQty;
    })();
    if (shouldRotate) {
      const otherTemplates = orders.filter((_, i) => i !== idx).map((o) => o.templateId);
      const otherHasActivity = orders.some((o, i) => i !== idx && o.kind !== 'donate_item' && o.kind !== 'donate_gold');
      orders[idx] = generateFactionOrder(state, factionId, [...otherTemplates, order.templateId], Math.random, {
        forceActivity: !otherHasActivity,
      });
    }

    soundEngine.play('loot');
    const r = factionRankFromRep(state.factionRep[factionId]);
    get().pushToast(
      count > 1 ? `${def.name} Orders (×${count})!` : `${def.name} Order Done!`,
      `+${repGain} Rep${goldGain > 0 ? ` · +${goldGain.toLocaleString()}g` : ''} (Rank ${r.rank})`,
      'emerald',
      'sys_factions',
    );
    set({ state });
    void saveGameState(state);
  },

  shuffleFactionOrders: (factionId) => {
    const state = structuredClone(get().state);
    const today = new Date().toISOString().slice(0, 10);
    if (!state.factionFreeShuffleUsedDay) state.factionFreeShuffleUsedDay = {};
    const freeAvailable = state.factionFreeShuffleUsedDay[factionId] !== today;
    if (freeAvailable) {
      state.factionFreeShuffleUsedDay[factionId] = today;
    } else {
      if (state.gold < FACTION_SHUFFLE_GOLD_COST) {
        get().pushToast('Not Enough Gold', `Shuffling costs ${FACTION_SHUFFLE_GOLD_COST.toLocaleString()}g after today's free shuffle.`, 'crimson');
        return;
      }
      state.gold -= FACTION_SHUFFLE_GOLD_COST;
    }
    if (!state.factionOrders) state.factionOrders = {};
    state.factionOrders[factionId] = generateFreshHouseOrders(state, factionId, Math.random);
    state.factionOrdersDay = today;
    soundEngine.play('loot');
    get().pushToast(
      `${FACTIONS[factionId].name} Orders Refreshed`,
      freeAvailable ? 'Used your free daily shuffle.' : `Paid ${FACTION_SHUFFLE_GOLD_COST.toLocaleString()}g.`,
      'gold',
      'sys_factions',
    );
    set({ state });
    void saveGameState(state);
  },

  setActivePet: (petId) => {
    const state = structuredClone(get().state);
    if (petId && !state.ownedPets.includes(petId)) return;
    state.activePetId = petId;
    if (petId && state.secondaryPetId === petId) state.secondaryPetId = null;
    if (petId && state.supportPetId === petId) state.supportPetId = null;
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
    if (petId && state.supportPetId === petId) state.supportPetId = null;
    state.secondaryPetId = petId;
    soundEngine.play('pet');
    set({ state });
  },

  setSupportPet: (petId) => {
    const state = structuredClone(get().state);
    if ((state.skills.beastcraft?.level ?? 1) < BEASTCRAFT_SUPPORT_PET_LEVEL) {
      get().pushToast('Requires Beastcraft Lv 75', 'Reach Beastcraft Lv 75 to unlock the Support Companion slot (70% passive power).', 'crimson');
      return;
    }
    if (petId && !state.ownedPets.includes(petId)) return;
    if (petId && state.activePetId === petId) state.activePetId = null;
    if (petId && state.secondaryPetId === petId) state.secondaryPetId = null;
    state.supportPetId = petId;
    soundEngine.play('pet');
    set({ state });
  },

  toggleBeastcraftBait: () => {
    const state = structuredClone(get().state);
    state.beastcraftUseBait = state.beastcraftUseBait === false;
    set({ state });
  },

  toggleBeastAutoDispatch: () => {
    const state = structuredClone(get().state);
    if ((state.qolUpgrades.qol_beast_auto_dispatch ?? 0) < 1) {
      get().pushToast('Requires Sanctuary Bell', 'Unlock Sanctuary Bell in the Shop (Beastcraft Lv 30).', 'crimson');
      return;
    }
    state.beastAutoDispatch = !state.beastAutoDispatch;
    if (state.beastAutoDispatch) {
      if (!Array.isArray(state.beastExpeditions) || state.beastExpeditions.length !== 3) {
        state.beastExpeditions = createDefaultBeastExpeditions();
      }
      const unlocked = getUnlockedBeastExpeditionSlots(state);
      const missionId = getHighestUnlockedExpeditionId(state);
      const mission = BEAST_EXPEDITIONS_BY_ID[missionId];
      let filled = 0;
      for (let i = 0; i < unlocked; i++) {
        const slot = state.beastExpeditions[i];
        if (slot && !slot.missionId && mission) {
          slot.missionId = missionId;
          slot.petId = pickLowestBondAvailablePet(state, i);
          slot.elapsedMs = 0;
          slot.durationMs = getExpeditionDurationMs(state, mission.durationMs);
          slot.ready = false;
          filled += 1;
        }
      }
      if (filled > 0) {
        get().pushToast('Auto-Dispatch Active!', `Filled ${filled} idle slot${filled > 1 ? 's' : ''} with lowest-Bond pets.`, 'emerald', 'skill_beastcraft');
      }
    }
    set({ state });
    void saveGameState(state);
  },

  dispatchAllIdleExpeditionsLowestBond: (preferredMissionBySlot) => {
    const state = structuredClone(get().state);
    if (!Array.isArray(state.beastExpeditions) || state.beastExpeditions.length !== 3) {
      state.beastExpeditions = createDefaultBeastExpeditions();
    }
    const unlocked = getUnlockedBeastExpeditionSlots(state);
    const defaultMissionId = getHighestUnlockedExpeditionId(state);
    const bcLv = state.skills.beastcraft?.level ?? 1;
    let count = 0;
    let skippedNoPet = 0;
    let lastMissionName = BEAST_EXPEDITIONS_BY_ID[defaultMissionId]?.name ?? 'Expedition';
    for (let i = 0; i < unlocked; i++) {
      const slot = state.beastExpeditions[i];
      if (!slot || slot.missionId) continue;
      const petId = pickLowestBondAvailablePet(state, i);
      if (!petId && state.ownedPets.length > 0) {
        skippedNoPet += 1;
        continue;
      }
      const pref = preferredMissionBySlot?.[i];
      const prefDef = pref ? BEAST_EXPEDITIONS_BY_ID[pref as keyof typeof BEAST_EXPEDITIONS_BY_ID] : null;
      const mission = prefDef && bcLv >= prefDef.levelReq ? prefDef : BEAST_EXPEDITIONS_BY_ID[defaultMissionId];
      if (!mission) continue;
      slot.missionId = mission.id;
      slot.petId = petId;
      slot.elapsedMs = 0;
      slot.durationMs = getExpeditionDurationMs(state, mission.durationMs);
      slot.ready = false;
      lastMissionName = mission.name;
      count += 1;
    }
    if (count > 0) {
      soundEngine.play('loot');
      get().pushToast(
        `Dispatched ${count} Expedition${count > 1 ? 's' : ''}!`,
        `Sent lowest-Bond available pets (${lastMissionName})${skippedNoPet > 0 ? ` · ${skippedNoPet} slot(s) idle (no free pets).` : '.'}`,
        'emerald',
        'skill_beastcraft',
      );
      set({ state });
      void saveGameState(state);
    } else if (skippedNoPet > 0) {
      get().pushToast('No Free Pets', 'All owned pets are already exploring on expeditions.', 'gold', 'skill_beastcraft');
    }
  },

  startBeastExpedition: (slotIndex, missionId, petId) => {
    const state = structuredClone(get().state);
    const unlocked = getUnlockedBeastExpeditionSlots(state);
    if (slotIndex < 0 || slotIndex >= unlocked) {
      get().pushToast('Slot Locked', 'Unlock more Expedition slots via Beastcraft levels or Sanctuary Expansion.', 'crimson');
      return;
    }
    const mission = BEAST_EXPEDITIONS_BY_ID[missionId];
    if (!mission || (state.skills.beastcraft?.level ?? 1) < mission.levelReq) {
      get().pushToast('Level Too Low', `Requires Beastcraft Lv ${mission?.levelReq ?? 1}.`, 'crimson');
      return;
    }
    if (!Array.isArray(state.beastExpeditions) || state.beastExpeditions.length !== 3) {
      state.beastExpeditions = createDefaultBeastExpeditions();
    }
    const slot = state.beastExpeditions[slotIndex];
    if (!slot || slot.missionId) return;
    const validPet = petId && state.ownedPets.includes(petId) ? petId : null;
    if (
      validPet &&
      state.beastExpeditions.some((s, i) => i !== slotIndex && s.missionId && s.petId === validPet)
    ) {
      get().pushToast('Pet Already Exploring', 'That pet is already on another expedition. Each pet can only join one expedition at a time.', 'crimson');
      return;
    }
    slot.missionId = missionId;
    slot.petId = validPet;
    slot.elapsedMs = 0;
    slot.durationMs = getExpeditionDurationMs(state, mission.durationMs);
    slot.ready = false;
    soundEngine.play('loot');
    get().pushToast('Expedition Dispatched!', `${mission.name}${validPet ? ' (+25% Pet bonus)' : ''}.`, 'emerald', 'skill_beastcraft');
    set({ state });
    void saveGameState(state);
  },

  claimBeastExpeditionSlot: (slotIndex) => {
    const state = structuredClone(get().state);
    const ev = createEmptyTickEvents();
    const mods = computeModifiers(state);
    if (!claimBeastExpedition(state, slotIndex, mods, ev, Math.random)) return;
    for (const n of ev.notifications) get().pushToast(n.title, n.body, n.tone, n.spriteKey);
    soundEngine.play('chest');
    set({ state });
    void saveGameState(state);
  },

  claimAllReadyExpeditions: () => {
    const state = structuredClone(get().state);
    if (!Array.isArray(state.beastExpeditions)) return;
    const ev = createEmptyTickEvents();
    const mods = computeModifiers(state);
    let claimed = 0;
    for (let i = 0; i < state.beastExpeditions.length; i++) {
      if (state.beastExpeditions[i]?.ready) {
        if (claimBeastExpedition(state, i, mods, ev, Math.random)) claimed += 1;
      }
    }
    if (claimed > 0) {
      soundEngine.play('chest');
      get().pushToast('Expeditions Claimed!', `Collected rewards from ${claimed} completed expedition${claimed > 1 ? 's' : ''}.`, 'emerald', 'skill_beastcraft');
      set({ state });
      void saveGameState(state);
    }
  },

  craftPetTreat: (treatId, qty = 1) => {
    const state = structuredClone(get().state);
    const def = PET_TREATS_BY_ID[treatId];
    if (!def) return;
    if ((state.skills.beastcraft?.level ?? 1) < def.levelReq) {
      get().pushToast('Level Too Low', `Requires Beastcraft Lv ${def.levelReq}.`, 'crimson');
      return;
    }
    const maxCraft = Math.min(
      ...def.inputs.map((inp) => Math.floor(getOwnedQty(state, inp.itemId) / inp.qty)),
    );
    const count = Math.max(0, Math.min(qty, maxCraft));
    if (count <= 0) {
      get().pushToast('Missing Ingredients', `Gather more materials to craft ${def.name}.`, 'crimson');
      return;
    }
    const ev = createEmptyTickEvents();
    for (const inp of def.inputs) {
      consumeOwnedItem(state, inp.itemId, inp.qty * count, ev);
    }
    addItemToBank(state, def.id, count, ev);
    soundEngine.play('loot');
    get().pushToast('Treats Crafted!', `Crafted ${count}× ${def.name}. Feed them to a pet for Bond XP!`, 'emerald', def.spriteKey);
    set({ state });
  },

  feedPetTreat: (petId, treatId, qty = 1) => {
    const state = structuredClone(get().state);
    if (!state.ownedPets.includes(petId)) return;
    const def = PET_TREATS_BY_ID[treatId];
    if (!def) return;
    const curXp = state.petBondXp?.[petId] ?? 0;
    const maxXp = PET_BOND_THRESHOLDS[PET_BOND_THRESHOLDS.length - 1];
    if (curXp >= maxXp) {
      get().pushToast('Max Bond Reached', 'This companion is already at Bond Lv 10!', 'gold', def.spriteKey);
      return;
    }
    const owned = getOwnedQty(state, treatId);
    const requested = Math.max(0, Math.min(qty, owned));
    if (requested <= 0) {
      get().pushToast('No Treats Owned', `Craft or loot ${def.name} first.`, 'crimson');
      return;
    }
    const mods = computeModifiers(state);
    const bondMult = mods.petBondXpMult ?? 1;
    // Clamp to the exact minimum treats needed to hit Bond Lv 10 using the engine's batch rounding
    let count = requested;
    for (let n = 1; n <= requested; n++) {
      if (curXp + Math.round(def.bondXp * n * bondMult) >= maxXp) {
        count = n;
        break;
      }
    }
    const ev = createEmptyTickEvents();
    consumeOwnedItem(state, treatId, count, ev);
    grantPetBondXp(state, def.bondXp * count, ev, petId, mods);
    const xp = Math.max(1, Math.floor(def.beastcraftXp * count * mods.skillXpMult('beastcraft')));
    addSkillXp(state, 'beastcraft', xp, ev);
    const petName = PETS.find((p) => p.id === petId)?.name ?? 'Pet';
    soundEngine.play('pet');
    get().pushToast('Pet Bond Increased!', `Fed ${count}× ${def.name} to ${petName} (+${xp} BC XP).`, 'emerald', def.spriteKey);
    set({ state });
  },

  assembleEggFromShards: (shardId, qty = 1) => {
    const state = structuredClone(get().state);
    const rec = EGG_SHARD_RECIPES.find((r) => r.shardId === shardId);
    if (!rec) return;
    const have = getOwnedQty(state, rec.shardId);
    const maxCraftable = Math.floor(have / rec.cost);
    if (maxCraftable <= 0) {
      get().pushToast('Need More Shards', `Requires ${rec.cost} shards (you have ${have}).`, 'crimson');
      return;
    }
    const count = qty === Infinity ? maxCraftable : Math.max(1, Math.min(maxCraftable, Math.floor(qty || 1)));
    const ev = createEmptyTickEvents();
    consumeOwnedItem(state, rec.shardId, rec.cost * count, ev);
    addItemToBank(state, rec.eggId, count, ev);
    const mods = computeModifiers(state);
    const xp = Math.max(1, Math.floor(250 * count * mods.skillXpMult('beastcraft')));
    addSkillXp(state, 'beastcraft', xp, ev);
    soundEngine.play('chest');
    get().pushToast(
      count === 1 ? 'Egg Assembled!' : `Assembled ${count}× Eggs!`,
      `Combined ${rec.cost * count} shards into ${count}× ${rec.label} (+${xp.toLocaleString()} BC XP)!`,
      'gold',
      rec.eggSpriteKey,
    );
    set({ state });
    void saveGameState(state);
  },

  assembleAllEggShards: () => {
    const state = structuredClone(get().state);
    const ev = createEmptyTickEvents();
    let totalEggs = 0;
    const summaryParts: string[] = [];
    for (const rec of EGG_SHARD_RECIPES) {
      const have = getOwnedQty(state, rec.shardId);
      const count = Math.floor(have / rec.cost);
      if (count <= 0) continue;
      consumeOwnedItem(state, rec.shardId, rec.cost * count, ev);
      addItemToBank(state, rec.eggId, count, ev);
      totalEggs += count;
      summaryParts.push(`${count}× ${rec.label}`);
    }
    if (totalEggs <= 0) {
      get().pushToast('Need More Shards', `Requires ${EGG_SHARDS_PER_EGG} matching shards per egg.`, 'crimson');
      return;
    }
    const mods = computeModifiers(state);
    const xp = Math.max(1, Math.floor(250 * totalEggs * mods.skillXpMult('beastcraft')));
    addSkillXp(state, 'beastcraft', xp, ev);
    soundEngine.play('chest');
    get().pushToast(
      `Assembled ${totalEggs} Egg${totalEggs === 1 ? '' : 's'}!`,
      `${summaryParts.join(' · ')} (+${xp.toLocaleString()} BC XP)`,
      'gold',
    );
    set({ state });
    void saveGameState(state);
  },

  placeEggInIncubator: (slotIndex, eggId) => {
    const state = structuredClone(get().state);
    const unlockedCount = getUnlockedIncubatorSlotCount(state);
    if (slotIndex < 0 || slotIndex >= unlockedCount) {
      get().pushToast('Chamber Locked', 'Unlock more Incubator chambers in the Shop or at Rebirth 2.', 'crimson');
      return;
    }
    if (!Array.isArray(state.incubatorSlots) || state.incubatorSlots.length !== 3) {
      state.incubatorSlots = createDefaultIncubatorSlots();
    }
    const slot = state.incubatorSlots[slotIndex];
    if (!slot || slot.eggId) return;
    const eggDef = MYSTERY_EGGS_BY_ID[eggId];
    if (!eggDef) return;
    if (getOwnedQty(state, eggId) < 1) {
      get().pushToast('No Egg Owned', `Find ${eggDef.name} from ${eggDef.sourceHint}.`, 'crimson');
      return;
    }
    const ev = createEmptyTickEvents();
    consumeOwnedItem(state, eggId, 1, ev);
    slot.eggId = eggId;
    slot.elapsedMs = 0;
    slot.hatchTimeMs = eggDef.hatchTimeMs;
    slot.ready = false;
    slot.warmed = false;
    soundEngine.play('loot');
    set({ state });
    void saveGameState(state);
    get().pushToast(`Incubating ${eggDef.name}`, `Hatches in ${Math.round(eggDef.hatchTimeMs / 60_000)}m (works offline!).`, 'violet', eggDef.spriteKey);
  },

  warmIncubatorSlot: (slotIndex) => {
    const state = structuredClone(get().state);
    const slot = state.incubatorSlots?.[slotIndex];
    if (!slot || !slot.eggId || slot.ready || slot.warmed) return;
    const eggDef = MYSTERY_EGGS_BY_ID[slot.eggId];
    if (!eggDef) return;
    if (getOwnedQty(state, 'ess_ember_dust') < eggDef.warmDustCost) {
      get().pushToast('Not Enough Ember Dust', `Need ${eggDef.warmDustCost} Ember Dust to warm this egg.`, 'crimson');
      return;
    }
    const ev = createEmptyTickEvents();
    consumeOwnedItem(state, 'ess_ember_dust', eggDef.warmDustCost, ev);
    const remaining = Math.max(0, slot.hatchTimeMs - slot.elapsedMs);
    const reducedRemaining = Math.floor(remaining * EGG_WARM_REDUCTION_MULT);
    slot.hatchTimeMs = slot.elapsedMs + Math.max(1000, reducedRemaining);
    slot.warmed = true;
    soundEngine.play('heal');
    set({ state });
    void saveGameState(state);
    get().pushToast('Egg Warmed! (-35% Time)', `Spent ${eggDef.warmDustCost} Ember Dust.`, 'gold', eggDef.spriteKey);
  },

  hatchIncubatorSlot: (slotIndex) => {
    const state = structuredClone(get().state);
    const ev = createEmptyTickEvents();
    const reveal = hatchOneSlotInState(state, slotIndex, ev);
    if (!reveal) return;
    const petBurst: CelebrationBurstEvent[] =
      !reveal.isDuplicate && reveal.petName && shouldShowCelebrationBurst('pet', 'max100', state.settings.celebrationPopupsMode)
        ? [{
            id: levelUpBurstSeq++,
            kind: 'pet',
            tier: 'max100',
            eyebrow: '🐾 EGG HATCHED · NEW PET!',
            title: reveal.petName,
            pill: reveal.petSkillName ?? 'Companion Unlocked',
            spriteKey: reveal.petSpriteKey ?? reveal.eggSpriteKey,
            spriteFilter: reveal.petSpriteFilter,
          }]
        : [];
    set((s) => ({
      state,
      eggHatchReveal: [reveal],
      eggHatchRevealSeq: s.eggHatchRevealSeq + 1,
      ...(petBurst.length > 0 ? { celebrationQueue: [...s.celebrationQueue, ...petBurst].slice(-6) } : {}),
    }));
    for (const n of ev.notifications) {
      get().pushToast(n.title, n.body, n.tone, n.spriteKey);
    }
    void saveGameState(state);
  },

  hatchAllReadyEggs: () => {
    const state = structuredClone(get().state);
    const slots = state.incubatorSlots ?? [];
    const ev = createEmptyTickEvents();
    const reveals: EggHatchRevealItem[] = [];
    for (let i = 0; i < slots.length; i++) {
      if (slots[i]?.eggId && slots[i]?.ready) {
        const rev = hatchOneSlotInState(state, i, ev);
        if (rev) reveals.push(rev);
      }
    }
    if (reveals.length === 0) return;
    const hatchBursts: CelebrationBurstEvent[] = [];
    for (const rev of reveals) {
      if (!rev.isDuplicate && rev.petName && hatchBursts.length < 3 && shouldShowCelebrationBurst('pet', 'max100', state.settings.celebrationPopupsMode)) {
        hatchBursts.push({
          id: levelUpBurstSeq++,
          kind: 'pet',
          tier: 'max100',
          eyebrow: '🐾 EGG HATCHED · NEW PET!',
          title: rev.petName,
          pill: rev.petSkillName ?? 'Companion Unlocked',
          spriteKey: rev.petSpriteKey ?? rev.eggSpriteKey,
          spriteFilter: rev.petSpriteFilter,
        });
      }
    }
    set((s) => ({
      state,
      eggHatchReveal: reveals,
      eggHatchRevealSeq: s.eggHatchRevealSeq + 1,
      ...(hatchBursts.length > 0 ? { celebrationQueue: [...s.celebrationQueue, ...hatchBursts].slice(-6) } : {}),
    }));
    for (const n of ev.notifications) {
      get().pushToast(n.title, n.body, n.tone, n.spriteKey);
    }
    void saveGameState(state);
  },

  awakenPet: (petId) => {
    const state = structuredClone(get().state);
    const pet = PETS.find((p) => p.id === petId);
    if (!pet) return;
    const check = canAwakenPet(state, pet);
    if (!check.ok) {
      get().pushToast('Cannot Awaken Pet', `Missing: ${check.missing.join(', ')}`, 'crimson');
      return;
    }
    const ev = createEmptyTickEvents();
    state.gold -= check.cost.gold;
    if (check.cost.trophies > 0) state.huntingTrophies = Math.max(0, state.huntingTrophies - check.cost.trophies);
    consumeOwnedItem(state, 'ess_ember_dust', check.cost.dust, ev);
    if (check.cost.crystals > 0) consumeOwnedItem(state, 'mat_void_crystal', check.cost.crystals, ev);
    if (!Array.isArray(state.awakenedPets)) state.awakenedPets = [];
    state.awakenedPets.push(petId);
    soundEngine.play('rebirth', { force: true });
    set({ state });
    void saveGameState(state);
    get().pushToast(`✦ ${pet.name} Awakened!`, '+25% Passive, +30% Skill Power, -15% Skill CD & 40% Inactive Aura!', 'gold', pet.spriteKey);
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
      get().pushToast("Beastcaller's Collar Required", 'Buy it in the Shop to auto-equip matching pets.', 'gold');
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
      runAllAutoEquips(state);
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
    if (getQuestProgress(state, q) < q.target) return;
    state.claimedQuests.push(questId);
    state.gold += q.rewardGold;
    state.totalGoldEarned += q.rewardGold;
    if (q.rewardSlayerCoins) state.slayerCoins += q.rewardSlayerCoins;
    if (q.rewardRebirthShards) state.rebirthShards += q.rewardRebirthShards;
    for (const r of q.rewardItems) addItemToBank(state, r.itemId, r.qty);
    if (q.rewardItems.length > 0) runAllAutoEquips(state);
    soundEngine.play('levelup');
    get().pushToast(
      `Quest Complete: ${q.title}`,
      `+${q.rewardGold.toLocaleString()} Gold${q.rewardFrenzySec ? ` & +${q.rewardFrenzySec}s Ember Surge Duration!` : ''}`,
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
      'Random Events now auto-claim immediately with +15% bonus Gold & Ember Surge charge!',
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
    if (state.gameMode === 'ironman') {
      get().pushToast('🛡️ Ironman Self-Found', 'Artisan Thread Exchange is locked in Ironman mode. Loot skilling gear directly!', 'crimson');
      return;
    }
    const item = ITEMS[itemId];
    if (!item || !item.isSkillingGear || item.isShiny || item.isEternal || item.isPinnacle) return;
    const cost = getArtisanThreadCost(itemId);
    if ((state.artisanThreads ?? 0) < cost) {
      get().pushToast(`Need ${cost} Artisan Threads`, `Salvage duplicate skilling gear to earn Threads (you have ${state.artisanThreads ?? 0}).`, 'crimson');
      return;
    }
    state.artisanThreads = (state.artisanThreads ?? 0) - cost;
    const ev = createEmptyTickEvents();
    addItemToBank(state, itemId, 1, ev);
    soundEngine.play('chest', { force: true });
    get().pushToast('Artisan Exchange!', `Claimed 1× ${item.name} (-${cost} Artisan Threads).`, 'emerald', item.spriteKey);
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
    state.settings.lastView = 'rebirth';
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
