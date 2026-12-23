// The lair of a dragon. As big as a hill, it sleeps behind the bookcase between its wings,
// with its head on a mountain of gold. Now and then it opens an eye.
import { blank, type Grid } from '../../paint/art';
import { pixelNumber } from '../../paint/canvas';
import { mod, noise } from '../room/projection';
import { paintGold } from './gold';
import type { Actor, Scenery } from './index';
import { clamp, dot, limb, put, ramp, shape, smoky, soft, toGrid, type Sheet, type Spot } from './tools';

const ROCK = ramp(['#080405', '#12080a', '#1e0c0c', '#32120e', '#521c10', '#7e2c12', '#b84a16', '#ee8226', '#ffc45a']);
const HIDE = ramp(['#0c0406', '#1c080b', '#340e11', '#541616', '#7e231b', '#b03e20', '#e8762e', '#ffc468']);
const SKIN = ramp(['#150607', '#2a0a0c', '#451011', '#681a14', '#94301a', '#c85a22']);
const BONE = ramp(['#241414', '#4e322a', '#8a6650', '#c8a884', '#f4e2bc']);

/** Where the lake of lava begins, from the top. */
const LAKE = 0.63;

/** The cave: its far wall lit from below by the lava, and stone teeth hanging from the roof. */
function paintBack(sheet: Sheet) {
  const { width, height, pixels } = sheet;
  const teeth = Array.from({ length: width }, (_, x) => {
    const near = Math.abs(mod(x + soft(x, 5, 30) * 20, 38) / 19 - 1);
    return height * (0.03 + 0.15 * near ** 3 * noise(Math.floor((x + soft(x, 5, 30) * 20) / 38), 3) + 0.05 * soft(x, 9, 60));
  });
  for (let y = 0; y < height; y++) {
    const glow = clamp(1 - Math.abs(y / height - LAKE) / 0.5) ** 2.2;
    for (let x = 0; x < width; x++) {
      const stone = smoky(x + 200, y * 1.6 + 200, 60);
      const crack = Math.abs(soft(x + 900, y + 900, 34) - 0.5) < 0.018 ? -0.08 : 0;
      const light = y < teeth[x] ? 0.04 + (teeth[x] - y < 3 ? 0.12 : 0) : 0.06 + glow * (0.35 + stone * 0.75) + (stone - 0.5) * 0.12 + crack;
      pixels[y * width + x] = ROCK(light, x, y);
    }
  }
}

/** The lava, that flows with its crust broken in plates. */
function lava(): Grid {
  const [WIDE, TALL] = [640, 120];
  const sheet: Sheet = { width: WIDE, height: TALL, pixels: new Uint32Array(WIDE * TALL) };
  const fire = ramp(['#3a0f0a', '#6e1c0c', '#b83c10', '#f07a1c', '#ffb83c', '#ffe88a', '#fffbdc']);
  for (let y = 0; y < TALL; y++) {
    // Far plates look flatter.
    const flat = 5 - (y / TALL) * 3;
    for (let x = 0; x < WIDE; x++) {
      // Around a circle, so that both ends meet.
      const a = (x / WIDE) * 2 * Math.PI;
      const plate = (n: number, size: number) => soft(Math.cos(a) * 102 + 400 + n, Math.sin(a) * 102 + y * flat + 400 + n, size);
      const seam = Math.abs(plate(0, 15) - 0.5) * 2;
      const light = 0.95 - seam * 1.5 - plate(300, 40) * 0.25 + (y < 3 ? 0.3 : 0);
      sheet.pixels[y * WIDE + x] = fire(clamp(light, 0.06), x, y);
    }
  }
  return toGrid(sheet);
}

/** Light and shade of scales laid in rows, for a place `u` along and `v` across the hide. */
function scale(u: number, v: number): number {
  const row = Math.floor(v);
  const [a, b] = [mod(u + (row % 2) * 0.5, 1) - 0.5, v - row];
  // Each one is a round tongue with a light edge over the shadow of the next.
  const far = Math.hypot(a * 1.05, b * 0.9);
  return far > 0.62 ? -0.13 : far > 0.46 ? 0.1 : 0.02 - b * 0.05;
}

