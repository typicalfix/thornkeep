import React from 'react';
import { BookOpen, X } from 'lucide-react';
import { getActionsForSkill } from '../data/actions';
import { ALL_ITEMS, ITEMS } from '../data/items';
import { PETS } from '../data/realmSystems';
import { SKILLS } from '../data/skills';
import { PRAYERS } from '../data/supportSystems';
import { formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { getCachedUiModifiers } from '../engine/modifiers';
import { getEffectiveActionStats, getOwnedQty } from '../engine/skillEngine';
import type { NonCombatSkillId, SkillId } from '../types/game';
import { Sprite } from './Sprite';

interface SkillWikiModalProps {
  skillId: SkillId;
  onClose: () => void;
}

export const SkillWikiModal: React.FC<SkillWikiModalProps> = ({ skillId, onClose }) => {
  const state = useGameStore((s) => s.state);
  const mods = getCachedUiModifiers(state);
  const meta = SKILLS[skillId];
  const progress = state.skills[skillId];
  const isNonCombat = meta.category !== 'combat';
  const actions = isNonCombat ? getActionsForSkill(skillId as NonCombatSkillId) : [];
  const tools = ALL_ITEMS.filter((it) => it.kind === 'tool' && it.stats?.toolSkill === skillId)
    .sort((a, b) => (a.levelReq ?? 0) - (b.levelReq ?? 0));
  const skillingGear = ALL_ITEMS.filter(
    (it) =>
      it.isSkillingGear &&
      Boolean(it.modifiers?.skillXpPct?.[skillId] || it.modifiers?.skillDoublingPct?.[skillId] || it.modifiers?.skillIntervalReductionPct?.[skillId]),
  );
  const matchingPets = PETS.filter(
    (p) => p.passiveModifiers.skillXpPct?.[skillId] || p.passiveModifiers.skillDoublingPct?.[skillId],
  );
  const vows = PRAYERS.filter((p) => {
    const isSkillVow = p.category === 'skilling';
    if (isNonCombat) return isSkillVow;
    return !isSkillVow;
  }).slice(0, 6);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 180,
        background: 'rgba(6, 9, 15, 0.78)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div className="wiki-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sprite spriteKey={`skill_${skillId}`} size={42} />
            <div>
              <h2 style={{ margin: 0, color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 7, fontSize: 20 }}>
                <BookOpen size={18} /> {meta.name} Wiki
              </h2>
              <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
                Current Level: <strong className="tabular" style={{ color: 'var(--emerald)' }}>Lv {progress.level} / 100</strong> · {formatNumber(Math.floor(progress.xp))} XP
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close Wiki">
            <X size={15} />
          </button>
        </div>

        <div className="card" style={{ borderColor: 'var(--border-gold)', fontSize: 13, lineHeight: 1.45 }}>
          <div style={{ color: 'var(--text-main)' }}>{meta.description}</div>
          <div style={{ marginTop: 6, color: 'var(--gold-bright)' }}>
            <strong>Lv 100 Master Perk &amp; Mantle:</strong> {meta.masterPerk}
          </div>
        </div>

        {actions.length > 0 && (
          <div>
            <h4 style={{ margin: '0 0 8px', color: 'var(--gold)', fontSize: 13.5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Actions, Nodes &amp; Recipes ({actions.length})
            </h4>
            <div style={{ maxHeight: 240, overflowY: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 8 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.04)', textAlign: 'left', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '6px 8px' }}>Action</th>
                    <th style={{ padding: '6px 8px' }}>Req</th>
                    <th style={{ padding: '6px 8px' }}>XP (Base → Live)</th>
                    <th style={{ padding: '6px 8px' }}>Time (Base → Live)</th>
                    <th style={{ padding: '6px 8px' }}>Inputs → Output</th>
                  </tr>
                </thead>
                <tbody>
                  {actions.map((a) => {
                    const locked = progress.level < a.levelReq;
                    const eff = getEffectiveActionStats(state, a, mods);
                    return (
                      <tr key={a.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)', opacity: locked ? 0.62 : 1 }}>
                        <td style={{ padding: '5px 8px', fontWeight: 700, color: locked ? 'var(--text-muted)' : 'var(--text-main)' }}>{a.name}</td>
                        <td className="tabular" style={{ padding: '5px 8px', color: locked ? '#ff7c8a' : '#6ef0b4' }}>Lv {a.levelReq}</td>
                        <td className="tabular" style={{ padding: '5px 8px' }}>+{a.xp} → <span style={{ color: '#7cc2f5' }}>+{eff.xpPerAction}</span></td>
                        <td className="tabular" style={{ padding: '5px 8px' }}>{(a.baseIntervalMs / 1000).toFixed(1)}s → <span style={{ color: '#5ce09d' }}>{(eff.intervalMs / 1000).toFixed(2)}s</span></td>
                        <td style={{ padding: '5px 8px', color: 'var(--text-dim)' }}>
                          {(a.inputs ?? []).length > 0 ? (a.inputs ?? []).map((inp) => `${inp.qty}× ${ITEMS[inp.itemId]?.name ?? inp.itemId}`).join(', ') + ' → ' : ''}
                          {a.outputs.map((o) => `${o.qty}× ${ITEMS[o.itemId]?.name ?? o.itemId}`).join(', ')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tools.length > 0 && (
          <div>
            <h4 style={{ margin: '0 0 8px', color: 'var(--gold)', fontSize: 13.5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Tools Ladder ({tools.length})
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 6 }}>
              {tools.map((t) => {
                const owned = getOwnedQty(state, t.id);
                return (
                  <div key={t.id} className="card" style={{ padding: 8, display: 'flex', alignItems: 'center', gap: 8, borderColor: owned > 0 ? 'rgba(92,224,157,0.5)' : undefined }}>
                    <Sprite spriteKey={t.spriteKey} filter={t.spriteFilter} size={28} />
                    <div style={{ minWidth: 0, fontSize: 11.5 }}>
                      <div style={{ fontWeight: 700, color: `var(--rarity-${t.rarity})` }}>{t.name}</div>
                      <div style={{ color: 'var(--text-dim)' }}>Lv {t.levelReq ?? 1} · +{t.stats?.toolSpeedPct ?? 0}% Spd · +{t.stats?.toolYieldPct ?? 0}% 2×</div>
                      <div style={{ color: owned > 0 ? '#6ef0b4' : 'var(--text-muted)' }}>{owned > 0 ? `Owned: ${owned}` : 'Not owned'}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {skillingGear.length > 0 && (
          <div>
            <h4 style={{ margin: '0 0 8px', color: '#82ffe8', fontSize: 13.5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Skilling Outfit Pieces ({skillingGear.length}) — Lucky Drops, Chests &amp; Artisan Threads
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))', gap: 6 }}>
              {skillingGear.map((g) => {
                const owned = getOwnedQty(state, g.id);
                return (
                  <div key={g.id} className="card" style={{ padding: 8, display: 'flex', alignItems: 'center', gap: 8, borderColor: owned > 0 ? 'rgba(94,242,214,0.55)' : undefined }}>
                    <Sprite spriteKey={g.spriteKey} filter={g.spriteFilter} size={28} />
                    <div style={{ minWidth: 0, fontSize: 11.5 }}>
                      <div style={{ fontWeight: 700, color: `var(--rarity-${g.rarity})` }}>{g.name}</div>
                      <div style={{ color: 'var(--text-dim)' }}>{g.description}</div>
                      <div style={{ color: owned > 0 ? '#6ef0b4' : 'var(--text-muted)' }}>{owned > 0 ? `Owned: ${owned}` : 'Exchange: 4 Artisan Threads'}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div className="card" style={{ padding: 10 }}>
            <h4 style={{ margin: '0 0 6px', color: '#d8beff', fontSize: 12.5, textTransform: 'uppercase' }}>Matching Companions</h4>
            {matchingPets.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Any global XP / Luck pet helps {meta.name}.</div>
            ) : (
              matchingPets.map((p) => {
                const owned = state.ownedPets.includes(p.id);
                return (
                  <div key={p.id} style={{ fontSize: 12, marginBottom: 4, color: owned ? '#6ef0b4' : 'var(--text-dim)' }}>
                    <strong>{owned ? p.name : '??? (Undiscovered)'}</strong> — {owned ? p.passiveLabel : 'Found while training / bossing'}
                  </div>
                );
              })
            )}
          </div>
          <div className="card" style={{ padding: 10 }}>
            <h4 style={{ margin: '0 0 6px', color: 'var(--gold)', fontSize: 12.5, textTransform: 'uppercase' }}>
              {isNonCombat ? 'Skilling Blessings' : 'Combat Blessings'}
            </h4>
            {vows.map((v) => (
              <div key={v.id} style={{ fontSize: 12, marginBottom: 4, color: 'var(--text-dim)' }}>
                <strong>{v.name}</strong> (Lv {v.levelReq}): {v.description}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
