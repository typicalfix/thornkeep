import type { ActiveTreasureTrail, ClueObjectiveKind, GameState, TreasureClueStep, TreasureMapTier, ViewId } from '../types/game';
import type { TickEvents } from '../engine/skillEngine';

export interface TreasureMapTierDef {
  tier: TreasureMapTier;
  mapItemId: string;
  hoardItemId: string;
  name: string;
  shortLabel: string;
  color: string;
  bonusGold: number;
  bonusStones: number;
  sovereignSeals: number;
  bonusBountyMarks: number;
  surgeChargePct: number;
  eggShardId: string;
  eggShardRange: [number, number];
  petTreatId: string;
  petTreatQty: number;
  mapChainChance: number;
  mapChainTargetId: string;
  ancientJackpotChance: number;
}

export const TREASURE_MAP_TIERS: Record<TreasureMapTier, TreasureMapTierDef> = {
  weathered: {
    tier: 'weathered',
    mapItemId: 'map_weathered',
    hoardItemId: 'hoard_weathered',
    name: 'Weathered Treasure Map',
    shortLabel: 'Weathered',
    color: '#69d99a',
    bonusGold: 600,
    bonusStones: 3,
    sovereignSeals: 0,
    bonusBountyMarks: 40,
    surgeChargePct: 25,
    eggShardId: 'shard_verdant',
    eggShardRange: [3, 5],
    petTreatId: 'treat_herb',
    petTreatQty: 2,
    mapChainChance: 0.12,
    mapChainTargetId: 'map_gilded',
    ancientJackpotChance: 0.1,
  },
  gilded: {
    tier: 'gilded',
    mapItemId: 'map_gilded',
    hoardItemId: 'hoard_gilded',
    name: 'Gilded Treasure Map',
    shortLabel: 'Gilded',
    color: '#f2cc76',
    bonusGold: 3200,
    bonusStones: 8,
    sovereignSeals: 0,
    bonusBountyMarks: 110,
    surgeChargePct: 35,
    eggShardId: 'shard_ember',
    eggShardRange: [4, 7],
    petTreatId: 'treat_feast',
    petTreatQty: 2,
    mapChainChance: 0.15,
    mapChainTargetId: 'map_abyssal',
    ancientJackpotChance: 0.14,
  },
  abyssal: {
    tier: 'abyssal',
    mapItemId: 'map_abyssal',
    hoardItemId: 'hoard_abyssal',
    name: 'Abyssal Treasure Map',
    shortLabel: 'Abyssal',
    color: '#d89eff',
    bonusGold: 14000,
    bonusStones: 16,
    sovereignSeals: 1,
    bonusBountyMarks: 260,
    surgeChargePct: 50,
    eggShardId: 'shard_astral',
    eggShardRange: [5, 9],
    petTreatId: 'treat_astral',
    petTreatQty: 3,
    mapChainChance: 0.2,
    mapChainTargetId: 'map_abyssal',
    ancientJackpotChance: 0.18,
  },
};

export const TREASURE_MAP_TIER_ORDER: TreasureMapTier[] = ['weathered', 'gilded', 'abyssal'];

export function getTreasureMapIdForLevel(level: number): string {
  if (level < 45) return 'map_weathered';
  if (level < 78) return 'map_gilded';
  return 'map_abyssal';
}

interface ClueTemplate {
  kind: ClueObjectiveKind;
  targetView: ViewId;
  labelFor: (n: number) => string;
  base: Record<TreasureMapTier, [number, number]>;
  requires?: (state: GameState) => boolean;
}

