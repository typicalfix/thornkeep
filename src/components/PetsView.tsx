import React, { useMemo, useState } from 'react';
import { Flame, HelpCircle, Sparkles } from 'lucide-react';
import { BEASTCRAFT_SUPPORT_PET_LEVEL, PET_TREATS } from '../data/beastcraft';
import {
  canAwakenPet,
  createDefaultIncubatorSlots,
  getItemTotalOwned,
  getUnlockedIncubatorSlotCount,
  MYSTERY_EGGS,
  MYSTERY_EGGS_BY_ID,
} from '../data/petSystems';
import {
  COMPANION_SKILL_INFO,
  formatCompanionSkillEffect,
  getCompanionSkillPower,
  getPetBondInfo,
  PET_BOND_THRESHOLDS,
  type CompanionSkillKind,
} from '../data/progressionSystems';
import { PETS } from '../data/realmSystems';
import { formatDuration, formatNumber } from '../data/xp';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { FARMING_PET_MAX_BASE_CHANCE, getEffectivePetChance } from '../engine/skillEngine';
import { getCachedUiModifiers } from '../engine/modifiers';
import { Sprite } from './Sprite';
import { Tooltip } from './Tooltip';

export const PetsView: React.FC = () => {
  const {
    state,
    setActivePet,
    setSecondaryPet,
    setSupportPet,
    feedPetTreat,
    toggleAutoEquipPet,
    placeEggInIncubator,
    warmIncubatorSlot,
    hatchIncubatorSlot,
    hatchAllReadyEggs,
    awakenPet,
    setView,
  } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setActivePet: s.setActivePet,
      setSecondaryPet: s.setSecondaryPet,
      setSupportPet: s.setSupportPet,
      feedPetTreat: s.feedPetTreat,
      toggleAutoEquipPet: s.toggleAutoEquipPet,
      placeEggInIncubator: s.placeEggInIncubator,
      warmIncubatorSlot: s.warmIncubatorSlot,
      hatchIncubatorSlot: s.hatchIncubatorSlot,
      hatchAllReadyEggs: s.hatchAllReadyEggs,
      awakenPet: s.awakenPet,
      setView: s.setView,
    })),
  );
  const autoUnlocked = (state.qolUpgrades.qol_auto_pet ?? 0) >= 1;
  const secondSlotUnlocked = state.rebirthCount >= 3;
  const supportSlotUnlocked = (state.skills.beastcraft?.level ?? 1) >= BEASTCRAFT_SUPPORT_PET_LEVEL;
  const firstOwnedTreat = PET_TREATS.find((t) => getItemTotalOwned(state, t.id) > 0);
  const firstOwnedTreatQty = firstOwnedTreat ? getItemTotalOwned(state, firstOwnedTreat.id) : 0;
  const [sortBy, setSortBy] = useState<'default' | 'bond_desc' | 'bond_asc' | 'owned' | 'name'>('default');
  const [filterBy, setFilterBy] = useState<'all' | 'owned' | 'unowned' | 'not_max_bond' | 'can_awaken'>('all');
  const petMods = getCachedUiModifiers(state);
  const displayedPets = useMemo(() => {
    const filtered = PETS.filter((pet) => {
      const owned = state.ownedPets.includes(pet.id);
      if (filterBy === 'owned') return owned;
      if (filterBy === 'unowned') return !owned;
      if (filterBy === 'not_max_bond') return owned && getPetBondInfo(state.petBondXp?.[pet.id] ?? 0).rank < 10;
      if (filterBy === 'can_awaken') return owned && !state.awakenedPets?.includes(pet.id) && canAwakenPet(state, pet).ok;
      return true;
    });
    if (sortBy === 'default') return filtered;
    return [...filtered].sort((a, b) => {
      const oa = state.ownedPets.includes(a.id) ? 1 : 0;
      const ob = state.ownedPets.includes(b.id) ? 1 : 0;
      if (sortBy === 'bond_desc' || sortBy === 'bond_asc') {
        if (oa !== ob) return ob - oa;
        const ba = state.petBondXp?.[a.id] ?? 0;
        const bb = state.petBondXp?.[b.id] ?? 0;
        if (ba !== bb) return sortBy === 'bond_desc' ? bb - ba : ba - bb;
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'owned') {
        if (oa !== ob) return ob - oa;
        const actA = a.id === state.activePetId || a.id === state.secondaryPetId || a.id === state.supportPetId ? 1 : 0;
        const actB = b.id === state.activePetId || b.id === state.secondaryPetId || b.id === state.supportPetId ? 1 : 0;
        if (actA !== actB) return actB - actA;
        return (state.petBondXp?.[b.id] ?? 0) - (state.petBondXp?.[a.id] ?? 0);
      }
      return a.name.localeCompare(b.name);
    });
  }, [filterBy, sortBy, state.ownedPets, state.petBondXp, state.awakenedPets, state.activePetId, state.secondaryPetId, state.supportPetId, state.gold, state.huntingTrophies, state.bank, state.inventory]);
  const incubatorSlots = Array.isArray(state.incubatorSlots) && state.incubatorSlots.length === 3
    ? state.incubatorSlots
    : createDefaultIncubatorSlots();
  const unlockedIncubatorCount = getUnlockedIncubatorSlotCount(state);
  const readyEggsCount = incubatorSlots.filter((sl) => sl.eggId && sl.ready).length;
  const dustOwned = getItemTotalOwned(state, 'ess_ember_dust');
  const awakenedCount = state.awakenedPets?.length ?? 0;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sprite spriteKey="pet_ember_fox" size={48} />
          <div>
            <h1 className="page-title">Pets &amp; Combat Companions</h1>
            <p className="page-subtitle">
              Active Companion Pet(s) grant <strong>100%</strong> of their passive bonus &amp; fight beside you. Inactive owned pets grant a <strong>30% Collection Aura</strong> permanently — all pets survive Rebirth.
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="badge badge-violet tabular">Collected: {state.ownedPets.length} / {PETS.length}</span>
              {awakenedCount > 0 && (
                <span className="badge badge-gold tabular">✦ Awakened: {awakenedCount}</span>
              )}
              {(state.totalEggsHatched ?? 0) > 0 && (
                <span className="badge badge-safe tabular">🥚 Hatched: {state.totalEggsHatched}</span>
              )}
              {state.activePetId && (
                <span className="badge badge-gold">
                  Primary: {PETS.find((p) => p.id === state.activePetId)?.name}
                </span>
              )}
              {secondSlotUnlocked ? (
                <span className="badge badge-violet">
                  2nd Companion (R3): {state.secondaryPetId ? PETS.find((p) => p.id === state.secondaryPetId)?.name : 'Empty'}
                </span>
              ) : (
                <span className="badge" style={{ opacity: 0.72 }}>2nd Companion unlocks at R3</span>
              )}
              {supportSlotUnlocked ? (
                <span className="badge badge-gold">
                  Support (BC Lv 75): {state.supportPetId ? PETS.find((p) => p.id === state.supportPetId)?.name : 'Empty'}
                </span>
              ) : (
                <span className="badge" style={{ opacity: 0.72 }}>Support Companion unlocks at Beastcraft Lv 75</span>
              )}
              {autoUnlocked && (
                <button
                  type="button"
                  className={`btn btn-sm ${state.autoEquipPetEnabled ? 'btn-emerald' : ''}`}
                  onClick={toggleAutoEquipPet}
                  title="In skilling, equips the matching skill pet. In combat, equips the owned pet with the highest damage bonus for your active Combat Style (Melee/Ranged/Magic)."
                >
                  Auto-Equip Best Pet: {state.autoEquipPetEnabled ? 'ON' : 'OFF'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 14, padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10, fontSize: 12.5 }}>
          <div><strong style={{ color: '#6ef0b4' }}>Active Pet (100%):</strong> Full passive stats + fights beside you using its Companion Skill.</div>
          <div><strong style={{ color: '#d8beff' }}>Collection Aura (30%):</strong> Every discovered pet grants 30% of its passive bonus permanently, even when inactive!</div>
          <div><strong style={{ color: 'var(--gold-bright)' }}>Dual Companion (R3):</strong> Unlock a 2nd full-strength active pet slot at Rebirth 3.</div>
          <div><strong style={{ color: '#7cc2f5' }}>Skill Scaling:</strong> Companion Skills fire automatically in combat and scale with <strong>Combat Level</strong>, <strong>Rebirths</strong> &amp; <strong>Pet Bond</strong>.</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8, paddingTop: 8, borderTop: '1px solid var(--border-subtle)' }}>
          {(['strike', 'hex', 'mend', 'aegis'] as CompanionSkillKind[]).map((k) => {
            const info = COMPANION_SKILL_INFO[k];
            return (
              <div
                key={k}
                style={{
                  padding: '6px 9px',
                  borderRadius: 7,
                  background: `${info.color}12`,
                  border: `1px solid ${info.color}44`,
                  fontSize: 11.5,
                  lineHeight: 1.35,
                }}
              >
                <div style={{ fontWeight: 700, color: info.color }}>
                  {info.label} · {info.short}
                </div>
                <div style={{ color: 'var(--text-dim)', marginTop: 1 }}>{info.description}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mystery Egg Incubator Mini-Loop */}
      <div className="panel" style={{ marginBottom: 14, borderColor: 'rgba(196,164,250,0.4)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 16, color: '#d8beff' }}>🥚 Mystery Egg Incubator</h2>
            <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginTop: 2 }}>
              Eggs hatch in parallel online &amp; offline exclusively into <strong>18 egg-only hatchling pets</strong> (6 per tier, 80% unowned bias). Wild Skill, Combat &amp; Boss pets are only earned from their activities.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {MYSTERY_EGGS.map((egg) => {
              const qty = getItemTotalOwned(state, egg.id);
              const unownedInTier = egg.exclusivePetIds.filter((id) => !state.ownedPets.includes(id)).length;
              return (
                <span
                  key={egg.id}
                  className="status-chip"
                  style={{
                    fontSize: 12,
                    borderColor: `${egg.color}55`,
                    color: qty > 0 ? egg.color : 'var(--text-muted)',
                  }}
                  title={`${egg.name} · ${unownedInTier}/6 exclusive unowned · Source: ${egg.sourceHint}`}
                >
                  <Sprite spriteKey={egg.spriteKey} size={18} />
                  <span className="tabular">{egg.shortLabel}: {qty}</span>
                  {unownedInTier > 0 && (
                    <span
                      className="tabular"
                      style={{
                        fontSize: 10.5,
                        padding: '1px 5px',
                        borderRadius: 99,
                        background: 'rgba(255,255,255,0.08)',
                        color: 'var(--text-dim)',
                        fontWeight: 500,
                      }}
                    >
                      {unownedInTier}/6 left
                    </span>
                  )}
                </span>
              );
            })}
            {(petMods.eggHatchSpeedMult ?? 1) > 1.001 && (
              <span className="badge badge-safe tabular" style={{ fontSize: 11.5 }}>
                Hatch Speed: +{Math.round(((petMods.eggHatchSpeedMult ?? 1) - 1) * 100)}%
              </span>
            )}
            <span className="badge badge-gold tabular" style={{ fontSize: 11.5 }}>
              Ember Dust: {formatNumber(dustOwned)}
            </span>
            {readyEggsCount >= 2 && (
              <button
                type="button"
                className="btn btn-sm btn-gold"
                onClick={() => hatchAllReadyEggs()}
              >
                🥚 Hatch All Ready ({readyEggsCount})
              </button>
            )}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(245px, 1fr))', gap: 10 }}>
          {incubatorSlots.map((slot, idx) => {
            const unlocked = idx < unlockedIncubatorCount;
            const eggDef = slot.eggId ? MYSTERY_EGGS_BY_ID[slot.eggId] : null;
            const pct = eggDef ? Math.min(100, (slot.elapsedMs / Math.max(1, slot.hatchTimeMs)) * 100) : 0;
            const remMs = eggDef ? Math.max(0, slot.hatchTimeMs - slot.elapsedMs) : 0;
            return (
              <div
                key={idx}
                className={`card ${slot.ready ? 'active-card' : ''}`}
                style={{
                  opacity: unlocked ? 1 : 0.62,
                  borderColor: slot.ready ? '#ffd670' : eggDef ? `${eggDef.color}66` : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
                  <strong style={{ color: slot.ready ? '#ffd670' : 'var(--text-main)' }}>
                    Chamber #{idx + 1}
                  </strong>
                  <span className={`badge ${slot.ready ? 'badge-gold' : unlocked ? '' : 'badge-violet'}`} style={{ fontSize: 10.5 }}>
                    {!unlocked
                      ? idx === 1 ? 'Shop' : 'Rebirth 2'
                      : slot.ready
                        ? 'READY!'
                        : eggDef
                          ? formatDuration(remMs)
                          : 'Empty'}
                  </span>
                </div>

                {!unlocked ? (
                  <div style={{ fontSize: 12, color: 'var(--text-dim)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <span>
                      {idx === 1
                        ? 'Unlock Ember Incubator Chamber in the Shop (Gold, Rebirth-safe).'
                        : 'Automatically unlocks at Rebirth Tier 2.'}
                    </span>
                    {idx === 1 && (
                      <button type="button" className="btn btn-sm btn-gold" onClick={() => setView('shop')}>
                        Open Shop
                      </button>
                    )}
                  </div>
                ) : eggDef ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Sprite spriteKey={eggDef.spriteKey} size={44} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 13, color: eggDef.color }}>{eggDef.name}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                          {slot.ready ? 'Click to hatch your companion!' : `${Math.round(pct)}% incubated${slot.warmed ? ' · Warmed' : ''}`}
                        </div>
                      </div>
                    </div>
                    <div className="bar-track" style={{ height: 7 }}>
                      <div
                        className="bar-fill"
                        style={{
                          width: `${pct}%`,
                          background: slot.ready
                            ? 'linear-gradient(90deg, #ffd670, #5ce09d)'
                            : `linear-gradient(90deg, ${eggDef.color}, #f2cc76)`,
                        }}
                      />
                    </div>
                    {slot.ready ? (
                      <button
                        type="button"
                        className="btn btn-sm btn-gold"
                        onClick={() => hatchIncubatorSlot(idx)}
                      >
                        🥚 Hatch Egg!
                      </button>
                    ) : !slot.warmed ? (
                      <button
                        type="button"
                        className="btn btn-sm"
                        disabled={dustOwned < eggDef.warmDustCost}
                        onClick={() => warmIncubatorSlot(idx)}
                        title="Spend Ember Dust once per egg to cut remaining hatch time by 35%."
                      >
                        <Flame size={13} color="#ff9966" /> Warm (-35% · {eggDef.warmDustCost} Dust)
                      </button>
                    ) : (
                      <div style={{ fontSize: 11.5, color: '#ffbe66', textAlign: 'center' }}>
                        🔥 Warmed (-35% hatch time applied)
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>Choose an egg to incubate:</div>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      {MYSTERY_EGGS.map((egg) => {
                        const qty = getItemTotalOwned(state, egg.id);
                        return (
                          <button
                            key={egg.id}
                            type="button"
                            className={`btn btn-sm ${qty > 0 ? 'btn-violet' : ''}`}
                            disabled={qty <= 0}
                            onClick={() => placeEggInIncubator(idx, egg.id)}
                            style={{ fontSize: 11, padding: '4px 7px', display: 'flex', alignItems: 'center', gap: 4 }}
                            title={`${egg.name} (${Math.round(egg.hatchTimeMs / 60_000)}m) · ${egg.sourceHint}`}
                          >
                            <Sprite spriteKey={egg.spriteKey} size={16} />
                            <span>{egg.shortLabel.split(' ')[0]} ({qty})</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 12, padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {([
            ['all', 'All'],
            ['owned', `Owned (${state.ownedPets.length})`],
            ['unowned', `Unowned (${PETS.length - state.ownedPets.length})`],
            ['not_max_bond', 'Needs Bond (<Lv 10)'],
            ['can_awaken', 'Ready to Awaken'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${filterBy === key ? 'btn-violet' : ''}`}
              onClick={() => setFilterBy(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Sort:</span>
          <select
            className="sort-select"
            style={{ width: 'auto', fontSize: 12, padding: '3px 8px' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort pets"
          >
            <option value="default">Default Order</option>
            <option value="bond_desc">Bond Level (High → Low)</option>
            <option value="bond_asc">Bond Level (Low → High)</option>
            <option value="owned">Owned First</option>
            <option value="name">Name (A–Z)</option>
          </select>
        </div>
      </div>

      <div className="grid-actions">
        {displayedPets.length === 0 && (
          <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-muted)', padding: 18 }}>
            No companions match the current filter.
          </div>
        )}
        {displayedPets.map((pet) => {
          const owned = state.ownedPets.includes(pet.id);
          const isAwakened = Boolean(state.awakenedPets?.includes(pet.id));
          const active = state.activePetId === pet.id;
          const isSecond = secondSlotUnlocked && state.secondaryPetId === pet.id;
          const isFullActive = active || isSecond;
          const isSupport = supportSlotUnlocked && state.supportPetId === pet.id && !isFullActive;
          const bond = getPetBondInfo(state.petBondXp?.[pet.id] ?? 0);
          const awkCheck = owned ? canAwakenPet(state, pet) : null;
          return (
            <div
              key={pet.id}
              className={`card ${isFullActive || isSupport ? 'active-card' : ''} ${owned ? 'rarity-epic' : ''}`}
              style={{
                opacity: owned ? 1 : 0.72,
                borderColor: isAwakened ? '#ffd670' : undefined,
                boxShadow: isAwakened ? '0 0 18px rgba(255,214,112,0.22)' : undefined,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 64, height: 64, borderRadius: 10, background: 'rgba(0,0,0,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-subtle)', flexShrink: 0 }}>
                  {owned ? (
                    <Sprite spriteKey={pet.spriteKey} filter={pet.spriteFilter} size={54} />
                  ) : (
                    <HelpCircle size={30} color="var(--text-muted)" opacity={0.65} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <div style={{ fontWeight: 700, color: isAwakened ? '#ffd670' : owned ? '#d6baff' : 'var(--text-muted)' }}>
                      {owned ? `${isAwakened ? '✦ ' : ''}${pet.name}` : 'Undiscovered Pet'}
                    </div>
                    {owned && (
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {isAwakened && (
                          <span className="badge badge-gold" style={{ fontSize: 10 }}>
                            ✦ Awakened
                          </span>
                        )}
                        <span className={`badge ${isFullActive ? 'badge-safe' : isSupport ? 'badge-gold' : 'badge-violet'}`} style={{ fontSize: 10.5 }}>
                          {isFullActive ? '100% Active' : isSupport ? `${isAwakened ? '80%' : '70%'} Support` : `${isAwakened ? '40%' : '30%'} Aura`}
                        </span>
                      </div>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Source: {pet.sourceLabel}</div>
                  {!owned && pet.sourceType !== 'egg' && (() => {
                    const dry = state.petDryCounts?.[pet.id] ?? 0;
                    const isBossPet = pet.sourceType === 'boss';
                    const eff = getEffectivePetChance(pet.dropChance, petMods.petChanceMult, dry, isBossPet);
                    const isFarm = pet.id === 'pet_frost_owl';
                    const pctStr = isFarm
                      ? `${(eff.finalChance * 100).toFixed(2)}%–${(getEffectivePetChance(FARMING_PET_MAX_BASE_CHANCE, petMods.petChanceMult, 0, false).finalChance * 100).toFixed(2)}%`
                      : `${(eff.finalChance * 100).toFixed(eff.finalChance >= 0.01 ? 2 : 3)}%`;
                    return (
                      <div style={{ fontSize: 11.5, color: '#7cc2f5', marginTop: 2 }}>
                        Chance: <strong className="tabular">{pctStr}</strong>{isFarm ? ' (by crop time)' : ''}
                      </div>
                    );
                  })()}
                  <div style={{ fontSize: 13, color: owned ? '#5ce09d' : 'var(--text-muted)', marginTop: 3 }}>
                    {owned ? pet.passiveLabel : 'Bonus: ???'}
                  </div>
                  {owned && (
                    <div style={{ marginTop: 5 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--gold-bright)' }}>
                        <span>Bond Lv {bond.rank}/{bond.maxRank}</span>
                        <span className="tabular" style={{ color: '#5ce09d' }}>{bond.bonusPctLabel}</span>
                      </div>
                      <div className="bar-track" style={{ height: 5, marginTop: 2 }}>
                        <div className="bar-fill" style={{ width: `${bond.pct}%`, background: 'linear-gradient(90deg, var(--violet), var(--gold-bright))' }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div style={{ fontSize: 12.5, color: owned ? 'var(--gold)' : 'var(--text-muted)', marginTop: 8 }}>
                {owned ? (() => {
                  const info = COMPANION_SKILL_INFO[pet.companionSkillKind];
                  const scaledPower = getCompanionSkillPower(state, pet);
                  const effInterval = Math.floor(pet.companionSkillIntervalMs * (isAwakened ? 0.85 : 1));
                  const effectLine = formatCompanionSkillEffect(pet.companionSkillKind, scaledPower, effInterval);
                  return (
                    <Tooltip
                      title={`${pet.companionSkillName} (${info.label})`}
                      accent={isAwakened ? '#ffd670' : info.color}
                      lines={[
                        info.description,
                        `Current Effect: ${effectLine}`,
                        `Base Power: ${pet.companionSkillPower} · Bond Lv ${bond.rank} (${bond.bonusPctLabel})${isAwakened ? ' · ✦ Awakened (+30% Power, -15% CD)' : ''}`,
                        'Scales with Combat Level (+2%/lv), Rebirths (+15% each, cap +250%) & Pet Bond.',
                      ]}
                    >
                      <div style={{ cursor: 'help', display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <strong style={{ color: 'var(--text-main)' }}>{pet.companionSkillName}</strong>
                          <span
                            className="badge"
                            style={{
                              fontSize: 10,
                              padding: '1px 6px',
                              color: info.color,
                              borderColor: `${info.color}66`,
                              background: `${info.color}18`,
                            }}
                          >
                            {info.label} · {info.short}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: info.color }}>{effectLine}</div>
                      </div>
                    </Tooltip>
                  );
                })() : (
                  'Companion Skill: ???'
                )}
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${active ? 'btn-emerald' : owned ? 'btn-violet' : ''}`}
                  style={{ flex: 1 }}
                  disabled={!owned}
                  onClick={() => setActivePet(active ? null : pet.id)}
                >
                  {active ? 'Primary ✓' : owned ? 'Primary' : 'Undiscovered'}
                </button>
                {owned && secondSlotUnlocked && (
                  <button
                    type="button"
                    className={`btn btn-sm ${state.secondaryPetId === pet.id ? 'btn-gold' : ''}`}
                    style={{ flex: 1 }}
                    onClick={() => setSecondaryPet(state.secondaryPetId === pet.id ? null : pet.id)}
                  >
                    {state.secondaryPetId === pet.id ? '2nd ✓' : 'Set 2nd'}
                  </button>
                )}
                {owned && supportSlotUnlocked && (
                  <button
                    type="button"
                    className={`btn btn-sm ${state.supportPetId === pet.id ? 'btn-gold' : ''}`}
                    style={{ flex: 1 }}
                    onClick={() => setSupportPet(state.supportPetId === pet.id ? null : pet.id)}
                    title="Beastcraft Lv 75 Support Companion (70% passive power, 80% Awakened)"
                  >
                    {state.supportPetId === pet.id ? 'Support ✓' : 'Support'}
                  </button>
                )}
              </div>
              {owned && firstOwnedTreat && (() => {
                if (bond.rank >= 10) {
                  return (
                    <div style={{ marginTop: 6, textAlign: 'center' }}>
                      <span className="badge badge-gold" style={{ fontSize: 10.5 }}>Max Bond Lv 10 ✓</span>
                    </div>
                  );
                }
                const bondMult = petMods.petBondXpMult ?? 1;
                const effXp = Math.max(1, Math.round(firstOwnedTreat.bondXp * bondMult));
                const maxThreshold = PET_BOND_THRESHOLDS[PET_BOND_THRESHOLDS.length - 1];
                let allCount = firstOwnedTreatQty;
                for (let n = 1; n <= firstOwnedTreatQty; n++) {
                  if (bond.xp + Math.round(firstOwnedTreat.bondXp * n * bondMult) >= maxThreshold) {
                    allCount = n;
                    break;
                  }
                }
                const shortTreat = firstOwnedTreat.name.split(' ')[0];
                return (
                  <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ flex: '1 1 auto', fontSize: 11, padding: '3px 6px' }}
                      onClick={() => feedPetTreat(pet.id, firstOwnedTreat.id, 1)}
                      title={`Feed 1× ${firstOwnedTreat.name} (+${effXp} Bond XP)`}
                    >
                      Feed {shortTreat} ×1 ({firstOwnedTreatQty})
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ fontSize: 11, padding: '3px 6px' }}
                      disabled={firstOwnedTreatQty < 1}
                      onClick={() => feedPetTreat(pet.id, firstOwnedTreat.id, 5)}
                      title={`Feeds up to 5× ${firstOwnedTreat.name} (clamped at Bond Lv 10).`}
                    >
                      ×5
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ fontSize: 11, padding: '3px 6px' }}
                      disabled={firstOwnedTreatQty < 1}
                      onClick={() => feedPetTreat(pet.id, firstOwnedTreat.id, 10)}
                      title={`Feeds up to 10× ${firstOwnedTreat.name} (clamped at Bond Lv 10).`}
                    >
                      ×10
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-emerald"
                      style={{ fontSize: 11, padding: '3px 6px' }}
                      disabled={firstOwnedTreatQty < 1}
                      onClick={() => feedPetTreat(pet.id, firstOwnedTreat.id, allCount)}
                      title={`Feeds exact count (${allCount}× ${firstOwnedTreat.name}) to reach Bond Lv 10.`}
                    >
                      All (×{allCount})
                    </button>
                  </div>
                );
              })()}
              {owned && !isAwakened && awkCheck && (
                <div style={{ marginTop: 6 }}>
                  {bond.rank >= 10 ? (
                    <Tooltip
                      title={`Awaken ${pet.name}`}
                      accent="#ffd670"
                      lines={[
                        'Permanent Evolution (survives Rebirth):',
                        '• +25% Passive Bonus',
                        '• +30% Companion Skill Power & -15% Cooldown',
                        '• 40% Inactive Collection Aura (up from 30%)',
                        `Cost: ${formatNumber(awkCheck.cost.gold)}g · ${awkCheck.cost.dust} Ember Dust · ${awkCheck.cost.trophies} Trophies${awkCheck.cost.crystals > 0 ? ` · ${awkCheck.cost.crystals} Void Crystals` : ''}`,
                        awkCheck.ok ? 'Ready to Awaken!' : `Missing: ${awkCheck.missing.join(', ')}`,
                      ]}
                    >
                      <button
                        type="button"
                        className={`btn btn-sm ${awkCheck.ok ? 'btn-gold' : ''}`}
                        style={{ width: '100%' }}
                        disabled={!awkCheck.ok}
                        onClick={() => awakenPet(pet.id)}
                      >
                        <Sparkles size={12} /> {awkCheck.ok ? 'Awaken Pet!' : `Awaken (${formatNumber(awkCheck.cost.gold)}g)`}
                      </button>
                    </Tooltip>
                  ) : (
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
                      Awaken at Bond Lv 10 ({bond.rank}/10)
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
