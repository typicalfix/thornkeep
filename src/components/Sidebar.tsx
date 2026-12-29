import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Pin, Search, X } from 'lucide-react';
import { ALL_ITEMS, ITEMS } from '../data/items';
import { CHALLENGES, getChallengeProgress } from '../data/rebirthMechanics';
import { canAwakenPet } from '../data/petSystems';
import { countClaimableTavernBounties, getMerchantWindow } from '../data/tavernSystems';
import { getQuestProgress, isQuestAvailableForRebirth, PETS, QUESTS } from '../data/realmSystems';
import { SKILLS, SKILLS_BY_CATEGORY } from '../data/skills';
import { getMaxActivePrayers } from '../data/supportSystems';
import { skillProgressPct } from '../data/xp';
import { getActiveCombatXpSkills } from '../engine/combatEngine';
import { useGameStore } from '../engine/gameStore';
import { getOwnedQty } from '../engine/skillEngine';
import type { CombatXpSkill, SkillId, ViewId } from '../types/game';
import { Sprite } from './Sprite';

type GroupKey = 'adventure' | 'combat' | 'gathering' | 'artisan' | 'support';

export const Sidebar: React.FC = React.memo(() => {
  const state = useGameStore((s) => s.state);
  const view = useGameStore((s) => s.view);
  const setView = useGameStore((s) => s.setView);
  const togglePinView = useGameStore((s) => s.togglePinView);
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

  const adventureItems: Array<{ id: ViewId; label: string; sprite: string; tip: string; badge?: string; badgeClass?: string }> = [
    { id: 'home', label: 'Overview', sprite: 'app_icon', tip: 'Summary dashboard, alerts, and next recommended steps (H)' },
    { id: 'combat', label: 'Combat Zones', sprite: 'skill_attack', tip: 'Fight monsters, complete Bounties, and use Combat Blessings (C)', badge: state.activeCombat?.mode === 'zone' ? 'LIVE' : undefined, badgeClass: 'badge-safe' },
    { id: 'dungeons', label: 'Endless Dungeons', sprite: 'skill_slayer', tip: 'Climb infinite scaled floors with guardians and checkpoints', badge: state.activeCombat?.mode === 'dungeon' ? `F${state.activeCombat.dungeonFloor}` : undefined, badgeClass: 'badge-violet' },
    {
      id: 'bosses',
      label: 'World Bosses',
      sprite: 'boss_morvane',
      tip: 'Challenge 2-phase mythic bosses & Boss Rush Gauntlet for rare weapons & Sovereign Seals',
      badge:
        state.activeCombat?.mode === 'boss_rush'
          ? `W${(state.activeCombat.bossRushIndex ?? 0) + 1}/${state.activeCombat.bossRushTotal ?? 6}`
          : state.activeCombat?.mode === 'boss'
            ? 'LIVE'
            : undefined,
      badgeClass: state.activeCombat?.mode === 'boss_rush' ? 'badge-violet' : 'badge-lethal',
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
      label: 'Upgrade Forge',
      sprite: 'skill_smithing',
      tip: 'Refine gear up to +20 (+25 at R2 / +30 at R10) & empower slots (F)',
      badge: refineStones > 0 ? `${refineStones}` : undefined,
      badgeClass: 'badge-gold',
    },
    { id: 'shop', label: 'Upgrade Shop', sprite: 'item_gold', tip: 'Buy permanent Gold QoL upgrades and Hunting Trophy relics' },
    {
      id: 'tavern',
      label: 'Tavern & Caravan',
      sprite: 'item_chest',
      tip: 'Daily & Weekly Notice Board bounties plus the Traveling Merchant caravan',
      badge: (() => {
        const claims = countClaimableTavernBounties(state);
        if (claims > 0) return `✓ ${claims}`;
        return getMerchantWindow().isOpen ? 'OPEN' : undefined;
      })(),
      badgeClass: countClaimableTavernBounties(state) > 0 ? 'badge-gold' : 'badge-safe',
    },
    { id: 'factions', label: 'Factions', sprite: 'sys_factions', tip: 'Swear an Oath to 1 of 4 Great Houses and earn permanent Rank passives' },
    { id: 'pets', label: 'Pets', sprite: 'pet_ember_fox', tip: 'Hatch Mystery Eggs, Awaken Bond-10 pets & fight beside companions', badge: petsBadge, badgeClass: petsBadgeClass },
    {
      id: 'quests',
      label: 'Quests',
      sprite: 'item_rune',
      tip: 'Claim guided quests, permanent challenges, unique checklists, achievements & Item Codex',
      badge: claimableQuests > 0 ? `${claimableQuests}` : undefined,
      badgeClass: 'badge-safe',
    },
    { id: 'stats', label: 'Stats & Caps', sprite: 'skill_attack', tip: 'Full stat source breakdown, diminishing returns, caps & combat DPS (K)' },
  ];

  const filterLabel = (label: string) => !q || label.toLowerCase().includes(q);

  const renderSkillNav = (sid: SkillId) => {
    const def = SKILLS[sid];
    if (!filterLabel(def.name)) return null;
    const s = state.skills[sid];
    const pct = skillProgressPct(s.xp, s.level);
    const isActiveTask = state.activeTask?.skillId === sid;
    const isCombatSkill = def.category === 'combat' && Boolean(state.activeCombat);
    const isActivePrayer = sid === 'prayer' && state.activePrayers.length > 0;
    return (
      <div key={sid} className="nav-item-wrap">
        <button
          type="button"
          className={`nav-item ${view === sid ? 'active' : ''}`}
          title={`${def.description} (Right-click to pin/unpin)`}
          onClick={() => setView(def.category === 'combat' && sid !== 'prayer' ? 'combat' : sid)}
          onContextMenu={(e) => {
            e.preventDefault();
            togglePinView(sid);
          }}
        >
          <Sprite spriteKey={`skill_${sid}`} size={26} />
          <span className="nav-item-label">{def.name}</span>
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
          {(isActiveTask || isActivePrayer || (isCombatSkill && activeCombatXpSkills.includes(sid as CombatXpSkill))) && <span className="active-dot" />}
          <span className="nav-item-level tabular">{s.level}</span>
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

  const filteredAdventure = adventureItems.filter((it) => filterLabel(it.label));
  const combatSkills = SKILLS_BY_CATEGORY.combat.map(renderSkillNav).filter(Boolean);
  const gatheringSkills = SKILLS_BY_CATEGORY.gathering.map(renderSkillNav).filter(Boolean);
  const artisanSkills = SKILLS_BY_CATEGORY.artisan.map(renderSkillNav).filter(Boolean);
  const supportSkills = SKILLS_BY_CATEGORY.support.map(renderSkillNav).filter(Boolean);

  return (
    <aside className="sidebar">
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

      {filteredAdventure.length > 0 && (
        <>
          {renderGroupHeader('adventure', 'Adventure')}
          {isOpen('adventure') &&
            filteredAdventure.map((it) => (
              <div key={it.id} className="nav-item-wrap">
                <button
                  type="button"
                  className={`nav-item ${view === it.id ? 'active' : ''}`}
                  title={`${it.tip} (Right-click to pin/unpin)`}
                  onClick={() => setView(it.id)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    togglePinView(it.id);
                  }}
                >
                  <Sprite spriteKey={it.sprite} size={26} />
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
            ))}
        </>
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
          {renderGroupHeader('support', `Support (${SKILLS_BY_CATEGORY.support.length})`)}
          {isOpen('support') && supportSkills}
        </>
      )}
    </aside>
  );
});
