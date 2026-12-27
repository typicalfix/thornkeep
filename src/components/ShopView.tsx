import React from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { SHOP_UPGRADES, upgradeCost } from '../data/realmSystems';
import { formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

export const ShopView: React.FC = () => {
  const { state, buyShopUpgrade, setShowAutoLootModal } = useGameStore();
  const qol = SHOP_UPGRADES.filter((u) => u.store === 'qol');
  const hunting = SHOP_UPGRADES.filter((u) => u.store === 'hunting');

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
            <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
              <span className="badge badge-gold tabular">Gold: {formatNumber(state.gold)}</span>
              <span className="badge badge-violet tabular">Hunting Trophies: {formatNumber(state.huntingTrophies)}</span>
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
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                      {u.name} <span className="tabular" style={{ color: 'var(--gold)', fontSize: 11.5 }}>({unlockedViaBounty ? '1' : cur}/{u.maxLevel})</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>{u.description}</div>
                    <div style={{ fontSize: 11, color: '#5ce09d', marginTop: 2 }}>{u.effectLabel}</div>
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
          <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 0 }}>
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
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                      {u.name} <span className="tabular" style={{ color: '#c4a4fa', fontSize: 11.5 }}>({cur}/{u.maxLevel})</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>{u.description}</div>
                    <div style={{ fontSize: 11, color: 'var(--gold-bright)', marginTop: 2 }}>{u.effectLabel}</div>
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
    </div>
  );
};
