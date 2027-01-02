import { hasBossBeenDefeated } from './bossCosmetics';
import { ALL_SKILL_IDS, SKILLS, SKILLS_BY_CATEGORY } from './skills';
import type { GameState, ModifierBundle, PortraitFrameId, SkillId } from '../types/game';

export type BadgeCategory = 'milestones' | 'combat' | 'rebirth' | 'collection' | 'modes' | 'exclusive';

export interface HeroBadgeDef {
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
  category: BadgeCategory;
  color: string;
  requirement: string;
  perkLabel?: string;
  modifiers?: ModifierBundle;
  unlockFrameId?: PortraitFrameId;
  isSkillMilestone?: boolean;
  milestoneLevel?: number;
  exclusive?: boolean;
  shimmer?: boolean;
  check: (state: GameState) => boolean;
  progress?: (state: GameState) => { current: number; target: number; detail?: string };
}

export interface PortraitFrameDef {
  id: PortraitFrameId;
  label: string;
  accent: string;
  unlockHint?: string;
  badgeId?: string;
  bossId?: string;
  exclusive?: boolean;
}

export const PORTRAIT_FRAMES: PortraitFrameDef[] = [
  { id: 'none', label: 'Simple', accent: '#c79a44' },
  { id: 'iron', label: 'Ironbound', accent: '#8e98a8' },
  { id: 'ember', label: 'Ember', accent: '#e8823c' },
  { id: 'frost', label: 'Frost', accent: '#75c8f0' },
  { id: 'void', label: 'Void', accent: '#a87de8' },
  {
    id: 'gilded',
    label: 'Gilded Crown',
    accent: '#f2cc76',
    unlockHint: 'Unlock All Skills Lv 50 badge',
    badgeId: 'badge_all_50',
  },
  {
    id: 'eternal',
    label: 'Eternal',
    accent: '#7cf6ff',
    unlockHint: 'Unlock Rebirth V badge',
    badgeId: 'badge_rebirth_5',
  },
  {
    id: 'astral_sovereign',
    label: 'Astral Sovereign',
    accent: '#c4a4fa',
    unlockHint: 'Unlock All Skills Lv 100 badge',
    badgeId: 'badge_all_100',
  },
  {
    id: 'crimson_crown',
    label: 'Crimson Crown',
    accent: '#ff6e7c',
    unlockHint: 'Defeat any Pinnacle Sovereign',
    badgeId: 'badge_pinnacle_crown',
  },
  // World Boss Trophy Frames (unlocked permanently on 1st kill)
  {
    id: 'plague_bough',
    label: 'Plague Bough',
    accent: '#52e088',
    unlockHint: 'Defeat Kaelith, Plague Sovereign',
    bossId: 'wb_kaelith',
  },
  {
    id: 'magma_core',
    label: 'Caldera Forge',
    accent: '#ff783c',
    unlockHint: 'Defeat Vorgath, Magma Colossus',
    bossId: 'wb_vorgath',
  },
  {
    id: 'abyssal_tide',
    label: 'Abyssal Crest',
    accent: '#5cd4ff',
    unlockHint: 'Defeat Serath, Abyssal Queen',
    bossId: 'wb_serath',
  },
  {
    id: 'solar_seraph',
    label: 'Seraphic Halo',
    accent: '#ffe07d',
    unlockHint: 'Defeat Solarys, Crowned Seraph',
    bossId: 'wb_solarys',
  },
  {
    id: 'gauntlet_warden',
    label: 'Warden Crest',
    accent: '#6ceaa3',
    unlockHint: 'Clear the 8-Boss Zone Boss Gauntlet',
    badgeId: 'badge_zone_gauntlet',
  },
  {
    id: 'gauntlet_sovereign',
    label: 'Sovereign Stopwatch',
    accent: '#ffd066',
    unlockHint: 'Complete any Boss Rush Gauntlet',
    badgeId: 'badge_boss_rush',
  },
  // Exclusive Secret-Code Prestige Portrait Frames (hidden until unlocked)
  {
    id: 'architect_ember',
    label: "Architect's Ember",
    accent: '#ffd76b',
    badgeId: 'badge_excl_architect',
    exclusive: true,
  },
  {
    id: 'nethic_crown',
    label: 'Nethic Crown',
    accent: '#d28cff',
    badgeId: 'badge_excl_nethic_lord',
    exclusive: true,
  },
  {
    id: 'vanguard_crest',
    label: 'Vanguard Crest',
    accent: '#ff8b6b',
    badgeId: 'badge_excl_vanguard',
    exclusive: true,
  },
  {
    id: 'founder_halo',
    label: "Founder's Halo",
    accent: '#7cf6ff',
    badgeId: 'badge_excl_founder',
    exclusive: true,
  },
  {
    id: 'patron_gilt',
    label: "Patron's Gilt",
    accent: '#f5cf78',
    badgeId: 'badge_excl_patron',
    exclusive: true,
  },
  {
    id: 'herald_radiance',
    label: "Herald's Radiance",
    accent: '#ff8cd4',
    badgeId: 'badge_excl_herald',
    exclusive: true,
  },
];

