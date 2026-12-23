// Sceneries: landscapes seen behind the bookcase instead of a wall that repeats. The sky
// is painted to fit the window; in front of it, layers that repeat sideways drift by.
import type { Grid } from '../../paint/art';
import { heavens } from './heavens';

export interface Layer {
  /** One turn of the layer, which repeats sideways without a seam. */
  draw: () => Grid;
  /** Where its top is, from 0 (top of the window) to 1 (bottom). */
  top: number;
  /** Color under the drawing, down to the bottom of the window. */
  below?: string;
  /** How long it takes to drift one whole turn. */
  seconds: number;
  opacity?: number;
}

export interface Scenery {
  /** Paints what stays still. The size is in art pixels (2 on screen). */
  paintSky: (width: number, height: number, pixels: Uint32Array) => void;
  /** From the furthest to the nearest. */
  layers: Layer[];
  /** What stands at the back edge of the floor instead of the walls. It repeats sideways. */
  edge: () => Grid;
}

export const sceneries = { heavens } satisfies Record<string, Scenery>;
export type SceneryId = keyof typeof sceneries;
