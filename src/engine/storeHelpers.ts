import { ITEMS } from '../data/items';
import { recordTreasureClueProgress } from '../data/treasureMaps';
import { CHALLENGES, getChallengeProgress } from '../data/rebirthMechanics';
import { ACHIEVEMENTS, getQuestProgress, QUESTS } from '../data/realmSystems';
import type {
  AdventureLogEntry,
  ComputedModifiers,
  FactionId,
  GameState,
  SkillId,
} from '../types/game';
import {
  addItemToBank,
  addSkillXp,
  harvestPlotInternal,
  type TickEvents,
} from './skillEngine';
import { soundEngine } from './soundEngine';

export function inferLogCategory(title: string): AdventureLogEntry['category'] {
  const t = title.toLowerCase();
  if (
    t.includes('drop') ||
    t.includes('shiny') ||
    t.includes('eternal') ||
    t.includes('pinnacle') ||
    t.includes('opened') ||
    t.includes('chest') ||
    t.includes('goblin') ||
    t.includes('lucky find') ||
    t.includes('jackpot') ||
    t.includes('pet')
  ) {
    return 'drop';
  }
  if (
    t.includes('fell') ||
    t.includes('slayer') ||
    t.includes('boss') ||
    t.includes('floor') ||
    t.includes('dungeon') ||
    t.includes('caught') ||
    t.includes('trap')
  ) {
    return 'combat';
  }
  if (
    t.includes('event:') ||
    t.includes('claimed:') ||
    t.includes('daily') ||
    t.includes('frenzy') ||
    t.includes('shrine') ||
    t.includes('quest') ||
    t.includes('rebirth') ||
    t.includes('achievement') ||
    t.includes('level') ||
    t.includes('oath') ||
    t.includes('sworn')
  ) {
    return 'event';
  }
  return 'skilling';
}

