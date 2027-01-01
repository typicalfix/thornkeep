import changelogRaw from '../../CHANGELOG.md?raw';
import type { GameState } from '../types/game';
import { APP_VERSION } from './version';

export interface ChangelogBullet {
  lead?: string;
  text: string;
}

export interface ChangelogSection {
  title: string;
  items: ChangelogBullet[];
}

export interface ChangelogRelease {
  version: string;
  date: string;
  summaryLead?: string;
  summaryText?: string;
  sections: ChangelogSection[];
}

const LAST_SEEN_STORAGE_KEY = 'thornkeep_last_seen_changelog_v1';

function splitLeadingBold(line: string): { lead?: string; text: string } {
  const m = line.match(/^\*\*([^*]+?):\*\*\s*(.+)$/) ?? line.match(/^\*\*([^*]+?)\*\*:\s*(.+)$/);
  if (m) {
    return { lead: m[1].trim(), text: m[2].trim() };
  }
  return { text: line.trim() };
}

export function parseChangelogMarkdown(raw: string, maxReleases = 6): ChangelogRelease[] {
  const normalized = raw.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const releases: ChangelogRelease[] = [];

  let currentRelease: ChangelogRelease | null = null;
  let currentSection: ChangelogSection | null = null;
  let skipCurrentSection = false;

  const flushRelease = () => {
    if (!currentRelease) return;
    currentRelease.sections = currentRelease.sections.filter((s) => s.items.length > 0);
    releases.push(currentRelease);
    currentRelease = null;
    currentSection = null;
    skipCurrentSection = false;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line === '---') continue;

    const releaseMatch = line.match(/^##\s+\[([^\]]+)\]\s*(?:—|-+)\s*(.+)$/);
    if (releaseMatch) {
      flushRelease();
      if (releases.length >= maxReleases) break;
      currentRelease = {
        version: releaseMatch[1].trim(),
        date: releaseMatch[2].trim(),
        sections: [],
      };
      continue;
    }

    if (!currentRelease) continue;

    const sectionMatch = line.match(/^###\s+(.+)$/);
    if (sectionMatch) {
      const title = sectionMatch[1].trim();
      skipCurrentSection = /^verification$/i.test(title);
      if (skipCurrentSection) {
        currentSection = null;
      } else {
        currentSection = { title, items: [] };
        currentRelease.sections.push(currentSection);
      }
      continue;
    }

    if (skipCurrentSection) continue;

    if (line.startsWith('>')) {
      const summaryBody = line.replace(/^>\s*/, '').trim();
      if (summaryBody && !currentRelease.summaryText && !currentRelease.summaryLead) {
        const parsed = splitLeadingBold(summaryBody);
        currentRelease.summaryLead = parsed.lead;
        currentRelease.summaryText = parsed.text;
      }
      continue;
    }

    if (line.startsWith('- ')) {
      const bulletBody = line.slice(2).trim();
      if (!bulletBody) continue;
      if (!currentSection) {
        currentSection = { title: 'Changes', items: [] };
        currentRelease.sections.push(currentSection);
      }
      currentSection.items.push(splitLeadingBold(bulletBody));
    }
  }

  flushRelease();
  return releases.slice(0, maxReleases);
}

export const CHANGELOG_RELEASES: ChangelogRelease[] = parseChangelogMarkdown(changelogRaw, 6);
export const LATEST_CHANGELOG: ChangelogRelease | null = CHANGELOG_RELEASES[0] ?? null;

export function getLastSeenChangelogFromStorage(): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const val = localStorage.getItem(LAST_SEEN_STORAGE_KEY);
    return val && val.trim() ? val.trim() : null;
  } catch {
    return null;
  }
}

export function setLastSeenChangelogInStorage(version: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(LAST_SEEN_STORAGE_KEY, version);
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

export function hasUnseenChangelog(state: GameState, currentVersion = APP_VERSION): boolean {
  if (!state.characterCreated || !LATEST_CHANGELOG) return false;
  if (state.settings.lastSeenChangelogVersion === currentVersion) return false;
  if (getLastSeenChangelogFromStorage() === currentVersion) return false;
  return true;
}
