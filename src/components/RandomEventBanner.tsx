import React, { useEffect, useState } from 'react';
import { Gift, Sparkles, Swords, X } from 'lucide-react';
import { AMBUSH_OFFER_DURATION_MS } from '../data/ambushEvents';
import { RANDOM_EVENT_DURATION_MS } from '../data/randomEvents';
import { formatDuration } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { Sprite } from './Sprite';

export const RandomEventBanner: React.FC = React.memo(() => {
  const characterCreated = useGameStore((s) => s.state.characterCreated);
  const lastDailyClaimDay = useGameStore((s) => s.state.lastDailyClaimDay);
  const loginStreak = useGameStore((s) => s.state.loginStreak);
  const activeRandomEvent = useGameStore((s) => s.state.activeRandomEvent);
  const pendingAmbush = useGameStore((s) => s.state.pendingAmbush);
  const autoEngageAmbush = useGameStore((s) => Boolean(s.state.settings.autoEngageAmbush));
  const claimRandomEvent = useGameStore((s) => s.claimRandomEvent);
  const dismissRandomEvent = useGameStore((s) => s.dismissRandomEvent);
  const engagePendingAmbush = useGameStore((s) => s.engagePendingAmbush);
  const dismissPendingAmbush = useGameStore((s) => s.dismissPendingAmbush);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const claimDailyTribute = useGameStore((s) => s.claimDailyTribute);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!activeRandomEvent && !pendingAmbush) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [activeRandomEvent, pendingAmbush]);

  const today = new Date().toISOString().slice(0, 10);
  const dailyReady = characterCreated && lastDailyClaimDay !== today;
  const re = activeRandomEvent;
  const remainingMs = re ? Math.max(0, re.expiresAtMs - now) : 0;
  const totalMs = Math.max(RANDOM_EVENT_DURATION_MS, remainingMs);
  const pct = re ? Math.max(0, Math.min(100, (remainingMs / totalMs) * 100)) : 0;
  const amb = pendingAmbush;
  const ambRemainingMs = amb ? Math.max(0, amb.expiresAtMs - now) : 0;
  const ambPct = amb ? Math.max(0, Math.min(100, (ambRemainingMs / Math.max(AMBUSH_OFFER_DURATION_MS, ambRemainingMs)) * 100)) : 0;

  if ((!re || remainingMs <= 0) && (!amb || ambRemainingMs <= 0) && !dailyReady) return null;

  return (
    <>
      {amb && ambRemainingMs > 0 && (
        <div className="top-event-float" style={re && remainingMs > 0 ? { top: 138 } : undefined} role="alert" aria-live="polite">
          <div className="random-event-banner top-event-card tone-gold" style={{ borderColor: '#ff7a4d', boxShadow: '0 8px 28px rgba(255, 106, 54, 0.35)' }}>
            <Sprite spriteKey={amb.spriteKey} filter={amb.spriteFilter} size={42} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 900, color: '#ffcb7a', fontSize: 14, letterSpacing: '0.02em' }}>
                  {amb.title}
                </span>
                <span className="badge badge-lethal tabular" style={{ fontSize: 11 }}>{formatDuration(ambRemainingMs)}</span>
                <span className="badge badge-safe" style={{ fontSize: 10.5 }}>Non-Lethal · Returns to Combat</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-main)', marginTop: 2 }}>
                {amb.description}
              </div>
              <div className="bar-track" style={{ height: 4, marginTop: 5 }}>
                <div
                  className="bar-fill"
                  style={{
                    width: `${ambPct}%`,
                    background: 'linear-gradient(90deg, #ff475c, #ffb84d)',
                    transition: 'width 0.45s linear',
                  }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexShrink: 0, alignItems: 'center', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-gold" onClick={engagePendingAmbush}>
                <Swords size={13} /> Engage Now!
              </button>
              <button
                type="button"
                className={`btn btn-sm ${autoEngageAmbush ? 'btn-emerald' : ''}`}
                onClick={() => updateSettings({ autoEngageAmbush: !autoEngageAmbush })}
                title="Automatically engage future wandering ambushes without pausing combat."
              >
                Auto: {autoEngageAmbush ? 'ON' : 'OFF'}
              </button>
              <button type="button" className="btn btn-sm" onClick={dismissPendingAmbush} title="Dismiss ambush" aria-label="Dismiss ambush">
                <X size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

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
