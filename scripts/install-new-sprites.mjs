import fs from 'node:fs';
import path from 'node:path';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';

const ARTIFACT_DIR = process.env.SPRITE_SOURCE_DIR || '';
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

function removeBlackBackground(img, hardThresh = 20, softThresh = 52) {
  const { width: w, height: h, data } = img;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let qHead = 0;
  let qTail = 0;

  const luma = (idx) => {
    const i = idx * 4;
    return Math.max(data[i], data[i + 1], data[i + 2]);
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

function autoTrimAndFitSquare(img, targetSize, marginPct = 0.05) {
  const { width: w, height: h, data } = img;
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 24) {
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

function sliceCutoutSheet(fileName, rows, cols, specs, hardThresh = 20, softThresh = 52) {
  const fullPath = path.join(ARTIFACT_DIR, fileName);
  if (!fs.existsSync(fullPath)) {
    console.log(`[skip] ${fileName} not found in artifact dir (assuming already installed).`);
    return 0;
  }
  const src = loadImage(fullPath);
  const cw = Math.floor(src.width / cols);
  const ch = Math.floor(src.height / rows);
  let count = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const spec = specs[r * cols + c];
      if (!spec) continue;
      const cell = cropImage(src, c * cw, r * ch, cw, ch);
      removeBlackBackground(cell, hardThresh, softThresh);
      const fitted = autoTrimAndFitSquare(cell, spec.size ?? 256, 0.05);
      savePng(fitted, path.join(OUT_ROOT, spec.subdir, `${spec.name}.png`));
      count++;
    }
  }
  console.log(`Installed ${count} cutout sprites from ${fileName}`);
  return count;
}

function slicePortraitGrid(fileName, rows, cols, names, targetSize = 512) {
  const fullPath = path.join(ARTIFACT_DIR, fileName);
  if (!fs.existsSync(fullPath)) {
    console.log(`[skip] ${fileName} not found in artifact dir (assuming already installed).`);
    return 0;
  }
  const src = loadImage(fullPath);
  const cw = Math.floor(src.width / cols);
  const ch = Math.floor(src.height / rows);
  const inset = 6; // trim subtle grid seam cleanly
  let count = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const name = names[r * cols + c];
      if (!name) continue;
      const cell = cropImage(src, c * cw + inset, r * ch + inset, cw - inset * 2, ch - inset * 2);
      const scaled = resizeBilinear(cell, targetSize, targetSize);
      savePng(scaled, path.join(OUT_ROOT, 'heroes', `${name}.png`));
      count++;
    }
  }
  console.log(`Installed ${count} hero portraits from ${fileName}`);
  return count;
}

function main() {
  if (!ARTIFACT_DIR) {
    console.log('[skip] SPRITE_SOURCE_DIR not set (using pre-installed sprites in public/assets/sprites).');
    return;
  }
  ensureDir(OUT_ROOT);
  let total = 0;

  // Sheet 3 (Woods, Crypts, Citadel — fixes Boar, Sprite, Bandit, Treant, Ghoul, Bone Archer, Mummy, Imp, Flame Cultist)
  total += sliceCutoutSheet('monster_sprite_sheet_3x3_1798283793711.jpg', 3, 3, [
    { name: 'mon_briar_boar', subdir: 'monsters', size: 256 },
    { name: 'mon_thorn_sprite', subdir: 'monsters', size: 256 },
    { name: 'mon_bandit_cutthroat', subdir: 'monsters', size: 256 },
    { name: 'mon_moss_treant', subdir: 'monsters', size: 256 },
    { name: 'mon_tomb_ghoul', subdir: 'monsters', size: 256 },
    { name: 'mon_bone_archer', subdir: 'monsters', size: 256 },
    { name: 'mon_mummy_priest', subdir: 'monsters', size: 256 },
    { name: 'mon_ash_imp', subdir: 'monsters', size: 256 },
    { name: 'mon_flame_cultist', subdir: 'monsters', size: 256 },
  ]);

  // Sheet 4 (Ridge, Void, Sanctum — fixes Harpy, Wyrm Cultist, Frost Revenant, Rift Horror, Null Weaver, Cosmic Serpent, Valkyrie, Archon, Colossus)
  total += sliceCutoutSheet('monster_sprite_sheet_3x3_1798283791716.jpg', 3, 3, [
    { name: 'mon_spire_harpy', subdir: 'monsters', size: 256 },
    { name: 'mon_wyrm_cultist', subdir: 'monsters', size: 256 },
    { name: 'mon_frost_revenant', subdir: 'monsters', size: 256 },
    { name: 'mon_rift_horror', subdir: 'monsters', size: 256 },
    { name: 'mon_null_weaver', subdir: 'monsters', size: 256 },
    { name: 'mon_cosmic_serpent', subdir: 'monsters', size: 256 },
    { name: 'mon_dawn_valkyrie', subdir: 'monsters', size: 256 },
    { name: 'mon_star_archon', subdir: 'monsters', size: 256 },
    { name: 'mon_celestial_colossus', subdir: 'monsters', size: 256 },
  ]);

  // Sheet 5 (Remaining distinct monsters + 4 bespoke World Bosses)
  total += sliceCutoutSheet('dark_fantasy_rpg_sprite_sheet_3x3_1798283794416.jpg', 3, 3, [
    { name: 'mon_barrow_knight', subdir: 'monsters', size: 256 },
    { name: 'mon_ember_warden', subdir: 'monsters', size: 256 },
    { name: 'mon_void_behemoth', subdir: 'monsters', size: 256 },
    { name: 'mon_eclipse_acolyte', subdir: 'monsters', size: 256 },
    { name: 'mon_starbound_sentinel', subdir: 'monsters', size: 256 },
    { name: 'boss_kaelith', subdir: 'bosses', size: 384 },
    { name: 'boss_solarys', subdir: 'bosses', size: 384 },
    { name: 'boss_veyla', subdir: 'bosses', size: 384 },
    { name: 'boss_thalor', subdir: 'bosses', size: 384 },
  ]);

  // Sheet 6 (Obsidian Drake, Eclipse Templar + Vorgath & Kaelor Bosses)
  total += sliceCutoutSheet('boss_monster_spritesheet_2x2_1798283793215.jpg', 2, 2, [
    { name: 'mon_obsidian_drake', subdir: 'monsters', size: 256 },
    { name: 'mon_eclipse_templar', subdir: 'monsters', size: 256 },
    { name: 'boss_vorgath', subdir: 'bosses', size: 384 },
    { name: 'boss_kaelor', subdir: 'bosses', size: 384 },
  ]);

  // Extra Hero Portraits (Paladin, Rogue, Druid, Necromancer)
  total += slicePortraitGrid('hero_portraits_2x2_1798283789729.jpg', 2, 2, [
    'hero_paladin',
    'hero_rogue',
    'hero_druid',
    'hero_necromancer',
  ], 512);

  console.log(`Sprite installation complete (${total} sprites processed).`);
}

main();
