// The growing vines: two stems climb the edges of the book, open leaves and flowers,
// sway for a while and draw back into the ground before growing again.
import { blank, type Grid } from '../paint/art';
import { glowTones } from '../paint/color';
import { noise } from './spine/canvas';

/** How much has grown in each picture. The first one is in full bloom: it is also the still picture. */
const GROWN = [1, 1, 1, 1, 1, 0.9, 0.6, 0.32, 0.18, 0.28, 0.42, 0.56, 0.69, 0.81, 0.91, 0.97];

/** Leaves from a bud to fully open; they point up and to the right. */
const LEAVES = [
  ['.x', 'x.'],
  ['.ll', 'xl.', 'x..'],
  ['..lll', '.lxxl', 'lxxd.', 'xdd..', 'x....'],
];
const FLOWERS = [
  ['.p.', 'ppp', '.p.'],
  ['.ppp.', 'ppwpp', 'pwcwp', 'ppwpp', '.ppp.'],
  ['..p.p..', '.pwpwp.', 'pwpcpwp', '.pcccp.', 'pwpcpwp', '.pwpwp.', '..p.p..'],
];

export function vineFrames(w: number, h: number, side: number, rise: number, color: string): { back: Grid[]; front: Grid[] } {
  const tones = glowTones(color);
  const W = w + side * 2;
  const H = h + rise;
  const front: Grid[] = [];
  const back: Grid[] = [];
  GROWN.forEach((grown, f) => {
    const over = blank(W, H);
    const behind = blank(W, H);
    const wind = Math.sin((f / GROWN.length) * Math.PI * 2);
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
        const x = -1.5 + Math.sin(up / 7.5 + (right ? 2.1 : 0)) * 2.6 + wind * (up / long) ** 2 * 1.5;
        return right ? w - 1 - x : x;
      };
      const top = long * grown;
      for (let up = 0; up < top; up++) {
        const x = at(up);
        const y = h - 1 - up;
        // Thick at the foot, thin at the tip.
        const thick = top - up > 45 ? 3 : top - up > 12 ? 2 : 1;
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
        const step = Math.min(2, Math.floor(age));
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
  });
  return { back, front };
}