export const PORTRAIT_FRAMES_BY_ID: Record<PortraitFrameId, PortraitFrameDef> = Object.fromEntries(
  PORTRAIT_FRAMES.map((f) => [f.id, f]),
) as Record<PortraitFrameId, PortraitFrameDef>;

export const ALL_SKILL_MILESTONE_LEVELS = [10, 25, 50, 75, 90, 100] as const;

const PINNACLE_BOSS_IDS = ['wb_malakor', 'wb_nyxara', 'wb_aurelion'];
const COMBAT_SKILL_IDS: SkillId[] = [...SKILLS_BY_CATEGORY.combat];
const GATHERING_SKILL_IDS: SkillId[] = [...SKILLS_BY_CATEGORY.gathering];
const ARTISAN_SKILL_IDS: SkillId[] = [...SKILLS_BY_CATEGORY.artisan];

function countSkillsAtLeast(state: GameState, skillIds: SkillId[], target: number): number {
  let c = 0;
  for (const sid of skillIds) {
    if ((state.skills[sid]?.level ?? 1) >= target) c++;
  }
  return c;
}

function lowestSkillDetail(state: GameState, skillIds: SkillId[], target: number): string | undefined {
  const below = skillIds
    .map((sid) => ({ name: SKILLS[sid]?.name ?? sid, level: state.skills[sid]?.level ?? 1 }))
    .filter((s) => s.level < target)
    .sort((a, b) => a.level - b.level);
  if (below.length === 0) return 'Complete!';
  return `Lowest: ${below[0].name} Lv ${below[0].level}`;
}

function distinctBossKills(state: GameState): number {
  return Object.values(state.bossKills ?? {}).filter((c) => c > 0).length;
}

function hasAnyPinnacleKill(state: GameState): boolean {
  const bk = state.bossKills ?? {};
  return PINNACLE_BOSS_IDS.some((id) => (bk[id] ?? 0) > 0);
}

function hasBossRushClear(state: GameState): boolean {
  const pr = state.personalRecords;
  return (
    Boolean(pr?.bossRushZoneBestMs) ||
    Boolean(pr?.bossRushStandardBestMs) ||
    Boolean(pr?.bossRushApexBestMs) ||
    (pr?.bossRushBestWave ?? 0) >= 12
  );
}

function bestDungeonFloor(state: GameState): number {
  const d = Object.values(state.dungeonBestFloors ?? {}).reduce((m, f) => Math.max(m, f ?? 0), 0);
  return Math.max(d, state.personalRecords?.highestDungeonFloor ?? 0);
}

