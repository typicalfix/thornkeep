export const GITHUB_REPO_URL = 'https://github.com/typicalfix/thornkeep';

export const CREATOR_INFO = {
  name: 'typicalfix',
  project: 'Thornkeep: Age of Embers',
  tagline: 'A 100% offline dark-fantasy idle RPG — zero ads, zero pay-to-win, zero telemetry.',
};

export interface SpecialThanksEntry {
  name: string;
  role: string;
}

export const SPECIAL_THANKS_NOTE =
  'Huge thanks for playtesting, thoughtful feedback, and helping shape Thornkeep into a better game.';

export const SPECIAL_THANKS: SpecialThanksEntry[] = [
  { name: 'Mayanethics', role: 'Beta Testing, Balance & Feedback' },
  { name: 'Vamury', role: 'Beta Testing, Balance & Feedback' },
];

export const TECH_CREDITS = [
  { name: 'Electron 35', role: 'Native Windows & Linux desktop shell' },
  { name: 'React 18 & TypeScript 5.7', role: 'UI & strict typed game engine' },
  { name: 'Three.js (WebGL2)', role: 'HD-2.5D animated combat arena' },
  { name: 'Zustand 5', role: 'Reactive state store' },
  { name: 'Vite 6 & Vitest 3', role: 'Build tooling & automated test suite' },
  { name: 'Lucide Icons', role: 'Crisp vector UI iconography' },
];
