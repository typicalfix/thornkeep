---
name: add-content-pack
description: >-
  Checklist and wiring runbook for adding monsters, World Bosses, zones, gear, uniques, pets, eggs, quests, titles, or badges to Thornkeep: Age of Embers.
  Use when adding new gameplay content so no data table, sprite map, shop guard, or test is missed.
---

# Add Content Pack

Follow the matching checklist whenever adding new playable content to **Thornkeep: Age of Embers**. Keep the clean 22-skill roster (no Astrology, no Summoning, no Runes, no Mastery pool bloat).

## Checklists by Content Type

### Monsters, Zones & World Bosses
- `src/data/combat.ts`:
  - Give every monster and boss `>= 6` varied drops plus a dedicated unique or ultra-rare set drop.
  - For World Bosses, set `recommendedLevel`, `rebirthReq` (if gated), `factionRepReward`, `firstClearRewards`, and `mythicDrops`.
- `src/data/spriteMap.ts`:
  - Register the WebP path.
  - Monsters stand on the right and must face **left** — add right-facing sprites to `RIGHT_FACING_ENEMY_SPRITES` instead of re-encoding WebPs.
- `src/data/supportSystems.ts`:
  - Add new monsters/bosses to `SLAYER_TIERS`.
  - Verify `getBossContractSealRange(bossId)` produces appropriate Sovereign Seals for the boss's `recommendedLevel`.

### Gear, Sets, Uniques & Pinnacles
- `src/data/items.ts`:
  - Define rarity, value, slots, and clean stat budgets.
  - Keep `uniqueDropFrom` / `isPinnacle` items separate from armor set wildcards (never let uniques trigger set bonuses).
- `src/engine/itemHelpers.ts`:
  - Confirm `scoreItemPower` and `getJewelryRole` handle new stats cleanly so crafting sidegrade/upgrade badges stay accurate.
- `src/data/actions.ts`:
  - If craftable, add the recipe and let `src/engine/progressionCurve.ts` assign its dynamic unlock level (do not hardcode manual tier tables).
- Shop / Bounty additions:
  - Block direct item/gear purchases for `state.gameMode === 'ironman'` where appropriate.

### Pets & Mystery Eggs
- `src/data/realmSystems.ts`:
  - Add to `PETS` with `sourceType` (`'skill' | 'combat' | 'boss' | 'egg'`), `passiveModifiers`, and `companionSkillKind` (`'strike' | 'hex' | 'mend' | 'aegis'`).
- `src/data/petSystems.ts`:
  - Only add egg-exclusive hatchlings to `MYSTERY_EGGS[i].exclusivePetIds` — never mix wild Skill/Combat/Boss pets into Mystery Eggs.
- `src/data/spriteMap.ts`:
  - Register the pet's WebP sprite key (and optional `spriteFilter` tint).

### Quests, Titles, Badges & Exclusive Codes
- `src/data/realmSystems.ts`: Hide Rebirth-locked quests until the player meets the Rebirth requirement (`isQuestAvailableForRebirth`).
- `src/data/titles.ts` / `src/data/badges.ts`: Ensure unlocks persist through Rebirth when intended and integrate with the `NEW` highlight tracking.
- **Exclusive codes security:** Keep plaintext redeem codes strictly inside gitignored `.tmp/exclusive-codes-private.txt` — only store SHA-256 hashes in tracked files (`src/data/exclusiveCodes.ts`).

## Verification
1. Add or update assertions in `tests/engine.test.ts` covering new content wiring, drop counts, facing keys, and unlock rules.
2. Run:
   ```powershell
   npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test; if ($LASTEXITCODE -eq 0) { npm run build } }
   ```
3. If sprites or UI changed, inspect visually with `npm run audit:sprites` and/or `npm run verify:visual -- --scenes ...`.
