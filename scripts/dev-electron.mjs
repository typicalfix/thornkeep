import { execFileSync, spawn } from 'node:child_process';
import http from 'node:http';

const DEV_URL = 'http://127.0.0.1:5173';
const isWin = process.platform === 'win32';

function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.get(url, (res) => {
        res.resume();
        if (res.statusCode && res.statusCode < 500) resolve();
        else retry();
      });
      req.on('error', retry);
      req.setTimeout(1500, () => {
        req.destroy();
        retry();
      });
    };
    const retry = () => {
      if (Date.now() - start >= timeoutMs) {
        reject(new Error(`Timed out waiting for Vite dev server at ${url}`));
      } else {
        setTimeout(attempt, 250);
      }
    };
    attempt();
  });
}

function killTree(child) {
  if (!child || child.exitCode !== null) return;
  try {
    if (isWin) {
      execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      child.kill('SIGTERM');
    }
  } catch {
    // Process may have already exited
  }
}

console.log('[dev] Compiling Electron main & preload...');
execFileSync(isWin ? 'npx.cmd' : 'npx', ['tsc', '-p', 'tsconfig.electron.json'], {
  stdio: 'inherit',
  shell: isWin,
});

console.log(`[dev] Starting Vite renderer at ${DEV_URL}...`);
const vite = spawn(isWin ? 'npx.cmd' : 'npx', ['vite', '--host', '127.0.0.1', '--port', '5173', '--strictPort'], {
  stdio: 'inherit',
  shell: isWin,
});

let electron = null;
let cleaningUp = false;
const shutdown = (code = 0) => {
  if (cleaningUp) return;
  cleaningUp = true;
  killTree(electron);
  killTree(vite);
  process.exit(code);
};

process.on('SIGINT', () => shutdown(130));
process.on('SIGTERM', () => shutdown(143));
vite.on('exit', (code) => {
  if (!cleaningUp && code && code !== 0) {
    console.error(`[dev] Vite exited with code ${code}`);
    shutdown(code);
  }
});

try {
  await waitForServer(DEV_URL);
  console.log('[dev] Launching Electron (hot-reload enabled)...');
  electron = spawn(isWin ? 'npx.cmd' : 'npx', ['electron', '.', ...process.argv.slice(2)], {
    stdio: 'inherit',
    shell: isWin,
    env: { ...process.env, VITE_DEV_SERVER_URL: DEV_URL },
  });
  electron.on('exit', (code) => shutdown(code ?? 0));
} catch (err) {
  console.error('[dev]', err.message);
  shutdown(1);
}
