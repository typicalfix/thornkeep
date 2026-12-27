import React, { useState } from 'react';
import { Swords } from 'lucide-react';
import { ALL_MONSTERS, WORLD_BOSSES } from '../data/combat';
import { ALL_ITEMS, ITEMS, UNIQUE_DROP_ITEMS } from '../data/items';
import { ACHIEVEMENTS, getQuestProgress, QUESTS } from '../data/realmSystems';
import { formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import type { ItemDef } from '../types/game';
import { Sprite } from './Sprite';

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

export const QuestsCodexView: React.FC = () => {
  const { state, claimQuest, startZoneCombat, startWorldBoss } = useGameStore();
  const [tab, setTab] = useState<'quests' | 'uniques' | 'achievements' | 'codex'>('quests');
  const [questFilter, setQuestFilter] = useState<'all' | 'ready' | 'active' | 'claimed'>('all');

  const uniquesFound = UNIQUE_DROP_ITEMS.filter((u) => state.discoveredItems.includes(u.id)).length;
  const readyQuestCount = QUESTS.filter((q) => !state.claimedQuests.includes(q.id) && getQuestProgress(state, q) >= q.target).length;

  const filteredQuests = QUESTS.filter((q) => {
    const claimed = state.claimedQuests.includes(q.id);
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
    return Number(bReady) - Number(aReady) || Number(aClaimed) - Number(bClaimed);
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
            <h1 className="page-title">Quests, Unique Drops &amp; Codex</h1>
            <p className="page-subtitle">
              Track quests, permanent achievements, and hunt all {UNIQUE_DROP_ITEMS.length} monster-exclusive unique relics!
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-gold tabular">Quests: {state.claimedQuests.length}/{QUESTS.length}</span>
              <span className="badge badge-unique tabular">★ Uniques: {uniquesFound}/{UNIQUE_DROP_ITEMS.length}</span>
              <span className="badge badge-violet tabular">Achievements: {state.unlockedAchievements.length}/{ACHIEVEMENTS.length}</span>
              <span className="badge badge-safe tabular">
                Codex: {state.discoveredItems.filter((id) => Boolean(ITEMS[id] && !ITEMS[id].isShiny && !ITEMS[id].isEternal)).length}/{ALL_ITEMS.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs-row">
        <button type="button" className={`tab-btn ${tab === 'quests' ? 'active' : ''}`} onClick={() => setTab('quests')}>Guided Quests</button>
        <button type="button" className={`tab-btn ${tab === 'uniques' ? 'active' : ''}`} onClick={() => setTab('uniques')}>
          ★ Unique Drops ({uniquesFound}/{UNIQUE_DROP_ITEMS.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'achievements' ? 'active' : ''}`} onClick={() => setTab('achievements')}>Achievements</button>
        <button type="button" className={`tab-btn ${tab === 'codex' ? 'active' : ''}`} onClick={() => setTab('codex')}>Item Codex</button>
      </div>

      {tab === 'quests' && (
        <div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
            {([
              ['all', `All (${QUESTS.length})`],
              ['ready', `Ready (${readyQuestCount})`],
              ['active', 'In Progress'],
              ['claimed', `Claimed (${state.claimedQuests.length})`],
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
            {readyQuestCount > 0 && (
              <button
                type="button"
                className="btn btn-sm btn-emerald"
                style={{ marginLeft: 'auto' }}
                onClick={() => {
                  for (const q of QUESTS) {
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
              const ready = prog >= q.target && !claimed;
              return (
                <div key={q.id} className={`card ${ready ? 'active-card' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700, color: claimed ? 'var(--emerald)' : 'var(--gold-bright)' }}>
                        {q.title} {claimed ? '✓' : ''}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{q.description}</div>
                      <div className="tabular" style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                        Progress: {Math.min(prog, q.target)} / {q.target} · Reward: {formatNumber(q.rewardGold)}g
                        {q.rewardSlayerCoins ? ` + ${q.rewardSlayerCoins} BM` : ''}
                        {q.rewardRebirthShards ? ` + ${q.rewardRebirthShards} Shards` : ''}
                        {q.rewardFrenzySec ? ` + ${q.rewardFrenzySec}s Frenzy!` : ''}
                      </div>
                    </div>
                    <button type="button" className={`btn btn-sm ${ready ? 'btn-emerald' : ''}`} disabled={!ready} onClick={() => claimQuest(q.id)}>
                      {claimed ? 'Claimed' : ready ? 'Claim!' : 'In Progress'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'uniques' && (
        <div className="grid-3">
          {UNIQUE_DROP_ITEMS.map((item) => {
            const found = state.discoveredItems.includes(item.id);
            const srcName = item.uniqueDropFrom ?? '';
            const preview = uniqueStatsPreview(item);
            return (
              <div key={item.id} className={`card rarity-${item.rarity}`} style={{ opacity: found ? 1 : 0.82 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={46} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: `var(--rarity-${item.rarity})` }}>
                      ★ {item.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                      From: <strong>{srcName}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                      <span className={`badge ${found ? 'badge-safe' : 'badge-unique'}`} style={{ fontSize: 9.5 }}>
                        {found ? 'Collected ✓' : 'Not Found'}
                      </span>
                      {item.levelReq && item.skillReq && (
                        <span className={`badge ${state.skills[item.skillReq].level >= item.levelReq ? 'badge-safe' : 'badge-lethal'}`} style={{ fontSize: 9.5 }}>
                          REQ: {item.skillReq.slice(0, 3).toUpperCase()} {item.levelReq}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {preview && (
                  <div style={{ fontSize: 11, color: '#f6d37f', marginTop: 8 }}>{preview}</div>
                )}
                {item.uniqueEffect && (
                  <div style={{ fontSize: 11, color: '#d4b8ff', marginTop: 4 }}>
                    ⚡ <strong>{item.uniqueEffect.name}:</strong> {item.uniqueEffect.description}
                  </div>
                )}
                <div style={{ fontSize: 10.5, color: 'var(--emerald)', marginTop: 3 }}>
                  ★ Wildcard Set piece (never breaks set bonuses)
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{item.description}</div>
                <button
                  type="button"
                  className="btn btn-sm btn-gold"
                  style={{ width: '100%', marginTop: 9 }}
                  onClick={() => handleHuntSource(srcName)}
                >
                  <Swords size={12} /> Hunt {srcName}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'achievements' && (
        <div className="grid-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = state.unlockedAchievements.includes(ach.id);
            return (
              <div key={ach.id} className={`card ${unlocked ? 'rarity-legendary' : ''}`} style={{ opacity: unlocked ? 1 : 0.6 }}>
                <div style={{ fontWeight: 700, color: unlocked ? 'var(--gold-bright)' : 'var(--text-dim)' }}>
                  {unlocked ? '★ ' : ''}{ach.title}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)', margin: '4px 0' }}>{ach.description}</div>
                <div style={{ fontSize: 11, color: '#5ce09d' }}>{ach.bonusLabel}</div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'codex' && (
        <div className="grid-bank">
          {ALL_ITEMS.map((item) => {
            const found = state.discoveredItems.includes(item.id);
            return (
              <div
                key={item.id}
                className={`card ${found ? `rarity-${item.rarity}` : ''}`}
                style={{ padding: 7, textAlign: 'center', opacity: found ? 1 : 0.45 }}
                title={found ? `${item.name} — ${item.description}` : 'Undiscovered item'}
              >
                <Sprite
                  spriteKey={item.spriteKey}
                  filter={found ? item.spriteFilter : 'brightness(0.1) saturate(0)'}
                  size={38}
                />
                <div style={{ fontSize: 9.5, color: found ? 'var(--text-dim)' : 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {found ? item.name : '???'}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
