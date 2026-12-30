import fs from 'node:fs';
import path from 'node:path';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';

const OUT_DIR = path.join(process.cwd(), 'public', 'assets', 'sprites', 'hero_parts');

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i += 2) {
    const key = argv[i].replace(/^--/, '');
    args[key] = argv[i + 1];
  }
  return args;
}

function loadImage(filePath) {
  const buf = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') {
    const decoded = jpeg.decode(buf, { useTArray: true, formatAsRGBA: true });
    return { width: decoded.width, height: decoded.height, data: new Uint8Array(decoded.data) };
  }
  const decoded = PNG.sync.read(buf);
  return { width: decoded.width, height: decoded.height, data: new Uint8Array(decoded.data) };
}

function savePng(img, outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const png = new PNG({ width: img.width, height: img.height });
  png.data = Buffer.from(img.data);
  fs.writeFileSync(outPath, PNG.sync.write(png));
}

function isNearWhite(data, i, minRgb = 230, maxChroma = 26) {
  const r = data[i];
  const g = data[i + 1];
  const b = data[i + 2];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return min >= minRgb && max - min <= maxChroma;
}

function findValleyCut(scores, ideal, radius) {
  const lo = Math.max(1, Math.floor(ideal - radius));
  const hi = Math.min(scores.length - 2, Math.ceil(ideal + radius));
  let bestX = Math.round(ideal);
  let bestScore = Infinity;
  // Bias slightly toward ideal when multiple zero-ink rows/cols exist
  for (let p = lo; p <= hi; p++) {
    const s = scores[p] * 1000 + Math.abs(p - ideal) * 0.2;
    if (s < bestScore) {
      bestScore = s;
      bestX = p;
    }
  }
  return bestX;
}

function computeGridBounds(img, cols, rows) {
  const { width: w, height: h, data } = img;
  const colScore = new Float64Array(w);
  const rowScore = new Float64Array(h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (!isNearWhite(data, i, 232, 24)) {
        colScore[x]++;
        rowScore[y]++;
      }
    }
  }

  const xCuts = [0];
  for (let c = 1; c < cols; c++) {
    const ideal = (c * w) / cols;
    xCuts.push(findValleyCut(colScore, ideal, w / cols * 0.22));
  }
  xCuts.push(w);

  const yCuts = [0];
  for (let r = 1; r < rows; r++) {
    const ideal = (r * h) / rows;
    yCuts.push(findValleyCut(rowScore, ideal, h / rows * 0.22));
  }
  yCuts.push(h);

  return { xCuts, yCuts };
}

