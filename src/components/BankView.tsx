import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Bookmark,
  Check,
  Hammer,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  Recycle,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Trash2,
  Unlock,
  UserCog,
  X,
} from 'lucide-react';
import {
  BANK_TAB_RULES,
  getBankTabIcon,
  getOrderedBankTabItemIds,
} from '../data/bankTabRules';
import { getPinnedBadges } from '../data/badges';
import {
  ARMOR_SETS,
  EQUIPMENT_TAG_META,
  getBaseItemId,
  getEquippedSetCounts,
  getEquipmentStyleTag,
  getItemSellValue,
  getItemTags,
  getItemTierKey,
  getPrimaryItemTag,
  ITEM_TAG_META,
  ITEMS,
} from '../data/items';
import { SORT_MODE_LABELS } from '../data/itemSort';
import { buildItemModifierBadges, buildItemStatBadges, buildItemTooltipLines } from '../data/itemTooltip';
import { SKILLS } from '../data/skills';
import { formatNumber } from '../data/xp';
import { EQUIPMENT_SET_META, isItemAllowedInSet, isItemStyleMatchForSet } from '../engine/combatEngine';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { buildChestPreviewLines, buildItemComparisonLines, evaluateSlotPickerCandidate, getLoadoutUpgrades, type SlotPickerCandidateEval } from '../engine/itemHelpers';
import { computeModifiers, getCachedUiModifiers } from '../engine/modifiers';
import { formatSalvagePreviewLines, isSalvageableItem, ownsEternalVariant, ownsShinyOrEternalVariant } from '../engine/salvageEngine';
import { getAvailableBankMap, getUniqueWornItemIds } from '../engine/wornStorage';
import type { ArmorSetId, AutoFilterMode, BankTabRule, EquipmentSetIndex, EquipmentSlot, EquipmentTag, ItemDef, LoadoutStatPriority, SortMode } from '../types/game';
import { getGearOutfitStyle, resolveGearArmorTints } from '../data/paintedHero';
import { useComposedHero } from '../engine/heroCompositor';
import { getMaterialChipMeta, ItemContextMenu, type ItemContextMenuState } from './ItemContextMenu';
import { Sprite } from './Sprite';
import { ItemTooltipAnchor, Tooltip } from './Tooltip';

const EQUIP_SLOTS: Array<{ key: EquipmentSlot; label: string }> = [
  { key: 'weapon', label: 'Weapon' },
  { key: 'offhand', label: 'Offhand' },
  { key: 'helm', label: 'Helm' },
  { key: 'body', label: 'Body' },
  { key: 'legs', label: 'Legs' },
  { key: 'ring', label: 'Ring 1' },
  { key: 'ring2', label: 'Ring 2' },
  { key: 'amulet', label: 'Amulet' },
  { key: 'cape', label: 'Cape' },
  { key: 'potion', label: 'Potion' },
];

const TOOL_SLOTS: Array<{ key: EquipmentSlot; label: string }> = [
  { key: 'toolPickaxe', label: 'Pickaxe' },
  { key: 'toolHatchet', label: 'Hatchet' },
  { key: 'toolRod', label: 'Fishing Rod' },
];

const isToolSlot = (slot: EquipmentSlot): boolean =>
  slot === 'toolPickaxe' || slot === 'toolHatchet' || slot === 'toolRod';

const SLOT_LABELS: Record<EquipmentSlot, string> = {
  weapon: 'Weapon',
  offhand: 'Offhand',
  helm: 'Helm',
  body: 'Body',
  legs: 'Legs',
  ring: 'Ring 1',
  ring2: 'Ring 2',
  amulet: 'Amulet',
  cape: 'Cape',
  toolPickaxe: 'Pickaxe',
  toolHatchet: 'Hatchet',
  toolRod: 'Fishing Rod',
  potion: 'Potion',
};

function buildStatComparison(
  item: ItemDef,
  itemRefine: number,
  equippedItem: ItemDef | null,
  equippedRefine: number,
) {
  const offA = 1 + itemRefine * 0.025;
  const offB = 1 + equippedRefine * 0.025;
  const defA = 1 + itemRefine * 0.04;
  const defB = 1 + equippedRefine * 0.04;
  const getStat = (
    it: ItemDef | null,
    key: keyof NonNullable<ItemDef['stats']>,
    ref: number,
    offMult: number,
    defMult: number,
  ): number => {
    const raw = it?.stats?.[key];
    if (typeof raw !== 'number') return 0;
    if (key === 'damageReduction') {
      return Math.round((raw + ref * 0.12) * 10) / 10;
    }
    if (key === 'hazardResist') return raw;
    if (key === 'defenceBonus' || key === 'maxHpBonus') return Math.floor(raw * defMult);
    return Math.floor(raw * offMult);
  };
  const keys: Array<{ key: keyof NonNullable<ItemDef['stats']>; label: string; suffix?: string }> = [
    { key: 'attackBonus', label: 'ATK' },
    { key: 'strengthBonus', label: 'STR' },
    { key: 'rangedAttack', label: 'R.ATK' },
    { key: 'rangedStrength', label: 'R.STR' },
    { key: 'magicAttack', label: 'M.ATK' },
    { key: 'magicDamagePct', label: 'M.DMG', suffix: '%' },
    { key: 'defenceBonus', label: 'DEF' },
    { key: 'damageReduction', label: 'DR', suffix: '%' },
    { key: 'maxHpBonus', label: 'Max HP' },
    { key: 'hazardResist', label: 'HazRes', suffix: '%' },
  ];
  const rows: Array<{ label: string; val: number; delta: number | null; suffix?: string }> = [];
  for (const k of keys) {
    const v = getStat(item, k.key, itemRefine, offA, defA);
    const e = equippedItem ? getStat(equippedItem, k.key, equippedRefine, offB, defB) : 0;
    if (v === 0 && e === 0) continue;
    const delta = equippedItem && equippedItem.id !== item.id ? Math.round((v - e) * 10) / 10 : null;
    rows.push({
      label: k.label,
      val: v,
      delta,
      suffix: k.suffix,
    });
  }
  return rows;
}

