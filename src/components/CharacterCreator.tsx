import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dices, Image as ImageIcon, Layers, Lock, Shuffle, Trash2, Upload, X } from 'lucide-react';
import { getVisiblePortraitFrames, isPortraitFrameUnlocked } from '../data/badges';
import { BATTLEFIELD_AURAS, isBattlefieldAuraUnlocked } from '../data/battlefieldAuras';
import {
  getBossBackdropUnlockHint,
  getBossTintUnlockHint,
  isBossBackdropUnlocked,
  isBossTintUnlocked,
} from '../data/bossCosmetics';
import {
  applyPaintedPreset,
  ARMOR_TINTS,
  COMBAT_HERO_PRESETS,
  DEFAULT_PAINTED_HERO_CONFIG,
  getAvailableHeadsForRace,
  getDefaultFaceForRace,
  getDefaultOutfitForRace,
  getFacesForRace,
  getFacesForRaceAndBuild,
  getHelmsForRace,
  getRaceBodyProportions,
  getUnifiedFighterSrc,
  HEAD_MAP,
  PAINTED_HEADS,
  PAINTED_HERO_PRESETS,
  PAINTED_OUTFITS,
  PORTRAIT_AURAS,
  PORTRAIT_BACKDROPS,
  randomizePaintedHero,
  resolvePaintedHero,
  UNIFIED_FIGHTER_STYLES,
} from '../data/paintedHero';
import { useGameStore } from '../engine/gameStore';
import { GAME_MODES, GAME_MODES_BY_ID } from '../data/gameModes';
import { RACE_LIST, RACES_BY_ID } from '../data/races';
import { RANDOM_HERO_NAMES } from '../data/realmSystems';
import { getCachedHeroComposite, useComposedHero } from '../engine/heroCompositor';
import type {
  ArmorTintId,
  AutoOutfitMode,
  CharacterAppearance,
  CombatStyle,
  GameModeId,
  HeroPortraitId,
  PaintedHeadId,
  PaintedHeroConfig,
  PaintedOutfitId,
  PortraitAuraId,
  PortraitFrameId,
  RaceId,
} from '../types/game';

export const HERO_PORTRAITS: Array<{
  id: HeroPortraitId;
  label: string;
  archetype: string;
  group: 'warriors' | 'artisans';
  bodyType: 'masculine' | 'feminine';
  src: string;
  accent: string;
}> = PAINTED_HERO_PRESETS.map((p) => {
  const head = PAINTED_HEADS.find((h) => h.id === p.config.headId) ?? PAINTED_HEADS[0];
  return {
    id: p.id,
    label: p.label,
    archetype: p.archetype,
    group: p.group,
    bodyType: p.bodyType,
    src: head.src,
    accent: p.accent,
  };
});

export function resolveHeroPortraitSrc(
  appearance: CharacterAppearance,
  fallbackStyle?: 'melee' | 'ranged' | 'magic',
): string {
  if (
    appearance.portraitMode === 'custom' &&
    typeof appearance.customPortraitDataUrl === 'string' &&
    appearance.customPortraitDataUrl.startsWith('data:image/')
  ) {
    return appearance.customPortraitDataUrl;
  }
  const cached = getCachedHeroComposite(appearance, fallbackStyle);
  if (cached) return cached.portraitUrl;
  return resolvePaintedHero(appearance, fallbackStyle).head.src;
}

export function resolveCombatHeroSprite(
  appearance: CharacterAppearance,
  combatStyle: 'melee' | 'ranged' | 'magic',
): { spriteKey: string; src: string } {
  const res = resolvePaintedHero(appearance, combatStyle);
  const cached = getCachedHeroComposite(appearance, combatStyle);
  const feminine = res.bodyType === 'feminine';
  return {
    spriteKey: `hero_combat_${combatStyle}_${feminine ? 'f' : 'm'}`,
    src: cached?.fighterUrl ?? res.fighterSrc,
  };
}

// ============ Custom Image Cropper Helper ============
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

function renderCroppedDataUrl(img: HTMLImageElement, zoom: number, focusY: number): string {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const iw = Math.max(1, img.naturalWidth || img.width);
  const ih = Math.max(1, img.naturalHeight || img.height);
  const baseSide = Math.min(iw, ih);
  const cropSide = baseSide / Math.max(1, Math.min(2.2, zoom));
  const sx = Math.max(0, (iw - cropSide) / 2);
  const maxSy = Math.max(0, ih - cropSide);
  const sy = Math.max(0, Math.min(maxSy, maxSy * Math.max(0, Math.min(1, focusY))));

  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, size, size);

  const webp = canvas.toDataURL('image/webp', 0.86);
  if (webp.startsWith('data:image/webp')) return webp;
  return canvas.toDataURL('image/jpeg', 0.86);
}

function estimateDataUrlKb(dataUrl: string | null | undefined): number {
  if (!dataUrl) return 0;
  const comma = dataUrl.indexOf(',');
  const b64Len = comma >= 0 ? dataUrl.length - comma - 1 : dataUrl.length;
  return Math.max(1, Math.round((b64Len * 3) / 4 / 1024));
}

function randomizeLookKeepingRaceAndBuild(
  current: CharacterAppearance,
  raceId: RaceId,
): CharacterAppearance {
  const bodyType = current.bodyType;
  const available = getAvailableHeadsForRace(raceId);
  const headPool = available.filter((h) => h.category === 'helms' || h.recommendedBuild === bodyType);
  const head = headPool[Math.floor(Math.random() * headPool.length)] ?? available[0];
  const outfit = PAINTED_OUTFITS[Math.floor(Math.random() * PAINTED_OUTFITS.length)];
  const tints = ARMOR_TINTS.filter((t) => !t.bossUnlockId);
  const tint = tints[Math.floor(Math.random() * tints.length)];
  const styles = PORTRAIT_BACKDROPS.styles.filter((s) => !s.bossUnlockId);
  const bgStyle = styles[Math.floor(Math.random() * styles.length)].id;
  const bgColor = PORTRAIT_BACKDROPS.colors[Math.floor(Math.random() * PORTRAIT_BACKDROPS.colors.length)].value;
  const starterFrames: PortraitFrameId[] = ['none', 'iron', 'ember', 'frost', 'void'];
  const portraitFrame = starterFrames[Math.floor(Math.random() * starterFrames.length)];
  const portraitAura = PORTRAIT_AURAS[Math.floor(Math.random() * PORTRAIT_AURAS.length)].id;

  return {
    ...current,
    bodyType,
    portraitMode: 'modular',
    paintedHero: {
      headId: head.id,
      outfitId: outfit.id,
      armorTint: tint.id,
      helmTint: tint.id,
      matchHelmArmorTint: true,
      autoOutfitMode: current.paintedHero?.autoOutfitMode ?? 'both',
      hideHelm: current.paintedHero?.hideHelm,
      showGearHelmOnPortrait: current.paintedHero?.showGearHelmOnPortrait,
      bgStyle,
      bgColor,
      portraitFrame,
      portraitAura,
    },
  };
}

