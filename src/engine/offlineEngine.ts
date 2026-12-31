import { ACTIONS_BY_ID } from '../data/actions';
import { AGILITY_TRIALS_BY_ID } from '../data/agilityTrials';
import { DUNGEONS_BY_ID, MONSTERS, WORLD_BOSSES_BY_ID } from '../data/combat';
import { ITEMS } from '../data/items';
import { SKILLS } from '../data/skills';
import type { GameState, OfflineReport } from '../types/game';
import { tickCombat } from './combatEngine';
import { BASE_OFFLINE_EFFICIENCY, computeModifiers } from './modifiers';
import { AUTO_DISASSEMBLE_SPARE_ACTION_ID, parseDisassembleActionId } from './salvageEngine';
import { createEmptyTickEvents, resolveAgilityTrialRun, tickBeastExpeditions, tickCultivatingPlots, tickIncubatorSlots, tickSkillTask } from './skillEngine';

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
  const offlineEfficiency = baseMods.offlineEfficiency ?? BASE_OFFLINE_EFFICIENCY;
  const effectiveActionMs = Math.round(cappedMs * offlineEfficiency);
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
    const actionStepMs = stepMs * offlineEfficiency;

    if (state.activeCombat) {
      const subSteps = Math.max(1, Math.min(44, Math.ceil(stepMs / 2500)));
      const subActionDt = actionStepMs / subSteps;
      const subRealDt = stepMs / subSteps;
      for (let j = 0; j < subSteps; j++) {
        if (!state.activeCombat) {
          // Player died mid-chunk — continue decrementing shared real-time timers & farming/eggs!
          tickSharedOfflineTimers(state, subRealDt);
          tickCultivatingPlots(state, subRealDt, getMods(simNow), ev, rng);
          tickIncubatorSlots(state, subRealDt, ev, getMods(simNow).eggHatchSpeedMult ?? 1);
          tickBeastExpeditions(state, subRealDt, getMods(simNow), ev, rng);
          continue;
        }
        tickSharedOfflineTimers(state, subRealDt);
        const mods = getMods(simNow);
        const playerDied = tickCombat(state, subActionDt, mods, ev, rng);
        if (playerDied && !state.activeCombat) {
          died = true;
        }
        tickCultivatingPlots(state, subRealDt, mods, ev, rng);
        tickIncubatorSlots(state, subRealDt, ev, mods.eggHatchSpeedMult ?? 1);
        tickBeastExpeditions(state, subRealDt, mods, ev, rng);
      }
    } else if (state.activeTask) {
      // Sub-step skilling in <=15s slices at offlineEfficiency (split at frenzy boundary) so Frenzy never loops 100% uptime!
      // Farming plots & Egg Incubators stay at 100% real-time: tickSkillTask ticks Farming by actionStepMs, so top up the remainder once per chunk.
      let rem = actionStepMs;
      let farmTickedMs = 0;
      let guard = 0;
      while (rem > 0 && guard < 40) {
        guard += 1;
        if (!state.activeTask) {
          tickSharedOfflineTimers(state, rem);
          tickCultivatingPlots(state, rem, getMods(simNow), ev, rng);
          farmTickedMs += rem;
          break;
        }
        let subDt = Math.min(rem, 15_000);
        if (state.frenzyRemainingMs > 0 && state.frenzyRemainingMs < subDt) {
          subDt = state.frenzyRemainingMs;
        }
        const mods = getMods(simNow);
        const prevSoundsLen = ev.sounds.length;
        tickSkillTask(state, subDt, mods, ev, rng);
        farmTickedMs += subDt;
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
      const farmRemainderMs = Math.max(0, stepMs - farmTickedMs);
      if (farmRemainderMs > 0) {
        tickCultivatingPlots(state, farmRemainderMs, getMods(simNow), ev, rng);
      }
      tickIncubatorSlots(state, stepMs, ev, getMods(simNow).eggHatchSpeedMult ?? 1);
      tickBeastExpeditions(state, stepMs, getMods(simNow), ev, rng);
    } else {
      tickSharedOfflineTimers(state, stepMs);
      tickCultivatingPlots(state, stepMs, getMods(simNow), ev, rng);
      tickIncubatorSlots(state, stepMs, ev, getMods(simNow).eggHatchSpeedMult ?? 1);
      tickBeastExpeditions(state, stepMs, getMods(simNow), ev, rng);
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
    offlineEfficiency,
    effectiveActionMs,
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
