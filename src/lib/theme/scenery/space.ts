// The observatory floats through space. Stars go by, the near ones faster, and now and then
// it finds something: a black hole, a quasar, a nebula... (see `phenomena.ts`).
import { blank, type Grid } from '../../paint/art';
import { pixelNumber } from '../../paint/canvas';
import { noise } from '../room/projection';
import type { Scenery } from './index';
import { phenomena } from './phenomena';
import { clamp, put, ramp, smoky, soft, toGrid, type Sheet } from './tools';

const NIGHT = ['#03050e', '#060a1a', '#0a1029', '#10183c', '#1a2152', '#2a2c6a', '#443c86', '#6b57a0', '#9d80b8'];

/** The deep of space, crossed by the river of stars of our galaxy. */
function paintBack(sheet: Sheet) {
  const { width, height, pixels } = sheet;
  const night = ramp(NIGHT);
  const slope = -0.42;
  const wide = height * 0.3;
  /** How far a point is from the middle of the river, from -1 to 1 inside it. */
  const across = (x: number, y: number) => (y - height * 0.46 - (x - width / 2) * slope) / wide;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const river = Math.max(0, 1 - across(x, y) ** 2);
      let light = 0.1 + soft(x + 400, y + 400, 130) * 0.12;
      if (river) {
        const gas = smoky(x + 1000, y + 1000 + x * 0.4, 70);
        const dust = clamp(Math.abs(across(x, y) + (smoky(x + 5000, y + 200, 50) - 0.5) * 1.4) * 4, 0.25);
        light += river * gas * 0.85 * dust;
      }
      pixels[y * width + x] = night(light, x, y);
    }
  }
  const dust = ['#6b6aa8', '#a9b4e6', '#e8ecff', '#ffe2b8'].map(pixelNumber);
  for (let i = 0; i < (width * height) / 210; i++) {
    const [x, y] = [Math.floor(noise(i, 1) * width), Math.floor(noise(i, 2) * height)];
    // Many more stars inside the river.
    if (noise(i, 3) > 0.25 + 0.75 * Math.max(0, 1 - across(x, y) ** 2)) continue;
    const kind = noise(i, 4);
    put(sheet, x, y, dust[kind > 0.96 ? 3 : kind > 0.86 ? 2 : kind > 0.5 ? 1 : 0]);
  }
}

/** Stars that go by. `size` is the reach of the rays of the big ones. */
function stars(count: number, size: number, seed: number) {
  return (rows: number): Grid => {
    const grid = blank(640, Math.max(1, rows));
    const dye = (x: number, y: number, color: string) => {
      if (y >= 0 && y < grid.height) grid.cells[y * 640 + ((x + 640) % 640)] = color;
    };
    for (let i = 0; i < count * (rows / 540); i++) {
      const [x, y] = [Math.floor(noise(i, seed) * 640), Math.floor(noise(i, seed + 1) * rows)];
      const kind = noise(i, seed + 2);
      const [core, light] = kind > 0.8 ? ['#fff3d0', '#e0a860'] : kind > 0.6 ? ['#ffe4f0', '#b070c0'] : ['#ffffff', '#6f8fd8'];
      const reach = noise(i, seed + 3) > 0.6 ? size : size - 1;
      for (let n = 1; n <= reach; n++) for (const [a, b] of [[n, 0], [-n, 0], [0, n], [0, -n]]) dye(x + a, y + b, light);
      dye(x, y, core);
    }
    return grid;
  };
}

/** A railing of dark metal and brass, with a turning globe of rings on each post. */
function railing(): Grid {
  const sheet: Sheet = { width: 72, height: 38, pixels: new Uint32Array(72 * 38) };
  const names = ['#141b38', '#222c4c', '#3f4f7c', '#6577ad', '#a8b8e8', '#7a5a24', '#c9973e', '#ffe49a', '#8fd3ff'];
  const [ink, dark, base, light, shine, brown, brass, gold, blue] = names.map(pixelNumber);
  const line = (y: number, colors: number[]) =>
    colors.forEach((color, i) => { for (let x = 0; x < 72; x++) put(sheet, x, y + i, color); });
  line(14, [shine, light, base, dark, ink]);
  line(33, [light, base, base, dark, ink]);
  // Between the rails, arcs like the marks of an astrolabe.
  for (let x = 12; x < 72; x++) {
    for (let y = 19; y < 33; y++) {
      const far = Math.hypot(x - 42, y - 33);
      if (Math.abs(far - 27) < 0.8 || Math.abs(far - 12) < 0.7) put(sheet, x, y, brass);
      else if (Math.abs(far - 26) < 0.6 || Math.abs(far - 11) < 0.6) put(sheet, x, y, brown);
      else if (far > 12 && far < 26 && Math.abs((Math.atan2(33 - y, x - 42) * 12) / Math.PI - Math.round((Math.atan2(33 - y, x - 42) * 12) / Math.PI)) < 0.05) put(sheet, x, y, light);
    }
  }
  for (let y = 11; y < 38; y++) [light, light, base, base, dark, ink].forEach((color, i) => put(sheet, 4 + i, y, color));
  for (const y of [11, 19, 32]) for (let x = 3; x < 11; x++) [gold, brass, brown].forEach((color, i) => put(sheet, x, y + i, color));
  for (let y = 0; y < 11; y++) {
    for (let x = 0; x < 14; x++) {
      const [a, b] = [x - 6.5, y - 5];
      const far = Math.hypot(a, b);
      if (far < 2.2) put(sheet, x, y, a + b < 0 ? shine : blue);
      else if (Math.abs(far - 5) < 0.6) put(sheet, x, y, a + b < 0 ? gold : brass);
      else if (Math.abs(Math.hypot(a, b * 2.4 + a) - 5) < 0.7) put(sheet, x, y, brass);
    }
  }
  return toGrid(sheet);
}

export const space: Scenery = {
  paintBack,
  layers: [
    { draw: stars(120, 1, 11), top: 0, seconds: 260 },
    { draw: stars(34, 2, 21), top: 0, seconds: 130 },
    { draw: stars(9, 4, 31), top: 0, seconds: 70 },
  ],
  visitors: { actors: Object.values(phenomena), lanes: [[0.02, 0.2], [0.42, 0.62]] },
  edge: railing,
};
