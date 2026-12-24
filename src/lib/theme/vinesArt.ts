// The growing vines: two stems climb the edges of the book, open leaves and flowers,
// sway for a while and draw back into the ground before growing again.
import { blank, type Grid } from '../paint/art';
import { glowTones } from '../paint/color';
import type { Contour } from './contour';
import { noise } from './spine/canvas';

/** How many pictures one turn takes. */
const VINE_FRAMES = 84;

/** Starts and ends gently, from 0 to 1. */
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * How much has grown at a moment of the turn (0 to 1). It starts in full bloom, which is
 * also the still picture; then it draws back, and grows again more slowly.
 */
function grownAt(turn: number): number {
  const least = 0.15;
  if (turn < 0.28) return 1;
  if (turn < 0.52) return 1 - (1 - least) * ease((turn - 0.28) / 0.24);
  return least + (1 - least) * ease((turn - 0.52) / 0.48);
}

/** Leaves from a bud to fully open; they point up and to the right. */
const LEAVES = [
  ['x'],
  ['.x', 'x.'],
  ['.ll', 'xl.', 'x..'],
  ['..ll', '.lxl', 'xxd.', 'x...'],
  ['..lll', '.lxxl', 'lxxd.', 'xdd..', 'x....'],
];
const FLOWERS = [
  ['p'],
  ['.p.', 'ppp', '.p.'],
  ['..p..', '.pwp.', 'pwcwp', '.pwp.', '..p..'],
  ['.ppp.', 'ppwpp', 'pwcwp', 'ppwpp', '.ppp.'],
  ['..p.p..', '.pwpwp.', 'pwpcpwp', '.pcccp.', 'pwpcpwp', '.pwpwp.', '..p.p..'],
];

export function vineFrames(w: number, h: number, side: number, rise: number, contour: Contour, color: string): { back: Grid[]; front: Grid[] } {
  const tones = glowTones(color);
  const W = w + side * 2;
  const H = h + rise;
  const front: Grid[] = [];
  const back: Grid[] = [];
  for (let f = 0; f < VINE_FRAMES; f++) {
    const turn = f / VINE_FRAMES;
    const grown = grownAt(turn);
    const over = blank(W, H);
    const behind = blank(W, H);
    /** The wind runs up the stem as a wave, twice in each turn. */
    const wind = (up: number) => Math.sin(turn * Math.PI * 4 - up / 35);
    const set = (grid: Grid, x: number, y: number, tone: string) => {
      const [px, py] = [Math.round(x) + side, Math.round(y) + rise];
      if (px >= 0 && py >= 0 && px < W && py < H) grid.cells[py * W + px] = tone;
    };
    const stamp = (grid: Grid, art: string[], x: number, y: number, flip: boolean, colors: Record<string, string>) =>
      art.forEach((line, j) => [...line].forEach((char, i) => {
        if (colors[char]) set(grid, x + (flip ? -i : i), y + j, colors[char]);
      }));
    for (const right of [false, true]) {
      // One stem is a little taller than the other.
      const long = h + (right ? 4 : 9);
      /** The middle of the stem at some height: it winds in and out over the edge of the book. */
      const at = (up: number) => {
        const x = -1.5 + Math.sin(up / 7.5 + (right ? 2.1 : 0)) * 2.6 + wind(up) * (up / long) ** 2 * 1.5;
        return contour.hug(right ? w - 1 - x : x, h - 1 - up);
      };
      const top = long * grown;
      for (let up = 0; up < top; up++) {
        const y = h - 1 - up;
        // Where the outline leans a lot, the stem also fills the step from the row below.
        const step = up ? at(up - 1) - at(up) : 0;
        const x = at(up) + Math.min(0, step + 1);
        // Thick at the foot, thin at the tip.
        const thick = (top - up > 45 ? 3 : top - up > 12 ? 2 : 1) + Math.max(0, Math.round(Math.abs(step)) - 1);
        // Where it winds behind the book only the outer part is seen.
        const layer = Math.cos(up / 7.5 + (right ? 2.1 : 0)) > 0.35 && up > 6 ? behind : over;
        set(layer, x - 1, y, tones.outline);
        for (let i = 0; i < thick; i++) set(layer, x + i, y, i === 0 ? tones.glow : i === thick - 1 && thick > 1 ? tones.edge : tones.body);
        set(layer, x + thick, y, tones.outline);
      }
      // A curl at the growing tip.
      const [tx, ty] = [at(top), h - 1 - top];
      const inward = right ? -1 : 1;
      for (const [dx, dy] of [[0, 0], [1, -1], [2, -1], [3, 0], [2, 1]]) set(over, tx + dx * inward, ty + dy, tones.glow);

      for (let up = 8, i = 0; up < long - 4; up += 9 + Math.floor(noise(i, right ? 2 : 1, 111) * 4), i++) {
        // Each bud opens some time after the stem has passed.
        const age = (top - up) / 12;
        if (age <= 0.2) continue;
        const step = Math.min(LEAVES.length - 1, Math.floor((age - 0.2) * 2.4));
        const x = at(up);
        const y = h - 1 - up;
        const outward = i % 2 === 0;
        if (i % 4 === 2) {
          const art = FLOWERS[step];
          const half = art.length >> 1;
          stamp(over, art, x - half, y - half, false, { p: tones.core, w: tones.bright, c: tones.edge });
        } else {
          const flip = outward !== right;
          stamp(over, LEAVES[step], x + (flip ? -1 : 2), y - LEAVES[step].length + 1, flip, { x: tones.body, l: tones.bright, d: tones.edge });
        }
      }
    }
    front.push(over);
    back.push(behind);
  }
  return { back, front };
}
