import { isBeastcraftUnlocked } from './beastcraft';
import { ITEMS } from './items';
import { countClaimableTavernBounties } from './tavernSystems';
import { SHOP_UPGRADES_BY_ID } from './realmSystems';
import { computeCombatLevel } from './xp';
import type { GameState, ViewId } from '../types/game';

export interface FeatureUnlockRule {
  viewId: ViewId;
  label: string;
  requirementLabel: string;
  spriteKey: string;
  check: (state: GameState) => boolean;
}

export interface ShopUnlockRule {
  upgradeId: string;
  requirementLabel: string;
  check: (state: GameState) => boolean;
}

function ownedQty(state: GameState, itemId: string): number {
  return (state.bank[itemId] ?? 0) + (state.inventory?.[itemId] ?? 0);
}

function totalLevelOf(state: GameState): number {
  return state.metaTotalLevel || Object.values(state.skills).reduce((s, sk) => s + (sk?.level ?? 1), 0);
}

function combatLevelOf(state: GameState): number {
  const sk = state.skills;
  return state.metaCombatLevel || computeCombatLevel({
    attack: sk.attack?.level ?? 1,
    strength: sk.strength?.level ?? 1,
    defence: sk.defence?.level ?? 1,
    ranged: sk.ranged?.level ?? 1,
    magic: sk.magic?.level ?? 1,
    hitpoints: sk.hitpoints?.level ?? 1,
    prayer: sk.prayer?.level ?? 1,
  });
}

function ownsAnySkillingPiece(state: GameState): boolean {
  for (const [id, qty] of Object.entries(state.bank)) {
    if (qty > 0 && ITEMS[id]?.isSkillingGear) return true;
  }
  for (const [id, qty] of Object.entries(state.inventory ?? {})) {
    if (qty > 0 && ITEMS[id]?.isSkillingGear) return true;
  }
  return false;
}

function ownsAnyEgg(state: GameState): boolean {
  return (
    ownedQty(state, 'egg_verdant') > 0 ||
    ownedQty(state, 'egg_ember') > 0 ||
    ownedQty(state, 'egg_astral') > 0
  );
}

export const FEATURE_UNLOCK_RULES: FeatureUnlockRule[] = [
  {
    viewId: 'forge',
    label: 'Forge',
    requirementLabel: 'Combat Lv 8 or Smithing Lv 5',
    spriteKey: 'skill_smithing',
    check: (s) => combatLevelOf(s) >= 8 || (s.skills.smithing?.level ?? 1) >= 5 || ownedQty(s, 'mat_refine_stone') > 0,
  },
  {
    viewId: 'stats',
    label: 'Stats & Caps',
    requirementLabel: 'Total Lv 25',
    spriteKey: 'skill_attack',
    check: (s) => totalLevelOf(s) >= 25,
  },
  {
    viewId: 'tavern',
    label: 'Tavern',
    requirementLabel: 'Total Lv 35',
    spriteKey: 'item_chest',
    check: (s) => totalLevelOf(s) >= 35 || countClaimableTavernBounties(s) > 0,
  },
  {
    viewId: 'pets',
    label: 'Pets',
    requirementLabel: 'Total Lv 40 or find a Pet/Egg',
    spriteKey: 'pet_ember_fox',
    check: (s) => totalLevelOf(s) >= 40 || s.ownedPets.length > 0 || ownsAnyEgg(s),
  },
  {
    viewId: 'factions',
    label: 'Factions',
    requirementLabel: 'Total Lv 50',
    spriteKey: 'sys_factions',
    check: (s) =>
      totalLevelOf(s) >= 50 ||
      Boolean(s.swornFaction) ||
      Object.values(s.factionRep ?? {}).some((v) => (v ?? 0) > 0),
  },
  {
    viewId: 'dungeons',
    label: 'Endless Dungeons',
    requirementLabel: 'Combat Lv 18',
    spriteKey: 'skill_slayer',
    check: (s) =>
      combatLevelOf(s) >= 18 ||
      Object.values(s.dungeonBestFloors ?? {}).some((f) => (f ?? 0) > 0),
  },
  {
    viewId: 'bosses',
    label: 'World Bosses',
    requirementLabel: 'Combat Lv 28',
    spriteKey: 'boss_morvane',
    check: (s) =>
      combatLevelOf(s) >= 28 ||
      Object.values(s.bossKills ?? {}).some((k) => (k ?? 0) > 0),
  },
  {
    viewId: 'beastcraft',
    label: 'Beastcraft',
    requirementLabel: 'Hunting Lv 20 or Total Lv 150',
    spriteKey: 'skill_beastcraft',
    check: (s) => isBeastcraftUnlocked(s),
  },
  {
    viewId: 'rebirth',
    label: 'Altar of Rebirth',
    requirementLabel: 'Total Lv 150',
    spriteKey: 'sys_rebirth',
    check: (s) => totalLevelOf(s) >= 150 || (s.rebirthCount ?? 0) >= 1,
  },
];

