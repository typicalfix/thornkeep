export const UI_BASE_WIDTH = 1440;
export const UI_BASE_HEIGHT = 900;
export const AUTO_FIT_MIN = 0.55;
export const AUTO_FIT_MAX = 1.45;
export const EFFECTIVE_MIN = 0.52;
export const EFFECTIVE_MAX = 1.8;

/**
 * Computes the effective UI zoom factor.
 * - When `autoFitUi` is true, smoothly scales to fit the window relative to 1440x900
 *   (clamped 0.55x–1.45x) and multiplies by the user's manual `uiScale` fine offset.
 * - When `autoFitUi` is false, applies the manual `uiScale` directly (0.85x–1.8x).
 */
export function computeEffectiveUiScale(
  viewportWidth: number,
  viewportHeight: number,
  manualScale: number,
  autoFitUi: boolean,
): number {
  const offset = Math.max(0.75, Math.min(1.8, Number(manualScale) || 1));
  if (!autoFitUi) {
    return Math.round(Math.max(0.85, Math.min(1.8, offset)) * 100) / 100;
  }
  const validDims = Number.isFinite(viewportWidth) && viewportWidth > 0 && Number.isFinite(viewportHeight) && viewportHeight > 0;
  const baseFit = validDims
    ? Math.max(
        AUTO_FIT_MIN,
        Math.min(
          AUTO_FIT_MAX,
          Math.min(viewportWidth / UI_BASE_WIDTH, viewportHeight / UI_BASE_HEIGHT),
        ),
      )
    : 1;
  return Math.round(Math.max(EFFECTIVE_MIN, Math.min(EFFECTIVE_MAX, baseFit * offset)) * 100) / 100;
}

/**
 * Reads the unzoomed logical window size so changing Electron's zoomFactor
 * never triggers a resize feedback loop.
 */
export function readUnzoomedViewportSize(): { width: number; height: number } {
  if (typeof window === 'undefined') {
    return { width: UI_BASE_WIDTH, height: UI_BASE_HEIGHT };
  }
  const rawW = window.innerWidth;
  const rawH = window.innerHeight;
  const nativeZoom = window.thornkeepNative?.getZoomFactor?.();
  if (typeof nativeZoom === 'number' && Number.isFinite(nativeZoom) && nativeZoom > 0) {
    return { width: Math.round(rawW * nativeZoom), height: Math.round(rawH * nativeZoom) };
  }
  return { width: rawW, height: rawH };
}
