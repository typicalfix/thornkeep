// Exclusive player titles, badges & prestige frames verified via salted SHA-256 hashes.
// Plaintext codes are NEVER stored in the repository.

import type { PortraitFrameId } from '../types/game';

export type ExclusivePackId =
  | 'excl_architect'
  | 'excl_nethic_lord'
  | 'excl_vanguard'
  | 'excl_founder'
  | 'excl_patron'
  | 'excl_herald';

export interface ExclusivePackDef {
  id: ExclusivePackId;
  label: string;
  titleId: string;
  badgeId: string;
  frameId: PortraitFrameId;
  color: string;
  codeHash: string;
}

const EXCLUSIVE_CODE_SALT = 'thornkeep:age-of-embers:exclusive:v1';

// Pure synchronous SHA-256 (works identically in Electron renderer, Browser, and Node/Vitest)
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

function utf8Bytes(str: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str);
  }
  const out: number[] = [];
  for (let i = 0; i < str.length; i++) {
    let c = str.charCodeAt(i);
    if (c < 0x80) {
      out.push(c);
    } else if (c < 0x800) {
      out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
      const c2 = str.charCodeAt(++i);
      c = 0x10000 + (((c & 0x3ff) << 10) | (c2 & 0x3ff));
      out.push(
        0xf0 | (c >> 18),
        0x80 | ((c >> 12) & 0x3f),
        0x80 | ((c >> 6) & 0x3f),
        0x80 | (c & 0x3f),
      );
    } else {
      out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
  }
  return new Uint8Array(out);
}

export function sha256Hex(input: string): string {
  const bytes = utf8Bytes(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  const hiBits = Math.floor(bitLen / 0x100000000);
  const loBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, hiBits, false);
  view.setUint32(paddedLen - 4, loBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, '0')).join('');
}

export const EXCLUSIVE_PACKS: ExclusivePackDef[] = [
  {
    id: 'excl_architect',
    label: 'Keep Architect',
    titleId: 'excl_architect',
    badgeId: 'badge_excl_architect',
    frameId: 'architect_ember',
    color: '#ffd76b',
    codeHash: '9d709d5eca014e5061dee18015c57e048d7d72c93ee4ab30dbb534bf772aaef6',
  },
  {
    id: 'excl_nethic_lord',
    label: 'Lord of the Nethics',
    titleId: 'excl_nethic_lord',
    badgeId: 'badge_excl_nethic_lord',
    frameId: 'nethic_crown',
    color: '#d28cff',
    codeHash: '841b226b461d3bb6b96878ca5bc27ac44b8389c8b7725f34df3482b6e4a96a2d',
  },
  {
    id: 'excl_vanguard',
    label: 'Ember Vanguard',
    titleId: 'excl_vanguard',
    badgeId: 'badge_excl_vanguard',
    frameId: 'vanguard_crest',
    color: '#ff8b6b',
    codeHash: '3c35866dfab348984ac43c893d9d03ec6638791173946cd82e4e0d7a94aff6a6',
  },
  {
    id: 'excl_founder',
    label: 'Beta Founder',
    titleId: 'excl_founder',
    badgeId: 'badge_excl_founder',
    frameId: 'founder_halo',
    color: '#7cf6ff',
    codeHash: 'f7bc8a644b85b3482bbdfc27951aa0b40c31b5f24b704269a4af0936b8c3671e',
  },
  {
    id: 'excl_patron',
    label: 'Sovereign Patron',
    titleId: 'excl_patron',
    badgeId: 'badge_excl_patron',
    frameId: 'patron_gilt',
    color: '#f5cf78',
    codeHash: 'c4147a899167b863dd442aab843083dcec9da378b8e3c15e8e20c176e74d1e91',
  },
  {
    id: 'excl_herald',
    label: 'Herald of Embers',
    titleId: 'excl_herald',
    badgeId: 'badge_excl_herald',
    frameId: 'herald_radiance',
    color: '#ff8cd4',
    codeHash: '075ab87e3d355d04ab5414ae0ebc957bd5b52226e417eb4f2f91702e0d259cb7',
  },
];

export const EXCLUSIVE_PACKS_BY_ID: Record<string, ExclusivePackDef> = Object.fromEntries(
  EXCLUSIVE_PACKS.map((p) => [p.id, p]),
);

export function normalizeRedeemCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function hashRedeemCode(raw: string): string {
  return sha256Hex(`${EXCLUSIVE_CODE_SALT}|${normalizeRedeemCode(raw)}`);
}

export function matchExclusiveCode(raw: string): ExclusivePackDef | null {
  const norm = normalizeRedeemCode(raw);
  if (!norm) return null;
  const digest = sha256Hex(`${EXCLUSIVE_CODE_SALT}|${norm}`);
  for (const pack of EXCLUSIVE_PACKS) {
    if (pack.codeHash === digest) return pack;
  }
  return null;
}

export function sanitizeExclusiveIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && EXCLUSIVE_PACKS_BY_ID[item]) {
      valid.add(item);
    }
  }
  return Array.from(valid);
}
