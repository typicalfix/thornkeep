import { ITEMS } from './items';
import { SKILLING_PIECE_IDS } from './luckyDropTable';
import { JEWELS_BY_ID } from './socketJewels';
import type {
  GameState,
  TavernBoardState,
  TavernBountyRewards,
  TavernBountyState,
  TavernRelicDraftCard,
  TavernTaskKind,
} from '../types/game';

export const MERCHANT_CYCLE_MS = 150 * 60 * 1000; // Every 2.5 hours
export const MERCHANT_VISIT_MS = 60 * 60 * 1000; // Stays 60 minutes

export interface MerchantWindow {
  cycleId: number;
  isOpen: boolean;
  msRemaining: number;
  msUntilNext: number;
  nextCycleId: number;
}

export interface MerchantDeal {
  id: string;
  slotIndex: number;
  kind: 'buy' | 'sell_buyback';
  title: string;
  subtitle: string;
  itemId: string;
  qty: number;
  goldCost?: number;
  threadCost?: number;
  goldPayout?: number;
  maxStock: number;
  tag: string;
  accent: string;
  ironmanBlocked?: boolean;
}

function seededRand(seed: number): () => number {
  let s = (Math.floor(seed) ^ 0x9e3779b9) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getMerchantWindow(now = Date.now()): MerchantWindow {
  const safeNow = Math.max(0, Math.floor(now));
  const cycleId = Math.floor(safeNow / MERCHANT_CYCLE_MS);
  const offset = safeNow % MERCHANT_CYCLE_MS;
  const isOpen = offset < MERCHANT_VISIT_MS;
  return {
    cycleId,
    isOpen,
    msRemaining: isOpen ? MERCHANT_VISIT_MS - offset : 0,
    msUntilNext: isOpen ? 0 : MERCHANT_CYCLE_MS - offset,
    nextCycleId: cycleId + 1,
  };
}

export function getMerchantRerollCount(state: Pick<GameState, 'merchantRerolls'>, cycleId: number): number {
  return Math.max(0, Math.floor(state.merchantRerolls?.[cycleId] ?? 0));
}

export function getMerchantRerollCost(rerollsThisWindow: number, rebirthCount = 0): number {
  return Math.floor((25_000 + Math.max(0, rebirthCount) * 20_000) * Math.pow(1.85, Math.max(0, rerollsThisWindow)));
}

export function getMerchantPurchaseKey(cycleId: number, dealId: string, rerollCount = 0): string {
  return rerollCount > 0 ? `${cycleId}:r${rerollCount}:${dealId}` : `${cycleId}:${dealId}`;
}

export function getMerchantDealPurchased(
  state: Pick<GameState, 'merchantPurchases'>,
  cycleId: number,
  dealId: string,
  rerollCount = 0,
): number {
  return state.merchantPurchases?.[getMerchantPurchaseKey(cycleId, dealId, rerollCount)] ?? 0;
}

const BUYBACK_KINDS = new Set(['resource', 'material', 'bone', 'ore', 'bar', 'log', 'herb', 'raw_fish', 'bones', 'hide']);

export function getMerchantDeals(
  state: Pick<GameState, 'skills' | 'bank' | 'inventory' | 'discoveredItems' | 'rebirthCount'>,
  cycleId: number,
  rerollCount = 0,
): MerchantDeal[] {
  const rng = seededRand(cycleId * 7919 + rerollCount * 104729 + 42);
  const deals: MerchantDeal[] = [];
  const farmLv = state.skills?.cultivating?.level ?? 1;
  const rebirth = state.rebirthCount ?? 0;

  // 1. Discounted Refinement Stones
  const stoneQty = rebirth >= 1 ? 15 : 10;
  const stonePrice = Math.round(stoneQty * 950);
  deals.push({
    id: 'deal_refine_stones',
    slotIndex: 0,
    kind: 'buy',
    title: `Refinement Stones (×${stoneQty})`,
    subtitle: 'Caravan discount — forge upgrades for less.',
    itemId: 'mat_refine_stone',
    qty: stoneQty,
    goldCost: stonePrice,
    maxStock: 2,
    tag: 'DISCOUNT',
    accent: '#7cf6ff',
    ironmanBlocked: false,
  });

  // 2. Rare Seeds Pack scaled to Farming level
  const seedPool =
    farmLv >= 70
      ? ['seed_spirit_star', 'seed_voidshade', 'seed_frostbloom']
      : farmLv >= 40
        ? ['seed_frostbloom', 'seed_sunpetal', 'seed_bloodroot']
        : ['seed_bloodroot', 'seed_moonleaf', 'seed_emberberry'];
  const validSeeds = seedPool.filter((id) => Boolean(ITEMS[id]));
  const pickedSeedId = validSeeds.length > 0 ? validSeeds[Math.floor(rng() * validSeeds.length)] : 'seed_turnip';
  const seedItem = ITEMS[pickedSeedId];
  const seedQty = 6;
  const seedPrice = Math.max(1200, Math.round((seedItem?.value ?? 180) * seedQty * 2.2));
  deals.push({
    id: 'deal_rare_seeds',
    slotIndex: 1,
    kind: 'buy',
    title: `${seedItem?.name ?? 'Rare Seeds'} (×${seedQty})`,
    subtitle: 'Hard-to-find seeds pulled straight from distant groves.',
    itemId: pickedSeedId,
    qty: seedQty,
    goldCost: seedPrice,
    maxStock: 2,
    tag: 'RARE SEEDS',
    accent: '#6ceaa3',
    ironmanBlocked: false,
  });

  // 3. Missing Skilling Outfit Piece (Ironman blocked!) — or Artisan Threads if all owned
  const ownedSet = new Set<string>([
    ...(state.discoveredItems ?? []),
    ...Object.entries(state.bank ?? {}).filter(([, q]) => q > 0).map(([id]) => id),
    ...Object.entries(state.inventory ?? {}).filter(([, q]) => q > 0).map(([id]) => id),
  ]);
  const missingOutfit = SKILLING_PIECE_IDS.filter((id) => !ownedSet.has(id) && Boolean(ITEMS[id]));
  if (missingOutfit.length > 0) {
    const pieceId = missingOutfit[Math.floor(rng() * missingOutfit.length)];
    const piece = ITEMS[pieceId];
    deals.push({
      id: `deal_outfit_${pieceId}`,
      slotIndex: 2,
      kind: 'buy',
      title: piece?.name ?? 'Skilling Outfit Piece',
      subtitle: 'Missing piece from your Collection Log!',
      itemId: pieceId,
      qty: 1,
      goldCost: 22000 + rebirth * 12000,
      threadCost: 2,
      maxStock: 1,
      tag: 'OUTFIT',
      accent: '#c29eff',
      ironmanBlocked: true,
    });
  } else {
    deals.push({
      id: 'deal_threads_bundle',
      slotIndex: 2,
      kind: 'buy',
      title: 'Artisan Threads (×4)',
      subtitle: 'You own every Skilling piece — trade for extra Threads!',
      itemId: 'mat_artisan_thread',
      qty: 4,
      goldCost: 28000,
      maxStock: 1,
      tag: 'BUNDLE',
      accent: '#c29eff',
      ironmanBlocked: true,
    });
  }

  // 4. Rotating Rare Supply Deal
  const supplyRoll = rng();
  if (supplyRoll < 0.34) {
    const eggId = rebirth >= 1 && rng() < 0.4 ? 'egg_astral' : rng() < 0.5 ? 'egg_ember' : 'egg_verdant';
    const eggItem = ITEMS[eggId];
    deals.push({
      id: `deal_egg_${eggId}`,
      slotIndex: 3,
      kind: 'buy',
      title: `${eggItem?.name ?? 'Mystery Egg'} (×1)`,
      subtitle: 'A warm Mystery Pet Egg smuggled by the caravan.',
      itemId: eggId,
      qty: 1,
      goldCost: eggId === 'egg_astral' ? 140000 : eggId === 'egg_ember' ? 45000 : 25000,
      maxStock: 1,
      tag: 'MYSTERY EGG',
      accent: '#f2cc76',
      ironmanBlocked: true,
    });
  } else if (supplyRoll < 0.68) {
    const qty = rebirth >= 1 ? 6 : 4;
    deals.push({
      id: 'deal_void_crystals',
      slotIndex: 3,
      kind: 'buy',
      title: `Void Crystals (×${qty})`,
      subtitle: 'Discounted Void Crystals for Forge & Awakening.',
      itemId: 'mat_void_crystal',
      qty,
      goldCost: qty * 6500,
      maxStock: 2,
      tag: 'SUPPLY',
      accent: '#b584ff',
      ironmanBlocked: false,
    });
  } else {
    const chestId = rebirth >= 1 ? 'chest_void' : 'chest_ashen';
    const chestItem = ITEMS[chestId];
    deals.push({
      id: `deal_chest_${chestId}`,
      slotIndex: 3,
      kind: 'buy',
      title: `${chestItem?.name ?? 'Warchest'} (×2)`,
      subtitle: 'Sealed warchests recovered from trade routes.',
      itemId: chestId,
      qty: 2,
      goldCost: chestId === 'chest_void' ? 85000 : 26000,
      maxStock: 1,
      tag: 'CACHE',
      accent: '#ffbe66',
      ironmanBlocked: true,
    });
  }

  // 5. Surplus Material Buyback at 2× Gold Value! (Open to Ironman!)
  const candidates: Array<{ id: string; qty: number; val: number }> = [];
  const combined: Record<string, number> = {};
  for (const [id, q] of Object.entries(state.bank ?? {})) {
    if (q > 0) combined[id] = (combined[id] ?? 0) + q;
  }
  for (const [id, q] of Object.entries(state.inventory ?? {})) {
    if (q > 0) combined[id] = (combined[id] ?? 0) + q;
  }
  for (const [id, qty] of Object.entries(combined)) {
    if (qty < 5) continue;
    const def = ITEMS[id];
    if (!def || def.value <= 0) continue;
    if (!BUYBACK_KINDS.has(def.kind)) continue;
    if (id === 'ess_ember_dust' || id === 'mat_refine_stone' || id === 'mat_void_crystal' || id === 'mat_artisan_thread') continue;
    candidates.push({ id, qty, val: def.value });
  }
  candidates.sort((a, b) => a.id.localeCompare(b.id));
  if (candidates.length > 0) {
    const chosen = candidates[Math.floor(rng() * candidates.length)];
    const def = ITEMS[chosen.id];
    const buyQty = Math.min(chosen.qty, Math.max(5, Math.min(250, Math.floor(chosen.qty * 0.25))));
    const payout = Math.max(def.value * 2 * buyQty, buyQty * 20);
    deals.push({
      id: `deal_buyback_${chosen.id}`,
      slotIndex: 4,
      kind: 'sell_buyback',
      title: `Sell ${def.name} (×${buyQty})`,
      subtitle: 'Merchant pays DOUBLE (2×) normal Gold value!',
      itemId: chosen.id,
      qty: buyQty,
      goldPayout: payout,
      maxStock: 1,
      tag: '2× BUYBACK',
      accent: '#5ef0a2',
      ironmanBlocked: false,
    });
  } else {
    // Fallback if brand-new player has no surplus materials yet
    deals.push({
      id: 'deal_starter_dust',
      slotIndex: 4,
      kind: 'buy',
      title: 'Ember Dust Pouch (×250)',
      subtitle: 'Warm Mystery Eggs or unlock Combat Style Perks.',
      itemId: 'ess_ember_dust',
      qty: 250,
      goldCost: 8500,
      maxStock: 1,
      tag: 'SUPPLY',
      accent: '#ff944d',
      ironmanBlocked: false,
    });
  }

  return deals;
}

// ============ TAVERN NOTICE BOARD (Daily & Weekly Bounties — Offline Clock!) ============
export function getDayKey(now = Date.now()): string {
  const d = new Date(now);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

export function getWeekKey(now = Date.now()): string {
  const d = new Date(now);
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNum).padStart(2, '0')}`;
}

export function getMsUntilNextUtcDay(now = Date.now()): number {
  const d = new Date(now);
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0);
  return Math.max(0, next - now);
}

export function getMsUntilNextUtcWeek(now = Date.now()): number {
  const d = new Date(now);
  const day = d.getUTCDay() || 7; // Mon=1..Sun=7
  const daysUntilMon = 8 - day;
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + daysUntilMon, 0, 0, 0);
  return Math.max(0, next - now);
}

interface BountyTemplate {
  kind: TavernTaskKind;
  label: (t: number) => string;
  dailyRange: [number, number];
  weeklyRange: [number, number];
  dailyReward: (scale: number, r: number) => TavernBountyRewards;
  weeklyReward: (scale: number, r: number) => TavernBountyRewards;
}

const BOUNTY_TEMPLATES: BountyTemplate[] = [
  {
    kind: 'kill',
    label: (t) => `Defeat ${t} Combat Foes`,
    dailyRange: [40, 85],
    weeklyRange: [1120, 2080],
    dailyReward: (s, r) => ({ gold: Math.round(3600 * s), bountyMarks: Math.round(68 * s), itemId: r >= 1 ? 'chest_void' : 'chest_ashen', itemQty: 1 }),
    weeklyReward: (s, r) => ({ gold: Math.round(18200 * s), seals: r >= 1 ? 5 : 3, threads: 3, itemId: 'chest_void', itemQty: 3 }),
  },
  {
    kind: 'elite',
    label: (t) => `Hunt ${t} Wanted Elite Mini-Boss${t === 1 ? '' : 'es'}`,
    dailyRange: [2, 3],
    weeklyRange: [32, 56],
    dailyReward: (s) => ({ gold: Math.round(4900 * s), bountyMarks: Math.round(113 * s), seals: 1, itemId: 'chest_ashen', itemQty: 1 }),
    weeklyReward: (s, r) => ({ gold: Math.round(22800 * s), seals: r >= 1 ? 6 : 5, threads: 3, itemId: 'egg_ember', itemQty: 2 }),
  },
  {
    kind: 'dungeon_floor',
    label: (t) => `Clear ${t} Endless Dungeon Floors`,
    dailyRange: [10, 20],
    weeklyRange: [220, 380],
    dailyReward: (s, r) => ({ gold: Math.round(4200 * s), seals: 1, itemId: r >= 1 ? 'chest_void' : 'chest_ashen', itemQty: 1 }),
    weeklyReward: (s, r) => ({ gold: Math.round(20800 * s), seals: r >= 1 ? 6 : 5, itemId: 'chest_void', itemQty: 3, threads: 3 }),
  },
  {
    kind: 'boss',
    label: (t) => `Slay ${t} World Boss${t === 1 ? '' : 'es'}`,
    dailyRange: [2, 4],
    weeklyRange: [48, 80],
    dailyReward: (s) => ({ gold: Math.round(5200 * s), seals: 2, emberDust: 200 }),
    weeklyReward: (s, r) => ({ gold: Math.round(26000 * s), seals: r >= 1 ? 8 : 6, itemId: 'egg_astral', itemQty: 2 }),
  },
  {
    kind: 'gather',
    label: (t) => `Complete ${t} Gathering Actions`,
    dailyRange: [35, 70],
    weeklyRange: [880, 1680],
    dailyReward: (s) => ({ gold: Math.round(2900 * s), threads: 1, itemId: 'egg_verdant', itemQty: 1 }),
    weeklyReward: (s) => ({ gold: Math.round(15600 * s), threads: 5, seals: 3, itemId: 'chest_ashen', itemQty: 3 }),
  },
  {
    kind: 'masterwork',
    label: (t) => `Craft ${t} Masterwork Items`,
    dailyRange: [8, 16],
    weeklyRange: [180, 320],
    dailyReward: (s) => ({ gold: Math.round(3900 * s), emberDust: 300, threads: 1 }),
    weeklyReward: (s) => ({ gold: Math.round(19500 * s), emberDust: 1800, threads: 5, seals: 3 }),
  },
  {
    kind: 'salvage',
    label: (t) => `Salvage ${t} Items`,
    dailyRange: [10, 20],
    weeklyRange: [240, 440],
    dailyReward: (s) => ({ gold: Math.round(2700 * s), emberDust: 250, itemId: 'mat_refine_stone', itemQty: 3 }),
    weeklyReward: (s) => ({ gold: Math.round(14300 * s), emberDust: 1500, itemId: 'mat_refine_stone', itemQty: 15, seals: 3 }),
  },
  {
    kind: 'chest',
    label: (t) => `Open ${t} Treasure Chests`,
    dailyRange: [4, 8],
    weeklyRange: [80, 140],
    dailyReward: (s) => ({ gold: Math.round(3400 * s), bountyMarks: Math.round(75 * s), threads: 1 }),
    weeklyReward: (s, r) => ({ gold: Math.round(16900 * s), seals: r >= 1 ? 6 : 5, threads: 5, itemId: 'chest_void', itemQty: 3 }),
  },
];

export const WEEKLY_BONUS_REWARD: TavernBountyRewards = {
  seals: 6,
  threads: 5,
  emberDust: 900,
  itemId: 'chest_void',
  itemQty: 3,
};

function pickBounties(
  cadence: 'daily' | 'weekly',
  key: string,
  count: number,
  state: Pick<GameState, 'rebirthCount' | 'metaTotalLevel' | 'skills'>,
): TavernBountyState[] {
  const rng = seededRand(hashString(`${cadence}:${key}`));
  const r = state.rebirthCount ?? 0;
  const totalLv = state.metaTotalLevel ?? Object.values(state.skills ?? {}).reduce((a, b) => a + (b?.level ?? 1), 0);
  const scale = Math.max(1, 1 + r * 0.75 + Math.floor(totalLv / 600) * 0.25);

  const pool = [...BOUNTY_TEMPLATES];
  const chosen: TavernBountyState[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.floor(rng() * pool.length) % pool.length;
    const tpl = pool.splice(idx, 1)[0];
    const [minT, maxT] = cadence === 'daily' ? tpl.dailyRange : tpl.weeklyRange;
    const target = Math.max(minT, Math.round(minT + rng() * (maxT - minT)));
    chosen.push({
      id: `${cadence}_${key}_${tpl.kind}`,
      cadence,
      kind: tpl.kind,
      title: tpl.label(target),
      target,
      progress: 0,
      claimed: false,
      rewards: cadence === 'daily' ? tpl.dailyReward(scale, r) : tpl.weeklyReward(scale, r),
    });
  }
  return chosen;
}

export function createTavernBoard(
  state: Pick<GameState, 'rebirthCount' | 'metaTotalLevel' | 'skills'>,
  now = Date.now(),
): TavernBoardState {
  const dayKey = getDayKey(now);
  const weekKey = getWeekKey(now);
  return {
    dayKey,
    weekKey,
    dailies: pickBounties('daily', dayKey, 3, state),
    weeklies: pickBounties('weekly', weekKey, 2, state),
    weeklyBonusClaimed: false,
  };
}

export function ensureFreshTavernBoard(state: GameState, now = Date.now()): boolean {
  const dayKey = getDayKey(now);
  const weekKey = getWeekKey(now);
  if (!state.tavernBoard) {
    state.tavernBoard = createTavernBoard(state, now);
    return true;
  }
  let changed = false;
  if (state.tavernBoard.dayKey !== dayKey || !Array.isArray(state.tavernBoard.dailies) || state.tavernBoard.dailies.length === 0) {
    state.tavernBoard.dayKey = dayKey;
    state.tavernBoard.dailies = pickBounties('daily', dayKey, 3, state);
    changed = true;
  }
  if (state.tavernBoard.weekKey !== weekKey || !Array.isArray(state.tavernBoard.weeklies) || state.tavernBoard.weeklies.length === 0) {
    state.tavernBoard.weekKey = weekKey;
    state.tavernBoard.weeklies = pickBounties('weekly', weekKey, 2, state);
    state.tavernBoard.weeklyBonusClaimed = false;
    changed = true;
  }
  return changed;
}

export function recordTavernProgress(state: GameState, kind: TavernTaskKind, amount = 1, now = Date.now()): void {
  if (amount <= 0) return;
  ensureFreshTavernBoard(state, now);
  const board = state.tavernBoard!;
  for (const b of board.dailies) {
    if (b.kind === kind && !b.claimed && b.progress < b.target) {
      b.progress = Math.min(b.target, b.progress + amount);
    }
  }
  for (const b of board.weeklies) {
    if (b.kind === kind && !b.claimed && b.progress < b.target) {
      b.progress = Math.min(b.target, b.progress + amount);
    }
  }
}

export function countClaimableTavernBounties(state: Pick<GameState, 'tavernBoard'>): number {
  const b = state.tavernBoard;
  if (!b) return 0;
  let count = 0;
  for (const x of b.dailies) if (!x.claimed && x.progress >= x.target) count += 1;
  for (const x of b.weeklies) if (!x.claimed && x.progress >= x.target) count += 1;
  if (!b.weeklyBonusClaimed && b.weeklies.length > 0 && b.weeklies.every((x) => x.claimed)) count += 1;
  return count;
}

// ============ TAVERN RELIC DRAFT (Cozy 3-Card Mystery Draw per Caravan Cycle) ============
export function getTavernRelicDraftCost(state: Pick<GameState, 'rebirthCount'>): { gold: number; marks: number } {
  const r = Math.max(0, state.rebirthCount ?? 0);
  return { gold: 1500 + r * 2500, marks: 25 };
}

export function isTavernRelicDraftAvailable(
  state: Pick<GameState, 'tavernRelicDraft'>,
  now = Date.now(),
): boolean {
  const cycleId = getMerchantWindow(now).cycleId;
  return !(
    state.tavernRelicDraft &&
    state.tavernRelicDraft.cycleId === cycleId &&
    state.tavernRelicDraft.pickedIndex !== null
  );
}

export function generateTavernRelicDraftCards(
  cycleId: number,
  rebirthCount = 0,
  metaTotalLevel = 0,
): TavernRelicDraftCard[] {
  const rng = seededRand(cycleId * 13337 + 911);
  const r = Math.max(0, rebirthCount);

  const solidPool: TavernRelicDraftCard[] = (() => {
    const treatId = r >= 1 ? 'treat_feast' : 'treat_herb';
    const treatQty = r >= 1 ? 3 : 4;
    const shardId = r >= 1 ? 'shard_ember' : 'shard_verdant';
    const shardQty = r >= 1 ? 4 : 5;
    return [
      {
        id: 'draft_solid_treats',
        tier: 'solid',
        title: "Hearthkeeper's Satchel",
        subtitle: 'Pet treats & forging stones.',
        spriteKey: ITEMS[treatId]?.spriteKey ?? 'sys_chest',
        items: [
          { itemId: treatId, qty: treatQty },
          { itemId: 'mat_refine_stone', qty: 2 },
        ],
      },
      {
        id: 'draft_solid_shards',
        tier: 'solid',
        title: 'Warm Egg Parcel',
        subtitle: 'Egg shards & a Surge boost.',
        spriteKey: ITEMS[shardId]?.spriteKey ?? 'sys_chest',
        items: [{ itemId: shardId, qty: shardQty }],
        surgeCharge: 25,
      },
      {
        id: 'draft_solid_forge',
        tier: 'solid',
        title: 'Smithy Supply Crate',
        subtitle: 'Refinement stones & Ember Dust.',
        spriteKey: ITEMS.mat_refine_stone?.spriteKey ?? 'sys_chest',
        items: [
          { itemId: 'mat_refine_stone', qty: 4 },
          { itemId: 'ess_ember_dust', qty: 120 },
        ],
      },
    ];
  })();

  const rarePool: TavernRelicDraftCard[] = (() => {
    const mapId = r >= 1 || metaTotalLevel >= 300 ? 'map_gilded' : 'map_weathered';
    const jewelBase = ['jewel_ruby', 'jewel_emerald', 'jewel_aegis'][Math.floor(rng() * 3)];
    const jewelId = `${jewelBase}${r >= 1 ? '_2' : '_1'}`;
    const jewelDef = JEWELS_BY_ID[jewelId];
    const shardId = r >= 1 ? 'shard_astral' : 'shard_ember';
    const shardQty = r >= 1 ? 4 : 6;
    return [
      {
        id: 'draft_rare_map',
        tier: 'rare',
        title: 'Cartographer’s Scroll',
        subtitle: 'A treasure trail & Bounty Marks.',
        spriteKey: ITEMS[mapId]?.spriteKey ?? 'sys_chest',
        items: [{ itemId: mapId, qty: 1 }],
        bountyMarks: 35,
      },
      {
        id: `draft_rare_${jewelId}`,
        tier: 'rare',
        title: jewelDef?.name ?? 'Cut Socket Jewel',
        subtitle: 'Socketable gem & refinement stones.',
        spriteKey: jewelDef?.spriteKey ?? 'item_gem',
        spriteFilter: jewelDef?.spriteFilter,
        jewelId,
        jewelQty: 1,
        items: [{ itemId: 'mat_refine_stone', qty: 3 }],
      },
      {
        id: 'draft_rare_beast',
        tier: 'rare',
        title: 'Tamer’s Bounty',
        subtitle: 'Rare egg shards & feast treats.',
        spriteKey: ITEMS[shardId]?.spriteKey ?? 'sys_chest',
        items: [
          { itemId: shardId, qty: shardQty },
          { itemId: 'treat_feast', qty: 3 },
        ],
      },
    ];
  })();

  const jackpotPool: TavernRelicDraftCard[] = (() => {
    const chestId = r >= 1 ? 'chest_void' : 'chest_ashen';
    const chestQty = r >= 1 ? 1 : 2;
    const voidJewelId = r >= 1 ? 'jewel_void_2' : 'jewel_void_1';
    const mapId = r >= 1 ? 'map_abyssal' : 'map_gilded';
    const shardId = r >= 1 ? 'shard_astral' : 'shard_ember';
    const shardQty = r >= 1 ? 6 : 10;
    return [
      {
        id: 'draft_jackpot_cache',
        tier: 'jackpot',
        title: 'Caravan Strongbox',
        subtitle: 'Warchest & Sovereign Jewel!',
        spriteKey: ITEMS[chestId]?.spriteKey ?? 'sys_chest',
        items: [{ itemId: chestId, qty: chestQty }],
        jewelId: voidJewelId,
        jewelQty: 1,
      },
      {
        id: 'draft_jackpot_map',
        tier: 'jackpot',
        title: 'Grand Horizon Map',
        subtitle: 'High-tier map, astral treats & Marks.',
        spriteKey: ITEMS[mapId]?.spriteKey ?? 'sys_chest',
        items: [
          { itemId: mapId, qty: 1 },
          { itemId: 'treat_astral', qty: 2 },
        ],
        bountyMarks: 60,
      },
      {
        id: 'draft_jackpot_vault',
        tier: 'jackpot',
        title: 'Astral Relic Vault',
        subtitle: 'Shards, Void Crystals & bonus Gold.',
        spriteKey: ITEMS.mat_void_crystal?.spriteKey ?? 'sys_chest',
        items: [
          { itemId: shardId, qty: shardQty },
          { itemId: 'mat_void_crystal', qty: 2 },
        ],
        gold: 5000 + r * 8000,
      },
    ];
  })();

  const deck: TavernRelicDraftCard[] = [
    solidPool[Math.floor(rng() * solidPool.length)],
    rarePool[Math.floor(rng() * rarePool.length)],
    jackpotPool[Math.floor(rng() * jackpotPool.length)],
  ];

  // Deterministic Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
