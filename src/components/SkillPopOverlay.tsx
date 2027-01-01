import React from 'react';
import { useGameStore } from '../engine/gameStore';
import type { SkillId } from '../types/game';
import { Sprite } from './Sprite';

export interface SkillPopOverlayProps {
  skillId: SkillId;
}

export const SkillPopOverlay: React.FC<SkillPopOverlayProps> = React.memo(({ skillId }) => {
  const skillPopFeed = useGameStore((s) => s.skillPopFeed);
  const calmVisuals = useGameStore((s) => Boolean(s.state.settings.calmVisuals));
  if (calmVisuals || skillPopFeed.length === 0) return null;

  const pops = skillPopFeed.filter((p) => p.skillId === skillId);
  if (pops.length === 0) return null;

  return (
    <div className="skill-pop-layer" aria-hidden="true">
      {pops.map((pop) => (
        <div
          key={pop.id}
          className={`skill-pop-chip tone-${pop.tone}`}
          style={{ left: `${12 + pop.lane * 21}%` }}
        >
          {pop.sparkle && <span className="skill-pop-sparkle" />}
          {pop.spriteKey && (
            <Sprite spriteKey={pop.spriteKey} filter={pop.spriteFilter} size={15} />
          )}
          <span className="skill-pop-label">{pop.label}</span>
          {pop.sublabel && <span className="skill-pop-sub">{pop.sublabel}</span>}
        </div>
      ))}
    </div>
  );
});
