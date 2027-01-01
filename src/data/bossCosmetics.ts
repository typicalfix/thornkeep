import type { ArmorTintId, GameState, PortraitBackdropStyle, PortraitFrameId } from '../types/game';

export type BossCosmeticKind = 'frame' | 'backdrop' | 'tint';

export interface BossTrophyCosmeticDef {
  bossId: string;
  bossName: string;
  kind: BossCosmeticKind;
  kindLabel: string;
  cosmeticId: PortraitFrameId | PortraitBackdropStyle | ArmorTintId;
  label: string;
  accent: string;
}

export const BOSS_TROPHY_COSMETICS: BossTrophyCosmeticDef[] = [
  { bossId: 'wb_kaelith', bossName: 'Kaelith, Plague Sovereign', kind: 'frame', kindLabel: 'Portrait Frame', cosmeticId: 'plague_bough', label: 'Plague Bough', accent: '#52e088' },
  { bossId: 'wb_vorgath', bossName: 'Vorgath, Magma Colossus', kind: 'frame', kindLabel: 'Portrait Frame', cosmeticId: 'magma_core', label: 'Caldera Forge', accent: '#ff783c' },
  { bossId: 'wb_morvane', bossName: 'Morvane, Ashen King', kind: 'backdrop', kindLabel: 'Hero Backdrop', cosmeticId: 'ashen_throne', label: 'Ashen Citadel', accent: '#f08c4b' },
  { bossId: 'wb_serath', bossName: 'Serath, Abyssal Queen', kind: 'frame', kindLabel: 'Portrait Frame', cosmeticId: 'abyssal_tide', label: 'Abyssal Crest', accent: '#5cd4ff' },
  { bossId: 'wb_azhurak', bossName: 'Azhurak, Void Sovereign', kind: 'backdrop', kindLabel: 'Hero Backdrop', cosmeticId: 'void_rift', label: 'Void Singularity', accent: '#c084fc' },
  { bossId: 'wb_solarys', bossName: 'Solarys, Crowned Seraph', kind: 'frame', kindLabel: 'Portrait Frame', cosmeticId: 'solar_seraph', label: 'Seraphic Halo', accent: '#ffe07d' },
  { bossId: 'wb_kaelor', bossName: 'Kaelor, Doomblade Titan', kind: 'tint', kindLabel: 'Armor Tint', cosmeticId: 'doomforged', label: 'Doomforged', accent: '#d9384a' },
  { bossId: 'wb_veyla', bossName: 'Veyla, Tempest Empress', kind: 'backdrop', kindLabel: 'Hero Backdrop', cosmeticId: 'tempest_spire', label: 'Tempest Eye', accent: '#67e8f9' },
  { bossId: 'wb_thalor', bossName: 'Thalor, Architect of Stars', kind: 'backdrop', kindLabel: 'Hero Backdrop', cosmeticId: 'star_forge', label: 'Starlight Orrery', accent: '#f5d07a' },
  { bossId: 'wb_malakor', bossName: 'Malakor, Ashen Worldeater', kind: 'tint', kindLabel: 'Armor Tint', cosmeticId: 'worldeater_magma', label: 'Worldeater Magma', accent: '#ff5a26' },
  { bossId: 'wb_nyxara', bossName: 'Nyxara, Sovereign of the Veil', kind: 'tint', kindLabel: 'Armor Tint', cosmeticId: 'veil_eclipse', label: 'Veil Eclipse', accent: '#a855f7' },
  { bossId: 'wb_aurelion', bossName: 'Aurelion, Eternal Chronomancer', kind: 'tint', kindLabel: 'Armor Tint', cosmeticId: 'chrono_gold', label: 'Chrono Gold', accent: '#ffd766' },
];

export const BOSS_TROPHY_BY_BOSS_ID: Record<string, BossTrophyCosmeticDef> = Object.fromEntries(
  BOSS_TROPHY_COSMETICS.map((t) => [t.bossId, t]),
);

const BOSS_BACKDROP_BY_ID = new Map<PortraitBackdropStyle, BossTrophyCosmeticDef>(
  BOSS_TROPHY_COSMETICS.filter((t) => t.kind === 'backdrop').map((t) => [t.cosmeticId as PortraitBackdropStyle, t]),
);

const BOSS_TINT_BY_ID = new Map<ArmorTintId, BossTrophyCosmeticDef>(
  BOSS_TROPHY_COSMETICS.filter((t) => t.kind === 'tint').map((t) => [t.cosmeticId as ArmorTintId, t]),
);

export function hasBossBeenDefeated(state: GameState | null | undefined, bossId: string): boolean {
  if (!state) return false;
  return (state.bossKills?.[bossId] ?? 0) > 0 || Boolean(state.bossFirstCleared?.[bossId]);
}

export function isBossCosmeticUnlocked(
  state: GameState | null | undefined,
  trophy: BossTrophyCosmeticDef,
): boolean {
  return hasBossBeenDefeated(state, trophy.bossId);
}

export function isBossBackdropUnlocked(
  state: GameState | null | undefined,
  bgStyle: PortraitBackdropStyle,
): boolean {
  const def = BOSS_BACKDROP_BY_ID.get(bgStyle);
  if (!def) return true;
  return hasBossBeenDefeated(state, def.bossId);
}

export function isBossTintUnlocked(
  state: GameState | null | undefined,
  tintId: ArmorTintId,
): boolean {
  const def = BOSS_TINT_BY_ID.get(tintId);
  if (!def) return true;
  return hasBossBeenDefeated(state, def.bossId);
}

export function getBossBackdropUnlockHint(bgStyle: PortraitBackdropStyle): string | undefined {
  const def = BOSS_BACKDROP_BY_ID.get(bgStyle);
  return def ? `Defeat ${def.bossName}` : undefined;
}

export function getBossTintUnlockHint(tintId: ArmorTintId): string | undefined {
  const def = BOSS_TINT_BY_ID.get(tintId);
  return def ? `Defeat ${def.bossName}` : undefined;
}
