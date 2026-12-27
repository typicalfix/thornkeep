import React, { useEffect } from 'react';
import { AdventureLogView } from './components/AdventureLogView';
import { AgilityView } from './components/AgilityView';
import { AutoLootModal } from './components/AutoLootModal';
import { BankView } from './components/BankView';
import { CharacterCreator } from './components/CharacterCreator';
import { CollectionLogView } from './components/CollectionLogView';
import { CombatView } from './components/CombatView';
import { CultivatingView } from './components/CultivatingView';
import { FactionsView } from './components/FactionsView';
import { ForgeView } from './components/ForgeView';
import { GuideView } from './components/GuideView';
import { HeaderStatusBar } from './components/HeaderStatusBar';
import { HomeView } from './components/HomeView';
import { InventorySidebar } from './components/InventorySidebar';
import { ModalsAndToasts } from './components/Modals';
import { PetsView } from './components/PetsView';
import { PinnedBar } from './components/PinnedBar';
import { QuestsCodexView } from './components/QuestsCodexView';
import { RandomEventBanner } from './components/RandomEventBanner';
import { RebirthView } from './components/RebirthView';
import { ShopView } from './components/ShopView';
import { Sidebar } from './components/Sidebar';
import { SkillView } from './components/SkillView';
import { TitleBar } from './components/TitleBar';
import { useGameStore } from './engine/gameStore';
import { soundEngine } from './engine/soundEngine';
import type { NonCombatSkillId } from './types/game';

export const App: React.FC = () => {
  const {
    state,
    view,
    hydrated,
    showCharacterEditor,
    setView,
    setShowCharacterEditor,
    completeCharacterCreation,
    updateCharacterAppearance,
    initGame,
  } = useGameStore();

  useEffect(() => {
    void initGame();
  }, [initGame]);

  // Apply active UI theme, compact mode & scale on <html> so dialogs & portaled tooltips inherit all
  useEffect(() => {
    document.documentElement.dataset.theme = state.settings.theme ?? 'thornkeep';
    document.documentElement.dataset.compact = state.settings.compactMode ? 'true' : 'false';
    const scale = Math.max(0.85, Math.min(1.4, Number(state.settings.uiScale) || 1));
    document.documentElement.style.setProperty('--ui-scale', String(scale));
    document.documentElement.style.zoom = String(scale);
  }, [state.settings.theme, state.settings.compactMode, state.settings.uiScale]);

  // Unlock Web Audio + start gentle ambient soundtrack on first user gesture
  useEffect(() => {
    const unlock = () => {
      soundEngine.unlockAudio();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Keyboard shortcuts for quick navigation (ignored inside text inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!state.characterCreated || e.ctrlKey || e.altKey || e.metaKey) return;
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
      switch (e.key.toLowerCase()) {
        case 'h': setView('home'); break;
        case 'g': setView('guide'); break;
        case 'c': setView('combat'); break;
        case 'b': setView('bank'); break;
        case 'f': setView('forge'); break;
        case 'm': setView('mining'); break;
        case 's': setView('smithing'); break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.characterCreated, setView]);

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
      case 'quests': return <QuestsCodexView />;
      case 'rebirth': return <RebirthView />;
      case 'cultivating': return <CultivatingView />;
      case 'agility': return <AgilityView />;
      case 'attack':
      case 'strength':
      case 'defence':
      case 'ranged':
      case 'magic':
      case 'hitpoints':
      case 'prayer':
      case 'slayer':
        return <CombatView key="combat-skill" initialTab="zones" />;
      default:
        return <SkillView skillId={view as NonCombatSkillId} />;
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const hasBottomBanner =
    state.characterCreated &&
    (Boolean(state.activeRandomEvent) || state.lastDailyClaimDay !== today);

  return (
    <div className="app-shell" data-has-bottom-banner={hasBottomBanner ? 'true' : 'false'}>
      <TitleBar />
      <div className="workspace">
        <Sidebar />
        <div className="content-col">
          <HeaderStatusBar />
          <PinnedBar />
          <main className="view-scroll">
            {renderView()}
          </main>
          <RandomEventBanner />
        </div>
        <InventorySidebar />
      </div>
      <ModalsAndToasts />
      <AutoLootModal />
      {!state.characterCreated && (
        <CharacterCreator
          mode="create"
          initialName={state.characterName}
          initialAppearance={state.characterAppearance}
          onConfirm={(name, appearance) => completeCharacterCreation(name, appearance, true)}
        />
      )}
      {state.characterCreated && showCharacterEditor && (
        <CharacterCreator
          mode="edit"
          initialName={state.characterName}
          initialAppearance={state.characterAppearance}
          onConfirm={(name, appearance) => updateCharacterAppearance(name, appearance)}
          onCancel={() => setShowCharacterEditor(false)}
        />
      )}
    </div>
  );
};
