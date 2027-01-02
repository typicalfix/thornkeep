import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Compass,
  Flame,
  Keyboard,
  Package,
  Shield,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { EARLY_GAME_STEPS, isGuideStepDone } from '../data/guideSteps';
import { isFeatureUnlocked } from '../data/progressionUnlocks';
import { getRoadmapProgress, ROADMAP_ERAS } from '../data/roadmapMilestones';
import { ITEMS } from '../data/items';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { formatFrenzySummary } from '../engine/modifiers';
import { Sprite } from './Sprite';

type GuideTab = 'checklist' | 'roadmap' | 'loop' | 'combat' | 'loot' | 'endgame';

export const GuideView: React.FC = () => {
  const { state, setView } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
    })),
  );
  const [tab, setTab] = useState<GuideTab>('checklist');

  const phase1Steps = EARLY_GAME_STEPS.filter((st) => st.phase === 1);
  const phase2Steps = EARLY_GAME_STEPS.filter((st) => st.phase === 2);
  const phase1Done = phase1Steps.filter((st) => isGuideStepDone(st, state)).length;
  const phase2Done = phase2Steps.filter((st) => isGuideStepDone(st, state)).length;
  const [phase1Open, setPhase1Open] = useState(() => phase1Done < phase1Steps.length || phase2Done === phase2Steps.length);
  const [phase2Open, setPhase2Open] = useState(true);

  const completedCount = phase1Done + phase2Done;
  const pct = Math.round((completedCount / EARLY_GAME_STEPS.length) * 100);
  const roadmap = getRoadmapProgress(state);
  const ownedChestCount =
    Object.entries(state.bank).reduce((sum, [id, q]) => (q > 0 && ITEMS[id]?.kind === 'chest' ? sum + q : sum), 0) +
    Object.entries(state.inventory ?? {}).reduce((sum, [id, q]) => (q > 0 && ITEMS[id]?.kind === 'chest' ? sum + q : sum), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="page-header" style={{ borderColor: 'var(--border-gold)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              background: 'rgba(212,168,79,0.16)',
              border: '1px solid var(--border-gold)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <BookOpen size={26} color="var(--gold-bright)" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 className="page-title">Adventurer&apos;s Gameplay Guide</h1>
            <p className="page-subtitle">
              Everything you need to go from Level 1 wanderer to Rebirth champion — with live progress tracking.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, maxWidth: 420 }}>
              <div className="bar-track" style={{ flex: 1, height: 9 }}>
                <div
                  className="bar-fill"
                  style={{ width: `${pct}%`, background: 'linear-gradient(90deg, var(--gold), var(--emerald))' }}
                />
              </div>
              <span className={`badge tabular ${completedCount === EARLY_GAME_STEPS.length ? 'badge-safe' : 'badge-gold'}`}>
                {completedCount}/{EARLY_GAME_STEPS.length} Steps
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap', fontSize: 12.5 }}>
              {roadmap.nextMilestone ? (
                <>
                  <span style={{ color: 'var(--text-dim)' }}>
                    Next Milestone: <strong style={{ color: 'var(--gold-bright)' }}>{roadmap.nextMilestone.title}</strong> ({roadmap.nextMilestone.requirementLabel})
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ padding: '2px 8px', fontSize: 11.5 }}
                    onClick={() => setTab('roadmap')}
                  >
                    Roadmap <ArrowRight size={11} />
                  </button>
                </>
              ) : (
                <span className="badge badge-safe">★ All {roadmap.totalCount} Realm Milestones Reached!</span>
              )}
            </div>
          </div>
        </div>
        {ownedChestCount > 0 && (
          <button type="button" className="btn btn-sm btn-violet" onClick={() => setView('bank')}>
            Open {ownedChestCount} Starter Chest{ownedChestCount > 1 ? 's' : ''}
          </button>
        )}
      </div>

      <div className="tabs-row">
        {([
          ['checklist', `Starter Roadmap (${completedCount}/${EARLY_GAME_STEPS.length})`],
          ['roadmap', `Roadmap (${roadmap.completedCount}/${roadmap.totalCount})`],
          ['loop', '1. Skilling & Core Loop'],
          ['combat', '2. Combat & Loadouts'],
          ['loot', '3. Bank, Forge & Eternal Gear'],
          ['endgame', '4. Upgrades, Bosses & Rebirth'],
        ] as Array<[GuideTab, string]>).map(([k, label]) => (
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

      {tab === 'checklist' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 12.5, color: 'var(--text-dim)', padding: '0 2px' }}>
            Follow these {EARLY_GAME_STEPS.length} progression steps across Phase 1 (First Steps) and Phase 2 (Growing Stronger) — every step checks off automatically as you play (and stays completed after Rebirth)!
          </div>
          {([
            { key: 'p1', title: 'Phase 1 — First Steps', subtitle: 'Gathering, Cooking, Gear & Your First Fight', steps: phase1Steps, doneCount: phase1Done, open: phase1Open, toggle: () => setPhase1Open((v) => !v) },
            { key: 'p2', title: 'Phase 2 — Growing Stronger', subtitle: 'Farming, Shop, Blessings, Houses, Forge, Bosses & Pets', steps: phase2Steps, doneCount: phase2Done, open: phase2Open, toggle: () => setPhase2Open((v) => !v) },
          ]).map((grp) => (
            <div key={grp.key} className="panel" style={{ padding: 0, overflow: 'hidden' }}>
              <button
                type="button"
                onClick={grp.toggle}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '10px 14px',
                  background: grp.open ? 'rgba(212,168,79,0.08)' : 'transparent',
                  border: 'none',
                  borderBottom: grp.open ? '1px solid var(--border-subtle)' : 'none',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {grp.open ? <ChevronDown size={15} color="var(--gold-bright)" /> : <ChevronRight size={15} color="var(--text-muted)" />}
                  <strong style={{ color: 'var(--gold-bright)', fontSize: 14 }}>{grp.title}</strong>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{grp.subtitle}</span>
                </div>
                <span className={`badge tabular ${grp.doneCount === grp.steps.length ? 'badge-safe' : 'badge-gold'}`} style={{ fontSize: 11 }}>
                  {grp.doneCount}/{grp.steps.length}
                </span>
              </button>
              {grp.open && (
                <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {grp.steps.map((step) => {
                    const isDone = isGuideStepDone(step, state);
                    return (
                      <div
                        key={step.id}
                        className="card"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '10px 12px',
                          borderColor: isDone ? 'rgba(52,194,125,0.52)' : undefined,
                          background: isDone ? 'rgba(52,194,125,0.06)' : undefined,
                        }}
                      >
                        {isDone ? (
                          <CheckCircle2 size={20} color="#5ce09d" style={{ flexShrink: 0 }} />
                        ) : (
                          <Circle size={20} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                        )}
                        <Sprite spriteKey={step.sprite} size={34} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: 13.5, color: isDone ? '#8cf0be' : 'var(--gold-bright)' }}>
                            {step.title}
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 2 }}>{step.tip}</div>
                        </div>
                        <button
                          type="button"
                          className={`btn btn-sm ${isDone ? '' : 'btn-gold'}`}
                          style={{ flexShrink: 0 }}
                          onClick={() => setView(step.targetView)}
                        >
                          {step.actionLabel} <ArrowRight size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'roadmap' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 12.5, color: 'var(--text-dim)', padding: '0 2px' }}>
            Your long-term progression timeline from first Forge unlock through Rebirth 10 and Pinnacle Sovereigns.
          </div>
          {ROADMAP_ERAS.map((era) => {
            const eraItems = roadmap.items.filter((it) => it.era === era.id);
            const eraDone = eraItems.filter((it) => it.done).length;
            return (
              <div key={era.id} className="panel" style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                  <div>
                    <strong style={{ fontSize: 14.5, color: era.accent }}>{era.title}</strong>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{era.subtitle}</div>
                  </div>
                  <span className={`badge tabular ${eraDone === eraItems.length ? 'badge-safe' : 'badge-gold'}`}>
                    {eraDone}/{eraItems.length}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, borderLeft: `2px solid ${era.accent}44`, paddingLeft: 14, marginLeft: 7 }}>
                  {eraItems.map((item) => {
                    const canGo = isFeatureUnlocked(state, item.targetView);
                    return (
                      <div
                        key={item.id}
                        className="card"
                        style={{
                          position: 'relative',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '10px 12px',
                          borderColor: item.done
                            ? 'rgba(52,194,125,0.52)'
                            : item.isNext
                              ? 'rgba(242,204,118,0.85)'
                              : undefined,
                          background: item.done
                            ? 'rgba(52,194,125,0.06)'
                            : item.isNext
                              ? 'rgba(242,204,118,0.08)'
                              : undefined,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            left: -21,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            background: item.done ? '#5ce09d' : item.isNext ? '#f2cc76' : '#3b4252',
                            border: item.isNext ? '2px solid #fff3c4' : '2px solid var(--bg-panel)',
                          }}
                        />
                        {item.done ? (
                          <CheckCircle2 size={19} color="#5ce09d" style={{ flexShrink: 0 }} />
                        ) : (
                          <Circle size={19} color={item.isNext ? '#f2cc76' : 'var(--text-muted)'} style={{ flexShrink: 0 }} />
                        )}
                        <Sprite spriteKey={item.spriteKey} size={32} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 700, fontSize: 13.5, color: item.done ? '#8cf0be' : item.isNext ? 'var(--gold-bright)' : 'var(--text-main)' }}>
                              {item.title}
                            </span>
                            {item.isNext && <span className="badge badge-gold" style={{ fontSize: 10 }}>NEXT UP</span>}
                            <span className="badge" style={{ fontSize: 10.5, color: 'var(--text-dim)' }}>{item.requirementLabel}</span>
                            <span className={`tabular ${item.done ? 'badge badge-safe' : ''}`} style={{ fontSize: 11, color: item.done ? undefined : 'var(--text-muted)' }}>
                              {item.currentLabel}
                            </span>
                          </div>
                          <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginTop: 2 }}>{item.unlockSummary}</div>
                        </div>
                        <button
                          type="button"
                          className={`btn btn-sm ${item.isNext ? 'btn-gold' : ''}`}
                          style={{ flexShrink: 0 }}
                          disabled={!canGo}
                          title={canGo ? `Go to ${item.title}` : `Locked (${item.requirementLabel})`}
                          onClick={() => setView(item.targetView)}
                        >
                          Go <ArrowRight size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'loop' && (
        <div className="grid-2">
          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Compass size={16} /> Gathering → Crafting Loop
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>Mining → Forging:</strong> Smelting only needs <strong>1 ore per bar</strong> (Copper, Iron, Silverite, Cobalt, Malachite, Emerald, Aetherite, Crimsonite, Obsidian, Voidstone, Celestial). Craft melee gear &amp; tools across tier tabs!</li>
              <li><strong>Logging → Bonfires &amp; Bowcraft:</strong> Burn logs in Bonfires for a live <strong>Bonfire Global XP buff</strong>, or carve bows in Bowcraft for Archery combat.</li>
              <li><strong>Angling → Cooking:</strong> Catch raw fish and cook them (matched 1:1 with Angling pace) into Auto-Heal food for safe Combat, Heisting, and Acrobatics idling.</li>
              <li><strong>Beastcraft &amp; Pets:</strong> Tame beasts with optional bait (+50% XP/Bond &amp; 2× Shards/Treats), run real-time Beast Expeditions, feed Pet Treats for Bond XP, and combine 20 Egg Shards into Mystery Eggs.</li>
              <li><strong>Hunting &amp; Crafting:</strong> Gather hides &amp; gems to craft full Archery armor, Sorcery robes, and rings/amulets with special passives.</li>
              <li><strong>Heisting &amp; Acrobatics:</strong> Heisting generates fast early Gold &amp; chests; leveling <strong>Acrobatics</strong> permanently boosts Evasion, Action Speed, Attack Speed, Gold, and Heisting stealth! Both support <strong>Auto-Heal</strong> &amp; live safety checks for risk-free idling.</li>
            </ul>
          </div>

          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: '#5ce09d', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Flame size={16} /> Parallel Systems &amp; Ember Surge
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>Parallel Farming:</strong> Plant allotment, herb, and spirit seeds — they grow in the background while you do ANY other activity!</li>
              <li><strong>Ember Surge:</strong> Every skilling action charges the Ember Surge meter. At 100%, <strong>Ember Surge</strong> erupts ({formatFrenzySummary()}, capped at 60s).</li>
              <li><strong>Skill Level Passives:</strong> Every skill shows its live passive bonuses and Lv 100 Master Perk + Master Mantle right at the top of its page!</li>
              <li><strong>Offline Progress:</strong> Closing the app safely simulates up to 24h (expandable in the Shop) of skilling, cultivating, and combat when you return.</li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'combat' && (
        <div className="grid-2">
          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: '#ff948b', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Swords size={16} /> Combat Triangle &amp; Equipment Sets
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>Combat Triangle:</strong> <span style={{ color: '#ff948b' }}>Melee</span> beats <span style={{ color: '#6ceaa3' }}>Archery</span> → <span style={{ color: '#6ceaa3' }}>Archery</span> beats <span style={{ color: '#cfb8ff' }}>Sorcery</span> → <span style={{ color: '#cfb8ff' }}>Sorcery</span> beats <span style={{ color: '#ff948b' }}>Melee</span>! Advantage grants +25% Accuracy, +35% Damage, and +12% Damage Reduction (Disadvantage: -25% Acc, -25% DMG, -12% DR).</li>
              <li><strong>Sorcery Needs No Runes:</strong> Equip any staff and cast freely — zero rune upkeep!</li>
              <li><strong>Equipment Sets Control Style:</strong> Your active Equipment Set (#1, #2, #3) automatically determines your combat style based on the weapon &amp; armor equipped in that set.</li>
              <li><strong>Safe Bank Editing:</strong> You can inspect and swap gear on Set #2 or Set #3 in the <strong>Bank</strong> tab without changing your active combat loadout!</li>
              <li><strong>Auto-Switch Upgrade:</strong> Buy the <em>Tactical Loadout Signet</em> in the Bounty Shop to automatically swap to whichever unlocked Equipment Set counters each enemy!</li>
            </ul>
          </div>

          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Shield size={16} /> Safety Calculator, Bloodlust &amp; Blessings
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>SAFE / RISKY / LETHAL Badge:</strong> Compares the monster&apos;s worst-case hit (including zone hazards &amp; boss specials) against your <strong>Auto-Heal</strong> threshold. Always aim for <span style={{ color: '#5ce09d' }}>SAFE</span> before leaving combat idle!</li>
              <li><strong>Bloodlust &amp; Specials:</strong> Fighting charges <strong>Bloodlust</strong>; at 100% you enter <strong>Bloodlust</strong> (+ASPD, +DMG, +Crit, +Lifesteal). Your style Special Attack fires automatically when Auto-Special is ON.</li>
              <li><strong>Blessings &amp; Auto-Bury:</strong> Bury bones (or buy <em>Bonekeeper&apos;s Urn</em> in the Shop to auto-bury bones in combat!) to sustain vows like Ward of Steel, Ward of Gales, and Ward of Null.</li>
              <li><strong>Zone Hazards:</strong> Crypts, Citadel, Dreadspire, Void, Sanctum, Sundered Throne, and Abyssal Crucible deal hazard damage unless countered with Warden&apos;s Ward Shield, Purifier Pendant, high-tier armor, or Aegis Sigils.</li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'loot' && (
        <div className="grid-2">
          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Package size={16} /> Inventory, Loot Box, Bank Tags &amp; Forge
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>32-Slot Stackable Inventory (Right):</strong> Skilling items land here first (and overflow safely to Bank if full). Buy <em>Courier&apos;s Satchel</em> to send skilling items straight to Bank.</li>
              <li><strong>Monster Loot Box:</strong> Drops land in the glowing box beneath the enemy. Click to loot, or buy <em>Auto-Loot Magnet</em> (Lv 1 → Inv, Lv 2 → Bank).</li>
              <li><strong>Custom Bank Tabs + Auto-Tags:</strong> Click <strong>+</strong> (or drag any item onto <strong>+</strong>) to create a Bank Tab. Click <strong>+ Add Tags</strong> on any custom tab to auto-collect Metals, Melee, Archery, Sorcery, Food, Bones, Chests, Emberforged, Eternal, and more!</li>
              <li><strong>Placeholders &amp; Sorting:</strong> Toggle <em>Placeholders</em> so withdrawn items keep their slot, and sort any tab by Rarity, Tag/Style, Req Level, or Slot.</li>
              <li><strong>Forge:</strong> Spend Refinement Stones &amp; Gold to temper gear up to <strong>+20 (+25 at R2 / +30 at R10; +2.5% Off, +4% Def/HP &amp; +0.12% DR per rank)</strong>.</li>
              <li><strong>Salvage vs Sell:</strong> Choose to sell unwanted gear for instant Gold or <strong>Salvage</strong> it for universal <strong>Ember Dust</strong> plus a chance at <strong>Refinement Stones</strong> and <strong>Void Crystals</strong>! Unlock <em>Merchant&apos;s Ledger</em> (Auto-Sell) and <em>Runesmith&apos;s Crucible</em> (Auto-Salvage) in the Shop, then customize exact rarity and per-item rules via <strong>Auto-Rules</strong>.</li>
            </ul>
          </div>

          <div className="panel" style={{ borderColor: 'rgba(124,246,255,0.45)' }}>
            <h3 style={{ margin: '0 0 8px', color: '#7cf6ff', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Sparkles size={16} /> Emberborn Monsters, Uniques, Emberforged &amp; ∞ Eternal Gear
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>✦ Emberborn Monsters:</strong> Rare glowing foes with higher HP &amp; damage that award <strong>3× Gold, 2.25× XP, 2.5× Drop Rate, 3× Emberforged/Eternal gear chance &amp; +2 Bonus Loot rolls!</strong></li>
              <li><strong>★ Unique Monster Drops:</strong> Every monster &amp; boss drops an exclusive relic with a special combat effect. Uniques do <strong>NOT</strong> count toward armor set bonuses — trade off a 4-pc capstone for a Unique, or pair Uniques with <strong>2-pc / 3-pc set bonuses!</strong></li>
              <li><strong>✨ Emberforged Gear:</strong> Rare roll on drops, crafts, and chests with <strong>+20% stats</strong> and full armor-set compatibility with normal pieces.</li>
              <li><strong style={{ color: '#7cf6ff' }}>∞ Eternal Artifacts:</strong> Ultra-rare prismatic tier with <strong>+40% stats, faster weapons, 6× value</strong>, full set compatibility, AND <strong style={{ color: 'var(--gold-bright)' }}>permanently carries over Rebirth along with its Forge refinement!</strong></li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'endgame' && (
        <div className="grid-2">
          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Trophy size={16} /> Best Early Upgrades to Prioritize
            </h3>
            <ol style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.7 }}>
              <li><strong>Auto-Heal Mastery</strong> (Shop) — Tier 1 (20% HP) is <strong>built-in free</strong>; Shop ranks raise your trigger to 30% / 40% / 50%!</li>
              <li><strong>Extra Equipment Sets</strong> (Shop) — build Melee, Archery, and Sorcery presets.</li>
              <li><strong>Auto-Loot Magnet</strong> (Shop) — routes monster drops cleanly into Inventory/Bank.</li>
              <li><strong>Skeleton Key &amp; Bonekeeper&apos;s Urn</strong> (Shop) — auto-opens chests and auto-buries bones for infinite Blessings!</li>
              <li><strong>Auto-Bounty Writ &amp; Tactical Loadout Signet</strong> (Bounty Shop) — fully automates Bounty farming &amp; triangle countering.</li>
            </ol>
          </div>

          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: '#c4a4fa', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Sparkles size={16} /> Collection Buffs, Dungeons, Bosses &amp; Rebirth
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>Collection Log Milestones:</strong> Discovering items, monsters, bosses, and pets unlocks <strong>10 permanent stacking buffs</strong> (XP, Gold, Drop Rate, Damage, Speed, Crit &amp; Double Loot).</li>
              <li><strong>Great Houses &amp; Pets:</strong> Swear an oath to a Great House for active buffs and earn permanent Rank passives. Pets grant passive bonuses just by owning them — and fight beside you!</li>
              <li><strong>Endless Dungeons &amp; World Bosses:</strong> Push repeatable zone gauntlets for milestones &amp; checkpoints, and defeat 2-phase World Bosses for mythic sets.</li>
              <li><strong>Altar of Rebirth (Top Bar):</strong> Once all 22 skills hit Lv 100 and all quests are claimed, ascend for permanent multipliers &amp; a 16-node Talent Tree — keeping <strong>Core Auto-QoL, Bank Slots, Loadouts, Slot Empowering, Sovereign Vault, Pets, Houses, Achievements, Bank Tabs &amp; ∞ Eternal / ❖ Pinnacle Gear!</strong> (Gold Shop power/economy upgrades and Bounty Marks &amp; Bounty Shop reset each run.)</li>
            </ul>
          </div>
        </div>
      )}

      <div className="panel" style={{ padding: '12px 14px' }}>
        <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 7, fontSize: 14 }}>
          <Keyboard size={15} /> Keyboard Shortcuts (Press <code>?</code> Anytime)
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: 6, fontSize: 12.5, color: 'var(--text-dim)' }}>
          <div><strong style={{ color: 'var(--text-main)' }}>H</strong> — Overview</div>
          <div><strong style={{ color: 'var(--text-main)' }}>G</strong> — Gameplay Guide</div>
          <div><strong style={{ color: 'var(--text-main)' }}>L</strong> — Collection Log</div>
          <div><strong style={{ color: 'var(--text-main)' }}>C</strong> — Combat</div>
          <div><strong style={{ color: 'var(--text-main)' }}>B</strong> — Bank &amp; Loadouts</div>
          <div><strong style={{ color: 'var(--text-main)' }}>F</strong> — Forge</div>
          <div><strong style={{ color: 'var(--text-main)' }}>M</strong> — Mining</div>
          <div><strong style={{ color: 'var(--text-main)' }}>S</strong> — Forging</div>
          <div><strong style={{ color: 'var(--text-main)' }}>P</strong> — Blessings</div>
          <div><strong style={{ color: 'var(--text-main)' }}>T</strong> — Hero Titles · <strong style={{ color: 'var(--text-main)' }}>K</strong> — Stats &amp; Records</div>
          <div><strong style={{ color: 'var(--text-main)' }}>?</strong> — Credits &amp; Hotkeys</div>
          <div><strong style={{ color: 'var(--text-main)' }}>Esc</strong> — Close dialogs</div>
        </div>
      </div>
    </div>
  );
};
