import React from 'react';
import { Award, BookOpen, Flame, Lock, Sparkles, X } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { ITEMS } from '../data/items';
import { getSkillPassiveSummary } from '../data/skillPassives';
import { SKILLS } from '../data/skills';
import { BLESSING_PRESET_META, getBlessingSlotBreakdown, PRAYERS, PRAYERS_BY_ID } from '../data/supportSystems';
import type { BlessingPresetKey } from '../types/game';
import { formatDuration, formatNumber, skillProgressPct, xpForLevel } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { getCachedUiModifiers } from '../engine/modifiers';
import { getOwnedQty } from '../engine/skillEngine';
import { Sprite } from './Sprite';
import { Tooltip } from './Tooltip';

export const BlessingsView: React.FC = () => {
  const {
    state,
    setView,
    togglePrayer,
    saveBlessingPreset,
    applyBlessingPreset,
    clearBlessingPreset,
    toggleAutoSwitchBlessings,
    buryBones,
    toggleAutoBuryBones,
    openWikiTarget,
    updateSettings,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      togglePrayer: s.togglePrayer,
      saveBlessingPreset: s.saveBlessingPreset,
      applyBlessingPreset: s.applyBlessingPreset,
      clearBlessingPreset: s.clearBlessingPreset,
      toggleAutoSwitchBlessings: s.toggleAutoSwitchBlessings,
      buryBones: s.buryBones,
      toggleAutoBuryBones: s.toggleAutoBuryBones,
      openWikiTarget: s.openWikiTarget,
      updateSettings: s.updateSettings,
    })),
  );
  const hideLocked = Boolean(state.settings.skillHideLocked);

  const mods = getCachedUiModifiers(state);
  const def = SKILLS.prayer;
  const s = state.skills.prayer;
  const xpPct = skillProgressPct(s.xp, s.level);
  const nextXp = s.level < 100 ? xpForLevel(s.level + 1) : s.xp;
  const pInfo = getSkillPassiveSummary(state, 'prayer');
  const slotInfo = getBlessingSlotBreakdown(state);
  const activeCount = state.activePrayers.length;
  const atCap = activeCount >= slotInfo.max;

  const activeCombatDrainPerAttack = state.activePrayers.reduce((sum, pid) => {
    const pr = PRAYERS_BY_ID[pid];
    return sum + (pr && pr.category !== 'skilling' ? pr.costPerAttack * mods.prayerCostMult : 0);
  }, 0);
  const ptsPerSec = activeCombatDrainPerAttack / Math.max(0.5, mods.attackIntervalMs / 1000);
  const estRemainingMs = ptsPerSec > 0 ? (state.prayerPoints / ptsPerSec) * 1000 : 0;

  const ownedQtyOf = (id: string) => getOwnedQty(state, id);
  const allOwnedIds = Array.from(new Set([...Object.keys(state.bank), ...Object.keys(state.inventory ?? {})]));
  const ownedBones = allOwnedIds
    .filter((id) => ITEMS[id]?.kind === 'bone' && ownedQtyOf(id) > 0)
    .sort((a, b) => (ITEMS[b]?.prayerRestore ?? 0) - (ITEMS[a]?.prayerRestore ?? 0));
  const bestBoneId = ownedBones[0];
  const autoBuryOwned = (state.qolUpgrades.qol_auto_bury ?? 0) >= 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Blessing Presets & Auto-Switch */}
      <div className="panel" style={{ padding: '12px 14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--gold-bright)' }}>
              Blessing Presets &amp; Auto-Switch
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
              Automatically swaps to your saved <strong>Melee / Archery / Sorcery</strong> preset in combat and your <strong>Skilling</strong> preset when training — always disabling opposite-category vows so points are never wasted.
            </div>
          </div>
          <button
            type="button"
            className={`btn btn-sm ${state.autoSwitchBlessingsEnabled !== false ? 'btn-emerald' : ''}`}
            onClick={toggleAutoSwitchBlessings}
          >
            Auto-Switch: {state.autoSwitchBlessingsEnabled !== false ? 'ON' : 'OFF'}
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8 }}>
          {(['melee', 'ranged', 'magic', 'skilling'] as BlessingPresetKey[]).map((key) => {
            const meta = BLESSING_PRESET_META[key];
            const saved = state.blessingPresets?.[key] ?? [];
            return (
              <div
                key={key}
                className="card"
                style={{ padding: '9px 11px', borderColor: `${meta.color}55`, display: 'flex', flexDirection: 'column', gap: 7 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <strong style={{ color: meta.color, fontSize: 13 }}>{meta.label} Preset</strong>
                  <span className="badge" style={{ fontSize: 10 }}>
                    {saved.length > 0 ? `${saved.length} saved` : 'Auto-clear only'}
                  </span>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)', minHeight: 28 }}>
                  {saved.length > 0
                    ? saved.map((id) => PRAYERS_BY_ID[id]?.name ?? id).join(' · ')
                    : `No ${meta.label} vows saved yet. Activate ${meta.category === 'skilling' ? 'Skilling' : 'Combat'} vows and click Save.`}
                </div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-sm btn-gold" style={{ flex: 1 }} onClick={() => saveBlessingPreset(key)}>
                    Save Current
                  </button>
                  <button type="button" className="btn btn-sm" style={{ flex: 1 }} onClick={() => applyBlessingPreset(key)}>
                    Apply
                  </button>
                  {saved.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ padding: '2px 7px' }}
                      onClick={() => clearBlessingPreset(key)}
                      title={`Clear ${meta.label} Preset`}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Skill Banner */}
      <div className="page-header" style={{ padding: '12px 16px', marginBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              background: 'rgba(0,0,0,0.45)',
              border: `1px solid ${def.accentColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Sprite spriteKey="skill_prayer" size={40} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 className="page-title" style={{ fontSize: 20, margin: 0 }}>{def.name}</h1>
              <span
                className="tabular"
                style={{
                  fontSize: 16,
                  fontWeight: 900,
                  color: s.level >= 100 ? '#ffe484' : 'var(--gold-bright)',
                  background: 'rgba(212,168,79,0.16)',
                  border: '1px solid var(--border-gold)',
                  borderRadius: 8,
                  padding: '2px 10px',
                }}
              >
                Lv {s.level} / 100
              </span>
              <button
                type="button"
                className="btn btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => openWikiTarget({ tab: 'skills', skillId: 'prayer' })}
                title="Open Blessings in the main Wiki"
              >
                <BookOpen size={13} color="var(--gold-bright)" /> Wiki
              </button>
            </div>
            <p className="page-subtitle" style={{ fontSize: 13 }}>{def.description}</p>
            <div style={{ display: 'flex', gap: 6, marginTop: 5, flexWrap: 'wrap' }}>
              <span className="badge badge-gold tabular">
                Pool: {Math.floor(state.prayerPoints)} / {mods.maxPrayer} pts
              </span>
              <span className={`badge tabular ${atCap ? 'badge-violet' : 'badge-safe'}`}>
                Active Slots: {activeCount} / {slotInfo.max}
              </span>
              <span className="badge tabular" style={{ background: 'rgba(84,168,232,0.14)', color: '#7cc2f5', borderColor: 'rgba(84,168,232,0.35)' }}>
                Combat Drain: {ptsPerSec.toFixed(2)} pts/sec{ptsPerSec > 0 ? ` (~${formatDuration(estRemainingMs)})` : ''}
              </span>
            </div>
          </div>
        </div>

        <div style={{ minWidth: 215, textAlign: 'right' }}>
          <div className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)' }}>
            {formatNumber(s.xp)} / {formatNumber(nextXp)} XP ({xpPct.toFixed(1)}%)
          </div>
          <div className="bar-track" style={{ marginTop: 4, height: 9 }}>
            <div className="bar-fill" style={{ width: `${xpPct}%`, background: def.accentColor }} />
          </div>
          <div style={{ fontSize: 12, color: s.level >= 100 ? 'var(--gold-bright)' : 'var(--text-muted)', marginTop: 4 }}>
            {s.level >= 100 ? `★ Master Perk Active: ${def.masterPerk}` : `Lv 100 Perk: ${def.masterPerk}`}
          </div>
        </div>
      </div>

      {/* Level Passives */}
      <div className="skill-passive-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', flex: 1 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 800, color: 'var(--gold-bright)' }}>
            <Award size={13} /> Level Passives:
          </span>
          {pInfo.liveBadges.map((b) => (
            <span key={b} className="item-stat-pill mod tabular">{b}</span>
          ))}
        </div>
        <div style={{ fontSize: 13, color: pInfo.masterUnlocked ? 'var(--emerald)' : 'var(--text-dim)' }}>
          <strong>{pInfo.masterUnlocked ? '★ Lv 100 Master Perk Active:' : 'Lv 100 Master Perk:'}</strong> {pInfo.masterPerk}
        </div>
      </div>

      {/* Active Blessing Slots Bar */}
      <div className="panel" style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Sparkles size={15} color="var(--gold-bright)" />
            <strong style={{ color: 'var(--gold-bright)', fontSize: 14 }}>
              Active Blessing Slots ({activeCount} / {slotInfo.max})
            </strong>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {slotInfo.slots.map((sl, idx) => {
                const filled = idx < activeCount;
                return (
                  <Tooltip key={sl.label} title={sl.label} lines={[sl.unlocked ? (filled ? 'Occupied by an active blessing.' : 'Empty slot — ready to equip.') : `Locked: ${sl.requirement}`]}>
                    <span
                      className={`badge ${!sl.unlocked ? '' : filled ? 'badge-gold' : 'badge-safe'}`}
                      style={{
                        fontSize: 11,
                        opacity: sl.unlocked ? 1 : 0.55,
                        cursor: 'help',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      {!sl.unlocked && <Lock size={10} />}
                      {sl.unlocked ? (filled ? '◆ Active' : '◇ Empty') : sl.label.split(' ')[1]}
                    </span>
                  </Tooltip>
                );
              })}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className={`btn btn-sm ${hideLocked ? 'btn-gold' : ''}`}
              onClick={() => updateSettings({ skillHideLocked: !hideLocked })}
              title="Hide locked blessings above your Blessings level (persisted across skills)"
            >
              Hide Locked: {hideLocked ? 'ON' : 'OFF'}
            </button>
            {(state.slayerUpgrades?.slayerBlessingSlot ?? 0) < 1 && (state.qolUpgrades?.qol_blessing_slot ?? 0) < 1 && (
              <button type="button" className="btn btn-sm btn-gold" onClick={() => setView('combat')}>
                Unlock Slot 2 (Bounty Shop) →
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 12.5 }}>
          {activeCount === 0 ? (
            <span style={{ color: 'var(--text-muted)' }}>
              No blessings active. Click any Combat Vow or Skilling Hymn below to activate it.
              {atCap ? '' : ' Activating beyond your slot cap auto-replaces the oldest active blessing.'}
            </span>
          ) : (
            state.activePrayers.map((pid) => {
              const pr = PRAYERS_BY_ID[pid];
              if (!pr) return null;
              return (
                <span
                  key={pid}
                  className="status-chip"
                  style={{
                    borderColor: pr.category === 'skilling' ? 'var(--emerald)' : 'var(--border-gold)',
                    background: pr.category === 'skilling' ? 'rgba(52,194,125,0.14)' : 'rgba(212,168,79,0.14)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <strong>{pr.name}</strong>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {pr.category === 'skilling' ? 'Skilling' : 'Combat'}
                  </span>
                  <button
                    type="button"
                    onClick={() => togglePrayer(pid)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', padding: 0, display: 'inline-flex' }}
                    aria-label={`Deactivate ${pr.name}`}
                  >
                    <X size={12} />
                  </button>
                </span>
              );
            })
          )}
          {atCap && activeCount > 0 && (
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              · Clicking another blessing auto-replaces your oldest active vow.
            </span>
          )}
        </div>
      </div>

      {/* Main Split: Vows/Hymns + Bones */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Combat Vows */}
          {(() => {
            const allCombatVows = PRAYERS.filter((p) => p.category !== 'skilling');
            const visibleCombatVows = allCombatVows.filter((pr) => !hideLocked || s.level >= pr.levelReq || state.activePrayers.includes(pr.id));
            return (
              <div className="panel">
                <h3 style={{ margin: '0 0 6px', color: 'var(--gold-bright)' }}>
                  Combat Vows ({hideLocked ? `${visibleCombatVows.length}/${allCombatVows.length}` : allCombatVows.length})
                </h3>
                <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginBottom: 10 }}>
                  Active during Combat, Dungeons &amp; World Bosses. Fighting with vows active steadily grants Blessings XP.
                </div>
                <div className="grid-actions">
                  {visibleCombatVows.map((pr) => {
                    const active = state.activePrayers.includes(pr.id);
                    const locked = s.level < pr.levelReq;
                    return (
                      <button
                        key={pr.id}
                        type="button"
                        className={`card ${active ? 'active-card' : ''}`}
                        style={{ textAlign: 'left', cursor: locked ? 'not-allowed' : 'pointer', opacity: locked ? 0.5 : 1 }}
                        disabled={locked}
                        onClick={() => togglePrayer(pr.id)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <strong style={{ fontSize: 13, color: active ? 'var(--gold-bright)' : 'var(--text-main)' }}>
                            {active ? '◆ ' : ''}{pr.name}
                          </strong>
                          <span className={`badge tabular ${locked ? 'badge-lethal' : 'badge-gold'}`} style={{ fontSize: 11 }}>
                            Lv {pr.levelReq}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4 }}>{pr.description}</div>
                        <div className="tabular" style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                          {pr.costPerAttack > 0 ? `${pr.costPerAttack} pts/atk` : ''}
                          {pr.costPerAttack > 0 && pr.costPerHitTaken > 0 ? ' · ' : ''}
                          {pr.costPerHitTaken > 0 ? `${pr.costPerHitTaken} pts/hit` : ''}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Skilling Hymns */}
          {(() => {
            const allSkillingHymns = PRAYERS.filter((p) => p.category === 'skilling');
            const visibleSkillingHymns = allSkillingHymns.filter((pr) => !hideLocked || s.level >= pr.levelReq || state.activePrayers.includes(pr.id));
            return (
              <div className="panel">
                <h3 style={{ margin: '0 0 6px', color: '#5ce09d' }}>
                  Skilling Blessings ({hideLocked ? `${visibleSkillingHymns.length}/${allSkillingHymns.length}` : allSkillingHymns.length})
                </h3>
                <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginBottom: 10 }}>
                  Active during non-combat skilling actions. Shares your Active Blessing Slots with Combat Vows.
                </div>
                <div className="grid-actions">
                  {visibleSkillingHymns.map((pr) => {
                    const active = state.activePrayers.includes(pr.id);
                    const locked = s.level < pr.levelReq;
                    return (
                      <button
                        key={pr.id}
                        type="button"
                        className={`card ${active ? 'active-card' : ''}`}
                        style={{ textAlign: 'left', cursor: locked ? 'not-allowed' : 'pointer', opacity: locked ? 0.5 : 1, borderColor: active ? 'var(--emerald)' : undefined }}
                        disabled={locked}
                        onClick={() => togglePrayer(pr.id)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <strong style={{ fontSize: 13, color: active ? '#6ef0b4' : 'var(--text-main)' }}>
                            {active ? '✦ ' : ''}{pr.name}
                          </strong>
                          <span className={`badge tabular ${locked ? 'badge-lethal' : 'badge-safe'}`} style={{ fontSize: 11 }}>
                            Lv {pr.levelReq}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 4 }}>{pr.description}</div>
                        <div className="tabular" style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                          {pr.costPerSkillAction ?? 1} pts/action
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Bone Offerings Panel */}
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <div>
              <h3 style={{ margin: 0, color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Flame size={16} /> Bone Offerings (6 Tiers)
              </h3>
              <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginTop: 2 }}>
                Offered so far: <strong className="tabular">{formatNumber(state.bonesOffered ?? 0)}</strong> bones
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${autoBuryOwned && state.autoBuryBonesEnabled ? 'btn-emerald' : !autoBuryOwned ? 'btn-gold' : ''}`}
                onClick={() => {
                  if (!autoBuryOwned) setView('shop');
                  else toggleAutoBuryBones();
                }}
              >
                {autoBuryOwned
                  ? `Auto-Bury: ${state.autoBuryBonesEnabled ? 'ON' : 'OFF'}`
                  : 'Auto-Bury: Locked (Shop →)'}
              </button>
              {bestBoneId && (
                <button
                  type="button"
                  className="btn btn-sm btn-gold"
                  onClick={() => buryBones(bestBoneId, Math.min(10, ownedQtyOf(bestBoneId)))}
                  title={`Offers up to 10× ${ITEMS[bestBoneId]?.name}`}
                >
                  Offer Best ({ITEMS[bestBoneId]?.name})
                </button>
              )}
            </div>
          </div>

          {ownedBones.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 24, color: 'var(--text-dim)', fontSize: 13 }}>
              Defeat monsters or hunt beasts to collect Ancient, Crypt, Ashen, Dragon, Void-Touched &amp; Astral Relic Bones.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {ownedBones.map((bid) => {
                const item = ITEMS[bid];
                const qty = ownedQtyOf(bid);
                const ptsEach = Math.ceil((item.prayerRestore ?? 0) * 1.3);
                const xpEach = Math.floor((item.prayerRestore ?? 0) * 6.5 * mods.skillXpMult('prayer'));
                return (
                  <div key={bid} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={30} />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13.5 }}>{item.name} ×{formatNumber(qty)}</div>
                        <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                          +{ptsEach} Blessing Pts · +{formatNumber(xpEach)} XP each
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-sm btn-gold" onClick={() => buryBones(bid, 1)}>Offer 1</button>
                      <button type="button" className="btn btn-sm btn-emerald" onClick={() => buryBones(bid, 10)}>Offer 10</button>
                      <button type="button" className="btn btn-sm btn-violet" onClick={() => buryBones(bid, qty)}>Offer All</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
