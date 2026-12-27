import React from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { REBIRTH_MILESTONES, REBIRTH_TALENTS, rebirthTalentCost } from '../data/realmSystems';
import { calculateRebirthShards, canRebirth, countOwnedEternalItems } from '../engine/rebirthEngine';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

const BRANCHES = [
  { id: 'economy', title: 'Economy & Fortune', color: 'var(--gold-bright)' },
  { id: 'warfare', title: 'Warfare & Blood', color: '#f27c8b' },
  { id: 'artisan', title: 'Artisan & Speed', color: '#5ce09d' },
  { id: 'mastery', title: 'Mastery & Spirit', color: '#c4a4fa' },
] as const;

export const RebirthView: React.FC = () => {
  const { state, performRebirth, buyRebirthTalent } = useGameStore();
  const check = canRebirth(state);
  const shardsPending = calculateRebirthShards(state);
  const ownedEternals = countOwnedEternalItems(state);

  return (
    <div>
      <div className="page-header" style={{ borderColor: 'rgba(149,100,237,0.5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sprite spriteKey="sys_rebirth" size={56} />
          <div>
            <h1 className="page-title">Altar of Rebirth</h1>
            <p className="page-subtitle">
              Master every skill (Lv 100) and claim every quest to ascend for massive permanent rewards:
              <strong> +50% XP, +35% Gold, +25% Drop Rate, +20% All Damage, +10% Double Loot &amp; +3 free gear refinement</strong> per Rebirth tier!
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-violet tabular">Rebirth Tier: {state.rebirthCount}</span>
              <span className="badge badge-gold tabular">Shards: {state.rebirthShards}</span>
              <span className="badge badge-safe tabular">Next Rebirth: +{shardsPending} Shards</span>
              <span className="badge badge-eternal tabular" title="All ∞ Eternal items and their Forge refinements carry over into your Bank upon Rebirth!">
                ∞ Eternal Gear Kept: {ownedEternals}
              </span>
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <button
            type="button"
            className="btn btn-violet"
            disabled={!check.ready}
            onClick={() => {
              if (window.confirm(`Perform Rebirth #${state.rebirthCount + 1}? Skills, Gold, and regular Bank items reset (with a rich Rebirth care package!), while ∞ Eternal Gear (${ownedEternals} owned + Forge ranks), Pets, Appearance, House Rep, Hunting Store, Bank Tabs, Achievements & Talents are KEPT.`)) {
                performRebirth();
              }
            }}
          >
            Ascend Now (+{shardsPending} Shards)
          </button>
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 6 }}>{check.reason}</div>
        </div>
      </div>

      {/* Ascension Requirements Checklist */}
      <div className="grid-2" style={{ marginBottom: 14 }}>
        <div className="panel" style={{ borderColor: check.maxSkillsCount >= check.totalSkillsCount ? 'var(--emerald)' : 'var(--border-subtle)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontWeight: 700, color: check.maxSkillsCount >= check.totalSkillsCount ? 'var(--emerald)' : 'var(--gold-bright)' }}>
              {check.maxSkillsCount >= check.totalSkillsCount && <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />}
              Max All Skills (Lv 100)
            </span>
            <span className="tabular badge badge-gold">{check.maxSkillsCount} / {check.totalSkillsCount}</span>
          </div>
          <div className="bar-track" style={{ height: 9 }}>
            <div
              className="bar-fill"
              style={{
                width: `${(check.maxSkillsCount / Math.max(1, check.totalSkillsCount)) * 100}%`,
                background: 'linear-gradient(90deg, var(--gold), var(--emerald))',
              }}
            />
          </div>
        </div>

        <div className="panel" style={{ borderColor: check.questsDone >= check.questsTotal ? 'var(--emerald)' : 'var(--border-subtle)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontWeight: 700, color: check.questsDone >= check.questsTotal ? 'var(--emerald)' : 'var(--gold-bright)' }}>
              {check.questsDone >= check.questsTotal && <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />}
              Claim All Quests
            </span>
            <span className="tabular badge badge-violet">{check.questsDone} / {check.questsTotal}</span>
          </div>
          <div className="bar-track" style={{ height: 9 }}>
            <div
              className="bar-fill"
              style={{
                width: `${(check.questsDone / Math.max(1, check.questsTotal)) * 100}%`,
                background: 'linear-gradient(90deg, var(--violet), var(--emerald))',
              }}
            />
          </div>
        </div>
      </div>

      {/* Kept Forever vs Resets Breakdown */}
      <div className="grid-2" style={{ marginBottom: 14 }}>
        <div className="panel" style={{ padding: '12px 14px', borderColor: 'rgba(52,194,125,0.45)' }}>
          <div style={{ fontWeight: 700, fontSize: 12.5, color: '#5ce09d', marginBottom: 4 }}>✓ Kept Forever</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)', lineHeight: 1.55 }}>
            <strong>∞ Eternal Gear</strong> (+ Forge ranks), <strong>Pets</strong>, <strong>Factions &amp; Rep</strong>,{' '}
            <strong>Upgrade Shop</strong> (Gold &amp; Trophies), <strong>Bank Tabs</strong>, <strong>Achievements</strong>,{' '}
            <strong>Appearance</strong>, <strong>Dungeon Checkpoints</strong> &amp; <strong>Rebirth Talents</strong>.
          </div>
        </div>
        <div className="panel" style={{ padding: '12px 14px', borderColor: 'rgba(242,124,139,0.4)' }}>
          <div style={{ fontWeight: 700, fontSize: 12.5, color: '#f28b97', marginBottom: 4 }}>↺ Resets (with Care Package)</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-dim)', lineHeight: 1.55 }}>
            All 21 skill levels (back to Lv 1), regular Gold &amp; Bank items, and active Bounty/Combat tasks. You restart with{' '}
            <strong>{(5000 * (state.rebirthCount + 1)).toLocaleString()}g</strong>, Salmon food, Ashen Chests &amp; Refinement Stones.
          </div>
        </div>
      </div>

      {/* Rebirth Milestones */}
      <div className="panel" style={{ marginBottom: 16 }}>
        <h3 style={{ margin: '0 0 10px', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Sparkles size={16} /> Ascension Milestones
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
          {REBIRTH_MILESTONES.map((ms) => {
            const unlocked = state.rebirthCount >= ms.count;
            return (
              <div key={ms.count} className={`card ${unlocked ? 'rarity-legendary' : ''}`} style={{ opacity: unlocked ? 1 : 0.62 }}>
                <div style={{ fontWeight: 700, fontSize: 12.5, color: unlocked ? 'var(--gold-bright)' : 'var(--text-dim)' }}>
                  {ms.title} {unlocked ? '✓' : ''}
                </div>
                <div style={{ fontSize: 11, color: unlocked ? '#5ce09d' : 'var(--text-muted)', marginTop: 3 }}>
                  {ms.bonusLabel}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4-Branch Deep Ascension Talent Tree */}
      <h3 style={{ color: 'var(--gold-bright)', margin: '0 0 12px' }}>Ascension Talent Tree (16 Nodes)</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {BRANCHES.map((br) => {
          const nodes = REBIRTH_TALENTS.filter((t) => (t.branch ?? 'mastery') === br.id);
          return (
            <div key={br.id} className="panel">
              <h4 style={{ margin: '0 0 10px', color: br.color }}>{br.title}</h4>
              <div className="grid-2">
                {nodes.map((t) => {
                  const rank = state.rebirthTalents[t.id] ?? 0;
                  const maxed = rank >= t.maxRank;
                  const cost = rebirthTalentCost(t, rank);
                  return (
                    <div key={t.id} className={`card ${rank > 0 ? 'rarity-epic' : ''}`}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, color: br.color }}>{t.name}</span>
                        <span className="tabular" style={{ fontSize: 11.5, color: 'var(--gold)' }}>{rank}/{t.maxRank}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-dim)', margin: '6px 0 10px' }}>{t.description}</div>
                      <button
                        type="button"
                        className="btn btn-sm btn-violet"
                        style={{ width: '100%' }}
                        disabled={maxed || state.rebirthShards < cost}
                        onClick={() => buyRebirthTalent(t.id)}
                      >
                        {maxed ? 'MAXED' : `Upgrade (${cost} Shards)`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
