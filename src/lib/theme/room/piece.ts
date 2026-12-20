import type { Grid } from '../../paint/art';

/** A thing standing in the room, drawn in art pixels (as big on screen as those of the books). */
export interface Piece {
  grid: Grid;
  /** Where a candle can stand on it: its middle, and the row it rests on. */
  candle?: { x: number; y: number };
  /** Where the pile of books to read lies on it, the same way. */
  books?: { x: number; y: number };
}

/** Largest piece that fits beside the bookcase. */
export const PIECE_LIMIT = { width: 94, height: 108 } as const;
