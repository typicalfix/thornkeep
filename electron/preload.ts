import { contextBridge, ipcRenderer, webFrame } from 'electron';

export interface SaveSlotSummary {
  slot: number;
  exists: boolean;
  updatedAt?: number;
  size?: number;
  characterName?: string;
  totalLevel?: number;
  combatLevel?: number;
  rebirthCount?: number;
  gold?: number;
  totalPlaytimeMs?: number;
  activeOpenPlaytimeMs?: number;
  gameMode?: string;
  hardcoreFallen?: boolean;
  activeTitleId?: string | null;
  pinnedBadgeIds?: string[];
  characterAppearance?: unknown;
  raceId?: string | null;
}

const thornkeepNative = {
  isElectron: true,
  saveSlot: (slot: number, json: string) =>
    ipcRenderer.invoke('thornkeep:save-slot', slot, json) as Promise<{
      ok: boolean;
      path?: string;
      error?: string;
    }>,
  loadSlot: (slot: number) =>
    ipcRenderer.invoke('thornkeep:load-slot', slot) as Promise<{
      ok: boolean;
      data: string | null;
      recoveredFromBackup?: boolean;
      error?: string;
    }>,
  listSlots: () =>
    ipcRenderer.invoke('thornkeep:list-slots') as Promise<SaveSlotSummary[]>,
  deleteSlot: (slot: number) =>
    ipcRenderer.invoke('thornkeep:delete-slot', slot) as Promise<{
      ok: boolean;
      error?: string;
    }>,
  loadExclusives: () =>
    ipcRenderer.invoke('thornkeep:load-exclusives') as Promise<{
      ok: boolean;
      ids: string[];
    }>,
  saveExclusives: (ids: string[]) =>
    ipcRenderer.invoke('thornkeep:save-exclusives', ids) as Promise<{
      ok: boolean;
      error?: string;
    }>,
  updateTrayStatus: (tooltip: string) =>
    ipcRenderer.invoke('thornkeep:update-tray-status', tooltip) as Promise<{
      ok: boolean;
    }>,
  setMinimizeToTray: (enabled: boolean) =>
    ipcRenderer.invoke('thornkeep:set-minimize-to-tray', enabled) as Promise<{
      ok: boolean;
    }>,
  notifyNative: (title: string, body: string) =>
    ipcRenderer.invoke('thornkeep:notify-native', title, body) as Promise<{
      ok: boolean;
      error?: string;
    }>,
  openSavesFolder: () =>
    ipcRenderer.invoke('thornkeep:open-saves-folder') as Promise<{
      ok: boolean;
      path: string;
    }>,
  getAppInfo: () =>
    ipcRenderer.invoke('thornkeep:get-app-info') as Promise<{
      version: string;
      platform: string;
      savesDir: string;
      isPackaged: boolean;
    }>,
  checkUpdates: () =>
    ipcRenderer.invoke('thornkeep:check-updates') as Promise<{
      ok: boolean;
      latestTag?: string;
      releaseUrl?: string;
      downloadUrl?: string;
      assetName?: string;
      assetSize?: number;
      expectedSha256?: string;
      canAutoReplace?: boolean;
      publishedAt?: string;
      error?: string;
    }>,
  downloadAndApplyUpdate: (payload: {
    downloadUrl: string;
    assetName: string;
    expectedSha256?: string;
  }) =>
    ipcRenderer.invoke('thornkeep:download-apply-update', payload) as Promise<{
      ok: boolean;
      mode?: 'auto_relaunch' | 'downloaded_folder';
      targetPath?: string;
      error?: string;
    }>,
  onUpdateProgress: (
    cb: (p: { stage: string; receivedBytes: number; totalBytes: number; pct: number; message?: string }) => void,
  ) => {
    const handler = (
      _e: Electron.IpcRendererEvent,
      p: { stage: string; receivedBytes: number; totalBytes: number; pct: number; message?: string },
    ) => cb(p);
    ipcRenderer.on('thornkeep:update-progress', handler);
    return () => ipcRenderer.removeListener('thornkeep:update-progress', handler);
  },
  setZoomFactor: (factor: number) => {
    const clamped = Math.max(0.65, Math.min(1.8, Number(factor) || 1));
    webFrame.setZoomFactor(clamped);
  },
  getZoomFactor: () => webFrame.getZoomFactor(),
  openExternal: (url: string) =>
    ipcRenderer.invoke('thornkeep:open-external', url) as Promise<{
      ok: boolean;
      error?: string;
    }>,
  onRequestSave: (cb: () => void) => {
    const handler = () => cb();
    ipcRenderer.on('thornkeep:request-save', handler);
    return () => ipcRenderer.removeListener('thornkeep:request-save', handler);
  },
  notifySaveComplete: () => {
    ipcRenderer.send('thornkeep:save-complete');
  },
};

contextBridge.exposeInMainWorld('thornkeepNative', thornkeepNative);