function makeAllSkillBadge(
  level: number,
  id: string,
  label: string,
  shortLabel: string,
  icon: string,
  color: string,
  perkLabel: string,
  modifiers: ModifierBundle,
  unlockFrameId?: PortraitFrameId,
): HeroBadgeDef {
  return {
    id,
    label,
    shortLabel,
    icon,
    category: 'milestones',
    color,
    requirement: `Reach Level ${level} in all ${ALL_SKILL_IDS.length} skills`,
    perkLabel,
    modifiers,
    unlockFrameId,
    isSkillMilestone: true,
    milestoneLevel: level,
    check: (s) => countSkillsAtLeast(s, ALL_SKILL_IDS, level) >= ALL_SKILL_IDS.length,
    progress: (s) => ({
      current: countSkillsAtLeast(s, ALL_SKILL_IDS, level),
      target: ALL_SKILL_IDS.length,
      detail: lowestSkillDetail(s, ALL_SKILL_IDS, level),
    }),
  };
}

function makeCategorySkillBadge(
  id: string,
  label: string,
  shortLabel: string,
  icon: string,
  color: string,
  categoryLabel: string,
  skillIds: SkillId[],
  level: number,
  perkLabel: string,
  modifiers: ModifierBundle,
): HeroBadgeDef {
  return {
    id,
    label,
    shortLabel,
    icon,
    category: 'milestones',
    color,
    requirement: `Reach Level ${level} in all ${skillIds.length} ${categoryLabel} skills`,
    perkLabel,
    modifiers,
    isSkillMilestone: true,
    check: (s) => countSkillsAtLeast(s, skillIds, level) >= skillIds.length,
    progress: (s) => ({
      current: countSkillsAtLeast(s, skillIds, level),
      target: skillIds.length,
      detail: lowestSkillDetail(s, skillIds, level),
    }),
  };
}

