import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Lightbulb, Sparkles, X } from 'lucide-react';
import { getActionsForSkill } from '../data/actions';
import { AGILITY_TRIALS, STANCE_CONFIG } from '../data/agilityTrials';
import { COMBAT_ZONES } from '../data/combat';
import { ALL_ITEMS, ITEMS } from '../data/items';
import { FACTIONS, PETS, SHOP_UPGRADES_BY_ID } from '../data/realmSystems';
import { ALL_SKILL_IDS, SKILLS, SKILLS_BY_CATEGORY } from '../data/skills';
import { SKILL_WIKI_GUIDES } from '../data/skillWikiData';
import { PRAYERS } from '../data/supportSystems';
import { formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { findSeedSources } from '../engine/itemHelpers';
import { ARTISAN_DOUBLING_CAP, ARTISAN_SKILL_IDS, getCachedUiModifiers, MASTERWORK_CAP } from '../engine/modifiers';
import { getEffectiveActionStats, getOwnedQty } from '../engine/skillEngine';
import type { NonCombatSkillId, SkillId } from '../types/game';
import { Sprite } from './Sprite';

interface SkillWikiModalProps {
  skillId: SkillId;
  onClose: () => void;
}

export const SkillWikiModal: React.FC<SkillWikiModalProps> = ({ skillId, onClose }) => {
  const [activeSkillId, setActiveSkillId] = useState<SkillId>(skillId);

  useEffect(() => {
    setActiveSkillId(skillId);
  }, [skillId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const state = useGameStore((s) => s.state);
  const setView = useGameStore((s) => s.setView);
  const mods = getCachedUiModifiers(state);

  const meta = SKILLS[activeSkillId];
  const guide = SKILL_WIKI_GUIDES[activeSkillId];
  const progress = state.skills[activeSkillId];
  const isNonCombat = meta.category !== 'combat';
  const isArtisan = ARTISAN_SKILL_IDS.has(activeSkillId);
  const actions = isNonCombat ? getActionsForSkill(activeSkillId as NonCombatSkillId) : [];
  const tools = ALL_ITEMS.filter((it) => it.kind === 'tool' && it.stats?.toolSkill === activeSkillId)
    .sort((a, b) => (a.levelReq ?? 0) - (b.levelReq ?? 0));
  const skillingGear = ALL_ITEMS.filter(
    (it) =>
      it.isSkillingGear &&
      Boolean(
        it.modifiers?.skillXpPct?.[activeSkillId] ||
        it.modifiers?.skillDoublingPct?.[activeSkillId] ||
        it.modifiers?.skillIntervalReductionPct?.[activeSkillId] ||
        it.modifiers?.skillMasterworkPct?.[activeSkillId],
      ),
  );
  const matchingPets = PETS.filter(
    (p) =>
      p.sourceSkill === activeSkillId ||
      p.passiveModifiers.skillXpPct?.[activeSkillId] ||
      p.passiveModifiers.skillDoublingPct?.[activeSkillId] ||
      p.passiveModifiers.skillMasterworkPct?.[activeSkillId],
  );
  const vows = PRAYERS.filter((p) => (isNonCombat ? p.category === 'skilling' : p.category !== 'skilling')).slice(0, 6);
  const recommendedHouse = guide.recommendedHouseId ? FACTIONS[guide.recommendedHouseId] : null;
  const boneItems = activeSkillId === 'prayer' ? ALL_ITEMS.filter((i) => i.kind === 'bone').sort((a, b) => (a.prayerRestore ?? 0) - (b.prayerRestore ?? 0)) : [];
  const seedItems = activeSkillId === 'cultivating' ? ALL_ITEMS.filter((i) => i.kind === 'seed') : [];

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
      <div className="wiki-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 860, maxHeight: '88vh', overflowY: 'auto' }}>
        {/* Header + Skill Switcher */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Sprite spriteKey={`skill_${activeSkillId}`} size={44} />
            <div>
              <h2 style={{ margin: 0, color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 7, fontSize: 20 }}>
                <BookOpen size={18} /> {meta.name} Wiki
              </h2>
              <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
                Current Level: <strong className="tabular" style={{ color: 'var(--emerald)' }}>Lv {progress.level} / 100</strong> · {formatNumber(Math.floor(progress.xp))} XP
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <select
              aria-label="Switch skill wiki"
              value={activeSkillId}
              onChange={(e) => setActiveSkillId(e.target.value as SkillId)}
              style={{ fontSize: 12.5, padding: '5px 8px' }}
            >
              <optgroup label="Combat">
                {SKILLS_BY_CATEGORY.combat.map((id) => <option key={id} value={id}>{SKILLS[id].name}</option>)}
              </optgroup>
              <optgroup label="Gathering">
                {SKILLS_BY_CATEGORY.gathering.map((id) => <option key={id} value={id}>{SKILLS[id].name}</option>)}
              </optgroup>
              <optgroup label="Artisan">
                {SKILLS_BY_CATEGORY.artisan.map((id) => <option key={id} value={id}>{SKILLS[id].name}</option>)}
              </optgroup>
              <optgroup label="Support">
                {SKILLS_BY_CATEGORY.support.map((id) => <option key={id} value={id}>{SKILLS[id].name}</option>)}
              </optgroup>
            </select>
            <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close Wiki">
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Overview & Master Perk */}
        <div className="card" style={{ borderColor: 'var(--border-gold)', fontSize: 13, lineHeight: 1.45 }}>
          <div style={{ color: 'var(--text-main)' }}>{meta.description}</div>
          <div style={{ marginTop: 6, color: 'var(--gold-bright)' }}>
            <strong>Lv 100 Master Perk &amp; Mantle:</strong> {meta.masterPerk}
          </div>
        </div>

        {/* How to Train 3-Step Loop + Synergies & Tips */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
          <div className="card" style={{ padding: 10 }}>
            <h4 style={{ margin: '0 0 6px', color: '#6ef0b4', fontSize: 12.5, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 5 }}>
              <CheckCircle2 size={13} /> How to Train (Quick Loop)
            </h4>
            <ol style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-main)', lineHeight: 1.5 }}>
              {guide.howToTrain.map((step, i) => (
                <li key={i} style={{ marginBottom: 4 }}>{step}</li>
              ))}
            </ol>
          </div>
          <div className="card" style={{ padding: 10 }}>
            <h4 style={{ margin: '0 0 6px', color: 'var(--gold-bright)', fontSize: 12.5, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Lightbulb size={13} /> Synergies &amp; Key Tips
            </h4>
            <div style={{ fontSize: 12.5, color: 'var(--text-main)', marginBottom: 6 }}>
              <strong>Synergy:</strong> {guide.synergies}
            </div>
            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: 'var(--text-dim)', lineHeight: 1.45 }}>
              {guide.tips.map((tip, i) => <li key={i} style={{ marginBottom: 3 }}>{tip}</li>)}
            </ul>
          </div>
        </div>

        {/* Artisan Masterwork Box */}
        {isArtisan && (
          <div className="card" style={{ padding: '8px 12px', borderColor: 'rgba(196,164,250,0.45)', background: 'rgba(149,100,237,0.08)', fontSize: 12.5 }}>
            <strong style={{ color: '#d8beff' }}>✨ Masterwork ({Math.round(MASTERWORK_CAP * 100)}% Cap) &amp; Artisan Doubling ({Math.round(ARTISAN_DOUBLING_CAP * 100)}% Cap):</strong>{' '}
            Every craft consumes <strong>100%</strong> of its ingredients. Gear crafts never double — instead Masterwork rolls pre-refined <strong>+1–+3 Forge rank</strong>, better Emberforged odds, <strong>+50% XP</strong>, &amp; <strong>2.5× Ember Surge charge</strong>. Non-gear outputs (bars, food, potions, Ember Dust recipes) can double up to {Math.round(ARTISAN_DOUBLING_CAP * 100)}% and grant +1 bonus bottle / +35% Bonfire time on Masterwork.
          </div>
        )}

        {/* Recommended Shop Upgrades, Great House & Potions */}
        <div className="card" style={{ padding: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 6 }}>
            <h4 style={{ margin: 0, color: '#f6d37f', fontSize: 12.5, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Sparkles size={13} /> Best Shop Upgrades, House &amp; Potions
            </h4>
            <button type="button" className="btn btn-sm btn-gold" onClick={() => { onClose(); setView('shop'); }}>
              Open Shop
            </button>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: 12 }}>
            {guide.recommendedShopIds.map((uid) => {
              const up = SHOP_UPGRADES_BY_ID[uid];
              if (!up) return null;
              const rank = state.qolUpgrades[uid] ?? state.huntingUpgrades[uid] ?? 0;
              const maxed = rank >= up.maxLevel;
              return (
                <span key={uid} className={`badge ${maxed ? 'badge-safe' : rank > 0 ? 'badge-gold' : ''}`}>
                  {up.name}: {maxed ? 'Owned ✓' : `${rank}/${up.maxLevel}`}
                </span>
              );
            })}
            {recommendedHouse && (
              <span className={`badge ${state.swornFaction === recommendedHouse.id ? 'badge-safe' : 'badge-violet'}`}>
                House: {recommendedHouse.name} {state.swornFaction === recommendedHouse.id ? '(Sworn)' : ''}
              </span>
            )}
            {guide.recommendedPotionIds.map((pid) => {
              const pot = ITEMS[pid];
              if (!pot) return null;
              const qty = getOwnedQty(state, pid);
              return (
                <span key={pid} className="badge" style={{ borderColor: 'rgba(69,199,163,0.45)', color: '#6ceaa3' }}>
                  🧪 {pot.name} ({qty})
                </span>
              );
            })}
          </div>
        </div>

        {/* Dedicated Special-Skill Sections */}
        {activeSkillId === 'cultivating' && seedItems.length > 0 && (
          <div>
            <h4 style={{ margin: '0 0 6px', color: '#4ec97b', fontSize: 13, textTransform: 'uppercase' }}>
              Seed Drop Sources ({seedItems.length}) — Sprinkler Rune R1–R3 Automates Full Loop
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 6 }}>
              {seedItems.map((sd) => {
                const sources = findSeedSources(sd.id).slice(0, 3);
                return (
                  <div key={sd.id} className="card" style={{ padding: 7, fontSize: 11.5 }}>
                    <div style={{ fontWeight: 700, color: `var(--rarity-${sd.rarity})` }}>{sd.name} (×{getOwnedQty(state, sd.id)})</div>
                    <div style={{ color: 'var(--text-dim)', marginTop: 2 }}>
                      {sources.length > 0 ? sources.map((s) => s.label).join(' · ') : 'Chests & Lucky Drops'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeSkillId === 'prayer' && boneItems.length > 0 && (
          <div>
            <h4 style={{ margin: '0 0 6px', color: '#e8d089', fontSize: 13, textTransform: 'uppercase' }}>
              Bone Tiers &amp; Active Blessing Slots (1 → 2 → 3 → 4)
            </h4>
            <div style={{ fontSize: 12, color: 'var(--text-dim)', marginBottom: 6 }}>
              Base <strong>1</strong> active Blessing · <strong>+1</strong> Sanctified Altar (Shop) · <strong>+1</strong> Rebirth 1 · <strong>+1</strong> Blessings Lv 100 or Rebirth 5.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 6 }}>
              {boneItems.map((b) => (
                <div key={b.id} className="card" style={{ padding: 7, fontSize: 11.5, display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Sprite spriteKey={b.spriteKey} filter={b.spriteFilter} size={26} />
                  <div>
                    <div style={{ fontWeight: 700, color: `var(--rarity-${b.rarity})` }}>{b.name}</div>
                    <div className="tabular" style={{ color: 'var(--text-dim)' }}>+{Math.ceil((b.prayerRestore ?? 0) * 1.3)} pts · Owned: {getOwnedQty(state, b.id)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSkillId === 'slayer' && (
          <div>
            <h4 style={{ margin: '0 0 6px', color: '#d8a6ff', fontSize: 13, textTransform: 'uppercase' }}>
              Combat Zone Unlock Ladder
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 6 }}>
              {COMBAT_ZONES.map((z) => (
                <div key={z.id} className="card" style={{ padding: 7, fontSize: 12 }}>
                  <div style={{ fontWeight: 700, color: progress.level >= (z.slayerReq ?? 1) && state.rebirthCount >= (z.rebirthReq ?? 0) ? '#6ef0b4' : 'var(--text-main)' }}>
                    {z.name} <span className="tabular" style={{ color: 'var(--text-dim)' }}>(Lv {z.slayerReq ?? 1}{z.rebirthReq ? ` · R${z.rebirthReq}+` : ''})</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>{z.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSkillId === 'agility' && (
          <div>
            <h4 style={{ margin: '0 0 6px', color: '#58b4e6', fontSize: 13, textTransform: 'uppercase' }}>
              Shadow Trials &amp; Stances (Safe / Balanced / Reckless)
            </h4>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6, fontSize: 12 }}>
              {(['safe', 'balanced', 'reckless'] as const).map((st) => (
                <span key={st} className="badge">{STANCE_CONFIG[st].label}: {STANCE_CONFIG[st].rewardMult}× XP/Gold · {STANCE_CONFIG[st].lootMult}× Chest</span>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 6 }}>
              {AGILITY_TRIALS.map((tr) => (
                <div key={tr.id} className="card" style={{ padding: 7, fontSize: 11.5 }}>
                  <div style={{ fontWeight: 700 }}>{tr.name} <span className="tabular" style={{ color: 'var(--emerald)' }}>Lv {tr.levelReq}</span></div>
                  <div style={{ color: 'var(--text-dim)' }}>+{tr.xpReward} XP · {tr.goldMin}–{tr.goldMax}g base</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSkillId === 'salvaging' && (
          <div className="card" style={{ padding: 10, borderColor: 'rgba(230,138,76,0.45)', fontSize: 12.5 }}>
            <strong style={{ color: '#f6b27c' }}>♻ Universal Ember Dust Guide:</strong>{' '}
            Every salvageable item breaks down into <strong>Ember Dust</strong> (scales with level &amp; rarity), plus Refinement Stones / Void Crystals &amp; small Gold. Use <strong>Auto-Queue Spare Gear</strong> (100% XP, works offline) or Instant/Auto-Salvage (40% XP). Skilling Gear also grants <strong>+1 Artisan Thread</strong>.
          </div>
        )}

        {/* Actions Table */}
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
                          {a.artisanThreadsOut ? `${a.artisanThreadsOut}× Artisan Thread` : a.outputs.map((o) => `${o.qty}× ${ITEMS[o.itemId]?.name ?? o.itemId}`).join(', ')}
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
        <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'right' }}>
          Covering all {ALL_SKILL_IDS.length} Thornkeep skills · Use the dropdown above to browse any wiki.
        </div>
      </div>
    </div>
  );
};
