// The ink effect: Chinese characters written by an unseen brush, stroke by stroke and in
// the order a person writes them. Here each character is drawn once, as a small film. Where
// and when each one appears is decided on the screen (see InkWriting.svelte).
import { blank, type Grid } from '../paint/art';
import { mix } from '../paint/color';
import { noise } from './spine/canvas';
import { readableOn } from './spines';

/** How many pictures the writing of one character takes. The first is still empty. */
export const INK_STEPS = 40;
/** Width and height of a character's picture. A little room is left for the drops of ink. */
export const INK_BOX = 28;

/** How hard the brush presses along each kind of stroke: pairs of place (0 to 1) and thickness. */
const PRESS = {
  /** Lying (横): pressed at both ends. */
  lying: [0, 1, 0.25, 0.6, 0.75, 0.6, 1, 1],
  /** Standing (竖). */
  standing: [0, 1.1, 0.3, 0.75, 1, 0.9],
  /** Falling to the left (撇): ends in a point. */
  left: [0, 1.1, 0.4, 0.8, 1, 0.1],
  /** Falling to the right (捺): swells, then leaves in a point. */
  right: [0, 0.3, 0.75, 1.35, 1, 0.1],
  /** A drop (点). */
  drop: [0, 0.3, 0.8, 1.35, 1, 1],
  /** Any stroke that ends in a hook (钩). */
  hook: [0, 0.9, 0.5, 0.8, 0.84, 1.1, 1, 0.1],
  /** A stroke that turns a corner (折). */
  corner: [0, 0.9, 0.3, 0.65, 0.6, 1, 1, 0.8],
};
/** A stroke: how it is pressed, and the points it goes through (x, y), from 0 to 100. */
type Stroke = [press: keyof typeof PRESS, ...points: number[]];

interface Character {
  /** Size and thickness in pixels. */
  size: number;
  thick: number;
  strokes: Stroke[];
}

