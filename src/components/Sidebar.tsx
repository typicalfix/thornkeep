import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen, Pin, Search, X } from 'lucide-react';
import { ITEMS } from '../data/items';
import { CHALLENGES, getChallengeProgress } from '../data/rebirthMechanics';
import { canAwakenPet } from '../data/petSystems';
import { countClaimableTavernBounties } from '../data/tavernSystems';
import { getQuestProgress, isQuestAvailableForRebirth, PETS, QUESTS } from '../data/realmSystems';
import { getNextSkillMilestoneProgress } from '../data/badges';
import { isFeatureUnlocked } from '../data/progressionUnlocks';
import { SKILLS, SKILLS_BY_CATEGORY } from '../data/skills';
import { getMaxActivePrayers } from '../data/supportSystems';
import { skillProgressPct } from '../data/xp';
import { getActiveCombatXpSkills } from '../engine/combatEngine';
import { CRAFT_GEAR_SKILLS, getCraftableUpgradeSummary } from '../engine/itemHelpers';
import { useGameStore } from '../engine/gameStore';
import { getOwnedQty } from '../engine/skillEngine';
import type { CombatXpSkill, SkillId, ViewId } from '../types/game';
import { Sprite } from './Sprite';

type GroupKey = 'adventure' | 'combat' | 'gathering' | 'artisan' | 'support';

