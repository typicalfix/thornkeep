# Thornkeep: Age of Embers — Project Rules

## Stack & Environment
- Native Windows Electron 35 idle RPG (`React 18` + `Vite 6` + `Zustand 5` + `Three.js` HD-2.5D + `TypeScript`).
- Repo: `https://github.com/typicalfix/thornkeep` (currently beta; version lives in both `package.json` and `src/data/version.ts`).
- Shell is **Windows PowerShell 5.1**: do not use `&&` or `||`; chain with `;` and check `$LASTEXITCODE`.

## Fast Iteration Workflow
- During UI, sprite, or balance tweaks, prefer **`npm run dev`** (hot-reload Electron) or **`npm run verify:visual -- --scenes ...`** instead of rebuilding the 192 MB `.exe` after every edit.
- Only run **`npm run package:win`** once a batch of changes is finalized. Always check `Get-Process -Name "Thornkeep*"` first so Windows file locks don't break packaging.
- Batch related checks in one turn:
  ```powershell
  npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test; if ($LASTEXITCODE -eq 0) { npm run build } }
  ```

## Visual & Design Invariants
- **21 clean skills** — no Astrology, no Summoning, no Runes, no Mastery pool bloat.
- **Bank Loadout Isolation** — browsing/editing Equipment Sets in `BankView.tsx` must never alter `state.activeEquipmentSet` or `state.combatStyle` unless the user explicitly clicks "Use in Combat".
- **Hero Visuals** — solid HD-2.5D painted sprites from `public/assets/sprites/hero_parts/` (12 relaxed standing bodies + 16 heads/helms), composed via `src/engine/heroCompositor.ts` + `src/data/paintedHero.ts` with Auto-Outfit by gear style. No boxing poses, no procedural-primitive 3D rigs.
- **Enemy Facing** — all monsters and bosses stand on the right and must face **left** toward the hero. Add right-facing keys to `RIGHT_FACING_ENEMY_SPRITES` in `src/data/spriteMap.ts` instead of re-encoding WebPs.
- **High-Res Seamless Backdrops** — `public/assets/sprites/backdrops/*.webp` must stay `>= 1024px` wide with continuous walkable ground across the lower half. Keep `BattleArena3D.tsx`'s floor as a soft translucent radial glaze (no opaque dark floor slab).
- **Token-Efficient QA** — inspect sprites via `npm run audit:sprites` (labeled contact sheets) and live scenes via `npm run verify:visual` (real `preload.js` + `webSecurity: true`) rather than reading dozens of individual images.

## Releases & Asset Safety
- Never commit, tag, or push to GitHub unless the user explicitly asks after reviewing locally.
- When asked to publish a release, activate and follow `.agents/skills/release-thornkeep/SKILL.md` (`npm run release:prep -- --version <semver>`).
- Never commit `.tmp/` or `release/`.
- Only bundle original/generated or CC0/MIT assets — no proprietary assets redistributed in the public repo.
