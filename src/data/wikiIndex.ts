import { ACTIONS } from './actions';
import { EGG_SHARD_RECIPES, EGG_SHARDS_PER_EGG } from './beastcraft';
import { ALL_MONSTERS, COMBAT_ZONES, DUNGEONS, WORLD_BOSSES } from './combat';
import { ALL_ITEMS, ITEMS } from './items';
import { RACE_LIST } from './races';
import { PETS } from './realmSystems';
import { SKILLS } from './skills';
import { SOCKET_JEWELS } from './socketJewels';
import {
  BOUNTY_STREAK_MAX_PCT,
  BOUNTY_STREAK_STEP_PCT,
  SLAYER_SHOP,
  SLAYER_TIERS,
  SOVEREIGN_SHOP,
} from './supportSystems';
import { TREASURE_MAP_TIERS } from './treasureMaps';
import {
  EMBERFORGED_BASE_CHEST,
  EMBERFORGED_BASE_MONSTER,
  NON_BOSS_CHEST_CAP,
  PASSIVE_DR_CAP_PCT,
  SKILLING_CHEST_CAP,
} from '../engine/modifiers';
import type {
  ActionDef,
  CombatStyle,
  ItemDef,
  PetDef,
  RaceDef,
  SkillId,
  ViewId,
} from '../types/game';
import type { SocketJewelDef } from './socketJewels';

export type WikiSourceKind =
  | 'monster'
  | 'zone_boss'
  | 'boss'
  | 'action'
  | 'chest'
  | 'bounty_shop'
  | 'sovereign_shop'
  | 'farming'
  | 'lucky'
  | 'treasure_map'
  | 'skilling_set'
  | 'egg';

export interface WikiItemSource {
  kind: WikiSourceKind;
  label: string;
  detail: string;
  chancePct?: number;
  monsterId?: string;
  zoneId?: string;
  bossId?: string;
  skillId?: SkillId;
  viewId?: ViewId;
}

export interface WikiMonsterDrop {
  itemId: string;
  itemName: string;
  rarity: ItemDef['rarity'];
  min: number;
  max: number;
  chancePct: number;
  isUnique?: boolean;
  isPinnacle?: boolean;
}

export interface WikiMonsterEntry {
  id: string;
  name: string;
  kind: 'monster' | 'zone_boss' | 'boss';
  zoneId?: string;
  zoneName: string;
  bossId?: string;
  combatLevel: number;
  style: CombatStyle;
  weakTo: CombatStyle;
  maxHp: number;
  maxHit: number;
  attackIntervalMs: number;
  critChancePct: number;
  xpReward: number;
  rebirthReq: number;
  slayerReq: number;
  spriteKey: string;
  spriteFilter?: string;
  isPhaseTwoBoss: boolean;
  drops: WikiMonsterDrop[];
}

export interface WikiMechanicEntry {
  id: string;
  title: string;
  category: 'Combat' | 'Loot & Gear' | 'Progression' | 'World & Activities';
  summary: string;
  tags: string[];
  bullets: string[];
}

export function getStyleWeakTo(style: CombatStyle): CombatStyle {
  if (style === 'melee') return 'magic';
  if (style === 'ranged') return 'melee';
  return 'ranged';
}

export const WIKI_BASE_ITEMS: ItemDef[] = ALL_ITEMS.filter(
  (it) => !it.id.startsWith('shiny_') && !it.id.startsWith('eternal_'),
);

const ZONE_BY_ID = new Map(COMBAT_ZONES.map((z) => [z.id, z]));
const WORLD_BOSS_BY_MONSTER_ID = new Map(WORLD_BOSSES.map((b) => [b.monsterId, b]));

