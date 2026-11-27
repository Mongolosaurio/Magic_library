// The rug: designed lying flat, then seen in perspective like the floor.
import { shade } from '../../paint/color';
import { mod } from './projection';

/** Cloth, border and thread. */
export type RugColors = [string, string, string];

export type RugMotif = 'diamonds' | 'leaves' | 'stars' | 'flames' | 'fret' | 'clouds';

export const RUG_FRINGE = 9;
/** Width of everything around the middle field. */
const BORDER = 21;

/** Repeating ornaments of the inner band. `t` runs along the edge, `v` across (0 to 10). */
const bands: Record<RugMotif, (t: number, v: number) => boolean> = {
  diamonds: (t, v) => Math.abs(mod(t, 14) - 7) + Math.abs(v - 5) < 4.6,
  leaves: (t, v) => {
    const x = mod(t, 16);
    return Math.abs(v - (x < 8 ? 3.4 : 6.6)) < 2.4 * Math.sin((mod(x, 8) / 8) * Math.PI);
  },
  stars: (t, v) => {
    const x = Math.abs(mod(t, 18) - 9);
    const y = Math.abs(v - 5);
    return (x < 1.6 && y < 4.6) || (y < 1.6 && x < 4.6) || (x < 2.8 && y < 2.8);
  },
  flames: (t, v) => v > Math.abs(mod(t, 12) - 6) * 1.35 + 0.8,
  fret: (t, v) => {
    const x = mod(t, 16);
    if (v < 2.6) return x < 13;
    if (x < 3) return true;
    if (v > 7.4) return x > 2 && x < 10;
    return x > 7 && x < 10 && v > 4;
  },
  clouds: (t, v) => {
    const distance = Math.hypot(mod(t, 18) - 9, v - 8);
    return (distance < 8 && distance > 5) || distance < 2.4;
  },
};

/**
 * The color at a point of a rug `width` by `depth`; empty outside the weave (between
 * the threads of the fringes).
 */
export function rugColor(
  motif: RugMotif,
  [cloth, border, thread]: RugColors,
  width: number,
  depth: number,
): (a: number, b: number) => string {
  const weave = shade(cloth, -0.18);
  const lit = shade(cloth, 0.14);
  const edge = shade(border, -0.4);
  const body = width - RUG_FRINGE * 2;

  return (a, b) => {
    if (a < 0 || a >= width || b < 0 || b >= depth) return '';
    const x = a - RUG_FRINGE;
    // Fringes: loose threads at both ends.
    if (x < 0 || x >= body) return mod(b, 6) < 3.4 ? shade(border, a % 3 < 1.5 ? 0.1 : -0.15) : '';

    const toSide = Math.min(x, body - x);
    const toEnd = Math.min(b, depth - b);
    const inwards = Math.min(toSide, toEnd);
    if (inwards < 4) return border;
    if (inwards < 6) return edge;
    if (inwards < 16) {
      // The ornaments follow whichever edge is nearest.
      const along = toEnd <= toSide ? x : b;
      return bands[motif](along, inwards - 6) ? thread : cloth;
    }
    if (inwards < 18.5) return edge;
    if (inwards < BORDER) return border;

    // The field: a medallion in the middle, quarter ornaments in the corners.
    const dx = Math.abs(x - body / 2);
    const dy = Math.abs(b - depth / 2);
    const reach = (depth / 2 - BORDER) * 0.95;
    const round = motif === 'stars' || motif === 'clouds';
    const stretched = dx / 2.4;
    const ring = round ? Math.hypot(stretched, dy) : stretched + dy;
    if (ring < reach * 0.22) return thread;
    if (ring < reach * 0.42) return border;
    if (ring < reach * 0.52) return edge;
    if (ring < reach * 0.78) return mod(Math.atan2(dy, stretched) * 6, 2) < 1 ? thread : weave;
    if (ring < reach * 0.92) return border;
    if (ring < reach * 1.04) return edge;
    const corner = (toSide - BORDER) / 1.8 + (toEnd - BORDER);
    if (corner < reach * 0.55) return corner < reach * 0.3 ? thread : border;
    // A fine lattice in the rest of the cloth.
    if (mod(x + b * 2, 22) < 2 || mod(x - b * 2, 22) < 2) return lit;
    return mod(Math.floor(x / 2) + Math.floor(b / 2), 2) ? cloth : weave;
  };
}
