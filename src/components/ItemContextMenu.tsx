import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getItemSellValue, ITEMS } from '../data/items';
import { useGameStore } from '../engine/gameStore';
import { isSalvageableItem } from '../engine/salvageEngine';
import { getStorageBreakdown } from '../engine/wornStorage';
import type { EquipmentSetIndex, EquipmentSlot, ItemDef } from '../types/game';

export interface MaterialChipMeta {
  label: string;
  className: string;
}

export function getMaterialChipMeta(item: ItemDef | undefined): MaterialChipMeta | null {
  if (!item) return null;
  if (item.kind === 'chest') return { label: 'BOX', className: 'mat-chip-chest' };
  if (item.kind === 'bone') return { label: 'BONE', className: 'mat-chip-bone' };
  if (item.kind === 'food') return { label: 'FOOD', className: 'mat-chip-food' };
  if (item.kind === 'potion') return { label: 'POT', className: 'mat-chip-pot' };
  if (item.kind === 'seed') return { label: 'SEED', className: 'mat-chip-herb' };
  const id = item.id.toLowerCase();
  if (item.kind === 'resource' || item.kind === 'material') {
    if (id.startsWith('ore_')) return { label: 'ORE', className: 'mat-chip-ore' };
    if (id.startsWith('bar_')) return { label: 'BAR', className: 'mat-chip-bar' };
    if (id.startsWith('log_')) return { label: 'LOG', className: 'mat-chip-log' };
    if (id.startsWith('raw_') || id.includes('fish')) return { label: 'FISH', className: 'mat-chip-fish' };
    if (id.startsWith('herb_') || id.startsWith('crop_')) return { label: 'HERB', className: 'mat-chip-herb' };
    if (id.startsWith('gem_') || id.includes('crystal') || id.includes('stone')) {
      return { label: 'GEM', className: 'mat-chip-gem' };
    }
  }
  return null;
}

export interface ItemContextMenuState {
  itemId: string;
  x: number;
  y: number;
  source: 'inventory' | 'bank' | 'loadout_picker';
  targetSetIdx?: EquipmentSetIndex;
  targetSlot?: EquipmentSlot;
}

interface ItemContextMenuProps {
  menu: ItemContextMenuState | null;
  onClose: () => void;
}

