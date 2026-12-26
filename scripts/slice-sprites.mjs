import fs from 'node:fs';
import path from 'node:path';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';

const ARTIFACT_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\44208d02-c6d3-4c3d-bcc8-c43a32d8e080';
const OUT_ROOT = path.join(process.cwd(), 'public', 'assets', 'sprites');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function loadImage(filePath) {
  const buf = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') {
    const decoded = jpeg.decode(buf, { useTArray: true, formatAsRGBA: true });
    return { width: decoded.width, height: decoded.height, data: decoded.data };
  }
  const decoded = PNG.sync.read(buf);
  return { width: decoded.width, height: decoded.height, data: decoded.data };
}

function savePng(img, outPath) {
  ensureDir(path.dirname(outPath));
  const png = new PNG({ width: img.width, height: img.height });
  png.data = Buffer.from(img.data);
  fs.writeFileSync(outPath, PNG.sync.write(png));
}

function cropImage(src, x0, y0, w, h) {
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(src.height - 1, Math.max(0, y0 + y));
    for (let x = 0; x < w; x++) {
      const sx = Math.min(src.width - 1, Math.max(0, x0 + x));
      const si = (sy * src.width + sx) * 4;
      const di = (y * w + x) * 4;
      out[di] = src.data[si];
      out[di + 1] = src.data[si + 1];
      out[di + 2] = src.data[si + 2];
      out[di + 3] = 255;
    }
  }
  return { width: w, height: h, data: out };
}

// Boundary flood-fill black background remover so dark interiors stay 100% solid!
function removeBlackBackground(img, hardThresh = 22, softThresh = 58) {
  const { width: w, height: h, data } = img;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let qHead = 0;
  let qTail = 0;

  const luma = (idx) => {
    const i = idx * 4;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const maxC = Math.max(r, g, b);
    return maxC;
  };

  const push = (idx) => {
    if (!visited[idx] && luma(idx) <= hardThresh) {
      visited[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    push(y * w);
    push(y * w + (w - 1));
  }

  while (qHead < qTail) {
    const idx = queue[qHead++];
    const x = idx % w;
    const y = (idx - x) / w;
    data[idx * 4 + 3] = 0;
    if (x > 0) push(idx - 1);
    if (x < w - 1) push(idx + 1);
    if (y > 0) push(idx - w);
    if (y < h - 1) push(idx + w);
  }

  // Smooth edge feathering strictly on pixels touching transparent background (2 passes)
  for (let pass = 0; pass < 2; pass++) {
    const toFeather = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const a = data[idx * 4 + 3];
        if (a === 0) continue;
        const adjZero =
          data[(idx - 1) * 4 + 3] === 0 ||
          data[(idx + 1) * 4 + 3] === 0 ||
          data[(idx - w) * 4 + 3] === 0 ||
          data[(idx + w) * 4 + 3] === 0;
        if (!adjZero) continue;
        const lum = luma(idx);
        if (lum <= hardThresh + 6) {
          toFeather.push([idx, 0]);
        } else if (lum < softThresh) {
          const t = (lum - hardThresh) / (softThresh - hardThresh);
          const newA = Math.min(a, Math.floor(Math.max(0, Math.min(1, t)) * 255));
          toFeather.push([idx, newA]);
        }
      }
    }
    for (const [idx, newA] of toFeather) {
      data[idx * 4 + 3] = newA;
    }
  }
}

function autoTrimAndFitSquare(img, targetSize, marginPct = 0.06) {
  const { width: w, height: h, data } = img;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return resizeBilinear(img, targetSize, targetSize);
  }

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const trimmed = cropWithAlpha(img, minX, minY, bw, bh);

  const avail = Math.floor(targetSize * (1 - marginPct * 2));
  const scale = Math.min(avail / bw, avail / bh);
  const nw = Math.max(1, Math.round(bw * scale));
  const nh = Math.max(1, Math.round(bh * scale));
  const scaled = resizeBilinear(trimmed, nw, nh);

  const out = new Uint8Array(targetSize * targetSize * 4);
  const ox = Math.floor((targetSize - nw) / 2);
  const oy = Math.floor((targetSize - nh) / 2);

  for (let y = 0; y < nh; y++) {
    for (let x = 0; x < nw; x++) {
      const si = (y * nw + x) * 4;
      const di = ((oy + y) * targetSize + (ox + x)) * 4;
      out[di] = scaled.data[si];
      out[di + 1] = scaled.data[si + 1];
      out[di + 2] = scaled.data[si + 2];
      out[di + 3] = scaled.data[si + 3];
    }
  }
  return { width: targetSize, height: targetSize, data: out };
}

function cropWithAlpha(src, x0, y0, w, h) {
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = ((y0 + y) * src.width + (x0 + x)) * 4;
      const di = (y * w + x) * 4;
      out[di] = src.data[si];
      out[di + 1] = src.data[si + 1];
      out[di + 2] = src.data[si + 2];
      out[di + 3] = src.data[si + 3];
    }
  }
  return { width: w, height: h, data: out };
}

