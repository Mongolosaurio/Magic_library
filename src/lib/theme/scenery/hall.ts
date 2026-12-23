// The main hall of the Murim Alliance, where the masters of every sect meet: columns of red
// lacquer with golden dragons, a painted ceiling and the signs of the alliance. It has seen
// centuries go by: the lacquer is worn, the gold is dull and the wood is cracked.
import { blank, type Grid } from '../../paint/art';
import { pixelNumber } from '../../paint/canvas';
import { mod, noise } from '../room/projection';
import type { Actor, Scenery } from './index';
import { inked, signs } from './signs';
import { box, clamp, dot, put, ramp, shape, smoky, soft, toGrid, veil, type Sheet } from './tools';

const WOOD = ramp(['#0c0504', '#1a0b08', '#2c130c', '#451f12', '#66311a', '#8e4a26', '#b87038']);
const LACQUER = ramp(['#16050a', '#2c080c', '#4c0e10', '#741816', '#9c2a1e', '#c4492c', '#e88050']);
const GILT = ramp(['#2a1406', '#54300e', '#865418', '#b88028', '#e0b04a', '#ffe08c', '#fff8d4']);
const PAINT = ramp(['#081412', '#0e2624', '#163e3a', '#245c50', '#3c806a', '#68a888']);
const PAPER = ramp(['#4a2410', '#86501e', '#c4883a', '#eec068', '#ffe8a8', '#fff8dc']);
const STONE = ramp(['#0a0706', '#18100d', '#2a1d17', '#403028', '#5c483a', '#806a54']);

/** The hall is a long box: its far end is seen `END` times smaller than the near one. */
const END = 2.5;
/** Where the eye looks, from the top. */
const EYE = 0.5;
const HALF = 0.5;
/** How far away each row of columns is. */
const ROWS = [2.2, 1.75, 1.36, 1.04];

/** The roof is lost in the dark, so the texts over it are easy to read. */
const dusk = (sheet: Sheet, y: number) => 
  // Upright windows have texts further down.
  clamp((y / sheet.height - (sheet.width < sheet.height ? 0.14 : 0.02)) / 0.2, 0.3);

/** The middle of the hall is behind the bookcase, so its walls are what is seen. */
function paintBack(sheet: Sheet) {
  const { width, height, pixels } = sheet;
  const [cx, cy] = [width / 2, height * EYE];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [a, b] = [(x + 0.5 - cx) / (width * HALF), (y + 0.5 - cy) / (height * EYE)];
      const near = Math.max(Math.abs(a), Math.abs(b), 1 / END);
      const far = 1 / near;
      const [u, v] = [a * far, b * far];
      const light = 0.82 - (far - 1) * 0.12;
      const worn = smoky(x + 90, y + 90, 26) - 0.5;
      let color: number;
      if (near === 1 / END) color = farWall(u * (width / height), v, x, y, worn);
      else if (near === Math.abs(b)) color = b < 0 ? ceiling(u, far, x, y, light * dusk(sheet, y), worn * 0.7) : floor(u, far, x, y, worn);
      else color = sideWall(far, v, x, y, light * (v < -0.62 ? dusk(sheet, y) : 1), worn);
      pixels[y * width + x] = color;
    }
  }
  for (const far of ROWS) {
    beam(sheet, far);
    for (const side of [-1, 1]) column(sheet, far, side);
  }
  plaque(sheet);
}

/** Squares of blue and green with a golden flower, between beams with a golden line. */
function ceiling(u: number, far: number, x: number, y: number, light: number, worn: number): number {
  const [a, b] = [mod(u * 7 + 0.5, 1) - 0.5, mod(far * 7, 1) - 0.5];
  const out = Math.max(Math.abs(a), Math.abs(b));
  const shine = light * 0.62 + worn * 0.35;
  if (out > 0.43) return WOOD(shine * 0.55, x, y);
  if (out > 0.37) return GILT(shine * 0.72, x, y);
  const round = Math.hypot(a, b);
  const petal = 0.17 + 0.05 * Math.cos(Math.atan2(b, a) * 8);
  if (round < 0.05 || Math.abs(round - 0.3) < 0.025) return GILT(shine * 0.85, x, y);
  if (round < petal) return LACQUER(shine * 0.85, x, y);
  return PAINT(shine * (round < 0.3 ? 0.9 : 0.6), x, y);
}

