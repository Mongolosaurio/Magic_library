// A forest as old as the world: trees as wide as towers, and beams of light that come down
// between them. In the middle stands the oldest one.
import { blank, type Grid } from '../../paint/art';
import { pixelNumber } from '../../paint/canvas';
import { mod, noise } from '../room/projection';
import type { Actor, Scenery } from './index';
import { clamp, dot, limb, put, ramp, shape, smoky, soft, toGrid, veil, type Sheet } from './tools';

const AIR = ramp(['#0c2018', '#123024', '#1b4530', '#2a5f3c', '#44804a', '#6fa45c', '#a5c878', '#d8e8a4', '#f8f8d4']);
const FAR = ramp(['#1d4a34', '#2a5f3e', '#3b774a', '#56935a', '#7cb06c']);
const OLD = ramp(['#1a2c1e', '#2a4228', '#435a30', '#66763e', '#98a052', '#d2cc7c']);
const BARK = ramp(['#070d0a', '#101a12', '#1e2a1a', '#334026', '#4e5a32', '#7c8446', '#b4b464']);
const LEAF = ramp(['#061009', '#0b1e12', '#13321c', '#1f4c28', '#357036', '#5c9a44', '#9cc85c']);
const GROUND = 0.8;

/** Light among the trees, brightest high in the middle. */
const lightAt = (sheet: Sheet, x: number, y: number) =>
  clamp(1 - Math.hypot((x / sheet.width - 0.52) * 1.25, (y / sheet.height - 0.3) * 1.05) / 0.72);

/** A trunk that opens into roots. `light` is where the light comes from: -1 left, 1 right. */
function trunk(
  sheet: Sheet, middle: number, wide: number, bottom: number, seed: number, color: ReturnType<typeof ramp>, base: number, light: number,
) {
  for (let y = 0; y < Math.min(sheet.height, bottom); y++) {
    const up = y / bottom;
    const half = (wide / 2) * (1 + 0.16 * soft(y, seed * 90, wide * 1.2) + 1.5 * clamp((up - 0.72) / 0.28) ** 2.6 + 0.35 * clamp(0.16 - up) * 4);
    const center = middle + (soft(y, seed * 50, bottom / 2) - 0.5) * wide * 0.5;
    for (let x = Math.ceil(center - half); x <= center + half; x++) {
      const across = (x - center) / half;
      // Deep furrows that run up the bark, wavering and opening at the roots.
      const furrow = soft((across * wide) / 2 + 500 + seed * 77, y * 0.12 + 300, Math.max(2.2, wide / 17));
      const knot = soft(x + seed * 200, y * 0.5 + 200, wide / 3.5);
      const round = across * light * 0.22 - across * across * 0.16 + clamp(across * light - 0.82) * 1.6;
      put(sheet, x, y, color(base + round + (furrow - 0.5) * 0.5 + (knot - 0.5) * 0.18, x, y));
    }
  }
}

/** A bunch of leaves: small tufts, light above and dark below. */
function leaves(sheet: Sheet, x: number, y: number, size: number, seed: number, base: number) {
  const tufts = Math.round(size * 1.1);
  for (let i = 0; i < tufts; i++) {
    const a = noise(i, seed) * 2 * Math.PI;
    const far = Math.sqrt(noise(i, seed + 1)) * size;
    const [cx, cy] = [Math.round(x + Math.cos(a) * far * 1.5), Math.round(y - size * 0.4 + (i / tufts) * size * 0.8 + Math.sin(a) * far * 0.45)];
    const light = base + 0.2 - (i / tufts) * 0.12 + (noise(i, seed + 2) - 0.5) * 0.22;
    for (let dy = -3; dy <= 3; dy++) {
      const half = 4 - Math.abs(dy) + (dy < 0 ? 0 : -1);
      for (let dx = -half; dx <= half; dx++) put(sheet, cx + dx, cy + dy, LEAF(light - dy * 0.05 - (dx > 1 ? 0.05 : 0), cx + dx, cy + dy));
    }
  }
}