export const Sidebar: React.FC = React.memo(() => {
  const state = useGameStore((s) => s.state);
  const view = useGameStore((s) => s.view);
  const setView = useGameStore((s) => s.setView);
  const setShowTitlesModal = useGameStore((s) => s.setShowTitlesModal);
  const togglePinView = useGameStore((s) => s.togglePinView);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const sidebarCollapsed = Boolean(state.settings.sidebarCollapsed);
  const milestoneSummary = useMemo(() => getNextSkillMilestoneProgress(state), [state.skills]);
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Partial<Record<GroupKey, boolean>>>({});

  const pinnedViews = state.pinnedViews ?? [];

  const q = search.trim().toLowerCase();
  const toggleGroup = (g: GroupKey) => setCollapsed((prev) => ({ ...prev, [g]: !prev[g] }));
  const isOpen = (g: GroupKey) => Boolean(q) || !collapsed[g];

  const readyPlots = state.cultivatingPlots.filter((p) => p.unlocked && p.ready).length;
  const emptyPlots = state.cultivatingPlots.filter((p) => p.unlocked && !p.seedId).length;
  const activeCombatXpSkills = state.activeCombat ? getActiveCombatXpSkills(state) : [];
  const unopenedChests = useMemo(
    () =>
      Object.entries(state.bank).reduce((acc, [id, qty]) => (qty > 0 && ITEMS[id]?.kind === 'chest' ? acc + qty : acc), 0) +
      Object.entries(state.inventory ?? {}).reduce((acc, [id, qty]) => (qty > 0 && ITEMS[id]?.kind === 'chest' ? acc + qty : acc), 0),
    [state.bank, state.inventory],
  );
  const refineStones = getOwnedQty(state, 'mat_refine_stone');
  const claimableQuests = useMemo(
    () =>
      QUESTS.filter((qd) => !state.claimedQuests.includes(qd.id) && isQuestAvailableForRebirth(qd, state.rebirthCount) && getQuestProgress(state, qd) >= qd.target).length +
      CHALLENGES.filter((ch) => !(state.claimedChallenges ?? []).includes(ch.id) && (!ch.rebirthReq || state.rebirthCount >= ch.rebirthReq) && getChallengeProgress(state, ch) >= ch.target).length,
    [
      state.claimedQuests,
      state.claimedChallenges,
      state.metaTotalLevel,
      state.totalKills,
      state.totalCrafts,
      state.totalChestsOpened,
      state.totalItemsSalvaged,
      state.totalFarmHarvests,
      state.bonesOffered,
      state.rebirthCount,
      state.discoveredItems.length,
      state.bossKills,
      state.dungeonBestFloors,
      state.ownedPets.length,
      state.slotEmpowerLevels,
      state.activeRebirthTrials,
    ],
  );

  const readyEggsCount = (state.incubatorSlots ?? []).filter((sl) => sl.eggId && sl.ready).length;
  const readyAwakenCount = state.ownedPets.filter((pid) => {
    const p = PETS.find((x) => x.id === pid);
    return p ? canAwakenPet(state, p).ok : false;
  }).length;
  const petsBadge =
    readyEggsCount > 0
      ? `🥚 ${readyEggsCount}!`
      : readyAwakenCount > 0
        ? `✦ ${readyAwakenCount}!`
        : `${state.ownedPets.length}/${PETS.length}`;
  const petsBadgeClass = readyEggsCount > 0 ? 'badge-violet' : readyAwakenCount > 0 ? 'badge-gold' : 'badge-gold';

  const tavernClaims = countClaimableTavernBounties(state);

  const activeCombatBadge = state.activeCombat
    ? state.activeCombat.mode === 'boss_rush'
      ? { badge: `W${(state.activeCombat.bossRushIndex ?? 0) + 1}/${state.activeCombat.bossRushTotal ?? 6}`, badgeClass: 'badge-violet' }
      : state.activeCombat.mode === 'dungeon'
        ? { badge: `F${state.activeCombat.dungeonFloor}`, badgeClass: 'badge-violet' }
        : state.activeCombat.mode === 'boss'
          ? { badge: 'BOSS', badgeClass: 'badge-lethal' }
          : { badge: 'LIVE', badgeClass: 'badge-safe' }
    : null;
  const totalQuestClaims = claimableQuests + (isFeatureUnlocked(state, 'tavern') ? tavernClaims : 0);

  const adventureItems: Array<{ id: ViewId; label: string; sprite: string; tip: string; badge?: string; badgeClass?: string }> = [
    { id: 'home', label: 'Overview', sprite: 'app_icon', tip: 'Summary dashboard, alerts, and next recommended steps (H)' },
    {
      id: 'combat',
      label: 'Combat',
      sprite: 'skill_attack',
      tip: 'Fight monsters, climb Endless Dungeons, challenge World Bosses & complete Bounties (C)',
      badge: activeCombatBadge?.badge,
      badgeClass: activeCombatBadge?.badgeClass,
    },
    {
      id: 'bank',
      label: 'Bank & Gear',
      sprite: 'sys_chest',
      tip: 'Manage items, custom auto-tag tabs, and Equipment Sets (B)',
      badge: unopenedChests > 0 ? `${unopenedChests} 📦` : `${Object.keys(state.bank).length}`,
      badgeClass: unopenedChests > 0 ? 'badge-violet' : 'badge-gold',
    },
    {
      id: 'forge',
      label: 'Forge',
      sprite: 'skill_smithing',
      tip: 'Refine gear up to +20 (+25 at R2 / +30 at R10) & empower slots (F)',
      badge: refineStones > 0 ? `${refineStones}` : undefined,
      badgeClass: 'badge-gold',
    },
    { id: 'factions', label: 'Factions', sprite: 'sys_factions', tip: 'Swear an Oath to 1 of 4 Great Houses and earn permanent Rank passives' },
    { id: 'pets', label: 'Pets', sprite: 'pet_ember_fox', tip: 'Hatch Mystery Eggs, Awaken Bond-10 pets & fight beside companions', badge: petsBadge, badgeClass: petsBadgeClass },
    {
      id: 'quests',
      label: 'Quests',
      sprite: 'item_rune',
      tip: 'Claim Daily/Weekly Tavern Bounties, guided quests, permanent challenges, uniques & achievements',
      badge: totalQuestClaims > 0 ? `${totalQuestClaims}` : undefined,
      badgeClass: 'badge-safe',
    },
  ];

  const filterLabel = (label: string) => !q || label.toLowerCase().includes(q);

  const renderSkillNav = (sid: SkillId) => {
    if (sid === 'beastcraft' && !isFeatureUnlocked(state, sid)) return null;
    const def = SKILLS[sid];
    if (!filterLabel(def.name)) return null;
    const s = state.skills[sid];
    const pct = skillProgressPct(s.xp, s.level);
    const isActiveTask = state.activeTask?.skillId === sid;
    const isCombatSkill = def.category === 'combat' && Boolean(state.activeCombat);
    const isActivePrayer = sid === 'prayer' && state.activePrayers.length > 0;
    const craftUpgradeCount =
      CRAFT_GEAR_SKILLS.has(sid as 'smithing' | 'fletching' | 'crafting')
        ? getCraftableUpgradeSummary(state, sid as 'smithing' | 'fletching' | 'crafting').count
        : 0;
    const readyExpeditions =
      sid === 'beastcraft' && Array.isArray(state.beastExpeditions)
        ? state.beastExpeditions.filter((sl) => sl.missionId && sl.ready).length
        : 0;
    const isTraining = isActiveTask || isActivePrayer || (isCombatSkill && activeCombatXpSkills.includes(sid as CombatXpSkill));
    return (
      <div key={sid} className="nav-item-wrap">
        <button
          type="button"
          className={`nav-item ${view === sid ? 'active' : ''} ${isTraining ? 'nav-item-training' : ''}`}
          title={`${def.description} (Right-click to pin/unpin)`}
          onClick={() => setView(def.category === 'combat' && sid !== 'prayer' ? 'combat' : sid)}
          onContextMenu={(e) => {
            e.preventDefault();
            togglePinView(sid);
          }}
        >
          <Sprite spriteKey={`skill_${sid}`} size={30} />
          <span className="nav-item-label">{def.name}</span>
          {readyExpeditions > 0 && (
            <span className="badge badge-safe" style={{ fontSize: 11, padding: '1px 5px' }}>
              {readyExpeditions} READY
            </span>
          )}
          {sid === 'cultivating' && readyPlots > 0 && (
            <span className="badge badge-safe" style={{ fontSize: 11, padding: '1px 5px' }}>
              {readyPlots} READY
            </span>
          )}
          {sid === 'cultivating' && readyPlots === 0 && emptyPlots > 0 && (
            <span className="badge badge-gold" style={{ fontSize: 11, padding: '1px 5px' }} title={`${emptyPlots} unlocked plot(s) are empty`}>
              {emptyPlots} empty
            </span>
          )}
          {isActivePrayer && (
            <span className="badge badge-gold tabular" style={{ fontSize: 10.5, padding: '1px 5px' }} title="Active Blessings">
              {state.activePrayers.length}/{getMaxActivePrayers(state)}
            </span>
          )}
          {craftUpgradeCount > 0 && (
            <span
              className="badge badge-safe tabular"
              style={{ fontSize: 10.5, padding: '1px 5px', fontWeight: 800 }}
              title={`${craftUpgradeCount} craftable gear upgrade${craftUpgradeCount === 1 ? '' : 's'} ready with your current materials!`}
            >
              ▲ {craftUpgradeCount}
            </span>
          )}
          {isTraining && <span className="active-dot" />}
          <span className={`nav-item-level tabular ${s.level >= 100 ? 'level-max' : ''}`}>{s.level}</span>
          {state.settings.showSkillProgressBars !== false && (
            <span className="nav-progress">
              <div style={{ width: `${pct}%`, background: def.accentColor }} />
            </span>
          )}
        </button>
        <button
          type="button"
          className={`pin-btn ${pinnedViews.includes(sid) ? 'pinned' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            togglePinView(sid);
          }}
          title={pinnedViews.includes(sid) ? `Unpin ${def.name}` : `Pin ${def.name} to top`}
          aria-label={`Pin ${def.name}`}
        >
          <Pin size={12} />
        </button>
      </div>
    );
  };

  const renderGroupHeader = (key: GroupKey, label: string) => {
    const open = isOpen(key);
    return (
      <button type="button" className="sidebar-group-btn" onClick={() => toggleGroup(key)}>
        <span>{label}</span>
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
    );
  };

  const unlockedAdventure = adventureItems.filter((it) => isFeatureUnlocked(state, it.id));
  const lockedAdventureCount = adventureItems.length - unlockedAdventure.length;
  const filteredAdventure = unlockedAdventure.filter((it) => filterLabel(it.label));
  const combatSkills = SKILLS_BY_CATEGORY.combat.map(renderSkillNav).filter(Boolean);
  const gatheringSkills = SKILLS_BY_CATEGORY.gathering.map(renderSkillNav).filter(Boolean);
  const artisanSkills = SKILLS_BY_CATEGORY.artisan.map(renderSkillNav).filter(Boolean);
  const supportSkills = SKILLS_BY_CATEGORY.support.map(renderSkillNav).filter(Boolean);

  if (sidebarCollapsed) {
    const railSkillIds: SkillId[] = [
      ...SKILLS_BY_CATEGORY.combat,
      ...SKILLS_BY_CATEGORY.gathering,
      ...SKILLS_BY_CATEGORY.artisan,
      ...SKILLS_BY_CATEGORY.support,
    ].filter((sid) => sid !== 'beastcraft' || isFeatureUnlocked(state, sid));

    return (
      <aside className="sidebar sidebar-collapsed" aria-label="Compact Navigation Sidebar">
        <button
          type="button"
          className="sidebar-collapse-btn"
          onClick={() => updateSettings({ sidebarCollapsed: false })}
          title="Expand left sidebar"
          aria-label="Expand left sidebar"
          style={{ width: 44, height: 34, marginBottom: 2 }}
        >
          <PanelLeftOpen size={17} />
        </button>
        {unlockedAdventure.map((it) => {
          const isAdvActive =
            view === it.id ||
            (it.id === 'combat' && (view === 'dungeons' || view === 'bosses')) ||
            (it.id === 'quests' && view === 'tavern');
          const hasAlert = Boolean(
            (it.id === 'quests' && totalQuestClaims > 0) ||
            (it.id === 'pets' && (readyEggsCount > 0 || readyAwakenCount > 0)) ||
            (it.id === 'bank' && unopenedChests > 0) ||
            (it.id === 'combat' && activeCombatBadge),
          );
          return (
            <button
              key={it.id}
              type="button"
              className={`sidebar-rail-btn ${isAdvActive ? 'active' : ''}`}
              onClick={() => setView(it.id)}
              title={`${it.label}${it.badge ? ` (${it.badge})` : ''} — ${it.tip}`}
              aria-label={it.label}
            >
              <Sprite spriteKey={it.sprite} size={30} />
              {hasAlert && <span className="sidebar-rail-dot" />}
            </button>
          );
        })}
        <div className="sidebar-rail-divider" />
        {railSkillIds.map((sid) => {
          const def = SKILLS[sid];
          const s = state.skills[sid];
          const isTraining =
            state.activeTask?.skillId === sid ||
            (sid === 'prayer' && state.activePrayers.length > 0) ||
            (def.category === 'combat' && Boolean(state.activeCombat) && activeCombatXpSkills.includes(sid as CombatXpSkill));
          return (
            <button
              key={sid}
              type="button"
              className={`sidebar-rail-btn ${view === sid ? 'active' : ''} ${isTraining ? 'training' : ''}`}
              onClick={() => setView(def.category === 'combat' && sid !== 'prayer' ? 'combat' : sid)}
              title={`${def.name} Lv ${s.level} — ${def.description}`}
              aria-label={`${def.name} Level ${s.level}`}
            >
              <Sprite spriteKey={`skill_${sid}`} size={28} />
              <span className={`sidebar-rail-lvl tabular ${s.level >= 100 ? 'level-max' : ''}`}>
                {s.level}
              </span>
              {isTraining && <span className="sidebar-rail-dot" />}
            </button>
          );
        })}
      </aside>
    );
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-top-row">
        <div className="sidebar-search-wrap">
          <Search size={15} className="sidebar-search-icon" />
          <input
            type="text"
            className="sidebar-search"
            placeholder="Search skills & pages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search navigation"
          />
          {search && (
            <button type="button" className="sidebar-search-clear" onClick={() => setSearch('')} aria-label="Clear search">
              <X size={12} />
            </button>
          )}
        </div>
        <button
          type="button"
          className="sidebar-collapse-btn"
          onClick={() => updateSettings({ sidebarCollapsed: true })}
          title="Collapse left sidebar to compact icon rail"
          aria-label="Collapse left sidebar"
        >
          <PanelLeftClose size={16} />
        </button>
      </div>

      {filteredAdventure.length > 0 && (
        <>
          {renderGroupHeader('adventure', 'Adventure')}
          {isOpen('adventure') &&
            filteredAdventure.map((it) => {
              const isAdvActive =
                view === it.id ||
                (it.id === 'combat' && (view === 'dungeons' || view === 'bosses')) ||
                (it.id === 'quests' && view === 'tavern');
              return (
              <div key={it.id} className="nav-item-wrap">
                <button
                  type="button"
                  className={`nav-item nav-item-adventure ${isAdvActive ? 'active' : ''}`}
                  title={`${it.tip} (Right-click to pin/unpin)`}
                  onClick={() => setView(it.id)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    togglePinView(it.id);
                  }}
                >
                  <Sprite spriteKey={it.sprite} size={30} />
                  <span className="nav-item-label">{it.label}</span>
                  {it.badge && (
                    <span className={`badge ${it.badgeClass ?? 'badge-gold'} tabular`} style={{ fontSize: 12, padding: '2px 7px' }}>
                      {it.badge}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  className={`pin-btn ${pinnedViews.includes(it.id) ? 'pinned' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePinView(it.id);
                  }}
                  title={pinnedViews.includes(it.id) ? `Unpin ${it.label}` : `Pin ${it.label} to top`}
                  aria-label={`Pin ${it.label}`}
                >
                  <Pin size={12} />
                </button>
              </div>
              );
            })}
          {isOpen('adventure') && !q && lockedAdventureCount > 0 && (
            <div
              style={{
                padding: '4px 10px',
                fontSize: 11,
                color: 'var(--text-muted)',
                fontStyle: 'italic',
              }}
              title="More Adventure features unlock automatically as you level up (or enable Show All in Settings)."
            >
              🔒 {lockedAdventureCount} more unlock as you level
            </div>
          )}
        </>
      )}

      {(combatSkills.length > 0 || gatheringSkills.length > 0 || artisanSkills.length > 0 || supportSkills.length > 0) && !q && (
        <div
          className="card"
          title={
            milestoneSummary.allCompleted
              ? 'All 22 skills reached Level 100! Click header to view Skill Milestones & Badges.'
              : `Next All-Skills Milestone: All Lv ${milestoneSummary.targetLevel} (${milestoneSummary.metCount}/${milestoneSummary.totalCount})${milestoneSummary.lowestSkills.length > 0 ? `\nLowest: ${milestoneSummary.lowestSkills.map((s) => `${s.name} ${s.level}`).join(', ')}` : ''}\nReward: ${milestoneSummary.badge.perkLabel ?? milestoneSummary.badge.label}`
          }
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 5,
            margin: '8px 4px 2px',
            padding: '8px 10px',
            textAlign: 'left',
            borderColor: milestoneSummary.allCompleted ? 'rgba(124,246,255,0.55)' : 'rgba(212,168,79,0.38)',
            background: milestoneSummary.allCompleted ? 'rgba(124,246,255,0.08)' : 'rgba(212,168,79,0.07)',
          }}
        >
          <button
            type="button"
            onClick={() => setShowTitlesModal(true, 'badges')}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 12,
              fontWeight: 700,
              color: milestoneSummary.allCompleted ? '#7cf6ff' : 'var(--gold-bright)',
              background: 'transparent',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              width: '100%',
              textAlign: 'left',
            }}
          >
            <span>
              {milestoneSummary.badge.icon} {milestoneSummary.allCompleted ? 'All Lv 100 Complete!' : `All Lv ${milestoneSummary.targetLevel}`}
            </span>
            <span className="tabular">{milestoneSummary.metCount}/{milestoneSummary.totalCount}</span>
          </button>
          <div style={{ height: 5, borderRadius: 999, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.round((milestoneSummary.metCount / milestoneSummary.totalCount) * 100)}%`,
                height: '100%',
                background: milestoneSummary.allCompleted ? '#7cf6ff' : 'var(--gold-bright)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
          {!milestoneSummary.allCompleted && milestoneSummary.lowestSkills[0] && (() => {
            const lowest = milestoneSummary.lowestSkills[0];
            const isCombatStat =
              lowest.skillId === 'attack' ||
              lowest.skillId === 'defence' ||
              lowest.skillId === 'ranged' ||
              lowest.skillId === 'magic' ||
              lowest.skillId === 'hitpoints' ||
              lowest.skillId === 'slayer';
            return (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Lowest: {lowest.name} {lowest.level}
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-gold"
                  style={{ fontSize: 10, padding: '1px 6px', lineHeight: 1.35, flexShrink: 0 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setView(isCombatStat ? 'combat' : lowest.skillId);
                  }}
                  title={`Go to ${lowest.name} (Lv ${lowest.level})`}
                >
                  Go →
                </button>
              </div>
            );
          })()}
        </div>
      )}

      {combatSkills.length > 0 && (
        <>
          {renderGroupHeader('combat', `Combat (${SKILLS_BY_CATEGORY.combat.length})`)}
          {isOpen('combat') && combatSkills}
        </>
      )}

      {gatheringSkills.length > 0 && (
        <>
          {renderGroupHeader('gathering', `Gathering (${SKILLS_BY_CATEGORY.gathering.length})`)}
          {isOpen('gathering') && gatheringSkills}
        </>
      )}

      {artisanSkills.length > 0 && (
        <>
          {renderGroupHeader('artisan', `Artisan (${SKILLS_BY_CATEGORY.artisan.length})`)}
          {isOpen('artisan') && artisanSkills}
        </>
      )}

      {supportSkills.length > 0 && (
        <>
          {renderGroupHeader('support', `Support (${supportSkills.length})`)}
          {isOpen('support') && supportSkills}
        </>
      )}
    </aside>
  );
});
