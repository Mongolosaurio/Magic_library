// The tower: great windows of stone, high over a kingdom that sleeps under the moon.
import { blank, type Grid } from '../../paint/art';
import { pixelNumber } from '../../paint/canvas';
import { mod, noise } from '../room/projection';
import type { Actor, Scenery } from './index';
import { box, clamp, dot, limb, put, ramp, shape, smoky, soft, toGrid, type Sheet } from './tools';

const NIGHT = ramp(['#0a0a20', '#100f2e', '#19163e', '#251d50', '#352762', '#4b3474', '#694683', '#8d5e8e', '#b57f96']);
const STONE = ramp(['#0b0815', '#161024', '#251d38', '#33294c', '#463a62', '#60517c', '#85749c', '#b0a0c0']);
const LAND = ramp(['#0a0a1c', '#10112a', '#181a3a', '#22264a', '#31385e', '#4a5278']);
const CASTLE = ramp(['#0e0c22', '#1a1634', '#282148', '#3a305e', '#544676', '#7a6a96', '#a898b8']);
const LIGHTS = ['#ffe49a', '#f4b04a', '#d8782e'].map(pixelNumber);

/** Where the land begins, from the top. */
const HORIZON = 0.56;

/**
 * How deep inside a window a point is, in pixels: below 0 it is on the wall. There is a great
 * window in the middle and a narrow one at each side, if there is room.
 */
function inWindow(width: number, height: number, x: number, y: number): number {
  const arch = (middle: number, half: number, top: number, bottom: number) => {
    const [a, b] = [Math.abs(x - middle), y - top];
    // A pointed arch: two arcs that meet at the top.
    const rise = half * 1.25;
    const radius = (half * half + rise * rise) / (2 * half);
    const side = b < rise ? radius - Math.hypot(a + radius - half, rise - b) : half - a;
    return Math.min(side, bottom - y);
  };
  const narrow = width < 400;
  const great = arch(width / 2, width * (narrow ? 0.44 : 0.335), height * (narrow ? 0.18 : 0.035), height * 0.87);
  if (narrow) return great;
  const aside = arch(x < width / 2 ? width * 0.072 : width * 0.928, width * 0.052, height * 0.2, height * 0.83);
  return Math.max(great, aside);
}

function paintBack(sheet: Sheet) {
  const { width, height, pixels } = sheet;
  const horizon = height * HORIZON;
  const [mx, my, size] = [width * 0.545, height * 0.22, Math.min(width, height) * 0.058];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const down = clamp(y / horizon);
      const halo = 0.4 * clamp(1 - Math.hypot(x - mx, y - my) / (size * 6)) ** 2;
      const cloud = clamp((smoky(x * 0.45 + 300, y * 1.6 + 300, 40) - 0.52) * 1.4) * 0.6;
      pixels[y * width + x] = NIGHT(0.05 + down ** 2 * 0.8 + halo + cloud * (0.3 + down), x, y);
    }
  }
  const stars = ['#8c88c8', '#d8d4f8', '#fff6e0'].map(pixelNumber);
  for (let i = 0; i < (width * horizon) / 420; i++) {
    const kind = noise(i, 3);
    const [x, y] = [Math.floor(noise(i, 1) * width), Math.floor(noise(i, 2) ** 1.4 * horizon * 0.85)];
    put(sheet, x, y, stars[kind > 0.85 ? 2 : kind > 0.5 ? 1 : 0]);
    if (kind > 0.96) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(sheet, x + a, y + b, stars[0]);
  }
  // A crescent moon, with the rest of it just visible.
  const moon = ramp(['#5a4a80', '#b8a8c0', '#f4e8c8', '#fffbe8']);
  box(sheet, mx - size, my - size, mx + size, my + size, (x, y) => {
    if (Math.hypot(x - mx, y - my) > size) return 0;
    const lit = Math.hypot(x - mx + size * 0.5, y - my + size * 0.22) > size * 0.92;
    return lit ? moon(0.95 - soft(x + 30, y + 30, size / 3) * 0.35, x, y) : moon(0, 0, 0);
  });
  mountains(sheet);
  valley(sheet);
  castle(sheet, width * 0.45, height * 0.6, height / 540, 1);
  castle(sheet, width * 0.935, height * 0.625, (height / 540) * 0.62, 2);
}