export const WIKI_MONSTERS: WikiMonsterEntry[] = ALL_MONSTERS.map((m) => {
  const wb = WORLD_BOSS_BY_MONSTER_ID.get(m.id);
  const zone = ZONE_BY_ID.get(m.zoneId);
  const kind: WikiMonsterEntry['kind'] = wb ? 'boss' : m.isZoneBoss ? 'zone_boss' : 'monster';
  const drops: WikiMonsterDrop[] = m.drops
    .map((d) => {
      const it = ITEMS[d.itemId];
      if (!it) return null;
      return {
        itemId: d.itemId,
        itemName: it.name,
        rarity: it.rarity,
        min: d.min,
        max: d.max,
        chancePct: Number((d.chance * 100).toFixed(2)),
        isUnique: Boolean(it.uniqueDropFrom),
        isPinnacle: Boolean(it.isPinnacle),
      } as WikiMonsterDrop;
    })
    .filter((d): d is WikiMonsterDrop => Boolean(d))
    .sort((a, b) => {
      if (Boolean(a.isPinnacle) !== Boolean(b.isPinnacle)) return a.isPinnacle ? -1 : 1;
      if (Boolean(a.isUnique) !== Boolean(b.isUnique)) return a.isUnique ? -1 : 1;
      return b.chancePct - a.chancePct;
    });

  return {
    id: m.id,
    name: m.name,
    kind,
    zoneId: wb ? undefined : m.zoneId,
    zoneName: wb ? 'Mythic World Boss' : zone?.name ?? m.zoneId,
    bossId: wb?.id,
    combatLevel: m.combatLevel,
    style: m.style,
    weakTo: getStyleWeakTo(m.style),
    maxHp: m.maxHp,
    maxHit: m.maxHit,
    attackIntervalMs: m.attackIntervalMs,
    critChancePct: Number(((m.critChance ?? 0.05) * 100).toFixed(1)),
    xpReward: m.xpReward,
    rebirthReq: Math.max(wb?.rebirthReq ?? 0, zone?.rebirthReq ?? 0),
    slayerReq: Math.max(m.slayerReq ?? 0, zone?.slayerReq ?? 0),
    spriteKey: m.spriteKey,
    spriteFilter: m.spriteFilter,
    isPhaseTwoBoss: Boolean(m.isBoss && m.phaseTwoName),
    drops,
  };
}).sort((a, b) => {
  const rank = (k: WikiMonsterEntry['kind']) => (k === 'monster' ? 0 : k === 'zone_boss' ? 1 : 2);
  if (rank(a.kind) !== rank(b.kind)) return rank(a.kind) - rank(b.kind);
  return a.combatLevel - b.combatLevel;
});

let cachedSourcesMap: Map<string, WikiItemSource[]> | null = null;

function pushSource(map: Map<string, WikiItemSource[]>, itemId: string, src: WikiItemSource) {
  let list = map.get(itemId);
  if (!list) {
    list = [];
    map.set(itemId, list);
  }
  list.push(src);
}

