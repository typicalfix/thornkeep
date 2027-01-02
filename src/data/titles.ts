import type { GameState, ModifierBundle, SkillId } from '../types/game';

export type TitleCategory = 'combat' | 'skilling' | 'rebirth' | 'collection' | 'wealth' | 'modes' | 'exclusive';

export interface HeroTitleDef {
  id: string;
  label: string;
  category: TitleCategory;
  color: string;
  requirement: string;
  perkLabel: string;
  modifiers: ModifierBundle;
  exclusive?: boolean;
  shimmer?: boolean;
  check: (state: GameState) => boolean;
}

export interface TitleMilestoneDef {
  count: number;
  label: string;
  modifiers: ModifierBundle;
}

export const TITLE_COLLECTION_MILESTONES: TitleMilestoneDef[] = [
  {
    count: 5,
    label: '+2% Global XP & +3% Gold',
    modifiers: { globalXpPct: 2, goldPct: 3 },
  },
  {
    count: 12,
    label: '+3% Drop Rate & +3% Masterwork',
    modifiers: {
      dropRatePct: 3,
      skillMasterworkPct: { firemaking: 3, smithing: 3, cooking: 3, fletching: 3, crafting: 3, alchemy: 3, salvaging: 3 },
    },
  },
  {
    count: 20,
    label: '+3% All DMG & +2% Pet Chance',
    modifiers: { damagePct: 3, petChancePct: 2 },
  },
  {
    count: 28,
    label: '+4% Global XP, +4% Gold & +4% Boss DMG',
    modifiers: { globalXpPct: 4, goldPct: 4, bossDamagePct: 4 },
  },
];

const ARTISAN_SKILLS: SkillId[] = ['firemaking', 'smithing', 'cooking', 'fletching', 'crafting', 'alchemy', 'salvaging'];
const COMBAT_SKILLS: SkillId[] = ['attack', 'defence', 'ranged', 'magic', 'hitpoints'];
const PINNACLE_BOSS_IDS = ['wb_malakor', 'wb_nyxara', 'wb_aurelion'];

function totalLevelOf(state: GameState): number {
  return Object.values(state.skills).reduce((sum, s) => sum + (s?.level ?? 1), 0);
}

function bossDistinctKills(state: GameState): number {
  return Object.values(state.bossKills ?? {}).filter((c) => c > 0).length;
}

function totalBossKills(state: GameState): number {
  return Object.values(state.bossKills ?? {}).reduce((sum, c) => sum + (c ?? 0), 0);
}

function bestDungeonFloor(state: GameState): number {
  return Object.values(state.dungeonBestFloors ?? {}).reduce((m, f) => Math.max(m, f ?? 0), 0);
}

function hasAnyPinnacleKill(state: GameState): boolean {
  const bk = state.bossKills ?? {};
  return PINNACLE_BOSS_IDS.some((id) => (bk[id] ?? 0) > 0);
}

