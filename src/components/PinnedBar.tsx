import React from 'react';
import { Pin, X } from 'lucide-react';
import { SKILLS } from '../data/skills';
import { useGameStore } from '../engine/gameStore';
import type { SkillId, ViewId } from '../types/game';
import { Sprite } from './Sprite';

const VIEW_META: Partial<Record<ViewId, { label: string; sprite: string }>> = {
  home: { label: 'Overview', sprite: 'app_icon' },
  guide: { label: 'Gameplay Guide', sprite: 'item_rune' },
  combat: { label: 'Combat Zones', sprite: 'skill_attack' },
  dungeons: { label: 'Endless Dungeons', sprite: 'skill_slayer' },
  bosses: { label: 'World Bosses', sprite: 'boss_morvane' },
  bank: { label: 'Bank', sprite: 'sys_chest' },
  forge: { label: 'The Forge', sprite: 'skill_smithing' },
  collection: { label: 'Collection Log', sprite: 'sys_chest' },
  log: { label: 'Adventure Log', sprite: 'item_rune' },
  shop: { label: 'Shops & Trophies', sprite: 'item_gold' },
  factions: { label: 'Great Houses', sprite: 'sys_factions' },
  pets: { label: 'Pets & Companions', sprite: 'pet_ember_fox' },
  quests: { label: 'Quests & Codex', sprite: 'item_rune' },
  rebirth: { label: 'Rebirth Altar', sprite: 'sys_rebirth' },
};

export const PinnedBar: React.FC = () => {
  const { state, view, setView, togglePinView } = useGameStore();
  const pinnedViews = state.pinnedViews ?? [];
  if (pinnedViews.length === 0) return null;

  return (
    <nav className="pinned-bar" aria-label="Pinned Favorites">
      <span className="pinned-bar-label">
        <Pin size={12} /> Pinned
      </span>
      <div className="pinned-bar-items">
        {pinnedViews.map((vid) => {
          const sk = SKILLS[vid as SkillId];
          const meta = VIEW_META[vid];
          const label = meta?.label ?? sk?.name ?? vid;
          const sprite = meta?.sprite ?? `skill_${vid}`;
          return (
            <div key={`hbar-pin-${vid}`} className={`pinned-pill ${view === vid ? 'active' : ''}`}>
              <button
                type="button"
                className="pinned-pill-btn"
                onClick={() => setView(sk?.category === 'combat' ? 'combat' : vid)}
                title={`Jump to ${label}`}
              >
                <Sprite spriteKey={sprite} size={18} />
                <span>{label}</span>
                {sk && (
                  <span className="tabular pinned-pill-lv">{state.skills[sk.id]?.level ?? 1}</span>
                )}
              </button>
              <button
                type="button"
                className="pinned-pill-x"
                onClick={() => togglePinView(vid)}
                title={`Unpin ${label}`}
                aria-label={`Unpin ${label}`}
              >
                <X size={11} />
              </button>
            </div>
          );
        })}
      </div>
    </nav>
  );
};