function paintBack(sheet: Sheet) {
  const { width, height, pixels } = sheet;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const light = lightAt(sheet, x, y);
      const crowns = smoky(x + 100, y + 100, 46);
      pixels[y * width + x] = AIR(0.08 + light ** 1.3 * 0.85 + (crowns - 0.5) * 0.45 * (1 - y / height), x, y);
    }
  }
  // Trees and more trees, paler the further they are.
  for (let depth = 0; depth < 2; depth++) {
    const step = width / (depth ? 8 : 15);
    for (let i = 0; i < width / step; i++) {
      const x = (i + 0.2 + noise(i, depth + 7) * 0.6) * step;
      const wide = step * (depth ? 0.3 : 0.24) * (0.6 + noise(i, depth + 9) * 0.8);
      const side = x < width * 0.52 ? 1 : -1;
      trunk(sheet, x, wide, height * (GROUND - 0.05 + depth * 0.03), i + depth * 40, FAR, 0.62 - depth * 0.3 + lightAt(sheet, x, height * 0.3) * 0.25, side);
    }
  }
  // Ground under them, darker as it comes near.
  for (let y = Math.round(height * (GROUND - 0.08)); y < height; y++) {
    const near = (y / height - GROUND + 0.08) / 0.12;
    for (let x = 0; x < width; x++) {
      if (near > dot(x, y) * 0.5 + soft(x + 70, y * 3, 40) * 0.4) put(sheet, x, y, FAR(0.5 - near * 0.3 + (smoky(x, y * 3, 24) - 0.5) * 0.4, x, y));
    }
  }
  // The oldest tree, with its arms open.
  const size = Math.min(width * 0.4, height * 0.62);
  const middle = width / 2;
  const arm = (points: [number, number, number][]) =>
    limb(sheet, points.map(([x, y, thick]) => [middle + x * size, y * height, thick * size]), (across, along, x, y) =>
      OLD(0.42 - across * 0.24 + (soft(along * 0.15 + 90, across * 12 + 90, 2.4) - 0.5) * 0.45, x, y));
  for (const side of [-1, 1]) {
    arm([[side * 0.02, 0.5, 0.2], [side * 0.2, 0.4, 0.17], [side * 0.42, 0.3, 0.12], [side * 0.75, 0.2, 0.07], [side * 1.15, 0.17, 0.035], [side * 1.5, 0.06, 0.012]]);
    arm([[side * 0.5, 0.27, 0.08], [side * 0.66, 0.12, 0.05], [side * 0.72, -0.02, 0.03]]);
    arm([[side * 0.02, 0.4, 0.16], [side * 0.26, 0.15, 0.09], [side * 0.34, -0.03, 0.05]]);
    arm([[side * 0.85, 0.19, 0.04], [side * 1.02, 0.28, 0.024], [side * 1.2, 0.3, 0.01]]);
  }
  trunk(sheet, middle, size * 0.78, height * (GROUND + 0.05), 5, OLD, 0.42, 1);
  for (let i = 0; i < 44; i++) {
    const side = i % 2 ? 1 : -1;
    const out = 0.15 + noise(i, 61) * 1.5;
    leaves(sheet, middle + side * out * size, height * (0.1 + noise(i, 62) * 0.16 - out * 0.02), 22 + noise(i, 63) * 20, i + 70, 0.52);
  }
}

