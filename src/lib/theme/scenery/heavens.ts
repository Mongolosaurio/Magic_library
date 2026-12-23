// The divine library stands alone above a sea of clouds, before an immense moon. Even the
// highest mountains are only tips far below it.
import { blank, type Grid } from '../../paint/art';
import { pixelNumber } from '../../paint/canvas';
import { mod, noise } from '../room/projection';
import type { Scenery } from './index';

/** Where the sky meets the clouds, from the top (0) to the bottom (1) of the window. */
const HORIZON = 0.64;
/** Width of a turn of the clouds, in art pixels. */
const TURN = 640;

/** From the depth of the night to the golden light over the clouds. */
const SKY = [
  '#0b1730', '#0f2040', '#142c50', '#1a3a60', '#224d6b', '#2f627c', '#43798c', '#5f929c',
  '#82aaa9', '#a8c1b1', '#cdd3b4', '#ecdfb2',
];
const MOON = { rim: '#f6f3d8', light: '#dfe8d2', body: '#cbdccd', stain: '#b7cec6', deep: '#a4c0bd' };

/** Order in which the pixels of a 4 x 4 square change, to blend two colors with dots. */
const DOTS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dot = (x: number, y: number) => (DOTS[(y % 4) * 4 + (x % 4)] + 0.5) / 16;

/** Soft random hills between 0 and 1, `size` pixels wide. */
function soft(x: number, y: number, size: number): number {
  const [left, top] = [Math.floor(x / size), Math.floor(y / size)];
  const ease = (n: number) => n * n * (3 - 2 * n);
  const [a, b] = [ease(x / size - left), ease(y / size - top)];
  const row = (at: number) => noise(left, at) * (1 - a) + noise(left + 1, at) * a;
  return row(top) * (1 - b) + row(top + 1) * b;
}

/** Place of the moon. On upright screens it is lower, away from the texts at the top. */
export function moonPlace(width: number, height: number) {
  const radius = Math.min(height * 0.5, width * 0.42);
  return { x: width / 2, y: height * (width < height ? 0.2 : 0.07) + radius, radius };
}

function paintSky(width: number, height: number, pixels: Uint32Array) {
  const sky = SKY.map(pixelNumber);
  const horizon = height * HORIZON;
  const moon = moonPlace(width, height);

  for (let y = 0; y < height; y++) {
    const down = Math.min(1, y / horizon);
    for (let x = 0; x < width; x++) {
      const far = Math.hypot(x + 0.5 - moon.x, y + 0.5 - moon.y) / moon.radius;
      if (far < 1) {
        pixels[y * width + x] = pixelNumber(moonColor(x - moon.x, y - moon.y, far, moon.radius, dot(x, y)));
        continue;
      }
      // The light of the moon lifts the sky around it.
      const halo = 0.24 * Math.max(0, 1 - (far - 1) / 0.45) ** 2;
      const light = Math.min(1, 0.02 + 0.95 * down ** 1.9 + halo) * (SKY.length - 1);
      const tone = Math.min(SKY.length - 1, Math.floor(light + dot(x, y)));
      pixels[y * width + x] = sky[tone];
    }
  }
  paintStars(width, height, pixels, moon);
  paintPeak(width, height, pixels, 0.055, 0.055, 1);
  paintPeak(width, height, pixels, 0.945, 0.07, 2);
  paintPeak(width, height, pixels, 0.985, 0.035, 3);
}

function moonColor(x: number, y: number, far: number, radius: number, dots: number): string {
  if (far > 1 - 2 / radius) return MOON.rim;
  if (far > 0.965 - dots * 0.02) return MOON.light;
  // Wide pale seas, larger than the small marks inside them.
  // Reading them from a wavy, slanted place hides the squares they are made of.
  const wave = radius * 0.22;
  const a = x * 0.8 + y * 0.6 + soft(x + 2000, y + 2000, radius * 0.2) * wave + 3000;
  const b = y * 0.8 - x * 0.6 + soft(x + 4000, y + 1000, radius * 0.2) * wave + 3000;
  const seas = soft(a, b, radius * 0.4) * 0.72 + soft(a + 700, b, radius * 0.11) * 0.28;
  const shade = seas + (dots - 0.5) * 0.05;
  return shade > 0.66 ? MOON.deep : shade > 0.54 ? MOON.stain : shade > 0.36 ? MOON.body : MOON.light;
}

