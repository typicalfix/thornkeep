import type { GameState, SkillId } from '../types/game';

export type TitleCategory = 'combat' | 'skilling' | 'rebirth' | 'collection' | 'wealth' | 'modes';

export interface HeroTitleDef {
  id: string;
  label: string;
  category: TitleCategory;
  color: string;
  requirement: string;
  check: (state: GameState) => boolean;
}

const ARTISAN_SKILLS: SkillId[] = ['firemaking', 'smithing', 'cooking', 'fletching', 'crafting', 'alchemy', 'salvaging'];
const COMBAT_SKILLS: SkillId[] = ['attack', 'strength', 'defence', 'ranged', 'magic', 'hitpoints'];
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
    check: (s) => (s.totalKills ?? 0) >= 100,
  },
  {
    id: 'kingslayer',
    label: 'Kingslayer',
    category: 'combat',
    color: '#f2c86b',
    requirement: 'Defeat any World Boss',
    check: (s) => totalBossKills(s) >= 1,
  },
  {
    id: 'sovereign_breaker',
    label: 'Sovereign Breaker',
    category: 'combat',
    color: '#ff9966',
    requirement: 'Defeat 6 distinct World Bosses',
    check: (s) => bossDistinctKills(s) >= 6,
  },
  {
    id: 'pinnacle_vanquisher',
    label: 'Pinnacle Vanquisher',
    category: 'combat',
    color: '#ff6e9c',
    requirement: 'Defeat any Pinnacle Sovereign Boss',
    check: (s) => hasAnyPinnacleKill(s),
  },
  {
    id: 'unstoppable',
    label: 'Unstoppable',
    category: 'combat',
    color: '#ff5e5e',
    requirement: 'Reach a 500 Kill Streak',
    check: (s) => Math.max(s.bestKillStreak ?? 0, s.personalRecords?.longestKillStreak ?? 0) >= 500,
  },

  // Skilling (4)
  {
    id: 'grandmaster',
    label: 'Grandmaster',
    category: 'skilling',
    color: '#7cc2f5',
    requirement: 'Reach Level 100 in any skill',
    check: (s) => Object.values(s.skills).some((sk) => (sk?.level ?? 1) >= 100),
  },
  {
    id: 'master_artisan',
    label: 'Master Artisan',
    category: 'skilling',
    color: '#f0b865',
    requirement: 'Reach Level 100 in 3 Artisan skills',
    check: (s) => ARTISAN_SKILLS.filter((id) => (s.skills[id]?.level ?? 1) >= 100).length >= 3,
  },
  {
    id: 'warlord_of_keep',
    label: 'Warlord of the Keep',
    category: 'skilling',
    color: '#e87878',
    requirement: 'Reach Level 100 in all 6 core combat stats',
    check: (s) => COMBAT_SKILLS.every((id) => (s.skills[id]?.level ?? 1) >= 100),
  },
  {
    id: 'ascended_paragon',
    label: 'Ascended Paragon',
    category: 'skilling',
    color: '#b695ff',
    requirement: 'Reach 2,200 Total Level',
    check: (s) => totalLevelOf(s) >= 2200,
  },

  // Rebirth & Dungeons (4)
  {
    id: 'emberborn',
    label: 'Emberborn',
    category: 'rebirth',
    color: '#ff944d',
    requirement: 'Complete Rebirth 1',
    check: (s) => (s.rebirthCount ?? 0) >= 1,
  },
  {
    id: 'eternal_warden',
    label: 'Eternal Warden',
    category: 'rebirth',
    color: '#63d8ff',
    requirement: 'Complete Rebirth 5',
    check: (s) => (s.rebirthCount ?? 0) >= 5,
  },
  {
    id: 'ashen_immortal',
    label: 'Ashen Immortal',
    category: 'rebirth',
    color: '#ffd670',
    requirement: 'Complete Rebirth 10',
    check: (s) => (s.rebirthCount ?? 0) >= 10,
  },
  {
    id: 'abyss_delver',
    label: 'Abyss Delver',
    category: 'rebirth',
    color: '#a88bff',
    requirement: 'Reach Floor 50 in any Endless Dungeon',
    check: (s) => Math.max(bestDungeonFloor(s), s.personalRecords?.highestDungeonFloor ?? 0) >= 50,
  },

  // Collection & Pets (4)
  {
    id: 'beastcaller',
    label: 'Beastcaller',
    category: 'collection',
    color: '#8ce0a8',
    requirement: 'Collect 5 Wild Pets',
    check: (s) => (s.ownedPets?.length ?? 0) >= 5,
  },
  {
    id: 'lord_of_beasts',
    label: 'Lord of Beasts',
    category: 'collection',
    color: '#5ce6c6',
    requirement: 'Collect 15 Wild Pets',
    check: (s) => (s.ownedPets?.length ?? 0) >= 15,
  },
  {
    id: 'grand_curator',
    label: 'Grand Curator',
    category: 'collection',
    color: '#c9a6ff',
    requirement: 'Discover 150 Collection Log items',
    check: (s) => (s.discoveredItems?.length ?? 0) >= 150,
  },
  {
    id: 'emberforged_title',
    label: 'Emberforged',
    category: 'collection',
    color: '#ffbe66',
    requirement: 'Find 10+ Emberforged or Eternal items',
    check: (s) => ((s.shinyFound ?? 0) + (s.eternalFound ?? 0)) >= 10,
  },
  {
    id: 'egg_whisperer',
    label: 'Egg Whisperer',
    category: 'collection',
    color: '#7ee8a8',
    requirement: 'Hatch 5 Mystery Pet Eggs',
    check: (s) => (s.totalEggsHatched ?? 0) >= 5,
  },
  {
    id: 'soulbound_sovereign',
    label: 'Soulbound Sovereign',
    category: 'collection',
    color: '#ffd670',
    requirement: 'Awaken 3 Companion Pets',
    check: (s) => (s.awakenedPets?.length ?? 0) >= 3,
  },

  // Wealth & Feats (3)
  {
    id: 'gilded_sovereign',
    label: 'Gilded Sovereign',
    category: 'wealth',
    color: '#ffd966',
    requirement: 'Amass 1,000,000 Gold at once',
    check: (s) => (s.gold ?? 0) >= 1_000_000,
  },
  {
    id: 'harvest_lord',
    label: 'Harvest Lord',
    category: 'wealth',
    color: '#87e07d',
    requirement: 'Complete 250 Farming Harvests',
    check: (s) => (s.totalFarmHarvests ?? 0) >= 250,
  },
  {
    id: 'shadow_runner',
    label: 'Shadow Runner',
    category: 'wealth',
    color: '#76d9e8',
    requirement: 'Complete 50 Acrobatics Trials',
    check: (s) => (s.agilityTrialsCompleted ?? 0) >= 50,
  },

  // Game Modes (4)
  {
    id: 'undying',
    label: 'Undying',
    category: 'modes',
    color: '#ff7070',
    requirement: 'Reach Total Lv 250 as an active Hardcore hero',
    check: (s) => s.gameMode === 'hardcore' && !s.hardcoreFallen && totalLevelOf(s) >= 250,
  },
  {
    id: 'deathless_legend',
    label: 'Deathless Legend',
    category: 'modes',
    color: '#ff4f6e',
    requirement: 'Defeat a World Boss as an active Hardcore hero',
    check: (s) => s.gameMode === 'hardcore' && !s.hardcoreFallen && totalBossKills(s) >= 1,
  },
  {
    id: 'self_forged',
    label: 'Self-Forged',
    category: 'modes',
    color: '#a8c3dc',
    requirement: 'Reach Total Lv 250 on Ironman mode',
    check: (s) => s.gameMode === 'ironman' && totalLevelOf(s) >= 250,
  },
  {
    id: 'emberflash',
    label: 'Emberflash',
    category: 'modes',
    color: '#6ad2f5',
    requirement: 'Complete Rebirth 1 on Turbo mode',
    check: (s) => s.gameMode === 'turbo' && (s.rebirthCount ?? 0) >= 1,
  },
  // Endgame Expansion (6 new titles -> 32 total)
  {
    id: 'gauntlet_victor',
    label: 'Gauntlet Victor',
    category: 'combat',
    color: '#f2cc76',
    requirement: 'Reach Wave 6 in Boss Rush Gauntlet',
    check: (s) => (s.personalRecords?.bossRushBestWave ?? 0) >= 6,
  },
  {
    id: 'apex_gauntlet_lord',
    label: 'Apex Gauntlet Lord',
    category: 'combat',
    color: '#ff70b8',
    requirement: 'Clear all 12 World Bosses in Full Apex Boss Rush',
    check: (s) => (s.personalRecords?.bossRushBestWave ?? 0) >= 12 || Boolean(s.personalRecords?.bossRushApexBestMs),
  },
  {
    id: 'most_wanted',
    label: 'Most Wanted',
    category: 'combat',
    color: '#ff6b7c',
    requirement: 'Slay 10 Elite "Wanted" Mini-Bosses',
    check: (s) => (s.personalRecords?.elitesSlain ?? 0) >= 10,
  },
  {
    id: 'throne_conqueror',
    label: 'Throne Conqueror',
    category: 'rebirth',
    color: '#ffd261',
    requirement: 'Reach Floor 10 in The Sundered Spire (Zone 7 Dungeon)',
    check: (s) => (s.dungeonBestFloors?.dg_sundered_throne ?? 0) >= 10,
  },
  {
    id: 'tavern_regular',
    label: 'Tavern Regular',
    category: 'wealth',
    color: '#a3e67c',
    requirement: 'Complete 10 Tavern Notice Board Bounties',
    check: (s) => (s.personalRecords?.tavernBountiesCompleted ?? 0) >= 10,
  },
  {
    id: 'caravan_patron',
    label: 'Caravan Patron',
    category: 'wealth',
    color: '#82d4ff',
    requirement: 'Complete 5 Traveling Merchant Trades',
    check: (s) => (s.personalRecords?.merchantTradesCompleted ?? 0) >= 5,
  },
];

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
  for (const t of HERO_TITLES) {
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
];
