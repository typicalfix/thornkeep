import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Pin, Search, X } from 'lucide-react';
import { ALL_ITEMS, ITEMS } from '../data/items';
import { getQuestProgress, PETS, QUESTS } from '../data/realmSystems';
import { SKILLS, SKILLS_BY_CATEGORY } from '../data/skills';
import { skillProgressPct } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { getOwnedQty } from '../engine/skillEngine';
import type { SkillId, ViewId } from '../types/game';
import { Sprite } from './Sprite';

type GroupKey = 'adventure' | 'combat' | 'gathering' | 'artisan' | 'support';

export const Sidebar: React.FC = () => {
  const { state, view, setView, togglePinView } = useGameStore();
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Partial<Record<GroupKey, boolean>>>({});

  const pinnedViews = state.pinnedViews ?? [];

  const q = search.trim().toLowerCase();
  const toggleGroup = (g: GroupKey) => setCollapsed((prev) => ({ ...prev, [g]: !prev[g] }));
  const isOpen = (g: GroupKey) => Boolean(q) || !collapsed[g];

  const readyPlots = state.cultivatingPlots.filter((p) => p.unlocked && p.ready).length;
  const unopenedChests = useMemo(
    () =>
      Object.entries(state.bank).reduce((acc, [id, qty]) => (qty > 0 && ITEMS[id]?.kind === 'chest' ? acc + qty : acc), 0) +
      Object.entries(state.inventory ?? {}).reduce((acc, [id, qty]) => (qty > 0 && ITEMS[id]?.kind === 'chest' ? acc + qty : acc), 0),
    [state.bank, state.inventory],
  );
  const refineStones = getOwnedQty(state, 'mat_refine_stone');
  const claimableQuests = useMemo(
    () => QUESTS.filter((qd) => !state.claimedQuests.includes(qd.id) && getQuestProgress(state, qd) >= qd.target).length,
    [state],
  );

  const adventureItems: Array<{ id: ViewId; label: string; sprite: string; badge?: string; badgeClass?: string }> = [
    { id: 'home', label: 'Overview', sprite: 'app_icon' },
    { id: 'guide', label: 'Gameplay Guide', sprite: 'item_rune' },
    { id: 'combat', label: 'Combat Zones', sprite: 'skill_attack', badge: state.activeCombat?.mode === 'zone' ? 'LIVE' : undefined, badgeClass: 'badge-safe' },
    { id: 'dungeons', label: 'Endless Dungeons', sprite: 'skill_slayer', badge: state.activeCombat?.mode === 'dungeon' ? `F${state.activeCombat.dungeonFloor}` : undefined, badgeClass: 'badge-violet' },
    { id: 'bosses', label: 'World Bosses', sprite: 'boss_morvane', badge: state.activeCombat?.mode === 'boss' ? 'LIVE' : undefined, badgeClass: 'badge-lethal' },
    {
      id: 'bank',
      label: 'Bank',
      sprite: 'sys_chest',
      badge: unopenedChests > 0 ? `${unopenedChests} 📦` : `${Object.keys(state.bank).length}`,
      badgeClass: unopenedChests > 0 ? 'badge-violet' : 'badge-gold',
    },
    {
      id: 'forge',
      label: 'The Forge',
      sprite: 'skill_smithing',
      badge: refineStones > 0 ? `${refineStones}` : undefined,
      badgeClass: 'badge-gold',
    },
    {
      id: 'collection',
      label: 'Collection Log',
      sprite: 'sys_chest',
      badge: `${Math.round((state.discoveredItems.filter((id) => Boolean(ITEMS[id] && !ITEMS[id].isShiny && !ITEMS[id].isEternal)).length / Math.max(1, ALL_ITEMS.length)) * 100)}%`,
      badgeClass: 'badge-violet',
    },
    {
      id: 'log',
      label: 'Adventure Log',
      sprite: 'item_rune',
      badge: (state.adventureLog?.length ?? 0) > 0 ? `${state.adventureLog.length}` : undefined,
      badgeClass: 'badge-gold',
    },
    { id: 'shop', label: 'Shops & Trophies', sprite: 'item_gold' },
    { id: 'factions', label: 'Great Houses', sprite: 'sys_factions' },
    { id: 'pets', label: 'Pets & Companions', sprite: 'pet_ember_fox', badge: `${state.ownedPets.length}/${PETS.length}`, badgeClass: 'badge-gold' },
    {
      id: 'quests',
      label: 'Quests & Codex',
      sprite: 'item_rune',
      badge: claimableQuests > 0 ? `${claimableQuests}` : undefined,
      badgeClass: 'badge-safe',
    },
  ];

  const filterLabel = (label: string) => !q || label.toLowerCase().includes(q);

  const renderSkillNav = (sid: SkillId) => {
    const def = SKILLS[sid];
    if (!filterLabel(def.name)) return null;
    const s = state.skills[sid];
    const pct = skillProgressPct(s.xp, s.level);
    const isActiveTask = state.activeTask?.skillId === sid;
    const isCombatSkill = def.category === 'combat' && Boolean(state.activeCombat);
    return (
      <div key={sid} className="nav-item-wrap">
        <button
          type="button"
          className={`nav-item ${view === sid ? 'active' : ''}`}
          onClick={() => setView(def.category === 'combat' ? 'combat' : sid)}
        >
          <Sprite spriteKey={`skill_${sid}`} size={26} />
          <span className="nav-item-label">{def.name}</span>
          {sid === 'cultivating' && readyPlots > 0 && (
            <span className="badge badge-safe" style={{ fontSize: 10, padding: '2px 6px' }}>
              READY
            </span>
          )}
          {(isActiveTask || (isCombatSkill && sid === state.combatStyle)) && <span className="active-dot" />}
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
                  onClick={() => setView(it.id)}
                >
                  <Sprite spriteKey={it.sprite} size={26} />
                  <span className="nav-item-label">{it.label}</span>
                  {it.badge && (
                    <span className={`badge ${it.badgeClass ?? 'badge-gold'} tabular`} style={{ fontSize: 10, padding: '2px 7px' }}>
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
};
