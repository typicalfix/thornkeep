import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  nativeImage,
  net,
  Notification,
  shell,
  Tray,
} from 'electron';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;
let isFlushingSave = false;
let closeFlushDone = false;
let minimizeToTray = false;
let lastTrayTooltip = 'Thornkeep: Age of Embers';
let cachedWindowIcon: Electron.NativeImage | undefined | null = null;
const isSmokeTest = process.argv.includes('--smoke-test');

function logCrash(context: string, err: unknown): void {
  const detail = err instanceof Error ? err.stack || err.message : String(err);
  const line = `[${new Date().toISOString()}] [${context}] ${detail}\n`;
  try {
    console.error(line);
  } catch {
    // ignore console write errors
  }
  try {
    const dir = app.getPath('userData');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, 'crash.log'), line, 'utf-8');
  } catch {
    // never throw from crash logger
  }
}

process.on('uncaughtException', (err) => {
  logCrash('uncaughtException', err);
});

process.on('unhandledRejection', (reason) => {
  logCrash('unhandledRejection', reason);
});

if (process.env.THORNKEEP_DISABLE_GPU === '1' || process.argv.includes('--disable-gpu')) {
  app.disableHardwareAcceleration();
}

function getSavesDir(): string {
  const dir = path.join(app.getPath('userData'), 'saves');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

const MAX_SAVE_SLOTS = 5;

function getSlotPath(slot: number): string {
  const safeSlot = Math.max(1, Math.min(MAX_SAVE_SLOTS, Math.floor(Number(slot) || 1)));
  return path.join(getSavesDir(), `slot_${safeSlot}.json`);
}

function resolveAssetPath(...parts: string[]): string {
  const candidates = [
    path.join(process.resourcesPath, 'app.asar.unpacked', 'dist', ...parts),
    path.join(__dirname, '..', 'dist', ...parts),
    path.join(process.resourcesPath, 'app', 'dist', ...parts),
    path.join(__dirname, '..', 'public', ...parts),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

function createWindowIcon() {
  if (cachedWindowIcon !== null) return cachedWindowIcon;
  const order =
    process.platform === 'win32'
      ? ['app_icon.ico', 'app_icon.png']
      : ['app_icon.png', 'app_icon.ico'];
  for (const fileName of order) {
    const iconPath = resolveAssetPath('assets', 'sprites', 'branding', fileName);
    if (fs.existsSync(iconPath)) {
      const img = nativeImage.createFromPath(iconPath);
      if (!img.isEmpty()) {
        cachedWindowIcon = img;
        return img;
      }
    }
  }
  cachedWindowIcon = undefined;
  return undefined;
}

function readValidSaveFile(filePath: string): string | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf-8').trim();
    if (!raw) return null;
    JSON.parse(raw);
    return raw;
  } catch {
    return null;
  }
}

function replaceFileSafely(tmpPath: string, filePath: string): void {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      fs.renameSync(tmpPath, filePath);
      return;
    } catch (err) {
      lastErr = err;
    }
  }
  // Windows Defender / NTFS fallback: copy over directly, then clean up .tmp
  try {
    fs.copyFileSync(tmpPath, filePath);
    fs.rmSync(tmpPath, { force: true });
  } catch {
    throw lastErr;
  }
}

function flushSaveAndExit(quitApp: boolean): void {
  if (closeFlushDone) {
    if (quitApp) app.quit();
    else mainWindow?.destroy();
    return;
  }
  if (isFlushingSave) return;
  isFlushingSave = true;

  const finish = () => {
    closeFlushDone = true;
    isFlushingSave = false;
    if (quitApp) {
      isQuitting = true;
      app.quit();
    } else if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.destroy();
    }
  };

  if (!mainWindow || mainWindow.isDestroyed() || mainWindow.webContents.isDestroyed()) {
    finish();
    return;
  }

  let settled = false;
  const done = () => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    ipcMain.removeListener('thornkeep:save-complete', done);
    finish();
  };

  const timer = setTimeout(done, 2500);
  ipcMain.once('thornkeep:save-complete', done);
  try {
    mainWindow.webContents.send('thornkeep:request-save');
  } catch {
    done();
  }
}