function mountains(sheet: Sheet) {
  const { width, height } = sheet;
  for (let range = 0; range < 3; range++) {
    const tall = height * [0.17, 0.12, 0.06][range];
    const step = [70, 52, 36][range];
    for (let x = 0; x < width; x++) {
      const place = x + range * 700;
      const peak = Math.abs(mod(place + soft(place, 4, 40) * 26, step) / step - 0.5) * 2;
      const wide = 0.35 + 0.65 * soft(place, range * 9 + 2, 85);
      const rough = soft(place, 40, 6) * 0.1;
      const top = height * (HORIZON + range * 0.022) - tall * (wide * 0.75 + (1 - peak) * 0.3 * wide - rough);
      for (let y = Math.round(top); y < height * 0.72; y++) {
        const deep = (y - top) / tall;
        const face = soft(x * 1.2 + y * 0.8 + range * 200, y * 0.5 + 90, 11) > 0.5 ? 0.1 : 0;
        // Snow on the highest ones.
        if (range === 0 && wide > 0.6 && deep < 0.16 + rough + face * 0.8) put(sheet, x, y, CASTLE(0.72 + face * 2 - deep, x, y));
        else put(sheet, x, y, range < 2 ? NIGHT(0.5 - range * 0.17 + face * 0.7 + deep * 0.13, x, y) : LAND(0.4 + face - deep * 0.1, x, y));
      }
    }
  }
}

/** Middle of the river at each height. */
const river = (width: number, down: number) => width * (0.3 + 0.13 * Math.sin(down * 6.5) - down * 0.14);

/** Fields, woods, the river and the houses with their lights. */
function valley(sheet: Sheet) {
  const { width, height } = sheet;
  const top = (x: number) => height * (0.63 - 0.025 * soft(x + 20, 7, 80));
  for (let x = 0; x < width; x++) {
    for (let y = Math.round(top(x)); y < height; y++) {
      const down = (y / height - 0.61) / 0.39;
      const wide = width * (0.008 + down * 0.05);
      const aside = Math.abs(x - river(width, down)) / wide;
      if (aside < 1) {
        const shine = noise(Math.floor(x / 5), y) > 0.6 - (1 - aside) * 0.3 ? 0.16 : 0;
        put(sheet, x, y, NIGHT(0.42 + shine * (1 - down * 0.4), x, y));
      } else {
        const field = noise(Math.floor((x + y * 1.5) / 34), Math.floor((y / height) * 38)) * 0.2;
        put(sheet, x, y, LAND(0.5 - down * 0.35 + field + (soft(x, y * 2, 12) - 0.5) * 0.22, x, y));
      }
    }
  }
  // Houses and trees, from far to near, each bigger than the last.
  const rows = 15;
  for (let row = 0; row < rows; row++) {
    const down = 0.06 + (row / rows) * 0.62;
    const y = height * (0.61 + down * 0.39);
    const size = 2 + down * 9;
    for (let i = 0; i < width / (size * 1.7); i++) {
      const luck = noise(i, row + 20);
      const x = (i + luck * 0.6) * size * 1.7;
      if (Math.abs(x - river(width, down)) < width * (0.012 + down * 0.05) + size) continue;
      // The houses gather in villages.
      const village = soft(x + 400, row * 26, 75);
      const base = y + (noise(i, row + 40) - 0.5) * size;
      if (village > 0.47 && luck > 0.18) house(sheet, x, base, size, noise(i, row + 60), down);
      else if (luck > 0.35) {
        for (let dy = 0; dy < size * 1.3; dy++) {
          const half = (dy / 1.3) * 0.42;
          box(sheet, x - half, base - size * 1.3 + dy, x + half, base - size * 1.3 + dy, (px, py) => LAND(0.22 + (px > x ? 0.14 : 0) - down * 0.1, px, py));
        }
      }
    }
  }
}

