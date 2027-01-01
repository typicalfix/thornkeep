import type { RaceDef, RaceId } from '../types/game';

export const RACE_LIST: RaceDef[] = [
  {
    id: 'human',
    name: 'Valenborn Human',
    title: 'Versatile Heir',
    icon: '🛡️',
    accent: '#e6c16a',
    lore: 'Adaptable builders and bannermen of the old keep. Swift learners who earn trust across every House.',
    bonusLabel: '+6% Global XP · +5% Gold · +6% Faction Rep',
    modifiers: { globalXpPct: 6, goldPct: 5 },
    factionRepBonusPct: 6,
  },
  {
    id: 'dwarf',
    name: 'Ironkin Dwarf',
    title: 'Delve Master',
    icon: '⚒️',
    accent: '#d98c4a',
    lore: 'Stout stone-delvers tempered in subterranean forges. Resilient in plate and peerless at the anvil.',
    bonusLabel: '+10% Mining & Smithing Speed · +5% Masterwork · +3% DR & +5% Max HP',
    modifiers: {
      skillIntervalReductionPct: { mining: 10, smithing: 10 },
      masterworkPct: 5,
      damageReductionPct: 3,
      maxHpPct: 5,
    },
  },
  {
    id: 'elf',
    name: 'Sylvanborn Elf',
    title: 'Briar Archer',
    icon: '🏹',
    accent: '#6fd98e',
    lore: 'Keen-eyed wardens of the Whispering Woods who draw bows with effortless grace.',
    bonusLabel: '+6% Ranged DMG · +6% Attack Speed · +8% Woodcutting & Fletching Speed',
    modifiers: {
      rangedDamagePct: 6,
      attackSpeedPct: 6,
      skillIntervalReductionPct: { woodcutting: 8, fletching: 8 },
    },
  },
  {
    id: 'ashenborn',
    name: 'Cinderkin Ashenborn',
    title: 'Ember Berserker',
    icon: '🔥',
    accent: '#f26b4e',
    lore: 'Marked by the volcanic Ashlands. Their strikes burn hotter and their braziers rarely cool.',
    bonusLabel: '+6% Melee DMG · +6% Crit DMG · +10% Bonfires & Alchemy Yield',
    modifiers: {
      meleeDamagePct: 6,
      critDamagePct: 6,
      skillDoublingPct: { firemaking: 10, alchemy: 10 },
    },
  },
  {
    id: 'voidtouched',
    name: 'Umbral Voidtouched',
    title: 'Rift Scholar',
    icon: '✦',
    accent: '#b784ff',
    lore: 'Touched by the shattered starlight of the eclipse. Drawn to forbidden magic and forgotten relics.',
    bonusLabel: '+6% Magic DMG · +8% Drop Rate · +10% Salvaging Essence',
    modifiers: {
      magicDamagePct: 6,
      dropRatePct: 8,
    },
    salvageMatBonusPct: 10,
  },
  {
    id: 'beastkin',
    name: 'Wildblood Beastkin',
    title: 'Pack Warden',
    icon: '🐾',
    accent: '#5fd4c2',
    lore: 'Kin of fang and claw who walk silently beside wild companions across marsh and peak.',
    bonusLabel: '+10% Pet Bond XP · +8% Pet Chance · +10% Hunting, Fishing & Beastcraft Speed',
    modifiers: {
      petBondXpPct: 10,
      petChancePct: 8,
      skillIntervalReductionPct: { hunting: 10, fishing: 10, beastcraft: 10 },
    },
  },
];

export const RACES_BY_ID: Record<RaceId, RaceDef> = Object.fromEntries(
  RACE_LIST.map((r) => [r.id, r]),
) as Record<RaceId, RaceDef>;

export function isValidRaceId(value: unknown): value is RaceId {
  return typeof value === 'string' && value in RACES_BY_ID;
}
