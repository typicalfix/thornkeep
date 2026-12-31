import type { ContractDef, ContractState, GameState } from '../types/game';
import { isBeastcraftUnlocked } from './beastcraft';

const CONTRACT_TEMPLATES: Array<{
  kind: ContractDef['kind'];
  title: (target: number) => string;
  baseTarget: number;
  baseGold: number;
  chest?: boolean;
}> = [
  { kind: 'mine', title: (t) => `Mine ${t} Ores`, baseTarget: 14, baseGold: 260 },
  { kind: 'chop', title: (t) => `Chop ${t} Logs`, baseTarget: 16, baseGold: 240 },
  { kind: 'smelt', title: (t) => `Smelt ${t} Bars`, baseTarget: 12, baseGold: 320, chest: true },
  { kind: 'fish', title: (t) => `Catch ${t} Fish`, baseTarget: 14, baseGold: 260 },
  { kind: 'cook', title: (t) => `Cook ${t} Meals`, baseTarget: 12, baseGold: 300 },
  { kind: 'craft', title: (t) => `Forge or Craft ${t} Items`, baseTarget: 10, baseGold: 360, chest: true },
  { kind: 'kill', title: (t) => `Slay ${t} Monsters`, baseTarget: 12, baseGold: 420, chest: true },
  { kind: 'harvest', title: (t) => `Harvest ${t} Plots`, baseTarget: 2, baseGold: 350 },
  { kind: 'chest', title: (t) => `Open ${t} Chest${t > 1 ? 's' : ''}`, baseTarget: 2, baseGold: 380 },
  { kind: 'steal', title: (t) => `Pull Off ${t} Heists`, baseTarget: 12, baseGold: 340, chest: true },
  { kind: 'tame', title: (t) => `Tame ${t} Beasts`, baseTarget: 12, baseGold: 320 },
];

let contractSeq = 1;

export function rollContract(state: GameState, excludeKinds: ContractDef['kind'][] = []): ContractState {
  const beastOk = isBeastcraftUnlocked(state);
  const pool = CONTRACT_TEMPLATES.filter((t) => !excludeKinds.includes(t.kind) && (t.kind !== 'tame' || beastOk));
  const tpl = pool[Math.floor(Math.random() * pool.length)] ?? CONTRACT_TEMPLATES[0];

  const lvlScale = 1 + Math.max(0, state.metaTotalLevel - 20) / 140;
  const target = tpl.kind === 'chest' || tpl.kind === 'harvest'
    ? Math.max(1, Math.min(8, Math.round(tpl.baseTarget * (0.85 + lvlScale * 0.3))))
    : Math.max(5, Math.round(tpl.baseTarget * (0.85 + lvlScale * 0.45)));

  const rewardGold = Math.floor(tpl.baseGold * Math.pow(lvlScale, 1.65) * (1 + state.rebirthCount * 0.45));

  let rewardItemId: string | undefined;
  let rewardItemQty = 1;
  if (tpl.chest) {
    if (state.metaCombatLevel >= 80) rewardItemId = 'chest_void';
    else if (state.metaCombatLevel >= 55) rewardItemId = 'chest_ashen';
    else if (state.metaCombatLevel >= 25) rewardItemId = 'chest_crypt';
    else rewardItemId = 'chest_wood';
  } else if (Math.random() < 0.45) {
    rewardItemId = 'mat_refine_stone';
    rewardItemQty = state.metaTotalLevel >= 300 ? 2 : 1;
  }

  return {
    id: `ct_${Date.now()}_${contractSeq++}`,
    kind: tpl.kind,
    title: tpl.title(target),
    target,
    rewardGold,
    rewardItemId,
    rewardItemQty,
    rewardSurge: 25,
    progress: 0,
    claimed: false,
  };
}

export function createInitialContracts(state: GameState): ContractState[] {
  const out: ContractState[] = [];
  for (let i = 0; i < 3; i++) {
    out.push(rollContract(state, out.map((c) => c.kind)));
  }
  return out;
}

export function advanceContracts(state: GameState, kind: ContractDef['kind'], amount = 1): void {
  if (!state.contracts || amount <= 0) return;
  for (const c of state.contracts) {
    if (c.claimed || c.kind !== kind) continue;
    c.progress = Math.min(c.target, c.progress + amount);
  }
}