export function cloneTickState(s: GameState): GameState {
  const skills: GameState['skills'] = { ...s.skills };
  for (const k of Object.keys(skills) as SkillId[]) {
    skills[k] = { ...skills[k] };
  }
  return {
    ...s,
    skills,
    equipmentSets: [
      { ...s.equipmentSets[0] },
      { ...s.equipmentSets[1] },
      { ...s.equipmentSets[2] },
      { ...s.equipmentSets[3] },
    ],
    activeBlessing: null,
    itemRefinement: { ...(s.itemRefinement ?? {}) },
    lockedItems: { ...(s.lockedItems ?? {}) },
    petBondXp: { ...(s.petBondXp ?? {}) },
    bankPlaceholders: [...(s.bankPlaceholders ?? [])],
    inventory: { ...s.inventory },
    lootBox: { ...s.lootBox },
    bank: { ...s.bank },
    activePotionCharges: { ...s.activePotionCharges },
    activeTask: s.activeTask ? { ...s.activeTask } : null,
    combatDefenceSplitByStyle: s.combatDefenceSplitByStyle ? { ...s.combatDefenceSplitByStyle } : undefined,
    activeCombat: s.activeCombat ? { ...s.activeCombat, recentLogs: [...s.activeCombat.recentLogs] } : null,
    slayerTask: s.slayerTask ? { ...s.slayerTask } : null,
    slayerTasksByTier: s.slayerTasksByTier
      ? Object.fromEntries(
          Object.entries(s.slayerTasksByTier).map(([k, v]) => [k, v ? { ...v } : v]),
        )
      : undefined,
    monsterKills: { ...s.monsterKills },
    bossKills: { ...s.bossKills },
    bossFirstCleared: { ...s.bossFirstCleared },
    dungeonCheckpoints: { ...s.dungeonCheckpoints },
    dungeonBestFloors: { ...s.dungeonBestFloors },
    dungeonClaimedMilestones: { ...s.dungeonClaimedMilestones },
    miningOreHp: { ...s.miningOreHp },
    miningOreRespawnMs: { ...s.miningOreRespawnMs },
    cultivatingPlots: s.cultivatingPlots.map((p) => ({ ...p })),
    incubatorSlots: s.incubatorSlots ? s.incubatorSlots.map((sl) => ({ ...sl })) : undefined,
    beastExpeditions: s.beastExpeditions ? s.beastExpeditions.map((sl) => ({ ...sl })) : undefined,
    personalRecords: s.personalRecords
      ? { ...s.personalRecords, fastestBossKillMs: { ...(s.personalRecords.fastestBossKillMs ?? {}) } }
      : undefined,
    skillActionCounts: s.skillActionCounts ? { ...s.skillActionCounts } : undefined,
    eggDupeStreak: s.eggDupeStreak ? { ...s.eggDupeStreak } : undefined,
    awakenedPets: s.awakenedPets ? [...s.awakenedPets] : undefined,
    unlockedStylePerks: s.unlockedStylePerks ? [...s.unlockedStylePerks] : undefined,
    bossRushMilestonesClaimed: s.bossRushMilestonesClaimed ? [...s.bossRushMilestonesClaimed] : undefined,
    merchantPurchases: s.merchantPurchases ? { ...s.merchantPurchases } : undefined,
    tavernBoard: s.tavernBoard
      ? {
          ...s.tavernBoard,
          dailies: s.tavernBoard.dailies.map((d) => ({ ...d, rewards: { ...d.rewards } })),
          weeklies: s.tavernBoard.weeklies.map((w) => ({ ...w, rewards: { ...w.rewards } })),
        }
      : undefined,
    petDryCounts: s.petDryCounts ? { ...s.petDryCounts } : undefined,
    notifiedTitleIds: s.notifiedTitleIds ? [...s.notifiedTitleIds] : undefined,
    unseenTitleIds: s.unseenTitleIds ? [...s.unseenTitleIds] : undefined,
    pinnedBadgeIds: s.pinnedBadgeIds ? [...s.pinnedBadgeIds] : undefined,
    notifiedBadgeIds: s.notifiedBadgeIds ? [...s.notifiedBadgeIds] : undefined,
    unseenBadgeIds: s.unseenBadgeIds ? [...s.unseenBadgeIds] : undefined,
    unlockedExclusiveIds: s.unlockedExclusiveIds ? [...s.unlockedExclusiveIds] : undefined,
    blessingPresets: s.blessingPresets
      ? Object.fromEntries(
          Object.entries(s.blessingPresets).map(([k, arr]) => [k, Array.isArray(arr) ? [...arr] : []]),
        )
      : undefined,
    notifiedProgressionUnlocks: s.notifiedProgressionUnlocks ? [...s.notifiedProgressionUnlocks] : undefined,
    factionRep: { ...s.factionRep },
    challengeStats: { ...(s.challengeStats ?? {}) },
    ownedPets: [...s.ownedPets],
    discoveredItems: [...s.discoveredItems],
    unlockedAchievements: [...s.unlockedAchievements],
    adventureLog: s.adventureLog ? [...s.adventureLog] : [],
    contracts: [],
    autoLootRules: {
      ...s.autoLootRules,
      gearByRarity: { ...s.autoLootRules.gearByRarity },
      itemOverrides: { ...s.autoLootRules.itemOverrides },
    },
  };
}

export function autoBuryExistingBones(
  state: GameState,
  mods: ComputedModifiers,
): { bones: number; prayer: number } {
  if (!state.autoBuryBonesEnabled || (state.qolUpgrades.qol_auto_bury ?? 0) < 1) return { bones: 0, prayer: 0 };
  let totalBones = 0;
  let totalPrayer = 0;
  const containers: Array<Record<string, number>> = [state.lootBox, state.inventory, state.bank];
  for (const bag of containers) {
    for (const id of Object.keys(bag)) {
      const it = ITEMS[id];
      if (!it || it.kind !== 'bone' || !it.prayerRestore) continue;
      if (bag === state.bank && state.lockedItems?.[id]) continue;
      const qty = Math.floor(bag[id] ?? 0);
      if (qty <= 0) continue;
      delete bag[id];
      const restore = Math.ceil(it.prayerRestore * 1.5 * 1.3) * qty;
      state.prayerPoints = Math.min(mods.maxPrayer, state.prayerPoints + restore);
      state.bonesOffered = (state.bonesOffered ?? 0) + qty;
      recordTreasureClueProgress(state, 'offer_bones', qty);
      addSkillXp(state, 'prayer', Math.floor(it.prayerRestore * 7.5 * qty * mods.skillXpMult('prayer')));
      totalBones += qty;
      totalPrayer += restore;
    }
  }
  return { bones: totalBones, prayer: totalPrayer };
}

