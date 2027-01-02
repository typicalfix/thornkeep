import React, { useMemo, useState } from 'react';
import { BookOpen, Compass, Cookie, Sparkles, Zap } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { getActionsForSkill } from '../data/actions';
import {
  BEAST_BAIT_BY_ACTION,
  BEAST_EXPEDITIONS,
  BEAST_EXPEDITIONS_BY_ID,
  BEASTCRAFT_SUPPORT_PET_LEVEL,
  createDefaultBeastExpeditions,
  EGG_SHARD_RECIPES,
  EGG_SHARDS_PER_EGG,
  getBeastcraftPassiveBonus,
  getExpeditionDurationMs,
  getExpeditionSpeedMult,
  getHighestUnlockedExpeditionId,
  getUnlockedBeastExpeditionSlots,
  PET_TREATS,
  pickLowestBondAvailablePet,
  sortPetsByLowestBond,
} from '../data/beastcraft';
import { ITEMS } from '../data/items';
import { getPetBondInfo, PET_BOND_THRESHOLDS } from '../data/progressionSystems';
import { PETS } from '../data/realmSystems';
import { SKILLS } from '../data/skills';
import { formatDuration, formatNumber, skillProgressPct, xpForLevel } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { getCachedUiModifiers } from '../engine/modifiers';
import { getEffectivePetChance, getExpeditionPetBaseChance, getOwnedQty } from '../engine/skillEngine';
import type { BeastExpeditionId } from '../types/game';
import { Sprite } from './Sprite';

type TabId = 'taming' | 'expeditions' | 'treats';