/** The nearest trees, one at each side, and a roof of dark leaves over everything. */
function paintFront(sheet: Sheet) {
  const { width, height } = sheet;
  // Moss on the ground, down to the bottom.
  const hill = (x: number) => height * (GROUND + 0.03) - soft(x + 40, 8, 70) * height * 0.05;
  for (let x = 0; x < width; x++) {
    for (let y = Math.round(hill(x)); y < height; y++) {
      const deep = (y - hill(x)) / (height * 0.2);
      put(sheet, x, y, LEAF(0.62 - deep * 0.55 + (smoky(x + 30, y * 2 + 30, 18) - 0.5) * 0.5, x, y));
    }
  }
  if (width >= 400) {
    const wide = width * 0.135;
    trunk(sheet, width * 0.035, wide, height * 0.93, 11, BARK, 0.3, 1);
    trunk(sheet, width * 0.965, wide, height * 0.93, 12, BARK, 0.3, -1);
    for (const side of [0, 1]) {
      const x = (at: number) => (side ? width * (1 - at) : width * at);
      // Moss in the hollows, and a stair of mushrooms that give light.
      for (let i = 0; i < 9; i++) leaves(sheet, x(noise(i, side + 80) * 0.09), height * (0.25 + noise(i, side + 82) * 0.62), 5 + noise(i, 84) * 7, i + side * 30 + 200, 0.4);
      for (let i = 0; i < 8; i++) mushroom(sheet, Math.round(x(0.075 + 0.028 * Math.sin(i * 1.4 + side))), Math.round(height * (0.42 + i * 0.05)), 5 + Math.floor(noise(i, side + 90) * 5));
      vine(sheet, x(0.125), height * 0.45, side + 1);
      vine(sheet, x(0.15), height * 0.28, side + 3);
    }
  }
  for (let i = 0; i < width / 9; i++) {
    const x = (i + noise(i, 31)) * 9;
    const side = Math.abs(x / width - 0.5) * 2;
    leaves(sheet, x, height * (0.01 + side ** 3 * 0.1) - noise(i, 32) * 8, 12 + side * 12, i + 300, 0.12 + (1 - side) * 0.1);
  }
}

function mushroom(sheet: Sheet, x: number, y: number, size: number) {
  const [light, base, dark] = ['#e8fff0', '#7fe8c4', '#2f8c80'].map(pixelNumber);
  for (let dy = -Math.ceil(size / 2); dy <= 1; dy++) {
    const half = dy > 0 ? size * 0.7 : size * Math.sqrt(1 - (dy / (size / 2 + 1)) ** 2);
    for (let dx = -Math.round(half); dx <= half; dx++) put(sheet, x + dx, y + dy, dy > 0 ? dark : dy < -size / 4 ? light : base);
  }
}

function vine(sheet: Sheet, x: number, long: number, seed: number) {
  for (let y = 0; y < long; y++) {
    const at = Math.round(x + Math.sin(y / 23 + seed) * 4);
    put(sheet, at, y, LEAF(0.3, at, y));
    if (mod(y + seed * 3, 7) < 1) {
      const side = noise(Math.floor(y / 7), seed) > 0.5 ? 1 : -1;
      for (const [a, b, light] of [[1, 0, 0.5], [2, 0, 0.6], [3, 1, 0.5], [1, 1, 0.4], [2, 1, 0.45], [2, 2, 0.35]]) put(sheet, at + a * side, y + b, LEAF(light, at, y));
    }
  }
}

/** Beams of light that fall from the leaves, with dust inside. */
const beams = (from: number, many: number): Actor => ({
  still: true,
  make: (seed, width, height) => (_, pixels) => {
    const sheet = { width, height, pixels };
    const warm = pixelNumber('#f6f39a');
    for (let i = 0; i < many; i++) {
      const x = width * (from + (i / many) * 0.8 + noise(i, seed) * 0.08);
      const wide = width * (0.014 + noise(i, seed + 1) * 0.03);
      const slant = height * (0.42 - (x / width) * 0.95);
      shape(sheet, [[x, 0], [x + wide, 0], [x + wide * 2.3 - slant, height], [x - wide * 0.6 - slant, height]], (px, py) => {
        const left = 1 - py / height;
        const dust = noise(px, py) > 0.997 ? 0.5 : 0;
        // In few steps, like the rest of the drawing.
        return veil(warm, (Math.floor(left ** 0.8 * 5 + dot(px, py)) / 5) * 0.26 + dust * left);
      });
    }
  },
});

