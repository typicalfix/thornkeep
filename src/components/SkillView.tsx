import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Award, BookOpen, Flame, Heart, TreePine, Zap } from 'lucide-react';
import { findSourceSkillForItem, getActionsForSkill } from '../data/actions';
import { ALL_ITEMS, canBeShiny, getPrimaryItemTag, getRefinedToolStats, ITEM_TAG_META, ITEMS, toEternalId, toShinyId } from '../data/items';
import { getSkillPassiveSummary } from '../data/skillPassives';
import { SKILLS } from '../data/skills';
import { getMaxActivePrayers, PRAYERS } from '../data/supportSystems';
import {
  formatDuration,
  formatNumber,
  skillProgressPct,
  xpForLevel,
} from '../data/xp';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { CRAFT_GEAR_SKILLS, findEnemyDropSources, formatEnemyDropSourceLines, getCraftableUpgradeSummary, getLoadoutUpgrades, getRareVariantOdds } from '../engine/itemHelpers';
import {
  ARTISAN_SKILL_IDS,
  BONFIRE_MAX_DURATION_MS,
  CHEST_DROP_RATE_DAMPENING,
  formatFrenzySummary,
  getCachedUiModifiers,
  getDoublingCapForSkill,
  getEffectiveChestDropChance,
  getFrenzyTargetRechargeMs,
  MASTERWORK_CAP,
  SKILLING_CHEST_CAP,
} from '../engine/modifiers';
import {
  calculateSkillingSafety,
  getEffectiveActionStats,
  getOwnedQty,
  getThievingFailDamage,
  getThievingSuccessBreakdown,
  getThievingSuccessChance,
} from '../engine/skillEngine';
import type { NonCombatSkillId } from '../types/game';
const SkillWikiModal = lazy(() => import('./SkillWikiModal').then((m) => ({ default: m.SkillWikiModal })));
import { Sprite } from './Sprite';
import { SkillPopOverlay } from './SkillPopOverlay';
import { Tooltip } from './Tooltip';

