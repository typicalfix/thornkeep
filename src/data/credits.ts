export const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/typicalfix';
export const GITHUB_REPO_URL = 'https://github.com/typicalfix/thornkeep';

export interface SupporterEntry {
  name: string;
  tier?: 'Patron' | 'Ember Supporter' | 'Beta Tester';
  note?: string;
}

export const CREATOR_INFO = {
  name: 'typicalfix',
  project: 'Thornkeep: Age of Embers',
  tagline: 'A 100% offline dark-fantasy idle RPG built for the community — zero ads, zero pay-to-win, zero telemetry.',
};

// Add supporters here whenever someone contributes via Buy Me a Coffee, PRs, or bug reports!
export const SUPPORTERS: SupporterEntry[] = [
  { name: 'Thornkeep Beta Community', tier: 'Beta Tester', note: 'Playtesting, balance feedback & bug hunting' },
];

export const TECH_CREDITS = [
  { name: 'Electron 35', role: 'Native Windows & Linux desktop shell' },
  { name: 'React 18 & TypeScript 5.7', role: 'UI & strict typed game engine' },
  { name: 'Three.js (WebGL2)', role: 'HD-2.5D animated combat arena' },
  { name: 'Zustand 5', role: 'Reactive state store' },
  { name: 'Vite 6 & Vitest 3', role: 'Build tooling & automated test suite' },
  { name: 'Lucide Icons', role: 'Crisp vector UI iconography' },
];