function createTray(): void {
  if (tray) return;
  const icon = createWindowIcon();
  if (!icon) return;
  try {
    const trayIcon = process.platform === 'linux' ? icon : icon.resize({ width: 16, height: 16 });
    tray = new Tray(trayIcon);
    tray.setToolTip(lastTrayTooltip);

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Open Thornkeep',
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
          }
        },
      },
      {
        label: 'Save Now',
        click: () => {
          mainWindow?.webContents.send('thornkeep:request-save');
        },
      },
      { type: 'separator' },
      {
        label: 'Open Saves Folder',
        click: () => {
          shell.openPath(getSavesDir());
        },
      },
      { type: 'separator' },
      {
        label: 'Quit Thornkeep',
        click: () => {
          isQuitting = true;
          flushSaveAndExit(true);
        },
      },
    ]);

    tray.setContextMenu(contextMenu);
    tray.on('click', () => {
      if (!mainWindow) return;
      if (mainWindow.isVisible()) {
        mainWindow.focus();
      } else {
        mainWindow.show();
      }
    });
    tray.on('double-click', () => {
      if (!mainWindow) return;
      mainWindow.show();
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    });
  } catch {
    tray = null;
  }
}

function createMainWindow(): void {
  const icon = createWindowIcon();
  const isWin = process.platform === 'win32';
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    show: !isSmokeTest,
    backgroundColor: '#0b0e14',
    title: `Thornkeep: Age of Embers (v${app.getVersion()})`,
    icon,
    ...(isWin
      ? {
          titleBarStyle: 'hidden' as const,
          titleBarOverlay: {
            color: '#0d111a',
            symbolColor: '#d4a84f',
            height: 44,
          },
        }
      : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);

  // Security guards: deny popups and external navigations inside the app window
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    const isLocalDev = targetUrl.startsWith('http://127.0.0.1:5173') || targetUrl.startsWith('http://localhost:5173');
    const isLocalFile = targetUrl.startsWith('file://');
    if (!isLocalDev && !isLocalFile) {
      event.preventDefault();
    }
  });

  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    logCrash('render-process-gone', JSON.stringify(details));
    if (isSmokeTest) app.exit(1);
  });

  if (isSmokeTest) {
    let smokeErrors = 0;
    const watchdog = setTimeout(() => {
      logCrash('smoke-test', 'TIMEOUT waiting for root mount');
      app.exit(1);
    }, 25000);
    mainWindow.webContents.on('console-message', (_e, level, msg) => {
      if (level >= 3) {
        smokeErrors++;
        logCrash('smoke-test-console-error', msg);
      }
    });
    mainWindow.webContents.on('did-fail-load', (_e, code, desc) => {
      clearTimeout(watchdog);
      logCrash('smoke-test-did-fail-load', `${code}: ${desc}`);
      app.exit(1);
    });
    mainWindow.webContents.once('did-finish-load', () => {
      setTimeout(async () => {
        try {
          const ok = await mainWindow?.webContents.executeJavaScript(
            "Boolean(document.getElementById('root') && document.getElementById('root').childElementCount > 0)",
          );
          clearTimeout(watchdog);
          if (!ok || smokeErrors > 0) {
            logCrash('smoke-test', `FAIL (rootMounted=${Boolean(ok)}, consoleErrors=${smokeErrors})`);
            app.exit(1);
          } else {
            console.log('[smoke-test] PASS (root mounted, 0 console errors)');
            app.exit(0);
          }
        } catch (err) {
          clearTimeout(watchdog);
          logCrash('smoke-test', err);
          app.exit(1);
        }
      }, 1500);
    });
  }

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    void mainWindow.loadURL(devUrl);
  } else {
    void mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('close', (event) => {
    if (!isQuitting && minimizeToTray && tray) {
      event.preventDefault();
      mainWindow?.hide();
      return;
    }
    if (!closeFlushDone) {
      event.preventDefault();
      flushSaveAndExit(isQuitting);
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpcHandlers(): void {
  // Atomic JSON save IPC with NTFS-safe rename fallback + payload validation
  ipcMain.handle('thornkeep:save-slot', async (_event, slot: number, json: string) => {
    try {
      if (typeof json !== 'string' || json.length === 0 || json.length > 15_000_000) {
        return { ok: false, error: 'Invalid save payload size' };
      }
      JSON.parse(json);
      const filePath = getSlotPath(slot);
      const tmpPath = `${filePath}.tmp`;
      const bakPath = `${filePath}.bak`;

      fs.writeFileSync(tmpPath, json, 'utf-8');
      if (readValidSaveFile(filePath) !== null) {
        const bak2Path = `${filePath}.bak2`;
        const bak3Path = `${filePath}.bak3`;
        try {
          if (fs.existsSync(bak2Path)) fs.copyFileSync(bak2Path, bak3Path);
          if (fs.existsSync(bakPath)) fs.copyFileSync(bakPath, bak2Path);
        } catch {
          // keep rotating primary backup even if older rotation fails
        }
        fs.copyFileSync(filePath, bakPath);
      }
      replaceFileSafely(tmpPath, filePath);
      return { ok: true, path: filePath };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  });

  // Load with automatic JSON validation & rolling 3-backup (.bak, .bak2, .bak3) recovery
  ipcMain.handle('thornkeep:load-slot', async (_event, slot: number) => {
    try {
      const filePath = getSlotPath(slot);
      const primary = readValidSaveFile(filePath);
      if (primary !== null) {
        return { ok: true, data: primary };
      }
      for (const suffix of ['.bak', '.bak2', '.bak3']) {
        const bakPath = `${filePath}${suffix}`;
        const backup = readValidSaveFile(bakPath);
        if (backup !== null) {
          try {
            fs.copyFileSync(bakPath, filePath);
          } catch {
            // ignore restore write failure; still return recovered data
          }
          return { ok: true, data: backup, recoveredFromBackup: true };
        }
      }
      return { ok: true, data: null };
    } catch (err) {
      return { ok: false, error: String(err), data: null };
    }
  });

  ipcMain.handle('thornkeep:list-slots', async () => {
    const results: Array<{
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
    }> = [];

    for (let slot = 1; slot <= MAX_SAVE_SLOTS; slot++) {
      const filePath = getSlotPath(slot);
      let resolvedPath: string | null = null;
      let raw: string | null = null;
      for (const candidate of [filePath, `${filePath}.bak`, `${filePath}.bak2`, `${filePath}.bak3`]) {
        const loaded = readValidSaveFile(candidate);
        if (loaded !== null) {
          raw = loaded;
          resolvedPath = candidate;
          break;
        }
      }
      if (!raw || !resolvedPath) {
        results.push({ slot, exists: false });
        continue;
      }
      try {
        const stat = fs.statSync(resolvedPath);
        const parsed = JSON.parse(raw);
        results.push({
          slot,
          exists: true,
          updatedAt: parsed.lastSavedAt ?? stat.mtimeMs,
          size: stat.size,
          characterName: parsed.characterName ?? 'Wanderer',
          totalLevel: parsed.metaTotalLevel ?? 0,
          combatLevel: parsed.metaCombatLevel ?? 3,
          rebirthCount: parsed.rebirthCount ?? 0,
          gold: parsed.gold ?? 0,
          totalPlaytimeMs: Math.max(0, Number(parsed.totalPlaytimeMs) || 0),
          activeOpenPlaytimeMs: Math.max(0, Number(parsed.activeOpenPlaytimeMs) || 0),
          gameMode:
            parsed.gameMode === 'hardcore' || parsed.gameMode === 'ironman' || parsed.gameMode === 'turbo'
              ? parsed.gameMode
              : 'standard',
          hardcoreFallen: Boolean(parsed.hardcoreFallen),
          activeTitleId: typeof parsed.activeTitleId === 'string' ? parsed.activeTitleId : null,
          pinnedBadgeIds: Array.isArray(parsed.pinnedBadgeIds)
            ? parsed.pinnedBadgeIds.filter((x: unknown) => typeof x === 'string').slice(0, 3)
            : [],
          characterAppearance: parsed.characterAppearance ?? null,
          raceId: typeof parsed.raceId === 'string' ? parsed.raceId : null,
        });
      } catch {
        results.push({ slot, exists: true });
      }
    }
    return results;
  });

  ipcMain.handle('thornkeep:delete-slot', async (_event, slot: number) => {
    try {
      const filePath = getSlotPath(slot);
      for (const target of [filePath, `${filePath}.bak`, `${filePath}.bak2`, `${filePath}.bak3`, `${filePath}.tmp`]) {
        if (fs.existsSync(target)) fs.unlinkSync(target);
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  });

  // Account-wide exclusive title/badge/frame unlocks shared across all 5 save slots
  const getExclusivesPath = () => path.join(getSavesDir(), 'account-exclusives.json');
  ipcMain.handle('thornkeep:load-exclusives', async () => {
    try {
      const p = getExclusivesPath();
      if (!fs.existsSync(p)) return { ok: true, ids: [] as string[] };
      const parsed = JSON.parse(fs.readFileSync(p, 'utf8')) as { ids?: unknown };
      const ids = Array.isArray(parsed?.ids)
        ? parsed.ids.filter((x): x is string => typeof x === 'string')
        : [];
      return { ok: true, ids };
    } catch {
      return { ok: true, ids: [] as string[] };
    }
  });

  ipcMain.handle('thornkeep:save-exclusives', async (_event, ids: string[]) => {
    try {
      const p = getExclusivesPath();
      const tmp = `${p}.tmp`;
      const clean = Array.isArray(ids)
        ? Array.from(new Set(ids.filter((x): x is string => typeof x === 'string')))
        : [];
      fs.writeFileSync(tmp, JSON.stringify({ ids: clean, updatedAt: Date.now() }), 'utf8');
      fs.renameSync(tmp, p);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('thornkeep:update-tray-status', async (_event, tooltip: string) => {
    lastTrayTooltip = String(tooltip || 'Thornkeep: Age of Embers').slice(0, 127);
    tray?.setToolTip(lastTrayTooltip);
    return { ok: true };
  });

  ipcMain.handle('thornkeep:set-minimize-to-tray', async (_event, enabled: boolean) => {
    minimizeToTray = Boolean(enabled);
    if (minimizeToTray && !tray) {
      createTray();
    }
    return { ok: true };
  });

  ipcMain.handle('thornkeep:notify-native', async (_event, title: string, body: string) => {
    try {
      if (Notification.isSupported()) {
        const n = new Notification({
          title: String(title || 'Thornkeep'),
          body: String(body || ''),
          icon: createWindowIcon(),
          silent: true,
        });
        n.on('click', () => {
          if (mainWindow) {
            mainWindow.show();
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
          }
        });
        n.show();
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle('thornkeep:open-saves-folder', async () => {
    const dir = getSavesDir();
    await shell.openPath(dir);
    return { ok: true, path: dir };
  });

  ipcMain.handle('thornkeep:get-app-info', async () => {
    return {
      version: app.getVersion(),
      platform: process.platform,
      savesDir: getSavesDir(),
      isPackaged: app.isPackaged,
    };
  });

  // Opt-in only: checks latest GitHub Release only when explicitly clicked by the user
  ipcMain.handle('thornkeep:check-updates', async () => {
    try {
      const res = await net.fetch('https://api.github.com/repos/typicalfix/thornkeep/releases/latest', {
        headers: {
          'User-Agent': `Thornkeep-Age-of-Embers/${app.getVersion()}`,
          Accept: 'application/vnd.github+json',
        },
      });
      if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
      const data = (await res.json()) as {
        tag_name?: string;
        html_url?: string;
        published_at?: string;
        assets?: Array<{
          browser_download_url?: string;
          name?: string;
          size?: number;
          digest?: string;
        }>;
      };
      const targetExt = process.platform === 'linux' ? '.AppImage' : '.exe';
      const platformAsset = data.assets?.find((a) => a.name?.endsWith(targetExt));
      const digestRaw = platformAsset?.digest ?? '';
      const expectedSha256 = digestRaw.startsWith('sha256:') ? digestRaw.slice(7) : undefined;
      return {
        ok: true,
        latestTag: data.tag_name ?? '',
        releaseUrl: data.html_url ?? 'https://github.com/typicalfix/thornkeep/releases/latest',
        downloadUrl: platformAsset?.browser_download_url,
        assetName: platformAsset?.name,
        assetSize: platformAsset?.size,
        expectedSha256,
        canAutoReplace: Boolean(process.env.PORTABLE_EXECUTABLE_FILE || process.env.APPIMAGE),
        publishedAt: data.published_at,
      };
    } catch (err) {
      return { ok: false, error: String(err) };
    }
  });

  ipcMain.handle(
    'thornkeep:download-apply-update',
    async (
      event,
      payload: { downloadUrl: string; assetName: string; expectedSha256?: string },
    ) => {
      const url = String(payload?.downloadUrl ?? '');
      if (!url.startsWith('https://github.com/typicalfix/thornkeep/releases/download/')) {
        return { ok: false, error: 'Blocked untrusted update download URL.' };
      }
      const safeName = path.basename(String(payload?.assetName ?? '')).replace(/[^a-zA-Z0-9._-]/g, '_');
      if (!safeName || (!safeName.endsWith('.exe') && !safeName.endsWith('.AppImage'))) {
        return { ok: false, error: 'Invalid update asset filename.' };
      }
      const sendProgress = (p: {
        stage: string;
        receivedBytes: number;
        totalBytes: number;
        pct: number;
        message?: string;
      }) => {
        try {
          event.sender.send('thornkeep:update-progress', p);
        } catch {
          // ignore if window closed
        }
      };

      const tmpDir = path.join(app.getPath('temp'), 'thornkeep-update');
      if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
      const tmpPath = path.join(tmpDir, `${Date.now()}-${safeName}`);

      try {
        sendProgress({ stage: 'downloading', receivedBytes: 0, totalBytes: 0, pct: 0, message: 'Connecting to GitHub...' });
        const res = await net.fetch(url, {
          headers: { 'User-Agent': `Thornkeep-Age-of-Embers/${app.getVersion()}` },
        });
        if (!res.ok || !res.body) {
          return { ok: false, error: `Download failed (HTTP ${res.status})` };
        }
        const totalBytes = Number(res.headers.get('content-length') || '0') || 0;
        const hash = crypto.createHash('sha256');
        const ws = fs.createWriteStream(tmpPath);
        const reader = res.body.getReader();
        let receivedBytes = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value && value.byteLength > 0) {
            hash.update(value);
            await new Promise<void>((resolve, reject) => {
              ws.write(value, (err) => (err ? reject(err) : resolve()));
            });
            receivedBytes += value.byteLength;
            const pct = totalBytes > 0 ? Math.min(99, Math.round((receivedBytes / totalBytes) * 100)) : 0;
            sendProgress({ stage: 'downloading', receivedBytes, totalBytes, pct });
          }
        }
        await new Promise<void>((resolve, reject) => {
          ws.end((err?: Error | null) => (err ? reject(err) : resolve()));
        });

        sendProgress({ stage: 'verifying', receivedBytes, totalBytes: totalBytes || receivedBytes, pct: 99, message: 'Verifying SHA-256 checksum...' });
        const actualSha = hash.digest('hex').toLowerCase();
        const expected = String(payload?.expectedSha256 ?? '').trim().toLowerCase();
        if (!expected) {
          try {
            fs.unlinkSync(tmpPath);
          } catch {
            // ignore cleanup failure
          }
          return { ok: false, error: 'Missing release SHA-256 digest — download discarded for safety.' };
        }
        if (actualSha !== expected) {
          try {
            fs.unlinkSync(tmpPath);
          } catch {
            // ignore cleanup failure
          }
          return { ok: false, error: 'SHA-256 verification failed — download was discarded.' };
        }

        // Safe auto-swap & relaunch for packaged portable builds
        if (process.platform === 'win32' && process.env.PORTABLE_EXECUTABLE_FILE) {
          const targetExe = process.env.PORTABLE_EXECUTABLE_FILE;
          const scriptPath = path.join(tmpDir, `apply-update-${Date.now()}.cmd`);
          const cmdBody = [
            '@echo off',
            'timeout /t 2 /nobreak > nul',
            `move /Y "${tmpPath}" "${targetExe}" > nul`,
            'if errorlevel 1 (',
            '  timeout /t 2 /nobreak > nul',
            `  move /Y "${tmpPath}" "${targetExe}" > nul`,
            ')',
            `start "" "${targetExe}"`,
            '(goto) 2>nul & del "%~f0"',
            '',
          ].join('\r\n');
          fs.writeFileSync(scriptPath, cmdBody, 'utf-8');
          sendProgress({ stage: 'applying', receivedBytes, totalBytes: receivedBytes, pct: 100, message: 'Restarting with new version...' });
          const child = spawn('cmd.exe', ['/c', scriptPath], { detached: true, stdio: 'ignore', windowsHide: true });
          child.unref();
          setTimeout(() => app.exit(0), 450);
          return { ok: true, mode: 'auto_relaunch', targetPath: targetExe };
        }

        if (process.platform === 'linux' && process.env.APPIMAGE) {
          const targetAppImage = process.env.APPIMAGE;
          fs.chmodSync(tmpPath, 0o755);
          sendProgress({ stage: 'applying', receivedBytes, totalBytes: receivedBytes, pct: 100, message: 'Restarting with new AppImage...' });
          const child = spawn(
            'sh',
            ['-c', 'sleep 2 && mv -f "$1" "$2" && chmod +x "$2" && "$2" &', '_', tmpPath, targetAppImage],
            { detached: true, stdio: 'ignore' },
          );
          child.unref();
          setTimeout(() => app.exit(0), 450);
          return { ok: true, mode: 'auto_relaunch', targetPath: targetAppImage };
        }

        // Dev / unpacked fallback: copy to Downloads and reveal in folder
        const downloadsDir = app.getPath('downloads');
        const destPath = path.join(downloadsDir, safeName);
        fs.copyFileSync(tmpPath, destPath);
        if (process.platform === 'linux') fs.chmodSync(destPath, 0o755);
        try {
          fs.unlinkSync(tmpPath);
        } catch {
          // ignore
        }
        shell.showItemInFolder(destPath);
        sendProgress({ stage: 'done', receivedBytes, totalBytes: receivedBytes, pct: 100, message: `Saved to ${destPath}` });
        return { ok: true, mode: 'downloaded_folder', targetPath: destPath };
      } catch (err) {
        try {
          if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
        } catch {
          // ignore
        }
        logCrash('download-apply-update', err);
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    },
  );

  ipcMain.handle('thornkeep:open-external', async (_event, url: string) => {
    const safeUrl = String(url ?? '');
    const allowed = safeUrl.startsWith('https://github.com/typicalfix/thornkeep');
    if (!allowed) {
      return { ok: false, error: 'Blocked external URL' };
    }
    await shell.openExternal(safeUrl);
    return { ok: true };
  });
}

// Strict single-instance guard: exit immediately without initializing window/cache on 2nd instance
const SINGLE_INSTANCE_LOCK = app.requestSingleInstanceLock();
if (!SINGLE_INSTANCE_LOCK) {
  app.exit(0);
} else {
  registerIpcHandlers();

  app.on('second-instance', () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.on('child-process-gone', (_event, details) => {
    if (details.reason !== 'clean-exit') {
      logCrash('child-process-gone', JSON.stringify(details));
    }
  });

  app.on('before-quit', () => {
    isQuitting = true;
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    if (process.platform === 'win32') {
      app.setAppUserModelId('com.thornkeep.ageofembers');
    }
    createMainWindow();
    // Create tray eagerly on Windows; on Linux defer until minimize-to-tray is enabled to avoid GTK/indicator crashes
    if (process.platform === 'win32' && !isSmokeTest) {
      setTimeout(createTray, 150);
    }
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
