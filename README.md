# Thornkeep: Age of Embers

> **Beta Status (`v2.14.0-beta`):** *Thornkeep: Age of Embers* is currently in active **Beta**. Gameplay systems, tier balance, and drop rates are actively being tuned based on feedback, and existing saves remain compatible across updates.

**Thornkeep: Age of Embers** is a **100% offline** dark-fantasy native Windows & Linux desktop idle RPG **inspired by RuneScape**, built with **Electron 35**, **Three.js (WebGL2)**, **React 18**, **Vite 6**, **Zustand 5**, and **TypeScript**.

It blends classic interlocking idle-skill progression with original dark-fantasy worldbuilding, an **HD-2.5D Three.js animated combat arena**, **modular hand-painted Hero Portrait & Fighter Studio**, bespoke painted art for every monster and boss, isolated equipment loadouts, active risk-reward mechanics, and streamlined quality-of-life automation — **100% offline, with no mastery-pool bloat and no pay-to-win mechanics**.

![Thornkeep: Age of Embers — HD-2.5D Pinnacle World Boss Arena](docs/screenshots/combat.png)
*HD-2.5D Three.js WebGL2 Pinnacle World Boss arena (`Aurelion, Eternal Chronomancer`) featuring dual companion pets, Battle Overdrive, optional Boss `COUNTER!`, `70% DR`, loaded 64-slot Loot Box, and 100% offline desktop saves.*

---

## Download & Play (No Install Needed)