function getSourcesMap(): Map<string, WikiItemSource[]> {
  if (cachedSourcesMap) return cachedSourcesMap;
  const map = new Map<string, WikiItemSource[]>();

  // 1. Monsters, Zone Bosses & World Bosses
  for (const mon of WIKI_MONSTERS) {
    for (const d of mon.drops) {
      const qtyText = d.min === d.max ? `×${d.min}` : `×${d.min}–${d.max}`;
      pushSource(map, d.itemId, {
        kind: mon.kind,
        label: mon.name,
        detail: `${mon.zoneName} · ${qtyText} · ${d.chancePct}%`,
        chancePct: d.chancePct,
        monsterId: mon.id,
        zoneId: mon.zoneId,
        bossId: mon.bossId,
        viewId: mon.kind === 'boss' ? 'bosses' : 'combat',
      });
    }
  }

  // 2. Skill Actions (gathering, crafting, smithing, cooking, fletching, alchemy, etc.)
  for (const act of ACTIONS) {
    const skName = SKILLS[act.skillId]?.name ?? act.skillId;
    const inputsText =
      act.inputs && act.inputs.length > 0
        ? `Inputs: ${act.inputs.map((i) => `${i.qty}× ${ITEMS[i.itemId]?.name ?? i.itemId}`).join(', ')}`
        : 'Gathering / Direct';
    for (const out of act.outputs) {
      pushSource(map, out.itemId, {
        kind: 'action',
        label: act.name,
        detail: `${skName} Lv ${act.levelReq} · ${out.qty}× · ${inputsText}`,
        skillId: act.skillId,
        viewId: act.skillId,
      });
    }
    if (act.bonusOutputs) {
      for (const bout of act.bonusOutputs) {
        const pct = Number((bout.chance * 100).toFixed(2));
        pushSource(map, bout.itemId, {
          kind: 'action',
          label: `${act.name} (Bonus)`,
          detail: `${skName} Lv ${act.levelReq} · ${pct}% bonus drop`,
          chancePct: pct,
          skillId: act.skillId,
          viewId: act.skillId,
        });
      }
    }
  }

  // 3. Chests & Buried Hoards
  for (const it of WIKI_BASE_ITEMS) {
    if (it.kind !== 'chest' || !it.chestTable || it.chestTable.length === 0) continue;
    const totalWeight = it.chestTable.reduce((s, e) => s + (e.weight || 0), 0) || 1;
    for (const entry of it.chestTable) {
      const pct = Number(((entry.weight / totalWeight) * 100).toFixed(1));
      const qtyText = entry.min === entry.max ? `×${entry.min}` : `×${entry.min}–${entry.max}`;
      pushSource(map, entry.itemId, {
        kind: 'chest',
        label: it.name,
        detail: `Loot Table · ${qtyText} · ~${pct}% weight`,
        chancePct: pct,
      });
    }
  }

  // 4. Farming (Seeds -> Crops)
  for (const it of WIKI_BASE_ITEMS) {
    if (!it.cropOutputId) continue;
    pushSource(map, it.cropOutputId, {
      kind: 'farming',
      label: `Grow ${it.name}`,
      detail: `Farming Lv ${it.levelReq ?? 1} plot harvest`,
      skillId: 'cultivating',
      viewId: 'cultivating',
    });
  }

  // 5. Bounty Shop & Sovereign Vault
  for (const s of SLAYER_SHOP) {
    if (!s.itemRewardId) continue;
    pushSource(map, s.itemRewardId, {
      kind: 'bounty_shop',
      label: 'Bounty Shop',
      detail: `${s.cost.toLocaleString()} Bounty Marks${s.maxPurchases === 1 ? ' (one-time)' : ''}`,
      viewId: 'combat',
    });
  }
  for (const s of SOVEREIGN_SHOP) {
    if (s.chargeKind === 'reliquary') {
      pushSource(map, 'mat_refine_stone', {
        kind: 'sovereign_shop',
        label: 'Sovereign Reliquary Pack',
        detail: `${s.cost} Sovereign Seals (×8 bundle)`,
        viewId: 'combat',
      });
      pushSource(map, 'mat_void_crystal', {
        kind: 'sovereign_shop',
        label: 'Sovereign Reliquary Pack',
        detail: `${s.cost} Sovereign Seals (×4 bundle)`,
        viewId: 'combat',
      });
      pushSource(map, 'chest_void', {
        kind: 'sovereign_shop',
        label: 'Sovereign Reliquary Pack',
        detail: `${s.cost} Sovereign Seals (×1)`,
        viewId: 'combat',
      });
    }
  }

  // 6. Treasure Maps -> Buried Hoards
  for (const def of Object.values(TREASURE_MAP_TIERS)) {
    pushSource(map, def.hoardItemId, {
      kind: 'treasure_map',
      label: def.name,
      detail: 'Complete 3-step Clue Trail in Quests → Treasure Maps',
      viewId: 'quests',
    });
    pushSource(map, def.mapItemId, {
      kind: 'treasure_map',
      label: 'Chests, Ambushes & Passive Drops',
      detail: '5%–11% in chests · 30%–35% from Wandering Ambushes',
      viewId: 'quests',
    });
  }

  // 7. Mystery Eggs & Shards
  for (const egg of EGG_SHARD_RECIPES) {
    pushSource(map, egg.eggId, {
      kind: 'egg',
      label: `Assemble ${EGG_SHARDS_PER_EGG}× ${ITEMS[egg.shardId]?.name ?? egg.shardId}`,
      detail: 'Combine inside Pets → Incubator (also drops from chests & bosses)',
      viewId: 'pets',
    });
  }

  // 8. Lucky Relics & Skilling Outfits
  for (const it of WIKI_BASE_ITEMS) {
    if (it.isLuckyRelic) {
      pushSource(map, it.id, {
        kind: 'lucky',
        label: 'Lucky Find Table',
        detail: 'Rare skilling bonus proc (see Collection Log → Lucky Table)',
        viewId: 'collection',
      });
    }
    if (it.isSkillingGear) {
      pushSource(map, it.id, {
        kind: 'skilling_set',
        label: 'Skilling Set / Thread Exchange',
        detail: 'Lucky Drop Table, rare skill drops, or Artisan Threads in Shop',
        viewId: 'shop',
      });
    }
  }

  const kindOrder: Record<WikiSourceKind, number> = {
    action: 0,
    farming: 1,
    bounty_shop: 2,
    sovereign_shop: 3,
    egg: 4,
    treasure_map: 5,
    skilling_set: 6,
    lucky: 7,
    boss: 8,
    zone_boss: 9,
    monster: 10,
    chest: 11,
  };
  for (const list of map.values()) {
    list.sort((a, b) => {
      if (kindOrder[a.kind] !== kindOrder[b.kind]) return kindOrder[a.kind] - kindOrder[b.kind];
      return (b.chancePct ?? 0) - (a.chancePct ?? 0);
    });
  }

  cachedSourcesMap = map;
  return map;
}

