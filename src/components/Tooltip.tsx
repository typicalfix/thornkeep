import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../engine/gameStore';

export interface TooltipProps {
  title: string;
  subtitle?: string;
  accent?: string;
  lines?: Array<string | { text: string; color?: string }>;
  footer?: string;
  triggerOnClick?: boolean;
  triggerClassName?: string;
  triggerStyle?: React.CSSProperties;
  children: React.ReactElement;
}

export const Tooltip: React.FC<TooltipProps> = ({
  title,
  subtitle,
  accent,
  lines,
  footer,
  triggerOnClick = false,
  triggerClassName,
  triggerStyle,
  children,
}) => {
  const showTooltips = useGameStore((s) => s.state.settings.showTooltips !== false);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || pinned;
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: -9999, left: -9999 });

  useEffect(() => {
    if (!pinned) return;
    const onDocDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (triggerRef.current?.contains(target) || tipRef.current?.contains(target)) return;
      setPinned(false);
      setHovered(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinned(false);
        setHovered(false);
      }
    };
    window.addEventListener('mousedown', onDocDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDocDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [pinned]);

  useEffect(() => {
    if (!open || !showTooltips || !triggerRef.current) {
      setPos({ top: -9999, left: -9999 });
      return;
    }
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
  }, [open, showTooltips, lines?.length]);

  if (!showTooltips) return children;

  const portalTarget =
    typeof document !== 'undefined'
      ? (triggerRef.current?.closest('dialog[open]') ?? document.body)
      : null;

  return (
    <>
      <span
        ref={triggerRef}
        className={`tooltip-trigger ${triggerClassName ?? ''}`}
        style={triggerStyle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onClick={
          triggerOnClick
            ? (e) => {
                e.stopPropagation();
                e.preventDefault();
                setPinned((v) => !v);
              }
            : undefined
        }
      >
        {children}
      </span>
      {open &&
        portalTarget &&
        createPortal(
          <div
            ref={tipRef}
            role="tooltip"
            className={`av-tooltip ${pinned ? 'is-pinned' : ''}`}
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
          portalTarget,
        )}
    </>
  );
};

export interface ItemTooltipAnchorProps extends TooltipProps {
  iconCorner?: 'top-right' | 'top-left' | 'bottom-right';
  wrapperClassName?: string;
  wrapperStyle?: React.CSSProperties;
  showIcon?: boolean;
}

export const ItemTooltipAnchor: React.FC<ItemTooltipAnchorProps> = ({
  iconCorner = 'top-right',
  wrapperClassName,
  wrapperStyle,
  showIcon = true,
  children,
  ...tooltipProps
}) => {
  const showTooltips = useGameStore((s) => s.state.settings.showTooltips !== false);
  const mode = useGameStore((s) => s.state.settings.itemTooltipMode ?? 'icon');

  if (!showTooltips) return children;
  if (mode === 'tile') {
    return (
      <Tooltip {...tooltipProps} triggerClassName={wrapperClassName} triggerStyle={wrapperStyle}>
        {children}
      </Tooltip>
    );
  }

  return (
    <div className={`item-tooltip-wrap ${wrapperClassName ?? ''}`} style={wrapperStyle}>
      {children}
      {showIcon && (
        <span className={`item-info-anchor corner-${iconCorner}`}>
          <Tooltip {...tooltipProps} triggerOnClick>
            <span
              role="button"
              tabIndex={0}
              className="item-info-badge"
              aria-label={`Inspect ${tooltipProps.title}`}
              onMouseDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation();
                  e.preventDefault();
                  e.currentTarget.click();
                }
              }}
            >
              i
            </span>
          </Tooltip>
        </span>
      )}
    </div>
  );
};
