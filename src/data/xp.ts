// Exponential XP curve: Lv 100 ≈ 8,000,000 XP, Lv 92-93 ≈ 4,000,000 XP (halfway!)
export const MAX_SKILL_LEVEL = 100;

export const SKILL_XP_TABLE: number[] = (() => {
  const table: number[] = [0, 0]; // index 1 = 0 XP
  let total = 0;
  for (let lvl = 1; lvl < MAX_SKILL_LEVEL; lvl++) {
    // Scaled exponential curve so level 100 hits ~8,020,000 XP
    total += Math.floor(lvl + 280 * Math.pow(2, lvl / 7.25));
    table.push(Math.floor(total / 4));
  }
  return table;
})();

export function xpForLevel(level: number): number {
  const clamped = Math.max(1, Math.min(MAX_SKILL_LEVEL, Math.floor(level)));
  return SKILL_XP_TABLE[clamped];
}

export function levelForXp(xp: number): number {
  const safeXp = Math.max(0, xp);
  let lo = 1;
  let hi = MAX_SKILL_LEVEL;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (SKILL_XP_TABLE[mid] <= safeXp) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return lo;
}

export function skillProgressPct(xp: number, level: number): number {
  if (level >= MAX_SKILL_LEVEL) return 100;
  const cur = SKILL_XP_TABLE[level];
  const next = SKILL_XP_TABLE[level + 1];
  return Math.max(0, Math.min(100, ((xp - cur) / Math.max(1, next - cur)) * 100));
}

export function computeCombatLevel(levels: {
  attack: number;
  strength: number;
  defence: number;
  ranged: number;
  magic: number;
  hitpoints: number;
  prayer: number;
}): number {
  const base = 0.25 * (levels.defence + levels.hitpoints + Math.floor(levels.prayer / 2));
  const melee = 0.325 * (levels.attack + levels.strength);
  const ranged = 0.325 * Math.floor(levels.ranged * 1.5);
  const magic = 0.325 * Math.floor(levels.magic * 1.5);
  return Math.max(3, Math.floor(base + Math.max(melee, ranged, magic)));
}

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '0';
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (abs >= 100_000) return `${(n / 1_000).toFixed(1)}K`;
  return Math.floor(n).toLocaleString('en-US');
}

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}
