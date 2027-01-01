import type { EquipmentSlot } from '../types/game';

export const EMPOWERABLE_SLOTS: Array<{ slot: EquipmentSlot; label: string }> = [
  { slot: 'weapon', label: 'Weapon' },
  { slot: 'offhand', label: 'Offhand / Shield' },
  { slot: 'helm', label: 'Helm / Headgear' },
  { slot: 'body', label: 'Body Armor' },
  { slot: 'legs', label: 'Legs' },
  { slot: 'ring', label: 'Ring 1' },
  { slot: 'ring2', label: 'Ring 2' },
  { slot: 'amulet', label: 'Amulet' },
  { slot: 'cape', label: 'Cape' },
];

export function getMaxSlotEmpowerRank(rebirthCount: number): number {
  return Math.min(10, 3 + Math.max(0, rebirthCount) * 2);
}

export function getMaxTotalSlotEmpowerRanks(rebirthCount: number): number {
  return EMPOWERABLE_SLOTS.length * getMaxSlotEmpowerRank(rebirthCount);
}
