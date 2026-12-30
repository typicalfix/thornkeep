import React, { useEffect, useRef, useState } from 'react';
import { Award, Compass, Copy, Download, ExternalLink, FolderOpen, Heart, HelpCircle, Keyboard, Music, Search, ShieldCheck, SkipForward, User, UserCog, Volume2, X } from 'lucide-react';
import { CREATOR_INFO, GITHUB_REPO_URL, SPECIAL_THANKS, SPECIAL_THANKS_NOTE, TECH_CREDITS } from '../data/credits';
import { EARLY_GAME_STEPS } from '../data/guideSteps';
import { getGameModeBadge } from '../data/gameModes';
import {
  getEquippedTitle,
  getUnlockedTitleMilestones,
  getUnlockedTitles,
  HERO_TITLES,
  HERO_TITLES_BY_ID,
  isTitleUnlocked,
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
import type { CharacterAppearance, MusicPlayMode, MusicTrackId, NotificationSoundPack } from '../types/game';
import { Sprite } from './Sprite';

const ComposedSlotPortrait: React.FC<{ appearance: CharacterAppearance }> = ({ appearance }) => {
  const { portraitSrc } = useComposedHero(appearance, 'melee', 'melee');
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

const SaveSlotPortrait: React.FC<{ appearance?: CharacterAppearance | null; exists: boolean }> = ({ appearance, exists }) => {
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
  return <ComposedSlotPortrait appearance={appearance} />;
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

const OfflineReportDialog: React.FC = React.memo(() => {
  const offlineReport = useGameStore((s) => s.offlineReport);
  const dismissOfflineReport = useGameStore((s) => s.dismissOfflineReport);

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
            <p style={{ fontSize: 12.5, color: 'var(--text-dim)', margin: '6px 0 12px' }}>
              Away for <strong>{formatDuration(offlineReport.elapsedMs)}</strong> (simulated {formatDuration(offlineReport.cappedMs)}) · {offlineReport.activityLabel}
            </p>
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
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
                Opened {chestResult.opened}× {ITEMS[chestResult.chestId]?.name}
              </h2>
              <button type="button" className="btn btn-sm" onClick={dismissChestResult}><X size={14} /></button>
            </div>
            <div style={{ margin: '12px 0', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--gold-bright)', fontWeight: 700 }}>
              <Sprite spriteKey="item_gold" size={24} /> +{formatNumber(chestResult.gold)} Gold
            </div>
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
  const [updateStatus, setUpdateStatus] = useState<{
    checking: boolean;
    message: string;
    url?: string;
    isNewer?: boolean;
    downloadUrl?: string;
    assetName?: string;
    assetSize?: number;
    expectedSha256?: string;
    canAutoReplace?: boolean;
    latestTag?: string;
  } | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<{
    active: boolean;
    phase: string;
    pct: number;
    message: string;
    error?: boolean;
  } | null>(null);

  useEffect(() => {
    const bridge = window.thornkeepNative;
    if (!bridge?.onUpdateProgress) return;
    return bridge.onUpdateProgress((evt) => {
      const pct = Number.isFinite(evt.pct)
        ? Math.min(100, Math.max(0, Math.round(evt.pct)))
        : evt.totalBytes > 0
          ? Math.min(100, Math.round((evt.receivedBytes / evt.totalBytes) * 100))
          : 0;
      setDownloadProgress({
        active: evt.stage === 'downloading' || evt.stage === 'verifying' || evt.stage === 'applying' || evt.stage === 'installing',
        phase: evt.stage,
        pct,
        message: evt.message ?? evt.stage,
        error: evt.stage === 'error',
      });
    });
  }, []);

  const handleCheckUpdates = async () => {
    setDownloadProgress(null);
    setUpdateStatus({ checking: true, message: 'Checking GitHub Releases...' });
    try {
      const res = window.thornkeepNative?.checkUpdates
        ? await window.thornkeepNative.checkUpdates()
        : await fetch('https://api.github.com/repos/typicalfix/thornkeep/releases/latest', {
            headers: { Accept: 'application/vnd.github+json' },
          }).then(async (r) => {
            if (!r.ok) return { ok: false, error: `HTTP ${r.status}` };
            const d = (await r.json()) as { tag_name?: string; html_url?: string };
            return { ok: true, latestTag: d.tag_name ?? '', releaseUrl: d.html_url };
          });
      if (!res.ok || !res.latestTag) {
        setUpdateStatus({ checking: false, message: `Could not check (${res.error ?? 'offline'}).` });
        return;
      }
      const latest = res.latestTag.replace(/^v/, '');
      const isNewer = latest !== APP_VERSION;
      const nativeRes = res as {
        latestTag: string;
        releaseUrl?: string;
        downloadUrl?: string;
        assetName?: string;
        assetSize?: number;
        expectedSha256?: string;
        canAutoReplace?: boolean;
      };
      setUpdateStatus({
        checking: false,
        message: isNewer ? `New version available: ${res.latestTag} (you have v${APP_VERSION})` : `You're up to date (v${APP_VERSION}).`,
        url: nativeRes.releaseUrl ?? 'https://github.com/typicalfix/thornkeep/releases/latest',
        isNewer,
        downloadUrl: nativeRes.downloadUrl,
        assetName: nativeRes.assetName,
        assetSize: nativeRes.assetSize,
        expectedSha256: nativeRes.expectedSha256,
        canAutoReplace: nativeRes.canAutoReplace,
        latestTag: nativeRes.latestTag,
      });
    } catch {
      setUpdateStatus({ checking: false, message: 'Offline or GitHub unreachable.' });
    }
  };

  const handleDownloadAndApplyUpdate = async () => {
    const bridge = window.thornkeepNative;
    if (!bridge?.downloadAndApplyUpdate || !updateStatus?.downloadUrl || !updateStatus?.assetName) return;
    setDownloadProgress({ active: true, phase: 'downloading', pct: 0, message: 'Saving progress & starting download...' });
    try {
      await saveNow();
      const res = await bridge.downloadAndApplyUpdate({
        downloadUrl: updateStatus.downloadUrl,
        assetName: updateStatus.assetName,
        expectedSha256: updateStatus.expectedSha256,
      });
      if (!res.ok) {
        setDownloadProgress({ active: false, phase: 'error', pct: 0, message: res.error ?? 'Update failed.', error: true });
      } else if (res.mode === 'auto_relaunch') {
        setDownloadProgress({ active: false, phase: 'done', pct: 100, message: 'Verified! Restarting Thornkeep...' });
      } else {
        setDownloadProgress({
          active: false,
          phase: 'done',
          pct: 100,
          message: res.targetPath ? `Verified & saved to ${res.targetPath}` : 'Downloaded to your Downloads folder.',
        });
      }
    } catch (e) {
      setDownloadProgress({ active: false, phase: 'error', pct: 0, message: e instanceof Error ? e.message : 'Update failed.', error: true });
    }
  };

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
                return (
                  <div key={slot} className={`card ${isCurrent ? 'active-card' : ''}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <SaveSlotPortrait appearance={portraitAppearance} exists={Boolean(info?.exists || isCurrent)} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span>Slot {slot} {isCurrent ? '(Active)' : ''}</span>
                          {(info?.exists || isCurrent) && (() => {
                            const gm = isCurrent ? state.gameMode : info?.gameMode;
                            const fallen = isCurrent ? state.hardcoreFallen : info?.hardcoreFallen;
                            if ((!gm || gm === 'standard') && !fallen) return null;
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
                        <div style={{ fontSize: 13, color: 'var(--text-dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {info?.exists
                            ? (() => {
                                const tId = isCurrent ? state.activeTitleId : info.activeTitleId;
                                const tLabel = tId && HERO_TITLES_BY_ID[tId] ? ` «${HERO_TITLES_BY_ID[tId].label}»` : '';
                                return `${info.characterName}${tLabel} · Total Lv ${info.totalLevel} · R${info.rebirthCount ?? 0} · ${formatNumber(info.gold ?? 0)}g`;
                              })()
                            : 'Empty Slot'}
                        </div>
                      </div>
                    </div>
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
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gold-bright)', marginBottom: 6 }}>
              UI Size / Scale ({Math.round((state.settings.uiScale || 1) * 100)}%)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 14 }}>
              <div className="scale-preset-row">
                {[0.9, 1, 1.15, 1.3, 1.5, 1.75].map((s) => {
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
              <input
                type="range"
                min={0.85}
                max={1.8}
                step={0.05}
                value={state.settings.uiScale || 1}
                aria-label="UI scale slider"
                onChange={(e) => updateSettings({ uiScale: Number(e.target.value) })}
              />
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
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Auto-Open Chests (Skeleton Key)</span>
                <input
                  type="checkbox"
                  disabled={(state.qolUpgrades.qol_auto_open_chests ?? 0) < 1}
                  checked={state.autoOpenChestsEnabled}
                  onChange={toggleAutoOpenChests}
                />
              </label>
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
            <div><strong style={{ color: 'var(--text-main)' }}>F</strong> — Upgrade Forge</div>
            <div><strong style={{ color: 'var(--text-main)' }}>M</strong> — Mining</div>
            <div><strong style={{ color: 'var(--text-main)' }}>S</strong> — Smithing</div>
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
          <strong style={{ color: '#a8dbf7' }}>Quick Tips:</strong> Follow the combat triangle (<strong>Melee &gt; Ranged &gt; Magic &gt; Melee</strong>), buy <strong>Auto-Heal Mastery</strong> early in the Upgrade Shop, and watch the glowing top banner for <strong>Random Events</strong>!
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setOpen(false);
              setView('guide');
            }}
          >
            <Compass size={14} /> Open Full Gameplay Guide
          </button>
          <button type="button" className="btn btn-gold" onClick={() => setOpen(false)}>
            Start Playing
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
  const setOpen = useGameStore((s) => s.setShowTitlesModal);
  const [cat, setCat] = useState<'all' | TitleCategory>('all');
  const [search, setSearch] = useState('');
  const [unlockedOnly, setUnlockedOnly] = useState(false);

  const unlockedTitles = getUnlockedTitles(state);
  const equippedTitle = getEquippedTitle(state);
  const unlockedMilestones = getUnlockedTitleMilestones(state);
  const unlockedMilestoneCounts = new Set(unlockedMilestones.map((m) => m.count));
  const q = search.trim().toLowerCase();

  const visibleTitles = HERO_TITLES.filter((t) => {
    if (cat !== 'all' && t.category !== cat) return false;
    const unlocked = isTitleUnlocked(state, t);
    if (unlockedOnly && !unlocked) return false;
    if (q && !t.label.toLowerCase().includes(q) && !t.requirement.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <DialogShell open onClose={() => setOpen(false)}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Award size={20} color="var(--gold-bright)" />
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
              Hero Titles ({unlockedTitles.length}/{HERO_TITLES.length})
            </h2>
            {equippedTitle && (
              <span
                className="badge"
                style={{
                  color: equippedTitle.color,
                  borderColor: `${equippedTitle.color}88`,
                  background: `${equippedTitle.color}1e`,
                  fontWeight: 700,
                }}
              >
                Active: «{equippedTitle.label}»
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {equippedTitle && (
              <button type="button" className="btn btn-sm" onClick={() => setActiveTitle(null)}>
                Unequip Title
              </button>
            )}
            <button type="button" className="btn btn-sm" onClick={() => setOpen(false)} aria-label="Close">
              <X size={14} />
            </button>
          </div>
        </div>

        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-dim)' }}>
          Equip any unlocked title to activate its <strong>tactical perk</strong> and display it in the top bar, Overview, Combat Arena, and Save Slot cards. Press <strong>T</strong> anytime to open or close.
        </p>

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
                    <span>{hit ? '✓ Active' : `${unlockedTitles.length}/${ms.count}`}</span>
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

        {/* Category Filter Pills */}
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {TITLE_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`btn btn-sm ${cat === c.id ? 'btn-gold' : ''}`}
              onClick={() => setCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Scrollable Grid */}
        <div style={{ maxHeight: '54vh', overflowY: 'auto', paddingRight: 2 }}>
          {visibleTitles.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 13 }}>
              No titles match your current filter.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
              {visibleTitles.map((t) => {
                const unlocked = isTitleUnlocked(state, t);
                const equipped = state.activeTitleId === t.id && unlocked;
                return (
                  <div
                    key={t.id}
                    className={`card ${equipped ? 'active-card' : ''}`}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 6,
                      opacity: unlocked ? 1 : 0.62,
                      borderColor: equipped ? t.color : undefined,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <strong style={{ fontSize: 13.5, color: unlocked ? t.color : 'var(--text-muted)' }}>
                          «{t.label}»
                        </strong>
                        <span className={`badge ${unlocked ? 'badge-safe' : ''}`} style={{ fontSize: 10, padding: '1px 6px' }}>
                          {equipped ? 'Equipped' : unlocked ? 'Unlocked' : 'Locked'}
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
      </div>
    </DialogShell>
  );
};

const TitlesDialog: React.FC = React.memo(() => {
  const open = useGameStore((s) => s.showTitlesModal);
  if (!open) return null;
  return <TitlesDialogContent />;
});

export const ModalsAndToasts: React.FC = React.memo(() => (
  <>
    <OfflineReportDialog />
    <ChestResultDialog />
    <SaveSettingsDialog />
    <CreditsDialog />
    <WelcomeGuideDialog />
    <TitlesDialog />
    <ToastStack />
  </>
));