export const HERO_TITLES: HeroTitleDef[] = [
  // Combat (5)
  {
    id: 'bane_of_woods',
    label: 'Bane of the Woods',
    category: 'combat',
    color: '#7ed99b',
    requirement: 'Slay 100 monsters',
    perkLabel: '+3% All DMG & +3% Gold',
    modifiers: { damagePct: 3, goldPct: 3 },
    check: (s) => (s.totalKills ?? 0) >= 100,
  },
  {
    id: 'kingslayer',
    label: 'Kingslayer',
    category: 'combat',
    color: '#f2c86b',
    requirement: 'Defeat any World Boss',
    perkLabel: '+4% Boss DMG',
    modifiers: { bossDamagePct: 4 },
    check: (s) => totalBossKills(s) >= 1,
  },
  {
    id: 'sovereign_breaker',
    label: 'Sovereign Breaker',
    category: 'combat',
    color: '#ff9966',
    requirement: 'Defeat 6 distinct World Bosses',
    perkLabel: '+5% Boss DMG & +3% Crit',
    modifiers: { bossDamagePct: 5, critChancePct: 3 },
    check: (s) => bossDistinctKills(s) >= 6,
  },
  {
    id: 'pinnacle_vanquisher',
    label: 'Pinnacle Vanquisher',
    category: 'combat',
    color: '#ff6e9c',
    requirement: 'Defeat any Pinnacle Sovereign Boss',
    perkLabel: '+6% Boss DMG & +5% Drop Rate',
    modifiers: { bossDamagePct: 6, dropRatePct: 5 },
    check: (s) => hasAnyPinnacleKill(s),
  },
  {
    id: 'unstoppable',
    label: 'Unstoppable',
    category: 'combat',
    color: '#ff5e5e',
    requirement: 'Reach a 500 Kill Streak',
    perkLabel: '+4% ASPD & +1.5% Lifesteal',
    modifiers: { attackSpeedPct: 4, lifestealPct: 1.5 },
    check: (s) => Math.max(s.bestKillStreak ?? 0, s.personalRecords?.longestKillStreak ?? 0) >= 500,
  },

  // Skilling (4)
  {
    id: 'grandmaster',
    label: 'Grandmaster',
    category: 'skilling',
    color: '#7cc2f5',
    requirement: 'Reach Level 100 in any skill',
    perkLabel: '+4% Global XP',
    modifiers: { globalXpPct: 4 },
    check: (s) => Object.values(s.skills).some((sk) => (sk?.level ?? 1) >= 100),
  },
  {
    id: 'master_artisan',
    label: 'Master Artisan',
    category: 'skilling',
    color: '#f0b865',
    requirement: 'Reach Level 100 in 3 Artisan skills',
    perkLabel: '+5% Masterwork Chance',
    modifiers: {
      skillMasterworkPct: { firemaking: 5, smithing: 5, cooking: 5, fletching: 5, crafting: 5, alchemy: 5, salvaging: 5 },
    },
    check: (s) => ARTISAN_SKILLS.filter((id) => (s.skills[id]?.level ?? 1) >= 100).length >= 3,
  },
  {
    id: 'warlord_of_keep',
    label: 'Warlord of the Keep',
    category: 'skilling',
    color: '#e87878',
    requirement: 'Reach Level 100 in all 5 core combat stats',
    perkLabel: '+4% All DMG & +3% DR',
    modifiers: { damagePct: 4, damageReductionPct: 3 },
    check: (s) => COMBAT_SKILLS.every((id) => (s.skills[id]?.level ?? 1) >= 100),
  },
  {
    id: 'ascended_paragon',
    label: 'Ascended Paragon',
    category: 'skilling',
    color: '#b695ff',
    requirement: 'Reach 2,200 Total Level',
    perkLabel: '+5% Global XP & +4% All Action Speed',
    modifiers: { globalXpPct: 5, intervalReductionPct: 4 },
    check: (s) => totalLevelOf(s) >= 2200,
  },

  // Rebirth & Dungeons (4)
  {
    id: 'emberborn',
    label: 'Emberborn',
    category: 'rebirth',
    color: '#ff944d',
    requirement: 'Complete Rebirth 1',
    perkLabel: '+5% Global XP & +3% DMG',
    modifiers: { globalXpPct: 5, damagePct: 3 },
    check: (s) => (s.rebirthCount ?? 0) >= 1,
  },
  {
    id: 'eternal_warden',
    label: 'Eternal Warden',
    category: 'rebirth',
    color: '#63d8ff',
    requirement: 'Complete Rebirth 5',
    perkLabel: '+4% DR & +5% Drop Rate',
    modifiers: { damageReductionPct: 4, dropRatePct: 5 },
    check: (s) => (s.rebirthCount ?? 0) >= 5,
  },
  {
    id: 'ashen_immortal',
    label: 'Ashen Immortal',
    category: 'rebirth',
    color: '#ffd670',
    requirement: 'Complete Rebirth 10',
    perkLabel: '+6% Global XP, +6% Gold & +4% Boss DMG',
    modifiers: { globalXpPct: 6, goldPct: 6, bossDamagePct: 4 },
    check: (s) => (s.rebirthCount ?? 0) >= 10,
  },
  {
    id: 'abyss_delver',
    label: 'Abyss Delver',
    category: 'rebirth',
    color: '#a88bff',
    requirement: 'Reach Floor 50 in any Endless Dungeon',
    perkLabel: '+5% Drop Rate & +5% Double Loot',
    modifiers: { dropRatePct: 5, doublingPct: 5 },
    check: (s) => Math.max(bestDungeonFloor(s), s.personalRecords?.highestDungeonFloor ?? 0) >= 50,
  },

  // Collection & Pets (6)
  {
    id: 'beastcaller',
    label: 'Beastcaller',
    category: 'collection',
    color: '#8ce0a8',
    requirement: 'Collect 5 Wild Pets',
    perkLabel: '+3% Pet Find Chance',
    modifiers: { petChancePct: 3 },
    check: (s) => (s.ownedPets?.length ?? 0) >= 5,
  },
  {
    id: 'lord_of_beasts',
    label: 'Lord of Beasts',
    category: 'collection',
    color: '#5ce6c6',
    requirement: 'Collect 15 Wild Pets',
    perkLabel: '+5% Pet Find Chance & +3% Global XP',
    modifiers: { petChancePct: 5, globalXpPct: 3 },
    check: (s) => (s.ownedPets?.length ?? 0) >= 15,
  },
  {
    id: 'grand_curator',
    label: 'Grand Curator',
    category: 'collection',
    color: '#c9a6ff',
    requirement: 'Discover 150 Collection Log items',
    perkLabel: '+5% Drop Rate & +4% Chest Luck',
    modifiers: { dropRatePct: 5, chestLuckPct: 4 },
    check: (s) => (s.discoveredItems?.length ?? 0) >= 150,
  },
  {
    id: 'emberforged_title',
    label: 'Emberforged',
    category: 'collection',
    color: '#ffbe66',
    requirement: 'Find 10+ Emberforged or Eternal items',
    perkLabel: '+6% Crit DMG & +4% Masterwork',
    modifiers: {
      critDamagePct: 6,
      skillMasterworkPct: { firemaking: 4, smithing: 4, cooking: 4, fletching: 4, crafting: 4, alchemy: 4, salvaging: 4 },
    },
    check: (s) => ((s.shinyFound ?? 0) + (s.eternalFound ?? 0)) >= 10,
  },
  {
    id: 'egg_whisperer',
    label: 'Egg Whisperer',
    category: 'collection',
    color: '#7ee8a8',
    requirement: 'Hatch 5 Mystery Pet Eggs',
    perkLabel: '+15% Egg Hatch Speed & +2% Pet Chance',
    modifiers: { eggHatchSpeedPct: 15, petChancePct: 2 },
    check: (s) => (s.totalEggsHatched ?? 0) >= 5,
  },
  {
    id: 'soulbound_sovereign',
    label: 'Soulbound Sovereign',
    category: 'collection',
    color: '#ffd670',
    requirement: 'Awaken 3 Companion Pets',
    perkLabel: '+20% Egg Hatch Speed & +4% All DMG',
    modifiers: { eggHatchSpeedPct: 20, damagePct: 4 },
    check: (s) => (s.awakenedPets?.length ?? 0) >= 3,
  },

  // Wealth & Feats (3)
  {
    id: 'gilded_sovereign',
    label: 'Gilded Sovereign',
    category: 'wealth',
    color: '#ffd966',
    requirement: 'Amass 1,000,000 Gold at once',
    perkLabel: '+6% Gold Gain',
    modifiers: { goldPct: 6 },
    check: (s) => (s.gold ?? 0) >= 1_000_000,
  },
  {
    id: 'harvest_lord',
    label: 'Harvest Lord',
    category: 'wealth',
    color: '#87e07d',
    requirement: 'Complete 250 Farming Harvests',
    perkLabel: '+8% Farm Yield & +6% Growth Speed',
    modifiers: { farmYieldPct: 8, farmSpeedPct: 6 },
    check: (s) => (s.totalFarmHarvests ?? 0) >= 250,
  },
  {
    id: 'shadow_runner',
    label: 'Shadow Runner',
    category: 'wealth',
    color: '#76d9e8',
    requirement: 'Complete 50 Acrobatics Trials',
    perkLabel: '+6% Trap Dodge & +4% Evasion',
    modifiers: { agilityDodgePct: 6, evasionPct: 4 },
    check: (s) => (s.agilityTrialsCompleted ?? 0) >= 50,
  },

  // Game Modes (4)
  {
    id: 'undying',
    label: 'Undying',
    category: 'modes',
    color: '#ff7070',
    requirement: 'Reach Total Lv 250 as an active Hardcore hero',
    perkLabel: '+4% DR & +6% Food Healing',
    modifiers: { damageReductionPct: 4, foodHealingPct: 6 },
    check: (s) => s.gameMode === 'hardcore' && !s.hardcoreFallen && totalLevelOf(s) >= 250,
  },
  {
    id: 'deathless_legend',
    label: 'Deathless Legend',
    category: 'modes',
    color: '#ff4f6e',
    requirement: 'Defeat a World Boss as an active Hardcore hero',
    perkLabel: '+5% Boss DMG & +5% DR',
    modifiers: { bossDamagePct: 5, damageReductionPct: 5 },
    check: (s) => s.gameMode === 'hardcore' && !s.hardcoreFallen && totalBossKills(s) >= 1,
  },
  {
    id: 'self_forged',
    label: 'Self-Forged',
    category: 'modes',
    color: '#a8c3dc',
    requirement: 'Reach Total Lv 250 on Ironman mode',
    perkLabel: '+5% Gathering Double & +5% Masterwork',
    modifiers: {
      doublingPct: 5,
      skillMasterworkPct: { firemaking: 5, smithing: 5, cooking: 5, fletching: 5, crafting: 5, alchemy: 5, salvaging: 5 },
    },
    check: (s) => s.gameMode === 'ironman' && totalLevelOf(s) >= 250,
  },
  {
    id: 'emberflash',
    label: 'Emberflash',
    category: 'modes',
    color: '#6ad2f5',
    requirement: 'Complete Rebirth 1 on Blaze mode',
    perkLabel: '+5% Action Speed & +4% ASPD',
    modifiers: { intervalReductionPct: 5, attackSpeedPct: 4 },
    check: (s) => s.gameMode === 'turbo' && (s.rebirthCount ?? 0) >= 1,
  },

  // Endgame Expansion (6 new titles -> 32 total)
  {
    id: 'gauntlet_victor',
    label: 'Gauntlet Victor',
    category: 'combat',
    color: '#f2cc76',
    requirement: 'Reach Wave 6 in Boss Rush Gauntlet',
    perkLabel: '+4% Boss DMG & +4% Food Healing',
    modifiers: { bossDamagePct: 4, foodHealingPct: 4 },
    check: (s) => (s.personalRecords?.bossRushBestWave ?? 0) >= 6,
  },
  {
    id: 'apex_gauntlet_lord',
    label: 'Apex Gauntlet Lord',
    category: 'combat',
    color: '#ff70b8',
    requirement: 'Clear all 12 World Bosses in Full Apex Boss Rush',
    perkLabel: '+7% Boss DMG & +4% Crit Chance',
    modifiers: { bossDamagePct: 7, critChancePct: 4 },
    check: (s) => (s.personalRecords?.bossRushBestWave ?? 0) >= 12 || Boolean(s.personalRecords?.bossRushApexBestMs),
  },
  {
    id: 'zone_gauntlet_warden',
    label: 'Warden of the Eight',
    category: 'combat',
    color: '#6ceaa3',
    requirement: 'Clear all 8 Zone Bosses in the Zone Boss Gauntlet',
    perkLabel: '+4% Boss DMG & +3% Crit Chance',
    modifiers: { bossDamagePct: 4, critChancePct: 3 },
    check: (s) => Boolean(s.personalRecords?.bossRushZoneBestMs),
  },
  {
    id: 'tower_champion',
    label: 'Tower Champion',
    category: 'combat',
    color: '#7cf6ff',
    requirement: 'Achieve a Gold clear in the Weekly Tower of Trials',
    perkLabel: '+5% All DMG & +5% Drop Rate',
    modifiers: { damagePct: 5, dropRatePct: 5 },
    check: (s) => (s.weeklyTrial?.totalGoldClears ?? 0) >= 1,
  },
  {
    id: 'most_wanted',
    label: 'Most Wanted',
    category: 'combat',
    color: '#ff6b7c',
    requirement: 'Slay 10 Elite "Wanted" Mini-Bosses',
    perkLabel: '+6% Heist Success & +5% Bounty Marks',
    modifiers: { thievingSuccessPct: 6, slayerCoinsPct: 5 },
    check: (s) => (s.personalRecords?.elitesSlain ?? 0) >= 10,
  },
  {
    id: 'throne_conqueror',
    label: 'Throne Conqueror',
    category: 'rebirth',
    color: '#ffd261',
    requirement: 'Reach Floor 10 in The Sundered Spire (Zone 7 Dungeon)',
    perkLabel: '+5% All DMG & +5% Drop Rate',
    modifiers: { damagePct: 5, dropRatePct: 5 },
    check: (s) => (s.dungeonBestFloors?.dg_sundered_throne ?? 0) >= 10,
  },
  {
    id: 'tavern_regular',
    label: 'Tavern Regular',
    category: 'wealth',
    color: '#a3e67c',
    requirement: 'Complete 10 Tavern Notice Board Bounties',
    perkLabel: '+5% Bounty Marks & +4% Global XP',
    modifiers: { slayerCoinsPct: 5, globalXpPct: 4 },
    check: (s) => (s.personalRecords?.tavernBountiesCompleted ?? 0) >= 10,
  },
  {
    id: 'caravan_patron',
    label: 'Caravan Patron',
    category: 'wealth',
    color: '#82d4ff',
    requirement: 'Complete 5 Traveling Merchant Trades',
    perkLabel: '+6% Gold & +6% Heist Success',
    modifiers: { goldPct: 6, thievingSuccessPct: 6 },
    check: (s) => (s.personalRecords?.merchantTradesCompleted ?? 0) >= 5,
  },

  // Exclusive Secret-Code Prestige Titles (hidden until unlocked; excluded from public 32/32 counts)
  {
    id: 'excl_architect',
    label: 'Keep Architect',
    category: 'exclusive',
    color: '#ffd76b',
    requirement: 'Exclusive Redeem Code',
    perkLabel: 'Cosmetic Prestige · Exclusive',
    modifiers: {},
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_architect')),
  },
  {
    id: 'excl_nethic_lord',
    label: 'Lord of the Nethics',
    category: 'exclusive',
    color: '#d28cff',
    requirement: 'Exclusive Redeem Code',
    perkLabel: '+50% Global XP across all skills & combat',
    modifiers: { globalXpPct: 50 },
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_nethic_lord')),
  },
  {
    id: 'excl_vanguard',
    label: 'Ember Vanguard',
    category: 'exclusive',
    color: '#ff8b6b',
    requirement: 'Exclusive Redeem Code',
    perkLabel: 'Cosmetic Prestige · Exclusive',
    modifiers: {},
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_vanguard')),
  },
  {
    id: 'excl_founder',
    label: 'Beta Founder',
    category: 'exclusive',
    color: '#7cf6ff',
    requirement: 'Exclusive Redeem Code',
    perkLabel: 'Cosmetic Prestige · Exclusive',
    modifiers: {},
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_founder')),
  },
  {
    id: 'excl_patron',
    label: 'Sovereign Patron',
    category: 'exclusive',
    color: '#f5cf78',
    requirement: 'Exclusive Redeem Code',
    perkLabel: 'Cosmetic Prestige · Exclusive',
    modifiers: {},
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_patron')),
  },
  {
    id: 'excl_herald',
    label: 'Herald of Embers',
    category: 'exclusive',
    color: '#ff8cd4',
    requirement: 'Exclusive Redeem Code',
    perkLabel: 'Cosmetic Prestige · Exclusive',
    modifiers: {},
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_herald')),
  },
];

