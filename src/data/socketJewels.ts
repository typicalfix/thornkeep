import type { GameState, ItemDef, ModifierBundle, Rarity } from '../types/game';

export type JewelFamily = 'crimson' | 'verdant' | 'aegis' | 'sovereign';
export type JewelTier = 1 | 2 | 3;

export interface SocketJewelDef {
  id: string;
  name: string;
  family: JewelFamily;
  tier: JewelTier;
  rarity: Rarity;
  color: string;
  spriteKey: string;
  spriteFilter?: string;
  summary: string;
  modifiers: ModifierBundle;
  craftCost: {
    gold: number;
    materials: Array<{ itemId: string; qty: number }>;
  };
}

export const SOCKET_JEWELS: SocketJewelDef[] = [
  // Crimson (Offense / Crit)
  {
    id: 'jewel_ruby_1',
    name: 'Flawed Crimson Jewel',
    family: 'crimson',
    tier: 1,
    rarity: 'uncommon',
    color: '#ff7a8a',
    spriteKey: 'item_gem',
    spriteFilter: 'hue-rotate(-55deg) saturate(1.9) brightness(1.05)',
    summary: '+3% All DMG · +1.5% Crit',
    modifiers: { damagePct: 3, critChancePct: 1.5 },
    craftCost: { gold: 1200, materials: [{ itemId: 'mat_ruby', qty: 2 }, { itemId: 'mat_refine_stone', qty: 1 }] },
  },
  {
    id: 'jewel_ruby_2',
    name: 'Cut Crimson Jewel',
    family: 'crimson',
    tier: 2,
    rarity: 'epic',
    color: '#ff5268',
    spriteKey: 'item_gem',
    spriteFilter: 'hue-rotate(-60deg) saturate(2.3) brightness(1.12)',
    summary: '+5% All DMG · +2.5% Crit · +6% Crit DMG',
    modifiers: { damagePct: 5, critChancePct: 2.5, critDamagePct: 6 },
    craftCost: { gold: 8500, materials: [{ itemId: 'mat_ruby', qty: 5 }, { itemId: 'mat_refine_stone', qty: 4 }] },
  },
  {
    id: 'jewel_ruby_3',
    name: 'Radiant Crimson Jewel',
    family: 'crimson',
    tier: 3,
    rarity: 'mythic',
    color: '#ff3858',
    spriteKey: 'item_gem',
    spriteFilter: 'hue-rotate(-62deg) saturate(2.8) brightness(1.25)',
    summary: '+8% All DMG · +4% Crit · +12% Crit DMG',
    modifiers: { damagePct: 8, critChancePct: 4, critDamagePct: 12 },
    craftCost: { gold: 38000, materials: [{ itemId: 'mat_ruby', qty: 10 }, { itemId: 'mat_void_crystal', qty: 3 }] },
  },

  // Verdant (Tempo / Precision / Leech)
  {
    id: 'jewel_emerald_1',
    name: 'Flawed Verdant Jewel',
    family: 'verdant',
    tier: 1,
    rarity: 'uncommon',
    color: '#6ef0b4',
    spriteKey: 'item_gem',
    spriteFilter: 'saturate(1.2) brightness(1.05)',
    summary: '+3% Atk Speed · +4% Accuracy',
    modifiers: { attackSpeedPct: 3, accuracyPct: 4 },
    craftCost: { gold: 1200, materials: [{ itemId: 'mat_emerald', qty: 2 }, { itemId: 'mat_refine_stone', qty: 1 }] },
  },
  {
    id: 'jewel_emerald_2',
    name: 'Cut Verdant Jewel',
    family: 'verdant',
    tier: 2,
    rarity: 'epic',
    color: '#34d399',
    spriteKey: 'item_gem',
    spriteFilter: 'saturate(1.55) brightness(1.12)',
    summary: '+5% Atk Speed · +7% Accuracy · +1.5% Lifesteal',
    modifiers: { attackSpeedPct: 5, accuracyPct: 7, lifestealPct: 1.5 },
    craftCost: { gold: 8500, materials: [{ itemId: 'mat_emerald', qty: 5 }, { itemId: 'mat_refine_stone', qty: 4 }] },
  },
  {
    id: 'jewel_emerald_3',
    name: 'Radiant Verdant Jewel',
    family: 'verdant',
    tier: 3,
    rarity: 'mythic',
    color: '#10e890',
    spriteKey: 'item_gem',
    spriteFilter: 'saturate(2.0) brightness(1.24)',
    summary: '+8% Atk Speed · +11% Accuracy · +2.5% Lifesteal',
    modifiers: { attackSpeedPct: 8, accuracyPct: 11, lifestealPct: 2.5 },
    craftCost: { gold: 38000, materials: [{ itemId: 'mat_emerald', qty: 10 }, { itemId: 'mat_void_crystal', qty: 3 }] },
  },

  // Aegis (Survivability / DR / HP)
  {
    id: 'jewel_aegis_1',
    name: 'Flawed Aegis Jewel',
    family: 'aegis',
    tier: 1,
    rarity: 'uncommon',
    color: '#7dd3fc',
    spriteKey: 'item_gem',
    spriteFilter: 'hue-rotate(60deg) saturate(1.4) brightness(1.08)',
    summary: '+4% Max HP · +1% DR',
    modifiers: { maxHpPct: 4, damageReductionPct: 1 },
    craftCost: { gold: 1200, materials: [{ itemId: 'mat_emerald', qty: 2 }, { itemId: 'mat_refine_stone', qty: 2 }] },
  },
  {
    id: 'jewel_aegis_2',
    name: 'Cut Aegis Jewel',
    family: 'aegis',
    tier: 2,
    rarity: 'epic',
    color: '#38bdf8',
    spriteKey: 'item_gem',
    spriteFilter: 'hue-rotate(65deg) saturate(1.9) brightness(1.14)',
    summary: '+7% Max HP · +2% DR · +5% Evasion',
    modifiers: { maxHpPct: 7, damageReductionPct: 2, evasionPct: 5 },
    craftCost: { gold: 8500, materials: [{ itemId: 'mat_emerald', qty: 4 }, { itemId: 'mat_refine_stone', qty: 5 }] },
  },
  {
    id: 'jewel_aegis_3',
    name: 'Radiant Aegis Jewel',
    family: 'aegis',
    tier: 3,
    rarity: 'mythic',
    color: '#67e8f9',
    spriteKey: 'item_gem',
    spriteFilter: 'hue-rotate(70deg) saturate(2.3) brightness(1.26)',
    summary: '+11% Max HP · +3% DR · +8% Evasion',
    modifiers: { maxHpPct: 11, damageReductionPct: 3, evasionPct: 8 },
    craftCost: { gold: 38000, materials: [{ itemId: 'mat_emerald', qty: 8 }, { itemId: 'mat_void_crystal', qty: 3 }] },
  },

  // Sovereign (Fortune / XP)
  {
    id: 'jewel_void_1',
    name: 'Flawed Sovereign Jewel',
    family: 'sovereign',
    tier: 1,
    rarity: 'rare',
    color: '#c4a4fa',
    spriteKey: 'item_gem',
    spriteFilter: 'hue-rotate(130deg) saturate(1.6) brightness(1.1)',
    summary: '+5% Gold · +4% Drop Rate · +4% Global XP',
    modifiers: { goldPct: 5, dropRatePct: 4, globalXpPct: 4 },
    craftCost: { gold: 2000, materials: [{ itemId: 'mat_ruby', qty: 1 }, { itemId: 'mat_emerald', qty: 1 }, { itemId: 'mat_refine_stone', qty: 2 }] },
  },
  {
    id: 'jewel_void_2',
    name: 'Cut Sovereign Jewel',
    family: 'sovereign',
    tier: 2,
    rarity: 'epic',
    color: '#d89eff',
    spriteKey: 'item_gem',
    spriteFilter: 'hue-rotate(135deg) saturate(2.1) brightness(1.18)',
    summary: '+9% Gold · +7% Drop Rate · +7% Global XP',
    modifiers: { goldPct: 9, dropRatePct: 7, globalXpPct: 7 },
    craftCost: { gold: 12000, materials: [{ itemId: 'mat_ruby', qty: 3 }, { itemId: 'mat_emerald', qty: 3 }, { itemId: 'mat_void_crystal', qty: 1 }] },
  },
  {
    id: 'jewel_void_3',
    name: 'Radiant Sovereign Jewel',
    family: 'sovereign',
    tier: 3,
    rarity: 'mythic',
    color: '#f2cc76',
    spriteKey: 'item_gem',
    spriteFilter: 'hue-rotate(-95deg) saturate(2.4) brightness(1.3)',
    summary: '+14% Gold · +11% Drop Rate · +10% Global XP',
    modifiers: { goldPct: 14, dropRatePct: 11, globalXpPct: 10 },
    craftCost: { gold: 48000, materials: [{ itemId: 'mat_ruby', qty: 6 }, { itemId: 'mat_emerald', qty: 6 }, { itemId: 'mat_void_crystal', qty: 4 }] },
  },
];

