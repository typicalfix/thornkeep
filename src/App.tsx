import React, { lazy, Suspense, useEffect } from 'react';
import { HeaderStatusBar } from './components/HeaderStatusBar';
import { HomeView } from './components/HomeView';
import { InventorySidebar } from './components/InventorySidebar';
import { ModalsAndToasts } from './components/Modals';
import { NextGoalBar } from './components/NextGoalBar';
import { PinnedBar } from './components/PinnedBar';
import { RandomEventBanner } from './components/RandomEventBanner';
import { LevelUpBurstOverlay } from './components/LevelUpBurstOverlay';
import { RareDropBanner } from './components/RareDropBanner';
import { Sidebar } from './components/Sidebar';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { TitleBar } from './components/TitleBar';
import { isFeatureUnlocked } from './data/progressionUnlocks';
import { useGameStore } from './engine/gameStore';
import { computeEffectiveUiScale, readUnzoomedViewportSize } from './engine/uiScale';
import { soundEngine } from './engine/soundEngine';
import type { NonCombatSkillId } from './types/game';

// Lazy-load non-initial modals & heavy views so cold start mounts fast and main chunk stays lean
const AutoLootModal = lazy(() => import('./components/AutoLootModal').then((m) => ({ default: m.AutoLootModal })));
const CharacterCreator = lazy(() => import('./components/CharacterCreator').then((m) => ({ default: m.CharacterCreator })));
const SkillView = lazy(() => import('./components/SkillView').then((m) => ({ default: m.SkillView })));

// Lazy-load heavy views so initial launch mounts fast and main chunk stays lean
const AdventureLogView = lazy(() => import('./components/AdventureLogView').then((m) => ({ default: m.AdventureLogView })));
const AgilityView = lazy(() => import('./components/AgilityView').then((m) => ({ default: m.AgilityView })));
const BeastcraftView = lazy(() => import('./components/BeastcraftView').then((m) => ({ default: m.BeastcraftView })));
const BankView = lazy(() => import('./components/BankView').then((m) => ({ default: m.BankView })));
const BlessingsView = lazy(() => import('./components/BlessingsView').then((m) => ({ default: m.BlessingsView })));
const CollectionLogView = lazy(() => import('./components/CollectionLogView').then((m) => ({ default: m.CollectionLogView })));
const CombatView = lazy(() => import('./components/CombatView').then((m) => ({ default: m.CombatView })));
const CultivatingView = lazy(() => import('./components/CultivatingView').then((m) => ({ default: m.CultivatingView })));
const FactionsView = lazy(() => import('./components/FactionsView').then((m) => ({ default: m.FactionsView })));
const ForgeView = lazy(() => import('./components/ForgeView').then((m) => ({ default: m.ForgeView })));
const GuideView = lazy(() => import('./components/GuideView').then((m) => ({ default: m.GuideView })));
const WikiView = lazy(() => import('./components/WikiView').then((m) => ({ default: m.WikiView })));
const PetsView = lazy(() => import('./components/PetsView').then((m) => ({ default: m.PetsView })));
const QuestsCodexView = lazy(() => import('./components/QuestsCodexView').then((m) => ({ default: m.QuestsCodexView })));
const RebirthView = lazy(() => import('./components/RebirthView').then((m) => ({ default: m.RebirthView })));
const SalvagingView = lazy(() => import('./components/SalvagingView').then((m) => ({ default: m.SalvagingView })));
const ShopView = lazy(() => import('./components/ShopView').then((m) => ({ default: m.ShopView })));
const StatsView = lazy(() => import('./components/StatsView').then((m) => ({ default: m.StatsView })));

