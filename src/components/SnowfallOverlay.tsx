import React, { useEffect, useRef } from 'react';
import { shouldRenderSnowfall, THEMES_BY_ID } from '../data/themes';
import { useGameStore } from '../engine/gameStore';

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
}

const FLAKE_COUNT = 56;

function makeFlake(width: number, height: number, randomY: boolean): Snowflake {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -8 - Math.random() * 24,
    r: 0.9 + Math.random() * 1.8,
    vy: 16 + Math.random() * 32,
    swayAmp: 8 + Math.random() * 18,
    swayFreq: 0.35 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.25 + Math.random() * 0.53,
  };
}

export const SnowfallOverlay: React.FC = React.memo(() => {
  const theme = useGameStore((s) => s.state.settings.theme);
  const winterSnowMode = useGameStore((s) => s.state.settings.winterSnowMode);
  const calmVisuals = useGameStore((s) => Boolean(s.state.settings.calmVisuals));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const active = shouldRenderSnowfall(theme, winterSnowMode, calmVisuals);
  const isLightTheme = Boolean(THEMES_BY_ID[theme ?? 'thornkeep']?.isLight);

  useEffect(() => {
    if (!active) return;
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

    const flakes: Snowflake[] = Array.from({ length: FLAKE_COUNT }, () =>
      makeFlake(width, height, true),
    );
    const rgb = isLightTheme ? '110, 152, 188' : '234, 247, 255';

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
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.x += (Math.sin(elapsedSec * f.swayFreq + f.phase) * f.swayAmp + 4) * dt;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        else if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${f.alpha.toFixed(2)})`;
        ctx.fill();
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
  }, [active, isLightTheme]);

  if (!active) return null;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return null;
  }

  return <canvas ref={canvasRef} className="snowfall-overlay-canvas" aria-hidden="true" />;
});
