import React, { useState } from 'react';
import { Dices, X } from 'lucide-react';
import { RANDOM_HERO_NAMES } from '../data/realmSystems';
import type { CharacterAppearance, HeroPortraitId } from '../types/game';

export const HERO_PORTRAITS: Array<{
  id: HeroPortraitId;
  label: string;
  archetype: string;
  group: 'warriors' | 'artisans';
  bodyType: 'masculine' | 'feminine';
  src: string;
  accent: string;
}> = [
  { id: 'male_melee', label: 'Vanguard Knight', archetype: 'Armored Warrior', group: 'warriors', bodyType: 'masculine', src: './assets/sprites/heroes/hero_melee.webp', accent: '#d4a84f' },
  { id: 'female_melee', label: 'Shieldmaiden', archetype: 'Steel Guardian', group: 'warriors', bodyType: 'feminine', src: './assets/sprites/heroes/hero_melee_f.webp', accent: '#e07a5f' },
  { id: 'male_ranged', label: 'Wildland Ranger', archetype: 'Bowman', group: 'warriors', bodyType: 'masculine', src: './assets/sprites/heroes/hero_ranged.webp', accent: '#34c27d' },
  { id: 'female_ranged', label: 'Grove Huntress', archetype: 'Sharpshooter', group: 'warriors', bodyType: 'feminine', src: './assets/sprites/heroes/hero_ranged_f.webp', accent: '#5ce09d' },
  { id: 'male_magic', label: 'Arcane Scholar', archetype: 'Spellweaver', group: 'warriors', bodyType: 'masculine', src: './assets/sprites/heroes/hero_magic.webp', accent: '#9564ed' },
  { id: 'female_magic', label: 'Star Sorceress', archetype: 'Mystic', group: 'warriors', bodyType: 'feminine', src: './assets/sprites/heroes/hero_magic_f.webp', accent: '#c4a4fa' },
  { id: 'paladin', label: 'Radiant Paladin', archetype: 'Dawn Templar', group: 'warriors', bodyType: 'masculine', src: './assets/sprites/heroes/hero_paladin.webp', accent: '#f2cc76' },
  { id: 'rogue', label: 'Shadow Rogue', archetype: 'Nightblade', group: 'warriors', bodyType: 'masculine', src: './assets/sprites/heroes/hero_rogue.webp', accent: '#69c2f2' },
  { id: 'druid', label: 'Wild Druid', archetype: 'Forest Warden', group: 'warriors', bodyType: 'masculine', src: './assets/sprites/heroes/hero_druid.webp', accent: '#52d49b' },
  { id: 'necromancer', label: 'Dread Necromancer', archetype: 'Grave Lord', group: 'warriors', bodyType: 'masculine', src: './assets/sprites/heroes/hero_necromancer.webp', accent: '#b78aff' },
  { id: 'blacksmith', label: 'Master Blacksmith', archetype: 'Forge Artisan', group: 'artisans', bodyType: 'masculine', src: './assets/sprites/heroes/hero_blacksmith.webp', accent: '#f08c4b' },
  { id: 'alchemist', label: 'Apothecary', archetype: 'Alchemist', group: 'artisans', bodyType: 'feminine', src: './assets/sprites/heroes/hero_alchemist.webp', accent: '#4de09d' },
  { id: 'merchant', label: 'Guild Merchant', archetype: 'Trader & Broker', group: 'artisans', bodyType: 'masculine', src: './assets/sprites/heroes/hero_merchant.webp', accent: '#f2cc76' },
  { id: 'chef', label: 'Hearthkeeper', archetype: 'Tavern Chef', group: 'artisans', bodyType: 'masculine', src: './assets/sprites/heroes/hero_chef.webp', accent: '#e8a26d' },
  { id: 'chronicler', label: 'Royal Chronicler', archetype: 'Archivist', group: 'artisans', bodyType: 'masculine', src: './assets/sprites/heroes/hero_chronicler.webp', accent: '#a8b8e0' },
  { id: 'angler', label: 'Harbor Captain', archetype: 'Sea Angler', group: 'artisans', bodyType: 'masculine', src: './assets/sprites/heroes/hero_angler.webp', accent: '#69c2f2' },
  { id: 'emissary', label: 'Court Emissary', archetype: 'Noble Envoy', group: 'artisans', bodyType: 'feminine', src: './assets/sprites/heroes/hero_emissary.webp', accent: '#e8c474' },
  { id: 'wayfarer', label: 'Cloaked Wayfarer', archetype: 'Traveler', group: 'artisans', bodyType: 'masculine', src: './assets/sprites/heroes/hero_wayfarer.webp', accent: '#a9b7c9' },
];

export function resolveHeroPortraitSrc(appearance: CharacterAppearance, fallbackStyle?: 'melee' | 'ranged' | 'magic'): string {
  const byId = HERO_PORTRAITS.find((p) => p.id === appearance.heroPortraitId);
  if (byId) return byId.src;
  const female = appearance.bodyType === 'feminine';
  const style = fallbackStyle ?? 'melee';
  if (style === 'ranged') return female ? './assets/sprites/heroes/hero_ranged_f.webp' : './assets/sprites/heroes/hero_ranged.webp';
  if (style === 'magic') return female ? './assets/sprites/heroes/hero_magic_f.webp' : './assets/sprites/heroes/hero_magic.webp';
  return female ? './assets/sprites/heroes/hero_melee_f.webp' : './assets/sprites/heroes/hero_melee.webp';
}

