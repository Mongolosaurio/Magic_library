// The flames effect: separate tongues of fire of many sizes, each one growing, swaying
// and dying at its own pace, with a dark outline so every flame has its own shape.
import { blank, type Grid } from '../paint/art';
import { glowTones } from '../paint/color';
import type { Contour } from './contour';
import { noise } from './spine/canvas';
import type { TitleArea } from './spine';

/** How many pictures one turn of the fire takes. */
const FLAME_FRAMES = 14;

interface Tongue {
  /** Where the flame stands, in book pixels (0, 0 is the book's top left corner). */
  x: number;
  y: number;
  /** Its tallest height and its widest half width. */
  high: number;
  half: number;
  /** Where in its life it starts (0 to 1) and how many lives it has in one turn. */
  phase: number;
  speed: number;
  /** Which way and how much its tip bends. */
  lean: number;
  /** Over the book (in front) or behind it. */
  front: boolean;
}

/** A number from `low` to `high` that is always the same for the same seed. */
const pick = (seed: number, salt: number, low: number, high: number) => low + noise(seed, 3, salt) * (high - low);

/** The edge of the book at a place that may fall between two points. */
const at = (edge: number[], place: number) => edge[Math.max(0, Math.min(edge.length - 1, Math.round(place)))];

/**
 * The flames of one book. They stand in irregular places, never evenly spaced: along
 * the foot (in front, licking up over the book), up both sides and on top (behind).
 */
function tongues(w: number, h: number, { left, right, top, hug }: Contour): Tongue[] {
  const list: Tongue[] = [];
  const add = (seed: number, x: number, y: number, high: number, half: number, front: boolean, lean = 0) =>
    list.push({
      x, y, half, front,
      high: high * pick(seed, 1, 0.7, 1.2),
      phase: noise(seed, 5, 2),
      speed: noise(seed, 5, 3) < 0.5 ? 1 : 2,
      lean: lean + pick(seed, 4, -3, 3),
    });
  // Along the foot: big ones over the book, some small ones between.
  for (let x = pick(w, 9, 0, 4), i = 0; x < w + 2; x += pick(i, 10, 5, 11), i++) {
    add(100 + i, hug(x, h - 1), h + 1, i % 3 === 1 ? 20 : 40, i % 3 === 1 ? 4.5 : 7, true);
  }
  // Up both sides, at uneven heights: each one grows from the edge of the book and
  // leans outwards, so you see where it starts.
  for (const [side, lean] of [[0, -6], [1, 6]] as const) {
    for (let y = h - pick(side, 11, 8, 18), i = 0; y > 10; y -= pick(i + side * 50, 12, 11, 24), i++) {
      const seed = 200 + side * 50 + i;
      const x = side ? at(right, y) - 1 : at(left, y) + 1;
      add(seed, x + (side ? -1 : 1) * pick(seed, 13, 0, 1.5), y, pick(seed, 14, 14, 26), pick(seed, 15, 4, 6), true, lean);
    }
  }
  // On top, rising from the head of the book.
  for (let x = pick(h, 16, 1, 6), i = 0; x < w; x += pick(i, 17, 8, 14), i++) {
    add(300 + i, x, at(top, x) + 2, pick(i, 18, 10, 15), pick(i, 19, 3.5, 5), false);
  }
  return list;
}

