import { MAX_SKILL_LEVEL, xpForLevel } from '../data/xp';
import type { ActionDef, ItemDef, SkillId } from '../types/game';

// Shared pacing & Artisan Masterwork constants (re-exported by modifiers.ts — single source of truth!)
export const GLOBAL_XP_PACE = 0.54;
export const BASE_ARTISAN_MASTERWORK_PCT = 8;

// Progressive-ramp slice weights: early tiers take shorter slices so Tier 2 unlocks cleanly in Lv 12–26,
// then smoothly ramp up to equal-time 1.0x slices across the mid-to-endgame plateau.
export const PROGRESSIVE_RAMP_START_WEIGHT = 0.025;
export const PROGRESSIVE_RAMP_PLATEAU_FRAC = 0.65;

export function getProgressiveSliceWeight(tierIndex: number, tierCount: number): number {
  if (tierCount <= 1) return 1;
  const u = Math.max(0, Math.min(1, tierIndex / (tierCount - 1)));
  const frac = Math.min(1, u / PROGRESSIVE_RAMP_PLATEAU_FRAC);
  return Math.pow(PROGRESSIVE_RAMP_START_WEIGHT, 1 - frac);
}

function computeWeightedDeviation(segs: number[], baseSliceSec: number, weights: number[]): number {
  if (segs.length === 0 || baseSliceSec <= 0) return 0;
  let sumSq = 0;
  for (let i = 0; i < segs.length; i++) {
    const target = Math.max(1e-6, baseSliceSec * weights[i]);
    const rel = segs[i] / target - 1;
    sumSq += rel * rel;
  }
  return Math.sqrt(sumSq / segs.length);
}

export const ARTISAN_SKILL_IDS: ReadonlySet<SkillId> = new Set<SkillId>([
  'firemaking',
  'smithing',
  'cooking',
  'fletching',
  'crafting',
  'alchemy',
  'salvaging',
]);

// ============ PIECEWISE META-PROGRESSION XP BONUS (SOLVER-ONLY MODEL) ============
// Level 1: 0% bonus (1.0x) | Level 85: +100% bonus (2.0x) | Level 100: +200% bonus (3.0x)
export function getMetaProgressionXpBonus(level: number): number {
  const L = Math.max(1, Math.min(MAX_SKILL_LEVEL, level));
  if (L <= 85) {
    return (L - 1) / 84;
  }
  return 1 + (L - 85) / 15;
}

export function getMetaProgressionXpMultiplier(level: number): number {
  return 1 + getMetaProgressionXpBonus(level);
}

// ============ CUMULATIVE EFFORT CURVE (EXACT SKILL_XP_TABLE INTEGRATION) ============
// Effort E(L) = integral from 1..L of dXP / M(x), using trapezoidal midpoint per integer level.
// Built dynamically from xpForLevel so ANY change to SKILL_XP_TABLE or meta bonus recalculates automatically.
function buildEffortTable(maxLevel = MAX_SKILL_LEVEL): number[] {
  const table: number[] = new Array(maxLevel + 1).fill(0);
  for (let lv = 1; lv < maxLevel; lv++) {
    const dXp = Math.max(0, xpForLevel(lv + 1) - xpForLevel(lv));
    const mAvg = (getMetaProgressionXpMultiplier(lv) + getMetaProgressionXpMultiplier(lv + 1)) / 2;
    table[lv + 1] = table[lv] + dXp / Math.max(1e-9, mAvg);
  }
  return table;
}

function levelToEffort(level: number, effortTable: number[]): number {
  const maxLv = effortTable.length - 1;
  const clamped = Math.max(1, Math.min(maxLv, level));
  const lo = Math.floor(clamped);
  const hi = Math.min(maxLv, lo + 1);
  const frac = clamped - lo;
  return effortTable[lo] + (effortTable[hi] - effortTable[lo]) * frac;
}

function effortToLevel(targetEffort: number, effortTable: number[]): number {
  const maxLv = effortTable.length - 1;
  if (targetEffort <= 0) return 1;
  if (targetEffort >= effortTable[maxLv]) return maxLv;
  let lo = 1;
  let hi = maxLv;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (effortTable[mid] <= targetEffort) lo = mid;
    else hi = mid;
  }
  const span = Math.max(1e-9, effortTable[lo + 1] - effortTable[lo]);
  return lo + (targetEffort - effortTable[lo]) / span;
}

