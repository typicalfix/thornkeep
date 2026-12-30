import { ACTIONS_BY_ID } from '../data/actions';
import { AGILITY_TRIALS_BY_ID } from '../data/agilityTrials';
import { DUNGEONS_BY_ID, MONSTERS, WORLD_BOSSES_BY_ID } from '../data/combat';
import { ITEMS } from '../data/items';
import { SKILLS } from '../data/skills';
import type { GameState, OfflineReport } from '../types/game';
import { tickCombat } from './combatEngine';
import { computeModifiers } from './modifiers';
import { AUTO_DISASSEMBLE_SPARE_ACTION_ID, parseDisassembleActionId } from './salvageEngine';
import { createEmptyTickEvents, resolveAgilityTrialRun, tickCultivatingPlots, tickIncubatorSlots, tickSkillTask } from './skillEngine';

function createFastRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function tickSharedOfflineTimers(state: GameState, dtMs: number): void {
  if (state.bonfireRemainingMs > 0) {
    state.bonfireRemainingMs = Math.max(0, state.bonfireRemainingMs - dtMs);
    if (state.bonfireRemainingMs === 0) state.bonfireBonusPct = 0;
  }
  if (state.frenzyRemainingMs > 0) {
    state.frenzyRemainingMs = Math.max(0, state.frenzyRemainingMs - dtMs);
  }
  if (state.activeBlessing && state.activeBlessing.remainingMs > 0) {
    state.activeBlessing.remainingMs = Math.max(0, state.activeBlessing.remainingMs - dtMs);
    if (state.activeBlessing.remainingMs === 0) state.activeBlessing = null;
  }
  if ((state.phoenixWardCooldownMs ?? 0) > 0) {
    state.phoenixWardCooldownMs = Math.max(0, (state.phoenixWardCooldownMs ?? 0) - dtMs);
  }
  if (state.agilityDashCooldownMs > 0) {
    state.agilityDashCooldownMs = Math.max(0, state.agilityDashCooldownMs - dtMs);
  }
  for (const [id, ms] of Object.entries(state.miningOreRespawnMs)) {
    if (ms > 0) {
      state.miningOreRespawnMs[id] = Math.max(0, ms - dtMs);
    }
  }
}

function makeModStateKey(state: GameState): string {
  const eqPot = state.equipmentSets[state.activeEquipmentSet]?.potion ?? '';
  const potActive = eqPot && (state.activePotionCharges[eqPot] ?? 0) > 0 ? 1 : 0;
  const skillLv = state.activeTask ? state.skills[state.activeTask.skillId]?.level ?? 1 : 0;
  const prayerActive = state.prayerPoints > 0 && state.activePrayers.length > 0 ? 1 : 0;
  const overdriveActive = (state.activeCombat?.combatOverdriveMs ?? 0) > 0 ? 1 : 0;
  return `${state.activeEquipmentSet}|${state.frenzyRemainingMs > 0 ? 1 : 0}|${state.bonfireRemainingMs > 0 ? state.bonfireBonusPct : 0}|${state.activeBlessing?.id ?? ''}|${skillLv}|${prayerActive}|${potActive}|${overdriveActive}|${state.activeCombat?.enemyPhase ?? 0}`;
}

