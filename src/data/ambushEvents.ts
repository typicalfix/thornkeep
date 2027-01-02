import type { AmbushKind, GameState, MonsterDef, WanderingAmbushOffer } from '../types/game';

export const AMBUSH_COOLDOWN_MS = 210_000; // 3.5 min
export const AMBUSH_OFFER_DURATION_MS = 45_000;
export const AMBUSH_PROC_CHANCE = 0.06;
export const AMBUSH_SMUGGLER_FLEE_MS = 45_000;
export const AMBUSH_RIVAL_FLEE_MS = 60_000;

export function getAmbushChestIdForLevel(level: number): string {
  if (level < 30) return 'chest_wood';
  if (level < 60) return 'chest_crypt';
  if (level < 85) return 'chest_ashen';
  return 'chest_void';
}

export function getAmbushMapIdForLevel(level: number): string {
  if (level < 45) return 'map_weathered';
  if (level < 78) return 'map_gilded';
  return 'map_abyssal';
}

export function buildAmbushMonster(kind: AmbushKind, combatLevel: number, zoneId: string): MonsterDef {
  const lv = Math.max(5, Math.min(120, Math.round(combatLevel)));
  if (kind === 'cinder_smuggler') {
    const maxHp = Math.max(120, Math.round(80 + lv * 26 + lv * lv * 0.45));
    return {
      id: 'ambush_cinder_smuggler',
      name: 'Fleeing Cinder Smuggler',
      zoneId,
      combatLevel: lv,
      style: 'ranged',
      maxHp,
      attack: Math.max(4, Math.round(lv * 0.7)),
      strength: Math.max(4, Math.round(lv * 0.55)),
      defence: Math.max(3, Math.round(lv * 0.45)),
      damageReduction: 0,
      maxHit: Math.max(4, Math.round(5 + lv * 0.42)),
      accuracy: Math.max(30, Math.round(lv * 8 + 40)),
      attackIntervalMs: 2200,
      xpReward: Math.round(45 + lv * 14),
      goldMin: 0,
      goldMax: 0,
      spriteKey: 'mon_goblin_raider',
      spriteFilter: 'sepia(0.85) saturate(2.3) hue-rotate(-14deg) brightness(1.18)',
      critChance: 0.04,
      critMult: 1.35,
      drops: [],
    };
  }

  const maxHp = Math.max(220, Math.round(140 + lv * 38 + lv * lv * 0.72));
  return {
    id: 'ambush_rival_champion',
    name: 'Rival Champion',
    zoneId,
    combatLevel: lv,
    style: 'melee',
    maxHp,
    attack: Math.max(8, Math.round(lv * 0.95)),
    strength: Math.max(8, Math.round(lv * 0.9)),
    defence: Math.max(6, Math.round(lv * 0.75)),
    damageReduction: Math.min(20, Math.round(lv * 0.14)),
    maxHit: Math.max(10, Math.round(10 + lv * 0.92)),
    accuracy: Math.max(50, Math.round(lv * 11 + 65)),
    attackIntervalMs: 2100,
    xpReward: Math.round(90 + lv * 28),
    goldMin: 0,
    goldMax: 0,
    spriteKey: lv >= 75 ? 'mon_singularity_knight' : 'mon_blood_knight',
    spriteFilter: lv >= 75 ? 'saturate(1.25) brightness(1.12)' : 'hue-rotate(15deg) saturate(1.2) brightness(1.1)',
    critChance: 0.08,
    critMult: 1.5,
    special: {
      name: "Champion's Flourish",
      intervalAttacks: 4,
      damageMultiplier: 1.45,
      telegraph: 'Rival Champion coils for a crushing strike!',
      bypassDrPct: 12,
    },
    drops: [],
  };
}

export function rollAmbushOffer(
  state: Pick<GameState, 'metaCombatLevel'>,
  zoneId: string,
  returnMonsterId: string,
  nowMs: number,
  rng: () => number,
): WanderingAmbushOffer {
  const kind: AmbushKind = rng() < 0.55 ? 'cinder_smuggler' : 'rival_champion';
  const combatLevel = Math.max(5, Math.min(110, Math.round((state.metaCombatLevel || 10) * 0.95)));
  const isSmuggler = kind === 'cinder_smuggler';
  return {
    id: `ambush_${nowMs}_${Math.floor(rng() * 10000)}`,
    kind,
    title: isSmuggler ? '🔥 Fleeing Cinder Smuggler!' : '⚔ Rival Champion Ambush!',
    description: isSmuggler
      ? 'A treasure-laden goblin darted past carrying Gold, Stones & a chance at a Treasure Map! (Non-lethal · 45s race)'
      : 'A wandering champion challenges you to a non-lethal duel for Bounty Marks, XP & rare Maps! (60s limit)',
    spriteKey: isSmuggler ? 'mon_goblin_raider' : combatLevel >= 75 ? 'mon_singularity_knight' : 'mon_blood_knight',
    spriteFilter: isSmuggler
      ? 'sepia(0.85) saturate(2.3) hue-rotate(-14deg) brightness(1.18)'
      : 'hue-rotate(15deg) saturate(1.2) brightness(1.1)',
    combatLevel,
    zoneId,
    returnMonsterId,
    expiresAtMs: nowMs + AMBUSH_OFFER_DURATION_MS,
  };
}
