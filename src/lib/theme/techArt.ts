// The electronic effects: a hologram projected behind the book, a picture that breaks
// into colored slices, and current that runs around it through a circuit.
import { blank, type Grid } from '../paint/art';
import { glowTones } from '../paint/color';
import { wayAround, type Contour } from './contour';
import { noise } from './spine/canvas';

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

type Films = { back: Grid[]; front: Grid[] };

function film(count: number, draw: (f: number, turn: number, sheet: ReturnType<typeof layers>) => void, make: () => ReturnType<typeof layers>): Films {
  const sheets = Array.from({ length: count }, (_, f) => {
    const sheet = make();
    draw(f, f / count, sheet);
    return sheet;
  });
  return { back: sheets.map((sheet) => sheet.back), front: sheets.map((sheet) => sheet.front) };
}

export function hologramFrames(w: number, h: number, side: number, rise: number, contour: Contour, color: string): Films {
  const tones = glowTones(color);
  const mid = (w - 1) / 2;
  return film(36, (f, turn, { back, front, set }) => {
    // The beam opens upwards from the shelf, crossed by lines that climb.
    for (let y = -rise + 2; y < h; y++) {
      const half = w / 2 + 1 + (1 - (y + rise) / (h + rise)) * (side - 1);
      const line = (y + f + 400) % 4;
      for (let x = Math.ceil(mid - half); x <= mid + half; x++) {
        if (contour.inside(x, y)) continue;
        const edge = Math.abs(x - mid) > half - 1;
        if (edge) set(back, x, y, tones.bright);
        else if (line === 0 && (x + y) % 2 === 0) set(back, x, y, tones.glow);
      }
    }
    // Little shapes that float up inside the beam.
    for (let i = 0; i < 5; i++) {
      const life = (turn + i / 5) % 1;
      const x = i % 2 ? -4 : w + 3;
      const y = h - 8 - life * (h - 4);
      const tone = life > 0.8 ? tones.body : tones.core;
      for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) {
        if (i % 2 || !dx || !dy) set(back, contour.hug(x, y) + dx, y + dy, tone);
      }
    }
    // A scan that rises over the book, see-through.
    const scan = Math.round(h - 1 - turn * (h - 1));
    for (let x = 0; x < w; x++) {
      for (let d = 0; d < 4; d++) {
        if (!contour.inside(x, scan + d) || (d > 0 && (x + d) % 2)) continue;
        set(front, x, scan + d, d === 0 ? tones.core : d < 2 ? tones.bright : tones.glow);
      }
    }
    // The ring of the projector, with lights that go around it.
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2;
      const [x, y] = [mid + Math.cos(a) * (w / 2 + side - 2), h - 3 + Math.sin(a) * 2.5];
      const lit = ((i / 90 - turn / 3 + 1) * 3) % 1 < 0.25;
      set(Math.sin(a) > 0 ? front : back, x, y, lit ? '#ffffff' : tones.bright);
    }
  }, () => layers(w, h, side, rise));
}

const RED = '#ff2d6a';
const CYAN = '#27e6ff';
/** When the picture breaks, out of its 30 pictures: two bursts and a small one. */
const BURSTS: Record<number, number> = { 3: 2, 4: 4, 5: 3, 6: 1, 14: 1, 15: 2, 21: 3, 22: 5, 23: 4, 24: 2 };

export function glitchFrames(w: number, h: number, side: number, rise: number, contour: Contour, color: string): Films {
  const { left, right } = contour;
  return film(30, (f, _, { back, front, set }) => {
    const force = BURSTS[f] ?? 0;
    for (let y = 0; y < h; y++) {
      // Slices of a few rows jump sideways together; the rest only show a thin ghost.
      const slice = noise(y >> 2, f, 131);
      const jump = force && slice < 0.45 ? 1 + Math.round(noise(y >> 2, f, 132) * force) : 1;
      if (!force && (y + f) % 3) continue;
      for (let i = 0; i < jump; i++) {
        set(back, left[y] - 1 - i, y, RED);
        set(back, right[y] + 1 + i, y, CYAN);
      }
    }
    // Broken blocks that show for a moment over the book and beside it.
    for (let i = 0; i < force * 3; i++) {
      const y = Math.round(noise(i, f, 133) * (h - 3));
      const wide = 2 + Math.round(noise(i, f, 134) * 6);
      const x = Math.round(noise(i, f, 135) * (w + side * 2 - wide)) - side;
      const tone = [RED, CYAN, color, '#ffffff'][i % 4];
      for (let dx = 0; dx < wide; dx++) {
        set(front, x + dx, y, tone);
        if (i % 3 === 0) set(front, x + dx, y + 1, tone);
      }
    }
    // A thin line of noise that rolls down.
    const roll = Math.round((f / 30) * (h - 1));
    for (let x = left[roll]; x <= right[roll]; x++) if (noise(x, f, 136) < 0.5) set(front, x, roll, color);
  }, () => layers(w, h, side, rise));
}

export function currentFrames(w: number, h: number, side: number, rise: number, contour: Contour, color: string): Films {
  const tones = glowTones(color);
  // The way around the book, one point for each pixel of its length.
  const way: [number, number][] = [];
  const corners = wayAround(contour);
  corners.forEach(([x, y], i) => {
    const [nx, ny] = corners[(i + 1) % corners.length];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(nx - x), Math.abs(ny - y))));
    for (let s = 0; s < steps; s++) way.push([x + ((nx - x) * s) / steps, y + ((ny - y) * s) / steps]);
  });
  return film(36, (_, turn, { back, front, set }) => {
    // Tracks that leave the book to both sides, each ending in a node that lights in turn.
    for (let i = 0, y = 8; y < h - 4; y += 13, i++) {
      for (const [edge, out] of [[contour.left[y], -1], [contour.right[y], 1]]) {
        const lift = (i + (out > 0 ? 1 : 0)) % 2 ? -3 : 3;
        const path: [number, number][] = [[0, 0], [1, 0], [2, 0], [3, lift / 3], [4, (lift * 2) / 3], [5, lift], [6, lift]];
        const at = Math.floor(((turn * 2 + noise(i, out + 2, 141)) % 1) * 10);
        path.forEach(([dx, dy], j) => set(back, edge + out * (dx + 1), y + dy, j === at ? '#ffffff' : tones.body));
        const lit = at >= 7;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(back, edge + out * 8 + dx, y + lift + dy, lit ? tones.core : tones.glow);
        if (lit) set(back, edge + out * 8, y + lift, '#ffffff');
      }
    }
    // A wire around the book, and three sparks of current that run along it.
    way.forEach(([x, y], i) => {
      const behind = ((i / way.length - turn / 3 + 1) * 3) % 1;
      const tail = 1 - behind;
      const tone = tail < 0.04 ? '#ffffff' : tail < 0.1 ? tones.core : tail < 0.18 ? tones.bright : tail < 0.28 ? tones.glow : undefined;
      if (tone) {
        set(front, x, y, tone);
        if (tail < 0.1) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) set(back, x + dx, y + dy, tones.bright);
      } else set(back, x, y, tones.edge);
    });
  }, () => layers(w, h, side, rise));
}