### Windows (Portable `.exe`)
1. Go to the [latest release](https://github.com/typicalfix/thornkeep/releases/latest) or use the direct download: **[`Thornkeep-Age-of-Embers-Portable.exe`](https://github.com/typicalfix/thornkeep/releases/latest/download/Thornkeep-Age-of-Embers-Portable.exe)**.
2. Double-click **`Thornkeep-Age-of-Embers-Portable.exe`** to play — no installer, Node.js, or internet connection required.
3. Progress saves automatically (with 3 rolling `.bak` backups) to `%APPDATA%\thornkeep-age-of-embers\saves\`.

### Linux (`x86_64 AppImage`)
1. Download **[`Thornkeep-Age-of-Embers-Linux-x86_64.AppImage`](https://github.com/typicalfix/thornkeep/releases/latest/download/Thornkeep-Age-of-Embers-Linux-x86_64.AppImage)** from the [latest release](https://github.com/typicalfix/thornkeep/releases/latest).
2. Make it executable and launch:
   ```bash
   chmod +x Thornkeep-Age-of-Embers-Linux-x86_64.AppImage
   ./Thornkeep-Age-of-Embers-Linux-x86_64.AppImage
   ```
   - Uses the modern static **FUSE3** AppImage runtime and automatically applies `--no-sandbox` on Ubuntu 24.04+ / AppArmor systems.
   - *GPU driver crash?* Launch with `THORNKEEP_DISABLE_GPU=1 ./Thornkeep-Age-of-Embers-Linux-x86_64.AppImage` (or `--disable-gpu`).
   - *Troubleshooting:* Startup/GPU errors log to `~/.config/thornkeep-age-of-embers/crash.log`.
   - *No FUSE?* Run with `--appimage-extract-and-run`.
3. Progress saves automatically (with 3 rolling `.bak` backups) to `~/.config/thornkeep-age-of-embers/saves/`.

---

## Why Windows SmartScreen Shows a Warning (and Why It's Safe)

When you download and run **`Thornkeep-Age-of-Embers-Portable.exe`**, Windows Defender SmartScreen may display *"Windows protected your PC"*.

### Why this happens
- SmartScreen automatically flags **any newly released `.exe` downloaded from the internet** that isn't signed with a paid **Authenticode / EV code-signing certificate** (which costs hundreds of dollars per year for independent hobby projects).
- Microsoft tracks reputation per file hash, so every new unsigned indie release starts with zero reputation until signed or widely downloaded.

### Why this download is safe
- **100% open source:** Every single line of game code, Electron shell logic, and packaging configuration is publicly auditable right here in this repository.
- **Fully offline:** The game has **zero telemetry, zero ads, zero analytics, and zero external network requests**. All save data stays locally on your machine in `%APPDATA%\thornkeep-age-of-embers\saves\`.
- **Verify the file hash (v2.14.0-beta):** Run this in PowerShell to confirm your download matches the official release asset:
  ```powershell
  Get-FileHash .\Thornkeep-Age-of-Embers-Portable.exe -Algorithm SHA256
  ```
  Expected SHA-256 (Windows `.exe`):
  ```text
  8b153797e8d601e5ee33acafe59e20de7630544298008bbf6ae8fac572102c9f
  ```
  Expected SHA-256 (Linux `.AppImage`):
  ```text
  1e36c497b44052f99e15bcd52a91454ddae0c9f4510c6f9b16e5d40085a978bc
  ```
- **Or build it yourself:** You can inspect the code and run directly from source using `npm install && npm start`, or build your own executable with `npm run package:portable`.
- **Patch Notes:** See [CHANGELOG.md](CHANGELOG.md) or browse every version on the [GitHub Releases](https://github.com/typicalfix/thornkeep/releases) page.

### How to launch past SmartScreen
- Click **More info** → **Run anyway**, *or* right-click the `.exe` → **Properties** → check **Unblock** → **OK**.

---

## Screenshots

| Ranged Auto-Outfit & Seamless Zone Backdrops | Hero Portrait & Fighter Studio |
| :---: | :---: |
| ![Ranged Auto-Outfit Combat vs Lich Lord](docs/screenshots/combat-zones.png) | ![Hero Portrait and Fighter Studio](docs/screenshots/character-creator.png) |
| *Auto-Outfit switches your painted hero between Melee, Ranged, and Magic silhouettes on 8 crisp `1344×756` seamless panoramic backdrops with mirrored enemies, corrected bow visuals, and dual companion pets.* | *26 presets built from 16 relaxed standing bodies + 24 modular heads/helms with Auto-Outfit, 14 armor tints + separate helm tint, 10 backdrops, 6 ambient auras, and 9 frames (incl. unlockable Prestige Frames).* |

| Bank Vault, 5 Loadouts & 3 Tool Slots | 12 Two-Phase World Bosses & TTK Estimates |
| :---: | :---: |
| ![Bank and Equipment Sets](docs/screenshots/bank.png) | ![Mythic World Bosses Roster](docs/screenshots/bosses.png) |
| *5 Loadouts, 3 dedicated Gathering Tool slots with Sync Tools, `∞ Eternal` & `❖ Pinnacle` relics, Bounty gear, and custom auto-collect Bank tabs.* | *12 two-phase World Bosses (including 3 Pinnacle bosses), live `~Xs` TTK badges, Phase 2 enrage mechanics, drop previews, and Sovereign Seals.* |

| Mining, Skilling Blessings & Tool Pill | Altar of Rebirth (R1–R20 Ascension Ladder) |
| :---: | :---: |
| ![Mining and Skilling Blessings](docs/screenshots/skilling.png) | ![Altar of Rebirth](docs/screenshots/rebirth.png) |
| *Inline Skilling Blessings strip, equipped Celestial Pickaxe speed/yield pill, Golden Frenzy charge bar, live `XP/hr` & `TTL`, and Lv 100 Master Perk.* | *R1–R20 Ascension Milestones, Auto-Equip Best Tool, Overforge `+25/+30`, Dual Companion Pets, Emberforged Infusion, and Auto-Claim Events.* |

| Character Stats & Caps Breakdown | Built-In Interactive Gameplay Guide (`G`) |
| :---: | :---: |
| ![Character Stats and Caps Breakdown](docs/screenshots/stats.png) | ![Adventurer's Gameplay Guide](docs/screenshots/guide.png) |
| *Live combat DPS, weapon tempo & relative speed floor, Diminishing-Returns & Caps matrix, Active vs 30% Aura pets, and full Per-Source Modifier table.* | *16-step Starter Roadmap (Phase 1 & Phase 2) with live automatic checklist tracking plus deep tabs covering skilling loops, combat, bank tags, Forge, and Rebirth.* |

---

## Gameplay Guide

> **Read the full handbook:** **[Adventurer's Gameplay Guide (`docs/GAMEPLAY_GUIDE.md`)](docs/GAMEPLAY_GUIDE.md)** — also built right into the game via hotkey **`G`**.

### First 15 Minutes (16-Step Roadmap — Phase 1 & Phase 2)
1. **Chop Alder Logs** (*Logging*) → fuels **Bonfires** (+Global XP) and **Bowcraft**.
2. **Mine Copper Ore** (*Mining*) → every bar in Thornkeep smelts cleanly from **1 ore → 1 bar**.
3. **Smelt Copper Bars & Forge Gear** (*Smithing*) → craft starter weapons, armor & tools across tier tabs.
4. **Catch & Cook Fish** (*Fishing → Cooking*) → equip cooked food in Combat for automatic healing.
5. **Equip Gear in Bank** (*Bank & Gear*) → editing inactive Equipment Sets **never** interrupts active combat.
6. **Keep Food Equipped (Auto-Heal)** — Tier 1 Auto-Heal (20% HP) is built-in free for Combat, Heisting, and Acrobatics; Shop ranks raise it to 30% / 40% / 50%.
7. **Defeat Your First Monster** (*Combat Zones*) → start in *Whispering Woods* and loot the **Monster Loot Box**.
8. **Plant Seeds** (*Farming*) → crops grow **in parallel** while you fight, skill, or close the app.
9. **Claim Your First Quest** (*Quests*) → earn Gold, chests, Bounty Marks & permanent Golden Frenzy duration.
10. **Start a Bounty or Refine Gear** (*Bounties / Upgrade Forge*) → unlock Loadout Auto-Switch and temper gear up to **+20 / +30**.

### Combat Triangle & Top Early Upgrades
- **Combat Triangle:** `Melee > Ranged > Magic > Melee` (`+15%` Accuracy, `+20%` Damage, `+8%` DR advantage). Always aim for **`SAFE`** on the live calculator before idling.
- **Priority Unlocks:** **Auto-Heal T1** → **Armory Loadouts (5 sets)** → **Auto-Loot Magnet** → **Skeleton Key & Bonekeeper's Urn** → **Tactical Loadout Codex & Auto-Bounty Writ**.
- **Hotkeys:** `H` Overview · `G` Guide · `L` Collection Log · `T` Hero Titles · `K` Stats & Records · `C` Combat · `B` Bank · `F` Forge · `M` Mining · `S` Smithing · `P` Blessings · `?` Credits & Hotkeys.

---

## Detailed Game Overview

### 23 Interlocking Skills

Every skill shows its **live scaling passives** at the top of its screen, culminates in a **Lv 100 Master Perk**, and awards a matching **Master Mantle** cape (plus the **Thornkeep Sovereign Mantle** once all 23 skills reach Lv 100).

- **Combat (8):** *Attack*, *Strength*, *Defense*, *Ranged*, *Magic* (streamlined spellcasting with crafted & boss-drop staves), *Health*, *Blessings* (combat vows fueled by bones & active use), and *Bounties* (monster contracts, Bounty Marks, and the Bounty Shop).
- **Gathering (6):** *Logging*, *Mining*, *Fishing*, *Hunting* (with Hunting Trophies store), *Farming* (parallel background crops that grow during any other activity or offline, with 1-click *Plant All Empty*), and *Heisting* (pickpockets, market stalls, and vaults with stealth scaling from Acrobatics).
- **Artisan (7):** *Bonfires* (Global XP Bonfires), *Smithing* (1-ore → 1-bar smelting across 11 single-ore metals: Copper, Iron, Silverite, Cobalt, Malachite, Emerald, Aetherite, Crimsonite, Obsidian, Voidstone, and Celestial), *Cooking*, *Bowcraft*, *Crafting* (Ranged armor, Magic robes, staves, and tiered jewelry), *Alchemy* (charged combat & skilling draughts), and *Salvaging* (Disassembly Queue, Auto-Disassemble Spare Gear, and Ember Workbench).
- **Support (2):** *Acrobatics* (Shadow Trials parkour with `Safe` / `Balanced` / `Reckless` stances, Quick Dash, combo streaks, and 5 permanent realm-wide passive bonuses per level) and *Beastcraft* (tame wild beasts, craft Pet Treats, assemble Mystery Eggs from shards, run real-time Beast Expeditions, and unlock a Support Companion slot at Lv 75).

### Tactical Combat & Unified Auto-Heal

- **HD-2.5D Three.js Animated Combat Arena & Painted Hero Studio:** WebGL2 perspective arena with **7 high-resolution (`1344×756`) seamless panoramic zone backdrops** with **bespoke zone weather** (fireflies, drifting crypt mist, rising cinders, snow flurries, void wisps, cosmic dust & eclipse ash/sparks) and **Boss Phase 2 lighting shifts & callouts**, a soft translucent radial ground glaze with mipmaps & anisotropic filtering (no hard floor cut-off on `16:9` or ultrawide displays), glowing rune circle, dashes, weapon slash arcs, arrow volleys, arcane orbs, Combat Style Perk VFX, pet darts, hit recoil, and camera shake — plus a **modular hand-painted Hero Portrait & Fighter** (`16` relaxed standing bodies × `24` heads/helms) with **Auto-Outfit by gear style**, lossless runtime horizontal mirroring for right-facing enemies, and corrected bow orientation with draw/release recoil. Includes instant **`3D` / `2D`**, **`Arena Weather`**, and **`Full-Body Hero` / `Portrait`** toggles in Settings, auto-pauses when minimized, and falls back gracefully to Classic 2D if WebGL is unavailable.
- **Balanced Max-Hit, DR/Lifesteal Caps, Active Boss Counterplay & `Stats & Caps` (`K`):** Smooth sqrt soft-caps on **Damage (`>60%`)**, **Global XP (`>150%`)**, **Gold (`>150%`)**, **Drop Rate (`>100%`)**, and **ASPD (`>80%`)** with per-weapon relative speed floors, **`70%` DR hard cap** (`74%` vs bosses), **`12%` Lifesteal cap** (`4%` HP/hit, `2%` vs bosses), optional **`🛡 Guard / Counter!`** during boss telegraphs, live **`TTK` / `DPS` / Sustain Readouts**, and a dedicated **Stats & Caps Breakdown** screen (`K`).
- **Strict Combat Triangle:** Melee > Ranged > Magic > Melee, awarding accuracy, damage, and damage-reduction advantages/disadvantages.
- **Shared Combat XP Training:** Click any combination of combat skills directly in the Combat bar (`TRAIN XP:`) to split XP evenly — **Attack / Strength / Defense** for Melee, **Ranged / Defense** for Ranged, and **Magic / Defense** for Magic. Every combat style remembers its own split independently.
- **5 Equipment Loadouts (3 Fixed + 1 Flex + `#5 Skilling`) & 3 Dedicated Tool Slots:** Sets `#1 Melee`, `#2 Ranged`, and `#3 Magic` only accept matching style or Hybrid gear, Set `#4 Flex` accepts any style and is never overridden by Auto-Switch, and **Set `#5 Skilling`** holds **8 balanced 5-piece skilling outfits** (40 pieces with 2pc/4pc bonuses, earned via Lucky Drops & Chests + Artisan Thread pity) and utility gear. Every loadout has **3 separate tool slots (`Pickaxe`, `Hatchet`, `Fishing Rod`)** with an optional **Sync Tools** toggle in Bank, inline tool pills on Mining, Logging, and Fishing headers, and an **R1+ Auto-Equip Best Tool** upgrade!
- **Shared Lucky Drop Table (`< 2%`):** Monsters (`1.2%–1.95%` cap) and Chests (`1.2%–1.8%`) roll a shared sub-2% Lucky Drop Table containing all **40 skilling outfit pieces** (`2×` smart-bias toward missing pieces), **4 Lucky-Exclusive Relics**, caches, and a **Prismatic Jackpot** (inspect live odds in **Collection Log `L` → Lucky & Skilling**).
- **Live Session Tracker & Bestiary Milestones:** Real-time `XP/hr`, `Gold/hr` (or `Yield/hr`), `Kills/hr`, and **`TTL`** (Time to Next Level) on Combat and Skill views, plus Bestiary kill-count milestones (`100/500/2000` zone kills, `10/50/150` boss kills) awarding `+5% DMG`, `+8% Gold`, and `+10% Drop Rate`.
- **Battle Surge → Battle Overdrive & Style Specials:** Combat charges Battle Surge into a high-tempo **Battle Overdrive** frenzy (boosted attack speed, damage, crit, and lifesteal). Each combat style fires a distinct Special Attack automatically when Auto-Special is enabled.
- **Auto-Heal Everywhere:** A single unified **Auto-Heal** system and live `SAFE / RISKY / LETHAL` calculator protect you across **Combat**, **Heisting**, and **Acrobatics**, pulling food from both Inventory and Bank — with peaceful out-of-combat HP regen and safe knockout retreats (no gear loss).
- **15 Combat + 6 Skilling Blessings & Auto-Bury:** Tripled Blessing pool cap, 1.3× bone restore, Blessings XP from active vows in combat **and** skilling (inline toggle strip on every skill view), and the *Bonekeeper's Urn* upgrade to auto-bury looted bones right in battle.
- **Boss Contracts, `👑 Sovereign Seals`, Sovereign Vault & Bounty Gear:** Regular Bounty Contracts award Marks for the **Bounty Hunter's Helm** (plus Imbued), **Mantle**, and **Signet** (`×1/×5/×10` bulk buys). **Boss Contracts** award Rebirth-safe **👑 Sovereign Seals** spent in the 9-item **Sovereign Vault** (Boss Attunement, Bulwark/Precision sigils, Overforge Protection Tome, Awakened Boss Keystones, Emberborn Lure Horns, Pet Bond Elixirs, Reliquaries).

### World Content, Dungeons & Rebirth Endgame

- **8 Combat Zones & 102 Bespoke Monsters (114 Total Enemies & 114 Unique Relics):** Whispering Woods, Sunken Bone Crypts, Ashen Citadel, Dreadspire Ridge, Shattered Void, Astral Sanctum, R1+ **The Sundered Throne**, and R3+ **The Abyssal Crucible** — every monster has its own painted left-facing WebP sprite, exclusive `★ Unique` relic, dedicated drop table, and full Endless Dungeon & Bounty pool integration. Includes **Elite "Wanted" Mini-Bosses** (1–2 combat affixes, guaranteed chests & Bounty Marks) and **9 stackable Combat Style Perks** (Lv 30 / 60 / 90) with distinct 3D VFX!
- **Opt-In World Tiers I–V:** Unlock *Emberforged* (R1), *Ashen* (R2), *Abyssal* (R3), and *Sovereign* (R5) to scale enemy HP, Hit, and DR for higher Gold/XP, extra Void Crystals, bonus Sovereign Seals, and improved `<1%` Pinnacle luck.
- **✦ Emberborn Monsters:** Rare glowing variants with higher HP/damage that drop `3×` Gold, `2.25×` XP, `2.5×` Drop Rate, `3×` Emberforged/Eternal gear odds, and `+2` bonus loot rolls.
- **7 Zone-Cycling Endless Dungeons (F20+ Spire Affixes & Sovereign Seals):** Climb infinite scaled floors cycling **all monsters in each zone** (including R1+ *The Sundered Spire*), with floor-10 guardians, checkpoints, **Auto-Retry on KO**, **F20+ rotating Spire Affixes**, and bonus **👑 Sovereign Seals** on F30 / F50 / F100+ milestones.
- **12 Two-Phase World Bosses, Boss Rush Gauntlet & 55 Hand-Painted Pets (18 Egg-Exclusive & 6 Beastcraft Companions · Active 100% / Collection 30% Aura, 40% when Awakened):** Including 3 apex set bosses (*Kaelor*, *Veyla*, *Thalor*) and 3 **❖ Pinnacle** bosses (*Malakor* R2+, *Nyxara* R3+, *Aurelion* R4+) — tackle **Standard Rush (1–6)** or **Full Apex Rush (1–12)** back-to-back on a single food run for up to **58 Sovereign Seals**, PB timers & Wave 3/6/9/12 milestones! Every World Boss drops a dedicated companion pet, plus **Mystery Pet Eggs (3-Slot Incubator, 18 bespoke egg pets)**, Zone 7's **Obsidian Crownling**, **Pet Awakening (Bond Lv 10)**, **Tavern & Caravan Hub** (Daily/Weekly Bounties + Traveling Merchant), and **32 Hero Titles with Active Perks & Milestones (5 / 12 / 20 / 28)**!
- **Altar of Rebirth (R1–R20 Ascension Ladder), Ember Echoes & Ascended Trials:** Ascend once all 23 skills hit Lv 100 and eligible quests are claimed. Unlock **20 named Rebirth milestones** with tiered mechanics: **R1** *Ember Herald's Seal* (auto-claim Random Events) & *Artisan's Toolbelt Sigil* (Auto-Equip Best Tool), **R2** Overforge `+25`, **R3** **Dual Active Companion Pets**, **R4** **World Event Attunement (`+25%`)**, **R5** *Emberforged Infusion* & Rebirth Headstart (`Lv 10 → 30`), **R10** Overforge `+30`, **R12** `4.5%` Eternal cap, **R15** 5th Echo Slot, and **R20** `2×` Shards — alongside **4 stackable Ascended Trials**, **80 Quests**, **55 permanent Challenges**, a **16-node Talent Tree**, Pets (**Bond Ranks Lv 1–10**), Factions (up to Rank 20), and permanent **∞ Eternal Gear** carry-over.

### Inventory, Bank, Gear Salvaging, Upgrade Forge & Rare Gear Chase

- **32-Slot Stackable Inventory & Drag-Resizable Adventure Feed:** Tracks kills, drops, level-ups, and Collection Log entries directly above your bag — drag the feed height (`110px–560px`) and filter by category (`Combat`, `Drops`, `Skill`, `Events`), plus a full searchable Adventure Log page.
- **64-Slot Monster Loot Box & Selective Auto-Loot Routing:** Dedicated drop tray under the enemy with global Auto-Loot Magnet routing (`Loot Box` / `→ Inv` / `→ Bank`), **per-category `Route Rules`** (e.g. *Mats/Food/Bones/Chests → Bank · Keep Gear in Box*), 1-click **Salvage Gear**, and loot-box chest auto-opening.
- **Traditional Drag-and-Drop Bank (160 → 640 slots):** Starts with **160 slots** (expandable up to **640** via *Vault Expansion*). Custom player tabs with **18 Auto-Collect Item Tags** (`Melee`, `Ranged`, `Magic`, `Hybrid`, `Accessories`, `Tools`, `Metals`, `Crafting Mat`, `Logs`, `Bones`, `Raw Fish`, `Seeds & Herbs`, `Food`, `Potions`, `Chests`, `Unique`, `Emberforged`, `Eternal`), Placeholders, and sorting by Rarity, Tag/Style, Req Lv, Slot, Value, Type, Qty, or Name.
- **Salvaging Skill #22, Universal Ember Dust & Masterwork:** Train **Salvaging** via the **Disassembly Queue** (`100%` XP online & offline), **Auto-Disassemble Spare Gear**, or the **Ember Workbench** (spending universal **Ember Dust** on Refinement Stones, Void Crystals, Potion Refills & Artisan Threads — never returns raw crafting materials or ores). Preservation is replaced by **Masterwork (`8%` base → `60%` cap)**: pre-refined `+1–+3` gear, `+50%` XP, `2.5×` Frenzy charge, `+1` bonus Alchemy bottle, and `+35%` Bonfire time (up to `4h` cap). Configure **Auto-Sell / Auto-Salvage** rules, **`Normal Gear When ✨ Emberforged / ∞ Eternal Is Owned`**, safety guards, and per-item overrides inside **Auto-Rules** (never destroys locked, equipped, Master Mantle, Skilling Gear, Lucky Relics, Bounty Shop gear, or `∞ Eternal` gear).
- **Upgrade Forge (Slot Empowering, Sort, Variant Filters & Overforge):** Refine any gear up to **+20** (**+25** at R2, **+30** at R10) for `+2.5%` Offense, `+4%` Defence/HP, and `+0.12%` DR per rank, or permanently **Empower Equipment Slots (`Lv 0 → 10`, Rebirth-safe)** for `+2%` base stats per rank across every loadout. Includes sorting (`Default` / `Rarity` / `Level` / `Power` / `Name`) and filters (`All` / `✨ Emberforged+` / `∞ Eternal` / `Unmaxed`).
- **Four Rare Gear Tiers:**
  - **★ Unique Drops:** Monster-exclusive relics with special combat effects.
  - **✨ Emberforged Gear:** `+20%` stats, full set-bonus compatibility.
  - **∞ Eternal Artifacts (Rebirth 1+):** Ultra-rare prismatic tier unlocked automatically and free at Rebirth 1+, with **`+40%` stats, faster weapons, `6×` value**, set-bonus compatibility, and **permanent Rebirth carry-over (including Forge refinement)**.
  - **❖ Pinnacle Ultra-Uniques (`<1%` Drop, Rebirth-Safe):** 6 mythic relics dropped by the 3 Pinnacle World Bosses (*Malakor*, *Nyxara*, *Aurelion*). Auto-locked on drop, protected from auto-sell/salvage, and permanently retained across Rebirth with Forge rank.

### Customization & Quality of Life

- **Hero Portrait & Fighter Studio (Classless):** 26 curated presets (10 warrior + 8 artisan/folk archetypes) assembled from **16 relaxed standing painted bodies** and **24 modular heads/helms**, with armor tints, backdrops, dual live **Portrait Bust + Combat Fighter** previews, **Auto-Outfit** by combat gear style (`Off / Fighter Only / Both`), and **offline custom portrait upload/cropper** — switch anytime from Overview or Bank.
- **Collection Log (`L`) & Top-Bar Guide (`G`):** Quick-access buttons beside **Rebirth** tracking 10 permanent stacking milestone buffs, Bestiary kills, **Lucky Drop Table odds**, and **8 Skilling Outfits** (undiscovered pets stay hidden as `???`).
- **11 UI Themes, OLED Black Mode, High-Readability UI & Audio:** Switch across 11 curated dark & light themes, toggle true **`#000` OLED Black**, enjoy **High-Readability UI** (enabled by default), scale **`85%–180%` natively in Electron**, and pick from **12 procedural music tracks** (`auto_cycle` / `auto_zone` / `pinned`) and **5 notification sound packs**.
- **Top-Center Click-Through Toasts:** Notifications stack cleanly at the top center with duplicate coalescing (`×N`) and full click-through so they never block buttons.
- **Offline Simulation, 5 Save Slots, Royal Treasury & Auto-Update:** Simulates up to 24h (expandable to 72h) with a rich Welcome Back summary (**Sovereign Seals**, **Auto-Sold/Salvaged** totals, and **Rare Highlights**), **Royal Treasury** endgame Gold sink in Upgrade Shop, **5 Save Slots with slot cloning** and **3 rotating `.bak/.bak2/.bak3` backups**, **Mute When Minimized**, **`❖ Pinnacle` drop fanfare**, **1-click `Collect All Ready`** on Overview, and opt-in **Download & Auto-Update with SHA-256 verification** in Settings.
- **Right-Click Context Menu, Skill Wiki & 12 New QoL Upgrades:** Full right-click item menu in Inventory, Bank, and Loadout Picker (including **Ring 2**, 10s **Undo Last Sale**, green/red stat comparisons, material chips & rarity pips); a built-in **`Wiki`** modal on every skill page; **Match Helm Color** in the Hero Studio; 6-tier **Combat Success** estimates; and 12 new QoL upgrades including **Armory Attendant**, **Auto-Dash Reflex**, **Runeforged Arsenal**, **Phoenix Ward**, **Alchemist's Bandolier**, and **Emberforged Catalyst**.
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

### Build Standalone Linux AppImage

Run on Linux (or trigger the GitHub Actions workflow `.github/workflows/build-linux-appimage.yml`):

```bash
npm run package:linux
```

Outputs `release/Thornkeep-Age-of-Embers-Linux-x86_64.AppImage`.

### Typecheck & Tests

```bash
npm run typecheck      # Type-check renderer and Electron main/preload
npm test               # Run Vitest unit tests
```

### Save Files

- **Desktop (Electron):** Stored atomically with automatic `.bak` recovery in `%APPDATA%\thornkeep-age-of-embers\saves\`.
- **Browser / Dev Mode:** Stored in `localStorage` (`thornkeep_save_slot_1..5`).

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
npm run package:linux    # Build Linux x86_64 AppImage under release/ (run on Linux)
npm run package:win      # Build unpacked Windows executable under release/
```

---

## Acknowledgments

Inspired by **RuneScape** and classic dark-fantasy RPG progression systems. All game assets, code, and systems in Thornkeep: Age of Embers are standalone, 100% offline, and open source.

### Special Thanks
- **Mayanethics** — Beta Testing, Balance & Feedback
- **Vamury** — Beta Testing, Balance & Feedback

Huge thanks for playtesting, thoughtful feedback, and helping shape Thornkeep into a better game.
