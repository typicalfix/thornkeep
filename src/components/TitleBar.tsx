import React, { useEffect, useMemo, useState } from 'react';
import { Award, BookOpen, Compass, HelpCircle, Minus, Music, Palette, Plus, Save, Settings, SkipForward, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { ALL_ITEMS, ITEMS } from '../data/items';
import { getEquippedTitle, getUnlockedTitles, HERO_TITLES } from '../data/titles';
import { getActiveWorldEvent, WORLD_EVENTS } from '../data/realmSystems';
import { THEMES, THEMES_BY_ID } from '../data/themes';
import { APP_VERSION } from '../data/version';
import { formatDuration } from '../data/xp';
import { useGameStore } from '../engine/gameStore';
import { canRebirth } from '../engine/rebirthEngine';
import { MUSIC_TRACKS_BY_ID } from '../engine/soundEngine';
import { Sprite } from './Sprite';
import { Tooltip } from './Tooltip';

function formatEventEffects(mods: Record<string, number | undefined>): string[] {
  const lines: string[] = [];
  if (mods.globalXpPct) lines.push(`+${mods.globalXpPct}% Global XP for all skills & combat`);
  if (mods.masterworkPct) lines.push(`+${mods.masterworkPct}% Artisan Masterwork Chance (pre-refined gear, +50% XP & 2.5× Frenzy)`);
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
  const showTitlesModal = useGameStore((s) => s.showTitlesModal);
  const setShowTitlesModal = useGameStore((s) => s.setShowTitlesModal);
  const gameState = useGameStore((s) => s.state);
  const unseenTitlesCount = gameState.unseenTitleIds?.length ?? 0;
  const unlockedTitlesCount = useMemo(
    () => getUnlockedTitles(gameState).length,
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
  const activeRandomEvent = useGameStore((s) => s.state.activeRandomEvent);
  const claimRandomEvent = useGameStore((s) => s.claimRandomEvent);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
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
  const bumpScale = (delta: number) => {
    const next = Math.round(Math.max(0.85, Math.min(1.8, curScale + delta)) * 100) / 100;
    updateSettings({ uiScale: next });
  };
  const rebirthCheck = useMemo(
    () => canRebirth(useGameStore.getState().state),
    [metaTotalLevel, claimedQuestsLen, rebirthCount],
  );

  return (
    <header className="titlebar">
      <div className="titlebar-left">
        <div className="titlebar-brand">
          <Sprite spriteKey="app_icon" size={26} alt="Thornkeep" />
          <span>THORNKEEP: Age of Embers</span>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: 0.4,
              padding: '2px 7px',
              borderRadius: 999,
              border: '1px solid rgba(242, 204, 118, 0.55)',
              background: 'rgba(212, 168, 79, 0.14)',
              color: '#f2cc76',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
            }}
          >
            v{APP_VERSION}
          </span>
        </div>
        <Tooltip
          title={`World Event: ${event.name}`}
          subtitle={`Active for ${formatDuration(remainingMs)} more`}
          accent={event.color}
          lines={[event.description, ...formatEventEffects(event.modifiers as Record<string, number | undefined>)]}
          footer="World events rotate automatically every 15 minutes across the entire realm."
        >
          <div
            className="event-pill"
            tabIndex={0}
            style={{ borderColor: event.color, color: event.color, cursor: 'help' }}
          >
            <Sparkles size={12} />
            <span>{attuned ? `✦ ${event.name}` : event.name}</span>
            <span className="tabular" style={{ color: 'var(--text-dim)' }}>
              {attuned ? 'R4 +25%' : formatDuration(remainingMs)}
            </span>
          </div>
        </Tooltip>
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
          title={equippedTitle ? `Title: «${equippedTitle.label}»` : 'Hero Titles (T)'}
          subtitle={`Unlocked ${unlockedTitlesCount} / ${HERO_TITLES.length} prestige titles`}
          accent={equippedTitle?.color ?? '#f2cc76'}
          lines={[
            equippedTitle ? `Active Perk: ${equippedTitle.perkLabel}` : 'Equip unlocked titles for tactical perks & collection milestones (5 / 12 / 20 / 28).',
            equippedTitle ? equippedTitle.requirement : 'Unlock titles through combat, skilling, rebirths & game modes.',
            unseenTitlesCount > 0 ? `★ ${unseenTitlesCount} new title${unseenTitlesCount === 1 ? '' : 's'} unlocked!` : 'Click or press T to browse & equip.',
          ]}
        >
          <button
            type="button"
            className="titlebar-btn"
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
              maxWidth: 195,
            }}
            aria-label="Open Hero Titles"
          >
            <Award size={14} style={{ flexShrink: 0 }} />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {equippedTitle ? `«${equippedTitle.label}»` : 'Titles'}
            </span>
            {!equippedTitle && (
              <span className="badge tabular badge-gold" style={{ fontSize: 10.5, padding: '1px 5px', flexShrink: 0 }}>
                {unlockedTitlesCount}/{HERO_TITLES.length}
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
          title="Collection Log (L)"
          subtitle="Items, Monsters, Bosses, Lucky Table & Skilling Sets"
          accent="#5ce09d"
          lines={['Track discovered items, Bestiary kills, Lucky Drop Table odds, and 7 skilling outfits for 10 permanent milestone buffs.']}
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
        <Tooltip
          title="Altar of Rebirth"
          subtitle={
            rebirthCheck.ready
              ? 'READY TO ASCEND!'
              : `Rebirth Tier R${rebirthCount} · ${rebirthShards} Shards`
          }
          accent="#c4a4fa"
          lines={[
            rebirthCheck.ready
              ? 'All skills maxed and all quests claimed — click to ascend for permanent Shards & multipliers!'
              : rebirthCheck.reason,
            'Keeps Pets, House Rep, Hunting Store, Rebirth Talents & Shards permanently.',
          ]}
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
        <Tooltip
          title="UI Size / Scale"
          subtitle={`Current scale: ${Math.round(curScale * 100)}%`}
          lines={['Use − / + to shrink or enlarge all text, icons, sidebars, and buttons.']}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <button
              type="button"
              className="titlebar-btn"
              onClick={() => bumpScale(-0.1)}
              disabled={curScale <= 0.85}
              aria-label="Decrease UI size"
              style={{ padding: '5px 7px' }}
            >
              <Minus size={13} />
            </button>
            <button
              type="button"
              className="titlebar-btn tabular"
              onClick={() => updateSettings({ uiScale: 1 })}
              aria-label="Reset UI size to 100%"
              style={{ padding: '5px 7px' }}
            >
              {Math.round(curScale * 100)}%
            </button>
            <button
              type="button"
              className="titlebar-btn"
              onClick={() => bumpScale(0.1)}
              disabled={curScale >= 1.8}
              aria-label="Increase UI size"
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
        <Tooltip
          title={musicEnabled ? `Now Playing: ${MUSIC_TRACKS_BY_ID[musicTrackId]?.name ?? 'Thornkeep Hearth'}` : 'Music Muted'}
          subtitle={MUSIC_TRACKS_BY_ID[musicTrackId]?.moodLabel}
          lines={[
            `Mode: ${musicPlayMode === 'auto_cycle' ? 'Auto-Cycle (every 3m)' : musicPlayMode === 'auto_zone' ? 'Match Current Zone' : 'Pinned Track'}`,
            'Click to mute/unmute, or press Next (⏭) to switch tracks.',
          ]}
        >
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
            <button
              type="button"
              className="titlebar-btn"
              onClick={() => updateSettings({ musicEnabled: !musicEnabled })}
              aria-label="Toggle Ambient Music"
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
          </div>
        </Tooltip>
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