function paintWing(sheet: Sheet, side: 1 | -1) {
  const { width, height } = sheet;
  const at = (x: number, y: number): Spot => [width / 2 + side * x * width, y * height];
  const wrist = at(0.3, 0.175);
  const tips = [at(0.56, 0.25), at(0.55, 0.5), at(0.47, 0.7), at(0.36, 0.77), at(0.22, 0.7), at(0.1, 0.5)];
  // Between two fingers, the skin hangs in a curve.
  const hem = tips.flatMap((tip, i) => {
    const next = tips[i + 1];
    if (!next) return [tip];
    return [0, 0.25, 0.5, 0.75].map((t): Spot => {
      const pull = Math.sin(t * Math.PI) * 0.2;
      const [x, y] = [tip[0] + (next[0] - tip[0]) * t, tip[1] + (next[1] - tip[1]) * t];
      return [x + (wrist[0] - x) * pull, y + (wrist[1] - y) * pull];
    });
  });
  shape(sheet, [wrist, ...hem], (x, y) => {
    const [dx, dy] = [x - wrist[0], y - wrist[1]];
    const fold = Math.sin(Math.atan2(dy, dx * side) * 26) * 0.07;
    const vein = Math.abs(soft(x + 700, y * 0.7 + 700, 22) - 0.5) < 0.02 ? 0.12 : 0;
    // The lava shines through the skin.
    return SKIN(clamp(y / height / LAKE) ** 2 * 0.72 + 0.1 + fold + vein + smoky(x + 50, y + 50, 40) * 0.14, x, y);
  });
  const bone = (points: [number, number, number][]) =>
    limb(sheet, points, (across, _, x, y) => HIDE(0.28 + (y / height) * 0.35 - across * side * 0.22, x, y));
  const unit = width / 960;
  for (const tip of tips) {
    const middle: Spot = [(wrist[0] + tip[0]) / 2 + side * 8 * unit, (wrist[1] + tip[1]) / 2 - 10 * unit];
    bone([[...wrist, 5 * unit], [...middle, 3.4 * unit], [...tip, 1]]);
  }
  bone([[...at(0.06, 0.4), 15 * unit], [...at(0.17, 0.2), 10 * unit], [...wrist, 7 * unit]]);
  // The claw on the wrist.
  limb(sheet, [[...wrist, 5 * unit], [wrist[0] + side * 7 * unit, wrist[1] - 14 * unit, 3 * unit], [wrist[0] + side * 2 * unit, wrist[1] - 26 * unit, 0.5]], (across, _, x, y) => BONE(0.5 - across * 0.4, x, y));
}

function paintBody(sheet: Sheet) {
  const { width, height } = sheet;
  const [cx, cy, rx, ry] = [width / 2, height * 0.86, width * 0.37, height * 0.63];
  const size = Math.max(9, width / 42);
  // The spines along the back.
  for (let i = -9; i <= 9; i++) {
    const a = -Math.PI / 2 + i * 0.125;
    const spot = (angle: number, out: number): Spot => [cx + Math.cos(angle) * rx * out, cy + Math.sin(angle) * ry * out];
    const tall = 1.13 - Math.abs(i) * 0.006;
    shape(sheet, [spot(a - 0.05, 0.98), spot(a + 0.035, tall), spot(a + 0.05, 0.98)], (x, y) => HIDE(0.3 + (x - spot(a, 1)[0]) * 0.02 + soft(x, y, 5) * 0.15, x, y));
  }
  for (let y = Math.max(0, Math.floor(cy - ry)); y < height; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const [a, b] = [(x - cx) / rx, (y - cy) / ry];
      const far = Math.hypot(a, b);
      if (far > 1) continue;
      const angle = Math.atan2(b, a);
      const deep = (1 - far) * ry;
      const ribs = Math.sin(angle * 17) * 0.035;
      const rim = clamp(1 - deep / (height * 0.035)) * 0.36;
      // Big scales like tiles set on a corner, each a little different from the others.
      const [u, v] = [(angle * (rx + ry)) / 2 / size, deep / size + soft(x + 60, y + 60, size * 6) * 1.5];
      const [s, t] = [mod(v + u, 1), mod(v - u, 1)];
      const own = (noise(Math.floor(v + u), Math.floor(v - u)) - 0.5) * 0.14;
      const plate = Math.min(s, t) < 0.09 ? -0.16 : Math.max(s, t) > 0.9 ? 0.13 : 0.05 - (s + t) * 0.05;
      const light = 0.27 + rim + ribs + own + Math.max(0, 0.2 - (deep / height) * 0.6) + plate;
      put(sheet, x, y, HIDE(light, x, y));
    }
  }
}

