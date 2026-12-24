// The spirit wisps: ghost lights with long tails that circle the book, passing in front
// of it and then behind it.
import { blank, type Grid } from '../paint/art';
import { glowTones } from '../paint/color';
import type { Contour } from './contour';
import type { TitleArea } from './spine';

/** How many pictures one turn takes. */
const WISP_FRAMES = 48;
/** Height of each path (from the top of the book, 0 to 1), how tilted it is and where it starts. */
const WISPS = [
  { at: 0.1, tilt: 7, start: 0.1, size: 3.6 },
  { at: 0.5, tilt: -14, start: 0.46, size: 3 },
  { at: 0.88, tilt: 6, start: 0.8, size: 4 },
];
const TAIL = 15;

export function wispFrames(w: number, h: number, side: number, rise: number, area: TitleArea, contour: Contour, color: string): { back: Grid[]; front: Grid[] } {
  const tones = glowTones(color);
  const W = w + side * 2;
  const H = h + rise;
  const back: Grid[] = [];
  const front: Grid[] = [];
  for (let f = 0; f < WISP_FRAMES; f++) {
    // How much light there is at each point of both layers.
    const light = { back: new Float32Array(W * H), front: new Float32Array(W * H) };
    for (const { at, tilt, start, size } of WISPS) {
      for (let i = TAIL; i >= 0; i--) {
        const turn = f / WISP_FRAMES + start - i * 0.013;
        const a = turn * Math.PI * 2;
        // The tail rises a little, like smoke.
        const y = h * at + Math.cos(a) * tilt + Math.sin(a * 2) * 2 - i * 0.35;
        const x = contour.hug((w - 1) / 2 + Math.cos(a) * (w / 2 + 2.5), y);
        const r = size * (1 - i / (TAIL + 2)) ** 0.8;
        const layer = Math.sin(a) > 0 ? light.front : light.back;
        const reach = Math.ceil(r);
        for (let dy = -reach; dy <= reach; dy++) {
          for (let dx = -reach; dx <= reach; dx++) {
            const [px, py] = [Math.round(x) + dx, Math.round(y) + dy];
            const d = Math.hypot(px - x, py - y);
            if (d > r || px < -side || px >= w + side || py < -rise || py >= h) continue;
            const spot = (py + rise) * W + px + side;
            layer[spot] = Math.max(layer[spot], (1 - d / (r + 0.8)) * (1 - i / (TAIL + 4)) + 0.02);
          }
        }
      }
    }
    for (const [name, list] of [['back', back], ['front', front]] as const) {
      const grid = blank(W, H);
      light[name].forEach((value, i) => {
        if (!value) return;
        const x = (i % W) - side;
        const y = Math.floor(i / W) - rise;
        // Over the title they are see-through, and the faint end of the tail is too.
        const title = name === 'front' && x >= area.left && x < w - area.right && y >= area.top && y < h - area.bottom;
        if ((title || value < 0.12) && (x + y + 100) % 2) return;
        grid.cells[i] = value > 0.66 ? '#ffffff' : value > 0.48 ? tones.core : value > 0.32 ? tones.bright : value > 0.18 ? tones.glow : tones.body;
      });
      list.push(grid);
    }
  }
  return { back, front };
}
