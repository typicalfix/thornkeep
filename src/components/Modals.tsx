import React, { useEffect, useRef, useState } from 'react';
import { Award, ChevronDown, ChevronRight, Compass, Copy, Download, ExternalLink, FolderOpen, Heart, HelpCircle, Keyboard, KeyRound, Music, Search, ShieldCheck, SkipForward, Sparkles, User, UserCog, Volume2, X } from 'lucide-react';
import { JEWELS_BY_ID } from '../data/socketJewels';
import { BATTLEFIELD_AURAS, getUnlockedBattlefieldAuras, isBattlefieldAuraUnlocked } from '../data/battlefieldAuras';
import { CHANGELOG_RELEASES, hasUnseenChangelog, LATEST_CHANGELOG, type ChangelogRelease } from '../data/changelog';
import { CREATOR_INFO, GITHUB_REPO_URL, SPECIAL_THANKS, SPECIAL_THANKS_NOTE, TECH_CREDITS } from '../data/credits';
import { EARLY_GAME_STEPS } from '../data/guideSteps';
import { getGameModeBadge } from '../data/gameModes';
import {
  BADGE_CATEGORIES,
  getNextSkillMilestoneProgress,
  getPinnedBadges,
  getPinnedBadgesFromIds,
  getUnlockedPublicBadges,
  getVisibleBadges,
  isBadgeUnlocked,
  PORTRAIT_FRAMES_BY_ID,
  PUBLIC_HERO_BADGES,
  type BadgeCategory,
} from '../data/badges';
import {
  getEquippedTitle,
  getUnlockedPublicTitles,
  getUnlockedTitleMilestones,
  getVisibleHeroTitles,
  HERO_TITLES_BY_ID,
  isTitleUnlocked,
  PUBLIC_HERO_TITLES,
  TITLE_CATEGORIES,
  TITLE_COLLECTION_MILESTONES,
  type TitleCategory,
} from '../data/titles';
import { ITEMS } from '../data/items';
import { SKILLS } from '../data/skills';
import { THEMES } from '../data/themes';
import { APP_VERSION } from '../data/version';
import { formatDuration, formatNumber } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { useComposedHero } from '../engine/heroCompositor';
import { exportSaveString, MAX_SAVE_SLOTS } from '../engine/saveManager';
import { MUSIC_TRACKS, NOTIFICATION_SOUND_PACKS, soundEngine } from '../engine/soundEngine';
import { computeEffectiveUiScale, readUnzoomedViewportSize } from '../engine/uiScale';
import { findEnemyDropSources } from '../engine/itemHelpers';
import type { CelebrationPopupsMode, CharacterAppearance, EggHatchRevealItem, MusicPlayMode, MusicTrackId, NotificationSoundPack, RaceId, WinterSnowMode } from '../types/game';
import { Sprite } from './Sprite';
import { Tooltip } from './Tooltip';

const ComposedSlotPortrait: React.FC<{ appearance: CharacterAppearance; raceId?: RaceId | null }> = ({ appearance, raceId }) => {
  const { portraitSrc } = useComposedHero(appearance, 'melee', 'melee', undefined, raceId);
  return (
    <img
      src={portraitSrc}
      alt="Hero portrait"
      width={44}
      height={44}
      style={{
        width: 44,
        height: 44,
        borderRadius: 8,
        objectFit: 'cover',
        border: '1px solid var(--border-gold)',
        background: '#111622',
        flexShrink: 0,
      }}
    />
  );
};

const SaveSlotPortrait: React.FC<{ appearance?: CharacterAppearance | null; exists: boolean; raceId?: RaceId | null }> = ({ appearance, exists, raceId }) => {
  if (!exists || !appearance) {
    return (
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 8,
          background: 'rgba(255,255,255,0.04)',
          border: '1px dashed var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-muted)',
          flexShrink: 0,
        }}
      >
        <User size={18} />
      </div>
    );
  }
  return <ComposedSlotPortrait appearance={appearance} raceId={raceId} />;
};

function DialogShell({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="thornkeep-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {children}
    </dialog>
  );
}

