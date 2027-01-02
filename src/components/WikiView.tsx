import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  Library,
  Search,
  Skull,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { DUNGEONS } from '../data/combat';
import { ITEMS } from '../data/items';
import { buildItemModifierBadges, buildItemStatBadges } from '../data/itemTooltip';
import { getBestiaryBonuses, getMonsterBestiaryLore } from '../data/progressionSystems';
import { RACE_LIST } from '../data/races';
import { PETS } from '../data/realmSystems';
import { SKILL_WIKI_GUIDES } from '../data/skillWikiData';
import { ALL_SKILL_IDS, SKILLS } from '../data/skills';
import { JEWEL_FAMILY_META, SOCKET_JEWELS } from '../data/socketJewels';
import {
  getWikiItemSources,
  searchWiki,
  WIKI_COUNTS,
  WIKI_MECHANICS,
  WIKI_MONSTERS,
  type WikiMonsterEntry,
} from '../data/wikiIndex';
import { formatNumber } from '../data/xp';
import { formatCombatStyleLabel } from '../engine/combatEngine';
import { useGameStore } from '../engine/gameStore';
import { useShallow } from 'zustand/react/shallow';
import type { CombatStyle, ItemDef, Rarity, SkillId } from '../types/game';
import { Sprite } from './Sprite';

type WikiTab = 'all' | 'items' | 'monsters' | 'skills' | 'companions' | 'mechanics';
type MonsterFilter = 'all' | 'monster' | 'zone_boss' | 'boss' | 'dungeons';
type ItemKindFilter = 'all' | 'weapon' | 'armor' | 'accessory' | 'resource' | 'food' | 'potion' | 'chest';

const STYLE_COLORS: Record<CombatStyle, string> = {
  melee: '#ff948b',
  ranged: '#6ceaa3',
  magic: '#cfb8ff',
};