export const HERO_BADGES: HeroBadgeDef[] = [
  // All-Skills Milestone Ladder (6)
  makeAllSkillBadge(10, 'badge_all_10', 'Initiate Crest', 'All 10', '✦', '#8bc9a3', '+1% Global XP', { globalXpPct: 1 }),
  makeAllSkillBadge(25, 'badge_all_25', 'Warden Seal', 'All 25', '❖', '#6ec4e8', '+1.5% Global XP & +2% Gold', { globalXpPct: 1.5, goldPct: 2 }),
  makeAllSkillBadge(
    50,
    'badge_all_50',
    'Polymath Crown',
    'All 50',
    '♛',
    '#f2c86b',
    '+2% Global XP, +2% Speed & +3% Gold',
    { globalXpPct: 2, intervalReductionPct: 2, goldPct: 3 },
    'gilded',
  ),
  makeAllSkillBadge(75, 'badge_all_75', 'Virtuoso Emblem', 'All 75', '✧', '#c792ff', '+2.5% Global XP, +2% Speed & +3% Drop Rate', {
    globalXpPct: 2.5,
    intervalReductionPct: 2,
    dropRatePct: 3,
  }),
  makeAllSkillBadge(90, 'badge_all_90', 'Ember Paragon', 'All 90', '✴', '#ff944d', '+3% Global XP, +3% Speed & +3% All DMG', {
    globalXpPct: 3,
    intervalReductionPct: 3,
    damagePct: 3,
  }),
  makeAllSkillBadge(
    100,
    'badge_all_100',
    'Omniscient Sovereign',
    'All 100',
    '❂',
    '#7cf6ff',
    '+4% Global XP, +3% Speed, +4% All DMG & +4% Drop Rate',
    { globalXpPct: 4, intervalReductionPct: 3, damagePct: 4, dropRatePct: 4 },
    'astral_sovereign',
  ),

  // Category Skill Milestones (6)
  makeCategorySkillBadge(
    'badge_combat_50',
    'Steel Vanguard',
    'Cbt 50',
    '⚔',
    '#e88b78',
    'Combat',
    COMBAT_SKILL_IDS,
    50,
    '+2% All DMG',
    { damagePct: 2 },
  ),
  makeCategorySkillBadge(
    'badge_combat_100',
    'Grand Champion',
    'Cbt 100',
    '🛡',
    '#ff6666',
    'Combat',
    COMBAT_SKILL_IDS,
    100,
    '+3% All DMG & +2% DR',
    { damagePct: 3, damageReductionPct: 2 },
  ),
  makeCategorySkillBadge(
    'badge_gathering_50',
    'Wilds Steward',
    'Gath 50',
    '❧',
    '#7fd69c',
    'Gathering',
    GATHERING_SKILL_IDS,
    50,
    '+2% Double Loot',
    { doublingPct: 2 },
  ),
  makeCategorySkillBadge(
    'badge_gathering_100',
    'Harvest Sovereign',
    'Gath 100',
    '❀',
    '#5ce6b4',
    'Gathering',
    GATHERING_SKILL_IDS,
    100,
    '+3% Double Loot & +2% Speed',
    { doublingPct: 3, intervalReductionPct: 2 },
  ),
  makeCategorySkillBadge(
    'badge_artisan_50',
    'Guild Journeyman',
    'Art 50',
    '⚒',
    '#f0bc68',
    'Artisan',
    ARTISAN_SKILL_IDS,
    50,
    '+2% Masterwork',
    {
      skillMasterworkPct: { firemaking: 2, smithing: 2, cooking: 2, fletching: 2, crafting: 2, alchemy: 2, salvaging: 2 },
    },
  ),
  makeCategorySkillBadge(
    'badge_artisan_100',
    'Grand Artificer',
    'Art 100',
    '◈',
    '#ffd670',
    'Artisan',
    ARTISAN_SKILL_IDS,
    100,
    '+4% Masterwork & +2% Speed',
    {
      intervalReductionPct: 2,
      skillMasterworkPct: { firemaking: 4, smithing: 4, cooking: 4, fletching: 4, crafting: 4, alchemy: 4, salvaging: 4 },
    },
  ),

  // Prestige & Gameplay Badges (14 cosmetic badges + frame unlocks)
  {
    id: 'badge_boss_slayer',
    label: 'Boss Breaker',
    shortLabel: '6 Bosses',
    icon: '☠',
    category: 'combat',
    color: '#ff9966',
    requirement: 'Defeat 6 distinct World Bosses',
    check: (s) => distinctBossKills(s) >= 6,
    progress: (s) => ({ current: distinctBossKills(s), target: 6 }),
  },
  {
    id: 'badge_pinnacle_crown',
    label: 'Sovereign Bane',
    shortLabel: 'Pinnacle',
    icon: '♚',
    category: 'combat',
    color: '#ff6e9c',
    requirement: 'Defeat any Pinnacle Sovereign Boss',
    unlockFrameId: 'crimson_crown',
    check: (s) => hasAnyPinnacleKill(s),
  },
  {
    id: 'badge_boss_rush',
    label: 'Gauntlet Victor',
    shortLabel: 'Rush',
    icon: '⚡',
    category: 'combat',
    color: '#ffd066',
    requirement: 'Complete a Boss Rush Gauntlet run',
    unlockFrameId: 'gauntlet_sovereign',
    check: (s) => hasBossRushClear(s),
  },
  {
    id: 'badge_zone_gauntlet',
    label: 'Zone Gauntlet Victor',
    shortLabel: 'ZB8',
    icon: '👑',
    category: 'combat',
    color: '#6ceaa3',
    requirement: 'Clear all 8 Zone Bosses in the Zone Boss Gauntlet',
    unlockFrameId: 'gauntlet_warden',
    check: (s) => Boolean(s.personalRecords?.bossRushZoneBestMs),
  },
  {
    id: 'badge_tower_gold',
    label: 'Tower Champion',
    shortLabel: 'TwrG',
    icon: '🏛️',
    category: 'combat',
    color: '#7cf6ff',
    requirement: 'Achieve a Gold clear in the Weekly Tower of Trials',
    check: (s) => (s.weeklyTrial?.totalGoldClears ?? 0) >= 1,
  },
  {
    id: 'badge_dungeon_50',
    label: 'Spire Delver',
    shortLabel: 'F50',
    icon: '♜',
    category: 'combat',
    color: '#b08aff',
    requirement: 'Reach Floor 50 in any Endless Dungeon',
    check: (s) => bestDungeonFloor(s) >= 50,
    progress: (s) => ({ current: Math.min(50, bestDungeonFloor(s)), target: 50 }),
  },
  {
    id: 'badge_rebirth_1',
    label: 'First Ember',
    shortLabel: 'R1',
    icon: '♨',
    category: 'rebirth',
    color: '#ff9c5e',
    requirement: 'Complete Rebirth 1',
    check: (s) => (s.rebirthCount ?? 0) >= 1,
    progress: (s) => ({ current: Math.min(1, s.rebirthCount ?? 0), target: 1 }),
  },
  {
    id: 'badge_rebirth_5',
    label: 'Eternal Flame',
    shortLabel: 'R5',
    icon: '∞',
    category: 'rebirth',
    color: '#7cf6ff',
    requirement: 'Complete Rebirth 5',
    unlockFrameId: 'eternal',
    check: (s) => (s.rebirthCount ?? 0) >= 5,
    progress: (s) => ({ current: Math.min(5, s.rebirthCount ?? 0), target: 5 }),
  },
  {
    id: 'badge_rebirth_10',
    label: 'Undying Phoenix',
    shortLabel: 'R10',
    icon: '✺',
    category: 'rebirth',
    color: '#ffd978',
    requirement: 'Complete Rebirth 10',
    check: (s) => (s.rebirthCount ?? 0) >= 10,
    progress: (s) => ({ current: Math.min(10, s.rebirthCount ?? 0), target: 10 }),
  },
  {
    id: 'badge_pets_10',
    label: 'Pack Leader',
    shortLabel: '10 Pets',
    icon: '🐾',
    category: 'collection',
    color: '#7fe0b6',
    requirement: 'Collect 10 Wild or Hatched Pets',
    check: (s) => (s.ownedPets?.length ?? 0) >= 10,
    progress: (s) => ({ current: Math.min(10, s.ownedPets?.length ?? 0), target: 10 }),
  },
  {
    id: 'badge_egg_hatcher',
    label: 'Hatchery Keeper',
    shortLabel: '10 Eggs',
    icon: '🥚',
    category: 'collection',
    color: '#f5cb78',
    requirement: 'Hatch 10 Mystery Pet Eggs',
    check: (s) => (s.totalEggsHatched ?? 0) >= 10,
    progress: (s) => ({ current: Math.min(10, s.totalEggsHatched ?? 0), target: 10 }),
  },
  {
    id: 'badge_collection_150',
    label: 'Archivist Seal',
    shortLabel: '150 Log',
    icon: '📜',
    category: 'collection',
    color: '#c9a6ff',
    requirement: 'Discover 150 Collection Log items',
    check: (s) => (s.discoveredItems?.length ?? 0) >= 150,
    progress: (s) => ({ current: Math.min(150, s.discoveredItems?.length ?? 0), target: 150 }),
  },
  {
    id: 'badge_emberforged_25',
    label: 'Ember Hunter',
    shortLabel: '25 EF',
    icon: '✨',
    category: 'collection',
    color: '#ffc65c',
    requirement: 'Find 25 Emberforged items',
    check: (s) => (s.shinyFound ?? 0) >= 25,
    progress: (s) => ({ current: Math.min(25, s.shinyFound ?? 0), target: 25 }),
  },
  {
    id: 'badge_tycoon_100m',
    label: 'Guild Vault',
    shortLabel: '100M g',
    icon: '◆',
    category: 'collection',
    color: '#f5d276',
    requirement: 'Amass 100,000,000 lifetime Gold earned',
    check: (s) => Math.max(s.totalGoldEarned ?? 0, s.gold ?? 0) >= 100_000_000,
    progress: (s) => ({
      current: Math.min(100_000_000, Math.floor(Math.max(s.totalGoldEarned ?? 0, s.gold ?? 0))),
      target: 100_000_000,
    }),
  },
  {
    id: 'badge_ironman',
    label: 'Iron Oath',
    shortLabel: 'Ironman',
    icon: '⛨',
    category: 'modes',
    color: '#a8b8d0',
    requirement: 'Play on Ironman Mode',
    check: (s) => s.gameMode === 'ironman',
  },
  {
    id: 'badge_hardcore',
    label: 'One-Life Legend',
    shortLabel: 'HC 50',
    icon: '♥',
    category: 'modes',
    color: '#ff6e7c',
    requirement: 'Reach Combat Lv 50 alive on Hardcore Mode',
    check: (s) => s.gameMode === 'hardcore' && !s.hardcoreFallen && (s.metaCombatLevel ?? 3) >= 50,
  },

  // Exclusive Secret-Code Prestige Badges (hidden until unlocked; cosmetic only)
  {
    id: 'badge_excl_architect',
    label: 'Keep Architect',
    shortLabel: 'Architect',
    icon: '❖',
    category: 'exclusive',
    color: '#ffd76b',
    requirement: 'Exclusive Redeem Code',
    unlockFrameId: 'architect_ember',
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_architect')),
  },
  {
    id: 'badge_excl_nethic_lord',
    label: 'Lord of the Nethics',
    shortLabel: 'Nethic',
    icon: '♛',
    category: 'exclusive',
    color: '#d28cff',
    requirement: 'Exclusive Redeem Code',
    unlockFrameId: 'nethic_crown',
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_nethic_lord')),
  },
  {
    id: 'badge_excl_vanguard',
    label: 'Ember Vanguard',
    shortLabel: 'Vanguard',
    icon: '⚔',
    category: 'exclusive',
    color: '#ff8b6b',
    requirement: 'Exclusive Redeem Code',
    unlockFrameId: 'vanguard_crest',
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_vanguard')),
  },
  {
    id: 'badge_excl_founder',
    label: 'Beta Founder',
    shortLabel: 'Founder',
    icon: '✦',
    category: 'exclusive',
    color: '#7cf6ff',
    requirement: 'Exclusive Redeem Code',
    unlockFrameId: 'founder_halo',
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_founder')),
  },
  {
    id: 'badge_excl_patron',
    label: 'Sovereign Patron',
    shortLabel: 'Patron',
    icon: '◈',
    category: 'exclusive',
    color: '#f5cf78',
    requirement: 'Exclusive Redeem Code',
    unlockFrameId: 'patron_gilt',
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_patron')),
  },
  {
    id: 'badge_excl_herald',
    label: 'Herald of Embers',
    shortLabel: 'Herald',
    icon: '✴',
    category: 'exclusive',
    color: '#ff8cd4',
    requirement: 'Exclusive Redeem Code',
    unlockFrameId: 'herald_radiance',
    exclusive: true,
    shimmer: true,
    check: (s) => Boolean(s.unlockedExclusiveIds?.includes('excl_herald')),
  },
];