function renderInlineMarkdown(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let k = 0;
  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const tok = match[0];
    if (tok.startsWith('**') && tok.endsWith('**')) {
      parts.push(<strong key={k++} style={{ color: 'var(--text-main)' }}>{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith('`') && tok.endsWith('`')) {
      parts.push(
        <code
          key={k++}
          style={{
            fontSize: '0.92em',
            padding: '0 4px',
            borderRadius: 4,
            background: 'rgba(255,255,255,0.08)',
            color: 'var(--gold-bright)',
          }}
        >
          {tok.slice(1, -1)}
        </code>,
      );
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      parts.push(<em key={k++}>{tok.slice(1, -1)}</em>);
    } else {
      parts.push(tok);
    }
    lastIndex = match.index + tok.length;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

const SECTION_ACCENT: Record<string, string> = {
  Highlights: '#f2cc76',
  Balance: '#68d5ff',
  'Balance & Economy': '#68d5ff',
  'UI & QoL': '#5ce09d',
  'UI, Polish & Fixes': '#5ce09d',
  Fixes: '#ff9d8a',
};

const ChangelogReleaseCard: React.FC<{
  release: ChangelogRelease;
  defaultExpanded?: boolean;
  compact?: boolean;
}> = ({ release, defaultExpanded = false, compact = false }) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div
      style={{
        border: '1px solid var(--border-subtle)',
        borderRadius: 8,
        background: 'rgba(0,0,0,0.22)',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: compact ? '7px 10px' : '9px 12px',
          background: expanded ? 'rgba(212,168,79,0.1)' : 'transparent',
          border: 'none',
          color: 'var(--text-main)',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {expanded ? <ChevronDown size={14} color="var(--gold-bright)" /> : <ChevronRight size={14} color="var(--text-muted)" />}
          <strong style={{ color: 'var(--gold-bright)', fontSize: compact ? 12.5 : 13.5 }}>v{release.version}</strong>
          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{release.date}</span>
        </span>
        {release.summaryLead && !expanded && (
          <span style={{ fontSize: 11, color: 'var(--text-dim)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '52%' }}>
            {release.summaryLead}
          </span>
        )}
      </button>
      {expanded && (
        <div style={{ padding: compact ? '6px 12px 10px' : '10px 14px 12px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(release.summaryLead || release.summaryText) && (
            <div style={{ fontSize: 12, color: 'var(--text-dim)', lineHeight: 1.45, borderLeft: '2px solid rgba(212,168,79,0.5)', paddingLeft: 9 }}>
              {release.summaryLead && <strong style={{ color: 'var(--gold-bright)' }}>{release.summaryLead}: </strong>}
              {release.summaryText && renderInlineMarkdown(release.summaryText)}
            </div>
          )}
          {release.sections.map((sec) => {
            const accent = SECTION_ACCENT[sec.title] ?? '#c4a4fa';
            return (
              <div key={sec.title}>
                <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: accent, marginBottom: 4 }}>
                  {sec.title}
                </div>
                <ul style={{ margin: 0, paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {sec.items.map((item, idx) => (
                    <li key={idx} style={{ fontSize: compact ? 11.5 : 12.2, color: 'var(--text-dim)', lineHeight: 1.42 }}>
                      {item.lead && <strong style={{ color: 'var(--text-main)' }}>{item.lead}: </strong>}
                      {renderInlineMarkdown(item.text)}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const ChangelogDialog: React.FC = React.memo(() => {
  const showChangelogModal = useGameStore((s) => s.showChangelogModal);
  const setShowChangelogModal = useGameStore((s) => s.setShowChangelogModal);

  return (
    <DialogShell open={showChangelogModal} onClose={() => setShowChangelogModal(false)}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Sparkles size={18} color="var(--gold-bright)" />
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
              What&apos;s New in Thornkeep
            </h2>
            <span className="badge badge-gold tabular" style={{ fontSize: 11 }}>v{APP_VERSION}</span>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => setShowChangelogModal(false)}><X size={14} /></button>
        </div>

        <div style={{ maxHeight: '68vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4, marginBottom: 14 }}>
          {CHANGELOG_RELEASES.length > 0 ? (
            <>
              <ChangelogReleaseCard key={CHANGELOG_RELEASES[0].version} release={CHANGELOG_RELEASES[0]} defaultExpanded />
              {CHANGELOG_RELEASES.length > 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4, flexShrink: 0 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--text-muted)' }}>
                    Previous Releases
                  </div>
                  {CHANGELOG_RELEASES.slice(1, 6).map((rel) => (
                    <ChangelogReleaseCard key={rel.version} release={rel} defaultExpanded={false} compact />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>No patch notes found.</div>
          )}
        </div>

        <button type="button" className="btn btn-gold" style={{ width: '100%' }} onClick={() => setShowChangelogModal(false)}>
          Got It
        </button>
      </div>
    </DialogShell>
  );
});

const OfflineReportDialog: React.FC = React.memo(() => {
  const offlineReport = useGameStore((s) => s.offlineReport);
  const dismissOfflineReport = useGameStore((s) => s.dismissOfflineReport);
  const setShowChangelogModal = useGameStore((s) => s.setShowChangelogModal);
  const unseenChangelog = useGameStore((s) => hasUnseenChangelog(s.state, APP_VERSION));
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);

  useEffect(() => {
    if (offlineReport) {
      setWhatsNewOpen(unseenChangelog);
    }
  }, [offlineReport, unseenChangelog]);

  return (
    <DialogShell open={Boolean(offlineReport)} onClose={dismissOfflineReport}>
      {offlineReport && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
                Welcome Back to Thornkeep
              </h2>
              <button type="button" className="btn btn-sm" onClick={dismissOfflineReport}><X size={14} /></button>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--text-dim)', margin: '6px 0 8px' }}>
              Away for <strong>{formatDuration(offlineReport.elapsedMs)}</strong> (simulated {formatDuration(offlineReport.cappedMs)}) · {offlineReport.activityLabel}
            </p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              <span className="badge badge-gold tabular" style={{ fontSize: 11.5 }}>
                Offline Pace: {Math.round((offlineReport.offlineEfficiency ?? 0.8) * 100)}%
                {(offlineReport.offlineEfficiency ?? 0.8) < 0.999 ? ' · Upgradeable to 100% in Shop' : ' (Max)'}
              </span>
              <span className="badge badge-safe" style={{ fontSize: 11.5 }}>
                Farming, Eggs &amp; Expeditions: 100% real-time
              </span>
            </div>
            {offlineReport.died && (
              <div className="badge badge-lethal" style={{ marginBottom: 10 }}>You were knocked out while away &amp; retreated safely.</div>
            )}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
              {offlineReport.goldGained > 0 && <span className="badge badge-gold tabular">+{formatNumber(offlineReport.goldGained)} Gold</span>}
              {offlineReport.kills > 0 && <span className="badge badge-lethal tabular">{offlineReport.kills} Kills</span>}
              {offlineReport.farmHarvests > 0 && <span className="badge badge-safe tabular">{offlineReport.farmHarvests} Harvests</span>}
              {(offlineReport.eggsReady ?? 0) > 0 && (
                <span className="badge badge-violet tabular">🥚 {offlineReport.eggsReady} Egg{offlineReport.eggsReady === 1 ? '' : 's'} Ready</span>
              )}
              {offlineReport.floorsCleared > 0 && <span className="badge badge-violet tabular">+{offlineReport.floorsCleared} Dungeon Floors</span>}
              {offlineReport.sovereignSealsGained > 0 && (
                <span className="badge badge-gold tabular">👑 +{offlineReport.sovereignSealsGained} Sovereign Seals</span>
              )}
              {offlineReport.autoSoldCount > 0 && (
                <span className="badge badge-gold tabular">
                  Auto-Sold {offlineReport.autoSoldCount} (+{formatNumber(offlineReport.autoSoldGold)}g)
                </span>
              )}
              {offlineReport.autoSalvagedCount > 0 && (
                <span className="badge badge-safe tabular">Auto-Salvaged {offlineReport.autoSalvagedCount}</span>
              )}
            </div>
            {offlineReport.rareHighlights && offlineReport.rareHighlights.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#ff9de8', marginBottom: 4 }}>RARE HIGHLIGHTS</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {offlineReport.rareHighlights.map((id) => {
                    const it = ITEMS[id];
                    if (!it) return null;
                    return (
                      <span
                        key={id}
                        className={`status-chip ${it.isPinnacle ? 'badge-pinnacle' : ''}`}
                        style={{ fontSize: 12.5, borderColor: it.isPinnacle ? '#ff9de8' : it.isEternal ? '#7cf6ff' : 'var(--border-gold)' }}
                      >
                        <Sprite spriteKey={it.spriteKey} filter={it.spriteFilter} size={16} />
                        {it.isPinnacle ? '❖ ' : it.isEternal ? '∞ ' : it.isShiny ? '✨ ' : '★ '}
                        {it.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
            {Object.keys(offlineReport.xpBySkill).length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold)', marginBottom: 4 }}>XP GAINED</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {Object.entries(offlineReport.xpBySkill).map(([sid, xp]) => (
                    <span key={sid} className="status-chip tabular" style={{ fontSize: 13 }}>
                      <Sprite spriteKey={`skill_${sid}`} size={16} /> +{formatNumber(xp ?? 0)} {SKILLS[sid as keyof typeof SKILLS]?.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {Object.keys(offlineReport.itemsGained).length > 0 && (
              <div style={{ maxHeight: 160, overflowY: 'auto', marginBottom: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--emerald)', marginBottom: 4 }}>LOOT & RESOURCES</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {Object.entries(offlineReport.itemsGained).slice(0, 24).map(([id, qty]) => {
                    const it = ITEMS[id];
                    return (
                      <span key={id} className="status-chip tabular" style={{ fontSize: 13 }}>
                        <Sprite spriteKey={it?.spriteKey ?? 'item_ore'} filter={it?.spriteFilter} size={16} />
                        {it?.name} ×{formatNumber(qty)}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
            {LATEST_CHANGELOG && (
              <div
                style={{
                  marginBottom: 14,
                  border: `1px solid ${unseenChangelog ? 'rgba(242, 204, 118, 0.55)' : 'var(--border-subtle)'}`,
                  borderRadius: 8,
                  background: 'rgba(0,0,0,0.2)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '7px 10px',
                    background: unseenChangelog ? 'rgba(212, 168, 79, 0.12)' : 'transparent',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setWhatsNewOpen((v) => !v)}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      color: 'var(--gold-bright)',
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    {whatsNewOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    <Sparkles size={13} />
                    <span>What&apos;s New in v{LATEST_CHANGELOG.version}</span>
                    {unseenChangelog && (
                      <span className="badge badge-gold" style={{ fontSize: 9.5, padding: '1px 6px' }}>NEW</span>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ fontSize: 11, padding: '2px 8px', flexShrink: 0 }}
                    onClick={() => {
                      dismissOfflineReport();
                      setShowChangelogModal(true);
                    }}
                  >
                    Full Patch History →
                  </button>
                </div>
                {whatsNewOpen && (
                  <div style={{ maxHeight: 280, overflowY: 'auto', padding: '0 10px 10px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(LATEST_CHANGELOG.summaryLead || LATEST_CHANGELOG.summaryText) && (
                      <div style={{ flexShrink: 0, fontSize: 11.5, color: 'var(--text-dim)', lineHeight: 1.4, borderLeft: '2px solid rgba(212,168,79,0.5)', paddingLeft: 8 }}>
                        {LATEST_CHANGELOG.summaryLead && <strong style={{ color: 'var(--gold-bright)' }}>{LATEST_CHANGELOG.summaryLead}: </strong>}
                        {LATEST_CHANGELOG.summaryText && renderInlineMarkdown(LATEST_CHANGELOG.summaryText)}
                      </div>
                    )}
                    {LATEST_CHANGELOG.sections.map((sec) => {
                      const accent = SECTION_ACCENT[sec.title] ?? '#c4a4fa';
                      return (
                        <div key={sec.title} style={{ flexShrink: 0 }}>
                          <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.6, color: accent, marginBottom: 3 }}>
                            {sec.title}
                          </div>
                          <ul style={{ margin: 0, paddingLeft: 15, display: 'flex', flexDirection: 'column', gap: 3 }}>
                            {sec.items.map((item, idx) => (
                              <li key={idx} style={{ fontSize: 11.5, color: 'var(--text-dim)', lineHeight: 1.38 }}>
                                {item.lead && <strong style={{ color: 'var(--text-main)' }}>{item.lead}: </strong>}
                                {renderInlineMarkdown(item.text)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            <button type="button" className="btn btn-gold" style={{ width: '100%' }} onClick={dismissOfflineReport}>
              Continue Adventure
            </button>
          </div>
      )}
    </DialogShell>
  );
});

const ChestResultDialog: React.FC = React.memo(() => {
  const chestResult = useGameStore((s) => s.chestResult);
  const dismissChestResult = useGameStore((s) => s.dismissChestResult);

  return (
    <DialogShell open={Boolean(chestResult)} onClose={dismissChestResult}>
      {chestResult && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
                  {chestResult.titleOverride ?? `Opened ${chestResult.opened}× ${ITEMS[chestResult.chestId]?.name}`}
                </h2>
                {chestResult.subtitleOverride && (
                  <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>
                    {chestResult.subtitleOverride}
                  </div>
                )}
              </div>
              <button type="button" className="btn btn-sm" onClick={dismissChestResult}><X size={14} /></button>
            </div>
            <div style={{ margin: '12px 0', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--gold-bright)', fontWeight: 700, flexWrap: 'wrap' }}>
              <Sprite spriteKey="item_gold" size={24} /> +{formatNumber(chestResult.gold)} Gold
              {chestResult.bonuses?.ancientRelicJackpot && (
                <span className="badge badge-violet" style={{ fontSize: 11.5 }}>
                  🏺 ANCIENT RELIC JACKPOT! (2× Gold · Guaranteed Jewel · Tome XP)
                </span>
              )}
              {(chestResult.bonuses?.jackpotCount ?? 0) > 0 && (
                <span className="badge badge-gold" style={{ fontSize: 11.5 }}>
                  ★ JACKPOT ×{chestResult.bonuses!.jackpotCount}! (2× Gold · +{chestResult.bonuses!.surgeChargeGained}% Surge)
                </span>
              )}
            </div>
            {(() => {
              const b = chestResult.bonuses;
              if (!b) return null;
              const jewelEntries = Object.entries(b.jewelsFound).filter(([, q]) => q > 0);
              const mapEntries = Object.entries(b.mapsFound).filter(([, q]) => q > 0);
              const hasAny =
                b.jackpotCount > 0 ||
                Boolean(b.ancientRelicJackpot) ||
                (b.bountyMarksGained ?? 0) > 0 ||
                Boolean(b.chainedMapId) ||
                b.surgeChargeGained > 0 ||
                jewelEntries.length > 0 ||
                mapEntries.length > 0 ||
                b.emberbornLures > 0 ||
                b.awakenedCharges > 0 ||
                b.sovereignSeals > 0 ||
                b.insightTomeXp > 0;
              if (!hasAny) return null;
              return (
                <div
                  className="panel"
                  style={{
                    marginBottom: 12,
                    padding: '9px 12px',
                    borderColor: 'rgba(242, 204, 118, 0.72)',
                    background: 'linear-gradient(135deg, rgba(212,168,79,0.14), rgba(149,100,237,0.12))',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.6, color: 'var(--gold-bright)' }}>
                    ★ Chase &amp; Jackpot Highlights
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {(b.bountyMarksGained ?? 0) > 0 && (
                      <span className="status-chip" style={{ fontSize: 12, borderColor: '#f0826b', color: '#ffb3a6' }}>
                        🎯 +{formatNumber(b.bountyMarksGained!)} Bounty Marks
                      </span>
                    )}
                    {b.surgeChargeGained > 0 && b.jackpotCount === 0 && (
                      <span className="status-chip" style={{ fontSize: 12, borderColor: '#f2cc76', color: '#ffe484' }}>
                        ⚡ +{b.surgeChargeGained}% Ember Surge
                      </span>
                    )}
                    {b.chainedMapId && (
                      <span className="status-chip" style={{ fontSize: 12, borderColor: '#7cf6ff', color: '#b8fbff' }}>
                        🗺 MAP CHAIN! Found {ITEMS[b.chainedMapId]?.name ?? b.chainedMapId}
                      </span>
                    )}
                    {jewelEntries.map(([jid, q]) => {
                      const j = JEWELS_BY_ID[jid];
                      return (
                        <span
                          key={jid}
                          className="status-chip"
                          style={{ fontSize: 12, borderColor: j?.color ?? '#6ef0b4', color: j?.color ?? '#6ef0b4' }}
                        >
                          💎 {j?.name ?? jid} ×{q} (Jewel Pouch)
                        </span>
                      );
                    })}
                    {mapEntries.map(([mid, q]) => (
                      <span key={mid} className="status-chip" style={{ fontSize: 12, borderColor: '#f2cc76', color: '#ffe484' }}>
                        🗺 {ITEMS[mid]?.name ?? mid} ×{q}
                      </span>
                    ))}
                    {b.emberbornLures > 0 && (
                      <span className="status-chip" style={{ fontSize: 12, borderColor: '#ffe484', color: '#ffe484' }}>
                        ✦ +{b.emberbornLures} Emberborn Lure
                      </span>
                    )}
                    {b.awakenedCharges > 0 && (
                      <span className="status-chip" style={{ fontSize: 12, borderColor: '#ff7a4d', color: '#ffbd8c' }}>
                        🔥 +{b.awakenedCharges} Awakened Boss Charge
                      </span>
                    )}
                    {b.sovereignSeals > 0 && (
                      <span className="status-chip" style={{ fontSize: 12, borderColor: '#d89eff', color: '#e6c2ff' }}>
                        👑 +{b.sovereignSeals} Sovereign Seal
                      </span>
                    )}
                    {b.insightTomeXp > 0 && b.insightTomeSkillId && (
                      <span className="status-chip" style={{ fontSize: 12, borderColor: '#5ce09d', color: '#a7f3d0' }}>
                        📖 Tome of Insight: +{formatNumber(b.insightTomeXp)} {SKILLS[b.insightTomeSkillId]?.name} XP
                      </span>
                    )}
                  </div>
                </div>
              );
            })()}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {Object.entries(chestResult.items).map(([id, qty]) => {
                const it = ITEMS[id];
                return (
                  <div key={id} className={`card rarity-${it?.rarity ?? 'common'}`} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px' }}>
                    <Sprite spriteKey={it?.spriteKey ?? 'item_ore'} filter={it?.spriteFilter} size={24} />
                    <span style={{ fontSize: 13 }}><strong>{it?.name}</strong> ×{formatNumber(qty)}</span>
                  </div>
                );
              })}
            </div>
            <button type="button" className="btn btn-gold" style={{ width: '100%' }} onClick={dismissChestResult}>
              Claim Loot
            </button>
          </div>
      )}
    </DialogShell>
  );
});

const SaveSettingsDialogContent: React.FC = () => {
  const state = useGameStore((s) => s.state);
  const setShowSaveModal = useGameStore((s) => s.setShowSaveModal);
  const setShowCharacterEditor = useGameStore((s) => s.setShowCharacterEditor);
  const setShowCreditsModal = useGameStore((s) => s.setShowCreditsModal);
  const saveNow = useGameStore((s) => s.saveNow);
  const saveSlots = useGameStore((s) => s.saveSlots);
  const switchSaveSlot = useGameStore((s) => s.switchSaveSlot);
  const duplicateSaveSlot = useGameStore((s) => s.duplicateSaveSlot);
  const convertSaveToTurbo = useGameStore((s) => s.convertSaveToTurbo);
  const resetSlot = useGameStore((s) => s.resetSlot);
  const importSave = useGameStore((s) => s.importSave);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const toggleAutoEat = useGameStore((s) => s.toggleAutoEat);
  const toggleAutoSlayer = useGameStore((s) => s.toggleAutoSlayer);
  const toggleAutoReplant = useGameStore((s) => s.toggleAutoReplant);
  const toggleAutoOpenChests = useGameStore((s) => s.toggleAutoOpenChests);
  const toggleAutoBuryBones = useGameStore((s) => s.toggleAutoBuryBones);
  const toggleAutoBankSkilling = useGameStore((s) => s.toggleAutoBankSkilling);
  const toggleAutoEquipPet = useGameStore((s) => s.toggleAutoEquipPet);
  const toggleAutoFaction = useGameStore((s) => s.toggleAutoFaction);
  const [importText, setImportText] = useState('');
  const [copied, setCopied] = useState(false);
  const [viewport, setViewport] = useState(() => readUnzoomedViewportSize());
  useEffect(() => {
    const onResize = () => setViewport(readUnzoomedViewportSize());
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const updateStatus = useGameStore((s) => s.updateStatus);
  const downloadProgress = useGameStore((s) => s.updateDownloadProgress);
  const handleCheckUpdates = useGameStore((s) => s.checkForUpdates);
  const handleDownloadAndApplyUpdate = useGameStore((s) => s.downloadAndApplyUpdate);

  return (
    <DialogShell open onClose={() => setShowSaveModal(false)}>
      <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
              Saves & Desktop Settings
            </h2>
            <button type="button" className="btn btn-sm" onClick={() => setShowSaveModal(false)}><X size={14} /></button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14, maxHeight: '46vh', overflowY: 'auto', paddingRight: 2 }}>
            {(() => {
              const slotNumbers = Array.from({ length: MAX_SAVE_SLOTS }, (_, i) => i + 1);
              const firstEmptySlot = slotNumbers.find((n) => !saveSlots.find((s) => s.slot === n)?.exists);
              return slotNumbers.map((slot) => {
                const info = saveSlots.find((s) => s.slot === slot);
                const isCurrent = state.saveSlot === slot;
                const portraitAppearance = isCurrent
                  ? state.characterAppearance
                  : ((info?.characterAppearance as CharacterAppearance | null | undefined) ?? null);
                const gm = isCurrent ? state.gameMode : info?.gameMode;
                const fallen = isCurrent ? state.hardcoreFallen : info?.hardcoreFallen;
                const tId = isCurrent ? state.activeTitleId : info?.activeTitleId;
                const tLabel = tId && HERO_TITLES_BY_ID[tId] ? HERO_TITLES_BY_ID[tId].label : null;
                const slotBadges = info?.exists
                  ? isCurrent
                    ? getPinnedBadges(state)
                    : getPinnedBadgesFromIds(info.pinnedBadgeIds)
                  : [];
                const openMs = isCurrent ? (state.activeOpenPlaytimeMs ?? 0) : (info?.activeOpenPlaytimeMs ?? 0);
                const totalMs = Math.max(
                  openMs,
                  isCurrent ? (state.totalPlaytimeMs ?? 0) : (info?.totalPlaytimeMs ?? 0),
                );
                const slotExists = Boolean(info?.exists || isCurrent);
                const dispName = isCurrent ? state.characterName : (info?.characterName ?? '');
                const dispTotalLv = isCurrent ? state.metaTotalLevel : (info?.totalLevel ?? 0);
                const dispCombatLv = isCurrent ? state.metaCombatLevel : (info?.combatLevel ?? '—');
                const dispRebirth = isCurrent ? state.rebirthCount : (info?.rebirthCount ?? 0);
                const dispGold = isCurrent ? state.gold : (info?.gold ?? 0);
                const slotTooltipLines = slotExists
                  ? [
                      `${dispName}${tLabel ? ` «${tLabel}»` : ''}`,
                      `Total Lv ${dispTotalLv} · Combat Lv ${dispCombatLv} · Rebirth R${dispRebirth}`,
                      `Gold: ${formatNumber(dispGold)}g`,
                      ...(slotBadges.length > 0
                        ? [`Badges: ${slotBadges.map((b) => `${b.icon} ${b.label}`).join(' · ')}`]
                        : []),
                      `Active Open Playtime: ${formatDuration(openMs)}`,
                      `Total Playtime: ${formatDuration(totalMs)}`,
                      ...(info?.updatedAt ? [`Last Saved: ${new Date(info.updatedAt).toLocaleString()}`] : []),
                    ]
                  : [];
                return (
                  <div key={slot} className={`card ${isCurrent ? 'active-card' : ''}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    {slotExists ? (
                      <Tooltip
                        title={`Slot ${slot}${isCurrent ? ' (Active)' : ''} — ${dispName}`}
                        subtitle={tLabel ? `«${tLabel}»` : undefined}
                        lines={slotTooltipLines}
                        triggerStyle={{ flex: 1, minWidth: 0, display: 'flex' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1, cursor: 'help' }}>
                          <SaveSlotPortrait appearance={portraitAppearance} exists raceId={isCurrent ? state.raceId : info?.raceId} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span>Slot {slot} {isCurrent ? '(Active)' : ''} · {dispName}</span>
                              {((gm && gm !== 'standard') || fallen) && (() => {
                                const mb = getGameModeBadge(gm, fallen);
                                return (
                                  <span
                                    className="badge"
                                    style={{ fontSize: 10, padding: '0 5px', color: mb.color, borderColor: mb.border, background: mb.bg }}
                                  >
                                    {mb.icon} {mb.shortLabel}
                                  </span>
                                );
                              })()}
                            </div>
                            <div style={{ fontSize: 12.5, color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                              <span className="tabular">
                                Total Lv {dispTotalLv} · R{dispRebirth} · {formatNumber(dispGold)}g
                              </span>
                              {state.settings.showTooltips !== false && (
                                <span
                                  style={{
                                    fontSize: 10.5,
                                    color: '#9fc5e8',
                                    border: '1px solid rgba(159,197,232,0.4)',
                                    borderRadius: 999,
                                    padding: '0 6px',
                                  }}
                                >
                                  ⓘ Details
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </Tooltip>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <SaveSlotPortrait appearance={portraitAppearance} exists={Boolean(isCurrent)} raceId={isCurrent ? state.raceId : info?.raceId} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700 }}>Slot {slot} {isCurrent ? '(Active)' : ''}</div>
                          <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>Empty Slot</div>
                        </div>
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                      {info?.exists && firstEmptySlot && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          title={`Duplicate Slot ${slot} into empty Slot ${firstEmptySlot}`}
                          onClick={() => void duplicateSaveSlot(slot, firstEmptySlot)}
                        >
                          <Copy size={12} /> Clone → #{firstEmptySlot}
                        </button>
                      )}
                      {info?.exists && (isCurrent ? state.gameMode : info.gameMode) !== 'turbo' && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{
                            borderColor: 'rgba(106,210,245,0.55)',
                            color: '#6ad2f5',
                            background: 'rgba(106,210,245,0.1)',
                          }}
                          title="Convert this save permanently to Blaze Mode (2× XP, 1.5× speed, +50% Drop & Pet chance)"
                          onClick={() => {
                            if (window.confirm(`Convert Save Slot ${slot} to Blaze Mode?\n\nThis grants 2× XP, 1.5× speed, and +50% Drop/Pet chance (and clears Hardcore status).`)) {
                              void convertSaveToTurbo(slot);
                            }
                          }}
                        >
                          ⚡ Blaze
                        </button>
                      )}
                      {!isCurrent && (
                        <button type="button" className="btn btn-sm btn-gold" onClick={() => void switchSaveSlot(slot)}>
                          {info?.exists ? 'Load' : 'Create'}
                        </button>
                      )}
                      {info?.exists && (
                        <button
                          type="button"
                          className="btn btn-sm btn-crimson"
                          onClick={() => {
                            if (window.confirm(`Permanently delete Slot ${slot}?`)) void resetSlot(slot);
                          }}
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>

          <div className="panel" style={{ padding: 12, marginBottom: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold-bright)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Music size={14} /> Music Tracks &amp; Notification Sounds
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
              {([
                ['auto_cycle', 'Auto-Cycle (3m)'],
                ['shuffle', 'Shuffle'],
                ['pinned', 'Pin Track'],
                ['auto_zone', 'Match Zone'],
              ] as Array<[MusicPlayMode, string]>).map(([modeId, label]) => (
                <button
                  key={modeId}
                  type="button"
                  className={`btn btn-sm ${(state.settings.musicPlayMode ?? 'auto_cycle') === modeId ? 'btn-gold' : ''}`}
                  onClick={() => updateSettings({ musicPlayMode: modeId })}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  const next = soundEngine.nextMusicTrack();
                  updateSettings({ musicTrackId: next, musicEnabled: true });
                }}
              >
                <SkipForward size={12} /> Next Track
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, fontSize: 12.5 }}>
                <span>Active Track</span>
                <select
                  value={state.settings.musicTrackId ?? 'hearth'}
                  onChange={(e) => updateSettings({ musicTrackId: e.target.value as MusicTrackId, musicEnabled: true })}
                >
                  {MUSIC_TRACKS.map((tr) => (
                    <option key={tr.id} value={tr.id}>{tr.name} — {tr.moodLabel}</option>
                  ))}
                </select>
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, fontSize: 12.5 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Volume2 size={13} /> Notification Sound Pack</span>
                <select
                  value={state.settings.notificationSoundPack ?? 'kalimba'}
                  onChange={(e) => {
                    const pack = e.target.value as NotificationSoundPack;
                    updateSettings({ notificationSoundPack: pack });
                    soundEngine.setNotificationSoundPack(pack);
                    soundEngine.previewNotificationSound('loot');
                  }}
                >
                  {NOTIFICATION_SOUND_PACKS.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} — {p.description}</option>
                  ))}
                </select>
              </label>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-sm" onClick={() => soundEngine.previewNotificationSound('levelup')}>
                  Test Level Up
                </button>
                <button type="button" className="btn btn-sm" onClick={() => soundEngine.previewNotificationSound('loot')}>
                  Test Loot
                </button>
                <button type="button" className="btn btn-sm" onClick={() => soundEngine.previewNotificationSound('chest')}>
                  Test Chest
                </button>
              </div>
            </div>
          </div>

          <div className="panel" style={{ padding: 12, marginBottom: 14 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold-bright)', marginBottom: 8 }}>
              Visual Theme
            </div>
            <div className="theme-picker-grid" style={{ marginBottom: 12 }}>
              {THEMES.map((t) => {
                const active = (state.settings.theme ?? 'thornkeep') === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    className={`theme-swatch-btn ${active ? 'active' : ''}`}
                    onClick={() => updateSettings({ theme: t.id })}
                    title={t.description}
                  >
                    <span className="theme-swatch-dots">
                      {t.swatches.map((hex, i) => (
                        <span key={i} style={{ background: hex }} />
                      ))}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{t.name}</span>
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12, fontSize: 12.5 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span>✨ Theme Ambient Effects (Snow, Embers, Petals…)</span>
                {state.settings.calmVisuals && (
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>(paused by Calm Visuals)</span>
                )}
              </span>
              <div style={{ display: 'inline-flex', gap: 4 }}>
                {([
                  ['auto', 'Auto (Theme)'],
                  ['on', 'Always On'],
                  ['off', 'Off'],
                ] as Array<[WinterSnowMode, string]>).map(([mode, label]) => {
                  const active = (state.settings.winterSnowMode ?? 'auto') === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                      onClick={() => updateSettings({ winterSnowMode: mode })}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold-bright)', marginBottom: 6 }}>
              {(() => {
                const autoFit = state.settings.autoFitUi !== false;
                const manual = state.settings.uiScale || 1;
                const eff = computeEffectiveUiScale(viewport.width, viewport.height, manual, autoFit);
                return autoFit
                  ? `UI Size / Scale — Effective: ${Math.round(eff * 100)}% (Auto-Fit × ${Math.round(manual * 100)}% offset)`
                  : `UI Size / Scale (${Math.round(manual * 100)}%)`;
              })()}
            </div>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, marginBottom: 8 }}>
              <span>Auto-Fit UI to Window Size (base 1440×900)</span>
              <input
                type="checkbox"
                checked={state.settings.autoFitUi !== false}
                onChange={(e) => updateSettings({ autoFitUi: e.target.checked })}
              />
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 14 }}>
              <div className="scale-preset-row">
                {[0.85, 0.9, 0.95, 1, 1.1, 1.25, 1.5, 1.75].map((s) => {
                  const active = Math.abs((state.settings.uiScale || 1) - s) < 0.01;
                  return (
                    <button
                      key={s}
                      type="button"
                      className={`scale-preset-btn tabular ${active ? 'active' : ''}`}
                      onClick={() => updateSettings({ uiScale: s })}
                    >
                      {Math.round(s * 100)}%
                    </button>
                  );
                })}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={(state.settings.uiScale || 1) <= 0.85}
                  onClick={() => {
                    const next = Math.round(Math.max(0.85, Math.min(1.8, (state.settings.uiScale || 1) - 0.05)) * 20) / 20;
                    updateSettings({ uiScale: next });
                  }}
                >
                  −5%
                </button>
                <input
                  type="range"
                  style={{ flex: 1 }}
                  min={0.85}
                  max={1.8}
                  step={0.05}
                  value={state.settings.uiScale || 1}
                  aria-label="UI scale slider"
                  onChange={(e) => updateSettings({ uiScale: Math.round(Number(e.target.value) * 20) / 20 })}
                />
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={(state.settings.uiScale || 1) >= 1.8}
                  onClick={() => {
                    const next = Math.round(Math.max(0.85, Math.min(1.8, (state.settings.uiScale || 1) + 0.05)) * 20) / 20;
                    updateSettings({ uiScale: next });
                  }}
                >
                  +5%
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Random Event Spawn Chime</span>
                <input
                  type="checkbox"
                  checked={state.settings.eventChimeEnabled !== false}
                  onChange={(e) => updateSettings({ eventChimeEnabled: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Large / High-Readability UI</span>
                <input
                  type="checkbox"
                  checked={state.settings.highReadability !== false}
                  onChange={(e) => updateSettings({ highReadability: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Compact Mode</span>
                <input
                  type="checkbox"
                  checked={Boolean(state.settings.compactMode)}
                  onChange={(e) => updateSettings({ compactMode: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Show Hover Tooltips</span>
                <input
                  type="checkbox"
                  checked={state.settings.showTooltips !== false}
                  onChange={(e) => updateSettings({ showTooltips: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Item Stat Tooltips</span>
                <select
                  className="sort-select"
                  style={{ flex: '0 0 auto', width: 175 }}
                  disabled={state.settings.showTooltips === false}
                  value={state.settings.itemTooltipMode ?? 'icon'}
                  onChange={(e) => updateSettings({ itemTooltipMode: e.target.value as 'icon' | 'tile' })}
                >
                  <option value="icon">Info Icon (ⓘ) Hover/Click</option>
                  <option value="tile">Whole Item Tile Hover</option>
                </select>
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Calm Notifications (quiet routine toasts)</span>
                <input
                  type="checkbox"
                  checked={state.settings.calmNotifications !== false}
                  onChange={(e) => updateSettings({ calmNotifications: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Rare Drop Ceremony Banners (Pinnacle, Eternal &amp; New Pets)</span>
                <input
                  type="checkbox"
                  checked={state.settings.rareDropBanners !== false}
                  onChange={(e) => updateSettings({ rareDropBanners: e.target.checked })}
                />
              </label>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span>Celebration Pop-ups (Level-Ups, Pets, Rare Gear, Bounties)</span>
                <div style={{ display: 'inline-flex', gap: 4 }}>
                  {([
                    ['all', 'All'],
                    ['rare_only', 'Rare Only'],
                    ['off', 'Off'],
                  ] as Array<[CelebrationPopupsMode, string]>).map(([mode, label]) => {
                    const active = (state.settings.celebrationPopupsMode ?? 'all') === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                        onClick={() => updateSettings({ celebrationPopupsMode: mode })}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Calm Visuals (reduce celebratory shimmer &amp; animations)</span>
                <input
                  type="checkbox"
                  checked={Boolean(state.settings.calmVisuals)}
                  onChange={(e) => updateSettings({ calmVisuals: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Show Pop-Up When Skill Stops</span>
                <input
                  type="checkbox"
                  checked={state.settings.showSkillStoppedPopup !== false}
                  onChange={(e) => updateSettings({ showSkillStoppedPopup: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Show Pop-Up When Combat Halts</span>
                <input
                  type="checkbox"
                  checked={state.settings.showCombatStoppedPopup !== false}
                  onChange={(e) => updateSettings({ showCombatStoppedPopup: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Skip egg hatching animation (instant reveal)</span>
                <input
                  type="checkbox"
                  checked={Boolean(state.settings.skipEggHatchAnimation)}
                  onChange={(e) => updateSettings({ skipEggHatchAnimation: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Show All Tabs &amp; Locked Shop Upgrades</span>
                <input
                  type="checkbox"
                  checked={Boolean(state.settings.showAllLockedContent)}
                  onChange={(e) => updateSettings({ showAllLockedContent: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Show Onboarding Guide on Overview</span>
                <input
                  type="checkbox"
                  checked={!state.settings.hideOnboardingGuide}
                  onChange={(e) => updateSettings({ hideOnboardingGuide: !e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Show Sidebar XP Progress Bars</span>
                <input
                  type="checkbox"
                  checked={state.settings.showSkillProgressBars !== false}
                  onChange={(e) => updateSettings({ showSkillProgressBars: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Toast Pop-Up Notifications</span>
                <input
                  type="checkbox"
                  checked={state.settings.enableToasts !== false}
                  onChange={(e) => updateSettings({ enableToasts: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Interactive Random Events</span>
                <input
                  type="checkbox"
                  checked={state.settings.enableRandomEvents !== false}
                  onChange={(e) => updateSettings({ enableRandomEvents: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Record Adventure Log</span>
                <input
                  type="checkbox"
                  checked={state.settings.enableAdventureLog !== false}
                  onChange={(e) => updateSettings({ enableAdventureLog: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Auto-Save Interval</span>
                <select
                  className="sort-select"
                  style={{ flex: '0 0 auto', width: 100 }}
                  value={state.settings.autoSaveIntervalSec ?? 30}
                  onChange={(e) => updateSettings({ autoSaveIntervalSec: Number(e.target.value) })}
                >
                  <option value={15}>15 sec</option>
                  <option value={30}>30 sec</option>
                  <option value={60}>60 sec</option>
                  <option value={120}>2 min</option>
                </select>
              </label>

              <div style={{ borderTop: '1px solid var(--border-muted)', marginTop: 4, paddingTop: 8, fontWeight: 700, fontSize: 13, color: 'var(--gold-bright)' }}>
                Gameplay &amp; Automation Toggles
              </div>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Auto-Heal Food (Combat, Heisting &amp; Acrobatics)</span>
                <input type="checkbox" checked={state.autoEatEnabled} onChange={toggleAutoEat} />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Auto-Accept Bounty Contracts</span>
                <input
                  type="checkbox"
                  disabled={(state.slayerUpgrades.autoSlayer ?? 0) < 1}
                  checked={state.autoSlayerEnabled}
                  onChange={toggleAutoSlayer}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Auto-Replant Farming Seeds</span>
                <input
                  type="checkbox"
                  disabled={(state.qolUpgrades.qol_auto_replant ?? 0) < 1}
                  checked={state.autoReplantEnabled}
                  onChange={toggleAutoReplant}
                />
              </label>
              {(state.rebirthCount ?? 0) >= 1 && (
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Auto-Open Chests (Skeleton Key)</span>
                  <input
                    type="checkbox"
                    disabled={(state.rebirthCount ?? 0) < 1 || (state.qolUpgrades.qol_auto_open_chests ?? 0) < 1}
                    checked={state.autoOpenChestsEnabled}
                    onChange={toggleAutoOpenChests}
                  />
                </label>
              )}
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Auto-Bury Bones (Bonekeeper&apos;s Urn)</span>
                <input
                  type="checkbox"
                  disabled={(state.qolUpgrades.qol_auto_bury ?? 0) < 1}
                  checked={state.autoBuryBonesEnabled}
                  onChange={toggleAutoBuryBones}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Auto-Bank Skilling (Courier&apos;s Satchel)</span>
                <input
                  type="checkbox"
                  disabled={(state.qolUpgrades.qol_auto_bank_skill ?? 0) < 1}
                  checked={state.autoBankSkillingEnabled}
                  onChange={toggleAutoBankSkilling}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Auto-Equip Pets (Beastcaller&apos;s Collar)</span>
                <input
                  type="checkbox"
                  disabled={(state.qolUpgrades.qol_auto_pet ?? 0) < 1}
                  checked={state.autoEquipPetEnabled}
                  onChange={toggleAutoEquipPet}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Auto-Switch Houses (Envoy&apos;s Signet)</span>
                <input
                  type="checkbox"
                  disabled={(state.qolUpgrades.qol_auto_faction ?? 0) < 1}
                  checked={state.autoFactionEnabled}
                  onChange={toggleAutoFaction}
                />
              </label>

              <div style={{ borderTop: '1px solid var(--border-muted)', marginTop: 4, paddingTop: 8, fontWeight: 700, fontSize: 13, color: 'var(--gold-bright)' }}>
                Audio &amp; System
              </div>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Ambient Fantasy Music</span>
                <input
                  type="checkbox"
                  checked={state.settings.musicEnabled}
                  onChange={(e) => updateSettings({ musicEnabled: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Music Volume ({Math.round(state.settings.musicVolume * 100)}%)</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={state.settings.musicVolume}
                  onChange={(e) => updateSettings({ musicVolume: Number(e.target.value) })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Sound Effects</span>
                <input
                  type="checkbox"
                  checked={state.settings.soundEnabled}
                  onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span>SFX Volume ({Math.round(state.settings.soundVolume * 100)}%)</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={state.settings.soundVolume}
                    onChange={(e) => updateSettings({ soundVolume: Number(e.target.value) })}
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ padding: '2px 7px', fontSize: 12 }}
                    onClick={() => soundEngine.play('loot')}
                    title="Preview pleasant kalimba chime"
                  >
                    Test
                  </button>
                </span>
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Mute Audio When Minimized / Hidden</span>
                <input
                  type="checkbox"
                  checked={Boolean(state.settings.muteWhenMinimized)}
                  onChange={(e) => updateSettings({ muteWhenMinimized: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Minimize to Windows Tray on Close</span>
                <input
                  type="checkbox"
                  checked={state.settings.minimizeToTray}
                  onChange={(e) => updateSettings({ minimizeToTray: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>OLED True Black Mode (#000 backgrounds)</span>
                <input
                  type="checkbox"
                  checked={Boolean(state.settings.oledBlack)}
                  onChange={(e) => updateSettings({ oledBlack: e.target.checked })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>3D Animated Combat Arena (WebGL)</span>
                <input
                  type="checkbox"
                  checked={(state.settings.combatArenaMode ?? '3d') === '3d'}
                  onChange={(e) => updateSettings({ combatArenaMode: e.target.checked ? '3d' : '2d' })}
                />
              </label>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Arena Weather &amp; Atmosphere Effects</span>
                <input
                  type="checkbox"
                  checked={state.settings.arenaWeatherEnabled !== false}
                  onChange={(e) => updateSettings({ arenaWeatherEnabled: e.target.checked })}
                />
              </label>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                <span style={{ fontSize: 12.5 }}>Hero Visual in Combat:</span>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {([
                    ['fighter', 'Full-Body Hero'],
                    ['portrait', 'Portrait Frame'],
                  ] as const).map(([modeKey, modeLabel]) => {
                    const active = (state.settings.combatHeroDisplay ?? 'fighter') === modeKey;
                    return (
                      <button
                        key={modeKey}
                        type="button"
                        className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                        style={{ fontSize: 11.5, padding: '3px 8px' }}
                        onClick={() => updateSettings({ combatHeroDisplay: modeKey })}
                      >
                        {modeLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                <span style={{ fontSize: 12.5 }}>Adventure Feed Categories:</span>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {([
                    ['combat', 'Combat'],
                    ['drop', 'Drops'],
                    ['skilling', 'Skilling'],
                    ['event', 'Events'],
                  ] as const).map(([cat, label]) => {
                    const hidden = state.settings.feedHiddenCategories ?? [];
                    const shown = !hidden.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        className={`btn btn-sm ${shown ? 'btn-emerald' : ''}`}
                        style={{ padding: '2px 7px', fontSize: 11.5 }}
                        onClick={() => {
                          const next = shown ? [...hidden, cat] : hidden.filter((c) => c !== cat);
                          updateSettings({ feedHiddenCategories: next });
                        }}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Native Windows Rare-Drop Notifications</span>
                <input
                  type="checkbox"
                  checked={state.settings.nativeNotifications}
                  onChange={(e) => updateSettings({ nativeNotifications: e.target.checked })}
                />
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => void handleCheckUpdates()}
              disabled={Boolean(updateStatus?.checking)}
              title="Opt-in check against GitHub Releases (game makes zero automatic network calls)"
            >
              Check for Updates (v{APP_VERSION})
            </button>
            {updateStatus?.isNewer && updateStatus.downloadUrl && updateStatus.assetName && window.thornkeepNative?.downloadAndApplyUpdate && (
              <button
                type="button"
                className="btn btn-sm btn-emerald"
                disabled={Boolean(downloadProgress?.active)}
                onClick={() => void handleDownloadAndApplyUpdate()}
              >
                <Download size={12} /> {updateStatus.canAutoReplace ? 'Download & Auto-Update' : 'Download Update'}
              </button>
            )}
            {updateStatus?.isNewer && updateStatus.url && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  if (window.thornkeepNative?.openExternal) void window.thornkeepNative.openExternal(updateStatus.url!);
                  else window.open(updateStatus.url!, '_blank', 'noopener');
                }}
              >
                <ExternalLink size={12} /> Release Page
              </button>
            )}
              <button
                type="button"
                className="btn btn-sm"
                style={{ color: '#f6d37f' }}
                onClick={() => {
                  setShowSaveModal(false);
                  setShowCreditsModal(true);
                }}
              >
                <HelpCircle size={12} /> Credits &amp; Hotkeys
              </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setShowSaveModal(false);
                setShowCharacterEditor(true);
              }}
            >
              <UserCog size={12} /> Customize Hero
            </button>
            <button
              type="button"
              className="btn btn-sm btn-gold"
              onClick={() => {
                const str = exportSaveString(state);
                void navigator.clipboard?.writeText(str);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? 'Copied Backup!' : 'Copy Save Export'}
            </button>
            {window.thornkeepNative && (
              <button type="button" className="btn btn-sm" onClick={() => void window.thornkeepNative?.openSavesFolder()}>
                <FolderOpen size={12} /> Open Saves Folder
              </button>
            )}
          </div>

          {updateStatus && (
            <div style={{ fontSize: 12, color: updateStatus.isNewer ? '#5ce09d' : 'var(--text-dim)', marginBottom: 8 }}>
              {updateStatus.message}
              {updateStatus.isNewer && updateStatus.expectedSha256 && (
                <span style={{ marginLeft: 8, color: 'var(--text-muted)' }}>
                  <ShieldCheck size={11} style={{ verticalAlign: -1 }} /> SHA-256 verified
                </span>
              )}
            </div>
          )}

          {downloadProgress && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 12, color: downloadProgress.error ? '#ff7c8a' : '#7cf6ff', marginBottom: 4 }}>
                {downloadProgress.message}
              </div>
              {!downloadProgress.error && (
                <div className="bar-track" style={{ height: 7 }}>
                  <div
                    className="bar-fill"
                    style={{
                      width: `${downloadProgress.pct}%`,
                      background: 'linear-gradient(90deg, #34c27d, #7cf6ff)',
                    }}
                  />
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="text"
              placeholder="Paste Base64 save string to import..."
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              style={{ flex: 1, padding: '5px 8px', borderRadius: 6, background: 'var(--bg-deep)', border: '1px solid var(--border-subtle)', fontSize: 13 }}
            />
            <button type="button" className="btn btn-sm btn-emerald" disabled={!importText.trim()} onClick={() => void importSave(importText)}>
              Import
            </button>
          </div>
      </div>
    </DialogShell>
  );
};

const SaveSettingsDialog: React.FC = React.memo(() => {
  const showSaveModal = useGameStore((s) => s.showSaveModal);
  if (!showSaveModal) return null;
  return <SaveSettingsDialogContent />;
});

const CreditsDialogContent: React.FC = () => {
  const setShowCreditsModal = useGameStore((s) => s.setShowCreditsModal);
  const openUrl = (url: string) => {
    if (window.thornkeepNative?.openExternal) void window.thornkeepNative.openExternal(url);
    else window.open(url, '_blank', 'noopener');
  };

  return (
    <DialogShell open onClose={() => setShowCreditsModal(false)}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <HelpCircle size={20} color="#f6d37f" /> Credits &amp; Hotkeys
          </h2>
          <button type="button" className="btn btn-sm" onClick={() => setShowCreditsModal(false)}>
            <X size={14} />
          </button>
        </div>

        <div className="panel" style={{ padding: 12, borderColor: 'var(--border-gold)' }}>
          <div style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--gold-bright)' }}>
            {CREATOR_INFO.project} · v{APP_VERSION}
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-main)', marginTop: 3 }}>
            Created by <span style={{ color: 'var(--gold-bright)' }}>{CREATOR_INFO.name}</span>
          </div>
          <p style={{ margin: '4px 0 10px', fontSize: 12.5, color: 'var(--text-dim)' }}>
            {CREATOR_INFO.tagline}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-gold"
              onClick={() => openUrl(GITHUB_REPO_URL)}
            >
              <ExternalLink size={14} /> GitHub Repository
            </button>
          </div>
        </div>

        <div className="panel" style={{ padding: 12, borderColor: 'rgba(251, 113, 133, 0.35)', background: 'linear-gradient(135deg, rgba(251, 113, 133, 0.06), rgba(246, 211, 127, 0.05))' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#fda4af', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Heart size={13} color="#fb7185" /> Special Thanks
          </div>
          <p style={{ margin: '0 0 8px', fontSize: 12, color: 'var(--text-dim)', lineHeight: 1.45 }}>
            {SPECIAL_THANKS_NOTE}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 6 }}>
            {SPECIAL_THANKS.map((entry) => (
              <div key={entry.name} className="card" style={{ padding: '7px 10px', borderColor: 'rgba(246, 211, 127, 0.28)' }}>
                <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--gold-bright)' }}>{entry.name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>{entry.role}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel" style={{ padding: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#7cf6ff', marginBottom: 6 }}>
            Built With
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 6 }}>
            {TECH_CREDITS.map((tc) => (
              <div key={tc.name} className="card" style={{ padding: '6px 9px' }}>
                <div style={{ fontWeight: 700, fontSize: 12.5 }}>{tc.name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>{tc.role}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel" style={{ padding: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold-bright)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Keyboard size={13} /> Keyboard Shortcuts
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 5, fontSize: 12, color: 'var(--text-dim)' }}>
            <div><strong style={{ color: 'var(--text-main)' }}>H</strong> — Overview</div>
            <div><strong style={{ color: 'var(--text-main)' }}>G</strong> — Gameplay Guide</div>
            <div><strong style={{ color: 'var(--text-main)' }}>L</strong> — Collection Log</div>
            <div><strong style={{ color: 'var(--text-main)' }}>C</strong> — Combat</div>
            <div><strong style={{ color: 'var(--text-main)' }}>B</strong> — Bank &amp; Loadouts</div>
            <div><strong style={{ color: 'var(--text-main)' }}>F</strong> — Forge</div>
            <div><strong style={{ color: 'var(--text-main)' }}>M</strong> — Mining</div>
            <div><strong style={{ color: 'var(--text-main)' }}>S</strong> — Forging</div>
            <div><strong style={{ color: 'var(--text-main)' }}>P</strong> — Blessings</div>
            <div><strong style={{ color: 'var(--text-main)' }}>T</strong> — Hero Titles</div>
            <div><strong style={{ color: 'var(--text-main)' }}>K</strong> — Stats &amp; Records</div>
            <div><strong style={{ color: 'var(--text-main)' }}>?</strong> — Credits &amp; Hotkeys</div>
            <div><strong style={{ color: 'var(--text-main)' }}>Esc</strong> — Close dialogs</div>
          </div>
        </div>
      </div>
    </DialogShell>
  );
};

const CreditsDialog: React.FC = React.memo(() => {
  const showCreditsModal = useGameStore((s) => s.showCreditsModal);
  if (!showCreditsModal) return null;
  return <CreditsDialogContent />;
});

const WelcomeGuideDialog: React.FC = React.memo(() => {
  const open = useGameStore((s) => s.showWelcomeGuideModal);
  const setOpen = useGameStore((s) => s.setShowWelcomeGuideModal);
  const setView = useGameStore((s) => s.setView);
  const characterName = useGameStore((s) => s.state.characterName);
  if (!open) return null;

  return (
    <DialogShell open onClose={() => setOpen(false)}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Compass size={20} color="#69c2f2" /> Welcome to Thornkeep, {characterName}!
          </h2>
          <button type="button" className="btn btn-sm" onClick={() => setOpen(false)} aria-label="Close">
            <X size={14} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-dim)', lineHeight: 1.55 }}>
          Here&apos;s a quick-start roadmap to kick off your journey. You can reopen the full guide anytime from the top bar or by pressing <strong>G</strong> (press <strong>?</strong> for all hotkeys).
        </p>

        <div className="panel" style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 7 }}>
          {EARLY_GAME_STEPS.slice(0, 5).map((step, idx) => (
            <div key={step.id} style={{ display: 'flex', gap: 9, alignItems: 'flex-start', fontSize: 12.5 }}>
              <span className="badge badge-gold tabular" style={{ fontSize: 11, flexShrink: 0 }}>{idx + 1}</span>
              <div>
                <strong style={{ color: 'var(--text-main)' }}>{step.title}:</strong>{' '}
                <span style={{ color: 'var(--text-dim)' }}>{step.tip}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ fontSize: 12.5, color: 'var(--text-dim)', borderColor: 'rgba(105,194,242,0.4)' }}>
          <strong style={{ color: '#a8dbf7' }}>Quick Tips:</strong> Follow the combat triangle (<strong>Melee &gt; Archery &gt; Sorcery &gt; Melee</strong>), buy <strong>Auto-Heal Mastery</strong> early in the Shop, and watch the glowing top banner for <strong>Random Events</strong>!
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
          <button
            type="button"
            className="btn btn-emerald"
            onClick={() => {
              setOpen(false);
              setView('woodcutting');
            }}
          >
            Chop Pine Trees
          </button>
          <button
            type="button"
            className="btn btn-gold"
            onClick={() => {
              setOpen(false);
              setView('combat');
            }}
          >
            Enter Combat
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setOpen(false);
              setView('guide');
            }}
          >
            <Compass size={14} /> Open Gameplay Guide
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-sm" onClick={() => setOpen(false)}>
            Stay on Overview
          </button>
        </div>
      </div>
    </DialogShell>
  );
});

const ToastStack: React.FC = React.memo(() => {
  const toasts = useGameStore((s) => s.toasts);
  if (toasts.length === 0) return null;
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.tone}`}>
          {t.spriteKey && <Sprite spriteKey={t.spriteKey} size={22} />}
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
            <span style={{ fontWeight: 700, fontSize: 12.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {t.title}
            </span>
            {(t.count ?? 1) > 1 && (
              <span className="badge badge-gold tabular" style={{ fontSize: 10.5, padding: '0 5px', flexShrink: 0 }}>
                ×{t.count}
              </span>
            )}
            {t.body && (
              <span style={{ fontSize: 12, color: 'var(--text-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 210 }}>
                {t.body}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
});

const TitlesDialogContent: React.FC = () => {
  const state = useGameStore((s) => s.state);
  const setActiveTitle = useGameStore((s) => s.setActiveTitle);
  const togglePinnedBadge = useGameStore((s) => s.togglePinnedBadge);
  const setBattlefieldAura = useGameStore((s) => s.setBattlefieldAura);
  const redeemExclusiveCode = useGameStore((s) => s.redeemExclusiveCode);
  const setOpen = useGameStore((s) => s.setShowTitlesModal);
  const activeTab = useGameStore((s) => s.titlesModalTab);
  const setActiveTab = useGameStore((s) => s.setTitlesModalTab);
  const sessionNewTitleIds = useGameStore((s) => s.sessionNewTitleIds);
  const sessionNewBadgeIds = useGameStore((s) => s.sessionNewBadgeIds);
  const [cat, setCat] = useState<'all' | TitleCategory>('all');
  const [badgeCat, setBadgeCat] = useState<'all' | BadgeCategory>('all');
  const [search, setSearch] = useState('');
  const [unlockedOnly, setUnlockedOnly] = useState(false);
  const [showRedeem, setShowRedeem] = useState(false);
  const [redeemInput, setRedeemInput] = useState('');
  const [redeemMsg, setRedeemMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [redeeming, setRedeeming] = useState(false);

  const newTitleSet = new Set(sessionNewTitleIds);
  const newBadgeSet = new Set(sessionNewBadgeIds);

  const allVisibleTitles = getVisibleHeroTitles(state);
  const unlockedPublicTitles = getUnlockedPublicTitles(state);
  const unlockedExclusiveTitlesCount = allVisibleTitles.filter((t) => t.exclusive).length;
  const equippedTitle = getEquippedTitle(state);
  const unlockedMilestones = getUnlockedTitleMilestones(state);
  const unlockedMilestoneCounts = new Set(unlockedMilestones.map((m) => m.count));

  const allVisibleBadges = getVisibleBadges(state);
  const unlockedPublicBadges = getUnlockedPublicBadges(state);
  const unlockedExclusiveBadgesCount = allVisibleBadges.filter((b) => b.exclusive).length;
  const pinnedBadges = getPinnedBadges(state);
  const pinnedBadgeSet = new Set(pinnedBadges.map((b) => b.id));
  const milestoneSummary = getNextSkillMilestoneProgress(state);
  const q = search.trim().toLowerCase();

  const visibleTitles = allVisibleTitles.filter((t) => {
    if (cat !== 'all' && t.category !== cat) return false;
    const unlocked = isTitleUnlocked(state, t);
    if (unlockedOnly && !unlocked) return false;
    if (q && !t.label.toLowerCase().includes(q) && !t.requirement.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => {
    const aNew = newTitleSet.has(a.id) ? 1 : 0;
    const bNew = newTitleSet.has(b.id) ? 1 : 0;
    return bNew - aNew;
  });

  const visibleBadges = allVisibleBadges.filter((b) => {
    if (badgeCat !== 'all' && b.category !== badgeCat) return false;
    const unlocked = isBadgeUnlocked(state, b);
    if (unlockedOnly && !unlocked) return false;
    if (q && !b.label.toLowerCase().includes(q) && !b.requirement.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => {
    const aNew = newBadgeSet.has(a.id) ? 1 : 0;
    const bNew = newBadgeSet.has(b.id) ? 1 : 0;
    return bNew - aNew;
  });

  const visibleTitleCategories = TITLE_CATEGORIES.filter(
    (c) => c.id !== 'exclusive' || unlockedExclusiveTitlesCount > 0,
  );
  const visibleBadgeCategories = BADGE_CATEGORIES.filter(
    (c) => c.id !== 'exclusive' || unlockedExclusiveBadgesCount > 0,
  );

  const titleCatHasNew = (cid: 'all' | TitleCategory) =>
    allVisibleTitles.some((t) => newTitleSet.has(t.id) && (cid === 'all' || t.category === cid));
  const badgeCatHasNew = (cid: 'all' | BadgeCategory) =>
    allVisibleBadges.some((b) => newBadgeSet.has(b.id) && (cid === 'all' || b.category === cid));

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!redeemInput.trim() || redeeming) return;
    setRedeeming(true);
    const res = await redeemExclusiveCode(redeemInput);
    setRedeeming(false);
    setRedeemMsg({ ok: res.ok, text: res.message });
    if (res.ok) setRedeemInput('');
  };

  return (
    <DialogShell open onClose={() => setOpen(false)}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Award size={20} color="var(--gold-bright)" />
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
              Titles &amp; Badges
            </h2>
            {equippedTitle && (
              <span
                className={`badge ${equippedTitle.exclusive ? 'exclusive-shimmer' : ''}`}
                style={{
                  color: equippedTitle.color,
                  borderColor: `${equippedTitle.color}88`,
                  background: `${equippedTitle.color}1e`,
                  fontWeight: 700,
                }}
              >
                «{equippedTitle.label}»
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button
              type="button"
              className={`btn btn-sm ${showRedeem ? 'btn-violet' : ''}`}
              onClick={() => {
                setShowRedeem((v) => !v);
                setRedeemMsg(null);
              }}
              title="Enter an exclusive redeem code"
            >
              <KeyRound size={12} /> Redeem Code
            </button>
            {activeTab === 'titles' && equippedTitle && (
              <button type="button" className="btn btn-sm" onClick={() => setActiveTitle(null)}>
                Unequip Title
              </button>
            )}
            <button type="button" className="btn btn-sm" onClick={() => setOpen(false)} aria-label="Close">
              <X size={14} />
            </button>
          </div>
        </div>

        {showRedeem && (
          <form
            onSubmit={(e) => void handleRedeem(e)}
            className="card"
            style={{
              padding: '9px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              borderColor: 'rgba(196,164,250,0.45)',
            }}
          >
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="text"
                value={redeemInput}
                onChange={(e) => setRedeemInput(e.target.value)}
                placeholder="Enter secret code (e.g. THORN-XXXX-XXXX-XXXX)"
                style={{
                  flex: '1 1 220px',
                  padding: '6px 10px',
                  borderRadius: 6,
                  background: 'var(--bg-deep)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-main)',
                  fontSize: 12.5,
                  letterSpacing: '0.04em',
                }}
              />
              <button type="submit" className="btn btn-sm btn-gold" disabled={!redeemInput.trim() || redeeming}>
                {redeeming ? 'Checking...' : 'Redeem'}
              </button>
            </div>
            {redeemMsg && (
              <div style={{ fontSize: 11.5, fontWeight: 600, color: redeemMsg.ok ? '#7ceab0' : '#ff8c8c' }}>
                {redeemMsg.text}
              </div>
            )}
          </form>
        )}

        {/* Mode Tabs: Titles vs Badges & Milestones */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'titles' ? 'btn-gold' : ''}`}
            onClick={() => setActiveTab('titles')}
            style={{ position: 'relative' }}
          >
            Titles ({unlockedPublicTitles.length}/{PUBLIC_HERO_TITLES.length}
            {unlockedExclusiveTitlesCount > 0 ? ` +${unlockedExclusiveTitlesCount}` : ''})
            {sessionNewTitleIds.length > 0 && (
              <span className="badge" style={{ marginLeft: 5, fontSize: 9.5, padding: '0 5px', background: '#f2cc76', color: '#0e0c12', fontWeight: 800 }}>
                {sessionNewTitleIds.length} NEW
              </span>
            )}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'badges' ? 'btn-gold' : ''}`}
            onClick={() => setActiveTab('badges')}
            style={{ position: 'relative' }}
          >
            Badges &amp; Milestones ({unlockedPublicBadges.length}/{PUBLIC_HERO_BADGES.length}
            {unlockedExclusiveBadgesCount > 0 ? ` +${unlockedExclusiveBadgesCount}` : ''})
            {sessionNewBadgeIds.length > 0 && (
              <span className="badge" style={{ marginLeft: 5, fontSize: 9.5, padding: '0 5px', background: '#f2cc76', color: '#0e0c12', fontWeight: 800 }}>
                {sessionNewBadgeIds.length} NEW
              </span>
            )}
          </button>
        </div>

        {activeTab === 'titles' ? (
          <>
            {/* Active Title Perk & Collection Milestones */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                className="card"
                style={{
                  padding: '9px 12px',
                  borderColor: equippedTitle ? `${equippedTitle.color}77` : 'var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div style={{ fontSize: 12.5 }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Active Title Perk: </span>
                  {equippedTitle ? (
                    <strong style={{ color: equippedTitle.color }}>
                      «{equippedTitle.label}» — {equippedTitle.perkLabel}
                    </strong>
                  ) : (
                    <span style={{ color: 'var(--text-dim)' }}>None equipped — pick any unlocked title below for a bonus perk!</span>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 6 }}>
                {TITLE_COLLECTION_MILESTONES.map((ms) => {
                  const hit = unlockedMilestoneCounts.has(ms.count);
                  return (
                    <div
                      key={ms.count}
                      style={{
                        padding: '6px 9px',
                        borderRadius: 7,
                        fontSize: 11,
                        border: `1px solid ${hit ? 'rgba(92,224,157,0.55)' : 'var(--border-subtle)'}`,
                        background: hit ? 'rgba(52,194,125,0.12)' : 'rgba(255,255,255,0.03)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: hit ? '#7ceab0' : 'var(--text-muted)' }}>
                        <span>{ms.count} Titles</span>
                        <span>{hit ? '✓ Active' : `${unlockedPublicTitles.length}/${ms.count}`}</span>
                      </div>
                      <div style={{ color: hit ? 'var(--text-main)' : 'var(--text-dim)', marginTop: 2 }}>{ms.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Search & Unlocked Only Filter */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: '1 1 210px', minWidth: 180 }}>
                <Search
                  size={14}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search titles or requirements..."
                  style={{
                    width: '100%',
                    padding: '7px 10px 7px 30px',
                    borderRadius: 7,
                    background: 'var(--bg-deep)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-main)',
                    fontSize: 12.5,
                  }}
                />
              </div>
              <button
                type="button"
                className={`btn btn-sm ${unlockedOnly ? 'btn-gold' : ''}`}
                onClick={() => setUnlockedOnly((v) => !v)}
              >
                {unlockedOnly ? '✓ Unlocked Only' : 'Unlocked Only'}
              </button>
            </div>

            {/* Category Filter Pills with NEW Dots */}
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {visibleTitleCategories.map((c) => {
                const hasNew = titleCatHasNew(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`btn btn-sm ${cat === c.id ? 'btn-gold' : ''}`}
                    onClick={() => setCat(c.id)}
                    style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    {c.label}
                    {hasNew && (
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: '#f2cc76',
                          boxShadow: '0 0 6px #f2cc76',
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Grid */}
            <div style={{ maxHeight: '50vh', overflowY: 'auto', paddingRight: 2 }}>
              {visibleTitles.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 13 }}>
                  No titles match your current filter.
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
                  {visibleTitles.map((t) => {
                    const unlocked = isTitleUnlocked(state, t);
                    const equipped = state.activeTitleId === t.id && unlocked;
                    const isNew = newTitleSet.has(t.id);
                    return (
                      <div
                        key={t.id}
                        className={`card ${equipped ? 'active-card' : ''} ${t.shimmer ? 'exclusive-shimmer' : ''}`}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: 6,
                          opacity: unlocked ? 1 : 0.62,
                          borderColor: isNew ? '#f2cc76' : equipped ? t.color : undefined,
                          boxShadow: isNew ? '0 0 14px rgba(242, 204, 118, 0.38)' : undefined,
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                            <strong style={{ fontSize: 13.5, color: unlocked ? t.color : 'var(--text-muted)' }}>
                              «{t.label}»
                            </strong>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                              {t.exclusive && (
                                <span
                                  className="badge"
                                  style={{
                                    fontSize: 9.5,
                                    padding: '1px 5px',
                                    background: 'linear-gradient(90deg, #d28cff, #ffd76b)',
                                    color: '#110d17',
                                    fontWeight: 800,
                                  }}
                                >
                                  EXCLUSIVE
                                </span>
                              )}
                              {isNew && (
                                <span
                                  className="badge"
                                  style={{
                                    fontSize: 9.5,
                                    padding: '1px 5px',
                                    background: '#f2cc76',
                                    color: '#0e0c12',
                                    fontWeight: 800,
                                  }}
                                >
                                  NEW
                                </span>
                              )}
                              <span className={`badge ${unlocked ? 'badge-safe' : ''}`} style={{ fontSize: 10, padding: '1px 6px' }}>
                                {equipped ? 'Equipped' : unlocked ? 'Unlocked' : 'Locked'}
                              </span>
                            </span>
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 3 }}>
                            {t.requirement}
                          </div>
                          <div
                            style={{
                              marginTop: 5,
                              fontSize: 11,
                              padding: '3px 6px',
                              borderRadius: 5,
                              background: equipped ? `${t.color}22` : unlocked ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.025)',
                              border: `1px solid ${equipped ? `${t.color}66` : 'var(--border-subtle)'}`,
                              color: unlocked ? (equipped ? t.color : '#dfe6f2') : 'var(--text-muted)',
                              fontWeight: 600,
                            }}
                          >
                            ✦ {t.perkLabel}
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`btn btn-sm ${equipped ? 'btn-emerald' : unlocked ? 'btn-gold' : ''}`}
                          disabled={!unlocked}
                          onClick={() => setActiveTitle(equipped ? null : t.id)}
                        >
                          {equipped ? 'Equipped ✓' : unlocked ? 'Equip Title' : 'Locked'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Pinned Badges Showcase (up to 3) */}
            <div
              className="card"
              style={{
                padding: '9px 12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: 12 }}>
                <strong style={{ color: 'var(--gold-bright)' }}>Pinned Badges ({pinnedBadges.length}/3):</strong>
                {pinnedBadges.length === 0 ? (
                  <span style={{ color: 'var(--text-dim)' }}>Pin up to 3 earned badges to display in the Title Bar, Hero Card &amp; Save Slots.</span>
                ) : (
                  pinnedBadges.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className="btn btn-sm"
                      onClick={() => togglePinnedBadge(b.id)}
                      title="Click to unpin"
                      style={{
                        borderColor: `${b.color}99`,
                        background: `${b.color}20`,
                        color: b.color,
                        fontWeight: 700,
                        padding: '2px 8px',
                        fontSize: 11.5,
                      }}
                    >
                      {b.icon} {b.label} ✕
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Next All-Skills Milestone Banner */}
            <div
              className="card"
              style={{
                padding: '9px 12px',
                borderColor: milestoneSummary.allCompleted ? 'rgba(124,246,255,0.6)' : 'rgba(242,204,118,0.45)',
                background: milestoneSummary.allCompleted ? 'rgba(124,246,255,0.08)' : 'rgba(242,204,118,0.06)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5, fontWeight: 700, color: milestoneSummary.allCompleted ? '#7cf6ff' : 'var(--gold-bright)' }}>
                <span>
                  {milestoneSummary.badge.icon}{' '}
                  {milestoneSummary.allCompleted
                    ? 'All 22 Skills at Level 100 — Omniscient Sovereign!'
                    : `Next All-Skills Milestone: All Level ${milestoneSummary.targetLevel} (${milestoneSummary.badge.label})`}
                </span>
                <span className="tabular">{milestoneSummary.metCount}/{milestoneSummary.totalCount} skills</span>
              </div>
              <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.round((milestoneSummary.metCount / milestoneSummary.totalCount) * 100)}%`,
                    height: '100%',
                    background: milestoneSummary.allCompleted ? '#7cf6ff' : 'var(--gold-bright)',
                  }}
                />
              </div>
              {!milestoneSummary.allCompleted && (
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, fontSize: 11, color: 'var(--text-dim)' }}>
                  <span>
                    Holding you back: {milestoneSummary.lowestSkills.map((s) => `${s.name} ${s.level}`).join(' · ')}
                  </span>
                  <span style={{ color: '#7ceab0', fontWeight: 600 }}>Reward: {milestoneSummary.badge.perkLabel}</span>
                </div>
              )}
            </div>

            {/* Search & Filters */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: '1 1 210px', minWidth: 180 }}>
                <Search
                  size={14}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search badges or milestones..."
                  style={{
                    width: '100%',
                    padding: '7px 10px 7px 30px',
                    borderRadius: 7,
                    background: 'var(--bg-deep)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-main)',
                    fontSize: 12.5,
                  }}
                />
              </div>
              <button
                type="button"
                className={`btn btn-sm ${unlockedOnly ? 'btn-gold' : ''}`}
                onClick={() => setUnlockedOnly((v) => !v)}
              >
                {unlockedOnly ? '✓ Unlocked Only' : 'Unlocked Only'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {visibleBadgeCategories.map((c) => {
                const hasNew = badgeCatHasNew(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`btn btn-sm ${badgeCat === c.id ? 'btn-gold' : ''}`}
                    onClick={() => setBadgeCat(c.id)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    {c.label}
                    {hasNew && (
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: '#f2cc76',
                          boxShadow: '0 0 6px #f2cc76',
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div style={{ maxHeight: '46vh', overflowY: 'auto', paddingRight: 2 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(225px, 1fr))', gap: 8 }}>
                {visibleBadges.map((b) => {
                  const unlocked = isBadgeUnlocked(state, b);
                  const pinned = pinnedBadgeSet.has(b.id);
                  const isNew = newBadgeSet.has(b.id);
                  const prog = b.progress ? b.progress(state) : null;
                  const frameDef = b.unlockFrameId ? PORTRAIT_FRAMES_BY_ID[b.unlockFrameId] : null;
                  return (
                    <div
                      key={b.id}
                      className={`card ${pinned ? 'active-card' : ''} ${b.shimmer ? 'exclusive-shimmer' : ''}`}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 6,
                        opacity: unlocked ? 1 : 0.66,
                        borderColor: isNew ? '#f2cc76' : pinned ? b.color : undefined,
                        boxShadow: isNew ? '0 0 14px rgba(242, 204, 118, 0.38)' : undefined,
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            <span
                              style={{
                                width: 24,
                                height: 24,
                                borderRadius: 6,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 13,
                                border: `1px solid ${b.color}99`,
                                background: `${b.color}22`,
                                color: unlocked ? b.color : 'var(--text-muted)',
                              }}
                            >
                              {b.icon}
                            </span>
                            <strong style={{ fontSize: 13, color: unlocked ? b.color : 'var(--text-muted)' }}>
                              {b.label}
                            </strong>
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                            {b.exclusive && (
                              <span
                                className="badge"
                                style={{
                                  fontSize: 9.5,
                                  padding: '1px 5px',
                                  background: 'linear-gradient(90deg, #d28cff, #ffd76b)',
                                  color: '#110d17',
                                  fontWeight: 800,
                                }}
                              >
                                EXCLUSIVE
                              </span>
                            )}
                            {isNew && (
                              <span
                                className="badge"
                                style={{ fontSize: 9.5, padding: '1px 5px', background: '#f2cc76', color: '#0e0c12', fontWeight: 800 }}
                              >
                                NEW
                              </span>
                            )}
                            <span className={`badge ${unlocked ? 'badge-safe' : ''}`} style={{ fontSize: 10, padding: '1px 6px' }}>
                              {pinned ? 'Pinned' : unlocked ? 'Earned' : 'Locked'}
                            </span>
                          </span>
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 4 }}>
                          {b.requirement}
                        </div>
                        {prog && !unlocked && (
                          <div style={{ marginTop: 5 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--text-muted)' }}>
                              <span>{prog.detail ?? 'Progress'}</span>
                              <span className="tabular">{formatNumber(prog.current)} / {formatNumber(prog.target)}</span>
                            </div>
                            <div style={{ height: 4, borderRadius: 999, background: 'rgba(255,255,255,0.1)', overflow: 'hidden', marginTop: 2 }}>
                              <div
                                style={{
                                  width: `${Math.min(100, Math.round((prog.current / Math.max(1, prog.target)) * 100))}%`,
                                  height: '100%',
                                  background: b.color,
                                }}
                              />
                            </div>
                          </div>
                        )}
                        {(b.perkLabel || frameDef) && (
                          <div
                            style={{
                              marginTop: 5,
                              fontSize: 10.5,
                              padding: '3px 6px',
                              borderRadius: 5,
                              background: unlocked ? 'rgba(52,194,125,0.12)' : 'rgba(255,255,255,0.03)',
                              border: `1px solid ${unlocked ? 'rgba(92,224,157,0.45)' : 'var(--border-subtle)'}`,
                              color: unlocked ? '#7ceab0' : 'var(--text-muted)',
                              fontWeight: 600,
                            }}
                          >
                            {b.perkLabel ? `✦ ${b.perkLabel}` : ''}
                            {b.perkLabel && frameDef ? ' · ' : ''}
                            {frameDef ? `🖼 Frame: ${frameDef.label}` : ''}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className={`btn btn-sm ${pinned ? 'btn-emerald' : unlocked ? 'btn-gold' : ''}`}
                        disabled={!unlocked}
                        onClick={() => togglePinnedBadge(b.id)}
                      >
                        {pinned ? 'Pinned ✓' : unlocked ? 'Pin Badge' : 'Locked'}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="card" style={{ marginTop: 12, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 12.5, color: 'var(--gold-bright)' }}>
                    ✨ 3D Battlefield Auras ({getUnlockedBattlefieldAuras(state).length}/6)
                  </strong>
                  <span style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                    Cosmetic glowing ring &amp; orbiting motes around your hero in 3D Combat
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {BATTLEFIELD_AURAS.map((au) => {
                    const unlocked = isBattlefieldAuraUnlocked(state, au.id);
                    const active = (state.activeBattlefieldAura ?? 'none') === au.id;
                    return (
                      <button
                        key={au.id}
                        type="button"
                        disabled={!unlocked}
                        title={unlocked ? au.label : `Locked: ${au.requirement}`}
                        className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, opacity: unlocked ? 1 : 0.48 }}
                        onClick={() => setBattlefieldAura(au.id)}
                      >
                        {au.id !== 'none' && (
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: au.color, boxShadow: `0 0 6px ${au.color}` }} />
                        )}
                        {!unlocked ? '🔒 ' : ''}{au.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DialogShell>
  );
};

const TitlesDialog: React.FC = React.memo(() => {
  const open = useGameStore((s) => s.showTitlesModal);
  if (!open) return null;
  return <TitlesDialogContent />;
});

const SPARK_OFFSETS: Array<{ x: number; y: number; delay: string }> = [
  { x: -58, y: -44, delay: '0s' },
  { x: 54, y: -48, delay: '0.12s' },
  { x: -66, y: 12, delay: '0.24s' },
  { x: 64, y: 10, delay: '0.08s' },
  { x: -28, y: -64, delay: '0.32s' },
  { x: 30, y: -62, delay: '0.18s' },
  { x: -38, y: 46, delay: '0.28s' },
  { x: 40, y: 44, delay: '0.36s' },
];

const EggHatchCeremonyContent: React.FC<{ items: EggHatchRevealItem[] }> = ({ items }) => {
  const dismiss = useGameStore((s) => s.dismissEggHatchReveal);
  const setActivePet = useGameStore((s) => s.setActivePet);
  const activePetId = useGameStore((s) => s.state.activePetId);
  const skipAnim = useGameStore((s) => Boolean(s.state.settings.skipEggHatchAnimation));
  const [stage, setStage] = useState<'wobble' | 'crack' | 'burst' | 'reveal'>(skipAnim ? 'reveal' : 'wobble');
  const timersRef = useRef<number[]>([]);
  const openedAtRef = useRef<number>(Date.now());

  const lead = items[0];
  const anyNewPet = items.some((it) => !it.isDuplicate);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    openedAtRef.current = Date.now();
    if (skipAnim) {
      soundEngine.play(anyNewPet ? 'levelup' : 'chest');
      return;
    }
    soundEngine.play('tick');
    const t1 = window.setTimeout(() => {
      setStage('crack');
      soundEngine.play('hit');
    }, 680);
    const t2 = window.setTimeout(() => {
      setStage('burst');
      soundEngine.play('crit');
    }, 1480);
    const t3 = window.setTimeout(() => {
      setStage('reveal');
      soundEngine.play(anyNewPet ? 'levelup' : 'chest');
    }, 1880);
    timersRef.current = [t1, t2, t3];
    return () => {
      clearTimers();
    };
  }, [anyNewPet, skipAnim]);

  const skipToReveal = () => {
    if (stage === 'reveal') return;
    if (Date.now() - openedAtRef.current < 140) return;
    clearTimers();
    setStage('reveal');
    soundEngine.play(anyNewPet ? 'levelup' : 'chest');
  };

  if (stage !== 'reveal') {
    const color = lead.eggColor;
    return (
      <div
        className="hatch-ceremony-stage"
        onClick={skipToReveal}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') skipToReveal();
        }}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '28px 18px 20px',
          minHeight: 280,
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 12,
          background: `radial-gradient(circle at 50% 48%, ${color}2a 0%, transparent 65%)`,
          userSelect: 'none',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 148,
            height: 148,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Tier glow halo (smooth multi-stop gradient — no blur filter ghosting on Linux dialogs) */}
          <div
            style={{
              position: 'absolute',
              inset: 4,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${color}55 0%, ${color}2b 32%, ${color}12 56%, transparent 76%)`,
              transform: stage === 'crack' ? 'translate3d(0,0,0) scale(1.22)' : stage === 'burst' ? 'translate3d(0,0,0) scale(1.55)' : 'translate3d(0,0,0) scale(1)',
              transition: 'transform 0.35s ease-out',
              pointerEvents: 'none',
            }}
          />

          {/* Orbiting sparks */}
          {(stage === 'crack' || stage === 'burst') &&
            SPARK_OFFSETS.map((sp, i) => (
              <span
                key={i}
                className="hatch-spark"
                style={
                  {
                    position: 'absolute',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: i % 2 === 0 ? '#fff6d6' : color,
                    boxShadow: `0 0 10px ${color}`,
                    '--sx': `${sp.x}px`,
                    '--sy': `${sp.y}px`,
                    animationDelay: sp.delay,
                  } as React.CSSProperties
                }
              />
            ))}

          {/* Egg sprite */}
          <div
            className={stage === 'wobble' ? 'hatch-egg-wobble' : 'hatch-egg-crack'}
            style={{ position: 'relative', zIndex: 2 }}
          >
            <Sprite spriteKey={lead.eggSpriteKey} size={104} />
            {stage === 'crack' && (
              <svg
                viewBox="0 0 100 100"
                width={104}
                height={104}
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                }}
              >
                <path
                  d="M48 16 L40 34 L54 44 L42 62 L58 76"
                  fill="none"
                  stroke={color}
                  strokeOpacity={0.55}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M48 16 L40 34 L54 44 L42 62 L58 76"
                  fill="none"
                  stroke="#fffbe8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M54 44 L70 38 M42 62 L28 58"
                  fill="none"
                  stroke={color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </div>

          {/* Burst flash */}
          {stage === 'burst' && (
            <div
              className="hatch-burst-ring"
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                background: `radial-gradient(circle, #ffffff 0%, ${color} 45%, transparent 72%)`,
                zIndex: 4,
              }}
            />
          )}
        </div>

        <h2
          style={{
            margin: '12px 0 4px',
            fontFamily: 'var(--font-display)',
            color,
            fontSize: 20,
          }}
        >
          {items.length > 1
            ? `Hatching ${items.length} Mystery Eggs...`
            : stage === 'wobble'
              ? `${lead.eggName} is stirring...`
              : stage === 'crack'
                ? 'The shell is cracking!'
                : '✦ Hatching! ✦'}
        </h2>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
          Click anywhere to skip animation
        </div>
      </div>
    );
  }

  // Reveal stage — Single egg rich showcase
  if (items.length === 1) {
    const it = items[0];
    const isEquipped = !it.isDuplicate && Boolean(it.petId && activePetId === it.petId);
    return (
      <div
        className="hatch-reveal-pop"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 12,
          padding: '12px 8px 6px',
        }}
      >
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span
            className={`badge ${it.isDuplicate ? 'badge-gold' : 'badge-violet'}`}
            style={{ fontSize: 11.5, padding: '2px 9px' }}
          >
            {it.isDuplicate ? 'Duplicate Hatch Bonus' : '✦ NEW COMPANION!'}
          </span>
        </div>

        <div
          style={{
            width: 128,
            height: 128,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: `radial-gradient(circle, ${it.eggColor}40 0%, ${it.eggColor}12 58%, transparent 74%)`,
            border: `1px solid ${it.eggColor}55`,
          }}
        >
          <Sprite
            spriteKey={it.isDuplicate ? it.eggSpriteKey : it.petSpriteKey ?? it.eggSpriteKey}
            filter={it.isDuplicate ? undefined : it.petSpriteFilter}
            size={96}
          />
        </div>

        {!it.isDuplicate ? (
          <>
            <div>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: it.eggColor, fontSize: 24 }}>
                {it.petName}
              </h2>
              <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2 }}>
                Hatched from {it.eggName}
              </div>
            </div>
            {it.petPassiveLabel && (
              <div className="card" style={{ width: '100%', padding: '9px 12px', fontSize: 12.5 }}>
                <div style={{ color: '#5ce09d', fontWeight: 700 }}>{it.petPassiveLabel}</div>
                {it.petSkillName && (
                  <div style={{ color: 'var(--text-dim)', marginTop: 3 }}>
                    Companion Skill: <strong>{it.petSkillName}</strong>
                  </div>
                )}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, width: '100%', marginTop: 4 }}>
              {it.petId && !isEquipped && (
                <button
                  type="button"
                  className="btn btn-gold"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setActivePet(it.petId!);
                    dismiss();
                  }}
                >
                  Equip Companion
                </button>
              )}
              <button
                type="button"
                className={`btn ${isEquipped || !it.petId ? 'btn-gold' : ''}`}
                style={{ flex: 1 }}
                onClick={dismiss}
              >
                {isEquipped ? 'Awesome! (Equipped)' : 'Continue'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)', fontSize: 22 }}>
                {it.eggName} Bonus!
              </h2>
              <div style={{ fontSize: 12.5, color: 'var(--text-dim)', marginTop: 3 }}>
                Duplicate converted into Bond XP, Ember Dust &amp; Gold.
              </div>
            </div>
            <div className="card" style={{ width: '100%', padding: '10px 12px', display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 8 }}>
              <span className="badge badge-violet tabular">+{formatNumber(it.dupeBondXp ?? 0)} Bond XP</span>
              <span className="badge badge-safe tabular">+{formatNumber(it.dupeDust ?? 0)} Ember Dust</span>
              <span className="badge badge-gold tabular">+{formatNumber(it.dupeGold ?? 0)}g</span>
            </div>
            {it.dupeTargetPetName && (
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Bond XP applied to <strong>{it.dupeTargetPetName}</strong>
              </div>
            )}
            <button type="button" className="btn btn-gold" style={{ width: '100%' }} onClick={dismiss}>
              Claim Bonus
            </button>
          </>
        )}
      </div>
    );
  }

  // Reveal stage — Multi-egg summary grid
  return (
    <div className="hatch-reveal-pop" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
          Hatched {items.length} Mystery Eggs!
        </h2>
        <button type="button" className="btn btn-sm" onClick={dismiss} aria-label="Close">
          <X size={14} />
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
        {items.map((it, idx) => (
          <div
            key={`${it.eggId}-${idx}`}
            className="card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 6,
              padding: 12,
              borderColor: it.isDuplicate ? 'rgba(242,204,118,0.45)' : `${it.eggColor}88`,
            }}
          >
            <Sprite
              spriteKey={it.isDuplicate ? it.eggSpriteKey : it.petSpriteKey ?? it.eggSpriteKey}
              filter={it.isDuplicate ? undefined : it.petSpriteFilter}
              size={64}
            />
            {!it.isDuplicate ? (
              <>
                <span className="badge badge-violet" style={{ fontSize: 10 }}>
                  ✦ NEW!
                </span>
                <strong style={{ color: it.eggColor, fontSize: 14 }}>{it.petName}</strong>
                <div style={{ fontSize: 11, color: 'var(--text-dim)' }}>{it.petPassiveLabel}</div>
                {it.petId && activePetId !== it.petId && (
                  <button type="button" className="btn btn-sm btn-gold" onClick={() => setActivePet(it.petId!)}>
                    Equip
                  </button>
                )}
              </>
            ) : (
              <>
                <span className="badge badge-gold" style={{ fontSize: 10 }}>
                  Duplicate Bonus
                </span>
                <strong style={{ fontSize: 13 }}>{it.eggName}</strong>
                <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                  +{formatNumber(it.dupeBondXp ?? 0)} Bond · +{formatNumber(it.dupeDust ?? 0)} Dust · +{formatNumber(it.dupeGold ?? 0)}g
                </div>
              </>
            )}
          </div>
        ))}
      </div>
      <button type="button" className="btn btn-gold" style={{ width: '100%' }} onClick={dismiss}>
        Continue
      </button>
    </div>
  );
};

const EggHatchDialog: React.FC = React.memo(() => {
  const eggHatchReveal = useGameStore((s) => s.eggHatchReveal);
  const eggHatchRevealSeq = useGameStore((s) => s.eggHatchRevealSeq);
  const dismiss = useGameStore((s) => s.dismissEggHatchReveal);
  const key = `${eggHatchRevealSeq}`;

  return (
    <DialogShell open={Boolean(eggHatchReveal && eggHatchReveal.length > 0)} onClose={dismiss}>
      {eggHatchReveal && eggHatchReveal.length > 0 && <EggHatchCeremonyContent key={key} items={eggHatchReveal} />}
    </DialogShell>
  );
});

const ActivityStoppedDialog: React.FC = React.memo(() => {
  const alert = useGameStore((s) => s.activityStoppedAlert);
  const dismiss = useGameStore((s) => s.dismissActivityStoppedAlert);
  const setView = useGameStore((s) => s.setView);
  const focusCombatEnemy = useGameStore((s) => s.focusCombatEnemy);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const isCombat = alert?.kind === 'combat_ko';
  const isSuccess = alert?.kind === 'disassembly_done';
  const isKo = alert?.kind === 'heist_ko' || alert?.kind === 'agility_ko' || alert?.kind === 'combat_ko';
  const accent = isSuccess ? '#5ce09d' : '#ff7c8a';

  return (
    <DialogShell open={Boolean(alert)} onClose={dismiss}>
      {alert && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Sprite spriteKey={alert.spriteKey ?? 'app_icon'} size={42} />
              <div>
                <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: accent, fontSize: 20 }}>
                  {alert.title}
                </h2>
                {alert.skillId && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {SKILLS[alert.skillId]?.name}
                    {alert.actionName ? ` · ${alert.actionName}` : ''}
                  </div>
                )}
              </div>
            </div>
            <button type="button" className="btn btn-sm" onClick={dismiss} aria-label="Close">
              <X size={14} />
            </button>
          </div>

          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-dim)', lineHeight: 1.45 }}>
            {alert.reason}
          </p>

          {((alert.sessionXp ?? 0) > 0 || (alert.sessionItems ?? 0) > 0) && (
            <div className="card" style={{ padding: '8px 12px', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Session Summary:</span>
              {(alert.sessionXp ?? 0) > 0 && (
                <span className="badge badge-safe tabular">+{formatNumber(alert.sessionXp ?? 0)} XP</span>
              )}
              {(alert.sessionItems ?? 0) > 0 && (
                <span className="badge badge-gold tabular">{formatNumber(alert.sessionItems ?? 0)} items / actions</span>
              )}
            </div>
          )}

          {alert.kind === 'out_of_materials' && alert.missingInputs && alert.missingInputs.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Missing Materials
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {alert.missingInputs.map((mi) => {
                  const item = ITEMS[mi.itemId];
                  const srcSkill = mi.sourceSkill;
                  const enemyDrop = !srcSkill ? findEnemyDropSources(mi.itemId)[0] : undefined;
                  return (
                    <div
                      key={mi.itemId}
                      className="card"
                      style={{ padding: '7px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        <Sprite spriteKey={item?.spriteKey ?? 'item_ore'} filter={item?.spriteFilter} size={26} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>{item?.name ?? mi.itemId}</div>
                          <div className="tabular" style={{ fontSize: 11.5, color: '#ff8a96' }}>
                            Need {formatNumber(mi.needed)} · Have {formatNumber(mi.have)}
                          </div>
                        </div>
                      </div>
                      {srcSkill ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-gold"
                          onClick={() => {
                            setView(srcSkill);
                            dismiss();
                          }}
                        >
                          → {SKILLS[srcSkill]?.name ?? srcSkill}
                        </button>
                      ) : enemyDrop ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-gold"
                          onClick={() => {
                            focusCombatEnemy({
                              zoneId: enemyDrop.zoneId,
                              monsterId: enemyDrop.monsterId,
                              bossId: enemyDrop.bossId,
                            });
                            dismiss();
                          }}
                        >
                          ⚔️ {enemyDrop.name} →
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {isKo && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-sm btn-gold"
                style={{ flex: 1 }}
                onClick={() => {
                  setView('bank');
                  dismiss();
                }}
              >
                Open Bank &amp; Gear
              </button>
              <button
                type="button"
                className="btn btn-sm"
                style={{ flex: 1 }}
                onClick={() => {
                  setView('shop');
                  dismiss();
                }}
              >
                Open Shop (Auto-Heal)
              </button>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, paddingTop: 4, borderTop: '1px solid var(--border-muted)', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{ fontSize: 11.5, color: 'var(--text-muted)' }}
              onClick={() => {
                updateSettings(isCombat ? { showCombatStoppedPopup: false } : { showSkillStoppedPopup: false });
                dismiss();
              }}
            >
              Don&apos;t show this pop-up again
            </button>
            <button type="button" className="btn btn-gold" onClick={dismiss}>
              Continue
            </button>
          </div>
        </div>
      )}
    </DialogShell>
  );
});

export const ModalsAndToasts: React.FC = React.memo(() => (
  <>
    <OfflineReportDialog />
    <ChangelogDialog />
    <ChestResultDialog />
    <EggHatchDialog />
    <ActivityStoppedDialog />
    <SaveSettingsDialog />
    <CreditsDialog />
    <WelcomeGuideDialog />
    <TitlesDialog />
    <ToastStack />
  </>
));
