import type { ThemeId, WinterSnowMode } from '../types/game';

export type ThemeAmbientEffect = 'snow' | 'embers' | 'petals' | 'stardust' | 'leaves' | 'fireflies';

export interface ThemeDef {
  id: ThemeId;
  name: string;
  description: string;
  swatches: [string, string, string];
  isLight?: boolean;
  ambientEffect?: ThemeAmbientEffect;
}

export const LEGACY_THEME_MAP: Record<string, ThemeId> = {
  emberforge: 'ashenfall',
  frostveil: 'winterkeep',
  verdant: 'firefly_glade',
  twilight_moss: 'firefly_glade',
  astral: 'starfall_sanctum',
  void_prism: 'starfall_sanctum',
  obsidian_gold: 'thornkeep',
  nordic_slate: 'winterkeep',
};

export function resolveThemeAmbientEffect(
  theme: ThemeId | undefined,
  snowMode: WinterSnowMode | undefined,
  calmVisuals: boolean | undefined,
): ThemeAmbientEffect | null {
  if (calmVisuals) return null;
  if (snowMode === 'off') return null;
  const effect = THEMES_BY_ID[theme ?? 'thornkeep']?.ambientEffect ?? null;
  if (snowMode === 'on') return effect ?? 'snow';
  return effect;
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
    id: 'winterkeep',
    name: 'Winterkeep ❄',
    description: 'Snowy pine-midnight frosted in glacial ice-blue, warm hearth-gold, and drifting snowfall.',
    swatches: ['#09131e', '#1a3047', '#cfefff'],
    ambientEffect: 'snow',
  },
  {
    id: 'ashenfall',
    name: 'Ashenfall 🔥',
    description: 'Volcanic obsidian glowing with molten amber and gently rising embers.',
    swatches: ['#120a09', '#291512', '#f28b3c'],
    ambientEffect: 'embers',
  },
  {
    id: 'sakura_keep',
    name: 'Sakura Keep 🌸',
    description: 'Twilight plum steeped in rose-gold and softly fluttering cherry petals.',
    swatches: ['#140d16', '#291a2c', '#f5a9c8'],
    ambientEffect: 'petals',
  },
  {
    id: 'starfall_sanctum',
    name: 'Starfall Sanctum ✨',
    description: 'Deep astral navy illuminated by starlight silver and drifting cosmic motes.',
    swatches: ['#080b19', '#161e3b', '#9ad4ff'],
    ambientEffect: 'stardust',
  },
  {
    id: 'autumnhearth',
    name: 'Autumnhearth 🍂',
    description: 'Warm russet cedar and harvest amber with softly falling autumn leaves.',
    swatches: ['#150e0a', '#2b1d14', '#e59a45'],
    ambientEffect: 'leaves',
  },
  {
    id: 'firefly_glade',
    name: 'Firefly Glade 🌿',
    description: 'Deep forest moss and moonlight jade alive with drifting golden fireflies.',
    swatches: ['#08130e', '#13281e', '#7cf0a8'],
    ambientEffect: 'fireflies',
  },
  {
    id: 'bloodmoon',
    name: 'Bloodmoon Crimson',
    description: 'Velvet eclipse wine accented by gilded scarlet and rose-gold.',
    swatches: ['#120609', '#260d14', '#e04f6b'],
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

export function normalizeThemeId(raw: unknown): ThemeId {
  if (typeof raw === 'string') {
    if (raw in THEMES_BY_ID) return raw as ThemeId;
    if (raw in LEGACY_THEME_MAP) return LEGACY_THEME_MAP[raw];
  }
  return 'thornkeep';
}
