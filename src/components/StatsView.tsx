import React, { useMemo, useState } from 'react';
import { Award, BarChart3, Shield, Sparkles, Swords, Trophy, Zap } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { getWorldTierDef, WORLD_BOSSES } from '../data/combat';
import { RACES_BY_ID } from '../data/races';
import { getGameModeBadge } from '../data/gameModes';
import { getPinnedBadges, HERO_BADGES, isBadgeUnlocked } from '../data/badges';
import { getEquippedTitle, getUnlockedPublicTitles, PUBLIC_HERO_TITLES } from '../data/titles';
import { formatDuration, formatNumber } from '../data/xp';
import {
  calculateHitChance,
  computePlayerAccuracy,
  computePlayerEvasion,
  computePlayerMaxHit,
  formatCombatStyleLabel,
  getActiveMonsterDef,
} from '../engine/combatEngine';
import { useGameStore } from '../engine/gameStore';
import { getRareVariantOdds } from '../engine/itemHelpers';
import {
  ARTISAN_DOUBLING_CAP,
  computeStatBreakdown,
  GATHERING_DOUBLING_CAP,
  getCachedUiModifiers,
  getChestDropRateMult,
  MASTERWORK_CAP,
} from '../engine/modifiers';
import { Sprite } from './Sprite';

function fmtPct(v: number): string {
  if (Math.abs(v) < 0.05) return '—';
  const sign = v > 0 ? '+' : '';
  return `${sign}${Number.isInteger(v) ? v : v.toFixed(1)}%`;
}

