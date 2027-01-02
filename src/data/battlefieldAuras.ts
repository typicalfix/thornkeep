import type { BattlefieldAuraId, GameState } from '../types/game';

export interface BattlefieldAuraDef {
  id: BattlefieldAuraId;
  label: string;
  color: string;
  secondaryColor: string;
  ringHex: number;
  orbHexA: number;
  orbHexB: number;
  requirement: string;
  check: (state: GameState) => boolean;
}

export const BATTLEFIELD_AURAS: BattlefieldAuraDef[] = [
  {
    id: 'none',
    label: 'None',
    color: '#9ba5b8',
    secondaryColor: '#9ba5b8',
    ringHex: 0xffffff,
    orbHexA: 0xffffff,
    orbHexB: 0xffffff,
    requirement: 'Always available',
    check: () => true,
  },
  {
    id: 'ember_halo',
    label: 'Ember Halo',
    color: '#ff9340',
    secondaryColor: '#ffe07d',
    ringHex: 0xff8a30,
    orbHexA: 0xff9340,
    orbHexB: 0xffe07d,
    requirement: 'Reach Total Lv 200 or Rebirth 1+',
    check: (s) => (s.metaTotalLevel ?? 0) >= 200 || (s.rebirthCount ?? 0) >= 1,
  },
  {
    id: 'frost_mist',
    label: 'Frost Mist',
    color: '#7cf6ff',
    secondaryColor: '#d6fbff',
    ringHex: 0x62e5ff,
    orbHexA: 0x7cf6ff,
    orbHexB: 0xe6fcff,
    requirement: 'Endless Dungeon Floor 20+ or defeat Glacius',
    check: (s) =>
      (s.personalRecords?.highestDungeonFloor ?? 0) >= 20 ||
      (s.monsterKills?.zb_glacius ?? 0) >= 1,
  },
  {
    id: 'void_crackles',
    label: 'Void Crackles',
    color: '#b88aff',
    secondaryColor: '#ff7ee2',
    ringHex: 0xa66eff,
    orbHexA: 0xb88aff,
    orbHexB: 0xff7ee2,
    requirement: 'Rebirth 1+ or defeat Azhurak / Nullarch',
    check: (s) =>
      (s.rebirthCount ?? 0) >= 1 ||
      (s.bossKills?.wb_azhurak ?? 0) >= 1 ||
      (s.monsterKills?.zb_nullarch ?? 0) >= 1,
  },
  {
    id: 'solar_crown',
    label: 'Solar Crown',
    color: '#ffd56b',
    secondaryColor: '#fff6c4',
    ringHex: 0xffcc44,
    orbHexA: 0xffd56b,
    orbHexB: 0xfff6c4,
    requirement: 'Reach Lv 100 in any Skill or defeat Solarys',
    check: (s) =>
      Object.values(s.skills ?? {}).some((sk) => (sk?.level ?? 1) >= 100) ||
      (s.bossKills?.wb_solarys ?? 0) >= 1,
  },
  {
    id: 'astral_orbit',
    label: 'Astral Orbit',
    color: '#6ceaa3',
    secondaryColor: '#7cf6ff',
    ringHex: 0x52e098,
    orbHexA: 0x6ceaa3,
    orbHexB: 0x7cf6ff,
    requirement: 'Clear any Boss Gauntlet or Weekly Tower Gold',
    check: (s) =>
      Boolean(s.personalRecords?.bossRushZoneBestMs) ||
      Boolean(s.personalRecords?.bossRushStandardBestMs) ||
      Boolean(s.personalRecords?.bossRushApexBestMs) ||
      (s.weeklyTrial?.totalGoldClears ?? 0) >= 1,
  },
  {
    id: 'bloodmoon_veil',
    label: 'Bloodmoon Veil',
    color: '#ff5a72',
    secondaryColor: '#ffb3bd',
    ringHex: 0xe63b5a,
    orbHexA: 0xff5a72,
    orbHexB: 0xffb3bd,
    requirement: 'Slay 1,000+ monsters or 10+ World Bosses',
    check: (s) =>
      (s.totalKills ?? 0) >= 1000 ||
      Object.values(s.bossKills ?? {}).reduce((a, b) => a + (b ?? 0), 0) >= 10,
  },
];

export const BATTLEFIELD_AURAS_BY_ID: Record<BattlefieldAuraId, BattlefieldAuraDef> = Object.fromEntries(
  BATTLEFIELD_AURAS.map((a) => [a.id, a]),
) as Record<BattlefieldAuraId, BattlefieldAuraDef>;

export function isBattlefieldAuraUnlocked(state: GameState, auraId: BattlefieldAuraId): boolean {
  const def = BATTLEFIELD_AURAS_BY_ID[auraId];
  if (!def) return false;
  return def.check(state);
}

export function getUnlockedBattlefieldAuras(state: GameState): BattlefieldAuraDef[] {
  return BATTLEFIELD_AURAS.filter((a) => a.id !== 'none' && a.check(state));
}
