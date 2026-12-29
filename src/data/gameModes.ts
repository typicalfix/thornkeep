import type { GameModeId } from '../types/game';

export interface GameModeDef {
  id: GameModeId;
  name: string;
  shortLabel: string;
  tagline: string;
  description: string;
  color: string;
  bg: string;
  border: string;
  icon: string;
  bullets: string[];
}

export const GAME_MODES: GameModeDef[] = [
  {
    id: 'standard',
    name: 'Standard',
    shortLabel: 'Standard',
    tagline: 'Classic Thornkeep progression',
    description: 'The balanced experience across all 22 skills, world bosses, endless dungeons, and rebirths.',
    color: '#d9a441',
    bg: 'rgba(217,164,65,0.14)',
    border: 'rgba(217,164,65,0.45)',
    icon: '⚔️',
    bullets: [
      'Full access to all shops, Treasury & Exchanges',
      'Standard combat death & respawn rules',
      'Balanced XP, drop rates & pet chances',
    ],
  },
  {
    id: 'hardcore',
    name: 'Hardcore',
    shortLabel: 'Hardcore',
    tagline: 'One life to stand undefeated',
    description: 'High-stakes combat! Falling in battle permanently converts your hero to Fallen Hardcore (Standard rules, progress kept).',
    color: '#f06a6a',
    bg: 'rgba(240,106,106,0.14)',
    border: 'rgba(240,106,106,0.5)',
    icon: '💀',
    bullets: [
      'Exclusive crimson Hardcore badge & titles',
      'Combat death converts save to Fallen Hardcore',
      'All progress stays intact — no save deletion',
    ],
  },
  {
    id: 'ironman',
    name: 'Ironman',
    shortLabel: 'Ironman',
    tagline: 'Self-found mastery',
    description: 'No shop shortcuts! Royal Treasury, Bounty Gear Shop & Artisan Thread Exchange are locked — earn every item yourself.',
    color: '#9fb4c8',
    bg: 'rgba(159,180,200,0.15)',
    border: 'rgba(159,180,200,0.5)',
    icon: '🛡️',
    bullets: [
      'Treasury, Bounty Gear & Thread Exchange locked',
      'QoL & Bank Slot upgrades stay unlocked',
      'Exclusive Ironman badge & Self-Forged title',
    ],
  },
  {
    id: 'turbo',
    name: 'Turbo',
    shortLabel: 'Turbo',
    tagline: 'Embers Accelerated',
    description: 'Fast-paced runs with 2× XP, 1.5× speed across all actions & combat, and +50% Drop & Pet chances.',
    color: '#6ad2f5',
    bg: 'rgba(106,210,245,0.14)',
    border: 'rgba(106,210,245,0.5)',
    icon: '⚡',
    bullets: [
      '2× Global & Combat XP gain',
      '1.5× Action, Farming & Combat speed',
      '+50% Drop Rate & Pet Find Chance',
    ],
  },
];

export const GAME_MODES_BY_ID: Record<GameModeId, GameModeDef> = Object.fromEntries(
  GAME_MODES.map((m) => [m.id, m]),
) as Record<GameModeId, GameModeDef>;

export interface GameModeBadgeInfo {
  label: string;
  shortLabel: string;
  color: string;
  bg: string;
  border: string;
  icon: string;
  isFallen: boolean;
}

export function getGameModeBadge(
  mode: GameModeId | undefined,
  hardcoreFallen?: boolean,
): GameModeBadgeInfo {
  if (hardcoreFallen) {
    return {
      label: 'Fallen Hardcore',
      shortLabel: 'Fallen HC',
      color: '#ff9090',
      bg: 'rgba(180,46,46,0.2)',
      border: 'rgba(240,106,106,0.55)',
      icon: '🪦',
      isFallen: true,
    };
  }
  const def = GAME_MODES_BY_ID[mode ?? 'standard'] ?? GAME_MODES_BY_ID.standard;
  return {
    label: def.name,
    shortLabel: def.shortLabel,
    color: def.color,
    bg: def.bg,
    border: def.border,
    icon: def.icon,
    isFallen: false,
  };
}
