import React, { useEffect, useState } from 'react';
import { Gift, Sparkles, X } from 'lucide-react';
import { formatDuration } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

export const RandomEventBanner: React.FC = React.memo(() => {
  const characterCreated = useGameStore((s) => s.state.characterCreated);
  const lastDailyClaimDay = useGameStore((s) => s.state.lastDailyClaimDay);
  const loginStreak = useGameStore((s) => s.state.loginStreak);
  const activeRandomEvent = useGameStore((s) => s.state.activeRandomEvent);
  const claimRandomEvent = useGameStore((s) => s.claimRandomEvent);
  const dismissRandomEvent = useGameStore((s) => s.dismissRandomEvent);
  const claimDailyTribute = useGameStore((s) => s.claimDailyTribute);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!activeRandomEvent) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [activeRandomEvent]);

  const today = new Date().toISOString().slice(0, 10);
  const dailyReady = characterCreated && lastDailyClaimDay !== today;
  const re = activeRandomEvent;
  const remainingMs = re ? Math.max(0, re.expiresAtMs - now) : 0;
  const totalMs = Math.max(90_000, remainingMs);
  const pct = re ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;

  if ((!re || remainingMs <= 0) && !dailyReady) return null;

  return (
    <>
      {re && remainingMs > 0 && (
        <div className="top-event-float" role="alert" aria-live="polite">
          <div className={`random-event-banner top-event-card tone-${re.tone}`}>
            <Sprite spriteKey={re.spriteKey} size={40} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 900, color: 'var(--gold-bright)', fontSize: 14, letterSpacing: '0.02em' }}>
                  <Sparkles size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                  {re.title}
                </span>
                <span className="badge badge-gold tabular" style={{ fontSize: 11.5 }}>{formatDuration(remainingMs)}</span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-main)', marginTop: 2 }}>
                {re.description} <strong style={{ color: '#ffe484' }}>Reward: {re.rewardLabel}</strong>
              </div>
              <div className="bar-track" style={{ height: 4, marginTop: 6 }}>
                <div
                  className="bar-fill"
                  style={{
                    width: `${pct}%`,
                    background: 'linear-gradient(90deg, #f07c2e, #ffe484)',
                    transition: 'width 0.45s linear',
                  }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexShrink: 0, alignItems: 'center' }}>
              <button type="button" className="btn btn-gold" onClick={claimRandomEvent}>
                Claim Reward
              </button>
              <button type="button" className="btn btn-sm" onClick={dismissRandomEvent} title="Dismiss event" aria-label="Dismiss event">
                <X size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {dailyReady && (
        <div className="bottom-event-dock">
          <div className="random-event-banner tone-emerald">
            <Gift size={24} color="var(--emerald)" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 800, color: 'var(--emerald)', fontSize: 13 }}>
                Daily Tribute Ready (Day {(loginStreak ?? 0) + 1})
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
                Gold, chest, Refinement Stones &amp; +35% Ember Surge charge.
              </div>
            </div>
            <button type="button" className="btn btn-sm btn-emerald" onClick={claimDailyTribute}>
              Claim Daily
            </button>
          </div>
        </div>
      )}
    </>
  );
});