/** Slabs of old stone, with a red carpet towards the far end. */
function floor(u: number, far: number, x: number, y: number, worn: number): number {
  if (Math.abs(u) < 0.3) return Math.abs(u) > 0.27 ? GILT(0.45 + worn * 0.4, x, y) : LACQUER(0.4 + worn * 0.4, x, y);
  const row = Math.floor(far * 6);
  const [a, b] = [mod(u * 5 + (row % 2) * 0.5, 1), mod(far * 6, 1)];
  const slab = noise(Math.floor(u * 5 + (row % 2) * 0.5), row) * 0.16;
  // The polished stone gives back the light of the windows.
  return STONE(a < 0.03 || b < 0.05 ? 0.08 : 0.4 + slab + worn * 0.3 + clamp(Math.abs(u) - 0.55) * 0.5, x, y);
}

/** Lattice windows of paper with the light of the evening behind, over carved panels. */
function sideWall(far: number, v: number, x: number, y: number, light: number, worn: number): number {
  const bay = mod((1 / far) * 9.5, 1);
  if (v < -0.62) {
    // A painted frieze under the ceiling.
    const wave = Math.sin(far * 60) * 0.03;
    if (Math.abs(v + 0.65) < 0.018 || Math.abs(v + 0.93) < 0.018) return GILT(light * 0.6 + worn * 0.4, x, y);
    return Math.abs(v + 0.79 + wave) < 0.03 ? GILT(light * 0.55 + worn * 0.3, x, y) : PAINT(light * 0.55 + worn * 0.4, x, y);
  }
  if (bay < 0.07 || bay > 0.93 || Math.abs(v - 0.42) < 0.03 || v > 0.93) return LACQUER(light * 0.5 + worn * 0.35, x, y);
  if (v > 0.42) {
    const out = Math.max(Math.abs(bay - 0.5) / 0.36, Math.abs(v - 0.68) / 0.18);
    return Math.abs(out - 0.92) < 0.06 ? GILT(light * 0.5 + worn * 0.4, x, y) : WOOD(light * 0.42 + worn * 0.35, x, y);
  }
  const [a, b] = [mod(bay * 6, 1), mod(v * 9, 1)];
  const square = Math.max(Math.abs(bay - 0.5) / 0.43, Math.abs(v + 0.1) / 0.5);
  if (a < 0.16 || b < 0.13 || Math.abs(square - 0.5) < 0.04) return WOOD(0.2 + worn * 0.2, x, y);
  // Some papers are torn or darker: nobody has changed them in years.
  const old = noise(Math.floor(bay * 6) + Math.floor((1 / far) * 9.5) * 7, Math.floor(v * 9));
  return old > 0.95 ? WOOD(0.08, x, y) : PAPER(0.62 + worn * 0.5 - old * 0.22 - Math.max(0, v) * 0.4, x, y);
}

/** At the far end, a golden sun with the sign of the martial world. */
function farWall(across: number, v: number, x: number, y: number, worn: number): number {
  const v0 = v + 0.05;
  const round = Math.hypot(across, v0);
  const rays = Math.sin(Math.atan2(v0, across) * 32);
  if (round < 0.52) {
    const size = 0.56 / 28;
    if (inked(signs.martial, Math.floor(across / size + 14), Math.floor(v0 / size + 14))) return LACQUER(0.5 + worn * 0.4, x, y);
    return GILT(0.68 - round * 0.35 + worn * 0.5, x, y);
  }
  if (round < 0.56 || Math.abs(round - 0.74) < 0.012) return GILT(0.85 + worn * 0.3, x, y);
  if (round < 0.74) return rays > 0 ? GILT(0.5 + worn * 0.4, x, y) : LACQUER(0.32 + worn * 0.4, x, y);
  const panel = Math.max(Math.abs(mod(across * 3, 1) - 0.5), Math.abs(mod(v * 3, 1) - 0.5));
  return panel > 0.45 ? GILT(0.4 + worn * 0.3, x, y) : WOOD(0.36 + worn * 0.4, x, y);
}

