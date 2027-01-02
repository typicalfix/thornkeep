import React from 'react';
import { Award, BookOpen, Check, Lock, Sprout, Zap } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { ALL_ITEMS, ITEMS } from '../data/items';
import { getSkillPassiveSummary } from '../data/skillPassives';
import { formatDuration, formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { findSeedSources } from '../engine/itemHelpers';
import { getCachedUiModifiers } from '../engine/modifiers';
import { Sprite } from './Sprite';

const PLOT_TYPES: Array<{ type: 'allotment' | 'herb' | 'spirit'; label: string }> = [
  { type: 'allotment', label: 'Allotment' },
  { type: 'herb', label: 'Herb' },
  { type: 'spirit', label: 'Spirit' },
];

export const CultivatingView: React.FC = () => {
  const {
    state,
    setView,
    plantSeed,
    harvestPlot,
    harvestAllPlots,
    unlockPlot,
    toggleAutoReplant,
    toggleAutoPlantEmpty,
    toggleAutoCompost,
    setFarmPreferredSeed,
    equipSkillingSetForSkill,
    openWikiTarget,
    updateSettings,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      plantSeed: s.plantSeed,
      harvestPlot: s.harvestPlot,
      harvestAllPlots: s.harvestAllPlots,
      unlockPlot: s.unlockPlot,
      toggleAutoReplant: s.toggleAutoReplant,
      toggleAutoPlantEmpty: s.toggleAutoPlantEmpty,
      toggleAutoCompost: s.toggleAutoCompost,
      setFarmPreferredSeed: s.setFarmPreferredSeed,
      equipSkillingSetForSkill: s.equipSkillingSetForSkill,
      openWikiTarget: s.openWikiTarget,
      updateSettings: s.updateSettings,
    })),
  );
  const mods = getCachedUiModifiers(state);
  const s = state.skills.cultivating;
  const sortByXpHr = state.settings.skillSortMode === 'xp_hr';
  const hideLocked = Boolean(state.settings.skillHideLocked);
  const seeds = ALL_ITEMS.filter((i) => i.kind === 'seed');
  const anyReady = state.cultivatingPlots.some((p) => p.ready);
  const sprinklerRank = state.qolUpgrades.qol_auto_replant ?? 0;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sprite spriteKey="skill_cultivating" size={48} />
          <div>
            <h1 className="page-title">Farming Plots</h1>
            <p className="page-subtitle">
              All plots grow in parallel in real time — even while fighting World Bosses or offline!
            </p>
            <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 4 }}>
              <strong>Allotment</strong> = Healing Food · <strong>Herb</strong> = Alchemy Herbs · <strong>Spirit</strong> = Endgame Fruit.
              Seeds drop from Logging, Hunting, Heisting, Chests &amp; Monsters.
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-gold tabular">Lv {s.level}/100</span>
              <span className="badge badge-safe tabular">Yield: {Math.round(mods.farmYieldMult * 100)}%</span>
              <span className="badge badge-violet tabular">Growth Speed: {Math.round(mods.farmSpeedMult * 100)}%</span>
              <span className={`badge tabular ${sprinklerRank >= 3 ? 'badge-safe' : 'badge-gold'}`}>
                Sprinkler Rune: Rank {sprinklerRank}/3
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            onClick={() => openWikiTarget({ tab: 'skills', skillId: 'cultivating' })}
            title="Open Farming in the main Wiki"
          >
            <BookOpen size={13} color="var(--gold-bright)" /> Wiki
          </button>
          {1 + (state.qolUpgrades.qol_equip_sets ?? 0) >= 4 && (
            <button
              type="button"
              className="btn btn-violet"
              onClick={() => equipSkillingSetForSkill('cultivating')}
              title="Equips your best owned Verdant Keeper pieces & skilling accessories into Loadout #4 and activates Set #4"
            >
              Equip Farming Set
            </button>
          )}
          <button
            type="button"
            className="btn btn-gold"
            onClick={() => {
              const emptyPlots = state.cultivatingPlots.filter((p) => p.unlocked && !p.seedId);
              const pool = new Map<string, number>();
              for (const sd of seeds) {
                pool.set(sd.id, (state.bank[sd.id] ?? 0) + (state.inventory?.[sd.id] ?? 0));
              }
              for (const plot of emptyPlots) {
                const best = seeds
                  .filter(
                    (sd) =>
                      sd.cropType === plot.plotType &&
                      s.level >= (sd.levelReq ?? 1) &&
                      (pool.get(sd.id) ?? 0) > 0,
                  )
                  .sort((a, b) => (b.farmXp ?? 0) - (a.farmXp ?? 0))[0];
                if (best) {
                  plantSeed(plot.id, best.id, false);
                  pool.set(best.id, Math.max(0, (pool.get(best.id) ?? 0) - 1));
                }
              }
            }}
            disabled={
              !state.cultivatingPlots.some(
                (p) =>
                  p.unlocked &&
                  !p.seedId &&
                  seeds.some(
                    (sd) =>
                      sd.cropType === p.plotType &&
                      s.level >= (sd.levelReq ?? 1) &&
                      (state.bank[sd.id] ?? 0) + (state.inventory?.[sd.id] ?? 0) > 0,
                  ),
              )
            }
            title="Automatically plants your highest-XP owned matching seed into every empty plot"
          >
            <Sprout size={14} /> Plant All Empty
          </button>
          <button type="button" className="btn btn-emerald" disabled={!anyReady} onClick={harvestAllPlots}>
            <Check size={14} /> Harvest All Ready
          </button>
        </div>
      </div>

      {/* Full Auto-Farming Controls Bar */}
      <div className="panel" style={{ marginBottom: 14, padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: 13, color: 'var(--gold-bright)', marginRight: 4 }}>Auto-Farming:</strong>
            <button
              type="button"
              className={`btn btn-sm ${sprinklerRank >= 1 && state.autoReplantEnabled ? 'btn-emerald' : sprinklerRank < 1 ? 'btn-gold' : ''}`}
              onClick={() => (sprinklerRank < 1 ? setView('shop') : toggleAutoReplant())}
              title="Rank 1: Auto-harvests ready plots and replants from Bank or Inventory (online & offline)"
            >
              {sprinklerRank >= 1
                ? `Auto-Harvest/Replant: ${state.autoReplantEnabled ? 'ON' : 'OFF'}`
                : 'Auto-Harvest: Locked (Buy in Shop →)'}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${sprinklerRank >= 2 && state.autoPlantEmptyEnabled !== false ? 'btn-emerald' : ''}`}
              onClick={() => (sprinklerRank < 2 ? setView('shop') : toggleAutoPlantEmpty())}
              title="Rank 2: Automatically plants empty unlocked plots using your Preferred Seed settings"
            >
              {sprinklerRank >= 2
                ? `Auto-Plant Empty: ${state.autoPlantEmptyEnabled !== false ? 'ON' : 'OFF'}`
                : 'Auto-Plant: Rank 2 Required →'}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${sprinklerRank >= 3 && state.autoCompostEnabled !== false ? 'btn-emerald' : ''}`}
              onClick={() => (sprinklerRank < 3 ? setView('shop') : toggleAutoCompost())}
              title="Rank 3: Automatically spends 75g per planted/replanted seed for +50% yield & +40% XP"
            >
              {sprinklerRank >= 3
                ? `Auto-Compost (75g): ${state.autoCompostEnabled !== false ? 'ON' : 'OFF'}`
                : 'Auto-Compost: Rank 3 Required →'}
            </button>
          </div>
          {sprinklerRank < 3 && (
            <button type="button" className="btn btn-sm" onClick={() => setView('shop')}>
              Upgrade Sprinkler Rune →
            </button>
          )}
        </div>

        {sprinklerRank >= 2 && (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', paddingTop: 6, borderTop: '1px solid var(--border-muted)' }}>
            <span style={{ fontSize: 12, color: 'var(--text-dim)', fontWeight: 600 }}>Auto-Plant Preferred Seeds:</span>
            {PLOT_TYPES.map(({ type, label }) => {
              const opts = seeds.filter((sd) => sd.cropType === type);
              const val = state.settings.farmPreferredSeeds?.[type] ?? 'highest_xp';
              return (
                <label key={type} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{label}:</span>
                  <select
                    value={val}
                    onChange={(e) => setFarmPreferredSeed(type, e.target.value)}
                    style={{
                      padding: '3px 7px',
                      fontSize: 12,
                      borderRadius: 6,
                      background: 'var(--bg-deep)',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <option value="highest_xp">Highest XP (Auto)</option>
                    {opts.map((sd) => {
                      const req = sd.levelReq ?? 1;
                      return (
                        <option key={sd.id} value={sd.id}>
                          {sd.name}{s.level < req ? ` (Lv ${req})` : ''}
                        </option>
                      );
                    })}
                    <option value="none">Don&apos;t Auto-Plant</option>
                  </select>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {(() => {
        const pInfo = getSkillPassiveSummary(state, 'cultivating');
        return (
          <div className="skill-passive-bar" style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 800, color: 'var(--gold-bright)' }}>
                <Award size={13} /> Level Passives:
              </span>
              {pInfo.liveBadges.map((b) => (
                <span key={b} className="item-stat-pill mod tabular">{b}</span>
              ))}
            </div>
            <div style={{ fontSize: 13, color: pInfo.masterUnlocked ? 'var(--emerald)' : 'var(--text-dim)' }}>
              <strong>{pInfo.masterUnlocked ? '★ Lv 100 Master Perk Active:' : 'Lv 100 Master Perk:'}</strong> {pInfo.masterPerk}
              {pInfo.skillcapeName ? ` (+ ${pInfo.skillcapeName})` : ''}
            </div>
          </div>
        );
      })()}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <span style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
          Seed sorting &amp; visibility applies across empty plots (persisted across skills).
        </span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${sortByXpHr ? 'btn-gold' : ''}`}
            onClick={() => updateSettings({ skillSortMode: sortByXpHr ? 'level' : 'xp_hr' })}
            title="Sort seeds by XP/hr (persisted across skills)"
          >
            <Zap size={12} /> Best XP/hr
          </button>
          <button
            type="button"
            className={`btn btn-sm ${hideLocked ? 'btn-gold' : ''}`}
            onClick={() => updateSettings({ skillHideLocked: !hideLocked })}
            title="Hide locked seeds above your Farming level (persisted across skills)"
          >
            Hide Locked Seeds: {hideLocked ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      <div className="grid-3">
        {state.cultivatingPlots.map((plot) => {
          const seed = plot.seedId ? ITEMS[plot.seedId] : null;
          const pct = plot.seedId ? Math.min(100, (plot.elapsedMs / Math.max(1, plot.growTimeMs)) * 100) : 0;
          const remainingMs = plot.seedId ? Math.max(0, (plot.growTimeMs - plot.elapsedMs) / mods.farmSpeedMult) : 0;
          const farmXpMult = mods.skillXpMult('cultivating');
          const matchingSeeds = seeds
            .filter((sd) => sd.cropType === plot.plotType && (!hideLocked || s.level >= (sd.levelReq ?? 1)))
            .map((sd) => {
              const effGrowMs = Math.max(1000, Math.round((sd.growTimeMs ?? 60_000) / Math.max(0.1, mods.farmSpeedMult)));
              const effXp = Math.floor((sd.farmXp ?? 0) * farmXpMult);
              const xpPerHr = Math.round((effXp * 3_600_000) / effGrowMs);
              return { sd, effGrowMs, effXp, xpPerHr };
            })
            .sort((a, b) => (sortByXpHr ? b.xpPerHr - a.xpPerHr : (a.sd.levelReq ?? 1) - (b.sd.levelReq ?? 1)));

          return (
            <div key={plot.id} className={`card ${plot.ready ? 'active-card' : ''}`} style={{ minWidth: 0, overflow: 'hidden' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontWeight: 700, textTransform: 'capitalize', color: 'var(--gold-bright)' }}>
                  <Sprout size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                  {plot.plotType} Plot
                </span>
                <span className="badge tabular" style={{ fontSize: 12 }}>
                  {plot.unlocked ? (plot.ready ? 'READY' : seed ? 'GROWING' : 'EMPTY') : 'LOCKED'}
                </span>
              </div>

              {!plot.unlocked ? (
                <div style={{ textAlign: 'center', padding: '22px 0' }}>
                  <Lock size={28} color="var(--text-muted)" />
                  <p style={{ color: 'var(--text-dim)', fontSize: 13 }}>Unlock this plot permanently.</p>
                  <button
                    type="button"
                    className="btn btn-gold"
                    disabled={state.gold < plot.unlockCost}
                    onClick={() => unlockPlot(plot.id)}
                  >
                    Unlock ({formatNumber(plot.unlockCost)} g)
                  </button>
                </div>
              ) : plot.seedId && seed ? (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <Sprite spriteKey={seed.spriteKey} filter={seed.spriteFilter} size={42} />
                    <div>
                      <div style={{ fontWeight: 700 }}>{ITEMS[seed.cropOutputId ?? '']?.name ?? seed.name}</div>
                      <div className="tabular" style={{ fontSize: 13, color: plot.ready ? 'var(--emerald)' : 'var(--text-dim)' }}>
                        {plot.ready ? 'Ready to harvest!' : `${formatDuration(remainingMs)} remaining`}
                      </div>
                      {plot.compostApplied && <span className="badge badge-safe" style={{ fontSize: 11 }}>+50% Compost</span>}
                    </div>
                  </div>
                  <div className="bar-track" style={{ height: 10 }}>
                    <div
                      className="bar-fill"
                      style={{
                        width: `${pct}%`,
                        background: plot.ready ? 'var(--emerald)' : 'linear-gradient(90deg, #32995b, #5fe08f)',
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-emerald"
                    style={{ width: '100%', marginTop: 10 }}
                    disabled={!plot.ready}
                    onClick={() => harvestPlot(plot.id)}
                  >
                    {plot.ready ? 'Harvest Crop' : 'Growing...'}
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {matchingSeeds.map(({ sd, effGrowMs, effXp, xpPerHr }) => {
                    const qty = (state.bank[sd.id] ?? 0) + (state.inventory?.[sd.id] ?? 0);
                    const reqLv = sd.levelReq ?? 1;
                    const lvUnlocked = s.level >= reqLv;
                    const sources = findSeedSources(sd.id);
                    return (
                      <div
                        key={sd.id}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 7,
                          padding: '8px 10px',
                          background: 'rgba(0,0,0,0.28)',
                          borderRadius: 8,
                          border: '1px solid var(--border-muted)',
                          opacity: lvUnlocked ? 1 : 0.72,
                          minWidth: 0,
                        }}
                      >
                        {/* Row 1: Icon, seed name & compact stats */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                          <Sprite spriteKey={sd.spriteKey} filter={sd.spriteFilter} size={26} />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, minWidth: 0 }}>
                              <div style={{ fontSize: 13.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {sd.name}
                              </div>
                              <span className={`badge tabular ${lvUnlocked ? 'badge-safe' : 'badge-lethal'}`} style={{ fontSize: 10.5, padding: '1px 5px', flexShrink: 0 }}>
                                Lv {reqLv}
                              </span>
                            </div>
                            <div className="tabular" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              Own {formatNumber(qty)} · {formatDuration(effGrowMs)} · +{formatNumber(effXp)} XP · <span style={{ color: '#7cc2f5' }}>{formatNumber(xpPerHr)} XP/hr</span>
                            </div>
                          </div>
                        </div>

                        {/* Row 2: Full-width stacked action buttons (never overflows!) */}
                        <div style={{ display: 'flex', gap: 6, width: '100%' }}>
                          <button
                            type="button"
                            className="btn btn-sm btn-emerald"
                            style={{ flex: 1, whiteSpace: 'nowrap', justifyContent: 'center' }}
                            disabled={qty <= 0 || !lvUnlocked}
                            onClick={() => plantSeed(plot.id, sd.id, false)}
                            title={lvUnlocked ? `Plant ${sd.name}` : `Requires Cultivating Lv ${reqLv}`}
                          >
                            {lvUnlocked ? 'Plant' : `Lv ${reqLv}`}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-gold"
                            style={{ flex: 1, whiteSpace: 'nowrap', justifyContent: 'center' }}
                            disabled={qty <= 0 || !lvUnlocked || state.gold < 75}
                            onClick={() => plantSeed(plot.id, sd.id, true)}
                            title={lvUnlocked ? "Compost costs 75g and boosts this plot's harvest yield by +50% and XP by +40%" : `Requires Cultivating Lv ${reqLv}`}
                          >
                            +Compost (75g)
                          </button>
                        </div>

                        {/* Row 3: Dynamic Seed Source Chips */}
                        {sources.length > 0 && (
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center', fontSize: 10.5 }}>
                            <span style={{ color: 'var(--text-muted)' }}>Find:</span>
                            {sources.slice(0, 3).map((src) => (
                              <button
                                key={`${sd.id}-${src.label}`}
                                type="button"
                                onClick={() => {
                                  if (src.monsterId || src.bossId) {
                                    useGameStore.getState().focusCombatEnemy({
                                      zoneId: src.zoneId,
                                      monsterId: src.monsterId,
                                      bossId: src.bossId,
                                    });
                                  } else {
                                    setView(src.targetView);
                                  }
                                }}
                                style={{
                                  padding: '1px 6px',
                                  borderRadius: 999,
                                  border: '1px solid rgba(92,224,157,0.3)',
                                  background: 'rgba(52,194,125,0.1)',
                                  color: '#9cefd0',
                                  fontSize: 10.5,
                                  cursor: 'pointer',
                                }}
                                title={`Click to jump to ${src.label} (${src.detail})${src.chance ? ` · ${(src.chance * 100).toFixed(1)}% drop` : ''}`}
                              >
                                {src.label} ({src.detail}{src.chance ? ` · ${(src.chance * 100).toFixed(src.chance < 0.01 ? 2 : 1)}%` : ''})
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                    Compost costs 75g and increases that harvest&apos;s crop/herb yield by <strong>+50%</strong> (+40% XP).
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
