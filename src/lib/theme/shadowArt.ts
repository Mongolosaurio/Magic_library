// The shadow effect: a dark, glossy liquid that seeps from the head of the book, runs
// down its edges in slow drops and gathers in a small pool at its foot.
import { blank, type Grid } from '../paint/art';
import { mix, shade } from '../paint/color';
import type { Contour } from './contour';
import type { TitleArea } from './spine';

/** How many pictures one turn of the liquid takes. */
const SHADOW_FRAMES = 54;

type Point = [number, number];

/** A round blob or a rounded bar of liquid (from `a` to `b`). */
interface Blob {
  a: Point;
  b: Point;
  r: number;
}

/**
 * How wet a point is: each blob adds (r / distance)², never more than when 0.3 away.
 * The blobs come as a flat list of numbers (ax, ay, dx, dy, r) so this runs fast.
 */
function wetness(px: number, py: number, flat: Float64Array): number {
  let sum = 0;
  for (let i = 0; i < flat.length; i += 5) {
    const ax = flat[i], ay = flat[i + 1], dx = flat[i + 2], dy = flat[i + 3], r = flat[i + 4];
    // The nearest point of the bar from a to b, and how far it is (squared).
    const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0;
    const ex = px - ax - dx * t;
    const ey = py - ay - dy * t;
    sum += (r * r) / Math.max(0.09, ex * ex + ey * ey);
  }
  return sum;
}

/** The head of the book as a line with few corners: a flat one is a single stretch. */
function headLine(w: number, { head }: Contour): Point[] {
  const line = (from: number, to: number): Point[] => {
    // The place farthest from a straight line: if it is far enough, there is a corner there.
    let [corner, farthest] = [0, 1.2];
    for (let x = from + 1; x < to; x++) {
      const straight = head(from) + ((head(to) - head(from)) * (x - from)) / (to - from);
      const far = Math.abs(head(x) - straight);
      if (far > farthest) [corner, farthest] = [x, far];
    }
    return corner ? [...line(from, corner), ...line(corner, to)] : [[from, head(from)]];
  };
  return [...line(0, w - 1), [w - 1, head(w - 1)]];
}

/**
 * The shape of the liquid at one moment of its turn (0 to 1). Blobs that come close melt into each other,
 * as drops of a liquid do (each one adds to how "wet" a point is).
 */
