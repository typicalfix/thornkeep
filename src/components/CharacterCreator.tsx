import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dices, Image as ImageIcon, Layers, Lock, Shuffle, Trash2, Upload, X } from 'lucide-react';
import { getVisiblePortraitFrames, isPortraitFrameUnlocked } from '../data/badges';
import {
  getBossBackdropUnlockHint,
  getBossTintUnlockHint,
  isBossBackdropUnlocked,
  isBossTintUnlocked,
} from '../data/bossCosmetics';
import {
  applyPaintedPreset,
  ARMOR_TINTS,
  DEFAULT_PAINTED_HERO_CONFIG,
  PAINTED_HEADS,
  PAINTED_HERO_PRESETS,
  PAINTED_OUTFITS,
  PORTRAIT_AURAS,
  PORTRAIT_BACKDROPS,
  randomizePaintedHero,
  resolvePaintedHero,
} from '../data/paintedHero';
import { useGameStore } from '../engine/gameStore';
import { GAME_MODES, GAME_MODES_BY_ID } from '../data/gameModes';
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
    src: cached?.fighterUrl ?? res.body.src,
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

// Small thumbnail component that composes each preset on the fly
const PresetCardThumb: React.FC<{ preset: (typeof PAINTED_HERO_PRESETS)[number]; active: boolean; onClick: () => void }> = ({
  preset,
  active,
  onClick,
}) => {
  const tempApp = useMemo<CharacterAppearance>(
    () => ({
      bodyType: preset.bodyType,
      skinTone: '#d4a682',
      hairStyle: 'short',
      hairColor: '#2c221d',
      eyeColor: '#d9a441',
      origin: 'ironclad',
      heroPortraitId: preset.id,
      portraitMode: 'modular',
      paintedHero: preset.config,
    }),
    [preset],
  );
  const { portraitSrc } = useComposedHero(tempApp);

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

type StudioTab = 'presets' | 'heads' | 'armor' | 'backdrop';

interface CharacterCreatorProps {
  mode: 'create' | 'edit';
  initialName: string;
  initialAppearance: CharacterAppearance;
  initialGameMode?: GameModeId;
  hasOtherSaves?: boolean;
  onOpenSaves?: () => void;
  onConfirm: (name: string, appearance: CharacterAppearance, gameMode?: GameModeId) => void;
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
  const frameUnlockSource = mode === 'edit' ? gameState : null;
  const [name, setName] = useState(initialName);
  const [selectedMode, setSelectedMode] = useState<GameModeId>(initialGameMode);
  const [step, setStep] = useState<'setup' | 'customize'>(mode === 'create' ? 'setup' : 'customize');
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const [draft, setDraft] = useState<CharacterAppearance>(() => {
    const resolved = resolvePaintedHero(initialAppearance);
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

  const [tab, setTab] = useState<StudioTab>(mode === 'edit' ? 'presets' : 'heads');
  const [groupFilter, setGroupFilter] = useState<'all' | 'warriors' | 'artisans'>('all');
  const [previewGearStyle, setPreviewGearStyle] = useState<CombatStyle>('melee');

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
  const previewGear = autoOutfitMode === 'off' ? undefined : previewGearStyle;
  const activeModeDef = GAME_MODES_BY_ID[selectedMode] ?? GAME_MODES[0];

  const { portraitSrc, fighterSrc } = useComposedHero(draft, previewGearStyle, previewGear);
  const paintedPreviewOnly = portraitSrc;

  useEffect(() => {
    if (mode === 'create') nameInputRef.current?.focus();
  }, [mode]);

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
  const activePreset = PAINTED_HERO_PRESETS.find((p) => p.id === draft.heroPortraitId);
  const accentColor = activePreset?.accent ?? '#c79a44';
  const visiblePresets =
    groupFilter === 'all'
      ? PAINTED_HERO_PRESETS
      : PAINTED_HERO_PRESETS.filter((p) => p.group === groupFilter);

  const helmHeads = PAINTED_HEADS.filter((h) => h.category === 'helms');
  const faceHeads = PAINTED_HEADS.filter((h) => h.category === 'faces');

  const handleConfirm = () => {
    const finalAppearance: CharacterAppearance = {
      ...draft,
      portraitMode: isCustomMode && draft.customPortraitDataUrl ? 'custom' : 'modular',
      paintedHero: { ...(draft.paintedHero ?? DEFAULT_PAINTED_HERO_CONFIG) },
    };
    onConfirm(name.trim() || 'Wanderer', finalAppearance, mode === 'create' ? selectedMode : undefined);
  };

  const handleQuickStart = () => {
    const randName = RANDOM_HERO_NAMES[Math.floor(Math.random() * RANDOM_HERO_NAMES.length)];
    const randAppearance = randomizePaintedHero({
      ...draft,
      portraitMode: 'modular',
      paintedHero: { ...(draft.paintedHero ?? DEFAULT_PAINTED_HERO_CONFIG) },
    });
    onConfirm(randName, randAppearance, selectedMode);
  };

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
              <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${step === 'setup' ? 'btn-gold' : ''}`}
                  onClick={() => setStep('setup')}
                >
                  1. Name, Mode &amp; Preset
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${step === 'customize' ? 'btn-gold' : ''}`}
                  onClick={() => {
                    setStep('customize');
                    if (tab === 'presets') setTab('heads');
                  }}
                >
                  2. Fine-Tune Look (Optional)
                </button>
              </div>
            ) : (
              <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--text-dim)' }}>
                Hand-painted in Thornkeep&apos;s style. Your fighting sprite updates live with your equipped gear.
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
        <div style={{ display: 'grid', gridTemplateColumns: '344px 1fr', gap: 16, alignItems: 'start' }}>
          {/* LEFT: Dual Synced Previews */}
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

              {/* Combat Fighter */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '1 / 1',
                    borderRadius: 11,
                    overflow: 'hidden',
                    border: '1px solid var(--border-gold)',
                    background: 'radial-gradient(ellipse at 50% 82%, rgba(212,168,79,0.16), rgba(14,12,18,0.95) 68%)',
                    boxShadow: '0 6px 18px rgba(0,0,0,0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <img
                    src={fighterSrc}
                    alt="Combat fighter preview"
                    style={{ width: '96%', height: '96%', objectFit: 'contain', display: 'block' }}
                  />
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Combat Fighter
                </span>
              </div>
            </div>

            {/* Name */}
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
                  padding: '8px 10px',
                  borderRadius: 7,
                  background: 'var(--bg-deep)',
                  border: '1px solid var(--border-gold)',
                  color: 'var(--text-main)',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              />
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setName(RANDOM_HERO_NAMES[Math.floor(Math.random() * RANDOM_HERO_NAMES.length)])}
                title="Random Fantasy Name"
              >
                <Dices size={15} />
              </button>
            </div>

            {/* Build toggle */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center' }}>
                Body Build
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${draft.bodyType === 'masculine' ? 'btn-gold' : ''}`}
                  onClick={() => setDraft((prev) => ({ ...prev, bodyType: 'masculine' }))}
                >
                  Masculine
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${draft.bodyType === 'feminine' ? 'btn-gold' : ''}`}
                  onClick={() => setDraft((prev) => ({ ...prev, bodyType: 'feminine' }))}
                >
                  Feminine
                </button>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setDraft((prev) => randomizePaintedHero(prev))}
            >
              <Shuffle size={14} /> Randomize Hero
            </button>
          </div>

          {/* RIGHT: 2-Step Setup or Customize */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 0 }}>
            {mode === 'create' && step === 'setup' ? (
              <>
                <div className="card" style={{ padding: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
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
                            padding: '9px 10px',
                            borderColor: active ? gm.color : undefined,
                            borderWidth: active ? 2 : 1,
                            background: active ? gm.bg : undefined,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 3,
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
                          <div style={{ fontSize: 11, color: 'var(--text-dim)', lineHeight: 1.3 }}>
                            {gm.tagline}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8, fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {activeModeDef.bullets.map((b) => (
                      <span key={b}>• {b}</span>
                    ))}
                  </div>
                </div>

                <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, fontSize: 12, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Quick Hero Presets
                    </span>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      {([
                        ['all', `All (${PAINTED_HERO_PRESETS.length})`],
                        ['warriors', `Warriors (${PAINTED_HERO_PRESETS.filter((p) => p.group === 'warriors').length})`],
                        ['artisans', `Artisans (${PAINTED_HERO_PRESETS.filter((p) => p.group === 'artisans').length})`],
                      ] as const).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          className={`btn btn-sm ${groupFilter === key ? 'btn-violet' : ''}`}
                          onClick={() => setGroupFilter(key)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 7, maxHeight: 300, overflowY: 'auto', paddingRight: 2 }}>
                    {visiblePresets.map((p) => (
                      <PresetCardThumb
                        key={p.id}
                        preset={p}
                        active={draft.heroPortraitId === p.id && !isCustomMode}
                        onClick={() => setDraft((prev) => applyPaintedPreset(prev, p))}
                      />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(mode === 'edit'
                ? ([
                    ['presets', `Presets (${PAINTED_HERO_PRESETS.length})`],
                    ['heads', `Head & Helm (${PAINTED_HEADS.length})`],
                    ['armor', 'Armor & Tint'],
                    ['backdrop', 'Backdrop & Upload'],
                  ] as const)
                : ([
                    ['heads', `Head & Helm (${PAINTED_HEADS.length})`],
                    ['armor', 'Armor & Tint'],
                    ['backdrop', 'Backdrop & Upload'],
                  ] as const)
              ).map(([id, label]) => (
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

            {tab === 'presets' && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  {([
                    ['all', `All (${PAINTED_HERO_PRESETS.length})`],
                    ['warriors', `Warriors (${PAINTED_HERO_PRESETS.filter((p) => p.group === 'warriors').length})`],
                    ['artisans', `Artisans & Folk (${PAINTED_HERO_PRESETS.filter((p) => p.group === 'artisans').length})`],
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={`btn btn-sm ${groupFilter === key ? 'btn-violet' : ''}`}
                      onClick={() => setGroupFilter(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: 8, maxHeight: 455, overflowY: 'auto', paddingRight: 2 }}>
                  {visiblePresets.map((p) => (
                    <PresetCardThumb
                      key={p.id}
                      preset={p}
                      active={draft.heroPortraitId === p.id && !isCustomMode}
                      onClick={() => setDraft((prev) => applyPaintedPreset(prev, p))}
                    />
                  ))}
                </div>
              </div>
            )}

            {tab === 'heads' && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 12, maxHeight: 500, overflowY: 'auto' }}>
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 7 }}>
                    Helms, Hoods &amp; Hats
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

                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 7 }}>
                    Unhelmeted Faces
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
              </div>
            )}

            {tab === 'armor' && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 14 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '10px 12px', borderRadius: 9, background: 'rgba(212,168,79,0.08)', border: '1px solid var(--border-gold)' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold-bright)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Auto-Outfit by Equipped Gear
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                    Melee gear → <strong>Iron Plate</strong> · Ranged gear → <strong>Ranger Leather</strong> · Magic gear → <strong>Arcane Robes</strong> — each with smooth idle breathing &amp; attack poses!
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
                  {autoOutfitMode !== 'off' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        Preview Style:
                      </span>
                      {([
                        ['melee', 'Melee'],
                        ['ranged', 'Ranged'],
                        ['magic', 'Magic'],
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
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                    {autoOutfitMode === 'off' ? 'Outfit' : 'Fallback / Manual Outfit'} ({draft.bodyType === 'feminine' ? 'Feminine' : 'Masculine'} Build)
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(124px, 1fr))', gap: 8 }}>
                    {PAINTED_OUTFITS.map((o) => {
                      const active = cfg.outfitId === o.id;
                      const bSrc = `./assets/sprites/hero_parts/body_${draft.bodyType === 'feminine' ? 'f' : 'm'}_${o.id}.png`;
                      return (
                        <button
                          key={o.id}
                          type="button"
                          className={`card ${active ? 'active-card' : ''}`}
                          style={{
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, padding: 8,
                            borderColor: active ? 'var(--gold-bright)' : undefined, borderWidth: active ? 2 : 1,
                          }}
                          onClick={() => patchCfg({ outfitId: o.id as PaintedOutfitId })}
                        >
                          <img src={bSrc} alt={o.label} style={{ width: 92, height: 92, objectFit: 'contain' }} />
                          <div style={{ fontSize: 12, fontWeight: 700, color: active ? 'var(--gold-bright)' : 'var(--text-main)' }}>{o.label}</div>
                          <div style={{ fontSize: 10.5, color: 'var(--text-muted)', textAlign: 'center' }}>{o.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Painterly Armor Tint
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${(cfg.matchHelmArmorTint !== false) ? 'btn-emerald' : ''}`}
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

                {cfg.matchHelmArmorTint === false && (PAINTED_HEADS.find((h) => h.id === cfg.headId)?.category === 'helms') && (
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
            )}

            {tab === 'backdrop' && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 14 }}>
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
            )}
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', borderColor: accentColor }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {mode === 'create' && (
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
                {activeModeDef.icon} {activeModeDef.name} — {activeModeDef.tagline}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {onCancel && (
              <button type="button" className="btn" onClick={onCancel}>Cancel</button>
            )}
            {mode === 'create' && (
              <>
                <button type="button" className="btn" onClick={handleQuickStart}>
                  <Shuffle size={14} /> Quick Start (Random)
                </button>
                {step === 'setup' ? (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setStep('customize');
                      if (tab === 'presets') setTab('heads');
                    }}
                  >
                    Fine-Tune Look →
                  </button>
                ) : (
                  <button type="button" className="btn" onClick={() => setStep('setup')}>
                    ← Back to Mode
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              className="btn btn-gold"
              style={{ padding: '10px 24px', fontSize: 14.5 }}
              onClick={handleConfirm}
            >
              {mode === 'create' ? 'Enter Thornkeep' : 'Save Hero'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