export const PUBLIC_HERO_BADGES: HeroBadgeDef[] = HERO_BADGES.filter((b) => !b.exclusive);

export const HERO_BADGES_BY_ID: Record<string, HeroBadgeDef> = Object.fromEntries(
  HERO_BADGES.map((b) => [b.id, b]),
);

export const BADGE_CATEGORIES: Array<{ id: 'all' | BadgeCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'milestones', label: 'Skill Milestones' },
  { id: 'combat', label: 'Combat' },
  { id: 'rebirth', label: 'Rebirth' },
  { id: 'collection', label: 'Collection' },
  { id: 'modes', label: 'Modes' },
  { id: 'exclusive', label: 'Exclusive' },
];

export function isBadgeUnlocked(state: GameState, badge: HeroBadgeDef): boolean {
  if (badge.isSkillMilestone && state.notifiedBadgeIds?.includes(badge.id)) {
    return true;
  }
  try {
    return badge.check(state);
  } catch {
    return false;
  }
}

export function getUnlockedBadges(state: GameState): HeroBadgeDef[] {
  return HERO_BADGES.filter((b) => isBadgeUnlocked(state, b));
}

export function getUnlockedPublicBadges(state: GameState): HeroBadgeDef[] {
  return PUBLIC_HERO_BADGES.filter((b) => isBadgeUnlocked(state, b));
}

