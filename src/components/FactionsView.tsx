import React from 'react';
import { Crown } from 'lucide-react';
import { FACTION_IDS, FACTION_MILESTONES, FACTIONS, factionRankFromRep, MAX_FACTION_RANK } from '../data/realmSystems';
import { ITEMS } from '../data/items';
import { formatNumber } from '../data/xp';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

export const FactionsView: React.FC = () => {
  const { state, swearFaction, completeFactionBounty, toggleAutoFaction } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      swearFaction: s.swearFaction,
      completeFactionBounty: s.completeFactionBounty,
      toggleAutoFaction: s.toggleAutoFaction,
    })),
  );
  const hasAutoFaction = (state.qolUpgrades.qol_auto_faction ?? 0) >= 1;

  return (
    <div>
      <div className="page-header" style={{ flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sprite spriteKey="sys_factions" size={48} />
          <div>
            <h1 className="page-title">Great Houses (Factions)</h1>
            <p className="page-subtitle">
              Swear an Oath to <strong>1 House at a time</strong> (switch free anytime) for its active Oath Favor. All 4 Houses&apos; Rank Passives &amp; Milestones (R5/10/15/20) stay active permanently!
            </p>
          </div>
        </div>
        {hasAutoFaction && (
          <button
            type="button"
            className={`btn btn-sm ${state.autoFactionEnabled ? 'btn-emerald' : ''}`}
            onClick={toggleAutoFaction}
          >
            <Crown size={13} /> Auto-Switch House: {state.autoFactionEnabled ? 'ON' : 'OFF'}
          </button>
        )}
      </div>

      {/* Milestone Legend */}
      <div className="panel" style={{ marginBottom: 14, padding: '10px 14px' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold-bright)', marginBottom: 6 }}>
          Rank Milestone Perks (Awarded Independently per House)
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {FACTION_MILESTONES.map((ms) => (
            <span key={ms.rank} className="badge badge-violet" style={{ fontSize: 12 }}>
              R{ms.rank}: {ms.label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {FACTION_IDS.map((fid) => {
          const def = FACTIONS[fid];
          const rep = state.factionRep[fid] ?? 0;
          const r = factionRankFromRep(rep);
          const sworn = state.swornFaction === fid;
          return (
            <div key={fid} className={`panel ${sworn ? 'active-card' : ''}`} style={{ borderColor: sworn ? def.color : undefined }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <h3 style={{ margin: 0, color: def.color }}>{def.name}</h3>
                  <div style={{ fontSize: 13, color: 'var(--text-dim)', fontStyle: 'italic' }}>{def.title}</div>
                </div>
                <button
                  type="button"
                  className={`btn btn-sm ${sworn ? 'btn-emerald' : 'btn-gold'}`}
                  onClick={() => swearFaction(fid)}
                  disabled={sworn}
                >
                  {sworn ? 'Sworn ✓' : 'Swear Oath'}
                </button>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '8px 0' }}>{def.description}</p>
              <div style={{ fontSize: 13, color: 'var(--gold-bright)', marginBottom: 4 }}>
                <strong>Oath Favor:</strong> {def.oathBonusLabel}
              </div>
              <div style={{ fontSize: 13, color: '#5ce09d', marginBottom: 6 }}>
                <strong>Rank {r.rank} Passive:</strong> {def.rankPassiveLabel}
              </div>

              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
                {FACTION_MILESTONES.map((ms) => {
                  const unlocked = r.rank >= ms.rank;
                  return (
                    <span
                      key={ms.rank}
                      className={`badge ${unlocked ? 'badge-safe' : ''}`}
                      style={{ fontSize: 11, opacity: unlocked ? 1 : 0.45 }}
                      title={ms.label}
                    >
                      R{ms.rank}{unlocked ? ' ✓' : ''}
                    </span>
                  );
                })}
              </div>

              <div className="bar-track" style={{ height: 8, marginBottom: 4 }}>
                <div className="bar-fill" style={{ width: `${(r.current / r.needed) * 100}%`, background: def.color }} />
              </div>
              <div className="tabular" style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                Rank {r.rank}/{MAX_FACTION_RANK} · {r.current} / {r.needed} Rep ({formatNumber(rep)} total)
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {def.bounties.map((b) => {
                  let canComplete = false;
                  let statusText = '';
                  if (b.kind === 'donate_gold') {
                    canComplete = state.gold >= b.targetQty;
                    statusText = `${formatNumber(state.gold)} / ${formatNumber(b.targetQty)}g`;
                  } else if (b.kind === 'donate_item' && b.targetItemId) {
                    const have = (state.bank[b.targetItemId] ?? 0) + (state.inventory?.[b.targetItemId] ?? 0);
                    canComplete = have >= b.targetQty;
                    statusText = `${have}/${b.targetQty} ${ITEMS[b.targetItemId]?.name}`;
                  } else if (b.kind === 'kills') {
                    const baseKills = state.factionKillBountyBase?.[b.id] ?? 0;
                    const progress = Math.max(0, state.totalKills - baseKills);
                    canComplete = progress >= b.targetQty;
                    statusText = `${Math.min(progress, b.targetQty)}/${b.targetQty} Kills`;
                  }
                  return (
                    <div key={b.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>{b.name}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{statusText} · +{b.repReward} Rep{b.goldReward > 0 ? ` · +${formatNumber(b.goldReward)}g` : ''}</div>
                      </div>
                      <button type="button" className="btn btn-sm btn-gold" disabled={!canComplete} onClick={() => completeFactionBounty(fid, b.id)}>
                        Turn In
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