/** A painted beam across the hall, on the brackets of its columns. */
function beam(sheet: Sheet, far: number) {
  const { width, height } = sheet;
  const [half, top] = [(width * HALF) / far, height * EYE * (1 - 0.98 / far)];
  const tall = (height * 0.075) / far;
  const [left, right] = [width / 2 - half, width / 2 + half];
  box(sheet, left, top, right, top + tall, (x, y) => {
    const [a, b] = [((x - width / 2) / half) * 6, (y - top) / tall];
    const worn = smoky(x + 40, y + 40, 20) - 0.5;
    const light = (0.66 - (far - 1) * 0.12 + worn * 0.4) * dusk(sheet, y);
    if (b < 0.1 || (b > 0.82 && b < 0.92)) return GILT(light, x, y);
    if (b > 0.92) return WOOD(0.06, x, y);
    // Pointed panels in turns: blue with a golden thread, and red.
    const panel = Math.abs(mod(a, 2) - 1) + Math.abs(b - 0.46) * 0.35;
    if (Math.abs(panel - 0.62) < 0.035) return GILT(light * 0.95, x, y);
    if (panel < 0.62) return Math.abs(b - 0.46 - Math.sin(a * 14) * 0.16) < 0.07 ? GILT(light * 0.85, x, y) : PAINT(light * 0.9, x, y);
    return LACQUER(light * 0.8, x, y);
  });
}

/** A column of red lacquer with a golden dragon coiled around it. */
function column(sheet: Sheet, far: number, side: number) {
  const { width, height } = sheet;
  const middle = width / 2 + side * ((width * 0.475) / far);
  const half = Math.max(3, (Math.min(width, height * 1.6) * 0.036) / far);
  const [top, bottom] = [height * EYE * (1 - 0.86 / far), height * EYE * (1 + 0.93 / far)];
  const base = 0.6 - (far - 1) * 0.16;
  // Brackets that open like a flower to hold the beam.
  for (let i = 0; i < 4; i++) {
    const [wide, y] = [half * (2.7 - i * 0.42), top + i * half * 0.36];
    box(sheet, middle - wide, y, middle + wide, y + half * 0.36, (px, py) => {
      const block = mod((px - middle) / half, 0.8) < 0.5;
      const light = base * dusk(sheet, py);
      return py - y < 1.2 ? GILT(light, px, py) : i % 2 ? PAINT(block ? light : 0.1, px, py) : LACQUER(block ? light * 0.8 : 0.08, px, py);
    });
  }
  const pitch = half * 5.4;
  // The body ends where the head begins.
  const neck = Math.ceil((top + half * 1.4) / pitch + 0.45) * pitch + pitch * 0.25;
  box(sheet, middle - half, top + half * 1.4, middle + half, bottom, (x, y) => {
    const a = clamp((x + 0.5 - middle) / half, -1, 1);
    const turn = Math.asin(a) / Math.PI;
    // Light from the middle of the hall, and a thin shine.
    const round = -a * side * 0.2 - a * a * 0.3 + (Math.abs(a + side * 0.42) < 0.09 ? 0.2 : 0);
    const worn = smoky(x + far * 900, y * 0.6 + 90, half * 1.1);
    /** The lacquer. Where it fell, the old wood shows. */
    const red = () => {
      if (worn > 0.72) return WOOD(base * 0.72 + round + (soft(x, y * 0.15 + 50, 2) - 0.5) * 0.3, x, y);
      const crack = Math.abs(soft(x * 1.4 + 300, y * 0.13 + 300, half * 0.7) - 0.5) < 0.012 ? -0.25 : 0;
      return LACQUER(base * 0.86 + round + (worn - 0.5) * 0.25 + crack, x, y);
    };
    // The body of the dragon goes up around the column.
    const wave = mod(y / pitch + turn * 0.5 + Math.sin((y / pitch) * 5) * 0.05, 1);
    const body = Math.abs(wave - 0.5) / 0.15;
    const under = y - neck - (a * side + 1) * half * 0.2;
    if (under < 0) return red();
    if (body < 1) {
      const scales = mod((turn * 9 - y / half * 2.1), 1) < 0.28 ? -0.16 : 0.03;
      return GILT(base + round + 0.12 - (wave - 0.5) * 1.7 + scales + (worn - 0.5) * 0.7, x, y);
    }
    // Its mane, and claws now and then.
    if (body < 1.45 && wave < 0.5 && mod(y / half * 2.4 + turn * 7, 1) < 0.5) return GILT(base + round - 0.08, x, y);
    if (body < 2.1 && wave > 0.5 && mod(y / pitch * 2, 1) < 0.16 && mod(turn * 14, 1) < 0.55) return GILT(base + round, x, y);
    return body < 1.3 ? LACQUER(0.08, x, y) : red();
  });
  dragonHead(sheet, middle, neck, half, -side, base);
  // A golden ring and a drum of stone at its foot.
  box(sheet, middle - half * 1.08, bottom - half * 0.9, middle + half * 1.08, bottom - half * 0.5, (x, y) => GILT(base + 0.1 - ((x - middle) / half) ** 2 * 0.3, x, y));
  for (let y = Math.round(bottom - half * 0.4); y < bottom + half * 0.7; y++) {
    const wide = half * (1.25 + 0.25 * Math.sin(((y - bottom) / half + 0.4) * 2.4));
    box(sheet, middle - wide, y, middle + wide, y, (x) => STONE(base + 0.12 - Math.abs(x - middle + side * half * 0.4) / wide * 0.4 + (noise(x, y) - 0.5) * 0.12, x, y));
  }
}

