const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

function parseArgs(argv) {
  const args = {
    scenes: 'studio,melee,ranged,magic,wide-woods',
    out: path.join(process.cwd(), '.tmp', 'visual-qa'),
  };
  for (let i = 0; i < argv.length; i++) {
    const cur = argv[i];
    if (cur === '--scenes' && argv[i + 1]) args.scenes = argv[++i];
    else if (cur === '--out' && argv[i + 1]) args.out = path.resolve(argv[++i]);
    else if (cur === '--help' || cur === '-h') {
      console.log('Usage: npm run verify:visual -- [--scenes studio,melee,ranged,magic,drake,citadel,wide-woods,wide-citadel] [--out .tmp/visual-qa]');
      process.exit(0);
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const distHtml = path.join(process.cwd(), 'dist', 'index.html');
const preloadPath = path.join(process.cwd(), 'dist-electron', 'preload.js');
const pkgVersion = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8')).version;

if (!fs.existsSync(distHtml) || !fs.existsSync(preloadPath)) {
  console.error('[verify-visual] Missing dist/index.html or dist-electron/preload.js. Run `npm run build` first.');
  process.exit(1);
}

fs.mkdirSync(args.out, { recursive: true });

app.commandLine.appendSwitch('use-gl', 'angle');
app.commandLine.appendSwitch('use-angle', 'swiftshader');
app.commandLine.appendSwitch('enable-unsafe-swiftshader');
app.commandLine.appendSwitch('ignore-gpu-blocklist');

let currentMockSave = null;
ipcMain.handle('thornkeep:save-slot', async () => ({ ok: true }));
ipcMain.handle('thornkeep:load-slot', async () => ({ ok: true, data: currentMockSave }));
ipcMain.handle('thornkeep:list-slots', async () => []);
ipcMain.handle('thornkeep:delete-slot', async () => ({ ok: true }));
ipcMain.handle('thornkeep:load-exclusives', async () => ({ ok: true, ids: [] }));
ipcMain.handle('thornkeep:save-exclusives', async () => ({ ok: true }));
ipcMain.handle('thornkeep:update-tray-status', async () => ({ ok: true }));
ipcMain.handle('thornkeep:set-minimize-to-tray', async () => ({ ok: true }));
ipcMain.handle('thornkeep:notify-native', async () => ({ ok: true }));
ipcMain.handle('thornkeep:open-saves-folder', async () => ({ ok: true, path: '' }));
ipcMain.handle('thornkeep:get-app-info', async () => ({ version: 'dev', platform: 'win32', savesDir: '', isPackaged: false }));
ipcMain.handle('thornkeep:check-updates', async () => ({ ok: false }));
ipcMain.handle('thornkeep:open-external', async () => ({ ok: true }));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const flushFrames = async (win) => {
  await win.webContents.executeJavaScript('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))');
};

async function capture(win, fileName) {
  await sleep(750);
  await flushFrames(win);
  await win.webContents.capturePage();
  await sleep(300);
  await flushFrames(win);
  const img = await win.webContents.capturePage();
  const fullPath = path.join(args.out, fileName);
  fs.writeFileSync(fullPath, img.toPNG());
  console.log(`[verify-visual] Saved ${fullPath}`);
}

function makeSave({
  bodyType = 'masculine',
  headId = 'greathelm',
  outfitId = 'plate',
  weapon = 'doomblade_sword',
  combatStyle = 'melee',
  activeSet = 0,
  zoneId = 'zone_woods',
  monsterId = 'dire_wolf',
  enemyMaxHp = 600,
}) {
  const now = Date.now();
  const skills = {};
  for (const s of [
    'attack', 'strength', 'defence', 'ranged', 'magic', 'hitpoints', 'prayer', 'slayer',
    'woodcutting', 'mining', 'fishing', 'hunting', 'cultivating', 'thieving', 'firemaking',
    'smithing', 'cooking', 'fletching', 'crafting', 'alchemy', 'agility',
  ]) {
    skills[s] = { xp: 2000000, level: 80 };
  }
  const sets = [0, 1, 2, 3, 4].map(() => ({
    weapon: null, offhand: null, helm: null, body: null, legs: null, ring: null, amulet: null, cape: null,
    toolPickaxe: null, toolHatchet: null, toolRod: null, potion: null,
  }));
  sets[activeSet].weapon = weapon;

  return JSON.stringify({
    version: 2,
    characterName: bodyType === 'feminine' ? 'Morrigan' : 'Kaelen',
    characterCreated: true,
    characterAppearance: {
      bodyType, skinTone: '#d4a682', hairStyle: 'short', hairColor: '#2c221d', eyeColor: '#d9a441', origin: 'ironclad',
      heroPortraitId: bodyType === 'feminine' ? 'female_melee' : 'male_melee',
      portraitMode: 'modular',
      paintedHero: { headId, outfitId, armorTint: 'original', autoOutfitMode: 'both', bgStyle: 'keep', bgColor: '#22242c' },
    },
    saveSlot: 1, createdAt: now - 86400000, lastSavedAt: now, gold: 50000, skills,
    equipmentSets: sets, activeEquipmentSet: activeSet, combatStyle,
    activeCombat: {
      mode: 'zone', zoneId, monsterId, enemyVariant: 'normal',
      enemyHp: enemyMaxHp, enemyMaxHp, enemyPhase: 1, enemyAttackProgressMs: 200, enemyAttackCount: 0,
      enemyTelegraph: null, playerAttackProgressMs: 100, petCooldownProgressMs: 0,
      startedAt: now - 4000, respawnTimerMs: 0, killsThisSession: 0, goldThisSession: 0, xpThisSession: 0,
      lastDamageDealt: 0, lastDamageTaken: 0, lastHitSeq: 0, lastHitCrit: false, lastPlayerHitSeq: 0,
      lastHealSeq: 0, lastHealAmount: 0, lastPetEvent: null, lastPetEventSeq: 0, combatSurgeCharge: 20, specialCooldownMs: 0,
      guardActive: false, recentLogs: [],
    },
    currentHp: 800,
    settings: {
      theme: 'thornkeep', uiScale: 1, showTooltips: true, showSkillProgressBars: true, enableToasts: false,
      enableRandomEvents: false, enableAdventureLog: true, soundEnabled: false, soundVolume: 0, musicEnabled: false,
      musicVolume: 0, minimizeToTray: false, nativeNotifications: false, autoSaveIntervalSec: 300,
      syncToolsAcrossLoadouts: true, compactMode: false, combatArenaMode: '3d', combatHeroDisplay: 'fighter',
      oledBlack: false, feedHiddenCategories: [], adventureFeedHeightPx: 190, lastSeenChangelogVersion: pkgVersion,
    },
  });
}

const SCENES = {
  studio: { width: 1400, height: 900, type: 'studio' },
  melee: { width: 1400, height: 900, save: { zoneId: 'zone_woods', monsterId: 'dire_wolf', enemyMaxHp: 600 } },
  ranged: { width: 1400, height: 900, save: { headId: 'ranger_hood', outfitId: 'leather', weapon: 'oak_bow', combatStyle: 'ranged', activeSet: 1, zoneId: 'zone_crypts', monsterId: 'bone_archer', enemyMaxHp: 900 } },
  magic: { width: 1400, height: 900, save: { bodyType: 'feminine', headId: 'f_mystic', outfitId: 'robes', weapon: 'astral_staff', combatStyle: 'magic', activeSet: 2, zoneId: 'zone_crypts', monsterId: 'barrow_knight', enemyMaxHp: 800 } },
  drake: { width: 1400, height: 900, save: { zoneId: 'zone_drake_ridge', monsterId: 'glacier_drake', enemyMaxHp: 1400 } },
  citadel: { width: 1400, height: 900, save: { zoneId: 'zone_citadel', monsterId: 'obsidian_drake', enemyMaxHp: 1500 } },
  'wide-woods': { width: 2200, height: 900, save: { zoneId: 'zone_woods', monsterId: 'dire_wolf', enemyMaxHp: 600 } },
  'wide-citadel': { width: 2200, height: 900, save: { zoneId: 'zone_citadel', monsterId: 'obsidian_drake', enemyMaxHp: 1500 } },
  crucible: { width: 1400, height: 900, save: { zoneId: 'zone_abyssal_crucible', monsterId: 'eternity_devourer', enemyMaxHp: 89700 } },
};

async function openCombat(win, saveJson) {
  currentMockSave = saveJson;
  await win.webContents.executeJavaScript(`localStorage.setItem('thornkeep_save_slot_1', ${JSON.stringify(saveJson)}); location.reload();`);
  await sleep(1400);
  await win.webContents.executeJavaScript(`
    (() => {
      const btns = Array.from(document.querySelectorAll('aside.sidebar button.nav-item'));
      const b = btns.find((el) => el.textContent && el.textContent.trim().startsWith('Combat'));
      if (b) b.click();
    })();
  `);
  await sleep(1800);
}

app.whenReady().then(async () => {
  const requested = args.scenes.split(',').map((s) => s.trim()).filter(Boolean);
  const errors = [];
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    show: false,
    backgroundColor: '#0b0e14',
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: true,
      offscreen: true,
      backgroundThrottling: false,
    },
  });
  win.webContents.on('console-message', (_e, level, msg) => {
    if (level >= 2) {
      console.log(`[RENDERER lvl=${level}] ${msg}`);
      if (level >= 3) errors.push(msg);
    }
  });

  await win.loadFile(distHtml);

  for (const name of requested) {
    const scene = SCENES[name];
    if (!scene) {
      console.warn(`[verify-visual] Unknown scene "${name}", skipping. Available: ${Object.keys(SCENES).join(', ')}`);
      continue;
    }
    win.setSize(scene.width, scene.height);
    if (scene.type === 'studio') {
      currentMockSave = null;
      await win.webContents.executeJavaScript('localStorage.clear(); location.reload();');
      await sleep(1500);
    } else {
      await openCombat(win, makeSave(scene.save));
    }
    await capture(win, `${name}.png`);
  }

  console.log(`[verify-visual] Total renderer errors: ${errors.length}`);
  app.exit(errors.length > 0 ? 1 : 0);
});
