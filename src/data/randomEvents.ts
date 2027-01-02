import type { ActiveRandomEvent, GameState } from '../types/game';

export const RANDOM_EVENT_DURATION_MS = 45_000;

export function rollRandomEvent(state: GameState, nowMs = Date.now(), rng = Math.random): ActiveRandomEvent {
  const scale = 1 + Math.max(0, state.metaTotalLevel - 20) / 80 + state.rebirthCount * 0.5;
  const pick = Math.floor(rng() * 8);
  const expiresAtMs = nowMs + RANDOM_EVENT_DURATION_MS;
  const uid = `re_${nowMs}_${Math.floor(rng() * 10000)}`;

  switch (pick) {
    case 0: {
      const gold = Math.floor((350 + rng() * 450) * scale);
      return {
        id: uid,
        title: 'Wandering Peddler',
        description: 'A cloaked merchant drops a coin purse as he flees the mist!',
        spriteKey: 'item_gold',
        tone: 'gold',
        rewardLabel: `+${gold.toLocaleString()} Gold`,
        gold,
        expiresAtMs,
      };
    }
    case 1: {
      const chestId = state.metaCombatLevel >= 75 ? 'chest_void' : state.metaCombatLevel >= 45 ? 'chest_ashen' : state.metaCombatLevel >= 20 ? 'chest_crypt' : 'chest_wood';
      return {
        id: uid,
        title: 'Lost Reliquary',
        description: 'A glowing coffer washed up along the edge of your path!',
        spriteKey: 'item_chest',
        tone: 'violet',
        rewardLabel: `1× ${chestId === 'chest_void' ? 'Void' : chestId === 'chest_ashen' ? 'Ashen' : chestId === 'chest_crypt' ? 'Crypt' : 'Bandit'} Chest`,
        itemId: chestId,
        itemQty: 1,
        expiresAtMs,
      };
    }
    case 2: {
      const stones = Math.max(1, Math.floor(1 + state.rebirthCount * 0.5 + (state.metaTotalLevel >= 300 ? 1 : 0)));
      return {
        id: uid,
        title: 'Fallen Meteor',
        description: 'A star-hot shard impacts nearby, packed with Forge Stones!',
        spriteKey: 'item_gem',
        tone: 'gold',
        rewardLabel: `+${stones} Refinement Stone${stones > 1 ? 's' : ''}`,
        itemId: 'mat_refine_stone',
        itemQty: stones,
        expiresAtMs,
      };
    }
    case 3:
      return {
        id: uid,
        title: 'Mysterious Shrine',
        description: 'Ancient embers pulse inside a mossy shrine — supercharge Ember Surge!',
        spriteKey: 'skill_firemaking',
        tone: 'gold',
        rewardLabel: '+60% Ember Surge Charge',
        frenzyCharge: 60,
        expiresAtMs,
      };
    case 4: {
      const sc = Math.floor((53 + rng() * 68) * (1 + state.metaCombatLevel / 60));
      return {
        id: uid,
        title: "Bounty Hunter's Cache",
        description: 'A fallen tracker left behind unclaimed Bounty Marks.',
        spriteKey: 'skill_slayer',
        tone: 'crimson',
        rewardLabel: `+${sc} Bounty Marks`,
        slayerCoins: sc,
        expiresAtMs,
      };
    }
    case 5: {
      const gold = Math.floor((600 + rng() * 500) * scale);
      const dust = Math.max(8, Math.floor(10 * (1 + state.rebirthCount * 0.4)));
      return {
        id: uid,
        title: 'Gilded Stag',
        description: 'A shimmering stag darts past, shedding Ember Dust & gold!',
        spriteKey: 'pet_moss_stag',
        tone: 'emerald',
        rewardLabel: `+${dust} Ember Dust & +${gold.toLocaleString()}g`,
        gold,
        itemId: 'ess_ember_dust',
        itemQty: dust,
        expiresAtMs,
      };
    }
    case 6: {
      const itemId = state.metaTotalLevel >= 400 ? 'mat_void_crystal' : 'mat_emerald';
      const qty = itemId === 'mat_void_crystal' ? 1 : 2;
      return {
        id: uid,
        title: 'Golden Vein Spark',
        description: 'A dazzling crystal seam cracked open beside your camp!',
        spriteKey: itemId === 'mat_void_crystal' ? 'item_void_crystal' : 'item_gem',
        tone: 'violet',
        rewardLabel: `+${qty}× ${itemId === 'mat_void_crystal' ? 'Void Crystal' : 'Cut Emerald'}`,
        itemId,
        itemQty: qty,
        expiresAtMs,
      };
    }
    default: {
      const gold = Math.floor((500 + rng() * 500) * scale);
      return {
        id: uid,
        title: 'Treasure Sprite',
        description: 'Catch the giggling sprite before it vanishes into the veil!',
        spriteKey: 'pet_golden_scarab',
        tone: 'emerald',
        rewardLabel: `+${gold.toLocaleString()}g & +35% Ember Surge Charge`,
        gold,
        frenzyCharge: 35,
        expiresAtMs,
      };
    }
  }
}
