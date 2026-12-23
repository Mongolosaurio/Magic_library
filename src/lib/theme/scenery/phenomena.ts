// What the observatory finds on its way through space. Each one has other colors, sizes and
// shapes every time, from its seed.
import { pixelNumber } from '../../paint/canvas';
import { mod, noise } from '../room/projection';
import type { Visitor } from './index';
import { clamp, dot, ramp, smoky, soft } from './tools';

const HEAT = {
  fire: ['#2a0a18', '#5e1520', '#a8321c', '#e8762a', '#ffbe55', '#ffedb0', '#ffffff'],
  ice: ['#0b1440', '#15307a', '#2560b8', '#46a0e6', '#8fdcff', '#d8f7ff', '#ffffff'],
  violet: ['#1a0b3c', '#3c1a74', '#7030b4', '#b455dc', '#ee92e8', '#ffd6f2', '#ffffff'],
  jade: ['#06222c', '#0c4a50', '#15807a', '#3cbf9c', '#92ecc0', '#e0ffe4', '#ffffff'],
};
type Heat = keyof typeof HEAT;
const pick = <T>(list: T[], seed: number, at: number) => list[Math.floor(noise(seed, at) * list.length)];

interface Point {
  /** How bright it is, from 0 (empty) to 1. */
  light: number;
  /** How much of that light moves with the wave. */
  moving: number;
  /** Its place in the wave: whole numbers are the same place. */
  phase: number;
}

/** A shape whose light runs through it like a wave. A point can also be one still color. */
function flowing(
  width: number, height: number, heat: Heat, turnsPerSecond: number,
  at: (x: number, y: number) => Point | string,
  wave = (place: number) => 0.5 + 0.5 * Math.cos(place * 2 * Math.PI),
) {
  const colors = HEAT[heat].map(pixelNumber);
  // Only the points with light are kept, so that each picture is quick to paint.
  const spots: number[] = [];
  const points: Point[] = [];
  const still: [number, number][] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const point = at(x - width / 2 + 0.5, y - height / 2 + 0.5);
      if (typeof point === 'string') still.push([y * width + x, pixelNumber(point)]);
      else if (point.light > 0.02) {
        spots.push(y * width + x);
        points.push(point);
      }
    }
  }
  const waves = Array.from({ length: 256 }, (_, i) => wave(i / 256));
  return (seconds: number, pixels: Uint32Array) => {
    const turned = seconds * turnsPerSecond;
    for (let i = 0; i < spots.length; i++) {
      const { light, moving, phase } = points[i];
      const place = phase - turned;
      const now = light * (1 - moving + moving * waves[Math.floor((place - Math.floor(place)) * 256)]);
      const tone = Math.floor(now * colors.length + dot(spots[i] % width, Math.floor(spots[i] / width)) - 0.5);
      if (tone >= 0) pixels[spots[i]] = colors[Math.min(tone, colors.length - 1)];
    }
    for (const [spot, color] of still) pixels[spot] = color;
  };
}

/** A point seen in a frame turned by `angle`. */
const turn = (x: number, y: number, angle: number): [number, number] =>
  [x * Math.cos(angle) + y * Math.sin(angle), y * Math.cos(angle) - x * Math.sin(angle)];
const ring = (value: number, middle: number, wide: number) => Math.max(0, 1 - ((value - middle) / wide) ** 2);
const round = (x: number, y: number) => Math.atan2(y, x) / (2 * Math.PI);

/** A hole that swallows light: its disc is also seen over and under it, because light bends. */
const blackHole: Visitor = {
  width: 190, height: 130, seconds: 100,
  make(seed, width, height) {
    const size = 21 + noise(seed, 1) * 5;
    const lean = (noise(seed, 2) - 0.5) * 0.7;
    return flowing(width, height, pick<Heat>(['fire', 'fire', 'ice', 'violet'], seed, 3), 0.55, (px, py) => {
      const [x, y] = turn(px, py, lean);
      const far = Math.hypot(x, y) / size;
      const flat = Math.hypot(x, y / 0.17) / size;
      // The side that comes towards us shines more.
      const side = 0.78 - 0.24 * clamp(x / size / 3, -1, 1);
      const streaks = 0.8 + 0.2 * Math.sin(flat * 11);
      const disc = flat > 1.35 && flat < 4.1 ? clamp((4.1 - flat) / 2.2) * clamp((flat - 1.35) * 4) * streaks : 0;
      const inFront = y > 0 || far > 1.12;
      if (disc > 0.04 && inFront) {
        return { light: disc * side * 1.05, moving: 0.4, phase: round(x, y / 0.17) * 3 + flat * 0.45 };
      }
      if (far < 1) return '#000000';
      if (far < 1.1) return { light: 0.95 * side + 0.1, moving: 0, phase: 0 };
      // The far half of the disc, bent over the top, and a thin arc below.
      const bent = ring(far, 1.38, 0.34) * (y < 0 ? 1 : 0.5) * clamp(0.55 + Math.abs(y) / size / 1.6);
      const haze = 0.2 * clamp(1 - (far - 1.1) / 1.6);
      return { light: Math.max(bent * side, haze), moving: 0.3, phase: round(x, y) * 3 };
    });
  },
};

