import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Award, BarChart3, BookOpen, Compass, Download, ExternalLink, HelpCircle, Library, Minus, Music, Palette, Plus, RefreshCw, Save, Settings, ShieldCheck, SkipForward, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { ALL_ITEMS, ITEMS } from '../data/items';
import { getPinnedBadges } from '../data/badges';
import { getEquippedTitle, getUnlockedPublicTitles, PUBLIC_HERO_TITLES } from '../data/titles';
import { getActiveWorldEvent, SHOP_UPGRADES, upgradeCost, WORLD_EVENTS } from '../data/realmSystems';
import { getWorldEventSlotInfo, isWorldEventChallengeReady } from '../data/worldEventChallenges';
import { getMerchantWindow } from '../data/tavernSystems';
import { THEMES, THEMES_BY_ID } from '../data/themes';
import { APP_VERSION } from '../data/version';
import { hasUnseenChangelog } from '../data/changelog';
import { formatDuration } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { computeEffectiveUiScale, readUnzoomedViewportSize } from '../engine/uiScale';
import { calculateRebirthShards, canRebirth, countOwnedEternalItems } from '../engine/rebirthEngine';
import { isFeatureUnlocked } from '../data/progressionUnlocks';
import { MUSIC_TRACKS, MUSIC_TRACKS_BY_ID } from '../engine/soundEngine';
import type { MusicPlayMode } from '../types/game';
import { Sprite } from './Sprite';
import { Tooltip } from './Tooltip';

function formatEventEffects(mods: Record<string, number | undefined>): string[] {
  const lines: string[] = [];
  if (mods.globalXpPct) lines.push(`+${mods.globalXpPct}% Global XP for all skills & combat`);
  if (mods.masterworkPct) lines.push(`+${mods.masterworkPct}% Artisan Masterwork Chance (pre-refined gear, +50% XP & 2.5× Ember Surge)`);
  if (mods.goldPct) lines.push(`+${mods.goldPct}% Gold earned from all sources`);
  if (mods.doublingPct) lines.push(`+${mods.doublingPct}% Double Loot chance on gathering & drops`);
  if (mods.damagePct) lines.push(`+${mods.damagePct}% All Combat Damage`);
  if (mods.dropRatePct) lines.push(`+${mods.dropRatePct}% Item Drop Rate (including rare & unique gear)`);
  if (mods.slayerCoinsPct) lines.push(`+${mods.slayerCoinsPct}% Bounty Marks`);
  if (mods.petChancePct) lines.push(`+${mods.petChancePct}% Pet Drop Chance`);
  if (mods.intervalReductionPct) lines.push(`-${mods.intervalReductionPct}% Action Interval (faster skilling)`);
  return lines;
}

