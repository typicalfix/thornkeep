import React, { useEffect, useState } from 'react';
import { Clock, Swords, Trophy } from 'lucide-react';
import { ALL_MONSTERS, WORLD_BOSSES } from '../data/combat';
import { ALL_ITEMS, ITEMS, UNIQUE_DROP_ITEMS } from '../data/items';
import { isTreasureTrailReadyToClaim, TREASURE_MAP_TIER_ORDER, TREASURE_MAP_TIERS } from '../data/treasureMaps';
import { CHALLENGES, getChallengeProgress } from '../data/rebirthMechanics';
import { getFeatureUnlockInfo, isFeatureUnlocked } from '../data/progressionUnlocks';
import { countClaimableTavernBounties, getMsUntilNextUtcDay, getMsUntilNextUtcWeek } from '../data/tavernSystems';
import { ACHIEVEMENTS, getQuestProgress, isQuestAvailableForRebirth, QUESTS } from '../data/realmSystems';
import { SKILLS } from '../data/skills';
import { formatDuration, formatNumber } from '../data/xp';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import type { ItemDef, QuestDef, ViewId } from '../types/game';
import { getEffectiveUniqueDropChance } from '../engine/combatEngine';
import { findEnemyDropSources, formatEnemyDropSourceLines } from '../engine/itemHelpers';
import { getOwnedQty } from '../engine/skillEngine';
import { getCachedUiModifiers } from '../engine/modifiers';
import { Sprite } from './Sprite';
import { TavernView } from './TavernView';
import { Tooltip } from './Tooltip';

export function resolveQuestDestination(q: QuestDef): { view: ViewId; label: string } {
  if (q.kind === 'skill_level' && q.skillId) {
    const skName = SKILLS[q.skillId]?.name ?? q.skillId;
    return { view: q.skillId, label: `Go to ${skName}` };
  }
  switch (q.kind) {
    case 'boss_kill':
    case 'pinnacle_boss_kills':
      return { view: 'bosses', label: 'Go to World Bosses' };
    case 'dungeon_floor':
      return { view: 'dungeons', label: 'Go to Dungeons' };
    case 'kills':
    case 'goblin_kills':
      return { view: 'combat', label: 'Go to Combat' };
    case 'pet_count':
      return { view: 'pets', label: 'Go to Pets' };
    case 'faction_rank':
      return { view: 'factions', label: 'Go to Great Houses' };
    case 'salvage_count':
      return { view: 'salvaging', label: 'Go to Salvaging' };
    case 'craft_count':
      return { view: 'smithing', label: 'Go to Forging' };
    case 'unique_count':
    case 'shiny_count':
      return { view: 'collection', label: 'Go to Collection' };
    case 'chest_count':
      return { view: 'bank', label: 'Go to Bank' };
    case 'farm_harvests':
      return { view: 'cultivating', label: 'Go to Farming' };
    case 'agility_trials':
      return { view: 'agility', label: 'Go to Acrobatics' };
    case 'bone_offerings':
      return { view: 'prayer', label: 'Go to Blessings' };
    case 'slot_empower_total':
      return { view: 'forge', label: 'Go to Forge' };
    case 'skilling_pieces_count':
      return { view: 'shop', label: 'Go to Shop' };
    case 'rebirth_count':
      return { view: 'rebirth', label: 'Go to Rebirth' };
    case 'gold_earned':
      return { view: 'thieving', label: 'Go to Heisting' };
    case 'total_level':
    default:
      return { view: 'home', label: 'Go to Overview' };
  }
}