export const FEATURE_UNLOCK_RULES_BY_VIEW: Partial<Record<ViewId, FeatureUnlockRule>> = Object.fromEntries(
  FEATURE_UNLOCK_RULES.map((r) => [r.viewId, r]),
);

export const SHOP_UNLOCK_RULES: ShopUnlockRule[] = [
  { upgradeId: 'qol_dual_wc', requirementLabel: 'Logging Lv 20', check: (s) => (s.skills.woodcutting?.level ?? 1) >= 20 },
  { upgradeId: 'qol_auto_replant', requirementLabel: 'Farming Lv 5', check: (s) => (s.skills.cultivating?.level ?? 1) >= 5 },
  { upgradeId: 'qol_verdant_harvest', requirementLabel: 'Farming Lv 15', check: (s) => (s.skills.cultivating?.level ?? 1) >= 15 },
  { upgradeId: 'qol_auto_bury', requirementLabel: 'Blessings Lv 5', check: (s) => (s.skills.prayer?.level ?? 1) >= 5 },
  { upgradeId: 'qol_blessing_eff', requirementLabel: 'Blessings Lv 15', check: (s) => (s.skills.prayer?.level ?? 1) >= 15 },
  { upgradeId: 'qol_blessing_slot', requirementLabel: 'Blessings Lv 25', check: (s) => (s.skills.prayer?.level ?? 1) >= 25 },
  { upgradeId: 'qol_auto_quick_dash', requirementLabel: 'Acrobatics Lv 10', check: (s) => (s.skills.agility?.level ?? 1) >= 10 },
  { upgradeId: 'qol_windrunner_boots', requirementLabel: 'Acrobatics Lv 25', check: (s) => (s.skills.agility?.level ?? 1) >= 25 },
  { upgradeId: 'qol_shadowstep_gloves', requirementLabel: 'Heisting Lv 20', check: (s) => (s.skills.thieving?.level ?? 1) >= 20 },
  { upgradeId: 'qol_auto_salvage', requirementLabel: 'Salvaging Lv 5', check: (s) => (s.skills.salvaging?.level ?? 1) >= 5 },
  { upgradeId: 'qol_salvage_mastery', requirementLabel: 'Salvaging Lv 20', check: (s) => (s.skills.salvaging?.level ?? 1) >= 20 },
  { upgradeId: 'qol_beast_sanctuary', requirementLabel: 'Beastcraft Lv 15', check: (s) => (s.skills.beastcraft?.level ?? 1) >= 15 },
  { upgradeId: 'qol_beast_auto_dispatch', requirementLabel: 'Beastcraft Lv 30', check: (s) => (s.skills.beastcraft?.level ?? 1) >= 30 },
  { upgradeId: 'qol_auto_potion', requirementLabel: 'Alchemy Lv 10', check: (s) => (s.skills.alchemy?.level ?? 1) >= 10 },
  { upgradeId: 'qol_auto_pet', requirementLabel: 'Total Lv 40 or 1+ Pet', check: (s) => totalLevelOf(s) >= 40 || s.ownedPets.length > 0 },
  { upgradeId: 'qol_incubator_slot', requirementLabel: 'Total Lv 40 or 1+ Pet/Egg', check: (s) => totalLevelOf(s) >= 40 || s.ownedPets.length > 0 || ownsAnyEgg(s) },
  { upgradeId: 'qol_auto_faction', requirementLabel: 'Total Lv 50 or sworn House', check: (s) => totalLevelOf(s) >= 50 || Boolean(s.swornFaction) },
  { upgradeId: 'qol_slot_empower', requirementLabel: 'Smithing Lv 25 or Combat Lv 25', check: (s) => (s.skills.smithing?.level ?? 1) >= 25 || combatLevelOf(s) >= 25 },
  { upgradeId: 'qol_shiny_lens', requirementLabel: 'Rebirth 1+', check: (s) => (s.rebirthCount ?? 0) >= 1 },
  { upgradeId: 'qol_ember_pity', requirementLabel: 'Combat Lv 25 or Total Lv 80', check: (s) => combatLevelOf(s) >= 25 || totalLevelOf(s) >= 80 },
  { upgradeId: 'qol_unique_compass', requirementLabel: 'Combat Lv 20', check: (s) => combatLevelOf(s) >= 20 },
  { upgradeId: 'qol_phoenix_ward', requirementLabel: 'Combat Lv 25', check: (s) => combatLevelOf(s) >= 25 },
  { upgradeId: 'qol_auto_equip_best', requirementLabel: 'Combat Lv 15', check: (s) => combatLevelOf(s) >= 15 },
  { upgradeId: 'qol_auto_skilling_gear', requirementLabel: 'Total Lv 60 or own Skilling Gear', check: (s) => totalLevelOf(s) >= 60 || ownsAnySkillingPiece(s) },
  { upgradeId: 'qol_multi_craft', requirementLabel: 'Total Lv 45', check: (s) => totalLevelOf(s) >= 45 },
  { upgradeId: 'qol_preserve_catalyst', requirementLabel: 'Total Lv 50', check: (s) => totalLevelOf(s) >= 50 },
];