function blobs(w: number, h: number, contour: Contour, line: Point[], turn: number): Blob[] {
  const all: Blob[] = [];
  const bar = (a: Point, b: Point, r: number) => all.push({ a, b, r });
  // The film along the head of the book, a little uneven.
  const { head, hug } = contour;
  for (let i = 1; i < line.length; i++) {
    const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
    bar([Math.max(0.5, ax), ay + 0.8], [Math.min(w - 1.5, bx), by + 0.8], 2);
  }
  bar([w * 0.2, head(w * 0.2) + 1.2], [w * 0.4, head(w * 0.4) + 1.2], 2.2 + 0.3 * Math.sin(turn * Math.PI * 2));
  // Drops that run down: along both edges, and a short one in the middle of the head.
  const drips: { x: number; length: number; phase: number; stays?: boolean }[] = [
    { x: 1.8, length: h * 0.55, phase: 0 },
    { x: w - 2.8, length: h * 0.8, phase: 0.4 },
    { x: w * 0.58, length: head(w * 0.58) + 8, phase: 0.7, stays: true },
    { x: 2.2, length: h * 0.3, phase: 0.55 },
  ];
  /** Where a drop that started at `x` is at some height: it runs down the outline, swaying a little. */
  const run = (x: number, y: number): Point => [hug(x, y) + Math.sin(y / 7) * 0.5, y];
  /** A stream that is thick at the top and thinner below. */
  const stream = (x: number, top: number, bottom: number, thick: number) => {
    const parts = Math.max(1, Math.ceil((bottom - top) / 3));
    for (let p = 0; p < parts; p++) {
      const y0 = top + ((bottom - top) * p) / parts;
      const y1 = top + ((bottom - top) * (p + 1)) / parts;
      const r = thick * (1 - (0.45 * p) / parts);
      bar(run(x, y0), run(x, y1), r);
    }
  };
  drips.forEach(({ x, length, phase, stays }, i) => {
    const life = (turn + phase) % 1;
    const top = head(x);
    const start = top + 3;
    // Where the film gathers before the drop runs.
    bar([x, top + 1.2], [x, top + 2], 2.6 + 0.2 * Math.sin(turn * Math.PI * 2 + i * 2));
    if (life < 0.7) {
      // Slowly stretching down, with a round heavy head.
      const reach = start + (length - start) * (life / 0.7) ** 1.6;
      stream(x, top + 1, reach, 1.4);
      const [at] = run(x, reach);
      bar([at, reach - 0.5], [at, reach + 0.5], 2);
    } else {
      // The head breaks free and falls; the thread that held it pulls back up.
      const fall = (life - 0.7) / 0.3;
      const reach = start + (length - start) * (1 - fall) ** 2;
      stream(x, top + 1, reach, 1.4);
      const [end] = run(x, reach);
      bar([end, reach - 0.5], [end, reach + 0.5], 2 - 0.4 * Math.sin(fall * Math.PI));
      // The short one in the middle is only pulled back: it never falls over the title.
      if (stays) return;
      const y = length + fall * fall * (h - 2 - length);
      const lag = y - 2.5 * Math.min(1, fall * 4);
      bar([hug(x, lag), lag], [hug(x, y), y], 1.8);
    }
    // Where a drop has just landed the pool rises, and calms down little by little.
    if (!stays) bar([hug(x, h - 2), h - 2], [hug(x, h - 2), h - 2], 1.8 * (1 - life) ** 4);
  });
  // The pool at the foot, swelling a little now and then.
  const swell = 0.35 * Math.sin(turn * Math.PI * 2);
  bar([-5, h - 0.5], [w + 4, h - 0.5], 2.4 + swell);
  bar([w * 0.25, h - 1.5], [w * 0.75, h - 1.5], 2.2 + swell);
  for (const x of [hug(1.8, h - 1), hug(w - 2.8, h - 1)]) bar([x, h - 1], [x, h - 1], 2.6);
  return all;
}

/** Every picture of a turn. The liquid goes over the book; over the title it is see-through. */
export function shadowFrames(w: number, h: number, side: number, rise: number, area: TitleArea, contour: Contour, color: string): Grid[] {
  const W = w + side * 2;
  const H = h + rise;
  const tones = { rim: shade(color, -0.4), body: color, deep: shade(color, -0.15), shine: mix(color, '#d8c8ff', 0.45) };
  const frames: Grid[] = [];
  const line = headLine(w, contour);
  for (let f = 0; f < SHADOW_FRAMES; f++) {
    const flat = new Float64Array(blobs(w, h, contour, line, f / SHADOW_FRAMES).flatMap(({ a, b, r }) => [a[0], a[1], b[0] - a[0], b[1] - a[1], r]));
    // How wet each point is, worked out once (with a border of 2 around the picture,
    // because the edge and the shine look at neighbours).
    const SW = W + 4;
    const field = new Float64Array(SW * (H + 4));
    for (let py = -2; py < H + 2; py++) {
      for (let px = -2; px < W + 2; px++) {
        field[(py + 2) * SW + px + 2] = wetness(px - side, py - rise, flat);
      }
    }
    const wet = (x: number, y: number) => field[(y + rise + 2) * SW + x + side + 2];
    const inside = (x: number, y: number) => wet(x, y) >= 1;
    const grid = blank(W, H);
    for (let py = 0; py < H; py++) {
      for (let px = 0; px < W; px++) {
        const x = px - side;
        const y = py - rise;
        const value = wet(x, y);
        if (value < 1) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        // Light falls from the upper left: a shine just inside that side of every drop.
        const lit = !edge && (!inside(x - 1, y - 1) || !inside(x - 2, y)) && inside(x + 1, y + 1);
        grid.cells[py * W + px] = edge ? tones.rim : lit ? tones.shine : value > 3 ? tones.deep : tones.body;
      }
    }
    for (let y = area.top; y < h - area.bottom; y++) {
      for (let x = area.left; x < w - area.right; x++) if ((x + y) % 2) grid.cells[(y + rise) * W + x + side] = '';
    }
    frames.push(grid);
  }
  return frames;
}