export function autoSwitchMatchingFaction(
  state: GameState,
  opts: { skillId?: SkillId; isCombat?: boolean; isBoss?: boolean },
): FactionId | null {
  if ((state.qolUpgrades.qol_auto_faction ?? 0) < 1 || !state.autoFactionEnabled) return null;
  let target: FactionId = 'valen';
  if (opts.isBoss || opts.isCombat) {
    target = state.combatStyle === 'magic' ? 'nyx' : 'ignis';
  } else if (opts.skillId) {
    if (
      opts.skillId === 'woodcutting' ||
      opts.skillId === 'fishing' ||
      opts.skillId === 'hunting' ||
      opts.skillId === 'cultivating' ||
      opts.skillId === 'beastcraft'
    ) {
      target = 'thorne';
    } else if (opts.skillId === 'firemaking' || opts.skillId === 'alchemy' || opts.skillId === 'agility') {
      target = 'nyx';
    } else {
      target = 'valen';
    }
  }
  if (state.swornFaction === target) return null;
  state.swornFaction = target;
  return target;
}

export function syncMusicMood(state: GameState): void {
  const c = state.activeCombat;
  if (!c) {
    soundEngine.setMusicMood('explore');
  } else if (c.mode === 'boss' || (c.mode === 'dungeon' && (c.dungeonFloor ?? 0) % 10 === 0)) {
    soundEngine.setMusicMood('boss');
  } else {
    soundEngine.setMusicMood('combat');
  }

  if (state.settings.musicPlayMode === 'auto_zone') {
    if (c?.mode === 'boss') soundEngine.setMusicTrack('throne');
    else if (c?.zoneId === 'zone_woods' || (c?.mode === 'dungeon' && c.dungeonId === 'dg_woods')) soundEngine.setMusicTrack('woods');
    else if (c?.zoneId === 'zone_crypts' || (c?.mode === 'dungeon' && c.dungeonId === 'dg_echoes')) soundEngine.setMusicTrack('crypts');
    else if (c?.zoneId === 'zone_citadel' || (c?.mode === 'dungeon' && c.dungeonId === 'dg_bastion')) soundEngine.setMusicTrack('forge');
    else if (c?.zoneId === 'zone_drake_ridge' || (c?.mode === 'dungeon' && c.dungeonId === 'dg_drake_ridge')) soundEngine.setMusicTrack('frostpeak');
    else if (c?.zoneId === 'zone_void' || (c?.mode === 'dungeon' && c.dungeonId === 'dg_abyss')) soundEngine.setMusicTrack('void');
    else if (c?.zoneId === 'zone_sanctum' || (c?.mode === 'dungeon' && c.dungeonId === 'dg_sanctum')) soundEngine.setMusicTrack('astral');
    else if (c?.zoneId === 'zone_sundered_throne' || c?.zoneId === 'zone_abyssal_crucible' || (c?.mode === 'dungeon' && (c.dungeonId === 'dg_sundered_throne' || c.dungeonId === 'dg_abyssal_crucible'))) soundEngine.setMusicTrack('throne');
    else if (state.activeTask?.skillId === 'fishing') soundEngine.setMusicTrack('harbor');
    else if (state.activeTask?.skillId === 'cooking') soundEngine.setMusicTrack('tavern');
    else if (state.activeTask?.skillId === 'thieving' || state.activeTask?.skillId === 'agility') {
      soundEngine.setMusicTrack('shadow');
    } else if (
      state.activeTask?.skillId === 'smithing' ||
      state.activeTask?.skillId === 'firemaking' ||
      state.activeTask?.skillId === 'salvaging'
    ) {
      soundEngine.setMusicTrack('forge');
    } else if (
      state.activeTask?.skillId === 'woodcutting' ||
      state.activeTask?.skillId === 'hunting' ||
      state.activeTask?.skillId === 'cultivating' ||
      state.activeTask?.skillId === 'beastcraft'
    ) {
      soundEngine.setMusicTrack('woods');
    } else if (state.activeTask?.skillId === 'alchemy' || state.activePrayers.length > 0) {
      soundEngine.setMusicTrack('citadel');
    } else {
      soundEngine.setMusicTrack('hearth');
    }
  }
}

