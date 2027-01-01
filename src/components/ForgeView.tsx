import React, { useMemo, useState } from 'react';
import { Flame, Hammer, HelpCircle, Search, Sparkles } from 'lucide-react';
import {
  EQUIPMENT_TAG_META,
  getEquipmentStyleTag,
  getItemTags,
  getItemTierKey,
  getRefinedToolStats,
  ITEM_TAG_META,
  ITEMS,
} from '../data/items';
import { buildItemModifierBadges, buildItemStatBadges, buildItemTooltipLines } from '../data/itemTooltip';
import { computeRefinePreview, getRefinementCost } from '../data/rebirthMechanics';
import { formatNumber } from '../data/xp';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { EMPOWERABLE_SLOTS, getMaxSlotEmpowerRank, getSlotEmpowerCost } from '../engine/itemHelpers';
import { getOwnedQty } from '../engine/skillEngine';
import type { EquipmentTag } from '../types/game';
import { Sprite } from './Sprite';
import { ItemTooltipAnchor, Tooltip } from './Tooltip';

type ForgeFilter = 'all' | 'equipped' | 'weapon' | 'armor' | 'accessory' | 'tool';

export const ForgeView: React.FC = () => {
  const { state, refineItem, empowerEquipmentSlot, infuseItemToEmberforged, equipItem, setView } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      refineItem: s.refineItem,
      empowerEquipmentSlot: s.empowerEquipmentSlot,
      infuseItemToEmberforged: s.infuseItemToEmberforged,
      equipItem: s.equipItem,
      setView: s.setView,
    })),
  );
  const [forgeTab, setForgeTab] = useState<'refine' | 'empower'>('refine');
  const [filter, setFilter] = useState<ForgeFilter>('all');
  const [variantFilter, setVariantFilter] = useState<'all' | 'shiny_plus' | 'eternal'>('all');
  const [showMaxed, setShowMaxed] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'eternal_first' | 'rarity' | 'level' | 'power' | 'name'>('default');
  const [styleFilter, setStyleFilter] = useState<'all' | EquipmentTag>('all');
  const [query, setQuery] = useState('');
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  const stones = getOwnedQty(state, 'mat_refine_stone');
  const voidCrystals = getOwnedQty(state, 'mat_void_crystal');
  const maxRef = state.rebirthCount >= 10 ? 30 : state.rebirthCount >= 2 ? 25 : 20;
  const activeLoadout = state.equipmentSets[state.activeEquipmentSet];
  const equippedSet = useMemo(
    () =>
      new Set(
        state.equipmentSets.flatMap((eq) => Object.values(eq).filter(Boolean) as string[]),
      ),
    [state.equipmentSets],
  );
  const activeEquippedSet = useMemo(
    () => new Set(Object.values(activeLoadout).filter(Boolean) as string[]),
    [activeLoadout],
  );

  const { refinableIds, hiddenMaxedCount } = useMemo(() => {
    const ids = new Set<string>();
    for (const [id, q] of Object.entries(state.bank)) {
      if (q > 0) ids.add(id);
    }
    for (const [id, q] of Object.entries(state.inventory ?? {})) {
      if (q > 0) ids.add(id);
    }
    for (const id of equippedSet) ids.add(id);

    const q = query.trim().toLowerCase();
    let hiddenMax = 0;
    const list = Array.from(ids)
      .filter((id) => {
        const it = ITEMS[id];
        if (!it || !it.slot || it.kind === 'potion') return false;
        if (filter === 'equipped' && !equippedSet.has(id)) return false;
        if (filter === 'weapon' && it.kind !== 'weapon') return false;
        if (filter === 'armor' && it.kind !== 'armor') return false;
        if (filter === 'accessory' && it.kind !== 'accessory' && it.kind !== 'cape') return false;
        if (filter === 'tool' && it.kind !== 'tool') return false;
        if (variantFilter === 'shiny_plus' && !it.isShiny && !it.isEternal) return false;
        if (variantFilter === 'eternal' && !it.isEternal) return false;
        if (styleFilter !== 'all' && getEquipmentStyleTag(it) !== styleFilter) return false;
        if (q && !`${it.name} ${it.description}`.toLowerCase().includes(q)) return false;
        const isMaxed = (state.itemRefinement[id] ?? 0) >= maxRef;
        const canInfuseItem = state.rebirthCount >= 5 && !it.isShiny && !it.isEternal && Boolean(ITEMS[`shiny_${id}`]);
        if (!showMaxed && isMaxed && !canInfuseItem) {
          hiddenMax += 1;
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ia = ITEMS[a];
        const ib = ITEMS[b];
        if (sortBy === 'eternal_first') {
          const vRank = (it: typeof ia) => (it?.isPinnacle ? 3 : it?.isEternal ? 2 : it?.isShiny ? 1 : 0);
          const vd = vRank(ib) - vRank(ia);
          if (vd !== 0) return vd;
          const unmaxA = (state.itemRefinement[a] ?? 0) < maxRef ? 1 : 0;
          const unmaxB = (state.itemRefinement[b] ?? 0) < maxRef ? 1 : 0;
          if (unmaxA !== unmaxB) return unmaxB - unmaxA;
          const eqDiffE = Number(activeEquippedSet.has(b)) - Number(activeEquippedSet.has(a));
          if (eqDiffE !== 0) return eqDiffE;
          const lvDiff = (ib?.levelReq ?? 0) - (ia?.levelReq ?? 0);
          if (lvDiff !== 0) return lvDiff;
          return (state.itemRefinement[a] ?? 0) - (state.itemRefinement[b] ?? 0);
        } else if (sortBy === 'rarity') {
          const rOrd: Record<string, number> = { mythic: 6, legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };
          const d = (rOrd[ib?.rarity ?? 'common'] ?? 0) - (rOrd[ia?.rarity ?? 'common'] ?? 0);
          if (d !== 0) return d;
        } else if (sortBy === 'level') {
          const d = (ib?.levelReq ?? 0) - (ia?.levelReq ?? 0);
          if (d !== 0) return d;
        } else if (sortBy === 'power') {
          const pwr = (it: typeof ia, iid: string) => {
            const s = it?.stats;
            const r = state.itemRefinement[iid] ?? 0;
            const off = 1 + r * 0.025;
            const def = 1 + r * 0.04;
            return (
              ((s?.attackBonus ?? 0) + (s?.strengthBonus ?? 0) + (s?.rangedAttack ?? 0) + (s?.rangedStrength ?? 0) + (s?.magicAttack ?? 0)) * off +
              (s?.defenceBonus ?? 0) * 0.5 * def +
              ((s?.damageReduction ?? 0) + (s?.damageReduction ? r * 0.12 : 0)) * 4
            );
          };
          const d = pwr(ib, b) - pwr(ia, a);
          if (d !== 0) return d;
        } else if (sortBy === 'name') {
          return (ia?.name ?? a).localeCompare(ib?.name ?? b);
        }
        const eqDiff = Number(activeEquippedSet.has(b)) - Number(activeEquippedSet.has(a));
        if (eqDiff !== 0) return eqDiff;
        const refDiff = (state.itemRefinement[b] ?? 0) - (state.itemRefinement[a] ?? 0);
        if (refDiff !== 0) return refDiff;
        return (ib?.levelReq ?? 0) - (ia?.levelReq ?? 0);
      });
    return { refinableIds: list, hiddenMaxedCount: hiddenMax };
  }, [state.bank, state.inventory, state.itemRefinement, state.rebirthCount, equippedSet, activeEquippedSet, filter, variantFilter, showMaxed, sortBy, maxRef, styleFilter, query]);

  const rebirthBonus = Math.min(10, state.rebirthCount * 2);

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              background: 'rgba(240,124,46,0.16)',
              border: '1px solid rgba(240,124,46,0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Flame size={26} color="#f5a15a" />
          </div>
          <div>
            <h1 className="page-title">Forge</h1>
            <p className="page-subtitle">
              Temper weapons, armor, relics, and tools up to +{maxRef} (+2.5% Offense, +4% Defence/HP &amp; +0.12% DR per rank). <strong>∞ Eternal &amp; ❖ Pinnacle gear keep their Forge rank across Rebirth!</strong>
            </p>
            <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 4 }}>
              Earn Refinement Stones from <strong>Salvaging spare gear</strong>, Chests, Quests, Daily Tribute, Bounty Shop, Reckless Acrobatics, and Lucky Finds.
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              <span className="badge badge-gold tabular">Refinement Stones: {formatNumber(stones)}</span>
              <span className="badge badge-gold tabular">Gold: {formatNumber(state.gold)}g</span>
              {rebirthBonus > 0 && (
                <span className="badge badge-violet tabular">
                  <Sparkles size={10} /> Rebirth Bonus: +{rebirthBonus} Free Ranks on Gear
                </span>
              )}
            </div>
          </div>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => setView('bank')}>
          Open Bank
        </button>
      </div>

      {/* Forge Mode Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${forgeTab === 'refine' ? 'btn-gold' : ''}`}
            onClick={() => setForgeTab('refine')}
          >
            <Hammer size={14} /> Gear Refinement &amp; Infusion
          </button>
          <button
            type="button"
            className={`btn ${forgeTab === 'empower' ? 'btn-violet' : ''}`}
            onClick={() => setForgeTab('empower')}
          >
            <Sparkles size={14} /> Slot Empowering (Rebirth-Safe)
          </button>
        </div>
        <button
          type="button"
          className={`btn btn-sm ${showHowItWorks ? 'btn-gold' : ''}`}
          onClick={() => setShowHowItWorks((v) => !v)}
        >
          <HelpCircle size={13} /> How Refining &amp; Empowering Work
        </button>
      </div>

      {showHowItWorks && (
        <div className="panel" style={{ marginBottom: 14, borderColor: 'var(--border-gold)', fontSize: 12.5, lineHeight: 1.55 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            <div>
              <strong style={{ color: 'var(--gold-bright)' }}>Item Refinement (+1 → +{maxRef})</strong>
              <ul style={{ margin: '4px 0 0', paddingLeft: 16, color: 'var(--text-dim)' }}>
                <li>Each rank boosts Offense stats by <strong>+2.5%</strong>, Defence &amp; Max HP by <strong>+4%</strong>, and flat DR by <strong>+0.12%</strong>.</li>
                <li>Uses <strong>Refinement Stones</strong> (from Salvaging, Chests, Quests, Daily Tribute) + Gold.</li>
                <li><strong>Rebirth behavior:</strong> Normal &amp; Emberforged gear reset on Rebirth, while <strong>∞ Eternal &amp; ❖ Pinnacle</strong> gear keep their Forge rank permanently!</li>
              </ul>
            </div>
            <div>
              <strong style={{ color: '#d8beff' }}>Slot Empowering (Rank 0 → 10)</strong>
              <ul style={{ margin: '4px 0 0', paddingLeft: 16, color: 'var(--text-dim)' }}>
                <li>Empowers the <strong>equipment slot itself</strong> across all 5 loadouts (+2% base stats per rank, up to +20%).</li>
                <li>Stacks multiplicatively with Item Refinement and applies to every item you wear in that slot.</li>
                <li><strong>100% Rebirth-safe:</strong> Slot ranks never reset!</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {forgeTab === 'empower' ? (
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ margin: 0, color: '#d8beff', fontSize: 16 }}>Equipment Slot Empowering (Lv 0 → 10)</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-dim)' }}>
                Permanently empowers each gear slot across ALL loadouts (+2% base stats per rank, up to +20%). Survives Rebirth!
                {' '}Current cap: <strong style={{ color: 'var(--gold-bright)' }}>+{getMaxSlotEmpowerRank(state.rebirthCount)}/10</strong> · +2 ranks per Rebirth.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-gold tabular">Gold: {formatNumber(state.gold)}g</span>
              <span className="badge badge-gold tabular">Stones: {formatNumber(stones)}</span>
              {(voidCrystals > 0 || state.rebirthCount > 0 || maxRef >= 10) && (
                <span
                  className="badge badge-violet tabular"
                  title="Rare high-tier refining reagent earned from Salvaging high-tier gear, Dungeons & World Bosses."
                >
                  Void Crystals: {formatNumber(voidCrystals)}
                </span>
              )}
            </div>
          </div>
          {(state.qolUpgrades.qol_slot_empower ?? 0) < 1 && (
            <div className="card" style={{ borderColor: 'var(--border-gold)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ fontSize: 13, color: 'var(--gold-bright)' }}>
                Unlock <strong>Runeforged Arsenal</strong> in the Shop to start empowering equipment slots.
              </div>
              <button type="button" className="btn btn-sm btn-gold" onClick={() => setView('shop')}>
                Go to Shop →
              </button>
            </div>
          )}
          <div className="grid-3">
            {EMPOWERABLE_SLOTS.map(({ slot, label }) => {
              const rank = state.slotEmpowerLevels?.[slot] ?? 0;
              const maxSlotRank = getMaxSlotEmpowerRank(state.rebirthCount);
              const maxed = rank >= 10;
              const rebirthCapped = !maxed && rank >= maxSlotRank;
              const cost = getSlotEmpowerCost(rank);
              const unlocked = (state.qolUpgrades.qol_slot_empower ?? 0) >= 1;
              const canAfford =
                unlocked &&
                !maxed &&
                !rebirthCapped &&
                state.gold >= cost.gold &&
                stones >= cost.stones &&
                voidCrystals >= cost.crystals;
              return (
                <div key={slot} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, borderColor: maxed ? 'var(--emerald)' : rank > 0 ? 'rgba(166,108,242,0.58)' : undefined }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: 14, color: maxed ? '#6ef0b4' : 'var(--text-main)' }}>{label}</strong>
                    <span className={`badge tabular ${maxed ? 'badge-safe' : 'badge-violet'}`}>Rank {rank} / 10</span>
                  </div>
                  <div className="bar-track" style={{ height: 6 }}>
                    <div className="bar-fill" style={{ width: `${(rank / 10) * 100}%`, background: maxed ? 'var(--emerald)' : 'linear-gradient(90deg, #8b5cf6, #f2cc76)' }} />
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
                    Bonus: <strong style={{ color: '#6ef0b4' }}>+{rank * 2}% base stats</strong>
                    {!maxed && <> → <strong style={{ color: 'var(--gold-bright)' }}>+{(rank + 1) * 2}%</strong></>}
                  </div>
                  {maxed ? (
                    <div style={{ fontSize: 12.5, color: 'var(--emerald)', fontWeight: 700, textAlign: 'center' }}>★ Slot Fully Empowered</div>
                  ) : rebirthCapped ? (
                    <div style={{ fontSize: 12, color: 'var(--gold-bright)', fontWeight: 700, textAlign: 'center' }}>
                      🔒 R{state.rebirthCount + 1} for +{Math.min(10, maxSlotRank + 2)}
                    </div>
                  ) : (
                    <>
                      <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                        Cost: <strong style={{ color: state.gold >= cost.gold ? 'var(--gold-bright)' : '#ff7c8a' }}>{formatNumber(cost.gold)}g</strong>
                        {' · '}
                        <strong style={{ color: stones >= cost.stones ? 'var(--gold-bright)' : '#ff7c8a' }}>{cost.stones} Stones</strong>
                        {cost.crystals > 0 && (
                          <> · <strong style={{ color: voidCrystals >= cost.crystals ? '#d8beff' : '#ff7c8a' }}>{cost.crystals} Void Crystal{cost.crystals > 1 ? 's' : ''}</strong></>
                        )}
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-violet"
                        disabled={!canAfford}
                        onClick={() => empowerEquipmentSlot(slot)}
                      >
                        <Sparkles size={12} /> Empower {label}
                      </button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
      <>
      {/* Category & Style Filters */}
      <div
        className="panel"
        style={{
          marginBottom: 14,
          padding: '10px 14px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {(
            [
              ['all', 'All Gear'],
              ['equipped', 'Equipped'],
              ['weapon', 'Weapons'],
              ['armor', 'Armor'],
              ['accessory', 'Accessories & Capes'],
              ['tool', 'Tools'],
            ] as Array<[ForgeFilter, string]>
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={`btn btn-sm ${filter === k ? 'btn-gold' : ''}`}
              onClick={() => setFilter(k)}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`style-filter-pill ${styleFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStyleFilter('all')}
            >
              All Styles
            </button>
            {(['melee', 'ranged', 'magic', 'hybrid'] as EquipmentTag[]).map((t) => (
              <button
                key={t}
                type="button"
                className={`style-filter-pill tag-${t} ${styleFilter === t ? 'active' : ''}`}
                onClick={() => setStyleFilter(t)}
              >
                {EQUIPMENT_TAG_META[t].label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {([
              ['all', 'All Tiers'],
              ['shiny_plus', '✨ Emberforged+'],
              ['eternal', '∞ Eternal'],
            ] as const).map(([vk, vlabel]) => (
              <button
                key={vk}
                type="button"
                className={`btn btn-sm ${variantFilter === vk ? 'btn-violet' : ''}`}
                style={{ fontSize: 11.5, padding: '3px 7px' }}
                onClick={() => setVariantFilter(vk)}
              >
                {vlabel}
              </button>
            ))}
            <button
              type="button"
              className={`btn btn-sm ${showMaxed ? 'btn-gold' : ''}`}
              style={{ fontSize: 11.5, padding: '3px 7px' }}
              onClick={() => setShowMaxed((v) => !v)}
              title="Toggle maxed gear in the Refine list (R5+ Infusable items stay visible automatically)"
            >
              Show Maxed{hiddenMaxedCount > 0 && !showMaxed ? ` (${hiddenMaxedCount})` : ''}
            </button>
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border-subtle)', background: 'var(--bg-deep)', color: 'var(--text-main)', fontSize: 12.5 }}
            aria-label="Sort gear in Forge"
          >
            <option value="default">Sort: Equipped / Refine</option>
            <option value="eternal_first">Sort: ∞ Eternal / Pinnacle First</option>
            <option value="rarity">Sort: Rarity</option>
            <option value="level">Sort: Level Req</option>
            <option value="power">Sort: Power</option>
            <option value="name">Sort: Name</option>
          </select>
          <div style={{ position: 'relative' }}>
            <Search size={13} style={{ position: 'absolute', left: 8, top: 8, color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search gear..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                padding: '5px 10px 5px 27px',
                borderRadius: 6,
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-deep)',
                color: 'var(--text-main)',
                fontSize: 13,
                width: 170,
              }}
            />
          </div>
        </div>
      </div>

      {/* Refinable Gear Grid */}
      {refinableIds.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', color: 'var(--text-dim)', padding: 40 }}>
          {hiddenMaxedCount > 0 && !showMaxed
            ? `All matching gear is maxed (+${maxRef})! Toggle "Show Maxed" to view them.`
            : 'No matching refinable equipment found in your Bank, Inventory, or Equipment Sets.'}
        </div>
      ) : (
        <div className="grid-3">
          {refinableIds.map((id) => {
            const item = ITEMS[id];
            if (!item) return null;
            const ref = state.itemRefinement[id] ?? 0;
            const maxed = ref >= maxRef;
            const { stones: stonesCost, gold: goldCost } = getRefinementCost(ref, state.sovereignUpgrades?.sovOverforgeTome ?? 0);
            const canAfford1 = !maxed && stones >= stonesCost && state.gold >= goldCost;
            const canInfuse = state.rebirthCount >= 5 && !item.isShiny && !item.isEternal && Boolean(ITEMS[`shiny_${id}`]);
            const tierKey = getItemTierKey(id);
            const isEquipped = activeEquippedSet.has(id);
            const isInAnySet = equippedSet.has(id);
            const curBadges = buildItemStatBadges(item, ref);
            const modBadges = buildItemModifierBadges(item);

            return (
              <div
                key={id}
                className={`card rarity-${item.rarity} ${tierKey ? `tier-${tierKey}` : ''} ${item.isPinnacle ? 'pinnacle-frame' : item.isEternal ? 'eternal-frame' : item.isShiny ? 'shiny-frame' : ''}`}
                style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ItemTooltipAnchor
                    iconCorner="top-right"
                    wrapperStyle={{ width: 46, flexShrink: 0 }}
                    title={`${item.name}${ref > 0 ? ` +${ref}` : ''}`}
                    lines={buildItemTooltipLines(item, getOwnedQty(state, id), ref, state.equipmentSets[state.activeEquipmentSet])}
                  >
                    <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={46} />
                  </ItemTooltipAnchor>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontWeight: 800,
                          fontSize: 13,
                          color: item.isPinnacle ? '#ff9de8' : item.isEternal ? '#7cf6ff' : `var(--rarity-${item.rarity})`,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.isPinnacle ? '❖ ' : item.isEternal ? '∞ ' : item.isShiny ? '✨ ' : ''}{item.name}
                      </span>
                      <span className={`badge tabular ${maxed ? 'badge-safe' : 'badge-violet'}`} style={{ fontSize: 12 }}>
                        +{ref} / {maxRef}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                      {isEquipped ? (
                        <span className="badge badge-safe" style={{ fontSize: 11 }}>EQUIPPED</span>
                      ) : isInAnySet ? (
                        <span className="badge badge-gold" style={{ fontSize: 11 }}>IN LOADOUT</span>
                      ) : null}
                      {item.isEternal && !item.isPinnacle && (
                        <span className="badge badge-eternal" style={{ fontSize: 10 }}>∞ ETERNAL</span>
                      )}
                      {getItemTags(item)
                        .slice(0, 3)
                        .map((tag) => (
                          <span key={tag} className={`equip-tag-badge tag-${tag}`}>
                            {ITEM_TAG_META[tag].label}
                          </span>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Progress bar + Stat pills */}
                <div className="bar-track" style={{ height: 6 }}>
                  <div
                    className="bar-fill"
                    style={{
                      width: `${Math.min(100, (ref / maxRef) * 100)}%`,
                      background: maxed
                        ? 'var(--emerald)'
                        : 'linear-gradient(90deg, #e07a3d, #f2cc76)',
                    }}
                  />
                </div>

                <div className="item-stat-pills" style={{ marginTop: 0 }}>
                  {curBadges.slice(0, 5).map((b) => (
                    <span key={b} className="item-stat-pill tabular">{b}</span>
                  ))}
                  {modBadges.slice(0, 3).map((b) => (
                    <span key={b} className="item-stat-pill mod tabular">{b}</span>
                  ))}
                </div>

                {/* Explicit Before → After (+1) stat diff preview */}
                {!maxed && (() => {
                  const st = item.stats;
                  if (!st) return null;
                  const diffs: string[] = [];
                  if (item.kind === 'tool' && st.toolSkill) {
                    const t0 = getRefinedToolStats(item, ref);
                    const t1 = getRefinedToolStats(item, ref + 1);
                    if (st.toolSpeedPct) diffs.push(`Spd ${t0.speedPct}%→${t1.speedPct}%`);
                    if (st.toolYieldPct) diffs.push(`Yield ${t0.yieldPct}%→${t1.yieldPct}%`);
                  } else {
                    const off0 = 1 + ref * 0.025;
                    const off1 = 1 + (ref + 1) * 0.025;
                    const def0 = 1 + ref * 0.04;
                    const def1 = 1 + (ref + 1) * 0.04;
                    if (st.attackBonus) diffs.push(`ATK ${Math.floor(st.attackBonus * off0)}→${Math.floor(st.attackBonus * off1)}`);
                    if (st.strengthBonus) diffs.push(`STR ${Math.floor(st.strengthBonus * off0)}→${Math.floor(st.strengthBonus * off1)}`);
                    if (st.rangedAttack) diffs.push(`R.ATK ${Math.floor(st.rangedAttack * off0)}→${Math.floor(st.rangedAttack * off1)}`);
                    if (st.rangedStrength) diffs.push(`R.STR ${Math.floor(st.rangedStrength * off0)}→${Math.floor(st.rangedStrength * off1)}`);
                    if (st.magicAttack) diffs.push(`M.ATK ${Math.floor(st.magicAttack * off0)}→${Math.floor(st.magicAttack * off1)}`);
                    if (st.defenceBonus) diffs.push(`DEF ${Math.floor(st.defenceBonus * def0)}→${Math.floor(st.defenceBonus * def1)}`);
                    if (st.maxHpBonus) diffs.push(`HP ${Math.floor(st.maxHpBonus * def0)}→${Math.floor(st.maxHpBonus * def1)}`);
                    if (st.damageReduction) diffs.push(`DR ${(st.damageReduction + ref * 0.12).toFixed(2)}%→${(st.damageReduction + (ref + 1) * 0.12).toFixed(2)}%`);
                  }
                  if (diffs.length === 0) return null;
                  return (
                    <div className="tabular" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, fontSize: 11, color: '#6ef0b4' }}>
                      {diffs.slice(0, 4).map((d) => (
                        <span key={d} style={{ background: 'rgba(52,194,125,0.12)', border: '1px solid rgba(52,194,125,0.3)', borderRadius: 5, padding: '1px 6px' }}>
                          {d}
                        </span>
                      ))}
                    </div>
                  );
                })()}

                {/* Cost & Actions */}
                <div style={{ marginTop: 'auto', paddingTop: 6, borderTop: '1px solid var(--border-muted)' }}>
                  {maxed ? (
                    <div style={{ fontSize: 13, color: 'var(--emerald)', fontWeight: 700, textAlign: 'center', padding: '4px 0' }}>
                      {item.kind === 'tool'
                        ? `★ Masterfully Forged (+${maxRef * 2}% Tool Speed & Double Yield)`
                        : item.isSkillingGear
                          ? `★ Masterfully Forged (+${maxRef * 2}% Skilling Modifiers)`
                          : `★ Masterfully Forged (+${(maxRef * 2.5).toFixed(1)}% Off / +${maxRef * 4}% Def & HP)`}
                    </div>
                  ) : (
                    <>
                      <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-dim)', marginBottom: 6 }}>
                        <span>
                          Next (+{ref + 1}):{' '}
                          <strong style={{ color: 'var(--emerald)' }}>
                            {item.kind === 'tool'
                              ? `+${(ref + 1) * 2}% Tool Speed & Yield`
                              : item.isSkillingGear
                                ? `+${(ref + 1) * 2}% Skilling Modifiers`
                                : `+${((ref + 1) * 2.5).toFixed(1)}% Off / +${(ref + 1) * 4}% Def`}
                          </strong>
                        </span>
                        <span>
                          <strong style={{ color: stones >= stonesCost ? 'var(--gold-bright)' : '#ff7c8a' }}>{stonesCost} Stone{stonesCost > 1 ? 's' : ''}</strong>
                          {' · '}
                          <strong style={{ color: state.gold >= goldCost ? 'var(--gold-bright)' : '#ff7c8a' }}>{formatNumber(goldCost)}g</strong>
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-violet"
                          style={{ flex: 1 }}
                          disabled={!canAfford1}
                          onClick={() => refineItem(id, 1)}
                        >
                          <Hammer size={12} /> Refine +1
                        </button>
                        {ref <= maxRef - 2 && (() => {
                          const tomeRank = state.sovereignUpgrades?.sovOverforgeTome ?? 0;
                          const preview5 = computeRefinePreview(ref, maxRef, 5, stones, state.gold, tomeRank);
                          const previewAll = computeRefinePreview(ref, maxRef, maxRef - ref, stones, state.gold, tomeRank);
                          return (
                            <>
                              <Tooltip
                                title={`Refine +5 Preview (${preview5.steps > 0 ? `+${ref} → +${preview5.targetRank}` : 'Need Materials'})`}
                                accent="#f2cc76"
                                lines={
                                  preview5.steps > 0
                                    ? [
                                        `Applies +${preview5.steps} rank${preview5.steps === 1 ? '' : 's'} (+${ref} → +${preview5.targetRank})`,
                                        `Total Stones: ${formatNumber(preview5.totalStones)} (own ${formatNumber(stones)})`,
                                        `Total Gold: ${formatNumber(preview5.totalGold)}g (own ${formatNumber(state.gold)}g)`,
                                      ]
                                    : ['Not enough Refinement Stones or Gold for the next rank.']
                                }
                              >
                                <button
                                  type="button"
                                  className="btn btn-sm btn-gold"
                                  disabled={!canAfford1}
                                  onClick={() => refineItem(id, 5)}
                                >
                                  +5
                                </button>
                              </Tooltip>
                              <Tooltip
                                title={`Refine All (${previewAll.steps > 0 ? `+${ref} → +${previewAll.targetRank}` : 'Need Materials'})`}
                                accent="#5ce09d"
                                lines={
                                  previewAll.steps > 0
                                    ? [
                                        `Refines +${previewAll.steps} rank${previewAll.steps === 1 ? '' : 's'} up to max +${maxRef}`,
                                        `Total Stones: ${formatNumber(previewAll.totalStones)} (own ${formatNumber(stones)})`,
                                        `Total Gold: ${formatNumber(previewAll.totalGold)}g (own ${formatNumber(state.gold)}g)`,
                                      ]
                                    : ['Not enough Refinement Stones or Gold for the next rank.']
                                }
                              >
                                <button
                                  type="button"
                                  className="btn btn-sm btn-emerald"
                                  disabled={!canAfford1}
                                  onClick={() => refineItem(id, maxRef - ref)}
                                >
                                  Refine All
                                </button>
                              </Tooltip>
                            </>
                          );
                        })()}
                        {canInfuse && (
                          <button
                            type="button"
                            className="btn btn-sm btn-violet"
                            disabled={stones < 18 || voidCrystals < 4}
                            onClick={() => infuseItemToEmberforged(id)}
                            title="R5 Infusion: Upgrade normal gear to ✨ Emberforged (18 Stones + 4 Void Crystals)"
                          >
                            <Sparkles size={11} /> Infuse
                          </button>
                        )}
                        {!isEquipped && item.slot && getOwnedQty(state, id) > 0 && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => equipItem(id)}
                          >
                            Equip
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      </>
      )}
    </div>
  );
};
