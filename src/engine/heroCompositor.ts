import { useEffect, useState } from 'react';
import {
  resolvePaintedHero,
  type ArmorTintDef,
  type ResolvedPaintedHero,
} from '../data/paintedHero';
import type { CharacterAppearance, CombatStyle, PaintedHeroConfig } from '../types/game';

export interface ComposedHeroUrls {
  portraitUrl: string;
  fighterUrl: string;
}

const IMAGE_CACHE = new Map<string, Promise<HTMLImageElement>>();
const COMPOSITE_CACHE = new Map<string, ComposedHeroUrls>();
const IN_FLIGHT = new Map<string, Promise<ComposedHeroUrls>>();
const MAX_CACHE = 96;

function loadImg(src: string): Promise<HTMLImageElement> {
  const existing = IMAGE_CACHE.get(src);
  if (existing) return existing;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      IMAGE_CACHE.delete(src);
      reject(err);
    };
    img.src = src;
  });
  IMAGE_CACHE.set(src, p);
  return p;
}

function encodeCanvas(canvas: HTMLCanvasElement, preferWebp = true): string {
  if (preferWebp) {
    const webp = canvas.toDataURL('image/webp', 0.9);
    if (webp.startsWith('data:image/webp')) return webp;
  }
  return canvas.toDataURL('image/png');
}

export function applyPainterlyTint(
  img: HTMLImageElement,
  tint: ArmorTintDef,
  width = img.naturalWidth || img.width,
  height = img.naturalHeight || img.height,
): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = Math.max(1, width);
  out.height = Math.max(1, height);
  const ctx = out.getContext('2d');
  if (!ctx) return out;
  ctx.drawImage(img, 0, 0, out.width, out.height);

  if (tint.id !== 'original' && tint.opacity > 0) {
    const tintCanvas = document.createElement('canvas');
    tintCanvas.width = out.width;
    tintCanvas.height = out.height;
    const tCtx = tintCanvas.getContext('2d');
    if (tCtx) {
      tCtx.drawImage(img, 0, 0, out.width, out.height);
      tCtx.globalCompositeOperation = 'color';
      tCtx.fillStyle = tint.tintHex;
      tCtx.fillRect(0, 0, out.width, out.height);
      if (tint.id === 'obsidian' || tint.id === 'ash') {
        tCtx.globalCompositeOperation = 'multiply';
        tCtx.globalAlpha = tint.id === 'obsidian' ? 0.34 : 0.14;
        tCtx.fillStyle = tint.tintHex;
        tCtx.fillRect(0, 0, out.width, out.height);
      }
      tCtx.globalCompositeOperation = 'destination-in';
      tCtx.globalAlpha = 1;
      tCtx.drawImage(img, 0, 0, out.width, out.height);

      ctx.save();
      ctx.globalAlpha = tint.opacity;
      ctx.drawImage(tintCanvas, 0, 0);
      ctx.restore();
    }
  }
  return out;
}

