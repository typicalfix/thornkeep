const fs = require('node:fs');
const path = require('node:path');

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;
  const productName = context.packager.appInfo.productName;
  const exePath = path.join(context.appOutDir, `${productName}.exe`);
  const icoPath = path.join(context.packager.projectDir, 'public', 'assets', 'sprites', 'branding', 'app_icon.ico');

  if (!fs.existsSync(exePath) || !fs.existsSync(icoPath)) {
    console.warn(`[afterPack] Skipping icon stamp (exe=${fs.existsSync(exePath)}, ico=${fs.existsSync(icoPath)})`);
    return;
  }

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
    vi.setFileVersion(1, 1, 0, 0, 1033);
    vi.setProductVersion(1, 1, 0, 0, 1033);
    vi.setStringValues(
      { lang: 1033, codepage: 1200 },
      {
        ProductName: productName,
        FileDescription: 'Thornkeep: Age of Embers (Idle RPG)',
        CompanyName: 'Thornkeep Studio',
        InternalName: productName,
        OriginalFilename: `${productName}.exe`,
      },
    );
    vi.outputToResourceEntries(res.entries);
  }

  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
  console.log(`[afterPack] Stamped icon & PE metadata on ${exePath}`);
};