export function getVisibleBadges(state: GameState): HeroBadgeDef[] {
  return HERO_BADGES.filter((b) => !b.exclusive || isBadgeUnlocked(state, b));
}

export function getVisiblePortraitFrames(state: GameState | null | undefined): PortraitFrameDef[] {
  return PORTRAIT_FRAMES.filter((f) => !f.exclusive || isPortraitFrameUnlocked(state, f.id));
}

export function getPinnedBadges(state: GameState): HeroBadgeDef[] {
  const ids = Array.isArray(state.pinnedBadgeIds) ? state.pinnedBadgeIds : [];
  const out: HeroBadgeDef[] = [];
  for (const id of ids) {
    if (out.length >= 3) break;
    const def = HERO_BADGES_BY_ID[id];
    if (def && isBadgeUnlocked(state, def) && !out.some((b) => b.id === id)) {
      out.push(def);
    }
  }
  return out;
}

export function getPinnedBadgesFromIds(ids: string[] | undefined): HeroBadgeDef[] {
  if (!Array.isArray(ids)) return [];
  const out: HeroBadgeDef[] = [];
  for (const id of ids) {
    if (out.length >= 3) break;
    const def = HERO_BADGES_BY_ID[id];
    if (def && !out.some((b) => b.id === id)) out.push(def);
  }
  return out;
}