/** Real characters, about books and what they hold. */
const CHARACTERS: Character[] = [
  // 書 book
  { size: 24, thick: 1.7, strokes: [
    ['corner', 22, 8, 78, 8, 78, 32], ['lying', 4, 20, 96, 19], ['lying', 22, 32, 78, 32], ['lying', 16, 44, 84, 43],
    ['standing', 50, 0, 50, 56], ['lying', 4, 56, 96, 55], ['standing', 26, 68, 26, 100], ['corner', 26, 68, 74, 68, 74, 100],
    ['lying', 28, 83, 72, 83], ['lying', 28, 98, 72, 98]] },
  // 心 heart
  { size: 22, thick: 2.6, strokes: [
    ['drop', 16, 46, 6, 76], ['hook', 32, 42, 36, 68, 48, 84, 68, 86, 78, 80, 74, 60], ['drop', 46, 20, 56, 40], ['drop', 80, 34, 94, 58]] },
  // 文 writing
  { size: 22, thick: 2.9, strokes: [
    ['drop', 46, 2, 56, 16], ['lying', 6, 31, 94, 27], ['left', 68, 30, 56, 56, 36, 78, 6, 96], ['right', 28, 38, 46, 66, 68, 84, 98, 95]] },
  // 月 moon
  { size: 20, thick: 2.5, strokes: [
    ['left', 28, 6, 28, 50, 22, 76, 6, 98], ['hook', 28, 6, 80, 6, 80, 94, 62, 84], ['lying', 30, 34, 78, 34], ['lying', 30, 61, 78, 61]] },
  // 山 mountain
  { size: 18, thick: 2.9, strokes: [['standing', 50, 4, 50, 84], ['corner', 10, 40, 12, 87, 88, 85], ['standing', 90, 36, 90, 96]] },
  // 天 sky
  { size: 21, thick: 2.8, strokes: [
    ['lying', 20, 14, 80, 11], ['lying', 4, 45, 96, 41], ['left', 50, 14, 48, 48, 34, 74, 4, 97], ['right', 50, 46, 66, 76, 98, 95]] },
  // 本 origin, and also book
  { size: 23, thick: 2.6, strokes: [
    ['lying', 8, 28, 92, 25], ['standing', 50, 2, 50, 98], ['left', 48, 30, 34, 54, 4, 78], ['right', 52, 30, 68, 56, 98, 76], ['lying', 32, 76, 68, 75]] },
  // 光 light
  { size: 22, thick: 2.6, strokes: [
    ['standing', 50, 2, 50, 38], ['drop', 20, 10, 30, 28], ['left', 84, 6, 70, 30], ['lying', 4, 43, 96, 40],
    ['left', 38, 44, 34, 70, 6, 96], ['hook', 62, 44, 62, 82, 70, 91, 90, 91, 96, 70]] },
  // 永 forever: it holds every stroke, so it is the one learners practise
  { size: 24, thick: 2.8, strokes: [
    ['drop', 42, 0, 54, 13], ['hook', 32, 27, 52, 26, 52, 95, 36, 84], ['left', 6, 47, 36, 45, 26, 68, 4, 88],
    ['left', 88, 24, 74, 40, 56, 50], ['right', 54, 46, 70, 72, 99, 92]] },
  // 水 water
  { size: 21, thick: 2.8, strokes: [
    ['hook', 50, 2, 50, 96, 34, 84], ['left', 8, 34, 40, 31, 30, 60, 4, 86], ['left', 88, 16, 74, 33, 56, 44], ['right', 54, 40, 70, 68, 98, 90]] },
  // 言 words
  { size: 23, thick: 2, strokes: [
    ['drop', 44, 0, 56, 11], ['lying', 4, 25, 96, 23], ['lying', 24, 41, 76, 40], ['lying', 24, 56, 76, 55],
    ['standing', 24, 72, 28, 99], ['corner', 24, 72, 78, 72, 74, 97], ['lying', 28, 96, 74, 96]] },
  // 古 old
  { size: 20, thick: 2.5, strokes: [
    ['lying', 4, 29, 96, 26], ['standing', 50, 0, 50, 54], ['standing', 22, 55, 26, 98], ['corner', 22, 55, 80, 55, 76, 96], ['lying', 27, 92, 76, 92]] },
];
export const INK_CHARACTERS = CHARACTERS.length;

/**
 * The red seal (印章) that signs the writing: a little square stamp with a pattern cut
 * into it. Always red, whatever the color of the ink. Its pattern means nothing.
 */
const SEAL = ['RRRRRRR', 'RwwwwwR', 'RRRRRwR', 'RwwwRwR', 'RwRRRwR', 'RwwwwwR', 'RRRRRRR'];
const SEAL_COLORS: Record<string, string> = { R: '#b3261e', w: '#f1dcc0' };

export function inkSeal(): Grid {
  return { width: SEAL[0].length, height: SEAL.length, cells: SEAL.flatMap((line) => [...line].map((char) => SEAL_COLORS[char])) };
}

/** How thick the brush is at a place (0 to 1) of a stroke. */
function pressure(kind: keyof typeof PRESS, at: number): number {
  const steps = PRESS[kind];
  let i = 2;
  while (i < steps.length - 2 && steps[i] < at) i += 2;
  const [from, thin, to, thick] = steps.slice(i - 2, i + 2);
  return thin + ((at - from) / (to - from)) * (thick - thin);
}

/** Inked pixels: when the brush reaches each one, and whether the brush was dry there. */
type Inked = Map<number, { time: number; dry: boolean }>;