export const BeastcraftView: React.FC = () => {
  const {
    state,
    startSkillAction,
    stopActivity,
    toggleBeastcraftBait,
    toggleBeastAutoDispatch,
    startBeastExpedition,
    dispatchAllIdleExpeditionsLowestBond,
    claimBeastExpeditionSlot,
    claimAllReadyExpeditions,
    craftPetTreat,
    feedPetTreat,
    assembleEggFromShards,
    assembleAllEggShards,
    openWikiTarget,
    updateSettings,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      startSkillAction: s.startSkillAction,
      stopActivity: s.stopActivity,
      toggleBeastcraftBait: s.toggleBeastcraftBait,
      toggleBeastAutoDispatch: s.toggleBeastAutoDispatch,
      startBeastExpedition: s.startBeastExpedition,
      dispatchAllIdleExpeditionsLowestBond: s.dispatchAllIdleExpeditionsLowestBond,
      claimBeastExpeditionSlot: s.claimBeastExpeditionSlot,
      claimAllReadyExpeditions: s.claimAllReadyExpeditions,
      craftPetTreat: s.craftPetTreat,
      feedPetTreat: s.feedPetTreat,
      assembleEggFromShards: s.assembleEggFromShards,
      assembleAllEggShards: s.assembleAllEggShards,
      openWikiTarget: s.openWikiTarget,
      updateSettings: s.updateSettings,
    })),
  );

  const [tab, setTab] = useState<TabId>('taming');
  const [selectedMission, setSelectedMission] = useState<Record<number, BeastExpeditionId>>({});
  const [selectedPet, setSelectedPet] = useState<Record<number, string>>({});
  const [feedTargetPet, setFeedTargetPet] = useState<string>('');

  const def = SKILLS.beastcraft;
  const sk = state.skills.beastcraft ?? { xp: 0, level: 1 };
  const pct = skillProgressPct(sk.xp, sk.level);
  const nextXp = sk.level < 100 ? xpForLevel(sk.level + 1) : sk.xp;
  const mods = getCachedUiModifiers(state);
  const passive = getBeastcraftPassiveBonus(sk.level);
  const useBait = state.beastcraftUseBait !== false;

  const actions = useMemo(() => getActionsForSkill('beastcraft'), []);
  const xpMult = mods.skillXpMult('beastcraft');
  const intMult = mods.intervalMult('beastcraft');
  const sortByXpHr = state.settings.skillSortMode === 'xp_hr';
  const hideLocked = Boolean(state.settings.skillHideLocked);

  const bestXpHrId = useMemo(() => {
    let bestId = '';
    let bestRate = 0;
    for (const a of actions) {
      if (sk.level < a.levelReq) continue;
      const effInt = Math.max(700, Math.floor(a.baseIntervalMs * intMult));
      const rate = (a.xp * xpMult) / (effInt / 3_600_000);
      if (rate > bestRate) {
        bestRate = rate;
        bestId = a.id;
      }
    }
    return bestId;
  }, [actions, sk.level, xpMult, intMult]);

  const expeditions =
    Array.isArray(state.beastExpeditions) && state.beastExpeditions.length === 3
      ? state.beastExpeditions
      : createDefaultBeastExpeditions();
  const unlockedExpSlots = getUnlockedBeastExpeditionSlots(state);
  const readyExpCount = expeditions.filter((sl) => sl.missionId && sl.ready).length;
  const totalAssembleableEggs = EGG_SHARD_RECIPES.reduce(
    (sum, rec) => sum + Math.floor(getOwnedQty(state, rec.shardId) / rec.cost),
    0,
  );
  const autoDispatchOwned = (state.qolUpgrades.qol_beast_auto_dispatch ?? 0) >= 1;
  const expSpeedPct = Math.round((getExpeditionSpeedMult(state) - 1) * 100);
  const busyPetIds = new Set(expeditions.filter((sl) => sl.missionId && sl.petId).map((sl) => sl.petId as string));
  const sortedOwnedPetIds = sortPetsByLowestBond(state, state.ownedPets);
  const idleUnlockedCount = expeditions.filter((sl, i) => i < unlockedExpSlots && !sl.missionId).length;
  const highestUnlockedExpId = getHighestUnlockedExpeditionId(state);

  // Two-pass reservation: respect manual selections that are still free, then assign distinct lowest-Bond defaults
  const defaultPetBySlot: Record<number, string> = {};
  const reservedDefaultPets = new Set<string>(busyPetIds);
  for (let i = 0; i < unlockedExpSlots; i++) {
    if (expeditions[i]?.missionId) continue;
    const manual = selectedPet[i];
    if (manual && !busyPetIds.has(manual) && !reservedDefaultPets.has(manual)) {
      reservedDefaultPets.add(manual);
    }
  }
  for (let i = 0; i < unlockedExpSlots; i++) {
    if (expeditions[i]?.missionId) continue;
    const manual = selectedPet[i];
    if (manual && !busyPetIds.has(manual)) continue;
    const nextPet = sortedOwnedPetIds.find((pid) => !reservedDefaultPets.has(pid));
    if (nextPet) {
      defaultPetBySlot[i] = nextPet;
      reservedDefaultPets.add(nextPet);
    }
  }

  const resolvedFeedPet = state.ownedPets.includes(feedTargetPet)
    ? feedTargetPet
    : sortedOwnedPetIds[0] ?? state.activePetId ?? state.ownedPets[0] ?? '';

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', width: '100%' }}>
          <Sprite spriteKey="skill_beastcraft" size={50} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 className="page-title" style={{ margin: 0 }}>{def.name}</h1>
              <span className="badge badge-safe tabular" style={{ fontSize: 15, padding: '3px 10px' }}>
                Lv {sk.level}
              </span>
              <button
                type="button"
                className="btn btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => openWikiTarget({ tab: 'skills', skillId: 'beastcraft' })}
                title="Open Beastcraft in the main Wiki"
              >
                <BookOpen size={13} color="var(--gold-bright)" /> Wiki
              </button>
            </div>
            <p className="page-subtitle" style={{ marginTop: 4 }}>{def.description}</p>
            <div className="bar-track" style={{ height: 8, marginTop: 6, maxWidth: 420 }}>
              <div className="bar-fill" style={{ width: `${pct}%`, background: def.accentColor }} />
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }} className="tabular">
              {formatNumber(sk.xp)} / {formatNumber(nextXp)} XP ({pct.toFixed(1)}%)
            </div>
          </div>
        </div>
      </div>

      {/* Passive Scaling Summary */}
      <div className="panel" style={{ marginBottom: 14, padding: '10px 14px', display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', fontSize: 12.5 }}>
        <span className="badge badge-safe tabular">Pet Find +{passive.petChancePct.toFixed(1)}%</span>
        <span className="badge badge-violet tabular">Egg Hatch +{passive.eggHatchSpeedPct.toFixed(1)}%</span>
        <span className="badge badge-gold tabular">Bond XP +{passive.petBondXpPct.toFixed(1)}%</span>
        <span className="badge" style={{ borderColor: sk.level >= BEASTCRAFT_SUPPORT_PET_LEVEL ? 'rgba(92,224,157,0.5)' : undefined }}>
          {sk.level >= BEASTCRAFT_SUPPORT_PET_LEVEL
            ? '✓ Support Companion Slot Unlocked (70% / 80% Awakened)'
            : `Support Companion Slot unlocks at Lv ${BEASTCRAFT_SUPPORT_PET_LEVEL}`}
        </span>
        {sk.level >= 100 && (
          <span className="badge badge-gold">★ Master: +25% Active Power · +15% Aura</span>
        )}
      </div>

      {/* Sub-tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`btn ${tab === 'taming' ? 'btn-emerald' : ''}`}
          onClick={() => setTab('taming')}
        >
          <Sparkles size={14} /> Taming Grounds
        </button>
        <button
          type="button"
          className={`btn ${tab === 'expeditions' ? 'btn-emerald' : ''}`}
          onClick={() => setTab('expeditions')}
        >
          <Compass size={14} /> Beast Expeditions {readyExpCount > 0 ? `(${readyExpCount} READY)` : ''}
        </button>
        <button
          type="button"
          className={`btn ${tab === 'treats' ? 'btn-emerald' : ''}`}
          onClick={() => setTab('treats')}
        >
          <Cookie size={14} /> Treats &amp; Egg Shards
          {totalAssembleableEggs > 0 && (
            <span className="badge badge-gold tabular" style={{ fontSize: 10, padding: '1px 6px', marginLeft: 2 }}>
              {totalAssembleableEggs} READY
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: TAMING GROUNDS */}
      {tab === 'taming' && (
        <div>
          <div className="panel" style={{ marginBottom: 12, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
              Base taming needs <strong>no mandatory materials</strong>. Toggle Optional Bait to spend surplus Fish, Pelts, Bones, or Crops for <strong>+50% XP</strong>, <strong>+50% Bond XP</strong>, and <strong>2× Egg Shard / Treat odds</strong>.
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className={`btn btn-sm ${sortByXpHr ? 'btn-gold' : ''}`}
                onClick={() => updateSettings({ skillSortMode: sortByXpHr ? 'level' : 'xp_hr' })}
                title="Sort taming actions by XP/hr (persisted across skills)"
              >
                <Zap size={12} /> Best XP/hr
              </button>
              <button
                type="button"
                className={`btn btn-sm ${hideLocked ? 'btn-gold' : ''}`}
                onClick={() => updateSettings({ skillHideLocked: !hideLocked })}
                title="Hide locked actions above your Beastcraft level (persisted across skills)"
              >
                Hide Locked: {hideLocked ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${useBait ? 'btn-emerald' : ''}`}
                onClick={toggleBeastcraftBait}
              >
                Optional Bait: {useBait ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 10 }}>
            {actions
              .map((act) => {
                const locked = sk.level < act.levelReq;
                const isRunning = state.activeTask?.skillId === 'beastcraft' && state.activeTask.actionId === act.id;
                const effInt = Math.max(700, Math.floor(act.baseIntervalMs * intMult));
                const bait = BEAST_BAIT_BY_ACTION[act.id];
                const baitOwned = bait ? getOwnedQty(state, bait.itemId) : 0;
                const willBait = useBait && baitOwned > 0;
                const effXp = Math.floor(act.xp * xpMult * (willBait ? 1.5 : 1));
                const xpHr = Math.round((effXp * 3_600_000) / effInt);
                const progressPct = isRunning && state.activeTask ? Math.min(100, (state.activeTask.progressMs / effInt) * 100) : 0;
                return { act, locked, isRunning, effInt, bait, baitOwned, willBait, effXp, xpHr, progressPct };
              })
              .filter((row) => !hideLocked || !row.locked || row.isRunning)
              .sort((a, b) => (sortByXpHr ? b.xpHr - a.xpHr : a.act.levelReq - b.act.levelReq))
              .map(({ act, locked, isRunning, effInt, bait, baitOwned, willBait, effXp, xpHr, progressPct }) => {

              return (
                <div
                  key={act.id}
                  className="card"
                  style={{
                    padding: 12,
                    opacity: locked ? 0.56 : 1,
                    borderColor: isRunning ? def.accentColor : undefined,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <Sprite spriteKey={act.spriteKey} filter={act.spriteFilter} size={40} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: 14 }}>{act.name}</span>
                        {act.id === bestXpHrId && !locked && (
                          <span className="badge badge-gold" style={{ fontSize: 10 }}>
                            <Zap size={10} /> BEST XP/HR
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        Lv {act.levelReq} · {act.category} · {(effInt / 1000).toFixed(2)}s
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-dim)' }} className="tabular">
                    <span>+{formatNumber(effXp)} XP {willBait ? <strong style={{ color: '#5ce09d' }}>(Bait)</strong> : null}</span>
                    <span style={{ color: '#7cc2f5' }}>{formatNumber(xpHr)}/hr</span>
                  </div>

                  {bait && (
                    <div style={{ fontSize: 11.5, color: baitOwned > 0 ? '#5ce09d' : 'var(--text-muted)' }}>
                      Bait: {bait.label} ({formatNumber(baitOwned)} owned)
                    </div>
                  )}

                  {act.bonusOutputs && act.bonusOutputs.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {act.bonusOutputs.map((bo) => (
                        <span key={bo.itemId} className="badge" style={{ fontSize: 10.5 }}>
                          {ITEMS[bo.itemId]?.name ?? bo.itemId} ({(Math.min(0.95, bo.chance * mods.dropRateMult * (willBait ? 2 : 1)) * 100).toFixed(bo.chance < 0.01 ? 2 : 1)}%)
                        </span>
                      ))}
                    </div>
                  )}

                  {(() => {
                    const tierPets = PETS.filter((p) => p.sourceSkill === 'beastcraft' && p.sourceActionIds?.includes(act.id));
                    if (tierPets.length === 0) return null;
                    return (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {tierPets.map((tp) => {
                          const owned = state.ownedPets.includes(tp.id);
                          const pct = getEffectivePetChance(tp.dropChance, mods.petChanceMult, 0, false).finalChance * 100;
                          return (
                            <span
                              key={tp.id}
                              className={`badge tabular ${owned ? 'badge-safe' : 'badge-violet'}`}
                              style={{ fontSize: 10, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                              title={`${tp.name}: ${tp.passiveLabel}`}
                            >
                              🐾 {tp.name} {owned ? '✓' : `(${pct.toFixed(2)}%)`}
                            </span>
                          );
                        })}
                      </div>
                    );
                  })()}

                  {isRunning && (
                    <div className="bar-track" style={{ height: 6 }}>
                      <div className="bar-fill" style={{ width: `${progressPct}%`, background: def.accentColor }} />
                    </div>
                  )}

                  <button
                    type="button"
                    className={`btn btn-sm ${isRunning ? 'btn-crimson' : 'btn-emerald'}`}
                    disabled={locked}
                    onClick={() => (isRunning ? stopActivity() : startSkillAction('beastcraft', act.id))}
                  >
                    {locked ? `Requires Lv ${act.levelReq}` : isRunning ? 'Stop' : 'Start Taming'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: BEAST EXPEDITIONS */}
      {tab === 'expeditions' && (
        <div>
          <div className="panel" style={{ marginBottom: 12, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
              Beast Expeditions run at <strong>100% real-time</strong> online &amp; offline. Assign any owned pet for <strong>+25% rewards</strong> &amp; bonus Bond XP!
              {expSpeedPct > 0 && (
                <span style={{ color: '#5ce09d' }}> (Expedition Speed: +{expSpeedPct}%)</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {idleUnlockedCount > 0 && (
                <button
                  type="button"
                  className="btn btn-sm btn-emerald"
                  onClick={() => {
                    dispatchAllIdleExpeditionsLowestBond(selectedMission);
                    setSelectedPet({});
                  }}
                >
                  Dispatch All Idle (Lowest Bond)
                </button>
              )}
              {readyExpCount > 0 && (
                <button type="button" className="btn btn-sm btn-gold" onClick={claimAllReadyExpeditions}>
                  Claim All Ready ({readyExpCount})
                </button>
              )}
              {autoDispatchOwned && (
                <button
                  type="button"
                  className={`btn btn-sm ${state.beastAutoDispatch ? 'btn-emerald' : ''}`}
                  onClick={toggleBeastAutoDispatch}
                  title="Automatically fills idle slots, claims finished runs, and rotates to your lowest-Bond available pets."
                >
                  Auto-Dispatch: {state.beastAutoDispatch ? 'ON' : 'OFF'}
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
            {expeditions.map((slot, idx) => {
              const unlocked = idx < unlockedExpSlots;
              const unlockHint = idx === 1 ? 'Beastcraft Lv 40 or Sanctuary Expansion' : 'Beastcraft Lv 80, R1+, or Sanctuary Expansion Lv 2';
              const activeMission = slot.missionId ? BEAST_EXPEDITIONS_BY_ID[slot.missionId] : null;
              const assignedPet = slot.petId ? PETS.find((p) => p.id === slot.petId) : null;
              const expPct = slot.durationMs > 0 ? Math.min(100, (slot.elapsedMs / slot.durationMs) * 100) : 0;
              const remMs = Math.max(0, slot.durationMs - slot.elapsedMs);
              const pickId = selectedMission[idx] ?? highestUnlockedExpId;
              const manualPet = selectedPet[idx];
              const pickPet = manualPet !== undefined && !(manualPet && busyPetIds.has(manualPet))
                ? manualPet
                : (defaultPetBySlot[idx] ?? '');

              return (
                <div key={idx} className="panel" style={{ padding: 14, opacity: unlocked ? 1 : 0.6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <h3 style={{ margin: 0, fontSize: 14.5 }}>Expedition Slot {idx + 1}</h3>
                    {!unlocked ? (
                      <span className="badge">Locked</span>
                    ) : slot.ready ? (
                      <span className="badge badge-gold">READY</span>
                    ) : activeMission ? (
                      <span className="badge badge-safe tabular">{formatDuration(remMs)}</span>
                    ) : (
                      <span className="badge">Idle</span>
                    )}
                  </div>

                  {!unlocked ? (
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Unlocks at: {unlockHint}</div>
                  ) : activeMission ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ fontWeight: 700, color: activeMission.color }}>{activeMission.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{activeMission.description}</div>
                      {assignedPet && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#5ce09d' }}>
                          <Sprite spriteKey={assignedPet.spriteKey} filter={assignedPet.spriteFilter} size={22} />
                          <span>{assignedPet.name} (+25% Rewards &amp; +{activeMission.bondXpForPet} Bond XP)</span>
                        </div>
                      )}
                      <div className="bar-track" style={{ height: 8 }}>
                        <div className="bar-fill" style={{ width: `${expPct}%`, background: slot.ready ? 'var(--gold-bright)' : activeMission.color }} />
                      </div>
                      {slot.ready ? (
                        <button type="button" className="btn btn-gold" onClick={() => claimBeastExpeditionSlot(idx)}>
                          Claim Rewards
                        </button>
                      ) : (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }} className="tabular">
                          {expPct.toFixed(0)}% complete · {formatDuration(remMs)} remaining
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <select
                        className="sort-select"
                        value={pickId}
                        onChange={(e) => setSelectedMission((p) => ({ ...p, [idx]: e.target.value as BeastExpeditionId }))}
                      >
                        {BEAST_EXPEDITIONS.map((m) => (
                          <option key={m.id} value={m.id} disabled={sk.level < m.levelReq}>
                            {m.name} (Lv {m.levelReq} · {Math.round(getExpeditionDurationMs(state, m.durationMs) / 60_000)}m)
                          </option>
                        ))}
                      </select>
                      {(() => {
                        const expPets = PETS.filter((p) => p.sourceExpeditionId === pickId);
                        if (expPets.length === 0) return null;
                        const expBase = getExpeditionPetBaseChance(pickId);
                        const pct = getEffectivePetChance(expBase, mods.petChanceMult, 0, false).finalChance * 100;
                        return (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {expPets.map((ep) => {
                              const owned = state.ownedPets.includes(ep.id);
                              return (
                                <span
                                  key={ep.id}
                                  className={`badge tabular ${owned ? 'badge-safe' : 'badge-violet'}`}
                                  style={{ fontSize: 10 }}
                                  title={`${ep.name}: ${ep.passiveLabel}`}
                                >
                                  🐾 {ep.name} {owned ? '✓' : `(${pct.toFixed(2)}%/run)`}
                                </span>
                              );
                            })}
                          </div>
                        );
                      })()}
                      <select
                        className="sort-select"
                        value={pickPet}
                        onChange={(e) => setSelectedPet((p) => ({ ...p, [idx]: e.target.value }))}
                      >
                        <option value="">No Pet (Base Rewards)</option>
                        {sortedOwnedPetIds.map((pid) => {
                          const p = PETS.find((x) => x.id === pid);
                          const busy = busyPetIds.has(pid);
                          const b = getPetBondInfo(state.petBondXp?.[pid] ?? 0);
                          return p ? (
                            <option key={pid} value={pid} disabled={busy}>
                              {p.name} — Bond Lv {b.rank}/10{b.rank >= 10 ? ' (Max)' : ''}{busy ? ' (Exploring)' : ' (+25% Rewards)'}
                            </option>
                          ) : null;
                        })}
                      </select>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-emerald"
                          style={{ flex: 1 }}
                          disabled={sk.level < (BEAST_EXPEDITIONS_BY_ID[pickId]?.levelReq ?? 1) || Boolean(pickPet && busyPetIds.has(pickPet))}
                          onClick={() => {
                            startBeastExpedition(idx, pickId, pickPet || null);
                            setSelectedPet((p) => {
                              const next = { ...p };
                              delete next[idx];
                              return next;
                            });
                          }}
                        >
                          Dispatch Expedition
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={sk.level < (BEAST_EXPEDITIONS_BY_ID[pickId]?.levelReq ?? 1) || !pickLowestBondAvailablePet(state, idx)}
                          onClick={() => {
                            startBeastExpedition(idx, pickId, pickLowestBondAvailablePet(state, idx));
                            setSelectedPet((p) => {
                              const next = { ...p };
                              delete next[idx];
                              return next;
                            });
                          }}
                          title="Immediately dispatch with your lowest-Bond available pet."
                        >
                          Send Lowest Bond
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: TREATS & EGG SHARDS */}
      {tab === 'treats' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Egg Shard Assembly */}
          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
              <div>
                <h3 style={{ margin: '0 0 4px', color: 'var(--gold-bright)' }}>Mystery Egg Shard Assembly</h3>
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-dim)' }}>
                  Combine <strong>{EGG_SHARDS_PER_EGG} shards</strong> into a guaranteed Mystery Egg (self-found &amp; Ironman-friendly).
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-gold"
                disabled={totalAssembleableEggs <= 0}
                onClick={assembleAllEggShards}
              >
                Assemble All Shards (×{totalAssembleableEggs})
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
              {EGG_SHARD_RECIPES.map((rec) => {
                const have = getOwnedQty(state, rec.shardId);
                const canCraft = Math.floor(have / rec.cost);
                return (
                  <div key={rec.shardId} className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Sprite spriteKey={rec.spriteKey} size={36} />
                      <div>
                        <div style={{ fontWeight: 700, color: rec.color }}>{rec.label}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }} className="tabular">
                          Shards: {have} / {rec.cost}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-emerald"
                        style={{ flex: 1 }}
                        disabled={canCraft < 1}
                        onClick={() => assembleEggFromShards(rec.shardId, 1)}
                      >
                        Assemble ×1 ({rec.cost})
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-gold"
                        style={{ flex: 1 }}
                        disabled={canCraft < 1}
                        onClick={() => assembleEggFromShards(rec.shardId, canCraft)}
                      >
                        Assemble All (×{canCraft})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pet Treat Crafting & Feeding */}
          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
              <div>
                <h3 style={{ margin: 0, color: '#5ce09d' }}>Pet Treats (Craft &amp; Feed)</h3>
                <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--text-dim)' }}>
                  Turn surplus Fish, Pelts, Herbs &amp; Ember Dust into Pet Bond XP. Feeding also grants a little Beastcraft XP.
                </p>
              </div>
              {state.ownedPets.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Feed Pet:</span>
                  <select className="sort-select" style={{ width: 'auto' }} value={resolvedFeedPet} onChange={(e) => setFeedTargetPet(e.target.value)}>
                    {sortedOwnedPetIds.map((pid) => {
                      const p = PETS.find((x) => x.id === pid);
                      if (!p) return null;
                      const b = getPetBondInfo(state.petBondXp?.[pid] ?? 0);
                      return <option key={pid} value={pid}>{p.name} (Bond Lv {b.rank}/10{b.rank >= 10 ? ' Max' : ''})</option>;
                    })}
                  </select>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 10 }}>
              {PET_TREATS.map((tr) => {
                const locked = sk.level < tr.levelReq;
                const owned = getOwnedQty(state, tr.id);
                const maxCraft = Math.min(...tr.inputs.map((i) => Math.floor(getOwnedQty(state, i.itemId) / i.qty)));
                return (
                  <div key={tr.id} className={`card rarity-${tr.rarity}`} style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Sprite spriteKey={tr.spriteKey} size={36} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700 }}>{tr.name}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          Lv {tr.levelReq} · Owned: <strong className="tabular">{owned}</strong>
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: '#5ce09d' }}>{tr.description}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                      Recipe: {tr.inputs.map((i) => `${i.qty}× ${ITEMS[i.itemId]?.name ?? i.itemId} (${getOwnedQty(state, i.itemId)})`).join(' · ')}
                    </div>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        disabled={locked || maxCraft < 1}
                        onClick={() => craftPetTreat(tr.id, 1)}
                      >
                        Craft ×1
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        disabled={locked || maxCraft < 1}
                        onClick={() => craftPetTreat(tr.id, Math.min(10, maxCraft))}
                      >
                        Craft ×{Math.max(1, Math.min(10, maxCraft))}
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                    {(() => {
                      const targetBond = getPetBondInfo(state.petBondXp?.[resolvedFeedPet] ?? 0);
                      if (targetBond.rank >= 10) {
                        return (
                          <span className="badge badge-gold" style={{ fontSize: 10.5, alignSelf: 'center' }}>
                            Max Bond Lv 10 ✓
                          </span>
                        );
                      }
                      const bondMult = mods.petBondXpMult ?? 1;
                      const maxThreshold = PET_BOND_THRESHOLDS[PET_BOND_THRESHOLDS.length - 1];
                      let allQty = owned;
                      for (let n = 1; n <= owned; n++) {
                        if (targetBond.xp + Math.round(tr.bondXp * n * bondMult) >= maxThreshold) {
                          allQty = n;
                          break;
                        }
                      }
                      return (
                        <>
                          <button
                            type="button"
                            className="btn btn-sm btn-emerald"
                            disabled={owned < 1 || !resolvedFeedPet}
                            onClick={() => feedPetTreat(resolvedFeedPet, tr.id, 1)}
                          >
                            Feed ×1
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-emerald"
                            disabled={owned < 1 || !resolvedFeedPet}
                            onClick={() => feedPetTreat(resolvedFeedPet, tr.id, 5)}
                          >
                            ×5
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-emerald"
                            disabled={owned < 1 || !resolvedFeedPet}
                            onClick={() => feedPetTreat(resolvedFeedPet, tr.id, 10)}
                          >
                            ×10
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-gold"
                            disabled={owned < 1 || !resolvedFeedPet}
                            onClick={() => feedPetTreat(resolvedFeedPet, tr.id, allQty)}
                            title={`Feeds exact count (${allQty}×) to reach Bond Lv 10.`}
                          >
                            All (×{Math.max(1, allQty)})
                          </button>
                        </>
                      );
                    })()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
