# Changelog

All notable changes to **Thornkeep: Age of Embers** are documented here. Release downloads and full patch notes are published on the [GitHub Releases](https://github.com/typicalfix/thornkeep/releases) page.

---

## [1.4.0] — 2026-12-27

### Added — Shared Combat XP Training & GitHub Actions CI
- **Shared Combat XP Training (`TRAIN XP:` toggles in Combat tab):**
  - Click any combination of combat skills directly in the Combat bar to split combat XP evenly with exact remainder rotation:
    - **Melee:** **Attack**, **Strength**, and/or **Defense** (solo, pairs, or 3-way split).
    - **Ranged:** **Ranged** and/or **Defense**.
    - **Magic:** **Magic** and/or **Defense**.
  - Active skills glow emerald with their exact XP share (`100%`, `50%`, or `33%`), at least one skill always remains selected, every style remembers its own split independently (including across Auto-Switch and Rebirth), and the **Sidebar** lights up the active dot on every skill currently receiving XP.
  - Older saves without `combatXpTargets` automatically hydrate from `meleeStance`.
- **GitHub Actions CI (`.github/workflows/ci.yml`):** Automated `typecheck`, `test`, and `build` validation on pushes and pull requests to `main`.

### Changed — Lore-Friendly Naming, Bigger Bank & Larger UI Fonts
- **Emberborn Monsters & Emberforged Gear (100% save-compatible):**
  - Renamed *Shiny* monsters to **✦ Emberborn** monsters (*Emberborn Monster Lure*, *Apex Hunt* rewards).
  - Renamed *Shiny* gear to **✨ Emberforged** gear (*Emberglass Loupe*, *Emberforged Hoard*, Bank auto-tag label, Collection Log, and tooltips). Internal IDs remain unchanged so existing saves migrate seamlessly.
- **Expanded Bank Capacity (160 → 640 max):**
  - Doubled starting Bank space from `80` → **`160` slots**.
  - Upgraded *Vault Expansion* (`qol_bank_slots`) to **`+40` slots per rank**, **`12` max ranks** (`costScale: 1.75`, up to **`640`** total Bank slots). Existing saves are upgraded retroactively on load.
- **Larger, More Readable Small Fonts:** Bumped small `7.5px–12.5px` UI fonts across `theme.css` and all views/modals (including Upgrade Shop titles, descriptions, and bonus labels) to crisp, legible sizes without breaking compact grids.

### Performance & Optimization
- **WebP Sprite Conversion (89% smaller assets):** Converted 136 sprite/backdrop/portrait PNGs to WebP (resizing `realm_banner` `1344×756 → 960×540` and oversized `1024×1024` female hero portraits → `512×512`), keeping `app_icon.png` / `.ico` intact for Windows.
  - `public/assets`: **18.35 MB → 2.04 MB** (−89%)
  - `app.asar`: **19.18 MB → 2.87 MB** (−85%)
  - Portable `.exe`: **91.49 MB → 75.76 MB** (−15.73 MB!)
- **Code-Splitting Cleanup:** Extracted `EARLY_GAME_STEPS` into `src/data/guideSteps.ts` (restoring `GuideView` lazy loading and removing the Vite static+dynamic import warning) and lazy-loaded `BankView` (`31.9 kB`). Main JS chunk reduced **687 kB → 641 kB**.
- **Fewer 10 Hz Re-renders & Coalesced Saves:**
  - Switched `App` and `TitleBar` to targeted Zustand selectors (isolating `CharacterCreatorHost`), split `AutoLootModal` and `ModalsAndToasts` so closed modals mount nothing, and wrapped shell panels in `React.memo` (`HeaderStatusBar` now uses `getCachedUiModifiers`).
  - `saveGameState` no longer mutates `state.lastSavedAt` in place, and `saveNow()` coalesces concurrent save requests.
- **Fixed** duplicate `"Bonfires Bonfires"` text in the early-game guide and aligned Golden Frenzy toast text with the `1.65× Emberforged` multiplier.

---

## [1.3.0] — 2026-12-27

### Added — 4 Equipment Loadouts, Tool Level Requirements & Post-Rebirth Mechanics
- **4 Equipment Loadouts (3 Style-Locked + 1 Flex):**
  - **Set #1 Melee**, **Set #2 Ranged**, and **Set #3 Magic** only show and accept matching combat-style or Hybrid gear (plus tools & potions).
  - **Set #4 Flex** accepts any style and is **never overridden by Auto-Switch**.
  - Added **Tactical Loadout Codex** (`qol_auto_switch_loadout`, Gold Upgrade Shop — shared with Bounty Shop's *Tactical Loadout Signet*) to auto-switch among Sets #1–#3 based on enemy weakness.
  - Expanded *Armory Loadouts* (`qol_equip_sets`) to 3 ranks (up to all 4 sets).
- **Persistent Bank Slot Picker Filters:** Remembered across sessions in `settings`:
  - **Hide Normal if ✨/∞ Owned** (default ON)
  - **Hide ✨ if ∞ Owned**
  - **Usable Only**
  - **Sort:** Level / Power / Rarity
- **Tiered Tool Level Requirements (All 15 Tools):**
  - Mining / Logging: Iron `10` · Silverite `20` · Emerald `45` · Aetherite `60` · Void `85` · Celestial `95`
  - Fishing: Reinforced `10` · Emerald `45` · Void `85`
  - Enforced both when equipping and during bonus calculation (inherited by Shiny & `∞ Eternal` variants).
- **Post-Rebirth Ember Echoes & Ascended Trials:**
  - **6 Ember Echoes** (`1` slot at R1, `2` at R2, `3` at R4+): *Twin Ember Strike*, *Prismatic Anvil*, *Chrono Surge*, *Soul Harvest* (2× Kill Streak cap), *Sovereign Breaker*, and *Echoing Hands*.
  - **4 Stackable Ascended Trials** (toggleable R1+): *Ironclad Vow* (combat food disabled), *Glass Cannon*, *Apex Hunt* (1.75× enemy HP, 1.35× Hit, 2× Shiny monsters, +35% Shiny/∞ gear, +25% Rebirth Shards), and *Ascetic Rush* (Golden Frenzy disabled, faster baseline skilling).
- **17 New Quests (56 total) & 18 Challenges:**
  - Added new **Challenges** tab in **Quests, Challenges & Codex** with 10 anytime + 8 post-Rebirth Ascended challenges, progress bars, permanent passive bonuses, and 1-click **`Claim All Ready`**.
  - Added quests for Salvaging, Heisting, Blessings, Bounties, Crafting, Cooking, Kaelith, Vorgath, and R1+ post-Rebirth bosses (excluded from R0 Rebirth gating).
- **Auto-Sell / Auto-Salvage Superseded Normal Gear:** Added **`Normal Gear When ✨ Shiny / ∞ Eternal Is Owned`** rule (`Keep` / `Auto-Sell` / `Auto-Salvage`) inside **Auto-Rules** and bulk Bank apply.

### Changed — Balance & Auto-Equip Pet Fix
- **Fixed Style-Aware Auto-Equip Pet:** In combat (zones, dungeons, bosses, and loadout switches), *Beastcaller's Collar* now automatically picks the owned pet with the **highest bonus for your active Combat Style** (Melee / Ranged / Magic). Skill tasks continue matching the skill's pet.
- **Slightly Nerfed Shiny Gear Odds:**
  - Golden Frenzy multiplier `2.0×` → `1.65×`, Prism Loupe `+1.5%` → `+1.0%` per rank, Eternal sub-roll `6.5%` → `6.0%`.
  - Base chances tuned: normal drops `3.5%` → `2.6%`, bosses `6%` → `4.5%`, bonus rolls `8%` → `5.5%`, chests `5.5%` → `4.0%`, crafting `4%` → `3.0%`.

### Performance & Faster `.exe` Launch
- Enabled **`asar: true`** and excluded dead `node_modules` from the bundle (**3,801 loose files / 45.86 MB** → **1 `app.asar` / 19.18 MB** + unpacked icons).
- Pruned Chromium locales to **`en-US.pak` only** (**55 files / 41.58 MB** → **1 file / 0.48 MB**).
- Shrank portable executable from **99.23 MB → 91.5 MB** with much faster cold startup/extraction.
- Added `Menu.setApplicationMenu(null)`, cached window icon, and deferred tray creation (`150ms`).
- Split Vite chunks (`react-vendor`, `lucide-icons`) and `React.lazy` across secondary views (main bundle `893 kB` → `685 kB`), added O(1) lookup maps, `WeakMap`-cached `getCachedUiModifiers`, 1 Hz idle tick throttling, and targeted Zustand selectors on header/bar/modal components.

---

## [1.2.0] — 2026-12-27

### Added — Gear Salvage System & Configurable Auto-Sell / Auto-Salvage
- **Manual Gear Salvaging:** Choose between **Selling** gear for Gold or **Salvaging** it into crafting materials plus a chance at **Refinement Stones** and **Void Crystals** — directly from **Bank & Gear**, your **32-slot Inventory**, and the **Monster Loot Box**.
- **Balanced Material Returns:** Craftable items return a portion of their actual crafting recipe (`35%`, scaling up to `45.5%` with Master Crucible — no craft→salvage exploit). Monster-exclusive drops, bosses, and accessories synthesize matching tier metals, hides, logs, herbs, and gems. Every salvage always yields at least 1 material.
- **Upgrade Material Scaling:**
  - Common: `5%` Refinement Stone
  - Uncommon: `12%` Refinement Stone
  - Rare: `25%` Refinement Stone
  - Epic: `45%` Refinement Stone (`6%` Void Crystal at Lv 80+)
  - Legendary: `75%` 1–2 Refinement Stones · `15%` Void Crystal
  - Mythic: `100%` 2–3 Refinement Stones · `35%` Void Crystal
  - Shiny (`+25%`), Unique (`+20%`), and `∞ Eternal` (`3–5` Stones, `60%` Void Crystal) bonuses.
- **3 New Permanent QoL Upgrades (Upgrade Shop — survive Rebirth):**
  - **Merchant's Ledger** (`Auto-Sell`): Automatically sells matching loot drops for full vendor Gold.
  - **Runesmith's Crucible** (`Auto-Salvage`): Automatically salvages matching spare gear into materials and upgrade stones.
  - **Master Crucible** (3 ranks): `+10%` salvage material return & `+5%` Refinement Stone / Void Crystal chance per rank.
- **Auto-Rules Modal:** Accessible from **Bank & Gear**, **Combat Loot Box**, **Inventory**, and **Upgrade Shop**. Configure per-rarity defaults (`Keep` / `Auto-Sell` / `Auto-Salvage`), toggle **Safety Guards** (protect Shiny, Unique, 1st undiscovered Collection Log entry, Tools, crafted gear), add searchable **Per-Item Overrides**, and preview/apply rules to your Bank in 1 click. Locked items, equipped gear, Master Mantles, and `∞ Eternal` artifacts are always protected.
- **1-Click Convenience Buttons:** Added **`Plant All Empty`** in Farming, **`Claim All Ready`** in Quests, **`Salvage Spare`** in Bank, and **`Salvage Gear`** in the Combat Loot Box.

### Improved — Clearer Naming, Tooltips & UI Streamlining
- Renamed confusing skills & pages for instant clarity *(internal IDs unchanged — existing saves work seamlessly)*:
  - `Fortitude` → **Defense**, `Vitality` → **Health**, `Devotion` → **Blessings**, `Bounty` → **Bounties**, `Forestry` → **Logging**, `Cultivating` → **Farming**, `Larceny` → **Heisting**, `Kindling` → **Bonfires**, `Wayfaring` → **Acrobatics**.
  - Sidebar labels: **Bank & Gear**, **Upgrade Forge**, **Upgrade Shop**, **Factions**, **Pets**, **Quests**.
- Added plain-English tooltips, descriptions, and helper strips across all navigation links, skill pages, combat controls, Bank, Forge, Shop, Factions, Pets, Collection Log, and Rebirth.
- Updated `Upgrade Forge` and `Adventurer's Gameplay Guide` to include salvaging and Auto-Rules tips.

### Fixed
- Fixed Sovereign Mantle notification count (`20 skills` → `21 skills`).
- Aligned Overview Golden Frenzy badge copy with the actual `+25%` reward.

---

## [1.1.0] — 2026-12-26

### Initial Public Release
- Native Windows Electron desktop build with single-file portable executable (`Thornkeep-Age-of-Embers-Portable.exe`).
- 21 interlocking skills (Combat, Gathering, Artisan, Support) with live level passives, Lv 100 Master Perks, and Master Mantles.
- 6 combat zones, 43 bespoke painted monsters, 6 zone-cycling Endless Dungeons, and 9 two-phase World Bosses.
- Unified **Auto-Heal** across Combat, Heisting, and Acrobatics with live `SAFE / RISKY / LETHAL` safety calculator.
- Isolated Equipment Sets (#1–#3), Battle Overdrive, Style Specials, 32-slot Inventory + Adventure Feed, Monster Loot Box, Drag-and-Drop Bank with 18 Auto-Collect Tags, Upgrade Forge (+20), and `★ Unique` / `✨ Shiny` / `∞ Eternal` gear tiers.
- Altar of Rebirth with 16-node Talent Tree and permanent `∞ Eternal` gear carry-over.
- 6 UI themes, live scaling, offline simulation (24h–72h), and atomic `.bak` save recovery.