const CharacterCreatorHost: React.FC = React.memo(() => {
  const characterCreated = useGameStore((s) => s.state.characterCreated);
  const activeSlot = useGameStore((s) => s.state.saveSlot);
  const saveSlots = useGameStore((s) => s.saveSlots);
  const showEmptySlotLanding = useGameStore((s) => s.showEmptySlotLanding);
  const showCharacterEditor = useGameStore((s) => s.showCharacterEditor);
  const characterName = useGameStore((s) => s.state.characterName);
  const characterAppearance = useGameStore((s) => s.state.characterAppearance);
  const completeCharacterCreation = useGameStore((s) => s.completeCharacterCreation);
  const updateCharacterAppearance = useGameStore((s) => s.updateCharacterAppearance);
  const setShowCharacterEditor = useGameStore((s) => s.setShowCharacterEditor);
  const cancelCharacterCreation = useGameStore((s) => s.cancelCharacterCreation);
  const resumeCharacterCreation = useGameStore((s) => s.resumeCharacterCreation);
  const setShowSaveModal = useGameStore((s) => s.setShowSaveModal);

  const hasOtherSaves = saveSlots.some((s) => s.exists && s.slot !== activeSlot);

  if (!characterCreated) {
    if (showEmptySlotLanding) {
      return (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 95,
            background:
              'radial-gradient(ellipse at 30% 20%, rgba(149,100,237,0.14), transparent 50%), radial-gradient(ellipse at 75% 15%, rgba(212,168,79,0.12), transparent 50%), var(--bg-deep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            className="panel"
            style={{
              maxWidth: 480,
              width: '100%',
              padding: '32px 28px',
              textAlign: 'center',
              border: '1px solid var(--border-gold)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <img src="./assets/sprites/branding/app_icon.png" alt="Thornkeep" width={84} height={84} />
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--gold-bright)' }}>
              Thornkeep: Age of Embers
            </h1>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-dim)', lineHeight: 1.5 }}>
              No active hero loaded. Create a new hero, switch save slots, or import a backup save to continue.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
              <button
                type="button"
                className="btn btn-gold"
                style={{ padding: '10px 22px', fontSize: 14 }}
                onClick={resumeCharacterCreation}
              >
                Create New Hero
              </button>
              <button
                type="button"
                className="btn"
                style={{ padding: '10px 18px', fontSize: 14 }}
                onClick={() => setShowSaveModal(true)}
              >
                Saves / Import Save
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <Suspense fallback={null}>
        <CharacterCreator
          mode="create"
          initialName={characterName}
          initialAppearance={characterAppearance}
          hasOtherSaves={hasOtherSaves}
          onOpenSaves={() => setShowSaveModal(true)}
          onCancel={() => void cancelCharacterCreation()}
          onConfirm={(name, appearance, gameMode, raceId) => completeCharacterCreation(name, appearance, true, gameMode, raceId)}
        />
      </Suspense>
    );
  }
  if (showCharacterEditor) {
    return (
      <Suspense fallback={null}>
        <CharacterCreator
          mode="edit"
          initialName={characterName}
          initialAppearance={characterAppearance}
          onConfirm={(name, appearance) => updateCharacterAppearance(name, appearance)}
          onCancel={() => setShowCharacterEditor(false)}
        />
      </Suspense>
    );
  }
  return null;
});

export const App: React.FC = () => {
  const view = useGameStore((s) => s.view);
  const hydrated = useGameStore((s) => s.hydrated);
  const characterCreated = useGameStore((s) => s.state.characterCreated);
  const theme = useGameStore((s) => s.state.settings.theme);
  const oledBlack = useGameStore((s) => s.state.settings.oledBlack);
  const compactMode = useGameStore((s) => s.state.settings.compactMode);
  const highReadability = useGameStore((s) => s.state.settings.highReadability);
  const calmVisuals = useGameStore((s) => Boolean(s.state.settings.calmVisuals));
  const uiScale = useGameStore((s) => s.state.settings.uiScale);
  const autoFitUi = useGameStore((s) => s.state.settings.autoFitUi !== false);
  const sidebarCollapsed = useGameStore((s) => Boolean(s.state.settings.sidebarCollapsed));
  const inventoryCollapsed = useGameStore((s) => Boolean(s.state.settings.inventoryCollapsed));
  const lastDailyClaimDay = useGameStore((s) => s.state.lastDailyClaimDay);
  const setView = useGameStore((s) => s.setView);
  const initGame = useGameStore((s) => s.initGame);
  const [viewport, setViewport] = React.useState<{ width: number; height: number }>(() => readUnzoomedViewportSize());

  useEffect(() => {
    let rafId = 0;
    const onResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const next = readUnzoomedViewportSize();
        setViewport((prev) =>
          Math.abs(prev.width - next.width) < 4 && Math.abs(prev.height - next.height) < 4 ? prev : next,
        );
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    void initGame();
    window.thornkeepNative
      ?.getAppInfo?.()
      .then((info) => {
        if (info?.platform) document.documentElement.dataset.platform = info.platform;
      })
      .catch(() => {});
  }, [initGame]);

  // Apply active UI theme, compact/readability mode & native Electron zoom (fixes tooltip & menu drift!)
  useEffect(() => {
    document.documentElement.dataset.theme = theme ?? 'thornkeep';
    document.documentElement.dataset.oled = oledBlack ? 'true' : 'false';
    document.documentElement.dataset.compact = compactMode ? 'true' : 'false';
    document.documentElement.dataset.readability = highReadability ? 'large' : 'normal';
    document.documentElement.dataset.calmVisuals = calmVisuals ? 'true' : 'false';
    const scale = computeEffectiveUiScale(viewport.width, viewport.height, uiScale, autoFitUi);
    document.documentElement.style.setProperty('--ui-scale', String(scale));
    if (window.thornkeepNative?.setZoomFactor) {
      window.thornkeepNative.setZoomFactor(scale);
      document.documentElement.style.zoom = '';
    } else {
      document.documentElement.style.zoom = String(scale);
    }
  }, [theme, oledBlack, compactMode, highReadability, calmVisuals, uiScale, autoFitUi, viewport.width, viewport.height]);

  // Unlock Web Audio + start gentle ambient soundtrack on first user gesture; respect mute-when-minimized
  useEffect(() => {
    const unlock = () => {
      soundEngine.unlockAudio();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    const onVisibility = () => soundEngine.setWindowHidden(document.hidden);
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Keyboard shortcuts for quick navigation (ignored inside text inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!characterCreated || e.ctrlKey || e.altKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const gs = useGameStore.getState();
      if (e.key.toLowerCase() === 't' && gs.showTitlesModal) {
        gs.setShowTitlesModal(false);
        return;
      }
      if (
        gs.showSaveModal ||
        gs.showAutoLootModal ||
        gs.showCreditsModal ||
        gs.showWelcomeGuideModal ||
        gs.showTitlesModal ||
        gs.showCharacterEditor ||
        document.querySelector('dialog[open]') ||
        document.querySelector('.modal-backdrop')
      ) {
        return;
      }
      if (e.key === '?') {
        gs.setShowCreditsModal(!gs.showCreditsModal);
        return;
      }
      switch (e.key.toLowerCase()) {
        case 'h': setView('home'); break;
        case 'g': setView('guide'); break;
        case 'w': setView('wiki'); break;
        case 'l': setView('collection'); break;
        case 'c': setView('combat'); break;
        case 'b': setView('bank'); break;
        case 'f': if (isFeatureUnlocked(useGameStore.getState().state, 'forge')) setView('forge'); break;
        case 'm': setView('mining'); break;
        case 's': setView('smithing'); break;
        case 'p': setView('prayer'); break;
        case 't': gs.setShowTitlesModal(true); break;
        case 'k': setView('stats'); break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [characterCreated, setView]);

  if (!hydrated) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#090c12',
          color: '#f2cc76',
          fontFamily: 'Georgia, serif',
          gap: 14,
        }}
      >
        <img src="./assets/sprites/branding/app_icon.png" alt="Thornkeep" width={92} height={92} />
        <div style={{ fontSize: 22, letterSpacing: '0.08em' }}>THORNKEEP: Age of Embers</div>
        <div style={{ fontSize: 12.5, color: '#9ba5b8', fontFamily: 'Segoe UI, sans-serif' }}>
          Kindling the realm...
        </div>
      </div>
    );
  }

  const renderView = () => {
    switch (view) {
      case 'home': return <HomeView />;
      case 'guide': return <GuideView />;
      case 'wiki': return <WikiView />;
      case 'combat': return <CombatView key="combat" initialTab="zones" />;
      case 'dungeons': return <CombatView key="dungeons" initialTab="dungeons" />;
      case 'bosses': return <CombatView key="bosses" initialTab="bosses" />;
      case 'bank': return <BankView />;
      case 'forge': return <ForgeView />;
      case 'collection': return <CollectionLogView />;
      case 'log': return <AdventureLogView />;
      case 'shop': return <ShopView />;
      case 'factions': return <FactionsView />;
      case 'pets': return <PetsView />;
      case 'quests': return <QuestsCodexView key="quests" initialTab="quests" />;
      case 'tavern': return <QuestsCodexView key="tavern" initialTab="bounties" />;
      case 'stats': return <StatsView />;
      case 'rebirth': return <RebirthView />;
      case 'cultivating': return <CultivatingView />;
      case 'agility': return <AgilityView />;
      case 'beastcraft': return <BeastcraftView />;
      case 'prayer': return <BlessingsView />;
      case 'salvaging': return <SalvagingView />;
      case 'attack':
      case 'defence':
      case 'ranged':
      case 'magic':
      case 'hitpoints':
      case 'slayer':
        return <CombatView key="combat-skill" initialTab="zones" />;
      default:
        return <SkillView key={view} skillId={view as NonCombatSkillId} />;
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const hasBottomBanner =
    characterCreated &&
    lastDailyClaimDay !== today;

  return (
    <div className="app-shell" data-has-bottom-banner={hasBottomBanner ? 'true' : 'false'}>
      <TitleBar />
      <SnowfallOverlay />
      <div
        className="workspace"
        data-sidebar-collapsed={sidebarCollapsed ? 'true' : 'false'}
        data-inv-collapsed={inventoryCollapsed ? 'true' : 'false'}
        data-narrow-window={viewport.width < 940 ? 'true' : 'false'}
      >
        <Sidebar />
        <div className="content-col">
          <HeaderStatusBar />
          <PinnedBar />
          <NextGoalBar />
          <main className="view-scroll">
            <Suspense
              fallback={
                <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-dim)', fontSize: 13 }}>
                  Loading...
                </div>
              }
            >
              {renderView()}
            </Suspense>
          </main>
          <RandomEventBanner />
          <RareDropBanner />
          <LevelUpBurstOverlay />
        </div>
        <InventorySidebar />
      </div>
      <ModalsAndToasts />
      <Suspense fallback={null}>
        <AutoLootModal />
      </Suspense>
      <CharacterCreatorHost />
    </div>
  );
};