export function checkAchievements(state: GameState, ev: TickEvents): void {
  const bestDg = Math.max(0, ...Object.values(state.dungeonBestFloors));
  const stats: Record<string, number> = {
    totalKills: state.totalKills,
    totalActionsCompleted: state.totalActionsCompleted,
    totalFarmHarvests: state.totalFarmHarvests,
    totalChestsOpened: state.totalChestsOpened,
    totalGoldEarned: state.totalGoldEarned,
    ownedPetsCount: state.ownedPets.length,
    discoveredItemsCount: state.discoveredItems.length,
    totalLevel: state.metaTotalLevel,
    bestDungeonFloor: bestDg,
    rebirthCount: state.rebirthCount,
  };
  for (const ach of ACHIEVEMENTS) {
    if (state.unlockedAchievements.includes(ach.id)) continue;
    if ((stats[ach.statKey] ?? 0) >= ach.target) {
      state.unlockedAchievements.push(ach.id);
      ev.sounds.push('levelup');
      ev.notifications.push({
        title: `Achievement: ${ach.title}`,
        body: `Reward: ${ach.bonusLabel}`,
        tone: 'gold',
        spriteKey: 'sys_factions',
      });
    }
  }
}

export function collectAllReadyInState(
  state: GameState,
  mods: ComputedModifiers,
  ev: TickEvents,
  rng: () => number,
): { plots: number; contracts: number; quests: number; challenges: number } {
  let plots = 0;
  for (const plot of state.cultivatingPlots) {
    if (plot.unlocked && plot.ready && harvestPlotInternal(state, plot, mods, ev, rng, state.autoReplantEnabled)) {
      plots += 1;
    }
  }

  const contracts = 0;

  let quests = 0;
  for (const q of QUESTS) {
    if (state.claimedQuests.includes(q.id)) continue;
    if (q.rebirthReq && state.rebirthCount < q.rebirthReq) continue;
    if (getQuestProgress(state, q) < q.target) continue;
    state.claimedQuests.push(q.id);
    if (q.rewardGold > 0) {
      state.gold += q.rewardGold;
      state.totalGoldEarned += q.rewardGold;
    }
    if (q.rewardSlayerCoins) state.slayerCoins += q.rewardSlayerCoins;
    if (q.rewardRebirthShards) state.rebirthShards += q.rewardRebirthShards;
    if (q.rewardItems) {
      for (const r of q.rewardItems) addItemToBank(state, r.itemId, r.qty, ev);
    }
    quests += 1;
  }

  let challenges = 0;
  if (!state.claimedChallenges) state.claimedChallenges = [];
  for (const ch of CHALLENGES) {
    if (state.claimedChallenges.includes(ch.id)) continue;
    if (ch.rebirthReq && state.rebirthCount < ch.rebirthReq) continue;
    if (getChallengeProgress(state, ch) < ch.target) continue;
    state.claimedChallenges.push(ch.id);
    if (ch.rewardGold > 0) {
      state.gold += ch.rewardGold;
      state.totalGoldEarned += ch.rewardGold;
    }
    if (ch.rewardRebirthShards) state.rebirthShards += ch.rewardRebirthShards;
    if (ch.rewardItems) {
      for (const r of ch.rewardItems) addItemToBank(state, r.itemId, r.qty, ev);
    }
    challenges += 1;
  }

  return { plots, contracts, quests, challenges };
}
