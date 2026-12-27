import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Flame,
  Package,
  Shield,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { ITEMS } from '../data/items';
import { useGameStore } from '../engine/gameStore';
import type { GameState, ViewId } from '../types/game';
import { Sprite } from './Sprite';

export interface GuideStep {
  id: string;
  title: string;
  tip: string;
  sprite: string;
  targetView: ViewId;
  actionLabel: string;
  done: (s: GameState) => boolean;
}

export const EARLY_GAME_STEPS: GuideStep[] = [
  {
    id: 'step_wood',
    title: '1. Chop Alder Logs',
    tip: 'Logging fuels Bonfires Bonfires (+Global XP) and Bowcraft bows.',
    sprite: 'skill_woodcutting',
    targetView: 'woodcutting',
    actionLabel: 'Logging',
    done: (s) => s.skills.woodcutting.level >= 2 || (s.bank.log_oak ?? 0) + (s.inventory?.log_oak ?? 0) >= 16,
  },
  {
    id: 'step_mine',
    title: '2. Mine Copper Ore',
    tip: 'Every metal bar in Thornkeep smelts cleanly from a single ore type.',
    sprite: 'skill_mining',
    targetView: 'mining',
    actionLabel: 'Mining',
    done: (s) => s.skills.mining.level >= 2 || s.discoveredItems.includes('ore_bronze'),
  },
  {
    id: 'step_smith',
    title: '3. Smelt Copper Bars & Forge Gear',
    tip: 'Open Smithing -> Smelting to turn Copper Ore into bars, then switch to the Copper tab to craft armor & weapons.',
    sprite: 'skill_smithing',
    targetView: 'smithing',
    actionLabel: 'Smithing',
    done: (s) => s.skills.smithing.level >= 2 || s.discoveredItems.includes('bar_bronze'),
  },
  {
    id: 'step_food',
    title: '4. Catch & Cook Fish',
    tip: 'Cooked fish heals you in battle. Equip your best food in the Combat controls bar.',
    sprite: 'skill_fishing',
    targetView: 'fishing',
    actionLabel: 'Fishing',
    done: (s) => s.skills.fishing.level >= 2 || s.skills.cooking.level >= 2,
  },
  {
    id: 'step_equip',
    title: '5. Equip Gear in Your Bank',
    tip: 'Click any slot in the Bank to browse & compare gear. Editing inactive sets in Bank never disrupts your active combat loadout!',
    sprite: 'sys_chest',
    targetView: 'bank',
    actionLabel: 'Open Bank & Gear',
    done: (s) => {
      const filled = Object.values(s.equipmentSets[s.activeEquipmentSet]).filter(Boolean).length;
      return filled >= 2;
    },
  },
  {
    id: 'step_autoeat',
    title: '6. Buy Auto-Heal Tier 1',
    tip: 'The #1 early upgrade! Visit Upgrade Shop to unlock automatic healing so you can safely idle Combat, Heisting & Acrobatics.',
    sprite: 'item_gold',
    targetView: 'shop',
    actionLabel: 'Upgrade Shop',
    done: (s) => (s.qolUpgrades.qol_autoeat ?? 0) >= 1,
  },
  {
    id: 'step_fight',
    title: '7. Defeat Your First Monster',
    tip: 'Start in Whispering Woods (Dire Wolf or Thorn Sprite). Collect drops from the Monster Loot Box right below the enemy!',
    sprite: 'skill_attack',
    targetView: 'combat',
    actionLabel: 'Combat Zones',
    done: (s) => s.totalKills >= 1,
  },
  {
    id: 'step_farm',
    title: '8. Plant Seeds in Farming',
    tip: 'Farming grows in parallel in the background while you fight or train any other skill!',
    sprite: 'skill_cultivating',
    targetView: 'cultivating',
    actionLabel: 'Farming',
    done: (s) => s.totalFarmHarvests >= 1 || s.cultivatingPlots.some((p) => Boolean(p.seedId)),
  },
  {
    id: 'step_quest',
    title: '9. Claim Your First Quest',
    tip: 'Quests award hefty gold, treasure chests, Bounty Marks, and permanent Golden Frenzy duration.',
    sprite: 'item_rune',
    targetView: 'quests',
    actionLabel: 'Quests',
    done: (s) => s.claimedQuests.length >= 1,
  },
  {
    id: 'step_slayer_forge',
    title: '10. Start Bounty or Refine Gear at Upgrade Forge',
    tip: 'Bounty unlocks tactical upgrades (like Auto-Switch Loadout) while Upgrade Forge tempers any gear up to +20 (+100% stats!).',
    sprite: 'skill_slayer',
    targetView: 'forge',
    actionLabel: 'Upgrade Forge',
    done: (s) =>
      Boolean(s.slayerTask) ||
      s.slayerCoins > 0 ||
      Object.values(s.itemRefinement ?? {}).some((r) => r > 0),
  },
];

type GuideTab = 'checklist' | 'loop' | 'combat' | 'loot' | 'endgame';