export const PUBLIC_HERO_TITLES: HeroTitleDef[] = HERO_TITLES.filter((t) => !t.exclusive);

export const HERO_TITLES_BY_ID: Record<string, HeroTitleDef> = Object.fromEntries(
  HERO_TITLES.map((t) => [t.id, t]),
);

export function isTitleUnlocked(state: GameState, title: HeroTitleDef): boolean {
  try {
    return title.check(state);
  } catch {
    return false;
  }
}

export function getUnlockedTitles(state: GameState): HeroTitleDef[] {
  return HERO_TITLES.filter((t) => isTitleUnlocked(state, t));
}

export function getUnlockedPublicTitles(state: GameState): HeroTitleDef[] {
  return PUBLIC_HERO_TITLES.filter((t) => isTitleUnlocked(state, t));
}

export function getVisibleHeroTitles(state: GameState): HeroTitleDef[] {
  return HERO_TITLES.filter((t) => !t.exclusive || isTitleUnlocked(state, t));
}

export function getUnlockedTitleMilestones(state: GameState): TitleMilestoneDef[] {
  const count = getUnlockedPublicTitles(state).length;
  return TITLE_COLLECTION_MILESTONES.filter((m) => count >= m.count);
}

export function getEquippedTitle(state: GameState): HeroTitleDef | null {
  if (!state.activeTitleId) return null;
  const def = HERO_TITLES_BY_ID[state.activeTitleId];
  if (!def) return null;
  return isTitleUnlocked(state, def) ? def : null;
}

export function detectNewTitleUnlocks(state: GameState): HeroTitleDef[] {
  if (!Array.isArray(state.notifiedTitleIds)) state.notifiedTitleIds = [];
  if (!Array.isArray(state.unseenTitleIds)) state.unseenTitleIds = [];
  const newlyUnlocked: HeroTitleDef[] = [];
  for (const t of PUBLIC_HERO_TITLES) {
    if (!state.notifiedTitleIds.includes(t.id) && isTitleUnlocked(state, t)) {
      state.notifiedTitleIds.push(t.id);
      if (!state.unseenTitleIds.includes(t.id)) state.unseenTitleIds.push(t.id);
      newlyUnlocked.push(t);
    }
  }
  return newlyUnlocked;
}

export const TITLE_CATEGORIES: Array<{ id: 'all' | TitleCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'combat', label: 'Combat' },
  { id: 'skilling', label: 'Skilling' },
  { id: 'rebirth', label: 'Rebirth' },
  { id: 'collection', label: 'Collection' },
  { id: 'wealth', label: 'Wealth' },
  { id: 'modes', label: 'Modes' },
  { id: 'exclusive', label: 'Exclusive' },
];
