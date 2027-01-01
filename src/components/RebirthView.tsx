import React from 'react';
import { CheckCircle2, Flame, ShieldAlert, Sparkles } from 'lucide-react';
import { EMBER_ECHOES, getUnlockedEchoSlots, REBIRTH_TRIALS } from '../data/rebirthMechanics';
import { getQuestProgress, REBIRTH_MILESTONES, REBIRTH_TALENTS, rebirthTalentCost } from '../data/realmSystems';
import { SKILLS } from '../data/skills';
import { formatNumber } from '../data/xp';
import { calculateRebirthShards, canRebirth, countOwnedEternalItems } from '../engine/rebirthEngine';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import type { ViewId } from '../types/game';
import { Sprite } from './Sprite';

const BRANCHES = [
  { id: 'economy', title: 'Economy & Fortune', color: 'var(--gold-bright)' },
  { id: 'warfare', title: 'Warfare & Blood', color: '#f27c8b' },
  { id: 'artisan', title: 'Artisan & Speed', color: '#5ce09d' },
  { id: 'mastery', title: 'Mastery & Spirit', color: '#c4a4fa' },
] as const;

export const RebirthView: React.FC = () => {
  const {
    state, setView, performRebirth, buyRebirthTalent, toggleEmberEcho, toggleRebirthTrial,
    buyAutoClaimRandomEvents, toggleAutoClaimRandomEvents, buyAutoEquipBestTool, toggleAutoEquipBestTool,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
      performRebirth: s.performRebirth,
      buyRebirthTalent: s.buyRebirthTalent,
      toggleEmberEcho: s.toggleEmberEcho,
      toggleRebirthTrial: s.toggleRebirthTrial,
      buyAutoClaimRandomEvents: s.buyAutoClaimRandomEvents,
      toggleAutoClaimRandomEvents: s.toggleAutoClaimRandomEvents,
      buyAutoEquipBestTool: s.buyAutoEquipBestTool,
      toggleAutoEquipBestTool: s.toggleAutoEquipBestTool,
    })),
  );
  const check = canRebirth(state);
  const shardsPending = calculateRebirthShards(state);
  const ownedEternals = countOwnedEternalItems(state);
  const unlockedEchoSlots = getUnlockedEchoSlots(state.rebirthCount);
  const equippedEchoes = state.equippedEmberEchoes ?? [];
  const activeTrials = state.activeRebirthTrials ?? [];

  return (
    <div>
      <div className="page-header" style={{ borderColor: 'rgba(149,100,237,0.5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sprite spriteKey="sys_rebirth" size={56} />
          <div>
            <h1 className="page-title">Altar of Rebirth</h1>
            <p className="page-subtitle">
              Master every skill (Lv 100) and claim every quest to ascend for massive permanent rewards:
              <strong> +18% XP, +15% Gold, +10% Drop Rate, +4% All Damage, +5% Double Loot &amp; +2 free gear refinement (up to +10)</strong> per Rebirth tier (soft-capped smoothly beyond threshold). <strong>∞ Eternal &amp; ❖ Pinnacle gear carry over!</strong>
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
              if (window.confirm(`Perform Rebirth #${state.rebirthCount + 1}? Skills, Gold, regular Bank items, Gold Shop power/economy upgrades, Hunting Store & Trophies, and Bounty Marks/Shop reset (with a rich Rebirth care package!), while ∞ Eternal Gear (${ownedEternals} owned + Forge ranks), Pets, Appearance, House Rep, Core Auto-QoL/Capacity, Sovereign Vault, Bank Tabs, Achievements & Talents are KEPT.`)) {
                performRebirth();
              }
            }}
          >
            Ascend Now (+{shardsPending} Shards)
          </button>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 6 }}>{check.reason}</div>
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
          {check.missingSkillIds.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginBottom: 5 }}>
                Unmaxed Skills ({check.missingSkillIds.length}):
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, maxHeight: 150, overflowY: 'auto' }}>
                {check.missingSkillIds.map((sid) => {
                  const skDef = SKILLS[sid];
                  const lv = state.skills[sid]?.level ?? 1;
                  return (
                    <button
                      key={sid}
                      type="button"
                      className="btn btn-sm"
                      style={{ fontSize: 11, padding: '2px 7px', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      onClick={() => setView(skDef.category === 'combat' ? 'combat' : (sid as ViewId))}
                      title={`Go to ${skDef.name}`}
                    >
                      <Sprite spriteKey={`skill_${sid}`} size={13} />
                      <span>{skDef.name}</span>
                      <span className="tabular" style={{ color: 'var(--gold-bright)' }}>Lv {lv}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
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
          {check.remainingQuests.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5, gap: 8 }}>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                  Remaining ({check.remainingQuests.length})
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-violet"
                  style={{ fontSize: 11, padding: '2px 8px' }}
                  onClick={() => setView('quests')}
                >
                  Go to Quests →
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 150, overflowY: 'auto' }}>
                {[...check.remainingQuests]
                  .sort((a, b) => {
                    const aReady = getQuestProgress(state, a) >= a.target;
                    const bReady = getQuestProgress(state, b) >= b.target;
                    return Number(bReady) - Number(aReady);
                  })
                  .map((q) => {
                    const prog = getQuestProgress(state, q);
                    const ready = prog >= q.target;
                    return (
                      <div
                        key={q.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: 11.5,
                          padding: '3px 7px',
                          borderRadius: 6,
                          background: ready ? 'rgba(52,194,125,0.12)' : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${ready ? 'rgba(52,194,125,0.35)' : 'var(--border-subtle)'}`,
                        }}
                      >
                        <span style={{ color: ready ? '#5ce09d' : 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {q.title}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, flexShrink: 0 }} className="tabular">
                          {ready && <span className="badge badge-safe" style={{ fontSize: 9.5, padding: '1px 5px' }}>Ready!</span>}
                          <span style={{ color: ready ? '#5ce09d' : 'var(--text-muted)' }}>
                            {formatNumber(Math.min(prog, q.target))} / {formatNumber(q.target)}
                          </span>
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Kept Forever vs Resets Breakdown */}
      <div className="grid-2" style={{ marginBottom: 14 }}>
        <div className="panel" style={{ padding: '12px 14px', borderColor: 'rgba(52,194,125,0.45)' }}>
          <div style={{ fontWeight: 700, fontSize: 12.5, color: '#5ce09d', marginBottom: 4 }}>✓ Kept Forever</div>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.55 }}>
            <strong>∞ Eternal &amp; ❖ Pinnacle Gear</strong> (+ Forge ranks), <strong>Slot Empowering</strong>, <strong>Pets, Bond, Incubator &amp; Awakened Pets</strong>,{' '}
            <strong>Hero Titles &amp; Records</strong>, <strong>Combat Style Perks</strong>, <strong>Factions &amp; Rep</strong>, <strong>Core Auto-QoL, Bank Slots &amp; Loadouts</strong>,{' '}
            <strong>Sovereign Seals &amp; Vault</strong>, <strong>Artisan Threads</strong>, <strong>Bank Tabs</strong>, <strong>Achievements, Challenges &amp; Collection Log</strong>,{' '}
            <strong>Appearance</strong>, <strong>Dungeon Checkpoints</strong>, <strong>Rebirth Talents</strong> &amp; <strong>Shards</strong>.
          </div>
        </div>
        <div className="panel" style={{ padding: '12px 14px', borderColor: 'rgba(242,124,139,0.4)' }}>
          <div style={{ fontWeight: 700, fontSize: 12.5, color: '#f28b97', marginBottom: 4 }}>↺ Resets (with Care Package)</div>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.55 }}>
            All 23 skill levels (back to Lv 1, or R5–R20 headstart levels), regular Gold &amp; Bank items, <strong>Gold Shop power/economy upgrades</strong>, <strong>Hunting Store &amp; Trophies</strong>, <strong>Bounty Marks &amp; Bounty Shop</strong>, and active Bounty/Combat tasks. You restart with{' '}
            <strong>{(5000 * (state.rebirthCount + 1)).toLocaleString()}g</strong>, Salmon food, Ashen Chests &amp; Refinement Stones.
          </div>
        </div>
      </div>

      {/* Post-Rebirth Eternal Unlock Banner & Ember Herald's Seal (Auto-Claim Random Events) */}
      <div className="grid-2" style={{ marginBottom: 14 }}>
        <div className="panel" style={{ padding: '12px 14px', borderColor: 'rgba(124,246,255,0.45)' }}>
          <div style={{ fontWeight: 700, fontSize: 13.5, color: '#7cf6ff', marginBottom: 4 }}>
            ∞ Eternal Artifacts {state.rebirthCount >= 1 ? '(Unlocked ✓)' : '(Unlocks at R1)'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.5 }}>
            {state.rebirthCount >= 1
              ? `Active! Every gear drop, craft, and chest can roll ∞ Eternal (+40% stats, faster weapons, Rebirth-safe). Current Rebirth bonus: +${Math.min(50, (state.rebirthCount - 1) * 10)}% relative Eternal odds.`
              : 'Complete Rebirth 1 to automatically unlock ultra-rare ∞ Eternal gear (free, no purchase needed) — +40% stats, faster weapons, and permanent Rebirth carry-over!'}
          </div>
        </div>
        <div className="panel" style={{ padding: '12px 14px', borderColor: state.autoClaimRandomEventsUnlocked ? 'var(--emerald)' : 'var(--border-gold)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--gold-bright)', marginBottom: 4 }}>
              Ember Herald&apos;s Seal (Auto-Claim Events)
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.45 }}>
              Automatically claims Random Events the instant they spawn with <strong>+15% bonus Gold &amp; Frenzy charge</strong> (logged quietly to Adventure Feed).
            </div>
          </div>
          {state.autoClaimRandomEventsUnlocked ? (
            <button
              type="button"
              className={`btn btn-sm ${state.autoClaimRandomEventsEnabled !== false ? 'btn-emerald' : ''}`}
              style={{ flexShrink: 0 }}
              onClick={toggleAutoClaimRandomEvents}
            >
              {state.autoClaimRandomEventsEnabled !== false ? 'Auto: ON' : 'Auto: OFF'}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-sm btn-violet"
              style={{ flexShrink: 0 }}
              disabled={state.rebirthCount < 1 || state.rebirthShards < 45}
              onClick={buyAutoClaimRandomEvents}
            >
              {state.rebirthCount < 1 ? 'Requires R1' : '45 Shards'}
            </button>
          )}
        </div>
      </div>

      {/* Artisan's Toolbelt Sigil (Auto-Equip Best Tool — R1+, 35 Shards) */}
      <div className="panel" style={{ padding: '12px 14px', marginBottom: 14, borderColor: state.autoEquipBestToolUnlocked ? 'var(--emerald)' : 'var(--border-gold)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13.5, color: '#5ce09d', marginBottom: 4 }}>
            Artisan&apos;s Toolbelt Sigil (Auto-Equip Best Tool)
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.45 }}>
            Automatically equips your strongest usable <strong>Pickaxe</strong>, <strong>Hatchet</strong> &amp; <strong>Fishing Rod</strong> (∞ Eternal &gt; ✨ Emberforged &gt; Normal) on level-up or tool drop!
          </div>
        </div>
        {state.autoEquipBestToolUnlocked ? (
          <button
            type="button"
            className={`btn btn-sm ${state.autoEquipBestToolEnabled !== false ? 'btn-emerald' : ''}`}
            style={{ flexShrink: 0 }}
            onClick={toggleAutoEquipBestTool}
          >
            {state.autoEquipBestToolEnabled !== false ? 'Auto: ON' : 'Auto: OFF'}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-sm btn-gold"
            style={{ flexShrink: 0 }}
            disabled={state.rebirthCount < 1 || state.rebirthShards < 35}
            onClick={buyAutoEquipBestTool}
          >
            {state.rebirthCount < 1 ? 'Requires R1' : '35 Shards'}
          </button>
        )}
      </div>

      {/* Ember Echoes (Slottable Post-Rebirth Powers) */}
      <div className="panel" style={{ marginBottom: 16, borderColor: unlockedEchoSlots > 0 ? 'rgba(168,130,255,0.5)' : undefined }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <h3 style={{ margin: 0, color: '#d6baff', display: 'flex', alignItems: 'center', gap: 7 }}>
            <Flame size={16} /> Ember Echoes (Post-Rebirth Powers)
          </h3>
          <span className={`badge tabular ${unlockedEchoSlots > 0 ? 'badge-violet' : 'badge-gold'}`}>
            {unlockedEchoSlots > 0
              ? `Slots Equipped: ${equippedEchoes.length} / ${unlockedEchoSlots}`
              : 'Unlocks at Rebirth R1 (R1:1 · R2:2 · R4:3 · R5:4 · R15:5 slots)'}
          </span>
        </div>
        <div className="grid-3">
          {EMBER_ECHOES.map((echo) => {
            const unlocked = state.rebirthCount >= echo.rebirthReq;
            const equipped = equippedEchoes.includes(echo.id);
            return (
              <div
                key={echo.id}
                className={`card ${equipped ? 'active-card rarity-epic' : ''}`}
                style={{ opacity: unlocked ? 1 : 0.62, display: 'flex', flexDirection: 'column', gap: 6 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontWeight: 800, fontSize: 13, color: equipped ? '#d8c0ff' : 'var(--gold-bright)' }}>
                    {echo.name}
                  </span>
                  <span className="badge badge-gold" style={{ fontSize: 11 }}>R{echo.rebirthReq}+</span>
                </div>
                <div style={{ fontSize: 13, color: '#5ce09d', fontWeight: 700 }}>{echo.badgeLabel}</div>
                <div style={{ fontSize: 13, color: 'var(--text-dim)', flex: 1 }}>{echo.description}</div>
                <button
                  type="button"
                  className={`btn btn-sm ${equipped ? 'btn-emerald' : unlocked ? 'btn-violet' : ''}`}
                  disabled={!unlocked}
                  onClick={() => toggleEmberEcho(echo.id)}
                >
                  {!unlocked ? `Requires R${echo.rebirthReq}` : equipped ? 'Equipped ✓ (Unequip)' : 'Equip Echo'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ascended Trials (Optional Risk/Reward Challenge Modes) */}
      <div className="panel" style={{ marginBottom: 16, borderColor: activeTrials.length > 0 ? 'rgba(207,68,85,0.65)' : undefined }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <div>
            <h3 style={{ margin: 0, color: '#ff948b', display: 'flex', alignItems: 'center', gap: 7 }}>
              <ShieldAlert size={16} /> Ascended Trials (Stackable Challenges)
            </h3>
            <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 2 }}>
              Toggle any combination of risk/reward vows after Rebirth R1 to earn huge bonuses and unlock Ascended Challenges!
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span className={`badge tabular ${activeTrials.length > 0 ? 'badge-lethal' : 'badge-gold'}`}>
              {state.rebirthCount >= 1 ? `${activeTrials.length} Active` : 'Unlocks at Rebirth R1'}
            </span>
            <button type="button" className="btn btn-sm" onClick={() => setView('quests')}>
              View Challenges
            </button>
          </div>
        </div>
        <div className="grid-2">
          {REBIRTH_TRIALS.map((trial) => {
            const unlocked = state.rebirthCount >= 1;
            const active = activeTrials.includes(trial.id);
            return (
              <div
                key={trial.id}
                className={`card ${active ? 'rarity-mythic' : ''}`}
                style={{
                  opacity: unlocked ? 1 : 0.62,
                  borderColor: active ? 'rgba(207,68,85,0.75)' : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: 13.5, color: active ? '#ffb3bd' : 'var(--gold-bright)' }}>
                    {trial.name}
                  </span>
                  <span className="badge badge-lethal" style={{ fontSize: 11 }}>{trial.drawbackLabel}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>{trial.description}</div>
                <div style={{ fontSize: 13, color: '#5ce09d', fontWeight: 700 }}>Reward: {trial.rewardLabel}</div>
                <button
                  type="button"
                  className={`btn btn-sm ${active ? 'btn-crimson' : unlocked ? 'btn-gold' : ''}`}
                  disabled={!unlocked}
                  onClick={() => toggleRebirthTrial(trial.id)}
                >
                  {!unlocked ? 'Unlocks at R1' : active ? 'ACTIVE — Click to Disable' : 'Activate Trial'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rebirth Milestones */}
      <div className="panel" style={{ marginBottom: 16 }}>
        <h3 style={{ margin: '0 0 10px', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Sparkles size={16} /> Ascension Milestones (R1–R20)
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(225px, 1fr))', gap: 8, maxHeight: 420, overflowY: 'auto', paddingRight: 4 }}>
          {REBIRTH_MILESTONES.map((ms) => {
            const unlocked = state.rebirthCount >= ms.count;
            return (
              <div key={ms.count} className={`card ${unlocked ? (ms.count >= 20 ? 'rarity-mythic' : 'rarity-legendary') : ''}`} style={{ opacity: unlocked ? 1 : 0.65 }}>
                <div style={{ fontWeight: 700, fontSize: 12.5, color: unlocked ? 'var(--gold-bright)' : 'var(--text-dim)' }}>
                  {ms.title} {unlocked ? '✓' : ''}
                </div>
                {ms.mechanicLabel && (
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: unlocked ? '#7cf6ff' : '#c4a4fa', marginTop: 2 }}>
                    ★ {ms.mechanicLabel}
                  </div>
                )}
                <div style={{ fontSize: 12.5, color: unlocked ? '#5ce09d' : 'var(--text-muted)', marginTop: 3 }}>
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
                        <span className="tabular" style={{ fontSize: 13, color: 'var(--gold)' }}>{rank}/{t.maxRank}</span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-dim)', margin: '6px 0 10px' }}>{t.description}</div>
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
