import React, { useEffect, useRef } from 'react';
import { resolveThemeAmbientEffect, THEMES_BY_ID, type ThemeAmbientEffect } from '../data/themes';
import { useGameStore } from '../engine/gameStore';

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  rot: number;
  rotSpeed: number;
  color: string;
}

const COUNT_BY_EFFECT: Record<ThemeAmbientEffect, number> = {
  snow: 56,
  embers: 48,
  petals: 42,
  stardust: 56,
  leaves: 36,
  fireflies: 34,
};

const EMBER_COLORS = ['255, 168, 76', '255, 122, 48', '255, 222, 128'];
const PETAL_COLORS = ['255, 198, 220', '246, 164, 198', '255, 228, 238'];
const STAR_COLORS = ['216, 238, 255', '154, 212, 255', '210, 190, 255'];
const LEAF_COLORS = ['229, 134, 58', '204, 88, 48', '242, 178, 76', '172, 68, 44'];
const FIREFLY_COLORS = ['162, 255, 196', '238, 255, 148', '114, 238, 174'];

function pickColor(palette: string[]): string {
  return palette[Math.floor(Math.random() * palette.length)];
}

function makeParticle(
  effect: ThemeAmbientEffect,
  width: number,
  height: number,
  randomY: boolean,
  isLightTheme: boolean,
): Particle {
  const x = Math.random() * width;
  if (effect === 'embers') {
    return {
      x,
      y: randomY ? Math.random() * height : height + 10 + Math.random() * 30,
      r: 1.0 + Math.random() * 2.0,
      vy: -(22 + Math.random() * 38),
      vx: (Math.random() - 0.5) * 10,
      swayAmp: 10 + Math.random() * 20,
      swayFreq: 0.7 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.55,
      rot: 0,
      rotSpeed: 0,
      color: pickColor(EMBER_COLORS),
    };
  }
  if (effect === 'petals') {
    return {
      x,
      y: randomY ? Math.random() * height : -12 - Math.random() * 30,
      r: 3.0 + Math.random() * 2.6,
      vy: 14 + Math.random() * 22,
      vx: 8 + Math.random() * 12,
      swayAmp: 16 + Math.random() * 24,
      swayFreq: 0.45 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.32 + Math.random() * 0.42,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.6,
      color: pickColor(PETAL_COLORS),
    };
  }
  if (effect === 'stardust') {
    return {
      x,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.7,
      vy: -(3 + Math.random() * 8),
      vx: (Math.random() - 0.5) * 5,
      swayAmp: 4 + Math.random() * 10,
      swayFreq: 0.8 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.22 + Math.random() * 0.58,
      rot: 0,
      rotSpeed: 0,
      color: pickColor(STAR_COLORS),
    };
  }
  if (effect === 'leaves') {
    return {
      x,
      y: randomY ? Math.random() * height : -14 - Math.random() * 34,
      r: 3.8 + Math.random() * 2.8,
      vy: 18 + Math.random() * 24,
      vx: 10 + Math.random() * 14,
      swayAmp: 18 + Math.random() * 26,
      swayFreq: 0.4 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.36 + Math.random() * 0.4,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.9,
      color: pickColor(LEAF_COLORS),
    };
  }
  if (effect === 'fireflies') {
    return {
      x,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 2.0,
      vy: (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 12,
      swayAmp: 14 + Math.random() * 22,
      swayFreq: 0.5 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.6,
      rot: 0,
      rotSpeed: 0,
      color: pickColor(FIREFLY_COLORS),
    };
  }
  // snow
  return {
    x,
    y: randomY ? Math.random() * height : -8 - Math.random() * 24,
    r: 0.9 + Math.random() * 1.8,
    vy: 16 + Math.random() * 32,
    vx: 4,
    swayAmp: 8 + Math.random() * 18,
    swayFreq: 0.35 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.25 + Math.random() * 0.53,
    rot: 0,
    rotSpeed: 0,
    color: isLightTheme ? '110, 152, 188' : '234, 247, 255',
  };
}

export const SnowfallOverlay: React.FC = React.memo(() => {
  const theme = useGameStore((s) => s.state.settings.theme);
  const winterSnowMode = useGameStore((s) => s.state.settings.winterSnowMode);
  const calmVisuals = useGameStore((s) => Boolean(s.state.settings.calmVisuals));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const effect = resolveThemeAmbientEffect(theme, winterSnowMode, calmVisuals);
  const isLightTheme = Boolean(THEMES_BY_ID[theme ?? 'thornkeep']?.isLight);

  useEffect(() => {
    if (!effect) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: Particle[] = Array.from({ length: COUNT_BY_EFFECT[effect] }, () =>
      makeParticle(effect, width, height, true, isLightTheme),
    );

    let rafId = 0;
    let lastTs = 0;
    let elapsedSec = 0;
    let hidden = document.hidden;

    const draw = (ts: number) => {
      if (hidden) {
        rafId = 0;
        return;
      }
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      elapsedSec += dt;

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.vy * dt;
        p.x += (Math.sin(elapsedSec * p.swayFreq + p.phase) * p.swayAmp + p.vx) * dt;
        if (p.rotSpeed) p.rot += p.rotSpeed * dt;

        if (effect === 'embers') {
          if (p.y < -16) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
        } else if (effect === 'stardust' || effect === 'fireflies') {
          if (p.y < -12) p.y = height + 12;
          else if (p.y > height + 12) p.y = -12;
        } else if (p.y > height + 16) {
          p.y = -14;
          p.x = Math.random() * width;
        }

        if (p.x > width + 18) p.x = -18;
        else if (p.x < -18) p.x = width + 18;

        const twinkle =
          effect === 'stardust' || effect === 'fireflies' || effect === 'embers'
            ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsedSec * (p.swayFreq * 2.2) + p.phase))
            : 1;
        const alpha = Math.max(0.08, Math.min(0.95, p.alpha * twinkle));

        if (effect === 'petals' || effect === 'leaves') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * (effect === 'petals' ? 0.56 : 0.44), 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(2)})`;
          ctx.fill();
          ctx.restore();
        } else if (effect === 'fireflies' || effect === 'embers') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${(alpha * 0.22).toFixed(2)})`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(2)})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(2)})`;
          ctx.fill();
        }
      }
      rafId = window.requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(draw);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (!hidden) {
      rafId = window.requestAnimationFrame(draw);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [effect, isLightTheme]);

  if (!effect) return null;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return null;
  }

  return <canvas ref={canvasRef} className="snowfall-overlay-canvas" aria-hidden="true" />;
});
