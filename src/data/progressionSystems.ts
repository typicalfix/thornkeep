import type { GameState } from '../types/game';

// ============ BESTIARY KILL-COUNT MILESTONES ============
export interface BestiaryBonusInfo {
  kills: number;
  tier: 0 | 1 | 2 | 3;
  thresholds: [number, number, number];
  nextTarget: number | null;
  dmgMult: number;
  goldMult: number;
  dropMult: number;
  loreUnlocked: boolean;
  summaryLabel: string;
}

export const MONSTER_BESTIARY_THRESHOLDS: [number, number, number] = [100, 500, 2500];
export const BOSS_BESTIARY_THRESHOLDS: [number, number, number] = [10, 50, 150];

const SPECIFIC_BESTIARY_LORE: Record<string, string> = {
  dire_wolf: 'Pack hunters warped by ashfall; their silver pelts carry the chill of Thornkeep winters.',
  goblin_raider: 'Scrap-armed scavengers who ambush timber caravans along the Whispering Woods trail.',
  plague_toad: 'Swollen marsh dwellers whose croaks sour moonleaf blooms within a hundred paces.',
  forest_troll: 'Bark-skinned brutes that sleep beneath mossy boulders and heal faster than iron can bite.',
  skeleton_warrior: 'Oath-bound sentries still marching the fallen garrison routes of the Ashen Crypts.',
  crypt_wraith: 'Whispering lanterns of unbound regret drawn to the warmth of living embers.',
  gargoyle_sentinel: 'Carved limestone guardians whose cracked wings groan whenever grave robbers step near.',
  shadow_assassin: 'Silent blades hired by forgotten kings; only the glint of steel gives away their perch.',
  cinder_hound: 'Ember-jawed beasts forged in the kennels beneath the Scorched Citadel.',
  blood_knight: 'Fallen paladins who traded mercy for immortal crimson fury inside the molten keep.',
  magma_golem: 'Living furnace constructs packed with screaming slag and ancient iron runes.',
  abyssal_naga: 'Scaled coil-archers lurking in boiling magma aqueducts below the Citadel foundations.',
  bone_dragon: 'Winged ossuaries bound together by draconic frost and restless necromancy.',
  lich_lord: 'Keepers of the frozen phylacteries who trade centuries of memory for a single spell.',
  dread_wyvern: 'Razor-tailed cliff hunters whose screech echoes down every cavern of Drake Ridge.',
  void_stalker: 'Silent rift predators that flicker between moments before unleashing a volley of shards.',
  astral_golem: 'Star-cut monoliths awakened whenever mortals pierce the veil of the Shattered Void.',
  void_behemoth: 'Colossal gravity-warped titans dragging shattered moons behind their footsteps.',
  zb_thornmaw: 'Ancient root-warden twisted by ember blight; every briar in the Woods answers its roar.',
  zb_ossian: 'First grave-captain of Thornkeep, awakened from a century of iron-sealed slumber.',
  zb_ignis_warden: 'The Citadel’s last furnace-sentinel, sworn never to let a living flame depart.',
  zb_glacius: 'Crowned sovereign of the rime peaks whose breath crystallizes steel mid-swing.',
  zb_nullarch: 'Architect of a broken star-gate, peering endlessly through the seams of reality.',
  zb_seraphiel: 'Gilded choir-blade tasked with testing every pilgrim who nears the Celestial Sanctum.',
  zb_eclipse_regent: 'Usurper who wears the darkened sun upon a crown of cracked obsidian.',
  zb_crucible_tyrant: 'Undefeated colossus forged inside the deepest furnace beneath the Sundered Throne.',
  wb_kaelith: 'Matriarch of rot and spore; her breath paints thriving woods in bruised violet.',
  wb_vorgath: 'A mountain of scarred hides and volcanic teeth awakened by the thunder of warhorns.',
  wb_morvane: 'Dread necromancer who binds entire regiments of fallen knights to her cold banner.',
  wb_serath: 'Tempest-born matriarch commanding gale winds from the highest shattered spires.',
  wb_azhurak: 'Herald of the rift whose sigils unmake walls, shields, and prayers alike.',
  wb_solarys: 'Radiant avatar whose brilliance blinds mortals and chars armor to golden glass.',
  wb_kaelor: 'Warlord of the crimson siege, bearing a greatsword quenched in seven fallen crowns.',
  wb_veyla: 'Sovereign of the storm-rift whose arrows strike like lightning across the horizon.',
  wb_thalor: 'Astral sage weaving falling constellations into inescapable arcs of starfire.',
  wb_malakor: 'World-devouring wyrm coiled beneath the caldera, waiting for the embers to dim.',
  wb_nyxara: 'Mistress of midnight eclipses whose twin shadows strike before the light dies.',
  wb_aurelion: 'Final arbiter of the Age of Embers, testing whether any hero deserves the crown.',
};

