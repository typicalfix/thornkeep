import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { ARTISAN_THREAD_EXCHANGE_COST, SKILLING_PIECE_IDS } from '../data/luckyDropTable';
import { ITEMS } from '../data/items';
import { getTreasuryOfferCost, ROYAL_TREASURY_OFFERS, SHOP_UPGRADES, upgradeCost } from '../data/realmSystems';
import { formatNumber } from '../data/xp';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

export const ShopView: React.FC = () => {
  const { state, buyShopUpgrade, buyTreasuryOffer, setShowAutoLootModal, claimSkillingPieceWithThreads } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      buyShopUpgrade: s.buyShopUpgrade,
      buyTreasuryOffer: s.buyTreasuryOffer,
      setShowAutoLootModal: s.setShowAutoLootModal,
      claimSkillingPieceWithThreads: s.claimSkillingPieceWithThreads,
    })),
  );
  const qol = SHOP_UPGRADES.filter((u) => u.store === 'qol');
  const hunting = SHOP_UPGRADES.filter((u) => u.store === 'hunting');
  const threads = state.artisanThreads ?? 0;
  const skillingSorted = [...SKILLING_PIECE_IDS].sort((a, b) => {
    const aFound = state.discoveredItems.includes(a) ? 1 : 0;
    const bFound = state.discoveredItems.includes(b) ? 1 : 0;
    return aFound - bFound;
  });

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sprite spriteKey="item_gold" size={48} />
          <div>
            <h1 className="page-title">Upgrade Shop</h1>
            <p className="page-subtitle">
              Spend Gold on permanent Quality-of-Life upgrades, or Hunting Trophies on permanent account relics — <strong>everything here carries over Rebirth!</strong>
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-gold tabular">Gold: {formatNumber(state.gold)}</span>
              <span className="badge badge-violet tabular">Hunting Trophies: {formatNumber(state.huntingTrophies)}</span>
              <span className="badge badge-safe tabular">Artisan Threads: {formatNumber(threads)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <h3 style={{ margin: '0 0 12px', color: 'var(--gold-bright)' }}>Quality-of-Life Upgrades (Gold)</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {qol.map((u) => {
              const cur = state.qolUpgrades[u.id] ?? 0;
              const unlockedViaBounty = u.id === 'qol_auto_switch_loadout' && (state.slayerUpgrades.autoSwitchLoadout ?? 0) >= 1;
              const maxed = cur >= u.maxLevel || unlockedViaBounty;
              const cost = upgradeCost(u, cur);
              return (
                <div key={u.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                      {u.name} <span className="tabular" style={{ color: 'var(--gold)', fontSize: 13 }}>({unlockedViaBounty ? '1' : cur}/{u.maxLevel})</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{u.description}</div>
                    <div style={{ fontSize: 13, color: '#5ce09d', marginTop: 2 }}>{u.effectLabel}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0, alignItems: 'center' }}>
                    {maxed && (u.id === 'qol_auto_sell' || u.id === 'qol_auto_salvage') && (
                      <button
                        type="button"
                        className="btn btn-sm btn-violet"
                        onClick={() => setShowAutoLootModal(true)}
                      >
                        <SlidersHorizontal size={12} /> Rules
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-sm btn-gold"
                      disabled={maxed || state.gold < cost}
                      onClick={() => buyShopUpgrade(u.id)}
                    >
                      {unlockedViaBounty ? 'OWNED (Bounty)' : maxed ? 'MAXED' : `${formatNumber(cost)}g`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel">
          <h3 style={{ margin: '0 0 12px', color: '#c4a4fa' }}>Hunting Store (Trophies — Rebirth-Safe)</h3>
          <p style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 0 }}>
            Train the <strong>Hunting</strong> skill to earn Trophies for permanent account-wide relics.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {hunting.map((u) => {
              const cur = state.huntingUpgrades[u.id] ?? 0;
              const maxed = cur >= u.maxLevel;
              const cost = upgradeCost(u, cur);
              return (
                <div key={u.id} className="card rarity-epic" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                      {u.name} <span className="tabular" style={{ color: '#c4a4fa', fontSize: 13 }}>({cur}/{u.maxLevel})</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{u.description}</div>
                    <div style={{ fontSize: 13, color: 'var(--gold-bright)', marginTop: 2 }}>{u.effectLabel}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-violet"
                    disabled={maxed || state.huntingTrophies < cost}
                    onClick={() => buyShopUpgrade(u.id)}
                  >
                    {maxed ? 'MAXED' : `${cost} Trophies`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Royal Treasury (Endgame Gold Sink) */}
      <div className="panel" style={{ marginTop: 14, borderColor: 'rgba(242,204,118,0.45)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
          <div>
            <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>Royal Treasury (Endgame Gold Sink)</h3>
            <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '2px 0 0' }}>
              Invest surplus Gold into Refinement Stones, Void Crystals, caches, instant Golden Frenzy, or scaling Rebirth Shard tributes.
            </p>
          </div>
          <span className="badge badge-gold tabular" style={{ fontSize: 13 }}>
            {formatNumber(state.gold)}g
          </span>
        </div>
        <div className="grid-3">
          {ROYAL_TREASURY_OFFERS.map((offer) => {
            const locked = Boolean(offer.rebirthReq && state.rebirthCount < offer.rebirthReq);
            const tithes = state.treasuryTithesThisRebirth ?? 0;
            const unitCost = getTreasuryOfferCost(offer, tithes);
            return (
              <div key={offer.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontSize: 13.5, color: 'var(--gold-bright)' }}>{offer.name}</strong>
                    {offer.kind === 'shard_tithe' && (
                      <span className="badge badge-violet tabular" style={{ fontSize: 10.5 }}>
                        Tithes: {tithes}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginTop: 4 }}>{offer.description}</div>
                </div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-gold"
                    style={{ flex: 1 }}
                    disabled={locked || state.gold < unitCost}
                    onClick={() => buyTreasuryOffer(offer.id, 1)}
                  >
                    {locked ? `Requires R${offer.rebirthReq}` : `Buy (${formatNumber(unitCost)}g)`}
                  </button>
                  {offer.allowBulk && !locked && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm"
                        disabled={state.gold < unitCost * 5}
                        onClick={() => buyTreasuryOffer(offer.id, 5)}
                        title={`Buy ×5 (${formatNumber(unitCost * 5)}g)`}
                      >
                        ×5
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        disabled={state.gold < unitCost * 10}
                        onClick={() => buyTreasuryOffer(offer.id, 10)}
                        title={`Buy ×10 (${formatNumber(unitCost * 10)}g)`}
                      >
                        ×10
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Artisan Thread Exchange (Duplicate Skilling Gear Pity) */}
      <div className="panel" style={{ marginTop: 14, borderColor: 'rgba(92,224,157,0.4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
          <div>
            <h3 style={{ margin: 0, color: '#5ce09d' }}>Artisan Thread Exchange (Skilling Outfit Pity)</h3>
            <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '2px 0 0' }}>
              Salvaging any duplicate skilling outfit piece yields <strong>+1 Artisan Thread</strong>. Spend <strong>{ARTISAN_THREAD_EXCHANGE_COST} Threads</strong> to claim any missing piece directly (Rebirth-safe).
            </p>
          </div>
          <span className="badge badge-safe tabular" style={{ fontSize: 13 }}>
            {threads} Artisan Threads
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 8 }}>
          {skillingSorted.map((id) => {
            const it = ITEMS[id];
            if (!it) return null;
            const found = state.discoveredItems.includes(id);
            return (
              <div
                key={id}
                className={`card rarity-${it.rarity}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  opacity: found ? 0.72 : 1,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <Sprite spriteKey={it.spriteKey} filter={it.spriteFilter} size={30} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {found ? '✓ ' : ''}{it.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {found ? 'Discovered' : 'Missing · 2× Lucky Bias'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-emerald"
                  disabled={threads < ARTISAN_THREAD_EXCHANGE_COST}
                  onClick={() => claimSkillingPieceWithThreads(id)}
                  style={{ flexShrink: 0 }}
                >
                  {ARTISAN_THREAD_EXCHANGE_COST} 🧵
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
