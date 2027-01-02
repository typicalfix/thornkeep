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
  RaceId,
} from '../types/game';

export interface PaintedHeadDef {
  id: PaintedHeadId;
  label: string;
  category: 'helms' | 'faces';
  recommendedBuild: 'masculine' | 'feminine';
  /** Races allowed to pick this head. Omitted = universal (all helms/hoods/hats). */
  races?: RaceId[];
  src: string;
  offsetX: number;
  offsetY: number;
  scale: number;
}

export interface RaceBodyProportions {
  scaleX: number;
  scaleY: number;
  headScaleMult: number;
  defaultOutfit: PaintedOutfitId;
  buildNote: string;
}

export const RACE_BODY_PROPORTIONS: Record<RaceId, RaceBodyProportions> = {
  human: { scaleX: 1.0, scaleY: 1.0, headScaleMult: 1.0, defaultOutfit: 'plate', buildNote: 'Balanced build' },
  dwarf: { scaleX: 1.1, scaleY: 0.78, headScaleMult: 1.05, defaultOutfit: 'plate', buildNote: 'Stout & broad' },
  elf: { scaleX: 0.92, scaleY: 1.04, headScaleMult: 0.97, defaultOutfit: 'leather', buildNote: 'Tall & lithe' },
  ashenborn: { scaleX: 1.06, scaleY: 1.03, headScaleMult: 1.0, defaultOutfit: 'plate', buildNote: 'Broad & imposing' },
  voidtouched: { scaleX: 0.95, scaleY: 1.01, headScaleMult: 0.99, defaultOutfit: 'robes', buildNote: 'Slender & poised' },
  beastkin: { scaleX: 1.05, scaleY: 1.02, headScaleMult: 1.02, defaultOutfit: 'leather', buildNote: 'Athletic & fierce' },
};

export function getRaceBodyProportions(raceId?: RaceId | null): RaceBodyProportions {
  if (raceId && raceId in RACE_BODY_PROPORTIONS) return RACE_BODY_PROPORTIONS[raceId];
  return RACE_BODY_PROPORTIONS.human;
}