export const SkillView: React.FC<{ skillId: NonCombatSkillId }> = ({ skillId }) => {
  const {
    state,
    setView,
    startSkillAction,
    stopActivity,
    toggleSecondaryTree,
    equipItem,
    toggleAutoEat,
    equipFood,
    manualEat,
    togglePrayer,
    saveBlessingPreset,
    applyBlessingPreset,
    toggleAutoSwitchBlessings,
    focusCombatEnemy,
    toggleAutoEquipSkillingGear,
    updateSettings,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      startSkillAction: s.startSkillAction,
      stopActivity: s.stopActivity,
      toggleSecondaryTree: s.toggleSecondaryTree,
      equipItem: s.equipItem,
      toggleAutoEat: s.toggleAutoEat,
      equipFood: s.equipFood,
      manualEat: s.manualEat,
      togglePrayer: s.togglePrayer,
      saveBlessingPreset: s.saveBlessingPreset,
      applyBlessingPreset: s.applyBlessingPreset,
      toggleAutoSwitchBlessings: s.toggleAutoSwitchBlessings,
      focusCombatEnemy: s.focusCombatEnemy,
      toggleAutoEquipSkillingGear: s.toggleAutoEquipSkillingGear,
      updateSettings: s.updateSettings,
    })),
  );
  const [category, setCategory] = useState<string>('All');
  const sortMode = state.settings.skillSortMode ?? 'level';
  const craftableOnly = Boolean(state.settings.skillCraftableOnly);
  const hideLocked = Boolean(state.settings.skillHideLocked);
  const [upgradesOnly, setUpgradesOnly] = useState(false);
  const [showWiki, setShowWiki] = useState(false);
  const [showToolSwap, setShowToolSwap] = useState(false);

  useEffect(() => {
    setUpgradesOnly(false);
  }, [skillId]);

  const mods = getCachedUiModifiers(state);
  const def = SKILLS[skillId];
  const s = state.skills[skillId];
  const actions = getActionsForSkill(skillId);
  const xpPct = skillProgressPct(s.xp, s.level);
  const nextXp = s.level < 100 ? xpForLevel(s.level + 1) : s.xp;

  const mwPct = Math.round(mods.masterworkChance(skillId) * 100);
  const dblPct = Math.round(mods.doublingChance(skillId) * 100);
  const dblCapPct = Math.round(getDoublingCapForSkill(skillId) * 100);
  const mwCapPct = Math.round(MASTERWORK_CAP * 100);
  const isArtisanSkill = ARTISAN_SKILL_IDS.has(skillId);
  const bonfireCapHours = BONFIRE_MAX_DURATION_MS / 3600_000;
  const intMult = mods.intervalMult(skillId);
  const dualWcUnlocked = skillId === 'woodcutting' && (state.qolUpgrades.qol_dual_wc ?? 0) >= 1;
  const rareOdds = useMemo(() => getRareVariantOdds(state, mods), [state, mods]);
  const skillingSetUpgrades = useMemo(() => {
    const unlockedSets = 1 + (state.qolUpgrades.qol_equip_sets ?? 0);
    if (unlockedSets < 4) return { count: 0 };
    return getLoadoutUpgrades(state, 3, { activeSkillId: skillId });
  }, [state, skillId]);

  const eq = state.equipmentSets[state.activeEquipmentSet];
  const potionItem = eq.potion ? ITEMS[eq.potion] : null;
  const potionCharges = eq.potion ? state.activePotionCharges[eq.potion] ?? 0 : 0;

  const categories = useMemo(() => {
    const cats = new Set<string>();
    for (const a of actions) if (a.category) cats.add(a.category);
    return cats.size > 0 ? ['All', ...Array.from(cats)] : [];
  }, [actions]);

  const hasInputs = useMemo(() => actions.some((a) => a.inputs && a.inputs.length > 0), [actions]);
  const activeCat = categories.includes(category) ? category : 'All';

  const isCraftGearSkill = CRAFT_GEAR_SKILLS.has(skillId);
  const craftUpgradeSummary = useMemo(
    () => getCraftableUpgradeSummary(state, skillId),
    [state, skillId],
  );

  const statsByActionId = useMemo(() => {
    const map: Record<string, ReturnType<typeof getEffectiveActionStats>> = {};
    for (const act of actions) {
      map[act.id] = getEffectiveActionStats(state, act, mods);
    }
    return map;
  }, [actions, state, mods]);

  const bestXpHrActionId = useMemo(() => {
    const unlockedActs = actions.filter((a) => s.level >= a.levelReq);
    if (unlockedActs.length === 0) return null;
    const craftableUnlocked = hasInputs
      ? unlockedActs.filter((a) => !a.inputs?.length || a.inputs.every((inp) => getOwnedQty(state, inp.itemId) >= inp.qty))
      : unlockedActs;
    const pool = craftableUnlocked.length > 0 ? craftableUnlocked : unlockedActs;
    let bestId = pool[0].id;
    let bestRate = statsByActionId[bestId]?.xpPerHour ?? 0;
    for (let i = 1; i < pool.length; i++) {
      const r = statsByActionId[pool[i].id]?.xpPerHour ?? 0;
      if (r > bestRate) {
        bestRate = r;
        bestId = pool[i].id;
      }
    }
    return bestRate > 0 ? bestId : null;
  }, [actions, s.level, hasInputs, state.bank, state.inventory, statsByActionId]);

  const visibleActions = useMemo(() => {
    const filtered = actions.filter((act) => {
      if (activeCat !== 'All' && act.category !== activeCat) return false;
      if (hideLocked && s.level < act.levelReq) return false;
      if (upgradesOnly && isCraftGearSkill && !craftUpgradeSummary.evalByActionId[act.id]?.isUpgrade) {
        return false;
      }
      if (craftableOnly && act.inputs && act.inputs.length > 0) {
        const enoughAll = act.inputs.every((inp) => getOwnedQty(state, inp.itemId) >= inp.qty);
        if (!enoughAll) return false;
      }
      return true;
    });
    if (sortMode === 'level') return filtered;
    return [...filtered].sort((a, b) => {
      const sa = statsByActionId[a.id];
      const sb = statsByActionId[b.id];
      if (sortMode === 'xp_hr') return (sb?.xpPerHour ?? 0) - (sa?.xpPerHour ?? 0);
      if (sortMode === 'xp_action') return (sb?.xpPerAction ?? 0) - (sa?.xpPerAction ?? 0);
      return (sa?.intervalMs ?? 999999) - (sb?.intervalMs ?? 999999);
    });
  }, [actions, activeCat, hideLocked, craftableOnly, upgradesOnly, isCraftGearSkill, craftUpgradeSummary, s.level, state.bank, state.inventory, sortMode, statsByActionId]);

  const frenzyTargetRechargeMs = getFrenzyTargetRechargeMs(state, mods);
  const frenzyEtaSec = Math.max(1, Math.ceil(((100 - (state.surgeCharge ?? 0)) / 100) * (frenzyTargetRechargeMs / 1000)));

  return (
    <div>
      {/* Skill Banner */}
      <div className="page-header" style={{ position: 'relative', padding: '12px 16px', marginBottom: 14 }}>
        <SkillPopOverlay skillId={skillId} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              background: 'rgba(0,0,0,0.45)',
              border: `1px solid ${def.accentColor}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Sprite spriteKey={`skill_${skillId}`} size={40} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 className="page-title" style={{ fontSize: 20, margin: 0 }}>{def.name}</h1>
              <span
                className="tabular"
                style={{
                  fontSize: 16,
                  fontWeight: 900,
                  color: s.level >= 100 ? '#ffe484' : 'var(--gold-bright)',
                  background: 'rgba(212,168,79,0.16)',
                  border: '1px solid var(--border-gold)',
                  borderRadius: 8,
                  padding: '2px 10px',
                }}
              >
                Lv {s.level} / 100
              </span>
              <button
                type="button"
                className="btn btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => setShowWiki(true)}
                title={`Open ${def.name} Wiki (recipes, formulas, tools, pets & blessings)`}
              >
                <BookOpen size={13} color="var(--gold-bright)" /> Wiki
              </button>
            </div>
            <p className="page-subtitle" style={{ fontSize: 13 }}>{def.description}</p>
            <div style={{ display: 'flex', gap: 6, marginTop: 5, flexWrap: 'wrap' }}>
              <Tooltip
                title={dblPct > 100 ? 'Double & Triple Loot Chance' : 'Double Loot Chance'}
                lines={[
                  isArtisanSkill
                    ? `${dblPct}% chance to gain 2× non-gear outputs (bars, food, potions, Ember Dust — cap ${dblCapPct}%). Gear crafts never double and use Masterwork instead!`
                    : dblPct > 100
                      ? `Guaranteed 2× outputs + ${dblPct - 100}% chance for 3× Triple Loot (Gathering cap ${dblCapPct}%)!`
                      : `${dblPct}% chance to gain 2× outputs on every action (overflow >100% rolls Triple Loot, cap ${dblCapPct}%).`,
                ]}
                accent="#5ce09d"
              >
                <span className="badge badge-safe tabular" style={{ cursor: 'help' }}>
                  {dblPct > 100 ? `Double: 100% · Triple: ${dblPct - 100}%` : `Double: ${dblPct}%`}
                </span>
              </Tooltip>
              {isArtisanSkill && (
                <Tooltip
                  title="Artisan Masterwork Chance"
                  lines={[
                    `${mwPct}% chance on each Artisan action (cap ${mwCapPct}%).`,
                    'Gear crafts: pre-refined +1–+3 Forge rank & boosted Emberforged odds.',
                    'All crafts: +50% XP, 1.25× Ember Surge charge, & +1 bonus Alchemy bottle.',
                    'Every craft strictly consumes 100% of its ingredients.',
                  ]}
                  accent="#c4a4fa"
                >
                  <span className="badge badge-violet tabular" style={{ cursor: 'help' }}>Masterwork: {mwPct}%</span>
                </Tooltip>
              )}
              <Tooltip title="Action Speed" lines={[`Actions complete at ${Math.round((1 / intMult) * 100)}% speed (shorter interval = faster XP & loot).`]} accent="#7cc2f5">
                <span className="badge tabular" style={{ background: 'rgba(84,168,232,0.14)', color: '#7cc2f5', borderColor: 'rgba(84,168,232,0.35)', cursor: 'help' }}>
                  Speed: {Math.round((1 / intMult) * 100)}%
                </span>
              </Tooltip>
              {potionItem && potionCharges > 0 && (
                <span className="badge badge-safe">Potion: {potionItem.name} ({potionCharges})</span>
              )}
              {(state.qolUpgrades.qol_auto_skilling_gear ?? 0) >= 1 && (
                <Tooltip
                  title="Artisan's Wardrobe"
                  subtitle={1 + (state.qolUpgrades.qol_equip_sets ?? 0) >= 4 ? 'Loadout #4 Ready' : 'Requires Loadout #4'}
                  lines={[
                    1 + (state.qolUpgrades.qol_equip_sets ?? 0) >= 4
                      ? 'Automatically equips the matching Skilling Outfit & best utility gear into Loadout #4 and activates it when you start a skill.'
                      : 'Unlock all 3 ranks of Armory Loadouts in the Shop to enable Loadout #4 auto-equipping.',
                  ]}
                >
                  <button
                    type="button"
                    className={`badge ${state.autoEquipSkillingGearEnabled !== false ? 'badge-safe' : 'badge-risky'}`}
                    style={{ cursor: 'pointer' }}
                    onClick={toggleAutoEquipSkillingGear}
                  >
                    Auto-Outfit: {state.autoEquipSkillingGearEnabled !== false ? 'ON' : 'OFF'}
                  </button>
                </Tooltip>
              )}
              {skillingSetUpgrades.count > 0 && (
                <button
                  type="button"
                  className="badge badge-safe"
                  style={{ cursor: 'pointer', background: 'rgba(52,194,125,0.16)', borderColor: 'rgba(52,194,125,0.5)' }}
                  onClick={() => setView('bank')}
                  title="Stronger skilling gear is available in your Bank for Set #4 (Skilling)."
                >
                  ▲ Skilling Gear Available ({skillingSetUpgrades.count})
                </button>
              )}
              {(skillId === 'mining' || skillId === 'woodcutting' || skillId === 'fishing') && (() => {
                const toolSlot = skillId === 'mining' ? 'toolPickaxe' : skillId === 'woodcutting' ? 'toolHatchet' : 'toolRod';
                const tId = eq[toolSlot];
                const tItem = tId ? ITEMS[tId] : null;
                const reqOk = tItem && (!tItem.levelReq || s.level >= tItem.levelReq);
                const tRef = tId ? state.itemRefinement[tId] ?? 0 : 0;
                const tStats = tItem ? getRefinedToolStats(tItem, tRef) : { speedPct: 0, yieldPct: 0 };
                const ownedTools = ALL_ITEMS.filter(
                  (it) => it.kind === 'tool' && it.stats?.toolSkill === skillId && getOwnedQty(state, it.id) > 0,
                ).sort((a, b) => {
                  const sa = getRefinedToolStats(a, state.itemRefinement[a.id] ?? 0);
                  const sb = getRefinedToolStats(b, state.itemRefinement[b.id] ?? 0);
                  return sb.speedPct - sa.speedPct || sb.yieldPct - sa.yieldPct;
                });
                const curSpeed = tItem && reqOk ? tStats.speedPct : 0;
                const bestUsable = ownedTools.find(
                  (it) =>
                    (!it.levelReq || s.level >= it.levelReq) &&
                    getRefinedToolStats(it, state.itemRefinement[it.id] ?? 0).speedPct > curSpeed,
                );
                return (
                  <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <Tooltip
                      title={tItem ? `${tItem.name}${tRef > 0 ? ` +${tRef}` : ''}` : 'No Gathering Tool Equipped'}
                      lines={
                        tItem
                          ? [
                              reqOk
                                ? `+${tStats.speedPct}% Speed · +${tStats.yieldPct}% Double Yield`
                                : `Requires ${def.name} Lv ${tItem.levelReq} to activate bonuses!`,
                              bestUsable ? `▲ Better tool owned: ${bestUsable.name}!` : 'Click to swap owned tools.',
                            ]
                          : ['Equip a Pickaxe, Hatchet, or Fishing Rod for speed & yield bonuses.']
                      }
                      accent={tItem && reqOk ? '#5ce09d' : '#f2cc76'}
                    >
                      <button
                        type="button"
                        className={`badge ${tItem && reqOk ? 'badge-safe' : 'badge-gold'}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer', background: tItem && reqOk ? 'rgba(52,194,125,0.14)' : 'rgba(212,168,79,0.14)' }}
                        onClick={() => setShowToolSwap((v) => !v)}
                      >
                        {tItem && <Sprite spriteKey={tItem.spriteKey} filter={tItem.spriteFilter} size={14} />}
                        <span>
                          {tItem
                            ? `${tItem.name}${tRef > 0 ? ` +${tRef}` : ''}${reqOk ? ` (+${tStats.speedPct}% spd)` : ' (Req Lv)'}`
                            : 'No Tool — Swap'}
                        </span>
                        {bestUsable && <span className="upgrade-arrow-badge">▲</span>}
                      </button>
                    </Tooltip>
                    {showToolSwap && (
                      <div
                        className="item-context-menu"
                        style={{ position: 'absolute', top: '100%', left: 0, marginTop: 4, zIndex: 120, minWidth: 230 }}
                      >
                        <div className="item-context-header">
                          <div className="item-context-title">Swap {def.name} Tool</div>
                          <div className="item-context-sub">Owned tools ({ownedTools.length})</div>
                        </div>
                        {ownedTools.length === 0 ? (
                          <div style={{ padding: '6px 8px', fontSize: 12, color: 'var(--text-muted)' }}>No tools owned yet. Craft or loot one!</div>
                        ) : (
                          ownedTools.map((ot) => {
                            const ok = !ot.levelReq || s.level >= ot.levelReq;
                            const isEq = ot.id === tId;
                            const oRef = state.itemRefinement[ot.id] ?? 0;
                            const oStats = getRefinedToolStats(ot, oRef);
                            return (
                              <button
                                key={ot.id}
                                type="button"
                                className={`item-context-btn ${isEq ? 'accent' : ''}`}
                                disabled={!ok}
                                onClick={() => {
                                  equipItem(ot.id, toolSlot);
                                  setShowToolSwap(false);
                                }}
                              >
                                <span>{isEq ? '✓ ' : ''}{ot.name}{oRef > 0 ? ` +${oRef}` : ''}</span>
                                <span style={{ fontSize: 10.5, color: ok ? 'var(--text-dim)' : '#ff7c8a' }}>
                                  {ok ? `+${oStats.speedPct}%` : `Lv ${ot.levelReq}`}
                                </span>
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}
              {skillId === 'firemaking' && state.bonfireRemainingMs > 0 && (
                <Tooltip
                  title="Active Global XP Bonfire"
                  lines={[
                    `Grants +${state.bonfireBonusPct}% XP across ALL skills and combat.`,
                    `Stacks up to ${bonfireCapHours}h max from burned logs.`,
                    ...(s.level >= 100 ? ['Includes +5% XP from Bonfires Lv 100 Master Perk.'] : []),
                  ]}
                  accent="var(--gold-bright)"
                >
                  <span className="badge badge-gold" style={{ cursor: 'help' }}>
                    <Flame size={10} /> Bonfire +{state.bonfireBonusPct}% XP ({formatDuration(state.bonfireRemainingMs)})
                  </span>
                </Tooltip>
              )}
            </div>
          </div>
        </div>

        <div style={{ minWidth: 215, textAlign: 'right' }}>
          <div className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)' }}>
            {formatNumber(s.xp)} / {formatNumber(nextXp)} XP ({xpPct.toFixed(1)}%)
          </div>
          <div className="bar-track" style={{ marginTop: 4, height: 9 }}>
            <div className="bar-fill" style={{ width: `${xpPct}%`, background: def.accentColor }} />
          </div>
          <div style={{ fontSize: 12, color: s.level >= 100 ? 'var(--gold-bright)' : 'var(--text-muted)', marginTop: 4 }}>
            {s.level >= 100 ? `★ Master Perk Active: ${def.masterPerk}` : `Lv 100 Perk: ${def.masterPerk}`}
          </div>
        </div>
      </div>

      {/* Inline Skilling Blessings Strip */}
      <div className="panel" style={{ padding: '8px 12px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#5ce09d', marginRight: 4 }}>
          Skilling Blessings ({state.activePrayers.length}/{getMaxActivePrayers(state)} active · {Math.floor(state.prayerPoints)}/{mods.maxPrayer} pts):
        </span>
        <div style={{ display: 'inline-flex', gap: 4, marginLeft: 'auto', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${state.autoSwitchBlessingsEnabled !== false ? 'btn-emerald' : ''}`}
            style={{ fontSize: 10.5, padding: '2px 6px' }}
            onClick={toggleAutoSwitchBlessings}
            title="Auto-switch to your Skilling preset and turn off Combat vows when training"
          >
            Auto: {state.autoSwitchBlessingsEnabled !== false ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{ fontSize: 10.5, padding: '2px 6px' }}
            onClick={() => saveBlessingPreset('skilling')}
            title="Save active skilling vows to your Skilling preset"
          >
            Save Preset
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{ fontSize: 10.5, padding: '2px 6px' }}
            onClick={() => applyBlessingPreset('skilling')}
            title="Apply your Skilling blessing preset"
          >
            Apply
          </button>
        </div>
        {PRAYERS.filter((p) => p.category === 'skilling').map((pr) => {
          const active = state.activePrayers.includes(pr.id);
          const locked = state.skills.prayer.level < pr.levelReq;
          return (
            <Tooltip key={pr.id} title={pr.name} subtitle={`Requires Blessings Lv ${pr.levelReq}`} lines={[pr.description, `Drain: ${pr.costPerSkillAction} pts/action`]}>
              <button
                type="button"
                className={`btn btn-sm ${active ? 'btn-emerald' : ''}`}
                style={{ fontSize: 11.5, padding: '2px 8px', opacity: locked ? 0.5 : 1 }}
                disabled={locked}
                onClick={() => togglePrayer(pr.id)}
              >
                {active ? '✦ ' : ''}{pr.name.replace('Hymn of ', '')}
              </button>
            </Tooltip>
          );
        })}
        <button
          type="button"
          className="btn btn-sm"
          style={{ fontSize: 11, padding: '2px 8px', marginLeft: 'auto' }}
          onClick={() => setView('prayer')}
        >
          All Blessings →
        </button>
      </div>

      {/* Level Passives & Lv 100 Mastery Strip */}
      {(() => {
        const pInfo = getSkillPassiveSummary(state, skillId);
        return (
          <div className="skill-passive-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', flex: 1 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 800, color: 'var(--gold-bright)' }}>
                <Award size={13} /> Level Passives:
              </span>
              {pInfo.liveBadges.map((b) => (
                <span key={b} className="item-stat-pill mod tabular">{b}</span>
              ))}
              {pInfo.nextUnlockLabel && (
                <span className="badge badge-gold" style={{ fontSize: 12 }}>
                  Next Unlock: {pInfo.nextUnlockLabel}
                </span>
              )}
            </div>
            <div style={{ fontSize: 13, color: pInfo.masterUnlocked ? 'var(--emerald)' : 'var(--text-dim)' }}>
              <strong>{pInfo.masterUnlocked ? '★ Lv 100 Master Perk Active:' : 'Lv 100 Master Perk:'}</strong> {pInfo.masterPerk}
              {pInfo.skillcapeName ? ` (+ ${pInfo.skillcapeName})` : ''}
            </div>
          </div>
        );
      })()}

      {/* Live Skilling Session Tracker */}
      {state.activeTask?.skillId === skillId && (() => {
        const t = state.activeTask;
        const elapsedHours = Math.max(1 / 3600, (Date.now() - t.startedAt) / 3_600_000);
        const xpHr = Math.round(t.xpGainedSession / elapsedHours);
        const actHr = Math.round(t.itemsGainedSession / elapsedHours);
        const xpLeft = s.level < 100 ? Math.max(0, nextXp - s.xp) : 0;
        const ttlMs = xpHr > 10 && xpLeft > 0 ? (xpLeft / xpHr) * 3_600_000 : 0;
        return (
          <div className="panel" style={{ marginBottom: 12, padding: '8px 14px', display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', fontSize: 13 }}>
            <strong style={{ color: 'var(--gold-bright)' }}>Session:</strong>
            <span className="tabular">XP/hr: <strong style={{ color: '#7cc2f5' }}>{formatNumber(xpHr)}</strong></span>
            <span className="tabular">Yield/hr: <strong style={{ color: '#5ce09d' }}>{formatNumber(actHr)}</strong></span>
            <span className="tabular">Earned: <strong>{formatNumber(Math.floor(t.xpGainedSession))} XP</strong></span>
            {ttlMs > 0 && (
              <span className="tabular" style={{ color: '#5ce09d' }}>
                Next Lv TTL: <strong>{formatDuration(ttlMs)}</strong>
              </span>
            )}
          </div>
        );
      })()}

      {/* Ember Surge Bar */}
      <Tooltip
        title="⚡ Ember Surge"
        subtitle={
          state.frenzyRemainingMs > 0
            ? `Active — ${formatDuration(state.frenzyRemainingMs)} left`
            : `~${frenzyEtaSec}s to full Ember Surge (full charge ~${Math.round(frenzyTargetRechargeMs / 1000)}s vs ${Math.round(mods.frenzyDurationMs / 1000)}s burst)`
        }
        accent="#f6d37f"
        lines={[
          formatFrenzySummary(),
          'Double Yield: chance to gain 2× skilling outputs.',
          'Above 100% Double Yield rolls Triple Loot (3× output)!',
          'Recharge is time-anchored to stay longer than Ember Surge duration (floor 1.3×).',
        ]}
      >
      <div
        className="panel"
        style={{
          marginBottom: 12,
          padding: '8px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          cursor: 'help',
          borderColor: state.frenzyRemainingMs > 0 ? 'rgba(242,204,118,0.85)' : undefined,
          background: state.frenzyRemainingMs > 0
            ? 'linear-gradient(90deg, rgba(212,168,79,0.22), rgba(240,124,46,0.14))'
            : undefined,
        }}
      >
        <Zap size={15} color={state.frenzyRemainingMs > 0 ? '#f6d37f' : 'var(--gold)'} />
        <span style={{ fontSize: 13, fontWeight: 700, color: state.frenzyRemainingMs > 0 ? '#f6d37f' : 'var(--text-main)', whiteSpace: 'nowrap' }}>
          {state.frenzyRemainingMs > 0
            ? `⚡ EMBER SURGE (${formatDuration(state.frenzyRemainingMs)}) — ${formatFrenzySummary()}`
            : `Ember Surge Charge (${Math.round(mods.frenzyDurationMs / 1000)}s duration)`}
        </span>
        <div className="bar-track" style={{ height: 8, flex: 1, minWidth: 80 }}>
          <div
            className="bar-fill"
            style={{
              width: state.frenzyRemainingMs > 0
                ? `${Math.min(100, (state.frenzyRemainingMs / Math.max(1000, mods.frenzyDurationMs)) * 100)}%`
                : `${state.surgeCharge ?? 0}%`,
              background: state.frenzyRemainingMs > 0
                ? 'linear-gradient(90deg, #f07c2e, #f6d37f)'
                : 'linear-gradient(90deg, #b88a32, #e0b458)',
            }}
          />
        </div>
        <span className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)', whiteSpace: 'nowrap' }}>
          {state.frenzyRemainingMs > 0 ? 'ACTIVE' : `${state.surgeCharge ?? 0}%`}
        </span>
      </div>
      </Tooltip>

      {/* Category & Usability Filter Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {categories.map((cat) => {
            const catHasUpgrade = isCraftGearSkill && (cat === 'All' ? craftUpgradeSummary.count > 0 : craftUpgradeSummary.categories.has(cat));
            return (
              <button
                key={cat}
                type="button"
                className={`tab-btn ${activeCat === cat ? 'active' : ''}`}
                style={{
                  padding: '4px 10px',
                  fontSize: 13,
                  borderColor: cat === 'Smelting' && activeCat !== cat
                    ? 'rgba(240,124,46,0.45)'
                    : catHasUpgrade && activeCat !== cat
                      ? 'rgba(92,224,157,0.5)'
                      : undefined,
                }}
                onClick={() => setCategory(cat)}
                title={catHasUpgrade ? 'Contains craftable gear upgrade(s) ready with your current materials!' : undefined}
              >
                {cat === 'Smelting' ? '🔥 Smelting' : cat}
                {catHasUpgrade && <span style={{ color: '#5ce09d', marginLeft: 4, fontWeight: 900 }}>▲</span>}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className={`btn btn-sm ${sortMode === 'xp_hr' ? 'btn-gold' : ''}`}
            onClick={() => updateSettings({ skillSortMode: sortMode === 'xp_hr' ? 'level' : 'xp_hr' })}
            title="Sort actions by highest XP per hour"
          >
            ⚡ Best XP/hr {sortMode === 'xp_hr' ? '✓' : ''}
          </button>
          <select
            aria-label="Sort actions"
            value={sortMode}
            onChange={(e) => updateSettings({ skillSortMode: e.target.value as 'level' | 'xp_hr' | 'xp_action' | 'fastest' })}
            style={{
              background: 'var(--bg-card)',
              color: 'var(--text-main)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 6,
              padding: '4px 8px',
              fontSize: 12.5,
            }}
          >
            <option value="level">Sort: Level</option>
            <option value="xp_hr">Sort: Highest XP/hr</option>
            <option value="xp_action">Sort: Highest XP / Action</option>
            <option value="fastest">Sort: Fastest Action</option>
          </select>
          {isCraftGearSkill && (
            <button
              type="button"
              className={`btn btn-sm ${upgradesOnly ? 'btn-emerald' : ''}`}
              onClick={() => setUpgradesOnly((v) => !v)}
              title="Show only craftable gear that improves over what you currently have equipped"
            >
              ▲ Upgrades Only{craftUpgradeSummary.count > 0 ? ` (${craftUpgradeSummary.count})` : ''} {upgradesOnly ? '✓' : ''}
            </button>
          )}
          {hasInputs && (
            <button
              type="button"
              className={`btn btn-sm ${craftableOnly ? 'btn-emerald' : ''}`}
              onClick={() => updateSettings({ skillCraftableOnly: !craftableOnly })}
            >
              Craftable Only {craftableOnly ? '✓' : ''}
            </button>
          )}
          <button
            type="button"
            className={`btn btn-sm ${hideLocked ? 'btn-gold' : ''}`}
            onClick={() => updateSettings({ skillHideLocked: !hideLocked })}
          >
            Hide Locked {hideLocked ? '✓' : ''}
          </button>
        </div>
      </div>

      {/* Heisting Survival & Auto-Heal Bar */}
      {skillId === 'thieving' && (() => {
        const targetAct =
          (state.activeTask?.skillId === 'thieving'
            ? actions.find((a) => a.id === state.activeTask?.actionId)
            : undefined) ??
          actions.filter((a) => s.level >= a.levelReq).slice(-1)[0] ??
          actions[0];
        const guardDmg = targetAct ? getThievingFailDamage(targetAct.levelReq, mods) : 2;
        const safety = calculateSkillingSafety(state, guardDmg, mods);
        const ownedFoods = Array.from(
          new Set<string>([...Object.keys(state.bank), ...Object.keys(state.inventory ?? {})]),
        )
          .filter((id) => getOwnedQty(state, id) > 0 && Boolean(ITEMS[id]?.healAmount))
          .sort((a, b) => (ITEMS[b].healAmount ?? 0) - (ITEMS[a].healAmount ?? 0));
        return (
          <div
            className="panel"
            style={{
              marginBottom: 12,
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-crimson tabular" style={{ fontSize: 13 }}>
                <Heart size={11} /> HP {state.currentHp}/{mods.maxHp}
              </span>
              <span className="badge tabular" style={{ fontSize: 13 }}>
                Guard Hit: ~{guardDmg} HP ({targetAct?.name ?? 'Heist'})
              </span>
              <Tooltip
                title={`Heisting Safety: ${safety.status}`}
                subtitle={`Target: ${targetAct?.name ?? 'Heist'} · Caught hit ~${guardDmg} HP`}
                accent={safety.status === 'SAFE' ? '#5ce09d' : safety.status === 'RISKY' ? '#f6d37f' : '#f27c8b'}
                lines={[
                  mods.autoEatTier > 0
                    ? `Auto-Heal threshold: ${safety.autoEatThresholdHp} HP (${Math.round(mods.autoEatThresholdPct * 100)}%)`
                    : 'Buy Auto-Heal Mastery in the Shop to auto-eat when caught.',
                  safety.hasFood
                    ? `Equipped food: ${ITEMS[state.equippedFoodId!]?.name} (×${getOwnedQty(state, state.equippedFoodId!)})`
                    : 'No food equipped — equip food to prevent knockouts.',
                ]}
              >
                <span
                  className={`badge ${
                    safety.status === 'SAFE' ? 'badge-safe' : safety.status === 'RISKY' ? 'badge-risky' : 'badge-lethal'
                  }`}
                  style={{ fontSize: 13, cursor: 'help' }}
                >
                  {safety.status}
                </span>
              </Tooltip>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${state.autoEatEnabled && mods.autoEatTier > 0 ? 'btn-emerald' : mods.autoEatTier === 0 ? 'btn-gold' : ''}`}
                onClick={() => {
                  if (mods.autoEatTier <= 0) setView('shop');
                  else toggleAutoEat();
                }}
                title={
                  mods.autoEatTier <= 0
                    ? 'Auto-Heal Mastery is locked — click to open the Shop'
                    : 'Toggle automatic food eating when HP drops below threshold during Heisting'
                }
              >
                <Heart size={12} />{' '}
                {mods.autoEatTier > 0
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
                    {ITEMS[fid]?.name} (+{ITEMS[fid]?.healAmount} HP) ×{getOwnedQty(state, fid)}
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-sm btn-crimson" onClick={manualEat}>
                Eat
              </button>
            </div>
          </div>
        );
      })()}

      {/* Action Cards Grid */}
      {visibleActions.length === 0 ? (
        <div className="panel" style={{ textAlign: 'center', color: 'var(--text-dim)', padding: 28 }}>
          No actions match the current filters. Try disabling &ldquo;Craftable Only&rdquo; or &ldquo;Hide Locked&rdquo;.
        </div>
      ) : (
        <div className="grid-actions">
          {visibleActions.map((act) => {
            const unlocked = s.level >= act.levelReq;
            const isActive = state.activeTask?.skillId === skillId && state.activeTask.actionId === act.id;
            const isSecondary = state.activeTask?.skillId === 'woodcutting' && state.activeTask.secondaryActionId === act.id;
            const eff = statsByActionId[act.id] ?? getEffectiveActionStats(state, act, mods);
            const isBestXpHr = act.id === bestXpHrActionId;
            const intervalMs = eff.intervalMs;
            const xpPerAction = eff.xpPerAction;
            const xpPerHour = eff.xpPerHour;
            const displayDescription =
              skillId === 'firemaking' && eff.bonfireBonusPct > 0
                ? `Kindles a +${eff.bonfireBonusPct}% Global XP Bonfire (+${eff.bonfireAddMinutes}m/log, stacks up to ${eff.bonfireMaxHours}h).`
                : act.description;
            const heistBreakdown =
              skillId === 'thieving'
                ? getThievingSuccessBreakdown(state, act.levelReq, mods.thievingSuccessBonus)
                : null;
            const heistChance = heistBreakdown?.final ?? 0;
            const progressPct = isActive
              ? Math.min(100, ((state.activeTask?.progressMs ?? 0) / intervalMs) * 100)
              : isSecondary
                ? Math.min(100, ((state.activeTask?.secondaryProgressMs ?? 0) / intervalMs) * 100)
                : 0;
            const respawnMs = state.miningOreRespawnMs[act.id] ?? 0;
            const oreHp = act.veinMaxHp ? state.miningOreHp[act.id] ?? act.veinMaxHp : null;
            const craftEval = isCraftGearSkill ? craftUpgradeSummary.evalByActionId[act.id] : undefined;

            return (
              <div
                key={act.id}
                className={`card ${isActive || isSecondary ? 'active-card' : ''}`}
                style={{
                  opacity: unlocked ? 1 : 0.58,
                  borderColor:
                    craftEval?.isUpgrade && !isActive && !isSecondary
                      ? 'rgba(92,224,157,0.58)'
                      : undefined,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 46, height: 46, borderRadius: 8, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-muted)', flexShrink: 0 }}>
                    <Sprite spriteKey={act.spriteKey} filter={act.spriteFilter} size={36} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                      <span style={{ fontWeight: 700, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {act.name}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                        {isBestXpHr && (
                          <span className="badge badge-gold" style={{ fontSize: 10, padding: '1px 5px', fontWeight: 800 }}>
                            ⚡ BEST XP/HR
                          </span>
                        )}
                        <span className="tabular" style={{ fontSize: 13, color: unlocked ? 'var(--gold)' : 'var(--crimson)' }}>
                          Lv {act.levelReq}
                        </span>
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{displayDescription}</div>
                    {(() => {
                      const outItem = act.outputs[0] ? ITEMS[act.outputs[0].itemId] : null;
                      if (!outItem) return null;
                      const outOwned = getOwnedQty(state, outItem.id);
                      const primaryTag = getPrimaryItemTag(outItem);
                      const hasReq = Boolean(outItem.levelReq && outItem.skillReq);
                      const met = hasReq && state.skills[outItem.skillReq!].level >= outItem.levelReq!;
                      return (
                        <div style={{ marginTop: 3, display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                          <span className="badge tabular" style={{ fontSize: 10.5, padding: '1px 5px', background: 'rgba(255,255,255,0.06)', color: outOwned > 0 ? '#7ceab0' : 'var(--text-muted)' }}>
                            Owned: {formatNumber(outOwned)}
                          </span>
                          {craftEval?.isUpgrade && (
                            <Tooltip
                              title={`▲ Upgrade vs ${craftEval.targetSetLabel}`}
                              accent="#5ce09d"
                              lines={craftEval.comparisonLines}
                            >
                              <span
                                className="badge badge-safe"
                                style={{ fontSize: 10.5, padding: '1px 6px', fontWeight: 800, cursor: 'help' }}
                              >
                                ▲ UPGRADE
                              </span>
                            </Tooltip>
                          )}
                          {craftEval && !craftEval.isUpgrade && craftEval.isSidegrade && (
                            <Tooltip
                              title={`⇄ Sidegrade vs ${craftEval.targetSetLabel}`}
                              accent="#f0b86c"
                              lines={[
                                ...(craftEval.sidegradeReason ? [{ text: craftEval.sidegradeReason, color: '#f0b86c' }] : []),
                                ...craftEval.comparisonLines,
                              ]}
                            >
                              <span
                                className="badge"
                                style={{
                                  fontSize: 10.5,
                                  padding: '1px 6px',
                                  fontWeight: 700,
                                  cursor: 'help',
                                  color: '#f0b86c',
                                  borderColor: 'rgba(240,184,108,0.5)',
                                  background: 'rgba(240,184,108,0.12)',
                                }}
                              >
                                ⇄ SIDEGRADE
                              </span>
                            </Tooltip>
                          )}
                          {craftEval && craftEval.isEquippable && !craftEval.isUpgrade && !craftEval.isSidegrade && craftEval.comparisonLines.length > 0 && (
                            <Tooltip
                              title={`Compare vs ${craftEval.targetSetLabel}`}
                              accent="#9aa7bd"
                              lines={craftEval.comparisonLines}
                            >
                              <span
                                className="badge"
                                style={{ fontSize: 10, padding: '1px 5px', cursor: 'help', color: 'var(--text-dim)' }}
                              >
                                Compare
                              </span>
                            </Tooltip>
                          )}
                          {primaryTag && (
                            <span className={`equip-tag-badge tag-${primaryTag}`}>
                              {ITEM_TAG_META[primaryTag].label}
                            </span>
                          )}
                          {hasReq && (
                            <span className={`badge ${met ? 'badge-safe' : 'badge-lethal'}`} style={{ fontSize: 11, padding: '1px 5px' }}>
                              GEAR REQ: {SKILLS[outItem.skillReq!].name.slice(0, 3).toUpperCase()} {outItem.levelReq}
                            </span>
                          )}
                          {(skillId === 'smithing' || skillId === 'crafting' || skillId === 'fletching') && canBeShiny(outItem) && (() => {
                            const ownsAnyVariant = (vid: string) =>
                              getOwnedQty(state, vid) > 0 ||
                              state.equipmentSets.some((eqSet) => Object.values(eqSet).includes(vid));
                            const hasShiny = ownsAnyVariant(toShinyId(outItem.id));
                            const hasEternal = ownsAnyVariant(toEternalId(outItem.id));
                            const showEternalPill = state.rebirthCount >= 1 || hasEternal;
                            return (
                              <>
                                <span
                                  className="badge tabular"
                                  style={{ fontSize: 10.5, padding: '1px 5px', background: 'rgba(255,228,132,0.12)', borderColor: 'rgba(255,228,132,0.4)', color: '#ffe484' }}
                                  title={
                                    rareOdds.catalystBonusPct > 0
                                      ? `Craft roll odds — Emberforged Catalyst +${rareOdds.catalystBonusPct.toFixed(2)}%`
                                      : 'Live Emberforged / Eternal craft roll odds'
                                  }
                                >
                                  ✨ {rareOdds.craft.shinyPct.toFixed(2)}%
                                  {rareOdds.eternalUnlocked ? ` / ∞ ${rareOdds.craft.eternalPct.toFixed(2)}%` : ''}
                                </span>
                                <span
                                  className="badge"
                                  style={{
                                    fontSize: 10,
                                    padding: '1px 5px',
                                    color: hasShiny ? '#ffe484' : 'var(--text-muted)',
                                    background: hasShiny ? 'rgba(255,228,132,0.18)' : 'transparent',
                                    border: hasShiny ? '1px solid rgba(255,228,132,0.65)' : '1px dashed rgba(255,228,132,0.28)',
                                    opacity: hasShiny ? 1 : 0.65,
                                  }}
                                  title={hasShiny ? `✨ Emberforged ${outItem.name} owned (Bank, Inventory, or Worn)` : `✨ Emberforged ${outItem.name} not yet owned`}
                                >
                                  ✨ Emberforged{hasShiny ? ' ✓' : ''}
                                </span>
                                {showEternalPill && (
                                  <span
                                    className="badge"
                                    style={{
                                      fontSize: 10,
                                      padding: '1px 5px',
                                      color: hasEternal ? '#7cf6ff' : 'var(--text-muted)',
                                      background: hasEternal ? 'rgba(124,246,255,0.16)' : 'transparent',
                                      border: hasEternal ? '1px solid rgba(124,246,255,0.65)' : '1px dashed rgba(124,246,255,0.28)',
                                      opacity: hasEternal ? 1 : 0.65,
                                    }}
                                    title={hasEternal ? `∞ Eternal ${outItem.name} owned (Bank, Inventory, or Worn)` : `∞ Eternal ${outItem.name} not yet owned`}
                                  >
                                    ∞ Eternal{hasEternal ? ' ✓' : ''}
                                  </span>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* Stats row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginTop: 8, color: 'var(--text-dim)', gap: 4 }}>
                  <span className="tabular">+{xpPerAction} XP</span>
                  <span className="tabular" style={{ color: '#7cc2f5' }}>{formatNumber(xpPerHour)}/hr</span>
                  <span className="tabular">{(intervalMs / 1000).toFixed(2)}s</span>
                </div>

                {/* Live Artisan Craftsmanship & Expected Yield */}
                {eff.isArtisan && (
                  <Tooltip
                    title={eff.isGearCraft ? 'Masterwork Gear Craft' : 'Artisan Craftsmanship'}
                    lines={[
                      `Masterwork: ${mwPct}% (cap ${mwCapPct}%) → +50% XP, 1.25× Ember Surge charge${eff.isGearCraft ? ', +1–+3 Forge rank & boosted Emberforged odds' : ', +1 bonus bottle / +35% Bonfire time'}.`,
                      eff.isGearCraft
                        ? 'Consumes 100% of ingredients · Gear crafts never double.'
                        : act.outputs.length > 0
                          ? `Consumes 100% of ingredients · Double Yield: ${Math.round(eff.doublingChance * 100)}% (cap ${dblCapPct}%) + 3% crit (2× max) → Avg ${eff.expectedOutputMult.toFixed(2)}×.`
                          : `Consumes 100% of logs · Masterwork adds +35% Bonfire time (${bonfireCapHours}h cap).`,
                    ]}
                  >
                    <div
                      className="tabular"
                      style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3, cursor: 'help' }}
                    >
                      Masterwork: <span style={{ color: '#c4a4fa' }}>{mwPct}%</span>
                      {eff.isGearCraft ? (
                        <> · <span style={{ color: '#f2cc76' }}>+1–+3 Forge proc</span></>
                      ) : act.outputs.length > 0 ? (
                        <> · Avg Yield: <span style={{ color: '#5ce09d' }}>{eff.expectedOutputMult.toFixed(2)}×</span></>
                      ) : null}
                    </div>
                  </Tooltip>
                )}

                {/* Live Damped Chest Drop Rate Badge (Fishing / Heisting) */}
                {act.bonusOutputs?.filter((b) => ITEMS[b.itemId]?.kind === 'chest').map((b) => {
                  const chestItem = ITEMS[b.itemId];
                  const effPct = getEffectiveChestDropChance(b.chance, mods.dropRateMult, { isSkilling: true }) * 100;
                  return (
                    <Tooltip
                      key={b.itemId}
                      title={`Chest Drop: ${chestItem?.name ?? b.itemId}`}
                      lines={[
                        `Base chance: ${(b.chance * 100).toFixed(2)}%`,
                        `Live damped chance: ${effPct.toFixed(2)}% (${Math.round(CHEST_DROP_RATE_DAMPENING * 100)}% Drop Rate scaling · ${Math.round(SKILLING_CHEST_CAP * 100)}% skilling cap)`,
                      ]}
                      accent="#c4a4fa"
                    >
                      <div className="tabular" style={{ fontSize: 11.5, color: '#c4a4fa', marginTop: 3, cursor: 'help' }}>
                        📦 {effPct.toFixed(2)}% {chestItem?.name ?? 'Chest'}
                      </div>
                    </Tooltip>
                  );
                })}

                {/* Tool Drop Rate Badge (Woodcutting / Mining / Fishing) */}
                {act.bonusOutputs?.filter((b) => ITEMS[b.itemId]?.kind === 'tool').map((b) => {
                  const toolItem = ITEMS[b.itemId];
                  const effPct = Math.min(0.25, b.chance * mods.dropRateMult) * 100;
                  return (
                    <Tooltip
                      key={b.itemId}
                      title={`Tool Drop: ${toolItem?.name ?? b.itemId}`}
                      lines={[
                        `Base chance: ${(b.chance * 100).toFixed(2)}% per action`,
                        `Effective chance: ${effPct.toFixed(2)}% (scales with Drop Rate)`,
                        'Auto-Equip Best Tool equips upgrades automatically when found.',
                      ]}
                      accent="#7cc2f5"
                    >
                      <div className="tabular" style={{ fontSize: 11.5, color: '#7cc2f5', marginTop: 3, cursor: 'help' }}>
                        ⚒ {effPct.toFixed(2)}% {toolItem?.name ?? 'Tool'}
                      </div>
                    </Tooltip>
                  );
                })}

                {/* Thieving Gold & Stealth Success Badges */}
                {skillId === 'thieving' && act.goldMin !== undefined && act.goldMax !== undefined && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginTop: 7 }}>
                    <span className="badge badge-gold tabular" style={{ fontSize: 12 }}>
                      {formatNumber(Math.floor(act.goldMin * mods.goldMult))}–{formatNumber(Math.floor(act.goldMax * mods.goldMult))}g
                    </span>
                    <Tooltip
                      title={`Heist Success: ${Math.round(heistChance * 100)}%`}
                      accent={heistChance >= 0.85 ? '#5ce09d' : '#ffbe66'}
                      lines={
                        heistBreakdown
                          ? [
                              `Base: ${Math.round(heistBreakdown.base * 100)}%`,
                              `Tier Difficulty (Lv ${act.levelReq}): -${(heistBreakdown.tierPenalty * 100).toFixed(1)}%`,
                              `Over-leveling (Lv ${state.skills.thieving.level} vs ${act.levelReq}): +${(heistBreakdown.overLevelBonus * 100).toFixed(1)}%`,
                              `Acrobatics Stealth (Lv ${state.skills.agility.level}): +${(heistBreakdown.agilityBonus * 100).toFixed(1)}%`,
                              `Gear / Sets / Gloves / Perks: +${(heistBreakdown.gearAndPerkBonus * 100).toFixed(1)}%`,
                              `Cap: ${Math.round(heistBreakdown.minCap * 100)}%–${Math.round(heistBreakdown.maxCap * 100)}%`,
                            ]
                          : []
                      }
                    >
                      <span
                        className={`badge tabular ${heistChance >= 0.85 ? 'badge-safe' : 'badge-risky'}`}
                        style={{ fontSize: 12, cursor: 'help' }}
                      >
                        {Math.round(heistChance * 100)}% Success
                      </span>
                    </Tooltip>
                  </div>
                )}

                {/* Clickable Ingredient Chips */}
                {act.inputs && act.inputs.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
                    {act.inputs.map((inp) => {
                      const item = ITEMS[inp.itemId];
                      const have = getOwnedQty(state, inp.itemId);
                      const enough = have >= inp.qty;
                      const srcSkill = findSourceSkillForItem(inp.itemId);
                      const enemyDrops = findEnemyDropSources(inp.itemId);
                      const topEnemy = enemyDrops[0];
                      const clickable = Boolean(srcSkill || topEnemy);
                      const tipLines = [
                        ...(srcSkill ? [`Skill source: ${SKILLS[srcSkill].name} (click to jump)`] : []),
                        ...formatEnemyDropSourceLines(inp.itemId, 3),
                      ];
                      const chip = (
                        <button
                          type="button"
                          className="ingredient-chip-btn"
                          onClick={() => {
                            if (srcSkill) setView(srcSkill);
                            else if (topEnemy) {
                              focusCombatEnemy({
                                zoneId: topEnemy.zoneId,
                                monsterId: topEnemy.monsterId,
                                bossId: topEnemy.bossId,
                              });
                            }
                          }}
                          style={{
                            background: enough ? 'rgba(52,194,125,0.12)' : 'rgba(207,68,85,0.14)',
                            border: `1px solid ${enough ? 'rgba(52,194,125,0.35)' : 'rgba(207,68,85,0.4)'}`,
                            cursor: clickable ? 'pointer' : 'default',
                          }}
                        >
                          <Sprite spriteKey={item?.spriteKey ?? 'item_ore'} filter={item?.spriteFilter} size={14} />
                          <span className="tabular">{inp.qty} ({formatNumber(have)})</span>
                        </button>
                      );
                      return tipLines.length > 0 ? (
                        <Tooltip
                          key={inp.itemId}
                          title={item?.name ?? inp.itemId}
                          subtitle={`Owned: ${formatNumber(have)} / Need: ${inp.qty}`}
                          accent={enough ? '#5ce09d' : '#ff8a96'}
                          lines={tipLines}
                        >
                          {chip}
                        </Tooltip>
                      ) : (
                        <React.Fragment key={inp.itemId}>{chip}</React.Fragment>
                      );
                    })}
                  </div>
                )}

                {/* Mining Vein HP */}
                {oreHp !== null && act.veinMaxHp && (
                  <div style={{ marginTop: 7, fontSize: 12, color: respawnMs > 0 ? 'var(--amber)' : 'var(--text-muted)' }}>
                    {respawnMs > 0 ? `Respawning: ${(respawnMs / 1000).toFixed(1)}s` : `Vein HP: ${oreHp}/${act.veinMaxHp}`}
                  </div>
                )}

                {/* Action Progress Bar */}
                <div className="bar-track" style={{ marginTop: 8, height: 7 }}>
                  <div
                    className="bar-fill"
                    style={{
                      width: `${progressPct}%`,
                      background: isSecondary ? '#34c27d' : def.accentColor,
                    }}
                  />
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${isActive ? 'btn-crimson' : 'btn-gold'}`}
                    style={{ flex: 1 }}
                    disabled={!unlocked}
                    onClick={() => (isActive ? stopActivity() : startSkillAction(skillId, act.id))}
                  >
                    {isActive ? 'Stop' : unlocked ? (skillId === 'firemaking' ? 'Burn' : 'Train') : `Requires Lv ${act.levelReq}`}
                  </button>
                  {dualWcUnlocked && unlocked && !isActive && (
                    <button
                      type="button"
                      className={`btn btn-sm ${isSecondary ? 'btn-emerald' : ''}`}
                      onClick={() => toggleSecondaryTree(act.id)}
                      title="Toggle as 2nd simultaneous tree"
                    >
                      <TreePine size={12} /> {isSecondary ? '2nd ✓' : '2nd'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {showWiki && (
        <Suspense fallback={null}>
          <SkillWikiModal skillId={skillId} onClose={() => setShowWiki(false)} />
        </Suspense>
      )}
    </div>
  );
};