function mist(): Grid {
  const grid = blank(640, 90);
  for (let y = 0; y < 90; y++) {
    for (let x = 0; x < 640; x++) {
      const a = (x / 640) * 2 * Math.PI;
      const gas = smoky(Math.cos(a) * 102 + 400, Math.sin(a) * 102 + y * 2.6 + 400, 50) * Math.sin((y / 90) * Math.PI) ** 0.7;
      if (gas > 0.36 + dot(x, y) * 0.14) grid.cells[y * 640 + x] = gas > 0.55 ? '#d8ecc0' : '#8fbf90';
    }
  }
  return grid;
}

/** Roots, ferns, mushrooms and flowers where the floor meets the forest. */
function edge(): Grid {
  const [WIDE, TALL] = [320, 46];
  const sheet: Sheet = { width: WIDE, height: TALL, pixels: new Uint32Array(WIDE * TALL) };
  const top = (x: number) => TALL - 11 - 3 * Math.sin((x / WIDE) * 4 * Math.PI) - 2 * Math.sin((x / WIDE) * 14 * Math.PI);
  for (let x = 0; x < WIDE; x++) for (let y = Math.round(top(x)); y < TALL; y++) put(sheet, x, y, LEAF(0.5 - (y - top(x)) * 0.045 + (noise(x, y) - 0.5) * 0.12, x, y));
  // Roots that come out of the moss and go back in.
  for (const [x, long, tall] of [[24, 70, 14], [150, 84, 18], [236, 60, 12]]) {
    limb(sheet, [[x, TALL - 4, 4], [x + long * 0.25, TALL - 7 - tall, 5], [x + long * 0.65, TALL - 6 - tall * 0.8, 4], [x + long, TALL - 3, 3]], (across, along, px, py) =>
      BARK(0.52 - across * 0.3 + (soft(along * 0.2, across * 5 + 50, 2) - 0.5) * 0.3, px, py));
  }
  for (let i = 0; i < 13; i++) {
    const x = 14 + (i * (WIDE - 28)) / 12 + noise(i, 3) * 8 - 4;
    for (let n = -3; n <= 3; n++) {
      const long = 13 + noise(i, 4) * 9;
      for (let t = 0; t < long; t++) {
        const px = Math.round(x + n * t * 0.32);
        const py = Math.round(top(clamp(x, 0, WIDE)) + 2 - t * (1.2 - Math.abs(n) * 0.18) + t * t * 0.022 * Math.abs(n));
        put(sheet, px, py, LEAF(0.5 + (n < 0 ? 0.2 : 0.05) + t * 0.012, px, py));
        if (t % 2) for (const dy of [-1, 1]) put(sheet, px + Math.sign(n || 1), py + dy, LEAF(0.62 + (n < 0 ? 0.15 : 0), px, py));
      }
    }
  }
  for (const [x, size] of [[44, 5], [53, 3], [128, 6], [138, 4], [214, 5], [290, 6], [280, 3]]) {
    const foot = Math.round(top(x));
    for (let y = foot - size; y < foot + 2; y++) for (const dx of [0, 1]) put(sheet, x + dx, y, pixelNumber(dx ? '#a8c8a0' : '#f0f8d8'));
    mushroom(sheet, x, foot - size, size);
  }
  for (const x of [8, 88, 176, 256, 306]) {
    const y = Math.round(top(x)) - 2;
    for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) put(sheet, x + a, y + b, pixelNumber('#ffd6f2'));
    put(sheet, x, y, pixelNumber('#ffe08a'));
  }
  return toGrid(sheet);
}

export const grove: Scenery = {
  paintBack,
  layers: [
    { draw: mist, top: 0.6, seconds: 170, opacity: 0.4 },
    { draw: mist, top: 0.7, seconds: 100, opacity: 0.45 },
  ],
  paintFront,
  fixtures: [
    { actor: beams(0.14, 8), place: (width, height) => ({ x: 0, y: 0, width, height: Math.round(height * 0.84) }), glow: 13 },
  ],
  edge,
};