const ZONE_BESTIARY_LORE: Record<string, string> = {
  zone_woods: 'A stubborn survivor of the Whispering Woods, hardened by ember-touched timber and wild hunts.',
  zone_crypts: 'Restless remnants guarding buried oaths inside the chill vaults beneath Thornkeep.',
  zone_citadel: 'Tempered in volcanic ash and endless war beneath the iron banners of the Citadel.',
  zone_drake_ridge: 'Hardy apex prey adapted to razor winds, frozen bone-fields, and dragonfire.',
  zone_void: 'Warped by fractured starlight along the perilous edge of the Shattered Void.',
  zone_sanctum: 'Sworn sentinel walking the silent, luminous halls of the Celestial Sanctum.',
  zone_sundered_throne: 'Corrupted champion sworn to the fallen dynasty of the Sundered Throne.',
  zone_abyssal_crucible: 'Born inside the deepest crucible where mythics are hammered from dying stars.',
};

export function getMonsterBestiaryLore(monsterId: string, zoneId?: string, isBoss = false): string {
  if (SPECIFIC_BESTIARY_LORE[monsterId]) return SPECIFIC_BESTIARY_LORE[monsterId];
  if (zoneId && ZONE_BESTIARY_LORE[zoneId]) return ZONE_BESTIARY_LORE[zoneId];
  return isBoss
    ? 'A sovereign legend etched into Thornkeep’s oldest war-chronicles.'
    : 'A fierce denizen of the frontier recorded by Thornkeep’s bounty trackers.';
}

export function getBestiaryBonuses(
  state: GameState,
  monsterId: string,
  isBoss = false,
  bossId?: string,
): BestiaryBonusInfo {
  const thresholds = isBoss ? BOSS_BESTIARY_THRESHOLDS : MONSTER_BESTIARY_THRESHOLDS;
  const kills = isBoss
    ? Math.max(state.bossKills?.[bossId ?? monsterId] ?? 0, state.monsterKills?.[monsterId] ?? 0)
    : state.monsterKills?.[monsterId] ?? 0;

  let tier: 0 | 1 | 2 | 3 = 0;
  if (kills >= thresholds[2]) tier = 3;
  else if (kills >= thresholds[1]) tier = 2;
  else if (kills >= thresholds[0]) tier = 1;

  const dmgMult = tier === 3 ? 1.05 : tier === 2 ? 1.035 : tier === 1 ? 1.02 : 1;
  const goldMult = tier === 3 ? 1.12 : tier === 2 ? 1.08 : tier === 1 ? 1.04 : 1;
  const dropMult = tier === 3 ? 1.1 : tier === 2 ? 1.06 : tier === 1 ? 1.03 : 1;
  const nextTarget = tier === 0 ? thresholds[0] : tier === 1 ? thresholds[1] : tier === 2 ? thresholds[2] : null;
  const loreUnlocked = tier >= 1;

  const parts: string[] = [];
  if (tier >= 1) {
    parts.push(`+${Math.round((dmgMult - 1) * 1000) / 10}% DMG`);
    parts.push(`+${Math.round((dropMult - 1) * 100)}% Drop`);
    parts.push(`+${Math.round((goldMult - 1) * 100)}% Gold`);
  }

  return {
    kills,
    tier,
    thresholds,
    nextTarget,
    dmgMult,
    goldMult,
    dropMult,
    loreUnlocked,
    summaryLabel:
      parts.length > 0
        ? parts.join(' · ')
        : `Next: ${thresholds[0].toLocaleString()} kills (+2% DMG, +3% Drop & Lore)`,
  };
}

// ============ PET BOND RANKS (Lv 1–10) ============
export const PET_BOND_THRESHOLDS = [0, 120, 350, 750, 1400, 2400, 3900, 6000, 9000, 13000] as const;

