import React from 'react';
import { HelpCircle } from 'lucide-react';
import { getPetBondInfo } from '../data/progressionSystems';
import { PETS } from '../data/realmSystems';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

export const PetsView: React.FC = () => {
  const { state, setActivePet, toggleAutoEquipPet } = useGameStore();
  const autoUnlocked = (state.qolUpgrades.qol_auto_pet ?? 0) >= 1;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Sprite spriteKey="pet_ember_fox" size={48} />
          <div>
            <h1 className="page-title">Pets &amp; Combat Companions</h1>
            <p className="page-subtitle">
              Every owned pet grants its passive bonus <strong>permanently — even when NOT equipped!</strong> Equip 1 pet as your Active Companion to strike or heal beside you in battle. All pets survive Rebirth.
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="badge badge-violet tabular">Collected: {state.ownedPets.length} / {PETS.length}</span>
              {state.activePetId && (
                <span className="badge badge-gold">
                  Active Companion: {PETS.find((p) => p.id === state.activePetId)?.name}
                </span>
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

      <div className="grid-actions">
        {PETS.map((pet) => {
          const owned = state.ownedPets.includes(pet.id);
          const active = state.activePetId === pet.id;
          const bond = getPetBondInfo(state.petBondXp?.[pet.id] ?? 0);
          return (
            <div key={pet.id} className={`card ${active ? 'active-card' : ''} ${owned ? 'rarity-epic' : ''}`} style={{ opacity: owned ? 1 : 0.72 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 64, height: 64, borderRadius: 10, background: 'rgba(0,0,0,0.48)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-subtle)', flexShrink: 0 }}>
                  {owned ? (
                    <Sprite spriteKey={pet.spriteKey} filter={pet.spriteFilter} size={54} />
                  ) : (
                    <HelpCircle size={30} color="var(--text-muted)" opacity={0.65} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, color: owned ? '#d6baff' : 'var(--text-muted)' }}>
                    {owned ? pet.name : 'Undiscovered Pet'}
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
              <button
                type="button"
                className={`btn btn-sm ${active ? 'btn-emerald' : owned ? 'btn-violet' : ''}`}
                style={{ width: '100%', marginTop: 8 }}
                disabled={!owned}
                onClick={() => setActivePet(active ? null : pet.id)}
              >
                {active ? 'Active Companion ✓' : owned ? 'Equip Companion' : 'Undiscovered'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