// Small thumbnail component that composes each combat preset using the player's race
const PresetCardThumb: React.FC<{
  preset: (typeof COMBAT_HERO_PRESETS)[number];
  raceId: RaceId;
  active: boolean;
  onClick: () => void;
}> = ({ preset, raceId, active, onClick }) => {
  const tempApp = useMemo<CharacterAppearance>(() => {
    const presetHead = HEAD_MAP.get(preset.config.headId);
    const adaptedHeadId =
      presetHead?.category === 'faces'
        ? getDefaultFaceForRace(raceId, preset.bodyType)
        : preset.config.headId;
    return {
      bodyType: preset.bodyType,
      skinTone: '#d4a682',
      hairStyle: 'short',
      hairColor: '#2c221d',
      eyeColor: '#d9a441',
      origin: 'ironclad',
      heroPortraitId: preset.id,
      portraitMode: 'modular',
      paintedHero: { ...preset.config, headId: adaptedHeadId },
    };
  }, [preset, raceId]);
  const { portraitSrc } = useComposedHero(tempApp, undefined, undefined, undefined, raceId);

  return (
    <button
      type="button"
      className={`card ${active ? 'active-card' : ''}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 5,
        padding: 6,
        cursor: 'pointer',
        borderColor: active ? preset.accent : undefined,
        borderWidth: active ? 2 : 1,
      }}
      onClick={onClick}
    >
      <img
        src={portraitSrc}
        alt={preset.label}
        style={{ width: '100%', aspectRatio: '1 / 1', borderRadius: 7, objectFit: 'cover', display: 'block' }}
      />
      <div style={{ textAlign: 'center', lineHeight: 1.2 }}>
        <div style={{ fontWeight: 700, fontSize: 11.5, color: active ? preset.accent : 'var(--text-main)' }}>
          {preset.label}
        </div>
        <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
          {preset.archetype}
        </div>
      </div>
    </button>
  );
};

type CreateStep = 1 | 2 | 3 | 4;
type StudioTab = 'presets' | 'heads' | 'armor' | 'backdrop';

const CREATE_STEPS: Array<{ num: CreateStep; label: string; short: string }> = [
  { num: 1, label: 'Name & Mode', short: 'Name & Mode' },
  { num: 2, label: 'Race & Build', short: 'Race & Build' },
  { num: 3, label: 'Face, Outfit & Style', short: 'Look & Style' },
  { num: 4, label: 'Review & Enter', short: 'Review' },
];

interface CharacterCreatorProps {
  mode: 'create' | 'edit';
  initialName: string;
  initialAppearance: CharacterAppearance;
  initialGameMode?: GameModeId;
  hasOtherSaves?: boolean;
  onOpenSaves?: () => void;
  onConfirm: (name: string, appearance: CharacterAppearance, gameMode?: GameModeId, raceId?: RaceId) => void;
  onCancel?: () => void;
}

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({
  mode,
  initialName,
  initialAppearance,
  initialGameMode = 'standard',
  hasOtherSaves = false,
  onOpenSaves,
  onConfirm,
  onCancel,
}) => {
  const gameState = useGameStore((s) => s.state);
  const chooseRaceOnce = useGameStore((s) => s.chooseRaceOnce);
  const setBattlefieldAura = useGameStore((s) => s.setBattlefieldAura);
  const frameUnlockSource = mode === 'edit' ? gameState : null;

  const [name, setName] = useState(initialName);
  const [selectedMode, setSelectedMode] = useState<GameModeId>(initialGameMode);
  const [selectedRace, setSelectedRace] = useState<RaceId>(gameState.raceId ?? 'human');
  const [createStep, setCreateStep] = useState<CreateStep>(1);
  const [hasManualOutfit, setHasManualOutfit] = useState(mode === 'edit');
  const [showAllRaceFaces, setShowAllRaceFaces] = useState(false);
  const [showAllPresetBuilds, setShowAllPresetBuilds] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [draft, setDraft] = useState<CharacterAppearance>(() => {
    const resolved = resolvePaintedHero(initialAppearance, { raceId: gameState.raceId ?? 'human' });
    return {
      ...initialAppearance,
      bodyType: resolved.bodyType,
      portraitMode:
        initialAppearance.portraitMode === 'custom' && initialAppearance.customPortraitDataUrl
          ? 'custom'
          : 'modular',
      paintedHero: { ...resolved.config },
      customPortraitDataUrl: initialAppearance.customPortraitDataUrl ?? null,
    };
  });

  const [tab, setTab] = useState<StudioTab>('heads');
  const [previewGearStyle, setPreviewGearStyle] = useState<CombatStyle>('melee');
  const [nameChipOffset, setNameChipOffset] = useState(0);

  // Custom image upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [cropZoom, setCropZoom] = useState(1);
  const [cropFocusY, setCropFocusY] = useState(0.28);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const cfg = draft.paintedHero ?? DEFAULT_PAINTED_HERO_CONFIG;
  const isCustomMode = draft.portraitMode === 'custom';
  const autoOutfitMode: AutoOutfitMode = cfg.autoOutfitMode ?? 'both';
  const previewGear =
    mode === 'create'
      ? undefined
      : autoOutfitMode === 'off'
        ? undefined
        : previewGearStyle;
  const activeModeDef = GAME_MODES_BY_ID[selectedMode] ?? GAME_MODES[0];
  const activeRace: RaceId = mode === 'create' ? selectedRace : (gameState.raceId ?? selectedRace);
  const activeRaceDef = RACES_BY_ID[activeRace];
  const activeRaceProps = getRaceBodyProportions(activeRace);

  const { portraitSrc, fighterSrc } = useComposedHero(
    draft,
    previewGearStyle,
    previewGear,
    undefined,
    activeRace,
  );
  const paintedPreviewOnly = portraitSrc;

  useEffect(() => {
    if (mode === 'create' && createStep === 1) nameInputRef.current?.focus();
  }, [mode, createStep]);

  useEffect(() => {
    if (!onCancel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('dialog[open]')) return;
        e.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const patchCfg = (partial: Partial<PaintedHeroConfig>) => {
    setDraft((prev) => ({
      ...prev,
      paintedHero: { ...(prev.paintedHero ?? DEFAULT_PAINTED_HERO_CONFIG), ...partial },
    }));
  };

  // Switch build and keep current face synced to matching gender/race when wearing a face
  const applyBuildSelection = (nextBuild: 'masculine' | 'feminine') => {
    setDraft((prev) => {
      const prevCfg = prev.paintedHero ?? DEFAULT_PAINTED_HERO_CONFIG;
      const currentHead = HEAD_MAP.get(prevCfg.headId);
      let nextHeadId = prevCfg.headId;
      if (currentHead?.category === 'faces' && currentHead.recommendedBuild !== nextBuild) {
        nextHeadId = getDefaultFaceForRace(activeRace, nextBuild);
      }
      return {
        ...prev,
        bodyType: nextBuild,
        paintedHero: { ...prevCfg, headId: nextHeadId },
      };
    });
  };

  const applyRaceSelection = (raceId: RaceId) => {
    setSelectedRace(raceId);
    setDraft((prev) => {
      const prevCfg = prev.paintedHero ?? DEFAULT_PAINTED_HERO_CONFIG;
      const nextHeadId = !isCustomMode ? getDefaultFaceForRace(raceId, prev.bodyType) : prevCfg.headId;
      const nextOutfitId = !hasManualOutfit ? getDefaultOutfitForRace(raceId) : prevCfg.outfitId;
      return {
        ...prev,
        paintedHero: {
          ...prevCfg,
          headId: nextHeadId,
          outfitId: nextOutfitId,
        },
      };
    });
  };

  // Re-render custom crop whenever zoom/focus changes
  useEffect(() => {
    if (!loadedImage) return;
    try {
      const nextUrl = renderCroppedDataUrl(loadedImage, cropZoom, cropFocusY);
      setDraft((prev) => ({
        ...prev,
        portraitMode: 'custom',
        customPortraitDataUrl: nextUrl,
      }));
      setUploadError(null);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to crop image.');
    }
  }, [loadedImage, cropZoom, cropFocusY]);

  const handleFile = useCallback((file: File | null | undefined) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setUploadError('Please choose a PNG, JPG, WebP, or GIF image.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setUploadError('Image is too large (max 12 MB source file).');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        setUploadError('Could not read the selected image.');
        return;
      }
      const img = new Image();
      img.onload = () => {
        setCropZoom(1);
        setCropFocusY(0.28);
        setLoadedImage(img);
      };
      img.onerror = () => setUploadError('That file could not be decoded as an image.');
      img.src = src;
    };
    reader.onerror = () => setUploadError('Could not read the selected file.');
    reader.readAsDataURL(file);
  }, []);

  const customKb = estimateDataUrlKb(draft.customPortraitDataUrl);
  const accentColor = activeRaceDef.accent ?? '#c79a44';
  const helmHeads = getHelmsForRace(activeRace);
  const allRaceFaces = getFacesForRace(activeRace);
  const faceHeads = getFacesForRaceAndBuild(activeRace, draft.bodyType, showAllRaceFaces);
  const availableHeadCount = helmHeads.length + faceHeads.length;
  const activeHeadDef = HEAD_MAP.get(cfg.headId);
  const activeOutfitMeta = PAINTED_OUTFITS.find((o) => o.id === cfg.outfitId) ?? PAINTED_OUTFITS[0];
  const activeTintMeta = ARMOR_TINTS.find((t) => t.id === cfg.armorTint) ?? ARMOR_TINTS[0];
  const visibleCombatPresets = showAllPresetBuilds
    ? COMBAT_HERO_PRESETS
    : COMBAT_HERO_PRESETS.filter((p) => p.bodyType === draft.bodyType);

  const handleConfirm = () => {
    const finalAppearance: CharacterAppearance = {
      ...draft,
      portraitMode: isCustomMode && draft.customPortraitDataUrl ? 'custom' : 'modular',
      paintedHero: { ...(draft.paintedHero ?? DEFAULT_PAINTED_HERO_CONFIG) },
    };
    onConfirm(
      name.trim() || 'Wanderer',
      finalAppearance,
      mode === 'create' ? selectedMode : undefined,
      mode === 'create' ? selectedRace : undefined,
    );
  };

  const handleQuickStart = () => {
    const randName = RANDOM_HERO_NAMES[Math.floor(Math.random() * RANDOM_HERO_NAMES.length)];
    const randAppearance = randomizePaintedHero(
      {
        ...draft,
        portraitMode: 'modular',
        paintedHero: { ...(draft.paintedHero ?? DEFAULT_PAINTED_HERO_CONFIG) },
      },
      activeRace,
    );
    onConfirm(randName, randAppearance, selectedMode, selectedRace);
  };

  const handleApplyCombatPreset = (preset: (typeof COMBAT_HERO_PRESETS)[number]) => {
    setDraft((prev) => {
      const next = applyPaintedPreset(prev, preset);
      const presetHead = HEAD_MAP.get(preset.config.headId);
      if (presetHead?.category === 'faces') {
        next.paintedHero = {
          ...(next.paintedHero ?? DEFAULT_PAINTED_HERO_CONFIG),
          headId: getDefaultFaceForRace(activeRace, preset.bodyType),
        };
      }
      return next;
    });
    setHasManualOutfit(true);
  };

  const renderNamePicker = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          ref={nameInputRef}
          id="hero-name-input"
          type="text"
          maxLength={24}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Hero name..."
          style={{
            flex: 1,
            minWidth: 0,
            padding: '9px 11px',
            borderRadius: 7,
            background: 'var(--bg-deep)',
            border: '1px solid var(--border-gold)',
            color: 'var(--text-main)',
            fontSize: 14.5,
            fontWeight: 600,
          }}
        />
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => {
            const pool = RANDOM_HERO_NAMES.filter((n) => n !== name);
            setName(pool[Math.floor(Math.random() * pool.length)]);
          }}
          title="Random Fantasy Name"
        >
          <Dices size={15} />
        </button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
        {Array.from({ length: 6 }, (_, i) => RANDOM_HERO_NAMES[(nameChipOffset + i) % RANDOM_HERO_NAMES.length]).map((presetName) => (
          <button
            key={presetName}
            type="button"
            className={`btn btn-sm ${name === presetName ? 'btn-gold' : ''}`}
            style={{ fontSize: 11.5, padding: '3px 8px' }}
            onClick={() => setName(presetName)}
          >
            {presetName}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-sm"
          style={{ fontSize: 11, padding: '3px 7px', color: 'var(--text-muted)' }}
          onClick={() => setNameChipOffset((o) => (o + 6) % RANDOM_HERO_NAMES.length)}
          title={`Cycle preset names (${RANDOM_HERO_NAMES.length} total)`}
        >
          More ↻
        </button>
      </div>
    </div>
  );

  const renderBuildToggle = () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
      <button
        type="button"
        className={`btn btn-sm ${draft.bodyType === 'masculine' ? 'btn-gold' : ''}`}
        onClick={() => applyBuildSelection('masculine')}
      >
        Masculine
      </button>
      <button
        type="button"
        className={`btn btn-sm ${draft.bodyType === 'feminine' ? 'btn-gold' : ''}`}
        onClick={() => applyBuildSelection('feminine')}
      >
        Feminine
      </button>
    </div>
  );

  const renderHeadAndHelmTab = () => (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 12, maxHeight: 460, overflowY: 'auto' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 7 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {activeRaceDef.icon} {activeRaceDef.name} Faces ({faceHeads.length}{showAllRaceFaces ? '' : ` / ${allRaceFaces.length}`})
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: 'var(--text-dim)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showAllRaceFaces}
              onChange={(e) => setShowAllRaceFaces(e.target.checked)}
            />
            <span>Show all {activeRaceDef.name.split(' ').pop()} faces</span>
          </label>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(94px, 1fr))', gap: 8 }}>
          {faceHeads.map((h) => {
            const active = cfg.headId === h.id;
            return (
              <button
                key={h.id}
                type="button"
                className={`card ${active ? 'active-card' : ''}`}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: 6,
                  borderColor: active ? 'var(--gold-bright)' : undefined, borderWidth: active ? 2 : 1,
                }}
                onClick={() => patchCfg({ headId: h.id as PaintedHeadId })}
              >
                <img src={h.src} alt={h.label} style={{ width: 68, height: 68, objectFit: 'contain' }} />
                <span style={{ fontSize: 11, fontWeight: 700, textAlign: 'center', color: active ? 'var(--gold-bright)' : 'var(--text-main)' }}>
                  {h.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 7 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Helms, Hoods &amp; Hats ({helmHeads.length})
          </div>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: 'var(--text-dim)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={Boolean(cfg.showGearHelmOnPortrait)}
              onChange={(e) => patchCfg({ showGearHelmOnPortrait: e.target.checked, hideHelm: false })}
            />
            <span>Show Equipped Helm on Portrait</span>
          </label>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(94px, 1fr))', gap: 8 }}>
          {helmHeads.map((h) => {
            const active = cfg.headId === h.id;
            return (
              <button
                key={h.id}
                type="button"
                className={`card ${active ? 'active-card' : ''}`}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: 6,
                  borderColor: active ? 'var(--gold-bright)' : undefined, borderWidth: active ? 2 : 1,
                }}
                onClick={() => patchCfg({ headId: h.id as PaintedHeadId })}
              >
                <img src={h.src} alt={h.label} style={{ width: 68, height: 68, objectFit: 'contain' }} />
                <span style={{ fontSize: 11, fontWeight: 700, textAlign: 'center', color: active ? 'var(--gold-bright)' : 'var(--text-main)' }}>
                  {h.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderArmorAndTintTab = () => (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 14, maxHeight: 460, overflowY: 'auto' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {autoOutfitMode === 'off' ? 'Combat Fighter Style' : 'Starting / Manual Fighter Style'} ({draft.bodyType === 'feminine' ? 'Feminine' : 'Masculine'} {activeRaceDef.name.split(' ').pop()})
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Unified full-body art — zero seam drift
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10 }}>
          {UNIFIED_FIGHTER_STYLES.map((entry) => {
            const active = resolvePaintedHero(draft, { raceId: activeRace }).fighterStyle === entry.style;
            const fSrc = getUnifiedFighterSrc(activeRace, draft.bodyType, entry.style);
            return (
              <button
                key={entry.style}
                type="button"
                className={`card ${active ? 'active-card' : ''}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  padding: 10,
                  borderColor: active ? 'var(--gold-bright)' : undefined,
                  borderWidth: active ? 2 : 1,
                }}
                onClick={() => {
                  setHasManualOutfit(true);
                  patchCfg({ outfitId: entry.outfitId as PaintedOutfitId });
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: 138,
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    borderRadius: 8,
                    background: 'radial-gradient(ellipse at 50% 88%, rgba(212,168,79,0.14), rgba(14,12,18,0.88) 70%)',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={fSrc}
                    alt={entry.label}
                    style={{ width: '96%', height: '96%', objectFit: 'contain', display: 'block' }}
                  />
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: active ? 'var(--gold-bright)' : 'var(--text-main)' }}>
                  {entry.label}
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)', textAlign: 'center' }}>
                  {entry.desc}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '10px 12px', borderRadius: 9, background: 'rgba(212,168,79,0.08)', border: '1px solid var(--border-gold)' }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Auto-Outfit by Equipped Gear
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
          Melee → <strong>Plate</strong> · Archery → <strong>Leather</strong> · Sorcery → <strong>Robes</strong> (matches equipped gear tint &amp; helm automatically).
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
          {([
            ['off', 'Off (Manual)'],
            ['fighter_only', 'Fighter Only'],
            ['both', 'Portrait + Fighter'],
          ] as const).map(([mKey, mLabel]) => (
            <button
              key={mKey}
              type="button"
              className={`btn btn-sm ${autoOutfitMode === mKey ? 'btn-gold' : ''}`}
              onClick={() => patchCfg({ autoOutfitMode: mKey })}
            >
              {mLabel}
            </button>
          ))}
        </div>
        {mode === 'edit' && autoOutfitMode !== 'off' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Preview Style:
            </span>
            {([
              ['melee', 'Melee'],
              ['ranged', 'Archery'],
              ['magic', 'Sorcery'],
            ] as const).map(([stKey, stLabel]) => (
              <button
                key={stKey}
                type="button"
                className={`btn btn-sm ${previewGearStyle === stKey ? 'btn-violet' : ''}`}
                style={{ fontSize: 11, padding: '2px 8px' }}
                onClick={() => setPreviewGearStyle(stKey)}
              >
                {stLabel}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Painterly Armor Tint
          </div>
          <button
            type="button"
            className={`btn btn-sm ${cfg.matchHelmArmorTint !== false ? 'btn-emerald' : ''}`}
            style={{ fontSize: 11.5 }}
            onClick={() => patchCfg({ matchHelmArmorTint: !(cfg.matchHelmArmorTint !== false) })}
            title="Automatically tints equipped helmets, hoods, and hats to match your armor color."
          >
            Match Helm Color: {cfg.matchHelmArmorTint !== false ? 'ON' : 'OFF'}
          </button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
          {ARMOR_TINTS.map((t) => {
            const unlocked = isBossTintUnlocked(frameUnlockSource, t.id);
            const hint = getBossTintUnlockHint(t.id);
            const active = cfg.armorTint === t.id;
            return (
              <button
                key={t.id}
                type="button"
                disabled={!unlocked}
                title={unlocked ? t.label : `Locked — ${hint ?? 'Defeat World Boss to unlock'}`}
                className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                style={{ display: 'flex', alignItems: 'center', gap: 7, opacity: unlocked ? 1 : 0.55 }}
                onClick={() => patchCfg({ armorTint: t.id as ArmorTintId })}
              >
                <span style={{ width: 14, height: 14, borderRadius: 4, background: t.swatch, border: '1px solid rgba(255,255,255,0.28)' }} />
                {!unlocked && <Lock size={11} />}
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {cfg.matchHelmArmorTint === false && activeHeadDef?.category === 'helms' && (
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
            Separate Helm Tint
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {ARMOR_TINTS.map((t) => {
              const unlocked = isBossTintUnlocked(frameUnlockSource, t.id);
              const hint = getBossTintUnlockHint(t.id);
              const active = (cfg.helmTint ?? cfg.armorTint) === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={!unlocked}
                  title={unlocked ? t.label : `Locked — ${hint ?? 'Defeat World Boss to unlock'}`}
                  className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 7, opacity: unlocked ? 1 : 0.55 }}
                  onClick={() => patchCfg({ helmTint: t.id as ArmorTintId })}
                >
                  <span style={{ width: 14, height: 14, borderRadius: 4, background: t.swatch, border: '1px solid rgba(255,255,255,0.28)' }} />
                  {!unlocked && <Lock size={11} />}
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  const renderBackdropTab = () => (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 14, maxHeight: 460, overflowY: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Portrait Source:
        </span>
        <button
          type="button"
          className={`btn btn-sm ${!isCustomMode ? 'btn-violet' : ''}`}
          onClick={() => setDraft((prev) => ({ ...prev, portraitMode: 'modular' }))}
        >
          <Layers size={13} /> Painted Studio
        </button>
        <button
          type="button"
          className={`btn btn-sm ${isCustomMode ? 'btn-violet' : ''}`}
          onClick={() => setDraft((prev) => ({ ...prev, portraitMode: 'custom' }))}
        >
          <ImageIcon size={13} /> Custom Upload
        </button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Portrait Backdrop Motif
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {PORTRAIT_BACKDROPS.styles.map((s) => {
            const unlocked = isBossBackdropUnlocked(frameUnlockSource, s.id);
            const hint = getBossBackdropUnlockHint(s.id);
            return (
              <button
                key={s.id}
                type="button"
                disabled={!unlocked}
                title={unlocked ? s.label : `Locked — ${hint ?? 'Defeat World Boss to unlock'}`}
                className={`btn btn-sm ${cfg.bgStyle === s.id ? 'btn-gold' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5, opacity: unlocked ? 1 : 0.55 }}
                onClick={() => patchCfg({ bgStyle: s.id })}
              >
                {!unlocked && <Lock size={11} />}
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Backdrop Color
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, alignItems: 'center' }}>
          {PORTRAIT_BACKDROPS.colors.map((sw) => {
            const active = cfg.bgColor.toLowerCase() === sw.value.toLowerCase();
            return (
              <button
                key={sw.value}
                type="button"
                title={sw.label}
                onClick={() => patchCfg({ bgColor: sw.value })}
                style={{
                  width: 26, height: 26, borderRadius: 6, background: sw.value, cursor: 'pointer',
                  border: active ? '2px solid var(--gold-bright)' : '1px solid rgba(255,255,255,0.22)',
                }}
              />
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Ambient Aura
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {PORTRAIT_AURAS.map((au) => {
            const active = (cfg.portraitAura ?? 'none') === au.id;
            return (
              <button
                key={au.id}
                type="button"
                className={`btn btn-sm ${active ? 'btn-violet' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                onClick={() => patchCfg({ portraitAura: au.id as PortraitAuraId })}
              >
                {au.id !== 'none' && (
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: au.color, boxShadow: `0 0 6px ${au.color}` }} />
                )}
                {au.label}
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'edit' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            3D Battlefield Aura (Achievement Unlocks)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {BATTLEFIELD_AURAS.map((au) => {
              const unlocked = isBattlefieldAuraUnlocked(gameState, au.id);
              const active = (gameState.activeBattlefieldAura ?? 'none') === au.id;
              return (
                <button
                  key={au.id}
                  type="button"
                  disabled={!unlocked}
                  title={unlocked ? au.label : `Locked: ${au.requirement}`}
                  className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, opacity: unlocked ? 1 : 0.48 }}
                  onClick={() => setBattlefieldAura(au.id)}
                >
                  {au.id !== 'none' && (
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: au.color, boxShadow: `0 0 6px ${au.color}` }} />
                  )}
                  {!unlocked ? '🔒 ' : ''}{au.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Portrait Frame &amp; Prestige Borders
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {getVisiblePortraitFrames(frameUnlockSource).map((fr) => {
            const unlocked = isPortraitFrameUnlocked(frameUnlockSource, fr.id);
            const active = (cfg.portraitFrame ?? 'none') === fr.id;
            return (
              <button
                key={fr.id}
                type="button"
                disabled={!unlocked}
                title={unlocked ? fr.label : `Locked — ${fr.unlockHint ?? 'Earn badge to unlock'}`}
                className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  opacity: unlocked ? 1 : 0.55,
                  borderColor: active ? fr.accent : `${fr.accent}55`,
                }}
                onClick={() => patchCfg({ portraitFrame: fr.id as PortraitFrameId })}
              >
                <span style={{ width: 10, height: 10, borderRadius: 2, border: `2px solid ${fr.accent}` }} />
                {fr.exclusive ? `✦ ${fr.label}` : fr.label}
                {!unlocked && <Lock size={10} />}
              </button>
            );
          })}
        </div>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '2px 0' }} />

      {/* Custom Portrait Upload */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Optional: Upload Custom Portrait Image (offline, saved locally)
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          style={{ display: 'none' }}
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          style={{
            border: `2px dashed ${dragOver ? 'var(--gold-bright)' : 'var(--border-gold)'}`,
            borderRadius: 10,
            padding: '16px 14px',
            textAlign: 'center',
            cursor: 'pointer',
            background: dragOver ? 'rgba(212,168,79,0.1)' : 'rgba(0,0,0,0.22)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
          }}
        >
          <Upload size={20} color="var(--gold-bright)" />
          <div style={{ fontWeight: 700, fontSize: 13 }}>Click to choose PNG/JPG/WebP/GIF, or drag &amp; drop</div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            Overrides the portrait bust only — your Combat Fighter stays synced!
          </div>
        </div>

        {uploadError && <div style={{ fontSize: 12.5, color: '#ff8a96', fontWeight: 600 }}>{uploadError}</div>}

        {loadedImage && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-dim)' }}>
                <span>Zoom</span><strong className="tabular">{cropZoom.toFixed(2)}×</strong>
              </span>
              <input type="range" min={1} max={2.2} step={0.05} value={cropZoom} onChange={(e) => setCropZoom(parseFloat(e.target.value))} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 12 }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-dim)' }}>
                <span>Vertical Focus</span>
                <strong className="tabular">{cropFocusY < 0.25 ? 'Top' : cropFocusY > 0.7 ? 'Bottom' : 'Center'}</strong>
              </span>
              <input type="range" min={0} max={1} step={0.02} value={cropFocusY} onChange={(e) => setCropFocusY(parseFloat(e.target.value))} />
            </label>
          </div>
        )}

        {draft.customPortraitDataUrl ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8, background: 'rgba(0,0,0,0.28)' }}>
            <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>
              Custom portrait ready · <strong className="tabular" style={{ color: '#5ce09d' }}>~{customKb} KB</strong>
            </span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setLoadedImage(null);
                setDraft((prev) => ({ ...prev, customPortraitDataUrl: null, portraitMode: 'modular' }));
              }}
            >
              <Trash2 size={13} /> Clear
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
            <img src={paintedPreviewOnly} alt="Painted preview" style={{ width: 32, height: 32, borderRadius: 6 }} />
            <span>Using your painted portrait bust</span>
          </div>
        )}
      </div>
    </div>
  );

  const nextStepLabel =
    createStep === 1
      ? 'Next: Race & Build →'
      : createStep === 2
        ? 'Next: Face, Outfit & Style →'
        : 'Next: Review →';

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
        padding: 16,
        overflowY: 'auto',
      }}
    >
      <div
        className="panel"
        style={{
          maxWidth: 1120,
          width: '100%',
          border: '1px solid var(--border-gold)',
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          maxHeight: '95vh',
          overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--gold-bright)' }}>
              {mode === 'create' ? 'Create Your Hero' : 'Customize Hero Look'}
            </h1>
            {mode === 'create' ? (
              <div style={{ display: 'flex', gap: 6, marginTop: 9, flexWrap: 'wrap', alignItems: 'center' }}>
                {CREATE_STEPS.map((st, idx) => {
                  const active = createStep === st.num;
                  const done = createStep > st.num;
                  return (
                    <React.Fragment key={st.num}>
                      <button
                        type="button"
                        className={`btn btn-sm ${active ? 'btn-gold' : done ? 'btn-emerald' : ''}`}
                        style={{ fontSize: 12, padding: '4px 10px' }}
                        onClick={() => setCreateStep(st.num)}
                      >
                        {st.num}. {st.short}
                      </button>
                      {idx < CREATE_STEPS.length - 1 && (
                        <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>›</span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            ) : (
              <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--text-dim)' }}>
                Hand-painted in Thornkeep&apos;s style. Your fighter updates live with your race proportions &amp; equipped gear.
              </p>
            )}
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {mode === 'create' && hasOtherSaves && onOpenSaves && (
              <button type="button" className="btn btn-sm" onClick={onOpenSaves}>
                Switch Save
              </button>
            )}
            {onCancel && (
              <button type="button" className="btn btn-sm" onClick={onCancel} aria-label="Cancel">
                <X size={14} /> Cancel
              </button>
            )}
          </div>
        </div>

        {/* Two-column Studio */}
        <div style={{ display: 'grid', gridTemplateColumns: '328px 1fr', gap: 16, alignItems: 'start' }}>
          {/* LEFT: Persistent Live Preview Rail */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {/* Portrait Bust */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '1 / 1',
                    borderRadius: 11,
                    overflow: 'hidden',
                    border: `2px solid ${accentColor}`,
                    background: 'var(--bg-deep)',
                    boxShadow: '0 6px 18px rgba(0,0,0,0.45)',
                  }}
                >
                  <img
                    src={portraitSrc}
                    alt="Portrait preview"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {isCustomMode ? 'Custom Portrait' : 'Portrait Bust'}
                </span>
              </div>

              {/* Combat Fighter with subtle ground line so race height changes read immediately */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    borderRadius: 11,
                    overflow: 'hidden',
                    border: '1px solid var(--border-gold)',
                    background: 'radial-gradient(ellipse at 50% 84%, rgba(212,168,79,0.16), rgba(14,12,18,0.95) 68%)',
                    boxShadow: '0 6px 18px rgba(0,0,0,0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    aria-hidden
                    style={{
                      position: 'absolute',
                      left: '12%',
                      right: '12%',
                      bottom: '5.5%',
                      height: 1.5,
                      borderRadius: 999,
                      background: 'linear-gradient(90deg, transparent, rgba(212,168,79,0.55), transparent)',
                      pointerEvents: 'none',
                    }}
                  />
                  <img
                    src={fighterSrc}
                    alt="Combat fighter preview"
                    style={{ width: '98%', height: '98%', objectFit: 'contain', display: 'block', position: 'relative' }}
                  />
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Combat Fighter
                </span>
              </div>
            </div>

            {/* Compact Summary Pills */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '8px 10px', borderRadius: 8, background: 'rgba(0,0,0,0.24)', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <strong style={{ fontSize: 13.5, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {name.trim() || 'Wanderer'}
                </strong>
                <span className="badge" style={{ fontSize: 10, color: activeModeDef.color, borderColor: activeModeDef.border, background: activeModeDef.bg }}>
                  {activeModeDef.icon} {activeModeDef.name}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--text-dim)', flexWrap: 'wrap' }}>
                <span style={{ color: activeRaceDef.accent, fontWeight: 600 }}>
                  {activeRaceDef.icon} {activeRaceDef.name}
                </span>
                <span>
                  {draft.bodyType === 'feminine' ? 'Feminine' : 'Masculine'} · {activeRaceProps.buildNote}
                </span>
              </div>
            </div>

            {mode === 'edit' && (
              <>
                {renderNamePicker()}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center' }}>
                    Body Build
                  </div>
                  {renderBuildToggle()}
                </div>
              </>
            )}

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setDraft((prev) => randomizeLookKeepingRaceAndBuild(prev, activeRace))}
            >
              <Shuffle size={14} /> Randomize Look
            </button>
          </div>

          {/* RIGHT: 4-Step Wizard (create) OR Direct Tabbed Studio (edit) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
            {mode === 'create' ? (
              <>
                {createStep === 1 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 9 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 800, fontSize: 12, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          Hero Name
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          You can rename anytime later
                        </span>
                      </div>
                      {renderNamePicker()}
                    </div>

                    <div className="card" style={{ padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9, flexWrap: 'wrap', gap: 6 }}>
                        <span style={{ fontWeight: 800, fontSize: 12, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          Game Mode
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          Locked to this save slot after creation
                        </span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
                        {GAME_MODES.map((gm) => {
                          const active = selectedMode === gm.id;
                          return (
                            <button
                              key={gm.id}
                              type="button"
                              className={`card ${active ? 'active-card' : ''}`}
                              onClick={() => setSelectedMode(gm.id)}
                              style={{
                                textAlign: 'left',
                                cursor: 'pointer',
                                padding: '10px 11px',
                                borderColor: active ? gm.color : undefined,
                                borderWidth: active ? 2 : 1,
                                background: active ? gm.bg : undefined,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 4,
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                                <strong style={{ fontSize: 13, color: active ? gm.color : 'var(--text-main)' }}>
                                  {gm.icon} {gm.name}
                                </strong>
                                {active && (
                                  <span className="badge" style={{ fontSize: 9.5, padding: '0 5px', color: gm.color, borderColor: gm.border, background: gm.bg }}>
                                    ✓
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: 11.5, color: 'var(--text-dim)', lineHeight: 1.3 }}>
                                {gm.tagline}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10, fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {activeModeDef.bullets.map((b) => (
                          <span key={b}>• {b}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {createStep === 2 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div className="card" style={{ padding: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 12, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          Body Build
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          Filters matching armor silhouettes &amp; racial faces automatically
                        </div>
                      </div>
                      <div style={{ width: 240 }}>
                        {renderBuildToggle()}
                      </div>
                    </div>

                    <div className="card" style={{ padding: 14 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
                        <span style={{ fontWeight: 800, fontSize: 12, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          Choose Your Race (Permanent Bonus &amp; Proportions)
                        </span>
                        <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          Permanent &amp; Rebirth-safe
                        </span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 9 }}>
                        {RACE_LIST.map((r) => {
                          const active = selectedRace === r.id;
                          const rp = getRaceBodyProportions(r.id);
                          return (
                            <button
                              key={r.id}
                              type="button"
                              className={`card ${active ? 'active-card' : ''}`}
                              onClick={() => applyRaceSelection(r.id)}
                              style={{
                                textAlign: 'left',
                                cursor: 'pointer',
                                padding: '10px 11px',
                                borderColor: active ? r.accent : undefined,
                                borderWidth: active ? 2 : 1,
                                background: active ? `${r.accent}18` : undefined,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 4,
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                                <strong style={{ fontSize: 13, color: active ? r.accent : 'var(--text-main)' }}>
                                  {r.icon} {r.name}
                                </strong>
                                <span className="badge" style={{ fontSize: 9.5, padding: '1px 6px', color: active ? r.accent : 'var(--text-muted)', borderColor: active ? r.accent : 'var(--border-subtle)' }}>
                                  {rp.buildNote}
                                </span>
                              </div>
                              <div style={{ fontSize: 11, color: r.accent, fontWeight: 600, lineHeight: 1.3 }}>
                                {r.bonusLabel}
                              </div>
                              <div style={{ fontSize: 11, color: 'var(--text-dim)', lineHeight: 1.3 }}>
                                {r.lore}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {createStep === 3 && (
                  <>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {([
                        ['heads', `Portrait (${availableHeadCount})`],
                        ['armor', 'Fighter Style & Tint'],
                        ['backdrop', 'Backdrop & Frame'],
                      ] as const).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          className={`btn btn-sm ${tab === id ? 'btn-gold' : ''}`}
                          onClick={() => setTab(id)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {tab === 'heads' && renderHeadAndHelmTab()}
                    {tab === 'armor' && renderArmorAndTintTab()}
                    {tab === 'backdrop' && renderBackdropTab()}
                  </>
                )}

                {createStep === 4 && (
                  <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                      <h2 style={{ margin: 0, fontSize: 17, color: 'var(--gold-bright)', fontFamily: 'var(--font-display)' }}>
                        Ready to Enter Thornkeep
                      </h2>
                      <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--text-dim)' }}>
                        Review your hero before stepping into the keep. Appearance can be changed anytime — Game Mode and Race are permanent for this save slot.
                      </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
                      <div className="card" style={{ padding: 11, background: 'rgba(0,0,0,0.22)' }}>
                        <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Hero Identity</div>
                        <div style={{ fontSize: 15, fontWeight: 700, marginTop: 3 }}>{name.trim() || 'Wanderer'}</div>
                        <div style={{ fontSize: 11.5, color: activeModeDef.color, marginTop: 3 }}>
                          {activeModeDef.icon} {activeModeDef.name} — {activeModeDef.tagline}
                        </div>
                      </div>

                      <div className="card" style={{ padding: 11, background: 'rgba(0,0,0,0.22)', borderColor: `${activeRaceDef.accent}66` }}>
                        <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Permanent Race</div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: activeRaceDef.accent, marginTop: 3 }}>
                          {activeRaceDef.icon} {activeRaceDef.name}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 3 }}>
                          {activeRaceDef.bonusLabel}
                        </div>
                      </div>

                      <div className="card" style={{ padding: 11, background: 'rgba(0,0,0,0.22)' }}>
                        <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Build &amp; Look</div>
                        <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 3 }}>
                          {draft.bodyType === 'feminine' ? 'Feminine' : 'Masculine'} · {activeRaceProps.buildNote}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-dim)', marginTop: 3 }}>
                          {activeHeadDef?.label ?? 'Custom'} · {activeOutfitMeta.label} ({activeTintMeta.label})
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                          Auto-Outfit: {autoOutfitMode === 'off' ? 'Manual' : autoOutfitMode === 'fighter_only' ? 'Fighter Only' : 'Portrait + Fighter'}
                          {cfg.showGearHelmOnPortrait ? ' · Gear Helm on Portrait' : ' · Face on Portrait'}
                          {cfg.hideHelm ? ' · Helm Hidden' : ''}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {([
                    ['heads', `Portrait (${availableHeadCount})`],
                    ['armor', 'Fighter Style & Tint'],
                    ['backdrop', 'Backdrop & Frame'],
                    ['presets', `Combat Presets (${visibleCombatPresets.length})`],
                  ] as const).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className={`btn btn-sm ${tab === id ? 'btn-gold' : ''}`}
                      onClick={() => setTab(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {tab === 'heads' && renderHeadAndHelmTab()}
                {tab === 'armor' && renderArmorAndTintTab()}
                {tab === 'backdrop' && renderBackdropTab()}

                {tab === 'presets' && (
                  <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 11.5, color: 'var(--text-dim)' }}>
                        Combat presets automatically adapt faces to your race ({activeRaceDef.name}).
                      </span>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: 'var(--text-dim)', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={showAllPresetBuilds}
                          onChange={(e) => setShowAllPresetBuilds(e.target.checked)}
                        />
                        <span>Show both builds</span>
                      </label>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(104px, 1fr))', gap: 8, maxHeight: 410, overflowY: 'auto', paddingRight: 2 }}>
                      {visibleCombatPresets.map((p) => (
                        <PresetCardThumb
                          key={p.id}
                          preset={p}
                          raceId={activeRace}
                          active={draft.heroPortraitId === p.id && !isCustomMode}
                          onClick={() => handleApplyCombatPreset(p)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* One-time legacy race picker in edit mode */}
        {mode === 'edit' && (
          <div className="card" style={{ padding: 10, marginBottom: 2, borderColor: gameState.raceId ? RACES_BY_ID[gameState.raceId]?.accent : 'var(--border-gold)' }}>
            {gameState.raceId && RACES_BY_ID[gameState.raceId] ? (() => {
              const r = RACES_BY_ID[gameState.raceId!];
              return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', fontSize: 12 }}>
                  <strong style={{ color: r.accent }}>{r.icon} {r.name} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(Permanent)</span></strong>
                  <span style={{ color: 'var(--text-dim)' }}>{r.bonusLabel}</span>
                </div>
              );
            })() : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 12, color: 'var(--gold-bright)' }}>One-Time Legacy Gift: Choose Your Permanent Race</strong>
                  <button
                    type="button"
                    className="btn btn-sm btn-gold"
                    onClick={() => {
                      chooseRaceOnce(selectedRace, !isCustomMode);
                      if (!isCustomMode) {
                        patchCfg({ headId: getDefaultFaceForRace(selectedRace, draft.bodyType) });
                      }
                    }}
                  >
                    Lock In {RACES_BY_ID[selectedRace].name}
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 6 }}>
                  {RACE_LIST.map((r) => {
                    const active = selectedRace === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        className={`btn btn-sm ${active ? 'btn-gold' : ''}`}
                        style={{ textAlign: 'left', flexDirection: 'column', alignItems: 'flex-start', gap: 2, padding: '6px 8px', height: 'auto', borderColor: active ? r.accent : undefined }}
                        onClick={() => setSelectedRace(r.id)}
                      >
                        <span style={{ fontWeight: 700, color: active ? r.accent : 'var(--text-main)' }}>{r.icon} {r.name}</span>
                        <span style={{ fontSize: 10, color: 'var(--text-dim)', fontWeight: 400 }}>{r.bonusLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', borderColor: accentColor }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {mode === 'create' ? (
              <span
                className="badge"
                style={{
                  fontSize: 12,
                  padding: '3px 9px',
                  color: activeModeDef.color,
                  borderColor: activeModeDef.border,
                  background: activeModeDef.bg,
                }}
              >
                Step {createStep}/4 · {CREATE_STEPS[createStep - 1].label}
              </span>
            ) : (
              <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                Changes apply immediately across combat, bank, home &amp; save slots.
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {onCancel && (
              <button type="button" className="btn" onClick={onCancel}>Cancel</button>
            )}
            {mode === 'create' ? (
              <>
                {createStep > 1 && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => setCreateStep((s) => Math.max(1, s - 1) as CreateStep)}
                  >
                    ← Back
                  </button>
                )}
                <button type="button" className="btn" onClick={handleQuickStart}>
                  <Shuffle size={14} /> Quick Start (Random)
                </button>
                {createStep < 4 ? (
                  <button
                    type="button"
                    className="btn btn-gold"
                    style={{ padding: '10px 22px', fontSize: 14 }}
                    onClick={() => setCreateStep((s) => Math.min(4, s + 1) as CreateStep)}
                  >
                    {nextStepLabel}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-gold"
                    style={{ padding: '10px 24px', fontSize: 14.5 }}
                    onClick={handleConfirm}
                  >
                    Enter Thornkeep
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                className="btn btn-gold"
                style={{ padding: '10px 24px', fontSize: 14.5 }}
                onClick={handleConfirm}
              >
                Save Hero
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
