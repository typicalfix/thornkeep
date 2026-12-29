import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Clock, Coins, ScrollText, ShoppingBag, Sparkles, Store, Trophy } from 'lucide-react';
import { ITEMS } from '../data/items';
import {
  countClaimableTavernBounties,
  ensureFreshTavernBoard,
  getMerchantDealPurchased,
  getMerchantDeals,
  getMerchantWindow,
  getMsUntilNextUtcDay,
  getMsUntilNextUtcWeek,
  WEEKLY_BONUS_REWARD,
} from '../data/tavernSystems';
import { formatDuration, formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { getOwnedQty } from '../engine/skillEngine';
import type { TavernBountyRewards, TavernBountyState } from '../types/game';
import { Sprite } from './Sprite';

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

export const TavernView: React.FC = () => {
  const state = useGameStore((s) => s.state);
  const claimTavernBounty = useGameStore((s) => s.claimTavernBounty);
  const claimTavernWeeklyBonus = useGameStore((s) => s.claimTavernWeeklyBonus);
  const buyMerchantDeal = useGameStore((s) => s.buyMerchantDeal);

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
  const deals = getMerchantDeals(state, win.cycleId);
  const claimableCount = countClaimableTavernBounties(state);
  const ownedThreads = getOwnedQty(state, 'mat_artisan_thread');
  const isIronman = state.gameMode === 'ironman';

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
            <Store size={26} color="var(--gold-bright)" />
          </div>
          <div>
            <h1 className="page-title">Tavern &amp; Caravan</h1>
            <p className="page-subtitle">
              Daily &amp; Weekly Tavern Notice Board bounties plus the Traveling Merchant’s rotating caravan deals (all run on the offline clock!).
            </p>
            <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
              <span className={`badge ${win.isOpen ? 'badge-safe' : ''}`}>
                <Clock size={11} />{' '}
                {win.isOpen
                  ? `Caravan In Town · ${formatDuration(win.msRemaining)} left`
                  : `Next Caravan in ${formatDuration(win.msUntilNext)}`}
              </span>
              {claimableCount > 0 && (
                <span className="badge badge-gold">✓ {claimableCount} Bounty Reward{claimableCount === 1 ? '' : 's'} Ready</span>
              )}
              <span className="badge tabular">
                <Coins size={11} /> {formatNumber(state.gold)}g
              </span>
              <span className="badge tabular">👑 {state.sovereignSeals ?? 0} Seals</span>
              <span className="badge tabular">🧵 {ownedThreads} Threads</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 1: Traveling Merchant Caravan */}
      <div
        className="panel"
        style={{
          borderColor: win.isOpen ? 'var(--border-gold)' : 'var(--border-subtle)',
          background: win.isOpen
            ? 'linear-gradient(135deg, rgba(212,168,79,0.09), rgba(149,100,237,0.06))'
            : undefined,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShoppingBag size={18} color="var(--gold-bright)" />
            <h2 style={{ margin: 0, fontSize: 16, color: 'var(--gold-bright)' }}>
              Traveling Merchant Caravan
            </h2>
            <span className={`badge ${win.isOpen ? 'badge-safe' : ''}`} style={{ fontSize: 11 }}>
              {win.isOpen ? 'OPEN · 60m Visit' : 'ON THE ROAD'}
            </span>
          </div>
          <div className="tabular" style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
            {win.isOpen
              ? `Departs in ${formatDuration(win.msRemaining)} · Visits every 2h 30m`
              : `Arrives in ${formatDuration(win.msUntilNext)} · Visits every 2h 30m`}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
          {deals.map((deal) => {
            const bought = getMerchantDealPurchased(state, win.cycleId, deal.id);
            const soldOut = bought >= deal.maxStock;
            const lockedIronman = isIronman && Boolean(deal.ironmanBlocked);
            const itemDef = ITEMS[deal.itemId];
            const owned = getOwnedQty(state, deal.itemId);
            const canAfford =
              deal.kind === 'sell_buyback'
                ? owned >= deal.qty
                : state.gold >= (deal.goldCost ?? 0) && ownedThreads >= (deal.threadCost ?? 0);
            const disabled = !win.isOpen || soldOut || lockedIronman || !canAfford;

            return (
              <div
                key={deal.id}
                className="card"
                style={{
                  padding: 12,
                  opacity: !win.isOpen ? 0.6 : soldOut ? 0.55 : 1,
                  borderColor: deal.kind === 'sell_buyback' ? 'rgba(94,240,162,0.45)' : `${deal.accent}55`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <span className="badge" style={{ fontSize: 10, color: deal.accent, borderColor: `${deal.accent}66` }}>
                      {deal.tag}
                    </span>
                    <span className="tabular" style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                      Stock: {Math.max(0, deal.maxStock - bought)}/{deal.maxStock}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {itemDef && <Sprite spriteKey={itemDef.spriteKey} filter={itemDef.spriteFilter} size={36} />}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--text-main)' }}>{deal.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-dim)', lineHeight: 1.35 }}>{deal.subtitle}</div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }} className="tabular">
                    {deal.kind === 'sell_buyback' ? (
                      <>
                        Payout: <strong style={{ color: 'var(--emerald)' }}>+{formatNumber(deal.goldPayout ?? 0)}g</strong> (Own: {formatNumber(owned)})
                      </>
                    ) : (
                      <>
                        Cost: <strong style={{ color: 'var(--gold-bright)' }}>{formatNumber(deal.goldCost ?? 0)}g</strong>
                        {deal.threadCost ? <> + <strong>{deal.threadCost}× Threads</strong></> : null}
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${deal.kind === 'sell_buyback' ? 'btn-emerald' : 'btn-gold'}`}
                    disabled={disabled}
                    onClick={() => buyMerchantDeal(deal.id)}
                  >
                    {lockedIronman
                      ? '🛡️ Ironman Locked'
                      : !win.isOpen
                        ? 'Away on the Road'
                        : soldOut
                          ? 'Sold Out'
                          : deal.kind === 'sell_buyback'
                            ? `Sell ×${deal.qty} (2× Gold)`
                            : 'Buy Deal'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        {isIronman && (
          <div style={{ marginTop: 10, fontSize: 11.5, color: 'var(--text-dim)' }}>
            🛡️ <strong>Ironman Mode:</strong> Direct outfit, egg, and warchest deals are locked. Refine Stones, Rare Seeds, Void Crystals, and 2× Gold material buybacks remain open!
          </div>
        )}
      </div>

      {/* Section 2: Tavern Notice Board (Daily & Weekly Bounties) */}
      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ScrollText size={18} color="#7cf6ff" />
            <h2 style={{ margin: 0, fontSize: 16, color: '#7cf6ff' }}>Tavern Notice Board</h2>
          </div>
          <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <span>Dailies reset in <strong>{formatDuration(getMsUntilNextUtcDay(now))}</strong></span>
            <span>Weeklies reset in <strong>{formatDuration(getMsUntilNextUtcWeek(now))}</strong></span>
          </div>
        </div>

        {/* Daily Bounties */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--gold-bright)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={13} /> Daily Bounties (3)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
            {boardSnapshot.dailies.map(renderBountyCard)}
          </div>
        </div>

        {/* Weekly Bounties + Bonus Chest */}
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: '#c4a4fa', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Award size={13} /> Weekly Contracts (2)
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
