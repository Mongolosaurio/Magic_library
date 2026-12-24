// The galaxy effect: clouds of stardust drift around the book, stars twinkle and, once
// in every turn, a shooting star falls past.
import { blank, type Grid } from '../paint/art';
import { glowTones } from '../paint/color';
import type { Contour } from './contour';
import { noise } from './spine/canvas';

/** How many pictures one turn takes: about 14 each second, so the dust flows. */
const GALAXY_FRAMES = 40;

/** Thick and thin places of the cloud, from 0 to 1. It is the same again after one turn. */
function cloud(x: number, y: number, turn: number): number {
  const t = turn * Math.PI * 2;
  const waves = Math.sin(x / 5.3 + y / 11 + t) + Math.sin(y / 7.1 - x / 13 - t) + Math.sin((x + y) / 9.7 + Math.sin(t) * 1.4);
  return (waves + 3) / 6;
}

export function galaxyFrames(w: number, h: number, side: number, rise: number, contour: Contour, color: string): { back: Grid[]; front: Grid[] } {
  const tones = glowTones(color);
  const W = w + side * 2;
  const H = h + rise;
  const back: Grid[] = [];
  const front: Grid[] = [];
  const { inside, left, right, border } = contour;
  // How far each point is from the book (0 on it, 1 where the cloud ends), and how deep inside
  // it. The same in every picture, so it is worked out once.
  const places: { x: number; y: number; out: number; rim: number }[] = [];
  for (let y = -rise; y < h; y++) {
    for (let x = -side; x < w + side; x++) {
      const out = inside(x, y) ? 0 : Math.min(...border.map(([bx, by]) => Math.max(Math.abs(bx - x) / side, Math.abs(by - y) / rise)));
      const rim = out ? 0 : Math.min(x - left[y], right[y] - x, (h - 1 - y) * 0.5);
      // The cloud adds 1.25 at most: deep inside the book it can never be seen.
      if (rim * 0.2 <= 1.21) places.push({ x, y, out, rim });
    }
  }
  for (let f = 0; f < GALAXY_FRAMES; f++) {
    const turn = f / GALAXY_FRAMES;
    const behind = blank(W, H);
    const over = blank(W, H);
    const set = (grid: Grid, x: number, y: number, tone: string) => {
      const [px, py] = [Math.round(x) + side, Math.round(y) + rise];
      if (px >= 0 && py >= 0 && px < W && py < H) grid.cells[py * W + px] = tone;
    };
    for (const { x, y, out, rim } of places) {
      // Behind: thick next to the book, thinner further out. In front: only the foot and edges.
      const thick = cloud(x, y, turn) * 1.25 - (out > 0 ? out * 0.72 : rim * 0.2 + 0.12);
      // Between two tones, every other pixel, so the edge looks like dust.
      const level = thick + ((x + y) % 2 ? 0.07 : -0.07);
      if (level < 0.22) continue;
      const tone = level > 0.86 ? tones.bright : level > 0.66 ? tones.glow : level > 0.44 ? tones.body : level > 0.3 ? tones.edge : tones.outline;
      set(out > 0 ? behind : over, x, y, tone);
    }
    // Stars stay in their places and twinkle, each at its own time.
    for (let i = 0; i < 26; i++) {
      const onLeft = i % 2 === 0;
      const onTop = i % 5 === 0;
      const place = onTop ? noise(i, 1, 101) * w : onLeft ? -side + 1 + noise(i, 1, 101) * (side + 2) : w - 3 + noise(i, 1, 101) * (side + 1);
      const y = onTop ? contour.head(place) - rise + 2 + noise(i, 2, 101) * (rise - 3) : noise(i, 2, 101) * (h - 3);
      const x = onTop ? place : contour.hug(place, y);
      const shine = (Math.sin((turn + noise(i, 3, 101)) * Math.PI * 2) + 1) / 2;
      const layer = inside(Math.round(x), Math.round(y)) ? over : behind;
      if (shine < 0.15) continue;
      if (i % 4 === 0 && shine > 0.45) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(layer, x + dx, y + dy, shine > 0.8 ? tones.core : tones.bright);
      }
      set(layer, x, y, shine > 0.4 ? '#ffffff' : tones.bright);
    }
    // The shooting star crosses the head of the book and leaves by its side.
    const flight = (turn - 0.44) / 0.375;
    if (flight >= 0 && flight <= 1) {
      const [x, y] = [-side + 2 + flight * (w + side * 2), -rise + 2 + flight * 26];
      for (let i = 9; i >= 0; i--) {
        const [tx, ty] = [x - i, y - i * 0.55];
        const layer = inside(Math.round(tx), Math.round(ty)) ? over : behind;
        set(layer, tx, ty, i === 0 ? '#ffffff' : i < 3 ? tones.core : i < 6 ? tones.bright : tones.glow);
        if (i < 2) set(layer, tx, ty + 1, tones.core);
      }
    }
    back.push(behind);
    front.push(over);
  }
  return { back, front };
}
