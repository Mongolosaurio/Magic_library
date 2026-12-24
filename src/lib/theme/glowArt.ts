// The glow: a line of light all around the book and a soft light on both sides of it.
import { blank, type Grid } from '../paint/art';
import type { Contour } from './contour';

/** How far the light reaches out of the book, on every side. */
export const GLOW_REACH = 20;
const LINE = 2;

/** How much light is left at some distance from where it starts to fade (soft: how slowly it does). */
const fade = (distance: number, soft: number) => 1 / (1 + Math.exp((1.7 * distance) / soft));

export function glowPictures(w: number, h: number, { inside, border }: Contour, color: string): { light: Grid; line: Grid } {
  const W = w + GLOW_REACH * 2;
  const light = blank(W, h + GLOW_REACH * 2);
  const line = blank(W, h + GLOW_REACH * 2);
  for (let i = 0; i < light.cells.length; i++) {
    const x = (i % W) - GLOW_REACH;
    const y = Math.floor(i / W) - GLOW_REACH;
    // The nearest point of the edge, squared, and whether the line passes here.
    let nearest = Infinity;
    let onLine = false;
    for (const [bx, by] of border) {
      const dx = Math.abs(bx - x);
      const dy = Math.abs(by - y);
      nearest = Math.min(nearest, dx * dx + dy * dy);
      if (dx <= LINE && dy <= LINE) onLine = true;
    }
    const on = inside(x, y);
    const away = Math.sqrt(nearest);
    // Outside it stays strong for a while; over the book it is only a rim.
    const strength = on ? fade(away + 0.5, 4) : fade(away - 5.5, 7);
    // The light must be gone where the picture ends.
    const left = on ? strength : strength * Math.min(1, Math.max(0, (GLOW_REACH - away) / 5));
    // The last two digits of a color are how solid it is.
    const solid = Math.round(left * 255);
    if (solid > 3) light.cells[i] = color + solid.toString(16).padStart(2, '0');
    if (onLine && !on) line.cells[i] = color;
  }
  return { light, line };
}