export function getDefaultOutfitForRace(raceId: RaceId): PaintedOutfitId {
  return getRaceBodyProportions(raceId).defaultOutfit;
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
  // Universal Faceless Helms (3) — completely hide the wearer's face, available to all races
  { id: 'greathelm', label: 'Iron Greathelm', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_greathelm.png', offsetX: -1, offsetY: 13, scale: 1.0 },
  { id: 'valkyrie', label: 'Valkyrie Helm', category: 'helms', recommendedBuild: 'feminine', src: './assets/sprites/hero_parts/head_valkyrie.png', offsetX: -1, offsetY: 13, scale: 1.12 },
  { id: 'plague_mask', label: 'Plague Mask', category: 'helms', recommendedBuild: 'masculine', src: './assets/sprites/hero_parts/head_plague_mask.png', offsetX: -1, offsetY: 13, scale: 1.04 },

  // Human Helms, Hoods & Hats (9)
  { id: 'horned', label: 'Horned Helm', category: 'helms', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_horned.png', offsetX: 0, offsetY: 13, scale: 1.08 },
  { id: 'ranger_hood', label: 'Ranger Hood', category: 'helms', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_ranger_hood.png', offsetX: 0, offsetY: 13, scale: 1.04 },
  { id: 'necro_cowl', label: 'Grave Cowl', category: 'helms', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_necro_cowl.png', offsetX: -1, offsetY: 13, scale: 1.04 },
  { id: 'wizard_hat', label: 'Wizard Hat', category: 'helms', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_wizard_hat.png', offsetX: -3, offsetY: 13, scale: 1.16 },
  { id: 'coif', label: 'Chain Coif', category: 'helms', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_coif.png', offsetX: 0, offsetY: 13, scale: 1.0 },
  { id: 'tricorne', label: 'Captain Tricorne', category: 'helms', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_tricorne.png', offsetX: 0, offsetY: 13, scale: 1.14 },
  { id: 'bandana', label: 'Rogue Bandana', category: 'helms', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_bandana.png', offsetX: -1, offsetY: 13, scale: 0.98 },
  { id: 'crown', label: 'Sovereign Crown', category: 'helms', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_crown.png', offsetX: -1, offsetY: 13, scale: 1.06 },
  { id: 'assassin_mask', label: 'Shadow Mask', category: 'helms', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_assassin_mask.png', offsetX: 0, offsetY: 13, scale: 1.04 },

  // Ironkin Dwarf Headgear (4)
  { id: 'dwarf_ranger_hood', label: 'Dwarf Ranger Hood', category: 'helms', recommendedBuild: 'masculine', races: ['dwarf'], src: './assets/sprites/hero_parts/head_dwarf_ranger_hood.png', offsetX: -5, offsetY: 13, scale: 1.05 },
  { id: 'dwarf_wizard_hat', label: 'Runecaster Hat', category: 'helms', recommendedBuild: 'masculine', races: ['dwarf'], src: './assets/sprites/hero_parts/head_dwarf_wizard_hat.png', offsetX: -3, offsetY: 13, scale: 1.14 },
  { id: 'dwarf_shadow_mask', label: 'Deepguard Mask', category: 'helms', recommendedBuild: 'masculine', races: ['dwarf'], src: './assets/sprites/hero_parts/head_dwarf_shadow_mask.png', offsetX: -4, offsetY: 13, scale: 1.04 },
  { id: 'dwarf_war_helm', label: 'Ironkin Warhelm', category: 'helms', recommendedBuild: 'masculine', races: ['dwarf'], src: './assets/sprites/hero_parts/head_dwarf_war_helm.png', offsetX: -1, offsetY: 13, scale: 1.08 },

  // Sylvanborn Elf Headgear (4)
  { id: 'elf_ranger_hood', label: 'Sylvan Ranger Hood', category: 'helms', recommendedBuild: 'masculine', races: ['elf'], src: './assets/sprites/hero_parts/head_elf_ranger_hood.png', offsetX: 0, offsetY: 13, scale: 1.05 },
  { id: 'elf_wizard_hat', label: 'Starleaf Mage Hat', category: 'helms', recommendedBuild: 'masculine', races: ['elf'], src: './assets/sprites/hero_parts/head_elf_wizard_hat.png', offsetX: -2, offsetY: 13, scale: 1.14 },
  { id: 'elf_shadow_mask', label: 'Briar Shadow Mask', category: 'helms', recommendedBuild: 'masculine', races: ['elf'], src: './assets/sprites/hero_parts/head_elf_shadow_mask.png', offsetX: -1, offsetY: 13, scale: 1.04 },
  { id: 'elf_war_helm', label: 'Silverleaf Helm', category: 'helms', recommendedBuild: 'masculine', races: ['elf'], src: './assets/sprites/hero_parts/head_elf_war_helm.png', offsetX: -2, offsetY: 13, scale: 1.08 },

  // Cinderkin Ashenborn Headgear (4)
  { id: 'ashen_ranger_hood', label: 'Cinder Ranger Hood', category: 'helms', recommendedBuild: 'masculine', races: ['ashenborn'], src: './assets/sprites/hero_parts/head_ashen_ranger_hood.png', offsetX: 0, offsetY: 13, scale: 1.08 },
  { id: 'ashen_wizard_hat', label: 'Pyre Wizard Hat', category: 'helms', recommendedBuild: 'masculine', races: ['ashenborn'], src: './assets/sprites/hero_parts/head_ashen_wizard_hat.png', offsetX: -1, offsetY: 13, scale: 1.16 },
  { id: 'ashen_shadow_mask', label: 'Ember Shadow Mask', category: 'helms', recommendedBuild: 'masculine', races: ['ashenborn'], src: './assets/sprites/hero_parts/head_ashen_shadow_mask.png', offsetX: 0, offsetY: 13, scale: 1.06 },
  { id: 'ashen_war_helm', label: 'Ashforged Warhelm', category: 'helms', recommendedBuild: 'masculine', races: ['ashenborn'], src: './assets/sprites/hero_parts/head_ashen_war_helm.png', offsetX: -1, offsetY: 13, scale: 1.1 },

  // Umbral Voidtouched Headgear (4)
  { id: 'void_ranger_hood', label: 'Umbral Ranger Hood', category: 'helms', recommendedBuild: 'masculine', races: ['voidtouched'], src: './assets/sprites/hero_parts/head_void_ranger_hood.png', offsetX: -1, offsetY: 13, scale: 1.05 },
  { id: 'void_wizard_hat', label: 'Astral Wizard Hat', category: 'helms', recommendedBuild: 'masculine', races: ['voidtouched'], src: './assets/sprites/hero_parts/head_void_wizard_hat.png', offsetX: -1, offsetY: 13, scale: 1.16 },
  { id: 'void_shadow_mask', label: 'Eclipse Shadow Mask', category: 'helms', recommendedBuild: 'masculine', races: ['voidtouched'], src: './assets/sprites/hero_parts/head_void_shadow_mask.png', offsetX: 0, offsetY: 13, scale: 1.04 },
  { id: 'void_war_helm', label: 'Astral Warcrown', category: 'helms', recommendedBuild: 'masculine', races: ['voidtouched'], src: './assets/sprites/hero_parts/head_void_war_helm.png', offsetX: -1, offsetY: 13, scale: 1.08 },

  // Wildblood Beastkin Headgear (4)
  { id: 'beast_ranger_hood', label: 'Pack Ranger Hood', category: 'helms', recommendedBuild: 'masculine', races: ['beastkin'], src: './assets/sprites/hero_parts/head_beast_ranger_hood.png', offsetX: 0, offsetY: 13, scale: 1.08 },
  { id: 'beast_wizard_hat', label: 'Wildblood Mage Hat', category: 'helms', recommendedBuild: 'masculine', races: ['beastkin'], src: './assets/sprites/hero_parts/head_beast_wizard_hat.png', offsetX: -2, offsetY: 13, scale: 1.16 },
  { id: 'beast_shadow_mask', label: 'Prowler Mask', category: 'helms', recommendedBuild: 'masculine', races: ['beastkin'], src: './assets/sprites/hero_parts/head_beast_shadow_mask.png', offsetX: -1, offsetY: 13, scale: 1.06 },
  { id: 'beast_war_helm', label: 'Bonecrest Warhelm', category: 'helms', recommendedBuild: 'masculine', races: ['beastkin'], src: './assets/sprites/hero_parts/head_beast_war_helm.png', offsetX: -2, offsetY: 13, scale: 1.1 },

  // Human Faces (11)
  { id: 'm_veteran', label: 'Veteran Warrior', category: 'faces', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_m_veteran.png', offsetX: -2, offsetY: 15, scale: 0.98 },
  { id: 'm_paladin', label: 'Dawn Templar', category: 'faces', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_m_paladin.png', offsetX: 0, offsetY: 15, scale: 0.98 },
  { id: 'm_smith', label: 'Forge Smith', category: 'faces', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_m_smith.png', offsetX: 0, offsetY: 15, scale: 0.98 },
  { id: 'm_elder', label: 'Elder Scholar', category: 'faces', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_m_elder.png', offsetX: -1, offsetY: 15, scale: 0.98 },
  { id: 'm_berserker', label: 'Scarred Berserker', category: 'faces', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_m_berserker.png', offsetX: -6, offsetY: 15, scale: 0.98 },
  { id: 'm_nomad', label: 'Desert Nomad', category: 'faces', recommendedBuild: 'masculine', races: ['human'], src: './assets/sprites/hero_parts/head_m_nomad.png', offsetX: 0, offsetY: 15, scale: 1.0 },
  { id: 'f_maiden', label: 'Shieldmaiden', category: 'faces', recommendedBuild: 'feminine', races: ['human'], src: './assets/sprites/hero_parts/head_f_maiden.png', offsetX: -2, offsetY: 15, scale: 0.96 },
  { id: 'f_huntress', label: 'Grove Huntress', category: 'faces', recommendedBuild: 'feminine', races: ['human'], src: './assets/sprites/hero_parts/head_f_huntress.png', offsetX: -3, offsetY: 15, scale: 0.96 },
  { id: 'f_mystic', label: 'Star Mystic', category: 'faces', recommendedBuild: 'feminine', races: ['human'], src: './assets/sprites/hero_parts/head_f_mystic.png', offsetX: -1, offsetY: 15, scale: 0.96 },
  { id: 'f_envoy', label: 'Court Envoy', category: 'faces', recommendedBuild: 'feminine', races: ['human'], src: './assets/sprites/hero_parts/head_f_envoy.png', offsetX: -1, offsetY: 15, scale: 0.96 },
  { id: 'f_silver_mystic', label: 'Silver Oracle', category: 'faces', recommendedBuild: 'feminine', races: ['human'], src: './assets/sprites/hero_parts/head_f_silver_mystic.png', offsetX: -4, offsetY: 15, scale: 0.96 },

  // Ironkin Dwarf Faces (4: 2M + 2F)
  { id: 'm_dwarf_elder', label: 'Runeforge Elder', category: 'faces', recommendedBuild: 'masculine', races: ['dwarf'], src: './assets/sprites/hero_parts/head_m_dwarf_elder.png', offsetX: -3, offsetY: 15, scale: 1.0 },
  { id: 'm_dwarf_warrior', label: 'Ironbeard Warrior', category: 'faces', recommendedBuild: 'masculine', races: ['dwarf'], src: './assets/sprites/hero_parts/head_m_dwarf_warrior.png', offsetX: -3, offsetY: 15, scale: 1.0 },
  { id: 'f_dwarf_matron', label: 'Forge Matron', category: 'faces', recommendedBuild: 'feminine', races: ['dwarf'], src: './assets/sprites/hero_parts/head_f_dwarf_matron.png', offsetX: -1, offsetY: 15, scale: 0.98 },
  { id: 'f_dwarf_maiden', label: 'Anvil Shieldmaiden', category: 'faces', recommendedBuild: 'feminine', races: ['dwarf'], src: './assets/sprites/hero_parts/head_f_dwarf_maiden.png', offsetX: 0, offsetY: 15, scale: 0.96 },

  // Sylvanborn Elf Faces (4: 2M + 2F)
  { id: 'm_elf_warden', label: 'Briar Warden', category: 'faces', recommendedBuild: 'masculine', races: ['elf'], src: './assets/sprites/hero_parts/head_m_elf_warden.png', offsetX: 0, offsetY: 15, scale: 0.98 },
  { id: 'm_elf_ranger', label: 'Silverbow Ranger', category: 'faces', recommendedBuild: 'masculine', races: ['elf'], src: './assets/sprites/hero_parts/head_m_elf_ranger.png', offsetX: -1, offsetY: 15, scale: 0.98 },
  { id: 'f_elf_huntress', label: 'Sylvan Huntress', category: 'faces', recommendedBuild: 'feminine', races: ['elf'], src: './assets/sprites/hero_parts/head_f_elf_huntress.png', offsetX: -3, offsetY: 15, scale: 0.96 },
  { id: 'f_elf_seer', label: 'Starleaf Seer', category: 'faces', recommendedBuild: 'feminine', races: ['elf'], src: './assets/sprites/hero_parts/head_f_elf_seer.png', offsetX: -2, offsetY: 15, scale: 0.96 },

  // Cinderkin Ashenborn Faces (4: 2M + 2F)
  { id: 'm_ashen_warlord', label: 'Cinder Warlord', category: 'faces', recommendedBuild: 'masculine', races: ['ashenborn'], src: './assets/sprites/hero_parts/head_m_ashen_warlord.png', offsetX: -1, offsetY: 15, scale: 1.04 },
  { id: 'm_ashen_scarred', label: 'Ember Scarred', category: 'faces', recommendedBuild: 'masculine', races: ['ashenborn'], src: './assets/sprites/hero_parts/head_m_ashen_scarred.png', offsetX: -1, offsetY: 15, scale: 1.04 },
  { id: 'f_ashen_valkyrie', label: 'Ash Valkyrie', category: 'faces', recommendedBuild: 'feminine', races: ['ashenborn'], src: './assets/sprites/hero_parts/head_f_ashen_valkyrie.png', offsetX: -2, offsetY: 15, scale: 1.02 },
  { id: 'f_ashen_oracle', label: 'Pyre Oracle', category: 'faces', recommendedBuild: 'feminine', races: ['ashenborn'], src: './assets/sprites/hero_parts/head_f_ashen_oracle.png', offsetX: 0, offsetY: 15, scale: 1.0 },

  // Umbral Voidtouched Faces (4: 2M + 2F)
  { id: 'm_void_scholar', label: 'Rift Scholar', category: 'faces', recommendedBuild: 'masculine', races: ['voidtouched'], src: './assets/sprites/hero_parts/head_m_void_scholar.png', offsetX: -1, offsetY: 15, scale: 0.98 },
  { id: 'm_void_stalker', label: 'Eclipse Stalker', category: 'faces', recommendedBuild: 'masculine', races: ['voidtouched'], src: './assets/sprites/hero_parts/head_m_void_stalker.png', offsetX: -1, offsetY: 15, scale: 0.98 },
  { id: 'f_void_seer', label: 'Umbral Seer', category: 'faces', recommendedBuild: 'feminine', races: ['voidtouched'], src: './assets/sprites/hero_parts/head_f_void_seer.png', offsetX: -3, offsetY: 15, scale: 0.96 },
  { id: 'f_void_weaver', label: 'Starlight Weaver', category: 'faces', recommendedBuild: 'feminine', races: ['voidtouched'], src: './assets/sprites/hero_parts/head_f_void_weaver.png', offsetX: -2, offsetY: 15, scale: 0.96 },

  // Wildblood Beastkin Faces (4: 2M + 2F)
  { id: 'm_beast_wolf', label: 'Timber Wolfkin', category: 'faces', recommendedBuild: 'masculine', races: ['beastkin'], src: './assets/sprites/hero_parts/head_m_beast_wolf.png', offsetX: -1, offsetY: 15, scale: 1.04 },
  { id: 'm_beast_lion', label: 'Maned Lionkin', category: 'faces', recommendedBuild: 'masculine', races: ['beastkin'], src: './assets/sprites/hero_parts/head_m_beast_lion.png', offsetX: -1, offsetY: 15, scale: 1.05 },
  { id: 'f_beast_lynx', label: 'Nightstalker Lynx', category: 'faces', recommendedBuild: 'feminine', races: ['beastkin'], src: './assets/sprites/hero_parts/head_f_beast_lynx.png', offsetX: -3, offsetY: 15, scale: 1.0 },
  { id: 'f_beast_stag', label: 'Grove Stagkin', category: 'faces', recommendedBuild: 'feminine', races: ['beastkin'], src: './assets/sprites/hero_parts/head_f_beast_stag.png', offsetX: -2, offsetY: 15, scale: 1.06 },
];

export type UnifiedFighterStyle = 'melee' | 'ranged' | 'magic';

export function fighterStyleForOutfit(outfitId: PaintedOutfitId): UnifiedFighterStyle {
  if (outfitId === 'leather' || outfitId === 'assassin') return 'ranged';
  if (outfitId === 'robes' || outfitId === 'shroud' || outfitId === 'noble') return 'magic';
  return 'melee';
}

export function getUnifiedFighterSrc(
  raceId: RaceId,
  bodyType: 'masculine' | 'feminine',
  style: UnifiedFighterStyle,
): string {
  const gender = bodyType === 'feminine' ? 'f' : 'm';
  return `./assets/sprites/hero_fighters/fighter_${raceId}_${gender}_${style}.png`;
}

export const UNIFIED_FIGHTER_STYLES: Array<{
  style: UnifiedFighterStyle;
  outfitId: PaintedOutfitId;
  label: string;
  desc: string;
}> = [
  { style: 'melee', outfitId: 'plate', label: 'Melee Plate', desc: 'Heavy armor & racial warhelm' },
  { style: 'ranged', outfitId: 'leather', label: 'Archery Leather', desc: 'Scout leather & racial hood' },
  { style: 'magic', outfitId: 'robes', label: 'Sorcery Robes', desc: 'Battle-mage robes & wizard hat' },
];

export const PAINTED_OUTFITS: PaintedOutfitMeta[] = [
  { id: 'plate', label: 'Melee Plate', desc: 'Heavy armor & racial warhelm' },
  { id: 'leather', label: 'Archery Leather', desc: 'Scout leather & racial hood' },
  { id: 'robes', label: 'Sorcery Robes', desc: 'Battle-mage robes & wizard hat' },
];

export const PAINTED_BODIES: PaintedBodyDef[] = [
  // Masculine (8)
  { key: 'masculine_plate', bodyType: 'masculine', outfitId: 'plate', src: './assets/sprites/hero_parts/body_m_plate.png', neckX: 198, neckY: 78, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_paladin', bodyType: 'masculine', outfitId: 'paladin', src: './assets/sprites/hero_parts/body_m_paladin.png', neckX: 194, neckY: 78, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_leather', bodyType: 'masculine', outfitId: 'leather', src: './assets/sprites/hero_parts/body_m_leather.png', neckX: 199, neckY: 78, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_assassin', bodyType: 'masculine', outfitId: 'assassin', src: './assets/sprites/hero_parts/body_m_assassin.png', neckX: 203, neckY: 78, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_robes', bodyType: 'masculine', outfitId: 'robes', src: './assets/sprites/hero_parts/body_m_robes.png', neckX: 191, neckY: 78, headScale: 0.45, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_apron', bodyType: 'masculine', outfitId: 'apron', src: './assets/sprites/hero_parts/body_m_apron.png', neckX: 191, neckY: 78, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_noble', bodyType: 'masculine', outfitId: 'noble', src: './assets/sprites/hero_parts/body_m_noble.png', neckX: 193, neckY: 78, headScale: 0.45, weaponHand: { x: 256, y: 186 } },
  { key: 'masculine_shroud', bodyType: 'masculine', outfitId: 'shroud', src: './assets/sprites/hero_parts/body_m_shroud.png', neckX: 201, neckY: 78, headScale: 0.46, weaponHand: { x: 256, y: 186 } },
  // Feminine (8)
  { key: 'feminine_plate', bodyType: 'feminine', outfitId: 'plate', src: './assets/sprites/hero_parts/body_f_plate.png', neckX: 205, neckY: 79, headScale: 0.40, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_paladin', bodyType: 'feminine', outfitId: 'paladin', src: './assets/sprites/hero_parts/body_f_paladin.png', neckX: 197, neckY: 80, headScale: 0.40, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_leather', bodyType: 'feminine', outfitId: 'leather', src: './assets/sprites/hero_parts/body_f_leather.png', neckX: 189, neckY: 81, headScale: 0.40, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_assassin', bodyType: 'feminine', outfitId: 'assassin', src: './assets/sprites/hero_parts/body_f_assassin.png', neckX: 201, neckY: 80, headScale: 0.40, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_robes', bodyType: 'feminine', outfitId: 'robes', src: './assets/sprites/hero_parts/body_f_robes.png', neckX: 199, neckY: 86, headScale: 0.39, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_apron', bodyType: 'feminine', outfitId: 'apron', src: './assets/sprites/hero_parts/body_f_apron.png', neckX: 190, neckY: 78, headScale: 0.40, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_noble', bodyType: 'feminine', outfitId: 'noble', src: './assets/sprites/hero_parts/body_f_noble.png', neckX: 191, neckY: 78, headScale: 0.39, weaponHand: { x: 250, y: 184 } },
  { key: 'feminine_shroud', bodyType: 'feminine', outfitId: 'shroud', src: './assets/sprites/hero_parts/body_f_shroud.png', neckX: 210, neckY: 78, headScale: 0.40, weaponHand: { x: 250, y: 184 } },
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
  activeLoadout: { body?: string | null; helm?: string | null; legs?: string | null; weapon?: string | null } | undefined,
  fallbackStyle: CombatStyle,
  itemsById: Record<
    string,
    {
      skillReq?: string;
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
    for (const slotId of [activeLoadout.body, activeLoadout.helm, activeLoadout.legs, activeLoadout.weapon]) {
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
      if (item?.skillReq === 'magic') return 'magic';
      if (item?.skillReq === 'ranged') return 'ranged';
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

export const COMBAT_HERO_PRESETS: PaintedHeroPreset[] = PAINTED_HERO_PRESETS.filter(
  (p) => p.group === 'warriors',
);

const PRESET_MAP = new Map<HeroPortraitId, PaintedHeroPreset>(PAINTED_HERO_PRESETS.map((p) => [p.id, p]));

export interface ResolvedPaintedHero {
  raceId: RaceId;
  proportions: RaceBodyProportions;
  bodyType: 'masculine' | 'feminine';
  fighterStyle: UnifiedFighterStyle;
  fighterSrc: string;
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
  autoHeadId?: PaintedHeadId;
  autoOutfitId?: PaintedOutfitId;
}

const RACE_HEADGEAR: Partial<Record<RaceId, {
  ranger_hood: PaintedHeadId;
  wizard_hat: PaintedHeadId;
  shadow_mask: PaintedHeadId;
  war_helm: PaintedHeadId;
}>> = {
  dwarf: { ranger_hood: 'dwarf_ranger_hood', wizard_hat: 'dwarf_wizard_hat', shadow_mask: 'dwarf_shadow_mask', war_helm: 'dwarf_war_helm' },
  elf: { ranger_hood: 'elf_ranger_hood', wizard_hat: 'elf_wizard_hat', shadow_mask: 'elf_shadow_mask', war_helm: 'elf_war_helm' },
  ashenborn: { ranger_hood: 'ashen_ranger_hood', wizard_hat: 'ashen_wizard_hat', shadow_mask: 'ashen_shadow_mask', war_helm: 'ashen_war_helm' },
  voidtouched: { ranger_hood: 'void_ranger_hood', wizard_hat: 'void_wizard_hat', shadow_mask: 'void_shadow_mask', war_helm: 'void_war_helm' },
  beastkin: { ranger_hood: 'beast_ranger_hood', wizard_hat: 'beast_wizard_hat', shadow_mask: 'beast_shadow_mask', war_helm: 'beast_war_helm' },
};

export function inferHeadForGearItem(item: ItemDef | undefined, raceId?: RaceId | null): PaintedHeadId | undefined {
  if (!item) return undefined;
  const hay = `${item.id} ${item.name} ${item.spriteKey ?? ''}`.toLowerCase();
  const s = item.stats;
  const m = item.modifiers;
  const racial = raceId ? RACE_HEADGEAR[raceId] : undefined;

  const isMagic =
    (s?.magicAttack ?? 0) > 0 ||
    (s?.magicDamagePct ?? 0) > 0 ||
    (m?.magicDamagePct ?? 0) > 0 ||
    item.skillReq === 'magic' ||
    item.spriteKey === 'item_wizard_hat' ||
    item.spriteKey === 'item_circlet' ||
    /wizard|mage|arcane|mystic|archmage|oracle|pyre|eternity|astral/.test(hay);

  const isRanged =
    !isMagic &&
    ((s?.rangedAttack ?? 0) > 0 ||
      (s?.rangedStrength ?? 0) > 0 ||
      (m?.rangedDamagePct ?? 0) > 0 ||
      item.skillReq === 'ranged' ||
      item.spriteKey === 'item_ranger_hood' ||
      item.spriteKey === 'item_cutpurse_cowl' ||
      /ranger|archer|hunter|stalker|visor|cutpurse|stormrend|leather/.test(hay));

  if (isMagic) {
    if (/circlet|diadem|crown|halo|tiara/.test(hay) || item.spriteKey === 'item_circlet') {
      return racial ? racial.war_helm : 'crown';
    }
    if (/cowl|grave|necro|void|eclipse|lich|shadow|shroud/.test(hay)) {
      return racial ? racial.shadow_mask : 'necro_cowl';
    }
    return racial ? racial.wizard_hat : 'wizard_hat';
  }
  if (isRanged) {
    if (/mask|shadow|assassin|nightblade|stalker|visor|phantom/.test(hay)) {
      return racial ? racial.shadow_mask : 'assassin_mask';
    }
    if (!racial) {
      if (/tricorne|captain|pirate/.test(hay)) return 'tricorne';
      if (/bandana/.test(hay)) return 'bandana';
      if (/coif/.test(hay)) return 'coif';
    }
    return racial ? racial.ranger_hood : 'ranger_hood';
  }
  // Melee / heavy / skilling helms (keep the 3 faceless helms universal across all races!)
  if (/valkyrie|seraph|dawn|celestial|solar|paladin/.test(hay)) return 'valkyrie';
  if (/plague|blight/.test(hay)) return 'plague_mask';
  if (/horned|dragon|drake|doomblade|obsidian|cataclysm|colossus|demon|berserker|beast|crown|sovereign/.test(hay)) {
    if (racial) return racial.war_helm;
    return /crown|sovereign/.test(hay) ? 'crown' : 'horned';
  }
  if (/cutpurse|thief|rogue|hood/.test(hay)) return racial ? racial.ranger_hood : 'ranger_hood';
  if (/coif/.test(hay)) return racial ? racial.war_helm : 'coif';
  if (/bandana/.test(hay)) return racial ? racial.shadow_mask : 'bandana';
  if (/hat|toque|cap/.test(hay)) return racial ? racial.wizard_hat : 'wizard_hat';
  return 'greathelm';
}

export function inferOutfitForGearItem(item: ItemDef | undefined): PaintedOutfitId | undefined {
  if (!item) return undefined;
  const hay = `${item.id} ${item.name} ${item.spriteKey ?? ''}`.toLowerCase();
  const s = item.stats;
  const m = item.modifiers;

  if (item.isSkillingGear) {
    if (/robe|mage|alch|arcane/.test(hay)) return 'robes';
    if (/smith|forge|mine|plate/.test(hay)) return 'plate';
    return 'leather';
  }
  const isMagic =
    (s?.magicAttack ?? 0) > 0 ||
    (s?.magicDamagePct ?? 0) > 0 ||
    (m?.magicDamagePct ?? 0) > 0 ||
    item.skillReq === 'magic' ||
    item.spriteKey === 'item_robe';
  if (isMagic) return 'robes';
  const isRanged =
    (s?.rangedAttack ?? 0) > 0 ||
    (s?.rangedStrength ?? 0) > 0 ||
    (m?.rangedDamagePct ?? 0) > 0 ||
    item.skillReq === 'ranged' ||
    item.spriteKey === 'item_tunic';
  if (isRanged) return 'leather';
  return 'plate';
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
  raceId?: RaceId | null,
): HeroGearArmorTints {
  if (!loadout) return {};
  const bodyItem = loadout.body ? items[loadout.body] : undefined;
  const helmItem = loadout.helm ? items[loadout.helm] : undefined;
  const bodyTint = inferTintForGearItem(bodyItem);
  const helmTint = inferTintForGearItem(helmItem);
  const autoHeadId = inferHeadForGearItem(helmItem, raceId);
  const autoOutfitId = inferOutfitForGearItem(bodyItem);
  const out: HeroGearArmorTints = {};
  if (bodyTint) out.bodyTint = bodyTint;
  if (helmTint) out.helmTint = helmTint;
  if (autoHeadId) out.autoHeadId = autoHeadId;
  if (autoOutfitId) out.autoOutfitId = autoOutfitId;
  return out;
}

export interface ResolvePaintedHeroContext {
  combatStyle?: CombatStyle;
  gearStyle?: CombatStyle;
  gearTints?: HeroGearArmorTints;
  target?: 'portrait' | 'fighter';
  raceId?: RaceId | null;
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
  const applyAuto =
    (target === 'fighter' && (mode === 'fighter_only' || mode === 'both')) ||
    (target === 'portrait' && mode === 'both');

  let effectiveOutfitId = rawConfig.outfitId;
  let effectiveHeadId = rawConfig.headId;
  if (applyAuto) {
    if (gearTints?.autoOutfitId) {
      effectiveOutfitId = gearTints.autoOutfitId;
    } else if (gearStyle) {
      effectiveOutfitId = outfitForCombatStyle(gearStyle);
    }
    const allowHeadOverride =
      target === 'portrait'
        ? Boolean(rawConfig.showGearHelmOnPortrait) && !rawConfig.hideHelm
        : !rawConfig.hideHelm;
    if (allowHeadOverride && gearTints?.autoHeadId) {
      effectiveHeadId = gearTints.autoHeadId;
    }
  }
  const config: PaintedHeroConfig = {
    ...rawConfig,
    outfitId: effectiveOutfitId,
    headId: effectiveHeadId,
    autoOutfitMode: mode,
  };

  const bodyType: 'masculine' | 'feminine' = hasSaved ? appearance.bodyType : preset.bodyType;
  const head = HEAD_MAP.get(config.headId) ?? PAINTED_HEADS[0];
  const body =
    BODY_MAP.get(`${bodyType}_${config.outfitId}`) ??
    BODY_MAP.get(`${bodyType}_plate`) ??
    PAINTED_BODIES[0];
  const applyAutoTints = Boolean(gearTints) && applyAuto;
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
  const raceId: RaceId = ctx.raceId && ctx.raceId in RACE_BODY_PROPORTIONS ? ctx.raceId : 'human';
  const proportions = getRaceBodyProportions(raceId);
  const fighterStyle = fighterStyleForOutfit(config.outfitId);
  const fighterSrc = getUnifiedFighterSrc(raceId, bodyType, fighterStyle);
  const portraitFrame: PortraitFrameId = config.portraitFrame ?? 'none';
  const portraitAura: PortraitAuraId = config.portraitAura ?? 'none';

  const cacheKey = `${raceId}|${bodyType}|${fighterStyle}|${body.key}|${head.id}|${tint.id}|${helmTint.id}|${config.matchHelmArmorTint !== false ? 'mt' : 'nm'}|${config.bgStyle}|${config.bgColor}|${portraitFrame}|${portraitAura}`;
  return { raceId, proportions, bodyType, fighterStyle, fighterSrc, config, head, body, tint, helmTint, portraitFrame, portraitAura, cacheKey };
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

export function getHelmsForRace(raceId?: RaceId | null): PaintedHeadDef[] {
  const effectiveRace: RaceId = raceId ?? 'human';
  return PAINTED_HEADS.filter((h) => h.category === 'helms' && (!h.races || h.races.includes(effectiveRace)));
}

export function getFacesForRace(raceId?: RaceId | null): PaintedHeadDef[] {
  const effectiveRace: RaceId = raceId ?? 'human';
  return PAINTED_HEADS.filter((h) => h.category === 'faces' && (!h.races || h.races.includes(effectiveRace)));
}

export function getFacesForRaceAndBuild(
  raceId?: RaceId | null,
  bodyType?: 'masculine' | 'feminine',
  includeAllBuilds = false,
): PaintedHeadDef[] {
  const faces = getFacesForRace(raceId);
  if (includeAllBuilds || !bodyType) return faces;
  return faces.filter((h) => h.recommendedBuild === bodyType);
}

export function getAvailableHeadsForRace(raceId?: RaceId | null): PaintedHeadDef[] {
  const effectiveRace: RaceId | null = raceId ?? null;
  return PAINTED_HEADS.filter((h) => !h.races || !effectiveRace || h.races.includes(effectiveRace));
}

export function getDefaultFaceForRace(
  raceId: RaceId,
  bodyType: 'masculine' | 'feminine' = 'masculine',
): PaintedHeadId {
  const faces = getFacesForRace(raceId);
  const matched = faces.find((f) => f.recommendedBuild === bodyType) ?? faces[0];
  return matched?.id ?? 'm_veteran';
}

export function randomizePaintedHero(
  current: CharacterAppearance,
  raceId?: RaceId | null,
): CharacterAppearance {
  const bodyType: 'masculine' | 'feminine' = Math.random() < 0.5 ? 'masculine' : 'feminine';
  const available = getAvailableHeadsForRace(raceId ?? 'human');
  const headPool = available.filter((h) => h.category === 'helms' || h.recommendedBuild === bodyType);
  const head = pick(headPool.length > 0 ? headPool : available);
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