function paintStars(width: number, height: number, pixels: Uint32Array, moon: ReturnType<typeof moonPlace>) {
  const colors = ['#6f9fb4', '#a9cdd0', '#fdf8e8'].map(pixelNumber);
  const reach = height * 0.42;
  for (let i = 0; i < (width * reach) / 620; i++) {
    const x = Math.floor(noise(i, 1) * width);
    // More of them high up.
    const y = Math.floor(noise(i, 2) ** 1.6 * reach);
    if (Math.hypot(x - moon.x, y - moon.y) < moon.radius + 8) continue;
    const kind = noise(i, 3);
    const put = (px: number, py: number, color: number) => {
      if (px >= 0 && px < width && py >= 0) pixels[py * width + px] = color;
    };
    put(x, y, colors[kind > 0.8 ? 2 : kind > 0.45 ? 1 : 0]);
    if (kind > 0.95) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + a, y + b, colors[0]);
  }
}

/** The tip of a mountain far below, `tall` as part of the window, fading into the haze. */
function paintPeak(width: number, height: number, pixels: Uint32Array, at: number, tall: number, seed: number) {
  const tones = ['#7fa6ab', '#6a949f', '#527f90', '#3f6c82'].map(pixelNumber);
  const haze = ['#a8c1b1', '#93b4ad', '#82aaa9'].map(pixelNumber);
  const middle = Math.round(width * at);
  const foot = Math.round(height * (HORIZON + 0.05));
  const top = Math.round(height * (HORIZON - tall));
  let [left, right, ridge] = [0, 0, 0];
  for (let y = top; y < foot; y++) {
    const row = y - top;
    // Steep steps, like the stone pillars of old paintings.
    left += noise(row, seed) < 0.3 ? 2 : noise(row, seed + 10) < 0.45 ? 1 : 0;
    right += noise(row, seed + 20) < 0.28 ? 2 : noise(row, seed + 30) < 0.4 ? 1 : 0;
    ridge += noise(row, seed + 40) < 0.3 ? 1 : noise(row, seed + 50) < 0.25 ? -1 : 0;
    const depth = row / (foot - top);
    for (let x = middle - left; x <= middle + right; x++) {
      if (x < 0 || x >= width) continue;
      const crack = noise(Math.floor((x - middle) / 2) + seed * 50, Math.floor(row / 5)) > 0.72;
      // The side towards the moon is lighter.
      const lit = (x - middle - ridge) * (at < 0.5 ? 1 : -1) > 0;
      const misty = depth * 1.5 - 0.45 > dot(x, y);
      pixels[y * width + x] = misty ? haze[lit ? 0 : crack ? 2 : 1] : tones[(lit ? 0 : 2) + (crack ? 1 : 0)];
    }
  }
}

/** Colors of a bank of clouds, from the edge touched by the moon to the shadow. */
type CloudTones = [string, string, string, string, string];

/**
 * A bank of clouds: heaps of round puffs painted from the back to the front. Each puff is
 * light above and dark below, so the ones in front stand out.
 */
export function cloudBank(tones: CloudTones, height: number, size: number, seed: number): Grid {
  const grid = blank(TURN, height);
  const puffs: { x: number; y: number; r: number }[] = [];
  const heaps = Math.round(TURN / (size * 4.2));
  for (let heap = 0; heap < heaps; heap++) {
    const middle = ((heap + noise(heap, seed) * 0.7) / heaps) * TURN;
    const grown = 0.45 + noise(heap, seed + 1) * 0.55;
    for (let i = 0; i < 16; i++) {
      const aside = noise(heap * 20 + i, seed + 2) * 2 - 1;
      const r = size * (0.4 + 0.6 * noise(heap * 20 + i, seed + 3)) * (1 - Math.abs(aside) * 0.35);
      // Tall in the middle of the heap, flat at its sides.
      const rise = (1 - aside * aside) * grown * size * 1.9 * noise(heap * 20 + i, seed + 4);
      puffs.push({ x: middle + aside * size * 2.9, y: size * 3 - rise, r });
    }
  }
  // Lower down, wide puffs close every gap.
  for (let y = size * 3.3; y < height + size; y += size * 0.55) {
    for (let x = 0; x < TURN; x += size * 1.3) {
      const n = noise(Math.round(x), Math.round(y) + seed);
      puffs.push({ x: x + n * size, y: y + n * size * 0.5, r: size * (0.65 + 0.5 * noise(Math.round(y), Math.round(x) + seed)) });
    }
  }
  puffs.sort((a, b) => a.y - b.y);

  for (const { x, y, r } of puffs) {
    const wide = r * 1.45;
    // Everything sinks into the shadow towards the bottom.
    const sunk = Math.max(0, (y - size * 3) / (height - size * 3)) * 2.4;
    for (let py = Math.max(0, Math.ceil(y - r)); py <= Math.min(height - 1, y + r); py++) {
      for (let px = Math.ceil(x - wide); px <= x + wide; px++) {
        const [a, b] = [(px - x) / wide, (py - y) / r];
        const out = a * a + b * b;
        if (out > 1) continue;
        // Light from above, following the round shape.
        const light = -b * 0.75 + (out - 0.5) * (b < 0 ? 0.35 : -0.3);
        const tone = (light > 0.72 ? 0 : light > 0.36 ? 1 : light > -0.05 ? 2 : light > -0.5 ? 3 : 4) + sunk;
        grid.cells[py * TURN + mod(px, TURN)] = tones[Math.min(4, Math.floor(tone + dot(mod(px, 4), py) * 0.5))];
      }
    }
  }
  return grid;
}

