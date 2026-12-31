import type { FactionId, SkillId } from '../types/game';

export interface SkillWikiGuide {
  howToTrain: string[];
  synergies: string;
  tips: string[];
  recommendedShopIds: string[];
  recommendedHouseId?: FactionId;
  recommendedPotionIds: string[];
}

export const SKILL_WIKI_GUIDES: Record<SkillId, SkillWikiGuide> = {
  attack: {
    howToTrain: [
      'Equip a melee weapon in Loadout #1 (Melee) and pick Attack in the shared Combat XP selector.',
      'Enter a Combat Zone where your Auto-Heal badge reads SAFE or RISKY.',
      'Upgrade blades/axes as Attack unlocks higher material tiers for faster accuracy & hits.',
    ],
    synergies: 'Pairs directly with Strength (max hit) and Defense (evasion/armor). Beats Ranged in the combat triangle.',
    tips: [
      'You can split combat XP across Attack, Strength, and Defense simultaneously.',
      'Melee sets grant progressive Melee DMG bonuses on top of Armor Set 2/3/4-pc bonuses.',
    ],
    recommendedShopIds: ['qol_autoeat', 'qol_auto_potion', 'qol_phoenix_ward'],
    recommendedHouseId: 'ignis',
    recommendedPotionIds: ['pot_combat_1', 'pot_void_1'],
  },
  strength: {
    howToTrain: [
      'Equip a melee weapon in Loadout #1 and highlight Strength in Combat XP targets.',
      'Target monsters weak to Melee (Ranged foes) for faster kills and higher XP/hr.',
      'Keep Food equipped and toggle Auto-Heal ON for safe AFK streaks.',
    ],
    synergies: 'Every Strength level raises Base Melee Max Hit before crit, prayer, and gear multipliers.',
    tips: [
      'Combine with Combat Blessings (Blessings tab) when pushing Endless Dungeons or World Bosses.',
      'Lv 100 unlocks +8% Melee Damage & +5% Crit Damage permanently.',
    ],
    recommendedShopIds: ['qol_autoeat', 'qol_slot_empower', 'qol_phoenix_ward'],
    recommendedHouseId: 'ignis',
    recommendedPotionIds: ['pot_combat_1', 'pot_dr_1'],
  },
  defence: {
    howToTrain: [
      'Toggle Defense ON inside any Combat Style (Melee, Ranged, or Magic) to share XP.',
      'Equip shields, helms, plate, and legs as Defense unlocks stronger tiers.',
      'Check Enemy Max Hit vs. your Auto-Heal threshold before pushing higher zones.',
    ],
    synergies: 'Unlocks armor across ALL three combat styles and boosts Evasion & Damage Reduction (DR capped at 70%).',
    tips: [
      'Defense pairs especially well with Ranged or Magic if you prefer staying at range while leveling armor.',
      'Lv 100 grants +5% flat DR & +10% Evasion.',
    ],
    recommendedShopIds: ['qol_autoeat', 'qol_phoenix_ward', 'qol_auto_equip_best'],
    recommendedHouseId: 'ignis',
    recommendedPotionIds: ['pot_dr_1', 'pot_void_1'],
  },
  ranged: {
    howToTrain: [
      'Equip a bow in Loadout #2 (Ranged) and stitch leather armor in Crafting.',
      'Fight Magic-style enemies to exploit the Ranged > Magic triangle bonus.',
      'Craft stronger bows in Bowcraft as you unlock higher wood tiers.',
    ],
    synergies: 'Powered by Logging (wood) + Bowcraft (bows) + Crafting (leather armor). Beats Magic.',
    tips: [
      'Unlock Tactical Loadout Codex to auto-switch between Sets #1–#3 against enemy weaknesses.',
      'Lv 100 grants +8% Ranged Damage & +5% Attack Speed.',
    ],
    recommendedShopIds: ['qol_equip_sets', 'qol_auto_switch_loadout', 'qol_autoeat'],
    recommendedHouseId: 'ignis',
    recommendedPotionIds: ['pot_combat_1', 'pot_void_1'],
  },
  magic: {
    howToTrain: [
      'Equip a staff in Loadout #3 (Magic) — Magic requires zero runes in Thornkeep!',
      'Weave arcane robes and staves inside Crafting as you gather herbs and bars.',
      'Fight Melee monsters to benefit from the Magic > Melee triangle advantage.',
    ],
    synergies: 'Powered by Farming (herbs) + Mining/Smithing (bars) + Crafting (staves & robes). Beats Melee.',
    tips: [
      'Staves boost Magic Attack and % Magic Damage; Masterwork crafts can roll pre-refined +1–+3 staves.',
      'Lv 100 grants +10% Magic Damage & +5% Crit Chance.',
    ],
    recommendedShopIds: ['qol_equip_sets', 'qol_auto_switch_loadout', 'qol_autoeat'],
    recommendedHouseId: 'nyx',
    recommendedPotionIds: ['pot_combat_1', 'pot_void_1'],
  },
  hitpoints: {
    howToTrain: [
      'Health trains automatically whenever you deal damage in Melee, Ranged, or Magic.',
      'Keep cooked fish or crops equipped in your Food slot to avoid knockouts.',
      'Raise Health early to turn RISKY zones and World Bosses into SAFE AFK fights.',
    ],
    synergies: 'Every level permanently adds +8 Base Max HP (amplified by % Max HP gear, sets, and potions).',
    tips: [
      'Heisting and Acrobatics also benefit heavily from a bigger Max HP pool.',
      'Lv 100 adds +200 Max HP & +10% Food Healing.',
    ],
    recommendedShopIds: ['qol_autoeat', 'qol_phoenix_ward'],
    recommendedHouseId: 'ignis',
    recommendedPotionIds: ['pot_dr_1', 'pot_void_1'],
  },
  prayer: {
    howToTrain: [
      'Collect Bones from monsters or Hunting, then offer them in the Blessings tab (P hotkey).',
      'Toggle an active Combat or Skilling Blessing — draining points also grants Blessings XP!',
      'Unlock extra active Blessing slots (1 → 2 → 3 → 4) via Sanctified Altar, Rebirth 1, and Lv 100/R5.',
    ],
    synergies: 'Buffs both Combat (damage, DR, accuracy, protection) and Skilling (speed, double yield, Masterwork).',
    tips: [
      "Buy Bonekeeper's Urn in the Shop to auto-bury looted bones with a 1.5× point bonus.",
      'Higher-tier bones (Crypt → Ashen → Dragon → Void → Astral Relic) restore drastically more points.',
    ],
    recommendedShopIds: ['qol_auto_bury', 'qol_blessing_eff', 'qol_blessing_slot'],
    recommendedHouseId: 'nyx',
    recommendedPotionIds: ['pot_xp_1', 'pot_swift_1'],
  },
  slayer: {
    howToTrain: [
      'Claim a Bounty Contract in Combat Zones → Bounties tab and hunt the assigned monster.',
      'Turn in Bounty Marks for permanent damage, speed, drop, and Boss Damage upgrades.',
      'Buy Auto-Bounty / Tactical Loadout Codex to chain contracts continuously.',
    ],
    synergies: 'Higher Bounties levels unlock late-game zones (Citadel Lv 25, Ridge Lv 50, Void Lv 70, Sanctum Lv 85).',
    tips: [
      'Bounty Helmets grant massive accuracy, damage, and drop bonuses specifically against your active target.',
      'Lv 100 grants +25% Bounty Marks from every contract.',
    ],
    recommendedShopIds: ['qol_auto_switch_loadout', 'qol_auto_loot', 'qol_autoeat'],
    recommendedHouseId: 'ignis',
    recommendedPotionIds: ['pot_combat_1', 'pot_void_1'],
  },
  woodcutting: {
    howToTrain: [
      'Chop the highest-level tree unlocked and equip your best Hatchet.',
      'Send logs straight to Bonfires (XP buff), Bowcraft (bows), or Crafting (staves).',
      'Buy Multi-Tree Axe to chop two trees simultaneously for huge XP & log income.',
    ],
    synergies: 'Feeds Bonfires (+Global XP buff), Bowcraft (all bows), and Crafting (staves).',
    tips: [
      'Enable Auto-Bank Skilling once purchased so inventory slots never fill while chopping.',
      'Lv 100 cuts Logging interval by 10% permanently.',
    ],
    recommendedShopIds: ['qol_dual_wc', 'qol_auto_bank_skill', 'qol_auto_skilling_gear'],
    recommendedHouseId: 'thorne',
    recommendedPotionIds: ['pot_gather_1', 'pot_xp_1'],
  },
  mining: {
    howToTrain: [
      'Mine the highest vein you have unlocked and equip a matching-level Pickaxe.',
      'Smelt ores 1-for-1 into bars inside Smithing (Copper & Silverite are pure single-ore metals!).',
      'Higher veins also drop bonus Gems, Refinement Stones, and Void Crystals.',
    ],
    synergies: 'Primary ore pipeline for Smithing (melee gear/tools) and Crafting (jewelry & magic staves).',
    tips: [
      'Gathering Doubling caps at 150% (guaranteed 2× + 50% chance for 3× ores!).',
      'Lv 100 prevents veins from ever depleting and adds +10% Double Ore.',
    ],
    recommendedShopIds: ['qol_auto_bank_skill', 'qol_auto_skilling_gear', 'qol_offline_cap'],
    recommendedHouseId: 'valen',
    recommendedPotionIds: ['pot_gather_1', 'pot_prospect_1'],
  },
  fishing: {
    howToTrain: [
      'Fish the highest unlocked spot and equip your best Fishing Rod.',
      'Cook every catch in Cooking to multiply its HP heal value for Auto-Heal.',
      'Rarely reels in damped bonus treasure chests (16% cap) & Void Crystals at top tiers.',
    ],
    synergies: 'Main source of high-tier healing food for Combat, Heisting, and Acrobatics.',
    tips: [
      'Combat & chests yield 80% less food so Fishing + Cooking remain essential.',
      'Lv 100 grants +12% Double Catch permanently.',
    ],
    recommendedShopIds: ['qol_auto_bank_skill', 'qol_auto_skilling_gear', 'qol_offline_cap'],
    recommendedHouseId: 'thorne',
    recommendedPotionIds: ['pot_gather_1', 'pot_xp_1'],
  },
  hunting: {
    howToTrain: [
      'Track the highest unlocked beast to farm Hides, Bones, and Hunting Trophies.',
      'Spend Hunting Trophies in the Shop on potent run-long relics (reset on Rebirth)!',
      'Offer looted bones in Blessings or let Bonekeeper’s Urn auto-bury them.',
    ],
    synergies: 'Supplies hides for Crafting (ranged armor), bones for Blessings, and Trophy relics for the current run.',
    tips: [
      'Every Hunting level scales Trophy drop rates; high-tier hunts yield 2× base trophies.',
      'Lv 100 grants +20% Pet Find Chance & +15% Trophy drops.',
    ],
    recommendedShopIds: ['qol_auto_bury', 'qol_auto_bank_skill', 'qol_auto_skilling_gear'],
    recommendedHouseId: 'thorne',
    recommendedPotionIds: ['pot_gather_1', 'pot_prospect_1'],
  },
  cultivating: {
    howToTrain: [
      'Plant seeds in Allotment, Herb, and Spirit plots — they grow in real time while doing ANY other skill or combat!',
      'Check Seed drop tags below to farm extra seeds from Logging, Hunting, Heisting, or Combat.',
      'Buy Sprinkler Rune R1–R3 to automate harvesting, replanting, empty plots, and compost offline.',
    ],
    synergies: 'Supplies Herbs for Alchemy potions, Food crops for Cooking, and huge passive XP while AFK.',
    tips: [
      'Compost costs 75g and boosts that single harvest by +50% crop/herb yield & +40% Farming XP.',
      'Lv 100 grants +25% Harvest Yield & +20% Growth Speed permanently.',
    ],
    recommendedShopIds: ['qol_auto_replant', 'qol_verdant_harvest', 'qol_auto_skilling_gear'],
    recommendedHouseId: 'thorne',
    recommendedPotionIds: ['pot_xp_1', 'pot_swift_1'],
  },
  thieving: {
    howToTrain: [
      'Pickpocket townsfolk or raid vaults — check your Stealth Success % before going AFK.',
      'Level Acrobatics to passively boost Heisting Stealth (+0.15%/lv) alongside Cutpurse gear and Shadowstep Gloves up to 98%!',
      'Keep Food equipped with Auto-Heal ON to shrug off caught-in-the-act damage safely.',
    ],
    synergies: 'Fastest early/mid Gold engine plus bonus gems, herbs, Refine Stones, and damped chests.',
    tips: [
      'Caught hits scale with your Acrobatics Dodge and Auto-Heal threshold.',
      'Lv 100 grants +20% Global Gold & +12% Double Heist Loot.',
    ],
    recommendedShopIds: ['qol_autoeat', 'qol_auto_bank_skill', 'qol_auto_skilling_gear'],
    recommendedHouseId: 'valen',
    recommendedPotionIds: ['pot_prospect_1', 'pot_gather_1'],
  },
  firemaking: {
    howToTrain: [
      'Burn chopped logs to earn fast XP and stack a timed Global XP Bonfire buff (up to 4h max!).',
      'Always keep a Bonfire running before long Combat or Skilling sessions for free +XP%.',
      'Higher-tier logs give stronger Global XP bonuses (up to +20% XP, +25% at Lv 100).',
    ],
    synergies: 'Directly boosts XP across all 23 skills and combat while the Bonfire burns.',
    tips: [
      'Masterwork procs on Bonfires add +35% extra duration (still capped at 4h).',
      'Lv 100 adds +5% permanent Global XP even with no Bonfire lit.',
    ],
    recommendedShopIds: ['qol_auto_bank_skill', 'qol_preserve_catalyst', 'qol_frenzy_duration'],
    recommendedHouseId: 'nyx',
    recommendedPotionIds: ['pot_xp_1', 'pot_preserve_1'],
  },
  smithing: {
    howToTrain: [
      'Smelt mined ores 1-for-1 into bars (uses 100% real ore; up to 35% Artisan Doubling!).',
      'Forge melee armor, blades, and upgradable tools across per-tier tabs.',
      'Stack Masterwork (cap 60%) for pre-refined +1–+3 gear, +50% XP & 2.5× Golden Frenzy charge.',
    ],
    synergies: 'Core supplier of Melee armor/weapons, Pickaxes, Hatchets, and Jewelry bars.',
    tips: [
      'Gear crafts never double — instead, Masterwork boosts Emberforged odds & pre-refines them!',
      'Lv 100 grants +10% Smithing Masterwork Chance.',
    ],
    recommendedShopIds: ['qol_multi_craft', 'qol_preserve_catalyst', 'qol_auto_skilling_gear'],
    recommendedHouseId: 'valen',
    recommendedPotionIds: ['pot_preserve_1', 'pot_xp_1'],
  },
  cooking: {
    howToTrain: [
      'Cook raw catches from Fishing (100% real fish; up to 35% Double Meals).',
      'Masterwork procs give +50% Cooking XP and 2.5× Golden Frenzy charge.',
      'Equip your cooked stacks in the Food slot for Combat, Heisting, and Acrobatics.',
    ],
    synergies: 'Directly powers Auto-Heal survival across every dangerous activity.',
    tips: [
      'Always keep extra meals in your Bank — offline combat consumes food automatically.',
      'Lv 100 adds +15% Food Healing & +10% Double Meals.',
    ],
    recommendedShopIds: ['qol_multi_craft', 'qol_preserve_catalyst', 'qol_autoeat'],
    recommendedHouseId: 'valen',
    recommendedPotionIds: ['pot_preserve_1', 'pot_xp_1'],
  },
  fletching: {
    howToTrain: [
      'Carve bows from Logging timber across a smooth 10-bow ladder.',
      'Stack Masterwork to forge pre-refined +1–+3 bows with boosted Emberforged odds.',
      'Craft Emerald Rod at Lv 45 for a big Fishing speed jump.',
    ],
    synergies: 'Primary weapon progression for Ranged combat.',
    tips: [
      'Gear crafts consume 100% ingredients and never double — send spare bows to Salvaging for Ember Dust!',
      'Lv 100 adds +12% Bowcraft Masterwork & +8% Ranged Damage.',
    ],
    recommendedShopIds: ['qol_multi_craft', 'qol_preserve_catalyst', 'qol_auto_skilling_gear'],
    recommendedHouseId: 'valen',
    recommendedPotionIds: ['pot_preserve_1', 'pot_xp_1'],
  },
  crafting: {
    howToTrain: [
      'Switch between Jewelry, Staves, Ranged Sets, and Magic Sets tabs.',
      'Use Hunting hides for Ranged armor, Farming herbs for Magic gear, and bars/gems for Jewelry.',
      'Stack Masterwork for pre-refined +1–+3 equipment and +50% XP procs.',
    ],
    synergies: 'Equips Ranged, Magic, and all-style Ring/Amulet slots.',
    tips: [
      'Check the owned-count pill on each ingredient chip — click any chip to jump straight to its source skill.',
      'Lv 100 grants +12% Crafting Masterwork & +5% Drop Rate.',
    ],
    recommendedShopIds: ['qol_multi_craft', 'qol_preserve_catalyst', 'qol_auto_skilling_gear'],
    recommendedHouseId: 'valen',
    recommendedPotionIds: ['pot_preserve_1', 'pot_xp_1'],
  },
  alchemy: {
    howToTrain: [
      'Grow Moonleaf, Bloodroot, Frostbloom, and Voidshade herbs in parallel Farming plots.',
      'Brew charged XP, Gathering, Masterwork, Combat, and Sovereign Ambition potions.',
      'Masterwork brews award +1 bonus potion bottle, +50% XP & 2.5× Frenzy charge!',
    ],
    synergies: 'Multiplies efficiency across every skill and combat zone in Thornkeep.',
    tips: [
      "Buy Alchemist's Bandolier to auto-restock your equipped potion and gain +25% charges per bottle.",
      'Lv 100 grants +15% Alchemy Masterwork Chance.',
    ],
    recommendedShopIds: ['qol_auto_potion', 'qol_multi_craft', 'qol_preserve_catalyst'],
    recommendedHouseId: 'nyx',
    recommendedPotionIds: ['pot_preserve_1', 'pot_xp_1'],
  },
  salvaging: {
    howToTrain: [
      'Click "Auto-Disassemble All Spare Gear" (100% XP) to break down unlocked, unequipped Common–Epic gear into universal Ember Dust — works offline!',
      'Instant Salvage & Auto-Salvage also grant 40% XP + Ember Dust + small Gold whenever you clear drops quickly.',
      'Spend Ember Dust on the 6 clean Ember Workbench recipes (Refine Stones, Potion Refills, Artisan Threads & Void Crystals).',
    ],
    synergies: 'Turns unwanted drops from Combat, Chests, and Crafting into upgrade Stones, Void Crystals, Potion Refills & Artisan Threads.',
    tips: [
      'Salvaging NEVER returns raw bars/ores/logs/hides — zero infinite crafting loops!',
      'Skilling Gear grants +1 Artisan Thread when dismantled. Lv 100 adds +15% Ember Dust & +5% Stone/Crystal odds.',
    ],
    recommendedShopIds: ['qol_auto_salvage', 'qol_salvage_mastery', 'qol_multi_craft'],
    recommendedHouseId: 'valen',
    recommendedPotionIds: ['pot_preserve_1', 'pot_xp_1'],
  },
  agility: {
    howToTrain: [
      'Run Shadow Trials at the highest unlocked tier and pick a Stance (Safe / Balanced / Reckless).',
      'Every Acrobatics level permanently boosts 5 stats: Evasion, Global Speed, Attack Speed, Gold & Heisting Stealth!',
      'Use Quick Dash (or Auto-Dash Reflex) to dodge traps, build combo streaks, and boost XP/Gold.',
    ],
    synergies: 'Passively accelerates EVERY other skill, Combat Attack Speed, Gold income, and Heisting success.',
    tips: [
      'Unlock Auto-Dash Reflex in the Shop to trigger bonus Shadow Trial runs on cooldown.',
      'Lv 100 grants -5% Global Interval & +15% Gold.',
    ],
    recommendedShopIds: ['qol_auto_quick_dash', 'qol_autoeat', 'qol_auto_skilling_gear'],
    recommendedHouseId: 'nyx',
    recommendedPotionIds: ['pot_swift_1', 'pot_xp_1'],
  },
  beastcraft: {
    howToTrain: [
      'Unlocks at Hunting Lv 20 or Total Lv 150. Tame wild creatures in the Taming Grounds (zero mandatory inputs!).',
      'Toggle Optional Bait to spend surplus Fish, Pelts, Bones, or Crops for +50% Beastcraft XP, +50% Pet Bond XP, and 2× Egg Shard & Treat drop rates.',
      'Send up to 3 real-time Beast Expeditions (100% real-time online & offline) for Egg Shards, Pet Treats, Refine Stones, and Bond XP.',
    ],
    synergies: 'Unlocks the Support Companion slot at Lv 75 (70% passive power, 80% Awakened — distinct from Primary & R3 Secondary pets) and feeds every Mystery Egg loop via 10-shard egg assembly.',
    tips: [
      'Craft & feed Pet Treats in Treats & Egg Shards (or right on a pet card in Pets) to accelerate Pet Bond ranks.',
      'Lv 100 grants +25% Active Pet Power, +15% Collection Aura across all inactive pets, and the Beastcraft Mantle.',
    ],
    recommendedShopIds: ['qol_beast_sanctuary', 'qol_beast_auto_dispatch', 'qol_incubator_slot'],
    recommendedHouseId: 'thorne',
    recommendedPotionIds: ['pot_xp_1', 'pot_gather_1'],
  },
};