/** The blinding heart of a far galaxy, throwing two jets. */
const quasar: Visitor = {
  width: 210, height: 210, seconds: 95,
  make(seed, width, height) {
    const lean = 0.5 + noise(seed, 1) * 0.7;
    return flowing(width, height, pick<Heat>(['ice', 'violet', 'jade'], seed, 2), 1.1, (px, py) => {
      const [x, y] = turn(px, py, lean);
      const far = Math.hypot(x, y);
      const away = Math.abs(y);
      const wide = 1.4 + away * 0.075 + soft(y + 500, 0, 9) * 2;
      const jet = away < 100 ? Math.max(0, 1 - (x / wide) ** 2) * (1 - away / 100) ** 0.7 : 0;
      const flat = Math.hypot(x, y / 0.28);
      const disc = clamp(1 - flat / 46) * 0.75;
      const heart = clamp(1.5 - far / 9);
      const rays = Math.max(0, 1 - Math.abs(px) / 1.2) * clamp(1 - Math.abs(py) / 34) + Math.max(0, 1 - Math.abs(py) / 1.2) * clamp(1 - Math.abs(px) / 34);
      if (heart + rays * 0.7 > Math.max(jet, disc)) return { light: Math.min(1, heart + rays * 0.7), moving: 0.08, phase: 0 };
      if (jet > disc) return { light: jet, moving: 0.5, phase: away / 17 };
      return { light: disc, moving: 0.45, phase: round(x, y / 0.28) * 2 + flat * 0.05 };
    });
  },
};

/** A cloud of gas in two colors where stars are born. */
const nebula: Visitor = {
  width: 250, height: 170, seconds: 120, still: true,
  make(seed, width, height) {
    const kinds = Object.keys(HEAT) as Heat[];
    const first = Math.floor(noise(seed, 1) * 4);
    const [one, two] = [kinds[first], kinds[(first + 1 + Math.floor(noise(seed, 2) * 3)) % 4]]
      .map((heat) => ramp(HEAT[heat].slice(0, 6)));
    const [ox, oy] = [noise(seed, 3) * 9000, noise(seed, 4) * 9000];
    return (_, pixels) => {
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const edge = 1 - Math.hypot((x - width / 2) / (width / 2), (y - height / 2) / (height / 2));
          if (edge <= 0) continue;
          const bend = soft(x + ox, y + oy, 40) * 50;
          const gas = smoky(x + ox + bend, y + oy + bend, 46);
          // Dark threads of dust cross the light.
          const dust = Math.abs(smoky(x + ox + 3000, y + oy + bend, 38) - 0.5) * 9;
          const light = clamp((gas - 0.22) * 2) * Math.min(1, edge * 1.8) * clamp(dust, 0.5);
          if (light < 0.1 + dot(x, y) * 0.12) continue;
          const which = soft(x + ox + 6000, y + oy, 60) + (dot(x, y) - 0.5) * 0.12 > 0.5 ? one : two;
          pixels[y * width + x] = which(light * 0.95, x, y);
        }
      }
      for (let i = 0; i < 26; i++) {
        const a = noise(seed + i, 7) * 6.28;
        const r = noise(seed + i, 8) * 0.75;
        const [x, y] = [Math.round(width / 2 + Math.cos(a) * r * width / 2), Math.round(height / 2 + Math.sin(a) * r * height / 2)];
        const big = noise(seed + i, 9) > 0.7;
        for (const [dx, dy] of big ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] : [[0, 0]]) {
          pixels[(y + dy) * width + x + dx] = pixelNumber(dx || dy ? '#ffd6f2' : '#ffffff');
        }
      }
    };
  },
};