function cropImage(src, x0, y0, x1, y1) {
  const w = Math.max(1, x1 - x0);
  const h = Math.max(1, y1 - y0);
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

function removeWhiteBgAndDefringe(img) {
  const { width: w, height: h, data } = img;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const push = (idx) => {
    if (!visited[idx] && isNearWhite(data, idx * 4, 224, 30)) {
      visited[idx] = 1;
      queue[tail++] = idx;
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

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    data[idx * 4 + 3] = 0;
    if (x > 0) push(idx - 1);
    if (x < w - 1) push(idx + 1);
    if (y > 0) push(idx - w);
    if (y < h - 1) push(idx + w);
  }

  // Also clear large pure-white interior gaps (e.g. between legs / arms / cape)
  const visited2 = new Uint8Array(w * h);
  for (let start = 0; start < w * h; start++) {
    if (visited2[start] || data[start * 4 + 3] === 0) continue;
    if (!isNearWhite(data, start * 4, 240, 14)) continue;
    const comp = [];
    let cHead = 0;
    visited2[start] = 1;
    comp.push(start);
    while (cHead < comp.length) {
      const idx = comp[cHead++];
      const x = idx % w;
      const y = (idx - x) / w;
      const tryPush = (nIdx) => {
        if (!visited2[nIdx] && data[nIdx * 4 + 3] > 0 && isNearWhite(data, nIdx * 4, 236, 18)) {
          visited2[nIdx] = 1;
          comp.push(nIdx);
        }
      };
      if (x > 0) tryPush(idx - 1);
      if (x < w - 1) tryPush(idx + 1);
      if (y > 0) tryPush(idx - w);
      if (y < h - 1) tryPush(idx + w);
    }
    if (comp.length >= 24) {
      for (const idx of comp) data[idx * 4 + 3] = 0;
    }
  }

  // 2-pass soft alpha feather + white-halo color bleeding
  for (let pass = 0; pass < 2; pass++) {
    const updates = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const i = idx * 4;
        if (data[i + 3] === 0) continue;
        const touchesBg =
          data[((y - 1) * w + x) * 4 + 3] === 0 ||
          data[((y + 1) * w + x) * 4 + 3] === 0 ||
          data[(y * w + x - 1) * 4 + 3] === 0 ||
          data[(y * w + x + 1) * 4 + 3] === 0;
        if (!touchesBg) continue;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const min = Math.min(r, g, b);
        const max = Math.max(r, g, b);
        if (min >= 188 && max - min <= 36) {
          const factor = Math.max(0, Math.min(1, (236 - min) / 48));
          updates.push({ i, a: Math.round(data[i + 3] * factor) });
        }
      }
    }
    for (const u of updates) data[u.i + 3] = u.a;
  }

  // Defringe semi-transparent border pixels using opaque interior neighbor RGB
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = (y * w + x) * 4;
      if (data[i + 3] === 0 || data[i + 3] >= 245) continue;
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let count = 0;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const ni = (ny * w + nx) * 4;
          if (data[ni + 3] >= 245) {
            sr += data[ni];
            sg += data[ni + 1];
            sb += data[ni + 2];
            count++;
          }
        }
      }
      if (count > 0) {
        data[i] = Math.round(sr / count);
        data[i + 1] = Math.round(sg / count);
        data[i + 2] = Math.round(sb / count);
      }
    }
  }

  // Drop stray dust islands (< 90 pixels)
  const seen = new Uint8Array(w * h);
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || data[s * 4 + 3] === 0) continue;
    const comp = [s];
    seen[s] = 1;
    let cHead = 0;
    while (cHead < comp.length) {
      const idx = comp[cHead++];
      const x = idx % w;
      const y = (idx - x) / w;
      const tryP = (n) => {
        if (!seen[n] && data[n * 4 + 3] > 0) {
          seen[n] = 1;
          comp.push(n);
        }
      };
      if (x > 0) tryP(idx - 1);
      if (x < w - 1) tryP(idx + 1);
      if (y > 0) tryP(idx - w);
      if (y < h - 1) tryP(idx + w);
    }
    if (comp.length < 90) {
      for (const idx of comp) data[idx * 4 + 3] = 0;
    }
  }
}

function getOpaqueBbox(img) {
  let minX = img.width;
  let minY = img.height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      if (img.data[(y * img.width + x) * 4 + 3] > 16) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, minY, maxX, maxY, bw: maxX - minX + 1, bh: maxY - minY + 1 };
}