export const StatsView: React.FC = () => {
  const { state, setView, setShowTitlesModal } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      setShowTitlesModal: s.setShowTitlesModal,
    })),
  );
  const [tab, setTab] = useState<'stats' | 'records'>('stats');
  const unlockedTitles = useMemo(() => getUnlockedPublicTitles(state), [state]);
  const equippedTitle = useMemo(() => getEquippedTitle(state), [state]);
  const modeBadge = getGameModeBadge(state.gameMode, state.hardcoreFallen);
  const records = state.personalRecords;
  const bestFloorAll = Math.max(
    records?.highestDungeonFloor ?? 0,
    ...Object.values(state.dungeonBestFloors ?? {}),
    0,
  );
  const fmtBossMs = (ms: number) => {
    const totalSec = ms / 1000;
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return mins > 0 ? `${mins}m ${secs.toFixed(1)}s` : `${secs.toFixed(1)}s`;
  };

  const mods = getCachedUiModifiers(state);
  const breakdown = useMemo(() => computeStatBreakdown(state), [state]);
  const maxHit = computePlayerMaxHit(state, mods);
  const acc = computePlayerAccuracy(state, mods);
  const eva = computePlayerEvasion(state, mods);
  const activeEnemy = getActiveMonsterDef(state);
  const wt = getWorldTierDef(state.worldTier, state.rebirthCount);
  const sampleEnemyDef = activeEnemy?.defence ?? 60;
  const sampleHitChance = calculateHitChance(acc, sampleEnemyDef);
  const estDps = Math.round(((0.675 * maxHit * sampleHitChance) / Math.max(0.5, mods.attackIntervalMs / 1000)) * 10) / 10;
  const doublePct = Math.round(mods.doublingChance('mining') * 100);
  const artisanDoublePct = Math.round(mods.doublingChance('smithing') * 100);
  const masterworkPct = Math.round(mods.masterworkChance('smithing') * 100);
  const gatherCapPct = Math.round(GATHERING_DOUBLING_CAP * 100);
  const artisanCapPct = Math.round(ARTISAN_DOUBLING_CAP * 100);
  const mwCapPct = Math.round(MASTERWORK_CAP * 100);
  const chestDropMult = getChestDropRateMult(mods.dropRateMult);
  const rareOdds = useMemo(() => getRareVariantOdds(state, mods), [state, mods]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              background: 'rgba(124,194,245,0.16)',
              border: '1px solid rgba(124,194,245,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <BarChart3 size={26} color="#7cc2f5" />
          </div>
          <div>
            <h1 className="page-title">Character Stats &amp; Caps Breakdown</h1>
            <p className="page-subtitle">
              Inspect exact modifier sources, diminishing returns, hard caps, and live combat DPS for your active Loadout (<strong>Set #{state.activeEquipmentSet + 1} · {formatCombatStyleLabel(state.combatStyle).toUpperCase()}</strong>).
            </p>
            <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-gold tabular">World Tier {wt.roman}: {wt.name}</span>
              {state.raceId && RACES_BY_ID[state.raceId] && (() => {
                const r = RACES_BY_ID[state.raceId!];
                return (
                  <span
                    className="badge"
                    title={r.bonusLabel}
                    style={{ color: r.accent, borderColor: r.accent, background: `${r.accent}18` }}
                  >
                    {r.icon} {r.name}
                  </span>
                );
              })()}
              <span className="badge badge-safe tabular">
                Active Pets: {breakdown.activePetCount} (100%)
              </span>
              <span className="badge badge-violet tabular">
                Collection Aura: {breakdown.inactivePetCount} (30% each)
              </span>
              {breakdown.frenzyActive && (
                <span className="badge badge-gold">⚡ Ember Surge 2× Speed Active</span>
              )}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'stats' ? 'btn-gold' : ''}`}
            onClick={() => setTab('stats')}
          >
            <BarChart3 size={13} /> Stats &amp; Caps
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'records' ? 'btn-gold' : ''}`}
            onClick={() => setTab('records')}
          >
            <Trophy size={13} /> Personal Records
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setView('bank')}>
            Open Bank &amp; Gear
          </button>
        </div>
      </div>

      {tab === 'records' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Personal Records */}
          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Trophy size={18} color="var(--gold-bright)" />
                <h2 style={{ margin: 0, fontSize: 16, color: 'var(--gold-bright)' }}>Personal Records</h2>
                {equippedTitle && (
                  <span
                    className="badge"
                    style={{ fontSize: 11, color: equippedTitle.color, borderColor: `${equippedTitle.color}88`, background: `${equippedTitle.color}1e` }}
                  >
                    «{equippedTitle.label}»
                  </span>
                )}
                {getPinnedBadges(state).map((b) => (
                  <span
                    key={b.id}
                    className="badge"
                    title={b.requirement}
                    style={{ fontSize: 10.5, color: b.color, borderColor: `${b.color}88`, background: `${b.color}1e` }}
                  >
                    {b.icon} {b.label}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-sm btn-gold"
                  onClick={() => setShowTitlesModal(true, 'badges')}
                >
                  <Award size={13} /> Titles &amp; Badges ({unlockedTitles.length}/{PUBLIC_HERO_TITLES.length})
                </button>
                <span
                  className="badge"
                  style={{ fontSize: 11.5, color: modeBadge.color, borderColor: modeBadge.border, background: modeBadge.bg }}
                >
                  {modeBadge.icon} {modeBadge.label}
                  {state.hardcoreFallen && state.hardcoreFallenBy ? ` (Slain by ${state.hardcoreFallenBy})` : ''}
                </span>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Biggest Hit</div>
                <div className="tabular" style={{ fontSize: 20, fontWeight: 800, color: 'var(--gold-bright)' }}>
                  {formatNumber(records?.biggestHit ?? 0)}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                  {records?.biggestHitTarget ? `vs ${records.biggestHitTarget}` : 'No hits logged yet'}
                </div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Highest Est. DPS</div>
                <div className="tabular" style={{ fontSize: 20, fontWeight: 800, color: '#7cc2f5' }}>
                  {formatNumber(Math.round(records?.highestDps ?? 0))}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Peak combat output</div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Longest Kill Streak</div>
                <div className="tabular" style={{ fontSize: 20, fontWeight: 800, color: '#5ce09d' }}>
                  {formatNumber(Math.max(state.bestKillStreak ?? 0, records?.longestKillStreak ?? 0))}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Current: {formatNumber(state.killStreak ?? 0)}</div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Best Dungeon Floor</div>
                <div className="tabular" style={{ fontSize: 20, fontWeight: 800, color: '#c4a4fa' }}>
                  Floor {bestFloorAll}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Endless Spires peak</div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Best Single Gold Drop</div>
                <div className="tabular" style={{ fontSize: 20, fontWeight: 800, color: '#ffd966' }}>
                  {formatNumber(records?.bestSingleGoldDrop ?? 0)}g
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Single monster kill</div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Rarest Drop Found</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#ff9ec2', marginTop: 3 }}>
                  {records?.rarestDropLabel ?? '—'}
                </div>
                <div className="tabular" style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                  {records?.rarestDropChancePct != null ? `${records.rarestDropChancePct}% chance` : 'Uniques, Pinnacles & Pets'}
                </div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Total Playtime</div>
                <div className="tabular" style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-main)' }}>
                  {formatDuration(Math.max(state.totalPlaytimeMs ?? 0, state.activeOpenPlaytimeMs ?? 0, records?.totalPlaytimeMs ?? 0))}
                </div>
                <div className="tabular" style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                  Open: {formatDuration(state.activeOpenPlaytimeMs ?? 0)} · Across all Rebirths
                </div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Total Deaths</div>
                <div className="tabular" style={{ fontSize: 20, fontWeight: 800, color: (state.totalDeaths ?? 0) > 0 ? '#f06a6a' : '#5ce09d' }}>
                  {state.totalDeaths ?? 0}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                  {state.totalDeaths === 0 ? 'Undefeated!' : 'Combat knockouts'}
                </div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Boss Rush (Standard PB)</div>
                <div className="tabular" style={{ fontSize: 18, fontWeight: 800, color: '#f2cc76' }}>
                  {records?.bossRushStandardBestMs ? formatDuration(records.bossRushStandardBestMs) : '—'}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Bosses 1–6 clear time</div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Boss Rush (Apex PB)</div>
                <div className="tabular" style={{ fontSize: 18, fontWeight: 800, color: '#ff8cc6' }}>
                  {records?.bossRushApexBestMs ? formatDuration(records.bossRushApexBestMs) : '—'}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Best Wave: {records?.bossRushBestWave ?? 0}/12</div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Wanted Elites Slain</div>
                <div className="tabular" style={{ fontSize: 20, fontWeight: 800, color: '#ff7c9c' }}>
                  {formatNumber(records?.elitesSlain ?? 0)}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Affixed mini-bosses</div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Tavern Bounties Done</div>
                <div className="tabular" style={{ fontSize: 20, fontWeight: 800, color: '#a3e67c' }}>
                  {formatNumber(records?.tavernBountiesCompleted ?? 0)}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Daily &amp; weekly tasks</div>
              </div>
              <div className="card">
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Caravan Trades</div>
                <div className="tabular" style={{ fontSize: 20, fontWeight: 800, color: '#82d4ff' }}>
                  {formatNumber(records?.merchantTradesCompleted ?? 0)}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>Traveling Merchant deals</div>
              </div>
            </div>

            {/* Fastest World Boss Kills */}
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
                Fastest World Boss Kills
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 6 }}>
                {WORLD_BOSSES.map((boss) => {
                  const bestMs = records?.fastestBossKillMs?.[boss.id];
                  const kills = state.bossKills?.[boss.id] ?? 0;
                  return (
                    <div key={boss.id} className="card" style={{ padding: '7px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, opacity: kills > 0 ? 1 : 0.6 }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{boss.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{kills} kill{kills === 1 ? '' : 's'}</div>
                      </div>
                      <span className={`badge tabular ${bestMs ? 'badge-gold' : ''}`} style={{ fontSize: 11, flexShrink: 0 }}>
                        {bestMs ? fmtBossMs(bestMs) : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>

      {/* Top KPI Cards */}
      <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
            <Swords size={13} color="var(--gold-bright)" /> Offense ({formatCombatStyleLabel(state.combatStyle).toUpperCase()})
          </div>
          <div className="tabular" style={{ fontSize: 22, fontWeight: 800, color: 'var(--gold-bright)', marginTop: 4 }}>
            {estDps} DPS
          </div>
          <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
            Max Hit: {maxHit} · Acc: {acc} · Crit: {(mods.critChance * 100).toFixed(1)}% ({mods.critDamageMult.toFixed(2)}×)
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
            <Shield size={13} color="#6fa8dc" /> Defense &amp; Sustain
          </div>
          <div className="tabular" style={{ fontSize: 22, fontWeight: 800, color: '#6fa8dc', marginTop: 4 }}>
            {mods.damageReduction.toFixed(1)}% DR
          </div>
          <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
            Max HP: {mods.maxHp} · Eva: {eva} · LS: {mods.lifestealPct.toFixed(1)}%
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
            <Zap size={13} color="#f6d37f" /> Weapon Tempo
          </div>
          <div className="tabular" style={{ fontSize: 22, fontWeight: 800, color: '#f6d37f', marginTop: 4 }}>
            {(mods.attackIntervalMs / 1000).toFixed(2)}s
          </div>
          <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
            Base: {(breakdown.weaponIntervalMs / 1000).toFixed(2)}s · Floor: {(breakdown.relativeFloorMs / 1000).toFixed(2)}s
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
            <Sparkles size={13} color="#5ce09d" /> Economy &amp; Skilling
          </div>
          <div className="tabular" style={{ fontSize: 22, fontWeight: 800, color: '#5ce09d', marginTop: 4 }}>
            {mods.rawStatSummary.xpEffectiveMult}× XP
          </div>
          <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
            Gold: {mods.rawStatSummary.goldEffectiveMult}× · Drop: {mods.rawStatSummary.dropEffectiveMult}×
          </div>
        </div>
      </div>

      {/* Diminishing Returns & Hard Caps Matrix */}
      <div className="panel">
        <h3 style={{ margin: '0 0 10px', color: 'var(--gold-bright)' }}>Diminishing Returns &amp; Caps</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 8 }}>
          {[
            { label: 'All Combat Damage', raw: `+${mods.rawStatSummary.damageRawPct}%`, eff: `${mods.rawStatSummary.damageEffectiveMult}×`, note: 'Sqrt soft-cap > +60%', pct: Math.min(100, (mods.rawStatSummary.damageEffectiveMult / 3.5) * 100), color: '#f2cc76' },
            { label: 'Damage Reduction (DR)', raw: `${mods.rawStatSummary.drRawPct}%`, eff: `${mods.rawStatSummary.drEffectivePct}%`, note: 'Hard cap 70% (74% vs Boss)', pct: Math.min(100, (mods.rawStatSummary.drEffectivePct / 70) * 100), color: '#6fa8dc' },
            { label: 'Lifesteal', raw: `${mods.rawStatSummary.lifestealRawPct}%`, eff: `${mods.rawStatSummary.lifestealEffectivePct}%`, note: 'Cap 12% · 4% HP/hit (2% Boss)', pct: Math.min(100, (mods.rawStatSummary.lifestealEffectivePct / 12) * 100), color: '#ff7c8a' },
            { label: 'Global XP Multiplier', raw: `+${mods.rawStatSummary.xpRawPct}%`, eff: `${mods.rawStatSummary.xpEffectiveMult}×`, note: 'Sqrt soft-cap > +150%', pct: Math.min(100, (mods.rawStatSummary.xpEffectiveMult / 5) * 100), color: '#7cc2f5' },
            { label: 'Gold Multiplier', raw: `+${mods.rawStatSummary.goldRawPct}%`, eff: `${mods.rawStatSummary.goldEffectiveMult}×`, note: 'Sqrt soft-cap > +100%', pct: Math.min(100, (mods.rawStatSummary.goldEffectiveMult / 4) * 100), color: '#f2cc76' },
            { label: 'Drop Rate Multiplier', raw: `+${mods.rawStatSummary.dropRawPct}%`, eff: `${mods.rawStatSummary.dropEffectiveMult}×`, note: 'Sqrt soft-cap > +100%', pct: Math.min(100, (mods.rawStatSummary.dropEffectiveMult / 3.5) * 100), color: '#c4a4fa' },
            { label: 'Double / Triple Loot (Gathering)', raw: `${doublePct}%`, eff: doublePct > 100 ? `2× + ${doublePct - 100}% 3×` : `${doublePct}% 2×`, note: `Overflow >100% rolls 3× (cap ${gatherCapPct}%)`, pct: Math.min(100, (doublePct / gatherCapPct) * 100), color: '#5ce09d' },
            { label: 'Double Yield (Artisan)', raw: `${artisanDoublePct}%`, eff: `${artisanDoublePct}% 2×`, note: `Hard cap ${artisanCapPct}% (consumables/bars only)`, pct: Math.min(100, (artisanDoublePct / artisanCapPct) * 100), color: '#5ce09d' },
            { label: 'Masterwork (Forging)', raw: `${masterworkPct}%`, eff: `${masterworkPct}%`, note: `Cap ${mwCapPct}% · +1–+3 gear, +50% XP, 2.5× Surge`, pct: Math.min(100, (masterworkPct / mwCapPct) * 100), color: '#a882ff' },
            { label: 'Chest Drop Scaling', raw: `${mods.rawStatSummary.dropEffectiveMult}× DR`, eff: `${chestDropMult.toFixed(2)}×`, note: '35% DR scaling · 16% non-boss cap', pct: Math.min(100, ((chestDropMult - 1) / 1.5) * 100), color: '#f2cc76' },
          ].map((m) => (
            <div key={m.label} className="card" style={{ padding: '8px 10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700 }}>
                <span>{m.label}</span>
                <span className="tabular" style={{ color: m.color }}>{m.eff}</span>
              </div>
              <div className="bar-track" style={{ height: 5, marginTop: 5 }}>
                <div className="bar-fill" style={{ width: `${m.pct}%`, background: m.color }} />
              </div>
              <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                <span>Raw: {m.raw}</span>
                <span>{m.note}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Emberforged & Eternal Drop Odds */}
      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <div>
            <h3 style={{ margin: 0, color: '#ffe484' }}>✨ Emberforged &amp; ∞ Eternal Drop Odds</h3>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
              Live variant roll chances based on your Drop Rate ({rareOdds.dropScaleMult}×), Catalyst Lens (+{rareOdds.lensBonusPct.toFixed(2)}%), Gear Bonus ({rareOdds.gearMult}×)
              {rareOdds.frenzyMult > 1 ? `, and Ember Surge (${rareOdds.frenzyMult}×)` : ''}.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className={`badge tabular ${rareOdds.eternalUnlocked ? 'badge-violet' : 'badge-gold'}`}>
              {rareOdds.eternalUnlocked
                ? `∞ Eternal Unlocked (Cap ${rareOdds.eternalCapPct.toFixed(1)}%)`
                : '∞ Eternal unlocks at Rebirth 1'}
            </span>
            {rareOdds.catalystBonusPct > 0 && (
              <span className="badge badge-safe tabular">
                Catalyst: +{rareOdds.catalystBonusPct.toFixed(2)}% Emberforged
              </span>
            )}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 8 }}>
          {[
            { label: 'Zone Monster', data: rareOdds.monster, note: 'Standard gear drop' },
            { label: 'Emberborn Monster', data: rareOdds.emberborn, note: '3× base variant roll' },
            { label: 'World / Dungeon Boss', data: rareOdds.boss, note: 'Elevated boss odds' },
            { label: 'Loot Chests', data: rareOdds.chest, note: 'Per chest gear roll' },
            { label: 'Crafting / Forge', data: rareOdds.craft, note: 'Forging, Crafting & Bowcraft' },
          ].map((row) => (
            <div key={row.label} className="card" style={{ padding: '8px 10px' }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-main)' }}>{row.label}</div>
              <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 12.5 }}>
                <span style={{ color: '#ffe484', fontWeight: 700 }}>✨ {row.data.shinyPct.toFixed(2)}%</span>
                <span style={{ color: rareOdds.eternalUnlocked ? '#7cf6ff' : 'var(--text-muted)', fontWeight: 700 }}>
                  ∞ {rareOdds.eternalUnlocked ? `${row.data.eternalPct.toFixed(2)}%` : '0%'}
                </span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{row.note}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Skill Level Milestones Breakdown Card */}
      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={18} color="var(--gold-bright)" />
            <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>Skill Level Milestones</h3>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => setShowTitlesModal(true, 'badges')}>
            Manage Badges
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 8 }}>
          {HERO_BADGES.filter((b) => b.isSkillMilestone).map((b) => {
            const done = isBadgeUnlocked(state, b);
            const prog = b.progress?.(state);
            return (
              <div
                key={b.id}
                className="card"
                style={{
                  padding: '8px 10px',
                  borderColor: done ? `${b.color}88` : undefined,
                  background: done ? `${b.color}14` : undefined,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, fontWeight: 700, color: done ? b.color : 'var(--text-main)' }}>
                  <span>{b.icon} {b.label} ({b.shortLabel})</span>
                  <span className="tabular">{done ? '✓' : prog ? `${prog.current}/${prog.target}` : ''}</span>
                </div>
                {prog && !done && (
                  <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 2 }}>{prog.detail}</div>
                )}
                {b.perkLabel && (
                  <div style={{ fontSize: 10.5, color: done ? '#7ceab0' : 'var(--text-dim)', marginTop: 3 }}>
                    ✦ {b.perkLabel}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-Source Modifier Breakdown Table */}
      <div className="panel" style={{ overflowX: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Sprite spriteKey="item_rune" size={20} />
          <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>Raw Modifier Sources</h3>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-gold)', color: 'var(--text-muted)', textAlign: 'right' }}>
              <th style={{ textAlign: 'left', padding: '7px 8px' }}>Source</th>
              <th style={{ padding: '7px 6px' }}>DMG</th>
              <th style={{ padding: '7px 6px' }}>DR</th>
              <th style={{ padding: '7px 6px' }}>LS</th>
              <th style={{ padding: '7px 6px' }}>ASPD</th>
              <th style={{ padding: '7px 6px' }}>Crit</th>
              <th style={{ padding: '7px 6px' }}>XP</th>
              <th style={{ padding: '7px 6px' }}>Gold</th>
              <th style={{ padding: '7px 6px' }}>Drop</th>
              <th style={{ padding: '7px 6px' }}>Dbl</th>
              <th style={{ padding: '7px 6px' }}>Intv-</th>
            </tr>
          </thead>
          <tbody className="tabular">
            {breakdown.rows.map((r) => (
              <tr key={r.source} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', textAlign: 'right' }}>
                <td style={{ textAlign: 'left', padding: '6px 8px', fontWeight: 600 }}>{r.source}</td>
                <td style={{ padding: '6px' }}>{fmtPct(r.damagePct)}</td>
                <td style={{ padding: '6px', color: r.damageReductionPct > 0 ? '#6fa8dc' : undefined }}>{fmtPct(r.damageReductionPct)}</td>
                <td style={{ padding: '6px', color: r.lifestealPct > 0 ? '#ff8da8' : undefined }}>{fmtPct(r.lifestealPct)}</td>
                <td style={{ padding: '6px' }}>{fmtPct(r.attackSpeedPct)}</td>
                <td style={{ padding: '6px' }}>{fmtPct(r.critChancePct)}</td>
                <td style={{ padding: '6px', color: r.globalXpPct > 0 ? '#7cc2f5' : undefined }}>{fmtPct(r.globalXpPct)}</td>
                <td style={{ padding: '6px', color: r.goldPct > 0 ? 'var(--gold-bright)' : undefined }}>{fmtPct(r.goldPct)}</td>
                <td style={{ padding: '6px', color: r.dropRatePct > 0 ? '#c4a4fa' : undefined }}>{fmtPct(r.dropRatePct)}</td>
                <td style={{ padding: '6px', color: r.doublingPct > 0 ? '#5ce09d' : undefined }}>{fmtPct(r.doublingPct)}</td>
                <td style={{ padding: '6px' }}>{fmtPct(r.intervalReductionPct)}</td>
              </tr>
            ))}
            <tr style={{ borderTop: '2px solid var(--border-gold)', fontWeight: 800, color: 'var(--gold-bright)', textAlign: 'right' }}>
              <td style={{ textAlign: 'left', padding: '8px' }}>{breakdown.totals.source}</td>
              <td style={{ padding: '8px 6px' }}>{fmtPct(breakdown.totals.damagePct)}</td>
              <td style={{ padding: '8px 6px' }}>{fmtPct(breakdown.totals.damageReductionPct)}</td>
              <td style={{ padding: '8px 6px' }}>{fmtPct(breakdown.totals.lifestealPct)}</td>
              <td style={{ padding: '8px 6px' }}>{fmtPct(breakdown.totals.attackSpeedPct)}</td>
              <td style={{ padding: '8px 6px' }}>{fmtPct(breakdown.totals.critChancePct)}</td>
              <td style={{ padding: '8px 6px' }}>{fmtPct(breakdown.totals.globalXpPct)}</td>
              <td style={{ padding: '8px 6px' }}>{fmtPct(breakdown.totals.goldPct)}</td>
              <td style={{ padding: '8px 6px' }}>{fmtPct(breakdown.totals.dropRatePct)}</td>
              <td style={{ padding: '8px 6px' }}>{fmtPct(breakdown.totals.doublingPct)}</td>
              <td style={{ padding: '8px 6px' }}>{fmtPct(breakdown.totals.intervalReductionPct)}</td>
            </tr>
          </tbody>
        </table>
      </div>
        </>
      )}
    </div>
  );
};
