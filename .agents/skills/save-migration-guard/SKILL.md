---
name: save-migration-guard
description: >-
  Safety checklist for adding or modifying GameState, GameSettings, currencies, unlocks, or Rebirth logic in Thornkeep: Age of Embers.
  Use whenever changing saved data structures so older saves, exports/imports, Rebirth, offline sim, and all game modes stay safe.
---

# Save & Migration Guard

Whenever you add, rename, or change a persisted field in `GameState` or `GameSettings`, verify **all 6 lifecycle points** before finishing.

## 6-Point Lifecycle Checklist

1. **Types (`src/types/game.ts`)**
   - Make newly added fields optional (`field?: T`) when existing player saves may omit them, so TypeScript forces defensive reads (`?? default`).

2. **Defaults, Migration & Serialization (`src/engine/saveManager.ts`)**
   - Initialize the field in `createInitialState()`.
   - Defensively hydrate/normalize it in `migrateSave()` (validate types, clamp numbers, clone nested objects/arrays).
   - Confirm Base64 `exportSaveString()` / `importSaveString()` round-trips it cleanly without dropping data.
   - Check Electron save slot metadata parity if the field appears on the Save Slot cards (e.g., badges, titles, mode).

3. **Rebirth Keep vs. Reset (`src/engine/rebirthEngine.ts`)**
   - Explicitly decide whether the field **persists** across Rebirth (e.g., Pets, House Rep, Titles, Badges, Slot Empowering, Eternal/Pinnacle gear, Settings) or **resets** (e.g., `slayerTask`, `slayerTasksByTier`, active combat/task, transient buffs, temporary undo state).
   - Reset one-time non-Eternal gear flags so players are never soft-locked after Rebirth wipes non-Eternal items.

4. **Offline Simulation Parity (`src/engine/offlineEngine.ts`)**
   - If the field affects timers, incubators, passive Rep, skill actions, auto-equip, or combat rewards, ensure `simulateOfflineProgress()` applies the exact same logic as online ticks.

5. **Game Modes Compatibility**
   - Check behavior across **Standard**, **Turbo** (accelerated multipliers), **Hardcore** (permanent fallen state), and **Ironman** (self-found shop/trade locks).
   - Ensure Auto-Equip / QoL settings honor already-owned upgrades during save migration (including Linux saves).

6. **Regression Test & Build Verification**
   - Add a test in `tests/engine.test.ts` verifying default value, migration of an older save missing the field, export/import round-trip, and Rebirth keep/reset behavior.
   - Run:
     ```powershell
     npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test }
     ```