const CLUE_TEMPLATES: ClueTemplate[] = [
  {
    kind: 'gather_logs',
    targetView: 'woodcutting',
    labelFor: (n) => `Chop ${n} logs in Logging`,
    base: { weathered: [6, 10], gilded: [12, 18], abyssal: [20, 30] },
  },
  {
    kind: 'mine_ore',
    targetView: 'mining',
    labelFor: (n) => `Mine ${n} ore veins`,
    base: { weathered: [6, 10], gilded: [12, 18], abyssal: [20, 30] },
  },
  {
    kind: 'catch_fish',
    targetView: 'fishing',
    labelFor: (n) => `Catch ${n} raw fish`,
    base: { weathered: [6, 10], gilded: [12, 18], abyssal: [20, 30] },
  },
  {
    kind: 'cook_food',
    targetView: 'cooking',
    labelFor: (n) => `Cook ${n} meals`,
    base: { weathered: [6, 9], gilded: [12, 16], abyssal: [20, 28] },
  },
  {
    kind: 'smith_bar',
    targetView: 'smithing',
    labelFor: (n) => `Craft or smelt ${n} artisan items`,
    base: { weathered: [6, 9], gilded: [12, 16], abyssal: [18, 26] },
  },
  {
    kind: 'slay_monsters',
    targetView: 'combat',
    labelFor: (n) => `Defeat ${n} monsters in Combat`,
    base: { weathered: [5, 8], gilded: [10, 15], abyssal: [18, 25] },
  },
  {
    kind: 'offer_bones',
    targetView: 'prayer',
    labelFor: (n) => `Offer ${n} bones at Blessings`,
    base: { weathered: [4, 7], gilded: [8, 12], abyssal: [14, 20] },
  },
  {
    kind: 'harvest_farm',
    targetView: 'cultivating',
    labelFor: (n) => `Harvest ${n} Farming plots`,
    base: { weathered: [1, 2], gilded: [2, 3], abyssal: [3, 4] },
  },
  {
    kind: 'run_agility',
    targetView: 'agility',
    labelFor: (n) => `Complete ${n} Acrobatics trials`,
    base: { weathered: [4, 7], gilded: [8, 12], abyssal: [14, 20] },
    requires: (s) => (s.skills.agility?.level ?? 1) >= 2 || (s.agilityTrialsCompleted ?? 0) >= 1,
  },
  {
    kind: 'salvage_gear',
    targetView: 'salvaging',
    labelFor: (n) => `Salvage ${n} spare items`,
    base: { weathered: [2, 4], gilded: [4, 7], abyssal: [8, 12] },
    requires: (s) => (s.skills.salvaging?.level ?? 1) >= 2 || (s.totalItemsSalvaged ?? 0) >= 1,
  },
];

export function rollTreasureTrail(
  state: GameState,
  tier: TreasureMapTier,
  nowMs: number,
  rng: () => number = Math.random,
): ActiveTreasureTrail {
  const pool = CLUE_TEMPLATES.filter((t) => (!t.requires ? true : t.requires(state)));
  const candidates = pool.slice();
  const steps: TreasureClueStep[] = [];
  for (let i = 0; i < 3 && candidates.length > 0; i++) {
    const idx = Math.floor(rng() * candidates.length);
    const tpl = candidates.splice(idx, 1)[0];
    const [min, max] = tpl.base[tier];
    const target = min + Math.floor(rng() * (max - min + 1));
    steps.push({
      kind: tpl.kind,
      label: tpl.labelFor(target),
      targetView: tpl.targetView,
      target,
      progress: 0,
    });
  }
  return {
    tier,
    steps,
    currentStepIndex: 0,
    startedAtMs: nowMs,
  };
}

export function isTreasureTrailReadyToClaim(trail?: ActiveTreasureTrail | null): boolean {
  return Boolean(trail && trail.steps.length > 0 && trail.currentStepIndex >= trail.steps.length);
}

export function recordTreasureClueProgress(
  state: GameState,
  kind: ClueObjectiveKind,
  amount = 1,
  ev?: TickEvents,
): boolean {
  const trail = state.activeTreasureTrail;
  if (!trail || amount <= 0) return false;
  if (trail.currentStepIndex >= trail.steps.length) return false;
  const step = trail.steps[trail.currentStepIndex];
  if (!step || step.kind !== kind) return false;

  step.progress = Math.min(step.target, step.progress + amount);
  if (step.progress >= step.target) {
    trail.currentStepIndex += 1;
    const tierDef = TREASURE_MAP_TIERS[trail.tier];
    const doneAll = trail.currentStepIndex >= trail.steps.length;
    if (ev) {
      if (doneAll) {
        ev.sounds.push('rare_drop');
        ev.notifications.push({
          title: `🗺 Buried Hoard Located!`,
          body: `${tierDef.name} solved! Open Quests → Treasure Maps to dig up your Hoard.`,
          tone: 'gold',
          spriteKey: 'item_chest',
        });
        ev.logEntries.push({
          category: 'event',
          title: `🗺 ${tierDef.shortLabel} Hoard Ready!`,
          body: 'All 3 clues solved — claim your Buried Hoard in Quests → Treasure Maps!',
          tone: 'gold',
          spriteKey: 'item_chest',
        });
      } else {
        ev.sounds.push('pet');
        ev.notifications.push({
          title: `🗺 Clue ${trail.currentStepIndex}/3 Solved!`,
          body: `Next: ${trail.steps[trail.currentStepIndex].label}`,
          tone: 'emerald',
          spriteKey: 'item_rune',
        });
        ev.logEntries.push({
          category: 'event',
          title: `🗺 Clue ${trail.currentStepIndex}/3 Solved`,
          body: `Next clue: ${trail.steps[trail.currentStepIndex].label}`,
          tone: 'emerald',
          spriteKey: 'item_rune',
        });
      }
    }
    return true;
  }
  return false;
}
