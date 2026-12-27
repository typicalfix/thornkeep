import type { CharacterAppearance, HairStyleId, HeroPortraitId, ModularPortraitConfig } from '../types/game';

const INK = '#130f15';
const INK_SOFT = '#241d26';

export interface PaletteSwatch {
  label: string;
  value: string;
}

export const SKIN_TONES: PaletteSwatch[] = [
  { label: 'Alabaster', value: '#e6c9b2' },
  { label: 'Fair', value: '#dbb290' },
  { label: 'Warm', value: '#c99770' },
  { label: 'Olive', value: '#b88964' },
  { label: 'Bronze', value: '#9d6c49' },
  { label: 'Umber', value: '#784e34' },
  { label: 'Obsidian', value: '#513527' },
  { label: 'Ash', value: '#a59e9a' },
  { label: 'Wight', value: '#95a1a6' },
];

export const HAIR_COLORS: PaletteSwatch[] = [
  { label: 'Raven', value: '#1b171d' },
  { label: 'Espresso', value: '#2e211b' },
  { label: 'Chestnut', value: '#543526' },
  { label: 'Auburn', value: '#7a3521' },
  { label: 'Copper', value: '#9c4e28' },
  { label: 'Flaxen', value: '#bfa065' },
  { label: 'Silver', value: '#b5b8be' },
  { label: 'Bone', value: '#d7d1c4' },
  { label: 'Moss', value: '#2f4534' },
  { label: 'Plum', value: '#422845' },
];

export const EYE_COLORS: PaletteSwatch[] = [
  { label: 'Amber', value: '#d99e3a' },
  { label: 'Steel', value: '#6f92a6' },
  { label: 'Emerald', value: '#4b9e70' },
  { label: 'Crimson', value: '#c44545' },
  { label: 'Violet', value: '#8d64c4' },
  { label: 'Ice', value: '#8bc4d6' },
  { label: 'Hazel', value: '#8a6b3e' },
  { label: 'Obsidian', value: '#2b2429' },
];

export const OUTFIT_COLORS: PaletteSwatch[] = [
  { label: 'Iron', value: '#484d56' },
  { label: 'Charcoal', value: '#2d2d34' },
  { label: 'Crimson', value: '#6b2a2c' },
  { label: 'Forest', value: '#2c4734' },
  { label: 'Saddle', value: '#5c3c28' },
  { label: 'Midnight', value: '#283147' },
  { label: 'Plum', value: '#462c4d' },
  { label: 'Ochre', value: '#75562b' },
  { label: 'Parchment', value: '#8a7e6a' },
  { label: 'Sea Slate', value: '#314c54' },
];

export const TRIM_COLORS: PaletteSwatch[] = [
  { label: 'Antique Gold', value: '#c79a44' },
  { label: 'Tarnished Brass', value: '#9e7f42' },
  { label: 'Aged Silver', value: '#9aa1a8' },
  { label: 'Burnished Copper', value: '#a65d3b' },
  { label: 'Bone', value: '#cbbda2' },
  { label: 'Blood Iron', value: '#753131' },
  { label: 'Verdigris', value: '#4c7a6e' },
];

export const BG_COLORS: PaletteSwatch[] = [
  { label: 'Dungeon Slate', value: '#25262e' },
  { label: 'Torch Umber', value: '#33241c' },
  { label: 'Blood Keep', value: '#361f23' },
  { label: 'Pine Shadow', value: '#1e2c26' },
  { label: 'Night Indigo', value: '#1e2233' },
  { label: 'Hexed Violet', value: '#2a2033' },
  { label: 'Aged Parchment', value: '#473c2e' },
  { label: 'Abyss', value: '#16161c' },
];

export const DEFAULT_MODULAR_PORTRAIT_CONFIG: ModularPortraitConfig = {
  faceShape: 'sharp',
  ears: 'human',
  eyeStyle: 'determined',
  browStyle: 'stern',
  mouthStyle: 'stoic',
  beard: 'stubble',
  mark: 'eye_scar',
  outfit: 'plate',
  outfitColor: '#484d56',
  trimColor: '#c79a44',
  headwear: 'none',
  bgStyle: 'keep',
  bgColor: '#25262e',
  accentColor: '#c79a44',
};

export interface ModularPortraitPreset {
  id: HeroPortraitId;
  label: string;
  archetype: string;
  group: 'warriors' | 'artisans';
  bodyType: 'masculine' | 'feminine';
  skinTone: string;
  hairStyle: HairStyleId;
  hairColor: string;
  eyeColor: string;
  accent: string;
  config: ModularPortraitConfig;
}

