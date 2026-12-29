import React, { useMemo } from 'react';
import { BarChart3, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { getWorldTierDef } from '../data/combat';
import {
  calculateHitChance,
  computePlayerAccuracy,
  computePlayerEvasion,
  computePlayerMaxHit,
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
  const { state, setView } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
    })),
  );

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
              Inspect exact modifier sources, diminishing returns, hard caps, and live combat DPS for your active Loadout (<strong>Set #{state.activeEquipmentSet + 1} · {state.combatStyle.toUpperCase()}</strong>).
            </p>
            <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-gold tabular">World Tier {wt.roman}: {wt.name}</span>
              <span className="badge badge-safe tabular">
                Active Pets: {breakdown.activePetCount} (100%)
              </span>
              <span className="badge badge-violet tabular">
                Collection Aura: {breakdown.inactivePetCount} (30% each)
              </span>
              {breakdown.frenzyActive && (
                <span className="badge badge-gold">⚡ Golden Frenzy 2× Speed Active</span>
              )}
            </div>
          </div>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => setView('bank')}>
          Open Bank &amp; Gear
        </button>
      </div>

      {/* Top KPI Cards */}
      <div className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 10 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
            <Swords size={13} color="var(--gold-bright)" /> Offense ({state.combatStyle.toUpperCase()})
          </div>
          <div className="tabular" style={{ fontSize: 22, fontWeight: 800, color: 'var(--gold-bright)', marginTop: 4 }}>
            {estDps} DPS
          </div>
          <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
            Max Hit: {maxHit} · Acc: {acc} · Crit: {(mods.critChance * 100).toFixed(0)}% ({mods.critDamageMult.toFixed(2)}×)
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
            { label: 'Gold Multiplier', raw: `+${mods.rawStatSummary.goldRawPct}%`, eff: `${mods.rawStatSummary.goldEffectiveMult}×`, note: 'Sqrt soft-cap > +150%', pct: Math.min(100, (mods.rawStatSummary.goldEffectiveMult / 5) * 100), color: '#f2cc76' },
            { label: 'Drop Rate Multiplier', raw: `+${mods.rawStatSummary.dropRawPct}%`, eff: `${mods.rawStatSummary.dropEffectiveMult}×`, note: 'Sqrt soft-cap > +100%', pct: Math.min(100, (mods.rawStatSummary.dropEffectiveMult / 3.5) * 100), color: '#c4a4fa' },
            { label: 'Double / Triple Loot (Gathering)', raw: `${doublePct}%`, eff: doublePct > 100 ? `2× + ${doublePct - 100}% 3×` : `${doublePct}% 2×`, note: `Overflow >100% rolls 3× (cap ${gatherCapPct}%)`, pct: Math.min(100, (doublePct / gatherCapPct) * 100), color: '#5ce09d' },
            { label: 'Double Yield (Artisan)', raw: `${artisanDoublePct}%`, eff: `${artisanDoublePct}% 2×`, note: `Hard cap ${artisanCapPct}% (consumables/bars only)`, pct: Math.min(100, (artisanDoublePct / artisanCapPct) * 100), color: '#5ce09d' },
            { label: 'Masterwork (Smithing)', raw: `${masterworkPct}%`, eff: `${masterworkPct}%`, note: `Cap ${mwCapPct}% · +1–+3 gear, +50% XP, 2.5× Frenzy`, pct: Math.min(100, (masterworkPct / mwCapPct) * 100), color: '#a882ff' },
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
              {rareOdds.frenzyMult > 1 ? `, and Golden Frenzy (${rareOdds.frenzyMult}×)` : ''}.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className={`badge tabular ${rareOdds.eternalUnlocked ? 'badge-violet' : 'badge-gold'}`}>
              {rareOdds.eternalUnlocked
                ? `∞ Eternal Unlocked (Cap ${rareOdds.eternalCapPct.toFixed(1)}%)`
                : '∞ Eternal unlocks at Rebirth 1'}
            </span>
            {rareOdds.pityThreshold > 0 && (
              <span className="badge badge-safe tabular">
                Pity: {rareOdds.pityCount} / {rareOdds.pityThreshold}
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
            { label: 'Crafting / Forge', data: rareOdds.craft, note: 'Smithing, Crafting & Fletching' },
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
    </div>
  );
};