function paintBackdrop(ctx: CanvasRenderingContext2D, size: number, cfg: PaintedHeroConfig): void {
  const bg = cfg.bgColor || '#22242c';
  const hex = /^#[0-9a-fA-F]{6}$/.test(bg) ? bg.slice(1) : '22242c';
  const br = parseInt(hex.slice(0, 2), 16);
  const bgG = parseInt(hex.slice(2, 4), 16);
  const bb = parseInt(hex.slice(4, 6), 16);
  const shade = (f: number) => {
    const r = Math.max(0, Math.min(255, Math.round(f >= 0 ? br + (255 - br) * f : br * (1 + f))));
    const g = Math.max(0, Math.min(255, Math.round(f >= 0 ? bgG + (255 - bgG) * f : bgG * (1 + f))));
    const b = Math.max(0, Math.min(255, Math.round(f >= 0 ? bb + (255 - bb) * f : bb * (1 + f))));
    return `rgb(${r},${g},${b})`;
  };

  const grad = ctx.createRadialGradient(size * 0.42, size * 0.34, size * 0.08, size * 0.5, size * 0.5, size * 0.78);
  grad.addColorStop(0, shade(0.26));
  grad.addColorStop(0.62, shade(0));
  grad.addColorStop(1, shade(-0.52));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  if (cfg.bgStyle === 'keep') {
    ctx.fillStyle = shade(-0.26);
    ctx.beginPath();
    ctx.moveTo(size * 0.16, size);
    ctx.lineTo(size * 0.16, size * 0.42);
    ctx.arc(size * 0.5, size * 0.42, size * 0.34, Math.PI, 0, false);
    ctx.lineTo(size * 0.84, size);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(212,168,79,0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.34)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const y = size * (0.28 + i * 0.12);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size * 0.16, y);
      ctx.moveTo(size * 0.84, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
  } else if (cfg.bgStyle === 'moon') {
    const mg = ctx.createRadialGradient(size * 0.5, size * 0.34, size * 0.04, size * 0.5, size * 0.34, size * 0.38);
    mg.addColorStop(0, 'rgba(210,220,240,0.22)');
    mg.addColorStop(1, 'rgba(210,220,240,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(200,210,235,0.22)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.38, size * 0.3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (cfg.bgStyle === 'ember') {
    const eg = ctx.createRadialGradient(size * 0.5, size * 0.88, size * 0.06, size * 0.5, size * 0.78, size * 0.65);
    eg.addColorStop(0, 'rgba(220,110,42,0.38)');
    eg.addColorStop(0.55, 'rgba(155,58,24,0.16)');
    eg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eg;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(245,172,92,0.52)';
    const sparks = [
      [0.14, 0.32, 1.8], [0.22, 0.58, 1.3], [0.82, 0.28, 1.6], [0.88, 0.52, 2.0], [0.76, 0.18, 1.2], [0.28, 0.2, 1.4],
    ];
    for (const [x, y, r] of sparks) {
      ctx.beginPath();
      ctx.arc(size * x, size * y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cfg.bgStyle === 'forest') {
    ctx.fillStyle = shade(-0.42);
    const drawTree = (cx: number, topY: number, halfW: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx - halfW, size);
      ctx.lineTo(cx + halfW, size);
      ctx.closePath();
      ctx.fill();
    };
    drawTree(size * 0.1, size * 0.24, size * 0.14);
    drawTree(size * 0.24, size * 0.42, size * 0.11);
    drawTree(size * 0.9, size * 0.2, size * 0.15);
    drawTree(size * 0.76, size * 0.4, size * 0.12);
  } else if (cfg.bgStyle === 'sunburst') {
    ctx.strokeStyle = 'rgba(220,178,92,0.14)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.4);
      ctx.lineTo(size * 0.5 + Math.cos(a) * size * 0.75, size * 0.4 + Math.sin(a) * size * 0.75);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(220,178,92,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.4, size * 0.3, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(180,155,220,0.16)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.42, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function renderFighterCanvas(
  bodyImg: HTMLImageElement,
  headImg: HTMLImageElement,
  res: ResolvedPaintedHero,
): HTMLCanvasElement {
  const size = 384;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const tintedBody = applyPainterlyTint(bodyImg, res.tint, size, size);
  ctx.drawImage(tintedBody, 0, 0);

  const { neckX, neckY, headScale } = res.body;
  ctx.save();
  const sGrad = ctx.createRadialGradient(neckX, neckY + 4, 3, neckX, neckY + 4, 24);
  sGrad.addColorStop(0, 'rgba(6,4,8,0.58)');
  sGrad.addColorStop(1, 'rgba(6,4,8,0)');
  ctx.fillStyle = sGrad;
  ctx.beginPath();
  ctx.ellipse(neckX, neckY + 4, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  let headSource: CanvasImageSource = headImg;
  if (res.head.category === 'helms' && res.config.matchHelmArmorTint !== false && res.tint.id !== 'original') {
    // Match helm metal/cloth hue to the active armor tint automatically
    headSource = applyPainterlyTint(headImg, res.tint, 192, 192);
  } else if (res.head.category === 'faces') {
    const hCanvas = document.createElement('canvas');
    hCanvas.width = 192;
    hCanvas.height = 192;
    const hCtx = hCanvas.getContext('2d');
    if (hCtx) {
      hCtx.drawImage(headImg, 0, 0, 192, 192);
      hCtx.globalCompositeOperation = 'destination-out';
      const fade = hCtx.createLinearGradient(0, 160, 0, 172);
      fade.addColorStop(0, 'rgba(0,0,0,0)');
      fade.addColorStop(1, 'rgba(0,0,0,1)');
      hCtx.fillStyle = fade;
      hCtx.fillRect(0, 160, 192, 32);
      headSource = hCanvas;
    }
  }

  const totalScale = headScale * res.head.scale;
  const drawW = 192 * totalScale;
  const drawH = 192 * totalScale;
  const anchorX = neckX + res.head.offsetX;
  const anchorY = neckY + res.head.offsetY;
  ctx.drawImage(headSource, anchorX - drawW * 0.5, anchorY - (168 / 192) * drawH, drawW, drawH);
  return canvas;
}

function renderPortraitDataUrl(fighterCanvas: HTMLCanvasElement, res: ResolvedPaintedHero): string {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  paintBackdrop(ctx, size, res.config);

  const cropSide = 186;
  const sx = Math.max(0, Math.min(384 - cropSide, res.body.neckX - cropSide / 2 + 4));
  const sy = Math.max(0, Math.min(384 - cropSide, res.body.neckY - cropSide * 0.48 - 4));
  ctx.drawImage(fighterCanvas, sx, sy, cropSide, cropSide, 0, 0, size, size);

  const vig = ctx.createRadialGradient(size * 0.5, size * 0.44, size * 0.34, size * 0.5, size * 0.5, size * 0.72);
  vig.addColorStop(0, 'rgba(8,6,10,0)');
  vig.addColorStop(1, 'rgba(8,6,10,0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = 'rgba(18,14,20,0.92)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, size - 4, size - 4);
  ctx.strokeStyle = 'rgba(199,154,68,0.28)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  return encodeCanvas(canvas, true);
}

function composeSingle(res: ResolvedPaintedHero): Promise<ComposedHeroUrls> {
  const cached = COMPOSITE_CACHE.get(res.cacheKey);
  if (cached) return Promise.resolve(cached);
  const inflight = IN_FLIGHT.get(res.cacheKey);
  if (inflight) return inflight;

  const p = (async () => {
    const [bodyImg, headImg] = await Promise.all([loadImg(res.body.src), loadImg(res.head.src)]);
    const fighterCanvas = renderFighterCanvas(bodyImg, headImg, res);
    const urls: ComposedHeroUrls = {
      fighterUrl: encodeCanvas(fighterCanvas, true),
      portraitUrl: renderPortraitDataUrl(fighterCanvas, res),
    };
    if (COMPOSITE_CACHE.size >= MAX_CACHE) {
      const oldest = COMPOSITE_CACHE.keys().next().value;
      if (oldest !== undefined) COMPOSITE_CACHE.delete(oldest);
    }
    COMPOSITE_CACHE.set(res.cacheKey, urls);
    IN_FLIGHT.delete(res.cacheKey);
    return urls;
  })().catch((err) => {
    IN_FLIGHT.delete(res.cacheKey);
    throw err;
  });

  IN_FLIGHT.set(res.cacheKey, p);
  return p;
}

export function getCachedHeroComposite(
  appearance: CharacterAppearance,
  fallbackStyle?: CombatStyle,
  gearStyle?: CombatStyle,
): ComposedHeroUrls | null {
  const pRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, target: 'portrait' });
  const fRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, target: 'fighter' });
  const pCached = COMPOSITE_CACHE.get(pRes.cacheKey);
  const fCached = COMPOSITE_CACHE.get(fRes.cacheKey);
  if (pCached && fCached) {
    return { portraitUrl: pCached.portraitUrl, fighterUrl: fCached.fighterUrl };
  }
  return null;
}

export async function composePaintedHero(
  appearance: CharacterAppearance,
  fallbackStyle?: CombatStyle,
  gearStyle?: CombatStyle,
): Promise<ComposedHeroUrls> {
  const pRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, target: 'portrait' });
  const fRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, target: 'fighter' });
  if (pRes.cacheKey === fRes.cacheKey) {
    return composeSingle(pRes);
  }
  const [pUrls, fUrls] = await Promise.all([composeSingle(pRes), composeSingle(fRes)]);
  return { portraitUrl: pUrls.portraitUrl, fighterUrl: fUrls.fighterUrl };
}