/** Place and size of the head. Its drawing is 100 units long and looks to the right. */
const headPlace = (width: number, height: number) => {
  const unit = (width * 0.2) / 100;
  return { unit, left: width * 0.795, top: height * 0.815 - 57 * unit };
};

function paintHead(sheet: Sheet) {
  const { unit, left, top } = headPlace(sheet.width, sheet.height);
  const at = ([x, y]: Spot): Spot => [left + x * unit, top + y * unit];
  const hide = (base: number, from: number, to: number) => (x: number, y: number) => {
    const [u, v] = [(x - left) / unit, (y - top) / unit];
    const down = (v - from) / (to - from);
    // Light on the top edge, and the warm shine of the gold from below.
    const light = base + clamp(0.35 - down * 0.9) * 0.9 + clamp(down - 0.72) * 0.9;
    return HIDE(light + scale(u / 4.2, v / 3.4) * 0.8, x, y);
  };
  const horn = (points: [number, number, number][]) =>
    limb(sheet, points.map(([x, y, thick]) => [...at([x, y]), thick * unit]), (across, along, x, y) =>
      BONE(0.45 - across * 0.4 - (mod(along / unit, 5) < 1.2 ? 0.2 : 0), x, y));

  limb(sheet, [[...at([-45, 22]), 24 * unit], [...at([-15, 30]), 22 * unit], [...at([18, 33]), 17 * unit]], (across, along, x, y) =>
    HIDE(0.3 - across * 0.12 + clamp(across - 0.6) * 0.8 + clamp(-across - 0.8) * 1.6 + scale(along / unit / 7, across * 4.5) * 0.9, x, y));
  // Spikes behind the jaw.
  for (const [x, y, dx, dy] of [[14, 44, -15, 9], [10, 36, -18, 2], [12, 27, -17, -6]]) {
    shape(sheet, [at([x, y - 4]), at([x + dx, y + dy]), at([x + 2, y + 4])], (px, py) => HIDE(0.36 + soft(px, py, 4) * 0.2, px, py));
  }
  horn([[34, 13, 3.4], [22, 1, 2.8], [6, -5, 1.8], [-8, -3, 0.5]]);
  // The jaw, the teeth and then the skull over them.
  shape(sheet, ([[20, 44], [60, 46], [90, 45], [95, 47], [91, 53], [72, 57], [36, 58], [16, 53]] as Spot[]).map(at), hide(0.26, 44, 58));
  for (let x = 56; x < 95; x += 5.5) {
    shape(sheet, ([[x, 44], [x + 1.6, 51 + (x % 3)], [x + 3.4, 44]] as Spot[]).map(at), (px, py) => BONE(0.85, px, py));
  }
  shape(sheet, ([
    [6, 30], [16, 17], [30, 10], [42, 11], [52, 17], [64, 23], [78, 25], [86, 24], [94, 27], [99, 34], [98, 42], [92, 46], [76, 45],
    [62, 47], [44, 46], [28, 52], [12, 47],
  ] as Spot[]).map(at), hide(0.34, 10, 50));
  horn([[28, 16, 4.6], [13, 8, 3.8], [-6, 6, 2.6], [-24, 13, 0.6]]);
  shape(sheet, ([[80, 25], [87, 14], [88, 25]] as Spot[]).map(at), (x, y) => BONE(0.65, x, y));
  // Brow, cheek and nostril.
  const ridge = (points: [number, number, number][], light: number) =>
    limb(sheet, points.map(([x, y, thick]) => [...at([x, y]), thick * unit]), (across, _, x, y) => HIDE(light - across * 0.3, x, y));
  ridge([[32, 17, 1.6], [45, 19, 2.6], [57, 26, 1]], 0.56);
  ridge([[22, 40, 0.8], [38, 37, 1.8], [54, 39, 0.8]], 0.42);
  ridge([[84, 29, 0.8], [90, 28.5, 1.7], [95, 32, 0.8]], 0.55);
  limb(sheet, [[...at([89, 32]), 1.1 * unit], [...at([92.5, 33.5]), 0.8 * unit]], (_, __, x, y) => HIDE(0, x, y));
  // The closed eye.
  limb(sheet, [[...at([41, 26]), 0.8 * unit], [...at([47, 29]), 1.1 * unit], [...at([53, 28]), 0.6 * unit]], (across, _, x, y) => HIDE(across < 0 ? 0.05 : 0.5, x, y));
}