function blitScaled(src, bbox, targetW, targetH, dstX, dstY, drawW, drawH) {
  const out = new Uint8Array(targetW * targetH * 4);
  for (let dy = 0; dy < drawH; dy++) {
    const oy = Math.round(dstY + dy);
    if (oy < 0 || oy >= targetH) continue;
    const syF = bbox.minY + ((dy + 0.5) * bbox.bh) / drawH - 0.5;
    const sy0 = Math.max(0, Math.min(src.height - 1, Math.floor(syF)));
    const sy1 = Math.max(0, Math.min(src.height - 1, sy0 + 1));
    const fy = syF - Math.floor(syF);
    for (let dx = 0; dx < drawW; dx++) {
      const ox = Math.round(dstX + dx);
      if (ox < 0 || ox >= targetW) continue;
      const sxF = bbox.minX + ((dx + 0.5) * bbox.bw) / drawW - 0.5;
      const sx0 = Math.max(0, Math.min(src.width - 1, Math.floor(sxF)));
      const sx1 = Math.max(0, Math.min(src.width - 1, sx0 + 1));
      const fx = sxF - Math.floor(sxF);

      const i00 = (sy0 * src.width + sx0) * 4;
      const i10 = (sy0 * src.width + sx1) * 4;
      const i01 = (sy1 * src.width + sx0) * 4;
      const i11 = (sy1 * src.width + sx1) * 4;

      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      const a00 = src.data[i00 + 3] / 255;
      const a10 = src.data[i10 + 3] / 255;
      const a01 = src.data[i01 + 3] / 255;
      const a11 = src.data[i11 + 3] / 255;
      const aSum = w00 * a00 + w10 * a10 + w01 * a01 + w11 * a11;
      if (aSum <= 0.002) continue;

      const di = (oy * targetW + ox) * 4;
      out[di] = Math.round((w00 * src.data[i00] * a00 + w10 * src.data[i10] * a10 + w01 * src.data[i01] * a01 + w11 * src.data[i11] * a11) / aSum);
      out[di + 1] = Math.round((w00 * src.data[i00 + 1] * a00 + w10 * src.data[i10 + 1] * a10 + w01 * src.data[i01 + 1] * a01 + w11 * src.data[i11 + 1] * a11) / aSum);
      out[di + 2] = Math.round((w00 * src.data[i00 + 2] * a00 + w10 * src.data[i10 + 2] * a10 + w01 * src.data[i01 + 2] * a01 + w11 * src.data[i11 + 2] * a11) / aSum);
      out[di + 3] = Math.round(Math.min(255, aSum * 255));
    }
  }
  return { width: targetW, height: targetH, data: out };
}

function measureCollarAnchor(img) {
  const bbox = getOpaqueBbox(img);
  const topEnd = bbox.minY + Math.max(10, Math.round(bbox.bh * 0.14));
  let sumX = 0;
  let cnt = 0;
  for (let y = bbox.minY; y < topEnd; y++) {
    for (let x = bbox.minX; x <= bbox.maxX; x++) {
      if (img.data[(y * img.width + x) * 4 + 3] > 60) {
        sumX += x;
        cnt++;
      }
    }
  }
  const neckX = cnt > 0 ? Math.round(sumX / cnt) : Math.round((bbox.minX + bbox.maxX) / 2);
  // Find first solid row at/near neckX
  let neckY = bbox.minY + 12;
  for (let y = bbox.minY; y < bbox.maxY; y++) {
    let solid = 0;
    for (let dx = -12; dx <= 12; dx++) {
      const x = Math.max(0, Math.min(img.width - 1, neckX + dx));
      if (img.data[(y * img.width + x) * 4 + 3] > 100) solid++;
    }
    if (solid >= 14) {
      neckY = y + 8;
      break;
    }
  }
  return { neckX, neckY, bbox };
}

function measureNeckBottomAnchor(img) {
  const bbox = getOpaqueBbox(img);
  const botStart = Math.max(bbox.minY, bbox.maxY - Math.round(bbox.bh * 0.16));
  let sumX = 0;
  let cnt = 0;
  for (let y = botStart; y <= bbox.maxY; y++) {
    for (let x = bbox.minX; x <= bbox.maxX; x++) {
      if (img.data[(y * img.width + x) * 4 + 3] > 60) {
        sumX += x;
        cnt++;
      }
    }
  }
  return {
    cx: cnt > 0 ? sumX / cnt : (bbox.minX + bbox.maxX) / 2,
    bottomY: bbox.maxY,
    bbox,
  };
}