export function resolveCombatHeroSprite(
  appearance: CharacterAppearance,
  combatStyle: 'melee' | 'ranged' | 'magic',
): { spriteKey: string; src: string } {
  const byId = HERO_PORTRAITS.find((p) => p.id === appearance.heroPortraitId);
  const feminine = byId ? byId.bodyType === 'feminine' : appearance.bodyType === 'feminine';
  const spriteKey = `hero_combat_${combatStyle}_${feminine ? 'f' : 'm'}`;
  return {
    spriteKey,
    src: `./assets/sprites/heroes/${spriteKey}.webp`,
  };
}

interface CharacterCreatorProps {
  mode: 'create' | 'edit';
  initialName: string;
  initialAppearance: CharacterAppearance;
  onConfirm: (name: string, appearance: CharacterAppearance) => void;
  onCancel?: () => void;
}

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({
  mode,
  initialName,
  initialAppearance,
  onConfirm,
  onCancel,
}) => {
  const defaultId: HeroPortraitId =
    initialAppearance.heroPortraitId ??
    (initialAppearance.bodyType === 'feminine' ? 'female_melee' : 'male_melee');

  const [name, setName] = useState(initialName);
  const [selectedId, setSelectedId] = useState<HeroPortraitId>(defaultId);
  const [groupFilter, setGroupFilter] = useState<'all' | 'warriors' | 'artisans'>('all');

  const selected = HERO_PORTRAITS.find((p) => p.id === selectedId) ?? HERO_PORTRAITS[0];
  const visiblePortraits = groupFilter === 'all' ? HERO_PORTRAITS : HERO_PORTRAITS.filter((p) => p.group === groupFilter);

  const handleConfirm = () => {
    const nextAppearance: CharacterAppearance = {
      ...initialAppearance,
      bodyType: selected.bodyType,
      heroPortraitId: selected.id,
    };
    onConfirm(name.trim() || 'Wanderer', nextAppearance);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 95,
        background:
          'radial-gradient(ellipse at 30% 20%, rgba(149,100,237,0.16), transparent 50%), radial-gradient(ellipse at 75% 15%, rgba(212,168,79,0.12), transparent 50%), var(--bg-deep)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        overflowY: 'auto',
      }}
    >
      <div
        className="panel"
        style={{
          maxWidth: 940,
          width: '100%',
          border: '1px solid var(--border-gold)',
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          maxHeight: '94vh',
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 25, color: 'var(--gold-bright)' }}>
              {mode === 'create' ? 'Create Your Hero' : 'Change Hero Portrait & Name'}
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-dim)' }}>
              Pick any portrait you like and choose a name. Portraits are purely cosmetic — every hero starts with the exact same stats and gear and can freely train every combat style &amp; skill.
            </p>
          </div>
          {mode === 'edit' && onCancel && (
            <button type="button" className="btn btn-sm" onClick={onCancel}><X size={15} /></button>
          )}
        </div>

        {/* Name Input */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label htmlFor="hero-name-input" style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
            Hero Name:
          </label>
          <input
            id="hero-name-input"
            type="text"
            maxLength={24}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter hero name..."
            style={{
              flex: 1,
              padding: '9px 12px',
              borderRadius: 7,
              background: 'var(--bg-deep)',
              border: '1px solid var(--border-gold)',
              color: 'var(--text-main)',
              fontSize: 15,
              fontWeight: 600,
            }}
          />
          <button
            type="button"
            className="btn"
            onClick={() => setName(RANDOM_HERO_NAMES[Math.floor(Math.random() * RANDOM_HERO_NAMES.length)])}
            title="Random Fantasy Name"
          >
            <Dices size={16} /> Random
          </button>
        </div>

        {/* Portrait Filter Bar */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {([
            ['all', `All (${HERO_PORTRAITS.length})`],
            ['warriors', `Warriors (${HERO_PORTRAITS.filter((p) => p.group === 'warriors').length})`],
            ['artisans', `Artisans & Folk (${HERO_PORTRAITS.filter((p) => p.group === 'artisans').length})`],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`btn btn-sm ${groupFilter === key ? 'btn-gold' : ''}`}
              onClick={() => setGroupFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Portrait Gallery */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(142px, 1fr))', gap: 10 }}>
          {visiblePortraits.map((p) => {
            const active = p.id === selectedId;
            return (
              <button
                key={p.id}
                type="button"
                className={`card ${active ? 'active-card' : ''}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 7,
                  padding: 10,
                  cursor: 'pointer',
                  borderColor: active ? p.accent : undefined,
                  borderWidth: active ? 2 : 1,
                }}
                onClick={() => setSelectedId(p.id)}
              >
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '1 / 1',
                    borderRadius: 9,
                    overflow: 'hidden',
                    border: `2px solid ${active ? p.accent : 'var(--border-muted)'}`,
                    background: 'var(--bg-deep)',
                  }}
                >
                  <img
                    src={p.src}
                    alt={p.label}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: active ? p.accent : 'var(--text-main)' }}>
                    {p.label}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {p.archetype}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Confirm Footer */}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap', borderColor: selected.accent }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src={selected.src}
              alt={selected.label}
              style={{ width: 52, height: 52, borderRadius: 9, objectFit: 'cover', border: `2px solid ${selected.accent}` }}
            />
            <div>
              <div style={{ fontWeight: 700, color: selected.accent, fontSize: 14.5 }}>
                {name.trim() || 'Wanderer'} · {selected.label}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)', marginTop: 2 }}>
                Starts with Copper Broadsword, Alder Shortbow, Apprentice Staff, 20 Trout &amp; 300g — swap portrait anytime from your Bank.
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {mode === 'edit' && onCancel && (
              <button type="button" className="btn" onClick={onCancel}>Cancel</button>
            )}
            <button
              type="button"
              className="btn btn-gold"
              style={{ padding: '10px 26px', fontSize: 14.5 }}
              onClick={handleConfirm}
            >
              {mode === 'create' ? 'Enter Thornkeep' : 'Save Hero'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