export function detectNewBadgeUnlocks(state: GameState): HeroBadgeDef[] {
  const notified = new Set(state.notifiedBadgeIds ?? []);
  const unseen = new Set(state.unseenBadgeIds ?? []);
  const newlyUnlocked: HeroBadgeDef[] = [];
  for (const b of PUBLIC_HERO_BADGES) {
    if (isBadgeUnlocked(state, b) && !notified.has(b.id)) {
      notified.add(b.id);
      unseen.add(b.id);
      newlyUnlocked.push(b);
    }
  }
  if (newlyUnlocked.length > 0) {
    state.notifiedBadgeIds = Array.from(notified);
    state.unseenBadgeIds = Array.from(unseen);
  }
  return newlyUnlocked;
}

export function isPortraitFrameUnlocked(state: GameState | null | undefined, frameId: PortraitFrameId): boolean {
  const def = PORTRAIT_FRAMES_BY_ID[frameId];
  if (!def) return true;
  if (def.bossId) return hasBossBeenDefeated(state, def.bossId);
  if (!def.badgeId) return true;
  if (!state) return false;
  const badge = HERO_BADGES_BY_ID[def.badgeId];
  return badge ? isBadgeUnlocked(state, badge) : false;
}

export interface SkillMilestoneProgressSummary {
  targetLevel: number;
  metCount: number;
  totalCount: number;
  badge: HeroBadgeDef;
  lowestSkills: Array<{ skillId: SkillId; name: string; level: number }>;
  allCompleted: boolean;
}

export function getNextSkillMilestoneProgress(state: GameState): SkillMilestoneProgressSummary {
  const totalCount = ALL_SKILL_IDS.length;
  for (const lvl of ALL_SKILL_MILESTONE_LEVELS) {
    const badge = HERO_BADGES_BY_ID[`badge_all_${lvl}`]!;
    const metCount = countSkillsAtLeast(state, ALL_SKILL_IDS, lvl);
    if (metCount < totalCount) {
      const lowestSkills = ALL_SKILL_IDS
        .map((skillId) => ({
          skillId,
          name: SKILLS[skillId]?.name ?? skillId,
          level: state.skills[skillId]?.level ?? 1,
        }))
        .filter((s) => s.level < lvl)
        .sort((a, b) => a.level - b.level)
        .slice(0, 5);
      return {
        targetLevel: lvl,
        metCount,
        totalCount,
        badge,
        lowestSkills,
        allCompleted: false,
      };
    }
  }
  return {
    targetLevel: 100,
    metCount: totalCount,
    totalCount,
    badge: HERO_BADGES_BY_ID.badge_all_100!,
    lowestSkills: [],
    allCompleted: true,
  };
}