/** Long threads of mist, high in the sky. */
function mist(): Grid {
  const grid = blank(TURN, 110);
  for (let i = 0; i < 7; i++) {
    const [x, y] = [noise(i, 71) * TURN, 12 + noise(i, 72) * 86];
    const long = 45 + noise(i, 73) * 75;
    const thick = 2.5 + noise(i, 74) * 4;
    for (let px = Math.ceil(x - long); px <= x + long; px++) {
      const a = (px - x) / long;
      const half = thick * (1 - a * a) * (0.35 + 1.1 * soft(px + 999, i * 50, 19));
      const middle = y + Math.sin(a * 3 + i) * 2.5;
      for (let py = Math.round(middle - half); py < Math.round(middle + half * 0.6); py++) {
        if (py < 0 || py >= grid.height) continue;
        grid.cells[py * TURN + mod(px, TURN)] = py < middle - half * 0.3 ? '#cfe6e6' : '#8fbccb';
      }
    }
  }
  return grid;
}

/** A low railing of white jade: posts that end in a lotus bud, and panels with a cloud. */
function railing(): Grid {
  const art = [
    '......g.........................................',
    '.....gGg........................................',
    '....wwwwd.......................................',
    '...wwllldd......................................',
    '...wllllmd......................................',
    '...wllllmd......................................',
    '....lllmd.......................................',
    '...gGGGGgg......................................',
    '....lllmd.......................................',
    '..wwwwwwwwd.....................................',
    '..wllllllmdwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
    '..wllllllmdlllllllllllllllllllllllllllllllllllll',
    '..wllllllmdmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm',
    '..wlmmmmlmddddddddddddddddddddddddddddddddddddd.',
    '..wlmllwlmd.lm................................lm',
    '..wlmllwlmd.lm................................lm',
    '..wlmllwlmdwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
    '..wlmllwlmdlllllllllllllllllllllllllllllllllllll',
    '..wlmllwlmdlmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmml',
    '..wlmllwlmdlmlllllllllllwwwwllllllllllllllllllwl',
    '..wlmllwlmdlmllllllllllwmmmmwlllwwwlllllllllllwl',
    '..wlmllwlmdlmllllllwwwwmlwwlmwlwmmmwllllllllllwl',
    '..wlmllwlmdlmlllllwmmmmmlmmlmmwmlllmwwwwllllllwl',
    '..wlmllwlmdlmllllwmlllllllllllmllllllmmmwlllllwl',
    '..wlmllwlmdlmllllmmmmmmmmmmmmmmmmmmmmmmmmlllllwl',
    '..wlmwwwlmdlmlllllllllllllllllllllllllllllllllwl',
    '..wllllllmdlwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwl',
    '..wllllllmdmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm',
    '.wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
    '.mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm',
    'dddddddddddddddddddddddddddddddddddddddddddddddd',
  ];
  const colors: Record<string, string> = {
    w: '#eef7e6', l: '#bcdccf', m: '#86b8ab', d: '#3f7a72', g: '#b98a34', G: '#ffe08a',
  };
  return { width: 48, height: art.length, cells: art.flatMap((row) => [...row.padEnd(48, '.')].map((c) => colors[c] ?? '')) };
}

export const heavens: Scenery = {
  paintSky,
  layers: [
    { draw: mist, top: 0.1, seconds: 260, opacity: 0.4 },
    {
      draw: () => cloudBank(['#fbf0cb', '#e6e2c4', '#c6d3c0', '#a9c4bb', '#93b5b3'], 90, 9, 1),
      top: 0.6, below: '#93b5b3', seconds: 320,
    },
    {
      draw: () => cloudBank(['#fff8e0', '#dfe9da', '#b4d0cc', '#8bb3ba', '#6f9dab'], 120, 16, 2),
      top: 0.64, below: '#6f9dab', seconds: 200,
    },
    {
      draw: () => cloudBank(['#fffdf0', '#d9ebe4', '#a3c8cc', '#7199ac', '#4f7f98'], 190, 27, 3),
      top: 0.71, below: '#4f7f98', seconds: 120,
    },
  ],
  edge: railing,
};
