const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { app, BrowserWindow } = require('electron');

app.disableHardwareAcceleration();
app.setPath('userData', path.join(os.tmpdir(), 'thornkeep-webp-conv'));

const SPRITES_ROOT = path.join(process.cwd(), 'public', 'assets', 'sprites');

function collectPngs(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectPngs(full, out);
    else if (entry.name.toLowerCase().endsWith('.png')) out.push(full);
  }
  return out;
}

function getSpecForFile(relPosix) {
  if (relPosix === 'branding/app_icon.png') return null; // Keep PNG for Electron/Windows icon
  if (relPosix === 'branding/realm_banner.png') {
    return { maxW: 960, maxH: 540, quality: 0.86 };
  }
  if (relPosix.startsWith('heroes/')) {
    return { maxW: 512, maxH: 512, quality: 0.88 };
  }
  if (relPosix.startsWith('backdrops/')) {
    return { maxW: 672, maxH: 378, quality: 0.85 };
  }
  if (relPosix.startsWith('bosses/') || relPosix.startsWith('monsters/') || relPosix.startsWith('pets/')) {
    return { maxW: null, maxH: null, quality: 0.88 };
  }
  if (relPosix.startsWith('skills/') || relPosix.startsWith('items/')) {
    return { maxW: null, maxH: null, quality: 0.90 };
  }
  return { maxW: null, maxH: null, quality: 0.88 };
}

function isValidWebp(buf) {
  return (
    buf.length > 100 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  );
}

app.whenReady().then(async () => {
  let win = null;
  try {
    const files = collectPngs(SPRITES_ROOT).sort();
    const beforeBytes = files.reduce((sum, f) => sum + fs.statSync(f).size, 0);

    win = new BrowserWindow({
      show: false,
      width: 512,
      height: 512,
      webPreferences: {
        offscreen: true,
        contextIsolation: true,
        nodeIntegration: false,
      },
    });
    await win.loadURL('data:text/html,<html><body></body></html>');

    let converted = 0;
    let skipped = 0;
    let afterBytes = 0;

    for (const fullPath of files) {
      const relPosix = path.relative(SPRITES_ROOT, fullPath).split(path.sep).join('/');
      const spec = getSpecForFile(relPosix);
      if (!spec) {
        skipped += 1;
        afterBytes += fs.statSync(fullPath).size;
        continue;
      }

      const b64 = fs.readFileSync(fullPath).toString('base64');
      const dataUrl = `data:image/png;base64,${b64}`;
      const result = await win.webContents.executeJavaScript(
        `(async () => {
          const img = new Image();
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = () => reject(new Error('Image load failed'));
            img.src = ${JSON.stringify(dataUrl)};
          });
          let w = img.naturalWidth;
          let h = img.naturalHeight;
          const maxW = ${spec.maxW === null ? 'null' : spec.maxW};
          const maxH = ${spec.maxH === null ? 'null' : spec.maxH};
          if (maxW && maxH) {
            const scale = Math.min(1, maxW / w, maxH / h);
            w = Math.max(1, Math.round(w * scale));
            h = Math.max(1, Math.round(h * scale));
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          return {
            webpUrl: canvas.toDataURL('image/webp', ${spec.quality}),
            origW: img.naturalWidth,
            origH: img.naturalHeight,
            outW: w,
            outH: h,
          };
        })()`,
      );

      if (!result || typeof result.webpUrl !== 'string' || !result.webpUrl.startsWith('data:image/webp;base64,')) {
        throw new Error(`Failed to encode WebP for ${relPosix}`);
      }
      const webpBuf = Buffer.from(result.webpUrl.slice('data:image/webp;base64,'.length), 'base64');
      if (!isValidWebp(webpBuf)) {
        throw new Error(`Invalid RIFF/WEBP header for ${relPosix} (${webpBuf.length} bytes)`);
      }

      const outPath = fullPath.replace(/\.png$/i, '.webp');
      fs.writeFileSync(outPath, webpBuf);
      fs.unlinkSync(fullPath);

      afterBytes += webpBuf.length;
      converted += 1;
      if (result.origW !== result.outW || result.origH !== result.outH) {
        console.log(`[resize+webp] ${relPosix} ${result.origW}x${result.origH} -> ${result.outW}x${result.outH} (${Math.round(webpBuf.length / 1024)} KB)`);
      }
    }

    console.log(
      `Done: converted ${converted} PNG -> WebP, kept ${skipped} PNG (app_icon.png). ` +
        `Total: ${(beforeBytes / 1024 / 1024).toFixed(2)} MB -> ${(afterBytes / 1024 / 1024).toFixed(2)} MB ` +
        `(${Math.round((1 - afterBytes / beforeBytes) * 100)}% reduction)`,
    );
    app.exit(0);
  } catch (err) {
    console.error('WebP conversion failed:', err);
    app.exit(1);
  } finally {
    if (win && !win.isDestroyed()) win.destroy();
  }
});
