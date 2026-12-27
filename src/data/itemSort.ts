import type { ItemTag, Rarity, SortMode } from '../types/game';
import { getEquipmentStyleTag, getPrimaryItemTag, ITEMS } from './items';

const TAG_SORT_ORDER: Record<ItemTag, number> = {
  melee: 1,
  ranged: 2,
  magic: 3,
  hybrid: 4,
  accessories: 5,
  tools: 6,
  skilling: 6.5,
  metals: 7,
  crafting: 8,
  wood: 9,
  bones: 10,
  fish: 11,
  food: 12,
  seeds: 13,
  potions: 14,
  chests: 15,
  unique: 16,
  shiny: 17,
  eternal: 18,
};

const RARITY_RANK: Record<Rarity, number> = {
  mythic: 6,
  legendary: 5,
  epic: 4,
  rare: 3,
  uncommon: 2,
  common: 1,
};

const SLOT_ORDER: Record<string, number> = {
  weapon: 1,
  offhand: 2,
  helm: 3,
  body: 4,
  legs: 5,
  ring: 6,
  amulet: 7,
  cape: 8,
  tool: 9,
  potion: 10,
};

export const SORT_MODE_LABELS: Record<SortMode, string> = {
  rarity: 'Rarity',
  style: 'Tag / Style',
  levelReq: 'Req Lv ↓',
  levelReqAsc: 'Req Lv ↑',
  slot: 'Slot',
  value: 'Value',
  type: 'Type',
  qty: 'Qty',
  name: 'Name',
};

export function sortItemEntries(
  entries: Array<[string, number]>,
  mode: SortMode,
): Array<[string, number]> {
  return [...entries].sort((a, b) => {
    const ia = ITEMS[a[0]];
    const ib = ITEMS[b[0]];
    if (!ia && !ib) return 0;
    if (!ia) return 1;
    if (!ib) return -1;

    switch (mode) {
      case 'rarity': {
        const rd = RARITY_RANK[ib.rarity] - RARITY_RANK[ia.rarity];
        if (rd !== 0) return rd;
        const ed = Number(Boolean(ib.isEternal)) - Number(Boolean(ia.isEternal));
        if (ed !== 0) return ed;
        const sd = Number(Boolean(ib.isShiny)) - Number(Boolean(ia.isShiny));
        if (sd !== 0) return sd;
        const vd = ib.value - ia.value;
        if (vd !== 0) return vd;
        return ia.name.localeCompare(ib.name);
      }
      case 'style': {
        const ta = getPrimaryItemTag(ia);
        const tb = getPrimaryItemTag(ib);
        const oa = ta ? TAG_SORT_ORDER[ta] : 99;
        const ob = tb ? TAG_SORT_ORDER[tb] : 99;
        if (oa !== ob) return oa - ob;
        const saStyle = getEquipmentStyleTag(ia);
        const sbStyle = getEquipmentStyleTag(ib);
        if (saStyle && sbStyle) {
          const lb = ib.levelReq ?? 0;
          const la = ia.levelReq ?? 0;
          if (lb !== la) return lb - la;
          const sa = ia.slot ? SLOT_ORDER[ia.slot] ?? 50 : 99;
          const sb = ib.slot ? SLOT_ORDER[ib.slot] ?? 50 : 99;
          if (sa !== sb) return sa - sb;
          const rd = RARITY_RANK[ib.rarity] - RARITY_RANK[ia.rarity];
          if (rd !== 0) return rd;
          const ed = Number(Boolean(ib.isEternal)) - Number(Boolean(ia.isEternal));
          if (ed !== 0) return ed;
          const sd = Number(Boolean(ib.isShiny)) - Number(Boolean(ia.isShiny));
          if (sd !== 0) return sd;
        } else {
          const rd = RARITY_RANK[ib.rarity] - RARITY_RANK[ia.rarity];
          if (rd !== 0) return rd;
          const vd = ib.value - ia.value;
          if (vd !== 0) return vd;
        }
        return ia.name.localeCompare(ib.name);
      }
      case 'levelReq': {
        const la = ia.levelReq ?? 0;
        const lb = ib.levelReq ?? 0;
        if (lb !== la) return lb - la;
        const rd = RARITY_RANK[ib.rarity] - RARITY_RANK[ia.rarity];
        if (rd !== 0) return rd;
        return ia.name.localeCompare(ib.name);
      }
      case 'levelReqAsc': {
        const la = ia.levelReq ?? 0;
        const lb = ib.levelReq ?? 0;
        if (la !== lb) return la - lb;
        const rd = RARITY_RANK[ib.rarity] - RARITY_RANK[ia.rarity];
        if (rd !== 0) return rd;
        return ia.name.localeCompare(ib.name);
      }
      case 'slot': {
        const sa = ia.slot ? SLOT_ORDER[ia.slot] ?? 50 : 99;
        const sb = ib.slot ? SLOT_ORDER[ib.slot] ?? 50 : 99;
        if (sa !== sb) return sa - sb;
        const lb = ib.levelReq ?? 0;
        const la = ia.levelReq ?? 0;
        if (lb !== la) return lb - la;
        return ia.name.localeCompare(ib.name);
      }
      case 'value': {
        const vd = ib.value - ia.value;
        if (vd !== 0) return vd;
        return ia.name.localeCompare(ib.name);
      }
      case 'type': {
        const kd = ia.kind.localeCompare(ib.kind);
        if (kd !== 0) return kd;
        const rd = RARITY_RANK[ib.rarity] - RARITY_RANK[ia.rarity];
        if (rd !== 0) return rd;
        return ia.name.localeCompare(ib.name);
      }
      case 'qty': {
        const qd = b[1] - a[1];
        if (qd !== 0) return qd;
        return ia.name.localeCompare(ib.name);
      }
      case 'name':
      default:
        return ia.name.localeCompare(ib.name);
    }
  });
}

export function sortRecordByMode(
  record: Record<string, number>,
  mode: SortMode,
): Record<string, number> {
  const sorted = sortItemEntries(
    Object.entries(record).filter(([, q]) => q > 0),
    mode,
  );
  const next: Record<string, number> = {};
  for (const [k, v] of sorted) next[k] = v;
  return next;
}
