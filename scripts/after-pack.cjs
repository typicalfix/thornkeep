const fs = require('node:fs');
const path = require('node:path');

exports.default = async function afterPack(context) {
  const platform = context.electronPlatformName;
  if (platform !== 'win32' && platform !== 'linux') return;
  const appOutDir = context.appOutDir;

  // Prune unused Chromium locales (~40 MB saved -> smaller, faster portable builds on Windows & Linux)
  const localesDir = path.join(appOutDir, 'locales');
  if (fs.existsSync(localesDir)) {
    for (const file of fs.readdirSync(localesDir)) {
      if (file.toLowerCase() !== 'en-us.pak') {
        fs.rmSync(path.join(localesDir, file), { force: true });
      }
    }
  }
  // Remove stray node_modules inside unpacked app dir if ever created
  const strayNm = path.join(appOutDir, 'resources', 'app', 'node_modules');
  if (fs.existsSync(strayNm)) {
    fs.rmSync(strayNm, { recursive: true, force: true });
  }

  // PE icon & version stamping applies only to Windows executables
  if (platform !== 'win32') return;

  const productName = context.packager.appInfo.productName;
  const exePath = path.join(appOutDir, `${productName}.exe`);
  const icoPath = path.join(context.packager.projectDir, 'public', 'assets', 'sprites', 'branding', 'app_icon.ico');

  if (!fs.existsSync(exePath) || !fs.existsSync(icoPath)) {
    console.warn(`[afterPack] Skipping icon stamp (exe=${fs.existsSync(exePath)}, ico=${fs.existsSync(icoPath)})`);
    return;
  }

  const versionStr = String(context.packager.appInfo.version || '1.0.0');
  const verParts = versionStr.split('.').map((n) => parseInt(n, 10) || 0);
  const ResEdit = await import('resedit');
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
        ProductName: productName,
        FileDescription: 'Thornkeep: Age of Embers (Idle RPG)',
        CompanyName: 'Thornkeep Studio',
        InternalName: productName,
        OriginalFilename: `${productName}.exe`,
        ProductVersion: versionStr,
      },
    );
    vi.outputToResourceEntries(res.entries);
  }

  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
  console.log(`[afterPack] Stamped icon & PE metadata on ${exePath}`);
};