const RARITY_FILTERS: Array<'all' | Rarity> = ['all', 'common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];

export const WikiView: React.FC = () => {
  const { state, setView, focusCombatEnemy, startZoneCombat, startWorldBoss, wikiTarget, clearWikiTarget } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      focusCombatEnemy: s.focusCombatEnemy,
      startZoneCombat: s.startZoneCombat,
      startWorldBoss: s.startWorldBoss,
      wikiTarget: s.wikiTarget,
      clearWikiTarget: s.clearWikiTarget,
    })),
  );

  const [tab, setTab] = useState<WikiTab>('all');
  const [query, setQuery] = useState('');
  const [hideSpoilers, setHideSpoilers] = useState(false);
  const [itemKind, setItemKind] = useState<ItemKindFilter>('all');
  const [itemRarity, setItemRarity] = useState<'all' | Rarity>('all');
  const [selectedItemId, setSelectedItemId] = useState<string>('bronze_sword');
  const [monsterFilter, setMonsterFilter] = useState<MonsterFilter>('all');
  const [selectedMonsterId, setSelectedMonsterId] = useState<string>('dire_wolf');
  const [selectedSkillId, setSelectedSkillId] = useState<SkillId>('smithing');
  const [mechCategory, setMechCategory] = useState<string>('all');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!wikiTarget) return;
    if (wikiTarget.tab) setTab(wikiTarget.tab);
    if (wikiTarget.skillId) setSelectedSkillId(wikiTarget.skillId);
    if (wikiTarget.itemId) setSelectedItemId(wikiTarget.itemId);
    if (wikiTarget.monsterId) setSelectedMonsterId(wikiTarget.monsterId);
    setQuery(wikiTarget.query ?? '');
    clearWikiTarget();
  }, [wikiTarget, clearWikiTarget]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const results = useMemo(
    () =>
      searchWiki(query, {
        hideSpoilers,
        rebirthCount: state.rebirthCount,
        discoveredItems: state.discoveredItems,
      }),
    [query, hideSpoilers, state.rebirthCount, state.discoveredItems],
  );

  const filteredItems = useMemo(
    () =>
      results.items.filter((it) => {
        if (itemKind !== 'all') {
          if (itemKind === 'accessory') {
            if (it.kind !== 'accessory' && it.kind !== 'cape') return false;
          } else if (it.kind !== itemKind) {
            return false;
          }
        }
        if (itemRarity !== 'all' && it.rarity !== itemRarity) return false;
        return true;
      }),
    [results.items, itemKind, itemRarity],
  );

  const filteredMonsters = useMemo(
    () =>
      monsterFilter === 'all' || monsterFilter === 'dungeons'
        ? results.monsters
        : results.monsters.filter((m) => m.kind === monsterFilter),
    [results.monsters, monsterFilter],
  );

  const activeItem: ItemDef | undefined =
    ITEMS[selectedItemId] ?? filteredItems[0] ?? results.items[0];
  const activeItemSources = useMemo(
    () => (activeItem ? getWikiItemSources(activeItem.id) : []),
    [activeItem],
  );

  const activeMonster: WikiMonsterEntry | undefined =
    WIKI_MONSTERS.find((m) => m.id === selectedMonsterId) ?? filteredMonsters[0] ?? results.monsters[0];

  const openItem = (itemId: string) => {
    setSelectedItemId(itemId);
    setTab('items');
  };

  const openMonster = (monsterId: string) => {
    setSelectedMonsterId(monsterId);
    setTab('monsters');
  };

  const totalMatches =
    results.items.length +
    results.monsters.length +
    results.actions.length +
    results.pets.length +
    results.jewels.length +
    results.races.length +
    results.mechanics.length;

  const skillActions = useMemo(
    () =>
      results.actions.filter((a) =>
        query.trim() ? true : a.skillId === selectedSkillId,
      ),
    [results.actions, selectedSkillId, query],
  );

  const selectedSkillWiki = SKILL_WIKI_GUIDES[selectedSkillId];

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'minmax(250px, 330px) minmax(0, 1fr)',
    gap: 12,
    alignItems: 'start',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Header & Instant Global Search */}
      <div className="page-header" style={{ borderColor: 'rgba(196,164,250,0.45)', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: '1 1 320px', minWidth: 0 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: 'rgba(196,164,250,0.16)',
              border: '1px solid rgba(196,164,250,0.48)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Library size={24} color="#dbc8ff" />
          </div>
          <div style={{ minWidth: 0 }}>
            <h1 className="page-title" style={{ marginBottom: 2 }}>Thornkeep Wiki &amp; Encyclopedia</h1>
            <p className="page-subtitle" style={{ fontSize: 12.5 }}>
              Live-indexed from game data: {WIKI_COUNTS.items} items · {WIKI_COUNTS.monsters} monsters &amp; bosses ·{' '}
              {WIKI_COUNTS.actions} recipes · {WIKI_COUNTS.pets} pets · {WIKI_COUNTS.mechanics} mechanics guides
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', flex: '1 1 320px', justifyContent: 'flex-end' }}>
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 380 }}>
            <Search
              size={14}
              style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }}
            />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim() && tab !== 'all' && tab !== 'items' && tab !== 'monsters' && tab !== 'skills' && tab !== 'mechanics') {
                  setTab('all');
                }
              }}
              placeholder="Search items, drops, monsters, mechanics… (/)"
              aria-label="Search Game Wiki"
              style={{
                width: '100%',
                padding: '7px 30px 7px 30px',
                borderRadius: 8,
                background: 'var(--bg-deep)',
                border: '1px solid rgba(196,164,250,0.4)',
                color: 'var(--text-main)',
                fontSize: 13,
              }}
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                style={{
                  position: 'absolute',
                  right: 6,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 3,
                  display: 'flex',
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>
          <button
            type="button"
            className={`btn btn-sm ${hideSpoilers ? 'btn-violet' : ''}`}
            onClick={() => setHideSpoilers((v) => !v)}
            title="Toggle hiding undiscovered Pinnacle relics and R1+ content"
          >
            {hideSpoilers ? <EyeOff size={13} /> : <Eye size={13} />}
            {hideSpoilers ? 'Spoilers Hidden' : 'Show All'}
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="tabs-row" style={{ marginBottom: 0 }}>
        <button type="button" className={`tab-btn ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>
          🔍 Overview {query.trim() ? `(${totalMatches})` : ''}
        </button>
        <button type="button" className={`tab-btn ${tab === 'items' ? 'active' : ''}`} onClick={() => setTab('items')}>
          🎒 Items &amp; Sources ({results.items.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'monsters' ? 'active' : ''}`} onClick={() => setTab('monsters')}>
          💀 Monsters &amp; Drops ({results.monsters.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'skills' ? 'active' : ''}`} onClick={() => setTab('skills')}>
          ⚒ Skills &amp; Recipes ({results.actions.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'companions' ? 'active' : ''}`} onClick={() => setTab('companions')}>
          🐾 Pets, Jewels &amp; Races ({results.pets.length + results.jewels.length + results.races.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'mechanics' ? 'active' : ''}`} onClick={() => setTab('mechanics')}>
          📖 Mechanics ({results.mechanics.length})
        </button>
      </div>

      {/* TAB: ALL / SEARCH OVERVIEW */}
      {tab === 'all' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {!query.trim() ? (
            <div className="grid-2">
              <div className="panel" style={{ cursor: 'pointer' }} onClick={() => setTab('items')}>
                <h3 style={{ margin: '0 0 6px', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Sparkles size={16} /> Items &amp; &ldquo;How to Get&rdquo; ({WIKI_COUNTS.items})
                </h3>
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.55 }}>
                  Reverse-indexed drop rates from every monster, boss, chest, Buried Hoard, crafting recipe, Farming crop, and shop.
                </p>
              </div>
              <div className="panel" style={{ cursor: 'pointer' }} onClick={() => setTab('monsters')}>
                <h3 style={{ margin: '0 0 6px', color: '#ff948b', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Skull size={16} /> Monsters, Bosses &amp; Dungeons ({WIKI_COUNTS.monsters})
                </h3>
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.55 }}>
                  Full stats, style weaknesses (+35% DMG counterplay), exact drop tables, and one-click Jump-to-Fight buttons.
                </p>
              </div>
              <div className="panel" style={{ cursor: 'pointer' }} onClick={() => setTab('skills')}>
                <h3 style={{ margin: '0 0 6px', color: '#6ceaa3', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Swords size={16} /> All 22 Skills &amp; Recipes ({WIKI_COUNTS.actions})
                </h3>
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.55 }}>
                  Level unlocks, XP, intervals, crafting inputs/outputs, synergies, and training tips for every skill.
                </p>
              </div>
              <div className="panel" style={{ cursor: 'pointer' }} onClick={() => setTab('mechanics')}>
                <h3 style={{ margin: '0 0 6px', color: '#dbc8ff', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <BookOpen size={16} /> Mechanics Encyclopedia ({WIKI_COUNTS.mechanics})
                </h3>
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.55 }}>
                  Combat Triangle, Danger Ratings, Emberforged/Eternal/Pinnacle gear, Forge &amp; Gem Jewels, Chest Jackpots, Bounties, Maps &amp; Rebirth.
                </p>
              </div>
            </div>
          ) : null}

          <div className="grid-2">
            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h3 style={{ margin: 0, fontSize: 14, color: 'var(--gold-bright)' }}>
                  Items ({results.items.length})
                </h3>
                {results.items.length > 0 && (
                  <button type="button" className="btn btn-sm" onClick={() => setTab('items')}>View all →</button>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {results.items.slice(0, 8).map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    className="card"
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 9px', textAlign: 'left', cursor: 'pointer' }}
                    onClick={() => openItem(it.id)}
                  >
                    <Sprite spriteKey={it.spriteKey} filter={it.spriteFilter} size={24} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 12.5, color: it.isPinnacle ? '#ff9de8' : `var(--rarity-${it.rarity})` }}>
                        {it.isPinnacle ? '❖ ' : it.uniqueDropFrom ? '★ ' : ''}{it.name}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {it.kind} · {getWikiItemSources(it.id).length} source(s)
                      </div>
                    </div>
                  </button>
                ))}
                {results.items.length === 0 && (
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>No matching items.</div>
                )}
              </div>
            </div>

            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h3 style={{ margin: 0, fontSize: 14, color: '#ff948b' }}>
                  Monsters &amp; Bosses ({results.monsters.length})
                </h3>
                {results.monsters.length > 0 && (
                  <button type="button" className="btn btn-sm" onClick={() => setTab('monsters')}>View all →</button>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {results.monsters.slice(0, 8).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="card"
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 9px', textAlign: 'left', cursor: 'pointer' }}
                    onClick={() => openMonster(m.id)}
                  >
                    <Sprite spriteKey={m.spriteKey} filter={m.spriteFilter} size={26} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 12.5 }}>
                        {m.kind === 'boss' ? '👑 ' : m.kind === 'zone_boss' ? '⚔ ' : ''}{m.name}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        Lv {m.combatLevel} · {m.zoneName} · Weak to <span style={{ color: STYLE_COLORS[m.weakTo] }}>{m.weakTo}</span>
                      </div>
                    </div>
                  </button>
                ))}
                {results.monsters.length === 0 && (
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>No matching monsters.</div>
                )}
              </div>
            </div>
          </div>

          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 14, color: '#dbc8ff' }}>
                Mechanics Guides ({results.mechanics.length})
              </h3>
              <button type="button" className="btn btn-sm" onClick={() => setTab('mechanics')}>Read all →</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
              {results.mechanics.slice(0, 6).map((me) => (
                <button
                  key={me.id}
                  type="button"
                  className="card"
                  style={{ textAlign: 'left', cursor: 'pointer', padding: '9px 11px' }}
                  onClick={() => {
                    setMechCategory('all');
                    setTab('mechanics');
                  }}
                >
                  <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--gold)', textTransform: 'uppercase' }}>{me.category}</div>
                  <div style={{ fontWeight: 700, fontSize: 13, marginTop: 2 }}>{me.title}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 3 }}>{me.summary}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: ITEMS & SOURCES */}
      {tab === 'items' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            {(['all', 'weapon', 'armor', 'accessory', 'resource', 'food', 'potion', 'chest'] as ItemKindFilter[]).map((k) => (
              <button
                key={k}
                type="button"
                className={`btn btn-sm ${itemKind === k ? 'btn-gold' : ''}`}
                style={{ textTransform: 'capitalize' }}
                onClick={() => setItemKind(k)}
              >
                {k}
              </button>
            ))}
            <select
              value={itemRarity}
              onChange={(e) => setItemRarity(e.target.value as 'all' | Rarity)}
              style={{ marginLeft: 'auto', background: 'var(--bg-deep)', border: '1px solid var(--border-subtle)', borderRadius: 6, padding: '4px 8px', fontSize: 12, color: 'var(--text-main)' }}
              aria-label="Filter item rarity"
            >
              {RARITY_FILTERS.map((r) => (
                <option key={r} value={r}>{r === 'all' ? 'All Rarities' : r.toUpperCase()}</option>
              ))}
            </select>
          </div>

          <div style={gridStyle}>
            <div className="panel" style={{ maxHeight: 540, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5, padding: 8 }}>
              {filteredItems.slice(0, 180).map((it) => {
                const active = activeItem?.id === it.id;
                return (
                  <button
                    key={it.id}
                    type="button"
                    className={`card ${active ? 'active-card' : ''}`}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', textAlign: 'left', cursor: 'pointer' }}
                    onClick={() => setSelectedItemId(it.id)}
                  >
                    <Sprite spriteKey={it.spriteKey} filter={it.spriteFilter} size={26} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 12.5, color: it.isPinnacle ? '#ff9de8' : `var(--rarity-${it.rarity})`, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {it.isPinnacle ? '❖ ' : it.uniqueDropFrom ? '★ ' : ''}{it.name}
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                        {it.rarity} · {it.slot ?? it.kind}{it.levelReq ? ` · Lv ${it.levelReq}` : ''}
                      </div>
                    </div>
                  </button>
                );
              })}
              {filteredItems.length === 0 && (
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', padding: 12 }}>No items match your filters.</div>
              )}
            </div>

            <div className="panel">
              {activeItem ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Sprite spriteKey={activeItem.spriteKey} filter={activeItem.spriteFilter} size={56} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        <h2 style={{ margin: 0, fontSize: 19, color: activeItem.isPinnacle ? '#ff9de8' : `var(--rarity-${activeItem.rarity})` }}>
                          {activeItem.isPinnacle ? '❖ ' : activeItem.uniqueDropFrom ? '★ ' : ''}{activeItem.name}
                        </h2>
                        <span className="badge" style={{ textTransform: 'uppercase', fontSize: 10.5 }}>{activeItem.rarity}</span>
                        {activeItem.isPinnacle && <span className="badge badge-eternal">∞ Rebirth-Safe Pinnacle</span>}
                        {activeItem.uniqueDropFrom && <span className="badge badge-gold">★ Unique</span>}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginTop: 3 }}>
                        {activeItem.slot ? `Slot: ${activeItem.slot}` : `Type: ${activeItem.kind}`}
                        {activeItem.levelReq ? ` · Req Lv ${activeItem.levelReq}` : ''}
                        {` · Sell Value: ${formatNumber(activeItem.value)}g`}
                      </div>
                    </div>
                  </div>

                  {activeItem.description && (
                    <div style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.5 }}>{activeItem.description}</div>
                  )}

                  {(() => {
                    const stats = buildItemStatBadges(activeItem, 0);
                    const mods = buildItemModifierBadges(activeItem);
                    if (stats.length === 0 && mods.length === 0) return null;
                    return (
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                        {stats.map((text, i) => (
                          <span key={`s-${i}`} className="item-stat-pill">{text}</span>
                        ))}
                        {mods.map((text, i) => (
                          <span key={`m-${i}`} className="item-stat-pill mod">{text}</span>
                        ))}
                      </div>
                    );
                  })()}

                  {(activeItem.kind === 'weapon' || activeItem.kind === 'armor' || activeItem.kind === 'accessory' || activeItem.kind === 'cape') && (
                    <div style={{ fontSize: 11.5, color: '#a8f0ff', background: 'rgba(124,246,255,0.07)', border: '1px solid rgba(124,246,255,0.24)', borderRadius: 7, padding: '6px 10px' }}>
                      Eligible for <strong>✨ Emberforged (+20% stats)</strong> &amp; ultra-rare <strong>∞ Eternal (Rebirth-Safe)</strong> rolls on drops, chests &amp; crafting.
                    </div>
                  )}

                  <div>
                    <h3 style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--gold-bright)' }}>
                      How to Get ({activeItemSources.length} source{activeItemSources.length === 1 ? '' : 's'})
                    </h3>
                    {activeItemSources.length === 0 ? (
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        Rewarded via quests, special events, Treasure Map completions, or starter/legacy pools.
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 310, overflowY: 'auto', paddingRight: 4 }}>
                        {activeItemSources.map((src, idx) => (
                          <div key={idx} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '7px 10px' }}>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 700, fontSize: 12.5 }}>
                                {src.kind === 'boss' ? '👑 ' : src.kind === 'zone_boss' ? '⚔ ' : src.kind === 'monster' ? '💀 ' : src.kind === 'action' ? '⚒ ' : src.kind === 'chest' ? '🧰 ' : src.kind === 'bounty_shop' ? '🎯 ' : src.kind === 'sovereign_shop' ? '👑 ' : src.kind === 'farming' ? '🌱 ' : src.kind === 'treasure_map' ? '🗺 ' : '✦ '}
                                {src.label}
                              </div>
                              <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>{src.detail}</div>
                            </div>
                            {src.monsterId ? (
                              <button type="button" className="btn btn-sm" onClick={() => openMonster(src.monsterId!)}>
                                Inspect <ArrowRight size={11} />
                              </button>
                            ) : src.viewId ? (
                              <button type="button" className="btn btn-sm" onClick={() => setView(src.viewId!)}>
                                Open <ArrowRight size={11} />
                              </button>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Select an item on the left to inspect its stats &amp; exact drop sources.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: MONSTERS & DROPS */}
      {tab === 'monsters' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {([
              ['all', 'All'],
              ['monster', 'Zone Monsters'],
              ['zone_boss', 'Zone Bosses'],
              ['boss', 'World Bosses'],
              ['dungeons', `Endless Dungeons (${DUNGEONS.length})`],
            ] as Array<[MonsterFilter, string]>).map(([f, label]) => (
              <button
                key={f}
                type="button"
                className={`btn btn-sm ${monsterFilter === f ? 'btn-gold' : ''}`}
                onClick={() => setMonsterFilter(f)}
              >
                {label}
              </button>
            ))}
          </div>

          {monsterFilter === 'dungeons' ? (
            <div className="grid-2">
              {DUNGEONS.map((dg) => (
                <div key={dg.id} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, color: '#dbc8ff' }}>{dg.name}</h3>
                    <span className="badge badge-violet">Lv {dg.baseRecommendedLevel}+</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>{dg.description}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Best Floor: <strong style={{ color: 'var(--gold-bright)' }}>{state.dungeonBestFloors?.[dg.id] ?? 0}</strong> · Guardians every 10 floors with 1-of-3 Run Boons
                  </div>
                  <div>
                    <button type="button" className="btn btn-sm btn-gold" onClick={() => setView('dungeons')}>
                      Enter Dungeons <ArrowRight size={11} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={gridStyle}>
              <div className="panel" style={{ maxHeight: 540, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 5, padding: 8 }}>
                {filteredMonsters.map((m) => {
                  const active = activeMonster?.id === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      className={`card ${active ? 'active-card' : ''}`}
                      style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', textAlign: 'left', cursor: 'pointer' }}
                      onClick={() => setSelectedMonsterId(m.id)}
                    >
                      <Sprite spriteKey={m.spriteKey} filter={m.spriteFilter} size={28} />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 12.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {m.kind === 'boss' ? '👑 ' : m.kind === 'zone_boss' ? '⚔ ' : ''}{m.name}
                        </div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                          Lv {m.combatLevel} · <span style={{ color: STYLE_COLORS[m.style] }}>{m.style}</span> · {m.zoneName}
                        </div>
                      </div>
                    </button>
                  );
                })}
                {filteredMonsters.length === 0 && (
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', padding: 12 }}>No monsters match your search.</div>
                )}
              </div>

              <div className="panel">
                {activeMonster ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <Sprite spriteKey={activeMonster.spriteKey} filter={activeMonster.spriteFilter} size={72} />
                      <div style={{ flex: 1, minWidth: 180 }}>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                          <h2 style={{ margin: 0, fontSize: 19 }}>
                            {activeMonster.kind === 'boss' ? '👑 ' : activeMonster.kind === 'zone_boss' ? '⚔ ' : ''}{activeMonster.name}
                          </h2>
                          <span className="badge badge-gold tabular">Lv {activeMonster.combatLevel}</span>
                          {activeMonster.isPhaseTwoBoss && <span className="badge badge-lethal">2-Phase Boss</span>}
                        </div>
                        <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginTop: 3 }}>
                          {activeMonster.zoneName}
                          {activeMonster.rebirthReq > 0 ? ` · Req R${activeMonster.rebirthReq}+` : ''}
                          {activeMonster.slayerReq > 0 ? ` · Bounties Lv ${activeMonster.slayerReq}+` : ''}
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                          <span className="badge" style={{ color: STYLE_COLORS[activeMonster.style], borderColor: `${STYLE_COLORS[activeMonster.style]}66` }}>
                            Style: {formatCombatStyleLabel(activeMonster.style).toUpperCase()}
                          </span>
                          <span className="badge badge-safe">
                            Weak to {formatCombatStyleLabel(activeMonster.weakTo).toUpperCase()} (+35% DMG · +25% Acc · +12% DR)
                          </span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-gold"
                          onClick={() => {
                            if (activeMonster.kind === 'boss' && activeMonster.bossId) {
                              startWorldBoss(activeMonster.bossId);
                            } else if (activeMonster.zoneId) {
                              startZoneCombat(activeMonster.zoneId, activeMonster.id);
                            }
                            setView('combat');
                          }}
                        >
                          <Swords size={12} /> Fight Now
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            focusCombatEnemy({
                              zoneId: activeMonster.zoneId,
                              monsterId: activeMonster.kind === 'boss' ? undefined : activeMonster.id,
                              bossId: activeMonster.bossId,
                            });
                            setView('combat');
                          }}
                        >
                          Locate in Combat
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: 7 }}>
                      <div className="card" style={{ padding: '7px 9px' }}>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Max HP</div>
                        <div className="tabular" style={{ fontWeight: 800, fontSize: 14 }}>{formatNumber(activeMonster.maxHp)}</div>
                      </div>
                      <div className="card" style={{ padding: '7px 9px' }}>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Base Max Hit</div>
                        <div className="tabular" style={{ fontWeight: 800, fontSize: 14, color: '#ff948b' }}>{formatNumber(activeMonster.maxHit)}</div>
                      </div>
                      <div className="card" style={{ padding: '7px 9px' }}>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Attack Speed</div>
                        <div className="tabular" style={{ fontWeight: 800, fontSize: 14 }}>{(activeMonster.attackIntervalMs / 1000).toFixed(2)}s</div>
                      </div>
                      <div className="card" style={{ padding: '7px 9px' }}>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Crit Chance</div>
                        <div className="tabular" style={{ fontWeight: 800, fontSize: 14, color: '#ffe066' }}>{activeMonster.critChancePct}%</div>
                      </div>
                      <div className="card" style={{ padding: '7px 9px' }}>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>XP Reward</div>
                        <div className="tabular" style={{ fontWeight: 800, fontSize: 14, color: '#7cc2f5' }}>{formatNumber(activeMonster.xpReward)}</div>
                      </div>
                    </div>

                    {(() => {
                      const isBoss = activeMonster.kind === 'boss';
                      const best = getBestiaryBonuses(state, activeMonster.id, isBoss, activeMonster.bossId);
                      return (
                        <div className="card" style={{ padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: 12.5, color: 'var(--gold-bright)' }}>
                              Bestiary Milestones ({best.tier}/3)
                            </strong>
                            <span className="tabular" style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                              {formatNumber(best.kills)} kills · Tiers: {best.thresholds.map((t) => formatNumber(t)).join(' / ')}
                            </span>
                          </div>
                          <div style={{ fontSize: 12, color: best.tier > 0 ? '#7ef0b5' : 'var(--text-muted)' }}>
                            {best.summaryLabel}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-dim)', fontStyle: 'italic' }}>
                            {best.loreUnlocked
                              ? `“${getMonsterBestiaryLore(isBoss && activeMonster.bossId ? activeMonster.bossId : activeMonster.id, activeMonster.zoneId, isBoss)}”`
                              : `Reach ${formatNumber(best.thresholds[0])} kills to unlock Bestiary Lore & Tier I perks.`}
                          </div>
                        </div>
                      );
                    })()}

                    <div>
                      <h3 style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--gold-bright)' }}>
                        Drop Table ({activeMonster.drops.length} entries)
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 300, overflowY: 'auto', paddingRight: 4 }}>
                        {activeMonster.drops.map((d) => {
                          const it = ITEMS[d.itemId];
                          return (
                            <button
                              key={d.itemId}
                              type="button"
                              className="card"
                              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 9px', textAlign: 'left', cursor: 'pointer' }}
                              onClick={() => openItem(d.itemId)}
                            >
                              {it && <Sprite spriteKey={it.spriteKey} filter={it.spriteFilter} size={24} />}
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <span style={{ fontWeight: 700, fontSize: 12.5, color: d.isPinnacle ? '#ff9de8' : `var(--rarity-${d.rarity})` }}>
                                  {d.isPinnacle ? '❖ ' : d.isUnique ? '★ ' : ''}{d.itemName}
                                </span>
                                <span style={{ fontSize: 11.5, color: 'var(--text-muted)', marginLeft: 6 }}>
                                  {d.min === d.max ? `×${d.min}` : `×${d.min}–${d.max}`}
                                </span>
                              </div>
                              <span className="badge badge-gold tabular" style={{ fontSize: 11 }}>{d.chancePct}%</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Select a monster or boss to inspect stats and drops.</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: SKILLS & RECIPES */}
      {tab === 'skills' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {ALL_SKILL_IDS.map((sid) => {
              const sk = SKILLS[sid];
              return (
                <button
                  key={sid}
                  type="button"
                  className={`btn btn-sm ${selectedSkillId === sid ? 'btn-gold' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  onClick={() => setSelectedSkillId(sid)}
                >
                  <Sprite spriteKey={`skill_${sid}`} size={15} />
                  {sk.name}
                </button>
              );
            })}
          </div>

          <div className="panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 320px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Sprite spriteKey={`skill_${selectedSkillId}`} size={36} />
                <div>
                  <h2 style={{ margin: 0, fontSize: 18 }}>{SKILLS[selectedSkillId].name}</h2>
                  <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>{SKILLS[selectedSkillId].description}</div>
                </div>
              </div>
              {selectedSkillWiki && (
                <div style={{ marginTop: 8, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.55 }}>
                  <div><strong style={{ color: 'var(--gold-bright)' }}>Synergies:</strong> {selectedSkillWiki.synergies}</div>
                  {selectedSkillWiki.tips.length > 0 && (
                    <ul style={{ margin: '5px 0 0', paddingLeft: 18 }}>
                      {selectedSkillWiki.tips.map((t, i) => <li key={i}>{t}</li>)}
                    </ul>
                  )}
                </div>
              )}
            </div>
            <button type="button" className="btn btn-sm btn-gold" onClick={() => setView(selectedSkillId)}>
              Train {SKILLS[selectedSkillId].name} <ArrowRight size={11} />
            </button>
          </div>

          <div className="panel" style={{ maxHeight: 420, overflowY: 'auto' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--gold-bright)' }}>
              {query.trim() ? `Matching Recipes (${skillActions.length})` : `${SKILLS[selectedSkillId].name} Actions & Recipes (${skillActions.length})`}
            </h3>
            {skillActions.length === 0 ? (
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                This skill uses dedicated combat/plot/trial progression rather than static crafting recipes.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {skillActions.slice(0, 120).map((act) => (
                  <div key={act.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '7px 10px' }}>
                    <Sprite spriteKey={act.spriteKey} filter={act.spriteFilter} size={26} />
                    <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 12.5 }}>
                        {act.name}
                        <span className="badge tabular" style={{ marginLeft: 6, fontSize: 10.5 }}>Lv {act.levelReq}</span>
                        {act.category && <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 6 }}>{act.category}</span>}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                        {act.inputs && act.inputs.length > 0
                          ? `Inputs: ${act.inputs.map((i) => `${i.qty}× ${ITEMS[i.itemId]?.name ?? i.itemId}`).join(', ')}`
                          : act.description}
                      </div>
                    </div>
                    <div className="tabular" style={{ fontSize: 11.5, color: '#7cc2f5', fontWeight: 700 }}>
                      +{act.xp} XP · {(act.baseIntervalMs / 1000).toFixed(2)}s
                    </div>
                    {act.outputs[0] && (
                      <button type="button" className="btn btn-sm" onClick={() => openItem(act.outputs[0].itemId)}>
                        {ITEMS[act.outputs[0].itemId]?.name ?? act.outputs[0].itemId}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: PETS, JEWELS & RACES */}
      {tab === 'companions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)' }}>Permanent Races ({RACE_LIST.length})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 8 }}>
              {(query.trim() ? results.races : RACE_LIST).map((r) => (
                <div key={r.id} className="card" style={{ padding: '8px 10px', borderColor: state.raceId === r.id ? r.accent : undefined }}>
                  <div style={{ fontWeight: 700, color: r.accent }}>{r.icon} {r.name} {state.raceId === r.id && <span className="badge badge-safe" style={{ fontSize: 10 }}>Yours</span>}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-main)', marginTop: 2 }}>{r.bonusLabel}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{r.lore}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: '#7cf6ff' }}>Socketable Gem Jewels ({SOCKET_JEWELS.length})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 8 }}>
              {(query.trim() ? results.jewels : SOCKET_JEWELS).map((j) => (
                <div key={j.id} className="card" style={{ padding: '8px 10px', display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Sprite spriteKey={j.spriteKey} filter={j.spriteFilter} size={28} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 12.5, color: JEWEL_FAMILY_META[j.family].color }}>
                      {j.name} (T{j.tier})
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-main)' }}>{j.summary}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                      Craft: {formatNumber(j.craftCost.gold)}g + {j.craftCost.materials.map((m) => `${m.qty}× ${ITEMS[m.itemId]?.name ?? m.itemId}`).join(', ')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel" style={{ maxHeight: 440, overflowY: 'auto' }}>
            <h3 style={{ margin: '0 0 8px', color: '#8ff8c8' }}>Companions &amp; Pets ({(query.trim() ? results.pets : PETS).length})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 8 }}>
              {(query.trim() ? results.pets : PETS).map((p) => {
                const owned = state.ownedPets.includes(p.id);
                return (
                  <div key={p.id} className="card" style={{ padding: '8px 10px', display: 'flex', gap: 8, alignItems: 'center', borderColor: owned ? 'rgba(92,224,157,0.45)' : undefined }}>
                    <Sprite spriteKey={p.spriteKey} filter={p.spriteFilter} size={34} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 12.5 }}>
                        {p.name}{' '}
                        {owned && <span className="badge badge-safe" style={{ fontSize: 10 }}>Owned</span>}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--gold-bright)' }}>
                        {p.sourceLabel}{p.dropChance > 0 ? ` · ${(p.dropChance * 100).toFixed(2)}%` : ''}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{p.passiveLabel}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB: MECHANICS ENCYCLOPEDIA */}
      {tab === 'mechanics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['all', 'Combat', 'Loot & Gear', 'Progression', 'World & Activities'].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn btn-sm ${mechCategory === cat ? 'btn-gold' : ''}`}
                onClick={() => setMechCategory(cat)}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>

          <div className="grid-2">
            {(query.trim() ? results.mechanics : WIKI_MECHANICS)
              .filter((m) => mechCategory === 'all' || m.category === mechCategory)
              .map((me) => (
                <div key={me.id} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {me.category}
                  </div>
                  <h3 style={{ margin: 0, fontSize: 15.5, color: 'var(--text-main)' }}>{me.title}</h3>
                  <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>{me.summary}</div>
                  <ul style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.6 }}>
                    {me.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
