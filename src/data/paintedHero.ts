import type {
  ArmorTintId,
  AutoOutfitMode,
  CharacterAppearance,
  CombatStyle,
  EquipmentLoadout,
  HeroPortraitId,
  ItemDef,
  PaintedHeadId,
  PaintedHeroConfig,
  PaintedOutfitId,
  PortraitAuraId,
  PortraitBackdropStyle,
  PortraitFrameId,
} from '../types/game';

export interface PaintedHeadDef {
  id: PaintedHeadId;
  label: string;
  category: 'helms' | 'faces';
  recommendedBuild: 'masculine' | 'feminine';
  src: string;
  offsetX: number;
  offsetY: number;
  scale: number;
}

export interface PaintedBodyDef {
  key: `${'masculine' | 'feminine'}_${PaintedOutfitId}`;
  bodyType: 'masculine' | 'feminine';
  outfitId: PaintedOutfitId;
  src: string;
  neckX: number;
  neckY: number;
  headScale: number;
  weaponHand: { x: number; y: number };
}

export interface PaintedOutfitMeta {
  id: PaintedOutfitId;
  label: string;
  desc: string;
}

export interface ArmorTintDef {
  id: ArmorTintId;
  label: string;
  swatch: string;
  tintHex: string;
  opacity: number;
  bossUnlockId?: string;
}