export function simulateOfflineProgress(
  state: GameState,
  rawElapsedMs: number,
  nowMs = Date.now(),
): OfflineReport | null {
  if (!Number.isFinite(rawElapsedMs) || rawElapsedMs < 20_000) return null;

  const baseMods = computeModifiers(state, nowMs);
  const maxMs = baseMods.maxOfflineHours * 3600 * 1000;
  const cappedMs = Math.min(rawElapsedMs, maxMs);
  const ev = createEmptyTickEvents();
  const rng = createFastRng(Math.floor(nowMs) ^ state.totalActionsCompleted);

  let activityLabel = 'Resting in Thornkeep';
  if (state.activeTask) {
    if (state.activeTask.skillId === 'agility') {
      activityLabel = 'Running Acrobatics Trials';
    } else if (state.activeTask.skillId === 'salvaging') {
      const disItemId = parseDisassembleActionId(state.activeTask.actionId);
      activityLabel = state.activeTask.actionId === AUTO_DISASSEMBLE_SPARE_ACTION_ID
        ? 'Salvaging: Auto-Disassembling Spare Gear'
        : disItemId
          ? `Salvaging: Disassembling ${ITEMS[disItemId]?.name ?? disItemId}`
          : `Salvaging: ${ACTIONS_BY_ID[state.activeTask.actionId]?.name ?? 'Ember Workbench'}`;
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

  // Use crisp chunking with dirty-flag modifier caching so Frenzy/Bonfire/Blessing/Auto-Switch match online closely without perf spikes
  const chunkCount = Math.min(800, Math.max(10, Math.ceil(cappedMs / 5000)));
  const stepMs = cappedMs / chunkCount;
  const startTime = nowMs - cappedMs;
  let cachedMods = baseMods;
  let cachedKey = '';
  let cachedSlot = -1;

  const getMods = (simNow: number) => {
    const key = makeModStateKey(state);
    const slot = Math.floor(simNow / (15 * 60 * 1000));
    if (key !== cachedKey || slot !== cachedSlot) {
      cachedMods = computeModifiers(state, simNow);
      cachedKey = key;
      cachedSlot = slot;
    }
    return cachedMods;
  };

  for (let i = 0; i < chunkCount; i++) {
    const simNow = startTime + i * stepMs;

    if (state.activeCombat) {
      const subSteps = Math.max(1, Math.min(44, Math.ceil(stepMs / 2500)));
      const subDt = stepMs / subSteps;
      for (let j = 0; j < subSteps; j++) {
        if (!state.activeCombat) {
          // Player died mid-chunk — continue decrementing shared timers & farming plots for remaining sub-time!
          tickSharedOfflineTimers(state, subDt);
          tickCultivatingPlots(state, subDt, getMods(simNow), ev, rng);
          tickIncubatorSlots(state, subDt, ev, getMods(simNow).eggHatchSpeedMult ?? 1);
          continue;
        }
        tickSharedOfflineTimers(state, subDt);
        const mods = getMods(simNow);
        const playerDied = tickCombat(state, subDt, mods, ev, rng);
        if (playerDied && !state.activeCombat) {
          died = true;
        }
        tickCultivatingPlots(state, subDt, mods, ev, rng);
        tickIncubatorSlots(state, subDt, ev, mods.eggHatchSpeedMult ?? 1);
      }
    } else if (state.activeTask) {
      // Sub-step skilling in <=15s slices (and split exactly at frenzy boundary) so Frenzy never loops 100% uptime!
      let rem = stepMs;
      let guard = 0;
      while (rem > 0 && guard < 40) {
        guard += 1;
        if (!state.activeTask) {
          tickSharedOfflineTimers(state, rem);
          tickCultivatingPlots(state, rem, getMods(simNow), ev, rng);
          tickIncubatorSlots(state, rem, ev, getMods(simNow).eggHatchSpeedMult ?? 1);
          break;
        }
        let subDt = Math.min(rem, 15_000);
        if (state.frenzyRemainingMs > 0 && state.frenzyRemainingMs < subDt) {
          subDt = state.frenzyRemainingMs;
        }
        const mods = getMods(simNow);
        const prevSoundsLen = ev.sounds.length;
        tickSkillTask(state, subDt, mods, ev, rng);
        tickIncubatorSlots(state, subDt, ev, mods.eggHatchSpeedMult ?? 1);
        // Firemaking/phoenixWard cooldown still tick outside tickSkillTask
        if ((state.phoenixWardCooldownMs ?? 0) > 0) {
          state.phoenixWardCooldownMs = Math.max(0, (state.phoenixWardCooldownMs ?? 0) - subDt);
        }
        // Mirror online Auto Quick Dash during offline Acrobatics
        const autoDashRank = state.qolUpgrades.qol_auto_quick_dash ?? 0;
        if (
          state.activeTask?.skillId === 'agility' &&
          autoDashRank >= 1 &&
          state.autoQuickDashEnabled !== false &&
          (state.agilityDashCooldownMs ?? 0) <= 0
        ) {
          const dashTrial = AGILITY_TRIALS_BY_ID[state.agilityTrialId];
          if (dashTrial && state.skills.agility.level >= dashTrial.levelReq) {
            resolveAgilityTrialRun(state, dashTrial.id, mods, ev, rng);
            state.agilityDashCooldownMs = autoDashRank >= 3 ? 4000 : autoDashRank === 2 ? 6000 : 8000;
          }
        }
        if (!state.activeTask && ev.sounds.slice(prevSoundsLen).includes('death')) {
          died = true;
        }
        rem -= subDt;
      }
    } else {
      tickSharedOfflineTimers(state, stepMs);
      tickCultivatingPlots(state, stepMs, getMods(simNow), ev, rng);
      tickIncubatorSlots(state, stepMs, ev, getMods(simNow).eggHatchSpeedMult ?? 1);
    }

    state.totalPlaytimeMs += stepMs;
    state.totalTimePlayedRebirthMs += stepMs;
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
    eggsReady: ev.eggsReady,
    sovereignSealsGained: ev.sovereignSealsGained,
    autoSoldCount: ev.autoSoldCount,
    autoSoldGold: ev.autoSoldGold,
    autoSalvagedCount: ev.autoSalvagedCount,
    rareHighlights: ev.rareHighlights,
  };
}
