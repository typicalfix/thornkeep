import { useEffect, useState } from 'react';
import {
  resolvePaintedHero,
  type ArmorTintDef,
  type HeroGearArmorTints,
  type ResolvedPaintedHero,
} from '../data/paintedHero';
import type { CharacterAppearance, CombatStyle, PaintedHeroConfig, PortraitAuraId, PortraitFrameId, RaceId } from '../types/game';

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
  } else if (cfg.bgStyle === 'nebula') {
    const n1 = ctx.createRadialGradient(size * 0.28, size * 0.3, size * 0.04, size * 0.3, size * 0.32, size * 0.52);
    n1.addColorStop(0, 'rgba(130,90,235,0.42)');
    n1.addColorStop(0.55, 'rgba(65,120,210,0.2)');
    n1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = n1;
    ctx.fillRect(0, 0, size, size);
    const n2 = ctx.createRadialGradient(size * 0.78, size * 0.65, size * 0.03, size * 0.76, size * 0.62, size * 0.46);
    n2.addColorStop(0, 'rgba(92,224,255,0.28)');
    n2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = n2;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(235,244,255,0.72)';
    const stars = [
      [0.12, 0.16, 1.3], [0.24, 0.48, 1.0], [0.35, 0.14, 1.6], [0.68, 0.12, 1.2],
      [0.82, 0.24, 1.8], [0.9, 0.44, 1.1], [0.16, 0.74, 1.2], [0.86, 0.78, 1.4],
      [0.52, 0.09, 1.0], [0.74, 0.36, 0.9], [0.1, 0.38, 1.1],
    ];
    for (const [x, y, r] of stars) {
      ctx.beginPath();
      ctx.arc(size * x, size * y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cfg.bgStyle === 'frostpeak') {
    const sky = ctx.createLinearGradient(0, 0, 0, size);
    sky.addColorStop(0, 'rgba(130,200,245,0.22)');
    sky.addColorStop(0.65, 'rgba(28,52,74,0.1)');
    sky.addColorStop(1, 'rgba(12,24,36,0.4)');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = shade(-0.34);
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.lineTo(0, size * 0.56);
    ctx.lineTo(size * 0.18, size * 0.3);
    ctx.lineTo(size * 0.36, size * 0.62);
    ctx.lineTo(size * 0.72, size * 0.26);
    ctx.lineTo(size, size * 0.58);
    ctx.lineTo(size, size);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(220,244,255,0.48)';
    for (const [x, y, r] of [[0.18, 0.22, 1.8], [0.82, 0.18, 2.0], [0.28, 0.52, 1.4], [0.76, 0.46, 1.6], [0.1, 0.68, 1.5], [0.9, 0.66, 1.3]]) {
      ctx.beginPath();
      ctx.arc(size * x, size * y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cfg.bgStyle === 'throne') {
    const glow = ctx.createRadialGradient(size * 0.5, size * 0.36, size * 0.06, size * 0.5, size * 0.45, size * 0.68);
    glow.addColorStop(0, 'rgba(240,115,65,0.34)');
    glow.addColorStop(0.55, 'rgba(110,28,36,0.2)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    // Shattered obsidian crown-pillars
    ctx.fillStyle = shade(-0.48);
    for (const [x0, w, top] of [[0.06, 0.1, 0.18], [0.84, 0.1, 0.22], [0.18, 0.06, 0.36], [0.76, 0.06, 0.34]]) {
      ctx.fillRect(size * x0, size * top, size * w, size * (1 - top));
    }
    ctx.strokeStyle = 'rgba(242,196,102,0.28)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.34, size * 0.32, Math.PI * 0.9, Math.PI * 0.1, false);
    ctx.stroke();
  } else if (cfg.bgStyle === 'eclipse') {
    const halo = ctx.createRadialGradient(size * 0.5, size * 0.38, size * 0.2, size * 0.5, size * 0.38, size * 0.44);
    halo.addColorStop(0, 'rgba(255,95,88,0.68)');
    halo.addColorStop(0.42, 'rgba(205,46,62,0.26)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#0c080f';
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.38, size * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,148,112,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.38, size * 0.25, 0, Math.PI * 2);
    ctx.stroke();
  } else if (cfg.bgStyle === 'ashen_throne') {
    const glow = ctx.createRadialGradient(size * 0.5, size * 0.65, size * 0.08, size * 0.5, size * 0.5, size * 0.72);
    glow.addColorStop(0, 'rgba(255,112,48,0.48)');
    glow.addColorStop(0.48, 'rgba(130,30,22,0.28)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#180c0d';
    for (const [x0, w, top] of [[0.04, 0.11, 0.14], [0.85, 0.11, 0.18], [0.22, 0.07, 0.3], [0.71, 0.07, 0.28]]) {
      ctx.fillRect(size * x0, size * top, size * w, size * (1 - top));
    }
    ctx.fillStyle = 'rgba(255,190,92,0.78)';
    for (const [x, y, r] of [[0.18, 0.72, 2.1], [0.34, 0.28, 1.6], [0.66, 0.22, 1.9], [0.82, 0.64, 2.0], [0.5, 0.14, 1.5]]) {
      ctx.beginPath();
      ctx.arc(size * x, size * y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cfg.bgStyle === 'void_rift') {
    const rift = ctx.createRadialGradient(size * 0.5, size * 0.42, size * 0.08, size * 0.5, size * 0.42, size * 0.54);
    rift.addColorStop(0, 'rgba(12,6,22,0.96)');
    rift.addColorStop(0.32, 'rgba(168,85,247,0.52)');
    rift.addColorStop(0.62, 'rgba(56,189,248,0.26)');
    rift.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rift;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(196,132,252,0.52)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.42, size * 0.34, size * 0.19, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(103,232,249,0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.42, size * 0.28, size * 0.14, 0.3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (cfg.bgStyle === 'tempest_spire') {
    const storm = ctx.createRadialGradient(size * 0.5, size * 0.38, size * 0.06, size * 0.5, size * 0.42, size * 0.62);
    storm.addColorStop(0, 'rgba(103,232,249,0.48)');
    storm.addColorStop(0.45, 'rgba(34,116,165,0.28)');
    storm.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = storm;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(186,242,255,0.55)';
    ctx.lineWidth = 2;
    for (const r of [0.22, 0.31, 0.4]) {
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.4, size * r, 0.2, Math.PI * 1.45);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(224,248,255,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(size * 0.24, size * 0.08);
    ctx.lineTo(size * 0.3, size * 0.26);
    ctx.lineTo(size * 0.22, size * 0.36);
    ctx.lineTo(size * 0.29, size * 0.52);
    ctx.stroke();
  } else if (cfg.bgStyle === 'star_forge') {
    const forge = ctx.createRadialGradient(size * 0.5, size * 0.42, size * 0.08, size * 0.5, size * 0.42, size * 0.58);
    forge.addColorStop(0, 'rgba(255,215,102,0.42)');
    forge.addColorStop(0.5, 'rgba(120,86,204,0.24)');
    forge.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = forge;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(245,208,122,0.48)';
    ctx.lineWidth = 1.8;
    for (const r of [0.24, 0.34, 0.42]) {
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.42, size * r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,244,196,0.85)';
    for (const [x, y, r] of [[0.5, 0.08, 2.2], [0.84, 0.42, 2.0], [0.16, 0.42, 2.0], [0.26, 0.18, 1.7], [0.74, 0.18, 1.7]]) {
      ctx.beginPath();
      ctx.arc(size * x, size * y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.strokeStyle = 'rgba(180,155,220,0.16)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.42, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function paintAura(ctx: CanvasRenderingContext2D, size: number, aura: PortraitAuraId): void {
  if (aura === 'none') return;
  ctx.save();
  if (aura === 'embers') {
    const g = ctx.createRadialGradient(size * 0.5, size * 0.72, size * 0.08, size * 0.5, size * 0.62, size * 0.56);
    g.addColorStop(0, 'rgba(255,138,48,0.34)');
    g.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(255,204,112,0.82)';
    for (const [x, y, r] of [[0.14, 0.78, 2.2], [0.22, 0.42, 1.8], [0.84, 0.7, 2.4], [0.78, 0.3, 1.7], [0.3, 0.2, 1.5], [0.88, 0.46, 1.6]]) {
      ctx.beginPath();
      ctx.arc(size * x, size * y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (aura === 'frost') {
    const g = ctx.createRadialGradient(size * 0.5, size * 0.45, size * 0.14, size * 0.5, size * 0.5, size * 0.55);
    g.addColorStop(0, 'rgba(130,224,255,0.28)');
    g.addColorStop(1, 'rgba(80,175,240,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(224,248,255,0.82)';
    for (const [x, y, r] of [[0.16, 0.22, 2.0], [0.82, 0.18, 2.2], [0.12, 0.6, 1.5], [0.88, 0.58, 1.9], [0.28, 0.84, 1.6], [0.76, 0.82, 1.4]]) {
      ctx.beginPath();
      ctx.arc(size * x, size * y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (aura === 'arcane') {
    const g = ctx.createRadialGradient(size * 0.5, size * 0.46, size * 0.1, size * 0.5, size * 0.46, size * 0.5);
    g.addColorStop(0, 'rgba(182,130,255,0.34)');
    g.addColorStop(1, 'rgba(110,60,210,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(205,175,255,0.48)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.42, size * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (aura === 'holy') {
    const g = ctx.createRadialGradient(size * 0.5, size * 0.36, size * 0.12, size * 0.5, size * 0.36, size * 0.46);
    g.addColorStop(0, 'rgba(255,224,132,0.4)');
    g.addColorStop(1, 'rgba(240,185,72,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(255,228,148,0.52)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.36, size * 0.34, 0, Math.PI * 2);
    ctx.stroke();
  } else if (aura === 'shadow') {
    const g = ctx.createRadialGradient(size * 0.5, size * 0.55, size * 0.08, size * 0.5, size * 0.55, size * 0.56);
    g.addColorStop(0, 'rgba(110,68,168,0.36)');
    g.addColorStop(1, 'rgba(10,6,18,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  ctx.restore();
}

function paintPortraitFrame(ctx: CanvasRenderingContext2D, size: number, frameId: PortraitFrameId): void {
  const palette: Record<PortraitFrameId, { outer: string; inner: string; corner: string; glow?: string; width?: number }> = {
    none: { outer: 'rgba(18,14,20,0.92)', inner: 'rgba(199,154,68,0.28)', corner: 'transparent', width: 4 },
    iron: { outer: '#5e6673', inner: '#a4b0c2', corner: '#c7d1e0', width: 6 },
    ember: { outer: '#6e2e18', inner: '#f29544', corner: '#ffd285', glow: 'rgba(242,132,48,0.45)', width: 7 },
    frost: { outer: '#224f6e', inner: '#7ed8ff', corner: '#d9f5ff', glow: 'rgba(115,212,255,0.45)', width: 7 },
    void: { outer: '#321c4d', inner: '#a97ef2', corner: '#dfc7ff', glow: 'rgba(164,116,242,0.45)', width: 7 },
    gilded: { outer: '#7a581c', inner: '#f5ce6e', corner: '#fff0bd', glow: 'rgba(245,204,108,0.52)', width: 8 },
    eternal: { outer: '#145869', inner: '#7cf6ff', corner: '#e0fdff', glow: 'rgba(124,246,255,0.55)', width: 8 },
    astral_sovereign: { outer: '#3a2268', inner: '#c4a4fa', corner: '#7cf6ff', glow: 'rgba(196,164,250,0.58)', width: 9 },
    crimson_crown: { outer: '#5e1624', inner: '#ff6e7c', corner: '#ffd678', glow: 'rgba(255,96,120,0.55)', width: 8 },
    plague_bough: { outer: '#143d27', inner: '#52e088', corner: '#c7f9cc', glow: 'rgba(82,224,136,0.52)', width: 8 },
    magma_core: { outer: '#591e0e', inner: '#ff783c', corner: '#ffd485', glow: 'rgba(255,120,60,0.56)', width: 8 },
    abyssal_tide: { outer: '#0e3654', inner: '#5cd4ff', corner: '#d9f6ff', glow: 'rgba(92,212,255,0.54)', width: 8 },
    solar_seraph: { outer: '#694914', inner: '#ffe07d', corner: '#fff7d6', glow: 'rgba(255,224,125,0.62)', width: 9 },
    gauntlet_warden: { outer: '#144d38', inner: '#6ceaa3', corner: '#e6ffef', glow: 'rgba(108,234,163,0.58)', width: 8 },
    gauntlet_sovereign: { outer: '#6b4d14', inner: '#ffd066', corner: '#fff5cc', glow: 'rgba(255,208,102,0.62)', width: 9 },
    architect_ember: { outer: '#6e4e14', inner: '#ffd76b', corner: '#fff4c9', glow: 'rgba(255,215,107,0.62)', width: 9 },
    nethic_crown: { outer: '#3c1561', inner: '#d28cff', corner: '#ffe18a', glow: 'rgba(210,140,255,0.62)', width: 9 },
    vanguard_crest: { outer: '#692418', inner: '#ff8b6b', corner: '#ffd9b0', glow: 'rgba(255,139,107,0.58)', width: 9 },
    founder_halo: { outer: '#145869', inner: '#7cf6ff', corner: '#ffffff', glow: 'rgba(124,246,255,0.62)', width: 9 },
    patron_gilt: { outer: '#593d12', inner: '#f5cf78', corner: '#fff2cc', glow: 'rgba(245,207,120,0.58)', width: 9 },
    herald_radiance: { outer: '#631a48', inner: '#ff8cd4', corner: '#ffe0f4', glow: 'rgba(255,140,212,0.6)', width: 9 },
  };
  const f = palette[frameId] ?? palette.none;
  const w = f.width ?? 6;
  ctx.save();
  if (f.glow) {
    ctx.strokeStyle = f.glow;
    ctx.lineWidth = w + 5;
    ctx.strokeRect(2, 2, size - 4, size - 4);
  }
  ctx.strokeStyle = f.outer;
  ctx.lineWidth = w;
  ctx.strokeRect(w / 2, w / 2, size - w, size - w);

  ctx.strokeStyle = f.inner;
  ctx.lineWidth = frameId === 'none' ? 1.2 : 2.2;
  const inset = frameId === 'none' ? 5 : w + 1;
  ctx.strokeRect(inset, inset, size - inset * 2, size - inset * 2);

  if (frameId !== 'none') {
    ctx.fillStyle = f.corner;
    const cLen = frameId === 'iron' ? 14 : 20;
    const cThick = 4;
    // Four ornate corner brackets
    const corners: Array<[number, number, number, number]> = [
      [0, 0, 1, 1],
      [size, 0, -1, 1],
      [0, size, 1, -1],
      [size, size, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.fillRect(cx, cy, dx * cLen, dy * cThick);
      ctx.fillRect(cx, cy, dx * cThick, dy * cLen);
    }
    if (
      frameId === 'gilded' ||
      frameId === 'eternal' ||
      frameId === 'astral_sovereign' ||
      frameId === 'crimson_crown' ||
      frameId === 'plague_bough' ||
      frameId === 'magma_core' ||
      frameId === 'abyssal_tide' ||
      frameId === 'solar_seraph' ||
      frameId === 'gauntlet_warden' ||
      frameId === 'gauntlet_sovereign' ||
      frameId === 'architect_ember' ||
      frameId === 'nethic_crown' ||
      frameId === 'vanguard_crest' ||
      frameId === 'founder_halo' ||
      frameId === 'patron_gilt' ||
      frameId === 'herald_radiance'
    ) {
      // Diamond gem accents on midpoints
      const drawGem = (gx: number, gy: number) => {
        ctx.beginPath();
        ctx.moveTo(gx, gy - 5);
        ctx.lineTo(gx + 5, gy);
        ctx.lineTo(gx, gy + 5);
        ctx.lineTo(gx - 5, gy);
        ctx.closePath();
        ctx.fill();
      };
      drawGem(size / 2, 7);
      drawGem(size / 2, size - 7);
      drawGem(7, size / 2);
      drawGem(size - 7, size / 2);
    }
  }
  ctx.restore();
}

function renderFighterCanvas(
  fighterImg: HTMLImageElement,
  res: ResolvedPaintedHero,
): HTMLCanvasElement {
  const size = 384;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Unified single-canvas full-body fighter sprite (zero detached head stitching!)
  ctx.drawImage(fighterImg, 0, 0, size, size);

  // Face-safe painterly armor tint: keeps face, eyes, hair, horns & fur natural color
  // while applying the chosen or Boss Trophy tint smoothly to armor, cloak & boots.
  if (res.tint.id !== 'original' && res.tint.opacity > 0) {
    const tinted = applyPainterlyTint(fighterImg, res.tint, size, size);
    const tCtx = tinted.getContext('2d');
    if (tCtx) {
      const faceSafeY = res.raceId === 'dwarf' ? 168 : 118;
      tCtx.globalCompositeOperation = 'destination-in';
      const mask = tCtx.createLinearGradient(0, faceSafeY, 0, faceSafeY + 28);
      mask.addColorStop(0, 'rgba(0,0,0,0)');
      mask.addColorStop(1, 'rgba(0,0,0,1)');
      tCtx.fillStyle = mask;
      tCtx.fillRect(0, 0, size, size);
    }
    ctx.drawImage(tinted, 0, 0);
  }
  return canvas;
}

function renderPortraitDataUrl(headImg: HTMLImageElement, res: ResolvedPaintedHero): string {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  paintBackdrop(ctx, size, res.config);
  paintAura(ctx, size, res.portraitAura);

  // Direct high-res portrait bust from the 192x192 painted face/headgear sprite (zero collar seam!)
  let bustSource: CanvasImageSource = headImg;
  if (res.head.category === 'helms' && res.helmTint.id !== 'original') {
    bustSource = applyPainterlyTint(headImg, res.helmTint, 192, 192);
  }

  const drawSize = 224;
  const dx = (size - drawSize) / 2;
  const dy = 22;
  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');
  if (bCtx) {
    bCtx.drawImage(bustSource, dx, dy, drawSize, drawSize);
    bCtx.globalCompositeOperation = 'destination-out';
    const fade = bCtx.createLinearGradient(0, 204, 0, 248);
    fade.addColorStop(0, 'rgba(0,0,0,0)');
    fade.addColorStop(1, 'rgba(0,0,0,1)');
    bCtx.fillStyle = fade;
    bCtx.fillRect(0, 204, size, size - 204);
    ctx.drawImage(bCanvas, 0, 0);
  } else {
    ctx.drawImage(bustSource, dx, dy, drawSize, drawSize);
  }

  const vig = ctx.createRadialGradient(size * 0.5, size * 0.44, size * 0.34, size * 0.5, size * 0.5, size * 0.72);
  vig.addColorStop(0, 'rgba(8,6,10,0)');
  vig.addColorStop(1, 'rgba(8,6,10,0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);

  paintPortraitFrame(ctx, size, res.portraitFrame);

  return encodeCanvas(canvas, true);
}

function composeSingle(res: ResolvedPaintedHero): Promise<ComposedHeroUrls> {
  const cached = COMPOSITE_CACHE.get(res.cacheKey);
  if (cached) return Promise.resolve(cached);
  const inflight = IN_FLIGHT.get(res.cacheKey);
  if (inflight) return inflight;

  const p = (async () => {
    const [fighterImg, headImg] = await Promise.all([loadImg(res.fighterSrc), loadImg(res.head.src)]);
    const fighterCanvas = renderFighterCanvas(fighterImg, res);
    const urls: ComposedHeroUrls = {
      fighterUrl: encodeCanvas(fighterCanvas, true),
      portraitUrl: renderPortraitDataUrl(headImg, res),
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
  gearTints?: HeroGearArmorTints,
  raceId?: RaceId | null,
): ComposedHeroUrls | null {
  const pRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, gearTints, target: 'portrait', raceId });
  const fRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, gearTints, target: 'fighter', raceId });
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
  gearTints?: HeroGearArmorTints,
  raceId?: RaceId | null,
): Promise<ComposedHeroUrls> {
  const pRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, gearTints, target: 'portrait', raceId });
  const fRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, gearTints, target: 'fighter', raceId });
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
  gearTints?: HeroGearArmorTints,
  raceId?: RaceId | null,
): { portraitSrc: string; fighterSrc: string } {
  const pRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, gearTints, target: 'portrait', raceId });
  const fRes = resolvePaintedHero(appearance, { combatStyle: fallbackStyle, gearStyle, gearTints, target: 'fighter', raceId });
  const customValid =
    appearance.portraitMode === 'custom' &&
    typeof appearance.customPortraitDataUrl === 'string' &&
    appearance.customPortraitDataUrl.startsWith('data:image/')
      ? appearance.customPortraitDataUrl
      : null;

  const comboKey = `${pRes.cacheKey}||${fRes.cacheKey}`;
  const [composed, setComposed] = useState<ComposedHeroUrls | null>(() =>
    getCachedHeroComposite(appearance, fallbackStyle, gearStyle, gearTints, raceId),
  );

  useEffect(() => {
    const pCached = COMPOSITE_CACHE.get(pRes.cacheKey);
    const fCached = COMPOSITE_CACHE.get(fRes.cacheKey);
    if (pCached && fCached) {
      setComposed({ portraitUrl: pCached.portraitUrl, fighterUrl: fCached.fighterUrl });
      return;
    }
    let cancelled = false;
    composePaintedHero(appearance, fallbackStyle, gearStyle, gearTints, raceId)
      .then((urls) => {
        if (!cancelled) setComposed(urls);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [comboKey, appearance.bodyType, appearance.heroPortraitId, fallbackStyle, gearStyle, gearTints?.bodyTint, gearTints?.helmTint, gearTints?.autoHeadId, gearTints?.autoOutfitId, raceId]);

  return {
    portraitSrc: customValid ?? composed?.portraitUrl ?? pRes.head.src,
    fighterSrc: composed?.fighterUrl ?? fRes.fighterSrc,
  };
}
