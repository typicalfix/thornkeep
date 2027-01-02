import React, { useMemo, useState } from 'react';
import { BookOpen, Hammer, Play, Recycle, Search, SlidersHorizontal, Sparkles, Square, Zap } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { getActionsForSkill } from '../data/actions';
import { ITEMS } from '../data/items';
import { getSkillPassiveSummary } from '../data/skillPassives';
import { SKILLS } from '../data/skills';
import { getMaxActivePrayers, PRAYERS } from '../data/supportSystems';
import { formatDuration, formatNumber, skillProgressPct, xpForLevel } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import {
  ACTION_MIN_INTERVAL_MS,
  ARTISAN_DOUBLING_CAP,
  formatFrenzySummary,
  getCachedUiModifiers,
  MASTERWORK_CAP,
} from '../engine/modifiers';
import {
  ALL_RARITIES,
  AUTO_DISASSEMBLE_SPARE_ACTION_ID,
  countSpareGearToDisassemble,
  EMBER_DUST_ID,
  findNextSpareGearToDisassemble,
  getSalvagePreview,
  isSalvageableItem,
  parseDisassembleActionId,
} from '../engine/salvageEngine';
import { getEffectiveActionStats, getOwnedQty } from '../engine/skillEngine';
import { getAvailableBankMap, getAvailableInventoryMap, getStorageBreakdown } from '../engine/wornStorage';
import type { Rarity } from '../types/game';
import { Sprite } from './Sprite';
import { SkillPopOverlay } from './SkillPopOverlay';
import { Tooltip } from './Tooltip';

const RARITY_COLOR: Record<Rarity, string> = {
  common: '#aeb6c4',
  uncommon: '#52cf88',
  rare: '#5aa9f5',
  epic: '#b97aff',
  legendary: '#f2b84b',
  mythic: '#ff6f7d',
};

