# Thornkeep: Age of Embers

> **Beta Status (`v2.3.0-beta`):** *Thornkeep: Age of Embers* is currently in active **Beta**. Gameplay systems, tier balance, and drop rates are actively being tuned based on feedback, and existing saves remain compatible across updates.

**Thornkeep: Age of Embers** is a dark-fantasy native Windows idle RPG **inspired by Melvor Idle**, built with **Electron 35**, **Three.js (WebGL2)**, **React 18**, **Vite 6**, **Zustand 5**, and **TypeScript**.

It blends classic interlocking idle-skill progression with original dark-fantasy worldbuilding, an **HD-2.5D Three.js animated combat arena**, **modular hand-painted Hero Portrait & Fighter Studio**, bespoke painted art for every monster and boss, isolated equipment loadouts, active risk-reward mechanics, and streamlined quality-of-life automation — with **no runes, no mastery-pool bloat, and no pay-to-win mechanics**.

---

## Download & Play (Windows — No Install Needed)

1. Go to the [latest release](https://github.com/typicalfix/thornkeep/releases/latest) or use the direct download: **[`Thornkeep-Age-of-Embers-Portable.exe`](https://github.com/typicalfix/thornkeep/releases/latest/download/Thornkeep-Age-of-Embers-Portable.exe)**.
2. Double-click **`Thornkeep-Age-of-Embers-Portable.exe`** to play — no installer, Node.js, or internet connection required.
3. Progress saves automatically (with `.bak` backup recovery) to `%APPDATA%\thornkeep-age-of-embers\saves\`.

---

## Why Windows SmartScreen Shows a Warning (and Why It's Safe)

When you download and run **`Thornkeep-Age-of-Embers-Portable.exe`**, Windows Defender SmartScreen may display *"Windows protected your PC"*.

### Why this happens
- SmartScreen automatically flags **any newly released `.exe` downloaded from the internet** that isn't signed with a paid **Authenticode / EV code-signing certificate** (which costs hundreds of dollars per year for independent hobby projects).
- Microsoft tracks reputation per file hash, so every new unsigned indie release starts with zero reputation until signed or widely downloaded.

### Why this download is safe
- **100% open source:** Every single line of game code, Electron shell logic, and packaging configuration is publicly auditable right here in this repository.
- **Fully offline:** The game has **zero telemetry, zero ads, zero analytics, and zero external network requests**. All save data stays locally on your machine in `%APPDATA%\thornkeep-age-of-embers\saves\`.
- **Verify the file hash (v2.3.0-beta):** Run this in PowerShell to confirm your download matches the official release asset:
  ```powershell
  Get-FileHash .\Thornkeep-Age-of-Embers-Portable.exe -Algorithm SHA256
  ```
  Expected SHA-256:
  ```text
  b866142e95cd57cdaf86de6a3bb6edf547019b9bc2e66e08440c062041807caa
  ```
- **Or build it yourself:** You can inspect the code and run directly from source using `npm install && npm start`, or build your own executable with `npm run package:portable`.
- **Patch Notes:** See [CHANGELOG.md](CHANGELOG.md) or browse every version on the [GitHub Releases](https://github.com/typicalfix/thornkeep/releases) page.

### How to launch past SmartScreen
- Click **More info** → **Run anyway**, *or* right-click the `.exe` → **Properties** → check **Unblock** → **OK**.

---

## Screenshots

| 3D Animated Combat Arena & Full-Body Heroes | Bank Vault, 5 Loadouts & 3 Tool Slots |
| :---: | :---: |
| ![3D Animated Combat Arena](docs/screenshots/combat.png) | ![Bank and Equipment Sets](docs/screenshots/bank.png) |
| *HD-2.5D Three.js WebGL arena with 6 crisp `1344×756` seamless panoramic zone backdrops & translucent ground glaze, modular painted hero with Auto-Outfit, mirrored enemy facing, corrected weapon visuals, 64-slot Loot Box, filtered Adventure Feed & Inventory.* | *5 Loadouts, 3 dedicated Gathering Tool slots with Sync Tools, `∞ Eternal` & `✨ Emberforged` gear, Bounty gear, and custom auto-collect Bank tabs.* |

| Buffed World Bosses, Shared XP & Ember Echoes | Mining, Skilling Blessings & Tool Pill |
| :---: | :---: |
| ![Mythic World Bosses and Loadouts](docs/screenshots/bosses.png) | ![Mining and Skilling Blessings](docs/screenshots/skilling.png) |
| *9 progressively buffed two-phase World Bosses, Loadout Auto-Switch, shared `TRAIN XP` splits, active Ember Echoes, and live `XP/hr` Session Tracker.* | *Inline Skilling Blessings strip, equipped tool speed/yield pill, Golden Frenzy charge bar, and live level passives.* |

| Altar of Rebirth (R1–R20 Ascension Ladder) | Realm Overview & Action Alerts |
| :---: | :---: |
| ![Altar of Rebirth](docs/screenshots/rebirth.png) | ![Overview Dashboard](docs/screenshots/overview.png) |
| *R1–R20 Ascension Milestones, Auto-Equip Best Tool, Overforge `+25/+30`, Dual Companion Pets, Emberforged Infusion, and Auto-Claim Events.* | *Track active battles, unopened chests, ready quests, Boss Bounties, and Instant Contracts at a glance.* |

| Character Stats & Caps Breakdown | Hero Portrait & Fighter Studio |
| :---: | :---: |
| ![Character Stats and Caps Breakdown](docs/screenshots/stats.png) | ![Hero Portrait and Fighter Studio](docs/screenshots/character-creator.png) |
| *Live combat DPS, weapon tempo & relative speed floor, Diminishing-Returns & Caps matrix, Active vs 30% Aura pets, and full Per-Source Modifier table.* | *18 presets built from 12 relaxed standing bodies + 16 modular heads/helms with Auto-Outfit by gear style, armor tints, backdrops, and offline custom portrait upload.* |

---

## Detailed Game Overview

### 21 Interlocking Skills

Every skill shows its **live scaling passives** at the top of its screen, culminates in a **Lv 100 Master Perk**, and awards a matching **Master Mantle** cape (plus the **Thornkeep Sovereign Mantle** once all 21 skills reach Lv 100).

- **Combat (8):** *Attack*, *Strength*, *Defense*, *Ranged*, *Magic* (no runes required!), *Health*, *Blessings* (combat vows fueled by bones & active use), and *Bounties* (monster contracts, Bounty Marks, and the Bounty Shop).
- **Gathering (6):** *Logging*, *Mining*, *Fishing*, *Hunting* (with Hunting Trophies store), *Farming* (parallel background crops that grow during any other activity or offline, with 1-click *Plant All Empty*), and *Heisting* (pickpockets, market stalls, and vaults with stealth scaling from Acrobatics).
- **Artisan (6):** *Bonfires* (Global XP Bonfires), *Smithing* (1-ore → 1-bar smelting across 11 single-ore metals: Copper, Iron, Silverite, Cobalt, Malachite, Emerald, Aetherite, Crimsonite, Obsidian, Voidstone, and Celestial), *Cooking*, *Bowcraft*, *Crafting* (Ranged armor, Magic robes, staves, and tiered jewelry), and *Alchemy* (charged combat & skilling draughts).
- **Support (1):** *Acrobatics* (Shadow Trials parkour with `Safe` / `Balanced` / `Reckless` stances, Quick Dash, combo streaks, and 5 permanent realm-wide passive bonuses per level).

### Tactical Combat & Unified Auto-Heal

- **HD-2.5D Three.js Animated Combat Arena & Painted Hero Studio:** WebGL2 perspective arena with **6 high-resolution (`1344×756`) seamless panoramic zone backdrops** (including dedicated Dreadspire Ridge & Astral Sanctum stages), a soft translucent radial ground glaze with mipmaps & anisotropic filtering (no hard floor cut-off on `16:9` or ultrawide displays), glowing rune circle, drifting ambient particles, dashes, weapon slash arcs, arrow volleys, arcane orbs, pet darts, hit recoil, Boss Phase 2 enrage shockwaves, and camera shake — plus a **modular hand-painted Hero Portrait & Fighter** (`12` relaxed standing bodies × `16` heads/helms) with **Auto-Outfit by gear style**, lossless runtime horizontal mirroring for right-facing enemies, and corrected bow orientation with draw/release recoil. Includes instant **`3D` / `2D`** and **`Full-Body Hero` / `Portrait`** toggles in Settings, auto-pauses when minimized, and falls back gracefully to Classic 2D if WebGL is unavailable.
- **Balanced Max-Hit, DR/Lifesteal Caps, Active Boss Counterplay & `Stats & Caps` (`T`):** Smooth sqrt soft-caps on **Damage (`>60%`)**, **Global XP (`>150%`)**, **Gold (`>150%`)**, **Drop Rate (`>100%`)**, and **ASPD (`>80%`)** with per-weapon relative speed floors, **`70%` DR hard cap** (`74%` vs bosses), **`12%` Lifesteal cap** (`4%` HP/hit, `2%` vs bosses), optional **`🛡 Guard / Counter!`** during boss telegraphs, live **`TTK` / `DPS` / Sustain Readouts**, and a dedicated **Stats & Caps Breakdown** screen (`T`).
- **Strict Combat Triangle:** Melee > Ranged > Magic > Melee, awarding accuracy, damage, and damage-reduction advantages/disadvantages.
- **Shared Combat XP Training:** Click any combination of combat skills directly in the Combat bar (`TRAIN XP:`) to split XP evenly — **Attack / Strength / Defense** for Melee, **Ranged / Defense** for Ranged, and **Magic / Defense** for Magic. Every combat style remembers its own split independently.
- **5 Equipment Loadouts (3 Fixed + 1 Flex + `#5 Skilling`) & 3 Dedicated Tool Slots:** Sets `#1 Melee`, `#2 Ranged`, and `#3 Magic` only accept matching style or Hybrid gear, Set `#4 Flex` accepts any style and is never overridden by Auto-Switch, and **Set `#5 Skilling`** holds **7 balanced 4-piece skilling outfits** (28 pieces with 2pc/4pc bonuses, earned via Lucky Drops & Chests + Artisan Thread pity) and utility gear. Every loadout has **3 separate tool slots (`Pickaxe`, `Hatchet`, `Fishing Rod`)** with an optional **Sync Tools** toggle in Bank, inline tool pills on Mining, Logging, and Fishing headers, and an **R1+ Auto-Equip Best Tool** upgrade!
- **Shared Lucky Drop Table (`< 2%`):** Monsters (`1.2%–1.95%` cap) and Chests (`1.2%–1.8%`) roll a shared sub-2% Lucky Drop Table containing all **28 skilling outfit pieces** (`2×` smart-bias toward missing pieces), **4 Lucky-Exclusive Relics**, caches, and a **Prismatic Jackpot** (inspect live odds in **Collection Log `L` → Lucky & Skilling**).
- **Live Session Tracker & Bestiary Milestones:** Real-time `XP/hr`, `Gold/hr` (or `Yield/hr`), `Kills/hr`, and **`TTL`** (Time to Next Level) on Combat and Skill views, plus Bestiary kill-count milestones (`100/500/2000` zone kills, `10/50/150` boss kills) awarding `+5% DMG`, `+8% Gold`, and `+10% Drop Rate`.
- **Battle Surge → Battle Overdrive & Style Specials:** Combat charges Battle Surge into a high-tempo **Battle Overdrive** frenzy (boosted attack speed, damage, crit, and lifesteal). Each combat style fires a distinct Special Attack automatically when Auto-Special is enabled.
- **Auto-Heal Everywhere:** A single unified **Auto-Heal** system and live `SAFE / RISKY / LETHAL` calculator protect you across **Combat**, **Heisting**, and **Acrobatics**, pulling food from both Inventory and Bank — with peaceful out-of-combat HP regen and safe knockout retreats (no gear loss).
- **15 Combat + 6 Skilling Blessings & Auto-Bury:** Tripled Blessing pool cap, 1.3× bone restore, Blessings XP from active vows in combat **and** skilling (inline toggle strip on every skill view), and the *Bonekeeper's Urn* upgrade to auto-bury looted bones right in battle.
- **Boss Contracts, `👑 Sovereign Seals`, Sovereign Vault & Bounty Gear:** Regular Bounty Contracts award Marks for the **Bounty Hunter's Helm** (plus Imbued), **Mantle**, and **Signet** (`×1/×5/×10` bulk buys). **Boss Contracts** award Rebirth-safe **👑 Sovereign Seals** spent in the 9-item **Sovereign Vault** (Boss Attunement, Bulwark/Precision sigils, Overforge Protection Tome, Awakened Boss Keystones, Emberborn Lure Horns, Pet Bond Elixirs, Reliquaries).

### World Content, Dungeons & Rebirth Endgame

- **6 Combat Zones & 55 Bespoke Monsters:** Whispering Woods, Sunken Bone Crypts, Ashen Citadel, Dreadspire Ridge, Shattered Void, and Astral Sanctum — every monster has its own painted WebP sprite and dedicated drop table.
- **Opt-In World Tiers I–V:** Unlock *Emberforged* (R1), *Ashen* (R2), *Abyssal* (R3), and *Sovereign* (R5) to scale enemy HP, Hit, and DR for higher Gold/XP, extra Void Crystals, bonus Sovereign Seals, and improved `<1%` Pinnacle luck.
- **✦ Emberborn Monsters:** Rare glowing variants with higher HP/damage that drop `3×` Gold, `2.25×` XP, `2.5×` Drop Rate, `3×` Emberforged/Eternal gear odds, and `+2` bonus loot rolls.
- **6 Zone-Cycling Endless Dungeons (F20+ Spire Affixes & Sovereign Seals):** Climb infinite scaled floors cycling **all monsters in each zone**, with floor-10 guardians, checkpoints, **Auto-Retry on KO**, **F20+ rotating Spire Affixes**, and bonus **👑 Sovereign Seals** on F30 / F50 / F100+ milestones.
- **12 Two-Phase World Bosses & 29 Pets (Active 100% / Collection 30% Aura):** Including 3 apex set bosses (*Kaelor*, *Veyla*, *Thalor*) and 3 **❖ Pinnacle** bosses (*Malakor* R2+, *Nyxara* R3+, *Aurelion* R4+) — every single World Boss now drops a dedicated companion pet!
- **Altar of Rebirth (R1–R20 Ascension Ladder), Ember Echoes & Ascended Trials:** Ascend once all 21 skills hit Lv 100 and eligible quests are claimed. Unlock **20 named Rebirth milestones** with tiered mechanics: **R1** *Ember Herald's Seal* (auto-claim Random Events) & *Artisan's Toolbelt Sigil* (Auto-Equip Best Tool), **R2** Overforge `+25`, **R3** **Dual Active Companion Pets**, **R4** **World Event Attunement (`+25%`)**, **R5** *Emberforged Infusion* & Rebirth Headstart (`Lv 10 → 30`), **R10** Overforge `+30`, **R12** `4.5%` Eternal cap, **R15** 5th Echo Slot, and **R20** `2×` Shards — alongside **4 stackable Ascended Trials**, **56 Quests**, **18 permanent Challenges**, a **16-node Talent Tree**, Pets (**Bond Ranks Lv 1–10**), Factions (up to Rank 20), and permanent **∞ Eternal Gear** carry-over.

### Inventory, Bank, Gear Salvaging, Upgrade Forge & Rare Gear Chase

- **32-Slot Stackable Inventory & Drag-Resizable Adventure Feed:** Tracks kills, drops, level-ups, and Collection Log entries directly above your bag — drag the feed height (`110px–560px`) and filter by category (`Combat`, `Drops`, `Skill`, `Events`), plus a full searchable Adventure Log page.
- **64-Slot Monster Loot Box & Selective Auto-Loot Routing:** Dedicated drop tray under the enemy with global Auto-Loot Magnet routing (`Loot Box` / `→ Inv` / `→ Bank`), **per-category `Route Rules`** (e.g. *Mats/Food/Bones/Chests → Bank · Keep Gear in Box*), 1-click **Salvage Gear**, and loot-box chest auto-opening.
- **Traditional Drag-and-Drop Bank (160 → 640 slots):** Starts with **160 slots** (expandable up to **640** via *Vault Expansion*). Custom player tabs with **18 Auto-Collect Item Tags** (`Melee`, `Ranged`, `Magic`, `Hybrid`, `Accessories`, `Tools`, `Metals`, `Crafting Mat`, `Logs`, `Bones`, `Raw Fish`, `Seeds & Herbs`, `Food`, `Potions`, `Chests`, `Unique`, `Emberforged`, `Eternal`), Placeholders, and sorting by Rarity, Tag/Style, Req Lv, Slot, Value, Type, Qty, or Name.
- **Gear Salvaging & Auto-Sell / Auto-Salvage:** Choose between selling unwanted gear for Gold or salvaging it into crafting materials plus a chance at **Refinement Stones** and **Void Crystals**. Unlock *Merchant's Ledger* (Auto-Sell), *Runesmith's Crucible* (Auto-Salvage), and *Master Crucible* in the **Upgrade Shop**, then configure rarity rules, **`Normal Gear When ✨ Emberforged / ∞ Eternal Is Owned`**, safety guards, and per-item overrides inside **Auto-Rules** (never destroys locked, equipped, Master Mantle, or `∞ Eternal` gear).
- **Upgrade Forge (with Sort & Variant Filters + Overforge):** Refine any gear up to **+20** (**+25** at R2, **+30** at R10) for `+2.5%` Offense, `+4%` Defence/HP, and `+0.12%` DR per rank, with sorting (`Default` / `Rarity` / `Level` / `Power` / `Name`) and filters (`All` / `✨ Emberforged+` / `∞ Eternal` / `Unmaxed`).
- **Four Rare Gear Tiers:**
  - **★ Unique Drops:** Monster-exclusive relics with special combat effects that act as **Wildcard Set Pieces** (never break set bonuses).
  - **✨ Emberforged Gear:** `+20%` stats, full set-bonus compatibility.
  - **∞ Eternal Artifacts (Rebirth 1+):** Ultra-rare prismatic tier unlocked automatically and free at Rebirth 1+, with **`+40%` stats, faster weapons, `6×` value**, set-bonus compatibility, and **permanent Rebirth carry-over (including Forge refinement)**.
  - **❖ Pinnacle Ultra-Uniques (`<1%` Drop, Rebirth-Safe):** 6 mythic relics dropped by the 3 Pinnacle World Bosses (*Malakor*, *Nyxara*, *Aurelion*). Auto-locked on drop, protected from auto-sell/salvage, and permanently retained across Rebirth with Forge rank.

### Customization & Quality of Life

- **Hero Portrait & Fighter Studio (Classless):** 18 curated presets (10 warrior + 8 artisan/folk archetypes) assembled from **12 relaxed standing painted bodies** and **16 modular heads/helms**, with armor tints, backdrops, dual live **Portrait Bust + Combat Fighter** previews, **Auto-Outfit** by combat gear style (`Off / Fighter Only / Both`), and **offline custom portrait upload/cropper** — switch anytime from Overview or Bank.
- **Collection Log (`L`) & Top-Bar Guide (`G`):** Quick-access buttons beside **Rebirth** tracking 10 permanent stacking milestone buffs, Bestiary kills, **Lucky Drop Table odds**, and **7 Skilling Outfits** (undiscovered pets stay hidden as `???`).
- **11 UI Themes, OLED Black Mode & Live UI Scaling:** Switch across 11 curated dark & light themes, toggle true **`#000` OLED Black**, and scale `85%–140%` live from the top title bar.
- **Top-Center Click-Through Toasts:** Notifications stack cleanly at the top center with duplicate coalescing (`×N`) and full click-through so they never block buttons.
- **Offline Simulation, Royal Treasury & Rolling Backups:** Simulates up to 24h (expandable to 72h) with a rich Welcome Back summary (**Sovereign Seals**, **Auto-Sold/Salvaged** totals, and **Rare Highlights**), **Royal Treasury** endgame Gold sink in Upgrade Shop, **3 rotating `.bak/.bak2/.bak3` save backups**, **Mute When Minimized**, **`❖ Pinnacle` drop fanfare**, **1-click `Collect All Ready`** on Overview, and an opt-in **Check for Updates** button in Settings.
- **Interactive Gameplay Guide (`G`):** Built-in 10-step early-game roadmap and mechanics reference, plus horizontal Pinned Favorites bar and keyboard shortcuts (`H`, `G`, `C`, `B`, `F`, `M`, `S`).

---

## Tech Stack

- **Desktop:** Electron 35 (system tray, atomic JSON saves with 3 rolling `.bak` backups, opt-in GitHub Release update checker, custom Windows icon & PE metadata)
- **3D Graphics:** Three.js (lazy-loaded WebGL2 HD-2.5D combat arena)
- **UI:** React 18, TypeScript 5.7, Vite 6, Lucide Icons
- **State:** Zustand 5
- **Tests:** Vitest 3

---

## Installation & Running from Source

### Prerequisites

- **OS:** Windows 10/11 (native desktop build & packaging), or macOS/Linux for renderer dev mode
- **Node.js:** 18+ (20+ recommended)
- **Git**

### Quick Start (Run Locally)

```bash
git clone https://github.com/typicalfix/thornkeep.git
cd thornkeep
npm install
npm start
```

`npm start` builds the renderer and Electron main process, then launches the desktop game window.

### Development Mode (Renderer with HMR)

```bash
npm run dev:renderer
```

### Build Standalone Windows `.exe`

Single-file portable executable (download-and-play):

```bash
npm run package:portable
```

Outputs `release/Thornkeep-Age-of-Embers-Portable.exe`.

Unpacked folder build (for local launcher use):

```bash
npm run package:win
```

Outputs `release/Thornkeep - Age of Embers-win32-x64/Thornkeep - Age of Embers.exe` (launchable via **`Launch Thornkeep.bat`**).

### Typecheck & Tests

```bash
npm run typecheck      # Type-check renderer and Electron main/preload
npm test               # Run Vitest unit tests
```

### Save Files

- **Desktop (Electron):** Stored atomically with automatic `.bak` recovery in `%APPDATA%\thornkeep-age-of-embers\saves\`.
- **Browser / Dev Mode:** Stored in `localStorage` (`thornkeep_save_slot_1..3`).

---

## Scripts

```bash
npm run dev              # Launch hot-reload Electron desktop preview
npm run dev:renderer     # Start Vite renderer dev server
npm run typecheck        # Type-check renderer and Electron main/preload
npm test                 # Run Vitest unit tests
npm run build            # Install sprites (if SPRITE_SOURCE_DIR is set), build renderer & Electron
npm run verify:visual    # Capture offscreen WebGL QA scenes via Electron (-- --scenes ...)
npm run audit:sprites    # Generate labeled sprite contact sheets (-- --group ...)
npm run release:prep     # Bump version, run checks & build Windows portable exe (-- --version <semver>)
npm run package:portable # Build single-file portable Windows exe under release/
npm run package:win      # Build unpacked Windows executable under release/
```

---

## Acknowledgments

Inspired by **Melvor Idle** and classic dark-fantasy RPG progression systems. All game assets, code, and systems in Thornkeep: Age of Embers are standalone and open source.
