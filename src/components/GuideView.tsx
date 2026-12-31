import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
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
import { EARLY_GAME_STEPS } from '../data/guideSteps';
import { ITEMS } from '../data/items';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { formatFrenzySummary } from '../engine/modifiers';
import { Sprite } from './Sprite';

type GuideTab = 'checklist' | 'loop' | 'combat' | 'loot' | 'endgame';

export const GuideView: React.FC = () => {
  const { state, setView } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setView: s.setView,
    })),
  );
  const [tab, setTab] = useState<GuideTab>('checklist');

  const completedCount = EARLY_GAME_STEPS.filter((st) => st.done(state)).length;
  const pct = Math.round((completedCount / EARLY_GAME_STEPS.length) * 100);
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
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginBottom: 4 }}>
            Follow these 10 early-game steps at your own pace. Every step automatically checks off as you play!
          </div>
          {EARLY_GAME_STEPS.map((step) => {
            const isDone = step.done(state);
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

      {tab === 'loop' && (
        <div className="grid-2">
          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Compass size={16} /> Gathering → Crafting Loop
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>Mining → Smithing:</strong> Smelting only needs <strong>1 ore per bar</strong> (Copper, Iron, Silverite, Cobalt, Malachite, Emerald, Aetherite, Crimsonite, Obsidian, Voidstone, Celestial). Craft melee gear &amp; tools across tier tabs!</li>
              <li><strong>Logging → Bonfires &amp; Bowcraft:</strong> Burn logs in Bonfires for a live <strong>Bonfire Global XP buff</strong>, or carve bows in Bowcraft for Ranged combat.</li>
              <li><strong>Fishing → Cooking:</strong> Catch raw fish and cook them into healing food for combat safety.</li>
              <li><strong>Hunting &amp; Crafting:</strong> Gather hides &amp; gems to craft full Ranged armor, Magic robes, and rings/amulets with special passives.</li>
              <li><strong>Heisting &amp; Acrobatics:</strong> Heisting generates fast early Gold &amp; chests; leveling <strong>Acrobatics</strong> permanently boosts Evasion, Action Speed, Attack Speed, Gold, and Heisting stealth! Both support <strong>Auto-Heal</strong> &amp; live safety checks for risk-free idling.</li>
            </ul>
          </div>

          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: '#5ce09d', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Flame size={16} /> Parallel Systems &amp; Golden Frenzy
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>Parallel Farming:</strong> Plant allotment, herb, and spirit seeds — they grow in the background while you do ANY other activity!</li>
              <li><strong>Golden Frenzy Surge:</strong> Every skilling action charges the gold Surge meter at the top of the screen. At 100%, <strong>Golden Frenzy</strong> erupts ({formatFrenzySummary()}, capped at 60s).</li>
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
              <li><strong>Combat Triangle:</strong> <span style={{ color: '#ff948b' }}>Melee</span> beats <span style={{ color: '#6ceaa3' }}>Ranged</span> → <span style={{ color: '#6ceaa3' }}>Ranged</span> beats <span style={{ color: '#cfb8ff' }}>Magic</span> → <span style={{ color: '#cfb8ff' }}>Magic</span> beats <span style={{ color: '#ff948b' }}>Melee</span>! Advantage grants +15% Accuracy, +20% Damage, and +8% Damage Reduction.</li>
              <li><strong>Magic Needs No Runes:</strong> Equip any staff and cast freely — zero rune upkeep!</li>
              <li><strong>Equipment Sets Control Style:</strong> Your active Equipment Set (#1, #2, #3) automatically determines your combat style based on the weapon &amp; armor equipped in that set.</li>
              <li><strong>Safe Bank Editing:</strong> You can inspect and swap gear on Set #2 or Set #3 in the <strong>Bank</strong> tab without changing your active combat loadout!</li>
              <li><strong>Auto-Switch Upgrade:</strong> Buy the <em>Tactical Loadout Signet</em> in the Bounty Shop to automatically swap to whichever unlocked Equipment Set counters each enemy!</li>
            </ul>
          </div>

          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Shield size={16} /> Safety Calculator, Overdrive &amp; Blessings
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>SAFE / RISKY / LETHAL Badge:</strong> Compares the monster&apos;s worst-case hit (including zone hazards &amp; boss specials) against your <strong>Auto-Heal</strong> threshold. Always aim for <span style={{ color: '#5ce09d' }}>SAFE</span> before leaving combat idle!</li>
              <li><strong>Battle Overdrive &amp; Specials:</strong> Fighting charges <strong>Battle Surge</strong>; at 100% you trigger <strong>Battle Overdrive</strong> (+ASPD, +DMG, +Crit, +Lifesteal). Your style Special Attack fires automatically when Auto-Special is ON.</li>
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
              <li><strong>Custom Bank Tabs + Auto-Tags:</strong> Click <strong>+</strong> (or drag any item onto <strong>+</strong>) to create a Bank Tab. Click <strong>+ Add Tags</strong> on any custom tab to auto-collect Metals, Melee, Ranged, Magic, Food, Bones, Chests, Emberforged, Eternal, and more!</li>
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
              <li><strong>Auto-Heal Tier 1</strong> (Shop) — enables safe idle combat immediately.</li>
              <li><strong>Extra Equipment Sets</strong> (Shop) — build Melee, Ranged, and Magic presets.</li>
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
              <li><strong>Altar of Rebirth (Top Bar):</strong> Once all 23 skills hit Lv 100 and all quests are claimed, ascend for huge permanent multipliers, a 16-node Talent Tree — and keep your Pets, Houses, Achievements, Gold QoL upgrades, Bank Tabs, and <strong>∞ Eternal Gear!</strong> (Hunting Store &amp; Trophies reset each run.)</li>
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
          <div><strong style={{ color: 'var(--text-main)' }}>S</strong> — Smithing</div>
          <div><strong style={{ color: 'var(--text-main)' }}>P</strong> — Blessings</div>
          <div><strong style={{ color: 'var(--text-main)' }}>T</strong> — Hero Titles · <strong style={{ color: 'var(--text-main)' }}>K</strong> — Stats &amp; Records</div>
          <div><strong style={{ color: 'var(--text-main)' }}>?</strong> — Credits &amp; Hotkeys</div>
          <div><strong style={{ color: 'var(--text-main)' }}>Esc</strong> — Close dialogs</div>
        </div>
      </div>
    </div>
  );
};
