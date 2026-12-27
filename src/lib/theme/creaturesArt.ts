// The small creatures: fireflies that blink around the book and butterflies that flutter
// by it. Every path is a closed loop, so the films have no jump.
import { blank, type Grid } from '../paint/art';
import { glowTones } from '../paint/color';
import type { Contour } from './contour';
import { noise } from './spine/canvas';

const AROUND = Math.PI * 2;

/** A pair of empty layers and how to put a point on them, counted from the book's corner. */
function layers(w: number, h: number, side: number, rise: number) {
  const back = blank(w + side * 2, h + rise);
  const front = blank(w + side * 2, h + rise);
  const set = (grid: Grid, x: number, y: number, tone: string) => {
    const [px, py] = [Math.round(x) + side, Math.round(y) + rise];
    if (px >= 0 && py >= 0 && px < grid.width && py < grid.height) grid.cells[py * grid.width + px] = tone;
  };
  return { back, front, set };
}

const FIREFLY_FRAMES = 40;
const FIREFLIES = 11;

export function fireflyFrames(w: number, h: number, side: number, rise: number, contour: Contour, color: string): { back: Grid[]; front: Grid[] } {
  const tones = glowTones(color);
  const back: Grid[] = [];
  const front: Grid[] = [];
  for (let f = 0; f < FIREFLY_FRAMES; f++) {
    const turn = f / FIREFLY_FRAMES;
    const sheet = layers(w, h, side, rise);
    for (let i = 0; i < FIREFLIES; i++) {
      // Each one wanders in a small loop around its own place beside the book.
      const a = (turn + noise(i, 1, 121)) * AROUND;
      const y = 2 + ((i + 0.5) / FIREFLIES) * (h - 8) + Math.sin(a) * 5 + Math.sin(a * 2 + i) * 2;
      const home = i % 2 ? -3 : w + 2;
      const x = contour.hug(home + Math.cos(a) * 4 + Math.sin(a * 2) * 1.5, y);
      const layer = Math.cos(a + i) > -0.2 ? sheet.front : sheet.back;
      // It lights up and goes dim, once in every turn.
      const shine = (Math.sin((turn + noise(i, 2, 121)) * AROUND) + 1) / 2;
      if (shine > 0.55) {
        for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) sheet.set(layer, x + dx, y + dy, tones.body);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) sheet.set(layer, x + dx, y + dy, shine > 0.8 ? tones.core : tones.bright);
        sheet.set(layer, x, y, '#ffffff');
      } else if (shine > 0.2) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) sheet.set(layer, x + dx, y + dy, tones.body);
        sheet.set(layer, x, y, tones.bright);
      } else sheet.set(layer, x, y, tones.edge);
    }
    back.push(sheet.back);
    front.push(sheet.front);
  }
  return { back, front };
}

/** Wings open, half shut and shut. "o" the edge, "x" the wing, "w" its spot, "b" the body. */
const WINGS = [
  ['oo.....oo', 'owo...owo', 'oxwo.owxo', '.oxxbxxo.', '..oxbxo..', '.oxoboxo.', '.oo.b.oo.'],
  ['..o...o..', '.owo.owo.', '.oxwowxo.', '..oxbxo..', '..oxbxo..', '..oobooo.', '....b....'],
  ['.........', '...o.o...', '..oxoxo..', '...xbx...', '...xbx...', '...obo...', '....b....'],
];
const FLAP = [0, 0, 1, 2, 2, 1];
const BUTTERFLY_FRAMES = 48;
const BUTTERFLIES = [
  { x: -0.1, y: 0.12, start: 0, size: 0 },
  { x: 1.1, y: 0.45, start: 0.35, size: 1 },
  { x: -0.1, y: 0.76, start: 0.7, size: 2 },
  { x: 0.75, y: 0, start: 0.5, size: 3 },
];

export function butterflyFrames(w: number, h: number, side: number, rise: number, contour: Contour, color: string): { back: Grid[]; front: Grid[] } {
  const tones = glowTones(color);
  const colors: Record<string, string> = { o: tones.body, x: tones.bright, w: '#ffffff', b: '#2a1c30' };
  const back: Grid[] = [];
  const front: Grid[] = [];
  for (let f = 0; f < BUTTERFLY_FRAMES; f++) {
    const turn = f / BUTTERFLY_FRAMES;
    const sheet = layers(w, h, side, rise);
    for (const { x: across, y: down, start, size } of BUTTERFLIES) {
      const a = (turn + start) * AROUND;
      const y = h * down + Math.sin(a) * 6 + Math.sin(a * 3) * 2;
      const x = contour.hug(across * (w - 1) + Math.cos(a) * 3 + Math.sin(a * 2) * 2, y);
      const layer = Math.cos(a) > -0.3 ? sheet.front : sheet.back;
      const art = WINGS[FLAP[(f + size * 2) % FLAP.length]];
      art.forEach((line, j) => [...line].forEach((char, i) => {
        if (colors[char]) sheet.set(layer, Math.round(x) + i - 4, Math.round(y) + j - 3, colors[char]);
      }));
      // A speck of dust left behind.
      const trail = (f + size * 5) % 12;
      if (trail < 8) sheet.set(sheet.back, x + (size % 2 ? 2 : -2), y + 4 + trail, trail < 3 ? tones.core : tones.glow);
    }
    back.push(sheet.back);
    front.push(sheet.front);
  }
  return { back, front };
}
