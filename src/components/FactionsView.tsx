import React, { useEffect } from 'react';
import { Crown, RefreshCw } from 'lucide-react';
import {
  FACTION_IDS,
  FACTION_MILESTONES,
  FACTION_SHUFFLE_GOLD_COST,
  FACTIONS,
  factionRankFromRep,
  getFactionCounterValue,
  MAX_FACTION_RANK,
} from '../data/realmSystems';
import { ITEMS } from '../data/items';
import { formatNumber } from '../data/xp';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import type { FactionOrderKind } from '../types/game';
import { Sprite } from './Sprite';

function orderKindBadge(kind: FactionOrderKind): { label: string; color: string } {
  switch (kind) {
    case 'kills': return { label: '⚔ Combat', color: '#ff8a8a' };
    case 'boss_kills': return { label: '👑 Boss', color: '#ffd966' };
    case 'dungeon_floors': return { label: '🏰 Dungeon', color: '#b794f4' };
    case 'skill_actions': return { label: '⚒ Skilling', color: '#6ee7b7' };
    case 'donate_gold': return { label: '🪙 Gold', color: '#f2cc76' };
    default: return { label: '📦 Supply', color: '#7cc2f5' };
  }
}

export const FactionsView: React.FC = () => {
  const {
    state,
    swearFaction,
    completeFactionOrder,
    shuffleFactionOrders,
    syncDailyFactionOrders,
    toggleAutoFaction,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      swearFaction: s.swearFaction,
      completeFactionOrder: s.completeFactionOrder,
      shuffleFactionOrders: s.shuffleFactionOrders,
      syncDailyFactionOrders: s.syncDailyFactionOrders,
      toggleAutoFaction: s.toggleAutoFaction,
    })),
  );
  const hasAutoFaction = (state.qolUpgrades.qol_auto_faction ?? 0) >= 1;
  const todayKey = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    syncDailyFactionOrders();
  }, [syncDailyFactionOrders, todayKey]);

  return (
    <div>
      <div className="page-header" style={{ flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sprite spriteKey="sys_factions" size={48} />
          <div>
            <h1 className="page-title">Great Houses (Factions)</h1>
            <p className="page-subtitle">
              Swear an Oath to <strong>1 House at a time</strong> (switch free anytime) for its active Oath Favor <strong>and passive Rep from skilling &amp; combat</strong>. Orders rotate on completion and refresh daily — overflow progress is always kept!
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
          const orders = state.factionOrders?.[fid] ?? [];
          const freeShuffleLeft = state.factionFreeShuffleUsedDay?.[fid] !== todayKey;
          return (
            <div key={fid} className={`panel ${sworn ? 'active-card' : ''}`} style={{ borderColor: sworn ? def.color : undefined }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <h3 style={{ margin: 0, color: def.color }}>{def.name}</h3>
                  <div style={{ fontSize: 13, color: 'var(--text-dim)', fontStyle: 'italic' }}>{def.title}</div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={!freeShuffleLeft && state.gold < FACTION_SHUFFLE_GOLD_COST}
                    onClick={() => shuffleFactionOrders(fid)}
                    title={freeShuffleLeft ? 'Free daily order shuffle (1 per House per day).' : `Shuffle all 3 orders for ${formatNumber(FACTION_SHUFFLE_GOLD_COST)}g.`}
                  >
                    <RefreshCw size={12} /> {freeShuffleLeft ? 'Shuffle (Free)' : `Shuffle (${formatNumber(FACTION_SHUFFLE_GOLD_COST)}g)`}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${sworn ? 'btn-emerald' : 'btn-gold'}`}
                    onClick={() => swearFaction(fid)}
                    disabled={sworn}
                  >
                    {sworn ? 'Sworn ✓' : 'Swear Oath'}
                  </button>
                </div>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '8px 0' }}>{def.description}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 13, color: 'var(--gold-bright)' }}>
                  <strong>Oath Favor:</strong> {def.oathBonusLabel}
                </span>
                {sworn && (
                  <span className="badge badge-safe" style={{ fontSize: 10.5 }}>
                    Passive Rep Active (+Combat &amp; Skilling)
                  </span>
                )}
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
                {orders.map((ord) => {
                  const badge = orderKindBadge(ord.kind);
                  let readyCount = 0;
                  let statusText = '';
                  if (ord.kind === 'donate_gold') {
                    readyCount = Math.min(25, Math.floor(state.gold / Math.max(1, ord.targetQty)));
                    statusText = `${formatNumber(state.gold)} / ${formatNumber(ord.targetQty)}g`;
                  } else if (ord.kind === 'donate_item' && ord.targetItemId) {
                    const have = (state.bank[ord.targetItemId] ?? 0) + (state.inventory?.[ord.targetItemId] ?? 0);
                    readyCount = Math.min(25, Math.floor(have / Math.max(1, ord.targetQty)));
                    statusText = `${formatNumber(have)} / ${formatNumber(ord.targetQty)} ${ITEMS[ord.targetItemId]?.name ?? ord.targetItemId}`;
                  } else {
                    const progress = Math.max(0, getFactionCounterValue(state, ord.kind, ord.targetSkillId) - (ord.baseline ?? 0));
                    readyCount = Math.floor(progress / Math.max(1, ord.targetQty));
                    const unit = ord.kind === 'kills' ? 'Kills' : ord.kind === 'boss_kills' ? 'Bosses' : ord.kind === 'dungeon_floors' ? 'Floors' : 'Actions';
                    statusText = `${formatNumber(progress)} / ${formatNumber(ord.targetQty)} ${unit}`;
                  }
                  const canComplete = readyCount >= 1;
                  return (
                    <div key={ord.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '8px 10px' }}>
                      <div style={{ fontSize: 12.5, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 700, fontSize: 13 }}>{ord.name}</span>
                          <span className="badge" style={{ fontSize: 10, padding: '1px 5px', color: badge.color, borderColor: `${badge.color}55` }}>
                            {badge.label}
                          </span>
                          {readyCount >= 2 && (
                            <span className="badge badge-safe tabular" style={{ fontSize: 10, padding: '1px 5px' }}>
                              ×{readyCount} ready
                            </span>
                          )}
                        </div>
                        <div style={{ color: 'var(--text-dim)', marginTop: 2 }}>{ord.description}</div>
                        <div className="tabular" style={{ fontSize: 12.5, color: canComplete ? '#5ce09d' : 'var(--text-muted)', marginTop: 2 }}>
                          {statusText} · +{ord.repReward} Rep{ord.goldReward > 0 ? ` · +${formatNumber(ord.goldReward)}g` : ''}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 5, flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        {readyCount >= 2 && (
                          <button
                            type="button"
                            className="btn btn-sm btn-emerald"
                            onClick={() => completeFactionOrder(fid, ord.id, true)}
                          >
                            All (×{readyCount})
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-sm btn-gold"
                          disabled={!canComplete}
                          onClick={() => completeFactionOrder(fid, ord.id, false)}
                        >
                          Turn In
                        </button>
                      </div>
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
