import { BEASTCRAFT_SUPPORT_PET_LEVEL } from './beastcraft';
import { isFeatureUnlocked } from './progressionUnlocks';
import { computeCombatLevel } from './xp';
import type { GameState, ViewId } from '../types/game';

export type RoadmapEraId = 'early' | 'mid' | 'ascension';

export interface RoadmapEraDef {
  id: RoadmapEraId;
  title: string;
  subtitle: string;
  accent: string;
}

export interface RoadmapMilestoneDef {
  id: string;
  era: RoadmapEraId;
  title: string;
  requirementLabel: string;
  unlockSummary: string;
  spriteKey: string;
  targetView: ViewId;
  check: (state: GameState) => boolean;
  progressLabel: (state: GameState) => string;
}

export interface RoadmapMilestoneProgress extends RoadmapMilestoneDef {
  done: boolean;
  isNext: boolean;
  currentLabel: string;
}

const PINNACLE_BOSS_IDS = ['wb_malakor', 'wb_nyxara', 'wb_aurelion'];

function totalLevelOf(state: GameState): number {
  return state.metaTotalLevel || Object.values(state.skills).reduce((sum, sk) => sum + (sk?.level ?? 1), 0);
}

function combatLevelOf(state: GameState): number {
  const sk = state.skills;
  return state.metaCombatLevel || computeCombatLevel({
    attack: sk.attack?.level ?? 1,
    defence: sk.defence?.level ?? 1,
    ranged: sk.ranged?.level ?? 1,
    magic: sk.magic?.level ?? 1,
    hitpoints: sk.hitpoints?.level ?? 1,
    prayer: sk.prayer?.level ?? 1,
  });
}

function totalBossKills(state: GameState): number {
  return Object.values(state.bossKills ?? {}).reduce((sum, n) => sum + (n ?? 0), 0);
}

function highestSkillLevel(state: GameState): number {
  return Math.max(1, ...Object.values(state.skills).map((sk) => sk?.level ?? 1));
}

function hasPinnacleKill(state: GameState): boolean {
  const bk = state.bossKills ?? {};
  return PINNACLE_BOSS_IDS.some((id) => (bk[id] ?? 0) > 0);
}

export const ROADMAP_ERAS: RoadmapEraDef[] = [
  {
    id: 'early',
    title: 'Era I — Early Frontier',
    subtitle: 'Core combat, crafting, and side systems opening as your hero grows',
    accent: '#5ce09d',
  },
  {
    id: 'mid',
    title: 'Era II — Mastery & Companions',
    subtitle: 'First boss slays, Beastcraft synergy, support pets, and Lv 100 skill mastery',
    accent: '#f2cc76',
  },
  {
    id: 'ascension',
    title: 'Era III — Ascension & Endgame',
    subtitle: 'Rebirth realms, Echo slots, Overforging, and Pinnacle Sovereign bosses',
    accent: '#c084fc',
  },
];