/** Adds one flame, at one moment of its life, to how hot each point of the picture is. */
function burn(hot: Float32Array, W: number, H: number, side: number, rise: number, t: Tongue, life: number): void {
  // Grows fast, burns a while, then sinks back; it never leaves the book.
  const size = Math.sin(Math.PI * Math.min(1, life * 1.4)) ** 0.6;
  const high = t.high * (0.5 + 0.5 * size);
  const sway = Math.sin((life + t.phase) * Math.PI * 2 * t.speed) * 1.8;
  // No further aside than its lean, sway and width.
  const reach = Math.abs(t.lean) + 1.8 + t.half + 1;
  const first = Math.max(0, Math.ceil(t.x - reach) + side);
  const last = Math.min(W - 1, Math.floor(t.x + reach) + side);
  for (let py = Math.max(0, Math.floor(t.y - high) + rise); py < H; py++) {
    const up = (t.y - (py - rise)) / high;
    if (up < 0) break;
    if (up > 1) continue;
    // Bends and sways more towards the tip.
    const middle = t.x + (t.lean + sway) * up ** 1.6;
    // Round at the foot, widest a little above it, ending in a point.
    const width = t.half * Math.min(1, (up + 0.25) * 2.4) * (1 - up) ** 0.85;
    for (let px = first; px <= last; px++) {
      const d = Math.abs(px - side - middle);
      if (d > width) continue;
      const heat = (1 - d / (width + 0.6)) * (1 - up * 0.55);
      const i = py * W + px;
      if (heat > hot[i]) hot[i] = heat;
    }
  }
}

/**
 * The pictures of the fire: for each moment, one behind the book and one in front of it.
 * Over the title the front flames are see-through (every other pixel left out).
 */
export function flameFrames(w: number, h: number, side: number, rise: number, area: TitleArea, contour: Contour, color: string): { back: Grid[]; front: Grid[] } {
  const all = tongues(w, h, contour);
  const tones = glowTones(color);
  const W = w + side * 2;
  const H = h + rise;
  const back: Grid[] = [];
  const front: Grid[] = [];
  for (let f = 0; f < FLAME_FRAMES; f++) {
    for (const [layer, list] of [[back, all.filter((t) => !t.front)], [front, all.filter((t) => t.front)]] as const) {
      const hot = new Float32Array(W * H);
      // A low fire along the edges and the foot of the book joins the flames together.
      if (layer === front) {
        for (let y = 2; y < h; y++) {
          for (let x = contour.left[y]; x <= contour.right[y]; x++) {
            // It changes every second picture: faster, it would look like static.
            const rim = Math.min(x - contour.left[y], contour.right[y] - x, (h - 1 - y) * 0.7);
            if (rim < 3.5 && rim < 2 + noise(Math.floor(y / 3), f >> 1, 31) * 1.5) hot[(y + rise) * W + x + side] = 0.3 - rim * 0.04;
          }
        }
      }
      for (const t of list) burn(hot, W, H, side, rise, t, (f / FLAME_FRAMES * t.speed + t.phase) % 1);
      const grid = blank(W, H);
      for (let i = 0; i < hot.length; i++) {
        const value = hot[i];
        if (!value) continue;
        const px = i % W;
        const py = Math.floor(i / W);
        // A dark line wherever the fire meets the air: each flame keeps its own shape.
        const rim = px === 0 || py === 0 || px === W - 1 || py === H - 1
          || !hot[i - 1] || !hot[i + 1] || !hot[i - W] || !hot[i + W];
        grid.cells[i] = rim ? tones.outline : value > 0.7 ? tones.core : value > 0.54 ? tones.bright
          : value > 0.36 ? tones.glow : value > 0.18 ? tones.body : tones.edge;
      }
      // Embers: single sparks that float up from the fire.
      if (layer === back) {
        for (let e = 0; e < 5; e++) {
          const life = (f / FLAME_FRAMES + e / 5) % 1;
          const ex = Math.round(side + pick(e, 21, -4, w + 4) + Math.sin(life * 6 + e) * 2);
          const ey = Math.round(rise + h * pick(e, 22, 0.2, 0.9) - life * (h * 0.5 + rise));
          if (ex >= 0 && ey >= 0 && ex < W && ey < H) grid.cells[ey * W + ex] = life < 0.6 ? tones.bright : tones.edge;
        }
      }
      if (layer === front) {
        for (let y = area.top; y < h - area.bottom; y++) {
          for (let x = area.left; x < w - area.right; x++) if ((x + y) % 2) grid.cells[(y + rise) * W + x + side] = '';
        }
      }
      layer.push(grid);
    }
  }
  return { back, front };
}