export const PAINTED_HEADS: PaintedHeadDef[] = [
  // Helms, Hoods & Hats (12)
  { id: 'greathelm', label: 'Iron Greathelm', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_greathelm.png', offsetX: 1, offsetY: 6, scale: 1.0 },
  { id: 'horned', label: 'Horned Helm', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_horned.png', offsetX: 1, offsetY: 6, scale: 1.18 },
  { id: 'ranger_hood', label: 'Ranger Hood', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_ranger_hood.png', offsetX: 1, offsetY: 8, scale: 1.06 },
  { id: 'necro_cowl', label: 'Grave Cowl', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_necro_cowl.png', offsetX: 1, offsetY: 8, scale: 1.06 },
  { id: 'wizard_hat', label: 'Wizard Hat', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_wizard_hat.png', offsetX: 1, offsetY: 8, scale: 1.18 },
  { id: 'coif', label: 'Chain Coif', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_coif.png', offsetX: 1, offsetY: 6, scale: 1.0 },
  { id: 'tricorne', label: 'Captain Tricorne', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_tricorne.png', offsetX: 1, offsetY: 6, scale: 1.16 },
  { id: 'bandana', label: 'Rogue Bandana', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_bandana.png', offsetX: 1, offsetY: 6, scale: 0.98 },
  { id: 'valkyrie', label: 'Valkyrie Helm', category: 'helms', recommendedBuild: 'feminine', src: './assets/sprites/hero_parts/head_valkyrie.png', offsetX: 1, offsetY: 6, scale: 1.14 },
  { id: 'crown', label: 'Sovereign Crown', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_crown.png', offsetX: 2, offsetY: 8, scale: 1.08 },
  { id: 'plague_mask', label: 'Plague Mask', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_plague_mask.png', offsetX: 2, offsetY: 8, scale: 1.06 },
  { id: 'assassin_mask', label: 'Shadow Mask', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_assassin_mask.png', offsetX: 2, offsetY: 8, scale: 1.04 },

  // Unhelmeted Faces (12)
  { id: 'm_veteran', label: 'Veteran Warrior', category: 'faces', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_m_veteran.png', offsetX: 4, offsetY: 11, scale: 0.96 },
  { id: 'm_paladin', label: 'Dawn Templar', category: 'faces', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_m_paladin.png', offsetX: 4, offsetY: 11, scale: 0.98 },
  { id: 'm_smith', label: 'Forge Smith', category: 'faces', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_m_smith.png', offsetX: 4, offsetY: 11, scale: 0.98 },
  { id: 'm_elder', label: 'Elder Scholar', category: 'faces', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_m_elder.png', offsetX: 4, offsetY: 11, scale: 0.98 },
  { id: 'm_berserker', label: 'Scarred Berserker', category: 'faces', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_m_berserker.png', offsetX: 4, offsetY: 11, scale: 0.98 },
  { id: 'm_nomad', label: 'Desert Nomad', category: 'faces', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_m_nomad.png', offsetX: 3, offsetY: 10, scale: 1.0 },
  { id: 'm_dwarf_elder', label: 'Runeforge Elder', category: 'faces', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_m_dwarf_elder.png', offsetX: 4, offsetY: 11, scale: 1.0 },
  { id: 'f_maiden', label: 'Shieldmaiden', category: 'faces', recommendedBuild: 'feminine', src: './assets/sprites/hero_parts/head_f_maiden.png', offsetX: 4, offsetY: 11, scale: 0.94 },
  { id: 'f_huntress', label: 'Grove Huntress', category: 'faces', recommendedBuild: 'feminine', src: './assets/sprites/hero_parts/head_f_huntress.png', offsetX: 4, offsetY: 11, scale: 0.96 },
  { id: 'f_mystic', label: 'Star Mystic', category: 'faces', recommendedBuild: 'feminine', src: './assets/sprites/hero_parts/head_f_mystic.png', offsetX: 4, offsetY: 11, scale: 0.96 },
  { id: 'f_envoy', label: 'Court Envoy', category: 'faces', recommendedBuild: 'feminine', src: './assets/sprites/hero_parts/head_f_envoy.png', offsetX: 4, offsetY: 11, scale: 0.94 },
  { id: 'f_silver_mystic', label: 'Silver Oracle', category: 'faces', recommendedBuild: 'feminine', src: './assets/sprites/hero_parts/head_f_silver_mystic.png', offsetX: 4, offsetY: 11, scale: 0.96 },
];

export const PAINTED_OUTFITS: PaintedOutfitMeta[] = [
  { id: 'plate', label: 'Iron Plate', desc: 'Fluted steel armor & battle cape' },
  { id: 'paladin', label: 'Royal Paladin', desc: 'Gilded steel plate & crimson tabard' },
  { id: 'leather', label: 'Ranger Leather', desc: 'Forest jerkin & bandolier' },
  { id: 'assassin', label: 'Shadow Cloak', desc: 'Dark brigandine & layered mantle' },
  { id: 'robes', label: 'Arcane Robes', desc: 'Layered battle-mage coat' },
  { id: 'apron', label: 'Forge Apron', desc: 'Heavy leather smithing garb' },
  { id: 'noble', label: 'Noble Coat', desc: 'Tailored oxblood court attire' },
  { id: 'shroud', label: 'Grave Shroud', desc: 'Tattered cloak & bone clasps' },
];

export const PAINTED_BODIES: PaintedBodyDef[] = [
  // Masculine (8)
  { key: 'masculine_plate', bodyType: 'masculine', outfitId: 'plate', src: './assets/sprites/hero_parts/body_m_plate.png', neckX: 201, neckY: 79, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_paladin', bodyType: 'masculine', outfitId: 'paladin', src: './assets/sprites/hero_parts/body_m_paladin.png', neckX: 201, neckY: 73, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_leather', bodyType: 'masculine', outfitId: 'leather', src: './assets/sprites/hero_parts/body_m_leather.png', neckX: 201, neckY: 80, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_assassin', bodyType: 'masculine', outfitId: 'assassin', src: './assets/sprites/hero_parts/body_m_assassin.png', neckX: 201, neckY: 73, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_robes', bodyType: 'masculine', outfitId: 'robes', src: './assets/sprites/hero_parts/body_m_robes.png', neckX: 193, neckY: 80, headScale: 0.45, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_apron', bodyType: 'masculine', outfitId: 'apron', src: './assets/sprites/hero_parts/body_m_apron.png', neckX: 191, neckY: 80, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_noble', bodyType: 'masculine', outfitId: 'noble', src: './assets/sprites/hero_parts/body_m_noble.png', neckX: 194, neckY: 80, headScale: 0.45, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_shroud', bodyType: 'masculine', outfitId: 'shroud', src: './assets/sprites/hero_parts/body_m_shroud.png', neckX: 202, neckY: 80, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  // Feminine (8)
  { key: 'feminine_plate', bodyType: 'feminine', outfitId: 'plate', src: './assets/sprites/hero_parts/body_f_plate.png', neckX: 201, neckY: 79, headScale: 0.44, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_paladin', bodyType: 'feminine', outfitId: 'paladin', src: './assets/sprites/hero_parts/body_f_paladin.png', neckX: 205, neckY: 73, headScale: 0.44, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_leather', bodyType: 'feminine', outfitId: 'leather', src: './assets/sprites/hero_parts/body_f_leather.png', neckX: 196, neckY: 80, headScale: 0.44, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_assassin', bodyType: 'feminine', outfitId: 'assassin', src: './assets/sprites/hero_parts/body_f_assassin.png', neckX: 204, neckY: 73, headScale: 0.44, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_robes', bodyType: 'feminine', outfitId: 'robes', src: './assets/sprites/hero_parts/body_f_robes.png', neckX: 195, neckY: 80, headScale: 0.43, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_apron', bodyType: 'feminine', outfitId: 'apron', src: './assets/sprites/hero_parts/body_f_apron.png', neckX: 189, neckY: 80, headScale: 0.44, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_noble', bodyType: 'feminine', outfitId: 'noble', src: './assets/sprites/hero_parts/body_f_noble.png', neckX: 192, neckY: 80, headScale: 0.43, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_shroud', bodyType: 'feminine', outfitId: 'shroud', src: './assets/sprites/hero_parts/body_f_shroud.png', neckX: 201, neckY: 79, headScale: 0.44, weaponHand: { x: 250, y: 184 } },
];

export const ARMOR_TINTS: ArmorTintDef[] = [
  { id: 'original', label: 'Original', swatch: '#595e66', tintHex: '#000000', opacity: 0 },
  { id: 'obsidian', label: 'Obsidian', swatch: '#282b33', tintHex: '#353944', opacity: 0.72 },
  { id: 'crimson', label: 'Blood Iron', swatch: '#7c2b2e', tintHex: '#9e2e34', opacity: 0.52 },
  { id: 'emerald', label: 'Pine', swatch: '#2c593c', tintHex: '#327848', opacity: 0.48 },
  { id: 'sapphire', label: 'Cobalt', swatch: '#2a486e', tintHex: '#325f99', opacity: 0.52 },
  { id: 'gilded', label: 'Gilded', swatch: '#9c7835', tintHex: '#c29238', opacity: 0.46 },
  { id: 'amethyst', label: 'Hexed', swatch: '#5a3875', tintHex: '#734499', opacity: 0.52 },
  { id: 'ash', label: 'Ashen', swatch: '#7a756f', tintHex: '#807a73', opacity: 0.65 },
  { id: 'froststeel', label: 'Froststeel', swatch: '#7aa4bf', tintHex: '#7ec4e8', opacity: 0.48 },
  { id: 'copper', label: 'Copper', swatch: '#a35d3b', tintHex: '#c46a3e', opacity: 0.48 },
  { id: 'royal_purple', label: 'Royal', swatch: '#6d3187', tintHex: '#8f3fb5', opacity: 0.50 },
  { id: 'moss', label: 'Moss', swatch: '#536b3e', tintHex: '#6a8a49', opacity: 0.46 },
  { id: 'ivory', label: 'Ivory', swatch: '#c9c2b2', tintHex: '#e6dfd0', opacity: 0.56 },
  { id: 'rose_gold', label: 'Rose Gold', swatch: '#b87b75', tintHex: '#d98f86', opacity: 0.48 },
  // Boss Trophy Tints (unlocked permanently on 1st World Boss kill)
  { id: 'doomforged', label: 'Doomforged', swatch: '#991b2b', tintHex: '#d9384a', opacity: 0.62, bossUnlockId: 'wb_kaelor' },
  { id: 'worldeater_magma', label: 'Worldeater Magma', swatch: '#c2410c', tintHex: '#ff5a26', opacity: 0.58, bossUnlockId: 'wb_malakor' },
  { id: 'veil_eclipse', label: 'Veil Eclipse', swatch: '#581c87', tintHex: '#a855f7', opacity: 0.6, bossUnlockId: 'wb_nyxara' },
  { id: 'chrono_gold', label: 'Chrono Gold', swatch: '#b4831a', tintHex: '#ffd766', opacity: 0.56, bossUnlockId: 'wb_aurelion' },
];

export const PORTRAIT_AURAS: Array<{ id: PortraitAuraId; label: string; color: string }> = [
  { id: 'none', label: 'None', color: 'transparent' },
  { id: 'embers', label: 'Embers', color: '#f28b3c' },
  { id: 'frost', label: 'Frost', color: '#78d4ff' },
  { id: 'arcane', label: 'Arcane', color: '#b487ff' },
  { id: 'holy', label: 'Dawn Halo', color: '#ffd978' },
  { id: 'shadow', label: 'Shadow Mist', color: '#6b4f96' },
];

export const PORTRAIT_BACKDROPS = {
  styles: [
    { id: 'keep' as PortraitBackdropStyle, label: 'Keep Arch' },
    { id: 'moon' as PortraitBackdropStyle, label: 'Night Moon' },
    { id: 'ember' as PortraitBackdropStyle, label: 'Forge Glow' },
    { id: 'forest' as PortraitBackdropStyle, label: 'Pinewood' },
    { id: 'sunburst' as PortraitBackdropStyle, label: 'Sunburst' },
    { id: 'void' as PortraitBackdropStyle, label: 'Shadow Void' },
    { id: 'nebula' as PortraitBackdropStyle, label: 'Astral Nebula' },
    { id: 'frostpeak' as PortraitBackdropStyle, label: 'Frost Peak' },
    { id: 'throne' as PortraitBackdropStyle, label: 'Sundered Throne' },
    { id: 'eclipse' as PortraitBackdropStyle, label: 'Crimson Eclipse' },
    // Boss Trophy Backdrops (unlocked permanently on 1st World Boss kill)
    { id: 'ashen_throne' as PortraitBackdropStyle, label: 'Ashen Citadel', bossUnlockId: 'wb_morvane' },
    { id: 'void_rift' as PortraitBackdropStyle, label: 'Void Singularity', bossUnlockId: 'wb_azhurak' },
    { id: 'tempest_spire' as PortraitBackdropStyle, label: 'Tempest Eye', bossUnlockId: 'wb_veyla' },
    { id: 'star_forge' as PortraitBackdropStyle, label: 'Starlight Orrery', bossUnlockId: 'wb_thalor' },
  ] as Array<{ id: PortraitBackdropStyle; label: string; bossUnlockId?: string }>,
  colors: [
    { label: 'Dungeon Slate', value: '#22242c' },
    { label: 'Torch Umber', value: '#33231a' },
    { label: 'Blood Keep', value: '#361d22' },
    { label: 'Pine Shadow', value: '#1b2922' },
    { label: 'Night Indigo', value: '#1d2133' },
    { label: 'Hexed Violet', value: '#291d33' },
    { label: 'Aged Parchment', value: '#423628' },
    { label: 'Abyss', value: '#15151a' },
    { label: 'Astral Navy', value: '#121830' },
    { label: 'Glacier Slate', value: '#1b2a36' },
    { label: 'Crimson Ash', value: '#2e161b' },
    { label: 'Gilded Obsidian', value: '#1f1b16' },
  ],
};

export const HEAD_MAP = new Map<PaintedHeadId, PaintedHeadDef>(PAINTED_HEADS.map((h) => [h.id, h]));
export const BODY_MAP = new Map<string, PaintedBodyDef>(PAINTED_BODIES.map((b) => [b.key, b]));
export const TINT_MAP = new Map<ArmorTintId, ArmorTintDef>(ARMOR_TINTS.map((t) => [t.id, t]));

export const DEFAULT_PAINTED_HERO_CONFIG: PaintedHeroConfig = {
  headId: 'greathelm',
  outfitId: 'plate',
  armorTint: 'original',
  helmTint: 'original',
  matchHelmArmorTint: true,
  autoOutfitMode: 'both',
  bgStyle: 'keep',
  bgColor: '#22242c',
  portraitFrame: 'none',
  portraitAura: 'none',
};

export function outfitForCombatStyle(style: CombatStyle): PaintedOutfitId {
  if (style === 'ranged') return 'leather';
  if (style === 'magic') return 'robes';
  return 'plate';
}

export function getGearOutfitStyle(
  activeLoadout: { body?: string | null; legs?: string | null; weapon?: string | null } | undefined,
  fallbackStyle: CombatStyle,
  itemsById: Record<
    string,
    {
      stats?: {
        combatStyle?: CombatStyle;
        attackBonus?: number;
        strengthBonus?: number;
        rangedAttack?: number;
        rangedStrength?: number;
        magicAttack?: number;
        magicDamagePct?: number;
      };
      modifiers?: {
        meleeDamagePct?: number;
        rangedDamagePct?: number;
        magicDamagePct?: number;
      };
    } | undefined
  >,
): CombatStyle {
  if (activeLoadout) {
    for (const slotId of [activeLoadout.body, activeLoadout.legs, activeLoadout.weapon]) {
      if (!slotId) continue;
      const item = itemsById[slotId];
      const stats = item?.stats;
      const mods = item?.modifiers;
      if (stats?.combatStyle) return stats.combatStyle;
      const me = (stats?.attackBonus ?? 0) > 0 || (stats?.strengthBonus ?? 0) > 0 || (mods?.meleeDamagePct ?? 0) > 0;
      const ra = (stats?.rangedAttack ?? 0) > 0 || (stats?.rangedStrength ?? 0) > 0 || (mods?.rangedDamagePct ?? 0) > 0;
      const ma = (stats?.magicAttack ?? 0) > 0 || (stats?.magicDamagePct ?? 0) > 0 || (mods?.magicDamagePct ?? 0) > 0;
      const count = (me ? 1 : 0) + (ra ? 1 : 0) + (ma ? 1 : 0);
      if (count === 1) {
        if (me) return 'melee';
        if (ra) return 'ranged';
        if (ma) return 'magic';
      }
    }
  }
  return fallbackStyle;
}

export interface PaintedHeroPreset {
  id: HeroPortraitId;
  label: string;
  archetype: string;
  group: 'warriors' | 'artisans';
  bodyType: 'masculine' | 'feminine';
  accent: string;
  config: PaintedHeroConfig;
}

export const PAINTED_HERO_PRESETS: PaintedHeroPreset[] = [
  // Warriors (14)
  { id: 'male_melee', label: 'Vanguard Knight', archetype: 'Armored Warrior', group: 'warriors', bodyType: 'masculine', accent: '#d4a84f', config: { headId: 'greathelm', outfitId: 'plate', armorTint: 'original', bgStyle: 'keep', bgColor: '#22242c' } },
  { id: 'female_melee', label: 'Shieldmaiden', archetype: 'Steel Guardian', group: 'warriors', bodyType: 'feminine', accent: '#e07a5f', config: { headId: 'f_maiden', outfitId: 'plate', armorTint: 'obsidian', bgStyle: 'ember', bgColor: '#33201c' } },
  { id: 'valkyrie', label: 'Dawn Valkyrie', archetype: 'Winged Champion', group: 'warriors', bodyType: 'feminine', accent: '#f2cc76', config: { headId: 'valkyrie', outfitId: 'paladin', armorTint: 'ivory', bgStyle: 'sunburst', bgColor: '#2e271c', portraitAura: 'holy', portraitFrame: 'iron' } },
  { id: 'sovereign', label: 'High Sovereign', archetype: 'Crowned Monarch', group: 'warriors', bodyType: 'masculine', accent: '#ffd670', config: { headId: 'crown', outfitId: 'paladin', armorTint: 'original', bgStyle: 'throne', bgColor: '#2e161b', portraitAura: 'holy' } },
  { id: 'male_ranged', label: 'Wildland Ranger', archetype: 'Bowman', group: 'warriors', bodyType: 'masculine', accent: '#4fbf84', config: { headId: 'ranger_hood', outfitId: 'leather', armorTint: 'emerald', bgStyle: 'forest', bgColor: '#1b2922' } },
  { id: 'female_ranged', label: 'Grove Huntress', archetype: 'Sharpshooter', group: 'warriors', bodyType: 'feminine', accent: '#63d499', config: { headId: 'f_huntress', outfitId: 'leather', armorTint: 'original', bgStyle: 'forest', bgColor: '#1e2c24' } },
  { id: 'male_magic', label: 'Arcane Scholar', archetype: 'Spellweaver', group: 'warriors', bodyType: 'masculine', accent: '#a27ae8', config: { headId: 'wizard_hat', outfitId: 'robes', armorTint: 'sapphire', bgStyle: 'moon', bgColor: '#1d2030' } },
  { id: 'female_magic', label: 'Star Sorceress', archetype: 'Mystic', group: 'warriors', bodyType: 'feminine', accent: '#b89af5', config: { headId: 'f_mystic', outfitId: 'robes', armorTint: 'amethyst', bgStyle: 'moon', bgColor: '#241c33' } },
  { id: 'paladin', label: 'Radiant Paladin', archetype: 'Dawn Templar', group: 'warriors', bodyType: 'masculine', accent: '#e8c468', config: { headId: 'm_paladin', outfitId: 'paladin', armorTint: 'gilded', bgStyle: 'sunburst', bgColor: '#382b1a' } },
  { id: 'rogue', label: 'Shadow Rogue', archetype: 'Nightblade', group: 'warriors', bodyType: 'masculine', accent: '#6fb5db', config: { headId: 'bandana', outfitId: 'assassin', armorTint: 'obsidian', bgStyle: 'void', bgColor: '#181b24' } },
  { id: 'nightblade', label: 'Silent Assassin', archetype: 'Veiled Blade', group: 'warriors', bodyType: 'feminine', accent: '#a87de8', config: { headId: 'assassin_mask', outfitId: 'assassin', armorTint: 'original', bgStyle: 'eclipse', bgColor: '#1a1521', portraitAura: 'shadow' } },
  { id: 'berserker', label: 'Iron Berserker', archetype: 'Battle-Scarred', group: 'warriors', bodyType: 'masculine', accent: '#e06e5c', config: { headId: 'm_berserker', outfitId: 'plate', armorTint: 'crimson', bgStyle: 'ember', bgColor: '#361d22', portraitAura: 'embers' } },
  { id: 'druid', label: 'Wild Druid', archetype: 'Forest Warden', group: 'warriors', bodyType: 'masculine', accent: '#5bc794', config: { headId: 'horned', outfitId: 'shroud', armorTint: 'emerald', bgStyle: 'forest', bgColor: '#1a261e' } },
  { id: 'necromancer', label: 'Dread Necromancer', archetype: 'Grave Lord', group: 'warriors', bodyType: 'masculine', accent: '#b487ed', config: { headId: 'necro_cowl', outfitId: 'shroud', armorTint: 'obsidian', bgStyle: 'void', bgColor: '#1a1421' } },

  // Artisans & Folk (12)
  { id: 'blacksmith', label: 'Master Blacksmith', archetype: 'Forge Artisan', group: 'artisans', bodyType: 'masculine', accent: '#e0894f', config: { headId: 'm_smith', outfitId: 'apron', armorTint: 'original', bgStyle: 'ember', bgColor: '#362118' } },
  { id: 'runeforge_elder', label: 'Runeforge Elder', archetype: 'Master Smith', group: 'artisans', bodyType: 'masculine', accent: '#d9985a', config: { headId: 'm_dwarf_elder', outfitId: 'apron', armorTint: 'copper', bgStyle: 'ember', bgColor: '#33231a' } },
  { id: 'alchemist', label: 'Apothecary', archetype: 'Alchemist', group: 'artisans', bodyType: 'feminine', accent: '#57cf98', config: { headId: 'f_envoy', outfitId: 'apron', armorTint: 'emerald', bgStyle: 'keep', bgColor: '#1f2b27' } },
  { id: 'plague_doc', label: 'Plague Apothecary', archetype: 'Alchemist Mask', group: 'artisans', bodyType: 'masculine', accent: '#7fd69c', config: { headId: 'plague_mask', outfitId: 'assassin', armorTint: 'moss', bgStyle: 'void', bgColor: '#17211d' } },
  { id: 'silver_oracle', label: 'Silver Oracle', archetype: 'Astral Seer', group: 'artisans', bodyType: 'feminine', accent: '#7cf6ff', config: { headId: 'f_silver_mystic', outfitId: 'robes', armorTint: 'froststeel', bgStyle: 'nebula', bgColor: '#121830', portraitAura: 'arcane' } },
  { id: 'nomad', label: 'Dune Scout', archetype: 'Wayfarer', group: 'artisans', bodyType: 'masculine', accent: '#d9a76c', config: { headId: 'm_nomad', outfitId: 'leather', armorTint: 'copper', bgStyle: 'sunburst', bgColor: '#3b2b1d' } },
  { id: 'merchant', label: 'Guild Merchant', archetype: 'Trader & Broker', group: 'artisans', bodyType: 'masculine', accent: '#e0bc63', config: { headId: 'm_veteran', outfitId: 'noble', armorTint: 'crimson', bgStyle: 'sunburst', bgColor: '#33241c' } },
  { id: 'chef', label: 'Hearthkeeper', archetype: 'Tavern Chef', group: 'artisans', bodyType: 'masculine', accent: '#e3a268', config: { headId: 'm_smith', outfitId: 'apron', armorTint: 'gilded', bgStyle: 'ember', bgColor: '#3b271b' } },
  { id: 'chronicler', label: 'Royal Chronicler', archetype: 'Archivist', group: 'artisans', bodyType: 'masculine', accent: '#9eb2db', config: { headId: 'm_elder', outfitId: 'robes', armorTint: 'ash', bgStyle: 'keep', bgColor: '#232430' } },
  { id: 'angler', label: 'Harbor Captain', archetype: 'Sea Angler', group: 'artisans', bodyType: 'masculine', accent: '#6fb5db', config: { headId: 'tricorne', outfitId: 'noble', armorTint: 'sapphire', bgStyle: 'moon', bgColor: '#18242c' } },
  { id: 'emissary', label: 'Court Emissary', archetype: 'Noble Envoy', group: 'artisans', bodyType: 'feminine', accent: '#dec06f', config: { headId: 'f_envoy', outfitId: 'noble', armorTint: 'original', bgStyle: 'keep', bgColor: '#2b2622' } },
  { id: 'wayfarer', label: 'Cloaked Wayfarer', archetype: 'Traveler', group: 'artisans', bodyType: 'masculine', accent: '#a9b7c9', config: { headId: 'coif', outfitId: 'plate', armorTint: 'ash', bgStyle: 'void', bgColor: '#1d2028' } },
];

const PRESET_MAP = new Map<HeroPortraitId, PaintedHeroPreset>(PAINTED_HERO_PRESETS.map((p) => [p.id, p]));

export interface ResolvedPaintedHero {
  bodyType: 'masculine' | 'feminine';
  config: PaintedHeroConfig;
  head: PaintedHeadDef;
  body: PaintedBodyDef;
  tint: ArmorTintDef;
  helmTint: ArmorTintDef;
  portraitFrame: PortraitFrameId;
  portraitAura: PortraitAuraId;
  cacheKey: string;
}

export interface HeroGearArmorTints {
  bodyTint?: ArmorTintId;
  helmTint?: ArmorTintId;
}

function inferTintForGearItem(item: ItemDef | undefined): ArmorTintId | undefined {
  if (!item) return undefined;
  const id = item.id.toLowerCase();
  if (/celestial|gilded|sovereign|dawn|sun|gold/.test(id)) return 'gilded';
  if (/void|astral|eternity|aetherite|runite|shadow|amethyst/.test(id)) return 'royal_purple';
  if (/dragonite|crimson|doomblade|ember|blood|pyre|ruby/.test(id)) return 'crimson';
  if (/obsidian|dread|grave|necro/.test(id)) return 'obsidian';
  if (/mithril|cobalt|frost|tidal|stormrend|sapphire/.test(id)) return 'sapphire';
  if (/adamant|emerald|malachite|moss|briar|wildwood|beast|verdant|forest/.test(id)) return 'emerald';
  if (/copper|bronze/.test(id)) return 'copper';
  if (/iron|steel|silver/.test(id)) return 'ash';
  if (item.isEternal) return 'froststeel';
  if (item.isShiny) return 'gilded';
  return undefined;
}

export function resolveGearArmorTints(
  loadout: EquipmentLoadout | undefined,
  items: Record<string, ItemDef>,
): HeroGearArmorTints {
  if (!loadout) return {};
  const bodyTint = inferTintForGearItem(loadout.body ? items[loadout.body] : undefined);
  const helmTint = inferTintForGearItem(loadout.helm ? items[loadout.helm] : undefined);
  const out: HeroGearArmorTints = {};
  if (bodyTint) out.bodyTint = bodyTint;
  if (helmTint) out.helmTint = helmTint;
  return out;
}

export interface ResolvePaintedHeroContext {
  combatStyle?: CombatStyle;
  gearStyle?: CombatStyle;
  gearTints?: HeroGearArmorTints;
  target?: 'portrait' | 'fighter';
}

export function resolvePaintedHero(
  appearance: CharacterAppearance,
  context?: CombatStyle | ResolvePaintedHeroContext,
): ResolvedPaintedHero {
  const ctx: ResolvePaintedHeroContext =
    typeof context === 'string' ? { combatStyle: context } : context ?? {};
  const fallbackStyle = ctx.combatStyle;
  const gearStyle = ctx.gearStyle;
  const gearTints = ctx.gearTints;
  const target = ctx.target ?? 'fighter';

  const presetFromId = appearance.heroPortraitId ? PRESET_MAP.get(appearance.heroPortraitId) : undefined;
  const fallbackId: HeroPortraitId =
    fallbackStyle === 'ranged'
      ? appearance.bodyType === 'feminine' ? 'female_ranged' : 'male_ranged'
      : fallbackStyle === 'magic'
        ? appearance.bodyType === 'feminine' ? 'female_magic' : 'male_magic'
        : appearance.bodyType === 'feminine' ? 'female_melee' : 'male_melee';
  const preset = presetFromId ?? PRESET_MAP.get(fallbackId) ?? PAINTED_HERO_PRESETS[0];

  const hasSaved = Boolean(appearance.paintedHero);
  const rawConfig: PaintedHeroConfig = hasSaved
    ? { ...DEFAULT_PAINTED_HERO_CONFIG, ...appearance.paintedHero }
    : { ...preset.config, autoOutfitMode: 'both' };

  const mode: AutoOutfitMode = rawConfig.autoOutfitMode ?? 'both';
  let effectiveOutfitId = rawConfig.outfitId;
  if (gearStyle) {
    if (target === 'fighter' && (mode === 'fighter_only' || mode === 'both')) {
      effectiveOutfitId = outfitForCombatStyle(gearStyle);
    } else if (target === 'portrait' && mode === 'both') {
      effectiveOutfitId = outfitForCombatStyle(gearStyle);
    }
  }
  const config: PaintedHeroConfig = {
    ...rawConfig,
    outfitId: effectiveOutfitId,
    autoOutfitMode: mode,
  };

  const bodyType: 'masculine' | 'feminine' = hasSaved ? appearance.bodyType : preset.bodyType;
  const head = HEAD_MAP.get(config.headId) ?? PAINTED_HEADS[0];
  const body =
    BODY_MAP.get(`${bodyType}_${config.outfitId}`) ??
    BODY_MAP.get(`${bodyType}_plate`) ??
    PAINTED_BODIES[0];
  const applyAutoTints =
    Boolean(gearTints) &&
    ((target === 'fighter' && (mode === 'fighter_only' || mode === 'both')) ||
      (target === 'portrait' && mode === 'both'));
  const baseTint = TINT_MAP.get(config.armorTint) ?? ARMOR_TINTS[0];
  const tint = applyAutoTints && gearTints?.bodyTint
    ? TINT_MAP.get(gearTints.bodyTint) ?? baseTint
    : baseTint;
  const customHelmTint =
    config.matchHelmArmorTint === false && config.helmTint
      ? TINT_MAP.get(config.helmTint) ?? tint
      : tint;
  const helmTint =
    applyAutoTints && head.category === 'helms' && gearTints?.helmTint
      ? TINT_MAP.get(gearTints.helmTint) ?? customHelmTint
      : customHelmTint;
  const portraitFrame: PortraitFrameId = config.portraitFrame ?? 'none';
  const portraitAura: PortraitAuraId = config.portraitAura ?? 'none';

  const cacheKey = `${body.key}|${head.id}|${tint.id}|${helmTint.id}|${config.matchHelmArmorTint !== false ? 'mt' : 'nm'}|${config.bgStyle}|${config.bgColor}|${portraitFrame}|${portraitAura}`;
  return { bodyType, config, head, body, tint, helmTint, portraitFrame, portraitAura, cacheKey };
}

export function applyPaintedPreset(
  current: CharacterAppearance,
  preset: PaintedHeroPreset,
): CharacterAppearance {
  const keepMode = current.paintedHero?.autoOutfitMode ?? 'both';
  return {
    ...current,
    bodyType: preset.bodyType,
    heroPortraitId: preset.id,
    portraitMode: 'modular',
    paintedHero: { ...preset.config, autoOutfitMode: keepMode },
  };
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomizePaintedHero(current: CharacterAppearance): CharacterAppearance {
  const bodyType: 'masculine' | 'feminine' = Math.random() < 0.5 ? 'masculine' : 'feminine';
  const headPool = PAINTED_HEADS.filter((h) => h.category === 'helms' || h.recommendedBuild === bodyType);
  const head = pick(headPool);
  const outfit = pick(PAINTED_OUTFITS);
  const tint = pick(ARMOR_TINTS.filter((t) => !t.bossUnlockId));
  const bgStyle = pick(PORTRAIT_BACKDROPS.styles.filter((s) => !s.bossUnlockId)).id;
  const bgColor = pick(PORTRAIT_BACKDROPS.colors).value;
  const starterFrames: PortraitFrameId[] = ['none', 'iron', 'ember', 'frost', 'void'];
  const portraitFrame = pick(starterFrames);
  const portraitAura = pick(PORTRAIT_AURAS).id;

  return {
    ...current,
    bodyType,
    portraitMode: 'modular',
    paintedHero: {
      headId: head.id,
      outfitId: outfit.id,
      armorTint: tint.id,
      helmTint: tint.id,
      matchHelmArmorTint: true,
      bgStyle,
      bgColor,
      portraitFrame,
      portraitAura,
    },
  };
}