function processSheet({ file, cols, rows, names, kind }) {
  if (!file || !fs.existsSync(file)) {
    throw new Error(`Missing sheet file for ${kind}: ${file}`);
  }
  const sheet = loadImage(file);
  const { xCuts, yCuts } = computeGridBounds(sheet, cols, rows);
  console.log(`\n=== ${kind.toUpperCase()} (${sheet.width}x${sheet.height}) ===`);
  console.log(`xCuts: ${xCuts.join(', ')} | yCuts: ${yCuts.join(', ')}`);

  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const name = names[idx++];
      const cell = cropImage(sheet, xCuts[c], yCuts[r], xCuts[c + 1], yCuts[r + 1]);
      removeWhiteBgAndDefringe(cell);
      const bbox = getOpaqueBbox(cell);
      if (bbox.maxX < bbox.minX) {
        console.warn(`  [WARN] Empty cell ${name}`);
        continue;
      }

      let normalized;
      if (kind.startsWith('body')) {
        const targetW = 384;
        const targetH = 384;
        const maxH = 304;
        const maxW = 340;
        const scale = Math.min(maxH / bbox.bh, maxW / bbox.bw);
        const drawW = Math.round(bbox.bw * scale);
        const drawH = Math.round(bbox.bh * scale);
        const dstX = Math.round((targetW - drawW) / 2);
        const dstY = 368 - drawH;
        normalized = blitScaled(cell, bbox, targetW, targetH, dstX, dstY, drawW, drawH);
        const anchor = measureCollarAnchor(normalized);
        console.log(`  body_${name}.png -> neck=(${anchor.neckX}, ${anchor.neckY}) bbox=[${anchor.bbox.minX},${anchor.bbox.minY}..${anchor.bbox.maxX},${anchor.bbox.maxY}]`);
        savePng(normalized, path.join(OUT_DIR, `body_${name}.png`));
      } else {
        const targetW = 192;
        const targetH = 192;
        const maxH = 160;
        const maxW = 166;
        const scale = Math.min(maxH / bbox.bh, maxW / bbox.bw);
        const drawW = Math.round(bbox.bw * scale);
        const drawH = Math.round(bbox.bh * scale);
        const bot = measureNeckBottomAnchor(cell);
        const botRelX = (bot.cx - bbox.minX) * scale;
        const dstX = Math.round(96 - botRelX);
        const dstY = 168 - drawH;
        // Clamp so nothing clips off edges
        const clampedX = Math.max(4, Math.min(targetW - drawW - 4, dstX));
        const clampedY = Math.max(4, Math.min(targetH - drawH - 4, dstY));
        normalized = blitScaled(cell, bbox, targetW, targetH, clampedX, clampedY, drawW, drawH);
        console.log(`  head_${name}.png -> draw=${drawW}x${drawH} at (${clampedX},${clampedY})`);
        savePng(normalized, path.join(OUT_DIR, `head_${name}.png`));
      }
    }
  }
}

const args = parseArgs(process.argv);
fs.mkdirSync(OUT_DIR, { recursive: true });

if (args['bodies-m']) {
  processSheet({
    file: args['bodies-m'],
    cols: 3,
    rows: 2,
    names: ['m_plate', 'm_leather', 'm_robes', 'm_apron', 'm_noble', 'm_shroud'],
    kind: 'body-m',
  });
}
if (args['bodies-f']) {
  processSheet({
    file: args['bodies-f'],
    cols: 3,
    rows: 2,
    names: ['f_plate', 'f_leather', 'f_robes', 'f_apron', 'f_noble', 'f_shroud'],
    kind: 'body-f',
  });
}
if (args.helms) {
  processSheet({
    file: args.helms,
    cols: 4,
    rows: 2,
    names: ['greathelm', 'horned', 'ranger_hood', 'necro_cowl', 'wizard_hat', 'coif', 'tricorne', 'bandana'],
    kind: 'helms',
  });
}
if (args.faces) {
  processSheet({
    file: args.faces,
    cols: 4,
    rows: 2,
    names: ['m_veteran', 'm_paladin', 'm_smith', 'm_elder', 'f_maiden', 'f_huntress', 'f_mystic', 'f_envoy'],
    kind: 'faces',
  });
}
if (args['extra-heads']) {
  processSheet({
    file: args['extra-heads'],
    cols: 4,
    rows: 2,
    names: ['valkyrie', 'crown', 'plague_mask', 'assassin_mask', 'm_berserker', 'f_silver_mystic', 'm_nomad', 'm_dwarf_elder'],
    kind: 'helms',
  });
}
if (args['extra-bodies']) {
  processSheet({
    file: args['extra-bodies'],
    cols: 2,
    rows: 2,
    names: ['m_paladin', 'f_paladin', 'm_assassin', 'f_assassin'],
    kind: 'body-extra',
  });
}
