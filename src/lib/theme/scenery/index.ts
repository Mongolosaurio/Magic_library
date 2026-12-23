// Sceneries: landscapes seen behind the bookcase instead of a wall that repeats. From the
// back to the front: what stays still, layers that drift sideways, visitors that cross the
// window now and then, a still front, and fixtures (things that move in their place).
import type { Grid } from '../../paint/art';
import { cavern } from './cavern';
import { grove } from './grove';
import { hall } from './hall';
import { heavens } from './heavens';
import { kingdom } from './kingdom';
import { space } from './space';
import type { Sheet } from './tools';

export interface Layer {
  /** One turn of the layer, which repeats sideways without a seam. `rows`: height of the window. */
  draw: (rows: number) => Grid;
  /** Where its top is, from 0 (top of the window) to 1 (bottom). */
  top: number;
  /** Color under the drawing, down to the bottom of the window. */
  below?: string;
  /** How long it takes to drift one whole turn. */
  seconds: number;
  opacity?: number;
}

/** Something alive: it is painted again many times a second. */
export interface Actor {
  /** Gets ready what does not change (`seed` makes each one different) and returns the painter. */
  make: (seed: number, width: number, height: number) => (seconds: number, pixels: Uint32Array) => void;
  /** It does not move: it is painted once. */
  still?: boolean;
}

export interface Visitor extends Actor {
  width: number;
  height: number;
  /** How long it takes to cross the window. */
  seconds: number;
}

export interface Fixture {
  actor: Actor;
  /** Where it goes in a window of this size, in whole art pixels. */
  place: (width: number, height: number) => { x: number; y: number; width: number; height: number };
  /** Its light slowly comes and goes: how long a turn takes. */
  glow?: number;
}

/** All sizes are in art pixels (2 on screen). */
export interface Scenery {
  paintBack: (sheet: Sheet) => void;
  /** From the furthest to the nearest. */
  layers: Layer[];
  /** One visitor at a time in each lane, chosen by chance. A lane is a range of heights (0 to 1). */
  visitors?: { actors: Visitor[]; lanes: [from: number, to: number][] };
  /** Painted over the layers. What is left empty shows them. */
  paintFront?: (sheet: Sheet) => void;
  fixtures?: Fixture[];
  /** What stands at the back edge of the floor instead of the walls. It repeats sideways. */
  edge: () => Grid;
}

export const sceneries = { heavens, space, cavern, grove, hall, kingdom } satisfies Record<string, Scenery>;
export type SceneryId = keyof typeof sceneries;