/** The head of a column's dragon, that looks to the middle of the hall. */
function dragonHead(sheet: Sheet, middle: number, y: number, size: number, look: number, base: number) {
  const at = (points: [number, number][]) => points.map(([a, b]): [number, number] => [middle + a * size * look, y + b * size]);
  const gilt = (light: number) => (px: number, py: number) => GILT(base + light - ((py - y) / size) * 0.22 + (smoky(px + 30, py + 30, 7) - 0.5) * 0.4, px, py);
  const dark = (px: number, py: number) => LACQUER(0.04, px, py);
  // Mane, horns, open jaws with a pearl, and the eye.
  for (const [a, b] of [[-1.5, -0.5], [-1.7, 0.15], [-1.45, 0.75], [-1, 1.2]]) shape(sheet, at([[-0.2, b * 0.3 - 0.25], [a, b], [-0.1, b * 0.3 + 0.3]]), gilt(-0.12));
  shape(sheet, at([[-0.9, -0.75], [0.35, -0.85], [0.75, -0.42], [1.75, -0.4], [1.95, 0.02], [0.9, 0.18], [1.65, 0.78], [0.5, 0.85], [-0.8, 0.8]]), dark);
  shape(sheet, at([[-0.8, -0.65], [0.3, -0.75], [0.7, -0.32], [1.7, -0.32], [1.85, -0.02], [0.6, 0.14], [-0.8, 0.4]]), gilt(0.14));
  shape(sheet, at([[-0.7, 0.3], [0.5, 0.3], [1.55, 0.7], [0.5, 0.76], [-0.7, 0.7]]), gilt(-0.04));
  for (const from of [-0.35, 0.05]) shape(sheet, at([[from, -0.6], [from - 0.95, -1.5], [from - 0.75, -1.65], [from + 0.3, -0.7]]), gilt(0.2));
  for (const a of [0.8, 1.15, 1.5]) shape(sheet, at([[a, 0.06], [a + 0.1, 0.36], [a + 0.2, 0.04]]), () => GILT(1, 0, 0));
  const eye = Math.max(1, Math.round(size * 0.12));
  box(sheet, middle + look * size * 0.35 - eye, y - size * 0.36 - eye, middle + look * size * 0.35 + eye, y - size * 0.36 + eye, dark);
  put(sheet, Math.round(middle + look * size * 0.35), Math.round(y - size * 0.36), LACQUER(1, 0, 0));
}

/** The sign over the hall. As in the old ones, it is read from right to left: 武林盟. */
function plaque(sheet: Sheet) {
  const { width, height } = sheet;
  if (width < 400) return;
  const [wide, tall] = [124, 44];
  const [left, top] = [Math.round((width - wide) / 2), Math.round(height * 0.03)];
  for (const x of [left + 14, left + wide - 15]) for (let y = 0; y < top; y++) put(sheet, x, y, GILT(y % 4 < 2 ? 0.7 : 0.35, x, y));
  box(sheet, left, top, left + wide - 1, top + tall - 1, (x, y) => {
    const out = Math.min(x - left, y - top, left + wide - 1 - x, top + tall - 1 - y);
    const worn = smoky(x + 700, y + 700, 14) - 0.5;
    if (out < 1) return WOOD(0, x, y);
    // A carved frame.
    if (out < 6) return GILT(0.62 + (out === 1 ? 0.25 : out === 5 ? -0.3 : 0) + (mod(x + y, 6) < 2 ? -0.18 : 0) + worn * 0.6, x, y);
    return PAINT(0.16 + (soft(x * 0.2 + 40, y + 40, 2.5) - 0.5) * 0.16 + worn * 0.16, x, y);
  });
  [signs.alliance, signs.forest, signs.martial].forEach((sign, i) => {
    const from = left + 13 + i * 35;
    for (let y = 0; y < 28; y++) {
      for (let x = 0; x < 28; x++) {
        const [px, py] = [from + x, top + 8 + y];
        if (inked(sign, x, y)) put(sheet, px, py, GILT(0.86 - y * 0.008 + (smoky(px + 70, py + 70, 9) - 0.5) * 0.7, px, py));
        else if (inked(sign, x - 1, y - 1)) put(sheet, px, py, WOOD(0, px, py));
      }
    }
  });
}