function house(sheet: Sheet, x: number, y: number, size: number, luck: number, down: number) {
  const [half, tall] = [size * (0.4 + luck * 0.25), size * 0.6];
  box(sheet, x - half, y - tall, x + half, y, (px, py) => CASTLE(0.3 + (px > x ? 0.12 : 0) - down * 0.1, px, py));
  shape(sheet, [[x - half - 1, y - tall + 1], [x, y - tall - size * 0.6], [x + half + 2, y - tall + 1]], (px, py) => CASTLE(0.12 + (px > x ? 0.2 : 0), px, py));
  if (luck < 0.25) return;
  const light = LIGHTS[luck > 0.7 ? 0 : 1];
  const pane = size > 7 ? 1 : 0;
  box(sheet, x - pane, y - tall * 0.6 - pane, x, y - tall * 0.6 + pane, () => light);
  if (size > 5 && luck > 0.5) box(sheet, x + half * 0.6, y - tall * 0.6 - pane, x + half * 0.6 + pane, y - tall * 0.6 + pane, () => LIGHTS[1]);
}

/** A castle on its rock: towers of many heights with pointed roofs and lit windows. */
function castle(sheet: Sheet, x: number, y: number, unit: number, seed: number) {
  for (let dy = 0; dy < 60 * unit; dy++) {
    const half = (52 + dy * 0.9) * unit + soft(dy, seed * 9, 5) * 9 * unit;
    box(sheet, x - half, y + dy, x + half, y + dy, (px, py) =>
      dy / unit / 60 > 0.55 + dot(px, py) * 0.45 ? 0 : LAND(0.36 + ((px - x) / half) * 0.16 + (soft(px * 1.3, py * 0.5 + 60, 6) - 0.5) * 0.4, px, py));
  }
  const wall = (left: number, top: number, right: number) => {
    box(sheet, x + left * unit, y - top * unit, x + right * unit, y + 4 * unit, (px, py) => CASTLE(0.4 + ((px - x) / unit - left) / (right - left) * 0.24 + (noise(px >> 2, py >> 1) - 0.5) * 0.07, px, py));
    for (let n = left; n < right; n += 4) box(sheet, x + n * unit, y - (top + 2) * unit, x + (n + 2) * unit, y - top * unit, (px, py) => CASTLE(0.55, px, py));
  };
  const tower = (at: number, tall: number, half: number, roof: number, n: number) => {
    const [left, right] = [x + (at - half) * unit, x + (at + half) * unit];
    box(sheet, left, y - tall * unit, right, y + 3 * unit, (px, py) => CASTLE(0.28 + ((px - left) / (right - left)) * 0.42 + (noise(px >> 1, py >> 1) - 0.5) * 0.06, px, py));
    box(sheet, left - unit, y - (tall + 2) * unit, right + unit, y - tall * unit, (px, py) => CASTLE(0.62, px, py));
    const peak = y - (tall + roof) * unit;
    shape(sheet, [[left - 2 * unit, y - (tall + 2) * unit], [x + at * unit, peak], [right + 2 * unit, y - (tall + 2) * unit]], (px, py) => CASTLE(px > x + at * unit ? 0.42 : 0.14, px, py));
    // A flag at the top.
    if (half > 5) box(sheet, x + at * unit, peak - 5 * unit, x + (at + 5) * unit, peak - 2 * unit, () => pixelNumber('#b83a50'));
    for (let w = 0; w < tall / 11; w++) {
      if (noise(n * 10 + w, seed) < 0.35) continue;
      const [wx, wy] = [x + (at + (noise(w, n) - 0.5) * half) * unit, y - (tall - 6 - w * 10) * unit];
      box(sheet, wx, wy, wx + unit * 0.8, wy + 2.6 * unit, () => LIGHTS[noise(n, w) > 0.5 ? 0 : 1]);
    }
  };
  tower(-14, 62, 5, 24, 1);
  tower(17, 52, 5, 20, 2);
  tower(2, 88, 8, 34, 3);
  wall(-30, 26, 32);
  tower(-34, 44, 7, 22, 4);
  tower(35, 38, 7, 20, 5);
  wall(-52, 12, 52);
  tower(-52, 24, 5, 13, 6);
  tower(53, 22, 5, 13, 7);
  // The gate.
  shape(sheet, [[x - 5 * unit, y + 4 * unit], [x - 5 * unit, y - 5 * unit], [x, y - 10 * unit], [x + 5 * unit, y - 5 * unit], [x + 5 * unit, y + 4 * unit]], () => LIGHTS[2]);
}