export function getWikiItemSources(itemId: string): WikiItemSource[] {
  return getSourcesMap().get(itemId) ?? [];
}

export const WIKI_MECHANICS: WikiMechanicEntry[] = [
  {
    id: 'combat_triangle',
    title: 'Combat Triangle & Loadouts',
    category: 'Combat',
    summary: 'Melee beats Archery, Archery beats Sorcery, and Sorcery beats Melee — now with Strong Tactical multipliers.',
    tags: ['combat', 'triangle', 'melee', 'archery', 'ranged', 'sorcery', 'magic', 'advantage', 'disadvantage', 'loadout', 'switch'],
    bullets: [
      'Advantage: +35% Damage, +25% Accuracy, and +12% Damage Reduction.',
      'Disadvantage: -25% Damage, -25% Accuracy, and -12% Damage Reduction.',
      'Sorcery requires zero runes — equip any staff in Set #3 and cast freely.',
      'Equipment Sets #1–#3 define your active combat style; browsing Bank sets never alters your active combat loadout until you explicitly activate it.',
      'Buy Tactical Loadout Signet (∞ Rebirth-Safe) in the Bounty Shop to auto-switch Sets #1–#3 against every enemy weakness.',
    ],
  },
  {
    id: 'safety_caps',
    title: 'Danger Rating, Auto-Heal & Survivability Caps',
    category: 'Combat',
    summary: 'How SAFE / RISKY / LETHAL ratings, Auto-Heal buffers, and hard stat caps protect AFK progression.',
    tags: ['safe', 'risky', 'lethal', 'autoeat', 'autoheal', 'dr', 'lifesteal', 'caps', 'diminishing'],
    bullets: [
      'Tier 1 Auto-Heal (20% HP) is built in free; Gold Shop upgrades raise the trigger to 30% / 40% / 50%.',
      `Damage Reduction (DR) caps at 70% (74% vs World Bosses); non-gear passive DR caps separately at ${PASSIVE_DR_CAP_PCT}%.`,
      'Lifesteal caps at 12% effective (and 4% Max HP per hit, 2% vs World Bosses).',
      'Crit Chance caps at 60% (65% vs Bosses). Enemy crits & telegraphed specials are factored into Danger Ratings.',
    ],
  },
  {
    id: 'rarity_variants',
    title: 'Emberforged ✨, ∞ Eternal & ❖ Pinnacle Gear',
    category: 'Loot & Gear',
    summary: 'Understanding bonus stat rolls, Rebirth-safe equipment, and apex mythic drops.',
    tags: ['emberforged', 'shiny', 'eternal', 'pinnacle', 'unique', 'drop rate', 'rebirth-safe'],
    bullets: [
      `Emberforged (✨): +20% base stats. Base odds are ${(EMBERFORGED_BASE_MONSTER * 100).toFixed(2)}% on monster drops and ${(EMBERFORGED_BASE_CHEST * 100).toFixed(2)}% on chest gear.`,
      '∞ Eternal Gear: Always Rebirth-safe (keeps its Forge refinement ranks and socketed Gem Jewels across Rebirths).',
      '❖ Pinnacle Relics: Ultra-rare apex drops (<1% hard cap) from Endgame World Bosses, always Rebirth-safe.',
      '★ Unique Drops: Curated 48-relic roster with unique passive effects — salvage for 2× bonus dust/materials.',
    ],
  },
  {
    id: 'forge_sockets',
    title: 'The Forge, Slot Empowering & Gem Jewels',
    category: 'Loot & Gear',
    summary: 'Three layered upgrade paths that compound across items and Rebirths.',
    tags: ['forge', 'refine', 'empower', 'sockets', 'jewel', 'gem', 'crit', 'ember dust'],
    bullets: [
      'Item Refinement: Upgrades individual gear (+1 up to +15 scaled by Rebirth). Ranks on ∞ Eternal & ❖ Pinnacle items survive Rebirth.',
      'Slot Empowering (Lv 0 → 10): Permanently boosts base stats for ANY item worn in that slot (+2%/rank) — 100% Rebirth-safe.',
      'Socketable Gem Jewels (4 Families × 3 Tiers): Cut inside Forge → Gem Jewels and socket into gear (1 slot baseline, 2nd slot at Refinement +5+).',
      'Un-socketing, selling, or salvaging gear automatically returns socketed jewels safely to your Rebirth-safe pouch.',
    ],
  },
  {
    id: 'chests_jackpots',
    title: 'Treasure Chests, Buried Hoards & Critical Jackpots',
    category: 'Loot & Gear',
    summary: 'Chests are 20% rarer but packed with exciting chase bonuses and Jackpot procs.',
    tags: ['chest', 'hoard', 'jackpot', 'tome', 'jewel', 'lure', 'awakened', 'seal'],
    bullets: [
      `Non-boss combat chests cap at ${(NON_BOSS_CHEST_CAP * 100).toFixed(1)}% chance; skilling chests cap at ${(SKILLING_CHEST_CAP * 100).toFixed(1)}%.`,
      'Critical Jackpot (7% standard / 12% Buried Hoards): 2× gold, bonus Refinement Stones, Void Crystals (T3–T4), and +15% Surge charge.',
      'Bonus Chase Drops: Pre-cut Socketable Gem Jewels, Treasure Maps (5%–11%), Emberborn Lures, Awakened Boss Charges (T3–T4), Tome of Insight XP (to lowest skill < 100), and Sovereign Seals (T4).',
    ],
  },
  {
    id: 'bounties_sovereign',
    title: 'Bounty Contracts, Streaks & Sovereign Vault',
    category: 'Progression',
    summary: 'Earning boosted Bounty Marks, stacking contract streaks, and unlocking Rebirth-safe combat QoL.',
    tags: ['bounty', 'slayer', 'marks', 'streak', 'phoenix ward', 'altar', 'sovereign', 'seals'],
    bullets: [
      `Standard Contract Payouts: ${SLAYER_TIERS.filter((t) => t.id !== 'boss').map((t) => `${t.name} ${t.coinRewardMin}–${t.coinRewardMax} BM`).join(' · ')}.`,
      `Consecutive Contract Streak: +${BOUNTY_STREAK_STEP_PCT}% bonus Bounty Marks per completed contract, capped at +${BOUNTY_STREAK_MAX_PCT}% (resets on Rebirth).`,
      '∞ Rebirth-Safe Bounty Unlocks: Auto-Bounty Writ, Tactical Loadout Signet, Sanctified Altar (+1 Blessing Slot), Bloodlust Conduit/Resonator/Core, and Chrono Special Mastery.',
      'Boss Contracts pay 👑 Sovereign Seals (Rebirth-safe) spent in the Sovereign Vault for boss resilience, precision, Pinnacle attunement, and reliquaries.',
    ],
  },
  {
    id: 'maps_ambushes',
    title: 'Treasure Maps & Wandering Ambushes',
    category: 'World & Activities',
    summary: 'Cross-skill Clue Trails and non-lethal surprise encounters that break up idle grinds.',
    tags: ['treasure map', 'clue', 'hoard', 'ambush', 'smuggler', 'rival', 'champion', 'hardcore'],
    bullets: [
      '3-Tier Treasure Maps (Weathered / Gilded / Abyssal): Complete 3 random cross-skill clue steps inside Quests → Treasure Maps to claim a Buried Hoard.',
      'Wandering Ambushes (Online only): Cinder Smuggler (45s DPS race) & Rival Champion (60s duel) grant Gold, Refinement Stones, Chests, Bounty Marks & Map drops.',
      'Ambushes are strictly non-lethal — even in Hardcore mode, losing leaves you at 35% HP and returns you to your prior zone monster.',
    ],
  },
  {
    id: 'bosses_dungeons',
    title: 'Zone Bosses, World Bosses & Endless Dungeons',
    category: 'World & Activities',
    summary: 'How to unlock each zone’s apex encounter, conquer 2-phase bosses, and climb infinite floors.',
    tags: ['zone boss', 'world boss', 'dungeon', 'guardian', 'boon', 'world tier', 'phase 2'],
    bullets: [
      'Zone Boss Unlock Requirement: Defeat at least 1 of every regular monster inside that zone.',
      'World Bosses feature 2-phase enrages, telegraphed special attacks (Parry or Shatter with Style Special!), and rare ❖ Pinnacle/Pet drops.',
      'Endless Dungeons spawn Guardians every 10 floors offering 1-of-3 Run Boons (with configurable AFK Auto-Pick focus).',
      'Higher World Tiers (unlocked via Rebirths) raise enemy stats in exchange for extra drops, gold, and Sovereign Seals.',
    ],
  },
  {
    id: 'pets_eggs',
    title: 'Companions, Bond Levels & Mystery Eggs',
    category: 'Progression',
    summary: 'Collecting 55 companions, feeding Bond XP, Awakening pets, and hatching eggs.',
    tags: ['pet', 'companion', 'bond', 'egg', 'incubator', 'awaken', 'beastcraft', 'expedition'],
    bullets: [
      'All wild/skill/boss pets have rare base drop chances (<1%); Mystery Egg exclusives hatch from Verdant, Ember, and Astral Eggs.',
      'Feed pets Treats or run Beastcraft Expeditions to raise Bond Levels (scaling both passive bonuses & companion combat skills).',
      'Rebirth 3 unlocks a 2nd simultaneous active companion slot in combat.',
      'Combine 20 matching Egg Shards inside Pets → Incubator (with one-click Assemble All Shards).',
    ],
  },
  {
    id: 'rebirth_trials',
    title: 'Rebirth, Ascension Shards & Challenges',
    category: 'Progression',
    summary: 'What resets, what persists forever, and how to push faster every cycle.',
    tags: ['rebirth', 'ascension', 'shards', 'talent', 'trial', 'echo', 'reset', 'keep'],
    bullets: [
      'Requirement: Reach Lv 100 in all 22 skills and claim all eligible Quests for your Rebirth tier.',
      'KEPT Forever: Pets/Eggs/Bond, Appearance & Race, ∞ Eternal & ❖ Pinnacle gear (+ refinements), Slot Empowering, Socketed/Owned Jewels, Rebirth-Safe Shop & Bounty unlocks, Sovereign Seals & Vault, Faction Rep, Titles, Badges & Collection Log.',
      'RESET Each Run: Skill levels (start at headstart level), Gold, non-Eternal gear, unspent Bounty Marks, Bounty Gear, Phoenix Ward, Combat Tomes & Bounty Streak.',
      'Rebirth Trials add voluntary modifiers (like Ironclad) for extra Ascension Shards on your next Ascend.',
    ],
  },
];