/** A long banner of old silk that moves with the air. */
const banner = (sign: string[]): Actor => ({
  make: (seed, width, height) => {
    const [wide, long] = [width - 10, height - 8];
    /** The color of the cloth and its light, before the folds. */
    const cloth = (x: number, y: number): [typeof GILT, number] => {
      const aside = Math.min(x, wide - 1 - x);
      const worn = smoky(x + seed * 100, y + 60, 15) - 0.5;
      if (aside < 1) return [LACQUER, 0.1];
      if (aside === 2 || y === 4 || Math.abs(y - long * 0.74) < 1) return [GILT, 0.62 + worn * 0.6];
      if (inked(sign, Math.floor(x - (wide - 28) / 2), Math.floor(y - long * 0.18))) return [GILT, 0.86 + worn * 0.4];
      // Under the sign, a cloud in a circle.
      const [a, b] = [x - wide / 2 + 0.5, y - long * 0.56];
      const ring = Math.hypot(a, b);
      if (Math.abs(ring - 9) < 0.8 || (ring < 7 && Math.abs(Math.sin(ring * 1.3 + Math.atan2(b, a))) < 0.3)) return [GILT, 0.55];
      return [LACQUER, 0.42 + worn * 0.3];
    };
    // Worked out once: only the folds change from one picture to the next.
    const woven = Array.from({ length: long * wide }, (_, i) => {
      const [x, y] = [i % wide, Math.floor(i / wide)];
      // The end is cut in a point, and frayed.
      const end = long * 0.86 + (1 - Math.abs(x / wide - 0.5) * 2) * long * 0.13 - noise(x, seed) * 4;
      return y > end ? undefined : cloth(x, y);
    });
    const rod = GILT(0.8, 0, 0);
    return (seconds, pixels) => {
      const sheet = { width, height, pixels };
      for (let y = 0; y < long; y++) {
        const loose = (y / long) ** 1.4;
        const push = Math.sin(seconds * 1.3 + seed * 2 - y / 24) * 3.2 * loose;
        for (let x = 0; x < wide; x++) {
          const thread = woven[y * wide + x];
          if (!thread) continue;
          const light = Math.cos(seconds * 1.3 + seed * 2 - y / 24 + x / 13) * 0.11 * loose;
          const [px, py] = [Math.round(x + 5 + push), y + 3];
          put(sheet, px, py, thread[0](thread[1] + light, px, py));
        }
      }
      for (let x = 1; x < width - 1; x++) for (let y = 0; y < 3; y++) put(sheet, x, y, y === 1 ? rod : GILT(y ? 0.3 : 1, x, y));
    };
  },
});

/** The light of the windows, that falls across the hall. */
const shafts: Actor = {
  still: true,
  make: (_, width, height) => (__, pixels) => {
    const sheet = { width, height, pixels };
    const warm = pixelNumber('#ffd890');
    for (const side of [-1, 1]) {
      const at = (x: number) => (side < 0 ? x * width : width - x * width);
      for (let i = 0; i < 4; i++) {
        const from = 0.02 + i * 0.075;
        shape(sheet, [[at(from), height * (0.2 + i * 0.05)], [at(from + 0.045), height * (0.2 + i * 0.05)], [at(from + 0.22), height], [at(from + 0.12), height]], (x, y) =>
          veil(warm, (Math.floor((1 - y / height) * 4 + dot(x, y)) / 4) * 0.2 + (noise(x, y) > 0.9975 ? 0.35 : 0)));
      }
    }
  },
};

/** Smoke of incense. */
function incense(): Grid {
  const grid = blank(640, 130);
  for (let y = 0; y < 130; y++) {
    for (let x = 0; x < 640; x++) {
      const a = (x / 640) * 2 * Math.PI;
      const gas = Math.abs(smoky(Math.cos(a) * 102 + 400, Math.sin(a) * 102 + y * 2 + 400, 48) - 0.5);
      if (gas < 0.05 * Math.sin((y / 130) * Math.PI) * (0.4 + dot(x, y))) grid.cells[y * 640 + x] = '#e8d4b0';
    }
  }
  return grid;
}