/** The wall of the tower around its windows. */
function paintFront(sheet: Sheet) {
  const { width, height } = sheet;
  const [BLOCK, ROW] = [34, 17];
  const bars = [0.385, 0.615].map((at) => width * at);
  for (let y = 0; y < height; y++) {
    const row = Math.floor(y / ROW);
    for (let x = 0; x < width; x++) {
      const deep = inWindow(width, height, x + 0.5, y + 0.5);
      if (deep >= 0) {
        // Thin bars of stone divide the great window.
        const bar = width < 400 ? 9 : Math.min(...bars.map((at) => Math.abs(x - at)));
        const side = bars.some((at) => x > at && x - at < 3) ? 0.18 : 0;
        if (bar < 3) put(sheet, x, y, STONE(0.42 + side, x, y));
        continue;
      }
      const out = -deep;
      let light: number;
      if (out < 13) {
        // The frame: a thread of gold between two moldings.
        const step = out < 2 ? 0.78 : out < 5 ? 0.4 : out < 6 ? -1 : out < 10 ? 0.56 : out < 12 ? 0.68 : 0.12;
        if (step < 0) {
          put(sheet, x, y, pixelNumber((x + y) % 7 < 5 ? '#c9973e' : '#8a5e26'));
          continue;
        }
        const joint = mod(y + Math.abs(x - width / 2) * 0.35, 21) < 1 ? -0.22 : 0;
        light = step + joint;
      } else {
        const shift = row % 2 ? BLOCK / 2 : 0;
        const [a, b] = [mod(x + shift, BLOCK), y % ROW];
        const own = noise(Math.floor((x + shift) / BLOCK), row);
        light = 0.3 + own * 0.12 + (b === 1 || a === 1 ? 0.1 : 0) - (a === 0 || b === 0 ? 0.2 : 0) - (b > ROW - 3 ? 0.05 : 0);
        // The moonlight that enters touches the stones near the windows.
        light += clamp(1 - (out - 13) / 26) * 0.13;
      }
      light += (smoky(x + 60, y + 60, 22) - 0.5) * 0.22;
      put(sheet, x, y, STONE(light * clamp(0.45 + y / height / 0.4, 0, 1), x, y));
    }
  }
  if (width < 400) return;
  // Ivy that has grown for centuries.
  const ivy = ramp(['#0c1a18', '#143028', '#1f4a36', '#336a44', '#56905a']);
  for (let n = 0; n < 12; n++) {
    const side = n % 2 ? 1 : -1;
    const from = width / 2 + side * width * (0.352 + noise(n, 7) * 0.14);
    const long = height * (0.18 + noise(n, 8) * 0.42);
    limb(sheet, [[from, 0, 1], [from + 6, long * 0.4, 1], [from - 5, long * 0.75, 0.7], [from + 3, long, 0.5]], (_, along, x, y) => {
      if (mod(along, 5) < 0.7) {
        const out = noise(Math.floor(along / 5), n) > 0.5 ? 1 : -1;
        for (const [a, b, light] of [[1, 0, 0.8], [2, -1, 0.9], [3, 0, 0.75], [2, 0, 0.7], [2, 1, 0.45], [3, 1, 0.4], [1, 1, 0.4]]) put(sheet, x + a * out, y + b, ivy(light, x, y));
      }
      return ivy(0.3, x, y);
    });
  }
}