function paintTail(sheet: Sheet) {
  const { width, height } = sheet;
  const unit = width / 960;
  const at = (x: number, y: number, thick: number): [number, number, number] => [x * width, y * height, thick * unit];
  const path = [at(0.27, 0.66, 27), at(0.16, 0.65, 22), at(0.06, 0.7, 17), at(0.035, 0.78, 12), at(0.09, 0.82, 8), at(0.145, 0.785, 4), at(0.158, 0.74, 2)];
  // Its spines, on the outer side.
  for (const [x, y, dx, dy] of [[0.15, 0.62, -8, -24], [0.115, 0.63, -12, -23], [0.08, 0.652, -16, -20], [0.048, 0.69, -20, -13], [0.025, 0.735, -20, -5]]) {
    const [a, b] = [x * width, y * height];
    shape(sheet, [[a - 9 * unit, b + 5 * unit], [a + dx * unit, b + dy * unit], [a + 9 * unit, b + 3 * unit]], (px, py) => HIDE(0.42, px, py));
  }
  const [x, y] = path[path.length - 1];
  shape(sheet, [[x - 13 * unit, y], [x + 2 * unit, y - 34 * unit], [x + 14 * unit, y - 3 * unit], [x + 2 * unit, y + 8 * unit]], (px, py) => HIDE(0.45 + (px < x + unit ? 0.18 : -0.08), px, py));
  limb(sheet, path, (across, along, px, py) =>
    HIDE(0.34 + clamp(across - 0.55) * 0.9 - across * 0.06 + clamp(-across - 0.75) * 1.2 + scale(along / 9 / unit, across * 3.2) * 0.9, px, py));
}

/** Height of the gold at each place: a valley behind the bookcase, mountains at the sides. */
const goldTop = (width: number, height: number) => (x: number) => {
  const side = Math.abs(x / width - 0.5) * 2;
  return height * (0.86 - 0.075 * side ** 2 - 0.035 * soft(x + 80, 3, width / 11) * side);
};

function paintFront(sheet: Sheet) {
  paintWing(sheet, -1);
  paintWing(sheet, 1);
  paintBody(sheet);
  paintHead(sheet);
  paintTail(sheet);
  paintGold(sheet, goldTop(sheet.width, sheet.height), 1.3, 4);
}

/** The eye that opens for a while, and the smoke of its breath. */
const face: Actor = {
  make(seed, width, height) {
    // The picture is 70 units wide, from the back of the eye to the snout.
    const unit = width / 70;
    const amber = ramp(['#7a1c08', '#d85a10', '#ffb020', '#fff08a']);
    const [ink, shine] = ['#100404', '#fffbe0'].map(pixelNumber);
    const smoke = ['#6a4a44', '#50343a', '#3a262c'].map(pixelNumber);
    return (seconds, pixels) => {
      const sheet = { width, height, pixels };
      for (let i = 0; i < 7; i++) {
        const age = mod(seconds / 5 + i / 7, 1);
        // It breathes: the smoke comes out in puffs.
        if (Math.sin(Math.floor(seconds / 5 + i / 7) * 3 + i) < -0.4) continue;
        const [x, y] = [(52 + age * 9 + Math.sin(age * 7 + i) * 2.5) * unit, height * 0.62 - age * height * 0.6];
        const size = (1 + age * 4.5) * unit;
        for (let dy = -size; dy <= size; dy++) {
          for (let dx = -size; dx <= size; dx++) {
            const [px, py] = [Math.round(x + dx), Math.round(y + dy)];
            if (Math.hypot(dx, dy) < size && dot(px & 1023, py & 1023) > age * 1.05) put(sheet, px, py, smoke[dy < -size * 0.3 ? 0 : dx + dy > size * 0.5 ? 2 : 1]);
          }
        }
      }
      // Every 26 seconds it opens for 6.
      const time = mod(seconds + seed * 7, 26);
      const open = clamp(Math.min(time - 9, 15 - time) * 2.2) * (Math.abs(time - 12.6) < 0.1 ? 0.2 : 1);
      if (!open) return;
      const [cx, cy, wide, tall] = [7.5 * unit, height * 0.575, 6 * unit, 3.4 * unit * open];
      const look = Math.sin(time * 1.7) * wide * 0.3;
      for (let y = -tall; y <= tall; y++) {
        for (let x = -wide; x <= wide; x++) {
          if ((x / wide) ** 2 + Math.abs(y / tall) ** 1.6 > 1) continue;
          const [px, py] = [Math.round(cx + x), Math.round(cy + y + x * 0.22)];
          const slit = Math.abs(x - look) < unit * 0.75 * (1 - Math.abs(y / tall) * 0.5);
          put(sheet, px, py, slit ? ink : amber(1 - Math.hypot((x - look) / wide, y / tall) * 0.8, px, py));
        }
      }
      put(sheet, Math.round(cx + look - unit), Math.round(cy - tall * 0.4), shine);
    };
  },
};

