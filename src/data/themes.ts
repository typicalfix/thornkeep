import type { ThemeId, WinterSnowMode } from '../types/game';

export interface ThemeDef {
  id: ThemeId;
  name: string;
  description: string;
  swatches: [string, string, string];
  isLight?: boolean;
}

export function shouldRenderSnowfall(
  theme: ThemeId | undefined,
  snowMode: WinterSnowMode | undefined,
  calmVisuals: boolean | undefined,
): boolean {
  if (calmVisuals) return false;
  if (snowMode === 'off') return false;
  if (snowMode === 'on') return true;
  return theme === 'winterkeep';
}

export const THEMES: ThemeDef[] = [
  {
    id: 'thornkeep',
    name: 'Thornkeep Gold',
    description: 'Classic midnight slate accented with warm antique gold.',
    swatches: ['#090c12', '#181f2f', '#d4a84f'],
  },
  {
    id: 'emberforge',
    name: 'Emberforge',
    description: 'Volcanic charcoal glowing with molten amber and crimson.',
    swatches: ['#110b0b', '#261717', '#e87a3d'],
  },
  {
    id: 'frostveil',
    name: 'Frostveil',
    description: 'Crisp glacial navy illuminated by pale ice-blue frost.',
    swatches: ['#080f18', '#132234', '#69c2f2'],
  },
  {
    id: 'winterkeep',
    name: 'Winterkeep ❄',
    description: 'Snowy pine-midnight frosted in glacial ice-blue, warm hearth-gold, and drifting snowfall.',
    swatches: ['#09131e', '#1a3047', '#cfefff'],
  },
  {
    id: 'verdant',
    name: 'Verdant Grove',
    description: 'Deep mossy forest shadow paired with sunlit jade.',
    swatches: ['#09120d', '#14261c', '#4ad189'],
  },
  {
    id: 'astral',
    name: 'Astral Abyss',
    description: 'Cosmic indigo steeped in soft nebula violet and starlight.',
    swatches: ['#0c0916', '#1c1532', '#b07cff'],
  },
  {
    id: 'parchment',
    name: 'Chronicle Light',
    description: 'Warm aged vellum ledger with deep ink and burnished copper.',
    swatches: ['#f3ecdc', '#e5dac3', '#9c6b1e'],
    isLight: true,
  },
  {
    id: 'bloodmoon',
    name: 'Bloodmoon Crimson',
    description: 'Velvet eclipse wine accented by gilded scarlet and rose-gold.',
    swatches: ['#120609', '#260d14', '#e04f6b'],
  },
  {
    id: 'obsidian_gold',
    name: 'Gilded Obsidian',
    description: 'Polished volcanic onyx framed in sharp sovereign gold.',
    swatches: ['#0a0a0c', '#18181c', '#f0be59'],
  },
  {
    id: 'twilight_moss',
    name: 'Twilight Moss',
    description: 'Misty dusk teal and ancient lichen illuminated by soft jade.',
    swatches: ['#071212', '#122626', '#4bd4b0'],
  },
  {
    id: 'void_prism',
    name: 'Void Prism',
    description: 'Deep astral sapphire electrified by cyan-magenta prismatic glow.',
    swatches: ['#070614', '#161333', '#6ce8ff'],
  },
  {
    id: 'nordic_slate',
    name: 'Nordic Slate',
    description: 'Minimal brushed steel blue with crisp silver-frost accents.',
    swatches: ['#0c1017', '#1a2230', '#a9bed6'],
  },
];

export const THEMES_BY_ID: Record<ThemeId, ThemeDef> = Object.fromEntries(
  THEMES.map((t) => [t.id, t]),
) as Record<ThemeId, ThemeDef>;
