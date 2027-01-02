import React, { Suspense, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Box,
  Flame,
  Gift,
  Heart,
  Package,
  Recycle,
  Repeat,
  Shield,
  Skull,
  SlidersHorizontal,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import { COMBAT_ZONES, DUNGEONS, DUNGEONS_BY_ID, getWorldTierDef, getZoneBossUnlockProgress, MONSTERS, WORLD_BOSSES, WORLD_BOSSES_BY_ID, WORLD_TIERS, ZONE_BOSSES_BY_ZONE_ID } from '../data/combat';
import { BOSS_TROPHY_BY_BOSS_ID, isBossCosmeticUnlocked } from '../data/bossCosmetics';
import { getActiveWeeklyTrial, WEEKLY_TRIAL_REWARDS, WEEKLY_TRIALS_BY_ID } from '../data/weeklyTrials';
import { DUNGEON_BOON_COUNTDOWN_MS, DUNGEON_BOON_FOCUS_META, DUNGEON_BOONS_BY_ID } from '../data/dungeonBoons';
import {
  BOSS_RUSH_MILESTONES,
  BOSS_RUSH_TIERS,
  canUnlockStylePerk,
  COMBAT_STYLE_PERKS,
  ELITE_AFFIXES_BY_ID,
  hasStylePerk,
} from '../data/endgameSystems';
import { getGameModeBadge } from '../data/gameModes';
import { getEquippedTitle } from '../data/titles';
import { COMPANION_SKILL_INFO, formatCompanionSkillEffect, getBestiaryBonuses, getDungeonFloorAffix, getMonsterBestiaryLore, getCompanionSkillPower } from '../data/progressionSystems';
import { EQUIPMENT_TAG_META, ITEMS } from '../data/items';
import { getActiveWorldEvent, PETS, PETS_BY_ID } from '../data/realmSystems';
import { shouldFlipPetSprite } from '../data/spriteMap';
import { getEffectivePetChance } from '../engine/skillEngine';
import { getSkillPassiveSummary } from '../data/skillPassives';
import { SKILLS, SKILLS_BY_CATEGORY } from '../data/skills';
import { getBountyStreakBonusPct, getMaxActivePrayers, getSlayerRerollCost, isSlayerShopItemRebirthSafe, PRAYERS, PRAYERS_BY_ID, SLAYER_SHOP, SLAYER_TIERS, SOVEREIGN_SHOP } from '../data/supportSystems';
import { formatDuration, formatNumber, xpForLevel } from '../data/xp';
import {
  calculateCombatSafety,
  COMBAT_XP_OPTIONS_BY_STYLE,
  computePlayerAccuracy,
  computePlayerMaxHit,
  EQUIPMENT_SET_META,
  findBestOwnedBountyHelm,
  formatCombatStyleLabel,
  getActiveCombatXpSkills,
  getCombatXpSharePct,
  getDefenceXpSplitPct,
  getActiveMonsterDef,
  getEffectiveMonsterMaxHp,
  getLoadoutCombatStyle,
  getMonsterVariantStats,
  hasAutoSwitchLoadout,
} from '../engine/combatEngine';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { estimateCombatSuccess, estimatePotionRemainingMs, getRareVariantOdds } from '../engine/itemHelpers';
import { getCachedUiModifiers, getEffectiveChestDropChance, getUniqueDropCap, NON_BOSS_CHEST_CAP } from '../engine/modifiers';
import { REBIRTH_TRIALS_BY_ID, EMBER_ECHOES_BY_ID } from '../data/rebirthMechanics';
import { isSalvageableItem, ONE_TIME_BOUNTY_GEAR_IDS } from '../engine/salvageEngine';
import { Tooltip } from './Tooltip';
import type { CombatXpSkill, ItemDef, LootRouteCategory, LootRouteMode, MonsterDef, SlayerTierDef } from '../types/game';
import { getFeatureUnlockInfo, isFeatureUnlocked } from '../data/progressionUnlocks';
import { getGearOutfitStyle, resolveGearArmorTints } from '../data/paintedHero';
import { useComposedHero } from '../engine/heroCompositor';
import { Sprite } from './Sprite';

const BattleArena3D = React.lazy(() => import('./BattleArena3D'));

function summarizeItemStats(item: ItemDef): string {
  const parts: string[] = [];
  const s = item.stats;
  if (s?.attackBonus) parts.push(`+${s.attackBonus} ATK`);
  if (s?.strengthBonus) parts.push(`+${s.strengthBonus} STR`);
  if (s?.rangedAttack) parts.push(`+${s.rangedAttack} R.ATK`);
  if (s?.rangedStrength) parts.push(`+${s.rangedStrength} R.STR`);
  if (s?.magicAttack) parts.push(`+${s.magicAttack} M.ATK`);
  if (s?.magicDamagePct) parts.push(`+${s.magicDamagePct}% M.DMG`);
  if (s?.defenceBonus) parts.push(`+${s.defenceBonus} DEF`);
  if (s?.damageReduction) parts.push(`+${s.damageReduction}% DR`);
  if (s?.maxHpBonus) parts.push(`+${s.maxHpBonus} HP`);
  if (s?.hazardResist) parts.push(`+${s.hazardResist}% HazRes`);
  const m = item.modifiers;
  if (m?.damagePct) parts.push(`+${m.damagePct}% DMG`);
  if (m?.meleeDamagePct) parts.push(`+${m.meleeDamagePct}% Melee`);
  if (m?.critChancePct) parts.push(`+${m.critChancePct}% Crit`);
  if (m?.critDamagePct) parts.push(`+${m.critDamagePct}% CritDmg`);
  if (m?.lifestealPct) parts.push(`+${m.lifestealPct}% LS`);
  if (m?.attackSpeedPct) parts.push(`+${m.attackSpeedPct}% ASPD`);
  if (m?.goldPct) parts.push(`+${m.goldPct}% Gold`);
  if (m?.dropRatePct) parts.push(`+${m.dropRatePct}% Drop`);
  if (m?.globalXpPct) parts.push(`+${m.globalXpPct}% XP`);
  if (m?.evasionPct) parts.push(`+${m.evasionPct}% Eva`);
  if (m?.foodHealingPct) parts.push(`+${m.foodHealingPct}% Heal`);
  if (m?.prayerCostReductionPct) parts.push(`-${m.prayerCostReductionPct}% BlsDrain`);
  if (m?.damageReductionPct) parts.push(`+${m.damageReductionPct}% DR`);
  return parts.join(' · ');
}

export const CombatView: React.FC<{ initialTab?: 'zones' | 'dungeons' | 'bosses' }> = ({ initialTab = 'zones' }) => {
  const {
    state,
    setView,
    startZoneCombat,
    startDungeon,
    startWorldBoss,
    startBossRush,
    startWeeklyTrial,
    unlockStylePerk,
    stopActivity,
    toggleCombatXpSkill,
    setEquipmentSet,
    toggleAutoEat,
    toggleAutoSpecial,
    toggleAutoSwitchLoadout,
    toggleAutoEquipBountyHelm,
    toggleAutoRestockPotion,
    triggerSpecialAttack,
    triggerCombatGuard,
    chooseDungeonBoon,
    manualEat,
    equipFood,
    togglePrayer,
    setDungeonAutoExit,
    toggleDungeonHardcore,
    takeSlayerTask,
    rerollSlayerTask,
    buySlayerItem,
    buySovereignItem,
    setAttunedBoss,
    setWorldTier,
    toggleAutoSlayer,
    lootItemFromBox,
    lootAllFromBox,
    salvageLootBoxGear,
    setShowAutoLootModal,
    setShowCharacterEditor,
    clearLootBox,
    setLootRouteMode,
    setLootCategoryRouting,
    applyLootRoutePreset,
    updateSettings,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      startZoneCombat: s.startZoneCombat,
      startDungeon: s.startDungeon,
      startWorldBoss: s.startWorldBoss,
      startBossRush: s.startBossRush,
      startWeeklyTrial: s.startWeeklyTrial,
      unlockStylePerk: s.unlockStylePerk,
      stopActivity: s.stopActivity,
      toggleCombatXpSkill: s.toggleCombatXpSkill,
      setEquipmentSet: s.setEquipmentSet,
      toggleAutoEat: s.toggleAutoEat,
      toggleAutoSpecial: s.toggleAutoSpecial,
      toggleAutoSwitchLoadout: s.toggleAutoSwitchLoadout,
      toggleAutoEquipBountyHelm: s.toggleAutoEquipBountyHelm,
      toggleAutoRestockPotion: s.toggleAutoRestockPotion,
      triggerSpecialAttack: s.triggerSpecialAttack,
      triggerCombatGuard: s.triggerCombatGuard,
      chooseDungeonBoon: s.chooseDungeonBoon,
      manualEat: s.manualEat,
      equipFood: s.equipFood,
      togglePrayer: s.togglePrayer,
      buryBones: s.buryBones,
      setDungeonAutoExit: s.setDungeonAutoExit,
      toggleDungeonHardcore: s.toggleDungeonHardcore,
      takeSlayerTask: s.takeSlayerTask,
      rerollSlayerTask: s.rerollSlayerTask,
      buySlayerItem: s.buySlayerItem,
      buySovereignItem: s.buySovereignItem,
      setAttunedBoss: s.setAttunedBoss,
      setWorldTier: s.setWorldTier,
      toggleAutoSlayer: s.toggleAutoSlayer,
      lootItemFromBox: s.lootItemFromBox,
      lootAllFromBox: s.lootAllFromBox,
      salvageLootBoxGear: s.salvageLootBoxGear,
      setShowAutoLootModal: s.setShowAutoLootModal,
      setShowCharacterEditor: s.setShowCharacterEditor,
      clearLootBox: s.clearLootBox,
      setLootRouteMode: s.setLootRouteMode,
      setLootCategoryRouting: s.setLootCategoryRouting,
      applyLootRoutePreset: s.applyLootRoutePreset,
      updateSettings: s.updateSettings,
    })),
  );

  const [tab, setTabState] = useState<'zones' | 'dungeons' | 'bosses' | 'slayer'>(() =>
    initialTab === 'zones' ? (state.settings.lastCombatTab ?? 'zones') : initialTab,
  );
  const setTab = (next: 'zones' | 'dungeons' | 'bosses' | 'slayer') => {
    setTabState(next);
    updateSettings({ lastCombatTab: next });
  };
  const [selectedZoneId, setSelectedZoneId] = useState<string>(() => {
    const candidate = state.activeCombat?.zoneId ?? state.settings.lastCombatZoneId;
    return candidate && COMBAT_ZONES.some((z) => z.id === candidate) ? candidate : COMBAT_ZONES[0].id;
  });
  const [dropModalMonster, setDropModalMonster] = useState<MonsterDef | null>(null);
  const [showCombatPassives, setShowCombatPassives] = useState(false);
  const [showCombatOptions, setShowCombatOptions] = useState(false);
  const [showBlessingsDrawer, setShowBlessingsDrawer] = useState(false);
  const [showSessionDrawer, setShowSessionDrawer] = useState(false);
  const [showLootSettings, setShowLootSettings] = useState(false);
  const [showRouteRules, setShowRouteRules] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [bossRushTier, setBossRushTier] = useState<'zone_gauntlet' | 'standard' | 'apex'>('zone_gauntlet');
  const [hcConfirmTier, setHcConfirmTier] = useState<'zone_gauntlet' | 'standard' | 'apex' | null>(null);
  const [rerollTier, setRerollTier] = useState<SlayerTierDef['id'] | ''>('');
  const [phase2Banner, setPhase2Banner] = useState<{ key: number; phaseTwoName: string; enragePct: number } | null>(null);
  const combatDropBeam = useGameStore((s) => s.combatDropBeam);
  const mountDropBeamSeqRef = useRef<number>(combatDropBeam?.seq ?? 0);
  const [activeDropBeam, setActiveDropBeam] = useState<typeof combatDropBeam>(null);
  const focusedCombatTarget = useGameStore((s) => s.focusedCombatTarget);
  const clearFocusedCombatTarget = useGameStore((s) => s.clearFocusedCombatTarget);
  const saveBlessingPreset = useGameStore((s) => s.saveBlessingPreset);
  const applyBlessingPreset = useGameStore((s) => s.applyBlessingPreset);
  const toggleAutoSwitchBlessings = useGameStore((s) => s.toggleAutoSwitchBlessings);
  const prevBossPhaseRef = useRef<{ enemyId: string; phase: 1 | 2 }>({ enemyId: '', phase: 1 });
  const dropDialogRef = useRef<HTMLDialogElement>(null);
  const mountHitSeqRef = useRef<number>(state.activeCombat?.lastHitSeq ?? 0);
  const mountPlayerHitSeqRef = useRef<number>(state.activeCombat?.lastPlayerHitSeq ?? 0);
  const mountHealSeqRef = useRef<number>(state.activeCombat?.lastHealSeq ?? 0);
  const mountSetProcSeqRef = useRef<number>(state.activeCombat?.lastSetProcSeq ?? 0);
  const mountCounterSeqRef = useRef<number>(state.activeCombat?.lastCounterSeq ?? 0);

  // Sync deep-linked enemy highlight, zone switch & smooth scroll
  useEffect(() => {
    if (!focusedCombatTarget) return;
    if (focusedCombatTarget.mode === 'boss') {
      setTabState('bosses');
    } else {
      setTabState('zones');
      if (focusedCombatTarget.zoneId && COMBAT_ZONES.some((z) => z.id === focusedCombatTarget.zoneId)) {
        setSelectedZoneId(focusedCombatTarget.zoneId);
      }
    }
    const scrollTimer = window.setTimeout(() => {
      const sel =
        focusedCombatTarget.mode === 'boss' && focusedCombatTarget.bossId
          ? `[data-boss-id="${focusedCombatTarget.bossId}"]`
          : focusedCombatTarget.monsterId
            ? `[data-monster-id="${focusedCombatTarget.monsterId}"]`
            : null;
      if (sel) {
        const el = document.querySelector(sel);
        if (el && typeof el.scrollIntoView === 'function') {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }, 120);
    const clearTimer = window.setTimeout(() => {
      clearFocusedCombatTarget();
    }, 5500);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [focusedCombatTarget, clearFocusedCombatTarget]);

  useEffect(() => {
    const dlg = dropDialogRef.current;
    if (!dlg) return;
    if (dropModalMonster) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [dropModalMonster]);

  const mods = getCachedUiModifiers(state);
  const enemy = getActiveMonsterDef(state);
  const c = state.activeCombat;

  useEffect(() => {
    if (!combatDropBeam || combatDropBeam.seq <= mountDropBeamSeqRef.current) return;
    mountDropBeamSeqRef.current = combatDropBeam.seq;
    setActiveDropBeam(combatDropBeam);
    const timer = window.setTimeout(() => {
      setActiveDropBeam((cur) => (cur?.seq === combatDropBeam.seq ? null : cur));
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [combatDropBeam]);

  useEffect(() => {
    if (!enemy || !c) {
      prevBossPhaseRef.current = { enemyId: '', phase: 1 };
      setPhase2Banner(null);
      return;
    }
    if (c.respawnTimerMs > 0) {
      setPhase2Banner(null);
      return;
    }
    let timer: number | undefined;
    if (
      enemy.isBoss &&
      c.enemyPhase === 2 &&
      prevBossPhaseRef.current.enemyId === enemy.id &&
      prevBossPhaseRef.current.phase === 1
    ) {
      const enragePct = Math.round(((enemy.phaseTwoEnrageMult ?? 1.25) - 1) * 100);
      setPhase2Banner({
        key: Date.now(),
        phaseTwoName: enemy.phaseTwoName ?? enemy.name,
        enragePct,
      });
      timer = window.setTimeout(() => setPhase2Banner(null), 3200);
    }
    prevBossPhaseRef.current = { enemyId: enemy.id, phase: c.enemyPhase };
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [enemy?.id, enemy?.isBoss, enemy?.phaseTwoName, enemy?.phaseTwoEnrageMult, c?.enemyPhase, c?.respawnTimerMs]);

  const activeLoadout = state.equipmentSets[state.activeEquipmentSet];
  const gearStyle = getGearOutfitStyle(activeLoadout, state.combatStyle, ITEMS);
  const gearTints = resolveGearArmorTints(activeLoadout, ITEMS, state.raceId);
  const { portraitSrc: heroPortraitSrc, fighterSrc: heroFighterSrc } = useComposedHero(
    state.characterAppearance,
    state.combatStyle,
    gearStyle,
    gearTints,
    state.raceId,
  );

  const backdrop = (() => {
    if (c?.mode === 'dungeon' && c.dungeonId) return DUNGEONS_BY_ID[c.dungeonId]?.backdrop;
    if ((c?.mode === 'boss' || c?.mode === 'boss_rush') && c.bossId) return WORLD_BOSSES_BY_ID[c.bossId]?.backdrop;
    if (c?.mode === 'weekly_trial') return './assets/sprites/backdrops/zone_sanctum.webp';
    if (c?.mode === 'boss_rush' && c.monsterId) {
      const zId = MONSTERS[c.monsterId]?.zoneId;
      if (zId) return COMBAT_ZONES.find((z) => z.id === zId)?.backdrop;
    }
    if (c?.zoneId) return COMBAT_ZONES.find((z) => z.id === c.zoneId)?.backdrop;
    return COMBAT_ZONES.find((z) => z.id === selectedZoneId)?.backdrop ?? './assets/sprites/backdrops/zone_woods.webp';
  })();

  const safety = enemy ? calculateCombatSafety(state, enemy, mods) : null;
  const activePet = state.activePetId ? PETS_BY_ID[state.activePetId] : null;
  const secondaryPet =
    state.rebirthCount >= 3 && state.secondaryPetId && state.secondaryPetId !== state.activePetId
      ? PETS_BY_ID[state.secondaryPetId]
      : null;
  const activeWeaponId = activeLoadout?.weapon;
  const activeWeaponItem = activeWeaponId ? ITEMS[activeWeaponId] : null;
  const activeOffhandId = activeLoadout?.offhand;
  const activeOffhandItem = activeOffhandId ? ITEMS[activeOffhandId] : null;
  const heroDisplayMode = state.settings.combatHeroDisplay === 'portrait' ? 'portrait' : 'fighter';
  const arenaZoneId = c?.zoneId ?? enemy?.zoneId ?? selectedZoneId;
  const arenaMode = state.settings.combatArenaMode ?? '3d';
  const use3D = arenaMode === '3d' && !webglFailed;
  const allOwnedIds = Array.from(new Set([...Object.keys(state.bank), ...Object.keys(state.inventory ?? {})]));
  const ownedQtyOf = (id: string) => (state.bank[id] ?? 0) + (state.inventory?.[id] ?? 0);
  const ownedFoods = allOwnedIds.filter((id) => ITEMS[id]?.kind === 'food' && ownedQtyOf(id) > 0);

  const arenaToggleBtn = (
    <button
      type="button"
      className="btn btn-sm battle-3d-mode-toggle"
      onClick={() => {
        if (webglFailed) {
          setWebglFailed(false);
          updateSettings({ combatArenaMode: '3d' });
        } else {
          updateSettings({ combatArenaMode: use3D ? '2d' : '3d' });
        }
      }}
      title={
        webglFailed
          ? 'WebGL failed to initialize — click to retry 3D Arena'
          : use3D
            ? 'Switch to Classic 2D Combat Stage'
            : 'Switch to 3D Animated Combat Arena (WebGL)'
      }
    >
      <Box size={11} /> {use3D ? '3D' : '2D'}
    </button>
  );

  const enemyVariant = c?.enemyVariant ?? 'normal';
  const isEnemyShiny = enemyVariant === 'shiny';
  const enemyVariantStats = getMonsterVariantStats(enemyVariant);
  const enemyBaseFilter = enemy?.spriteFilter && enemy.spriteFilter !== 'none' ? `${enemy.spriteFilter} ` : '';
  const enemyPhaseGlow = c?.enemyPhase === 2 ? ' drop-shadow(0 0 22px rgba(232,75,122,0.88))' : '';
  const enemyVariantFilter = enemy
    ? isEnemyShiny
      ? `${enemyBaseFilter}brightness(1.18) saturate(1.42) drop-shadow(0 0 12px rgba(255,215,96,0.92))${enemyPhaseGlow}`
      : `${enemyBaseFilter}${enemyPhaseGlow}`.trim() || undefined
    : undefined;

  const phase2ArenaOverlay = (
    <>
      {Boolean((enemy?.isBoss || enemy?.isZoneBoss) && c?.enemyPhase === 2 && c.respawnTimerMs <= 0) && (
        <div className="arena-phase2-vignette" aria-hidden="true" />
      )}
      {Boolean(c && c.enemyTelegraph && c.respawnTimerMs <= 0) && (
        <div className="arena-telegraph-callout" role="status">
          ⚠ {c!.enemyTelegraph} — PARRY OR SHATTER!
        </div>
      )}
      {phase2Banner && (
        <div key={phase2Banner.key} className="boss-phase2-callout" aria-live="polite">
          <div className="boss-phase2-callout-eyebrow">⚡ PHASE II · ENRAGED · +{phase2Banner.enragePct}% DMG</div>
          <div className="boss-phase2-callout-name">{phase2Banner.phaseTwoName}</div>
        </div>
      )}
    </>
  );

  return (
    <div>
      {/* Non-Blocking Endless Dungeon Guardian Boon Ribbon (1-of-3, 10s AFK Auto-Pick) */}
      {c?.mode === 'dungeon' && c.pendingDungeonBoonOffer && c.pendingDungeonBoonOffer.length > 0 && (() => {
        const boonFocus = state.settings.dungeonBoonFocus ?? 'offense';
        const timerMs = Math.max(0, c.pendingDungeonBoonTimerMs ?? 0);
        const timerPct = Math.min(100, (timerMs / DUNGEON_BOON_COUNTDOWN_MS) * 100);
        return (
          <div
            className="panel"
            style={{
              marginBottom: 10,
              padding: '10px 14px',
              borderColor: 'rgba(196,164,250,0.75)',
              background: 'linear-gradient(135deg, rgba(30,22,48,0.96), rgba(24,20,32,0.96))',
            }}
            role="region"
            aria-label="Dungeon Guardian Boon Choice"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ color: '#e9d5ff', fontSize: 13.5 }}>
                  ✦ Floor {c.pendingDungeonBoonFloor ?? ''} Guardian Boon — Choose 1 of 3
                </strong>
                <span className="badge badge-gold tabular" style={{ fontSize: 11 }}>
                  Auto-picks {DUNGEON_BOON_FOCUS_META[boonFocus].label} in {Math.max(1, Math.ceil(timerMs / 1000))}s
                </span>
              </div>
              <div style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>AFK Focus:</span>
                {(['offense', 'defense', 'loot'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`btn btn-sm ${boonFocus === f ? 'btn-gold' : ''}`}
                    style={{ padding: '1px 7px', fontSize: 10.5 }}
                    onClick={() => updateSettings({ dungeonBoonFocus: f })}
                  >
                    {DUNGEON_BOON_FOCUS_META[f].label}
                  </button>
                ))}
              </div>
            </div>
            <div className="bar-track" style={{ height: 4, marginBottom: 8 }}>
              <div
                className="bar-fill"
                style={{
                  width: `${timerPct}%`,
                  background: `linear-gradient(90deg, ${DUNGEON_BOON_FOCUS_META[boonFocus].color}, #f2cc76)`,
                  transition: 'width 0.12s linear',
                }}
              />
            </div>
            <div className="grid-3" style={{ gap: 8 }}>
              {c.pendingDungeonBoonOffer.map((bid) => {
                const b = DUNGEON_BOONS_BY_ID[bid];
                if (!b) return null;
                const fMeta = DUNGEON_BOON_FOCUS_META[b.focus];
                const stacks = c.dungeonRunBoons?.[bid] ?? 0;
                const isAuto = b.focus === boonFocus;
                return (
                  <button
                    key={bid}
                    type="button"
                    className="card"
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: '8px 10px',
                      borderColor: isAuto ? fMeta.color : 'rgba(255,255,255,0.16)',
                      background: isAuto ? 'rgba(255,255,255,0.06)' : undefined,
                    }}
                    onClick={() => chooseDungeonBoon(bid)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                      <span style={{ fontSize: 10.5, fontWeight: 800, color: fMeta.color, textTransform: 'uppercase' }}>
                        {fMeta.label}
                      </span>
                      {isAuto && <span className="badge badge-gold" style={{ fontSize: 9.5, padding: '0 5px' }}>AUTO-PICK</span>}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: '#f8fafc', marginTop: 2 }}>
                      {b.name}{stacks > 0 ? ` ×${stacks}` : ''}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 2 }}>{b.effectLabel}</div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Active Endless Dungeon Run Boons Chip Strip */}
      {c?.mode === 'dungeon' && (() => {
        const activeEntries = Object.entries(c.dungeonRunBoons ?? {}).filter(
          ([bid, n]) => n > 0 && Boolean(DUNGEON_BOONS_BY_ID[bid]),
        );
        if (activeEntries.length === 0) return null;
        return (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              flexWrap: 'wrap',
              marginBottom: 8,
              padding: '5px 10px',
              borderRadius: 8,
              background: 'rgba(196,164,250,0.08)',
              border: '1px solid rgba(196,164,250,0.28)',
              fontSize: 11.5,
            }}
          >
            <span style={{ color: '#d8b4ff', fontWeight: 700, marginRight: 2 }}>Run Boons:</span>
            {activeEntries.map(([bid, stacks]) => {
              const b = DUNGEON_BOONS_BY_ID[bid];
              const fMeta = DUNGEON_BOON_FOCUS_META[b.focus];
              return (
                <Tooltip
                  key={bid}
                  title={`${b.name} (${stacks}/${b.maxStacks})`}
                  accent={fMeta.color}
                  lines={[`Focus: ${fMeta.label}`, `Per stack: ${b.effectLabel}`]}
                >
                  <span
                    className="badge"
                    style={{
                      fontSize: 11,
                      color: fMeta.color,
                      borderColor: `${fMeta.color}66`,
                      background: 'rgba(0,0,0,0.25)',
                      cursor: 'help',
                    }}
                  >
                    {b.name} ×{stacks}
                  </span>
                </Tooltip>
              );
            })}
          </div>
        );
      })()}

      {/* Battle Stage (3D Animated WebGL Arena or Classic 2D Stage) */}
      {use3D ? (
        <div className={`battle-stage battle-stage-3d${c ? ' battle-stage-attached' : ''}`} style={{ backgroundImage: `url(${backdrop})`, marginBottom: c ? 0 : 10 }}>
          <Suspense fallback={null}>
            <BattleArena3D
              zoneId={arenaZoneId}
              backdropSrc={backdrop ?? './assets/sprites/backdrops/zone_woods.webp'}
              heroPortraitSrc={heroPortraitSrc}
              heroFighterSrc={heroFighterSrc}
              heroDisplayMode={heroDisplayMode}
              heroWeaponSpriteKey={activeWeaponItem?.spriteKey ?? null}
              heroWeaponFilter={activeWeaponItem?.spriteFilter}
              heroOffhandSpriteKey={activeOffhandItem?.spriteKey ?? null}
              heroOffhandFilter={activeOffhandItem?.spriteFilter}
              combatStyle={state.combatStyle}
              activePet={activePet ? { spriteKey: activePet.spriteKey, spriteFilter: activePet.spriteFilter, kind: activePet.companionSkillKind } : null}
              secondaryPet={secondaryPet ? { spriteKey: secondaryPet.spriteKey, spriteFilter: secondaryPet.spriteFilter, kind: secondaryPet.companionSkillKind } : null}
              enemy={
                enemy && c
                  ? {
                      id: enemy.id,
                      spriteKey: enemy.spriteKey,
                      spriteFilter: enemy.spriteFilter,
                      style: enemy.style,
                      isBoss: Boolean(enemy.isBoss),
                      isZoneBoss: Boolean(enemy.isZoneBoss),
                      isShiny: isEnemyShiny,
                      isElite: Boolean(c.isEliteWanted),
                      phase: c.enemyPhase,
                      hpPct: c.enemyHp / Math.max(1, c.enemyMaxHp),
                    }
                  : null
              }
              enemyTelegraph={c?.enemyTelegraph ?? null}
              calmVisuals={Boolean(state.settings.calmVisuals)}
              dropBeamSeq={combatDropBeam?.seq ?? 0}
              dropBeamTier={combatDropBeam?.tier}
              respawning={Boolean(c && c.respawnTimerMs > 0)}
              overdriveActive={Boolean(c && (c.combatOverdriveMs ?? 0) > 0)}
              frenzyActive={state.frenzyRemainingMs > 0}
              weatherEnabled={state.settings.arenaWeatherEnabled !== false}
              worldEventId={getActiveWorldEvent(Date.now(), state.worldEventSeedOffset, state.attunedWorldEventId, state.rebirthCount).event.id}
              heroBattlefieldAura={state.activeBattlefieldAura ?? 'none'}
              lastHitSeq={c?.lastHitSeq ?? 0}
              lastSpecialSeq={c?.lastSpecialSeq ?? 0}
              lastHitCrit={Boolean(c?.lastHitCrit)}
              lastDamageDealt={c?.lastDamageDealt ?? 0}
              lastPlayerHitSeq={c?.lastPlayerHitSeq ?? 0}
              lastDamageTaken={c?.lastDamageTaken ?? 0}
              lastHealSeq={c?.lastHealSeq ?? 0}
              lastPetEventSeq={c?.lastPetEventSeq ?? 0}
              lastStylePerkSeq={c?.lastStylePerkSeq ?? 0}
              lastStylePerkKind={c?.lastStylePerkKind}
              lastSetProcSeq={c?.lastSetProcSeq ?? 0}
              lastCounterSeq={c?.lastCounterSeq ?? 0}
              killsThisSession={c?.killsThisSession ?? 0}
              onWebGLError={() => setWebglFailed(true)}
            />
          </Suspense>

          {phase2ArenaOverlay}
          {arenaToggleBtn}

          {/* Floating damage & heal popups positioned directly over 3D combatants */}
          <div className="battle-3d-float-layer">
            {c && c.lastPlayerHitSeq > mountPlayerHitSeqRef.current && c.lastDamageTaken > 0 && (
              <div className="battle-3d-float-anchor" style={{ left: 'var(--hero-x, 30%)', top: '28%' }}>
                <div
                  key={`p3d-${c.lastPlayerHitSeq}`}
                  className={c.lastEnemyHitWasCrit ? 'float-dmg float-dmg-enemy-crit' : 'float-dmg'}
                  style={{ color: c.lastEnemyHitWasCrit ? '#ff4d6d' : '#ff6e7f' }}
                >
                  {c.lastEnemyHitWasCrit ? `ENEMY CRIT! -${c.lastDamageTaken}` : `-${c.lastDamageTaken}`}
                </div>
              </div>
            )}
            {c && c.lastHealSeq > mountHealSeqRef.current && c.lastHealAmount > 0 && (
              <div className="battle-3d-float-anchor" style={{ left: 'var(--hero-x, 30%)', top: '20%' }}>
                <div key={`h3d-${c.lastHealSeq}`} className="float-dmg" style={{ color: '#5ef0a2', fontSize: 18 }}>
                  +{c.lastHealAmount}
                </div>
              </div>
            )}
            {c && c.lastHitSeq > mountHitSeqRef.current && (
              <div className="battle-3d-float-anchor" style={{ left: 'var(--enemy-x, 70%)', top: '24%' }}>
                <div
                  key={`e3d-${c.lastHitSeq}`}
                  className={
                    c.lastHitSpecial && c.lastDamageDealt > 0
                      ? 'float-dmg float-dmg-special'
                      : c.lastHitCrit && c.lastDamageDealt > 0
                        ? 'float-dmg float-dmg-crit'
                        : 'float-dmg'
                  }
                  style={{
                    color:
                      c.lastHitSpecial && c.lastDamageDealt > 0
                        ? '#d8b4ff'
                        : c.lastHitCrit && c.lastDamageDealt > 0
                          ? '#ffe066'
                          : c.lastDamageDealt === 0
                            ? '#9ba5b8'
                            : '#fff',
                  }}
                >
                  {c.lastDamageDealt === 0
                    ? 'MISS'
                    : c.lastHitSpecial
                      ? `SPECIAL! ${c.lastDamageDealt}`
                      : c.lastHitCrit
                        ? `CRIT! ${c.lastDamageDealt}`
                        : c.lastDamageDealt}
                </div>
              </div>
            )}
            {c && (c.lastSetProcSeq ?? 0) > mountSetProcSeqRef.current && c.lastSetProcLabel && (
              <div className="battle-3d-float-anchor" style={{ left: 'var(--enemy-x, 70%)', top: '12%' }}>
                <div
                  key={`sp3d-${c.lastSetProcSeq}`}
                  className="float-dmg float-dmg-special"
                  style={{ color: '#ffe08a', fontSize: 13.5, whiteSpace: 'nowrap' }}
                >
                  {c.lastSetProcLabel}
                </div>
              </div>
            )}
            {c && (c.lastCounterSeq ?? 0) > mountCounterSeqRef.current && c.lastCounterBanner && (
              <div className="battle-3d-float-anchor" style={{ left: '50%', top: '16%' }}>
                <div
                  key={`ctr3d-${c.lastCounterSeq}`}
                  className="float-dmg float-dmg-crit"
                  style={{ color: '#7cf6ff', fontSize: 15, whiteSpace: 'nowrap' }}
                >
                  {c.lastCounterBanner}
                </div>
              </div>
            )}
            {activeDropBeam && (
              <div
                key={`beam3d-${activeDropBeam.seq}`}
                className={`arena-drop-beam-callout beam-${activeDropBeam.tier}`}
                style={{ left: 'var(--enemy-x, 70%)' }}
              >
                <span>{activeDropBeam.label}</span>
                <span style={{ fontSize: 10.5, fontWeight: 700, opacity: 0.9 }}>{activeDropBeam.itemName}</span>
              </div>
            )}
          </div>

          {/* Top Center VS / Safety Strip */}
          <div className="battle-3d-hud-top">
            <Swords size={16} color="var(--gold-bright)" />
            {safety ? (
              <>
                <Tooltip
                  title={`Danger Rating: ${safety.status}`}
                  accent={safety.status === 'SAFE' ? '#5ce09d' : safety.status === 'RISKY' ? '#f6d37f' : '#ff6e7f'}
                  lines={[
                    safety.safetyReason,
                    `Normal Max: ${safety.normalMaxHitAfterDr} · Worst Crit/Spec: ${safety.enemyMaxHitAfterDr}`,
                    !state.autoEatEnabled
                      ? 'Auto-Heal: OFF'
                      : mods.disableCombatFood
                        ? 'Auto-Heal: Disabled (Ironclad)'
                        : `Auto-Heal Trigger: ${safety.autoEatThresholdHp} HP${safety.autoEatSafeCeilingHp > 0 ? ` (Buffer w/ food: ${safety.autoEatSafeCeilingHp} HP)` : ' (No food owned)'}`,
                    `Incoming: ${safety.enemyDps} DPS vs ${safety.lifestealHps} Leech (${safety.foodPerMin} food/min)`,
                  ]}
                >
                  <span
                    className={`badge ${
                      safety.status === 'SAFE' ? 'badge-safe' : safety.status === 'RISKY' ? 'badge-risky' : 'badge-lethal'
                    }`}
                    style={{ cursor: 'help' }}
                  >
                    {safety.status === 'SAFE' ? '✓ SAFE' : safety.status === 'RISKY' ? '⚠ RISKY' : '✕ LETHAL'}
                  </span>
                </Tooltip>
                <span className="tabular" style={{ fontSize: 12, color: 'var(--text-main)' }}>
                  Enemy Max: {safety.enemyMaxHitAfterDr} · Enemy Hit {safety.enemyHitChancePct}% · Enemy Crit {safety.enemyCritChancePct}%
                </span>
                <Tooltip
                  title={`Combat Triangle: ${safety.triangleLabel}`}
                  accent={safety.triangleLabel === 'Advantage' ? '#5ce09d' : safety.triangleLabel === 'Disadvantage' ? '#ff6e7f' : '#f2cc76'}
                  lines={[
                    safety.triangleLabel === 'Advantage'
                      ? '+35% Damage · +25% Accuracy · +12% Damage Reduction'
                      : safety.triangleLabel === 'Disadvantage'
                        ? '-25% Damage · -25% Accuracy · -12% Damage Reduction'
                        : 'Same style — no Combat Triangle bonus or penalty',
                    'Triangle: Melee > Archery > Sorcery > Melee',
                  ]}
                >
                  <span style={{ fontSize: 12, color: safety.triangleLabel === 'Advantage' ? 'var(--emerald)' : safety.triangleLabel === 'Disadvantage' ? 'var(--crimson)' : 'var(--text-dim)', fontWeight: 700, cursor: 'help', borderBottom: '1px dotted rgba(255,255,255,0.28)' }}>
                    {safety.triangleLabel}
                  </span>
                </Tooltip>
                {(state.killStreak ?? 0) > 0 && (
                  <span
                    className="badge badge-gold tabular"
                    style={{ fontSize: 11 }}
                    title={`+${Math.min(mods.maxKillStreak ?? 30, state.killStreak)}% Gold & +${Math.min((mods.maxKillStreak ?? 30) * 0.5, state.killStreak * 0.5).toFixed(1)}% Drop Rate`}
                  >
                    🔥 {state.killStreak} Streak
                  </span>
                )}
                {(state.wantedContractRemainingMs ?? 0) > 0 && (
                  <span className="badge badge-lethal tabular" style={{ fontSize: 11 }} title="Elite Wanted Mini-Boss spawn chance doubled!">
                    ☠ 2× Wanted {Math.ceil((state.wantedContractRemainingMs ?? 0) / 60000)}m
                  </span>
                )}
                {c?.mode === 'boss_rush' && (
                  <span className="badge badge-violet tabular" style={{ fontSize: 11 }}>
                    👑 Wave {(c.bossRushIndex ?? 0) + 1}/{c.bossRushTotal ?? 6} · ⏱ {((Math.max(0, Date.now() - (c.bossRushRunStartMs ?? Date.now()))) / 1000).toFixed(1)}s · 🍖 {c.bossRushFoodRemaining ?? 0} · +{c.bossRushSealsEarned ?? 0} Seals
                  </span>
                )}
                {c?.mode === 'weekly_trial' && c.weeklyTrialId && (
                  <span className="badge badge-gold tabular" style={{ fontSize: 11 }}>
                    🏛️ {WEEKLY_TRIAL_REWARDS[c.weeklyTrialWave ?? 0]?.label ?? 'Wave'} ({(c.weeklyTrialWave ?? 0) + 1}/3) · {WEEKLY_TRIALS_BY_ID[c.weeklyTrialId]?.name} · ⏱ {((Math.max(0, Date.now() - (c.weeklyTrialStartMs ?? Date.now()))) / 1000).toFixed(1)}s
                  </span>
                )}
                {c?.mode === 'ambush' && (
                  <span className="badge badge-gold tabular" style={{ fontSize: 11, borderColor: '#ff7a4d', color: '#ffd480' }}>
                    {c.ambushKind === 'rival_champion' ? '⚔ Rival Champion' : '🔥 Cinder Smuggler'}
                    {c.ambushExpiresAtMs ? ` · Escapes in ${Math.max(0, Math.ceil((c.ambushExpiresAtMs - Date.now()) / 1000))}s` : ''}
                    {' · Non-Lethal'}
                  </span>
                )}
              </>
            ) : (
              <span style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>Choose a target below</span>
            )}
            {c && (
              <div style={{ display: 'flex', gap: 5 }}>
                {enemy && (
                  <button type="button" className="btn btn-sm" onClick={() => setDropModalMonster(enemy)}>
                    <Gift size={11} /> Drops
                  </button>
                )}
                <button type="button" className="btn btn-sm btn-crimson" onClick={stopActivity}>
                  Retreat
                </button>
              </div>
            )}
          </div>

          {/* Bottom Corner HUD Cards */}
          <div className="battle-3d-hud-bottom">
            <div className="battle-3d-hud-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, gap: 6 }}>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span>{state.characterName}</span>
                  {(() => {
                    const eqTitle = getEquippedTitle(state);
                    return eqTitle ? (
                      <span style={{ fontSize: 10.5, fontWeight: 700, color: eqTitle.color }}>«{eqTitle.label}»</span>
                    ) : null;
                  })()}
                </span>
                <span className="tabular" style={{ color: '#f28b97', flexShrink: 0 }}>{state.currentHp}/{mods.maxHp} HP</span>
              </div>
              <div className="bar-track" style={{ height: 9, marginTop: 4 }}>
                <div className="bar-fill" style={{ width: `${(state.currentHp / Math.max(1, mods.maxHp)) * 100}%`, background: 'linear-gradient(90deg, #b83244, #e65c6c)' }} />
              </div>
              <div className="bar-track" style={{ height: 4, marginTop: 4 }}>
                <div className="bar-fill" style={{ width: `${c ? Math.min(100, (c.playerAttackProgressMs / mods.attackIntervalMs) * 100) : 0}%`, background: 'var(--gold-bright)' }} />
              </div>
              <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap', fontSize: 11.2, color: 'var(--text-dim)', marginTop: 4 }}>
                <Tooltip
                  title="Damage Scaling (Diminishing Returns)"
                  accent="#f2cc76"
                  lines={[
                    `Raw Stacked Damage: +${mods.rawStatSummary.damageRawPct}%`,
                    `Effective Multiplier: ${mods.rawStatSummary.damageEffectiveMult}× (sqrt soft-cap >60%)`,
                    `Attack Interval: ${(mods.attackIntervalMs / 1000).toFixed(2)}s (relative floor per weapon · ASPD soft-cap >80%)`,
                  ]}
                >
                  <span style={{ cursor: 'help', borderBottom: '1px dotted var(--border-subtle)' }}>Max: {computePlayerMaxHit(state, mods)}</span>
                </Tooltip>
                <span>Acc: {computePlayerAccuracy(state, mods)}</span>
                <Tooltip
                  title="Player Crit & Accuracy"
                  accent="#ffe066"
                  lines={[
                    `Player Crit Chance: ${(mods.critChance * 100).toFixed(1)}% (60% cap; 65% vs Bosses)`,
                    `Crit Multiplier: ${mods.critDamageMult.toFixed(2)}× damage`,
                    `Style Special Attacks display as SPECIAL! (separate from Crits)`,
                    ...(safety ? [`Player Hit Chance vs Target: ${safety.playerHitChancePct}%`] : []),
                  ]}
                >
                  <span style={{ cursor: 'help', borderBottom: '1px dotted var(--border-subtle)', color: '#ffe066' }}>Crit: {(mods.critChance * 100).toFixed(1)}%</span>
                </Tooltip>
                <Tooltip
                  title="Defense & Sustain Caps"
                  accent="#6fa8dc"
                  lines={[
                    `DR: ${mods.rawStatSummary.drRawPct}% raw → ${mods.rawStatSummary.drEffectivePct}% effective (70% cap; up to 74% vs Bosses)`,
                    `Gear & Prayers DR: ${mods.rawStatSummary.gearAndActiveDrPct ?? 0}% · Passive DR: ${mods.rawStatSummary.passiveDrRawPct ?? 0}% → ${mods.rawStatSummary.passiveDrEffectivePct ?? 0}% (25% non-gear cap)`,
                    `Lifesteal: ${mods.rawStatSummary.lifestealRawPct}% raw → ${mods.rawStatSummary.lifestealEffectivePct}% effective (12% cap · 4% HP/hit, 2% vs Bosses)`,
                  ]}
                >
                  <span style={{ cursor: 'help', borderBottom: '1px dotted var(--border-subtle)' }}>DR: {mods.damageReduction.toFixed(0)}%</span>
                </Tooltip>
              </div>
              {heroDisplayMode === 'fighter' && (activeWeaponItem || activeOffhandItem) && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--gold-bright)', marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {activeWeaponItem && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <Sprite spriteKey={activeWeaponItem.spriteKey} filter={activeWeaponItem.spriteFilter} size={15} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{activeWeaponItem.name}</span>
                    </span>
                  )}
                  {activeOffhandItem && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#a8dbf7', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <Sprite spriteKey={activeOffhandItem.spriteKey} filter={activeOffhandItem.spriteFilter} size={14} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{activeOffhandItem.name}</span>
                    </span>
                  )}
                </div>
              )}
              {activePet && (() => {
                const pInfo = COMPANION_SKILL_INFO[activePet.companionSkillKind];
                const pAwk = Boolean(state.awakenedPets?.includes(activePet.id));
                const pInterval = Math.floor(activePet.companionSkillIntervalMs * (pAwk ? 0.85 : 1));
                const pEff = formatCompanionSkillEffect(activePet.companionSkillKind, getCompanionSkillPower(state, activePet), pInterval);
                const sLines = secondaryPet
                  ? (() => {
                      const sAwk = Boolean(state.awakenedPets?.includes(secondaryPet.id));
                      const sInterval = Math.floor(secondaryPet.companionSkillIntervalMs * (sAwk ? 0.85 : 1));
                      return [
                        `2nd: ${sAwk ? '✦ ' : ''}${secondaryPet.name} — ${secondaryPet.companionSkillName} (${COMPANION_SKILL_INFO[secondaryPet.companionSkillKind].label})`,
                        formatCompanionSkillEffect(secondaryPet.companionSkillKind, getCompanionSkillPower(state, secondaryPet), sInterval),
                      ];
                    })()
                  : [];
                return (
                  <Tooltip
                    title={`🐾 ${pAwk ? '✦ ' : ''}${activePet.name}${pAwk ? ' (Awakened)' : ''}`}
                    accent={pAwk ? '#ffd670' : pInfo.color}
                    lines={[
                      `${activePet.companionSkillName} (${pInfo.label} · ${pInfo.short}): ${pEff}`,
                      pInfo.description,
                      ...sLines,
                    ]}
                  >
                    <div style={{ fontSize: 11, color: pAwk ? '#ffd670' : '#c4a4fa', fontWeight: 700, marginTop: 3, cursor: 'help' }}>
                      🐾 {pAwk ? '✦ ' : ''}{activePet.name}{secondaryPet ? ` · ${secondaryPet.name}` : ''}
                    </div>
                  </Tooltip>
                );
              })()}
            </div>

            <div className="battle-3d-hud-card">
              {enemy && c ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, gap: 6 }}>
                    <span
                      style={{
                        color: isEnemyShiny ? '#ffe484' : c.enemyPhase === 2 ? '#ff7c9c' : 'var(--text-main)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {enemyVariantStats.label ? `${enemyVariantStats.label} ` : ''}
                      {c.enemyPhase === 2 && enemy.phaseTwoName ? enemy.phaseTwoName : enemy.name}
                    </span>
                    <span className="tabular" style={{ color: 'var(--gold)', flexShrink: 0 }}>Lv {enemy.combatLevel}</span>
                  </div>
                  {(isEnemyShiny || c.isEliteWanted || c.mode === 'dungeon' || getBestiaryBonuses(state, enemy.id, Boolean(enemy.isBoss), c.bossId).tier > 0) && (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 3 }}>
                      {isEnemyShiny && (
                        <span className="variant-badge-inline">✦ EMBERBORN · {enemyVariantStats.goldMult}×g</span>
                      )}
                      {c.isEliteWanted && (
                        <span className="badge badge-lethal" style={{ fontSize: 10 }}>
                          ☠ WANTED
                        </span>
                      )}
                      {c.isEliteWanted && (c.eliteAffixes ?? []).map((aid) => {
                        const af = ELITE_AFFIXES_BY_ID[aid];
                        if (!af) return null;
                        return (
                          <span
                            key={aid}
                            className="badge"
                            style={{ fontSize: 10, color: af.color, borderColor: af.border, background: af.bg }}
                            title={af.shortDesc}
                          >
                            {af.icon} {af.name}
                          </span>
                        );
                      })}
                      {(() => {
                        const affix = c.mode === 'dungeon' ? getDungeonFloorAffix(c.dungeonId, c.dungeonFloor) : null;
                        const best = getBestiaryBonuses(state, enemy.id, Boolean(enemy.isBoss), c.bossId);
                        return (
                          <>
                            {affix && (
                              <span className="badge" style={{ fontSize: 10.5, borderColor: affix.color, color: affix.color }} title={affix.description}>
                                ✦ {affix.badgeLabel}
                              </span>
                            )}
                            {best.tier > 0 && (
                              <span className="badge badge-gold" style={{ fontSize: 10.5 }} title={`Bestiary Rank ${best.tier}/3: ${best.summaryLabel}`}>
                                ★ Bestiary {best.tier === 3 ? 'III' : best.tier === 2 ? 'II' : 'I'}
                              </span>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}
                  <div className="bar-track" style={{ height: 9, marginTop: 4 }}>
                    <div className="bar-fill" style={{ width: `${(c.enemyHp / Math.max(1, c.enemyMaxHp)) * 100}%`, background: enemy.isBoss ? 'linear-gradient(90deg, #9b2c68, #e84b7a)' : isEnemyShiny ? 'linear-gradient(90deg, #d4a84f, #fff099)' : 'linear-gradient(90deg, #8e5ce6, #b584ff)' }} />
                  </div>
                  <div className="bar-track" style={{ height: 4, marginTop: 4 }}>
                    <div className="bar-fill" style={{ width: `${Math.min(100, (c.enemyAttackProgressMs / enemy.attackIntervalMs) * 100)}%`, background: '#cf4455' }} />
                  </div>
                  <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: 'var(--text-dim)', marginTop: 4 }}>
                    <span>{formatNumber(c.enemyHp)} / {formatNumber(c.enemyMaxHp)}</span>
                    <span style={{ textTransform: 'uppercase' }}>{formatCombatStyleLabel(enemy.style)}</span>
                  </div>
                  {c.enemyTelegraph && (
                    <div style={{ marginTop: 4, padding: '2px 7px', borderRadius: 5, background: 'rgba(207,68,85,0.34)', border: '1px solid rgba(207,68,85,0.72)', fontSize: 11.5, color: '#ffb3bd', textAlign: 'center', fontWeight: 700 }}>
                      <AlertTriangle size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {c.enemyTelegraph}
                    </div>
                  )}
                </>
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-dim)', fontSize: 12.5, padding: '12px 0' }}>
                  <Skull size={20} opacity={0.4} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  No active opponent
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
      <div className={`battle-stage${c ? ' battle-stage-attached' : ''}`} style={{ backgroundImage: `url(${backdrop})`, marginBottom: c ? 0 : 10 }}>
        {phase2ArenaOverlay}
        {arenaToggleBtn}
        {/* Left: Hero & Active Companion */}
        <div className="battle-combatant">
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
            {(activePet || secondaryPet) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', marginRight: 2 }}>
                {activePet && (() => {
                  const pInfo = COMPANION_SKILL_INFO[activePet.companionSkillKind];
                  const pAwk = Boolean(state.awakenedPets?.includes(activePet.id));
                  const pInterval = Math.floor(activePet.companionSkillIntervalMs * (pAwk ? 0.85 : 1));
                  const pEff = formatCompanionSkillEffect(activePet.companionSkillKind, getCompanionSkillPower(state, activePet), pInterval);
                  return (
                    <Tooltip
                      title={`Companion: ${pAwk ? '✦ ' : ''}${activePet.name}${pAwk ? ' (Awakened)' : ''}`}
                      accent={pAwk ? '#ffd670' : pInfo.color}
                      lines={[
                        `${activePet.companionSkillName} (${pInfo.label} · ${pInfo.short})`,
                        pEff,
                        pInfo.description,
                      ]}
                    >
                      <div style={{ textAlign: 'center', cursor: 'help' }}>
                        <Sprite spriteKey={activePet.spriteKey} filter={activePet.spriteFilter} flipX={shouldFlipPetSprite(activePet.spriteKey)} size={50} style={{ filter: activePet.spriteFilter ? `${activePet.spriteFilter} drop-shadow(0 4px 12px ${pAwk ? 'rgba(255,214,112,0.85)' : 'rgba(149,100,237,0.75)'})` : `drop-shadow(0 4px 12px ${pAwk ? 'rgba(255,214,112,0.85)' : 'rgba(149,100,237,0.75)'})` }} />
                        <div style={{ fontSize: 11, color: pAwk ? '#ffd670' : '#c4a4fa', fontWeight: 700, maxWidth: 74, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pAwk ? '✦ ' : ''}{activePet.name}</div>
                      </div>
                    </Tooltip>
                  );
                })()}
                {secondaryPet && (() => {
                  const sInfo = COMPANION_SKILL_INFO[secondaryPet.companionSkillKind];
                  const sAwk = Boolean(state.awakenedPets?.includes(secondaryPet.id));
                  const sInterval = Math.floor(secondaryPet.companionSkillIntervalMs * (sAwk ? 0.85 : 1));
                  const sEff = formatCompanionSkillEffect(secondaryPet.companionSkillKind, getCompanionSkillPower(state, secondaryPet), sInterval);
                  return (
                    <Tooltip
                      title={`2nd Companion (R3+): ${sAwk ? '✦ ' : ''}${secondaryPet.name}${sAwk ? ' (Awakened)' : ''}`}
                      accent={sInfo.color}
                      lines={[
                        `${secondaryPet.companionSkillName} (${sInfo.label} · ${sInfo.short})`,
                        sEff,
                        sInfo.description,
                      ]}
                    >
                      <div style={{ textAlign: 'center', cursor: 'help' }}>
                        <Sprite spriteKey={secondaryPet.spriteKey} filter={secondaryPet.spriteFilter} flipX={shouldFlipPetSprite(secondaryPet.spriteKey)} size={42} style={{ filter: secondaryPet.spriteFilter ? `${secondaryPet.spriteFilter} drop-shadow(0 4px 10px rgba(124,246,255,0.65))` : 'drop-shadow(0 4px 10px rgba(124,246,255,0.65))' }} />
                        <div style={{ fontSize: 10.5, color: '#7cf6ff', fontWeight: 700, maxWidth: 74, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{secondaryPet.name}</div>
                      </div>
                    </Tooltip>
                  );
                })()}
              </div>
            )}
            {heroDisplayMode === 'fighter' ? (
              <div className="battle-enemy-frame" style={{ position: 'relative' }}>
                <img
                  src={heroFighterSrc}
                  alt={state.characterName}
                  style={{ width: 162, height: 162, objectFit: 'contain', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.68))' }}
                />
                {activeOffhandItem && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 10,
                      top: 56,
                      pointerEvents: 'none',
                    }}
                  >
                    <Sprite spriteKey={activeOffhandItem.spriteKey} filter={activeOffhandItem.spriteFilter} size={46} />
                  </div>
                )}
                {activeWeaponItem && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: 44,
                      transform: (activeWeaponItem.spriteKey ?? '').toLowerCase().includes('bow') ? 'rotate(135deg)' : 'rotate(22deg)',
                      pointerEvents: 'none',
                    }}
                  >
                    <Sprite spriteKey={activeWeaponItem.spriteKey} filter={activeWeaponItem.spriteFilter} size={52} />
                  </div>
                )}
                {c && c.lastPlayerHitSeq > 0 && c.lastDamageTaken > 0 && (
                  <div
                    key={`p-${c.lastPlayerHitSeq}`}
                    className={c.lastEnemyHitWasCrit ? 'float-dmg float-dmg-enemy-crit' : 'float-dmg'}
                    style={{ left: c.lastEnemyHitWasCrit ? '18%' : '42%', color: c.lastEnemyHitWasCrit ? '#ff4d6d' : '#ff6e7f' }}
                  >
                    {c.lastEnemyHitWasCrit ? `ENEMY CRIT! -${c.lastDamageTaken}` : `-${c.lastDamageTaken}`}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ position: 'relative' }}>
                <div className="battle-hero-frame">
                  <img src={heroPortraitSrc} alt="Hero" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                {c && c.lastPlayerHitSeq > mountPlayerHitSeqRef.current && c.lastDamageTaken > 0 && (
                  <div
                    key={`p-${c.lastPlayerHitSeq}`}
                    className={c.lastEnemyHitWasCrit ? 'float-dmg float-dmg-enemy-crit' : 'float-dmg'}
                    style={{ left: '50%', transform: 'translateX(-50%)', color: c.lastEnemyHitWasCrit ? '#ff4d6d' : '#ff6e7f' }}
                  >
                    {c.lastEnemyHitWasCrit ? `ENEMY CRIT! -${c.lastDamageTaken}` : `-${c.lastDamageTaken}`}
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={{ width: 224 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, gap: 6 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0, overflow: 'hidden' }}>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{state.characterName}</span>
                {(() => {
                  const eqTitle = getEquippedTitle(state);
                  return eqTitle ? (
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: eqTitle.color, whiteSpace: 'nowrap' }}>«{eqTitle.label}»</span>
                  ) : null;
                })()}
              </span>
              <span className="tabular" style={{ color: '#f28b97', flexShrink: 0 }}>{state.currentHp}/{mods.maxHp} HP</span>
            </div>
            <div className="bar-track" style={{ height: 10, marginTop: 3 }}>
              <div className="bar-fill" style={{ width: `${(state.currentHp / Math.max(1, mods.maxHp)) * 100}%`, background: 'linear-gradient(90deg, #b83244, #e65c6c)' }} />
            </div>
            <div className="bar-track" style={{ height: 5, marginTop: 4 }}>
              <div className="bar-fill" style={{ width: `${c ? Math.min(100, (c.playerAttackProgressMs / mods.attackIntervalMs) * 100) : 0}%`, background: 'var(--gold-bright)' }} />
            </div>
            <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap', fontSize: 11.5, color: 'var(--text-dim)', marginTop: 4 }}>
              <Tooltip
                title="Damage Scaling (Diminishing Returns)"
                accent="#f2cc76"
                lines={[
                  `Raw Stacked Damage: +${mods.rawStatSummary.damageRawPct}%`,
                  `Effective Multiplier: ${mods.rawStatSummary.damageEffectiveMult}× (sqrt soft-cap >60%)`,
                  `Attack Interval: ${(mods.attackIntervalMs / 1000).toFixed(2)}s (relative floor per weapon · ASPD soft-cap >80%)`,
                ]}
              >
                <span style={{ cursor: 'help', borderBottom: '1px dotted var(--border-subtle)' }}>Max: {computePlayerMaxHit(state, mods)}</span>
              </Tooltip>
              <span>Acc: {computePlayerAccuracy(state, mods)}</span>
              <Tooltip
                title="Player Crit & Accuracy"
                accent="#ffe066"
                lines={[
                  `Player Crit Chance: ${(mods.critChance * 100).toFixed(1)}% (60% cap; 65% vs Bosses)`,
                  `Crit Multiplier: ${mods.critDamageMult.toFixed(2)}× damage`,
                  `Style Special Attacks display as SPECIAL! (separate from Crits)`,
                  ...(safety ? [`Player Hit Chance vs Target: ${safety.playerHitChancePct}%`] : []),
                ]}
              >
                <span style={{ cursor: 'help', borderBottom: '1px dotted var(--border-subtle)', color: '#ffe066' }}>Crit: {(mods.critChance * 100).toFixed(1)}%</span>
              </Tooltip>
              <Tooltip
                title="Defense & Sustain Caps"
                accent="#6fa8dc"
                lines={[
                  `DR: ${mods.rawStatSummary.drRawPct}% raw → ${mods.rawStatSummary.drEffectivePct}% effective (70% cap; up to 74% vs Bosses)`,
                  `Gear & Prayers DR: ${mods.rawStatSummary.gearAndActiveDrPct ?? 0}% · Passive DR: ${mods.rawStatSummary.passiveDrRawPct ?? 0}% → ${mods.rawStatSummary.passiveDrEffectivePct ?? 0}% (25% non-gear cap)`,
                  `Lifesteal: ${mods.rawStatSummary.lifestealRawPct}% raw → ${mods.rawStatSummary.lifestealEffectivePct}% effective (12% cap · 4% HP/hit, 2% vs Bosses)`,
                ]}
              >
                <span style={{ cursor: 'help', borderBottom: '1px dotted var(--border-subtle)' }}>DR: {mods.damageReduction.toFixed(0)}%</span>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Center: VS & Safety Indicator */}
        <div className="battle-center">
          <Swords size={28} color="var(--gold-bright)" />
          {safety ? (
            <>
              <Tooltip
                title={`Danger Rating: ${safety.status}`}
                accent={safety.status === 'SAFE' ? '#5ce09d' : safety.status === 'RISKY' ? '#f6d37f' : '#ff6e7f'}
                lines={[
                  safety.safetyReason,
                  `Normal Max: ${safety.normalMaxHitAfterDr} · Worst Crit/Spec: ${safety.enemyMaxHitAfterDr}`,
                  `Auto-Heal Trigger: ${safety.autoEatThresholdHp} HP${safety.autoEatSafeCeilingHp > 0 ? ` (Buffer w/ food: ${safety.autoEatSafeCeilingHp} HP)` : ' (No food buffer)'}`,
                  `Incoming: ${safety.enemyDps} DPS vs ${safety.lifestealHps} Leech (${safety.foodPerMin} food/min)`,
                ]}
              >
                <span
                  className={`badge ${
                    safety.status === 'SAFE' ? 'badge-safe' : safety.status === 'RISKY' ? 'badge-risky' : 'badge-lethal'
                  }`}
                  style={{ cursor: 'help' }}
                >
                  {safety.status === 'SAFE' ? '✓ SAFE' : safety.status === 'RISKY' ? '⚠ RISKY' : '✕ LETHAL'}
                </span>
              </Tooltip>
              <span className="tabular" style={{ fontSize: 12, color: 'var(--text-main)' }}>
                Enemy Max: {safety.enemyMaxHitAfterDr} · Enemy Hit {safety.enemyHitChancePct}% · Enemy Crit {safety.enemyCritChancePct}%
              </span>
              <Tooltip
                title={`Combat Triangle: ${safety.triangleLabel}`}
                accent={safety.triangleLabel === 'Advantage' ? '#5ce09d' : safety.triangleLabel === 'Disadvantage' ? '#ff6e7f' : '#f2cc76'}
                lines={[
                  safety.triangleLabel === 'Advantage'
                    ? '+35% Damage · +25% Accuracy · +12% Damage Reduction'
                    : safety.triangleLabel === 'Disadvantage'
                      ? '-25% Damage · -25% Accuracy · -12% Damage Reduction'
                      : 'Same style — no Combat Triangle bonus or penalty',
                  'Triangle: Melee > Archery > Sorcery > Melee',
                ]}
              >
                <span style={{ fontSize: 12, color: safety.triangleLabel === 'Advantage' ? 'var(--emerald)' : safety.triangleLabel === 'Disadvantage' ? 'var(--crimson)' : 'var(--text-dim)', fontWeight: 700, cursor: 'help', borderBottom: '1px dotted rgba(255,255,255,0.28)' }}>
                  {safety.triangleLabel}
                </span>
              </Tooltip>
              {(state.killStreak ?? 0) > 0 && (
                <span
                  className="badge badge-gold tabular"
                  style={{ fontSize: 11 }}
                  title={`+${Math.min(mods.maxKillStreak ?? 30, state.killStreak)}% Gold & +${Math.min((mods.maxKillStreak ?? 30) * 0.5, state.killStreak * 0.5).toFixed(1)}% Drop Rate`}
                >
                  🔥 {state.killStreak} Streak
                </span>
              )}
            </>
          ) : (
            <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>Choose a target below</span>
          )}
          {c && (
            <div style={{ display: 'flex', gap: 5 }}>
              {enemy && (
                <button type="button" className="btn btn-sm" onClick={() => setDropModalMonster(enemy)}>
                  <Gift size={11} /> Drops
                </button>
              )}
              <button type="button" className="btn btn-sm btn-crimson" onClick={stopActivity}>
                Retreat
              </button>
            </div>
          )}
        </div>

        {/* Right: Enemy / Boss */}
        <div className="battle-combatant">
          {enemy && c ? (
            <>
              <div className={`battle-enemy-frame ${isEnemyShiny ? 'enemy-aura-shiny' : ''}`} style={{ position: 'relative' }}>
                {activeDropBeam && (
                  <>
                    <div
                      key={`beam2d-${activeDropBeam.seq}`}
                      className={`arena-drop-beam-2d beam-${activeDropBeam.tier}`}
                      aria-hidden="true"
                    />
                    <div
                      key={`beam2dc-${activeDropBeam.seq}`}
                      className={`arena-drop-beam-callout beam-${activeDropBeam.tier}`}
                    >
                      <span>{activeDropBeam.label}</span>
                      <span style={{ fontSize: 10.5, fontWeight: 700, opacity: 0.9 }}>{activeDropBeam.itemName}</span>
                    </div>
                  </>
                )}
                {c.enemyTelegraph && c.respawnTimerMs <= 0 && (
                  <div className="arena-telegraph-ring-2d" aria-hidden="true" />
                )}
                <Sprite
                  spriteKey={enemy.spriteKey}
                  filter={enemyVariantFilter}
                  size={enemy.isBoss ? 168 : 148}
                />
                {isEnemyShiny && (
                  <span className="variant-badge variant-badge-shiny">
                    ✦ EMBERBORN
                  </span>
                )}
                {c.isEliteWanted && (
                  <span className="variant-badge" style={{ background: 'rgba(220,38,82,0.88)', color: '#fff', borderColor: '#ff7c9c' }}>
                    ☠ WANTED
                  </span>
                )}
                {c.lastHitSeq > 0 && (
                  <div
                    key={`e-${c.lastHitSeq}`}
                    className={
                      c.lastHitSpecial && c.lastDamageDealt > 0
                        ? 'float-dmg float-dmg-special'
                        : c.lastHitCrit && c.lastDamageDealt > 0
                          ? 'float-dmg float-dmg-crit'
                          : 'float-dmg'
                    }
                    style={{
                      left: (c.lastHitSpecial || c.lastHitCrit) && c.lastDamageDealt > 0 ? '20%' : '42%',
                      color:
                        c.lastHitSpecial && c.lastDamageDealt > 0
                          ? '#d8b4ff'
                          : c.lastHitCrit && c.lastDamageDealt > 0
                            ? '#ffe066'
                            : c.lastDamageDealt === 0
                              ? '#9ba5b8'
                              : '#fff',
                    }}
                  >
                    {c.lastDamageDealt === 0
                      ? 'MISS'
                      : c.lastHitSpecial
                        ? `SPECIAL! ${c.lastDamageDealt}`
                        : c.lastHitCrit
                          ? `CRIT! ${c.lastDamageDealt}`
                          : c.lastDamageDealt}
                  </div>
                )}
              </div>

              <div style={{ width: 224 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, gap: 6 }}>
                  <span
                    style={{
                      color: isEnemyShiny
                        ? '#ffe484'
                        : c.enemyPhase === 2
                          ? '#ff7c9c'
                          : 'var(--text-main)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {enemyVariantStats.label ? `${enemyVariantStats.label} ` : ''}
                    {c.enemyPhase === 2 && enemy.phaseTwoName ? enemy.phaseTwoName : enemy.name}
                  </span>
                  <span className="tabular" style={{ color: 'var(--gold)' }}>Lv {enemy.combatLevel}</span>
                </div>
                {isEnemyShiny && (
                  <div style={{ fontSize: 11, color: '#ffe484', fontWeight: 700, marginTop: 1 }}>
                    {enemyVariantStats.goldMult}× Gold · {enemyVariantStats.dropMult}× Drops · +{enemyVariantStats.extraRolls} Bonus Loot
                  </div>
                )}
                {c.isEliteWanted && (c.eliteAffixes ?? []).length > 0 && (
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
                    {(c.eliteAffixes ?? []).map((aid) => {
                      const af = ELITE_AFFIXES_BY_ID[aid];
                      if (!af) return null;
                      return (
                        <span
                          key={aid}
                          className="badge"
                          style={{ fontSize: 10, color: af.color, borderColor: af.border, background: af.bg }}
                          title={af.shortDesc}
                        >
                          {af.icon} {af.name}
                        </span>
                      );
                    })}
                  </div>
                )}
                {(() => {
                  const affix = c.mode === 'dungeon' ? getDungeonFloorAffix(c.dungeonId, c.dungeonFloor) : null;
                  const best = getBestiaryBonuses(state, enemy.id, Boolean(enemy.isBoss), c.bossId);
                  return (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 3 }}>
                      {affix && (
                        <span className="badge" style={{ fontSize: 11, borderColor: affix.color, color: affix.color }} title={affix.description}>
                          ✦ {affix.badgeLabel}
                        </span>
                      )}
                      {best.tier > 0 && (
                        <span className="badge badge-gold" style={{ fontSize: 11 }} title={`Bestiary Rank ${best.tier}/3: ${best.summaryLabel}`}>
                          ★ Bestiary {best.tier === 3 ? 'III' : best.tier === 2 ? 'II' : 'I'}
                        </span>
                      )}
                    </div>
                  );
                })()}
                <div className="bar-track" style={{ height: 10, marginTop: 3 }}>
                  <div className="bar-fill" style={{ width: `${(c.enemyHp / Math.max(1, c.enemyMaxHp)) * 100}%`, background: enemy.isBoss ? 'linear-gradient(90deg, #9b2c68, #e84b7a)' : isEnemyShiny ? 'linear-gradient(90deg, #d4a84f, #fff099)' : 'linear-gradient(90deg, #8e5ce6, #b584ff)' }} />
                </div>
                <div className="bar-track" style={{ height: 5, marginTop: 4 }}>
                  <div className="bar-fill" style={{ width: `${Math.min(100, (c.enemyAttackProgressMs / enemy.attackIntervalMs) * 100)}%`, background: '#cf4455' }} />
                </div>
                <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-dim)', marginTop: 4 }}>
                  <span>{formatNumber(c.enemyHp)} / {formatNumber(c.enemyMaxHp)}</span>
                  <span style={{ textTransform: 'uppercase' }}>{formatCombatStyleLabel(enemy.style)}</span>
                </div>
                {c.enemyTelegraph && (
                  <div style={{ marginTop: 6, padding: '3px 8px', borderRadius: 6, background: 'rgba(207,68,85,0.28)', border: '1px solid rgba(207,68,85,0.65)', fontSize: 12, color: '#ffb3bd', textAlign: 'center', fontWeight: 700 }}>
                    <AlertTriangle size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {c.enemyTelegraph}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-dim)', padding: 30 }}>
              <Skull size={48} opacity={0.35} />
              <div style={{ marginTop: 8, fontSize: 13 }}>No active opponent</div>
            </div>
          )}
        </div>
      </div>
      )}

      {/* Bloodlust & Style Special Attack Bar */}
      {c && (() => {
        const odMs = c.combatOverdriveMs ?? 0;
        const odActive = odMs > 0;
        const odDur = mods.overdriveDurationMs;
        const odPow = mods.overdrivePowerRank;
        const surgePct = odActive ? Math.min(100, (odMs / Math.max(1000, odDur)) * 100) : Math.min(100, c.combatSurgeCharge ?? 0);
        const specCd = Math.max(0, c.specialCooldownMs ?? 0);
        const specReady = specCd <= 0 && c.respawnTimerMs <= 0;
        const specName =
          state.combatStyle === 'melee' ? 'Sunder Cleave' : state.combatStyle === 'ranged' ? 'Eclipse Volley' : 'Astral Nova';
        const autoSpec = state.autoSpecialEnabled !== false;
        return (
          <div className={`panel combat-arena-action-bar${odActive ? ' overdrive-active' : ''}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 240px', minWidth: 200 }}>
              <Zap size={16} color={odActive ? '#f6d37f' : 'var(--gold)'} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, color: odActive ? '#f6d37f' : 'var(--text-main)' }}>
                  <span>
                    {odActive
                      ? `🔥 BLOODLUST (${(odMs / 1000).toFixed(1)}s) — +${22 + odPow * 4}% ASPD · +${18 + odPow * 6}% DMG · +${10 + odPow * 2}% Crit · +${3 + odPow}% LS`
                      : `Bloodlust Charge (${Math.round(odDur / 1000)}s duration · ${Math.round(mods.combatSurgeGainMult * 100)}% Charge Rate)`}
                  </span>
                  <span className="tabular">{odActive ? 'ACTIVE' : `${c.combatSurgeCharge ?? 0}%`}</span>
                </div>
                <div className="bar-track" style={{ height: 7, marginTop: 4 }}>
                  <div
                    className="bar-fill"
                    style={{
                      width: `${surgePct}%`,
                      background: odActive
                        ? 'linear-gradient(90deg, #cf4455, #f6d37f)'
                        : 'linear-gradient(90deg, #9b4dca, #e07b39)',
                    }}
                  />
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0, flexWrap: 'wrap' }}>
              {(enemy?.special || c.guardActive) && (() => {
                const gCd = Math.max(0, c.guardCooldownMs ?? 0);
                const gReady = gCd <= 0 && !c.guardActive && c.respawnTimerMs <= 0;
                return (
                  <button
                    type="button"
                    className={`btn btn-sm ${c.guardActive ? 'btn-emerald' : c.enemyTelegraph && gReady ? 'btn-crimson' : ''}`}
                    disabled={!gReady && !c.guardActive}
                    onClick={triggerCombatGuard}
                    title="Optional active counterplay (100% AFK-safe): halve incoming Special DMG, unleash a 2× weapon counter-burst, stagger the enemy, gain +25 Surge & trim Special CD by 2.5s."
                  >
                    <Shield size={12} />{' '}
                    {c.guardActive
                      ? 'GUARDING!'
                      : gReady
                        ? c.enemyTelegraph
                          ? 'PARRY!'
                          : 'Guard'
                        : `Guard (${(gCd / 1000).toFixed(1)}s)`}
                  </button>
                );
              })()}
              <button
                type="button"
                className={`btn btn-sm ${specReady ? ((enemy?.isBoss || enemy?.isGuardian) && c.enemyTelegraph ? 'btn-crimson' : 'btn-gold') : ''}`}
                disabled={!specReady}
                onClick={triggerSpecialAttack}
                title={`Unleash ${specName} (${(mods.specialCooldownMs / 1000).toFixed(2)}s cooldown). Using during a Boss/Guardian telegraph SHATTERS it (+45% DMG & -50% next hit)!`}
              >
                <Zap size={12} />{' '}
                {specReady
                  ? (enemy?.isBoss || enemy?.isGuardian) && c.enemyTelegraph
                    ? `SHATTER (${specName})!`
                    : `${specName}!`
                  : `${specName} (${(specCd / 1000).toFixed(1)}s)`}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${autoSpec ? 'btn-emerald' : ''}`}
                onClick={toggleAutoSpecial}
                title="Automatically cast your style special attack whenever ready"
              >
                Auto-Special: {autoSpec ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        );
      })()}

      {/* Unified Controls Strip: Loadouts, XP Split, Food/Potions + Collapsible Blessings, Session & Combat Options */}
      <div className="panel" style={{ marginBottom: 10, padding: '8px 12px', display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 700 }}>LOADOUTS:</span>
          {EQUIPMENT_SET_META.filter((m) => !m.isSkillingSet).map((meta) => {
            const idx = meta.idx;
            const unlocked = idx < 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
            const eq = state.equipmentSets[idx];
            const weapon = eq.weapon ? ITEMS[eq.weapon] : null;
            const active = state.activeEquipmentSet === idx;
            return (
              <button
                key={idx}
                type="button"
                className={`loadout-set-btn ${active ? 'active' : ''}`}
                disabled={!unlocked}
                onClick={() => setEquipmentSet(idx)}
                title={
                  unlocked
                    ? `Set #${idx + 1}: ${meta.label}${weapon ? ` · ${weapon.name}` : ' · Unarmed'} — Locked to ${meta.label} + Hybrid gear (auto-switch enabled).`
                    : 'Unlock extra Equipment Sets in the Shop'
                }
              >
                {unlocked && weapon ? (
                  <Sprite spriteKey={weapon.spriteKey} filter={weapon.spriteFilter} size={18} />
                ) : (
                  <Swords size={13} opacity={unlocked ? 0.8 : 0.4} />
                )}
                <span>{unlocked ? `#${idx + 1} ${meta.shortLabel}` : `🔒 #${idx + 1}`}</span>
              </button>
            );
          })}
          {(() => {
            const styleXpOptions = COMBAT_XP_OPTIONS_BY_STYLE[state.combatStyle];
            const activeXpSkills = getActiveCombatXpSkills(state);
            const defSplit = getDefenceXpSplitPct(state, state.combatStyle);
            return (
              <div
                className="combat-xp-group"
                role="group"
                aria-label="Combat XP training skills"
              >
                <span className="combat-xp-label">TRAIN XP:</span>
                {styleXpOptions.map((sid) => {
                  const isActive = activeXpSkills.includes(sid);
                  const isOnly = isActive && activeXpSkills.length === 1;
                  const skillShare = getCombatXpSharePct(activeXpSkills, sid, defSplit);
                  const defClass =
                    sid === 'defence' && isActive && !isOnly
                      ? defSplit === 50
                        ? ' def-split-50'
                        : ' def-split-25'
                      : '';
                  const tooltip = isOnly
                    ? `${SKILLS[sid].name} receives 100% of combat XP. Click another skill to split XP.`
                    : sid === 'defence'
                      ? !isActive
                        ? 'Click once for 25% Defense (balanced across all 3 styles), twice for 50% Defense.'
                        : defSplit === 25
                          ? 'Training Defense (25% share — balanced across all 3 styles). Click again for 50% split.'
                          : 'Training Defense (50% share — even split). Click again to turn off.'
                      : isActive
                        ? `Training ${SKILLS[sid].name} (${skillShare}% share). Click to turn off.`
                        : `Click to share combat XP with ${SKILLS[sid].name} (${100 - defSplit}% / ${defSplit}% Defense).`;
                  return (
                    <button
                      key={sid}
                      type="button"
                      className={`combat-xp-btn ${isActive ? 'active' : ''}${defClass}`}
                      aria-pressed={isActive}
                      onClick={() => toggleCombatXpSkill(sid)}
                      title={tooltip}
                    >
                      <Sprite spriteKey={`skill_${sid}`} size={16} />
                      <span>{SKILLS[sid].name}</span>
                      {isActive && <span className="combat-xp-share tabular">{skillShare}%</span>}
                    </button>
                  );
                })}
              </div>
            );
          })()}
          <button type="button" className="btn btn-sm" onClick={() => setView('bank')}>
            <Package size={12} /> Gear
          </button>
        </div>

        {/* Collapsible Combat Options Drawer */}
        {showCombatOptions && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className={`btn btn-sm ${state.settings.autoEngageAmbush ? 'btn-emerald' : ''}`}
                onClick={() => updateSettings({ autoEngageAmbush: !state.settings.autoEngageAmbush })}
                title="Automatically engage wandering Cinder Smuggler & Rival Champion ambushes (strictly non-lethal, returns to your prior zone monster afterward)."
              >
                <Zap size={12} /> Auto-Engage Ambushes: {state.settings.autoEngageAmbush ? 'ON' : 'OFF'}
              </button>
              {hasAutoSwitchLoadout(state) && (
                <button
                  type="button"
                  className={`btn btn-sm ${state.autoSwitchLoadoutEnabled !== false ? 'btn-violet' : ''}`}
                  onClick={toggleAutoSwitchLoadout}
                  title="Automatically switch among Sets #1–#3 (Melee/Archery/Sorcery) to counter enemy weaknesses."
                >
                  <Repeat size={12} /> Auto-Switch: {state.autoSwitchLoadoutEnabled !== false ? 'ON' : 'OFF'}
                </button>
              )}
              {Boolean(findBestOwnedBountyHelm(state)) && (
                <Tooltip
                  title="Auto-Equip Bounty Mask"
                  accent="#f2cc76"
                  lines={[
                    'Automatically wears your strongest owned Bounty Helm (Imbued > Mask, Eternal > Emberforged > Normal) when fighting your active Bounty Contract target on Sets #1–#3.',
                    'Restores your previous helm when leaving combat, fighting a non-bounty foe, or completing the contract. Never touches Set #4 (Skilling).',
                  ]}
                >
                  <button
                    type="button"
                    className={`btn btn-sm ${state.autoEquipBountyHelmEnabled !== false ? 'btn-gold' : ''}`}
                    onClick={toggleAutoEquipBountyHelm}
                  >
                    <Shield size={12} /> Bounty Mask: {state.autoEquipBountyHelmEnabled !== false ? 'ON' : 'OFF'}
                  </button>
                </Tooltip>
              )}
              <button
                type="button"
                className={`btn btn-sm ${showCombatPassives ? 'btn-gold' : ''}`}
                onClick={() => setShowCombatPassives((v) => !v)}
                title="View live passive bonuses & Lv 100 Master Perks for all Combat skills"
              >
                <Award size={12} /> Skill Passives
              </button>
              {mods.activeTrials.size > 0 && Array.from(mods.activeTrials).map((tid) => (
                <span key={tid} className="badge badge-lethal" style={{ fontSize: 12 }} title={REBIRTH_TRIALS_BY_ID[tid].description}>
                  {REBIRTH_TRIALS_BY_ID[tid].name}
                </span>
              ))}
              {mods.activeEchoes.size > 0 && Array.from(mods.activeEchoes).map((eid) => (
                <span key={eid} className="badge badge-violet" style={{ fontSize: 12 }} title={EMBER_ECHOES_BY_ID[eid].description}>
                  {EMBER_ECHOES_BY_ID[eid].name}
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                {formatCombatStyleLabel(state.combatStyle).toUpperCase()} PERKS:
              </span>
              {COMBAT_STYLE_PERKS.filter((p) => p.style === state.combatStyle).map((perk) => {
                const owned = hasStylePerk(state, perk.id);
                const check = canUnlockStylePerk(state, perk);
                return (
                  <Tooltip
                    key={perk.id}
                    title={`${perk.icon} ${perk.name} (${perk.shortTag})`}
                    accent={perk.color}
                    lines={[
                      perk.description,
                      owned
                        ? 'Active (Rebirth-safe permanent unlock)'
                        : `Requires ${perk.levelSkill === 'attack' ? 'Melee' : perk.levelSkill === 'ranged' ? 'Archery' : 'Sorcery'} Lv ${perk.levelReq} · ${formatNumber(perk.goldCost)}g + ${perk.emberDustCost} Ember Dust`,
                      ...(!owned && check.reason ? [`Status: ${check.reason}`] : []),
                    ]}
                  >
                    <button
                      type="button"
                      className={`btn btn-sm ${owned ? 'btn-gold' : ''}`}
                      disabled={!owned && !check.ok}
                      onClick={() => { if (!owned) unlockStylePerk(perk.id); }}
                      style={{
                        fontSize: 11,
                        padding: '3px 8px',
                        borderColor: owned ? perk.color : undefined,
                        opacity: owned || check.ok ? 1 : 0.62,
                      }}
                    >
                      {perk.icon} {perk.name} {owned ? '✓' : `(Lv ${perk.levelReq})`}
                    </button>
                  </Tooltip>
                );
              })}
            </div>

            {(() => {
              const activeWt = getWorldTierDef(state.worldTier, state.rebirthCount);
              return (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--gold-bright)', letterSpacing: '0.04em' }}>
                    WORLD TIER:
                  </span>
                  {WORLD_TIERS.map((wt) => {
                    const locked = state.rebirthCount < wt.rebirthReq;
                    const isSelected = activeWt.tier === wt.tier;
                    return (
                      <button
                        key={wt.tier}
                        type="button"
                        className={`btn btn-sm ${isSelected ? 'btn-gold' : ''}`}
                        disabled={locked}
                        onClick={() => setWorldTier(wt.tier)}
                        title={locked ? `Unlocks at Rebirth ${wt.rebirthReq}` : wt.summary}
                        style={isSelected ? { borderColor: wt.accent, color: wt.accent } : undefined}
                      >
                        {locked ? '🔒 ' : ''}{wt.roman} · {wt.name}{locked ? ` (R${wt.rebirthReq})` : ''}
                      </button>
                    );
                  })}
                  <span style={{ fontSize: 11.5, color: 'var(--text-dim)', marginLeft: 'auto' }}>
                    {activeWt.summary}
                  </span>
                </div>
              );
            })()}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${state.autoEatEnabled && mods.autoEatTier > 0 && !mods.disableCombatFood ? 'btn-emerald' : mods.autoEatTier <= 0 && !mods.disableCombatFood ? 'btn-gold' : ''}`}
            onClick={() => {
              if (!mods.disableCombatFood && mods.autoEatTier <= 0) setView('shop');
              else toggleAutoEat();
            }}
            title={
              mods.disableCombatFood
                ? 'Food is disabled by the Ironclad Rebirth Trial.'
                : mods.autoEatTier <= 0
                  ? 'Auto-Heal Mastery is locked — click to open the Shop'
                  : 'Toggle automatic food eating in combat'
            }
          >
            <Heart size={12} />{' '}
            {mods.disableCombatFood
              ? 'Food Disabled (Ironclad)'
              : mods.autoEatTier > 0
                ? `Auto-Heal: ${state.autoEatEnabled ? 'ON' : 'OFF'} (T${mods.autoEatTier} · ${Math.round(mods.autoEatThresholdPct * 100)}%)`
                : 'Auto-Heal: Locked (Buy in Shop →)'}
          </button>
          <select
            value={state.equippedFoodId ?? ''}
            onChange={(e) => equipFood(e.target.value)}
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 6, padding: '4px 8px', fontSize: 13 }}
          >
            <option value="">Select Food</option>
            {ownedFoods.map((fid) => (
              <option key={fid} value={fid}>
                {ITEMS[fid]?.name} (+{ITEMS[fid]?.healAmount} HP) ×{ownedQtyOf(fid)}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-sm btn-crimson" onClick={manualEat}>
            Eat
          </button>
          {(() => {
            const potId = state.equipmentSets[state.activeEquipmentSet]?.potion;
            const potItem = potId ? ITEMS[potId] : null;
            const charges = potId ? state.activePotionCharges[potId] ?? 0 : 0;
            const stock = potId ? ownedQtyOf(potId) : 0;
            const estMs = potId ? estimatePotionRemainingMs(state, potId) : 0;
            if (!potId || !potItem) return null;
            return (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                <Tooltip
                  title={potItem.name}
                  subtitle={`${charges} charges left in active bottle · ${stock} spare in Bank/Inv`}
                  lines={[
                    `Est. duration left (active bottle): ~${formatDuration(estMs)}`,
                    stock < 10 ? '⚠ Low bottle stock (<10) — brew more in Alchemy!' : 'Stock healthy.',
                  ]}
                >
                  <span
                    className={`badge tabular ${stock < 10 ? 'badge-risky' : 'badge-violet'}`}
                    style={{ fontSize: 11.5, cursor: 'help' }}
                  >
                    🧪 {charges} ({estMs > 0 ? `~${formatDuration(estMs)}` : '0s'})
                    {stock < 10 && ' · Low'}
                  </span>
                </Tooltip>
                {(state.qolUpgrades.qol_auto_potion ?? 0) >= 1 && (
                  <button
                    type="button"
                    className={`btn btn-sm ${state.autoRestockPotionEnabled !== false ? 'btn-emerald' : ''}`}
                    style={{ fontSize: 11, padding: '2px 7px' }}
                    onClick={toggleAutoRestockPotion}
                    title="Auto-restock equipped potion from Bank/Inventory (+25% bonus charges)"
                  >
                    Auto-Pot: {state.autoRestockPotionEnabled !== false ? 'ON' : 'OFF'}
                  </button>
                )}
              </div>
            );
          })()}
        </div>
        {/* Compact Row 2: Live Summary Pills for Blessings, Session Telemetry & Combat Options */}
        {(() => {
          const activeCombatIds = state.activePrayers.filter((id) => PRAYERS_BY_ID[id]?.category !== 'skilling');
          const activeSkillingCount = state.activePrayers.length - activeCombatIds.length;
          const maxBlessings = getMaxActivePrayers(state);
          const activeWt = getWorldTierDef(state.worldTier, state.rebirthCount);
          const stylePerksForStyle = COMBAT_STYLE_PERKS.filter((p) => p.style === state.combatStyle);
          const ownedStylePerkCount = stylePerksForStyle.filter((p) => hasStylePerk(state, p.id)).length;
          const canUnlockAny = stylePerksForStyle.some((p) => !hasStylePerk(state, p.id) && canUnlockStylePerk(state, p).ok);
          const elapsedHours = c ? Math.max(1 / 3600, (Date.now() - (c.startedAt ?? Date.now())) / 3_600_000) : 1;
          const xpHr = c ? Math.round(c.xpThisSession / elapsedHours) : 0;
          const goldHr = c ? Math.round(c.goldThisSession / elapsedHours) : 0;
          const killsHr = c ? Math.round(c.killsThisSession / elapsedHours) : 0;
          const activeXpSkills = getActiveCombatXpSkills(state);
          const xpPerSkillHr = xpHr / Math.max(1, activeXpSkills.length);
          const soonestSid = activeXpSkills[0];
          const sk = state.skills[soonestSid];
          const xpLeft = sk.level < 100 ? Math.max(0, xpForLevel(sk.level + 1) - sk.xp) : 0;
          const ttlMs = xpPerSkillHr > 10 && xpLeft > 0 ? (xpLeft / xpPerSkillHr) * 3_600_000 : 0;
          return (
            <>
              <div style={{ width: '100%', display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', paddingTop: 6, borderTop: '1px solid var(--border-subtle)' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${showBlessingsDrawer ? 'btn-gold' : ''}`}
                  style={{ fontSize: 11.5, padding: '3px 9px' }}
                  onClick={() => setShowBlessingsDrawer((v) => !v)}
                  title="Expand Quick Blessings Bar (toggle vows, save/apply presets)"
                >
                  ✨ Blessings {activeSkillingCount > 0 ? `${activeCombatIds.length}C+${activeSkillingCount}S` : activeCombatIds.length}/{maxBlessings} · {Math.floor(state.prayerPoints)}/{mods.maxPrayer} pts
                  {activeSkillingCount > 0 && <span style={{ color: '#f6d37f', marginLeft: 4 }}>⚠</span>}
                  <span style={{ opacity: 0.7, marginLeft: 4 }}>{showBlessingsDrawer ? '▴' : '▾'}</span>
                </button>
                {c && (
                  <button
                    type="button"
                    className={`btn btn-sm ${showSessionDrawer ? 'btn-gold' : ''}`}
                    style={{ fontSize: 11.5, padding: '3px 9px', color: showSessionDrawer ? undefined : '#7cc2f5' }}
                    onClick={() => setShowSessionDrawer((v) => !v)}
                    title="Expand Live Session Telemetry (XP/hr, Gold/hr, Kills/hr, TTL, DPS & Food rate)"
                  >
                    📊 {formatNumber(xpHr)} XP/h{safety ? ` · ${safety.playerDps} DPS` : ` · ${formatNumber(killsHr)}/h`}
                    <span style={{ opacity: 0.7, marginLeft: 4 }}>{showSessionDrawer ? '▴' : '▾'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className={`btn btn-sm ${showCombatOptions ? 'btn-gold' : ''}`}
                  style={{ fontSize: 11.5, padding: '3px 9px', marginLeft: 'auto' }}
                  onClick={() => setShowCombatOptions((v) => !v)}
                  title="Expand Combat Options: Auto-Switch, Bounty Mask, Style Perks, World Tier & Skill Passives"
                >
                  <SlidersHorizontal size={12} /> Combat Options
                  {activeWt.tier > 1 ? ` · WT ${activeWt.roman}` : ''}
                  {` · Perks ${ownedStylePerkCount}/${stylePerksForStyle.length}`}
                  {canUnlockAny && <span style={{ color: '#5ce09d', marginLeft: 2 }}>●</span>}
                  <span style={{ opacity: 0.7, marginLeft: 4 }}>{showCombatOptions ? '▴' : '▾'}</span>
                </button>
              </div>

              {showSessionDrawer && c && (
                <div className="combat-drawer-strip" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', fontSize: 12.5 }}>
                  <strong style={{ color: 'var(--gold-bright)' }}>Session:</strong>
                  <span className="tabular">XP/hr: <strong style={{ color: '#7cc2f5' }}>{formatNumber(xpHr)}</strong></span>
                  <span className="tabular">Gold/hr: <strong style={{ color: 'var(--gold-bright)' }}>{formatNumber(goldHr)}</strong></span>
                  <span className="tabular">Kills/hr: <strong style={{ color: '#f28b97' }}>{formatNumber(killsHr)}</strong></span>
                  {ttlMs > 0 && (
                    <span className="tabular" style={{ color: '#5ce09d' }}>
                      {SKILLS[soonestSid].name} TTL: <strong>{formatDuration(ttlMs)}</strong>
                    </span>
                  )}
                  {safety && (
                    <span className="tabular" style={{ marginLeft: 'auto', color: 'var(--text-dim)', fontSize: 12 }}>
                      DPS: <strong style={{ color: '#f2cc76' }}>{safety.playerDps}</strong> (~{safety.estKillTimeSec}s/kill) · In: <strong style={{ color: '#ff8da8' }}>{safety.enemyDps} DPS</strong> (Hit {safety.enemyHitChancePct}%, Crit {safety.enemyCritChancePct}% {safety.enemyCritMult}×) · Leech: <strong style={{ color: '#5ce09d' }}>{safety.lifestealHps} HP/s</strong> · Food: <strong style={{ color: safety.foodPerMin > 0 ? '#f6d37f' : '#5ce09d' }}>{safety.foodPerMin}/min</strong>
                    </span>
                  )}
                </div>
              )}

              {showBlessingsDrawer && (() => {
                const enemyCounterWard =
                  enemy?.style === 'melee'
                    ? 'pr_prot_melee'
                    : enemy?.style === 'ranged'
                      ? 'pr_prot_ranged'
                      : enemy?.style === 'magic'
                        ? 'pr_prot_magic'
                        : null;
                const stylePriority = new Set<string>([
                  ...(state.combatStyle === 'melee'
                    ? ['pr_ferocity']
                    : state.combatStyle === 'ranged'
                      ? ['pr_eagle']
                      : ['pr_mystic']),
                  ...(enemyCounterWard ? [enemyCounterWard] : ['pr_prot_melee', 'pr_prot_ranged', 'pr_prot_magic']),
                ]);
                const unlockedCombat = PRAYERS.filter(
                  (p) => p.category !== 'skilling' && (state.activePrayers.includes(p.id) || state.skills.prayer.level >= p.levelReq),
                );
                const activeVows = unlockedCombat.filter((p) => state.activePrayers.includes(p.id));
                const inactiveVows = unlockedCombat
                  .filter((p) => !state.activePrayers.includes(p.id))
                  .sort((a, b) => {
                    const pa = stylePriority.has(a.id) ? 1 : 0;
                    const pb = stylePriority.has(b.id) ? 1 : 0;
                    if (pa !== pb) return pb - pa;
                    return b.levelReq - a.levelReq;
                  });
                const allCombatVows = [...activeVows, ...inactiveVows];
                const shownVows = allCombatVows.slice(0, Math.max(10, activeVows.length + 5));
                const hiddenVowsCount = Math.max(0, allCombatVows.length - shownVows.length);
                return (
                  <div className="combat-drawer-strip" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    {activeSkillingCount > 0 && (
                      <span
                        className="badge badge-risky"
                        style={{ fontSize: 10.5 }}
                        title="Skilling vows are currently active and occupying blessing slots. Switch to Blessings or click Apply to swap."
                      >
                        +{activeSkillingCount} Skilling
                      </span>
                    )}
                    {shownVows.map((pr) => {
                      const active = state.activePrayers.includes(pr.id);
                      return (
                        <Tooltip key={pr.id} title={pr.name} subtitle={`Blessings Lv ${pr.levelReq}`} lines={[pr.description]}>
                          <button
                            type="button"
                            className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                            style={{ fontSize: 11, padding: '2px 7px' }}
                            onClick={() => togglePrayer(pr.id)}
                          >
                            {active ? '◆ ' : ''}{pr.name.replace('Vow of ', '')}
                          </button>
                        </Tooltip>
                      );
                    })}
                    {hiddenVowsCount > 0 && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ fontSize: 10.5, padding: '2px 6px', color: 'var(--text-dim)' }}
                        onClick={() => setView('prayer')}
                        title="Open Blessings to view all unlocked combat vows"
                      >
                        +{hiddenVowsCount} more →
                      </button>
                    )}
                    <div style={{ display: 'inline-flex', gap: 4, marginLeft: 'auto', flexWrap: 'wrap', alignItems: 'center' }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${state.autoSwitchBlessingsEnabled !== false ? 'btn-emerald' : ''}`}
                        style={{ fontSize: 10.5, padding: '2px 6px' }}
                        onClick={toggleAutoSwitchBlessings}
                        title="Auto-switch between Combat & Skilling Blessing presets and turn off opposite vows"
                      >
                        Auto: {state.autoSwitchBlessingsEnabled !== false ? 'ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ fontSize: 10.5, padding: '2px 6px' }}
                        onClick={() => saveBlessingPreset(state.combatStyle)}
                        title={`Save active combat blessings to your ${formatCombatStyleLabel(state.combatStyle).toUpperCase()} preset`}
                      >
                        Save {formatCombatStyleLabel(state.combatStyle)}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ fontSize: 10.5, padding: '2px 6px' }}
                        onClick={() => applyBlessingPreset(state.combatStyle)}
                        title={`Apply your ${formatCombatStyleLabel(state.combatStyle).toUpperCase()} blessing preset`}
                      >
                        Apply
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ fontSize: 11, padding: '2px 8px' }}
                        onClick={() => setView('prayer')}
                      >
                        Manage →
                      </button>
                    </div>
                  </div>
                );
              })()}
            </>
          );
        })()}
      </div>

      {/* Combat Skill Passives & Lv 100 Master Perks Drawer */}
      {showCombatPassives && (
        <div className="panel" style={{ marginBottom: 14, padding: '12px 14px', borderColor: 'var(--border-gold)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ color: 'var(--gold-bright)', fontSize: 13 }}>Combat Skill Level Passives &amp; Lv 100 Master Perks</strong>
            <button type="button" className="btn btn-sm" onClick={() => setShowCombatPassives(false)}>
              <X size={12} />
            </button>
          </div>
          <div className="grid-actions">
            {SKILLS_BY_CATEGORY.combat.map((sid) => {
              const sk = SKILLS[sid];
              const lv = state.skills[sid].level;
              const info = getSkillPassiveSummary(state, sid);
              const activeXpSkills = getActiveCombatXpSkills(state);
              const isTraining = activeXpSkills.includes(sid as CombatXpSkill);
              const sharePct = getCombatXpSharePct(activeXpSkills, sid as CombatXpSkill, getDefenceXpSplitPct(state, state.combatStyle));
              return (
                <div key={sid} className="card" style={{ padding: '8px 10px', borderColor: isTraining ? 'rgba(66, 200, 138, 0.6)' : undefined }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Sprite spriteKey={`skill_${sid}`} size={20} />
                      <strong style={{ fontSize: 13 }}>{sk.name}</strong>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {isTraining && (
                        <span className="badge badge-safe tabular" style={{ fontSize: 11 }}>
                          Training · {sharePct}%
                        </span>
                      )}
                      <span className="badge badge-gold tabular" style={{ fontSize: 11 }}>Lv {lv}/100</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 5 }}>
                    {info.liveBadges.map((b) => (
                      <span key={b} className="item-stat-pill mod tabular">{b}</span>
                    ))}
                  </div>
                  <div style={{ fontSize: 12, color: info.masterUnlocked ? 'var(--emerald)' : 'var(--text-dim)', marginTop: 5 }}>
                    {info.masterUnlocked ? '★ Active: ' : 'Lv 100: '}{info.masterPerk}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sub-navigation Tabs (moved above Loot Box so target switching needs zero scrolling) */}
      <div className="tabs-row">
        <button type="button" className={`tab-btn ${tab === 'zones' ? 'active' : ''}`} onClick={() => setTab('zones')}>Combat Zones</button>
        {(() => {
          const dUnlocked = isFeatureUnlocked(state, 'dungeons') || tab === 'dungeons';
          const dReq = getFeatureUnlockInfo('dungeons')?.requirementLabel ?? 'Combat Lv 18';
          return (
            <button
              type="button"
              className={`tab-btn ${tab === 'dungeons' ? 'active' : ''}`}
              disabled={!dUnlocked}
              style={!dUnlocked ? { opacity: 0.55, cursor: 'not-allowed' } : undefined}
              title={!dUnlocked ? `Unlocks at ${dReq} (or enable Show All in Settings)` : 'Climb infinite scaled floors with guardians and checkpoints'}
              onClick={() => dUnlocked && setTab('dungeons')}
            >
              {dUnlocked ? 'Endless Dungeons' : `Endless Dungeons 🔒 (${dReq})`}
            </button>
          );
        })()}
        {(() => {
          const bUnlocked = isFeatureUnlocked(state, 'bosses') || tab === 'bosses';
          const bReq = getFeatureUnlockInfo('bosses')?.requirementLabel ?? 'Combat Lv 28';
          return (
            <button
              type="button"
              className={`tab-btn ${tab === 'bosses' ? 'active' : ''}`}
              disabled={!bUnlocked}
              style={!bUnlocked ? { opacity: 0.55, cursor: 'not-allowed' } : undefined}
              title={!bUnlocked ? `Unlocks at ${bReq} (or enable Show All in Settings)` : 'Challenge 2-phase mythic bosses & Boss Rush Gauntlet'}
              onClick={() => bUnlocked && setTab('bosses')}
            >
              {bUnlocked ? 'Mythic World Bosses' : `World Bosses 🔒 (${bReq})`}
            </button>
          );
        })()}
        <button type="button" className={`tab-btn ${tab === 'slayer' ? 'active' : ''}`} onClick={() => setTab('slayer')}>
          Bounties {state.slayerTask ? `(${state.slayerTask.progress}/${state.slayerTask.required})` : ''}
        </button>
        <button type="button" className="tab-btn" onClick={() => setView('prayer')}>
          Blessings ({state.activePrayers.filter((id) => PRAYERS_BY_ID[id]?.category !== 'skilling').length}/{getMaxActivePrayers(state)}) →
        </button>
      </div>

      {/* Slim / Collapsible Monster Loot Box (under Combat Mode Tabs) */}
      {(() => {
        const lootEntries = Object.entries(state.lootBox ?? {}).filter(([, q]) => q > 0);
        const autoLvl = state.qolUpgrades.qol_auto_loot ?? 0;
        const salvageableBoxCount = lootEntries.reduce((sum, [id, q]) => {
          const it = ITEMS[id];
          if (!it || state.lockedItems?.[id] || !isSalvageableItem(it) || it.isShiny || it.isEternal || it.isPinnacle || it.isSkillingGear || it.isLuckyRelic || it.uniqueDropFrom || ONE_TIME_BOUNTY_GEAR_IDS.has(it.id)) return sum;
          return sum + q;
        }, 0);
        const autoRulesOn =
          ((state.qolUpgrades.qol_auto_sell ?? 0) >= 1 && state.autoLootRules.autoSellEnabled) ||
          ((state.qolUpgrades.qol_auto_salvage ?? 0) >= 1 && state.autoLootRules.autoSalvageEnabled);
        const routeLabel = state.lootCategoryRoutingEnabled
          ? 'Custom Rules'
          : state.lootRouteMode === 'bank'
            ? '→ Bank'
            : state.lootRouteMode === 'inventory'
              ? '→ Inv'
              : 'Loot Box';
        return (
          <div className={`loot-box-panel ${lootEntries.length > 0 ? 'loot-box-panel-filled' : 'loot-box-empty'}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Gift size={lootEntries.length > 0 ? 18 : 15} color="var(--gold-bright)" />
                <span style={{ fontWeight: 700, fontSize: lootEntries.length > 0 ? 14 : 12.5, color: lootEntries.length > 0 ? 'var(--gold-bright)' : 'var(--text-main)', fontFamily: 'var(--font-display)' }}>
                  Monster Loot Box
                </span>
                <span className={`badge tabular ${lootEntries.length > 0 ? 'badge-safe' : ''}`} style={{ fontSize: 11 }}>
                  {lootEntries.length}/64{lootEntries.length > 0 ? ' WAITING' : ''}
                </span>
                {lootEntries.length === 0 && (
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Route: {routeLabel}</span>
                )}
              </div>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                {lootEntries.length > 0 && (
                  <>
                    <button type="button" className="btn btn-sm btn-gold" onClick={() => lootAllFromBox('inventory')}>
                      Loot All
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => lootAllFromBox('bank')}>
                      All → Bank
                    </button>
                    {salvageableBoxCount > 0 && (
                      <button
                        type="button"
                        className="btn btn-sm btn-emerald"
                        onClick={salvageLootBoxGear}
                        title="Salvage all non-Emberforged, non-Unique gear in the Loot Box directly into Bank Ember Dust & Refinement Stones"
                      >
                        <Recycle size={12} /> Salvage ({salvageableBoxCount})
                      </button>
                    )}
                  </>
                )}
                <button
                  type="button"
                  className={`btn btn-sm ${showLootSettings ? 'btn-gold' : autoRulesOn || state.lootCategoryRoutingEnabled ? 'btn-violet' : ''}`}
                  style={{ fontSize: 11.5, padding: '2px 8px' }}
                  onClick={() => setShowLootSettings((v) => !v)}
                  title="Expand Auto-Route, Per-Category Routing, Auto-Sell/Salvage Rules & Clear controls"
                >
                  <SlidersHorizontal size={11} /> Loot Settings{autoRulesOn || state.lootCategoryRoutingEnabled ? ' ●' : ''}
                </button>
              </div>
            </div>
            {showLootSettings && (
              <div className="combat-drawer-strip" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Auto-Route:</span>
                  <button
                    type="button"
                    className={`btn btn-sm ${state.lootRouteMode === 'loot_box' ? 'btn-gold' : ''}`}
                    style={{ fontSize: 11.5, padding: '2px 7px' }}
                    onClick={() => setLootRouteMode('loot_box')}
                  >
                    Loot Box
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${state.lootRouteMode === 'inventory' ? 'btn-emerald' : ''}`}
                    style={{ fontSize: 11.5, padding: '2px 7px' }}
                    onClick={() => setLootRouteMode('inventory')}
                    title={autoLvl < 1 ? 'Buy Auto-Loot Magnet Lv 1 in Shop' : 'Send drops straight to Inventory'}
                  >
                    {autoLvl < 1 ? '🔒 Inv' : '→ Inv'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${state.lootRouteMode === 'bank' ? 'btn-violet' : ''}`}
                    style={{ fontSize: 11.5, padding: '2px 7px' }}
                    onClick={() => setLootRouteMode('bank')}
                    title={autoLvl < 2 ? 'Buy Auto-Loot Magnet Lv 2 in Shop' : 'Send drops straight to Bank & Gear'}
                  >
                    {autoLvl < 2 ? '🔒 Bank' : '→ Bank'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${state.lootCategoryRoutingEnabled ? 'btn-violet' : ''}`}
                    style={{ fontSize: 11.5, padding: '2px 7px' }}
                    onClick={() => setShowRouteRules((v) => !v)}
                    title="Per-category auto-loot routing (e.g. bank materials while keeping gear in Loot Box)"
                  >
                    Route Rules{state.lootCategoryRoutingEnabled ? ' ●' : ''}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${autoRulesOn ? 'btn-violet' : ''}`}
                    style={{ fontSize: 11.5, padding: '2px 7px' }}
                    onClick={() => setShowAutoLootModal(true)}
                    title="Configure Auto-Sell & Auto-Salvage rules for incoming drops"
                  >
                    Auto-Sell / Salvage{autoRulesOn ? ' ●' : ''}
                  </button>
                  {lootEntries.length > 0 && (
                    <button type="button" className="btn btn-sm btn-crimson" style={{ marginLeft: 'auto', fontSize: 11.5, padding: '2px 7px' }} onClick={clearLootBox}>
                      Clear Box
                    </button>
                  )}
                </div>
                {showRouteRules && (
                  <div style={{ padding: '8px 10px', borderRadius: 8, background: 'rgba(10,14,22,0.55)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(state.lootCategoryRoutingEnabled)}
                          onChange={(e) => setLootCategoryRouting(e.target.checked)}
                        />
                        Selective Per-Category Auto-Loot Routing {autoLvl < 1 && <span style={{ color: '#ff9aa6', fontWeight: 500 }}>(Requires Auto-Loot Magnet Lv 1+)</span>}
                      </label>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-emerald"
                          style={{ fontSize: 11 }}
                          onClick={() => applyLootRoutePreset('mats_bank_gear_box')}
                        >
                          Mats/Food/Bones/Chests → Bank · Keep Gear in Box
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ fontSize: 11 }}
                          onClick={() => applyLootRoutePreset('all_box')}
                        >
                          Reset All → Box
                        </button>
                      </div>
                    </div>
                    <div className="route-rules-grid">
                      {([
                        ['materials', 'Materials & Gems'],
                        ['bones', 'Bones'],
                        ['food', 'Food & Raw Fish'],
                        ['consumables', 'Potions / Herbs / Seeds'],
                        ['chests', 'Chests'],
                        ['gear_normal', 'Normal Gear'],
                        ['gear_rare', 'Rare / ✨ / ∞ / ★ / ❖ Gear'],
                      ] as Array<[LootRouteCategory, string]>).map(([cat, label]) => {
                        const curMode: LootRouteMode = state.lootCategoryRoutes?.[cat] ?? 'loot_box';
                        return (
                          <div key={cat} className="route-rule-row">
                            <span style={{ fontWeight: 600 }}>{label}</span>
                            <div style={{ display: 'flex', gap: 3 }}>
                              {(['loot_box', 'inventory', 'bank'] as LootRouteMode[]).map((m) => (
                                <button
                                  key={m}
                                  type="button"
                                  className={`btn btn-sm ${curMode === m ? (m === 'bank' ? 'btn-violet' : m === 'inventory' ? 'btn-emerald' : 'btn-gold') : ''}`}
                                  style={{ fontSize: 10.5, padding: '2px 6px' }}
                                  onClick={() => setLootCategoryRouting(true, cat, m)}
                                >
                                  {m === 'loot_box' ? 'Box' : m === 'inventory' ? 'Inv' : autoLvl < 2 ? '🔒Bank' : 'Bank'}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
            {lootEntries.length > 0 && (
              <div className="loot-box-grid">
                {lootEntries.map(([id, qty]) => {
                  const it = ITEMS[id];
                  if (!it) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`loot-chip rarity-${it.rarity} ${it.isPinnacle ? 'pinnacle-frame' : it.isEternal ? 'eternal-frame' : it.isShiny ? 'shiny-frame' : ''}`}
                      onClick={() => lootItemFromBox(id)}
                      title={`Click to loot ${it.name}`}
                    >
                      <Sprite spriteKey={it.spriteKey} filter={it.spriteFilter} size={28} />
                      <span style={{ fontWeight: 700, color: it.isPinnacle ? '#ff9de8' : it.isEternal ? '#7cf6ff' : `var(--rarity-${it.rarity})`, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {it.isEternal && !it.isPinnacle ? <span className="eternal-corner-badge">∞</span> : it.isPinnacle ? '❖ ' : it.isShiny ? '✨ ' : it.uniqueDropFrom ? '★ ' : ''}
                        <span>{it.name}</span>
                      </span>
                      <span className="tabular" style={{ color: 'var(--gold-bright)', fontWeight: 800 }}>
                        ×{formatNumber(qty)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {tab === 'zones' && (
        <div>
          <div className="tabs-row">
            {COMBAT_ZONES.map((z) => {
              const zoneLocked = Boolean(z.rebirthReq && state.rebirthCount < z.rebirthReq);
              return (
                <button
                  key={z.id}
                  type="button"
                  className={`btn btn-sm ${selectedZoneId === z.id ? 'btn-gold' : ''}`}
                  style={{ opacity: zoneLocked ? 0.65 : 1 }}
                  onClick={() => {
                    setSelectedZoneId(z.id);
                    updateSettings({ lastCombatZoneId: z.id });
                  }}
                >
                  {zoneLocked ? '🔒 ' : ''}{z.name} (Lv {z.recommendedLevel}{z.rebirthReq ? ` · R${z.rebirthReq}+` : ''})
                </button>
              );
            })}
          </div>
          {(() => {
            const zone = COMBAT_ZONES.find((z) => z.id === selectedZoneId) ?? COMBAT_ZONES[0];
            const zoneZb = ZONE_BOSSES_BY_ZONE_ID[zone.id];
            const zbProgress = getZoneBossUnlockProgress(state, zone.id);
            const showZbMissingBadges = Boolean(zoneZb && !zbProgress.allDefeated);
            return (
              <div>
                {zone.hazardLabel && (
                  <div style={{ marginBottom: 10, padding: '8px 12px', borderRadius: 8, background: 'rgba(207,68,85,0.14)', border: '1px solid rgba(207,68,85,0.4)', fontSize: 13, color: '#f5a5ae' }}>
                    <Shield size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    Zone Hazard: <strong>{zone.hazardLabel}</strong> · Your Hazard Resist: <strong>{mods.hazardResist}%</strong>
                  </div>
                )}
                <div className="grid-actions">
                  {zone.monsterIds.map((mid) => {
                    const m = MONSTERS[mid];
                    if (!m) return null;
                    const sInfo = calculateCombatSafety(state, m, mods);
                    const est = estimateCombatSuccess(state, m, false, mods);
                    const locked = Boolean((zone.rebirthReq && state.rebirthCount < zone.rebirthReq) || (m.slayerReq && state.skills.slayer.level < m.slayerReq));
                    const uniqDrop = m.drops.map((d) => ITEMS[d.itemId]).find((it) => it?.uniqueDropFrom);
                    const uniqFound = uniqDrop ? state.discoveredItems.includes(uniqDrop.id) : false;
                    const isFocused = focusedCombatTarget?.mode === 'zone' && focusedCombatTarget.monsterId === mid;
                    return (
                      <div
                        key={mid}
                        data-monster-id={mid}
                        className={`card ${c?.monsterId === mid ? 'active-card' : ''} ${isFocused ? 'combat-focus-card' : ''}`}
                        style={{ opacity: locked ? 0.58 : 1 }}
                      >
                        {isFocused && (
                          <div style={{ fontSize: 10.5, fontWeight: 800, color: '#ffe484', marginBottom: 4 }}>
                            ★ Targeted Drop Source
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <Sprite spriteKey={m.spriteKey} filter={m.spriteFilter} size={58} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: 13.5 }}>{m.name}</div>
                            <div style={{ fontSize: 13, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
                              Lv {m.combatLevel} · {formatCombatStyleLabel(m.style)} · {formatNumber(getEffectiveMonsterMaxHp(m, state))} HP
                            </div>
                            <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                              <Tooltip
                                title={`Danger Rating: ${sInfo.status} (${est.label})`}
                                accent={est.color}
                                lines={[
                                  sInfo.safetyReason,
                                  `Normal Max: ${sInfo.normalMaxHitAfterDr} · Worst Crit/Spec: ${sInfo.enemyMaxHitAfterDr}`,
                                  `Auto-Heal Trigger: ${sInfo.autoEatThresholdHp} HP${sInfo.autoEatSafeCeilingHp > 0 ? ` (Buffer: ${sInfo.autoEatSafeCeilingHp} HP)` : ''}`,
                                ]}
                              >
                                <span
                                  className="badge"
                                  style={{ fontSize: 11, color: est.color, background: est.bg, borderColor: est.color, cursor: 'help' }}
                                >
                                  {est.label}
                                </span>
                              </Tooltip>
                              <span className="badge tabular" style={{ fontSize: 11, color: '#f2cc76' }} title={`Est. ${sInfo.playerDps} DPS`}>
                                ~{sInfo.estKillTimeSec}s
                              </span>
                              <span
                                className="badge tabular"
                                style={{ fontSize: 11, color: '#ff9eb5' }}
                                title={`Enemy accuracy vs your evasion (${sInfo.enemyHitChancePct}% hit) & ${sInfo.enemyCritMult}× critical strikes (${sInfo.enemyCritChancePct}% crit)`}
                              >
                                Hit {sInfo.enemyHitChancePct}% · Crit {sInfo.enemyCritChancePct}%
                              </span>
                              <span className="badge tabular" style={{ fontSize: 11 }}>
                                Kills: {state.monsterKills[mid] ?? 0}
                              </span>
                              {showZbMissingBadges && (state.monsterKills[mid] ?? 0) === 0 && (
                                <span
                                  className="badge"
                                  style={{
                                    fontSize: 10.5,
                                    color: '#f6d37f',
                                    background: 'rgba(212,168,79,0.14)',
                                    borderColor: 'rgba(212,168,79,0.45)',
                                  }}
                                  title={`Defeat at least 1 ${m.name} to help unlock ${zoneZb!.name}.`}
                                >
                                  👑 Boss Req
                                </span>
                              )}
                              {(() => {
                                const b = getBestiaryBonuses(state, mid, false);
                                return b.tier > 0 ? (
                                  <Tooltip
                                    title={`${m.name} · Bestiary ${b.tier}/3`}
                                    accent="var(--gold-bright)"
                                    lines={[
                                      `Kills: ${formatNumber(b.kills)}${b.nextTarget ? ` / ${formatNumber(b.nextTarget)}` : ' (MAX)'}`,
                                      b.summaryLabel,
                                      `“${getMonsterBestiaryLore(mid, m.zoneId, false)}”`,
                                    ]}
                                  >
                                    <span className="badge badge-gold" style={{ fontSize: 11, cursor: 'help' }}>
                                      ★ {b.tier === 3 ? 'III' : b.tier === 2 ? 'II' : 'I'}
                                    </span>
                                  </Tooltip>
                                ) : null;
                              })()}
                            </div>
                          </div>
                        </div>

                        {uniqDrop && (
                          <div
                            style={{
                              marginTop: 8,
                              padding: '4px 8px',
                              borderRadius: 6,
                              background: 'rgba(232,165,63,0.1)',
                              border: '1px solid rgba(232,165,63,0.35)',
                              fontSize: 12,
                              color: '#f6d37f',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 6,
                            }}
                          >
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              ★ {uniqDrop.name}
                            </span>
                            {uniqFound && <span style={{ color: '#5ce09d', flexShrink: 0 }}>✓</span>}
                          </div>
                        )}

                        <div style={{ display: 'flex', gap: 6, marginTop: 9 }}>
                          <button
                            type="button"
                            className="btn btn-gold btn-sm"
                            style={{ flex: 1 }}
                            disabled={locked}
                            onClick={() => startZoneCombat(zone.id, mid)}
                          >
                            {zone.rebirthReq && state.rebirthCount < zone.rebirthReq
                              ? `Requires R${zone.rebirthReq}+`
                              : locked
                                ? `Bounty Lv ${m.slayerReq}`
                                : 'Fight'}
                          </button>
                          <button type="button" className="btn btn-sm" onClick={() => setDropModalMonster(m)}>
                            <Gift size={12} /> Drops
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {(() => {
                  const zb = ZONE_BOSSES_BY_ZONE_ID[zone.id];
                  if (!zb) return null;
                  const unlocked = zbProgress.allDefeated && (!zone.rebirthReq || state.rebirthCount >= zone.rebirthReq) && (!zone.slayerReq || state.skills.slayer.level >= zone.slayerReq);
                  const mastered = Boolean(state.defeatedZoneBossIds?.includes(zb.id));
                  const pct = Math.min(100, Math.round((zbProgress.defeatedCount / Math.max(1, zbProgress.totalCount)) * 100));
                  const zbRisk = estimateCombatSuccess(state, zb, true, mods);
                  const uniqueDrop = zb.drops.map((d) => ITEMS[d.itemId]).find((it) => it?.uniqueDropFrom);
                  const isActiveZb = state.activeCombat?.mode === 'zone' && state.activeCombat.monsterId === zb.id;
                  return (
                    <div
                      className="panel"
                      style={{
                        marginTop: 14,
                        borderColor: mastered ? 'rgba(92,224,157,0.65)' : unlocked ? 'rgba(242,204,118,0.75)' : 'rgba(155,165,184,0.35)',
                        background: mastered
                          ? 'linear-gradient(135deg, rgba(52,194,125,0.10), rgba(20,24,34,0.85))'
                          : unlocked
                            ? 'linear-gradient(135deg, rgba(212,168,79,0.14), rgba(145,42,58,0.12))'
                            : 'rgba(18,21,30,0.78)',
                        display: 'flex',
                        gap: 14,
                        alignItems: 'center',
                        flexWrap: 'wrap',
                      }}
                    >
                      <Sprite
                        spriteKey={zb.spriteKey}
                        size={96}
                        style={{ filter: unlocked ? undefined : 'grayscale(0.75) brightness(0.7)' }}
                      />
                      <div style={{ flex: '1 1 260px', minWidth: 220, display: 'flex', flexDirection: 'column', gap: 5 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span className="badge badge-gold" style={{ fontSize: 10.5 }}>👑 ZONE BOSS</span>
                          <strong style={{ fontSize: 15.5, color: mastered ? '#7ef0b5' : '#f6d37f' }}>
                            {zb.name}
                          </strong>
                          <span className="badge tabular" style={{ fontSize: 10.5 }}>Lv {zb.combatLevel} · {formatCombatStyleLabel(zb.style).toUpperCase()}</span>
                          {mastered && <span className="badge badge-safe" style={{ fontSize: 10.5 }}>✓ Mastered</span>}
                          <span className="badge" style={{ fontSize: 10.5, color: zbRisk.color, background: zbRisk.bg, borderColor: zbRisk.color }}>{zbRisk.label}</span>
                        </div>
                        <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)', display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                          <span>HP: <strong style={{ color: '#f28b97' }}>{formatNumber(getEffectiveMonsterMaxHp(zb, state))}</strong></span>
                          <span>Max Hit: <strong style={{ color: '#f5b85c' }}>{zb.maxHit}</strong></span>
                          <span>XP: <strong style={{ color: '#8cc9f5' }}>{formatNumber(zb.xpReward)}</strong></span>
                          {uniqueDrop && (
                            <span>Unique: <strong style={{ color: '#f6d37f' }}>★ {uniqueDrop.name}</strong></span>
                          )}
                        </div>
                        <div style={{ fontSize: 11.5, color: mastered ? '#7ef0b5' : 'var(--gold-bright)' }}>
                          First-Clear Permanent Mastery: <strong>{zb.zoneMasteryLabel}</strong>
                        </div>
                        {!zbProgress.allDefeated && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxWidth: 520 }}>
                            <div className="tabular" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              Defeat every monster in {zone.name}: <strong style={{ color: 'var(--gold-bright)' }}>{zbProgress.defeatedCount} / {zbProgress.totalCount}</strong>
                            </div>
                            <div className="bar-track" style={{ height: 6 }}>
                              <div className="bar-fill" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #d4a84f, #f2cc76)' }} />
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 2 }}>
                              {zbProgress.missingIds.map((mid) => {
                                const mm = MONSTERS[mid];
                                if (!mm) return null;
                                return (
                                  <button
                                    key={mid}
                                    type="button"
                                    className="badge"
                                    onClick={() => startZoneCombat(zone.id, mid)}
                                    title={`Fight ${mm.name} to check off this Zone Boss requirement`}
                                    style={{
                                      fontSize: 10,
                                      padding: '2px 7px',
                                      cursor: 'pointer',
                                      color: '#f6d37f',
                                      background: 'rgba(212,168,79,0.12)',
                                      borderColor: 'rgba(212,168,79,0.4)',
                                    }}
                                  >
                                    ○ {mm.name}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className={`btn ${isActiveZb ? 'btn-crimson' : 'btn-gold'}`}
                          disabled={!unlocked}
                          onClick={() => startZoneCombat(zone.id, zb.id)}
                          title={
                            !unlocked
                              ? `Defeat all ${zbProgress.totalCount} monster types in ${zone.name} (${zbProgress.missingIds.length} remaining) to unlock.`
                              : `Challenge ${zb.name}`
                          }
                        >
                          <Swords size={13} />{' '}
                          {isActiveZb
                            ? 'Fighting...'
                            : !unlocked
                              ? `Locked (${zbProgress.defeatedCount}/${zbProgress.totalCount})`
                              : mastered
                                ? 'Refight Zone Boss'
                                : 'Challenge Zone Boss'}
                        </button>
                        <button type="button" className="btn" onClick={() => setDropModalMonster(zb)}>
                          <Gift size={13} /> Drops
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            );
          })()}
        </div>
      )}

      {tab === 'dungeons' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            className="panel"
            style={{
              padding: '10px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              borderColor: 'rgba(196,164,250,0.42)',
            }}
          >
            <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
              <strong style={{ color: '#e9d5ff' }}>✦ Run Boons (Every 10 Floors):</strong>{' '}
              Guardian clears offer <strong>1 of 3</strong> run-only buffs above the arena. Combat never pauses — auto-picks your focus after 10s &amp; offline.
            </div>
            <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>AFK Auto-Pick Focus:</span>
              {(['offense', 'defense', 'loot'] as const).map((f) => {
                const active = (state.settings.dungeonBoonFocus ?? 'offense') === f;
                const fMeta = DUNGEON_BOON_FOCUS_META[f];
                return (
                  <button
                    key={f}
                    type="button"
                    className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                    title={fMeta.desc}
                    onClick={() => updateSettings({ dungeonBoonFocus: f })}
                  >
                    {fMeta.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="grid-3">
          {DUNGEONS.map((dg) => {
            const cp = state.dungeonCheckpoints[dg.id] ?? 1;
            const best = state.dungeonBestFloors[dg.id] ?? 0;
            const autoExit = state.dungeonAutoExit[dg.id] ?? 0;
            const hc = Boolean(state.dungeonHardcoreRepeat[dg.id]);
            const dgLocked = Boolean(dg.rebirthReq && state.rebirthCount < dg.rebirthReq);
            return (
              <div key={dg.id} className="card" style={{ opacity: dgLocked ? 0.65 : 1 }}>
                <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--gold-bright)' }}>
                  {dgLocked ? '🔒 ' : ''}{dg.name}{dg.rebirthReq ? ` (R${dg.rebirthReq}+)` : ''}
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '4px 0 10px' }}>{dg.description}</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  <span className="badge badge-gold tabular">Best: F{best}</span>
                  <span className="badge badge-violet tabular">Checkpoint: F{cp}</span>
                  <span className="badge badge-safe tabular">Cycles {dg.monsterPool.length} foes · Repeatable</span>
                  <span className="badge tabular">Rec. Lv {dg.baseRecommendedLevel}+</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: 13 }}>
                  <span>Auto-Exit Floor:</span>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    value={autoExit}
                    onChange={(e) => setDungeonAutoExit(dg.id, Number(e.target.value))}
                    style={{ width: 64, background: 'var(--bg-deep)', border: '1px solid var(--border-subtle)', borderRadius: 5, padding: '3px 6px' }}
                  />
                  <Tooltip
                    title="Auto-Retry on KO"
                    lines={[
                      'OFF: Stops dungeon & retreats safely if you get knocked out.',
                      'ON: Automatically restarts from your last saved Checkpoint floor (F1, F11, F21...) and keeps farming.',
                    ]}
                  >
                    <button type="button" className={`btn btn-sm ${hc ? 'btn-crimson' : ''}`} onClick={() => toggleDungeonHardcore(dg.id)}>
                      Auto-Retry on KO: {hc ? 'ON' : 'OFF'}
                    </button>
                  </Tooltip>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-sm" style={{ flex: 1 }} disabled={dgLocked} onClick={() => startDungeon(dg.id, 1)}>
                    {dgLocked ? `Requires R${dg.rebirthReq}+` : 'Start F1'}
                  </button>
                  <button type="button" className="btn btn-sm btn-gold" style={{ flex: 1 }} disabled={dgLocked} onClick={() => startDungeon(dg.id, cp)}>
                    {dgLocked ? 'Locked' : `Enter F${cp}`}
                  </button>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {tab === 'bosses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Boss Rush Gauntlet Panel */}
          <div className="panel" style={{ borderColor: 'rgba(255,140,198,0.45)', background: 'linear-gradient(135deg, rgba(255,140,198,0.08), rgba(242,204,118,0.06))' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 15.5, color: '#ff8cc6', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Swords size={16} /> Boss Rush Gauntlet
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
                  Fight World Bosses back-to-back on a single equipped food run for escalating <strong>👑 Sovereign Seals</strong>, PB timers &amp; milestone rewards!
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(['zone_gauntlet', 'standard', 'apex'] as const).map((tk) => {
                  const td = BOSS_RUSH_TIERS[tk];
                  const tLocked = state.rebirthCount < td.rebirthReq;
                  return (
                    <button
                      key={tk}
                      type="button"
                      className={`btn btn-sm ${bossRushTier === tk ? 'btn-gold' : ''}`}
                      onClick={() => setBossRushTier(tk)}
                    >
                      {tLocked ? '🔒 ' : ''}{td.name} ({td.bossIds.length})
                    </button>
                  );
                })}
              </div>
            </div>

            {(() => {
              const td = BOSS_RUSH_TIERS[bossRushTier];
              const locked = state.rebirthCount < td.rebirthReq;
              const foodCount = state.equippedFoodId ? ownedQtyOf(state.equippedFoodId) : 0;
              const totalSeals = td.waveSeals.reduce((a, b) => a + b, 0) + td.clearBonusSeals;
              const pbMs =
                bossRushTier === 'zone_gauntlet'
                  ? state.personalRecords?.bossRushZoneBestMs
                  : bossRushTier === 'standard'
                    ? state.personalRecords?.bossRushStandardBestMs
                    : state.personalRecords?.bossRushApexBestMs;
              const isHc = state.gameMode === 'hardcore' && !state.hardcoreFallen;
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="badge badge-gold tabular">Total Payout: {totalSeals} Sovereign Seals</span>
                    <span className="badge tabular">PB Time: {pbMs ? formatDuration(pbMs) : '—'}</span>
                    <span className="badge badge-violet tabular">Best WB Wave: {state.personalRecords?.bossRushBestWave ?? 0}/12</span>
                    <span className="badge tabular">Carried Food: {foodCount}× {state.equippedFoodId ? (ITEMS[state.equippedFoodId]?.name ?? 'Food') : 'None'}</span>
                    <span className="badge badge-safe">
                      {bossRushTier === 'zone_gauntlet' ? 'Unlocks: Warden Crest Frame & Title' : 'Unlocks: Sovereign Stopwatch Frame'}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 6 }}>
                    {BOSS_RUSH_MILESTONES.map((ms) => {
                      const claimed = Boolean(state.bossRushMilestonesClaimed?.includes(ms.wave));
                      return (
                        <div key={ms.wave} className="card" style={{ padding: '6px 9px', borderColor: claimed ? 'rgba(94,240,162,0.45)' : undefined }}>
                          <div style={{ fontSize: 11.5, fontWeight: 800, color: claimed ? 'var(--emerald)' : 'var(--gold-bright)' }}>
                            {claimed ? '✓ ' : ''}Wave {ms.wave}: {ms.title}
                          </div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-dim)' }}>{ms.rewardLabel}</div>
                        </div>
                      );
                    })}
                  </div>
                  {hcConfirmTier === bossRushTier ? (
                    <div className="card" style={{ borderColor: 'rgba(240,106,106,0.7)', background: 'rgba(240,106,106,0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ fontSize: 12.5, color: '#ffb3bd' }}>
                        <strong>⚠ Hardcore Warning:</strong> Falling during Boss Rush will permanently convert your hero to <em>Fallen Hardcore</em>! Are you sure?
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-sm btn-crimson" onClick={() => { setHcConfirmTier(null); startBossRush(bossRushTier); }}>
                          Yes, Enter Gauntlet
                        </button>
                        <button type="button" className="btn btn-sm" onClick={() => setHcConfirmTier(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <button
                        type="button"
                        className="btn btn-gold"
                        disabled={locked}
                        onClick={() => {
                          if (isHc) setHcConfirmTier(bossRushTier);
                          else startBossRush(bossRushTier);
                        }}
                      >
                        {locked ? `Requires Rebirth ${td.rebirthReq}` : `Start ${td.name} (${td.bossIds.length} Bosses)`}
                      </button>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Weekly Modifier Arena — Tower of Trials (Compact, Non-Lethal) */}
          {(() => {
            const { trial, weekKey, resetsInMs } = getActiveWeeklyTrial(Date.now());
            const prog = state.weeklyTrial?.weekKey === weekKey ? state.weeklyTrial : null;
            const claimedSet = new Set(prog?.claimedTiers ?? []);
            const goldPb = state.personalRecords?.weeklyTrialBestMs;
            return (
              <div className="panel" style={{ borderColor: `${trial.accentColor}66`, background: `linear-gradient(135deg, ${trial.accentColor}12, rgba(20,24,38,0.4))` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 15, color: trial.accentColor, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>{trial.icon}</span> Tower of Trials — {trial.name}
                      <span className="badge badge-safe" style={{ fontSize: 10.5 }}>Non-Lethal</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
                      <strong>{trial.subtitle}</strong> · {trial.description}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="badge tabular" style={{ fontSize: 11 }}>Resets in {formatDuration(resetsInMs)}</span>
                    <span className="badge badge-gold tabular" style={{ fontSize: 11 }}>Gold PB: {goldPb ? formatDuration(goldPb) : '—'}</span>
                    <button type="button" className="btn btn-gold btn-sm" onClick={startWeeklyTrial}>
                      <Swords size={13} /> Enter Weekly Trial (3 Waves)
                    </button>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 6 }}>
                  {WEEKLY_TRIAL_REWARDS.map((rw) => {
                    const claimed = claimedSet.has(rw.tier);
                    return (
                      <div key={rw.tier} className="card" style={{ padding: '6px 9px', borderColor: claimed ? 'rgba(94,240,162,0.5)' : undefined }}>
                        <div style={{ fontSize: 11.5, fontWeight: 800, color: claimed ? 'var(--emerald)' : 'var(--gold-bright)' }}>
                          {claimed ? '✓ ' : ''}{rw.label} (Lv {rw.combatLevel})
                        </div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-dim)' }}>{rw.summary}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          <div className="grid-3">
          {WORLD_BOSSES.map((wb) => {
            const mon = MONSTERS[wb.monsterId];
            const locked = Boolean(wb.rebirthReq && state.rebirthCount < wb.rebirthReq);
            const kills = state.bossKills[wb.id] ?? 0;
            const bossSafety = calculateCombatSafety(state, mon, mods);
            const bossEst = estimateCombatSuccess(state, mon, true, mods);
            const uniqDrop = mon.drops.map((d) => ITEMS[d.itemId]).find((it) => it?.uniqueDropFrom);
            const uniqFound = uniqDrop ? state.discoveredItems.includes(uniqDrop.id) : false;
            const bossPet = PETS.find((p) => p.sourceBossId === wb.monsterId);
            const bossPetOwned = bossPet ? state.ownedPets.includes(bossPet.id) : false;
            const bossPetDry = bossPet ? state.petDryCounts?.[bossPet.id] ?? 0 : 0;
            const bossPetEff = bossPet ? getEffectivePetChance(bossPet.dropChance, mods.petChanceMult, bossPetDry, true) : null;
            const isBossFocused = focusedCombatTarget?.mode === 'boss' && focusedCombatTarget.bossId === wb.id;
            return (
              <div key={wb.id} data-boss-id={wb.id} className={`card rarity-mythic ${isBossFocused ? 'combat-focus-card' : ''}`}>
                {isBossFocused && (
                  <div style={{ fontSize: 10.5, fontWeight: 800, color: '#ffe484', marginBottom: 4 }}>
                    ★ Targeted Drop Source
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Sprite spriteKey={mon.spriteKey} filter={mon.spriteFilter} size={80} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: '#ff8da8' }}>{wb.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--gold)', fontStyle: 'italic' }}>{wb.title}</div>
                    <div style={{ display: 'flex', gap: 5, marginTop: 6, flexWrap: 'wrap' }}>
                      <Tooltip
                        title={`Danger Rating: ${bossSafety.status} (${bossEst.label})`}
                        accent={bossEst.color}
                        lines={[
                          bossSafety.safetyReason,
                          `Normal Max: ${bossSafety.normalMaxHitAfterDr} · Worst Crit/Spec: ${bossSafety.enemyMaxHitAfterDr}`,
                          `Auto-Heal Trigger: ${bossSafety.autoEatThresholdHp} HP${bossSafety.autoEatSafeCeilingHp > 0 ? ` (Buffer: ${bossSafety.autoEatSafeCeilingHp} HP)` : ''}`,
                        ]}
                      >
                        <span
                          className="badge"
                          style={{ fontSize: 11, color: bossEst.color, background: bossEst.bg, borderColor: bossEst.color, cursor: 'help' }}
                        >
                          {bossEst.label}
                        </span>
                      </Tooltip>
                      <span className="badge badge-lethal tabular">HP {formatNumber(getEffectiveMonsterMaxHp(mon, state))}</span>
                      <span className="badge badge-gold tabular">Kills: {kills}</span>
                      <span className="badge tabular" style={{ color: '#f2cc76' }} title={`Est. ${bossSafety.playerDps} DPS`}>~{bossSafety.estKillTimeSec}s</span>
                      <span
                        className="badge tabular"
                        style={{ color: '#ff9eb5' }}
                        title={`Enemy hit chance ${bossSafety.enemyHitChancePct}% & ${bossSafety.enemyCritMult}× critical strike chance (${bossSafety.enemyCritChancePct}%)`}
                      >
                        Hit {bossSafety.enemyHitChancePct}% · Crit {bossSafety.enemyCritChancePct}%
                      </span>
                    </div>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '10px 0 8px' }}>{wb.description}</p>
                {uniqDrop ? (
                  <div className="unique-banner" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span style={{ color: uniqDrop.isPinnacle ? '#ff9de8' : undefined }}>
                      {uniqDrop.isPinnacle ? '❖ ' : '★ '}{uniqDrop.name}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {uniqDrop.isPinnacle && <span className="badge-pinnacle" style={{ fontSize: 10 }}>PINNACLE &lt;1%</span>}
                      {uniqFound && <span style={{ color: '#5ce09d' }}>Collected ✓</span>}
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      padding: '4px 8px',
                      borderRadius: 7,
                      marginBottom: 8,
                      color: '#f2cc76',
                      background: 'rgba(212,168,79,0.1)',
                      border: '1px solid rgba(212,168,79,0.42)',
                      fontWeight: 700,
                    }}
                  >
                    <span>⚔ Mythic Set Boss</span>
                    <span style={{ fontSize: 11, color: 'var(--text-dim)', fontWeight: 500 }}>Drops Mythic 4-pc Armor Set</span>
                  </div>
                )}
                {bossPet && bossPetEff && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      padding: '4px 8px',
                      borderRadius: 7,
                      marginBottom: 8,
                      background: bossPetOwned ? 'rgba(92,224,157,0.1)' : 'rgba(196,164,250,0.08)',
                      border: `1px solid ${bossPetOwned ? 'rgba(92,224,157,0.38)' : 'rgba(196,164,250,0.3)'}`,
                    }}
                  >
                    <span style={{ color: bossPetOwned ? '#5ce09d' : '#d6baff', fontWeight: 600 }}>
                      🐾 {bossPet.name}
                    </span>
                    <span className="tabular" style={{ color: bossPetOwned ? '#5ce09d' : 'var(--text-dim)', fontSize: 11.5 }}>
                      {bossPetOwned
                        ? 'Owned ✓'
                        : `${(bossPetEff.finalChance * 100).toFixed(2)}%`}
                    </span>
                  </div>
                )}
                {(() => {
                  const bossTrophy = BOSS_TROPHY_BY_BOSS_ID[wb.id];
                  if (!bossTrophy) return null;
                  const trophyUnlocked = isBossCosmeticUnlocked(state, bossTrophy);
                  return (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 12,
                        padding: '4px 8px',
                        borderRadius: 7,
                        marginBottom: 8,
                        background: trophyUnlocked ? 'rgba(242,204,118,0.1)' : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${trophyUnlocked ? 'rgba(242,204,118,0.45)' : 'rgba(255,255,255,0.12)'}`,
                      }}
                    >
                      <span style={{ color: trophyUnlocked ? 'var(--gold-bright)' : 'var(--text-dim)', fontWeight: 600 }}>
                        🏆 {bossTrophy.kindLabel}: {bossTrophy.label}
                      </span>
                      {trophyUnlocked ? (
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ padding: '1px 7px', fontSize: 10.5, color: '#5ce09d', borderColor: 'rgba(92,224,157,0.45)' }}
                          onClick={() => setShowCharacterEditor(true)}
                        >
                          Unlocked ✓
                        </button>
                      ) : (
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>1st Kill Unlock</span>
                      )}
                    </div>
                  );
                })()}
                <div style={{ fontSize: 13, color: '#c4a4fa', marginBottom: 10 }}>
                  <Flame size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Phase 2 Enrage at 50% HP · Special: {mon.special?.name}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-crimson"
                    style={{ flex: 1 }}
                    disabled={locked}
                    onClick={() => startWorldBoss(wb.id)}
                  >
                    {locked ? `Requires Rebirth ${wb.rebirthReq}` : 'Challenge'}
                  </button>
                  <button type="button" className="btn" onClick={() => setDropModalMonster(mon)}>
                    <Gift size={13} /> Drops
                  </button>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {tab === 'slayer' && (() => {
        const activeWt = getWorldTierDef(state.worldTier, state.rebirthCount);
        const sovSeals = state.sovereignSeals ?? 0;
        const sovAttuneUnlocked = (state.sovereignUpgrades?.sovAttune ?? 0) >= 1;
        return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="grid-2">
          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 6, flexWrap: 'wrap' }}>
              <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>Bounty Contracts</h3>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                <Tooltip
                  title="Bounty Contract Streak"
                  accent="#f2cc76"
                  lines={[
                    'Earn +10% bonus Bounty Marks per consecutive completed contract (capped at +50% at 5+ streak).',
                    'Resets to 0 on Rebirth.',
                  ]}
                >
                  <span className="badge badge-safe tabular" style={{ fontSize: 11.5, cursor: 'help' }}>
                    🔥 Streak: {state.bountyStreak ?? 0} (+{getBountyStreakBonusPct(state.bountyStreak)}% BM)
                  </span>
                </Tooltip>
                <span className="badge badge-gold tabular">{formatNumber(state.slayerCoins)} Marks</span>
              </div>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-dim)', marginBottom: 10 }}>
              Every matching kill grants Bounties XP. Higher Bounties Lv unlocks stronger Combat Zones (Lv 25 / 50 / 70 / 85 / 92 / 96). Boss Contracts award <strong>👑 Sovereign Seals</strong> scaled by boss difficulty (2–10 base + World Tier + Writ). One active contract at a time across all tiers — complete it or use Paid Reroll to switch target or tier.
            </div>
            {state.slayerTask ? (
              <div className="card active-card" style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Sprite spriteKey={MONSTERS[state.slayerTask.monsterId]?.spriteKey ?? 'skill_slayer'} filter={MONSTERS[state.slayerTask.monsterId]?.spriteFilter} size={52} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>
                      {state.slayerTask.isBossContract ? '👑 ' : ''}Hunt {MONSTERS[state.slayerTask.monsterId]?.name}
                    </div>
                    <div className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                      Progress: {state.slayerTask.progress} / {state.slayerTask.required} · Reward:{' '}
                      {state.slayerTask.isBossContract ? (
                        <strong style={{ color: '#ffd966' }}>
                          👑 {(state.slayerTask.rewardSeals ?? 3) + activeWt.bonusSeals + (state.sovereignUpgrades?.sovSealTithe ?? 0)} Sovereign Seals + Chest
                        </strong>
                      ) : (
                        `${state.slayerTask.rewardCoins} Marks`
                      )}
                    </div>
                    <div className="bar-track" style={{ marginTop: 6 }}>
                      <div className="bar-fill" style={{ width: `${(state.slayerTask.progress / state.slayerTask.required) * 100}%`, background: '#a64d79' }} />
                    </div>
                    {(() => {
                      const targetMon = MONSTERS[state.slayerTask!.monsterId];
                      if (!targetMon) return null;
                      const uniqDrops = targetMon.drops.map((d) => ITEMS[d.itemId]).filter((it): it is ItemDef => Boolean(it && (it.uniqueDropFrom || it.isPinnacle)));
                      if (uniqDrops.length === 0) return null;
                      const foundCount = uniqDrops.filter((u) => state.discoveredItems.includes(u.id)).length;
                      return (
                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                          {foundCount === uniqDrops.length ? (
                            <span className="badge badge-safe" style={{ fontSize: 11 }}>
                              ★ Unique Found ✓ ({foundCount}/{uniqDrops.length})
                            </span>
                          ) : (
                            <span className="badge badge-gold" style={{ fontSize: 11 }}>
                              ★ Unique Not Found ({foundCount}/{uniqDrops.length}): {uniqDrops.map((u) => `${u.isPinnacle ? '❖' : '★'} ${u.name}`).join(', ')}
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-gold"
                    onClick={() => {
                      if (state.slayerTask?.isBossContract && state.slayerTask.bossId) {
                        startWorldBoss(state.slayerTask.bossId);
                        return;
                      }
                      const m = MONSTERS[state.slayerTask!.monsterId];
                      if (m) startZoneCombat(m.zoneId, m.id);
                    }}
                  >
                    Jump to Target
                  </button>
                  {(() => {
                    const effectiveTier = (rerollTier && SLAYER_TIERS.some((t) => t.id === rerollTier && state.metaCombatLevel >= t.combatLevelReq)
                      ? rerollTier
                      : state.slayerTask!.tier) as SlayerTierDef['id'];
                    const rerollCost = getSlayerRerollCost(
                      effectiveTier === 'boss' || state.slayerTask!.tier === 'boss' ? 'boss' : effectiveTier,
                    );
                    return (
                      <>
                        <select
                          className="sort-select"
                          style={{ width: 'auto', fontSize: 12, padding: '3px 8px' }}
                          value={effectiveTier}
                          onChange={(e) => setRerollTier(e.target.value as SlayerTierDef['id'])}
                          aria-label="Target tier for paid reroll"
                        >
                          {SLAYER_TIERS.map((t) => (
                            <option key={t.id} value={t.id} disabled={state.metaCombatLevel < t.combatLevelReq}>
                              {t.id === 'boss' ? '👑 ' : ''}{t.name} (Cb {t.combatLevelReq}+)
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={state.slayerCoins < rerollCost}
                          onClick={() => {
                            rerollSlayerTask(effectiveTier);
                            setRerollTier('');
                          }}
                          title={`Spend ${rerollCost} Bounty Marks to reroll to a new target in the selected tier. One active contract is enforced across all tiers.`}
                        >
                          {effectiveTier !== state.slayerTask!.tier ? `Switch & Reroll (${rerollCost} BM)` : `Reroll (${rerollCost} BM)`}
                        </button>
                      </>
                    );
                  })()}
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>Select a task tier to begin earning Bounty Marks, 👑 Sovereign Seals &amp; XP.</p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {SLAYER_TIERS.map((t) => {
                const hasActive = Boolean(state.slayerTask && state.slayerTask.progress < state.slayerTask.required);
                const isActive = state.slayerTask?.tier === t.id;
                const baseTip = t.id === 'boss'
                  ? 'Boss Contract: slay 2–4 World Bosses for 👑 Sovereign Seals (2–10 base, scaled by boss tier) + bonus Chest!'
                  : undefined;
                const lockTip = hasActive && !isActive
                  ? 'Active contract locked — complete it or use Paid Reroll above to switch tiers.'
                  : hasActive && isActive
                    ? 'Current active contract tier.'
                    : undefined;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`btn btn-sm ${t.id === 'boss' ? 'btn-crimson' : isActive ? 'btn-gold' : ''}`}
                    style={isActive ? { boxShadow: '0 0 0 1px rgba(242,204,118,0.85)' } : undefined}
                    disabled={state.metaCombatLevel < t.combatLevelReq || hasActive}
                    onClick={() => takeSlayerTask(t.id)}
                    title={[baseTip, lockTip].filter(Boolean).join(' ') || undefined}
                  >
                    {t.id === 'boss' ? '👑 ' : ''}{t.name} (Cb {t.combatLevelReq}+)
                  </button>
                );
              })}
            </div>
            {(state.slayerUpgrades.autoSlayer ?? 0) >= 1 && (
              <button type="button" className={`btn btn-sm ${state.autoSlayerEnabled ? 'btn-emerald' : ''}`} onClick={toggleAutoSlayer}>
                Auto-Bounty: {state.autoSlayerEnabled ? 'ON' : 'OFF'}
              </button>
            )}
          </div>

          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>Bounty Shop ({SLAYER_SHOP.length})</h3>
              <span className="badge badge-gold tabular">{formatNumber(state.slayerCoins)} BM</span>
            </div>
            <div style={{ fontSize: 11.5, color: '#a8f0ff', background: 'rgba(124,246,255,0.08)', border: '1px solid rgba(124,246,255,0.28)', borderRadius: 6, padding: '5px 8px', marginBottom: 8 }}>
              <strong style={{ color: '#7cf6ff' }}>∞ Rebirth-Safe</strong> unlocks (Auto-Bounty, Tactical Loadout, Sanctified Altar, Bloodlust &amp; Special Mastery) survive Rebirth. Unspent Bounty Marks, Bounty Gear &amp; Combat Tomes reset each run.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 540, overflowY: 'auto', paddingRight: 4 }}>
              {SLAYER_SHOP.map((it) => {
                const bought = state.slayerUpgrades[it.id] ?? 0;
                const maxed = bought >= it.maxPurchases;
                const ironmanBlocked = state.gameMode === 'ironman' && Boolean(it.itemRewardId);
                const isMulti = it.maxPurchases > 1 && it.maxPurchases < 50;
                const isRepeatable = it.maxPurchases >= 50;
                const rebirthSafe = isSlayerShopItemRebirthSafe(it.id);
                return (
                  <div key={it.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, opacity: ironmanBlocked ? 0.65 : 1 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: 12.5 }}>{it.name}</span>
                        {rebirthSafe && (
                          <span className="badge" style={{ fontSize: 10, padding: '1px 5px', color: '#7cf6ff', borderColor: 'rgba(124,246,255,0.45)', background: 'rgba(124,246,255,0.08)' }}>
                            ∞ Rebirth-Safe
                          </span>
                        )}
                        {ironmanBlocked && (
                          <span className="badge" style={{ fontSize: 10, padding: '1px 5px', color: '#9fb4c8', borderColor: 'rgba(159,180,200,0.45)' }}>
                            🛡️ Ironman
                          </span>
                        )}
                        {isMulti && (
                          <span className={`badge tabular ${maxed ? 'badge-safe' : 'badge-violet'}`} style={{ fontSize: 11 }}>
                            {bought}/{it.maxPurchases}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 2 }}>{it.description}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexShrink: 0, alignItems: 'center' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-gold"
                        disabled={ironmanBlocked || maxed || state.slayerCoins < it.cost}
                        onClick={() => buySlayerItem(it.id, 1)}
                      >
                        {ironmanBlocked ? 'Locked' : maxed ? 'Maxed' : `${formatNumber(it.cost)} BM`}
                      </button>
                      {isRepeatable && !maxed && !ironmanBlocked && (
                        <>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{ padding: '4px 6px', fontSize: 11.5 }}
                            disabled={state.slayerCoins < it.cost * 5}
                            onClick={() => buySlayerItem(it.id, 5)}
                            title={`Buy ×5 (${formatNumber(it.cost * 5)} BM)`}
                          >
                            ×5
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            style={{ padding: '4px 6px', fontSize: 11.5 }}
                            disabled={state.slayerCoins < it.cost * 10}
                            onClick={() => buySlayerItem(it.id, 10)}
                            title={`Buy ×10 (${formatNumber(it.cost * 10)} BM)`}
                          >
                            ×10
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sovereign Vault (Boss Contract Currency: 👑 Sovereign Seals — Rebirth-Safe) */}
        <div className="panel" style={{ borderColor: 'rgba(255,217,102,0.4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
            <div>
              <h3 style={{ margin: 0, color: '#ffd966' }}>👑 Sovereign Vault (Rebirth-Safe)</h3>
              <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginTop: 2 }}>
                Earned exclusively from Boss Contracts &amp; Awakened World Bosses. World Tier {activeWt.roman} adds +{activeWt.bonusSeals} Seal{activeWt.bonusSeals === 1 ? '' : 's'} per contract.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              {(state.awakenedBossCharges ?? 0) > 0 && (
                <span className="badge badge-violet tabular">Awakened Bosses: {state.awakenedBossCharges}</span>
              )}
              {(state.emberbornLureCharges ?? 0) > 0 && (
                <span className="badge badge-safe tabular">Emberborn Lures: {state.emberbornLureCharges}</span>
              )}
              <span className="badge badge-gold tabular" style={{ fontSize: 13 }}>👑 {formatNumber(sovSeals)} Sovereign Seals</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12, padding: '8px 10px', borderRadius: 8, background: 'rgba(10,14,22,0.45)', border: '1px solid var(--border-subtle)' }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: '#ff9de8' }}>❖ Pinnacle Boss Attunement:</span>
            <select
              value={state.attunedBossId ?? ''}
              disabled={!sovAttuneUnlocked}
              onChange={(e) => setAttunedBoss(e.target.value || null)}
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 6, padding: '4px 8px', fontSize: 12.5 }}
            >
              <option value="">{sovAttuneUnlocked ? 'None (Choose Boss)' : '🔒 Buy Pinnacle Attunement Seal'}</option>
              {WORLD_BOSSES.map((wb) => (
                <option key={wb.id} value={wb.id}>{wb.name}</option>
              ))}
            </select>
            <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>
              {sovAttuneUnlocked
                ? 'Attuned boss gains +35% relative ❖ Pinnacle drop luck (still strictly <1% cap).'
                : 'Unlocks focused Pinnacle drop luck on one chosen World Boss.'}
            </span>
          </div>

          <div className="grid-3">
            {SOVEREIGN_SHOP.map((it) => {
              const bought = state.sovereignUpgrades?.[it.id] ?? 0;
              const maxed = it.maxPurchases < 50 && bought >= it.maxPurchases;
              return (
                <div key={it.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <strong style={{ fontSize: 13, color: '#ffd966' }}>{it.name}</strong>
                      {it.maxPurchases < 50 && (
                        <span className={`badge tabular ${maxed ? 'badge-safe' : 'badge-violet'}`} style={{ fontSize: 10.5 }}>
                          {bought}/{it.maxPurchases}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginTop: 4 }}>{it.description}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-gold"
                    disabled={maxed || sovSeals < it.cost}
                    onClick={() => buySovereignItem(it.id, 1)}
                  >
                    {maxed ? 'Maxed' : `Buy (${it.cost} 👑)`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        </div>
        );
      })()}

      {/* Drop Table Modal */}
      <dialog
        ref={dropDialogRef}
        className="thornkeep-dialog"
        onClose={() => setDropModalMonster(null)}
        onClick={(e) => {
          if (e.target === dropDialogRef.current) setDropModalMonster(null);
        }}
      >
        {dropModalMonster && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Sprite spriteKey={dropModalMonster.spriteKey} filter={dropModalMonster.spriteFilter} size={58} />
                <div>
                  <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)', fontSize: 19 }}>
                    {dropModalMonster.name}
                  </h2>
                  <div className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 2 }}>
                    Lv {dropModalMonster.combatLevel} · Gold: {formatNumber(Math.floor(dropModalMonster.goldMin * mods.goldMult))}–{formatNumber(Math.floor(dropModalMonster.goldMax * mods.goldMult))}g · {formatNumber(dropModalMonster.xpReward)} XP
                  </div>
                  {dropModalMonster.isBoss && !dropModalMonster.drops.some((d) => ITEMS[d.itemId]?.uniqueDropFrom || ITEMS[d.itemId]?.isPinnacle) && (
                    <span
                      className="badge badge-gold"
                      style={{ marginTop: 4, fontSize: 10.5 }}
                    >
                      ⚔ Mythic Set Boss — Drops Mythic 4-pc Armor Set
                    </span>
                  )}
                </div>
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setDropModalMonster(null)} aria-label="Close">
                <X size={14} />
              </button>
            </div>

            <div className="drop-table-list">
              {[...dropModalMonster.drops]
                .sort((a, b) => Number(Boolean(ITEMS[b.itemId]?.uniqueDropFrom)) - Number(Boolean(ITEMS[a.itemId]?.uniqueDropFrom)))
                .map((d) => {
                  const item = ITEMS[d.itemId];
                  if (!item) return null;
                  const isUnique = Boolean(item.uniqueDropFrom);
                  const isPin = Boolean(item.isPinnacle);
                  const isChest = item.kind === 'chest';
                  const isBossModal = WORLD_BOSSES.some((wb) => wb.monsterId === dropModalMonster.id);
                  const isAttunedModal = Boolean(
                    state.attunedBossId && WORLD_BOSSES_BY_ID[state.attunedBossId]?.monsterId === dropModalMonster.id,
                  );
                  const uniqueCompassMult = 1 + (state.qolUpgrades.qol_unique_compass ?? 0) * 0.1;
                  const effPct = isPin
                    ? Math.min(0.95, d.chance * mods.pinnacleLuckMult * (isAttunedModal ? 1 : 0.85) * 100)
                    : isChest
                      ? getEffectiveChestDropChance(d.chance, mods.dropRateMult, { isBoss: isBossModal }) * 100
                      : isUnique
                        ? Math.min(
                            getUniqueDropCap(item, {
                              isBoss: Boolean(dropModalMonster.isBoss),
                              isZoneBoss: Boolean(dropModalMonster.isZoneBoss),
                            }) * 100,
                            d.chance * mods.dropRateMult * uniqueCompassMult * 100,
                          )
                        : Math.min(100, d.chance * mods.dropRateMult * 100);
                  const owned = (state.bank[d.itemId] ?? 0) + (state.inventory?.[d.itemId] ?? 0);
                  const found = state.discoveredItems.includes(d.itemId);
                  const statsText = summarizeItemStats(item);
                  return (
                    <div key={d.itemId} className={`drop-row ${isUnique ? 'drop-row-unique' : ''}`}>
                      <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={36} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 700, color: isPin ? '#ff9de8' : `var(--rarity-${item.rarity})`, fontSize: 13 }}>
                            {isPin ? '❖ ' : isUnique ? '★ ' : ''}{item.name}
                          </span>
                          {item.levelReq && item.skillReq && (
                            <span className={`badge ${state.skills[item.skillReq].level >= item.levelReq ? 'badge-safe' : 'badge-lethal'}`} style={{ fontSize: 11 }}>
                              REQ: {SKILLS[item.skillReq]?.name.slice(0, 3).toUpperCase() ?? item.skillReq.slice(0, 3).toUpperCase()} {item.levelReq}
                            </span>
                          )}
                          {isPin ? (
                            <span className={found ? 'badge badge-safe' : 'badge-pinnacle'} style={{ fontSize: 10.5 }}>
                              {found ? 'Collected ✓' : '❖ PINNACLE · <1%'}
                            </span>
                          ) : isUnique && (
                            <span className={`badge ${found ? 'badge-safe' : 'badge-unique'}`} style={{ fontSize: 11 }}>
                              {found ? 'Collected ✓' : 'UNIQUE DROP'}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                          Qty: {d.min === d.max ? d.min : `${d.min}–${d.max}`}
                          {owned > 0 ? ` · Owned: ${formatNumber(owned)}` : ''}
                          {isChest && !isBossModal ? ` · Damped (${Math.round(NON_BOSS_CHEST_CAP * 100)}% cap)` : ''}
                        </div>
                        {isUnique && statsText && (
                          <div style={{ fontSize: 12, color: '#f6d37f', marginTop: 2 }}>{statsText}</div>
                        )}
                        {item.uniqueEffect && (
                          <div style={{ fontSize: 12, color: '#c4a4fa', marginTop: 2 }}>
                            ⚡ <strong>{item.uniqueEffect.name}:</strong> {item.uniqueEffect.description}
                          </div>
                        )}
                      </div>
                      <div className="tabular" style={{ textAlign: 'right', fontWeight: 700, fontSize: 12.5, color: isPin ? '#ff9de8' : effPct >= 50 ? '#5ce09d' : effPct < 5 ? '#f6d37f' : 'var(--text-main)' }}>
                        {isPin || isUnique || effPct < 2 ? `${effPct.toFixed(2)}%` : effPct >= 10 ? `${effPct.toFixed(0)}%` : `${effPct.toFixed(1)}%`}
                      </div>
                    </div>
                  );
                })}
            </div>
            {(() => {
              const odds = getRareVariantOdds(state, mods);
              const roll = dropModalMonster.isBoss ? odds.boss : odds.monster;
              return (
                <div
                  className="tabular"
                  style={{
                    marginTop: 12,
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: 'rgba(255,228,132,0.08)',
                    border: '1px solid rgba(255,228,132,0.35)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 8,
                    fontSize: 12,
                  }}
                >
                  <span style={{ color: '#ffe484', fontWeight: 700 }}>
                    Gear Variant Odds ({dropModalMonster.isBoss ? 'Boss' : 'Monster'}): ✨ Emberforged {roll.shinyPct.toFixed(2)}%
                    {!dropModalMonster.isBoss && ` (Emberborn 3×: ${odds.emberborn.shinyPct.toFixed(2)}%)`}
                  </span>
                  <span style={{ color: odds.eternalUnlocked ? '#7cf6ff' : 'var(--text-muted)', fontWeight: 700 }}>
                    ∞ Eternal: {odds.eternalUnlocked ? `${roll.eternalPct.toFixed(2)}%` : '0% (Unlocks at R1)'}
                  </span>
                </div>
              );
            })()}
          </div>
        )}
      </dialog>
    </div>
  );
};
