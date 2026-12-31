import React, { useMemo } from 'react';
import { Flame, Heart, Shield, Zap } from 'lucide-react';
import { AGILITY_TRIALS, STANCE_CONFIG } from '../data/agilityTrials';
import { ITEMS } from '../data/items';
import { formatNumber } from '../data/xp';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { getCachedUiModifiers, getEffectiveChestDropChance } from '../engine/modifiers';
import { calculateSkillingSafety, getAgilitySuccessBreakdown, getOwnedQty, getWayfaringTrapDamage } from '../engine/skillEngine';
import type { AgilityStance } from '../types/game';
import { Sprite } from './Sprite';
import { Tooltip } from './Tooltip';

export const AgilityView: React.FC = () => {
  const {
    state,
    setView,
    setAgilityTrial,
    setAgilityStance,
    agilityQuickDash,
    toggleAutoQuickDash,
    toggleAutoEquipSkillingGear,
    startSkillAction,
    stopActivity,
    toggleAutoEat,
    equipFood,
    manualEat,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      setAgilityTrial: s.setAgilityTrial,
      setAgilityStance: s.setAgilityStance,
      agilityQuickDash: s.agilityQuickDash,
      toggleAutoQuickDash: s.toggleAutoQuickDash,
      toggleAutoEquipSkillingGear: s.toggleAutoEquipSkillingGear,
      startSkillAction: s.startSkillAction,
      stopActivity: s.stopActivity,
      toggleAutoEat: s.toggleAutoEat,
      equipFood: s.equipFood,
      manualEat: s.manualEat,
    })),
  );

  const mods = getCachedUiModifiers(state);
  const s = state.skills.agility;
  const activeTrialId = state.agilityTrialId ?? 'trial_rooftops';
  const activeTrial = AGILITY_TRIALS.find((t) => t.id === activeTrialId) ?? AGILITY_TRIALS[0];
  const isRunning = state.activeTask?.skillId === 'agility';
  const stance = state.agilityStance ?? 'balanced';
  const stCfg = STANCE_CONFIG[stance];
  const dashCdMs = state.agilityDashCooldownMs ?? 0;
  const trialRank = Math.floor((state.agilityTrialsCompleted ?? 0) / 5);
  const intMs = Math.max(700, Math.floor(activeTrial.baseIntervalMs * mods.intervalMult('agility')));
  const runPct = isRunning ? Math.min(100, ((state.activeTask?.progressMs ?? 0) / intMs) * 100) : 0;

  const trapDmg = getWayfaringTrapDamage(stance, mods);
  const safety = calculateSkillingSafety(state, trapDmg, mods);
  const activeTrialBreakdown = getAgilitySuccessBreakdown(
    state,
    activeTrial.levelReq,
    stance,
    mods.agilityDodgeBonus ?? 0,
  );
  const ownedFoods = useMemo(() => {
    const ids = new Set<string>([...Object.keys(state.bank), ...Object.keys(state.inventory ?? {})]);
    return Array.from(ids)
      .filter((id) => getOwnedQty(state, id) > 0 && Boolean(ITEMS[id]?.healAmount))
      .sort((a, b) => (ITEMS[b].healAmount ?? 0) - (ITEMS[a].healAmount ?? 0));
  }, [state.bank, state.inventory]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header Banner */}
      <div className="page-header" style={{ flexWrap: 'wrap', marginBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sprite spriteKey="skill_agility" size={50} />
          <div>
            <h1 className="page-title">Acrobatics — Shadow Trials</h1>
            <p className="page-subtitle">
              Pick a risk/reward stance, chain Combo streaks (+5% XP &amp; Gold each, up to +50%), and use Quick Dash for bonus chests &amp; shiny luck!
            </p>
            <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-gold tabular">Lv {s.level}/100</span>
              <span className="badge badge-safe tabular">Combo: {state.agilityCombo ?? 0}/10 (Best {state.agilityBestCombo ?? 0})</span>
              <span className="badge badge-violet tabular">
                Trial Rank {trialRank} (+{Math.min(15, trialRank * 0.5).toFixed(1)}% Eva · -{Math.min(5, trialRank * 0.15).toFixed(1)}% Int · +{Math.min(6, Math.round(trialRank * 0.3 * 10) / 10)}% DMG · +{Math.min(4, Math.round(trialRank * 0.2 * 10) / 10)}% DR · +{Math.min(6, Math.round(trialRank * 0.3 * 10) / 10)}% Dbl)
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {(state.qolUpgrades.qol_auto_skilling_gear ?? 0) >= 1 && (
            <Tooltip
              title="Artisan's Wardrobe"
              subtitle={1 + (state.qolUpgrades.qol_equip_sets ?? 0) >= 5 ? 'Loadout #5 Ready' : 'Requires Loadout #5'}
              lines={[
                1 + (state.qolUpgrades.qol_equip_sets ?? 0) >= 5
                  ? 'Automatically equips Trailstrider & utility gear into Loadout #5 when starting Shadow Trials.'
                  : 'Unlock all 4 ranks of Armory Loadouts in the Shop to enable Loadout #5 auto-equipping.',
              ]}
            >
              <button
                type="button"
                className={`btn ${state.autoEquipSkillingGearEnabled !== false ? 'btn-emerald' : ''}`}
                onClick={toggleAutoEquipSkillingGear}
              >
                Auto-Outfit: {state.autoEquipSkillingGearEnabled !== false ? 'ON' : 'OFF'}
              </button>
            </Tooltip>
          )}
          {(state.qolUpgrades.qol_auto_quick_dash ?? 0) >= 1 && (
            <button
              type="button"
              className={`btn ${state.autoQuickDashEnabled !== false ? 'btn-emerald' : ''}`}
              onClick={toggleAutoQuickDash}
              title="Automatically triggers Quick Dash while training Acrobatics"
            >
              Auto-Dash ({(state.qolUpgrades.qol_auto_quick_dash ?? 0) >= 3 ? '4s' : (state.qolUpgrades.qol_auto_quick_dash ?? 0) === 2 ? '6s' : '8s'}): {state.autoQuickDashEnabled !== false ? 'ON' : 'OFF'}
            </button>
          )}
          <Tooltip
            title="Quick Dash!"
            subtitle={dashCdMs > 0 ? `Cooldown: ${(dashCdMs / 1000).toFixed(1)}s` : 'Ready to use'}
            accent="#c4a4fa"
            lines={[
              `Instantly resolves an extra run of ${activeTrial.name} using your active ${stCfg.label} Stance.`,
              'Great for stacking Combo faster and rolling bonus chests, gold, and shiny luck!',
            ]}
            footer="4.0s cooldown between dashes."
          >
            <button
              type="button"
              className="btn btn-violet"
              disabled={dashCdMs > 0 || s.level < activeTrial.levelReq}
              onClick={agilityQuickDash}
            >
              <Zap size={14} />
              {dashCdMs > 0 ? `Dash (${(dashCdMs / 1000).toFixed(1)}s)` : 'Quick Dash!'}
            </button>
          </Tooltip>
          <Tooltip
            title={isRunning ? 'Stop Shadow Trial' : 'Start Shadow Trial'}
            accent={isRunning ? '#f27c8b' : 'var(--gold-bright)'}
            lines={
              isRunning
                ? ['Stops automatic course laps immediately. Your Combo and Dodge Rank are kept.']
                : [`Begins repeating ${activeTrial.name} every ${(intMs / 1000).toFixed(2)}s for Acrobatics XP, Gold & Chests.`]
            }
          >
            <button
              type="button"
              className={`btn ${isRunning ? 'btn-crimson' : 'btn-gold'}`}
              disabled={s.level < activeTrial.levelReq}
              onClick={() => (isRunning ? stopActivity() : startSkillAction('agility', activeTrial.id))}
            >
              {isRunning ? 'Stop Trial' : 'Run Trial'}
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Survival & Auto-Heal Bar */}
      <div
        className="panel"
        style={{
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="badge badge-crimson tabular" style={{ fontSize: 13 }}>
            <Heart size={11} /> HP {state.currentHp}/{mods.maxHp}
          </span>
          <span className="badge tabular" style={{ fontSize: 13 }}>
            Trap Hit: ~{trapDmg} HP
          </span>
          <Tooltip
            title={`Acrobatics Safety: ${safety.status}`}
            subtitle={`${stCfg.label} Stance · Trap hit ~${trapDmg} HP`}
            accent={safety.status === 'SAFE' ? '#5ce09d' : safety.status === 'RISKY' ? '#f6d37f' : '#f27c8b'}
            lines={[
              mods.autoEatTier > 0
                ? `Auto-Heal threshold: ${safety.autoEatThresholdHp} HP (${Math.round(mods.autoEatThresholdPct * 100)}%)`
                : 'Buy Auto-Heal Mastery in the QoL Shop to auto-eat on trap hits.',
              safety.hasFood
                ? `Equipped food: ${ITEMS[state.equippedFoodId!]?.name} (×${getOwnedQty(state, state.equippedFoodId!)})`
                : 'No food equipped — equip food to avoid exhaustion.',
            ]}
          >
            <span
              className={`badge ${
                safety.status === 'SAFE' ? 'badge-safe' : safety.status === 'RISKY' ? 'badge-risky' : 'badge-lethal'
              }`}
              style={{ fontSize: 13, cursor: 'help' }}
            >
              {safety.status}
            </span>
          </Tooltip>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${mods.autoEatTier === 0 ? 'btn-gold' : state.autoEatEnabled ? 'btn-emerald' : ''}`}
            onClick={() => (mods.autoEatTier === 0 ? setView('shop') : toggleAutoEat())}
            title={
              mods.autoEatTier === 0
                ? 'Requires Auto-Heal Mastery — click to open the Shop'
                : 'Toggle automatic food eating during Acrobatics trials'
            }
          >
            <Heart size={12} />{' '}
            {mods.autoEatTier > 0
              ? `Auto-Heal T${mods.autoEatTier} (${Math.round(mods.autoEatThresholdPct * 100)}%): ${state.autoEatEnabled ? 'ON' : 'OFF'}`
              : 'Auto-Heal: Locked (Buy in Shop →)'}
          </button>
          <select
            value={state.equippedFoodId ?? ''}
            onChange={(e) => equipFood(e.target.value)}
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 6, padding: '4px 8px', fontSize: 13 }}
          >
            <option value="">Select Food</option>
            {ownedFoods.map((fid) => (
              <option key={fid} value={fid}>
                {ITEMS[fid]?.name} (+{ITEMS[fid]?.healAmount} HP) ×{getOwnedQty(state, fid)}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-sm btn-crimson" onClick={manualEat}>
            Eat
          </button>
        </div>
      </div>

      {/* Quick Dash Callout */}
      <div className="panel" style={{ padding: '10px 14px', borderColor: 'rgba(166,108,242,0.45)', fontSize: 12.5, color: 'var(--text-dim)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span>
          <strong style={{ color: '#d8beff' }}>⚡ Quick Dash:</strong> Fires an instant bonus lap using your current <strong>{stCfg.label}</strong> Stance (4s cooldown) to build Combo faster and roll extra chests &amp; Refinement Stones.
        </span>
        {(state.qolUpgrades.qol_auto_quick_dash ?? 0) < 1 && (
          <span style={{ color: 'var(--gold-bright)', fontSize: 12 }}>Unlock <strong>Auto-Dash Reflex</strong> in the Shop to automate it (8s / 6s / 4s)!</span>
        )}
      </div>

      {/* Live Passive Bonuses from Acrobatics Level */}
      <div className="panel" style={{ padding: '12px 16px' }}>
        <div style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--gold-bright)', marginBottom: 8 }}>
          Passive Acrobatics Bonuses (Active Everywhere · Lv {s.level})
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <span className="badge badge-safe tabular">+{(s.level * 0.25).toFixed(1)}% Evasion</span>
          <span className="badge badge-gold tabular">-{(s.level * 0.1).toFixed(1)}% Action Interval</span>
          <span className="badge badge-violet tabular">+{(s.level * 0.12).toFixed(1)}% Attack Speed</span>
          <span className="badge badge-gold tabular">+{(s.level * 0.2).toFixed(1)}% Gold Gain</span>
          <span className="badge badge-safe tabular">+{(s.level * 0.15).toFixed(1)}% Heisting Stealth</span>
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 6 }}>
          Every Acrobatics level permanently boosts all five stats above (stacks with Shadow Trials Dodge Rank &amp; Combo).
          {' '}
          <strong style={{ color: s.level >= 100 ? 'var(--emerald)' : 'var(--gold-bright)' }}>
            {s.level >= 100 ? '★ Lv 100 Master Perk Active:' : 'Lv 100 Master Perk:'}
          </strong>{' '}
          -5% Global Interval &amp; +15% Gold (+ Acrobatics Mantle).
        </div>
      </div>

      {/* Live Progress Bar */}
      <div className="panel" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, marginBottom: 6 }}>
          <span>
            Active Course: <strong style={{ color: 'var(--gold-bright)' }}>{activeTrial.name}</strong> ({stCfg.label} Stance)
          </span>
          <Tooltip
            title={`Success Chance: ${Math.round(activeTrialBreakdown.final * 100)}%`}
            accent={activeTrialBreakdown.final >= 0.8 ? '#5ce09d' : '#ffbe66'}
            lines={[
              `${stCfg.label} Stance Base: ${Math.round(activeTrialBreakdown.base * 100)}%`,
              `Trial Difficulty (Lv ${activeTrial.levelReq}): -${(activeTrialBreakdown.tierPenalty * 100).toFixed(1)}%`,
              `Over-leveling (Lv ${s.level} vs ${activeTrial.levelReq}): +${(activeTrialBreakdown.overLevelBonus * 100).toFixed(1)}%`,
              `Gear / Sets / Boots / Perks: +${(activeTrialBreakdown.gearAndPerkBonus * 100).toFixed(1)}%`,
              `Cap: ${Math.round(activeTrialBreakdown.minCap * 100)}%–${Math.round(activeTrialBreakdown.maxCap * 100)}%`,
            ]}
          >
            <span className="tabular" style={{ color: 'var(--text-dim)', cursor: 'help' }}>
              {(intMs / 1000).toFixed(2)}s / lap · {Math.round(activeTrialBreakdown.final * 100)}% success
            </span>
          </Tooltip>
        </div>
        <div className="bar-track" style={{ height: 10 }}>
          <div className="bar-fill" style={{ width: `${runPct}%`, background: 'linear-gradient(90deg, #3f9ec4, #7cc2f5)' }} />
        </div>
      </div>

      {/* Stance Selector (Risk vs Reward!) */}
      <div className="grid-3">
        {(['safe', 'balanced', 'reckless'] as AgilityStance[]).map((st) => {
          const cfg = STANCE_CONFIG[st];
          const active = stance === st;
          return (
            <button
              key={st}
              type="button"
              className={`card ${active ? 'active-card' : ''}`}
              style={{ textAlign: 'left', cursor: 'pointer', borderColor: active ? cfg.color : undefined }}
              onClick={() => setAgilityStance(st)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                {st === 'safe' && <Shield size={16} color={cfg.color} />}
                {st === 'balanced' && <Zap size={16} color={cfg.color} />}
                {st === 'reckless' && <Flame size={16} color={cfg.color} />}
                <span style={{ fontWeight: 700, fontSize: 14, color: cfg.color }}>{cfg.label} Stance</span>
                {active && <span className="badge badge-gold" style={{ marginLeft: 'auto', fontSize: 11 }}>ACTIVE</span>}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{cfg.desc}</div>
            </button>
          );
        })}
      </div>

      {/* 6 Trial Courses */}
      <div className="grid-actions">
        {AGILITY_TRIALS.map((tr) => {
          const unlocked = s.level >= tr.levelReq;
          const selected = activeTrialId === tr.id;
          const trBreakdown = getAgilitySuccessBreakdown(state, tr.levelReq, stance, mods.agilityDodgeBonus ?? 0);
          return (
            <div key={tr.id} className={`card ${selected ? 'active-card' : ''}`} style={{ opacity: unlocked ? 1 : 0.55 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Sprite spriteKey={tr.spriteKey} size={42} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>{tr.name}</span>
                    <span className="tabular" style={{ fontSize: 13, color: unlocked ? 'var(--gold)' : 'var(--crimson)' }}>
                      Lv {tr.levelReq}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{tr.description}</div>
                </div>
              </div>
              <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, color: 'var(--text-dim)', marginTop: 9, gap: 4, flexWrap: 'wrap' }}>
                <span>+{Math.floor(tr.xpReward * stCfg.rewardMult)} XP</span>
                <span>{formatNumber(Math.floor(tr.goldMin * stCfg.rewardMult))}–{formatNumber(Math.floor(tr.goldMax * stCfg.rewardMult))}g</span>
                <Tooltip
                  title={`${tr.name} (${stCfg.label}): ${Math.round(trBreakdown.final * 100)}%`}
                  accent={trBreakdown.final >= 0.8 ? '#5ce09d' : '#ffbe66'}
                  lines={[
                    `Stance Base: ${Math.round(trBreakdown.base * 100)}%`,
                    `Trial Difficulty (Lv ${tr.levelReq}): -${(trBreakdown.tierPenalty * 100).toFixed(1)}%`,
                    `Over-leveling (Lv ${s.level} vs ${tr.levelReq}): +${(trBreakdown.overLevelBonus * 100).toFixed(1)}%`,
                    `Gear / Sets / Boots / Perks: +${(trBreakdown.gearAndPerkBonus * 100).toFixed(1)}%`,
                    `Cap: ${Math.round(trBreakdown.minCap * 100)}%–${Math.round(trBreakdown.maxCap * 100)}%`,
                  ]}
                >
                  <span
                    className={`badge tabular ${trBreakdown.final >= 0.8 ? 'badge-safe' : 'badge-risky'}`}
                    style={{ fontSize: 11, padding: '1px 6px', cursor: 'help' }}
                  >
                    {Math.round(trBreakdown.final * 100)}% Success
                  </span>
                </Tooltip>
                <span>{(getEffectiveChestDropChance(tr.chestChance, mods.dropRateMult, { extraMult: stCfg.lootMult, isSkilling: true }) * 100).toFixed(1)}% chest</span>
              </div>
              <button
                type="button"
                className={`btn btn-sm ${selected ? 'btn-emerald' : 'btn-gold'}`}
                style={{ width: '100%', marginTop: 9 }}
                disabled={!unlocked}
                onClick={() => {
                  setAgilityTrial(tr.id);
                  startSkillAction('agility', tr.id);
                }}
              >
                {selected && isRunning ? 'Running ✓' : unlocked ? 'Select & Run' : `Requires Lv ${tr.levelReq}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
