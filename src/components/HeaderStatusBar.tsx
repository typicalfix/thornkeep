import React from 'react';
import { Flame, Heart, Home, Shield, Sparkles, Square, Swords, Zap } from 'lucide-react';
import { ACTIONS_BY_ID } from '../data/actions';
import { getGameModeBadge } from '../data/gameModes';
import { getEquippedTitle } from '../data/titles';
import { AGILITY_TRIALS_BY_ID } from '../data/agilityTrials';
import { MONSTERS } from '../data/combat';
import { ITEMS } from '../data/items';
import { SKILLS } from '../data/skills';
import { formatDuration, formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { EQUIPMENT_SET_META, formatCombatStyleLabel } from '../engine/combatEngine';
import { estimatePotionRemainingMs } from '../engine/itemHelpers';
import {
  ACTION_MIN_INTERVAL_MS,
  ARTISAN_DOUBLING_CAP,
  BONFIRE_MAX_DURATION_MS,
  formatFrenzySummary,
  FRENZY_BONUSES,
  GATHERING_DOUBLING_CAP,
  getCachedUiModifiers,
} from '../engine/modifiers';
import {
  AUTO_DISASSEMBLE_SPARE_ACTION_ID,
  findNextSpareGearToDisassemble,
  getSalvagePreview,
  parseDisassembleActionId,
} from '../engine/salvageEngine';
import type { ViewId } from '../types/game';
import { Sprite } from './Sprite';
import { Tooltip } from './Tooltip';

export function computeRollingGoldPerHour(
  samples: Array<{ t: number; total: number }>,
  nowMs: number,
  windowMs = 300_000,
): number {
  if (samples.length < 2) return 0;
  const latest = samples[samples.length - 1];
  const cutoff = nowMs - windowMs;
  let anchor = samples[0];
  for (let i = 0; i < samples.length - 1; i++) {
    if (samples[i].t >= cutoff) {
      anchor = samples[i];
      break;
    }
    anchor = samples[i];
  }
  const deltaGold = latest.total - anchor.total;
  if (deltaGold <= 0) return 0;
  const elapsedMs = Math.max(10_000, nowMs - anchor.t);
  return Math.round((deltaGold / elapsedMs) * 3_600_000);
}

export const HeaderStatusBar: React.FC = React.memo(() => {
  const state = useGameStore((s) => s.state);
  const stopActivity = useGameStore((s) => s.stopActivity);
  const manualEat = useGameStore((s) => s.manualEat);
  const setView = useGameStore((s) => s.setView);
  const mods = getCachedUiModifiers(state);
  const goldSamplesRef = React.useRef<Array<{ t: number; total: number }>>([]);
  const goldMetaRef = React.useRef<{ slot: number; rebirth: number }>({
    slot: state.saveSlot,
    rebirth: state.rebirthCount,
  });
  const [goldNowMs, setGoldNowMs] = React.useState(() => Date.now());

  React.useEffect(() => {
    const now = Date.now();
    const samples = goldSamplesRef.current;
    const total = state.totalGoldEarned ?? state.gold;
    if (
      goldMetaRef.current.slot !== state.saveSlot ||
      goldMetaRef.current.rebirth !== state.rebirthCount ||
      (samples.length > 0 && total < samples[samples.length - 1].total)
    ) {
      goldMetaRef.current = { slot: state.saveSlot, rebirth: state.rebirthCount };
      goldSamplesRef.current = [{ t: now, total }];
      setGoldNowMs(now);
      return;
    }
    if (samples.length === 0) {
      samples.push({ t: now, total });
      return;
    }
    const last = samples[samples.length - 1];
    if (total > last.total && now - last.t >= 500) {
      samples.push({ t: now, total });
      const cutoff = now - 300_000;
      while (samples.length > 2 && samples[1].t < cutoff) samples.shift();
      setGoldNowMs(now);
    }
  }, [state.totalGoldEarned, state.gold, state.saveSlot, state.rebirthCount]);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      if (goldSamplesRef.current.length >= 2) {
        setGoldNowMs(Date.now());
      }
    }, 3000);
    return () => window.clearInterval(id);
  }, []);

  const goldPerHour = computeRollingGoldPerHour(goldSamplesRef.current, goldNowMs);

  let taskLabel = 'Idle — choose a skill or hunt';
  let taskSprite = 'app_icon';
  let taskPct = 0;
  let activeViewTarget: ViewId = 'home';

  if (state.activeTask) {
    const t = state.activeTask;
    taskSprite = `skill_${t.skillId}`;
    activeViewTarget = t.skillId;
    if (t.skillId === 'agility') {
      const trial = AGILITY_TRIALS_BY_ID[state.agilityTrialId] ?? AGILITY_TRIALS_BY_ID[t.actionId];
      taskLabel = trial ? `Acrobatics: ${trial.name}` : 'Acrobatics Trials Running';
      const interval = trial ? Math.max(700, Math.floor(trial.baseIntervalMs * mods.intervalMult('agility'))) : 1;
      taskPct = trial ? Math.min(100, (t.progressMs / interval) * 100) : 0;
    } else if (t.skillId === 'salvaging' && (t.actionId === AUTO_DISASSEMBLE_SPARE_ACTION_ID || parseDisassembleActionId(t.actionId))) {
      const disItemId = t.actionId === AUTO_DISASSEMBLE_SPARE_ACTION_ID
        ? findNextSpareGearToDisassemble(state)
        : parseDisassembleActionId(t.actionId);
      const disItem = disItemId ? ITEMS[disItemId] : null;
      const preview = disItemId
        ? getSalvagePreview(
            disItemId,
            state.qolUpgrades.qol_salvage_mastery ?? 0,
            mods.salvageMatBonusPct,
            mods.salvageUpgradeChanceBonus,
          )
        : null;
      taskLabel = t.actionId === AUTO_DISASSEMBLE_SPARE_ACTION_ID
        ? `Salvaging: Auto (${disItem?.name ?? 'Queue'})`
        : `Salvaging: Disassembling ${disItem?.name ?? disItemId}`;
      taskPct = preview
        ? (t.progressMs / Math.max(ACTION_MIN_INTERVAL_MS, preview.disassembleIntervalMs * mods.intervalMult('salvaging'))) * 100
        : 0;
    } else {
      const act = ACTIONS_BY_ID[t.actionId];
      taskLabel = `${SKILLS[t.skillId].name}: ${act?.name ?? 'Training'}`;
      taskPct = act ? (t.progressMs / Math.max(ACTION_MIN_INTERVAL_MS, act.baseIntervalMs * mods.intervalMult(t.skillId))) * 100 : 0;
    }
  } else if (state.activeCombat) {
    const m = MONSTERS[state.activeCombat.monsterId];
    activeViewTarget =
      state.activeCombat.mode === 'dungeon' ? 'dungeons' : state.activeCombat.mode === 'boss' ? 'bosses' : 'combat';
    taskLabel = state.activeCombat.mode === 'ambush'
      ? `Ambush: ${state.activeCombat.ambushKind === 'rival_champion' ? 'Rival Champion' : 'Cinder Smuggler'}`
      : state.activeCombat.mode === 'dungeon'
        ? `Dungeon Floor ${state.activeCombat.dungeonFloor}: ${m?.name ?? 'Foe'}`
        : `Fighting ${m?.name ?? 'Monster'}`;
    taskSprite = m?.spriteKey ?? 'skill_attack';
    taskPct = (state.activeCombat.enemyHp / Math.max(1, state.activeCombat.enemyMaxHp)) * 100;
  }

  const equippedFood = state.equippedFoodId ? ITEMS[state.equippedFoodId] : null;
  const foodQty = state.equippedFoodId
    ? (state.bank[state.equippedFoodId] ?? 0) + (state.inventory?.[state.equippedFoodId] ?? 0)
    : 0;

  return (
    <div className="status-bar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 260, flex: '1 1 280px' }}>
        <button type="button" className="btn btn-sm" onClick={() => setView('home')} title="Realm Overview (H)">
          <Home size={16} />
        </button>
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0, cursor: 'pointer' }}
          onClick={() => setView(activeViewTarget)}
          title="Jump to active task"
        >
          <Sprite spriteKey={taskSprite} size={36} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 600, fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {taskLabel}
              </span>
              <span className="tabular" style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Total Lv {state.metaTotalLevel} · Cb {state.metaCombatLevel}
              </span>
            </div>
            <div className="bar-track" style={{ height: 6, marginTop: 3 }}>
              <div
                className="bar-fill"
                style={{
                  width: `${Math.max(0, Math.min(100, taskPct))}%`,
                  background: state.activeCombat
                    ? 'linear-gradient(90deg, #cf4455, #e67653)'
                    : 'linear-gradient(90deg, #d4a84f, #f2cc76)',
                }}
              />
            </div>
          </div>
        </div>
        {(state.activeTask || state.activeCombat) && (
          <button type="button" className="btn btn-sm" onClick={stopActivity} title="Stop current activity">
            <Square size={11} />
          </button>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Tooltip
          title={equippedFood ? `HP & Auto-Heal (${equippedFood.name})` : 'Health (No Food Equipped)'}
          accent="#f28b97"
          lines={[
            `Current HP: ${state.currentHp} / ${mods.maxHp}`,
            equippedFood
              ? `Equipped Food: ${equippedFood.name} (×${foodQty}) · Heals ${Math.floor((equippedFood.healAmount ?? 0) * mods.foodHealingMult)} HP`
              : 'Equip cooked food from Bank or Inventory to stay safe.',
            state.autoEatEnabled
              ? `Auto-Heal: ON (eats below ${Math.round(mods.autoEatThresholdPct * 100)}% HP)`
              : 'Auto-Heal: OFF',
          ]}
          footer="Click to eat 1 food manually."
        >
          <button
            type="button"
            className="status-chip"
            onClick={manualEat}
            style={{ cursor: 'pointer', color: '#f28b97' }}
          >
            <Heart size={20} />
            <span className="tabular">{state.currentHp}/{mods.maxHp}</span>
            {equippedFood && (
              <span className="tabular" style={{ color: 'var(--text-dim)', fontSize: 13 }}>
                ({foodQty})
              </span>
            )}
          </button>
        </Tooltip>

        <Tooltip
          title="Damage Reduction & Lifesteal"
          accent="#6fa8dc"
          lines={[
            `DR: ${mods.rawStatSummary.drRawPct}% raw → ${mods.rawStatSummary.drEffectivePct}% effective (70% hard cap, up to 74% vs Bosses).`,
            `Lifesteal: ${mods.rawStatSummary.lifestealRawPct}% raw → ${mods.rawStatSummary.lifestealEffectivePct}% effective (12% cap · 4% Max HP/hit, 2% vs Bosses).`,
            'Raised by armor, shields, set bonuses, refinement (+0.12%/rank), and Iron Golemling pet.',
          ]}
        >
          <div className="status-chip" style={{ cursor: 'help' }}>
            <Shield size={20} color="#6fa8dc" />
            <span className="tabular">{mods.damageReduction.toFixed(0)}% DR</span>
          </div>
        </Tooltip>

        {(() => {
          const activeMeta = EQUIPMENT_SET_META[state.activeEquipmentSet] ?? EQUIPMENT_SET_META[0];
          const activeWeaponId = state.equipmentSets[state.activeEquipmentSet]?.weapon;
          const activeWeapon = activeWeaponId ? ITEMS[activeWeaponId] : null;
          return (
            <Tooltip
              title={`Active Loadout: #${activeMeta.idx + 1} ${activeMeta.label}`}
              accent={activeMeta.color}
              lines={[
                `Weapon: ${activeWeapon ? activeWeapon.name : 'Unarmed'}`,
                `Combat Style: ${formatCombatStyleLabel(state.combatStyle)}`,
                'Click to open Bank & Gear.',
              ]}
            >
              <button
                type="button"
                className="status-chip"
                onClick={() => setView('bank')}
                style={{
                  cursor: 'pointer',
                  borderColor: `${activeMeta.color}66`,
                  color: activeMeta.color,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                {activeWeapon ? (
                  <Sprite spriteKey={activeWeapon.spriteKey} filter={activeWeapon.spriteFilter} size={18} />
                ) : (
                  <Swords size={16} color={activeMeta.color} />
                )}
                <span style={{ fontWeight: 700 }}>#{activeMeta.idx + 1} {activeMeta.shortLabel}</span>
              </button>
            </Tooltip>
          );
        })()}

        {(() => {
          const potId = state.equipmentSets[state.activeEquipmentSet]?.potion;
          const potItem = potId ? ITEMS[potId] : null;
          if (!potId || !potItem) return null;
          const charges = state.activePotionCharges[potId] ?? 0;
          const stock = (state.bank[potId] ?? 0) + (state.inventory?.[potId] ?? 0);
          const estMs = estimatePotionRemainingMs(state, potId);
          return (
            <Tooltip
              title={potItem.name}
              subtitle={`${charges} charges left · ${stock} spare bottle(s)`}
              accent={stock < 10 ? '#f5b85c' : '#c4a4fa'}
              lines={[
                `Est. duration left: ~${formatDuration(estMs)}`,
                stock < 10 ? '⚠ Low stock (<10) — brew more in Alchemy!' : 'Stock healthy.',
              ]}
            >
              <div
                className="status-chip"
                style={{
                  borderColor: stock < 10 ? 'rgba(245,184,92,0.7)' : 'rgba(166,108,242,0.5)',
                  color: stock < 10 ? '#f5b85c' : '#d8beff',
                  cursor: 'pointer',
                }}
                onClick={() => setView('alchemy')}
              >
                <span className="status-chip-emoji">🧪</span>
                <span className="tabular">{formatDuration(estMs)}{stock < 10 ? ' ⚠' : ''}</span>
              </div>
            </Tooltip>
          );
        })()}

        {state.frenzyRemainingMs > 0 && (
          <Tooltip
            title="Ember Surge"
            subtitle={`Active for ${formatDuration(state.frenzyRemainingMs)}`}
            accent="#f6d37f"
            lines={[
              formatFrenzySummary(),
              `Double Yield: +${FRENZY_BONUSES.doublePct}% chance to double skilling output.`,
              `Gathering overflow >100% rolls Triple Loot (cap ${Math.round(GATHERING_DOUBLING_CAP * 100)}%); Artisan caps at ${Math.round(ARTISAN_DOUBLING_CAP * 100)}%.`,
            ]}
            footer="Base 25s burst — extendable up to 60s max with upgrades, quest, Bounty & Rebirth."
          >
            <div
              className="status-chip"
              style={{ borderColor: 'rgba(242,204,118,0.8)', color: '#f6d37f', background: 'rgba(212,168,79,0.16)', cursor: 'help' }}
            >
              <Zap size={20} />
              <span className="tabular">Surge {formatDuration(state.frenzyRemainingMs)}</span>
            </div>
          </Tooltip>
        )}

        {state.bonfireRemainingMs > 0 && (
          <Tooltip
            title="Bonfire XP Buff"
            subtitle={`${formatDuration(state.bonfireRemainingMs)} remaining`}
            accent="#f5a15a"
            lines={[
              `+${state.bonfireBonusPct}% Global XP to all skills and combat.`,
              `Each burned log adds duration (stacks up to ${BONFIRE_MAX_DURATION_MS / 3600_000}h max). Click to jump to Bonfires.`,
            ]}
          >
            <div
              className="status-chip"
              style={{ borderColor: 'rgba(240,124,46,0.5)', color: '#f5a15a', cursor: 'pointer' }}
              onClick={() => setView('firemaking')}
            >
              <Flame size={20} />
              <span className="tabular">+{state.bonfireBonusPct}% XP ({formatDuration(state.bonfireRemainingMs)})</span>
            </div>
          </Tooltip>
        )}

        <Tooltip
          title="Gold Coins & Diminishing Returns"
          accent="var(--gold-bright)"
          lines={[
            `Total in Treasury: ${state.gold.toLocaleString()}g`,
            ...(goldPerHour > 0 ? [`Live Gold Rate: +${formatNumber(goldPerHour)}/h (5m avg)`] : []),
            `Gold: +${mods.rawStatSummary.goldRawPct}% raw → ${mods.rawStatSummary.goldEffectiveMult}× effective`,
            `Global XP: +${mods.rawStatSummary.xpRawPct}% raw → ${mods.rawStatSummary.xpEffectiveMult}× effective`,
            `Drop Rate: +${mods.rawStatSummary.dropRawPct}% raw → ${mods.rawStatSummary.dropEffectiveMult}× effective`,
            'Used for QoL upgrades, Forge refinement, shop gear, and faction bounties.',
          ]}
          footer="Click to open the Shop."
        >
          <button
            type="button"
            className="status-chip status-chip-gold"
            onClick={() => setView('shop')}
            aria-label={`Gold balance ${formatNumber(state.gold)} — open Shop`}
          >
            <Sprite spriteKey="item_gold" size={24} />
            <span className="tabular status-chip-gold-value">{formatNumber(state.gold)}</span>
            {goldPerHour > 0 && (
              <span className="tabular status-chip-gold-rate">+{formatNumber(goldPerHour)}/h</span>
            )}
          </button>
        </Tooltip>

        {(state.gameMode && state.gameMode !== 'standard') || state.hardcoreFallen ? (() => {
          const mb = getGameModeBadge(state.gameMode, state.hardcoreFallen);
          const eqTitle = getEquippedTitle(state);
          return (
            <Tooltip
              title={`${mb.icon} ${mb.label} Mode`}
              accent={mb.color}
              lines={[
                eqTitle ? `Active Title: «${eqTitle.label}»` : 'Click to view Titles & Personal Records.',
                state.hardcoreFallen && state.hardcoreFallenBy
                  ? `Fallen in battle against ${state.hardcoreFallenBy} (continues as Standard).`
                  : state.gameMode === 'turbo'
                    ? '2× XP · 1.5× Speed · +50% Drop & Pet Chance'
                    : state.gameMode === 'ironman'
                      ? 'Self-found: Treasury, Bounty Gear & Thread Exchange locked.'
                      : 'High-stakes: combat death converts to Fallen Hardcore.',
              ]}
            >
              <div
                className="status-chip"
                style={{ color: mb.color, borderColor: mb.border, background: mb.bg, cursor: 'pointer' }}
                onClick={() => setView('stats')}
              >
                <span className="status-chip-emoji">{mb.icon}</span>
                <span>{mb.shortLabel}</span>
              </div>
            </Tooltip>
          );
        })() : null}

        {(state.sovereignSeals ?? 0) > 0 && (
          <Tooltip
            title="Sovereign Seals"
            accent="#ffd966"
            lines={[
              `Balance: ${(state.sovereignSeals ?? 0).toLocaleString()} 👑 Sovereign Seals (Rebirth-safe)`,
              'Earned exclusively from Boss Contracts & Awakened World Bosses.',
              'Spend in the Sovereign Vault inside Combat → Bounties.',
            ]}
          >
            <div
              className="status-chip"
              style={{ color: '#ffd966', borderColor: 'rgba(255,217,102,0.55)', cursor: 'pointer' }}
              onClick={() => setView('combat')}
            >
              <span className="status-chip-emoji">👑</span>
              <span className="tabular status-chip-currency-value">{formatNumber(state.sovereignSeals ?? 0)}</span>
            </div>
          </Tooltip>
        )}

        {state.slayerCoins > 0 && (
          <Tooltip
            title="Bounty Marks"
            accent="#e089b4"
            lines={[
              `Balance: ${state.slayerCoins.toLocaleString()} BM`,
              `Bounty Mark Multiplier: ${(mods.slayerCoinsMult * 100).toFixed(0)}%`,
              'Earned from Bounty contracts & quests. Spend in the Bounty Shop for upgrades & gear.',
            ]}
          >
            <div className="status-chip" style={{ color: '#e089b4', cursor: 'help' }}>
              <Sprite spriteKey="skill_slayer" size={24} />
              <span className="tabular status-chip-currency-value">{formatNumber(state.slayerCoins)}</span>
            </div>
          </Tooltip>
        )}

        {(state.rebirthCount > 0 || state.rebirthShards > 0) && (
          <Tooltip
            title="Rebirth Shards"
            accent="#c4a4fa"
            lines={[
              `Shards: ${state.rebirthShards.toLocaleString()} · Rebirth Tier: R${state.rebirthCount}`,
              'Permanent prestige currency spent in the Ascension Talent Tree.',
              'Click to jump to the Altar of Rebirth.',
            ]}
          >
            <div
              className="status-chip"
              style={{ color: '#c4a4fa', cursor: 'pointer' }}
              onClick={() => setView('rebirth')}
            >
              <Sparkles size={20} />
              <span className="tabular status-chip-currency-value">{state.rebirthShards}</span>
            </div>
          </Tooltip>
        )}
      </div>
    </div>
  );
});