export interface WikiSearchResults {
  items: ItemDef[];
  monsters: WikiMonsterEntry[];
  actions: ActionDef[];
  pets: PetDef[];
  jewels: SocketJewelDef[];
  races: RaceDef[];
  mechanics: WikiMechanicEntry[];
}

export function searchWiki(
  rawQuery: string,
  opts?: {
    hideSpoilers?: boolean;
    rebirthCount?: number;
    discoveredItems?: string[];
  },
): WikiSearchResults {
  const tokens = rawQuery
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  const matchAll = (haystack: string): boolean => {
    if (tokens.length === 0) return true;
    const lower = haystack.toLowerCase();
    return tokens.every((t) => lower.includes(t));
  };

  const hideSpoilers = Boolean(opts?.hideSpoilers);
  const rebirthCount = opts?.rebirthCount ?? 0;
  const discovered = new Set(opts?.discoveredItems ?? []);

  const items = WIKI_BASE_ITEMS.filter((it) => {
    if (hideSpoilers && it.isPinnacle && !discovered.has(it.id)) return false;
    const srcText = getWikiItemSources(it.id)
      .slice(0, 6)
      .map((s) => `${s.label} ${s.detail}`)
      .join(' ');
    return matchAll(`${it.name} ${it.id} ${it.kind} ${it.rarity} ${it.slot ?? ''} ${it.description ?? ''} ${srcText}`);
  });

  const monsters = WIKI_MONSTERS.filter((m) => {
    if (hideSpoilers && rebirthCount === 0 && m.rebirthReq > 0) return false;
    const dropNames = m.drops.map((d) => d.itemName).join(' ');
    return matchAll(`${m.name} ${m.zoneName} ${m.style} ${m.weakTo} ${m.kind} ${dropNames}`);
  });

  const actions = ACTIONS.filter((a) => {
    const skName = SKILLS[a.skillId]?.name ?? a.skillId;
    const outs = a.outputs.map((o) => ITEMS[o.itemId]?.name ?? o.itemId).join(' ');
    const ins = (a.inputs ?? []).map((i) => ITEMS[i.itemId]?.name ?? i.itemId).join(' ');
    return matchAll(`${a.name} ${skName} ${a.category ?? ''} ${a.description ?? ''} ${outs} ${ins}`);
  });

  const pets = PETS.filter((p) =>
    matchAll(`${p.name} ${p.sourceLabel} ${p.sourceType} ${p.passiveLabel} ${p.companionSkillName}`),
  );

  const jewels = SOCKET_JEWELS.filter((j) =>
    matchAll(`${j.name} ${j.family} ${j.rarity} ${j.summary}`),
  );

  const races = RACE_LIST.filter((r) =>
    matchAll(`${r.name} ${r.title} ${r.bonusLabel} ${r.lore}`),
  );

  const mechanics = WIKI_MECHANICS.filter((me) =>
    matchAll(`${me.title} ${me.category} ${me.summary} ${me.tags.join(' ')} ${me.bullets.join(' ')}`),
  );

  return { items, monsters, actions, pets, jewels, races, mechanics };
}

export const WIKI_COUNTS = {
  items: WIKI_BASE_ITEMS.length,
  monsters: WIKI_MONSTERS.length,
  actions: ACTIONS.length,
  pets: PETS.length,
  jewels: SOCKET_JEWELS.length,
  races: RACE_LIST.length,
  dungeons: DUNGEONS.length,
  mechanics: WIKI_MECHANICS.length,
};