/** Windows of far houses that light up and go dark. */
const lamps: Actor = {
  make(seed, width, height) {
    // The picture begins at 64% of the window and reaches its bottom.
    const whole = Math.round(height / 0.36);
    const spots: [number, number, number][] = [];
    for (let i = 0; i < width / 5; i++) {
      const [x, y] = [Math.floor(noise(i, seed) * width), Math.floor(noise(i, seed + 1) * height * 0.55)];
      const down = ((y + whole * 0.64) / whole - 0.61) / 0.39;
      const inRiver = Math.abs(x - river(width, down)) < width * (0.014 + down * 0.05);
      const bar = [0.385, 0.615].some((at) => Math.abs(x - width * at) < 5);
      if (!inRiver && !bar && inWindow(width, whole, x, y + whole * 0.64) > 3) spots.push([x, y, i]);
    }
    return (seconds, pixels) => {
      const sheet = { width, height, pixels };
      for (const [x, y, i] of spots) {
        // Each one has its own hours; flames also tremble a little.
        if (noise(i, Math.floor(seconds / 9 + noise(i, 5) * 9)) < 0.35) continue;
        const tremble = noise(i, Math.floor(seconds * 5)) > 0.8 ? 1 : 0;
        put(sheet, x, y, LIGHTS[tremble]);
        if (y > height * 0.2) put(sheet, x, y + 1, LIGHTS[1 + tremble]);
      }
    };
  },
};

/** Long clouds touched by the moon. */
function clouds(): Grid {
  const grid = blank(640, 100);
  for (let y = 0; y < 100; y++) {
    for (let x = 0; x < 640; x++) {
      const a = (x / 640) * 2 * Math.PI;
      const gas = smoky(Math.cos(a) * 102 + 900, Math.sin(a) * 102 + y * 4 + 400, 46) * Math.sin((y / 100) * Math.PI) ** 0.6;
      if (gas > 0.5 + dot(x, y) * 0.05) grid.cells[y * 640 + x] = gas > 0.66 ? '#a088b8' : gas > 0.58 ? '#6e5a94' : '#4a3c74';
    }
  }
  return grid;
}

/** The low wall under the windows, with openings like clovers. */
function edge(): Grid {
  const [WIDE, TALL] = [56, 36];
  const sheet: Sheet = { width: WIDE, height: TALL, pixels: new Uint32Array(WIDE * TALL) };
  box(sheet, 0, 0, WIDE - 1, TALL - 1, (x, y) => {
    if (y < 7) return STONE([0.95, 0.75, 0.62, 0.55, 0.4, 0.2, 0.1][y] + (noise(x >> 2, y) - 0.5) * 0.08, x, y);
    if (y > TALL - 6) return STONE([0.8, 0.55, 0.5, 0.35, 0.1][y - TALL + 5], x, y);
    if (x < 10) return STONE([0.75, 0.6, 0.55, 0.55, 0.5, 0.5, 0.45, 0.4, 0.3, 0.12][x], x, y);
    const [a, b] = [x - 33, y - 18.5];
    const clover = Math.min(...[[0, -5], [0, 5], [-5, 0], [5, 0]].map(([dx, dy]) => Math.hypot(a - dx, b - dy))) - 5;
    if (clover < 0) return STONE(clover > -1.4 && b < 0 ? 0 : 0.06, x, y);
    if (clover < 1.4) return STONE(b > 0 ? 0.85 : 0.6, x, y);
    // A small golden flower at each side.
    const flower = Math.hypot(Math.abs(a) - 16, b);
    if (flower < 2.4) return pixelNumber(flower < 1 ? '#ffe49a' : '#b07c34');
    return STONE(0.42 + (noise(x >> 1, y >> 1) - 0.5) * 0.1, x, y);
  });
  return toGrid(sheet);
}

export const kingdom: Scenery = {
  paintBack,
  layers: [{ draw: clouds, top: 0.22, seconds: 210, opacity: 0.55 }],
  paintFront,
  fixtures: [
    { actor: lamps, place: (width, height) => ({ x: 0, y: Math.round(height * 0.64), width, height: Math.round(height * 0.36) }) },
  ],
  edge,
};