function resizeBilinear(src, dstW, dstH) {
  const out = new Uint8Array(dstW * dstH * 4);
  const xRatio = src.width / dstW;
  const yRatio = src.height / dstH;

  for (let y = 0; y < dstH; y++) {
    const sy = Math.min(src.height - 1, (y + 0.5) * yRatio - 0.5);
    const y0 = Math.max(0, Math.floor(sy));
    const y1 = Math.min(src.height - 1, y0 + 1);
    const fy = Math.max(0, sy - y0);

    for (let x = 0; x < dstW; x++) {
      const sx = Math.min(src.width - 1, (x + 0.5) * xRatio - 0.5);
      const x0 = Math.max(0, Math.floor(sx));
      const x1 = Math.min(src.width - 1, x0 + 1);
      const fx = Math.max(0, sx - x0);

      const i00 = (y0 * src.width + x0) * 4;
      const i10 = (y0 * src.width + x1) * 4;
      const i01 = (y1 * src.width + x0) * 4;
      const i11 = (y1 * src.width + x1) * 4;
      const di = (y * dstW + x) * 4;

      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      const a =
        src.data[i00 + 3] * w00 +
        src.data[i10 + 3] * w10 +
        src.data[i01 + 3] * w01 +
        src.data[i11 + 3] * w11;

      out[di + 3] = Math.round(a);
      if (a > 0.5) {
        for (let c = 0; c < 3; c++) {
          const val =
            (src.data[i00 + c] * src.data[i00 + 3] * w00 +
              src.data[i10 + c] * src.data[i10 + 3] * w10 +
              src.data[i01 + c] * src.data[i01 + 3] * w01 +
              src.data[i11 + c] * src.data[i11 + 3] * w11) /
            a;
          out[di + c] = Math.max(0, Math.min(255, Math.round(val)));
        }
      }
    }
  }
  return { width: dstW, height: dstH, data: out };
}

function buildIcoFromPngBuffer(pngBuf, size = 256) {
  // Windows ICO with embedded PNG (Vista+ natively supported everywhere!)
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // icon type
  header.writeUInt16LE(1, 4); // 1 image

  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0);
  entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2); // palette
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // color planes
  entry.writeUInt16LE(32, 6); // bpp
  entry.writeUInt32LE(pngBuf.length, 8);
  entry.writeUInt32LE(22, 12); // offset

  return Buffer.concat([header, entry, pngBuf]);
}

function sliceGrid(fileName, rows, cols, names, outSubdir, targetSize, hardThresh = 22, softThresh = 58) {
  const src = loadImage(path.join(ARTIFACT_DIR, fileName));
  const cw = Math.floor(src.width / cols);
  const ch = Math.floor(src.height / rows);
  let count = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const name = names[idx];
      if (!name) continue;
      const cell = cropImage(src, c * cw, r * ch, cw, ch);
      removeBlackBackground(cell, hardThresh, softThresh);
      const fitted = autoTrimAndFitSquare(cell, targetSize, 0.06);
      savePng(fitted, path.join(OUT_ROOT, outSubdir, `${name}.png`));
      count++;
    }
  }
  console.log(`Sliced ${fileName} -> ${count} sprites in ${outSubdir}/`);
}

