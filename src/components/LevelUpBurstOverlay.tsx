import React, { useEffect } from 'react';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

const SPARK_COUNT_BY_TIER = {
  normal: 8,
  milestone: 12,
  max100: 18,
} as const;

const DURATION_BY_TIER = {
  normal: 2100,
  milestone: 2800,
  max100: 3800,
} as const;

export const LevelUpBurstOverlay: React.FC = React.memo(() => {
  const burst = useGameStore((s) => s.celebrationQueue[0] ?? null);
  const dismiss = useGameStore((s) => s.dismissCelebrationBurst);
  const calmVisuals = useGameStore((s) => Boolean(s.state.settings.calmVisuals));

  useEffect(() => {
    if (!burst) return;
    const tid = setTimeout(() => {
      dismiss(burst.id);
    }, DURATION_BY_TIER[burst.tier]);
    return () => clearTimeout(tid);
  }, [burst?.id, burst?.tier, dismiss]);

  if (!burst) return null;
  if (calmVisuals && burst.kind === 'level_up' && burst.tier === 'normal') return null;

  const sparkCount = calmVisuals ? 0 : SPARK_COUNT_BY_TIER[burst.tier];
  const radius = burst.tier === 'max100' ? 148 : burst.tier === 'milestone' ? 116 : 86;

  return (
    <div
      key={burst.id}
      className={`levelup-burst-wrap tier-${burst.tier} celebration-${burst.kind}`}
      role="status"
      aria-live="polite"
    >
      <div className="levelup-rune-ring" aria-hidden="true" />
      {(burst.tier === 'milestone' || burst.tier === 'max100') && (
        <div className="levelup-rune-ring levelup-rune-ring-outer" aria-hidden="true" />
      )}
      {sparkCount > 0 &&
        Array.from({ length: sparkCount }, (_, idx) => {
          const angle = (idx / sparkCount) * Math.PI * 2;
          const dist = radius * (idx % 2 === 0 ? 1 : 0.78);
          const dx = Math.round(Math.cos(angle) * dist);
          const dy = Math.round(Math.sin(angle) * dist);
          return (
            <span
              key={idx}
              className="levelup-spark-dot"
              aria-hidden="true"
              style={
                {
                  '--dx': `${dx}px`,
                  '--dy': `${dy}px`,
                } as React.CSSProperties
              }
            />
          );
        })}
      <div className="levelup-crest">
        <Sprite spriteKey={burst.spriteKey} filter={burst.spriteFilter} size={burst.tier === 'max100' ? 42 : 34} />
        <div className="levelup-crest-copy">
          <div className="levelup-eyebrow">{burst.eyebrow}</div>
          <div className="levelup-title">{burst.title}</div>
          <div className="levelup-pill tabular">{burst.pill}</div>
        </div>
      </div>
    </div>
  );
});