export const TitleBar: React.FC = React.memo(() => {
  const worldEventSeedOffset = useGameStore((s) => s.state.worldEventSeedOffset);
  const themeId = useGameStore((s) => s.state.settings.theme);
  const oledBlack = useGameStore((s) => s.state.settings.oledBlack);
  const attunedWorldEventId = useGameStore((s) => s.state.attunedWorldEventId);
  const setAttunedWorldEvent = useGameStore((s) => s.setAttunedWorldEvent);
  const uiScale = useGameStore((s) => s.state.settings.uiScale);
  const autoFitUi = useGameStore((s) => s.state.settings.autoFitUi !== false);
  const musicEnabled = useGameStore((s) => s.state.settings.musicEnabled);
  const musicTrackId = useGameStore((s) => s.state.settings.musicTrackId ?? 'hearth');
  const musicPlayMode = useGameStore((s) => s.state.settings.musicPlayMode ?? 'auto_cycle');
  const soundEnabled = useGameStore((s) => s.state.settings.soundEnabled);
  const cycleNextMusicTrack = useGameStore((s) => s.cycleNextMusicTrack);
  const rebirthCount = useGameStore((s) => s.state.rebirthCount);
  const rebirthShards = useGameStore((s) => s.state.rebirthShards);
  const metaTotalLevel = useGameStore((s) => s.state.metaTotalLevel);
  const claimedQuestsLen = useGameStore((s) => s.state.claimedQuests.length);
  const discoveredItems = useGameStore((s) => s.state.discoveredItems);
  const discoveredBaseCount = React.useMemo(
    () => discoveredItems.filter((id) => Boolean(ITEMS[id] && !ITEMS[id].isShiny && !ITEMS[id].isEternal)).length,
    [discoveredItems],
  );
  const collectionPct = Math.round((discoveredBaseCount / Math.max(1, ALL_ITEMS.length)) * 100);
  const view = useGameStore((s) => s.view);
  const setView = useGameStore((s) => s.setView);
  const lastSavedAtUi = useGameStore((s) => s.lastSavedAtUi);
  const saveNow = useGameStore((s) => s.saveNow);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const setShowSaveModal = useGameStore((s) => s.setShowSaveModal);
  const setShowCreditsModal = useGameStore((s) => s.setShowCreditsModal);
  const setShowChangelogModal = useGameStore((s) => s.setShowChangelogModal);
  const updateStatus = useGameStore((s) => s.updateStatus);
  const updateDownloadProgress = useGameStore((s) => s.updateDownloadProgress);
  const checkForUpdates = useGameStore((s) => s.checkForUpdates);
  const downloadAndApplyUpdate = useGameStore((s) => s.downloadAndApplyUpdate);
  const showTitlesModal = useGameStore((s) => s.showTitlesModal);
  const setShowTitlesModal = useGameStore((s) => s.setShowTitlesModal);
  const gameState = useGameStore((s) => s.state);
  const unseenChangelog = hasUnseenChangelog(gameState, APP_VERSION);
  const unseenTitlesCount = (gameState.unseenTitleIds?.length ?? 0) + (gameState.unseenBadgeIds?.length ?? 0);
  const pinnedBadges = useMemo(() => getPinnedBadges(gameState), [gameState]);
  const [showMusicPicker, setShowMusicPicker] = useState(false);
  const [showUpdatePopover, setShowUpdatePopover] = useState(false);
  const [showEventPopover, setShowEventPopover] = useState(false);
  const [updatePopoverPos, setUpdatePopoverPos] = useState<{ top: number; left: number } | null>(null);
  const [musicPopoverPos, setMusicPopoverPos] = useState<{ top: number; left: number } | null>(null);
  const [eventPopoverPos, setEventPopoverPos] = useState<{ top: number; left: number } | null>(null);
  const musicPickerRef = useRef<HTMLDivElement | null>(null);
  const musicPortalRef = useRef<HTMLDivElement | null>(null);
  const updatePopoverRef = useRef<HTMLDivElement | null>(null);
  const updatePortalRef = useRef<HTMLDivElement | null>(null);
  const eventPopoverRef = useRef<HTMLButtonElement | null>(null);
  const eventPortalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!showEventPopover) {
      setEventPopoverPos(null);
      return;
    }
    const updatePos = () => {
      const el = eventPopoverRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setEventPopoverPos({
        top: Math.round(rect.bottom + 8),
        left: Math.max(8, Math.min(Math.round(rect.left), window.innerWidth - 324)),
      });
    };
    updatePos();
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (
        eventPopoverRef.current &&
        !eventPopoverRef.current.contains(t) &&
        (!eventPortalRef.current || !eventPortalRef.current.contains(t))
      ) {
        setShowEventPopover(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowEventPopover(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', updatePos);
    window.addEventListener('scroll', updatePos, true);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', updatePos);
      window.removeEventListener('scroll', updatePos, true);
    };
  }, [showEventPopover]);

  useEffect(() => {
    if (!showUpdatePopover) {
      setUpdatePopoverPos(null);
      return;
    }
    const updatePos = () => {
      const el = updatePopoverRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setUpdatePopoverPos({
        top: Math.round(rect.bottom + 8),
        left: Math.max(8, Math.min(Math.round(rect.left), window.innerWidth - 312)),
      });
    };
    updatePos();
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (
        updatePopoverRef.current &&
        !updatePopoverRef.current.contains(t) &&
        (!updatePortalRef.current || !updatePortalRef.current.contains(t))
      ) {
        setShowUpdatePopover(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowUpdatePopover(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', updatePos);
    window.addEventListener('scroll', updatePos, true);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', updatePos);
      window.removeEventListener('scroll', updatePos, true);
    };
  }, [showUpdatePopover]);

  useEffect(() => {
    if (!showMusicPicker) {
      setMusicPopoverPos(null);
      return;
    }
    const updatePos = () => {
      const el = musicPickerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setMusicPopoverPos({
        top: Math.round(rect.bottom + 6),
        left: Math.max(8, Math.min(Math.round(rect.right - 280), window.innerWidth - 288)),
      });
    };
    updatePos();
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (
        musicPickerRef.current &&
        !musicPickerRef.current.contains(t) &&
        (!musicPortalRef.current || !musicPortalRef.current.contains(t))
      ) {
        setShowMusicPicker(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowMusicPicker(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', updatePos);
    window.addEventListener('scroll', updatePos, true);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', updatePos);
      window.removeEventListener('scroll', updatePos, true);
    };
  }, [showMusicPicker]);
  const unlockedTitlesCount = useMemo(
    () => getUnlockedPublicTitles(gameState).length,
    [
      gameState.totalKills,
      gameState.bossKills,
      gameState.bestKillStreak,
      gameState.personalRecords?.longestKillStreak,
      gameState.personalRecords?.highestDungeonFloor,
      gameState.dungeonBestFloors,
      gameState.rebirthCount,
      gameState.ownedPets.length,
      gameState.discoveredItems.length,
      gameState.shinyFound,
      gameState.eternalFound,
      gameState.gold,
      gameState.totalFarmHarvests,
      gameState.agilityTrialsCompleted,
      gameState.metaTotalLevel,
      gameState.gameMode,
      gameState.hardcoreFallen,
    ],
  );
  const equippedTitle = useMemo(
    () => getEquippedTitle(gameState),
    [gameState.activeTitleId, unlockedTitlesCount],
  );
  const merchantOpen = getMerchantWindow().isOpen;
  const affordableWishlistCount = useMemo(() => {
    const wishlist = gameState.settings.shopWishlist ?? [];
    let count = 0;
    for (const wid of wishlist) {
      const wu = SHOP_UPGRADES.find((x) => x.id === wid);
      if (!wu) continue;
      const cur = (wu.store === 'qol' ? gameState.qolUpgrades : gameState.huntingUpgrades)[wid] ?? 0;
      const bountyOwned = wid === 'qol_auto_switch_loadout' && (gameState.slayerUpgrades.autoSwitchLoadout ?? 0) >= 1;
      if (cur >= wu.maxLevel || bountyOwned) continue;
      const have = wu.currency === 'gold' ? gameState.gold : gameState.huntingTrophies;
      if (have >= upgradeCost(wu, cur)) count += 1;
    }
    return count;
  }, [gameState.settings.shopWishlist, gameState.qolUpgrades, gameState.huntingUpgrades, gameState.slayerUpgrades.autoSwitchLoadout, gameState.gold, gameState.huntingTrophies]);
  const activeRandomEvent = useGameStore((s) => s.state.activeRandomEvent);
  const claimRandomEvent = useGameStore((s) => s.claimRandomEvent);
  const claimWorldEventChallenge = useGameStore((s) => s.claimWorldEventChallenge);
  const [now, setNow] = useState(() => Date.now());
  const [viewport, setViewport] = useState<{ width: number; height: number }>(() => readUnzoomedViewportSize());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    const onResize = () => setViewport(readUnzoomedViewportSize());
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      clearInterval(id);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const { event, remainingMs, attuned } = getActiveWorldEvent(now, worldEventSeedOffset, attunedWorldEventId, rebirthCount);
  const secsAgo = Math.max(0, Math.floor((now - lastSavedAtUi) / 1000));
  const curTheme = THEMES_BY_ID[themeId ?? 'thornkeep'] ?? THEMES[0];

  const cycleTheme = () => {
    const idx = THEMES.findIndex((t) => t.id === curTheme.id);
    const next = THEMES[(idx + 1) % THEMES.length];
    updateSettings({ theme: next.id });
  };

  const curScale = Math.max(0.85, Math.min(1.8, Number(uiScale) || 1));
  const effectiveScale = computeEffectiveUiScale(viewport.width, viewport.height, curScale, autoFitUi);
  const bumpScale = (delta: number) => {
    const next = Math.round(Math.max(0.85, Math.min(1.8, curScale + delta)) * 100) / 100;
    updateSettings({ uiScale: next });
  };
  const rebirthCheck = useMemo(
    () => canRebirth(useGameStore.getState().state),
    [metaTotalLevel, claimedQuestsLen, rebirthCount],
  );
  const rebirthDetails = useMemo(() => {
    const st = useGameStore.getState().state;
    return {
      projectedShards: calculateRebirthShards(st),
      eternalsKept: countOwnedEternalItems(st),
    };
  }, [metaTotalLevel, claimedQuestsLen, rebirthCount, gameState.bossKills, gameState.dungeonBestFloors, gameState.discoveredItems.length, gameState.bank, gameState.inventory]);

  return (
    <header className="titlebar">
      <div className="titlebar-left">
        <div className="titlebar-brand">
          <Sprite spriteKey="app_icon" size={28} alt="Thornkeep" />
          <span>THORNKEEP<span className="titlebar-subtitle">: Age of Embers</span></span>
          <button
            type="button"
            onClick={() => setShowChangelogModal(true)}
            title={`View What's New & Patch Notes (v${APP_VERSION})`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: 0.4,
              padding: '2px 8px',
              borderRadius: 999,
              border: unseenChangelog
                ? '1px solid rgba(255, 219, 128, 0.9)'
                : '1px solid rgba(242, 204, 118, 0.55)',
              background: unseenChangelog
                ? 'rgba(212, 168, 79, 0.26)'
                : 'rgba(212, 168, 79, 0.14)',
              color: '#f2cc76',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              cursor: 'pointer',
            }}
          >
            <span>v{APP_VERSION}</span>
            {unseenChangelog && (
              <>
                <span
                  aria-hidden="true"
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#ffd966',
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontSize: 9, color: '#fff3c4', letterSpacing: 0.5 }}>NEW</span>
              </>
            )}
          </button>
          <div ref={updatePopoverRef} className="titlebar-update-wrap" style={{ position: 'relative', display: 'inline-flex' }}>
            <button
              type="button"
              onClick={() => {
                const nextOpen = !showUpdatePopover;
                setShowUpdatePopover(nextOpen);
                if (nextOpen && !updateStatus && !updateDownloadProgress?.active) {
                  void checkForUpdates();
                }
              }}
              title="Check for Updates (opt-in GitHub Releases check)"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: 0.3,
                padding: '2px 8px',
                borderRadius: 999,
                border: updateStatus?.isNewer
                  ? '1px solid rgba(92, 224, 157, 0.9)'
                  : '1px solid rgba(155, 165, 184, 0.45)',
                background: updateStatus?.isNewer
                  ? 'rgba(52, 194, 125, 0.22)'
                  : 'rgba(20, 24, 34, 0.72)',
                color: updateStatus?.isNewer ? '#7ef0b5' : 'var(--text-dim)',
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
                cursor: 'pointer',
              }}
            >
              <RefreshCw
                size={11}
                style={{
                  animation: updateStatus?.checking ? 'spin 1s linear infinite' : undefined,
                }}
              />
              <span>{updateStatus?.isNewer ? 'Update!' : 'Updates'}</span>
              {updateStatus?.isNewer && (
                <span
                  aria-hidden="true"
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#5ce09d',
                    display: 'inline-block',
                  }}
                />
              )}
            </button>
            {showUpdatePopover && updatePopoverPos && createPortal(
              <div
                ref={updatePortalRef}
                className="titlebar-portal-popover"
                style={{
                  top: updatePopoverPos.top,
                  left: updatePopoverPos.left,
                  width: 300,
                  background: 'var(--bg-panel, #141822)',
                  border: '1px solid var(--border-gold)',
                  borderRadius: 10,
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <strong style={{ fontSize: 12, color: 'var(--gold-bright)' }}>
                    Updates · v{APP_VERSION}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ fontSize: 10.5, padding: '2px 6px' }}
                    onClick={() => setShowUpdatePopover(false)}
                  >
                    ✕
                  </button>
                </div>
                <div
                  style={{
                    fontSize: 11.5,
                    lineHeight: 1.45,
                    color: updateStatus?.isNewer ? '#7ef0b5' : 'var(--text-dim)',
                    fontWeight: 500,
                  }}
                >
                  {updateStatus?.message ?? 'Click Check Again to query GitHub Releases (offline by default).'}
                  {updateStatus?.isNewer && updateStatus.expectedSha256 && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, marginLeft: 6, color: 'var(--text-muted)', fontSize: 10.5 }}>
                      <ShieldCheck size={11} /> SHA-256
                    </span>
                  )}
                </div>
                {updateDownloadProgress && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ fontSize: 11, color: updateDownloadProgress.error ? '#ff7c8a' : '#7cf6ff' }}>
                      {updateDownloadProgress.message}
                    </div>
                    {!updateDownloadProgress.error && (
                      <div className="bar-track" style={{ height: 6 }}>
                        <div
                          className="bar-fill"
                          style={{
                            width: `${updateDownloadProgress.pct}%`,
                            background: 'linear-gradient(90deg, #34c27d, #7cf6ff)',
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={Boolean(updateStatus?.checking || updateDownloadProgress?.active)}
                    onClick={() => void checkForUpdates()}
                  >
                    <RefreshCw size={11} /> {updateStatus?.checking ? 'Checking...' : 'Check Again'}
                  </button>
                  {updateStatus?.isNewer && updateStatus.downloadUrl && updateStatus.assetName && window.thornkeepNative?.downloadAndApplyUpdate && (
                    <button
                      type="button"
                      className="btn btn-sm btn-emerald"
                      disabled={Boolean(updateDownloadProgress?.active)}
                      onClick={() => void downloadAndApplyUpdate()}
                    >
                      <Download size={11} /> {updateStatus.canAutoReplace ? 'Download & Auto-Update' : 'Download Update'}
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
                      <ExternalLink size={11} /> Release Page
                    </button>
                  )}
                </div>
              </div>,
              document.body,
            )}
          </div>
        </div>
        {(() => {
          const slotInfo = getWorldEventSlotInfo(now, worldEventSeedOffset, attunedWorldEventId, rebirthCount);
          const chDef = slotInfo.challengeDef;
          const saved = gameState.worldEventChallenge;
          const chActive = saved && saved.slotKey === slotInfo.slotKey ? saved : null;
          const prog = chActive?.progress ?? 0;
          const claimed = Boolean(chActive?.claimed);
          const ready = isWorldEventChallengeReady(gameState, now);
          return (
            <>
              <button
                ref={eventPopoverRef}
                type="button"
                className="event-pill"
                onClick={() => setShowEventPopover((v) => !v)}
                style={{
                  borderColor: ready ? '#5ce09d' : event.color,
                  color: event.color,
                  cursor: 'pointer',
                  boxShadow: ready ? '0 0 12px rgba(92,224,157,0.45)' : undefined,
                }}
                title="Click for World Event details & 15-min Event Challenge"
              >
                <Sparkles size={12} />
                <span>{attuned ? `✦ ${event.name}` : event.name}</span>
                <span className="tabular" style={{ color: 'var(--text-dim)' }}>
                  {attuned ? 'R4 +25%' : formatDuration(remainingMs)}
                </span>
                {ready && (
                  <span
                    aria-label="Event challenge reward ready"
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: '#5ce09d',
                      boxShadow: '0 0 8px #5ce09d',
                      display: 'inline-block',
                    }}
                  />
                )}
              </button>
              {showEventPopover && eventPopoverPos && createPortal(
                <div
                  ref={eventPortalRef}
                  className="panel titlebar-portal-popover"
                  style={{
                    top: eventPopoverPos.top,
                    left: eventPopoverPos.left,
                    width: 312,
                    padding: 12,
                    borderColor: event.color,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontSize: 13, color: event.color }}>
                      <Sparkles size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                      {event.name}
                    </strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className="badge tabular" style={{ fontSize: 10.5 }}>{formatDuration(remainingMs)}</span>
                      <button type="button" className="btn btn-sm" style={{ padding: '1px 6px', fontSize: 10.5 }} onClick={() => setShowEventPopover(false)}>✕</button>
                    </div>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-dim)', lineHeight: 1.4 }}>
                    {event.description}
                    <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {formatEventEffects(event.modifiers as Record<string, number | undefined>).map((ln) => (
                        <span key={ln} style={{ color: 'var(--text-main)' }}>• {ln}</span>
                      ))}
                    </div>
                  </div>
                  <div className="card" style={{ padding: '8px 10px', borderColor: ready ? '#5ce09d' : 'var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <strong style={{ fontSize: 12, color: ready ? '#7ef0b5' : 'var(--gold-bright)' }}>
                        15m Challenge: {chDef.title}
                      </strong>
                      <span className="tabular" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {Math.min(prog, chDef.target)} / {chDef.target}
                      </span>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>{chDef.objective}</div>
                    <div className="bar-track" style={{ height: 6 }}>
                      <div
                        className="bar-fill"
                        style={{
                          width: `${Math.min(100, (prog / Math.max(1, chDef.target)) * 100)}%`,
                          background: claimed ? '#5ce09d' : `linear-gradient(90deg, ${event.color}, #ffe484)`,
                        }}
                      />
                    </div>
                    <div style={{ fontSize: 11, color: '#ffe484' }}>Reward: {chDef.rewardSummary}</div>
                    {claimed ? (
                      <div style={{ fontSize: 11, color: '#5ce09d', fontWeight: 700 }}>✓ Claimed this rotation</div>
                    ) : ready ? (
                      <button
                        type="button"
                        className="btn btn-sm btn-emerald"
                        onClick={() => claimWorldEventChallenge()}
                      >
                        Claim Event Reward!
                      </button>
                    ) : null}
                  </div>
                </div>,
                document.body,
              )}
            </>
          );
        })()}
        {activeRandomEvent && activeRandomEvent.expiresAtMs > now && (
          <button
            type="button"
            className="titlebar-event-pill"
            onClick={claimRandomEvent}
            title={`Claim Event: ${activeRandomEvent.title} (${activeRandomEvent.rewardLabel})`}
          >
            <Sparkles size={12} />
            <span>Event!</span>
          </button>
        )}
        {rebirthCount >= 4 && (
          <select
            value={attunedWorldEventId ?? ''}
            onChange={(e) => setAttunedWorldEvent(e.target.value || null)}
            title="R4 Leyline Sovereign: Pin any World Event for +25% stronger buffs"
            style={{
              background: 'var(--bg-deep)',
              color: 'var(--gold-bright)',
              border: '1px solid rgba(196,164,250,0.45)',
              borderRadius: 6,
              padding: '3px 6px',
              fontSize: 11.5,
              maxWidth: 130,
            }}
          >
            <option value="">Rotate Events</option>
            {WORLD_EVENTS.map((we) => (
              <option key={we.id} value={we.id}>✦ {we.name}</option>
            ))}
          </select>
        )}
      </div>

      <div className="titlebar-right">
        <Tooltip
          title={equippedTitle ? `Title: «${equippedTitle.label}»` : 'Hero Titles & Badges (T)'}
          subtitle={`Unlocked ${unlockedTitlesCount} / ${PUBLIC_HERO_TITLES.length} titles${pinnedBadges.length > 0 ? ` · ${pinnedBadges.length}/3 badges pinned` : ''}`}
          accent={equippedTitle?.color ?? '#f2cc76'}
          lines={[
            equippedTitle ? `Active Perk: ${equippedTitle.perkLabel}` : 'Equip unlocked titles & pin up to 3 badges from Skill Milestones & prestige feats.',
            ...(pinnedBadges.length > 0 ? [`Pinned Badges: ${pinnedBadges.map((b) => `${b.icon} ${b.label}`).join(' · ')}`] : []),
            unseenTitlesCount > 0 ? `★ ${unseenTitlesCount} new unlock${unseenTitlesCount === 1 ? '' : 's'}!` : 'Click or press T to browse Titles & Badges.',
          ]}
        >
          <button
            type="button"
            className={`titlebar-btn ${equippedTitle?.exclusive ? 'exclusive-shimmer' : ''}`}
            onClick={() => setShowTitlesModal(true)}
            style={{
              borderColor: showTitlesModal
                ? 'var(--gold-bright)'
                : equippedTitle
                  ? `${equippedTitle.color}66`
                  : 'rgba(212,168,79,0.4)',
              background: showTitlesModal
                ? 'rgba(212,168,79,0.22)'
                : equippedTitle
                  ? `${equippedTitle.color}1e`
                  : 'rgba(212,168,79,0.08)',
              color: equippedTitle ? equippedTitle.color : 'var(--text-main)',
              fontWeight: equippedTitle ? 700 : 600,
              position: 'relative',
              maxWidth: 245,
            }}
            aria-label="Open Hero Titles and Badges"
          >
            <Award size={14} style={{ flexShrink: 0 }} />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {equippedTitle ? `«${equippedTitle.label}»` : 'Titles'}
            </span>
            {pinnedBadges.length > 0 && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, flexShrink: 0 }}>
                {pinnedBadges.map((b) => (
                  <span
                    key={b.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 17,
                      height: 17,
                      borderRadius: 4,
                      fontSize: 10.5,
                      border: `1px solid ${b.color}99`,
                      background: `${b.color}24`,
                      color: b.color,
                    }}
                  >
                    {b.icon}
                  </span>
                ))}
              </span>
            )}
            {!equippedTitle && pinnedBadges.length === 0 && (
              <span className="badge tabular badge-gold" style={{ fontSize: 10.5, padding: '1px 5px', flexShrink: 0 }}>
                {unlockedTitlesCount}/{PUBLIC_HERO_TITLES.length}
              </span>
            )}
            {unseenTitlesCount > 0 && (
              <span
                className="badge"
                style={{
                  fontSize: 9.5,
                  padding: '0 4px',
                  background: '#d4a84f',
                  color: '#0e0c12',
                  fontWeight: 800,
                  flexShrink: 0,
                  boxShadow: '0 0 8px rgba(242,204,118,0.8)',
                }}
              >
                NEW
              </span>
            )}
          </button>
        </Tooltip>
        <Tooltip
          title="Shop"
          subtitle="Gold Upgrades, Caravan, Royal Treasury & Artisan Threads"
          accent="#f2cc76"
          lines={[
            merchantOpen
              ? 'Traveling Merchant Caravan is OPEN right now!'
              : affordableWishlistCount > 0
                ? `${affordableWishlistCount} wishlisted upgrade${affordableWishlistCount === 1 ? '' : 's'} affordable!`
                : 'Buy permanent QoL upgrades, Caravan deals, and Royal Treasury offers.',
          ]}
        >
          <button
            type="button"
            className={`titlebar-btn titlebar-shop-btn${view === 'shop' ? ' active' : ''}${merchantOpen || affordableWishlistCount > 0 ? ' shop-live-glow' : ''}`}
            onClick={() => setView('shop')}
            aria-label="Open Shop"
          >
            <Sprite spriteKey="item_gold" size={19} />
            <span>Shop</span>
            {merchantOpen ? (
              <span className="badge badge-safe" style={{ fontSize: 10.5, padding: '1px 5px' }}>
                OPEN
              </span>
            ) : affordableWishlistCount > 0 ? (
              <span className="badge badge-gold tabular" style={{ fontSize: 10.5, padding: '1px 5px' }}>
                ★ {affordableWishlistCount}
              </span>
            ) : null}
          </button>
        </Tooltip>
        <Tooltip
          title="Gameplay Guide (G)"
          subtitle="10-step roadmap & mechanics reference"
          accent="#69c2f2"
          lines={['Quickly browse early-game tips, combat mechanics, loadouts, and rare gear rules.']}
        >
          <button
            type="button"
            className="titlebar-btn"
            onClick={() => setView('guide')}
            style={{
              borderColor: view === 'guide' ? 'var(--gold-bright)' : 'rgba(105,194,242,0.4)',
              background: view === 'guide' ? 'rgba(105,194,242,0.22)' : 'rgba(105,194,242,0.1)',
              color: view === 'guide' ? 'var(--gold-bright)' : '#a8dbf7',
              fontWeight: 600,
            }}
            aria-label="Open Gameplay Guide"
          >
            <Compass size={14} />
            <span>Guide</span>
          </button>
        </Tooltip>
        <Tooltip
          title="Game Wiki (W)"
          subtitle="Searchable live database & encyclopedia"
          accent="#c4a4fa"
          lines={['Search every item, drop source, monster, boss, skill recipe, pet, gem jewel, race, and mechanic.']}
        >
          <button
            type="button"
            className="titlebar-btn"
            onClick={() => setView('wiki')}
            style={{
              borderColor: view === 'wiki' ? 'var(--gold-bright)' : 'rgba(196,164,250,0.42)',
              background: view === 'wiki' ? 'rgba(196,164,250,0.24)' : 'rgba(196,164,250,0.1)',
              color: view === 'wiki' ? 'var(--gold-bright)' : '#dbc8ff',
              fontWeight: 600,
            }}
            aria-label="Open Game Wiki"
          >
            <Library size={14} />
            <span>Wiki</span>
          </button>
        </Tooltip>
        <Tooltip
          title="Collection Log (L)"
          subtitle="Items, Monsters, Bosses, Lucky Table & Skilling Sets"
          accent="#5ce09d"
          lines={['Track discovered items, Bestiary kills, Lucky Drop Table odds, and 8 skilling outfits for 10 permanent milestone buffs.']}
        >
          <button
            type="button"
            className="titlebar-btn"
            onClick={() => setView('collection')}
            style={{
              borderColor: view === 'collection' ? 'var(--gold-bright)' : 'rgba(92,224,157,0.4)',
              background: view === 'collection' ? 'rgba(92,224,157,0.22)' : 'rgba(92,224,157,0.1)',
              color: view === 'collection' ? 'var(--gold-bright)' : '#8ef0bf',
              fontWeight: 600,
            }}
            aria-label="Open Collection Log"
          >
            <BookOpen size={14} />
            <span>Collection</span>
            <span className="badge tabular badge-safe" style={{ fontSize: 10.5, padding: '1px 5px' }}>
              {collectionPct}%
            </span>
          </button>
        </Tooltip>
        {isFeatureUnlocked(gameState, 'stats') && (
        <Tooltip
          title="Stats & Caps (K)"
          subtitle="Breakdowns, diminishing returns & DPS"
          accent="#f2cc76"
          lines={['Inspect every stat source, soft caps, diminishing returns, and live Combat DPS calculations.']}
        >
          <button
            type="button"
            className="titlebar-btn"
            onClick={() => setView('stats')}
            style={{
              borderColor: view === 'stats' ? 'var(--gold-bright)' : 'rgba(242,204,118,0.4)',
              background: view === 'stats' ? 'rgba(242,204,118,0.2)' : 'rgba(242,204,118,0.08)',
              color: view === 'stats' ? 'var(--gold-bright)' : '#f2d9a0',
              fontWeight: 600,
            }}
            aria-label="Open Stats and Caps"
          >
            <BarChart3 size={14} />
            <span>Stats</span>
          </button>
        </Tooltip>
        )}
        {isFeatureUnlocked(gameState, 'rebirth') && (
        <Tooltip
          title="Altar of Rebirth"
          subtitle={
            rebirthCheck.ready
              ? 'READY TO ASCEND!'
              : `Rebirth Tier R${rebirthCount} · ${rebirthShards.toLocaleString()} Shards`
          }
          accent="#c4a4fa"
          lines={[
            {
              text: `Progress: Skills Lv 100 (${rebirthCheck.maxSkillsCount}/${rebirthCheck.totalSkillsCount}) · Quests (${rebirthCheck.questsDone}/${rebirthCheck.questsTotal})`,
              color: rebirthCheck.ready ? '#6ef0b4' : '#f2cc76',
            },
            {
              text: `Projected Ascend: +${rebirthDetails.projectedShards.toLocaleString()} Shards · +18% XP, +15% Gold, +10% Drop, +4% DMG, +5% Double / tier`,
              color: '#c4a4fa',
            },
            `✓ Gear: ∞ Eternal & ❖ Pinnacle Gear (+ Forge ranks · ${rebirthDetails.eternalsKept} owned) & Slot Empowering`,
            '✓ Companions & Titles: Pets, Bond, Incubator & Awakened Pets · Hero Titles & Records · Style Perks',
            '✓ Stores & Currencies: Gold QoL Shop · Sovereign Seals & Vault · Artisan Threads · Talents & Shards',
            '✓ World & Log: Factions & Rep · Bank Tabs · Achievements, Challenges & Collection Log · Checkpoints · Appearance',
            {
              text: '↺ Resets: 23 skill levels (or R5+ headstart), regular Gold, Hunting Store & Trophies, and non-Eternal items — restarts with Care Package.',
              color: '#f28b97',
            },
          ]}
          footer={rebirthCheck.ready ? 'Click to open Altar of Rebirth and ascend!' : 'Click to view Rebirth Altar & R1–R20 milestones.'}
        >
          <button
            type="button"
            className="titlebar-btn"
            onClick={() => setView('rebirth')}
            style={{
              borderColor:
                view === 'rebirth' || rebirthCheck.ready ? 'var(--gold-bright)' : 'rgba(168,130,255,0.45)',
              background:
                view === 'rebirth'
                  ? 'rgba(149,100,237,0.28)'
                  : rebirthCheck.ready
                    ? 'rgba(212,168,79,0.24)'
                    : 'rgba(149,100,237,0.14)',
              color: rebirthCheck.ready ? 'var(--gold-bright)' : '#d8c0ff',
              fontWeight: 700,
            }}
            aria-label="Open Rebirth Altar"
          >
            <Sprite spriteKey="sys_rebirth" size={16} />
            <span>Rebirth</span>
            {(rebirthCheck.ready || rebirthCount > 0) && (
              <span
                className={`badge tabular ${rebirthCheck.ready ? 'badge-gold' : 'badge-violet'}`}
                style={{ fontSize: 11, padding: '1px 5px' }}
              >
                {rebirthCheck.ready ? 'READY' : `R${rebirthCount}`}
              </span>
            )}
          </button>
        </Tooltip>
        )}
        <Tooltip
          title={autoFitUi ? 'UI Size (Auto-Fit Active)' : 'UI Size / Scale'}
          subtitle={
            autoFitUi
              ? `Effective: ${Math.round(effectiveScale * 100)}% (offset ${Math.round(curScale * 100)}%)`
              : `Current scale: ${Math.round(curScale * 100)}%`
          }
          lines={
            autoFitUi
              ? [
                  'Automatically fits the UI to your window size (base 1440×900).',
                  'Use − / + to adjust your fine zoom offset. Toggle Auto-Fit in Settings.',
                ]
              : ['Use − / + to shrink or enlarge all text, icons, sidebars, and buttons.']
          }
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <button
              type="button"
              className="titlebar-btn"
              onClick={() => bumpScale(-0.05)}
              disabled={curScale <= 0.85}
              aria-label="Decrease UI scale by 5%"
              title="Decrease UI scale by 5%"
              style={{ padding: '5px 7px' }}
            >
              <Minus size={13} />
            </button>
            <button
              type="button"
              className="titlebar-btn tabular"
              onClick={() => updateSettings({ uiScale: 1 })}
              aria-label="Reset UI size offset to 100%"
              style={{ padding: '5px 7px' }}
            >
              {autoFitUi ? `Auto ${Math.round(effectiveScale * 100)}%` : `${Math.round(curScale * 100)}%`}
            </button>
            <button
              type="button"
              className="titlebar-btn"
              onClick={() => bumpScale(0.05)}
              disabled={curScale >= 1.8}
              aria-label="Increase UI scale by 5%"
              title="Increase UI scale by 5%"
              style={{ padding: '5px 7px' }}
            >
              <Plus size={13} />
            </button>
          </div>
        </Tooltip>
        <button
          type="button"
          className={`titlebar-btn ${oledBlack ? 'btn-gold' : ''}`}
          onClick={() => updateSettings({ oledBlack: !oledBlack })}
          aria-label="Toggle OLED true black background"
          title="Toggle OLED True Black (#000000) surfaces while keeping your theme accent"
          style={{ padding: '5px 8px', fontSize: 11.5, fontWeight: 700 }}
        >
          OLED
        </button>
        <Tooltip
          title={`Theme: ${curTheme.name}`}
          subtitle={curTheme.description}
          lines={[`Click to cycle through ${THEMES.length} realm themes, or pick a swatch in Saves & Settings.`]}
        >
          <button
            type="button"
            className="titlebar-btn"
            onClick={cycleTheme}
            aria-label="Cycle visual theme"
          >
            <Palette size={14} color="var(--gold-bright)" />
            <span>{curTheme.name.split(' ')[0]}</span>
          </button>
        </Tooltip>
        <button
          type="button"
          className="titlebar-btn"
          onClick={() => void saveNow()}
          title="Save progress now"
        >
          <Save size={14} />
          <span className="tabular">{secsAgo < 5 ? 'Saved' : `Saved ${secsAgo}s`}</span>
        </button>
        <div ref={musicPickerRef} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
          <button
            type="button"
            className="titlebar-btn"
            onClick={() => setShowMusicPicker((v) => !v)}
            aria-label="Open Music Track Picker"
            title={musicEnabled ? `Now Playing: ${MUSIC_TRACKS_BY_ID[musicTrackId]?.name ?? 'Thornkeep Hearth'} — click to choose track` : 'Music Muted — click to open player'}
            style={{ color: musicEnabled ? 'var(--gold-bright)' : undefined }}
          >
            <Music size={15} />
            <span>{musicEnabled ? MUSIC_TRACKS_BY_ID[musicTrackId]?.shortName ?? 'Music' : 'Muted'}</span>
          </button>
          <button
            type="button"
            className="titlebar-btn"
            onClick={cycleNextMusicTrack}
            aria-label="Next music track"
            title="Skip to next music track"
            style={{ padding: '5px 6px' }}
          >
            <SkipForward size={13} />
          </button>
          {showMusicPicker && musicPopoverPos && createPortal(
            <div
              ref={musicPortalRef}
              className="panel titlebar-portal-popover"
              style={{
                top: musicPopoverPos.top,
                left: musicPopoverPos.left,
                width: 280,
                padding: '10px',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 12, color: 'var(--gold-bright)' }}>Soundtrack ({MUSIC_TRACKS.length} Tracks)</strong>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${musicEnabled ? 'btn-emerald' : 'btn-crimson'}`}
                    style={{ fontSize: 10.5, padding: '2px 7px' }}
                    onClick={() => updateSettings({ musicEnabled: !musicEnabled })}
                  >
                    {musicEnabled ? 'ON' : 'Muted'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ fontSize: 10.5, padding: '2px 6px' }}
                    onClick={() => setShowMusicPicker(false)}
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 4 }}>
                {([
                  ['auto_cycle', 'Cycle'],
                  ['shuffle', 'Shuffle'],
                  ['auto_zone', 'Zone'],
                  ['pinned', 'Pin'],
                ] as Array<[MusicPlayMode, string]>).map(([modeId, lbl]) => (
                  <button
                    key={modeId}
                    type="button"
                    className={`btn btn-sm ${(musicPlayMode ?? 'auto_cycle') === modeId ? 'btn-gold' : ''}`}
                    style={{ fontSize: 10.5, padding: '3px 4px', justifyContent: 'center' }}
                    onClick={() => updateSettings({ musicPlayMode: modeId })}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <div style={{ maxHeight: 260, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 3 }}>
                {MUSIC_TRACKS.map((tr) => {
                  const isActive = musicTrackId === tr.id && musicEnabled;
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      className={`btn btn-sm ${isActive ? 'btn-gold' : ''}`}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        padding: '5px 8px',
                        textAlign: 'left',
                        width: '100%',
                        gap: 1,
                      }}
                      onClick={() => updateSettings({ musicTrackId: tr.id, musicEnabled: true })}
                    >
                      <span style={{ fontSize: 12, fontWeight: 700, display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        <span>{tr.name}</span>
                        <span style={{ fontSize: 10, opacity: 0.72, textTransform: 'uppercase' }}>{tr.pattern}</span>
                      </span>
                      <span style={{ fontSize: 10, opacity: 0.78 }}>{tr.moodLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>,
            document.body,
          )}
        </div>
        <button
          type="button"
          className="titlebar-btn"
          onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
          title="Toggle Sound Effects"
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
        <Tooltip
          title="Credits & Hotkeys"
          subtitle="Credits, special thanks & shortcuts"
          accent="#f6d37f"
          lines={['View credits, special thanks, version info, and keyboard shortcuts (Hotkey: ?).']}
        >
          <button
            type="button"
            className="titlebar-btn"
            onClick={() => setShowCreditsModal(true)}
            aria-label="Open Credits and Hotkeys"
            style={{ color: '#f6d37f', padding: '5px 8px' }}
          >
            <HelpCircle size={15} />
          </button>
        </Tooltip>
        <button
          type="button"
          className="titlebar-btn"
          onClick={() => setShowSaveModal(true)}
          title="Saves, Themes & Settings"
        >
          <Settings size={15} />
          <span>Saves</span>
        </button>
      </div>
    </header>
  );
});