function main() {
  ensureDir(OUT_ROOT);

  // 1. Standalone Branding & Heroes
  const banner = loadImage(path.join(ARTIFACT_DIR, 'realm_banner_1798156135010.jpg'));
  savePng(banner, path.join(OUT_ROOT, 'branding', 'realm_banner.png'));

  const appIconRaw = loadImage(path.join(ARTIFACT_DIR, 'app_icon_1798156134770.jpg'));
  const appIcon256 = resizeBilinear(appIconRaw, 256, 256);
  removeBlackBackground(appIcon256, 18, 42);
  const appIconFitted = autoTrimAndFitSquare(appIcon256, 256, 0.04);
  const iconPngPath = path.join(OUT_ROOT, 'branding', 'app_icon.png');
  savePng(appIconFitted, iconPngPath);

  // Build Windows .ico from 256x256 PNG
  const pngObj = new PNG({ width: 256, height: 256 });
  pngObj.data = Buffer.from(appIconFitted.data);
  const pngBuf = PNG.sync.write(pngObj);
  fs.writeFileSync(path.join(OUT_ROOT, 'branding', 'app_icon.ico'), buildIcoFromPngBuffer(pngBuf, 256));
  console.log('Created app_icon.png + app_icon.ico + realm_banner.png');

  for (const [srcName, outName] of [
    ['hero_melee_1798156135852.jpg', 'hero_melee.png'],
    ['hero_ranged_1798156142921.jpg', 'hero_ranged.png'],
    ['hero_magic_1798156133842.jpg', 'hero_magic.png'],
  ]) {
    const hImg = loadImage(path.join(ARTIFACT_DIR, srcName));
    savePng(resizeBilinear(hImg, 512, 512), path.join(OUT_ROOT, 'heroes', outName));
  }
  console.log('Saved 3 hero portraits');

  // 2. Zone Backdrops (2x2)
  const bgSheet = loadImage(path.join(ARTIFACT_DIR, 'zone_backdrops_grid_1798156135905.jpg'));
  const halfW = Math.floor(bgSheet.width / 2);
  const halfH = Math.floor(bgSheet.height / 2);
  const zones = [
    ['zone_woods.png', 0, 0],
    ['zone_crypts.png', halfW, 0],
    ['zone_citadel.png', 0, halfH],
    ['zone_void.png', halfW, halfH],
  ];
  for (const [outName, x0, y0] of zones) {
    const cropped = cropImage(bgSheet, x0, y0, halfW, halfH);
    savePng(cropped, path.join(OUT_ROOT, 'backdrops', outName));
  }
  console.log('Sliced 4 zone backdrops');

  // 3. World Bosses (transparent cutout 384x384)
  for (const [srcName, outName] of [
    ['boss_morvane_1798156337187.jpg', 'boss_morvane.png'],
    ['boss_serath_1798156336409.jpg', 'boss_serath.png'],
    ['boss_azhurak_1798156341586.jpg', 'boss_azhurak.png'],
  ]) {
    const bImg = loadImage(path.join(ARTIFACT_DIR, srcName));
    removeBlackBackground(bImg, 20, 52);
    const fitted = autoTrimAndFitSquare(bImg, 384, 0.05);
    savePng(fitted, path.join(OUT_ROOT, 'bosses', outName));
  }
  console.log('Processed 3 mythic world boss sprites');

  // 4. Monsters Sheets (18 sprites at 256x256)
  sliceGrid('monsters_sheet_1_1798156337928.jpg', 3, 3, [
    'mon_dire_wolf', 'mon_goblin_raider', 'mon_skeleton_warrior',
    'mon_forest_troll', 'mon_crypt_wraith', 'mon_plague_toad',
    'mon_gargoyle_sentinel', 'mon_cinder_hound', 'mon_blood_knight',
  ], 'monsters', 256, 20, 50);

  sliceGrid('monsters_sheet_2_1798156339304.jpg', 3, 3, [
    'mon_shadow_assassin', 'mon_bone_dragon', 'mon_magma_golem',
    'mon_abyssal_naga', 'mon_void_stalker', 'mon_astral_golem',
    'mon_lich_lord', 'mon_dread_wyvern', 'mon_ruin_guardian',
  ], 'monsters', 256, 20, 50);

  // 5. Pets Sheet (16 sprites at 256x256)
  sliceGrid('pets_sheet_1798156425844.jpg', 4, 4, [
    'pet_ember_fox', 'pet_moss_stag', 'pet_iron_golemling', 'pet_abyssal_crab',
    'pet_frost_owl', 'pet_shadow_panther', 'pet_cinder_drake', 'pet_bone_pup',
    'pet_crystal_moth', 'pet_runic_toad', 'pet_astral_cat', 'pet_void_wisp',
    'pet_golden_scarab', 'pet_venom_spider', 'pet_storm_hawk', 'pet_mini_phoenix',
  ], 'pets', 256, 20, 50);

  // 6. Skills & Systems Sheets (25 sprites at 128x128)
  sliceGrid('skills_sheet_1798156426364.jpg', 4, 4, [
    'skill_attack', 'skill_strength', 'skill_defence', 'skill_ranged',
    'skill_magic', 'skill_hitpoints', 'skill_slayer', 'skill_prayer',
    'skill_woodcutting', 'skill_mining', 'skill_fishing', 'skill_cultivating',
    'skill_hunting', 'skill_firemaking', 'skill_smithing', 'skill_cooking',
  ], 'skills', 128, 20, 50);

  sliceGrid('skills_extra_sheet_1798156426291.jpg', 3, 3, [
    'skill_fletching', 'skill_crafting', 'skill_alchemy',
    null, 'skill_agility', null,
    'sys_factions', 'sys_rebirth', 'sys_chest',
  ], 'skills', 128, 20, 50);

  // 7. Items Sheets (32 sprites at 128x128)
  sliceGrid('items_gear_sheet_1798156424216.jpg', 4, 4, [
    'item_sword', 'item_axe', 'item_bow', 'item_staff',
    'item_helm', 'item_plate', 'item_shield', 'item_tunic',
    'item_robe', 'item_legs', 'item_ring', 'item_amulet',
    'item_cape', 'item_pickaxe', 'item_hatchet', 'item_rod',
  ], 'items', 128, 20, 50);

  sliceGrid('items_loot_sheet_1798156423161.jpg', 4, 4, [
    'item_ore', 'item_bar', 'item_log', 'item_raw_fish',
    'item_cooked_food', 'item_herb', 'item_potion', 'item_bones',
    'item_hide', 'item_rune', 'item_gem', 'item_chest',
    'item_void_crystal', null, null, 'item_gold',
  ], 'items', 128, 20, 50);

  console.log('ALL SPRITES PROCESSED SUCCESSFULLY!');
}

main();