function uniqueStatsPreview(item: ItemDef): string {
  const parts: string[] = [];
  const s = item.stats;
  if (s?.attackBonus) parts.push(`+${s.attackBonus} ATK`);
  if (s?.strengthBonus) parts.push(`+${s.strengthBonus} STR`);
  if (s?.rangedAttack) parts.push(`+${s.rangedAttack} R.ATK`);
  if (s?.magicAttack) parts.push(`+${s.magicAttack} M.ATK`);
  if (s?.magicDamagePct) parts.push(`+${s.magicDamagePct}% M.DMG`);
  if (s?.defenceBonus) parts.push(`+${s.defenceBonus} DEF`);
  if (s?.damageReduction) parts.push(`+${s.damageReduction}% DR`);
  if (s?.maxHpBonus) parts.push(`+${s.maxHpBonus} HP`);
  const m = item.modifiers;
  if (m?.damagePct) parts.push(`+${m.damagePct}% DMG`);
  if (m?.critChancePct) parts.push(`+${m.critChancePct}% Crit`);
  if (m?.lifestealPct) parts.push(`+${m.lifestealPct}% LS`);
  if (m?.goldPct) parts.push(`+${m.goldPct}% Gold`);
  if (m?.dropRatePct) parts.push(`+${m.dropRatePct}% Drop`);
  if (m?.globalXpPct) parts.push(`+${m.globalXpPct}% XP`);
  return parts.join(' · ');
}

export type QuestsCodexTab = 'quests' | 'bounties' | 'challenges' | 'maps' | 'uniques' | 'achievements';

