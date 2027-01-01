import React, { useEffect, useState } from 'react';
import { Clock, ShoppingBag, SlidersHorizontal, Star } from 'lucide-react';
import {
  ARTISAN_THREAD_EXCHANGE_COST,
  getArtisanThreadCost,
  SKILLING_PIECE_IDS,
  SOVEREIGN_SCEPTER_THREAD_COST,
} from '../data/luckyDropTable';
import { ITEMS } from '../data/items';
import { getTreasuryOfferCost, isShopUpgradeRebirthSafe, ROYAL_TREASURY_OFFERS, SHOP_UPGRADES, upgradeCost } from '../data/realmSystems';
import { getShopUpgradeUnlockInfo } from '../data/progressionUnlocks';
import { getMerchantDealPurchased, getMerchantDeals, getMerchantWindow } from '../data/tavernSystems';
import { formatDuration, formatNumber } from '../data/xp';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { getOwnedQty } from '../engine/skillEngine';
import type { GameState, ShopSortMode, ShopUpgradeDef } from '../types/game';
import { Sprite } from './Sprite';

export function sortAndFilterShopUpgrades(
  upgrades: ShopUpgradeDef[],
  state: Pick<GameState, 'qolUpgrades' | 'huntingUpgrades' | 'slayerUpgrades' | 'gold' | 'huntingTrophies'>,
  sortMode: ShopSortMode,
  hideMaxed: boolean,
): { items: ShopUpgradeDef[]; hiddenMaxedCount: number } {
  let hiddenMaxedCount = 0;

  const isMaxed = (u: ShopUpgradeDef): boolean => {
    const cur = (u.store === 'qol' ? state.qolUpgrades : state.huntingUpgrades)[u.id] ?? 0;
    const unlockedViaBounty = u.id === 'qol_auto_switch_loadout' && (state.slayerUpgrades.autoSwitchLoadout ?? 0) >= 1;
    return cur >= u.maxLevel || unlockedViaBounty;
  };

  const getCost = (u: ShopUpgradeDef): number => {
    const cur = (u.store === 'qol' ? state.qolUpgrades : state.huntingUpgrades)[u.id] ?? 0;
    return upgradeCost(u, cur);
  };

  const isAffordable = (u: ShopUpgradeDef): boolean => {
    if (isMaxed(u)) return false;
    const have = u.currency === 'gold' ? state.gold : state.huntingTrophies;
    return have >= getCost(u);
  };

  const filtered = upgrades.filter((u) => {
    if (hideMaxed && isMaxed(u)) {
      hiddenMaxedCount += 1;
      return false;
    }
    return true;
  });

  if (sortMode === 'default') {
    return { items: filtered, hiddenMaxedCount };
  }

  const sorted = [...filtered].sort((a, b) => {
    const aMax = isMaxed(a);
    const bMax = isMaxed(b);
    if (sortMode === 'name') {
      return a.name.localeCompare(b.name);
    }
    if (aMax !== bMax) return aMax ? 1 : -1;
    if (sortMode === 'affordable') {
      const aAff = isAffordable(a);
      const bAff = isAffordable(b);
      if (aAff !== bAff) return aAff ? -1 : 1;
      return getCost(a) - getCost(b);
    }
    if (sortMode === 'price_asc') {
      return getCost(a) - getCost(b);
    }
    if (sortMode === 'price_desc') {
      return getCost(b) - getCost(a);
    }
    return 0;
  });

  return { items: sorted, hiddenMaxedCount };
}