export function useComposedHero(
  appearance: CharacterAppearance,
  fallbackStyle?: CombatStyle,
  gearStyle?: CombatStyle,
): { portraitSrc: string; fighterSrc: string } {
  const pRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, target: 'portrait' });
  const fRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, target: 'fighter' });
  const customValid =
    appearance.portraitMode === 'custom' &&
    typeof appearance.customPortraitDataUrl === 'string' &&
    appearance.customPortraitDataUrl.startsWith('data:image/')
      ? appearance.customPortraitDataUrl
      : null;

  const comboKey = `${pRes.cacheKey}||${fRes.cacheKey}`;
  const [composed, setComposed] = useState<ComposedHeroUrls | null>(() =>
    getCachedHeroComposite(appearance, fallbackStyle, gearStyle),
  );

  useEffect(() => {
    const pCached = COMPOSITE_CACHE.get(pRes.cacheKey);
    const fCached = COMPOSITE_CACHE.get(fRes.cacheKey);
    if (pCached && fCached) {
      setComposed({ portraitUrl: pCached.portraitUrl, fighterUrl: fCached.fighterUrl });
      return;
    }
    let cancelled = false;
    composePaintedHero(appearance, fallbackStyle, gearStyle)
      .then((urls) => {
        if (!cancelled) setComposed(urls);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [comboKey, appearance.bodyType, appearance.heroPortraitId, fallbackStyle, gearStyle]);

  return {
    portraitSrc: customValid ?? composed?.portraitUrl ?? pRes.head.src,
    fighterSrc: composed?.fighterUrl ?? fRes.body.src,
  };
}