export const GuideView: React.FC = () => {
  const { state, setView } = useGameStore();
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
                  <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>{step.tip}</div>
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
              <li><strong>Golden Frenzy Surge:</strong> Every skilling action charges the gold Surge meter at the top of the screen. At 100%, <strong>Golden Frenzy</strong> erupts (+125% speed, +75% double loot, +45% XP, +35% damage, and <strong>2× Shiny &amp; Eternal odds!</strong>).</li>
              <li><strong>Skill Level Passives:</strong> Every skill shows its live passive bonuses and Lv 100 Master Perk + Master Mantle right at the top of its page!</li>
              <li><strong>Offline Progress:</strong> Closing the app safely simulates up to 24h (expandable in the Upgrade Shop) of skilling, cultivating, and combat when you return.</li>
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
              <li><strong>Blessings &amp; Auto-Bury:</strong> Bury bones (or buy <em>Bonekeeper&apos;s Urn</em> in the Upgrade Shop to auto-bury bones in combat!) to sustain vows like Ward of Steel, Ward of Gales, and Ward of Null.</li>
              <li><strong>Zone Hazards:</strong> Crypts, Citadel, Dreadspire, Void, and Sanctum deal hazard damage unless countered with Warden&apos;s Ward Shield, Purifier Pendant, high-tier armor, or Aegis Sigils.</li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'loot' && (
        <div className="grid-2">
          <div className="panel">
            <h3 style={{ margin: '0 0 8px', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Package size={16} /> Inventory, Loot Box, Bank Tags &amp; Upgrade Forge
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>32-Slot Stackable Inventory (Right):</strong> Skilling items land here first (and overflow safely to Bank if full). Buy <em>Courier&apos;s Satchel</em> to send skilling items straight to Bank.</li>
              <li><strong>Monster Loot Box:</strong> Drops land in the glowing box beneath the enemy. Click to loot, or buy <em>Auto-Loot Magnet</em> (Lv 1 → Inv, Lv 2 → Bank).</li>
              <li><strong>Custom Bank Tabs + Auto-Tags:</strong> Click <strong>+</strong> (or drag any item onto <strong>+</strong>) to create a Bank Tab. Click <strong>+ Add Tags</strong> on any custom tab to auto-collect Metals, Melee, Ranged, Magic, Food, Bones, Chests, Shiny, Eternal, and more!</li>
              <li><strong>Placeholders &amp; Sorting:</strong> Toggle <em>Placeholders</em> so withdrawn items keep their slot, and sort any tab by Rarity, Tag/Style, Req Level, or Slot.</li>
              <li><strong>Upgrade Forge:</strong> Spend Refinement Stones &amp; Gold to temper any gear up to <strong>+20 (+100% base stats &amp; +4% DR)</strong>.</li>
              <li><strong>Salvage vs Sell:</strong> Choose to sell unwanted gear for instant Gold or <strong>Salvage</strong> it for crafting materials plus a chance at <strong>Refinement Stones</strong> and <strong>Void Crystals</strong>! Unlock <em>Merchant&apos;s Ledger</em> (Auto-Sell) and <em>Runesmith&apos;s Crucible</em> (Auto-Salvage) in the Upgrade Shop, then customize exact rarity and per-item rules via <strong>Auto-Rules</strong>.</li>
            </ul>
          </div>

          <div className="panel" style={{ borderColor: 'rgba(124,246,255,0.45)' }}>
            <h3 style={{ margin: '0 0 8px', color: '#7cf6ff', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Sparkles size={16} /> Shiny Monsters, Uniques, Shiny &amp; ∞ Eternal Gear
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-dim)', lineHeight: 1.65 }}>
              <li><strong>✨ Shiny Monsters:</strong> Rare glowing foes with higher HP &amp; damage that award <strong>3× Gold, 2.25× XP, 2.5× Drop Rate, 3× Shiny/Eternal gear chance &amp; +2 Bonus Loot rolls!</strong></li>
              <li><strong>★ Unique Monster Drops:</strong> Every monster &amp; boss drops an exclusive relic with a special combat effect. Uniques act as <strong>Wildcard Set Pieces</strong> — equipping them NEVER breaks your armor set bonus!</li>
              <li><strong>✨ Shiny Gear:</strong> Rare roll on drops, crafts, and chests with <strong>+20% stats</strong> and full armor-set compatibility with normal pieces.</li>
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
              <li><strong>Auto-Heal Tier 1</strong> (Upgrade Shop) — enables safe idle combat immediately.</li>
              <li><strong>Extra Equipment Sets</strong> (Upgrade Shop) — build Melee, Ranged, and Magic presets.</li>
              <li><strong>Auto-Loot Magnet</strong> (Upgrade Shop) — routes monster drops cleanly into Inventory/Bank.</li>
              <li><strong>Skeleton Key &amp; Bonekeeper&apos;s Urn</strong> (Upgrade Shop) — auto-opens chests and auto-buries bones for infinite Blessings!</li>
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
              <li><strong>Altar of Rebirth (Top Bar):</strong> Once all 21 skills hit Lv 100 and all quests are claimed, ascend for huge permanent multipliers, a 16-node Talent Tree — and keep your Pets, Houses, Achievements, QoL/Hunting upgrades, Bank Tabs, and <strong>∞ Eternal Gear!</strong></li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