export const MODULAR_PORTRAIT_PRESETS: ModularPortraitPreset[] = [
  // === WARRIORS (10) ===
  {
    id: 'male_melee',
    label: 'Vanguard Knight',
    archetype: 'Armored Warrior',
    group: 'warriors',
    bodyType: 'masculine',
    skinTone: '#c99770',
    hairStyle: 'short',
    hairColor: '#2e211b',
    eyeColor: '#d99e3a',
    accent: '#d4a84f',
    config: {
      faceShape: 'broad', ears: 'human', eyeStyle: 'glowing', browStyle: 'stern', mouthStyle: 'grim',
      beard: 'none', mark: 'none', outfit: 'plate', outfitColor: '#3a3e47', trimColor: '#c79a44',
      headwear: 'greathelm', bgStyle: 'keep', bgColor: '#24252c', accentColor: '#d4a84f',
    },
  },
  {
    id: 'female_melee',
    label: 'Shieldmaiden',
    archetype: 'Steel Guardian',
    group: 'warriors',
    bodyType: 'feminine',
    skinTone: '#dbb290',
    hairStyle: 'ponytail',
    hairColor: '#2e211b',
    eyeColor: '#8a6b3e',
    accent: '#e07a5f',
    config: {
      faceShape: 'sharp', ears: 'human', eyeStyle: 'determined', browStyle: 'fierce', mouthStyle: 'stoic',
      beard: 'none', mark: 'eye_scar', outfit: 'plate', outfitColor: '#4a4d54', trimColor: '#b58d46',
      headwear: 'none', bgStyle: 'ember', bgColor: '#33221f', accentColor: '#e07a5f',
    },
  },
  {
    id: 'male_ranged',
    label: 'Wildland Ranger',
    archetype: 'Bowman',
    group: 'warriors',
    bodyType: 'masculine',
    skinTone: '#c99770',
    hairStyle: 'swept',
    hairColor: '#543526',
    eyeColor: '#4b9e70',
    accent: '#4fbf84',
    config: {
      faceShape: 'weathered', ears: 'human', eyeStyle: 'sharp', browStyle: 'stern', mouthStyle: 'stoic',
      beard: 'stubble', mark: 'warpaint', outfit: 'cloak', outfitColor: '#2c4734', trimColor: '#9e7f42',
      headwear: 'hood', bgStyle: 'forest', bgColor: '#1d2b24', accentColor: '#4fbf84',
    },
  },
  {
    id: 'female_ranged',
    label: 'Grove Huntress',
    archetype: 'Sharpshooter',
    group: 'warriors',
    bodyType: 'feminine',
    skinTone: '#e6c9b2',
    hairStyle: 'braided',
    hairColor: '#9c4e28',
    eyeColor: '#4b9e70',
    accent: '#63d499',
    config: {
      faceShape: 'noble', ears: 'pointed', eyeStyle: 'sharp', browStyle: 'arched', mouthStyle: 'smirk',
      beard: 'none', mark: 'freckles', outfit: 'leather', outfitColor: '#334a35', trimColor: '#a65d3b',
      headwear: 'laurel', bgStyle: 'forest', bgColor: '#213026', accentColor: '#63d499',
    },
  },
  {
    id: 'male_magic',
    label: 'Arcane Scholar',
    archetype: 'Spellweaver',
    group: 'warriors',
    bodyType: 'masculine',
    skinTone: '#d9b598',
    hairStyle: 'long',
    hairColor: '#b5b8be',
    eyeColor: '#8d64c4',
    accent: '#a27ae8',
    config: {
      faceShape: 'noble', ears: 'human', eyeStyle: 'weary', browStyle: 'calm', mouthStyle: 'serene',
      beard: 'braided', mark: 'runes', outfit: 'robes', outfitColor: '#283147', trimColor: '#c79a44',
      headwear: 'wizard_hat', bgStyle: 'moon', bgColor: '#1e2030', accentColor: '#a27ae8',
    },
  },
  {
    id: 'female_magic',
    label: 'Star Sorceress',
    archetype: 'Mystic',
    group: 'warriors',
    bodyType: 'feminine',
    skinTone: '#e6c9b2',
    hairStyle: 'long',
    hairColor: '#1b171d',
    eyeColor: '#8bc4d6',
    accent: '#b89af5',
    config: {
      faceShape: 'noble', ears: 'pointed', eyeStyle: 'glowing', browStyle: 'arched', mouthStyle: 'serene',
      beard: 'none', mark: 'runes', outfit: 'robes', outfitColor: '#402847', trimColor: '#a8b0bc',
      headwear: 'circlet', bgStyle: 'moon', bgColor: '#231d33', accentColor: '#b89af5',
    },
  },
  {
    id: 'paladin',
    label: 'Radiant Paladin',
    archetype: 'Dawn Templar',
    group: 'warriors',
    bodyType: 'masculine',
    skinTone: '#dbb290',
    hairStyle: 'swept',
    hairColor: '#bfa065',
    eyeColor: '#d99e3a',
    accent: '#e8c468',
    config: {
      faceShape: 'broad', ears: 'human', eyeStyle: 'determined', browStyle: 'stern', mouthStyle: 'stoic',
      beard: 'full', mark: 'nose_scar', outfit: 'plate', outfitColor: '#696256', trimColor: '#d4a648',
      headwear: 'circlet', bgStyle: 'sunburst', bgColor: '#382c1c', accentColor: '#e8c468',
    },
  },
  {
    id: 'rogue',
    label: 'Shadow Rogue',
    archetype: 'Nightblade',
    group: 'warriors',
    bodyType: 'masculine',
    skinTone: '#b88964',
    hairStyle: 'wild',
    hairColor: '#1b171d',
    eyeColor: '#6f92a6',
    accent: '#6fb5db',
    config: {
      faceShape: 'sharp', ears: 'human', eyeStyle: 'sharp', browStyle: 'fierce', mouthStyle: 'smirk',
      beard: 'goatee', mark: 'eyepatch', outfit: 'leather', outfitColor: '#2b2d36', trimColor: '#8d96a1',
      headwear: 'bandana', bgStyle: 'void', bgColor: '#191c24', accentColor: '#6fb5db',
    },
  },
  {
    id: 'druid',
    label: 'Wild Druid',
    archetype: 'Forest Warden',
    group: 'warriors',
    bodyType: 'masculine',
    skinTone: '#9d6c49',
    hairStyle: 'wild',
    hairColor: '#2f4534',
    eyeColor: '#d99e3a',
    accent: '#5bc794',
    config: {
      faceShape: 'weathered', ears: 'human', eyeStyle: 'determined', browStyle: 'fierce', mouthStyle: 'grim',
      beard: 'full', mark: 'warpaint', outfit: 'cloak', outfitColor: '#453526', trimColor: '#5c7d57',
      headwear: 'horned_helm', bgStyle: 'forest', bgColor: '#1c261f', accentColor: '#5bc794',
    },
  },
  {
    id: 'necromancer',
    label: 'Dread Necromancer',
    archetype: 'Grave Lord',
    group: 'warriors',
    bodyType: 'masculine',
    skinTone: '#95a1a6',
    hairStyle: 'bald',
    hairColor: '#1b171d',
    eyeColor: '#c44545',
    accent: '#b487ed',
    config: {
      faceShape: 'sharp', ears: 'human', eyeStyle: 'glowing', browStyle: 'fierce', mouthStyle: 'grim',
      beard: 'none', mark: 'runes', outfit: 'shroud', outfitColor: '#28232d', trimColor: '#cbbda2',
      headwear: 'hood', bgStyle: 'void', bgColor: '#1a1521', accentColor: '#b487ed',
    },
  },

  // === ARTISANS & FOLK (8) ===
  {
    id: 'blacksmith',
    label: 'Master Blacksmith',
    archetype: 'Forge Artisan',
    group: 'artisans',
    bodyType: 'masculine',
    skinTone: '#b88964',
    hairStyle: 'short',
    hairColor: '#543526',
    eyeColor: '#8a6b3e',
    accent: '#e0894f',
    config: {
      faceShape: 'broad', ears: 'human', eyeStyle: 'weary', browStyle: 'stern', mouthStyle: 'stoic',
      beard: 'full', mark: 'soot', outfit: 'apron', outfitColor: '#5c3c28', trimColor: '#9e7f42',
      headwear: 'none', bgStyle: 'ember', bgColor: '#362119', accentColor: '#e0894f',
    },
  },
  {
    id: 'alchemist',
    label: 'Apothecary',
    archetype: 'Alchemist',
    group: 'artisans',
    bodyType: 'feminine',
    skinTone: '#c99770',
    hairStyle: 'bob',
    hairColor: '#422845',
    eyeColor: '#4b9e70',
    accent: '#57cf98',
    config: {
      faceShape: 'sharp', ears: 'human', eyeStyle: 'sharp', browStyle: 'arched', mouthStyle: 'smirk',
      beard: 'none', mark: 'soot', outfit: 'apron', outfitColor: '#2c4734', trimColor: '#a65d3b',
      headwear: 'bandana', bgStyle: 'keep', bgColor: '#202b28', accentColor: '#57cf98',
    },
  },
  {
    id: 'merchant',
    label: 'Guild Merchant',
    archetype: 'Trader & Broker',
    group: 'artisans',
    bodyType: 'masculine',
    skinTone: '#9d6c49',
    hairStyle: 'swept',
    hairColor: '#1b171d',
    eyeColor: '#d99e3a',
    accent: '#e0bc63',
    config: {
      faceShape: 'noble', ears: 'human', eyeStyle: 'sharp', browStyle: 'calm', mouthStyle: 'smirk',
      beard: 'mustache', mark: 'none', outfit: 'noble', outfitColor: '#6b2a2c', trimColor: '#c79a44',
      headwear: 'none', bgStyle: 'sunburst', bgColor: '#33261d', accentColor: '#e0bc63',
    },
  },
  {
    id: 'chef',
    label: 'Hearthkeeper',
    archetype: 'Tavern Chef',
    group: 'artisans',
    bodyType: 'masculine',
    skinTone: '#dbb290',
    hairStyle: 'short',
    hairColor: '#7a3521',
    eyeColor: '#8a6b3e',
    accent: '#e3a268',
    config: {
      faceShape: 'broad', ears: 'human', eyeStyle: 'determined', browStyle: 'calm', mouthStyle: 'smirk',
      beard: 'mustache', mark: 'freckles', outfit: 'apron', outfitColor: '#8a7e6a', trimColor: '#a65d3b',
      headwear: 'bandana', bgStyle: 'ember', bgColor: '#3b281c', accentColor: '#e3a268',
    },
  },
  {
    id: 'chronicler',
    label: 'Royal Chronicler',
    archetype: 'Archivist',
    group: 'artisans',
    bodyType: 'masculine',
    skinTone: '#e6c9b2',
    hairStyle: 'swept',
    hairColor: '#d7d1c4',
    eyeColor: '#6f92a6',
    accent: '#9eb2db',
    config: {
      faceShape: 'weathered', ears: 'human', eyeStyle: 'weary', browStyle: 'calm', mouthStyle: 'serene',
      beard: 'goatee', mark: 'none', outfit: 'robes', outfitColor: '#462c4d', trimColor: '#9aa1a8',
      headwear: 'none', bgStyle: 'keep', bgColor: '#242530', accentColor: '#9eb2db',
    },
  },
  {
    id: 'angler',
    label: 'Harbor Captain',
    archetype: 'Sea Angler',
    group: 'artisans',
    bodyType: 'masculine',
    skinTone: '#b88964',
    hairStyle: 'wild',
    hairColor: '#2e211b',
    eyeColor: '#6f92a6',
    accent: '#6fb5db',
    config: {
      faceShape: 'weathered', ears: 'human', eyeStyle: 'sharp', browStyle: 'stern', mouthStyle: 'grim',
      beard: 'braided', mark: 'nose_scar', outfit: 'tunic', outfitColor: '#314c54', trimColor: '#9e7f42',
      headwear: 'tricorne', bgStyle: 'moon', bgColor: '#1a262c', accentColor: '#6fb5db',
    },
  },
  {
    id: 'emissary',
    label: 'Court Emissary',
    archetype: 'Noble Envoy',
    group: 'artisans',
    bodyType: 'feminine',
    skinTone: '#e6c9b2',
    hairStyle: 'bob',
    hairColor: '#2e211b',
    eyeColor: '#8a6b3e',
    accent: '#dec06f',
    config: {
      faceShape: 'noble', ears: 'human', eyeStyle: 'determined', browStyle: 'arched', mouthStyle: 'serene',
      beard: 'none', mark: 'none', outfit: 'noble', outfitColor: '#393e47', trimColor: '#c79a44',
      headwear: 'circlet', bgStyle: 'keep', bgColor: '#2b2824', accentColor: '#dec06f',
    },
  },
  {
    id: 'wayfarer',
    label: 'Cloaked Wayfarer',
    archetype: 'Traveler',
    group: 'artisans',
    bodyType: 'masculine',
    skinTone: '#c99770',
    hairStyle: 'short',
    hairColor: '#2e211b',
    eyeColor: '#8a6b3e',
    accent: '#a9b7c9',
    config: {
      faceShape: 'sharp', ears: 'human', eyeStyle: 'weary', browStyle: 'calm', mouthStyle: 'stoic',
      beard: 'stubble', mark: 'eye_scar', outfit: 'cloak', outfitColor: '#3f3d3b', trimColor: '#9aa1a8',
      headwear: 'coif', bgStyle: 'void', bgColor: '#1f2229', accentColor: '#a9b7c9',
    },
  },
];

const PRESET_MAP = new Map<HeroPortraitId, ModularPortraitPreset>(
  MODULAR_PORTRAIT_PRESETS.map((p) => [p.id, p]),
);

