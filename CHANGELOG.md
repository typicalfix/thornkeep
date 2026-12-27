# Changelog

All notable changes to **Thornkeep: Age of Embers** are documented here. Release downloads and full patch notes are published on the [GitHub Releases](https://github.com/typicalfix/thornkeep/releases) page.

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