// ============ DETERMINISTIC CONTENT-HASHED PRNG ============
export function fnv1aHash(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============ CORE TYPES ============
export interface ProgressionTierInput {
  id: string;
  label: string;
  xpPerAction: number;
  durationMs: number;
  /** Optional explicit effective XP/sec (e.g. parallel multi-plot Cultivating or Mining vein respawn). */
  baseEffectiveXpPerSec?: number;
  /** Optional level-dependent effective XP/sec (e.g. Thieving/Agility fail-pity scaling with current & unlock level). */
  effectiveXpPerSecAtLevel?: (currentLevel: number, unlockLevel: number) => number;
  legacyLevelReq?: number;
}

export interface DynamicUnlockOptions {
  skillId: SkillId | string;
  trackId?: string;
  minLevel?: number;
  maxLevel?: number;
  xpPaceMult?: number;
  enableDisplacement?: boolean;
  displacementMinPct?: number;
  displacementMaxPct?: number;
  seedSalt?: string;
  /** Optional fixed integer unlock levels (used for synced paired Artisan skills like Firemaking <-> Woodcutting). */
  forcedUnlockLevels?: number[];
  syncedFromTrack?: string;
}

export interface DynamicTierResult {
  id: string;
  label: string;
  tierIndex: number;
  xpPerAction: number;
  durationMs: number;
  effectiveXpPerSec: number;
  legacyLevelReq: number | null;
  continuousUnlockLevel: number;
  baseUnlockLevel: number;
  randomizedUnlockLevel: number;
  displacementLevels: number;
  /** Real-world seconds spent on tier (i-1) to reach tier i (null for tier 0). */
  baseTimeFromPrevSec: number | null;
  randomizedTimeFromPrevSec: number | null;
}

export interface DynamicTrackResult {
  skillId: string;
  trackId: string;
  tierCount: number;
  minLevel: number;
  maxLevel: number;
  seed: number;
  syncedFromTrack?: string;
  tiers: DynamicTierResult[];
  /** Ideal equal-time slice length (seconds) from continuous simulation. */
  idealTimeSec: number;
  baseMeanSec: number;
  baseStdDevSec: number;
  randMeanSec: number;
  randStdDevSec: number;
  finalTierToMaxBaseSec: number;
  finalTierToMaxRandSec: number;
  earliestUnlock: number;
  latestUnlock: number;
}

function getTierRate(
  tier: ProgressionTierInput,
  currentLevel: number,
  unlockLevel: number,
): number {
  let raw: number;
  if (tier.effectiveXpPerSecAtLevel) {
    raw = tier.effectiveXpPerSecAtLevel(currentLevel, unlockLevel);
  } else if (tier.baseEffectiveXpPerSec !== undefined) {
    raw = tier.baseEffectiveXpPerSec;
  } else {
    raw = tier.xpPerAction / Math.max(0.05, tier.durationMs / 1000);
  }
  return Math.max(1e-6, raw);
}

/**
 * Integrates real-world time (seconds) to advance from continuous level `startLv` to `endLv`
 * using `tier` (unlocked at `unlockLv`), honoring exact SKILL_XP_TABLE thresholds,
 * piecewise meta-progression XP multiplier, and any level-dependent effective rate.
 */
function simulateSegmentSeconds(
  tier: ProgressionTierInput,
  startLv: number,
  endLv: number,
  unlockLv: number,
  xpPaceMult: number,
  effortTable: number[],
): number {
  if (endLv <= startLv) return 0;
  // Fast exact path when rate doesn't depend on current level
  if (!tier.effectiveXpPerSecAtLevel) {
    const dEffort = levelToEffort(endLv, effortTable) - levelToEffort(startLv, effortTable);
    return dEffort / (getTierRate(tier, startLv, unlockLv) * xpPaceMult);
  }
  let sec = 0;
  let cur = startLv;
  while (cur < endLv - 1e-9) {
    const nextInt = Math.min(endLv, Math.floor(cur) + 1);
    const segEnd = nextInt > cur + 1e-9 ? nextInt : endLv;
    const midLv = (cur + segEnd) / 2;
    const dEffort = levelToEffort(segEnd, effortTable) - levelToEffort(cur, effortTable);
    const rate = getTierRate(tier, midLv, unlockLv) * xpPaceMult;
    sec += dEffort / rate;
    cur = segEnd;
  }
  return sec;
}

/**
 * Advances sequentially from `startLv` for `targetSec` real-world seconds using `tier`
 * (unlocked at `unlockLv`), returning the resulting continuous level (clamped to `maxLv`).
 */
function advanceLevelForSeconds(
  tier: ProgressionTierInput,
  startLv: number,
  targetSec: number,
  unlockLv: number,
  maxLv: number,
  xpPaceMult: number,
  effortTable: number[],
): { endLv: number; overflowSec: number } {
  if (targetSec <= 0 || startLv >= maxLv) return { endLv: Math.min(maxLv, startLv), overflowSec: targetSec };
  if (!tier.effectiveXpPerSecAtLevel) {
    const rate = getTierRate(tier, startLv, unlockLv) * xpPaceMult;
    const startE = levelToEffort(startLv, effortTable);
    const endE = startE + targetSec * rate;
    const maxE = levelToEffort(maxLv, effortTable);
    if (endE >= maxE) {
      return { endLv: maxLv, overflowSec: (endE - maxE) / rate };
    }
    return { endLv: effortToLevel(endE, effortTable), overflowSec: 0 };
  }
  let remSec = targetSec;
  let cur = startLv;
  while (remSec > 1e-9 && cur < maxLv - 1e-9) {
    const nextLv = Math.min(maxLv, Math.floor(cur) + 1);
    const segEnd = nextLv > cur + 1e-9 ? nextLv : maxLv;
    const midLv = (cur + segEnd) / 2;
    const rate = getTierRate(tier, midLv, unlockLv) * xpPaceMult;
    const dEffort = levelToEffort(segEnd, effortTable) - levelToEffort(cur, effortTable);
    const needSec = dEffort / rate;
    if (remSec >= needSec) {
      remSec -= needSec;
      cur = segEnd;
    } else {
      const targetE = levelToEffort(cur, effortTable) + remSec * rate;
      return { endLv: Math.min(maxLv, effortToLevel(targetE, effortTable)), overflowSec: 0 };
    }
  }
  return { endLv: Math.min(maxLv, cur), overflowSec: remSec };
}

function computeAllSegmentTimes(
  tiers: ProgressionTierInput[],
  unlockLevels: number[],
  maxLv: number,
  xpPaceMult: number,
  effortTable: number[],
): number[] {
  const times: number[] = [];
  for (let i = 0; i < tiers.length; i++) {
    const startLv = unlockLevels[i];
    const endLv = i < tiers.length - 1 ? unlockLevels[i + 1] : maxLv;
    times.push(simulateSegmentSeconds(tiers[i], startLv, endLv, startLv, xpPaceMult, effortTable));
  }
  return times;
}

function computeStats(values: number[]): { mean: number; stdDev: number } {
  if (values.length === 0) return { mean: 0, stdDev: 0 };
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
  return { mean, stdDev: Math.sqrt(Math.max(0, variance)) };
}

function enforceStrictOrdering(levels: number[], minLv: number, maxLv: number): number[] {
  const N = levels.length;
  if (N === 0) return [];
  const out = levels.slice();
  out[0] = minLv;
  // Reserve headroom so final unlock stays < maxLv whenever possible (Option A: final tier earns a slice to maxLv)
  const reserveEnd = N < maxLv - minLv + 1 ? 1 : 0;
  for (let i = 1; i < N; i++) {
    const lo = out[i - 1] + 1;
    const hi = maxLv - reserveEnd - (N - 1 - i);
    out[i] = Math.max(lo, Math.min(hi, Math.round(out[i])));
  }
  for (let i = N - 1; i >= 1; i--) {
    const cap = maxLv - reserveEnd - (N - 1 - i);
    if (out[i] > cap) out[i] = Math.max(minLv + i, cap);
  }
  return out;
}

/**
 * Core general-purpose dynamic tier-unlock solver (Option A: N equal real-world time slices from minLevel -> maxLevel).
 * Fully deterministic before post-optimization seeded displacement.
 */
export function solveDynamicTierUnlocks(
  tiers: ProgressionTierInput[],
  options: DynamicUnlockOptions,
): DynamicTrackResult {
  const minLv = Math.max(1, Math.min(MAX_SKILL_LEVEL, options.minLevel ?? 1));
  const maxLv = Math.max(minLv, Math.min(MAX_SKILL_LEVEL, options.maxLevel ?? MAX_SKILL_LEVEL));
  const xpPaceMult = Math.max(0.01, options.xpPaceMult ?? GLOBAL_XP_PACE);
  const trackId = options.trackId ?? 'default';
  const effortTable = buildEffortTable(maxLv);
  const N = tiers.length;

  // Deterministic FNV-1a content seed so changing any tier count, XP, duration, or XP curve re-seeds cleanly
  const seedPayload = [
    String(options.skillId),
    trackId,
    options.seedSalt ?? '',
    `min=${minLv}|max=${maxLv}|endXp=${xpForLevel(maxLv)}`,
    ...tiers.map((t) => `${t.id}:${t.xpPerAction}:${t.durationMs}:${t.baseEffectiveXpPerSec ?? ''}`),
  ].join('|');
  const seed = fnv1aHash(seedPayload);

  if (N === 0) {
    return {
      skillId: String(options.skillId),
      trackId,
      tierCount: 0,
      minLevel: minLv,
      maxLevel: maxLv,
      seed,
      syncedFromTrack: options.syncedFromTrack,
      tiers: [],
      idealTimeSec: 0,
      baseMeanSec: 0,
      baseStdDevSec: 0,
      randMeanSec: 0,
      randStdDevSec: 0,
      finalTierToMaxBaseSec: 0,
      finalTierToMaxRandSec: 0,
      earliestUnlock: minLv,
      latestUnlock: minLv,
    };
  }

  if (N === 1) {
    const only = tiers[0];
    const soloSec = simulateSegmentSeconds(only, minLv, maxLv, minLv, xpPaceMult, effortTable);
    return {
      skillId: String(options.skillId),
      trackId,
      tierCount: 1,
      minLevel: minLv,
      maxLevel: maxLv,
      seed,
      syncedFromTrack: options.syncedFromTrack,
      tiers: [
        {
          id: only.id,
          label: only.label,
          tierIndex: 0,
          xpPerAction: only.xpPerAction,
          durationMs: only.durationMs,
          effectiveXpPerSec: getTierRate(only, (minLv + maxLv) / 2, minLv),
          legacyLevelReq: only.legacyLevelReq ?? null,
          continuousUnlockLevel: minLv,
          baseUnlockLevel: minLv,
          randomizedUnlockLevel: minLv,
          displacementLevels: 0,
          baseTimeFromPrevSec: null,
          randomizedTimeFromPrevSec: null,
        },
      ],
      idealTimeSec: soloSec,
      baseMeanSec: soloSec,
      baseStdDevSec: 0,
      randMeanSec: soloSec,
      randStdDevSec: 0,
      finalTierToMaxBaseSec: soloSec,
      finalTierToMaxRandSec: soloSec,
      earliestUnlock: minLv,
      latestUnlock: minLv,
    };
  }

  // Case: Synced paired Artisan track (uses the Gathering skill's exact unlock levels and measures real times!)
  if (options.forcedUnlockLevels && options.forcedUnlockLevels.length === N) {
    const forced = options.forcedUnlockLevels.slice();
    const segs = computeAllSegmentTimes(tiers, forced, maxLv, xpPaceMult, effortTable);
    const stats = computeStats(segs);
    const tierResults: DynamicTierResult[] = tiers.map((t, i) => ({
      id: t.id,
      label: t.label,
      tierIndex: i,
      xpPerAction: t.xpPerAction,
      durationMs: t.durationMs,
      effectiveXpPerSec: getTierRate(t, forced[i], forced[i]),
      legacyLevelReq: t.legacyLevelReq ?? null,
      continuousUnlockLevel: forced[i],
      baseUnlockLevel: forced[i],
      randomizedUnlockLevel: forced[i],
      displacementLevels: 0,
      baseTimeFromPrevSec: i === 0 ? null : segs[i - 1],
      randomizedTimeFromPrevSec: i === 0 ? null : segs[i - 1],
    }));
    return {
      skillId: String(options.skillId),
      trackId,
      tierCount: N,
      minLevel: minLv,
      maxLevel: maxLv,
      seed,
      syncedFromTrack: options.syncedFromTrack,
      tiers: tierResults,
      idealTimeSec: stats.mean,
      baseMeanSec: stats.mean,
      baseStdDevSec: stats.stdDev,
      randMeanSec: stats.mean,
      randStdDevSec: stats.stdDev,
      finalTierToMaxBaseSec: segs[N - 1],
      finalTierToMaxRandSec: segs[N - 1],
      earliestUnlock: forced[0],
      latestUnlock: forced[N - 1],
    };
  }

  // 1. Sequential simulation + 1D bisection solver (Progressive-Ramp Curve: short early slices -> equal-time endgame plateau)
  const weights = tiers.map((_, i) => getProgressiveSliceWeight(i, N));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  const simulateForSlice = (baseSliceSec: number, unlockGuess: number[]) => {
    const contLevels: number[] = [minLv];
    let curLv = minLv;
    let totalOverflow = 0;
    for (let i = 0; i < N; i++) {
      const unlockLv = i === 0 ? minLv : unlockGuess[i] ?? curLv;
      const step = advanceLevelForSeconds(tiers[i], curLv, baseSliceSec * weights[i], unlockLv, maxLv, xpPaceMult, effortTable);
      curLv = step.endLv;
      totalOverflow += step.overflowSec;
      if (i < N - 1) contLevels.push(curLv);
    }
    return { contLevels, endLv: curLv, overflowSec: totalOverflow };
  };

  let unlockGuess: number[] = tiers.map((_, i) => minLv + ((maxLv - minLv) * i) / N);
  let bestT = 0;
  let contLevels: number[] = [minLv];

  // Outer fixed-point loop (up to 3 passes) stabilizes level-dependent penalty functions (e.g. Thieving/Agility)
  const maxOuter = tiers.some((t) => Boolean(t.effectiveXpPerSecAtLevel)) ? 3 : 1;
  for (let outer = 0; outer < maxOuter; outer++) {
    const slowRate = Math.min(...tiers.map((t, i) => getTierRate(t, unlockGuess[i], unlockGuess[i]))) * xpPaceMult;
    const totalEffort = levelToEffort(maxLv, effortTable) - levelToEffort(minLv, effortTable);
    let lo = 0;
    let hi = Math.max(10, (totalEffort / Math.max(1e-6, slowRate)) / Math.max(1, totalWeight));
    // Ensure upper bound overshoots maxLv
    for (let g = 0; g < 16; g++) {
      if (simulateForSlice(hi, unlockGuess).endLv >= maxLv - 1e-6) break;
      hi *= 2;
    }
    for (let iter = 0; iter < 54; iter++) {
      const mid = (lo + hi) / 2;
      const sim = simulateForSlice(mid, unlockGuess);
      if (sim.endLv >= maxLv - 1e-6 && sim.overflowSec >= 0) {
        if (sim.overflowSec > 0) hi = mid;
        else lo = mid;
      } else {
        lo = mid;
      }
    }
    bestT = (lo + hi) / 2;
    const finalSim = simulateForSlice(bestT, unlockGuess);
    contLevels = finalSim.contLevels;
    unlockGuess = contLevels.slice();
  }

  // 2. Round to strictly increasing integers & run local coordinate descent to minimize normalized weighted deviation
  let baseLevels = enforceStrictOrdering(contLevels, minLv, maxLv);
  const reserveEnd = N < maxLv - minLv + 1 ? 1 : 0;
  let bestErr = computeWeightedDeviation(computeAllSegmentTimes(tiers, baseLevels, maxLv, xpPaceMult, effortTable), bestT, weights);
  for (let pass = 0; pass < 3; pass++) {
    let improved = false;
    for (let i = 1; i < N; i++) {
      for (const delta of [-1, 1]) {
        const cand = baseLevels[i] + delta;
        if (cand <= baseLevels[i - 1]) continue;
        const maxHere = i < N - 1 ? baseLevels[i + 1] - 1 : maxLv - reserveEnd;
        if (cand > maxHere) continue;
        const trial = baseLevels.slice();
        trial[i] = cand;
        const err = computeWeightedDeviation(computeAllSegmentTimes(tiers, trial, maxLv, xpPaceMult, effortTable), bestT, weights);
        if (err < bestErr - 1e-6) {
          bestErr = err;
          baseLevels = trial;
          improved = true;
        }
      }
    }
    if (!improved) break;
  }

  // 3. Post-optimization seeded random displacement (A3: negative = earlier/lower lv, positive = later/higher lv,
  //    2%..15% of min(leftGap, rightGap) so Tier 1 doesn't wildly swing!)
  const enableDisp = options.enableDisplacement !== false;
  const dispMin = options.displacementMinPct ?? 0.02;
  const dispMax = options.displacementMaxPct ?? 0.15;
  const randLevels = baseLevels.slice();

  if (enableDisp) {
    const rng = createSeededRng(seed);
    for (let i = 1; i < N; i++) {
      const sign = rng() < 0.5 ? -1 : 1; // -1 = earlier (lower level), +1 = later (higher level)
      const mag = dispMin + rng() * Math.max(0, dispMax - dispMin);
      const leftGap = baseLevels[i] - baseLevels[i - 1];
      const rightGap = (i < N - 1 ? baseLevels[i + 1] : maxLv) - baseLevels[i];
      const refGap = Math.min(leftGap, rightGap);
      let delta = Math.round(sign * mag * refGap);
      if (delta === 0 && refGap >= 4) delta = sign;
      const minAllowed = randLevels[i - 1] + 1;
      const maxAllowed = i < N - 1 ? Math.min(baseLevels[i + 1] - 1, maxLv - reserveEnd - (N - 1 - i)) : maxLv - reserveEnd;
      if (minAllowed <= maxAllowed) {
        randLevels[i] = Math.max(minAllowed, Math.min(maxAllowed, baseLevels[i] + delta));
      }
    }
  }

  const baseSegs = computeAllSegmentTimes(tiers, baseLevels, maxLv, xpPaceMult, effortTable);
  const randSegs = computeAllSegmentTimes(tiers, randLevels, maxLv, xpPaceMult, effortTable);
  const baseStats = computeStats(baseSegs);
  const randStats = computeStats(randSegs);

  const tierResults: DynamicTierResult[] = tiers.map((t, i) => ({
    id: t.id,
    label: t.label,
    tierIndex: i,
    xpPerAction: t.xpPerAction,
    durationMs: t.durationMs,
    effectiveXpPerSec: getTierRate(t, randLevels[i], randLevels[i]),
    legacyLevelReq: t.legacyLevelReq ?? null,
    continuousUnlockLevel: contLevels[i],
    baseUnlockLevel: baseLevels[i],
    randomizedUnlockLevel: randLevels[i],
    displacementLevels: randLevels[i] - baseLevels[i],
    baseTimeFromPrevSec: i === 0 ? null : baseSegs[i - 1],
    randomizedTimeFromPrevSec: i === 0 ? null : randSegs[i - 1],
  }));

  return {
    skillId: String(options.skillId),
    trackId,
    tierCount: N,
    minLevel: minLv,
    maxLevel: maxLv,
    seed,
    syncedFromTrack: options.syncedFromTrack,
    tiers: tierResults,
    idealTimeSec: bestT,
    baseMeanSec: baseStats.mean,
    baseStdDevSec: baseStats.stdDev,
    randMeanSec: randStats.mean,
    randStdDevSec: randStats.stdDev,
    finalTierToMaxBaseSec: baseSegs[N - 1],
    finalTierToMaxRandSec: randSegs[N - 1],
    earliestUnlock: randLevels[0],
    latestUnlock: randLevels[N - 1],
  };
}

// ============ EFFECTIVE RATE HELPERS (MATCHES skillEngine.ts) ============
function actionEffectiveRate(act: ActionDef, tierIdx: number, totalTiers: number): ProgressionTierInput {
  let effMs = act.baseIntervalMs;
  let effXp = act.xp;

  if (act.skillId === 'mining' && act.veinMaxHp && act.veinRespawnMs) {
    // Expected average vein downtime amortized per swing
    effMs += act.veinRespawnMs / act.veinMaxHp;
  }

  if (ARTISAN_SKILL_IDS.has(act.skillId)) {
    // Innate 8% Artisan Masterwork grants +50% XP on proc => +4% expected base XP
    effXp *= 1 + (BASE_ARTISAN_MASTERWORK_PCT / 100) * 0.5;
  }

  const baseEffRate = effXp / Math.max(0.05, effMs / 1000);

  if (act.skillId === 'thieving') {
    return {
      id: act.id,
      label: act.name,
      xpPerAction: act.xp,
      durationMs: act.baseIntervalMs,
      legacyLevelReq: act.levelReq,
      effectiveXpPerSecAtLevel: (curLv, unlockLv) => {
        const clampedReq = Math.max(1, Math.min(95, unlockLv));
        const tierPenalty = ((clampedReq - 1) / 94) * 0.35;
        const overLevelBonus = Math.max(0, curLv - unlockLv) * 0.003;
        const p = Math.max(0.35, Math.min(0.98, 0.95 - tierPenalty + overLevelBonus));
        return baseEffRate * (p + 0.3 * (1 - p));
      },
      baseEffectiveXpPerSec: (() => {
        const approxReq = totalTiers > 1 ? 1 + (94 * tierIdx) / (totalTiers - 1) : 1;
        const p = Math.max(0.35, Math.min(0.98, 0.95 - ((approxReq - 1) / 94) * 0.35));
        return baseEffRate * (p + 0.3 * (1 - p));
      })(),
    };
  }

  return {
    id: act.id,
    label: act.name,
    xpPerAction: act.xp,
    durationMs: act.baseIntervalMs,
    baseEffectiveXpPerSec: baseEffRate,
    legacyLevelReq: act.levelReq,
  };
}

// ============ DOMAIN ADAPTERS ============
export interface AgilityTrialLike {
  id: string;
  name: string;
  levelReq: number;
  baseIntervalMs: number;
  xpReward: number;
}

export function applyDynamicAgilityTrialUnlocks(
  trials: AgilityTrialLike[],
  balancedStance: { successChance: number; rewardMult: number },
  options?: { enableDisplacement?: boolean },
): DynamicTrackResult {
  const sorted = [...trials].sort((a, b) => a.xpReward / a.baseIntervalMs - b.xpReward / b.baseIntervalMs);
  const inputs: ProgressionTierInput[] = sorted.map((t) => {
    const rawRate = (t.xpReward * balancedStance.rewardMult) / Math.max(0.05, t.baseIntervalMs / 1000);
    return {
      id: t.id,
      label: t.name,
      xpPerAction: Math.round(t.xpReward * balancedStance.rewardMult),
      durationMs: t.baseIntervalMs,
      legacyLevelReq: t.levelReq,
      effectiveXpPerSecAtLevel: (curLv, unlockLv) => {
        const clampedReq = Math.max(1, Math.min(90, unlockLv));
        const tierPenalty = ((clampedReq - 1) / 89) * 0.35;
        const overLevelBonus = Math.max(0, curLv - unlockLv) * 0.0035;
        const p = Math.max(0.25, Math.min(0.98, balancedStance.successChance - tierPenalty + overLevelBonus));
        return rawRate * (p + 0.3 * (1 - p));
      },
    };
  });

  const result = solveDynamicTierUnlocks(inputs, {
    skillId: 'agility',
    trackId: 'trials',
    enableDisplacement: options?.enableDisplacement,
  });

  const levelById = new Map(result.tiers.map((t) => [t.id, t.randomizedUnlockLevel]));
  for (const trial of trials) {
    const nextLv = levelById.get(trial.id);
    if (nextLv !== undefined) trial.levelReq = nextLv;
  }
  return result;
}

/**
 * Parallel multi-plot Cultivating seed unlock solver.
 * At tier index k, the player runs the best unlocked seed of EACH cropType unlocked in 0..k
 * across 2 parallel plots per crop type (Allotment x2 + Herb x2 + Spirit x2).
 */
export function applyDynamicCultivatingSeedUnlocks(
  allItems: ItemDef[],
  options?: { enableDisplacement?: boolean },
): DynamicTrackResult {
  const seeds = allItems
    .filter((i) => i.kind === 'seed' && (i.farmXp ?? 0) > 0 && (i.growTimeMs ?? 0) > 0)
    .sort((a, b) => {
      const xpDiff = (a.farmXp ?? 0) - (b.farmXp ?? 0);
      if (xpDiff !== 0) return xpDiff;
      return (a.farmXp ?? 0) / (a.growTimeMs ?? 1) - (b.farmXp ?? 0) / (b.growTimeMs ?? 1);
    });

  // Compute cumulative parallel XP/sec when unlocking seed 0..k (2 plots per cropType)
  const bestByType = new Map<string, number>();
  const inputs: ProgressionTierInput[] = seeds.map((s) => {
    const type = s.cropType ?? 'allotment';
    const singlePlotRate = (s.farmXp ?? 0) / Math.max(1, (s.growTimeMs ?? 60_000) / 1000);
    const prevBest = bestByType.get(type) ?? 0;
    if (singlePlotRate > prevBest) bestByType.set(type, singlePlotRate);
    let totalParallelRate = 0;
    for (const r of bestByType.values()) totalParallelRate += r * 2;
    return {
      id: s.id,
      label: s.name,
      xpPerAction: s.farmXp ?? 0,
      durationMs: s.growTimeMs ?? 60_000,
      baseEffectiveXpPerSec: totalParallelRate,
      legacyLevelReq: s.levelReq,
    };
  });

  const result = solveDynamicTierUnlocks(inputs, {
    skillId: 'cultivating',
    trackId: 'seeds',
    enableDisplacement: options?.enableDisplacement,
  });

  const levelById = new Map(result.tiers.map((t) => [t.id, t.randomizedUnlockLevel]));
  for (const item of allItems) {
    if (item.kind === 'seed') {
      const lv = levelById.get(item.id);
      if (lv !== undefined) {
        item.levelReq = lv;
        item.skillReq = 'cultivating';
      }
    }
  }
  return result;
}

/**
 * Applies dynamic unlock progression to all non-combat ACTIONS:
 * - Single-track skills (woodcutting, mining, fishing, hunting, thieving, alchemy, salvaging)
 * - Synced paired Artisan skills (firemaking <-> woodcutting, cooking <-> fishing, smithing <-> mining)
 * - Multi-track Artisan skills (fletching: Bows / Tools; crafting: Jewelry / Staves / Ranged Sets / Magic Sets)
 */
export function applyDynamicActionUnlocks(
  actions: ActionDef[],
  itemsById: Record<string, ItemDef>,
  options?: { enableDisplacement?: boolean },
): Record<string, DynamicTrackResult> {
  const reports: Record<string, DynamicTrackResult> = {};
  const enableDisp = options?.enableDisplacement;

  // 1. Standalone single-track skills (sorted by effective XP/s so adding/removing tiers never depends on manual levelReq)
  const sortActionsByRate = (list: ActionDef[]) =>
    [...list].sort((a, b) => {
      const ra = actionEffectiveRate(a, 0, list.length).baseEffectiveXpPerSec ?? a.xp / a.baseIntervalMs;
      const rb = actionEffectiveRate(b, 0, list.length).baseEffectiveXpPerSec ?? b.xp / b.baseIntervalMs;
      if (Math.abs(ra - rb) > 1e-6) return ra - rb;
      return a.xp - b.xp;
    });

  const standaloneSingleTrack: Array<ActionDef['skillId']> = [
    'woodcutting',
    'mining',
    'fishing',
    'hunting',
    'thieving',
    'alchemy',
    'salvaging',
    'beastcraft',
  ];

  const outputLevelMap = new Map<string, number>();

  for (const skillId of standaloneSingleTrack) {
    const skillActions = sortActionsByRate(actions.filter((a) => a.skillId === skillId));
    if (skillActions.length === 0) continue;
    const inputs = skillActions.map((a, idx) => actionEffectiveRate(a, idx, skillActions.length));
    const res = solveDynamicTierUnlocks(inputs, {
      skillId,
      trackId: 'main',
      enableDisplacement: enableDisp,
    });
    reports[skillId] = res;
    const lvById = new Map(res.tiers.map((t) => [t.id, t.randomizedUnlockLevel]));
    for (const act of skillActions) {
      const lv = lvById.get(act.id);
      if (lv !== undefined) {
        act.levelReq = lv;
        for (const out of act.outputs) {
          if (!outputLevelMap.has(out.itemId)) outputLevelMap.set(out.itemId, lv);
        }
      }
    }
  }

  // 2. Synced paired Artisan skills (A5)
  const solveSyncedPair = (
    artisanSkill: ActionDef['skillId'],
    sourceTrackName: string,
    list: ActionDef[],
  ) => {
    const sorted = sortActionsByRate(list);
    if (sorted.length === 0) return;
    const inputs = sorted.map((a, idx) => actionEffectiveRate(a, idx, sorted.length));
    const forced = sorted.map((a) => {
      for (const inp of a.inputs ?? []) {
        const match = outputLevelMap.get(inp.itemId);
        if (match !== undefined) return match;
      }
      return null;
    });
    const allMatched = forced.every((lv): lv is number => lv !== null);
    const res = solveDynamicTierUnlocks(inputs, {
      skillId: artisanSkill,
      trackId: 'main',
      enableDisplacement: enableDisp,
      forcedUnlockLevels: allMatched ? forced : undefined,
      syncedFromTrack: allMatched ? sourceTrackName : undefined,
    });
    reports[artisanSkill] = res;
    const lvById = new Map(res.tiers.map((t) => [t.id, t.randomizedUnlockLevel]));
    for (const act of sorted) {
      const lv = lvById.get(act.id);
      if (lv !== undefined) {
        act.levelReq = lv;
        for (const out of act.outputs) {
          if (!outputLevelMap.has(out.itemId)) outputLevelMap.set(out.itemId, lv);
        }
      }
    }
  };

  solveSyncedPair('firemaking', 'woodcutting', actions.filter((a) => a.skillId === 'firemaking'));
  solveSyncedPair('cooking', 'fishing', actions.filter((a) => a.skillId === 'cooking'));

  // Smithing: Smelting syncs to Mining ores -> maps bars -> Forging & Smithing Tools sync to their bar input
  {
    const smithingActions = actions.filter((a) => a.skillId === 'smithing');
    const smelting = smithingActions.filter((a) => a.category === 'Smelting');
    solveSyncedPair('smithing', 'mining', smelting);
    const smeltReport = reports.smithing;
    if (smeltReport) {
      const smeltById = new Map(smeltReport.tiers.map((t) => [t.id, t.randomizedUnlockLevel]));
      for (const sm of smelting) {
        const lv = smeltById.get(sm.id);
        if (lv !== undefined) {
          for (const out of sm.outputs) outputLevelMap.set(out.itemId, lv);
        }
      }
    }
    for (const act of smithingActions) {
      if (act.category === 'Smelting') continue;
      let assigned: number | undefined;
      for (const inp of act.inputs ?? []) {
        const barLv = outputLevelMap.get(inp.itemId);
        if (barLv !== undefined) {
          assigned = barLv;
          break;
        }
      }
      if (assigned !== undefined) act.levelReq = assigned;
    }
  }

  // 3. Multi-track Artisan skills (A4)
  const solveIndependentTrack = (skillId: ActionDef['skillId'], category: string, groupBySet: boolean) => {
    const list = actions.filter((a) => a.skillId === skillId && a.category === category);
    if (list.length === 0) return;

    if (groupBySet) {
      const groups = new Map<string, ActionDef[]>();
      for (const act of list) {
        const outId = act.outputs[0]?.itemId;
        const setId = (outId && itemsById[outId]?.setId) || act.id;
        if (!groups.has(setId)) groups.set(setId, []);
        groups.get(setId)!.push(act);
      }
      const representatives = [...groups.entries()]
        .map(([setId, members]) => {
          // Pick the highest XP/s piece as the set's representative rate
          const best = [...members].sort((a, b) => b.xp / b.baseIntervalMs - a.xp / a.baseIntervalMs)[0];
          return { setId, members, best };
        })
        .sort((a, b) => a.best.xp / a.best.baseIntervalMs - b.best.xp / b.best.baseIntervalMs);

      const inputs = representatives.map((rep, idx) => {
        const inp = actionEffectiveRate(rep.best, idx, representatives.length);
        return { ...inp, id: rep.setId, label: `${category}: ${rep.setId}` };
      });
      const res = solveDynamicTierUnlocks(inputs, {
        skillId,
        trackId: category,
        enableDisplacement: enableDisp,
      });
      reports[`${skillId}:${category}`] = res;
      const lvBySet = new Map(res.tiers.map((t) => [t.id, t.randomizedUnlockLevel]));
      for (const rep of representatives) {
        const lv = lvBySet.get(rep.setId);
        if (lv !== undefined) {
          for (const m of rep.members) m.levelReq = lv;
        }
      }
      return;
    }

    const sorted = sortActionsByRate(list);
    const inputs = sorted.map((a, idx) => actionEffectiveRate(a, idx, sorted.length));
    const res = solveDynamicTierUnlocks(inputs, {
      skillId,
      trackId: category,
      enableDisplacement: enableDisp,
    });
    reports[`${skillId}:${category}`] = res;
    const lvById = new Map(res.tiers.map((t) => [t.id, t.randomizedUnlockLevel]));
    for (const act of sorted) {
      const lv = lvById.get(act.id);
      if (lv !== undefined) act.levelReq = lv;
    }
  };

  solveIndependentTrack('fletching', 'Bows', false);
  solveIndependentTrack('fletching', 'Crossbows', false);
  solveIndependentTrack('fletching', 'Quivers', false);
  solveIndependentTrack('fletching', 'Tools', false);
  solveIndependentTrack('crafting', 'Jewelry', false);
  solveIndependentTrack('crafting', 'Staves', false);
  solveIndependentTrack('crafting', 'Wands', false);
  solveIndependentTrack('crafting', 'Magic Off-Hands', false);
  solveIndependentTrack('crafting', 'Archery Sets', true);
  solveIndependentTrack('crafting', 'Sorcery Sets', true);

  return reports;
}
