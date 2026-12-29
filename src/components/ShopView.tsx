import React, { useState } from 'react';
import { SlidersHorizontal, Star } from 'lucide-react';
import { ARTISAN_THREAD_EXCHANGE_COST, SKILLING_PIECE_IDS } from '../data/luckyDropTable';
import { ITEMS } from '../data/items';
import { getTreasuryOfferCost, ROYAL_TREASURY_OFFERS, SHOP_UPGRADES, upgradeCost } from '../data/realmSystems';
import { formatNumber } from '../data/xp';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

export const ShopView: React.FC = () => {
  const { state, buyShopUpgrade, buyTreasuryOffer, setShowAutoLootModal, claimSkillingPieceWithThreads, updateSettings } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      buyShopUpgrade: s.buyShopUpgrade,
      buyTreasuryOffer: s.buyTreasuryOffer,
      setShowAutoLootModal: s.setShowAutoLootModal,
      claimSkillingPieceWithThreads: s.claimSkillingPieceWithThreads,
      updateSettings: s.updateSettings,
    })),
  );
  const wishlist = state.settings.shopWishlist ?? [];
  const toggleWishlist = (id: string) => {
    const next = wishlist.includes(id) ? wishlist.filter((x) => x !== id) : [...wishlist, id];
    updateSettings({ shopWishlist: next });
  };
  const qol = SHOP_UPGRADES.filter((u) => u.store === 'qol');
  const hunting = SHOP_UPGRADES.filter((u) => u.store === 'hunting');
  const [qolCat, setQolCat] = useState<'all' | 'automation' | 'crafting' | 'combat' | 'luck' | 'capacity'>('all');
  const getQolCategory = (id: string): 'automation' | 'crafting' | 'combat' | 'luck' | 'capacity' => {
    if (id.includes('auto') || id.includes('replant') || id.includes('open_chest') || id.includes('bury')) return 'automation';
    if (id.includes('craft') || id.includes('verdant') || id.includes('preserve') || id.includes('dual_wc') || id.includes('salvage')) return 'crafting';
    if (id.includes('phoenix') || id.includes('blessing') || id.includes('eat') || id.includes('frenzy')) return 'combat';
    if (id.includes('ember') || id.includes('chest') || id.includes('unique') || id.includes('lucky')) return 'luck';
    return 'capacity';
  };
  const filteredQol = qolCat === 'all' ? qol : qol.filter((u) => getQolCategory(u.id) === qolCat);
  const threads = state.artisanThreads ?? 0;
  const isIronman = state.gameMode === 'ironman';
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

      <div className="grid-2">
        <div className="panel">
          <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)' }}>Quality-of-Life Upgrades (Gold)</h3>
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
            {filteredQol.map((u) => {
              const cur = state.qolUpgrades[u.id] ?? 0;
              const unlockedViaBounty = u.id === 'qol_auto_switch_loadout' && (state.slayerUpgrades.autoSwitchLoadout ?? 0) >= 1;
              const maxed = cur >= u.maxLevel || unlockedViaBounty;
              const cost = upgradeCost(u, cur);
              const statusPill = (() => {
                if (u.id === 'qol_autoeat' && cur > 0) return { label: state.autoEatEnabled ? 'ACTIVE: ON' : 'PAUSED: OFF', on: state.autoEatEnabled };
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
                <div key={u.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, borderColor: maxed ? 'rgba(92,224,157,0.45)' : cur > 0 ? 'rgba(212,168,79,0.42)' : undefined }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14.5, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span>{u.name}</span>
                      <span className="tabular" style={{ color: 'var(--gold)', fontSize: 13 }}>({unlockedViaBounty ? '1' : cur}/{u.maxLevel})</span>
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
      <div className="panel" style={{ marginTop: 14, borderColor: 'rgba(242,204,118,0.45)', opacity: isIronman ? 0.72 : 1 }}>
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
                : <>Salvaging any duplicate skilling outfit piece yields <strong>+1 Artisan Thread</strong>. Spend <strong>{ARTISAN_THREAD_EXCHANGE_COST} Threads</strong> to claim any missing piece directly (Rebirth-safe).</>}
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
                  disabled={isIronman || threads < ARTISAN_THREAD_EXCHANGE_COST}
                  onClick={() => claimSkillingPieceWithThreads(id)}
                  style={{ flexShrink: 0 }}
                >
                  {isIronman ? 'Locked' : `${ARTISAN_THREAD_EXCHANGE_COST} 🧵`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