export const SalvagingView: React.FC = () => {
  const {
    state,
    startSkillAction,
    startDisassemblyQueue,
    startAutoDisassembleSpare,
    stopActivity,
    salvageItem,
    togglePrayer,
    setShowAutoLootModal,
    openWikiTarget,
    updateSettings,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      startSkillAction: s.startSkillAction,
      startDisassemblyQueue: s.startDisassemblyQueue,
      startAutoDisassembleSpare: s.startAutoDisassembleSpare,
      stopActivity: s.stopActivity,
      salvageItem: s.salvageItem,
      togglePrayer: s.togglePrayer,
      setShowAutoLootModal: s.setShowAutoLootModal,
      openWikiTarget: s.openWikiTarget,
      updateSettings: s.updateSettings,
    })),
  );

  const [tab, setTab] = useState<'disassemble' | 'workbench'>('disassemble');
  const [search, setSearch] = useState('');
  const [rarityFilter, setRarityFilter] = useState<Rarity | 'all'>('all');
  const [hideEquipped, setHideEquipped] = useState(true);
  const [includeInventory, setIncludeInventory] = useState(true);
  const hideLocked = Boolean(state.settings.skillHideLocked);
  const sortByXpHr = state.settings.skillSortMode === 'xp_hr';

  const mods = getCachedUiModifiers(state);
  const def = SKILLS.salvaging;
  const skill = state.skills.salvaging;
  const xpPct = skillProgressPct(skill.xp, skill.level);
  const nextXp = skill.level < 100 ? xpForLevel(skill.level + 1) : skill.xp;
  const passives = getSkillPassiveSummary(state, 'salvaging');
  const mastery = state.qolUpgrades.qol_salvage_mastery ?? 0;

  const isAutoSpareRunning =
    state.activeTask?.skillId === 'salvaging' &&
    state.activeTask.actionId === AUTO_DISASSEMBLE_SPARE_ACTION_ID;
  const activeDisassembleId = isAutoSpareRunning
    ? findNextSpareGearToDisassemble(state)
    : state.activeTask?.skillId === 'salvaging'
      ? parseDisassembleActionId(state.activeTask.actionId)
      : null;
  const spareQueueCount = useMemo(() => countSpareGearToDisassemble(state), [state.bank, state.inventory, state.lockedItems, state.equipmentSets]);

  const workbenchActions = useMemo(() => getActionsForSkill('salvaging'), []);
  const skillingPrayers = useMemo(() => PRAYERS.filter((p) => p.category === 'skilling'), []);
  const maxActivePrayers = getMaxActivePrayers(state);

  const wornSet = useMemo(
    () => new Set(state.equipmentSets.flatMap((eq) => Object.values(eq).filter(Boolean) as string[])),
    [state.equipmentSets],
  );

  const salvageableEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    const qtyById = new Map<string, { bankQty: number; invQty: number }>();

    for (const [id, bq] of Object.entries(getAvailableBankMap(state))) {
      if (bq <= 0) continue;
      qtyById.set(id, { bankQty: bq, invQty: 0 });
    }
    if (includeInventory) {
      for (const [id, iq] of Object.entries(getAvailableInventoryMap(state))) {
        if (iq <= 0) continue;
        const cur = qtyById.get(id) ?? { bankQty: 0, invQty: 0 };
        cur.invQty += iq;
        qtyById.set(id, cur);
      }
    }

    const rows: Array<{ id: string; bankQty: number; invQty: number; totalQty: number; isEquipped: boolean }> = [];
    for (const [id, counts] of qtyById.entries()) {
      const item = ITEMS[id];
      if (!item || !isSalvageableItem(item)) continue;
      if (state.lockedItems?.[id]) continue;
      const isEquipped = wornSet.has(id);
      if (hideEquipped && isEquipped) continue;
      if (rarityFilter !== 'all' && item.rarity !== rarityFilter) continue;
      if (q && !`${item.name} ${item.rarity} ${item.kind}`.toLowerCase().includes(q)) continue;
      rows.push({
        id,
        bankQty: counts.bankQty,
        invQty: counts.invQty,
        totalQty: counts.bankQty + counts.invQty,
        isEquipped,
      });
    }

    const rRank: Record<Rarity, number> = {
      common: 0,
      uncommon: 1,
      rare: 2,
      epic: 3,
      legendary: 4,
      mythic: 5,
    };
    return rows.sort((a, b) => {
      const ia = ITEMS[a.id];
      const ib = ITEMS[b.id];
      return (
        rRank[ia.rarity] - rRank[ib.rarity] ||
        (ia.levelReq ?? 0) - (ib.levelReq ?? 0) ||
        ia.name.localeCompare(ib.name)
      );
    });
  }, [state.bank, state.inventory, state.lockedItems, wornSet, hideEquipped, includeInventory, rarityFilter, search]);

  const mwPct = Math.round(mods.masterworkChance('salvaging') * 100);
  const dblPct = Math.round(mods.doublingChance('salvaging') * 100);
  const dustItem = ITEMS[EMBER_DUST_ID];

  return (
    <div>
      {/* Header Banner */}
      <div className="page-header" style={{ position: 'relative', padding: '12px 16px', marginBottom: 14 }}>
        <SkillPopOverlay skillId="salvaging" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Sprite spriteKey="skill_salvaging" size={50} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 className="page-title" style={{ margin: 0 }}>{def.name}</h1>
              <span
                className="tabular"
                style={{
                  fontSize: 16,
                  fontWeight: 900,
                  color: def.accentColor,
                  background: 'rgba(230,138,76,0.14)',
                  border: '1px solid rgba(230,138,76,0.45)',
                  borderRadius: 8,
                  padding: '2px 10px',
                }}
              >
                Lv {skill.level} / 100
              </span>
              {skill.level >= 100 && <span className="badge badge-gold">MASTER</span>}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 3 }}>{def.description}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              <div className="bar-track" style={{ width: 220, height: 8 }}>
                <div className="bar-fill" style={{ width: `${xpPct}%`, background: `linear-gradient(90deg, ${def.accentColor}, #f2cc76)` }} />
              </div>
              <span className="tabular" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                {formatNumber(Math.floor(skill.xp))} / {formatNumber(nextXp)} XP ({xpPct.toFixed(1)}%)
              </span>
              {passives.liveBadges.map((b) => (
                <span key={b} className="badge badge-emerald" style={{ fontSize: 11.5 }}>{b}</span>
              ))}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            onClick={() => openWikiTarget({ tab: 'skills', skillId: 'salvaging' })}
            title="Open Salvaging in the main Wiki"
          >
            <BookOpen size={14} color="var(--gold-bright)" /> Wiki
          </button>
          <button type="button" className="btn btn-sm btn-emerald" onClick={() => setShowAutoLootModal(true)}>
            <SlidersHorizontal size={14} /> Auto-Rules
          </button>
        </div>
      </div>

      {/* Ember Surge Bar */}
      <div className="panel" style={{ padding: '10px 14px', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <Tooltip
          title={state.frenzyRemainingMs > 0 ? 'Ember Surge Active!' : 'Ember Surge'}
          accent="#f2b84b"
          lines={[formatFrenzySummary(), 'Disassembly Queue & Ember Workbench both charge Ember Surge!']}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 260px', minWidth: 0 }}>
            <Zap size={16} color={state.frenzyRemainingMs > 0 ? '#f2cc76' : '#e68a4c'} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 3 }}>
                <strong style={{ color: state.frenzyRemainingMs > 0 ? 'var(--gold-bright)' : 'var(--text-main)' }}>
                  {state.frenzyRemainingMs > 0
                    ? `EMBER SURGE — ${formatDuration(state.frenzyRemainingMs)}`
                    : `Ember Surge: ${(state.surgeCharge ?? 0).toFixed(0)}%`}
                </strong>
                <span className="tabular" style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                  Workbench: {mwPct}%/{Math.round(MASTERWORK_CAP * 100)}% Masterwork · {dblPct}%/{Math.round(ARTISAN_DOUBLING_CAP * 100)}% Double
                </span>
              </div>
              <div className="bar-track" style={{ height: 7 }}>
                <div
                  className="bar-fill"
                  style={{
                    width: `${state.frenzyRemainingMs > 0 ? 100 : Math.min(100, state.surgeCharge ?? 0)}%`,
                    background: state.frenzyRemainingMs > 0
                      ? 'linear-gradient(90deg, #f2b84b, #ffef9e)'
                      : 'linear-gradient(90deg, #e68a4c, #f2b84b)',
                  }}
                />
              </div>
            </div>
          </div>
        </Tooltip>
        <div style={{ fontSize: 12, color: passives.masterUnlocked ? 'var(--gold-bright)' : 'var(--text-dim)' }}>
          <strong>Lv 100 Perk:</strong> {def.masterPerk}
        </div>
      </div>

      {/* Streamlined 4-Chip Material Bar */}
      <div className="panel" style={{ padding: '10px 14px', marginBottom: 12, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="status-chip" style={{ gap: 6, padding: '5px 12px', borderColor: 'rgba(230,138,76,0.45)' }} title={dustItem?.description}>
          <Sprite spriteKey={dustItem?.spriteKey ?? 'item_rune'} filter={dustItem?.spriteFilter} size={22} />
          <span style={{ fontSize: 13, color: '#f6b27c', fontWeight: 800 }}>Ember Dust</span>
          <span className="tabular" style={{ fontSize: 13, color: 'var(--text-main)' }}>×{formatNumber(getOwnedQty(state, EMBER_DUST_ID))}</span>
        </div>
        <div className="status-chip" style={{ gap: 6, padding: '5px 12px' }}>
          <Sprite spriteKey="item_gem" filter={ITEMS.mat_refine_stone?.spriteFilter} size={20} />
          <span style={{ fontSize: 13, color: '#f2cc76', fontWeight: 700 }}>Refine Stones</span>
          <span className="tabular">×{formatNumber(getOwnedQty(state, 'mat_refine_stone'))}</span>
        </div>
        <div className="status-chip" style={{ gap: 6, padding: '5px 12px' }}>
          <Sprite spriteKey="item_void_crystal" size={20} />
          <span style={{ fontSize: 13, color: '#d4a6ff', fontWeight: 700 }}>Void Crystals</span>
          <span className="tabular">×{formatNumber(getOwnedQty(state, 'mat_void_crystal'))}</span>
        </div>
        <div className="status-chip" style={{ gap: 6, padding: '5px 12px' }}>
          <span style={{ fontSize: 13, color: '#6ceaa3', fontWeight: 700 }}>Artisan Threads</span>
          <span className="tabular">×{formatNumber(state.artisanThreads ?? 0)}</span>
        </div>
      </div>

      {/* Compact Skilling Blessings Strip */}
      {skillingPrayers.length > 0 && (
        <div className="panel" style={{ padding: '8px 12px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--gold-bright)' }}>
            Skilling Blessings ({state.activePrayers.length}/{maxActivePrayers}):
          </span>
          {skillingPrayers.map((pr) => {
            const active = state.activePrayers.includes(pr.id);
            const locked = state.skills.prayer.level < pr.levelReq;
            return (
              <button
                key={pr.id}
                type="button"
                disabled={locked}
                className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                title={`${pr.name} (Lv ${pr.levelReq}) — ${pr.description}`}
                onClick={() => togglePrayer(pr.id)}
              >
                {pr.name}
              </button>
            );
          })}
        </div>
      )}

      {/* 1-Click Auto-Disassemble Spare Gear Card */}
      <div
        className={`card ${isAutoSpareRunning ? 'active-card' : ''}`}
        style={{
          marginBottom: 12,
          borderColor: isAutoSpareRunning ? 'rgba(242,184,75,0.65)' : 'rgba(230,138,76,0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: '1 1 260px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Sparkles size={16} color="var(--gold-bright)" />
            <strong style={{ fontSize: 14, color: 'var(--gold-bright)' }}>Auto-Disassemble All Spare Gear (100% XP)</strong>
            <span className="badge badge-gold tabular">{spareQueueCount} eligible</span>
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginTop: 2 }}>
            Automatically works through unlocked, unequipped Common–Epic gear (skips tools, Emberforged, Unique, Eternal &amp; Pinnacle) for full XP + Ember Dust — works offline too!
          </div>
        </div>
        <button
          type="button"
          className={`btn ${isAutoSpareRunning ? 'btn-crimson' : 'btn-gold'}`}
          disabled={!isAutoSpareRunning && spareQueueCount === 0}
          onClick={() => (isAutoSpareRunning ? stopActivity() : startAutoDisassembleSpare())}
        >
          {isAutoSpareRunning ? <><Square size={13} /> Stop Auto-Queue</> : <><Play size={13} /> Auto-Queue Spare ({spareQueueCount})</>}
        </button>
      </div>

      {/* Sub-Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`btn ${tab === 'disassemble' ? 'btn-gold' : ''}`}
          onClick={() => setTab('disassemble')}
        >
          <Recycle size={15} /> Disassembly Queue (100% XP)
        </button>
        <button
          type="button"
          className={`btn ${tab === 'workbench' ? 'btn-gold' : ''}`}
          onClick={() => setTab('workbench')}
        >
          <Hammer size={15} /> Ember Workbench ({workbenchActions.length})
        </button>
      </div>

      {/* Active Disassembly Queue Banner */}
      {activeDisassembleId && ITEMS[activeDisassembleId] && (() => {
        const curItem = ITEMS[activeDisassembleId];
        const preview = getSalvagePreview(activeDisassembleId, mastery, mods.salvageMatBonusPct, mods.salvageUpgradeChanceBonus);
        const intervalMs = Math.max(ACTION_MIN_INTERVAL_MS, Math.floor(preview.disassembleIntervalMs * mods.intervalMult('salvaging')));
        const pct = Math.max(0, Math.min(100, ((state.activeTask?.progressMs ?? 0) / intervalMs) * 100));
        const xpPer = Math.max(1, Math.floor(preview.xpPerItem * mods.skillXpMult('salvaging')));
        const xpHr = Math.round((xpPer / intervalMs) * 3_600_000);
        return (
          <div className="card active-card" style={{ marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 280px' }}>
              <Sprite spriteKey={curItem.spriteKey} filter={curItem.spriteFilter} size={42} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 800, color: 'var(--gold-bright)' }}>
                  {isAutoSpareRunning ? 'Auto-Queue: ' : ''}Disassembling {curItem.name} <span className="tabular" style={{ color: 'var(--text-muted)', fontWeight: 600 }}>({getStorageBreakdown(state, activeDisassembleId).totalAvailable} left)</span>
                </div>
                <div className="bar-track" style={{ height: 7, marginTop: 4 }}>
                  <div className="bar-fill" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #e68a4c, #f2cc76)' }} />
                </div>
                <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 3 }}>
                  +{xpPer} XP/item · {formatNumber(xpHr)} XP/hr · {(intervalMs / 1000).toFixed(2)}s cycle
                </div>
              </div>
            </div>
            <button type="button" className="btn btn-sm btn-crimson" onClick={stopActivity}>
              <Square size={12} /> Stop
            </button>
          </div>
        );
      })()}

      {tab === 'disassemble' ? (
        <div>
          <div className="panel" style={{ padding: '10px 12px', marginBottom: 12, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 280 }}>
              <Search size={14} style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search gear to disassemble..."
                style={{ width: '100%', paddingLeft: 28 }}
              />
            </div>
            <select value={rarityFilter} onChange={(e) => setRarityFilter(e.target.value as Rarity | 'all')}>
              <option value="all">All Rarities</option>
              {ALL_RARITIES.map((r) => (
                <option key={r} value={r}>{r[0].toUpperCase() + r.slice(1)}</option>
              ))}
            </select>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, cursor: 'pointer' }}>
              <input type="checkbox" checked={hideEquipped} onChange={(e) => setHideEquipped(e.target.checked)} />
              Hide Equipped
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, cursor: 'pointer' }}>
              <input type="checkbox" checked={includeInventory} onChange={(e) => setIncludeInventory(e.target.checked)} />
              Include Inventory
            </label>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 'auto' }}>
              Everything salvages into universal Ember Dust + Stones/Crystals + small Gold.
            </span>
          </div>

          {salvageableEntries.length === 0 ? (
            <div className="panel" style={{ padding: 28, textAlign: 'center', color: 'var(--text-dim)' }}>
              No unlocked salvageable gear found matching your filters. Gather spare drops from Combat, Chests, or Crafting to train Salvaging!
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 10 }}>
              {salvageableEntries.map(({ id, bankQty, invQty, totalQty }) => {
                const item = ITEMS[id];
                const preview = getSalvagePreview(id, mastery, mods.salvageMatBonusPct, mods.salvageUpgradeChanceBonus);
                const intervalMs = Math.max(ACTION_MIN_INTERVAL_MS, Math.floor(preview.disassembleIntervalMs * mods.intervalMult('salvaging')));
                const xpFull = Math.max(1, Math.floor(preview.xpPerItem * mods.skillXpMult('salvaging')));
                const xpInstant = Math.max(1, Math.floor(preview.xpPerItem * 0.4 * mods.skillXpMult('salvaging')));
                const isRunning = !isAutoSpareRunning && activeDisassembleId === id;
                const instantSource: 'bank' | 'inventory' = bankQty > 0 ? 'bank' : 'inventory';
                const instantQty = bankQty > 0 ? bankQty : invQty;
                return (
                  <div key={id} className={`card ${isRunning ? 'active-card' : ''}`} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Sprite spriteKey={item.spriteKey} filter={item.spriteFilter} size={42} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, color: RARITY_COLOR[item.rarity], whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.name}
                        </div>
                        <div className="tabular" style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                          Owned: ×{formatNumber(totalQty)} · Lv {item.levelReq ?? 1} {item.rarity}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-main)', lineHeight: 1.4 }}>
                      {preview.materials.map((m) => (
                        <span key={m.itemId} style={{ marginRight: 8, color: '#f6b27c', fontWeight: 600 }}>
                          {m.min === m.max ? `${m.min}` : `${m.min}–${m.max}`}× Ember Dust
                        </span>
                      ))}
                      {preview.upgradeMats.map((u) => (
                        <span key={u.itemId} style={{ color: '#f2cc76', marginRight: 8 }}>
                          ★ {u.max > u.min + 1 ? `${u.min}–${u.max}×` : `${Math.round((u.min > 0 ? 1 : u.chance) * 100)}%`} {ITEMS[u.itemId]?.name}
                        </span>
                      ))}
                      <div className="tabular" style={{ color: 'var(--text-dim)', marginTop: 2 }}>
                        +{preview.goldExpected.toLocaleString()}g · <strong>+{xpFull} XP</strong> ({(intervalMs / 1000).toFixed(2)}s) · Instant: +{xpInstant} XP
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'auto' }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${isRunning ? 'btn-crimson' : 'btn-gold'}`}
                        onClick={() => (isRunning ? stopActivity() : startDisassemblyQueue(id))}
                      >
                        {isRunning ? <><Square size={11} /> Stop</> : <><Play size={11} /> Disassemble (100%)</>}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-emerald"
                        title={`Instantly salvage 1 from ${instantSource} for 40% Salvaging XP`}
                        onClick={() => salvageItem(id, 1, instantSource)}
                      >
                        Instant ×1
                      </button>
                      {instantQty > 1 && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          title={`Instantly salvage all ${instantQty} from ${instantSource} for 40% Salvaging XP`}
                          onClick={() => salvageItem(id, instantQty, instantSource)}
                        >
                          All ({instantQty})
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 10, flexWrap: 'wrap' }}>
            <div style={{ fontSize: 13, color: 'var(--text-dim)', flex: '1 1 280px' }}>
              Spend universal Ember Dust on Refinement Stones, Void Crystals, Potion Refills &amp; Artisan Threads. 100% Ember Dust cost · up to {Math.round(MASTERWORK_CAP * 100)}% Masterwork &amp; {Math.round(ARTISAN_DOUBLING_CAP * 100)}% Artisan Doubling.
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${sortByXpHr ? 'btn-gold' : ''}`}
                onClick={() => updateSettings({ skillSortMode: sortByXpHr ? 'level' : 'xp_hr' })}
                title="Sort workbench recipes by XP/hr (persisted across skills)"
              >
                <Zap size={12} /> Best XP/hr
              </button>
              <button
                type="button"
                className={`btn btn-sm ${hideLocked ? 'btn-gold' : ''}`}
                onClick={() => updateSettings({ skillHideLocked: !hideLocked })}
                title="Hide locked recipes above your Salvaging level (persisted across skills)"
              >
                Hide Locked: {hideLocked ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 10 }}>
            {workbenchActions
              .map((act) => {
                const locked = skill.level < act.levelReq;
                const isRunning = state.activeTask?.skillId === 'salvaging' && state.activeTask.actionId === act.id;
                const eff = getEffectiveActionStats(state, act, mods);
                const canAfford = (act.inputs ?? []).every((inp) => getOwnedQty(state, inp.itemId) >= inp.qty);
                return { act, locked, isRunning, eff, canAfford };
              })
              .filter((row) => !hideLocked || !row.locked || row.isRunning)
              .sort((a, b) => (sortByXpHr ? b.eff.xpPerHour - a.eff.xpPerHour : a.act.levelReq - b.act.levelReq))
              .map(({ act, locked, isRunning, eff, canAfford }) => {
                return (
                  <div
                    key={act.id}
                    className={`card ${isRunning ? 'active-card' : ''}`}
                    style={{ opacity: locked ? 0.6 : 1, display: 'flex', flexDirection: 'column', gap: 8 }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Sprite spriteKey={act.spriteKey} filter={act.spriteFilter} size={42} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                          <strong style={{ fontSize: 13.5 }}>{act.name}</strong>
                          <span className="tabular" style={{ fontSize: 12, color: locked ? '#ff7c8a' : '#6ef0b4' }}>
                            Lv {act.levelReq}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>{act.description}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 12 }}>
                      {(act.inputs ?? []).map((inp) => {
                        const own = getOwnedQty(state, inp.itemId);
                        return (
                          <span key={inp.itemId} className="tabular" style={{ color: own >= inp.qty ? '#6ceaa3' : '#ff8c99' }}>
                            {inp.qty}× {ITEMS[inp.itemId]?.name ?? inp.itemId} ({formatNumber(own)})
                          </span>
                        );
                      })}
                    </div>
                    <div className="tabular" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      +{eff.xpPerAction} XP · {formatNumber(eff.xpPerHour)} XP/hr · {(eff.intervalMs / 1000).toFixed(2)}s
                    </div>
                    <button
                      type="button"
                      disabled={locked || (!isRunning && !canAfford)}
                      className={`btn btn-sm ${isRunning ? 'btn-crimson' : 'btn-gold'}`}
                      style={{ marginTop: 'auto' }}
                      onClick={() => (isRunning ? stopActivity() : startSkillAction('salvaging', act.id))}
                    >
                      {locked ? `Requires Lv ${act.levelReq}` : isRunning ? <><Square size={11} /> Stop</> : canAfford ? <><Play size={11} /> Craft</> : 'Need Ember Dust'}
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};
