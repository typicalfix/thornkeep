import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollText, Search, Trash2 } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useGameStore } from '../engine/gameStore';
import type { AdventureLogEntry } from '../types/game';
import { Sprite } from './Sprite';

type LogFilter = 'all' | AdventureLogEntry['category'];

const FILTER_LABELS: Array<{ id: LogFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'drop', label: 'Drops' },
  { id: 'event', label: 'Events' },
  { id: 'combat', label: 'Combat' },
  { id: 'skilling', label: 'Skilling' },
];

export const AdventureLogView: React.FC = () => {
  const { state, clearAdventureLog, updateSettings } = useGameStore(
    useShallow((s) => ({
      state: s.state,
      clearAdventureLog: s.clearAdventureLog,
      updateSettings: s.updateSettings,
    })),
  );
  const [filter, setFilter] = useState<LogFilter>('all');
  const [query, setQuery] = useState('');
  const [followBottom, setFollowBottom] = useState(true);
  const feedRef = useRef<HTMLDivElement>(null);

  const log = state.adventureLog ?? [];
  const enabled = state.settings.enableAdventureLog !== false;

  // Continuous chronological feed (oldest -> newest, auto-scrolling to live bottom)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return log.filter((e) => {
      if (filter !== 'all' && e.category !== filter) return false;
      if (q && !`${e.title} ${e.body ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [log, filter, query]);

  const latestFilteredId = filtered.length > 0 ? filtered[filtered.length - 1].id : -1;
  useEffect(() => {
    if (followBottom && feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [latestFilteredId, followBottom]);

  return (
    <div>
      <div className="page-header" style={{ flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(212,168,79,0.14)', border: '1px solid var(--border-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <ScrollText size={24} color="var(--gold-bright)" />
          </div>
          <div>
            <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              Adventure Feed
              <span className={`badge ${enabled ? 'badge-safe' : 'badge-risky'}`} style={{ fontSize: 12 }}>
                {enabled ? '● LIVE' : 'PAUSED'}
              </span>
            </h1>
            <p className="page-subtitle">
              Continuous chronological chronicle of drops, shiny finds, combat surges, bosses, quests, and events.
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${followBottom ? 'btn-gold' : ''}`}
            onClick={() => setFollowBottom((v) => !v)}
          >
            Auto-Scroll: {followBottom ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${enabled ? 'btn-emerald' : ''}`}
            onClick={() => updateSettings({ enableAdventureLog: !enabled })}
          >
            Logging: {enabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-crimson"
            disabled={log.length === 0}
            onClick={clearAdventureLog}
          >
            <Trash2 size={13} /> Clear
          </button>
        </div>
      </div>

      <div className="panel" style={{ padding: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {FILTER_LABELS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`btn btn-sm ${filter === f.id ? 'btn-gold' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
            <span className="tabular" style={{ fontSize: 13, color: 'var(--text-muted)', alignSelf: 'center', marginLeft: 6 }}>
              {filtered.length} entries
            </span>
          </div>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 9, top: 8, color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Filter feed..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ padding: '6px 10px 6px 30px', borderRadius: 6, border: '1px solid var(--border-subtle)', background: 'var(--bg-deep)', fontSize: 13, width: 190 }}
            />
          </div>
        </div>

        <div ref={feedRef} className="adv-feed">
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-dim)', padding: 48, fontSize: 13 }}>
              Awaiting chronicle events… Venture into battle, craft gear, or claim a random encounter.
            </div>
          ) : (
            filtered.map((entry) => (
              <div key={entry.id} className={`adv-feed-row tone-${entry.tone ?? 'gold'}`}>
                <span className="adv-feed-time tabular">
                  [{new Date(entry.atMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}]
                </span>
                <Sprite spriteKey={entry.spriteKey ?? 'app_icon'} size={18} />
                <span className={`adv-feed-tag tag-${entry.category}`}>{entry.category.toUpperCase()}</span>
                <span className="adv-feed-text">
                  <strong>{entry.title}</strong>
                  {entry.body && <span className="adv-feed-body"> — {entry.body}</span>}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
