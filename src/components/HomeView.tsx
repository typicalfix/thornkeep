import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  PackageOpen,
  ScrollText,
  Sparkles,
  Sprout,
  Square,
  Swords,
  Trophy,
} from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { CHALLENGES, getChallengeProgress } from '../data/rebirthMechanics';
import { countClaimableTavernBounties, getMerchantWindow } from '../data/tavernSystems';
import { ACTIONS_BY_ID } from '../data/actions';
import { getWorldTierDef, MONSTERS } from '../data/combat';
import { ITEMS, UNIQUE_DROP_ITEMS } from '../data/items';
import { getGameModeBadge } from '../data/gameModes';
import { getEquippedTitle, getUnlockedTitles, HERO_TITLES } from '../data/titles';
import { getQuestProgress, QUESTS } from '../data/realmSystems';
import { SKILLS } from '../data/skills';
import { formatDuration, formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { canRebirth } from '../engine/rebirthEngine';
import type { NonCombatSkillId, ViewId } from '../types/game';
import { getGearOutfitStyle, resolveGearArmorTints } from '../data/paintedHero';
import { RACE_LIST, RACES_BY_ID } from '../data/races';
import type { RaceId } from '../types/game';
import { useComposedHero } from '../engine/heroCompositor';
import { EARLY_GAME_STEPS, isGuideStepDone } from '../data/guideSteps';
import { Sprite } from './Sprite';

const QUICK_SKILLS: NonCombatSkillId[] = [
  'mining',
  'smithing',
  'woodcutting',
  'fishing',
  'cooking',
  'cultivating',
  'alchemy',
  'crafting',
];

export const HomeView: React.FC = () => {
  const { state, setView, setShowCharacterEditor, setShowTitlesModal, stopActivity, harvestAllPlots, startZoneCombat, startWorldBoss, collectAllReady, updateSettings, chooseRaceOnce } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      setShowCharacterEditor: s.setShowCharacterEditor,
      setShowTitlesModal: s.setShowTitlesModal,
      stopActivity: s.stopActivity,
      harvestAllPlots: s.harvestAllPlots,
      startZoneCombat: s.startZoneCombat,
      startWorldBoss: s.startWorldBoss,
      collectAllReady: s.collectAllReady,
      updateSettings: s.updateSettings,
      chooseRaceOnce: s.chooseRaceOnce,
    })),
  );
  const hideQuickGuide = Boolean(state.settings.hideOnboardingGuide) || (state.rebirthCount ?? 0) >= 1;
  const [pendingRaceId, setPendingRaceId] = React.useState<RaceId>('human');
  const [applyRacialFace, setApplyRacialFace] = React.useState(true);

  const activeLoadout = state.equipmentSets[state.activeEquipmentSet];
  const gearStyle = getGearOutfitStyle(activeLoadout, state.combatStyle, ITEMS);
  const gearTints = resolveGearArmorTints(activeLoadout, ITEMS, state.raceId);
  const { portraitSrc: heroPortrait } = useComposedHero(state.characterAppearance, state.combatStyle, gearStyle, gearTints, state.raceId);
  const guideDoneCount = EARLY_GAME_STEPS.filter((st) => isGuideStepDone(st, state)).length;
  const nextGuideStep = EARLY_GAME_STEPS.find((st) => !isGuideStepDone(st, state)) ?? null;

  const readyPlots = state.cultivatingPlots.filter((p) => p.unlocked && p.ready).length;
  const emptyPlots = state.cultivatingPlots.filter((p) => p.unlocked && !p.seedId).length;
  const unopenedChests =
    Object.entries(state.bank).reduce((sum, [id, qty]) => (qty > 0 && ITEMS[id]?.kind === 'chest' ? sum + qty : sum), 0) +
    Object.entries(state.inventory ?? {}).reduce((sum, [id, qty]) => (qty > 0 && ITEMS[id]?.kind === 'chest' ? sum + qty : sum), 0);

  const claimableQuests = QUESTS.filter(
    (q) => !state.claimedQuests.includes(q.id) && (!q.rebirthReq || state.rebirthCount >= q.rebirthReq) && getQuestProgress(state, q) >= q.target,
  ).length;
  const claimableChallenges = CHALLENGES.filter(
    (ch) => !(state.claimedChallenges ?? []).includes(ch.id) && (!ch.rebirthReq || state.rebirthCount >= ch.rebirthReq) && getChallengeProgress(state, ch) >= ch.target,
  ).length;
  const collectReadyCount = readyPlots + claimableQuests + claimableChallenges;

  const rebirthReady = canRebirth(state).ready;
  const uniquesFound = UNIQUE_DROP_ITEMS.filter((u) => state.discoveredItems.includes(u.id)).length;

  let activeLabel = 'Currently Idle';
  let activeSub = 'Choose a skill, dungeon, or hunt below to start earning progress.';
  let activeSprite = 'app_icon';
  let activeTargetView: ViewId | null = null;
  let activePct = 0;

  if (state.activeTask) {
    const t = state.activeTask;
    const act = ACTIONS_BY_ID[t.actionId];
    activeLabel = `${SKILLS[t.skillId].name}: ${act?.name ?? 'Training'}`;
    activeSub = `Session XP: ${formatNumber(Math.floor(t.xpGainedSession))} · Actions: ${t.itemsGainedSession}`;
    activeSprite = `skill_${t.skillId}`;
    activeTargetView = t.skillId;
    activePct = 100;
  } else if (state.activeCombat) {
    const c = state.activeCombat;
    const m = MONSTERS[c.monsterId];
    activeLabel =
      c.mode === 'boss_rush'
        ? `Boss Rush W${(c.bossRushIndex ?? 0) + 1}/${c.bossRushTotal ?? 6}: ${m?.name ?? 'Boss'}`
        : c.mode === 'dungeon'
          ? `Dungeon Floor ${c.dungeonFloor}: ${m?.name ?? 'Guardian'}`
          : c.mode === 'boss'
            ? `World Boss: ${m?.name ?? 'Boss'}`
            : `Combat: ${m?.name ?? 'Monster'}`;
    activeSub = `Session Kills: ${c.killsThisSession} · Gold: ${formatNumber(c.goldThisSession)}`;
    activeSprite = m?.spriteKey ?? 'skill_attack';
    activeTargetView = c.mode === 'dungeon' ? 'dungeons' : c.mode === 'boss' || c.mode === 'boss_rush' ? 'bosses' : 'combat';
    activePct = Math.round((c.enemyHp / Math.max(1, c.enemyMaxHp)) * 100);
  }

  const tavernReadyCount = countClaimableTavernBounties(state);
  const merchantOpen = getMerchantWindow().isOpen;
  const hasAlerts = readyPlots > 0 || emptyPlots > 0 || unopenedChests > 0 || claimableQuests > 0 || rebirthReady || Boolean(state.slayerTask) || tavernReadyCount > 0 || merchantOpen;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Hero & Active Task Banner */}
      {state.characterCreated && !state.raceId && (
        <div
          className="panel"
          style={{
            borderColor: 'var(--border-gold)',
            background: 'linear-gradient(135deg, rgba(212,168,79,0.12), rgba(149,100,237,0.10))',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ margin: 0, color: 'var(--gold-bright)' }}>
                ✦ Choose Your Permanent Hero Race
              </h3>
              <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
                Legacy save bonus: pick your hero&apos;s heritage once. Bonuses are permanent and carry over every Rebirth!
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--text-dim)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={applyRacialFace}
                  onChange={(e) => setApplyRacialFace(e.target.checked)}
                />
                <span>Switch portrait to a matching {RACES_BY_ID[pendingRaceId].name} face</span>
              </label>
              <button type="button" className="btn btn-gold" onClick={() => chooseRaceOnce(pendingRaceId, applyRacialFace)}>
                Lock In {RACES_BY_ID[pendingRaceId].icon} {RACES_BY_ID[pendingRaceId].name}
              </button>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8 }}>
            {RACE_LIST.map((r) => {
              const active = pendingRaceId === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`card ${active ? 'active-card' : ''}`}
                  onClick={() => setPendingRaceId(r.id)}
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    padding: '9px 11px',
                    borderColor: active ? r.accent : undefined,
                    borderWidth: active ? 2 : 1,
                    background: active ? `${r.accent}18` : undefined,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 3,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                    <strong style={{ fontSize: 12.5, color: active ? r.accent : 'var(--text-main)' }}>
                      {r.icon} {r.name}
                    </strong>
                    {active && <span className="badge" style={{ fontSize: 9.5, color: r.accent, borderColor: r.accent }}>Selected</span>}
                  </div>
                  <div style={{ fontSize: 11, color: r.accent, fontWeight: 600 }}>{r.bonusLabel}</div>
                  <div style={{ fontSize: 10.5, color: 'var(--text-dim)', lineHeight: 1.25 }}>{r.lore}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="page-header" style={{ alignItems: 'stretch', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: '1 1 280px' }}>
          <button
            type="button"
            onClick={() => setShowCharacterEditor(true)}
            title="Click to customize hero portrait & name"
            aria-label="Customize hero portrait & name"
            style={{
              width: 72,
              height: 72,
              padding: 0,
              borderRadius: 12,
              overflow: 'hidden',
              border: '2px solid var(--border-gold)',
              flexShrink: 0,
              cursor: 'pointer',
              background: 'var(--bg-deep)',
            }}
          >
            <img src={heroPortrait} alt={state.characterName} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                Thornkeep Overview
              </span>
              {state.raceId && RACES_BY_ID[state.raceId] && (() => {
                const r = RACES_BY_ID[state.raceId!];
                return (
                  <span
                    className="badge"
                    title={`${r.name} — ${r.bonusLabel}`}
                    style={{ fontSize: 10.5, padding: '1px 7px', color: r.accent, borderColor: r.accent, background: `${r.accent}18` }}
                  >
                    {r.icon} {r.name}
                  </span>
                );
              })()}
              {(() => {
                const modeBadge = getGameModeBadge(state.gameMode, state.hardcoreFallen);
                if (state.gameMode === 'standard' && !state.hardcoreFallen) return null;
                return (
                  <span
                    className="badge"
                    style={{ fontSize: 10.5, padding: '1px 7px', color: modeBadge.color, borderColor: modeBadge.border, background: modeBadge.bg }}
                  >
                    {modeBadge.icon} {modeBadge.label}
                  </span>
                );
              })()}
            </div>
            <h1 className="page-title" style={{ marginTop: 1, display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
              <span>{state.characterName}</span>
              {(() => {
                const eqTitle = getEquippedTitle(state);
                if (!eqTitle) return null;
                return (
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: eqTitle.color, fontFamily: 'var(--font-sans)' }}>
                    «{eqTitle.label}»
                  </span>
                );
              })()}
            </h1>
            <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-gold tabular">Total Lv {state.metaTotalLevel}</span>
              <span className="badge badge-violet tabular">Combat Lv {state.metaCombatLevel}</span>
              <span className="badge badge-unique tabular">★ Uniques {uniquesFound}/{UNIQUE_DROP_ITEMS.length}</span>
              <span
                className="badge tabular"
                title="Open Time counts only while the game window is open. Total Time includes offline progress across all Rebirths."
                style={{ cursor: 'help' }}
              >
                ⏱ Open {formatDuration(state.activeOpenPlaytimeMs ?? 0)} · Total{' '}
                {formatDuration(Math.max(state.totalPlaytimeMs ?? 0, state.activeOpenPlaytimeMs ?? 0))}
              </span>
            </div>
          </div>
        </div>

        <div
          style={{
            flex: '1 1 320px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 10,
            background: 'rgba(0,0,0,0.32)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sprite spriteKey={activeSprite} size={32} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 13.5, color: activeTargetView ? 'var(--gold-bright)' : 'var(--text-main)' }}>
                {activeLabel}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{activeSub}</div>
            </div>
          </div>
          {state.activeCombat && (
            <div className="bar-track" style={{ height: 6 }}>
              <div className="bar-fill" style={{ width: `${activePct}%`, background: 'linear-gradient(90deg, #cf4455, #e67653)' }} />
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {activeTargetView ? (
              <>
                <button type="button" className="btn btn-sm btn-gold" onClick={() => setView(activeTargetView!)}>
                  Go to Activity <ArrowRight size={12} />
                </button>
                <button type="button" className="btn btn-sm" onClick={stopActivity}>
                  <Square size={11} /> Stop
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn-sm btn-gold" onClick={() => setView('combat')}>
                  <Swords size={12} /> Fight Monsters
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setView('mining')}>
                  Mine Ores
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setView('smithing')}>
                  Smelt Bars
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Early-Game Quick-Start Guide Strip (visible until all 10 steps done or dismissed) */}
      {!hideQuickGuide && nextGuideStep && (
        <div
          className="panel"
          style={{
            padding: '12px 16px',
            borderColor: 'var(--border-gold)',
            background: 'linear-gradient(90deg, rgba(212,168,79,0.12), rgba(52,194,125,0.06))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: '1 1 300px', minWidth: 0 }}>
            <Sprite spriteKey={nextGuideStep.sprite} size={38} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                <BookOpen size={14} color="var(--gold-bright)" />
                <span style={{ fontWeight: 800, fontSize: 12.5, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Early-Game Guide ({guideDoneCount}/{EARLY_GAME_STEPS.length})
                </span>
                <span style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--text-main)' }}>
                  Next: {nextGuideStep.title}
                </span>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 2 }}>{nextGuideStep.tip}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-sm btn-gold" onClick={() => setView(nextGuideStep.targetView)}>
              {nextGuideStep.actionLabel} <ArrowRight size={12} />
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setView('guide')}>
              Full Guide
            </button>
            <button type="button" className="btn btn-sm" onClick={() => updateSettings({ hideOnboardingGuide: true })} title="Hide from Overview (re-enable anytime in Settings)">
              Hide Guide
            </button>
          </div>
        </div>
      )}

      {/* Actionable Alerts */}
      <div className="panel" style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: hasAlerts ? 10 : 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Compass size={15} color="var(--gold-bright)" />
            <span style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Action Alerts
            </span>
            {!hasAlerts && collectReadyCount === 0 && (
              <span className="badge badge-safe" style={{ marginLeft: 4 }}>All Caught Up</span>
            )}
          </div>
          {collectReadyCount > 0 && (
            <button type="button" className="btn btn-sm btn-emerald" onClick={collectAllReady}>
              <Sparkles size={12} /> Collect All Ready ({collectReadyCount})
            </button>
          )}
        </div>

        {hasAlerts && (
          <div className="alert-strip">
            {readyPlots > 0 && (
              <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderColor: 'rgba(52,194,125,0.5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sprout size={18} color="#5ce09d" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>{readyPlots} Crop{readyPlots > 1 ? 's' : ''} Ready</div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Farming plots ready to harvest</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 5 }}>
                  <button type="button" className="btn btn-sm btn-emerald" onClick={harvestAllPlots}>Harvest</button>
                  <button type="button" className="btn btn-sm" onClick={() => setView('cultivating')}>Open</button>
                </div>
              </div>
            )}

            {emptyPlots > 0 && (
              <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderColor: 'rgba(242,204,118,0.52)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sprout size={18} color="var(--gold-bright)" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>{emptyPlots} Empty Farming Plot{emptyPlots > 1 ? 's' : ''}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Plant seeds to grow in parallel</div>
                  </div>
                </div>
                <button type="button" className="btn btn-sm btn-gold" onClick={() => setView('cultivating')}>Plant</button>
              </div>
            )}

            {merchantOpen && (
              <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderColor: 'rgba(242,204,118,0.65)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={18} color="var(--gold-bright)" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>🛒 Traveling Merchant In Town!</div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>5 rotating deals &amp; 2× Gold buyback open now</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-gold"
                  onClick={() => {
                    useGameStore.getState().setShopTab('caravan');
                    setView('shop');
                  }}
                >
                  Visit
                </button>
              </div>
            )}

            {tavernReadyCount > 0 && (
              <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderColor: 'rgba(94,240,162,0.5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ScrollText size={18} color="#5ce09d" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>{tavernReadyCount} Tavern Bounty Ready</div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Claim Seals, Threads &amp; Chests at the Notice Board</div>
                  </div>
                </div>
                <button type="button" className="btn btn-sm btn-emerald" onClick={() => setView('tavern')}>Claim</button>
              </div>
            )}

            {unopenedChests > 0 && (
              <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderColor: 'rgba(149,100,237,0.5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <PackageOpen size={18} color="#c4a4fa" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>{unopenedChests} Unopened Chest{unopenedChests > 1 ? 's' : ''}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Open them in your Vault</div>
                  </div>
                </div>
                <button type="button" className="btn btn-sm btn-violet" onClick={() => setView('bank')}>Open Vault</button>
              </div>
            )}

            {claimableQuests > 0 && (
              <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderColor: 'rgba(52,194,125,0.5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ScrollText size={18} color="#5ce09d" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>{claimableQuests} Quest{claimableQuests > 1 ? 's' : ''} Ready</div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Claim your gold & shard rewards</div>
                  </div>
                </div>
                <button type="button" className="btn btn-sm btn-emerald" onClick={() => setView('quests')}>Claim</button>
              </div>
            )}

            {rebirthReady && (
              <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderColor: 'rgba(212,168,79,0.65)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={18} color="var(--gold-bright)" />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 12.5 }}>Rebirth Available!</div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Ascend for permanent Rebirth Shards</div>
                  </div>
                </div>
                <button type="button" className="btn btn-sm btn-gold" onClick={() => setView('rebirth')}>Altar</button>
              </div>
            )}

            {state.slayerTask && (() => {
              const target = MONSTERS[state.slayerTask.monsterId];
              const isBoss = Boolean(state.slayerTask.isBossContract);
              return (
                <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Trophy size={18} color="#e089b4" />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 12.5 }}>
                        {isBoss ? 'Boss Contract' : 'Bounty'}: {target?.name ?? 'Monster'} ({state.slayerTask.progress}/{state.slayerTask.required})
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                        Reward:{' '}
                        {isBoss
                          ? `👑 ${(state.slayerTask.rewardSeals ?? 3) + getWorldTierDef(state.worldTier, state.rebirthCount).bonusSeals + (state.sovereignUpgrades?.sovSealTithe ?? 0)} Sovereign Seals`
                          : `${state.slayerTask.rewardCoins} Bounty Marks`}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-gold"
                    onClick={() => {
                      if (state.slayerTask?.isBossContract && state.slayerTask.bossId) {
                        startWorldBoss(state.slayerTask.bossId);
                      } else if (target) {
                        startZoneCombat(target.zoneId, target.id);
                      }
                    }}
                  >
                    Hunt
                  </button>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Main Quick-Jump Hub */}
      <div className="home-grid">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sprite spriteKey="skill_attack" size={38} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--gold-bright)' }}>Battle & Loot Hunts</div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                {formatNumber(state.totalKills)} total kills · Unique gear: {uniquesFound}/{UNIQUE_DROP_ITEMS.length}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
            <button type="button" className="btn btn-sm btn-gold" onClick={() => setView('combat')}>Combat Zones</button>
            <button type="button" className="btn btn-sm" onClick={() => setView('dungeons')}>Dungeons</button>
            <button type="button" className="btn btn-sm btn-crimson" onClick={() => setView('bosses')}>World Bosses</button>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sprite spriteKey="sys_chest" size={38} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--gold-bright)' }}>Bank, Forge & Gear</div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                {Object.keys(state.bank).length}/{state.maxBankSlots} slots · {state.bank.mat_refine_stone ?? 0} Refine Stones
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
            <button type="button" className="btn btn-sm btn-gold" onClick={() => setView('bank')}>Open Bank</button>
            <button type="button" className="btn btn-sm btn-violet" onClick={() => setView('forge')}>The Forge</button>
            <button type="button" className="btn btn-sm" onClick={() => setView('shop')}>QoL Shop</button>
            <button type="button" className="btn btn-sm" onClick={() => setView('guide')}>Gameplay Guide</button>
          </div>
        </div>
      </div>

      {/* Personal Records & Titles Summary Card */}
      <div className="panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Trophy size={16} color="var(--gold-bright)" />
            <strong style={{ fontSize: 13, color: 'var(--gold-bright)' }}>Titles &amp; Records</strong>
          </div>
          <span className="badge badge-gold tabular">
            Titles {getUnlockedTitles(state).length}/{HERO_TITLES.length}
          </span>
          <span className="badge tabular">
            Max Hit: {formatNumber(state.personalRecords?.biggestHit ?? 0)}
          </span>
          <span className="badge badge-safe tabular">
            Best Streak: {formatNumber(Math.max(state.bestKillStreak ?? 0, state.personalRecords?.longestKillStreak ?? 0))}
          </span>
          <span className="badge badge-violet tabular">
            Best Floor: {Math.max(state.personalRecords?.highestDungeonFloor ?? 0, ...Object.values(state.dungeonBestFloors ?? {}), 0)}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm btn-gold" onClick={() => setShowTitlesModal(true)}>
            Titles ({getUnlockedTitles(state).length}/{HERO_TITLES.length})
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setView('stats')}>
            Personal Records <ArrowRight size={12} />
          </button>
        </div>
      </div>

      {/* Quick Skill Grid */}
      <div className="panel">
        <div style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>
          Quick-Jump Skills
        </div>
        <div className="quick-skill-grid">
          {QUICK_SKILLS.map((sid) => {
            const def = SKILLS[sid];
            const lvl = state.skills[sid].level;
            const isAct = state.activeTask?.skillId === sid;
            return (
              <button
                key={sid}
                type="button"
                className={`card ${isAct ? 'active-card' : ''}`}
                style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left', cursor: 'pointer', padding: '10px 12px' }}
                onClick={() => setView(sid)}
              >
                <Sprite spriteKey={`skill_${sid}`} size={30} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 12.5, color: isAct ? 'var(--gold-bright)' : 'var(--text-main)' }}>
                    {def.name}
                  </div>
                  <div className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                    Lv {lvl} / 100 {isAct ? '· LIVE' : ''}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Keyboard Shortcuts Footer */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 13, color: 'var(--text-muted)', padding: '0 4px' }}>
        <span>Shortcuts:</span>
        <span><kbd className="kbd-chip">H</kbd> Overview</span>
        <span><kbd className="kbd-chip">G</kbd> Guide</span>
        <span><kbd className="kbd-chip">C</kbd> Combat</span>
        <span><kbd className="kbd-chip">B</kbd> Bank</span>
        <span><kbd className="kbd-chip">F</kbd> Forge</span>
        <span><kbd className="kbd-chip">M</kbd> Mining</span>
        <span><kbd className="kbd-chip">S</kbd> Smithing</span>
      </div>
    </div>
  );
};
