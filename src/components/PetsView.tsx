import React from 'react';
import { HelpCircle } from 'lucide-react';
import { getPetBondInfo } from '../data/progressionSystems';
import { PETS } from '../data/realmSystems';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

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

      <div className="panel" style={{ marginBottom: 14, padding: '10px 14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10, fontSize: 12.5 }}>
        <div><strong style={{ color: '#6ef0b4' }}>Active Pet (100%):</strong> Full passive stats + fights beside you using its Companion Skill.</div>
        <div><strong style={{ color: '#d8beff' }}>Collection Aura (30%):</strong> Every discovered pet grants 30% of its passive bonus permanently, even when inactive!</div>
        <div><strong style={{ color: 'var(--gold-bright)' }}>Dual Companion (R3):</strong> Unlock a 2nd full-strength active pet slot at Rebirth 3.</div>
        <div><strong style={{ color: '#7cc2f5' }}>Auto-Equip Pet:</strong> Automatically picks your matching skilling pet or highest-damage combat-style pet when switching tasks.</div>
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
              <div style={{ fontSize: 13, color: owned ? 'var(--gold)' : 'var(--text-muted)', marginTop: 8 }}>
                {owned ? (
                  <>
                    Companion Skill: <strong>{pet.companionSkillName}</strong> ({pet.companionSkillKind.toUpperCase()} every {(pet.companionSkillIntervalMs / 1000).toFixed(1)}s)
                  </>
                ) : (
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