/** Coins that catch the light for a moment. */
const glints: Actor = {
  make(seed, width, height) {
    const [white, gold] = ['#ffffff', '#ffe58a'].map(pixelNumber);
    const count = Math.round(width / 18);
    return (seconds, pixels) => {
      const sheet = { width, height, pixels };
      for (let i = 0; i < count; i++) {
        const time = seconds * 0.45 + noise(i, seed) * 9;
        const turn = Math.floor(time);
        const size = Math.floor(Math.sin(clamp((time - turn) * 2.4) * Math.PI) * 4);
        if (size < 1) continue;
        const [x, y] = [Math.floor(noise(i, turn) * width), Math.floor(noise(turn, i + 40) * height)];
        for (let n = 1; n < size; n++) for (const [a, b] of [[n, 0], [-n, 0], [0, n], [0, -n]]) put(sheet, x + a, y + b, gold);
        put(sheet, x, y, white);
      }
    };
  },
};

/** Heaps of gold all along the back of the floor. */
function edge(): Grid {
  const sheet: Sheet = { width: 512, height: 58, pixels: new Uint32Array(512 * 58) };
  const wave = (x: number, turns: number, at: number) => Math.sin(((x / 512) * turns + at) * 2 * Math.PI);
  paintGold(sheet, (x) => 36 - 11 * wave(x, 3, 0.1) - 7 * wave(x, 7, 0.4) - 3 * wave(x, 13, 0), 9, 8);
  return toGrid(sheet);
}

export const cavern: Scenery = {
  paintBack,
  layers: [
    { draw: lava, top: LAKE, below: '#6e1c0c', seconds: 150 },
    { draw: () => smokeBank(), top: 0.3, seconds: 90, opacity: 0.3 },
  ],
  paintFront,
  fixtures: [
    {
      actor: face,
      place: (width, height) => {
        const { unit, left, top } = headPlace(width, height);
        // The eye is at (47, 27) of the head, and 57% down the picture.
        const tall = Math.round(48 * unit);
        return { x: Math.round(left + 39.5 * unit), y: Math.round(top + 27 * unit - tall * 0.575), width: Math.round(70 * unit), height: tall };
      },
    },
    {
      actor: glints,
      place: (width, height) => ({ x: 0, y: Math.round(height * 0.82), width, height: Math.ceil(height * 0.18) }),
    },
  ],
  edge,
};

/** Smoke over the lava. */
function smokeBank(): Grid {
  const grid = blank(640, 160);
  for (let y = 0; y < 160; y++) {
    for (let x = 0; x < 640; x++) {
      const a = (x / 640) * 2 * Math.PI;
      const gas = smoky(Math.cos(a) * 102 + 400, Math.sin(a) * 102 + y * 1.5 + 400, 44) * Math.sin((y / 160) * Math.PI);
      if (gas > 0.4 + dot(x, y) * 0.12) grid.cells[y * 640 + x] = gas > 0.58 ? '#b8482a' : '#6e2a20';
    }
  }
  return grid;
}
