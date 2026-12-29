import React from 'react';
import { HelpCircle } from 'lucide-react';
import {
  COMPANION_SKILL_INFO,
  formatCompanionSkillEffect,
  getCompanionSkillPower,
  getPetBondInfo,
  type CompanionSkillKind,
} from '../data/progressionSystems';
import { PETS } from '../data/realmSystems';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { getEffectivePetChance } from '../engine/skillEngine';
import { getCachedUiModifiers } from '../engine/modifiers';
import { Sprite } from './Sprite';
import { Tooltip } from './Tooltip';

export const PetsView: React.FC = () => {
  const { state, setActivePet, setSecondaryPet, toggleAutoEquipPet } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      setActivePet: s.setActivePet,
      setSecondaryPet: s.setSecondaryPet,
      toggleAutoEquipPet: s.toggleAutoEquipPet,
    })),
  );
  const autoUnlocked = (state.qolUpgrades.qol_auto_pet ?? 0) >= 1;
  const secondSlotUnlocked = state.rebirthCount >= 3;
  const petMods = getCachedUiModifiers(state);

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

      <div className="grid-actions">
        {PETS.map((pet) => {
          const owned = state.ownedPets.includes(pet.id);
          const active = state.activePetId === pet.id;
          const isSecond = secondSlotUnlocked && state.secondaryPetId === pet.id;
          const isFullActive = active || isSecond;
          const bond = getPetBondInfo(state.petBondXp?.[pet.id] ?? 0);
          return (
            <div key={pet.id} className={`card ${isFullActive ? 'active-card' : ''} ${owned ? 'rarity-epic' : ''}`} style={{ opacity: owned ? 1 : 0.72 }}>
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
                    <div style={{ fontWeight: 700, color: owned ? '#d6baff' : 'var(--text-muted)' }}>
                      {owned ? pet.name : 'Undiscovered Pet'}
                    </div>
                    {owned && (
                      <span className={`badge ${isFullActive ? 'badge-safe' : 'badge-violet'}`} style={{ fontSize: 10.5 }}>
                        {isFullActive ? '100% Active' : '30% Aura'}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Source: {pet.sourceLabel}</div>
                  {!owned && (() => {
                    const dry = state.petDryCounts?.[pet.id] ?? 0;
                    const isBossPet = pet.sourceType === 'boss';
                    const eff = getEffectivePetChance(pet.dropChance, petMods.petChanceMult, dry, isBossPet);
                    const isFarm = pet.id === 'pet_frost_owl';
                    const pctStr = isFarm
                      ? `${(eff.finalChance * 100).toFixed(2)}%–${(Math.min(0.5, getEffectivePetChance(0.06, petMods.petChanceMult, dry, false).finalChance) * 100).toFixed(1)}%`
                      : `${(eff.finalChance * 100).toFixed(eff.finalChance >= 0.01 ? 2 : 3)}%`;
                    return (
                      <div style={{ fontSize: 11.5, color: '#7cc2f5', marginTop: 2 }}>
                        Chance: <strong className="tabular">{pctStr}</strong>{isFarm ? ' (by crop time)' : ''}
                        {dry > 0 && (
                          <span className="tabular" style={{ color: eff.pityMult > 1 ? '#ffd670' : 'var(--text-muted)' }}>
                            {' '}· Dry: {dry}{eff.pityMult > 1 ? ` (${eff.pityMult.toFixed(2)}× luck)` : ''}
                          </span>
                        )}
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
                  const effectLine = formatCompanionSkillEffect(pet.companionSkillKind, scaledPower, pet.companionSkillIntervalMs);
                  return (
                    <Tooltip
                      title={`${pet.companionSkillName} (${info.label})`}
                      accent={info.color}
                      lines={[
                        info.description,
                        `Current Effect: ${effectLine}`,
                        `Base Power: ${pet.companionSkillPower} · Bond Lv ${bond.rank} (${bond.bonusPctLabel})`,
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
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