const galaxy: Visitor = {
  width: 200, height: 130, seconds: 110,
  make(seed, width, height) {
    const lean = (noise(seed, 1) - 0.5) * 1.2;
    const open = 0.38 + noise(seed, 2) * 0.25;
    const arms = noise(seed, 3) > 0.75 ? 3 : 2;
    return flowing(width, height, pick<Heat>(['ice', 'violet', 'fire'], seed, 4), 0.14, (px, py) => {
      const [x, y] = turn(px, py, lean);
      const far = Math.hypot(x, y / open);
      const heart = clamp(1.25 - Math.hypot(x, y / 0.75) / 13);
      const grain = 0.7 + 0.6 * soft(px + 900, py + 900, 3);
      const disc = clamp(1 - far / 88) ** 1.2 * 1.15 * grain;
      if (heart > disc * 0.8) return { light: Math.min(1, heart), moving: 0, phase: 0 };
      return { light: disc, moving: 0.82, phase: round(x, y / open) * arms + Math.log(far + 4) * 1.15 };
    }, (place) => (0.5 + 0.5 * Math.cos(place * 2 * Math.PI)) ** 1.6);
  },
};

/** A dead star that turns and sweeps space with two beams of light. */
const pulsar: Visitor = {
  width: 170, height: 170, seconds: 80,
  make(seed, width, height) {
    return flowing(width, height, pick<Heat>(['ice', 'jade', 'violet'], seed, 1), 0.42, (x, y) => {
      const far = Math.hypot(x, y);
      if (far < 8) return { light: clamp(1.7 - far / 8), moving: 0, phase: 0 };
      const rings = ring(mod(far, 26), 13, 1.2) * 0.22 * clamp(1 - far / 84);
      const beam = clamp(1 - far / 84) ** 0.8;
      return beam > 0.04 ? { light: beam + rings, moving: 1, phase: round(x, y) * 2 + far * 0.0012 } : { light: 0, moving: 0, phase: 0 };
    }, (place) => Math.max(0, Math.cos(place * 2 * Math.PI)) ** 22);
  },
};

/** A star that bursts, and the ring of fire that it leaves. */
const supernova: Visitor = {
  width: 170, height: 170, seconds: 85,
  make(seed, width, height) {
    const color = ramp(HEAT[pick<Heat>(['fire', 'violet', 'ice'], seed, 1)]);
    const TURN = 11;
    const far = new Float32Array(width * height);
    const rough = new Float32Array(width * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const [dx, dy] = [x - width / 2 + 0.5, y - height / 2 + 0.5];
        const r = Math.hypot(dx, dy);
        far[y * width + x] = r;
        // Rays and lumps, so that the ring is not a perfect circle.
        rough[y * width + x] = soft((dx / (r + 1)) * 30 + 500 + seed % 90, (dy / (r + 1)) * 30 + 500, 5) * 0.6 + smoky(dx + 700, dy + 700, 14) * 0.6;
      }
    }
    return (seconds, pixels) => {
      const time = mod(seconds + 2, TURN) / TURN;
      const burst = clamp((time - 0.12) / 0.88);
      const reach = 80 * Math.sqrt(burst);
      const left = (1 - burst) ** 1.1;
      // It swells, flashes and leaves a small hot star.
      const star = time < 0.12 ? 3 + time * 40 : 2.5 + 26 * Math.exp(-burst * 16);
      for (let i = 0; i < far.length; i++) {
        const r = far[i];
        if (r > 84) continue;
        const heart = clamp(1.4 - r / star);
        const at = r / (0.72 + rough[i] * 0.45);
        const shell = burst ? ring(at, reach, 5 + reach * 0.16) * left * 1.1 : 0;
        const inside = burst && at < reach ? left * 0.42 * (at / reach) * rough[i] * 1.6 : 0;
        const light = Math.max(heart, shell * (0.5 + rough[i] * 0.7), inside);
        if (light > 0.07 + dot(i % width, Math.floor(i / width)) * 0.1) pixels[i] = color(light, i % width, Math.floor(i / width));
      }
    };
  },
};

const PLANETS = [
  { land: ['#3a1c2c', '#6e3440', '#b0684c', '#e0a868', '#f6dca0'], ring: ['#5a4048', '#a88468', '#e8d0a0'] },
  { land: ['#101f4a', '#1c4480', '#3282b4', '#74c4d4', '#d8f6ec'], ring: ['#3a4a78', '#7890b8', '#ccd8f0'] },
  { land: ['#2a1450', '#54288a', '#9048b0', '#cc82c4', '#f8ccd8'], ring: ['#3c5068', '#6ca09c', '#c0ecc8'] },
  { land: ['#12302c', '#22604a', '#4e9a5c', '#a0cc78', '#eef4b8'], ring: ['#5c4430', '#a07c48', '#e4cc88'] },
];

