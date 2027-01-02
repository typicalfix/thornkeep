import type { GameState, WorldEventChallengeState, WorldEventDef } from '../types/game';
import { getActiveWorldEvent, WORLD_EVENT_DURATION_MS } from './realmSystems';

export type WorldEventChallengeKind = 'any_action' | 'skill_action' | 'combat_kill';

export interface WorldEventChallengeDef {
  eventId: string;
  title: string;
  objective: string;
  kind: WorldEventChallengeKind;
  target: number;
  rewardSummary: string;
  goldBase?: number;
  bountyMarks?: number;
  surgeCharge?: number;
  items: Array<{ itemId: string; qty: number }>;
}

export const WORLD_EVENT_CHALLENGES: Record<string, WorldEventChallengeDef> = {
  ev_gilded_tide: {
    eventId: 'ev_gilded_tide',
    title: 'Gilded Rush',
    objective: 'Complete 20 skill actions or combat kills',
    kind: 'any_action',
    target: 20,
    rewardSummary: '1× Crypt Reliquary · Bonus Gold · +25% Surge',
    goldBase: 3500,
    surgeCharge: 25,
    items: [{ itemId: 'chest_crypt', qty: 1 }],
  },
  ev_solar_flare: {
    eventId: 'ev_solar_flare',
    title: 'Solar Tempering',
    objective: 'Complete 25 skill actions',
    kind: 'skill_action',
    target: 25,
    rewardSummary: '3× Refine Stones · 1× Weathered Map · +35% Surge',
    surgeCharge: 35,
    items: [
      { itemId: 'mat_refine_stone', qty: 3 },
      { itemId: 'map_weathered', qty: 1 },
    ],
  },
  ev_blood_moon: {
    eventId: 'ev_blood_moon',
    title: 'Blood Moon Hunt',
    objective: 'Slay 15 monsters or bosses',
    kind: 'combat_kill',
    target: 15,
    rewardSummary: '+120 Bounty Marks · 1× Ashen Warchest · +25% Surge',
    bountyMarks: 120,
    surgeCharge: 25,
    items: [{ itemId: 'chest_ashen', qty: 1 }],
  },
  ev_starfall: {
    eventId: 'ev_starfall',
    title: 'Eclipse Gathering',
    objective: 'Complete 20 skill actions or combat kills',
    kind: 'any_action',
    target: 20,
    rewardSummary: '3× Astral Egg Shards · 1× Cut Sovereign Jewel · +30% Surge',
    surgeCharge: 30,
    items: [
      { itemId: 'shard_astral', qty: 3 },
      { itemId: 'jewel_void_2', qty: 1 },
    ],
  },
};

export function getWorldEventSlotInfo(
  nowMs = Date.now(),
  seedOffset = 0,
  attunedWorldEventId?: string | null,
  rebirthCount = 0,
): {
  slotKey: string;
  event: WorldEventDef;
  remainingMs: number;
  attuned: boolean;
  challengeDef: WorldEventChallengeDef;
} {
  const { event, remainingMs, attuned } = getActiveWorldEvent(nowMs, seedOffset, attunedWorldEventId, rebirthCount);
  const slotIndex = Math.floor(nowMs / WORLD_EVENT_DURATION_MS);
  const slotKey = `${slotIndex}:${event.id}`;
  const challengeDef = WORLD_EVENT_CHALLENGES[event.id] ?? WORLD_EVENT_CHALLENGES.ev_gilded_tide;
  return { slotKey, event, remainingMs, attuned, challengeDef };
}

export function ensureWorldEventChallenge(state: GameState, nowMs = Date.now()): {
  challenge: WorldEventChallengeState;
  challengeDef: WorldEventChallengeDef;
  event: WorldEventDef;
  remainingMs: number;
  attuned: boolean;
} {
  const info = getWorldEventSlotInfo(nowMs, state.worldEventSeedOffset ?? 0, state.attunedWorldEventId, state.rebirthCount ?? 0);
  if (!state.worldEventChallenge || state.worldEventChallenge.slotKey !== info.slotKey) {
    state.worldEventChallenge = {
      slotKey: info.slotKey,
      eventId: info.event.id,
      progress: 0,
      target: info.challengeDef.target,
      claimed: false,
    };
  }
  return {
    challenge: state.worldEventChallenge,
    challengeDef: info.challengeDef,
    event: info.event,
    remainingMs: info.remainingMs,
    attuned: info.attuned,
  };
}

export function recordWorldEventChallengeProgress(
  state: GameState,
  kind: 'combat_kill' | 'skill_action',
  amount = 1,
  nowMs = Date.now(),
): void {
  if (amount <= 0) return;
  const { challenge, challengeDef } = ensureWorldEventChallenge(state, nowMs);
  if (challenge.claimed || challenge.progress >= challenge.target) return;
  const matches =
    challengeDef.kind === 'any_action' ||
    challengeDef.kind === kind;
  if (!matches) return;
  challenge.progress = Math.min(challenge.target, challenge.progress + Math.floor(amount));
}

export function isWorldEventChallengeReady(state: GameState, nowMs = Date.now()): boolean {
  const info = getWorldEventSlotInfo(nowMs, state.worldEventSeedOffset ?? 0, state.attunedWorldEventId, state.rebirthCount ?? 0);
  const c = state.worldEventChallenge;
  return Boolean(c && c.slotKey === info.slotKey && !c.claimed && c.progress >= c.target);
}
