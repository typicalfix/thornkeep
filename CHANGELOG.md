# Changelog

All notable changes to **Thornkeep: Age of Embers** are documented here. Release downloads and full patch notes are published on the [GitHub Releases](https://github.com/typicalfix/thornkeep/releases) page.

---

## [2.17.0-beta] — 2027-01-02

> **2H/1H Weapons & 6 New HD-2.5D Icons, Searchable Game Wiki, Socketable Gem Jewels, Boss Time-Trial Gauntlets, Tower of Trials, Hero Battlefield Auras, World Event Challenges, Tavern Relic Draft, Bestiary Lore & Combat VFX:** Expands combat gear with 33 new weapons and off-hands plus dedicated 2H vs 1H+Off-Hand mechanics, launches a unified searchable Wiki, introduces Socketable Jewels, 3-Tier Treasure Maps, Wandering Ambushes, Zone/World Boss Gauntlets, the rotating Tower of Trials, 3D Arena Weather, 6 unlockable Hero Auras, and the cozy Tavern Relic Draft, while streamlining combat, themes, and early-game pacing.

### Highlights
- **2H & 1H Weapon Overhaul (33 New Items + 6 Custom Icons):** Converted Bows and Staffs to 2-Handed weapons with stronger stats, added 6 craftable 2H Melee weapons (+Crit DMG), 6 1H armor-piercing Crossbows, 5 craftable Quivers, 6 fast 1H Wands, 6 Sorcery Tomes/Orbs, 4 new World Boss mythic uniques (52 total), and 6 brand-new hand-painted HD-2.5D item icons — *gives every combat style distinct slow-burst vs fast/defensive off-hand choices.*
- **Smart 2H vs 1H+Off-Hand Equip Rules:** Equipping a 2H weapon automatically frees the Off-Hand slot, the Bank shows a ghosted `Occupied by 2H` slot indicator, tooltips display `2H`/`1H` and Armor Pen badges, and Equip Best compares `2H` against `1H + Off-Hand` — *keeps gear swaps effortless and prevents wasted off-hands.*
- **Unified Searchable Game Wiki:** Added a main top-bar **Wiki** indexing all items, reverse drop/recipe/shop sources, monsters, weaknesses, and mechanics with spoiler filtering, and linked every skill view's Wiki button directly to the right section — *removes scattered per-skill wikis so answers are always one click away.*
- **Socketable Gem Jewels:** Craft and socket Ruby, Emerald, Aegis, and Void jewels into eligible gear with safe unsocketing and automatic jewel return on sell/salvage — *adds customizable mid- and late-game gear progression.*
- **3-Tier Treasure Maps & Wandering Ambushes:** Added Weathered, Gilded, and Abyssal treasure trails with 3-step clues and celebratory reward pop-ups, plus Hardcore-safe Rival & Smuggler ambushes — *creates fun surprise moments during long idle sessions.*
- **Zone Boss & World Boss Time-Trial Gauntlets:** Chain all 8 Zone Bosses or all 12 World Bosses back-to-back with shared supplies, a live stopwatch, personal-best pop-ups, new Titles, and new Portrait Frames — *gives endgame builds an exciting speedrun challenge.*
- **Weekly Modifier Arena (Tower of Trials):** Added 6 rotating weekly rules (Glass Cannon, Galewind Marksman, Astral Conclave, Iron Vanguard, Crimson Thirst, Chrono Blitz) with 3 Bronze/Silver/Gold waves, one-time weekly rewards, and Hardcore-safe KO protection — *adds fresh weekly combat variety with zero death risk.*
- **Interactive World Event Challenges & 3D Arena Weather:** Clicking the top-bar World Event pill opens a challenge popover with bonus rewards, while active World Events now shift 3D arena weather particles and lighting — *turns passive world events into lively mini-goals.*
- **6 Unlockable Hero 3D Battlefield Auras:** Earn *Ember Halo*, *Frost Mist*, *Void Crackles*, *Solar Crown*, *Astral Orbit*, and *Bloodmoon Veil* from milestones and equip them in Character Appearance or Titles/Badges — *rewards big achievements visually right inside the battle arena.*
- **Tavern Relic Draft (Cozy Side-Activity):** Pick 1 of 3 mystery relic cards each Caravan cycle using Gold or Bounty Marks for guaranteed fair value (Pet Treats, Egg Shards, Maps, Jewels, or Jackpot Caches) with a full 3-card reveal — *adds a low-stress, rewarding tavern ritual without adding sidebar clutter.*
- **Bestiary Kill Milestones & Live Personal-Best Pop-ups:** Reaching `100 / 500 / 2,500` kills unlocks monster lore plus creature-specific damage, drop, and gold perks, while new Max Hits, Fastest Boss Kills, Kill Streaks, and Dungeon Floors trigger celebration pop-ups — *makes every grind feel measurably rewarding.*
- **3D Combat VFX, Forge Sparks & Curated 9 Themes:** Added 3D drop beams, boss telegraph glows, Forge sparks, Level-Up rune bursts, foil sheen on rare items, and a streamlined 9-theme roster (5 new atmospheric themes, 8 older themes trimmed with automatic migration) — *gives big drops and level-ups immediate visual punch while keeping menus clean.*

### Balance
- **Rebirth 0 Monster HP Reduction:** Lowered enemy HP by **-25%** on regular monsters, Zone Bosses, and Dungeons (**-15%** on World Bosses) **on Rebirth 0 only** (Rebirth 1+ stays 100%) — *makes the first run feel brisk and rewarding while preserving full endgame challenge.*
- **Bounty Marks Economy Boost:** Raised Bounty Contract and Elite Mini-Boss Mark rewards by **+20%** and lowered all 33 Bounty Shop costs by **-20%** — *helps players earn Bounty gear and combat upgrades at a healthier pace.*
- **Non-Hybrid Armor Style Penalties:** Helm, Body, Legs, and Off-Hand armor now penalizes off-style attack and weakness DR (Hybrid, weapons, and accessories remain penalty-free) — *reinforces clear Melee / Archery / Sorcery gear identity.*
- **Stronger Combat Triangle & Rebalanced Chests:** Amplified Combat Triangle strengths/weaknesses, nerfed base monster chest and unique rates slightly while adding richer jackpot rewards (Jewels, Maps, Lures, Tomes, Seals) inside chests — *makes opening rare chests genuinely exciting.*
- **Auto-Open Chests Gated Until Rebirth 1:** Hid the Skeleton Key upgrade from Shop and Settings before Rebirth 1 (with automatic R0 save refund safeguard) — *encourages new players to experience opening chests manually during their first run.*
- **Skill XP, Gold & Naming Polish:** Reduced Smelting XP while boosting armor Forging XP, halved Acrobatics gold, renamed *Magic → Sorcery*, *Ranged → Archery*, *Fishing → Angling*, and *Smithing → Forging* in the UI (internal save IDs unchanged), and kept Farming/Mining/Crafting/Defense/Cooking unchanged — *improves Artisan pacing and aligns skill naming cleanly.*
- **Zone Boss Unlock Requirement:** Zone Bosses now unlock after defeating every monster in that zone — *rewards exploring the full zone before challenging its ruler.*
- **Doomblade Sovereign 1H Alignment:** Kept Doomblade Sovereign Blade as a 1H sword (renamed from Greatsword) so the 5-piece set still pairs cleanly with Doomblade Bulwark — *avoids breaking the existing mythic set bonus.*

### UI & QoL
- **Unlocked Combat Loadouts + Style Filter/Sort:** Combat Sets `#1–#3` now allow manually equipping any non-skilling combat item, paired with a persisted **Match Style** checkbox and **Sort: Combat Style** option (while Equip Best stays style-aligned and Set `#4` stays Skilling-only) — *removes frustrating loadout locks while keeping smart automation.*
- **Decluttered Combat View & Active Loadout Label:** Attached the combat action bar cleanly, grouped secondary info into collapsible drawers, slimmed the Loot Box, and displayed your active loadout name — *reduces clutter and makes fighting easier to read at a glance.*
- **Queued Celebrations & Random Event Fix:** Unified rare drops, pets, Emberforged finds, treasure map rewards, and personal bests into a clean queued celebration banner, and added a **Go** button to jump straight to the lowest skill in the All-Lv milestone card — *keeps exciting pop-ups readable instead of overlapping.*
- **Synced Skill Sorting & Filter Memory:** Persisted **Hide Locked** and **Best XP/hr** sorting across all non-combat skill views — *eliminates repetitive re-sorting when switching tabs.*
- **Bounty Shop Rebirth-Safe Clarity:** Marked permanent combat/automation unlocks as Rebirth-safe and reorganized key combat relics into the Bounty Shop — *makes spending Bounty Marks clearer and more predictable.*

### Fixes
- **Top-Bar Popovers Always Visible:** Rendered the Updates, Music Picker, and World Event popovers via top-level portals above all panels — *fixes popovers being clipped or hidden behind UI layers.*
- **Random Event Countdown Bar Fixed:** Fixed the countdown bar starting halfway instead of full width on spawn.
- **Loadout Portrait Mismatch Fixed:** Synced the loadout card portrait accurately with the selected hero appearance and gear.
- **Patch Notes & Narrow Window Scaling:** Fixed patch notes failing to show on startup and resolved clipped panels on smaller window sizes.
- **Legacy 2H Save Cleanup:** Automatically removes any conflicting off-hand from older saves carrying a now-2H Bow or Staff without losing items.
- **Unlabeled Inventory Footer Removed & Collection Log Tooltips:** Cleaned up the unlabeled counter in the Inventory sidebar and added clearer tooltips on Collection Log badges.

### Verification
- `209/209` unit & regression tests passing, `0` TypeScript errors, clean Vite + Electron build, 6 new `128×128` transparent WebP item sprites inspected cleanly, and Windows Portable `.exe` + Linux `x86_64 AppImage` releases.

---

## [2.16.0-beta] — 2027-01-01

> **Playable Races, 8 Zone Bosses, 36 Unified Full-Body Fighters, 39 New Racial Portraits & Headgear, 4-Step Character Creator, Unique Drop Overhaul & Economy Tuning:** Adds 6 permanent playable races with bespoke art, 8 Zone Bosses with permanent mastery, replaces paper-doll hero stitching with 36 unified full-body fighters so heads never misalign again, curates uniques from 122 down to 48 impactful drops, rebalances Emberforged odds and the gold economy, renames Turbo → Blaze and Attack → Melee, and fixes the top-bar Updates button on Windows.

### Highlights
- **6 Permanent Playable Races:** Choose between *Valenborn Human*, *Ironkin Dwarf*, *Sylvanborn Elf*, *Cinderkin Ashenborn*, *Umbral Voidtouched*, and *Wildblood Beastkin* — *gives every hero distinct long-term identity and Rebirth-safe passive bonuses.* Existing saves get a one-time free race picker.
- **8 Zone Bosses & Permanent Zone Mastery:** Each combat zone now has a dedicated Zone Boss unlocked after 25 zone kills with bespoke left-facing painted art and permanent first-clear bonuses — *adds rewarding mid-zone goals before jumping into World Bosses.*
- **36 Unified Full-Body Combat Fighters:** Replaced detached head-on-body stitching with 36 single-canvas painted heroes (`6 races × 2 builds × 3 combat styles`) — *permanently eliminates head alignment drift and gives every race true proportions, skin tones, and furred/clawed hands.*
- **39 New Racial Faces & Headgear:** Added 19 racial faces and 20 racial hoods, wizard hats, shadow masks, and warhelms across all non-Human races — *so headgear matches your chosen race's horns, ears, beards, and animal features instead of showing a human face.*
- **4-Step Character Creator Wizard:** Rebuilt new-hero setup into 4 focused steps (*Name & Mode → Race & Build → Look & Style → Review*) — *streamlines first-time setup and lets you preview race proportions clearly before entering the keep.*
- **Crown of Concord Echo (R3+):** Added a new Ember Echo reducing armor set requirements by 1 piece (minimum 2 worn) — *opens up flexible endgame gearing and unique mix-and-match builds.*

### Balance
- **Unique Drop Overhaul (122 → 48 Iconic Uniques):** Retired low-impact trash-mob uniques, added 8 Ranged/Magic Zone Boss uniques so Ranged has coverage in every slot, and rebalanced drop rates and caps by kill time — *reduces collection bloat and makes every unique drop feel meaningful.*
- **Duplicate Unique Salvaging Bonus:** Salvaging duplicate uniques now yields 2× Essence and boosted Upgrade Stones — *makes repeat unique drops exciting instead of disappointing.*
- **Emberforged Rarity Rebalance:** Lowered base Emberforged odds (`0.8%` monster/craft, `1.2%` boss, `1.25%` chest, `6%` hard cap) while preserving Eternal odds — *keeps Emberforged rolls rare and rewarding rather than flooding inventories.*
- **Gold Economy & Sell-Value Tuning:** Trimmed excess gold income, reduced gear sell value to 50%, and added stronger Forge, Shop, and Caravan sinks — *curbs runaway mid-game gold inflation so choices matter.*
- **Forged Tools Give Relevant Skilling Stats:** Refining gathering tools now scales skilling speed and yield instead of combat stats — *makes upgrading tools genuinely useful for skilling progression.*
- **Skilling Gear Drop Gating:** Skilling gear now drops only once you meet its level requirement — *prevents unusable drops from cluttering early inventories.*
- **3× Longer Egg Incubation:** Slowed egg incubation pacing — *adds better rhythm between earning eggs and hatching companions.*
- **Faster Ember Surge Recharge:** Sped up Ember Surge recharge by ~14% — *rewards active play slightly more often without overloading passive rates.*
- **Longer Weekly Tavern Contracts & Reset Timers:** Extended weekly contracts 4× and added visible reset countdowns — *gives weekly objectives more substance and clarity.*
- **Rescaled Unique Quests & Challenges:** Adjusted unique milestones to `3 / 10 / 24` (quests) and `20 / 40` (challenges) — *matches the tighter curated 48-unique roster.*

### UI & QoL
- **Blaze Mode & Melee Skill Renames:** Renamed *Turbo* mode to **Blaze** and the *Attack* skill to **Melee** (internal save IDs unchanged) — *fits the Age of Embers theme and aligns the Combat Triangle clearly (Melee / Ranged / Magic).*
- **Top-Bar Updates Button & Popover:** Added an opt-in **Updates** button beside the version pill showing live check status, SHA-256 verification badge, and one-click portable auto-update — *makes checking for new releases effortless without leaving the game.*
- **Streamlined Combat Style & Race Head Filtering:** Narrowed selectable fighter styles to *Melee Plate*, *Ranged Leather*, and *Arcane Robes* (removing non-combat outfits and commonfolk presets from selection while preserving legacy saves), and locked human-faced headgear strictly to Humans — *keeps the studio clean and lore-consistent.*
- **Race-Aware Auto-Outfit & Hide Helm Option:** Combat Auto-Outfit now selects your race's matching hood, wizard hat, shadow mask, or warhelm automatically, with an option to hide helms and keep your chosen portrait face — *lets racial identity shine even in late-game gear.*
- **Expanded Preset Names (80 Total):** Added more fantasy names and cycling chips in Character Creation — *helps players jump in faster.*
- **Uniform Status Chips & Forge/Crafting Polish:** Sized top status icons to match Gold, hid maxed items in The Forge by default, added `Emberforged` / `∞ Eternal` ownership pills when crafting, persisted skilling sort/filter choices, and tagged Kaelor, Veyla, and Thalor as **Mythic Set Bosses** — *cuts repetitive UI clicks and makes progression tracking much easier.*

### Fixes
- **Top-Bar Updates & Version Pill Clickable on Windows:** Disabled window-drag interception on the version badge, Updates pill, and update popover, and replaced string comparison with proper semver comparison — *previously Windows treated clicks there as window drags, and newer dev builds could falsely report an older release as an update.*
- **Head-on-Body Alignment Permanently Fixed:** Unified combat fighters and direct high-res portrait busts eliminate floating, drifting, and collar-gap issues across all races and builds — *replaces fragile bounding-box head stitching.*
- **Pet Facing Directions Fixed:** Corrected mirrored pet sprites so companions face properly toward the action.
- **Paladin Plate Specular Hole Restored:** Repaired an interior cutout on the male Paladin chestplate and tightened sprite slicing rules to protect bright steel and pale skin highlights.
- **Lossless Retired-Unique Save Migration:** Generalized retired unique migration across all 9 equipment slots with safe bank refunds on slot mismatches — *protects older saves cleanly after the unique roster overhaul.*

### Verification
- `188/188` unit & regression tests passing, `0` TypeScript errors, clean Vite + Electron build, and Windows Portable `.exe` + Linux `x86_64 AppImage` releases.

---

## [2.15.0-beta] — 2027-01-01

> **22-Skill Attack/Strength Merge, Winterkeep Theme & Snowfall, Endless Dungeon Boons, Boss Trophy Cosmetics, 4 Streamlined Loadouts & UI Overhaul:** Merges Attack and Strength into a clean 22-skill roster, adds the frost-lit Winterkeep theme with live snowfall, brings 1-of-3 Run Boons to Endless Dungeons, adds 4-piece armor set procs, World Boss Guard-Parry and Shield-Shatter, 12 Boss Trophy cosmetics, a 3-Era Roadmap, upgraded top/left/right UI panels, Defense 25%/50% XP split cycling, and fixes 20 monster facing directions.

### Highlights
- **Attack & Strength Merged (22 Clean Skills):** Combined *Attack* and *Strength* into a single unified **Attack** skill across a balanced 22-skill roster (7 Combat, 15 Non-Combat, max Total Level 2,200), preserving your Combat Level (`3–127`), Master Mantle, and migrating existing saves seamlessly.
- **Winterkeep Theme & Live Snowfall:** Added the frost-lit **Winterkeep** UI theme with gentle 60fps falling snow, a **"Let It Snow"** toggle in Settings (Auto / Always / Off), and automatic switching to *Dreadspire Snowfall* music.
- **Endless Dungeon Run Boons:** Choose **1 of 3 stackable Run Boons** every 10 Endless Dungeon floors across offense, defense, and loot paths, with an AFK auto-pick timer, offline parity, and preferred focus setting.
- **Endgame 4-Piece Armor Set Procs:** Added active combat procs for all 8 endgame 4-piece armor sets to make completing late-game sets feel impactful.
- **World Boss Guard-Parry & Shield-Shatter:** Timing **Guard** against boss telegraphs triggers a **2× Counter-Burst** that staggers the boss and cancels self-heals, while Style Specials trigger **Shield-Shatter** (`+45%` damage, clears telegraphs, chills the next hit).
- **12 Boss Trophy Cosmetics:** Defeating World Bosses unlocks 4 new Portrait Frames, 4 Hero Studio Backdrops, and 4 Armor Tints.
- **3-Era Progression Roadmap:** Added a 15-milestone **Roadmap** tab inside the Gameplay Guide tracking your journey across Early, Mid, and Endgame eras.
- **Ultra-Rare Drop Ceremony & Combat Audio:** Added a celebratory banner for Pinnacle, Eternal, and New Pet drops plus 6 crisp new combat and rare-drop sound effects.
- **Floating Skilling Pops:** Added floating XP and resource popups on Skilling, Salvaging, and Acrobatics views (respecting *Calm Visuals*).

### Balance
- **25% / 50% Defense XP Split Cycle:** Click **Defense** in the Combat XP bar to cycle between **Off**, **25% (Balanced)**, and **50% (Even)** XP sharing per combat style so Defense no longer outlevels Melee, Ranged, and Magic.
- **Streamlined 4 Equipment Loadouts:** Removed the redundant Flex slot to leave 4 focused loadouts (**#1 Melee**, **#2 Ranged**, **#3 Magic**, **#4 Skilling**), migrating legacy Set #5 gear automatically and refunding Rank-4 unlock Gold (`172,445g`).
- **Reworked Equip Best Scoring:** Evaluates keeping your current armor set alongside 4-piece procs, fixes ring double-counting, lets manual **Equip Best** override Auto-Equip slot locks (while respecting Eternal protection), and keeps skilling gear exclusive to Loadout #4.
- **Consistent Tool Drops:** All 18 gathering tools now have reliable monster drop sources alongside smithing.
- **Passive Shadowstep & Renamed Surges:** Replaced manual Quick Dash in Acrobatics with passive **Shadowstep** procs, renamed Golden Frenzy to **Ember Surge** (now also charged in Acrobatics), and renamed Battle Overdrive to **Bloodlust**.
- **Retired Hunting Trophies & Folded Trial Passives:** Converted existing Hunting Trophies into Gold, moved the 4 Hunting relics into the Gold Shop, folded Shadow Trial Rank stats directly into Acrobatics levels, and updated the Trailstrider set to grant Double Hunting Loot and Bonus Gold.

### UI & QoL
- **Shop Moved to Taller Top Bar:** Increased the top bar height for better readability and placed a prominent gilded **Shop** button right beside your resources.
- **Larger Clickable Gold Counter & Gold/hr:** Enlarged the Gold display in the status bar with a live rolling 5-minute **Gold/hr** readout; clicking it opens the Shop directly.
- **Upgraded Collapsible Left Sidebar:** Enlarged skill icons, labels, XP bars, and gilded Lv 100 level pills, framed Adventure hub cards, and added a collapse toggle to shrink the sidebar into a compact icon rail.
- **Adaptive Right Sidebar & Adventure Feed:** Resizing the Adventure Feed now automatically compacts your 32-slot Inventory grid (`4 → 5 → 6 → 8` columns) and packs bottom auto-toggles into a tidy 2×2 grid so everything stays visible without scrolling.
- **Bank Loadout Upgrade Filters:** Added an **Upgrades Only** toggle, **Sort by Upgrade Gain**, and green **`▲ Upgrade +X%`** badges when picking gear in the Bank.
- **Collapsible Combat Options & Cleaner Navigation:** Tucked extra combat toggles into a collapsible **Options** drawer, removed the duplicate Codex tab, added Unique drop chances to Quest & Collection views, and added a Quick-Start Welcome launchpad with remembered last view and a **Calm Visuals** toggle.

### Fixes
- **20 Monster Facing Directions Fixed:** Corrected horizontal facing for 20 monsters and bosses (including Dire Wolf, Forest Troll, Shadow Assassin, Obsidian Drake, Rift Horror, Dawn Valkyrie, and Veyla) without double-flipping.
- **3D Combat Animations Stalling Fixed:** Fixed an animation sequence reset bug that could cause 3D hero and monster attack animations to pause when switching fights.
- **Equip Best False-Upgrade & Ring Fixes:** Fixed cases where Equip Best reported no upgrade or double-counted owned rings across Ring 1 and Ring 2.

### Verification
- `176/176` unit & regression tests passing, `0` TypeScript errors, clean Vite + Electron build, and Windows Portable `.exe` + Linux `x86_64 AppImage` releases.

---

## [2.14.0-beta] — 2027-01-01

> **Worn Gear Hiding, What's New Changelog, 16-Step Gameplay Guide, Egg Shard Batch Assembly, Bounty Mask Auto-Equip & Major Balance Pass:** Hides equipped gear from Bank and Inventory while protecting worn copies from Sell/Salvage, adds in-game What's New patch notes, expands the Starter Roadmap to 16 steps across two phases, strengthens Zones 2–8 and World Bosses, tunes Rebirth pacing and pet odds, and fixes the Living Armory Rebirth soft-lock.

### Highlights
- **What's New Changelog & Welcome-Back Panel:** Automatically highlights the latest patch notes inside your Welcome Back dialog after an update, plus a clickable version badge in the top bar (with a `NEW` dot) to browse recent updates anytime.
- **Equipped Items Hidden from Bank & Inventory:** Gear worn in any Loadout Set (`#1–#5`) now disappears from Bank and Inventory when you own 1 copy and returns automatically when unequipped, while spare duplicates (`2+` owned) remain visible and Inventory slots free up immediately.
- **Worn Gear Counter & Sell/Salvage Protection:** Added a **`Worn (N)`** header badge in Bank with a hover summary, and protected all equipped copies from Sell, Sell All, Sell Trash, Salvage, Salvage All, Salvage Spare, Auto-Rules, and Active Disassembly while keeping worn gear refinable in The Forge and shareable in the Slot Picker.
- **Expanded 16-Step Gameplay Guide:** Added Cooking as its own dedicated early step and expanded the Starter Roadmap from 10 to **16 steps**, grouped into collapsible **Phase 1 (First Steps, 1–8)** and **Phase 2 (Growing Stronger, 9–16)**.
- **Assemble All Egg Shards:** Added batch Egg Shard assembly per egg tier plus a one-click **Assemble All Ready** button and ready counter in Beastcraft.
- **Bounty Hunter's Mask Auto-Equip:** Added an **Auto-Mask** toggle in Combat that automatically equips your best owned Bounty Hunter's Mask (or Imbued Mask) against your active Bounty target and restores your previous helm afterward.

### Balance
- **Zones 2–8 & World Boss Combat Rebalance:** Strengthened monsters across Zones 2–8 and all 12 World Bosses (higher HP, Max Hit, Accuracy, `1.55×` enemy Crits, and stronger Boss Special piercing) while raising Zone 2–8 and Boss Gold & XP rewards by **+15%–25%**.
- **25% Passive Damage Reduction Cap & House Ignis Tune:** Capped non-gear passive DR at **25%** (keeping gear, set, potion, and blessing DR separate) and tuned House Ignis Oath and Rank DR so armor upgrades stay meaningful.
- **Player Crit Cap & Style Special Popups:** Trimmed Player Crit Cap from `75%` to **`60%`** (`65%` vs Bosses) and gave Style Specials their own violet **`SPECIAL!`** popup so critical hits (`CRIT!`) stay visually distinct.
- **Ascension Talent Tree & Shard Pacing:** Doubled Ascension Talent costs and trimmed Rebirth Shard payouts (~55%) for a steadier multi-Rebirth progression curve.
- **Gold Shop & Bounty Rebirth Resets:** Gold power/economy upgrades, Hunting Store upgrades & Trophies, and Bounty Marks & Bounty Shop upgrades now reset on Rebirth, while permanent structural, capacity, Auto-QoL, and Sovereign Vault upgrades remain Rebirth-safe.
- **Rarer Sub-1% Pets & 1.5% Cap:** Lowered all non-egg base pet drop odds below **1%** (Skilling, Farming, Beast Expeditions, Combat, and World Bosses) with a **1.5%** effective chance cap.
- **Cooking Action Pace:** Matched all 7 Cooking action durations to Fishing (`1.65s → 3.80s`) for smoother gather-and-cook pacing.

### UI & QoL
- **Rebirth Reset Preview & Badges:** Added a **Rebirth Reset Preview** banner and clear `✓ Keeps` / `↺ Resets` badges in the Shop plus a Bounty Shop reset note.
- **Live Hero Crit & DR Tooltips:** Added your live **Crit%** and **Gear + Passive DR** breakdown to 3D and 2D Hero Combat HUD cards, and clearly labeled the center combat strip as **Enemy Hit%** and **Enemy Crit%**.
- **Rebirth Missing-Requirements Checklist:** The Rebirth screen now lists exact missing Skills and Quests whenever Rebirth is still locked.
- **Refreshed Guide Reference Text:** Updated Guide tabs to match current skill counts, caps, Rebirth retention rules, and Bounty Mask automation.

### Fixes
- **Living Armory Rebirth Soft-Lock Fixed:** Moved the *Living Armory* (60 total Slot Empower ranks) quest to **Rebirth 2+** and added a structural cap guard so first-run and R1 Rebirths are never blocked.
- **Onboarding Guide Skips After Rebirth:** Starter Guide steps and the Next-Goal bar stay dismissed once you have Reborn (`R1+`).

### Verification
- `162/162` unit & regression tests passing, `0` TypeScript errors, clean Vite + Electron build, and Windows Portable `.exe` + Linux `x86_64 AppImage` releases.

---

## [2.13.0-beta] — 2026-12-31

> **Zone 8: *The Abyssal Crucible*, 20 New Post-Rebirth Challenges, Eternal Gear Glow, Pet Bond & Expedition QoL, Combat Safety Overhaul & Bug-Fix Pass:** Introduces the R3+ endgame volcanic-void zone with 7 hand-painted titans and Dungeon 8, adds 20 new R1–R20 post-Rebirth challenges (55 total), brings vivid pulsing Eternal gear frames, Pet Bond sorting/bulk feeding, lowest-Bond Beast Expeditions, an upgraded Danger Tag & Crit popup experience, and fixes over a dozen audit bugs.

### Highlights
- **New Zone 8 — *The Abyssal Crucible* (R3+):** Opens a mythic volcanic-void chasm for Bounties Lv 96+ (Combat Lv 145–175) with a new `1344×756` seamless panoramic backdrop and rising crimson-violet magma spark weather.
- **7 New Bespoke Abyssal Titans:** Battle **Crucible Sentinel**, **Abyssal Arbalest**, **Voidfire Archmage**, **Cinder Leviathan**, **Obsidian Colossus**, **Eclipse Seraph**, and **Eternity Devourer** (all hand-painted left-facing sprites).
- **Dungeon 8 — *The Abyssal Crucible Depths*:** Endless R3+ dungeon cycling all 7 Zone 8 titans with escalating Celestial Bars, Void Crystals, Refinement Stones, Void Caches, and Astral Eggs.
- **7 New Mythic `★ Unique` Relics:** Every Zone 8 titan drops its own dedicated endgame relic (kept separate from armor set bonuses).
- **20 New Post-Rebirth Challenges (55 Total):** Fresh R1–R20 challenges across Rebirth tiers (R8–R20), World Tiers III–V, Standard & Apex Boss Rush, Awakened & Bond Lv 10 Pets, Beastcraft Expeditions, Overforge +25/+30, Eternal & Pinnacle collections, Deep Dungeons (F200/F300), and Zone 7 & 8 slaying.
- **Vivid Eternal Gear Glow & Forge Sort:** `∞ Eternal` items now feature a pulsing cyan-violet border and corner badge that stands out above metal tier colors, plus a new **∞ Eternal / Pinnacle First** sort option in The Forge.
- **Pet Bond Sorting & Bulk Treat Feeding:** Sort Pets by **Bond Lv (High/Low)**, filter by **Ready to Awaken** or **Needs Bond**, and feed treats in **×1 / ×5 / ×10 / All** batches (clamped to never waste treats past Bond Lv 10).
- **Lowest-Bond Expeditions & Sanctuary Bell Auto-Fill:** Expedition dropdowns sort lowest-Bond pets first with distinct defaults across idle slots, plus **Send Lowest Bond** and **Dispatch All Idle** buttons.
- **Big Crit Popups:** Critical hits now pop clearly as **`CRIT!`** in gold and enemy crits as **`ENEMY CRIT!`** in crimson in both 3D and 2D combat.

### Balance
- **Hunting Store Resets on Rebirth:** Removed the Rebirth rank lock on Hunting Store upgrades; all Hunting Store ranks and unspent Trophies now reset cleanly each Rebirth run while Gold QoL upgrades remain permanent.
- **Smarter Equip Best & Armor Set Upgrades:** Rebuilt loadout scoring to evaluate full armor set bonuses holistically instead of flat per-slot penalties, so upgrading from a full lower-tier set to a higher-tier set works seamlessly while still protecting your active set bonus against lone marginal swaps.
- **Hardcore-Safe Danger Tag:** Tightened `SAFE / RISKY / LETHAL` rules so fights with crits or boss specials that exceed your Auto-Heal trigger never display a misleading `SAFE` tag.
- **One Active Bounty Contract:** Locked Bounty Contracts to a single active task across all tiers (no free rerolls by switching tiers or clicking Go To) with immediate save persistence.
- **Bounty Level Filtering:** Bounty Contracts now only roll monsters whose Zone and Bounties level requirements you actually meet, preventing locked Zone 8 soft-locks and unintended Auto-Bounty teleports.
- **Zone 8 Added to Sovereign Bounties:** R3+ players with Bounties Lv 96+ can now roll Zone 8 titans in Sovereign contracts.

### UI & QoL
- **Item Info Icon (`ⓘ`) Tooltip Mode:** Added a clean `ⓘ` badge on items (hover or click to pin) to avoid blocking drag/click gestures, with a Settings toggle to switch back to whole-tile hover anytime.
- **Compact Save Slot Cards:** Slimmed Save Slot rows to 2 tidy lines with an **`ⓘ Details`** hover tooltip showing live Title, Badges, Combat Lv, Active Open Playtime, Total Playtime, and Last Saved time.
- **Danger Tag Breakdown Tooltips:** Hovering any Zone, Boss, or live Danger Tag now shows your Normal Max, Worst Crit/Spec, Auto-Heal trigger/buffer, incoming DPS vs Lifesteal, and estimated food/min.
- **Combat Blessings Quick Bar:** Prioritizes the active enemy's counter-Ward, shows occupied slot counts clearly when Skilling vows are active, and adds a **`+N more →`** button to view remaining vows.
- **Updated Theme & Reduced Motion Support:** Added Pinnacle gold item borders, paused Eternal glow animations under reduced-motion settings, and fixed unstyled dropdown menus across Pets, Beastcraft, and Combat.
- **Cleaner Text & Guide Copy:** Updated Hunting Store reset notes, `23 skills` counts, `8 skilling outfits (40 pieces)` references, Zone 7 & 8 hazards/unlock tags, and `T` / `K` hotkey hints across Shop, Rebirth, Guide, Collection Log, and Skill Wiki.

### Fixes
- **Top-Layer Dialog Tooltips Fixed:** Tooltips inside native modal dialogs (like Save Slot **`ⓘ Details`**) now render above the dialog and backdrop instead of behind it.
- **Save Slot Active Data Live:** The currently active Save Slot now displays live level, gold, name, and playtime rather than a stale disk snapshot.
- **Idle Beast Expeditions Fixed:** Fixed an idle tick throttle that slowed Beast Expeditions down ~10× when idling in town and fixed background state updates for expeditions, records, and skill counts.
- **Offline Expedition Overshoot Carry-Over:** Sanctuary Bell now carries over extra offline time across multiple expedition completions instead of losing progress on coarse chunks, and auto-upgrades restarted missions as Beastcraft levels up.
- **Pet Awakening Requirement Synced:** Pet Awakening eligibility now matches the **Bond Lv 10** UI requirement so the **Ready to Awaken** filter and Sidebar alerts stay accurate.
- **Bulk Treat Anti-Waste Guard:** Prevents wasting treats past Bond Lv 10, matches UI `All` counts to engine rounding, disables feeding on maxed pets, and labels which treat will be fed.
- **Expedition Dropdown Desync Fixed:** Fixed stale busy pets locking the Dispatch button, prevented duplicate default pets across slots, and respected chosen missions in **Dispatch All Idle**.
- **2D & 3D Combat Arena Fixes:** Moved 2D Portrait floating popups outside the clipped frame, prevented stale popups from replaying when revisiting Combat, grounded companion pets clear of the Hero HUD card, added an enemy texture race guard, and fixed projectile cleanup on unmount.
- **Enemy Facing Audit:** Fixed 10 mirrored/unmirrored monsters for proper enemy facing orientation (all Zone 8 sprites face left natively).
- **Info Badge & Rarity Pip Layout:** Repositioned item rarity dots to bottom-left and added right-side clearance on Paper-Doll, Tool, and Loadout Picker rows so `ⓘ` badges never cover pips or buttons.
- **Overforge Challenge Backfill:** Older saves and Rebirths now backfill all-time Forge refinement progress from existing refined gear so `+25`/`+30` progress is never lost on Rebirth.
- **Auto-Equip Pet & Set #5 Fixes:** Resolved Support Companion slot collisions, prevented redundant 5th skilling weapons from overriding omni-skilling weapons like the Sovereign Scepter, and stopped mixing sets when Set #5 is empty while idle.
- **Phase Drift, Dungeon Music & Stat Breakdown:** Reset crit flag on Phase Drift dodge, mapped dungeon tracks in Auto Zone music mode, and included Support Pet & Beastcraft Lv 100 scaling in the Stats breakdown.

### Verification
- `156/156` unit & regression tests passing, `0` TypeScript errors, clean Vite + Electron build, and Windows Portable `.exe` + Linux `x86_64 AppImage` releases.

---

## [2.12.0-beta] — 2026-12-31

> **5 New Beastcraft Pets, 100% Bespoke Companion Art, Hero Worn Equipment Visuals, Streamlined UI & Major Balance Pass:** Adds 5 new Beastcraft companions (55 pets total), finishes hand-painted art for every pet and skilling outfit torso, reflects your equipped armor tier and shields on your hero, streamlines navigation and audio, restores offline progress to 80%–100%, removes RNG drop pity, buffs monsters with Hit% and Crits, and trims craftable gear clutter from chests.

### Highlights
- **5 New Beastcraft Pets (55 Companions Total):** Discover **Timber Cub**, **Grove Fawnling**, **Ironjaw Tuskling**, **Stormpeak Chick**, and **Astral Riftpup** while taming matching Beastcraft tiers or running Beast Expeditions, with discovery badges directly on each card.
- **100% Hand-Painted Pet & Outfit Roster:** Replaced the final 20 tinted placeholders with bespoke hand-painted sprites for every Boss, Skill, and Egg companion, plus 8 newly painted Skilling Outfit chest icons.
- **Hero Worn Equipment Visuals:** Your hero's armor tint in Combat, Overview, and Bank previews now updates to match your equipped armor tier (Copper through Celestial), and equipped **Offhands & Shields** now render live in both the 3D Arena and 2D Combat view.
- **Built-In Free Auto-Heal & Next-Goal Guide:** Tier 1 Auto-Heal (20% HP) is now built into every character for free so early Combat, Heisting, and Acrobatics feel safe right away (Shop ranks raise the threshold to 30% / 40% / 50%). Added a dismissible 1-line **Next Goal** helper bar beneath Pinned Favorites.
- **Active vs. Total Playtime Tracking:** Characters now track **Active Open Playtime** (live window time, survives Rebirth) alongside **Total Playtime** across Overview, Stats, and Save Slot cards.
- **Streamlined Navigation & Collapsible Inventory:** Unified *Combat Zones*, *Endless Dungeons*, and *World Bosses* into a single **Combat** view with sub-tabs; tucked *Tavern* inside **Quests** as **Daily & Weekly Bounties** (with a combined claim badge); moved **Stats & Caps** (`K`) to a quick top-bar button; and added a collapsible **Inventory** rail plus automatic **Compact 5-Column Inventory** layout (and manual toggle) when dragging the Adventure Feed taller.
- **Smart Calm Audio:** Enabled **Calm Notifications** by default in Settings and added per-sound cooldown throttling so rapid ticks never spam repetitive audio while manual clicks stay crisp.

### Balance & Economy
- **Offline Progress Restored (80% → 100%):** Base offline skilling & combat efficiency increased from 60% to **80%**, upgrading to **100%** with *Astral Hourglass* (+4% per rank).
- **Pure RNG Drops (Pity Systems Removed):** Removed Pet dry-streak pity and Mystery Egg duplicate pity for a true rare-drop chase. *Emberforged Catalyst* in the Shop now grants a flat **+0.5% Emberforged chance per rank**.
- **Rarer Pets:** Lowered base pet drop chances and pet-find bonuses across skills, gear, milestones, and shop upgrades by ~40% so landing a companion feels truly rare.
- **Stronger Monsters with Hit% & Enemy Crits:** Buffed all monsters and World Bosses (+15% HP and max hit, +5% accuracy), gave every enemy its own **Crit Chance** (5–10% standard, 8–12% World Bosses, up to 15% in deep Endless Dungeons at 1.4× damage), integrated enemy crits into the live `SAFE / RISKY / LETHAL` safety calculator, and added live **Hit%** & **Crit%** stats in Combat.
- **Cleaner Treasure Chests:** Trimmed craftable and smithable gear/tool drop weights in Wood, Crypt, Ashen, and Void chests by ~75% so chests feel more rewarding and drop less crafting clutter.
- **De-Bloated Side Systems:** Removed Overview Instant Contracts (moving their **+25% Golden Frenzy Charge** onto claiming Tavern Daily & Weekly Bounties), removed Random Shrine Blessings, and retired legacy Agility Course Obstacles while adding modest **Shadow Trial Rank** bonuses (up to +6% Damage, +4% DR, and +6% Double Loot at Rank 20).

### UI, Polish & Fixes
- **Cold-Boot Blank Screen Fixed:** Resolved a startup hook-order crash that could show a blank window on cold launch.
- **Starter Guide Step #5 Fixed:** Swapping your starter weapon or equipping gear into any Bank Equipment Set now reliably completes *"5. Equip Gear in Your Bank"*.
- **Cleaner Shop & Forge Headers:** *Hunting Trophies*, *Artisan Threads*, and *Void Crystals* badges stay hidden until earned or unlocked.
- **Sovereign Mantle Announcement:** Updated the all-skills mastery notification to reflect all **23 skills**.

### Verification
- `151/151` unit & regression tests passing, `0` TypeScript errors, `0` build warnings, and clean Windows Portable `.exe` & Linux `x86_64 AppImage` builds.

---

## [2.11.0-beta] — 2026-12-31

> **New Skill — Beastcraft, Skilling Weapons, Painted Seafood Art, Offline & Frenzy Pacing:** Adds the 23rd skill, *Beastcraft*, with taming, Pet Treats, Mystery Egg Shards, real-time Beast Expeditions and a Support Companion slot. Also adds 8 skilling weapons, new painted art, smarter skill menus, and tunes offline gains, Golden Frenzy and skilling chests.

### Highlights
- **New Skill — Beastcraft (Skill #23, Support):** Unlocks at **Hunting Lv 20** or **Total Lv 150**. Tame 8 tiers of wild beasts (no materials required), from Briar Hares to Astral Wyrms.
- **Optional Bait:** Spend surplus Fish, Pelts, Bones or Crops while taming for **+50% Beastcraft XP**, **+50% Pet Bond XP** and doubled Shard & Treat odds. Runs normally when you're out of bait.
- **Beast Expeditions:** Send up to **3 expeditions** (15 min – 2 h) that run in **real time, even offline**. Assign a pet for **+25% rewards** and bonus Bond XP. One pet per expedition.
- **Pet Treats & Mystery Egg Shards:** Craft or loot Treats to raise Pet Bond, and combine **20 Egg Shards** into a guaranteed Verdant, Ember or Astral Mystery Egg (Ironman-friendly).
- **Support Companion Slot (Beastcraft Lv 75):** A third companion slot giving **70% passive power** (80% if Awakened).
- **Beastcraft Mastery (Lv 100):** **+25% Active Pet Power**, **+15% Collection Aura** on every inactive pet, and the *Beastcraft Mantle*.
- **Beastcraft Extras:** A new *Briar Griffin* pet, a 5-piece *Beastmaster* skilling outfit, 2 new Shop upgrades (*Sanctuary Expansion* & *Sanctuary Bell* auto-dispatch), 4 quests, a full Skill Guide, a "Tame Beasts" contract and a House of Thorne order.
- **8 New Skilling Weapons:** Each of the 7 skilling outfits now has a matching weapon that counts toward its set bonus (any 4 of 5 pieces). There's also a mythic omni-skilling **Sovereign Artisan's Scepter**. All come from Lucky Drops or the Artisan Thread Exchange (4 Threads, or 12 for the Scepter).
- **New Painted Art:** Hand-painted icons for all 8 skilling weapons, all 7 cooked fish dishes and every Beastcraft item.
- **Smarter Skill Menus:** New sort options and categories (Cooking, Alchemy, Hunting) plus a **⚡ Best XP/hr** badge on the fastest option.

### Balance
- **Rebirth Now Requires Beastcraft:** Rebirth now needs **all 23 skills at Lv 100**, including Beastcraft, plus its 4 new quests. If you were close to Rebirth, plan for one more skill. The *Ascended Paragon* title now needs **2,300 Total Level**.
- **Offline Progress Efficiency:** Offline skilling and combat now run at **60% efficiency**, upgradable to **85%** with the *Astral Hourglass* Shop upgrade. Farming, Egg Incubators, Beast Expeditions and buff timers still run in **full real time**.
- **Golden Frenzy Recharge:** Frenzy now takes longer to recharge than it lasts (about 2×, never below 1.3×), so it stays a burst instead of near-constant uptime.
- **Skilling Chest Drops:** Trimmed chest drop rates from skilling and capped them at **3.5% per action**. Combat chests are unchanged.
- **Forge Refining for Skilling Gear:** Each Forge rank on skilling gear now adds **+2%** to its skilling bonuses.

### Fixes
- **Emberforged & Eternal Skilling Gear:** Per-skill bonuses (XP, Double, Masterwork, Speed) now scale correctly on Emberforged (+20%) and Eternal (+40%) skilling gear.
- **Skilling Auto-Equip:** Now completes your 4-piece outfit bonus before picking the strongest weapon, and no longer picks the wrong item when a slot starts empty.
- **Quest "Go To":** Skill quests now take you to the right skill instead of the Shop.
- **Cooked Fish Icons:** Cooked fish now look like fish dishes instead of meat.
- **Clearer Tooltips:** Item tooltips now list every per-skill bonus and show which loadouts a skilling weapon can go in.
- **Leaner Game Files:** Game data is now split into smaller pieces for a cleaner, warning-free build.

### Verification
- `145/145` unit & regression tests passing, `0` TypeScript errors, and clean Windows Portable `.exe` & Linux `x86_64 AppImage` builds.

---

## [2.10.1-beta] — 2026-12-30

> **Great Houses Revamp, Boss Contract Persistence & Scaled Seals, Progressive Skilling Ramp, Exclusive Mystery Eggs & Linux Hatch Fix:** Replaces repetitive faction turn-ins with rotating House Orders and passive Oath Reputation, closes the free Boss Contract reroll exploit with per-tier contract saving and boss-scaled Sovereign Seals, smooths early-game skilling unlocks into a progressive ramp, restricts Mystery Eggs strictly to egg-only hatchlings, and fixes the double hatching animation on Linux.

### Highlights
- **Great Houses (Factions) Revamp:** Replaced static turn-ins with **3 rotating House Orders per House** mixing monster kills, bosses, dungeon floors, skilling actions, accessible supplies, and gold — always keeping at least one active gameplay order. Orders rotate when completed and refresh daily (keeping any in-progress tasks), with **1 free daily shuffle per House** (then 5,000g).
- **Passive Sworn-Oath Reputation:** While sworn to a Great House, you now steadily earn Reputation from everyday **combat kills, dungeon guardians, World Bosses, skilling actions, and Farming harvests**.
- **Overflow Progress & `All (×N)` Turn-Ins:** Turning in kill or activity orders (and legacy kill bounties) now keeps all extra progress instead of wiping it. Progress bars show uncapped counts with a one-click **`All (×N)`** button whenever multiple turn-ins are ready.
- **Boss Contract Persistence & Paid Rerolls:** Unfinished Bounty and Boss Contracts are now saved per tier — switching tiers restores your exact target and progress instead of rerolling for free. Added a **Reroll** button on active contracts (**150 Marks** standard, **450 Marks** Boss Contract) that always rolls a different target, plus compact saved-progress badges on tier buttons.
- **Skip Egg Hatching Animation Toggle:** Added an optional **“Skip egg hatching animation (instant reveal)”** setting in **Saves & Settings** for instant opening.

### Balance
- **Dynamic Progressive-Ramp Skilling Curve:** Tuned the self-adjusting progression curve so early tiers unlock briskly instead of pushing Tier 2 into Lv 47–66, while mid and late tiers still smoothly tighten toward Lv 100. New Tier 2 milestones: **Mining & Smithing (Iron) Lv 13**, **Woodcutting & Bonfires (Briarwood) Lv 15**, **Fishing & Cooking (Trout) Lv 15**, **Hunting / Heisting / Bowcraft Lv 12**, **Alchemy Lv 20**, **Acrobatics Lv 21**, **Cultivating (Moonleaf) Lv 26**, and **Salvaging Lv 29**.
- **Boss-Tier Sovereign Seal Scaling:** Boss Contract rewards now scale with boss difficulty — **Kaelith** pays **2–3 Seals**, rising through mid/late bosses up to **8–10 Seals** for **Pinnacle Sovereigns** (plus World Tier and Imperial Seal Writ bonuses).
- **Strictly Egg-Exclusive Mystery Eggs:** Verdant, Ember, and Astral Mystery Eggs now hatch **exclusively** from their own 6 egg-only hatchlings per tier (18 total). Wild Skill, Combat, and Boss pets (like *Ember Fox*) stay earned purely from their matching activities.

### Fixes & Verification
- **Linux Egg Hatching Animation Fixed:** Fixed the skip-click timer race that could replay the ceremony twice, cleanly remounted consecutive hatches, and hardened the modal's compositing layers to eliminate doubled frames on Linux.
- **Verification:** `141/141` unit & regression tests passing, `0` TypeScript errors, clean Windows Portable `.exe` & Linux `x86_64 AppImage` builds.

---

## [2.10.0-beta] — 2026-12-30

> **Dynamic Reversed-Curve Skilling Progression, Economy & Rebirth Pacing, Auto-Equip Fix, Smarter Jewelry Recommendations & 5% UI Scaling:** Replaces static skilling unlock levels with a self-adjusting equal-time progression curve across all 14 non-combat skills, rebalances Heisting gold and Rebirth-safe upgrades, fixes Auto-Equip Best across every loot path (Windows & Linux), adds sidegrade detection for jewelry, adds account-wide Redeem Codes, and switches UI scaling to crisp 5% steps.

### Highlights
- **Dynamic Reversed-Curve Skilling Progression (All 14 Non-Combat Skills):** Replaced static unlock tables with a self-adjusting progression curve that keeps real-world time between tier unlocks steady — early tiers give roomy leveling stretches while higher tiers unlock closer together, with subtle surprise variation so unlocks stay exciting. Paired Artisan recipes (*Firemaking*, *Cooking*, *Smithing*) stay synced with their Gathering skills, and Cultivating's 7 seeds now feature parallel-plot unlock levels with `Lv` badges and lock checks.
- **Smarter Jewelry Recommendations & Sidegrade Badges:** Balanced gear evaluation now properly values Gold, Drop Rate, XP, Double Loot, and unique jewelry effects. Crafting now labels cross-role swaps (DPS vs. Tank vs. Loot) as **`⇄ SIDEGRADE`** instead of flagging downgrades or sidegrades as upgrades.
- **Fine-Grained 5% UI Scaling:** Updated Title Bar `−` / `+` buttons and Settings scale controls to exact **5% steps** (`85%–180%`), adding `−5%` / `+5%` steppers and clean 5%-aligned presets.
- **Account-Wide Redeem Codes:** Added a *Redeem Code* panel in **Saves & Settings** for exclusive account-wide prestige packs that sync across all 5 save slots and carry over Rebirth.

### Balance
- **Heisting Gold Rebalance:** Trimmed Heisting gold payouts by ~55% and stopped Double Loot from multiplying Heisting gold (stolen items and chests still double as expected).
- **Hunting Store & Slot Empowering Pacing:** Raised Hunting Store trophy costs (~2.5×), trimmed Hunting Trophy drops (~35%), and introduced Rebirth rank caps (**R0** caps Hunting Store at **Rank 2**, `+1` per Rebirth; **Slot Empowering** caps at **+3** on R0, `+2` per Rebirth up to `+10`) alongside higher empowering costs so permanent Rebirth-safe upgrades span multiple runs.
- **Smoother Artisan XP Order:** Fixed 4 small XP/sec inversions (*Malachite Bar*, *Emerald Bow*, *Malachite Bastion Ring*, and *Void Crystal*) so every higher tier earns more XP/sec than the tier before it.
- **Clean Obstacle & Blessing Unlocks:** Aligned Acrobatics Obstacles and Blessings vows to clean multiples of 5.

### Fixes & Verification
- **Auto-Equip Best Fixed Across Every Loot Path (Windows & Linux):** Wired Auto-Equip Best and Auto-Tool sweeps into Loot Box claims, manual Chest opens, Bounty Shop, Caravan Merchant, Quests, Tavern Bounties, Challenges, and Offline returns; fixed migrated/Linux saves defaulting Auto-Equip to OFF when the upgrade was already owned; and added Bank loadout status hints (`Manual Only (Flex)` pill on Set #4, slot locks, and Eternal/Pinnacle protection notes).
- **Verification:** `140/140` unit & regression tests passing, `0` TypeScript errors, `0` WebGL renderer errors, clean Windows Portable `.exe` & Linux `x86_64 AppImage` builds.

---

## [2.9.0-beta] — 2026-12-30

> **Badges & Skill Level Milestones, Expanded Hero Studio, 12-Track Soundtrack, Unified Equip Best & Major QoL Overhaul:** Introduces 26 collectible Badges with Rebirth-safe Skill Level Milestones, glowing `NEW` title/badge highlights, 12 new hand-painted Hero Studio pieces plus Frames & Auras, a 12-track procedural soundtrack with Shuffle & top-bar track picker, a unified Equip Best engine, a Shop & Smart Auto-Fit UI overhaul, Crafting upgrade indicators, Forge `Refine All`, Fishing Rod tier parity, gradual progression unlocks, direct enemy drop deep-links, and style-aware Blessing Presets.

### Highlights
- **Collectible Badges & Skill Level Milestones (26 Badges):** Pin up to **3 earned Badges** beside your hero across the Title Bar, Bank Hero Card, Stats view, and Save Slot cards. Earn permanent **Rebirth-safe perks** across the **All-Skills Milestone Ladder** (All 22 skills at Lv **10 / 25 / 50 / 75 / 90 / 100**) and **Category Milestones** (Combat, Gathering & Artisan at Lv **50 / 100**), tracked live by a new progress pill right above your skills sidebar showing the lowest skills holding you back.
- **New Title & Badge Highlighting:** Newly unlocked Titles and Badges now pin to the top of the **Titles & Badges** modal with glowing golden borders, crisp **`NEW`** pills, and gold dots on category tabs (clearing automatically when you close the modal).
- **Expanded Hero Portrait & Fighter Studio:** Added **8 new hand-painted heads & helms** (24 total: *Valkyrie Helm*, *Sovereign Crown*, *Plague Mask*, *Shadow Mask*, *Scarred Berserker*, *Silver Oracle*, *Desert Nomad*, *Runeforge Elder*), **4 new headless armor outfits** (16 total: Masculine & Feminine *Royal Paladin* and *Shadow Cloak*), **26 curated presets**, **6 new Armor Tints** (14 total) + **Separate Helm Tint**, **4 new Backdrops** (10 total), **6 Ambient Auras**, and **9 Portrait Frames** including 4 unlockable **Prestige Frames** (*Gilded Crown*, *Eternal*, *Astral Sovereign*, and *Crimson Crown*).
- **12-Track Soundtrack, Shuffle & Top-Bar Music Picker:** Doubled the procedural soundtrack from 6 to **12 tracks** with 6 distinct musical styles (ambient, arpeggio, 3/4 waltz, driving ostinato, stealth pizzicato, and march), added **Shuffle** mode, routed audio through a soft master limiter to prevent fanfare clipping, and added a quick **Soundtrack Picker** dropdown right in the Title Bar.
- **Unified Auto-Equip Best & Manual Equip Best:** Both buttons, Armory Attendant's purchase sweep, R1+ Auto-Tool, and the Bank's `▲` upgrade badges now share one exact ruleset — honoring **Auto-Slots locks** (with amber lock icons on the paper doll), a toggleable **Protect Eternal / Pinnacle** safeguard, accurate single-copy ring checks, and immediate re-sweeps whenever you toggle Auto-Equip ON, change Priority, unlock a slot, or refine/infuse gear.
- **Shop Overhaul, Smart Auto-Fit UI & Animated Egg Hatching:** Reorganized Shop into **Upgrades**, **Caravan**, and **Treasury & Threads** sub-tabs with saved sorting, **Hide Maxed**, and **Hunting Wishlist** stars; renamed *Upgrade Forge* → **Forge** and *Upgrade Shop* → **Shop**; added **Smart Auto-Fit UI Scaling**; added an interactive **Egg Hatch Ceremony** modal + **Hatch All Ready**; and added **Convert Save to Turbo Mode**.
- **Crafting Upgrade Indicators, Refine All & Activity Stopped Alerts:** Smithing, Bowcraft, and Crafting now show live gear comparisons, `▲` upgrade badges on tabs & sidebar, and an **Upgrades Only** filter. Added **Refine All** alongside `+5` with live cost/rank previews, a fuller top-bar **Rebirth Altar** tooltip, and an optional **Activity Stopped** pop-up with quick jumps to missing materials or enemies.
- **Fishing Rod Parity, Gradual Unlocks, Enemy Deep-Links & Blessing Presets:** Completed the **6-tier Fishing Rod** ladder (*Silverite*, *Aetherite*, *Celestial*) across drops, chests, and Bowcraft recipes; added gradual Adventure tab & skill-gated Shop unlocks (with a Show All toggle); made enemy drop sources deep-link straight to the exact monster or boss with live `%` odds; and added **4 style-aware Blessing Presets** with Auto-Switch.

### Balance & Progression
- **Rebirth-Safe Earned Skill Milestones:** Once you unlock an All-Skills or Category Skill Milestone badge and its Prestige Frame, ascending at Rebirth preserves the badge, its perk, and the unlocked frame.
- **Shop Unlock Enforcement:** Progression-gated Shop upgrades are now enforced in both the UI and game engine so locked upgrades cannot be purchased early.

### Fixes & Polish
- **Electron Save Slot Badges:** Fixed desktop save slots to return pinned badges and full hero metadata identically to browser mode.
- **No More False KO Pop-Ups:** Completing **Boss Rush** or **Dungeon Auto-Exit** no longer triggers a false defeat pop-up.
- **Mid-Combat Blessing & Skilling Sync:** Auto-switching combat styles mid-run and starting secondary Woodcutting trees now re-apply matching Blessing Presets automatically.
- **Stats Breakdown Parity:** Added Skill Milestone badge bonuses to the **Stats & Caps** per-source modifier table so raw totals match live stats.
- **Consistent Eternal/Pinnacle Protection:** Skilling Auto-Outfit now swaps skilling sets freely while respecting your *Protect Eternal / Pinnacle* toggle on utility & fallback slots.
- **UI Polish:** Added click-outside and `Escape` dismissal to the Music Picker and Auto-Slots popovers, fixed Egg Hatch dropping Collection Milestone toasts, gated the Forge `F` hotkey behind unlock, kept the Settings Effective UI Scale label live while resizing, and cleaned up unused imports and stale shop labels.
- **Verification:** `137/137` unit & regression tests passing, `0` TypeScript errors, `0` WebGL renderer errors, clean Windows Portable `.exe` & Linux `x86_64 AppImage` builds.

---

## [2.8.1-beta] — 2026-12-30

> **12 New Egg Pets, Egg Pity, Hero Title Perks & Milestones, Level-Scaled Heisting & Acrobatics, and 1:1 Fishing/Cooking XP:** Expands the Mystery Egg roster to 18 hand-painted exclusive pets (49 total), adds Egg Pity and Hatch Speed scaling, gives every Hero Title a tactical perk plus Collection Milestones, introduces smooth level-scaled difficulty curves for Heisting and Acrobatics with two new Shop upgrades and live breakdown tooltips, and aligns Fishing XP 1:1 with Cooking.

### Highlights
- **12 New Bespoke Egg-Exclusive Pets (49 Total Pets, 18 from Eggs):** Added 4 new hand-painted hatchlings to each Mystery Egg tier — *Verdant* (**Fern Fawn**, **Acorn Golem**, **Dewdrop Frog**, **Briar Badger**), *Ember* (**Cinder Lynx**, **Magma Hermit**, **Brimstone Ram**, **Scorch Kestrel**), and *Astral* (**Lunar Moth**, **Comet Wolfpup**, **Rift Nautilus**, **Chrono Owlet**) — complete with unique passives (including new Egg Hatch Speed bonuses) and Combat Companion Skills.
- **Smart Egg Hatching & Egg Pity:** Egg hatches now favor unowned companions (`80%` bias), and after **2 consecutive duplicates** of any egg tier, your next hatch of that tier is **guaranteed NEW** — complete with a live Pity badge per tier and a Hatch Speed badge inside **Pets → Mystery Egg Incubator**.
- **Hero Title Perks & Collection Milestones:** Every one of the **32 Hero Titles** now grants a distinct tactical perk while equipped (displayed in the Titles modal and top-bar tooltip), plus **4 permanent Collection Milestones** at **5 / 12 / 20 / 28** unlocked titles.
- **New Upgrade Shop Gear — Shadowstep Gloves & Windrunner Boots:** Two new 2-rank Gold upgrades in the Upgrade Shop granting `+10%` Heist Success per rank and `+10%` Acrobatics Trap Dodge per rank to help master endgame targets and trials.
- **Live Success Chance Breakdown Tooltips:** Hover any Heisting target or Acrobatics Trial card (and active course bar) to see the exact live breakdown of base odds, tier difficulty, over-leveling, gear/set bonuses, and cap.

### Balance
- **Rarer Mystery Egg Drops (~3.5×–4×):** Tightened Mystery Egg drop rates across Skilling, Farming, Acrobatics, Combat Zones, World Bosses, Dungeon Guardians, Zone 7, and Treasure Chests so every egg feels like an exciting find.
- **Level-Scaled Heisting & Acrobatics Curves:** Success odds now scale smoothly from **95% at Lv 1 down to 60% at Lv 95 Heisting / Lv 90 Acrobatics (Safe)** (`51%` Balanced / `35%` Reckless), mitigated by over-leveling, Acrobatics stealth (`+0.15%/lv`), *Cutpurse* & *Trailstrider* skilling sets, Title perks, and the new Gloves/Boots upgrades (capped at `98%`).
- **High-Tier Heisting & Acrobatics Rewards (+20%):** Boosted XP and Gold rewards by ~`+20%` on high-tier Heisting targets (Lv 54+) and top Acrobatics trials (*Ashen Vaults*, *Dreadspire Spire*, *Eclipse Rift*).
- **1:1 Fishing & Cooking XP Parity:** Aligned all 7 Fishing tiers to match Cooking's exact post-lift XP per food tier so Fishing never lags behind Cooking.

### Fixes & Verification
- Synced Acrobatics' Heisting Stealth passive display (`+0.15%/lv`) across the Acrobatics screen, passive pill, and Skill Wiki.
- `132/132` unit & regression tests passing, `0` TypeScript errors, `0` WebGL renderer errors, clean Windows Portable `.exe` & Linux `x86_64 AppImage` builds.

---

## [2.8.0-beta] — 2026-12-30

> **The Sundered Throne, Boss Rush Gauntlet, Wanted Elites, Combat Style Perks, Tavern & Caravan, HD Arena Polish & Special Thanks:** Massive endgame, combat, and atmosphere update introducing Zone 7 (*The Sundered Throne*), back-to-back Boss Rush, affixed Elite mini-bosses, 9 stackable Combat Style Perks with custom 3D VFX, the Tavern Notice Board & Traveling Merchant Caravan, bespoke 7-zone arena weather, Boss Phase 2 shifts & callouts, 37 pets, 32 Hero Titles, and Special Thanks credits.

### Highlights
- **Boss Rush Gauntlet:** Challenge **Standard Rush** (Bosses 1–6, open pre-Rebirth) or **Full Apex Rush** (all 12 World Bosses, R1+) back-to-back on a single equipped food run for escalating **👑 Sovereign Seals** (up to 16 / 58 per clear), Personal Best timers, one-time Wave **3 / 6 / 9 / 12** milestone caches, and a Hardcore safety confirmation prompt.
- **Elite "Wanted" Mini-Bosses & Wanted Contract:** Mutated zone foes (`3.5%` spawn chance) roll 1–2 combat affixes (**Vampiric**, **Armored**, **Hasted**, **Voltaic**), glow with a crimson-gold aura, and drop a **guaranteed Zone Chest**, **+4–12 Bounty Marks**, bonus Gold/XP, and **2× Unique odds**. Grab the new **Wanted Contract (30m)** in the Bounty Shop to double Elite spawns!
- **Combat Style Perks (9 Stackable Mini-Talents):** Unlock 3 permanent Rebirth-safe perks per style at Lv 30 / 60 / 90 right inside the Combat bar — **Melee** (*Armor Sunder*, *Blade Momentum*, *Executioner*), **Ranged** (*Twin Volley*, *Hawkeye Focus*, *Armor-Piercing Shafts*), and **Magic** (*Frost Chill*, *Chain Arc*, *Astral Siphon*) — each with custom 3D arena VFX.
- **Zone 7 (R1+): The Sundered Throne:** Venture beyond Astral Sanctum into a volcanic-astral obsidian citadel with **7 new hand-painted monsters** (Lv 122–140, 107 total enemies), a bespoke panoramic backdrop, **7 fresh `★ Unique` relics**, the 7th Endless Dungeon (**The Sundered Spire**), and the 37th companion pet (**Obsidian Crownling**).
- **Tavern & Caravan Hub:** Visit the new **Tavern & Caravan** page for the **Tavern Notice Board** (3 Daily + 2 Weekly offline-clock bounties + Weekly Bonus Chest paying Seals, Threads & Chests) and the **Traveling Merchant** (visits every **2h 30m** for **60 min** with 5 rotating deals including discounted Refine Stones, rare seeds, missing Skilling Outfit pieces, and a **2× Gold Surplus Material Buyback**; Ironman locks gear/outfit/cache shortcuts while keeping buybacks & non-gear supplies open).
- **6 New Hero Titles (32 Total) & Personal Records:** Unlock *Gauntlet Victor*, *Apex Gauntlet Lord*, *Most Wanted*, *Throne Conqueror*, *Tavern Regular*, and *Caravan Patron*, and track Boss Rush PBs, Elites Slain, Tavern Bounties & Caravan Trades under **Stats & Caps → Personal Records**.

### HD Arena Polish
- **Bespoke Zone Weather & Atmosphere:** Blinking fireflies in Whispering Woods, drifting ground-hugging mist clouds in Bone Crypts, rising cinders in Ashen Citadel, wind-swept snow flurries in Dreadspire Ridge, swirling wisps in Shattered Void, twinkling cosmic dust in Astral Sanctum, and eclipse ash/sparks in The Sundered Throne — plus orbiting golden aura motes on **✦ Emberborn** foes and an **Arena Weather** toggle in Settings.
- **Boss Phase 2 Shift & Callout:** Smooth crimson-amber arena lighting, fog, and particle shift, a subtle pulsing crimson vignette, a procedural Phase 2 audio sting, and a clean click-through **Phase II · Enraged** banner displaying the boss's Phase 2 title in both 3D and Classic 2D modes.

### Credits & Improvements
- **Credits & Special Thanks (`?`):** Renamed *About & Hotkeys* to **Credits & Hotkeys**, added *Created by typicalfix*, and added a **Special Thanks** section honoring **Mayanethics** and **Vamury** for beta testing, balance, and feedback.
- **Verification:** `131/131` unit & regression tests passing, `0` TypeScript errors, `0` WebGL renderer errors, clean Windows Portable `.exe` & Linux `x86_64 AppImage` builds.

---

## [2.7.3-beta] — 2026-12-29

> **Mystery Pet Eggs, 3-Slot Incubator, Pet Awakening, Cleaner Pre-Rebirth Quests & Normal Discord Alerts:** Introduces **Verdant**, **Ember**, and **Astral** Mystery Pet Eggs with a real-time & offline Incubator, **6 new Egg-Exclusive Hatchling pets** (36 total), permanent **Pet Awakening** (Bond Lv 5+), **2 new Hero Titles** (26 total), hides Rebirth-locked Quests & Challenges until eligible, and unsilences Discord release notifications.

### Highlights
- **Mystery Pet Eggs & 3-Slot Incubator:** Find **Verdant** (Skilling, Farming & Acrobatics), **Ember** (Combat Zones), and **Astral** (World Bosses & Dungeon Guardians) Mystery Eggs — plus bonus chances from all 4 chest tiers. Hatch them in real time or offline inside **Pets → Mystery Egg Incubator** (1st chamber free, 2nd via *Incubator Chamber II* in Upgrade Shop, 3rd unlocked free at Rebirth 2), speed hatches by **-35%** using Ember Dust (*Warm*), and see ready-to-hatch alerts on the Pets sidebar badge and Welcome Back report.
- **6 New Egg-Exclusive Hatchling Pets (36 Total Pets):** Discover **Bramble Sprite**, **Brook Otter**, **Ash Hound**, **Pyre Beetle**, **Starlight Fox**, and **Nebula Wyrm** — each with unique passives and Combat Companion Skills. Duplicate hatches refund Ember Dust (`300 / 900 / 2,400`) plus **+200 Pet Bond XP**.
- **Pet Awakening (Soulbound Mastery):** Permanently awaken any owned pet once it reaches **Bond Lv 5+** (using Ember Dust, Void Crystals, and Sovereign Seals for Boss/Astral pets) for **+25% passive bonuses**, **+30% Companion Skill power**, **-15% Companion Skill cooldown**, **40% inactive collection aura** (up from 30%), and a golden `✦ Awakened` aura in the Pets view and Combat HUD. Incubator chambers, hatched counts, and awakened pets all carry over across Rebirth.
- **2 New Hero Titles (26 Total):** Unlock **Egg Whisperer** (hatch 5 Mystery Eggs) and **Soulbound Sovereign** (awaken 3 pets).

### Fixes & Improvements
- **Cleaner Pre-Rebirth Quests & Challenges:** Quests and Challenges locked behind Rebirth (along with the *Ascended (R1+)* filter pill) stay hidden until you reach the required Rebirth tier, keeping progress counters and sidebar claim badges accurate for your current stage.
- **Normal Discord Release Notifications:** Unsilenced automatic GitHub-to-Discord release announcements so updates notify normally again (while keeping `@everyone`/`@here` mentions disabled).
- **Verification:** `129/129` unit & regression tests passing, `0` TypeScript errors, clean Windows Portable `.exe` & Linux `x86_64 AppImage` builds.

---

## [2.7.2-beta] — 2026-12-29

> **Game Modes, Hero Titles, Personal Records, Pet Overhaul & Streamlined Creator:** Adds 4 new-save game modes, 24 cosmetic Hero Titles with a top-bar title banner, Personal Records & Fastest Boss Kills, a cleaner 2-step Character Creator with smart cancel, differentiated Pet Companion Skills, a fix for the unobtainable Farming pet, and automatic silent Discord patch notes.

### Highlights
- **New-Save Game Modes:** Choose **Standard**, **Hardcore** (falling in combat converts cleanly to a *Fallen Hardcore* Standard save with all progress kept), **Ironman** (self-found — Royal Treasury, Bounty Gear & Thread Exchange locked while QoL & Bank Slots stay open), or **Turbo** (2× XP, 1.5× speed, +50% drop & pet chance). Mode badges appear on Save Slots, Header, Overview, and Records.
- **24 Hero Titles & Top-Bar Banner:** Earn purely cosmetic prestige titles across Combat, Skilling, Rebirths, Collection/Pets, Wealth, and Game Modes. The new top-bar **Titles** banner switches to your equipped `«Title»` in its prestige color, glows **NEW** on fresh unlocks, fires one-time unlock toasts, and opens a searchable picker modal with **`T`**.
- **Personal Records (`K`):** Track Biggest Hit (+ target), Highest Est. DPS, Longest Kill Streak, Best Dungeon Floor, Best Single Gold Drop, Rarest Drop Found, Total Playtime, Total Deaths, and Fastest World Boss Kills inside **Stats & Caps → Personal Records**.
- **Streamlined 2-Step Character Creator:** Clean Step 1 (Name, Game Mode & Quick Presets with immediate *Enter Thornkeep*) and optional Step 2 (Fine-Tune Look), decluttered preview, **Quick Start (Random)**, **Switch Save**, and **Cancel / `Esc`** (returns to your previous save or a clean welcome screen instead of trapping you). Reopening the game now returns to your last active save slot.
- **Differentiated Pet Companion Skills:** **Strike** deals direct damage (reduced by enemy DR), **Hex** deals armor-piercing damage (ignores enemy DR), **Mend** heals HP directly, and **Aegis** heals HP plus reduces the enemy's next hit by 20%. Added a Companion Skill legend, live scaled numbers (scaling with Combat Level, Rebirths & Pet Bond), and Combat HUD tooltips.

### Balance
- **Farming Pet (`Frost Owl`) Fixed:** Fixed a bug where harvesting plots never rolled for Frost Owl. It now rolls on every online and offline harvest, scaling smoothly by crop grow time (`1.2%` on fast 45s crops up to `6.0%` on 10m+ spirit trees).
- **Pet Rates & Soft Bad-Luck Protection:** Buffed Skilling & Zone pet base rates by **+25%**. Tightened Boss Pets to feel more prestigious (`1.0%–2.5%`, Mini Phoenix `1.5%`, Pinnacle `1.0%`). Added soft bad-luck protection that ramps up after 50% of expected dry attempts (capped at **2.5×** for Boss Pets and **3.5×** for non-boss pets), with live odds & dry counts on `Pets` and World Boss cards.

### Fixes & Improvements
- **Cleaner Sidebar & Hotkeys:** Removed the redundant left-side **Adventure Log** link (the right-hand Live Adventure Feed dock and its **Full** history button remain), cleaned legacy pinned log links, and updated the Stats & Caps hotkey tooltip to **`K`**.
- **Silent Discord Release Notes:** Added automatic GitHub-to-Discord release note syncing with clean bullet formatting and silent delivery (no ping notifications).
- **Verification:** `128/128` unit & regression tests passing, `0` TypeScript errors, clean Windows Portable `.exe` & Linux `x86_64 AppImage` builds.

---

## [2.7.1-beta] — 2026-12-29

> **Fun & Pacing Tune-Up — Punchier Early/Mid Drops, Rewarding Artisan Masterwork & 4h Bonfires:** Brings back the exciting early/mid-game loot momentum of `v2.3` while keeping endgame/Pinnacle/Eternal rarities tight and preserving every anti-exploit safeguard.

### Changed — Punchier Early/Mid Chests, `★ Uniques` & `✨ Emberforged`
- **Early/Mid Non-Boss Chests Lifted:** `chest_wood` (`0.90×`, `4.5%–11%` base), `chest_crypt` (`0.90×`, `5.5%–12%` base), and `chest_ashen` (`0.78×`, `4.5%–11%` base); `chest_void` stays tight at `0.55×`. Chest Drop Rate scaling raised `25% → 35%` and non-boss chest cap raised `12% → 16%`.
- **Chest Lucky Drop Triggers:** Lifted `chest_wood` (`1.15%`), `chest_crypt` (`1.25%`), and `chest_ashen` (`1.35%`); `chest_void` stays at `1.25%` (all strictly `<= 1.45%` cap).
- **Tiered `★ Unique` Drop Rates & Caps:** Early zones (Whispering Woods & Sunken Bone Crypts) lifted to `1.2%–2.2%` base (`3.2%` cap), mid zones (Ashen Citadel & Dreadspire Ridge) to `0.75%–1.5%` base (`2.2%` cap on Ridge), and endgame (Shattered Void, Astral Sanctum & bosses) kept tight at `0.35%–0.85%` base (`1.25%` cap). **❖ Pinnacle** Ultra-Uniques remain untouched (`0.45%–0.55%`, `<1%`).
- **Higher `✨ Emberforged` Odds (Tight `∞ Eternal`):** Raised Emberforged base odds to **`2.2%`** monsters (from `1.2%`), **`3.2%`** bosses (from `2.0%`), **`4.0%`** chests (from `2.5%`), and **`2.2%`** crafting (from `1.2%`) with an **`18%`** cap (from `14%`), and sped up *Emberforged Catalyst* pity (`140/100/70 → 90/65/45` rolls). Tuned `∞ Eternal` ratio (`0.055× → 0.042×`) so Eternal artifacts remain ultra-rare.

### Changed — Rewarding Artisan Leveling & Masterwork (Zero Infinite Loops)
- **Artisan XP Uplift:** **`+15%` XP** (Lv 1–39) and **`+30%` XP** (Lv 40+) across Smithing, Crafting, Bowcraft, Cooking, Alchemy, and Bonfires.
- **Innate Masterwork & Higher Caps:** Every Artisan skill now starts with **`8%` innate Masterwork chance** from Lv 1; **`MASTERWORK_CAP`** raised `50% → 60%`; non-gear **`ARTISAN_DOUBLING_CAP`** raised `35% → 45%` (crafted gear remains `0%` doubling, `100%` input cost, and `0` raw materials returned from Salvaging).
- **Stronger Masterwork Procs:** Upgraded from `+30% XP / 2× Frenzy / +25% Bonfire time` to **`+50% XP / 2.5× Frenzy charge / +35% Bonfire time`**, with improved pre-refined gear roll weights (`25% +3 / 40% +2 / 35% +1`).

### Restored — 4-Hour Bonfire Stack Cap
- **Bonfires Back to `4h`:** Raised `BONFIRE_MAX_DURATION_MS` from `2h → 4h` (retaining proportional tier-upgrade scaling and blocking weak logs from extending stronger Bonfires).
- **Full Copy & Test Sync:** Synced every affected tooltip, drop table readout, `CollectionLogView`, `StatsView`, `SkillWikiModal`, and `skillWikiData.ts` entry; updated and verified all `122/122` unit & regression tests.

---

## [2.7.0-beta] — 2026-12-29

> **Salvaging Skill #22, Masterwork Overhaul, Buffed Chests, 5 Save Slots, Rich Wikis, Audio Expansion & Full Audit/Balance Pass:** Introduces **Salvaging** as skill #22 with Disassembly Queue & Ember Workbench, replaces Preservation with **Masterwork**, cuts chest drop frequency while buffing all 4 chest tiers, expands to **5 Save Slots**, adds **6 procedural music tracks**, **5 notification sound packs**, and **22 full Skill Wiki guides**, defaults High-Readability UI to ON, fixes all Wave 1–2 security/exploit/offline-parity bugs, rebalances the **Combat Triangle** to `5.3%–18.5%` DPS parity, and shrinks the main bundle from `953.5 KB` → `362.9 kB`.

### Added — Salvaging Skill #22, Universal Ember Dust & 5 Save Slots
- **Dedicated Salvaging Skill (`SalvagingView`):** Train **Salvaging** to Lv 100 via the **Disassembly Queue** (`100%` XP, online & offline), **Auto-Disassemble Spare Gear**, or the **Ember Workbench** (Refine Stones, Void Crystals, Masterwork & utility potions, Artisan Threads). Instant salvage still works (`40%` XP). Zero raw crafting materials or ores are ever returned.
- **Universal Ember Dust:** Consolidates the legacy 4-tier Essence system (`ess_scrap`, `ess_ember`, `ess_aether`, `ess_void`) into universal **Ember Dust** (`ess_ember_dust`) with automatic save migration across Bank, Inventory, and Loot Box.
- **5 Save Slots & Slot Cloning:** Expanded from 3 to **5** save slots with slot duplication, strict integer slot validation, and rolling `.bak`/`.bak2`/`.bak3` recovery.
- **Rich Skill Wikis (`skillWikiData.ts`):** Complete structured guides for all **22** skills with recommended Shop upgrades, potions, mechanics breakdowns, and live action/recipe tables.
- **Audio & Readability Upgrades:** Added **6 procedural music tracks** (with `auto_cycle`, `auto_zone`, and `pinned` playback modes plus smooth fade-out), **5 selectable notification sound packs**, **High-Readability UI** defaulting to ON (preserving explicit `false` in saves), and **`Dev Thornkeep.bat`** for quick local dev startup. Removed Buy Me a Coffee & Supporters UI.

### Changed — Chest Overhaul & Masterwork (Preservation Removed)
- **Preservation → Masterwork:** Completely removed the Preservation mechanic (eliminating infinite material loops) and replaced it with **Masterwork** (100% input cost, no gear doubling, pre-refined crafted gear, **`+1` bonus bottle** on Alchemy/Workbench brews, `+30%` XP, and `2×` Frenzy). Legacy Preservation potions/upgrades migrate seamlessly to Masterwork modifiers.
- **Rarer, More Rewarding Chests:** Dampened chest drop-rate scaling (capped at `12%` non-boss), removed nested chests, and buffed all 4 chest tiers (`+1` roll, `+40%` gold, guaranteed high-value slot per chest, and `2.5%` Emberforged base odds).

### Fixed — Security, Exploits & Offline Parity (Audit Waves 1–2)
- **Exploit & Economy Fixes:** Fixed **2× chest gold duplication** on auto-sell/auto-salvage; blocked single-copy ring cloning into both `ring` & `ring2` and unequipped `ring2` cleanly when salvaging/infusing down to 1 copy; blocked weak Bonfire logs from extending stronger Bonfires; blocked `0`-drain Skilling Hymns from awarding Combat Blessings XP; enforced progress validation on `claimQuest` and blocked Shiny/Eternal IDs in `claimSkillingPieceWithThreads`; guarded Frenzy grants during **Ascetic Rush**; scaled **Treasury Frenzy Spark** cost per buy.
- **Rebirth, Protections & Loot Caps:** Capped Rebirth `bossPart` at `1800`; reset `lastSaleUndo`, `activePrayers`, `activeBlessing`, `agilityCourse`, planted plots, `treasuryFrenzyBuysThisRebirth`, and 6 one-time Bounty Shop gear flags on Rebirth while restoring full headstart HP/Prayer. Excluded Pinnacle, Unique, ultra-rare (`<= 2.5%`), and non-boss chests from Emberborn/Awakened/`echo_boss_breaker` bonus rolls. Protected Skilling Gear, Lucky Relics, and Bounty Shop gear from auto-disassemble/bulk salvage.
- **Data, Combat & Offline Parity:** Fixed missing `item_orb` sprites, `q_alch_70` phantom `pot_combat_2` reward, `toggleSecondaryTree` leaving `activeCombat` open, active-charge potion re-equip/depletion across all 5 sets, Dungeon floor resets & world-tier HP scaling, thorns 0-HP revive order, and Mining respawn carry-over. Rewrote offline simulation with shared timer decay (Frenzy/Bonfire/Blessing/Phoenix Ward), `<= 15s` sub-steps + dirty-flag modifier caching, multi-harvest 24h auto-farming, and non-halting Heisting KO.
- **UI, Audio, WebGL & Electron Hardening:** Fixed `BattleArena3D` hidden-tab pause, async `disposed` guards & full material/VFX cleanup; added smooth audio fade-out & HMR disposal; fixed `CollectionLogView` `bossKills`, `PinnedBar`, `AdventureLogView` scrolling past 400 entries, `HeaderStatusBar` Acrobatics progress, modal-guarded hotkeys, `Escape` closing, and `theme.css` scaling. Enabled Electron **`sandbox: true`**, `setWindowOpenHandler`/`will-navigate` guards, IPC save JSON/size validation, `.bak2`/`.bak3` `resolvedPath` recovery, and mandatory updater `expectedSha256`.

### Balance & Performance — Combat Triangle & Bundle Optimization (Audit Waves 3–4)
- **Combat Triangle Rebalance:** Removed Magic `magicDamagePct` double-dip (`0.45` → `0.22`), buffed Melee accuracy/speed, fixed **`pinnacle_chrono_scepter`** (`magicDamagePct: 30 → 74`), and tuned Pinnacle/Eternity/Lv 70–92 staves and Wyvernscale armor — bringing Melee/Ranged/Magic within **`5.3%–14.6%`** DPS parity at Lv 75–100 R5 (`18.5%` at Lv 40).
- **Bundle & Runtime Optimizations:** Dropped dead 66 KB `modularPortrait.ts` SVG generator from production builds, split `game-data` chunk, and lazy-loaded heavy modals/views (`index-*.js`: **`953.5 KB` → `362.9 kB`** / `102.6 kB` gzip). Added `RandomEventBanner` active-only polling, memoized `Sidebar`/`TitleBar` selectors, and `getCachedUiModifiers` in Cultivating/Agility.
- **Verification:** `122/122` unit & regression tests passing (including new 11-test Audit Wave 1–3 Regression Suite), `0` TypeScript errors, and `0` renderer errors across live Electron visual QA scenes.

---

## [2.6.0-beta] — 2026-12-29

> **Dedicated Blessings Tab, 2/3/4-Piece Set Overhaul, Artisan's Wardrobe, Full Auto-Farming & Economy/Tooltip Audit:** Splits Blessings into its own skill tab with a shared active-slot cap (`1→2→3→4`), removes `★ Unique` wildcard set bonuses in favor of balanced **2/3/4-pc** tiers across all **37** sets, adds *Artisan's Wardrobe* automatic skilling-set swapping into Loadout `#5`, upgrades *Sprinkler Rune* to a 3-rank fully automatic farming loop, closes the infinite Smithing/Salvage material loop, caps Bonfires at `2h`, and audits & syncs every mismatched tooltip to live engine math.

### Added — Blessings Tab, Artisan's Wardrobe & Auto-Farming
- **Dedicated Blessings Skill Tab (`P`) & Active Slot Cap:** New `BlessingsView` with sidebar routing and `X/Max` active badge, plus compact quick-toggle strips in Combat & Skill views. Shared simultaneous Active Blessing cap scales **`1` base → `2` (*Sanctified Altar* in Shop) → `3` (Rebirth 1) → `4` (Blessings Lv 100 / R5)** and auto-replaces the oldest active blessing on click.
- **Artisan's Wardrobe (`qol_auto_skilling_gear`):** New Upgrade Shop automation that automatically equips the active skill's matching Skilling Outfit (`Eternal > Emberforged > Normal`), Skillcape, and best utility accessories into **Loadout `#5` (Skilling)** and switches to it on skill start (`Auto-Outfit: ON/OFF` toggles in Bank `#5`, SkillView, and AgilityView + 1-click **Equip Farming Set** in Cultivating).
- **Full 3-Rank Auto-Farming Loop (*Sprinkler Rune*):** R1 Auto-Harvest & Replant (from Bank + Inventory), R2 Auto-Plant empty plots using per-type preferred seed, R3 Auto-Compost (`75g` for `+50%` yield / `+40%` XP) — online and offline. Also fixes the Cultivating Compost button overlap.
- **Random Events Visibility, Welcome Guide & Combat Persistence:** Upgraded Random Events to a pulsing top-center banner with countdown bar, TitleBar `✨ Event!` pill, and audio chime toggle; added an automatic Welcome Quick-Start Guide modal after creating a new hero; persisted last visited Combat Zone & Sub-Tab across sessions.

### Changed — 2/3/4-Piece Set Bonus Overhaul & Removal of Unique Wildcards
- **Balanced 2/3/4-pc Across All 37 Sets:** Removed `★ Unique` wildcard set compatibility across both `computeModifiers` and `computeStatBreakdown`, and redistributed all **37** sets (30 combat sets + 7 skilling outfits; 5-pc Mythic Boss sets remain 2/3/4-pc) across `2-pc (~20%) / 3-pc (~30%) / 4-pc (~50%)` with zero total power inflation. Deduplicated ring set counting by base item ID while keeping Normal, `✨ Emberforged`, and `∞ Eternal` variants compatible.
- **Live Color-Coded Set Tooltips & Set-Break Warnings:** Tooltips, Bank's Active Set Bonuses card, and Bank/Inventory inspectors display live `Set: <Name> [X/4]` with green `✓` active tiers and muted `○` inactive tiers. Loadout comparison tooltips emit amber **`⚠ Breaks <Set> X-pc bonus!`** and emerald **`✦ Activates <Set> X-pc bonus!`** lines.

### Balance — Economy Caps, Salvage Anti-Exploit, XP Pacing & Bonfires
- **Shared Economy Caps:** Lowered **Preservation cap** (`80% → 50%`), split **Doubling caps** (**`150%`** Gathering with `×3` overflow / **`50%`** Artisan), and capped the `3%` Artisan crit jackpot at **`×2`** (Gathering keeps `×3`).
- **Guaranteed Non-Exploitable Salvage:** Lowered base salvage return (`35% → 20%`, hard-capped at `30%` before variant bonuses) so crafting + salvaging is mathematically guaranteed to be a net material sink across every recipe, even with maxed buffs.
- **Artisan XP & Speed Pacing:** Trimmed **Lv 40+ Smithing (smelting/forging/tools), Crafting, and Bowcraft** recipe XP by ~25% and *Artisan's Furnace* (`qol_multi_craft`) from `+12% → +8%`/lv.
- **Bonfire 2h Stack Cap:** Lowered max Bonfire duration from `4h → 2h` (clamping legacy saves on load) and dynamically displays live bonus (including Lv 100 `+5%`) + `(+Ym/log, stacks up to 2h)` across all cards and header tooltips.

### Fixed — Full Tooltip & Formula Sync Audit
- **Shared `getEffectiveActionStats()` Helper:** Unifies action cards, Wiki (`Base → Live` XP & Time), Header progress, and engine execution on the exact `350ms` interval floor; adds live **`Eff. Cost`** / **`Avg Yield`** readouts on Artisan cards.
- **Refinement & Stat Copy Sync:** Synced Item Refinement badges, Bank comparisons, Forge sorting, Sidebar, and Guide to exact engine scaling (`+2.5%` Off, `+4%` Def/HP, `+0.12%` DR per rank; `+20/+25/+30` cap); fixed Heisting `% Success` badge to include gear/set stealth; fixed `SkillView` `Craftable Only` inventory refresh; corrected Health (`+8` Base Max HP/lv), Emberglass Loupe (`+0.4%/lv`), Chrono Surge (`+12% ASPD`), Sovereign Mantle (`21 skills`), Crafting copy (removed "runes"), Lv 100 Master Perk descriptions, and `StatsView` caps matrix.

---

## [2.5.0-beta] — 2026-12-28

> **Native Scaling, Auto-Updater, Loadout Priorities, 6-Tier Bones & Balance Pass:** Switches Electron UI scaling to crisp native `webFrame.setZoomFactor` (`85%–180%`) with High-Readability mode and zero tooltip/context-menu drift, adds opt-in in-app **Download & Auto-Update** with SHA-256 verification, introduces **per-loadout Stat Priorities** & `Auto-Slots` opt-outs, expands **Bones to 6 tiers**, adds **`+24` Quests & `+14` Challenges**, adds **Credits & Support (`?`)**, and rebalances chests, logs, Lucky Drops, and `★ Unique` drop rates.

### Added — Scaling, Auto-Updater & Support
- **Native UI Scaling (`85%–180%`) & Large / High-Readability Mode:** Uses Electron's native `webFrame.setZoomFactor` (with CSS zoom normalization fallback for browsers), expands scale presets (`90/100/115/130/150/175%`), adds the High-Readability UI toggle, and eliminates off-center drift on both `Tooltip` and `ItemContextMenu`.
- **In-App Download & Auto-Update (100% Opt-In):** Checks GitHub Releases only when clicked, streams the update with a live progress bar, verifies the asset's **SHA-256**, auto-saves progress, and safely swaps & relaunches (`PORTABLE_EXECUTABLE_FILE` on Windows, `APPIMAGE` on Linux; Downloads + reveal fallback in dev/unpacked builds).
- **Credits, Supporters & Hotkey Quick-Reference (`?`):** New modal accessible via the TitleBar `☕` button, Saves & Settings, or pressing **`?`** anywhere (with Buy Me a Coffee link, Supporters Wall, Tech Credits, and full `H/G/L/C/B/F/M/S/T/?/Esc` hotkey grid also shown in Gameplay Guide).

### Added — Progression, Loadouts & Transparency
- **Per-Loadout Stat Priorities & `Auto-Slots`:** Choose `Balanced`, `Max DPS`, `Tank & DR`, or `Loot & Gold` for combat sets `#1–#4`, and `Balanced`, `Active Skill Match`, `Max XP`, `Max Speed`, or `Double & Preserve` for `#5 Skilling` — plus per-slot checkboxes to exclude slots from *Armory Attendant*, and `▲ Skilling Gear Available` chips inside Skill views.
- **6-Tier Bone Ladder & `Offer All`:** Added **Crypt Bones** (`38 pts`), **Ashen Bones** (`60 pts`), and **Astral Relic Bones** (`220 pts`) alongside Ancient, Dragon, and Void-Touched Bones; Blessings sorts strongest-first with per-bone Pts/XP readouts and **`Offer All`** beside `Offer 1` / `Offer 10`.
- **+24 Guided Quests (`56 → 80`) & +14 Permanent Challenges (`18 → 32`):** Adds new goals across bone offerings, slot empowering, skilling outfits, and Pinnacle bosses.
- **Live Emberforged / Eternal `%` Odds & Forge Previews:** Dedicated drop-odds panel in **Stats & Caps**, live footer odds in Combat Drop Tables, chest preview odds, craft-roll `%` + pity badges on Smithing/Crafting/Fletching cards, collapsible **How Refining & Empowering Work** guide in Forge, and explicit **Current → Next (`+1`)** stat diffs matching exact engine math.
- **Shop Wishlist & Dynamic Farming Seed Sources:** Star upgrades in the Upgrade Shop to pin a live Gold progress bar, and view clickable 1-click **Seed Source** chips in Cultivating.

### Changed & Fixed — Balance, Facing & Dev Workflow
- **Auto-Heal UX & Shop Fix:** Unified explicit `Auto-Heal: ON / OFF` and `Auto-Heal: Locked (Buy in Shop →)` buttons across Acrobatics, Heisting, and Combat; fixed the `qol_auto_eat` → `qol_autoeat` Shop typo; moderately bumped Shop pricing (`~2.5×–3×` Gold, `~2×` Hunting Trophies, steeper multi-rank scaling; `Auto-Heal Mastery` T1 accessible at `2,500g`).
- **Logging & Bonfire Protection + Chest/Lucky Drop Nerf:** Removed **all `log_*` drops** from all 4 chests, cut monster `log_*` drops by **80%** (capped `8%`, max `2`), lowered chest rolls (`3/4/5/6 → 2/3/3/4`), gold, nested-chest weights, and material stacks, scaled monster chest drops `×0.70 → ×0.55`, lowered chest Emberforged base odds (`1.5% → 1.2%`), and lowered Lucky Drop trigger odds (`1.45%` hard cap), cache stacks, and Prismatic Jackpot / Eternal weights.
- **Halved Non-Pinnacle `★ Unique` Drops:** Cut every `uniq_*` base drop rate and effective cap in half (`0.4%–2.5%` → **`0.2%–1.25%`**; Pinnacle Ultra-Uniques remain `<1%` at `0.45%–0.55%`, capped at `0.95%`).
- **Enemy Facing & Dev/TitleBar Fixes:** Fixed the 4 remaining backwards enemy sprites (`mon_void_stalker`, `mon_cosmic_serpent`, `mon_banshee_cantor`, and `mon_bandit_cutthroat`) so **100/100** enemies face left in combat; tightened TitleBar spacing so the brand stays on one crisp line at `1280px`; fixed `npm run dev` on Windows/Node 22 by binding Vite explicitly to `127.0.0.1` and forwarding CLI flags to Electron.

---

## [2.4.0-beta] — 2026-12-28

> **100-Enemy Expansion & UX Mega-Overhaul:** Adds **33 new bespoke hand-painted monsters & 33 exclusive `★ Unique` relics** (reaching **100 total enemies & 100 unique drops**, all integrated into Endless Dungeons & Bounties), introduces the **Ring 2 slot** and rebirth-safe **Equipment Slot Empowering (`Lv 0 → 10`)**, ships **12 new QoL upgrades**, adds a built-in **Skill Wiki modal**, **Right-Click Item Context Menu**, **Match Helm Color**, **6-tier Combat Success badges**, **10s Undo Last Sale buyback**, and dozens of clarity & bug fixes.

### Added — 100 Enemies, Ring 2, Slot Empowering & 12 New QoL Upgrades
- **33 New Bespoke Painted Monsters & 33 Exclusive `★ Unique` Relics:** Expanded all 6 combat zones (`88` zone monsters + `12` World Bosses = **`100` total enemies**, **`100` unique drops**), wired into every matching **Endless Dungeon** and **Bounty** tier pool, with upgraded `mon_tomb_ghoul.webp` and full combat-view left-facing audit (`21` mirrored sprites via `RIGHT_FACING_ENEMY_SPRITES`).
- **Second Ring Slot (`ring2`):** Wear two rings across every loadout (auto-fills empty Ring 2, prevents equipping 1 copy in both slots, and deduplicates identical unique ring effects).
- **Equipment Slot Empowering (`Lv 0 → 10`, Rebirth-Safe):** New Forge tab empowering Weapon, Offhand, Helm, Body, Legs, Ring 1, Ring 2, Amulet, and Cape slots permanently (`+2%` base stats per rank, up to `+20%`, preserved across Rebirth).
- **12 New QoL Upgrades (`SHOP_UPGRADES`):** *Armory Attendant* (`qol_auto_equip_best`), *Auto-Dash Reflex* (`qol_auto_quick_dash`, `8s / 6s / 4s`), *Runeforged Arsenal* (`qol_slot_empower`), *Artisan's Furnace* (`qol_multi_craft`), *Verdant Harvester* (`qol_verdant_harvest`), *Alchemical Crucible* (`qol_preserve_catalyst`), *Phoenix Ward* (`qol_phoenix_ward`, revive at `40%` HP), *Alchemist's Bandolier* (`qol_auto_potion`, auto-restock + `1.25×` charges), *Sanctified Incense* (`qol_blessing_eff`), *Emberforged Catalyst* (`qol_ember_pity`, `140/100/70` pity), *Gilded Lockpick* (`qol_chest_bonus_roll`), and *Relic Seeker's Lens* (`qol_unique_compass`, strictly capped at `2.5%` / `0.95%`).

### Added — UI & UX Overhaul
- **Right-Click Item Context Menu & Colored Stat Comparisons:** Full portal menu inside **Inventory**, **Bank**, and the **Loadout Slot Picker** (Equip / Ring 1 & 2, Open Chest 1/All, Deposit/Withdraw, Lock/Unlock, Salvage, Sell, Auto-Rule override), green/red stat delta tooltips, chest drop previews, `Alt+Click` quick lock/unlock, distinct red requirement-lock vs gold protection-lock indicators, **material chips** (`ORE`, `BAR`, `LOG`, `FISH`, `HERB`, `GEM`, `BONE`, `BOX`, `FOOD`, `POT`), and stronger rarity corner pips.
- **Built-In Skill Wiki Modal (`Wiki`):** Available on every skill page with full actions/recipes table, tools ladder, skilling outfit pieces, matching companions, and vows — alongside bold **`Lv X / 100`** headers, clickable **Tool Swap** popovers with `▲` upgrade indicators, and **`Owned: X`** badges on every recipe card.
- **Hero Studio Polish:** Numbered 4-step studio tabs (`1. Quick Presets` · `2. Head & Helm` · `3. Armor & Color` · `4. Backdrop & Upload`) and **`Match Helm Color: ON/OFF`** toggle (default `ON`) so helmets, hoods, and hats tint cleanly with armor.
- **Combat Clarity:** 6-tier **`estimateCombatSuccess`** badges (`Impossible` → `Guaranteed`), 1-click **`All 3`** melee XP split button, live **Potion Duration `~Xm Ys`** + `<10` low-stock warning, **Bounty Target `★ Unique Found / Not Found`** tracker, and **Blessings** `pts/sec` drain + remaining duration + **`Offer Best Bones`**.
- **Loadouts, Undo Buyback & Navigation:** Emerald **`▲ N`** upgrade badges on Loadout tabs & slots + 1-click **`Equip Best`**, **10s Undo Last Sale (Buyback)** bar, Shop category filters with **`OWNED` / `ACTIVE`** status pills & `Current → Next` readouts, Farming empty-plot alerts & clear Compost button label, Sidebar **`N empty`** badge + right-click Pin/Unpin, persistent Overview Onboarding Guide toggle (with Settings checkbox), Quick Dash callout + `Auto-Dash` toggle, Pets mechanics explainer card, and Quests completion-`%` sorting + **`Go To →`** buttons.

### Changed & Fixed — Balance & Bugs
- **Emberforged Rarity & Food Drop Balance:** Kept **Emberforged** naming with lowered base drop/craft odds (balanced by *Emberforged Catalyst* pity); reduced non-Fishing/Cooking food drops by **80%** across combat and chests.
- **Chest & Feed Fixes:** Fixed Bank vs Inventory chest opening (`source` isolation so Bank chests never drain Inventory first), routed Sovereign Vault Void Caches through Auto-Open, swept already-owned chests when enabling Auto-Open, unified Golden Frenzy values via `FRENZY_BONUSES` / `formatFrenzySummary()`, fixed Adventure Feed auto-scroll (watches latest entry ID + `↓ Latest` jump pill), auto-enabled highest unlocked `qol_auto_loot` destination on purchase, auto-renamed default single-tag Bank tabs to the tag's label, and added dedicated cyan `tone: 'lucky'` highlighting in Adventure Feed.

---

## [2.3.0-beta] — 2026-12-28

> **Visual Overhaul & Workflow Update:** Introduces the hand-painted **Hero Portrait & Fighter Studio** (`12` relaxed standing bodies × `16` modular heads/helms, `18` presets, Auto-Outfit by gear style & custom offline upload), replaces all combat stages with **6 high-resolution (`1344×756`) seamless panoramic zone backdrops** with a translucent radial ground glaze, fixes **head-to-collar alignment, 19 right-facing enemy sprites, and bow orientation**, and adds streamlined local **dev, visual QA, sprite audit, and release workflows**.

### Added — Hero Portrait & Fighter Studio
- **Monster-Style Modular Painted Hero Composer:** Combine **12 relaxed standing painted bodies** (arms at sides, no boxing poses) with **16 modular heads & helms**, armor tints, and themed backdrops — matching the exact hand-painted style of Thornkeep's monsters.
- **18 Curated Presets & Dual Live Previews:** Choose from 10 warrior and 8 artisan/folk presets with side-by-side **Portrait Bust** and **Combat Fighter** live previews.
- **Auto-Outfit by Gear Style (`Off / Fighter Only / Both`):** Automatically swaps your hero's armor silhouette to match equipped Melee, Ranged, or Magic gear.
- **Offline Custom Portrait Upload & Cropper:** Import and crop any local image completely offline; safely falls back to painted defaults if empty or invalid.

### Added — 6 High-Resolution Seamless Panoramic Zone Backdrops
- **4× Resolution Upgrade & 2 New Dedicated Stages:** Replaced all 4 legacy `672×378` backdrops (`zone_woods`, `zone_crypts`, `zone_citadel`, `zone_void`) and added dedicated panoramic art for **Dreadspire Ridge** (`zone_drake_ridge`) and **Astral Sanctum** (`zone_sanctum`) at crisp `1344×756` WebP.

### Changed — Seamless Arena Ground & Rendering Quality
- **Translucent Radial Ground Glaze:** Replaced the opaque dark floor slab in `BattleArena3D` with a soft translucent radial glaze centered on the camera ray (`y = 0.72`, cover overscan) with mipmaps and anisotropic filtering so fighters stand naturally on the painted terrain at both `16:9` and ultrawide resolutions.

### Fixed — Combat Visuals & Alignment
- **Calibrated Head-to-Collar Alignment:** Tuned collar anchors across all 12 bodies and offsets across all 16 heads/helms with a subtle bottom-edge neck fade and tightened collar drop shadow in `heroCompositor.ts`.
- **Mirrored Right-Facing Enemies & Bosses (19 Sprites):** Added lossless runtime horizontal mirroring via `RIGHT_FACING_ENEMY_SPRITES` across both 3D WebGL and Classic 2D combat so every monster and boss stands on the right facing **left** toward the hero.
- **Weapon Transparency & Bow Orientation:** Cleaned `item_bow.webp` and `item_staff.webp` transparency and rotated bows to curve right toward enemies with draw/release recoil across 3D and 2D arenas.
- **Legacy 3D Save Migration:** Reverted experimental 3D primitive/chibi models in favor of crisp HD-2.5D solid painted heroes; legacy `'model3d'` saves migrate cleanly to `'fighter'`.

### Added — Developer Tooling & QA Workflows
- **Project Rules & Release Runbook:** Added `AGENTS.md` and `.agents/skills/release-thornkeep/SKILL.md`.
- **One-Command Tooling:** Added `npm run dev` (hot-reload Electron), `npm run verify:visual` (offscreen WebGL QA with real `preload.js` + `webSecurity: true`), `npm run audit:sprites` (labeled contact sheets), and `npm run release:prep` (version bump, validation, packaging & SHA-256 summary).

---

## [2.2.0-beta] — 2026-12-27

> **Polish, Balance & Architecture Update:** Rolls up **all 6 balance upgrades** (Pet 30% Collection Aura, per-weapon relative Attack Speed floor, multiplicative Golden Frenzy speed + Triple Loot overflow, World Tier IV–V tuning + Sovereign Bulwark Boss HP, Overforge Gold scaling + **Royal Treasury Gold Sink**, and 12 dungeon monsters + 3 Pinnacle Boss Pets) alongside the **Character Stats & Caps Breakdown**, **Active Boss Guard/Counterplay**, **Estimated Kill Time (`TTK`) & Player DPS**, **1-Click Collect All Ready**, **Richer Offline Report**, **Rolling 3-Backup Save Rotation**, **Opt-In Update Checker**, **Mute When Minimized**, **`❖ Pinnacle` Drop Fanfare**, **GitHub Actions CI**, **`autoEquipBestTools` log fix**, and **targeted `useShallow` selectors + lazy `CombatView` code-splitting**.

### Added — UX, Build-Crafting & Endgame Polish
- **Character Stats & Caps Breakdown (`Stats & Caps`, hotkey `T`):** Dedicated page showing live DPS, weapon tempo & relative floor, Diminishing-Returns & Caps progress matrix, Active vs `30%` Aura pet counts, and a full **Per-Source Modifier Table** (`Equipment & Forge`, `Set Bonuses`, `Pets & Bond`, `Great Houses`, `Rebirth & Talents`, `Echoes & Trials`, `Bounty/QoL/Hunting/Challenges`, `Blessings/Bonfire/Event/Agility`).
- **Active Boss Counterplay (`🛡 Guard / Counter!`, 100% AFK-Safe):** Optional active button during World Boss / special telegraphs — halves the next enemy Special Attack damage, grants `+25` Battle Surge, and cuts Special cooldown by `2.5s` (8s cooldown).
- **Estimated Kill Time (`TTK`) & Player DPS:** Displayed live in the Combat Session bar (`DPS · ~Xs/kill`) and as compact `~Xs` badges on Zone Monster and World Boss cards.
- **1-Click `Collect All Ready` on Overview:** Harvests ready Farming plots and claims completed Instant Contracts, Quests, and Challenges in a single click.
- **Endless Dungeon → Sovereign Seal Tie-In:** Major Dungeon milestone floors now award bonus **👑 Sovereign Seals** (`F30`: +1, `F50`: +2, `F100+` every 50 floors: +4).
- **Richer Offline "Welcome Back" Report:** Now surfaces **👑 Sovereign Seals gained**, **Auto-Sold** count/gold, **Auto-Salvaged** count, and a highlighted **Rare Highlights** (`❖ / ∞ / ★ / ✨`) strip.
- **Royal Treasury (Endgame Gold Sink) in Upgrade Shop:** Bulk Refinement Stone Crates (`75k`), Void Crystal Vaults (`180k`), Void Sovereign Caches (`450k`), instant Gilded Frenzy Spark (`120k`), and scaling R1+ Imperial Shard Tributes (`+5` Shards, cost scales `×2.2`, resets on Rebirth).
- **3 Pinnacle Sovereign Pets (29 Total Pets):** Added **Caldera Wyrmling** (*Malakor*), **Veilshade Moth** (*Nyxara*), and **Chrono Seraph** (*Aurelion*) with utility/boss-focused passives (all 12 World Bosses now have dedicated pets).
- **12 New Zone Monsters Added to Endless Dungeons:** All 6 Endless Dungeons now cycle through every monster in their matching combat zone.

### Changed — Deep Balance Tuning
- **Active vs Collection Pet Split & Naked DR/LS Trim:** Active companion pet(s) grant **100%** of their passives; inactive owned pets grant a **30% Collection Aura**. Trimmed Boss Pet Lifesteal (`2.5%–4%`) & DR (`2%–3.5%`), Great House R20 DR (`10% → 3%`), and oversized Challenge DR/LS/DMG rewards.
- **Per-Weapon Relative Attack Speed Floor & Soft-Cap:** Replaced flat `1.10s` floor with `Math.max(950, weaponIntervalMs * 0.48)` and a sqrt soft-cap on Attack Speed above `+80%` so fast weapons stay faster than slow 2H weapons.
- **World Tier IV–V Tuning & Sovereign Bulwark HP:** Trimmed WT IV/V hit multipliers (`1.60 → 1.45` and `1.85 → 1.60`) and wired the `+4% Max HP vs World Bosses / rank` effect on `sov_boss_resilience`.
- **Multiplicative Golden Frenzy Speed & Triple Loot Overflow:** Regular interval reduction caps at `65%`, then **Golden Frenzy applies `0.5×` (2× speed) multiplicatively** down to `350ms`. `doublingChance` now scales to **`200%`**, rolling **Triple Loot (`3×`)** on overflow above `100%` (including Hunting Trophies).
- **Overforge Gold Scaling:** Shared `getRefinementCost()` scales `+21..+30` Gold costs (`25,000g × step²`) and syncs Forge UI (also corrected Forge display to `+2.5% Off / +4% Def & HP`).

### Added — Desktop, Audio, Performance & CI
- **Rolling 3-Backup Save Rotation:** Electron now rotates `.bak`, `.bak2`, and `.bak3` snapshots on every save and recovers automatically from the newest valid backup.
- **Opt-In "Check for Updates" Button:** Zero automatic network requests — clicking in Settings checks GitHub Releases for a newer version and offers a link to open it.
- **Audio Polish:** Added **Mute Audio When Minimized / Hidden** toggle and a distinct celestial shimmer fanfare for **`❖ Pinnacle`** drops.
- **Performance & Bug Fixes:** Fixed `autoEquipBestTools` Adventure Feed flush order bug; extracted modular `src/engine/storeHelpers.ts`; converted all 15 view components to targeted `useShallow` Zustand selectors; lazy-loaded `CombatView` (`60.6 kB` chunk) and `StatsView` (`10.4 kB` chunk); added `.github/workflows/ci.yml` (`typecheck` + `vitest` + `build`).

---

## [2.1.0-beta] — 2026-12-27

> **Major Expansion & Firm Rebalance:** Adds **12 new zone monsters** (55 total), **3 Pinnacle World Bosses** (12 total), **6 Rebirth-safe `❖ Pinnacle` Ultra-Uniques (`<1%` drop)**, **`👑 Sovereign Seals` & the Sovereign Vault**, **World Tiers I–V**, **Selective Per-Category Auto-Loot Routing**, and a firm **DR/Lifesteal/Diminishing-Returns rebalance** with transparent tooltips and live combat sustain telemetry. Existing saves migrate seamlessly.

### Added — Monsters, Pinnacle Bosses, Sovereign Vault & World Tiers
- **SemVer Beta Versioning Scheme:** Adopted `v2.1.0-beta` for major expansions and `v2.1.1-beta`, `v2.1.2-beta` for smaller patches so version numbers scale cleanly.
- **+12 New Zone Monsters (+2 per zone → 55 total) & 3 Pinnacle World Bosses (12 total):**
  - 15 bespoke painted WebP sprites installed (`0.48 MB` total): *Alpha Stag*, *Mire Hag*, *Bone Colossus*, *Banshee Cantor*, *Pyre Executioner*, *Cinder Archer*, *Glacier Drake*, *Dread Valkyr*, *Void Reaver*, *Nebula Watcher*, *Solar Paladin*, *Aether Phoenix*, plus Pinnacle bosses **Malakor, Ashen Worldeater** (R2+), **Nyxara, Sovereign of the Veil** (R3+), and **Aurelion, Eternal Chronomancer** (R4+).
- **6 `❖ Pinnacle` Ultra-Unique Relics (`<1%` Drop, Rebirth-Safe) + 12 Zone Uniques (67 total):**
  - Sub-1% drops (`0.45%–0.55%` base, strictly capped at `0.95%` even with max World Tier & Attunement).
  - Auto-locked on drop, excluded from `canBeShiny`, hard-blocked from auto-sell & auto-salvage, and **permanently carry over Rebirth along with their Forge refinement rank**.
  - Signature Pinnacle effects including **Worldeater Rend**, **Molten Aegis** (+4% Boss DR & 5% Phase 2 heal), **Veil Piercer** (18% ranged 45% echo arrow), **Frost Sunder**, **Briar Thorns**, and **Aeon Sovereign** (+1 bonus Sovereign Seal on Boss Contract).
- **Boss Contract Currency (`👑 Sovereign Seals`) & Sovereign Vault:**
  - Boss Contracts now award Rebirth-safe **👑 Sovereign Seals** instead of Bounty Marks (and jump directly into the boss fight).
  - Dedicated 9-item **Sovereign Vault** inside *Combat → Bounties*: **Pinnacle Attunement Seal** (focus one boss for +35% relative `<1%` Pinnacle luck), **Sovereign Bulwark Sigil**, **Regicide Targeting Crest**, **Overforge Protection Tome**, **Imperial Seal Writ**, **Awakened Boss Keystones** (1.5× HP, 1.2× Hit, +1 extra roll & +1 Seal), **Emberborn Lure Horns**, **Pet Bond Elixirs**, and **Sovereign Reliquary Packs**.
- **Opt-In World Tiers I–V:**
  - *Standard* (R0), *Emberforged* (R1), *Ashen* (R2), *Abyssal* (R3), and *Sovereign* (R5) scale enemy HP (`1.0× → 4.2×`), Hit (`1.0× → 1.85×`), DR (`+0 → +12`), Gold/XP rewards (`1.0× → 2.35×`), Void Crystals (`+0% → +110%`), bonus Sovereign Seals (`+0 → +5`), and Pinnacle luck (`1.0× → 1.7×`, still strictly `<1%`).

### Changed — Firm Combat, Lifesteal & Late-Rebirth Rebalance
- **Damage Reduction Cap:** Hard-capped at **`70%`** (was `85%`; up to `74%` vs World Bosses with Sovereign Bulwark / Molten Aegis). Per-refine DR lowered `+0.2% → +0.12%`.
- **Lifesteal Cap:** Hard-capped at **`12%`** (was `40%`) with a per-hit leech cap of **`4%` of Max HP** (**`2%`** vs World Bosses).
- **Pacing & Multiplier Compression:** Minimum attack interval raised `0.90s → 1.10s`; tightened `computePlayerMaxHit`; compressed **Battle Overdrive** (`+22% ASPD / +18% DMG / +10% Crit / +3% LS`), **Rebirth flat bonuses** (`+18% XP / +15% Gold / +10% Drop / +4% DMG / +5% Double`), and R1–R20 milestones.
- **Universal Diminishing Returns:** Smooth square-root soft-caps on stacked **Damage** (`>60%`), **Global XP** (`>150%`), **Gold** (`>150%`), and **Drop Rate** (`>100%`) so every upgrade helps without runaway late-Rebirth inflation.

### Added — Transparency & Quality of Life
- **Transparent Diminishing-Returns Tooltips:** Hover `Max`/`DR` in Combat HUD or `DR`/`Gold` in the top Status Bar to see exact `Raw Stacked % → Effective Multiplier/Cap`.
- **Live Combat Sustain Readout:** Real-time `In DPS · Leech HP/s · Food/min` shown in the Combat Session Tracker.
- **Selective Per-Category Auto-Loot Routing (`Route Rules`):** Independently route `Materials`, `Bones`, `Food`, `Consumables`, `Chests`, `Normal Gear`, and `Rare/✨/∞/★/❖ Gear` to `Loot Box`, `→ Inv`, or `→ Bank` — with a 1-click *Mats/Food/Bones/Chests → Bank · Keep Gear in Box* preset.
- **Bank Loadout Slot Picker Polish:** Hides the exact currently equipped item; if a higher variant (`✨ Emberforged` / `∞ Eternal`) is owned, displays only that stronger variant with an `▲ Upgrade Variant` badge.
- **Quest & Codex Hide-Completed Toggles:** Persisted toggles for `Hide Claimed` (Quests), `Hide Completed` (Challenges), `Hide Found` (Uniques), and `Hide Unlocked` (Achievements).

---

## [2.0.0-beta] — 2026-12-27

> **Beta Milestone:** Major visual and combat-system update introducing the **HD-2.5D Three.js Animated Combat Arena**, **6 bespoke full-body painted combat heroes**, **max-hit combat rebalance**, **R1–R20 Rebirth Ladder**, **Boss Bounties & Bounty Gear**, **15 Combat + 6 Skilling Blessings**, **64-slot Loot Box**, and **11 themes + OLED Black**. Existing saves migrate seamlessly.

### Added — 3D Animated Combat Arena & Full-Body Painted Heroes
- **HD-2.5D Three.js Animated Combat Arena (Default, with `3D / 2D` Toggle):**
  - Full WebGL perspective battle stage with carved stone floor, glowing center rune circle, soft height-tracking contact shadows, dynamic per-zone lighting/fog palettes across all 6 combat zones, and drifting ambient embers/fireflies/wisps/snow/starlight.
  - Dynamically cover-scaled backdrops & wide floor (`1.24×` overscan) fill 100% edge-to-edge on standard, wide, and ultrawide monitors with zero dark bars.
  - Full physical choreography: Melee dashes with crescent slash arcs & double-slashes on Sunder Cleave; Ranged steps back & fires arrow bolts (3-arrow fan on Eclipse Volley); Magic hovers over a spinning floor rune circle & launches arcane orbs (expanding Astral Nova shockwave); misses trigger sideways dodge hops; companion pets dart out to strike or circle the hero to heal; **✦ Emberborn** foes glow with a spinning golden halo; **Boss Phase 2** erupts in crimson enrage with shockwave & camera shake; kills burst into particles/loot motes.
  - Isolated into a lazy-loaded `three-vendor` chunk (`136 kB` gzip), pauses when hidden/minimized, disposes GPU resources cleanly, and auto-falls back to Classic 2D if WebGL fails.
  - Toggle anytime via the **`3D` / `2D`** button on the battle stage or **Saves & Desktop Settings**.
- **6 Bespoke Full-Body Painted Combat Hero Sprites:**
  - Masculine & Feminine full-body cutouts for **Melee** (*Knight / Shieldmaiden*), **Ranged** (*Ranger / Huntress*), and **Magic** (*Archmage / Sorceress*) that auto-match your active combat style and Character Creator body type (`hero_combat_*`, `0.25 MB` WebP total).
  - Active weapon icon & name shown cleanly in the 3D Hero HUD card.
  - Optional toggle in **Saves & Desktop Settings → Style-Matched Full-Body Hero in Combat** (`fighter` / `portrait`).
- **Special Boss Bounties, 3-Piece Bounty Gear & Economy Rebalance:**
  - Added `boss` **Special Boss Contract** tier (slay 2–4 World Bosses for big Marks + bonus Chest).
  - Added **`bounty_helm`**, **`bounty_helm_imbued`** (`+22% DMG/Acc, +10% Drop` vs active Bounty target), **`bounty_cloak`**, and **`bounty_signet`**.
  - Rebalanced Mark payouts (`-40%`) and Bounty Shop prices (`~2.2×`), and added `×1 / ×5 / ×10` bulk buys on repeatable shop items.
- **15 Combat + 6 Skilling Blessings:** Expanded Combat Blessings (`+5`) and added **6 Skilling Blessings** draining pts & granting Blessings XP per skill action with an inline toggle strip on every Skill view.
- **R1–R20 Rebirth Ascension Ladder & 5 Tiered Mechanics:**
  - 20 named Ascension milestones spanning R1–R20.
  - **R1:** *Artisan's Toolbelt Sigil* (Auto-Equip Best Tool, 35 Shards).
  - **R2:** Overforge `+25` max refinement (**R10:** `+30`).
  - **R3:** Dual Active Companion Pets (`secondaryPetId`).
  - **R4:** World Event Attunement (`+25%` bonus on any pinned World Event).
  - **R5:** *Emberforged Infusion* & Rebirth Headstart (`Lv 10 → 30` scaling through R20).
  - **R12:** `4.5%` `∞ Eternal` cap · **R15:** 5th Echo Slot · **R20:** `2×` Rebirth Shards.
- **11 UI Themes + OLED True Black Mode (`#000`):** Added 5 new themes + an `OLED` toggle button in the top title bar and Settings.
- **Quality of Life & UI Polish:**
  - **64-Slot Monster Loot Box** (doubled from 32).
  - **Top-Center Click-Through Coalesced Toasts** (`pointer-events: none`, duplicate `×N` badges) so notifications never block buttons.
  - **Drag-Resizable & Filtered Adventure Feed** (`110px–560px`, persisted category toggles: `Combat`, `Drops`, `Skill`, `Events`).
  - **Forge Sort & Variant Filters:** Sort by default/rarity/level/power/name and filter `All` / `✨ Emberforged+` / `∞ Eternal` / `Unmaxed`.
  - Renamed Dungeon `HC Repeat` → **`Auto-Retry on KO`** with clear hover tooltip.

### Changed — Combat Max-Hit Rebalance & World Boss Buffs
- **No More 1-Hitting Powerful Monsters:**
  - `damageMult` scales linearly up to `+100%` (`2.0×`) then tapers smoothly with square-root diminishing returns so every upgrade still matters without runaway 6×–10× hits.
  - Split Forge refinement into **`+2.5%` Offense** / **`+4%` Defence & HP** per rank (was `+5%` all); free Rebirth refinement capped at **`+2`/R up to `+10`**.
  - Lowered Rebirth damage bonus `+20% → +8%`/Rebirth (XP, Gold, Drop Rate, Double Loot unchanged) and smoothed `critDamageMult` to `1.40×` base / `2.25×` cap.
  - Rebalanced `computePlayerMaxHit` base coefficients, Specials (Sunder Cleave `1.55×`, Eclipse Volley `0.56×3`, Astral Nova `1.65×`), and applied enemy DR to offensive pet strikes.
  - Raised combat XP per damage **`1.65 → 2.25`** to preserve leveling speed.
  - Gentle endgame zone HP bump: **Shattered Void** `+15%` HP (`+10%` gold/XP) and **Astral Sanctum** `+25%` HP (`+20%` gold/XP).
- **Progressive World Boss Buffs:** All 9 World Bosses buffed `+50% HP / +15% Hit` early (`Kaelith`: `3,600 HP`) up to `+120% HP / +30% Hit` apex (`Thalor`: `206,800 HP`), `+3..6` DR, and `+25%` Gold/XP.

---

## [1.6.0-beta] — 2026-12-27

### Added — Dedicated Tool Slots, Bespoke Helm & Portrait Art, Lucky Drop Table & Pity
- **3 Dedicated Tool Slots per Loadout + Sync Toggle:**
  - Replaced the single shared `tool` slot with **`Pickaxe`**, **`Hatchet`**, and **`Fishing Rod`** slots on every Equipment Set (`toolPickaxe`, `toolHatchet`, `toolRod`).
  - Added a **`Sync Tools: ON / OFF`** toggle in **Bank & Gear** (default ON) so upgrading a tool updates all 5 loadouts at once.
  - Added inline **Equipped Tool Pills** on **Mining**, **Logging**, and **Fishing** headers showing active speed/yield bonuses (clicking jumps to Bank).
  - Legacy saves migrate automatically from `tool` into the matching typed slot.
- **9 New Lore-Friendly Helm Sprites (All 42 Helms Reassigned):** Added painted WebP silhouettes for Open Iron Kettle Helm, Horned Crowned Warhelm, Stitched Leather Coif, Cloaked Ranger Hood, Pointed Arcanist Wizard Hat, Runed Mage Circlet/Diadem, Cutpurse Shadow Cowl, Hearthkeeper Chef Toque, and Woven Straw Sunhat (Emberforged & `∞ Eternal` variants inherit them automatically).
- **8 New Non-Combat / Artisan Hero Portraits (18 Total):** Added Master Blacksmith, Apothecary Alchemist, Guild Merchant, Hearthkeeper Chef, Royal Chronicler, Harbor Captain/Angler, Court Emissary, and Cloaked Wayfarer, plus an **`All` · `Warriors` · `Artisans & Folk`** filter bar in the Character Creator.
- **Shared Lucky Drop Table (`< 2%` Trigger) & Skilling Gear Exclusivity:**
  - Every monster kill (**`1.2%`–`1.95%`** hard cap) and opened treasure chest (**`1.2%`–`1.8%`**) rolls a shared sub-2% **Lucky Drop Table** containing all **28 skilling outfit pieces** (with **`2×` smart-bias** toward missing pieces), **4 Lucky-Exclusive Relics** (*Clover Ember Charm*, *Fortune's Signet*, *Cloak of Providence*, *Prism of Fortune* — allowed in all 5 sets), upgrade/chest caches, and a **Prismatic Jackpot** (drops **✨ Emberforged**, or **`∞ Eternal`** at R1+!).
  - Removed all 28 `Skilling Gear` Crafting recipes and direct Heisting `sk_thief_*` drops — skilling outfits are now exclusively earned from **Lucky Drops** and **Chests** (all 28 pieces distributed across all 4 chests).
- **Artisan Thread Pity System:** Salvaging (manual or auto-salvage) any duplicate skilling outfit piece grants **`+1 Artisan Thread`**. Exchange **`4 Threads`** in the **Upgrade Shop → Artisan Thread Exchange** for any specific missing skilling piece (Rebirth-safe).
- **`🍀 Lucky & Skilling` Tab in Collection Log:** Live trigger odds, Lucky Drops counter, 7-set `X/4` skilling outfit checklist, and full Lucky Drop Table odds inspector with `2× Bias` badges.
- **3 New Challenges:** *Touched by Fortune* (`5` Lucky Drops), *Child of Providence* (`25` Lucky Drops), and *Master Outfitter* (`12` Skilling Outfit pieces).
- **Top-Bar Navigation & Shortcut:** Moved **Gameplay Guide (`G`)** and **Collection Log (`L`, with live `%` badge)** to the top title bar beside **Rebirth**, decluttering the left sidebar.

### Changed — Golden Frenzy Rebalance & Dependency Hygiene
- **Golden Frenzy Nerf & Rescaling:**
  - Speed nerfed to exact **`+100%`** (`50%` interval cut).
  - Duration **hard-capped at `60s` (1 min)** and smoothly rescaled (`25s` base + QoL `+5s × 2` + Quest `+5s` + Rebirth `+2s × 3` + Bounty `+5s`).
  - Recharge nerfed **`-30%`** across all sources (`3.5` / skill action, `2.8` Agility, Daily `+35%`, Events & Contracts `× 0.7`).
  - Secondary buffs slightly trimmed to **`+50%` Double Loot, `+35%` Global XP, `+30%` All DMG** (keeps `1.45× Emberforged`).
- **Dependency Audit Cleanup:** Ran safe `npm audit fix` (0 production vulnerabilities via `npm audit --omit=dev`). Remaining advisories are dev-only major bumps (`electron 35`, `vitest 3`, `@electron/packager 18`, `electron-builder`) intentionally held back to preserve build stability.

---

## [1.5.0-beta] — 2026-12-27

> **Beta Status:** Thornkeep: Age of Embers is currently in active **Beta** (`v1.5.0-beta`). Core systems, balance, and new features are actively being refined based on player feedback, and existing saves remain compatible across updates.

### Added — Beta Designation, Auto-Claim Events, Skilling Outfits & Progression Systems
- **Beta Version Branding (`v1.5.0-beta`):** Added a visible `v1.5.0-beta` badge in the top title bar, `(Beta)` in the renderer document title, `Thornkeep: Age of Embers (v1.5.0-beta)` in the Electron window title, and `ProductVersion: 1.5.0-beta` in Windows PE executable metadata.
- **Auto-Claim Random Events (Rebirth 1+):** New *Ember Herald's Seal* upgrade in the **Altar of Rebirth** (costs **45 Rebirth Shards**, requires `rebirthCount >= 1`, toggleable ON/OFF). Auto-claims spawned Random Events immediately with **`+15%` bonus Gold & Frenzy charge**, logged quietly to the Adventure Feed.
- **7 Balanced 4-Piece Skilling Outfits (28 items) & Set `#5 Skilling` Loadout:**
  - Dedicated 4-piece skilling sets (`helm`, `body`, `legs`, `offhand`, zero combat damage stats, 2pc/4pc set bonuses) for Heisting (*Cutpurse*), Cooking, Farming, Mining/Smithing, Logging/Fishing, Alchemy/Crafting, and Hunting/Acrobatics (*Trailstrider*).
  - New **Set `#5 Skilling`** loadout accepts skilling outfits, tools, potions, capes, and utility accessories while keeping combat gear isolated. Automatically equips on skill start when *Tactical Loadout Codex* is active and safely falls back to Set `#1` when entering combat.
- **4 Bonus Progression Systems:**
  - **Bestiary Kill-Count Milestones:** `100 / 500 / 2,000` zone monster kills (`10 / 50 / 150` boss kills) grant **`+5% DMG` / `+8% Gold` / `+10% Drop Rate`**.
  - **Live Session Tracker:** Real-time `XP/hr`, `Gold/hr` (or `Yield/hr`), `Kills/hr`, and **`TTL`** (Time to Next Level) on both Combat and Skill views.
  - **Pet Bond Ranks (`Lv 1–10`):** Active pet earns Bond XP (`+2` per skill action, `+4` per monster kill, `+15` per boss kill), scaling pet passives and companion skill power **`+5%/rank`** up to **`+45%` at Lv 10** (preserved across Rebirth).
  - **Endless Spire Floor Affixes (F20+):** 5 rotating affixes (*Vampiric*, *Gilded Vault*, *Ember-Touched*, *Fortified Bastion*, *Twin Surge*) active from Floor 20+, granting bonus Refinement Stones & Void Crystals every 5 floors.

### Changed — Smooth Skill Tiers, Chest Weapons & Drop-Rate Rebalance
- **Smoother Skill Tier Progression & More Craftable Staves:**
  - **Bowcraft:** 10 bows (`Lv 1 / 10 / 18 / 28 / 38 / 48 / 60 / 72 / 82 / 90`).
  - **Crafting Staves:** Expanded to **9 craftable staves** (`Lv 1 / 10 / 20 / 30 / 44 / 56 / 70 / 82 / 92`).
  - **Crafting Ranged & Magic Armor:** Added 2 new early/mid 4-piece sets per style (`32` recipes per style).
  - **Hunting:** 9 hunts (`Lv 1 / 10 / 20 / 32 / 45 / 58 / 70 / 78 / 88`).
  - **Heisting:** Expanded to **13 targets** (added Lv 10 Tavern Patron, Lv 30 Spice Market Stall, Lv 48 Jeweler's Stall + Cutpurse gear drops).
  - **Alchemy:** Added Lv 8 *Swift-Hands Draught* and Lv 26 *Prospector's Brew* (`8` potions total).
  - **Bonfires:** Added Lv 82 *Burn Emberwood Log*.
  - **Chests (`chest_wood`, `chest_crypt`, `chest_ashen`, `chest_void`):** Added balanced Melee, Ranged, and Magic weapons plus skilling outfit pieces across all 4 chests.
- **Drop-Rate Rebalance & Free Rebirth 1+ `∞ Eternal` Unlock:**
  - **Emberforged (`Shiny`) gear:** Normal `1.9%`, boss `3.2%`, Emberborn bonus `3.8%`, chests `2.6%`, crafting `2.0%`, Frenzy `1.45×`, *Emberglass Loupe* `+0.6%/lv`, hard cap `25%`.
  - **Unique drops:** Reduced by exact **`-1.0%`** across the board from previous effective rates with **`0.4%` floor**, **`2.5%` base cap**, and **`4.0%` effective cap** after Drop Rate bonuses.
  - **`∞ Eternal` gear:** Now unlocks **automatically and free at Rebirth 1+** (no purchase needed), scaling `+10%` per Rebirth (up to +50% at R6, capped at `3.5%`).
  - **Pet drop rates:** Nerfed ~30% across all 26 pets (skill `0.15%–0.18%`, zone combat `0.22%–0.25%`, boss `2.8%–4.8%`).

### Fixed
- **Source-Skill Lookup (`findSourceSkillForItem`):** Prioritizes Farming crops (`cropOutputId`) before Heisting `bonusOutputs`, so herbs such as `herb_moonleaf` correctly resolve to **Farming** (`cultivating`).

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
