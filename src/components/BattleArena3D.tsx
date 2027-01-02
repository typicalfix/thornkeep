import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BATTLEFIELD_AURAS_BY_ID } from '../data/battlefieldAuras';
import { shouldFlipEnemySprite, shouldFlipPetSprite, SPRITE_PATHS } from '../data/spriteMap';
import type { BattlefieldAuraId, CombatStyle, StylePerkFxKind } from '../types/game';

export interface BattleArena3DProps {
  zoneId: string;
  backdropSrc: string;
  heroPortraitSrc: string;
  heroFighterSrc: string;
  heroDisplayMode: 'fighter' | 'portrait';
  heroWeaponSpriteKey?: string | null;
  heroWeaponFilter?: string;
  heroOffhandSpriteKey?: string | null;
  heroOffhandFilter?: string;
  combatStyle: CombatStyle;
  activePet?: { spriteKey: string; spriteFilter?: string; kind: string } | null;
  secondaryPet?: { spriteKey: string; spriteFilter?: string; kind: string } | null;
  enemy?: {
    id: string;
    spriteKey: string;
    spriteFilter?: string;
    style: CombatStyle;
    isBoss: boolean;
    isZoneBoss?: boolean;
    isShiny: boolean;
    isElite?: boolean;
    phase: 1 | 2;
    hpPct: number;
  } | null;
  enemyTelegraph?: string | null;
  calmVisuals?: boolean;
  dropBeamSeq?: number;
  dropBeamTier?: 'chest' | 'unique' | 'emberforged' | 'pet' | 'eternal' | 'pinnacle';
  respawning: boolean;
  overdriveActive: boolean;
  frenzyActive: boolean;
  weatherEnabled?: boolean;
  worldEventId?: string;
  heroBattlefieldAura?: BattlefieldAuraId;
  lastHitSeq: number;
  lastSpecialSeq: number;
  lastHitCrit: boolean;
  lastDamageDealt: number;
  lastPlayerHitSeq: number;
  lastDamageTaken: number;
  lastHealSeq: number;
  lastPetEventSeq: number;
  lastStylePerkSeq?: number;
  lastStylePerkKind?: StylePerkFxKind;
  lastSetProcSeq?: number;
  lastCounterSeq?: number;
  killsThisSession: number;
  onWebGLError?: () => void;
}

type WeatherMode = 'fireflies' | 'mist' | 'cinders' | 'snow' | 'void' | 'cosmic' | 'eclipse' | 'crucible';

interface ZonePalette {
  weatherMode: WeatherMode;
  fogColor: number;
  fogDensity: number;
  ambientColor: number;
  ambientIntensity: number;
  keyColor: number;
  rimColor: number;
  floorTint: number;
  runeColor: number;
  particleColor: number;
  particleColor2: number;
  particleSize: number;
  particleOpacity: number;
  particleRise: number;
}

const ZONE_PALETTES: Record<string, ZonePalette> = {
  zone_woods: {
    weatherMode: 'fireflies',
    fogColor: 0x0c1a16,
    fogDensity: 0.048,
    ambientColor: 0x6ea88b,
    ambientIntensity: 0.95,
    keyColor: 0xdff5c8,
    rimColor: 0x4fd992,
    floorTint: 0x26332c,
    runeColor: 0x52c98d,
    particleColor: 0xd9ff7a,
    particleColor2: 0x8ef5a0,
    particleSize: 0.22,
    particleOpacity: 0.9,
    particleRise: 0.22,
  },
  zone_crypts: {
    weatherMode: 'mist',
    fogColor: 0x0c121b,
    fogDensity: 0.055,
    ambientColor: 0x6c889e,
    ambientIntensity: 0.9,
    keyColor: 0xb7d4ec,
    rimColor: 0x52c4a8,
    floorTint: 0x242a34,
    runeColor: 0x56b9a6,
    particleColor: 0x8ad6cb,
    particleColor2: 0xbadfe8,
    particleSize: 0.17,
    particleOpacity: 0.55,
    particleRise: 0.16,
  },
  zone_citadel: {
    weatherMode: 'cinders',
    fogColor: 0x1e0d0a,
    fogDensity: 0.05,
    ambientColor: 0xa86446,
    ambientIntensity: 0.95,
    keyColor: 0xffba73,
    rimColor: 0xff5a2e,
    floorTint: 0x342320,
    runeColor: 0xf27d3b,
    particleColor: 0xff7a2e,
    particleColor2: 0xffd261,
    particleSize: 0.2,
    particleOpacity: 0.88,
    particleRise: 0.95,
  },
  zone_drake_ridge: {
    weatherMode: 'snow',
    fogColor: 0x0f1624,
    fogDensity: 0.052,
    ambientColor: 0x7a99c4,
    ambientIntensity: 0.95,
    keyColor: 0xd0e6ff,
    rimColor: 0x66b8ff,
    floorTint: 0x262f3d,
    runeColor: 0x69b8f5,
    particleColor: 0xeaf6ff,
    particleColor2: 0xa6d8ff,
    particleSize: 0.17,
    particleOpacity: 0.82,
    particleRise: -0.72,
  },
  zone_void: {
    weatherMode: 'void',
    fogColor: 0x130b20,
    fogDensity: 0.05,
    ambientColor: 0x8a6cb8,
    ambientIntensity: 0.92,
    keyColor: 0xd7b6ff,
    rimColor: 0xa86bff,
    floorTint: 0x241d34,
    runeColor: 0xa064f0,
    particleColor: 0xc88cff,
    particleColor2: 0x8257ff,
    particleSize: 0.21,
    particleOpacity: 0.82,
    particleRise: 0.22,
  },
  zone_sanctum: {
    weatherMode: 'cosmic',
    fogColor: 0x191224,
    fogDensity: 0.045,
    ambientColor: 0xbda3e0,
    ambientIntensity: 1.0,
    keyColor: 0xffe4a8,
    rimColor: 0xc89eff,
    floorTint: 0x2e2638,
    runeColor: 0xe6c16c,
    particleColor: 0xffe9a3,
    particleColor2: 0xd4b5ff,
    particleSize: 0.2,
    particleOpacity: 0.9,
    particleRise: 0.14,
  },
  zone_sundered_throne: {
    weatherMode: 'eclipse',
    fogColor: 0x160c1b,
    fogDensity: 0.048,
    ambientColor: 0x9b72a8,
    ambientIntensity: 0.98,
    keyColor: 0xffd185,
    rimColor: 0xff8a3d,
    floorTint: 0x261d2b,
    runeColor: 0xffb84d,
    particleColor: 0xffc864,
    particleColor2: 0xb975ff,
    particleSize: 0.21,
    particleOpacity: 0.88,
    particleRise: 0.42,
  },
  zone_abyssal_crucible: {
    weatherMode: 'crucible',
    fogColor: 0x1a0814,
    fogDensity: 0.05,
    ambientColor: 0xb05c84,
    ambientIntensity: 0.96,
    keyColor: 0xffa878,
    rimColor: 0xd94dff,
    floorTint: 0x2b1724,
    runeColor: 0xff5e4d,
    particleColor: 0xff5533,
    particleColor2: 0xc966ff,
    particleSize: 0.22,
    particleOpacity: 0.9,
    particleRise: 0.85,
  },
};

function createGroundGlazeTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.34)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.12)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRuneRingTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const c = size / 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.82)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(c, c, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c, c, 92, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a) * 92, c + Math.sin(a) * 92);
      ctx.lineTo(c + Math.cos(a) * 108, c + Math.sin(a) * 108);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.arc(c + Math.cos(a + 0.26) * 100, c + Math.sin(a + 0.26) * 100, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftDotTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.75)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMistTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    const puffs = [
      { x: 0.5, y: 0.55, rx: 0.48, ry: 0.42, a: 0.36 },
      { x: 0.28, y: 0.62, rx: 0.26, ry: 0.34, a: 0.28 },
      { x: 0.72, y: 0.58, rx: 0.26, ry: 0.36, a: 0.26 },
      { x: 0.45, y: 0.44, rx: 0.32, ry: 0.28, a: 0.22 },
    ];
    for (const p of puffs) {
      ctx.save();
      ctx.translate(p.x * w, p.y * h);
      ctx.scale(p.rx * w, p.ry * h);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      grad.addColorStop(0, `rgba(215, 240, 246, ${p.a})`);
      grad.addColorStop(0.55, `rgba(170, 215, 224, ${p.a * 0.42})`);
      grad.addColorStop(1, 'rgba(150, 200, 212, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSlashArcTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.98)';
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 18;
    ctx.lineCap = 'round';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(-18, 0, 96, -Math.PI * 0.44, Math.PI * 0.44);
    ctx.stroke();

    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(255,244,196,0.9)';
    ctx.beginPath();
    ctx.arc(-10, 0, 74, -Math.PI * 0.34, Math.PI * 0.34);
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBeamTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    const hGrad = ctx.createLinearGradient(0, 0, w, 0);
    hGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
    hGrad.addColorStop(0.28, 'rgba(255,255,255,0.34)');
    hGrad.addColorStop(0.5, 'rgba(255,255,255,1)');
    hGrad.addColorStop(0.72, 'rgba(255,255,255,0.34)');
    hGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'destination-in';
    const vGrad = ctx.createLinearGradient(0, h, 0, 0);
    vGrad.addColorStop(0.0, 'rgba(255,255,255,0.0)');
    vGrad.addColorStop(0.07, 'rgba(255,255,255,1.0)');
    vGrad.addColorStop(0.42, 'rgba(255,255,255,0.78)');
    vGrad.addColorStop(0.82, 'rgba(255,255,255,0.22)');
    vGrad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStreakTexture(): THREE.CanvasTexture {
  const w = 192;
  const h = 48;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    const hGrad = ctx.createLinearGradient(0, 0, w, 0);
    hGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
    hGrad.addColorStop(0.55, 'rgba(255,255,255,0.45)');
    hGrad.addColorStop(0.92, 'rgba(255,255,255,1)');
    hGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'destination-in';
    const vGrad = ctx.createLinearGradient(0, 0, 0, h);
    vGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
    vGrad.addColorStop(0.5, 'rgba(255,255,255,1)');
    vGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface BurstParticle {
  mesh: THREE.Sprite;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  gravity: number;
  baseScale: number;
}

interface ProjectileFx {
  group: THREE.Group;
  startX: number;
  startY: number;
  startZ: number;
  endX: number;
  endY: number;
  endZ: number;
  age: number;
  duration: number;
  arcHeight: number;
  color: number;
  onImpact?: () => void;
}

interface SlashFx {
  mesh: THREE.Mesh;
  age: number;
  duration: number;
  startRotZ: number;
  endRotZ: number;
  baseScale: number;
}

interface RingFx {
  mesh: THREE.Mesh;
  age: number;
  duration: number;
  startScale: number;
  endScale: number;
  spin: number;
}

interface LootBeamFx {
  group: THREE.Group;
  age: number;
  duration: number;
  baseWidth: number;
  mats: THREE.MeshBasicMaterial[];
}

const LOOT_BEAM_SPECS: Record<
  NonNullable<BattleArena3DProps['dropBeamTier']>,
  { color: number; coreColor?: number; duration: number; width: number }
> = {
  chest: { color: 0xffd966, duration: 2.0, width: 0.85 },
  unique: { color: 0xffa93a, duration: 2.6, width: 1.05 },
  emberforged: { color: 0xc88cff, coreColor: 0xffe484, duration: 2.7, width: 1.05 },
  pet: { color: 0x5ce09d, duration: 3.0, width: 1.15 },
  eternal: { color: 0x7cf6ff, coreColor: 0xffffff, duration: 3.3, width: 1.25 },
  pinnacle: { color: 0xff7ae0, coreColor: 0xffe484, duration: 3.8, width: 1.45 },
};

export const BattleArena3D: React.FC<BattleArena3DProps> = (props) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef<BattleArena3DProps>(props);
  propsRef.current = props;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'default',
      });
    } catch {
      propsRef.current.onWebGLError?.();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    const initW = Math.max(container.clientWidth, 320);
    const initH = Math.max(container.clientHeight, 260);
    renderer.setSize(initW, initH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      propsRef.current.onWebGLError?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const initPalette = ZONE_PALETTES[propsRef.current.zoneId] ?? ZONE_PALETTES.zone_woods;
    const fog = new THREE.FogExp2(initPalette.fogColor, initPalette.fogDensity);
    scene.fog = fog;
    scene.background = new THREE.Color(initPalette.fogColor);

    const camera = new THREE.PerspectiveCamera(34, initW / initH, 0.1, 80);
    const baseCamPos = new THREE.Vector3(0, 2.15, 8.5);
    const baseLookAt = new THREE.Vector3(0, 1.22, 0);
    camera.position.copy(baseCamPos);
    camera.lookAt(baseLookAt);

    // Texture cache with CSS-filter baking
    const textureCache = new Map<string, THREE.Texture>();
    const imageAspectCache = new Map<string, number>();
    const ownedTextures: THREE.Texture[] = [];
    const loader = new THREE.TextureLoader();

    function applyTexConfig(tex: THREE.Texture) {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
    }

    function getTexture(
      src: string,
      filter: string | undefined,
      onReady?: (tex: THREE.Texture, aspect: number) => void,
    ): THREE.Texture | null {
      if (!src) return null;
      const cleanFilter = filter && filter !== 'none' ? filter.trim() : '';
      const key = `${src}|${cleanFilter}`;
      const cached = textureCache.get(key);
      if (cached) {
        onReady?.(cached, imageAspectCache.get(key) ?? 1);
        return cached;
      }

      if (!cleanFilter) {
        const tex = loader.load(src, (loaded) => {
          if (disposed) {
            loaded.dispose();
            return;
          }
          const img = loaded.image as HTMLImageElement | undefined;
          const aspect = img && img.height > 0 ? img.width / img.height : 1;
          imageAspectCache.set(key, aspect);
          onReady?.(loaded, aspect);
        });
        applyTexConfig(tex);
        textureCache.set(key, tex);
        ownedTextures.push(tex);
        return tex;
      }

      const placeholder = new THREE.Texture();
      textureCache.set(key, placeholder);
      ownedTextures.push(placeholder);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;
        const w = Math.max(1, img.naturalWidth || img.width);
        const h = Math.max(1, img.naturalHeight || img.height);
        const aspect = w / h;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.filter = cleanFilter;
          ctx.drawImage(img, 0, 0, w, h);
        }
        const filteredTex = new THREE.CanvasTexture(canvas);
        applyTexConfig(filteredTex);
        textureCache.set(key, filteredTex);
        imageAspectCache.set(key, aspect);
        ownedTextures.push(filteredTex);
        onReady?.(filteredTex, aspect);
      };
      img.src = src;
      return placeholder;
    }

    // Core procedural textures
    const glazeTex = createGroundGlazeTexture();
    const shadowTex = createShadowTexture();
    const runeTex = createRuneRingTexture();
    const dotTex = createSoftDotTexture();
    const mistTex = createMistTexture();
    const slashTex = createSlashArcTexture();
    const beamTex = createBeamTexture();
    const streakTex = createStreakTexture();
    ownedTextures.push(glazeTex, shadowTex, runeTex, dotTex, mistTex, slashTex, beamTex, streakTex);
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Lighting
    const ambient = new THREE.AmbientLight(initPalette.ambientColor, initPalette.ambientIntensity);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(initPalette.keyColor, 1.45);
    keyLight.position.set(-2.5, 8.5, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(initPalette.rimColor, 2.2, 22);
    rimLight.position.set(0, 3.6, -2.6);
    scene.add(rimLight);

    const heroLight = new THREE.PointLight(0xffd07a, 1.6, 8);
    heroLight.position.set(-2.4, 2.2, 1.2);
    scene.add(heroLight);

    const enemyLight = new THREE.PointLight(0x9b6cff, 1.8, 9);
    enemyLight.position.set(2.4, 2.4, 1.2);
    scene.add(enemyLight);

    // Backdrop (unit plane dynamically cover-scaled to fill 100% of any viewport aspect ratio)
    let backdropAspect = 16 / 9;
    let particleSpreadX = 14;
    const backdropGeo = new THREE.PlaneGeometry(1, 1);
    const backdropMat = new THREE.MeshBasicMaterial({
      color: 0xdbe0ec,
      fog: false,
    });
    const backdropMesh = new THREE.Mesh(backdropGeo, backdropMat);
    backdropMesh.position.set(0, 0.72, -4.9);
    scene.add(backdropMesh);

    // Seamless translucent radial ground glaze so fighters sit grounded directly on the painted terrain
    const floorGeo = new THREE.PlaneGeometry(14, 7.5);
    const floorMat = new THREE.MeshBasicMaterial({
      map: glazeTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, 0.002, 0.1);
    scene.add(floorMesh);

    // Center Arena Rune Circle
    const centerRuneGeo = new THREE.PlaneGeometry(6.8, 6.8);
    const centerRuneMat = new THREE.MeshBasicMaterial({
      map: runeTex,
      color: initPalette.runeColor,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const centerRune = new THREE.Mesh(centerRuneGeo, centerRuneMat);
    centerRune.rotation.x = -Math.PI / 2;
    centerRune.position.set(0, 0.015, 0.1);
    scene.add(centerRune);

    // Contact shadows helper
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    const shadowMaterials: THREE.MeshBasicMaterial[] = [];
    function makeShadow(sx: number, sz: number): THREE.Mesh {
      const m = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      });
      shadowMaterials.push(m);
      const mesh = new THREE.Mesh(shadowGeo, m);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, 0.02, 0);
      mesh.scale.set(sx, sz, 1);
      scene.add(mesh);
      return mesh;
    }

    // Bespoke Zone Weather & Atmosphere Particles (per-vertex colors, zero per-frame allocations)
    const AMBIENT_COUNT = 84;
    const ambPositions = new Float32Array(AMBIENT_COUNT * 3);
    const ambColors = new Float32Array(AMBIENT_COUNT * 3);
    const ambSpeeds = new Float32Array(AMBIENT_COUNT);
    const ambPhases = new Float32Array(AMBIENT_COUNT);
    const ambSeeds = new Float32Array(AMBIENT_COUNT);
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      ambPositions[i * 3] = (Math.random() - 0.5) * 14;
      ambPositions[i * 3 + 1] = Math.random() * 4.5 + 0.12;
      ambPositions[i * 3 + 2] = (Math.random() - 0.5) * 7.5 - 0.5;
      ambSpeeds[i] = 0.5 + Math.random() * 0.95;
      ambPhases[i] = Math.random() * Math.PI * 2;
      ambSeeds[i] = Math.random();
      ambColors[i * 3] = 1;
      ambColors[i * 3 + 1] = 1;
      ambColors[i * 3 + 2] = 1;
    }
    const ambGeo = new THREE.BufferGeometry();
    ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPositions, 3));
    ambGeo.setAttribute('color', new THREE.BufferAttribute(ambColors, 3));
    const ambMat = new THREE.PointsMaterial({
      map: dotTex,
      color: 0xffffff,
      vertexColors: true,
      size: initPalette.particleSize,
      transparent: true,
      opacity: initPalette.particleOpacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ambientPoints = new THREE.Points(ambGeo, ambMat);
    scene.add(ambientPoints);

    // Sunken Bone Crypts drifting ground mist clouds
    const MIST_COUNT = 10;
    const mistSprites: Array<{ sprite: THREE.Sprite; speed: number; baseY: number; phase: number; baseOpacity: number }> = [];
    for (let i = 0; i < MIST_COUNT; i++) {
      const baseOpacity = 0.14 + Math.random() * 0.1;
      const mat = new THREE.SpriteMaterial({
        map: mistTex,
        color: 0x9cd4dc,
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      const scaleW = 4.4 + Math.random() * 2.4;
      const scaleH = 1.1 + Math.random() * 0.6;
      const baseY = 0.25 + Math.random() * 0.6;
      sp.position.set((Math.random() - 0.5) * 16, baseY, -1.8 + Math.random() * 3.6);
      sp.scale.set(scaleW, scaleH, 1);
      sp.visible = initPalette.weatherMode === 'mist';
      scene.add(sp);
      mistSprites.push({
        sprite: sp,
        speed: 0.35 + Math.random() * 0.45,
        baseY,
        phase: Math.random() * Math.PI * 2,
        baseOpacity,
      });
    }

    // ✦ Emberborn Golden Aura Motes orbiting around rare spawned monsters
    const EMBERBORN_COUNT = 24;
    const ebPositions = new Float32Array(EMBERBORN_COUNT * 3);
    const ebAngles = new Float32Array(EMBERBORN_COUNT);
    const ebRadii = new Float32Array(EMBERBORN_COUNT);
    const ebHeights = new Float32Array(EMBERBORN_COUNT);
    const ebSpeeds = new Float32Array(EMBERBORN_COUNT);
    for (let i = 0; i < EMBERBORN_COUNT; i++) {
      ebAngles[i] = Math.random() * Math.PI * 2;
      ebRadii[i] = 0.72 + Math.random() * 0.78;
      ebHeights[i] = Math.random() * 2.4;
      ebSpeeds[i] = 0.8 + Math.random() * 1.15;
    }
    const emberbornGeo = new THREE.BufferGeometry();
    emberbornGeo.setAttribute('position', new THREE.BufferAttribute(ebPositions, 3));
    const emberbornMat = new THREE.PointsMaterial({
      map: dotTex,
      color: 0xffe484,
      size: 0.2,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const emberbornPoints = new THREE.Points(emberbornGeo, emberbornMat);
    emberbornPoints.visible = false;
    scene.add(emberbornPoints);

    // Interactive World Event 3D Weather Overlay (28 lightweight particles)
    const EVENT_WX_COUNT = 28;
    const evWxPositions = new Float32Array(EVENT_WX_COUNT * 3);
    const evWxSpeeds = new Float32Array(EVENT_WX_COUNT);
    const evWxPhases = new Float32Array(EVENT_WX_COUNT);
    for (let i = 0; i < EVENT_WX_COUNT; i++) {
      evWxPositions[i * 3] = (Math.random() - 0.5) * 16;
      evWxPositions[i * 3 + 1] = Math.random() * 5.2;
      evWxPositions[i * 3 + 2] = -2.2 + Math.random() * 4.4;
      evWxSpeeds[i] = 0.45 + Math.random() * 0.7;
      evWxPhases[i] = Math.random() * Math.PI * 2;
    }
    const eventWeatherGeo = new THREE.BufferGeometry();
    eventWeatherGeo.setAttribute('position', new THREE.BufferAttribute(evWxPositions, 3));
    const eventWeatherMat = new THREE.PointsMaterial({
      map: dotTex,
      color: 0xffd56b,
      size: 0.24,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const eventWeatherPoints = new THREE.Points(eventWeatherGeo, eventWeatherMat);
    eventWeatherPoints.visible = false;
    scene.add(eventWeatherPoints);

    // Pre-allocated scratch colors for zero-GC per-frame lighting & weather blending
    const tmpColorA = new THREE.Color();
    const tmpColorB = new THREE.Color();
    const baseColor1 = new THREE.Color(initPalette.particleColor);
    const baseColor2 = new THREE.Color(initPalette.particleColor2);
    const enrageFog = new THREE.Color(0x230812);
    const enrageAmb = new THREE.Color(0xc4586a);
    const enrageKey = new THREE.Color(0xff9aa8);
    const enrageRim = new THREE.Color(0xff2e55);
    const enrageRune = new THREE.Color(0xff3864);
    const baseBackdrop = new THREE.Color(0xdbe0ec);
    const enrageBackdrop = new THREE.Color(0xe2b2ba);
    const enrageParticle = new THREE.Color(0xff5268);
    const mistBaseColor = new THREE.Color(0x9cd4dc);
    const mistEnrageColor = new THREE.Color(0xc78aa0);

    // ================= HERO GROUP =================
    const HERO_HOME = new THREE.Vector3(-2.35, 1.24, 0.15);
    const heroGroup = new THREE.Group();
    heroGroup.position.copy(HERO_HOME);
    scene.add(heroGroup);

    const heroAuraMat = new THREE.MeshBasicMaterial({
      map: dotTex,
      color: 0xd4a84f,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const heroAura = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), heroAuraMat);
    heroAura.position.set(0, 0, -0.09);
    heroGroup.add(heroAura);

    const heroFrameMat = new THREE.MeshStandardMaterial({
      color: 0xd9a84e,
      metalness: 0.72,
      roughness: 0.3,
      emissive: 0x3b2809,
      emissiveIntensity: 0.45,
    });
    const heroFrame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.72, 0.12), heroFrameMat);
    heroFrame.position.set(0, 0, -0.06);
    heroGroup.add(heroFrame);

    const heroMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
    });
    const heroPortrait = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.56), heroMat);
    heroPortrait.position.set(0, 0, 0.01);
    heroGroup.add(heroPortrait);

    const heroFighterMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      alphaTest: 0.04,
      side: THREE.DoubleSide,
    });
    const heroFighterMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 2.42), heroFighterMat);
    heroFighterMesh.position.set(0, 0.04, 0.02);
    heroFighterMesh.visible = false;
    heroGroup.add(heroFighterMesh);
    let heroFighterBaseScaleX = 1;
    let heroFighterBaseScaleY = 1;

    const heroFloorRuneMat = new THREE.MeshBasicMaterial({
      map: runeTex,
      color: 0x9b6cff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const heroFloorRune = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), heroFloorRuneMat);
    heroFloorRune.rotation.x = -Math.PI / 2;
    heroFloorRune.position.set(HERO_HOME.x, 0.03, HERO_HOME.z);
    scene.add(heroFloorRune);

    // Achievement-Unlocked Hero 3D Battlefield Aura (ground rune + 2 orbiting motes)
    const bfAuraRingGeo = new THREE.PlaneGeometry(2.9, 2.9);
    const bfAuraRingMat = new THREE.MeshBasicMaterial({
      map: runeTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bfAuraRing = new THREE.Mesh(bfAuraRingGeo, bfAuraRingMat);
    bfAuraRing.rotation.x = -Math.PI / 2;
    bfAuraRing.visible = false;
    scene.add(bfAuraRing);

    const bfAuraOrbGeo = new THREE.SpriteMaterial({
      map: dotTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bfAuraOrbMatB = new THREE.SpriteMaterial({
      map: dotTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bfAuraOrbA = new THREE.Sprite(bfAuraOrbGeo);
    const bfAuraOrbB = new THREE.Sprite(bfAuraOrbMatB);
    bfAuraOrbA.scale.set(0.46, 0.46, 1);
    bfAuraOrbB.scale.set(0.38, 0.38, 1);
    bfAuraOrbA.visible = false;
    bfAuraOrbB.visible = false;
    scene.add(bfAuraOrbA);
    scene.add(bfAuraOrbB);

    const weaponPivot = new THREE.Group();
    weaponPivot.position.set(0.84, -0.08, 0.18);
    heroGroup.add(weaponPivot);
    const weaponMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      alphaTest: 0.05,
    });
    const weaponMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.12), weaponMat);
    weaponMesh.position.set(0.18, 0.28, 0);
    weaponPivot.add(weaponMesh);

    const offhandPivot = new THREE.Group();
    offhandPivot.position.set(-0.56, -0.04, 0.24);
    heroGroup.add(offhandPivot);
    const offhandMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      alphaTest: 0.05,
    });
    const offhandMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), offhandMat);
    offhandPivot.add(offhandMesh);

    const heroShadow = makeShadow(2.25, 0.92);

    // ================= PETS =================
    const PET1_HOME = new THREE.Vector3(-3.22, 0.56, 0.42);
    const PET2_HOME = new THREE.Vector3(-3.16, 0.56, -0.72);
    const pet1Mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, alphaTest: 0.05, side: THREE.DoubleSide });
    const pet1Mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), pet1Mat);
    pet1Mesh.position.copy(PET1_HOME);
    scene.add(pet1Mesh);
    const pet1Shadow = makeShadow(0.95, 0.45);
    pet1Shadow.visible = false;

    const pet2Mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, alphaTest: 0.05, side: THREE.DoubleSide });
    const pet2Mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88), pet2Mat);
    pet2Mesh.position.copy(PET2_HOME);
    scene.add(pet2Mesh);
    const pet2Shadow = makeShadow(0.86, 0.4);
    pet2Shadow.visible = false;

    // ================= ENEMY GROUP =================
    const ENEMY_HOME = new THREE.Vector3(2.3, 1.28, 0.0);
    const enemyGroup = new THREE.Group();
    enemyGroup.position.copy(ENEMY_HOME);
    scene.add(enemyGroup);

    const enemyMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      alphaTest: 0.04,
      side: THREE.DoubleSide,
    });
    const enemySprite = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.35), enemyMat);
    enemyGroup.add(enemySprite);

    const enemyShadow = makeShadow(2.5, 0.95);

    const enemyHaloMat = new THREE.MeshBasicMaterial({
      map: runeTex,
      color: 0xffd966,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const enemyFloorHalo = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.1), enemyHaloMat);
    enemyFloorHalo.rotation.x = -Math.PI / 2;
    enemyFloorHalo.position.set(ENEMY_HOME.x, 0.032, ENEMY_HOME.z);
    scene.add(enemyFloorHalo);

    // Boss Telegraph Danger Runes (counter-rotating warning rings on the floor)
    const telegraphGroup = new THREE.Group();
    telegraphGroup.position.set(ENEMY_HOME.x, 0.045, ENEMY_HOME.z);
    telegraphGroup.visible = false;
    scene.add(telegraphGroup);

    const telegraphOuterGeo = new THREE.PlaneGeometry(4.1, 4.1);
    const telegraphOuterMat = new THREE.MeshBasicMaterial({
      map: runeTex,
      color: 0xff3858,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const telegraphFloorMesh = new THREE.Mesh(telegraphOuterGeo, telegraphOuterMat);
    telegraphFloorMesh.rotation.x = -Math.PI / 2;
    telegraphGroup.add(telegraphFloorMesh);

    const telegraphInnerGeo = new THREE.PlaneGeometry(2.8, 2.8);
    const telegraphInnerMat = new THREE.MeshBasicMaterial({
      map: runeTex,
      color: 0xff8b3d,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const telegraphWarningRing = new THREE.Mesh(telegraphInnerGeo, telegraphInnerMat);
    telegraphWarningRing.rotation.x = -Math.PI / 2;
    telegraphWarningRing.position.y = 0.008;
    telegraphGroup.add(telegraphWarningRing);

    // Dynamic VFX lists
    const particles: BurstParticle[] = [];
    const projectiles: ProjectileFx[] = [];
    const slashes: SlashFx[] = [];
    const rings: RingFx[] = [];
    const lootBeams: LootBeamFx[] = [];
    const slashGeo = new THREE.PlaneGeometry(2.2, 2.2);
    const ringGeo = new THREE.PlaneGeometry(2.4, 2.4);
    const beamGeo = new THREE.PlaneGeometry(1.15, 7.6);
    const orbGeo = new THREE.SphereGeometry(0.18, 12, 12);
    const arrowGeo = new THREE.ConeGeometry(0.085, 0.72, 6);
    arrowGeo.rotateZ(-Math.PI / 2);

    function spawnBurst(
      x: number,
      y: number,
      z: number,
      color: number,
      count: number,
      speed = 2.6,
      gravity = 3.2,
      scale = 0.28,
    ) {
      for (let i = 0; i < count; i++) {
        if (particles.length > 180) {
          const old = particles.shift();
          if (old) {
            scene.remove(old.mesh);
            old.mesh.material.dispose();
          }
        }
        const mat = new THREE.SpriteMaterial({
          map: dotTex,
          color,
          transparent: true,
          opacity: 1,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const sp = new THREE.Sprite(mat);
        sp.position.set(x, y, z);
        const s = scale * (0.65 + Math.random() * 0.8);
        sp.scale.set(s, s, 1);
        scene.add(sp);
        const angle = Math.random() * Math.PI * 2;
        const elev = (Math.random() - 0.15) * speed;
        const spd = speed * (0.35 + Math.random() * 0.85);
        particles.push({
          mesh: sp,
          vx: Math.cos(angle) * spd,
          vy: Math.max(0.5, elev + 1.2),
          vz: Math.sin(angle) * spd * 0.55,
          life: 0,
          maxLife: 0.42 + Math.random() * 0.35,
          gravity,
          baseScale: s,
        });
      }
    }

    function spawnSlash(x: number, y: number, z: number, color: number, scale: number, duration = 0.26, reverse = false) {
      const mat = new THREE.MeshBasicMaterial({
        map: slashTex,
        color,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(slashGeo, mat);
      mesh.position.set(x, y, z);
      mesh.scale.set(reverse ? -scale : scale, scale, scale);
      scene.add(mesh);
      slashes.push({
        mesh,
        age: 0,
        duration,
        startRotZ: reverse ? -0.9 : 0.9,
        endRotZ: reverse ? 0.9 : -0.9,
        baseScale: scale,
      });
    }

    function spawnRing(
      x: number,
      y: number,
      z: number,
      color: number,
      startScale: number,
      endScale: number,
      duration: number,
      horizontal = true,
      spin = 2.8,
    ) {
      const mat = new THREE.MeshBasicMaterial({
        map: runeTex,
        color,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.position.set(x, y, z);
      if (horizontal) mesh.rotation.x = -Math.PI / 2;
      mesh.scale.set(startScale, startScale, startScale);
      scene.add(mesh);
      rings.push({ mesh, age: 0, duration, startScale, endScale, spin });
    }

    function spawnProjectile(opts: Omit<ProjectileFx, 'group' | 'age'> & { isArrow: boolean }) {
      const group = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({
        color: opts.color,
        transparent: true,
        opacity: 0.96,
      });
      const core = new THREE.Mesh(opts.isArrow ? arrowGeo : orbGeo, mat);
      group.add(core);
      const glowMat = new THREE.SpriteMaterial({
        map: dotTex,
        color: opts.color,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const glow = new THREE.Sprite(glowMat);
      glow.scale.set(opts.isArrow ? 0.9 : 0.95, opts.isArrow ? 0.48 : 0.95, 1);
      group.add(glow);

      const dirSign = opts.endX >= opts.startX ? 1 : -1;
      const trailMat = new THREE.SpriteMaterial({
        map: streakTex,
        color: opts.color,
        transparent: true,
        opacity: opts.isArrow ? 0.82 : 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const trail = new THREE.Sprite(trailMat);
      trail.position.set(dirSign * (opts.isArrow ? -0.78 : -0.62), 0, -0.02);
      trail.scale.set(opts.isArrow ? 1.75 * dirSign : 1.45 * dirSign, opts.isArrow ? 0.24 : 0.44, 1);
      group.add(trail);

      group.position.set(opts.startX, opts.startY, opts.startZ);
      scene.add(group);
      projectiles.push({
        group,
        startX: opts.startX,
        startY: opts.startY,
        startZ: opts.startZ,
        endX: opts.endX,
        endY: opts.endY,
        endZ: opts.endZ,
        age: 0,
        duration: opts.duration,
        arcHeight: opts.arcHeight,
        color: opts.color,
        onImpact: opts.onImpact,
      });
    }

    function spawnLootBeam(tier: NonNullable<BattleArena3DProps['dropBeamTier']>, calm: boolean) {
      const spec = LOOT_BEAM_SPECS[tier] ?? LOOT_BEAM_SPECS.chest;
      const group = new THREE.Group();
      group.position.set(ENEMY_HOME.x, 3.6, ENEMY_HOME.z + 0.1);
      const mats: THREE.MeshBasicMaterial[] = [];

      const matA = new THREE.MeshBasicMaterial({
        map: beamTex,
        color: spec.color,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const matB = matA.clone();
      mats.push(matA, matB);
      const planeA = new THREE.Mesh(beamGeo, matA);
      const planeB = new THREE.Mesh(beamGeo, matB);
      planeB.rotation.y = Math.PI / 2;
      group.add(planeA, planeB);

      if (spec.coreColor !== undefined) {
        const coreMat = new THREE.MeshBasicMaterial({
          map: beamTex,
          color: spec.coreColor,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        });
        mats.push(coreMat);
        const corePlane = new THREE.Mesh(beamGeo, coreMat);
        corePlane.scale.set(0.42, 1.0, 1);
        corePlane.position.z = 0.04;
        group.add(corePlane);
      }

      group.scale.set(spec.width, 1, spec.width);
      scene.add(group);
      lootBeams.push({ group, age: 0, duration: spec.duration, baseWidth: spec.width, mats });

      spawnRing(ENEMY_HOME.x, 0.05, ENEMY_HOME.z, spec.color, 0.38, tier === 'pinnacle' ? 3.9 : 2.9, 0.65, true, 2.2);
      const sparkCount = calm ? 8 : tier === 'pinnacle' ? 28 : tier === 'eternal' ? 22 : 14;
      spawnBurst(ENEMY_HOME.x, 0.55, ENEMY_HOME.z + 0.2, spec.color, sparkCount, 2.2, -1.2, 0.26);
      if (!calm && (tier === 'eternal' || tier === 'pinnacle')) {
        spawnRing(ENEMY_HOME.x, 0.07, ENEMY_HOME.z, spec.coreColor ?? 0xffffff, 0.25, tier === 'pinnacle' ? 4.4 : 3.4, 0.85, true, -2.8);
        anim.fovPunch = Math.max(anim.fovPunch, tier === 'pinnacle' ? 2.2 : 1.6);
      }
    }

    // Track loaded asset keys so we only swap textures when props actually change
    let curZoneId = '';
    let curBackdrop = '';
    let curHeroSrc = '';
    let curHeroFighterSrc = '';
    let curWeaponKey = '';
    let curOffhandKey = '';
    let curPet1Key = '';
    let curPet2Key = '';
    let curEnemyKey = '';
    let curEnemyId = '';
    let curEnemyPhase: 1 | 2 = 1;

    // Sequence trackers (seeded to initial values so mounting mid-fight doesn't replay old hits)
    let prevHitSeq = propsRef.current.lastHitSeq;
    let prevSpecSeq = propsRef.current.lastSpecialSeq;
    let prevPlayerHitSeq = propsRef.current.lastPlayerHitSeq;
    let prevHealSeq = propsRef.current.lastHealSeq;
    let prevPetSeq = propsRef.current.lastPetEventSeq;
    let prevPerkSeq = propsRef.current.lastStylePerkSeq ?? 0;
    let prevSetProcSeq = propsRef.current.lastSetProcSeq ?? 0;
    let prevCounterSeq = propsRef.current.lastCounterSeq ?? 0;
    let prevDropBeamSeq = propsRef.current.dropBeamSeq ?? 0;
    let prevKills = propsRef.current.killsThisSession;

    // Animation state
    const anim = {
      time: 0,
      heroAtkTimer: 0,
      heroAtkDur: 0.42,
      heroAtkStyle: 'melee' as CombatStyle,
      heroAtkSpecial: false,
      heroAtkCrit: false,
      heroRecoilTimer: 0,
      heroFlashTimer: 0,
      heroDodgeTimer: 0,
      weaponSwingTimer: 0,
      enemyAtkTimer: 0,
      enemyAtkDur: 0.44,
      enemyAtkStyle: 'melee' as CombatStyle,
      enemyRecoilTimer: 0,
      enemyFlashTimer: 0,
      enemyDodgeTimer: 0,
      enemyDeathTimer: 0,
      enemySpawnTimer: 0,
      petDartTimer: 0,
      petDartKind: 'strike',
      shakeMag: 0,
      fovPunch: 0,
      hitStopTimer: 0,
      magicCastTimer: 0,
      phase2Blend: 0,
      telegraphBlend: 0,
      telegraphSparkTimer: 0,
    };

    function applyPalette(zoneId: string) {
      const p = ZONE_PALETTES[zoneId] ?? ZONE_PALETTES.zone_woods;
      anim.phase2Blend = 0;
      fog.color.setHex(p.fogColor);
      fog.density = p.fogDensity;
      (scene.background as THREE.Color).setHex(p.fogColor);
      ambient.color.setHex(p.ambientColor);
      ambient.intensity = p.ambientIntensity;
      keyLight.color.setHex(p.keyColor);
      rimLight.color.setHex(p.rimColor);
      rimLight.intensity = 2.2;
      backdropMat.color.copy(baseBackdrop);
      centerRuneMat.color.setHex(p.runeColor);
      centerRuneMat.opacity = 0.28;
      baseColor1.setHex(p.particleColor);
      baseColor2.setHex(p.particleColor2);
      ambMat.size = p.particleSize;
      ambMat.opacity = p.particleOpacity;
    }

    function syncAssets(p: BattleArena3DProps) {
      if (p.zoneId !== curZoneId) {
        curZoneId = p.zoneId;
        applyPalette(p.zoneId);
      }
      if (p.backdropSrc && p.backdropSrc !== curBackdrop) {
        curBackdrop = p.backdropSrc;
        getTexture(p.backdropSrc, undefined, (tex, aspect) => {
          tex.generateMipmaps = true;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.anisotropy = maxAniso;
          tex.needsUpdate = true;
          backdropMat.map = tex;
          backdropMat.needsUpdate = true;
          if (aspect > 0.2) {
            backdropAspect = aspect;
            fitArenaToViewport();
          }
        });
      }
      const showFighter = p.heroDisplayMode === 'fighter';
      heroFighterMesh.visible = showFighter;
      heroFrame.visible = !showFighter;
      heroPortrait.visible = !showFighter;
      if (showFighter) {
        weaponPivot.position.set(0.68, 0.02, 0.18);
        weaponPivot.scale.setScalar(0.86);
        offhandPivot.position.set(-0.56, -0.04, 0.24);
        offhandPivot.scale.setScalar(0.78);
        if (p.heroFighterSrc && p.heroFighterSrc !== curHeroFighterSrc) {
          curHeroFighterSrc = p.heroFighterSrc;
          getTexture(p.heroFighterSrc, undefined, (tex, aspect) => {
            heroFighterMat.map = tex;
            heroFighterMat.needsUpdate = true;
            const safeAspect = Math.max(0.55, Math.min(1.65, aspect));
            heroFighterBaseScaleX = safeAspect >= 1 ? 1 : safeAspect;
            heroFighterBaseScaleY = safeAspect >= 1 ? 1 / safeAspect : 1;
            heroFighterMesh.scale.set(heroFighterBaseScaleX, heroFighterBaseScaleY, 1);
          });
        }
      } else {
        weaponPivot.position.set(0.84, -0.08, 0.18);
        weaponPivot.scale.setScalar(1);
        offhandPivot.position.set(-0.78, -0.1, 0.24);
        offhandPivot.scale.setScalar(0.9);
        if (p.heroPortraitSrc && p.heroPortraitSrc !== curHeroSrc) {
          curHeroSrc = p.heroPortraitSrc;
          getTexture(p.heroPortraitSrc, undefined, (tex) => {
            heroMat.map = tex;
            heroMat.needsUpdate = true;
          });
        }
      }
      // Equip & animate player weapon in fighter & portrait modes
      const isBow = (p.heroWeaponSpriteKey ?? '').toLowerCase().includes('bow');
      if (isBow) {
        weaponMesh.rotation.z = -Math.PI * 0.72;
        weaponMesh.position.set(0.1, 0.14, 0);
      } else {
        weaponMesh.rotation.z = 0;
        weaponMesh.position.set(0.18, 0.28, 0);
      }
      const wKey = `${p.heroWeaponSpriteKey ?? ''}|${p.heroWeaponFilter ?? ''}`;
      if (wKey !== curWeaponKey) {
        curWeaponKey = wKey;
        const src = p.heroWeaponSpriteKey ? SPRITE_PATHS[p.heroWeaponSpriteKey] : '';
        if (src) {
          getTexture(src, p.heroWeaponFilter, (tex) => {
            weaponMat.map = tex;
            weaponMat.opacity = 1;
            weaponMat.needsUpdate = true;
          });
        } else {
          weaponMat.opacity = 0;
        }
      }
      weaponPivot.visible = Boolean(p.heroWeaponSpriteKey);
      const oKey = `${p.heroOffhandSpriteKey ?? ''}|${p.heroOffhandFilter ?? ''}`;
      if (oKey !== curOffhandKey) {
        curOffhandKey = oKey;
        const src = p.heroOffhandSpriteKey ? SPRITE_PATHS[p.heroOffhandSpriteKey] : '';
        if (src) {
          getTexture(src, p.heroOffhandFilter, (tex) => {
            offhandMat.map = tex;
            offhandMat.opacity = 1;
            offhandMat.needsUpdate = true;
          });
        } else {
          offhandMat.opacity = 0;
        }
      }
      offhandPivot.visible = Boolean(p.heroOffhandSpriteKey);
      const p1Key = `${p.activePet?.spriteKey ?? ''}|${p.activePet?.spriteFilter ?? ''}`;
      if (p1Key !== curPet1Key) {
        curPet1Key = p1Key;
        const src = p.activePet ? SPRITE_PATHS[p.activePet.spriteKey] : '';
        const flipSign1 = shouldFlipPetSprite(p.activePet?.spriteKey) ? -1 : 1;
        if (src) {
          const expectedP1 = p1Key;
          getTexture(src, p.activePet?.spriteFilter, (tex) => {
            if (curPet1Key !== expectedP1) return;
            pet1Mat.map = tex;
            pet1Mat.opacity = 1;
            pet1Mat.needsUpdate = true;
            pet1Mesh.scale.x = flipSign1;
            pet1Mesh.visible = true;
            pet1Shadow.visible = true;
          });
        } else {
          pet1Mesh.visible = false;
          pet1Shadow.visible = false;
        }
      }
      const p2Key = `${p.secondaryPet?.spriteKey ?? ''}|${p.secondaryPet?.spriteFilter ?? ''}`;
      if (p2Key !== curPet2Key) {
        curPet2Key = p2Key;
        const src = p.secondaryPet ? SPRITE_PATHS[p.secondaryPet.spriteKey] : '';
        const flipSign2 = shouldFlipPetSprite(p.secondaryPet?.spriteKey) ? -1 : 1;
        if (src) {
          const expectedP2 = p2Key;
          getTexture(src, p.secondaryPet?.spriteFilter, (tex) => {
            if (curPet2Key !== expectedP2) return;
            pet2Mat.map = tex;
            pet2Mat.opacity = 1;
            pet2Mat.needsUpdate = true;
            pet2Mesh.scale.x = flipSign2;
            pet2Mesh.visible = true;
            pet2Shadow.visible = true;
          });
        } else {
          pet2Mesh.visible = false;
          pet2Shadow.visible = false;
        }
      }

      if (!p.enemy) {
        enemyGroup.visible = false;
        enemyShadow.visible = false;
        enemyFloorHalo.visible = false;
        curEnemyId = '';
        curEnemyKey = '';
        prevHitSeq = 0;
        prevSpecSeq = 0;
        prevPlayerHitSeq = 0;
        prevHealSeq = 0;
        prevPetSeq = 0;
        prevPerkSeq = 0;
        prevKills = 0;
      } else {
        enemyGroup.visible = true;
        enemyShadow.visible = true;
        const eKey = `${p.enemy.spriteKey}|${p.enemy.spriteFilter ?? ''}`;
        if (eKey !== curEnemyKey) {
          curEnemyKey = eKey;
          const src = SPRITE_PATHS[p.enemy.spriteKey];
          const sizeBase = p.enemy.isBoss ? 2.95 : p.enemy.isZoneBoss ? 2.62 : 2.32;
          const enemySpriteKey = p.enemy.spriteKey;
          const flipSign = shouldFlipEnemySprite(enemySpriteKey) ? -1 : 1;
          const expectedKey = eKey;
          if (src) {
            getTexture(src, p.enemy.spriteFilter, (tex, aspect) => {
              if (disposed || curEnemyKey !== expectedKey) return;
              enemyMat.map = tex;
              enemyMat.needsUpdate = true;
              const safeAspect = Math.max(0.55, Math.min(1.65, aspect));
              enemySprite.scale.set(
                (safeAspect >= 1 ? sizeBase / 2.35 : (sizeBase * safeAspect) / 2.35) * flipSign,
                safeAspect >= 1 ? sizeBase / (2.35 * safeAspect) : sizeBase / 2.35,
                1,
              );
              const sScale = p.enemy?.isBoss ? 2.95 : p.enemy?.isZoneBoss ? 2.6 : 2.25;
              enemyShadow.scale.set(sScale, sScale * 0.42, 1);
            });
          }
        }
        if (p.enemy.id !== curEnemyId) {
          curEnemyId = p.enemy.id;
          curEnemyPhase = p.enemy.phase;
          anim.enemySpawnTimer = 0.36;
          anim.enemyDeathTimer = 0;
          spawnRing(ENEMY_HOME.x, 0.04, ENEMY_HOME.z, p.enemy.isShiny ? 0xffd966 : 0xb584ff, 0.4, 2.2, 0.42);
        } else if (p.enemy.phase === 2 && curEnemyPhase === 1) {
          curEnemyPhase = 2;
          const calm = Boolean(p.calmVisuals);
          if (!calm) {
            anim.shakeMag = Math.max(anim.shakeMag, 0.34);
            anim.fovPunch = Math.max(anim.fovPunch, 2.6);
          }
          spawnRing(ENEMY_HOME.x, 0.05, ENEMY_HOME.z, 0xff2e55, 0.6, 3.8, 0.55);
          spawnBurst(ENEMY_HOME.x, 1.4, ENEMY_HOME.z, 0xff3b64, calm ? 12 : 26, 4.2, 1.5, 0.36);
        }
      }
    }

    function triggerHeroAttack(p: BattleArena3DProps, isSpecial: boolean, isCrit: boolean, isMiss: boolean) {
      anim.heroAtkStyle = p.combatStyle;
      anim.heroAtkSpecial = isSpecial;
      anim.heroAtkCrit = isCrit;
      anim.heroAtkDur = isSpecial ? 0.52 : p.combatStyle === 'melee' ? 0.44 : 0.36;
      anim.heroAtkTimer = anim.heroAtkDur;
      anim.weaponSwingTimer = 0.34;

      const calm = Boolean(p.calmVisuals);
      if (p.combatStyle === 'melee') {
        const hitColor = isSpecial ? 0xffdf7a : isCrit ? 0xffb347 : 0xeef2ff;
        setTimeout(() => {
          if (disposed) return;
          if (isMiss) {
            anim.enemyDodgeTimer = 0.25;
            return;
          }
          spawnSlash(ENEMY_HOME.x - 0.35, 1.32, 0.4, hitColor, isSpecial ? 1.45 : isCrit ? 1.22 : 0.95);
          if (isSpecial) {
            spawnSlash(ENEMY_HOME.x - 0.2, 1.38, 0.45, 0xff9b3d, 1.25, 0.32, true);
          } else if (isCrit) {
            spawnSlash(ENEMY_HOME.x - 0.22, 1.34, 0.42, 0xffe484, 1.05, 0.24, true);
            spawnRing(ENEMY_HOME.x - 0.1, 1.32, 0.35, 0xffb347, 0.3, 1.9, 0.28, false, 3.6);
          }
          const rawCnt = isSpecial ? 22 : isCrit ? 14 : 8;
          spawnBurst(ENEMY_HOME.x - 0.1, 1.3, 0.35, hitColor, calm ? Math.max(4, Math.round(rawCnt * 0.5)) : rawCnt, isSpecial ? 4.0 : 2.8);
          anim.enemyRecoilTimer = 0.26;
          anim.enemyFlashTimer = 0.14;
          if (!calm && (isSpecial || isCrit)) {
            anim.hitStopTimer = 0.045;
            anim.shakeMag = Math.max(anim.shakeMag, isSpecial ? 0.28 : 0.16);
            anim.fovPunch = Math.max(anim.fovPunch, isSpecial ? 2.4 : 1.3);
          }
        }, 125);
      } else if (p.combatStyle === 'ranged') {
        const count = isSpecial ? 3 : 1;
        const color = isSpecial ? 0x6ceaa3 : isCrit ? 0xffe07d : 0x9ef5be;
        for (let i = 0; i < count; i++) {
          const zOff = (i - (count - 1) / 2) * 0.42;
          const yOff = (i - (count - 1) / 2) * 0.28;
          spawnProjectile({
            isArrow: true,
            startX: HERO_HOME.x + 0.8,
            startY: HERO_HOME.y + 0.15 + yOff * 0.3,
            startZ: HERO_HOME.z + zOff * 0.3,
            endX: ENEMY_HOME.x - 0.1,
            endY: 1.32 + yOff,
            endZ: ENEMY_HOME.z + zOff,
            duration: 0.22 + i * 0.04,
            arcHeight: 0.32,
            color,
            onImpact: () => {
              if (isMiss && i === 0) {
                anim.enemyDodgeTimer = 0.25;
                return;
              }
              const rawCnt = isSpecial ? 10 : isCrit ? 12 : 7;
              spawnBurst(ENEMY_HOME.x - 0.1, 1.3 + yOff, 0.3, color, calm ? Math.max(3, Math.round(rawCnt * 0.5)) : rawCnt, 2.8);
              if (i === 0 && (isSpecial || isCrit)) {
                spawnRing(ENEMY_HOME.x - 0.08, 1.3 + yOff, 0.32, color, 0.26, isSpecial ? 2.1 : 1.65, 0.3, false, 3.2);
              }
              anim.enemyRecoilTimer = 0.22;
              anim.enemyFlashTimer = 0.12;
              if (!calm && (isSpecial || isCrit)) {
                anim.hitStopTimer = 0.045;
                anim.shakeMag = Math.max(anim.shakeMag, isSpecial ? 0.22 : 0.14);
                anim.fovPunch = Math.max(anim.fovPunch, isSpecial ? 1.8 : 1.0);
              }
            },
          });
        }
      } else {
        anim.magicCastTimer = 0.48;
        const color = isSpecial ? 0xcfa4ff : isCrit ? 0xffdf7a : 0x9d75ff;
        spawnRing(HERO_HOME.x, 0.04, HERO_HOME.z, color, 0.4, 2.1, 0.46);
        spawnProjectile({
          isArrow: false,
          startX: HERO_HOME.x + 0.65,
          startY: HERO_HOME.y + 0.3,
          startZ: HERO_HOME.z + 0.1,
          endX: ENEMY_HOME.x - 0.1,
          endY: 1.36,
          endZ: ENEMY_HOME.z,
          duration: 0.28,
          arcHeight: 0.45,
          color,
          onImpact: () => {
            if (isMiss) {
              anim.enemyDodgeTimer = 0.25;
              return;
            }
            spawnRing(ENEMY_HOME.x, 1.32, 0.35, color, 0.35, isSpecial ? 3.2 : 1.8, 0.38, false, 4.0);
            if (isCrit && !isSpecial) {
              spawnRing(ENEMY_HOME.x, 1.32, 0.38, 0x7cf6ff, 0.18, 1.35, 0.26, false, -5.0);
            }
            if (isSpecial) {
              spawnRing(ENEMY_HOME.x, 0.06, ENEMY_HOME.z, 0xffe484, 0.5, 3.6, 0.5, true, -2.5);
            }
            const rawCnt = isSpecial ? 24 : isCrit ? 15 : 10;
            spawnBurst(ENEMY_HOME.x, 1.35, 0.35, color, calm ? Math.max(5, Math.round(rawCnt * 0.5)) : rawCnt, isSpecial ? 4.2 : 3.0, 1.4, 0.34);
            anim.enemyRecoilTimer = 0.26;
            anim.enemyFlashTimer = 0.15;
            if (!calm && (isSpecial || isCrit)) {
              anim.hitStopTimer = 0.045;
              anim.shakeMag = Math.max(anim.shakeMag, isSpecial ? 0.3 : 0.16);
              anim.fovPunch = Math.max(anim.fovPunch, isSpecial ? 2.6 : 1.3);
            }
          },
        });
      }
    }

    function triggerEnemyAttack(p: BattleArena3DProps) {
      if (!p.enemy) return;
      anim.enemyAtkStyle = p.enemy.style;
      anim.enemyAtkDur = 0.42;
      anim.enemyAtkTimer = anim.enemyAtkDur;

      const color = p.enemy.phase === 2 ? 0xff3b64 : p.enemy.style === 'magic' ? 0xc07dff : p.enemy.style === 'ranged' ? 0x62d99b : 0xff6e7f;
      if (p.enemy.style === 'melee') {
        setTimeout(() => {
          if (disposed) return;
          if (propsRef.current.lastDamageTaken <= 0) {
            anim.heroDodgeTimer = 0.25;
            return;
          }
          spawnSlash(HERO_HOME.x + 0.35, 1.25, 0.4, color, p.enemy?.isBoss ? 1.25 : 0.9, 0.24, true);
          spawnBurst(HERO_HOME.x + 0.1, 1.2, 0.35, color, p.calmVisuals ? 5 : 9, 2.5);
          anim.heroRecoilTimer = 0.24;
          anim.heroFlashTimer = 0.13;
          if (!p.calmVisuals && (p.enemy?.isBoss || p.enemy?.isZoneBoss)) anim.shakeMag = Math.max(anim.shakeMag, 0.18);
        }, 120);
      } else {
        spawnProjectile({
          isArrow: p.enemy.style === 'ranged',
          startX: ENEMY_HOME.x - 0.7,
          startY: 1.42,
          startZ: 0.1,
          endX: HERO_HOME.x + 0.1,
          endY: 1.24,
          endZ: HERO_HOME.z,
          duration: 0.25,
          arcHeight: 0.28,
          color,
          onImpact: () => {
            if (propsRef.current.lastDamageTaken <= 0) {
              anim.heroDodgeTimer = 0.25;
              return;
            }
            spawnBurst(HERO_HOME.x + 0.1, 1.24, 0.35, color, p.calmVisuals ? 5 : 10, 2.5);
            anim.heroRecoilTimer = 0.24;
            anim.heroFlashTimer = 0.13;
            if (!p.calmVisuals && (p.enemy?.isBoss || p.enemy?.isZoneBoss)) anim.shakeMag = Math.max(anim.shakeMag, 0.18);
          },
        });
      }
    }

    const tmpProj = new THREE.Vector3();
    function fitArenaToViewport() {
      const fovRad = THREE.MathUtils.degToRad(34);
      const tanHalf = Math.tan(fovRad / 2);

      // Center backdrop on camera ray at z = -4.9 with 1.16x overscan so painted terrain fills top-to-bottom on any aspect ratio
      const bdDist = baseCamPos.z - backdropMesh.position.z;
      const visH = 2 * tanHalf * bdDist;
      const visW = visH * camera.aspect;
      const minW = visW * 1.16;
      const minH = visH * 1.16;
      const bdW = Math.max(minW, minH * backdropAspect);
      const bdH = bdW / backdropAspect;
      backdropMesh.scale.set(bdW, bdH, 1);
      backdropMesh.position.y = 0.72;

      particleSpreadX = Math.max(14, visW * 0.88);

      // Adapt fighter spacing gently for wider monitors without over-stretching melee dashes
      const visW0 = 2 * tanHalf * baseCamPos.z * camera.aspect;
      const fighterX = Math.min(3.35, Math.max(2.15, visW0 * 0.17));
      HERO_HOME.x = -fighterX;
      ENEMY_HOME.x = fighterX;
      PET1_HOME.x = -fighterX - 1.55;
      PET2_HOME.x = -fighterX - 1.45;

      // Project hero & enemy anchor X into screen % so floating damage/heal numbers stay dead-center above fighters
      const parentEl = container?.parentElement;
      if (parentEl) {
        camera.updateMatrixWorld();
        tmpProj.set(HERO_HOME.x, 1.5, HERO_HOME.z).project(camera);
        const heroPct = Math.max(12, Math.min(88, (tmpProj.x * 0.5 + 0.5) * 100));
        tmpProj.set(ENEMY_HOME.x, 1.5, ENEMY_HOME.z).project(camera);
        const enemyPct = Math.max(12, Math.min(88, (tmpProj.x * 0.5 + 0.5) * 100));
        parentEl.style.setProperty('--hero-x', `${heroPct.toFixed(1)}%`);
        parentEl.style.setProperty('--enemy-x', `${enemyPct.toFixed(1)}%`);
      }
    }

    fitArenaToViewport();

    // Resize handling
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 200);
        const h = Math.max(entry.contentRect.height, 180);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        fitArenaToViewport();
      }
    });
    ro.observe(container);

    let disposed = false;
    let rafId = 0;
    let lastTs = performance.now();

    function onVisibilityChange() {
      if (disposed) return;
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }
    const onContextRestored = () => {
      if (disposed || document.hidden || rafId) return;
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onVisibilityChange);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    function tick(ts: number) {
      if (disposed) return;
      if (document.hidden) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      anim.time += dt;
      const t = anim.time;
      const p = propsRef.current;

      syncAssets(p);

      // Reset sequence trackers whenever a new combat session resets monotonic counters to 0
      if (p.lastHitSeq < prevHitSeq) prevHitSeq = 0;
      if (p.lastSpecialSeq < prevSpecSeq) prevSpecSeq = 0;
      if (p.lastPlayerHitSeq < prevPlayerHitSeq) prevPlayerHitSeq = 0;
      if (p.lastHealSeq < prevHealSeq) prevHealSeq = 0;
      if (p.lastPetEventSeq < prevPetSeq) prevPetSeq = 0;
      if ((p.lastStylePerkSeq ?? 0) < prevPerkSeq) prevPerkSeq = 0;
      if ((p.lastSetProcSeq ?? 0) < prevSetProcSeq) prevSetProcSeq = 0;
      if ((p.lastCounterSeq ?? 0) < prevCounterSeq) prevCounterSeq = 0;
      if ((p.dropBeamSeq ?? 0) < prevDropBeamSeq) prevDropBeamSeq = 0;
      if (p.killsThisSession < prevKills) prevKills = 0;

      // Detect combat events from sequence counters
      if (p.lastSpecialSeq > prevSpecSeq) {
        prevSpecSeq = p.lastSpecialSeq;
        prevHitSeq = p.lastHitSeq;
        triggerHeroAttack(p, true, true, p.lastDamageDealt === 0);
      } else if (p.lastHitSeq > prevHitSeq) {
        prevHitSeq = p.lastHitSeq;
        triggerHeroAttack(p, false, p.lastHitCrit, p.lastDamageDealt === 0);
      }
      if (p.lastPlayerHitSeq > prevPlayerHitSeq) {
        prevPlayerHitSeq = p.lastPlayerHitSeq;
        triggerEnemyAttack(p);
      }
      if (p.lastHealSeq > prevHealSeq) {
        prevHealSeq = p.lastHealSeq;
        spawnBurst(HERO_HOME.x, 1.0, HERO_HOME.z + 0.35, 0x56f09f, 10, 1.6, -1.8, 0.24);
        spawnRing(HERO_HOME.x, 0.04, HERO_HOME.z, 0x56f09f, 0.4, 1.65, 0.38);
      }
      if (p.lastPetEventSeq > prevPetSeq) {
        prevPetSeq = p.lastPetEventSeq;
        anim.petDartTimer = 0.55;
        anim.petDartKind = p.activePet?.kind ?? 'strike';
        if (anim.petDartKind === 'strike' || anim.petDartKind === 'hex') {
          spawnBurst(ENEMY_HOME.x - 0.1, 1.15, 0.45, 0xc4a4fa, 10, 2.2);
        } else {
          spawnBurst(HERO_HOME.x, 1.1, HERO_HOME.z + 0.4, 0x7cf5ba, 8, 1.4, -1.5);
        }
      }
      if ((p.lastStylePerkSeq ?? 0) > prevPerkSeq) {
        prevPerkSeq = p.lastStylePerkSeq ?? 0;
        const kind = p.lastStylePerkKind;
        if (kind === 'sunder') {
          spawnRing(ENEMY_HOME.x, 1.25, 0.35, 0xff944d, 0.3, 2.1, 0.34, false, 3.0);
          spawnBurst(ENEMY_HOME.x, 1.2, 0.35, 0xff9666, 12, 3.2, 2.2, 0.26);
        } else if (kind === 'execute') {
          spawnSlash(ENEMY_HOME.x - 0.25, 1.35, 0.45, 0xff4f6e, 1.4, 0.28, false);
          spawnSlash(ENEMY_HOME.x - 0.15, 1.35, 0.48, 0xffd261, 1.28, 0.28, true);
          anim.shakeMag = Math.max(anim.shakeMag, 0.22);
        } else if (kind === 'double_arrow') {
          spawnProjectile({
            isArrow: true,
            startX: HERO_HOME.x + 0.78,
            startY: HERO_HOME.y + 0.32,
            startZ: HERO_HOME.z + 0.22,
            endX: ENEMY_HOME.x - 0.1,
            endY: 1.48,
            endZ: ENEMY_HOME.z + 0.15,
            duration: 0.22,
            arcHeight: 0.38,
            color: 0x6ceaa3,
            onImpact: () => spawnBurst(ENEMY_HOME.x - 0.1, 1.48, 0.35, 0x6ceaa3, 10, 2.8),
          });
        } else if (kind === 'frost_chill') {
          spawnRing(ENEMY_HOME.x, 0.08, ENEMY_HOME.z, 0x7cf6ff, 0.35, 2.2, 0.44, true, -1.8);
          spawnBurst(ENEMY_HOME.x, 1.3, 0.35, 0xa8f5ff, 14, 2.4, 0.6, 0.28);
        } else if (kind === 'chain_arc') {
          spawnRing(ENEMY_HOME.x, 1.32, 0.4, 0xc29eff, 0.28, 2.7, 0.36, false, 5.2);
          spawnProjectile({
            isArrow: false,
            startX: HERO_HOME.x + 0.65,
            startY: HERO_HOME.y + 0.42,
            startZ: HERO_HOME.z - 0.2,
            endX: ENEMY_HOME.x - 0.05,
            endY: 1.42,
            endZ: ENEMY_HOME.z,
            duration: 0.18,
            arcHeight: 0.52,
            color: 0x7cf6ff,
            onImpact: () => spawnBurst(ENEMY_HOME.x, 1.35, 0.4, 0xc29eff, 18, 3.8, 0.8, 0.32),
          });
        }
      }
      if ((p.lastSetProcSeq ?? 0) > prevSetProcSeq) {
        prevSetProcSeq = p.lastSetProcSeq ?? 0;
        spawnRing(ENEMY_HOME.x, 1.35, 0.38, 0xf2cc76, 0.34, 2.85, 0.42, false, 4.2);
        spawnBurst(ENEMY_HOME.x, 1.3, 0.4, 0xc4a4fa, 18, 3.6, 1.1, 0.3);
        anim.shakeMag = Math.max(anim.shakeMag, 0.16);
      }
      if ((p.lastCounterSeq ?? 0) > prevCounterSeq) {
        prevCounterSeq = p.lastCounterSeq ?? 0;
        spawnRing(HERO_HOME.x, 1.05, HERO_HOME.z + 0.3, 0x67e8f9, 0.38, 2.6, 0.36, false, 3.5);
        spawnBurst(ENEMY_HOME.x, 1.35, 0.4, 0xffd766, 20, 4.1, 1.4, 0.32);
        anim.shakeMag = Math.max(anim.shakeMag, 0.2);
      }
      if ((p.dropBeamSeq ?? 0) > prevDropBeamSeq) {
        prevDropBeamSeq = p.dropBeamSeq ?? 0;
        spawnLootBeam(p.dropBeamTier ?? 'chest', Boolean(p.calmVisuals));
      }
      if (p.killsThisSession > prevKills) {
        prevKills = p.killsThisSession;
        anim.enemyDeathTimer = 0.48;
        spawnBurst(ENEMY_HOME.x, 1.3, 0.25, p.enemy?.isShiny ? 0xffe484 : 0xd0a2ff, p.calmVisuals ? 12 : 26, 3.6, -0.6, 0.32);
        spawnBurst(ENEMY_HOME.x, 1.0, 0.25, 0xffc857, p.calmVisuals ? 7 : 14, 2.6, 2.8, 0.22);
      }

      const inHitStop = anim.hitStopTimer > 0;
      if (inHitStop) {
        anim.hitStopTimer = Math.max(0, anim.hitStopTimer - dt);
      }
      const motionDt = inHitStop ? dt * 0.12 : dt;

      // ---- Hero Transform & Aura ----
      let hx = HERO_HOME.x;
      // Keep full-body painted fighter grounded with subtle breathing sway; portrait floats gently
      let hy = heroFighterMesh.visible ? HERO_HOME.y : HERO_HOME.y + Math.sin(t * 2.2) * 0.055;
      if (heroFighterMesh.visible) {
        const breathe = Math.sin(t * 2.4);
        heroFighterMesh.scale.set(
          heroFighterBaseScaleX * (1 - breathe * 0.008),
          heroFighterBaseScaleY * (1 + breathe * 0.014),
          1,
        );
        heroFighterMesh.position.y = 0.04 + breathe * 0.016;
      }
      let hz = HERO_HOME.z;
      let hRotZ = 0;

      if (anim.heroAtkTimer > 0) {
        anim.heroAtkTimer = Math.max(0, anim.heroAtkTimer - motionDt);
        const prog = 1 - anim.heroAtkTimer / anim.heroAtkDur;
        if (anim.heroAtkStyle === 'melee') {
          const dash = Math.sin(prog * Math.PI);
          const eased = Math.pow(dash, 0.72);
          hx = THREE.MathUtils.lerp(HERO_HOME.x, ENEMY_HOME.x - 1.35, eased);
          hy += Math.sin(prog * Math.PI) * 0.42;
          hRotZ = -Math.sin(prog * Math.PI) * 0.14;
        } else if (anim.heroAtkStyle === 'ranged') {
          hx -= Math.sin(prog * Math.PI) * 0.36;
          hRotZ = Math.sin(prog * Math.PI) * 0.08;
        } else {
          hy += Math.sin(prog * Math.PI) * 0.36;
        }
      }
      if (anim.heroRecoilTimer > 0) {
        anim.heroRecoilTimer = Math.max(0, anim.heroRecoilTimer - dt);
        const r = Math.sin((anim.heroRecoilTimer / 0.24) * Math.PI);
        hx -= r * 0.36;
        hRotZ += r * 0.14;
      }
      if (anim.heroDodgeTimer > 0) {
        anim.heroDodgeTimer = Math.max(0, anim.heroDodgeTimer - dt);
        hz += Math.sin((anim.heroDodgeTimer / 0.25) * Math.PI) * 0.48;
      }
      heroGroup.position.set(hx, hy, hz);
      heroGroup.rotation.z = hRotZ;
      heroShadow.position.set(hx, 0.02, hz);
      const hLift = Math.max(0.72, 1 - (hy - HERO_HOME.y) * 0.35);
      heroShadow.scale.set(2.25 * hLift, 0.92 * hLift, 1);

      // Flash tint on hero
      if (anim.heroFlashTimer > 0) {
        anim.heroFlashTimer = Math.max(0, anim.heroFlashTimer - dt);
        const heroFlashHex = p.calmVisuals ? 0xffc4cd : 0xff8e9e;
        heroMat.color.setHex(heroFlashHex);
        heroFighterMat.color.setHex(heroFlashHex);
      } else {
        heroMat.color.setHex(0xffffff);
        heroFighterMat.color.setHex(0xffffff);
      }

      // Hero Aura for Overdrive / Frenzy / Combat Style
      const styleColor = p.combatStyle === 'melee' ? 0xff7b66 : p.combatStyle === 'ranged' ? 0x6ceaa3 : 0xb896ff;
      heroAuraMat.color.setHex(p.frenzyActive ? 0xffe47a : p.overdriveActive ? 0xff9340 : styleColor);
      heroAuraMat.opacity = (p.frenzyActive || p.overdriveActive ? 0.56 : 0.26) + Math.sin(t * 4) * 0.08;
      heroLight.color.setHex(p.frenzyActive ? 0xffe484 : p.overdriveActive ? 0xff7e30 : styleColor);
      heroLight.intensity = p.frenzyActive || p.overdriveActive ? 2.8 : 1.55;
      heroLight.position.set(hx, hy + 0.9, hz + 1.0);

      // Magic circle fade
      if (anim.magicCastTimer > 0) {
        anim.magicCastTimer = Math.max(0, anim.magicCastTimer - dt);
        heroFloorRuneMat.opacity = (anim.magicCastTimer / 0.48) * 0.72;
        heroFloorRune.rotation.z += dt * 3.2;
      } else {
        heroFloorRuneMat.opacity = p.combatStyle === 'magic' ? 0.16 + Math.sin(t * 2.5) * 0.05 : 0;
        heroFloorRune.rotation.z += dt * 0.5;
      }
      heroFloorRune.position.set(hx, 0.03, hz);

      // Achievement-Unlocked Hero 3D Battlefield Aura
      const auraDef =
        p.heroBattlefieldAura && p.heroBattlefieldAura !== 'none'
          ? BATTLEFIELD_AURAS_BY_ID[p.heroBattlefieldAura]
          : undefined;
      if (auraDef) {
        bfAuraRing.visible = true;
        bfAuraRingMat.color.setHex(auraDef.ringHex);
        bfAuraRingMat.opacity = p.calmVisuals ? 0.2 : 0.34 + Math.sin(t * 2.8) * 0.09;
        bfAuraRing.position.set(hx, 0.045, hz);
        bfAuraRing.rotation.z = t * (auraDef.id === 'void_crackles' ? -1.4 : 0.8);
        if (p.calmVisuals) {
          bfAuraOrbA.visible = false;
          bfAuraOrbB.visible = false;
        } else {
          bfAuraOrbA.visible = true;
          bfAuraOrbB.visible = true;
          bfAuraOrbGeo.color.setHex(auraDef.orbHexA);
          bfAuraOrbMatB.color.setHex(auraDef.orbHexB);
          const orbitSpeed = auraDef.id === 'astral_orbit' ? 2.4 : auraDef.id === 'void_crackles' ? 3.2 : 1.7;
          const orbitR = auraDef.id === 'astral_orbit' ? 1.15 : 0.92;
          const liftBase = auraDef.id === 'solar_crown' ? 1.85 : auraDef.id === 'ember_halo' ? 1.45 : 0.95;
          const a1 = t * orbitSpeed;
          const a2 = a1 + Math.PI;
          bfAuraOrbA.position.set(hx + Math.cos(a1) * orbitR, hy + liftBase - 1.0 + Math.sin(t * 2.6) * 0.22, hz + Math.sin(a1) * 0.55);
          bfAuraOrbB.position.set(hx + Math.cos(a2) * orbitR, hy + liftBase - 1.0 + Math.cos(t * 2.2) * 0.22, hz + Math.sin(a2) * 0.55);
        }
      } else {
        bfAuraRing.visible = false;
        bfAuraOrbA.visible = false;
        bfAuraOrbB.visible = false;
      }

      // Weapon bob, draw recoil & swing
      const baseOffhandY = heroFighterMesh.visible ? -0.04 : -0.1;
      offhandPivot.position.y = baseOffhandY + Math.sin(t * 2.7 + 1.1) * 0.055;
      const baseWeaponX = heroFighterMesh.visible ? 0.68 : 0.84;
      const isBowEquipped = (p.heroWeaponSpriteKey ?? '').toLowerCase().includes('bow');
      weaponPivot.position.y = -0.06 + Math.sin(t * 3.1) * 0.08;
      if (anim.weaponSwingTimer > 0) {
        anim.weaponSwingTimer = Math.max(0, anim.weaponSwingTimer - dt);
        const wp = 1 - anim.weaponSwingTimer / 0.34;
        if (isBowEquipped) {
          weaponPivot.position.x = baseWeaponX - Math.sin(wp * Math.PI) * 0.16;
          weaponPivot.rotation.z = Math.sin(wp * Math.PI) * 0.12;
        } else {
          weaponPivot.position.x = baseWeaponX;
          weaponPivot.rotation.z = p.combatStyle === 'melee'
            ? 0.95 - Math.sin(wp * Math.PI) * 2.4
            : -Math.sin(wp * Math.PI) * 0.55;
        }
      } else {
        weaponPivot.position.x = THREE.MathUtils.lerp(weaponPivot.position.x, baseWeaponX, dt * 10);
        weaponPivot.rotation.z = THREE.MathUtils.lerp(
          weaponPivot.rotation.z,
          isBowEquipped ? 0.02 : p.combatStyle === 'melee' ? 0.22 : 0.05,
          dt * 8,
        );
      }

      // ---- Pets ----
      if (pet1Mesh.visible) {
        let px = PET1_HOME.x + Math.sin(t * 1.4) * 0.1;
        let py = PET1_HOME.y + Math.sin(t * 3.4) * 0.12;
        let pz = PET1_HOME.z;
        if (anim.petDartTimer > 0) {
          anim.petDartTimer = Math.max(0, anim.petDartTimer - dt);
          const dp = 1 - anim.petDartTimer / 0.55;
          const arc = Math.sin(dp * Math.PI);
          if (anim.petDartKind === 'strike' || anim.petDartKind === 'hex') {
            px = THREE.MathUtils.lerp(PET1_HOME.x, ENEMY_HOME.x - 1.1, arc);
            py += arc * 0.55;
          } else {
            px = HERO_HOME.x + Math.cos(dp * Math.PI * 2) * 0.95;
            pz = HERO_HOME.z + Math.sin(dp * Math.PI * 2) * 0.65;
            py += 0.35;
          }
        }
        pet1Mesh.position.set(px, py, pz);
        pet1Shadow.position.set(px, 0.02, pz);
      }
      if (pet2Mesh.visible) {
        const px2 = PET2_HOME.x + Math.cos(t * 1.6) * 0.1;
        const py2 = PET2_HOME.y + Math.sin(t * 3.0 + 1.2) * 0.12;
        pet2Mesh.position.set(px2, py2, PET2_HOME.z);
        pet2Shadow.position.set(px2, 0.02, PET2_HOME.z);
      }

      // ---- Enemy Transform & Auras ----
      if (p.enemy) {
        const isBossOrZoneBoss = Boolean(p.enemy.isBoss || p.enemy.isZoneBoss);
        const eHomeY = p.enemy.isBoss ? 1.56 : p.enemy.isZoneBoss ? 1.44 : 1.28;
        let ex = ENEMY_HOME.x;
        let ey = eHomeY + Math.sin(t * (p.enemy.style === 'magic' ? 2.6 : 1.9) + 1.0) * (p.enemy.style === 'magic' ? 0.11 : 0.055);
        let ez = ENEMY_HOME.z;
        let eRotZ = 0;
        let eScale = 1;
        let eSquashX = 1;
        let eSquashY = 1;

        if (anim.enemyAtkTimer > 0) {
          anim.enemyAtkTimer = Math.max(0, anim.enemyAtkTimer - motionDt);
          const prog = 1 - anim.enemyAtkTimer / anim.enemyAtkDur;
          const dash = Math.sin(prog * Math.PI);
          if (anim.enemyAtkStyle === 'melee') {
            ex = THREE.MathUtils.lerp(ENEMY_HOME.x, HERO_HOME.x + 1.35, Math.pow(dash, 0.72));
            ey += dash * 0.38;
            eRotZ = dash * 0.15;
          } else {
            ex += dash * 0.32;
            ey += dash * 0.18;
          }
        }
        if (anim.enemyRecoilTimer > 0) {
          anim.enemyRecoilTimer = Math.max(0, anim.enemyRecoilTimer - motionDt);
          const r = Math.sin((anim.enemyRecoilTimer / 0.26) * Math.PI);
          ex += r * 0.42;
          eRotZ -= r * 0.12;
          if (!p.calmVisuals) {
            eSquashX = 1 + r * 0.1;
            eSquashY = 1 - r * 0.08;
          }
        }
        if (anim.enemyDodgeTimer > 0) {
          anim.enemyDodgeTimer = Math.max(0, anim.enemyDodgeTimer - motionDt);
          ez -= Math.sin((anim.enemyDodgeTimer / 0.25) * Math.PI) * 0.55;
        }
        if (anim.enemyDeathTimer > 0) {
          anim.enemyDeathTimer = Math.max(0, anim.enemyDeathTimer - dt);
          const dp = 1 - anim.enemyDeathTimer / 0.48;
          eScale = Math.max(0.05, 1 - dp * 0.92);
          ey += dp * 0.85;
          enemyMat.opacity = Math.max(0, 1 - dp);
        } else if (p.respawning) {
          enemyMat.opacity = 0.06;
          eScale = 0.25;
        } else if (anim.enemySpawnTimer > 0) {
          anim.enemySpawnTimer = Math.max(0, anim.enemySpawnTimer - dt);
          const sp = 1 - anim.enemySpawnTimer / 0.36;
          const bounce = 1 - Math.pow(1 - sp, 3);
          eScale = 0.35 + bounce * 0.65;
          ey += (1 - bounce) * 1.1;
          enemyMat.opacity = Math.min(1, sp * 1.3);
        } else {
          enemyMat.opacity = 1;
        }

        enemyGroup.position.set(ex, ey, ez);
        enemyGroup.rotation.z = eRotZ;
        enemyGroup.scale.set(eScale * eSquashX, eScale * eSquashY, eScale);
        enemyShadow.position.set(ex, 0.02, ez);
        const eLift = Math.max(0.45, 1 - (ey - eHomeY) * 0.32) * eScale;
        const sBase = p.enemy.isBoss ? 2.95 : p.enemy.isZoneBoss ? 2.6 : 2.25;
        enemyShadow.scale.set(sBase * eLift, sBase * 0.42 * eLift, 1);

        if (anim.enemyFlashTimer > 0) {
          anim.enemyFlashTimer = Math.max(0, anim.enemyFlashTimer - dt);
          enemyMat.color.setHex(p.calmVisuals ? 0xfff7dc : 0xfff0b8);
        } else {
          enemyMat.color.setHex(0xffffff);
        }

        const isEnraged = p.enemy.phase === 2;
        const isShiny = p.enemy.isShiny;
        const isElite = Boolean(p.enemy.isElite);
        enemyFloorHalo.visible = isShiny || isElite || isEnraged || isBossOrZoneBoss;
        enemyFloorHalo.position.set(ex, 0.032, ez);
        enemyFloorHalo.rotation.z += dt * (isEnraged ? 2.4 : isElite ? 2.0 : isShiny ? 1.5 : 0.6);
        enemyHaloMat.color.setHex(isEnraged ? 0xff2e55 : isElite ? 0xff5e4d : isShiny ? 0xffd966 : 0xa064f0);
        enemyHaloMat.opacity = (isEnraged ? 0.65 : isElite ? 0.62 : isShiny ? 0.55 : 0.25) + Math.sin(t * 4) * 0.08;
        enemyLight.color.setHex(isEnraged ? 0xff2e55 : isElite ? 0xff6e4a : isShiny ? 0xffd966 : 0x9b6cff);
        enemyLight.intensity = isEnraged ? 3.2 : isElite ? 2.9 : isShiny ? 2.6 : 1.75;
        enemyLight.position.set(ex, ey + 0.9, ez + 1.0);
      }

      // ---- Boss Telegraph Danger Runes ----
      const telegraphActive = Boolean(p.enemyTelegraph && p.enemy && !p.respawning);
      anim.telegraphBlend = THREE.MathUtils.lerp(anim.telegraphBlend, telegraphActive ? 1 : 0, Math.min(1, dt * 8));
      const tb = anim.telegraphBlend;
      telegraphGroup.visible = tb > 0.02;
      if (tb > 0.02) {
        const pulse = p.calmVisuals ? 1 : 1 + Math.sin(t * 11) * 0.07;
        telegraphGroup.position.set(enemyGroup.position.x, 0.045, enemyGroup.position.z);
        telegraphFloorMesh.rotation.z += dt * 1.9;
        telegraphWarningRing.rotation.z -= dt * 3.1;
        telegraphFloorMesh.scale.setScalar(pulse);
        telegraphWarningRing.scale.setScalar(p.calmVisuals ? 1 : 0.92 + Math.cos(t * 9) * 0.09);
        telegraphOuterMat.opacity = tb * (p.calmVisuals ? 0.6 : 0.72 + Math.sin(t * 10) * 0.2);
        telegraphInnerMat.opacity = tb * (p.calmVisuals ? 0.55 : 0.68 + Math.cos(t * 12) * 0.22);
        enemyLight.color.setHex(0xff2e4a);
        enemyLight.intensity = Math.max(enemyLight.intensity, 3.0 + tb * 1.3);
        if (telegraphActive && !p.calmVisuals) {
          anim.telegraphSparkTimer -= dt;
          if (anim.telegraphSparkTimer <= 0) {
            anim.telegraphSparkTimer = 0.14;
            const ang = Math.random() * Math.PI * 2;
            const rad = 1.65 + Math.random() * 0.5;
            const mat = new THREE.SpriteMaterial({
              map: dotTex,
              color: Math.random() > 0.4 ? 0xff475c : 0xffb84d,
              transparent: true,
              opacity: 0.95,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            });
            const sp = new THREE.Sprite(mat);
            const sx0 = enemyGroup.position.x + Math.cos(ang) * rad;
            const sz0 = enemyGroup.position.z + Math.sin(ang) * rad * 0.5;
            sp.position.set(sx0, 0.18 + Math.random() * 0.4, sz0);
            sp.scale.set(0.24, 0.24, 1);
            scene.add(sp);
            particles.push({
              mesh: sp,
              vx: -Math.cos(ang) * 3.1,
              vy: 1.45,
              vz: -Math.sin(ang) * 1.55,
              life: 0,
              maxLife: 0.45,
              gravity: 0.2,
              baseScale: 0.24,
            });
          }
        }
      }

      // ---- Smooth Boss Phase 2 Lighting & Atmosphere Shift ----
      const pal = ZONE_PALETTES[p.zoneId] ?? ZONE_PALETTES.zone_woods;
      const targetPhase2 = (p.enemy?.isBoss || p.enemy?.isZoneBoss) && p.enemy.phase === 2 && !p.respawning ? 1 : 0;
      anim.phase2Blend = THREE.MathUtils.lerp(anim.phase2Blend, targetPhase2, Math.min(1, dt * 2.2));
      const p2 = anim.phase2Blend;

      tmpColorA.setHex(pal.fogColor).lerp(enrageFog, p2 * 0.65);
      fog.color.copy(tmpColorA);
      (scene.background as THREE.Color).copy(tmpColorA);
      fog.density = pal.fogDensity * (1 + p2 * 0.28);

      tmpColorA.setHex(pal.ambientColor).lerp(enrageAmb, p2 * 0.62);
      ambient.color.copy(tmpColorA);
      ambient.intensity = pal.ambientIntensity * (1 + p2 * 0.08);

      tmpColorA.setHex(pal.keyColor).lerp(enrageKey, p2 * 0.55);
      keyLight.color.copy(tmpColorA);

      tmpColorA.setHex(pal.rimColor).lerp(enrageRim, p2 * 0.85);
      rimLight.color.copy(tmpColorA);
      rimLight.intensity = 2.2 + p2 * 1.4;

      backdropMat.color.copy(baseBackdrop).lerp(enrageBackdrop, p2 * 0.72);

      centerRune.rotation.z += (0.08 + p2 * 0.36) * dt;
      tmpColorA.setHex(pal.runeColor).lerp(enrageRune, p2 * 0.85);
      centerRuneMat.color.copy(tmpColorA);
      centerRuneMat.opacity = 0.28 + p2 * 0.18 + Math.sin(t * 2.6) * (0.03 + p2 * 0.05);

      // Subtle World Event 3D Lighting Tint & Weather Motes
      const evId = p.worldEventId;
      if (evId === 'ev_blood_moon') {
        rimLight.color.lerp(tmpColorB.setHex(0xff3852), 0.35);
        eventWeatherMat.color.setHex(0xff5268);
        eventWeatherMat.size = 0.24;
        eventWeatherMat.opacity = 0.7;
      } else if (evId === 'ev_solar_flare') {
        keyLight.color.lerp(tmpColorB.setHex(0xffd27a), 0.35);
        rimLight.color.lerp(tmpColorB.setHex(0xff9a3c), 0.3);
        eventWeatherMat.color.setHex(0xffe084);
        eventWeatherMat.size = 0.26;
        eventWeatherMat.opacity = 0.68;
      } else if (evId === 'ev_starfall') {
        rimLight.color.lerp(tmpColorB.setHex(0xa87aff), 0.35);
        eventWeatherMat.color.setHex(0xb8d4ff);
        eventWeatherMat.size = 0.25;
        eventWeatherMat.opacity = 0.78;
      } else if (evId === 'ev_gilded_tide') {
        keyLight.color.lerp(tmpColorB.setHex(0xffe59e), 0.25);
        eventWeatherMat.color.setHex(0xf5cc62);
        eventWeatherMat.size = 0.21;
        eventWeatherMat.opacity = 0.6;
      }
      const showEvWx = Boolean(evId) && p.weatherEnabled !== false && !p.calmVisuals;
      eventWeatherPoints.visible = showEvWx;
      if (showEvWx) {
        const ewAttr = eventWeatherGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < EVENT_WX_COUNT; i++) {
          let ex = ewAttr.getX(i);
          let ey = ewAttr.getY(i);
          const ez = ewAttr.getZ(i);
          const spd = evWxSpeeds[i];
          if (evId === 'ev_starfall') {
            ex -= dt * (spd * 1.4);
            ey -= dt * (spd * 1.15);
            if (ey < 0.05 || ex < -9) {
              ex = (Math.random() - 0.15) * 14;
              ey = 4.5 + Math.random() * 1.2;
            }
          } else if (evId === 'ev_solar_flare' || evId === 'ev_gilded_tide') {
            ex += Math.sin(t * 0.9 + evWxPhases[i]) * dt * 0.35;
            ey += dt * (spd * 0.65);
            if (ey > 5.4) {
              ex = (Math.random() - 0.5) * 15;
              ey = 0.1;
            }
          } else {
            ex += Math.cos(t * 0.7 + evWxPhases[i]) * dt * 0.45;
            ey -= dt * (spd * 0.55);
            if (ey < 0.05) {
              ex = (Math.random() - 0.5) * 15;
              ey = 4.8 + Math.random() * 0.7;
            }
          }
          ewAttr.setXYZ(i, ex, ey, ez);
        }
        ewAttr.needsUpdate = true;
      }

      // ---- Bespoke Zone Weather & Atmosphere ----
      const weatherOn = p.weatherEnabled !== false;
      ambientPoints.visible = weatherOn;
      const showMist = weatherOn && pal.weatherMode === 'mist';
      const rateMult = 1 + p2 * 0.45;
      if (weatherOn) {
        const posAttr = ambGeo.getAttribute('position') as THREE.BufferAttribute;
        const colAttr = ambGeo.getAttribute('color') as THREE.BufferAttribute;
        const halfSpread = particleSpreadX * 0.55;
        const windGust = -0.45 - 0.35 * Math.sin(t * 0.55);
        for (let i = 0; i < AMBIENT_COUNT; i++) {
          let px = posAttr.getX(i);
          let py = posAttr.getY(i);
          const ph = ambPhases[i];
          const sd = ambSeeds[i];
          const sp = ambSpeeds[i] * rateMult;
          let lum = 0.85;

          switch (pal.weatherMode) {
            case 'fireflies': {
              px += Math.sin(t * (0.55 + sd * 0.5) + ph) * 0.34 * rateMult * dt;
              py += Math.cos(t * (0.48 + sd * 0.4) + ph * 1.7) * 0.24 * rateMult * dt;
              if (py > 3.4) py = 3.35;
              if (py < 0.25) py = 0.3;
              if (px > halfSpread) px = -halfSpread;
              if (px < -halfSpread) px = halfSpread;
              const wave = 0.5 + 0.5 * Math.sin(t * (1.2 + sd * 1.4) + ph * 2.3);
              lum = 0.18 + 0.82 * Math.pow(wave, 2.4);
              break;
            }
            case 'mist': {
              py += pal.particleRise * sp * dt;
              px += (0.28 + Math.sin(t * 0.45 + ph) * 0.12) * rateMult * dt;
              if (py > 3.8) {
                py = 0.15;
                px = (Math.random() - 0.5) * particleSpreadX;
              }
              if (px > halfSpread) px = -halfSpread;
              lum = 0.42 + 0.38 * (0.5 + 0.5 * Math.sin(t * 0.9 + ph));
              break;
            }
            case 'cinders': {
              py += (0.65 + sd * 0.9) * rateMult * dt;
              px += (Math.sin(t * 2.1 + ph) * 0.45 + Math.cos(t * 0.9 + sd * 6.0) * 0.18) * rateMult * dt;
              if (py > 4.9) {
                py = 0.08;
                px = (Math.random() - 0.5) * particleSpreadX;
              }
              lum = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * (5.2 + sd * 3.0) + ph));
              break;
            }
            case 'snow': {
              py += (-0.55 - sd * 0.6) * rateMult * dt;
              px += (windGust + Math.sin(t * 1.6 + ph) * 0.24) * rateMult * dt;
              if (py < 0.05) {
                py = 4.85;
                px = (Math.random() - 0.5) * particleSpreadX + 1.5;
              }
              if (px < -halfSpread) px = halfSpread;
              if (px > halfSpread) px = -halfSpread;
              lum = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(t * 1.4 + ph));
              break;
            }
            case 'void': {
              py += (0.18 + sd * 0.28) * rateMult * dt;
              px += Math.sin(t * (0.9 + sd * 0.6) + ph) * 0.52 * rateMult * dt;
              if (py > 4.8) {
                py = 0.1;
                px = (Math.random() - 0.5) * particleSpreadX;
              }
              lum = 0.48 + 0.52 * (0.5 + 0.5 * Math.sin(t * 2.2 + ph));
              break;
            }
            case 'eclipse': {
              // Sundered Throne: rising golden-violet embers mixed with diagonal volcanic ash
              py += (sd > 0.45 ? 0.48 + sd * 0.55 : -0.28 - sd * 0.32) * rateMult * dt;
              px += (Math.sin(t * 1.4 + ph) * 0.36 - 0.16) * rateMult * dt;
              if (py > 4.9) { py = 0.08; px = (Math.random() - 0.5) * particleSpreadX; }
              if (py < 0.05) { py = 4.8; px = (Math.random() - 0.5) * particleSpreadX; }
              const tw = 0.5 + 0.5 * Math.sin(t * (2.4 + sd * 2.2) + ph);
              lum = 0.4 + 0.6 * tw;
              break;
            }
            case 'crucible': {
              // Abyssal Crucible: rising crimson-violet magma sparks drifting in a helical swirl
              py += (0.72 + sd * 0.85) * rateMult * dt;
              px += Math.sin(t * 2.3 + ph) * 0.55 * rateMult * dt;
              if (py > 4.9) { py = 0.08; px = (Math.random() - 0.5) * particleSpreadX; }
              lum = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * (4.6 + sd * 2.8) + ph));
              break;
            }
            default: {
              // cosmic (Astral Sanctum)
              py += pal.particleRise * sp * dt;
              px += Math.sin(t * 0.4 + ph) * 0.18 * rateMult * dt;
              if (py > 4.8) {
                py = 0.1;
                px = (Math.random() - 0.5) * particleSpreadX;
              }
              const tw = 0.5 + 0.5 * Math.sin(t * (2.6 + sd * 1.6) + ph * 2.0);
              lum = 0.25 + 0.75 * Math.pow(tw, 3.0);
              break;
            }
          }

          posAttr.setXY(i, px, py);
          tmpColorB.copy(baseColor1).lerp(baseColor2, sd);
          if (p2 > 0.01) tmpColorB.lerp(enrageParticle, p2 * 0.38);
          colAttr.setXYZ(i, tmpColorB.r * lum, tmpColorB.g * lum, tmpColorB.b * lum);
        }
        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;
      }

      // Drifting low ground mist clouds for Sunken Bone Crypts
      for (let i = 0; i < MIST_COUNT; i++) {
        const m = mistSprites[i];
        m.sprite.visible = showMist;
        if (!showMist) continue;
        m.sprite.position.x += m.speed * rateMult * dt;
        m.sprite.position.y = m.baseY + Math.sin(t * 0.5 + m.phase) * 0.08;
        const wrap = particleSpreadX * 0.6;
        if (m.sprite.position.x > wrap) m.sprite.position.x = -wrap;
        m.sprite.material.color.copy(mistBaseColor).lerp(mistEnrageColor, p2 * 0.55);
        m.sprite.material.opacity = m.baseOpacity + Math.sin(t * 0.65 + m.phase) * 0.035;
      }

      // ✦ Emberborn Golden Aura Motes orbiting rare spawned or Elite monsters
      const showEmberborn = Boolean(weatherOn && (p.enemy?.isShiny || p.enemy?.isElite) && !p.respawning);
      emberbornMat.color.setHex(p.enemy?.isElite && !p.enemy?.isShiny ? 0xff6e5e : 0xffe484);
      emberbornPoints.visible = showEmberborn;
      if (showEmberborn) {
        const ebAttr = emberbornGeo.getAttribute('position') as THREE.BufferAttribute;
        const baseEx = enemyGroup.position.x;
        const baseEz = enemyGroup.position.z;
        for (let i = 0; i < EMBERBORN_COUNT; i++) {
          ebAngles[i] += ebSpeeds[i] * dt;
          ebHeights[i] += (0.55 + ebSpeeds[i] * 0.25) * dt;
          if (ebHeights[i] > 2.8) ebHeights[i] = 0.05;
          const r = ebRadii[i] * (p.enemy?.isBoss ? 1.25 : 1);
          ebAttr.setXYZ(
            i,
            baseEx + Math.cos(ebAngles[i]) * r,
            0.25 + ebHeights[i],
            baseEz + Math.sin(ebAngles[i]) * (r * 0.6),
          );
        }
        ebAttr.needsUpdate = true;
        emberbornMat.opacity = 0.68 + Math.sin(t * 4.2) * 0.2;
      }

      // ---- Update Projectiles ----
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const pr = projectiles[i];
        pr.age += dt;
        const frac = Math.min(1, pr.age / pr.duration);
        const x = THREE.MathUtils.lerp(pr.startX, pr.endX, frac);
        const y = THREE.MathUtils.lerp(pr.startY, pr.endY, frac) + Math.sin(frac * Math.PI) * pr.arcHeight;
        const z = THREE.MathUtils.lerp(pr.startZ, pr.endZ, frac);
        pr.group.position.set(x, y, z);
        const dirX = pr.endX - pr.startX;
        pr.group.rotation.z = dirX >= 0 ? (0.5 - frac) * 0.28 : Math.PI - (0.5 - frac) * 0.28;
        if (frac >= 1) {
          pr.onImpact?.();
          scene.remove(pr.group);
          pr.group.traverse((child) => {
            if ((child as THREE.Mesh).material) {
              ((child as THREE.Mesh).material as THREE.Material).dispose();
            }
          });
          projectiles.splice(i, 1);
        }
      }

      // ---- Update Slashes ----
      for (let i = slashes.length - 1; i >= 0; i--) {
        const s = slashes[i];
        s.age += dt;
        const frac = Math.min(1, s.age / s.duration);
        s.mesh.rotation.z = THREE.MathUtils.lerp(s.startRotZ, s.endRotZ, frac);
        const grow = 0.8 + frac * 0.45;
        s.mesh.scale.set(
          s.mesh.scale.x < 0 ? -s.baseScale * grow : s.baseScale * grow,
          s.baseScale * grow,
          1,
        );
        (s.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - Math.pow(frac, 1.5));
        if (frac >= 1) {
          scene.remove(s.mesh);
          (s.mesh.material as THREE.Material).dispose();
          slashes.splice(i, 1);
        }
      }

      // ---- Update Rings ----
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.age += dt;
        const frac = Math.min(1, r.age / r.duration);
        const sc = THREE.MathUtils.lerp(r.startScale, r.endScale, 1 - Math.pow(1 - frac, 3));
        r.mesh.scale.set(sc, sc, sc);
        r.mesh.rotation.z += r.spin * dt;
        (r.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - frac) * 0.92);
        if (frac >= 1) {
          scene.remove(r.mesh);
          (r.mesh.material as THREE.Material).dispose();
          rings.splice(i, 1);
        }
      }

      // ---- Update Loot Beams ----
      for (let i = lootBeams.length - 1; i >= 0; i--) {
        const b = lootBeams[i];
        b.age += dt;
        const frac = Math.min(1, b.age / b.duration);
        const fadeIn = Math.min(1, frac / 0.1);
        const fadeOut = frac > 0.7 ? Math.max(0, 1 - (frac - 0.7) / 0.3) : 1;
        const shimmer = p.calmVisuals ? 1 : 0.88 + Math.sin(t * 9 + i) * 0.12;
        const op = fadeIn * fadeOut * shimmer;
        const wPulse = b.baseWidth * (0.65 + fadeIn * 0.35) * (1 + (frac > 0.7 ? (frac - 0.7) * 0.8 : 0));
        b.group.scale.set(wPulse, 1, wPulse);
        b.group.rotation.y += dt * 0.55;
        b.group.position.x = ENEMY_HOME.x;
        b.mats.forEach((m, idx) => {
          m.opacity = op * (idx >= 2 ? 0.9 : 0.72);
        });
        if (frac >= 1) {
          scene.remove(b.group);
          for (const m of b.mats) m.dispose();
          lootBeams.splice(i, 1);
        }
      }

      // ---- Update Burst Particles ----
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life += dt;
        const frac = pt.life / pt.maxLife;
        if (frac >= 1) {
          scene.remove(pt.mesh);
          pt.mesh.material.dispose();
          particles.splice(i, 1);
          continue;
        }
        pt.vy -= pt.gravity * dt;
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        const s = pt.baseScale * (1 - frac * 0.65);
        pt.mesh.scale.set(s, s, 1);
        pt.mesh.material.opacity = Math.max(0, 1 - frac);
      }

      // ---- Camera Parallax, Shake & FOV Punch ----
      let sx = 0;
      let sy = 0;
      if (anim.shakeMag > 0.002) {
        sx = (Math.random() - 0.5) * anim.shakeMag * 2;
        sy = (Math.random() - 0.5) * anim.shakeMag * 2;
        anim.shakeMag = Math.max(0, anim.shakeMag - dt * 1.45);
      }
      if (anim.fovPunch > 0.01) {
        anim.fovPunch = Math.max(0, anim.fovPunch - dt * 8.5);
        camera.fov = 34 - anim.fovPunch;
        camera.updateProjectionMatrix();
      } else if (camera.fov !== 34) {
        camera.fov = 34;
        camera.updateProjectionMatrix();
      }
      camera.position.set(
        baseCamPos.x + Math.sin(t * 0.42) * 0.28 + sx,
        baseCamPos.y + Math.sin(t * 0.31) * 0.1 + sy,
        baseCamPos.z,
      );
      camera.lookAt(baseLookAt);

      renderer.render(scene, camera);
    }

    if (!document.hidden) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      for (const sm of shadowMaterials) sm.dispose();
      for (const fx of particles) (fx.mesh.material as THREE.Material).dispose();
      for (const fx of projectiles) {
        fx.group.traverse((child) => {
          if ((child instanceof THREE.Mesh || child instanceof THREE.Sprite) && child.material instanceof THREE.Material) {
            child.material.dispose();
          }
        });
      }
      for (const fx of slashes) (fx.mesh.material as THREE.Material).dispose();
      for (const fx of rings) (fx.mesh.material as THREE.Material).dispose();
      for (const fx of lootBeams) {
        scene.remove(fx.group);
        for (const m of fx.mats) m.dispose();
      }
      backdropGeo.dispose();
      backdropMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      centerRuneGeo.dispose();
      centerRuneMat.dispose();
      shadowGeo.dispose();
      ambGeo.dispose();
      ambMat.dispose();
      for (const m of mistSprites) m.sprite.material.dispose();
      emberbornGeo.dispose();
      emberbornMat.dispose();
      eventWeatherGeo.dispose();
      eventWeatherMat.dispose();
      bfAuraRingGeo.dispose();
      bfAuraRingMat.dispose();
      bfAuraOrbGeo.dispose();
      bfAuraOrbMatB.dispose();
      heroAura.geometry.dispose();
      heroAuraMat.dispose();
      heroFrame.geometry.dispose();
      heroFrameMat.dispose();
      heroPortrait.geometry.dispose();
      heroMat.dispose();
      heroFighterMesh.geometry.dispose();
      heroFighterMat.dispose();
      heroFloorRune.geometry.dispose();
      heroFloorRuneMat.dispose();
      weaponMesh.geometry.dispose();
      weaponMat.dispose();
      offhandMesh.geometry.dispose();
      offhandMat.dispose();
      pet1Mesh.geometry.dispose();
      pet1Mat.dispose();
      pet2Mesh.geometry.dispose();
      pet2Mat.dispose();
      enemySprite.geometry.dispose();
      enemyMat.dispose();
      enemyFloorHalo.geometry.dispose();
      enemyHaloMat.dispose();
      telegraphOuterGeo.dispose();
      telegraphOuterMat.dispose();
      telegraphInnerGeo.dispose();
      telegraphInnerMat.dispose();
      slashGeo.dispose();
      ringGeo.dispose();
      beamGeo.dispose();
      orbGeo.dispose();
      arrowGeo.dispose();
      for (const tex of ownedTextures) tex.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} className="battle-3d-canvas-wrap" aria-hidden="true" />;
};

export default BattleArena3D;