/** Moves the brush along every stroke. Time counts in pixels of way. */
function write({ size, thick, strokes }: Character, salt: number): { inked: Inked; time: number } {
  const inked: Inked = new Map();
  const corner = Math.floor((INK_BOX - size) / 2);
  let time = 0;
  const touch = (x: number, y: number, dry = false) => {
    if (x < 0 || y < 0 || x >= INK_BOX || y >= INK_BOX) return;
    const place = y * INK_BOX + x;
    if (!inked.has(place)) inked.set(place, { time, dry });
  };
  strokes.forEach(([kind, ...numbers], n) => {
    const points: [number, number][] = [];
    for (let i = 0; i < numbers.length; i += 2) {
      points.push([corner + (numbers[i] / 100) * (size - 1), corner + (numbers[i + 1] / 100) * (size - 1)]);
    }
    const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
    const whole = lengths.reduce((sum, length) => sum + length, 0);
    let gone = 0;
    lengths.forEach((length, i) => {
      const [[fromX, fromY], [toX, toY]] = [points[i], points[i + 1]];
      const steps = Math.ceil(length * 4);
      for (let step = 0; step <= steps; step++) {
        const x = fromX + ((toX - fromX) * step) / steps;
        const y = fromY + ((toY - fromY) * step) / steps;
        const at = (gone + (length * step) / steps) / whole;
        const reach = (pressure(kind, at) * thick) / 2;
        // Near the end of a long stroke the brush runs a little dry.
        const dry = at > 0.55 && whole > size * 0.6;
        touch(Math.round(x), Math.round(y));
        for (let py = Math.ceil(y - reach); py <= y + reach; py++) {
          for (let px = Math.ceil(x - reach); px <= x + reach; px++) {
            if (Math.hypot(px - x, py - y) <= reach) touch(px, py, dry && noise(px, py, salt) < 0.22);
          }
        }
        time += length / steps;
      }
      gone += length;
    });
    // Now and then a drop falls as the brush leaves the paper.
    if (noise(n, salt, 31) < 0.2) {
      const [x, y] = points.at(-1)!;
      touch(Math.round(x + noise(n, salt, 32) * 8 - 4), Math.round(y + 2 + noise(n, salt, 33) * 3));
    }
    // The brush travels through the air to the next stroke.
    time += 5;
  });
  return { inked, time };
}

/** The film of each character: an empty picture, the brush at work, and the finished writing. */
export function inkCharacters(color: string): Grid[][] {
  const soft = mix(color, '#8a8478', 0.35);
  const wet = mix(color, '#7f93c4', 0.5);
  // Dark ink gets a pale edge on one side, or it could not be seen on a dark book.
  const pale = readableOn(color) === '#ffffff' ? mix(color, '#cfc4ae', 0.85) : '';
  const written = CHARACTERS.map(write);
  const longest = Math.max(...written.map(({ time }) => time));
  return written.map(({ inked, time }) => {
    // Short characters are finished sooner, but not in a blink.
    const steps = Math.round((INK_STEPS - 2) * (time / longest) ** 0.6);
    return Array.from({ length: INK_STEPS }, (_, step) => {
      const frame = blank(INK_BOX, INK_BOX);
      const now = step === 0 ? -1 : (step / steps) * time;
      for (const [place, ink] of inked) {
        if (ink.time > now) continue;
        // Fresh ink shines for a moment behind the brush.
        frame.cells[place] = now - ink.time < 5 && step <= steps ? wet : ink.dry ? soft : color;
      }
      if (pale) {
        const dark = frame.cells.map(Boolean);
        dark.forEach((ink, i) => {
          if (!ink && i % INK_BOX > 0 && dark[i - INK_BOX - 1]) frame.cells[i] = pale;
        });
      }
      return frame;
    });
  });
}

export interface Spot {
  x: number;
  y: number;
}

/**
 * A free place for a new character, counted from the book's corner. Of some places taken at
 * random it keeps the one farthest from the others, so they look scattered without piling up.
 */
export function inkSpot(width: number, height: number, others: Spot[], random = Math.random): Spot {
  /** How far a character may stick out of the book: part of it is written in the air. */
  const out = 6;
  let best: Spot = { x: 0, y: 0 };
  let farthest = -1;
  for (let i = 0; i < 24; i++) {
    const spot = {
      x: Math.round(random() * (width - INK_BOX + out * 2)) - out,
      y: Math.round(random() * (height - INK_BOX + out)) - out,
    };
    const near = Math.min(Infinity, ...others.map((other) => Math.hypot(other.x - spot.x, other.y - spot.y)));
    if (near > farthest) [best, farthest] = [spot, near];
  }
  return best;
}