/** A giant planet with rings and a moon, turning on itself. */
const planet: Visitor = {
  width: 180, height: 110, seconds: 90,
  make(seed, width, height) {
    const { land, ring: dust } = pick(PLANETS, seed, 1);
    const color = ramp(land);
    const rings = dust.map(pixelNumber);
    const size = 25 + noise(seed, 2) * 8;
    const lean = (noise(seed, 3) - 0.5) * 0.9;
    // Its surface, unrolled. Both ends are the same, so that it can turn forever.
    const [AROUND, TALL] = [160, 64];
    const surface = new Float32Array(AROUND * TALL);
    for (let y = 0; y < TALL; y++) {
      for (let x = 0; x < AROUND; x++) {
        const a = (x / AROUND) * 2 * Math.PI;
        const swirl = soft(Math.cos(a) * 26 + 300 + seed % 500, Math.sin(a) * 26 + y * 1.4 + 300, 9);
        surface[y * AROUND + x] = 0.5 + 0.3 * Math.sin(y * 0.42 + swirl * 5) + (swirl - 0.5) * 0.35;
      }
    }
    return (seconds, pixels) => {
      for (let row = 0; row < height; row++) {
        for (let column = 0; column < width; column++) {
          const [x, y] = turn(column - width / 2 + 0.5, row - height / 2 + 0.5, lean);
          const spot = row * width + column;
          const flat = Math.hypot(x, y / 0.24) / size;
          const inRing = flat > 1.4 && flat < 2.45 && !(flat > 1.92 && flat < 2.0);
          const far = Math.hypot(x, y) / size;
          if (inRing && (y > 0 || far > 1)) {
            // The planet casts its shadow on the ring behind it.
            const dark = y < 0 && x > size * 0.4 && x < size * 1.7;
            pixels[spot] = rings[dark ? 0 : Math.sin(flat * 23) > 0 ? 2 : 1];
          } else if (far < 1) {
            const deep = Math.sqrt(1 - far * far);
            const turned = mod(Math.asin(clamp(x / size / Math.sqrt(1 - (y / size) ** 2), -1, 1)) / (2 * Math.PI) + seconds / 24, 1);
            const land = surface[Math.floor((y / size + 1) * 0.5 * (TALL - 1)) * AROUND + Math.floor(turned * AROUND)];
            const light = clamp(deep * 0.75 - x / size * 0.5 - y / size * 0.3 + 0.25);
            pixels[spot] = color(land * light, column, row);
          }
        }
      }
      // The moon goes around, behind and in front.
      const a = seconds * 0.35;
      const [mx, my] = turn(Math.cos(a) * size * 2.55, Math.sin(a) * size * 0.75, -lean);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy > 10) continue;
          const [x, y] = [Math.round(width / 2 + mx) + dx, Math.round(height / 2 + my) + dy];
          if (x < 0 || y < 0 || x >= width || y >= height) continue;
          if (Math.sin(a) < 0 && Math.hypot(x - width / 2, y - height / 2) < size) continue;
          pixels[y * width + x] = rings[dx + dy < -1 ? 2 : dx + dy < 2 ? 1 : 0];
        }
      }
    };
  },
};

const comet: Visitor = {
  width: 230, height: 60, seconds: 34,
  make(seed, width, height) {
    return flowing(width, height, pick<Heat>(['ice', 'jade', 'ice'], seed, 1), 1.6, (px, y) => {
      const x = px + width / 2 - 14;
      const heart = clamp(1.6 - Math.hypot(x, y) / 5);
      const veil = clamp(1 - Math.hypot(x, y) / 13) * 0.7;
      const long = x / (width - 20);
      const bend = y + long * long * 9;
      const wide = 4 + long * 17;
      const tail = x > 0 && long < 1 ? Math.max(0, 1 - Math.abs(bend / wide)) * (1 - long) ** 1.1 * (0.6 + 0.7 * soft(x * 0.25 + 90, bend * 1.4 + 90, 5)) : 0;
      if (Math.max(heart, veil) > tail) return { light: Math.max(heart, veil), moving: 0.05, phase: 0 };
      return { light: tail, moving: 0.45, phase: x / 38 + soft(x + 50, y + 90, 11) };
    });
  },
};

export const phenomena = { blackHole, quasar, nebula, galaxy, pulsar, supernova, planet, comet };
