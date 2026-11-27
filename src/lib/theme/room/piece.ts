import type { Grid } from '../../paint/art';

/** A thing standing in the room, drawn in art pixels (2 screen pixels each). */
export interface Piece {
  grid: Grid;
  /** Where a candle can stand on it: its middle, and the row it rests on. */
  candle?: { x: number; y: number };
}

/** Largest piece that fits beside the bookcase. */
export const PIECE_LIMIT = { width: 62, height: 72 } as const;
