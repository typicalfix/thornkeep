import type { ActiveCombatState, DungeonBoonFocus, ModifierBundle } from '../types/game';

export const DUNGEON_BOON_COUNTDOWN_MS = 10_000;

export const DUNGEON_BOON_FOCUS_META: Record<
  DungeonBoonFocus,
  { label: string; color: string; desc: string }
> = {
  offense: {
    label: 'Offense',
    color: '#ff7c8a',
    desc: 'Prioritize damage, crit, speed, and Guardian slayer boons.',
  },
  defense: {
    label: 'Defense',
    color: '#5ce09d',
    desc: 'Prioritize DR, Max HP, lifesteal, evasion, and sustain boons.',
  },
  loot: {
    label: 'Loot',
    color: '#f2cc76',
    desc: 'Prioritize gold, drop rate, chest luck, and XP boons.',
  },
};

export interface DungeonBoonDef {
  id: string;
  name: string;
  focus: DungeonBoonFocus;
  effectLabel: string;
  maxStacks: number;
  modifiers: ModifierBundle;
}

export const DUNGEON_BOONS: DungeonBoonDef[] = [
  // Offense (3)
  {
    id: 'boon_ember_edge',
    name: 'Ember Edge',
    focus: 'offense',
    effectLabel: '+14% All DMG & +4% Crit Chance',
    maxStacks: 5,
    modifiers: { damagePct: 14, critChancePct: 4 },
  },
  {
    id: 'boon_relentless_tempo',
    name: 'Relentless Tempo',
    focus: 'offense',
    effectLabel: '+10% Atk Speed & +12% Crit DMG',
    maxStacks: 5,
    modifiers: { attackSpeedPct: 10, critDamagePct: 12 },
  },
  {
    id: 'boon_guardian_slayer',
    name: 'Guardian Bane',
    focus: 'offense',
    effectLabel: '+18% Boss/Guardian DMG & +10% Accuracy',
    maxStacks: 5,
    modifiers: { bossDamagePct: 18, accuracyPct: 10 },
  },
  // Defense (3)
  {
    id: 'boon_iron_resolve',
    name: 'Iron Resolve',
    focus: 'defense',
    effectLabel: '+4% DR & +10% Max HP',
    maxStacks: 5,
    modifiers: { damageReductionPct: 4, maxHpPct: 10 },
  },
  {
    id: 'boon_siphon_sigil',
    name: 'Crimson Siphon',
    focus: 'defense',
    effectLabel: '+4% Lifesteal & +12% Food Heal',
    maxStacks: 5,
    modifiers: { lifestealPct: 4, foodHealingPct: 12 },
  },
  {
    id: 'boon_aegis_stride',
    name: 'Phantom Footwork',
    focus: 'defense',
    effectLabel: '+14% Evasion & -12% Blessing Drain',
    maxStacks: 5,
    modifiers: { evasionPct: 14, prayerCostReductionPct: 12 },
  },
  // Loot (3)
  {
    id: 'boon_gilded_hoard',
    name: 'Gilded Hoard',
    focus: 'loot',
    effectLabel: '+22% Gold & +12% Drop Rate',
    maxStacks: 5,
    modifiers: { goldPct: 22, dropRatePct: 12 },
  },
  {
    id: 'boon_vault_luck',
    name: 'Reliquary Seeker',
    focus: 'loot',
    effectLabel: '+18% Chest Luck & +12% Drop Rate',
    maxStacks: 5,
    modifiers: { chestLuckPct: 18, dropRatePct: 12 },
  },
  {
    id: 'boon_scholar_flame',
    name: "Scholar's Flame",
    focus: 'loot',
    effectLabel: '+18% Combat XP & +15% Gold',
    maxStacks: 5,
    modifiers: { combatXpPct: 18, goldPct: 15 },
  },
];

export const DUNGEON_BOONS_BY_ID: Record<string, DungeonBoonDef> = Object.fromEntries(
  DUNGEON_BOONS.map((b) => [b.id, b]),
);

const FOCUS_ORDER: DungeonBoonFocus[] = ['offense', 'defense', 'loot'];

export function rollDungeonBoonOffer(
  activeBoons: Record<string, number>,
  rng: () => number,
): string[] {
  const offer: string[] = [];
  for (const focus of FOCUS_ORDER) {
    const allInFocus = DUNGEON_BOONS.filter((b) => b.focus === focus);
    const eligible = allInFocus.filter((b) => (activeBoons[b.id] ?? 0) < b.maxStacks);
    const pool = eligible.length > 0 ? eligible : allInFocus;
    const idx = Math.floor(rng() * pool.length) % pool.length;
    offer.push(pool[idx].id);
  }
  return offer;
}

export function pickPreferredBoonFromOffer(
  offer: string[],
  focus: DungeonBoonFocus,
): string {
  for (const id of offer) {
    if (DUNGEON_BOONS_BY_ID[id]?.focus === focus) return id;
  }
  return offer[0] ?? DUNGEON_BOONS[0].id;
}

export function applyDungeonBoonSelection(
  c: ActiveCombatState,
  boonId: string,
): DungeonBoonDef | null {
  const def = DUNGEON_BOONS_BY_ID[boonId];
  if (!def) return null;
  if (!c.dungeonRunBoons) c.dungeonRunBoons = {};
  const cur = c.dungeonRunBoons[boonId] ?? 0;
  c.dungeonRunBoons[boonId] = Math.min(def.maxStacks, cur + 1);
  c.pendingDungeonBoonOffer = null;
  c.pendingDungeonBoonTimerMs = 0;
  c.pendingDungeonBoonFloor = undefined;
  return def;
}