// ============ Color helpers ============
export function sanitizeHex(input: string | undefined, fallback: string): string {
  if (typeof input !== 'string') return fallback;
  const trimmed = input.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = sanitizeHex(hex, '#808080').slice(1);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function shadeHex(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  if (factor < 0) {
    const t = 1 + factor;
    return rgbToHex(r * t, g * t, b * t);
  }
  return rgbToHex(r + (255 - r) * factor, g + (255 - g) * factor, b + (255 - b) * factor);
}

export function mixHex(a: string, b: string, weight: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const w = Math.max(0, Math.min(1, weight));
  return rgbToHex(r1 + (r2 - r1) * w, g1 + (g2 - g1) * w, b1 + (b2 - b1) * w);
}

// ============ Resolution & Preset Mapping ============
export interface ResolvedModularAppearance {
  bodyType: 'masculine' | 'feminine';
  skinTone: string;
  hairStyle: HairStyleId;
  hairColor: string;
  eyeColor: string;
  config: ModularPortraitConfig;
}

export function resolveModularAppearance(
  appearance: CharacterAppearance,
  fallbackStyle?: 'melee' | 'ranged' | 'magic',
): ResolvedModularAppearance {
  const presetFromId = appearance.heroPortraitId ? PRESET_MAP.get(appearance.heroPortraitId) : undefined;
  const fallbackId: HeroPortraitId =
    fallbackStyle === 'ranged'
      ? appearance.bodyType === 'feminine' ? 'female_ranged' : 'male_ranged'
      : fallbackStyle === 'magic'
        ? appearance.bodyType === 'feminine' ? 'female_magic' : 'male_magic'
        : appearance.bodyType === 'feminine' ? 'female_melee' : 'male_melee';
  const preset = presetFromId ?? PRESET_MAP.get(fallbackId) ?? MODULAR_PORTRAIT_PRESETS[0];

  const usingPresetFallback = !appearance.portraitConfig;
  const baseCfg = usingPresetFallback ? preset.config : { ...DEFAULT_MODULAR_PORTRAIT_CONFIG, ...appearance.portraitConfig };

  const rawHair = usingPresetFallback ? preset.hairStyle : appearance.hairStyle;
  const hairStyle: HairStyleId = rawHair === 'hooded' ? 'short' : rawHair;
  const headwear =
    !usingPresetFallback && rawHair === 'hooded' && baseCfg.headwear === 'none'
      ? 'hood'
      : baseCfg.headwear;

  return {
    bodyType: usingPresetFallback ? preset.bodyType : appearance.bodyType,
    skinTone: sanitizeHex(usingPresetFallback ? preset.skinTone : appearance.skinTone, '#d4a682'),
    hairStyle,
    hairColor: sanitizeHex(usingPresetFallback ? preset.hairColor : appearance.hairColor, '#2e211b'),
    eyeColor: sanitizeHex(usingPresetFallback ? preset.eyeColor : appearance.eyeColor, '#d99e3a'),
    config: {
      ...baseCfg,
      headwear,
      outfitColor: sanitizeHex(baseCfg.outfitColor, '#484d56'),
      trimColor: sanitizeHex(baseCfg.trimColor, '#c79a44'),
      bgColor: sanitizeHex(baseCfg.bgColor, '#25262e'),
      accentColor: sanitizeHex(baseCfg.accentColor, '#c79a44'),
    },
  };
}

// ============ Geometry Generators ============
function getFacePath(shape: ModularPortraitConfig['faceShape'], fem: boolean): string {
  const j = fem ? 3.5 : 0;
  switch (shape) {
    case 'broad':
      return `M${91 + j},98 Q${90 + j},70 128,68 Q${166 - j},70 ${165 - j},98 L${162 - j},128 Q${159 - j},148 ${145 - j * 0.4},156 Q128,162 ${111 + j * 0.4},156 Q${97 + j},148 ${94 + j},128 Z`;
    case 'noble':
      return `M${92 + j},98 Q${92 + j},68 128,67 Q${164 - j},68 ${164 - j},98 L${159 - j},127 Q${153 - j},148 128,161 Q${103 + j},148 ${97 + j},127 Z`;
    case 'weathered':
      return `M${91 + j},99 Q${91 + j},70 128,68 Q${165 - j},70 ${165 - j},99 L${162 - j},126 Q${156 - j},146 143,155 Q128,161 113,155 Q${100 + j},146 ${94 + j},126 Z`;
    case 'sharp':
    default:
      return `M${92 + j},98 Q${92 + j},69 128,68 Q${164 - j},69 ${164 - j},98 L${159 - j},128 Q${151 - j},147 128,160 Q${105 + j},147 ${97 + j},128 Z`;
  }
}

function renderBackdrop(cfg: ModularPortraitConfig): string {
  const bg = cfg.bgColor;
  const bgHi = shadeHex(bg, 0.22);
  const bgDeep = shadeHex(bg, -0.45);
  const accent = cfg.accentColor;

  let motif = '';
  switch (cfg.bgStyle) {
    case 'keep':
      motif = `
        <path d="M54,256 L54,116 A74,74 0 0,1 202,116 L202,256 Z" fill="${shadeHex(bg, -0.22)}" stroke="${INK_SOFT}" stroke-width="2"/>
        <path d="M68,256 L68,118 A60,60 0 0,1 188,118 L188,256" fill="none" stroke="${shadeHex(bg, 0.14)}" stroke-width="2" stroke-dasharray="12 6"/>
        <path d="M22,202 L22,146 L34,146 L34,156 L42,156 L42,146 L54,146 L54,202 Z" fill="${shadeHex(bg, -0.32)}"/>
        <path d="M202,202 L202,146 L214,146 L214,156 L222,156 L222,146 L234,146 L234,202 Z" fill="${shadeHex(bg, -0.32)}"/>
        <line x1="0" y1="202" x2="256" y2="202" stroke="${shadeHex(bg, -0.38)}" stroke-width="3"/>`;
      break;
    case 'moon':
      motif = `
        <circle cx="128" cy="106" r="68" fill="${mixHex(bg, accent, 0.14)}" stroke="${mixHex(bg, accent, 0.38)}" stroke-width="1.8"/>
        <circle cx="128" cy="106" r="56" fill="none" stroke="${mixHex(bg, accent, 0.25)}" stroke-width="1.2" stroke-dasharray="4 5"/>
        <path d="M108,56 A52,52 0 1,0 166,140 A42,42 0 1,1 108,56 Z" fill="${mixHex(bgHi, '#e2dfd7', 0.22)}" opacity="0.48"/>
        <g fill="${mixHex(accent, '#e8e4d8', 0.45)}" opacity="0.72">
          <path d="M44,54 L46,60 L52,62 L46,64 L44,70 L42,64 L36,62 L42,60 Z"/>
          <path d="M210,44 L211.5,48 L215.5,49.5 L211.5,51 L210,55 L208.5,51 L204.5,49.5 L208.5,48 Z"/>
          <circle cx="62" cy="96" r="1.8"/><circle cx="198" cy="88" r="2"/><circle cx="216" cy="118" r="1.5"/>
        </g>`;
      break;
    case 'ember':
      motif = `
        <ellipse cx="128" cy="212" rx="116" ry="76" fill="${mixHex(bg, '#c45a28', 0.3)}"/>
        <path d="M52,256 L52,118 A76,76 0 0,1 204,118 L204,256" fill="none" stroke="${mixHex(bg, '#c96a30', 0.24)}" stroke-width="2" opacity="0.5"/>
        <g stroke="${mixHex('#e07c38', accent, 0.35)}" stroke-width="2" opacity="0.28" fill="none">
          <path d="M36,210 Q28,170 42,130 Q54,96 40,62"/>
          <path d="M220,210 Q228,166 212,126 Q200,90 218,54"/>
        </g>
        <g fill="${mixHex('#f09142', accent, 0.35)}" opacity="0.72">
          <polygon points="44,148 48,141 50,150"/><polygon points="70,84 73,78 75,86"/>
          <polygon points="198,128 202,121 204,130"/><polygon points="184,72 187,66 189,74"/>
          <circle cx="34" cy="92" r="2"/><circle cx="216" cy="64" r="1.8"/><circle cx="164" cy="46" r="1.6"/>
        </g>`;
      break;
    case 'forest':
      motif = `
        <circle cx="128" cy="108" r="66" fill="${mixHex(bg, accent, 0.1)}" opacity="0.88"/>
        <g fill="${shadeHex(bg, -0.38)}">
          <path d="M12,256 L12,124 L30,144 L22,108 L38,128 L34,82 L50,126 L56,256 Z"/>
          <path d="M244,256 L244,120 L226,142 L234,102 L218,128 L222,80 L206,130 L200,256 Z"/>
          <path d="M68,256 L78,126 L88,256 Z" opacity="0.58"/>
          <path d="M188,256 L178,130 L168,256 Z" opacity="0.58"/>
        </g>`;
      break;
    case 'sunburst':
      motif = `
        <g stroke="${mixHex(bg, accent, 0.28)}" stroke-width="6" opacity="0.42">
          <line x1="128" y1="108" x2="128" y2="-10"/><line x1="128" y1="108" x2="190" y2="-10"/>
          <line x1="128" y1="108" x2="66" y2="-10"/><line x1="128" y1="108" x2="256" y2="26"/>
          <line x1="128" y1="108" x2="0" y2="26"/><line x1="128" y1="108" x2="266" y2="108"/>
          <line x1="128" y1="108" x2="-10" y2="108"/><line x1="128" y1="108" x2="256" y2="190"/>
          <line x1="128" y1="108" x2="0" y2="190"/>
        </g>
        <circle cx="128" cy="108" r="64" fill="none" stroke="${mixHex(bg, accent, 0.5)}" stroke-width="2.2"/>
        <circle cx="128" cy="108" r="76" fill="none" stroke="${mixHex(bg, accent, 0.28)}" stroke-width="1.3" stroke-dasharray="10 6"/>`;
      break;
    case 'void':
    default:
      motif = `
        <circle cx="128" cy="110" r="72" fill="none" stroke="${mixHex(bg, accent, 0.26)}" stroke-width="1.5"/>
        <path d="M56,110 L128,38 L200,110 L128,182 Z" fill="none" stroke="${mixHex(bg, accent, 0.16)}" stroke-width="1.3"/>
        <circle cx="128" cy="110" r="88" fill="none" stroke="${mixHex(bg, accent, 0.12)}" stroke-width="1" stroke-dasharray="6 8"/>`;
      break;
  }

  return `
    <rect width="256" height="256" rx="14" fill="url(#bgGrad)"/>
    <g clip-path="url(#frameClip)">
      <rect width="256" height="256" fill="url(#hatch)" opacity="0.34"/>
      ${motif}
    </g>
    <rect width="256" height="256" rx="14" fill="${bgDeep}" opacity="0.06"/>`;
}

function renderBackHair(res: ResolvedModularAppearance): string {
  const { hairStyle, hairColor, config } = res;
  if (config.headwear === 'greathelm') return '';
  if (hairStyle === 'bald' || hairStyle === 'short' || hairStyle === 'swept') return '';

  const dark = shadeHex(hairColor, -0.38);
  const mid = shadeHex(hairColor, -0.14);

  if (hairStyle === 'long') {
    return `
      <path d="M84,96 Q72,138 72,196 Q88,208 106,194 L106,128 Z" fill="${dark}" stroke="${INK}" stroke-width="2.6"/>
      <path d="M172,96 Q184,138 184,196 Q168,208 150,194 L150,128 Z" fill="${dark}" stroke="${INK}" stroke-width="2.6"/>
      <path d="M82,126 Q79,162 79,188 M174,126 Q177,162 177,188" fill="none" stroke="${mid}" stroke-width="2" opacity="0.65"/>`;
  }
  if (hairStyle === 'bob') {
    return `
      <path d="M84,92 Q72,128 80,158 Q96,164 102,150 L102,122 Z" fill="${dark}" stroke="${INK}" stroke-width="2.6"/>
      <path d="M172,92 Q184,128 176,158 Q160,164 154,150 L154,122 Z" fill="${dark}" stroke="${INK}" stroke-width="2.6"/>`;
  }
  if (hairStyle === 'braided') {
    return `
      <path d="M86,118 Q79,146 82,198 Q91,208 99,198 Q101,150 99,122 Z" fill="${dark}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M170,118 Q177,146 174,198 Q165,208 157,198 Q155,150 157,122 Z" fill="${dark}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M83,146 L97,154 M97,160 L83,168 M83,174 L97,182 M173,146 L159,154 M159,160 L173,168 M173,174 L159,182" stroke="${INK}" stroke-width="1.6"/>
      <rect x="81" y="186" width="18" height="5" rx="2" fill="${config.trimColor}" stroke="${INK}" stroke-width="1.4"/>
      <rect x="157" y="186" width="18" height="5" rx="2" fill="${config.trimColor}" stroke="${INK}" stroke-width="1.4"/>`;
  }
  if (hairStyle === 'ponytail') {
    return `
      <path d="M150,82 Q178,94 182,134 Q184,160 168,184 Q162,162 160,136 Q156,112 146,100 Z" fill="${dark}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M168,112 Q175,138 169,168" fill="none" stroke="${mid}" stroke-width="2" opacity="0.7"/>`;
  }
  if (hairStyle === 'wild') {
    return `
      <path d="M84,96 Q68,116 74,136 L68,154 Q86,154 90,168 L104,154 L102,102 Z" fill="${dark}" stroke="${INK}" stroke-width="2.6"/>
      <path d="M172,96 Q188,116 182,136 L188,154 Q170,154 166,168 L152,154 L154,102 Z" fill="${dark}" stroke="${INK}" stroke-width="2.6"/>`;
  }
  return '';
}

function renderBackHeadwear(res: ResolvedModularAppearance): string {
  const { config } = res;
  const col = config.outfitColor;
  const deep = shadeHex(col, -0.52);
  const dark = shadeHex(col, -0.26);

  if (config.headwear === 'hood') {
    return `
      <path d="M52,216 Q48,124 72,72 Q96,40 128,40 Q160,40 184,72 Q208,124 204,216 Z" fill="${dark}" stroke="${INK}" stroke-width="3"/>
      <path d="M78,194 Q70,124 84,80 Q100,54 128,54 Q156,54 172,80 Q186,124 178,194 Z" fill="${deep}" stroke="${INK}" stroke-width="2.2"/>`;
  }
  if (config.headwear === 'wizard_hat') {
    return `<ellipse cx="128" cy="84" rx="88" ry="16" fill="${shadeHex(col, -0.45)}" stroke="${INK}" stroke-width="2.8"/>`;
  }
  if (config.headwear === 'tricorne') {
    return `<path d="M42,88 Q128,46 214,88 L194,104 Q128,70 62,104 Z" fill="${shadeHex(col, -0.45)}" stroke="${INK}" stroke-width="2.6"/>`;
  }
  return '';
}

function renderOutfit(res: ResolvedModularAppearance): string {
  const { config, bodyType } = res;
  const fem = bodyType === 'feminine';
  const sx = fem ? 10 : 0;
  const col = config.outfitColor;
  const hi = shadeHex(col, 0.24);
  const sh = shadeHex(col, -0.32);
  const deep = shadeHex(col, -0.52);
  const trim = config.trimColor;
  const trimHi = shadeHex(trim, 0.28);
  const trimSh = shadeHex(trim, -0.34);

  const lSh = 28 + sx;
  const rSh = 228 - sx;

  switch (config.outfit) {
    case 'plate':
      return `
        <path d="M${lSh - 8},256 Q${lSh - 4},204 ${lSh + 36},184 Q96,170 128,170 Q160,170 ${rSh - 36},184 Q${rSh + 4},204 ${rSh + 8},256 Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
        <path d="M128,170 Q160,170 ${rSh - 36},184 Q${rSh + 4},204 ${rSh + 8},256 L128,256 Z" fill="${sh}" opacity="0.58"/>
        <path d="M88,174 Q128,196 168,174 L178,190 Q128,216 78,190 Z" fill="${hi}" stroke="${INK}" stroke-width="2.6"/>
        <path d="M82,190 Q128,214 174,190" fill="none" stroke="${trim}" stroke-width="3"/>
        <path d="M${lSh - 4},256 Q${lSh - 14},204 ${lSh + 22},182 Q${lSh + 58},176 ${lSh + 64},202 Q${lSh + 36},216 ${lSh + 34},256 Z" fill="${hi}" stroke="${INK}" stroke-width="2.8"/>
        <path d="M${lSh + 2},208 Q${lSh + 30},196 ${lSh + 56},206" fill="none" stroke="${trim}" stroke-width="3.2"/>
        <path d="M${rSh + 4},256 Q${rSh + 14},204 ${rSh - 22},182 Q${rSh - 58},176 ${rSh - 64},202 Q${rSh - 36},216 ${rSh - 34},256 Z" fill="${sh}" stroke="${INK}" stroke-width="2.8"/>
        <path d="M${rSh - 2},208 Q${rSh - 30},196 ${rSh - 56},206" fill="none" stroke="${trimSh}" stroke-width="3.2"/>
        <line x1="128" y1="204" x2="128" y2="256" stroke="${trim}" stroke-width="2.6"/>
        <path d="M104,218 L128,236 L152,218" fill="none" stroke="${trimHi}" stroke-width="2.2"/>
        <circle cx="${lSh + 18}" cy="222" r="2.6" fill="${trimHi}" stroke="${INK}" stroke-width="1"/>
        <circle cx="${rSh - 18}" cy="222" r="2.6" fill="${trimSh}" stroke="${INK}" stroke-width="1"/>
        <path d="M148,228 L166,248 M158,222 L174,240" stroke="${INK}" stroke-width="1.2" opacity="0.45"/>`;

    case 'leather':
      return `
        <path d="M${lSh},256 Q${lSh + 2},202 ${lSh + 40},184 Q96,172 128,172 Q160,172 ${rSh - 40},184 Q${rSh - 2},202 ${rSh},256 Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
        <path d="M128,172 Q160,172 ${rSh - 40},184 Q${rSh - 2},202 ${rSh},256 L128,256 Z" fill="${sh}" opacity="0.52"/>
        <path d="M102,174 L128,214 L154,174 Z" fill="${deep}" stroke="${INK}" stroke-width="2.2"/>
        <path d="M114,190 L142,190 M118,200 L138,200" stroke="${trim}" stroke-width="1.8"/>
        <path d="M${lSh + 36},184 L${lSh + 54},178 L184,256 L158,256 Z" fill="${shadeHex(col, -0.4)}" stroke="${INK}" stroke-width="2.5"/>
        <rect x="122" y="218" width="18" height="16" rx="2" fill="none" stroke="${trim}" stroke-width="3"/>
        <line x1="131" y1="218" x2="131" y2="234" stroke="${trimHi}" stroke-width="1.6"/>
        <path d="M${lSh + 14},204 Q${lSh + 38},188 ${lSh + 60},196" fill="none" stroke="${hi}" stroke-width="2.4" stroke-dasharray="5 5"/>
        <circle cx="${lSh + 26}" cy="204" r="2.6" fill="${trimHi}" stroke="${INK}" stroke-width="1"/>
        <circle cx="${lSh + 42}" cy="200" r="2.6" fill="${trimHi}" stroke="${INK}" stroke-width="1"/>
        <circle cx="${rSh - 26}" cy="204" r="2.6" fill="${trimSh}" stroke="${INK}" stroke-width="1"/>
        <circle cx="${rSh - 42}" cy="200" r="2.6" fill="${trimSh}" stroke="${INK}" stroke-width="1"/>`;

    case 'robes':
      return `
        <path d="M${lSh + 2},256 Q${lSh + 8},198 ${lSh + 44},182 Q98,170 128,170 Q158,170 ${rSh - 44},182 Q${rSh - 8},198 ${rSh - 2},256 Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
        <path d="M128,170 Q158,170 ${rSh - 44},182 Q${rSh - 8},198 ${rSh - 2},256 L128,256 Z" fill="${sh}" opacity="0.5"/>
        <path d="M88,174 L128,236 L168,174 L152,172 L128,214 L104,172 Z" fill="${shadeHex(col, -0.45)}" stroke="${INK}" stroke-width="2.2"/>
        <path d="M84,180 L118,256 L102,256 L68,192 Z" fill="${hi}" stroke="${INK}" stroke-width="2.4"/>
        <path d="M172,180 L138,256 L154,256 L188,192 Z" fill="${sh}" stroke="${INK}" stroke-width="2.4"/>
        <path d="M82,182 L114,256 M174,182 L142,256" fill="none" stroke="${trim}" stroke-width="2.8"/>
        <circle cx="128" cy="222" r="9" fill="${trim}" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="128" cy="222" r="4" fill="${config.accentColor}"/>
        <path d="M${lSh + 28},218 Q${lSh + 36},236 ${lSh + 34},256 M${rSh - 28},218 Q${rSh - 36},236 ${rSh - 34},256" fill="none" stroke="${INK}" stroke-width="1.6" opacity="0.5"/>`;

    case 'cloak':
      return `
        <path d="M${lSh - 8},256 Q${lSh - 6},196 ${lSh + 34},176 Q92,164 128,168 Q164,164 ${rSh - 34},176 Q${rSh + 6},196 ${rSh + 8},256 Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
        <path d="M128,168 Q164,164 ${rSh - 34},176 Q${rSh + 6},196 ${rSh + 8},256 L128,256 Z" fill="${sh}" opacity="0.52"/>
        <path d="M74,174 Q98,208 128,210 Q158,208 182,174 L200,204 Q158,236 128,234 Q98,236 56,204 Z" fill="${hi}" stroke="${INK}" stroke-width="2.6"/>
        <path d="M86,216 Q104,236 98,256 M170,216 Q152,236 158,256" fill="none" stroke="${INK}" stroke-width="2"/>
        <path d="M98,198 Q128,214 158,198" fill="none" stroke="${trim}" stroke-width="2.6"/>
        <polygon points="100,190 108,198 100,206 92,198" fill="${trimHi}" stroke="${INK}" stroke-width="2"/>
        <polygon points="156,190 164,198 156,206 148,198" fill="${trim}" stroke="${INK}" stroke-width="2"/>`;

    case 'apron':
      return `
        <path d="M${lSh + 4},256 Q${lSh + 6},202 ${lSh + 42},184 Q98,172 128,172 Q158,172 ${rSh - 42},184 Q${rSh - 6},202 ${rSh - 4},256 Z" fill="#5e5952" stroke="${INK}" stroke-width="3"/>
        <path d="M128,172 Q158,172 ${rSh - 42},184 Q${rSh - 6},202 ${rSh - 4},256 L128,256 Z" fill="#3a3632" opacity="0.5"/>
        <path d="M82,178 L96,176 L92,210 L164,210 L160,176 L174,178 L182,256 L74,256 Z" fill="${col}" stroke="${INK}" stroke-width="2.8"/>
        <path d="M128,210 L164,210 L182,256 L128,256 Z" fill="${sh}" opacity="0.48"/>
        <path d="M96,176 L104,210 M160,176 L152,210" stroke="${shadeHex(col, -0.4)}" stroke-width="3"/>
        <circle cx="96" cy="212" r="3" fill="${trim}" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="160" cy="212" r="3" fill="${trimSh}" stroke="${INK}" stroke-width="1.2"/>
        <line x1="88" y1="222" x2="168" y2="222" stroke="${hi}" stroke-width="1.4" stroke-dasharray="5 4" opacity="0.6"/>
        <path d="M108,174 L128,200 L148,174" fill="none" stroke="${INK}" stroke-width="2.2"/>`;

    case 'noble':
      return `
        <path d="M${lSh},256 Q${lSh + 4},198 ${lSh + 38},182 Q96,168 128,170 Q160,168 ${rSh - 38},182 Q${rSh - 4},198 ${rSh},256 Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
        <path d="M128,170 Q160,168 ${rSh - 38},182 Q${rSh - 4},198 ${rSh},256 L128,256 Z" fill="${sh}" opacity="0.52"/>
        <path d="M84,166 Q128,196 172,166 L182,190 Q128,220 74,190 Z" fill="${hi}" stroke="${INK}" stroke-width="2.8"/>
        <path d="M80,184 Q128,212 176,184" fill="none" stroke="${trim}" stroke-width="3.2"/>
        <path d="M102,198 Q128,214 154,198" fill="none" stroke="${trimHi}" stroke-width="1.8" stroke-dasharray="4 3"/>
        <ellipse cx="128" cy="216" rx="14" ry="8" fill="${trim}" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="128" cy="216" rx="6" ry="3.5" fill="${config.accentColor}"/>
        <circle cx="128" cy="236" r="2.8" fill="${trimHi}" stroke="${INK}" stroke-width="1.2"/>
        <circle cx="128" cy="249" r="2.8" fill="${trimHi}" stroke="${INK}" stroke-width="1.2"/>
        <path d="M74,196 L92,256 M182,196 L164,256" stroke="${trim}" stroke-width="2" opacity="0.7"/>`;

    case 'shroud':
      return `
        <path d="M${lSh - 8},256 Q${lSh - 6},198 ${lSh + 36},180 Q96,166 128,168 Q160,166 ${rSh - 36},180 Q${rSh + 6},198 ${rSh + 8},256 Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
        <path d="M128,168 Q160,166 ${rSh - 36},180 Q${rSh + 6},198 ${rSh + 8},256 L128,256 Z" fill="${deep}" opacity="0.65"/>
        <path d="M62,194 Q92,174 128,184 Q164,174 194,194 L182,216 L164,206 L152,226 L128,210 L104,226 L92,206 L74,216 Z" fill="${shadeHex(col, 0.14)}" stroke="${INK}" stroke-width="2.5"/>
        <path d="M108,214 Q128,224 148,214 M114,228 Q128,236 142,228 M120,242 Q128,248 136,242" fill="none" stroke="${trim}" stroke-width="4" stroke-linecap="round"/>
        <path d="M108,214 Q128,224 148,214 M114,228 Q128,236 142,228" fill="none" stroke="${INK}" stroke-width="1"/>`;

    case 'tunic':
    default:
      return `
        <path d="M${lSh + 4},256 Q${lSh + 6},202 ${lSh + 42},184 Q98,172 128,172 Q158,172 ${rSh - 42},184 Q${rSh - 6},202 ${rSh - 4},256 Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
        <path d="M128,172 Q158,172 ${rSh - 42},184 Q${rSh - 6},202 ${rSh - 4},256 L128,256 Z" fill="${sh}" opacity="0.5"/>
        <path d="M98,176 Q128,200 158,176" fill="none" stroke="${trim}" stroke-width="3"/>
        <path d="M128,192 L128,238" stroke="${deep}" stroke-width="3"/>
        <path d="M120,204 L136,204 M120,218 L136,218" stroke="${trim}" stroke-width="2"/>
        <path d="M74,186 Q128,212 182,186 L176,174 Q128,196 80,174 Z" fill="${shadeHex(col, -0.3)}" stroke="${INK}" stroke-width="2.4"/>`;
  }
}

function renderEyes(res: ResolvedModularAppearance): string {
  const { config, eyeColor, bodyType } = res;
  const fem = bodyType === 'feminine';
  const iris = sanitizeHex(eyeColor, '#d99e3a');
  const irisHi = shadeHex(iris, 0.5);
  const irisDark = shadeHex(iris, -0.38);

  const lX = 110;
  const rX = 146;
  const y = 114;

  if (config.eyeStyle === 'glowing') {
    const glow = shadeHex(iris, 0.4);
    return `
      <path d="M${lX - 12},${y - 3} Q${lX},${y - 10} ${lX + 11},${y - 1} Q${lX},${y + 9} ${lX - 12},${y - 3} Z" fill="#0d0a10"/>
      <path d="M${rX - 11},${y - 1} Q${rX},${y - 10} ${rX + 12},${y - 3} Q${rX},${y + 9} ${rX - 11},${y - 1} Z" fill="#0d0a10"/>
      <path d="M${lX - 8},${y} Q${lX},${y - 4.2} ${lX + 8},${y + 0.5} Q${lX},${y + 4.2} ${lX - 8},${y} Z" fill="${iris}"/>
      <path d="M${rX - 8},${y + 0.5} Q${rX},${y - 4.2} ${rX + 8},${y} Q${rX},${y + 4.2} ${rX - 8},${y + 0.5} Z" fill="${iris}"/>
      <ellipse cx="${lX}" cy="${y}" rx="4.2" ry="1.9" fill="${glow}"/>
      <ellipse cx="${rX}" cy="${y}" rx="4.2" ry="1.9" fill="${glow}"/>`;
  }

  const h = config.eyeStyle === 'sharp' ? 3.5 : config.eyeStyle === 'weary' ? 3.4 : 4.1;
  const lidTilt = config.eyeStyle === 'sharp' ? 1.2 : 0.4;
  const sclera = '#d9d0c0';
  const lash = fem ? 1 : 0;

  return `
    <!-- Sculpted shadowed sockets -->
    <path d="M${lX - 12},${y - 2} Q${lX},${y - 11} ${lX + 11},${y - 1} Q${lX},${y + 8} ${lX - 12},${y - 2} Z" fill="${INK}" opacity="0.34"/>
    <path d="M${rX - 11},${y - 1} Q${rX},${y - 11} ${rX + 12},${y - 2} Q${rX},${y + 8} ${rX - 11},${y - 1} Z" fill="${INK}" opacity="0.4"/>
    <!-- Left eye -->
    <path id="eyeL" d="M${lX - 9},${y - lidTilt} Q${lX},${y - h - 0.5} ${lX + 8.5},${y + 0.6} Q${lX},${y + h} ${lX - 9},${y - lidTilt} Z" fill="${sclera}" stroke="${INK}" stroke-width="${1.6 + lash * 0.4}"/>
    <clipPath id="clipEyeL"><path d="M${lX - 9},${y - lidTilt} Q${lX},${y - h - 0.5} ${lX + 8.5},${y + 0.6} Q${lX},${y + h} ${lX - 9},${y - lidTilt} Z"/></clipPath>
    <g clip-path="url(#clipEyeL)">
      <circle cx="${lX + 0.4}" cy="${y - 0.2}" r="4.1" fill="${irisDark}"/>
      <circle cx="${lX + 0.4}" cy="${y - 0.2}" r="2.9" fill="${iris}"/>
      <circle cx="${lX + 0.4}" cy="${y - 0.2}" r="1.4" fill="${INK}"/>
      <circle cx="${lX - 0.9}" cy="${y - 1.3}" r="0.9" fill="${irisHi}"/>
      <!-- Cast shadow from upper lid -->
      <rect x="${lX - 10}" y="${y - 6}" width="20" height="3.2" fill="${INK}" opacity="0.28"/>
    </g>
    <!-- Right eye -->
    <path d="M${rX - 8.5},${y + 0.6} Q${rX},${y - h - 0.5} ${rX + 9},${y - lidTilt} Q${rX},${y + h} ${rX - 8.5},${y + 0.6} Z" fill="${shadeHex(sclera, -0.1)}" stroke="${INK}" stroke-width="${1.6 + lash * 0.4}"/>
    <clipPath id="clipEyeR"><path d="M${rX - 8.5},${y + 0.6} Q${rX},${y - h - 0.5} ${rX + 9},${y - lidTilt} Q${rX},${y + h} ${rX - 8.5},${y + 0.6} Z"/></clipPath>
    <g clip-path="url(#clipEyeR)">
      <circle cx="${rX - 0.4}" cy="${y - 0.2}" r="4.1" fill="${irisDark}"/>
      <circle cx="${rX - 0.4}" cy="${y - 0.2}" r="2.9" fill="${iris}"/>
      <circle cx="${rX - 0.4}" cy="${y - 0.2}" r="1.4" fill="${INK}"/>
      <circle cx="${rX - 1.6}" cy="${y - 1.3}" r="0.9" fill="${irisHi}"/>
      <rect x="${rX - 10}" y="${y - 6}" width="20" height="3.2" fill="${INK}" opacity="0.34"/>
    </g>
    <!-- Heavy dark-fantasy upper lashes / lids -->
    <path d="M${lX - 9.8},${y - lidTilt - 0.4} Q${lX},${y - h - 1.6} ${lX + 9},${y + 0.4}" fill="none" stroke="${INK}" stroke-width="${2.5 + lash * 0.9}" stroke-linecap="round"/>
    <path d="M${rX - 9},${y + 0.4} Q${rX},${y - h - 1.6} ${rX + 9.8},${y - lidTilt - 0.4}" fill="none" stroke="${INK}" stroke-width="${2.5 + lash * 0.9}" stroke-linecap="round"/>
    ${config.eyeStyle === 'weary' ? `
      <path d="M${lX - 7},${y + 6.5} Q${lX},${y + 9} ${lX + 6.5},${y + 6.5}" fill="none" stroke="${INK}" stroke-width="1.4" opacity="0.52"/>
      <path d="M${rX - 6.5},${y + 6.5} Q${rX},${y + 9} ${rX + 7},${y + 6.5}" fill="none" stroke="${INK}" stroke-width="1.4" opacity="0.52"/>` : ''}`;
}

function renderBrows(res: ResolvedModularAppearance): string {
  const { config, hairColor, bodyType } = res;
  const fem = bodyType === 'feminine';
  const col = shadeHex(hairColor, -0.24);
  const w = fem ? 2.8 : 3.9;

  switch (config.browStyle) {
    case 'fierce':
      return `
        <path d="M98,103 L119,108.5" stroke="${INK}" stroke-width="${w + 1.4}" stroke-linecap="round"/>
        <path d="M98,103 L119,108.5" stroke="${col}" stroke-width="${w - 0.6}" stroke-linecap="round"/>
        <path d="M158,103 L137,108.5" stroke="${INK}" stroke-width="${w + 1.4}" stroke-linecap="round"/>
        <path d="M158,103 L137,108.5" stroke="${col}" stroke-width="${w - 0.6}" stroke-linecap="round"/>`;
    case 'arched':
      return `
        <path d="M98,106 Q110,99 120,105" fill="none" stroke="${INK}" stroke-width="${w + 1.1}" stroke-linecap="round"/>
        <path d="M98,106 Q110,99 120,105" fill="none" stroke="${col}" stroke-width="${w - 0.7}" stroke-linecap="round"/>
        <path d="M136,105 Q146,99 158,106" fill="none" stroke="${INK}" stroke-width="${w + 1.1}" stroke-linecap="round"/>
        <path d="M136,105 Q146,99 158,106" fill="none" stroke="${col}" stroke-width="${w - 0.7}" stroke-linecap="round"/>`;
    case 'calm':
      return `
        <path d="M98,104 Q109,102.5 119,105.5" fill="none" stroke="${INK}" stroke-width="${w + 1.1}" stroke-linecap="round"/>
        <path d="M98,104 Q109,102.5 119,105.5" fill="none" stroke="${col}" stroke-width="${w - 0.7}" stroke-linecap="round"/>
        <path d="M137,105.5 Q147,102.5 158,104" fill="none" stroke="${INK}" stroke-width="${w + 1.1}" stroke-linecap="round"/>
        <path d="M137,105.5 Q147,102.5 158,104" fill="none" stroke="${col}" stroke-width="${w - 0.7}" stroke-linecap="round"/>`;
    case 'stern':
    default:
      return `
        <path d="M98,104 L119,107" stroke="${INK}" stroke-width="${w + 1.3}" stroke-linecap="round"/>
        <path d="M98,104 L119,107" stroke="${col}" stroke-width="${w - 0.5}" stroke-linecap="round"/>
        <path d="M158,104 L137,107" stroke="${INK}" stroke-width="${w + 1.3}" stroke-linecap="round"/>
        <path d="M158,104 L137,107" stroke="${col}" stroke-width="${w - 0.5}" stroke-linecap="round"/>`;
  }
}

function renderNose(res: ResolvedModularAppearance): string {
  const { skinTone, bodyType } = res;
  const sh = shadeHex(skinTone, -0.34);
  const w = bodyType === 'feminine' ? 0.8 : 1;
  return `
    <!-- Clean right-side bridge shadow -->
    <path d="M128.5,112 L${128.5 + 5.5 * w},128 L128,131 L126,129 Z" fill="${sh}" opacity="0.55"/>
    <!-- Subtle inked bridge & underside -->
    <path d="M126.5,114 L${125.5},126" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" opacity="0.45"/>
    <path d="M${128 - 6.5 * w},128.5 Q128,132 ${128 + 6.5 * w},128.5" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="${128 - 3.6 * w}" cy="128.6" r="1.2" fill="${INK}" opacity="0.72"/>
    <circle cx="${128 + 3.6 * w}" cy="128.6" r="1.2" fill="${INK}" opacity="0.72"/>`;
}

function renderMouth(res: ResolvedModularAppearance): string {
  const { config, skinTone, bodyType } = res;
  const lipSh = shadeHex(skinTone, -0.38);
  const lipCol = bodyType === 'feminine' ? mixHex(skinTone, '#8d4347', 0.44) : lipSh;

  let line = '';
  switch (config.mouthStyle) {
    case 'smirk':
      line = `<path d="M119,142.5 Q128,143.5 137,139.5" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>`;
      break;
    case 'grim':
      line = `<path d="M118,143.5 Q128,140.5 138,143.5" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>`;
      break;
    case 'serene':
      line = `<path d="M119,141.5 Q128,144.2 137,141.5" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>`;
      break;
    case 'stoic':
    default:
      line = `<path d="M118.5,142 L137.5,142" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>`;
      break;
  }

  return `
    ${bodyType === 'feminine' ? `<ellipse cx="128" cy="142.2" rx="8.5" ry="2.8" fill="${lipCol}" opacity="0.62"/>` : ''}
    ${line}
    <path d="M123,146.5 Q128,148.5 133,146.5" fill="none" stroke="${lipSh}" stroke-width="1.9" stroke-linecap="round" opacity="0.68"/>`;
}

function renderMark(res: ResolvedModularAppearance): string {
  const { config } = res;
  const acc = config.accentColor;

  switch (config.mark) {
    case 'eye_scar':
      return `
        <path d="M107,99 L112,132" stroke="#5b282b" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M108.2,99 L113.2,132" stroke="#b87e74" stroke-width="1" stroke-linecap="round" opacity="0.68"/>
        <path d="M105,105 L110,104 M108,124 L113,123" stroke="${INK}" stroke-width="1.1"/>`;
    case 'nose_scar':
      return `
        <path d="M114,124 L142,122" stroke="#5b282b" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M115,125 L142,123" stroke="#c7958b" stroke-width="0.9" opacity="0.68"/>`;
    case 'warpaint':
      return `
        <path d="M97,121 L118,124 L114,132 L96,127 Z" fill="${mixHex('#293438', acc, 0.42)}" opacity="0.76"/>
        <path d="M159,121 L138,124 L142,132 L160,127 Z" fill="${mixHex('#293438', acc, 0.42)}" opacity="0.76"/>
        <path d="M128,84 L128,99" stroke="${mixHex('#293438', acc, 0.5)}" stroke-width="3" stroke-linecap="round" opacity="0.72"/>`;
    case 'runes':
      return `
        <g stroke="${acc}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.86">
          <path d="M128,83 L132,90 L128,97 L124,90 Z"/>
          <path d="M102,125 L108,131 L105,137"/>
          <path d="M154,125 L148,131 L151,137"/>
        </g>`;
    case 'soot':
      return `
        <ellipse cx="107" cy="128" rx="8.5" ry="4.5" fill="#1e1815" opacity="0.3" transform="rotate(-14 107 128)"/>
        <ellipse cx="150" cy="124" rx="9.5" ry="4" fill="#1e1815" opacity="0.34" transform="rotate(12 150 124)"/>
        <ellipse cx="136" cy="95" rx="6.5" ry="3" fill="#1e1815" opacity="0.25"/>`;
    case 'eyepatch':
      return `
        <path d="M90,96 L162,126" stroke="${INK}" stroke-width="3.2"/>
        <path d="M99,105 L121,106 L118,122 Q109,126 100,120 Z" fill="#231c20" stroke="${INK}" stroke-width="2.2"/>
        <path d="M104,109 L116,110" stroke="#52464c" stroke-width="1.2"/>`;
    case 'freckles':
      return `
        <g fill="#6b412c" opacity="0.54">
          <circle cx="107" cy="124" r="1.1"/><circle cx="112" cy="126" r="1"/><circle cx="110" cy="121" r="0.9"/>
          <circle cx="149" cy="124" r="1.1"/><circle cx="144" cy="126" r="1"/><circle cx="146" cy="121" r="0.9"/>
        </g>`;
    case 'none':
    default:
      return '';
  }
}

function renderBeard(res: ResolvedModularAppearance): string {
  const { config, hairColor } = res;
  if (config.beard === 'none') return '';

  const dark = shadeHex(hairColor, -0.28);
  const mid = hairColor;

  switch (config.beard) {
    case 'stubble':
      return `
        <path d="M99,128 Q98,154 128,160 Q158,154 157,128 Q148,144 128,144 Q108,144 99,128 Z" fill="${dark}" opacity="0.28"/>
        <path d="M116,136 Q128,133 140,136" fill="none" stroke="${dark}" stroke-width="3.6" opacity="0.26"/>`;
    case 'mustache':
      return `
        <path d="M110,138 Q122,131 128,136 Q134,131 146,138 Q138,142 128,139 Q118,142 110,138 Z" fill="${mid}" stroke="${INK}" stroke-width="2"/>
        <path d="M110,138 Q104,140 101,145 M146,138 Q152,140 155,145" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    case 'goatee':
      return `
        <path d="M112,138 Q122,131 128,136 Q134,131 144,138 Q136,142 128,139 Q120,142 112,138 Z" fill="${mid}" stroke="${INK}" stroke-width="1.8"/>
        <path d="M115,146 Q128,150 141,146 L138,164 Q128,174 118,164 Z" fill="${mid}" stroke="${INK}" stroke-width="2.4"/>
        <path d="M128,149 L128,169" stroke="${dark}" stroke-width="1.6"/>
        <path d="M106,151 Q112,158 117,156 M150,151 Q144,158 139,156" fill="none" stroke="${dark}" stroke-width="2" opacity="0.5"/>`;
    case 'full':
      return `
        <path d="M94,123 Q90,152 103,168 Q128,183 153,168 Q166,152 162,123 L153,130 Q147,148 128,149 Q109,148 103,130 Z" fill="${mid}" stroke="${INK}" stroke-width="2.8"/>
        <path d="M128,149 Q147,148 153,130 L162,123 Q166,152 153,168 Q141,177 128,179 Z" fill="${dark}" opacity="0.45"/>
        <path d="M111,138 Q122,131 128,136 Q134,131 145,138 Q136,142 128,140 Q120,142 111,138 Z" fill="${mid}" stroke="${INK}" stroke-width="1.8"/>
        <path d="M108,155 L111,168 M120,154 L121,173 M136,154 L135,173 M148,155 L145,168" stroke="${INK}" stroke-width="1.5" opacity="0.65"/>`;
    case 'braided':
      return `
        <path d="M95,123 Q91,152 108,167 L116,192 Q128,200 140,192 L148,167 Q165,152 161,123 L152,130 Q147,148 128,149 Q109,148 104,130 Z" fill="${mid}" stroke="${INK}" stroke-width="2.8"/>
        <path d="M128,149 L128,196 L140,192 L148,167 Q165,152 161,123 Z" fill="${dark}" opacity="0.42"/>
        <path d="M112,138 Q122,131 128,136 Q134,131 144,138 Q136,142 128,140 Q120,142 112,138 Z" fill="${mid}" stroke="${INK}" stroke-width="1.8"/>
        <path d="M118,166 L138,174 M138,166 L118,174 M118,178 L138,186" stroke="${INK}" stroke-width="1.6"/>
        <rect x="115" y="182" width="26" height="6" rx="2" fill="${config.trimColor}" stroke="${INK}" stroke-width="1.6"/>`;
    default:
      return '';
  }
}

function renderFrontHair(res: ResolvedModularAppearance): string {
  const { hairStyle, hairColor, config } = res;
  if (config.headwear === 'greathelm' || config.headwear === 'wizard_hat' || config.headwear === 'tricorne') {
    return '';
  }
  if (hairStyle === 'bald') return '';

  const hi = shadeHex(hairColor, 0.24);
  const sh = shadeHex(hairColor, -0.32);

  // Tucked fringe cleanly beneath hood / coif / horned_helm
  const tucked = config.headwear === 'hood' || config.headwear === 'coif' || config.headwear === 'horned_helm';
  if (tucked) {
    return `
      <path d="M90,94 Q104,78 128,78 Q152,78 166,94 L158,104 L148,92 L134,98 L120,88 L104,98 L94,104 Z" fill="${hairColor}" stroke="${INK}" stroke-width="2.4"/>`;
  }

  switch (hairStyle) {
    case 'short':
      return `
        <path d="M88,112 L86,92 Q86,62 128,57 Q170,62 170,92 L168,112 L160,98 L152,86 L140,94 L132,80 L114,94 L104,84 L95,98 Z" fill="${hairColor}" stroke="${INK}" stroke-width="2.7"/>
        <path d="M96,76 Q116,64 140,68" fill="none" stroke="${hi}" stroke-width="2.6" stroke-linecap="round" opacity="0.62"/>
        <path d="M142,72 Q156,76 164,88" fill="none" stroke="${sh}" stroke-width="2.2" opacity="0.72"/>`;

    case 'swept':
      return `
        <path d="M86,112 Q82,66 116,56 Q160,48 176,80 L170,112 L162,92 Q152,78 134,82 Q116,78 100,98 L94,114 Z" fill="${hairColor}" stroke="${INK}" stroke-width="2.7"/>
        <path d="M96,74 Q122,58 154,62" fill="none" stroke="${hi}" stroke-width="2.6" stroke-linecap="round" opacity="0.65"/>
        <path d="M110,80 Q134,70 160,76" fill="none" stroke="${sh}" stroke-width="1.8"/>`;

    case 'wild':
      return `
        <path d="M84,114 L78,86 L88,76 L92,58 L112,64 L126,50 L146,62 L166,58 L168,78 L178,90 L170,116 L160,94 L148,80 L138,94 L126,76 L114,94 L104,82 L94,96 Z" fill="${hairColor}" stroke="${INK}" stroke-width="2.7"/>
        <path d="M98,70 Q120,58 144,68" fill="none" stroke="${hi}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>`;

    case 'bob':
      return `
        <path d="M84,114 Q80,62 128,57 Q176,62 172,114 L162,102 Q154,82 128,80 Q102,82 94,102 Z" fill="${hairColor}" stroke="${INK}" stroke-width="2.7"/>
        <path d="M85,96 Q80,130 92,152 Q100,144 98,110 L93,96 Z" fill="${hairColor}" stroke="${INK}" stroke-width="2.3"/>
        <path d="M171,96 Q176,130 164,152 Q156,144 158,110 L163,96 Z" fill="${sh}" stroke="${INK}" stroke-width="2.3"/>
        <path d="M98,74 Q118,64 138,68" fill="none" stroke="${hi}" stroke-width="2.5" stroke-linecap="round" opacity="0.62"/>`;

    case 'long':
    case 'braided':
    case 'ponytail':
    default:
      return `
        <path d="M86,114 Q82,62 128,57 Q174,62 170,114 L161,98 Q154,80 134,82 Q112,80 95,98 Z" fill="${hairColor}" stroke="${INK}" stroke-width="2.7"/>
        <path d="M128,59 Q114,74 96,96" fill="none" stroke="${hi}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>
        <path d="M132,61 Q146,74 162,92" fill="none" stroke="${sh}" stroke-width="2" opacity="0.72"/>
        <path d="M92,94 Q88,118 96,134 M164,94 Q168,118 160,134" fill="none" stroke="${INK}" stroke-width="2"/>`;
  }
}

function renderGreathelm(res: ResolvedModularAppearance): string {
  const { config, eyeColor } = res;
  const col = config.outfitColor;
  const hi = shadeHex(col, 0.28);
  const sh = shadeHex(col, -0.36);
  const trim = config.trimColor;
  const trimHi = shadeHex(trim, 0.28);
  const glow = config.eyeStyle === 'glowing' ? sanitizeHex(eyeColor, '#d99e3a') : '#1c1718';

  return `
    <path d="M88,82 Q58,68 54,38 Q70,56 96,64 Z" fill="${shadeHex('#a89b85', -0.2)}" stroke="${INK}" stroke-width="2.8"/>
    <path d="M168,82 Q198,68 202,38 Q186,56 160,64 Z" fill="${shadeHex('#a89b85', -0.4)}" stroke="${INK}" stroke-width="2.8"/>
    <path d="M84,126 L84,96 Q84,54 128,50 Q172,54 172,96 L172,126 L154,164 L128,176 L102,164 Z" fill="${col}" stroke="${INK}" stroke-width="3.2"/>
    <path d="M128,50 Q172,54 172,96 L172,126 L154,164 L128,176 Z" fill="${sh}" opacity="0.58"/>
    <path d="M122,48 L128,42 L134,48 L134,174 L128,176 L122,174 Z" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    <path d="M84,92 Q128,82 172,92 L172,102 Q128,92 84,102 Z" fill="${trim}" stroke="${INK}" stroke-width="2"/>
    <path d="M90,104 L123,110 L123,120 L92,115 Z" fill="#0d0a0f" stroke="${INK}" stroke-width="1.8"/>
    <path d="M166,104 L133,110 L133,120 L164,115 Z" fill="#0d0a0f" stroke="${INK}" stroke-width="1.8"/>
    ${config.eyeStyle === 'glowing' ? `
      <line x1="99" y1="112" x2="117" y2="115" stroke="${glow}" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="157" y1="112" x2="139" y2="115" stroke="${glow}" stroke-width="3.5" stroke-linecap="round"/>` : ''}
    <path d="M104,132 L106,154 M113,134 L114,158 M143,134 L142,158 M152,132 L150,154" stroke="#0f0c11" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M94,76 Q104,60 120,58" fill="none" stroke="${hi}" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
    <circle cx="96" cy="96" r="2.2" fill="${trimHi}" stroke="${INK}" stroke-width="1"/>
    <circle cx="160" cy="96" r="2.2" fill="${trim}" stroke="${INK}" stroke-width="1"/>`;
}

function renderFrontHeadwear(res: ResolvedModularAppearance): string {
  const { config } = res;
  const col = config.outfitColor;
  const hi = shadeHex(col, 0.24);
  const sh = shadeHex(col, -0.35);
  const trim = config.trimColor;
  const trimHi = shadeHex(trim, 0.3);

  switch (config.headwear) {
    case 'none':
    case 'greathelm':
      return '';

    case 'hood':
      return `
        <!-- Deep outer cowl arch -->
        <path d="M56,210 Q50,122 76,72 Q98,42 128,42 Q158,42 180,72 Q206,122 200,210 L176,188 Q186,120 168,80 Q150,58 128,60 Q106,58 88,80 Q70,120 80,188 Z" fill="none" stroke="${INK}" stroke-width="2.8"/>
        <path d="M78,86 Q102,48 128,46 Q154,48 178,86 Q156,64 128,66 Q100,64 78,86 Z" fill="${hi}" stroke="${INK}" stroke-width="2.2"/>
        <path d="M88,82 Q128,68 168,82" fill="none" stroke="${trim}" stroke-width="2" opacity="0.55"/>
        <!-- Cast shadow across forehead -->
        <path d="M88,82 Q128,68 168,82 Q154,104 128,98 Q102,104 88,82 Z" fill="${INK}" opacity="0.44"/>`;

    case 'horned_helm':
      return `
        <path d="M88,78 Q60,64 56,36 Q72,54 98,64 Z" fill="#b8aa92" stroke="${INK}" stroke-width="2.8"/>
        <path d="M168,78 Q196,64 200,36 Q184,54 158,64 Z" fill="#8f826d" stroke="${INK}" stroke-width="2.8"/>
        <path d="M82,94 Q86,52 128,48 Q170,52 174,94 Q152,84 128,84 Q104,84 82,94 Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
        <path d="M128,48 Q170,52 174,94 Q152,84 128,84 Z" fill="${sh}" opacity="0.5"/>
        <path d="M80,94 Q128,80 176,94 L174,102 Q128,88 82,102 Z" fill="${trim}" stroke="${INK}" stroke-width="2.2"/>
        <path d="M124,88 L132,88 L130,115 L126,115 Z" fill="${trim}" stroke="${INK}" stroke-width="2"/>
        <circle cx="96" cy="94" r="2.2" fill="${trimHi}" stroke="${INK}" stroke-width="1"/>
        <circle cx="160" cy="94" r="2.2" fill="${trim}" stroke="${INK}" stroke-width="1"/>`;

    case 'coif':
      return `
        <path d="M74,186 Q68,108 88,74 Q106,50 128,50 Q150,50 168,74 Q188,108 182,186 L160,178 Q166,120 156,88 Q144,68 128,68 Q112,68 100,88 Q90,120 96,178 Z" fill="#4f5259" stroke="${INK}" stroke-width="3"/>
        <path d="M86,88 Q128,74 170,88" fill="none" stroke="${trim}" stroke-width="2.4"/>
        <path d="M82,114 L92,118 M80,128 L91,132 M80,142 L91,146 M174,114 L164,118 M176,128 L165,132 M176,142 L165,146" stroke="${INK}" stroke-width="1.6" opacity="0.6"/>`;

    case 'wizard_hat':
      return `
        <path d="M72,86 Q92,42 118,26 Q152,8 178,22 Q160,28 156,46 Q168,66 184,86 Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
        <path d="M128,26 Q152,8 178,22 Q160,28 156,46 Q168,66 184,86 L134,86 Z" fill="${sh}" opacity="0.5"/>
        <path d="M78,78 Q128,68 178,78 L182,88 Q128,78 74,88 Z" fill="${trim}" stroke="${INK}" stroke-width="2.2"/>
        <rect x="118" y="70" width="16" height="14" rx="2" fill="${trimHi}" stroke="${INK}" stroke-width="2"/>
        <rect x="122" y="74" width="8" height="6" fill="${col}"/>
        <path d="M40,84 Q128,112 216,84 Q128,98 40,84 Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
        <path d="M88,92 Q128,108 168,92 Q144,108 128,108 Q112,108 88,92 Z" fill="${INK}" opacity="0.38"/>`;

    case 'circlet':
      return `
        <path d="M86,89 Q128,79 170,89 L168,95 Q128,85 88,95 Z" fill="${trim}" stroke="${INK}" stroke-width="2.2"/>
        <polygon points="128,75 135,89 128,97 121,89" fill="${trimHi}" stroke="${INK}" stroke-width="2"/>
        <polygon points="128,80 131.5,89 128,93 124.5,89" fill="${config.accentColor}"/>
        <circle cx="104" cy="89" r="2.2" fill="${trimHi}"/>
        <circle cx="152" cy="89" r="2.2" fill="${trimHi}"/>`;

    case 'bandana':
      return `
        <path d="M84,94 Q128,78 172,94 L170,78 Q128,62 86,78 Z" fill="${col}" stroke="${INK}" stroke-width="2.6"/>
        <path d="M86,86 Q128,72 170,86" fill="none" stroke="${trim}" stroke-width="2.2"/>
        <path d="M168,88 L186,100 L178,110 L166,96 Z" fill="${sh}" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="168" cy="90" r="4.5" fill="${hi}" stroke="${INK}" stroke-width="2"/>`;

    case 'tricorne':
      return `
        <path d="M52,92 Q74,44 128,48 Q182,44 204,92 Q166,80 128,84 Q90,80 52,92 Z" fill="${col}" stroke="${INK}" stroke-width="3"/>
        <path d="M128,48 Q182,44 204,92 Q166,80 128,84 Z" fill="${sh}" opacity="0.5"/>
        <path d="M56,88 Q80,54 128,54 Q176,54 200,88" fill="none" stroke="${trim}" stroke-width="3"/>
        <circle cx="128" cy="68" r="4" fill="${trimHi}" stroke="${INK}" stroke-width="1.6"/>
        <path d="M88,88 Q128,100 168,88" fill="none" stroke="${INK}" stroke-width="3.2" opacity="0.45"/>`;

    case 'laurel':
      return `
        <g stroke="${INK}" stroke-width="1.4" fill="${trim}">
          <ellipse cx="94" cy="84" rx="8" ry="4" transform="rotate(-38 94 84)"/>
          <ellipse cx="104" cy="76" rx="8" ry="4" transform="rotate(-24 104 76)"/>
          <ellipse cx="116" cy="71" rx="8" ry="3.8" transform="rotate(-12 116 71)"/>
          <ellipse cx="162" cy="84" rx="8" ry="4" transform="rotate(38 162 84)" fill="${shadeHex(trim, -0.22)}"/>
          <ellipse cx="152" cy="76" rx="8" ry="4" transform="rotate(24 152 76)" fill="${shadeHex(trim, -0.22)}"/>
          <ellipse cx="140" cy="71" rx="8" ry="3.8" transform="rotate(12 140 71)" fill="${shadeHex(trim, -0.22)}"/>
        </g>
        <circle cx="128" cy="69" r="3.4" fill="${trimHi}" stroke="${INK}" stroke-width="1.4"/>`;
  }
}

export function renderModularPortraitSvg(
  appearance: CharacterAppearance,
  fallbackStyle?: 'melee' | 'ranged' | 'magic',
): string {
  const res = resolveModularAppearance(appearance, fallbackStyle);
  const { config, skinTone, bodyType } = res;
  const fem = bodyType === 'feminine';

  const bgHi = shadeHex(config.bgColor, 0.24);
  const bgDeep = shadeHex(config.bgColor, -0.46);
  const skinHi = shadeHex(skinTone, 0.16);
  const skinSh = shadeHex(skinTone, -0.28);
  const skinDeep = shadeHex(skinTone, -0.46);
  const trim = config.trimColor;
  const trimSh = shadeHex(trim, -0.35);

  const facePath = getFacePath(config.faceShape, fem);
  const neckW = fem ? 18 : 22;
  const showHead = config.headwear !== 'greathelm';

  const earsSvg =
    showHead && config.headwear !== 'coif' && config.headwear !== 'hood'
      ? config.ears === 'pointed'
        ? `
          <path d="M92,108 Q74,104 68,94 Q78,112 82,126 L94,126 Z" fill="${skinTone}" stroke="${INK}" stroke-width="2.5"/>
          <path d="M164,108 Q182,104 188,94 Q178,112 174,126 L162,126 Z" fill="${skinSh}" stroke="${INK}" stroke-width="2.5"/>`
        : `
          <ellipse cx="90" cy="117" rx="5.8" ry="10" fill="${skinTone}" stroke="${INK}" stroke-width="2.4"/>
          <ellipse cx="166" cy="117" rx="5.8" ry="10" fill="${skinSh}" stroke="${INK}" stroke-width="2.4"/>
          <path d="M90,113 Q88,117 91,121 M166,113 Q168,117 165,121" fill="none" stroke="${INK}" stroke-width="1.3" opacity="0.58"/>`
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs>
    <radialGradient id="bgGrad" cx="38%" cy="30%" r="78%">
      <stop offset="0%" stop-color="${bgHi}"/>
      <stop offset="68%" stop-color="${config.bgColor}"/>
      <stop offset="100%" stop-color="${bgDeep}"/>
    </radialGradient>
    <radialGradient id="vignette" cx="50%" cy="46%" r="64%">
      <stop offset="56%" stop-color="#0b080d" stop-opacity="0"/>
      <stop offset="100%" stop-color="#0b080d" stop-opacity="0.58"/>
    </radialGradient>
    <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="#0d0a10" stroke-width="1.1"/>
    </pattern>
    <clipPath id="frameClip">
      <rect width="256" height="256" rx="14"/>
    </clipPath>
    <clipPath id="faceClip">
      <path d="${facePath}"/>
    </clipPath>
  </defs>

  ${renderBackdrop(config)}

  <g clip-path="url(#frameClip)">
    ${renderBackHeadwear(res)}
    ${renderBackHair(res)}

    <!-- Neck & collarbone -->
    <path d="M${128 - neckW},144 L${128 + neckW},144 L${128 + neckW + 6},186 L${128 - neckW - 6},186 Z" fill="${skinTone}" stroke="${INK}" stroke-width="2.8"/>
    <path d="M128,144 L${128 + neckW},144 L${128 + neckW + 6},186 L128,186 Z" fill="${skinSh}" opacity="0.55"/>
    <ellipse cx="128" cy="158" rx="${neckW + 4}" ry="14" fill="${skinDeep}" opacity="0.58"/>

    ${renderOutfit(res)}

    ${
      showHead
        ? `
      ${earsSvg}
      <path d="${facePath}" fill="${skinTone}" stroke="${INK}" stroke-width="3"/>
      <g clip-path="url(#faceClip)">
        <ellipse cx="104" cy="94" rx="28" ry="26" fill="${skinHi}" opacity="0.34"/>
        <path d="M134,64 L174,64 L174,170 L124,170 Q146,144 148,116 Q148,88 134,64 Z" fill="${skinSh}" opacity="0.52"/>
        <path d="M84,96 Q128,108 172,96 L172,114 Q128,120 84,114 Z" fill="${skinDeep}" opacity="0.24"/>
        <g stroke="${INK}" stroke-width="1.1" opacity="0.26">
          <line x1="146" y1="128" x2="156" y2="136"/>
          <line x1="144" y1="133" x2="154" y2="141"/>
          <line x1="142" y1="138" x2="150" y2="145"/>
        </g>
      </g>
      <path d="${facePath}" fill="none" stroke="${INK}" stroke-width="3"/>

      ${renderMark(res)}
      ${renderEyes(res)}
      ${renderBrows(res)}
      ${renderNose(res)}
      ${renderMouth(res)}
      ${renderBeard(res)}
      ${renderFrontHair(res)}
      ${renderFrontHeadwear(res)}`
        : renderGreathelm(res)
    }

    <rect width="256" height="256" rx="14" fill="url(#vignette)" pointer-events="none"/>
  </g>

  <rect x="2" y="2" width="252" height="252" rx="12" fill="none" stroke="${INK}" stroke-width="4"/>
  <rect x="6" y="6" width="244" height="244" rx="9" fill="none" stroke="${trimSh}" stroke-width="1.4" opacity="0.72"/>
</svg>`;
}

const SVG_CACHE = new Map<string, string>();
const MAX_CACHE = 120;

export function renderModularPortraitDataUrl(
  appearance: CharacterAppearance,
  fallbackStyle?: 'melee' | 'ranged' | 'magic',
): string {
  const res = resolveModularAppearance(appearance, fallbackStyle);
  const key = JSON.stringify(res);
  const cached = SVG_CACHE.get(key);
  if (cached) return cached;

  const svg = renderModularPortraitSvg(appearance, fallbackStyle);
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  if (SVG_CACHE.size >= MAX_CACHE) {
    const firstKey = SVG_CACHE.keys().next().value;
    if (firstKey !== undefined) SVG_CACHE.delete(firstKey);
  }
  SVG_CACHE.set(key, url);
  return url;
}

export function applyPresetToAppearance(
  current: CharacterAppearance,
  preset: ModularPortraitPreset,
): CharacterAppearance {
  return {
    ...current,
    bodyType: preset.bodyType,
    skinTone: preset.skinTone,
    hairStyle: preset.hairStyle,
    hairColor: preset.hairColor,
    eyeColor: preset.eyeColor,
    heroPortraitId: preset.id,
    portraitMode: 'modular',
    portraitConfig: { ...preset.config },
  };
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomizeModularAppearance(current: CharacterAppearance): CharacterAppearance {
  const bodyType: 'masculine' | 'feminine' = Math.random() < 0.5 ? 'masculine' : 'feminine';
  const skin = pick(SKIN_TONES).value;
  const hair = pick(HAIR_COLORS).value;
  const eye = pick(EYE_COLORS).value;
  const outfitColor = pick(OUTFIT_COLORS).value;
  const trimColor = pick(TRIM_COLORS).value;
  const bgColor = pick(BG_COLORS).value;
  const accentColor = pick(TRIM_COLORS).value;

  const hairStyles: HairStyleId[] = bodyType === 'feminine'
    ? ['long', 'braided', 'ponytail', 'bob', 'swept', 'wild']
    : ['short', 'swept', 'wild', 'long', 'braided', 'bald'];
  const beardOptions: ModularPortraitConfig['beard'][] = bodyType === 'feminine'
    ? ['none']
    : ['none', 'stubble', 'goatee', 'full', 'braided', 'mustache'];

  return {
    ...current,
    bodyType,
    skinTone: skin,
    hairStyle: pick(hairStyles),
    hairColor: hair,
    eyeColor: eye,
    portraitMode: 'modular',
    portraitConfig: {
      faceShape: pick(['sharp', 'noble', 'broad', 'weathered'] as const),
      ears: Math.random() < 0.2 ? 'pointed' : 'human',
      eyeStyle: pick(['determined', 'sharp', 'weary', 'glowing'] as const),
      browStyle: pick(['stern', 'calm', 'fierce', 'arched'] as const),
      mouthStyle: pick(['stoic', 'smirk', 'grim', 'serene'] as const),
      beard: pick(beardOptions),
      mark: pick(['none', 'none', 'eye_scar', 'nose_scar', 'warpaint', 'runes', 'soot', 'eyepatch', 'freckles'] as const),
      outfit: pick(['plate', 'leather', 'robes', 'cloak', 'apron', 'noble', 'shroud', 'tunic'] as const),
      outfitColor,
      trimColor,
      headwear: pick(['none', 'none', 'hood', 'greathelm', 'horned_helm', 'coif', 'wizard_hat', 'circlet', 'bandana', 'tricorne', 'laurel'] as const),
      bgStyle: pick(['keep', 'moon', 'ember', 'forest', 'sunburst', 'void'] as const),
      bgColor,
      accentColor,
    },
  };
}
