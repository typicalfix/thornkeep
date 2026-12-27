import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import * as ResEdit from 'resedit';

const ROOT = process.cwd();
const APP_NAME = 'Thornkeep - Age of Embers';
const RELEASE_ROOT = path.join(ROOT, 'release');
const RELEASE_DIR = path.join(RELEASE_ROOT, `${APP_NAME}-win32-x64`);
const ELECTRON_DIST_DIR = path.join(ROOT, 'node_modules', 'electron', 'dist');
const ICO_PATH = path.join(ROOT, 'public', 'assets', 'sprites', 'branding', 'app_icon.ico');

function findCachedElectronZip() {
  const localAppData = process.env.LOCALAPPDATA;
  if (!localAppData) return null;
  const cacheDir = path.join(localAppData, 'electron', 'Cache');
  if (!fs.existsSync(cacheDir)) return null;
  const candidates = [];
  const walk = (dir, depth = 0) => {
    if (depth > 3) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full, depth + 1);
      else if (/^electron-v[\d.]+-win32-x64\.zip$/i.test(entry.name)) {
        candidates.push({ full, mtime: fs.statSync(full).mtimeMs });
      }
    }
  };
  walk(cacheDir);
  candidates.sort((a, b) => b.mtime - a.mtime);
  return candidates[0]?.full ?? null;
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function extractZip(zipPath, targetDir) {
  fs.rmSync(targetDir, { recursive: true, force: true });
  fs.mkdirSync(targetDir, { recursive: true });
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      `Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('${zipPath.replace(/'/g, "''")}', '${targetDir.replace(/'/g, "''")}')`,
    ],
    { stdio: 'inherit' },
  );
}

function stampExecutableIconAndMeta(exePath, icoPath, versionStr = '1.2.0') {
  const verParts = String(versionStr).split('.').map((n) => parseInt(n, 10) || 0);
  const exeBuf = fs.readFileSync(exePath);
  const exe = ResEdit.NtExecutable.from(exeBuf);
  const res = ResEdit.NtExecutableResource.from(exe);

  const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(icoPath));
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(
    res.entries,
    1,
    1033,
    iconFile.icons.map((i) => i.data),
  );

  const viList = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  const vi = viList[0];
  if (vi) {
    vi.setFileVersion(verParts[0] || 1, verParts[1] || 0, verParts[2] || 0, 0, 1033);
    vi.setProductVersion(verParts[0] || 1, verParts[1] || 0, verParts[2] || 0, 0, 1033);
    vi.setStringValues(
      { lang: 1033, codepage: 1200 },
      {
        ProductName: APP_NAME,
        FileDescription: 'Thornkeep: Age of Embers (Idle RPG)',
        CompanyName: 'Thornkeep Studio',
        InternalName: APP_NAME,
        OriginalFilename: `${APP_NAME}.exe`,
        ProductVersion: String(versionStr),
      },
    );
    vi.outputToResourceEntries(res.entries);
  }

  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
}

function main() {
  const zipPath = findCachedElectronZip();
  const hasElectronDist = fs.existsSync(path.join(ELECTRON_DIST_DIR, 'electron.exe'));
  if (!zipPath && !hasElectronDist) {
    throw new Error('Electron runtime not found in node_modules/electron/dist or %LOCALAPPDATA%\\electron\\Cache.');
  }

  // Clean out any legacy release folders
  if (fs.existsSync(RELEASE_ROOT)) {
    for (const name of fs.readdirSync(RELEASE_ROOT)) {
      if (name !== `${APP_NAME}-win32-x64`) {
        fs.rmSync(path.join(RELEASE_ROOT, name), { recursive: true, force: true });
      }
    }
  }

  if (!hasElectronDist && zipPath) {
    console.log('Extracting Electron runtime to node_modules/electron/dist...');
    extractZip(zipPath, ELECTRON_DIST_DIR);
    fs.writeFileSync(path.join(ROOT, 'node_modules', 'electron', 'path.txt'), 'electron.exe');
  }

  console.log(`Packaging ${APP_NAME}...`);
  if (zipPath) {
    extractZip(zipPath, RELEASE_DIR);
  } else {
    fs.rmSync(RELEASE_DIR, { recursive: true, force: true });
    copyDir(ELECTRON_DIST_DIR, RELEASE_DIR);
  }

  const appDir = path.join(RELEASE_DIR, 'resources', 'app');
  fs.rmSync(path.join(RELEASE_DIR, 'resources', 'default_app.asar'), { force: true });
  fs.mkdirSync(appDir, { recursive: true });

  copyDir(path.join(ROOT, 'dist'), path.join(appDir, 'dist'));
  copyDir(path.join(ROOT, 'dist-electron'), path.join(appDir, 'dist-electron'));

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
  fs.writeFileSync(
    path.join(appDir, 'package.json'),
    JSON.stringify(
      {
        name: pkg.name,
        productName: pkg.productName,
        version: pkg.version,
        description: pkg.description,
        main: pkg.main,
      },
      null,
      2,
    ),
  );

  const oldExe = path.join(RELEASE_DIR, 'electron.exe');
  const newExe = path.join(RELEASE_DIR, `${APP_NAME}.exe`);
  fs.renameSync(oldExe, newExe);

  // Prune unused Chromium locales (~40 MB smaller unpacked folder)
  const localesDir = path.join(RELEASE_DIR, 'locales');
  if (fs.existsSync(localesDir)) {
    for (const file of fs.readdirSync(localesDir)) {
      if (file.toLowerCase() !== 'en-us.pak') {
        fs.rmSync(path.join(localesDir, file), { force: true });
      }
    }
  }

  console.log('Embedding custom Windows icon & PE metadata...');
  stampExecutableIconAndMeta(newExe, ICO_PATH, pkg.version);

  const stat = fs.statSync(newExe);
  console.log(`SUCCESS: ${newExe} (${(stat.size / 1024 / 1024).toFixed(1)} MB)`);
}

main();
