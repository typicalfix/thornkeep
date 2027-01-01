---
name: sprite-pipeline
description: >-
  Enforces sprite, backdrop, facing, hero-part alignment, and token-efficient visual QA rules for Thornkeep: Age of Embers.
  Use when generating, adding, slicing, flipping, aligning, or auditing HD-2.5D sprites, hero parts, or zone backdrops.
---

# Sprite & Backdrop Pipeline

Follow these invariants whenever working on art assets in **Thornkeep: Age of Embers**.

## Asset Safety & Format
- Only bundle **original/generated** or **CC0/MIT** assets — never redistribute proprietary third-party art.
- Store game sprites as optimized **WebP** under `public/assets/sprites/` and register every key in `src/data/spriteMap.ts`.

## Visual Invariants
- **Hero Visuals:** Use solid HD-2.5D painted parts from `public/assets/sprites/hero_parts/` (relaxed standing bodies + modular heads/helms), composed via `src/engine/heroCompositor.ts` + `src/data/paintedHero.ts` with Auto-Outfit by gear style. Never introduce boxing poses or procedural-primitive 3D hero rigs.
- **Enemy Facing:** All monsters and World Bosses stand on the right and must face **left** toward the hero. If a sprite faces right, add its key to `RIGHT_FACING_ENEMY_SPRITES` in `src/data/spriteMap.ts` rather than re-encoding the image.
- **Seamless Backdrops:** `public/assets/sprites/backdrops/*.webp` must be **`>= 1024px` wide** with continuous walkable ground across the lower half. Keep the floor in `src/components/BattleArena3D.tsx` as a soft translucent radial glaze (no opaque dark floor slab).

## Token-Efficient QA
Prefer contact sheets and automated scene captures over opening dozens of individual image files:
1. Audit sprites via labeled contact sheets:
   ```powershell
   npm run audit:sprites
   ```
2. Capture live rendered scenes (real `preload.js` + `webSecurity: true`):
   ```powershell
   npm run verify:visual -- --scenes studio,melee,ranged,wide-woods
   ```
3. Inspect the generated outputs in `.tmp/visual-qa/` with `read_file` to verify alignment, facing, backdrop continuity, and tint matching.
4. Keep `.tmp/` gitignored; only copy refreshed README showcase captures into `docs/screenshots/` when visuals materially change and the user requests it.
