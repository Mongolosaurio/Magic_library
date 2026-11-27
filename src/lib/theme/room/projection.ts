// Seeing a flat surface (the floor, a rug) lying down. For each pixel of the
// screen we work out which point of the flat surface is seen there, so seams,
// borders and patterns all follow the same perspective.
import { blank, type Grid } from '../../paint/art';

/** How far the floor reaches from the front edge to the bookcase, in floor units. */
export const DEPTH = 128;
/** Height of the eye above the floor strip: larger means gentler perspective. */
export const HORIZON = 200;

/** Width of each side wall where it meets the back wall. None on small screens. */
export const sideWidth = (width: number) => (width < 400 ? 0 : Math.round(width * 0.09));

export interface Spot {
  /** Sideways from the middle of the room. */
  u: number;
  /** Away from the front edge, from 0 to DEPTH. */
  z: number;
}

/** How big things look at screen row `y`, compared with the front edge (1). */
export function scaleAt(y: number, height: number): number {
  return (y + HORIZON) / (height + HORIZON);
}

/** The floor point seen at the middle of a screen pixel. */
export function toFloor(x: number, y: number, width: number, height: number): Spot {
  const deepest = 1 / HORIZON - 1 / (height + HORIZON);
  const z = (DEPTH / deepest) * (1 / (y + 0.5 + HORIZON) - 1 / (height + HORIZON));
  return { u: (x + 0.5 - width / 2) / scaleAt(y + 0.5, height), z };
}

/** Paints the screen from a function that gives the color of each floor point. */
export function project(
  width: number,
  height: number,
  colorAt: (spot: Spot, x: number, y: number) => string,
): Grid {
  const grid = blank(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      grid.cells[y * width + x] = colorAt(toFloor(x, y, width, height), x, y);
    }
  }
  return grid;
}

/** A number from 0 to 1 that always comes out the same for the same inputs. */
export function noise(a: number, b = 0): number {
  let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Remainder that stays positive for negative numbers. */
export const mod = (value: number, by: number) => ((value % by) + by) % by;
