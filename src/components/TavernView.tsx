import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, Coins, ScrollText, ShoppingBag, Sparkles, Trophy } from 'lucide-react';
import { ITEMS } from '../data/items';
import {
  countClaimableTavernBounties,
  ensureFreshTavernBoard,
  getMerchantWindow,
  getMsUntilNextUtcDay,
  getMsUntilNextUtcWeek,
  WEEKLY_BONUS_REWARD,
} from '../data/tavernSystems';
import { formatDuration, formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import type { TavernBountyRewards, TavernBountyState } from '../types/game';

function formatRewardsSummary(r: TavernBountyRewards): string[] {
  const parts: string[] = [];
  if (r.gold) parts.push(`${formatNumber(r.gold)}g`);
  if (r.bountyMarks) parts.push(`${r.bountyMarks} Bounty Marks`);
  if (r.seals) parts.push(`👑 ${r.seals} Seal${r.seals === 1 ? '' : 's'}`);
  if (r.threads) parts.push(`${r.threads}× Artisan Thread`);
  if (r.emberDust) parts.push(`${r.emberDust} Ember Dust`);
  if (r.itemId && r.itemQty) parts.push(`${r.itemQty}× ${ITEMS[r.itemId]?.name ?? r.itemId}`);
  return parts;
}

export const TavernView: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const state = useGameStore((s) => s.state);
  const claimTavernBounty = useGameStore((s) => s.claimTavernBounty);
  const claimTavernWeeklyBonus = useGameStore((s) => s.claimTavernWeeklyBonus);
  const setView = useGameStore((s) => s.setView);
  const setShopTab = useGameStore((s) => s.setShopTab);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Ensure display board reflects current UTC day/week cleanly without mutating live store directly
  const boardSnapshot = state.tavernBoard ?? (() => {
    const tmp = structuredClone(state);
    ensureFreshTavernBoard(tmp, now);
    return tmp.tavernBoard!;
  })();

  const win = getMerchantWindow(now);
  const claimableCount = countClaimableTavernBounties(state);
  const dailyResetMs = getMsUntilNextUtcDay(now);
  const weeklyResetMs = getMsUntilNextUtcWeek(now);

  const weeklyAllClaimed = boardSnapshot.weeklies.length > 0 && boardSnapshot.weeklies.every((w) => w.claimed);
  const weeklyBonusReady = weeklyAllClaimed && !boardSnapshot.weeklyBonusClaimed;

  const renderBountyCard = (b: TavernBountyState) => {
    const pct = Math.min(100, Math.round((b.progress / Math.max(1, b.target)) * 100));
    const ready = !b.claimed && b.progress >= b.target;
    const rewardParts = formatRewardsSummary(b.rewards);
    return (
      <div
        key={b.id}
        className="card"
        style={{
          padding: 12,
          borderColor: b.claimed ? 'rgba(94,240,162,0.35)' : ready ? 'var(--border-gold)' : 'var(--border-subtle)',
          background: ready ? 'rgba(212,168,79,0.09)' : undefined,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <div style={{ fontWeight: 800, fontSize: 13.5, color: b.claimed ? 'var(--emerald)' : 'var(--text-main)' }}>
            {b.title}
          </div>
          <span className={`badge ${b.claimed ? 'badge-safe' : ready ? 'badge-gold' : ''}`} style={{ fontSize: 10.5 }}>
            {b.claimed ? 'Claimed' : ready ? 'Ready!' : `${b.progress}/${b.target}`}
          </span>
        </div>

        <div className="bar-track" style={{ height: 7 }}>
          <div
            className="bar-fill"
            style={{
              width: `${pct}%`,
              background: b.claimed || ready ? 'linear-gradient(90deg, #3ac786, #6ceaa3)' : 'linear-gradient(90deg, #d4a84f, #f6d37f)',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', fontSize: 11.5, color: 'var(--text-dim)' }}>
            {rewardParts.map((part, idx) => (
              <span key={idx} className="badge" style={{ fontSize: 10.5, padding: '2px 7px' }}>
                {part}
              </span>
            ))}
            <span className="badge badge-gold" style={{ fontSize: 10.5, padding: '2px 7px' }}>
              ⚡ +25% Surge
            </span>
          </div>
          {ready && (
            <button type="button" className="btn btn-sm btn-gold" onClick={() => claimTavernBounty(b.id)}>
              <CheckCircle2 size={12} /> Claim
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      {embedded ? (
        <div
          className="panel"
          style={{
            padding: '10px 14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className={`badge ${win.isOpen ? 'badge-safe' : ''}`}>
              <Clock size={11} />{' '}
              {win.isOpen
                ? `Caravan In Town · ${formatDuration(win.msRemaining)} left`
                : `Next Caravan in ${formatDuration(win.msUntilNext)}`}
            </span>
            <span className="badge badge-gold tabular">
              <Clock size={11} /> Daily reset: {formatDuration(dailyResetMs)}
            </span>
            <span className="badge badge-violet tabular">
              <Clock size={11} /> Weekly reset: {formatDuration(weeklyResetMs)}
            </span>
            {claimableCount > 0 && (
              <span className="badge badge-gold">✓ {claimableCount} Bounty Reward{claimableCount === 1 ? '' : 's'} Ready</span>
            )}
            {(state.sovereignSeals ?? 0) > 0 && (
              <span className="badge tabular">👑 {state.sovereignSeals ?? 0} Seals</span>
            )}
          </div>
          <button
            type="button"
            className={`btn btn-sm ${win.isOpen ? 'btn-gold' : ''}`}
            onClick={() => {
              setShopTab('caravan');
              setView('shop');
            }}
          >
            <ShoppingBag size={13} /> {win.isOpen ? 'Caravan in Shop (OPEN) →' : 'Caravan in Shop →'}
          </button>
        </div>
      ) : (
      <div className="page-header" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              background: 'rgba(212,168,79,0.16)',
              border: '1px solid var(--border-gold)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <ScrollText size={26} color="var(--gold-bright)" />
          </div>
          <div>
            <h1 className="page-title">Tavern</h1>
            <p className="page-subtitle">
              Daily &amp; Weekly Tavern Notice Board bounties running on the offline clock. Visit <strong>Shop → Caravan</strong> when the Traveling Merchant rolls into town!
            </p>
            <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className={`badge ${win.isOpen ? 'badge-safe' : ''}`}>
                <Clock size={11} />{' '}
                {win.isOpen
                  ? `Caravan In Town · ${formatDuration(win.msRemaining)} left`
                  : `Next Caravan in ${formatDuration(win.msUntilNext)}`}
              </span>
              <span className="badge badge-gold tabular">
                <Clock size={11} /> Daily reset: {formatDuration(dailyResetMs)}
              </span>
              <span className="badge badge-violet tabular">
                <Clock size={11} /> Weekly reset: {formatDuration(weeklyResetMs)}
              </span>
              {claimableCount > 0 && (
                <span className="badge badge-gold">✓ {claimableCount} Bounty Reward{claimableCount === 1 ? '' : 's'} Ready</span>
              )}
              <span className="badge tabular">
                <Coins size={11} /> {formatNumber(state.gold)}g
              </span>
              {(state.sovereignSeals ?? 0) > 0 && (
                <span className="badge tabular">👑 {state.sovereignSeals ?? 0} Seals</span>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          className={`btn btn-sm ${win.isOpen ? 'btn-gold' : ''}`}
          onClick={() => {
            setShopTab('caravan');
            setView('shop');
          }}
        >
          <ShoppingBag size={13} /> {win.isOpen ? 'Caravan in Shop (OPEN) →' : 'Caravan in Shop →'}
        </button>
      </div>
      )}

      {/* Tavern Notice Board (Daily & Weekly Bounties) */}
      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ScrollText size={18} color="#7cf6ff" />
            <h2 style={{ margin: 0, fontSize: 16, color: '#7cf6ff' }}>Tavern Notice Board</h2>
          </div>
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>UTC reset clock · progress continues offline</span>
        </div>

        {/* Daily Bounties */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={14} /> Daily Bounties (3)
            </div>
            <span className="badge badge-gold tabular" style={{ fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Clock size={12} /> Resets in {formatDuration(dailyResetMs)}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
            {boardSnapshot.dailies.map(renderBountyCard)}
          </div>
        </div>

        {/* Weekly Bounties + Bonus Chest */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#c4a4fa', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Award size={14} /> Weekly Contracts (2)
            </div>
            <span className="badge badge-violet tabular" style={{ fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Clock size={12} /> Resets in {formatDuration(weeklyResetMs)}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10, marginBottom: 12 }}>
            {boardSnapshot.weeklies.map(renderBountyCard)}
          </div>

          <div
            className="card"
            style={{
              padding: 12,
              borderColor: weeklyBonusReady ? 'var(--border-gold)' : 'rgba(196,164,250,0.4)',
              background: weeklyBonusReady ? 'rgba(212,168,79,0.12)' : 'rgba(149,100,237,0.06)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Trophy size={20} color="var(--gold-bright)" />
              <div>
                <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--gold-bright)' }}>
                  Weekly Completion Bonus Chest
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                  Claim both Weekly Contracts to unlock: {formatRewardsSummary(WEEKLY_BONUS_REWARD).join(' · ')}
                </div>
              </div>
            </div>
            <button
              type="button"
              className={`btn btn-sm ${weeklyBonusReady ? 'btn-gold' : ''}`}
              disabled={!weeklyBonusReady}
              onClick={claimTavernWeeklyBonus}
            >
              {boardSnapshot.weeklyBonusClaimed
                ? '✓ Claimed This Week'
                : weeklyBonusReady
                  ? 'Claim Bonus Chest'
                  : 'Complete Both Weeklies'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TavernView;