export const JEWELS_BY_ID: Record<string, SocketJewelDef> = Object.fromEntries(
  SOCKET_JEWELS.map((j) => [j.id, j]),
);

export const JEWEL_FAMILY_META: Record<JewelFamily, { label: string; color: string }> = {
  crimson: { label: 'Crimson', color: '#ff6e7f' },
  verdant: { label: 'Verdant', color: '#5ce09d' },
  aegis: { label: 'Aegis', color: '#67e8f9' },
  sovereign: { label: 'Sovereign', color: '#f2cc76' },
};

export function isSocketableGear(item: ItemDef | null | undefined): boolean {
  return Boolean(item && !item.isSkillingGear && (item.slot === 'weapon' || item.slot === 'body'));
}

export function getGearSocketCount(item: ItemDef | null | undefined, refineLevel: number): number {
  if (!isSocketableGear(item)) return 0;
  return refineLevel >= 10 ? 2 : 1;
}

export function returnSocketedJewelsForItem(state: GameState, itemId: string): number {
  const slots = state.itemSockets?.[itemId];
  if (!slots || slots.length === 0) return 0;
  if (!state.ownedJewels) state.ownedJewels = {};
  let returned = 0;
  for (const jid of slots) {
    if (jid && JEWELS_BY_ID[jid]) {
      state.ownedJewels[jid] = (state.ownedJewels[jid] ?? 0) + 1;
      returned += 1;
    }
  }
  delete state.itemSockets![itemId];
  return returned;
}