export interface PetBondInfo {
  rank: number;
  maxRank: number;
  xp: number;
  currFloorXp: number;
  nextXp: number | null;
  pct: number;
  bonusMult: number;
  bonusPctLabel: string;
}

export function getPetBondInfo(rawXp = 0): PetBondInfo {
  const xp = Math.max(0, Math.floor(rawXp));
  let rank = 1;
  for (let i = 1; i < PET_BOND_THRESHOLDS.length; i++) {
    if (xp >= PET_BOND_THRESHOLDS[i]) rank = i + 1;
    else break;
  }
  const maxRank = PET_BOND_THRESHOLDS.length;
  const currFloorXp = PET_BOND_THRESHOLDS[rank - 1];
  const nextXp = rank < maxRank ? PET_BOND_THRESHOLDS[rank] : null;
  const pct = nextXp !== null
    ? Math.max(0, Math.min(100, ((xp - currFloorXp) / Math.max(1, nextXp - currFloorXp)) * 100))
    : 100;
  const bonusPct = (rank - 1) * 5;
  return {
    rank,
    maxRank,
    xp,
    currFloorXp,
    nextXp,
    pct,
    bonusMult: 1 + bonusPct / 100,
    bonusPctLabel: `+${bonusPct}% Power`,
  };
}

export type CompanionSkillKind = 'strike' | 'hex' | 'mend' | 'aegis';

export interface CompanionSkillInfo {
  label: string;
  short: string;
  color: string;
  description: string;
}

export const COMPANION_SKILL_INFO: Record<CompanionSkillKind, CompanionSkillInfo> = {
  strike: {
    label: 'Strike',
    short: 'Direct Damage',
    color: '#f2cc76',
    description: 'Deals direct companion damage to the enemy (reduced by enemy DR).',
  },
  hex: {
    label: 'Hex',
    short: 'Armor-Piercing',
    color: '#c4a4fa',
    description: 'Deals armor-piercing damage that completely ignores enemy Damage Reduction.',
  },
  mend: {
    label: 'Mend',
    short: 'Direct Heal',
    color: '#5ce09d',
    description: 'Restores your HP directly during combat.',
  },
  aegis: {
    label: 'Aegis',
    short: 'Heal + 20% Ward',
    color: '#7cc2f5',
    description: 'Restores your HP and raises a ward that reduces the enemy’s next hit by 20%.',
  },
};

export function getCompanionSkillPower(
  state: GameState,
  pet: { id: string; companionSkillPower: number },
): number {
  const scale = 1 + (state.metaCombatLevel ?? 3) * 0.02 + Math.min(2.5, (state.rebirthCount ?? 0) * 0.15);
  const bondMult = getPetBondInfo(state.petBondXp?.[pet.id] ?? 0).bonusMult;
  const awakenedMult = state.awakenedPets?.includes(pet.id) ? 1.3 : 1;
  const bcMasterMult = (state.skills?.beastcraft?.level ?? 1) >= 100 ? 1.25 : 1;
  return Math.max(1, Math.floor(pet.companionSkillPower * scale * bondMult * awakenedMult * bcMasterMult));
}

export function formatCompanionSkillEffect(
  kind: CompanionSkillKind,
  power: number,
  intervalMs: number,
): string {
  const sec = (intervalMs / 1000).toFixed(1);
  if (kind === 'strike') return `Deals ~${power} dmg every ${sec}s`;
  if (kind === 'hex') return `Deals ${power} armor-piercing dmg every ${sec}s (ignores DR)`;
  if (kind === 'mend') return `Heals +${power} HP every ${sec}s`;
  return `Heals +${power} HP & -20% next enemy hit every ${sec}s`;
}

// ============ ENDLESS SPIRE FLOOR AFFIXES (F20+) ============
export interface SpireAffixDef {
  id: 'spire_vampiric' | 'spire_gilded' | 'spire_ember' | 'spire_fortified' | 'spire_twin';
  name: string;
  description: string;
  badgeLabel: string;
  color: string;
  enemyHpMult: number;
  enemyHitMult: number;
  enemyDrBonus: number;
  enemyLifestealPct: number;
  goldMult: number;
  xpMult: number;
  dropMult: number;
  shinyMonsterMult: number;
  bonusStoneOnF5: number;
  bonusCrystalOnF5: number;
}

