import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Lock, Recycle, Search, Shield, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { ALL_ITEMS, ITEMS } from '../data/items';
import { formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import {
  ALL_RARITIES,
  isSalvageableItem,
  previewAutoRulesOnBank,
  RARITY_SALVAGE_HINT,
} from '../engine/salvageEngine';
import type { AutoFilterMode, Rarity } from '../types/game';
import { Sprite } from './Sprite';

const MODE_LABELS: Record<AutoFilterMode, string> = {
  keep: 'Keep',
  sell: 'Auto-Sell',
  salvage: 'Auto-Salvage',
};

export const AutoLootModal: React.FC = () => {
  const showAutoLootModal = useGameStore((s) => s.showAutoLootModal);
  const rules = useGameStore((s) => s.state.autoLootRules);
  const qolUpgrades = useGameStore((s) => s.state.qolUpgrades);
  const bank = useGameStore((s) => s.state.bank);
  const inventory = useGameStore((s) => s.state.inventory);
  const state = useGameStore((s) => s.state);
  const setShowAutoLootModal = useGameStore((s) => s.setShowAutoLootModal);
  const setView = useGameStore((s) => s.setView);
  const updateAutoLootRules = useGameStore((s) => s.updateAutoLootRules);
  const setAutoLootRarityMode = useGameStore((s) => s.setAutoLootRarityMode);
  const setAutoLootItemOverride = useGameStore((s) => s.setAutoLootItemOverride);
  const applyAutoLootRulesToBank = useGameStore((s) => s.applyAutoLootRulesToBank);

  const ref = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (showAutoLootModal && !el.open) el.showModal();
    if (!showAutoLootModal && el.open) el.close();
  }, [showAutoLootModal]);

  const sellOwned = (qolUpgrades.qol_auto_sell ?? 0) >= 1;
  const salvageOwned = (qolUpgrades.qol_auto_salvage ?? 0) >= 1;
  const masteryRank = qolUpgrades.qol_salvage_mastery ?? 0;

  const bankPreview = useMemo(
    () => (showAutoLootModal ? previewAutoRulesOnBank(state) : { toSell: [], toSalvage: [], totalSellGold: 0 }),
    [state, showAutoLootModal],
  );
  const previewSellCount = bankPreview.toSell.reduce((s, [, q]) => s + q, 0);
  const previewSalvageCount = bankPreview.toSalvage.reduce((s, [, q]) => s + q, 0);

  const searchResults = useMemo(() => {
    if (!showAutoLootModal) return [];
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const ownedSet = new Set([
      ...Object.keys(bank).filter((id) => (bank[id] ?? 0) > 0),
      ...Object.keys(inventory ?? {}).filter((id) => (inventory[id] ?? 0) > 0),
    ]);
    return ALL_ITEMS.filter(
      (it) =>
        !it.isEternal &&
        !it.stats?.isSkillcape &&
        !it.stats?.isMaxCape &&
        `${it.name} ${it.rarity} ${it.kind}`.toLowerCase().includes(q),
    )
      .sort((a, b) => Number(ownedSet.has(b.id)) - Number(ownedSet.has(a.id)) || a.name.localeCompare(b.name))
      .slice(0, 14);
  }, [showAutoLootModal, search, bank, inventory]);

  const overrides = Object.entries(rules?.itemOverrides ?? {}).filter(([id]) => Boolean(ITEMS[id]));

  const goShop = () => {
    setShowAutoLootModal(false);
    setView('shop');
  };

  return (
    <dialog
      ref={ref}
      className="thornkeep-dialog"
      style={{ maxWidth: 740, width: '94vw' }}
      onCancel={(e) => {
        e.preventDefault();
        setShowAutoLootModal(false);
      }}
      onClick={(e) => {
        if (e.target === ref.current) setShowAutoLootModal(false);
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <SlidersHorizontal size={22} color="var(--gold-bright)" />
            <div>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)', fontSize: 20 }}>
                Auto-Sell &amp; Auto-Salvage Rules
              </h2>
              <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                Automatically turn unwanted gear drops into Gold or crafting materials &amp; Refinement Stones.
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => setShowAutoLootModal(false)}>
            <X size={14} />
          </button>
        </div>

        {/* Top Upgrade Toggle Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
          <div className="card" style={{ borderColor: sellOwned && rules.autoSellEnabled ? 'var(--border-gold)' : undefined }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 13.5, color: 'var(--gold-bright)' }}>
                  💰 Merchant&apos;s Ledger (Auto-Sell)
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>
                  Auto-sells matching drops for full vendor Gold value.
                </div>
              </div>
              {sellOwned ? (
                <button
                  type="button"
                  className={`btn btn-sm ${rules.autoSellEnabled ? 'btn-gold' : ''}`}
                  onClick={() => updateAutoLootRules({ autoSellEnabled: !rules.autoSellEnabled })}
                >
                  {rules.autoSellEnabled ? 'ON' : 'OFF'}
                </button>
              ) : (
                <button type="button" className="btn btn-sm btn-gold" onClick={goShop}>
                  <Lock size={11} /> Shop
                </button>
              )}
            </div>
          </div>

          <div className="card" style={{ borderColor: salvageOwned && rules.autoSalvageEnabled ? 'rgba(52,194,125,0.6)' : undefined }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 13.5, color: '#6ceaa3', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Recycle size={14} /> Runesmith&apos;s Crucible (Auto-Salvage)
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>
                  Salvages gear into materials + Refine Stones / Void Crystals.
                </div>
              </div>
              {salvageOwned ? (
                <button
                  type="button"
                  className={`btn btn-sm ${rules.autoSalvageEnabled ? 'btn-emerald' : ''}`}
                  onClick={() => updateAutoLootRules({ autoSalvageEnabled: !rules.autoSalvageEnabled })}
                >
                  {rules.autoSalvageEnabled ? 'ON' : 'OFF'}
                </button>
              ) : (
                <button type="button" className="btn btn-sm btn-emerald" onClick={goShop}>
                  <Lock size={11} /> Shop
                </button>
              )}
            </div>
            {masteryRank > 0 && (
              <div style={{ marginTop: 6 }}>
                <span className="badge badge-violet" style={{ fontSize: 9.5 }}>
                  <Sparkles size={9} /> Master Crucible Lv {masteryRank}: +{masteryRank * 10}% Mats · +{masteryRank * 5}% Upgrade Odds
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Gear Rules by Rarity */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--gold-bright)', marginBottom: 8 }}>
            Default Gear Rules by Rarity
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {ALL_RARITIES.map((rarity: Rarity) => {
              const mode = rules.gearByRarity[rarity] ?? 'keep';
              return (
                <div
                  key={rarity}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    flexWrap: 'wrap',
                    padding: '5px 8px',
                    borderRadius: 6,
                    background: 'rgba(255,255,255,0.03)',
                  }}
                >
                  <div style={{ minWidth: 180 }}>
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: 12.5,
                        textTransform: 'uppercase',
                        color: `var(--rarity-${rarity})`,
                      }}
                    >
                      {rarity}
                    </span>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      Salvage: {RARITY_SALVAGE_HINT[rarity]}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className={`btn btn-sm ${mode === 'keep' ? 'btn-violet' : ''}`}
                      onClick={() => setAutoLootRarityMode(rarity, 'keep')}
                    >
                      Keep
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${mode === 'sell' ? 'btn-gold' : ''}`}
                      disabled={!sellOwned}
                      title={sellOwned ? `Auto-sell ${rarity} gear drops` : "Unlock Merchant's Ledger in Upgrade Shop"}
                      onClick={() => setAutoLootRarityMode(rarity, 'sell')}
                    >
                      {!sellOwned && <Lock size={10} />} Auto-Sell
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${mode === 'salvage' ? 'btn-emerald' : ''}`}
                      disabled={!salvageOwned}
                      title={salvageOwned ? `Auto-salvage ${rarity} gear drops` : "Unlock Runesmith's Crucible in Upgrade Shop"}
                      onClick={() => setAutoLootRarityMode(rarity, 'salvage')}
                    >
                      {!salvageOwned && <Lock size={10} />} Auto-Salvage
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Special Rule: Normal Gear when Shiny / Eternal Variant is Owned */}
        <div
          className="card"
          style={{
            borderColor: (rules.normalIfUpgradedOwned ?? 'keep') !== 'keep' ? 'rgba(124,246,255,0.45)' : undefined,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: 12.5, color: '#7cf6ff' }}>
              Normal Gear When ✨ Shiny / ∞ Eternal Is Owned
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>
              Automatically sell or salvage regular gear copies once you already own a stronger Shiny or Eternal variant (ignores locked &amp; equipped items).
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
            <button
              type="button"
              className={`btn btn-sm ${(rules.normalIfUpgradedOwned ?? 'keep') === 'keep' ? 'btn-violet' : ''}`}
              onClick={() => updateAutoLootRules({ normalIfUpgradedOwned: 'keep' })}
            >
              Keep
            </button>
            <button
              type="button"
              className={`btn btn-sm ${rules.normalIfUpgradedOwned === 'sell' ? 'btn-gold' : ''}`}
              disabled={!sellOwned}
              onClick={() => updateAutoLootRules({ normalIfUpgradedOwned: 'sell' })}
            >
              {!sellOwned && <Lock size={10} />} Auto-Sell
            </button>
            <button
              type="button"
              className={`btn btn-sm ${rules.normalIfUpgradedOwned === 'salvage' ? 'btn-emerald' : ''}`}
              disabled={!salvageOwned}
              onClick={() => updateAutoLootRules({ normalIfUpgradedOwned: 'salvage' })}
            >
              {!salvageOwned && <Lock size={10} />} Auto-Salvage
            </button>
          </div>
        </div>

        {/* Safety Guards */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 12.5, color: 'var(--gold-bright)', marginBottom: 8 }}>
            <Shield size={14} /> Safety Guards
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8, fontSize: 12 }}>
            {(
              [
                ['protectShiny', 'Protect ✨ Shiny gear (+20% stats)'],
                ['protectUnique', 'Protect ★ Unique monster drops'],
                ['protectUndiscovered', 'Keep 1st undiscovered copy (Collection Log)'],
                ['protectTools', 'Protect Gathering Tools (Axes, Picks, Rods)'],
                ['applyToCraftedGear', 'Also apply rules to newly crafted gear'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', color: 'var(--text-main)' }}>
                <input
                  type="checkbox"
                  checked={Boolean(rules[key])}
                  onChange={(e) => updateAutoLootRules({ [key]: e.target.checked })}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 8 }}>
            Locked items, equipped gear, Master Mantles, and <strong style={{ color: '#7cf6ff' }}>∞ Eternal artifacts</strong> are <strong>always protected</strong>.
          </div>
        </div>

        {/* Custom Per-Item Overrides */}
        <div className="card">
          <div style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--gold-bright)', marginBottom: 6 }}>
            Per-Item Overrides ({overrides.length})
          </div>
          <div style={{ position: 'relative', marginBottom: 8 }}>
            <Search size={13} style={{ position: 'absolute', left: 9, top: 8, color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search any item to override (e.g. Iron Broadsword, Raw Minnow...)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '6px 10px 6px 28px',
                borderRadius: 6,
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-deep)',
                color: 'var(--text-main)',
                fontSize: 12,
              }}
            />
          </div>

          {searchResults.length > 0 && (
            <div style={{ maxHeight: 160, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8, paddingRight: 2 }}>
              {searchResults.map((it) => {
                const cur = rules.itemOverrides?.[it.id] ?? null;
                const canSalv = isSalvageableItem(it);
                return (
                  <div
                    key={it.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '4px 8px',
                      borderRadius: 6,
                      background: 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                      <Sprite spriteKey={it.spriteKey} filter={it.spriteFilter} size={22} />
                      <span style={{ fontSize: 12, fontWeight: 700, color: `var(--rarity-${it.rarity})`, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {it.name}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 3, flexShrink: 0 }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${cur === 'keep' ? 'btn-violet' : ''}`}
                        style={{ padding: '2px 6px', fontSize: 10 }}
                        onClick={() => setAutoLootItemOverride(it.id, cur === 'keep' ? null : 'keep')}
                      >
                        Keep
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${cur === 'sell' ? 'btn-gold' : ''}`}
                        style={{ padding: '2px 6px', fontSize: 10 }}
                        disabled={!sellOwned}
                        onClick={() => setAutoLootItemOverride(it.id, cur === 'sell' ? null : 'sell')}
                      >
                        Sell
                      </button>
                      {canSalv && (
                        <button
                          type="button"
                          className={`btn btn-sm ${cur === 'salvage' ? 'btn-emerald' : ''}`}
                          style={{ padding: '2px 6px', fontSize: 10 }}
                          disabled={!salvageOwned}
                          onClick={() => setAutoLootItemOverride(it.id, cur === 'salvage' ? null : 'salvage')}
                        >
                          Salvage
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {overrides.length === 0 ? (
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              No custom overrides yet. Use the search box above or the Auto-Rule dropdown in your Bank inspector.
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', maxHeight: 110, overflowY: 'auto' }}>
              {overrides.map(([id, mode]) => {
                const it = ITEMS[id];
                return (
                  <span
                    key={id}
                    className={`badge ${mode === 'sell' ? 'badge-gold' : mode === 'salvage' ? 'badge-safe' : 'badge-violet'}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10.5 }}
                  >
                    <Sprite spriteKey={it.spriteKey} filter={it.spriteFilter} size={14} />
                    <span>{it.name}: <strong>{MODE_LABELS[mode]}</strong></span>
                    <button
                      type="button"
                      style={{ background: 'none', border: 0, color: 'inherit', padding: 0, cursor: 'pointer', display: 'inline-flex' }}
                      onClick={() => setAutoLootItemOverride(id, null)}
                      title="Remove override"
                    >
                      <X size={11} />
                    </button>
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
            {previewSellCount > 0 || previewSalvageCount > 0 ? (
              <>
                Bank matches: <strong style={{ color: 'var(--gold-bright)' }}>Sell {previewSellCount}</strong>
                {bankPreview.totalSellGold > 0 ? ` (+${formatNumber(bankPreview.totalSellGold)}g)` : ''}
                {' · '}
                <strong style={{ color: '#6ceaa3' }}>Salvage {previewSalvageCount}</strong>
              </>
            ) : (
              'No unlocked, unequipped Bank items match active Auto-Sell / Auto-Salvage rules.'
            )}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-sm btn-gold"
              disabled={previewSellCount === 0 && previewSalvageCount === 0}
              onClick={applyAutoLootRulesToBank}
            >
              Apply Rules to Bank Now
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setShowAutoLootModal(false)}>
              Done
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};
