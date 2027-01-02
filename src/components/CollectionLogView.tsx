import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Search, Sparkles, Swords, Trophy } from 'lucide-react';
import { ALL_MONSTERS, COMBAT_ZONES, WORLD_BOSSES } from '../data/combat';
import { getBestiaryBonuses, getMonsterBestiaryLore } from '../data/progressionSystems';
import {
  COLLECTION_MILESTONES,
  getCollectionLogScore,
  getNextCollectionMilestone,
  getUnlockedCollectionMilestones,
} from '../data/collectionMilestones';
import { ALL_ITEMS, ARMOR_SETS, ITEMS, UNIQUE_DROP_ITEMS } from '../data/items';
import {
  ARTISAN_THREAD_EXCHANGE_COST,
  getLuckyTableOddsDisplay,
  getMonsterLuckyTriggerChance,
  SKILLING_SET_IDS,
} from '../data/luckyDropTable';
import { PETS } from '../data/realmSystems';
import { formatNumber } from '../data/xp';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { findEnemyDropSources, formatEnemyDropSourceLines } from '../engine/itemHelpers';
import { getCachedUiModifiers } from '../engine/modifiers';
import type { ItemKind } from '../types/game';
import { Sprite } from './Sprite';
import { Tooltip } from './Tooltip';

type LogTab = 'overview' | 'monsters' | 'bosses' | 'uniques' | 'lucky' | 'shiny' | 'eternal' | 'pets' | 'items';

