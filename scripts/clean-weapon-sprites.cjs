const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

const ITEMS_DIR = path.join(process.cwd(), 'public', 'assets', 'sprites', 'items');

async function cleanFile(win, fileName, mode) {
  const fullPath = path.join(ITEMS_DIR, fileName);
  const raw = fs.readFileSync(fullPath);
  const b64 = raw.toString('base64');
  const dataUrl = `data:image/webp;base64,${b64}`;

  const resultDataUrl = await win.webContents.executeJavaScript(`
    (async () => {
      const img = new Image();
      img.src = ${JSON.stringify(dataUrl)};
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const id = ctx.getImageData(0, 0, w, h);
      const d = id.data;
      const isBlack = (idx, thr) => d[idx * 4 + 3] > 0 && Math.max(d[idx * 4], d[idx * 4 + 1], d[idx * 4 + 2]) <= thr;

      if (${JSON.stringify(mode)} === 'bow') {
        // Clear connected near-black interior pockets (>= 35 px) between wood & string
        const seen = new Uint8Array(w * h);
        for (let s = 0; s < w * h; s++) {
          if (seen[s] || !isBlack(s, 22)) continue;
          const comp = [s];
          seen[s] = 1;
          let head = 0;
          while (head < comp.length) {
            const idx = comp[head++];
            const x = idx % w;
            const y = (idx - x) / w;
            const push = (n) => {
              if (!seen[n] && isBlack(n, 24)) { seen[n] = 1; comp.push(n); }
            };
            if (x > 0) push(idx - 1);
            if (x < w - 1) push(idx + 1);
            if (y > 0) push(idx - w);
            if (y < h - 1) push(idx + w);
          }
          if (comp.length >= 35) {
            for (const idx of comp) d[idx * 4 + 3] = 0;
          }
        }
        // Softly feather any semi-dark anti-aliased fringe touching cleared interior
        const upd = [];
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            const i = idx * 4;
            if (d[i + 3] === 0) continue;
            const touchesClear =
              d[((y - 1) * w + x) * 4 + 3] === 0 ||
              d[((y + 1) * w + x) * 4 + 3] === 0 ||
              d[(y * w + x - 1) * 4 + 3] === 0 ||
              d[(y * w + x + 1) * 4 + 3] === 0;
            if (!touchesClear) continue;
            const mx = Math.max(d[i], d[i + 1], d[i + 2]);
            if (mx <= 38) upd.push([i, Math.round(d[i + 3] * (mx / 42))]);
          }
        }
        for (const [i, a] of upd) d[i + 3] = a;
      } else if (${JSON.stringify(mode)} === 'staff') {
        // Flood-fill outer dark-teal magic halo around crystal head while keeping bright blue crystal & brown wood
        const isHalo = (idx) => {
          const i = idx * 4;
          if (d[i + 3] === 0) return false;
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const x = idx % w, y = (idx - x) / w;
          const mx = Math.max(r, g, b);
          if (mx <= 28) return true;
          // Dark navy/teal oval surrounding upper-right crystal
          return x >= w * 0.44 && y <= h * 0.56 && r <= 26 && g <= 58 && b <= 74 && b >= r + 4;
        };
        const visited = new Uint8Array(w * h);
        const queue = [];
        const push = (idx) => { if (!visited[idx] && isHalo(idx)) { visited[idx] = 1; queue.push(idx); } };
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = y * w + x;
            if (d[idx * 4 + 3] === 0) continue;
            const touchesBg = x === 0 || y === 0 || x === w - 1 || y === h - 1 ||
              d[((y - 1) * w + x) * 4 + 3] === 0 || d[((y + 1) * w + x) * 4 + 3] === 0 ||
              d[(y * w + x - 1) * 4 + 3] === 0 || d[(y * w + x + 1) * 4 + 3] === 0;
            if (touchesBg) push(idx);
          }
        }
        let head = 0;
        while (head < queue.length) {
          const idx = queue[head++];
          const x = idx % w, y = (idx - x) / w;
          d[idx * 4 + 3] = 0;
          if (x > 0) push(idx - 1);
          if (x < w - 1) push(idx + 1);
          if (y > 0) push(idx - w);
          if (y < h - 1) push(idx + w);
        }
        // Clean stray specks inside upper-right halo box
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            const i = idx * 4;
            if (d[i + 3] === 0) continue;
            const r = d[i], g = d[i + 1], b = d[i + 2];
            if (x >= w * 0.45 && y <= h * 0.56 && r <= 30 && g <= 62 && b <= 78) {
              d[i + 3] = Math.round(d[i + 3] * Math.max(0, (Math.max(r, g, b) - 24) / 54));
            }
          }
        }
      }

      ctx.putImageData(id, 0, 0);
      return c.toDataURL('image/webp', 0.94);
    })()
  `);

  const outB64 = resultDataUrl.slice(resultDataUrl.indexOf(',') + 1);
  fs.writeFileSync(fullPath, Buffer.from(outB64, 'base64'));
  console.log(`Cleaned ${fileName} (${Buffer.from(outB64, 'base64').length} bytes)`);
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { contextIsolation: true, nodeIntegration: false } });
  await win.loadURL('data:text/html,<html><body>ok</body></html>');
  await cleanFile(win, 'item_bow.webp', 'bow');
  await cleanFile(win, 'item_staff.webp', 'staff');
  app.quit();
});
