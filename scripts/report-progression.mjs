import esbuild from 'esbuild';

const virtualEntry = `
import {
  ACTION_PROGRESSION_REPORTS,
  LEGACY_ACTION_LEVEL_REQS,
} from './src/data/actions';
import {
  AGILITY_PROGRESSION_REPORT,
  LEGACY_AGILITY_TRIAL_LEVEL_REQS,
} from './src/data/agilityTrials';
import { CULTIVATING_PROGRESSION_REPORT } from './src/data/items';
import {
  getMetaProgressionXpMultiplier,
  solveDynamicTierUnlocks,
} from './src/engine/progressionCurve';
import { xpForLevel } from './src/data/xp';

function fmtHrs(sec) {
  if (sec === null || sec === undefined) return '   -   ';
  const h = sec / 3600;
  if (h >= 1) return h.toFixed(2).padStart(6) + 'h';
  const m = sec / 60;
  return m.toFixed(1).padStart(6) + 'm';
}

function renderTrack(title, report, legacyMap) {
  const syncNote = report.syncedFromTrack ? \` [synced to \${report.syncedFromTrack}]\` : '';
  console.log(\`\\n=== \${title} (N=\${report.tierCount}, seed=0x\${report.seed.toString(16).padStart(8, '0')})\${syncNote} ===\`);
  console.log('Tier | Name                           |  XP/act |    Dur |  Eff XP/s | OldLv | BaseLv | RandLv (Delta) |  BaseTime |  RandTime');
  console.log('-----+--------------------------------+---------+--------+-----------+-------+--------+----------------+-----------+----------');
  for (const t of report.tiers) {
    const oldLv = legacyMap && legacyMap[t.id] !== undefined ? String(legacyMap[t.id]) : (t.legacyLevelReq ?? '-').toString();
    const delta = t.displacementLevels === 0 ? ' 0' : (t.displacementLevels > 0 ? \`+\${t.displacementLevels}\` : String(t.displacementLevels));
    const idxStr = String(t.tierIndex + 1).padStart(4);
    const nameStr = t.label.slice(0, 30).padEnd(30);
    const xpStr = String(t.xpPerAction).padStart(7);
    const durStr = (t.durationMs >= 10000 ? \`\${Math.round(t.durationMs / 1000)}s\` : \`\${(t.durationMs / 1000).toFixed(2)}s\`).padStart(6);
    const rateStr = t.effectiveXpPerSec.toFixed(1).padStart(9);
    const oldStr = oldLv.padStart(5);
    const baseStr = String(t.baseUnlockLevel).padStart(6);
    const randStr = \`\${String(t.randomizedUnlockLevel).padStart(3)} (\${delta.padStart(3)})\`.padStart(14);
    console.log(\`\${idxStr} | \${nameStr} | \${xpStr} | \${durStr} | \${rateStr} | \${oldStr} | \${baseStr} | \${randStr} | \${fmtHrs(t.baseTimeFromPrevSec)} | \${fmtHrs(t.randomizedTimeFromPrevSec)}\`);
  }
  const cvBase = report.baseMeanSec > 0 ? ((report.baseStdDevSec / report.baseMeanSec) * 100).toFixed(1) : '0.0';
  const cvRand = report.randMeanSec > 0 ? ((report.randStdDevSec / report.randMeanSec) * 100).toFixed(1) : '0.0';
  console.log(
    \`Summary: Base Avg=\${fmtHrs(report.baseMeanSec).trim()} (SD=\${fmtHrs(report.baseStdDevSec).trim()}, CV=\${cvBase}%) | \` +
    \`Rand Avg=\${fmtHrs(report.randMeanSec).trim()} (SD=\${fmtHrs(report.randStdDevSec).trim()}, CV=\${cvRand}%) | \` +
    \`Final->100: \${fmtHrs(report.finalTierToMaxBaseSec).trim()} / \${fmtHrs(report.finalTierToMaxRandSec).trim()} | \` +
    \`Range: Lv \${report.earliestUnlock}-\${report.latestUnlock}\`
  );
}

function renderAsciiCurve(title, report, legacyMap) {
  const width = 50; // 2 levels per column (1..100)
  const plotLine = (label, levels) => {
    const row = Array(width).fill('.');
    for (const lv of levels) {
      const col = Math.max(0, Math.min(width - 1, Math.round(((lv - 1) / 99) * (width - 1))));
      row[col] = row[col] === '.' ? '*' : '#';
    }
    return \`  \${label.padEnd(5)} |\${row.join('')}| \${JSON.stringify(levels)}\`;
  };
  const oldLvs = report.tiers.map((t) => (legacyMap && legacyMap[t.id] !== undefined ? legacyMap[t.id] : t.legacyLevelReq ?? 1));
  const baseLvs = report.tiers.map((t) => t.baseUnlockLevel);
  const randLvs = report.tiers.map((t) => t.randomizedUnlockLevel);
  console.log(\`\\n[\${title}]  Lv 1\${' '.repeat(width - 12)}Lv 100\`);
  if (oldLvs.some((v) => v > 1) || !title.includes('Cultivating')) {
    console.log(plotLine('OLD', oldLvs));
  }
  console.log(plotLine('BASE', baseLvs));
  console.log(plotLine('RAND', randLvs));
}

console.log('======================================================================');
console.log('THORNKEEP DYNAMIC PROGRESSIVE-RAMP PROGRESSION REPORT (Early Ramp + Equal-Time Endgame)');
console.log('======================================================================');
console.log(\`XP Curve: Lv 1->2 = \${xpForLevel(2)} | Lv 10->11 = \${xpForLevel(11) - xpForLevel(10)} | Lv 50->51 = \${xpForLevel(51) - xpForLevel(50)} | Lv 99->100 = \${xpForLevel(100) - xpForLevel(99)} | Total Lv 100 = \${xpForLevel(100).toLocaleString()}\`);
console.log(\`Meta-XP Bonus Model (solver-only): Lv 1 = \${getMetaProgressionXpMultiplier(1).toFixed(2)}x | Lv 43 = \${getMetaProgressionXpMultiplier(43).toFixed(2)}x | Lv 85 = \${getMetaProgressionXpMultiplier(85).toFixed(2)}x | Lv 100 = \${getMetaProgressionXpMultiplier(100).toFixed(2)}x\`);

const trackOrder = [
  'woodcutting',
  'firemaking',
  'mining',
  'smithing',
  'fishing',
  'cooking',
  'hunting',
  'thieving',
  'fletching:Bows',
  'fletching:Tools',
  'crafting:Jewelry',
  'crafting:Staves',
  'crafting:Ranged Sets',
  'crafting:Magic Sets',
  'alchemy',
  'salvaging',
];

for (const key of trackOrder) {
  const rep = ACTION_PROGRESSION_REPORTS[key];
  if (!rep) continue;
  renderTrack(key.toUpperCase(), rep, LEGACY_ACTION_LEVEL_REQS);
}
renderTrack('AGILITY (TRIALS)', AGILITY_PROGRESSION_REPORT, LEGACY_AGILITY_TRIAL_LEVEL_REQS);
renderTrack('CULTIVATING (SEEDS, 2 PLOTS/TYPE)', CULTIVATING_PROGRESSION_REPORT, null);

console.log('\\n======================================================================');
console.log('ASCII UNLOCK CURVE COMPARISON (OLD vs BASE vs RAND)');
console.log('======================================================================');
for (const [label, rep, map] of [
  ['Woodcutting (8)', ACTION_PROGRESSION_REPORTS.woodcutting, LEGACY_ACTION_LEVEL_REQS],
  ['Mining (11)', ACTION_PROGRESSION_REPORTS.mining, LEGACY_ACTION_LEVEL_REQS],
  ['Thieving (13)', ACTION_PROGRESSION_REPORTS.thieving, LEGACY_ACTION_LEVEL_REQS],
  ['Agility (6)', AGILITY_PROGRESSION_REPORT, LEGACY_AGILITY_TRIAL_LEVEL_REQS],
  ['Cultivating (7)', CULTIVATING_PROGRESSION_REPORT, null],
]) {
  if (rep) renderAsciiCurve(label, rep, map);
}

console.log('\\n======================================================================');
console.log('DYNAMIC RECALCULATION PROOF (Add / Remove Tiers Automatically)');
console.log('======================================================================');

const wcBase = ACTION_PROGRESSION_REPORTS.woodcutting;
const wcPlus2 = solveDynamicTierUnlocks([
  ...wcBase.tiers.map((t) => ({ id: t.id, label: t.label, xpPerAction: t.xpPerAction, durationMs: t.durationMs })),
  { id: 'wc_star', label: 'Starwood Tree', xpPerAction: 1180, durationMs: 3900 },
  { id: 'wc_astral', label: 'Astralwood Tree', xpPerAction: 1750, durationMs: 4200 },
], { skillId: 'woodcutting', trackId: 'plus2' });
console.log(\`Woodcutting (N=8):   \${JSON.stringify(wcBase.tiers.map((t) => t.baseUnlockLevel))} (avg \${fmtHrs(wcBase.baseMeanSec).trim()})\`);
console.log(\`Woodcutting (+2=10): \${JSON.stringify(wcPlus2.tiers.map((t) => t.baseUnlockLevel))} (avg \${fmtHrs(wcPlus2.baseMeanSec).trim()})\`);

const minBase = ACTION_PROGRESSION_REPORTS.mining;
const minMinus2 = solveDynamicTierUnlocks(
  minBase.tiers.slice(0, -2).map((t) => ({ id: t.id, label: t.label, xpPerAction: t.xpPerAction, durationMs: t.durationMs })),
  { skillId: 'mining', trackId: 'minus2' },
);
console.log(\`Mining (N=11):       \${JSON.stringify(minBase.tiers.map((t) => t.baseUnlockLevel))} (avg \${fmtHrs(minBase.baseMeanSec).trim()})\`);
console.log(\`Mining (-2=9):       \${JSON.stringify(minMinus2.tiers.map((t) => t.baseUnlockLevel))} (avg \${fmtHrs(minMinus2.baseMeanSec).trim()})\`);

const makeSynth = (n) => Array.from({ length: n }, (_, i) => ({
  id: \`synth_\${i}\`,
  label: \`Tier \${i + 1}\`,
  xpPerAction: Math.round(25 * Math.pow(1.45, i)),
  durationMs: 1800 + i * 120,
}));
const s5 = solveDynamicTierUnlocks(makeSynth(5), { skillId: 'new_skill', trackId: 'n5' });
const s20 = solveDynamicTierUnlocks(makeSynth(20), { skillId: 'new_skill', trackId: 'n20' });
console.log(\`New Skill (N=5):     \${JSON.stringify(s5.tiers.map((t) => t.baseUnlockLevel))} (avg \${fmtHrs(s5.baseMeanSec).trim()}, SD \${fmtHrs(s5.baseStdDevSec).trim()})\`);
console.log(\`New Skill (N=20):    \${JSON.stringify(s20.tiers.map((t) => t.baseUnlockLevel))} (avg \${fmtHrs(s20.baseMeanSec).trim()}, SD \${fmtHrs(s20.baseStdDevSec).trim()})\`);
`;

const built = esbuild.buildSync({
  stdin: {
    contents: virtualEntry,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'node',
});

eval(built.outputFiles[0].text);
