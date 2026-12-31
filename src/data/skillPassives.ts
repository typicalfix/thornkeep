import type { GameState, NonCombatSkillId, SkillId } from '../types/game';
import { getActionsForSkill } from './actions';
import { AGILITY_TRIALS } from './agilityTrials';
import { ITEMS } from './items';
import { SKILLS } from './skills';
import { PRAYERS } from './supportSystems';

export interface SkillPassiveSummary {
  liveBadges: string[];
  scalingNote: string;
  masterPerk: string;
  masterUnlocked: boolean;
  skillcapeName: string | null;
  nextUnlockLabel: string | null;
}

export function getSkillPassiveSummary(state: GameState, skillId: SkillId): SkillPassiveSummary {
  const lv = state.skills[skillId]?.level ?? 1;
  const def = SKILLS[skillId];
  const liveBadges: string[] = [];
  let scalingNote = '';
  let nextUnlockLabel: string | null = null;

  switch (skillId) {
    case 'attack':
      liveBadges.push(`+${Math.floor(lv * 2.4)} Base Melee Acc`);
      scalingNote = 'Each level grants +2.4 Melee Accuracy & unlocks higher-tier melee weapons.';
      break;
    case 'strength':
      liveBadges.push(`+${Math.floor(lv * 1.35)} Base Melee Max Hit`);
      scalingNote = 'Each level grants +1.35 Melee Max Hit scaling before gear & crit multipliers.';
      break;
    case 'defence':
      liveBadges.push(`+${Math.floor(lv * 2.3)} Base Evasion`);
      scalingNote = 'Each level grants +2.3 Evasion & unlocks higher-tier armor and shields.';
      break;
    case 'ranged':
      liveBadges.push(`+${Math.floor(lv * 2.5)} Ranged Acc`, `+${Math.floor(lv * 1.45)} Ranged Max Hit`);
      scalingNote = 'Each level grants +2.5 Ranged Accuracy, +1.45 Ranged Max Hit & unlocks bows/armor.';
      break;
    case 'magic':
      liveBadges.push(`+${Math.floor(lv * 2.5)} Magic Acc`, `+${Math.floor(lv * 1.55)} Magic Max Hit`);
      scalingNote = 'Each level grants +2.5 Magic Accuracy, +1.55 Magic Max Hit & unlocks staves/robes.';
      break;
    case 'hitpoints':
      liveBadges.push(`+${(lv - 1) * 8} Base Max HP`);
      scalingNote = 'Every level permanently adds +8 Base Max HP (amplified by % Max HP bonuses).';
      break;
    case 'prayer': {
      liveBadges.push(`+${lv * 15} Max Blessing Pool`);
      scalingNote = 'Every level adds +15 Max Blessing Points (3× cap) & unlocks stronger Combat Blessings.';
      const nextPrayer = PRAYERS.find((p) => p.levelReq > lv);
      if (nextPrayer) nextUnlockLabel = `Lv ${nextPrayer.levelReq}: ${nextPrayer.name}`;
      break;
    }
    case 'slayer':
      liveBadges.push(`Zones up to Bounties Lv ${lv}`);
      scalingNote = 'Unlocks high-tier combat zones (Lv 25 Citadel, Lv 50 Ridge, Lv 70 Void, Lv 85 Sanctum).';
      if (lv < 25) nextUnlockLabel = 'Lv 25: Ashen Citadel';
      else if (lv < 50) nextUnlockLabel = 'Lv 50: Dreadspire Ridge';
      else if (lv < 70) nextUnlockLabel = 'Lv 70: Shattered Void';
      else if (lv < 85) nextUnlockLabel = 'Lv 85: Astral Sanctum';
      break;
    case 'agility': {
      liveBadges.push(
        `+${(lv * 0.25).toFixed(1)}% Evasion`,
        `-${(lv * 0.1).toFixed(1)}% Global Interval`,
        `+${(lv * 0.12).toFixed(1)}% Attack Speed`,
        `+${(lv * 0.2).toFixed(1)}% Gold`,
        `+${(lv * 0.15).toFixed(1)}% Heisting Stealth`,
      );
      scalingNote = 'Every Acrobatics level permanently boosts all 5 realm-wide stats above!';
      const nextTrial = AGILITY_TRIALS.find((t) => t.levelReq > lv);
      if (nextTrial) nextUnlockLabel = `Lv ${nextTrial.levelReq}: ${nextTrial.name}`;
      break;
    }
    case 'thieving':
      liveBadges.push(`+${(lv * 0.45).toFixed(1)}% Pickpocket Stealth`, `+${((state.skills.agility?.level ?? 1) * 0.35).toFixed(1)}% from Acrobatics`);
      scalingNote = 'Higher Heisting & Acrobatics levels boost heist success rate up to 98%.';
      break;
    case 'hunting':
      liveBadges.push(`+${(lv * 0.4).toFixed(1)}% Trophy Drop Scaling`);
      scalingNote = 'Higher-tier hunts yield more Hunting Trophies to spend on Hunting Store relics (reset on Rebirth).';
      break;
    case 'cultivating':
      liveBadges.push('Real-time parallel plots', lv >= 100 ? '+25% Yield & +20% Speed Active' : 'Lv 100: +25% Yield & +20% Growth');
      scalingNote = 'Plots grow continuously during combat, skilling, and offline time.';
      break;
    case 'firemaking':
      liveBadges.push(state.bonfireBonusPct > 0 ? `Active Bonfire: +${state.bonfireBonusPct}% Global XP` : 'Kindle logs for Global XP Bonfires');
      scalingNote = 'Higher-tier logs fuel stronger Global XP Bonfires (up to +20% XP, +25% at Lv 100).';
      break;
    case 'salvaging':
      liveBadges.push(
        `+${(lv * 0.5).toFixed(1)}% Ember Dust Yield`,
        `+${(lv * 0.1).toFixed(1)}% Stone/Crystal Odds`,
      );
      scalingNote = 'Every level boosts Ember Dust yield (+0.5%/lv) & Upgrade Stone/Crystal odds (+0.1%/lv), and unlocks Ember Workbench recipes. Disassemble gives 100% XP; Instant/Auto-Salvage gives 40% XP.';
      break;
    default: {
      liveBadges.push(
        lv >= 100 ? 'Lv 100 Master Perk Active!' : `${100 - lv} lv to Master Perk`,
      );
      scalingNote = `Leveling unlocks stronger recipes & resources, culminating in the Lv 100 Master Perk & Master Mantle.`;
      break;
    }
  }

  if (!nextUnlockLabel && def.category !== 'combat' && skillId !== 'agility' && skillId !== 'cultivating') {
    const acts = getActionsForSkill(skillId as NonCombatSkillId);
    const nextAct = acts.find((a) => a.levelReq > lv);
    if (nextAct) nextUnlockLabel = `Lv ${nextAct.levelReq}: ${nextAct.name}`;
  }

  const cape = def.skillcapeId ? ITEMS[def.skillcapeId] : null;
  return {
    liveBadges,
    scalingNote,
    masterPerk: def.masterPerk,
    masterUnlocked: lv >= 100,
    skillcapeName: cape?.name ?? null,
    nextUnlockLabel,
  };
}