export const ShopView: React.FC = () => {
  const {
    state,
    shopTab,
    setShopTab,
    buyShopUpgrade,
    buyTreasuryOffer,
    buyMerchantDeal,
    setShowAutoLootModal,
    claimSkillingPieceWithThreads,
    updateSettings,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      shopTab: s.shopTab,
      setShopTab: s.setShopTab,
      buyShopUpgrade: s.buyShopUpgrade,
      buyTreasuryOffer: s.buyTreasuryOffer,
      buyMerchantDeal: s.buyMerchantDeal,
      setShowAutoLootModal: s.setShowAutoLootModal,
      claimSkillingPieceWithThreads: s.claimSkillingPieceWithThreads,
      updateSettings: s.updateSettings,
    })),
  );

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const wishlist = state.settings.shopWishlist ?? [];
  const sortMode: ShopSortMode = state.settings.shopSortMode ?? 'default';
  const hideMaxed = Boolean(state.settings.shopHideMaxed);

  const toggleWishlist = (id: string) => {
    const next = wishlist.includes(id) ? wishlist.filter((x) => x !== id) : [...wishlist, id];
    updateSettings({ shopWishlist: next });
  };

  const qol = SHOP_UPGRADES.filter((u) => u.store === 'qol');
  const hunting = SHOP_UPGRADES.filter((u) => u.store === 'hunting');
  const [qolCat, setQolCat] = useState<'all' | 'automation' | 'crafting' | 'combat' | 'luck' | 'capacity'>('all');
  const [showLockedUpgrades, setShowLockedUpgrades] = useState(false);
  const getQolCategory = (id: string): 'automation' | 'crafting' | 'combat' | 'luck' | 'capacity' => {
    if (id.includes('auto') || id.includes('replant') || id.includes('open_chest') || id.includes('bury')) return 'automation';
    if (id.includes('craft') || id.includes('verdant') || id.includes('preserve') || id.includes('dual_wc') || id.includes('salvage')) return 'crafting';
    if (id.includes('phoenix') || id.includes('blessing') || id.includes('eat') || id.includes('frenzy')) return 'combat';
    if (id.includes('ember') || id.includes('chest') || id.includes('unique') || id.includes('lucky')) return 'luck';
    return 'capacity';
  };
  const filteredQolRaw = qolCat === 'all' ? qol : qol.filter((u) => getQolCategory(u.id) === qolCat);
  const lockedQolCount = filteredQolRaw.filter((u) => !getShopUpgradeUnlockInfo(state, u.id).unlocked).length;
  const filteredQolUnlocked = showLockedUpgrades
    ? filteredQolRaw
    : filteredQolRaw.filter((u) => getShopUpgradeUnlockInfo(state, u.id).unlocked);
  const qolProcessed = sortAndFilterShopUpgrades(filteredQolUnlocked, state, sortMode, hideMaxed);
  const huntingProcessed = sortAndFilterShopUpgrades(hunting, state, sortMode, hideMaxed);
  const totalHiddenMaxed = qolProcessed.hiddenMaxedCount + huntingProcessed.hiddenMaxedCount;

  const threads = state.artisanThreads ?? 0;
  const showTrophies =
    state.huntingTrophies > 0 ||
    Object.keys(state.huntingUpgrades ?? {}).length > 0 ||
    (state.skills.hunting?.level ?? 1) >= 5 ||
    state.rebirthCount > 0 ||
    Boolean(state.settings?.showAllLockedContent);
  const showThreads =
    threads > 0 ||
    (state.skills.salvaging?.level ?? 1) >= 5 ||
    state.rebirthCount > 0 ||
    Boolean(state.settings?.showAllLockedContent);
  const isIronman = state.gameMode === 'ironman';
  const skillingSorted = [...SKILLING_PIECE_IDS, 'sk_sovereign_scepter'].sort((a, b) => {
    const aFound = state.discoveredItems.includes(a) ? 1 : 0;
    const bFound = state.discoveredItems.includes(b) ? 1 : 0;
    return aFound - bFound;
  });

  const win = getMerchantWindow(now);
  const deals = getMerchantDeals(state, win.cycleId);

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sprite spriteKey="item_gold" size={48} />
          <div>
            <h1 className="page-title">Shop</h1>
            <p className="page-subtitle">
              Permanent Auto-QoL & Capacity upgrades survive Rebirth; Gold power/economy upgrades and Hunting Trophy relics reset on Rebirth, alongside the Caravan, Treasury, and Thread Exchange.
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-gold tabular">Gold: {formatNumber(state.gold)}</span>
              {showTrophies && (
                <span
                  className="badge badge-violet tabular"
                  title="Earned from Hunting & Beastcraft Expeditions — spent in Hunting Store (resets on Rebirth)."
                >
                  Hunting Trophies: {formatNumber(state.huntingTrophies)}
                </span>
              )}
              {showThreads && (
                <span
                  className="badge badge-safe tabular"
                  title="Earned from Salvaging spare gear & Tavern Bounties — spent in Treasury & Threads."
                >
                  Artisan Threads: {formatNumber(threads)}
                </span>
              )}
              <span className={`badge ${win.isOpen ? 'badge-safe' : ''}`}>
                <Clock size={11} />{' '}
                {win.isOpen
                  ? `Caravan OPEN · ${formatDuration(win.msRemaining)} left`
                  : `Next Caravan in ${formatDuration(win.msUntilNext)}`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Shop Sub-Tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
        <button
          type="button"
          className={`btn btn-sm ${shopTab === 'upgrades' ? 'btn-gold' : ''}`}
          onClick={() => setShopTab('upgrades')}
        >
          Upgrades
        </button>
        <button
          type="button"
          className={`btn btn-sm ${shopTab === 'caravan' ? 'btn-gold' : ''}`}
          onClick={() => setShopTab('caravan')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <ShoppingBag size={13} /> Caravan
          {win.isOpen && (
            <span className="badge badge-safe" style={{ fontSize: 10, padding: '0 5px' }}>
              OPEN
            </span>
          )}
        </button>
        <button
          type="button"
          className={`btn btn-sm ${shopTab === 'treasury' ? 'btn-gold' : ''}`}
          onClick={() => setShopTab('treasury')}
        >
          Treasury &amp; Threads
        </button>
      </div>

      {shopTab === 'upgrades' && (
        <>
          {wishlist.length > 0 && (
            <div className="panel" style={{ marginBottom: 14, padding: '10px 14px', borderColor: 'rgba(242,204,118,0.55)' }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                ★ Wishlist — Saving Up For ({wishlist.length})
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 8 }}>
                {wishlist.map((wid) => {
                  const wu = SHOP_UPGRADES.find((x) => x.id === wid);
                  if (!wu) return null;
                  const bucket = wu.store === 'qol' ? state.qolUpgrades : state.huntingUpgrades;
                  const cur = bucket[wid] ?? 0;
                  const maxed = cur >= wu.maxLevel;
                  const cost = upgradeCost(wu, cur);
                  const have = wu.currency === 'gold' ? state.gold : state.huntingTrophies;
                  const pct = maxed ? 100 : Math.min(100, Math.round((have / Math.max(1, cost)) * 100));
                  return (
                    <div key={wid} className="card" style={{ padding: '7px 10px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                        <strong style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{wu.name}</strong>
                        <button type="button" className="btn btn-sm" style={{ padding: '1px 5px', fontSize: 10.5 }} onClick={() => toggleWishlist(wid)}>✕</button>
                      </div>
                      <div className="bar-track" style={{ height: 5 }}>
                        <div className="bar-fill" style={{ width: `${pct}%`, background: pct >= 100 ? 'var(--emerald)' : 'var(--gold-bright)' }} />
                      </div>
                      <div className="tabular" style={{ fontSize: 11, color: pct >= 100 ? '#6ef0b4' : 'var(--text-dim)', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{maxed ? 'MAXED ✓' : `${formatNumber(have)} / ${formatNumber(cost)}${wu.currency === 'gold' ? 'g' : ' T'}`}</span>
                        <span>{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sort & Filter Toolbar */}
          <div
            className="panel"
            style={{
              marginBottom: 14,
              padding: '8px 12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <label htmlFor="shop-sort-select" style={{ fontSize: 12.5, color: 'var(--text-dim)', fontWeight: 600 }}>
                Sort Upgrades:
              </label>
              <select
                id="shop-sort-select"
                value={sortMode}
                onChange={(e) => updateSettings({ shopSortMode: e.target.value as ShopSortMode })}
                style={{
                  padding: '5px 9px',
                  borderRadius: 6,
                  background: 'var(--bg-deep)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-main)',
                  fontSize: 12.5,
                  cursor: 'pointer',
                }}
              >
                <option value="default">Default Order</option>
                <option value="price_asc">Price: Low → High</option>
                <option value="price_desc">Price: High → Low</option>
                <option value="affordable">Affordable First</option>
                <option value="name">Name: A → Z</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {lockedQolCount > 0 && (
                <button
                  type="button"
                  className={`btn btn-sm ${showLockedUpgrades ? 'btn-violet' : ''}`}
                  onClick={() => setShowLockedUpgrades((v) => !v)}
                  title="Reveal Shop upgrades gated behind higher skill levels"
                >
                  {showLockedUpgrades ? `✓ Showing Locked (${lockedQolCount})` : `🔒 Show Locked (${lockedQolCount})`}
                </button>
              )}
              <button
                type="button"
                className={`btn btn-sm ${hideMaxed ? 'btn-gold' : ''}`}
                onClick={() => updateSettings({ shopHideMaxed: !hideMaxed })}
              >
                {hideMaxed
                  ? `✓ Hide Maxed${totalHiddenMaxed > 0 ? ` (${totalHiddenMaxed} hidden)` : ''}`
                  : 'Hide Maxed'}
              </button>
            </div>
          </div>

          {(() => {
            const keptQolOwned = qol.filter((u) => isShopUpgradeRebirthSafe(u.id) && (state.qolUpgrades[u.id] ?? 0) > 0).length;
            const resetQolOwned = qol.filter((u) => !isShopUpgradeRebirthSafe(u.id) && (state.qolUpgrades[u.id] ?? 0) > 0).length;
            const huntingOwned = hunting.filter((u) => (state.huntingUpgrades[u.id] ?? 0) > 0).length;
            return (
              <div
                style={{
                  display: 'flex',
                  gap: 10,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  marginBottom: 12,
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--border-subtle)',
                  background: 'rgba(10, 14, 22, 0.45)',
                  fontSize: 12,
                }}
              >
                <span style={{ color: '#5ce09d' }}>
                  <strong>✓ Keeps on Rebirth:</strong> Bank Slots, Loadouts, Slot Empowering &amp; Auto-QoL ({keptQolOwned} owned)
                </span>
                <span style={{ color: 'var(--text-muted)' }}>·</span>
                <span style={{ color: '#f6d37f' }}>
                  <strong>↺ Resets on Rebirth:</strong> Gold Power/Economy ({resetQolOwned} owned) &amp; Hunting Store ({huntingOwned} owned)
                </span>
              </div>
            );
          })()}
          <div className="grid-2">
            <div className="panel">
              <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)' }}>Gold Shop Upgrades</h3>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
                {([
                  ['all', 'All'],
                  ['automation', 'Automation'],
                  ['crafting', 'Crafting & Gathering'],
                  ['combat', 'Combat & Survival'],
                  ['luck', 'Luck & Loot'],
                  ['capacity', 'Capacity & Loadouts'],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`btn btn-sm ${qolCat === key ? 'btn-gold' : ''}`}
                    style={{ fontSize: 11.5, padding: '2px 8px' }}
                    onClick={() => setQolCat(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {qolProcessed.items.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                    No upgrades match the current filter.
                  </div>
                ) : (
                  qolProcessed.items.map((u) => {
                    const unlockInfo = getShopUpgradeUnlockInfo(state, u.id);
                    const cur = state.qolUpgrades[u.id] ?? 0;
                    const unlockedViaBounty = u.id === 'qol_auto_switch_loadout' && (state.slayerUpgrades.autoSwitchLoadout ?? 0) >= 1;
                    const maxed = cur >= u.maxLevel || unlockedViaBounty;
                    const cost = upgradeCost(u, cur);
                    const statusPill = (() => {
                      if (u.id === 'qol_autoeat') return { label: state.autoEatEnabled ? `ACTIVE: ON (T${1 + cur})` : 'PAUSED: OFF', on: state.autoEatEnabled };
                      if (u.id === 'qol_auto_loot' && cur > 0) return { label: `ROUTE: ${state.lootRouteMode.toUpperCase()}`, on: state.lootRouteMode !== 'loot_box' };
                      if (u.id === 'qol_auto_open_chests' && cur > 0) return { label: state.autoOpenChestsEnabled ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoOpenChestsEnabled };
                      if (u.id === 'qol_auto_bury' && cur > 0) return { label: state.autoBuryBonesEnabled ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoBuryBonesEnabled };
                      if (u.id === 'qol_auto_bank_skill' && cur > 0) return { label: state.autoBankSkillingEnabled ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoBankSkillingEnabled };
                      if (u.id === 'qol_auto_pet' && cur > 0) return { label: state.autoEquipPetEnabled ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoEquipPetEnabled };
                      if (u.id === 'qol_auto_faction' && cur > 0) return { label: state.autoFactionEnabled ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoFactionEnabled };
                      if (u.id === 'qol_auto_equip_best' && cur > 0) return { label: state.autoEquipBestGearEnabled !== false ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoEquipBestGearEnabled !== false };
                      if (u.id === 'qol_auto_skilling_gear' && cur > 0) return { label: state.autoEquipSkillingGearEnabled !== false ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoEquipSkillingGearEnabled !== false };
                      if (u.id === 'qol_auto_quick_dash' && cur > 0) return { label: state.autoQuickDashEnabled !== false ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoQuickDashEnabled !== false };
                      if (u.id === 'qol_auto_potion' && cur > 0) return { label: state.autoRestockPotionEnabled !== false ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoRestockPotionEnabled !== false };
                      if (u.id === 'qol_auto_sell' && cur > 0) return { label: state.autoLootRules.autoSellEnabled ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoLootRules.autoSellEnabled };
                      if (u.id === 'qol_auto_salvage' && cur > 0) return { label: state.autoLootRules.autoSalvageEnabled ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoLootRules.autoSalvageEnabled };
                      return null;
                    })();
                    return (
                      <div
                        key={u.id}
                        className="card"
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 12,
                          opacity: unlockInfo.unlocked ? 1 : 0.6,
                          borderColor: maxed ? 'rgba(92,224,157,0.45)' : cur > 0 ? 'rgba(212,168,79,0.42)' : undefined,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14.5, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span>{u.name}</span>
                            <span className="tabular" style={{ color: 'var(--gold)', fontSize: 13 }}>({unlockedViaBounty ? '1' : cur}/{u.maxLevel})</span>
                            {!unlockInfo.unlocked && unlockInfo.requirementLabel && (
                              <span className="badge badge-lethal" style={{ fontSize: 10 }}>
                                🔒 {unlockInfo.requirementLabel}
                              </span>
                            )}
                            {isShopUpgradeRebirthSafe(u.id) ? (
                              <span className="badge badge-safe" style={{ fontSize: 9.5, padding: '1px 5px' }} title="Permanent — survives Rebirth">
                                ✓ Keeps
                              </span>
                            ) : (
                              <span className="badge badge-risky" style={{ fontSize: 9.5, padding: '1px 5px' }} title="Resets on Rebirth">
                                ↺ Resets
                              </span>
                            )}
                            {maxed && <span className="badge badge-safe" style={{ fontSize: 10 }}>✓ OWNED</span>}
                            {statusPill && (
                              <span className={`badge ${statusPill.on ? 'badge-safe' : 'badge-risky'}`} style={{ fontSize: 10 }}>
                                {statusPill.label}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{u.description}</div>
                          <div style={{ fontSize: 12.5, color: '#5ce09d', marginTop: 2 }}>
                            {cur > 0 && !maxed ? `Current: Lv ${cur} → Next: Lv ${cur + 1} (${u.effectLabel})` : u.effectLabel}
                          </div>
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
                            className="btn btn-sm"
                            style={{ padding: '4px 6px' }}
                            onClick={() => toggleWishlist(u.id)}
                            title={wishlist.includes(u.id) ? 'Remove from Wishlist' : 'Pin to Wishlist to track saving progress'}
                            aria-label={`Wishlist ${u.name}`}
                          >
                            <Star size={12} fill={wishlist.includes(u.id) ? '#f2cc76' : 'none'} color={wishlist.includes(u.id) ? '#f2cc76' : 'var(--text-muted)'} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-gold"
                            disabled={!unlockInfo.unlocked || maxed || state.gold < cost}
                            onClick={() => buyShopUpgrade(u.id)}
                          >
                            {!unlockInfo.unlocked ? 'Locked' : unlockedViaBounty ? 'OWNED (Bounty)' : maxed ? 'MAXED' : `${formatNumber(cost)}g`}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="panel">
              <h3 style={{ margin: '0 0 12px', color: '#c4a4fa' }}>Hunting Store (Trophies — Resets on Rebirth)</h3>
              <p style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 0 }}>
                Train <strong>Hunting</strong> &amp; run Beast Expeditions to earn Trophies for powerful run-wide relics. All ranks are unlocked immediately and reset on Rebirth.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {huntingProcessed.items.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                    All Hunting Store relics are maxed!
                  </div>
                ) : (
                  huntingProcessed.items.map((u) => {
                    const cur = state.huntingUpgrades[u.id] ?? 0;
                    const maxed = cur >= u.maxLevel;
                    const cost = upgradeCost(u, cur);
                    return (
                      <div key={u.id} className="card rarity-epic" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                            {u.name} <span className="tabular" style={{ color: '#c4a4fa', fontSize: 13 }}>({cur}/{u.maxLevel})</span>
                            {maxed && <span className="badge badge-safe" style={{ fontSize: 10, marginLeft: 6 }}>✓ MAXED</span>}
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{u.description}</div>
                          <div style={{ fontSize: 13, color: 'var(--gold-bright)', marginTop: 2 }}>{u.effectLabel}</div>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexShrink: 0, alignItems: 'center' }}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{ padding: '4px 6px' }}
                            onClick={() => toggleWishlist(u.id)}
                            title={wishlist.includes(u.id) ? 'Remove from Wishlist' : 'Pin to Wishlist to track saving progress'}
                            aria-label={`Wishlist ${u.name}`}
                          >
                            <Star size={12} fill={wishlist.includes(u.id) ? '#f2cc76' : 'none'} color={wishlist.includes(u.id) ? '#f2cc76' : 'var(--text-muted)'} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-violet"
                            disabled={maxed || state.huntingTrophies < cost}
                            onClick={() => buyShopUpgrade(u.id)}
                          >
                            {maxed ? 'MAXED' : `${cost} Trophies`}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {shopTab === 'caravan' && (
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
                  : state.gold >= (deal.goldCost ?? 0) && threads >= (deal.threadCost ?? 0);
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
      )}

      {shopTab === 'treasury' && (
        <>
          {/* Royal Treasury (Endgame Gold Sink) */}
          <div className="panel" style={{ borderColor: 'rgba(242,204,118,0.45)', opacity: isIronman ? 0.72 : 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <div>
                <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>Royal Treasury (Endgame Gold Sink)</h3>
                <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '2px 0 0' }}>
                  {isIronman
                    ? '🛡️ Locked in Ironman Mode — gather and craft all materials & caches yourself.'
                    : 'Invest surplus Gold into Refinement Stones, Void Crystals, caches, instant Golden Frenzy, or scaling Rebirth Shard tributes.'}
                </p>
              </div>
              <span className="badge badge-gold tabular" style={{ fontSize: 13 }}>
                {isIronman ? '🛡️ Ironman Locked' : `${formatNumber(state.gold)}g`}
              </span>
            </div>
            <div className="grid-3">
              {ROYAL_TREASURY_OFFERS.map((offer) => {
                const locked = Boolean(offer.rebirthReq && state.rebirthCount < offer.rebirthReq);
                const counter = offer.kind === 'frenzy'
                  ? state.treasuryFrenzyBuysThisRebirth ?? 0
                  : state.treasuryTithesThisRebirth ?? 0;
                const unitCost = getTreasuryOfferCost(offer, counter);
                return (
                  <div key={offer.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <strong style={{ fontSize: 13.5, color: 'var(--gold-bright)' }}>{offer.name}</strong>
                        {offer.kind === 'shard_tithe' && (
                          <span className="badge badge-violet tabular" style={{ fontSize: 10.5 }}>
                            Tithes: {counter}
                          </span>
                        )}
                        {offer.kind === 'frenzy' && counter > 0 && (
                          <span className="badge badge-gold tabular" style={{ fontSize: 10.5 }}>
                            Buys: {counter}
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
                        disabled={isIronman || locked || state.gold < unitCost}
                        onClick={() => buyTreasuryOffer(offer.id, 1)}
                      >
                        {isIronman ? 'Ironman Locked' : locked ? `Requires R${offer.rebirthReq}` : `Buy (${formatNumber(unitCost)}g)`}
                      </button>
                      {offer.allowBulk && !locked && !isIronman && (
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
          <div className="panel" style={{ marginTop: 14, borderColor: 'rgba(92,224,157,0.4)', opacity: isIronman ? 0.72 : 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <div>
                <h3 style={{ margin: 0, color: '#5ce09d' }}>Artisan Thread Exchange (Skilling Outfit Pity)</h3>
                <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '2px 0 0' }}>
                  {isIronman
                    ? '🛡️ Locked in Ironman Mode — loot skilling outfit pieces directly from chests & Lucky Drops.'
                    : <>Salvaging any duplicate skilling gear yields <strong>+1 Artisan Thread</strong>. Spend <strong>{ARTISAN_THREAD_EXCHANGE_COST} Threads</strong> for any set piece or <strong>{SOVEREIGN_SCEPTER_THREAD_COST} Threads</strong> for the mythic Sovereign Artisan&apos;s Scepter (Rebirth-safe).</>}
                </p>
              </div>
              <span className="badge badge-safe tabular" style={{ fontSize: 13 }}>
                {isIronman ? '🛡️ Ironman Locked' : `${threads} Artisan Threads`}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 8 }}>
              {skillingSorted.map((id) => {
                const it = ITEMS[id];
                if (!it) return null;
                const found = state.discoveredItems.includes(id);
                const cost = getArtisanThreadCost(id);
                const isSkillingWeapon = it.isSkillingGear && it.slot === 'weapon';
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
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                          {isSkillingWeapon && (
                            <span style={{ color: '#6ee7b7', fontWeight: 700 }}>⚒ Skilling Weapon</span>
                          )}
                          <span>{found ? 'Discovered' : id === 'sk_sovereign_scepter' ? 'Missing · Mythic Lucky' : 'Missing · 2× Lucky Bias'}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-emerald"
                      disabled={isIronman || threads < cost}
                      onClick={() => claimSkillingPieceWithThreads(id)}
                      style={{ flexShrink: 0 }}
                    >
                      {isIronman ? 'Locked' : `${cost} 🧵`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