export const BankView: React.FC = () => {
  const {
    state,
    setView,
    equipItem,
    unequipSlot,
    setEquipmentSet,
    setShowCharacterEditor,
    toggleLockItem,
    sellItem,
    sellAllUnlockedTrash,
    salvageItem,
    salvageAllUnlockedSpareGear,
    setAutoLootItemOverride,
    setShowAutoLootModal,
    updateSettings,
    openChest,
    startTreasureMap,
    toggleAutoOpenChests,
    equipBestForLoadout,
    toggleAutoEquipBestGear,
    toggleAutoEquipSkillingGear,
    undoLastSale,
    equipFood,
    moveBankToInventory,
    sortBank,
    createBankTab,
    renameBankTab,
    deleteBankTab,
    reorderBankTabs,
    reorderBankItem,
    setBankTabRules,
    assignItemToBankTab,
    toggleBankPlaceholders,
    clearBankPlaceholder,
    clearAllBankPlaceholders,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      equipItem: s.equipItem,
      unequipSlot: s.unequipSlot,
      setEquipmentSet: s.setEquipmentSet,
      setShowCharacterEditor: s.setShowCharacterEditor,
      toggleLockItem: s.toggleLockItem,
      sellItem: s.sellItem,
      sellAllUnlockedTrash: s.sellAllUnlockedTrash,
      salvageItem: s.salvageItem,
      salvageAllUnlockedSpareGear: s.salvageAllUnlockedSpareGear,
      setAutoLootItemOverride: s.setAutoLootItemOverride,
      setShowAutoLootModal: s.setShowAutoLootModal,
      updateSettings: s.updateSettings,
      openChest: s.openChest,
      startTreasureMap: s.startTreasureMap,
      toggleAutoOpenChests: s.toggleAutoOpenChests,
      equipBestForLoadout: s.equipBestForLoadout,
      toggleAutoEquipBestGear: s.toggleAutoEquipBestGear,
      toggleAutoEquipSkillingGear: s.toggleAutoEquipSkillingGear,
      undoLastSale: s.undoLastSale,
      equipFood: s.equipFood,
      moveBankToInventory: s.moveBankToInventory,
      sortBank: s.sortBank,
      createBankTab: s.createBankTab,
      renameBankTab: s.renameBankTab,
      deleteBankTab: s.deleteBankTab,
      reorderBankTabs: s.reorderBankTabs,
      reorderBankItem: s.reorderBankItem,
      setBankTabRules: s.setBankTabRules,
      assignItemToBankTab: s.assignItemToBankTab,
      toggleBankPlaceholders: s.toggleBankPlaceholders,
      clearBankPlaceholder: s.clearBankPlaceholder,
      clearAllBankPlaceholders: s.clearAllBankPlaceholders,
    })),
  );

  const [activeTabId, setActiveTabId] = useState<string>('main');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('rarity');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pickerSlot, setPickerSlot] = useState<EquipmentSlot | null>(null);
  const [ctxMenu, setCtxMenu] = useState<ItemContextMenuState | null>(null);

  // Drag-and-drop state (items onto tabs, items onto items, tabs onto tabs)
  const [dragItemId, setDragItemId] = useState<string | null>(null);
  const [dragTabId, setDragTabId] = useState<string | null>(null);
  const [dropTargetTab, setDropTargetTab] = useState<string | null>(null);

  // Inline tab rename & tag editor state
  const [renamingTabId, setRenamingTabId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [showAutoSlots, setShowAutoSlots] = useState(false);
  const autoSlotsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showAutoSlots) return;
    const onDown = (e: MouseEvent) => {
      if (autoSlotsRef.current && !autoSlotsRef.current.contains(e.target as Node)) {
        setShowAutoSlots(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAutoSlots(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [showAutoSlots]);

  // Local Bank loadout editor index — changing gear or browsing sets in Bank NEVER changes the active combat loadout!
  const [editingSetIdx, setEditingSetIdx] = useState<EquipmentSetIndex>(state.activeEquipmentSet);

  const maxSets = Math.min(EQUIPMENT_SET_META.length, 1 + (state.qolUpgrades.qol_equip_sets ?? 0));
  const safeEditingIdx = (editingSetIdx < maxSets ? editingSetIdx : state.activeEquipmentSet) as EquipmentSetIndex;
  const editingMeta = EQUIPMENT_SET_META[safeEditingIdx];
  const isEditingActiveSet = safeEditingIdx === state.activeEquipmentSet;
  const setUpgradesByIdx = useMemo(() => {
    const out: Record<number, { count: number; bySlot: Partial<Record<EquipmentSlot, string>> }> = {};
    for (let i = 0; i < maxSets; i++) {
      out[i] = getLoadoutUpgrades(state, i as EquipmentSetIndex, {
        includeTools: true,
        respectExcludedSlots: false,
        forAutoEquip: false,
      });
    }
    return out;
  }, [state, maxSets]);
  const editingUpgrades = setUpgradesByIdx[safeEditingIdx] ?? { count: 0, bySlot: {} };
  const mods = useMemo(
    () =>
      isEditingActiveSet
        ? getCachedUiModifiers(state)
        : computeModifiers({ ...state, activeEquipmentSet: safeEditingIdx }),
    [state, isEditingActiveSet, safeEditingIdx],
  );
  const loadout = state.equipmentSets[safeEditingIdx];
  const gearStyle = getGearOutfitStyle(loadout, state.combatStyle, ITEMS);
  const gearTints = resolveGearArmorTints(loadout, ITEMS, state.raceId);
  const { portraitSrc: heroPortrait } = useComposedHero(state.characterAppearance, state.combatStyle, gearStyle, gearTints, state.raceId);
  const bankTabs = state.bankTabs ?? [];
  const autoOpenOwned = (state.rebirthCount ?? 0) >= 1 && (state.qolUpgrades.qol_auto_open_chests ?? 0) >= 1;
  const autoSellOwned = (state.qolUpgrades.qol_auto_sell ?? 0) >= 1;
  const autoSalvageOwned = (state.qolUpgrades.qol_auto_salvage ?? 0) >= 1;
  const salvageMastery = state.qolUpgrades.qol_salvage_mastery ?? 0;
  const autoRulesActive =
    (autoSellOwned && state.autoLootRules.autoSellEnabled) ||
    (autoSalvageOwned && state.autoLootRules.autoSalvageEnabled);

  // Reserve items currently worn in any Loadout Set (#1-#4) so only spare copies appear in Bank
  const availableBank = useMemo(() => getAvailableBankMap(state), [state.bank, state.inventory, state.equipmentSets]);
  const wornIds = useMemo(() => getUniqueWornItemIds(state), [state.equipmentSets]);
  const wornSet = useMemo(() => new Set(wornIds), [wornIds]);

  // Placeholder IDs whose qty is currently 0 (and not currently worn)
  const placeholderSet = useMemo(
    () => new Set((state.bankPlaceholders ?? []).filter((id) => (state.bank[id] ?? 0) <= 0 && !wornSet.has(id) && Boolean(ITEMS[id]))),
    [state.bankPlaceholders, state.bank, wornSet],
  );
  const filteredPlaceholders = useMemo(() => Array.from(placeholderSet), [placeholderSet]);
  const placeholderCount = placeholderSet.size;

  const effectiveTabId =
    activeTabId === 'main' || bankTabs.some((t) => t.id === activeTabId) ? activeTabId : 'main';
  const activeCustomTab = effectiveTabId === 'main' ? null : bankTabs.find((t) => t.id === effectiveTabId) ?? null;

  // Resolve ordered item IDs for Main and every custom tab (manual drag + auto-routed tags!)
  const tabItemIdsMap = useMemo(() => {
    const map: Record<string, string[]> = {
      main: getOrderedBankTabItemIds(availableBank, filteredPlaceholders, bankTabs, null),
    };
    for (const tab of bankTabs) {
      map[tab.id] = getOrderedBankTabItemIds(availableBank, filteredPlaceholders, bankTabs, tab.id);
    }
    return map;
  }, [availableBank, filteredPlaceholders, bankTabs]);

  // Count how many bank items currently match each tag (for helpful counts inside the Tag Picker)
  const bankTagCounts = useMemo(() => {
    const counts: Partial<Record<BankTabRule, number>> = {};
    for (const [id, qty] of Object.entries(availableBank)) {
      if (qty <= 0) continue;
      const it = ITEMS[id];
      if (!it) continue;
      for (const tag of getItemTags(it)) {
        counts[tag] = (counts[tag] ?? 0) + 1;
      }
    }
    return counts;
  }, [availableBank]);

  // Compute visible entries for current tab (or across ALL tabs while searching)
  const visibleEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      // Search across visible bank + placeholders regardless of active tab
      const allIds = new Set<string>([
        ...Object.keys(availableBank).filter((id) => (availableBank[id] ?? 0) > 0),
        ...placeholderSet,
      ]);
      const out: Array<[string, number]> = [];
      for (const id of allIds) {
        const it = ITEMS[id];
        if (!it) continue;
        const tagWords = getItemTags(it)
          .map((t) => `${t} ${ITEM_TAG_META[t].label} ${ITEM_TAG_META[t].short} ${ITEM_TAG_META[t].searchAliases ?? ''}`)
          .join(' ');
        if (`${it.name} ${it.description} ${tagWords}`.toLowerCase().includes(q)) {
          out.push([id, availableBank[id] ?? 0]);
        }
      }
      return out;
    }

    const ids = tabItemIdsMap[effectiveTabId] ?? [];
    return ids.map((id) => [id, availableBank[id] ?? 0] as [string, number]);
  }, [availableBank, placeholderSet, tabItemIdsMap, effectiveTabId, query]);

  const mainTabCount = tabItemIdsMap.main?.length ?? 0;

  const toggleTagOnActiveTab = (rule: BankTabRule) => {
    if (!activeCustomTab) return;
    const cur = activeCustomTab.rules ?? [];
    const next = cur.includes(rule) ? cur.filter((r) => r !== rule) : [...cur, rule];
    setBankTabRules(activeCustomTab.id, next);
  };

  const pickerHideSupersededNormal = state.settings.pickerHideSupersededNormal !== false;
  const pickerHideSupersededShiny = Boolean(state.settings.pickerHideSupersededShiny);
  const pickerHideUnusable = Boolean(state.settings.pickerHideUnusable);
  const pickerUpgradesOnly = Boolean(state.settings.pickerUpgradesOnly);
  const pickerMatchStyle = Boolean(state.settings.pickerMatchStyle);
  const pickerSortMode = state.settings.pickerSortMode ?? 'level';

  const RARITY_ORDER: Record<string, number> = { mythic: 6, legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };
  const getVariantRank = (it?: ItemDef | null) => (!it ? 0 : it.isEternal ? 2 : it.isShiny ? 1 : 0);

  const pickerEvalMap = useMemo(() => {
    const map = new Map<string, SlotPickerCandidateEval>();
    if (!pickerSlot) return map;
    const targetItemSlot: EquipmentSlot = pickerSlot === 'ring2' ? 'ring' : pickerSlot;
    for (const id of Object.keys({ ...state.bank, ...(state.inventory ?? {}) })) {
      const it = ITEMS[id];
      if (!it || it.slot !== targetItemSlot) continue;
      map.set(id, evaluateSlotPickerCandidate(state, safeEditingIdx, pickerSlot, id));
    }
    return map;
  }, [pickerSlot, state, safeEditingIdx]);

  const pickerCandidates = useMemo(() => {
    if (!pickerSlot) return [];
    const equippedId = loadout[pickerSlot] ?? null;
    const equippedIt = equippedId ? ITEMS[equippedId] : null;
    const equippedBase = equippedId ? getBaseItemId(equippedId) : null;
    const equippedRank = getVariantRank(equippedIt);
    const counts: Record<string, number> = {};
    const targetItemSlot: EquipmentSlot = pickerSlot === 'ring2' ? 'ring' : pickerSlot;
    for (const [id, q] of Object.entries(state.bank)) {
      if (q > 0 && ITEMS[id]?.slot === targetItemSlot) counts[id] = (counts[id] ?? 0) + q;
    }
    for (const [id, q] of Object.entries(state.inventory ?? {})) {
      if (q > 0 && ITEMS[id]?.slot === targetItemSlot) counts[id] = (counts[id] ?? 0) + q;
    }
    return Object.entries(counts)
      .filter(([id]) => {
        const it = ITEMS[id];
        if (!it) return false;
        // Never show the exact currently equipped item; only surface strictly stronger variants (Emberforged/Eternal)
        if (equippedId && id === equippedId) return false;
        if (equippedBase && getBaseItemId(id) === equippedBase && getVariantRank(it) <= equippedRank) {
          return false;
        }
        // Set #4 (Skilling) stays skilling-only; Sets #1–#3 allow all combat gear unless Match Style filter is checked
        if (!isItemAllowedInSet(it, safeEditingIdx)) return false;
        if (
          pickerMatchStyle &&
          safeEditingIdx !== 3 &&
          !isToolSlot(pickerSlot) &&
          pickerSlot !== 'potion' &&
          !isItemStyleMatchForSet(it, safeEditingIdx)
        ) {
          return false;
        }
        if (pickerHideUnusable && it.levelReq && it.skillReq && (state.skills[it.skillReq]?.level ?? 1) < it.levelReq) {
          return false;
        }
        if (pickerHideSupersededNormal && !it.isShiny && !it.isEternal && ownsShinyOrEternalVariant(state, id)) {
          return false;
        }
        if (pickerHideSupersededShiny && it.isShiny && ownsEternalVariant(state, id.replace(/^shiny_/, ''))) {
          return false;
        }
        if (pickerUpgradesOnly && !pickerEvalMap.get(id)?.isUpgrade) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ia = ITEMS[a[0]];
        const ib = ITEMS[b[0]];
        if (!ia || !ib) return 0;
        const evalA = pickerEvalMap.get(a[0]);
        const evalB = pickerEvalMap.get(b[0]);
        if (pickerSortMode === 'rarity') {
          return (RARITY_ORDER[ib.rarity] ?? 0) - (RARITY_ORDER[ia.rarity] ?? 0) || (ib.levelReq ?? 0) - (ia.levelReq ?? 0);
        }
        if (pickerSortMode === 'power') {
          return (evalB?.itemPower ?? 0) - (evalA?.itemPower ?? 0);
        }
        if (pickerSortMode === 'upgrade') {
          return (evalB?.powerDelta ?? 0) - (evalA?.powerDelta ?? 0) || (evalB?.itemPower ?? 0) - (evalA?.itemPower ?? 0);
        }
        if (pickerSortMode === 'style') {
          const pref = editingMeta.fixedStyle;
          const styleRank = (item: ItemDef): number => {
            const tag = getEquipmentStyleTag(item);
            if (pref && tag === pref) return 0;
            if (tag === 'hybrid') return 1;
            if (tag === 'melee') return 2;
            if (tag === 'ranged') return 3;
            if (tag === 'magic') return 4;
            return 5;
          };
          return (
            styleRank(ia) - styleRank(ib) ||
            (ib.levelReq ?? 0) - (ia.levelReq ?? 0) ||
            Number(Boolean(ib.isEternal)) - Number(Boolean(ia.isEternal)) ||
            Number(Boolean(ib.isShiny)) - Number(Boolean(ia.isShiny))
          );
        }
        return (ib.levelReq ?? 0) - (ia.levelReq ?? 0) || Number(Boolean(ib.isEternal)) - Number(Boolean(ia.isEternal)) || Number(Boolean(ib.isShiny)) - Number(Boolean(ia.isShiny));
      });
  }, [
    pickerSlot,
    state,
    safeEditingIdx,
    editingMeta.fixedStyle,
    pickerHideSupersededNormal,
    pickerHideSupersededShiny,
    pickerHideUnusable,
    pickerUpgradesOnly,
    pickerMatchStyle,
    pickerSortMode,
    pickerEvalMap,
  ]);

  const totalItems = Object.keys(availableBank).length;
  const selectedItem = selectedId ? ITEMS[selectedId] : null;
  const selectedQty = selectedId ? availableBank[selectedId] ?? 0 : 0;
  const selectedRef = selectedId ? state.itemRefinement[selectedId] ?? 0 : 0;
  const selectedLocked = selectedId ? Boolean(state.lockedItems[selectedId]) : false;
  const selectedSlotEquip = selectedItem?.slot ? loadout[selectedItem.slot] : null;
  const equippedItemObj = selectedSlotEquip ? ITEMS[selectedSlotEquip] : null;
  const equippedRef = selectedSlotEquip ? state.itemRefinement[selectedSlotEquip] ?? 0 : 0;
  const reqMet = (item: ItemDef | null) =>
    !item?.levelReq || !item?.skillReq || (state.skills[item.skillReq]?.level ?? 1) >= item.levelReq;

  const handleCreateTab = (initialItemId?: string) => {
    const num = bankTabs.length + 1;
    const id = createBankTab(`Tab ${num}`, []);
    if (id) {
      if (initialItemId) assignItemToBankTab(initialItemId, id);
      setActiveTabId(id);
    }
  };

  return (
    <div className="bank-layout">
      {/* Left Panel: Equipment Loadout, Hero Card & Interactive Slot Picker */}
      <div className="panel" style={{ minWidth: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 6, flexWrap: 'wrap' }}>
          <h3 style={{ margin: 0, color: editingMeta.color, fontSize: 15.5 }}>
            Set #{safeEditingIdx + 1}: {editingMeta.label}
          </h3>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {EQUIPMENT_SET_META.map((meta) => {
              const upCnt = setUpgradesByIdx[meta.idx]?.count ?? 0;
              return (
                <button
                  key={meta.idx}
                  type="button"
                  className={`btn btn-sm ${safeEditingIdx === meta.idx ? 'btn-gold' : ''}`}
                  disabled={meta.idx >= maxSets}
                  onClick={() => {
                    setEditingSetIdx(meta.idx);
                  }}
                  title={
                    meta.idx >= maxSets
                      ? 'Unlock extra sets in the Shop'
                      : `Inspect & edit Set #${meta.idx + 1} (${meta.label})${upCnt > 0 ? ` · ${upCnt} upgrade(s) owned!` : ''} — does not change active combat loadout`
                  }
                >
                  {meta.idx + 1} {meta.shortLabel}
                  {state.activeEquipmentSet === meta.idx ? ' ★' : ''}
                  {meta.idx < maxSets && upCnt > 0 && (
                    <span className="upgrade-arrow-badge" style={{ marginLeft: 3 }}>▲{upCnt}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 10, fontSize: 13 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {(() => {
              const activeSetMeta = EQUIPMENT_SET_META[state.activeEquipmentSet] ?? EQUIPMENT_SET_META[0];
              const activeWeaponId = state.equipmentSets[state.activeEquipmentSet]?.weapon;
              const activeWeapon = activeWeaponId ? ITEMS[activeWeaponId] : null;
              if (isEditingActiveSet) {
                return (
                  <span
                    className="badge badge-safe"
                    style={{
                      fontSize: 11.5,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      borderColor: activeSetMeta.color,
                    }}
                  >
                    {activeWeapon && <Sprite spriteKey={activeWeapon.spriteKey} filter={activeWeapon.spriteFilter} size={14} />}
                    <span>★ Active: #{activeSetMeta.idx + 1} {activeSetMeta.shortLabel}</span>
                  </span>
                );
              }
              return (
                <>
                  <span
                    className="badge badge-gold"
                    style={{
                      fontSize: 11.5,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    {activeWeapon && <Sprite spriteKey={activeWeapon.spriteKey} filter={activeWeapon.spriteFilter} size={14} />}
                    <span>Active: #{activeSetMeta.idx + 1} {activeSetMeta.shortLabel}</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm btn-emerald"
                    style={{ padding: '2px 7px', fontSize: 12 }}
                    onClick={() => setEquipmentSet(safeEditingIdx)}
                  >
                    Activate #{safeEditingIdx + 1} {editingMeta.shortLabel}
                  </button>
                </>
              );
            })()}
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              value={state.settings.loadoutPriorities?.[safeEditingIdx] ?? (safeEditingIdx === 3 ? 'active_skill' : 'balanced')}
              onChange={(e) => {
                const nextPriority = e.target.value as LoadoutStatPriority;
                updateSettings({
                  loadoutPriorities: {
                    ...(state.settings.loadoutPriorities ?? {}),
                    [safeEditingIdx]: nextPriority,
                  },
                });
              }}
              aria-label="Loadout stat priority"
              title="Choose which stats Equip Best & Auto-Equip prioritize for this loadout"
              style={{
                padding: '2px 6px',
                fontSize: 11.5,
                borderRadius: 6,
                background: 'var(--bg-deep)',
                color: 'var(--gold-bright)',
                border: '1px solid var(--border-gold)',
              }}
            >
              {safeEditingIdx === 3 ? (
                <>
                  <option value="balanced">Priority: Balanced</option>
                  <option value="active_skill">Priority: Active Skill Match</option>
                  <option value="xp">Priority: Max XP</option>
                  <option value="speed">Priority: Max Speed</option>
                  <option value="yield">Priority: Double &amp; Masterwork</option>
                </>
              ) : (
                <>
                  <option value="balanced">Priority: Balanced</option>
                  <option value="dps">Priority: Max DPS</option>
                  <option value="tank">Priority: Tank &amp; DR</option>
                  <option value="loot">Priority: Loot &amp; Gold</option>
                </>
              )}
            </select>
            <button
              type="button"
              className={`btn btn-sm ${editingUpgrades.count > 0 ? 'btn-emerald' : ''}`}
              style={{ padding: '2px 8px', fontSize: 11.5 }}
              disabled={editingUpgrades.count === 0}
              onClick={() => equipBestForLoadout(safeEditingIdx)}
              title="Equips best wearable gear for this loadout (overrides Auto-Equip slot locks; respects ∞ Protection toggle)."
            >
              ▲ Equip Best{editingUpgrades.count > 0 ? ` (${editingUpgrades.count})` : ''}
            </button>
            {safeEditingIdx === 3 && (state.qolUpgrades.qol_auto_skilling_gear ?? 0) >= 1 && (
              <button
                type="button"
                className={`btn btn-sm ${state.autoEquipSkillingGearEnabled !== false ? 'btn-emerald' : ''}`}
                style={{ padding: '2px 8px', fontSize: 11.5 }}
                onClick={toggleAutoEquipSkillingGear}
                title="Automatically equip matching Skilling Outfit & utility gear into Loadout #4 whenever you start training a skill"
              >
                Auto-Outfit: {state.autoEquipSkillingGearEnabled !== false ? 'ON' : 'OFF'}
              </button>
            )}
            {(state.qolUpgrades.qol_auto_equip_best ?? 0) >= 1 && (
              <button
                type="button"
                className={`btn btn-sm ${state.autoEquipBestGearEnabled !== false ? 'btn-violet' : ''}`}
                style={{ padding: '2px 8px', fontSize: 11.5 }}
                onClick={toggleAutoEquipBestGear}
                title={(() => {
                  const locked = (state.settings.autoEquipExcludedSlots ?? []).filter(
                    (s) => s !== 'potion' && (state.autoEquipBestToolUnlocked || !s.startsWith('tool')),
                  ).length;
                  const prot = state.settings.protectEternalPinnacle !== false ? 'ON' : 'OFF';
                  const unlockedSets = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
                  const hasWardrobe =
                    (state.qolUpgrades.qol_auto_skilling_gear ?? 0) >= 1 &&
                    state.autoEquipSkillingGearEnabled !== false &&
                    unlockedSets >= 4;
                  return `Auto-Equip Best (${state.autoEquipBestGearEnabled !== false ? 'ON' : 'OFF'}): Updates Sets #1–#3${!hasWardrobe && unlockedSets >= 4 ? ' + Set #4 (Skilling)' : ''}. Locked slots: ${locked} · Eternal/Pinnacle protection: ${prot}. Triggers on drops, Loot Box claims, Chest opens, Shop/Bounty/Caravan buys, Quests & offline returns.`;
                })()}
              >
                Auto-Equip: {state.autoEquipBestGearEnabled !== false ? 'ON' : 'OFF'}
              </button>
            )}
            <div ref={autoSlotsRef} style={{ position: 'relative' }}>
              {(() => {
                const lockedCount = (state.settings.autoEquipExcludedSlots ?? []).filter(
                  (s) => s !== 'potion' && (state.autoEquipBestToolUnlocked || !s.startsWith('tool')),
                ).length;
                return (
                  <button
                    type="button"
                    className={`btn btn-sm ${showAutoSlots ? 'btn-gold' : ''}`}
                    style={{ padding: '2px 8px', fontSize: 11.5 }}
                    onClick={() => setShowAutoSlots((v) => !v)}
                    title="Configure slot locks & Eternal/Pinnacle protection for both Equip Best and Auto-Equip"
                  >
                    <SlidersHorizontal size={11} /> Auto-Slots{lockedCount > 0 ? ` (${lockedCount})` : ''}
                  </button>
                );
              })()}
              {showAutoSlots && (
                <div
                  className="panel"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '100%',
                    marginTop: 4,
                    zIndex: 140,
                    minWidth: 225,
                    padding: '8px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 5,
                    boxShadow: '0 10px 30px rgba(0,0,0,0.65)',
                  }}
                >
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold-bright)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Auto-Equip &amp; Slot Locks</span>
                    <button type="button" className="btn btn-sm" style={{ padding: '1px 5px', fontSize: 10.5 }} onClick={() => setShowAutoSlots(false)}>
                      <X size={10} />
                    </button>
                  </div>
                  <label
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 8,
                      fontSize: 12,
                      cursor: 'pointer',
                      paddingBottom: 6,
                      marginBottom: 2,
                      borderBottom: '1px solid var(--border-subtle, rgba(255,255,255,0.1))',
                    }}
                    title="Prevents both Auto-Equip and Manual Equip Best from replacing worn Eternal or Pinnacle gear with non-Eternal/non-Pinnacle items."
                  >
                    <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25 }}>
                      <span style={{ color: 'var(--gold-bright)', fontWeight: 600 }}>Protect Eternal / Pinnacle</span>
                      <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Applies to Auto &amp; Manual Equip Best</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={state.settings.protectEternalPinnacle !== false}
                      onChange={(e) => updateSettings({ protectEternalPinnacle: e.target.checked })}
                      style={{ marginTop: 2 }}
                    />
                  </label>
                  {[...EQUIP_SLOTS, ...(state.autoEquipBestToolUnlocked ? TOOL_SLOTS : [])]
                    .filter((s) => s.key !== 'potion')
                    .map(({ key, label }) => {
                      const excluded = (state.settings.autoEquipExcludedSlots ?? []).includes(key);
                      return (
                        <label key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, cursor: 'pointer' }}>
                          <span style={{ color: excluded ? 'var(--text-muted)' : 'var(--text-main)' }}>{label}</span>
                          <input
                            type="checkbox"
                            checked={!excluded}
                            onChange={(e) => {
                              const cur = new Set(state.settings.autoEquipExcludedSlots ?? []);
                              if (e.target.checked) cur.delete(key);
                              else cur.add(key);
                              updateSettings({ autoEquipExcludedSlots: Array.from(cur) });
                            }}
                          />
                        </label>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <img
            src={heroPortrait}
            alt={state.characterName}
            style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', border: '1px solid var(--border-gold)', flexShrink: 0 }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, color: 'var(--gold-bright)', fontSize: 15, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span>{state.characterName}</span>
              {getPinnedBadges(state).map((b) => (
                <span
                  key={b.id}
                  title={`${b.label}: ${b.requirement}${b.perkLabel ? ` (${b.perkLabel})` : ''}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    fontSize: 10.5,
                    fontWeight: 700,
                    padding: '1px 5px',
                    borderRadius: 5,
                    border: `1px solid ${b.color}99`,
                    background: `${b.color}22`,
                    color: b.color,
                  }}
                >
                  {b.icon} {b.shortLabel}
                </span>
              ))}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
              Cb Lv {state.metaCombatLevel} · Total Lv {state.metaTotalLevel}
            </div>
            <button type="button" className="btn btn-sm" style={{ marginTop: 6 }} onClick={() => setShowCharacterEditor(true)}>
              <UserCog size={12} /> Change Hero
            </button>
          </div>
        </div>

        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
          Click any slot to browse &amp; equip matching gear.
        </div>

        <div className="paper-doll-grid">
          {(() => {
            const equippedWeaponItem = loadout.weapon ? ITEMS[loadout.weapon] : null;
            const offhandOccupiedBy2H = Boolean(equippedWeaponItem?.twoHanded);
            return EQUIP_SLOTS.map(({ key, label }) => {
            const id = loadout[key];
            const item = id ? ITEMS[id] : null;
            const isOccupiedOffhand = key === 'offhand' && offhandOccupiedBy2H && !item;
            const ref = id ? state.itemRefinement[id] ?? 0 : 0;
            const tierKey = id ? getItemTierKey(id) : null;
            const styleTag = getEquipmentStyleTag(item);
            const isPicking = pickerSlot === key;
            const upgradeId = editingUpgrades.bySlot[key];
            const upgradeItem = upgradeId ? ITEMS[upgradeId] : null;
            const isSlotExcluded = (state.settings.autoEquipExcludedSlots ?? []).includes(key);
            const isEternalProtected = Boolean(
              item && (item.isEternal || item.isPinnacle) && state.settings.protectEternalPinnacle !== false,
            );
            return (
              <ItemTooltipAnchor
                key={key}
                iconCorner="top-right"
                showIcon={Boolean(item)}
                title={
                  item
                    ? `${item.name}${ref > 0 ? ` +${ref}` : ''}`
                    : isOccupiedOffhand
                      ? `${label} (Occupied by 2H Weapon)`
                      : `${label} (Empty)`
                }
                lines={[
                  ...(item
                    ? buildItemTooltipLines(item, 1, ref, loadout, state.itemSockets?.[item.id])
                    : isOccupiedOffhand && equippedWeaponItem
                      ? [
                          { text: `Occupied by 2H Weapon (${equippedWeaponItem.name}).`, color: '#f6d37f' },
                          'Click to browse Off-Hands — equipping one will unequip your 2H weapon.',
                        ]
                      : ['Click to browse available gear for this slot.']),
                  ...(upgradeItem ? [{ text: `▲ Upgrade owned: ${upgradeItem.name}`, color: '#6ef0b4' }] : []),
                  ...(isSlotExcluded ? [{ text: '🔒 Slot locked in Auto-Slots (skipped by Auto-Equip)', color: '#f0b86c' }] : []),
                  ...(isEternalProtected ? [{ text: '🛡 Protected Eternal/Pinnacle (skipped unless replaced by Eternal/Pinnacle)', color: '#ffe484' }] : []),
                ]}
                footer="Click to choose equipment · Right-click to unequip."
              >
                <button
                  type="button"
                  className={`card paper-doll-slot ${item ? `rarity-${item.rarity}` : ''} ${item?.isPinnacle ? 'pinnacle-frame' : item?.isEternal ? 'eternal-frame' : item?.isShiny ? 'shiny-frame' : ''} ${tierKey ? `tier-${tierKey}` : ''}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 26px 8px 9px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    width: '100%',
                    outline: isPicking ? '2px solid var(--gold-bright)' : undefined,
                    ...(isOccupiedOffhand
                      ? {
                          opacity: 0.62,
                          borderStyle: 'dashed',
                          borderColor: 'rgba(246,211,127,0.45)',
                        }
                      : {}),
                  }}
                  onClick={() => {
                    setPickerSlot(isPicking ? null : key);
                  }}
                  onContextMenu={(e) => {
                    if (id) {
                      e.preventDefault();
                      unequipSlot(key, safeEditingIdx);
                    }
                  }}
                >
                  {item ? (
                    <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={30} />
                  ) : isOccupiedOffhand && equippedWeaponItem ? (
                    <div style={{ width: 30, height: 30, flexShrink: 0, opacity: 0.35, filter: 'grayscale(0.5)' }}>
                      <Sprite spriteKey={equippedWeaponItem.spriteKey} filter={equippedWeaponItem.spriteFilter} size={30} />
                    </div>
                  ) : (
                    <div style={{ width: 30, height: 30, borderRadius: 6, background: 'rgba(255,255,255,0.04)', flexShrink: 0 }} />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                      <span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        {label}
                        {isSlotExcluded && <Lock size={10} style={{ color: '#f0b86c' }} aria-label="Slot locked in Auto-Slots" />}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        {upgradeItem && <span className="upgrade-arrow-badge">▲</span>}
                        {key === 'weapon' && item?.kind === 'weapon' && !item.isSkillingGear && (
                          <span
                            className="badge"
                            style={{
                              fontSize: 9.5,
                              padding: '0px 4px',
                              color: item.twoHanded ? '#f6d37f' : '#94c5f8',
                              borderColor: item.twoHanded ? 'rgba(246,211,127,0.55)' : 'rgba(148,197,248,0.45)',
                            }}
                          >
                            {item.twoHanded ? '2H' : '1H'}
                          </span>
                        )}
                        {styleTag && (
                          <span className={`equip-tag-badge tag-${styleTag}`} style={{ fontSize: 10, padding: '0px 4px' }}>
                            {EQUIPMENT_TAG_META[styleTag].label}
                          </span>
                        )}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: item ? (item.isPinnacle ? '#ff9de8' : item.isEternal ? '#7cf6ff' : `var(--rarity-${item.rarity})`) : isOccupiedOffhand ? '#f6d37f' : 'var(--text-muted)' }}>
                      {item ? `${item.isPinnacle ? '❖ ' : item.isEternal ? '∞ ' : ''}${item.name}${ref > 0 ? ` +${ref}` : ''}` : isOccupiedOffhand ? 'Occupied by 2H' : '—'}
                    </div>
                  </div>
                </button>
              </ItemTooltipAnchor>
            );
          });
          })()}
        </div>

        {/* Dedicated 3-Slot Gathering Toolbelt */}
        <div style={{ marginTop: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 8 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
              Gathering Tools
            </span>
            <button
              type="button"
              className={`btn btn-sm ${(state.settings.syncToolsAcrossLoadouts ?? true) ? 'btn-emerald' : ''}`}
              style={{ fontSize: 11, padding: '2px 8px' }}
              onClick={() => updateSettings({ syncToolsAcrossLoadouts: !(state.settings.syncToolsAcrossLoadouts ?? true) })}
              title="When ON, equipping or unequipping a Pickaxe, Hatchet, or Rod updates all 5 Equipment Sets at once."
            >
              Sync Tools: {(state.settings.syncToolsAcrossLoadouts ?? true) ? 'ON' : 'OFF'}
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6 }}>
            {TOOL_SLOTS.map(({ key, label }) => {
              const id = loadout[key];
              const item = id ? ITEMS[id] : null;
              const ref = id ? state.itemRefinement[id] ?? 0 : 0;
              const tierKey = id ? getItemTierKey(id) : null;
              const isPicking = pickerSlot === key;
              const upgradeId = editingUpgrades.bySlot[key];
              const upgradeItem = upgradeId ? ITEMS[upgradeId] : null;
              const isSlotExcluded = (state.settings.autoEquipExcludedSlots ?? []).includes(key);
              return (
                <ItemTooltipAnchor
                  key={key}
                  iconCorner="top-right"
                  showIcon={Boolean(item)}
                  title={item ? `${item.name}${ref > 0 ? ` +${ref}` : ''}` : `${label} (Empty)`}
                  lines={[
                    ...(item ? buildItemTooltipLines(item, 1, ref, loadout, state.itemSockets?.[item.id]) : [`Click to equip a ${label}.`]),
                    ...(upgradeItem ? [{ text: `▲ Upgrade owned: ${upgradeItem.name}`, color: '#6ef0b4' }] : []),
                    ...(isSlotExcluded ? [{ text: '🔒 Slot locked in Auto-Slots (skipped by Equip Best & Auto-Equip)', color: '#f0b86c' }] : []),
                  ]}
                  footer="Click to choose tool · Right-click to unequip."
                >
                  <button
                    type="button"
                    className={`card paper-doll-slot ${item ? `rarity-${item.rarity}` : ''} ${item?.isPinnacle ? 'pinnacle-frame' : item?.isEternal ? 'eternal-frame' : item?.isShiny ? 'shiny-frame' : ''} ${tierKey ? `tier-${tierKey}` : ''}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '6px 26px 6px 8px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      width: '100%',
                      outline: isPicking ? '2px solid var(--gold-bright)' : undefined,
                    }}
                    onClick={() => {
                      setPickerSlot(isPicking ? null : key);
                    }}
                    onContextMenu={(e) => {
                      if (id) {
                        e.preventDefault();
                        unequipSlot(key, safeEditingIdx);
                      }
                    }}
                  >
                    {item ? (
                      <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={26} />
                    ) : (
                      <div style={{ width: 26, height: 26, borderRadius: 6, background: 'rgba(255,255,255,0.04)', flexShrink: 0 }} />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 3 }}>
                        <span style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          {label}
                          {isSlotExcluded && <Lock size={10} style={{ color: '#f0b86c' }} aria-label="Slot locked in Auto-Slots" />}
                        </span>
                        {upgradeItem && <span className="upgrade-arrow-badge">▲</span>}
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: item ? (item.isEternal ? '#7cf6ff' : `var(--rarity-${item.rarity})`) : 'var(--text-muted)' }}>
                        {item ? `${item.isEternal ? '∞ ' : ''}${item.name}` : '—'}
                      </div>
                    </div>
                  </button>
                </ItemTooltipAnchor>
              );
            })}
          </div>
        </div>

        {/* Inline Slot Picker */}
        {pickerSlot && (
          <div className="card" style={{ marginTop: 12, borderColor: 'var(--gold-bright)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
              <strong style={{ color: 'var(--gold-bright)', fontSize: 12.5 }}>
                Equip {SLOT_LABELS[pickerSlot]} ({pickerCandidates.length})
              </strong>
              <div style={{ display: 'flex', gap: 4 }}>
                {loadout[pickerSlot] && (
                  <button type="button" className="btn btn-sm btn-crimson" onClick={() => unequipSlot(pickerSlot, safeEditingIdx)}>
                    Unequip
                  </button>
                )}
                <button type="button" className="btn btn-sm" onClick={() => setPickerSlot(null)}>
                  <X size={12} />
                </button>
              </div>
            </div>
            {pickerSlot === 'offhand' && loadout.weapon && ITEMS[loadout.weapon]?.twoHanded && (
              <div
                style={{
                  marginTop: 6,
                  padding: '5px 8px',
                  borderRadius: 6,
                  border: '1px solid rgba(246,211,127,0.45)',
                  background: 'rgba(246,211,127,0.08)',
                  fontSize: 11.5,
                  color: '#f6d37f',
                }}
              >
                ⚠ Equipping an Off-Hand will unequip your 2H weapon ({ITEMS[loadout.weapon!]?.name}).
              </div>
            )}
            {!isToolSlot(pickerSlot) && pickerSlot !== 'potion' && editingMeta.fixedStyle !== null && (
              <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span className={`equip-tag-badge tag-${editingMeta.fixedStyle}`} style={{ fontSize: 11 }}>
                  {pickerMatchStyle ? `Filtering: ${editingMeta.label} + Hybrid` : `All Combat Gear Unlocked`}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {pickerMatchStyle
                    ? `(Uncheck Match ${editingMeta.label} Style below to view other styles)`
                    : `(Off-style armor incurs penalties · Set #4 holds skilling gear)`}
                </span>
              </div>
            )}
            {!isToolSlot(pickerSlot) && pickerSlot !== 'potion' && editingMeta.isSkillingSet && (
              <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span className="equip-tag-badge tag-hybrid" style={{ fontSize: 11 }}>
                  Showing Skilling &amp; Utility Gear Only
                </span>
              </div>
            )}
            {/* Persistent Slot Picker Filters (remembered in Settings!) */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 7, paddingTop: 6, borderTop: '1px solid var(--border-muted)', fontSize: 12, color: 'var(--text-dim)' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }} title="Hide normal gear if you already own its Emberforged or ∞ Eternal variant">
                <input
                  type="checkbox"
                  checked={pickerHideSupersededNormal}
                  onChange={(e) => updateSettings({ pickerHideSupersededNormal: e.target.checked })}
                />
                Hide Normal if ✨/∞ Owned
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }} title="Hide Emberforged gear if you already own its ∞ Eternal variant">
                <input
                  type="checkbox"
                  checked={pickerHideSupersededShiny}
                  onChange={(e) => updateSettings({ pickerHideSupersededShiny: e.target.checked })}
                />
                Hide ✨ if ∞ Owned
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }} title="Hide gear whose skill level requirement you haven't met yet">
                <input
                  type="checkbox"
                  checked={pickerHideUnusable}
                  onChange={(e) => updateSettings({ pickerHideUnusable: e.target.checked })}
                />
                Usable Only
              </label>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }} title="Show only wearable items that increase this loadout's power">
                <input
                  type="checkbox"
                  checked={pickerUpgradesOnly}
                  onChange={(e) => updateSettings({ pickerUpgradesOnly: e.target.checked })}
                />
                Upgrades Only
              </label>
              {editingMeta.fixedStyle !== null && !isToolSlot(pickerSlot) && pickerSlot !== 'potion' && (
                <label
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}
                  title={`Filter to ${editingMeta.label} + Hybrid gear only`}
                >
                  <input
                    type="checkbox"
                    checked={pickerMatchStyle}
                    onChange={(e) => updateSettings({ pickerMatchStyle: e.target.checked })}
                  />
                  Match {editingMeta.label} Style
                </label>
              )}
              <select
                className="sort-select"
                style={{ width: 'auto', minWidth: 82, fontSize: 12, padding: '2px 6px', marginLeft: 'auto' }}
                value={pickerSortMode}
                aria-label="Slot picker sort"
                onChange={(e) => updateSettings({ pickerSortMode: e.target.value as 'level' | 'power' | 'rarity' | 'upgrade' | 'style' })}
              >
                <option value="level">Sort: Level</option>
                <option value="style">Sort: Combat Style</option>
                <option value="power">Sort: Power</option>
                <option value="upgrade">Sort: Upgrade Gain</option>
                <option value="rarity">Sort: Rarity</option>
              </select>
            </div>
            {pickerCandidates.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '12px 4px', textAlign: 'center' }}>
                {pickerUpgradesOnly
                  ? 'No stronger wearable upgrades for this slot (uncheck Upgrades Only to view all items).'
                  : `No available ${pickerSlot} items in Vault or Inventory.`}
              </div>
            ) : (
              <div className="slot-picker-list">
                {pickerCandidates.map(([cid, qty]) => {
                  const it = ITEMS[cid];
                  if (!it) return null;
                  const ref = state.itemRefinement[cid] ?? 0;
                  const curEq = loadout[pickerSlot] ? ITEMS[loadout[pickerSlot]!] : null;
                  const curRef = loadout[pickerSlot] ? state.itemRefinement[loadout[pickerSlot]!] ?? 0 : 0;
                  const ok = reqMet(it);
                  const tierKey = getItemTierKey(cid);
                  const styleTag = getEquipmentStyleTag(it);
                  const sBadges = buildItemStatBadges(it, ref);
                  const mBadges = buildItemModifierBadges(it);
                  const cmp = buildStatComparison(it, ref, curEq, curRef);
                  const isVariantUpgrade = Boolean(
                    curEq && getBaseItemId(cid) === getBaseItemId(curEq.id) && getVariantRank(it) > getVariantRank(curEq),
                  );
                  const evalRes = pickerEvalMap.get(cid);
                  return (
                    <ItemTooltipAnchor
                      key={`pick-${cid}`}
                      iconCorner="top-right"
                      wrapperStyle={{ width: '100%' }}
                      title={`${it.isPinnacle ? '❖ ' : it.isEternal ? '∞ ' : it.isShiny ? '✨ ' : ''}${it.name}${ref > 0 ? ` +${ref}` : ''}`}
                      subtitle={`${it.rarity.toUpperCase()} · ×${qty}`}
                      accent={it.isEternal ? '#7cf6ff' : `var(--rarity-${it.rarity})`}
                      lines={[
                        ...buildItemTooltipLines(it, qty, ref, loadout, state.itemSockets?.[cid]),
                        ...buildItemComparisonLines(cid, state, safeEditingIdx),
                      ]}
                      footer="Right-click for Sell / Salvage / Lock menu"
                    >
                    <div
                      className={`slot-picker-item rarity-${it.rarity} ${tierKey ? `tier-${tierKey}` : ''} ${it.isPinnacle ? 'pinnacle-frame' : it.isEternal ? 'eternal-frame' : it.isShiny ? 'shiny-frame' : ''}`}
                      style={{ width: '100%', paddingRight: 26 }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setCtxMenu({
                          itemId: cid,
                          x: e.clientX,
                          y: e.clientY,
                          source: 'loadout_picker',
                          targetSetIdx: safeEditingIdx,
                          targetSlot: pickerSlot,
                        });
                      }}
                    >
                      <Sprite spriteKey={it.spriteKey} filter={it.spriteFilter} size={36} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 700, fontSize: 13, color: it.isPinnacle ? '#ff9de8' : it.isEternal ? '#7cf6ff' : `var(--rarity-${it.rarity})` }}>
                            {it.isPinnacle ? '❖ ' : it.isEternal ? '∞ ' : it.isShiny ? '✨ ' : ''}{it.name}{ref > 0 ? ` +${ref}` : ''}
                          </span>
                          {it.isPinnacle && (
                            <span className="badge-pinnacle" style={{ fontSize: 10 }}>❖ PINNACLE</span>
                          )}
                          {isVariantUpgrade ? (
                            <span className="badge badge-safe" style={{ fontSize: 10.5, padding: '1px 5px' }}>▲ Upgrade Variant</span>
                          ) : evalRes?.isUpgrade ? (
                            <span className="badge badge-safe" style={{ fontSize: 10.5, padding: '1px 5px' }}>
                              ▲ Upgrade{evalRes.pctGain !== null && evalRes.pctGain > 0 ? ` +${evalRes.pctGain}%` : ''}
                            </span>
                          ) : null}
                          {it.kind === 'weapon' && it.slot === 'weapon' && !it.isSkillingGear && (
                            <span
                              className="badge"
                              style={{
                                fontSize: 10,
                                padding: '0px 5px',
                                color: it.twoHanded ? '#f6d37f' : '#94c5f8',
                                borderColor: it.twoHanded ? 'rgba(246,211,127,0.55)' : 'rgba(148,197,248,0.45)',
                              }}
                            >
                              {it.twoHanded ? '2H' : '1H'}
                            </span>
                          )}
                          {styleTag && (
                            <span className={`equip-tag-badge tag-${styleTag}`}>
                              {EQUIPMENT_TAG_META[styleTag].label}
                            </span>
                          )}
                          <span className="tabular" style={{ fontSize: 12, color: 'var(--text-muted)' }}>×{qty}</span>
                          {it.levelReq && (
                            <span className={`badge ${ok ? 'badge-safe' : 'badge-lethal'}`} style={{ fontSize: 11, padding: '1px 5px' }}>
                              L{it.levelReq}
                            </span>
                          )}
                        </div>
                        <div className="item-stat-pills" style={{ marginTop: 3 }}>
                          {sBadges.slice(0, 4).map((b) => (
                            <span key={b} className="item-stat-pill tabular">{b}</span>
                          ))}
                          {mBadges.slice(0, 4).map((b) => (
                            <span key={b} className="item-stat-pill mod tabular">{b}</span>
                          ))}
                        </div>
                        {cmp.some((r) => r.delta !== null && r.delta !== 0) && (
                          <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 3, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {cmp.filter((r) => r.delta !== null && r.delta !== 0).slice(0, 4).map((r) => (
                              <span key={r.label} style={{ color: r.delta! > 0 ? 'var(--emerald)' : '#ff7c8a' }}>
                                {r.label} {r.delta! > 0 ? '+' : ''}{r.delta}{r.suffix ?? ''}
                              </span>
                            ))}
                          </div>
                        )}
                        {it.uniqueEffect && (
                          <div style={{ fontSize: 12, color: '#d4b8ff', marginTop: 2 }}>
                            ⚡ {it.uniqueEffect.name}: {it.uniqueEffect.description}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-gold"
                        disabled={!ok}
                        onClick={() => equipItem(cid, pickerSlot, safeEditingIdx)}
                        style={{ flexShrink: 0 }}
                      >
                        Equip
                      </button>
                    </div>
                    </ItemTooltipAnchor>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {(() => {
          const activeSets = (Object.entries(getEquippedSetCounts(loadout)) as Array<[ArmorSetId, number]>)
            .filter(([sid, cnt]) => cnt >= 2 && Boolean(ARMOR_SETS[sid]))
            .sort((a, b) => b[1] - a[1]);
          if (activeSets.length === 0) return null;
          return (
            <div className="card" style={{ marginTop: 12, borderColor: 'var(--border-gold)', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--gold-bright)' }}>Active Set Bonuses</div>
              {activeSets.map(([sid, cnt]) => {
                const def = ARMOR_SETS[sid];
                const tiers: Array<[number, string]> = [
                  [2, def.twoPieceLabel],
                  [3, def.threePieceLabel],
                  [4, def.fourPieceLabel],
                ];
                return (
                  <div key={sid} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <strong style={{ fontSize: 13, color: 'var(--text-main)' }}>{def.name}</strong>
                      <span className={`badge tabular ${cnt >= 4 ? 'badge-safe' : 'badge-gold'}`} style={{ fontSize: 11 }}>
                        [{cnt}/4]
                      </span>
                    </div>
                    {tiers.map(([req, label]) => {
                      const on = cnt >= req;
                      return (
                        <div key={req} style={{ fontSize: 12, color: on ? '#5ce09d' : 'var(--text-muted)', paddingLeft: 6 }}>
                          {on ? '✓' : '○'} {req}-pc: {label}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>

      {/* Right Panel: Traditional Drag-and-Drop Bank (Main + Custom Tabs + Sorting + Placeholders) */}
      <div className="panel" style={{ minWidth: 0, overflow: 'hidden' }}>
        {/* Header Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h3 style={{ margin: 0, color: 'var(--gold-bright)', fontSize: 18 }}>
              Bank ({totalItems}/{state.maxBankSlots})
            </h3>
            <Tooltip
              title={`Equipped Gear (${wornIds.length} unique item${wornIds.length === 1 ? '' : 's'})`}
              accent="var(--gold-bright)"
              lines={[
                'Items worn in Loadout Sets #1–#5 are hidden from Bank & Inventory while equipped and return automatically when unequipped.',
                'If you own 2+ copies, only spare unequipped copies appear here.',
                'Equipped copies are protected from Sell & Salvage, stay refinable in Forge, and remain shareable via the Slot Picker.',
                ...(wornIds.length > 0
                  ? [
                      '—',
                      ...wornIds.slice(0, 8).map((id) => `• ${ITEMS[id]?.name ?? id}`),
                      ...(wornIds.length > 8 ? [`…and ${wornIds.length - 8} more`] : []),
                    ]
                  : []),
              ]}
            >
              <span
                className="badge badge-gold tabular"
                style={{ fontSize: 11.5, cursor: 'help' }}
              >
                Worn ({wornIds.length})
              </span>
            </Tooltip>
            <button type="button" className="btn btn-sm" onClick={() => setView('forge')} title="Open Forge to refine gear up to +20 (+25 at R2, +30 at R10)">
              <Hammer size={12} /> Forge
            </button>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              value={sortMode}
              onChange={(e) => {
                const next = e.target.value as SortMode;
                setSortMode(next);
                sortBank(next, activeCustomTab?.id ?? null);
              }}
              className="sort-select"
              style={{ width: 'auto', minWidth: 104 }}
              aria-label="Bank sort order"
            >
              {(Object.keys(SORT_MODE_LABELS) as SortMode[]).map((m) => (
                <option key={m} value={m}>{SORT_MODE_LABELS[m]}</option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => sortBank(sortMode, activeCustomTab?.id ?? null)}
              title="Reorder items inside the active bank tab using the selected sort mode"
            >
              <ArrowUpDown size={12} /> Sort Tab
            </button>
            <button
              type="button"
              className={`btn btn-sm ${state.bankPlaceholdersEnabled ? 'btn-emerald' : ''}`}
              onClick={toggleBankPlaceholders}
              title="Leave a ghost placeholder slot when withdrawing the last copy of an item"
            >
              <Bookmark size={12} /> Placeholders: {state.bankPlaceholdersEnabled ? 'ON' : 'OFF'}
            </button>
            {placeholderCount > 0 && (
              <button type="button" className="btn btn-sm" onClick={clearAllBankPlaceholders} title="Clear all empty placeholders">
                Clear ({placeholderCount})
              </button>
            )}
            {autoOpenOwned && (
              <button
                type="button"
                className={`btn btn-sm ${state.autoOpenChestsEnabled ? 'btn-violet' : ''}`}
                onClick={toggleAutoOpenChests}
                title="Automatically open newly dropped chests (keeps monster chest loot in your Loot Box)"
              >
                <KeyRound size={12} /> Auto-Open: {state.autoOpenChestsEnabled ? 'ON' : 'OFF'}
              </button>
            )}
            <button
              type="button"
              className={`btn btn-sm ${autoRulesActive ? 'btn-violet' : ''}`}
              onClick={() => setShowAutoLootModal(true)}
              title="Configure automatic Sell & Salvage rules for loot drops and Bank items"
            >
              <SlidersHorizontal size={12} /> Auto-Rules{autoRulesActive ? ' ●' : ''}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-emerald"
              onClick={salvageAllUnlockedSpareGear}
              title="Salvage unlocked, unequipped Common–Epic spare gear into Ember Dust & Refinement Stones (never touches Emberforged, Unique, Eternal, Pinnacle, Skilling Gear, Lucky Relics, Tools, Bounty Gear, or Legendary/Mythic gear)"
            >
              <Recycle size={12} /> Salvage Spare
            </button>
            <button
              type="button"
              className="btn btn-sm btn-crimson"
              onClick={sellAllUnlockedTrash}
              title="Sell common unlocked spare gear & materials (never sells locked or ∞ Eternal items)"
            >
              <Trash2 size={12} /> Sell Trash
            </button>
          </div>
        </div>

        <div style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 8 }}>
          Click any gear slot to compare &amp; equip · Drag items onto <strong>+</strong> to make Auto-Tag tabs · Editing another Equipment Set never changes active combat until you click <strong>Use in Combat</strong>.
        </div>

        {/* Traditional Bank Tab Strip (Main + Player Tabs + Drag-to-Create "+") */}
        <div className="trad-tab-strip">
          {/* Tab 0: Main Vault */}
          <button
            type="button"
            className={`trad-bank-tab ${effectiveTabId === 'main' ? 'active' : ''} ${dropTargetTab === 'main' ? 'drag-over' : ''}`}
            onClick={() => {
              setQuery('');
              setActiveTabId('main');
              setShowTagPicker(false);
            }}
            onDragOver={(e) => {
              if (dragItemId) {
                e.preventDefault();
                setDropTargetTab('main');
              }
            }}
            onDragLeave={() => setDropTargetTab((cur) => (cur === 'main' ? null : cur))}
            onDrop={(e) => {
              e.preventDefault();
              setDropTargetTab(null);
              if (dragItemId) {
                assignItemToBankTab(dragItemId, null);
                setDragItemId(null);
              }
            }}
            title="Main Bank Tab · Drop any item here to return it to Main"
          >
            <Sprite spriteKey="sys_chest" size={22} />
            <span className="trad-tab-name">Main</span>
            <span className="trad-tab-count tabular">{mainTabCount}</span>
          </button>

          {/* Player-Created Tabs */}
          {bankTabs.map((tab) => {
            const tabIds = tabItemIdsMap[tab.id] ?? [];
            const tabIcon = getBankTabIcon(tab, tabIds);
            const tabTags = tab.rules ?? [];
            const isActive = effectiveTabId === tab.id;
            const isRenaming = renamingTabId === tab.id;
            return (
              <div
                key={tab.id}
                draggable={!isRenaming}
                onDragStart={() => setDragTabId(tab.id)}
                onDragEnd={() => {
                  setDragTabId(null);
                  setDropTargetTab(null);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropTargetTab(tab.id);
                }}
                onDragLeave={() => setDropTargetTab((cur) => (cur === tab.id ? null : cur))}
                onDrop={(e) => {
                  e.preventDefault();
                  setDropTargetTab(null);
                  if (dragItemId) {
                    assignItemToBankTab(dragItemId, tab.id);
                    setDragItemId(null);
                  } else if (dragTabId && dragTabId !== tab.id) {
                    reorderBankTabs(dragTabId, tab.id);
                    setDragTabId(null);
                  }
                }}
                className={`trad-bank-tab ${isActive ? 'active' : ''} ${dropTargetTab === tab.id ? 'drag-over' : ''}`}
                onClick={() => {
                  if (!isRenaming) {
                    setQuery('');
                    setActiveTabId(tab.id);
                  }
                }}
                onDoubleClick={() => {
                  setRenamingTabId(tab.id);
                  setRenameDraft(tab.name);
                }}
                title={`${tab.name} (${tabIds.length})${tabTags.length > 0 ? ` · Tags: ${tabTags.map((t) => ITEM_TAG_META[t].label).join(', ')}` : ''} · Drop items here · Drag tab to reorder · Double-click to rename`}
              >
                <Sprite
                  spriteKey={tabIcon.spriteKey}
                  filter={tabIcon.spriteFilter}
                  size={22}
                  style={tabIds.length === 0 && tabTags.length === 0 ? { opacity: 0.45 } : undefined}
                />
                {isRenaming ? (
                  <form
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      renameBankTab(tab.id, renameDraft);
                      setRenamingTabId(null);
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="text"
                      autoFocus
                      value={renameDraft}
                      maxLength={18}
                      onChange={(e) => setRenameDraft(e.target.value)}
                      onBlur={() => {
                        if (renameDraft.trim()) renameBankTab(tab.id, renameDraft);
                        setRenamingTabId(null);
                      }}
                      style={{ width: 78, padding: '1px 5px', fontSize: 13, borderRadius: 4, border: '1px solid var(--border-gold)', background: 'var(--bg-deep)', color: 'var(--text-main)' }}
                    />
                    <button type="submit" className="trad-tab-mini-btn" title="Save name">
                      <Check size={11} />
                    </button>
                  </form>
                ) : (
                  <>
                    <span className="trad-tab-name">{tab.name}</span>
                    {tabTags.length > 0 && (
                      <span className="trad-tab-tag-dots" title={`Auto-collect tags: ${tabTags.map((t) => ITEM_TAG_META[t].label).join(', ')}`}>
                        {tabTags.slice(0, 3).map((t) => (
                          <span key={t} className="trad-tab-tag-dot" style={{ background: ITEM_TAG_META[t].color }} />
                        ))}
                      </span>
                    )}
                    <span className="trad-tab-count tabular">{tabIds.length}</span>
                    {isActive && (
                      <button
                        type="button"
                        className="trad-tab-mini-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRenamingTabId(tab.id);
                          setRenameDraft(tab.name);
                        }}
                        title="Rename tab"
                      >
                        <Pencil size={10} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="trad-tab-mini-btn danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (activeTabId === tab.id) {
                          setActiveTabId('main');
                          setShowTagPicker(false);
                        }
                        deleteBankTab(tab.id);
                      }}
                      title={`Delete "${tab.name}" (items return to Main)`}
                    >
                      <X size={11} />
                    </button>
                  </>
                )}
              </div>
            );
          })}

          {/* "+" Create New Tab (Click OR drop an item onto "+" to create a tab with that item!) */}
          <button
            type="button"
            className={`trad-bank-tab trad-bank-add ${dropTargetTab === '__new__' ? 'drag-over' : ''}`}
            onClick={() => handleCreateTab()}
            onDragOver={(e) => {
              if (dragItemId) {
                e.preventDefault();
                setDropTargetTab('__new__');
              }
            }}
            onDragLeave={() => setDropTargetTab((cur) => (cur === '__new__' ? null : cur))}
            onDrop={(e) => {
              e.preventDefault();
              setDropTargetTab(null);
              if (dragItemId) {
                handleCreateTab(dragItemId);
                setDragItemId(null);
              }
            }}
            title="Click to add a new bank tab — or drop any item onto + to create a tab for it!"
          >
            <Plus size={15} />
          </button>
        </div>

        {/* Auto-Collect Tab Tags Bar (for any player-created tab) */}
        {activeCustomTab && (
          <>
            <div className="bank-tab-tags-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', flex: 1, minWidth: 0 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 700, color: 'var(--text-dim)' }}>
                  <Tag size={12} color="var(--gold)" /> Tab Tags:
                </span>
                {(activeCustomTab.rules ?? []).length === 0 ? (
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    None — add tags to auto-route matching items into &ldquo;{activeCustomTab.name}&rdquo;
                  </span>
                ) : (
                  (activeCustomTab.rules ?? []).map((rule) => (
                    <button
                      key={rule}
                      type="button"
                      className={`equip-tag-badge tag-${rule} bank-tab-tag-chip`}
                      onClick={() => toggleTagOnActiveTab(rule)}
                      title={`Click to remove ${ITEM_TAG_META[rule].label} tag from this tab`}
                    >
                      {ITEM_TAG_META[rule].label}
                      <X size={9} />
                    </button>
                  ))
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                {(activeCustomTab.rules ?? []).length > 1 && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setBankTabRules(activeCustomTab.id, [])}
                    title="Clear all auto-collect tags from this tab"
                  >
                    Clear Tags
                  </button>
                )}
                <button
                  type="button"
                  className={`btn btn-sm ${showTagPicker ? 'btn-gold' : ''}`}
                  onClick={() => setShowTagPicker((v) => !v)}
                >
                  <Tag size={11} /> {showTagPicker ? 'Done' : '+ Add Tags'}
                </button>
              </div>
            </div>

            {showTagPicker && (
              <div className="bank-tag-picker">
                <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                  Select tags to automatically route all matching items into <strong style={{ color: 'var(--gold-bright)' }}>{activeCustomTab.name}</strong> (you can still drag &amp; drop items manually anytime):
                </div>
                {(
                  [
                    { key: 'combat', label: 'Combat & Gear' },
                    { key: 'material', label: 'Materials' },
                    { key: 'consumable', label: 'Consumables' },
                    { key: 'special', label: 'Special' },
                  ] as const
                ).map((grp) => (
                  <div key={grp.key} className="bank-tag-group-row">
                    <span className="bank-tag-group-label">{grp.label}</span>
                    {BANK_TAB_RULES.filter((r) => r.group === grp.key).map((ruleDef) => {
                      const isOn = (activeCustomTab.rules ?? []).includes(ruleDef.id);
                      const count = bankTagCounts[ruleDef.id] ?? 0;
                      const otherTab = !isOn
                        ? bankTabs.find((t) => t.id !== activeCustomTab.id && (t.rules ?? []).includes(ruleDef.id))
                        : null;
                      return (
                        <button
                          key={ruleDef.id}
                          type="button"
                          className={`bank-tag-toggle ${isOn ? 'active' : ''}`}
                          onClick={() => toggleTagOnActiveTab(ruleDef.id)}
                          title={`${ruleDef.description}${otherTab ? ` (Also on "${otherTab.name}")` : ''}`}
                        >
                          <Sprite spriteKey={ruleDef.defaultSprite} size={14} />
                          <span>{ruleDef.label}</span>
                          <span className="tabular" style={{ fontSize: 12, opacity: 0.75 }}>({count})</span>
                          {otherTab && (
                            <span style={{ fontSize: 11, opacity: 0.65 }}>· {otherTab.name}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Search & Subtle Hint Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {query.trim()
              ? `Searching all tabs (${visibleEntries.length} match${visibleEntries.length === 1 ? '' : 'es'})`
              : 'Drag items onto any tab (or +) · Add tags to auto-collect · Drag items to reorder'}
          </span>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 9, top: 8, color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search item or tag (metals, melee, crafting...)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ padding: '5px 10px 5px 30px', borderRadius: 6, border: '1px solid var(--border-subtle)', background: 'var(--bg-deep)', color: 'var(--text-main)', fontSize: 13, width: 265 }}
            />
          </div>
        </div>

        {state.lastSaleUndo && Date.now() <= state.lastSaleUndo.expiresAt && (
          <div className="undo-sale-bar" style={{ marginBottom: 10 }}>
            <span>
              Sold <strong>{state.lastSaleUndo.qty}× {ITEMS[state.lastSaleUndo.itemId]?.name ?? state.lastSaleUndo.itemId}</strong> for <strong>{state.lastSaleUndo.gold.toLocaleString()}g</strong>
            </span>
            <button type="button" className="btn btn-sm btn-gold" onClick={undoLastSale}>
              Undo Sale (Buyback)
            </button>
          </div>
        )}

        {/* Traditional Bank Grid */}
        {visibleEntries.length === 0 ? (
          <div
            style={{ textAlign: 'center', color: 'var(--text-dim)', padding: 44, border: '1px dashed var(--border-subtle)', borderRadius: 10 }}
            onDragOver={(e) => {
              if (dragItemId && activeCustomTab) e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragItemId && activeCustomTab) {
                assignItemToBankTab(dragItemId, activeCustomTab.id);
                setDragItemId(null);
              }
            }}
          >
            {activeCustomTab
              ? `"${activeCustomTab.name}" is empty. Drag items onto this tab or click "+ Add Tags" above to auto-collect matching items.`
              : 'No items match.'}
          </div>
        ) : (
          <div className="bank-grid">
            {visibleEntries.map(([id, qty]) => {
              const item = ITEMS[id];
              const isPlaceholder = qty <= 0;
              const isSelected = selectedId === id;
              const isLocked = Boolean(state.lockedItems[id]);
              const tierKey = getItemTierKey(id);
              const primaryTag = getPrimaryItemTag(item);
              const matChip = getMaterialChipMeta(item);
              const ref = state.itemRefinement[id] ?? 0;
              const cannotWear = Boolean(item.slot && !reqMet(item));
              const tipLines = [
                ...buildItemTooltipLines(item, qty, ref, loadout, state.itemSockets?.[id]),
                ...(cannotWear && item.skillReq && item.levelReq
                  ? [{ text: `🔴 Cannot equip yet: Requires ${SKILLS[item.skillReq].name} Lv ${item.levelReq}`, color: '#ff7c8a' }]
                  : []),
                ...(isLocked && !isPlaceholder
                  ? [{ text: '🔒 Protected from Sell/Salvage (Alt+Click or Right-Click to unlock)', color: '#f2cc76' }]
                  : []),
                ...(!isPlaceholder && item.slot && item.kind !== 'potion'
                  ? buildItemComparisonLines(id, state, safeEditingIdx)
                  : []),
                ...(!isPlaceholder && item.kind === 'chest'
                  ? buildChestPreviewLines(id, state, mods)
                  : []),
              ];
              return (
                <ItemTooltipAnchor
                  key={id}
                  iconCorner="top-right"
                  showIcon={!isPlaceholder}
                  title={`${item.name}${ref > 0 ? ` +${ref}` : ''}${isPlaceholder ? ' (Placeholder)' : ''}`}
                  subtitle={`${item.rarity.toUpperCase()}${primaryTag ? ` · ${ITEM_TAG_META[primaryTag].label.toUpperCase()}` : ''} · ×${formatNumber(qty)}`}
                  lines={tipLines}
                  footer={
                    isPlaceholder
                      ? 'Placeholder slot · Click or right-click to clear · Drag onto a tab to move.'
                      : 'Right-click: Menu · Alt+Click: Lock/Unlock · Drag onto tab to organize'
                  }
                >
                  <button
                    type="button"
                    draggable
                    onDragStart={() => setDragItemId(id)}
                    onDragEnd={() => {
                      setDragItemId(null);
                      setDropTargetTab(null);
                    }}
                    onDragOver={(e) => {
                      if (dragItemId && dragItemId !== id && !query.trim()) {
                        e.preventDefault();
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragItemId && dragItemId !== id && !query.trim()) {
                        reorderBankItem(dragItemId, id, activeCustomTab?.id ?? null);
                        setDragItemId(null);
                      }
                    }}
                    className={`bank-slot rarity-${item.rarity} ${isSelected ? 'selected' : ''} ${isPlaceholder ? 'placeholder' : ''} ${item.isPinnacle ? 'pinnacle-frame' : item.isEternal ? 'eternal-frame' : item.isShiny ? 'shiny-frame' : ''} ${tierKey ? `tier-${tierKey}` : ''}`}
                    onClick={(e) => {
                      if (isPlaceholder) {
                        clearBankPlaceholder(id);
                      } else if (e.altKey) {
                        toggleLockItem(id);
                      } else {
                        setSelectedId(id);
                      }
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      if (isPlaceholder) {
                        clearBankPlaceholder(id);
                      } else {
                        setCtxMenu({ itemId: id, x: e.clientX, y: e.clientY, source: 'bank', targetSetIdx: safeEditingIdx });
                      }
                    }}
                  >
                    <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={40} />
                    <span className={`rarity-pip rarity-pip-${item.rarity}`} style={{ top: 2, right: 2, width: 6, height: 6 }} />
                    <span className="bank-slot-qty tabular" style={isPlaceholder ? { color: '#ff9aa6' } : undefined}>
                      {isPlaceholder ? '0' : formatNumber(qty)}
                    </span>
                    {matChip ? (
                      <span className={`mat-chip ${matChip.className}`}>{matChip.label}</span>
                    ) : primaryTag ? (
                      <span className={`slot-style-chip tag-${primaryTag}`}>
                        {ITEM_TAG_META[primaryTag].short}
                      </span>
                    ) : null}
                    {((isLocked && !isPlaceholder) || cannotWear || item.isShiny || item.isEternal || item.isPinnacle) && (
                      <span style={{ position: 'absolute', top: 3, right: 22, display: 'inline-flex', alignItems: 'center', gap: 2, pointerEvents: 'none' }}>
                        {item.isPinnacle && <span style={{ fontSize: 12, fontWeight: 900, color: '#ff9de8', lineHeight: 1 }} title="Pinnacle Ultra-Unique (keeps across Rebirth)">❖</span>}
                        {item.isEternal && !item.isPinnacle && <span className="eternal-corner-badge" title="Eternal (+40% stats, keeps across Rebirth)">∞</span>}
                        {item.isShiny && !item.isEternal && !item.isPinnacle && <Sparkles size={10} color="#ffe57f" />}
                        {cannotWear && !isPlaceholder && <Lock size={10} color="#f27c8b" />}
                        {isLocked && !isPlaceholder && <Lock size={11} color="var(--gold-bright)" />}
                      </span>
                    )}
                    {item.levelReq && (
                      <span style={{ position: 'absolute', top: 2, left: 4, fontSize: 11, fontWeight: 700, color: item.skillReq && state.skills[item.skillReq].level < item.levelReq ? '#ff7c8a' : 'var(--text-dim)' }}>
                        L{item.levelReq}
                      </span>
                    )}
                  </button>
                </ItemTooltipAnchor>
              );
            })}
          </div>
        )}

        {/* Selected Item Inspector & Forge */}
        {selectedItem && selectedQty > 0 && (
          <div className="card" style={{ marginTop: 14, borderColor: 'var(--border-gold)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
              <Sprite spriteKey={selectedItem.spriteKey} filter={selectedItem.spriteFilter} size={54} />
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 800, fontSize: 15, color: selectedItem.isPinnacle ? '#ff9de8' : selectedItem.isEternal ? '#7cf6ff' : `var(--rarity-${selectedItem.rarity})` }}>
                    {selectedItem.isPinnacle ? '❖ ' : selectedItem.isEternal ? '∞ ' : selectedItem.isShiny ? '✨ ' : ''}{selectedItem.name}{selectedRef > 0 ? ` +${selectedRef}` : ''}
                  </span>
                  {selectedItem.isPinnacle && (
                    <span className="badge-pinnacle">❖ PINNACLE · REBIRTH-SAFE</span>
                  )}
                  {getItemTags(selectedItem).map((tag) => (
                    <span key={tag} className={`equip-tag-badge tag-${tag}`}>
                      {ITEM_TAG_META[tag].label}
                    </span>
                  ))}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 2 }}>{selectedItem.description}</div>
                <div style={{ fontSize: 13, color: 'var(--gold)', marginTop: 3 }}>
                  Qty: <strong>{formatNumber(selectedQty)}</strong> · Value: {formatNumber(getItemSellValue(selectedItem))}g ea ({formatNumber(getItemSellValue(selectedItem) * selectedQty)}g stack)
                  {selectedItem.levelReq && selectedItem.skillReq && (
                    <span style={{ marginLeft: 8, color: reqMet(selectedItem) ? 'var(--emerald)' : '#ff7c8a' }}>
                      Req: {SKILLS[selectedItem.skillReq].name} Lv {selectedItem.levelReq}
                    </span>
                  )}
                </div>

                <div className="item-stat-pills">
                  {buildItemStatBadges(selectedItem, selectedRef).map((b) => (
                    <span key={b} className="item-stat-pill tabular">{b}</span>
                  ))}
                  {buildItemModifierBadges(selectedItem).map((b) => (
                    <span key={b} className="item-stat-pill mod tabular">{b}</span>
                  ))}
                  {selectedItem.healAmount && (
                    <span className="item-stat-pill mod tabular">Restores {selectedItem.healAmount} HP</span>
                  )}
                  {selectedItem.prayerRestore && (
                    <span className="item-stat-pill mod tabular">+{Math.ceil(selectedItem.prayerRestore * 1.3)} Bls (Auto: {Math.ceil(selectedItem.prayerRestore * 1.5 * 1.3)})</span>
                  )}
                </div>

                {selectedItem.setId && ARMOR_SETS[selectedItem.setId] && (() => {
                  const def = ARMOR_SETS[selectedItem.setId];
                  const worn = getEquippedSetCounts(loadout)[selectedItem.setId] ?? 0;
                  const tiers: Array<[number, string]> = [
                    [2, def.twoPieceLabel],
                    [3, def.threePieceLabel],
                    [4, def.fourPieceLabel],
                  ];
                  return (
                    <div style={{ fontSize: 12.5, marginTop: 5, display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <div style={{ color: 'var(--gold-bright)' }}>
                        <strong>Set: {def.name}</strong> <span className="tabular">[{worn}/4]</span>
                      </div>
                      {tiers.map(([req, label]) => {
                        const on = worn >= req;
                        return (
                          <div key={req} style={{ color: on ? '#5ce09d' : 'var(--text-dim)', paddingLeft: 8 }}>
                            {on ? '✓' : '○'} {req}-pc: {label}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
                {selectedItem.uniqueEffect && (
                  <div style={{ fontSize: 13, color: '#c4a4fa', marginTop: 3 }}>
                    ⚡ <strong>{selectedItem.uniqueEffect.name}:</strong> {selectedItem.uniqueEffect.description}
                  </div>
                )}
                {isSalvageableItem(selectedItem) && !selectedLocked && (
                  <div style={{ fontSize: 12, color: '#7ceab0', marginTop: 4 }}>
                    ♻ <strong>Salvage returns:</strong> {formatSalvagePreviewLines(selectedItem.id, salvageMastery, mods.salvageMatBonusPct, mods.salvageUpgradeChanceBonus).join(' · ')}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                {selectedItem.slot && (
                  <button type="button" className="btn btn-sm btn-gold" disabled={!reqMet(selectedItem)} onClick={() => equipItem(selectedItem.id, undefined, safeEditingIdx)}>
                    Equip to Set #{safeEditingIdx + 1}
                  </button>
                )}
                {selectedItem.kind === 'food' && (
                  <button type="button" className="btn btn-sm btn-emerald" onClick={() => equipFood(selectedItem.id)}>
                    Equip Food
                  </button>
                )}
                {selectedItem.isTreasureMap && selectedItem.treasureMapTier && (
                  <>
                    <button
                      type="button"
                      className="btn btn-sm btn-gold"
                      disabled={Boolean(state.activeTreasureTrail)}
                      onClick={() => startTreasureMap(selectedItem.treasureMapTier!)}
                      title={state.activeTreasureTrail ? 'Finish or abandon your active Treasure Trail first.' : 'Consume 1 map to start its 3-step Clue Trail.'}
                    >
                      🗺 Start Trail
                    </button>
                    {state.activeTreasureTrail && (
                      <button type="button" className="btn btn-sm btn-violet" onClick={() => setView('quests')}>
                        View Trail →
                      </button>
                    )}
                  </>
                )}
                {selectedItem.kind === 'chest' && (
                  <>
                    <button type="button" className="btn btn-sm btn-violet" onClick={() => openChest(selectedItem.id, 1, 'bank')}>Open 1</button>
                    <button type="button" className="btn btn-sm btn-gold" onClick={() => openChest(selectedItem.id, selectedQty, 'bank')}>Open All ({selectedQty})</button>
                  </>
                )}
                {selectedItem.slot && selectedItem.kind !== 'potion' && (
                  <button
                    type="button"
                    className="btn btn-sm btn-violet"
                    onClick={() => setView('forge')}
                    title="Refine & temper this item in Forge"
                  >
                    <Hammer size={12} /> Forge
                  </button>
                )}
                <button type="button" className="btn btn-sm" onClick={() => moveBankToInventory(selectedItem.id, selectedQty)}>
                  To Inv
                </button>
                <button type="button" className="btn btn-sm" onClick={() => toggleLockItem(selectedItem.id)}>
                  {selectedLocked ? <Unlock size={12} /> : <Lock size={12} />} {selectedLocked ? 'Unlock' : 'Lock'}
                </button>
                {!selectedLocked && isSalvageableItem(selectedItem) && (
                  <>
                    <button
                      type="button"
                      className="btn btn-sm btn-emerald"
                      onClick={() => salvageItem(selectedItem.id, 1, 'bank')}
                      title={`Salvage 1 into: ${formatSalvagePreviewLines(selectedItem.id, salvageMastery, mods.salvageMatBonusPct, mods.salvageUpgradeChanceBonus).join(', ')}`}
                    >
                      <Recycle size={12} /> Salvage 1
                    </button>
                    {selectedQty > 1 && (
                      <button
                        type="button"
                        className="btn btn-sm btn-emerald"
                        onClick={() => salvageItem(selectedItem.id, selectedQty, 'bank')}
                        title={`Salvage all ${selectedQty} copies into Ember Dust, Upgrade Stones & 40% Salvaging XP`}
                      >
                        Salvage All
                      </button>
                    )}
                  </>
                )}
                {!selectedLocked && (
                  <>
                    <button type="button" className="btn btn-sm btn-crimson" onClick={() => sellItem(selectedItem.id, 1)}>Sell 1</button>
                    <button type="button" className="btn btn-sm btn-crimson" onClick={() => sellItem(selectedItem.id, selectedQty)}>Sell All</button>
                  </>
                )}
                {(autoSellOwned || autoSalvageOwned) && !selectedItem.isEternal && !selectedItem.stats?.isSkillcape && !selectedItem.stats?.isMaxCape && (
                  <select
                    className="sort-select"
                    style={{ width: 'auto', minWidth: 112, fontSize: 13 }}
                    aria-label="Per-item auto-loot rule"
                    value={state.autoLootRules.itemOverrides?.[selectedItem.id] ?? ''}
                    onChange={(e) => {
                      const val = e.target.value as '' | AutoFilterMode;
                      setAutoLootItemOverride(selectedItem.id, val === '' ? null : val);
                    }}
                  >
                    <option value="">Rule: Default</option>
                    <option value="keep">Always Keep</option>
                    {autoSellOwned && <option value="sell">Auto-Sell</option>}
                    {autoSalvageOwned && isSalvageableItem(selectedItem) && <option value="salvage">Auto-Salvage</option>}
                  </select>
                )}
              </div>
            </div>

            {selectedItem.stats && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--border-muted)' }}>
                {buildStatComparison(selectedItem, selectedRef, equippedItemObj, equippedRef).map((r) => (
                  <span key={r.label} className="status-chip tabular" style={{ fontSize: 13 }}>
                    {r.label}: <strong>{r.val}{r.suffix ?? ''}</strong>
                    {r.delta !== null && r.delta !== 0 && (
                      <span style={{ color: r.delta > 0 ? 'var(--emerald)' : '#ff7c8a', marginLeft: 4 }}>
                        ({r.delta > 0 ? '+' : ''}{r.delta}{r.suffix ?? ''})
                      </span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <ItemContextMenu menu={ctxMenu} onClose={() => setCtxMenu(null)} />
    </div>
  );
};
