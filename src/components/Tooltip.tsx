import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../engine/gameStore';

export interface TooltipProps {
  title: string;
  subtitle?: string;
  accent?: string;
  lines?: Array<string | { text: string; color?: string }>;
  footer?: string;
  children: React.ReactElement;
}

export const Tooltip: React.FC<TooltipProps> = ({
  title,
  subtitle,
  accent,
  lines,
  footer,
  children,
}) => {
  const showTooltips = useGameStore((s) => s.state.settings.showTooltips !== false);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: -9999, left: -9999 });

  useEffect(() => {
    if (!open || !showTooltips || !triggerRef.current) return;
    const update = () => {
      const el = triggerRef.current;
      const tip = tipRef.current;
      if (!el) return;
      const cssZoom = parseFloat(document.documentElement.style.zoom || '1') || 1;
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth / cssZoom;
      const vh = window.innerHeight / cssZoom;
      const rLeft = rect.left / cssZoom;
      const rTop = rect.top / cssZoom;
      const rBottom = rect.bottom / cssZoom;
      const rWidth = rect.width / cssZoom;
      const tipW = tip?.offsetWidth ?? 260;
      const tipH = tip?.offsetHeight ?? 90;
      const pad = 10;

      let top = rBottom + 8;
      if (top + tipH > vh - pad) {
        top = rTop - tipH - 8;
      }
      top = Math.max(pad, Math.min(Math.max(pad, vh - tipH - pad), top));
      let left = rLeft + rWidth / 2 - tipW / 2;
      left = Math.max(pad, Math.min(Math.max(pad, vw - tipW - pad), left));
      setPos({ top, left });
    };
    const raf = requestAnimationFrame(update);
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open, showTooltips]);

  if (!showTooltips) return children;

  return (
    <>
      <span
        ref={triggerRef}
        className="tooltip-trigger"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        {children}
      </span>
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={tipRef}
            role="tooltip"
            className="av-tooltip"
            style={{
              top: pos.top,
              left: pos.left,
              borderColor: accent ?? 'var(--border-gold)',
            }}
          >
            <div className="av-tooltip-title" style={{ color: accent ?? 'var(--gold-bright)' }}>
              {title}
            </div>
            {subtitle && <div className="av-tooltip-sub">{subtitle}</div>}
            {lines && lines.length > 0 && (
              <ul className="av-tooltip-list">
                {lines.map((line, i) =>
                  typeof line === 'string' ? (
                    <li key={i}>{line}</li>
                  ) : (
                    <li key={i} style={{ color: line.color, fontWeight: line.color ? 700 : undefined }}>
                      {line.text}
                    </li>
                  ),
                )}
              </ul>
            )}
            {footer && <div className="av-tooltip-footer">{footer}</div>}
          </div>,
          document.body,
        )}
    </>
  );
};