export const CollectionLogView: React.FC = () => {
  const { state, setView, startZoneCombat, startWorldBoss } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      startZoneCombat: s.startZoneCombat,
      startWorldBoss: s.startWorldBoss,
    })),
  );
  const mods = getCachedUiModifiers(state);
  const [tab, setTab] = useState<LogTab>('overview');
  const [query, setQuery] = useState('');
  const [itemStatus, setItemStatus] = useState<'all' | 'found' | 'missing'>('all');
  const [itemKind, setItemKind] = useState<'all' | ItemKind>('all');

  const zoneMonsters = useMemo(() => ALL_MONSTERS.filter((m) => !m.isBoss), []);
  const discoveredSet = useMemo(() => new Set(state.discoveredItems), [state.discoveredItems]);

  const shinyBaseItems = useMemo(
    () => Object.values(ITEMS).filter((it) => it.isShiny),
    [],
  );

  const discoveredShinies = useMemo(
    () => shinyBaseItems.filter((it) => discoveredSet.has(it.id)),
    [shinyBaseItems, discoveredSet],
  );

  const eternalBaseItems = useMemo(
    () => Object.values(ITEMS).filter((it) => it.isEternal),
    [],
  );

  const discoveredEternals = useMemo(
    () => eternalBaseItems.filter((it) => discoveredSet.has(it.id)),
    [eternalBaseItems, discoveredSet],
  );
  const collectionScore = useMemo(() => getCollectionLogScore(state), [state]);
  const unlockedMilestones = useMemo(() => getUnlockedCollectionMilestones(state), [state]);
  const nextMilestone = useMemo(() => getNextCollectionMilestone(state), [state]);

  const uniqueBySource = useMemo(() => {
    const map: Record<string, typeof UNIQUE_DROP_ITEMS[number]> = {};
    for (const u of UNIQUE_DROP_ITEMS) {
      if (u.uniqueDropFrom) map[u.uniqueDropFrom] = u;
    }
    return map;
  }, []);

  const stats = useMemo(() => {
    const itemsFound = ALL_ITEMS.filter((i) => discoveredSet.has(i.id)).length;
    const uniquesFound = UNIQUE_DROP_ITEMS.filter((u) => discoveredSet.has(u.id)).length;
    const monstersSlain = zoneMonsters.filter((m) => (state.monsterKills[m.id] ?? 0) > 0).length;
    const bossesSlain = WORLD_BOSSES.filter((b) => (state.bossKills[b.id] ?? 0) > 0).length;
    const petsOwned = state.ownedPets.length;
    const coreTotal = ALL_ITEMS.length + UNIQUE_DROP_ITEMS.length + zoneMonsters.length + WORLD_BOSSES.length + PETS.length;
    const coreDone = itemsFound + uniquesFound + monstersSlain + bossesSlain + petsOwned;
    return {
      itemsFound,
      itemsTotal: ALL_ITEMS.length,
      uniquesFound,
      uniquesTotal: UNIQUE_DROP_ITEMS.length,
      monstersSlain,
      monstersTotal: zoneMonsters.length,
      bossesSlain,
      bossesTotal: WORLD_BOSSES.length,
      petsOwned,
      petsTotal: PETS.length,
      shinyCount: discoveredShinies.length,
      shinyTotal: shinyBaseItems.length,
      eternalCount: discoveredEternals.length,
      eternalTotal: eternalBaseItems.length,
      pct: coreTotal > 0 ? Math.round((coreDone / coreTotal) * 100) : 0,
    };
  }, [discoveredSet, zoneMonsters, state.monsterKills, state.bossKills, state.ownedPets.length, discoveredShinies.length, shinyBaseItems.length, discoveredEternals.length, eternalBaseItems.length]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ITEMS.filter((it) => {
      const found = discoveredSet.has(it.id);
      if (itemStatus === 'found' && !found) return false;
      if (itemStatus === 'missing' && found) return false;
      if (itemKind !== 'all' && it.kind !== itemKind) return false;
      if (q && !it.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [discoveredSet, itemStatus, itemKind, query]);

  const handleHuntSource = (sourceName: string) => {
    const wb = WORLD_BOSSES.find((b) => b.name === sourceName);
    if (wb) {
      startWorldBoss(wb.id);
      return;
    }
    const mon = zoneMonsters.find((m) => m.name === sourceName);
    if (mon) startZoneCombat(mon.zoneId, mon.id);
  };

  const categoryCards: Array<{ key: LogTab; title: string; done: number; total: number; color: string; sprite: string; note: string }> = [
    { key: 'items', title: 'Items Discovered', done: stats.itemsFound, total: stats.itemsTotal, color: 'var(--gold)', sprite: 'sys_chest', note: 'Gear, ores, fish, relics & consumables' },
    { key: 'uniques', title: 'Unique Relics', done: stats.uniquesFound, total: stats.uniquesTotal, color: '#f6d37f', sprite: 'item_sword', note: 'Monster-exclusive drops with special effects' },
    { key: 'monsters', title: 'Monster Bestiary', done: stats.monstersSlain, total: stats.monstersTotal, color: '#cf4455', sprite: 'skill_attack', note: 'Zone monsters defeated at least once' },
    { key: 'bosses', title: 'World Bosses', done: stats.bossesSlain, total: stats.bossesTotal, color: '#9564ed', sprite: 'boss_morvane', note: 'Apex sovereign encounters cleared' },
    { key: 'pets', title: 'Companions & Pets', done: stats.petsOwned, total: stats.petsTotal, color: '#34c27d', sprite: 'pet_ember_fox', note: 'Permanent allies across Rebirth' },
    { key: 'shiny', title: 'Emberforged Variants', done: stats.shinyCount, total: stats.shinyTotal, color: '#69c2f2', sprite: 'item_plate', note: `${state.shinyFound ?? 0} total Emberforged drops rolled` },
    { key: 'eternal', title: '∞ Eternal Artifacts', done: stats.eternalCount, total: stats.eternalTotal, color: '#7cf6ff', sprite: 'item_sword', note: `${state.eternalFound ?? 0} found · +40% stats & keeps across Rebirth!` },
  ];

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1 }}>
          <div style={{ width: 52, height: 52, borderRadius: 12, background: 'rgba(212,168,79,0.14)', border: '1px solid var(--border-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <BookOpen size={26} color="var(--gold-bright)" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 className="page-title">Collection Log</h1>
            <p className="page-subtitle">
              Track every item, unique relic, shiny variant, monster, world boss, and pet across Thornkeep — discovering entries unlocks <strong>10 permanent stacking buffs!</strong>
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, maxWidth: 460 }}>
              <div className="bar-track" style={{ flex: 1, height: 10 }}>
                <div
                  className="bar-fill"
                  style={{
                    width: `${stats.pct}%`,
                    background: 'linear-gradient(90deg, var(--gold), var(--gold-bright))',
                  }}
                />
              </div>
              <span className="badge badge-gold tabular">{stats.pct}% Complete</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs-row">
        {([
          ['overview', 'Overview'],
          ['monsters', `Bestiary (${stats.monstersSlain}/${stats.monstersTotal})`],
          ['bosses', `Bosses (${stats.bossesSlain}/${stats.bossesTotal})`],
          ['uniques', `★ Uniques (${stats.uniquesFound}/${stats.uniquesTotal})`],
          ['lucky', `🍀 Lucky & Skilling`],
          ['shiny', `✨ Emberforged (${stats.shinyCount})`],
          ['eternal', `∞ Eternal (${stats.eternalCount})`],
          ['pets', `Pets (${stats.petsOwned}/${stats.petsTotal})`],
          ['items', `Items (${stats.itemsFound}/${stats.itemsTotal})`],
        ] as Array<[LogTab, string]>).map(([k, label]) => (
          <button
            key={k}
            type="button"
            className={`tab-btn ${tab === k ? 'active' : ''}`}
            onClick={() => setTab(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Permanent Collection Log Milestone Buffs */}
          <div className="panel" style={{ borderColor: 'var(--border-gold)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Trophy size={17} color="var(--gold-bright)" />
                <strong style={{ color: 'var(--gold-bright)', fontSize: 14 }}>
                  Collection Milestone Buffs ({unlockedMilestones.length}/{COLLECTION_MILESTONES.length} Active)
                </strong>
              </div>
              <span className="badge badge-gold tabular">
                {collectionScore} Total Entries{nextMilestone ? ` · Next at ${nextMilestone.entriesRequired}` : ' · ALL COMPLETE ★'}
              </span>
            </div>
            {nextMilestone && (
              <div style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-dim)', marginBottom: 3 }}>
                  <span>Next: <strong style={{ color: 'var(--text-main)' }}>{nextMilestone.name}</strong> ({nextMilestone.label})</span>
                  <span className="tabular">{collectionScore} / {nextMilestone.entriesRequired}</span>
                </div>
                <div className="bar-track" style={{ height: 7 }}>
                  <div
                    className="bar-fill"
                    style={{
                      width: `${Math.min(100, (collectionScore / nextMilestone.entriesRequired) * 100)}%`,
                      background: 'linear-gradient(90deg, var(--gold), var(--emerald))',
                    }}
                  />
                </div>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 7 }}>
              {COLLECTION_MILESTONES.map((ms) => {
                const done = collectionScore >= ms.entriesRequired;
                return (
                  <div
                    key={ms.id}
                    className="card"
                    style={{
                      padding: '7px 10px',
                      borderColor: done ? 'rgba(52,194,125,0.6)' : undefined,
                      background: done ? 'rgba(52,194,125,0.08)' : undefined,
                      opacity: done ? 1 : 0.72,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                      <strong style={{ fontSize: 13, color: done ? 'var(--emerald)' : 'var(--text-main)' }}>
                        {done ? '✓ ' : ''}{ms.name}
                      </strong>
                      <span className={`badge tabular ${done ? 'badge-safe' : 'badge-gold'}`} style={{ fontSize: 11 }}>
                        {ms.entriesRequired}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: done ? '#a5f0cb' : 'var(--text-dim)', marginTop: 3 }}>
                      {ms.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid-3">
          {categoryCards.map((c) => {
            const pct = c.total > 0 ? Math.min(100, Math.round((c.done / c.total) * 100)) : 0;
            return (
              <button
                key={c.key}
                type="button"
                className="card"
                style={{ textAlign: 'left', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 10 }}
                onClick={() => setTab(c.key)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Sprite spriteKey={c.sprite} size={40} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text-main)' }}>{c.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{c.note}</div>
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                    <span className="tabular" style={{ fontWeight: 700, color: c.color }}>{c.done} / {c.total}</span>
                    <span className="tabular" style={{ color: 'var(--text-muted)' }}>{pct}%</span>
                  </div>
                  <div className="bar-track" style={{ height: 7 }}>
                    <div className="bar-fill" style={{ width: `${pct}%`, background: c.color }} />
                  </div>
                </div>
              </button>
            );
          })}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--gold-bright)', fontWeight: 700 }}>
              <Trophy size={16} /> Lifetime Milestones
            </div>
            <div className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)' }}>
              Total Monsters Slain: <strong style={{ color: 'var(--text-main)' }}>{formatNumber(state.totalKills)}</strong>
            </div>
            <div className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)' }}>
              Chests Opened: <strong style={{ color: 'var(--text-main)' }}>{formatNumber(state.totalChestsOpened)}</strong>
            </div>
            <Tooltip
              title="✨ Emberforged Variants"
              accent="#f6d37f"
              lines={['Emberforged gear rolls with +20% stats, 2.5× gold value, and full set-bonus compatibility.']}
            >
              <div className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)', cursor: 'help' }}>
                Emberforged Drops Rolled: <strong style={{ color: '#f6d37f' }}>{formatNumber(state.shinyFound ?? 0)}</strong>
              </div>
            </Tooltip>
            <Tooltip
              title="∞ Eternal Artifacts"
              accent="#7cf6ff"
              lines={['Unlocks at Rebirth 1+. Rolls with +40% stats, faster weapons, 6× value, and permanently carries over Rebirth with its Forge refinement.']}
            >
              <div className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)', cursor: 'help' }}>
                ∞ Eternal Artifacts: <strong style={{ color: '#7cf6ff' }}>{formatNumber(state.eternalFound ?? 0)}</strong>
              </div>
            </Tooltip>
            <div className="tabular" style={{ fontSize: 13, color: 'var(--text-dim)' }}>
              Lucky Finds: <strong style={{ color: 'var(--emerald)' }}>{formatNumber(state.luckyFinds ?? 0)}</strong>
            </div>
          </div>
        </div>
        </div>
      )}

      {tab === 'monsters' && (
        <div className="grid-3">
          {zoneMonsters.map((m) => {
            const kills = state.monsterKills[m.id] ?? 0;
            const zone = COMBAT_ZONES.find((z) => z.id === m.zoneId);
            const uniq = uniqueBySource[m.name];
            const uniqFound = uniq ? discoveredSet.has(uniq.id) : false;
            return (
              <div key={m.id} className={`card ${kills > 0 ? 'rarity-uncommon' : ''}`} style={{ opacity: kills > 0 ? 1 : 0.78 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Sprite spriteKey={m.spriteKey} filter={m.spriteFilter} size={46} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 5 }}>
                      {kills > 0 && <CheckCircle2 size={13} color="var(--emerald)" />}
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.name}</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                      Lv {m.combatLevel} · {zone?.name ?? 'Zone'}
                    </div>
                    <div className="tabular" style={{ fontSize: 13, color: kills > 0 ? 'var(--gold-bright)' : 'var(--text-muted)', marginTop: 2 }}>
                      Slain: {formatNumber(kills)}
                    </div>
                  </div>
                </div>
                {uniq && (
                  <Tooltip
                    title={`★ ${uniq.name}`}
                    subtitle={uniq.uniqueEffect ? `Effect: ${uniq.uniqueEffect.name}` : 'Unique Monster Drop'}
                    accent="#f6d37f"
                    lines={[
                      ...(uniq.uniqueEffect ? [uniq.uniqueEffect.description] : []),
                      'Standalone ★ Unique relic (does not count toward armor set bonuses — pair with 2-pc/3-pc sets!).',
                    ]}
                    footer={uniqFound ? 'Collected ✓' : 'Not yet discovered'}
                  >
                    <div className={`badge ${uniqFound ? 'badge-safe' : 'badge-unique'}`} style={{ marginTop: 8, width: '100%', justifyContent: 'center', cursor: 'help' }}>
                      ★ {uniq.name} {uniqFound ? '✓' : ''}
                    </div>
                  </Tooltip>
                )}
                {(() => {
                  const best = getBestiaryBonuses(state, m.id, false);
                  return (
                    <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <div style={{ fontSize: 12, color: best.tier > 0 ? 'var(--gold-bright)' : 'var(--text-muted)' }}>
                        Bestiary {best.tier}/3 · {best.summaryLabel}
                      </div>
                      {best.loreUnlocked ? (
                        <div style={{ fontSize: 11.5, color: 'var(--text-dim)', fontStyle: 'italic', lineHeight: 1.35 }}>
                          &ldquo;{getMonsterBestiaryLore(m.id, m.zoneId, false)}&rdquo;
                        </div>
                      ) : (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          Slay {best.thresholds[0].toLocaleString()} to unlock Lore ({formatNumber(best.kills)}/{best.thresholds[0]})
                        </div>
                      )}
                    </div>
                  );
                })()}
                <button
                  type="button"
                  className="btn btn-sm btn-gold"
                  style={{ width: '100%', marginTop: 6 }}
                  onClick={() => startZoneCombat(m.zoneId, m.id)}
                >
                  <Swords size={12} /> Hunt
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'bosses' && (
        <div className="grid-3">
          {WORLD_BOSSES.map((b) => {
            const kills = state.bossKills[b.id] ?? 0;
            const cleared = Boolean(state.bossFirstCleared[b.id]);
            const uniq = uniqueBySource[b.name];
            const uniqFound = uniq ? discoveredSet.has(uniq.id) : false;
            return (
              <div key={b.id} className={`card ${cleared ? 'rarity-mythic' : 'rarity-epic'}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Sprite spriteKey={b.monsterId} size={56} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--gold-bright)' }}>{b.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{b.title}</div>
                    <div style={{ display: 'flex', gap: 5, marginTop: 4, flexWrap: 'wrap' }}>
                      <span className="badge badge-violet tabular" style={{ fontSize: 11 }}>Kills: {formatNumber(kills)}</span>
                      {cleared && <span className="badge badge-safe" style={{ fontSize: 11 }}>First Clear ✓</span>}
                    </div>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-dim)', margin: '8px 0' }}>{b.description}</p>
                {(() => {
                  const best = getBestiaryBonuses(state, b.monsterId, true, b.id);
                  return (
                    <div style={{ marginBottom: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <div style={{ fontSize: 11.5, color: best.tier > 0 ? 'var(--gold-bright)' : 'var(--text-muted)' }}>
                        Bestiary {best.tier}/3 · {best.summaryLabel}
                      </div>
                      {best.loreUnlocked ? (
                        <div style={{ fontSize: 11.5, color: 'var(--text-dim)', fontStyle: 'italic', lineHeight: 1.35 }}>
                          &ldquo;{getMonsterBestiaryLore(b.id, undefined, true)}&rdquo;
                        </div>
                      ) : (
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          Slay {best.thresholds[0]} to unlock Boss Lore ({formatNumber(best.kills)}/{best.thresholds[0]})
                        </div>
                      )}
                    </div>
                  );
                })()}
                {uniq && (
                  <Tooltip
                    title={`★ ${uniq.name}`}
                    subtitle={uniq.uniqueEffect ? `Effect: ${uniq.uniqueEffect.name}` : 'Boss Unique Drop'}
                    accent="#e84b7a"
                    lines={uniq.uniqueEffect ? [uniq.uniqueEffect.description] : []}
                    footer={uniqFound ? 'Collected ✓' : 'Mythic drop from this boss'}
                  >
                    <div className={`badge ${uniqFound ? 'badge-safe' : 'badge-unique'}`} style={{ width: '100%', justifyContent: 'center', cursor: 'help' }}>
                      ★ {uniq.name} {uniqFound ? '✓' : ''}
                    </div>
                  </Tooltip>
                )}
                <button
                  type="button"
                  className="btn btn-sm btn-crimson"
                  style={{ width: '100%', marginTop: 8 }}
                  onClick={() => startWorldBoss(b.id)}
                >
                  <Swords size={12} /> Challenge Boss
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'uniques' && (
        <div className="grid-3">
          {UNIQUE_DROP_ITEMS.map((item) => {
            const found = discoveredSet.has(item.id);
            const src = item.uniqueDropFrom ?? '';
            return (
              <div key={item.id} className={`card rarity-${item.rarity}`} style={{ opacity: found ? 1 : 0.78 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Sprite spriteKey={item.spriteKey} filter={found ? item.spriteFilter : 'brightness(0.25) saturate(0.2)'} size={46} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: `var(--rarity-${item.rarity})` }}>
                      ★ {item.name}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>From: <strong>{src}</strong></div>
                    <span className={`badge ${found ? 'badge-safe' : 'badge-unique'}`} style={{ marginTop: 4, fontSize: 11 }}>
                      {found ? 'Collected ✓' : 'Missing'}
                    </span>
                  </div>
                </div>
                {item.uniqueEffect && (
                  <Tooltip
                    title={`⚡ ${item.uniqueEffect.name}`}
                    subtitle={`Passive / Proc Effect on ${item.name}`}
                    accent="#c4a4fa"
                    lines={[item.uniqueEffect.description, 'Standalone ★ Unique relic — pair with 2-pc or 3-pc armor sets.']}
                  >
                    <div style={{ fontSize: 13, color: '#d4b8ff', marginTop: 8, cursor: 'help' }}>
                      ⚡ <strong>{item.uniqueEffect.name}:</strong> {item.uniqueEffect.description}
                    </div>
                  </Tooltip>
                )}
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
                        handleHuntSource(src);
                      }
                    }}
                  >
                    <Swords size={12} /> Hunt {src}
                  </button>
                </Tooltip>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'shiny' && (
        <div>
          <div className="panel" style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
            <Sparkles size={20} color="#f6d37f" />
            <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
              Emberforged gear rolls with <strong style={{ color: 'var(--gold-bright)' }}>+20% stats</strong>, 2.5× gold value, and full set bonus compatibility! Found when crafting (0.8% scaled by Masterwork), from monsters (0.8%), World Bosses (1.2%), and chests (1.25%).
              Total shiny items obtained: <strong className="tabular" style={{ color: '#f6d37f' }}>{formatNumber(state.shinyFound ?? 0)}</strong>.
            </div>
          </div>
          {discoveredShinies.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center', color: 'var(--text-dim)', padding: 36 }}>
              No shiny variants discovered yet. Keep smithing, hunting, and opening chests!
            </div>
          ) : (
            <div className="grid-bank">
              {discoveredShinies.map((item) => (
                <div
                  key={item.id}
                  className={`card rarity-${item.rarity} shiny-frame`}
                  style={{ padding: 8, textAlign: 'center' }}
                  title={`${item.name} — +20% stats`}
                >
                  <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={42} />
                  <div style={{ fontSize: 11, color: '#f6d37f', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    ✨ {item.name.replace(/^(?:Emberforged|Shiny)\s+/i, '')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'eternal' && (
        <div>
          <div className="panel" style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 12, borderColor: 'rgba(124,246,255,0.5)' }}>
            <Sparkles size={20} color="#7cf6ff" />
            <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
              <strong style={{ color: '#7cf6ff' }}>∞ Eternal Artifacts</strong> unlock automatically at <strong style={{ color: 'var(--gold-bright)' }}>Rebirth 1+</strong> (no purchase needed) and roll from any gear drop, craft, or chest (~12.5% of an Emberforged roll, +10% per extra Rebirth up to R6). They boast <strong style={{ color: '#b8fbff' }}>+40% stats, faster weapons, 6× value</strong>, full set-bonus compatibility, and <strong style={{ color: 'var(--gold-bright)' }}>permanently carry over Rebirth along with their Forge refinement!</strong>
              {' '}Total Eternal items found: <strong className="tabular" style={{ color: '#7cf6ff' }}>{formatNumber(state.eternalFound ?? 0)}</strong>.
            </div>
          </div>
          {discoveredEternals.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center', color: 'var(--text-dim)', padding: 36 }}>
              {state.rebirthCount < 1
                ? '∞ Eternal artifacts unlock automatically once you complete Rebirth 1!'
                : 'No ∞ Eternal artifacts discovered yet. Hunt Emberborn monsters, open chests, and forge during Ember Surge for your best odds!'}
            </div>
          ) : (
            <div className="grid-bank">
              {discoveredEternals.map((item) => (
                <div
                  key={item.id}
                  className={`card rarity-${item.rarity} eternal-frame`}
                  style={{ padding: 8, textAlign: 'center' }}
                  title={`${item.name} — +40% stats & carries over Rebirth!`}
                >
                  <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={42} />
                  <div style={{ fontSize: 11, color: '#7cf6ff', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    ∞ {item.name.replace(/^Eternal\s+/i, '')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'pets' && (
        <div className="grid-3">
          {PETS.map((pet) => {
            const owned = state.ownedPets.includes(pet.id);
            return (
              <div key={pet.id} className={`card ${owned ? 'rarity-legendary' : ''}`} style={{ opacity: owned ? 1 : 0.72 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {owned ? (
                    <Sprite spriteKey={pet.spriteKey} filter={pet.spriteFilter} size={48} />
                  ) : (
                    <div style={{ width: 48, height: 48, borderRadius: 10, background: 'rgba(0,0,0,0.45)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20, color: 'var(--text-muted)', flexShrink: 0 }}>
                      ?
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: owned ? 'var(--gold-bright)' : 'var(--text-dim)' }}>
                      {owned ? pet.name : 'Undiscovered Pet'}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Source: {pet.sourceLabel}</div>
                    <span className={`badge ${owned ? 'badge-safe' : 'badge-gold'}`} style={{ marginTop: 4, fontSize: 11 }}>
                      {owned ? 'Owned ✓' : 'Locked'}
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: 13, color: owned ? 'var(--emerald)' : 'var(--text-muted)', marginTop: 6 }}>
                  {owned ? pet.passiveLabel : 'Bonus: ???'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                  {owned ? `Companion Skill: ${pet.companionSkillName} (${pet.companionSkillKind})` : 'Companion Skill: ???'}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'items' && (
        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ position: 'relative' }}>
              <Search size={13} style={{ position: 'absolute', left: 8, top: 8, color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search items..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{ padding: '5px 10px 5px 28px', borderRadius: 6, border: '1px solid var(--border-subtle)', background: 'var(--bg-deep)', fontSize: 13, width: 180 }}
              />
            </div>
            {(['all', 'found', 'missing'] as const).map((s) => (
              <button
                key={s}
                type="button"
                className={`btn btn-sm ${itemStatus === s ? 'btn-gold' : ''}`}
                onClick={() => setItemStatus(s)}
              >
                {s.toUpperCase()}
              </button>
            ))}
            <select
              className="sort-select"
              style={{ flex: '0 0 auto', width: 140 }}
              value={itemKind}
              onChange={(e) => setItemKind(e.target.value as 'all' | ItemKind)}
            >
              <option value="all">All Types</option>
              <option value="weapon">Weapons</option>
              <option value="armor">Armor</option>
              <option value="accessory">Accessories</option>
              <option value="tool">Tools</option>
              <option value="resource">Resources</option>
              <option value="food">Food</option>
              <option value="potion">Potions</option>
              <option value="chest">Chests</option>
              <option value="material">Materials</option>
              <option value="seed">Seeds</option>
              <option value="cape">Capes</option>
            </select>
          </div>
          <div className="grid-bank">
            {filteredItems.map((item) => {
              const found = discoveredSet.has(item.id);
              return (
                <Tooltip
                  key={item.id}
                  title={found ? item.name : 'Undiscovered Item'}
                  subtitle={found ? `${item.rarity.toUpperCase()} ${item.kind.toUpperCase()} · ${formatNumber(item.value)}g` : 'Not yet obtained'}
                  accent={found ? `var(--rarity-${item.rarity})` : 'var(--text-muted)'}
                  lines={
                    found
                      ? [
                          item.description,
                          ...(item.uniqueEffect ? [`⚡ ${item.uniqueEffect.name}: ${item.uniqueEffect.description}`] : []),
                        ]
                      : ['Obtain this item from skilling, combat, crafting, or chests to unlock its entry.']
                  }
                >
                  <div
                    className={`card ${found ? `rarity-${item.rarity}` : ''}`}
                    style={{ padding: 7, textAlign: 'center', opacity: found ? 1 : 0.42, cursor: 'help' }}
                  >
                    <Sprite
                      spriteKey={item.spriteKey}
                      filter={found ? item.spriteFilter : 'brightness(0.1) saturate(0)'}
                      size={38}
                    />
                    <div style={{ fontSize: 11, color: found ? 'var(--text-dim)' : 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {found ? item.name : '???'}
                    </div>
                  </div>
                </Tooltip>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'lucky' && (() => {
        const normalTrigger = (getMonsterLuckyTriggerChance(mods, false, false) * 100).toFixed(2);
        const eliteTrigger = (getMonsterLuckyTriggerChance(mods, true, true) * 100).toFixed(2);
        const oddsRows = getLuckyTableOddsDisplay(state);
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="panel" style={{ borderColor: 'rgba(92,224,157,0.45)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h3 style={{ margin: 0, color: '#5ce09d' }}>Shared Lucky Drop Table (&lt; 2% Trigger)</h3>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-dim)' }}>
                    Every monster kill and opened treasure chest rolls a shared sub-2% Lucky Drop Table containing all <strong>40 skilling outfit pieces</strong> (including Beastmaster!), <strong>4 Lucky-Exclusive Relics</strong>, upgrade caches, and a <strong>Prismatic Jackpot</strong>. Missing skilling pieces get a <strong>2× smart-bias</strong>!
                  </p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    <span className="badge badge-safe tabular">Monsters: {normalTrigger}%</span>
                    <span className="badge badge-gold tabular">Boss / Emberborn: {eliteTrigger}%</span>
                    <span className="badge badge-violet tabular">Chests: 1.15%–1.35%</span>
                    <span className="badge tabular">Hard Cap: 1.45%</span>
                    <span className="badge badge-safe tabular">Triggered: {state.luckyDropsFound ?? 0}×</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-emerald"
                  onClick={() => setView('shop')}
                >
                  Artisan Exchange ({state.artisanThreads ?? 0} 🧵 · {ARTISAN_THREAD_EXCHANGE_COST}/pc)
                </button>
              </div>
            </div>

            {/* 7-Set Skilling Outfit Checklist */}
            <div className="panel">
              <h3 style={{ margin: '0 0 10px', color: 'var(--gold-bright)' }}>8 Skilling Outfits (Lucky Drops &amp; Chests Only)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 10 }}>
                {SKILLING_SET_IDS.map((setId) => {
                  const def = ARMOR_SETS[setId];
                  if (!def) return null;
                  const foundCount = def.pieces.filter((pid) => discoveredSet.has(pid)).length;
                  return (
                    <div
                      key={setId}
                      className="card"
                      style={{
                        borderColor: foundCount === 4 ? 'rgba(92,224,157,0.65)' : undefined,
                        background: foundCount === 4 ? 'rgba(52,194,125,0.06)' : undefined,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <strong style={{ fontSize: 13.5, color: foundCount === 4 ? '#5ce09d' : 'var(--gold-bright)' }}>
                          {def.name}
                        </strong>
                        <span className={`badge tabular ${foundCount === 4 ? 'badge-safe' : 'badge-gold'}`} style={{ fontSize: 11 }}>
                          {foundCount}/4
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>
                        2-pc: {def.twoPieceLabel} · 3-pc: {def.threePieceLabel} · 4-pc: {def.fourPieceLabel}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 5, marginTop: 8 }}>
                        {def.pieces.map((pid) => {
                          const it = ITEMS[pid];
                          if (!it) return null;
                          const found = discoveredSet.has(pid);
                          return (
                            <Tooltip
                              key={pid}
                              title={it.name}
                              subtitle={found ? 'Discovered' : 'Missing · 2× Lucky Bias'}
                              lines={[it.description]}
                            >
                              <div
                                style={{
                                  padding: 5,
                                  borderRadius: 6,
                                  border: `1px solid ${found ? 'rgba(92,224,157,0.5)' : 'var(--border-muted)'}`,
                                  background: 'rgba(0,0,0,0.35)',
                                  textAlign: 'center',
                                  opacity: found ? 1 : 0.45,
                                }}
                              >
                                <Sprite
                                  spriteKey={it.spriteKey}
                                  filter={found ? it.spriteFilter : 'brightness(0.15) saturate(0)'}
                                  size={28}
                                />
                              </div>
                            </Tooltip>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Lucky Table Odds Inspector */}
            <div className="panel">
              <h3 style={{ margin: '0 0 10px', color: '#5ce09d' }}>Lucky Drop Table Odds (When Activated)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 7 }}>
                {oddsRows.map(({ entry, effectivePct, biased, owned, locked, reqLabel }) => {
                  const it = entry.itemId ? ITEMS[entry.itemId] : null;
                  const catLabel =
                    entry.category === 'jackpot'
                      ? 'Jackpot'
                      : entry.category === 'relic'
                        ? 'Lucky Relic'
                        : entry.category === 'cache'
                          ? 'Cache'
                          : 'Skilling';
                  return (
                    <div
                      key={entry.id}
                      className="card"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        padding: '7px 9px',
                        opacity: locked ? 0.58 : 1,
                        borderColor: entry.category === 'jackpot' ? 'rgba(124,246,255,0.5)' : entry.category === 'relic' ? 'rgba(242,204,118,0.45)' : undefined,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        <Sprite spriteKey={it?.spriteKey ?? 'sys_chest'} filter={locked ? 'brightness(0.45) saturate(0.25)' : it?.spriteFilter} size={26} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {owned ? '✓ ' : locked ? '🔒 ' : ''}{entry.label}
                          </div>
                          <div style={{ display: 'flex', gap: 4, alignItems: 'center', marginTop: 2, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                              {catLabel}{entry.max > 1 ? ` (${entry.min}–${entry.max}×)` : ''}
                            </span>
                            {!locked && biased && (
                              <span className="badge badge-safe" style={{ fontSize: 9.5, padding: '0 4px' }}>
                                2× Bias
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {locked ? (
                        <span className="badge badge-lethal" style={{ fontSize: 10, padding: '1px 5px', flexShrink: 0 }}>
                          🔒 Req {reqLabel ?? 'Level'}
                        </span>
                      ) : (
                        <span className="badge badge-gold tabular" style={{ fontSize: 11, flexShrink: 0 }}>
                          {effectivePct.toFixed(2)}%
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