export const ItemContextMenu: React.FC<ItemContextMenuProps> = ({ menu, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ left: number; top: number }>({ left: -9999, top: -9999 });

  const state = useGameStore((s) => s.state);
  const equipItem = useGameStore((s) => s.equipItem);
  const openChest = useGameStore((s) => s.openChest);
  const moveInventoryToBank = useGameStore((s) => s.moveInventoryToBank);
  const moveBankToInventory = useGameStore((s) => s.moveBankToInventory);
  const toggleLockItem = useGameStore((s) => s.toggleLockItem);
  const salvageItem = useGameStore((s) => s.salvageItem);
  const sellItem = useGameStore((s) => s.sellItem);
  const sellInventoryItem = useGameStore((s) => s.sellInventoryItem);
  const setAutoLootItemOverride = useGameStore((s) => s.setAutoLootItemOverride);

  useLayoutEffect(() => {
    if (!menu) return;
    const cssZoom = parseFloat(document.documentElement.style.zoom || '1') || 1;
    const el = ref.current;
    const w = el?.offsetWidth ?? 214;
    const h = el?.offsetHeight ?? 240;
    const pad = 8;
    const vw = window.innerWidth / cssZoom;
    const vh = window.innerHeight / cssZoom;
    const mx = menu.x / cssZoom;
    const my = menu.y / cssZoom;
    const left = Math.max(pad, Math.min(vw - w - pad, mx));
    const top = Math.max(pad, Math.min(vh - h - pad, my));
    setCoords({ left, top });
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const handleScroll = () => onClose();
    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [menu, onClose]);

  if (!menu || typeof document === 'undefined') return null;

  const item = ITEMS[menu.itemId];
  if (!item) return null;

  const storage = getStorageBreakdown(state, item.id);
  const inBank = storage.bankAvailable;
  const inInv = storage.invAvailable;
  const qty = menu.source === 'inventory' ? inInv : menu.source === 'bank' ? inBank : inBank > 0 ? inBank : inInv;
  const locked = Boolean(state.lockedItems[item.id]);
  const salvageable = isSalvageableItem(item);
  const effectiveSource: 'inventory' | 'bank' =
    menu.source === 'inventory' ? 'inventory' : menu.source === 'bank' ? 'bank' : inBank > 0 ? 'bank' : 'inventory';
  const curOverride = state.autoLootRules?.itemOverrides?.[item.id] ?? null;

  const runAndClose = (fn: () => void) => {
    fn();
    onClose();
  };

  const handleSell = (count: number) => {
    if (effectiveSource === 'inventory') sellInventoryItem(item.id, count);
    else sellItem(item.id, count);
  };

  const canEquip = Boolean(item.slot);
  const isRing = item.slot === 'ring';
  const isChest = item.kind === 'chest' && Boolean(item.chestTable);

  return createPortal(
    <div
      ref={ref}
      className="item-context-menu"
      style={{ left: coords.left, top: coords.top }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="item-context-header">
        <div className="item-context-title">{item.name}</div>
        <div className="item-context-sub">
          {effectiveSource === 'inventory' ? 'Inventory' : 'Bank'} · Qty {qty.toLocaleString()} · {getItemSellValue(item).toLocaleString()}g ea
          {locked ? ' · 🔒 Protected' : ''}
        </div>
      </div>

      {canEquip && isRing ? (
        <>
          <button
            type="button"
            className="item-context-btn accent"
            onClick={() => runAndClose(() => equipItem(item.id, 'ring', menu.targetSetIdx))}
          >
            <span>Equip Ring 1</span>
            <span>Set #{(menu.targetSetIdx ?? state.activeEquipmentSet) + 1}</span>
          </button>
          <button
            type="button"
            className="item-context-btn accent"
            onClick={() => runAndClose(() => equipItem(item.id, 'ring2', menu.targetSetIdx))}
          >
            <span>Equip Ring 2</span>
            <span>Set #{(menu.targetSetIdx ?? state.activeEquipmentSet) + 1}</span>
          </button>
        </>
      ) : canEquip ? (
        <button
          type="button"
          className="item-context-btn accent"
          onClick={() => runAndClose(() => equipItem(item.id, menu.targetSlot ?? item.slot, menu.targetSetIdx))}
        >
          <span>Equip</span>
          <span>Set #{(menu.targetSetIdx ?? state.activeEquipmentSet) + 1}</span>
        </button>
      ) : null}

      {isChest && qty > 0 && (
        <>
          <button
            type="button"
            className="item-context-btn accent"
            onClick={() => runAndClose(() => openChest(item.id, 1, effectiveSource))}
          >
            <span>Open 1 Chest</span>
            <span>{effectiveSource === 'inventory' ? 'Inv' : 'Bank'}</span>
          </button>
          {qty > 1 && (
            <button
              type="button"
              className="item-context-btn accent"
              onClick={() => runAndClose(() => openChest(item.id, qty, effectiveSource))}
            >
              <span>Open All ({qty.toLocaleString()})</span>
              <span>{effectiveSource === 'inventory' ? 'Inv' : 'Bank'}</span>
            </button>
          )}
        </>
      )}

      {menu.source === 'inventory' && qty > 0 && (
        <>
          <div className="item-context-sep" />
          <button type="button" className="item-context-btn" onClick={() => runAndClose(() => moveInventoryToBank(item.id, 1))}>
            <span>Deposit 1 to Bank</span>
          </button>
          {qty > 1 && (
            <button type="button" className="item-context-btn" onClick={() => runAndClose(() => moveInventoryToBank(item.id, qty))}>
              <span>Deposit All ({qty.toLocaleString()})</span>
            </button>
          )}
        </>
      )}

      {menu.source === 'bank' && qty > 0 && (
        <>
          <div className="item-context-sep" />
          <button type="button" className="item-context-btn" onClick={() => runAndClose(() => moveBankToInventory(item.id, 1))}>
            <span>Withdraw 1 to Inv</span>
          </button>
          {qty > 1 && (
            <button type="button" className="item-context-btn" onClick={() => runAndClose(() => moveBankToInventory(item.id, qty))}>
              <span>Withdraw All ({qty.toLocaleString()})</span>
            </button>
          )}
        </>
      )}

      <div className="item-context-sep" />

      <button type="button" className="item-context-btn" onClick={() => runAndClose(() => toggleLockItem(item.id))}>
        <span>{locked ? '🔓 Unlock (Allow Sell/Salvage)' : '🔒 Lock (Protect from Sell/Salvage)'}</span>
      </button>

      {salvageable && qty > 0 && (
        <>
          <button
            type="button"
            className="item-context-btn"
            disabled={locked}
            onClick={() => runAndClose(() => salvageItem(item.id, 1, effectiveSource))}
          >
            <span>♻ Salvage 1</span>
            <span>{locked ? 'Locked' : 'Mats'}</span>
          </button>
          {qty > 1 && (
            <button
              type="button"
              className="item-context-btn"
              disabled={locked}
              onClick={() => runAndClose(() => salvageItem(item.id, qty, effectiveSource))}
            >
              <span>♻ Salvage All ({qty.toLocaleString()})</span>
              <span>{locked ? 'Locked' : 'Mats'}</span>
            </button>
          )}
        </>
      )}

      {qty > 0 && (
        <>
          <button
            type="button"
            className="item-context-btn danger"
            disabled={locked}
            onClick={() => runAndClose(() => handleSell(1))}
          >
            <span>Sell 1</span>
            <span>{locked ? 'Locked' : `+${getItemSellValue(item).toLocaleString()}g`}</span>
          </button>
          {qty > 1 && (
            <button
              type="button"
              className="item-context-btn danger"
              disabled={locked}
              onClick={() => runAndClose(() => handleSell(qty))}
            >
              <span>Sell All ({qty.toLocaleString()})</span>
              <span>{locked ? 'Locked' : `+${(getItemSellValue(item) * qty).toLocaleString()}g`}</span>
            </button>
          )}
        </>
      )}

      <div className="item-context-sep" />
      <div style={{ padding: '2px 8px', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
        Auto-Loot Rule {curOverride ? `(${curOverride})` : '(Default)'}
      </div>
      <div style={{ display: 'flex', gap: 3, padding: '2px 4px' }}>
        {(['keep', 'sell', 'salvage'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            className={`btn btn-sm ${curOverride === mode ? 'btn-gold' : ''}`}
            style={{ flex: 1, fontSize: 10, padding: '3px 4px' }}
            onClick={() => runAndClose(() => setAutoLootItemOverride(item.id, curOverride === mode ? null : mode))}
          >
            {mode === 'keep' ? 'Keep' : mode === 'sell' ? 'Sell' : 'Salv.'}
          </button>
        ))}
      </div>
    </div>,
    document.body,
  );
};