export const QuestsCodexView: React.FC<{ initialTab?: QuestsCodexTab }> = ({ initialTab = 'quests' }) => {
  const {
    state,
    setView,
    claimQuest,
    claimChallenge,
    claimAllReadyChallenges,
    startZoneCombat,
    startWorldBoss,
    startTreasureMap,
    claimTreasureTrail,
    abandonTreasureTrail,
    openChest,
    updateSettings,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      claimQuest: s.claimQuest,
      claimChallenge: s.claimChallenge,
      claimAllReadyChallenges: s.claimAllReadyChallenges,
      startZoneCombat: s.startZoneCombat,
      startWorldBoss: s.startWorldBoss,
      startTreasureMap: s.startTreasureMap,
      claimTreasureTrail: s.claimTreasureTrail,
      abandonTreasureTrail: s.abandonTreasureTrail,
      openChest: s.openChest,
      updateSettings: s.updateSettings,
    })),
  );
  const [tab, setTab] = useState<QuestsCodexTab>(initialTab);
  const [clockNow, setClockNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setClockNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  const mods = getCachedUiModifiers(state);
  const bountiesUnlocked = isFeatureUnlocked(state, 'tavern');
  const bountiesReq = getFeatureUnlockInfo('tavern')?.requirementLabel ?? 'Total Lv 35';
  const tavernClaims = countClaimableTavernBounties(state);
  const [questFilter, setQuestFilter] = useState<'all' | 'ready' | 'active' | 'claimed'>('all');
  const [chFilter, setChFilter] = useState<'all' | 'ready' | 'combat' | 'skilling' | 'economy' | 'rebirth'>('all');
  const hideClaimedQuests = Boolean(state.settings.hideClaimedQuests);
  const hideCompletedChallenges = Boolean(state.settings.hideCompletedChallenges);
  const hideFoundUniques = Boolean(state.settings.hideFoundUniques);
  const hideUnlockedAchievements = Boolean(state.settings.hideUnlockedAchievements);

  const uniquesFound = UNIQUE_DROP_ITEMS.filter((u) => state.discoveredItems.includes(u.id)).length;
  const eligibleQuests = QUESTS.filter((q) => isQuestAvailableForRebirth(q, state.rebirthCount));
  const eligibleChallenges = CHALLENGES.filter((ch) => !ch.rebirthReq || state.rebirthCount >= ch.rebirthReq);
  const claimedEligibleQuests = eligibleQuests.filter((q) => state.claimedQuests.includes(q.id)).length;
  const readyQuestCount = eligibleQuests.filter((q) => !state.claimedQuests.includes(q.id) && getQuestProgress(state, q) >= q.target).length;
  const claimedCh = state.claimedChallenges ?? [];
  const claimedEligibleCh = eligibleChallenges.filter((ch) => claimedCh.includes(ch.id)).length;
  const readyChCount = eligibleChallenges.filter(
    (ch) => !claimedCh.includes(ch.id) && getChallengeProgress(state, ch) >= ch.target,
  ).length;

  const filteredChallenges = eligibleChallenges.filter((ch) => {
    const done = claimedCh.includes(ch.id);
    if (hideCompletedChallenges && done) return false;
    if (chFilter === 'all') return true;
    if (chFilter === 'ready') {
      return !done && getChallengeProgress(state, ch) >= ch.target;
    }
    return ch.category === chFilter;
  }).sort((a, b) => {
    const aDone = claimedCh.includes(a.id);
    const bDone = claimedCh.includes(b.id);
    const aReady = !aDone && getChallengeProgress(state, a) >= a.target;
    const bReady = !bDone && getChallengeProgress(state, b) >= b.target;
    return Number(bReady) - Number(aReady) || Number(aDone) - Number(bDone);
  });

  const filteredQuests = eligibleQuests.filter((q) => {
    const claimed = state.claimedQuests.includes(q.id);
    if (hideClaimedQuests && claimed && questFilter !== 'claimed') return false;
    const ready = !claimed && getQuestProgress(state, q) >= q.target;
    if (questFilter === 'ready') return ready;
    if (questFilter === 'active') return !claimed && !ready;
    if (questFilter === 'claimed') return claimed;
    return true;
  }).sort((a, b) => {
    const aClaimed = state.claimedQuests.includes(a.id);
    const bClaimed = state.claimedQuests.includes(b.id);
    const aReady = !aClaimed && getQuestProgress(state, a) >= a.target;
    const bReady = !bClaimed && getQuestProgress(state, b) >= b.target;
    const aPct = Math.min(1, getQuestProgress(state, a) / Math.max(1, a.target));
    const bPct = Math.min(1, getQuestProgress(state, b) / Math.max(1, b.target));
    return Number(bReady) - Number(aReady) || Number(aClaimed) - Number(bClaimed) || bPct - aPct;
  });

  const handleHuntSource = (sourceName: string) => {
    const wb = WORLD_BOSSES.find((b) => b.name === sourceName);
    if (wb) {
      startWorldBoss(wb.id);
      return;
    }
    const mon = ALL_MONSTERS.find((m) => m.name === sourceName && !m.isBoss);
    if (mon) {
      startZoneCombat(mon.zoneId, mon.id);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sprite spriteKey="item_rune" size={48} />
          <div>
            <h1 className="page-title">Quests, Challenges &amp; Codex</h1>
            <p className="page-subtitle">
              Track Daily &amp; Weekly Tavern Bounties, quests, permanent challenges, achievements, and all {UNIQUE_DROP_ITEMS.length} monster-exclusive unique relics!
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-gold tabular">Quests: {claimedEligibleQuests}/{eligibleQuests.length}</span>
              <span className="badge badge-safe tabular">Challenges: {claimedEligibleCh}/{eligibleChallenges.length}</span>
              <span className="badge badge-unique tabular">★ Uniques: {uniquesFound}/{UNIQUE_DROP_ITEMS.length}</span>
              <span className="badge badge-violet tabular">Achievements: {state.unlockedAchievements.length}/{ACHIEVEMENTS.length}</span>
              <button
                type="button"
                className="badge badge-safe tabular"
                style={{ cursor: 'pointer', border: '1px solid rgba(92,224,157,0.45)' }}
                onClick={() => setView('collection')}
                title="Open full Collection Log & Item Codex (L)"
              >
                Collection: {state.discoveredItems.filter((id) => Boolean(ITEMS[id] && !ITEMS[id].isShiny && !ITEMS[id].isEternal)).length}/{ALL_ITEMS.length} →
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs-row">
        <button type="button" className={`tab-btn ${tab === 'quests' ? 'active' : ''}`} onClick={() => setTab('quests')}>
          Guided Quests{readyQuestCount > 0 ? ` (${readyQuestCount})` : ''}
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'bounties' ? 'active' : ''}`}
          disabled={!bountiesUnlocked && tab !== 'bounties'}
          style={!bountiesUnlocked && tab !== 'bounties' ? { opacity: 0.55, cursor: 'not-allowed' } : undefined}
          title={
            !bountiesUnlocked && tab !== 'bounties'
              ? `Unlocks at ${bountiesReq} (or enable Show All in Settings)`
              : `Daily resets in ${formatDuration(getMsUntilNextUtcDay(clockNow))} · Weekly resets in ${formatDuration(getMsUntilNextUtcWeek(clockNow))} (+25% Ember Surge Charge each!)`
          }
          onClick={() => (bountiesUnlocked || tab === 'bounties') && setTab('bounties')}
        >
          {bountiesUnlocked || tab === 'bounties'
            ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <span>Daily &amp; Weekly Bounties{tavernClaims > 0 ? ` (${tavernClaims})` : ''}</span>
                <span className="tabular" style={{ opacity: 0.82, fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                  · <Clock size={10} /> {formatDuration(getMsUntilNextUtcDay(clockNow))}
                </span>
              </span>
            )
            : `Bounties 🔒 (${bountiesReq})`}
        </button>
        <button type="button" className={`tab-btn ${tab === 'challenges' ? 'active' : ''}`} onClick={() => setTab('challenges')}>
          <Trophy size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Challenges ({claimedEligibleCh}/{eligibleChallenges.length}){readyChCount > 0 ? ` · ${readyChCount}!` : ''}
        </button>
        {(() => {
          const mapReady = isTreasureTrailReadyToClaim(state.activeTreasureTrail);
          const totalMaps = TREASURE_MAP_TIER_ORDER.reduce((sum, tk) => sum + getOwnedQty(state, TREASURE_MAP_TIERS[tk].mapItemId), 0);
          return (
            <button type="button" className={`tab-btn ${tab === 'maps' ? 'active' : ''}`} onClick={() => setTab('maps')}>
              🗺 Treasure Maps{mapReady ? ' · READY!' : totalMaps > 0 ? ` (${totalMaps})` : ''}
            </button>
          );
        })()}
        <button type="button" className={`tab-btn ${tab === 'uniques' ? 'active' : ''}`} onClick={() => setTab('uniques')}>
          ★ Unique Drops ({uniquesFound}/{UNIQUE_DROP_ITEMS.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'achievements' ? 'active' : ''}`} onClick={() => setTab('achievements')}>Achievements</button>
        <button type="button" className="tab-btn" onClick={() => setView('collection')} title="Open full Collection Log & Item Codex (L)">Collection Log →</button>
      </div>

      {tab === 'bounties' && <TavernView embedded />}

      {tab === 'quests' && (
        <div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
            {([
              ['all', `All (${eligibleQuests.length})`],
              ['ready', `Ready (${readyQuestCount})`],
              ['active', 'In Progress'],
              ['claimed', `Claimed (${claimedEligibleQuests})`],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`btn btn-sm ${questFilter === key ? (key === 'ready' ? 'btn-emerald' : 'btn-gold') : ''}`}
                onClick={() => setQuestFilter(key)}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              className={`btn btn-sm ${hideClaimedQuests ? 'btn-violet' : ''}`}
              onClick={() => updateSettings({ hideClaimedQuests: !hideClaimedQuests })}
            >
              {hideClaimedQuests ? 'Showing Unclaimed Only' : 'Hide Claimed'}
            </button>
            {readyQuestCount > 0 && (
              <button
                type="button"
                className="btn btn-sm btn-emerald"
                style={{ marginLeft: 'auto' }}
                onClick={() => {
                  for (const q of eligibleQuests) {
                    if (!state.claimedQuests.includes(q.id) && getQuestProgress(state, q) >= q.target) {
                      claimQuest(q.id);
                    }
                  }
                }}
              >
                Claim All Ready ({readyQuestCount})
              </button>
            )}
          </div>
          <div className="grid-2">
            {filteredQuests.map((q) => {
              const prog = getQuestProgress(state, q);
              const claimed = state.claimedQuests.includes(q.id);
              const unlocked = !q.rebirthReq || state.rebirthCount >= q.rebirthReq;
              const ready = unlocked && prog >= q.target && !claimed;
              return (
                <div key={q.id} className={`card ${ready ? 'active-card' : ''}`} style={{ opacity: unlocked ? 1 : 0.62 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700, color: claimed ? 'var(--emerald)' : 'var(--gold-bright)' }}>
                        {q.title} {claimed ? '✓' : ''}
                        {q.rebirthReq && <span className="badge badge-violet" style={{ marginLeft: 6, fontSize: 11 }}>R{q.rebirthReq}+</span>}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{q.description}</div>
                      <div className="tabular" style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                        Progress: {Math.min(prog, q.target)} / {q.target} · Reward: {formatNumber(q.rewardGold)}g
                        {q.rewardSlayerCoins ? ` + ${q.rewardSlayerCoins} BM` : ''}
                        {q.rewardRebirthShards ? ` + ${q.rewardRebirthShards} Shards` : ''}
                        {q.rewardFrenzySec ? ` + ${q.rewardFrenzySec}s Surge!` : ''}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
                      {!claimed && unlocked && !ready && (() => {
                        const dest = resolveQuestDestination(q);
                        return (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => setView(dest.view)}
                          >
                            {dest.label} →
                          </button>
                        );
                      })()}
                      <button type="button" className={`btn btn-sm ${ready ? 'btn-emerald' : ''}`} disabled={!ready} onClick={() => claimQuest(q.id)}>
                        {claimed ? 'Claimed' : !unlocked ? `R${q.rebirthReq}+` : ready ? 'Claim!' : `${Math.round(Math.min(100, (prog / Math.max(1, q.target)) * 100))}%`}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'challenges' && (
        <div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
            {([
              ['all', `All (${eligibleChallenges.length})`],
              ['ready', `Ready (${readyChCount})`],
              ['combat', 'Combat'],
              ['skilling', 'Skilling'],
              ['economy', 'Economy'],
              ...(state.rebirthCount >= 1 ? ([['rebirth', 'Ascended (R1+)']] as const) : []),
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`btn btn-sm ${chFilter === key ? (key === 'ready' ? 'btn-emerald' : 'btn-gold') : ''}`}
                onClick={() => setChFilter(key)}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              className={`btn btn-sm ${hideCompletedChallenges ? 'btn-violet' : ''}`}
              onClick={() => updateSettings({ hideCompletedChallenges: !hideCompletedChallenges })}
            >
              {hideCompletedChallenges ? 'Hiding Completed' : 'Hide Completed'}
            </button>
            {readyChCount > 0 && (
              <button
                type="button"
                className="btn btn-sm btn-emerald"
                style={{ marginLeft: 'auto' }}
                onClick={claimAllReadyChallenges}
              >
                Claim All Ready ({readyChCount})
              </button>
            )}
          </div>
          <div className="grid-2">
            {filteredChallenges.map((ch) => {
              const prog = getChallengeProgress(state, ch);
              const claimed = claimedCh.includes(ch.id);
              const unlocked = !ch.rebirthReq || state.rebirthCount >= ch.rebirthReq;
              const ready = unlocked && !claimed && prog >= ch.target;
              const pct = Math.min(100, Math.round((prog / Math.max(1, ch.target)) * 100));
              return (
                <div
                  key={ch.id}
                  className={`card ${ready ? 'active-card' : claimed ? 'rarity-legendary' : ''}`}
                  style={{ opacity: unlocked ? 1 : 0.62, display: 'flex', flexDirection: 'column', gap: 6 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700, color: claimed ? 'var(--emerald)' : ch.category === 'rebirth' ? '#d8c0ff' : 'var(--gold-bright)' }}>
                        {ch.title} {claimed ? '✓' : ''}
                        {ch.rebirthReq && <span className="badge badge-violet" style={{ marginLeft: 6, fontSize: 11 }}>R{ch.rebirthReq}+</span>}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{ch.description}</div>
                    </div>
                    <button type="button" className={`btn btn-sm ${ready ? 'btn-emerald' : ''}`} disabled={!ready} onClick={() => claimChallenge(ch.id)}>
                      {claimed ? 'Claimed' : !unlocked ? `R${ch.rebirthReq}+` : ready ? 'Claim!' : `${pct}%`}
                    </button>
                  </div>
                  <div className="bar-track" style={{ height: 6 }}>
                    <div
                      className="bar-fill"
                      style={{
                        width: `${pct}%`,
                        background: claimed ? 'var(--emerald)' : 'linear-gradient(90deg, var(--gold), var(--violet))',
                      }}
                    />
                  </div>
                  <div className="tabular" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-muted)', flexWrap: 'wrap', gap: 6 }}>
                    <span>{Math.min(prog, ch.target)} / {ch.target}</span>
                    <span style={{ color: '#5ce09d' }}>
                      Permanent: {ch.rewardLabel} · +{formatNumber(ch.rewardGold)}g
                      {ch.rewardRebirthShards ? ` · +${ch.rewardRebirthShards} Shards` : ''}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'maps' && (() => {
        const trail = state.activeTreasureTrail;
        const readyToClaim = isTreasureTrailReadyToClaim(trail);
        const tierMeta = trail ? TREASURE_MAP_TIERS[trail.tier] : null;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h3 style={{ margin: 0, color: 'var(--gold-bright)', fontSize: 16 }}>🗺 Treasure Maps &amp; Clue Trails</h3>
                <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--text-dim)' }}>
                  Follow 3 cross-skill clues to unearth stackable Buried Hoards! Maps drop from combat, skilling, and Wandering Ambushes.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className="badge badge-gold tabular">Maps Completed: {state.treasureMapsCompleted ?? 0}</span>
                <span className="badge badge-violet tabular">Ambushes Won: {state.ambushesDefeated ?? 0}</span>
              </div>
            </div>

            {trail && tierMeta && (
              <div className="panel" style={{ borderColor: readyToClaim ? 'var(--emerald)' : tierMeta.color, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sprite spriteKey="item_rune" size={28} />
                    <div>
                      <strong style={{ color: tierMeta.color, fontSize: 14.5 }}>Active Trail: {tierMeta.name}</strong>
                      <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                        Progress: {Math.min(trail.currentStepIndex, trail.steps.length)} / {trail.steps.length} Clues Solved
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {readyToClaim && (
                      <button type="button" className="btn btn-gold" onClick={claimTreasureTrail}>
                        Dig Up Buried Hoard!
                      </button>
                    )}
                    <button type="button" className="btn btn-sm btn-crimson" onClick={abandonTreasureTrail}>
                      Abandon Trail
                    </button>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                  {trail.steps.map((step, idx) => {
                    const done = idx < trail.currentStepIndex || step.progress >= step.target;
                    const isCurrent = idx === trail.currentStepIndex && !done;
                    const pct = Math.min(100, Math.round((step.progress / Math.max(1, step.target)) * 100));
                    return (
                      <div
                        key={idx}
                        className="card"
                        style={{
                          borderColor: done ? 'var(--emerald)' : isCurrent ? tierMeta.color : 'var(--border-subtle)',
                          opacity: done || isCurrent ? 1 : 0.62,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <strong style={{ fontSize: 12.5, color: done ? '#6ef0b4' : isCurrent ? 'var(--text-main)' : 'var(--text-dim)' }}>
                            {done ? '✓ ' : isCurrent ? '▸ ' : ''}{idx + 1}. {step.label}
                          </strong>
                        </div>
                        <div className="bar-track" style={{ height: 6 }}>
                          <div className="bar-fill" style={{ width: `${pct}%`, background: done ? 'var(--emerald)' : tierMeta.color }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5 }}>
                          <span className="tabular" style={{ color: 'var(--text-dim)' }}>{step.progress} / {step.target}</span>
                          {isCurrent && (
                            <button type="button" className="btn btn-sm btn-gold" style={{ fontSize: 11, padding: '2px 8px' }} onClick={() => setView(step.targetView)}>
                              Go →
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid-3">
              {TREASURE_MAP_TIER_ORDER.map((tk) => {
                const td = TREASURE_MAP_TIERS[tk];
                const mapQty = getOwnedQty(state, td.mapItemId);
                const hoardQty = getOwnedQty(state, td.hoardItemId);
                const mapItem = ITEMS[td.mapItemId];
                const hoardItem = ITEMS[td.hoardItemId];
                return (
                  <div key={tk} className="card" style={{ borderColor: mapQty > 0 || hoardQty > 0 ? td.color : undefined, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Sprite spriteKey={mapItem?.spriteKey ?? 'item_rune'} filter={mapItem?.spriteFilter} size={36} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ color: td.color, fontSize: 14 }}>{td.name}</strong>
                        <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)' }}>Owned: {mapQty}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-dim)', lineHeight: 1.4 }}>
                      Reward: <strong>1× {hoardItem?.name}</strong>, +{formatNumber(td.bonusGold)}g, +{td.bonusStones} Stones{td.sovereignSeals > 0 ? `, +${td.sovereignSeals} Sovereign Seal` : ''}
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-gold"
                      disabled={mapQty <= 0 || Boolean(trail)}
                      onClick={() => startTreasureMap(tk)}
                    >
                      {trail ? 'Trail Active' : mapQty > 0 ? `Start ${td.shortLabel} Trail` : 'Find Map to Start'}
                    </button>
                    {hoardQty > 0 && (
                      <div style={{ display: 'flex', gap: 6, paddingTop: 6, borderTop: '1px solid var(--border-muted)', alignItems: 'center', flexWrap: 'wrap' }}>
                        <Sprite spriteKey={hoardItem?.spriteKey ?? 'item_chest'} filter={hoardItem?.spriteFilter} size={22} />
                        <span className="tabular" style={{ fontSize: 12, color: 'var(--gold-bright)', flex: 1 }}>{hoardQty}× Hoard</span>
                        <button type="button" className="btn btn-sm btn-violet" onClick={() => openChest(td.hoardItemId, 1, (state.bank[td.hoardItemId] ?? 0) > 0 ? 'bank' : 'inventory')}>
                          Open 1
                        </button>
                        {hoardQty > 1 && (
                          <button type="button" className="btn btn-sm btn-emerald" onClick={() => openChest(td.hoardItemId, hoardQty, (state.bank[td.hoardItemId] ?? 0) > 0 ? 'bank' : 'inventory')}>
                            All ({hoardQty})
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {tab === 'uniques' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, color: 'var(--text-dim)' }}>
              Includes <strong>❖ Pinnacle Ultra-Uniques</strong> (&lt;1% drop chance, Rebirth-safe!).
            </span>
            <button
              type="button"
              className={`btn btn-sm ${hideFoundUniques ? 'btn-violet' : ''}`}
              onClick={() => updateSettings({ hideFoundUniques: !hideFoundUniques })}
            >
              {hideFoundUniques ? 'Hiding Found' : 'Hide Found'}
            </button>
          </div>
          <div className="grid-3">
          {UNIQUE_DROP_ITEMS.filter((item) => !hideFoundUniques || !state.discoveredItems.includes(item.id)).map((item) => {
            const found = state.discoveredItems.includes(item.id);
            const srcName = item.uniqueDropFrom ?? '';
            const preview = uniqueStatsPreview(item);
            const dropSources = findEnemyDropSources(item.id);
            const primarySrc = dropSources[0];
            const fmtPct = (c: number) => `${(c * 100).toFixed(c < 0.01 ? 2 : 1)}%`;
            const baseChance = primarySrc?.chance ?? 0;
            const effChance = primarySrc
              ? getEffectiveUniqueDropChance(state, item.id, baseChance, mods, {
                  bossId: primarySrc.bossId,
                  monsterId: primarySrc.monsterId,
                })
              : 0;
            const oddsN = effChance > 0 ? Math.max(1, Math.round(1 / effChance)) : 0;
            return (
              <div key={item.id} className={`card rarity-${item.rarity}`} style={{ opacity: found ? 1 : 0.82 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={46} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: item.isPinnacle ? '#ff8ef0' : `var(--rarity-${item.rarity})` }}>
                      {item.isPinnacle ? '❖ ' : '★ '}{item.name}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                      From: <strong>{srcName}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                      {item.isPinnacle && (
                        <span className="badge badge-pinnacle" style={{ fontSize: 10.5 }}>❖ PINNACLE</span>
                      )}
                      {primarySrc && baseChance > 0 && (
                        <Tooltip
                          title={`Drop Chance: ${item.name}`}
                          accent={item.isPinnacle ? '#ff8ef0' : '#f2cc76'}
                          lines={[
                            `Base Drop Rate: ${fmtPct(baseChance)} (1 in ${Math.max(1, Math.round(1 / baseChance))})`,
                            `Effective Rate: ${fmtPct(effChance)} (~1 in ${oddsN})`,
                            item.isPinnacle
                              ? 'Scales with Pinnacle Luck & Boss Attunement (hard-capped below 1%).'
                              : 'Scales with Drop Rate, Bestiary mastery, and Unique Compass.',
                          ]}
                        >
                          <span className="badge badge-gold tabular" style={{ fontSize: 10.5, cursor: 'help' }}>
                            {Math.abs(effChance - baseChance) >= 0.0005
                              ? `Drop: ${fmtPct(baseChance)} → ${fmtPct(effChance)} eff.`
                              : `Drop: ${fmtPct(baseChance)} (1 in ${oddsN})`}
                          </span>
                        </Tooltip>
                      )}
                      <span className={`badge ${found ? 'badge-safe' : 'badge-unique'}`} style={{ fontSize: 11 }}>
                        {found ? 'Collected ✓' : 'Not Found'}
                      </span>
                      {item.levelReq && item.skillReq && (
                        <span className={`badge ${state.skills[item.skillReq].level >= item.levelReq ? 'badge-safe' : 'badge-lethal'}`} style={{ fontSize: 11 }}>
                          REQ: {item.skillReq.slice(0, 3).toUpperCase()} {item.levelReq}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {preview && (
                  <div style={{ fontSize: 13, color: '#f6d37f', marginTop: 8 }}>{preview}</div>
                )}
                {item.uniqueEffect && (
                  <div style={{ fontSize: 13, color: '#d4b8ff', marginTop: 4 }}>
                    ⚡ <strong>{item.uniqueEffect.name}:</strong> {item.uniqueEffect.description}
                  </div>
                )}
                <div style={{ fontSize: 12, color: 'var(--emerald)', marginTop: 3 }}>
                  ★ Standalone Unique Relic (mix freely with 2-pc / 3-pc set bonuses)
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>{item.description}</div>
                <Tooltip
                  title={`Drop Sources: ${item.name}`}
                  accent="#f2cc76"
                  lines={[
                    ...formatEnemyDropSourceLines(item.id, 3),
                    'Click to jump straight to this enemy and highlight it.',
                  ]}
                >
                  <button
                    type="button"
                    className="btn btn-sm btn-gold"
                    style={{ width: '100%', marginTop: 9 }}
                    onClick={() => {
                      const top = findEnemyDropSources(item.id)[0];
                      if (top) {
                        useGameStore.getState().focusCombatEnemy({
                          zoneId: top.zoneId,
                          monsterId: top.monsterId,
                          bossId: top.bossId,
                        });
                      } else {
                        handleHuntSource(srcName);
                      }
                    }}
                  >
                    <Swords size={12} /> Hunt {srcName}
                  </button>
                </Tooltip>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {tab === 'achievements' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
            <button
              type="button"
              className={`btn btn-sm ${hideUnlockedAchievements ? 'btn-violet' : ''}`}
              onClick={() => updateSettings({ hideUnlockedAchievements: !hideUnlockedAchievements })}
            >
              {hideUnlockedAchievements ? 'Hiding Unlocked' : 'Hide Unlocked'}
            </button>
          </div>
          <div className="grid-3">
          {ACHIEVEMENTS.filter((ach) => !hideUnlockedAchievements || !state.unlockedAchievements.includes(ach.id)).map((ach) => {
            const unlocked = state.unlockedAchievements.includes(ach.id);
            return (
              <div key={ach.id} className={`card ${unlocked ? 'rarity-legendary' : ''}`} style={{ opacity: unlocked ? 1 : 0.6 }}>
                <div style={{ fontWeight: 700, color: unlocked ? 'var(--gold-bright)' : 'var(--text-dim)' }}>
                  {unlocked ? '★ ' : ''}{ach.title}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-dim)', margin: '4px 0' }}>{ach.description}</div>
                <div style={{ fontSize: 13, color: '#5ce09d' }}>{ach.bonusLabel}</div>
              </div>
            );
          })}
          </div>
        </div>
      )}

    </div>
  );
};