export const SHOP_UNLOCK_RULES_BY_ID: Record<string, ShopUnlockRule> = Object.fromEntries(
  SHOP_UNLOCK_RULES.map((r) => [r.upgradeId, r]),
);

export function getFeatureUnlockInfo(viewId: ViewId): FeatureUnlockRule | undefined {
  return FEATURE_UNLOCK_RULES_BY_VIEW[viewId];
}

export function isFeatureUnlocked(state: GameState, viewId: ViewId): boolean {
  if (state.settings?.showAllLockedContent) return true;
  if ((state.rebirthCount ?? 0) >= 1) return true;
  const rule = FEATURE_UNLOCK_RULES_BY_VIEW[viewId];
  if (!rule) return true;
  return rule.check(state);
}

export function getShopUpgradeUnlockInfo(
  state: GameState,
  upgradeId: string,
): { unlocked: boolean; requirementLabel: string | null } {
  const rule = SHOP_UNLOCK_RULES_BY_ID[upgradeId];
  if (!rule) return { unlocked: true, requirementLabel: null };
  const owned = (state.qolUpgrades?.[upgradeId] ?? 0) > 0 || (state.huntingUpgrades?.[upgradeId] ?? 0) > 0;
  if (owned) return { unlocked: true, requirementLabel: null };
  if (state.settings?.showAllLockedContent) return { unlocked: true, requirementLabel: null };
  // Rebirth 1+ veterans unlock all shop upgrades automatically (unless disabled above)
  if ((state.rebirthCount ?? 0) >= 1) return { unlocked: true, requirementLabel: null };
  return {
    unlocked: rule.check(state),
    requirementLabel: rule.requirementLabel,
  };
}

export function getAlreadyUnlockedProgressionIds(state: GameState): string[] {
  const ids: string[] = [];
  for (const r of FEATURE_UNLOCK_RULES) {
    if (isFeatureUnlocked(state, r.viewId)) ids.push(`feat:${r.viewId}`);
  }
  for (const r of SHOP_UNLOCK_RULES) {
    if (getShopUpgradeUnlockInfo(state, r.upgradeId).unlocked) ids.push(`shop:${r.upgradeId}`);
  }
  return ids;
}

export interface ProgressionUnlockToast {
  id: string;
  kind: 'feature' | 'shop';
  title: string;
  body: string;
  spriteKey: string;
}

export function detectNewProgressionUnlocks(state: GameState): ProgressionUnlockToast[] {
  if (state.settings?.showAllLockedContent) return [];
  if (!Array.isArray(state.notifiedProgressionUnlocks)) {
    state.notifiedProgressionUnlocks = getAlreadyUnlockedProgressionIds(state);
    return [];
  }
  const seen = new Set(state.notifiedProgressionUnlocks);
  const alerts: ProgressionUnlockToast[] = [];

  for (const r of FEATURE_UNLOCK_RULES) {
    const key = `feat:${r.viewId}`;
    if (!seen.has(key) && isFeatureUnlocked(state, r.viewId)) {
      state.notifiedProgressionUnlocks.push(key);
      seen.add(key);
      alerts.push({
        id: key,
        kind: 'feature',
        title: `🔓 Unlocked: ${r.label}!`,
        body: `Now available in your Sidebar (${r.requirementLabel}).`,
        spriteKey: r.spriteKey,
      });
    }
  }

  for (const r of SHOP_UNLOCK_RULES) {
    const key = `shop:${r.upgradeId}`;
    if (!seen.has(key) && getShopUpgradeUnlockInfo(state, r.upgradeId).unlocked) {
      state.notifiedProgressionUnlocks.push(key);
      seen.add(key);
      const upg = SHOP_UPGRADES_BY_ID[r.upgradeId];
      if (upg) {
        alerts.push({
          id: key,
          kind: 'shop',
          title: `🛒 Shop Upgrade Unlocked: ${upg.name}`,
          body: `${upg.effectLabel} (${r.requirementLabel}).`,
          spriteKey: 'item_gold',
        });
      }
    }
  }

  return alerts;
}
