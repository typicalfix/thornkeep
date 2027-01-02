import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpDown,
  Backpack,
  ChevronDown,
  ChevronUp,
  Flame,
  KeyRound,
  LayoutGrid,
  Lock,
  PackageCheck,
  PanelRightClose,
  PanelRightOpen,
  Recycle,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { ARMOR_SETS, getEquippedSetCounts, getItemSellValue, getItemTags, getItemTierKey, getPrimaryItemTag, ITEM_TAG_META, ITEMS, MAX_INVENTORY_SLOTS } from '../data/items';
import { SORT_MODE_LABELS } from '../data/itemSort';
import { buildItemModifierBadges, buildItemStatBadges, buildItemTooltipLines } from '../data/itemTooltip';
import { SKILLS } from '../data/skills';
import { formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { buildChestPreviewLines, buildItemComparisonLines } from '../engine/itemHelpers';
import { getAvailableInventoryMap, getWornReservedCount } from '../engine/wornStorage';
import { getCachedUiModifiers } from '../engine/modifiers';
import { formatSalvagePreviewLines, isSalvageableItem } from '../engine/salvageEngine';
import type { SortMode } from '../types/game';
import { getMaterialChipMeta, ItemContextMenu, type ItemContextMenuState } from './ItemContextMenu';
import { Sprite } from './Sprite';
import { ItemTooltipAnchor, Tooltip } from './Tooltip';

const SORT_LABELS = SORT_MODE_LABELS;

export interface InventoryGridLayout {
  cols: 4 | 5 | 6 | 8;
  spriteSize: number;
  maxFeedHeight: number;
  effectiveFeedHeight: number;
  showEmptyHint: boolean;
}

const INV_COL_STEPS: ReadonlyArray<4 | 5 | 6 | 8> = [4, 5, 6, 8];
const INV_SPRITE_BY_COLS: Record<4 | 5 | 6 | 8, number> = {
  4: 42,
  5: 32,
  6: 26,
  8: 20,
};
const INV_GAP_BY_COLS: Record<4 | 5 | 6 | 8, number> = {
  4: 6,
  5: 4,
  6: 3,
  8: 3,
};

export function computeInventoryGridLayout(params: {
  sidebarHeight: number;
  sidebarWidth: number;
  feedOpen: boolean;
  desiredFeedHeight: number;
  manualCompact: boolean;
  qolToggleCount: number;
}): InventoryGridLayout {
  const { sidebarHeight, sidebarWidth, feedOpen, desiredFeedHeight, manualCompact, qolToggleCount } = params;
  const safeW = Math.max(180, sidebarWidth);
  const feedChrome = feedOpen ? 70 : 36;
  const invHeaderAndSort = 74;
  const qolRows = Math.ceil(Math.max(0, qolToggleCount) / 2);
  const footerHeight = 28 + qolRows * 30;
  const baseOverhead = feedChrome + invHeaderAndSort + footerHeight + 24;

  const gridHeightFor = (cols: 4 | 5 | 6 | 8) => {
    const gap = INV_GAP_BY_COLS[cols];
    const tile = Math.max(22, Math.floor((safeW - (cols - 1) * gap) / cols));
    const rows = Math.ceil(MAX_INVENTORY_SLOTS / cols);
    return rows * tile + (rows - 1) * gap;
  };

  const minGridH = gridHeightFor(8);
  const maxFeedHeight = Math.max(90, Math.min(560, Math.floor(sidebarHeight - baseOverhead - minGridH)));
  const effectiveFeedHeight = feedOpen ? Math.max(90, Math.min(maxFeedHeight, desiredFeedHeight)) : 0;
  const available = sidebarHeight - baseOverhead - effectiveFeedHeight;

  const candidates = manualCompact ? INV_COL_STEPS.slice(1) : INV_COL_STEPS;
  let chosen: 4 | 5 | 6 | 8 = 8;
  let chosenGridH = minGridH;
  for (const cols of candidates) {
    const gh = gridHeightFor(cols);
    if (gh <= available) {
      chosen = cols;
      chosenGridH = gh;
      break;
    }
  }

  return {
    cols: chosen,
    spriteSize: INV_SPRITE_BY_COLS[chosen],
    maxFeedHeight,
    effectiveFeedHeight,
    showEmptyHint: available - chosenGridH >= 58,
  };
}

export const InventorySidebar: React.FC = React.memo(() => {
  const state = useGameStore((s) => s.state);
  const setView = useGameStore((s) => s.setView);
  const equipItem = useGameStore((s) => s.equipItem);
  const equipFood = useGameStore((s) => s.equipFood);
  const openChest = useGameStore((s) => s.openChest);
  const startTreasureMap = useGameStore((s) => s.startTreasureMap);
  const toggleAutoOpenChests = useGameStore((s) => s.toggleAutoOpenChests);
  const toggleAutoBuryBones = useGameStore((s) => s.toggleAutoBuryBones);
  const toggleAutoBankSkilling = useGameStore((s) => s.toggleAutoBankSkilling);
  const sellInventoryItem = useGameStore((s) => s.sellInventoryItem);
  const salvageItem = useGameStore((s) => s.salvageItem);
  const toggleLockItem = useGameStore((s) => s.toggleLockItem);
  const undoLastSale = useGameStore((s) => s.undoLastSale);
  const setShowAutoLootModal = useGameStore((s) => s.setShowAutoLootModal);
  const moveInventoryToBank = useGameStore((s) => s.moveInventoryToBank);
  const depositInventoryAll = useGameStore((s) => s.depositInventoryAll);
  const sortInventory = useGameStore((s) => s.sortInventory);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>('rarity');
  const [feedOpen, setFeedOpen] = useState(true);
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  const [isFeedScrolledUp, setIsFeedScrolledUp] = useState(false);
  const [ctxMenu, setCtxMenu] = useState<ItemContextMenuState | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const [sidebarSize, setSidebarSize] = useState<{ height: number; width: number }>({
    height: 820,
    width: 300,
  });

  const hiddenCats = state.settings.feedHiddenCategories ?? [];
  const feedHeight = dragHeight ?? Math.max(90, Math.min(560, state.settings.adventureFeedHeightPx ?? 190));

  const collapsed = Boolean(state.settings.inventoryCollapsed);
  useEffect(() => {
    if (collapsed) return;
    const el = sidebarRef.current;
    if (!el) return;
    const updateSize = () => {
      setSidebarSize({
        height: el.clientHeight || 820,
        width: Math.max(180, (el.clientWidth || 320) - 20),
      });
    };
    updateSize();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [collapsed]);

  const qolToggleCount =
    ((state.rebirthCount ?? 0) >= 1 && (state.qolUpgrades.qol_auto_open_chests ?? 0) >= 1 ? 1 : 0) +
    ((state.qolUpgrades.qol_auto_bury ?? 0) >= 1 ? 1 : 0) +
    ((state.qolUpgrades.qol_auto_bank_skill ?? 0) >= 1 ? 1 : 0) +
    (((state.qolUpgrades.qol_auto_sell ?? 0) >= 1 || (state.qolUpgrades.qol_auto_salvage ?? 0) >= 1) ? 1 : 0);
  const manualCompact = Boolean(state.settings.compactInventory);
  const layout = computeInventoryGridLayout({
    sidebarHeight: sidebarSize.height,
    sidebarWidth: sidebarSize.width,
    feedOpen,
    desiredFeedHeight: feedHeight,
    manualCompact,
    qolToggleCount,
  });

  const recentFeed = (state.adventureLog ?? [])
    .filter((e) => !hiddenCats.includes(e.category))
    .slice(-50);
  const latestFeedId = recentFeed[recentFeed.length - 1]?.id ?? 0;

  const startFeedResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startH = layout.effectiveFeedHeight;
    let latestH = startH;
    const maxDrag = layout.maxFeedHeight;
    const onMove = (ev: MouseEvent) => {
      latestH = Math.max(90, Math.min(maxDrag, Math.round(startH + (ev.clientY - startY))));
      setDragHeight(latestH);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      setDragHeight(null);
      updateSettings({ adventureFeedHeightPx: latestH });
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };
  useEffect(() => {
    if (feedOpen && feedRef.current && !isFeedScrolledUp) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [latestFeedId, recentFeed.length, feedOpen, isFeedScrolledUp]);

  const availableInv = getAvailableInventoryMap(state);
  const invEntries = Object.entries(availableInv).filter(([, qty]) => qty > 0);
  const used = invEntries.length;
  const activeSel = selectedId && (availableInv[selectedId] ?? 0) > 0 ? selectedId : null;
  const selItem = activeSel ? ITEMS[activeSel] : null;
  const selQty = activeSel ? availableInv[activeSel] ?? 0 : 0;
  const eq = state.equipmentSets[state.activeEquipmentSet];
  const mods = getCachedUiModifiers(state);

  const reqMet = (itemId: string): boolean => {
    const it = ITEMS[itemId];
    if (!it?.levelReq || !it?.skillReq) return true;
    return state.skills[it.skillReq].level >= it.levelReq;
  };

  const isCompactInv = layout.cols >= 5;
  const autoCompact = !manualCompact && layout.cols >= 5;
  const slots = Array.from({ length: MAX_INVENTORY_SLOTS }, (_, idx) => invEntries[idx] ?? null);

  if (collapsed) {
    return (
      <aside className="inventory-sidebar collapsed" aria-label="Collapsed Inventory Sidebar">
        <button
          type="button"
          className="btn btn-sm"
          style={{ padding: '6px', width: 34, height: 34, justifyContent: 'center' }}
          onClick={() => updateSettings({ inventoryCollapsed: false })}
          title="Expand Inventory & Adventure Feed"
          aria-label="Expand Inventory Sidebar"
        >
          <PanelRightOpen size={16} />
        </button>
        <button
          type="button"
          onClick={() => updateSettings({ inventoryCollapsed: false })}
          title={`Inventory ${used}/${MAX_INVENTORY_SLOTS} — click to expand`}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            padding: '8px 3px',
            borderRadius: 10,
            border: `1px solid ${used >= MAX_INVENTORY_SLOTS ? 'rgba(207,68,85,0.65)' : 'var(--border-gold)'}`,
            background: used >= MAX_INVENTORY_SLOTS ? 'rgba(207,68,85,0.14)' : 'rgba(212,168,79,0.08)',
            color: 'var(--gold-bright)',
            cursor: 'pointer',
            width: 38,
          }}
        >
          <Backpack size={16} />
          <span className="tabular" style={{ fontSize: 10, fontWeight: 700, lineHeight: 1.1 }}>
            {used}/{MAX_INVENTORY_SLOTS}
          </span>
        </button>
        <button
          type="button"
          className="btn btn-sm"
          disabled={used === 0}
          style={{ padding: '6px', width: 34, height: 34, justifyContent: 'center' }}
          onClick={depositInventoryAll}
          title="Deposit all stacks into Bank"
          aria-label="Bank All Inventory Items"
        >
          <ArrowDownToLine size={15} />
        </button>
        <button
          type="button"
          className="btn btn-sm"
          style={{ padding: '6px', width: 34, height: 34, justifyContent: 'center' }}
          onClick={() => setView('log')}
          title="Open Full Adventure Log"
          aria-label="Open Full Adventure Log"
        >
          <ScrollText size={15} />
        </button>
      </aside>
    );
  }

  return (
    <aside
      ref={sidebarRef}
      className={`inventory-sidebar${isCompactInv ? ' compact-inv' : ''}`}
      data-inv-cols={layout.cols}
    >
      {/* Live Adventure Feed Dock (above Inventory!) */}
      <div className="sidebar-feed-panel">
        <div className="sidebar-feed-header">
          <button
            type="button"
            className="sidebar-feed-toggle"
            onClick={() => setFeedOpen((v) => !v)}
            title={feedOpen ? 'Collapse Adventure Feed' : 'Expand Adventure Feed'}
          >
            <ScrollText size={14} color="var(--gold-bright)" />
            <span>Adventure Feed</span>
            <span className="tabular" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              ({state.adventureLog?.length ?? 0})
            </span>
            {feedOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{ padding: '2px 7px', fontSize: 12 }}
              onClick={() => setView('log')}
              title="Open Full Adventure Log"
            >
              Full
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ padding: '3px 5px' }}
              onClick={() => updateSettings({ inventoryCollapsed: true })}
              title="Collapse Inventory Sidebar"
              aria-label="Collapse Inventory Sidebar"
            >
              <PanelRightClose size={13} />
            </button>
          </div>
        </div>
        {feedOpen && (
          <>
            <div style={{ display: 'flex', gap: 3, padding: '4px 6px', borderBottom: '1px solid var(--border-muted)', flexWrap: 'wrap' }}>
              {([
                ['combat', 'Combat'],
                ['drop', 'Drops'],
                ['skilling', 'Skill'],
                ['event', 'Events'],
              ] as const).map(([cat, label]) => {
                const shown = !hiddenCats.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      const next = shown ? [...hiddenCats, cat] : hiddenCats.filter((c) => c !== cat);
                      updateSettings({ feedHiddenCategories: next });
                    }}
                    style={{
                      padding: '1px 6px',
                      fontSize: 10.5,
                      fontWeight: 600,
                      borderRadius: 999,
                      cursor: 'pointer',
                      border: `1px solid ${shown ? 'rgba(92,224,157,0.45)' : 'var(--border-muted)'}`,
                      background: shown ? 'rgba(52,194,125,0.14)' : 'transparent',
                      color: shown ? '#7ef0b5' : 'var(--text-muted)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <div
              ref={feedRef}
              className="sidebar-feed-list"
              style={{ height: layout.effectiveFeedHeight, maxHeight: layout.effectiveFeedHeight, position: 'relative' }}
              onScroll={(e) => {
                const el = e.currentTarget;
                const up = el.scrollHeight - el.scrollTop - el.clientHeight > 40;
                setIsFeedScrolledUp(up);
              }}
            >
              {recentFeed.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '14px 6px', textAlign: 'center' }}>
                  {hiddenCats.length > 0 ? 'All matching entries hidden by filters.' : 'Kills, drops & Collection Log entries appear live here.'}
                </div>
              ) : (
                recentFeed.map((e) => {
                  const d = new Date(e.atMs);
                  const ts = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
                  return (
                    <div key={e.id} className={`sidebar-feed-item tone-${e.tone}`}>
                      <span className="sidebar-feed-time tabular">{ts}</span>
                      <span className="sidebar-feed-text">
                        <strong>{e.title}</strong>
                        {e.body ? <span className="sidebar-feed-body"> — {e.body}</span> : null}
                      </span>
                    </div>
                  );
                })
              )}
              {isFeedScrolledUp && (
                <button
                  type="button"
                  className="feed-jump-pill"
                  onClick={() => {
                    setIsFeedScrolledUp(false);
                    if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight;
                  }}
                >
                  ↓ Latest
                </button>
              )}
            </div>
            <div
              className="sidebar-feed-resizer"
              onMouseDown={startFeedResize}
              title="Drag to resize Adventure Feed"
            />
          </>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Backpack size={18} color="var(--gold-bright)" />
          <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--gold-bright)' }}>
            Inventory
          </span>
          <span className={`badge tabular ${used >= MAX_INVENTORY_SLOTS ? 'badge-lethal' : 'badge-gold'}`} style={{ fontSize: 12, padding: '2px 7px' }}>
            {used}/{MAX_INVENTORY_SLOTS}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            className={`btn btn-sm${manualCompact ? ' btn-gold' : ''}`}
            onClick={() => updateSettings({ compactInventory: !manualCompact })}
            title={
              manualCompact
                ? 'Compact Inventory: ON (click for standard 4-col)'
                : autoCompact
                  ? 'Auto-Compact active while Adventure Feed is tall (click to lock Compact ON)'
                  : 'Toggle Compact 5-column Inventory'
            }
            aria-label="Toggle Compact Inventory"
            style={{
              padding: '5px 7px',
              fontSize: 13,
              borderColor: !manualCompact && autoCompact ? 'rgba(212,168,79,0.55)' : undefined,
            }}
          >
            <LayoutGrid size={13} />
          </button>
          <button
            type="button"
            className="btn btn-sm"
            disabled={used === 0}
            onClick={depositInventoryAll}
            title="Deposit all stacks into Bank"
            style={{ padding: '5px 10px', fontSize: 13 }}
          >
            <ArrowDownToLine size={13} /> Bank All
          </button>
        </div>
      </div>

      {/* Inventory Sort Controls */}
      <div className="sort-bar" style={{ marginBottom: 8 }}>
        <select
          className="sort-select"
          value={sortMode}
          aria-label="Inventory sort order"
          onChange={(e) => {
            const next = e.target.value as SortMode;
            setSortMode(next);
            if (used > 0) sortInventory(next);
          }}
        >
          {(Object.keys(SORT_LABELS) as SortMode[]).map((m) => (
            <option key={m} value={m}>
              {SORT_LABELS[m]}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-sm"
          disabled={used === 0}
          onClick={() => sortInventory(sortMode)}
          title={`Sort inventory by ${SORT_LABELS[sortMode]}`}
          style={{ padding: '5px 10px', fontSize: 13, flexShrink: 0 }}
        >
          <ArrowUpDown size={13} /> Sort
        </button>
      </div>

      {/* 32-Slot Stackable Grid (4 × 8) */}
      <div className="inv-grid">
        {slots.map((entry, idx) => {
          if (!entry) {
            return <div key={`empty-${idx}`} className="inv-slot inv-slot-empty" />;
          }
          const [id, qty] = entry;
          const item = ITEMS[id];
          if (!item) return <div key={`missing-${idx}`} className="inv-slot inv-slot-empty" />;
          const isSel = activeSel === id;
          const isWorn = Object.values(eq).includes(id);
          const canWear = reqMet(id);
          const tierKey = getItemTierKey(id);
          const primaryTag = getPrimaryItemTag(item);
          const matChip = getMaterialChipMeta(item);
          const isProtected = Boolean(state.lockedItems?.[id]);
          const baseLines = buildItemTooltipLines(item, qty, state.itemRefinement[id] ?? 0, eq, state.itemSockets?.[id]);
          const extraLines = [
            ...(item.slot && !canWear && item.skillReq && item.levelReq
              ? [{ text: `🔴 Cannot equip yet: Requires ${SKILLS[item.skillReq].name} Lv ${item.levelReq}`, color: '#ff7c8a' }]
              : []),
            ...(isProtected
              ? [{ text: '🔒 Protected from Sell/Salvage (Alt+Click or Right-Click to unlock)', color: '#f2cc76' }]
              : []),
            ...(getWornReservedCount(state, id) > 0
              ? [{ text: 'Spare copy (equipped copy is protected & hidden)', color: '#7ceab0' }]
              : []),
            ...(item.slot && item.kind !== 'potion' ? buildItemComparisonLines(id, state) : []),
            ...(item.kind === 'chest' ? buildChestPreviewLines(id, state, mods) : []),
          ];
          return (
            <ItemTooltipAnchor
              key={id}
              iconCorner="top-right"
              title={`${item.isPinnacle ? '❖ ' : item.isEternal ? '∞ ' : item.isShiny ? '✨ ' : item.uniqueDropFrom ? '★ ' : ''}${item.name} ×${formatNumber(qty)}`}
              subtitle={`${item.rarity.toUpperCase()}${primaryTag ? ` · ${ITEM_TAG_META[primaryTag].label.toUpperCase()}` : ''}`}
              accent={item.isPinnacle ? '#ff9de8' : item.isEternal ? '#7cf6ff' : `var(--rarity-${item.rarity})`}
              lines={[...baseLines, ...extraLines]}
              footer="Right-click: Actions · Alt+Click: Lock/Unlock · Double-click: Quick-use"
            >
              <button
                type="button"
                className={`inv-slot rarity-${item.rarity} ${tierKey ? `tier-${tierKey}` : ''} ${item.isPinnacle ? 'pinnacle-frame' : item.isEternal ? 'eternal-frame' : item.isShiny ? 'shiny-frame' : ''} ${isSel ? 'inv-slot-selected' : ''}`}
                style={{ width: '100%' }}
                onClick={(e) => {
                  if (e.altKey) {
                    toggleLockItem(id);
                    return;
                  }
                  setSelectedId(id);
                }}
                onDoubleClick={() => {
                  if (item.kind === 'chest') openChest(id, 1, 'inventory');
                  else if (item.slot) equipItem(id);
                  else if (item.kind === 'food') equipFood(id);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setCtxMenu({ itemId: id, x: e.clientX, y: e.clientY, source: 'inventory' });
                }}
              >
                <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={layout.spriteSize} />
                <span className={`rarity-pip rarity-pip-${item.rarity}`} />
                <span className="inv-qty tabular">{formatNumber(qty)}</span>
                {matChip ? (
                  <span className={`mat-chip ${matChip.className}`}>{matChip.label}</span>
                ) : primaryTag ? (
                  <span className={`slot-style-chip tag-${primaryTag}`}>
                    {ITEM_TAG_META[primaryTag].short}
                  </span>
                ) : null}
                {item.isEternal && <span className="inv-shiny-dot eternal-corner-badge" title="Eternal (+40% stats, keeps across Rebirth)">∞</span>}
                {item.isShiny && !item.isEternal && <span className="inv-shiny-dot" title="Emberforged (+20% stats)">✨</span>}
                {item.uniqueDropFrom && !item.isShiny && !item.isEternal && <span className="inv-uniq-dot" title="Unique Drop">★</span>}
                {((item.slot && !canWear) || isProtected || isWorn) && (
                  <span className="inv-top-right">
                    {isProtected && <Lock size={9} color="#f2cc76" />}
                    {item.slot && !canWear && <Lock size={9} color="#f27c8b" />}
                    {isWorn && <span className="inv-worn-dot" title="Equipped" />}
                  </span>
                )}
              </button>
            </ItemTooltipAnchor>
          );
        })}
      </div>

      {/* Selected Slot Inspector */}
      {selItem ? (
        <div className={`inv-inspector rarity-${selItem.rarity} ${selItem.isPinnacle ? 'pinnacle-frame' : selItem.isEternal ? 'eternal-frame' : selItem.isShiny ? 'shiny-frame' : ''}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sprite spriteKey={selItem.spriteKey} filter={selItem.spriteFilter} size={44} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 13.5, color: selItem.isPinnacle ? '#ff9de8' : selItem.isEternal ? '#7cf6ff' : `var(--rarity-${selItem.rarity})`, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {selItem.isPinnacle ? '❖ ' : selItem.isEternal ? '∞ ' : selItem.isShiny ? '✨ ' : selItem.uniqueDropFrom ? '★ ' : ''}{selItem.name}
              </div>
              <div className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                ×{formatNumber(selQty)} · {formatNumber(getItemSellValue(selItem))}g ea
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
            {getItemTags(selItem)
              .filter((t) => t !== 'shiny' && t !== 'eternal')
              .map((t) => (
                <span key={t} className={`equip-tag-badge tag-${t}`}>
                  {ITEM_TAG_META[t].label}
                </span>
              ))}
            {selItem.isEternal && (
              <span className="badge badge-eternal" style={{ fontSize: 11 }}>
                ∞ +40% Eternal · Rebirth-Safe
              </span>
            )}
            {selItem.isShiny && (
              <span className="badge badge-shiny" style={{ fontSize: 11 }}>
                <Sparkles size={9} /> +20% Emberforged
              </span>
            )}
            {selItem.levelReq && selItem.skillReq && (
              <span className={`badge ${reqMet(selItem.id) ? 'badge-safe' : 'badge-lethal'}`} style={{ fontSize: 11 }}>
                REQ: {SKILLS[selItem.skillReq].name.slice(0, 3).toUpperCase()} {selItem.levelReq}
              </span>
            )}
            {selItem.setId && ARMOR_SETS[selItem.setId] && (
              <span className="badge badge-violet" style={{ fontSize: 11 }}>
                Set: {ARMOR_SETS[selItem.setId].name}
              </span>
            )}
          </div>

          <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '6px 0 0', lineHeight: 1.35 }}>
            {selItem.description}
          </p>

          {(() => {
            const refLv = state.itemRefinement[selItem.id] ?? 0;
            const sBadges = buildItemStatBadges(selItem, refLv);
            const mBadges = buildItemModifierBadges(selItem);
            if (sBadges.length === 0 && mBadges.length === 0 && !selItem.healAmount && !selItem.prayerRestore) return null;
            return (
              <div className="item-stat-pills">
                {sBadges.map((b) => (
                  <span key={b} className="item-stat-pill tabular">{b}</span>
                ))}
                {mBadges.map((b) => (
                  <span key={b} className="item-stat-pill mod tabular">{b}</span>
                ))}
                {selItem.healAmount && (
                  <span className="item-stat-pill mod tabular">+{selItem.healAmount} HP</span>
                )}
                {selItem.prayerRestore && (
                  <span className="item-stat-pill mod tabular">+{Math.ceil(selItem.prayerRestore * 1.3)} Bls</span>
                )}
              </div>
            );
          })()}

          {selItem.setId && ARMOR_SETS[selItem.setId] && (() => {
            const def = ARMOR_SETS[selItem.setId];
            const worn = getEquippedSetCounts(eq)[selItem.setId] ?? 0;
            const tiers: Array<[number, string]> = [
              [2, def.twoPieceLabel],
              [3, def.threePieceLabel],
              [4, def.fourPieceLabel],
            ];
            return (
              <div style={{ fontSize: 12, marginTop: 5, lineHeight: 1.35 }}>
                <div style={{ color: 'var(--gold-bright)', fontWeight: 700 }}>
                  Set: {def.name} [{worn}/4]
                </div>
                {tiers.map(([req, label]) => {
                  const on = worn >= req;
                  return (
                    <div key={req} style={{ color: on ? '#5ce09d' : 'var(--text-dim)', paddingLeft: 6 }}>
                      {on ? '✓' : '○'} {req}-pc: {label}
                    </div>
                  );
                })}
              </div>
            );
          })()}

          {selItem.uniqueEffect && (
            <p style={{ fontSize: 12, color: '#d4b8ff', margin: '5px 0 0', lineHeight: 1.35 }}>
              ⚡ <strong>{selItem.uniqueEffect.name}:</strong> {selItem.uniqueEffect.description}
            </p>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
            {selItem.slot && (
              <button
                type="button"
                className="btn btn-sm btn-gold"
                style={{ flex: 1, fontSize: 12, padding: '3px 6px' }}
                disabled={!reqMet(selItem.id)}
                onClick={() => equipItem(selItem.id)}
              >
                Equip
              </button>
            )}
            {selItem.kind === 'food' && (
              <button
                type="button"
                className="btn btn-sm btn-emerald"
                style={{ flex: 1, fontSize: 12, padding: '3px 6px' }}
                onClick={() => equipFood(selItem.id)}
              >
                Equip Food
              </button>
            )}
            {selItem.isTreasureMap && selItem.treasureMapTier && (
              <button
                type="button"
                className="btn btn-sm btn-gold"
                style={{ flex: 1, fontSize: 12, padding: '3px 6px' }}
                disabled={Boolean(state.activeTreasureTrail)}
                onClick={() => startTreasureMap(selItem.treasureMapTier!)}
              >
                {state.activeTreasureTrail ? 'Trail Active' : '🗺 Start Trail'}
              </button>
            )}
            {selItem.kind === 'chest' && (
              <>
                <button
                  type="button"
                  className="btn btn-sm btn-violet"
                  style={{ flex: 1, fontSize: 12, padding: '3px 6px' }}
                  onClick={() => openChest(selItem.id, 1, 'inventory')}
                >
                  Open 1
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-gold"
                  style={{ flex: 1, fontSize: 12, padding: '3px 6px' }}
                  onClick={() => openChest(selItem.id, availableInv[selItem.id] ?? 0, 'inventory')}
                >
                  Open All
                </button>
              </>
            )}
            <button
              type="button"
              className="btn btn-sm"
              style={{ fontSize: 12, padding: '3px 6px' }}
              onClick={() => moveInventoryToBank(selItem.id, 1)}
              title="Deposit 1 to Bank"
            >
              Bank 1
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ fontSize: 12, padding: '3px 6px' }}
              onClick={() => moveInventoryToBank(selItem.id)}
              title="Deposit entire stack to Bank"
            >
              → Bank All
            </button>
            <button
              type="button"
              className={`btn btn-sm ${state.lockedItems?.[selItem.id] ? 'btn-gold' : ''}`}
              style={{ fontSize: 12, padding: '3px 6px' }}
              onClick={() => toggleLockItem(selItem.id)}
              title="Toggle gold sell/salvage protection lock (or Alt+Click)"
            >
              <Lock size={11} /> {state.lockedItems?.[selItem.id] ? 'Unlock' : 'Lock'}
            </button>
          </div>
          {state.lockedItems?.[selItem.id] && (
            <div style={{ fontSize: 11, color: '#f2cc76', marginTop: 4 }}>
              🔒 Gold lock protects from Sell &amp; Salvage. Click <strong>Unlock</strong> or Alt+Click to allow.
            </div>
          )}
          {selItem.slot && !reqMet(selItem.id) && selItem.skillReq && selItem.levelReq && (
            <div style={{ fontSize: 11, color: '#ff7c8a', marginTop: 4 }}>
              🔴 Red lock: Requires {SKILLS[selItem.skillReq].name} Lv {selItem.levelReq} to equip.
            </div>
          )}
          {!state.lockedItems?.[selItem.id] && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
              {isSalvageableItem(selItem) && (
                <>
                  <button
                    type="button"
                    className="btn btn-sm btn-emerald"
                    style={{ flex: 1, fontSize: 12, padding: '3px 5px' }}
                    onClick={() => salvageItem(selItem.id, 1, 'inventory')}
                    title={`Salvage returns: ${(() => { const m = getCachedUiModifiers(state); return formatSalvagePreviewLines(selItem.id, state.qolUpgrades.qol_salvage_mastery ?? 0, m.salvageMatBonusPct, m.salvageUpgradeChanceBonus).join(', '); })()}`}
                  >
                    <Recycle size={10} /> Salv 1
                  </button>
                  {selQty > 1 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-emerald"
                      style={{ fontSize: 12, padding: '3px 5px' }}
                      onClick={() => salvageItem(selItem.id, selQty, 'inventory')}
                    >
                      All
                    </button>
                  )}
                </>
              )}
              <button
                type="button"
                className="btn btn-sm btn-crimson"
                style={{ flex: 1, fontSize: 12, padding: '3px 5px' }}
                onClick={() => sellInventoryItem(selItem.id, 1)}
              >
                Sell 1
              </button>
              {selQty > 1 && (
                <button
                  type="button"
                  className="btn btn-sm btn-crimson"
                  style={{ fontSize: 12, padding: '3px 5px' }}
                  onClick={() => sellInventoryItem(selItem.id, selQty)}
                >
                  All
                </button>
              )}
            </div>
          )}
        </div>
      ) : layout.showEmptyHint ? (
        <div style={{ marginTop: 10, padding: '10px 8px', textAlign: 'center', fontSize: 13, color: 'var(--text-muted)', border: '1px dashed var(--border-muted)', borderRadius: 8 }}>
          Click a slot to inspect, equip, or bank.<br />Double-click to quick-use!
        </div>
      ) : null}

      {state.lastSaleUndo && Date.now() <= state.lastSaleUndo.expiresAt && (
        <div className="undo-sale-bar" style={{ marginTop: 8 }}>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            Sold {state.lastSaleUndo.qty}× {ITEMS[state.lastSaleUndo.itemId]?.name ?? state.lastSaleUndo.itemId}
          </span>
          <button type="button" className="btn btn-sm btn-gold" style={{ padding: '2px 7px', fontSize: 11, flexShrink: 0 }} onClick={undoLastSale}>
            Undo
          </button>
        </div>
      )}

      {/* Subtle RNG Stats & Compact 2×2 Auto QoL Toggles Footer */}
      <div className="inv-footer">
        {qolToggleCount > 0 && (
          <div className="inv-qol-grid">
            {(state.rebirthCount ?? 0) >= 1 && (state.qolUpgrades.qol_auto_open_chests ?? 0) >= 1 && (
              <Tooltip
                title="Skeleton Key — Auto-Open Chests"
                accent="#c4a4fa"
                lines={['When ON, newly obtained chests & reliquaries open automatically with full loot & shiny rolls.']}
              >
                <button
                  type="button"
                  className={`btn btn-sm inv-qol-btn ${state.autoOpenChestsEnabled ? 'btn-violet' : ''}`}
                  onClick={toggleAutoOpenChests}
                >
                  <KeyRound size={11} /> Chests: {state.autoOpenChestsEnabled ? 'ON' : 'OFF'}
                </button>
              </Tooltip>
            )}
            {(state.qolUpgrades.qol_auto_bury ?? 0) >= 1 && (
              <Tooltip
                title="Bonekeeper's Urn — Auto-Bury Bones"
                accent="#e8d089"
                lines={['When ON, looted bones are immediately offered for Blessings XP & Blessing Points (+50% bonus).']}
              >
                <button
                  type="button"
                  className={`btn btn-sm inv-qol-btn ${state.autoBuryBonesEnabled ? 'btn-gold' : ''}`}
                  onClick={toggleAutoBuryBones}
                >
                  <Flame size={11} /> Bones: {state.autoBuryBonesEnabled ? 'ON' : 'OFF'}
                </button>
              </Tooltip>
            )}
            {(state.qolUpgrades.qol_auto_bank_skill ?? 0) >= 1 && (
              <Tooltip
                title="Courier's Satchel — Auto-Bank Skilling"
                accent="var(--emerald)"
                lines={['When ON, items gathered or crafted from skilling go straight to your Bank instead of filling your 32 inventory slots.']}
              >
                <button
                  type="button"
                  className={`btn btn-sm inv-qol-btn ${state.autoBankSkillingEnabled ? 'btn-emerald' : ''}`}
                  onClick={toggleAutoBankSkilling}
                >
                  <PackageCheck size={11} /> Bank: {state.autoBankSkillingEnabled ? 'ON' : 'OFF'}
                </button>
              </Tooltip>
            )}
            {((state.qolUpgrades.qol_auto_sell ?? 0) >= 1 || (state.qolUpgrades.qol_auto_salvage ?? 0) >= 1) && (
              <Tooltip
                title="Auto-Sell & Auto-Salvage Rules"
                accent="var(--gold-bright)"
                lines={['Click to choose which gear rarities or specific items are automatically sold or salvaged on drop.']}
              >
                <button
                  type="button"
                  className={`btn btn-sm inv-qol-btn ${
                    ((state.qolUpgrades.qol_auto_sell ?? 0) >= 1 && state.autoLootRules.autoSellEnabled) ||
                    ((state.qolUpgrades.qol_auto_salvage ?? 0) >= 1 && state.autoLootRules.autoSalvageEnabled)
                      ? 'btn-gold'
                      : ''
                  }`}
                  onClick={() => setShowAutoLootModal(true)}
                >
                  <SlidersHorizontal size={11} /> Rules: {
                    ((state.qolUpgrades.qol_auto_sell ?? 0) >= 1 && state.autoLootRules.autoSellEnabled) ||
                    ((state.qolUpgrades.qol_auto_salvage ?? 0) >= 1 && state.autoLootRules.autoSalvageEnabled)
                      ? 'ON'
                      : 'OFF'
                  }
                </button>
              </Tooltip>
            )}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: 12, color: 'var(--text-muted)' }}>
          <span>Right-click: Menu</span>
        </div>
      </div>
      <ItemContextMenu menu={ctxMenu} onClose={() => setCtxMenu(null)} />
    </aside>
  );
});