/** Racks with the weapons of the masters, between low posts. */
function edge(): Grid {
  const [WIDE, TALL] = [192, 74];
  const sheet: Sheet = { width: WIDE, height: TALL, pixels: new Uint32Array(WIDE * TALL) };
  const STEEL = ramp(['#1c2024', '#3c464c', '#6e7c80', '#a8b8b8', '#e8f4ec']);
  const rect = (x: number, y: number, wide: number, tall: number, color: ReturnType<typeof ramp>, light: number) =>
    box(sheet, x, y, x + wide - 1, y + tall - 1, (px, py) => color(light - (px - x) / wide * 0.25 - (py === y + tall - 1 ? 0.2 : 0) + (noise(px, py >> 2) - 0.5) * 0.1, px, py));
  // The step at the foot of the wall.
  rect(0, TALL - 7, WIDE, 7, STONE, 0.62);
  rect(0, TALL - 8, WIDE, 1, STONE, 0.95);
  const weapons = [
    // A spear with its red tassel.
    (x: number) => {
      rect(x, 14, 2, 52, WOOD, 0.75);
      shape(sheet, [[x - 2, 11], [x + 1, 0], [x + 4, 11], [x + 1, 14]], (px, py) => STEEL(px < x + 1 ? 0.95 : 0.5, px, py));
      for (let y = 14; y < 23; y++) for (let dx = -2; dx < 4; dx++) if (noise(dx, y) > (y - 14) / 14) put(sheet, x + dx, y, LACQUER(0.85 - (y - 14) * 0.05, x + dx, y));
    },
    // A crescent blade.
    (x: number) => {
      rect(x, 20, 2, 46, LACQUER, 0.7);
      shape(sheet, [[x, 24], [x + 8, 15], [x + 9, 5], [x + 3, 0], [x + 5, 8], [x - 1, 13], [x - 5, 11], [x - 2, 18]], (px, py) => STEEL(px > x + 4 ? 0.98 : 0.55, px, py));
      rect(x - 1, 23, 4, 3, GILT, 0.85);
    },
    // A straight sword in its sheath.
    (x: number) => {
      rect(x, 27, 3, 39, PAINT, 0.75);
      rect(x - 2, 24, 7, 3, GILT, 0.85);
      rect(x, 14, 3, 10, WOOD, 0.6);
      rect(x, 11, 3, 3, GILT, 0.95);
      for (const y of [34, 48, 62]) rect(x, y, 3, 2, GILT, 0.75);
    },
    // A staff with rings.
    (x: number) => {
      rect(x, 10, 2, 56, WOOD, 0.95);
      for (const y of [10, 24, 50, 62]) rect(x - 1, y, 4, 3, GILT, 0.8);
      for (let a = 0; a < 6.3; a += 0.2) put(sheet, Math.round(x + 0.5 + Math.cos(a) * 5), Math.round(5 + Math.sin(a) * 5), GILT(0.8 - Math.sin(a) * 0.2, x, 5));
    },
  ];
  for (let i = 0; i < 2; i++) {
    const from = i * 96 + 6;
    weapons.forEach((draw, n) => draw(from + 14 + ((n + i * 2) % 4) * 17));
    // The rack, in front of the shafts and behind nothing.
    for (const y of [32, 56]) {
      rect(from, y, 84, 4, LACQUER, 0.72);
      rect(from, y, 84, 1, LACQUER, 1);
    }
    for (const x of [from, from + 80]) {
      rect(x, 25, 5, 42, LACQUER, 0.62);
      rect(x - 1, 22, 7, 3, GILT, 0.8);
      rect(x - 2, 64, 9, 3, GILT, 0.65);
    }
  }
  return toGrid(sheet);
}

/** Banners hang between the first two rows of columns. Narrow windows have no room for them. */
const hang = (side: number) => (width: number, height: number) => {
  const wide = 50;
  return { x: width < 400 ? -200 : Math.round(width / 2 + side * width * 0.4 - wide / 2), y: Math.round(height * 0.16), width: wide, height: Math.round(height * 0.44) };
};

export const hall: Scenery = {
  paintBack,
  layers: [{ draw: incense, top: 0.42, seconds: 140, opacity: 0.22 }],
  fixtures: [
    { actor: banner(signs.hero), place: hang(-1) },
    { actor: banner(signs.justice), place: hang(1) },
    { actor: shafts, place: (width, height) => ({ x: 0, y: 0, width, height: Math.round(height * 0.86) }), glow: 14 },
  ],
  edge,
};
