---
name: linux-electron-qa
description: >-
  Cross-platform Windows and Linux Electron QA checklist covering AppImage runtime safety, dialog compositor rules, zoom-safe UI, and live verification.
  Use when debugging Linux issues, editing modals or CSS animations, changing electron/main.ts, or preparing cross-platform checks.
---

# Linux & Electron QA

Use this checklist whenever touching Electron shell code, `<dialog>` modals, animations, tooltips/context menus, UI scaling, or Linux AppImage builds.

## Linux & AppImage Invariants (`electron/main.ts`)
- AppImage ships with the modern static **FUSE3** runtime and applies `--no-sandbox` automatically for Ubuntu 24.04+ / AppArmor environments.
- Preserve GPU fallback support (`THORNKEEP_DISABLE_GPU=1` / `--disable-gpu`) calling `app.disableHardwareAcceleration()`.
- Keep startup/GPU errors logged to `crash.log` inside `app.getPath('userData')`.
- Defer system tray creation on Linux until minimize-to-tray is explicitly enabled (avoids GTK/indicator startup crashes).

## `<dialog>` Compositor & Animation Rules (`src/components/Modals.tsx`, `src/styles/theme.css`)
- Linux Chromium/Electron can double-paint/ghost animated elements inside native `<dialog>` top-layers (`::backdrop { backdrop-filter: blur(...) }`):
  - Avoid combining CSS `transform` keyframe animations with `filter: blur(...)` or stacked SVG `filter: drop-shadow(...)` inside dialogs. Use smooth multi-stop `radial-gradient` halos and crisp SVG stroke layers instead.
  - Wrap animated ceremony stages with `isolation: isolate; contain: paint;`.
  - Use `translate3d(...)`, `backface-visibility: hidden`, and `will-change: transform` on animated sprites.
  - Always clear pending `setTimeout` handles when skipping an animation, guard against accidental double-clicks (`~140ms`), and remount with a monotonic sequence key on consecutive opens.
  - Respect `@media (prefers-reduced-motion: reduce)`.

## UI Scaling & Zoom Safety
- Native Electron scaling uses `window.thornkeepNative.setZoomFactor(scale)` (`src/App.tsx`); browser fallback uses `document.documentElement.style.zoom`.
- Keep UI scaling in crisp **5% steps** (`85%–180%`) and ensure tooltips/context menus remain properly positioned under active zoom levels.

## Verification
1. Typecheck both renderer and Electron main process:
   ```powershell
   npm run typecheck; if ($LASTEXITCODE -eq 0) { npm run build }
   ```
2. Run live visual verification (uses real `preload.js` + `webSecurity: true`):
   ```powershell
   npm run verify:visual -- --scenes studio,melee,ranged,wide-woods
   ```
3. Before packaging on Windows, check no `Thornkeep*` process holds a file lock (`Get-Process -Name "Thornkeep*" -ErrorAction SilentlyContinue`).
4. For Linux release builds, rely on `.github/workflows/build-linux-appimage.yml` and confirm the smoke-test launch step passes cleanly.
