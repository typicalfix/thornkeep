import { ACTIONS_BY_ID } from '../data/actions';
import { DUNGEONS_BY_ID, MONSTERS, WORLD_BOSSES_BY_ID } from '../data/combat';
import { SKILLS } from '../data/skills';
import type { GameState, OfflineReport } from '../types/game';
import { tickCombat } from './combatEngine';
import { computeModifiers } from './modifiers';
import { createEmptyTickEvents, tickCultivatingPlots, tickSkillTask } from './skillEngine';

function createFastRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function simulateOfflineProgress(
  state: GameState,
  rawElapsedMs: number,
  nowMs = Date.now(),
): OfflineReport | null {
  if (rawElapsedMs < 20_000) return null;

  const baseMods = computeModifiers(state, nowMs);
  const maxMs = baseMods.maxOfflineHours * 3600 * 1000;
  const cappedMs = Math.min(rawElapsedMs, maxMs);
  const ev = createEmptyTickEvents();
  const rng = createFastRng(Math.floor(nowMs) ^ state.totalActionsCompleted);

  let activityLabel = 'Resting in Thornkeep';
  if (state.activeTask) {
    if (state.activeTask.skillId === 'agility') {
      activityLabel = 'Running Acrobatics Trials';
    } else {
      activityLabel = `${SKILLS[state.activeTask.skillId].name}: ${ACTIONS_BY_ID[state.activeTask.actionId]?.name ?? 'Training'}`;
    }
  } else if (state.activeCombat) {
    if (state.activeCombat.mode === 'dungeon' && state.activeCombat.dungeonId) {
      activityLabel = `${DUNGEONS_BY_ID[state.activeCombat.dungeonId]?.name ?? 'Dungeon'} (from F${state.activeCombat.dungeonFloor ?? 1})`;
    } else if (state.activeCombat.mode === 'boss' && state.activeCombat.bossId) {
      activityLabel = `World Boss: ${WORLD_BOSSES_BY_ID[state.activeCombat.bossId]?.name ?? 'Boss'}`;
    } else {
      activityLabel = `Fighting ${MONSTERS[state.activeCombat.monsterId]?.name ?? 'Monsters'}`;
    }
  }

  const startFloor = state.activeCombat?.dungeonFloor ?? 0;
  const startKills = state.totalKills;
  let died = false;

  const chunkCount = Math.min(800, Math.max(10, Math.ceil(cappedMs / 5000)));
  const stepMs = cappedMs / chunkCount;
  const startTime = nowMs - cappedMs;

  for (let i = 0; i < chunkCount; i++) {
    const simNow = startTime + i * stepMs;
    const mods = computeModifiers(state, simNow);
    if (state.activeCombat) {
      const subSteps = Math.max(1, Math.min(24, Math.ceil(stepMs / 2500)));
      const subDt = stepMs / subSteps;
      for (let j = 0; j < subSteps; j++) {
        if (!state.activeCombat) break;
        const playerDied = tickCombat(state, subDt, mods, ev, rng);
        if (playerDied && !state.activeCombat) {
          died = true;
          break;
        }
      }
      tickCultivatingPlots(state, stepMs, mods, ev, rng);
    } else if (state.activeTask) {
      const prevSkill = state.activeTask.skillId;
      tickSkillTask(state, stepMs, mods, ev, rng);
      if ((prevSkill === 'thieving' || prevSkill === 'agility') && !state.activeTask) {
        died = true;
        break;
      }
    } else {
      tickCultivatingPlots(state, stepMs, mods, ev, rng);
    }
    state.totalPlaytimeMs += stepMs;
  }

  const floorsCleared = Math.max(0, (state.activeCombat?.dungeonFloor ?? startFloor) - startFloor);
  const kills = Math.max(0, state.totalKills - startKills);
  state.lastSavedAt = nowMs;

  return {
    elapsedMs: rawElapsedMs,
    cappedMs,
    activityLabel,
    xpBySkill: ev.xpGained,
    levelsGained: ev.levelsGained,
    itemsGained: ev.itemsGained,
    itemsConsumed: ev.itemsConsumed,
    goldGained: ev.goldGained,
    slayerCoinsGained: ev.slayerCoinsGained,
    kills,
    floorsCleared,
    petsFound: ev.petsFound,
    died,
    farmHarvests: ev.farmHarvests,
    sovereignSealsGained: ev.sovereignSealsGained,
    autoSoldCount: ev.autoSoldCount,
    autoSoldGold: ev.autoSoldGold,
    autoSalvagedCount: ev.autoSalvagedCount,
    rareHighlights: ev.rareHighlights,
  };
}
