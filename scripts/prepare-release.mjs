import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';

function parseArgs(argv) {
  const args = { version: '', skipPortable: false };
  for (let i = 0; i < argv.length; i++) {
    const cur = argv[i];
    if (cur === '--version' && argv[i + 1]) args.version = argv[++i];
    else if (cur === '--skip-portable') args.skipPortable = true;
    else if (cur === '--help' || cur === '-h') {
      console.log('Usage: npm run release:prep -- --version <semver> [--skip-portable]');
      console.log('Example: npm run release:prep -- --version 2.3.0-beta');
      process.exit(0);
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
if (!args.version || !/^\d+\.\d+\.\d+(-[a-z0-9.]+)?$/i.test(args.version)) {
  console.error('Error: Provide a valid semver version via --version <x.y.z[-beta]>');
  process.exit(1);
}

// Guard against Windows file locks on an open Thornkeep window
if (process.platform === 'win32') {
  try {
    const out = execFileSync(
      'powershell.exe',
      ['-NoProfile', '-Command', '(Get-Process -Name "Thornkeep*" -ErrorAction SilentlyContinue | Measure-Object).Count'],
      { encoding: 'utf8' },
    ).trim();
    if (Number(out) > 0) {
      console.error('Error: Thornkeep is currently running. Close it before running release:prep.');
      process.exit(1);
    }
  } catch {
    // Ignore check errors
  }
}

const root = process.cwd();
const pkgPath = path.join(root, 'package.json');
const verPath = path.join(root, 'src', 'data', 'version.ts');

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const oldVer = pkg.version;
pkg.version = args.version;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
fs.writeFileSync(verPath, `export const APP_VERSION = '${args.version}';\n`, 'utf8');
console.log(`[release-prep] Bumped version: ${oldVer} -> ${args.version}`);

const run = (cmd) => {
  console.log(`\n[release-prep] > ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
};

run('npm run typecheck');
run('npm test');
run('npm run build');

if (!args.skipPortable) {
  run('npm run package:win');
  run('npm run package:portable');
  const portablePath = path.join(root, 'release', 'Thornkeep-Age-of-Embers-Portable.exe');
  if (fs.existsSync(portablePath)) {
    const buf = fs.readFileSync(portablePath);
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    console.log('\n=== Release Artifact Ready ===');
    console.log(`Version: ${args.version}`);
    console.log(`Asset:   ${portablePath}`);
    console.log(`Size:    ${buf.length.toLocaleString()} bytes (${(buf.length / (1024 * 1024)).toFixed(2)} MB)`);
    console.log(`SHA-256: ${sha256}`);
  } else {
    console.warn(`[release-prep] Warning: Expected portable exe not found at ${portablePath}`);
  }
} else {
  console.log('\n[release-prep] Skipped portable packaging (--skip-portable).');
}