export const SPIRE_AFFIXES: SpireAffixDef[] = [
  {
    id: 'spire_vampiric',
    name: 'Vampiric',
    description: 'Foes siphon 12% of damage dealt as HP, but grant +20% XP & bonus Refinement Stones every 5 floors.',
    badgeLabel: 'Vampiric · +20% XP',
    color: '#e84b7a',
    enemyHpMult: 1.0,
    enemyHitMult: 1.1,
    enemyDrBonus: 0,
    enemyLifestealPct: 12,
    goldMult: 1.0,
    xpMult: 1.2,
    dropMult: 1.1,
    shinyMonsterMult: 1.0,
    bonusStoneOnF5: 2,
    bonusCrystalOnF5: 0,
  },
  {
    id: 'spire_gilded',
    name: 'Gilded Vault',
    description: 'Treasured floors grant +45% Gold, +20% Drop Rate, and extra Refinement Stones every 5 floors.',
    badgeLabel: 'Gilded · +45% Gold',
    color: '#f2cc76',
    enemyHpMult: 1.12,
    enemyHitMult: 1.0,
    enemyDrBonus: 0,
    enemyLifestealPct: 0,
    goldMult: 1.45,
    xpMult: 1.0,
    dropMult: 1.2,
    shinyMonsterMult: 1.1,
    bonusStoneOnF5: 2,
    bonusCrystalOnF5: 0,
  },
  {
    id: 'spire_ember',
    name: 'Ember-Touched',
    description: 'Double Emberborn spawn rate on these floors, with +25% XP & bonus Void Crystal every 5 floors.',
    badgeLabel: 'Ember · 2× Emberborn',
    color: '#ff9b54',
    enemyHpMult: 1.15,
    enemyHitMult: 1.1,
    enemyDrBonus: 0,
    enemyLifestealPct: 0,
    goldMult: 1.15,
    xpMult: 1.25,
    dropMult: 1.15,
    shinyMonsterMult: 2.0,
    bonusStoneOnF5: 1,
    bonusCrystalOnF5: 1,
  },
  {
    id: 'spire_fortified',
    name: 'Fortified Bastion',
    description: 'Hardened foes gain +10% DR & +20% HP, dropping +30% loot and bonus Refinement Stones & Void Crystals.',
    badgeLabel: 'Fortified · +30% Drop',
    color: '#7cc2f5',
    enemyHpMult: 1.2,
    enemyHitMult: 1.0,
    enemyDrBonus: 10,
    enemyLifestealPct: 0,
    goldMult: 1.2,
    xpMult: 1.15,
    dropMult: 1.3,
    shinyMonsterMult: 1.0,
    bonusStoneOnF5: 2,
    bonusCrystalOnF5: 1,
  },
  {
    id: 'spire_twin',
    name: 'Twin Surge',
    description: 'Relentless foes strike harder (+18% Hit, +15% HP) for massive rewards (+35% XP, +30% Gold & bonus Void Crystal).',
    badgeLabel: 'Twin Surge · +35% XP',
    color: '#c4a4fa',
    enemyHpMult: 1.15,
    enemyHitMult: 1.18,
    enemyDrBonus: 0,
    enemyLifestealPct: 0,
    goldMult: 1.3,
    xpMult: 1.35,
    dropMult: 1.25,
    shinyMonsterMult: 1.25,
    bonusStoneOnF5: 1,
    bonusCrystalOnF5: 2,
  },
];

const DUNGEON_AFFIX_OFFSET: Record<string, number> = {
  dg_woods: 0,
  dg_echoes: 1,
  dg_bastion: 2,
  dg_drake_ridge: 3,
  dg_abyss: 4,
  dg_sanctum: 2,
  dg_sundered_throne: 6,
  dg_abyssal_crucible: 7,
};

export function getDungeonFloorAffix(dungeonId: string | undefined, floor: number | undefined): SpireAffixDef | null {
  if (!dungeonId || !floor || floor < 20) return null;
  const offset = DUNGEON_AFFIX_OFFSET[dungeonId] ?? 0;
  const idx = (offset + Math.floor(floor / 10)) % SPIRE_AFFIXES.length;
  return SPIRE_AFFIXES[idx] ?? SPIRE_AFFIXES[0];
}
