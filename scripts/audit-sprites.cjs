const { app, BrowserWindow } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

function parseArgs(argv) {
  const args = {
    group: 'monsters',
    out: path.join(process.cwd(), '.tmp', 'visual-qa'),
    combatView: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const cur = argv[i];
    if (cur === '--group' && argv[i + 1]) args.group = argv[++i];
    else if (cur === '--out' && argv[i + 1]) args.out = path.resolve(argv[++i]);
    else if (cur === '--combat-view') args.combatView = true;
    else if (cur === '--help' || cur === '-h') {
      console.log('Usage: npm run audit:sprites -- [--group monsters|items|hero_parts|backdrops|all] [--out .tmp/visual-qa] [--combat-view]');
      process.exit(0);
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
fs.mkdirSync(args.out, { recursive: true });

const spriteMapPath = path.join(process.cwd(), 'src', 'data', 'spriteMap.ts');
const spriteMapSrc = fs.readFileSync(spriteMapPath, 'utf8');
const spritePaths = {};
for (const m of spriteMapSrc.matchAll(/^\s*([a-z0-9_]+):\s*'([^']+)'/gim)) {
  spritePaths[m[1]] = m[2];
}
const flippedSet = new Set();
const setMatch = spriteMapSrc.match(/RIGHT_FACING_ENEMY_SPRITES[^=]*=\s*new Set\(\[([\s\S]*?)\]\)/);
if (setMatch) {
  for (const m of setMatch[1].matchAll(/'([^']+)'/g)) flippedSet.add(m[1]);
}
const flippedPetSet = new Set();
const petSetMatch = spriteMapSrc.match(/LEFT_FACING_PET_SPRITES[^=]*=\s*new Set\(\[([\s\S]*?)\]\)/);
if (petSetMatch) {
  for (const m of petSetMatch[1].matchAll(/'([^']+)'/g)) flippedPetSet.add(m[1]);
}

function toFileUrl(absPath) {
  return 'file:///' + absPath.replace(/\\/g, '/');
}

function collectGroup(group) {
  const pub = path.join(process.cwd(), 'public');
  if (group === 'monsters') {
    const combatSrc = fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'combat.ts'), 'utf8');
    const keys = [...new Set([...combatSrc.matchAll(/spriteKey:\s*'([^']+)'/g)].map((m) => m[1]))];
    return keys
      .filter((k) => spritePaths[k])
      .map((k) => ({
        key: k,
        src: toFileUrl(path.join(pub, spritePaths[k].replace(/^\.\//, ''))),
        mirrored: flippedSet.has(k),
      }));
  }
  if (group === 'pets') {
    return Object.entries(spritePaths)
      .filter(([k]) => k.startsWith('pet_'))
      .map(([k, rel]) => ({
        key: k,
        src: toFileUrl(path.join(pub, rel.replace(/^\.\//, ''))),
        mirrored: flippedPetSet.has(k),
      }));
  }
  if (group === 'items') {
    return Object.entries(spritePaths)
      .filter(([k]) => k.startsWith('item_'))
      .map(([k, rel]) => ({
        key: k,
        src: toFileUrl(path.join(pub, rel.replace(/^\.\//, ''))),
        mirrored: false,
      }));
  }
  if (group === 'backdrops') {
    const dir = path.join(pub, 'assets', 'sprites', 'backdrops');
    return fs.readdirSync(dir)
      .filter((f) => /\.(webp|png|jpg)$/i.test(f))
      .sort()
      .map((f) => ({
        key: f.replace(/\.[^.]+$/, ''),
        src: toFileUrl(path.join(dir, f)),
        mirrored: false,
      }));
  }
  if (group === 'hero_parts') {
    const dir = path.join(pub, 'assets', 'sprites', 'hero_parts');
    return fs.readdirSync(dir)
      .filter((f) => /\.(webp|png)$/i.test(f))
      .sort()
      .map((f) => ({
        key: f.replace(/\.[^.]+$/, ''),
        src: toFileUrl(path.join(dir, f)),
        mirrored: false,
      }));
  }
  if (group === 'hero_fighters') {
    const dir = path.join(pub, 'assets', 'sprites', 'hero_fighters');
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
      .filter((f) => /\.(webp|png)$/i.test(f))
      .sort()
      .map((f) => ({
        key: f.replace(/\.[^.]+$/, ''),
        src: toFileUrl(path.join(dir, f)),
        mirrored: false,
      }));
  }
  return [];
}

app.whenReady().then(async () => {
  const groups = args.group === 'all' ? ['monsters', 'items', 'hero_parts', 'backdrops'] : [args.group];
  const win = new BrowserWindow({ width: 1440, height: 1380, show: false, webPreferences: { webSecurity: false } });

  for (const g of groups) {
    const entries = collectGroup(g);
    if (entries.length === 0) {
      console.warn(`[audit-sprites] No entries found for group "${g}"`);
      continue;
    }
    const isBackdrop = g === 'backdrops';
    const cols = isBackdrop ? 2 : 6;
    const perPage = isBackdrop ? 6 : 36;
    const imgW = isBackdrop ? 660 : 140;
    const imgH = isBackdrop ? 320 : 140;

    const totalPages = Math.ceil(entries.length / perPage);
    for (let p = 0; p < totalPages; p++) {
      const slice = entries.slice(p * perPage, (p + 1) * perPage);
      const html = `<!doctype html><html><body style="margin:0;background:#141821;color:#fff;font-family:Segoe UI,sans-serif;">
        <div style="padding:8px 10px;background:#0d111a;border-bottom:1px solid #2a3142;font-size:13px;font-weight:700;color:#ffd875;">
          Thornkeep Sprite Audit — ${g} (${p + 1}/${totalPages}, ${entries.length} total)${args.combatView ? ' [COMBAT VIEW: MIRRORED]' : ''}
        </div>
        <div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px;padding:10px;">
          ${slice.map((e, i) => `
            <div style="background:#1e2433;border:1px solid #334;border-radius:6px;padding:6px;text-align:center;">
              <img src="${e.src}" style="width:${imgW}px;height:${imgH}px;object-fit:contain;display:block;margin:0 auto;${args.combatView && e.mirrored ? 'transform:scaleX(-1);' : ''}" />
              <div style="font-size:11px;font-weight:700;color:#ffd875;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p * perPage + i + 1}. ${e.key}</div>
              <div class="dims" style="font-size:10px;color:#9aa5ba;">loading...</div>
              ${e.mirrored ? '<div style="display:inline-block;margin-top:2px;padding:1px 5px;border-radius:4px;background:#1f5136;color:#7cf5b2;font-size:9px;font-weight:700;">MIRRORED IN COMBAT</div>' : ''}
            </div>`).join('')}
        </div>
        <script>
          document.querySelectorAll('img').forEach((img) => {
            const fill = () => {
              const label = img.parentElement.querySelector('.dims');
              if (label) label.textContent = img.naturalWidth + 'x' + img.naturalHeight;
            };
            if (img.complete) fill();
            else img.addEventListener('load', fill);
          });
        </script>
      </body></html>`;
      await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
      await new Promise((r) => setTimeout(r, 700));
      const img = await win.webContents.capturePage();
      const suffix = totalPages > 1 ? `-${p + 1}` : '';
      const outPath = path.join(args.out, `audit-${g}${suffix}.png`);
      fs.writeFileSync(outPath, img.toPNG());
      console.log(`[audit-sprites] Saved ${outPath} (${slice.length} items)`);
    }
  }
  app.quit();
});