export const ROADMAP_MILESTONES: RoadmapMilestoneDef[] = [
  // Era I — Early Frontier (6)
  {
    id: 'ms_forge',
    era: 'early',
    title: 'Unlock the Forge',
    requirementLabel: 'Combat Lv 8 or Smithing Lv 5',
    unlockSummary: 'Refine weapons and armor up to +20, empower equipment slots, and awaken ∞ Eternal gear.',
    spriteKey: 'skill_smithing',
    targetView: 'forge',
    check: (s) => isFeatureUnlocked(s, 'forge'),
    progressLabel: (s) => `Combat Lv ${combatLevelOf(s)}/8 · Smithing Lv ${s.skills.smithing?.level ?? 1}/5`,
  },
  {
    id: 'ms_dungeons',
    era: 'early',
    title: 'Endless Dungeons',
    requirementLabel: 'Combat Lv 18',
    unlockSummary: 'Climb infinite scaling dungeon floors for Void Crystals, bonus chests, and personal-best records.',
    spriteKey: 'skill_slayer',
    targetView: 'dungeons',
    check: (s) => isFeatureUnlocked(s, 'dungeons'),
    progressLabel: (s) => `Combat Lv ${combatLevelOf(s)}/18`,
  },
  {
    id: 'ms_bosses',
    era: 'early',
    title: 'World Bosses',
    requirementLabel: 'Combat Lv 28',
    unlockSummary: 'Challenge multi-phase World Bosses with telegraphed specials, boss uniques, and Sovereign Seals.',
    spriteKey: 'boss_morvane',
    targetView: 'bosses',
    check: (s) => isFeatureUnlocked(s, 'bosses'),
    progressLabel: (s) => `Combat Lv ${combatLevelOf(s)}/28`,
  },
  {
    id: 'ms_tavern',
    era: 'early',
    title: 'Tavern Notice Board',
    requirementLabel: 'Total Lv 35',
    unlockSummary: 'Complete rotating daily and weekly bounties for chests, Artisan Threads, and Sovereign Seals.',
    spriteKey: 'item_chest',
    targetView: 'tavern',
    check: (s) => isFeatureUnlocked(s, 'tavern'),
    progressLabel: (s) => `Total Lv ${totalLevelOf(s)}/35`,
  },
  {
    id: 'ms_pets',
    era: 'early',
    title: 'Companion Pets & Eggs',
    requirementLabel: 'Total Lv 40 or find a Pet/Egg',
    unlockSummary: 'Equip active fighting companions, incubate Mystery Pet Eggs, and earn permanent passive buffs.',
    spriteKey: 'pet_ember_fox',
    targetView: 'pets',
    check: (s) => isFeatureUnlocked(s, 'pets'),
    progressLabel: (s) => `Total Lv ${totalLevelOf(s)}/40 · Pets: ${s.ownedPets.length}`,
  },
  {
    id: 'ms_factions',
    era: 'early',
    title: 'Noble Houses',
    requirementLabel: 'Total Lv 50',
    unlockSummary: 'Swear allegiance to a Noble House and fulfill orders for Rebirth-safe reputation perks.',
    spriteKey: 'sys_factions',
    targetView: 'factions',
    check: (s) => isFeatureUnlocked(s, 'factions'),
    progressLabel: (s) => `Total Lv ${totalLevelOf(s)}/50`,
  },

  // Era II — Mastery & Companions (4)
  {
    id: 'ms_beastcraft',
    era: 'mid',
    title: 'Unlock Beastcraft',
    requirementLabel: 'Hunting Lv 20 or Total Lv 150',
    unlockSummary: 'Tame companions, craft Bond Treats, assemble Egg Shards, and run offline Beast Expeditions.',
    spriteKey: 'skill_beastcraft',
    targetView: 'beastcraft',
    check: (s) => isFeatureUnlocked(s, 'beastcraft'),
    progressLabel: (s) => `Hunting Lv ${s.skills.hunting?.level ?? 1}/20 · Total Lv ${totalLevelOf(s)}/150`,
  },
  {
    id: 'ms_first_boss_kill',
    era: 'mid',
    title: 'Slay Your First World Boss',
    requirementLabel: '1+ World Boss Kill',
    unlockSummary: 'Prove your build against a multi-phase World Boss to unlock Sovereign Seal progression.',
    spriteKey: 'boss_kaelith',
    targetView: 'bosses',
    check: (s) => totalBossKills(s) >= 1,
    progressLabel: (s) => `${Math.min(1, totalBossKills(s))}/1 Boss Slain`,
  },
  {
    id: 'ms_support_pet',
    era: 'mid',
    title: 'Support Companion Pet Slot',
    requirementLabel: `Beastcraft Lv ${BEASTCRAFT_SUPPORT_PET_LEVEL} or Rebirth 3`,
    unlockSummary: 'Deploy a second companion pet simultaneously for stacked passives and dual combat procs.',
    spriteKey: 'pet_ember_fox',
    targetView: 'pets',
    check: (s) => (s.skills.beastcraft?.level ?? 1) >= BEASTCRAFT_SUPPORT_PET_LEVEL || (s.rebirthCount ?? 0) >= 3,
    progressLabel: (s) => `Beastcraft Lv ${s.skills.beastcraft?.level ?? 1}/${BEASTCRAFT_SUPPORT_PET_LEVEL} · R${s.rebirthCount ?? 0}/3`,
  },
  {
    id: 'ms_first_master',
    era: 'mid',
    title: 'First Skill Mastery',
    requirementLabel: 'Any Skill Lv 100',
    unlockSummary: 'Unlock your first permanent Lv 100 Master Perk and its matching Master Mantle cloak.',
    spriteKey: 'item_cape',
    targetView: 'stats',
    check: (s) => highestSkillLevel(s) >= 100 || (s.rebirthCount ?? 0) >= 1,
    progressLabel: (s) => `Highest Skill Lv ${highestSkillLevel(s)}/100`,
  },

  // Era III — Ascension & Endgame (5)
  {
    id: 'ms_rebirth_1',
    era: 'ascension',
    title: 'Rebirth 1: Sundered Throne & Echoes',
    requirementLabel: 'Complete Rebirth #1',
    unlockSummary: 'Open Zone 7 (The Sundered Throne), unlock Ascension Talents, and equip Ember Echo slot #1.',
    spriteKey: 'sys_rebirth',
    targetView: 'rebirth',
    check: (s) => (s.rebirthCount ?? 0) >= 1,
    progressLabel: (s) => `Rebirth ${s.rebirthCount ?? 0}/1`,
  },
  {
    id: 'ms_rebirth_2',
    era: 'ascension',
    title: 'Rebirth 2: Overforging +25 & Echo Slot #2',
    requirementLabel: 'Reach Rebirth 2',
    unlockSummary: 'Raise maximum Forge refinement to +25 and slot a second Ember Echo power.',
    spriteKey: 'skill_smithing',
    targetView: 'forge',
    check: (s) => (s.rebirthCount ?? 0) >= 2,
    progressLabel: (s) => `Rebirth ${s.rebirthCount ?? 0}/2`,
  },
  {
    id: 'ms_rebirth_3',
    era: 'ascension',
    title: 'Rebirth 3: Zone 8 Abyssal Crucible',
    requirementLabel: 'Reach Rebirth 3',
    unlockSummary: 'Enter the mythic Abyssal Crucible chasm with towering titans and Celestial relics.',
    spriteKey: 'skill_attack',
    targetView: 'combat',
    check: (s) => (s.rebirthCount ?? 0) >= 3,
    progressLabel: (s) => `Rebirth ${s.rebirthCount ?? 0}/3`,
  },
  {
    id: 'ms_pinnacle_kill',
    era: 'ascension',
    title: 'Defeat a Pinnacle Sovereign',
    requirementLabel: 'Slay Malakor, Nyxara, or Aurelion',
    unlockSummary: 'Conquer an endgame Pinnacle Sovereign for sub-1% Rebirth-safe Pinnacle Ultra-Uniques.',
    spriteKey: 'boss_morvane',
    targetView: 'bosses',
    check: (s) => hasPinnacleKill(s),
    progressLabel: (s) => (hasPinnacleKill(s) ? '1/1 Sovereign Defeated' : '0/1 Sovereign Defeated'),
  },
  {
    id: 'ms_rebirth_10',
    era: 'ascension',
    title: 'Rebirth 10: Sovereign Overforging +30',
    requirementLabel: 'Reach Rebirth 10',
    unlockSummary: 'Unlock maximum +30 Sovereign Overforging and permanent headstart progression.',
    spriteKey: 'sys_rebirth',
    targetView: 'rebirth',
    check: (s) => (s.rebirthCount ?? 0) >= 10,
    progressLabel: (s) => `Rebirth ${s.rebirthCount ?? 0}/10`,
  },
];

export function getRoadmapProgress(state: GameState): {
  completedCount: number;
  totalCount: number;
  nextMilestone: RoadmapMilestoneProgress | null;
  items: RoadmapMilestoneProgress[];
} {
  let nextAssigned = false;
  let completedCount = 0;
  let nextMilestone: RoadmapMilestoneProgress | null = null;

  const items: RoadmapMilestoneProgress[] = ROADMAP_MILESTONES.map((def) => {
    const done = def.check(state);
    if (done) completedCount += 1;
    const isNext = !done && !nextAssigned;
    if (isNext) nextAssigned = true;
    const entry: RoadmapMilestoneProgress = {
      ...def,
      done,
      isNext,
      currentLabel: done ? 'Completed' : def.progressLabel(state),
    };
    if (isNext) nextMilestone = entry;
    return entry;
  });

  return {
    completedCount,
    totalCount: ROADMAP_MILESTONES.length,
    nextMilestone,
    items,
  };
}
