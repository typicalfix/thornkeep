import React, { useEffect } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

export const RareDropBanner: React.FC = React.memo(() => {
  const queue = useGameStore((s) => s.rareDropBannerQueue);
  const dismiss = useGameStore((s) => s.dismissRareDropBanner);
  const setView = useGameStore((s) => s.setView);
  const hasRandomEvent = useGameStore((s) => Boolean(s.state.activeRandomEvent));
  const current = queue[0];

  useEffect(() => {
    if (!current) return;
    const tid = setTimeout(() => {
      dismiss(current.id);
    }, 5400);
    return () => clearTimeout(tid);
  }, [current?.id, dismiss]);

  if (!current) return null;

  const extraCount = queue.length - 1;
  const topPx = hasRandomEvent ? 142 : 56;

  return (
    <div className="rare-drop-float" style={{ top: topPx }} role="status" aria-live="polite">
      <div className={`rare-drop-card tone-${current.tone}`} key={current.id}>
        <div className="rare-drop-sprite-wrap">
          <Sprite spriteKey={current.spriteKey} filter={current.spriteFilter} size={42} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span className={`rare-drop-pill tone-${current.tone}`}>
              <Sparkles size={11} style={{ verticalAlign: -1, marginRight: 3 }} />
              {current.badgeLabel}
            </span>
            {extraCount > 0 && (
              <span className="badge badge-gold tabular" style={{ fontSize: 10.5 }}>
                +{extraCount} more
              </span>
            )}
          </div>
          <div
            style={{
              fontWeight: 900,
              fontSize: 14.5,
              color: '#f8fafc',
              marginTop: 2,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {current.name}
          </div>
          <div
            style={{
              fontSize: 12,
              color: 'var(--text-dim)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {current.subtitle}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
          <button
            type="button"
            className="btn btn-sm btn-gold"
            onClick={() => {
              setView(current.targetView);
              dismiss(current.id);
            }}
          >
            View <ArrowRight size={12} />
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => dismiss(current.id)}
            aria-label="Dismiss drop banner"
            title="Dismiss"
          >
            <X size={13} />
          </button>
        </div>
      </div>
    </div>
  );
});
