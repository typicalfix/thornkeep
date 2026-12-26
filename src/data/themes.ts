import type { ThemeId } from '../types/game';

export interface ThemeDef {
  id: ThemeId;
  name: string;
  description: string;
  swatches: [string, string, string];
  isLight?: boolean;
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
];

export const THEMES_BY_ID: Record<ThemeId, ThemeDef> = Object.fromEntries(
  THEMES.map((t) => [t.id, t]),
) as Record<ThemeId, ThemeDef>;
