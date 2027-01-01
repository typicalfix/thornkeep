import React from 'react';
import { ArrowRight, Compass, X } from 'lucide-react';
import { EARLY_GAME_STEPS, isGuideStepDone } from '../data/guideSteps';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

export const NextGoalBar: React.FC = React.memo(() => {
  const state = useGameStore((s) => s.state);
  const setView = useGameStore((s) => s.setView);
  const updateSettings = useGameStore((s) => s.updateSettings);

  if (!state.characterCreated || state.settings.hideOnboardingGuide || (state.rebirthCount ?? 0) >= 1) return null;

  const doneCount = EARLY_GAME_STEPS.filter((st) => isGuideStepDone(st, state)).length;
  const nextStep = EARLY_GAME_STEPS.find((st) => !isGuideStepDone(st, state));
  if (!nextStep) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        padding: '6px 12px',
        background: 'linear-gradient(90deg, rgba(92,224,157,0.12), rgba(212,168,79,0.08))',
        borderBottom: '1px solid rgba(92,224,157,0.28)',
        fontSize: 12.5,
        flexShrink: 0,
      }}
      role="region"
      aria-label="Next Goal Guide"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, flex: 1 }}>
        <Compass size={14} color="#5ce09d" style={{ flexShrink: 0 }} />
        <span className="badge badge-safe tabular" style={{ fontSize: 11, flexShrink: 0 }}>
          {doneCount}/{EARLY_GAME_STEPS.length}
        </span>
        <Sprite spriteKey={nextStep.sprite} size={18} />
        <strong style={{ color: 'var(--gold-bright)', whiteSpace: 'nowrap', flexShrink: 0 }}>
          {nextStep.title}
        </strong>
        <span
          style={{
            color: 'var(--text-dim)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0,
          }}
          title={nextStep.tip}
        >
          — {nextStep.tip}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        <button
          type="button"
          className="btn btn-sm btn-emerald"
          style={{ padding: '2px 9px', fontSize: 11.5 }}
          onClick={() => setView(nextStep.targetView)}
        >
          {nextStep.actionLabel} <ArrowRight size={11} />
        </button>
        <button
          type="button"
          className="btn btn-sm"
          style={{ padding: '2px 6px' }}
          onClick={() => updateSettings({ hideOnboardingGuide: true })}
          title="Dismiss Next Goal bar (re-enable anytime from Guide)"
          aria-label="Dismiss Next Goal bar"
        >
          <X size={12} />
        </button>
      </div>
    </div>
  );
});
